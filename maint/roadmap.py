#!/usr/bin/env python3
"""يولّد maint/ROADMAP.md من maint/roadmap.json. تعديل الخطة يكون في JSON فقط."""
import json,os
H=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(H+'/roadmap.json',encoding='utf-8'))
P={'عاجلة':'1','قريبة':'2','مستقبلية':'3'}
out=['# خارطة طريق زاد التعليمية','',f"آخر تحديث: {d['updated']} · مبنية على الأدلة المسجّلة في المشروع فقط (`issues.json` وتقارير الفحص وفحص أمان Supabase). لا أرقام استخدام افتراضية.",'']
out+=['## حالة المنصة (مُثبتة بالأدلة)','']+['- '+x for x in d['state']]+['']
for ph in d['phases']:
    out+=[f"## {ph['name']} — {ph['window']}",'',ph['intro'],'']
    for p in ph['projects']:
        out+=[f"### {p['id']} — {p['name']}",f"- **الحالة:** {p['status']} · **الأولوية:** {p['pri']} · **الموعد المستهدف:** {p['target']} · **المسؤول:** {p['owner']}",
        f"- **المشكلة:** {p['problem']}",f"- **الفائدة المتوقعة:** {p['benefit']}",f"- **المتأثر:** {p['affects']}",f"- **المتطلبات:** {p['needs']}",f"- **المخاطر:** {p['risks']}",f"- **التحقق من النجاح:** {p['verify']}",f"- **المرجع:** {p['ref']}",f"- **نتائج الاختبار / ملاحظات التنفيذ:** {p['notes']}",'']
out+=['## ما لن نفعله الآن (منعًا للتطوير غير الضروري)','']+['- '+x for x in d['not']]+['','## مشاريع تحتاج خدمات أو موارد خارجية','']+['- '+x for x in d['external']]+['','## طريقة التحديث','','عدّل `maint/roadmap.json` (الحالة، النتائج، الملاحظات) ثم شغّل `python3 maint/roadmap.py`. أي مشروع يُغلق يُسجَّل فيه دليل التحقق وتاريخه، وتُحدَّث البنود المرتبطة في `issues.json`.','']
open(H+'/ROADMAP.md','w',encoding='utf-8').write('\n'.join(out))
n=sum(len(p['projects']) for p in d['phases']);print('ok:',n,'مشروعًا')
