#!/usr/bin/env python3
"""اختبار بومة زاد (المرحلة ٢): يسأل أسئلة فعلية، ويتأكد ألا يظهر رابط لقسم مغلق، ويصوّر قبل وبعد على ٦ مقاسات.
python3 maint/owl_test.py --out owl-shots"""
import argparse, functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = [(375, 667), (667, 375), (390, 844), (844, 390), (820, 1180), (1180, 820), (1366, 768)]
CLOSED = re.compile(r"/(learning-files|library|tests|quizzes|c|p|d|cart|checkout|done|fav|shipping|custom|search|learn)(/|\.html|\?|#|$)")
# (السؤال، كلمة يجب أن تظهر في الرد)
QS = [("كيف أشارك في تحدي زاد المباشر؟", "رمز"), ("كيف أنشئ مسابقة؟", "أنشئ مسابقة"), ("لماذا لم تظهر إنجازاتي؟", "نفس الجهاز"),
      ("كيف أجمع النقاط؟", "إنجازاتي"), ("كيف أسجل الدخول؟", "ولي الأمر"), ("ما المميزات الجديدة في زاد؟", "المتاح"),
      ("متى تضيفون ألعاب جديدة؟", "ما عندي"), ("أبحث عن ملف", "مغلق"), ("وين المكتبة التعليمية؟", "مغلق"), ("أين أجد الاختبارات؟", "مغلق"),
      ("كيف ألعب كوّن جملة؟", "العب الآن"), ("أين ألعاب الحروف؟", None), ("ألعاب مناسبة للصف الثاني", None), ("اشرح لي الجمع", "نضم"),
      ("ما معنى قمر؟", None), ("كيف أصل إلى المكتبة التعليمية؟", "مغلق"), ("اللعبة ما تفتح", "الإنترنت")]


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def translate_path(self, path):  # الموقع الحي تحت /zad-store/
            return super().translate_path(re.sub(r"^/zad-store(?=/)", "", path))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 8790), functools.partial(Q, directory=ROOT))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:8790/zad-store/"


def quiet(route):
    if "stat_hit" in route.request.url or "/functions/v1/" in route.request.url: return route.abort()
    route.continue_()


def open_page(br, base, w, h, flag):
    ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200, service_workers="block", reduced_motion="reduce", locale="ar-OM")
    ctx.route("**/*", quiet)
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(base + "index.html?zo2=" + flag, wait_until="load", timeout=30000)
    pg.wait_for_selector("#zas-btn", state="attached", timeout=15000)
    return ctx, pg, errs


def ask(pg, q):
    n = pg.locator("#zas-log .zas-row").count()
    pg.evaluate("q => window.ZASSIST.ask(q)", q)
    pg.wait_for_function("n => { const r = document.querySelectorAll('#zas-log .zas-row'); return r.length > n && !r[r.length-1].querySelector('.zas-ty'); }", arg=n, timeout=30000)
    pg.wait_for_timeout(1000)
    last = pg.locator("#zas-log .zas-row").last
    return last.inner_text(), last.locator("a").evaluate_all("a => a.map(x => x.getAttribute('href'))")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="owl-shots"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    base = serve(); bad = []; report = {"answers": {}, "sizes": {}}
    with sync_playwright() as p:
        br = p.chromium.launch()
        for flag in ("0", "1"):
            ctx, pg, errs = open_page(br, base, 390, 844, flag)
            pg.evaluate("() => window.ZASSIST.open()"); pg.wait_for_timeout(800)
            if flag == "0" and pg.evaluate("() => !!window.ZKB"): bad.append("المفتاح مطفأ لكن zowl-kb حُمّل")
            rows = []
            for i, (q, must) in enumerate(QS):
                try:
                    text, links = ask(pg, q)
                except Exception as e:
                    bad.append(f"zo2={flag} {q}: {str(e).splitlines()[0]}"); continue
                closed = [x for x in links if x and CLOSED.search(x)]
                rows.append({"q": q, "a": text, "links": links, "closed": closed})
                if flag == "1":
                    if closed: bad.append(f"{q}: روابط مغلقة {closed}")
                    if must and must not in text: bad.append(f"{q}: الرد لا يحوي «{must}»: {text[:120]}")
                if i in (0, 2, 7, 8): pg.screenshot(path=f"{a.out}/{'after' if flag == '1' else 'before'}_q{i}.png")
            report["answers"][flag] = rows
            if errs: bad.append(f"zo2={flag} أخطاء: {errs[:3]}")
            ctx.close()
            for w, h in SIZES:
                ctx, pg, errs = open_page(br, base, w, h, flag)
                pg.evaluate("() => window.ZASSIST.open()"); pg.wait_for_timeout(1200)
                tag = "after" if flag == "1" else "before"
                pg.screenshot(path=f"{a.out}/{tag}_open_{w}x{h}.png")
                try:
                    ask(pg, "كيف أشارك في تحدي زاد المباشر؟")
                    pg.screenshot(path=f"{a.out}/{tag}_live_{w}x{h}.png")
                    box = pg.locator("#zas-p").bounding_box()
                    over = pg.evaluate("() => document.documentElement.scrollWidth > innerWidth + 1")
                    report["sizes"][f"{tag} {w}x{h}"] = {"panel": box, "hscroll": over}
                    if flag == "1" and (box["x"] < 0 or box["y"] < 0 or box["x"] + box["width"] > w + 1 or box["y"] + box["height"] > h + 1): bad.append(f"{w}x{h}: النافذة خارج الشاشة {box}")
                except Exception as e:
                    bad.append(f"{tag} {w}x{h}: {str(e).splitlines()[0]}")
                if errs: bad.append(f"{tag} {w}x{h} أخطاء: {errs[:2]}")
                ctx.close()
        br.close()
    report["failures"] = bad
    json.dump(report, open(f"{a.out}/report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\n".join(bad) or "نجح: لا مشاكل")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
