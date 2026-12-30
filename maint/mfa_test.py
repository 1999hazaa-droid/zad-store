#!/usr/bin/env python3
"""اختبار واجهة التحقق بخطوتين ببيانات وهمية (لا يتصل بـ Supabase). python3 maint/mfa_test.py --out مجلد"""
import argparse, base64, functools, http.server, json, os, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UID = "00000000-0000-0000-0000-000000000001"
SIZES = {"جوال": (390, 844), "جوال-أفقي": (844, 390), "آيباد": (820, 1180), "آيباد-أفقي": (1180, 820), "كمبيوتر": (1366, 768), "كمبيوتر-طولي": (900, 1440)}
QR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><rect width='180' height='180' fill='%23222'/></svg>"

def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
def jwt(aal): return b64({"alg": "HS256"}) + "." + b64({"sub": UID, "aal": aal, "exp": int(time.time()) + 3600, "amr": [{"method": "password"}]}) + ".sig"

class Fake:
    def __init__(self, factor):
        self.factor = factor  # None | "unverified" | "verified"
    def user(self):
        f = [] if not self.factor else [{"id": "f1", "factor_type": "totp", "status": self.factor, "friendly_name": "ZAD"}]
        return {"id": UID, "email": "owner@example.test", "aud": "authenticated", "role": "authenticated", "factors": f}
    def session(self, aal):
        return {"access_token": jwt(aal), "refresh_token": "r-" + aal, "expires_in": 3600, "expires_at": int(time.time()) + 3600, "token_type": "bearer", "user": self.user()}
    def handle(self, route):
        req = route.request
        url, m = req.url, req.method
        def send(o, s=200): route.fulfill(status=s, content_type="application/json", body=json.dumps(o), headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*"})
        if m == "OPTIONS": return send({})
        if "/auth/v1/token" in url: return send(self.session("aal1"))
        if url.endswith("/auth/v1/user"): return send(self.user())
        if url.endswith("/auth/v1/factors") and m == "POST":
            self.factor = "unverified"
            return send({"id": "f1", "type": "totp", "friendly_name": "ZAD", "totp": {"qr_code": "<svg/>", "secret": "JBSWY3DPEHPK3PXP", "uri": "otpauth://totp/ZAD?secret=JBSWY3DPEHPK3PXP"}})
        if url.endswith("/challenge"): return send({"id": "c1", "type": "totp", "expires_at": int(time.time()) + 300})
        if url.endswith("/verify"):
            if json.loads(req.post_data or "{}").get("code") != "123456": return send({"code": "mfa_verification_failed", "msg": "Invalid TOTP code"}, 422)
            self.factor = "verified"
            return send(self.session("aal2"))
        if "/auth/v1/factors/" in url and m == "DELETE":
            self.factor = None
            return send({"id": "f1"})
        if "/auth/v1/logout" in url: return send({})
        if "/rpc/my_access" in url: return send({"role": "owner", "name": "مالك", "perms": {}})
        if "/rpc/is_admin" in url: return send("aal2" in base64.urlsafe_b64decode(req.headers.get("authorization", "..").split(".")[1] + "===").decode("utf-8", "ignore")) if self.factor == "verified" else send(True)
        if "/rpc/" in url: return send({})
        return send([])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="mfa-shots"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    tmp = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(tmp, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=tmp))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/zad-store/"
    fails = []
    def check(cond, name):
        print(("✓ " if cond else "✗ ") + name)
        if not cond: fails.append(name)

    with sync_playwright() as p:
        br = p.chromium.launch()
        def page(fake, size=(390, 844)):
            ctx = br.new_context(viewport={"width": size[0], "height": size[1]}, service_workers="block", locale="ar")
            ctx.route("**/*supabase.co/**", fake.handle)
            pg = ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            return ctx, pg, errs
        def login(pg, path):
            pg.goto(base + path); pg.fill("#em", "owner@example.test"); pg.fill("#pw", "not-a-real-password"); pg.click("#go")
        def fits(pg): return pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

        for path in ("manage/index.html", "manage/classic.html"):
            # دون تفعيل: يدخل كما كان
            ctx, pg, errs = page(Fake(None)); login(pg, path); pg.wait_for_timeout(1500)
            check(pg.locator("#zm-code").count() == 0 and pg.locator("#em").count() == 0, f"{path}: دخول دون رمز لمن لم يفعّل")
            # التفعيل من «حسابي»
            pg.evaluate("window.__go('account')"); pg.wait_for_selector("#zm-start"); pg.click("#zm-start"); pg.wait_for_selector("#zm-confirm")
            check(pg.get_attribute("#zm-open", "href").startswith("otpauth://"), f"{path}: رابط تطبيق المصادقة")
            if path == "manage/index.html":
                for n, s in SIZES.items():
                    pg.set_viewport_size({"width": s[0], "height": s[1]}); pg.wait_for_timeout(200)
                    pg.locator("#mfa").scroll_into_view_if_needed(); pg.screenshot(path=f"{a.out}/تفعيل-{n}.png")
                    check(fits(pg), f"تفعيل بلا تمرير أفقي: {n}")
            pg.fill("#zm-first", "000000"); pg.click("#zm-confirm"); pg.wait_for_timeout(800)
            check("غير صحيح" in pg.inner_text("#zm-msg"), f"{path}: رفض رمز خاطئ عند التفعيل")
            pg.fill("#zm-first", "123456"); pg.click("#zm-confirm"); pg.wait_for_selector("#zm-off", timeout=8000)
            check(True, f"{path}: التفعيل برمز صحيح")
            check(not errs, f"{path}: بلا أخطاء JS {errs[:2]}"); ctx.close()

            # بعد التفعيل: يُطلب الرمز
            ctx, pg, errs = page(Fake("verified")); login(pg, path); pg.wait_for_selector("#zm-code", timeout=8000)
            check(True, f"{path}: يطلب الرمز بعد كلمة المرور")
            if path == "manage/index.html":
                for n, s in SIZES.items():
                    pg.set_viewport_size({"width": s[0], "height": s[1]}); pg.wait_for_timeout(200)
                    pg.screenshot(path=f"{a.out}/الرمز-{n}.png"); check(fits(pg), f"الرمز بلا تمرير أفقي: {n}")
            pg.fill("#zm-code", "000000"); pg.click("#zm-ok"); pg.wait_for_timeout(800)
            check("غير صحيح" in pg.inner_text("#zm-err"), f"{path}: رفض رمز خاطئ")
            pg.reload(); pg.wait_for_selector("#zm-code", timeout=8000); check(True, f"{path}: إعادة التحميل لا تتخطى الرمز")
            pg.fill("#zm-code", "١٢٣٤٥٦"); pg.click("#zm-ok"); pg.wait_for_timeout(1500)
            check(pg.locator("#zm-code").count() == 0 and pg.locator("#em").count() == 0, f"{path}: يدخل برمز صحيح (أرقام عربية)")
            check(not errs, f"{path}: بلا أخطاء JS {errs[:2]}"); ctx.close()

        # صفحتا «تعلّم»
        for path, btn, em, pw in (("learn/index.html", "#zk-form [type=submit]", "#zk-em", "#zk-pw"), ("learn/admin/index.html", "#go", "#em", "#pw")):
            ctx, pg, errs = page(Fake("verified"))
            pg.goto(base + path)
            if path == "learn/index.html":
                pg.click("#zk-login summary")
            pg.fill(em, "owner@example.test"); pg.fill(pw, "not-a-real-password"); pg.click(btn)
            try:
                pg.wait_for_selector("#zm-code", timeout=8000); check(True, f"{path}: يطلب الرمز")
                pg.screenshot(path=f"{a.out}/{path.replace('/', '-')}.png")
                pg.fill("#zm-code", "123456"); pg.click("#zm-ok"); pg.wait_for_timeout(1500)
                check(pg.locator("#zm-code").count() == 0, f"{path}: يكمل بعد الرمز")
            except Exception as e:
                check(False, f"{path}: {str(e)[:120]}")
            check(not errs, f"{path}: بلا أخطاء JS {errs[:2]}"); ctx.close()
        br.close()
    srv.shutdown()
    print("فشل:", len(fails))
    sys.exit(1 if fails else 0)

main()
