/* Unlisted preview browser check for Chapter 2 Lesson 5: ضرب مخلوط و ساده‌کردن (pages 66–71, 10 scenes).
 * Verifies audio clock, thinking pauses, geometry, zoom, subtitle seeks, bidi safety, and staged math reveals.
 * Not a human AV review. */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),vm=require('node:vm'),pup=require('puppeteer-core');
let data;vm.runInNewContext(fs.readFileSync('games/math-film/makhlut66-preview/data.js','utf8'),{MATHFILM:{data:d=>data=d}});
const sourceMotion=JSON.parse(fs.readFileSync('tools/math-film/chapter2/makhlut66/motion-times.json','utf8'));
const previewSource=JSON.parse(fs.readFileSync('tools/math-film/chapter2/makhlut66/preview-data.json','utf8'));
const review=JSON.parse(fs.readFileSync('tools/math-film/review/chapter2-makhlut66-s01-asr.json','utf8'));
(async()=>{
 const c=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(c.default||c).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[],warnings=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='warn'&&m.text().includes('anim-kit'))warnings.push(m.text());if(m.type()==='error'&&!m.text().startsWith('Failed to load resource:'))errors.push(m.text());});
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await page.setBypassServiceWorker(true);
  await page.evaluateOnNewDocument(()=>localStorage.setItem('hakimestan_student_name','آزمایش'));
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}tools/math-film/chapter2/makhlut66/preview/index.html`,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>MATHFILM?._debug);
  await page.click('#olCvPlay');
  await page.evaluate(()=>document.fonts.ready);
  const lookup=await page.evaluate(()=>MATHFILM._debug.scenes.map(s=>s.id));
  await page.evaluate(()=>MATHFILM._debug.at(1,3));
  const before=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);
  await page.click('#mfBoardFocus');
  const enlarged=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);
  assert.ok(enlarged>before*1.5,'board zoom');
  await page.click('#mfBoardFocus');

  for(const tl of data.timeline){
   const idx=lookup.indexOf(tl.id);assert.ok(idx>0);
   for(let k=0;k<tl.cues.length;k++)for(const frac of [.15,.5,.9]){
    await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),idx,tl.cues[k]+(tl.ends[k]-tl.cues[k])*frac);
    const res=await page.evaluate(()=>{const root=document.querySelector('.mf-an');if(!root)return {missing:true};const r=root.getBoundingClientRect(),out=[],bad=[],mixed=[];for(const e of root.querySelectorAll('text')){const txt=e.textContent||'';if(/[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/.test(txt)&&/\//.test(txt))mixed.push(txt);let show=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement){let s=getComputedStyle(n);if(Number(s.opacity)<.2||s.display==='none'||s.visibility==='hidden'){show=false;break}}if(!show||!txt.trim())continue;let q=e.getBoundingClientRect();if(q.width>2&&(q.left<r.left-4||q.right>r.right+4||q.top<r.top-4||q.bottom>r.bottom+4))out.push(txt)}for(const e of root.querySelectorAll('*'))for(const a of e.attributes)if(/NaN|Infinity/.test(a.value))bad.push(a.value);return {out,bad,mixed}});
    assert.equal(res.missing,undefined,`${tl.id}: animation missing`);
    assert.deepEqual(res.out,[],`${tl.id}: overflow`);
    assert.deepEqual(res.bad,[],`${tl.id}: invalid SVG`);
    assert.deepEqual(res.mixed,[],`${tl.id}: mixed Persian+slash bidi risk`);
   }
   if(tl.pauses.length){
    const pause=tl.pauses[0];
    await page.evaluate((i,t)=>{MATHFILM._debug.at(i,t);MATHFILM._debug.play()},idx,Math.max(0,pause.t-3));
    await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:9000});
    const r=await page.evaluate(()=>({state:MATHFILM._debug.state(),time:MATHFILM._debug.audio.currentTime,error:MATHFILM._debug.audio.error?.code||null,prompt:document.querySelector('#olWaitQ').textContent}));
    assert.equal(r.error,null);assert.ok(Math.abs(r.state.t-r.time)<.5);assert.ok(r.prompt.trim());
    await page.click('#olGo');await page.waitForFunction(()=>MATHFILM._debug.state().playing&&!MATHFILM._debug.state().waiting,{timeout:5000});
   }
  }
  for(const tl of data.timeline){
   for(const sub of tl.subtitles){
    await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf(tl.id),sub.t+.03);
    assert.equal(await page.$eval('#olSub',e=>e.textContent),sub.s,`${tl.id}: subtitle at ${sub.t}`);
   }
  }
  const t1=data.timeline.find(t=>t.id==='s01'),s1=data.scenes.find(s=>s.id==='s01'),s1Index=lookup.indexOf('s01');
  await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),s1Index,0);
  await page.waitForFunction(()=>Number.isFinite(MATHFILM._debug.audio.duration)&&MATHFILM._debug.audio.duration>100);
  const audio=await page.evaluate(()=>({duration:MATHFILM._debug.audio.duration,src:MATHFILM._debug.audio.currentSrc,error:MATHFILM._debug.audio.error?.code||null}));
  assert.ok(Math.abs(audio.duration-t1.adur)<.1,`s01: audio duration ${audio.duration} matches declared ${t1.adur}`);
  assert.match(audio.src,/math-film\/makhlut66-preview\/a\/s01\.mp3$/);
  assert.equal(audio.error,null);
  assert.equal(review.scene,'makhlut66-preview/s01');
  assert.equal(review.durationSeconds,t1.adur);
  assert.equal(review.decodedSignalCheck.sampleRateHz,24000);
  assert.equal(review.decodedSignalCheck.channels,1);
  assert.equal(review.decodedSignalCheck.samplesAtOrAbove0_999,0,'decoded audio has no samples near digital clipping');
  assert.ok(review.decodedSignalCheck.samplePeakDbfs<0,'sample peak remains below full scale');
  assert.ok(review.warning.includes('not human listening'),'ASR report must not be presented as human review');
  assert.equal(review.humanReviewCues.length,3,'ASR ambiguities and a key AV cue are queued for manual listening');
  assert.ok(review.humanReviewCues.some(cue=>cue.audioSeconds===15.66&&cue.asrPhrase.includes('سی')),'s01 spoken-number ambiguity remains explicitly flagged');
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(review.audioPath)).digest('hex'),review.audioSha256,'ASR report is tied to the exact preview audio');
  assert.equal(review.audioSha256,'488361b0d74a3f0e74469f4f00ea71757c4d5471e0dc658a10bee2cb78adc6cf');
  const sourceDigest=crypto.createHash('sha256').update(Buffer.concat(['p66-act-intro','p66-act-solve'].map(id=>fs.readFileSync(`tools/math-film/chapter2/makhlut66/audio/${id}.mp3`)))).digest('hex');
  assert.equal(sourceMotion.s01.source_sha256,sourceDigest,'s01 motion calibration belongs to the current source narration');
  const sourcePreviewScene=previewSource.scenes.find(scene=>scene.id==='s01');
  assert.ok(sourcePreviewScene,'s01 generated preview data is present');
  await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),s1Index,t1.ends[0]-.05);
  assert.ok((await page.$$eval('[data-m66-res]',els=>els.map(e=>Number(e.getAttribute('opacity'))))).every(v=>v<.1),'s01: answers hidden before pause');

  const anchorTime=needle=>t1.cues[1]+s1.motionTimes['1'][needle]*(t1.ends[1]-t1.cues[1]);
  assert.equal(review.motionAnchors.length,Object.keys(s1.motionTimes['1']).length,'s01 ASR report covers every calibrated motion cue');
  for(const row of review.motionAnchors){
   assert.ok(Object.hasOwn(s1.motionTimes['1'],row.phrase),`s01: missing motion anchor ${row.phrase}`);
   assert.equal(s1.motionTimes['1'][row.phrase],sourceMotion.s01.motionTimes['1'][row.phrase],`s01: ${row.phrase} built data matches the editable source`);
   assert.equal(s1.motionTimes['1'][row.phrase],sourcePreviewScene.motionTimes['1'][row.phrase],`s01: ${row.phrase} matches the generated JSON preview`);
   assert.ok(Math.abs(anchorTime(row.phrase)-row.plannedSeconds)<.02,`s01: ${row.phrase} report and scene data agree`);
   assert.ok(Math.abs(row.plannedSeconds-row.voskEstimatedSeconds)<=.08,`s01: ${row.phrase} motion cue tracks approximate ASR onset`);
  }
  const opacity=async selector=>page.$eval(selector,e=>Number(e.getAttribute('opacity')||e.parentElement?.getAttribute('opacity')||'1'));
  const seek=async t=>{await page.evaluate((i,time)=>MATHFILM._debug.at(i,time),s1Index,t);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));};
  const resultAt=anchorTime('شصت و پنج هشتم');
  await seek(resultAt-.25);
  assert.ok(await opacity('[data-m66-res]')<.1,'s01: the product is not revealed before its spoken answer');
  await seek(resultAt+.7);
  assert.ok(await opacity('[data-m66-res]')>.9,'s01: the product is revealed at its spoken answer');
  const areaAt=anchorTime('شش مربع کامل');
  await seek(areaAt-.25);
  assert.equal(await page.$eval('.mf-an text',els=>[...document.querySelectorAll('.mf-an text')].find(e=>e.textContent.includes('۳ × ۲ = ۶'))?.parentElement?.getAttribute('opacity')),'0.000','s01: area model waits for the spoken six-square cue');
  await seek(areaAt+.7);
  assert.equal(await page.$eval('.mf-an text',()=>[...document.querySelectorAll('.mf-an text')].find(e=>e.textContent.includes('۳ × ۲ = ۶'))?.parentElement?.getAttribute('opacity')),'1.000','s01: six-square region appears at its spoken cue');
  const cornerAt=anchorTime('گوشهٔ رنگی کوچک');
  await seek(cornerAt-.25);
  assert.equal(await page.$eval('.mf-an rect[fill="#f783ac"]',e=>e.parentElement.getAttribute('opacity')),'0.000','s01: colored corner waits for its spoken explanation');
  await seek(cornerAt+.7);
  assert.equal(await page.$eval('.mf-an rect[fill="#f783ac"]',e=>e.parentElement.getAttribute('opacity')),'1.000','s01: colored corner appears at its spoken explanation');
  const sumAt=anchorTime('شش به علاوه دو می‌شود هشت');
  await seek(sumAt-.25);
  assert.equal(await page.$eval('.mf-an text',()=>[...document.querySelectorAll('.mf-an text')].find(e=>e.textContent.replace(/[\\u2066-\\u2069]/g,'').includes('۶ + ۳/۲ + ۱/۲ + ۱/۸'))?.parentElement?.getAttribute('opacity')),'0.000','s01: final sum waits for the spoken calculation');
  await seek(sumAt+.7);
  assert.equal(await page.$eval('.mf-an text',()=>[...document.querySelectorAll('.mf-an text')].find(e=>e.textContent.replace(/[\\u2066-\\u2069]/g,'').includes('۶ + ۳/۲ + ۱/۲ + ۱/۸'))?.parentElement?.getAttribute('opacity')),'1.000','s01: final sum appears at the spoken calculation');

  for(const [id,beatIdx,expected] of [
   ['s00',0,['۶۵/۸ = ۸ + ۱/۸','۲/۷ × ۷/۴ = ۱/۲','۵۱ + ۳/۱۶ ≈ ۵۰']],
   ['s01',1,['۵/۲ × ۱۳/۴ = ۶۵/۸','۸ + ۱/۸']],
   ['s02',1,['۳۵/۱۲ = ۲ + ۱۱/۱۲','۴۹/۵ = ۹ + ۴/۵','۱۴۵/۳ = ۴۸ + ۱/۳']],
   ['s03',1,['۱/۲ × ۲/۵ = ۱/۵','۱/۳ × ۳/۴ = ۱/۴','۲/۳ × ۳/۵ = ۲/۵']],
   ['s04',1,['۲/۴ = ۱/۲','۸/۲ = ۴','۲۳/۴ = ۵ + ۳/۴']],
   ['s05',1,['۱۸/۳۰ = ۳/۵','۲/۵  ,  ۳/۵','۴/۳  ,  ۶/۷']],
   ['s06',1,['۴۸/۵۶ = ۶/۷','۱/۴  ,  ۳/۲۸  ,  ۲۷/۱۰','۹/۱۲ = ۳/۴']],
   ['s07',1,['۱۲ + ۱/۱۰  ,  ۲ + ۴/۵','۱۰ × ۵ = ۵۰','۵۱ + ۳/۱۶']],
   ['s08',1,['۵/۸ ≈ ۱/۲','۳۰/۴۰ = ۳/۴','۱۵/۸  ,  ۱۶/۲۱']],
   ['s09',0,['خسته نباشی!','آموزگارت، مهدی شریفیان']]
  ]){
   const tl=data.timeline.find(t=>t.id===id);
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf(id),tl.ends[beatIdx]-.05);
   const vis=await page.$$eval('.mf-an text',els=>els.filter(e=>e.getBoundingClientRect().width>1).map(e=>e.textContent.replace(/[\u2066-\u2069]/g,'')));
   for(const item of expected)assert.ok(vis.includes(item),`${id}: missing ${item}`);
  }
  assert.ok(!fs.readFileSync('math-learning.html','utf8').includes('makhlut66-preview'),'unlisted preview not published');
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
  console.log('PASS: 10 makhlut66 preview scenes (p66–71): 222 subtitle seeks, s01 audio/hash, 11 ASR-timed motion cues, staged reveals, geometry, zoom, 8 pauses, audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
