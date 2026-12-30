"""قبل/بعد: ما تنزّله صفحة الألعاب عند أول زيارة، ثم هل ينجح التنزيل بالزر ويعمل بلا إنترنت (محاكاة على خادم محلي)."""
import functools, http.server, json, os, sys, tempfile, threading, time
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "maint"))
from layout_test import KID
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; BEFORE = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
def serve(root):
    top = tempfile.mkdtemp(); os.symlink(root, os.path.join(top, "zad-store"))
    n = {"r": 0, "b": 0}
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def copyfile(self, src, dst):
            d = src.read(); n["r"] += 1; n["b"] += len(d); dst.write(d)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top)); s.handle_error = lambda *a: None
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_port}/zad-store/", n
def guard(route):
    u = route.request.url
    if u.startswith(("http://127.0.0.1", "data:", "blob:")) or "fonts.g" in u: return route.continue_()
    return route.abort()
SIZES = {"جوال-رأسي": (390, 844), "جوال-أفقي": (844, 390), "آيباد-رأسي": (820, 1180), "آيباد-أفقي": (1180, 820), "كمبيوتر-أفقي": (1366, 768), "كمبيوتر-رأسي": (1080, 1920)}
R = {}; fails = []
def check(name, ok, note=""):
    print("PASS" if ok else "FAIL", name, note, flush=True)
    if not ok: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch()
    def open_(url, size):
        cx = b.new_context(viewport={"width": size[0], "height": size[1]}, locale="ar"); cx.add_init_script(KID); cx.route("**/*", guard)
        pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:150])); pg.goto(url + "games/", wait_until="load"); return cx, pg, errs
    for tag, root in (("قبل", BEFORE), ("بعد", ROOT)):
        url, n = serve(root); cx, pg, errs = open_(url, SIZES["جوال-رأسي"]); pg.wait_for_timeout(40000)
        R[tag] = {"طلبات": n["r"], "ميجابايت": round(n["b"] / 1048576, 1), "الحالة": pg.evaluate("window.__zo && window.__zo.S.state"), "أخطاء": errs}
        print(tag, json.dumps(R[tag], ensure_ascii=False), flush=True); pg.screenshot(path=f"{OUT}/{tag}-جوال.png"); cx.close()
    check("لا تنزيل تلقائي بعد التعديل", R["بعد"]["الحالة"] == "none" and R["بعد"]["ميجابايت"] < R["قبل"]["ميجابايت"] / 2)
    DIAG = """() => ({entries: ['#zo-pill','#zo-strip','#zo-banner'].map(q => { const e = document.querySelector(q); if (!e) return q + ': غير موجود'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
      return q + ': ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + getComputedStyle(e).display + (t && e.contains(t) ? ' ظاهر' : ' مغطى') + ' parent=' + e.parentElement.className; }),
      tops: [...document.querySelectorAll('.top')].map(e => e.parentElement.className + ' > ' + e.className + ' h=' + Math.round(e.getBoundingClientRect().height) + ' app=' + !!e.closest('#app')), bars: [...document.querySelectorAll('#app > *, body > header, #app > * > *')].slice(0, 14).map(e => e.tagName + '.' + e.className)})"""
    for tag, root in (("قبل", BEFORE), ("بعد", ROOT)):
        url, n = serve(root); cx, pg, errs = open_(url, SIZES["جوال-رأسي"]); pg.wait_for_timeout(5000)
        print(tag, "DIAG", json.dumps(pg.evaluate(DIAG), ensure_ascii=False), flush=True); cx.close()
    url, n = serve(ROOT)
    for name, size in SIZES.items():
        cx, pg, errs = open_(url, size); pg.wait_for_timeout(4000)
        hs = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        pg.screenshot(path=f"{OUT}/{name}.png")
        # الطريق الحقيقي كما يضغطه المستخدم: «المزيد» أسفل الشاشة ← ألعابي المحمّلة
        more = pg.locator(".zhub .h3nav button").nth(3)
        if more.is_visible():
            more.click(); pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/{name}-قائمة.png")
            off = pg.locator(".h3off"); check(f"{name}: «ألعابي المحمّلة» في قائمة المزيد", off.is_visible())
            off.click(); pg.wait_for_timeout(800)
        else:
            check(f"{name}: لا يوجد «المزيد» — طريق التنزيل غير ظاهر", False)
            print(name, "VISIBLE", pg.evaluate("() => [...document.querySelectorAll('a,button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.top < 90 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => (e.innerText || e.getAttribute('aria-label') || e.id || e.className).trim().slice(0, 20))"), flush=True)
            pg.evaluate("window.__zo.openPanel()"); pg.wait_for_timeout(800)
        btn = pg.locator("#zo-panel [data-a=dl]").first
        check(f"{name}: زر «نزّل» ظاهر ولا تمرير أفقي ولا أخطاء", btn.is_visible() and hs <= 1 and not errs, "; ".join(errs[:2]))
        pg.screenshot(path=f"{OUT}/{name}-لوحة.png"); cx.close()
    cx, pg, errs = open_(url, SIZES["جوال-رأسي"]); pg.wait_for_timeout(3000)
    pg.evaluate("window.__zo.openPanel()"); pg.locator("#zo-panel [data-a=dl]").first.click()
    pg.wait_for_function("window.__zo.S.state === 'ready'", timeout=240000); check("التنزيل بالزر يكتمل", True, f"{round(n['b']/1048576,1)}MB خلال الجلسات")
    cx.set_offline(True); pg.reload(wait_until="load"); pg.wait_for_timeout(5000)
    check("الألعاب تفتح بلا إنترنت بعد التنزيل", pg.evaluate("!!document.querySelector('#app') && document.querySelector('#app').innerText.length > 40") and pg.evaluate("window.__zo && window.__zo.S.state") == "ready")
    pg.screenshot(path=f"{OUT}/بلا-إنترنت.png"); cx.close(); b.close()
json.dump({"R": R, "fails": fails}, open(f"{OUT}/offline.json", "w"), ensure_ascii=False, indent=1)
print("النتيجة:", "نجح" if not fails else fails)
