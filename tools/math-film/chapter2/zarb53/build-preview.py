#!/usr/bin/env python3
"""Build unlisted preview for Chapter 2 Lesson 3: ضرب کسرها (pages 53–58)."""
import hashlib, json, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg, numpy as np, pymupdf, soundfile as sf

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'games/math-film/zarb53-preview'
(OUT / 'img').mkdir(parents=True, exist_ok=True)
(OUT / 'a').mkdir(parents=True, exist_ok=True)

manifest = json.loads((HERE / 'narration-draft.json').read_text(encoding='utf8'))
clips = {c['id']: c for c in manifest['clips']}
anchors = json.loads((HERE / 'motion-times.json').read_text(encoding='utf8'))
subtitles = json.loads((HERE / 'subtitles.json').read_text(encoding='utf8'))

groups = [
  ('s00', 'شروع درس ۳: ضرب کسرها', 53, 'p53Intro', ['p53-intro']),
  ('s01', 'فعالیت سیب‌های جواد و کار در کلاس ۱', 53, 'p53Act', ['p53-act-intro', 'p53-act-solve']),
  ('s02', 'کار در کلاس ۲ و ۳: شیر و شکل‌های رنگی', 54, 'p54Cls23', ['p54-cls23-intro', 'p54-cls23-solve']),
  ('s03', 'کار در کلاس ۴ و فعالیت ۴ نان', 54, 'p54Cls4Act', ['p54-cls4act-intro', 'p54-cls4act-solve']),
  ('s04', 'کار در کلاس ۱ تا ۳ ص۵۵', 55, 'p55Cls123', ['p55-cls123-intro', 'p55-cls123-solve']),
  ('s05', 'کار در کلاس ۴ و ۵: قاعده و مکعب‌ها', 55, 'p55Cls45', ['p55-cls45-intro', 'p55-cls45-solve']),
  ('s06', 'ضرب دو کسر: زنبورها و کار در کلاس ص۵۶–۵۷', 56, 'p56Bees', ['p56-bees-intro', 'p56-bees-solve']),
  ('s07', 'تمرین ۱ تا ۳: کشاورز، پول، اقیانوس آرام', 57, 'p57Ex123', ['p57-ex123-intro', 'p57-ex123-solve']),
  ('s08', 'تمرین ۴ تا ۶: تخمین، خطایابی و کتاب‌ها', 57, 'p57Ex456', ['p57-ex456-intro', 'p57-ex456-solve']),
  ('s09', 'تمرین ۷ تا ۱۰: شکل، محور و مسئله‌سازی', 58, 'p58Ex78910', ['p58-ex78910-intro', 'p58-ex78910-solve']),
  ('s10', 'جمع‌بندی و پایان درس ضرب کسرها', 58, 'p58Outro', ['p58-outro']),
]

book = pymupdf.open(ROOT / 'books/riazi-5.pdf')
for n in (53, 54, 55, 56, 57, 58):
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
  'id': 'zarb53-preview',
  'gameId': 'math-film-zarb53-preview',
  'title': 'پیش‌نمایش درس ۳: ضرب کسرها',
  'chapter': 'فصل ۲: کسر',
  'pages': [53, 54, 55, 56, 57, 58],
  'summary': 'پیش‌نمایش کامل درس ۳: ضرب کسرها (صفحه‌های ۵۳ تا ۵۸ — ۱۱ صحنه، ۹ مکث تفکر)؛ بازبینی شنیداری انسانی هنوز باقی است.',
  'scenes': scenes,
  'timeline': timeline
}
(OUT / 'data.js').write_text('/* پیش‌نمایش غیرمنتشرشده؛ نیازمند تکمیل و بازبینی شنیداری. */\nMATHFILM.data(' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf8')
(HERE / 'preview-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print('Built zarb53-preview (11 scenes, pages 53–58); audio/image sync needs human review.')
