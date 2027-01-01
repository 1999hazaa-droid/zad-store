#!/usr/bin/env python3
"""اختبار التقييم والتقارير: تسجيل الإجابات، وحساب التقدم، وتغذية راجعة حسب العمر، وتقرير الطفل والمعلم،
   والاقتراحات، ونقص البيانات وتلفها وفشل الحفظ، وأن جهاز الطالب لا يرى تقارير.
   sh maint/tests/zcl_db.sh && python3 maint/reports_test.py
   محاكاة متصفح ودوال الفصل على PostgreSQL محلي؛ لا يتصل بقاعدة الموقع ولا يغني عن جهاز حقيقي."""
import json, sys, os
from playwright.sync_api import sync_playwright

src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sessions_test.py"), encoding="utf-8").read()
src = src.split("def solo(br, engine, w, h):")[0]
exec(compile(src, "sessions_test", "exec"))

def scores(d): return ls(d, "zad_class_scores")

def gate(d):   # تبقى «جلساتي» على آخر تبويب، فلا ننتظر القائمة
    d.click("#records"); pg = d.pg
    q = pg.inner_text(".ls-dialog").split("يساوي")[1]
    n = [int(x.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))) for x in q.replace("؟", " ").split() if x[0] in "٠١٢٣٤٥٦٧٨٩"]
    pg.fill(".zs-gate", str(n[0] * n[1])); d.click(".ls-shade >> text=دخول"); pg.wait_for_selector("#zs .lb-chips")

def lesson_start(d, level, act, kid=None):
    pg = d.pg; d.click("#lesson")
    if kid: d.click("#ls >> text=الطفل " + kid)
    d.click(f"#ls .ls-chip >> text={level}"); d.click(f"#ls .ls-chip >> text={act}"); d.click("#ls .ls-go >> text=ابدأ الدرس")
    if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ بسبورة فارغة")

def quiz(d, miss=0):
    """يحل جولة الأسئلة، ويخطئ أولًا في أول miss أسئلة."""
    pg = d.pg
    for i in range(12):
        if pg.locator("#ls .ls-big").count(): return
        if i < miss: pg.locator("#ls .ls-choice:not([data-ok])").first.click()
        pg.click("#ls .ls-choice[data-ok]"); pg.click("#ls .ls-foot >> text=التالي")

def leave(d):
    pg = d.pg; d.click("#ls .ls-end")
    d.click(".ls-shade >> text=أنهِ الدرس" if "لم تحفظه" not in pg.inner_text(".ls-dialog") else ".ls-shade >> text=أنهِ دون حفظ")
    d.click("#ls >> text=رجوع للفصل"); pg.wait_for_timeout(300)

def report(d, kid=None):
    gate(d); d.click("#zs >> text=تقدم الطفل")
    if kid: d.click("#zs >> text=الطفل " + kid)
    return d.pg.inner_text("#zs")

def close(d): d.click("#zs .lb-back"); d.pg.wait_for_timeout(300)

def wide(d, where):
    lay2(d, where)
    if d.pg.evaluate("()=>{const z=document.getElementById('zs');return z.scrollWidth>z.clientWidth+1}"): bad.append(f"{d.tag} {where}: تمرير أفقي في التقرير")

def solo(br, engine, w, h):
    d = Device(br, w, h, f"{engine} تقارير {w}x{h}"); pg = d.pg; n = f"{engine}-rep-{w}x{h}"
    t = report(d); ok("لا بيانات بعد" in t and "دروس أكملها" not in t, d.tag + ": تقرير فارغ يعرض أرقامًا"); d.click("#zs >> text=تقرير المعلم"); ok("لا فصول جماعية" in pg.inner_text("#zs"), d.tag + ": تقرير المعلم الفارغ"); close(d)
    # الصف ١–٢ حساب: خطأ أول في سؤالين → ٣ من ٥
    lesson_start(d, "الصف ١–٢", "الحساب", "١"); quiz(d, miss=2); t = pg.inner_text("#ls")
    ok("من أول محاولة: ٣ من ٥" in t and "راجع:" in t, d.tag + ": التغذية الراجعة للأكبر: " + t[:200]); wide_ = d.shot(n + "-1-feedback")
    s = scores(d); ok(len(s) == 1 and s[0]["total"] == 5 and s[0]["first"] == 3 and s[0]["done"] and s[0]["kid"] == 1 and len(s[0]["wrong"]) == 2, d.tag + ": السجل " + json.dumps(s, ensure_ascii=False)[:300]); leave(d)
    t = report(d); ok("البيانات لا تكفي" in t, d.tag + ": حكم من محاولة واحدة"); close(d)
    lesson_start(d, "الصف ١–٢", "الحساب"); quiz(d, miss=3); leave(d)
    t = report(d); ok("تحتاج تدريبًا ٥٠٪" in t and "لأن «الحساب»" in t and "٥ من ١٠" in t, d.tag + ": مهارة تحتاج تدريبًا واقتراحها: " + t[:600])
    wide(d, "تقرير الطفل"); d.shot(n + "-2-child")
    before = pg.locator("#zs .zr-rec").count(); first = pg.locator("#zs .zr-rec b").first.inner_text(); pg.locator("#zs .zr-rec >> text=تجاهل").first.click()
    ok(first not in pg.locator("#zs .zr-rec b").all_inner_texts(), d.tag + ": التجاهل")
    if pg.locator("#zs .zr-rec").count():
        name = pg.locator("#zs .zr-rec b").first.inner_text(); pg.locator("#zs .zr-rec >> text=افتح الدرس").first.click(); pg.wait_for_selector("#lb >> text=شغّل الدرس")
        ok(name in pg.inner_text("#lb"), d.tag + ": فتح الدرس المقترح"); d.click("#lb .lb-back"); pg.wait_for_timeout(300)
        if pg.locator("#lb").is_visible(): d.click("#lb .lb-back"); pg.wait_for_timeout(300)
    else: close(d)
    # طفل آخر ١–٣: مشاركة دون درجات، ومنفصل عن الأول
    lesson_start(d, "١–٣ سنوات", "التوصيل", "٢")
    for k in pg.eval_on_selector_all("#ls .ls-col.words [data-k]", "e=>e.map(x=>x.dataset.k)"): d.click(f"#ls .ls-col.words [data-k='{k}']"); d.click(f"#ls .ls-col.imgs [data-k='{k}']")
    pg.wait_for_selector("#ls .ls-big"); t = pg.inner_text("#ls"); ok("أحسنت" in t and "من أول محاولة" not in t, d.tag + ": درجة لطفل صغير"); leave(d)
    t = report(d); ok("دون درجات" in t and "نقاط القوة" not in t, d.tag + ": تقرير ١–٣: " + t[:300]); close(d)
    t = report(d, "١"); ok("تحتاج تدريبًا" in t, d.tag + ": سجل الطفل ١ اختلط"); close(d)
    t = report(d, "٣"); ok("لا بيانات بعد" in t, d.tag + ": طفل بلا بيانات"); close(d)
    # مشاهدة درس دون إجابة لا تُعد
    c = len(scores(d)); d.click("#library"); d.click("#lb .lb-card[aria-label='أعدّ حتى خمسة']"); d.click("#lb >> text=الطفل ١"); d.click("#lb >> text=شغّل الدرس")
    if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
    pg.wait_for_selector(".lb-bar"); end(d); ok(len(scores(d)) == c, d.tag + ": المشاهدة سُجلت")
    if pg.locator("#wb").is_visible(): pg.go_back(); pg.wait_for_timeout(300)
    d.click("#library"); d.click("#lb .lb-card[aria-label='أعدّ حتى خمسة']"); d.click("#lb >> text=شغّل الدرس")
    if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
    pg.wait_for_selector(".lb-bar"); solve(d, "أعدّ حتى خمسة"); end(d)
    s = scores(d); ok(len(s) == c + 1 and s[0]["src"] == "lesson" and s[0]["total"] > 0 and s[0]["done"], d.tag + ": إجابات الدرس " + json.dumps(s[0], ensure_ascii=False)[:250])
    if pg.locator("#wb").is_visible(): pg.go_back(); pg.wait_for_timeout(300)
    report(d, "١"); d.click("#zs >> text=امسح تقدم الطفل"); d.click(".ls-shade >> text=إلغاء"); ok(any(x["kid"] == 1 for x in scores(d)), d.tag + ": مسح دون تأكيد")
    d.click("#zs >> text=امسح تقدم الطفل"); d.click(".ls-shade .ls-chip.danger"); ok([x["kid"] for x in scores(d)] == [2], d.tag + ": مسح تقدم الطفل وحده"); close(d)
    # بيانات تالفة: رسالة خطأ ولا كتابة فوقها
    pg.evaluate("()=>localStorage.setItem('zad_class_scores','{تالف')")
    t = report(d); ok("تعذّرت قراءة" in t and "دروس أكملها" not in t, d.tag + ": البيانات التالفة"); close(d)
    lesson_start(d, "الصف ١–٢", "الحساب"); quiz(d); leave(d)
    ok(pg.evaluate("localStorage.getItem('zad_class_scores')") == "{تالف", d.tag + ": كتب فوق بيانات لا تُقرأ")
    bad.extend(f"{d.tag}: {e}" for e in d.errs); d.cx.close()

def group(br, engine, tw, th, sw, sh):
    T = Device(br, tw, th, f"{engine} تقرير المعلم {tw}x{th}"); S = Device(br, sw, sh, f"{engine} طالب {sw}x{sh}"); n = f"{engine}-rep-group-{tw}x{th}"
    T.click("#group"); T.click("#lv >> text=أنا المعلم"); T.pg.wait_for_selector(".lv-code b"); code = T.pg.inner_text(".lv-code b")
    enter(S, code, "سالم"); S.pg.wait_for_selector(".lv-bar")
    T.click("#wb .lv-bar >> text=الدروس"); T.click("#lb .lb-card[aria-label='حيوان أم نبات؟']"); T.click("#lb >> text=شغّل الدرس")
    if T.pg.locator(".ls-shade").count(): T.click(".ls-shade >> text=ابدأ الدرس")
    T.pg.wait_for_selector(".lb-bar"); T.click(".lb-bar >> text=التالي"); T.click(".lb-send")
    S.pg.wait_for_selector(".lv-panel .lv-choice:not([disabled])", timeout=9000); S.click(".lv-panel .lv-choice >> nth=1")
    T.wait("()=>document.querySelector('.lv-panel').textContent.includes('أجاب ١ من ١')", "الإجابة لم تصل"); T.pg.wait_for_timeout(2500)
    T.click(".lb-bar >> text=إنهاء"); T.click(".ls-shade >> text=أنهِ الدرس"); T.pg.wait_for_timeout(500)
    T.click("#wb .lv-bar >> text=إنهاء"); T.click(".lv-shade >> text=أنهِ الفصل"); T.wait("()=>document.querySelector('#lv').textContent.includes('أنهيت')", "إنهاء الفصل")
    S.wait("()=>document.querySelector('#lv').textContent.includes('أنهى المعلم')", "انتهاء عند الطالب")
    T.click("#lv >> text=حسنًا")
    if T.pg.locator("#wb").is_visible(): T.pg.go_back(); T.pg.wait_for_timeout(300)
    gate(T); T.click("#zs >> text=تقرير المعلم"); t = T.pg.inner_text("#zs")
    r = ls(T, "zad_class_sessions")[0]["results"][0]
    ok("أداء الفصل" in t and r["topic"] and r["lesson"] and "سالم" not in t, f"{T.tag}: تقرير المعلم {json.dumps(r, ensure_ascii=False)[:200]} {t[:200]}")
    right = r["counts"][r["answer"]] == 1
    ok(("لا سؤال أصاب" in t) if right else ("أعد شرحه" in t and "أصاب ٠ من ١" in t), T.tag + ": ما يحتاج إعادة شرح: " + t[:500])
    wide(T, "تقرير المعلم"); T.shot(n + "-1-teacher")
    if not right: T.click("#zs >> text=أعد شرحه"); T.pg.wait_for_selector("#lb >> text=شغّل الدرس")
    S.click("#lv >> text=حسنًا"); ok(not ls(S, "zad_class_scores") and not ls(S, "zad_class_sessions"), S.tag + ": على جهاز الطالب بيانات تقارير")
    for d_ in (T, S): bad.extend(f"{d_.tag}: {e}" for e in d_.errs); d_.cx.close()

ALL = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        for w, h in ALL:
            try: solo(br, engine, w, h)
            except Exception as e: bad.append(f"{engine} تقارير {w}x{h}: توقف الاختبار: {str(e)[:500]}")
            print(engine, f"تقارير {w}x{h}", len(bad), flush=True)
        for tw, th, sw, sh in [(390, 844, 375, 667), (844, 390, 390, 844), (1180, 820, 844, 390)]:
            cur.execute("reset role; delete from private.zcl_events; set role anon")
            try: group(br, engine, tw, th, sw, sh)
            except Exception as e: bad.append(f"{engine} جماعي {tw}x{th}: توقف الاختبار: {str(e)[:500]}")
            print(engine, f"جماعي {tw}x{th}", len(bad), flush=True)
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
