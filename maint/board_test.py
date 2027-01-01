#!/usr/bin/env python3
"""اختبار سبورة «فصلي مع زاد» على 8 مقاسات: python3 maint/board_test.py [--out class-shots]
يستعمل السبورة كما يستعملها الشخص: فأرة ولمس وقلم (محاكاة)، ثم يتأكد من العناصر المحفوظة.
لا يغني عن تجربة على آيفون وآيباد وقلم حقيقي."""
import argparse, base64, io, os, struct, sys, zlib
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="class-shots"); ap.add_argument("--chrome")
A = ap.parse_args(); out = A.out; os.makedirs(out, exist_ok=True)

def png(w=40, h=20):
    raw = b"".join(b"\0" + b"\x20\x80\xc0" * w for _ in range(h))
    c = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return b"\x89PNG\r\n\x1a\n" + c(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + c(b"IDAT", zlib.compress(raw)) + c(b"IEND", b"")

SPY = """window.__dirs={};const f=CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText=function(s,...a){window.__dirs[s]=this.direction;return f.call(this,s,...a)}"""
SYN = """([pts,type,pr])=>{const c=document.getElementById('wbc'),r=c.getBoundingClientRect();
 const ev=(n,p,b)=>c.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,pointerId:type=='pen'?71:72,pointerType:type,isPrimary:true,
  clientX:r.left+p[0]*r.width,clientY:r.top+p[1]*r.height,button:n=='pointermove'?-1:0,buttons:b,pressure:pr}));
 ev('pointerdown',pts[0],1);pts.slice(1).forEach(p=>ev('pointermove',p,1));ev('pointerup',pts[pts.length-1],0)}"""
INK = """()=>{const c=document.getElementById('wbc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>0)n++;return n}"""
LAYOUT = """()=>{const out=[];for(const b of document.querySelectorAll('#wb button')){const q=b.getBoundingClientRect();if(!q.width)continue;
 if(b.closest('.wb-sheet,.wb-opts'))continue;
 if(q.width<43.5||q.height<43.5)out.push('زر صغير '+b.getAttribute('aria-label')+' '+Math.round(q.width)+'x'+Math.round(q.height));
 if(q.left<-1||q.top<-1||q.right>innerWidth+1||q.bottom>innerHeight+1)out.push('زر خارج الشاشة '+b.getAttribute('aria-label'))}
 if(document.documentElement.scrollWidth>innerWidth+1)out.push('تمرير');
 const s=document.getElementById('wbc').getBoundingClientRect();
 return {out,share:[Math.round(100*s.width/innerWidth),Math.round(100*s.height/innerHeight)]}}"""

bad, base = [], serve()

def run(br, engine, w, h):
    touch = w < 1300
    cx = br.new_context(viewport={"width": w, "height": h}, locale="ar", has_touch=touch)
    pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("response", lambda r: errs.append("404 " + r.url) if r.status >= 400 else None)
    # مسار الفحص المشترك يحجب blob: المحلي الذي تُقرأ منه صورة الجهاز، فنسمح به
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("blob:") else route(r)); pg.add_init_script(SPY)
    tag = f"{engine} {w}x{h}"
    def ok(c, msg):
        if not c: bad.append(f"{tag}: {msg}")
    def items():
        pg.evaluate("window.dispatchEvent(new Event('pagehide'))")
        return pg.evaluate("(JSON.parse(localStorage.getItem('zad_class_wb_auto'))||{items:[]}).items")
    def box(): return pg.locator("#wbc").bounding_box()
    def xy(fx, fy):
        b = box(); return b["x"] + fx * b["width"], b["y"] + fy * b["height"]
    def drag(a, b, n=12):
        pg.mouse.move(*xy(*a)); pg.mouse.down(); pg.mouse.move(*xy(*b), steps=n); pg.mouse.up()
    def tool(t): pg.click(f"#wb [data-tool={t}]")
    def label(l): pg.click(f"#wb [aria-label='{l}']")
    def shot(n): pg.screenshot(path=f"{out}/{engine}-board-{n}-{w}x{h}.png")
    def clear():
        label("خيارات الحفظ والمسح"); pg.click("#wb .wb-sheet >> text=مسح السبورة")
        if pg.locator("#wb .wb-dialog").count(): pg.click("#wb .wb-dialog >> text=امسح الكل")
        pg.wait_for_timeout(80)

    pg.goto(base + "class/", wait_until="load"); pg.wait_for_timeout(500)
    pg.click("#openboard"); pg.wait_for_timeout(300)
    res = pg.evaluate(LAYOUT); bad.extend(f"{tag}: {x}" for x in res["out"])
    ok(res["share"][0] >= 75 and res["share"][1] >= 55, f"سبورة صغيرة {res['share']}")
    print(engine, f"{w}x{h}", "board %w,h:", res["share"])

    # قلم بالفأرة، ثم لون وسماكة
    drag((.1, .2), (.9, .2)); ok(len(items()) == 1, "الرسم لم يُسجَّل"); pg.wait_for_timeout(100)
    ok(pg.evaluate(INK) > 20, "لا أثر مرئي للرسم")
    label("لون أحمر"); label("سماكة عريض"); drag((.1, .3), (.6, .3))
    it = items(); ok(it[-1]["c"] == "#C8102E" and it[-1]["p"][0][2] > it[0]["p"][0][2], "اللون أو السماكة لم يتغيرا")
    # لمس: Chromium بأحداث لمس حقيقية للمتصفح، وغيره بأحداث مؤشر من نوع touch
    n = len(items())
    if engine == "chromium" and touch:
        s = cx.new_cdp_session(pg)
        def t(type, p): s.send("Input.dispatchTouchEvent", {"type": type, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
        t("touchStart", xy(.15, .45))
        for i in range(1, 9): t("touchMove", xy(.15 + i * .07, .45 + i * .01))
        t("touchEnd", None)
    else:
        pg.evaluate(SYN, [[[.15, .45], [.4, .47], [.7, .5]], "touch", 0.5])
    it = items(); ok(len(it) == n + 1 and len(it[-1]["p"]) >= 3, "الرسم باللمس لم يعمل")
    # قلم إلكتروني بالضغط، ثم لمسة راحة اليد مباشرة بعده تُتجاهل
    pg.evaluate(SYN, [[[.15, .6], [.4, .6], [.7, .6]], "pen", 0.9]); a = items()[-1]
    pg.evaluate(SYN, [[[.2, .8], [.5, .8]], "touch", 0.5]); ok(len(items()) == n + 2, "راحة اليد لم تُتجاهل بعد القلم")
    pg.evaluate(SYN, [[[.15, .7], [.4, .7], [.7, .7]], "pen", 0.1]); b = items()[-1]
    ok(a["p"][-1][2] > b["p"][-1][2], "ضغط القلم لا يغيّر السماكة")
    # ممحاة: تقطع الخط الأول فقط
    clear(); ok(items() == [], "مسح الكل لم يعمل")
    label("لون أسود"); drag((.1, .4), (.9, .4)); tool("erase"); label("سماكة متوسط"); drag((.5, .3), (.5, .5))
    it = items(); ok(len(it) == 2, f"الممحاة لم تقطع الخط ({len(it)})")
    label("تراجع"); ok(len(items()) == 1, "التراجع بعد الممحاة"); label("إعادة"); ok(len(items()) == 2, "الإعادة بعد الممحاة")
    # الأشكال الستة، والممحاة على شكل
    clear(); tool("shape")
    for i, (k, l) in enumerate([("line", "خط"), ("arrow", "سهم"), ("rect", "مستطيل"), ("ellipse", "دائرة"), ("tri", "مثلث"), ("star", "نجمة")]):
        label(l); x = .06 + (i % 3) * .32; y = .1 + (i // 3) * .4
        drag((x, y), (x + .22, y + .25))
    ok([i.get("k") for i in items()] == ["line", "arrow", "rect", "ellipse", "tri", "star"], "الأشكال")
    shot("shapes")
    tool("erase"); drag((.70, .22), (.81, .1)); drag((.81, .05), (.81, .15))
    ok(any(i["t"] == "path" for i in items()), "الممحاة على الأشكال")
    # نص عربي RTL وأرقام
    clear(); tool("text"); pg.mouse.click(*xy(.5, .2)); pg.wait_for_selector("#wb textarea")
    pg.fill("#wb textarea", "مرحبًا بكم!"); pg.click("#wb .wb-dialog >> text=إضافة"); pg.wait_for_timeout(120)
    pg.mouse.click(*xy(.5, .45)); pg.wait_for_selector("#wb textarea")
    pg.fill("#wb textarea", "3 + 4 = 7"); pg.click("#wb .wb-dialog >> text=إضافة"); pg.wait_for_timeout(120)
    d = pg.evaluate("window.__dirs")
    ok(d.get("مرحبًا بكم!") == "rtl" and d.get("3 + 4 = 7") == "ltr", f"اتجاه النص {d}")
    # تحديد وتحريك وتكبير وتعديل وحذف
    tool("select"); before = items()[0]
    drag((.5, .2), (.5, .65)); after = items()[0]; ok(after["y"] > before["y"] + 20, "تحريك النص")
    s0 = items()[0]["s"]; label("أكبر"); ok(items()[0]["s"] > s0, "تكبير النص")
    label("تعديل"); pg.fill("#wb textarea", "أهلًا"); pg.click("#wb .wb-dialog >> text=حفظ"); ok(items()[0]["str"] == "أهلًا", "تعديل النص")
    label("حذف"); ok(len(items()) == 1, "حذف المحدد")
    clear(); tool("shape"); label("مستطيل"); drag((.2, .2), (.4, .4)); tool("select"); pg.mouse.click(*xy(.3, .3))
    r0 = items()[0]; drag((.4, .4), (.7, .6)); r1 = items()[0]
    ok(r1["x2"] - r1["x1"] > (r0["x2"] - r0["x1"]) * 1.5, "تغيير الحجم بالمقبض")
    # البطاقات والصور
    clear(); tool("cards"); label("أ"); ok(items()[-1].get("str") == "أ", "بطاقة حرف")
    tool("cards"); label("أرقام"); label("٧"); ok(items()[-1].get("str") == "٧", "بطاقة رقم")
    tool("cards"); label("كلمات"); label("الصف ١–٢"); label("مدرسة"); ok(items()[-1].get("str") == "مدرسة", "بطاقة كلمة")
    tool("cards"); label("عمليات"); label("الصف ٣–٤"); label("مسألة ضرب"); ok("×" in items()[-1].get("str", ""), "مسألة")
    tool("cards"); label("١–٣ سنوات"); n = len(items()); label("عُدّ ٣"); ok(len(items()) == n + 3, "صور العدّ")
    tool("cards"); pg.wait_for_timeout(100); shot("cards"); label("إغلاق")
    tool("pics"); pg.wait_for_timeout(600); shot("pics"); label("جمل"); ok(items()[-1]["t"] == "img", "صورة تعليمية")
    tool("pics"); pg.set_input_files("#wb input[type=file]", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png()}]); pg.wait_for_timeout(500)
    ok(items()[-1]["src"].startswith("data:image/jpeg"), "صورة من الجهاز")
    # حفظ ثم إعادة تحميل واستعادة
    clear(); tool("pen"); drag((.2, .3), (.8, .6)); tool("cards"); label("حروف"); label("ب"); n = len(items())
    label("خيارات الحفظ والمسح"); label("حفظ السبورة"); pg.click("#wb .wb-dialog button >> text=احفظ"); ok(pg.evaluate("JSON.parse(localStorage.getItem('zad_class_wb_slots')).length") == 1, "الحفظ")
    pg.reload(wait_until="load"); pg.wait_for_timeout(500)
    ok(pg.locator("#board canvas.cl-preview").count() == 1, "محتوى السبورة لا يظهر داخل الفصل")
    pg.click("#board"); pg.wait_for_timeout(300); ok(pg.locator("#wb").is_visible(), "لمس سبورة الفصل لا يفتحها")
    ok(len(items()) == n, "المحتوى لم يبق بعد إعادة التحميل")
    clear(); label("خيارات الحفظ والمسح"); label("أعمالي المحفوظة"); label("فتح"); ok(len(items()) == n, "الاستعادة")
    # صورة لسبورة مستعملة، ثم الرجوع
    clear(); tool("cards"); label("كلمات"); label("الصف ١–٢"); label("مدرسة"); tool("pics"); label("نخلة")
    tool("pen"); label("لون أزرق"); drag((.15, .75), (.85, .75)); tool("shape"); label("نجمة"); label("لون أصفر"); drag((.1, .08), (.3, .25)); tool("pen")
    pg.wait_for_timeout(300); shot("use")
    cv = box(); pg.set_viewport_size({"width": h, "height": w}); pg.wait_for_timeout(500); shot("rotated")
    ok(pg.evaluate(INK) > 20, "المحتوى اختفى بعد تدوير الشاشة"); pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(500)
    label("رجوع للفصل"); pg.wait_for_timeout(400); ok(not pg.locator("#wb").is_visible(), "الرجوع للفصل")
    shot("inclass")
    bad.extend(f"{tag}: {e}" for e in errs); cx.close()

with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        for w, h in SIZES:
            try: run(br, engine, w, h)
            except Exception as e: bad.append(f"{engine} {w}x{h}: توقف الاختبار: {str(e)[:300]}")
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
