from playwright.sync_api import sync_playwright
from layout_test import serve, route
base=serve(); bad=[]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="/tmp/chromium",args=["--no-sandbox","--no-zygote","--in-process-gpu"])
    for w,h in [(375,667),(390,844),(844,390),(820,1180),(1180,820),(1366,768),(1920,1080)]:
        pg=br.new_context(viewport={"width":w,"height":h}).new_page(); pg.route("**/*",route); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto(base+"privacy/"); pg.wait_for_timeout(700)
        over=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"); n=pg.locator("#fasli").count()
        if over or n!=1 or errs: bad.append((w,h,over,n,errs))
        if w==390:
            print(pg.evaluate("(()=>{let e=document.getElementById('fasli'),c=[];for(;e;e=e.parentElement){const s=getComputedStyle(e);c.push([e.tagName,e.className,s.display,s.visibility,e.getBoundingClientRect().height])}return c})()")); pg.evaluate("document.getElementById('fasli').scrollIntoView();window.scrollBy(0,-80)"); pg.wait_for_timeout(400); pg.screenshot(path="/tmp/after/privacy.png")
    br.close()
print("privacy",bad or "ok")
