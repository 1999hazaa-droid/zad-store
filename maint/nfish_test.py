"""يلعب «اصطد السمك» (k_nfish) داخل المنصة بلمس محاكى: يخطئ مرة، ينهي المستويات، ويفحص المقاسات."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/zad-store/games/#g=k_nfish" % srv.server_address[1]
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
bad = []
kid = {"id": "t", "n": "سالم", "age": 4}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zfs-fish:not(.got),#stage .zfs-pond,#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def center(pg, n):
    b = pg.locator(f".zfs-fish[data-n='{n}']").bounding_box(); return (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
def touch(cdp, pg, n, drag):
    def ev(t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
    if drag:
        b = pg.locator(".zfs-pond").bounding_box(); s = (b["x"] + b["width"] / 2, b["y"] + 10); ev("touchStart", s); c = center(pg, n)
        for i in range(1, 6): ev("touchMove", (s[0] + (c[0] - s[0]) * i / 5, s[1] + (c[1] - s[1]) * i / 5))
        ev("touchMove", center(pg, n)); ev("touchEnd")
    else:
        c = center(pg, n); ev("touchStart", c); ev("touchEnd")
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
            levels = [3, 5, 5] if tag in ("phone", "phone-small", "ipad") else [3, 5]
            for li, n in enumerate(levels):
                if li: pg.goto("about:blank"); start(pg)
                pg.tap(f".zak-l[data-l='{li}']")
                for rnd in range(2):
                    pg.wait_for_function(f"document.querySelectorAll('.zfs-fish:not(.got)').length=={n} && !document.querySelector('.zfs-slots .on')")
                    pg.wait_for_timeout(500); check(pg, f"{tag} م{li+1}")
                    boxes = [pg.locator(f".zfs-fish[data-n='{k}']").bounding_box() for k in range(1, n+1)]
                    if min(b["width"] for b in boxes) < 80: bad.append(f"{tag} م{li+1}: هدف لمس صغير {[round(b['width']) for b in boxes]}")
                    for i, x in enumerate(boxes):
                        for y in boxes[i+1:]:
                            if min(x["x"]+x["width"], y["x"]+y["width"]) - max(x["x"], y["x"]) > 4 and min(x["y"]+x["height"], y["y"]+y["height"]) - max(x["y"], y["y"]) > 4: bad.append(f"{tag} م{li+1}: سمك متداخل")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png")); touch(cdp, pg, 2, False); pg.wait_for_timeout(600)
                        if pg.locator(".zfs-slots .on").count() or "ليست هذه" not in pg.inner_text(".zak-msg"): bad.append(f"{tag} م{li+1}: الخطأ لم يُعالج")
                    for k in range(1, n+1):
                        touch(cdp, pg, k, drag=(k % 2 == 0 or rnd == 1)); pg.wait_for_timeout(450)
                        if pg.locator(".zfs-slots .on").count() != k: bad.append(f"{tag} م{li+1} ج{rnd+1}: لم تُصطد السمكة {k}"); touch(cdp, pg, k, False); pg.wait_for_timeout(450)
                        if k == 2 and rnd == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
                pg.wait_for_selector(".zak-cert", timeout=30000); pg.wait_for_timeout(400); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".zak-cert b") != "سالم": bad.append(tag + ": الاسم لا يظهر: " + pg.inner_text(".zak-cert b"))
                pg.screenshot(path=str(out / f"{tag}-{li+1}-cert.png")); pg.tap(".zak-go")
                pg.wait_for_selector("#stage .win", timeout=15000); pg.screenshot(path=str(out / f"{tag}-{li+1}-end.png"))
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
