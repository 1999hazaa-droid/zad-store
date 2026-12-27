#!/usr/bin/env python3
"""قاعدة الهوية البصرية: كل لعبة مسجّلة في المنصة يجب أن تكون في maint/look.json، وتلبس إطار زاد، وصورها من الموقع نفسه.
python3 maint/zadlook_test.py --out zadlook   (يعمل على GitHub عند الدفع إلى layout/**)"""
import argparse, functools, http.server, json, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--out", default="zadlook"); OUT = ap.parse_args().out
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
threading.Thread(target=srv.serve_forever, daemon=True).start()
host = f"http://127.0.0.1:{srv.server_port}/"
base = host + "zad-store/games/"
try: look = json.load(open(os.path.join(ROOT, "maint/look.json"), encoding="utf-8"))
except FileNotFoundError: look = {"games": [], "exempt": {}}
fails = []
def fail(m): fails.append(m); print("FAIL", m, flush=True)
STATE = """()=>({znl:document.body.classList.contains('znl'),
  ext:[...document.querySelectorAll('#stage img, #stage image')].map(i=>i.getAttribute('src')||i.getAttribute('href')||'')
      .filter(u=>/^(https?:)?\\/\\//.test(u) && u.indexOf(location.origin)!==0)})"""
with sync_playwright() as p:
    br = p.chromium.launch(args=["--no-sandbox"])
    c = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    c.route("**/*supabase.co/**", lambda r: r.abort())
    pg = c.new_page()
    pg.add_init_script("window.ZEXT=[function(A){window.__A=A}]")
    pg.goto(base + "?zlk=1"); pg.wait_for_function("window.__A && window.__A.K.length", timeout=30000); pg.wait_for_timeout(2000)
    ids = pg.evaluate("[...new Set(window.__A.K.map(g=>g.id))]")
    pg.close()
    json.dump(sorted(ids), open(os.path.join(OUT, "ids.json"), "w"))
    print("games", len(ids))
    for gid in ids:
        if gid not in look["games"]: fail(f"{gid}: ليست في maint/look.json (لعبة جديدة لم تُعتمد هويتها)")
        if gid in look.get("exempt", {}): continue
        pg = c.new_page()
        try:
            pg.goto(f"{base}?zlk=1#g={gid}", wait_until="domcontentloaded")
            try: pg.wait_for_function("document.body.classList.contains('znl')", timeout=8000)
            except Exception: pass
            pg.wait_for_timeout(300)
            s = pg.evaluate(STATE)
            if not s["znl"]: fail(f"{gid}: لم تلبس إطار زاد"); pg.screenshot(path=f"{OUT}/{gid}.jpg", type="jpeg", quality=60)
            if s["ext"]: fail(f"{gid}: صور من خارج الموقع {s['ext'][:2]}")
        except Exception as e: fail(f"{gid}: {str(e)[:100]}")
        pg.close()
    br.close()
report = "نجح" if not fails else f"فشل ({len(fails)})"
open(os.path.join(OUT, "report.txt"), "w", encoding="utf-8").write("\n".join([report] + fails))
print("ZADLOOK", report)
sys.exit(1 if fails else 0)
