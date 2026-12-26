#!/usr/bin/env python3
"""اختبار «ابحث عن الفروقات»: يلعب كل فئة وكل مستوى في صفحة التجربة (باللمس ومع خطأ)،
على 8 مقاسات، ثم يتأكد من ربط المنصة وحفظ النجوم، ومن أن ?zdf=0 يخفيها.
  python3 maint/diff_test.py [--out diff-shots]   (يفشل برمز 1 عند أي مشكلة)"""
import argparse, json, os, subprocess, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route, ROOT

FIT = """() => { const vw = document.documentElement.clientWidth, vh = innerHeight, out = [];
  if (document.documentElement.scrollHeight - vh > 2) out.push('تمرير رأسي ' + (document.documentElement.scrollHeight - vh));
  if (document.documentElement.scrollWidth - vw > 1) out.push('تمرير أفقي');
  const box = document.querySelector('.zd'); if (!box) return out;
  for (const e of box.querySelectorAll('.zd-pic, .zd-msg, .zd-owl, .zd-dots')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.bottom > vh + 2 || r.right > vw + 2 || r.left < -2) out.push('خارج الشاشة: ' + e.className);
  }
  const [a, b] = [...box.querySelectorAll('.zd-pic')].map(e => e.getBoundingClientRect());
  if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push('الصورتان متداخلتان');
  const c = box.querySelector('.zd-cell').getBoundingClientRect();
  if (Math.min(c.width, c.height) < 34) out.push('خانة صغيرة ' + Math.round(Math.min(c.width, c.height)));
  for (const e of box.querySelectorAll('img')) if (!e.complete || !e.naturalWidth) out.push('صورة لم تُحمَّل');
  return [...new Set(out)].slice(0, 8); }"""

# خانات الفرق: ما يختلف محتواه بين الصورتين؛ وخانات متطابقة
CELLS = """() => { const [a, b] = [...document.querySelectorAll('.zd-pic')].map(p => [...p.querySelectorAll('.zd-cell')]);
  const d = [], s = []; a.forEach((c, i) => (c.innerHTML === b[i].innerHTML ? s : d).push(i)); return [d, s]; }"""
EXPECT = """([s, l]) => (window.ZDiff ? window.ZDiff.levels : null)?.[s]?.[l - 1]?.[2] ?? null"""


def play(pg, bad, shot=None, fit=True, expect=None):
    """يلعب حتى شاشة النهاية؛ الأخطاء تضاف إلى bad"""
    for r in range(2):
        pg.wait_for_selector(".zd:not(.done) .zd-cell")
        pg.wait_for_timeout(450)
        if fit: bad += pg.evaluate(FIT)
        if shot and r == 0: pg.screenshot(path=shot + ".png")
        diff, same = pg.evaluate(CELLS)
        if expect and len(diff) != expect: bad.append(f"عدد الفروق {len(diff)} والمطلوب {expect}")
        if same:
            pg.locator('.zd-pic[data-side="a"] .zd-cell').nth(same[0]).click(force=True)
            if pg.locator(".zd-cell.found").count(): bad.append("خانة متطابقة حُسبت فرقًا")
            if fit:
                pg.wait_for_timeout(500)  # صورة البومة تتبدل بعد اللمسة
                bad += ["بعد لمسة خاطئة: " + x for x in pg.evaluate(FIT)]
        for n, i in enumerate(diff):
            side = "a" if n % 2 else "b"
            pg.locator(f'.zd-pic[data-side="{side}"] .zd-cell').nth(i).click(force=True)
            if not pg.locator(f'.zd-cell.found[data-i="{i}"]').count(): bad.append("لم يُقبل الفرق")
        if fit and shot and r == 0:
            pg.wait_for_timeout(600); pg.screenshot(path=shot + "-done.png")
        pg.wait_for_function("() => !document.querySelector('.zd.done')", timeout=6000)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="diff-shots"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    demo = os.path.join(ROOT, "_diff_demo.html")
    subprocess.check_call([sys.executable, os.path.join(ROOT, "maint/diff_build.py"), demo])
    base = serve(); report = {}
    stages = ["a1", "a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"]
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in SIZES:
            ctx = br.new_context(viewport={"width": w, "height": h}); ctx.route("**/*", route)
            pg = ctx.new_page(); errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto(base + "_diff_demo.html")
            pg.screenshot(path=f"{a.out}/{w}x{h}-home.png")
            for s in stages:
                for lv in (1, 2, 3):
                    bad = []
                    try:
                        pg.goto(base + "_diff_demo.html")
                        pg.click(f'.pick button[data-s="{s}"]'); pg.click(f'.pick button[data-l="{lv}"]')
                        play(pg, bad, f"{a.out}/{w}x{h}-{s}-L{lv}", expect=pg.evaluate(EXPECT, [s, lv]))
                        pg.wait_for_selector(".end .stars", timeout=5000)
                        if not pg.evaluate(f"() => JSON.parse(localStorage.getItem('zdd'))['{s}{lv}']"): bad.append("لم تُحفظ النجوم")
                    except Exception as e:
                        bad.append("تعذّر: " + str(e).split("\n")[0][:200])
                    if errors: bad += errors; errors.clear()
                    if bad: report[f"{w}x{h} {s} L{lv}"] = sorted(set(bad))
                    print(w, h, s, lv, "ok" if not bad else sorted(set(bad)), flush=True)
            ctx.close()

        # ربط المنصة: الصف الثاني وعمر 4، ودون العلم لا تظهر اللعبة
        for label, kid in (("g2", "{grade:2, age:7}"), ("a4", "{grade:0, age:4}")):
            for flag in (True, False):
                bad = []
                ctx = br.new_context(viewport={"width": 390, "height": 844}); ctx.route("**/*", route)
                ctx.add_init_script("""(() => { if (localStorage.getItem('zlt')) return; localStorage.setItem('zlt','1');
                  localStorage.setItem('hg_profiles', JSON.stringify(['k'])); localStorage.setItem('hg_cur','k');
                  localStorage.setItem('hg_kid:k', JSON.stringify(Object.assign({ch:'boy', name:'k', u:Date.now()}, %s)));
                  localStorage.setItem('hg_mute','1'); localStorage.setItem('hg_vmute','1'); })()""" % kid)
                pg = ctx.new_page(); errors = []
                pg.on("pageerror", lambda e: errors.append(str(e)))
                try:
                    pg.goto(base + "games/" + ("" if flag else "?zdf=0") + "#g=zd_spot")
                    pg.wait_for_timeout(2500)
                    if not flag:
                        if pg.evaluate("() => document.body.innerText.includes('ابحث عن الفروقات') || !!document.querySelector('.zd')"): bad.append("اللعبة ظاهرة دون العلم")
                    else:
                        pg.screenshot(path=f"{a.out}/platform-{label}-open.png")
                        for sel in ("#zstgo", '.lvcard[data-l="1"]'):
                            if pg.locator(sel).count(): pg.locator(sel).first.click(); pg.wait_for_timeout(900)
                        if not pg.locator(".zd").count(): pg.screenshot(path=f"{a.out}/platform-{label}-fail.png"); bad.append("لم تفتح اللعبة من رابطها")
                        else:
                            pg.screenshot(path=f"{a.out}/platform-{label}-play.png")
                            play(pg, bad, fit=True)
                            pg.wait_for_selector("#stage .zwin", timeout=6000); pg.wait_for_timeout(500)
                            pg.screenshot(path=f"{a.out}/platform-{label}-win.png")
                            saved = pg.evaluate("() => localStorage.getItem('hg_lv:k')")
                            if not saved or "zd_spot" not in saved: bad.append("المنصة لم تحفظ النجوم")
                except Exception as e:
                    bad.append("تعذّر: " + str(e).split("\n")[0][:200])
                bad += errors
                key = f"platform {label} flag={flag}"
                if bad: report[key] = sorted(set(bad))
                print(key, "ok" if not bad else sorted(set(bad)), flush=True)
                ctx.close()
        br.close()
    os.remove(demo)
    json.dump(report, open(f"{a.out}/report.json", "w"), ensure_ascii=False, indent=1)
    print("مشاكل:", len(report)); sys.exit(1 if report else 0)


if __name__ == "__main__":
    main()
