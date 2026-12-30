#!/usr/bin/env python3
"""المرحلة الخامسة: غرفة حقيقية (مضيف وطالبان) بملفات هذا الفرع، وصور «قبل وبعد» على 8 مقاسات،
وانقطاع وعودة، وتكرار الإجابة، وخصوصية النتائج، وغرفة ثانية متزامنة.
  python3 maint/z5_test.py --out live-shots"""
import argparse, functools, http.server, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
from layout_test import SIZES, ROOT

CHECK = """() => { const vw = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push('تمرير أفقي');
  for (const e of document.querySelectorAll('#app button,#app a.btn,#app select,#app input:not([type=radio]):not([type=checkbox]):not([type=file]),#app .chip,#app .q,#app .step,#app .bigcode')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) out.push('خارج الشاشة ' + e.className);
    if (e.matches('button,a,select,input') && r.height < 43.5) out.push('زر صغير ' + (e.textContent || e.id).trim().slice(0, 20) + ' ' + Math.round(r.height));
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2) out.push('نص مقصوص ' + e.textContent); }
  return [...new Set(out)]; }"""


def serve():
    top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 8791), functools.partial(Q, directory=top))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:8791/zad-store/live/"


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="live-shots"); out = ap.parse_args().out
    os.makedirs(out + "/z5", exist_ok=True)
    base, bad, errs, notes = serve(), [], [], []
    def ok(cond, what):
        print(("نجح: " if cond else "فشل: ") + what, flush=True)
        if not cond: bad.append(what)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def device(k, w, h):
            cx = b.new_context(viewport={"width": w, "height": h}, locale="ar")
            pg = cx.new_page(); pg.set_default_timeout(30000); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}"))
            return cx, pg
        def shots(pg, name):
            """قبل (الشكل الحالي) وبعد (هوية زاد) على كل المقاسات"""
            first = pg.viewport_size
            for w, h in SIZES:
                pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(350)
                for tag, off in (("before", True), ("after", False)):
                    pg.evaluate("o => { const l = document.getElementById('z5css'); if (l) l.disabled = o; }", off)
                    pg.wait_for_timeout(120)
                    pg.screenshot(path=f"{out}/z5/{name}-{w}x{h}-{tag}.png", full_page=True)
                for p in pg.evaluate(CHECK): notes.append(f"{name} {w}x{h}: {p}")
            pg.set_viewport_size(first); pg.wait_for_timeout(200)
        hcx, host = device("host", 390, 844)
        P = {"s1": device("s1", 375, 667), "s2": device("s2", 820, 1180)}
        host.goto(base + "host.html?z5=1"); host.wait_for_selector("#qq")
        ok(host.evaluate("!!document.getElementById('z5css')"), "الهوية مفعّلة بالمعاينة فقط")
        host.fill("#ti", "تجربة الهوية")
        host.fill("#qq", "أي فاكهة لونها أصفر؟"); host.fill("[data-c='0']", "التفاح"); host.fill("[data-c='1']", "الموز"); host.check("input[name=ok][value='1']")
        host.click("[data-pic='q']"); host.wait_for_selector(".pics"); host.click("[data-code='1f34c']"); host.wait_for_selector("#qq"); host.click("#add")
        host.wait_for_selector("text=السؤال 2")
        host.fill("#qq", "كم عدد أيام الأسبوع؟"); host.fill("[data-c='0']", "سبعة"); host.fill("[data-c='1']", "خمسة"); host.fill("[data-c='2']", "ستة"); host.fill("[data-c='3']", "ثمانية")
        shots(host, "h1-create")
        host.click("#go"); host.wait_for_selector(".bigcode"); code = host.inner_text(".bigcode").strip()
        hcx2, host2 = device("host2", 844, 390)
        host2.goto(base + "host.html?z5=1"); host2.wait_for_selector("#qq")
        host2.fill("#qq", "ما لون السماء؟"); host2.fill("[data-c='0']", "أزرق"); host2.fill("[data-c='1']", "أحمر"); host2.click("#go"); host2.wait_for_selector(".bigcode")
        ok(host2.inner_text(".bigcode").strip() != code, "غرفتان متزامنتان برمزين مختلفين")
        first = True
        for k, nm in (("s1", "تجربة سالم"), ("s2", "تجربة مريم")):
            pg = P[k][1]
            pg.goto(base + f"?z5=1&code={code}"); pg.wait_for_selector("#code")
            if first: shots(pg, "s1-code")
            pg.click("#go"); pg.wait_for_selector("#nm")
            if first: shots(pg, "s2-name")
            pg.fill("#nm", nm); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة"); first = False
        s1, s2 = P["s1"][1], P["s2"][1]
        shots(s1, "s3-wait")
        host.wait_for_function("document.querySelectorAll('.people li').length === 2"); shots(host, "h2-lobby")
        host.click("[data-a=start]")
        for pg in (s1, s2): pg.wait_for_selector(".opt:not([disabled])"); pg.wait_for_selector("#cd", state="detached")
        shots(s1, "s4-question"); shots(host, "h3-question")
        ok(not s1.locator(".podium,ol.list").count(), "لا ترتيب عند الطالب أثناء السؤال")
        P["s2"][0].set_offline(True)
        s1.locator(".opt").nth(1).click()
        s1.wait_for_selector("text=وصلت إجابتك")
        again = s1.evaluate("""async () => { const me = JSON.parse(sessionStorage.getItem('zc-play'));
          const sb = window.supabase.createClient(window.ATHR_SUPABASE_URL, window.ATHR_SUPABASE_PUBLISHABLE_KEY, {auth:{persistSession:false, storageKey:'zc-t'}});
          return (await sb.rpc('zc_answer', {p_token: me.token, p_idx: 0, p_choice: 0})).data; }""")
        ok(again and again.get("error") == "already", f"الإجابة الثانية مرفوضة من الخادم ({again})")
        host.click("[data-a=reveal]"); host.wait_for_selector("[data-a=next]")
        P["s2"][0].set_offline(False)
        s1.wait_for_selector(".pts"); s2.wait_for_selector("text=انتهى الوقت")
        ok(True, "الطالب المنقطع عاد ورأى النتيجة")
        ok(not s1.locator(".podium,ol.list").count() and "تجربة مريم" not in s1.inner_text("#app"), "الطالب يرى نتيجته فقط")
        ok("تجربة مريم" in host.inner_text("#app") and "تجربة سالم" in host.inner_text("#app"), "المضيف يرى الجميع")
        shots(s1, "s5-reveal"); shots(host, "h4-reveal")
        hcx.set_offline(True); s1.reload(); s1.wait_for_selector(".pts"); ok(True, "الطالب يعود بعد تحديث الصفحة والمضيف منقطع")
        hcx.set_offline(False); host.reload(); host.wait_for_selector("[data-a=next]"); ok(True, "المضيف يعود لغرفته بعد تحديث الصفحة")
        host.click("[data-a=next]")
        for pg in (s1, s2): pg.wait_for_selector(".opt:not([disabled])"); pg.wait_for_selector("#cd", state="detached")
        shots(s2, "s6-question4")
        s1.locator(".opt").nth(0).click(); s2.locator(".opt").nth(1).click()
        host.wait_for_selector("[data-a=next]"); host.click("[data-a=next]")
        host.wait_for_selector(".podium"); s1.wait_for_selector(".podium"); s2.wait_for_selector(".podium")
        ok("تجربة مريم" in s1.inner_text("#app"), "الترتيب النهائي يظهر للطلاب بعد الانتهاء")
        host.wait_for_timeout(5000)
        shots(s1, "s7-final"); shots(host, "h5-final")
        host2.click("[data-a=end]")
        host.goto(base + "host.html?zm=1&z5=1"); host.wait_for_selector("#new"); shots(host, "h6-mine")
        b.close()
    for n in notes: print("ملاحظة: " + n)
    print("أخطاء الصفحة:", errs)
    sys.exit(1 if bad or errs else 0)


if __name__ == "__main__":
    main()
