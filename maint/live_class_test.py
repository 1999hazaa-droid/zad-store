#!/usr/bin/env python3
"""اختبار «الفصل الجماعي» بعدة أجهزة: معلم وطالبان، ودوال قاعدة البيانات الحقيقية على PostgreSQL محلي.
   sh maint/tests/zcl_db.sh && python3 maint/live_class_test.py [--out class-shots]
   الإشارة اللحظية لا تُحاكى: تُختبر المزامنة بالسؤال الدوري. لا يتصل بقاعدة الموقع."""
import argparse, json, os, sys
import psycopg2
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="class-shots"); ap.add_argument("--chrome")
A = ap.parse_args(); out = A.out; os.makedirs(out, exist_ok=True)
DB = dict(host="127.0.0.1", port=5499, user="postgres", dbname="postgres")
SQL = {"zcl_create": [], "zcl_join": [("p_code", "text"), ("p_name", "text")], "zcl_state": [("p_token", "text"), ("p_since", "bigint")],
       "zcl_ops": [("p_token", "text"), ("p_ops", "jsonb"), ("p_w", "int"), ("p_h", "int")], "zcl_hand": [("p_token", "text"), ("p_up", "boolean")],
       "zcl_answer": [("p_token", "text"), ("p_act", "int"), ("p_choice", "int")], "zcl_host": [("p_token", "text"), ("p_action", "text"), ("p_player", "uuid"), ("p_data", "jsonb")]}
conn = psycopg2.connect(**DB); conn.autocommit = True
cur = conn.cursor(); cur.execute("set role anon")

def call(name, args):
    """تنفيذ الدالة بدور الزائر (anon) كما يفعل الموقع."""
    sig = SQL[name]
    vals = [json.dumps(args.get(k)) if t == "jsonb" and args.get(k) is not None else args.get(k) for k, t in sig]
    cur.execute("select public.%s(%s)" % (name, ",".join("%%s::%s" % t for _, t in sig)), vals)
    return cur.fetchone()[0]

FAKE = """window.supabase={createClient:()=>({
 rpc:(n,a)=>window.zcl(n,a||{}).then(r=>r.__net?{data:null,error:{code:'',message:'Failed to fetch'}}:{data:r.data,error:null}),
 channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}})};"""
bad, base = [], serve()

admin = psycopg2.connect(**DB); admin.autocommit = True

def drawn():
    """عناصر الطلاب الباقية في القاعدة."""
    q = admin.cursor(); q.execute("select count(*) from private.zcl_items where owner is not null and data is not null"); return q.fetchone()[0]

def ok(c, msg):
    if not c: bad.append(msg)

class Device:
    def __init__(self, br, w, h, tag):
        self.net = True; self.tag = tag
        self.cx = br.new_context(viewport={"width": w, "height": h}, locale="ar", has_touch=w < 1300)
        self.pg = pg = self.cx.new_page(); self.errs = []
        pg.on("pageerror", lambda e: self.errs.append(str(e)))
        pg.on("response", lambda r: self.errs.append("404 " + r.url) if r.status >= 400 else None)
        pg.route("**/*", route)
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE))
        pg.expose_function("zcl", lambda n, a: {"data": call(n, a)} if self.net else {"__net": True})
        pg.goto(base + "class/", wait_until="load"); pg.wait_for_timeout(400)
    def click(self, s): self.pg.click(s, timeout=6000)
    def items(self):
        """عدد ما على السبورة كما يراه هذا الجهاز (لقطة من مساحة الرسم)."""
        return self.pg.evaluate("""()=>{const c=document.getElementById('wbc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>0)n++;return n}""")
    def drag(self, a, b):
        q = self.pg.locator("#wbc").bounding_box(); m = self.pg.mouse
        m.move(q["x"] + a[0] * q["width"], q["y"] + a[1] * q["height"]); m.down(); m.move(q["x"] + b[0] * q["width"], q["y"] + b[1] * q["height"], steps=8); m.up()
    def wait(self, js, what, t=9000):
        try: self.pg.wait_for_function(js, timeout=t)
        except Exception: bad.append(f"{self.tag}: {what}")
    def shot(self, n): self.pg.screenshot(path=f"{out}/{n}.png")
    def layout(self, where):
        res = self.pg.evaluate("""()=>{const o=[];for(const b of document.querySelectorAll('#lv button,#wb button,.lv-shade button,.cl-lesson')){const q=b.getBoundingClientRect();
          if(!q.width||getComputedStyle(b).visibility=='hidden'||b.closest('.wb-opts'))continue;
          if(q.width<43.5||q.height<43.5)o.push('زر صغير '+(b.textContent||b.getAttribute('aria-label')));
          if((q.right>innerWidth+1||q.left<-1)&&!b.closest('.wb-opts'))o.push('زر خارج الشاشة '+b.textContent)}
          if(document.documentElement.scrollWidth>innerWidth+1)o.push('تمرير أفقي');
          const c=document.getElementById('wbc'),r=c&&c.getBoundingClientRect();
          return {o,board:r&&r.width?[Math.round(100*r.width/innerWidth),Math.round(100*r.height/innerHeight)]:null}}""")
        bad.extend(f"{self.tag} {where}: {x}" for x in res["o"]); return res["board"]

def enter(s, code, name):
    s.pg.evaluate("localStorage.setItem('hg_cur','اسم من الألعاب')"); s.click("#group"); s.click("#lv >> text=أنا طالب")
    assert s.pg.input_value("#lv-name") == "", "حقل اسم الطالب يجب أن يبقى فارغًا"
    s.pg.fill("#lv-code", code); s.pg.fill("#lv-name", name); s.click("#lv >> text=ادخل")

def scenario(br, engine, tw, th, sw, sh, full):
    tag = f"{engine} معلم{tw}x{th} طالب{sw}x{sh}"
    T = Device(br, tw, th, tag + " المعلم"); S1 = Device(br, sw, sh, tag + " طالب١"); S2 = Device(br, sh, sw, tag + " طالب٢")
    n = f"{engine}-live-{tw}x{th}"
    T.click("#group"); T.shot(n + "-1-entry") if full else None; T.click("#lv >> text=أنا المعلم")
    T.pg.wait_for_selector(".lv-code b", timeout=8000); code = T.pg.inner_text(".lv-code b")
    ok(len(code) == 6 and code.isdigit(), tag + ": رمز الدخول " + code)
    T.wait("()=>document.querySelector('.lv-status').textContent.includes('الفصل جاهز')", "حالة: الفصل جاهز")
    # رمز خاطئ ثم انضمام
    enter(S1, "000000" if code != "000000" else "111111", "سالم")
    S1.wait("()=>document.querySelector('.lv-err')&&document.querySelector('.lv-err').textContent.includes('غير صحيح')", "رسالة الرمز الخاطئ")
    S1.pg.fill("#lv-code", code); S1.pg.fill("#lv-name", "سالم"); S1.click("#lv >> text=ادخل"); S1.pg.wait_for_selector(".lv-bar", timeout=8000)
    enter(S2, code, "مريم"); S2.pg.wait_for_selector(".lv-bar", timeout=8000)
    T.wait("()=>/الطلاب ٢/.test(document.querySelector('.lv-bar').textContent)", "ظهور طالبين")
    T.wait("()=>document.querySelector('.lv-status').textContent.includes('ينضمون')", "حالة: ينضمون")
    T.click("#wb >> text=ابدأ الدرس"); S1.wait("()=>document.querySelector('.lv-status').textContent.includes('الدرس جارٍ')", "حالة: الدرس جارٍ")
    # مزامنة السبورة: خط وشكل ونص
    ok(S1.items() == 0, tag + ": سبورة الطالب ليست فارغة")
    T.drag((.15, .2), (.85, .2)); S1.wait("()=>{const c=document.getElementById('wbc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=16)if(d[i]>0)return true}", "لم يصل الرسم للطالب")
    T.click("#wb [data-tool=shape]"); T.click("#wb [aria-label='دائرة']"); T.drag((.3, .35), (.7, .6))
    T.click("#wb [data-tool=cards]"); T.click("#wb [aria-label='أ']"); T.pg.wait_for_timeout(2600); S2.pg.wait_for_timeout(2600)
    base1 = S1.items(); ok(base1 > 100 and S2.items() > 100, tag + ": المحتوى لم يصل للطالبين")
    ok(not S1.pg.locator("#wb .wb-tools").is_visible(), tag + ": أدوات ظاهرة لطالب بلا إذن")
    S1.drag((.1, .8), (.9, .8)); S1.pg.wait_for_timeout(2600); ok(abs(S1.items() - base1) < base1 * .05, tag + ": طالب بلا إذن غيّر سبورته")
    for d_, who in ((T, "المعلم"), (S1, "الطالب")):
        b = d_.layout("السبورة"); ok(b and b[0] >= 70 and b[1] >= 45, f"{tag} {who}: سبورة صغيرة {b}")
    T.shot(n + "-2-teacher-board"); S1.shot(n + "-3-student-board")
    # رفع اليد والسماح
    S1.click("#wb >> text=ارفع يدك"); T.wait("()=>document.querySelector('.lv-bar').textContent.includes('✋١')", "اليد لم تظهر للمعلم")
    T.click("#wb >> text=الطلاب"); T.layout("الطلاب"); T.shot(n + "-4-people")
    T.click(".lv-person[data-name='سالم'] >> text=اسمح بالرسم"); T.click(".lv-shade >> text=إغلاق")
    S1.wait("()=>document.querySelector('.lv-bar').textContent.includes('يمكنك الرسم')", "لم يصله الإذن")
    k0 = drawn(); t0 = T.items(); S1.drag((.25, .5), (.75, .52)); T.pg.wait_for_timeout(3500); ok(drawn() == k0 + 1 and T.items() != t0, f"{tag}: رسم الطالب المسموح لم يصل للمعلم ({drawn() - k0})")
    ok(not S1.pg.locator("#wb [data-tool=erase]").is_visible(), tag + ": ممحاة ظاهرة للطالب")
    t1 = T.items(); S1.click("#wb [aria-label='تراجع']"); T.pg.wait_for_timeout(3500); ok(drawn() == k0 and T.items() != t1, f"{tag}: تراجع الطالب ({t0},{t1},{T.items()})")
    T.click("#wb >> text=الطلاب"); T.click(".lv-person[data-name='سالم'] >> text=أوقف الرسم"); T.click(".lv-shade >> text=إغلاق")
    S1.wait("()=>!document.querySelector('.lv-bar').textContent.includes('يمكنك الرسم')", "لم يُسحب الإذن")
    # سؤال وإجابات
    T.click("#wb .lv-bar >> text=سؤال"); T.click(".lv-shade >> text=عدّ"); T.layout("السؤال"); T.shot(n + "-5-ask"); T.click(".lv-shade >> text=أرسل للطلاب")
    S1.pg.wait_for_selector(".lv-panel .lv-choice", timeout=9000); S2.pg.wait_for_selector(".lv-panel .lv-choice", timeout=9000)
    ok(S1.pg.locator(".lv-panel .lv-choice.yes").count() == 0, tag + ": الإجابة ظاهرة قبل الكشف")
    S1.layout("سؤال الطالب"); S1.shot(n + "-6-student-question")
    S1.click(".lv-panel .lv-choice >> nth=0")
    # انقطاع: طالب٢ يفقد الاتصال ثم يعود
    S2.net = False; S2.wait("()=>document.querySelector('.lv-status').textContent.includes('الاتصال ضعيف')", "حالة: الاتصال ضعيف", 15000)
    S2.click(".lv-panel .lv-choice >> nth=1"); T.drag((.2, .9), (.5, .92)); S2.net = True
    S2.wait("()=>document.querySelector('.lv-status').textContent.includes('الدرس جارٍ')", "لم يعد الاتصال")
    S2.wait("()=>!document.querySelector('.lv-panel .lv-choice').disabled", "زر الإجابة لم يعد بعد الانقطاع")
    S2.click(".lv-panel .lv-choice >> nth=1")
    T.wait("()=>document.querySelector('.lv-panel').textContent.includes('أجاب ٢ من ٢')", "الإجابات لم تصل")
    T.layout("نتائج"); T.shot(n + "-7-results"); T.click("#wb >> text=اكشف الإجابة")
    S1.wait("()=>document.querySelector('.lv-panel .lv-choice.yes')", "لم تُكشف الإجابة")
    # إعادة تحميل الطالب: يعود ويستلم الحالة
    S1.pg.reload(wait_until="load"); S1.pg.wait_for_timeout(400); S1.click("#group"); S1.click("#lv >> text=ارجع إلى الفصل")
    S1.wait("()=>document.querySelector('.lv-panel .lv-choice.mine')", "إجابتي لم تعد بعد إعادة التحميل")
    S1.pg.wait_for_timeout(1500); ok(S1.items() > 100, tag + ": السبورة لم تعد بعد إعادة التحميل")
    # زر الرجوع في الهاتف أثناء الفصل لا يخرج منه
    for d_ in (T, S1):
        for _ in range(3): d_.pg.go_back(); d_.pg.wait_for_timeout(300)
        ok(d_.pg.locator(".lv-bar").is_visible() and d_.pg.url.endswith("class/"), d_.tag + ": زر الرجوع أخرج من الفصل")
    # سبورة المعلم الشخصية لا تتأثر، ثم الإنهاء
    T.click("#wb >> text=أغلق السؤال")
    T.click("#wb .lv-bar >> text=الطلاب"); T.click(".lv-shade >> text=أخرج >> nth=1"); T.click(".lv-shade .ls-chip.danger")
    S2.wait("()=>document.querySelector('#lv').textContent.includes('أخرجك المعلم')", "رسالة الإخراج")
    T.click("#wb .lv-bar >> text=إنهاء"); T.click(".lv-shade >> text=أنهِ الفصل")
    S1.wait("()=>document.querySelector('#lv').textContent.includes('أنهى المعلم')", "رسالة انتهاء الفصل"); T.wait("()=>document.querySelector('#lv').textContent.includes('أنهيت الفصل')", "انتهاء عند المعلم")
    S1.shot(n + "-8-ended")
    S1.click("#lv >> text=حسنًا"); enter(S1, code, "سالم")
    S1.wait("()=>document.querySelector('.lv-err')&&document.querySelector('.lv-err').textContent.includes('انتهى')", "الدخول بعد الإغلاق")
    ok(T.pg.evaluate("localStorage.getItem('zad_class_wb_auto')") in (None,) or "items\":[]" in T.pg.evaluate("localStorage.getItem('zad_class_wb_auto')"), tag + ": سبورة الفصل حُفظت فوق الشخصية")
    S1.click("#lv .ls-link"); S1.click("#lv >> text=رجوع للفصل"); S1.pg.wait_for_timeout(500); ok(S1.pg.locator("#lv").is_hidden() and S1.pg.url.endswith("class/"), tag + ": رجوع للفصل"); S1.click("#group"); S1.pg.go_back(); S1.pg.wait_for_timeout(400)
    ok(S1.pg.locator("#lv").is_hidden() and S1.pg.url.endswith("class/"), tag + ": زر الرجوع لا يغلق شاشة الفصل الجماعي")
    for d_ in (T, S1, S2): bad.extend(f"{d_.tag}: {e}" for e in d_.errs); d_.cx.close()

with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        pairs = [(390, 844, 375, 667), (820, 1180, 390, 844), (1366, 768, 844, 390), (844, 390, 744, 1133), (1180, 820, 1920, 1080)]
        for i, (tw, th, sw, sh) in enumerate(pairs):
            cur.execute("reset role; delete from private.zcl_events; set role anon")
            try: scenario(br, engine, tw, th, sw, sh, i == 0)
            except Exception as e: bad.append(f"{engine} {tw}x{th}: توقف الاختبار: {str(e)[:400]}")
            print(engine, f"معلم {tw}x{th} طالب {sw}x{sh}", "done", flush=True)
        br.close()
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
