"""بعد النشر، على الموقع الحي: لا تنزيل تلقائي، وطريق «ألعابي المحمّلة» يعمل (لا يضغط «نزّل»)."""
import os, sys, time, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from layout_test import KID
from playwright.sync_api import sync_playwright
SITE = "https://1999hazaa-droid.github.io/zad-store/"; OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
for _ in range(40):
    t = urllib.request.urlopen(SITE + "games/index.html?t=%d" % time.time()).read().decode()
    if "offline.js?v=13" in t: break
    time.sleep(15)
print("النسخة المنشورة على الموقع:", "offline.js?v=13" in t)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size in (("جوال", (390, 844)), ("كمبيوتر", (1366, 768))):
        cx = b.new_context(viewport={"width": size[0], "height": size[1]}, locale="ar"); cx.add_init_script(KID)
        cx.route("**/*", lambda r: r.abort() if "supabase.co" in r.request.url and (r.request.method == "POST" and "_public" not in r.request.url or "/functions/" in r.request.url) else r.continue_())
        pg = cx.new_page(); errs = []; n = []; pg.on("pageerror", lambda e: errs.append(str(e)[:150])); cx.on("request", lambda r: n.append(1))
        pg.goto(SITE + "games/", wait_until="load"); pg.wait_for_timeout(25000)
        state = pg.evaluate("window.__zo && window.__zo.S.state"); total = len(n)
        if size[0] < 1200:
            pg.locator(".zhub .h3nav button").nth(3).click(); pg.locator(".h3off").click()
        else: pg.locator(".h3today .h3offd").click()
        pg.wait_for_timeout(1000)
        print(name, "الحالة", state, "طلبات", total, "زر نزّل ظاهر", pg.locator("#zo-panel [data-a=dl]").first.is_visible(), "أخطاء", errs, flush=True)
        pg.screenshot(path=f"{OUT}/{name}.png"); cx.close()
    b.close()
