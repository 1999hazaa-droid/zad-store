#!/usr/bin/env python3
"""المرحلة ٣: بنك الأسئلة والمعاينة والترتيب (معاينة ?b3=1).
  python3 maint/bank_test.py --out bank-shots          بيانات وهمية على 8 مقاسات، وصور قبل وبعد
  python3 maint/bank_test.py --real --out bank-shots   أجهزة متعددة على القاعدة الحقيقية بواجهة هذا الفرع (بيانات تجريبية)"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route, switch_off
from live_test import FAKE, CHECK, HOST

QZ = [
    {"levels": ["g1", "g2"], "subject": "العلوم والمعرفة", "skill": "الحيوانات", "difficulty": "easy", "questions": [
        {"t": "mc", "q": "أي حيوان يعطينا الحليب؟", "o": ["البقرة", "القط", "العصفور"], "why": "البقرة تعطينا الحليب."},
        {"t": "pic", "q": "أين السمكة؟", "o": ["1f41f", "1f431", "1f436"], "nm": ["سمكة", "قطة", "كلب"]},
        {"t": "tf", "q": "النحلة تصنع العسل.", "a": True}]},
    {"levels": ["g1"], "subject": "الرياضيات", "skill": "الجمع", "difficulty": "mid", "questions": [
        {"t": "mc", "q": "ما ناتج ٢ + ٣؟", "o": ["5", "4", "6"]},
        {"t": "mc", "q": "ما ناتج ٤ + ٤؟", "o": ["8", "7", "9"]},
        {"t": "mc", "q": "أي حيوان يعطينا الحليب ؟", "o": ["البقرة", "القط", "العصفور"]}]},
    {"levels": ["a4"], "subject": "اللغة العربية", "skill": "الحروف", "difficulty": "easy", "questions": [
        {"t": "mc", "q": "بأي حرف تبدأ كلمة أسد؟", "o": ["أ", "ب", "ت"]}]},
]
SETS = {"title": "مسابقة الأسرة", "cover": "", "level": "g1", "ready": True, "updated_at": "2026-12-31T10:00:00Z", "questions": [
    {"q": "ما لون الموزة؟", "img": "1f34c", "c": [{"t": "أصفر"}, {"t": "أحمر"}], "answer": 0, "why": "", "sec": ""},
    {"q": "كم عدد أيام الأسبوع؟", "img": "", "c": [{"t": "سبعة"}, {"t": "خمسة"}], "answer": 0, "why": "", "sec": "30"}]}

EXTRA = """
sb.from=()=>({select:()=>({eq:()=>res(%s)})});
const r1=sb.rpc;window.calls=[];const SET=%s;
sb.rpc=(n,a)=>{window.calls.push([n,a]);
  if(n==='zc_features')return res(%s);
  if(n==='zc_bank')return res([{q:'ما الذي يحتاج إليه النبات؟',choices:[{t:'الماء'},{t:'اللعب'}],answer:0,level:'g1',subject:'العلوم',topic:'النباتات',difficulty:'easy'}]);
  if(n==='zc_set_list')return res([{id:'11111111-1111-1111-1111-111111111111',title:SET.title,level:'g1',count:2,ready:true,rounds:1,created_at:SET.updated_at,updated_at:SET.updated_at}]);
  if(n==='zc_set_get')return res(SET);
  if(n==='zc_set_save'){window.saved=a;return res({id:a.p_id,updated_at:'2026-12-31T11:00:00Z',ready:true});}
  if(n==='zc_set_run'){window.ran=a;sessionStorage.setItem('ran','1');return res({token:'r',code:'482915',room:'x',total:2});}
  return r1(n,a)};
sb.auth.getUser=()=>res({user:null});window.athrLoadSupabase=()=>Promise.resolve(sb);
"""


def page(b, w, h, feats, errs):
    cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
    body = FAKE % json.dumps(HOST["lobby"]) + EXTRA % (json.dumps(QZ), json.dumps(SETS), json.dumps(feats))
    pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=body))
    return cx, pg


def mock(b, url, out, bad):
    for w, h in SIZES:
        errs = []
        def shot(pg, n, full=True):
            pg.wait_for_timeout(350); errs.extend(f"{n}: {p}" for p in pg.evaluate(CHECK)); pg.screenshot(path=f"{out}/{n}-{w}x{h}.png", full_page=full)
        # قبل: بلا معاينة لا يتغير شيء على الزائر
        cx, pg = page(b, w, h, {"x2": True, "bank": True}, errs)
        switch_off(pg, "common.js", "B3")
        pg.goto(url + "live/host.html"); pg.wait_for_selector("#qq")
        if pg.locator("#bank").count() or pg.locator("#qp").count(): errs.append("ظهرت المعاينة دون ?b3=1")
        shot(pg, "before-create")
        pg.goto(url + "live/host.html?zm=1"); pg.wait_for_selector("[data-edit]"); pg.click("[data-edit]"); pg.wait_for_selector("#qq")
        if pg.locator("#pvw").count(): errs.append("المعاينة ظهرت في المحرر دون ?b3=1")
        shot(pg, "before-editor")
        cx.close()
        # بعد: أنشئ مسابقة من البنك، ثم سؤال مكتوب مكرر، ثم ترتيب ومعاينة وبدء
        cx, pg = page(b, w, h, {"x2": True, "bank": True}, errs)
        pg.goto(url + "live/host.html"); pg.wait_for_selector("#bank"); shot(pg, "after-create")
        pg.fill("#ti", "مسابقة العائلة")
        pg.click("#bank"); pg.wait_for_selector("#bl li"); shot(pg, "after-bank")
        n = pg.locator("#bl li").count()
        if pg.locator("#bl li:has-text('يعطينا الحليب')").count() != 1: errs.append("السؤال المكرر ظهر مرتين أو اختفى")
        pg.select_option("#bsub", "الرياضيات")
        if pg.locator("#bl li").count() >= n: errs.append("تصفية المادة")
        pg.select_option("#bdf", "mid"); pg.select_option("#btop", "الجمع")
        if pg.locator("#bl li").count() != 2: errs.append("تصفية الموضوع والصعوبة: %d" % pg.locator("#bl li").count())
        pg.select_option("#bdf", ""); pg.select_option("#btop", ""); pg.select_option("#bsub", "")
        pg.fill("#bq", "نبات")
        if pg.locator("#bl li").count() != 1: errs.append("البحث (ومنه بنك المكتبة)")
        pg.check("#bl input"); pg.fill("#bq", "الحليب"); pg.check("#bl input"); shot(pg, "after-bank-picked", False)
        pg.click("#badd"); pg.wait_for_selector("[data-mv]")
        texts = lambda: [t.split(".", 1)[1].strip() for t in pg.locator(".list li .grow").all_inner_texts()]
        a = texts()
        if len(a) != 2: errs.append("لم يُضف سؤالان: %s" % a)
        pg.click("[data-mv='0:1']"); pg.wait_for_selector("[data-mv]")
        if texts() != a[::-1]: errs.append("الترتيب لم يتغير")
        first = texts()[0]
        pg.fill("#qq", "أي حيوان يعطينا الحليب؟"); pg.fill("[data-c='0']", "البقرة"); pg.fill("[data-c='1']", "القط"); pg.click("#add")
        pg.wait_for_selector("text=يوجد سؤال مشابه"); shot(pg, "after-duplicate")
        pg.fill("#qq", "كم رجلاً للقط؟"); pg.fill("[data-c='0']", "أربع"); pg.fill("[data-c='1']", "اثنتان"); pg.click("details:has(#qp) summary"); pg.select_option("#qp", "2"); pg.click("#add")
        pg.wait_for_selector("[data-mv='2:-1']"); shot(pg, "after-list")
        pg.click("#go"); pg.wait_for_selector("#pgo"); shot(pg, "after-preview")
        if pg.locator(".pv").count() != 3 or pg.locator(".pv .x2").count() != 1 or pg.locator(".pv .opt.right").count() != 3: errs.append("المعاينة ناقصة")
        if pg.evaluate("window.sent"): errs.append("أُنشئت الغرفة قبل «ابدأ المنافسة»")
        pg.click("#pback"); pg.wait_for_selector("#go")
        if len(texts()) != 3: errs.append("ضاعت الأسئلة بعد الرجوع")
        pg.click("#go"); pg.click("#pgo"); pg.wait_for_selector(".bigcode")
        sent = pg.evaluate("window.sent")
        q = sent["p_questions"]
        if len(q) != 3 or q[0]["q"] not in first or q[2].get("x2") is not True: errs.append("المُرسل: " + json.dumps(sent, ensure_ascii=False))
        for x in q[:2]:
            if x["choices"][x["answer"]].get("t") not in ("البقرة", "الماء"): errs.append("الإجابة الصحيحة تغيرت بعد الخلط: " + json.dumps(x, ensure_ascii=False))
        cx.close()
        # «مسابقاتي»: البنك و«أسئلتي» والترتيب والمعاينة والتشغيل
        cx, pg = page(b, w, h, {"x2": False, "bank": False}, errs)
        pg.goto(url + "live/host.html?zm=1&b3=1"); pg.wait_for_selector("[data-edit]"); pg.click("[data-edit]"); pg.wait_for_selector("#bank")
        if pg.locator("#qp").count(): errs.append("ظهرت النقاط المضاعفة قبل دعم القاعدة")
        shot(pg, "after-editor")
        pg.click("#bank"); pg.wait_for_selector("#bl li"); pg.click("[data-tab=mine]"); pg.wait_for_selector("#bl li.x, #bl li:has-text('الموزة')"); shot(pg, "after-bank-mine")
        if pg.locator("#bl input:disabled").count() != 2: errs.append("أسئلة المسابقة لا تظهر «مضافة»")
        pg.click("[data-tab=zad]"); pg.wait_for_selector("#bl li:has-text('الحليب')"); pg.fill("#bq", "الحليب"); pg.check("#bl input"); pg.click("#badd")
        pg.wait_for_selector("[data-mv='2:-1']"); pg.click("[data-mv='2:-1']")
        pg.wait_for_function("window.saved && window.saved.p_questions.length===3 && window.saved.p_questions[1].q.includes('الحليب')", timeout=8000)
        pg.click("#pvw"); pg.wait_for_selector("#pgo"); shot(pg, "after-editor-preview")
        if pg.locator(".pv").count() != 3: errs.append("معاينة المحرر")
        pg.click("#pback"); pg.wait_for_selector("#bank"); pg.click("#back"); pg.wait_for_selector("[data-run]:not([disabled])"); pg.click("[data-run]")
        pg.wait_for_selector("#go"); pg.click("#go"); pg.wait_for_selector("#pgo"); shot(pg, "after-run-preview")
        if pg.evaluate("sessionStorage.getItem('ran')"): errs.append("بدأت قبل التأكيد")
        pg.click("#pgo"); pg.wait_for_selector(".bigcode")
        if not pg.evaluate("sessionStorage.getItem('ran')"): errs.append("لم تبدأ")
        cx.close()
        bad += [f"{w}x{h}: {e}" for e in errs]
        print(f"{w}x{h}: {'OK' if not errs else errs}", flush=True)


def real(b, url, out, bad):
    """مضيف وطالبان في غرفة، وغرفة ثانية منفصلة، ثم «مسابقاتي»: حفظ وتشغيل وإعادة وسجل، ثم حذف مسابقة التجربة"""
    def new(w, h):
        pg = b.new_context(viewport={"width": w, "height": h}, locale="ar").new_page()
        pg.on("pageerror", lambda e: bad.append(str(e))); return pg
    def shot(pg, n): pg.screenshot(path=f"{out}/real-{n}.png", full_page=True)
    def check(ok, what):
        print(("OK " if ok else "FAIL ") + what, flush=True)
        if not ok: bad.append(what)
    def join(pg, code, name):
        pg.goto(url + "live/?code=" + code); pg.click("#go"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة", timeout=30000)
    def play(host, kids, total, label, x2=False):
        host.click("[data-a=start]")
        for n in range(total):
            qs = []
            for i, k in enumerate(kids):
                k.wait_for_selector(".opt:not([disabled])", timeout=40000); qs.append(k.inner_text(".q"))
                k.locator(".opt").nth(i).click()
            check(len(set(qs)) == 1 and qs[0] == host.inner_text(".q"), f"{label}: السؤال {n+1} متطابق على الأجهزة")
            host.wait_for_selector("[data-a=next]", timeout=40000)
            if n == 0:
                shot(host, label + "-host-reveal"); kids[0].wait_for_selector("text=مجموع نقاطك", timeout=20000); shot(kids[0], label + "-player-reveal")
                mine = kids[0].inner_text("#app"); theirs = host.inner_text("#app")
                check("تجربة 2" not in mine, f"{label}: الطالب لا يرى نتيجة غيره أثناء المنافسة")
                check("تجربة 1" in theirs and "تجربة 2" in theirs, f"{label}: المضيف يرى الجميع")
                if x2:
                    got = int("".join(c for c in kids[0].inner_text(".pts") if c.isdigit()) or 0)
                    check(got >= 1000, f"{label}: النقاط المضاعفة احتُسبت ({got})")
            host.click("[data-a=next]")
        host.wait_for_selector(".podium", timeout=30000)
        for k in kids:
            k.wait_for_selector(".podium", timeout=30000)
        check("تجربة 1" in kids[1].inner_text("#app"), f"{label}: الترتيب النهائي ظهر للطلاب")
        host.wait_for_timeout(5000); shot(host, label + "-host-ended")

    # ١) أنشئ مسابقة: سؤالان من البنك وسؤال مكتوب، معاينة، ثم منافسة
    host, k1, k2 = new(390, 844), new(820, 1180), new(375, 667)
    host.goto(url + "live/host.html?b3=1"); host.wait_for_selector("#bank", timeout=30000)
    host.fill("#ti", "تجربة آلية"); host.click("#bank"); host.wait_for_selector("#bl input", timeout=40000)
    shot(host, "1-bank")
    host.select_option("#blv", ""); total = int(host.inner_text("#bn").split("·")[0].split(":")[1].strip())
    check(total >= 1500, f"البنك يضم أسئلة المكتبة ({total})")
    host.locator("#bl input").nth(0).check(); host.locator("#bl input").nth(1).check(); host.click("#badd"); host.wait_for_selector("[data-mv]")
    host.fill("#qq", "كم عدد أيام الأسبوع؟"); host.fill("[data-c='0']", "سبعة"); host.fill("[data-c='1']", "خمسة"); host.click("details:has(#qp) summary"); host.select_option("#qp", "2"); host.click("#add"); host.wait_for_selector("[data-mv='2:-1']")
    host.click("[data-mv='2:-1']"); host.click("[data-mv='1:-1']"); shot(host, "2-list")
    host.click("#go"); host.wait_for_selector("#pgo"); shot(host, "3-preview")
    first = host.locator(".pv .q").first.inner_text()
    check(first == "كم عدد أيام الأسبوع؟", "الترتيب ظاهر في المعاينة")
    check(host.locator(".pv").first.locator(".x2").count() == 1, "علامة النقاط المضاعفة في المعاينة")
    host.click("#pgo"); host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip()
    join(k1, code, "تجربة 1"); join(k2, code, "تجربة 2")
    # غرفة ثانية في الوقت نفسه
    other, k3 = new(1280, 800), new(844, 390)
    other.goto(url + "live/host.html?b3=0"); other.wait_for_selector("#qq", timeout=30000)
    other.fill("#ti", "تجربة آلية ٢"); other.fill("#qq", "ما لون السماء؟"); other.fill("[data-c='0']", "أزرق"); other.fill("[data-c='1']", "أحمر"); other.click("#go")
    other.wait_for_selector(".bigcode", timeout=30000); code2 = other.inner_text(".bigcode").strip()
    join(k3, code2, "تجربة 3")
    host.wait_for_selector("text=2 في الغرفة", timeout=30000)
    check("تجربة 3" not in host.inner_text("#app") and "تجربة 1" not in other.inner_text("#app"), "عزل الغرفتين")
    play(host, [k1, k2], 3, "open", x2=True)

    # ٢) «مسابقاتي»: حفظ من البنك، ثم تشغيلان، والسجل يحتفظ بالاثنين
    host = owner = new(390, 844)
    try:
        host.goto(url + "live/host.html?zm=1&b3=1"); host.wait_for_selector("#new", timeout=30000); host.click("#new")
        host.fill("#ti", "تجربة آلية — المرحلة ٣"); host.click("#bank"); host.wait_for_selector("#bl input", timeout=40000)
        host.locator("#bl input").nth(0).check(); host.locator("#bl input").nth(1).check(); host.click("#badd"); host.wait_for_selector("[data-mv]")
        host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000)
        host.reload(); host.wait_for_selector("[data-edit]", timeout=30000); check(True, "الحفظ باقٍ بعد إعادة التحميل")
        host.click("[data-edit]"); host.wait_for_selector("#qq"); host.fill("#ti", "تجربة آلية — بعد التعديل"); host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000)
        host.click("#back"); host.wait_for_selector("text=تجربة آلية — بعد التعديل", timeout=30000); check(True, "التعديل حُفظ")
        host.click("[data-copy]"); host.wait_for_selector("text=أُنشئت نسخة مستقلة", timeout=30000); check(host.locator(".set").count() == 2, "النسخ")
        for round_ in (1, 2):
            if round_ == 2:
                host.goto(url + "live/host.html?zm=1"); host.wait_for_selector("[data-his]", timeout=30000)
            card = host.locator(".set").filter(has_text="تجربة آلية — بعد التعديل").filter(has_not_text="نسخة")
            card.first.locator("[data-run]").click(); host.wait_for_selector("#go"); host.click("#go"); host.wait_for_selector("#pgo", timeout=30000); host.click("#pgo")
            host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip()
            k1, k2 = new(390, 844), new(820, 1180); join(k1, code, "تجربة 1"); join(k2, code, "تجربة 2")
            host.wait_for_selector("text=2 في الغرفة", timeout=30000)
            play(host, [k1, k2], 2, f"set{round_}")
        host.goto(url + "live/host.html?zm=1"); host.wait_for_selector("[data-his]", timeout=30000)
        check("السجل (2)" in host.inner_text("#app"), "السجل يحتفظ بالجولتين")
    finally:
        # تنظيف: حذف مسابقتي التجربة فقط (بمفتاح هذا المتصفح الذي أنشأها)
        pg = owner; pg.goto(url + "live/host.html?zm=1"); pg.wait_for_selector("#new", timeout=30000); pg.wait_for_timeout(2500)
        while pg.locator(".set").count():
            n = pg.locator(".set").count(); d = pg.locator(".set [data-del]").first
            d.click(); d.click(); pg.wait_for_function("n => document.querySelectorAll('.set').length < n", arg=n, timeout=30000)
        check(True, "حُذفت مسابقتا التجربة")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="bank-shots"); ap.add_argument("--real", action="store_true")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch(); (real if a.real else mock)(b, url, a.out, bad); b.close()
    print("\n".join(bad) if bad else "كل الاختبارات ناجحة"); sys.exit(1 if bad else 0)
