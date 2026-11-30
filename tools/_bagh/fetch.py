# موقت (۲): متن و صدای «خواندن روزانه» و «قرآن در تابستان» را از Quran.com می‌گیرد (روی GitHub Actions)
import json, os, subprocess, urllib.request, time
UA = {'User-Agent': 'hakimestan-edu/1.0'}
def get(url, tries=4):
    for t in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except Exception as e:
            print('retry', url, e); time.sleep(3 + 3 * t)
    raise SystemExit('failed ' + url)
SETS = {
  'L01': (31, 12, 15), 'L02': (7, 1, 7), 'L03': (7, 199, 204), 'L04': (11, 69, 73),
  'L05': (6, 160, 164), 'L06': (5, 54, 56), 'L07': (2, 264, 265), 'L08': (9, 111, 112),
  'L09': (16, 125, 128), 'L10': (24, 35, 35), 'L11': (10, 90, 93), 'L12': (25, 72, 77),
  'S1': (85, 1, 22), 'S2': (82, 1, 19), 'S3': (84, 1, 25)
}
RC = {'afasy': 7, 'husary': 6, 'minshawi': 9, 'abdulbaset': 2}
out = {'translations': None, 'verses': {}, 'clips': {}}
tr = json.loads(get('https://api.quran.com/api/v4/resources/translations?language=fa'))
out['translations'] = [t for t in tr['translations'] if t.get('language_name') in ('persian', 'farsi')]
tids = ','.join(str(t['id']) for t in out['translations'])
print('fa translations', [(t['id'], t['name']) for t in out['translations']])
for k, (c, a, b) in SETS.items():
    for v in range(a, b + 1):
        key = f'{c}:{v}'
        d = json.loads(get(f'https://api.quran.com/api/v4/verses/by_key/{key}?fields=text_imlaei,text_uthmani,text_indopak&translations={tids}'))['verse']
        out['verses'][key] = {'imlaei': d.get('text_imlaei'), 'uthmani': d.get('text_uthmani'), 'tr': {str(t['resource_id']): t['text'] for t in d.get('translations', [])}}
os.makedirs('/tmp/ch', exist_ok=True)
for rc, rid in RC.items():
    dst = f'games/quran5-bagh/audio/{rc}'
    os.makedirs(dst, exist_ok=True)
    out['clips'][rc] = {}
    for ch in sorted({c for c, _, _ in SETS.values()}):
        meta = json.loads(get(f'https://api.qurancdn.com/api/qdc/audio/reciters/{rid}/audio_files?chapter={ch}&segments=true'))
        af = meta['audio_files'][0]
        src = f'/tmp/ch/{rc}-{ch}.mp3'
        if not os.path.exists(src):
            open(src, 'wb').write(get(af['audio_url']))
        tim = {t['verse_key']: t for t in af['verse_timings']}
        for k, (c, a, b) in SETS.items():
            if c != ch: continue
            durs = []
            for i, v in enumerate(range(a, b + 1)):
                t = tim[f'{c}:{v}']
                fr = max(0, t['timestamp_from'] / 1000 - 0.05); to = t['timestamp_to'] / 1000 + 0.12
                if v == 1 and t.get('segments'):
                    seg = [x for x in t['segments'] if len(x) >= 3]
                    if seg: fr = max(fr, seg[0][1] / 1000 - 0.12)
                    out.setdefault('v1', {})[f'{rc}:{c}'] = {'from': t['timestamp_from'], 'seg': t['segments'][:3]}
                d = to - fr
                name = f'{dst}/{k}-d{i}.mp3' if k.startswith('L') else f'{dst}/{k}-{i}.mp3'
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{fr:.3f}', '-t', f'{d:.3f}', '-i', src, '-ac', '1', '-ar', '44100', '-b:a', '48k',
                                '-af', f'afade=t=in:d=0.03,afade=t=out:st={max(0, d - 0.15):.3f}:d=0.15', '-map_metadata', '-1', name], check=True)
                durs.append(round(d, 1))
            out['clips'][rc][k] = durs
        print(rc, ch, 'ok')
os.makedirs('tools/_bagh', exist_ok=True)
json.dump(out, open('tools/_bagh/out.json', 'w'), ensure_ascii=False, indent=1)
