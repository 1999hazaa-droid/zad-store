#!/usr/bin/env python3
"""اختبار لوحة الإدارة (المرحلة السادسة): يقارن قبل/بعد ببيانات وهمية فقط.
لا يتصل بقاعدة البيانات: يُستبدل js/vendor/supabase.js بمحاكٍ، وكل طلب خارج الخادم المحلي محجوب.
  python3 maint/admin_shots.py --before <نسخة main> --out admin-shots
"""
import argparse, base64, functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MOCK = r"""(() => {
  const ROLE = localStorage.getItem('t_role') || 'owner';
  const PERMS = ROLE === 'owner' ? {} : ROLE === 'games' ? { games: ['view'] } : { library: ['view','edit'], files: ['view'], stats: ['view'] };
  const ACC = { role: ROLE === 'owner' ? 'owner' : 'editor', name: 'حساب تجريبي', perms: PERMS };
  const d = (h) => new Date(Date.now() - h * 36e5).toISOString();
  const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const T = {
    orders: rows(5, (i) => ({ id: 'o' + i, order_no: 'T-10' + i, customer_name: 'زبون تجريبي ' + (i + 1), total: 1.5 + i, status: i < 3 ? 'new' : 'delivered', hidden: false, ordered_at: d(i * 7), phone: '', items_text: 'ملف تجريبي' })),
    products: rows(14, (i) => ({ id: 'p' + i, name: 'ملف تجريبي ' + (i + 1), price: 1, category_id: 'c1', is_visible: true, is_available: true, sort_order: i, lib_levels: [], created_at: d(i) })),
    categories: [{ id: 'c1', name: 'أوراق عمل', sort_order: 1 }]
  };
  const RPC = {
    my_access: ACC,
    admin_dashboard: { files: 14, stories: 12, activities: 30, bank: 20, quizzes: 9, paths: 4, games_hidden: [], pending: { orders: 3, reviews: 1, feedback: 2 }, visits: rows(30, (i) => ({ d: new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), n: 5 + (i * 7) % 23 })), errors_7d: { pages: 0, quizzes: 0 }, denied_7d: 0, last_backup: d(5), recent: rows(4, (i) => ({ act: ['update', 'publish', 'create', 'hide'][i], item: 'عنصر تجريبي', at: d(i * 3) })) },
    access_log_list: rows(6, (i) => ({ at: d(i * 5), actor_name: 'حساب تجريبي', section: 'users', action: 'perms_change', result: i % 3 ? 'ok' : 'denied', detail: 'تغيير تجريبي للعرض' })),
    backup_log_list: []
  };
  const q = (data) => { const p = new Proxy(function () {}, { get: (_, k) => {
      if (k === 'then') return (ok, no) => Promise.resolve({ data, error: null, count: Array.isArray(data) ? data.length : 0 }).then(ok, no);
      if (k === 'single' || k === 'maybeSingle') return () => q(Array.isArray(data) ? data[0] || null : data);
      return () => p; } }); return p; };
  window.__writes = [];
  window.supabase = { createClient: () => ({
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u', email: 'test@example.com' }, access_token: 'x' } } }), getUser: async () => ({ data: { user: { id: 'u', email: 'test@example.com' } } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({}), mfa: { listFactors: async () => ({ data: { all: [], totp: [] } }), getAuthenticatorAssuranceLevel: async () => ({ data: {} }) } },
    rpc: (n) => { if (/_(save|set|delete|add|remove|start|create|restore|update)$/.test(n)) window.__writes.push(n); return q(n in RPC ? RPC[n] : []); },
    from: (t) => { const base = q(T[t] || []); return new Proxy(function () {}, { get: (_, k) => { if (['insert', 'update', 'delete', 'upsert'].includes(k)) window.__writes.push(k + ':' + t); return base[k]; } }); },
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


def page_for(b, w, h, role, errs):
    ctx = b.new_context(viewport={"width": w, "height": h}, locale="ar", service_workers="block", has_touch=w < 1200)

    def route(r):
        u = r.request.url
        if "js/vendor/supabase.js" in u:
            return r.fulfill(status=200, content_type="application/javascript", body=MOCK)
        if u.startswith("http://127.0.0.1") or u.startswith("data:"):
            return r.continue_()
        return r.abort()

    ctx.route("**/*", route)
    ctx.add_init_script(f"localStorage.setItem('t_role','{role}')")
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    return ctx, pg


def open_admin(pg, url, view="home"):
    pg.goto(url + "#" + view)
    pg.wait_for_selector("#main", timeout=15000)
    pg.wait_for_timeout(900)


def reach(b, url, role):
    """كل الأقسام الظاهرة لهذا الدور، ونتيجة فتح كل قسم."""
    errs = []
    ctx, pg = page_for(b, 1366, 768, role, errs)
    open_admin(pg, url)
    keys = pg.eval_on_selector_all("#sbn .ni", "a => a.map(x => x.dataset.t)")
    res = {}
    for k in keys:
        if k.startswith("x-"):
            continue
        n = len(errs)
        pg.evaluate("k => window.__go(k, true)", k)
        pg.wait_for_timeout(350)
        res[k] = {
            "title": pg.inner_text("#ttl"),
            "failed": pg.locator("#main").inner_text().startswith("تعذّر"),
            "errors": sorted(set(errs[n:])),
        }
    n = len(errs)
    pg.evaluate("window.__go('usersadm', true)")
    pg.wait_for_timeout(350)
    blocked = pg.inner_text("#ttl")
    writes = pg.evaluate("window.__writes")
    ctx.close()
    return set(keys), res, blocked, writes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--out", default="admin-shots")
    a = ap.parse_args()
    os.makedirs(a.out + "/raw", exist_ok=True)
    before, after = serve(os.path.abspath(a.before), 8801), serve(ROOT, 8802)
    fails, report = [], []
    with sync_playwright() as p:
        b = p.chromium.launch()

        # 1) الوظائف والصلاحيات: لا قسم مفقود ولا صلاحية متغيرة
        for role in ("owner", "library", "games"):
            k0, r0, x0, _ = reach(b, before, role)
            k1, r1, x1, w1 = reach(b, after, role)
            extra = k1 - k0 - ({"x-review"} if role == "owner" else set())
            if k0 - k1: fails.append(f"{role}: أقسام مفقودة {sorted(k0 - k1)}")
            if extra: fails.append(f"{role}: أقسام ظهرت ولم تكن ظاهرة {sorted(extra)}")
            if x0 != x1: fails.append(f"{role}: سلوك قسم المستخدمين تغير «{x0}» -> «{x1}»")
            for k in sorted(k0 & k1):
                if r0[k]["title"] != r1[k]["title"]: fails.append(f"{role}/{k}: العنوان تغير «{r0[k]['title']}» -> «{r1[k]['title']}»")
                if r1[k]["failed"] and not r0[k]["failed"]: fails.append(f"{role}/{k}: لم يعد يفتح")
                new = [e for e in r1[k]["errors"] if e not in r0[k]["errors"]]
                if new: fails.append(f"{role}/{k}: خطأ جديد {new[:2]}")
            limited = sorted(k for k in r1 if r1[k]["failed"] or r1[k]["errors"])
            report.append(f"- دور {role}: قبل {len(k0)} وبعد {len(k1)} قسماً. لم تكتمل بالبيانات الوهمية (قبل وبعد): {limited or 'لا شيء'}")
            if w1: report.append(f"  - طلبات كتابة أثناء التنقل: {sorted(set(w1))}")

        # 2) المقاسات والصور
        sizes = [("phone", 390, 844), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desktop", 1366, 768), ("wide", 1920, 1080)]
        views = [("home", "home", None), ("sections", "more", None), ("menu", "home", "menu"), ("list", "products", None), ("table", "accesslog", None)]
        for sname, w, h in sizes:
            for label, url in (("before", before), ("after", after)):
                for vname, view, act in views:
                    errs = []
                    ctx, pg = page_for(b, w, h, "owner", errs)
                    open_admin(pg, url, view)
                    if act == "menu" and pg.locator("#mb").is_visible():
                        pg.click("#mb")
                        pg.wait_for_timeout(400)
                    pg.screenshot(path=f"{a.out}/raw/{sname}-{vname}-{label}.png")
                    if label == "after":
                        over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                        if over > 1: fails.append(f"{sname}/{vname}: تمرير أفقي {over}px")
                    ctx.close()

        # 3) البحث والتصفية وشريط الوصول السريع
        errs = []
        ctx, pg = page_for(b, 390, 844, "owner", errs)
        open_admin(pg, after, "more")
        pg.fill("#aq", "الاناشيد")
        if pg.locator("#al .sc").count() != 1: fails.append("البحث بدون همزة لا يجد «الأناشيد»")
        pg.fill("#aq", "")
        pg.click('#sf [data-s="games"]')
        if pg.locator("#al .sc").count() != 1: fails.append("تصفية قسم الألعاب لا تعمل")
        pg.click('#bb [data-t="products"]'); pg.wait_for_timeout(600)
        if "الملفات" not in pg.inner_text("#ttl"): fails.append("شريط الوصول السريع لا يفتح الملفات")
        pg.evaluate("window.__go('home')"); pg.wait_for_timeout(900); pg.click('.secc[data-sec="store"]'); pg.wait_for_timeout(500)
        if pg.locator("#al .grp").count() != 1: fails.append("بطاقة القسم في الرئيسية لا تصفّي")
        ctx.close()

        # صور مقارنة (قبل يمين، بعد يسار)
        def uri(path):
            return "data:image/png;base64," + base64.b64encode(open(path, "rb").read()).decode()
        for sname, w, h in sizes:
            cols = 2
            tw = {"phone": 300, "phone-land": 560, "ipad": 420, "ipad-land": 600, "desktop": 640, "wide": 640}[sname]
            html = f"<body style='margin:0;padding:14px;background:#2A1157;font-family:sans-serif;color:#fff;width:{tw * cols + 14}px' dir=rtl>"
            html += f"<div style='display:grid;grid-template-columns:repeat(2,{tw}px);gap:14px;font-size:22px;font-weight:700;text-align:center'><div>قبل</div><div style='color:#FFC700'>بعد</div>"
            for vname, _, act in views:
                if act == "menu" and w >= 1024:
                    continue
                for label in ("before", "after"):
                    html += f"<img src='{uri(f'{a.out}/raw/{sname}-{vname}-{label}.png')}' style='width:{tw}px;border-radius:10px'>"
            html += "</div>"
            pg = b.new_page(viewport={"width": tw * cols + 42, "height": 400})
            pg.set_content(html)
            pg.screenshot(path=f"{a.out}/{sname}.jpg", full_page=True, type="jpeg", quality=82)
            pg.close()
        b.close()

    text = "# اختبار لوحة الإدارة\n\n" + "\n".join(report) + "\n\n## الإخفاقات\n" + ("\n".join("- " + f for f in fails) or "لا شيء") + "\n"
    open(a.out + "/report.md", "w", encoding="utf-8").write(text)
    print(text)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
