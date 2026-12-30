# فحص قراءة فقط للجرد: يحجب كل طلب غير GET خارج الخادم المحلي (لا يكتب شيئًا في قاعدة البيانات).
import functools, http.server, json, os, threading, collections
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = "layout-shots/probe"; os.makedirs(OUT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, path):
        return super().translate_path(path[len('/zad-store'):] if path.startswith('/zad-store/') else path)
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8799), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:8799/"
SIZES = [(390, 844), (844, 390), (820, 1180), (1180, 820), (1366, 768), (768, 1366)]
def guard(route):
    r = route.request
    import re
    if re.search(r"/rest/v1/rpc/(daily|dtask|eval|goals|integ|paths|rel|review|skills|skp|support|wplan)_public$|/rest/v1/rpc/(goals_item|paths_more)$", r.url): return route.continue_()  # دوال STABLE: قراءة فقط
    if r.url.startswith(BASE) or r.method in ("GET", "HEAD", "OPTIONS"): return route.continue_()
    return route.abort()
DUP = """()=>{const out=[];for(const a of document.querySelectorAll('a[href*="?s="]')){if(!a.offsetHeight)continue;const s=a.closest('section');const h=s&&s.querySelector('h2');out.push([new URL(a.href).searchParams.get('s'),h?h.innerText.trim():'(بلا عنوان)'])}return out}"""
res = {"lists": {}, "missing": {}, "empty": {}}
with sync_playwright() as p:
    br = p.chromium.launch()
    def ctx(w, h, init=None):
        c = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200, service_workers="block", locale="ar-OM")
        c.route("**/*", guard)
        if init: c.add_init_script(init)
        return c
    for w, h in SIZES:
        for name in ("stories", "videos"):
            c = ctx(w, h); pg = c.new_page(); pg.goto(BASE + name + "/"); pg.wait_for_timeout(5000)
            cards = pg.evaluate(DUP); by = collections.defaultdict(list)
            for slug, sec in cards: by[slug].append(sec)
            res["lists"][f"{name}_{w}x{h}"] = {"unique": len(by), "cards": len(cards), "repeated": {k: v for k, v in by.items() if len(v) > 1},
                "same_section": {k: v for k, v in by.items() if len(v) != len(set(v))}, "overflow": pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")}
            pg.screenshot(path=f"{OUT}/{name}_{w}x{h}.jpg", type="jpeg", quality=55, full_page=True); c.close()
    # الأقسام التي جداولها بلا منشور
    for name in "daily integrated tasks week goals paths skills skp eval map review support gallery sources".split():
        if not os.path.exists(f"{ROOT}/{name}/index.html"): continue
        for w, h in ((390, 844), (1366, 768)):
            c = ctx(w, h); pg = c.new_page(); pg.goto(BASE + name + "/"); pg.wait_for_timeout(4000)
            res["empty"][f"{name}_{w}"] = pg.evaluate("(document.querySelector('main,#aview,#app')||document.body).innerText.replace(/\\s+/g,' ').slice(0,500)")
            pg.screenshot(path=f"{OUT}/sec_{name}_{w}.jpg", type="jpeg", quality=50); c.close()
    # الملفات المفقودة في صفحات الألعاب
    def watch(pg, label):
        pg.on("response", lambda r: res["missing"].setdefault(r.url[len(BASE):], set()).add(label) if r.url.startswith(BASE) and r.status == 404 else None)
    pages = ["games/"] + sorted(f"games/{d}/" for d in os.listdir(ROOT + "/games") if os.path.exists(f"{ROOT}/games/{d}/index.html"))
    for grade, age in [(0, 2), (0, 3), (0, 4), (0, 5), (0, 6), (1, 7), (2, 8), (3, 9), (4, 10)]:
        kid = "localStorage.setItem('hg_profiles','[\"سالم\"]');localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',JSON.stringify({ch:'boy',grade:%d,age:%d,name:'سالم',u:Date.now()}));localStorage.setItem('hg_mute','1');localStorage.setItem('hg_vmute','1')" % (grade, age)
        for path in (pages if (grade, age) == (2, 8) else ["games/"]):
            for hsh in (["", "#ach", "#profile", "#more"] if path == "games/" else [""]):
                c = ctx(390, 844, kid); pg = c.new_page(); watch(pg, f"{path}{hsh} عمر{age}")
                pg.goto(BASE + path + hsh); pg.wait_for_timeout(2500)
                pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}}"); pg.wait_for_timeout(600)
                if path == "games/" and not hsh:
                    ids = pg.evaluate("[...document.querySelectorAll('[data-s],[data-sec],.zsec,.zcat')].map((e,i)=>i).slice(0,8)")
                    for i in ids:
                        try:
                            pg.goto(BASE + path); pg.wait_for_timeout(1200); pg.locator('[data-s],[data-sec],.zsec,.zcat').nth(i).click(timeout=1500); pg.wait_for_timeout(1200)
                        except Exception: pass
                c.close()
    br.close()
res["missing"] = {k: sorted(v)[:8] for k, v in res["missing"].items()}
json.dump(res, open(f"{OUT}/result.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False, indent=1))
