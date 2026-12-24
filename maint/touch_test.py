"""يلعب «حروفي مع زاد» (عمر 5، حرف الباء) بأحداث لمس على مقاسات الجوال والآيباد (محاكاة) ويحفظ الصور."""
import sys, subprocess, pathlib
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/touch_build.py", ".", str(out / "huroofi.html")], check=True)
url = (out / "huroofi.html").resolve().as_uri()
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820)}
bad = []
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('.scr button,.scr input,.scr h1,.scr h2,.board,.paper,.msg,time')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className||e.tagName)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
def touch(cdp, pts):
    def ev(t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
    ev("touchStart", pts[0])
    for p in pts[1:]: ev("touchMove", p)
    ev("touchEnd")
JS = """([part,scale,dx,dy])=>{const s=document.querySelector('.board svg'),m=s.getScreenCTM();const p=document.querySelector('.model'),L=p.getTotalLength();
 const list=part==='dot'?[{x:50,y:80}]:Array.from({length:41},(_,i)=>p.getPointAtLength(L*i/40));
 return list.map(q=>{const t=s.createSVGPoint();t.x=50+(q.x-50)*scale+dx;t.y=60+(q.y-60)*scale+dy;const r=t.matrixTransform(m);return [r.x,r.y]})}"""
def write(pg, cdp, part, scale=1, dx=0, dy=0): touch(cdp, pg.evaluate(JS, [part, scale, dx, dy]))
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url); pg.fill("#nm", "سالم"); pg.wait_for_timeout(300)
        check(pg, tag + " home"); pg.screenshot(path=str(out / f"{tag}-1-home.png")); pg.tap(".big")
        for st in range(3):
            pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(2800 if st == 0 else 600); check(pg, f"{tag} م{st+1}")
            pg.screenshot(path=str(out / f"{tag}-2-stage{st+1}.png"))
            box0 = pg.query_selector(".board").bounding_box()
            if st == 0:
                touch(cdp, [(box0["x"] + 20 + i * 8, box0["y"] + 20 + (i % 2) * 30) for i in range(25)])
                if pg.query_selector(".play.win"): bad.append(tag + ": قُبلت خربشة")
                pg.evaluate("window.__ev=[];['pointerdown','pointerup','pointercancel','click'].forEach(t=>addEventListener(t,e=>__ev.push(t+':'+(e.target.className.baseVal??e.target.className)),true))")
                pg.wait_for_timeout(400); pg.tap(".wipe"); pg.wait_for_timeout(400)
                if pg.query_selector(".ink"): bad.append(tag + ": امسح لم تمسح " + str(pg.evaluate("__ev")))
                pg.tap(".hear")
            args = (.8, 8, -4) if st == 2 else (1, 0, 0)
            write(pg, cdp, "body", *args)
            if pg.query_selector(".play.win"): bad.append(tag + ": نجح قبل وضع النقطة")
            pg.screenshot(path=str(out / f"{tag}-3-writing{st+1}.png"))
            if pg.query_selector(".board").bounding_box() != box0: bad.append(tag + ": السبورة تحركت أثناء الكتابة")
            write(pg, cdp, "dot", *args)
            if not pg.query_selector(".play.win"): bad.append(f"{tag}: المرحلة {st+1} لم تكتمل: " + pg.inner_text(".msg")); break
            pg.screenshot(path=str(out / f"{tag}-4-win{st+1}.png"))
            pg.wait_for_selector(".play.win", state="detached")
        if pg.query_selector(".cert"):
            pg.wait_for_timeout(2500); check(pg, tag + " cert"); pg.screenshot(path=str(out / f"{tag}-5-cert.png"))
        bad += [f"{tag}: {e}" for e in errs]; ctx.close()
    br.close()
text = "\n".join(bad) or "نجح: %d مقاسات، 3 مراحل لكل مقاس" % len(SIZES)
(out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
