"""رسالة التأخر: تظهر إذا لم يصل شيء من الخادم، ولا تظهر في التحميل العادي، وزرها يعيد التحميل. وقصّ النص للنطق كما كان."""
import os, sys, functools, http.server, tempfile, threading
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from layout_test import ROOT, KID
from playwright.sync_api import sync_playwright
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top)); s.handle_error = lambda *a: None
threading.Thread(target=s.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{s.server_port}/zad-store/"
PAGES = ["live/host.html", "live/family.html", "live/", "portfolio/", "portfolio/works/", "portfolio/cert/", "portfolio/report/"]
bad = 0; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    for eng in ("chromium", "firefox", "webkit"):
        b = getattr(p, eng).launch()
        for slow in (True, False):
            held = []
            def guard(route):
                r = route.request; u = r.url
                if "supabase.co" not in u: return route.continue_()
                if slow: held.append(route); return
                if r.method in ("GET", "HEAD", "OPTIONS") or "rpc/" in u: return route.continue_() if "stat_hit" not in u else route.abort()
                return route.abort()
            for path in PAGES:
                c = b.new_context(viewport={"width": 390, "height": 844}, locale="ar", service_workers="block"); c.route("**/*", guard); pg = c.new_page(); E = []
                pg.on("pageerror", lambda e: E.append(str(e)[:120]))
                pg.goto(BASE + path, wait_until="domcontentloaded"); pg.wait_for_timeout(17000)
                n = pg.locator("#zretry").count(); extra = ""
                if slow and n:
                    if eng == "webkit" or path == "live/host.html": pg.screenshot(path=f"{out}/{eng}-{path.replace('/', '_')}.png")
                    pg.evaluate("window.__old=1"); pg.click("#zretry button"); pg.wait_for_timeout(2500)
                    extra = "reloaded" if not pg.evaluate("window.__old||0") else "NOT-reloaded"
                loading = pg.evaluate("(function(){var x=document.getElementById('app')||document.getElementById('aview');return x?x.textContent.trim().slice(0,70):''})()")
                print("R", eng, "slow" if slow else "normal", path, "msg" if n else "nomsg", extra, E[:1], loading.replace("\n", " ") if not slow else "", flush=True)
                if (not slow and n) or extra == "NOT-reloaded": bad += 1
                c.close()
        pg = b.new_page(viewport={"width": 390, "height": 844}); pg.route("**/*", lambda r: r.abort() if "supabase.co" in r.request.url else r.continue_())
        pg.add_init_script(KID)
        E = []; pg.on("pageerror", lambda e: E.append(str(e)[:160])); pg.goto(BASE + "games/"); pg.wait_for_timeout(3000)
        n = pg.locator(".zcat").count(); pg.locator(".zcat").first.click(); pg.wait_for_timeout(800)
        pg.locator(".grid.zkg .gcard:not([data-g=huroofi])").first.click(); pg.wait_for_timeout(1200)
        if pg.locator(".lvpick button:visible").count(): pg.locator(".lvpick button:visible").first.click(); pg.wait_for_timeout(800)
        st = pg.locator("#stage").count(); print("R", eng, "games cats", n, "stage", st, "errors", E[:2], flush=True)
        if E or not n or not st: bad += 1
        b.close()
print("BAD", bad)
