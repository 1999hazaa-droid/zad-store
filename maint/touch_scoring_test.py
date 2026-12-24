"""حالات التصحيح: الشخبطة والخط المتعرج والنقطة الزائدة يجب أن تُرفض، والكتابة غير المثالية تُقبل."""
import sys, subprocess, pathlib, math
from playwright.sync_api import sync_playwright
out = pathlib.Path("touch-shots"); out.mkdir(exist_ok=True)
subprocess.run([sys.executable, "maint/touch_build.py", ".", str(out / "huroofi.html")], check=True)
url = (out / "huroofi.html").resolve().as_uri()
bad, log = [], []
def touch(cdp, pts):
    def ev(t, p=None): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if p is None else [{"x": p[0], "y": p[1]}]})
    ev("touchStart", pts[0])
    for p in pts[1:]: ev("touchMove", p)
    ev("touchEnd")
JS = """([scale,dx,dy])=>{const s=document.querySelector('.board svg'),m=s.getScreenCTM(),ps=[...s.querySelectorAll('.model')];
 const boxes=ps.map(p=>{const L=p.getTotalLength(),q=Array.from({length:41},(_,i)=>p.getPointAtLength(L*i/40)),xs=q.map(a=>a.x),ys=q.map(a=>a.y);return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)}}),x0=Math.min(...boxes.map(b=>b.x)),x1=Math.max(...boxes.map(b=>b.x+b.width)),y0=Math.min(...boxes.map(b=>b.y)),y1=Math.max(...boxes.map(b=>b.y+b.height)),cx=(x0+x1)/2,cy=(y0+y1)/2;
 const sc=q=>{const t=s.createSVGPoint();t.x=cx+(q.x-cx)*scale+dx;t.y=cy+(q.y-cy)*scale+dy;const r=t.matrixTransform(m);return [r.x,r.y]};
 const letter=[...s.querySelectorAll('.dotpos')].map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy')]);
 return {body:ps.map(p=>{const L=p.getTotalLength();return Array.from({length:41},(_,i)=>sc(p.getPointAtLength(L*i/40)))}),dots:letter.map(d=>sc({x:d[0],y:d[1]}))}}"""

def wobble(pts, amp):
    """يقطّع الخط ويضيف اهتزازًا مثل يد طفل"""
    res = []
    for i in range(1, len(pts)):
        (x0, y0), (x1, y1) = pts[i-1], pts[i]
        d = math.hypot(x1-x0, y1-y0) or 1
        res.append((x0, y0)) if i == 1 else None
        for k in range(1, 4):
            f = k / 3; w = math.sin((i + f) * 1.3) * amp
            res.append((x0 + (x1-x0)*f - (y1-y0)/d*w, y0 + (y1-y0)*f + (x1-x0)/d*w))
    return res
def zig(b, n, vertical=False, m=.12):
    x, y, w, h = b["x"] + b["width"]*m, b["y"] + b["height"]*m, b["width"]*(1-2*m), b["height"]*(1-2*m)
    if vertical: return [(x + (i % 2)*w, y + h*i/n) for i in range(n+1)]
    return [(x + w*i/n, y + (i % 2)*h) for i in range(n+1)]
def loops(cx, cy, rx, ry, turns):
    return [(cx + rx*math.cos(i/4)*(1 - i/(turns*50)), cy + ry*math.sin(i/4*1.07)) for i in range(int(turns*25))]
def dense(pts, step=14):
    res = [pts[0]]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1-x0, y1-y0)/step))
        res += [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n) for i in range(1, n+1)]
    return res
def won(pg): pg.wait_for_timeout(1400); return pg.query_selector(".play.win") is not None
def wipe(pg): pg.wait_for_timeout(300); pg.click(".wipe"); pg.wait_for_timeout(200)
def reject(pg, cdp, label, strokes):
    for s in strokes: touch(cdp, s); pg.wait_for_timeout(120)
    if pg.query_selector(".ok"): pg.wait_for_timeout(200); pg.click(".ok")
    if won(pg):
        bad.append(label + ": قُبلت وهي خطأ"); pg.screenshot(path=str(out / ("bad-" + str(len(bad)) + ".png"))); return False
    note(label + ": رُفضت"); wipe(pg); return True
def accept(pg, label, do):
    do()
    if pg.query_selector(".ok"): pg.wait_for_timeout(200); pg.click(".ok")
    if not won(pg): bad.append(label + ": الكتابة الصحيحة رُفضت: " + pg.inner_text(".msg")); pg.screenshot(path=str(out / ("bad-" + str(len(bad)) + ".png"))); return False
    note(label + ": قُبلت"); pg.wait_for_selector(".play.win", state="detached"); return True
def model_box(pg, cdp):
    r = pg.evaluate(JS, [1, 0, 0]); xs = [p[0] for l in r["body"] for p in l]; ys = [p[1] for l in r["body"] for p in l]
    w, h = max(xs)-min(xs), max(max(ys)-min(ys), 60)
    return {"x": min(xs), "y": min(ys), "width": max(w, 60), "height": h}, r
if len(sys.argv) == 2 and sys.argv[1] == "all":
    q = {k: subprocess.Popen([sys.executable, __file__, k]) for k in ("phone", "ipad")}
    codes = [v.wait() for v in q.values()]
    text = "\n\n".join((out / f"scoring-{k}.txt").read_text(encoding="utf-8") if (out / f"scoring-{k}.txt").exists() else f"{k}: توقف" for k in q)
    (out / "scoring.txt").write_text(text, encoding="utf-8"); sys.exit(1 if any(codes) else 0)
def note(x): log.append(x); print(x, flush=True)
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, (w, h) in [(sys.argv[1], {"phone": (390, 844), "ipad": (820, 1180)}[sys.argv[1]])]:
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True)
        ctx.add_init_script("window.ZAD_SPEED=0.7"); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        pg.set_default_timeout(8000)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url); pg.click(".ages button[data-a='5']")
        # ج س ع (شخبطة) و ح ر (نقطة زائدة) في المراحل الثلاث
        for li, name in ((4, "ج"), (11, "س"), (17, "ع"), (5, "ح"), (9, "ر")):
            pg.click(f".grid button[data-i='{li}']")
            for st in range(3):
                pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(300)
                box, r = model_box(pg, cdp); board = pg.query_selector(".board svg").bounding_box()
                body = [wobble([tuple(q) for q in l], box["width"]*.015) for l in r["body"]]
                lab = f"{tag} {name} م{st+1}"
                if name in "جسع":
                    cases = [("خط متعرج أفقي", [zig(box, 8, m=0)]), ("متعرج كثيف", [zig(box, 18, m=0)]), ("متعرج رأسي", [zig(box, 12, True, m=0)]),
                             ("دوائر", [loops(box["x"]+box["width"]/2, box["y"]+box["height"]/2, box["width"]/2, box["height"]/2, 6)]),
                             ("شخبطة على السبورة", [zig(board, 14)]), ("شخبطة متقاطعة", [zig(box, 14, m=0), zig(box, 14, True, m=0)])]
                    for cn, c in cases:
                        if not reject(pg, cdp, f"{lab} {cn}", [dense(s) for s in c]): break
                else:
                    top = (box["x"] + box["width"]*.5, max(board["y"]+12, box["y"] - 45)); side = (box["x"] + box["width"]*.15, box["y"] + box["height"] + 30)
                    for cn, dot in (("فوق", top), ("تحت", side)):
                        d = [(dot[0], dot[1]), (dot[0]+1, dot[1]+1)]
                        if not reject(pg, cdp, f"{lab} نقطة زائدة {cn} قبل الحرف", [d] + body): break
                        if not reject(pg, cdp, f"{lab} نقطة زائدة {cn} بعد الحرف", body + [d]): break
                if pg.query_selector(".play.win"): pg.wait_for_selector(".play.win", state="detached"); continue
                if not accept(pg, lab + " كتابة مهتزة", lambda: [ (touch(cdp, s), pg.wait_for_timeout(150)) for s in body + [[tuple(d)] for d in r["dots"]] ]): break
            pg.wait_for_timeout(400)
            if pg.query_selector(".cert"): pg.click(".cert .alt")
            else: pg.click(".back")
            pg.wait_for_selector(".grid")
        # الصف 2: كلمات
        pg.click(".age"); pg.click(".ages button[data-a='g2']")
        for li in (1, 5, 9):
            pg.click(f".grid button[data-i='{li}']")
            for st in range(3):
                pg.wait_for_selector(".play:not(.win)"); pg.wait_for_timeout(900)
                runs = pg.evaluate("ZAD_RUNS()"); xs = [q[0] for s in runs for q in s]; ys = [q[1] for s in runs for q in s]
                box = {"x": min(xs), "y": min(ys), "width": max(xs)-min(xs), "height": max(ys)-min(ys)}
                lab = f"{tag} كلمة{li} م{st+1}"; mid = box["y"] + box["height"]/2
                cases = [("خط متعرج", [zig(box, 10, m=0)]), ("متعرج كثيف", [zig(box, 30, m=0)]), ("متعرج واسع", [zig(box, 5, m=0)]),
                         ("دوائر", [loops(box["x"]+box["width"]/2, mid, box["width"]/2, box["height"]/2, 8)]),
                         ("خط مستقيم", [[(box["x"], mid), (box["x"]+box["width"], mid)]]),
                         ("موجة", [[(box["x"]+box["width"]*i/80, mid + math.sin(i/4)*box["height"]*.3) for i in range(81)]])]
                for cn, c in cases:
                    if not reject(pg, cdp, f"{lab} {cn}", [dense(s) for s in c]): break
                if pg.query_selector(".play.win"): pg.wait_for_selector(".play.win", state="detached"); continue
                k, dx = (1, 0) if st == 0 else (.85, 8)
                cx, cy = box["x"] + box["width"]/2, box["y"] + box["height"]/2
                def write_word():
                    for (x0, y0), (x1, y1) in runs:
                        touch(cdp, [(cx + (x0 + (x1-x0)*i/4 - cx)*k + dx, cy + (y0-cy)*k) for i in range(5)]); pg.wait_for_timeout(10)
                if not accept(pg, lab + " كتابة صحيحة", write_word): break
            pg.wait_for_timeout(400)
            if pg.query_selector(".cert"): pg.click(".cert .alt")
            else: pg.click(".back")
            pg.wait_for_selector(".grid")
        bad += [f"{tag}: {e}" for e in errs]; ctx.close()
    br.close()
text = ("\n".join(bad) or "نجح") + f"\n---\nفحوص: {len(log)}\n" + "\n".join(log)
(out / f"scoring-{sys.argv[1]}.txt").write_text(sys.argv[1] + ": " + text, encoding="utf-8"); print(text); sys.exit(1 if bad else 0)
