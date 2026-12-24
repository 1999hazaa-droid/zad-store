"""يلعب «تتبّع الحروف» كاملًا على مقاسات الجوال والآيباد (محاكاة) ويحفظ الصور."""
import sys, os, subprocess, pathlib
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/touch_build.py", ".", str(out / "trace.html")], check=True)
url = (out / "trace.html").resolve().as_uri()
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820)}
bad = []
def check(pg, tag):
    r = pg.evaluate("""()=>{const s=document.querySelector('.scr'),W=innerWidth,H=innerHeight;return [...s.querySelectorAll('button,input,h1,h2,.board,.paper,.msg,time')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1}).map(e=>e.className||e.tagName)}""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
def trace(pg, wrong=False):
    pts = pg.evaluate("""()=>{const p=document.querySelector('.ink'),m=p.getScreenCTM(),n=Math.ceil(p.getTotalLength()/2),L=p.getTotalLength();return Array.from({length:n+1},(_,i)=>{const q=p.getPointAtLength(L*i/n).matrixTransform(m);return [q.x,q.y]})}""")
    pg.mouse.move(*pts[0]); pg.mouse.down()
    for x, y in pts[1:]: pg.mouse.move(x, y)
    pg.mouse.up()
    for d in pg.query_selector_all(".dotg"):
        b = d.bounding_box(); pg.mouse.click(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        pg = br.new_page(viewport={"width": w, "height": h}, has_touch=True)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url); pg.fill("#nm", "سالم"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(out / f"{tag}-1-home.png")); check(pg, tag + " home")
        for lv in range(3):
            if lv == 0: pg.click(".lvb[data-i='0']")
            for i in range(4):
                pg.wait_for_selector(".play:not(.win) .board"); pg.wait_for_timeout(250); check(pg, f"{tag} L{lv+1}-{i+1}")
                if tag in ("phone", "ipad"): pg.screenshot(path=str(out / f"{tag}-L{lv+1}-{i+1}.png"))
                if lv == 0 and i == 0:
                    b = pg.query_selector(".board").bounding_box()
                    s = pg.query_selector(".go").bounding_box(); sx, sy = s["x"] + s["width"]/2, s["y"] + s["height"]/2
                    pg.mouse.move(sx, sy); pg.mouse.down(); pg.mouse.move(b["x"] + 15, sy, steps=12); pg.mouse.up()
                    if "لا بأس" not in pg.inner_text(".msg"): bad.append(tag + ": الخروج عن الخط لم يُرصد")
                    pg.wait_for_timeout(600)
                trace(pg)
                if not pg.query_selector(".play.win"): bad.append(f"{tag}: L{lv+1} حرف {i+1} لم يكتمل"); raise SystemExit("\n".join(bad))
                if i == 0 and lv == 0: pg.screenshot(path=str(out / f"{tag}-2-success.png"))
                pg.wait_for_selector(".play.win", state="detached")
            pg.wait_for_selector(".end"); check(pg, tag + " end"); pg.click(".end .go")
        pg.wait_for_selector(".cert"); pg.wait_for_timeout(2500); check(pg, tag + " cert")
        pg.screenshot(path=str(out / f"{tag}-3-cert.png"))
        if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
        bad += [f"{tag}: {e}" for e in errs]; pg.close()
    br.close()
(out / "report.txt").write_text("\n".join(bad) or "نجح: %d مقاسات، 12 حرفًا لكل مقاس" % len(SIZES), encoding="utf-8")
print((out / "report.txt").read_text(encoding="utf-8")); sys.exit(1 if bad else 0)
