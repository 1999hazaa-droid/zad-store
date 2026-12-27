#!/usr/bin/env python3
"""اختبار معيار زاد على 8 مقاسات: python3 maint/ds_test.py [--out ds-shots]
يفحص مرحلة «تحدي زاد» ١ (قبل وبعد) بخادم وهمي، ثم كل صفحة جديدة تربط css/zad-ds.css. لا يرسل شيئًا."""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, ROOT, serve, route
import ds_check

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="ds-shots")
out = ap.parse_args().out; os.makedirs(out, exist_ok=True)
src = open(os.path.join(ROOT, "maint/live_test.py"), encoding="utf-8").read()
ns = {"__name__": "live_test_part"}; exec(src[:src.index("def mock(")], ns)
FAKE, CHECK = ns["FAKE"], ns["CHECK"]
SMALL = "()=>[...document.querySelectorAll('button,a.zds-btn,a.btn,select,input')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height<43.5}).map(e=>(e.textContent||e.tagName).slice(0,20)+' '+Math.round(e.getBoundingClientRect().height))"
base = serve()
L = [("g1","العلوم","1f98b","الكائنات الحية"),("g1","الرياضيات","1f34e","جمع وطرح"),("g2","اللغة العربية","1f4d6","كلمات وجمل"),("g3","العلوم","1f333","النبات"),("a5","القيم والمهارات الحياتية","1f388","أخلاقي وسلامتي"),("a4","الرياضيات","2b50","أعد وأطابق"),("a3","العلوم","1f431","أصدقائي الحيوانات"),("a2","اللغة العربية","1f34c","ألوان وأشكال"),("a6","الرياضيات","1f34a","أجمع حتى ١٠"),("a1","القيم والمهارات الحياتية","1f3e0","بيتي"),("g4","اللغة العربية","270f","قراءة وفهم"),("a5","العلوم","1f319","الليل والنهار")]
G = [{"slug": "s%d" % i, "title": t, "descr": "أسئلة قصيرة ومصورة للأطفال", "level": l, "subject": s, "cover": c, "n": 25} for i,(l,s,c,t) in enumerate(L)]
bad = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in SIZES:
        for ds in (0, 1):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
            fake = FAKE % "{}" + "const O=sb.rpc;sb.rpc=(n,a)=>n==='zc_games_list'?Promise.resolve({data:%s,error:null}):O(n,a);window.supabase={createClient:()=>sb};" % json.dumps(G)
            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=fake))
            pg.goto(base + "live/?ds=%d" % ds); pg.wait_for_selector(".game"); pg.wait_for_timeout(700)
            tag = "after" if ds else "before"
            def chk(n):
                if not ds: return
                for e in pg.evaluate(CHECK) + errs: bad.append(f"{n} {w}x{h}: {e}")
                small = pg.evaluate(SMALL)
                if small: bad.append(f"{n} {w}x{h}: small {small}")
            chk("home")
            pg.screenshot(path=f"{out}/{tag}-home-{w}x{h}.png")
            vis = pg.evaluate("()=>[...document.querySelectorAll('.game .btn')].filter(e=>e.getBoundingClientRect().bottom<=innerHeight).length")
            tall = pg.evaluate("document.documentElement.scrollHeight")
            print(tag, f"{w}x{h}", "games fully visible:", vis, "page height:", tall)
            if ds:
                count = lambda: pg.locator(".game").count()
                ages = sum(g["level"][0]=="a" for g in G)
                if count() != ages: bad.append("default count %d" % count())
                pg.select_option("#llv", "g:g1"); assert count() == 2, "g1 %d" % count()
                pg.select_option("#lsub", "الرياضيات"); assert count() == 1
                pg.select_option("#lsub", ""); pg.fill("#lq", "اخلاقى"); assert count() == 1; pg.fill("#lq", "")
                pg.select_option("#llv", "a:")
            pg.locator(".game .btn").first.click()
            pg.wait_for_selector("#gstart"); pg.wait_for_timeout(600); chk("detail")
            pg.screenshot(path=f"{out}/{tag}-detail-{w}x{h}.png")
            if ds:
                pg.click("#gstart"); pg.wait_for_url("**/host.html")
                pg.goto(base + "live/"); pg.wait_for_selector("#join"); pg.click("#join"); pg.wait_for_selector("#code")
                for e in pg.evaluate(CHECK) + errs: bad.append(f"join {w}x{h}: {e}")
                pg.screenshot(path=f"{out}/{tag}-join-{w}x{h}.png")
            cx.close()
    # الصفحات الجديدة المبنية على المعيار
    old = ds_check.legacy()
    for d, _, fs in os.walk(ROOT):
        for f in fs:
            p_ = os.path.join(d, f); r = os.path.relpath(p_, ROOT).replace(os.sep, "/")
            if not f.endswith(".html") or r in old or r.startswith(("maint/", "src/", "tools/")) or "zad-ds" not in open(p_, encoding="utf-8", errors="ignore").read(): continue
            for w, h in SIZES:
                cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
                pg.goto(base + r); pg.wait_for_timeout(1200)
                for e in pg.evaluate(CHECK.replace("#app ", "")) + pg.evaluate(SMALL) + errs: bad.append(f"{r} {w}x{h}: {e}")
                pg.screenshot(path=f"{out}/{r.replace('/', '_')}-{w}x{h}.png", full_page=True); cx.close()
    b.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
