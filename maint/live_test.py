#!/usr/bin/env python3
"""تجربة «تحدي زاد المباشر» المخفية (live/).
  python3 maint/live_test.py [--out live-shots]          بيانات وهمية: كل الحالات على 8 مقاسات
  python3 maint/live_test.py --open             مضيف وثلاثة مشاركين في غرفة حقيقية
  ZC_CODE=123456 python3 maint/live_test.py --real       طفلان حقيقيان يدخلان غرفة حقيقية (المقدم يتحكم من خارج الاختبار)"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

Q = {"t": "mc", "q": "ما لون الموزة؟", "img": "1f34c", "choices": [{"t": "أخضر", "i": "rd_circle_green"}, {"t": "أصفر", "i": "rd_circle_yellow"}, {"t": "أحمر", "i": "rd_circle_red"}]}
ME = {"w1": 0, "w2": 0, "num": 1, "avatar": 0, "score": 990}
TS = [{"team": 1, "score": 745, "n": 2}, {"team": 2, "score": 700, "n": 1}]
TOP = [dict(ME), {"w1": 1, "w2": 9, "num": 2, "avatar": 1, "score": 700}, {"w1": 8, "w2": 9, "num": 3, "avatar": 2, "score": 500}]
AS = {"t": "au", "q": "استمع إلى المقدّم: من صاحب هذا الصوت؟", "choices": [{"i": "1f431", "nm": "القطة"}, {"i": "1f404", "nm": "البقرة"}, {"i": "1f418", "nm": "الفيل"}, {"i": "1f981", "nm": "الأسد"}]}
AL = {"t": "au", "q": "استمع إلى المقدّم، ثم اختر الحرف", "choices": [{"t": "ج"}, {"t": "ر"}, {"t": "ل"}]}
base = {"teams": 2, "my_team": 1, "approved": True, "cur": 0, "total": 10, "me": ME}
CHILD = {
    "wait": dict(base, status="lobby", approved=False, cur=-1),
    "question": dict(base, status="question", question=Q, my_choice=None, seconds=20, left_ms=15000),
    "reveal": dict(base, status="reveal", question=Q, my_choice=1, answer=1, points=990, rank=1, top=TOP, team_scores=TS, why="الموزة صفراء."),
    "ended": dict(base, status="ended", rank=1, top=TOP, team_scores=TS),
    "lobby": dict(base, status="lobby", cur=-1),
    "sound": dict(base, status="question", question=AS, my_choice=None, seconds=20, left_ms=15000),
    "letter": dict(base, status="question", question=AL, my_choice=None, seconds=20, left_ms=15000),
    "paused": dict(base, status="paused"),
}
PL = [dict(p, id=str(i), approved=i < 2, team=i % 2 + 1) for i, p in enumerate(TOP)]
hb = {"room": "r", "code": "482915", "locked": False, "cur": 0, "total": 10, "seconds": 20, "q_started": "2099-01-01T00:00:00Z", "players": PL, "answered": 0}
HOST = {
    "setup": None,
    "lobby": dict(hb, status="lobby", cur=-1),
    "question": dict(hb, status="question", question=Q),
    "reveal": dict(hb, status="reveal", team_scores=TS, question=Q, answer=1, why="الموزة صفراء."),
    "ended": dict(hb, status="ended", team_scores=TS),
    "sound": dict(hb, status="question", question=AS),
    "letter": dict(hb, status="question", question=AL),
    "history": "history",
    "paused": dict(hb, status="paused", question=Q),
}
FAKE = """const S=%s;
const HIS=[{ended_at:"2026-12-27T06:00:00Z",label:"الصف الأول · سهل",teams:2,played:2,players:[{w1:0,w2:0,num:1,avatar:0,team:1,score:990,correct:2},{w1:1,w2:9,num:2,avatar:1,team:2,score:700,correct:1}],questions:[{q:"ما لون الموزة؟",answered:2,correct:2}]}];
const res=d=>Promise.resolve({data:d,error:null});
const MQ=[{id:'q1',level:'g1',answer:1,why:'',body:{t:'mc',q:'ما عاصمة سلطنة عُمان؟ سؤال طويل للتأكد من التفاف النص',choices:[{t:'صلالة'},{t:'مسقط'}]}}];
let saved=null;
const sb={storage:{from:()=>({upload:(n)=>{saved=n;return res({})}})},rpc:(n,a)=>res(n==='zc_q_list'?MQ:n==='zc_q_save'?(MQ.unshift({id:'q2',sec:a.p_seconds,level:a.p_level,answer:a.p_answer,why:a.p_why,body:{t:'mc',q:a.p_q,img:a.p_img,choices:a.p_choices}}),{id:'q2'}):n==='is_admin'?true:n==='zc_open_create'?(window.sent=a,{token:'r',code:'482915',room:'x',total:1}):n==='zc_h'?(a.p_op==='zc_host_state'||a.p_op==='zc_host'?S:a.p_op==='zc_audio'?['v/sound.q','s/cat']:{}):n==='zc_games_list'?[{slug:'g1_living',title:'الكائنات الحية',descr:'النباتات والحيوانات وما تحتاج إليه',level:'g1',subject:'العلوم',cover:'1f98b',n:30},{slug:'g2_add',title:'جمع وطرح حتى ١٠٠',descr:'مسائل قصيرة وسريعة',level:'g2',subject:'الرياضيات',cover:'1f34e',n:25},{slug:'g3_words',title:'مفردات وقراءة',descr:'معاني الكلمات وأضدادها',level:'g3',subject:'اللغة العربية',cover:'1f4da',n:25},{slug:'a5_safe',title:'أخلاقي وسلامتي',descr:'مواقف من البيت والمدرسة',level:'a5',subject:'القيم والمهارات الحياتية',cover:'1f388',n:34}]:n==='zc_open_game'?(window.opened=a,{token:'r',code:'482915',room:'x',total:10}):n==='zc_join'?{token:'x',topic:'y'}:n==='zc_audio'?['v/sound.q','s/cat']:n==='zc_history'?HIS:n==='zc_code_list'?[{id:'1',kind:'teacher',label:'الأولى ب',active:true,expires_at:'2027-03-01T00:00:00Z'},{id:'2',kind:'family',label:'',active:false,expires_at:'2027-01-01T00:00:00Z'}]:n==='zc_code_create'?{code:'ABCDE23456'}:S),auth:{getUser:()=>res({user:{id:'u'}})},
 from:()=>({select:()=>({eq:()=>res([{slug:'a',difficulty:'easy',levels:['g1','a4'],questions:[{t:'mc'}]}])})}),
 channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}};
"""
CHECK = """() => { const vw = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push('تمرير أفقي');
  for (const e of document.querySelectorAll('#app button,#app span,#app .q,#app .step,#app li,#app .bigcode,#app select,#app img')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) out.push('خارج الشاشة ' + e.className);
    if (e.matches('button,select,input:not([type=radio]):not([type=checkbox])') && e.closest('.zds-form,.zds-home,.zds-detail,.zds-play') && r.height < 43.5) out.push('زر صغير ' + (e.textContent || e.id || e.tagName).slice(0, 20) + ' ' + Math.round(r.height));
    if (e.tagName === 'BUTTON' && !e.querySelector('.zfx-star') && e.scrollWidth > e.clientWidth + 2) out.push('نص مقصوص ' + e.textContent);
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth) out.push('صورة مفقودة ' + e.src); }
  return [...new Set(out)]; }"""


def ds_on(b):
    """ZADDS=1: نفس التجارب على معاينة معيار زاد"""
    if not os.environ.get("ZADDS"): return
    orig = b.new_context
    def make(**kw):
        cx = orig(**kw); cx.add_init_script("sessionStorage.setItem('zad-ds','1')"); return cx
    b.new_context = make


def mock(b, base_url, out, bad):
    for w, h in SIZES:
        for who, states in (("child", CHILD), ("host", HOST)):
            for name, s in states.items():
                cx = b.new_context(viewport={"width": w, "height": h}, locale="ar")
                pg = cx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                heard = []
                pg.on("request", lambda r: heard.append(r.url) if ".mp3" in r.url else None)
                pg.route("**/*", route)
                fake = FAKE % json.dumps(s)
                if who == "child":
                    pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
                    cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
                else:
                    pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
                    if isinstance(s, dict) or s == "history": pass
                    if isinstance(s, dict): cx.add_init_script("localStorage.setItem('zc-own', JSON.stringify({token:'r',at:Date.now()}));sessionStorage.setItem('zc-own-tab','1')")
                pg.goto(base_url + "live/" + ("" if who == "child" else "host.html"))
                pg.wait_for_timeout(5200 if name == 'ended' else 900)
                if name == 'history':
                    pg.click('#his'); pg.wait_for_selector('details'); pg.click('summary'); pg.wait_for_timeout(300)
                if who == "host" and name == "sound":
                    pg.click("#play"); pg.wait_for_timeout(9000)
                    got = " ".join(heard)
                    if "v/sound.q.mp3" not in got or "s/cat.mp3" not in got: errs.append("لم يُشغّل التسجيلان: " + got)
                problems = pg.evaluate(CHECK) + errs
                if problems: bad.append(f"{who} {name} {w}x{h}: {problems}")
                pg.screenshot(path=f"{out}/{who}-{name}-{w}x{h}.png", full_page=True)
                cx.close()
        cx = b.new_context(viewport={"width": w, "height": h}); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body="window.ATHR_SUPABASE_URL='https://x.invalid';window.ATHR_SUPABASE_PUBLISHABLE_KEY='x';"))
        data = [{"levels": ["a2", "a3"], "questions": [{"t": "pic", "q": "أين اللون الأحمر؟", "o": ["rd_circle_red", "rd_circle_blue", "rd_circle_green"], "nm": ["أحمر", "أزرق", "أخضر"]}]}]
        pg.route("**/rest/v1/qz_quizzes*", lambda r: r.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps(data)))
        pg.goto(base_url + "live/family.html"); pg.wait_for_selector("[data-l]")
        bad += [f"family {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/family-home-{w}x{h}.png", full_page=True)
        pg.click("[data-l=a3]"); pg.locator(".opt:has-text('أزرق')").click(); pg.wait_for_selector("text=حاول مرة أخرى")
        pg.locator(".opt:has-text('أحمر')").click(); pg.wait_for_selector("text=أحسنت"); pg.wait_for_timeout(5000)
        bad += [f"family-q {w}x{h}: {p}" for p in pg.evaluate(CHECK) + errs]
        pg.screenshot(path=f"{out}/family-question-{w}x{h}.png", full_page=True)
        # لعبة من المكتبة للأعمار ١–٣ في وضع العائلة (?g=)
        lib = {"title": "أصدقائي الحيوانات", "questions": [{"t": "mc", "q": "أين القطة؟", "answer": 0, "choices": [{"i": "1f431"}, {"i": "1f418"}]}]}
        pg.route("**/rest/v1/rpc/zc_family_game", lambda r: r.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"}, body=json.dumps(lib)))
        pg.goto(base_url + "live/family.html?g=a1_animals"); pg.click("#go"); pg.wait_for_selector(".opt img"); pg.wait_for_timeout(500)
        bad += [f"family-lib {w}x{h}: {p}" for p in pg.evaluate(CHECK) + errs]
        pg.screenshot(path=f"{out}/family-lib-{w}x{h}.png", full_page=True)
        pg.locator(".opt:has(img[src*='1f431'])").click(); pg.wait_for_selector("text=أحسنت")
        pg.click("text=التالي"); pg.wait_for_selector("#again")
        cx.close()
        # العودة بعد إغلاق الصفحة
        for name, st, want in (("resume", CHILD["question"], "#resume"), ("resume-ended", CHILD["ended"], "#join")):
            cx = b.new_context(viewport={"width": w, "height": h}); pg = cx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % json.dumps(st) + "window.supabase={createClient:()=>sb};"))
            cx.add_init_script("if(!localStorage.getItem('zc-t')){localStorage.setItem('zc-t','1');localStorage.setItem('zc-resume', JSON.stringify({token:'x',topic:'y',at:Date.now()}))}")
            pg.goto(base_url + "live/"); pg.wait_for_selector(want, timeout=10000)
            bad += [f"{name} {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
            pg.screenshot(path=f"{out}/child-{name}-{w}x{h}.png", full_page=True)
            if name == "resume":
                pg.click("#resume"); pg.wait_for_selector(".opt:not([disabled])")
                pg2 = cx.new_page(); pg2.route("**/*", route)
                pg2.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % json.dumps(st) + "window.supabase={createClient:()=>sb};"))
                pg2.goto(base_url + "live/"); pg2.click("#fresh"); pg2.wait_for_selector("#join")
                if pg2.evaluate("localStorage.getItem('zc-resume')"): errs.append("لم تُمسح التذكرة بعد دخول جديد")
            bad += [f"{name} {w}x{h}: {e}" for e in errs]
            cx.close()
        # أنشئ مسابقة: زائر بلا دخول يكتب سؤالين بصورة ثم يبدأ
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % json.dumps(HOST["lobby"]) + "sb.auth.getUser=()=>res({user:null});window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        pg.goto(base_url + "live/host.html"); pg.wait_for_selector("#qq")
        if pg.locator("#key").count() or pg.locator("#his").count(): errs.append("ظهر كود أو أزرار المدير للزائر")
        bad += [f"create {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-create-{w}x{h}.png", full_page=True)
        pg.click("#go"); pg.wait_for_selector("text=اكتب سؤالاً واحداً")
        pg.fill("#ti", "مسابقة العائلة"); pg.fill("#qq", "أي فاكهة لونها أصفر؟"); pg.fill("[data-c='0']", "التفاح"); pg.fill("[data-c='1']", "الموز"); pg.check("input[name=ok][value='1']")
        pg.click("[data-pic='q']"); pg.wait_for_selector(".pics")
        bad += [f"pics {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-pics-{w}x{h}.png")
        pg.click("[data-code='1f34c']"); pg.wait_for_selector("#qq")
        if pg.input_value("#qq") != "أي فاكهة لونها أصفر؟" or not pg.is_checked("input[name=ok][value='1']"): errs.append("ضاع ما كُتب بعد اختيار الصورة")
        pg.click("#add"); pg.wait_for_selector("text=السؤال 2")
        pg.reload(); pg.wait_for_selector("text=السؤال 2")
        pg.fill("#qq", "كم عدد أيام الأسبوع؟"); pg.fill("[data-c='0']", "سبعة"); pg.fill("[data-c='1']", "خمسة")
        pg.click("#more summary"); pg.select_option("#tm2", "2")
        bad += [f"create2 {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-create-filled-{w}x{h}.png", full_page=True)
        pg.click("#go"); pg.wait_for_selector("#pgo")
        bad += [f"preview {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-preview-{w}x{h}.png", full_page=True)
        pg.click("#pgo"); pg.wait_for_selector(".bigcode")
        got = pg.evaluate("window.sent")
        if got["p_title"] != "مسابقة العائلة" or len(got["p_questions"]) != 2 or got["p_questions"][0]["answer"] != 1 or got["p_questions"][0].get("img") != "1f34c": errs.append("المُرسل خطأ: " + json.dumps(got, ensure_ascii=False))
        pg.evaluate("sessionStorage.clear()"); pg.reload(); pg.wait_for_selector("#cont")
        bad += [f"reopen {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-reopen-{w}x{h}.png", full_page=True)
        pg.click("#other"); pg.wait_for_selector("#go"); pg.click("[data-m='bank']"); pg.wait_for_selector("#lv")
        bad += [f"bank {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-bank-{w}x{h}.png", full_page=True)
        pg.click("#go"); pg.wait_for_selector(".bigcode")
        if pg.evaluate("window.sent.p_level") != "g1": errs.append("مستوى البنك لم يُرسل")
        bad += [f"create {w}x{h}: {e}" for e in errs]
        cx.close()
        # أسئلتي المحفوظة للمدير: كتابة ورفع صورة، ثم استيرادها
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % "{}" + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        pg.goto(base_url + "live/host.html"); pg.wait_for_selector("#myq")
        pg.click("#imp"); pg.check("[data-k='0']"); pg.click("#ok"); pg.wait_for_selector("text=السؤال 2")
        pg.click("#myq"); pg.wait_for_selector("#qq")
        pg.fill("#qq", "أي فاكهة لونها أصفر؟"); pg.fill("[data-c='0']", "التفاح"); pg.fill("[data-c='1']", "الموز"); pg.check("input[name=ok][value='1']")
        bad += [f"questions {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-questions-{w}x{h}.png", full_page=True)
        pg.select_option("#qt", "10"); pg.click("#qs"); pg.wait_for_selector("text=حُفظ السؤال")
        if pg.evaluate("MQ[0].sec") != 10: errs.append("وقت السؤال لم يُرسل")
        pg.click("[data-pic='q']"); pg.wait_for_selector("#up", state="attached")
        png = pg.screenshot()
        pg.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}]); pg.wait_for_selector("#qq")
        if not str(pg.evaluate("saved")).startswith("zc/"): errs.append("لم تُرفع الصورة")
        bad += [f"questions {w}x{h}: {e}" for e in errs]
        cx.close()
        # البداية: خياران، ثم الرمز (خطأ ثم صحيح)، ثم الشخصية
        cx = b.new_context(viewport={"width": w, "height": h}); pg = cx.new_page(); errs = []; pg.route("**/*", route)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body="let n=0;const sb={rpc:(f)=>Promise.resolve({data:f==='zc_check'?(n++?{ok:true}:{error:'not_found'}):{},error:null})};window.supabase={createClient:()=>sb};"))
        pg.goto(base_url + "live/"); pg.wait_for_selector("#join")
        if pg.locator("a.make[href='host.html']").count() != 1: errs.append("لا زر إنشاء")
        bad += [f"start {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-start-{w}x{h}.png", full_page=True)
        pg.click("#join"); pg.fill("#code", "123456"); pg.click("#go"); pg.wait_for_selector("text=الرمز غير صحيح")
        bad += [f"join {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-join-{w}x{h}.png", full_page=True)
        pg.fill("#code", "123456"); pg.click("#go"); pg.wait_for_selector("#nm")
        bad += [f"pick {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-pick-{w}x{h}.png", full_page=True)
        pg.goto(base_url + "live/?code=482915"); pg.wait_for_selector("#code")
        if pg.input_value("#code") != "482915": errs.append("رمز الرابط لم يُملأ")
        bad += [f"start {w}x{h}: {e}" for e in errs]
        cx.close()
        # المكتبة: ظاهرة للزوار من صفحة البداية، وفيها بطاقة ثم تفاصيل ثم غرفة المضيف
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        cx.add_init_script("sessionStorage.setItem('zad-ds','0')")  # مكتبة معيار زاد يفحصها ds_test.py
        fake = FAKE % json.dumps(HOST["lobby"])
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=""))
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        pg.goto(base_url + "live/"); pg.wait_for_selector("#join"); pg.wait_for_timeout(500)
        if not pg.locator(".game").count(): errs.append("المكتبة لا تظهر للزوار")
        pg.goto(base_url + "live/?lib=1"); pg.wait_for_selector(".game"); pg.wait_for_timeout(600)
        bad += [f"lib {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-library-{w}x{h}.png", full_page=True)
        # التصفية: العمر ثم الصف ثم المادة ثم البحث
        count = lambda: pg.locator(".game").count()
        if count() != 1: errs.append("حسب العمر: %d" % count())
        pg.click("[data-lv='a2']"); pg.wait_for_selector(".lempty a[href='family.html']")
        pg.click("[data-by='g']")
        if count() != 3: errs.append("حسب الصف: %d" % count())
        if pg.locator("#llv button").count() != 5: errs.append("أزرار الصفوف")
        pg.wait_for_timeout(600); bad += [f"lib-grades {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-library-grades-{w}x{h}.png", full_page=True)
        pg.click("[data-lv='g4']"); pg.wait_for_selector(".lempty"); pg.wait_for_timeout(500)
        pg.screenshot(path=f"{out}/child-library-empty-{w}x{h}.png", full_page=True)
        pg.click("#llv [data-lv='']"); pg.click("[data-sub='الرياضيات']")
        if count() != 1: errs.append("المادة: %d" % count())
        pg.click("#lsub [data-sub='']"); pg.fill("#lq", "اخلاقى")
        if count() != 1 or "أخلاقي" not in pg.inner_text("#lg"): errs.append("البحث")
        bad += [f"lib-search {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-library-search-{w}x{h}.png", full_page=True)
        pg.fill("#lq", ""); pg.click("[data-by='g']")
        pg.click("[data-g='0']"); pg.wait_for_selector("#gstart"); pg.wait_for_timeout(600)
        bad += [f"lib-detail {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-library-detail-{w}x{h}.png", full_page=True)
        pg.click("#gstart"); pg.wait_for_url("**/host.html"); pg.wait_for_selector(".bigcode")
        bad += [f"lib {w}x{h}: {e}" for e in errs]
        cx.close()
        # لعبة عمر سنة تفتح غرفة جماعية، ووضع العائلة باقٍ خياراً ثانياً
        for q in ("",):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            small = FAKE % json.dumps(HOST["lobby"]) + "const r0=sb.rpc;sb.rpc=(n,a)=>n==='zc_games_list'?res([{slug:'a1_animals',title:'أصدقائي الحيوانات',descr:'أين الحيوان؟',level:'a1',subject:'العلوم',cover:'1f431',n:28}]):r0(n,a);"
            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=""))
            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=small + "window.supabase={createClient:()=>sb};window.athrLoadSupabase=()=>Promise.resolve(sb);"))
            pg.goto(base_url + "live/" + q); pg.wait_for_selector("[data-g='0']"); pg.click("[data-g='0']")
            pg.wait_for_selector("#gstart"); pg.wait_for_timeout(600)
            if pg.input_value("#gs") != "0" or pg.input_value("#gn") != "5": errs.append("افتراضات الصغار")
            if not pg.locator("a[href='family.html?g=a1_animals']").count(): errs.append("اختفى وضع العائلة")
            bad += [f"small-detail {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
            pg.screenshot(path=f"{out}/child-small-detail-{w}x{h}.png", full_page=True)
            pg.click("#gstart"); pg.wait_for_url("**/host.html")
            bad += [f"small{q} {w}x{h}: {e}" for e in errs]
            cx.close()
        # «اكتب اسمك»، ونتيجة الطالب وحده بعد السؤال، وتفاصيل الجميع للمنشئ، ثم النهائية
        named = [dict(PL[0], nick="سالم", choice=1, correct=True, points=990), dict(PL[1], nick="مريم الشجاعة الصغيرة", approved=True, choice=0, correct=False, points=0), dict(PL[2], nick="Ali", approved=True, choice=None, correct=None, points=0)]
        mine = dict(ME, nick="سالم")
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body="const sb={rpc:(n,a)=>{if(n==='zc_join_named')window.sentName=a.p_name;return Promise.resolve({data:n==='zc_check'?{ok:true}:n==='zc_join_named'?{token:'x',topic:'y'}:%s,error:null})},channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}};window.supabase={createClient:()=>sb};" % json.dumps(dict(CHILD["lobby"], me=mine, teams=0))))
        pg.goto(base_url + "live/?code=482915&new=1"); pg.wait_for_selector("#code"); pg.click("#go"); pg.wait_for_selector("#nm")
        if pg.locator(".av").count() or pg.locator("#re").count(): errs.append("بقيت الشخصيات أو الأسماء المستعارة")
        bad += [f"name {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/new-name-{w}x{h}.png", full_page=True)
        pg.fill("#nm", "سالم"); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة")
        if pg.evaluate("window.sentName") != "سالم": errs.append("الاسم لم يُرسل")
        bad += [f"name {w}x{h}: {e}" for e in errs]
        cx.close()
        for name, st in (("reveal", dict(CHILD["reveal"], me=mine, teams=0, team_scores=None, top=None, rank=None)), ("ended", dict(CHILD["ended"], me=mine, teams=0, team_scores=None, top=[dict(TOP[0], nick="سالم"), dict(TOP[1], nick="مريم"), dict(TOP[2], nick="Ali")]))):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % json.dumps(st) + "window.supabase={createClient:()=>sb};"))
            cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
            pg.goto(base_url + "live/?new=1"); pg.wait_for_selector("text=سالم"); pg.wait_for_timeout(5200 if name == "ended" else 900)
            txt = pg.inner_text("#app")
            if name == "reveal" and ("مركزك" in txt or "مجموع نقاطك" not in txt): errs.append("شاشة الطالب بعد السؤال")
            if name == "ended" and ("مريم" not in txt or "Ali" not in txt): errs.append("النتيجة النهائية ناقصة")
            bad += [f"new-child-{name} {w}x{h}: {p}" for p in pg.evaluate(CHECK) + errs]
            pg.screenshot(path=f"{out}/new-child-{name}-{w}x{h}.png", full_page=True)
            cx.close()
        for name, st in (("reveal", dict(HOST["reveal"], players=named, teams=0, team_scores=None)), ("ended", dict(HOST["ended"], players=named, team_scores=None))):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % json.dumps(st) + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
            cx.add_init_script("localStorage.setItem('zc-own', JSON.stringify({token:'r',at:Date.now()}));sessionStorage.setItem('zc-own-tab','1')")
            pg.goto(base_url + "live/host.html?new=1"); pg.wait_for_selector("text=سالم"); pg.wait_for_timeout(5200 if name == "ended" else 900)
            txt = pg.inner_text("#app")
            if name == "reveal" and ("لم يجب 1" not in txt or "+990" not in txt): errs.append("تفاصيل المنشئ ناقصة")
            bad += [f"new-host-{name} {w}x{h}: {p}" for p in pg.evaluate(CHECK) + errs]
            pg.screenshot(path=f"{out}/new-host-{name}-{w}x{h}.png", full_page=True)
            cx.close()
        # معاينة ?p2=1: المكتبة من «أنشئ مسابقة»، وطريقة النقاط، وتغيّر الافتراضات حسب العمر
        for lv, sec, mode in (("a1", "0", "right"), ("g1", "30", "speed"), ("g4", "20", "speed")):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            fake = FAKE % json.dumps(HOST["lobby"]) + "sb.auth.getUser=()=>res({user:null});const r0=sb.rpc;window.calls=[];sb.rpc=(n,a)=>{if(n==='zc_h'&&a.p_op==='speed')sessionStorage.setItem('spd',JSON.stringify(a.p_args));return n==='zc_games_list'?res([{slug:'x',title:'لعبة تجربة',descr:'وصف',level:'%s',subject:'العلوم',cover:'1f431',n:28}]):r0(n,a)};" % lv
            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
            pg.goto(base_url + "live/host.html?p2=1"); pg.wait_for_selector("#fromlib"); pg.click("#fromlib"); pg.wait_for_selector("#lq")
            pg.fill("#lq", "تجربة"); pg.wait_for_selector("[data-g='0']")
            if lv == "a1": bad += [f"p2-lib {w}x{h}: {p}" for p in pg.evaluate(CHECK)]; pg.screenshot(path=f"{out}/p2-lib-{w}x{h}.png", full_page=True)
            pg.click("[data-g='0']"); pg.wait_for_selector("#gp"); pg.wait_for_timeout(600)
            if pg.input_value("#gs") != sec or pg.input_value("#gp") != mode: errs.append("افتراضات %s: %s %s" % (lv, pg.input_value("#gs"), pg.input_value("#gp")))
            bad += [f"p2-detail-{lv} {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
            pg.screenshot(path=f"{out}/p2-detail-{lv}-{w}x{h}.png", full_page=True)
            pg.click("[data-back]"); pg.wait_for_selector("#lq"); pg.wait_for_selector("[data-g='0']"); pg.click("[data-g='0']")
            pg.click("#gstart"); pg.wait_for_selector(".bigcode")
            spd = pg.evaluate("sessionStorage.getItem('spd')")
            if (mode == "right") != bool(spd and '"on": false' in spd.replace('":', '": ')): errs.append("طريقة النقاط لم تُضبط: %s" % spd)
            bad += [f"p2-{lv} {w}x{h}: {e}" for e in errs]
            cx.close()
        # معاينة ?p3=1: التحدي الذاتي — تحويل الغرفة، حل الطالب بوقته، ثم لوحة المنشئ والنتيجة النهائية
        st = {"mode": "self", "code": "482915", "deadline": "2099-01-01T10:00:00Z", "title": "تحدي العائلة", "total": 3, "done": 0, "correct": 0, "me": dict(ME, nick="سالم", score=0), "status": "question", "idx": 0, "question": Q}
        hs = {"code": "482915", "title": "تحدي العائلة", "deadline": "2099-01-01T10:00:00Z", "ended": False, "total": 3, "questions": ["س١", "س٢", "س٣"], "players": [dict(PL[0], nick="سالم", done=3, correct=2, score=1000, marks={"0": True, "1": False, "2": True}), dict(PL[1], nick="مريم الشجاعة الصغيرة", done=1, correct=1, score=500, marks={"0": True})]}
        final = dict(st, status="ended", done=3, rank=1, top=[dict(TOP[0], nick="سالم"), dict(TOP[1], nick="مريم")])
        fake = """const ST=%s,HS=%s,FN=%s;let n=+(localStorage.getItem('fn')||0);const res=d=>Promise.resolve({data:d,error:null});const sb={auth:{getUser:()=>res({user:null})},from:()=>({select:()=>({eq:()=>res([])})}),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){},rpc:(f,a)=>res(f==='zc_check'?{ok:true}:f==='zc_join_named'?{token:'x',topic:'y'}:f==='zc_state2'?ST:f==='zc_self_state'?(n===0?ST:n===1?Object.assign({},ST,{status:'done',done:3,correct:2,me:Object.assign({},ST.me,{score:1000})}):FN):f==='zc_self_answer'?(n++,localStorage.setItem('fn',n),{correct:true,answer:1,why:'الموزة صفراء.',points:500,score:500}):f==='zc_self_open'?{ok:true,code:'482915',deadline:HS.deadline}:f==='zc_self_host'?HS:f==='zc_h'?{room:'r',code:'482915',status:'lobby',cur:-1,total:3,seconds:0,players:[]}:{})};""" % (json.dumps(st), json.dumps(hs), json.dumps(final))
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []; pg.route("**/*", route)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
        def shot(n):
            pg.wait_for_timeout(500); errs.extend(f"{n}: {p}" for p in pg.evaluate(CHECK)); pg.screenshot(path=f"{out}/p3-{n}-{w}x{h}.png", full_page=True)
        pg.goto(base_url + "live/?code=482915&p3=1"); pg.click("#go"); pg.fill("#nm", "سالم"); pg.click("#go")
        pg.wait_for_selector(".opt:not([disabled])"); shot("1-question")
        pg.locator(".opt").nth(1).click(); pg.wait_for_selector("#nx"); shot("2-answer")
        if "مريم" in pg.inner_text("#app") or "مركزك" in pg.inner_text("#app"): errs.append("ظهرت نتائج غيره")
        pg.click("#nx"); pg.wait_for_selector("text=أنهيت التحدي"); shot("3-done")
        pg.evaluate("sessionStorage.clear()"); pg.goto(base_url + "live/?code=482915"); pg.wait_for_selector("text=أنهيت التحدي")  # العودة بالرابط دون رمز أو اسم
        pg.goto(base_url + "live/"); pg.wait_for_selector("text=تحدياتي")
        cx.close()
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); pg.route("**/*", route)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        cx.add_init_script("if(!sessionStorage.getItem('once')){sessionStorage.setItem('once','1');localStorage.setItem('zc-own', JSON.stringify({token:'r',at:Date.now()}));sessionStorage.setItem('zc-own-tab','1')}")
        pg.goto(base_url + "live/host.html?p3=1"); pg.wait_for_selector("summary"); pg.click("summary"); shot("4-host-choose")
        pg.click("#selfgo"); pg.wait_for_selector("text=أنهى"); shot("5-host-board")
        pg.click("#back"); pg.wait_for_selector("#selfs"); pg.click("#selfs"); pg.click("[data-self='0']"); pg.wait_for_selector("text=أنهى")
        cx.close()
        bad += [f"p3 {w}x{h}: {e}" for e in errs]
        # العدّ التنازلي
        cx = b.new_context(viewport={"width": w, "height": h}); pg = cx.new_page(); pg.route("**/*", route)
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % json.dumps(dict(CHILD["question"], left_ms=23000)) + "const t0=Date.now();sb.rpc=()=>res(Object.assign({},S,{left_ms:23000-(Date.now()-t0)}));window.supabase={createClient:()=>sb};"))
        cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
        pg.goto(base_url + "live/"); pg.wait_for_selector("#cd", timeout=5000)
        pg.screenshot(path=f"{out}/child-countdown-{w}x{h}.png")
        pg.wait_for_selector("#cd", state="detached", timeout=8000); pg.wait_for_selector(".opt:not([disabled])")
        cx.close()


def real(b, base_url, out, bad):
    code = os.environ["ZC_CODE"]; pings = []; kids = []
    for i, (w, h) in enumerate(((390, 844), (820, 1180))):
        pg = b.new_context(viewport={"width": w, "height": h}).new_page()
        pg.on("pageerror", lambda e: bad.append(str(e)))
        pg.on("websocket", lambda ws, i=i: ws.on("framereceived", lambda f: 'zc:' in str(f) and 'ping' in str(f) and pings.append(i)))
        pg.goto(base_url + "live/"); pg.click("#join"); pg.fill("#code", code); pg.click("#go"); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/real-{i}-pick.png")
        pg.fill("#nm", f"تجربة {i+1}"); pg.click("#go")
        pg.wait_for_selector("text=أنت في الغرفة", timeout=20000)
        kids.append(pg)
    print("JOINED", flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector(".opt:not([disabled])", timeout=420000); pg.screenshot(path=f"{out}/real-{i}-question.png")
        pg.locator(".opt").nth(i).click(); pg.wait_for_selector("text=وصلت إجابتك", timeout=15000)
        print("ANSWERED", i, flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector("text=مجموع نقاطك", timeout=300000); pg.screenshot(path=f"{out}/real-{i}-reveal.png")
    for i, pg in enumerate(kids):
        pg.wait_for_selector(".podium", timeout=300000); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/real-{i}-ended.png")
    for i, pg in enumerate(kids):
        pg.wait_for_selector("text=أنت في الغرفة", timeout=300000); print("RESTARTED", i, flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector("text=توقّف مؤقت", timeout=300000); pg.screenshot(path=f"{out}/real-{i}-paused.png"); print("PAUSED", i, flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector(".opt:not([disabled])", timeout=300000); print("RESUMED", i, flush=True)
    print(f"التحديث اللحظي: وصلت {len(pings)} إشارة")


def openroom(b, base_url, out, bad):
    """مضيف زائر ينشئ مسابقة حقيقية، وثلاثة مشاركين ينضمون ويجيبون، كل ذلك من الواجهة"""
    sizes = ((390, 844), (820, 1180), (1280, 800), (844, 390))
    pages = [b.new_context(viewport={"width": w, "height": h}, locale="ar").new_page() for w, h in sizes]
    host, kids = pages[0], pages[1:]
    for pg in pages: pg.on("pageerror", lambda e: bad.append(str(e)))
    def shot(pg, n): pg.screenshot(path=f"{out}/open-{n}.png")
    host.goto(base_url + "live/host.html"); host.wait_for_selector("#qq", timeout=30000)
    host.fill("#ti", "تجربة آلية")
    host.fill("#qq", "أي فاكهة لونها أصفر؟"); host.fill("[data-c='0']", "الموز"); host.fill("[data-c='1']", "التفاح"); host.click("#add")
    host.wait_for_selector("text=السؤال 2"); host.fill("#qq", "كم عدد أيام الأسبوع؟"); host.fill("[data-c='0']", "سبعة"); host.fill("[data-c='1']", "خمسة")
    shot(host, "1-create"); host.click("#go"); host.click("#pgo")
    host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip()
    for i, k in enumerate(kids):
        k.goto(base_url + "live/?code=" + code); k.click("#go"); k.fill("#nm", f"تجربة {i+1}"); k.click("#go")
        k.wait_for_selector("text=أنت في الغرفة", timeout=30000)
    host.wait_for_selector("text=3 في الغرفة", timeout=30000); shot(host, "2-lobby"); shot(kids[0], "3-player-lobby")
    host.click("[data-a=start]")
    for n in range(2):
        for i, k in enumerate(kids):
            k.wait_for_selector(".opt:not([disabled])", timeout=30000)
            if n == 0 and i == 0: shot(k, "4-player-question")
            k.locator(".opt").nth(0 if i < 2 else 1).click()
        host.wait_for_selector("[data-a=next]", timeout=40000)
        if n == 0: shot(host, "5-host-reveal"); shot(kids[0], "6-player-reveal")
        host.click("[data-a=next]")
    host.wait_for_selector(".podium", timeout=30000)
    for k in kids: k.wait_for_selector(".podium", timeout=30000)
    host.wait_for_timeout(5000); shot(host, "7-host-ended"); shot(kids[2], "8-player-ended")
    print("النتيجة على شاشة المضيف:", " | ".join(host.locator(".step").all_inner_texts()).replace("\n", " "))
    print("مسابقة حقيقية بمضيف وثلاثة مشاركين: اكتملت")


def libroom(b, base_url, out, bad):
    """لعبة جاهزة حقيقية: البطاقة، ثم غرفة، وثلاثة مشاركين حتى النتائج"""
    pages = [b.new_context(viewport={"width": w, "height": h}, locale="ar").new_page() for w, h in ((820, 1180), (390, 844), (375, 667), (844, 390))]
    host, kids = pages[0], pages[1:]
    for pg in pages: pg.on("pageerror", lambda e: bad.append(str(e)))
    def shot(pg, n, full=False): pg.screenshot(path=f"{out}/lib-{n}.png", full_page=full)
    host.goto(base_url + "live/?lib=1"); host.wait_for_selector(".game", timeout=30000); host.wait_for_timeout(1500); shot(host, "1-card", True)
    want = open("maint/zc_lib.txt", encoding="utf-8").read().strip() if os.path.exists("maint/zc_lib.txt") else ""
    if want: host.locator(".game", has_text=want).first.locator("[data-g]").click()
    else: host.locator("[data-g]").first.click()
    host.wait_for_selector("#gstart"); shot(host, "2-detail", True)
    host.click("#gstart"); host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip()
    for i, k in enumerate(kids):
        k.goto(base_url + "live/?code=" + code); k.click("#go"); k.fill("#nm", f"تجربة {i+1}"); k.click("#go")
        k.wait_for_selector("text=أنت في الغرفة", timeout=30000)
    host.wait_for_selector("text=3 في الغرفة", timeout=30000); shot(host, "3-lobby"); host.click("[data-a=start]")
    n = 0
    while True:
        for i, k in enumerate(kids):
            k.wait_for_selector(".opt:not([disabled])", timeout=40000); k.wait_for_timeout(300)
            if n < 3 and i == 0: k.wait_for_timeout(4500); shot(k, f"4-question-{n}", True)
            k.locator(".opt").nth(i % k.locator(".opt").count()).click()
        host.wait_for_selector("[data-a=next]", timeout=60000)
        if n == 0: shot(host, "5-reveal"); shot(kids[0], "6-player-reveal")
        last = "النتائج" in host.inner_text("[data-a=next]")
        host.click("[data-a=next]"); n += 1
        if last: break
        if n > 40: bad.append("لم تنته المسابقة"); break
    host.wait_for_selector(".podium", timeout=30000)
    for k in kids: k.wait_for_selector(".podium", timeout=30000)
    host.wait_for_timeout(5000); shot(host, "7-results", True); shot(kids[0], "8-player-results", True)
    print(f"لعبة جاهزة حقيقية: {n} أسئلة حتى النتائج |", " | ".join(host.locator(".step").all_inner_texts()).replace("\n", " "))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="live-shots"); ap.add_argument("--real", action="store_true"); ap.add_argument("--open", action="store_true"); ap.add_argument("--lib", action="store_true"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch(); ds_on(b)
        (libroom if a.lib else openroom if a.open else real if a.real else mock)(b, url, a.out, bad)
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
