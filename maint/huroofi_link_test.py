"""البطاقة في صفحة الألعاب تفتح اللعبة، وملف الطفل يحدد مستواه."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
from huroofi_serve import serve
base = serve(); out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True); bad = []
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in {"phone": (390, 844), "small": (360, 640), "land": (844, 390), "ipad": (820, 1180)}.items():
        for kn, kid in (("age4", {"n": "سالم", "age": 4}), ("g2", {"n": "مريم", "grade": 2})):
            ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True, service_workers="block")
            ctx.add_init_script("localStorage.setItem('hg_cur','t');localStorage.setItem('hg_kid:t',%s)" % json.dumps(json.dumps(dict(kid, id="t"))))
            pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            try:
                pg.goto(base + "games/"); card = pg.locator("a.h3write"); card.wait_for(timeout=15000)
                card.scroll_into_view_if_needed(); pg.wait_for_timeout(600); pg.screenshot(path=str(out / f"link-{tag}-{kn}-1.png"))
                card.tap(); pg.wait_for_url("**/games/huroofi/**"); pg.locator("#zt .home").wait_for(timeout=10000); pg.wait_for_timeout(900)
                pg.screenshot(path=str(out / f"link-{tag}-{kn}-2.png"))
                sc = pg.evaluate("[document.documentElement.scrollHeight-innerHeight, document.documentElement.scrollWidth-innerWidth]")
                if max(sc) > 1: bad.append(f"{tag} {kn}: تمرير {sc}")
                if pg.locator(".ages").count(): bad.append(f"{tag} {kn}: ظهر اختيار العمر رغم وجود ملف الطفل")
                pg.locator(".home .out").tap(); pg.wait_for_url("**/games/index.html")
            except Exception as e:
                bad.append(f"{tag} {kn}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"link-{tag}-{kn}-fail.png"))
            if errs: bad.append(f"{tag} {kn}: JS {errs[0]}")
            ctx.close()
    br.close()
text = "\n".join(bad) or "نجح"; (out / "report-link.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
