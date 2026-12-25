"""يلعب «المتاهة» بلمس محاكى: ضغط وسحب، مرور عابر، خطأ متعمد، المستويات الثلاثة، وفحص المقاسات."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/maze_build.py", ".", str(out / "maze.html")], check=True)
url = (out / "maze.html").resolve().as_uri(); bad = []
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('.scr button,.scr input,.scr h1,.paper,.msg,time,.mz,.cell')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className||e.tagName)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
def info(pg):
    return pg.evaluate("""()=>{const m=document.querySelector('.mz').getBoundingClientRect(),C=[...document.querySelectorAll('.cell')];const n=Math.round(Math.sqrt(C.length));
    return {n:n,x:m.left+5,y:m.top+5,s:parseFloat(document.querySelector('.ball').style.width),at:+document.querySelector('.ball').dataset.c,W:C.map(c=>c.dataset.w.split('').map(Number))}}""")
def solve(I, start, end):
    n = I["n"]; prev = {start: -1}; q = [start]; step = [-n, 1, n, -1]
    while q:
        a = q.pop(0)
        for d in range(4):
            b = a + step[d]
            if not I["W"][a][d] and b not in prev: prev[b] = a; q.append(b)
    out = []; c = end
    while c != start: out.insert(0, c); c = prev[c]
    return out
def ev(cdp, t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
def mid(I, c): return (I["x"] + (c % I["n"] + .5) * I["s"], I["y"] + (c // I["n"] + .5) * I["s"])
def drag(cdp, pg, cells, I):
    ev(cdp, "touchStart", mid(I, I["at"]))
    prev = mid(I, I["at"])
    for c in cells:
        q = mid(I, c)
        for k in (1, 2, 3, 4): ev(cdp, "touchMove", (prev[0] + (q[0] - prev[0]) * k / 4, prev[1] + (q[1] - prev[1]) * k / 4))
        prev = q; pg.wait_for_timeout(60)
    ev(cdp, "touchEnd")
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        touchy = tag != "desktop"
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=touchy)
        ctx.add_init_script("window.ZAD_SPEED=0.6"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        cdp = ctx.new_cdp_session(pg); pg.set_default_timeout(15000)
        try:
            pg.goto(url); check(pg, tag + " بداية"); pg.fill("#nm", "سالم"); pg.screenshot(path=str(out / f"{tag}-0.png")); pg.tap(".lv button[data-l='0']")
            for li, n in enumerate([3, 4, 5]):
                for rnd in range(3):
                    pg.wait_for_function(f"document.querySelectorAll('.cell').length=={n*n} && !document.querySelector('.mz.win') && document.querySelector('.ball').dataset.c=='0'"); pg.wait_for_timeout(300)
                    check(pg, f"{tag} م{li+1}")
                    I = info(pg)
                    if I["s"] < 56: bad.append(f"{tag} م{li+1}: خانة صغيرة {round(I['s'])}")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png"))
                        # لمس خانة بعيدة أو خلف جدار لا ينقل الكرة
                        far = n * n - 1; ev(cdp, "touchStart", mid(I, far)); ev(cdp, "touchEnd"); pg.wait_for_timeout(200)
                        if len(solve(I, 0, far)) > 3 and info(pg)["at"] != 0: bad.append(f"{tag} م{li+1}: قفزت الكرة")
                        wall = next((c for d, c in ((1, 1), (2, n)) if I["W"][0][d] and len(solve(I, 0, c)) > 3), None)
                        if wall is not None:
                            ev(cdp, "touchStart", mid(I, 0)); ev(cdp, "touchMove", mid(I, wall)); ev(cdp, "touchEnd"); pg.wait_for_timeout(300)
                            if info(pg)["at"] != 0 or "جدار" not in pg.inner_text(".msg"): bad.append(f"{tag} م{li+1}: الجدار لم يمنع الكرة")
                    I = info(pg); way = solve(I, I["at"], n * n - 1)
                    drag(cdp, pg, way[:len(way) // 2], I); I = info(pg)
                    if rnd == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
                    drag(cdp, pg, solve(I, I["at"], n * n - 1), I)
                    pg.wait_for_selector(".mz.win", timeout=3000)
                pg.wait_for_selector(".cert"); pg.wait_for_timeout(300); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".paper h2") != "سالم": bad.append(tag + ": الاسم لا يظهر")
                if li == 2: pg.screenshot(path=str(out / f"{tag}-9-cert.png"))
                if li < 2: pg.tap(".next")
            pg.tap(".alt")
            if pg.locator(".lv .done").count() != 3: bad.append(tag + ": المستويات المكتملة لا تُحفظ")
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
