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
JS = """([scale,dx,dy])=>{const s=document.querySelector('.board svg'),m=s.getScreenCTM(),ps=[...s.querySelectorAll('.model')];
 const boxes=ps.map(p=>{const L=p.getTotalLength(),q=Array.from({length:41},(_,i)=>p.getPointAtLength(L*i/40)),xs=q.map(a=>a.x),ys=q.map(a=>a.y);return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)}}),x0=Math.min(...boxes.map(b=>b.x)),x1=Math.max(...boxes.map(b=>b.x+b.width)),y0=Math.min(...boxes.map(b=>b.y)),y1=Math.max(...boxes.map(b=>b.y+b.height)),cx=(x0+x1)/2,cy=(y0+y1)/2;
 const sc=q=>{const t=s.createSVGPoint();t.x=cx+(q.x-cx)*scale+dx;t.y=cy+(q.y-cy)*scale+dy;const r=t.matrixTransform(m);return [r.x,r.y]};
 const letter=[...s.querySelectorAll('.dotpos')].map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy')]);
 return {body:ps.map(p=>{const L=p.getTotalLength();return Array.from({length:41},(_,i)=>sc(p.getPointAtLength(L*i/40)))}),dots:letter.map(d=>sc({x:d[0],y:d[1]}))}}"""
def write(pg, cdp, dots_map, scale, dx, dy):
    r = pg.evaluate(JS, [scale, dx, dy])
    for pts in r["body"]:
        touch(cdp, pts); pg.wait_for_timeout(200)  # الطفل يرفع إصبعه بين الخطين
    early = bool(r["dots"]) and pg.query_selector(".play.win") is not None
    for d in r["dots"]: touch(cdp, [d])
    return early
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        ctx.add_init_script("window.ZAD_SPEED=0.6"); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url); dots_map = "null"; check(pg, tag + " age"); pg.screenshot(path=str(out / f"{tag}-0-ages.png")); pg.tap(".ages button[data-a='5']"); pg.wait_for_timeout(300); pg.fill("#nm", "سالم"); pg.wait_for_timeout(300)
        check(pg, tag + " home"); pg.screenshot(path=str(out / f"{tag}-1-home.png"))
        letters = [1, 15]
        for li in letters:
            pg.wait_for_timeout(500); pg.tap(f".grid button[data-i='{li}']")
            for st in range(3):
                pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(250); check(pg, f"{tag} ح{li} م{st+1}")
                if st == 0: pg.screenshot(path=str(out / f"{tag}-L{li:02d}.png"))
                box0 = pg.query_selector(".board").bounding_box()
                if li == 1 and st == 0:
                    touch(cdp, [(box0["x"] + 20 + i * 8, box0["y"] + 20 + (i % 2) * 30) for i in range(25)])
                    if pg.query_selector(".play.win"): bad.append(tag + ": قُبلت خربشة")
                    pg.wait_for_timeout(400); pg.tap(".wipe"); pg.wait_for_timeout(400)
                    if pg.query_selector(".ink"): bad.append(tag + ": امسح لم تمسح")
                args = (.8, 6, -3) if st == 2 else (1, 0, 0)
                if write(pg, cdp, dots_map, *args): bad.append(f"{tag} ح{li}: نجح قبل وضع النقاط")
                if pg.query_selector(".board").bounding_box() != box0: bad.append(tag + ": السبورة تحركت")
                if not pg.query_selector(".play.win"): bad.append(f"{tag} ح{li} م{st+1}: لم تكتمل: " + pg.inner_text(".msg")); break
                pg.wait_for_selector(".play.win", state="detached")
            if pg.query_selector(".cert"):
                check(pg, tag + " cert")
                if li == 1: pg.wait_for_timeout(1500); pg.screenshot(path=str(out / f"{tag}-5-cert.png"))
                pg.wait_for_timeout(500); pg.tap(".cert .alt")
            else:
                pg.wait_for_timeout(500); pg.tap(".back")
            try: pg.wait_for_selector(".grid", timeout=4000)
            except Exception:
                pg.screenshot(path=str(out / f"{tag}-stuck-{li}.png")); bad.append(f"{tag} ح{li}: زر الرجوع لم يستجب للمسة الأولى")
                pg.tap(".cert .alt" if pg.query_selector(".cert") else ".back"); pg.wait_for_selector(".grid", timeout=8000)
        pg.screenshot(path=str(out / f"{tag}-6-home-done.png"))
        def tap(sel): pg.wait_for_timeout(500); pg.tap(sel)
        # أعمار 3 و4: كل الخطوط والأشكال
        for age, n in (("3", 5), ("4", 6)):
            tap(".age"); tap(f".ages button[data-a='{age}']"); pg.wait_for_selector(".grid")
            check(pg, f"{tag} عمر{age}"); pg.screenshot(path=str(out / f"{tag}-A{age}.png"))
            for li in range(n):
                tap(f".grid button[data-i='{li}']")
                for st in range(3):
                    pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(250); check(pg, f"{tag} ع{age}-{li} م{st+1}")
                    if st == 0: pg.screenshot(path=str(out / f"{tag}-A{age}-{li}.png"))
                    write(pg, cdp, dots_map, *((.8, 4, -2) if st == 2 else (1, 0, 0)))
                    if not pg.query_selector(".play.win"): bad.append(f"{tag} عمر{age} {li} م{st+1}: لم تكتمل: " + pg.inner_text(".msg")); break
                    pg.wait_for_selector(".play.win", state="detached")
                tap(".cert .alt" if pg.query_selector(".cert") else ".back"); pg.wait_for_selector(".grid")
        def play(label, shot=None):
            for st in range(3):
                pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(200); check(pg, f"{label} م{st+1}")
                if st == 0 and shot: pg.screenshot(path=str(out / shot))
                if write(pg, cdp, dots_map, *((.8, 4, -2) if st == 2 else (1, 0, 0))): bad.append(label + ": نجح قبل وضع النقاط")
                if not pg.query_selector(".play.win"): bad.append(f"{label} م{st+1}: لم تكتمل: " + pg.inner_text(".msg")); return False
                pg.wait_for_selector(".play.win", state="detached")
            return True
        # عمر 6: الأرقام (الحروف هي نفسها حروف عمر 5)
        tap(".age"); tap(".ages button[data-a='6']"); check(pg, tag + " عمر6 حروف"); pg.screenshot(path=str(out / f"{tag}-A6.png"))
        tap(".tabs button[data-t='1']"); check(pg, tag + " عمر6 أرقام"); pg.screenshot(path=str(out / f"{tag}-A6-nums.png"))
        for li in (range(28, 39) if tag in ("phone", "ipad") else [30, 38]):
            tap(f".grid button[data-i='{li}']"); play(f"{tag} رقم{li-28}", f"{tag}-N{li-28:02d}.png")
            tap(".cert .alt" if pg.query_selector(".cert") else ".back"); pg.wait_for_selector(".grid")
        # الصف 1: أشكال الحرف
        tap(".age"); tap(".ages button[data-a='g1']"); check(pg, tag + " صف1"); pg.screenshot(path=str(out / f"{tag}-G1.png"))
        starts = pg.evaluate("[...document.querySelectorAll('.grid button')].map(b=>+b.dataset.i)")
        for g in (range(28) if tag == "phone" else [1, 7, 21, 27]):
            tap(f".grid button[data-i='{starts[g]}']")
            for k in range(2 if g in (0, 7, 8, 9, 10, 26) else 3):
                if not play(f"{tag} ص1 {g}-{k}", f"{tag}-F{g:02d}-{k}.png" if tag == "phone" else (f"{tag}-F{g:02d}-{k}.png" if g in (1, 21) else None)): break
            if pg.query_selector(".cert"): check(pg, tag + " شهادة ص1"); tap(".cert .alt")
            else: tap(".back")
            pg.wait_for_selector(".grid")
        # 1–2: الرسم الحر
        tap(".age"); tap(".ages button[data-a='2']"); tap(".go2")
        for k in range(6):
            tap(f".dot[data-i='{k}']"); pg.wait_for_timeout(200)
            b = pg.query_selector(".board").bounding_box()
            touch(cdp, [(b["x"] + 30 + j * (b["width"] - 60) / 20, b["y"] + 30 + k * (b["height"] - 60) / 6 + (j % 2) * 20) for j in range(21)])
        check(pg, tag + " رسم"); pg.screenshot(path=str(out / f"{tag}-A2.png"))
        if len(pg.query_selector_all(".paint")) != 6: bad.append(tag + ": الرسم الحر لم يسجل 6 خطوط")
        tap(".dot.wipe"); pg.wait_for_timeout(300)
        if pg.query_selector(".paint"):
            pg.evaluate("window.__ev=[];['pointerdown','pointerup','pointercancel','click'].forEach(t=>addEventListener(t,e=>__ev.push(t+':'+String(e.target.className.baseVal??e.target.className)),true))")
            tap(".dot.wipe"); pg.wait_for_timeout(300)
            if pg.query_selector(".paint"): bad.append(tag + ": امسح لم تمسح الرسم حتى باللمسة الثانية " + str(pg.evaluate("__ev")))
            else: print(tag, "امسح استجابت للمسة الثانية", pg.evaluate("__ev"))
        bad += [f"{tag}: {e}" for e in errs]; ctx.close()
    br.close()
text = "\n".join(bad) or "نجح: %d مقاسات، الأعمار 1–6 والصف 1" % len(SIZES)
(out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
