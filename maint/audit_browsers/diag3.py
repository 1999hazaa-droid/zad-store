import time
from common import serve, guard, KID, SPY
from playwright.sync_api import sync_playwright
LIVE="https://1999hazaa-droid.github.io/zad-store/"; local=serve()
def live_guard(route):
    r=route.request
    if "supabase.co" in r.url and (("/functions/v1/" in r.url) or (r.method not in ("GET","HEAD","OPTIONS") and "rpc/" not in r.url)) : return route.abort()
    if "stat_hit" in r.url: return route.abort()
    return route.continue_()
with sync_playwright() as p:
    for eng in ("chromium","firefox","webkit"):
        b=getattr(p,eng).launch()
        for path in ("cart/","c/%D9%84%D9%84%D9%85%D8%B9%D9%84%D9%85%D8%A7%D8%AA/","admin.html","library/","learning-files/"):
            c=b.new_context(viewport={"width":390,"height":844},locale="ar-OM"); pg=c.new_page(); E=[]
            pg.on("pageerror",lambda e: E.append((str(e)[:90], str(getattr(e,"stack","") or "")[:300].replace("\n"," | "))))
            c.route("**/*",live_guard); pg.goto(LIVE+path,wait_until="load",timeout=60000); pg.wait_for_timeout(3000)
            print("ERR",eng,path,len(E),E[:3],"TEXT",pg.inner_text("body")[:120].replace("\n"," "),flush=True); c.close()
        b.close()
