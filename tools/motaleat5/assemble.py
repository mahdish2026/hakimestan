#!/usr/bin/env python3
"""سرهم کردن برنامهٔ مطالعات: tools/motaleat5/src/l*.js ← games/motaleat5/d10/lesson.js و کپی صدا/تصویر/داده از tools/motaleat5/out"""
import os, shutil, glob
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
dst = os.path.join(ROOT, 'games', 'motaleat5'); out = os.path.join(HERE, 'out')
for sub in ('audio', 'd10'):
    for f in glob.glob(os.path.join(out, sub, '**', '*'), recursive=True):
        if os.path.isfile(f):
            t = os.path.join(dst, os.path.relpath(f, out)); os.makedirs(os.path.dirname(t), exist_ok=True); shutil.copyfile(f, t)
js = ''.join(open(p, encoding='utf-8').read() for p in sorted(glob.glob(os.path.join(HERE, 'src', 'l*.js'))))
open(os.path.join(dst, 'd10', 'lesson.js'), 'w', encoding='utf-8').write(js)
print('ok', len(js))
