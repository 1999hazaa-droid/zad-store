#!/usr/bin/env python3
"""فحص متصفح للموقع (Playwright): أخطاء JavaScript، طلبات فاشلة للملفات المحلية، تمرير أفقي، صفحات فارغة،
على ثلاثة عروض (هاتف 390، لوحي 768، حاسوب 1280). لا يجمع أي بيانات عن مستخدمين ولا يرسل شيئًا.
الاستخدام:
  python3 maint/browser_check.py --base https://1999hazaa-droid.github.io/zad-store/ [--widths 390,768,1280] [--json out.json]
  python3 maint/browser_check.py --base http://localhost:8790/zad-store/   (محليًا بعد تشغيل خادم ثابت)
يقرأ قائمة الصفحات من sitemap.xml ثم من ملفات HTML المحلية. رمز الخروج 1 إذا ظهر خطأ JS أو ملف مفقود."""
import argparse, asyncio, json, os, re, sys, urllib.parse
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--widths', default='390,768,1280'); ap.add_argument('--json')
ap.add_argument('--limit', type=int, default=0)
a = ap.parse_args(); BASE = a.base if a.base.endswith('/') else a.base + '/'
SKIP = ('/node_modules', '/src', '/.git', '/.libgen', '/maint', '/tools', '/manage', '/admin', '/.github')
pages = []
for d, _, fs in os.walk(R):
    if any(s in d + '/' for s in SKIP): continue
    for f in fs:
        if f.endswith('.html') and f not in ('404.html', 'upload-files.html', 'admin.html') and not f.startswith('_'):
            p = os.path.relpath(os.path.join(d, f), R).replace(os.sep, '/')
            pages.append(p[:-10] if p.endswith('index.html') else p)
pages = sorted(set(pages))
if a.limit: pages = pages[:a.limit]


async def run(w):
    out = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': w, 'height': 800}, service_workers='block')
        sem = asyncio.Semaphore(4)

        async def one(pth):
            async with sem:
                pg = await ctx.new_page(); errs = []; miss = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:140]))
                pg.on('response', lambda r: miss.append(f'{r.status} {r.url[len(BASE):][:80]}') if r.status >= 400 and r.url.startswith(BASE) else None)
                o = {'ov': 0, 't': -1, 'title': ''}
                try:
                    await pg.goto(BASE + urllib.parse.quote(pth, safe='/?=&#'), wait_until='load', timeout=30000); await pg.wait_for_timeout(800)
                    o = await pg.evaluate("()=>({ov:document.documentElement.scrollWidth-innerWidth,t:document.body.innerText.trim().length,title:document.title})")
                except Exception as e:
                    errs.append('تعذّر التحميل: ' + str(e)[:100])
                await pg.close()
                out.append(dict(page=pth, width=w, overflow=o['ov'], text=o['t'], title=bool(o['title']), errors=errs, missing=miss))
        await asyncio.gather(*[one(x) for x in pages]); await b.close()
    return out


async def main():
    res = []
    for w in [int(x) for x in a.widths.split(',')]: res += await run(w)
    bad = [r for r in res if r['errors'] or r['missing'] or r['overflow'] > 4 or r['text'] < 30]
    print(f'الصفحات: {len(pages)} · العروض: {a.widths} · المشكلات: {len(bad)}')
    for r in sorted(bad, key=lambda r: (r['page'], r['width']))[:80]:
        print(f" - {r['page'] or 'الرئيسية'} @{r['width']}: " + ' | '.join(filter(None, [
            f"تمرير أفقي {r['overflow']}px" if r['overflow'] > 4 else '', 'نص قليل/فارغ' if r['text'] < 30 else '',
            ('JS: ' + r['errors'][0]) if r['errors'] else '', ('مفقود: ' + r['missing'][0]) if r['missing'] else ''])))
    if a.json: json.dump(dict(base=BASE, widths=a.widths, pages=len(pages), flagged=bad), open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sys.exit(1 if any(r['errors'] or r['missing'] for r in bad) else 0)
asyncio.run(main())
