#!/usr/bin/env python3
"""فحص معيار زاد (ZAD Design System) دون متصفح: python3 maint/ds_check.py  (رمز 1 عند مخالفة).
- كل صفحة HTML جديدة (ليست في maint/ds_legacy.txt) تربط css/zad-ds.css أو js/zad-ds.js، وفيها viewport و dir="rtl".
- كل ملف أنماط جديد يلتزم بنقاط التوقف الموحّدة (600 و1200 عرضًا، و500 ارتفاعًا) ولا خط أصغر من 12px.
الاستثناء بموافقة المالك فقط: يُكتب في maint/ds_legacy.txt مع سببه بعد #."""
import os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = ('node_modules', '/src', '/.git', '/.libgen', '/maint', '/.github', '/tools')


def legacy():
    with open(os.path.join(R, 'maint/ds_legacy.txt'), encoding='utf-8') as f:
        return {l.split('#')[0].strip() for l in f if l.split('#')[0].strip()}


def problems():
    old, out = legacy(), []
    for d, _, fs in os.walk(R):
        if any(s in d + '/' for s in SKIP): continue
        for f in fs:
            p = os.path.join(d, f); r = os.path.relpath(p, R).replace(os.sep, '/')
            if r in old or not f.endswith(('.html', '.css')): continue
            s = open(p, encoding='utf-8', errors='ignore').read()
            if f.endswith('.html'):
                if not re.search(r'zad-ds\.(css|js)', s): out.append((r, 'صفحة جديدة لا تربط معيار زاد (css/zad-ds.css)'))
                if 'name="viewport"' not in s: out.append((r, 'بلا وسم viewport'))
                if 'dir="rtl"' not in s: out.append((r, 'بلا dir="rtl"'))
                continue
            s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
            for q in re.findall(r'@media([^{]+)\{', s):
                for kind, px in re.findall(r'((?:min|max)-(?:width|height))\s*:\s*(\d+(?:\.\d+)?)px', q):
                    ok = {'min-width': ('600', '1200'), 'max-width': ('599', '1199'), 'min-height': ('501',), 'max-height': ('500',)}[kind]
                    if px not in ok: out.append((r, f'نقطة توقف خارج المعيار: {kind}:{px}px'))
            for px in re.findall(r'font(?:-size)?\s*:\s*(?:[1-9]00\s+)?(\d+(?:\.\d+)?)px', s):
                if float(px) < 12: out.append((r, f'خط أصغر من 12px: {px}'))
    return sorted(set(out))


if __name__ == '__main__':
    bad = problems()
    print('\n'.join(f'{p} — {m}' for p, m in bad) if bad else 'معيار زاد: لا مخالفات')
    sys.exit(1 if bad else 0)
