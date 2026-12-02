#!/usr/bin/env python3
"""يولّد maint/ISSUES.md من maint/issues.json مرتبًا حسب الأولوية. عدّل JSON فقط ثم شغّل هذا الملف."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
I = json.load(open(os.path.join(D, 'issues.json'), encoding='utf-8'))
PRI = {1: 'أمان أو فقدان بيانات', 2: 'تعطل صفحات أو وظائف أساسية', 3: 'أخطاء المحتوى والروابط', 4: 'التصميم وسهولة الاستخدام', 5: 'تحسينات اختيارية وملاحظات'}
op = [i for i in I if not i['status'].startswith('مُصلحة')]
L = ['# سجل المشكلات والتحسينات', '', f'مفتوحة/للمراجعة: {len(op)} · مُصلحة: {len(I) - len(op)}', '']
for title, xs in (('المفتوحة', op), ('المُصلحة', [i for i in I if i['status'].startswith('مُصلحة')])):
    L.append(f'# {title}')
    for k in range(1, 6):
        ys = [i for i in xs if i['pri'] == k]
        if not ys: continue
        L += ['', f'## أولوية {k}: {PRI[k]}']
        for i in ys:
            L += ['', f'### {i["id"]} — {i["title"]}', f'- الصفحة/الميزة: {i["page"]}', f'- الحالة: {i["status"]}' + (f' (`{i["fix"]}`)' if i['fix'] else ''),
                  f'- السبب: {i["cause"] or "غير محدد"}', f'- الإجراء: {i["action"]}', f'- نتيجة الاختبار بعد الإصلاح: {i["test"] or "—"}']
    L.append('')
open(os.path.join(D, 'ISSUES.md'), 'w', encoding='utf-8').write('\n'.join(L))
print(f'ok: {len(I)} مشكلة، مفتوحة {len(op)}')
