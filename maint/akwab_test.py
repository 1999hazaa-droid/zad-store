"""يلعب «أين اختبأ؟» بلمس محاكى: يتتبع الكوب، يخطئ مرة، ينهي المستويات الثلاثة، ويفحص عدم التمرير."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/akwab_build.py", ".", str(out / "akwab.html")], check=True)
url = (out / "akwab.html").resolve().as_uri(); bad = []
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820)}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('.scr button,.scr input,.scr h1,.paper,.msg,time')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className||e.tagName)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
def ready(pg): pg.wait_for_function("window.ZAD_ANS && ZAD_ANS().ready", timeout=30000)
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        ctx.add_init_script("window.ZAD_SPEED=0.5"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        try:
            pg.goto(url); check(pg, tag + " بداية"); pg.fill("#nm", "سالم"); pg.screenshot(path=str(out / f"{tag}-0.png")); pg.tap(".lv button[data-l='0']")
            for li in range(3):
                pg.wait_for_selector(".cup.up"); pg.wait_for_timeout(250); check(pg, f"{tag} م{li+1} كشف")
                if li == 1: pg.screenshot(path=str(out / f"{tag}-1-show.png"))
                for rnd in range(3):
                    ready(pg); pg.wait_for_timeout(300); a = pg.evaluate("ZAD_ANS()"); cups = pg.query_selector_all(".cup")
                    boxes = [c.bounding_box() for c in cups]; xs = sorted((b["x"], b["x"] + b["width"]) for b in boxes)
                    if any(xs[i][1] > xs[i+1][0] + 1 for i in range(len(xs)-1)): bad.append(f"{tag} م{li+1}: أكواب متداخلة")
                    if min(b["width"] for b in boxes) < 88: bad.append(f"{tag} م{li+1}: هدف لمس صغير")
                    # مكان الكوب على الشاشة يطابق ترتيبه الجديد
                    order = sorted(range(len(cups)), key=lambda i: boxes[i]["x"])
                    if order != a["order"]: bad.append(f"{tag} م{li+1}: الأكواب لم تتبدل على الشاشة {order} {a['order']}")
                    check(pg, f"{tag} م{li+1} سؤال")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-ask.png"))
                        wrong = (a["target"] + 1) % len(cups); cups[wrong].tap(force=True)
                        pg.wait_for_function("!ZAD_ANS().ready"); ready(pg)
                        if pg.evaluate("ZAD_ANS().round") != 0 or pg.query_selector(".stars .on"): bad.append(f"{tag} م{li+1}: الخطأ احتُسب نجاحًا")
                        a = pg.evaluate("ZAD_ANS()"); cups = pg.query_selector_all(".cup")
                    cups[a["target"]].tap(force=True); pg.wait_for_selector(".cup.up")
                    if rnd == 1: pg.screenshot(path=str(out / f"{tag}-{li+1}-win.png"))
                    if rnd < 2: pg.wait_for_function(f"ZAD_ANS().round=={rnd+1}", timeout=30000)
                pg.wait_for_selector(".cert", timeout=30000); pg.wait_for_timeout(300); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".paper h2") != "سالم": bad.append(tag + ": الاسم لا يظهر في الشهادة")
                if li == 2: pg.screenshot(path=str(out / f"{tag}-9-cert.png"))
                if li < 2: pg.tap(".next")
            pg.tap(".alt")
            if pg.query_selector_all(".lv .done").__len__() != 3: bad.append(tag + ": المستويات المكتملة لا تُحفظ")
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
