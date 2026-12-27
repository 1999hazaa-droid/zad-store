#!/usr/bin/env python3
"""تجربة «تحدي زاد المباشر» المخفية (live/).
  python3 maint/live_test.py [--out live-shots]          بيانات وهمية: كل الحالات على 8 مقاسات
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
    "codes": "codes",
    "paused": dict(hb, status="paused", question=Q),
}
FAKE = """const S=%s;
const HIS=[{ended_at:"2026-12-27T06:00:00Z",label:"الصف الأول · سهل",teams:2,played:2,players:[{w1:0,w2:0,num:1,avatar:0,team:1,score:990,correct:2},{w1:1,w2:9,num:2,avatar:1,team:2,score:700,correct:1}],questions:[{q:"ما لون الموزة؟",answered:2,correct:2}]}];
const res=d=>Promise.resolve({data:d,error:null});
const MQ=[{id:'q1',level:'g1',answer:1,why:'',body:{t:'mc',q:'ما عاصمة سلطنة عُمان؟ سؤال طويل للتأكد من التفاف النص',choices:[{t:'صلالة'},{t:'مسقط'}]}}];
let saved=null;
const sb={storage:{from:()=>({upload:(n)=>{saved=n;return res({})}})},rpc:(n,a)=>res(n==='zc_q_list'?MQ:n==='zc_q_save'?(MQ.unshift({id:'q2',sec:a.p_seconds,level:a.p_level,answer:a.p_answer,why:a.p_why,body:{t:'mc',q:a.p_q,img:a.p_img,choices:a.p_choices}}),{id:'q2'}):n==='is_admin'?true:n==='zc_join'?{token:'x',topic:'y'}:n==='zc_audio'?['v/sound.q','s/cat']:n==='zc_history'?HIS:n==='zc_code_list'?[{id:'1',kind:'teacher',label:'الأولى ب',active:true,expires_at:'2027-03-01T00:00:00Z'},{id:'2',kind:'family',label:'',active:false,expires_at:'2027-01-01T00:00:00Z'}]:n==='zc_code_create'?{code:'ABCDE23456'}:S),auth:{getUser:()=>res({user:{id:'u'}})},
 from:()=>({select:()=>({eq:()=>res([{slug:'a',difficulty:'easy',levels:['g1','a4'],questions:[{t:'mc'}]}])})}),
 channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}};
"""
CHECK = """() => { const vw = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push('تمرير أفقي');
  for (const e of document.querySelectorAll('#app button,#app span,#app .q,#app .step,#app li,#app .bigcode,#app select,#app img')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) out.push('خارج الشاشة ' + e.className);
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2) out.push('نص مقصوص ' + e.textContent);
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth) out.push('صورة مفقودة ' + e.src); }
  return [...new Set(out)]; }"""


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
                    if isinstance(s, dict): cx.add_init_script("sessionStorage.setItem('zc-host','r')")
                pg.goto(base_url + "live/" + ("" if who == "child" else "host.html"))
                pg.wait_for_timeout(5200 if name == 'ended' else 900)
                if name == 'history':
                    pg.click('#his'); pg.wait_for_selector('details'); pg.click('summary'); pg.wait_for_timeout(300)
                if name == 'codes':
                    pg.click('#cds'); pg.click('#mk'); pg.wait_for_selector('#new'); pg.wait_for_timeout(300)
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
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % "{}" + "sb.auth.getUser=()=>res({user:null});window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        pg.goto(base_url + "live/host.html"); pg.wait_for_selector("#key")
        bad += [f"gate {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-gate-{w}x{h}.png", full_page=True)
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
        # أسئلتي: كتابة سؤال بصورة، ثم رفع صورة (المدير)
        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE % "{}" + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        pg.goto(base_url + "live/host.html"); pg.wait_for_selector("#src")
        pg.select_option("#src", "own")
        if pg.is_visible("#df") or pg.is_visible("#au"): errs.append("الصعوبة أو الصوت ظاهران مع أسئلتي")
        pg.screenshot(path=f"{out}/host-own-setup-{w}x{h}.png", full_page=True)
        pg.click("#myq"); pg.wait_for_selector("#qq")
        pg.fill("#qq", "أي فاكهة لونها أصفر؟"); pg.fill("[data-c='0']", "التفاح"); pg.fill("[data-c='1']", "الموز"); pg.check("input[name=ok][value='1']")
        pg.click("[data-pic='q']"); pg.wait_for_selector(".pics")
        bad += [f"pics {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-pics-{w}x{h}.png")
        pg.click("[data-code='1f34c']"); pg.wait_for_selector("#qq")
        if pg.input_value("#qq") != "أي فاكهة لونها أصفر؟" or not pg.is_checked("input[name=ok][value='1']"): errs.append("ضاع ما كُتب بعد اختيار الصورة")
        bad += [f"questions {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/host-questions-{w}x{h}.png", full_page=True)
        pg.select_option("#qt", "10"); pg.click("#qs"); pg.wait_for_selector("text=حُفظ السؤال")
        if pg.evaluate("MQ[0].sec") != 10: errs.append("وقت السؤال لم يُرسل")
        got = pg.evaluate("MQ[0]")
        if got["answer"] != 1 or got["body"].get("img") != "1f34c" or len(got["body"]["choices"]) != 2: errs.append("السؤال المحفوظ خطأ: " + json.dumps(got, ensure_ascii=False))
        pg.click("[data-pic='q']"); pg.wait_for_selector("#up", state="attached")
        png = pg.screenshot()
        pg.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}]); pg.wait_for_selector("#qq")
        if not str(pg.evaluate("saved")).startswith("zc/") or not str(pg.evaluate("saved")).endswith(".jpg"): errs.append("لم تُرفع الصورة")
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
        pg.fill("#code", "123456"); pg.click("#go"); pg.wait_for_selector(".av")
        bad += [f"pick {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-pick-{w}x{h}.png", full_page=True)
        pg.goto(base_url + "live/?code=482915"); pg.wait_for_selector("#code")
        if pg.input_value("#code") != "482915": errs.append("رمز الرابط لم يُملأ")
        bad += [f"start {w}x{h}: {e}" for e in errs]
        cx.close()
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
        pg.locator(".av").nth(i).click(); pg.click("#go")
        pg.wait_for_selector("text=انتظر موافقة", timeout=20000)
        kids.append(pg)
    print("JOINED", flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector(".opt:not([disabled])", timeout=420000); pg.screenshot(path=f"{out}/real-{i}-question.png")
        pg.locator(".opt").nth(i).click(); pg.wait_for_selector("text=وصلت إجابتك", timeout=15000)
        print("ANSWERED", i, flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector("text=مركزك", timeout=300000); pg.screenshot(path=f"{out}/real-{i}-reveal.png")
    for i, pg in enumerate(kids):
        pg.wait_for_selector(".podium", timeout=300000); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/real-{i}-ended.png")
    for i, pg in enumerate(kids):
        pg.wait_for_selector("text=أنت في الغرفة", timeout=300000); print("RESTARTED", i, flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector("text=توقّف مؤقت", timeout=300000); pg.screenshot(path=f"{out}/real-{i}-paused.png"); print("PAUSED", i, flush=True)
    for i, pg in enumerate(kids):
        pg.wait_for_selector(".opt:not([disabled])", timeout=300000); print("RESUMED", i, flush=True)
    print(f"التحديث اللحظي: وصلت {len(pings)} إشارة")


def keyhost(b, base_url, out, bad):
    """مقدّم حقيقي بكود وطفل حقيقي، كلاهما من الواجهة"""
    host = b.new_context(viewport={"width": 390, "height": 844}).new_page(); kid = b.new_context(viewport={"width": 390, "height": 844}).new_page()
    for pg in (host, kid): pg.on("pageerror", lambda e: bad.append(str(e)))
    host.goto(base_url + "live/host.html"); host.fill("#key", os.environ["ZC_KEY"]); host.click("#ok")
    host.wait_for_selector("#go", timeout=30000); host.select_option("#n", "5"); host.select_option("#s", "0"); host.select_option("#tm2", "2"); host.click("#go")
    host.wait_for_selector(".bigcode", timeout=30000); code = host.inner_text(".bigcode").strip()
    host.screenshot(path=f"{out}/key-lobby.png")
    kid.goto(base_url + "live/?code=" + code); kid.fill("#code", code); kid.click("#go"); kid.click("#go")
    host.click("[data-a=approve_all]", timeout=30000); host.click("[data-a=start]", timeout=30000)
    for n in range(5):
        kid.wait_for_selector(".opt:not([disabled])", timeout=30000); kid.locator(".opt").first.click()
        host.wait_for_selector("[data-a=next]", timeout=30000)
        if n == 0: host.screenshot(path=f"{out}/key-reveal.png")
        host.click("[data-a=next]")
    host.wait_for_selector(".podium", timeout=30000); kid.wait_for_selector(".podium", timeout=30000)
    host.click("[data-a=new]"); host.click("#his"); host.wait_for_selector("details", timeout=30000); host.click("summary")
    host.screenshot(path=f"{out}/key-history.png", full_page=True)
    print("المقدّم بالكود: مسابقة كاملة نجحت")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="live-shots"); ap.add_argument("--real", action="store_true"); ap.add_argument("--key", action="store_true"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        (keyhost if a.key else real if a.real else mock)(b, url, a.out, bad)
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)


main()
