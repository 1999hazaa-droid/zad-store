import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from huroofi_serve import serve
from playwright.sync_api import sync_playwright
base = serve(); bad = []
with sync_playwright() as p:
    br = p.chromium.launch(); pg = br.new_page(service_workers="block"); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    for u in ["grades/"] + ["grades/#grade=" + g for g in "a2 a3 a4 a5 a6 g1 g2 g3 g4".split()] + ["grades/#subj=اللغة العربية", "free/"]:
        pg.goto("about:blank"); pg.goto(base + u); pg.wait_for_timeout(1500); t = pg.inner_text("body")
        n = pg.locator("a[href*='#g=']").count(); print(u, n, flush=True)
        if "تعذّر" in t: bad.append(u + ": تعذّر التحميل")
        if "undefined" in t: bad.append(u + ": undefined")
    chips = pg.locator("[data-a]")
    for i in range(chips.count()):
        chips.nth(i).click(); pg.wait_for_timeout(300); print("free فلتر", i, pg.inner_text(".zcnt"), flush=True); chips.nth(i).click()
    br.close()
print("\n".join(bad + errs) or "نجح"); sys.exit(1 if bad or errs else 0)
