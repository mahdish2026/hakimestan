#!/usr/bin/env python3
"""Build unlisted preview for Chapter 2 Review & Puzzle: مرور فصل دوم (pages 72–76, 9 scenes)."""
import hashlib, json, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg, numpy as np, pymupdf, soundfile as sf

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'games/math-film/morur2-preview'
(OUT / 'img').mkdir(parents=True, exist_ok=True)
(OUT / 'a').mkdir(parents=True, exist_ok=True)

manifest = json.loads((HERE / 'narration-draft.json').read_text(encoding='utf8'))
clips = {c['id']: c for c in manifest['clips']}
anchors = json.loads((HERE / 'motion-times.json').read_text(encoding='utf8'))
subtitles = json.loads((HERE / 'subtitles.json').read_text(encoding='utf8'))

groups = [
  ('s00', 'شروع مرور فصل دوم: جمع‌بندی کسرها', 72, 'p72Intro', ['p72-intro']),
  ('s01', 'فرهنگ نوشتن ص۷۲: مقایسه، تقسیم و استدلال', 72, 'p72Write', ['p72-write-intro', 'p72-write-solve']),
  ('s02', 'تمرین‌های ۱ و ۲ ص۷۲: جمع و مسئله‌سازی', 72, 'p72Ex12', ['p72-ex12-intro', 'p72-ex12-solve']),
  ('s03', 'تمرین‌های ۳ تا ۵ ص۷۳: نامساوی، زمین و شکل', 73, 'p73Ex345', ['p73-ex345-intro', 'p73-ex345-solve']),
  ('s04', 'تمرین ۶ ص۷۳: شش ضرب با ساده‌کردن', 73, 'p73Ex6', ['p73-ex6-intro', 'p73-ex6-solve']),
  ('s05', 'تمرین ۷ ص۷۴: جدول ۱۲خانه‌ای جمع و تفریق', 74, 'p74Ex7', ['p74-ex7-intro', 'p74-ex7-solve']),
  ('s06', 'تمرین ۸ ص۷۴: شش جای خالی جامع', 74, 'p74Ex8', ['p74-ex8-intro', 'p74-ex8-solve']),
  ('s07', 'ص۷۵ و ۷۶: معمای الگو و فرهنگ خواندن', 75, 'p7576Puz', ['p75-76-puz-intro', 'p75-76-puz-solve']),
  ('s08', 'جمع‌بندی کل فصل دوم: کسرها', 76, 'p76Outro', ['p76-outro']),
]

book = pymupdf.open(ROOT / 'books/riazi-5.pdf')
for n in (72, 73, 74, 75, 76):
    pix = book[n - 11].get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), alpha=False)
    pix.save(str(OUT / 'img' / f'p{n}.jpg'), jpg_quality=80)

scenes, timeline = [], []
for sid, name, page, anim, keys in groups:
    beats, audio, cues, ends, pauses = [], [np.zeros(12000, dtype='float32')], [], [], []
    cursor = .5
    for i, key in enumerate(keys):
        c = clips[key]
        samples, rate = sf.read(HERE / 'audio' / f'{key}.mp3', dtype='float32', always_2d=True)
        if rate != 24000: raise ValueError(f'{key}: expected 24000Hz, got {rate}')
        samples = samples.mean(axis=1)
        cues.append(round(cursor, 3)); cursor += len(samples) / rate; ends.append(round(cursor, 3))
        audio.append(samples); beats.append({'s': c['text']})
        if i < len(keys) - 1:
            gap = 1.2 if c.get('pause_after') else .5
            if c.get('pause_after'):
                pauses.append({'t': round(cursor + .35, 3), 'q': c['pause_after'], 'k': i + 1})
                beats.append({'pause': c['pause_after']})
            audio.append(np.zeros(round(gap * rate), dtype='float32')); cursor += gap
    audio.append(np.zeros(9600, dtype='float32'))
    with tempfile.TemporaryDirectory() as d:
        wav = Path(d) / 'audio.wav'
        sf.write(wav, np.concatenate(audio), 24000)
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav), '-map_metadata', '-1', '-ac', '1', '-ar', '24000', '-b:a', '32k', str(OUT / 'a' / f'{sid}.mp3')], check=True)
    duration = round(sf.info(OUT / 'a' / f'{sid}.mp3').duration, 3)
    digest = hashlib.sha256()
    for key in keys: digest.update((HERE / 'audio' / f'{key}.mp3').read_bytes())
    if digest.hexdigest() != anchors[sid]['source_sha256'] or digest.hexdigest() != subtitles[sid]['source_sha256']:
        raise ValueError(f'{sid}: narration changed; timing anchors must be rechecked')
    scenes.append({'id': sid, 'name': name, 'page': page, 'img': f'p{page}', 'an': anim, 'beats': beats, 'motionTimes': anchors[sid]['motionTimes']})
    timeline.append({'id': sid, 'adur': duration, 'dur': round(duration + 1.2, 3), 'cues': cues, 'ends': ends, 'pauses': pauses, 'subtitles': subtitles[sid]['cues']})

data = {
  'id': 'morur2-preview',
  'gameId': 'math-film-morur2-preview',
  'title': 'پیش‌نمایش مرور فصل ۲: جمع‌بندی کسرها',
  'chapter': 'فصل ۲: کسر',
  'pages': [72, 73, 74, 75, 76],
  'summary': 'پیش‌نمایش کامل مرور فصل دوم ریاضی پنجم (صفحه‌های ۷۲ تا ۷۶: فرهنگ نوشتن، تمرین‌های ۱ تا ۸، معما و فرهنگ خواندن)؛ بازبینی شنیداری انسانی هنوز باقی است.',
  'scenes': scenes,
  'timeline': timeline
}
(OUT / 'data.js').write_text('/* پیش‌نمایش غیرمنتشرشده؛ نیازمند بازبینی شنیداری انسانی. */\nMATHFILM.data(' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf8')
(HERE / 'preview-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print('Built morur2-preview (9 scenes, pages 72–76); audio/image sync needs human review.')
