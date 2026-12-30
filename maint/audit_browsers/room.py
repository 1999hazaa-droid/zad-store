"""تحدي زاد على الخادم الحقيقي بمحركات مختلطة: مضيف + ثلاثة أطفال بأسماء «تجربة».  python room.py <مجلد> <محرك المضيف>"""
import sys, os, time, traceback
from common import serve
from playwright.sync_api import sync_playwright
out, H = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True); url = serve(); R = []
def check(name, ok, note=""): R.append((ok, name, note)); print("PASS" if ok else "FAIL", name, note, flush=True)
with sync_playwright() as p:
    B = {n: getattr(p, n).launch() for n in ("chromium", "firefox", "webkit")}
    for n, b in B.items(): print(n, b.version)
    plan = [(H, (1366, 768)), ("chromium", (390, 844)), ("firefox", (844, 390)), ("webkit", (820, 1180))]
    cx = [B[e].new_context(viewport={"width": w, "height": h}, locale="ar") for e, (w, h) in plan]
    pages = [c.new_page() for c in cx]; host, kids = pages[0], pages[1:]; errs = []; who = [e for e, _ in plan[1:]]
    for i, pg in enumerate(pages): pg.on("pageerror", lambda e, i=i: errs.append(f"{plan[i][0]}: {str(e)[:200]}"))
    names = ["تجربة ألف", "تجربة باء", "تجربة جيم"]
    def shot(pg, n): pg.screenshot(path=f"{out}/{n}.jpg", type="jpeg", quality=55)
    text = lambda pg: pg.inner_text("#app")
    try:
        host.goto(url + "live/host.html"); host.wait_for_selector("#qq", timeout=30000); host.fill("#ti", "تجربة توافق المتصفحات")
        QS = [("أي فاكهة لونها أصفر؟", "الموز", "التفاح"), ("كم عدد أيام الأسبوع؟", "سبعة", "خمسة"), ("أين تعيش السمكة؟", "الماء", "الشجرة")]
        for i, (q, a, c) in enumerate(QS):
            if i: host.click("#add"); host.wait_for_selector(f"text=السؤال {i+1}")
            host.fill("#qq", q); host.fill("[data-c='0']", a); host.fill("[data-c='1']", c)
        host.click("#go"); host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip()
        for i, k in enumerate(kids):
            k.goto(url + "live/?code=" + code); k.click("#go"); k.fill("#nm", names[i]); k.click("#go"); k.wait_for_selector("text=أنت في الغرفة", timeout=30000)
        host.wait_for_selector("text=3 في الغرفة", timeout=30000); check("دخول ثلاثة أجهزة", True); shot(host, "1-lobby")
        host.click("[data-a=start]")
        for n in range(3):
            t0 = time.time(); arrived = {}
            while len(arrived) < 3 and time.time() - t0 < 30:
                for i, k in enumerate(kids):
                    if i not in arrived and k.locator(".opt:not([disabled])").count(): arrived[i] = time.time() - t0
                host.wait_for_timeout(100)
            check(f"س{n+1}: وصل السؤال", len(arrived) == 3, " · ".join(f"{who[i]} {t:.1f}ث" for i, t in sorted(arrived.items())))
            if n == 1:
                for i, k in enumerate(kids):
                    k.reload(); k.wait_for_timeout(4000)
                    if k.locator("#resume").count(): k.click("#resume")
                    try: k.wait_for_selector(".opt:not([disabled])", timeout=20000); check(f"استعادة الطالب بعد التحديث ({who[i]})", True)
                    except Exception as e: check(f"استعادة الطالب بعد التحديث ({who[i]})", False)
                host.reload(); host.wait_for_timeout(5000)
                if host.locator("#cont").count(): host.click("#cont")
                host.wait_for_selector("[data-a]", timeout=20000); check(f"استعادة المضيف بعد التحديث ({H})", True)
            for i, k in enumerate(kids): k.locator(".opt").nth(0 if i < 2 else 1).click(timeout=15000)
            host.wait_for_selector("[data-a=next]", timeout=45000); host.wait_for_timeout(2500)
            check(f"س{n+1}: المضيف يرى الأسماء الثلاثة", all(x in text(host) for x in names)); shot(host, f"2-host-{n+1}")
            for i, k in enumerate(kids):
                k.wait_for_timeout(1500); t = text(k); other = [x for j, x in enumerate(names) if j != i and x in t]
                check(f"س{n+1}: {who[i]} لا يرى غيره ويرى نقاطه", not other and "نقاط" in t)
                if n == 0: shot(k, f"3-kid-{who[i]}")
            host.click("[data-a=next]")
        host.wait_for_selector(".podium", timeout=30000)
        for k in kids: k.wait_for_selector(".podium", timeout=30000)
        host.wait_for_timeout(6000)
        for i, k in enumerate(kids): check(f"الترتيب النهائي عند {who[i]}", all(x in text(k) for x in names)); shot(k, f"4-final-{who[i]}")
    except Exception as e:
        traceback.print_exc(); check("اكتمال السيناريو", False, str(e).split("\n")[0])
        for i, pg in enumerate(pages): shot(pg, f"fail-{i}")
    check("لا أخطاء JavaScript", not errs, "; ".join(errs[:4]))
    for b in B.values(): b.close()
open(f"{out}/result.md", "w").write(f"المضيف {H}\n" + "\n".join(f"- {'✅' if ok else '❌'} {n} {m}" for ok, n, m in R) + "\n")
