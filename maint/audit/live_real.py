"""تحدي زاد على الخادم الحقيقي: مضيف + ثلاثة أجهزة بأسماء تجريبية. الخصوصية، التزامن، انقطاع الإنترنت، الترتيب النهائي."""
import sys, os, time, traceback
from common import serve
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True); url = serve(); R = []
def check(name, ok, note=""): R.append((ok, name, note)); print("PASS" if ok else "FAIL", name, note, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    cx = [b.new_context(viewport={"width": w, "height": h}, locale="ar") for w, h in ((390, 844), (820, 1180), (1366, 768), (844, 390))]
    pages = [c.new_page() for c in cx]; host, kids = pages[0], pages[1:]; errs = []
    for pg in pages: pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    names = ["تجربة ألف", "تجربة باء", "تجربة جيم"]
    def shot(pg, n): pg.screenshot(path=f"{out}/{n}.png")
    text = lambda pg: pg.inner_text("#app")
    try:
        host.goto(url + "live/host.html"); host.wait_for_selector("#qq", timeout=30000); host.fill("#ti", "تجربة آلية تدقيق")
        QS = [("أي فاكهة لونها أصفر؟", "الموز", "التفاح"), ("كم عدد أيام الأسبوع؟", "سبعة", "خمسة"), ("أين تعيش السمكة؟", "الماء", "الشجرة")]
        for i, (q, a, c) in enumerate(QS):
            if i: host.click("#add"); host.wait_for_selector(f"text=السؤال {i+1}")
            host.fill("#qq", q); host.fill("[data-c='0']", a); host.fill("[data-c='1']", c)
        host.click("#go"); host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip(); print("room", code)
        for i, k in enumerate(kids):
            k.goto(url + "live/?code=" + code); k.click("#go"); k.fill("#nm", names[i]); k.click("#go"); k.wait_for_selector("text=أنت في الغرفة", timeout=30000)
        host.wait_for_selector("text=3 في الغرفة", timeout=30000); check("دخول ثلاثة أجهزة", True); shot(host, "1-lobby")
        host.click("[data-a=start]")
        for n in range(3):
            t0 = time.time()
            for k in kids: k.wait_for_selector(".opt:not([disabled])", timeout=30000)
            check(f"س{n+1}: وصل السؤال للأجهزة الثلاثة", True, f"{time.time()-t0:.1f}ث")
            if n == 1:
                cx[3].set_offline(True); kids[2].wait_for_timeout(4000); shot(kids[2], "2-offline")
                cx[3].set_offline(False); kids[2].wait_for_timeout(5000)
                check("العودة بعد انقطاع الإنترنت: بقيت الأزرار جاهزة", kids[2].locator(".opt:not([disabled])").count() > 0); shot(kids[2], "3-back")
                kids[1].reload(); kids[1].wait_for_timeout(5000)
                if kids[1].locator("#resume").count(): kids[1].click("#resume")
                kids[1].wait_for_selector(".opt:not([disabled])", timeout=20000); check("تحديث صفحة الطالب أثناء السؤال ثم العودة", True)
                host.reload(); host.wait_for_timeout(5000)
                if host.locator("#cont").count(): host.click("#cont")
                host.wait_for_selector("[data-a]", timeout=20000); check("تحديث صفحة المضيف أثناء السؤال ثم المتابعة", True)
            for i, k in enumerate(kids):
                k.locator(".opt").nth(0 if i < 2 else 1).click(timeout=15000)
            host.wait_for_selector("[data-a=next]", timeout=45000); host.wait_for_timeout(2500)
            h = text(host); check(f"س{n+1}: المضيف يرى الأسماء الثلاثة", all(x in h for x in names)); shot(host, f"4-host-reveal{n+1}")
            for i, k in enumerate(kids):
                k.wait_for_timeout(1500); t = text(k); other = [x for j, x in enumerate(names) if j != i and x in t]
                check(f"س{n+1}: الطالب {i+1} لا يرى غيره", not other, "ظهر: " + "، ".join(other) if other else "")
                check(f"س{n+1}: الطالب {i+1} يرى نقاطه", "نقاط" in t)
                if n == 0: shot(k, f"5-kid{i+1}-reveal")
            host.click("[data-a=next]")
        host.wait_for_selector(".podium", timeout=30000)
        for k in kids: k.wait_for_selector(".podium", timeout=30000)
        host.wait_for_timeout(6000)
        check("الترتيب النهائي يظهر للجميع", all(all(x in text(k) for x in names) for k in kids))
        shot(host, "6-host-final")
        for i, k in enumerate(kids): shot(k, f"7-kid{i+1}-final")
    except Exception as e:
        traceback.print_exc(); check("اكتمال السيناريو", False, str(e).split("\n")[0])
        for i, pg in enumerate(pages): shot(pg, f"fail-{i}")
    check("لا أخطاء JavaScript", not errs, "; ".join(errs[:4]))
    b.close()
open(f"{out}/result.md", "w").write("\n".join(f"- {'✅' if ok else '❌'} {n} {m}" for ok, n, m in R) + "\n")
