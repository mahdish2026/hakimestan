#!/usr/bin/env python3
"""Build a limited, unlisted p80–81 film draft; sync requires human review."""
import hashlib, json, subprocess, tempfile
from pathlib import Path
import imageio_ffmpeg, numpy as np, soundfile as sf, pymupdf
ROOT=Path(__file__).resolve().parents[3]; HERE=Path(__file__).parent; OUT=ROOT/'games/math-film/nesbat80-preview'; OUT.joinpath('a').mkdir(parents=True,exist_ok=True);OUT.joinpath('img').mkdir(parents=True,exist_ok=True)
m=json.loads((HERE/'preview-80-81-manifest.json').read_text());book=pymupdf.open(ROOT/'books/riazi-5.pdf')
for p in (80,81): book[p-11].get_pixmap(matrix=pymupdf.Matrix(1.5,1.5),alpha=False).save(str(OUT/'img'/f'p{p}.jpg'),jpg_quality=80)
# The four original shapes without the answer spaces or neighboring questions.
book[81-11].get_pixmap(matrix=pymupdf.Matrix(2,2),clip=pymupdf.Rect(112,458,490,543),alpha=False).save(str(OUT/'img'/'p81-shapes.jpg'),jpg_quality=90)
scenes=[];timeline=[];ff=imageio_ffmpeg.get_ffmpeg_exe()
for scene in m['scenes']:
 chunks=[np.zeros(12000,dtype='float32')];pos=.5;cues=[];ends=[]
 for index,key in enumerate(scene['clips']):
  a,sr=sf.read(HERE/'audio'/f'{key}.mp3',dtype='float32',always_2d=True)
  if sr!=24000:raise ValueError(f'{key} expected 24 kHz, got {sr}')
  a=a.mean(axis=1);cues.append(round(pos,3));chunks.append(a);pos+=len(a)/sr;ends.append(round(pos,3))
  if index==0:chunks.append(np.zeros(28800,dtype='float32'));pos+=1.2
 chunks.append(np.zeros(9600,dtype='float32'))
 with tempfile.TemporaryDirectory() as d:
  path=Path(d)/'out.wav';sf.write(path,np.concatenate(chunks),24000)
  subprocess.run([ff,'-v','error','-y','-i',str(path),'-ac','1','-ar','24000','-b:a','32k','-map_metadata','-1',str(OUT/'a'/f"{scene['id']}.mp3")],check=True)
 audio_path=OUT/'a'/f"{scene['id']}.mp3"
 if hashlib.sha256(audio_path.read_bytes()).hexdigest()!=scene['motionAudioSha256']:
  raise ValueError(f"{scene['id']}: audio changed; re-audit motion anchors")
 duration=round(sf.info(audio_path).duration,3)
 scenes.append({'id':scene['id'],'name':scene['name'],'page':scene['page'],'img':f"p{scene['page']}",'an':'ratio','visual':scene['visual'],'steps':scene['steps'],'needles':scene['needles'],'motionTimes':scene['motionTimes'],'beats':[{'s':scene['texts'][0]},{'pause':scene['question']},{'s':scene['texts'][1]}]})
 timeline.append({'id':scene['id'],'adur':duration,'dur':round(duration+1.2,3),'cues':cues,'ends':ends,'pauses':[{'t':round(ends[0]+.35,3),'q':scene['question'],'k':1}],'subtitles':scene['subtitles']})
data={'id':'nesbat80-preview','gameId':'math-film-nesbat80-preview','title':m['title'],'chapter':m['chapter'],'pages':[80,81],'summary':'پیش‌نمایش محدود و منتشرنشدهٔ فعالیت‌های صفحه‌های ۸۰ و ۸۱؛ بازبینی صوت و همگامی باقی است.','scenes':scenes,'timeline':timeline}
(OUT/'data.js').write_text('/* پیش‌نمایش منتشرنشده؛ محتوا و همگامی باید بازبینی شوند. */\nMATHFILM.data('+json.dumps(data,ensure_ascii=False,separators=(',',':'))+');\n')
print('Built 5 unlisted draft scenes; synchronization is not human-approved.')
