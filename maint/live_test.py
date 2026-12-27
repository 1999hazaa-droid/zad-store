#!/usr/bin/env python3
"""تجربة «تحدي زاد المباشر» المخفية (live/).
  python3 maint/live_test.py [--out live-shots]          بيانات وهمية: كل الحالات على 8 مقاسات
  ZC_CODE=123456 python3 maint/live_test.py --real       طفلان حقيقيان يدخلان غرفة حقيقية (المقدم يتحكم من خارج الاختبار)"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

Q = {"t": "mc", "q": "ما لون الموزة؟", "img": "1f34c", "choices": [{"t": "أخضر", "i": "rd_circle_green"}, {"t": "أصفر", "i": "rd_circle_yellow"}, {"t": "أحمر", "i": "rd_circle_red"}]}
ME = {"w1": 0, "w2": 0, "num": 1, "avatar": 0, "score": 990}
TOP = [dict(ME), {"w1": 1, "w2": 9, "num": 2, "avatar": 1, "score": 700}, {"w1": 8, "w2": 9, "num": 3, "avatar": 2, "score": 500}]
base = {"approved": True, "cur": 0, "total": 10, "me": ME}
CHILD = {
    "wait": dict(base, status="lobby", approved=False, cur=-1),
    "question": dict(base, status="question", question=Q, my_choice=None, seconds=20, left_ms=15000),
    "reveal": dict(base, status="reveal", question=Q, my_choice=1, answer=1, points=990, rank=1, top=TOP, why="الموزة صفراء."),
    "ended": dict(base, status="ended", rank=1, top=TOP),
    "lobby": dict(base, status="lobby", cur=-1),
    "paused": dict(base, status="paused"),
}
PL = [dict(p, id=str(i), approved=i < 2) for i, p in enumerate(TOP)]
hb = {"room": "r", "code": "482915", "locked": False, "cur": 0, "total": 10, "seconds": 20, "q_started": "2099-01-01T00:00:00Z", "players": PL, "answered": 0}
HOST = {
    "setup": None,
    "lobby": dict(hb, status="lobby", cur=-1),
    "question": dict(hb, status="question", question=Q),
    "reveal": dict(hb, status="reveal", question=Q, answer=1, why="الموزة صفراء."),
    "ended": dict(hb, status="ended"),
    "paused": dict(hb, status="paused", question=Q),
}
FAKE = """const S=%s;
const res=d=>Promise.resolve({data:d,error:null});
const sb={rpc:(n)=>res(n==='is_admin'?true:n==='zc_join'?{token:'x',topic:'y'}:S),auth:{getUser:()=>res({user:{id:'u'}})},
 from:()=>({select:()=>({eq:()=>res([{slug:'a',levels:['g1','a4'],questions:[{t:'mc'}]}])})}),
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
                pg.route("**/*", route)
                fake = FAKE % json.dumps(s)
                if who == "child":
                    pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
                    cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
                else:
                    pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
                    if s: cx.add_init_script("sessionStorage.setItem('zc-host','r')")
                pg.goto(base_url + "live/" + ("" if who == "child" else "host.html"))
                pg.wait_for_timeout(5200 if name == 'ended' else 900)
                problems = pg.evaluate(CHECK) + errs
                if problems: bad.append(f"{who} {name} {w}x{h}: {problems}")
                pg.screenshot(path=f"{out}/{who}-{name}-{w}x{h}.png", full_page=True)
                cx.close()
        # شاشتا الدخول
        cx = b.new_context(viewport={"width": w, "height": h}); pg = cx.new_page(); pg.route("**/*", route)
        pg.goto(base_url + "live/"); pg.wait_for_selector("#code")
        bad += [f"join {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-join-{w}x{h}.png", full_page=True)
        pg.fill("#code", "123456"); pg.click("#go"); pg.wait_for_selector(".av")
        bad += [f"pick {w}x{h}: {p}" for p in pg.evaluate(CHECK)]
        pg.screenshot(path=f"{out}/child-pick-{w}x{h}.png", full_page=True)
        cx.close()


def real(b, base_url, out, bad):
    code = os.environ["ZC_CODE"]; pings = []; kids = []
    for i, (w, h) in enumerate(((390, 844), (820, 1180))):
        pg = b.new_context(viewport={"width": w, "height": h}).new_page()
        pg.on("pageerror", lambda e: bad.append(str(e)))
        pg.on("websocket", lambda ws, i=i: ws.on("framereceived", lambda f: 'zc:' in str(f) and 'ping' in str(f) and pings.append(i)))
        pg.goto(base_url + "live/"); pg.fill("#code", code); pg.click("#go"); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/real-{i}-pick.png")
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


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="live-shots"); ap.add_argument("--real", action="store_true"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        (real if a.real else mock)(b, url, a.out, bad)
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)


main()
