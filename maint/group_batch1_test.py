"""الدفعة الأولى من الأسئلة المكتوبة (games/?p6=1): من نسخة الفرع محلياً وبغرف حقيقية، طالبان لكل لعبة."""
import sys, os, re, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BASE = os.environ.get("ZBASE") or "http://localhost:8765/zad-store/"
out = sys.argv[sys.argv.index("--out") + 1]; os.makedirs(out, exist_ok=True)
IDS = "k5_num50 k6_readq k6_g1madd k6_g1form k6_g1sent k6_g1prev k6_g1coop".split()
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): return super().translate_path(p.replace("/zad-store", "", 1) or "/")
    def log_message(self, *a): pass
if "localhost" in BASE:
    srv = http.server.ThreadingHTTPServer(("localhost", 8765), functools.partial(H, directory=ROOT))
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
        try:
            v = device("v-" + gid, 390, 844); v.goto(BASE + f"games/#g={gid}"); v.wait_for_selector(".lvpick"); v.wait_for_timeout(700)
            ok(v.locator(".zgrp").count() == 1, f"{gid}: الزائر يرى الزر"); v.context.close()
            h = device("h-" + gid, 390, 844); h.goto(BASE + f"games/#g={gid}"); h.wait_for_selector(".zgrp")
            h.screenshot(path=f"{out}/{gid}-1-button.png"); h.click(".zgrp"); h.wait_for_selector("#go")
            lst = json.loads(h.evaluate("sessionStorage.getItem('zc-game')"))["list"]; bank[gid] = lst
            ok(len(lst) >= (6 if gid == "k6_g1coop" else 8), f"{gid}: {len(lst)} أسئلة")
            if gid == "k6_g1sent":
                s = [x for x in lst if "بالصابون" in x["q"]]; ok(bool(s) and s[0]["q"].endswith("…… يدي بالصابون") and s[0]["choices"][s[0]["answer"]]["t"] == "أغسل", "جملة «أغسل» مصححة")
            h.click("#go"); h.wait_for_selector(".bigcode"); code = h.inner_text(".bigcode").strip()
            kids = [device("a-" + gid, 375, 667), device("b-" + gid, 820, 1180)]
            for pg, name in zip(kids, ("تجربة سالم", "تجربة مريم")):
                pg.goto(BASE + f"live/?code={code}"); pg.wait_for_selector("#code"); pg.click("#go"); pg.wait_for_selector("#nm"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة")
            h.click("[data-a=start]")
            for pg in kids: pg.wait_for_selector(".opt:not([disabled])")
            a = kids[0]; a.wait_for_selector("text=استعد!", state="hidden"); a.wait_for_timeout(1200); a.screenshot(path=f"{out}/{gid}-2-student.png")
            ok(all(p.evaluate(FIT) for p in [h] + kids), f"{gid}: بلا تمرير أفقي")
            first = lst[0]; right = first["choices"][first["answer"]]["t"]
            texts = [t.strip() for t in a.locator(".opt").all_inner_texts()]
            idx = next((i for i, t in enumerate(texts) if right in t), None)
            ok(idx is not None, f"{gid}: الإجابة الصحيحة ظاهرة للطالب")
            idx = idx or 0
            a.locator(".opt").nth(idx).click(); kids[1].locator(".opt").nth((idx + 1) % len(texts)).click()
            h.wait_for_timeout(2500)
            if h.locator("[data-a=end]").count() and h.locator(".opt.right").count() == 0: h.click("[data-a=end]")
            h.wait_for_selector(".opt.right"); h.screenshot(path=f"{out}/{gid}-3-host.png")
            ok(right in h.inner_text(".opt.right"), f"{gid}: الخادم يعلّم الإجابة الصحيحة")
            a.wait_for_timeout(2500); a.screenshot(path=f"{out}/{gid}-4-result.png")
            ok("تجربة مريم" not in a.inner_text("#app"), f"{gid}: الطالب لا يرى نتائج غيره")
            for pg in [h] + kids: pg.context.close()
        except Exception as e:
            ok(False, f"{gid}: {str(e)[:300]}")
    ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
    b.close()
json.dump(bank, open(f"{out}/questions.json", "w"), ensure_ascii=False, indent=1)
print("\n".join(bad) or "لا مشكلات")
sys.exit(1 if bad else 0)
