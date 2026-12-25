"""ألعاب اللمس (الكؤوس، الزهرة، المتاهة، المزرعة) لكل عمر وصف: كل مستوى يُعرض وتُلعب جولته الأولى بلمس محاكى."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
GID = sys.argv[1]
url = "http://127.0.0.1:%d/zad-store/games/#g=%s" % (srv.server_address[1], GID)
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
bad = []
kid = {"id": "t", "n": "سالم", "age": 4}
def check(pg, tag):
    r = pg.evaluate("""()=>[...document.querySelectorAll('#stage .zak button,#stage .zak-cup,#stage .zak-table,#stage .zfl-garden,#stage .zfl-pot,#stage .zfl-can,#stage .zmz-board,#stage .zmz-mz,#stage .zfm-an,#stage .zfm-scene,#stage .zfm-hear,#stage .zak-cert,#stage .zak-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className)""")
    if r: bad.append(f"{tag}: خارج الشاشة {r}")
    s = pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]")
    if s[0] > 1: bad.append(f"{tag}: تمرير أفقي {s}")
    if s[1] > 1: bad.append(f"{tag}: تمرير رأسي {s[1]}")
def start(pg):
    pg.goto("about:blank"); pg.goto(url); pg.wait_for_timeout(900)
    for i in range(8):
        if pg.locator(".zak-lv").count(): break
        if pg.locator("#zstgo").count(): pg.tap("#zstgo", force=True)
        pg.wait_for_timeout(900)
    pg.wait_for_selector(".zak-lv", timeout=15000)
def mid(b): return (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
def cups(pg, t):
    pg.wait_for_selector(".zak-table.zak-ready", timeout=40000)
    b = pg.evaluate("[...document.querySelectorAll('.zak-cup')].map(e=>{const r=e.getBoundingClientRect();return[r.left,r.right,!!e.querySelector('.zak-pet')]})")
    x = sorted(b); 
    if any(x[i][1] - x[i+1][0] > 10 for i in range(len(x) - 1)): bad.append(t + ": الأكواب متداخلة")
    i = next(i for i, c in enumerate(b) if c[2]); pg.touchscreen.tap(*mid(pg.locator(".zak-cup").nth(i).bounding_box()))
    pg.wait_for_function("(document.querySelector('.zak-msg')||{}).textContent.includes('أحسنت')", timeout=8000)
def farm(pg, t):
    keys = pg.evaluate("[...document.querySelectorAll('.zfm-an')].map(e=>e.dataset.a)")
    ask = pg.evaluate("document.querySelector('.zfm-scene').dataset.ask.split(',').filter(Boolean)")
    low = min(min(x["width"], x["height"]) for x in [e.bounding_box() for e in pg.locator(".zfm-an").all()])
    if low < (44 if len(keys) > 6 else 56): bad.append(f"{t}: هدف صغير {round(low)}")
    for k in (ask or keys):
        pg.tap(f".zfm-an[data-a='{k}']", force=True); pg.wait_for_timeout(350)
    pg.wait_for_function("(document.querySelector('.zak-msg')||{}).textContent.includes('أحسنت')", timeout=8000)
def maze(pg, t):
    W, n, size = pg.evaluate("(()=>{const c=[...document.querySelectorAll('.zmz-c')];return[c.map(e=>e.dataset.w),Math.round(Math.sqrt(c.length)),c[0].getBoundingClientRect().width]})()")
    if size < 30: bad.append(f"{t}: خلية صغيرة {round(size)}")
    q = [0]; pr = {0: -1}
    while q:
        a = q.pop(0)
        for d, st in enumerate((-n, 1, n, -1)):
            if W[a][d] == "0" and a + st not in pr: pr[a + st] = a; q.append(a + st)
    way = []; c = n * n - 1
    while c != -1: way.insert(0, c); c = pr[c]
    cells = pg.locator(".zmz-c"); pts = [mid(cells.nth(c).bounding_box()) for c in way]
    pg.mouse.move(*pts[0]); pg.mouse.down()
    for x, y in pts[1:]: pg.mouse.move(x, y, steps=3); pg.wait_for_timeout(30)
    pg.mouse.up()
    pg.wait_for_function("(document.querySelector('.zak-msg')||{}).textContent.includes('أحسنت')", timeout=8000)
NAMES = {"الأحمر": "0", "الأزرق": "1", "الأصفر": "2", "البنفسجي": "3"}
def flower(pg, t):
    for step in range(pg.locator(".zfl-pot").count()):
        msg = pg.inner_text(".zak-msg").replace("\n", " ")
        k = pg.evaluate("""(m)=>{const P=[...document.querySelectorAll('.zfl-pot')];const names={'الأحمر':'0','الأزرق':'1','الأصفر':'2','البنفسجي':'3'};
          if(P[0].querySelector('.zfl-n')){let e=m.replace(/^[^0-9]*/,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/[^0-9+*/ -]/g,'');const v=eval(e);return P.findIndex(p=>+p.querySelector('.zfl-n').textContent===v)}
          for(const n in names)if(m.includes(n))return P.findIndex(p=>p.dataset.c===names[n]);
          return P.findIndex(p=>p.classList.contains('ask'))}""", msg)
        if k < 0: bad.append(f"{t}: لم يُعرف الأصيص من «{msg}»"); return
        g = pg.locator(".zfl-garden").bounding_box(); r = pg.locator(".zfl-pot").nth(k).bounding_box(); size = pg.locator(".zfl-can").bounding_box()["width"]
        x = r["x"] + r["width"] / 2 + size * .395; y = max(g["y"] + size * .5, r["y"] + r["height"] * .35 - size * .052)
        pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_function(f"document.querySelectorAll('.zfl-slots .on').length=={step+1}", timeout=12000); pg.mouse.up(); pg.wait_for_timeout(150)
PLAY = {"k_cup": (cups, ".zak-cup"), "k_farm": (farm, ".zfm-an"), "k5_maze": (maze, ".zmz-c"), "k_flower": (flower, ".zfl-pot")}
play, ready = PLAY[GID]
STAGES = [("age1", 1, 0), ("age2", 2, 0), ("age3", 3, 0), ("age4", 4, 0), ("age5", 5, 0), ("age6", 6, 0), ("g1", 0, 1), ("g2", 0, 2), ("g3", 0, 3), ("g4", 0, 4)]
RUN = {"phone-small": [s[0] for s in STAGES], "phone-land": ["age1", "g1", "g4"], "ipad": ["age2", "g4"]}
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, only in RUN.items():
        w, h = SIZES[tag]
        for st, age, grade in STAGES:
            if st not in only: continue
            ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True, service_workers="block", locale="ar-OM")
            kid = json.dumps({"ch": "boy", "age": age, "grade": grade, "name": "سالم", "u": 1})
            ctx.add_init_script("if(!localStorage.getItem('zlt')){localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',%s)}" % json.dumps(kid))
            pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)) if pg.url != "about:blank" and "Access is denied" not in str(e) else None)
            pg.set_default_timeout(15000); t0 = f"{tag} {st}"
            for li in range(3):
                t = f"{t0} م{li+1}"
                try:
                    start(pg)
                    if li == 0: check(pg, t0 + " قائمة")
                    if li == 0 and tag == "phone-small": pg.screenshot(path=str(out / f"{st}-menu.png"))
                    pg.tap(f".zak-l[data-l='{li}']", force=True); pg.wait_for_selector(ready, timeout=15000); pg.wait_for_timeout(700)
                    check(pg, t)
                    if tag == "phone-small" and li == 2: pg.screenshot(path=str(out / f"{st}-3.png"))
                    play(pg, t); pg.wait_for_timeout(900); check(pg, t + " بعد اللعب") if GID != "k_cup" else None
                except Exception as e:
                    bad.append(f"{t}: " + str(e).split("\n")[0][:150]); pg.screenshot(path=str(out / f"{st}-{tag}-{li+1}-fail.png"))
            if errs: bad.append(f"{t0}: JS {errs[0]}")
            ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
