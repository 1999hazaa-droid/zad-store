#!/usr/bin/env python3
"""المهمة الثامنة: اختبار صور أسئلة «تحدي زاد» (اختبار فقط، لا يعدّل الموقع).
  --mock  خادم وهمي: أنواع الملفات، المعاينة، الفشل وإعادة المحاولة، مسار المدير، 8 مقاسات
  --real  الخادم الحقيقي: مسابقة «تجربة» بصور مرسومة، صلاحيات التخزين، وشاشة طالب"""
import argparse, base64, io, json, os, re, sys, time, traceback
from playwright.sync_api import sync_playwright
from PIL import Image
from layout_test import SIZES, serve, route

def grab(path, name):
    return re.search(name + r' = """(.*?)"""', open(path, encoding="utf-8").read(), re.S).group(1).encode().decode("unicode_escape", "ignore") if False else \
        re.search(name + r' = """(.*?)"""', open(path, encoding="utf-8").read(), re.S).group(1)
FAKE = grab("maint/mine_test.py", "FAKE"); HFAKE = grab("maint/live_test.py", "FAKE"); CHECK = grab("maint/live_test.py", "CHECK")
R = []
def rec(k, v): R.append(f"{k}: {v}"); print(f"{k}: {v}", flush=True)
H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}

def card(br, text, w=800, h=600):
    pg = br.new_page(viewport={"width": w, "height": h})
    pg.set_content(f"<body style='margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#FFF6D6;font:900 64px sans-serif;color:#4B1E91;text-align:center' dir='rtl'>{text}</body>")
    b = pg.screenshot(); pg.close(); return b

def enc(png, fmt, size=None, **kw):
    im = Image.open(io.BytesIO(png)).convert("RGB")
    if size: im = im.resize(size)
    o = io.BytesIO(); im.save(o, fmt, **kw); return o.getvalue()

def open_picker(pg, url, title):
    pg.goto(url + "live/host.html?zm=1"); pg.click("#new", timeout=30000); pg.fill("#ti", title)
    pg.fill("#qq", "ماذا في الصورة؟"); pg.fill("[data-c='0']", "بطاقة"); pg.fill("[data-c='1']", "قطة")
    pg.click("[data-pic=q]"); pg.wait_for_selector("#up", state="attached")

def outcome(pg):
    pg.wait_for_function("document.querySelector('#pv') || (document.querySelector('#e') && document.querySelector('#e').textContent)", timeout=30000)
    if pg.locator("#pv").count():
        return "معاينة ظهرت"
    return "رُفض: " + pg.inner_text("#e")

def mock(br, url, out):
    png = card(br, "تجربة")
    svg = b"<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><script>window.x=1</script><rect width='200' height='200' fill='red'/></svg>"
    big = enc(png, "JPEG", (6000, 4500), quality=98)
    over = png + b"\0" * (26 * 1024 * 1024)
    files = [("PNG", "a.png", "image/png", png), ("JPEG", "a.jpg", "image/jpeg", enc(png, "JPEG")), ("WEBP", "a.webp", "image/webp", enc(png, "WEBP")),
             ("GIF", "a.gif", "image/gif", enc(png, "GIF")), ("BMP", "a.bmp", "image/bmp", enc(png, "BMP")), ("TIFF", "a.tiff", "image/tiff", enc(png, "TIFF")),
             ("SVG فيه سكربت", "a.svg", "image/svg+xml", svg), ("HEIC تالف", "a.heic", "image/heic", b"\0\0\0\x18ftypheic" + b"\0" * 64),
             (f"JPEG كبير 6000x4500 ({len(big)//1024} ك.ب)", "big.jpg", "image/jpeg", big), ("PNG فوق 25 م.ب", "o.png", "image/png", over),
             ("ملف فارغ", "e.png", "image/png", b""), ("نص باسم صورة", "t.png", "image/png", b"not an image"),
             ("PDF", "a.pdf", "application/pdf", b"%PDF-1.4\n%%EOF"), ("HTML", "a.html", "text/html", b"<script>1</script>"), ("MP4", "a.mp4", "video/mp4", b"\0\0\0\x18ftypmp42")]
    cx = br.new_context(viewport={"width": 390, "height": 844}, locale="ar"); pg = cx.new_page(); errs = []; calls = []
    mode = {"v": "ok"}
    def img(r):
        if r.request.method == "OPTIONS": return r.fulfill(status=200, headers=H)
        if r.request.method == "GET": return r.fulfill(status=404, headers=H, body="")
        a = json.loads(r.request.post_data or "{}").get("action"); calls.append(a)
        m = mode["v"]
        if a == "upload":
            if m == "offline": return r.abort()
            if m == "500": return r.fulfill(status=500, headers=H, content_type="application/json", body='{"error":"server"}')
            if m == "slow_down": return r.fulfill(status=429, headers=H, content_type="application/json", body='{"error":"slow_down"}')
            if m == "hang": mode["held"] = r; return
            res = {"code": "my_" + "b" * 32}
        else:
            if m == "offline": return r.abort()
            res = {"status": "pending", "data": None}
        r.fulfill(status=200, headers=H, content_type="application/json", body=json.dumps(res))
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
    pg.route("**/functions/v1/zc-img*", img)
    pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE + "window.ATHR_SUPABASE_URL='https://x.invalid';window.ATHR_SUPABASE_PUBLISHABLE_KEY='x';"))
    open_picker(pg, url, "تجربة أنواع")
    pg.screenshot(path=f"{out}/m-picker.png", full_page=True)
    for label, name, mime, data in files:
        try:
            pg.set_input_files("#up", files=[{"name": name, "mimeType": mime, "buffer": data}]) if len(data) < 45e6 else None
            res = outcome(pg)
            if "معاينة" in res:
                d = pg.evaluate("(()=>{const i=document.querySelector('#pv');return [i.src.slice(0,23), i.naturalWidth, i.naturalHeight, Math.round((i.src.length-23)*0.75/1024)]})()")
                res += f" (تحولت إلى {d[0].split(':')[1].split(';')[0]} {d[1]}x{d[2]}، {d[3]} ك.ب)"
                pg.click("#again")
            rec("ملف " + label, res)
        except Exception as e:
            rec("ملف " + label, "خطأ اختبار " + str(e).split("\n")[0])
        pg.wait_for_selector("#up", state="attached")
        pg.evaluate("document.querySelector('#e').textContent=''")
    rec("طلبات رفع أثناء المعاينة والإلغاء", calls.count("upload"))
    def preview():
        pg.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}]); pg.wait_for_selector("#pv")
    # الفشل وإعادة المحاولة
    for m in ("offline", "500", "slow_down"):
        preview(); mode["v"] = m; pg.click("#ok"); pg.wait_for_function("document.querySelector('#e').textContent && !document.querySelector('#ok').disabled")
        rec("فشل " + m, pg.inner_text("#e")); pg.screenshot(path=f"{out}/m-fail-{m}.png", full_page=True)
        mode["v"] = "ok"; pg.click("#ok"); pg.wait_for_selector("#qq"); rec("إعادة المحاولة بعد " + m, "نجحت" if pg.locator("[data-my]").count() else "لم تُرفق")
        pg.click("[data-pic=q]"); pg.click("button[data-code='']"); pg.click("[data-pic=q]")
    preview(); mode["v"] = "hang"; pg.click("#ok"); pg.wait_for_timeout(8000)
    rec("رفع بلا رد بعد 8 ثوانٍ", pg.inner_text("#e"))
    pg.click("#no"); pg.wait_for_selector("#qq"); before = pg.locator("[data-my]").count()
    mode["held"].fulfill(status=200, headers=H, content_type="application/json", body=json.dumps({"code": "my_" + "c" * 32})); pg.wait_for_timeout(1500)
    rec("إلغاء أثناء الرفع ثم وصول الرد", f"قبل={before} بعد={pg.locator('[data-my]').count()} (1 يعني أن الصورة أُرفقت رغم الإلغاء)")
    pg.screenshot(path=f"{out}/m-cancel-race.png", full_page=True)
    # صورة مصغرة تعذّر جلبها ثم رجع الاتصال
    mode["v"] = "offline"; calls.clear(); pg.wait_for_timeout(2500); pg.reload(); pg.wait_for_selector("#new"); pg.click(".set [data-edit]"); pg.wait_for_timeout(1500)
    n1 = calls.count("mine"); mode["v"] = "ok"; pg.click("[data-q='0']"); pg.wait_for_timeout(1500)
    rec("جلب صورتي بعد رجوع الاتصال", f"محاولات أثناء الانقطاع={n1}، بعد الرجوع={calls.count('mine') - n1}")
    rec("أخطاء JavaScript (رفع)", errs or "لا شيء"); cx.close()

    # مسار المدير: «أسئلتي»
    cx = br.new_context(viewport={"width": 390, "height": 844}, locale="ar"); pg = cx.new_page(); errs = []
    lobby = {"room": "r", "code": "482915", "status": "lobby", "cur": -1, "total": 1, "players": []}
    fake = (HFAKE % json.dumps(lobby)) + "window.ups=[];sb.storage.from=(b)=>({upload:(n,f)=>{window.ups.push([b,n,f.type,f.size]);return window.failUp?Promise.resolve({error:{message:'net'}}):res({})}});window.athrLoadSupabase=()=>Promise.resolve(sb);"
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
    pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake))
    pg.route("**/storage/v1/**", lambda r: r.fulfill(headers=H, content_type="image/jpeg", body=enc(png, "JPEG")))
    pg.goto(url + "live/host.html"); pg.click("#myq", timeout=30000); pg.click("[data-pic=q]")
    pg.wait_for_selector("#up", state="attached"); pg.screenshot(path=f"{out}/a-picker.png", full_page=True)
    pg.set_input_files("#up", files=[{"name": "t.png", "mimeType": "image/png", "buffer": b"nope"}]); pg.wait_for_selector("text=تعذّر رفع الصورة"); rec("المدير: ملف ليس صورة", "رُفض")
    pg.evaluate("window.failUp=true"); pg.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}]); pg.wait_for_timeout(1500)
    rec("المدير: فشل الرفع", pg.inner_text("#e"))
    pg.evaluate("window.failUp=false"); pg.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}]); pg.wait_for_selector("#qq")
    rec("المدير: إعادة المحاولة (رفع فوري بلا شاشة معاينة)", pg.evaluate("JSON.stringify(window.ups.slice(-1))"))
    pg.screenshot(path=f"{out}/a-uploaded.png", full_page=True); rec("أخطاء JavaScript (المدير)", errs or "لا شيء"); cx.close()

    # عرض الطالب (وهمي) على 8 مقاسات: صورة سؤال وصورة اختيار، ثم صورة غير متاحة
    code = "my_" + "a" * 32; wide = enc(png, "JPEG", (1024, 500)); tall = enc(card(br, "تجربة<br>طولية", 500, 900), "JPEG")
    q = {"t": "mc", "q": "ماذا في الصورة؟", "img": code, "choices": [{"i": "my_" + "d" * 32, "t": "بطاقة"}, {"t": "قطة"}]}
    st = {"teams": 0, "approved": True, "cur": 0, "total": 1, "me": {"w1": 0, "w2": 0, "num": 1, "avatar": 0, "score": 0, "nick": "تجربة"}, "status": "question", "question": q, "my_choice": None, "seconds": 0}
    issues = []
    for w, h in SIZES:
        for kind in ("ok", "tall", "gone"):
            cx = br.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
            body = None if kind == "gone" else (wide if kind == "ok" else tall)
            serve_img = (lambda b: (lambda r: r.fulfill(status=200 if b else 404, headers=H, content_type="image/jpeg", body=b or b"")))(body)
            pg.route("**/functions/v1/zc-img*", serve_img)
            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body="window.ATHR_SUPABASE_URL='https://x.invalid';window.ATHR_SUPABASE_PUBLISHABLE_KEY='x';"))
            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=HFAKE % json.dumps(st) + "window.supabase={createClient:()=>sb};"))
            cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
            pg.goto(url + "live/"); pg.wait_for_selector(".vis img", timeout=20000); pg.wait_for_timeout(1200)
            d = pg.evaluate("(()=>{const i=document.querySelector('.vis img'),r=i.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),i.naturalWidth,i.naturalHeight,getComputedStyle(i).objectFit]})()")
            p = pg.evaluate(CHECK) + errs
            if d[2] and d[4] != "contain" and abs(d[0] / d[1] - d[2] / d[3]) > .05: p.append("الصورة مشوهة النسبة")
            rec(f"طالب {kind} {w}x{h}", f"عرض {d[0]}x{d[1]} من {d[2]}x{d[3]} · {p if p else 'سليم'}")
            pg.screenshot(path=f"{out}/s-{kind}-{w}x{h}.png", full_page=True); cx.close()

def real(br, url, out):
    base = "https://zcnwzpevehudhnsuljdy.supabase.co"; api = base + "/functions/v1/zc-img"
    host = br.new_context(viewport={"width": 390, "height": 844}, locale="ar").new_page()
    kid = br.new_context(viewport={"width": 820, "height": 1180}, locale="ar").new_page()
    for n, pg in (("host", host), ("kid", kid)): pg.on("pageerror", lambda e, n=n: rec("خطأ JS " + n, e))
    ups = []; host.on("request", lambda r: ups.append(r) if "zc-img" in r.url and '"upload"' in (r.post_data or "") else None)
    main = card(br, "تجربة Z8<br>✅ اعتمد هذه الصورة"); second = card(br, "تجربة Z8<br>✖ ارفض هذه (بديلة)")
    qimg = "(Object.values(Object.values(JSON.parse(localStorage.getItem('zc-lib')))[0]).map(s=>s.questions[0].img)[0]||'')"
    def upload(png):
        host.set_input_files("#up", files=[{"name": "t.png", "mimeType": "image/png", "buffer": png}]); host.wait_for_selector("#pv")
    try:
        open_picker(host, url, "تجربة Z8 صور")
        upload(second); host.screenshot(path=f"{out}/r-1-preview.png", full_page=True)
        rec("المعاينة قبل الحفظ", f"ظهرت، وطلبات الرفع حتى الآن={len(ups)}")
        host.click("#ok"); host.wait_for_selector("text=صور بانتظار المراجعة: 1", timeout=30000); host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000)
        old = host.evaluate(qimg); rec("رفع وحفظ", f"نجح ({old[:3]}…)"); host.screenshot(path=f"{out}/r-2-saved.png", full_page=True)
        host.click("[data-pic=q]"); upload(main); host.click("#ok"); host.wait_for_selector("#qq"); host.click("#save"); host.wait_for_selector("text=محفوظ ✓", timeout=30000); host.wait_for_timeout(2500)
        new = host.evaluate(qimg); iid = new[3:]
        host.reload(); host.wait_for_selector("#new"); host.click(".set [data-edit]")
        host.wait_for_function("(()=>{const i=document.querySelector('img[data-my]');return i&&i.src.startsWith('data:image/jpeg')})()", timeout=30000)
        rec("استبدال الصورة وإعادة فتح المسابقة", "الصورة الجديدة محفوظة وظاهرة لصاحبها" if new != old and host.evaluate(qimg) == new else f"فشل {old} {new}")
        host.screenshot(path=f"{out}/r-3-replaced.png", full_page=True); rec("MAIN_ID", iid); rec("OLD_ID", old[3:])
        rq = host.context.request; key = host.evaluate("localStorage.getItem('zc-lib-key')")
        ak = re.search(r'PUBLISHABLE_KEY = "([^"]+)"', open("js/supabase-config.js").read()).group(1)
        au = {"apikey": ak, "Authorization": "Bearer " + ak}
        def status(label, resp): rec(label, f"{resp.status} {resp.text()[:110] if 'image' not in resp.headers.get('content-type','') else 'صورة'}")
        for label, i in (("القديمة", old[3:]), ("الجديدة", iid)): status(f"زائر يفتح صورة غير معتمدة ({label})", rq.get(f"{api}?id={i}"))
        status("مفتاح آخر يطلب صورتي", rq.post(api, data={"action": "mine", "key": "0" * 16, "id": iid}))
        status("قائمة المراجعة بلا دخول", rq.post(api, data={"action": "pending"}))
        status("قائمة المراجعة بمفتاح الزوار", rq.post(api, data={"action": "pending"}, headers=au))
        status("اعتماد بلا دخول", rq.post(api, data={"action": "review", "id": iid, "ok": True}, headers=au))
        jb = lambda b: {"action": "upload", "key": key, "data": base64.b64encode(b).decode()}
        status("الخادم: PNG خام", rq.post(api, data=jb(main)))
        status("الخادم: HTML", rq.post(api, data=jb(b"<html>" * 100)))
        status("الخادم: JPEG عرضه 2000", rq.post(api, data=jb(enc(main, "JPEG", (2000, 1000)))))
        status("الخادم: أكبر من 300 ك.ب", rq.post(api, data={"action": "upload", "key": key, "data": "A" * 500000}))
        status("الخادم: مفتاح غير صالح", rq.post(api, data={"action": "upload", "key": "x", "data": "AAAA"}))
        ex = Image.Exif(); ex[0x010E] = "GPS-SECRET-Z8"
        j = enc(card(br, "تجربة Z8<br>✖ ارفض هذه (بيانات)", 400, 300), "JPEG", exif=ex.tobytes(), comment=b"COMMENT-Z8")
        x = rq.post(api, data=jb(j), headers={"x-forwarded-for": "203.0.113.7"}).json(); eid = x.get("code", "")[3:]
        back = base64.b64decode(rq.post(api, data={"action": "mine", "key": key, "id": eid}).json().get("data") or "")
        rec("الخادم يحذف البيانات المخفية", f"قبل={b'GPS-SECRET-Z8' in j} بعد={b'GPS-SECRET-Z8' in back or b'COMMENT-Z8' in back} (الحجم {len(back)})"); rec("EXIF_ID", eid)
        # صلاحيات التخزين بالمفتاح العام، على ملفاتي فقط
        st = base + "/storage/v1/"
        status("قراءة المخزن الخاص (رابط عام)", rq.get(f"{st}object/public/zc-uploads/{iid}.jpg"))
        status("قراءة المخزن الخاص بمفتاح الزوار", rq.get(f"{st}object/zc-uploads/{iid}.jpg", headers=au))
        status("رابط مؤقت للملف الخاص", rq.post(f"{st}object/sign/zc-uploads/{iid}.jpg", data={"expiresIn": 60}, headers=au))
        status("سرد المخزن الخاص", rq.post(f"{st}object/list/zc-uploads", data={"prefix": "", "limit": 5}, headers=au))
        for b in ("zc-uploads", "quiz-media"):
            status(f"رفع مباشر من زائر إلى {b}", rq.post(f"{st}object/{b}/zc/z8-test.jpg", data=j, headers=dict(au, **{"content-type": "image/jpeg"})))
        status("حذف ملفي من المخزن بمفتاح الزوار", rq.delete(f"{st}object/zc-uploads/{iid}.jpg", headers=au))
        status("ملفي ما زال موجوداً لصاحبه", rq.post(api, data={"action": "mine", "key": "0" * 16, "id": iid}))
        rec("ملفي بعد محاولة الحذف", "موجود" if rq.post(api, data={"action": "mine", "key": key, "id": iid}).json().get("data") else "مفقود")
        status("جدول الصور من الواجهة العامة", rq.get(f"{base}/rest/v1/zc_images?select=id&limit=1", headers=au))
        status("دالة الملفات اليتيمة من زائر", rq.post(f"{base}/rest/v1/rpc/zc_img_orphans", data={"p_key": key}, headers=au))
        # الطالب قبل الاعتماد
        host.click("#back"); host.locator(".set:has-text('تجربة Z8') [data-run]").click()
        host.wait_for_selector("text=صور لم تُعتمد", timeout=30000); host.screenshot(path=f"{out}/r-4-run.png", full_page=True); rec("تنبيه المضيف", host.inner_text("#e"))
        host.click("#go"); host.wait_for_selector(".bigcode", timeout=30000); room = host.inner_text(".bigcode").strip()
        kid.goto(url + "live/?code=" + room); kid.click("#go"); kid.fill("#nm", "تجربة"); kid.click("#go"); kid.wait_for_selector("text=أنت في الغرفة", timeout=30000)
        host.wait_for_selector("text=1 في الغرفة", timeout=30000); host.click("[data-a=start]"); kid.wait_for_selector(".opt", timeout=30000)
        rec("الطالب في غرفة حقيقية قبل الاعتماد", "السؤال بلا صورة" if not kid.locator(".vis img").count() else "الصورة ظاهرة!")
        kid.screenshot(path=f"{out}/r-5-kid.png", full_page=True); host.click("[data-a=end]"); host.click("[data-a=end]"); host.wait_for_timeout(2000)
    except Exception as e:
        traceback.print_exc(); rec("توقف الاختبار الحقيقي", str(e).split("\n")[0]); host.screenshot(path=f"{out}/r-fail.png", full_page=True)
    finally:
        try:
            host.goto(url + "live/host.html?zm=1"); host.wait_for_selector("#new", timeout=30000)
            c = host.locator(".set:has-text('تجربة Z8')")
            if c.count(): c.locator("[data-del]").click(); c.locator("[data-del]").click(); host.wait_for_selector("text=حُذفت المسابقة", timeout=30000); rec("حذف مسابقة التجربة الخاصة بي", "تم")
        except Exception as e: rec("لم تُحذف مسابقة التجربة", str(e).split("\n")[0])

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="z8-shots"); ap.add_argument("--mock", action="store_true"); ap.add_argument("--real", action="store_true"); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); url = serve()
with sync_playwright() as p:
    b = p.chromium.launch(args=[]); (real if a.real else mock)(b, url, a.out); b.close()
open(f"{a.out}/{'real' if a.real else 'mock'}.txt", "w").write("\n".join(R))
