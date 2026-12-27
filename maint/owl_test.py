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


def open_page(br, base, w, h, flag, extra="", route=None):
    ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200, service_workers="block", reduced_motion="reduce", locale="ar-OM")
    ctx.route("**/*", quiet)
    if route: ctx.route("**/rpc/owl_kb_public", route)
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(base + "index.html?zo2=" + flag + extra, wait_until="load", timeout=30000)
    pg.wait_for_selector("#zas-btn", state="attached", timeout=15000)
    return ctx, pg, errs


def ask(pg, q):
    n = pg.locator("#zas-log .zas-row").count()
    pg.evaluate("q => window.ZASSIST.ask(q)", q)
    pg.wait_for_function("n => { const r = document.querySelectorAll('#zas-log .zas-row'); return r.length > n && !r[r.length-1].querySelector('.zas-ty'); }", arg=n, timeout=30000)
    pg.wait_for_timeout(1000)
    last = pg.locator("#zas-log .zas-row").last
    return last.inner_text(), last.locator("a").evaluate_all("a => a.map(x => x.getAttribute('href'))")


# المرحلة ٣: ردود من جدول المعرفة (بيانات وهمية لا تمس القاعدة)، ثم الجدول الفعلي، ثم لوحة المالك
FAKE = [
    {"key": "live_join", "title": "تحدي زاد المباشر (متاح الآن)", "keywords": "", "child": "رد من الجدول\nخطوة أولى", "teacher": "شرح مفصل للمعلم", "link": "live/", "status": "available"},
    {"key": "custom1", "title": "الشهادات", "keywords": "شهادة\nشهادتي", "child": "لا توجد شهادات بعد.", "teacher": "", "link": "games/", "status": "planned"},
    {"key": "custom2", "title": "أوراق للمعلم", "keywords": "دليل المعلم", "child": "دليل المعلم قيد الإعداد.", "teacher": "", "link": "library/", "status": "building"},
]


def stage3(br, base, out, bad, report):
    def fake(route): route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"}, body=json.dumps(FAKE, ensure_ascii=False))
    def down(route): route.abort()
    cases = [("fake", fake, [("كيف أشارك في تحدي زاد المباشر؟", "رد من الجدول", None), ("اشرح للمعلم كيف أشارك في تحدي زاد", "شرح مفصل", None),
                             ("وين شهادتي", "مخطط لها", "games/"), ("أين دليل المعلم", "قيد التطوير", "library/"), ("اشرح لي الجمع", "نضم", None)]),
             ("down", down, [("كيف أشارك في تحدي زاد المباشر؟", "رمز", None)]),
             ("real", None, [(q, m, None) for q, m in QS])]
    for name, route, qs in cases:
        ctx, pg, errs = open_page(br, base, 390, 844, "1", "&zo3=1", route)
        pg.evaluate("() => window.ZASSIST.open()"); pg.wait_for_timeout(1500)
        rows = []
        for q, must, nolink in qs:
            try:
                text, links = ask(pg, q)
            except Exception as e:
                bad.append(f"zo3 {name} {q}: {str(e).splitlines()[0]}"); continue
            rows.append({"q": q, "a": text, "links": links})
            if must and must not in text: bad.append(f"zo3 {name} {q}: الرد لا يحوي «{must}»: {text[:120]}")
            if [x for x in links if x and CLOSED.search(x)]: bad.append(f"zo3 {name} {q}: رابط مغلق {links}")
            if nolink and any(x and x.endswith(nolink) for x in links): bad.append(f"zo3 {name} {q}: يجب ألا يظهر رابط {nolink}")
            if name == "fake": pg.screenshot(path=f"{out}/zo3_{len(rows)}.png")
        report["answers"]["zo3-" + name] = rows
        if errs: bad.append(f"zo3 {name} أخطاء: {errs[:3]}")
        ctx.close()
    # لوحة المالك بواجهة وهمية (بلا تسجيل دخول)
    for w, h in ((375, 667), (1366, 768)):
        ctx = br.new_context(viewport={"width": w, "height": h}, locale="ar-OM")
        pg = ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        pg.goto(base + "404.html", wait_until="domcontentloaded")
        pg.set_content('<!doctype html><html dir="rtl"><body><div id="m"></div></body></html>')
        pg.evaluate("""rows => { const q = (s, r) => (r || document).querySelector(s);
          window.__saved = [];
          window.__zp = { $: q, $$: (s, r) => [...(r || document).querySelectorAll(s)], SUB: {},
            esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
            toast: t => window.__toast = t, fail: e => window.__toast = 'fail',
            sheet: (html, on) => { const d = document.createElement('div'); d.id = 'ov'; d.innerHTML = html; document.body.appendChild(d); on && on(d); },
            closeSheet: () => q('#ov') && q('#ov').remove(),
            sb: { rpc: async (n, a) => { if (n === 'owl_kb_save') { window.__saved.push(a.p); return { data: a.p }; } return { data: rows }; } } }; }""", FAKE)
        pg.add_script_tag(path=os.path.join(ROOT, "manage", "kbadm.js"))
        pg.evaluate("() => window.__zp.SUB.owlkb.fn(document.getElementById('m'))")
        pg.wait_for_selector("[data-kb]")
        pg.screenshot(path=f"{out}/admin_{w}x{h}.png")
        pg.locator("[data-kb]").first.click()
        pg.fill("#kb-t", "عنوان معدّل"); pg.click("#kb-ok"); pg.wait_for_timeout(300)
        saved = pg.evaluate("() => window.__saved")
        if not saved or saved[0].get("title") != "عنوان معدّل" or saved[0].get("key") != "live_join": bad.append(f"لوحة المالك {w}: الحفظ {saved}")
        if errs: bad.append(f"لوحة المالك {w}: {errs[:2]}")
        ctx.close()


# المرحلة ٤: كلام دارج وأسئلة متابعة (محادثة متصلة)، وكل الأسئلة السابقة لا تتغير
def stage4(br, base, out, bad, report):
    talks = [("dialect", [("شلون ادخل تحدي زاد", "رمز"), ("طيب كيف اسوي وحده", "المضيف"), ("وين", "تفضّل"), ("ليش ما اسمع الصوت", "الصوت"),
                          ("وين انجازتي راحت", "نفس الجهاز"), ("ابغى العاب رياضيت للصف الثاني", "الصف الثاني"), ("غيرها", "ألعاب مناسبة"),
                          ("والانجليزي", None), ("ما معنى قمر؟", None)]),
             ("regress", [(q, m) for q, m in QS])]
    for name, qs in talks:
        ctx, pg, errs = open_page(br, base, 390, 844, "1", "&zo4=1")
        pg.evaluate("() => window.ZASSIST.open()"); pg.wait_for_timeout(1500)
        if not pg.evaluate("() => !!window.ZSMART"): bad.append("zo4: لم يُحمّل zowl-smart")
        rows = []
        for i, (q, must) in enumerate(qs):
            try:
                text, links = ask(pg, q)
            except Exception as e:
                bad.append(f"zo4 {name} {q}: {str(e).splitlines()[0]}"); continue
            rows.append({"q": q, "a": text, "links": links})
            if must and must not in text: bad.append(f"zo4 {name} {q}: الرد لا يحوي «{must}»: {text[:120]}")
            if [x for x in links if x and CLOSED.search(x)]: bad.append(f"zo4 {name} {q}: رابط مغلق {links}")
            if name == "dialect": pg.screenshot(path=f"{out}/zo4_{i}.png")
        if name == "dialect":
            # زر «السؤال التالي» يعمل (بلا رسالة «لحظة صغيرة»)
            text, _ = ask(pg, "كيف أشارك في تحدي زاد؟")
            pg.wait_for_timeout(1200)
            pg.locator("#zas-log [data-x=ask]").last.click(); pg.wait_for_timeout(2500)
            last = pg.locator("#zas-log .zas-row").last.inner_text()
            if "المضيف" not in last: bad.append(f"zo4 زر المتابعة: {last[:120]}")
            pg.screenshot(path=f"{out}/zo4_chip.png")
        report["answers"]["zo4-" + name] = rows
        if errs: bad.append(f"zo4 {name} أخطاء: {errs[:3]}")
        ctx.close()
    ctx, pg, errs = open_page(br, base, 390, 844, "1", "&zo4=0")
    pg.evaluate("() => window.ZASSIST.open()"); pg.wait_for_timeout(1500)
    if pg.evaluate("() => !!window.ZSMART"): bad.append("zo4 مطفأ لكن zowl-smart حُمّل")
    ctx.close()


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
        stage3(br, base, a.out, bad, report)
        stage4(br, base, a.out, bad, report)
        br.close()
    report["failures"] = bad
    json.dump(report, open(f"{a.out}/report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\n".join(bad) or "نجح: لا مشاكل")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
