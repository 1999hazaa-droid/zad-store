#!/usr/bin/env python3
"""اختبار «الشكل الجديد» على لعبة الجمع: python3 maint/look_test.py [مجلد الصور]
يلعب المستويات بالسحب واللمس على 8 مقاسات، ويفحص التمرير والأزرار، وأن الشكل القديم لا يتغير دون ?zlk=1.
يحتاج playwright. CHROME=مسار متصفح Chromium اختياري."""
import functools, http.server, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
os.makedirs(OUT, exist_ok=True)
SIZES = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve():
    top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_port}/zad-store/games/"

fails = []
def check(cond, msg):
    if not cond: fails.append(msg); print("FAIL", msg)

def answer(pg):
    return pg.evaluate("()=>{const n=document.querySelector('#stage .eq').textContent.match(/\\d+/g).map(Number);return n[0]+n[1]}")

def opt(pg, value, right=True):
    for h in pg.query_selector_all("#opts .opt"):
        if (h.inner_text().strip() == str(value)) == right: return h

with sync_playwright() as p:
    kw = {"args": ["--no-sandbox", "--no-zygote"]}
    if os.environ.get("CHROME"): kw["executable_path"] = os.environ["CHROME"]
    br = p.chromium.launch(**kw)
    base = serve()
    def ctx(w, h, touch=False):
        c = br.new_context(viewport={"width": w, "height": h}, service_workers="block", has_touch=touch)
        c.route("**/*supabase.co/**", lambda r: r.abort())
        return c
    for w, h in SIZES:
        tag = f"{w}x{h}"; c = ctx(w, h); pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        # قبل: الشكل الحالي
        pg.goto(base + "#g=add"); pg.wait_for_selector("#stage .lvpick button")
        pg.click("#stage .lvpick button:not([disabled])"); pg.wait_for_selector("#opts .opt"); pg.wait_for_timeout(600)
        check(not pg.query_selector(".zlk-board") and not pg.evaluate("document.body.classList.contains('zlk')"), tag + " new look shows without flag")
        pg.screenshot(path=f"{OUT}/before-{tag}.jpg", type="jpeg", quality=80)
        base_h = pg.evaluate("document.documentElement.scrollHeight")
        # بعد
        pg.goto(base + "?zlk=1#g=add"); pg.wait_for_selector("#stage .lvpick button")
        pg.click("#stage .lvpick button:not([disabled])"); pg.wait_for_selector(".zlk-board"); pg.wait_for_timeout(600)
        pg.screenshot(path=f"{OUT}/after-{tag}.jpg", type="jpeg", quality=80)
        sw, sh = pg.evaluate("[document.documentElement.scrollWidth, document.documentElement.scrollHeight]")
        check(sw <= w, f"{tag} horizontal scroll {sw}")
        check(sh <= max(h, base_h) + 2, f"{tag} vertical scroll {sh} (before {base_h})")
        print(tag, "height", sh, "before", base_h)
        for o in pg.query_selector_all("#opts .opt"):
            b = o.bounding_box(); check(b["x"] >= 0 and b["y"] + b["height"] <= h and b["x"] + b["width"] <= w, f"{tag} option off screen {b}")
        n = pg.evaluate("()=>{const e=document.querySelector('#stage .eq').textContent.match(/\\d+/g).map(Number);return [e[0]+e[1],document.querySelectorAll('.zlk-item').length]}")
        check(n[0] == n[1], f"{tag} item count {n}")
        # لعبة كاملة: خطأ ثم صواب، بالسحب واللمس بالتناوب
        rounds = 0
        while rounds < 12 and not pg.query_selector("#stage .win"):
            pg.wait_for_selector("#opts .opt:not(.ok)")
            val = answer(pg)
            if rounds == 0:
                bad = opt(pg, val, False); bad.click(); pg.wait_for_timeout(100)
                check("no" in bad.get_attribute("class"), tag + " wrong answer not marked"); pg.wait_for_timeout(600)
                check(not pg.query_selector(".zlk-slot.full"), tag + " slot filled on wrong answer")
            good = opt(pg, val)
            if rounds % 2 == 0:
                a = good.bounding_box(); t = pg.query_selector(".zlk-slot").bounding_box()
                pg.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2); pg.mouse.down()
                pg.mouse.move(t["x"] + t["width"] / 2, t["y"] + t["height"] / 2, steps=8); pg.mouse.up()
            else:
                good.click()
            pg.wait_for_timeout(200)
            check(pg.query_selector(".zlk-slot.full") is not None, f"{tag} round {rounds} answer not accepted")
            if rounds == 0:
                pg.wait_for_timeout(700); pg.screenshot(path=f"{OUT}/right-{tag}.jpg", type="jpeg", quality=80)
            rounds += 1
            pg.wait_for_function("()=>document.querySelector('#stage .win')||document.querySelector('#opts .opt:not(.ok)')&&!document.querySelector('.zlk-slot.full')", timeout=20000)
        pg.wait_for_selector("#stage .win", timeout=8000); pg.wait_for_timeout(900)
        check(rounds >= 5, f"{tag} rounds {rounds}")
        pg.screenshot(path=f"{OUT}/end-{tag}.jpg", type="jpeg", quality=80)
        # الخروج يعيد الشكل العادي
        pg.evaluate("document.querySelector('#back').click()"); pg.wait_for_timeout(900)
        check(not pg.evaluate("document.body.classList.contains('zlk')"), tag + " look stays after leaving")
        check(not errs, f"{tag} js errors {errs[:2]}")
        print(tag, "rounds", rounds)
        c.close()
    br.close()
print("shots in", OUT)
print("FAILED" if fails else "OK", len(fails))
sys.exit(1 if fails else 0)
