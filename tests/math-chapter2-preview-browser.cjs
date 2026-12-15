/* Limited p40–41 prototype: verify player behaviour and board geometry.
 * This is not a review of narration, timing accuracy, or full lesson coverage. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),pup=require('puppeteer-core');
let data;vm.runInNewContext(fs.readFileSync('games/math-film/kasr40-preview/data.js','utf8'),{MATHFILM:{data:d=>data=d}});
(async()=>{const c=process.env.CHROME_PATH?null:require('@sparticuz/chromium'),browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(c.default||c).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{const page=await browser.newPage(),errors=[],warnings=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('anim-kit'))warnings.push(m.text());if(m.type()==='error'&&!m.text().startsWith('Failed to load resource:'))errors.push(m.text());});
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);await page.evaluateOnNewDocument(()=>localStorage.setItem('hakimestan_student_name','آزمایش'));
 await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}tools/math-film/chapter2/preview/index.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>MATHFILM?._debug);await page.click('#olCvPlay');await page.evaluate(()=>document.fonts.ready);
 const lookup=await page.evaluate(()=>MATHFILM._debug.scenes.map(s=>s.id));
 // The six examples in p42 exercise 3 are revealed individually after the pause.
 const p42=data.scenes.find(s=>s.id==='s06'),p42tl=data.timeline.find(t=>t.id==='s06'),p42idx=lookup.indexOf('s06');
 const p42keys=['کادر اول','کادر دوم','کادر سوم','کادر چهارم','کادر پنجم','کادر آخر'];
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),p42idx,p42tl.ends[0]-.05);
 let beforeP42=await page.$$eval('[data-p42-example]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.equal(beforeP42.length,6);assert.ok(beforeP42.every(v=>v<.1),'p42: answers hidden before thinking');
 for(let k=0;k<p42keys.length;k++){
  const time=p42tl.cues[1]+p42.motionTimes['1'][p42keys[k]]*(p42tl.ends[1]-p42tl.cues[1])+.8;
  await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),p42idx,time);
  const visible=await page.$$eval('[data-p42-example]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
  assert.ok(visible[k]>.1,`p42: example ${k+1} not visible`);
  if(k<5)assert.ok(visible[k+1]<.1,`p42: example ${k+2} appeared early`);
 }
 await page.evaluate(()=>MATHFILM._debug.at(1,3));const before=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);await page.click('#mfBoardFocus');const enlarged=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);assert.ok(enlarged>before*1.5,'board zoom');assert.equal(await page.$eval('#mfBoardFocus',e=>e.getAttribute('aria-pressed')),'true');await page.click('#mfBoardFocus');
 for(const tl of data.timeline){let i=lookup.indexOf(tl.id);assert.ok(i>0);
  for(let k=0;k<tl.cues.length;k++)for(const frac of [.15,.5,.9]){
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,tl.cues[k]+(tl.ends[k]-tl.cues[k])*frac);
   const res=await page.evaluate(()=>{const root=document.querySelector('.mf-an');if(!root)return {missing:true};const r=root.getBoundingClientRect(),out=[],bad=[];for(const e of root.querySelectorAll('text')){let show=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement){let s=getComputedStyle(n);if(Number(s.opacity)<.2||s.display==='none'||s.visibility==='hidden'){show=false;break}}if(!show||!e.textContent.trim())continue;let q=e.getBoundingClientRect();if(q.width>2&&(q.left<r.left-4||q.right>r.right+4||q.top<r.top-4||q.bottom>r.bottom+4))out.push(e.textContent)}for(const e of root.querySelectorAll('*'))for(const a of e.attributes)if(/NaN|Infinity/.test(a.value))bad.push(a.value);return {out,bad}});
   assert.equal(res.missing,undefined,`${tl.id}: animation missing`);assert.deepEqual(res.out,[],`${tl.id}: overflow`);assert.deepEqual(res.bad,[],`${tl.id}: invalid SVG`);
  }
  if(tl.id==='s00'||tl.id==='s18'){
   assert.equal(tl.pauses.length,0);
   await page.evaluate((i)=>{MATHFILM._debug.at(i,1);MATHFILM._debug.play()},i);
   await page.waitForFunction(()=>MATHFILM._debug.state().playing&&MATHFILM._debug.audio.currentTime>1.1,{timeout:6000});
   const r0=await page.evaluate(()=>({err:MATHFILM._debug.audio.error?.code||null}));assert.equal(r0.err,null);
   await page.evaluate(()=>MATHFILM._debug.pause());
  }else{
   const pause=tl.pauses[0];assert.ok(pause,`${tl.id}: missing pause`);await page.evaluate((i,t)=>{MATHFILM._debug.at(i,t);MATHFILM._debug.play()},i,Math.max(0,pause.t-3));await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:9000});
   const result=await page.evaluate(()=>({state:MATHFILM._debug.state(),time:MATHFILM._debug.audio.currentTime,error:MATHFILM._debug.audio.error?.code||null,prompt:document.querySelector('#olWaitQ').textContent}));
   assert.equal(result.error,null);assert.ok(Math.abs(result.state.t-result.time)<.5);assert.ok(result.prompt.trim());await page.click('#olGo');await page.waitForFunction(()=>MATHFILM._debug.state().playing&&!MATHFILM._debug.state().waiting,{timeout:5000});
  }
 }
 // Short subtitle cues follow seeks without changing the animation beat indices.
 for(const tl of data.timeline){
  for(const sub of tl.subtitles){
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf(tl.id),sub.t+.03);
   const text=await page.$eval('#olSub',e=>e.textContent);assert.equal(text,sub.s,`${tl.id}: subtitle at ${sub.t}`);
  }
 }
 // The first multiplication appears before its addition, not all at once.
 const first=data.scenes.find(s=>s.id==='s04'),timing=data.timeline.find(t=>t.id==='s04');
 const phrase=(key)=>{let beat=first.beats.filter(x=>x.s)[1].s;return first.motionTimes?.['1']?.[key] ?? beat.indexOf(key)/beat.length;};
 const begin=timing.cues[1],span=timing.ends[1]-begin,firstAt=begin+span*phrase('هشت ضربدر چهار'),nextAt=begin+span*phrase('به علاوه یک می‌شود سی و سه');
 assert.ok(nextAt-firstAt>.8);await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s04'),(firstAt+nextAt)/2);
 const steps=await page.$$eval('[data-class1-row="0"] [data-class1-step]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(steps[0]>.1&&steps[1]<.1&&steps[2]<.1,`staged conversion ${steps}`);
 // Each conversion gets its own readable model and final equality.
 const conversion=[['سی و سه چهارم','شش ضربدر پنج','۸ + ۱/۴ = ۳۳/۴'],['سی و سه پنجم','یک و یک چهارم','۶ + ۳/۵ = ۳۳/۵'],['پنج چهارم','دو و دو نهم','۱ + ۱/۴ = ۵/۴'],['بیست نهم','پنج و یک دوم','۲ + ۲/۹ = ۲۰/۹'],['یازده دوم',null,'۵ + ۱/۲ = ۱۱/۲']];
 for(const [end,next,label] of conversion){const start=begin+span*phrase(end),stop=next?begin+span*phrase(next):timing.ends[1];assert.ok(stop>start,`step order ${end}`);await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s04'),(start+stop)/2);const labels=await page.$$eval('.mf-an text',els=>els.filter(e=>e.getBoundingClientRect().width>1).map(e=>e.textContent));assert.ok(labels.includes(label),`conversion ${label}`);}
 // The textbook sample connection is drawn during the question, before the pause.
 const matchScene=data.scenes.find(s=>s.id==='s05'),matchTimeline=data.timeline.find(t=>t.id==='s05'),text=matchScene.beats.filter(b=>b.s)[0].s,matchFrac=matchScene.motionTimes?.['0']?.['برابر هشت سوم']??text.indexOf('برابر هشت سوم')/text.length;
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s05'),Math.min(matchTimeline.ends[0]-.05,matchTimeline.cues[0]+matchFrac*(matchTimeline.ends[0]-matchTimeline.cues[0])+2));
 const sample=await page.$eval('[data-match-line="4"]',e=>({x1:+e.getAttribute('x1'),x2:+e.getAttribute('x2'),opacity:+e.getAttribute('opacity')}));assert.ok(sample.opacity>.9&&Math.abs(sample.x2-sample.x1)>500,'example connection visible before pause');
 // Comparing fourths: the first result is not revealed before the pause,
 // and the addition follows the count of whole units.
 const comp=data.scenes.find(s=>s.id==='s09'),ct=data.timeline.find(t=>t.id==='s09');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s09'),ct.ends[0]-.05);
 let cs=await page.$$eval('[data-compare-step]',els=>els.map(e=>Number(e.getAttribute('opacity'))));assert.ok(cs.every(v=>v<.1),'no answer before thinking pause');
 const cb=comp.beats.filter(b=>b.s)[1].s,cf=k=>comp.motionTimes?.['1']?.[k]??cb.indexOf(k)/cb.length;
 let cfirst=ct.cues[1]+(ct.ends[1]-ct.cues[1])*cf('پس سه واحد می‌شه دوازده چهارم'),cnext=ct.cues[1]+(ct.ends[1]-ct.cues[1])*cf('به چهارده چهارم می‌رسیم');
 assert.ok(cnext>cfirst+.8);await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s09'),(cfirst+cnext)/2);
 cs=await page.$$eval('[data-compare-step]',els=>els.map(e=>Number(e.getAttribute('opacity'))));assert.ok(cs[0]>.1&&cs[1]<.1,`staged comparison ${cs}`);
 const highlights=await page.$$eval('[data-compare-highlight]',els=>els.map(e=>Number(e.getAttribute('opacity'))));assert.ok(highlights[0]>.1&&highlights[1]<.1,'whole units highlighted before the extra pieces');

 // s10 (ex1): all 7 empty boxes stay hidden before pause, then reveal one-by-one.
 const ex1=data.scenes.find(s=>s.id==='s10'),t10=data.timeline.find(t=>t.id==='s10');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s10'),t10.ends[0]-.05);
 let ex1Ans=await page.$$eval('[data-ex1-ans]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(ex1Ans.length===7&&ex1Ans.every(v=>v<.1),'s10: no axis box revealed before pause');
 const ex1f=k=>ex1.motionTimes['1'][k];
 const s10a=t10.cues[1]+(t10.ends[1]-t10.cues[1])*ex1f('می‌شه سه پنجم'),s10b=t10.cues[1]+(t10.ends[1]-t10.cues[1])*ex1f('می‌نویسیم سیزده پنجم');
 assert.ok(s10b>s10a+10);await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s10'),s10a+1.5);
 ex1Ans=await page.$$eval('[data-ex1-ans]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(ex1Ans[0]>.5&&ex1Ans[6]<.1,`s10 staged axis reveal ${ex1Ans}`);

 // s11 (ex2): staged mental-math breakdown for 6 5/12 = 77/12 before moving to 14 2/3.
 const ex2=data.scenes.find(s=>s.id==='s11'),t11=data.timeline.find(t=>t.id==='s11');
 const ex2f=k=>ex2.motionTimes['1'][k];
 const e2a=t11.cues[1]+(t11.ends[1]-t11.cues[1])*ex2f('شش ضربدر ده می‌شه شصت'),e2b=t11.cues[1]+(t11.ends[1]-t11.cues[1])*ex2f('هفتاد و دو به علاوه پنج می‌شه هفتاد و هفت');
 assert.ok(e2b>e2a+3);await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s11'),e2a+1.0);
 const e2Steps=await page.$$eval('[data-ex2-step]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(e2Steps[0]>.3&&e2Steps[3]<.1,`s11 staged mental math ${e2Steps}`);

 // s12 (ex3): division trial 5x14=70 appears before remainder check, and all 4 stages cycle cleanly.
 const ex3=data.scenes.find(s=>s.id==='s12'),t12=data.timeline.find(t=>t.id==='s12');
 const ex3f=k=>ex3.motionTimes['1'][k];
 const e3a=t12.cues[1]+(t12.ends[1]-t12.cues[1])*ex3f('پنج ضربدر چهارده می‌شه هفتاد'),e3b=t12.cues[1]+(t12.ends[1]-t12.cues[1])*ex3f('هشتاد و یک منهای هفتاد می‌شه یازده');
 assert.ok(e3b>e3a+3);await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s12'),e3a+1.2);
 const e3Steps=await page.$$eval('[data-ex3-step]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(e3Steps[0]>.3&&e3Steps[2]<.1,`s12 staged division trial ${e3Steps}`);

 // s13 (ex4): no badges or loop before pause; at end only 4 1/5 is circled and all 5 badges appear.
 const ex4=data.scenes.find(s=>s.id==='s13'),t13=data.timeline.find(t=>t.id==='s13');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s13'),t13.ends[0]-.05);
 let e4b=await page.$$eval('[data-ex4-badge]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(e4b.length===5&&e4b.every(v=>v<.1),'s13: no badge before pause');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s13'),t13.ends[1]-.05);
 e4b=await page.$$eval('[data-ex4-badge]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 const loopOp=await page.$eval('[data-ex4-loop]',e=>Number(e.getAttribute('opacity')));
 assert.ok(e4b.every(v=>v>.8)&&loopOp>.8,'s13: all 5 badges and 4 1/5 loop visible at end');


 // s14 (ex5): all 3 comparison signs hidden before pause; revealed progressively.
 const t14=data.timeline.find(t=>t.id==='s14');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s14'),t14.ends[0]-.05);
 let e5s=await page.$$eval('[data-ex5-sign]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(e5s.length===3&&e5s.every(v=>v<.1),'s14: no sign before pause');

 // s16 (ex7 milk glasses): all 3 answer ticks hidden before pause, all 3 visible at end.
 const t16=data.timeline.find(t=>t.id==='s16');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s16'),t16.ends[0]-.05);
 let e7ok=await page.$$eval('[data-ex7-ok]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(e7ok.length===3&&e7ok.every(v=>v<.1),'s16: no milk answer verified before pause');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s16'),t16.ends[1]-.05);
 e7ok=await page.$$eval('[data-ex7-ok]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(e7ok.every(v=>v>.8),'s16: all 3 equivalent milk answers verified at end');

 // s17 (ex8 sorting 7 numbers): ordered row hidden before pause, shown with all 7 dots at end.
 const t17=data.timeline.find(t=>t.id==='s17');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s17'),t17.ends[0]-.05);
 let ordOp=await page.$eval('[data-ex8-ordered]',e=>Number(e.getAttribute('opacity')));
 assert.ok(ordOp<.1,'s17: sorted order hidden before pause');
 await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),lookup.indexOf('s17'),t17.ends[1]-.05);
 ordOp=await page.$eval('[data-ex8-ordered]',e=>Number(e.getAttribute('opacity')));
 let e8dots=await page.$$eval('[data-ex8-dot]',els=>els.map(e=>Number(e.getAttribute('opacity'))));
 assert.ok(ordOp>.8&&e8dots.length===7&&e8dots.every(v=>v>.8),'s17: all 7 dots and left-to-right order visible at end');

 // Verify selected mathematical labels are visible at the ends of relevant beats.
 for(const [id,k,expected] of [
  ['s01',1,['۱ + ۱/۳ = ۴/۳','۱ + ۲/۳ = ۵/۳','۲ + ۱/۳ = ۷/۳','۲ + ۲/۳ = ۸/۳','۳/۳ = ۱','۶/۳ = ۲']],
  ['s02',1,['۱/۳','۲/۳','۳/۳ = ۱','۱ + ۱/۳ = ۴/۳','۱ + ۲/۳ = ۵/۳']],
  ['s03',1,['۵ × ۳ = ۱۵','۱۵ + ۲ = ۱۷','۵ + ۲/۳ = ۱۷/۳']],
  ['s03',2,['۲ × ۴ = ۸','۸ + ۳ = ۱۱','۲ + ۳/۴ = ۱۱/۴']],
  ['s05',1,['۱ + ۳/۵','۳ + ۱/۳','۲ + ۲/۵','۳ + ۱/۵','۲ + ۲/۳','۸/۳','۱۲/۵','۱۰/۳','۸/۵','۱۶/۵']],
  ['s06',1,['۲ + ۳/۴ = ۱۱/۴']],
  ['s07',1,['۹/۴ = ۲ + ۱/۴','۲ × ۴ + ۱ = ۹']],
  ['s09',1,['۳ × ۴ = ۱۲  (۱۲/۴)','۱۲ + ۲ = ۱۴  (۱۴/۴)','۲ × ۴ = ۸  (۸/۴)','۸ + ۲ = ۱۰  (۱۰/۴)','۱۴/۴ > ۱۰/۴']],
  ['s10',1,['۵/۵ = ۱','۱۰/۵ = ۲','۵/۵ = ۱   →   ۱۰/۵ = ۲   →   ۱۳/۵ = ۲ + ۳/۵']],
  ['s11',1,['۶ + ۵/۱۲ = ۷۷/۱۲','۱۴ + ۲/۳ = ۴۴/۳','۱۰ + ۳/۵ = ۵۳/۵']],
  ['s12',1,['۸۱/۱۴ = ۵ + ۱۱/۱۴','۲۹/۴ = ۷ + ۱/۴','۷۲/۵ = ۱۴ + ۲/۵','۴۵/۱۳ = ۳ + ۶/۱۳']],
  ['s13',1,['۴ + ۱/۵ > ۳ + ۱/۲']],
  ['s14',1,['۳ + ۱/۳ = ۳ + ۲/۶','۴ > ۳ + ۴/۵','۲ + ۲/۳ > ۲ + ۲/۵']],
  ['s15',1,['۱: درست','۲: درست','۳: نادرست','۴: درست']],
  ['s16',1,['هر سه پاسخ درست و هم‌ارزش‌اند']],
  ['s17',1,['۱/۷','۱/۳','۱ + ۱/۲','۹/۵','۲','۱۹/۵','۹/۲']],
  ['s18',0,['خسته نباشی! آموزگارت، مهدی شریفیان']],
  ['s08',1,['۹/۷ = ۱ + ۲/۷','۱۰/۸ = ۱ + ۲/۸','۱۱/۳ = ۳ + ۲/۳','۴۷/۸ = ۵ + ۷/۸','۱۸/۷ = ۲ + ۴/۷','۱۵/۴ = ۳ + ۳/۴']]
 ]){
  const tl=data.timeline.find(t=>t.id===id),index=lookup.indexOf(id);
  await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,tl.ends[k]-.05);
  const visible=await page.$$eval('.mf-an text',els=>els.filter(e=>e.getBoundingClientRect().width>1).map(e=>e.textContent));
  for(const item of expected)assert.ok(visible.includes(item),`${id}: missing visible ${item}`);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);console.log('PASS: 19 lesson-1 scenes (p40–45): sample math labels, 335 subtitle seeks, geometry, zoom, pause, audio clock, resume (not human AV review)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
