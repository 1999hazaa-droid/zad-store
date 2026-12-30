#!/usr/bin/env python3
"""المهمة الثامنة: صورة التجربة المعتمدة على شاشة الطالب (غرفة حقيقية، 8 مقاسات)، ثم البلاغ."""
import json, os, time, traceback
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve
IID = "7090e0fe6f8570eadbbc79b2620f47c0"
API = "https://zcnwzpevehudhnsuljdy.supabase.co/functions/v1/zc-img"
out = "z8-shots"; os.makedirs(out, exist_ok=True); url = serve(); R = []
def rec(k, v): R.append(f"{k}: {v}"); print(f"{k}: {v}", flush=True)
with sync_playwright() as p:
    br = p.chromium.launch()
    host = br.new_context(viewport={"width": 390, "height": 844}, locale="ar").new_page()
    try:
        rec("الرابط العام للصورة المعتمدة", host.request.get(f"{API}?id={IID}").status)
        host.goto(url + "live/host.html"); host.wait_for_selector("#qq", timeout=30000)
        code = "my_" + IID
        r = host.evaluate("""async (c) => { const sb = await window.athrLoadSupabase();
          const q = [{q:'ماذا في الصورة؟', img:c, choices:[{t:'بطاقة', i:c},{t:'قطة'}], answer:0, why:'', sec:''}];
          const r = await sb.rpc('zc_open_create', {p_title:'تجربة Z8 طالب', p_questions:q, p_level:null, p_count:1, p_seconds:0});
          return r.error ? {error:r.error.message} : r.data; }""", code)
        if not r.get("token"): raise Exception("تعذر إنشاء الغرفة " + json.dumps(r, ensure_ascii=False))
        host.evaluate("(t) => { localStorage.setItem('zc-own', JSON.stringify({token:t, at:Date.now()})); sessionStorage.setItem('zc-own-tab','1'); }", r["token"])
        host.reload(); host.wait_for_selector(".bigcode", timeout=30000); room = host.inner_text(".bigcode").strip()
        kids = []
        for n, (w, h) in enumerate(SIZES, 1):
            pg = br.new_context(viewport={"width": w, "height": h}, locale="ar").new_page()
            pg.goto(url + "live/?code=" + room); pg.click("#go"); pg.fill("#nm", f"تجربة {n}"); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة", timeout=30000)
            kids.append((w, h, pg))
        host.wait_for_selector("text=8 في الغرفة", timeout=30000); host.click("[data-a=start]")
        for w, h, pg in kids:
            try:
                pg.wait_for_function("(() => { const a=[...document.querySelectorAll('.vis img, .opt img')]; return a.length===2 && a.every(i=>i.complete && i.naturalWidth>0) })()", timeout=40000)
                d = pg.evaluate("[...document.querySelectorAll('.vis img, .opt img')].map(i=>{const r=i.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)+' من '+i.naturalWidth+'x'+i.naturalHeight})")
                sc = pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth+1")
                rec(f"طالب {w}x{h}", f"ظهرت صورة السؤال {d[0]} وصورة الاختيار {d[1]}{' · تمرير أفقي' if sc else ''}")
            except Exception as e:
                rec(f"طالب {w}x{h}", "لم تظهر " + str(e).split("\n")[0])
            pg.screenshot(path=f"{out}/k-{w}x{h}.png", full_page=True)
        host.screenshot(path=f"{out}/k-host.png", full_page=True)
        kids[1][2].click("[data-rep]"); kids[1][2].wait_for_timeout(4000)
        rec("بعد بلاغ طالب واحد: الرابط العام", host.request.get(f"{API}?id={IID}&t={time.time()}").status)
        w, h, pg = kids[0]; pg.reload(); pg.wait_for_timeout(6000); pg.screenshot(path=f"{out}/k-after-report.png", full_page=True)
        host.click("[data-a=end]"); host.click("[data-a=end]"); host.wait_for_timeout(2000); rec("إنهاء الغرفة", "تم")
    except Exception as e:
        traceback.print_exc(); rec("توقف", str(e).split("\n")[0]); host.screenshot(path=f"{out}/k-fail.png", full_page=True)
    br.close()
open(out + "/student.txt", "w").write("\n".join(R))
