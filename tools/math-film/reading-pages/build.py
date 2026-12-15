#!/usr/bin/env python3
"""Build three unlisted book-reading previews. ASR timestamps are not AV approval.

Use --align with Vosk and the local Persian model to recalculate estimates after audio changes;
otherwise saved source hashes and timing data must match.
"""
import argparse,difflib,hashlib,importlib.util,json,re,subprocess,tempfile
from pathlib import Path
import imageio_ffmpeg,numpy as np,pymupdf,soundfile as sf
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];OUT=ROOT/'games/math-film';ff=imageio_ffmpeg.get_ffmpeg_exe()
parser=argparse.ArgumentParser();parser.add_argument('--align',action='store_true');parser.add_argument('--model',default='/tmp/PersianASR/persian-asr/src/main/assets/asr-model');args=parser.parse_args()
items=json.loads((HERE/'manifest.json').read_text());ap=HERE/'alignment.json';alignments=json.loads(ap.read_text()) if ap.exists() else {}
if args.align:
 from vosk import Model,SetLogLevel
 SetLogLevel(-1);model=Model(args.model);spec=importlib.util.spec_from_file_location('qa',ROOT/'tools/math-film/qa-asr.py');qa=importlib.util.module_from_spec(spec);spec.loader.exec_module(qa)
book=pymupdf.open(ROOT/'books/riazi-5.pdf')
for m in items:
 p=m['page'];directory=OUT/m['id'];(directory/'a').mkdir(parents=True,exist_ok=True);(directory/'img').mkdir(parents=True,exist_ok=True)
 book[p-11].get_pixmap(matrix=pymupdf.Matrix(1.5,1.5),alpha=False).save(str(directory/'img'/f'p{p}.jpg'),jpg_quality=80)
 (directory/'anim.js').write_text((HERE/'anim.js').read_text())
 clips=[HERE/'audio'/f'p{p}-intro.mp3',HERE/'audio'/f'p{p}-solve.mp3'];cues=[];ends=[];samples=[np.zeros(12000,dtype='float32')];cursor=.5
 for i,path in enumerate(clips):
  a,sr=sf.read(path,dtype='float32',always_2d=True)
  if sr!=24000:raise ValueError(f'{path}: expected 24 kHz, got {sr}')
  a=a.mean(axis=1);cues.append(round(cursor,3));samples.append(a);cursor+=len(a)/sr;ends.append(round(cursor,3))
  if i==0:samples.append(np.zeros(28800,dtype='float32'));cursor+=1.2
 samples.append(np.zeros(9600,dtype='float32'))
 digest=hashlib.sha256(clips[0].read_bytes()+clips[1].read_bytes()).hexdigest()
 if args.align:
  subtitle_rows=[];maps={};ratios=[]
  for beat,(path,text) in enumerate(zip(clips,[m['intro'],m['solve']])):
   spoken=qa.recognize(model,ff,path);actual=[(token,w['start']) for w in spoken for token in qa.words(w['word'])];expected=qa.tokens(text)
   matcher=difflib.SequenceMatcher(None,[x[0] for x in expected],[x[0] for x in actual],autojunk=False);matched={}
   for block in matcher.get_matching_blocks():
    for i in range(block.size):matched[expected[block.a+i][1]]=actual[block.b+i][1]
   ratios.append(round(matcher.ratio(),3))
   def at(start,end):
    hits=[(k,v) for k,v in matched.items() if start<=k<end]
    if not hits:raise ValueError(f'{p}: no alignment for {text[start:end]}')
    return min(hits)[1]
   if beat==1:
    duration=sf.info(path).duration;maps={n:round(at(text.index(n),text.index(n)+len(n))/duration,5) for n in m['needles']}
   chunks=[]
   for sent in re.finditer(r'[^.؛!؟]+[.؛!؟]?',text):
    for word in re.finditer(r'\S+',sent.group()):
     a=sent.start()+word.start();b=sent.start()+word.end()
     if not chunks or chunks[-1][2]!=sent.start() or b-chunks[-1][0]>100:chunks.append([a,b,sent.start()])
     else:chunks[-1][1]=b
   for a,b,_ in chunks:subtitle_rows.append({'t':round(cues[beat]+at(a,b),2),'beat':beat,'s':text[a:b]})
   assert ''.join(x['s'] for x in subtitle_rows if x['beat']==beat).replace(' ','')==text.replace(' ','')
  alignments[m['id']]={'source_sha256':digest,'ratios':ratios,'motionTimes':{'1':maps},'subtitles':subtitle_rows}
 a=alignments[m['id']]
 if a['source_sha256']!=digest:raise ValueError(f'{p}: source audio changed; rerun --align')
 with tempfile.TemporaryDirectory() as d:
  wav=Path(d)/'a.wav';sf.write(wav,np.concatenate(samples),24000);subprocess.run([ff,'-v','error','-y','-i',str(wav),'-ac','1','-ar','24000','-b:a','32k','-map_metadata','-1',str(directory/'a/s01.mp3')],check=True)
 adur=round(sf.info(directory/'a/s01.mp3').duration,3)
 scene={'id':'s01','name':m['title'],'page':p,'img':f'p{p}','an':'reading','steps':m['steps'],'needles':m['needles'],'motionTimes':a['motionTimes'],'beats':[{'s':m['intro']},{'pause':m['question']},{'s':m['solve']}]}
 timeline={'id':'s01','adur':adur,'dur':round(adur+1.2,3),'cues':cues,'ends':ends,'pauses':[{'t':round(ends[0]+.35,3),'q':m['question'],'k':1}],'subtitles':a['subtitles']}
 data={'id':m['id'],'gameId':'math-film-'+m['id'],'title':'پیش‌نمایش '+m['title'],'chapter':m['chapter'],'pages':[p],'summary':'پیش‌نمایش منتشرنشدهٔ فرهنگ خواندن؛ نیازمند بازبینی صوتی و تصویری.','scenes':[scene],'timeline':[timeline]}
 (directory/'data.js').write_text('/* پیش‌نمایش منتشرنشده؛ صدا و همگامی نیازمند بازبینی است. */\nMATHFILM.data('+json.dumps(data,ensure_ascii=False,separators=(',',':'))+');\n')
 html=(ROOT/'tools/math-film/chapter3/preview/index.html').read_text().replace('nesbat78-preview',m['id']).replace('پیش‌نمایش فیلم حل تمرین نسبت — صفحه‌های ۷۸ و ۷۹','پیش‌نمایش '+m['title']).replace('ریاضی پنجم، فصل ۳: نسبت، تناسب و درصد',m['chapter']).replace('فعالیت‌های صفحه‌های ۷۸ و ۷۹ کتاب با تصویرهای رنگی و پویانمایی، قدم‌به‌قدم روی تابلو حل می‌شوند','این بخش فرهنگ خواندن کتاب با پرسش و توضیح روی تابلو مرور می‌شود').replace('پیش‌نمایش غیرمنتشرشدهٔ فیلم حل تمرین فعالیت‌های آغازین فصل سوم (نسبت) ریاضی پنجم، صفحه‌های ۷۸ و ۷۹؛ با توضیح مرحله‌ای، پویانمایی و مکث برای فکر کردن. آموزگار: مهدی شریفیان.','پیش‌نمایش غیرمنتشرشدهٔ '+m['title'])
 preview=HERE/str(p)/'preview';preview.mkdir(parents=True,exist_ok=True);(preview/'index.html').write_text(html.replace('<base href="../../../../games/">','<base href="../../../../../games/">'))
 print(p,'built; ASR match',a['ratios'])
if args.align:ap.write_text(json.dumps(alignments,ensure_ascii=False,indent=2)+'\n')
