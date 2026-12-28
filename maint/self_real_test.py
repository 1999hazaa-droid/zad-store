#!/usr/bin/env python3
"""تحدٍّ ذاتي حقيقي على الموقع المنشور (?p3=1): منشئ وطالبان، ثم لوحة النتائج بعد الموعد.
  python3 maint/self_real_test.py --out live-shots"""
import argparse, os, sys, time
from playwright.sync_api import sync_playwright

BASE = "https://1999hazaa-droid.github.io/zad-store/live/"


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="live-shots"); out = ap.parse_args().out
    os.makedirs(out, exist_ok=True)
    bad, errs = [], []
    def ok(cond, what):
        print(("نجح: " if cond else "فشل: ") + what, flush=True)
        if not cond: bad.append(what)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def device(k, w, h):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar")
            pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}")); pg.set_default_timeout(40000)
            return cx, pg
        def shot(pg, n): pg.screenshot(path=f"{out}/self-{n}.png", full_page=True)
        hcx, host = device("host", 390, 844)
        host.goto(BASE); host.wait_for_selector("#lq"); ok(host.evaluate("window.ZC.P3 === true && !!window.ZCSELF"), "التحدي الذاتي ظاهر للزوار دون رابط معاينة"); host.fill("#lq", "أصدقائي الحيوانات"); host.wait_for_timeout(1500)
        host.click("[data-g]"); host.wait_for_selector("#gstart"); host.click("#gstart")
        host.wait_for_selector(".bigcode"); code = host.inner_text(".bigcode").strip()
        ok(host.evaluate("window.ZC.P3 === true"), "ظاهر في صفحة المنشئ"); shot(host, "0-lobby"); host.click("summary"); host.select_option("#sd", "1"); shot(host, "1-host-choose"); host.click("#selfgo")
        host.wait_for_selector("text=رمز التحدي"); ok("رمز التحدي" in host.inner_text("#app"), f"تحوّلت المسابقة إلى تحدٍّ ذاتي (رمز {code})")
        def join(pg, name):
            pg.goto(BASE + f"?code={code}"); pg.wait_for_selector("#code"); pg.click("#go")
            pg.wait_for_selector("#nm"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector(".opt:not([disabled])")
        acx, a = device("a", 375, 667); bcx, c = device("b", 820, 1180)
        join(a, "تجربة سالم"); join(c, "تجربة مريم"); shot(a, "2-question")
        def answer(pg, n):
            pg.wait_for_selector(".opt:not([disabled])"); pg.locator(".opt").nth(n).click(); pg.wait_for_selector("#nx")
            t = pg.inner_text("#app"); ok("مركزك" not in t, "الطالب يرى نتيجته فقط، دون ترتيب")
            pg.click("#nx")
        answer(a, 0); answer(a, 1)
        # إغلاق الصفحة ثم العودة من الرابط: يكمل من حيث وقف
        a.close(); a = acx.new_page(); a.on("pageerror", lambda e: errs.append(f"a: {e}")); a.set_default_timeout(40000)
        a.goto(BASE + f"?code={code}"); a.wait_for_selector("text=سؤال 3 من 5"); ok(True, "الإغلاق والعودة: أكمل من السؤال ٣")
        for n in range(3): answer(a, 0)
        a.wait_for_selector("text=أنهيت التحدي"); ta = a.inner_text("#app")
        ok("تظهر لوحة النتائج بعد الموعد" in ta and "تجربة مريم" not in ta, "بعد الإنهاء: لا ترتيب قبل الموعد"); shot(a, "3-done")
        answer(c, 1)
        a.goto(BASE); a.wait_for_selector("text=تحدياتي"); ok(True, "«تحدياتي» تظهر في صفحة البداية")
        host.click("#ref"); host.wait_for_timeout(2500); th = host.inner_text("#app")
        ok("تجربة سالم" in th and "تجربة مريم" in th and "أنهى ١ من ٢" in th, "المنشئ يرى الاثنين وتقدمهما"); shot(host, "4-host-board")
        # انتظار انتهاء الموعد (يُقدَّم يدوياً في قاعدة البيانات لغرفة التجربة فقط)
        print("ينتظر الموعد " + code, flush=True)
        ended = False
        for _ in range(60):
            time.sleep(10); c.reload(); c.wait_for_selector(".opt:not([disabled]), #nx, .rank, h1")
            if "مركزك" in c.inner_text("#app"): ended = True; break
        ok(ended, "بعد الموعد: ظهرت لوحة النتائج للطالب")
        if ended:
            t = c.inner_text("#app"); ok("تجربة سالم" in t and "تجربة مريم" in t, "اللوحة تضم الجميع"); shot(c, "5-student-final")
            host.click("#ref"); host.wait_for_selector("text=انتهى التحدي"); ok(True, "المنشئ: انتهى التحدي"); shot(host, "6-host-final")
        ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)


main()
