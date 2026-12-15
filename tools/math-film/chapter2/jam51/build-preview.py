#!/usr/bin/env python3
"""Build unlisted preview for Chapter 2 Lesson 2 Part 2 (pages 51–52).
Requires PyMuPDF, soundfile, numpy and imageio-ffmpeg.
"""
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path
import imageio_ffmpeg
import numpy as np
import pymupdf
import soundfile as sf

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'games/math-film/jam51-preview'
(OUT / 'img').mkdir(parents=True, exist_ok=True)
(OUT / 'a').mkdir(parents=True, exist_ok=True)

manifest = json.loads((HERE / 'narration-draft.json').read_text(encoding='utf8'))
clips = {c['id']: c for c in manifest['clips']}
anchors = json.loads((HERE / 'motion-times.json').read_text(encoding='utf8'))
subtitles = json.loads((HERE / 'subtitles.json').read_text(encoding='utf8'))

groups = [
  ('s00', 'شروع: کار در کلاس و تمرین‌های ص۵۱ و ۵۲', 51, 'p51Intro', ['p51-intro']),
  ('s01', 'کار در کلاس: جمع و تفریق مخلوط', 51, 'p51Class', ['p51-class-intro', 'p51-class-solve']),
  ('s02', 'تمرین ۱ (الف): مخرج مشترک و انتقال', 51, 'p51Ex1A', ['p51-ex1a-intro', 'p51-ex1a-solve']),
  ('s03', 'تمرین ۱ (ب): قرض از عدد کامل', 51, 'p51Ex1B', ['p51-ex1b-intro', 'p51-ex1b-solve']),
  ('s04', 'تمرین ۲ و ۳: رانندگی و مسئله‌سازی', 51, 'p51Ex23', ['p51-ex23-intro', 'p51-ex23-solve']),
  ('s05', 'تمرین ۴ و ۵: کاغذ باطله و تبدیل', 52, 'p52Ex45', ['p52-ex45-intro', 'p52-ex45-solve']),
  ('s06', 'تمرین ۶: بررسی سه روش تفریق', 52, 'p52Ex6', ['p52-ex6-intro', 'p52-ex6-solve']),
  ('s07', 'تمرین ۷: پیدا کردن عدد گمشده', 52, 'p52Ex7', ['p52-ex7-intro', 'p52-ex7-solve']),
  ('s08', 'تمرین ۸: مسئلهٔ ساخت مسجد', 52, 'p52Ex8', ['p52-ex8-intro', 'p52-ex8-solve']),
  ('s09', 'جمع‌بندی و پایان تمرین‌های ص۵۱ و ۵۲', 52, 'p52Outro', ['p52-outro']),
]

book = pymupdf.open(ROOT / 'books/riazi-5.pdf')
for n in (51, 52):
    pix = book[n - 11].get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), alpha=False)
    pix.save(str(OUT / 'img' / f'p{n}.jpg'), jpg_quality=80)

scenes, timeline = [], []
for sid, name, page, anim, keys in groups:
    beats, audio, cues, ends, pauses = [], [np.zeros(12000, dtype='float32')], [], [], []
    cursor = .5
    for i, key in enumerate(keys):
        c = clips[key]
        samples, rate = sf.read(HERE / 'audio' / f'{key}.mp3', dtype='float32', always_2d=True)
        if rate != 24000:
            raise ValueError(f'{key}: expected 24000Hz, got {rate}')
        samples = samples.mean(axis=1)
        cues.append(round(cursor, 3))
        cursor += len(samples) / rate
        ends.append(round(cursor, 3))
        audio.append(samples)
        beats.append({'s': c['text']})
        if i < len(keys) - 1:
            gap = 1.2 if c.get('pause_after') else .5
            if c.get('pause_after'):
                pauses.append({'t': round(cursor + .35, 3), 'q': c['pause_after'], 'k': i + 1})
                beats.append({'pause': c['pause_after']})
            audio.append(np.zeros(round(gap * rate), dtype='float32'))
            cursor += gap
    audio.append(np.zeros(9600, dtype='float32'))
    with tempfile.TemporaryDirectory() as d:
        wav = Path(d) / 'audio.wav'
        sf.write(wav, np.concatenate(audio), 24000)
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav), '-map_metadata', '-1', '-ac', '1', '-ar', '24000', '-b:a', '32k', str(OUT / 'a' / f'{sid}.mp3')], check=True)
    duration = round(sf.info(OUT / 'a' / f'{sid}.mp3').duration, 3)
    digest = hashlib.sha256()
    for key in keys:
        digest.update((HERE / 'audio' / f'{key}.mp3').read_bytes())
    if digest.hexdigest() != anchors[sid]['source_sha256'] or digest.hexdigest() != subtitles[sid]['source_sha256']:
        raise ValueError(f'{sid}: narration changed; timing anchors must be rechecked')
    scenes.append({'id': sid, 'name': name, 'page': page, 'img': f'p{page}', 'an': anim, 'beats': beats, 'motionTimes': anchors[sid]['motionTimes']})
    timeline.append({'id': sid, 'adur': duration, 'dur': round(duration + 1.2, 3), 'cues': cues, 'ends': ends, 'pauses': pauses, 'subtitles': subtitles[sid]['cues']})

data = {
  'id': 'jam51-preview',
  'gameId': 'math-film-jam51-preview',
  'title': 'پیش‌نمایش تمرین‌های جمع و تفریق عددهای مخلوط',
  'chapter': 'فصل ۲: کسر',
  'pages': [51, 52],
  'summary': 'پیش‌نمایش کامل کار در کلاس و همهٔ هشت تمرین صفحه‌های ۵۱ و ۵۲ (۱۰ صحنه)؛ بازبینی شنیداری انسانی هنوز باقی است.',
  'scenes': scenes,
  'timeline': timeline
}
(OUT / 'data.js').write_text('/* پیش‌نمایش محدود، نیازمند بررسی و تکمیل. */\nMATHFILM.data(' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf8')
(HERE / 'preview-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print('Built jam51-preview (10 scenes, pages 51–52); audio/image sync needs human review.')
