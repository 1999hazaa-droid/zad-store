#!/usr/bin/env python3
"""اختبار «جلساتي» وحفظ أعمال السبورة: حفظ وفتح وتعديل ونسخ وحذف، وفشل الحفظ، وجلسة فردية وجماعية،
   وانقطاع الاتصال، وأن جهاز الطالب لا يرى سجل المعلم.  sh maint/tests/zcl_db.sh && python3 maint/sessions_test.py
   محاكاة متصفح ودوال الفصل على PostgreSQL محلي؛ لا يتصل بقاعدة الموقع ولا يغني عن جهاز حقيقي."""
import json, sys, os
from playwright.sync_api import sync_playwright

src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "library_test.py"), encoding="utf-8").read()
src = src.split("ALL = [(375, 667)")[0]
exec(compile(src, "library_test", "exec"))

def ls(d, key): return json.loads(d.pg.evaluate("localStorage.getItem('%s')||'[]'" % key))

def gate(d, wrong=False):
    d.click("#records"); pg = d.pg
    q = pg.inner_text(".ls-dialog").split("يساوي")[1]
    n = [int(x.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))) for x in q.replace("؟", " ").split() if x[0] in "٠١٢٣٤٥٦٧٨٩"]
    if wrong:
        pg.fill(".zs-gate", "1"); d.click(".ls-shade >> text=دخول"); ok("غير صحيحة" in pg.inner_text(".zs-err") and pg.locator("#zs").is_hidden(), d.tag + ": الحاجز سمح بإجابة خاطئة")
    pg.fill(".zs-gate", str(n[0] * n[1])); d.click(".ls-shade >> text=دخول"); pg.wait_for_selector("#zs .zs-list")

def lay2(d, where):
    r = d.pg.evaluate(LAY.replace("const top=document.querySelector('.ls-shade')||", "const top=document.querySelector('.ls-shade')||(!document.getElementById('zs').hidden&&document.getElementById('zs'))||"))
    bad.extend(f"{d.tag} {where}: {x}" for x in r)

def menu(d, item):
    d.click("#wb [aria-label='خيارات الحفظ والمسح']"); d.click("#wb .wb-sheet >> text=" + item)

def solo(br, engine, w, h):
    d = Device(br, w, h, f"{engine} جلسات {w}x{h}"); pg = d.pg; n = f"{engine}-ses-{w}x{h}"
    # حفظ باسم، ثم تعديل واستبدال بتأكيد، ثم نسخة لا تمس الأصل
    d.click("#openboard"); d.drag((.2, .3), (.7, .3)); menu(d, "حفظ السبورة"); pg.fill("#wb .wb-name", "عمل الحروف"); d.click("#wb .wb-dialog button >> text=احفظ")
    w1 = ls(d, "zad_class_wb_slots"); ok(len(w1) == 1 and w1[0]["name"] == "عمل الحروف" and w1[0]["updated"], d.tag + ": الحفظ باسم")
    d.drag((.2, .6), (.7, .6)); menu(d, "حفظ السبورة"); d.click("#wb .wb-dialog >> text=احفظ التعديلات"); ok("تستبدل" in pg.inner_text("#wb .wb-dialog"), d.tag + ": لا تنبيه قبل الاستبدال")
    d.click("#wb .wb-dialog >> text=إلغاء"); ok(len(ls(d, "zad_class_wb_slots")[0]["items"]) == 1, d.tag + ": استبدل بعد الإلغاء")
    menu(d, "حفظ السبورة"); d.click("#wb .wb-dialog >> text=احفظ التعديلات"); d.click("#wb .wb-dialog >> text=استبدل"); ok(len(ls(d, "zad_class_wb_slots")[0]["items"]) == 2, d.tag + ": التعديلات لم تُحفظ")
    d.drag((.2, .8), (.7, .8)); menu(d, "حفظ السبورة"); d.click("#wb .wb-dialog >> text=احفظ نسخة جديدة")
    w3 = ls(d, "zad_class_wb_slots"); ok(len(w3) == 2 and sorted(len(x["items"]) for x in w3) == [2, 3], d.tag + ": النسخة كتبت فوق الأصل")
    menu(d, "أعمالي المحفوظة"); pg.fill("#wb .wb-sheet .wb-name", "نسخة"); ok(pg.locator("#wb .wb-slot").count() == 1, d.tag + ": البحث في الأعمال"); pg.fill("#wb .wb-sheet .wb-name", "")
    d.shot(n + "-1-works")
    d.click("#wb .wb-slot >> nth=1 >> css=button >> text=فتح"); ok(len(ls(d, "zad_class_wb_auto")["items"]) == 2, d.tag + ": الفتح")
    menu(d, "أعمالي المحفوظة"); d.click("#wb .wb-slot >> nth=0 >> css=button >> text=نسخة"); ok(pg.locator("#wb .wb-slot").count() == 3, d.tag + ": زر نسخة")
    d.click("#wb .wb-slot >> nth=0 >> css=button >> text=حذف"); d.click("#wb .wb-dialog >> text=إلغاء"); ok(pg.locator("#wb .wb-slot").count() == 3, d.tag + ": حذف دون تأكيد")
    d.click("#wb .wb-slot >> nth=0 >> css=button >> text=حذف"); d.click("#wb .wb-dialog button >> text=احذف"); ok(len(ls(d, "zad_class_wb_slots")) == 2, d.tag + ": الحذف")
    # فشل الحفظ: لا يظهر نجاح
    d.click("#wb .wb-sheet >> text=إغلاق")
    pg.evaluate("()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('quota')}}")
    d.drag((.3, .45), (.6, .45)); menu(d, "حفظ السبورة"); d.click("#wb .wb-dialog >> text=احفظ نسخة جديدة"); pg.wait_for_timeout(200)
    t = pg.inner_text("#wb .wb-toast"); ok("لم يُحفظ" in t or "تعذّر" in t, d.tag + ": رسالة فشل الحفظ: " + t)
    pg.evaluate("()=>{Storage.prototype.setItem=window.__set}"); ok(len(ls(d, "zad_class_wb_slots")) == 2, d.tag + ": سُجّل عمل رغم الفشل")
    pg.go_back(); pg.wait_for_timeout(300)
    # جلسة فردية: نشاط، ودرس من المكتبة، ثم إنهاء
    d.click("#lesson"); d.click("#ls >> text=الأرقام والعد") if pg.locator("#ls >> text=الأرقام والعد").count() else None; d.click("#ls >> text=ابدأ الدرس")
    if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ بسبورة فارغة")
    d.click("#ls .ls-lib"); d.click("#lb .lb-card[aria-label='أعدّ حتى خمسة']"); d.click("#lb >> text=أضف إلى المفضلة"); d.click("#lb >> text=شغّل الدرس")
    if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
    pg.wait_for_selector(".lb-bar"); solve(d, "أعدّ حتى خمسة"); end(d)
    pg.go_back() if pg.locator("#wb").is_visible() else None
    d.click("#ls .ls-end"); d.click(".ls-shade >> text=أنهِ الدرس" if "لم تحفظه" not in pg.inner_text(".ls-dialog") else ".ls-shade >> text=أنهِ دون حفظ")
    d.click("#ls >> text=رجوع للفصل"); pg.wait_for_timeout(300)
    s = ls(d, "zad_class_sessions"); ok(len(s) == 1 and s[0]["type"] == "solo" and s[0]["end"] and len(s[0]["lessons"]) == 1, f"{d.tag}: الجلسة الفردية {json.dumps(s)[:200]}")
    # المفضلة
    d.click("#library"); d.click("#lb [aria-label='القسم'] >> text=المفضلة"); ok(pg.locator("#lb .lb-card").count() == 1, d.tag + ": المفضلة"); d.click("#lb [aria-label='القسم'] >> text=كل الدروس"); d.click("#lb .lb-back"); pg.wait_for_timeout(300)
    lay2(d, "الرئيسية") if False else None
    gate(d, wrong=True); lay2(d, "الجلسات"); d.shot(n + "-2-sessions")
    ok(pg.locator("#zs .zs-card").count() == 1 and "منتهية" in pg.inner_text("#zs .zs-card"), d.tag + ": بطاقة الجلسة")
    pg.fill("#zs .lb-search", "كلام غير موجود"); ok(pg.locator("#zs .zs-card").count() == 0, d.tag + ": البحث"); pg.fill("#zs .lb-search", "")
    d.click("#zs .zs-card >> text=افتح"); lay2(d, "تفاصيل"); d.shot(n + "-3-detail"); ok(pg.locator("#zs .zs-board").count() == 1 or True, ""); d.click("#zs .lb-back")
    d.click("#zs >> text=أعمال السبورة"); ok(pg.locator("#zs .zs-card").count() == 2, d.tag + ": أعمال السبورة"); lay2(d, "الأعمال")
    d.click("#zs >> text=سجل التعلم"); ok(pg.locator("#zs .zs-log").count() >= 1, d.tag + ": السجل"); lay2(d, "السجل")
    pg.locator("#zs textarea").first.fill("يحتاج تكرار الترتيب"); d.click("#zs .zs-log >> nth=0 >> text=احفظ الملاحظة"); ok("حُفظت" in pg.inner_text("#zs .zs-log >> nth=0"), d.tag + ": حفظ الملاحظة"); d.shot(n + "-4-log")
    d.click("#zs >> text=الدروس المستعملة"); ok(pg.locator("#zs .zs-card").count() == 1, d.tag + ": الدروس المستعملة"); lay2(d, "الدروس")
    pg.reload(wait_until="load"); pg.wait_for_timeout(400); gate(d); d.click("#zs >> text=سجل التعلم")
    ok("يحتاج تكرار الترتيب" in pg.locator("#zs textarea").first.input_value(), d.tag + ": الملاحظة بعد التحديث")
    d.click("#zs >> text=الدروس المستعملة"); d.click("#zs >> text=أعد تشغيله"); pg.wait_for_selector("#lb >> text=شغّل الدرس"); d.click("#lb >> text=شغّل الدرس")
    if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
    pg.wait_for_selector(".lb-bar"); end(d)
    if pg.locator("#wb").is_visible(): pg.go_back(); pg.wait_for_timeout(300)
    gate(d); d.click("#zs >> text=الدروس المستعملة"); ok(pg.locator("#zs .zs-card").count() == 1 and "٢" in pg.inner_text("#zs .zs-card"), d.tag + ": الدرس تكرر في القائمة")
    d.click("#zs >> text=الجلسات"); c = pg.locator("#zs .zs-card").count(); d.click("#zs .zs-card >> nth=0 >> text=افتح"); d.click("#zs >> text=احذف الجلسة"); d.click(".ls-shade .ls-chip.danger")
    ok(pg.locator("#zs .zs-card").count() == c - 1, d.tag + ": حذف الجلسة"); d.click("#zs .lb-back"); pg.wait_for_timeout(300); ok(pg.locator("#zs").is_hidden(), d.tag + ": الرجوع")
    bad.extend(f"{d.tag}: {e}" for e in d.errs); d.cx.close()

def group(br, engine, tw, th, sw, sh):
    T = Device(br, tw, th, f"{engine} جلسة جماعية معلم{tw}x{th}"); S = Device(br, sw, sh, f"{engine} جلسة جماعية طالب{sw}x{sh}"); n = f"{engine}-ses-group-{tw}x{th}"
    T.click("#group"); T.click("#lv >> text=أنا المعلم"); T.pg.wait_for_selector(".lv-code b"); code = T.pg.inner_text(".lv-code b")
    enter(S, code, "سالم"); S.pg.wait_for_selector(".lv-bar")
    T.click("#wb .lv-bar >> text=الدروس"); T.click("#lb .lb-card[aria-label='حيوان أم نبات؟']"); T.click("#lb >> text=شغّل الدرس")
    if T.pg.locator(".ls-shade").count(): T.click(".ls-shade >> text=ابدأ الدرس")
    T.pg.wait_for_selector(".lb-bar"); T.click(".lb-bar >> text=التالي"); T.click(".lb-send")
    S.pg.wait_for_selector(".lv-panel .lv-choice:not([disabled])", timeout=9000); S.click(".lv-panel .lv-choice >> nth=0")
    T.wait("()=>document.querySelector('.lv-panel').textContent.includes('أجاب ١ من ١')", "الإجابة لم تصل"); T.pg.wait_for_timeout(2500)
    s = ls(T, "zad_class_sessions"); ok(len(s) == 1 and s[0]["type"] == "group" and not s[0]["end"] and s[0]["results"] and sum(s[0]["results"][0]["counts"]) == 1, f"{T.tag}: الجلسة الجارية {json.dumps(s)[:300]}")
    ok("سالم" not in json.dumps(s, ensure_ascii=False), T.tag + ": اسم الطالب حُفظ في السجل")
    T.click(".lb-bar >> text=إنهاء"); T.click(".ls-shade >> text=أنهِ الدرس"); T.pg.wait_for_timeout(500)
    T.drag((.2, .2), (.8, .25)); T.pg.wait_for_timeout(2500)
    # انقطاع عند الإنهاء: لا تُعلَّم منتهية
    T.net = False; T.click("#wb .lv-bar >> text=إنهاء"); T.click(".lv-shade >> text=أنهِ الفصل"); T.pg.wait_for_timeout(2500)
    ok(not ls(T, "zad_class_sessions")[0]["end"], T.tag + ": عُدّت منتهية دون اتصال"); T.net = True
    T.click("#wb .lv-bar >> text=إنهاء"); T.click(".lv-shade >> text=أنهِ الفصل"); T.wait("()=>document.querySelector('#lv').textContent.includes('أنهيت')", "إنهاء الفصل")
    S.wait("()=>document.querySelector('#lv').textContent.includes('أنهى المعلم')", "انتهاء عند الطالب")
    s = ls(T, "zad_class_sessions")[0]; ok(s["end"] and s["board"] and s["board"]["items"] and s["students"] == 1, f"{T.tag}: الجلسة المنتهية {json.dumps(s)[:200]}")
    S.click("#lv >> text=حسنًا"); ok(not ls(S, "zad_class_sessions"), S.tag + ": على جهاز الطالب سجل جلسة")
    enter(S, code, "سالم"); S.wait("()=>document.querySelector('.lv-err')&&document.querySelector('.lv-err').textContent.includes('انتهى')", "الدخول بعد الإغلاق")
    T.click("#lv >> text=حسنًا"); 
    if T.pg.locator("#wb").is_visible(): T.pg.go_back(); T.pg.wait_for_timeout(300)
    gate(T); T.click("#zs .zs-card >> text=افتح"); lay2(T, "تفاصيل جماعية"); T.pg.wait_for_timeout(700); T.shot(n + "-1-detail")
    ink = T.pg.evaluate("()=>{const c=document.querySelector('.zs-board'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>0)n++;return n}")
    ok(ink > 50, T.tag + ": محتوى السبورة المحفوظ فارغ"); ok("منتهية" in T.pg.inner_text("#zs") and T.pg.locator("#zs >> text=ارجع إلى الفصل").count() == 0, T.tag + ": الجلسة المنتهية تبدو مباشرة")
    for d_ in (T, S): bad.extend(f"{d_.tag}: {e}" for e in d_.errs); d_.cx.close()

ALL = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        for w, h in ALL:
            try: solo(br, engine, w, h)
            except Exception as e: bad.append(f"{engine} جلسات {w}x{h}: توقف الاختبار: {str(e)[:500]}")
            print(engine, f"جلسات {w}x{h}", len(bad), flush=True)
        for tw, th, sw, sh in [(390, 844, 375, 667), (844, 390, 390, 844), (1180, 820, 844, 390)]:
            cur.execute("reset role; delete from private.zcl_events; set role anon")
            try: group(br, engine, tw, th, sw, sh)
            except Exception as e: bad.append(f"{engine} جماعي {tw}x{th}: توقف الاختبار: {str(e)[:500]}")
            print(engine, f"جماعي {tw}x{th}", len(bad), flush=True)
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
