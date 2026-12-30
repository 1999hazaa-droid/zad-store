#!/usr/bin/env python3
"""تحقق إصلاحات صور المسابقات (خادم وهمي). --tag before|after"""
import argparse, json, os, re, sys, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
from layout_test import SIZES, serve, route
def grab(path, name): return re.search(name + r' = """(.*?)"""', open(path, encoding="utf-8").read(), re.S).group(1)
FAKE = grab("maint/mine_test.py", "FAKE"); HFAKE = grab("maint/live_test.py", "FAKE"); CHECK = grab("maint/live_test.py", "CHECK")
ap = argparse.ArgumentParser(); ap.add_argument("--tag", default="after"); a = ap.parse_args()
out = "z8-shots"; os.makedirs(out, exist_ok=True); T = a.tag; R = []; bad = []
def rec(k, v, ok=True):
    R.append(f"{k}: {v}" + ("" if ok else "  ✗")); print(R[-1], flush=True)
    if not ok and T == "after": bad.append(k)
H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
def pic():
    im = Image.new("RGB", (1024, 768), "#BFE3FF"); d = ImageDraw.Draw(im)
    d.rectangle((0, 520, 1024, 768), fill="#7BC67E"); d.ellipse((760, 60, 930, 230), fill="#FFC700")
    d.rectangle((250, 330, 560, 560), fill="#E5705A"); d.polygon([(220, 340), (405, 180), (590, 340)], fill="#4B1E91"); d.rectangle((370, 440, 450, 560), fill="#7A4A2A")
    d.rectangle((690, 420, 730, 560), fill="#7A4A2A"); d.ellipse((620, 270, 800, 450), fill="#2F8F4E")
    o = io.BytesIO(); im.save(o, "JPEG", quality=85); return o.getvalue()
PIC = pic(); CFG = "window.ATHR_SUPABASE_URL='https://x.invalid';window.ATHR_SUPABASE_PUBLISHABLE_KEY='x';"
url = serve()
with sync_playwright() as p:
    br = p.chromium.launch()
    q = {"t": "mc", "q": "ماذا في الصورة؟", "img": "my_" + "a" * 32, "choices": [{"i": "my_" + "d" * 32}, {"t": "قطة"}, {"t": "سيارة"}, {"t": "بيت"}]}
    draw = {"t": "mc", "q": "ما لون الموزة؟", "img": "1f34c", "choices": [{"t": "أصفر", "i": "rd_circle_yellow"}, {"t": "أحمر", "i": "rd_circle_red"}]}
    base = {"teams": 0, "approved": True, "cur": 0, "total": 1, "me": {"w1": 0, "w2": 0, "num": 1, "avatar": 0, "score": 0, "nick": "تجربة"}, "status": "question", "my_choice": None, "seconds": 0}
    for w, h in SIZES:
        for kind, qq in (("photo", q), ("gone", q), ("drawing", draw)):
            cx = br.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
            body = None if kind == "gone" else PIC
            serve_img = (lambda b: (lambda r: r.fulfill(status=200 if b else 404, headers=H, content_type="image/jpeg", body=b or b"")))(body)
            pg.route("**/functions/v1/zc-img*", serve_img)
            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=CFG))
            fake = HFAKE % json.dumps(dict(base, question=qq)) + "window.supabase={createClient:()=>sb};"
            pg.route("**/js/vendor/supabase.js", (lambda f: (lambda r: r.fulfill(content_type="application/javascript", body=f)))(fake))
            cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
            pg.goto(url + "live/"); pg.wait_for_selector(".opt", timeout=20000); pg.wait_for_timeout(1500)
            d = pg.evaluate("""(()=>{const s=i=>{if(!i||i.hidden)return 'مخفية';const r=i.getBoundingClientRect();const k=Math.min(r.width/(i.naturalWidth||1),r.height/(i.naturalHeight||1));return i.naturalWidth?Math.round(i.naturalWidth*k)+'x'+Math.round(i.naturalHeight*k):'مكسورة'};
              const o=[...document.querySelectorAll('.opt')];return {q:s(document.querySelector('.vis img')),c:s(document.querySelector('.opt img')),below:Math.max(0,Math.round(Math.max(...o.map(x=>x.getBoundingClientRect().bottom))-innerHeight)),empty:o.filter(x=>!x.innerText.trim()&&![...x.querySelectorAll('img')].some(i=>!i.hidden&&i.naturalWidth)).length}})()""")
            probs = [x for x in pg.evaluate(CHECK) if not (kind == "gone" and x.startswith("صورة مفقودة"))] + errs
            ok = not probs and d["empty"] == 0 and (kind != "gone" or d["q"] == "مخفية")
            rec(f"{kind} {w}x{h}", f"السؤال {d['q']} · الاختيار {d['c']} · تحت الشاشة {d['below']}{' · ' + str(probs) if probs else ''}", ok)
            pg.screenshot(path=f"{out}/{T}-{kind}-{w}x{h}.png"); cx.close()
    # الرفع
    cx = br.new_context(viewport={"width": 390, "height": 844}, locale="ar"); pg = cx.new_page(); errs = []; calls = []; mode = {"v": "ok"}
    def img(r):
        if r.request.method == "OPTIONS": return r.fulfill(status=200, headers=H)
        if r.request.method == "GET": return r.fulfill(status=404, headers=H, body="")
        act = json.loads(r.request.post_data or "{}").get("action"); calls.append(act); m = mode["v"]
        if m == "offline": return r.abort()
        if act == "upload":
            if m == "500": return r.fulfill(status=500, headers=H, content_type="application/json", body='{"error":"server"}')
            if m == "hang": mode["held"] = r; return
            res = {"code": "my_" + "b" * 32}
        else: res = {"status": "pending", "data": None}
        r.fulfill(status=200, headers=H, content_type="application/json", body=json.dumps(res))
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route); pg.route("**/functions/v1/zc-img*", img)
    pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE + CFG))
    def preview():
        pg.set_input_files("#up", files=[{"name": "a.jpg", "mimeType": "image/jpeg", "buffer": PIC}]); pg.wait_for_selector("#pv")
    pg.goto(url + "live/host.html?zm=1"); pg.click("#new"); pg.fill("#ti", "تجربة"); pg.fill("#qq", "ماذا في الصورة؟"); pg.fill("[data-c='0']", "بيت"); pg.fill("[data-c='1']", "قطة"); pg.click("[data-pic=q]"); pg.wait_for_selector("#up", state="attached")
    preview(); mode["v"] = "500"; pg.click("#ok"); pg.wait_for_function("document.querySelector('#e').textContent && !document.querySelector('#ok').disabled")
    m = pg.inner_text("#e"); rec("رسالة خطأ الخادم", m, "غير مقبولة" not in m)
    mode["v"] = "hang"; pg.click("#ok"); pg.wait_for_timeout(33000); m = pg.inner_text("#e")
    rec("رفع بلا رد 33 ثانية", m + (" · الزر متاح" if pg.is_enabled("#ok") else " · الزر معطل"), pg.is_enabled("#ok"))
    pg.screenshot(path=f"{out}/{T}-timeout.png")
    mode.pop("held", None)
    if pg.is_enabled("#ok"): pg.click("#ok")
    pg.wait_for_timeout(800); held = mode.get("held")
    pg.click("#no"); pg.wait_for_selector("#qq")
    if held:
        try: held.fulfill(status=200, headers=H, content_type="application/json", body=json.dumps({"code": "my_" + "c" * 32}))
        except Exception as e: print(e)
    pg.wait_for_timeout(1500); n = pg.locator("[data-my]").count(); rec("إلغاء أثناء الرفع", "لم تُرفق" if not n else "أُرفقت رغم الإلغاء", not n)
    mode["v"] = "ok"; pg.click("[data-pic=q]"); preview(); pg.click("#ok"); pg.wait_for_selector("[data-my]"); rec("رفع عادي", "نجح"); pg.wait_for_timeout(2500)
    mode["v"] = "offline"; pg.reload(); pg.wait_for_selector("#new"); pg.click(".set [data-edit]"); pg.wait_for_timeout(1500)
    calls.clear(); mode["v"] = "ok"; pg.evaluate("window.dispatchEvent(new Event('online'))"); pg.wait_for_timeout(2000)
    rec("الصورة المصغرة بعد رجوع الاتصال", f"طلبات الجلب={calls.count('mine')}", calls.count("mine") > 0)
    pg.click("#save"); pg.wait_for_selector("text=جاهزة للتشغيل"); pg.click("#back"); pg.click(".set [data-run]"); pg.wait_for_selector("text=صور لم تُعتمد", timeout=15000)
    color = pg.evaluate("(()=>{const e=document.querySelector('#e');return getComputedStyle(e).color})()")
    pg.locator("#e").scroll_into_view_if_needed(); pg.screenshot(path=f"{out}/{T}-warn.png"); rec("لون تنبيه المضيف", color, color == "rgb(179, 38, 30)")
    rec("أخطاء JavaScript", errs or "لا شيء", not errs); cx.close(); br.close()
open(f"{out}/{T}.txt", "w").write("\n".join(R)); sys.exit(1 if bad else 0)
