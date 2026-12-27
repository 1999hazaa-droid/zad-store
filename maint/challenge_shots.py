#!/usr/bin/env python3
"""صور «قبل وبعد» لقسم «تحدي زاد المباشر» مع فحصه. python3 maint/challenge_shots.py --before ../before --out challenge-shots"""
import argparse, os, sys
from playwright.sync_api import sync_playwright
import layout_test as L
from header_shots import serve, context

CHECK = r"""() => { const v = document.documentElement.clientWidth, c = document.querySelectorAll('.zch'), box = c[0] || document.querySelector('.ch'), out = [];
  if (document.documentElement.scrollWidth > v + 1) out.push('تمرير أفقي');
  if (!box) return ['القسم غير موجود'];
  if (c.length > 1) out.push('البطاقة مكررة');
  for (const e of box.querySelectorAll('a,h1,h2,p,img,li,span')) { const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.left < -1 || r.right > v + 1) out.push('خارج الشاشة ' + (e.className || e.tagName));
    if (e.tagName === 'IMG' && (!e.complete || !e.naturalWidth)) out.push('صورة ناقصة ' + e.src);
    if (e.tagName === 'A' && r.height < 40) out.push('زر صغير ' + e.textContent); }
  return out; }"""


HOME = r"""() => { const out = [], vis = e => e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 1;
  const hit = (a, b) => { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return x.left < y.right - 2 && x.right > y.left + 2 && x.top < y.bottom - 2 && x.bottom > y.top + 2; };
  const chips = [...document.querySelectorAll('.zm-chip')].filter(vis), kids = [...document.querySelectorAll('.zm-kid')].filter(vis), text = document.querySelector('.zm-ht');
  for (const c of chips) { if (kids.some(k => hit(c, k))) out.push('زر يغطي الطفلين'); if (hit(c, text) && [...text.children].some(t => hit(c, t))) { const g = [...text.querySelectorAll('h1,p')].some(t => { const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(), y = c.getBoundingClientRect(); return y.left < q.right - 2 && y.right > q.left + 2 && y.top < q.bottom - 2 && y.bottom > q.top + 2; }); if (g) out.push('زر يغطي النص'); } }
  const k = document.querySelector('.zgc-kid'), box = document.querySelector('.zgc');
  if (vis(k)) { const a = k.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.bottom > b.bottom + 1 || a.top < b.top - 1) out.push('رسم بطاقة الألعاب مقصوص ' + Math.round(a.bottom - b.bottom)); }
  return [...new Set(out)]; }"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="challenge-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": serve(a.before, 8801), "after": serve(L.ROOT, 8802)}
    fails = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in L.SIZES + [(1440, 813)]:
            for side, base in bases.items():
                ctx = context(br, w, h); pg = ctx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                pg.goto(base, wait_until="load"); pg.wait_for_timeout(3500)
                rendered = pg.evaluate("() => !document.querySelector('#view').dataset.prerendered")
                pg.screenshot(path=f"{a.out}/{side}-home-{w}x{h}.png")
                home = pg.evaluate(HOME); print(f"{side} {w}x{h}: {home}")
                if side == "after":
                    f = pg.evaluate(CHECK) + home + errs
                    if f: fails.append(f"home {w}x{h}: {f}")
                    pg.locator(".zch").scroll_into_view_if_needed(); pg.wait_for_timeout(600)
                    pg.screenshot(path=f"{a.out}/after-card-{w}x{h}.png")
                    pg.click(".zch-go"); pg.wait_for_url("**/live/"); pg.wait_for_selector("#join"); pg.screenshot(path=f"{a.out}/after-join-{w}x{h}.png", full_page=True)
                    pg.goto(base + "challenge/"); pg.wait_for_timeout(2000)
                    f = pg.evaluate(CHECK) + errs
                    if not pg.locator("main a[href*='live/']").count(): f.append("لا رابط لصفحة الرمز")
                    if f: fails.append(f"challenge {w}x{h}: {f}")
                    pg.screenshot(path=f"{a.out}/after-page-{w}x{h}.png", full_page=True)
                    print(f"{w}x{h}: الرئيسية مرسومة بالسكربت={rendered}")
                ctx.close()
        br.close()
    print("\n".join(fails) if fails else "لا مشكلات")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
