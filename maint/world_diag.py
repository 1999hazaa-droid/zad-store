import functools, http.server, os, threading, base64, io
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8796), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PRE = "const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,a){return g.call(this,t,t.startsWith('webgl')?Object.assign({},a,{preserveDrawingBuffer:true}):a)}"
with sync_playwright() as pw:
    for name, kw in (('swift', {'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), ('full', {'channel': 'chromium', 'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']})):
        br = pw.chromium.launch(**kw)
        for pre in (False, True):
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, has_touch=True)
            if pre: ctx.add_init_script(PRE)
            pg = ctx.new_page(); pg.goto('http://127.0.0.1:8796/games/drive/world/?pick=1'); pg.wait_for_selector('#groups button')
            pg.locator('#groups button[data-group="a3"]').click(); pg.locator('#areas button[data-area="city"]').click(); pg.wait_for_timeout(3000)
            shot = pg.screenshot()
            canvas = pg.evaluate("document.getElementById('view').toDataURL()") if pre else None
            open(f'/tmp/s.png', 'wb').write(shot)
            from PIL import Image
            def tail(b):
                im = Image.open(io.BytesIO(b)).convert('RGB'); W, H = im.size; p = im.getpixel((3, H-1)); n = 0
                while n < 300 and im.getpixel((3, H-1-n)) == p: n += 1
                return (W, H), p, n
            print('DIAG', name, 'preserve' if pre else 'plain', 'screen', tail(shot), 'canvas', tail(base64.b64decode(canvas.split(',')[1])) if canvas else '-', flush=True)
            ctx.close()
        br.close()
srv.shutdown()
