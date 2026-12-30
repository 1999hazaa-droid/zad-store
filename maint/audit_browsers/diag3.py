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
        for label,base,g in (("test",local,guard),("LIVE",LIVE,live_guard),("LIVE-noroute",LIVE,None)):
            for path in ("","free/","games/","about/","help/"):
                if label=="LIVE-noroute" and path not in ("","free/"): continue
                c=b.new_context(viewport={"width":390,"height":844},locale="ar-OM",**({"service_workers":"block"} if g else {}))
                if g: c.route("**/*",g)
                pg=c.new_page(); E=[]
                pg.on("pageerror",lambda e: E.append((str(e)[:90], str(getattr(e,'stack','') or '')[:400].replace("\n"," | "))))
                pg.goto(base+path,wait_until="load",timeout=60000); pg.wait_for_timeout(2500)
                print("ERR",eng,label,path or "/",len(E),E[:2],flush=True)
                if path=="" : print("HOME",eng,label,pg.evaluate("()=>[document.querySelectorAll('.zn-cats').length,document.querySelectorAll('.zn-tab,.zbar,nav').length,!!document.querySelector('#zas-btn'),!!document.querySelector('a[href=\"#main\"],.skip,.zk-skip,.zac-skip')]"))
                c.close()
        for rm in ("reduce","no-preference"):
            for gid,gr in (("build",2),("clock2",2)):
                c=b.new_context(viewport={"width":375,"height":667},has_touch=True,locale="ar",service_workers="block",reduced_motion=rm); c.route("**/*",guard)
                c.add_init_script(KID); c.add_init_script("window.__ztTest=1;window.__ztLevel=1"); pg=c.new_page()
                pg.goto(local+"games/?ztd=1#g="+gid); pg.wait_for_timeout(2500)
                for _ in range(3):
                    if pg.locator(".zt").count(): break
                    x=pg.locator("#zstgo:visible, .lvpick button.lvcard:visible:not([disabled])")
                    if x.count(): x.first.click(); pg.wait_for_timeout(800)
                print("SCROLL",eng,rm,gid,pg.evaluate("""()=>{const d=document.documentElement,o={sh:d.scrollHeight,h:innerHeight};o.els=[...document.querySelectorAll('body>*, #app, #app>*, #stage, .zt, .zt>*')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return [e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className).slice(0,20),Math.round(r.top*10)/10,Math.round(r.height*10)/10,Math.round(r.bottom*10)/10,s.position,s.marginBottom,s.paddingBottom]}).filter(x=>x[2]>0&&x[4]!='fixed');return o}"""),flush=True)
                pg.screenshot(path=f"/tmp/{eng}-{rm}-{gid}.png"); c.close()
        b.close()
