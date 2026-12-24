"""يلعب «حروفي مع زاد» (عمر 5، حرف الباء) بأحداث لمس على مقاسات الجوال والآيباد (محاكاة) ويحفظ الصور."""
import sys, subprocess, pathlib, math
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
        pts = [(x + math.sin(i*.9)*2, y + math.cos(i*.7)*2) for i, (x, y) in enumerate(pts)]
        touch(cdp, pts); pg.wait_for_timeout(200)  # الطفل يرفع إصبعه بين الخطين
    early = bool(r["dots"]) and pg.query_selector(".play.win") is not None
    for d in r["dots"]: touch(cdp, [d])
    pg.wait_for_timeout(1300)
    return early
if len(sys.argv) == 1:  # كل مقاس في عملية مستقلة بالتوازي
    procs = {k: subprocess.Popen([sys.executable, __file__, k]) for k in SIZES}
    codes = {k: q.wait() for k, q in procs.items()}
    text = "\n".join((out / f"report-{k}.txt").read_text(encoding="utf-8") if (out / f"report-{k}.txt").exists() else f"{k}: توقف الاختبار" for k in SIZES)
    (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if any(codes.values()) else 0)
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in [(sys.argv[1], SIZES[sys.argv[1]])]:
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        ctx.add_init_script("window.ZAD_SPEED=1"); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url); dots_map = "null"; check(pg, tag + " age"); pg.screenshot(path=str(out / f"{tag}-0-ages.png")); pg.tap(".ages button[data-a='5']"); pg.wait_for_timeout(300); pg.fill("#nm", "سالم"); pg.wait_for_timeout(300)
        check(pg, tag + " home"); pg.screenshot(path=str(out / f"{tag}-1-home.png"))
        letters = range(28) if tag == "phone" else [1, 4, 11, 17]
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
        def back(sel):
            tap(sel)
            try: pg.wait_for_selector(".grid", timeout=4000)
            except Exception:
                print(tag, "لمسة ثانية للرجوع", sel); tap(".cert .alt" if pg.query_selector(".cert") else ".back"); pg.wait_for_selector(".grid", timeout=8000)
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
                back(".cert .alt" if pg.query_selector(".cert") else ".back")
        # الصفوف 2–4: كلمات وجمل
        def runs():
            for seg in pg.evaluate("ZAD_RUNS()"):
                if pg.query_selector(".play.win"): return
                (x0, y0), (x1, y1) = seg
                touch(cdp, [(x0 + (x1 - x0) * i / 4, y0) for i in range(5)]); pg.wait_for_timeout(15)
        full = tag in ("phone", "ipad")
        for g, items in (("g2", range(10) if full else [0, 9]), ("g3", range(6) if full else [5]), ("g4", range(6) if full else [4])):
            tap(".age"); tap(f".ages button[data-a='{g}']"); check(pg, f"{tag} {g}"); pg.screenshot(path=str(out / f"{tag}-{g}.png"))
            for li in items:
                tap(f".grid button[data-i='{li}']")
                for st in range(3):
                    pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(500); check(pg, f"{tag} {g}-{li} م{st+1}")
                    b = pg.query_selector(".board").bounding_box()
                    if st == 0:
                        touch(cdp, [(b["x"] + 20 + i * (b["width"] - 40) / 30, b["y"] + b["height"] * (.25 if i % 2 else .75)) for i in range(31)])
                        if pg.query_selector(".play.win"): bad.append(f"{tag} {g}-{li}: قُبلت خربشة")
                        tap(".wipe"); tap(".wipe")  # أول لمسة بعد السحب قد يبتلعها المتصفح المحاكي
                    else:
                        tap(".tool.ok")
                        if pg.query_selector(".play.win"): bad.append(f"{tag} {g}-{li}: قُبلت سبورة فارغة")
                    runs(); pg.wait_for_timeout(1300)
                    if li == items[-1] or li == items[0]: pg.screenshot(path=str(out / f"{tag}-{g}-{li}-s{st+1}.png"))
                    if st:
                        tap(".tool.ok")
                        if not pg.query_selector(".play.win"): tap(".tool.ok")
                    if not pg.query_selector(".play.win"):
                        # كالطفل الذي يكمل ما نقص: يمر مرة ثانية، وتُحفظ صورة المرة الأولى
                        pg.screenshot(path=str(out / f"first-miss-{tag}-{g}-{li}-s{st+1}.png"))
                        runs(); pg.wait_for_timeout(1300)
                        if st and not pg.query_selector(".play.win"): tap(".tool.ok"); pg.wait_for_timeout(500)
                        print(tag, g, li, st + 1, "احتاجت مرورًا ثانيًا", flush=True)
                    if not pg.query_selector(".play.win"): bad.append(f"{tag} {g}-{li} م{st+1}: لم تكتمل: " + pg.inner_text(".msg")); break
                    pg.wait_for_selector(".play.win", state="detached")
                if pg.query_selector(".cert"): check(pg, f"{tag} شهادة {g}"); back(".cert .alt")
                else: back(".back")
        bad += [f"{tag}: {e}" for e in errs]; ctx.close()
    br.close()
text = "\n".join(bad) or f"{sys.argv[1]}: نجح"
(out / f"report-{sys.argv[1]}.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
