#!/usr/bin/env python3
"""صور «قبل وبعد» للشعار وقياس مكانه ومقاسه في كل نوع من الصفحات. قبل = مجلد before، بعد = هذا المجلد.
   python3 maint/logo_shots.py --before ../before --out logo-shots"""
import argparse, glob, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import layout_test as L
import header_shots as H

SIZES = [("phone", 390, 844), ("phone-small", 320, 568), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desk", 1366, 768), ("desk-port", 1080, 1920)]
SHOW = ("phone", "phone-land", "ipad", "ipad-land", "desk", "desk-port")
PAGES = [("home", "", None), ("games", "games/", None), ("play", "games/", "play0"), ("huroofi", "games/huroofi/", None), ("live", "live/", None), ("library", "library/", None),
         ("subject", "subject/ar/", None), ("series", "series/", None), ("learn", "learn/", None), ("my", "my/", None), ("about", "about/", None), ("achievements", "achievements/", None),
         ("portfolio", "portfolio/", None), ("cart", "cart/", None), ("custom", "custom/", None), ("paths", "paths/", None), ("grades", "grades/", None), ("admin", "manage/", None), ("notfound", "404.html", None)]

FIND = """() => { const out = [], vw = document.documentElement.clientWidth, re = /(logo[^/]*\\.png|icons\\/(favicon|apple))/;
  const add = (el, src, w, h, kind) => { const r = el.getBoundingClientRect(); if (!w || !h || r.width < 1 || r.height < 1) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
    const c = (r.left + r.right) / 2; out.push({ kind, file: src.split('/').pop().replace(/["')].*$/, ''), w: Math.round(w), h: Math.round(h), y: Math.round(r.top + scrollY),
      side: c > vw * .6 ? 'right' : c < vw * .4 ? 'left' : 'center', shadow: cs.boxShadow !== 'none', where: (el.id ? '#' + el.id : '') + '.' + String(el.className).split(' ')[0] }); };
  for (const e of document.querySelectorAll('body *')) {
    if (!e.getClientRects().length) continue;
    if (e.tagName === 'IMG') { const c = getComputedStyle(e).content, s = c.startsWith('url') ? c : (e.currentSrc || e.src);
      if (re.test(s)) add(e, s, e.getBoundingClientRect().width, e.getBoundingClientRect().height, 'img'); }
    for (const p of [null, '::before', '::after']) { const cs = getComputedStyle(e, p), bg = cs.backgroundImage;
      const m = bg && bg.match(/url\\("([^"]*(logo[^"\\/]*\\.png))"\\)/); if (!m || (p && cs.content === 'none')) continue;
      const bw = parseFloat(p ? cs.width : e.getBoundingClientRect().width) || 0, bh = parseFloat(p ? cs.height : e.getBoundingClientRect().height) || 0;
      const sz = cs.backgroundSize.split(',')[0].trim().split(' '), px = (v, box) => v.endsWith('%') ? box * parseFloat(v) / 100 : v.endsWith('px') ? parseFloat(v) : box;
      add(e, m[1], px(sz[0], bw), px(sz[1] || sz[0], bh), p || 'bg'); } }
  return out; }"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="logo-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    pages = list(PAGES)
    for d in ("p", "c"):
        f = sorted(glob.glob(os.path.join(L.ROOT, d, "*", "index.html")))
        if f: pages.append((("product" if d == "p" else "category"), f"{d}/{os.path.basename(os.path.dirname(f[0]))}/", None))
    bases = {"before": H.serve(a.before, 8801), "after": H.serve(L.ROOT, 8802)}
    rep = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for sname, w, h in SIZES:
            for pname, url, step in pages:
                for side, base in bases.items():
                    ctx = H.context(br, w, h); pg = ctx.new_page(); tag = f"{pname}_{sname}"
                    try:
                        pg.goto(base + url, wait_until="load", timeout=30000); pg.wait_for_timeout(1500)
                        if step: L.step_to(pg, step); pg.wait_for_timeout(1500)
                        pg.evaluate("() => scrollTo(0,0)")
                        for x in pg.evaluate(FIND): rep.append(f"{side}\t{tag}\t{x['kind']}\t{x['file']}\t{x['w']}x{x['h']}\ty={x['y']}\t{x['side']}\t{'SHADOW' if x['shadow'] else '-'}\t{x['where']}")
                    except Exception as e:
                        rep.append(f"{side}\t{tag}\tERROR\t{str(e).splitlines()[0][:200]}")
                    try: pg.screenshot(path=f"{a.out}/{side}_{tag}.png")
                    except Exception: pass
                    ctx.close()
                fs = [f"{a.out}/{s}_{pname}_{sname}.png" for s in ("before", "after")]
                if sname in SHOW and all(os.path.exists(f) for f in fs):
                    ims = [Image.open(f).convert("RGB") for f in fs]
                    c = Image.new("RGB", (ims[0].width + ims[1].width + 24, max(i.height for i in ims) + 36), "white"); d = ImageDraw.Draw(c)
                    # «قبل» على اليمين و«بعد» على اليسار
                    c.paste(ims[1], (0, 36)); c.paste(ims[0], (ims[1].width + 24, 36)); d.text((8, 10), "AFTER", fill="black"); d.text((ims[1].width + 32, 10), "BEFORE", fill="black")
                    c.save(f"{a.out}/cmp_{pname}_{sname}.jpg", quality=80)
        br.close()
    open(f"{a.out}/logos.tsv", "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print("\n".join(rep))


if __name__ == "__main__":
    main()
