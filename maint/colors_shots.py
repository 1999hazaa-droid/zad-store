#!/usr/bin/env python3
"""صور «قبل وبعد» لألوان وأزرار الهوية، وفحص النصوص فوق الأصفر والنجوم والنصوص الباهتة.
   python3 maint/colors_shots.py --before ../before --out colors-shots"""
import argparse, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import layout_test as L
import header_shots as H

SIZES = [("phone", 390, 844), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desk", 1366, 768), ("desk-port", 1080, 1920)]
PAGES = [("home", "", None), ("games", "games/", None), ("grade1", "grade/1/", None), ("play", "games/", "play0"), ("math", "subject/math/", None), ("library", "library/", None), ("live", "live/", None), ("tests", "tests/", None), ("grades", "grades/", None)]

AUDIT = r"""() => {
  const P = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(/[, \/]+/).map(Number); return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}; };
  const lum = c => { const f = v => { v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b); };
  const bg = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage.includes('url(')) return null;
      const g = s.backgroundImage.match(/rgba?\([^)]+\)/); if (g) { const c = P(g[0]); if (c.a > .6) return c; }
      const c = P(s.backgroundColor); if (c && c.a > .6) return c; } return {r:255,g:255,b:255,a:1}; };
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some(n => n.nodeType === 3 && /[\p{L}\p{N}★]/u.test(n.textContent))) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || +s.opacity < .3) continue;
    const c = P(s.color), b = bg(e); if (!c || !b || c.a < .3) continue;
    const l1 = lum(c), l2 = lum(b), cr = (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
    const yellow = b.r > 235 && b.g > 170 && b.g < 215 && b.b < 60, purple = c.r < 90 && c.b > 80 && c.b > c.r;
    if ((yellow && !purple) || cr < 3) out.push(`${yellow?'ON-YELLOW':'LOW'} ${cr.toFixed(1)} <${e.tagName.toLowerCase()} class="${String(e.className).slice(0,40)}"> text="${e.textContent.trim().slice(0,30)}" color=${s.color} bg=rgb(${b.r},${b.g},${b.b})`);
  }
  return [...new Set(out)].slice(0, 25);
}"""

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="colors-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": H.serve(a.before, 8801), "after": H.serve(L.ROOT, 8802)}
    rep = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for sname, w, h in SIZES:
            for pname, url, step in PAGES:
                for side, base in bases.items():
                    ctx = H.context(br, w, h); pg = ctx.new_page(); tag = f"{pname}_{sname}"
                    try:
                        pg.goto(base + url, wait_until="load", timeout=30000); pg.wait_for_timeout(1500)
                        if step: L.step_to(pg, step); pg.wait_for_timeout(1500)
                        pg.evaluate("() => scrollTo(0,0)")
                        for x in pg.evaluate(AUDIT): rep.append(f"{side}\t{tag}\t{x}")
                    except Exception as e:
                        rep.append(f"{side}\t{tag}\tERROR {str(e).splitlines()[0][:200]}")
                    try: pg.screenshot(path=f"{a.out}/{side}_{tag}.png")
                    except Exception: pass
                    ctx.close()
                fs = [f"{a.out}/{s}_{pname}_{sname}.png" for s in ("before", "after")]
                if all(os.path.exists(f) for f in fs):
                    ims = [Image.open(f).convert("RGB") for f in fs]
                    c = Image.new("RGB", (ims[0].width + ims[1].width + 24, max(i.height for i in ims) + 36), "#888888"); d = ImageDraw.Draw(c)
                    c.paste(ims[1], (0, 36)); c.paste(ims[0], (ims[1].width + 24, 36))  # «قبل» على اليمين
                    d.text((8, 10), "AFTER", fill="white"); d.text((ims[1].width + 32, 10), "BEFORE", fill="white")
                    c.save(f"{a.out}/pair_{pname}_{sname}.jpg", quality=82)
    open(f"{a.out}/audit.txt", "w").write("\n".join(rep))
    print("\n".join(rep))

if __name__ == "__main__": main()
