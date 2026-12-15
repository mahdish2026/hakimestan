#!/usr/bin/env python3
"""Build a *partial, unlisted* chapter-two preview from selected draft clips.
Requires PyMuPDF, soundfile, numpy and imageio-ffmpeg. This is not publication
approval: sentence-level timing is measured, phrase-level timing is estimated.
"""
import json
import hashlib
import subprocess
import tempfile
from pathlib import Path
import numpy as np
import soundfile as sf
import pymupdf
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'games/math-film/kasr40-preview'
(OUT / 'img').mkdir(parents=True, exist_ok=True)
(OUT / 'a').mkdir(parents=True, exist_ok=True)
manifest = json.loads((HERE / 'narration-draft.json').read_text(encoding='utf8'))
clips = {c['id']: c for c in manifest['clips']}
anchors = json.loads((HERE / 'motion-times.json').read_text(encoding='utf8'))
subtitles = json.loads((HERE / 'subtitles.json').read_text(encoding='utf8'))
groups = [
 ('s00', 'شروع درس: کسر بزرگ‌تر از واحد', 40, 'lessonIntro', ['p40-intro']),
 ('s01', 'سوم‌ها روی محور', 40, 'axis', ['p40-axis-intro','p40-axis-solve']),
 ('s02', 'شمردن سوم‌ها', 40, 'strips', ['p40-strips-intro','p40-strips-solve']),
 ('s03', 'تبدیل عدد مخلوط', 41, 'convert', ['p41-conversion-intro','p41-conversion-solve','p41-conversion-second']),
 ('s04', 'تبدیل عددهای مخلوط', 41, 'class1', ['p41-class1-intro','p41-class1-solve']),
 ('s05', 'اتصال کسرهای مساوی', 41, 'class2', ['p41-class2-intro','p41-class2-solve']),
 ('s06', 'شکل‌ها و محور', 42, 'connect', ['p42-class-intro','p42-class-solve']),
 ('s07', 'مسئلهٔ نان', 42, 'bread', ['p42-bread-intro','p42-bread-solve']),
 ('s08', 'تقسیم و باقی‌مانده', 43, 'divide', ['p43-class-intro','p43-class-solve']),
 ('s09', 'مقایسهٔ چهارم‌ها', 44, 'compare', ['p44-compare-intro','p44-compare-solve']),
 ('s10', 'تمرین ۱: محور پنجم‌ها', 44, 'ex1Axis', ['p44-ex1-intro','p44-ex1-solve']),
 ('s11', 'تمرین ۲: مخلوط به کسر', 44, 'ex2MixedToFrac', ['p44-ex2-intro','p44-ex2-solve']),
 ('s12', 'تمرین ۳: کسر به مخلوط', 44, 'ex3FracToMixed', ['p44-ex3-intro','p44-ex3-solve']),
 ('s13', 'تمرین ۴: بزرگ‌تر از سه و یک‌دوم', 44, 'ex4GreaterThan', ['p44-ex4-intro','p44-ex4-solve']),
 ('s14', 'تمرین ۵: مقایسه با علامت‌ها', 44, 'ex5CompareSigns', ['p44-ex5-intro','p44-ex5-solve']),
 ('s15', 'تمرین ۶: درست یا نادرست؟', 45, 'ex6TrueFalse', ['p45-ex6-intro','p45-ex6-solve']),
 ('s16', 'تمرین ۷: لیوان‌های شیر علی', 45, 'ex7MilkGlasses', ['p45-ex7-intro','p45-ex7-solve']),
 ('s17', 'تمرین ۸: مرتب‌سازی ۷ عدد', 45, 'ex8SortSeven', ['p45-ex8-intro','p45-ex8-solve']),
 ('s18', 'جمع‌بندی و پایان درس ۱', 45, 'lessonOutro', ['p45-outro']),
]
book = pymupdf.open(ROOT / 'books/riazi-5.pdf')
for n in (40, 41, 42, 43, 44, 45):
    pix = book[n-11].get_pixmap(matrix=pymupdf.Matrix(1.5,1.5), alpha=False)
    pix.save(str(OUT/'img'/f'p{n}.jpg'), jpg_quality=80)
scenes, timeline = [], []
for id, name, page, anim, keys in groups:
    beats, audio, cues, ends, pauses = [], [np.zeros(12000, dtype='float32')], [], [], []
    cursor = .5
    for i, key in enumerate(keys):
        c = clips[key]; samples, rate = sf.read(HERE/'audio'/f'{key}.mp3', dtype='float32', always_2d=True)
        if rate != 24000:
            raise ValueError(f'{key}: expected 24000Hz, got {rate}')
        samples = samples.mean(axis=1); cues.append(round(cursor,3)); cursor += len(samples)/rate
        ends.append(round(cursor,3)); audio.append(samples); beats.append({'s':c['text']})
        if i < len(keys)-1:
            gap = 1.2 if c.get('pause_after') else .5
            if c.get('pause_after'):
                pauses.append({'t':round(cursor+.35,3), 'q':c['pause_after'], 'k':i+1})
                beats.append({'pause':c['pause_after']})
            audio.append(np.zeros(round(gap*rate), dtype='float32'));cursor += gap
    audio.append(np.zeros(9600,dtype='float32'))
    with tempfile.TemporaryDirectory() as d:
        wav=Path(d)/'audio.wav';sf.write(wav,np.concatenate(audio),24000)
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-i',str(wav),'-map_metadata','-1','-ac','1','-ar','24000','-b:a','32k',str(OUT/'a'/f'{id}.mp3')],check=True)
    duration = round(sf.info(OUT/'a'/f'{id}.mp3').duration, 3)
    digest = hashlib.sha256()
    for key in keys:
        digest.update((HERE/'audio'/f'{key}.mp3').read_bytes())
    if digest.hexdigest() != anchors[id]['source_sha256'] or digest.hexdigest() != subtitles[id]['source_sha256']:
        raise ValueError(f'{id}: narration changed; timing anchors must be rechecked')
    scenes.append({'id':id,'name':name,'page':page,'img':f'p{page}','an':anim,'beats':beats,'motionTimes':anchors[id]['motionTimes']})
    timeline.append({'id':id,'adur':duration,'dur':round(duration+1.2,3),'cues':cues,'ends':ends,'pauses':pauses,'subtitles':subtitles[id]['cues']})
data={'id':'kasr40-preview','gameId':'math-film-kasr40-preview','title':'پیش‌نمایش درس ۱: کسرهای بزرگ‌تر از واحد','chapter':'فصل ۲: کسر','pages':[40,45], 'summary':'پیش‌نمایش کامل درس اول فصل دوم (صفحه‌های ۴۰ تا ۴۵)؛ بازبینی شنیداری انسانی هنوز باقی است.', 'scenes':scenes,'timeline':timeline}
(OUT/'data.js').write_text('/* پیش‌نمایش غیرمنتشرشده؛ نیازمند بازبینی شنیداری انسانی پیش از انتشار. */\nMATHFILM.data('+json.dumps(data,ensure_ascii=False,separators=(',',':'))+');\n',encoding='utf8')
(HERE/'preview-data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Built unlisted lesson-1 preview (p40-45); audio/image sync needs human review.')
