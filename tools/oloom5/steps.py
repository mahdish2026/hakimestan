#!/usr/bin/env python3
"""«پله‌پله تا پاسخ» — ساخت فایل عمومی پرسش‌ها و ردیف‌های شیت خصوصی.

منبع خصوصی (هرگز در گیت نیست):  .drive-export/steps/dNN.json
  { lesson, title, items:[{p, k, sec, n, q, ref:[b-…], h1, h2, s, f}] }
    p   صفحهٔ کتاب (مثل «۳۶» یا «۳۶ و ۳۷»)      k   نوع بخش: hakim|matn|kav|goft|fekr|faal|jam|azm|kar|moq|shegeft
    sec نام بخش (مثل «گفت‌وگو»)                    n   شمارهٔ پرسش در همان بخش
    q   متن پرسش کتاب                               ref شناسه‌های پرسش کتاب (b-…) در data.js که همین پرسش را دارند
    h1  راهنمایی ۱ · h2 راهنمایی ۲ · s پاسخ کوتاه · f پاسخ کامل   ← فقط در شیت خصوصی

خروجی‌ها:
  games/oloom5/dNN/steps.js          عمومی: فقط نشانی و متن پرسش و شناسه (بدون هیچ راهنمایی و پاسخی)
  .drive-export/steps/dNN-rows.json  خصوصی: ردیف‌های برگهٔ «پله‌ها» در شیت آموزگار

  python3 tools/oloom5/steps.py build 05      ساخت و بررسی
  python3 tools/oloom5/steps.py check 05      فقط بررسی نشت (برای آزمون‌ها)
"""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PRIV = ROOT / '.drive-export' / 'steps'
KINDS = {'hakim', 'matn', 'kav', 'goft', 'fekr', 'faal', 'jam', 'azm', 'kar', 'moq', 'shegeft'}
SECRET = ('h1', 'h2', 's', 'f')
HEAD = ['درس', 'شناسه', 'صفحه', 'بخش', 'شماره', 'پرسش', 'راهنمایی ۱', 'راهنمایی ۲', 'پاسخ کوتاه', 'پاسخ کامل']


def sid(nn, q):
    return 's-' + hashlib.sha1((nn + '|' + q.strip()).encode('utf-8')).hexdigest()[:8]


def load_data(nn):
    s = (ROOT / 'games' / 'oloom5' / ('d' + nn) / 'data.js').read_text(encoding='utf-8')
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def book_ids(D):
    out = set()

    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get('id'), str) and re.fullmatch(r'b-[0-9a-f]{8}', o['id']):
                out.add(o['id'])
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(D.get('book') or D.get('scenes') or [])
    return out


def build(nn, write=True):
    src = json.loads((PRIV / ('d' + nn + '.json')).read_text(encoding='utf-8'))
    D = load_data(nn)
    known = book_ids(D)
    pub, rows, seen, errs = [], [HEAD], set(), []
    for i, it in enumerate(src['items'], 1):
        for k in ('p', 'k', 'sec', 'n', 'q') + SECRET:
            if not str(it.get(k, '')).strip():
                errs.append('پرسش %d: «%s» خالی است' % (i, k))
        if it.get('k') not in KINDS:
            errs.append('پرسش %d: نوع بخش ناشناخته %r' % (i, it.get('k')))
        for r in it.get('ref', []):
            if r not in known:
                errs.append('پرسش %d: شناسهٔ کتاب %s در data.js نیست' % (i, r))
        x = sid(nn, it['q'])
        if x in seen:
            errs.append('پرسش %d تکراری است' % i)
        seen.add(x)
        pub.append({'id': x, 'p': it['p'], 'k': it['k'], 'sec': it['sec'], 'n': it['n'], 'q': it['q'], 'ref': it.get('ref', [])})
        rows.append([nn, x, it['p'], it['sec'], it['n'], it['q'], it['h1'], it['h2'], it['s'], it['f']])
    missing = sorted(known - {r for it in src['items'] for r in it.get('ref', [])})
    if missing:
        errs.append('این پرسش‌های کتاب در data.js پلهٔ پاسخ ندارند: ' + ', '.join(missing))
    if errs:
        sys.exit('✗ ' + '\n✗ '.join(errs))
    js = ('/* «پله‌پله تا پاسخ» — درس %s علوم پنجم «%s»: نشانی و متن همهٔ پرسش‌های کتاب.\n'
          '   ساخته‌شده با tools/oloom5/steps.py — دستی ویرایش نکنید.\n'
          '   هیچ راهنمایی و پاسخی این‌جا نیست؛ هر پله فقط از سرور «پاسخ‌های امن» (شیت خصوصی آموزگار)،\n'
          '   با کد شخصی و پس از نوشتن فکر خود دانش‌آموز، یکی‌یکی می‌آید. */\n'
          'OLOOM.steps(%s);\n') % (str(int(nn)).translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')), src['title'], json.dumps(pub, ensure_ascii=False, separators=(',', ':')))
    out = ROOT / 'games' / 'oloom5' / ('d' + nn) / 'steps.js'
    if write:
        out.write_text(js, encoding='utf-8')
        (PRIV / ('d' + nn + '-rows.json')).write_text(json.dumps(rows, ensure_ascii=False, indent=0), encoding='utf-8')
    leak(nn, src)
    print('✓ درس %s: %d پرسش، %d پرسش کتاب پوشش داده شد → %s' % (nn, len(pub), len(known), out.relative_to(ROOT)))
    return pub, rows


def leak(nn, src=None):
    """هیچ راهنمایی یا پاسخی نباید در فایل‌های عمومی درس پیدا شود."""
    src = src or json.loads((PRIV / ('d' + nn + '.json')).read_text(encoding='utf-8'))
    norm = lambda s: re.sub(r'[\s\u200c]+', ' ', s).strip()
    pubtxt = ''
    for f in (ROOT / 'games' / 'oloom5' / ('d' + nn)).glob('*.js'):
        pubtxt += norm(f.read_text(encoding='utf-8'))
    pubtxt += norm((ROOT / 'games' / ('oloom5-d' + nn + '.html')).read_text(encoding='utf-8'))
    bad = []
    for it in src['items']:
        for k in SECRET:
            v = norm(it[k])
            if len(v) >= 24 and v in pubtxt:
                bad.append('%s/%s: %s…' % (it['p'], k, v[:30]))
    if bad:
        sys.exit('✗ نشت پاسخ در فایل عمومی:\n' + '\n'.join(bad))


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('build', 'check'):
        sys.exit(__doc__)
    nn = '%02d' % int(sys.argv[2])
    if sys.argv[1] == 'build':
        build(nn)
    else:
        leak(nn)
        print('✓ نشتی نیست')
