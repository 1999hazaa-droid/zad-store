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
    for name in "daily integrated tasks week skp support".split():
        c = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block", locale="ar-OM"); c.route("**/*", guard)
        pg = c.new_page(); log = []
        pg.on("response", lambda r: log.append(f"{r.status} {r.url.split('/v1/')[1][:40]}") if "/rest/v1/" in r.url else None)
        pg.goto(BASE + name + "/"); pg.wait_for_timeout(12000)
        res["empty"][name] = {"rpc": log, "text": pg.evaluate("document.body.innerText.replace(/\\s+/g,' ').slice(0,900)")}
        pg.screenshot(path=f"{OUT}/sec_{name}.jpg", type="jpeg", quality=50, full_page=True); c.close()
    br.close()
json.dump(res, open(f"{OUT}/result.json", "w"), ensure_ascii=False, indent=1)
