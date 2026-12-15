#!/usr/bin/env python3
"""Build unlisted preview for Chapter 2 Lesson 5: ضرب عددهای مخلوط و ساده‌کردن (pages 66–71)."""
import hashlib, json, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg, numpy as np, pymupdf, soundfile as sf

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'games/math-film/makhlut66-preview'
(OUT / 'img').mkdir(parents=True, exist_ok=True)
(OUT / 'a').mkdir(parents=True, exist_ok=True)

manifest = json.loads((HERE / 'narration-draft.json').read_text(encoding='utf8'))
clips = {c['id']: c for c in manifest['clips']}
anchors = json.loads((HERE / 'motion-times.json').read_text(encoding='utf8'))
subtitles = json.loads((HERE / 'subtitles.json').read_text(encoding='utf8'))

groups = [
  ('s00', 'شروع درس ۵: ضرب مخلوط و ساده‌کردن', 66, 'p66Intro', ['p66-intro']),
  ('s01', 'فعالیت ص۶۶: باغچهٔ سحر (دو روش)', 66, 'p66Act', ['p66-act-intro', 'p66-act-solve']),
  ('s02', 'کار در کلاس ص۶۷: ضرب عددهای مخلوط', 67, 'p67Cls', ['p67-cls-intro', 'p67-cls-solve']),
  ('s03', 'فعالیت ص۶۷ و ۶۸: قانون خط‌زدن', 68, 'p6768Act', ['p67-68-act-intro', 'p67-68-act-solve']),
  ('s04', 'کار در کلاس ص۶۸: ضرب با خط‌زدن', 68, 'p68Cls', ['p68-cls-intro', 'p68-cls-solve']),
  ('s05', 'فعالیت ص۶۹: ساده‌کردن پیش از ضرب', 69, 'p69Act', ['p69-act-intro', 'p69-act-solve']),
  ('s06', 'کار در کلاس ص۷۰: ساده‌کردن و مقایسه', 70, 'p70Cls', ['p70-cls-intro', 'p70-cls-solve']),
  ('s07', 'تمرین‌های ۱ و ۲ ص۷۰: ضرب و مساحت زمین', 70, 'p70Ex12', ['p70-ex12-intro', 'p70-ex12-solve']),
  ('s08', 'تمرین‌های ۳ تا ۷ ص۷۱: ساده‌کردن و مقایسه', 71, 'p71Ex34567', ['p71-ex34567-intro', 'p71-ex34567-solve']),
  ('s09', 'جمع‌بندی درس ۵: ضرب مخلوط و ساده‌کردن', 71, 'p71Outro', ['p71-outro']),
]

book = pymupdf.open(ROOT / 'books/riazi-5.pdf')
for n in (66, 67, 68, 69, 70, 71):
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
  'id': 'makhlut66-preview',
  'gameId': 'math-film-makhlut66-preview',
  'title': 'پیش‌نمایش درس ۵: ضرب مخلوط و ساده‌کردن',
  'chapter': 'فصل ۲: کسر',
  'pages': [66, 67, 68, 69, 70, 71],
  'summary': 'پیش‌نمایش کامل درس ۵ فصل دوم: ضرب عددهای مخلوط و ساده‌کردن کسرها (صفحه‌های ۶۶ تا ۷۱)؛ بازبینی شنیداری انسانی هنوز باقی است.',
  'scenes': scenes,
  'timeline': timeline
}
(OUT / 'data.js').write_text('/* پیش‌نمایش غیرمنتشرشده؛ نیازمند بازبینی شنیداری انسانی. */\nMATHFILM.data(' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf8')
(HERE / 'preview-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print('Built makhlut66-preview (10 scenes, pages 66–71); audio/image sync needs human review.')
