#!/usr/bin/env python3
"""tools/math-film/restage.py — صحنه‌های data.js یک فیلم را از <id>.json تازه می‌کند، بی آن‌که صدا دوباره ساخته شود.

برای وقتی که فقط تصویر و پویانمایی عوض شده (مثلاً «an» و «art» برای صحنه‌های پویانمایی‌دار، anim.js):
  python3 tools/math-film/restage.py zarbashari
خط زمانی (timeline) و صداهای a/sNN.mp3 همان قبلی می‌مانند؛ پس جمله‌ها و مکث‌های هر صحنه باید
دقیقاً همان قبلی باشند — اگر نباشند، کار متوقف می‌شود (آن وقت باید build.py build را با صدای تازه اجرا کرد).
صفحهٔ games/math-film-<id>.html هم دوباره ساخته می‌شود (برای اسکریپت‌های anim-kit.js و anim.js).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import build as B


def spoken(sc):
    return [('p', b['pause']) if 'pause' in b else ('s', b['s']) for b in sc['beats'] if 'pause' in b or 's' in b]


def restage(fid):
    L = B.load(fid)
    f = os.path.join(ROOT, 'games', 'math-film', fid, 'data.js')
    js = open(f, encoding='utf-8').read()
    head, i = js[:js.index('MATHFILM.data(') + 14], js.index('MATHFILM.data(') + 14
    D = json.loads(js[i:js.rindex(');')])
    old = {s['id']: s for s in D['scenes']}
    assert [s['id'] for s in L['scenes']] == [s['id'] for s in D['scenes']], 'scene list changed — rebuild audio with build.py build'
    for sc in L['scenes']:
        if spoken(sc) != spoken(old[sc['id']]):
            raise SystemExit('%s: narration or pauses changed — the old audio no longer matches; run build.py build' % sc['id'])
    if L.get('anim'):
        for sc in L['scenes']:
            if sc.get('art') and not os.path.exists(os.path.join(ROOT, 'games', 'math-film', fid, 'img', sc['art'] + '.jpg')):
                print('  ! missing art %s.jpg (%s)' % (sc['art'], sc['id']))
    data = {k: L[k] for k in ('id', 'gameId', 'title', 'chapter', 'pages', 'summary')}
    for k in ('cardTitle', 'subject', 'anim'):
        if L.get(k): data[k] = L[k]
    data['scenes'] = [dict(s) for s in L['scenes']]
    data['timeline'] = D['timeline']
    open(f, 'w', encoding='utf-8').write(head + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n')
    print('  data.js restaged (%d scenes, audio timeline kept)' % len(L['scenes']))
    B.page(fid)


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    restage(sys.argv[1])
