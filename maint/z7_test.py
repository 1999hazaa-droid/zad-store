#!/usr/bin/env python3
"""معايير تصميم «تحدي زاد» (?z7=1): صور «قبل وبعد» على 8 مقاسات ببيانات وهمية، وفحص شبكة الثمانية،
ثم تجربة live_test كاملة والمعاينة مفعّلة. لا يلمس قاعدة البيانات.
  python3 maint/z7_test.py --out z7-shots"""
import argparse, base64, json, os, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="z7-shots"); OUT = ap.parse_args().out
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
# استيراد live_test يشغّله، فنأخذ تعريفاته دون سطر التشغيل
L = {"__name__": "lt", "__file__": os.path.join(HERE, "live_test.py")}
exec(open(os.path.join(HERE, "live_test.py"), encoding="utf-8").read().rsplit("\nmain()", 1)[0], L)

GRID = """() => { const out = new Set();
  const q = '#app, #app :is(.card,.panel,.btn,.zds-btn,.opts,.opt,.people,.people li,.list li,.row,.zds-row,.zds-top,.brand,.zds-head,h1,h2,p,.games,.game,.teams,.teams li,.dots,.timer,.podium)';
  for (const e of document.querySelectorAll(q)) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const s = getComputedStyle(e);
    for (const k of ['paddingTop','paddingBottom','paddingLeft','paddingRight','marginTop','marginBottom','rowGap','columnGap']) {
      if (e.id === 'app' && /margin/.test(k)) continue;  /* توسيط الصفحة */
      const v = parseFloat(s[k]); if (v && Math.abs(v % 8) > .5 && Math.abs(v % 8 - 8) > .5) out.add(e.tagName + '.' + String(e.className).split(' ')[0] + ' ' + k + '=' + Math.round(v * 10) / 10);
    } }
  return [...out]; }"""

CH, HS = L["CHILD"], L["HOST"]
me = dict(L["ME"], nick="سالم")
named = [dict(L["PL"][0], nick="سالم", choice=1, correct=True, points=990), dict(L["PL"][1], nick="مريم", approved=True, choice=0, correct=False, points=0), dict(L["PL"][2], nick="أحمد", approved=True, choice=None, correct=None, points=0)]
top = [dict(L["TOP"][0], nick="سالم"), dict(L["TOP"][1], nick="مريم"), dict(L["TOP"][2], nick="أحمد")]
kid = lambda k: dict(CH[k], me=me, teams=0, my_team=None, team_scores=None, top=top if k == "ended" else None)
SCREENS = [("start", "البداية", None, None), ("name", "اكتب اسمك", None, None), ("wait", "انتظار البدء", "child", kid("lobby")),
  ("question", "السؤال", "child", kid("question")), ("reveal", "نتيجة السؤال", "child", kid("reveal")), ("ended", "النتيجة النهائية", "child", kid("ended")),
  ("create", "إنشاء مسابقة", "host", None), ("lobby", "غرفة المنشئ", "host", dict(HS["lobby"], players=named, teams=0)),
  ("hreveal", "نتيجة المنشئ", "host", dict(HS["reveal"], players=named, teams=0, team_scores=None)), ("family", "وضع العائلة", None, None)]


def open_screen(b, base, name, who, state, w, h):
    cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
    cx.add_init_script("sessionStorage.setItem('zc-z7','0')")  # «قبل»: الشكل السابق، ثم نضيف الأنماط للـ«بعد»
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", L["route"])
    js = lambda s: L["FAKE"] % json.dumps(s)
    cfg = "window.ATHR_SUPABASE_URL='https://x.invalid';window.ATHR_SUPABASE_PUBLISHABLE_KEY='x';"
    if name == "family":
        data = [{"levels": ["a2", "a3"], "questions": [{"t": "pic", "q": "أين اللون الأحمر؟", "o": ["rd_circle_red", "rd_circle_blue", "rd_circle_green"], "nm": ["أحمر", "أزرق", "أخضر"]}]}]
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=cfg))
        pg.route("**/rest/v1/qz_quizzes*", lambda r: r.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps(data)))
        pg.goto(base + "live/family.html"); pg.wait_for_selector("[data-l]"); pg.click("[data-l=a3]"); pg.wait_for_selector(".opt")
    elif who == "host":
        fake = js(state or HS["lobby"]) + ("" if state else "sb.auth.getUser=()=>res({user:null});")
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
        if state: cx.add_init_script("localStorage.setItem('zc-own', JSON.stringify({token:'r',at:Date.now()}));sessionStorage.setItem('zc-own-tab','1')")
        pg.goto(base + "live/host.html"); pg.wait_for_selector("#qq" if not state else "text=سالم")
    else:
        fake = js(state or CH["lobby"])
        if name in ("start", "name"):
            fake += "sb.rpc=(n)=>res(n==='zc_check'?{ok:true}:[]);"
        pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
        if state: cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
        pg.goto(base + "live/" + ("?code=482915&new=1" if name == "name" else "?new=1"))
        if name == "start": pg.wait_for_selector("#join")
        if name == "name": pg.click("#go"); pg.wait_for_selector("#nm")
    pg.wait_for_timeout(5200 if name == "ended" else 1200)
    return cx, pg, errs


def pair(b, items, path, width, cols):
    """صورة واحدة: كل شاشة «قبل» بجانب «بعد»"""
    u = lambda p: "data:image/png;base64," + base64.b64encode(open(p, "rb").read()).decode()
    html = "".join(f"<section><h2>{t}</h2><div><figure><figcaption>قبل</figcaption><img src='{u(x)}'></figure><figure><figcaption class='a'>بعد</figcaption><img src='{u(y)}'></figure></div></section>" for t, x, y in items)
    pg = b.new_page(viewport={"width": width, "height": 800})
    pg.set_content(f"<html dir=rtl><style>body{{margin:0;padding:16px;background:#DDD8E8;font-family:Cairo,'Noto Sans Arabic',sans-serif;display:grid;grid-template-columns:repeat({cols},1fr);gap:24px;align-items:start}}h2{{margin:0 0 8px;font-size:20px;color:#2A1157}}section>div{{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}}figure{{margin:0;background:#fff}}figcaption{{background:#777;color:#fff;text-align:center;font-weight:700}}figcaption.a{{background:#4B1E91}}img{{width:100%;display:block}}</style>{html}</html>")
    pg.wait_for_timeout(500); pg.screenshot(path=path, full_page=True); pg.close()


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(OUT + "/all", exist_ok=True)
    base = L["serve"](); bad, grid = [], set(); shots = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in L["SIZES"]:
            for name, title, who, state in SCREENS:
                cx, pg, errs = open_screen(b, base, name, who, state, w, h)
                before, after = f"{OUT}/all/{name}-{w}x{h}-before.png", f"{OUT}/all/{name}-{w}x{h}-after.png"
                if pg.evaluate("!!document.getElementById('z7css')"): bad.append(f"{name}: الالشكل السابق لم يتوقف بـ z7=0")
                pg.screenshot(path=before, full_page=True)
                pg.evaluate("""() => new Promise(done => { document.documentElement.setAttribute('data-z7',''); const l = document.createElement('link'); l.rel='stylesheet'; l.id='z7css'; l.href='/zad-store/live/z7.css?v=2'; l.onload=()=>done(); document.head.appendChild(l); })""")
                pg.wait_for_timeout(400)
                pg.screenshot(path=after, full_page=True)
                bad += [f"{name} {w}x{h}: {x}" for x in pg.evaluate(L["CHECK"]) + errs]
                grid |= {f"{name} {w}x{h}: {x}" for x in pg.evaluate(GRID)}
                shots[(name, w, h)] = (title, before, after); cx.close()
        phone = sorted(L["SIZES"])[1]
        sizes = list(L["SIZES"])
        def pick(names, size): return [shots[(n, *size)] for n in names]
        pair(b, pick(["start", "name", "wait", "question"], phone), f"{OUT}/phone-1.png", 1000, 2)
        pair(b, pick(["reveal", "ended", "create", "lobby"], phone), f"{OUT}/phone-2.png", 1000, 2)
        pair(b, pick(["question", "lobby"], (820, 1180)), f"{OUT}/ipad.png", 1200, 1)
        pair(b, pick(["question", "start"], (1366, 768)), f"{OUT}/desktop.png", 1400, 1)
        pair(b, pick(["question", "reveal"], (844, 390)), f"{OUT}/landscape.png", 1400, 1)
        # الزائر العادي يرى التصميم الجديد
        cx = b.new_context(); pg = cx.new_page(); pg.route("**/*", L["route"])
        pg.goto(base + "live/family.html"); pg.wait_for_selector("#z7css", state="attached"); cx.close()
        # المعاينة بالرابط ?z7=1 تبقى في اللسان، و?z7=0 توقفها
        cx = b.new_context(); pg = cx.new_page(); pg.route("**/*", L["route"])
        pg.goto(base + "live/family.html?z7=1"); pg.wait_for_selector("#z7css", state="attached")
        pg.goto(base + "live/family.html"); pg.wait_for_selector("#z7css", state="attached")
        pg.goto(base + "live/family.html?z7=0"); pg.wait_for_timeout(500)
        if pg.locator("#z7css").count(): bad.append("?z7=0 لم يوقف المعاينة")
        cx.close()
        b.close()
    print("خارج شبكة 8 (%d):" % len(grid)); print("\n".join(sorted(grid)))
    print("\n".join(bad) or "لا مشكلات")
    # تجربة التدفّقات كلها والمعاينة مفعّلة
    with sync_playwright() as p:
        b = p.chromium.launch(); orig = b.new_context
        def make(**kw):
            cx = orig(**kw); cx.add_init_script("try{if(!sessionStorage.getItem('zc-z7'))sessionStorage.setItem('zc-z7','1')}catch(e){}"); return cx
        b.new_context = make; flows = []
        os.makedirs(OUT + "/flows", exist_ok=True)
        L["mock"](b, base, OUT + "/flows", flows); b.close()
    print("تدفّقات live_test مع المعاينة:", len(flows)); print("\n".join(flows) or "لا مشكلات")
    sys.exit(1 if bad or flows else 0)


main()
