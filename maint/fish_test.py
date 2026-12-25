"""يلعب «اصطد السمك» بلمس محاكى: ضغط وسحب، خطأ متعمد، المستويات الثلاثة، وفحص المقاسات."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/fish_build.py", ".", str(out / "fish.html")], check=True)
url = (out / "fish.html").resolve().as_uri(); bad = []
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820)}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('.scr button:not(.got),.scr input,.scr h1,.paper,.msg,time,.pond,.slots')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className||e.tagName)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    if pg.evaluate("document.documentElement.scrollHeight>innerHeight||document.documentElement.scrollWidth>innerWidth"): bad.append(tag + ": يوجد تمرير")
def center(pg, n):
    b = pg.locator(f".fish[data-n='{n}']").bounding_box(); return (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
def touch(cdp, pg, n, drag):
    def ev(t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
    if drag:
        b = pg.locator(".pond").bounding_box(); s = (b["x"] + b["width"] / 2, b["y"] + 10); ev("touchStart", s); c = center(pg, n)
        for i in range(1, 6): ev("touchMove", (s[0] + (c[0] - s[0]) * i / 5, s[1] + (c[1] - s[1]) * i / 5))
        ev("touchMove", center(pg, n)); ev("touchEnd")
    else:
        c = center(pg, n); ev("touchStart", c); ev("touchEnd")
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in SIZES.items():
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        ctx.add_init_script("window.ZAD_SPEED=0.5"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        cdp = ctx.new_cdp_session(pg); pg.set_default_timeout(15000)
        try:
            pg.goto(url); check(pg, tag + " بداية"); pg.fill("#nm", "سالم"); pg.screenshot(path=str(out / f"{tag}-0.png")); pg.tap(".lv button[data-l='0']")
            for li, n in enumerate([3, 5, 5]):
                for rnd in range(2):
                    pg.wait_for_function(f"document.querySelectorAll('.fish:not(.got)').length=={n}"); pg.wait_for_timeout(400)
                    check(pg, f"{tag} م{li+1}")
                    boxes = [pg.locator(f".fish[data-n='{k}']").bounding_box() for k in range(1, n+1)]
                    if min(b["width"] for b in boxes) < 80: bad.append(f"{tag} م{li+1}: هدف لمس صغير {[round(b['width']) for b in boxes]}")
                    for i, a in enumerate(boxes):
                        for b in boxes[i+1:]:
                            ox = min(a["x"]+a["width"], b["x"]+b["width"]) - max(a["x"], b["x"]); oy = min(a["y"]+a["height"], b["y"]+b["height"]) - max(a["y"], b["y"])
                            if ox > 4 and oy > 4: bad.append(f"{tag} م{li+1}: سمك متداخل")
                    if rnd == 0:
                        pg.screenshot(path=str(out / f"{tag}-{li+1}-start.png")); touch(cdp, pg, 2, False); pg.wait_for_timeout(500)
                        if pg.locator(".slots .on").count() or pg.locator(".fish.got").count(): bad.append(f"{tag} م{li+1}: الخطأ احتُسب نجاحًا")
                        if "ليست هذه" not in pg.inner_text(".msg"): bad.append(f"{tag} م{li+1}: لا تظهر رسالة المحاولة")
                    for k in range(1, n+1):
                        touch(cdp, pg, k, drag=(k % 2 == 0 or rnd == 1)); pg.wait_for_timeout(350)
                        if pg.locator(".slots .on").count() != k: bad.append(f"{tag} م{li+1} ج{rnd+1}: لم تُصطد السمكة {k}"); touch(cdp, pg, k, False); pg.wait_for_timeout(350)
                        if k == 2 and rnd == 0: pg.screenshot(path=str(out / f"{tag}-{li+1}-mid.png"))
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
