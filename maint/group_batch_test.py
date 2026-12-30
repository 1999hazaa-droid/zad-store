"""«العب جماعياً» لدفعة من الألعاب المكتوبة: من نسخة الفرع محلياً. كل لعبة: الزر وقائمة الأسئلة وصفحة المنشئ، وغرفة حقيقية بطالبين لعيّنة منها."""
import sys, os, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BASE = os.environ.get("ZBASE") or "http://localhost:8765/zad-store/"
out = sys.argv[sys.argv.index("--out") + 1]; os.makedirs(out, exist_ok=True)
IDS = open(os.path.join(ROOT, "maint/group_ids.txt")).read().split()
ROOMS = set(IDS)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): return super().translate_path(p.replace("/zad-store", "", 1) or "/")
    def log_message(self, *a): pass
class Quiet(http.server.ThreadingHTTPServer):
    def handle_error(self, *a): pass
if "localhost" in BASE:
    srv = Quiet(("localhost", 8765), functools.partial(H, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
bad, errs, bank = [], [], {}
def ok(c, what):
    print(("نجح: " if c else "فشل: ") + what, flush=True)
    if not c: bad.append(what)
FIT = "document.documentElement.scrollWidth <= innerWidth + 1"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    def device(k, w, h):
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar", service_workers="block")
        pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}")); pg.set_default_timeout(45000)
        return pg
    for gid in IDS:
        opened = []
        try:
            h = device("h-" + gid, 390, 844); opened.append(h)
            h.goto(BASE + f"games/#g={gid}"); h.wait_for_selector(".zgrp")
            h.screenshot(path=f"{out}/{gid}-1-button.png"); h.click(".zgrp"); h.wait_for_selector("#go")
            lst = json.loads(h.evaluate("sessionStorage.getItem('zc-game')"))["list"]; bank[gid] = lst
            ok(len(lst) >= 5 and h.evaluate(FIT), f"{gid}: الزر وقائمة من {len(lst)} أسئلة")
            if gid in ROOMS:
                ok(h.input_value("#s") == "60", f"{gid}: الوقت المبدئي للقصة 60 ثانية"); h.screenshot(path=f"{out}/{gid}-0-setup.png", full_page=True); h.click("#go"); h.wait_for_selector(".bigcode"); code = h.inner_text(".bigcode").strip()
                kids = [device("a-" + gid, 375, 667), device("b-" + gid, 820, 1180)]; opened += kids
                for pg, name in zip(kids, ("تجربة سالم", "تجربة مريم")):
                    pg.goto(BASE + f"live/?code={code}"); pg.wait_for_selector("#code"); pg.click("#go"); pg.wait_for_selector("#nm"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة")
                h.click("[data-a=start]")
                for pg in kids: pg.wait_for_selector(".opt:not([disabled])")
                a = kids[0]; a.wait_for_timeout(5000); a.screenshot(path=f"{out}/{gid}-2-student.png"); a.screenshot(path=f"{out}/{gid}-2-student-full.png", full_page=True)
                ok(a.locator(".q.long").count() == 1, f"{gid}: القصة بالخط الأصغر")
                ok(all(p.evaluate(FIT) for p in [h] + kids), f"{gid}: الغرفة بلا تمرير أفقي")
                first = lst[0]; right = first["choices"][first["answer"]]["t"]
                texts = [t.strip() for t in a.locator(".opt").all_inner_texts()]
                idx = next((i for i, t in enumerate(texts) if t.split("\n")[-1].strip() == right), None)
                if idx is None: idx = next((i for i, t in enumerate(texts) if right in t), None)
                ok(idx is not None, f"{gid}: الإجابة الصحيحة ظاهرة للطالب")
                idx = idx or 0
                a.locator(".opt").nth(idx).click(); kids[1].locator(".opt").nth((idx + 1) % len(texts)).click()
                h.wait_for_timeout(2500)
                if h.locator("[data-a=end]").count() and h.locator(".opt.right").count() == 0: h.click("[data-a=end]")
                h.wait_for_selector(".opt.right"); h.screenshot(path=f"{out}/{gid}-3-host.png")
                ok(right in h.inner_text(".opt.right"), f"{gid}: الخادم يعلّم الإجابة الصحيحة")
                a.wait_for_timeout(2000)
                ok("تجربة مريم" not in a.inner_text("#app"), f"{gid}: الطالب لا يرى نتائج غيره")
        except Exception as e:
            ok(False, f"{gid}: {str(e)[:300]}")
        for pg in opened: pg.context.close()
    ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
    b.close()
json.dump(bank, open(f"{out}/questions.json", "w"), ensure_ascii=False, indent=1)
print("\n".join(bad) or "لا مشكلات")
sys.exit(1 if bad else 0)
