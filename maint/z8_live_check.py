import sys, time, urllib.request
from playwright.sync_api import sync_playwright
B = "https://1999hazaa-droid.github.io/zad-store/"
FILES = ["live/common.js", "live/live.css", "live/mine.js", "live/host.html", "live/index.html", "live/family.html", "live/review.html", "live/host.js"]
def get(f): return urllib.request.urlopen(B + f + "?t=" + str(time.time()), timeout=30).read()
for i in range(30):
    bad = [f for f in FILES if get(f) != open(f, "rb").read()]
    if not bad: break
    time.sleep(20)
print("الملفات الحية تطابق main" if not bad else "لا تطابق: " + str(bad))
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for path, sel in (("live/", "#app input, #app button"), ("live/host.html", "#qq"), ("live/host.html?zm=1", "#new")):
        pg = b.new_context(viewport={"width": 390, "height": 844}, locale="ar").new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("response", lambda r: errs.append(f"{r.status} {r.url}") if r.status >= 400 and "zad-store" in r.url else None)
        try: pg.goto(B + path); pg.wait_for_selector(sel, timeout=30000); print("فتحت", path)
        except Exception as e: errs.append(path + " " + str(e).split("\n")[0])
    b.close()
print("أخطاء:", errs or "لا شيء")
sys.exit(1 if bad or errs else 0)
