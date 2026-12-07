#!/usr/bin/env python3
"""مدرسهٔ علوم (علوم پنجم) — سازندهٔ صدا، زمان‌بندی و صفحهٔ هر درس.

  python3 tools/oloom5/build.py prep  01   # batches of narration for TTS → WORK/d01/batches.json (+ prints texts)
  python3 tools/oloom5/build.py split 01   # WORK/d01/raw/b<i>.wav → one wav per sentence (WORK/d01/items/<key>.wav)
  python3 tools/oloom5/build.py build 01   # scene audio (games/oloom5/d01/a/*.mp3) + data.js + games/oloom5-d01.html
  python3 tools/oloom5/build.py book  02   # lesson without film ("film": false): book pages → data.js + games/oloom5-d02.html

Source of every lesson: dNN.json — private (with answers) in OLOOM_SRC, only the open demo d01 in tools/oloom5/.
data.js never carries answers or the correct quiz option for secure lessons (tools/oloom5/secure.py).
Source of every lesson (layout): dNN.json (scenes with spoken sentences, {"pause": q} markers,
answers, quiz). Scene drawings and lesson games live in games/oloom5/dNN/lesson.js.
Narration voice: synthetic «حکیم» — always an Iranian Persian (fa-IR) voice that speaks colloquial
Persian well (conversational); never ask the owner again — see AGENTS.md. Each sentence is a separate item, so the timeline is exact:
  scene audio = s0 + GAP + s1 + … ; after a sentence followed by {"pause"} → PAUSE seconds of silence.
WORK defaults to .drive-export/oloom5s (git-ignored); override with env OLOOM_WORK.
"""
import importlib.util, json, os, re, subprocess, sys
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
GAME = os.path.join(ROOT, 'games', 'oloom5')
WORK = os.environ.get('OLOOM_WORK', os.path.join(ROOT, '.drive-export', 'oloom5s'))
FF = os.environ.get('FFMPEG') or imageio_ffmpeg.get_ffmpeg_exe()
os.environ['FFMPEG'] = FF
LEAD, TAIL, GAP, PAUSE, SR = 0.8, 1.4, 0.42, 5.0, 24000
# صحنهٔ s0 ("bism": true): تلاوت «بسم الله الرحمن الرحیم» استاد مشاری العفاسی (همان فایل باغ آیه‌ها و برنامهٔ صفحهٔ ۳۹ و ۴۰)، سپس شناسهٔ بی‌صدا
BISM_SRC, BISM_TAIL, ID_DUR = 'quran5-bagh/audio/afasy/L01-0.mp3', 1.6, 9.0
BATCH = 1350
FEEDBACK = [('ok', 'آفرین! درست گفتی.'), ('no', 'نه، دوباره فکر کن.')]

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


# منبع کامل درس‌ها (با پاسخ‌ها) خصوصی است و در مخزن عمومی نیست — فقط درس ۱ (نمونهٔ باز) این‌جاست.
# پیش از ساختن درس ۲ تا ۱۲، پوشهٔ «منبع خصوصی درس‌های علوم» را از درایو آموزگار در OLOOM_SRC بگذارید.
SRC = os.environ.get('OLOOM_SRC', os.path.join(ROOT, '.drive-export', 'oloom5-src'))
_sspec = importlib.util.spec_from_file_location('oloom_secure', os.path.join(HERE, 'secure.py'))
secure = importlib.util.module_from_spec(_sspec); _sspec.loader.exec_module(secure)


def load(n):
    for d in (SRC, HERE):
        p = os.path.join(d, 'd%02d.json' % n)
        if os.path.exists(p): return json.load(open(p, encoding='utf-8'))
    raise SystemExit('d%02d.json not found: put the private lesson sources in %s (see AGENTS.md «پاسخ‌های امن»)' % (n, SRC))


def public(data):
    """پاسخ‌ها و جواب درست آزمون از دادهٔ عمومی جدا می‌شوند (به‌جز درس نمونهٔ باز)."""
    if data['n'] in secure.DEMO: return data
    pub, bank = secure.split(data)
    print('  private bank → %s (upload to the secure sheet)' % os.path.relpath(secure.save_bank(bank), ROOT))
    return pub


def items_of(L, n):
    """[(key, text)] for every spoken sentence of the lesson (+ shared feedback once).
    env ONLY=s0,s3 → only those scenes (e.g. a new intro for a lesson whose other scenes are already built)."""
    out, only = [], [x for x in os.environ.get('ONLY', '').split(',') if x]
    for sc in L['scenes']:
        if only and sc['id'] not in only: continue
        k = 0
        for p in sc['parts']:
            if isinstance(p, str): out.append(('%s-%02d' % (sc['id'], k), p)); k += 1
    if not all(os.path.exists(os.path.join(GAME, 'audio', f + '.mp3')) for f, _ in FEEDBACK):
        out += [('fb-' + f, t) for f, t in FEEDBACK]
    return out


def prep(n):
    L = load(n); d = os.path.join(WORK, 'd%02d' % n); os.makedirs(os.path.join(d, 'raw'), exist_ok=True)
    batches, cur, size = [], [], 0
    for key, text in items_of(L, n):
        if cur and size + len(text) + 2 > BATCH: batches.append(cur); cur, size = [], 0
        cur.append((key, text)); size += len(text) + 2
    if cur: batches.append(cur)
    clips = [{'keys': [k for k, _ in b], 'text': '\n\n'.join(t for _, t in b)} for b in batches]
    json.dump(clips, open(os.path.join(d, 'batches.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for i, c in enumerate(clips):
        open(os.path.join(d, 'b%d.txt' % i), 'w', encoding='utf-8').write(c['text'])
        print('batch %d: %d items, %d chars → raw/b%d.wav' % (i, len(c['keys']), len(c['text']), i))


def split(n):
    d = os.path.join(WORK, 'd%02d' % n); clips = json.load(open(os.path.join(d, 'batches.json'), encoding='utf-8'))
    it = os.path.join(d, 'items'); os.makedirs(it, exist_ok=True)
    trim = ('silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,'
            'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,afade=t=in:d=0.02')
    bad = 0
    for i, c in enumerate(clips):
        wav = os.path.join(d, 'raw', 'b%d.wav' % i)
        if not os.path.exists(wav): print('b%d: raw/b%d.wav missing — skipped' % (i, i)); bad += 1; continue
        texts = c['text'].split('\n\n')
        segs, sils, rates, dur = vsplit.cuts_for(wav, texts)
        spread = max(rates) / min(rates)
        flag = '' if spread < 1.45 else '  <-- CHECK'
        bad += bool(flag)
        print('b%d: %d items, %.0fs, cut silences %.2f..%.2fs, spread %.2f%s' % (
            i, len(texts), dur, min(sils) if sils else 0, max(sils) if sils else 0, spread, flag))
        r = subprocess.run([FF, '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-17:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True).stderr
        j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
        norm = ('loudnorm=I=-17:TP=-2:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'
                % (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
        tmp = wav[:-4] + '-n.wav'
        run(['-i', wav, '-af', norm, '-ar', str(SR), '-ac', '1', tmp])
        for k, (key, (a, b)) in enumerate(zip(c['keys'], segs)):
            last = k == len(segs) - 1
            run(['-ss', '%.3f' % a] + ([] if last else ['-to', '%.3f' % b]) + ['-i', tmp, '-af', trim, '-ar', str(SR), '-ac', '1',
                os.path.join(it, key + '.wav')])
            if rates[k] / (sum(rates) / len(rates)) > 1.35 or rates[k] / (sum(rates) / len(rates)) < .7:
                print('   ? %s rate %.2f× avg: %s' % (key, rates[k] / (sum(rates) / len(rates)), texts[k][:40]))
    if bad: print('%d batch(es) need a look' % bad)


def fa(s): return str(s).translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹'))


def build(n):
    L = load(n); d = os.path.join(WORK, 'd%02d' % n); it = os.path.join(d, 'items')
    out = os.path.join(GAME, 'd%02d' % n); A = os.path.join(out, 'a'); os.makedirs(A, exist_ok=True)
    tl = []
    old = {}
    if os.path.exists(os.path.join(out, 'data.js')):   # صحنه‌هایی که جمله‌هایشان این بار ساخته نشده، زمان‌بندی و صدای قبلی را نگه می‌دارند
        oj = open(os.path.join(out, 'data.js'), encoding='utf-8').read()
        od = json.loads(oj[oj.index('OLOOM.data(') + 11:oj.rindex(');')])
        old = {s['id']: s for s in od.get('timeline', {}).get('scenes', [])}
    for sc in L['scenes']:
        if sc.get('bism'):
            a0 = round(duration(os.path.join(ROOT, 'games', BISM_SRC)), 3); b = round(LEAD + a0 + BISM_TAIL, 3)
            tl.append({'id': sc['id'], 'src': BISM_SRC, 'adur': a0, 'bism': b, 'dur': round(b + ID_DUR, 3), 'cues': [], 'ends': [], 'pauses': []})
            print('  %s %-28s %5.1fs  (Afasy + ID card)' % (sc['id'], sc['name'][:28], b + ID_DUR)); continue
        nk = len([p for p in sc['parts'] if isinstance(p, str)])
        if not all(os.path.exists(os.path.join(it, '%s-%02d.wav' % (sc['id'], k))) for k in range(nk)):
            o = old.get(sc['id'])
            if not o or not os.path.exists(os.path.join(A, sc['id'] + '.mp3')) or len(o['cues']) != nk:
                raise SystemExit('%s: no narration items and no previous build to reuse' % sc['id'])
            tl.append(o); print('  %s %-28s (kept previous audio)' % (sc['id'], sc['name'][:28])); continue
        pieces, cues, ends, pauses, t, k = [], [], [], [], 0.0, 0
        for p in sc['parts']:
            if isinstance(p, dict):
                s = t + 0.15; pauses.append({'s': round(LEAD + s, 3), 'e': round(LEAD + s + PAUSE, 3), 'q': p['pause']})
                pieces.append(('sil', PAUSE)); t += PAUSE
                continue
            if k: pieces.append(('sil', GAP)); t += GAP
            f = os.path.join(it, '%s-%02d.wav' % (sc['id'], k)); dd = duration(f)
            cues.append(round(LEAD + t, 3)); pieces.append(('wav', f)); t += dd; ends.append(round(LEAD + t, 3)); k += 1
        # concat
        lst = os.path.join(d, 'cat-%s.txt' % sc['id']); lines = []
        for kind, v in pieces:
            if kind == 'wav': lines.append("file '%s'" % v)
            else:
                sf = os.path.join(d, 'sil-%d.wav' % round(v * 1000))
                if not os.path.exists(sf): run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.3f' % v, sf])
                lines.append("file '%s'" % sf)
        open(lst, 'w').write('\n'.join(lines) + '\n')
        mp3 = os.path.join(A, sc['id'] + '.mp3')
        run(['-f', 'concat', '-safe', '0', '-i', lst, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', mp3])
        adur = duration(mp3)
        tl.append({'id': sc['id'], 'adur': round(adur, 3), 'dur': round(LEAD + adur + TAIL, 3), 'cues': cues, 'ends': ends, 'pauses': pauses})
        print('  %s %-28s %5.1fs  %d sentences, %d pauses' % (sc['id'], sc['name'][:28], adur, len(cues), len(pauses)))
    for f, _ in FEEDBACK:
        src = os.path.join(it, 'fb-%s.wav' % f); dst = os.path.join(GAME, 'audio', f + '.mp3')
        if os.path.exists(src) and not os.path.exists(dst):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            run(['-i', src, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', dst])
    data = {k: L[k] for k in ('n', 'title', 'pages', 'summary', 'answers', 'quiz')}
    for k in ('intro', 'book'):
        if k in L: data[k] = L[k]
    data['scenes'] = []
    for s in L['scenes']:
        d = {'id': s['id'], 'name': s['name'], 'page': s['page'], 'text': [p for p in s['parts'] if isinstance(p, str)]}
        if s.get('vis'): d['vis'] = s['vis']
        data['scenes'].append(d)
    data['timeline'] = {'lead': LEAD, 'scenes': tl}
    data = public(data)
    js = ('/* generated by tools/oloom5/build.py from tools/oloom5/d%02d.json — do not edit */\n'
          'OLOOM.data(%s);\n' % (n, json.dumps(data, ensure_ascii=False, separators=(',', ':'))))
    open(os.path.join(out, 'data.js'), 'w', encoding='utf-8').write(js)
    total = sum(s['dur'] for s in tl)
    print('  data.js written, narration total %d:%02d' % (total // 60, total % 60))
    page(n, L)


def book(n):
    """درس بدون فیلم: هر صفحهٔ کتاب یک بخش با بلوک‌های متن، تصویر، پرسش و جدول (بدون صدا و زمان‌بندی)."""
    L = load(n); out = os.path.join(GAME, 'd%02d' % n); os.makedirs(out, exist_ok=True)
    data = {k: L[k] for k in ('n', 'title', 'pages', 'summary', 'answers', 'quiz')}
    data['scenes'] = [{'id': s['id'], 'name': s['name'], 'page': s['page'], 'blocks': s['blocks']} for s in L['scenes']]
    imgs = set()
    def walk(b):
        if isinstance(b, dict):
            for k in ('f', 'mat'):
                v = b.get(k)
                if isinstance(v, str): imgs.add(v)
                elif isinstance(v, list): imgs.update(v)
            for k in ('x', 'after', 'blocks'):
                for c in b.get(k) or []: walk(c)
    for s in L['scenes']: walk(s)
    miss = [f for f in sorted(imgs) if not os.path.exists(os.path.join(out, 'img', f))]
    if miss: raise SystemExit('missing images: %s' % miss)
    data = public(data)
    js = ('/* generated by tools/oloom5/build.py from tools/oloom5/d%02d.json — do not edit */\n'
          'OLOOM.data(%s);\n' % (n, json.dumps(data, ensure_ascii=False, separators=(',', ':'))))
    open(os.path.join(out, 'data.js'), 'w', encoding='utf-8').write(js)
    print('  data.js written: %d pages, %d images, %d questions, %d quiz' % (len(data['scenes']), len(imgs), len(data['answers']), len(data['quiz'])))
    page(n, L)


HELP_FILM = ('<p><b>🎬 فیلم درس:</b> حکیم درس را صفحه به صفحه، درست مثل کتاب، توضیح می‌دهد. سر هر پرسش، فیلم صبر می‌کند تا فکر کنی و جواب را بگویی؛ بعد «ادامه» را بزن. با دکمه‌های → و ← بخش قبل و بعد را ببین یا از فهرست بخش‌ها، هر قسمتی را دوباره ببین.</p>\n'
             '  <p><b>🎮 بازی‌ها و آزمایش:</b> آنچه در فیلم دیدی را خودت انجام بده. هر بازی تا سه ستاره دارد و می‌توانی دوباره بازی کنی.</p>')
HELP_BOOK = ('<p><b>📖 درس صفحه به صفحه:</b> متن و تصویرهای هر صفحهٔ کتاب این‌جاست. سر هر پرسش اول خودت فکر کن، بعد «پاسخ حکیم» را ببین. با «صفحهٔ بعد» جلو برو یا از نوار بالا، هر صفحه‌ای را دوباره بخوان.</p>\n'
             '  <p><b>🎮 بازی‌ها و آزمایش:</b> فعّالیت‌های کتاب را خودت انجام بده. هر بازی تا سه ستاره دارد و می‌توانی دوباره بازی کنی.</p>')


def page(n, L=None):
    L = L or load(n)
    tpl = open(os.path.join(HERE, 'lesson.tpl'), encoding='utf-8').read()
    nn = '%02d' % n
    film = L.get('film', True)
    tpl = (tpl.replace('{{DESC_LESSON}}', 'فیلم درس با صدای حکیم و توقف سر هر پرسش' if film else 'متن و تصویرهای کتاب صفحه به صفحه با پاسخ حکیم سر هر پرسش')
           .replace('{{HELP_LESSON}}', HELP_FILM if film else HELP_BOOK))
    html = (tpl.replace('{{NN}}', nn).replace('{{N}}', fa(n)).replace('{{TITLE}}', L['title'])
            .replace('{{PAGES}}', L['pages']).replace('{{SUMMARY}}', L['summary']))
    dst = os.path.join(ROOT, 'games', 'oloom5-d%s.html' % nn)
    old = open(dst, encoding='utf-8').read() if os.path.exists(dst) else ''
    # keep blocks injected by tools/inject-*.mjs (between hakim-*:start/end markers)
    for tag in ('hakim-csp', 'hakim-core', 'hakim-meta'):
        m = re.search(r'<!-- %s:start -->.*?<!-- %s:end -->' % (tag, tag), old, re.S)
        if m and ('<!-- %s:start -->' % tag) in html:
            html = re.sub(r'<!-- %s:start -->.*?<!-- %s:end -->' % (tag, tag), lambda _: m.group(0), html, flags=re.S)
    open(dst, 'w', encoding='utf-8').write(html)
    print('  wrote games/oloom5-d%s.html' % nn)


if __name__ == '__main__':
    cmd, n = sys.argv[1], int(sys.argv[2])
    {'prep': prep, 'split': split, 'build': build, 'book': book, 'page': page}[cmd](n)
