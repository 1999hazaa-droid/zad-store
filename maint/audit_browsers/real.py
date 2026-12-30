"""المتصفحات الحقيقية عبر WebDriver:  python real.py <chrome|edge|firefox|safari|ios-iphone|ios-ipad> <مجلد>
يخدم نسخة محلية من الموقع مع حارس يمنع كل كتابة على قاعدة البيانات، ودخولًا وهميًا (لا حساب حقيقي)."""
import functools, http.server, json, os, shutil, sys, tempfile, threading, time, traceback
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.action_chains import ActionChains
name, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GUARD = r"""<script>(function(){window.__errs=[];window.__blocked=[];
addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&(t.src||t.href))__errs.push('مورد: '+(t.src||t.href).slice(0,120));else __errs.push('JS: '+e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno)},true);
addEventListener('unhandledrejection',function(e){__errs.push('Promise: '+String(e.reason&&e.reason.message||e.reason).slice(0,120))});
var OF=window.fetch,R=/\/rest\/v1\/rpc\/(\w+_public|announcements_active|hero_config|icon_overrides|tax_game_links|paths_more|zc_games_list|zc_check|zc_family_game)\b/;
function J(d){return Promise.resolve(new Response(JSON.stringify(d),{status:200,headers:{'Content-Type':'application/json'}}))}
window.fetch=function(i,o){var u=String(i&&i.url||i),m=((o&&o.method)||(i&&i.method)||'GET').toUpperCase();
 if(u.indexOf('supabase.co')<0)return OF.apply(this,arguments);
 if(u.indexOf('/functions/v1/')>=0){__blocked.push('fn');return Promise.reject(new TypeError('blocked'))}
 if(u.indexOf('/auth/v1/')>=0){__blocked.push('auth '+u.split('/auth/v1/')[1]);return J({access_token:'x',refresh_token:'y',expires_in:3600,user:{id:'00000000-0000-0000-0000-000000000000',email:'test@example.com'}})}
 if(u.indexOf('learn_saves')>=0||u.indexOf('games_saves')>=0){__blocked.push(m+' saves');return J([])}
 if(m==='GET'||m==='HEAD'||R.test(u))return OF.apply(this,arguments);
 __blocked.push(m+' '+u.split('.co')[1].split('?')[0]);return J([])};
var XO=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){if(String(u).indexOf('supabase.co')>=0&&!/^(GET|HEAD)$/i.test(m))u='/blocked';return XO.apply(this,[m,u].concat([].slice.call(arguments,2)))};
if(navigator.sendBeacon)navigator.sendBeacon=function(){return true};
try{if(navigator.serviceWorker)navigator.serviceWorker.register=function(){return new Promise(function(){})}}catch(e){}
try{if(localStorage.getItem('zt_test')){window.__ztTest=1;window.__ztLevel=1}}catch(e){}
})()</script>"""
top = tempfile.mkdtemp(); site = os.path.join(top, "zad-store")
shutil.copytree(ROOT, site, ignore=shutil.ignore_patterns(".git", "maint", "node_modules", "out"))
for d, _, fs in os.walk(site):
    for f in fs:
        if f.endswith(".html"):
            p = os.path.join(d, f); h = open(p, encoding="utf-8", errors="surrogateescape").read()
            i = h.find("<head>"); h = h[:i + 6] + GUARD + h[i + 6:] if i >= 0 else GUARD + h
            open(p, "w", encoding="utf-8", errors="surrogateescape").write(h)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8799), functools.partial(Q, directory=top)); srv.handle_error = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = "http://127.0.0.1:8799/zad-store/"

def driver():
    if name in ("chrome", "edge"):
        o = webdriver.ChromeOptions() if name == "chrome" else webdriver.EdgeOptions()
        for a in ("--headless=new", "--lang=ar", "--no-sandbox"): o.add_argument(a)
        return (webdriver.Chrome if name == "chrome" else webdriver.Edge)(options=o)
    if name == "firefox":
        o = webdriver.FirefoxOptions(); o.add_argument("-headless"); o.set_preference("intl.accept_languages", "ar"); return webdriver.Firefox(options=o)
    o = webdriver.SafariOptions()
    if name.startswith("ios"):
        o.set_capability("platformName", "iOS"); o.set_capability("safari:useSimulator", True)
        o.set_capability("safari:deviceType", "iPhone" if name.endswith("iphone") else "iPad")
    return webdriver.Safari(options=o)

R = []; INFO = {}
def check(section, what, ok, note=""):
    R.append({"s": section, "n": what, "ok": bool(ok), "note": str(note)[:600]}); print("PASS" if ok else "FAIL", section, what, note, flush=True)
def save():
    json.dump({"browser": name, "info": INFO, "results": R}, open(f"{OUT}/result.json", "w"), ensure_ascii=False, indent=1)
js = lambda s, *a: d.execute_script(s, *a)
def go(path, wait=1.8):
    d.get(BASE + path); time.sleep(wait)
def shot(n):
    try: d.save_screenshot(f"{OUT}/{n}.png")
    except Exception as e: print("shot", e)
def q(css): return [e for e in d.find_elements(By.CSS_SELECTOR, css) if e.is_displayed()]
KID = """localStorage.setItem('hg_profiles',JSON.stringify(['سالم']));localStorage.setItem('hg_cur','سالم');
localStorage.setItem('hg_kid:سالم',JSON.stringify({ch:'boy',grade:2,age:7,name:'سالم',u:Date.now()}));"""

PAGES = ["", "games/", "live/", "live/host.html", "live/family.html", "portfolio/", "about/", "help/", "stories/", "adventures/", "achievements/", "language/",
         "explore/", "plans/", "life/", "find/", "games/huroofi/", "videos/", "songs/", "values/", "digital/", "ready/", "projects/", "gallery/", "daily/", "calendar/", "library/", "learn/", "games/#ach", "games/#profile"]

def pages():
    for p in PAGES:
        try:
            go(p, 2)
            i = js("""return {err:__errs.slice(0,5),h:document.documentElement.scrollWidth-document.documentElement.clientWidth,dir:getComputedStyle(document.body).direction,
              broken:[].filter.call(document.images,function(i){return i.complete&&!i.naturalWidth&&i.getAttribute('src')&&i.offsetWidth>1}).map(function(i){return i.getAttribute('src')}).slice(0,4),
              font:getComputedStyle(document.body).fontFamily.slice(0,50),fonts:Array.from(document.fonts).filter(function(f){return f.status==='loaded'}).map(function(f){return f.family+' '+f.weight}).slice(0,6),
              badfonts:Array.from(document.fonts).filter(function(f){return f.status==='error'}).map(function(f){return f.family+' '+f.weight}).slice(0,6),
              len:document.body.innerText.trim().length,w:innerWidth,hh:innerHeight}""")
            probs = i["err"] + (["تمرير أفقي %spx" % i["h"]] if i["h"] > 1 else []) + (["اتجاه " + i["dir"]] if i["dir"] != "rtl" else []) + ["صورة مكسورة " + x for x in i["broken"]] + ["خط فشل " + x for x in i["badfonts"]] + (["صفحة فارغة"] if i["len"] < 20 else [])
            check("صفحات", p or "الرئيسية", not probs, " | ".join(probs) if probs else f"{i['w']}x{i['hh']} {i['font']} / {','.join(i['fonts'][:2])}")
            if p in ("", "games/", "live/", "portfolio/", "live/host.html"): shot("page-" + (p.strip("/").replace("/", "_") or "home"))
        except Exception as e:
            check("صفحات", p, False, str(e).split("\n")[0])

def auth():
    go("portfolio/", 1); js("localStorage.clear()"); go("portfolio/", 2.5)
    for _ in range(120):
        if q("#pfli"): break
        time.sleep(0.5)
    st = js("var c=document.querySelector('#pfcons'),r=c&&c.getBoundingClientRect();return {li:!!document.querySelector('#pfli'),cons:c?[r.width,r.height,getComputedStyle(c).opacity]:null,err:__errs.slice(0,3),txt:document.body.innerText.slice(0,200)}")
    INFO["نموذج الدخول"] = st; print("FORM", st, flush=True); shot("login-form")
    js("var c=document.querySelector('#pfcons');c.scrollIntoView({block:'center'});if(!c.checked)c.click()")
    for css, val in (("#pfem", "test@example.com"), ("#pfpw", "Test-only-123")):
        js("var e=document.querySelector(arguments[0]);e.scrollIntoView({block:'center'});e.value=arguments[1];e.dispatchEvent(new Event('input',{bubbles:true}))", css, val)
    time.sleep(0.5); btn = d.find_element(By.ID, "pfli"); js("arguments[0].scrollIntoView({block:'center'})", btn); time.sleep(0.5)
    try: btn.click(); INFO["ضغط زر الدخول"] = "لمسة WebDriver"
    except Exception as e: js("arguments[0].click()", btn); INFO["ضغط زر الدخول"] = "نقرة برمجية لأن WebDriver رفض: " + type(e).__name__
    time.sleep(4)
    check("دخول", "تسجيل الدخول", q("#pflo"), js("return __errs.slice(0,3)")); shot("login-in")
    go("portfolio/", 2.5); check("دخول", "بقاء الجلسة بعد إعادة التحميل", q("#pflo"))
    go("games/", 1); go("portfolio/", 2.5); check("دخول", "بقاء الجلسة بعد التنقل", q("#pflo"))
    js("var s=JSON.parse(localStorage.getItem('zad-sess'));s.exp=Date.now()-1000;localStorage.setItem('zad-sess',JSON.stringify(s))"); go("portfolio/", 3)
    check("دخول", "تجديد جلسة منتهية", q("#pflo") and js("return JSON.parse(localStorage.getItem('zad-sess')||'{}').exp>Date.now()"))
    js("document.querySelector('#pflo').click()"); time.sleep(2.5); check("دخول", "تسجيل الخروج", q("#pfli") and not js("return localStorage.getItem('zad-sess')"))
    go("portfolio/", 2); check("دخول", "بقاء الخروج بعد إعادة التحميل", q("#pfli"))

def drag_game():
    go("games/", 1); js("localStorage.clear();" + KID + "localStorage.setItem('zt_test','1')"); go("games/?ztd=1#g=build", 2.5)
    for _ in range(3):
        if q(".zt"): break
        b = q("#zstgo, .lvpick button.lvcard:not([disabled])")
        if b: b[0].click(); time.sleep(1)
    row = js("return window.__ztRow"); ok = bool(row and q(".zt-slot"))
    check("لعب", "فتح لعبة السحب «ركّب الكلمة»", ok)
    if not ok: shot("drag-fail"); return
    for s, c in enumerate(row[0]):
        tile = [t for t in q(".zt-tile:not(.used)") if c in t.text][0]
        ActionChains(d).click_and_hold(tile).move_by_offset(8, 8).move_to_element(q(".zt-slot")[s]).pause(0.1).release().perform(); time.sleep(0.4)
    time.sleep(0.8); cls = js("return (document.querySelector('.zt-fb')||{}).className||''")
    check("لعب", "السحب والإفلات (مؤشر WebDriver)", "ok" in cls, cls); shot("drag")

def progress():
    for gid in ("build", "clock2", "frac4"):
        try:
            go("games/", 1); js("localStorage.clear();" + KID + "localStorage.setItem('zt_test','1')"); go("games/?ztd=1#g=" + gid, 2.5)
            opened = js("return !!document.querySelector('#stage')"); check("لعب", "فتح " + gid, opened, js("return __errs.slice(0,3)"))
        except Exception as e: check("لعب", "فتح " + gid, False, str(e).split("\n")[0])
    # حفظ التقدم: قيمة تجريبية تبقى بعد إعادة التحميل، ثم لعب فعلي بالنقر
    go("games/", 1); js("localStorage.clear();" + KID); go("games/", 2)
    cards = q(".zcat")
    check("لعب", "أقسام الألعاب تظهر", cards, len(cards))
    saved = False; used = None
    for cat in range(min(4, len(cards))):
        try:
            go("games/", 1.5); q(".zcat")[cat].click(); time.sleep(0.8)
            q(".grid.zkg .gcard:not([data-g=huroofi])")[0].click(); time.sleep(1.2)
            lv = q(".lvpick button")
            if lv: lv[0].click(); time.sleep(1)
            used = js("return location.hash")
            snap = lambda: js("return JSON.stringify(Object.keys(localStorage).filter(function(k){return /^hg_(prog|lv|log|qz|daily)/.test(k)}).sort().map(function(k){return [k,localStorage[k]]}))")
            p0 = snap()
            for step in range(60):
                L = q("#stage button:not([disabled]), #stage .opt, #stage .card, #stage .tile")
                if not L: time.sleep(0.5); continue
                try: L[(step * 7) % len(L)].click()
                except Exception: pass
                time.sleep(0.25)
                if step % 5 == 4 and snap() != p0: saved = True; break
            if saved:
                before = snap(); d.refresh(); time.sleep(2.5); check("حفظ", "التقدم يبقى بعد إعادة التحميل", snap() == before, used); break
        except Exception as e: print("progress", e)
    check("حفظ", "لعب فعلي يحفظ نتيجة", saved, used if saved else "لم يُنه اللعب العشوائي جولة")

def sound():
    go("games/", 2)
    b = d.find_element(By.TAG_NAME, "body"); 
    js("""var b=document.createElement('button');b.id='__snd';b.textContent='x';b.style.cssText='position:fixed;top:5px;left:5px;z-index:2147483647;width:60px;height:60px';
     b.onclick=function(){window.__s={};var a=new Audio('audio/gen_hello.mp3');var p=a.play();if(p)p.then(function(){__s.play='ok'}).catch(function(e){__s.play=e.name});setTimeout(function(){__s.t=a.currentTime;__s.dur=a.duration},1500);
     var C=window.AudioContext||window.webkitAudioContext;if(C){var c=new C();c.resume();setTimeout(function(){__s.ac=c.state},2500);fetch('audio/gen_hello.mp3').then(function(r){return r.arrayBuffer()}).then(function(x){c.decodeAudioData(x,function(){__s.dec='ok'},function(){__s.dec='fail'})})}};
     document.body.appendChild(b)""")
    d.find_element(By.ID, "__snd").click(); time.sleep(4)
    s = js("return window.__s||{}")
    check("صوت", "تشغيل مقطع mp3 بعد لمسة", s.get("play") == "ok", s)
    check("صوت", "فك ترميز mp3 للمؤثرات (WebAudio)", s.get("dec") == "ok" and s.get("ac") == "running", s)
    v = js("return window.speechSynthesis?speechSynthesis.getVoices().filter(function(v){return /^ar/i.test(v.lang)}).map(function(v){return v.name}).slice(0,6):null")
    INFO["أصوات الجهاز العربية (لا تستخدمها الألعاب)"] = v

def features():
    INFO.update(js("""var s=function(q){try{return CSS.supports(q)}catch(e){return false}};var has=false;try{document.querySelector(':has(a)');has=true}catch(e){}
      return {ua:navigator.userAgent,':has':has,'color-mix':s('color:color-mix(in srgb,red 50%,blue)'),'dvh':s('height:100dvh'),'backdrop-filter':s('backdrop-filter:blur(2px)')||s('-webkit-backdrop-filter:blur(2px)'),'container':s('container-type:inline-size'),
      share:!!navigator.share,vibrate:!!navigator.vibrate,requestIdleCallback:!!window.requestIdleCallback,speech:!!window.speechSynthesis}"""))

def popups():
    go("", 4)
    st = lambda: js("var b=document.querySelector('#zas-btn'),p=document.querySelector('#zas-p'),r=p&&p.getBoundingClientRect();return {btn:!!b&&b.offsetWidth>0,exp:b&&b.getAttribute('aria-expanded'),panel:r?[Math.round(r.width),Math.round(r.height),getComputedStyle(p).visibility]:null,err:__errs.slice(0,3)}")
    a = st(); b = q("#zas-btn")
    if not b: check("قوائم", "زر المساعد (الرئيسية)", False, a); return
    try: b[0].click(); how = "لمسة WebDriver"
    except Exception as e: js("document.querySelector('#zas-btn').click()"); how = "نقرة برمجية: " + type(e).__name__
    time.sleep(2.5); z = st(); shot("owl")
    check("قوائم", "نافذة المساعد تفتح (الرئيسية)", z["exp"] == "true" or (z["panel"] and z["panel"][1] > 100 and z["panel"][2] == "visible"), f"{how} قبل {a} بعد {z}")

def sizes():
    if name.startswith("ios"): return
    for w, h in ((390, 844), (844, 390), (820, 1180), (1180, 820), (1366, 768)):
        for page in ("", "games/", "live/"):
            try:
                d.set_window_size(w, h)
                if name in ("chrome", "edge"): d.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": w < 1200})
                go(page, 1.5)
                i = js("return [innerWidth,innerHeight,document.documentElement.scrollWidth-document.documentElement.clientWidth]")
                check("مقاسات", f"{page or 'الرئيسية'} {w}x{h}", i[2] <= 1, f"الفعلي {i[0]}x{i[1]} تمرير {i[2]}")
                if page == "games/" or (page == "" and w == 390): shot(f"size-{page.strip('/') or 'home'}-{w}x{h}")
            except Exception as e: check("مقاسات", f"{page} {w}x{h}", False, str(e).split("\n")[0])

for attempt in range(3):
    try: d = driver(); break
    except Exception as e:
        print("session", attempt, str(e)[:200], flush=True)
        if attempt == 2: raise
        time.sleep(30)
try:
    c = d.capabilities; INFO["browser"] = c.get("browserName"); INFO["version"] = c.get("browserVersion"); INFO["platform"] = f"{c.get('platformName')} {c.get('safari:platformVersion') or c.get('platformVersion') or ''}"; INFO["device"] = c.get("safari:deviceName", "")
    print(INFO, flush=True)
    if not name.startswith("ios"): d.set_window_size(1366, 768)
    d.set_script_timeout(30)
    go("", 2); features()
    for f in ((auth,) if not name.startswith("ios") else (pages, auth, drag_game, sound, popups)):
        try: f()
        except Exception as e: traceback.print_exc(); check("أداة", f.__name__, False, str(e).split("\n")[0]); shot("fail-" + f.__name__)
        save()
finally:
    save(); d.quit()
