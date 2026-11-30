# -*- coding: utf-8 -*-
"""يبني i18n/inventory.json من نتيجة الفحص الآلي (scan.json): لكل صفحة عدد النصوص الظاهرة وما بقي منها بالعربية."""
import json, sys, datetime, os
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
scan = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/q/scan.json'))
dic = json.load(open(os.path.join(root, 'i18n/en.json')))
labels = {}
try:
    for p in json.load(open(os.path.join(root, 'manage/site-assets.json')))['pages']:
        labels[p['p']] = p.get('t') or p.get('title') or ''
except Exception: pass
pages = {}
for p, r in scan.items():
    if 'err' in r: continue
    ar = sorted(set(r.get('ar', [])))
    pages[p] = {'tot': r.get('tot', 0), 'ar': [s for s in ar if s not in dic or not dic[s]]}
out = {'v': 1, 'built': datetime.date.today().isoformat(), 'labels': {k: v for k, v in labels.items() if k in pages and v}, 'pages': pages}
json.dump(out, open(os.path.join(root, 'i18n/inventory.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
tot = sum(p['tot'] for p in pages.values()); miss = sum(len(p['ar']) for p in pages.values())
print(len(pages), 'pages; visible strings', tot, '; still Arabic', miss, '; %.1f%%' % (100 * (tot - miss) / max(tot, 1)))
