"""صور قبل وبعد لتعديلات تجربة المستخدم. python3 maint/ux/ba.py <مجلد قبل> <مجلد بعد>"""
# يُعاد بعد دمج أحدث main قبل النشر
import functools, http.server, json, os, sys, tempfile, threading, traceback
from playwright.sync_api import sync_playwright
def serve(root):
    top = tempfile.mkdtemp(); os.symlink(os.path.abspath(root), os.path.join(top, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top)); s.handle_error = lambda *a: None
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_port}/zad-store/"
def guard(r):
    q = r.request; u = q.url
    if u.startswith(("http://127.0.0.1", "data:", "blob:")) or "fonts.g" in u: return r.continue_()
    if "supabase.co" in u and ((q.method in ("GET", "HEAD", "OPTIONS") and "/rest/v1/" in u) or "_public" in u or "announcements_active" in u or "hero_config" in u): return r.continue_()
    return r.abort()
KID = """(()=>{if(localStorage.getItem('zlt'))return;localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');
localStorage.setItem('hg_kid:سالم',JSON.stringify({ch:'boy',grade:2,age:0,n:'سالم',u:Date.now()}));localStorage.setItem('hg_mute','1');localStorage.setItem('hg_vmute','1')})()"""
SIZES = {"phone": (390, 844), "phone_small": (375, 667), "phone_l": (844, 390), "ipad": (820, 1180), "ipad_l": (1180, 820), "pc": (1366, 768), "pc_p": (1080, 1920)}
os.makedirs("ux-out", exist_ok=True); LOG = []
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, root in (("before", sys.argv[1]), ("after", sys.argv[2])):
        base = serve(root)
        for sz, (w, h) in SIZES.items():
            for name, url, kid in (("new", "games/", False), ("profile", "games/#profile", True), ("level", "games/#g=add", True), ("portfolio", "portfolio/", True), ("reports", "reports/", True)):
                c = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200, service_workers="block", locale="ar-OM", reduced_motion="reduce")
                c.route("**/*", guard)
                if kid: c.add_init_script(KID)
                pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200])); d = {"tag": tag, "size": sz, "page": name}
                try:
                    pg.goto(base + url); pg.wait_for_timeout(4000)
                    if name in ("portfolio", "reports"):
                        try: pg.wait_for_selector(".pfwho h1, .rphead h1, section.art h1", timeout=25000); pg.wait_for_timeout(1000)
                        except Exception: pass
                    pg.screenshot(path=f"ux-out/{tag}_{name}_{sz}.jpg", type="jpeg", quality=60)
                    d.update(pg.evaluate("""()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return[Math.round(b.top),Math.round(b.bottom),Math.round(b.height)]};
                      const nav=document.querySelector('.h3nav,.ztab,nav.zn-bot');return{go:r('#zkgo'),vh:innerHeight,nav:nav?Math.round(nav.getBoundingClientRect().top):null,acc:r('#zkacc'),hs:document.documentElement.scrollWidth>innerWidth+1,
                      h1:(document.querySelector('.pfwho h1, section.art h1')||{}).innerText||null,sub:(document.querySelector('.pfwho p')||{}).innerText||null,
                      learn:localStorage.getItem('zad-learn-v3'),lvtext:(document.querySelector('.lvpick')||{innerText:''}).innerText.slice(0,300)}}"""))
                    if name == "portfolio" and tag == "after":
                        # بعد ضبط ولي الأمر الاسم بنفسه يبقى اختياره
                        pg.click("text=تعديل الاسم والصورة والمرحلة"); pg.fill("#pfn", "نجم"); pg.select_option("#pfl", "g4"); pg.click("#pff button[type=submit]"); pg.wait_for_timeout(2500)
                        d["edited"] = pg.evaluate("[(document.querySelector('.pfwho h1')||{}).innerText,(document.querySelector('.pfwho p')||{}).innerText]")
                    if name == "profile" and tag == "after" and d.get("acc"):
                        pg.click("#zkacc"); pg.wait_for_timeout(800); d["acc_opens"] = pg.locator("#zem").count()
                except Exception as e: d["err"] = str(e).split("\n")[0][:200]
                d["errors"] = errs; LOG.append(d); c.close()
    br.close()
json.dump(LOG, open("ux-out/log.json", "w"), ensure_ascii=False, indent=0)
