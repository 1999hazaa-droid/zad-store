"""بوابة اللعبة الجديدة (الألعاب ملفات في المستودع وليست في قاعدة البيانات، فلا تمر بمركز الجودة).
تفشل إذا أُضيفت لعبة جديدة بحقول ناقصة أو معرّف مكرر/غير صالح أو عمر خارج النطاق (1–6 سنوات أو الصفوف 1–4)
أو بيانات اتصال في النص. الألعاب الحالية ذات العمر «٦–٧ سنوات» (Z-020) مسجلة في baseline ولا تُفشل الاختبار.
تشغيل: python3 maint/tests/test_game_catalog.py   (يُنشئ baseline عند الحاجة: --init)"""
import json,re,sys,os
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(D,'..','..')
cat=json.load(open(os.path.join(R,'games','catalog.json'),encoding='utf-8'))
BP=os.path.join(D,'game_catalog_baseline.json')
REQ=['id','t','s','age','lv','subj','skill','zone']
OK_AGE=re.compile(r'^(?:[١-٦]–[١-٦] سنوات|الصف (?:الأول|الثاني|الثالث|الرابع)(?:–(?:الأول|الثاني|الثالث|الرابع))?)$')
PII=re.compile(r'[\w.+-]+@[\w-]+\.\w+|(?:\+?\d[\d\s-]{7,}\d)')
def problems(g,seen):
    p=[]
    for k in REQ:
        if g.get(k) in (None,''): p.append('حقل ناقص: '+k)
    if not re.fullmatch(r'[a-z0-9_]+',str(g.get('id',''))): p.append('معرّف غير صالح')
    if g.get('id') in seen: p.append('معرّف مكرر')
    if g.get('lv') not in (1,2,3): p.append('مستوى صعوبة غير معروف')
    if not OK_AGE.match(str(g.get('age',''))): p.append('عمر/صف خارج النطاق: '+str(g.get('age')))
    if PII.search(' '.join(str(g.get(k,'')) for k in ('t','s','skill'))): p.append('بيانات اتصال في النص')
    return p
seen=set(); found={}
for g in cat:
    pr=problems(g,seen); seen.add(g['id'])
    if pr: found[g['id']]=pr
if '--init' in sys.argv:
    json.dump(sorted(found),open(BP,'w',encoding='utf-8'),ensure_ascii=False,indent=1); print('baseline',len(found)); sys.exit(0)
base=set(json.load(open(BP,encoding='utf-8')))
new={k:v for k,v in found.items() if k not in base}
print('ألعاب',len(cat),'| مشكلات قديمة مسجلة',len(found)-len(new),'| جديدة',len(new))
for k,v in new.items(): print('  ✗',k,v)
sys.exit(1 if new else 0)
