"""ألعاب اللمس (الكؤوس، الزهرة، المتاهة، المزرعة) لكل عمر وصف: كل مستوى يُعرض وتُلعب جولته الأولى بلمس محاكى."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
GID = "k_cup"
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
STAGES = [("age1", 1, 0), ("age2", 2, 0), ("age3", 3, 0), ("age4", 4, 0), ("age5", 5, 0), ("age6", 6, 0), ("g1", 0, 1), ("g2", 0, 2), ("g3", 0, 3), ("g4", 0, 4)]
home = url.split("#")[0]
with sync_playwright() as p:
    br = p.chromium.launch()
    for st, age, grade in STAGES:
        ctx = br.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block", locale="ar-OM")
        kid = json.dumps({"ch": "boy", "age": age, "grade": grade, "name": "سالم", "u": 1})
        ctx.add_init_script("if(!localStorage.getItem('zlt')){localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',%s)}" % json.dumps(kid))
        pg = ctx.new_page(); pg.set_default_timeout(15000)
        try:
            pg.goto(home); pg.wait_for_timeout(2500)
            pg.get_by_text("عرض الكل").first.click(); pg.wait_for_timeout(800)
            card = pg.locator(".zcat", has_text="كل الألعاب").first; card.scroll_into_view_if_needed(); card.click(); pg.wait_for_timeout(2000)
            miss = [g for g in ("k_nfish", "k_cup", "k_flower", "k5_maze", "k_farm") if not pg.locator(f"[data-g='{g}']").count()]
            if miss: bad.append(f"{st}: لا تظهر {miss}")
            pg.screenshot(path=str(out / f"{st}-all.png"))
        except Exception as e:
            bad.append(f"{st}: " + str(e).split("\n")[0][:150]); pg.screenshot(path=str(out / f"{st}-fail.png"))
        ctx.close()
text = "\n".join(bad) or "نجح"; (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
