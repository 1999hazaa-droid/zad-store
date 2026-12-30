"""مراجعة تجربة المستخدم: يمشي رحلات الطالب والمعلم والأسرة ويصوّر كل خطوة. لا يكتب شيئاً في قاعدة البيانات."""
import json, os, sys, traceback
ROOTD = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOTD, "maint"))
from playwright.sync_api import sync_playwright
from layout_test import KID, serve, route as lroute
_src = open(os.path.join(ROOTD, "maint", "live_test.py"), encoding="utf-8").read()
_ns = {}; exec(_src[_src.index("Q = {"):_src.index("CHECK = ")], {"json": json}, _ns)  # البيانات الوهمية فقط دون تشغيل الاختبار
CHILD, HOST, FAKE = _ns["CHILD"], _ns["HOST"], _ns["FAKE"]
import functools, http.server, tempfile, threading

def serve2():
    top = tempfile.mkdtemp(); os.symlink(ROOTD, os.path.join(top, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
    s.handle_error = lambda *a: None
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_port}/zad-store/"

OUT = "ux-out"; os.makedirs(OUT, exist_ok=True)
SIZES = {"phone": (390, 844), "phone_l": (844, 390), "ipad": (820, 1180), "ipad_l": (1180, 820), "pc": (1366, 768), "pc_p": (1080, 1920)}
LOG = []
READ = ("_public", "announcements_active", "hero_config", "icon_overrides", "tax_game_links", "paths_more", "zc_games_list")

def guard(route):
    r = route.request; u = r.url
    if u.startswith(("http://127.0.0.1", "data:", "blob:")) or "fonts.g" in u: return route.continue_()
    if "supabase.co" in u:
        if "/auth/v1/token" in u or "/auth/v1/signup" in u:
            return route.fulfill(status=400, content_type="application/json", body='{"error_description":"Invalid login credentials"}', headers={"access-control-allow-origin": "*"})
        if "learn_saves" in u:
            return route.fulfill(status=200, content_type="application/json", body="[]", headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"})
        if "/functions/v1/" in u: return route.abort()
        if (r.method in ("GET", "HEAD", "OPTIONS") and ("/rest/v1/" in u or "/object/public/" in u)) or any(k in u for k in READ): return route.continue_()
    return route.abort()

INFO = r"""()=>{const vw=innerWidth,vh=innerHeight;const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0};
const els=[...document.querySelectorAll('button,a[href],input,select,summary,[role=button]')].filter(vis);
const lab=e=>((e.innerText||e.value||e.placeholder||e.getAttribute('aria-label')||e.title||(e.querySelector('img')&&e.querySelector('img').alt)||'').trim().replace(/\s+/g,' ')).slice(0,40);
const L=els.map(e=>{const r=e.getBoundingClientRect();return{t:lab(e),w:Math.round(r.width),h:Math.round(r.height),first:r.top<vh&&r.bottom>0,icon:!!e.querySelector('img,svg'),href:e.getAttribute('href')||''}});
const d={};L.forEach(x=>{if(x.t)d[x.t]=(d[x.t]||0)+1});
return{url:location.pathname.replace(/.*zad-store\//,'')+location.search+location.hash,h:[...document.querySelectorAll('h1,h2')].filter(vis).map(e=>e.innerText.trim()).slice(0,8),
n:L.length,first:L.filter(x=>x.first).length,small:L.filter(x=>x.h<40||x.w<40).map(x=>x.t+' '+x.w+'x'+x.h).slice(0,15),noname:L.filter(x=>!x.t).length,
dup:Object.entries(d).filter(([k,n])=>n>1).map(([k,n])=>n+'× '+k).slice(0,12),labels:L.map(x=>x.t).slice(0,60),
screens:+(document.documentElement.scrollHeight/vh).toFixed(1),hs:document.documentElement.scrollWidth>vw+1,text:document.body.innerText.replace(/\s+/g,' ').slice(0,1500)}}"""

def shot(pg, sz, name, full=False):
    pg.wait_for_timeout(700)
    try:
        d = pg.evaluate(INFO); d.update(step=name, size=sz); LOG.append(d)
        pg.screenshot(path=f"{OUT}/{name}_{sz}.jpg", type="jpeg", quality=55, full_page=full)
    except Exception as e: LOG.append({"step": name, "size": sz, "err": str(e)[:200]})

def click(pg, sz, sel, name=None):
    try:
        pg.locator(sel).first.click(timeout=2500); pg.wait_for_timeout(500)
        if name: shot(pg, sz, name)
        return True
    except Exception as e:
        LOG.append({"step": name or sel, "size": sz, "err": "click " + sel + " : " + str(e).split("\n")[0][:120]}); return False

def ctx(br, sz, kid=False, init=None, mock=True):
    w, h = SIZES[sz]; touch = w < 1200
    c = br.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch, service_workers="block", locale="ar-OM")
    if mock: c.route("**/*", guard)
    if kid: c.add_init_script(KID)
    if init: c.add_init_script(init)
    pg = c.new_page(); pg.on("dialog", lambda d: d.dismiss())
    pg.on("pageerror", lambda e: LOG.append({"size": sz, "pageerror": str(e)[:200], "url": pg.url[-60:]}))
    return c, pg

def student(br, base, sz):
    c, pg = ctx(br, sz)
    pg.goto(base); shot(pg, sz, "s01_home"); shot(pg, sz, "s01b_home_full", True)
    pg.goto(base + "games/"); shot(pg, sz, "s02_first_visit", True)
    if pg.locator("#nm").count():
        click(pg, sz, ".lg-go", "s03_empty_name_error"); pg.fill("#nm", "نجم"); click(pg, sz, ".lg-go", "s04_after_name")
    shot(pg, sz, "s05_games_home", True)
    if click(pg, sz, "#lv", "s06_choose_grade"): pass
    pg.goto(base + "games/"); pg.wait_for_timeout(800)
    click(pg, sz, "#more", "s07_more"); pg.goto(base + "games/"); pg.wait_for_timeout(800)
    if click(pg, sz, "#go", "s08_start_first_game"):
        for i, sel in enumerate(["#app main button:visible >> nth=0", "#app main button:visible >> nth=1"]):
            click(pg, sz, sel, f"s09_play_{i}")
    pg.goto(base + "games/#ach"); shot(pg, sz, "s10_progress", True)
    pg.goto(base + "games/#profile"); shot(pg, sz, "s11_profile", True)
    c.close()
    c, pg = ctx(br, sz, kid=True)
    for n, u in (("s12_home_kid", "games/"), ("s13_game_deeplink", "games/#g=k6_x_det"), ("s14_locked_library", "library/"), ("s15_free", "free/")):
        pg.goto(base + u); pg.wait_for_timeout(900); shot(pg, sz, n)
    pg.goto(base); pg.wait_for_timeout(900)
    if click(pg, sz, "[data-zlock]:visible", "s16_locked_click"): pass
    c.close()

def live(br, base, sz):
    def go(who, state, url, name, acts=()):
        w, h = SIZES[sz]
        c = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, locale="ar-OM", service_workers="block")
        pg = c.new_page(); pg.route("**/*", lroute); pg.on("dialog", lambda d: d.dismiss())
        fake = FAKE % json.dumps(state)
        if who == "child":
            fake += "try{localStorage.zc_token=localStorage.zc_token||''}catch(e){}"
        pg.route("**/vendor/supabase.js*", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
        pg.goto(base + url); shot(pg, sz, name)
        for sel, val, n in acts:
            if val is None: click(pg, sz, sel, n)
            else:
                try: pg.fill(sel, val)
                except Exception as e: LOG.append({"step": n, "size": sz, "err": "fill " + sel})
                if n: shot(pg, sz, n)
        c.close()
    go("child", None, "live/", "c01_join_start", [("#join", None, "c02_code"), ("#go", None, "c03_code_empty_error"), ("#code", "482915", None), ("#go", None, "c04_name")])
    go("host", None, "live/host.html", "t01_create", [("#go", None, "t02_start_without_questions"), ("#mine", None, "t03_my_contests")])
    for k in ("lobby", "question", "reveal", "ended"):
        for who, S, url in (("host", HOST, "live/host.html"), ("child", CHILD, "live/")):
            state = S[k]
            w = SIZES[sz]
            c = br.new_context(viewport={"width": w[0], "height": w[1]}, has_touch=w[0] < 1200, locale="ar-OM", service_workers="block")
            tk = "try{const t=JSON.stringify({token:'r',room:'x',code:'482915',topic:'y'});for(const s of [localStorage,sessionStorage])for(const k of ['zc_host','zc_live','zc_play','zc_child','zc_token','zc_room'])s.setItem(k,t)}catch(e){}"
            pg = c.new_page(); pg.route("**/*", lroute); fake = FAKE % json.dumps(state)
            pg.route("**/vendor/supabase.js*", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
            import re
            src = open(os.path.join(ROOTD, "live", "host.js" if who == "host" else "play.js"), encoding="utf-8").read()
            keys = set(re.findall(r"(?:getItem|setItem|C\.load|C\.get|C\.store)\(\s*['\"]([\w-]+)['\"]", src + open(os.path.join(ROOTD, "live", "common.js"), encoding="utf-8").read()))
            c.add_init_script("try{const t=JSON.stringify({token:'r',room:'x',code:'482915',topic:'y'});for(const s of [localStorage,sessionStorage])for(const k of %s)s.setItem(k,t)}catch(e){}" % json.dumps(sorted(keys)))
            pg.goto(base + url); pg.wait_for_timeout(600)
            for sel in ("#cont", "#resume-game", "button:has-text('تابعها')", "button:has-text('أكمل اللعب')"):
                if pg.locator(sel).count(): pg.locator(sel).first.click(); break
            shot(pg, sz, f"{'t' if who == 'host' else 'c'}10_{k}"); c.close()
    go("host", "history", "live/host.html?history=1", "t20_history_entry", [("text=سجل النتائج", None, "t21_history")])
    go("host", None, "live/family.html", "f00_family_challenge")

def teacher_admin(br, base, sz):
    c, pg = ctx(br, sz)
    for n, u in (("t30_admin_login", "admin.html"), ("t31_manage", "manage/")):
        pg.goto(base + u); pg.wait_for_timeout(1200); shot(pg, sz, n)
    c.close()

def family(br, base, sz):
    c, pg = ctx(br, sz, kid=True)
    pg.goto(base + "games/#profile"); pg.wait_for_timeout(1200); shot(pg, sz, "f01_games_account", True)
    if pg.locator("#zem").count():
        click(pg, sz, "#zli", "f02_login_empty_error"); pg.fill("#zem", "a@example.com"); pg.fill("#zpw", "12345"); click(pg, sz, "#zsu", "f03_short_password"); click(pg, sz, "#zli", "f04_wrong_password")
    pg.goto(base + "games/#ach"); pg.wait_for_timeout(900); shot(pg, sz, "f05_achievements", True)
    for n, u in (("f06_portfolio", "portfolio/"), ("f07_achievements_page", "achievements/"), ("f08_reports", "reports/"), ("f09_saved", "saved/"), ("f10_help", "help/")):
        pg.goto(base + u); pg.wait_for_timeout(1500); shot(pg, sz, n, True)
    c.close()


def timing(br, base):
    for sz in ("phone", "ipad"):
        for label, kid in (("new", False), ("kid", True)):
            c, pg = ctx(br, sz, kid=kid)
            cdp = c.new_cdp_session(pg)
            cdp.send("Network.enable"); cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": 200000, "uploadThroughput": 90000})
            import time
            t = time.time(); pg.goto(base + "games/", wait_until="commit")
            try:
                pg.wait_for_function("()=>(document.querySelector('#app')||{innerText:''}).innerText.length>60", timeout=60000)
                LOG.append({"step": "timing_" + label, "size": sz, "sec": round(time.time() - t, 1)})
            except Exception as e: LOG.append({"step": "timing_" + label, "size": sz, "err": str(e)[:100]})
            c.close()

def play(br, base, sz):
    c, pg = ctx(br, sz)
    pg.goto(base + "games/"); pg.wait_for_timeout(2500); shot(pg, sz, "p00_new")
    click(pg, sz, "#app button:has-text('ابدأ اللعب')", "p01_after_start")
    pg.wait_for_timeout(1500); shot(pg, sz, "p02_home")
    if click(pg, sz, "#app button:has-text('العب الآن')", "p03_play_now"):
        lv = pg.locator(".lvpick button:visible")
        if lv.count(): lv.first.click(); shot(pg, sz, "p04_game")
        for i in range(3):
            o = pg.locator("#stage button:visible, .opts button:visible").first
            if o.count():
                try: o.click(timeout=1500)
                except Exception: pass
                pg.wait_for_timeout(500); shot(pg, sz, f"p05_answer{i}")
        click(pg, sz, "a:has-text('رجوع'), button:has-text('رجوع')", "p06_back")
    c.close()
    c, pg = ctx(br, sz, kid=True)
    pg.goto(base + "games/#g=add"); pg.wait_for_timeout(3500); shot(pg, sz, "p10_deeplink_add")
    pg.goto(base + "games/"); pg.wait_for_timeout(2500)
    click(pg, sz, "#app button:has-text('اللغة العربية') >> nth=-1", "p11_section")
    click(pg, sz, ".gcard:visible", "p12_game_card")
    lv = pg.locator(".lvpick button:visible")
    if lv.count(): lv.first.click(); shot(pg, sz, "p13_game")
    pg.goto(base + "games/"); pg.wait_for_timeout(2000)
    click(pg, sz, "[aria-label='الملف الشخصي'] >> visible=true", "p20_profile_btn")
    click(pg, sz, "button:has-text('بياناتي')", "p21_my_data")
    shot(pg, sz, "p21b_my_data_full", True)
    pg.goto(base + "games/#profile"); pg.wait_for_timeout(2000)
    click(pg, sz, "button:has-text('المزيد') >> nth=0", "p22_profile_more"); shot(pg, sz, "p22b_full", True)
    if pg.locator("#zem").count():
        click(pg, sz, "#zli", "p23_login_empty"); pg.fill("#zem", "a@example.com"); pg.fill("#zpw", "12345")
        click(pg, sz, "#zsu", "p24_short_pw"); pg.fill("#zpw", "12345678"); click(pg, sz, "#zli", "p25_wrong_pw"); shot(pg, sz, "p25b_full", True)
    c.close()
    c, pg = ctx(br, sz)
    pg.goto(base + "games/"); pg.wait_for_timeout(2500)
    click(pg, sz, "text=لدي حساب أسرة", "p30_new_login"); shot(pg, sz, "p30b_full", True)
    c.close()

def livemock():
    src = open(os.path.join(ROOTD, "maint", "live_test.py"), encoding="utf-8").read().replace('if __name__ == "__main__":', "if False:")
    src = src[:src.rindex("\ndef main")] if "\ndef main" in src else src[:src.index("\nap = argparse")]
    ns = {"__name__": "lt", "__file__": os.path.join(ROOTD, "maint", "live_test.py")}
    exec(src, ns); ns["SIZES"] = [SIZES[k] for k in ("phone", "ipad", "pc", "phone_l")]
    os.makedirs(OUT + "/live", exist_ok=True); bad = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        try: ns["mock"](br, serve(), OUT + "/live", bad)
        except Exception: LOG.append({"fatal": "livemock " + traceback.format_exc()[-600:]})
        br.close()
    LOG.append({"livemock": bad})

base = serve2()
with sync_playwright() as p:
    br = p.chromium.launch()
    for sz in SIZES:
        try: play(br, base, sz)
        except Exception: LOG.append({"size": sz, "fatal": traceback.format_exc()[-600:]})
    timing(br, base)
    br.close()
livemock()
json.dump(LOG, open(f"{OUT}/log.json", "w"), ensure_ascii=False, indent=0)
