"""اختبار: اللعبة المخفية من لوحة الإدارة (game_overrides.hidden) لا تظهر في /find/.
تشغيل: خادم محلي على 8766 ثم python3 maint/tests/test_hidden_games.py
ملاحظة: توجد لعبتان بالعنوان «عدّ معي» (count وk_count)، لذلك يُتحقق بالرابط لا بالعنوان."""
import json,sys
from playwright.sync_api import sync_playwright
B='http://localhost:8766/zad-store/'
def run(hidden):
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page()
        def fx(r):
            u=r.request.url;h={'access-control-allow-origin':'*'}
            body=[{'game_id':hidden,'hidden':True}] if 'game_overrides' in u else []
            r.fulfill(status=200,content_type='application/json',headers=h,body=json.dumps(body)) if '/rest/v1/' in u else r.abort()
        pg.route('**/*supabase.co/**',fx);pg.goto(B+'find/');pg.wait_for_timeout(2000)
        pg.fill('#fzq','عدّ معي');pg.keyboard.press('Enter');pg.wait_for_timeout(700)
        hrefs=pg.evaluate("[...document.querySelectorAll('.fzcard')].map(c=>(c.getAttribute('href')||c.querySelector('a').getAttribute('href')))")
        b.close();return hrefs
bad=0
for h in ('count','k_count'):
    r=run(h);ok=not any(x.endswith('#g='+h) for x in r) and len(r)>=1
    print('hide',h,'->',[x.split('#')[-1] for x in r],'OK' if ok else 'BAD');bad+=not ok
sys.exit(bad)
