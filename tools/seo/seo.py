# -*- coding: utf-8 -*-
"""تحسين SEO ثابت وقابل لإعادة التشغيل (idempotent): عناوين/أوصاف فريدة، canonical، OG/Twitter، robots meta،
BreadcrumbList، تحميل كسول للصور، ثم بناء sitemap.xml من الصفحات المفهرسة فقط.
الاستخدام: python3 tools/seo/seo.py [--dry]"""
import os, re, json, sys, html, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://1999hazaa-droid.github.io/zad-store/'
BRAND = 'منصة زاد التعليمية'
OGIMG = SITE + 'images/og.jpg'
DRY = '--dry' in sys.argv
SKIP_DIRS = ('.git', 'node_modules', 'src', '.libgen', 'tools', 'backup', 'manage', 'audit')

# صفحات خاصة/حالة شخصية أو قوالب تعتمد على معامل في الرابط: لا قيمة لفهرستها
NOINDEX_LAST = {'progress', 'play', 'view', 'quiz', 'day', 'check', 'word'}
NOINDEX_EXACT = {'my/', 'free/', 'games/characters.html', 'home/'}
ROLE = {'guide': 'دليل الاستخدام', 'print': 'أوراق للطباعة', 'progress': 'متابعة التقدم', 'play': 'ابدأ اللعب', 'view': 'تفاصيل', 'quiz': 'الاختبار', 'day': 'اليوم المدرسي', 'check': 'اختبار الجاهزية', 'word': 'تفاصيل الكلمة', 'gallery': 'المعرض', 'forms': 'تكوين الكلمات', 'listen': 'الاستماع', 'story': 'القصص اللغوية', 'write': 'الكتابة', 'dict': 'القواميس', 'practice': 'التدريب'}

OVR = {  # عنوان/وصف مكتوبان يدويًا لصفحات تحتاجهما
 'adventures/': ('المغامرات التعليمية مع زوزو', 'مغامرات تعليمية مع زوزو: رحلة الأرقام، ورحلة الألوان والأشكال، وكهف الحروف، ورحلة الوقت، ورحلة النور، بمراحل متدرجة وألعاب مجانية للأطفال.'),
 'grades/': ('الصفوف والمواد: من الصف الأول إلى الرابع', 'اختر الصف الأول أو الثاني أو الثالث أو الرابع، أو ابدأ من المادة، لتصل إلى المكتبة والملفات التعليمية والألعاب المناسبة لطفلك.'),
 'plans/': ('تعلّم والعب مع زوزو: مناطق ومواد المنهج من سنة إلى الصف الرابع', 'قسم «تعلّم والعب» مع زوزو: مناطق ومواد المنهج ومغامرة كل أسبوع من سنة إلى الصف الرابع. القسم المدفوع مقفل حاليًا، والألعاب المجانية متاحة.'),
 'free/': ('الألعاب المجانية', 'الألعاب المجانية في منصة زاد التعليمية.'),
 'language/listen/': (None, 'استمع إلى الكلمات العربية والإنجليزية، وكرّر النطق، واربط الصوت بالصورة في بطاقات مصورة للأطفال.'),
 'language/story/': (None, 'قصص لغوية مصورة قصيرة بالعربية والإنجليزية، مع نصوص بمستويات مختلفة وأسئلة فهم بسيطة.'),
 'language/write/': (None, 'تتبّع الحروف، وانسخ الكلمات، واكتب جملًا من كلمات معطاة في تدريبات كتابة وتعبير للأطفال.'),
 'language/dict/': (None, 'قواميس مصورة للأطفال: الألوان والأرقام والحيوانات والفواكه والخضروات وكلمات المنزل والمدرسة بالعربية والإنجليزية.'),
 'language/practice/': (None, 'تدريبات لغوية تفاعلية: ترتيب الحروف والكلمات، وإكمال الجمل، وفهم المقروء، مع تتبّع مهارات اللغة.'),
 'language/forms/': (None, 'تكوين الكلمات والجمل ومواضع الحروف: أشكال الحرف في أول الكلمة ووسطها وآخرها بتدريبات للأطفال.'),
 'arts/gallery/': (None, 'معرض الإبداع والفنون: أنشطة تلوين ورسم وقص ولصق وأشغال يدوية للأطفال بخطوات واضحة.'),
 'learn/': (None, None),
 'games/': ('ألعاب تعليمية مجانية للأطفال بالعربية | ' + BRAND, None),
 '': ('منصة زاد التعليمية | موارد تعليمية وألعاب مجانية وأوراق عمل للأطفال', None),
}
GRADE_AR = {'1': 'الصف الأول', '2': 'الصف الثاني', '3': 'الصف الثالث', '4': 'الصف الرابع'}
for _n, _a in GRADE_AR.items():
    OVR['grade/%s/' % _n] = (_a + ': ملفات وألعاب وأنشطة واختبارات تعليمية | ' + BRAND, None)

def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s):
    if not DRY: open(p, 'w', encoding='utf-8').write(s)
def g(s, r): m = re.search(r, s, re.S | re.I); return m.group(1) if m else None
def esc(t): return html.escape(t, quote=True)
def strip_brand(t): return re.sub(r'\s*[|·—–-]\s*(منصة زاد التعليمية|زاد التعليمية|Zad Learning Platform|زاد)\s*$', '', t or '').strip()

pages = []
for d, ds, fs in os.walk(ROOT):
    rel_d = os.path.relpath(d, ROOT)
    if rel_d != '.' and rel_d.split(os.sep)[0] in SKIP_DIRS: ds[:] = []; continue
    for f in fs:
        if f.endswith('.html'):
            rel = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/')
            pages.append(rel)
pages.sort()
def url_of(rel): return SITE + urllib.parse.quote(rel[:-10] if rel.endswith('index.html') else rel, safe='/.')
def key_of(rel): return rel[:-10] if rel.endswith('index.html') else rel

PRIV = {'admin.html', 'upload-files.html', '404.html'}
info = {}
for rel in pages:
    if rel in PRIV: continue
    k = key_of(rel); parts = k.strip('/').split('/')
    last = parts[-1] if k.endswith('/') else None
    noidx = k in NOINDEX_EXACT or (last in NOINDEX_LAST and len(parts) > 1)
    s = rd(os.path.join(ROOT, rel))
    s = re.sub(r'<meta[^>]*data-prelaunch[^>]*>', '', s)  # إخفاء ما قبل الإطلاق (maint/prelaunch.py) لا يُخرج الصفحة من الخريطة
    rb = g(s, r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'](.*?)["\']')
    if rb and 'noindex' in rb: noidx = True
    info[rel] = dict(k=k, parts=parts, noidx=noidx, title=g(s, r'<title>(.*?)</title>'), desc=g(s, r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']'))

# عناوين/أوصاف فريدة لعائلات الصفحات الفرعية
fam = {}
for rel, i in info.items():
    if len(i['parts']) >= 2 and i['k'].endswith('/') and i['title']: fam.setdefault(i['parts'][0], []).append(rel)
newmeta = {}
for rel, i in info.items():
    t, d = i['title'], i['desc']
    if re.match(r'subject/[a-z]+/$', i['k']) and t and ': ملفات وألعاب' not in t:
        t = strip_brand(t) + ': ملفات وألعاب وأنشطة تعليمية للأطفال | ' + BRAND
    if i['k'] in OVR:
        ot, od = OVR[i['k']]
        if ot: t = ot + ' | ' + BRAND if '|' not in ot else ot
        if od: d = od
    elif len(i['parts']) >= 2 and i['k'].endswith('/'):
        last = i['parts'][-1]
        root_idx = SITE_ROOT = None
        parent = 'index.html' if False else None
        top = i['parts'][0] + '/index.html'
        if top in info and rel != top and last in ROLE:
            base = strip_brand(info[top]['title'])
            if strip_brand(t) == base: t = f"{ROLE[last]} – {base} | {BRAND}"
            if d and info[top]['desc'] == d: d = f"{ROLE[last]} لقسم «{base}». " + d
    if t: t = t if t.endswith(BRAND) or '|' in t else t + ' | ' + BRAND
    newmeta[rel] = (t, d)
# أي تكرار متبقٍ في الأوصاف داخل صفحات مفهرسة يُميَّز باسم الصفحة
seen = {}
for rel, i in info.items():
    if i['noidx']: continue
    t, d = newmeta[rel]
    if d: seen.setdefault(d, []).append(rel)
for d, rels in seen.items():
    if len(rels) > 1:
        for rel in rels[1:]:
            t, dd = newmeta[rel]; newmeta[rel] = (t, strip_brand(t) + ': ' + dd)
seenT = {}
for rel, i in info.items():
    t, d = newmeta[rel]; seenT.setdefault(t, []).append(rel)
for t, rels in seenT.items():
    if len(rels) > 1:
        for rel in rels[1:]:
            t0, d0 = newmeta[rel]; role = ROLE.get(info[rel]['parts'][-1], info[rel]['parts'][-1])
            newmeta[rel] = (f"{role} – {strip_brand(t0)} | {BRAND}", d0)

def breadcrumb(rel, i, title):
    ps = [p for p in i['parts'] if p]
    if rel == 'index.html' or not ps or rel.startswith('p/') or rel.startswith('c/'): return None
    items = [('الرئيسية', SITE)]
    acc = ''
    for j, p in enumerate(ps):
        acc += p + '/'
        if j == len(ps) - 1: items.append((strip_brand(title), SITE + urllib.parse.quote(acc, safe='/')))
        else:
            tp = acc + 'index.html'
            items.append((strip_brand(info[tp]['title']) if tp in info and info[tp]['title'] else p, SITE + urllib.parse.quote(acc, safe='/')))
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': n + 1, 'name': a, 'item': b} for n, (a, b) in enumerate(items)]}

changed = 0; stats = dict(title=0, desc=0, canon=0, og=0, tw=0, robots=0, bc=0, lazy=0)
for rel in pages:
    p = os.path.join(ROOT, rel); s0 = rd(p); s = s0
    if rel in PRIV:
        if rel != '404.html' and not re.search(r'<meta[^>]+name=["\']robots', s):
            s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="robots" content="noindex,nofollow">', 1)
    else:
        i = info[rel]; t, d = newmeta[rel]; url = url_of(rel)
        # title
        if t and t != i['title']: s = re.sub(r'<title>.*?</title>', '<title>' + esc(t) + '</title>', s, 1, flags=re.S); stats['title'] += 1
        # description
        if d:
            if i['desc'] is None:
                s = re.sub(r'(</title>)', r'\1<meta name="description" content="' + esc(d).replace('\\', r'\\') + '">', s, 1); stats['desc'] += 1
            elif d != i['desc']:
                s = re.sub(r'(<meta[^>]+name=["\']description["\'][^>]+content=["\']).*?(["\'])', lambda m: m.group(1) + esc(d) + m.group(2), s, 1, flags=re.S); stats['desc'] += 1
        # canonical
        canon = g(s, r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\'](.*?)["\']')
        if i['k'] == 'home/': target = SITE
        elif i['k'] == 'free/': target = SITE + 'games/'
        else: target = url
        if not canon:
            s = re.sub(r'(</title>)', r'\1<link rel="canonical" href="' + target + '">', s, 1); stats['canon'] += 1
        # robots
        rb = g(s, r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'](.*?)["\']')
        want = 'noindex,follow' if i['noidx'] else None
        if want and (not rb or 'noindex' not in rb):
            if rb: s = re.sub(r'(<meta[^>]+name=["\']robots["\'][^>]+content=["\']).*?(["\'])', r'\1' + want + r'\2', s, 1)
            else: s = re.sub(r'(</title>)', r'\1<meta name="robots" content="' + want + '">', s, 1)
            stats['robots'] += 1
        if not i['noidx']:
            ft = t or i['title'] or ''; fd = d or ''
            ot = strip_brand(ft)
            if 'og:title' not in s:
                s = re.sub(r'(</title>)', r'\1<meta property="og:site_name" content="' + BRAND + '"><meta property="og:locale" content="ar_OM"><meta property="og:type" content="website"><meta property="og:title" content="' + esc(ot) + '"><meta property="og:description" content="' + esc(fd) + '"><meta property="og:url" content="' + target + '"><meta property="og:image" content="' + OGIMG + '">', s, 1); stats['og'] += 1
            if 'twitter:card' not in s:
                s = re.sub(r'(</title>)', r'\1<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(ot) + '"><meta name="twitter:description" content="' + esc(fd) + '"><meta name="twitter:image" content="' + OGIMG + '">', s, 1); stats['tw'] += 1
            # BreadcrumbList للصفحات الداخلية التي ليس لها
            if 'BreadcrumbList' not in s:
                bc = breadcrumb(rel, i, ft)
                if bc: s = s.replace('</head>', '<script type="application/ld+json">' + json.dumps(bc, ensure_ascii=False, separators=(',', ':')) + '</script></head>', 1); stats['bc'] += 1
        # تحميل كسول: كل صورة بعد أول صورتين، لا تملك loading أصلاً
        n = [0]
        def lz(m):
            t_ = m.group(0); n[0] += 1
            if n[0] <= 2 or 'loading=' in t_ or 'fetchpriority' in t_ or not (re.search(r'\bwidth=', t_) and re.search(r'\bheight=', t_)): return t_  # بلا أبعاد صريحة يسبب تحميلُ الكسول اهتزازًا في التخطيط
            stats['lazy'] += 1
            return t_[:-1].rstrip('/').rstrip() + ' loading="lazy" decoding="async">'
        s = re.sub(r'<img\b[^>]*>', lz, s)
    if s != s0: wr(p, s); changed += 1
print('pages', len(pages), 'changed', changed, stats)

# ---- sitemap.xml: الصفحات العامة المفهرسة فقط ----
urls = []
for rel in pages:
    if rel in PRIV or rel not in info: continue
    i = info[rel]
    if i['noidx'] or i['k'] == 'home/' or i['k'] == 'free/': continue
    urls.append(url_of(rel))
body = ''.join('<url><loc>%s</loc></url>\n' % u for u in sorted(set(urls), key=lambda x: (x != SITE, x)))
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n'
if not DRY: open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
print('sitemap urls', len(set(urls)))
