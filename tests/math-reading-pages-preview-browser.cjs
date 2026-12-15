/* Browser smoke test for unlisted previews; not human AV review. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),p=require('puppeteer-core');
const items=JSON.parse(fs.readFileSync('tools/math-film/reading-pages/manifest.json','utf8'));
(async()=>{
 const chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');const browser=await p.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{for(const m of items){
  let data;vm.runInNewContext(fs.readFileSync(`games/math-film/${m.id}/data.js`,'utf8'),{MATHFILM:{data:x=>data=x}});
  const page=await browser.newPage(),errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(process.env.BASE_URL||'http://localhost:8000/'))failed.push(r.url())});
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);await page.evaluateOnNewDocument(()=>localStorage.setItem('hakimestan_student_name','آزمایش'));
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}tools/math-film/reading-pages/${m.page}/preview/`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);await page.click('#olCvPlay');
  const idx=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s01')),s=data.scenes[0],t=data.timeline[0];assert.ok(idx>0);
  await page.evaluate((i,sec)=>MATHFILM._debug.at(i,sec),idx,2);const img=await page.$eval('[data-reading-book]',x=>new URL(x.getAttribute('href'),document.baseURI).href);assert.equal(await page.evaluate(async url=>(await fetch(url)).status,img),200);
  await page.evaluate((i,sec)=>{MATHFILM._debug.at(i,sec);MATHFILM._debug.play()},idx,t.pauses[0].t-.5);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:10000});assert.ok(await page.evaluate(()=>MATHFILM._debug.audio.paused));await page.click('#olGo');await page.waitForFunction(()=>!MATHFILM._debug.state().waiting,{timeout:3000});
  for(const sub of t.subtitles){await page.evaluate((i,sec)=>MATHFILM._debug.at(i,sec),idx,sub.t+.03);assert.equal(await page.$eval('#olSub',x=>x.textContent),sub.s,`${m.page}: subtitle`)}
  await page.evaluate((i,sec)=>MATHFILM._debug.at(i,sec),idx,t.ends[1]-.05);
  const state=await page.evaluate(()=>{const svg=document.querySelector('.mf-an'),bound=svg.getBoundingClientRect(),outside=[];for(const el of svg.querySelectorAll('text')){let show=true;for(let n=el;n&&n instanceof SVGElement;n=n.parentElement){let s=getComputedStyle(n);if(+s.opacity<.2||s.display==='none')show=false}if(show){const r=el.getBoundingClientRect();if(r.width>2&&(r.left<bound.left-4||r.right>bound.right+4||r.top<bound.top-4||r.bottom>bound.bottom+4))outside.push(el.textContent)}}return {outside,steps:[...document.querySelectorAll('[data-reading-step]')].map(e=>+e.getAttribute('opacity'))}});
  assert.deepEqual(state.outside,[],`${m.page}: text overflow`);assert.equal(state.steps.length,4);assert.ok(state.steps.every(x=>x>.9),`${m.page}: final steps visible`);assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);await page.close();
 }
 console.log('PASS: 3 unlisted reading previews, audio pause/resume, subtitles, diagrams and mobile bounds (not human AV review)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
