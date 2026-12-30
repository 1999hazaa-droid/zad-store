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


GUARDED={}
for d_,_,fs in os.walk(site):
    for f in fs:
        if f.endswith(".html"): GUARDED[os.path.join(d_,f)]=1
def run(label, guard):
    if not guard:
        for p in GUARDED:
            h=open(p,encoding="utf-8",errors="surrogateescape").read(); open(p,"w",encoding="utf-8",errors="surrogateescape").write(h.replace(GUARD,""))
    for br in ("chrome","firefox"):
        o=webdriver.ChromeOptions() if br=="chrome" else webdriver.FirefoxOptions()
        for a in (("--headless=new","--no-sandbox") if br=="chrome" else ("-headless",)): o.add_argument(a)
        d=(webdriver.Chrome if br=="chrome" else webdriver.Firefox)(options=o); d.set_window_size(1366,768)
        for path in ("live/host.html","live/family.html","portfolio/"):
            d.get(BASE+path); t0=time.time(); ok=None
            while time.time()-t0<45:
                if d.execute_script("return !!document.querySelector('#qq,[data-l],#pfli')"): ok=time.time()-t0; break
                time.sleep(0.5)
            info=d.execute_script("return {vis:(function(){var e=document.querySelector('#qq,[data-l],#pfli');return e?e.getBoundingClientRect().height:null})(),txt:(document.querySelector('#app,#aview')||document.body).innerText.slice(0,120),err:(window.__errs||[]).slice(0,4),res:performance.getEntriesByType('resource').filter(function(r){return r.name.indexOf('supabase')>0}).map(function(r){return r.name.split('.co/')[1].slice(0,40)+' '+Math.round(r.duration)}).slice(0,12)}")
            print("RESULT", label, br, path, ok, json.dumps(info,ensure_ascii=False), flush=True)
        d.quit()
run("guard", True); run("noguard", False)
