#!/usr/bin/env python3
"""اختبار الإطار المشترك الجديد: python3 maint/frame_test.py [مجلد الصور]
يلعب ألعابًا من كل عائلة حتى شاشة النهاية مع ?zlk=1، ويتأكد أن الخلفية تظهر داخل اللعبة فقط،
وأن البومة تتفاعل، وأن الشكل يعود عند الخروج. يحتاج playwright (CHROME اختياري)."""
import functools, http.server, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{s.server_port}/zad-store/games/"
fails = []
def check(c, m):
    if not c: fails.append(m); print("FAIL", m)
ANSWER = "#stage #opts .opt:not(.dim), #stage .tgb.tg-opt, #stage .tgb.st-op"
with sync_playwright() as p:
    kw = {"args": ["--no-sandbox", "--no-zygote"]}
    if os.environ.get("CHROME"): kw["executable_path"] = os.environ["CHROME"]
    br = p.chromium.launch(**kw)
    c = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    c.route("**/*supabase.co/**", lambda r: r.abort())
    for gid in ("k6_g2food", "k6_g1beh", "k4_add", "fem", "k_fruit", "k6_g4sit"):
        pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(base + "?zlk=1#g=" + gid); pg.wait_for_timeout(1200)
        if pg.query_selector("#stage .lvpick button"): pg.click("#stage .lvpick button:not([disabled])")
        pg.wait_for_selector(ANSWER)
        check(pg.evaluate("document.body.classList.contains('znl')"), gid + " frame missing")
        owl_seen = set()
        for step in range(60):
            if pg.query_selector("#stage .win"): break
            hs = [h for h in pg.query_selector_all(ANSWER) if h.is_visible() and h.is_enabled() and "ok" not in (h.get_attribute("class") or "").split()]
            if hs:
                try: hs[step % len(hs)].click(timeout=1500)
                except Exception: pass
                pg.wait_for_timeout(250)
                for src in pg.evaluate("[...document.querySelectorAll('#buddy img')].filter(i=>i.offsetWidth).map(i=>i.getAttribute('src'))"):
                    if "owl-success" in src: owl_seen.add("success")
                    if "owl-encouraging" in src: owl_seen.add("encouraging")
            pg.wait_for_timeout(900)
        check(pg.query_selector("#stage .win") is not None, gid + " did not finish")
        check("success" in owl_seen, f"{gid} owl did not react {owl_seen}")
        pg.wait_for_timeout(800); pg.screenshot(path=f"{OUT}/end-{gid}.jpg", type="jpeg", quality=75)
        pg.evaluate("document.querySelector('#back').click()"); pg.wait_for_timeout(900)
        check(not pg.evaluate("document.body.classList.contains('znl')"), gid + " frame stays after leaving")
        check(not errs, f"{gid} js errors {errs[:2]}")
        print(gid, "ok" if not fails else "", sorted(owl_seen))
        pg.close()
    # المغامرة، والصفحة الرئيسية، ودون العلم
    for url, want in (("?zlk=1#a=let", True), ("?zlk=1", False), ("#g=fem", False), ("?zlk=0#g=fem", False)):
        pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(base + url); pg.wait_for_timeout(1800)
        got = pg.evaluate("document.body.classList.contains('znl')")
        if want is not None: check(got == want, f"{url} frame={got}")
        check(not errs, f"{url} js errors {errs[:2]}")
        print(url, "frame", got)
        pg.screenshot(path=f"{OUT}/page-{len(os.listdir(OUT))}.jpg", type="jpeg", quality=70)
        pg.close()
    br.close()
print("shots in", OUT); print("FAILED" if fails else "OK", len(fails)); sys.exit(1 if fails else 0)
