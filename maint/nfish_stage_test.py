"""«اصطد السمك» لكل عمر وصف داخل المنصة: يظهر في الأقسام، ويُلعب بلمس محاكى، وتُفحص المقاسات."""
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
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zfs-pond,#stage .zfs-slots,#stage .zfs-fish:not(.got),#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def start(pg):
    pg.goto("about:blank"); pg.goto(url); pg.wait_for_timeout(1500)
    for i in range(6):
        if pg.locator(".zak-lv").count(): break
        if pg.locator("#zstgo").count(): pg.tap("#zstgo", force=True)
        pg.wait_for_timeout(1500)
    pg.wait_for_selector(".zak-lv", timeout=15000)
def tap(pg, k):
    b = pg.locator(f".zfs-fish[data-n='{k}']").bounding_box()
    pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
STAGES = [("age1", 1, 0), ("age2", 2, 0), ("age3", 3, 0), ("age4", 4, 0), ("age5", 5, 0), ("age6", 6, 0), ("g1", 0, 1), ("g2", 0, 2), ("g3", 0, 3), ("g4", 0, 4)]
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        for st, age, grade in STAGES:
            if tag not in ("phone", "phone-small") and st not in ("age1", "age4", "g2", "g4"): continue
            ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True, service_workers="block", locale="ar-OM")
            kid = json.dumps({"ch": "boy", "age": age, "grade": grade, "name": "سالم", "u": 1})
            ctx.add_init_script("if(!localStorage.getItem('zlt')){localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',%s)}" % json.dumps(kid))
            pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)) if pg.url != "about:blank" and "Access is denied" not in str(e) else None)
            pg.set_default_timeout(20000); t0 = f"{tag} {st}"
            try:
                for li in ((0, 1, 2) if tag in ("phone", "phone-small") else (0, 2)):
                    start(pg); check(pg, t0 + " قائمة")
                    if li == 0 and tag == "phone": pg.screenshot(path=str(out / f"{st}-menu.png"))
                    pg.tap(f".zak-l[data-l='{li}']"); t = f"{t0} م{li+1}"
                    for rnd in range(2):
                        pg.wait_for_function("document.querySelectorAll('.zfs-fish').length && !document.querySelector('.zfs-fish.got')", timeout=30000); pg.wait_for_timeout(500)
                        check(pg, t); n = pg.locator(".zfs-fish").count()
                        labs = pg.evaluate("[...document.querySelectorAll('.zfs-fish')].sort((a,b)=>a.dataset.n-b.dataset.n).map(e=>+e.textContent)")
                        low = min(pg.locator(f".zfs-fish[data-n='{k}']").bounding_box()["width"] for k in range(1, n + 1))
                        if low < (48 if tag == "phone-land" else 72): bad.append(f"{t}: هدف صغير {round(low)}")
                        if pg.evaluate("[...document.querySelectorAll('.zfs-fish b,.zfs-slots span')].some(e=>e.scrollWidth>e.clientWidth+1)"): bad.append(t + ": رقم لا يتسع")
                        if rnd == 0 and tag in ("phone", "ipad") and li == 2: pg.screenshot(path=str(out / f"{st}-{tag}-3.png"))
                        if rnd == 0 and n > 1:
                            tap(pg, 2); pg.wait_for_timeout(500)
                            if pg.locator(".zfs-fish.got").count(): bad.append(t + ": الخطأ احتُسب")
                        for k in range(1, n + 1):
                            tap(pg, k); pg.wait_for_timeout(300)
                            if pg.locator(".zfs-slots .on").count() != k: bad.append(f"{t}: لم تُصطد {k}"); tap(pg, k); pg.wait_for_timeout(400)
                        got = pg.evaluate("[...document.querySelectorAll('.zfs-slots span')].map(e=>+e.textContent)")
                        if got != labs: bad.append(f"{t}: الخانات {got} {labs}")
                        if rnd == 0: pg.wait_for_selector(".zfs-slots .on", state="detached", timeout=30000)
                    pg.wait_for_selector(".zak-cert", timeout=30000); check(pg, t + " شهادة")
                if tag == "phone":
                    pg.goto("about:blank"); pg.goto(url.split("#")[0]); pg.wait_for_timeout(2500)
                    name = {"age1": "الترتيب", "age2": "الترتيب", "age3": "الأعداد", "age4": "الأعداد", "age5": "الأعداد", "age6": "الأعداد"}.get(st, "الرياضيات")
                    card = pg.locator(".zcat", has_text=name).first
                    pg.screenshot(path=str(out / f"{st}-home.png"))
                    pg.get_by_text("عرض الكل").first.click(); pg.wait_for_timeout(800)
                    card.scroll_into_view_if_needed(); card.tap(); pg.wait_for_timeout(1500)
                    g = pg.locator("[data-g='k_nfish']")
                    if not g.count(): bad.append(t0 + ": اللعبة لا تظهر في القسم " + name)
                    else: g.first.scroll_into_view_if_needed()
                    pg.screenshot(path=str(out / f"{st}-section.png"))
            except Exception as e:
                bad.append(f"{t0}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{st}-{tag}-fail.png"))
            if errs: bad.append(f"{t0}: JS {errs[0]}")
            ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
