#!/usr/bin/env python3
"""اختبار «فصلي مع زاد» على 8 مقاسات (طولي وعرضي): python3 maint/class_test.py [--out class-shots]
يفشل عند: خطأ JS، ملف مفقود، تمرير، أثاث أو بومة تحجب السبورة، سبورة صغيرة، زر أصغر من 44px، أو عنصر خارج الشاشة.
يقيس أيضًا حجم التحميل وزمن بناء المشهد وعدد العناصر. لا يرسل شيئًا خارج الخادم المحلي."""
import argparse, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="class-shots")
out = ap.parse_args().out; os.makedirs(out, exist_ok=True)
JS = """()=>{const r=e=>e.getBoundingClientRect(),b=r(document.getElementById('board')),out=[];
 for(const e of document.querySelectorAll('.obj')){const q=r(e);
  if(q.width&&q.left<b.right-2&&q.right>b.left+2&&q.top<b.bottom-2&&q.bottom>b.top+2)out.push('يحجب السبورة: '+e.className)}
 if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)out.push('تمرير');
 for(const e of document.querySelectorAll('#board,#flag,.frame.map,#view,.cl-home,#openboard')){const q=r(e);
  if(q.left<-1||q.right>innerWidth+1||q.top<-1||q.bottom>innerHeight+1)out.push('خارج الشاشة: '+(e.id||e.className))}
 const seen=e=>{const q=r(e);return Math.min(q.right,innerWidth)-Math.max(q.left,0)>8&&q.height>8};
 if([...document.querySelectorAll('.win')].filter(seen).length<1)out.push('لا نافذة ظاهرة');
 if(![...document.querySelectorAll('.tdesk,.teacher .top')].some(seen))out.push('مكتب المعلم غير ظاهر');
 for(const e of document.querySelectorAll('#view,.cl-home,#openboard'))if(r(e).height<43.5)out.push('زر صغير');
 return {out,board:[Math.round(100*b.width/innerWidth),Math.round(100*b.height/(innerHeight-56))]}}"""
bad, base = [], serve()
with sync_playwright() as p:
    for engine in ("chromium", "webkit"):
        try: br = p.chromium.launch(executable_path="/tmp/chromium",args=["--no-sandbox","--no-zygote","--in-process-gpu"])
        except Exception as e: print("تعذّر تشغيل", engine, str(e)[:80]); bad.append(engine + " لم يعمل"); continue
        for w, h in SIZES:
            for view in ("front", "side"):
                cx = br.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                pg.on("response", lambda r: errs.append("404 " + r.url) if r.status >= 400 else None)
                pg.route("**/*", route)
                pg.goto(base + "class/" + ("?view=side" if view == "side" else ""), wait_until="load"); pg.wait_for_timeout(700)
                res = pg.evaluate(JS)
                found = errs + (res["out"] if view == "front" else [])
                if view == "front" and res["board"][0] < (80 if h > w else 40): found.append("سبورة صغيرة %s" % res["board"])
                bad += [f"{engine} {view} {w}x{h}: {x}" for x in found]
                stat = pg.evaluate("()=>{const l=performance.getEntriesByType('resource');let n=0;for(const x of l)n+=x.encodedBodySize||0;return [Math.round(n/1024),document.getElementsByTagName('*').length,Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)]}")
                print(engine, view, f"{w}x{h}", "board %w,h:", res["board"], "KB/elements/load-ms:", stat)
                pg.screenshot(path=f"{out}/{engine}-{view}-{w}x{h}.png"); cx.close()
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
