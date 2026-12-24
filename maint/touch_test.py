#!/usr/bin/env python3
"""اختبار ألعاب اللمس والسحب (games/touch.js): يلعب كل لعبة بالسحب حتى النجوم، ويجرّب خطأين
(تلميح ثم شرح)، ويفشل (رمز 1) إذا احتاج الطفل إلى التمرير أو خرج عنصر من الشاشة.
  python3 maint/touch_test.py [--out layout-shots/touch]
"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, KID, serve, route

GAMES = [("build", 1), ("clock2", 2), ("k6_g3money", 3), ("frac4", 4)]

FIT = """() => { const vw = document.documentElement.clientWidth, vh = innerHeight, out = [];
  if (document.documentElement.scrollHeight - vh > 2) out.push('تمرير رأسي ' + (document.documentElement.scrollHeight - vh) + 'px');
  if (document.documentElement.scrollWidth - vw > 1) out.push('تمرير أفقي');
  for (const e of document.querySelectorAll('.zt button, .zt p, .zt svg, .zt img')) {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility === 'hidden') continue;
    if (r.bottom > vh + 1.5 || r.right > vw + 1.5 || r.left < -1.5 || r.top < -1.5) out.push('خارج الشاشة: ' + (e.getAttribute('class') || e.tagName) + ' ' + Math.round(r.bottom) + '/' + vh);
    const box = e.closest('.zt-board'); if (box) { const b = box.getBoundingClientRect(); if (r.bottom > b.bottom + 3 || r.top < b.top - 3) out.push('خارج اللوحة: ' + (e.getAttribute('class') || e.tagName)); }
  }
  for (const b of document.querySelectorAll('.zt button')) { const r = b.getBoundingClientRect(); if (r.height > 1 && r.height < 32 && !b.disabled) { out.push('زر صغير: ' + b.className + ' ' + Math.round(r.height)); } }
  return [...new Set(out)].slice(0, 6); }"""


def center(loc):
    b = loc.bounding_box(); return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


def drag(pg, a, b):
    pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, steps=4); pg.mouse.move(*b, steps=4); pg.mouse.up()


def clock_point(pg, angle, radius):
    import math
    b = pg.locator(".zt-clock").bounding_box()
    x = 60 + radius * math.sin(math.radians(angle)); y = 60 - radius * math.cos(math.radians(angle))
    return b["x"] + x / 120 * b["width"], b["y"] + y / 120 * b["height"]


def answer(pg, game, row, wrong):
    if game == "build":
        letters = list(row[0])
        for s in range(len(letters)):
            if pg.locator(".zt-slot").nth(s).inner_text().strip():
                pg.locator(".zt-slot").nth(s).click()
        order = letters[1:] + letters[:1] if wrong else letters  # «باب» معكوسها نفسها
        for s, c in enumerate(order):
            tile = pg.locator(".zt-tile:not(.used)", has_text=c).first
            drag(pg, center(tile), center(pg.locator(".zt-slot").nth(s)))
    elif game == "clock2":
        h, m = row[1], row[2]
        if wrong: h = h % 12 + 1
        now = pg.evaluate("() => [+document.querySelector('.zt-clock .hh').getAttribute('aria-valuenow'), +document.querySelector('.zt-clock .mh').getAttribute('aria-valuenow')]")
        drag(pg, clock_point(pg, now[1] * 6, 36), clock_point(pg, m * 6, 40))
        cur = pg.evaluate("() => document.querySelector('.zt-clock .hh').getAttribute('transform')")
        drag(pg, clock_point(pg, float(cur.split('(')[1].split()[0]), 23), clock_point(pg, (h % 12 + m / 60) * 30, 23))
        pg.locator(".zt-ctl .zt-btn").click()
    elif game == "k6_g3money":
        while pg.locator(".zt-in .zt-money").count(): pg.locator(".zt-in .zt-money").first.click()
        want = row[2] - row[1] if row[2] else row[1]
        if wrong: want = want + 5 if want < 100 else want - 5 if want % 100 else want - 100
        for v in (1000, 500, 100, 50, 25, 10, 5):
            while want >= v and pg.locator(f".zt-wallet .m{v}").count():
                drag(pg, center(pg.locator(f".zt-wallet .m{v}")), center(pg.locator(".zt-drop"))); want -= v
        pg.locator(".zt-ctl .zt-btn").click()
    else:
        want, d = row[1], row[2]
        for _ in range(d):
            if pg.locator(".zt-pie.plate .sl.on").count(): pg.locator(".zt-pie.plate").click()
        for _ in range(want + (1 if wrong and want < d else -1 if wrong else 0)):
            # نقطة داخل أول شريحة باقية
            x, y = center(pg.locator(".zt-pie.src .sl.on").last.locator("path").last)
            drag(pg, (x, y), center(pg.locator(".zt-pie.plate")))
        pg.locator(".zt-ctl .zt-btn").click()


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="layout-shots/touch"); a = ap.parse_args()
    base = serve(); os.makedirs(a.out, exist_ok=True); report = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in SIZES:
            for game, grade in GAMES:
                for level in ([1, 2, 3] if (w, h) in ((375, 667), (844, 390), (1366, 768)) else [2]):
                    touch = w < 1200
                    ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch,
                                         service_workers="block", reduced_motion="reduce", locale="ar-OM")
                    ctx.route("**/*", route)
                    ctx.add_init_script(KID.replace("grade:2", f"grade:{grade}"))
                    ctx.add_init_script(f"window.__ztTest=1;window.__ztLevel={level};")
                    pg = ctx.new_page(); errs = []; issues = []
                    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
                    name = f"{game}_L{level}_{w}x{h}"
                    try:
                        pg.goto(f"{base}games/?ztd=1#g={game}", wait_until="load", timeout=30000)
                        pg.wait_for_timeout(900)
                        for _ in range(3):
                            if pg.locator(".zt").count(): break
                            go = pg.locator("#zstgo:visible, .lvpick button.lvcard:visible:not([disabled])")
                            if go.count(): go.first.click(); pg.wait_for_timeout(700)
                        pg.locator(".zt").wait_for(timeout=8000)
                        pg.wait_for_timeout(600)
                        pg.screenshot(path=f"{a.out}/{name}.jpg", type="jpeg", quality=68)
                        issues += pg.evaluate(FIT)
                        answer(pg, game, pg.evaluate("() => window.__ztRow"), True)
                        if "no" not in pg.locator(".zt-fb").get_attribute("class"): issues.append("لم يظهر التلميح")
                        answer(pg, game, pg.evaluate("() => window.__ztRow"), True) if game != "build" else pg.locator(".zt-slot").first.click() or answer(pg, game, pg.evaluate("() => window.__ztRow"), True)
                        if not pg.locator(".zt-why").count(): issues.append("لم يظهر الشرح")
                        issues += pg.evaluate(FIT)
                        pg.screenshot(path=f"{a.out}/{name}_wrong.jpg", type="jpeg", quality=68)
                        for r in range(5):
                            answer(pg, game, pg.evaluate("() => window.__ztRow"), False)
                            if "ok" not in pg.locator(".zt-fb").get_attribute("class"): issues.append(f"السؤال {r + 1}: لم تُقبل الإجابة الصحيحة"); break
                            issues += pg.evaluate(FIT)
                            pg.locator(".zt-ctl .zt-btn").click(); pg.wait_for_timeout(250)
                        pg.wait_for_timeout(900)
                        if not pg.locator("#stage .win").count(): issues.append("لم تظهر شاشة النجوم")
                        pg.screenshot(path=f"{a.out}/{name}_end.jpg", type="jpeg", quality=68)
                    except Exception as e:
                        issues.append(str(e).split("\n")[0][:200])
                        pg.screenshot(path=f"{a.out}/{name}_fail.jpg", type="jpeg", quality=68)
                    report.append({"name": name, "issues": list(dict.fromkeys(issues)), "errors": errs})
                    ctx.close()
        br.close()
    bad = [r for r in report if r["issues"] or r["errors"]]
    lines = [f"# ألعاب اللمس: {'فشل' if bad else 'نجح'} ({len(report) - len(bad)}/{len(report)})", ""]
    lines += [f"- **{r['name']}**: " + " | ".join(r["issues"][:5]) + (" | JS: " + r["errors"][0] if r["errors"] else "") for r in bad]
    open(f"{a.out}/report.md", "w", encoding="utf-8").write("\n".join(lines) + "\n")
    json.dump(report, open(f"{a.out}/report.json", "w", encoding="utf-8"), ensure_ascii=False)
    print("\n".join(lines)); sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
