#!/usr/bin/env python3
"""فحص إزالة «ولي الأمر»: صور قبل/بعد، ولا أخطاء ولا روابط للصفحة المحذوفة، ودخول وحفظ تقدّم (بخادم وهمي: لا يلمس قاعدة البيانات الحية).
   python3 maint/noparent_test.py --before ../before --out noparent-shots"""
import argparse, json, os
from playwright.sync_api import sync_playwright
import layout_test as L
from header_shots import serve

SIZES = [("phone", 390, 844), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desk", 1366, 768), ("desk-port", 1080, 1920)]
PAGES = [("games", "games/", None), ("more", "games/", "#zkm"), ("parents-sheet", "games/", ".h3par"), ("profile", "games/#profile", None),
         ("ach", "games/#ach", None), ("portfolio", "portfolio/", None), ("portfolio-in", "portfolio/", None), ("home", "", None), ("achievements", "achievements/", None)]
SESS = {"at": "test", "rt": "test", "exp": 4102444800000, "email": "test@example.com", "uid": "00000000-0000-0000-0000-000000000001"}
BAD = ("ولي الأمر", "وليّ الأمر", "لولي الأمر")
CHECK = r"""() => ({over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => /(^|\/)parent\//.test(h)),
  ui: [...document.querySelectorAll('button,a,h1,h2,h3,summary')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && /ول[يىّ]+ ?الأمر|للوالدين|الوالدين/.test(e.textContent + (e.getAttribute('aria-label') || ''))).map(e => e.textContent.trim().slice(0, 60))})"""


def context(br, w, h, sess, store, calls):
    ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200, service_workers="block", reduced_motion="reduce", locale="ar-OM")

    def route(r):
        q = r.request
        if "supabase.co" not in q.url: return L.route(r)
        calls.append((q.method, q.url.split("supabase.co")[1].split("?")[0]))
        path = calls[-1][1]; body = []
        if path.startswith("/auth/v1/token"): body = {"access_token": "test", "refresh_token": "test", "expires_in": 3600, "user": {"email": SESS["email"], "id": SESS["uid"]}}
        elif path.endswith("/games_saves") or path.endswith("/learn_saves"):
            t = path.rsplit("/", 1)[1]
            if q.method == "POST": store[t] = json.loads(q.post_data)["data"]; body = []
            else: body = [{"data": store[t], "updated_at": "2026-01-01T00:00:00Z"}] if t in store else []
        elif path.endswith("/rpc/hero_board"): body = {"rows": [], "periods": ["week"]}
        r.fulfill(status=200, content_type="application/json", body=json.dumps(body))
    ctx.route("**/*", route)
    ctx.add_init_script(L.KID)
    if sess: ctx.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('zad-sess',%s)}" % json.dumps(json.dumps(SESS)))
    return ctx


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="noparent-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": serve(a.before, 8801), "after": serve(L.ROOT, 8802)}
    fails = []

    def check(cond, msg):
        if not cond: fails.append(msg)
    with sync_playwright() as p:
        br = p.chromium.launch()
        for sname, w, h in SIZES:
            for pname, url, click in PAGES:
                for side, base in bases.items():
                    ctx = context(br, w, h, pname == "portfolio-in", {}, []); pg = ctx.new_page(); errs = []; missing = []
                    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                    pg.on("response", lambda r: missing.append(r.url) if r.status == 404 else None)
                    tag = f"{pname}_{sname}"
                    try:
                        pg.goto(base + url, wait_until="load", timeout=30000); pg.wait_for_timeout(2500)
                        if click and pg.query_selector(click) and pg.is_visible(click): pg.click(click); pg.wait_for_timeout(600)
                        pg.screenshot(path=f"{a.out}/{side}_{tag}.png", full_page=pname.startswith("portfolio") or pname in ("profile", "ach"))
                        if side == "after":
                            r = pg.evaluate(CHECK)
                            check(not errs and not missing and r["over"] <= 1 and not r["links"] and not r["ui"], f"{tag}: {r} {errs} {missing[:3]}")
                    except Exception as e:
                        if side == "after": fails.append(f"{tag}: {str(e)[:300]}")
                    ctx.close()
        base = bases["after"]
        # دخول ثم لعب ثم حفظ التقدم
        store, calls = {}, []; ctx = context(br, 390, 844, False, store, calls); pg = ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        try:
            pg.goto(base + "portfolio/", wait_until="load"); pg.wait_for_selector("#pfli", timeout=15000)
            pg.check("#pfcons"); pg.fill("#pfem", SESS["email"]); pg.fill("#pfpw", "12345678"); pg.click("#pfli"); pg.wait_for_selector("#pflo", timeout=15000)
            check(bool(pg.evaluate("localStorage.getItem('zad-sess')")), "الدخول: لا جلسة")
            check("learn_saves" in store, "الدخول: لم يُحفظ ملف الإنجاز")
            pg.wait_for_selector("#heroes form", timeout=15000)
            pg.screenshot(path=f"{a.out}/after_login_portfolio.png", full_page=True)
            pg.goto(base + "games/", wait_until="load"); pg.wait_for_timeout(7000)
            check("games_saves" in store and "سالم" in store["games_saves"].get("hg_profiles", ""), f"الألعاب: لم يُرفع التقدم {calls[-6:]}")
            pg.evaluate("localStorage.setItem('hg_prog:سالم', JSON.stringify({test_game:3}))")
            pg.reload(wait_until="load"); pg.wait_for_timeout(7000)
            check("test_game" in store.get("games_saves", {}).get("hg_prog:سالم", ""), "الألعاب: التقدم الجديد لم يُزامن")
            # جهاز جديد: الاستعادة من الحساب
            ctx2 = context(br, 390, 844, True, store, []); p2 = ctx2.new_page()
            p2.add_init_script("localStorage.removeItem('hg_prog:سالم')")
            p2.goto(base + "games/", wait_until="load"); p2.wait_for_timeout(7000)
            check("test_game" in (p2.evaluate("localStorage.getItem('hg_prog:سالم')") or ""), "الألعاب: لم يعد التقدم من الحساب"); ctx2.close()
            # صفحة الإنجازات داخل الألعاب وحذف اللاعب
            pg.goto(base + "games/#profile", wait_until="load"); pg.reload(wait_until="load"); pg.wait_for_timeout(2500)
            check(pg.query_selector("#zkdel") is not None, "لا يوجد زر حذف بيانات اللاعب")
            if pg.query_selector("#zkdel"):
                pg.eval_on_selector("#zkdel", "e => e.click()"); pg.wait_for_selector("#zpdcn", timeout=5000); pg.click("#zpdno")
        except Exception as e:
            fails.append(f"الدخول والحفظ: {str(e)[:300]}")
        check(not errs, f"أخطاء: {errs}"); ctx.close()
        # لعبة حقيقية تفتح وتعمل
        for i in range(3):
            ctx = context(br, 390, 844, False, {}, []); pg = ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.goto(base + "games/", wait_until="load"); pg.wait_for_timeout(2500)
            cards = pg.query_selector_all(".gcard[data-g]:visible, [data-zrec]:visible")
            if len(cards) > i:
                cards[i].click(); pg.wait_for_timeout(2500); pg.screenshot(path=f"{a.out}/after_play{i}.png")
            else: fails.append(f"لا توجد بطاقة لعبة {i}")
            check(not errs, f"لعبة {i}: {errs}"); ctx.close()
        # رابط استعادة كلمة المرور
        calls = []; ctx = context(br, 390, 844, False, {}, calls); pg = ctx.new_page()
        pg.goto(base + "portfolio/#access_token=test&type=recovery", wait_until="load")
        try:
            pg.wait_for_selector("#pnp", timeout=15000); pg.screenshot(path=f"{a.out}/after_recovery.png")
            pg.fill("#pnp", "12345678"); pg.click("#pns"); pg.wait_for_timeout(1000)
            check(("PUT", "/auth/v1/user") in calls, "استعادة كلمة المرور: لم يُرسل التغيير")
        except Exception as e:
            fails.append(f"استعادة كلمة المرور: {str(e)[:300]}")
        ctx.close(); br.close()
    json.dump(fails, open(f"{a.out}/report.json", "w"), ensure_ascii=False, indent=1)
    print("الأخطاء:", len(fails)); [print(" -", f) for f in fails]
    raise SystemExit(1 if fails else 0)


if __name__ == "__main__":
    main()
