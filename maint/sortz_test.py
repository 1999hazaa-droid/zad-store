"""«الساخن والبارد»: كل مرحلة ومستوى داخل المنصة بلمس محاكى على مقاسات الجوال والآيباد والكمبيوتر."""
import functools, http.server, json, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "touch-shots/sortz"); out.mkdir(parents=True, exist_ok=True)
only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
d = tempfile.mkdtemp(); os.symlink(os.getcwd(), os.path.join(d, "zad-store"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:%d/zad-store/games/#g=%s" % (srv.server_address[1], os.environ.get("GAME", "zs_hotcold"))
SIZES = {"phone": (390, 844), "phone-small": (360, 640), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1440, 813)}
STAGES = [("a1", 1, 0), ("a2", 2, 0), ("a3", 3, 0), ("a4", 4, 0), ("a5", 5, 0), ("a6", 6, 0), ("g1", 0, 1), ("g2", 0, 2), ("g3", 0, 3), ("g4", 0, 4)]
exe = os.environ.get("CHROME")
bad = []; count = 0
CHECK = """()=>{const r=[];const box=document.querySelector('#stage .zso');
 for(const e of box.querySelectorAll('.zso-card:not(.done),.zso-bin,.zso-got,.zso-owl')){const b=e.getBoundingClientRect(),p=box.getBoundingClientRect();if(!b.width)continue;
  if(b.left<p.left-2||b.top<p.top-2||b.right>p.right+2||b.bottom>p.bottom+2||b.bottom>innerHeight+2)r.push('خارج '+e.className)}
 for(const e of box.querySelectorAll('.zso-card:not(.done),.zso-got')){if(!e.offsetWidth)continue;if(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2)r.push('نص مقصوص '+e.textContent+' '+[e.className,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,[...e.children].map(k=>k.tagName+k.offsetHeight+'/'+k.scrollWidth).join()].join(' '))}
 const c=[...box.querySelectorAll('.zso-card:not(.done)')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());
 for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const a=c[i],b=c[j];if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)r.push('بطاقات متراكبة')}
 const s=[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight];if(s[0]>1)r.push('تمرير أفقي '+s[0]);if(s[1]>1)r.push('تمرير رأسي '+s[1]);
 return {r:[...new Set(r)],min:Math.min(...c.map(b=>Math.min(b.width,b.height)))}}"""
def center(loc):
    b = loc.bounding_box(); return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
def drag(pg, a, b):
    pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, steps=4); pg.mouse.move(*b, steps=4); pg.mouse.up()
with sync_playwright() as p:
    kw = dict(executable_path=exe, args=["--no-sandbox", "--disable-gpu", "--no-zygote"]) if exe else {}
    for tag, (w, h) in SIZES.items():
        if only and tag not in only: continue
        br = p.chromium.launch(**kw)
        for st, age, grade in STAGES:
            ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, service_workers="block", locale="ar-OM")
            ctx.route("**/*supabase*/**", lambda r: r.abort())
            kid = json.dumps({"ch": "boy", "age": age, "grade": grade, "name": "سالم", "u": 1})
            ctx.add_init_script("if(!localStorage.getItem('zlt')){localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');localStorage.setItem('hg_kid:سالم',%s)}" % json.dumps(kid))
            pg = ctx.new_page(); pg.set_default_timeout(15000); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)) if pg.url != "about:blank" else None)
            for level in (1, 2, 3):
                t = f"{tag} {st} م{level}"
                try:
                    pg.goto("about:blank"); pg.goto(url); pg.wait_for_timeout(700)
                    # مستويات المنصة: نمرّر المستوى المطلوب من قائمة المستويات
                    pg.evaluate("""([l])=>{window.__done=null}""", [level])
                    for _ in range(8):
                        if pg.locator("#stage .zso").count(): break
                        if pg.locator("#zstgo").count(): pg.click("#zstgo", force=True)
                        pg.wait_for_timeout(600)
                    if not pg.locator("#stage .zso").count():
                        pg.screenshot(path=str(out / f"{st}-{tag}-menu.png"))
                    # العب المستوى المطلوب مباشرة بالمحرّك داخل صفحة المنصة
                    pg.wait_for_function("window.ZSORT && document.querySelector('#stage')")
                    pg.evaluate("""([st,l])=>{const s=document.querySelector('#stage');window.ZSORT.play(s,{stages:location.hash.indexOf('zs_life')>0?window.ZSORT.LIFE:null,stage:st,level:l,img:n=>n.indexOf('owl:')===0?'../images/owl/sm/owl-'+n.slice(4)+'.webp':'../images/zad/'+n+'.webp',sound:p=>'audio/'+p,done:(f,n)=>{window.__done=[f,n]}})}""", [st, level])
                    pg.wait_for_timeout(700)
                    res = pg.evaluate(CHECK)
                    if res["r"]: bad.append(f"{t}: {res['r']}")
                    if res["min"] < 44: bad.append(f"{t}: بطاقة صغيرة {round(res['min'])}")
                    pg.evaluate("()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{throw new Error('صورة '+i.src)})))")
                    n = pg.locator("#stage .zso-card").count()
                    if tag in ("phone", "ipad", "desktop", "phone-land") and level in (1, 3): pg.screenshot(path=str(out / f"{st}-{tag}-{level}-start.png"))
                    for i in range(n):
                        card = pg.locator("#stage .zso-card:not(.done):visible").first
                        k = int(card.get_attribute("data-bin")); bins = pg.locator("#stage .zso-bin")
                        if i == 0:
                            wrong = (k + 1) % bins.count()
                            drag(pg, center(card), center(bins.nth(wrong))); pg.wait_for_timeout(250)
                            if pg.locator("#stage .zso-got").count(): bad.append(t + ": الخطأ احتُسب")
                        card = pg.locator("#stage .zso-card:not(.done):visible").first
                        if i % 2 == 0: drag(pg, center(card), center(bins.nth(k)))
                        else:
                            x, y = center(card); pg.touchscreen.tap(x, y); x, y = center(bins.nth(k)); pg.touchscreen.tap(x, y)
                        pg.wait_for_function(f"document.querySelectorAll('#stage .zso-got').length=={i+1}", timeout=5000)
                        pg.wait_for_timeout(120)
                        if i == n // 2 and tag in ("phone", "ipad") and level == 3:
                            pg.wait_for_timeout(900); pg.screenshot(path=str(out / f"{st}-{tag}-{level}-mid.png"))
                    pg.wait_for_function("window.__done", timeout=5000)
                    got = pg.evaluate("window.__done")
                    if got != [n - 1, n]: bad.append(f"{t}: النتيجة {got} من {n}")
                    res = pg.evaluate(CHECK)
                    if res["r"]: bad.append(f"{t} بعد الإكمال: {res['r']}")
                    if tag == "phone" and level == 3: pg.screenshot(path=str(out / f"{st}-{tag}-{level}-full.png"))
                    count += 1
                except Exception as e:
                    bad.append(f"{t}: " + str(e).split("\n")[0]); pg.screenshot(path=str(out / f"{st}-{tag}-{level}-fail.png"))
            if errs: bad.append(f"{tag} {st}: JS {errs[0]}")
            ctx.close()
        br.close()
        print(tag, "انتهى", len(bad), flush=True)
text = f"جولات مكتملة: {count}\n" + ("\n".join(bad) or "نجح"); (out / "report.txt").write_text(text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
