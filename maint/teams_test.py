#!/usr/bin/env python3
"""نموذج الفريقين (live/?tm=1): بيانات وهمية على 8 مقاسات، قبل (دون أسماء) وبعد (بأسماء وأعضاء).
  python3 maint/teams_test.py [--out teams-shots]"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route
from live_test import FAKE, CHECK, CHILD, HOST, Q

NAMES = ["الصقور", "النجوم"]
def P(i, nick, team, **kw): return dict({"id": str(i), "w1": 0, "w2": 0, "num": i, "avatar": 0, "nick": nick, "team": team, "score": 0, "approved": True}, **kw)
PL = [P(1, "سالم", 1, score=990), P(2, "مريم", 2, score=700), P(3, "عبدالرحمن الكبير جداً", 1, score=500), P(4, "Ali", 2)]
MATES = [PL[0], PL[2]]
ME = dict(PL[0])
TS = [{"team": 1, "score": 745, "n": 2}, {"team": 2, "score": 350, "n": 2}]

def states(named):
    extra = {"team_names": NAMES, "mates": MATES} if named else {}
    hx = {"teams": 2, "team_names": NAMES} if named else {"teams": 2}
    child = {k: dict(CHILD[k], me=ME, **extra) for k in ("lobby", "question", "reveal")}
    child["reveal"].pop("team_scores", None); child["reveal"].pop("top", None)
    child["ended"] = dict(CHILD["ended"], me=ME, team_scores=TS, top=PL, **extra)
    host = {k: dict(HOST[k], players=PL, **hx) for k in ("lobby", "reveal", "ended")}
    for k in ("reveal", "ended"): host[k]["team_scores"] = TS
    return child, host

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="teams-shots"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); base = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in SIZES:
            for when, named in (("before", False), ("after", True)):
                child, host = states(named)
                for who, st in (("child", child), ("host", host)):
                    for name, s in st.items():
                        cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
                        pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
                        fake = FAKE % json.dumps(s)
                        if who == "child":
                            pg.route("**/js/vendor/supabase.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.supabase={createClient:()=>sb};"))
                            cx.add_init_script("sessionStorage.setItem('zc-play', JSON.stringify({token:'x',topic:'y'}))")
                        else:
                            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
                            cx.add_init_script("localStorage.setItem('zc-own', JSON.stringify({token:'r',at:Date.now()}));sessionStorage.setItem('zc-own-tab','1')")
                        pg.goto(base + "live/" + ("" if who == "child" else "host.html") + ("?tm=1" if named else ""))
                        pg.wait_for_timeout(5200 if name == "ended" else 900)
                        text = pg.inner_text("#app")
                        if named and not (who == "child" and name == "question") and "الصقور" not in text: errs.append("لم يظهر اسم الفريق")
                        if named and who == "child" and name == "lobby" and ("عبدالرحمن" not in text or "مريم" in text): errs.append("قائمة الأعضاء خاطئة")
                        if named and who == "child" and name == "reveal" and "النجوم" in text: errs.append("ظهر الفريق الآخر للطالب أثناء المنافسة")
                        if named and who == "host" and name == "lobby" and pg.locator(".tmcols section").count() != 2: errs.append("لا عمودان للفريقين")
                        bad += [f"{when} {who} {name} {w}x{h}: {x}" for x in pg.evaluate(CHECK) + errs]
                        pg.screenshot(path=f"{a.out}/{when}-{who}-{name}-{w}x{h}.png", full_page=True); cx.close()
            # المضيف يكتب اسمي الفريقين: يُرسلان إلى الخادم
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
            fake = FAKE % json.dumps(states(True)[1]["lobby"]) + "sb.auth.getUser=()=>res({user:null});window.calls=[];const o=sb.rpc;sb.rpc=(n,a)=>{calls.push([n,a]);return o(n,a)};"
            pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=fake + "window.athrLoadSupabase=()=>Promise.resolve(sb);"))
            pg.goto(base + "live/host.html?tm=1"); pg.wait_for_selector("#qq")
            pg.fill("#qq", "أي فاكهة لونها أصفر؟"); pg.fill("[data-c='0']", "التفاح"); pg.fill("[data-c='1']", "الموز")
            pg.click("#more summary"); pg.select_option("#tm2", "2"); pg.fill("#tn1", "الصقور"); pg.fill("#tn2", "النجوم")
            bad += [f"form {w}x{h}: {x}" for x in pg.evaluate(CHECK)]
            pg.screenshot(path=f"{a.out}/after-host-form-{w}x{h}.png", full_page=True)
            pg.click("#go")
            if pg.locator("text=ابدأ المسابقة").count() and pg.locator(".bigcode").count() == 0: pg.wait_for_timeout(500)
            pg.wait_for_selector(".bigcode")
            sent = [x[1]["p_args"]["p_names"] for x in pg.evaluate("calls") if x[0] == "zc_h" and x[1]["p_op"] == "zc_team_names"]
            if sent != [NAMES]: errs.append("لم يُرسل الاسمان: " + str(sent))
            bad += [f"form {w}x{h}: {x}" for x in errs]; cx.close()
        b.close()
    print("\n".join(bad) or "نجح: لا مشكلات"); sys.exit(1 if bad else 0)

if __name__ == "__main__": main()
