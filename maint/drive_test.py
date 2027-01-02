#!/usr/bin/env python3
"""اختبار لعبة «الطريق إلى المعرفة» على 8 مقاسات (هاتف وآيباد وكمبيوتر، طولًا وعرضًا):
يفشل عند خطأ JS أو ملف مفقود أو تمرير أفقي أو زر خارج الشاشة أو مغطّى، أو إن لم يعمل التحكم. يحفظ الصور.
  python3 maint/drive_test.py [--out drive-shots]"""
import argparse, functools, http.server, json, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
BTNS = """(ids) => ids.filter(id => { const e = document.getElementById(id) || document.querySelector(id); const r = e.getBoundingClientRect();
  if (r.width < 44 || r.height < 44 || r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return true;
  const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(t === e || e.contains(t)); })"""


# البوابات ورقمها يجب أن تبقى ظاهرة: لا يغطيها شيء من الواجهة
COVER = """() => (document.body.dataset.gates || '').split(';').filter(Boolean).map((p, i) => { const [x, y] = p.split(',').map(Number);
  const pts = [[x, y], [x, y - 12], [x, y + 12]];
  return pts.every(([a, b]) => document.elementFromPoint(a, b) && document.elementFromPoint(a, b).id === 'view') ? null : 'البوابة ' + (i + 1); }).filter(Boolean)"""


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
            pg.wait_for_function("!document.querySelector('[data-level]').disabled", timeout=30000)
            shot = lambda n: pg.screenshot(path=f'{a.out}/{name}-{n}.png')
            attr = lambda k: pg.evaluate(f"document.body.dataset.{k}")
            asked = lambda: pg.wait_for_function("document.body.dataset.state === 'ask'", timeout=60000)
            shot('1-start')
            errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['[data-level="3"]', '[data-level="5"]', '[data-level="10"]', '.rnd'])]
            pg.click('[data-level="10"]'); asked(); pg.wait_for_timeout(400); shot('2-ask')
            errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['left', 'choose', 'right', 'pause', '.rnd'])]
            errs += ['مغطّى: ' + c for c in pg.evaluate(COVER)]
            if pg.evaluate("(() => { const q = document.getElementById('quiz').getBoundingClientRect(); return [...document.querySelectorAll('#pics img')].some(i => { const r = i.getBoundingClientRect(); return r.left < q.left - 1 || r.right > q.right + 1 || r.bottom > q.bottom + 1; }); })()"): errs.append('صور العد خارج لوحة السؤال')
            right = int(attr('right')); wrong = (right + 1) % 3
            def go_to(i):
                while int(attr('lane')) > i: pg.click('#left')
                while int(attr('lane')) < i: pg.keyboard.press('ArrowRight')
            go_to(wrong); pg.click('#choose'); pg.wait_for_timeout(700); shot('3-wrong')
            if attr('state') != 'ask': errs.append('الإجابة الخاطئة لم تُبقِ السؤال')
            if not pg.locator('#pics.counted').count(): errs.append('لم تظهر أرقام العد بعد الخطأ')
            errs += ['مغطّى: ' + c for c in pg.evaluate(COVER)]
            pg.click('#pause'); before = pg.evaluate("document.body.dataset.state"); pg.click('#pause')
            if before != 'ask': errs.append('الإيقاف المؤقت غيّر الحالة')
            for q in range(5):
                asked(); right = int(attr('right'))
                if q == 1:
                    x, y = map(int, attr('gates').split(';')[right].split(',')); pg.mouse.click(x, y)
                elif q == 2:
                    go_to(right); pg.keyboard.press('ArrowUp')
                else:
                    go_to(right); pg.click('#choose')
                if attr('state') not in ('pass',): errs.append(f'السؤال {q + 1}: الاختيار الصحيح لم يعبر'); break
                if q == 0: pg.wait_for_timeout(150); shot('4-pass')
                pg.wait_for_function("document.body.dataset.state !== 'pass'", timeout=60000)
            pg.wait_for_function("document.body.dataset.state === 'end'", timeout=60000); shot('5-end')
            stars = pg.inner_text('#stars')
            if stars != '⭐⭐☆': errs.append('النجوم غير متوقعة: ' + stars)
            errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['again', 'levels'])]
            saved = pg.evaluate("[localStorage.getItem('hg_lv:'), localStorage.getItem('hg_log:')]")
            if json.loads(saved[0] or '{}').get('zdrive') != [0, 0, 2]: errs.append('النجوم لم تُحفظ: ' + str(saved[0]))
            if not any(e.get('i') == 'zdrive' for e in json.loads(saved[1] or '[]')): errs.append('السجل لم يُحفظ')
            pg.click('#again'); asked()
            if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"): errs.append('تمرير أفقي')
            report.append({'size': name, 'problems': errs, 'fps_software': pg.inner_text('#fps')})
            bad += errs; c.close()
        # داخل أقسام الألعاب: البطاقة في الأعمار ٣–٦ والصف الأول فقط، وتفتح صفحة اللعبة
        top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, 'zad-store'))
        s2 = http.server.ThreadingHTTPServer(('127.0.0.1', 8792), functools.partial(Quiet, directory=top))
        threading.Thread(target=s2.serve_forever, daemon=True).start()
        errs = []
        c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
        c.route('**/*supabase.co/**', lambda r: r.abort())
        pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append('خطأ JS: ' + str(e)))
        pg.add_init_script("window.ZEXT=[function(A){window.__A=A}]")
        pg.goto('http://127.0.0.1:8792/zad-store/games/'); pg.wait_for_function("window.__A && window.__A.K.some(g => g.id === 'zdrive')", timeout=30000)
        pg.wait_for_timeout(2000)
        where = pg.evaluate("window.__A.st.filter(s => s.games.includes('zdrive')).map(s => s.id).sort().join()")
        if where != 'a3,a4,a5,a6,g1': errs.append('الأقسام: ' + where)
        cats = pg.evaluate("['a3','a4','a5','a6','g1'].map(i => i + ':' + window.__A.ZCAT[i].cats.filter(c => c[4].includes('zdrive')).map(c => c[1]).join())")
        print('الأقسام', cats)
        # صفحة جديدة: تغيير # وحده لا يعيد تحميل الصفحة. نفتح قسم عمر ٥ ونلمس البطاقة كالطفل
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append('خطأ JS: ' + str(e)))
        pg.goto('http://127.0.0.1:8792/zad-store/games/#s=a5'); card = pg.locator('.gcard[data-g="zdrive"]').first
        card.wait_for(timeout=30000); card.scroll_into_view_if_needed(); pg.wait_for_timeout(800)
        pg.screenshot(path=f'{a.out}/platform-section.png')
        card.click(); pg.wait_for_url('**/games/drive/**', timeout=20000)
        pg.wait_for_function("!document.querySelector('[data-level]').disabled", timeout=30000)
        pg.screenshot(path=f'{a.out}/platform-open.png')
        report.append({'size': 'platform', 'problems': errs, 'sections': cats}); bad += errs; c.close()
        b.close()
    json.dump(report, open(f'{a.out}/report.json', 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
