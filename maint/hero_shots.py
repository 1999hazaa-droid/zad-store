#!/usr/bin/env python3
"""صور «قبل وبعد» لرأس الرئيسية (القسم الأصفر) وفحص التداخل. قبل = مجلد before، بعد = هذا المجلد."""
import argparse, json, os
from playwright.sync_api import sync_playwright
import layout_test as L
from header_shots import serve, context

SIZES = [(320, 568), (375, 667), (390, 844), (393, 852), (430, 932), (667, 375), (844, 390), (932, 430), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]

M = """() => {
  const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), vw = document.documentElement.clientWidth;
  const hero = q('#view .zm-hero'), wave = q('.zn-wave'), path = wave.querySelector('path'), w = R(wave), vb = 400;
  const top = []; for (let i = 0; i <= 3000; i++) { const p = path.getPointAtLength(path.getTotalLength() * i / 3000); if (p.y < 33.9 && p.x > .1 && p.x < 399.9) top.push([w.left + p.x / vb * w.width, w.top + p.y / 34 * w.height, p.y]); }
  const imgs = [...document.querySelectorAll('#view .zm-kid, #view .zn-owl')], text = [...document.querySelectorAll('#view .zm-kick, #view .zm-hero h1, #view .zm-lead')];
  const ink = i => { const r = R(i), W = i.naturalWidth, H = i.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const k = Math.min(r.width / W, r.height / H), ox = r.left + (r.width - W * k) / 2, oy = r.top + (r.height - H * k) / 2; return { left: ox + x0 * k, right: ox + x1 * k, top: oy + y0 * k, bottom: oy + y1 * k }; };
  const textBox = e => { const r = document.createRange(); r.selectNodeContents(e); return e.classList.contains('zm-kick') ? R(e) : r.getBoundingClientRect(); };
  const out = [];
  imgs.forEach(i => { const a = ink(i);
    text.forEach(t => { const b = textBox(t); if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) out.push('تداخل ' + i.className + ' مع ' + (t.className || t.tagName) + ' ' + Math.round(Math.min(a.right - b.left, b.right - a.left)) + 'x' + Math.round(b.bottom - a.top)); });
    const under = top.filter(p => p[0] >= a.left && p[0] <= a.right).map(p => p[1]); const m = Math.min(...under);
    if (a.bottom > m + 1) out.push('الحد يغطي ' + i.className + ' بمقدار ' + Math.round(a.bottom - m));
    if (a.left < -1 || a.right > vw + 1) out.push('قص ' + i.className);
    if (!i.naturalWidth) out.push('صورة لم تحمل ' + i.className); });
  text.forEach(t => { const r = document.createRange(); r.selectNodeContents(t); const a = r.getBoundingClientRect(), b = R(t); if (a.left < b.left - 1 || a.right > b.right + 1) out.push('نص خارج إطاره ' + (t.className || t.tagName)); });
  if (vw < 600) text.forEach(t => { const r = document.createRange(); r.selectNodeContents(t); if (r.getBoundingClientRect().height > parseFloat(getComputedStyle(t).fontSize) * 2.3) out.push('أكثر من سطر ' + (t.className || t.tagName)); });
  if (document.documentElement.scrollWidth > vw + 1) out.push('تمرير أفقي');
  const cats = q('.zn-cats');
  return { hero: Math.round(R(hero).height), white: Math.round(R(wave).bottom), cats: cats ? Math.round(R(cats).top) : null, out };
}"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="hero-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": serve(a.before, 8811), "after": serve(L.ROOT, 8812)}
    rep, fails = {}, []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in SIZES:
            tag = f"{w}x{h}"
            for side, base in bases.items():
                ctx = context(br, w, h, kid=False); pg = ctx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                pg.goto(base, wait_until="load", timeout=30000); pg.wait_for_selector(".zn-wave", timeout=15000); pg.wait_for_timeout(2500)
                r = pg.evaluate(M); r["errors"] = errs; rep[f"{side}_{tag}"] = r
                pg.screenshot(path=f"{a.out}/{side}_{tag}.png"); ctx.close()
            b, x = rep["before_" + tag], rep["after_" + tag]
            phone = w < 600 or (h <= 500 and w < 1200)
            if phone and (x["out"] or x["errors"] or x["hero"] >= b["hero"]): fails.append(f"{tag}: {x}")
            if not phone and (x["hero"], x["white"]) != (b["hero"], b["white"]): fails.append(f"{tag} تغير خارج الهاتف: {b['hero']} -> {x['hero']}")
        br.close()
    for k, v in rep.items(): print(k, json.dumps(v, ensure_ascii=False))
    print("FAILS:", len(fails)); print("\n".join(fails))
    json.dump({"report": rep, "fails": fails}, open(f"{a.out}/report.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
