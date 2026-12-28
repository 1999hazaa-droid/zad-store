#!/usr/bin/env python3
"""فيديو السؤال على الموقع المنشور (?p4=1): رفع، إخفاء قبل المراجعة، ثم تشغيل عند طالبين بعد الاعتماد.
  python3 maint/video_real_test.py --out live-shots"""
import argparse, os, sys, time, urllib.request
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
        b = pw.chromium.launch(channel="chrome")
        def device(k, w, h):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar")
            pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}")); pg.set_default_timeout(45000)
            return cx, pg
        def shot(pg, n): pg.screenshot(path=f"{out}/vid-{n}.png", full_page=True)
        hcx, host = device("host", 390, 844)
        host.goto(BASE); host.wait_for_selector("#lq")
        host.goto(BASE + "host.html?zm=1"); host.wait_for_selector("#new"); host.click("#new")
        host.wait_for_selector("#vadd"); ok(True, "زر الفيديو يظهر في «مسابقاتي» (منشور، دون رابط معاينة)")
        host.fill("#ti", "تجربة آلية فيديو"); host.fill("#qq", "ماذا ترى في المقطع؟"); host.fill("[data-c='0']", "ألوان"); host.fill("[data-c='1']", "سيارة")
        host.click("#vadd"); host.wait_for_selector("#vf", state="attached")
        ok("وجوه أطفال أو أصواتهم" in host.inner_text("#app"), "سطر منع وجوه الأطفال وأصواتهم ظاهر"); shot(host, "1-pick")
        host.set_input_files("#vf", "maint/clip.mov"); host.wait_for_selector("#vok"); shot(host, "2-preview"); host.click("#vok")
        host.wait_for_selector("#vs"); host.wait_for_function("document.querySelector('#vs').textContent.includes('المراجعة')")
        ok(True, "رُفع المقطع وحالته: بانتظار المراجعة")
        vid = host.get_attribute("#vs", "data-vid")[3:]
        for w, h, n in ((375, 667, "phone"), (667, 375, "phone-land"), (820, 1180, "ipad"), (1366, 768, "desk")):
            host.set_viewport_size({"width": w, "height": h}); host.wait_for_timeout(400)
            ok(host.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"المحرر بلا تمرير أفقي ({w}×{h})"); shot(host, f"3-editor-{n}")
        host.set_viewport_size({"width": 390, "height": 844})
        url = os.environ["ZC_SB"] + "/functions/v1/zc-vid?id=" + vid
        def status(u):
            try: return urllib.request.urlopen(u).status, urllib.request.urlopen(u).read()
            except urllib.error.HTTPError as e: return e.code, b""
        ok(status(url)[0] == 404, "قبل المراجعة: المقطع لا يُفتح لأحد")
        host.click("#save"); host.wait_for_function("document.querySelector('#st').textContent.includes('محفوظ ✓')")
        seen = []
        def run():
            host.goto(BASE + "host.html?zm=1"); host.wait_for_selector("[data-run]:not([disabled])"); host.locator("[data-run]").first.click()
            host.wait_for_selector("#go")
            try: host.wait_for_selector("text=لم تُعتمد", timeout=25000 if not seen else 3000)
            except Exception: pass
            seen.append(1); t = host.inner_text("#app"); host.click("#go"); host.wait_for_selector(".bigcode")
            return host.inner_text(".bigcode").strip(), t
        def join(pg, code, name):
            pg.goto(BASE + f"?code={code}"); pg.wait_for_selector("#code"); pg.click("#go"); pg.wait_for_selector("#nm"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة")
        code, note = run()
        ok("مقاطع لم تُعتمد" in note, "التشغيل ينبّه أن المقطع لن يظهر")
        acx, a = device("a", 375, 667); join(a, code, "تجربة سالم")
        host.click("[data-a=start]"); a.wait_for_selector(".opt:not([disabled])")
        ok(a.locator("video.qvid").count() == 0 and host.locator("video.qvid").count() == 0, "قبل المراجعة: السؤال بلا فيديو")
        for _ in range(2): host.click("[data-a=end]"); host.wait_for_timeout(700)
        if os.environ.get("ZC_NOTE"):
            host.goto(BASE + "host.html?zm=1"); host.wait_for_selector("[data-del]"); host.locator("[data-del]").first.click(); host.locator("[data-del]").first.click(); host.wait_for_selector("text=حُذفت المسابقة")
            b.close(); print("\n".join(bad) or "لا مشكلات"); sys.exit(1 if bad else 0)
        print("ينتظر الاعتماد " + vid, flush=True)
        for _ in range(90):
            if status(url)[0] == 200: break
            time.sleep(10)
        code_, data = status(url)
        ok(code_ == 200, "بعد الاعتماد: المقطع يُفتح")
        ok(b"soun" not in data and b"23.5880" not in data and b"vide" in data, "الملف المحفوظ بلا مسار صوت وبلا موقع")
        code, note = run()
        acx, a = device("a", 375, 667); ccx, c = device("c", 820, 1180)
        join(a, code, "تجربة سالم"); join(c, code, "تجربة مريم")
        host.click("[data-a=start]")
        for pg, n in ((a, "a"), (c, "c")):
            pg.wait_for_selector("video.qvid")
            pg.wait_for_function("document.querySelector('video.qvid').readyState >= 2")
            pg.evaluate("document.querySelector('video.qvid').play()"); pg.wait_for_timeout(1200)
            ok(pg.evaluate("(() => { const v = document.querySelector('video.qvid'); return v.videoWidth === 640 && v.currentTime > 0.5 && v.muted })()"), f"الطالب {n}: المقطع يعمل بلا صوت")
        shot(a, "4-student"); shot(host, "5-host-question")
        t0 = host.evaluate("(() => { const v = document.querySelector('video.qvid'); v.play(); return v.currentTime })()"); host.wait_for_timeout(1000)
        a.locator(".opt").nth(0).click(); host.wait_for_function("document.querySelector('#app').innerText.includes('أجاب 1 من 2')")
        ok(host.evaluate("document.querySelector('video.qvid').currentTime") >= t0, "إجابة طالب لا تعيد المقطع عند المنشئ من أوله")
        c.click("[data-rep]"); c.wait_for_timeout(3000)
        ok(status(url)[0] == 404, "بعد الإبلاغ: المقطع يُخفى فوراً إلى أن يُراجع")
        for _ in range(2): host.click("[data-a=end]"); host.wait_for_timeout(700)
        host.goto(BASE + "host.html?zm=1"); host.wait_for_selector("[data-del]"); host.locator("[data-del]").first.click(); host.locator("[data-del]").first.click(); host.wait_for_selector("text=حُذفت المسابقة")
        ok(True, "حُذفت مسابقة التجربة")
        ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)


main()
