#!/usr/bin/env python3
"""مدرسهٔ علوم — جدا کردن پاسخ‌ها از دادهٔ عمومی (پاسخ‌های امن)

مخزن گیت‌هاب عمومی است؛ پس هیچ پاسخی نباید به شکل خوانا در data.js برود.
این ابزار دادهٔ کامل یک درس را دو تکه می‌کند:

  عمومی  → games/oloom5/dNN/data.js : پرسش‌ها، نشانی و گزینه‌های آزمون (بدون «کدام درست است»)
  خصوصی → .drive-export/secure/bank-dNN.json : پاسخ‌ها و جواب درست آزمون
           ← در شیت خصوصی «حکیمستان — پاسخ‌های امن» (درایو آموزگار) بارگذاری می‌شود و
             سرور (server/secure-answers/Code.gs) فقط یکی‌یکی و به دارندهٔ کد معتبر می‌دهد.

درس ۱ (DEMO) نمونهٔ باز برای داوران و بازدیدکنندگان است و دست نمی‌خورد.

  python3 tools/oloom5/secure.py split 05      # data.js همین حالا → نسخهٔ عمومی + bank-d05.json
  python3 tools/oloom5/secure.py check         # هیچ data.js امنی پاسخ خوانا نداشته باشد
  python3 tools/oloom5/secure.py sheet [--first] # همهٔ bank-dNN.json → .drive-export/secure/پاسخ‌های-امن.xlsx (برگه‌های پاسخ‌ها و آزمون؛
                                               #   برای بارگذاری تازه در شیت خصوصی؛ برگه‌های کدها/گزارش/تنظیمات فقط بار اول)
شناسه‌ها از متن پرسش ساخته می‌شوند (b- پرسش صفحهٔ کتاب، a- پرسش تب پاسخ‌ها، q- آزمون)؛
اگر ترتیب صفحه‌ها عوض شود شناسه ثابت می‌ماند؛ اگر متن پرسش عوض شود، bank را دوباره بارگذاری کنید.
"""
import hashlib, json, os, random, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
GAME = os.path.join(ROOT, 'games', 'oloom5')
BANK = os.environ.get('OLOOM_BANK', os.path.join(ROOT, '.drive-export', 'secure'))
DEMO = {1}
FA = '۰۱۲۳۴۵۶۷۸۹'


def hid(prefix, text):
    return prefix + hashlib.sha1(re.sub(r'\s+', ' ', text).strip().encode('utf-8')).hexdigest()[:8]


def page_of(text, default=''):
    m = re.match(r'\s*صفحهٔ\s*([۰-۹]+)\s*[:：]', text)
    return m.group(1) if m else default


def split(data):
    """data (کامل) → (public, bank). public['secure'] = True."""
    n = data['n']
    if n in DEMO: raise SystemExit('lesson %d is the open demo; keep it as is' % n)
    if data.get('secure'): raise SystemExit('lesson %d is already secure' % n)
    pub = json.loads(json.dumps(data, ensure_ascii=False))
    bank = {'n': n, 'title': data['title'], 'answers': [], 'quiz': []}
    seen = set()

    def uniq(i):
        # پرسش تکراری در یک درس (مثلاً همان پرسش در دو صفحه) ← شناسهٔ دوم با پسوند
        base, k = i, 2
        while i in seen: i = base[:2] + hashlib.sha1((base + '#%d' % k).encode()).hexdigest()[:8]; k += 1
        seen.add(i); return i

    def walk(b, page):
        if isinstance(b, dict):
            if b.get('t') == 'q' and 'a' in b:
                i = uniq(hid('b-', b['x']))
                bank['answers'].append({'id': i, 'kind': 'کتاب', 'page': page, 'q': b['x'], 'a': b['a']})
                b['id'] = i; del b['a']
            for k in ('x', 'after', 'blocks'):
                for c in b.get(k) or []: walk(c, page)
        elif isinstance(b, list):
            for c in b: walk(c, page)

    for s in pub.get('book') or []:
        walk(s.get('blocks') or [], s.get('page', ''))
    if not pub.get('timeline'):  # درس بدون فیلم: صفحه‌های کتاب همان scenes است
        for s in pub.get('scenes') or []:
            walk(s.get('blocks') or [], s.get('page', ''))
    ans = []
    for q, a in data['answers']:
        i = uniq(hid('a-', q))
        bank['answers'].append({'id': i, 'kind': 'پاسخ', 'page': page_of(q), 'q': q, 'a': a})
        ans.append([q, i])
    pub['answers'] = ans
    quiz = []
    for item in data['quiz']:
        q, opts = item[0], list(item[1])
        i = uniq(hid('q-', q))
        rnd = random.Random(i)
        shown = opts[:]; rnd.shuffle(shown)
        if shown[0] == opts[0] and len(shown) > 1:  # جواب درست هیچ‌وقت ثابتِ اول نباشد
            k = rnd.randrange(1, len(shown)); shown[0], shown[k] = shown[k], shown[0]
        bank['quiz'].append({'id': i, 'q': q, 'correct': opts[0], 'others': opts[1:], 'explain': item[2] if len(item) > 2 else ''})
        quiz.append([q, shown, i])
    pub['quiz'] = quiz
    pub['secure'] = True
    return pub, bank


def read_js(path):
    s = open(path, encoding='utf-8').read()
    head = s[:s.index('OLOOM.data(')]
    return head, json.loads(s[s.index('{'):s.rindex('}') + 1])


def write_js(path, head, data):
    open(path, 'w', encoding='utf-8').write(head + 'OLOOM.data(%s);\n' % json.dumps(data, ensure_ascii=False, separators=(',', ':')))


def save_bank(bank):
    os.makedirs(BANK, exist_ok=True)
    p = os.path.join(BANK, 'bank-d%02d.json' % bank['n'])
    json.dump(bank, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return p


def leaks(data):
    """فهرست جاهایی که پاسخ خوانا در دادهٔ عمومی مانده است."""
    out = []
    def walk(b, where):
        if isinstance(b, dict):
            if b.get('t') == 'q' and 'a' in b: out.append(where + ': ' + b['x'][:40])
            for k in ('x', 'after', 'blocks'):
                for c in b.get(k) or []: walk(c, where)
        elif isinstance(b, list):
            for c in b: walk(c, where)
    for s in (data.get('book') or []) + (data.get('scenes') if not data.get('timeline') else []):
        walk(s.get('blocks') or [], 'page ' + str(s.get('page')))
    for a in data.get('answers') or []:
        if len(a) < 2 or not re.match(r'^a-[0-9a-f]{8}$', str(a[1])): out.append('answers: ' + a[0][:40])
    for q in data.get('quiz') or []:
        if len(q) != 3 or not re.match(r'^q-[0-9a-f]{8}$', str(q[2])): out.append('quiz: ' + q[0][:40])
    return out


def sheet(path=None, first=False):
    """فایل xlsx برای شیت خصوصی. first=True: همراه برگه‌های راهنما، کدها (آموزگار و داوران با کد تازه)، گزارش و تنظیمات."""
    import datetime, secrets
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.worksheet.datavalidation import DataValidation
    wb = Workbook(); wb.remove(wb.active)
    head = Font(bold=True, color='FFFFFF'); fill = PatternFill('solid', fgColor='2B59C3')
    wrap = Alignment(wrap_text=True, vertical='top', horizontal='right')

    def tab(name, cols, widths, rows):
        ws = wb.create_sheet(name); ws.sheet_view.rightToLeft = True
        ws.append(cols)
        for c in ws[1]: c.font = head; c.fill = fill; c.alignment = Alignment(horizontal='center')
        for r in rows: ws.append(r)
        for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
        for row in ws.iter_rows(min_row=2):
            for c in row: c.alignment = wrap
        ws.freeze_panes = 'A2'
        return ws
    banks = [json.load(open(os.path.join(BANK, f), encoding='utf-8')) for f in sorted(os.listdir(BANK)) if re.match(r'bank-d\d\d\.json$', f)]
    if first:
        guide = [
            ['این شیت خصوصی است. با هیچ‌کس هم‌رسانی نشود؛ سایت فقط از راه سرور «پاسخ‌های امن» یک پاسخ را به دارندهٔ کد معتبر می‌دهد.'],
            ['۱) برگهٔ «کدها»: نام هر دانش‌آموز را در ستون «نام» بنویسید و نقش را «دانش‌آموز» بگذارید؛ از منوی 🔑 حکیمستان ← «ساخت کد برای ردیف‌های بی‌کد» بزنید.'],
            ['۲) کد هر دانش‌آموز را جدا و خصوصی به خودش (یا خانواده‌اش) بدهید. اگر کدی لو رفت: همان خانهٔ کد را پاک کنید و دوباره «ساخت کد» بزنید (کد قبلی باطل می‌شود).'],
            ['۳) برای قطع دسترسی کسی: ستون «فعال» را خالی (FALSE) کنید. کد داوران با ستون «انقضا» خودکار باطل می‌شود.'],
            ['۴) برگهٔ «گزارش»: هر پاسخ دیده‌شده، هر جواب آزمون و جواب نوشتهٔ خود دانش‌آموز این‌جا ثبت می‌شود.'],
            ['۵) برگهٔ «تنظیمات»: سقف پاسخ در ساعت و … . بعد از هر تغییر در شیت، منوی 🔑 حکیمستان ← «اعمال فوری تغییرها» را بزنید (وگرنه حداکثر ۵ دقیقه / پاسخ‌ها ۶ ساعت بعد اعمال می‌شود).'],
            ['۶) برگه‌های «پاسخ‌ها» و «آزمون» را دستی ویرایش نکنید مگر برای اصلاح متن؛ ستون «شناسه» را هرگز تغییر ندهید.'],
            ['۷) درس ۱ (زنگ علوم) نمونهٔ باز است و برای داوران و بازدیدکنندگان بدون کد کار می‌کند.'],
        ]
        ws = tab('راهنما', ['راهنمای آموزگار — حکیمستان · پاسخ‌های امن مدرسهٔ علوم'], [140], guide)
        def code(n): return '-'.join(''.join(secrets.choice('ABCDEFGHJKMNPQRSTUVWXYZ23456789') for _ in range(4)) for _ in range(n // 4))
        exp = datetime.datetime(2027, 6, 30)
        ws = tab('کدها', ['نام', 'کد', 'نقش', 'فعال', 'انقضا', 'یادداشت'], [28, 20, 14, 8, 14, 40], [
            ['آموزگار — مهدی شریفیان', code(12), 'آموزگار', True, None, 'کلید کامل هر درس را می‌بیند و چاپ می‌کند؛ بدون سقف'],
            ['داوران جشنواره', code(12), 'داور', True, exp, 'پس از جشنواره «فعال» را FALSE کنید یا تاریخ انقضا را عوض کنید'],
        ] + [[None, None, 'دانش‌آموز', None, None, None] for _ in range(40)])
        dv = DataValidation(type='list', formula1='"دانش‌آموز,آموزگار,داور"', allow_blank=True); ws.add_data_validation(dv); dv.add('C2:C400')
        for r in range(2, 5): ws.cell(r, 5).number_format = 'yyyy-mm-dd'
    tab('پاسخ‌ها', ['درس', 'شناسه', 'نوع', 'صفحه', 'پرسش', 'پاسخ'], [6, 12, 8, 7, 60, 70],
        [['%02d' % b['n'], a['id'], a['kind'], a['page'], a['q'], a['a']] for b in banks for a in b['answers']])
    tab('آزمون', ['درس', 'شناسه', 'پرسش', 'جواب درست', 'گزینه‌های دیگر', 'توضیح'], [6, 12, 60, 34, 60, 30],
        [['%02d' % b['n'], q['id'], q['q'], q['correct'], ' | '.join(q['others']), q['explain']] for b in banks for q in b['quiz']])
    if first:
        tab('گزارش', ['زمان', 'نام', 'نقش', 'کار', 'درس', 'شناسه', 'متن', 'نتیجه'], [18, 22, 10, 12, 8, 12, 50, 10], [])
        tab('تنظیمات', ['کلید', 'مقدار', 'توضیح'], [26, 10, 70], [
            ['answers_per_hour', 40, 'بیشترین تعداد پاسخِ کتاب برای هر دانش‌آموز در یک ساعت'],
            ['quiz_per_hour', 150, 'بیشترین تعداد بررسی گزینهٔ آزمون برای هر دانش‌آموز در یک ساعت'],
            ['judge_per_hour', 120, 'سقف ساعتی برای کد داوران'],
            ['min_attempt', 2, 'دانش‌آموز پیش از دیدن پاسخ دست‌کم چند حرف باید بنویسد'],
            ['failed_logins_per_minute', 30, 'بعد از این تعداد کد نادرست در یک دقیقه، ورود موقتاً بسته می‌شود (ضد حدس زدن کد)'],
            ['log', 1, '۱ = ثبت گزارش، ۰ = بدون گزارش'],
        ])
    for n in ('پاسخ‌ها', 'آزمون'):
        for c in wb[n]['A'][1:]: c.number_format = '@'
    path = path or os.path.join(BANK, 'hakim-secure-answers%s.xlsx' % ('' if first else '-update'))
    wb.save(path)
    return path, sum(len(b['answers']) for b in banks), sum(len(b['quiz']) for b in banks)


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'split':
        for a in sys.argv[2:]:
            n = int(a); path = os.path.join(GAME, 'd%02d' % n, 'data.js')
            head, data = read_js(path)
            pub, bank = split(data)
            assert not leaks(pub), leaks(pub)
            p = save_bank(bank); write_js(path, head, pub)
            print('d%02d: %d answers, %d quiz → %s' % (n, len(bank['answers']), len(bank['quiz']), os.path.relpath(p, ROOT)))
    elif cmd == 'check':
        bad = 0
        for n in range(1, 13):
            path = os.path.join(GAME, 'd%02d' % n, 'data.js')
            if not os.path.exists(path) or n in DEMO: continue
            head, data = read_js(path)
            if not data.get('secure'): print('d%02d: not secure' % n); bad += 1; continue
            for l in leaks(data): print('d%02d leak: %s' % (n, l)); bad += 1
        print('secure check: %s' % ('OK' if not bad else '%d problems' % bad))
        sys.exit(1 if bad else 0)
    elif cmd == 'sheet':
        p, a, q = sheet(first='--first' in sys.argv)
        print('%s: %d answers, %d quiz' % (os.path.relpath(p, ROOT), a, q))
