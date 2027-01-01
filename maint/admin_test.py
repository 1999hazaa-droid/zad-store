#!/usr/bin/env python3
"""اختبار «إدارة فصلي»: منع الزائر وغير المالك، والدروس والأنشطة (إضافة وتعديل وإخفاء ونسخ وحذف ومعاينة)،
   وإعدادات الفصل والسبورة (حفظ وتراجع وأصلية)، والمعاينة دون تغيير البيانات، على 8 مقاسات.
   python3 maint/admin_test.py   الدخول محاكى (لا يتصل بقاعدة الموقع)، ولا يغني عن تجربة بحسابك على جهاز حقيقي."""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import serve, route

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="class-shots"); ap.add_argument("--chrome")
A = ap.parse_args(); os.makedirs(A.out, exist_ok=True); base, bad = serve(), []
STUB = """window.__calls=[];window.supabase={createClient:function(){var w=localStorage.getItem('test_who')||'';return{
 auth:{getSession:async()=>({data:{session:w?{user:{}}:null}}),mfa:{getAuthenticatorAssuranceLevel:async()=>({data:w==='mfa'?{currentLevel:'aal1',nextLevel:'aal2'}:{currentLevel:'aal1',nextLevel:'aal1'}})}},
 rpc:async(n)=>{window.__calls.push(n);return {data:w==='owner'?{role:'owner'}:w==='editor'?{role:'editor'}:null}}}}};"""
LAY = """()=>{const o=[];const top=document.querySelector('.ad-shade,.ls-shade')||(document.getElementById('lb').hidden?document.getElementById('ad'):document.getElementById('lb'));
 for(const b of top.querySelectorAll('button,a,input,select,summary')){const q=b.getBoundingClientRect();if(!q.width||getComputedStyle(b).visibility=='hidden'||b.closest('details:not([open])>*:not(summary)'))continue;
  const n=(b.textContent||b.getAttribute('aria-label')||b.tagName).slice(0,20),box=b.type=='checkbox'?b.closest('label').getBoundingClientRect():q;
  if(box.height<43.5)o.push('عنصر صغير '+n+' '+Math.round(box.width)+'x'+Math.round(box.height));
  if(q.right>innerWidth+1||q.left<-1)o.push('خارج العرض '+n)}
 if(document.documentElement.scrollWidth>innerWidth+1||top.scrollWidth>top.clientWidth+1)o.push('تمرير أفقي');return o}"""

def run(br, engine, w, h, full):
    cx = br.new_context(viewport={"width": w, "height": h}, locale="ar", has_touch=w < 1300)
    pg = cx.new_page(); errs = []; tag = f"{engine} {w}x{h}"; pg.set_default_timeout(8000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    cx.route("**/*", route)
    cx.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=STUB))
    def ok(c, m):
        if not c: bad.append(f"{tag}: {m}")
    def lay(where): bad.extend(f"{tag} {where}: {x}" for x in pg.evaluate(LAY))
    def shot(n): pg.screenshot(path=f"{A.out}/{engine}-admin-{n}-{w}x{h}.png")
    def click(s): pg.click(s); pg.wait_for_timeout(120)
    def ls(k): return json.loads(pg.evaluate("localStorage.getItem('%s')||'null'" % k))
    def who(v):
        pg.evaluate("v=>v?localStorage.setItem('test_who',v):localStorage.removeItem('test_who')", v)
        pg.goto(base + "class/?admin=1", wait_until="load"); pg.wait_for_timeout(900)
    def card(n): click(f"#ad .ad-big b >> text='{n}'"); lay(n)
    def back(): click("#ad .ad-top .ad-back")
    pg.goto(base + "class/", wait_until="load")
    for v, msg in [("", "لصاحب المنصة فقط"), ("none", "ليس حساب صاحب المنصة"), ("editor", "ليس حساب صاحب المنصة"), ("mfa", "خطوة التحقق")]:
        who(v); t = pg.inner_text("#ad"); ok(msg in t and pg.locator(".ad-big").count() == 0, f"المنع ({v or 'زائر'}): {t[:80]}")
    who(""); lay("المنع"); shot("0-gate")
    who("owner"); ok(pg.locator(".ad-big").count() == 5, "خمس بطاقات"); lay("الرئيسية"); shot("1-home")
    # درس جديد
    card("الدروس"); n0 = pg.locator("#ad .ad-item").count(); ok(n0 >= 12, f"عدد الدروس {n0}"); shot("2-lessons")
    click("#ad >> text=＋ درس جديد"); pg.fill("#lb [aria-label='عنوان الدرس']", "درس التجربة"); click("#lb >> text=أضف خطوة"); pg.fill("#lb [aria-label='نص الشرح']", "مرحبًا"); lay("المحرر"); shot("3-editor")
    click("#lb .lb-actions >> text=معاينة"); pg.wait_for_selector(".lb-try iframe"); f = pg.frame_locator(".lb-try iframe"); f.locator("#lb >> text=شغّل الدرس").wait_for(); ok("درس التجربة" in f.locator("#lb").inner_text(), "معاينة قبل الحفظ")
    ok(ls("zad_class_lessons") is None, "المعاينة حفظت الدرس"); click(".lb-try >> text=إغلاق المعاينة")
    click("#lb >> text=احفظ وأظهره"); pg.wait_for_timeout(400); ok(pg.locator("#lb").is_hidden() and "درس التجربة" in pg.inner_text("#ad"), "العودة إلى اللوحة بعد الحفظ")
    mine = ls("zad_class_lessons"); ok(len(mine) == 1 and mine[0]["status"] == "ready", "الدرس المحفوظ")
    it = "#ad .ad-item:has-text('درس التجربة')"
    click(it + " >> text=تعديل"); pg.fill("#lb [aria-label='عنوان الدرس']", "درس معدل"); click("#lb >> text=احفظ وأظهره"); pg.wait_for_timeout(400); ok(ls("zad_class_lessons")[0]["title"] == "درس معدل", "التعديل")
    it = "#ad .ad-item:has-text('درس معدل')"
    click(it + " >> text=إخفاء"); ok(ls("zad_class_lessons")[0]["status"] == "hidden" and "مخفي" in pg.inner_text(it), "إخفاء درسي")
    click(it + " >> text=إظهار"); click(it + " >> text=نسخ"); ok(len(ls("zad_class_lessons")) == 2, "النسخ")
    click("#ad .ad-item:has-text('نسخة من') >> text=حذف"); click(".ad-shade >> text=إلغاء"); ok(len(ls("zad_class_lessons")) == 2, "حذف دون تأكيد")
    click("#ad .ad-item:has-text('نسخة من') >> text=حذف"); click(".ad-shade >> text=احذف"); ok(len(ls("zad_class_lessons")) == 1, "الحذف")
    click("#ad .ad-item:has-text('حرف الباء') >> text=إخفاء"); ok(ls("zad_class_settings")["hide"]["lessons"] == ["b-baa"], "إخفاء درس جاهز")
    # زر رجوع الهاتف من المحرر يعود للوحة
    click(it + " >> text=تعديل"); pg.go_back(); pg.wait_for_timeout(500); ok(pg.locator("#lb").is_hidden() and pg.locator("#ad .ad-item").count() > 0, "رجوع الهاتف من المحرر")
    back(); ok(pg.locator(".ad-big").count() == 5, "الرجوع للرئيسية")
    # الأنشطة
    card("الأنشطة"); pg.select_option("#ad [aria-label='نوع النشاط']", "tf"); click("#ad >> text=＋ نشاط جديد"); pg.fill("#lb [aria-label='عنوان النشاط']", "نشاطي"); pg.fill("#lb [aria-label='العبارة']", "الشمس حارة"); click("#lb >> text=احفظ وأظهره"); pg.wait_for_timeout(400)
    ok("نشاطي" in pg.inner_text("#ad") and any(x.get("activity") for x in ls("zad_class_lessons")), "نشاط جديد")
    click("#ad .ad-item:has-text('نشاطي') >> text=نسخ"); ok("مكرر" in pg.inner_text("#ad"), "اكتشاف المكرر")
    click("#ad .ad-item:has-text('الحساب') >> text=إخفاء"); ok(ls("zad_class_settings")["hide"]["acts"] == ["math"], "إخفاء نشاط جاهز"); lay("الأنشطة"); shot("4-activities"); back()
    # الفصل والسبورة
    card("الفصل والسبورة"); pg.select_option("#ad select >> nth=0", "#C8102E"); click("#ad .ad-sw:has-text('الأشكال')"); click("#ad .ad-sw:has-text('الساعة')"); shot("5-room")
    ok(ls("zad_class_settings")["board"]["color"] == "#1b1b1b", "تغيّر قبل الحفظ"); click("#ad .ad-save >> text=حفظ"); s = ls("zad_class_settings"); ok(s["board"]["color"] == "#C8102E" and not s["board"]["tools"]["shape"] and not s["room"]["clock"] and s["hide"]["lessons"] == ["b-baa"], "حفظ الفصل")
    click("#ad >> text=تراجع عن آخر حفظ"); ok(ls("zad_class_settings")["board"]["color"] == "#1b1b1b", "التراجع"); click("#ad >> text=تراجع عن آخر حفظ"); ok(ls("zad_class_settings")["board"]["color"] == "#C8102E", "إعادة بعد التراجع"); back()
    card("الإعدادات"); pg.fill("#ad input[type=text] >> nth=0", "فصلي الجديد"); click("#ad .ad-sw:has-text('جلساتي')"); shot("6-settings"); click("#ad .ad-save >> text=حفظ"); back()
    # المعاينة لا تغيّر البيانات
    before = pg.evaluate("JSON.stringify(Object.entries(localStorage).sort())")
    card("معاينة الفصل"); f = pg.frame_locator(".ad-frame iframe"); f.locator("#openboard").wait_for(); pg.wait_for_timeout(700)
    ok(f.locator("h1").inner_text() == "فصلي الجديد", "العنوان في المعاينة"); ok(f.locator("#group").is_hidden() and f.locator("#records").is_hidden(), "الجماعي ظاهر في المعاينة"); shot("7-preview")
    f.locator("#openboard").click(); bx = f.locator("#wbc"); bx.wait_for(); ok(f.locator(".wb-tool[data-tool=shape]").is_hidden(), "أداة مخفية ظاهرة")
    bb = bx.bounding_box(); pg.mouse.move(bb["x"] + bb["width"] * .3, bb["y"] + bb["height"] * .4); pg.mouse.down(); pg.mouse.move(bb["x"] + bb["width"] * .7, bb["y"] + bb["height"] * .5, steps=6); pg.mouse.up(); pg.wait_for_timeout(900)
    for s_ in ("آيباد", "كمبيوتر", "أدِر الشاشة"): click(f"#ad .ad-chip >> text={s_}"); pg.wait_for_timeout(300); lay("معاينة " + s_)
    ok(pg.evaluate("JSON.stringify(Object.entries(localStorage).sort())") == before, "المعاينة غيّرت البيانات")
    # ما يراه الطفل
    pg.goto(base + "class/", wait_until="load"); pg.wait_for_timeout(600)
    ok(pg.locator("#ad").count() == 0 and pg.inner_text("h1") == "فصلي الجديد" and pg.locator("#records").is_hidden() and pg.locator(".clock:visible").count() == 0, "الإعدادات في صفحة الطفل")
    click("#library"); pg.wait_for_selector(".lb-card"); ok(pg.locator("#lb .lb-card[aria-label='حرف الباء']").count() == 0 and pg.locator("#lb .lb-card[aria-label='درس معدل']").count() == 1, "المكتبة عند الطفل"); click("#lb .lb-back"); pg.wait_for_timeout(300)
    click("#lesson"); ok(pg.locator("#ls .ls-chip >> text=الحساب").count() == 0 and pg.locator("#ls .ls-chip >> text=الحروف").count() == 1, "النشاط المخفي")
    bad.extend(f"{tag}: {e}" for e in errs); cx.close()

ALL = [(390, 844), (375, 667), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        for w, h in ALL:
            try: run(br, engine, w, h, w == 390)
            except Exception as e: bad.append(f"{engine} {w}x{h}: توقف الاختبار: {str(e)[:600]}")
            print(engine, f"{w}x{h}", len(bad), flush=True)
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
