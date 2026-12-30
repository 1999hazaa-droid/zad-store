"""تشخيص: لماذا لا تكتمل «أنشئ مسابقة» و«العائلة» و«ملف الإنجاز»؟ (قراءة فقط، الكتابة محجوبة) + تمرير ألعاب اللمس في Firefox."""
import sys, time
from common import serve, READ_RPC, KID
from playwright.sync_api import sync_playwright
LIVE = "https://1999hazaa-droid.github.io/zad-store/"
def guard(route):
    r = route.request; u = r.url
    if "supabase.co" in u and (("/functions/v1/" in u) or (r.method not in ("GET", "HEAD", "OPTIONS") and "/auth/v1/" not in u and not READ_RPC.search(u))):
        print("    حُجب", r.method, u.split(".co")[1].split("?")[0]); return route.abort()
    return route.continue_()
local = serve()
with sync_playwright() as p:
    for eng in ("chromium", "firefox", "webkit"):
        b = getattr(p, eng).launch()
        for base in (LIVE, local):
            for path in ("live/host.html", "live/family.html", "portfolio/"):
                c = b.new_context(viewport={"width": 390, "height": 844}, locale="ar"); c.route("**/*", guard); pg = c.new_page(); t0 = time.time(); pend = {}
                tag = f"{eng} {'LIVE' if base == LIVE else 'local'} {path}"
                pg.on("request", lambda r: pend.__setitem__(r, time.time()))
                def done(r, ok=True):
                    s = pend.pop(r, None)
                    if "supabase" in r.url or not ok:
                        st = r.response().status if ok and r.response() else (r.failure if not ok else "?")
                        print(f"    {tag}: {st} {time.time()-(s or t0):.1f}s {r.url.split('//')[1][:110]}")
                pg.on("requestfinished", done); pg.on("requestfailed", lambda r: done(r, False))
                pg.on("console", lambda m: print(f"    {tag} console.{m.type}: {m.text[:200]}") if m.type in ("error", "warning") else None)
                pg.on("pageerror", lambda e: print(f"    {tag} pageerror: {str(e)[:200]}"))
                pg.goto(base + path, wait_until="domcontentloaded", timeout=60000)
                sel = {"live/host.html": "#qq", "live/family.html": "[data-l]", "portfolio/": "#pfli"}[path]
                try: pg.wait_for_selector(sel, timeout=60000, state="attached"); res = f"ظهر بعد {time.time()-t0:.1f}s"
                except Exception: res = "لم يظهر خلال 60s: " + pg.inner_text("body")[:160].replace("\n", " ")
                print("RESULT", tag, res, flush=True)
                for r, s in list(pend.items())[:8]: print(f"    معلّق {time.time()-s:.0f}s {r.url[:120]}")
                c.close()
        for w, h in ((375, 667), (844, 390)):
            for touch in (True, False):
                c = b.new_context(viewport={"width": w, "height": h}, has_touch=touch, locale="ar", service_workers="block"); c.route("**/*", guard)
                c.add_init_script(KID); c.add_init_script("window.__ztTest=1;window.__ztLevel=1"); pg = c.new_page()
                pg.goto(local + "games/?ztd=1#g=build"); pg.wait_for_timeout(2500)
                for _ in range(3):
                    if pg.locator(".zt").count(): break
                    g = pg.locator("#zstgo:visible, .lvpick button.lvcard:visible:not([disabled])")
                    if g.count(): g.first.click(); pg.wait_for_timeout(800)
                print("SCROLL", eng, f"{w}x{h} touch={touch}", pg.evaluate("""()=>({extra:document.documentElement.scrollHeight-innerHeight,
                  low:[...document.querySelectorAll('body *')].map(e=>[e.getBoundingClientRect().bottom,e.tagName+'.'+String(e.className).slice(0,30),getComputedStyle(e).position]).filter(x=>x[0]>innerHeight+1&&x[2]!='fixed').slice(0,4)})"""), flush=True)
                c.close()
        b.close()
