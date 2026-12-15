#!/usr/bin/env python3
"""Build the corrected p92 airplane explanation; audio still needs human AV review."""
import json, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg,numpy as np,soundfile as sf
root=Path(__file__).resolve().parents[2];dp=root/'games/riazi5/d90/data.js';s=dp.read_text();d=json.loads(s.split('OLOOM.data(',1)[1].rsplit(');',1)[0]);scene=next(x for x in d['scenes'] if x['id']=='s11');tl=next(x for x in d['timeline']['scenes'] if x['id']=='s11')
scene['text']=[
'تمرین سه: هواپیمایی هزار و دویست کیلومتر را در مدت یک ساعت و سی دقیقه طی می‌کند. با همان سرعت، در دو ساعت چند کیلومتر را طی می‌کند؟',
'زمان‌ها را به دقیقه می‌نویسیم: یک ساعت و سی دقیقه، نود دقیقه است؛ و دو ساعت، صد و بیست دقیقه.',
'برای رسیدن از نود دقیقه به صد و بیست دقیقه می‌توان از ضریب چهار سوم استفاده کرد. اینجا برای آسان‌تر شدن محاسبه، اول نود را بر سه تقسیم می‌کنیم تا سی دقیقه شود؛ هزار و دویست را هم بر سه تقسیم می‌کنیم تا چهارصد کیلومتر به دست بیاید.',
'صد و بیست دقیقه، چهار تا سی دقیقه است؛ پس چهارصد ضربدر چهار می‌شود هزار و ششصد. هواپیما در دو ساعت، هزار و ششصد کیلومتر را طی می‌کند.'
]
chunks=[];cues=[];ends=[];pos=float(d['timeline']['lead']);sr=24000
for i in range(4):
 path=root/f'tools/riazi5/audio-corrections/p90-s11-{i}.mp3';a,rate=sf.read(path,always_2d=True,dtype='float32')
 if rate!=sr:raise ValueError(f'{path}: unexpected sample rate {rate}')
 a=a.mean(axis=1);cues.append(round(pos,2));chunks.append(a);pos+=len(a)/sr;ends.append(round(pos,2))
 if i<3:
  gap=5.42 if i==1 else .42;chunks.append(np.zeros(round(gap*sr),dtype='float32'));pos+=gap
with tempfile.TemporaryDirectory() as td:
 wav=Path(td)/'in.wav';sf.write(wav,np.concatenate(chunks),sr);subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-i',str(wav),'-ac','1','-ar',str(sr),'-b:a','40k','-map_metadata','-1',str(root/'games/riazi5/d90/a/s11.mp3')],check=True)
adur=round(sf.info(root/'games/riazi5/d90/a/s11.mp3').duration,2)
tl.update({'adur':adur,'dur':round(adur+2.2,2),'cues':cues,'ends':ends,'pauses':[{'s':round(ends[1]+.15,2),'e':round(ends[1]+5.15,2),'q':'از نود به صد و بیست چطور برسیم؟'}]})
dp.write_text('/* ریاضی پنجم — درس «تناسب»، صفحه‌های ۹۰ تا ۹۲ (برنامهٔ آموزگار؛ متن، زمان‌بندی صدا، پاسخ‌ها و آزمون) */\nOLOOM.data('+json.dumps(d,ensure_ascii=False,separators=(',',':'))+');\n')
print('Built p90/s11 corrected narration; human AV review required:',cues,ends)
