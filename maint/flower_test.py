"""يلعب «اسقِ الزهرة» (k_flower) داخل المنصة بلمس محاكى: يخطئ مرة، ينهي المستويات، ويفحص المقاسات."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/zad-store/games/#g=k_flower" % srv.server_address[1]
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
bad = []
kid = {"id": "t", "n": "سالم", "age": 4}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zfl-pot,#stage .zfl-garden,#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def target(pg):
    return pg.evaluate("""()=>{const P=[...document.querySelectorAll('.zfl-pot')];const a=P.findIndex(p=>p.classList.contains('ask'));if(a>=0)return a;
    const m=document.querySelector('.zak-msg').textContent,n=['الأحمر','الأزرق','الأصفر'].findIndex(x=>m.includes(x));return n>=0?P.findIndex(p=>+p.dataset.c===n):0}""")
def ev(cdp, t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
def water(cdp, pg, i, until):
    pg.locator(".zfl-garden").scroll_into_view_if_needed()
    c0 = pg.locator(".zfl-can").bounding_box(); a = (c0["x"] + c0["width"] / 2, c0["y"] + c0["height"] / 2)
    b = pg.locator(".zfl-pot").nth(i).bounding_box(); g = pg.locator(".zfl-garden").bounding_box()
    s = pg.evaluate("parseFloat(document.querySelector('.zfl-can').style.width)")
    c = (min(b["x"] + b["width"] / 2 + s * .395, g["x"] + g["width"] - 1), max(g["y"] + s * .5, b["y"] + b["height"] * .68 - 40 - s * .052))
    ev(cdp, "touchStart", a)
    for k in range(1, 7): ev(cdp, "touchMove", (a[0] + (c[0] - a[0]) * k / 6, a[1] + (c[1] - a[1]) * k / 6))
    try: pg.wait_for_function(until, timeout=8000)
    finally: ev(cdp, "touchEnd")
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
            levels = [1, 3, 3] if tag in ("phone", "phone-small", "ipad", "phone-land") else [1, 3]
            for li, n in enumerate(levels):
                if li: pg.goto("about:blank"); start(pg)
                pg.tap(f".zak-l[data-l='{li}']")
                for rnd in range(2):
                    pg.wait_for_function(f"document.querySelectorAll('.zfl-pot').length=={n} && !document.querySelector('.zfl-slots .on')")
                    pg.wait_for_timeout(500); check(pg, f"{tag} م{li+1}")
                    cs = pg.locator(".zfl-can").bounding_box()["width"]; pw = pg.locator(".zfl-pot").first.bounding_box()["width"]
                    if cs < 90 or pw < 60: bad.append(f"{tag} م{li+1}: هدف صغير إبريق {round(cs)} أصيص {round(pw)}")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png"))
                        if n > 1:
                            w_ = (target(pg) + 1) % n; water(cdp, pg, w_, "document.querySelector('.zak-msg').textContent.startsWith('ليس')"); pg.wait_for_timeout(300)
                            if pg.locator(".zfl-slots .on").count() or float(pg.locator(".zfl-pot").nth(w_).get_attribute("data-g")) > 0: bad.append(f"{tag} م{li+1}: الخطأ كبّر الزهرة")
                    for k in range(n):
                        water(cdp, pg, target(pg), f"document.querySelectorAll('.zfl-slots .on').length>={k+1}")
                        if rnd == 0 and k == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
                pg.wait_for_selector(".zak-cert", timeout=30000); pg.wait_for_timeout(400); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".zak-cert b") != "سالم": bad.append(tag + ": الاسم لا يظهر: " + pg.inner_text(".zak-cert b"))
                pg.screenshot(path=str(out / f"{tag}-{li+1}-cert.png")); pg.tap(".zak-go")
                pg.wait_for_selector("#stage .win", timeout=15000); pg.screenshot(path=str(out / f"{tag}-{li+1}-end.png"))
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
