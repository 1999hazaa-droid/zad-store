"""يلعب «المزرعة» (k_farm) داخل المنصة بلمس محاكى: يخطئ مرة، ينهي المستويات، ويفحص المقاسات."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/zad-store/games/#g=k_farm" % srv.server_address[1]
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
bad = []
kid = {"id": "t", "n": "سالم", "age": 4}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zfm-an,#stage .zfm-scene,#stage .zfm-hear,#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def tap(pg, k):
    pg.locator(f".zfm-an[data-a='{k}']").scroll_into_view_if_needed(); pg.tap(f".zfm-an[data-a='{k}']")
def overlap(pg, tag):
    r = pg.evaluate("""()=>{const e=[...document.querySelectorAll('.zfm .zak-msg,.zfm-scene,.zfm-hear')].map(x=>x.getBoundingClientRect());return e.some((a,i)=>e.slice(i+1).some(b=>Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>2))}""")
    if r: bad.append(f"{tag}: عناصر فوق بعضها")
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
            todo = [(0, 4, 2), (1, 4, 4), (2, 6, 3)] if tag in ("phone", "phone-small", "ipad", "phone-land") else [(0, 4, 2), (2, 6, 3)]
            for li, n, rounds in todo:
                if li: pg.goto("about:blank"); start(pg)
                pg.tap(f".zak-l[data-l='{li}']")
                for rnd in range(rounds):
                    pg.wait_for_function(f"document.querySelectorAll('.zfm-an').length=={n} && !document.querySelector('.zfm-an.ok')", timeout=30000); pg.wait_for_timeout(600)
                    check(pg, f"{tag} م{li+1}"); overlap(pg, f"{tag} م{li+1}")
                    boxes = [x.bounding_box() for x in pg.locator(".zfm-an").all()]
                    low = min(min(x["width"], x["height"]) for x in boxes)
                    if low < {"phone-land": 56, "phone-small": 64}.get(tag, 72): bad.append(f"{tag} م{li+1}: هدف صغير {round(low)}")
                    if pg.evaluate("[...document.querySelectorAll('.zfm-an img')].some(i=>!i.complete||!i.naturalWidth)"): bad.append(f"{tag} م{li+1}: صورة لا تظهر")
                    if rnd == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png"))
                    keys = pg.evaluate("[...document.querySelectorAll('.zfm-an')].map(e=>e.dataset.a)")
                    order = keys if li == 0 else pg.evaluate("document.querySelector('.zfm-scene').dataset.ask.split(',')")
                    if li and rnd == 0:
                        w_ = next(k for k in keys if k not in order)
                        tap(pg, w_); pg.wait_for_timeout(700)
                        if "ليس هذا" not in pg.inner_text(".zak-msg") or pg.locator(".zfm-an.ok").count(): bad.append(f"{tag} م{li+1}: الخطأ لم يُعالج")
                        tap(pg, w_); pg.wait_for_timeout(700)
                        if pg.locator(".zfm-an.hint").count() != 1: bad.append(f"{tag} م{li+1}: لا يظهر التلميح")
                        pg.locator(".zfm-hear").scroll_into_view_if_needed(); pg.tap(".zfm-hear")
                    for i, k in enumerate(order):
                        tap(pg, k); pg.wait_for_timeout(350)
                        if i == 0 and rnd == 0:
                            if not pg.locator(f".zfm-an[data-a='{k}'].say").count(): bad.append(f"{tag} م{li+1}: الحيوان لا يتحرك")
                            pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
                pg.wait_for_selector(".zak-cert", timeout=30000); pg.wait_for_timeout(400); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".zak-cert b") != "سالم": bad.append(tag + ": الاسم لا يظهر: " + pg.inner_text(".zak-cert b"))
                pg.screenshot(path=str(out / f"{tag}-{li+1}-cert.png")); pg.tap(".zak-go")
                pg.wait_for_selector("#stage .win", timeout=15000); pg.screenshot(path=str(out / f"{tag}-{li+1}-end.png"))
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
