#!/usr/bin/env python3
"""صور معاينة مؤقتة لإصلاحات التدقيق التربوي (قبل/بعد). لا تُدمج في main."""
import argparse, functools, http.server, os, re, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap=argparse.ArgumentParser(); ap.add_argument("--out",default="edu"); OUT=ap.parse_args().out
os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
top=tempfile.mkdtemp(); os.symlink(ROOT,os.path.join(top,"zad-store"))
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=top))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{srv.server_port}/zad-store/games/"
LOG=[]
def sub(s,old,new,tag):
    if old not in s: LOG.append("patch-missing "+tag+" "+old); return s
    return s.replace(old,new,1)
def patched(name,before):
    s=open(os.path.join(ROOT,"maint/_before" if before else "games",name),encoding="utf-8").read(); tag=("before " if before else "after ")+name
    if name=="g5.js":
        s=sub(s,"take(L.float.items, lv >= 3 ? 3 : 2)","[L.float.items[L.float.items.length-1]]",tag)
        return sub(s,"const plan = mix([].concat(","const plan = ((x)=>x)([].concat(",tag)
    s=sub(s,"S3(TEN,",'S3(TEN.filter(x=>x[0].includes("«سا")),',tag)
    s=sub(s,"S3(CLS4,",'S3(CLS4.filter(x=>x[0].includes("الطيور")),',tag)
    s=sub(s,"S3(ADP,",'S3(ADP.filter(x=>x[0].includes("الجمل")),',tag)
    s=sub(s,"m(PLN,3)","PLN.slice(0,1)",tag)
    s=sub(s,"m(SQG3,5)","SQG3.slice(1,2)",tag)
    s=sub(s,"st=m(pool,4)","st=pool.slice(0,1)",tag)
    s=sub(s,"e=m(T,6),SY","e=Array(6).fill(T[3]),SY",tag)
    a=s.find("const TGMAIN=["); c=s.find('["camel"',a); d=s.find("]",c); e=s.find("]];",a)
    if min(a,c,d,e)>=0:
        end=s.find('"]',c)+2
        s=s[:a]+"const TGMAIN=["+s[c:end]+s[e+1:]
    else: LOG.append("patch-missing "+tag+" TGMAIN")
    return s
GAMES=[("k6_g4plan",["جهّز حقيبته من الليل","استيقظ مبكرًا","تناول فطوره","وصل قبل الطابور"]),("k6_g3sent",["الشمس","تشرق","في","الصباح"]),("k6_sent",["تشرب","القطة","الحليب"]),("k6_g4decc",[]),("k5_zlab",[]),("k6_g4ten",[]),("k6_g4pop",[]),("k6_g3main",[]),("k6_g4adp",[]),("k6_g4cls",[])]
with sync_playwright() as p:
    br=p.chromium.launch(args=["--no-sandbox"])
    for before in (True,False):
        tag="before" if before else "after"
        for gid,taps in GAMES:
            c=br.new_context(viewport={"width":390,"height":844},service_workers="block",device_scale_factor=2)
            c.route("**/*supabase.co/**",lambda r:r.abort())
            def serve(route):
                n=route.request.url.split("?")[0].rsplit("/",1)[1]
                route.fulfill(body=patched(n,before),content_type="application/javascript; charset=utf-8")
            c.route(re.compile(r".*/games/(games|g5)\.js(\?.*)?$"),serve)
            pg=c.new_page(); errs=[]
            pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
            try:
                pg.goto(f"{base}#g={gid}"); pg.wait_for_timeout(2500)
                st=pg.get_by_text("ابدأ",exact=True)
                if st.count(): st.first.click(); pg.wait_for_timeout(3000)
                if gid=="k5_zlab":
                    b=pg.locator("button:visible",has_text="يطفو")
                    if b.count(): b.first.click(); pg.wait_for_timeout(2500)
                for w in taps:
                    sel=f".sn-bank .sn-w:text-is('{w}')" if gid=="k6_sent" else f".g2pool .tg-opt[aria-label='{w}']"
                    if pg.locator(sel).count()==0: LOG.append(f"{tag} {gid}: no button {w}"); break
                    pg.locator(sel).first.click(timeout=4000); pg.wait_for_timeout(350)
                pg.wait_for_timeout(500)
                pg.screenshot(path=f"{OUT}/{gid}-{tag}.jpg",type="jpeg",quality=80)
                if gid=="k6_sent": LOG.append(f"{tag} k6_sent ok-class={pg.locator('.sn-ans.ok').count()}")
                if gid=="k6_g3sent" or gid=="k6_g4plan": LOG.append(f"{tag} {gid} filled={pg.locator('.g2slot.on').count()}")
                if gid=="k6_g4decc": LOG.append(f"{tag} decc options={pg.locator('#stage .tg-opt:visible, #stage .tg-ch > button:visible').count()}")
                t=pg.locator("#stage").inner_text()
                LOG.append(f"{tag} {gid} text: "+" | ".join(x for x in t.split(chr(10)) if x.strip())[:300])
            except Exception as ex: LOG.append(f"{tag} {gid}: {str(ex)[:200]}")
            if errs: LOG.append(f"{tag} {gid} pageerror {errs[:2]}")
            c.close()
    br.close()
open(os.path.join(OUT,"log.txt"),"w",encoding="utf-8").write("\n".join(LOG))
print("\n".join(LOG))
