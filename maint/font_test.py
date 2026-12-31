#!/usr/bin/env python3
"""فحص توحيد خط Cairo: يفتح كل الصفحات ويسجّل أي نص ظاهر بخط غير Cairo أو أي فشل تحميل خط،
ويصوّر صفحات رئيسية قبل (--before) وبعد على 3 أجهزة رأسيًا وأفقيًا (Chromium وWebKit). لا يرسل شيئًا خارج الخادم المحلي.
  python3 maint/font_test.py --before <مجلد نسخة قبل> --out font-shots
"""
import argparse, collections, functools, http.server, os, subprocess, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="font-shots"); A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(root):
    d = tempfile.mkdtemp(); os.symlink(os.path.abspath(root), os.path.join(d, "zad-store"))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/zad-store/" % s.server_address[1]

NEW, OLD = serve(ROOT), serve(A.before)
SIZES = [("phone", 390, 844), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("pc", 1366, 768), ("pc-tall", 1080, 1920)]
SHOTS = [("home", ""), ("games", "games/"), ("subject", "subject/"), ("challenge", "live/"), ("achievements", "achievements/"), ("admin", "manage/")]
AUDIT = r"""() => { const out = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) || e.closest('svg')) continue;
    const t = e.matches('input,textarea,select') ? (e.placeholder || e.value || e.type) : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
    if (!t || !/[A-Za-z0-9\u0600-\u06FF]/.test(t) || !e.getClientRects().length) continue;
    const f = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (f !== 'Cairo') out.push([f, e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''), t.slice(0, 30)]);
  }
  return out; }"""
LOADED = "() => document.fonts.ready.then(() => [...document.fonts].filter(f => f.family.replace(/[\"']/g,'') === 'Cairo').map(f => f.status))"

def ctx(b, w, h):
    c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", reduced_motion="reduce")
    c.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1") else r.abort())
    return c

def open_page(pg, url):
    pg.goto(url, wait_until="load", timeout=20000); pg.wait_for_timeout(700)

report, bad_fonts, not_loaded, errors = collections.defaultdict(set), set(), [], []
pages = [f for f in subprocess.check_output(["git", "-C", ROOT, "-c", "core.quotepath=off", "ls-files", "*.html"], text=True).split("\n") if f and not f.startswith(("maint/", "docs/"))]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = ctx(b, 390, 844).new_page()
    pg.on("requestfailed", lambda r: r.url.startswith("http://127.0.0.1") and "/fonts/" in r.url and r.failure != "net::ERR_ABORTED" and bad_fonts.add(r.url))
    pg.on("response", lambda r: "/fonts/" in r.url and r.status >= 400 and bad_fonts.add(r.url))
    for f in pages:
        try:
            open_page(pg, NEW + f.replace("index.html", ""))
            for fam, el, txt in pg.evaluate(AUDIT): report[(fam, el)].add((f, txt))
            st = pg.evaluate(LOADED)
            if "loaded" not in st: not_loaded.append(f)
        except Exception as ex:
            errors.append("%s: %s" % (f, str(ex).split("\n")[0][:100]))
    b.close()
    for engine in ("chromium", "webkit"):
        b = getattr(p, engine).launch()
        for size, w, h in SIZES:
            for name, path in SHOTS:
                for tag, base in (("before", OLD), ("after", NEW)):
                    if engine == "webkit" and name not in ("home", "games"): continue
                    c = ctx(b, w, h); pg = c.new_page()
                    try:
                        open_page(pg, base + path); pg.wait_for_timeout(800)
                        pg.screenshot(path=os.path.join(A.out, "%s-%s-%s-%s.png" % (engine, size, name, tag)))
                        if tag == "after":
                            over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                            if over > 1: errors.append("hscroll %s %s %s %dpx" % (engine, size, name, over))
                    except Exception as ex:
                        errors.append("%s %s %s: %s" % (engine, size, name, str(ex).split("\n")[0][:100]))
                    c.close()
        b.close()

lines = ["pages %d" % len(pages), "font failures %d" % len(bad_fonts)] + sorted(bad_fonts)
lines += ["pages without a loaded Cairo face %d" % len(not_loaded)] + not_loaded
lines += ["non-Cairo text groups %d" % len(report)]
for (fam, el), v in sorted(report.items(), key=lambda kv: -len(kv[1])):
    lines.append("%s | %s | %d | %s" % (fam, el, len(v), "; ".join("%s «%s»" % x for x in sorted(v)[:3])))
lines += ["errors %d" % len(errors)] + errors
open(os.path.join(A.out, "report.txt"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
