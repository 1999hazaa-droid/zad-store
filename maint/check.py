#!/usr/bin/env python3
"""فحص صيانة ثابت لمنصة زاد التعليمية (لا يحتاج شبكة ولا متصفحًا).
الاستخدام:  python3 maint/check.py [--json out.json] [--md out.md]
رمز الخروج: 1 إذا وُجدت مشكلة بأولوية 1 أو 2، وإلا 0.
الأولويات: 1 أمان/فقدان بيانات · 2 تعطل صفحات أو وظائف أساسية · 3 محتوى وروابط · 4 تصميم واستخدام · 5 اختياري
لا يعدّ المحتوى القديم غير المصنف خطأً: يُسجَّل كملاحظة (أولوية 5) للمراجعة فقط."""
import json, os, re, subprocess, sys, tempfile, urllib.parse, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = '/zad-store/'
SITE = 'https://1999hazaa-droid.github.io/zad-store/'
SKIP = ('node_modules', '/src', '/.git', '/.libgen', '/maint', '/.github', '/tools')
ALLOWED_LV = {'a2', 'a3', 'a4', 'a5', 'a6', 'g1', 'g2', 'g3', 'g4'}   # من سنتين إلى 6 سنوات + الصفوف 1-4
F = []   # findings


def add(pri, area, page, msg, cause='', action=''):
    F.append(dict(pri=pri, area=area, page=page, msg=msg, cause=cause, action=action))


def rel(p): return os.path.relpath(p, R)


def walk(ext):
    for d, _, fs in os.walk(R):
        if any(s in d + '/' for s in SKIP): continue
        for f in fs:
            if f.endswith(ext): yield os.path.join(d, f)


def read(p): return open(p, encoding='utf-8', errors='ignore').read()


def resolve(base_dir, u):
    u0 = urllib.parse.unquote(u.split('?')[0].split('#')[0])
    if not u0: return None
    if u0.startswith(BASE) or u0 == BASE.rstrip('/'): t = os.path.join(R, u0[len(BASE):])
    elif u0.startswith('/'): t = os.path.join(R, u0.lstrip('/'))
    else: t = os.path.join(base_dir, u0)
    t = os.path.normpath(t)
    return os.path.join(t, 'index.html') if os.path.isdir(t) else t


# 1) الروابط والملفات في صفحات HTML + سلامة السكربتات
PAGES = list(walk('.html'))
attr = re.compile(r'(?:href|src)="([^"#][^"]*)"')
SCRIPT_INLINE = re.compile(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', re.S)
nlinks = 0
broken = collections.defaultdict(list)
for p in PAGES:
    s = read(p)
    for u in attr.findall(s):
        if re.match(r'(https?:|mailto:|tel:|data:|javascript:|//|wa\.me|\{|\$)', u) or '${' in u or '{{' in u or "'+" in u or '"+' in u: continue
        t = resolve(os.path.dirname(p), u)
        if t is None: continue
        nlinks += 1
        if not os.path.exists(t): broken[u.split('?')[0]].append(rel(p))
    # (أ) وسوم سكربت محقونة داخل سلسلة نصية في سكربت مضمّن (سبب عطل /learn/ سابقًا)
    for m in SCRIPT_INLINE.finditer(s):
        attrs, body = m.groups()
        if 'application/ld+json' in attrs or 'application/json' in attrs: continue
        if re.search(r'<script\s+src=', body):
            add(2, 'سكربت', rel(p), 'وسم <script src> داخل سكربت مضمّن يقطع السكربت عند أول </script>', 'حقن تلقائي لوسوم داخل قالب نصي', 'انقل الوسم إلى نهاية الصفحة')
for k, v in broken.items():
    add(3, 'روابط', v[0], f'رابط أو ملف مفقود: {k} (في {len(v)} صفحة)', '', 'أنشئ الملف أو صحّح الرابط')

# (ب) صياغة JavaScript: السكربتات المضمّنة وملفات js المحلية (node --check)
def node_check(code, name):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
        f.write(code); tmp = f.name
    r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True)
    os.unlink(tmp)
    if r.returncode == 0: return None
    errs = [l for l in r.stderr.splitlines() if 'Error' in l]
    return (errs[0] if errs else 'syntax error')[:160]

HAVE_NODE = subprocess.run(['node', '-v'], capture_output=True).returncode == 0 if os.system('which node >/dev/null 2>&1') == 0 else False
if HAVE_NODE:
    for p in PAGES:
        s = read(p)
        for m in SCRIPT_INLINE.finditer(s):
            attrs, body = m.groups()
            if 'json' in attrs or not body.strip() or 'module' in attrs: continue
            if len(body) > 3_000_000: continue
            e = node_check(body, p)
            if e: add(2, 'سكربت', rel(p), f'خطأ صياغة في سكربت مضمّن: {e}', '', 'راجع السكربت')
    for p in walk('.js'):
        if '/i18n/' in p or p.endswith('catalog.js'): continue
        e = node_check(read(p), p)
        if e and 'import' not in e and 'export' not in e: add(2, 'سكربت', rel(p), f'خطأ صياغة: {e}', '', 'راجع الملف')
else:
    add(5, 'بيئة', '-', 'node غير متوفر: تخطّي فحص صياغة JavaScript', '', 'ثبّت node')

# (ج) ?v= في وسوم السكربت/الأنماط: الملف الهدف موجود
# (مغطّى بفحص الروابط أعلاه لأن الاستعلام يُزال قبل التحقق)

# 2) الألعاب: معرفات فريدة ومستويات مسموحة وسجل الحزمة دون اتصال
try:
    cat = json.load(open(os.path.join(R, 'games/catalog.json'), encoding='utf-8'))
    ids = [g['id'] for g in cat]
    dup = [k for k, n in collections.Counter(ids).items() if n > 1]
    if dup: add(2, 'ألعاب', 'games/catalog.json', f'معرّفات ألعاب مكررة: {dup[:5]}', '', 'اجعل المعرّفات فريدة (دون تغيير الموجود)')
    HI = re.compile(r'(الخامس|السادس|السابع|الثامن|التاسع|العاشر)')
    for g in cat:
        if HI.search(str(g.get('age', '')) + str(g.get('zn', '')) + str(g.get('subj', ''))):
            add(3, 'محتوى', 'games/catalog.json', f'لعبة {g["id"]} موسومة بفئة أعلى من الصف الرابع: {g.get("age")}', '', 'راجع تصنيفها (لا تُحذف)')
except Exception as e:
    add(2, 'ألعاب', 'games/catalog.json', f'تعذّرت قراءة الفهرس: {e}', '', '')
try:
    off = json.load(open(os.path.join(R, 'games/offline.json'), encoding='utf-8'))
    miss = []
    for f in off.get('files', []):
        f = f if isinstance(f, str) else (f.get('u') or f.get('url') or '')
        t = os.path.normpath(os.path.join(R, 'games', f.split('?')[0]) if not f.startswith('/') else os.path.join(R, f.lstrip('/')))
        if not os.path.exists(t): miss.append(f)
    if miss: add(2, 'ألعاب', 'games/offline.json', f'{len(miss)} ملف في حزمة العمل دون إنترنت غير موجود، مثال: {miss[0]}', '', 'أعد توليد offline.json')
except Exception as e:
    add(3, 'ألعاب', 'games/offline.json', f'تعذّرت قراءة الحزمة: {e}', '', '')

# 3) خريطة الموقع
try:
    sm = read(os.path.join(R, 'sitemap.xml'))
    for u in re.findall(r'<loc>([^<]+)</loc>', sm):
        if not u.startswith(SITE): add(3, 'SEO', 'sitemap.xml', f'رابط خارج النطاق: {u}'); continue
        t = resolve(R, BASE + urllib.parse.unquote(u[len(SITE):]))
        if t and not os.path.exists(t): add(3, 'SEO', 'sitemap.xml', f'رابط في الخريطة بلا صفحة: {u}', '', 'احذفه أو أنشئ الصفحة')
except Exception as e:
    add(3, 'SEO', 'sitemap.xml', f'تعذّرت القراءة: {e}')

# 4) الأمان: أسرار مكشوفة
SECRET = re.compile(r'(service_role|sk-[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]+|-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|sb_secret_[A-Za-z0-9_-]+)')
JWT = re.compile(r'eyJ[A-Za-z0-9_-]{20,}\.(eyJ[A-Za-z0-9_-]{20,})\.')
import base64
for d, _, fs in os.walk(R):
    if any(s in d + '/' for s in ('/node_modules', '/.git', '/src', '/maint')): continue
    for f in fs:
        if not f.endswith(('.html', '.js', '.json', '.css', '.txt', '.xml', '.md', '.webmanifest')): continue
        p = os.path.join(d, f); s = read(p)
        m = SECRET.search(s)
        if m: add(1, 'أمان', rel(p), f'نمط سر محتمل: {m.group(1)[:12]}…', '', 'أزِل المفتاح وجدّده فورًا')
        for j in JWT.findall(s):
            try:
                pay = json.loads(base64.urlsafe_b64decode(j + '=' * (-len(j) % 4)))
                if pay.get('role') not in (None, 'anon'): add(1, 'أمان', rel(p), f'JWT بدور {pay.get("role")} مكشوف', '', 'أزِله وجدّد المفتاح فورًا')
            except Exception: pass

# 5) ملاحظات للمراجعة (ليست أخطاء)
for p in PAGES:
    s = read(p)
    if '<title>' not in s and not os.path.basename(p).startswith('_') and '/manage/' not in p.replace('\\', '/') and rel(p) not in ('upload-files.html',):
        add(4, 'SEO', rel(p), 'صفحة بلا <title>', '', 'أضف عنوانًا')

# 6) قاعدة الهوية البصرية (فحص ثابت؛ الفحص الكامل في المتصفح: maint/zadlook_test.py)
try:
    look = json.load(open(os.path.join(R, 'maint/look.json'), encoding='utf-8'))
    idx = read(os.path.join(R, 'games/index.html'))
    srcs = [u.split('?')[0] for u in re.findall(r'<script[^>]*\bsrc="([^"]+)"', idx)]
    if 'zframe.css' not in idx or 'zframe.js' not in srcs: add(2, 'هوية', 'games/index.html', 'إطار زاد (zframe) غير محمّل')
    else:
        late = [u for u in srcs[srcs.index('zframe.js') + 1:] if not u.startswith('../js/') and u not in ('games.js', 'gshare.js', 'ill.js', 'emo.js', 'offline.js')]
        if late: add(2, 'هوية', 'games/index.html', f'سكربت لعبة بعد zframe.js فلا يلبس الإطار: {late}', '', 'انقله قبل zframe.js')
    NEWID = re.compile(r'(?:var ID\s*=\s*|\.reg\(\s*\{\s*id:\s*|\bD\(\s*)["\'](\w{3,})["\']')
    for p in walk('.js'):
        if not rel(p).startswith('games' + os.sep): continue
        for gid in sorted(set(NEWID.findall(read(p))) - set(look['games'])):
            add(2, 'هوية', rel(p), f'لعبة غير معتمدة الهوية: {gid}', '', 'اعرض صور قبل وبعد على المالك ثم أضفها إلى maint/look.json')
    for p in PAGES:
        parts = rel(p).split(os.sep)
        if len(parts) == 3 and parts[0] == 'games' and parts[2] == 'index.html' and 'zframe.css' not in read(p):
            add(2, 'هوية', rel(p), 'صفحة لعبة مستقلة دون إطار زاد', '', 'اربط ../zframe.css وادعم ?zlk')
except Exception as e:
    add(2, 'هوية', 'maint/look.json', f'تعذّر فحص الهوية: {e}')

# معيار زاد (ZAD Design System): الصفحات والأنماط الجديدة
try:
    sys.path.insert(0, os.path.join(R, 'maint'))
    import ds_check
    for page, msg in ds_check.problems():
        add(2, 'معيار زاد', page, msg, '', 'اتبع maint/DESIGN_SYSTEM.md')
except Exception as e:
    add(2, 'معيار زاد', 'maint/ds_check.py', f'تعذّر الفحص: {e}')

F.sort(key=lambda x: (x['pri'], x['area'], x['page']))
summary = dict(pages=len(PAGES), links=nlinks, findings=len(F), by_priority={str(k): sum(1 for f in F if f['pri'] == k) for k in range(1, 6)})
if '--json' in sys.argv:
    json.dump(dict(summary=summary, findings=F), open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
PRI = {1: 'أمان/فقدان بيانات', 2: 'تعطل صفحات/وظائف', 3: 'محتوى وروابط', 4: 'تصميم واستخدام', 5: 'اختياري/ملاحظات'}
lines = ['# تقرير الفحص الثابت', '', f'- الصفحات: {summary["pages"]} · الروابط المفحوصة: {summary["links"]} · النتائج: {summary["findings"]}', '']
for k in range(1, 6):
    xs = [f for f in F if f['pri'] == k]
    if xs:
        lines.append(f'## أولوية {k}: {PRI[k]} ({len(xs)})')
        lines += [f'- **{f["page"]}** — {f["msg"]}' + (f' → {f["action"]}' if f['action'] else '') for f in xs[:60]]
        lines.append('')
if not F: lines.append('لا توجد مشكلات.')
md = '\n'.join(lines)
if '--md' in sys.argv: open(sys.argv[sys.argv.index('--md') + 1], 'w', encoding='utf-8').write(md)
print(md)
sys.exit(1 if any(f['pri'] <= 2 for f in F) else 0)
