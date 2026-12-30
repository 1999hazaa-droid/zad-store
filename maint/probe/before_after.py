# صور قبل/بعد (قراءة فقط: يحجب كل طلب غير GET خارج الخادم المحلي). لا يُدمج.
import functools, http.server, json, os, sys, threading, base64, collections
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = "layout-shots/probe"; os.makedirs(OUT, exist_ok=True)
def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def translate_path(self, p): return super().translate_path(p[len('/zad-store'):] if p.startswith('/zad-store/') else p)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return f"http://127.0.0.1:{port}/"
B = {"before": serve("/tmp/main", 8801), "after": serve(ROOT, 8802)}
def guard(route):
    r = route.request
    if r.url.startswith("http://127.0.0.1") or r.method in ("GET", "HEAD", "OPTIONS"): return route.continue_()
    return route.abort()
SIZES = [(390, 844), (844, 390), (820, 1180), (1180, 820), (1366, 768), (768, 1366)]
KID = "localStorage.setItem('hg_profiles','[\"سالم\"]');localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',JSON.stringify({ch:'boy',grade:2,age:7,name:'سالم',u:Date.now()}));localStorage.setItem('hg_mute','1');localStorage.setItem('hg_vmute','1')"
CARDS = """()=>[...document.querySelectorAll('a[href*="?s="]')].filter(a=>a.closest('section')&&a.offsetHeight).map(a=>new URL(a.href).searchParams.get('s'))"""
res = {}; pics = collections.defaultdict(dict)
with sync_playwright() as p:
    br = p.chromium.launch()
    def ctx(w, h, init=None):
        c = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200, service_workers="block", locale="ar-OM")
        c.route("**/*", guard)
        if init: c.add_init_script(init)
        return c
    for tag, base in B.items():
        for w, h in SIZES:
            for name in ("stories", "videos"):
                c = ctx(w, h); pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
                for attempt in range(3):
                    pg.goto(base + name + "/")
                    try: pg.wait_for_selector('section a[href*="?s="]', timeout=20000); break
                    except Exception: pass
                pg.wait_for_timeout(1500); cards = pg.evaluate(CARDS)
                res[f"{tag}_{name}_{w}x{h}"] = {"in_dom": pg.evaluate("new Set([...document.querySelectorAll('section a[href*=\\'?s=\\']')].map(a=>a.href)).size"), "visible_unique": len(set(cards)), "more_buttons": pg.evaluate("[...document.querySelectorAll('#sres button,#sres summary,#vsecs summary')].filter(b=>b.offsetHeight).map(b=>b.innerText.trim()).slice(0,6)"), "cards": len(cards), "repeated": sorted({x for x in cards if cards.count(x) > 1}), "errors": errs,
                    "overflow": pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")}
                if (w, h) in ((390, 844), (1366, 768)):
                    y = pg.evaluate("(()=>{const s=document.querySelector('#sres section, #vsecs');return s?s.getBoundingClientRect().top+scrollY:0})()")
                    H = pg.evaluate("document.documentElement.scrollHeight")
                    pics[f"{name}_{w}"][tag] = pg.screenshot(full_page=True, type="jpeg", quality=60, clip={"x": 0, "y": y, "width": w, "height": max(100, min(2400 if w < 600 else 1800, H - y))})
                c.close()
        # رفيق اللعب: الوضعيات الخمس داخل لعبة
        for w, h in SIZES:
            c = ctx(w, h, KID); pg = c.new_page(); miss = []; errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
            pg.on("response", lambda r: miss.append(r.url.split('/images/')[-1]) if r.status == 404 and '/images/' in r.url else None)
            pg.goto(base + "games/#g=k6_add"); pg.wait_for_timeout(4000)
            n = pg.locator("#buddy").count(); vis = bool(n) and pg.locator("#buddy").is_visible()
            res[f"{tag}_game_{w}x{h}"] = {"buddy_visible": vis, "srcs": pg.evaluate("[...document.querySelectorAll('#buddy img')].map(i=>i.getAttribute('src').split('/').pop()+':'+i.naturalWidth)"), "missing": sorted(set(miss)), "errors": errs}
            if (w, h) == (390, 844):
                pics["game"][tag] = pg.screenshot(type="jpeg", quality=65)
                if vis:
                    for k in range(5):
                        pg.evaluate("k=>{const b=document.querySelector('#buddy');b.dataset.p=k;b.classList.remove('hint')}", k); pg.wait_for_timeout(900)
                        pics[f"pose{k}"][tag] = pg.locator("#buddy img").nth(k).screenshot(type="png")
            c.close()
    def img(b, w, mime="jpeg"): return f'<img style="width:{w}px;display:block" src="data:image/{mime};base64,{base64.b64encode(b).decode()}">'
    def sheet(name, cells, width):
        c = br.new_context(viewport={"width": width, "height": 600}); pg = c.new_page()
        pg.set_content('<html dir="rtl"><body style="margin:0;padding:12px;background:#ddd;font:bold 22px sans-serif;display:flex;gap:14px;align-items:flex-start">' + cells + '</body></html>')
        pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/{name}.jpg", full_page=True, type="jpeg", quality=70); c.close()
    for k in ("stories_390", "stories_1366", "videos_390", "videos_1366", "game"):
        cw = 620 if k.endswith("1366") else 390
        if k in pics: sheet("ba_" + k, "".join(f"<div>{'قبل' if t == 'before' else 'بعد'}{img(pics[k][t], cw)}</div>" for t in ("before", "after") if t in pics[k]), cw * 2 + 40)
    rows = "".join(f"<div>{'قبل' if t == 'before' else 'بعد'}<div style='display:flex;gap:8px;background:#fff;padding:8px'>" + "".join(img(pics[f'pose{i}'][t], 90, 'png') for i in range(5) if t in pics.get(f'pose{i}', {})) + "</div></div>" for t in ("before", "after"))
    sheet("ba_poses", "<div style='display:flex;flex-direction:column;gap:14px'>" + rows + "</div>", 540)
    br.close()
json.dump(res, open(f"{OUT}/result.json", "w"), ensure_ascii=False, indent=1)
