#!/usr/bin/env python3
"""إخفاء المنصة عن محركات البحث قبل الإطلاق.
  python3 maint/prelaunch.py on    # يضيف noindex لكل صفحة غير مستبعدة أصلًا
  python3 maint/prelaunch.py off   # يوم الإطلاق: يعيد كل صفحة كما كانت
لا تُمنع الصفحات في robots.txt: يجب أن يزورها محرك البحث ليرى noindex.
صفحة جديدة بعد التشغيل: أعد تشغيل on."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OURS = re.compile(rb'<meta name="robots" content="noindex" data-prelaunch(?:="([^"]*)")?>')
ROBOTS = re.compile(rb'<meta\s[^>]*name=["\']?robots["\']?[^>]*>', re.I)

def on(s):
    if OURS.search(s): return s
    m = ROBOTS.search(s)
    if m:
        c = re.search(rb'content=["\']([^"\']*)', m.group(0))
        if c and b'noindex' in c.group(1): return s
        tag = b'<meta name="robots" content="noindex" data-prelaunch="%s">' % (c.group(1) if c else b'')
        return s[:m.start()] + tag + s[m.end():]
    for pat in (rb'<meta\s+charset=[^>]*>', rb'<head[^>]*>', rb'<html[^>]*>'):
        m = re.search(pat, s, re.I)
        if m: return s[:m.end()] + b'<meta name="robots" content="noindex" data-prelaunch>' + s[m.end():]
    return s

def off(s):
    return OURS.sub(lambda m: b'' if m.group(1) is None else b'<meta name="robots" content="%s">' % m.group(1), s)

if __name__ == '__main__':
    fn = {'on': on, 'off': off}[sys.argv[1]]
    n = 0
    for dp, dn, fs in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
        for f in fs:
            if not f.endswith('.html'): continue
            p = os.path.join(dp, f)
            s = open(p, 'rb').read()
            t = fn(s)
            if t != s: open(p, 'wb').write(t); n += 1
    print(sys.argv[1], 'pages changed:', n)
