"""يلعب «اسقِ الزهرة» بلمس محاكى: ضغط وسحب، مرور عابر، خطأ متعمد، المستويات الثلاثة، وفحص المقاسات."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/flower_build.py", ".", str(out / "flower.html")], check=True)
url = (out / "flower.html").resolve().as_uri(); bad = []
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('.scr button,.scr input,.scr h1,.paper,.msg,time,.garden,.pot,.slots')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className||e.tagName)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
def target(pg):
    # الأصيص المطلوب: صاحب القطرة، وفي الألوان اسمه في الرسالة
    return pg.evaluate("""()=>{const P=[...document.querySelectorAll('.pot')];const a=P.findIndex(p=>p.classList.contains('ask'));if(a>=0)return a;
    const m=document.querySelector('.msg').textContent,n=['الأحمر','الأزرق','الأصفر'].findIndex(x=>m.includes(x));return n>=0?P.findIndex(p=>+p.dataset.c===n):0}""")
def over(pg, i):
    """مركز الإبريق الذي يضع الفوهة فوق الأصيص i."""
    b = pg.locator(".pot").nth(i).bounding_box(); s = pg.locator(".can").bounding_box()["width"]; g = pg.locator(".garden").bounding_box()
    s = pg.evaluate("parseFloat(document.querySelector('.can').style.width)")
    x = b["x"] + b["width"] / 2 + s * .395; y = max(g["y"] + s * .5, b["y"] + b["height"] * .68 - 40 - s * .052)
    return (min(x, g["x"] + g["width"] - 1), y)
def ev(cdp, t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
def water(cdp, pg, i, hold_until):
    s = pg.locator(".can").bounding_box(); a = (s["x"] + s["width"] / 2, s["y"] + s["height"] / 2); c = over(pg, i)
    ev(cdp, "touchStart", a)
    for k in range(1, 7): ev(cdp, "touchMove", (a[0] + (c[0] - a[0]) * k / 6, a[1] + (c[1] - a[1]) * k / 6))
    try: pg.wait_for_function(hold_until, timeout=6000)
    finally: ev(cdp, "touchEnd")
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        touchy = tag != "desktop"
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=touchy)
        ctx.add_init_script("window.ZAD_SPEED=0.6"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        cdp = ctx.new_cdp_session(pg); pg.set_default_timeout(15000)
        try:
            pg.goto(url); check(pg, tag + " بداية"); pg.fill("#nm", "سالم"); pg.screenshot(path=str(out / f"{tag}-0.png")); pg.tap(".lv button[data-l='0']")
            for li, n in enumerate([1, 3, 3]):
                for rnd in range(2):
                    pg.wait_for_function(f"document.querySelectorAll('.pot').length=={n} && !document.querySelector('.slots .on')"); pg.wait_for_timeout(300)
                    check(pg, f"{tag} م{li+1}")
                    cs = pg.locator(".can").bounding_box()["width"]
                    if cs < 90: bad.append(f"{tag} م{li+1}: الإبريق صغير {round(cs)}")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png"))
                        if n > 1:
                            wrong = (target(pg) + 1) % n
                            water(cdp, pg, wrong, "document.querySelector('.msg').textContent.startsWith('ليس')")
                            pg.wait_for_timeout(250)
                            if float(pg.locator(".pot").nth(wrong).get_attribute("data-g")) > 0 or pg.locator(".slots .on").count(): bad.append(f"{tag} م{li+1}: الخطأ كبّر الزهرة")
                    for k in range(n):
                        i = target(pg)
                        water(cdp, pg, i, f"document.querySelectorAll('.slots .on').length>={k+1}")
                        if rnd == 0 and k == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
                    if rnd == 0: pg.wait_for_selector(".slots .on", state="detached")
                pg.wait_for_selector(".cert"); pg.wait_for_timeout(300); check(pg, f"{tag} شهادة{li+1}")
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
