#!/usr/bin/env python3
"""اختبار «مكتبة الدروس»: البحث والتصفية والمعاينة وتشغيل كل درس على 8 مقاسات، ودروسي، والفصل الجماعي.
   sh maint/tests/zcl_db.sh && python3 maint/library_test.py [--out class-shots]
   محاكاة متصفح ودوال الفصل على PostgreSQL محلي؛ لا يتصل بقاعدة الموقع ولا يغني عن جهاز حقيقي."""
import json, sys, runpy, os
from playwright.sync_api import sync_playwright

# نستعير أدوات اختبار الفصل الجماعي (الجهاز والقاعدة المحلية) دون تشغيل سيناريوهاته
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "live_class_test.py"), encoding="utf-8").read()
src = src.split("with sync_playwright() as p:")[0]
exec(compile(src, "live_class_test", "exec"))

LAY = """()=>{const o=[];const top=document.querySelector('.ls-shade')||(!document.getElementById('lb').hidden&&document.getElementById('lb'))||document.getElementById('wb');
 for(const b of top.querySelectorAll('button,input:not([type=file]),select')){const q=b.getBoundingClientRect();
  if(!q.width||getComputedStyle(b).visibility=='hidden'||b.closest('.wb-opts,.wb-sheet'))continue;
  const n=(b.textContent||b.getAttribute('aria-label')||b.tagName).slice(0,20);
  if(q.width<43.5||q.height<43.5)o.push('عنصر صغير '+n+' '+Math.round(q.width)+'x'+Math.round(q.height));
  if(q.right>innerWidth+1||q.left<-1)o.push('خارج العرض '+n)}
 if(document.documentElement.scrollWidth>innerWidth+1)o.push('تمرير أفقي');
 return o}"""

def lay(d, where):
    bad.extend(f"{d.tag} {where}: {x}" for x in d.pg.evaluate(LAY))
    b = d.pg.evaluate("()=>{const c=document.getElementById('wbc'),r=c.getBoundingClientRect();return r.width?[Math.round(100*r.width/innerWidth),Math.round(100*r.height/innerHeight)]:null}")
    if b and (b[0] < 60 or b[1] < 40): bad.append(f"{d.tag} {where}: سبورة صغيرة {b}")

def solve(d, title):
    """يحل خطوات الدرس كلها كما يفعل الطفل."""
    pg = d.pg; seen = set()
    for _ in range(30):
        pg.wait_for_timeout(120)
        pos = pg.inner_text(".lb-title small"); a = pg.locator(".lb-act:not([hidden])")
        if a.count():
            if a.locator(".ls-match").count():
                for k in a.locator(".ls-col.words button").evaluate_all("l=>l.map(b=>b.dataset.k)"):
                    d.click(f".ls-col.words [data-k='{k}']"); d.click(f".ls-col.imgs [data-k='{k}']")
            elif a.locator(".ls-pool").count():
                while a.locator(".ls-drag").count():
                    k = a.locator(".ls-drag").first.get_attribute("data-k")
                    a.locator(".ls-drag").first.click(); a.locator(f".ls-bin[data-kind='{k}']").click()
            elif a.locator(".lb-order").count():
                for t in order_of(d):
                    a.locator(".lb-order").get_by_text(t, exact=True).click()
            else:
                a.locator(".ls-choice[data-ok]").click()
            if "أحسنت" not in a.locator(".ls-fb").inner_text(): bad.append(f"{d.tag} {title} {pos}: النشاط لم يكتمل")
        lay(d, f"{title} {pos}")
        seen.add(pos)
        nxt = pg.locator(".lb-bar >> text=التالي")
        if not nxt.count(): return len(seen)
        nxt.click()
    bad.append(f"{d.tag} {title}: لم ينته"); return 0

def order_of(d):
    title = d.pg.inner_text(".lb-title b"); q = d.pg.inner_text(".lb-act h3")
    return d.pg.evaluate("([t,q,have])=>{const l=ZadLessons.list.find(x=>x.title===t);return l.steps.find(s=>s.t==='order'&&s.q===q&&have.every(h=>s.items.includes(h))).items}",
                         [title, q, d.pg.locator(".lb-order").all_inner_texts()])

def play(d, title):
    d.click("#lb .lb-card[aria-label='%s']" % title) if d.pg.locator("#lb .lb-card").count() else None
    lay(d, "معاينة " + title); d.click("#lb >> text=شغّل الدرس")
    if d.pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
    d.pg.wait_for_selector(".lb-bar", timeout=6000)

def end(d):
    d.click(".lb-bar >> text=إنهاء"); d.click(".ls-shade >> text=أنهِ الدرس"); d.pg.wait_for_timeout(300)

def solo(br, engine, w, h, every):
    d = Device(br, w, h, f"{engine} فردي {w}x{h}"); pg = d.pg; n = f"{engine}-lib-{w}x{h}"
    # عمل شخصي على السبورة يجب أن يبقى بعد الدرس
    d.click("#openboard"); pg.wait_for_timeout(200); d.drag((.2, .3), (.7, .5)); pg.wait_for_timeout(700)
    saved = pg.evaluate("localStorage.getItem('zad_class_wb_auto')"); pg.go_back(); pg.wait_for_timeout(300)
    d.click("#library"); pg.wait_for_selector(".lb-card"); lay(d, "المكتبة"); d.shot(n + "-1-library")
    all_ = pg.locator(".lb-card").count(); ok(all_ >= 12, f"{d.tag}: عدد الدروس {all_}")
    pg.fill(".lb-search", "الباء"); ok(pg.locator(".lb-card").count() == 1, d.tag + ": البحث"); pg.fill(".lb-search", "")
    pg.select_option("#lb [aria-label='العمر أو الصف']", "d"); ok(pg.locator(".lb-card").count() == 3, d.tag + ": تصفية الصف")
    pg.select_option("#lb [aria-label='المادة']", "science"); ok(pg.locator(".lb-card").count() == 1, d.tag + ": تصفية المادة")
    pg.select_option("#lb [aria-label='العمر أو الصف']", ""); pg.select_option("#lb [aria-label='المادة']", "")
    pg.select_option("#lb [aria-label='الموضوع']", "العد"); ok(pg.locator(".lb-card").count() == 2, d.tag + ": تصفية الموضوع"); pg.select_option("#lb [aria-label='الموضوع']", "")
    titles = pg.evaluate("ZadLessons.list.map(l=>l.title)")
    d.click("#lb .lb-card[aria-label='حرف الباء']"); d.shot(n + "-2-preview"); d.click("#lb .lb-back")
    for i, t in enumerate(titles if every else ["حرف الباء", "أحمر وأصفر", "رتّب الجملة"]):
        if pg.locator("#lb").is_hidden(): d.click("#openboard"); d.pg.go_back(); pg.wait_for_timeout(300); d.click("#library"); pg.wait_for_selector(".lb-card")
        play(d, t); pg.wait_for_timeout(300)
        if t == "حرف الباء": ok(d.items() > 100, d.tag + ": الشرح لم يظهر على السبورة"); d.shot(n + "-3-explain")
        if t == "أحمر وأصفر":
            d.click(".lb-bar >> text=التالي"); d.shot(n + "-4-activity")
            # سحب فعلي بالفأرة، ثم رسم على السبورة والعودة للنشاط
            item = pg.locator(".lb-act .ls-drag").first; k = item.get_attribute("data-k"); a = item.bounding_box(); b = pg.locator(f".lb-act .ls-bin[data-kind='{k}']").bounding_box()
            pg.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2); pg.mouse.down(); pg.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2, steps=8); pg.mouse.up()
            ok(pg.locator(".lb-act .ls-drag").count() == 3, d.tag + ": السحب والإفلات")
            d.click(".lb-act >> text=ارسم على السبورة"); ok(pg.locator(".lb-act").is_hidden(), d.tag + ": النشاط لم يختف"); d.click(".lb-reopen"); ok(pg.locator(".lb-act .ls-drag").count() == 3, d.tag + ": النشاط لم يعد")
            # رسم الطفل يبقى عند الرجوع للخطوة
            d.click(".lb-bar >> text=السابق"); pg.wait_for_timeout(200); x0 = d.items(); d.drag((.1, .9), (.9, .92)); pg.wait_for_timeout(200); x1 = d.items()
            d.click(".lb-bar >> text=التالي"); d.click(".lb-bar >> text=السابق"); pg.wait_for_timeout(400); ok(x1 > x0 and abs(d.items() - x1) < x1 * .05, f"{d.tag}: رسم الخطوة لم يبق {x0} {x1} {d.items()}")
            # زر الرجوع في المتصفح يطلب التأكيد
            pg.go_back(); pg.wait_for_selector(".lb-shade", timeout=4000); d.click(".lb-shade >> text=أكمل"); ok(pg.locator("#wb").is_visible(), d.tag + ": الرجوع أغلق الدرس")
        got = solve(d, t); ok(got >= 2, f"{d.tag}: {t} خطوات {got}")
        if i == 0: d.shot(n + "-5-last")
        end(d)
        ok(pg.evaluate("localStorage.getItem('zad_class_wb_auto')") and json.loads(pg.evaluate("localStorage.getItem('zad_class_wb_auto')"))["items"] == json.loads(saved)["items"], f"{d.tag}: سبورتي تغيرت بعد {t}")
        ok(pg.locator(".lb-bar").count() == 0 and pg.locator("#wb").is_hidden(), d.tag + ": لم يُغلق الدرس")
    if every:
        # دروسي: نسخ وتعديل وإظهار وإخفاء ومسودة وجديد وحذف
        d.click("#library"); d.click("#lb .lb-card[aria-label='حرف الباء']"); d.click("#lb >> text=انسخ لتعديله"); lay(d, "المحرر"); d.shot(n + "-6-editor")
        pg.fill("#lb [aria-label='عنوان الدرس']", "درسي عن الباء"); d.click("#lb >> text=احفظ مسودة"); d.click("#lb .lb-back")
        ok(pg.locator("#lb .lb-card").count() == 1, d.tag + ": دروسي"); d.click("#lb >> text=كل الدروس"); ok(pg.locator("#lb .lb-card[aria-label='درسي عن الباء']").count() == 0, d.tag + ": المسودة ظاهرة")
        d.click("#lb [aria-label='القسم'] >> text=دروسي"); d.click("#lb .lb-card"); d.click("#lb >> text=أظهر"); d.click("#lb .lb-back"); d.click("#lb >> text=كل الدروس")
        ok(pg.locator("#lb .lb-card[aria-label='درسي عن الباء']").count() == 1, d.tag + ": النشر المحلي")
        d.click("#lb [aria-label='القسم'] >> text=دروسي"); d.click("#lb .lb-card"); d.click("#lb >> text=أخفِ"); d.click("#lb .lb-back"); d.click("#lb >> text=كل الدروس")
        ok(pg.locator("#lb .lb-card[aria-label='درسي عن الباء']").count() == 0, d.tag + ": الإخفاء")
        # درس جديد بكل أنواع الخطوات
        d.click("#lb [aria-label='القسم'] >> text=دروسي"); d.click("#lb >> text=درس جديد"); pg.fill("#lb [aria-label='عنوان الدرس']", "درس جديد")
        d.click("#lb >> text=احفظ وأظهره"); ok(pg.locator("#lb [aria-label='عنوان الدرس']").count() == 1, d.tag + ": أظهر درسًا فارغًا")
        for t in ["explain", "vocab", "trace", "match", "sort", "order", "choice", "tf", "pattern", "sheet"]:
            pg.select_option("#lb [aria-label='نوع الخطوة']", t); d.click("#lb >> text=أضف خطوة")
        ok(pg.locator("#lb .lb-step").count() == 10, d.tag + ": أنواع الخطوات")
        def step(i): return pg.locator("#lb .lb-step").nth(i)
        def pick(i, label, names):
            for nm in names:
                step(i).get_by_role("button", name=label, exact=True).click(); pg.locator(".lb-pics [aria-label='%s']" % nm).click()
        step(0).locator("[aria-label='نص الشرح']").fill("<b>نص</b>"); pick(1, "أضف صورة", ["أسد", "جمل"]); step(2).locator("input").fill("م")
        pick(3, "أضف صورة", ["أسد", "جمل"]); step(4).locator("[aria-label='اسم المجموعة ١']").fill("أ"); step(4).locator("[aria-label='اسم المجموعة ٢']").fill("ب")
        pick(4, "صور المجموعة ١", ["أسد"]); pick(4, "صور المجموعة ٢", ["جمل"]); step(5).locator("textarea").fill("واحد\nاثنان\nثلاثة")
        step(6).locator("[aria-label='السؤال']").fill("أيهما؟"); step(6).locator("[aria-label='الاختيار ١']").fill("هذا"); step(6).locator("[aria-label='الاختيار ٢']").fill("ذاك")
        step(7).locator("[aria-label='العبارة']").fill("الشمس حارة"); pick(8, "أضف إلى النمط", ["أسد", "جمل"]); pick(8, "الإجابة: الصحيحة ثم الخاطئة", ["أسد", "جمل"])
        step(9).locator("[aria-label='عنوان الورقة']").fill("ورقة"); step(9).locator("textarea").fill("١ + ١ = ....")
        d.click("#lb >> text=احفظ وأظهره"); ok(pg.locator("#lb >> text=شغّل الدرس").count() == 1, d.tag + ": لم يُحفظ الدرس الجديد")
        d.click("#lb >> text=شغّل الدرس")
        if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
        pg.wait_for_selector(".lb-bar")
        pg.evaluate("ZadLessons.list.push(JSON.parse(localStorage.zad_class_lessons)[0])")   # ليعرف المختبِر ترتيب الإجابة
        ok(solve(d, "درس جديد") == 10, d.tag + ": درسي لم يكتمل"); end(d)
        pg.reload(wait_until="load"); pg.wait_for_timeout(400); d.click("#library"); d.click("#lb [aria-label='القسم'] >> text=دروسي")
        ok(pg.locator("#lb .lb-card").count() == 2, d.tag + ": دروسي بعد التحديث"); d.click("#lb .lb-card[aria-label='درس جديد']"); d.click("#lb >> text=احذف"); d.click(".ls-shade .ls-chip.danger")
        ok(pg.locator("#lb .lb-card").count() == 1, d.tag + ": الحذف"); d.click("#lb .lb-back"); ok(pg.locator("#lb").is_hidden(), d.tag + ": الرجوع من المكتبة")
        # من داخل الفصل الفردي
        d.click("#lesson"); d.click("#ls >> text=ابدأ الدرس")
        if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=أكمل عليه")
        d.click("#ls .ls-lib")
        d.click("#lb .lb-card >> nth=0"); d.click("#lb >> text=شغّل الدرس")
        if pg.locator(".ls-shade").count(): d.click(".ls-shade >> text=ابدأ الدرس")
        pg.wait_for_selector(".lb-bar"); end(d); ok(pg.locator("#ls .ls-stage").is_visible(), d.tag + ": العودة إلى الفصل الفردي")
    bad.extend(f"{d.tag}: {e}" for e in d.errs); d.cx.close()

def group(br, engine, tw, th, sw, sh):
    T = Device(br, tw, th, f"{engine} جماعي معلم{tw}x{th}"); S = Device(br, sw, sh, f"{engine} جماعي طالب{sw}x{sh}"); n = f"{engine}-lib-group-{tw}x{th}"
    T.click("#group"); T.click("#lv >> text=أنا المعلم"); T.pg.wait_for_selector(".lv-code b"); code = T.pg.inner_text(".lv-code b")
    enter(S, code, "سالم"); S.pg.wait_for_selector(".lv-bar")
    ok(S.pg.locator("#wb .lv-bar >> text=الدروس").count() == 0 and not S.pg.locator("#library").is_visible(), S.tag + ": المكتبة ظاهرة للطالب")
    T.drag((.1, .1), (.4, .15)); T.pg.wait_for_timeout(2600); own = T.items()
    T.click("#wb .lv-bar >> text=الدروس"); T.click("#lb .lb-card[aria-label='حيوان أم نبات؟']"); T.click("#lb >> text=شغّل الدرس"); T.click(".ls-shade >> text=ابدأ الدرس")
    T.pg.wait_for_selector(".lb-bar"); total = int(T.pg.inner_text(".lb-title small").split()[-1].translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))
    S.pg.wait_for_timeout(3000); ok(S.items() > 200, S.tag + ": شرح الدرس لم يصل"); lay(T, "شرح"); T.shot(n + "-1-teacher"); S.shot(n + "-2-student")
    ok(S.pg.locator(".lb-bar").count() == 0, S.tag + ": أدوات الدرس ظاهرة للطالب")
    asked_ = 0
    for i in range(1, total):
        T.click(".lb-bar >> text=التالي"); T.pg.wait_for_timeout(300)
        send = T.pg.locator(".lb-send")
        if send.count():
            lay(T, f"سؤال {i}"); T.shot(n + "-3-question") if asked_ == 0 else None; send.click()
            S.pg.wait_for_selector(".lv-panel .lv-choice:not([disabled])", timeout=9000); lay(S, f"سؤال الطالب {i}")
            if asked_ == 0: S.shot(n + "-4-student-question")
            S.click(".lv-panel .lv-choice >> nth=0"); T.wait("()=>document.querySelector('.lv-panel').textContent.includes('أجاب ١ من ١')", f"إجابة {i} لم تصل")
            lay(T, f"نتيجة {i}"); T.shot(n + "-5-results") if asked_ == 0 else None; asked_ += 1
    ok(asked_ == 6, f"{T.tag}: عدد الأسئلة {asked_}")
    S.pg.wait_for_timeout(3000); ok(S.items() > 100, S.tag + ": ورقة العمل لم تصل")
    T.click(".lb-bar >> text=إنهاء"); T.click(".ls-shade >> text=أنهِ الدرس"); T.pg.wait_for_timeout(3000)
    ok(abs(T.items() - own) < own * .05, f"{T.tag}: سبورة الفصل لم تعد كما كانت {own} {T.items()}")
    S.pg.wait_for_timeout(2500); ok(S.items() < S.items() + 1 and S.pg.locator(".lv-panel").is_hidden(), S.tag + ": السؤال بقي بعد إنهاء الدرس")
    T.click("#wb .lv-bar >> text=إنهاء"); T.click(".lv-shade >> text=أنهِ الفصل"); T.wait("()=>document.querySelector('#lv').textContent.includes('أنهيت')", "إنهاء الفصل")
    for d_ in (T, S): bad.extend(f"{d_.tag}: {e}" for e in d_.errs); d_.cx.close()

ALL = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        for i, (w, h) in enumerate(ALL):
            try: solo(br, engine, w, h, w in (390, 844, 1366))
            except Exception as e: bad.append(f"{engine} فردي {w}x{h}: توقف الاختبار: {str(e)[:500]}")
            print(engine, f"فردي {w}x{h}", len(bad), flush=True)
        for tw, th, sw, sh in [(390, 844, 375, 667), (844, 390, 390, 844), (1180, 820, 844, 390), (1920, 1080, 744, 1133)]:
            cur.execute("reset role; delete from private.zcl_events; set role anon")
            try: group(br, engine, tw, th, sw, sh)
            except Exception as e: bad.append(f"{engine} جماعي {tw}x{th}: توقف الاختبار: {str(e)[:500]}")
            print(engine, f"جماعي {tw}x{th}", len(bad), flush=True)
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
