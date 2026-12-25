"""يلعب «اصطد السمك» بلمس محاكى: ضغط وسحب، خطأ متعمد، المستويات الثلاثة، وفحص المقاسات."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/stfish_build.py", ".", str(out / "stfish.html")], check=True)
url = (out / "stfish.html").resolve().as_uri(); bad = []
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
        ctx.add_init_script("window.ZAD_SPEED=0.15"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        cdp = ctx.new_cdp_session(pg); pg.set_default_timeout(15000)
        try:
            pg.goto(url); check(pg, tag + " بداية"); pg.screenshot(path=str(out / f"{tag}-0.png"))
            for s in range(10):
                pg.goto(url); pg.tap(f".sts button[data-s='{s}']"); check(pg, f"{tag} مرحلة{s} قائمة")
                for li in (range(3) if tag in ("phone-small", "phone") else (0, 2)):
                    pg.goto(url); pg.tap(f".lv button[data-l='{li}']"); t = f"{tag} مرحلة{s} م{li+1}"
                    for rnd in range(2):
                        pg.wait_for_function("document.querySelectorAll('.fish').length && !document.querySelector('.fish.got')"); pg.wait_for_timeout(200)
                        check(pg, t); n = pg.locator(".fish").count()
                        vals = pg.evaluate("[...document.querySelectorAll('.slots span')].map(e=>+e.textContent)")
                        labs = pg.evaluate("[...document.querySelectorAll('.fish')].sort((a,b)=>a.dataset.n-b.dataset.n).map(e=>+e.textContent)")
                        if len(vals) != n or any(v and v != x for v, x in zip(vals, labs)): bad.append(f"{t}: الأرقام {vals} {labs}")
                        if pg.evaluate("[...document.querySelectorAll('.fish b,.slots span')].some(e=>e.scrollWidth>e.clientWidth+1)"): bad.append(t + ": رقم لا يتسع")
                        boxes = [pg.locator(f".fish[data-n='{k}']").bounding_box() for k in range(1, n+1)]
                        low = min(x["width"] for x in boxes)
                        if low < (56 if tag == "phone-land" else 72): bad.append(f"{t}: هدف صغير {round(low)}")
                        if rnd == 0:
                            if s in (0, 6, 9) or li == 2: pg.screenshot(path=str(out / f"{tag}-s{s}-{li+1}.png"))
                            if n > 1:
                                touch(cdp, pg, 2, False); pg.wait_for_timeout(300)
                                if pg.locator(".fish.got").count(): bad.append(t + ": الخطأ احتُسب نجاحًا")
                        for k in range(1, n+1):
                            touch(cdp, pg, k, drag=(k % 2 == 0)); pg.wait_for_timeout(200)
                            if pg.locator(".slots .on").count() != k: bad.append(f"{t}: لم تُصطد {k}"); touch(cdp, pg, k, False); pg.wait_for_timeout(300)
                        got = pg.evaluate("[...document.querySelectorAll('.slots span')].map(e=>+e.textContent)")
                        if got != labs: bad.append(f"{t}: الخانات لا تمتلئ {got} {labs}")
                        if rnd == 0: pg.wait_for_selector(".slots .on", state="detached")
                    pg.wait_for_selector(".cert"); pg.wait_for_timeout(200); check(pg, t + " شهادة")
                    if s == 7 and li == 2: pg.screenshot(path=str(out / f"{tag}-cert.png"))
        except Exception as e:
            bad.append(f"{tag}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{tag}-fail.png"))
        if errs: bad.append(f"{tag}: JS {errs[0]}")
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
