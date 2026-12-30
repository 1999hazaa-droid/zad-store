#!/usr/bin/env python3
"""فحص ألعاب الرسم والسحب الخمس على 6 مقاسات: لمس حقيقي عبر CDP للأجهزة اللمسية، وفأرة للكمبيوتر.
لا يرسل شيئاً: كل طلب خارج الخادم المحلي محجوب عدا الخطوط. python3 maint/draw/draw_test.py <root> <out>"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(OUT, exist_ok=True)
SIZES = {"phone-p": (390, 844), "phone-l": (844, 390), "ipad-p": (820, 1180), "ipad-l": (1180, 820), "pc-l": (1366, 768), "pc-p": (1080, 1920)}
GAMES = {"k_paint": 3, "k4_draw": 4, "k5_plant": 4, "k5_trace": 5, "k5_float": 5}
def kid(age):
    return """(() => { if (localStorage.getItem('zlt')) return; localStorage.setItem('zlt','1');
      localStorage.setItem('hg_profiles', JSON.stringify(['تجربة'])); localStorage.setItem('hg_cur','تجربة');
      localStorage.setItem('hg_kid:تجربة', JSON.stringify({ch:'boy', age:%d, name:'تجربة', u:Date.now()}));
      localStorage.setItem('hg_mute','1'); localStorage.setItem('hg_vmute','1'); })()""" % age
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    import tempfile
    site = tempfile.mkdtemp(); os.symlink(ROOT, site + "/zad-store")
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=site))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/zad-store/" % s.server_address[1]
def route(r):
    u = r.request.url
    if u.startswith(("http://127.0.0.1", "data:")) or "fonts.googleapis.com" in u or "fonts.gstatic.com" in u: r.continue_()
    else: r.abort()

class Ptr:
    def __init__(s, ctx, pg, touch):
        s.pg, s.touch = pg, touch
        s.lost = 0
        s.cdp = ctx.new_cdp_session(pg) if touch else None
    def ev(s, t, pts):
        s.cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})
    def stroke(s, a, b, steps=8):
        p = [(a[0] + (b[0]-a[0]) * i / steps, a[1] + (b[1]-a[1]) * i / steps) for i in range(steps+1)]
        if s.touch:
            s.ev("touchStart", [p[0]])
            for q in p[1:]: s.ev("touchMove", [q])
            s.ev("touchEnd", [])
        else:
            s.pg.mouse.move(*p[0]); s.pg.mouse.down()
            for q in p[1:]: s.pg.mouse.move(*q)
            s.pg.mouse.up()
    def tap(s, loc):
        s.pg.wait_for_timeout(500)
        loc.scroll_into_view_if_needed(timeout=3000)
        loc.evaluate("e=>{window.__c=0;e.addEventListener('click',()=>window.__c++,{once:true})}")
        loc.tap(timeout=4000) if s.touch else loc.click(timeout=4000)
        s.pg.wait_for_timeout(150)
        if s.pg.evaluate("window.__c") == 0:
            s.lost += 1
            s.pg.wait_for_timeout(700); loc.tap(timeout=4000) if s.touch else loc.click(timeout=4000)

def rect(pg, sel):
    return pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}", sel)
def pixel(pg, sel, x, y):
    return pg.evaluate("([s,x,y])=>{const c=document.querySelector(s),r=c.getBoundingClientRect();return [...c.getContext('2d').getImageData(Math.floor((x-r.left)*c.width/r.width),Math.floor((y-r.top)*c.height/r.height),1,1).data]}", [sel, x, y])
def inked(px): return px[3] > 0 and sum(px[:3]) < 720
def win(pg): return pg.locator(".win").count() > 0

LAYOUT = r"""()=>{const vw=document.documentElement.clientWidth,vh=innerHeight,o={hscroll:document.documentElement.scrollWidth-vw,vscroll:document.documentElement.scrollHeight-vh,small:[],below:[],covered:[],clipped:[]};
const q=[...document.querySelectorAll('#stage button,#stage canvas,#stage .tg-pic,#stage .tg-plbox,#stage .tg-tank')];
for(const e of q){const r=e.getBoundingClientRect(),n=(e.className+'').split(' ').slice(0,3).join('.');if(!r.width)continue;
if(e.tagName==='BUTTON'&&Math.min(r.width,r.height)<43.5)o.small.push(n+' '+Math.round(r.width)+'x'+Math.round(r.height));
if(r.bottom>vh+1||r.top<-1)o.below.push(n+' '+Math.round(r.top)+'-'+Math.round(r.bottom)+'/'+vh);
if(r.right>vw+1||r.left<-1)o.clipped.push(n);
const x=r.left+r.width/2,y=r.top+r.height/2;if(y>=0&&y<vh&&x>=0&&x<vw){const t=document.elementFromPoint(x,y);if(t&&t!==e&&!e.contains(t)&&!t.contains(e))o.covered.push(n+' by '+t.tagName+'.'+(t.className&&t.className.baseVal===undefined?t.className:''))}}
return o}"""

def wait_until(pg, js, ms=15000):
    try: pg.wait_for_function(js, timeout=ms); return True
    except Exception: return False

def play_paint(pg, P, R, tag):
    for pic in range(3):
        if win(pg): break
        pg.wait_for_selector("#tgpic [data-r]", timeout=8000)
        clr = pg.locator(".tg-clr")
        regs = pg.evaluate("[...new Set([...document.querySelectorAll('#tgpic [data-r]')].map(e=>e.dataset.r))]")
        for i, r in enumerate(regs):
            P.tap(clr.nth(i % clr.count()))
            # نقطة ظاهرة فعلاً من الجزء (لا يغطيها جزء آخر)
            pt = pg.evaluate("""r=>{document.querySelector('#tgpic').scrollIntoView({block:'center'});const P=[];for(const e of document.querySelectorAll('#tgpic [data-r="'+r+'"]')){const b=e.getBoundingClientRect();for(let j=1;j<20;j++)for(let i=1;i<20;i++){const x=b.left+b.width*i/20,y=b.top+b.height*j/20,t=document.elementFromPoint(x,y);if(t&&t.dataset&&t.dataset.r===r&&[[6,0],[-6,0],[0,6],[0,-6]].every(([a,c])=>document.elementFromPoint(x+a,y+c)===t))P.push([x,y])}}return P[P.length>>1]||null}""", r)
            if not pt: R["fail"].append(f"paint: الجزء {r} لا يمكن لمسه في الصورة {pic+1}"); return
            pg.touchscreen.tap(*pt) if P.touch else pg.mouse.click(*pt)
            pg.wait_for_timeout(120)
            if pg.locator(f'#tgpic [data-r="{r}"]').count() and not pg.evaluate("r=>document.querySelector('#tgpic [data-r=\"'+r+'\"]').style.fill", r):
                R["fail"].append(f"paint: لمس الجزء {r} لم يلوّنه")
        if pic == 0: pg.screenshot(path=f"{OUT}/{tag}_mid.jpg", type="jpeg", quality=70)
        pg.wait_for_timeout(3200)

def play_plant(pg, P, R, tag):
    M = {"الجذور": "root", "الساق": "stem", "الأوراق": "leaf", "الزهرة": "flower"}
    for k in range(5):
        if win(pg): break
        pg.wait_for_selector(".tg-plq b", timeout=8000)
        want = M[pg.locator(".tg-plq b").inner_text()]
        def hit(part):
            pt = pg.evaluate("""p=>{document.querySelector('.tg-plbox').scrollIntoView({block:'center'});const g=document.querySelector('.pp[data-p="'+p+'"]'),b=g.getBoundingClientRect();let pts=[];for(let j=1;j<30;j++)for(let i=1;i<30;i++){const x=b.left+b.width*i/30,y=b.top+b.height*j/30,t=document.elementFromPoint(x,y);if(t&&g.contains(t)&&t.getAttribute('fill')!=='#0000')pts.push([x,y])}return {pt:pts[pts.length>>1]||null,w:Math.round(b.width),h:Math.round(b.height),n:pts.length}}""", part)
            if not pt["pt"]: R["fail"].append(f"plant: لا توجد نقطة ظاهرة للجزء {part}"); return False
            pg.touchscreen.tap(*pt["pt"]) if P.touch else pg.mouse.click(*pt["pt"]); return True
        if k == 0:
            wrong = "root" if want != "root" else "flower"
            hit(wrong); pg.wait_for_timeout(150)
            R["info"]["wrong_feedback"] = pg.locator(".pp.no").count() == 1
            pg.wait_for_timeout(700)
            pg.screenshot(path=f"{OUT}/{tag}_mid.jpg", type="jpeg", quality=70)
        if not hit(want): return
        if not wait_until(pg, "document.querySelector('.pp.ok')", 2000): R["fail"].append(f"plant: الإجابة الصحيحة {want} لم تُحتسب"); return
        wait_until(pg, "!document.querySelector('.pp.ok')||document.querySelector('.win')")

TGFL_F = {"ball", "duck", "leaf", "ship", "apple", "pbottle"}
def play_float(pg, P, R, tag):
    for k in range(7):
        if win(pg): break
        pg.wait_for_selector(".tg-fli img, .tg-fli svg", timeout=8000)
        src = pg.evaluate("(document.querySelector('.tg-fli img')||{}).src||document.querySelector('.tg-fli').innerHTML")
        right = None
        if k == 0:
            pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/{tag}_mid.jpg", type="jpeg", quality=70)
        for side in ("f", "s"):
            b = pg.locator(f".tg-opt.flb.{side}")
            if not b.count(): break
            P.tap(b.first)
            if wait_until(pg, "document.querySelector('.tg-tank.fl,.tg-tank.sk')", 1200): right = side; break
            R["info"]["wrong_tried"] = True; pg.wait_for_timeout(900)
        if not right: R["fail"].append(f"float: لا زر استجاب في الجولة {k+1}"); return
        wait_until(pg, "!document.querySelector('.tg-tank.fl,.tg-tank.sk')||document.querySelector('.win')")

def play_trace(pg, P, R, tag):
    for k in range(5):
        if win(pg): break
        pg.wait_for_function("document.querySelector('.tr-cv')&&!document.querySelector('.tr-cv.ok')", timeout=15000)
        pg.wait_for_timeout(700)
        pg.evaluate("document.querySelector('.tr-cv').scrollIntoView({block:'center'})")
        if k == 0:
            y0 = pg.evaluate("scrollY")
            c = rect(pg, ".tr-cv")
            P.stroke((c["x"]+c["w"]*.5, c["y"]+c["h"]*.2), (c["x"]+c["w"]*.5, c["y"]+c["h"]*.85), 12)
            R["info"]["scroll_moved_while_tracing"] = pg.evaluate("scrollY") - y0
            px = pixel(pg, ".tr-cv", c["x"]+c["w"]*.5, c["y"]+c["h"]*.5)
            R["info"]["ink_under_finger"] = px[:3] == [75, 30, 145]
            P.tap(pg.locator(".tr-clear"))
            R["info"]["clear_works"] = pixel(pg, ".tr-cv", c["x"]+c["w"]*.5, c["y"]+c["h"]*.5)[:3] != [75, 30, 145]
            pg.evaluate("document.querySelector('.tr-cv').scrollIntoView({block:'center'})")
            if P.touch:  # إصبعان معاً: يجب ألا يُرسم خط بينهما
                c = rect(pg, ".tr-cv"); at = lambda fx, fy: (c["x"]+c["w"]*fx, c["y"]+c["h"]*fy)
                P.ev("touchStart", [at(.08, .1)]); P.ev("touchStart", [at(.08, .1), at(.08, .9)])
                for i in range(1, 7): P.ev("touchMove", [at(.08+.02*i, .1), at(.08+.02*i, .9)])
                P.ev("touchEnd", [])
                R["info"]["two_fingers_no_crossline"] = not any(pixel(pg, ".tr-cv", *at(fx/100, .5))[:3] == [75, 30, 145] for fx in range(4, 28, 1))
                if not R["info"]["two_fingers_no_crossline"]: R["fail"].append("trace: two_fingers_crossline")
                P.tap(pg.locator(".tr-clear")); pg.evaluate("document.querySelector('.tr-cv').scrollIntoView({block:'center'})")
        runs = pg.evaluate("""()=>{const c=document.querySelector('.tr-cv'),r=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,o=[],step=Math.round(c.width*.05);
          const on=(x,y)=>{const k=(y*c.width+x)*4;return d[k+3]>200&&d[k]>150&&d[k]<235&&d[k+2]>225};
          for(let y=2;y<c.height;y+=step){let s=-1;for(let x=0;x<=c.width;x++){const v=x<c.width&&on(x,y);if(v&&s<0)s=x;if(!v&&s>=0){if(x-s>3)o.push([r.left+s*r.width/c.width,r.top+y*r.height/c.height,r.left+x*r.width/c.width]);s=-1}}}return o}""")
        if k == 0: pg.screenshot(path=f"{OUT}/{tag}_mid.jpg", type="jpeg", quality=70)
        for x1, y, x2 in runs:
            if pg.locator(".tr-cv.ok").count() or win(pg): break
            P.stroke((x1, y), (x2, y), 4)
        if not wait_until(pg, "document.querySelector('.tr-cv.ok')||document.querySelector('.win')", 1500):
            R["fail"].append(f"trace: تغطية الحرف كله لم تُحتسب (الحرف {k+1})"); return
        wait_until(pg, "!document.querySelector('.tr-cv.ok')||document.querySelector('.win')")

def play_draw(pg, P, R, tag):
    pg.wait_for_selector("#tgcv"); pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('#tgcv').scrollIntoView({block:'center'})")
    c = rect(pg, "#tgcv"); I = R["info"]
    I["canvas_css_vs_backing_h"] = pg.evaluate("(()=>{const c=document.querySelector('#tgcv');return [c.height/Math.min(2,devicePixelRatio||1),c.clientHeight]})()")
    I["done_disabled_at_start"] = pg.locator("#tgdn").is_disabled()
    y0 = pg.evaluate("scrollY")
    at = lambda fx, fy: (c["x"]+c["w"]*fx, c["y"]+c["h"]*fy)
    for i, fy in enumerate((.3, .5, .7)):
        P.stroke(at(.15, fy), at(.85, fy), 24)
    I["scroll_moved"] = pg.evaluate("scrollY") - y0
    I["ink_under_finger"] = all(inked(pixel(pg, "#tgcv", *at(.5, fy))) for fy in (.3, .5, .7))
    I["gap_stays_white"] = not inked(pixel(pg, "#tgcv", *at(.5, .4)))
    I["canvas_backing_matches"] = pg.evaluate("(()=>{const c=document.querySelector('#tgcv'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);return [c.width,Math.round(r.width*d),c.height,Math.round(r.height*d)]})()")
    pg.screenshot(path=f"{OUT}/{tag}_mid.jpg", type="jpeg", quality=70)
    I["done_enabled_after_drawing"] = not pg.locator("#tgdn").is_disabled()
    P.tap(pg.locator(".tg-clr").nth(5)); pg.evaluate("document.querySelector('#tgcv').scrollIntoView({block:'center'})"); c = rect(pg, "#tgcv")
    P.stroke(at(.2, .15), at(.8, .15), 10)
    I["color_change_works"] = pixel(pg, "#tgcv", *at(.5, .15))[:3] == [59, 130, 246]
    P.tap(pg.locator("#tgclr")); pg.evaluate("document.querySelector('#tgcv').scrollIntoView({block:'center'})"); c = rect(pg, "#tgcv")
    I["clear_works"] = not inked(pixel(pg, "#tgcv", *at(.5, .5))) and pg.locator("#tgdn").is_disabled()
    if P.touch:  # إصبعان معاً (راحة اليد أو طفلان): يجب ألا يُرسم خط بينهما
        P.ev("touchStart", [at(.2, .25)]); P.ev("touchStart", [at(.2, .25), at(.2, .75)])
        for i in range(1, 9): P.ev("touchMove", [at(.2+.05*i, .25), at(.2+.05*i, .75)])
        P.ev("touchEnd", [])
        I["two_fingers_no_crossline"] = not any(inked(pixel(pg, "#tgcv", *at(fx/100, .5))) for fx in range(18, 64, 2))
        P.tap(pg.locator("#tgclr")); pg.evaluate("document.querySelector('#tgcv').scrollIntoView({block:'center'})"); c = rect(pg, "#tgcv")
    # تدوير الجهاز أثناء الرسم
    w, h = pg.viewport_size["width"], pg.viewport_size["height"]
    P.stroke(at(.3, .3), at(.3, .6), 10)
    pg.set_viewport_size({"width": h, "height": w}); pg.wait_for_timeout(700)
    pg.evaluate("document.querySelector('#tgcv').scrollIntoView({block:'center'})"); c = rect(pg, "#tgcv")
    P.stroke(at(.6, .5), at(.85, .5), 10)
    I["after_rotate_ink_under_finger"] = inked(pixel(pg, "#tgcv", *at(.75, .5)))
    I["after_rotate_old_drawing_kept"] = pg.evaluate("(()=>{const c=document.querySelector('#tgcv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<d.length;k+=4)d[k+1]<150&&n++;return n})()") > 500
    pg.screenshot(path=f"{OUT}/{tag}_rotated.jpg", type="jpeg", quality=70)
    pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(700)
    pg.evaluate("document.querySelector('#tgcv').scrollIntoView({block:'center'})"); c = rect(pg, "#tgcv")
    for fy in (.2, .4, .6, .8): P.stroke(at(.15, fy), at(.85, fy), 16)
    P.tap(pg.locator("#tgdn"))
    for key in ("done_disabled_at_start", "ink_under_finger", "gap_stays_white", "done_enabled_after_drawing", "color_change_works", "clear_works", "two_fingers_no_crossline", "after_rotate_ink_under_finger", "after_rotate_old_drawing_kept"):
        if I.get(key) is False: R["fail"].append("draw: " + key)

PLAY = {"k_paint": play_paint, "k4_draw": play_draw, "k5_plant": play_plant, "k5_trace": play_trace, "k5_float": play_float}
SAVE = "g=>{const o={};for(const k in localStorage)if(k.startsWith('hg_lv')||k.startsWith('hg_log'))o[k]=localStorage.getItem(k);const lv=Object.entries(o).filter(([k])=>k.startsWith('hg_lv')).map(([k,v])=>JSON.parse(v)[g]).filter(Boolean);const lg=Object.entries(o).filter(([k])=>k.startsWith('hg_log')).flatMap(([k,v])=>JSON.parse(v)).filter(e=>e.i===g);return {lv,log:lg.slice(-2)}}"

def main():
    base = serve(); res = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for g, age in GAMES.items():
            for sname, (w, h) in SIZES.items():
                touch = not sname.startswith("pc"); tag = f"{g}_{sname}"
                ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch, device_scale_factor=2 if touch else 1, service_workers="block", locale="ar-OM")
                ctx.route("**/*", route); ctx.add_init_script(kid(age))
                pg = ctx.new_page(); errs, missing = [], []
                pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                pg.on("response", lambda r: r.status >= 400 and missing.append(r.url.split("/", 3)[-1]))
                R = {"game": g, "size": sname, "fail": [], "info": {}}
                try:
                    pg.goto(base + f"games/#g={g}", wait_until="load"); pg.wait_for_timeout(1800)
                    lv = pg.locator(".lvpick button:visible")
                    R["info"]["level_picker"] = lv.count()
                    if lv.count(): lv.first.click(force=True)
                    pg.wait_for_timeout(1600)
                    if not pg.locator("#stage").count(): raise Exception("لم تفتح اللعبة")
                    pg.evaluate("scrollTo(0,0)")
                    R["layout"] = pg.evaluate(LAYOUT)
                    pg.screenshot(path=f"{OUT}/{tag}_start.jpg", type="jpeg", quality=70)
                    if g == "k5_trace" and sname == "phone-p":
                        R["info"]["letters_touching_edge"] = pg.evaluate("""()=>{const cv=document.querySelector('.tr-cv'),W=parseInt(cv.style.width),H=parseInt(cv.style.height),o=[];for(const L of "أبتحدرسشعفلمنه"){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.font=`800 ${Math.round(H*.78)}px Cairo,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(L,W/2,H*.55);const d=g.getImageData(0,0,W,H).data;let t=0,b=0,s=0;for(let x=0;x<W;x++){d[x*4+3]>100&&t++;d[((H-1)*W+x)*4+3]>100&&b++}for(let y=0;y<H;y++){d[y*W*4+3]>100&&s++;d[(y*W+W-1)*4+3]>100&&s++}if(t||b||s)o.push([L,t,b,s])}return o}""")
                    P = Ptr(ctx, pg, touch); PLAY[g](pg, P, R, tag); R["info"]["taps_without_click"] = P.lost
                    R["won"] = wait_until(pg, "document.querySelector('.win')", 12000)
                    if not R["won"]: R["fail"].append("لم تظهر شاشة الفوز")
                    else:
                        pg.wait_for_timeout(900)
                        pg.screenshot(path=f"{OUT}/{tag}_win.jpg", type="jpeg", quality=70)
                        R["saved"] = pg.evaluate(SAVE, g)
                        R["info"]["win_buttons"] = pg.evaluate("[...document.querySelectorAll('.win button')].map(b=>b.id+':'+b.innerText.trim())")
                        a = pg.locator("#again")
                        if a.count():
                            Ptr(ctx, pg, touch).tap(a); pg.wait_for_timeout(1500)
                            R["again_ok"] = not win(pg) and pg.locator("#stage > *").count() > 0
                            if not R["again_ok"]: R["fail"].append("زر «مرة أخرى» لم يعمل")
                        lv = pg.locator(".lvpick button:visible")
                        if lv.count(): lv.first.click(force=True); pg.wait_for_timeout(900)
                        back = pg.locator("#back:visible")
                        if back.count():
                            Ptr(ctx, pg, touch).tap(back); pg.wait_for_timeout(900)
                            R["back_ok"] = pg.locator("#stage").count() == 0
                            if not R["back_ok"]: R["fail"].append("زر الرجوع لم يعمل")
                        pg.reload(); pg.wait_for_timeout(1200)
                        R["saved_after_reload"] = pg.evaluate(SAVE, g)
                        if not (R["saved_after_reload"]["lv"] or R["saved_after_reload"]["log"]): R["fail"].append("لم تُحفظ النتيجة")
                except Exception as e:
                    R["fail"].append("خطأ في الفحص: " + str(e).split("\n")[0][:200]); pg.screenshot(path=f"{OUT}/{tag}_err.jpg", type="jpeg", quality=70)
                R["js_errors"], R["http_errors"] = errs, sorted(set(missing))[:8]
                if errs: R["fail"].append("خطأ JavaScript")
                res.append(R); print(tag, "OK" if not R["fail"] else R["fail"], flush=True)
                json.dump(res, open(f"{OUT}/report.json", "w"), ensure_ascii=False, indent=1)
                ctx.close()
        br.close()
main()
