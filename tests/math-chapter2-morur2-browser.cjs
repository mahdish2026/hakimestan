/* Unlisted preview browser check for Chapter 2 Review & Puzzle: مرور فصل دوم (pages 72–76, 9 scenes).
 * Verifies audio clock, thinking pauses, geometry, zoom, subtitle seeks, bidi safety, and staged math reveals.
 * Not a human AV review. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),pup=require('puppeteer-core');
let data;vm.runInNewContext(fs.readFileSync('games/math-film/morur2-preview/data.js','utf8'),{MATHFILM:{data:d=>data=d}});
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
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}tools/math-film/chapter2/morur2/preview/index.html`,{waitUntil:'domcontentloaded'});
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
    const res=await page.evaluate(()=>{const root=document.querySelector('.mf-an');if(!root)return {missing:true};const r=root.getBoundingClientRect(),out=[],bad=[],mixed=[],latin=[];for(const e of root.querySelectorAll('text')){const txt=e.textContent||'';if(/[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/.test(txt)&&/\//.test(txt))mixed.push(txt);if(/[A-Za-z0-9]/.test(txt))latin.push(txt);let show=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement){let s=getComputedStyle(n);if(Number(s.opacity)<.2||s.display==='none'||s.visibility==='hidden'){show=false;break}}if(!show||!txt.trim())continue;let q=e.getBoundingClientRect();if(q.width>2&&(q.left<r.left-4||q.right>r.right+4||q.top<r.top-4||q.bottom>r.bottom+4))out.push(txt)}for(const e of root.querySelectorAll('*'))for(const a of e.attributes)if(/NaN|Infinity/.test(a.value))bad.push(a.value);return {out,bad,mixed,latin}});
    assert.equal(res.missing,undefined,`${tl.id}: animation missing`);
    assert.deepEqual(res.out,[],`${tl.id}: overflow`);
    assert.deepEqual(res.bad,[],`${tl.id}: invalid SVG`);
    assert.deepEqual(res.mixed,[],`${tl.id}: mixed Persian+slash bidi risk`);
    assert.deepEqual(res.latin,[],`${tl.id}: stray English/ASCII char`);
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
  // Page 75's dated sidebar is presented between the puzzle and reading section.
  const p75scene=data.scenes.find(s=>s.id==='s07'),p75tl=data.timeline.find(t=>t.id==='s07');
  const atFact=p75tl.cues[1]+p75scene.motionTimes['1']['بخش آیا می‌دانید']*(p75tl.ends[1]-p75tl.cues[1])+1;
  await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s07'),atFact);
  const sidebar=await page.$eval('[data-p75-fact]',el=>({opacity:Number(el.getAttribute('opacity')),text:el.textContent}));
  assert.ok(sidebar.opacity>.9&&sidebar.text.includes('۱۳۹۳')&&sidebar.text.includes('۳/۵')&&sidebar.text.includes('بهنام محمدی'));
  for(const [id,beatIdx,expected] of [
   ['s00',0,['۴/۸ = ۱/۲  ,  ۷/۶ > ۱','۱۲/۵ × ۲۰/۳ = ۱۶','۱۰۰/۴۰۲ = ۵۰/۲۰۱']],
   ['s01',1,['۳ ÷ ۵ = ۳/۵','۱/۲ + ۲/۳ = ۳/۶ + ۴/۶ = ۷/۶ = ۱ + ۱/۶ > ۱','۴/۸ = ۱/۲']],
   ['s02',1,['(۵ + ۳/۴) + (۲ + ۱/۴) = ۷ + ۴/۴ = ۷ + ۱ = ۸','۱ + ۷/۱۲ = ۱۹/۱۲','۷ + ۴/۴ = ۸']],
   ['s03',1,['(۱ + ۱/۴) − ۱/۳ = ۱۵/۱۲ − ۴/۱۲ = ۱۱/۱۲','۱/۲ × ۳/۴ = ۳/۸','□ < ۳/۲']],
   ['s04',1,['۱۶/۵ × ۱۳/۶ = (۸ × ۱۳) / (۵ × ۳) = ۱۰۴/۱۵ = ۶ + ۱۴/۱۵','۹/۲ × ۵/۹ = ۵/۲ = ۲ + ۱/۲','۱۲/۵ × ۲۰/۳ = ۴ × ۴ = ۱۶']],
   ['s05',1,['(۹ + ۱/۶) + ۵/۶ = ۱۰','۴ + ۳/۱۰','۵ + ۱/۲']],
   ['s06',1,['(۲ + ۱/۳) + ۲/۳ = ۳','۵/۹ = ۵ ÷ ۹','(۲ + ۲/۳) − ۱/۳ = ۲ + ۱/۳']],
   ['s07',1,['محمدبن‌موسی خوارزمی','محمدبن حصار — ابداع‌کنندهٔ خط کسری','۱۰۰/۴۰۲ = ۵۰/۲۰۱']],
   ['s08',0,['خسته نباشی!','آموزگارت، مهدی شریفیان']]
  ]){
   const tl=data.timeline.find(t=>t.id===id);
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf(id),tl.ends[beatIdx]-.05);
   const vis=await page.$$eval('.mf-an text',els=>els.filter(e=>e.getBoundingClientRect().width>1).map(e=>e.textContent.replace(/[\u2066-\u2069]/g,'')));
   for(const item of expected)assert.ok(vis.includes(item),`${id}: missing ${item}`);
  }
  assert.ok(!fs.readFileSync('math-learning.html','utf8').includes('morur2-preview'),'unlisted preview not published');
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
  console.log('PASS: 9 morur2 preview scenes (full p72–76): 208 subtitle seeks, bidi guard, geometry, zoom, 7 pauses, audio clock, resume (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
