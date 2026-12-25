"""يلعب «المزرعة» بلمس محاكى: ضغط وسحب، مرور عابر، خطأ متعمد، المستويات الثلاثة، وفحص المقاسات."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/farm_build.py", ".", str(out / "farm.html")], check=True)
url = (out / "farm.html").resolve().as_uri(); bad = []
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('.scr button,.scr input,.scr h1,.paper,.msg,time,.scene,.an')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className||e.tagName)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
def overlap(pg, tag):
    r = pg.evaluate("""()=>{const q=s=>document.querySelector(s);const sc=q('.scene').getBoundingClientRect();return ['.ic','.msg','.hear','.who'].filter(s=>{const e=q(s);if(!e)return false;const b=e.getBoundingClientRect();return Math.min(b.right,sc.right)-Math.max(b.left,sc.left)>2&&Math.min(b.bottom,sc.bottom)-Math.max(b.top,sc.top)>2})}""")
    if r: bad.append(f"{tag}: عناصر فوق بعضها {r}")
def tap(pg, a):
    pg.tap(f".an[data-a='{a}']")
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        touchy = tag != "desktop"
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=touchy)
        ctx.add_init_script("window.ZAD_SPEED=0.6"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        cdp = ctx.new_cdp_session(pg); pg.set_default_timeout(15000)
        try:
            pg.goto(url); check(pg, tag + " بداية"); pg.fill("#nm", "سالم"); pg.screenshot(path=str(out / f"{tag}-0.png")); pg.tap(".lv button[data-l='0']")
            for li, (n, rounds) in enumerate([(4, 2), (4, 4), (6, 3)]):
                for rnd in range(rounds):
                    pg.wait_for_function(f"document.querySelectorAll('.an').length=={n} && !document.querySelector('.an.ok') && document.querySelectorAll('.stars .on').length=={rnd}"); pg.wait_for_timeout(400)
                    check(pg, f"{tag} م{li+1}"); overlap(pg, f"{tag} م{li+1}")
                    boxes = [b.bounding_box() for b in pg.locator(".an").all()]
                    if min(min(b["width"], b["height"]) for b in boxes) < (64 if tag == "phone-land" else 80): bad.append(f"{tag} م{li+1}: هدف صغير {[round(min(b['width'],b['height'])) for b in boxes]}")
                    if pg.evaluate("[...document.querySelectorAll('.an img')].some(i=>!i.naturalWidth)"): bad.append(tag + ": صورة لا تظهر")
                    if rnd == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png"))
                    keys = pg.evaluate("[...document.querySelectorAll('.an')].map(e=>e.dataset.a)")
                    if li == 0: order = keys
                    else:
                        order = pg.evaluate("document.querySelector('.scene').dataset.ask.split(',')")
                        if rnd == 0:
                            w_ = next(k for k in keys if k not in order)
                            tap(pg, w_); pg.wait_for_timeout(700)
                            if "ليس هذا" not in pg.inner_text(".msg") or pg.locator(".an.ok").count(): bad.append(f"{tag} م{li+1}: الخطأ لم يُعالج")
                            tap(pg, w_); pg.wait_for_timeout(700)
                            if pg.locator(".an.hint").count() != 1: bad.append(f"{tag} م{li+1}: لا يظهر التلميح")
                            pg.tap(".hear")
                    for i, k in enumerate(order):
                        tap(pg, k); pg.wait_for_timeout(250)
                        if i == 0 and rnd == 0:
                            if not pg.locator(f".an[data-a='{k}'].say").count(): bad.append(f"{tag} م{li+1}: الحيوان لا يتحرك")
                            pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
                pg.wait_for_selector(".cert", timeout=20000); pg.wait_for_timeout(300); check(pg, f"{tag} شهادة{li+1}")
                if pg.inner_text(".paper h2") != "سالم": bad.append(tag + ": الاسم لا يظهر")
                if li == 2: pg.screenshot(path=str(out / f"{tag}-9-cert.png"))
                if li < 2: pg.tap(".next")
            pg.tap(".alt")
            if pg.locator(".lv .done").count() != 3: bad.append(tag + ": المستويات المكتملة لا تُحفظ")
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
