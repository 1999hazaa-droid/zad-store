#!/usr/bin/env python3
"""يبني مجلد تجربة مستقلًا للشكل الجديد (لعبة الجمع): python3 maint/look_build.py <مجلد>
يشغّل اللعبة كاملة وينسخ الملفات التي تطلبها فقط. لا يغيّر الموقع. يحتاج playwright (CHROME اختياري)."""
import functools, http.server, os, re, shutil, sys, tempfile, threading, urllib.parse
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1])
rd = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()

page = rd("games/index.html")
# نسخة التجربة: بلا أقفال الأقسام ولا إحصاءات ولا مساعد ولا عمل دون إنترنت
page = re.sub(r'<script[^>]*src="[^"]*(zsections|zguard|zrecent|zstat|zaccess|zassist|offline)\.js[^"]*"[^>]*></script>', "", page)
page = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', "", page)
boot = ('<script>if(!location.hash)location.hash="g=add";</script>'
        '<style>.ztb-back,#menu,#back,.zm-tab,.ztab,.zfo,.glinks{display:none!important}.ztop a{pointer-events:none}</style>')
page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + boot, 1)
skin = rd("games/zlook.js").replace("var LIVE = false", "var LIVE = true", 1)

wrap = ('<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>تجربة الشكل الجديد: لعبة الجمع</title>'
        '<meta name="claude:search" content="تجربة خاصة للشكل الجديد المقترح للعبة الجمع للصف الأول في منصة زاد. يختار الطفل المستوى ثم يسحب العدد إلى الفراغ أو يلمسه.">'
        '<style>html,body{margin:0;height:100%;background:#2a0e66}iframe{border:0;width:100%;height:100vh;height:100dvh;display:block}</style>'
        '</head><body><iframe src="games/index.html" title="لعبة الجمع" allow="autoplay"></iframe></body></html>')

src = tempfile.mkdtemp(); site = os.path.join(src, "zad-store")
shutil.copytree(ROOT, site, ignore=shutil.ignore_patterns(".git", "node_modules"))
open(os.path.join(site, "games/index.html"), "w", encoding="utf-8").write(page)
open(os.path.join(site, "games/zlook.js"), "w", encoding="utf-8").write(skin)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=src))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{s.server_port}/zad-store/"
seen = set()

def answer(pg):
    return pg.evaluate("()=>{const n=document.querySelector('#stage .eq').textContent.match(/\\d+/g).map(Number);return n[0]+n[1]}")

with sync_playwright() as p:
    kw = {"args": ["--no-sandbox", "--no-zygote"]}
    if os.environ.get("CHROME"): kw["executable_path"] = os.environ["CHROME"]
    br = p.chromium.launch(**kw)
    for w, h in ((390, 844), (820, 1180), (1366, 768)):
        c = br.new_context(viewport={"width": w, "height": h}, service_workers="block")
        c.route("**/*supabase.co/**", lambda r: r.abort())
        pg = c.new_page()
        pg.on("request", lambda r: r.url.startswith(base) and seen.add(urllib.parse.unquote(r.url[len(base):].split("?")[0].split("#")[0])))
        pg.goto(base + "games/index.html"); pg.wait_for_selector("#stage .lvpick button")
        for level in range(3):
            btns = pg.query_selector_all("#stage .lvpick button:not([disabled])")
            if btns: btns[min(level, len(btns) - 1)].click()
            for _ in range(20):
                pg.wait_for_function("()=>document.querySelector('#stage .win')||document.querySelector('#opts .opt:not(.ok)')&&!document.querySelector('.zlk-slot.full')", timeout=20000)
                if pg.query_selector("#stage .win"): break
                val = answer(pg)
                for o in pg.query_selector_all("#opts .opt"):
                    if o.inner_text().strip() == str(val): o.click(); break
                pg.wait_for_timeout(150)
            pg.wait_for_timeout(800)
            nxt = pg.query_selector("#stage .win .btn-big:not(#menu)")
            if nxt: nxt.click(); pg.wait_for_timeout(900)
        c.close()
    br.close()

for n in ("boing", "pop", "chime", "celebrate"):
    seen.add(f"games/audio/s/{n}.mp3")

shutil.rmtree(OUT, ignore_errors=True)
files = []
for f in sorted(seen):
    a = os.path.join(site, f)
    if not os.path.isfile(a): continue
    b = os.path.join(OUT, f); os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copy(a, b); files.append(f)
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(wrap)
print(len(files) + 1, "ملفًا،", sum(os.path.getsize(os.path.join(OUT, f)) for f in files) // 1024, "KB")
