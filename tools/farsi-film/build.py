#!/usr/bin/env python3
"""فیلم‌های حل تمرین فارسی پنجم (games/farsi-film-<id>.html) — سازندهٔ برش‌های کتاب، صدا، زمان‌بندی و صفحه.

  python3 tools/farsi-film/build.py crops d01   # برش پرسش‌های کتاب → games/farsi-film/d01/img/qNN.jpg
  python3 tools/farsi-film/build.py prep   d01   # دسته‌های گفتار برای TTS → WORK/d01/batches.json و b<i>.txt
  python3 tools/farsi-film/build.py split  d01   # WORK/d01/raw/b<i>.wav → یک wav برای هر جمله (items/)
  python3 tools/farsi-film/build.py build  d01   # صدای هر صحنه (a/sNN.mp3) + data.js + صفحهٔ games/farsi-film-d01.html
  python3 tools/farsi-film/build.py page   d01   # فقط صفحه

منبع هر فیلم: tools/farsi-film/<id>.json — عمومی است (صاحب پروژه خواسته که حل گام‌به‌گام فیلم‌ها در سایت باز باشد).
هر صحنه = یک بند یا یک پرسش کتاب؛ beats جمله‌های گوینده‌اند و هر جمله کارهای تخته را همراه دارد:
  b: سطر تخته، a: سطر جواب (پررنگ)، f: تغییر شکل، v: "s" (رفتن از کارت پرسش به تخته)، clr: پاک کردن تخته؛
  {"pause": "..."}: فیلم واقعاً می‌ایستد تا بچه فکر کند و «ادامه» را بزند.
گوینده: صدای مصنوعی مرد فارسی (fa-IR) — همان گویندهٔ حکیم؛ هر جمله یک قطعه، پس زمان‌بندی دقیق است.
صدا یک بار ساخته می‌شود (هر بار ساختن دوباره، تاریخچهٔ گیت را سنگین می‌کند): mp3 تک‌کاناله 32k.
WORK پیش‌فرض: .drive-export/farsi-film (در گیت نیست).
"""
import importlib.util, json, os, re, subprocess, sys
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
GAME = os.path.join(ROOT, 'games', 'farsi-film')
WORK = os.environ.get('FARSIFILM_WORK', os.path.join(ROOT, '.drive-export', 'farsi-film'))
FF = os.environ.get('FFMPEG') or imageio_ffmpeg.get_ffmpeg_exe()
os.environ['FFMPEG'] = FF
LEAD, TAIL, GAP, PGAP, SR, KBPS = 0.5, 1.2, 0.45, 0.9, 24000, '32k'
BATCH = int(os.environ.get('BATCH', 1250))
BOOK = os.path.join(ROOT, 'books', 'farsi-5.pdf')
PAGE_OFFSET = -1          # شمارهٔ صفحهٔ کتاب فارسی + PAGE_OFFSET = شمارهٔ صفحه در PDF (از صفر)

# برش پرسش‌ها از صفحه‌های کتاب: (صفحه، x0, y0, x1, y1) به پیکسل تصویر ۱۱۰dpi (پهنای صفحه ۸۸۸)
# مختصات با .drive-export/farsi-film/grid.py (شبکهٔ مختصات) و تصویرهای برش‌شده بررسی شده است.
CROPS = {
    'd01': {
        # ستایش (ص ۸): شعر مولانا (پنج بیت)
        'q01': (8, 132, 288, 478, 782),
        # متن درس، ص ۱۰ تا ۱۳
        'q02': (10, 100, 281, 744, 483),    # بند ۱ (چهار سطر)
        'q03': (10, 100, 483, 744, 590),    # بند ۲ (آغاز)
        'q04': (11, 143, 212, 786, 412),    # بند ۳
        'q05': (11, 143, 407, 786, 555),    # بند ۴
        'q06': (11, 143, 553, 796, 751),    # بند ۵
        'q07': (12, 100, 125, 748, 284),    # بند ۶
        'q08': (12, 100, 281, 742, 482),    # بند ۷
        # نوشتهٔ «آفریده‌های ساکت خدا» (ص ۱۲ و ۱۳)
        'q09': (12, 100, 476, 742, 576),    # آغاز نوشته
        'q10': (12, 100, 574, 742, 922),    # ادامهٔ نوشته در ص ۱۲
        'q11': (13, 143, 126, 786, 345),    # ادامهٔ نوشته در ص ۱۳
        'q12': (13, 143, 345, 786, 552),    # پایان نوشته و منبع
        # تمرین‌ها: درست و نادرست (ص ۱۳)
        'q13': (13, 130, 628, 760, 806),
        # درک مطلب (ص ۱۴)
        'q14': (14, 190, 182, 782, 308),
        'q15': (14, 110, 320, 782, 436),
        # واژه‌آموزی (ص ۱۴)
        'q16': (14, 100, 496, 790, 680),
        'q17': (14, 110, 688, 782, 820),
        'q18': (14, 110, 830, 782, 1040),
        # تصویرخوانی و صندلی صمیمیت (ص ۱۵)
        'q19': (15, 166, 168, 714, 850),    # تصویر
        'q20': (15, 146, 888, 782, 1032),   # گام‌های چهارگانه
        # بخوان و حفظ کن: شعر (ص ۱۶ و ۱۷)
        'q21': (16, 158, 516, 762, 852),    # عنوان شعر و بیت‌های ۱ تا ۳
        'q22': (16, 176, 853, 746, 1006),   # بیت‌های ۴ تا ۶
        'q23': (17, 196, 176, 758, 462),    # بیت‌های ۷ تا ۱۰ و نام شاعر
        # خوانش و فهم (ص ۱۷)
        'q24': (17, 170, 536, 758, 628),
        'q25': (17, 296, 628, 758, 678),
    }
}

_spec = importlib.util.spec_from_file_location('vsplit', os.path.join(ROOT, 'tools', 'voice-split.py'))
vsplit = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(vsplit)


def run(args, check=True):
    r = subprocess.run([FF, '-hide_banner', '-nostdin', '-y', '-loglevel', 'error'] + args, capture_output=True, text=True)
    if check and r.returncode: raise SystemExit(r.stderr[-1500:])
    return r


def duration(path):
    r = subprocess.run([FF, '-hide_banner', '-i', path, '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, m, s = re.findall(r'time=(\d+):(\d+):([\d.]+)', r)[-1]
    return int(h) * 3600 + int(m) * 60 + float(s)


def load(fid):
    return json.load(open(os.path.join(HERE, fid + '.json'), encoding='utf-8'))


def fa(s): return str(s).translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹'))


def speak(t):
    """جمله برای خواندن: نقطهٔ پایانیِ روشن تا مکثِ میانِ جمله‌ها را بسازد."""
    t = t.strip().replace(' / ', '، ')
    m = re.match(r'^(.*?)([»"]*)$', t, re.S)
    body, close = m.group(1), m.group(2)
    if body.endswith(':'): body = body[:-1]
    if body and body[-1] not in '.?!؟…': body += '.'
    return body + close


def items_of(L):
    out = []
    if L.get('bism'):
        out.append(('bism-00', L['bism']['text']))
    for sc in L['scenes']:
        k = 0
        for b in sc['beats']:
            if 's' in b: out.append(('%s-%02d' % (sc['id'], k), speak(b['s']))); k += 1
    return out


def crops(fid):
    import fitz
    d = fitz.open(BOOK); out = os.path.join(GAME, fid, 'img'); os.makedirs(out, exist_ok=True)
    k = 72 / 110
    for name, spec in CROPS[fid].items():
        p, x0, y0, x1, y1 = spec[:5]
        pg = d[p + PAGE_OFFSET]
        pix = pg.get_pixmap(dpi=150, clip=fitz.Rect(x0 * k, y0 * k, x1 * k, y1 * k))
        # ششمین عضو (اختیاری): مستطیل‌هایی که با رنگ زمینهٔ صفحه پوشانده می‌شوند (تکهٔ پرسش دیگر در برش)
        for mx0, my0, mx1, my1 in (spec[5] if len(spec) > 5 else []):
            s = 150 / 110
            bg = pix.pixel(int((mx0 + 5 - x0) * s), int((my0 + 2 - y0) * s))   # رنگ زمینه کنار گوشهٔ مستطیل
            pix.set_rect(fitz.IRect(int((mx0 - x0) * s), int((my0 - y0) * s), int((mx1 - x0) * s), int((my1 - y0) * s)) + (pix.x, pix.y, pix.x, pix.y), bg)
        f = os.path.join(out, name + '.jpg')
        pix.save(f, jpg_quality=72)
        print('  %s  p%d  %dx%d  %d KB' % (name, p, pix.width, pix.height, os.path.getsize(f) // 1024))


def prep(fid):
    L = load(fid); d = os.path.join(WORK, fid); os.makedirs(os.path.join(d, 'raw'), exist_ok=True)
    batches, cur, size = [], [], 0
    items = items_of(L)
    for key, text in items:
        # «بسم الله» همیشه دستهٔ نخست و جداگانه است تا صدای آغازین فیلم مستقل بماند
        if key == 'bism-00':
            if cur: batches.append(cur); cur, size = [], 0
            batches.append([(key, text)]); continue
        if cur and size + len(text) + 2 > BATCH: batches.append(cur); cur, size = [], 0
        cur.append((key, text)); size += len(text) + 2
    if cur: batches.append(cur)
    clips = [{'keys': [k for k, _ in b], 'text': '\n\n'.join(t for _, t in b)} for b in batches]
    json.dump(clips, open(os.path.join(d, 'batches.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for i, c in enumerate(clips):
        open(os.path.join(d, 'b%d.txt' % i), 'w', encoding='utf-8').write(c['text'])
        print('batch %d: %d items, %d chars → raw/b%d.wav' % (i, len(c['keys']), len(c['text']), i))


def split(fid):
    d = os.path.join(WORK, fid); clips = json.load(open(os.path.join(d, 'batches.json'), encoding='utf-8'))
    it = os.path.join(d, 'items'); os.makedirs(it, exist_ok=True)
    trim = ('silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,'
            'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,afade=t=in:d=0.02')
    only = [int(x) for x in os.environ.get('ONLY', '').split(',') if x]
    for i, c in enumerate(clips):
        if only and i not in only: continue
        wav = os.path.join(d, 'raw', 'b%d.wav' % i)
        if not os.path.exists(wav): print('b%d: missing' % i); continue
        texts = c['text'].split('\n\n')
        segs, sils, rates, dur = vsplit.cuts_for(wav, texts)
        spread = max(rates) / min(rates)
        print('b%d: %d items, %.0fs, cut silences %.2f..%.2fs, spread %.2f%s' % (
            i, len(texts), dur, min(sils) if sils else 0, max(sils) if sils else 0, spread, '' if spread < 1.45 else '  <-- CHECK'))
        r = subprocess.run([FF, '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-17:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True).stderr
        j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
        norm = ('loudnorm=I=-17:TP=-2:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'
                % (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
        tmp = wav[:-4] + '-n.wav'
        run(['-i', wav, '-af', norm, '-ar', str(SR), '-ac', '1', tmp])
        avg = sum(rates) / len(rates)
        for k, (key, (a, b)) in enumerate(zip(c['keys'], segs)):
            last = k == len(segs) - 1
            run(['-ss', '%.3f' % a] + ([] if last else ['-to', '%.3f' % b]) + ['-i', tmp, '-af', trim, '-ar', str(SR), '-ac', '1',
                os.path.join(it, key + '.wav')])
            if not .7 < rates[k] / avg < 1.35: print('   ? %s rate %.2f× avg: %s' % (key, rates[k] / avg, texts[k][:40]))


def build(fid):
    L = load(fid); d = os.path.join(WORK, fid); it = os.path.join(d, 'items')
    out = os.path.join(GAME, fid); A = os.path.join(out, 'a'); os.makedirs(A, exist_ok=True)
    tl = []
    bism = None
    if L.get('bism'):
        bf = os.path.join(it, 'bism-00.wav')
        if not os.path.exists(bf):
            if not os.environ.get('PARTIAL'): raise SystemExit('missing narration item ' + bf)
            run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '2.50', bf + '.tmp.wav'])
            bf = bf + '.tmp.wav'
        mp3 = os.path.join(A, 's00.mp3')
        run(['-i', bf, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', KBPS, '-map_metadata', '-1', mp3])
        adur = duration(mp3)
        bism = {'src': 'a/s00.mp3', 'adur': round(adur, 3)}
        print('  s00  %-30s %5.1fs  (بسم الله)' % ('آغاز فیلم', adur))
    for sc in L['scenes']:
        pieces, cues, ends, pauses, t, k = [], [], [], [], 0.0, 0
        for bi, b in enumerate(sc['beats']):
            if 'pause' in b:
                pauses.append({'t': round(LEAD + t + 0.25, 3), 'q': b['pause'], 'k': k})
                pieces.append(('sil', PGAP)); t += PGAP
                continue
            if k: pieces.append(('sil', GAP)); t += GAP
            f = os.path.join(it, '%s-%02d.wav' % (sc['id'], k))
            if not os.path.exists(f):
                if not os.environ.get('PARTIAL'): raise SystemExit('missing narration item ' + f)
                # فقط برای آزمایش موتور پیش از آماده شدن همهٔ صداها: سکوت هم‌اندازهٔ جمله
                run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.2f' % (len(b['s']) / 12), f + '.tmp.wav'])
                f = f + '.tmp.wav'
            dd = duration(f)
            cues.append(round(LEAD + t, 3)); pieces.append(('wav', f)); t += dd; ends.append(round(LEAD + t, 3)); k += 1
        lst = os.path.join(d, 'cat-%s.txt' % sc['id']); lines = []
        sf = os.path.join(d, 'lead.wav')
        if not os.path.exists(sf): run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.3f' % LEAD, sf])
        lines.append("file '%s'" % sf)
        for kind, v in pieces:
            if kind == 'wav': lines.append("file '%s'" % v)
            else:
                sf = os.path.join(d, 'sil-%d.wav' % round(v * 1000))
                if not os.path.exists(sf): run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.3f' % v, sf])
                lines.append("file '%s'" % sf)
        open(lst, 'w').write('\n'.join(lines) + '\n')
        mp3 = os.path.join(A, sc['id'] + '.mp3')
        run(['-f', 'concat', '-safe', '0', '-i', lst, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', KBPS, '-map_metadata', '-1', mp3])
        adur = duration(mp3)
        tl.append({'id': sc['id'], 'adur': round(adur, 3), 'dur': round(adur + TAIL, 3), 'cues': cues, 'ends': ends, 'pauses': pauses})
        print('  %s %-30s %5.1fs  %d sentences, %d pauses, %d KB' % (sc['id'], sc['name'][:30], adur, len(cues), len(pauses), os.path.getsize(mp3) // 1024))
    data = {k: L[k] for k in ('id', 'gameId', 'title', 'chapter', 'pages', 'summary')}
    if L.get('cardTitle'): data['cardTitle'] = L['cardTitle']
    if bism: data['bism'] = bism
    data['scenes'] = [{k: v for k, v in s.items()} for s in L['scenes']]
    data['timeline'] = tl
    js = ('/* generated by tools/farsi-film/build.py from tools/farsi-film/%s.json — do not edit */\n'
          'FARSIFILM.data(%s);\n') % (fid, json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    open(os.path.join(out, 'data.js'), 'w', encoding='utf-8').write(js)
    total = sum(s['dur'] for s in tl)
    size = sum(os.path.getsize(os.path.join(A, f)) for f in os.listdir(A))
    print('  data.js written, narration %d:%02d, audio %.1f MB' % (total // 60, total % 60, size / 1e6))
    page(fid)


def page(fid):
    L = load(fid)
    p0, p1 = L['pages']
    pages = 'صفحه‌های %s تا %s' % (fa(p0), fa(p1))
    title = 'فیلم حل تمرین: %s | فارسی پنجم' % L['title']
    desc = 'فیلم آموزش و حل تمرین‌های %s فارسی پنجم (%s کتاب) به ترتیب کتاب؛ با صدای گوینده، خواندن متن روی تخته و مکث برای فکر کردن. آموزگار: مهدی شریفیان.' % (L.get('descName') or 'درس «%s»' % L['title'], pages)
    tpl = open(os.path.join(HERE, 'page.tpl'), encoding='utf-8').read()
    html = (tpl.replace('{{ID}}', fid).replace('{{GAMEID}}', L['gameId']).replace('{{TITLE}}', title)
            .replace('{{DESC}}', desc).replace('{{LESSON}}', L['title']).replace('{{PAGES}}', pages)
            .replace('{{CHAPTER}}', L['chapter']))
    f = os.path.join(ROOT, 'games', L['gameId'] + '.html')
    if os.path.exists(f):   # لایه‌های تزریقی (CSP، core، meta) را از نسخهٔ موجود نگه می‌داریم
        old = open(f, encoding='utf-8').read()
        for tag in ('hakim-csp', 'hakim-meta'):
            m = re.search(r'<!-- %s:start -->.*?<!-- %s:end -->\n?' % (tag, tag), old, re.S)
            if m and ('<!-- %s:start -->' % tag) not in html:
                anchor = '<meta charset="utf-8">\n' if tag == 'hakim-csp' else '</head>'
                html = html.replace(anchor, (anchor + m.group(0)) if tag == 'hakim-csp' else (m.group(0) + anchor), 1)
    open(f, 'w', encoding='utf-8').write(html)
    print('  page → %s' % os.path.relpath(f, ROOT))


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('crops', 'prep', 'split', 'build', 'page'):
        raise SystemExit(__doc__)
    globals()[sys.argv[1]](sys.argv[2])
