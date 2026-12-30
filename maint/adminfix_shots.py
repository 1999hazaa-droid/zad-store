#!/usr/bin/env python3
"""صور وفحص «قبل/بعد» لإصلاح المقترحات التعليمية وصفوف الأوسمة، ببيانات وهمية فقط.
  python3 maint/adminfix_shots.py --before <نسخة main> --out adminfix-shots
"""
import argparse, base64, functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK = r"""(() => {
  const badge = (i) => ({ key: 'demo_' + i, title: ['البداية الأولى', 'صديق الحروف', 'بطل الأرقام'][i], descr: 'أكمل ثلاث ألعاب من ألعاب الحروف والكلمات لتحصل على الوسام', grp: 'learn', level: 'easy', art: 'i_star', rule: { t: 'games', n: 3 }, legacy: [], status: 'active', sort: i });
  const T = { game_badges: [0, 1, 2].map(badge), pf_badges: [{ slug: 'demo', title: 'المستكشف', descr: 'وصف تجريبي للشارة', art: 'explorer', status: 'active', cert: true, sort_order: 10, rule: { n: 3, c: [{}] } }], rec_overrides: [] };
  const RPC = { my_access: { role: 'owner', name: 'حساب تجريبي', perms: {} }, badge_report: { counts: [{ key: 'demo_0', total: 88, verified: 88 }], log: [] } };
  const q = (data) => { const p = new Proxy(function () {}, { get: (_, k) => {
      if (k === 'then') return (ok, no) => Promise.resolve({ data, error: null, count: Array.isArray(data) ? data.length : 0 }).then(ok, no);
      if (k === 'single' || k === 'maybeSingle') return () => q(Array.isArray(data) ? data[0] || null : data);
      return () => p; } }); return p; };
  const s = { user: { id: 'u', email: 'test@example.com' }, access_token: 'x' };
  window.supabase = { createClient: () => ({
    auth: { getSession: async () => ({ data: { session: s } }), getUser: async () => ({ data: { user: s.user } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({}), mfa: { listFactors: async () => ({ data: { all: [], totp: [] } }), getAuthenticatorAssuranceLevel: async () => ({ data: {} }) } },
    rpc: (n) => q(n in RPC ? RPC[n] : []),
    from: (t) => q(T[t] || []),
    storage: { from: () => ({ getPublicUrl: () => ({ data: { publicUrl: '' } }), list: async () => ({ data: [] }), createSignedUrl: async () => ({ data: null }) }) },
    functions: { invoke: async () => ({ data: null, error: null }) }
  }) };
})();"""


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root, port):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{port}/manage/index.html"


def shot(b, url, view, w, h, path):
    errs = []
    ctx = b.new_context(viewport={"width": w, "height": h}, locale="ar", service_workers="block", has_touch=w < 1200)

    def route(r):
        u = r.request.url
        if "js/vendor/supabase.js" in u:
            return r.fulfill(status=200, content_type="application/javascript", body=MOCK)
        if "supabase.co/rest/" in u:
            return r.fulfill(status=200, content_type="application/json", body="[]", headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*"})
        if u.startswith("http://127.0.0.1") or u.startswith("data:"):
            return r.continue_()
        return r.abort()

    ctx.route("**/*", route)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    pg.goto(url + "#" + view)
    pg.wait_for_selector("#main", timeout=15000)
    pg.wait_for_timeout(2500)
    text = pg.inner_text("#main")
    info = {"failed": "تعذّر" in text, "errors": errs,
            "over": pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"),
            # أضيق عرض لنص الوصف داخل صفوف الأوسمة
            "narrow": pg.evaluate("Math.min(9999, ...[...document.querySelectorAll('#main .item[data-k] .tx, #main .item[data-b] .tx')].map(e => Math.round(e.getBoundingClientRect().width)))")}
    pg.screenshot(path=path)
    ctx.close()
    return info


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--out", default="adminfix-shots")
    a = ap.parse_args()
    os.makedirs(a.out + "/raw", exist_ok=True)
    urls = [("before", serve(os.path.abspath(a.before), 8801)), ("after", serve(ROOT, 8802))]
    sizes = [("phone", 390, 844), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desktop", 1366, 768), ("desktop-tall", 900, 1440)]
    fails, report = [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for view in ("recsmart", "badgesadm"):
            for sname, w, h in sizes:
                res = {}
                for label, url in urls:
                    res[label] = shot(b, url, view, w, h, f"{a.out}/raw/{view}-{sname}-{label}.png")
                    report.append(f"- {view} {sname} {label}: {json.dumps(res[label], ensure_ascii=False)}")
                r = res["after"]
                if r["failed"] or r["errors"] or r["over"] > 1: fails.append(f"{view}/{sname}: {r}")
                if view == "badgesadm" and not 180 <= r["narrow"] < 9999: fails.append(f"{view}/{sname}: عرض الوصف {r['narrow']}px")

        def uri(path):
            return "data:image/png;base64," + base64.b64encode(open(path, "rb").read()).decode()
        for view in ("recsmart", "badgesadm"):
            for group, names, tw in (("phone", ["phone"], 360), ("ipad", ["ipad", "ipad-land"], 460), ("desktop", ["desktop"], 640)):
                html = f"<body style='margin:0;padding:14px;background:#2A1157;font-family:sans-serif;color:#fff;width:{tw * 2 + 14}px' dir=rtl><div style='display:grid;grid-template-columns:repeat(2,{tw}px);gap:14px;font-size:22px;font-weight:700;text-align:center;align-items:start'><div>قبل</div><div style='color:#FFC700'>بعد</div>"
                for n in names:
                    for label, _ in urls:
                        html += f"<img src='{uri(f'{a.out}/raw/{view}-{n}-{label}.png')}' style='width:{tw}px;border-radius:10px'>"
                pg = b.new_page(viewport={"width": tw * 2 + 42, "height": 300})
                pg.set_content(html + "</div>")
                pg.screenshot(path=f"{a.out}/{view}-{group}.jpg", full_page=True, type="jpeg", quality=85)
                pg.close()
        b.close()
    text = "# إصلاح المقترحات والأوسمة\n\n" + "\n".join(report) + "\n\n## الإخفاقات\n" + ("\n".join("- " + f for f in fails) or "لا شيء") + "\n"
    open(a.out + "/report.md", "w", encoding="utf-8").write(text)
    print(text)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
