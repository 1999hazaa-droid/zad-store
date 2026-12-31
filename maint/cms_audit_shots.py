#!/usr/bin/env python3
"""تدقيق إدارة المحتوى: يفتح شاشات اللوحة ببيانات وهمية على 8 مقاسات ولا يلمس أي خادم.
  python3 maint/cms_audit_shots.py --out cms-audit-shots
"""
import argparse, json, os
from playwright.sync_api import sync_playwright
import adminfix_shots as af

VIDEO = {"id": 1, "slug": "vd-demo", "cat": "letters", "title": "حرف الألف", "icon": "i_tablet", "levels": ["a4", "g1"], "subject": "اللغة العربية", "skill": "تمييز الحرف", "descr": "درس تجريبي", "kind": "anim",
         "scenes": [{"t": "هذا حرف الألف", "img": "i_star"}] * 3, "video_url": None, "poster_url": None, "source": None, "license": None, "duration_s": 60,
         "quiz": {"q": "أين الألف", "o": ["أ", "ب", "ت"], "a": 0, "why": "هذه الألف"}, "link": {}, "review_note": "تجربة", "reviewed": True, "status": "published", "sort_order": 1, "updated_at": "2026-12-30T00:00:00Z"}
VMSG = "لا يُعدَّل المورد المنشور مباشرة. افتح «مركز تحديث المحتوى» واختر «إنشاء نسخة جديدة للتعديل» ليُراجَع التحديث قبل نشره."
MOCK = af.MOCK.replace("rec_overrides: [] };", "rec_overrides: [], video_items: [" + json.dumps(VIDEO, ensure_ascii=False) + "] };")
MOCK = MOCK.replace("(() => {", "(() => { const MSG = " + json.dumps(VMSG, ensure_ascii=False) + ";", 1)
# محاكاة رفض الخادم تعديل مورد منشور (حارس النسخ)
MOCK = MOCK.replace("from: (t) => q(T[t] || []),", """from: (t) => { const o = q(T[t] || []); return t !== 'video_items' ? o : new Proxy(function () {}, { get: (_, k) => k === 'update' ? () => ({ eq: async () => ({ error: { message: 'VERSION_REQUIRED: ' + MSG } }) }) : o[k] }); },""")
SIZES = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
VIEWS = ["home", "more", "gamesadm", "products", "storiesadm", "videoadm", "quizadm", "qbank", "taxadm", "qualityadm", "versionsadm", "mediaadm", "usersadm"]
INFO = """() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  failed: (document.querySelector('#main')||document.body).innerText.includes('تعذّر'),
  small: [...document.querySelectorAll('#main button, #main a.chip, .sheet button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 40; }).length })"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="cms-audit-shots")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    url = af.serve(af.ROOT, 8803)
    rows, extra = [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in SIZES:
            ctx = b.new_context(viewport={"width": w, "height": h}, locale="ar", service_workers="block", has_touch=w < 1200)

            def route(r):
                u = r.request.url
                if "js/vendor/supabase.js" in u:
                    return r.fulfill(status=200, content_type="application/javascript", body=MOCK)
                if "fetchgate=" in u:
                    pre = u.split("fetchgate=")[1]
                    return r.fulfill(status=400, content_type="application/json", body=json.dumps({"message": pre + ": " + VMSG}, ensure_ascii=False), headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*"})
                if "supabase.co/" in u:
                    return r.fulfill(status=200, content_type="application/json", body="[]", headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*"})
                if u.startswith("http://127.0.0.1") or u.startswith("data:"):
                    return r.continue_()
                return r.abort()

            ctx.route("**/*", route)
            for v in VIEWS:
                errs = []
                pg = ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
                try:
                    pg.goto(url + "#" + v)
                    pg.wait_for_selector("#main", timeout=15000)
                    pg.wait_for_timeout(1800)
                    i = pg.evaluate(INFO)
                    pg.screenshot(path=f"{a.out}/{v}_{w}x{h}.jpg", type="jpeg", quality=70)
                    rows.append({"view": v, "size": f"{w}x{h}", **i, "errors": errs})
                    if v == "home":
                        for pre in ("VERSION_REQUIRED", "QUALITY_GATE"):
                            pg.evaluate("p => fetch('https://demo.supabase.co/rest/v1/x?fetchgate=' + p)", pre)
                            pg.wait_for_timeout(700)
                            t = pg.evaluate("(document.querySelector('.toast')||{}).textContent||''")
                            extra.append(f"- {w}x{h} fetch {pre}: " + ("OK" if t == VMSG else "FAIL «" + t + "»"))
                            pg.evaluate("document.querySelector('.toast')?.remove()")
                    if v == "videoadm":
                        pg.click("#fls [data-i]")
                        pg.wait_for_timeout(500)
                        pg.screenshot(path=f"{a.out}/videoadm-edit_{w}x{h}.jpg", type="jpeg", quality=70)
                        rows.append({"view": "videoadm-edit", "size": f"{w}x{h}", **pg.evaluate(INFO), "errors": errs})
                        pg.click("#fsv")
                        pg.wait_for_timeout(600)
                        t = pg.evaluate("(document.querySelector('.toast')||{}).textContent||''")
                        extra.append(f"- {w}x{h}: رسالة حفظ مورد منشور مرفوض: «{t}»")
                        pg.screenshot(path=f"{a.out}/videoadm-reject_{w}x{h}.jpg", type="jpeg", quality=70)
                except Exception as e:
                    rows.append({"view": v, "size": f"{w}x{h}", "exception": str(e)[:200], "errors": errs})
                pg.close()
            ctx.close()
        b.close()
    text = "# تدقيق إدارة المحتوى\n\n" + "\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n\n" + "\n".join(extra) + "\n"
    open(a.out + "/report.md", "w", encoding="utf-8").write(text)
    print(text)


if __name__ == "__main__":
    main()
