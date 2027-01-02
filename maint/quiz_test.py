#!/usr/bin/env python3
"""تحدي الأسئلة games/drive/quiz/: صحة المحتوى لكل فئة، والإجابات الصحيحة والخاطئة، وعدم الاحتساب قبل وصول السيارة،
وقفل الفئة بملف الطفل، وثمانية مقاسات.  python3 maint/quiz_test.py [--out drive-shots/quiz]"""
import argparse, functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
from drive_test import BTNS, COVER, SIZES, ROOT, Quiet

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='drive-shots/quiz'); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8794), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8794/games/drive/quiz/'
SPY = """window.__speech=0;window.__plays=[];if(window.speechSynthesis)speechSynthesis.speak=()=>{window.__speech++};
HTMLMediaElement.prototype.play=function(){window.__plays.push(this.src.split('/').pop());return Promise.resolve()};"""
# يولّد مئات الأسئلة لكل فئة ويتحقق من صحتها (يعيد حساب العمليات بدل تصديق المولّد)
CONTENT = r"""() => { const bad = [], imgs = new Set(), types = {};
  const grades = {a1:[1],a3:[1],a5:[1],g1:[1,2],g3:[3,4]};
  for (const g in ZQ.groups) for (const gr of grades[g]) for (let n = 0; n < 150; n++) { const r = ZQ.round(g, gr, 5);
    if (r.length !== 5) bad.push(g + ' جولة ناقصة');
    for (const q of r) { (types[g] ||= new Set()).add(q.type);
      const vals = q.opts.map(o => o.k + o.v), right = q.opts[q.a];
      if (q.opts.length !== 3 || new Set(vals).size !== 3 || !right) bad.push(g + ' خيارات: ' + q.q + ' ' + vals);
      [...q.opts, ...q.show].forEach(o => o.k === 'img' && imgs.add(o.v));
      const m = q.q.match(/^(\d+) ([+−×÷]) (\d+) = ؟$/);
      if (m) { const [x, y] = [+m[1], +m[3]]; const v = {'+': x + y, '−': x - y, '×': x * y, '÷': x / y}[m[2]]; if (+right.v !== v) bad.push('حساب: ' + q.q + ' ≠ ' + right.v); }
      if (q.count && right.v !== q.show.length) bad.push('عدّ: ' + q.show.length + ' ≠ ' + right.v);
      if (q.q === 'أيّ عدد أكبر؟' && +right.v !== Math.max(...q.opts.map(o => +o.v))) bad.push('أكبر: ' + vals);
      if ((q.q === 'أين هذا اللون؟' || q.q === 'أين هذا الشكل؟' || q.q === 'أين هذه الصورة؟') && right.v !== q.show[0].v) bad.push('مطابقة: ' + q.q);
    } }
  return { bad: [...new Set(bad)].slice(0, 20), imgs: [...imgs], types: Object.fromEntries(Object.entries(types).map(([k, v]) => [k, [...v]])) }; }"""
bad, report = [], []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(w, h, errs, url, profile=None):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1300, device_scale_factor=2 if w < 1300 else 1)
        c.add_init_script(SPY)
        if profile: c.add_init_script(f"localStorage.setItem('hg_cur','س');localStorage.setItem('hg_kid:س', JSON.stringify({json.dumps(profile)}))")
        pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append('خطأ JS: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(url, wait_until='load'); pg.wait_for_selector('#groups button', timeout=30000)
        return c, pg

    errs = []
    c, pg = page(390, 844, errs, URL + '?pick=1')
    res = pg.evaluate(CONTENT); errs += res['bad']
    for i in res['imgs']:
        if not os.path.exists(f'{ROOT}/images/zad/{i}.webp'): errs.append('صورة مفقودة ' + i)
    report.append({'content': res['types'], 'problems': errs}); bad += errs; c.close()

    errs = []
    for prof, want in [({'age': 2}, 'a1'), ({'age': 4}, 'a3'), ({'age': 6}, 'a5'), ({'grade': 2, 'age': 7}, 'g1'), ({'grade': 4}, 'g3')]:
        c, pg = page(390, 844, errs, URL, prof)
        got = pg.eval_on_selector_all('#groups button', 'l => l.map(x => x.dataset.group)')
        if got != [want]: errs.append(f'ملف {prof}: ظهرت {got}')
        c.close()
    report.append({'profile_lock': 'a1 a3 a5 g1 g3', 'problems': errs}); bad += errs

    order = ['a1', 'a3', 'a5', 'g1', 'g3', 'a5', 'a3', 'g3']
    for (w, h), group in zip(SIZES, order):
        name, errs = f'{w}x{h}', []
        c, pg = page(w, h, errs, URL + '?pick=1')
        attr = lambda k: pg.evaluate(f"document.body.dataset.{k}")
        shot = lambda n: pg.screenshot(path=f'{a.out}/{name}-{group}-{n}.png')
        asked = lambda: pg.wait_for_function("document.body.dataset.state === 'ask'", timeout=90000)
        def go_to(i):
            while int(attr('lane')) > i: pg.click('#left')
            while int(attr('lane')) < i: pg.keyboard.press('ArrowRight')
        def inside():
            return pg.evaluate("(() => { const q = document.getElementById('quiz').getBoundingClientRect(); const top = document.querySelector('.bar').getBoundingClientRect().bottom; return q.top >= top && q.bottom <= innerHeight && [...document.querySelectorAll('#quiz canvas, #quiz p, #quiz b, #replay')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= q.left - 1 && r.right <= q.right + 1 && r.bottom <= q.bottom + 1); }); })()")
        shot('1-start')
        errs += ['زر: ' + i for i in pg.evaluate(BTNS, [f'[data-group="{g}"]' for g in ['a1', 'a3', 'a5', 'g1', 'g3']] + ['sound', '.rnd'])]
        if pg.evaluate('window.__plays.length'): errs.append('صوت قبل أي لمسة')
        pg.click(f'[data-group="{group}"]'); asked(); pg.wait_for_timeout(500); shot('2-ask')
        errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['left', 'choose', 'right', 'replay', 'sound', 'pause', '.rnd'])]
        errs += ['مغطّى: ' + x for x in pg.evaluate(COVER)]
        if not inside(): errs.append('لوحة السؤال: محتوى خارجها')
        pg.click('#replay'); pg.click('#sound'); pg.click('#sound')
        right = int(attr('right')); wrong = (right + 1) % 3
        go_to(wrong); pg.click('#choose')
        if attr('state') != 'go' or attr('score') != '0': errs.append('احتُسبت الإجابة قبل وصول السيارة')
        pg.wait_for_function("document.body.dataset.state !== 'go'", timeout=90000); asked(); pg.wait_for_timeout(400); shot('3-wrong')
        if 'لا بأس' not in pg.inner_text('#msg'): errs.append('لم يظهر التلميح')
        if not inside(): errs.append('لوحة التلميح: محتوى خارجها')
        pg.click('#pause'); pg.keyboard.press('ArrowUp')
        if attr('state') != 'ask': errs.append('قُبلت إجابة أثناء الإيقاف')
        pg.click('#pause')
        for n in range(5):
            asked(); right = int(attr('right'))
            if n == 1:
                x, y = map(int, attr('gates').split(';')[right].split(',')); pg.mouse.click(x, y)
            elif n == 2:
                go_to(right); pg.keyboard.press('ArrowUp')
            else:
                go_to(right); pg.click('#choose')
            if attr('state') != 'go': errs.append(f'السؤال {n + 1}: لم يبدأ الاختيار ({attr("state")})'); break
            pg.wait_for_function("document.body.dataset.state !== 'go'", timeout=90000)
            if attr('state') != 'pass': errs.append(f'السؤال {n + 1}: الصحيح لم يُقبل'); break
            if n == 0: shot('4-right')
            pg.wait_for_function("document.body.dataset.state !== 'pass'", timeout=90000)
            if n < 4: asked(); pg.wait_for_timeout(300); shot(f'q{n + 2}')
        pg.wait_for_function("document.body.dataset.state === 'end'", timeout=90000); shot('5-end')
        if attr('score') != '4' or pg.inner_text('#stars') != '⭐⭐☆': errs.append('النتيجة غير متوقعة ' + str(attr('score')))
        errs += ['زر: ' + i for i in pg.evaluate(BTNS, ['again', 'other'])]
        if pg.evaluate('window.__speech'): errs.append('استُعمل صوت الجهاز')
        if pg.evaluate("Object.keys(localStorage).filter(k => k.startsWith('hg_')).length"): errs.append('حُفظ شيء في تقدّم الطفل')
        if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"): errs.append('تمرير أفقي')
        plays = pg.evaluate('window.__plays')
        report.append({'size': name, 'group': group, 'clips': len(plays), 'problems': errs}); bad += errs; c.close()
    b.close()
json.dump(report, open(f'{a.out}/report.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(report, ensure_ascii=False, indent=1))
sys.exit(1 if bad else 0)
