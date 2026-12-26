#!/usr/bin/env python3
"""اختبار «اكتشف وطابق مع زاد»: يلعب كل فئة وكل مستوى في صفحة التجربة (سحبًا ولمسًا ومع خطأ)،
على 8 مقاسات، ثم يتأكد من ربط المنصة وحفظ النجوم، ومن أن ?zdm=0 تخفي اللعبة.
  python3 maint/match_test.py [--out match-shots]   (يفشل برمز 1 عند أي مشكلة)"""
import argparse, json, os, subprocess, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route, ROOT

HOMES = os.environ.get("GAME") == "homes"
FOOD = os.environ.get("GAME") == "food"
FUNC = os.environ.get("GAME") == "func"
NUM = os.environ.get("GAME") == "num"
ABC = os.environ.get("GAME") == "abc"
SHAPE = os.environ.get("GAME") == "shape"
GID = "zm_shape" if SHAPE else "zm_abc" if ABC else "zm_num" if NUM else "zm_func" if FUNC else "zm_food" if FOOD else "zm_homes" if HOMES else "zm_jobs"
TITLE = "الأشكال وظلالها" if SHAPE else "الحروف والصور" if ABC else "الأعداد والكميات" if NUM else "الأشياء ووظائفها" if FUNC else "الحيوانات وطعامها" if FOOD else "الحيوانات وبيوتها" if HOMES else "من يعمل بماذا"
STORE = "zsd" if SHAPE else "zbd" if ABC else "zqd" if NUM else "zud" if FUNC else "zfd" if FOOD else "zhd" if HOMES else "zmd"

FIT = """() => { const vw = document.documentElement.clientWidth, vh = innerHeight, out = [];
  if (document.documentElement.scrollHeight - vh > 2) out.push('تمرير رأسي ' + (document.documentElement.scrollHeight - vh));
  if (document.documentElement.scrollWidth - vw > 1) out.push('تمرير أفقي');
  const box = document.querySelector('.zm'); if (!box) return out;
  const B = box.getBoundingClientRect();
  for (const e of box.querySelectorAll('button, p, img, b, .zm-slot')) {
    const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden' || e.closest('.zm-stars')) continue;
    if (r.bottom > vh + 2 || r.right > vw + 2 || r.left < -2) out.push('خارج الشاشة: ' + (e.className || e.tagName));
    const card = e.closest('.zm-card, .zm-piece');
    if (card && card !== e) { const c = card.getBoundingClientRect();
      if (r.bottom > c.bottom + 3 || r.top < c.top - 3 || r.left < c.left - 3 || r.right > c.right + 3) out.push('خارج بطاقته: ' + (e.className || e.tagName) + ' ' + (e.textContent || '').slice(0, 20)); }
    if (e.tagName === 'IMG' && !e.naturalWidth) out.push('صورة لم تُحمَّل');
    if (e.tagName === 'IMG' && card && r.height < 24) out.push('صورة صغيرة ' + Math.round(r.height));
  }
  const cards = [...box.querySelectorAll('.zm-card')].map(c => c.getBoundingClientRect()), tray = box.querySelector('.zm-tray');
  if (tray) { const t = tray.getBoundingClientRect(); if (cards.some(c => c.bottom > t.top + 3)) out.push('البطاقات تغطي القطع'); if (t.bottom > B.bottom + 3) out.push('القطع خارج اللعبة'); }
  return [...new Set(out)].slice(0, 8); }"""

# أي بطاقة تقبل هذه القطعة؟
HOME = """k => [...document.querySelectorAll('.zm-card')].findIndex(c => c.zNeed.includes(k))"""
WRONG = """k => [...document.querySelectorAll('.zm-card')].findIndex(c => c.zNeed.length && !c.zNeed.includes(k))"""


def center(loc):
    b = loc.bounding_box(); return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


def drag(pg, a, b):
    pg.mouse.move(*center(a)); pg.mouse.down(); x, y = center(b); pg.mouse.move(x, y, steps=6); pg.mouse.up()


def play(pg, bad, shot=None, fit=True):
    """يلعب حتى شاشة النهاية؛ الأخطاء تضاف إلى bad"""
    tried_wrong = False
    for r in range(2):
        pg.wait_for_selector(".zm:not(.done) .zm-card")
        pg.wait_for_timeout(420)
        if fit: bad += pg.evaluate(FIT)
        if shot and r == 0: pg.screenshot(path=shot + ".png")
        if pg.locator(".zm.find").count():
            for i in range(pg.locator(".zm-card").count()):
                pg.locator(".zm-card").nth(i).click(force=True)
        else:
            keys = pg.eval_on_selector_all(".zm-piece", "e => e.map(x => x.dataset.key)")
            turn = 0
            for k in keys:
                j = pg.evaluate(HOME, k)
                if j < 0: continue
                piece = pg.locator(f'.zm-piece[data-key="{k}"]')
                w = pg.evaluate(WRONG, k)
                if not tried_wrong and w >= 0:
                    drag(pg, piece, pg.locator(".zm-card").nth(w)); tried_wrong = True
                    pg.wait_for_timeout(550)
                    if piece.is_disabled(): bad.append("الإجابة الخاطئة قُبلت")
                if turn % 2: piece.click(force=True); pg.locator(".zm-card").nth(j).click(force=True)
                else: drag(pg, piece, pg.locator(".zm-card").nth(j))
                turn += 1
                pg.wait_for_timeout(150)
                if not piece.is_disabled(): bad.append("لم تُقبل الإجابة الصحيحة: " + k)
        if fit:
            pg.wait_for_timeout(750); bad += pg.evaluate(FIT)
            if shot and r == 0: pg.screenshot(path=shot + "-done.png")
        pg.wait_for_function("() => !document.querySelector('.zm.done')", timeout=15000)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="match-shots"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    demo = os.path.join(ROOT, "_match_demo.html")
    subprocess.check_call([sys.executable, os.path.join(ROOT, "maint/match_build.py"), demo])
    base = serve(); report = {}
    stages = ["a1", "a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"]
    with sync_playwright() as p:
        exe = os.environ.get("CHROMIUM"); br = p.chromium.launch(executable_path=exe, args=["--no-sandbox", "--no-zygote"]) if exe else p.chromium.launch()
        for w, h in SIZES:
            ctx = br.new_context(viewport={"width": w, "height": h}); ctx.route("**/*", route)
            pg = ctx.new_page(); errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto(base + "_match_demo.html")
            pg.screenshot(path=f"{a.out}/{w}x{h}-home.png")
            for s in stages:
                for lv in (1, 2, 3):
                    bad = []
                    try:
                        pg.goto(base + "_match_demo.html")
                        pg.click(f'.pick button[data-s="{s}"]'); pg.click(f'.pick button[data-l="{lv}"]')
                        play(pg, bad, f"{a.out}/{w}x{h}-{s}-L{lv}")
                        pg.wait_for_selector(".end .stars", timeout=5000)
                        if not pg.evaluate(f"() => JSON.parse(localStorage.getItem('{STORE}'))['{s}{lv}']"): bad.append("لم تُحفظ النجوم")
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
                    pg.goto(base + "games/" + (("" if flag else "?zds=0") if SHAPE else ("" if flag else "?zdz=0") if ABC else ("" if flag else "?zdq=0") if NUM else ("" if flag else "?zdo=0") if FUNC else ("" if flag else "?zde=0") if FOOD else ("" if flag else ("?zdh=0" if HOMES else "?zdm=0"))) + "#g=" + GID)
                    pg.wait_for_timeout(2500)
                    if not flag:
                        if pg.evaluate("() => document.body.innerText.includes('%s') || !!document.querySelector('.zm')" % TITLE): bad.append("اللعبة ظاهرة وهي مخفية")
                    else:
                        pg.screenshot(path=f"{a.out}/platform-{label}-open.png")
                        for sel in ("#zstgo", '.lvcard[data-l="1"]'):
                            if pg.locator(sel).count(): pg.locator(sel).first.click(force=True); pg.wait_for_timeout(900)
                        if not pg.locator(".zm").count(): pg.screenshot(path=f"{a.out}/platform-{label}-fail.png"); bad.append("لم تفتح اللعبة من رابطها")
                        else:
                            pg.screenshot(path=f"{a.out}/platform-{label}-play.png")
                            play(pg, bad, fit=True)
                            pg.wait_for_selector("#stage .zwin", timeout=6000); pg.wait_for_timeout(500)
                            pg.screenshot(path=f"{a.out}/platform-{label}-win.png")
                            saved = pg.evaluate("() => localStorage.getItem('hg_lv:k')")
                            if not saved or GID not in saved: bad.append("المنصة لم تحفظ النجوم")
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
