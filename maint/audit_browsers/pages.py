"""يفتح كل صفحات الموقع على مقاس واحد (WxH) ويسجّل: أخطاء JS وConsole، ملفات مفقودة، تمرير أفقي، قص، تغطية،
صفحات فارغة، صور مكسورة، بطاقات مكررة، أزرار بلا أثر (مقاس الهاتف)، الخط، زمن التحميل والحجم."""
import json, os, sys, time, urllib.parse
from common import *
from playwright.sync_api import sync_playwright
w, h = map(int, sys.argv[1].split("x")); OUT = sys.argv[2]; os.makedirs(OUT + "/shots", exist_ok=True)
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKIP = ('node_modules', 'src', '.git', '.libgen', 'maint', 'tools', '.github', 'docs')
pages = []
for d, ds, fs in os.walk(R):
    ds[:] = [x for x in ds if x not in SKIP and not x.startswith('.')]
    for f in fs:
        if f.endswith('.html') and not f.startswith('_'):
            p = os.path.relpath(os.path.join(d, f), R).replace(os.sep, '/')
            pages.append(p[:-10] if p.endswith('index.html') else p)
pages.sort()
if os.environ.get('FROM'): pages = pages[int(os.environ['FROM']):]
INFO = r"""()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'};
 const imgs=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')&&vis(i)).map(i=>i.getAttribute('src').slice(0,90));
 const cards={};for(const a of document.querySelectorAll('main a[href], #app a[href], #view a[href], .grid>a, .grid>button')){if(!vis(a))continue;const t=(a.innerText||'').trim().replace(/\s+/g,' ');if(t.length<3||a.offsetHeight<60)continue;const k=(a.getAttribute('href')||'')+' | '+t.slice(0,60);cards[k]=(cards[k]||0)+1}
 const h=document.querySelector('h1,h2');
 return {text:document.body.innerText.trim().length,media:document.querySelectorAll('img,canvas,svg,video').length,broken:[...new Set(imgs)].slice(0,8),
  dup:Object.entries(cards).filter(([k,n])=>n>1).map(([k,n])=>n+'× '+k).slice(0,8),
  font:getComputedStyle(document.body).fontFamily.slice(0,60),hfont:h?getComputedStyle(h).fontFamily.slice(0,60):'',
  dir:document.documentElement.dir,zn:document.documentElement.hasAttribute('data-zn'),cls:(document.body.className||'').toString().slice(0,80),
  logo:[...new Set([...document.images].map(i=>i.getAttribute('src')||'').filter(s=>/logo/.test(s)))].slice(0,4),url:location.pathname+location.hash}}"""
SIG = "()=>location.href+'|'+document.body.innerHTML.length+'|'+document.documentElement.outerHTML.split('class=').length+'|'+document.body.innerText.slice(0,400)+'|'+scrollY+'|'+(window.__audio||[]).length+'|'+Object.keys(localStorage).map(k=>localStorage[k].length).join(',')"
BTNS = "button:visible:not([disabled]):not([aria-pressed=true]):not([aria-current]):not(.on):not(.active):not([aria-selected=true])"
res = []; base = serve(); T0 = time.time()
with sync_playwright() as p:
    br = p.chromium.launch(); touch = w < 1200
    for n, path in enumerate(pages):
        if time.time() - T0 > 2400: break
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch, service_workers="block", locale="ar-OM")
        ctx.route("**/*", guard); ctx.add_init_script(KID); ctx.add_init_script(SPY)
        pg = ctx.new_page(); errs, cons, miss, size = [], [], [], [0]
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        pg.on("console", lambda m: cons.append(m.text[:160]) if m.type == "error" and not NOISE.search(m.text) else None)
        def onresp(r):
            if r.url.startswith(base):
                if r.status >= 400: miss.append(f"{r.status} {r.url[len(base):][:90]}")
                try: size[0] += int(r.headers.get("content-length", 0))
                except Exception: pass
        pg.on("response", onresp); pg.on("dialog", lambda d: d.dismiss())
        row = {"page": path or "/", "size": sys.argv[1], "errors": errs, "console": cons, "missing": miss, "issues": [], "dead": []}
        try:
            t = time.time(); pg.goto(base + urllib.parse.quote(path), wait_until="load", timeout=30000); row["ms"] = int((time.time() - t) * 1000)
            pg.wait_for_timeout(900); row.update(pg.evaluate(INFO)); row["kb"] = size[0] // 1024
            if w in (390, 1366): pg.screenshot(path=f"{OUT}/shots/{(path or 'home').strip('/').replace('/', '_')}_{w}.jpg", type="jpeg", quality=45)
            c = pg.evaluate(CHECK, [False, "form"]); row["issues"] = [m for k, m in c["issues"] if k in ("hscroll", "clip", "covered")][:8]
            row["speak"] = pg.evaluate("window.__speak||0")
            if w == 390 and path not in ("admin.html", "manage/"):
                start = pg.url; cnt = min(pg.locator(BTNS).count(), 6)
                for i in range(cnt):
                    try:
                        if pg.url != start: pg.goto(start); pg.wait_for_timeout(700)
                        b = pg.locator(BTNS).nth(i)
                        if not b.count(): break
                        label = (b.inner_text(timeout=500) or b.get_attribute("aria-label") or b.get_attribute("id") or "?").strip()[:30]
                        before = pg.evaluate(SIG); pop = []
                        pg.once("filechooser", lambda f: pop.append(1))
                        b.click(timeout=1500); pg.wait_for_timeout(500)
                        if not pop and pg.evaluate(SIG) == before: row["dead"].append(label)
                    except Exception as e:
                        if "intercepts pointer" in str(e): continue
        except Exception as e:
            row["errors"].append("تعذّر: " + str(e).split("\n")[0][:150])
        res.append(row); ctx.close()
        if n % 40 == 0: print(n, "/", len(pages), flush=True)
    br.close()
from collections import Counter
json.dump({"rows": res, "blocked": {f"{k} {v}": n for (k, v), n in Counter(BLOCKED).items()}}, open(f"{OUT}/pages_{sys.argv[1]}.json", "w"), ensure_ascii=False)
print("pages", len(res))
