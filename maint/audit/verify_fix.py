"""يلمس الإجابة مرتين بسرعة في اللعبتين المصلّحتين ويتأكد من عدم ظهور خطأ."""
import sys, random
from common import serve, guard, KID
from playwright.sync_api import sync_playwright
base = serve(); bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(); random.seed(3)
    for gid in ("z3_pattern", "k4_kitchen"):
        c = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block")
        c.route("**/*", guard); c.add_init_script(KID); pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
        pg.goto(base + "games/#g=" + gid); pg.wait_for_timeout(1500)
        if pg.locator(".lvpick button:visible").count(): pg.locator(".lvpick button:visible").first.click()
        for i in range(120):
            pg.evaluate("""()=>{const L=[...document.querySelectorAll('#stage .tg-opt, #stage .za4-step, #stage .lvpick button, #stage .za4-hint')];const e=L[Math.random()*L.length|0];if(e){e.click();e.click()}}""")
            pg.wait_for_timeout(250)
        print(gid, "errors", errs); bad += bool(errs); c.close()
    b.close()
sys.exit(bad)
