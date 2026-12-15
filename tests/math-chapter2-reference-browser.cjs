/* Reference smoke test: scene rendering and one actual pause/resume in each
 * program. Does not assess pedagogy, all interactions or human audio quality. */
'use strict';
const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const c=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH||await(c.default||c).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});let beats=0,scenes=0;
 try{
  for(const n of [88,90]){
   const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().startsWith('Failed to load resource:'))errors.push(m.text());});
   await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
   await page.evaluateOnNewDocument(()=>{localStorage.setItem('hakimestan_student_name','آزمایش');const A=window.Audio;window.__refAudios=[];window.Audio=function(...args){const a=new A(...args);window.__refAudios.push(a);return a};window.Audio.prototype=A.prototype;});
   await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/riazi5-p${n}.html`,{waitUntil:'domcontentloaded'});await page.waitForSelector('#olCvPlay');await page.click('#olCvPlay');
   const data=await page.evaluate(()=>{let d=OLOOM._state().D;return {timeline:d.timeline.scenes,names:d.scenes.map(s=>s.name)};});
   for(let i=0;i<data.timeline.length;i++){
    const tl=data.timeline[i];scenes++;
    for(let k=0;k<tl.cues.length;k++){
     await page.evaluate((i,t)=>OLOOM._go(i,t),i,(tl.cues[k]+tl.ends[k])/2);
     const info=await page.evaluate(()=>{const root=document.querySelector('#olStage'),invalid=[];for(const e of root.querySelectorAll('svg *'))for(const a of e.attributes)if(/(?:NaN|Infinity)/.test(a.value))invalid.push(a.name+'='+a.value);return {invalid,subtitle:document.querySelector('#olSub').textContent.trim()};});
     assert.deepEqual(info.invalid,[],`${n}/${data.names[i]} beat ${k}: invalid SVG`);assert.ok(info.subtitle,`${n}/${data.names[i]} beat ${k}: empty subtitle`);beats++;
    }
   }
   const index=data.timeline.findIndex(s=>s.pauses.length);assert.ok(index>=0);
   await page.evaluate((i,t)=>OLOOM._go(i,t),index,Math.max(0,data.timeline[index].pauses[0].s-4));
   if(!await page.evaluate(()=>OLOOM._state().playing)) await page.click('#olPlay');
   await page.waitForFunction(()=>document.querySelector('#olWait').classList.contains('on'),{timeout:20000});
   const state=await page.evaluate(()=>{let a=__refAudios.filter(x=>/\/a\/s\d+\.mp3/.test(x.src)).at(-1);return {q:document.querySelector('#olWaitQ').textContent,paused:a?.paused,error:a?.error?.code||null}});
   assert.ok(state.q);assert.equal(state.paused,true);assert.equal(state.error,null);
   await page.click('#olGo');await page.waitForFunction(()=>{const a=__refAudios.filter(x=>/\/a\/s\d+\.mp3/.test(x.src)).at(-1);return OLOOM._state().playing&&a&&!a.paused&&!a.error},{timeout:8000});
   assert.deepEqual(errors,[],`${n}: runtime errors`);await page.close();
  }
  console.log(`PASS: ${scenes} reference scenes, ${beats} spoken midpoints and pause/audio/resume in each (not human AV review)`);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
