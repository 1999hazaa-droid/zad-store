"""يلعب «المتاهة» (k5_maze) داخل المنصة بلمس محاكى: يخطئ مرة، ينهي المستويات، ويفحص المقاسات."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/zad-store/games/#g=k5_maze" % srv.server_address[1]
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
bad = []
kid = {"id": "t", "n": "سالم", "age": 4}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zmz-mz,#stage .zmz-board,#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def info(pg):
    return pg.evaluate("""()=>{const m=document.querySelector('.zmz-mz').getBoundingClientRect(),C=[...document.querySelectorAll('.zmz-c')];const n=Math.round(Math.sqrt(C.length));
    return {n:n,x:m.left+5,y:m.top+5,s:parseFloat(document.querySelector('.zmz-ball').style.width),at:+document.querySelector('.zmz-ball').dataset.c,W:C.map(c=>c.dataset.w.split('').map(Number))}}""")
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
def start(pg):
    pg.goto(url); pg.wait_for_timeout(1500)
    if pg.locator("#zstgo").count(): pg.tap("#zstgo")
    pg.wait_for_selector(".zak-lv", timeout=20000)
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True, service_workers="block", locale="ar-OM")
        ctx.add_init_script("""if(!localStorage.getItem('zlt')){localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',JSON.stringify({ch:'boy',age:4,name:'سالم',u:Date.now()}))}""")
        pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)) if pg.url != "about:blank" and "Access is denied" not in str(e) else None)
        cdp = ctx.new_cdp_session(pg); pg.set_default_timeout(20000)
        try:
            start(pg); pg.wait_for_timeout(500); check(pg, tag + " اختيار"); pg.screenshot(path=str(out / f"{tag}-0.png"))
            levels = [3, 4, 5] if tag in ("phone", "phone-small", "ipad", "phone-land") else [3, 5]
            for li, n in enumerate(levels):
                lv = {3: 0, 4: 1, 5: 2}[n]
                if li: pg.goto("about:blank"); start(pg)
                pg.tap(f".zak-l[data-l='{lv}']")
                for rnd in range(3):
                    pg.wait_for_function(f"document.querySelectorAll('.zmz-c').length=={n*n} && !document.querySelector('.zmz-mz.win') && document.querySelector('.zmz-ball').dataset.c=='0'"); pg.wait_for_timeout(500)
                    check(pg, f"{tag} م{lv+1}")
                    pg.locator(".zmz-board").scroll_into_view_if_needed()
                    I = info(pg)
                    if I["s"] < {"phone-land": 32, "phone-small": 44}.get(tag, 50): bad.append(f"{tag} م{lv+1}: خانة صغيرة {round(I['s'])}")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{lv+1}-start.png"))
                        wall = next((c for d, c in ((1, 1), (2, n)) if I["W"][0][d] and len(solve(I, 0, c)) > 3), None)
                        if wall is not None:
                            ev(cdp, "touchStart", mid(I, 0)); ev(cdp, "touchMove", mid(I, wall)); ev(cdp, "touchEnd"); pg.wait_for_timeout(400)
                            if info(pg)["at"] != 0 or "جدار" not in pg.inner_text(".zak-msg"): bad.append(f"{tag} م{lv+1}: الجدار لم يمنع الكرة")
                    I = info(pg); way = solve(I, I["at"], n * n - 1)
                    drag(cdp, pg, way[:len(way) // 2], I); pg.wait_for_timeout(200)
                    if rnd == 0: pg.screenshot(path=str(out / f"{tag}-{lv+1}-mid.png"))
                    I = info(pg); drag(cdp, pg, solve(I, I["at"], n * n - 1), I)
                    pg.wait_for_selector(".zmz-mz.win", timeout=4000)
                pg.wait_for_selector(".zak-cert", timeout=30000); pg.wait_for_timeout(400); check(pg, f"{tag} شهادة{lv+1}")
                if pg.inner_text(".zak-cert b") != "سالم": bad.append(tag + ": الاسم لا يظهر: " + pg.inner_text(".zak-cert b"))
                pg.screenshot(path=str(out / f"{tag}-{lv+1}-cert.png")); pg.tap(".zak-go")
                pg.wait_for_selector("#stage .win", timeout=15000); pg.screenshot(path=str(out / f"{tag}-{lv+1}-end.png"))
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
