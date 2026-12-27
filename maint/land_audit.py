#!/usr/bin/env python3
"""قياس الوضع العرضي للجوال (قراءة فقط): python3 maint/land_audit.py --shard 0 --shards 12 --out audit"""
import argparse, functools, http.server, json, os, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--shard", type=int, default=0); ap.add_argument("--shards", type=int, default=1); ap.add_argument("--out", default="audit")
A = ap.parse_args(); OUT = A.out; os.makedirs(OUT, exist_ok=True)
FLAG = os.environ.get("ZFLAG", "zb2=1")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
threading.Thread(target=srv.serve_forever, daemon=True).start()
site = f"http://127.0.0.1:{srv.server_port}/zad-store/"
ids = json.load(open(os.path.join(ROOT, "maint/look.json"), encoding="utf-8"))["games"]
M = r"""()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.05};
 const nm=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,3).join('.'):'');
 const box=e=>{const r=e.getBoundingClientRect();return [nm(e),Math.round(r.width),Math.round(r.height),Math.round(r.top+scrollY),getComputedStyle(e).display]};
 const st=document.querySelector('#stage');if(!st)return {no:1};
 const tree=[];const walk=(e,d)=>{[...e.children].filter(vis).slice(0,8).forEach(c=>{tree.push([d,...box(c)]);if(d<2&&c.getBoundingClientRect().height>50)walk(c,d+1)})};walk(st,0);
 const small=[];st.querySelectorAll('button,[role=button],a.btn,.opt').forEach(b=>{if(!vis(b))return;const r=b.getBoundingClientRect();if(Math.min(r.width,r.height)<40)small.push([nm(b),Math.round(r.width),Math.round(r.height),nm(b.parentElement)])});
 const app=[...document.querySelector('#app').children].filter(vis).map(box);
 const top=[...document.body.children].filter(vis).map(box);
 return {vs:document.documentElement.scrollHeight-innerHeight,hs:document.documentElement.scrollWidth-document.documentElement.clientWidth,stage:box(st),app,top,tree:tree.slice(0,60),small:small.slice(0,10),nsmall:small.length}}"""
START = ("#zstgo", '.lvcard[data-l="1"]', ".zak-lv", ".zak-l", "#stage .lvpick button:not([disabled])")
def start(pg):
    for _ in range(3):
        for sel in START:
            loc = pg.locator(sel)
            if loc.count() and loc.first.is_visible():
                try: loc.first.click(force=True, timeout=2000)
                except Exception: pass
                pg.wait_for_timeout(700); break
        else: break
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=["--no-sandbox"])
    c = br.new_context(viewport={"width": 844, "height": 390}, service_workers="block", has_touch=True)
    c.route("**/*supabase.co/**", lambda r: r.abort())
    for gid in ids[A.shard::A.shards]:
        r = res[gid] = {}; pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:100]))
        try:
            pg.goto(f"{site}games/?{FLAG}#g={gid}")
            try: pg.wait_for_selector("#stage *", timeout=10000)
            except Exception: r["noload"] = 1
            pg.wait_for_timeout(500); r["intro"] = pg.evaluate(M)
            start(pg); pg.wait_for_timeout(900); r["play"] = pg.evaluate(M)
            pg.screenshot(path=f"{OUT}/{gid}.jpg", type="jpeg", quality=45)
        except Exception as e: r["err"] = str(e)[:150]
        r["js"] = errs[:2]; pg.close(); print(gid, r.get("play", {}).get("vs"), flush=True)
    br.close()
json.dump(res, open(f"{OUT}/res-{A.shard}.json", "w"), ensure_ascii=False)
