#!/usr/bin/env python3
"""نموذج احتفال الإجابة (live/zfx.js) على 8 مقاسات ببيانات وهمية: لا أثر دون الرابط، ولا مؤثرات قبل وصول النتيجة،
ولا طلبات خادم إضافية، والكتم يعمل. لا يسمع الصوت: يتحقق فقط من طلب تشغيله.
  python3 maint/zfx_test.py [--out zfx-shots]"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route, switch_off
# لا نستورد live_test: استيراده يشغّل اختباره هو
Q = {"t": "mc", "q": "ما لون الموزة؟", "img": "1f34c", "choices": [{"t": "أخضر", "i": "rd_circle_green"}, {"t": "أصفر", "i": "rd_circle_yellow"}, {"t": "أحمر", "i": "rd_circle_red"}]}
ME = {"w1": 0, "w2": 0, "num": 1, "avatar": 0, "score": 990}
CHECK = """() => { const vw = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push('تمرير أفقي');
  for (const e of document.querySelectorAll('#app button,#app span,#app .q,#app .step,#app li,#app .bigcode,#app select,#app img')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) out.push('خارج الشاشة ' + e.className);
    if (e.matches('button,select,input:not([type=radio]):not([type=checkbox])') && e.closest('.zds-form,.zds-home,.zds-detail,.zds-play') && r.height < 43.5) out.push('زر صغير ' + (e.textContent || e.id || e.tagName).slice(0, 20) + ' ' + Math.round(r.height));
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2) out.push('نص مقصوص ' + e.textContent);
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth) out.push('صورة مفقودة ' + e.src); }
  return [...new Set(out)]; }"""

def st(status, **kw):
    d = {"teams": 0, "approved": True, "cur": 0, "total": 10, "me": ME, "status": status, "question": Q, "my_choice": None, "seconds": 20, "left_ms": 15000}
    d.update(kw); return d

FAKE = """window.S=%s;window.CALLS=[];const res=d=>Promise.resolve({data:d,error:null});
const sb={rpc:(n,a)=>{CALLS.push(n);if(n==='zc_answer'){S=Object.assign({},S,{my_choice:a.p_choice});return res({ok:true});}return res(JSON.parse(JSON.stringify(S)));},
channel:()=>({on(t,f,cb){window.ping=cb;return this},subscribe(){return this}}),removeChannel(){}};
window.supabase={createClient:()=>sb};""" % json.dumps(st("question"))
SPY = """window.PLAYS=[];window.OSC=0;
const f=window.fetch;window.fetch=(u,o)=>{if(String(u).includes('/wiam/')){PLAYS.push(String(u));return Promise.resolve(new Response(new ArrayBuffer(8)))}return f(u,o)};
const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){OSC++;return o.call(this)};
sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}));"""
SEEN = "() => ({pop:!!document.querySelector('.zfx-pop,.zfx-card'),cheer:!!document.querySelector('.zfx-wrap img.owl'),hit:!!document.querySelector('.opt.zfx-hit'),mute:!!document.querySelector('.zfx-set'),osc:OSC,hala:PLAYS.filter(s=>s.includes('/wiam/')).length,h2:(document.querySelector('#app h2')||{}).textContent||'',calls:[...new Set(CALLS)].sort()})"


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="zfx-shots"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        for w, h in SIZES:
            def open_(q, off=False):
                cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page()
                pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
                pg.route("**/*", route); cx.add_init_script(SPY)
                pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE))
                if off: switch_off(pg, "zfx.js", "LIVE")
                pg.goto(url + "live/" + q); pg.wait_for_timeout(900); pg.mouse.click(2, 2); return cx, pg
            def go(pg, s, wait=600):
                pg.evaluate("s=>{window.S=s;window.ping()}", s); pg.wait_for_timeout(wait)
            def need(cond, msg):
                if not cond: bad.append(f"{w}x{h}: {msg}")
            def shot(pg, n): pg.screenshot(path=f"{a.out}/{n}-{w}x{h}.png")
            calls = {}
            for flag in ("0", "1"):
                for ok in (True, False):
                    tag = ("after" if flag == "1" else "before") + ("-right" if ok else "-wrong")
                    cx, pg = open_("", off=flag == "0")
                    pg.click(f".opt[data-k='{1 if ok else 0}']"); pg.wait_for_timeout(500)
                    x = pg.evaluate(SEEN); need(not x["pop"] and not x["hala"] and not x["hit"] and not x["osc"], f"{tag}: مؤثرات قبل النتيجة {x}")
                    rev = st("reveal", my_choice=1 if ok else 0, answer=1, points=990 if ok else 0, rank=1, why="الموزة صفراء.")
                    go(pg, rev, 650); shot(pg, tag)
                    pg.wait_for_timeout(700); x = pg.evaluate(SEEN)
                    if flag == "0": need(not (x["pop"] or x["hit"] or x["mute"] or x["osc"] or x["hala"]), f"{tag}: ظهر أثر دون الرابط {x}")
                    elif ok: need(not x["pop"] and x["cheer"] and x["hit"] and x["mute"] and x["osc"] >= 4 and x["hala"] >= 1, f"{tag}: الاحتفال ناقص {x}")
                    else: need(not x["pop"] and not x["hit"] and x["osc"] >= 2 and any(k in x["h2"] for k in ("لا بأس", "تتعلم", "اقتربت")), f"{tag}: تفاعل الخطأ {x}")
                    pg.wait_for_timeout(2000); shot(pg, tag + "-settled")
                    go(pg, dict(rev, me=dict(ME, score=1500)))
                    y = pg.evaluate(SEEN); need(y["hala"] == x["hala"] and y["osc"] == x["osc"] and y["h2"] == x["h2"], f"{tag}: تكرر مع إعادة الرسم {y}")
                    problems = pg.evaluate(CHECK) + pg.errs; need(not problems, f"{tag}: {problems}")
                    n = pg.evaluate("OSC"); go(pg, st("question", cur=1))
                    if flag == "1": need(pg.evaluate("OSC") == n + 2, f"{tag}: صوت بدء السؤال")
                    need(not pg.evaluate(SEEN)["cheer"], f"{tag}: بقي الاحتفال في السؤال التالي")
                    calls[(flag, ok)] = pg.evaluate(SEEN)["calls"]
                    cx.close()
            need(calls[("0", True)] == calls[("1", True)], f"طلبات الخادم اختلفت {calls}")
            rev = st("reveal", my_choice=1, answer=1, points=990)
            # إعدادات: كتم + إيقاف الحركات، وتبقى بعد التحديث
            cx, pg = open_("")
            pg.click(".zfx-set"); shot(pg, "settings"); pg.click("[data-z=s]"); pg.click("[data-z=v]")
            need(not pg.evaluate(CHECK), "لوحة الإعدادات")
            before = pg.evaluate(SEEN)["osc"]; go(pg, rev, 1500); x = pg.evaluate(SEEN)
            need(not x["cheer"] and not x["hit"] and x["osc"] == before and not x["hala"], f"الكتم أو إيقاف الحركات لا يعمل {x}")
            pg.reload(); pg.wait_for_timeout(900); need(pg.inner_text(".zfx-set") == "🔇", "الكتم لم يبق بعد التحديث")
            cx.close()
            # انتهاء الوقت، ونهاية المسابقة، وعدم التكرار بعد تحديث الصفحة
            cx, pg = open_("")
            go(pg, st("reveal", answer=1, points=0), 800); x = pg.evaluate(SEEN); shot(pg, "after-timeup")
            need(x["h2"] == "انتهى الوقت" and not x["pop"] and x["osc"] >= 3, f"انتهاء الوقت {x}")
            end = st("ended", rank=1, top=[ME], cur=9)
            go(pg, end, 700); x = pg.evaluate(SEEN); shot(pg, "after-ended"); need(x["cheer"] and not x["pop"], f"نهاية المسابقة {x}")
            pg.add_init_script("window.__r=1")
            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE + "window.S=%s;" % json.dumps(end)))
            pg.reload(); pg.wait_for_timeout(1200); x = pg.evaluate(SEEN); need(not x["osc"], f"تكرر الاحتفال بعد التحديث {x}")
            cx.close()
            # طالبان معًا: كلٌّ يرى تفاعله فقط
            c1, p1 = open_(""); c2, p2 = open_("")
            go(p1, rev, 700); go(p2, st("reveal", my_choice=0, answer=1, points=0), 700)
            need(p1.evaluate(SEEN)["cheer"] and not p2.evaluate(SEEN)["cheer"], "تفاعل طالب ظهر عند الآخر")
            c1.close(); c2.close()
            # سلسلة الإجابات: تظهر من ٢، وتصفر عند الخطأ وعند فوات سؤال، ولا تغيّر النقاط
            cx, pg = open_("")
            for cur, mine, want in ((0, 1, ""), (1, 1, "إجابتان"), (2, 1, "٣ إجابات"), (3, 0, ""), (4, 1, ""), (5, 1, "إجابتان"), (7, 1, "")):
                go(pg, st("question", cur=cur), 200)
                go(pg, st("reveal", cur=cur, my_choice=mine, answer=1, points=990), 500)
                got = pg.evaluate("(document.querySelector('.zfx-streak')||{}).textContent||''")
                need(want in got if want else not got, f"السلسلة عند السؤال {cur}: «{got}»")
                need("990" in pg.inner_text("#app"), "تغيّرت النقاط")
                if cur == 2: pg.wait_for_timeout(900); shot(pg, "after-streak"); pg.wait_for_timeout(1000); z = pg.evaluate(CHECK) + pg.errs; need(not z, f"شاشة السلسلة {z}")
            cx.close()
            cx, pg = open_("?zfx=demo")
            pg.click(".opt[data-k='1']"); pg.wait_for_timeout(1500); x = pg.evaluate(SEEN)
            need(x["cheer"] and not x["pop"] and x["hala"] >= 1 and not x["calls"], f"التجربة {x}")
            pg.click("#nx"); pg.click(".opt[data-k='0']"); pg.wait_for_timeout(400)
            z = (pg.evaluate(SEEN)["pop"], pg.errs, pg.evaluate(CHECK)); need(not any(z), f"تجربة الخطأ {z}")
            cx.close()
        b.close()
    print("\n".join(bad) or "zfx: الكل ناجح على 8 مقاسات"); sys.exit(1 if bad else 0)


main()
