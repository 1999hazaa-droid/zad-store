#!/usr/bin/env python3
"""حصر صفحات الألعاب وتصنيفها حسب النوع → maint/GAMES_INVENTORY.md
يقرأ games/registry.json (كل ألعاب تطبيق الألعاب) وقائمة الصفحات المستقلة. لا يغيّر شيئًا في الموقع."""
import json, os, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
reg = json.load(open(os.path.join(R, 'games/registry.json'), encoding='utf-8'))['games']
TYPES = [
    ('write', 'الكتابة والإملاء', ('كتابة', 'إملاء', 'الكتابة')),
    ('read', 'القراءة والقصص', ('قصص', 'القصص', 'قراءة الجمل')),
    ('let', 'الحروف والكلمات', ('حروف', 'الحروف', 'كلمات', 'اللغة العربية', 'العربية')),
    ('num', 'الأرقام والحساب', ('رياضيات', 'الرياضيات', 'أعداد', 'الأعداد', 'الوقت', 'قياس', 'القياس', 'هندسة', 'الهندسة')),
    ('mem', 'الذاكرة والتركيز', ('ذاكرة', 'الذاكرة', 'الانتباه', 'أين المختلف', 'أين الصورة', 'أين اختبأ', 'المطابقة')),
    ('thk', 'التفكير والألغاز', ('تفكير', 'التفكير', 'ألغاز', 'متاهات', 'المتاهات', 'الأشكال', 'الأنماط', 'الترتيب', 'تركيب')),
    ('sci', 'العلوم والاستكشاف', ('علوم', 'العلوم', 'طبيعة', 'الطبيعة', 'حيوان', 'الحيوانات', 'طقس', 'الطقس', 'بيئة', 'البيئة', 'جسم', 'جسمي', 'ضوء', 'الفواكه', 'فواكه', 'نقل', 'المهن', 'الملابس', 'المنزل', 'أشياء', 'الأشياء')),
    ('life', 'مهارات الحياة والإبداع', ('مهارات', 'الحياة', 'رسم', 'الرسم', 'ألوان', 'الألوان', 'إبداع', 'الإبداع', 'فقاعات', 'البالونات', 'الكبير', 'الاستعداد')),
]
PATH2T = {'let': 'let', 'num': 'num', 'mem': 'mem', 'thk': 'thk'}
def kind(g):
    s = g.get('section') or ''
    for k, _, kws in TYPES:
        if any(w in s for w in kws): return k
    return PATH2T.get(g.get('path') or '', 'life')
by = collections.defaultdict(list)
for g in reg.values(): by[kind(g)].append(g)
STANDALONE = [
    ('games/', 'تطبيق الألعاب: البداية، الرئيسية لكل عمر وصف، الأقسام، المسارات، الألعاب، المستويات، النتائج، إنجازاتي، ملفي، المزيد', 'games/zui.css + css/zad-frame.css'),
    ('games/characters.html', 'دليل الشخصيات (صفحة معلومات داخل الألعاب)', 'games/zui.css + css/zad-frame.css'),
    ('games/identity.html', 'صفحة الهوية البصرية (مرجع داخلي)', 'تُركت كما هي: صفحة مرجع وليست لعبة'),
    ('games/status.html', 'حالة الألعاب (صفحة فنية)', 'تُركت كما هي: صفحة فنية للمشرف'),
    ('learn/', 'تعلّم والعب مع زوزو (الحروف والمناطق)', 'css/zad-frame.css'),
    ('adventures/', 'المغامرات التعليمية', 'css/zad-frame.css'),
    ('paths/', 'المسارات التعليمية', 'css/zad-frame.css'),
    ('my/', 'ألعابي', 'css/zad-frame.css'),
    ('free/', 'الألعاب المجانية (تحويل إلى games/#start)', 'لا تحتاج تعديلًا'),
    ('bank/play/', 'بنك الأنشطة: ابدأ اللعب', 'css/zad-frame.css'),
    ('dict/play/', 'المعجم المصوّر: ابدأ اللعب', 'css/zad-frame.css'),
    ('projects/play/', 'المشاريع والتحديات: ابدأ اللعب', 'css/zad-frame.css'),
    ('songs/play/', 'الأناشيد: ابدأ اللعب', 'css/zad-frame.css'),
    ('videos/play/', 'الفيديوهات: ابدأ اللعب', 'css/zad-frame.css'),
    ('quizzes/play/', 'المسابقات: حل الاختبار', 'css/zad-frame.css'),
    ('quizzes/quiz/', 'المسابقات: الاختبار', 'css/zad-frame.css'),
    ('ready/check/', 'اختبار المهارات الأولية', 'css/zad-frame.css'),
]
out = ['# حصر صفحات الألعاب في زاد التعليمية', '', 'يُولَّد بـ `python3 maint/games_inventory.py`. المصدر: `games/registry.json`.', '',
       '## الصفحات', '', '| الصفحة | ما فيها | الإطار المشترك |', '|---|---|---|']
out += [f'| `{p}` | {d} | {f} |' for p, d, f in STANDALONE]
tot = sum(len(v) for v in by.values()); legacy = sum(1 for g in reg.values() if g.get('status') == 'legacy')
out += ['', f'## ألعاب تطبيق الألعاب حسب النوع ({tot} لعبة، منها {legacy} قديمة غير معروضة للأطفال)', '',
        'كل الألعاب تعمل داخل شاشة لعب واحدة مشتركة (الشريط العلوي، سطر زوزو، منطقة اللعب، المستويات، النتائج)، فالإطار الخارجي يُطبَّق عليها كلها من ملف واحد، ومنطقة اللعب تبقى خاصة بكل لعبة.', '',
        '| النوع | العدد | أمثلة |', '|---|---|---|']
for k, name, _ in TYPES:
    L = [g for g in by.get(k, []) if g.get('status') != 'legacy']
    out.append(f'| {name} | {len(L)} | {"، ".join(g["title"] for g in L[:5])} |')
out += ['', '## القائمة الكاملة', '']
for k, name, _ in TYPES:
    out.append(f'### {name}'); out.append('')
    for g in sorted(by.get(k, []), key=lambda g: g['id']):
        st = ' (قديمة، غير معروضة)' if g.get('status') == 'legacy' else ''
        out.append(f'- `{g["id"]}` {g["title"]} — {g.get("section") or "—"}{st}')
    out.append('')
open(os.path.join(R, 'maint/GAMES_INVENTORY.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('\n'.join(out[:40]))
