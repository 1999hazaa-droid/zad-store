import functools, http.server, os, threading, io
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8796), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.makedirs('drive-shots', exist_ok=True)
JS = """()=>{const c=document.getElementById('view'),r=c.getBoundingClientRect(),g=c.getContext('webgl2')||c.getContext('webgl');
 return {rect:[r.top,r.height],buf:[c.width,c.height],vp:Array.from(g.getParameter(g.VIEWPORT)),sc:g.getParameter(g.SCISSOR_TEST),scroll:[scrollY,document.getElementById('drv').scrollTop],inner:[innerWidth,innerHeight]}}"""
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for dpr in (1, 2):
        pg = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=dpr, has_touch=True).new_page()
        pg.goto('http://127.0.0.1:8796/games/drive/world/?pick=1'); pg.wait_for_selector('#groups button'); pg.wait_for_timeout(800)
        def snap(tag):
            pg.wait_for_timeout(1500); print('DIAG', dpr, tag, pg.evaluate(JS))
            pg.screenshot(path=f'drive-shots/{dpr}-{tag}.png')
        snap('groups')
        pg.locator('#groups button[data-group="a3"]').click(); pg.locator('#areas button[data-area="city"]').click(); snap('play')
        pg.add_style_tag(content='html,body{background:#f00!important}'); snap('red')
        pg.locator('#pause').click(); snap('paused')
srv.shutdown()
