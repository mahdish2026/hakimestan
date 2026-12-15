/* Unlisted preview browser check for Chapter 2 Lesson 3: ضرب کسرها (pages 53–58, 11 scenes).
 * Verifies audio clock, 9 thinking pauses, geometry, zoom, 196 subtitle seeks, bidi safety, and staged math reveals.
 * Not a human AV review. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),pup=require('puppeteer-core');
let data;vm.runInNewContext(fs.readFileSync('games/math-film/zarb53-preview/data.js','utf8'),{MATHFILM:{data:d=>data=d}});
(async()=>{
 const c=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(c.default||c).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[],warnings=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('anim-kit'))warnings.push(m.text());if(m.type()==='error'&&!m.text().startsWith('Failed to load resource:'))errors.push(m.text());});
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await page.setBypassServiceWorker(true);
  await page.evaluateOnNewDocument(()=>localStorage.setItem('hakimestan_student_name','آزمایش'));
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}tools/math-film/chapter2/zarb53/preview/index.html`,{waitUntil:'domcontentloaded'});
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
  const t1=data.timeline.find(t=>t.id==='s01');
  await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s01'),t1.ends[0]-.05);
  assert.ok((await page.$$eval('[data-z53-res]',els=>els.map(e=>Number(e.getAttribute('opacity'))))).every(v=>v<.1),'s01: answers hidden before pause');

  for(const [id,beatIdx,expected] of [
   ['s00',0,['درس سوم فصل دوم: ضرب کسرها (صفحه‌های ۵۳ تا ۵۸)']],
   ['s01',1,['۸ × ۱/۲ = ۴','۴ × ۱/۳ = ۱ + ۱/۳']],
   ['s02',1,['۵ × ۱/۲ = ۲ + ۱/۲','۴ × ۲/۳ = ۲ + ۲/۳','۳ × ۳/۴ = ۲ + ۱/۴']],
   ['s03',1,['۶ + ۳/۴','۵/۸','۲ + ۴/۵','۲ + ۲/۳']],
   ['s04',1,['۳ + ۱/۵','۲/۳ × ۱۲ = ۸']],
   ['s05',1,['۲/۳ × ۱۲ = ۸','۱/۲ × ۸ = ۴']],
   ['s06',1,['۴/۵ × ۲/۳ = ۸/۱۵','۱/۴']],
   ['s07',1,['۱/۱۰','۲۵۰۰ > ۲۱۰۰','۷/۲۰']],
   ['s08',1,['۱/۵','۶/۲۵','۵۰ > ۳۰']],
   ['s09',1,['۲/۳ × ۶ = ۴','۱/۲ × ۳/۵ = ۳/۱۰']],
   ['s10',0,['خسته نباشی!','آموزگارت، مهدی شریفیان']]
  ]){
   const tl=data.timeline.find(t=>t.id===id);
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf(id),tl.ends[beatIdx]-.05);
   const vis=await page.$$eval('.mf-an text',els=>els.filter(e=>e.getBoundingClientRect().width>1).map(e=>e.textContent.replace(/[\u2066-\u2069]/g,'')));
   for(const item of expected)assert.ok(vis.includes(item),`${id}: missing ${item}`);
  }
  assert.ok(!fs.readFileSync('math-learning.html','utf8').includes('zarb53-preview'),'unlisted preview not published');
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
  console.log('PASS: 11 zarb53 preview scenes (p53–58): 196 subtitle seeks, bidi guard, geometry, zoom, 9 pauses, audio clock, resume (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
