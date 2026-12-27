#!/usr/bin/env python3
"""تدقيق «بصمة ألعاب زاد» (قراءة وتصوير فقط، لا يغيّر الموقع): python3 maint/brand_audit.py --shard 0 --shards 10 --out audit"""
import argparse, functools, http.server, json, os, re, tempfile, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--shard", type=int, default=0); ap.add_argument("--shards", type=int, default=1); ap.add_argument("--out", default="audit")
A = ap.parse_args(); OUT = A.out; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
threading.Thread(target=srv.serve_forever, daemon=True).start()
site = f"http://127.0.0.1:{srv.server_port}/zad-store/"
ids = json.load(open(os.path.join(ROOT, "maint/look.json"), encoding="utf-8"))["games"]
META = """()=>{const g=(window.__A.K||[]);return Object.fromEntries(g.map(x=>[x.id,{t:x.t,s:x.s}]))}"""
M = r"""(rootSel)=>{const root=document.querySelector(rootSel)||document.body;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.05};
 const EMO=/\p{Extended_Pictographic}/gu; let emo=0,bigemo=0,fonts={},emos='';
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t)continue;const e=n.parentElement;if(!e||!vis(e))continue;
  const s=getComputedStyle(e),f=s.fontFamily.split(',')[0].replace(/["']/g,'').trim();fonts[f]=(fonts[f]||0)+t.length;
  const m=(t.match(EMO)||[]).filter(c=>!'★☆✓✔✖✕❌↔↩⬅➡▶◀©®™'.includes(c));if(m.length){emo+=m.length;emos+=m.join('');if(parseFloat(s.fontSize)>=26)bigemo+=m.length}}
 let zad=0,other=0,svg=0;
 root.querySelectorAll('img').forEach(i=>{if(!vis(i))return;const u=i.getAttribute('src')||'';if(/images\/(zad|owl|ill|gm|categories|t\/|stories|guide)|chars\//.test(u))zad++;else other++});
 root.querySelectorAll('svg').forEach(v=>{const r=v.getBoundingClientRect();if(vis(v)&&r.width>=44&&r.height>=44)svg++});
 let small=0,btn=0,sc=[],spk=[];root.querySelectorAll(".rep,.zrp,.zq1say,.z6say,.g2say,.g4say,.g3-say,.z5-say,.zt-say").forEach(b=>{if(vis(b)){const r=b.getBoundingClientRect();spk.push(Math.round(Math.min(r.width,r.height)))}});root.querySelectorAll('button,[role=button],a.btn,.opt').forEach(b=>{if(!vis(b))return;btn++;const r=b.getBoundingClientRect();if(Math.min(r.width,r.height)<40){small++;sc.push((String(b.className).split(/\s+/)[0]||b.tagName)+":"+Math.round(r.width)+"x"+Math.round(r.height))}});
 const play=root.querySelector('.tg,.zm,.zso,.zd,.zby,.zfl-garden,.zfs-pond,[class*="z3-"],[class*="z1-"],#opts,.eq,.board,canvas');
 const fam=play?(play.id==='opts'?'opts':(play.className&&play.className.baseVal===undefined?String(play.className):play.tagName).split(/\s+/).slice(0,2).join('.')):((root.firstElementChild||{}).className||'');
 return {sc:sc.slice(0,6),spk,zb1:document.body.classList.contains("zb1"),znl:document.body.classList.contains('znl'),emo,bigemo,emos:[...new Set(emos)].join('').slice(0,12),zad,other,svg,small,btn,fonts:Object.keys(fonts),fam:String(fam),
  hs:document.documentElement.scrollWidth-document.documentElement.clientWidth,vs:document.documentElement.scrollHeight-window.innerHeight,
  text:(root.innerText||'').replace(/\s+/g,' ').slice(0,80)}}"""
START = ("#zstgo", '.lvcard[data-l="1"]', ".zak-lv", ".zak-l", "#stage .lvpick button:not([disabled])")
ANS = "#stage #opts .opt:not(.dim), #stage .tgb.tg-opt, #stage .tgb.st-op, #stage .tgb:not(.ok):not(.no), #stage .zm-piece:not(.used)"
def shot(pg, name): pg.screenshot(path=f"{OUT}/{name}.jpg", type="jpeg", quality=50)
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
fam_done = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=["--no-sandbox"])
    def ctx(w, h):
        c = br.new_context(viewport={"width": w, "height": h}, service_workers="block", has_touch=True)
        c.route("**/*supabase.co/**", lambda r: r.abort())
        c.add_init_script("window.ZEXT=window.ZEXT||[];window.ZEXT.push(function(A){window.__A=A})")
        return c
    phone, land, desk = ctx(390, 844), ctx(844, 390), ctx(1180, 820)
    if A.shard == 0:
        pg = phone.new_page(); pg.goto(site + "games/"); pg.wait_for_function("window.__A && window.__A.K.length", timeout=30000); pg.wait_for_timeout(1500)
        json.dump(pg.evaluate(META), open(f"{OUT}/meta.json", "w"), ensure_ascii=False); shot(pg, "page-games-home"); pg.close()
        pages = ["games/huroofi/", "adventures/", "learn/", "paths/", "my/", "bank/play/", "dict/play/", "projects/play/", "songs/play/", "videos/play/",
                 "quizzes/play/", "quizzes/quiz/", "ready/check/", "challenge/", "live/", "live/host.html", "games/characters.html"]
        other = {}
        for u in pages:
            key = "page-" + re.sub(r"\W+", "-", u).strip("-"); pg = phone.new_page()
            try:
                pg.goto(site + u); pg.wait_for_timeout(2500); shot(pg, key); other[u] = {"first": pg.evaluate(M, "body")}
                loc = pg.locator("main button:visible, main a.btn:visible, .big:visible, .btn:visible, .card:visible, .advcard:visible, .ages button:visible").first
                if loc.count(): loc.click(force=True, timeout=2000); pg.wait_for_timeout(1500); shot(pg, key + "-2"); other[u]["second"] = pg.evaluate(M, "body")
            except Exception as e: other[u] = {"err": str(e)[:150]}
            pg.close()
        json.dump(other, open(f"{OUT}/pages.json", "w"), ensure_ascii=False)
    for gid in ids[A.shard::A.shards]:
        r = res[gid] = {}; pg = phone.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:100]))
        try:
            pg.goto(f"{site}games/?zb1=1#g={gid}"); 
            try: pg.wait_for_selector("#stage *", timeout=10000)
            except Exception: r["noload"] = 1
            pg.wait_for_timeout(700); shot(pg, f"{gid}-1"); r["intro"] = pg.evaluate(M, "#stage")
            start(pg); pg.wait_for_timeout(900); shot(pg, f"{gid}-2"); r["play"] = pg.evaluate(M, "#stage")
            fam = r["play"]["fam"]
            if fam_done.get(fam, 0) < 2:
                t0 = time.time(); i = 0
                while time.time() - t0 < 25 and not pg.query_selector("#stage .win, #stage .zso-win"):
                    hs = [h for h in pg.query_selector_all(ANS) if h.is_visible() and h.is_enabled()]
                    if not hs: break
                    try: hs[i % len(hs)].click(timeout=800)
                    except Exception: pass
                    i += 1; pg.wait_for_timeout(350)
                pg.wait_for_timeout(1500)
                if pg.query_selector(".unlock"): r["pop"] = pg.evaluate("document.querySelector('.unlock .u-e').innerHTML")
                if pg.query_selector("#stage .win, #stage .zso-win"):
                    shot(pg, f"{gid}-3"); r["end"] = pg.evaluate(M, "#stage"); fam_done[fam] = fam_done.get(fam, 0) + 1
        except Exception as e: r["err"] = str(e)[:150]
        r["js"] = errs[:2]; pg.close()
        for tag, c in (("land", land), ("desk", desk)):
            pg = c.new_page()
            try:
                pg.goto(f"{site}games/?zb1=1#g={gid}"); pg.wait_for_timeout(900); start(pg); pg.wait_for_timeout(600)
                m = pg.evaluate(M, "#stage"); r[tag] = {k: m[k] for k in ("hs", "vs", "small", "znl", "sc", "spk", "zb1")}
                if m["hs"] > 1 or m["vs"] > 40: shot(pg, f"{gid}-{tag}")
            except Exception as e: r[tag] = {"err": str(e)[:100]}
            pg.close()
        print(gid, r.get("play", {}).get("fam"), flush=True)
    br.close()
json.dump(res, open(f"{OUT}/res-{A.shard}.json", "w"), ensure_ascii=False)
