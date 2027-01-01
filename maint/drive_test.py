#!/usr/bin/env python3
"""اختبار لعبة «الطريق إلى المعرفة» على 8 مقاسات (هاتف وآيباد وكمبيوتر، طولًا وعرضًا):
يفشل عند خطأ JS أو ملف مفقود أو تمرير أفقي أو زر خارج الشاشة أو مغطّى، أو إن لم يعمل التحكم. يحفظ الصور.
  python3 maint/drive_test.py [--out drive-shots]"""
import argparse, functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
BTNS = """(ids) => ids.filter(id => { const e = document.getElementById(id) || document.querySelector(id); const r = e.getBoundingClientRect();
  if (r.width < 44 || r.height < 44 || r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return true;
  const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(t === e || e.contains(t)); })"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='drive-shots'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8791), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad, report = [], []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for w, h in SIZES:
            name, errs = f'{w}x{h}', []
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1300, device_scale_factor=2 if w < 1300 else 1)
            pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append('خطأ JS: ' + str(e)))
            pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
            pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
            pg.goto('http://127.0.0.1:8791/games/drive/?fps=1', wait_until='load')
            pg.wait_for_function("!document.getElementById('go').disabled", timeout=30000)
            pg.screenshot(path=f'{a.out}/{name}-1-start.png')
            errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['go', '.rnd'])]
            pg.click('#go'); pg.wait_for_timeout(1500)
            errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['left', 'right', 'pause', '.rnd'])]
            lane = lambda: pg.evaluate("document.body.dataset.lane")
            pg.click('#left'); pg.wait_for_timeout(900)
            if lane() != '0': errs.append('السهم الأيسر لا يعمل')
            pg.screenshot(path=f'{a.out}/{name}-2-left.png')
            pg.click('#right'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(900)
            if lane() != '2': errs.append('السهم الأيمن أو لوحة المفاتيح لا يعمل')
            pg.screenshot(path=f'{a.out}/{name}-3-right.png')
            pg.mouse.move(w * .6, h * .6); pg.mouse.down(); pg.mouse.move(w * .2, h * .6); pg.mouse.up()
            if lane() != '1': errs.append('السحب لا يعمل')
            pg.click('#pause')
            if pg.get_attribute('#pause', 'aria-pressed') != 'true': errs.append('الإيقاف المؤقت لا يعمل')
            if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"): errs.append('تمرير أفقي')
            report.append({'size': name, 'problems': errs, 'fps_software': pg.inner_text('#fps')})
            bad += errs; c.close()
        b.close()
    json.dump(report, open(f'{a.out}/report.json', 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
