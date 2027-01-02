#!/usr/bin/env python3
"""نموذج القيادة games/drive/proto/ على 8 مقاسات: أخطاء، ملفات مفقودة، أزرار، حدود الطريق، لوحة المفاتيح، السحب، بلا صوت. يحفظ صورًا وتسجيلًا.
  python3 maint/proto_test.py [--out drive-shots/proto]"""
import argparse, functools, http.server, json, os, shutil, sys, threading
from playwright.sync_api import sync_playwright
from drive_test import BTNS, SIZES, ROOT, Quiet

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='drive-shots/proto'); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8793), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8793/games/drive/proto/'
SPY = "window.__snd=0;['AudioContext','webkitAudioContext','Audio'].forEach(k=>{const O=window[k];if(O)window[k]=function(...x){window.__snd++;return new O(...x)}})"
bad, report = [], []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(w, h, errs, **kw):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1300, device_scale_factor=2 if w < 1300 else 1, **kw)
        c.add_init_script(SPY); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append('خطأ JS: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(URL + '?fps=1', wait_until='load'); pg.wait_for_function("!document.getElementById('go').disabled", timeout=30000)
        return c, pg
    for w, h in SIZES:
        name, errs = f'{w}x{h}', []
        c, pg = page(w, h, errs)
        lane = lambda: pg.evaluate("document.body.dataset.lane")
        inside = lambda: 0 < int(pg.evaluate("document.body.dataset.carx")) < w
        shot = lambda n: pg.screenshot(path=f'{a.out}/{name}-{n}.png')
        shot('1-start')
        errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['go', 'pause', '.rnd'])]
        pg.click('#go'); pg.wait_for_timeout(1200)
        errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['left', 'right', 'pause', '.rnd'])]
        if pg.evaluate("document.querySelector('.brand img').naturalWidth") < 1: errs.append('الشعار لم يظهر')
        shot('2-middle')
        for _ in range(3): pg.click('#left')
        pg.wait_for_timeout(2000)
        if lane() != '0' or not inside(): errs.append('الحد الأيسر')
        shot('3-left')
        for _ in range(4): pg.click('#right')
        pg.wait_for_timeout(2000)
        if lane() != '2' or not inside(): errs.append('الحد الأيمن')
        shot('4-right')
        pg.keyboard.press('a'); pg.keyboard.press('ArrowLeft'); pg.keyboard.press('d')
        if lane() != '1': errs.append('لوحة المفاتيح')
        pg.mouse.move(w * .7, h * .6); pg.mouse.down(); pg.mouse.move(w * .25, h * .6); pg.mouse.up()
        if lane() != '0': errs.append('السحب')
        pg.click('#pause'); pg.keyboard.press('d')
        if lane() != '0': errs.append('التحكم يعمل أثناء الإيقاف')
        pg.click('#pause')
        if pg.evaluate('window.__snd'): errs.append('أُنشئ صوت')
        if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"): errs.append('تمرير أفقي')
        report.append({'size': name, 'problems': errs, 'fps_software': pg.inner_text('#fps')}); bad += errs; c.close()
    errs = []
    c, pg = page(390, 844, errs, record_video_dir=a.out + '/video', record_video_size={'width': 390, 'height': 844})
    pg.click('#go'); pg.wait_for_timeout(2000)
    for btn in ['#left', '#right', '#right', '#left']:
        pg.click(btn); pg.wait_for_timeout(1800)
    v = pg.video.path(); c.close(); shutil.move(v, a.out + '/drive.webm'); shutil.rmtree(a.out + '/video', ignore_errors=True)
    b.close()
json.dump(report, open(f'{a.out}/report.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(report, ensure_ascii=False, indent=1))
sys.exit(1 if bad else 0)
