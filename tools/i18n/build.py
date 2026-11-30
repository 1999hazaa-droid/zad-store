# -*- coding: utf-8 -*-
"""يدمج أجزاء القاموس (p*.py) في i18n/en.json — ترتيب ثابت وفحص التكرار."""
import glob, importlib.util, json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
out = {}; dup = []
for f in sorted(glob.glob(os.path.join(here, 'p*.py'))):
    spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    for k, v in m.D.items():
        k = ' '.join(k.split())
        if k in out and out[k] != v: dup.append((k, out[k], v))
        out[k] = v
json.dump(out, open(os.path.join(root, 'i18n', 'en.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
print(len(out), 'entries;', len(dup), 'conflicts')
for d in dup[:10]: print(' CONFLICT', d)
