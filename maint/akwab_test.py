"""يلعب «أين اختبأ؟» (k_cup) داخل المنصة بلمس محاكى: يخطئ مرة، ينهي المستويات، ويفحص المقاسات."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/zad-store/games/#g=k_cup" % srv.server_address[1]
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820)}
bad = []
kid = {"id": "t", "n": "سالم", "age": 4}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def ready(pg): pg.wait_for_selector(".zak-table.zak-ready", timeout=30000); pg.wait_for_timeout(200)
def target(pg): return pg.query_selector(".zak-cup:has(.zak-pet)")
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
        pg.set_default_timeout(20000)
        try:
            start(pg); pg.wait_for_timeout(500); check(pg, tag + " اختيار"); pg.screenshot(path=str(out / f"{tag}-0.png"))
            for li in range(3 if tag in ("phone", "ipad") else 1):
                if li: pg.goto("about:blank"); start(pg)
                pg.tap(f".zak-l[data-l='{li}']")
                for rnd in range(3):
                    pg.wait_for_selector(".zak-cup.up")
                    if rnd == 0: pg.wait_for_timeout(400); pg.screenshot(path=str(out / f"{tag}-{li+1}-show.png")); first = target(pg).bounding_box()["x"]
                    ready(pg); boxes = [c.bounding_box() for c in pg.query_selector_all(".zak-cup")]
                    xs = sorted((b["x"], b["x"] + b["width"]) for b in boxes)
                    if any(xs[i][1] > xs[i+1][0] + 1 for i in range(len(xs)-1)): bad.append(f"{tag} م{li+1}: أكواب متداخلة")
                    if min(b["width"] for b in boxes) < 88: bad.append(f"{tag} م{li+1}: هدف لمس صغير {[round(b['width']) for b in boxes]}")
                    check(pg, f"{tag} م{li+1} سؤال")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-ask.png"))
                        pg.query_selector(".zak-cup:not(:has(.zak-pet))").tap(force=True)
                        pg.wait_for_selector(".zak-table:not(.zak-ready)"); ready(pg)
                        if pg.query_selector(".zak-cup.up"): bad.append(tag + ": لم تبدأ محاولة جديدة بعد الخطأ")
                    target(pg).tap(force=True); pg.wait_for_selector(".zak-cup.up")
                    if rnd == 1: pg.wait_for_timeout(500); pg.screenshot(path=str(out / f"{tag}-{li+1}-win.png"))
                    if rnd < 2: pg.wait_for_selector(".zak-table.zak-ready", state="detached", timeout=30000)
                pg.wait_for_selector(".zak-cert", timeout=30000); pg.wait_for_timeout(400); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".zak-cert b") != "سالم": bad.append(tag + ": الاسم لا يظهر: " + pg.inner_text(".zak-cert b"))
                pg.screenshot(path=str(out / f"{tag}-{li+1}-cert.png")); pg.tap(".zak-go")
                pg.wait_for_selector("#stage .win", timeout=15000); pg.screenshot(path=str(out / f"{tag}-{li+1}-end.png"))
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
