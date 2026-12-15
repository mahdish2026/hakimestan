#!/usr/bin/env python3
"""Build unlisted preview for Chapter 2 Lesson 4: تقسیم کسرها (pages 59–65)."""
import hashlib, json, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg, numpy as np, pymupdf, soundfile as sf

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'games/math-film/taqsim59-preview'
(OUT / 'img').mkdir(parents=True, exist_ok=True)
(OUT / 'a').mkdir(parents=True, exist_ok=True)

manifest = json.loads((HERE / 'narration-draft.json').read_text(encoding='utf8'))
clips = {c['id']: c for c in manifest['clips']}
anchors = json.loads((HERE / 'motion-times.json').read_text(encoding='utf8'))
subtitles = json.loads((HERE / 'subtitles.json').read_text(encoding='utf8'))

groups = [
  ('s00', 'شروع درس ۴: تقسیم کسرها', 59, 'p59Intro', ['p59-intro']),
  ('s01', 'فعالیت ص۵۹: کلوچه و پارچه', 59, 'p59Act', ['p59-act-intro', 'p59-act-solve']),
  ('s02', 'کار در کلاس ص۶۰: شیر و تبدیل به کسر', 60, 'p60Cls', ['p60-cls-intro', 'p60-cls-solve']),
  ('s03', 'فعالیت ص۶۱: سالن ورزشی و کاغذ رنگی', 61, 'p61Act', ['p61-act-intro', 'p61-act-solve']),
  ('s04', 'کار در کلاس ص۶۲: تقسیم کسر بر عدد', 62, 'p62Cls', ['p62-cls-intro', 'p62-cls-solve']),
  ('s05', 'ص۶۲ و ۶۳: تقسیم عدد بر کسر واحد', 63, 'p62Unit', ['p62-63-unit-intro', 'p62-63-unit-solve']),
  ('s06', 'تمرین‌های ۱ و ۲ ص۶۴: کسر و محاسبه', 64, 'p64Ex12', ['p64-ex12-intro', 'p64-ex12-solve']),
  ('s07', 'تمرین‌های ۳ و ۴ ص۶۴: صادرات و چای', 64, 'p64Ex34', ['p64-ex34-intro', 'p64-ex34-solve']),
  ('s08', 'تمرین‌های ۵ تا ۸ ص۶۵: کیک و جابه‌جایی', 65, 'p65Ex5678', ['p65-ex5678-intro', 'p65-ex5678-solve']),
  ('s09', 'جمع‌بندی درس ۴: تقسیم کسرها', 65, 'p65Outro', ['p65-outro']),
]

book = pymupdf.open(ROOT / 'books/riazi-5.pdf')
for n in (59, 60, 61, 62, 63, 64, 65):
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
  'id': 'taqsim59-preview',
  'gameId': 'math-film-taqsim59-preview',
  'title': 'پیش‌نمایش درس ۴: تقسیم کسرها',
  'chapter': 'فصل ۲: کسر',
  'pages': [59, 60, 61, 62, 63, 64, 65],
  'summary': 'پیش‌نمایش کامل درس ۴ فصل دوم: تقسیم کسرها (صفحه‌های ۵۹ تا ۶۵)؛ بازبینی شنیداری انسانی هنوز باقی است.',
  'scenes': scenes,
  'timeline': timeline
}
(OUT / 'data.js').write_text('/* پیش‌نمایش غیرمنتشرشده؛ نیازمند بازبینی شنیداری انسانی. */\nMATHFILM.data(' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf8')
(HERE / 'preview-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print('Built taqsim59-preview (10 scenes, pages 59–65); audio/image sync needs human review.')
