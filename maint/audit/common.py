"""أدوات التدقيق النهائي: خادم محلي + حجب كل كتابة على قاعدة البيانات وكل توليد صوت مدفوع."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from layout_test import serve, CHECK, KID  # noqa
READ_RPC = re.compile(r"/rest/v1/rpc/(\w+_public|announcements_active|hero_config|icon_overrides|tax_game_links|paths_more|zc_games_list|zc_check|zc_family_game)\b")
BLOCKED = []
def guard(route):
    r = route.request; u = r.url
    if u.startswith("http://127.0.0.1") or "fonts.googleapis.com" in u or "fonts.gstatic.com" in u or u.startswith(("data:", "blob:")):
        return route.continue_()
    if "supabase.co" in u:
        if "/functions/v1/" in u:
            BLOCKED.append(("fn", u.split("/functions/v1/")[1].split("?")[0])); return route.abort()
        if r.method in ("GET", "HEAD", "OPTIONS") and ("/rest/v1/" in u or "/storage/v1/object/public/" in u): return route.continue_()
        if READ_RPC.search(u): return route.continue_()
        BLOCKED.append(("write", r.method + " " + u.split(".co")[1].split("?")[0])); return route.abort()
    return route.abort()
SPY = """window.__speak=0; window.__audio=[];
try{ if(window.speechSynthesis){ const s=speechSynthesis; const o=s.speak.bind(s); Object.defineProperty(s,'speak',{configurable:true,writable:true,value:u=>{window.__speak++; o(u)}}) } }catch(e){}
try{ const p=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ window.__audio.push(this.currentSrc||this.src||''); return p.apply(this,arguments) } }catch(e){}"""
NOISE = re.compile(r"ERR_FAILED|net::ERR_|Failed to load resource|Failed to fetch|NetworkError|Load failed")
