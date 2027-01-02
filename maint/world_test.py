#!/usr/bin/env python3
"""اختبار «عالم مغامرات زاد»: يلعب كل منطقة بطيار آلي (لوحة المفاتيح)، بخطأ متعمد ثم صواب، على ٨ مقاسات.
   يتحقق من: التحميل عند الحاجة، قفل المنطقة حسب العمر، عدم الحفظ، عدم صوت الجهاز، عدم تداخل اللوحة والأزرار. يُشغَّل في GitHub Actions."""
import argparse, functools, http.server, json, os, threading, time
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='drive-shots/world'); A = ap.parse_args(); os.makedirs(A.out, exist_ok=True)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8795), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8795/games/drive/world/'
INIT = """window.__speech=0;window.__plays=[];if(window.speechSynthesis){speechSynthesis.speak=()=>{window.__speech++}}
HTMLMediaElement.prototype.play=function(){window.__plays.push(this.src.split('/').pop());return Promise.resolve()};"""
AREAS = ['city', 'garden', 'numbers', 'letters', 'science']
# المقاس، اللمس، الفئة، المناطق التي تُلعب
RUNS = [((375, 667), True, 'a1', ['city', 'garden', 'numbers', 'science']), ((390, 844), True, 'a3', ['city', 'garden', 'numbers']),
        ((844, 390), True, 'a5', ['letters', 'numbers']), ((744, 1133), True, 'g1', ['letters', 'science', 'city']),
        ((820, 1180), True, 'g3', ['numbers', 'letters']), ((1180, 820), True, 'a5', ['science', 'garden']),
        ((1366, 768), False, 'g3', ['science', 'garden', 'city']), ((1920, 1080), False, 'g1', ['numbers', 'garden'])]
results, problems_all = [], 0

def data(pg): return pg.evaluate("Object.assign({}, document.body.dataset)")

def layout(pg, P, tag):
    bad = pg.evaluate("""()=>{const o=[],W=innerWidth,H=innerHeight,box=id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.offsetParent!==null||id==='card'&&!e.hidden?e.getBoundingClientRect():null};
      for(const id of ['hud','ctl','card','map']){const r=box(id);if(r&&(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1))o.push(id+' outside')}
      const h=box('hud');if(h)for(const b of document.querySelectorAll('.ctl button')){if(b.hidden)continue;const r=b.getBoundingClientRect();if(r.left<h.right&&r.right>h.left&&r.top<h.bottom&&r.bottom>h.top)o.push('hud over '+b.id)}
      if(h&&h.height>H*(W>H?0.62:0.36))o.push('hud tall '+Math.round(h.height));
      for(const b of document.querySelectorAll('.map button,.card button,.ctl button')){const r=b.getBoundingClientRect();if(r.width&&(r.width<44||r.height<44))o.push('small button '+(b.id||b.textContent.trim()))}
      const c=document.getElementById('view'),r=c.getBoundingClientRect();
      if(Math.abs(r.height-H)>1||Math.abs(r.width-W)>1||r.top<-1)o.push('canvas '+Math.round(r.top)+','+Math.round(r.width)+'x'+Math.round(r.height)+' buffer '+c.width+'x'+c.height+' win '+W+'x'+H);
      if(Math.abs(c.height/c.width-H/W)>0.02)o.push('buffer aspect '+c.width+'x'+c.height);
      return o}""")
    for b in bad: P.append(f'{tag}: {b}')

def autopilot(pg, P, tag, shot):
    """يلعب المهمة الحالية حتى تنتهي المنطقة."""
    t0, wrong_done, shots, last_m = time.time(), False, set(), None
    while time.time() - t0 < 240:
        d = data(pg); st = d.get('state'); mission = d.get('mission', '')
        if st == 'end': return True
        if st == 'card':
            if pg.locator('#picks button').count():
                shot(f'{tag}-question'); layout(pg, P, tag + ' question')
                if pg.locator('#picks button[data-ok="0"]').count():
                    pg.locator('#picks button[data-ok="0"]').first.click(); pg.wait_for_timeout(150)
                    if data(pg).get('state') != 'card': P.append(f'{tag}: wrong pick left the question')
                pg.locator('#picks button[data-ok="1"]').click(); pg.wait_for_timeout(600)
            elif pg.locator('#next').is_visible():
                if f'{mission}-card' not in shots: shots.add(f'{mission}-card'); shot(f'{tag}-{mission}-card'); layout(pg, P, tag + ' card')
                pg.locator('#next').click(); pg.wait_for_timeout(150)
            continue
        if st != 'play': pg.wait_for_timeout(100); continue
        if mission != last_m:
            last_m, wrong_done = mission, False
            pg.wait_for_timeout(500); shot(f'{tag}-{mission}'); layout(pg, P, f'{tag} {mission}')
        if mission == 'lights':
            lt = d.get('light')
            if lt == 'red':
                shot(f'{tag}-red'); pg.keyboard.press('Space')
                if data(pg).get('light') != 'stopped': P.append(f'{tag}: stop did not stop')
            elif lt == 'ready': pg.keyboard.press('ArrowUp')
            pg.wait_for_timeout(100); continue
        good = [int(x) for x in d.get('good', '').split(',') if x != '']
        bad = [int(x) for x in d.get('bad', '').split(',') if x != '']
        lane = int(d.get('lane', 1))
        target = good[0] if good else lane
        if not wrong_done and bad:
            target = bad[0]
        while lane != target:
            pg.keyboard.press('ArrowLeft' if target < lane else 'ArrowRight'); lane += -1 if target < lane else 1
        if not wrong_done and bad and int(d.get('mistakes', 0)) > 0: wrong_done = True; shot(f'{tag}-{mission}-wrong')
        elif not wrong_done and int(d.get('mistakes', 0)) > 0: wrong_done = True
        pg.wait_for_timeout(80)
    P.append(f'{tag}: timed out in {last_m} {data(pg)}'); shot(f'{tag}-stuck'); return False

with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for (w, h), touch, group, areas in RUNS:
        P = []; ctx = br.new_context(viewport={'width': w, 'height': h}, has_touch=touch, reduced_motion='no-preference'); ctx.add_init_script(INIT)
        pg = ctx.new_page(); reqs = []
        pg.on('pageerror', lambda e: P.append('js: ' + str(e)))
        pg.on('console', lambda m: P.append('console: ' + m.text) if m.type == 'error' else None)
        pg.on('response', lambda r: (reqs.append(r.url.split('/zad')[-1]), P.append(f'{r.status} {r.url}') if r.status >= 400 else None))
        shot = lambda n: pg.screenshot(path=f'{A.out}/{w}x{h}-{n}.png')
        pg.goto(URL + '?pick=1&fast=1'); pg.wait_for_selector('#groups button', timeout=30000); pg.wait_for_timeout(600)
        layout(pg, P, 'groups'); shot(f'{group}-0-groups')
        pg.locator(f'#groups button[data-group="{group}"]').click(); pg.wait_for_timeout(500); shot(f'{group}-1-map'); layout(pg, P, 'map')
        if any('/areas/' in r for r in reqs): P.append('area code loaded before choosing')
        locked = [a for a in AREAS if pg.locator(f'#areas button[data-area="{a}"]').is_disabled()]
        want = ['letters'] if group in ('a1', 'a3') else []
        if locked != want: P.append(f'locked {locked} expected {want}')
        info = {'size': f'{w}x{h}', 'group': group, 'areas': {}}
        for a in areas:
            n0 = len(reqs)
            pg.locator(f'#areas button[data-area="{a}"]').click()
            pg.wait_for_function("document.body.dataset.state==='play'", timeout=30000)
            new = [r for r in reqs[n0:] if '/areas/' in r]
            if not any(f'{a}.js' in r for r in new) or len(new) > 1: P.append(f'{a}: lazy load {new}')
            pg.wait_for_timeout(1200); d = data(pg)
            fps = pg.evaluate("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;if(performance.now()-t<2000)requestAnimationFrame(f);else r(Math.round(n*1000/(performance.now()-t)))})()})")
            info['areas'][a] = {'calls': d.get('calls'), 'tris': d.get('tris'), 'fps_emulated': fps}
            ok = autopilot(pg, P, f'{group}-{a}', shot)
            if ok:
                shot(f'{group}-{a}-end'); layout(pg, P, a + ' end')
                info['areas'][a]['stars'] = pg.locator('#stars').inner_text()
                pg.locator('#toMap').click()
            else: pg.locator('#back').click()
            pg.wait_for_timeout(200)
        # إيقاف مؤقت ثم رجوع من منطقة
        pg.locator(f'#areas button[data-area="{areas[0]}"]').click(); pg.wait_for_function("document.body.dataset.state==='play'")
        pg.locator('#pause').click(); pg.wait_for_timeout(200)
        if not pg.locator('#rest').is_visible(): P.append('pause: no rest message')
        before = data(pg).get('lane'); pg.keyboard.press('ArrowLeft')
        if data(pg).get('lane') != before: P.append('steered while paused')
        pg.locator('#pause').click(); pg.locator('#back').click(); pg.wait_for_timeout(200)
        if data(pg).get('state') != 'map': P.append('back did not return to map')
        if pg.evaluate('window.__speech'): P.append('device speech used')
        keys = pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('hg_'))")
        if keys: P.append(f'saved keys {keys}')
        info['problems'] = sorted(set(P))[:30]; info['clips'] = len(pg.evaluate('window.__plays'))
        problems_all += len(P); results.append(info); print(json.dumps(info, ensure_ascii=False), flush=True)
        ctx.close()
    # فئة الطفل من ملفه: لا اختيار عمر
    ctx = br.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page()
    ctx.add_init_script("localStorage.setItem('hg_cur','t');localStorage.setItem('hg_kid:t',JSON.stringify({age:4}))")
    pg.goto(URL); pg.wait_for_selector('#areas button', timeout=30000)
    if pg.locator('#groups button').count() or pg.locator('#other').is_visible() or data(pg).get('group') != 'a3': problems_all += 1; print('PROFILE LOCK FAILED', data(pg))
    ctx.close(); br.close()
json.dump(results, open(f'{A.out}/report.json', 'w'), ensure_ascii=False, indent=1)
srv.shutdown()
if problems_all: raise SystemExit(f'{problems_all} مشكلة')
print('لا توجد مشكلات')
