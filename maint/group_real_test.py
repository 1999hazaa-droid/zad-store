"""معاينة (games/?p5=1): زر «العب جماعياً» في كل ألعاب الإجابات المكتوبة، وغرفتان حقيقيتان؛ والزائر يرى «الجمع» وحدها."""
import sys, os, re
from playwright.sync_api import sync_playwright
BASE = "https://1999hazaa-droid.github.io/zad-store/"
out = sys.argv[sys.argv.index("--out") + 1]; os.makedirs(out, exist_ok=True)
IDS = ("add2 sub2 add3 sub3 add4 sub4 sub count len skip seq even place2 place3 place4 big2 big4 mul3 mul4 div3 div4 "
       "round3 round4 cmp plural fem first missing opp ayahend whichsurah duaend daynext monthnext").split()
def main():
    bad, errs = [], []
    def ok(c, what):
        print(("نجح: " if c else "فشل: ") + what, flush=True)
        if not c: bad.append(what)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def device(k, w, h):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar", service_workers="block")
            pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}")); pg.set_default_timeout(30000)
            return pg
        v = device("visitor", 390, 844)
        v.goto(BASE + "games/#g=sub2"); v.wait_for_selector(".lvpick"); v.wait_for_timeout(1000)
        ok(v.locator(".zgrp").count() == 0, "الزائر لا يرى الزر في بقية الألعاب")
        for gid in ["add"] + IDS:
            h = device(gid, 390, 844)
            try:
                h.goto(BASE + f"games/?p5=1#g={gid}"); h.wait_for_selector(".zgrp"); h.click(".zgrp"); h.wait_for_selector("#go")
                t = h.inner_text("#app")
                n = re.search(r"(\d+) أسئلة", t)
                fits = h.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
                ok(bool(n) and int(n.group(1)) >= 8 and fits, f"{gid}: {n.group(1) if n else 0} أسئلة")
                if gid in ("ayahend", "sub"):
                    h.click("#go"); h.wait_for_selector(".bigcode"); code = h.inner_text(".bigcode").strip()
                    a = device("kid-" + gid, 375, 667)
                    a.goto(BASE + f"live/?code={code}"); a.wait_for_selector("#code"); a.click("#go"); a.wait_for_selector("#nm"); a.fill("#nm", "تجربة"); a.click("#go"); a.wait_for_selector("text=أنت في الغرفة")
                    h.click("[data-a=start]"); a.wait_for_selector(".opt:not([disabled])"); a.wait_for_timeout(4500)
                    ok(a.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"{gid}: السؤال يظهر للطالب على الهاتف")
                    a.screenshot(path=f"{out}/more-{gid}-student.png"); h.screenshot(path=f"{out}/more-{gid}-host.png")
                    for _ in range(2):
                        if h.locator("[data-a=end]").count(): h.click("[data-a=end]"); h.wait_for_timeout(700)
            except Exception as e:
                ok(False, f"{gid}: {str(e).splitlines()[0]}")
            h.context.close()
        ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)
main()
