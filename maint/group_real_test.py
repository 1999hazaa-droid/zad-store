"""المرحلة ٥ على الموقع المنشور (منشور): زر «العب جماعياً» في «الجمع»، غرفة بطالبين حتى النتائج."""
import sys, os, re
from playwright.sync_api import sync_playwright
BASE = "https://1999hazaa-droid.github.io/zad-store/"
out = sys.argv[sys.argv.index("--out") + 1]; os.makedirs(out, exist_ok=True)
SIZES = ((375, 667, "phone"), (667, 375, "phone-land"), (390, 844, "iphone"), (820, 1180, "ipad"), (1180, 820, "ipad-land"), (1366, 768, "desk"), (768, 1024, "tab"), (1920, 1080, "wide"))
def main():
    bad, errs = [], []
    def ok(c, what):
        print(("نجح: " if c else "فشل: ") + what, flush=True)
        if not c: bad.append(what)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def device(k, w, h):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar", service_workers="block")
            pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}")); pg.set_default_timeout(45000)
            return pg
        def shot(pg, n): pg.screenshot(path=f"{out}/grp-{n}.png")
        h = device("host", 390, 844)
        h.goto(BASE + "games/#g=add"); h.wait_for_selector(".zgrp")
        ok(True, "الزائر العادي يرى الزر دون رابط معاينة")
        o = device("other", 390, 844); o.goto(BASE + "games/#g=sub"); o.wait_for_selector(".lvpick"); o.wait_for_timeout(800)
        ok(o.locator(".zgrp").count() == 0, "لعبة أخرى (الطرح) بلا زر")
        for w, ht, n in SIZES:
            h.set_viewport_size({"width": w, "height": ht}); h.wait_for_timeout(500)
            ok(h.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and h.locator(".zgrp").is_visible(), f"شاشة المستويات ({w}×{ht})"); shot(h, f"1-level-{n}")
        h.set_viewport_size({"width": 390, "height": 844})
        h.click(".zgrp"); h.wait_for_selector("#go")
        ok("الجمع" in h.inner_text("#app") and "10 أسئلة" in h.inner_text("#app"), "شاشة إنشاء الغرفة: اللعبة وعدد الأسئلة")
        for w, ht, n in SIZES:
            h.set_viewport_size({"width": w, "height": ht}); h.wait_for_timeout(400)
            ok(h.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"شاشة الإنشاء بلا تمرير أفقي ({w}×{ht})"); shot(h, f"2-setup-{n}")
        h.set_viewport_size({"width": 390, "height": 844})
        h.click("#go"); h.wait_for_selector(".bigcode"); code = h.inner_text(".bigcode").strip()
        ok(bool(re.fullmatch(r"\d{6}", code)), "أُنشئت الغرفة برمز")
        kids = [device("a", 375, 667), device("c", 820, 1180)]
        for pg, name in zip(kids, ("تجربة سالم", "تجربة مريم")):
            pg.goto(BASE + f"live/?code={code}"); pg.wait_for_selector("#code"); pg.click("#go"); pg.wait_for_selector("#nm"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة")
        h.click("[data-a=start]")
        for pg in kids: pg.wait_for_selector(".opt:not([disabled])")
        a = kids[0]; q = a.inner_text(".q"); shot(a, "3-student"); shot(h, "4-host")
        m = re.search(r"(\d+) \+ (\d+) = ؟", q)
        ok(bool(m) and "➕" in q, "السؤال يصل الطالب: " + q.replace("\u2066", "").replace("\u2069", ""))
        right = str(int(m.group(1)) + int(m.group(2))) if m else ""
        texts = a.locator(".opt").all_inner_texts()
        idx = next((i for i, t in enumerate(texts) if re.sub(r"[^\d]", "", t) == right), 0)
        a.locator(".opt").nth(idx).click()
        kids[1].locator(".opt").nth((idx + 1) % len(texts)).click()
        h.wait_for_timeout(2500)
        if h.locator("[data-a=end]").count() and h.locator(".opt.right").count() == 0: h.click("[data-a=end]")
        h.wait_for_selector(".opt.right"); shot(h, "5-host-result")
        ok(right and right in h.inner_text(".opt.right"), "الخادم يعلّم الإجابة الصحيحة")
        a.wait_for_timeout(2500); shot(a, "6-student-result")
        ok("تجربة مريم" not in a.inner_text("#app"), "الطالب لا يرى نتائج غيره")
        ok("تجربة سالم" in h.inner_text("#app"), "المنشئ يرى الأسماء")
        ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)
main()
