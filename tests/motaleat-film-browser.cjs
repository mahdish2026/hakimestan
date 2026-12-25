// Real player: pauses, resumes, renders every answer without hidden lines and persists progress.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),puppeteer=require('puppeteer-core');
const base=process.env.BASE_URL||'http://localhost:8000/';

(async()=>{
  let chromium=null;
  if(!process.env.CHROME_PATH){
   chromium=require('@sparticuz/chromium');
   if(chromium.inflate && chromium.setupLambdaEnvironment){
    const cp=require('node:path'),bin=cp.join(cp.dirname(cp.dirname(require.resolve('@sparticuz/chromium'))),'bin');
    const libRoot=await chromium.inflate(cp.join(bin,'al2023.tar.br'));chromium.setupLambdaEnvironment(cp.join(libRoot,'lib'));
   }
  }
  const chrome=process.env.CHROME_PATH||await (chromium.executablePath||chromium.default.executablePath)();
 const b=await puppeteer.launch({executablePath:chrome,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await b.newPage();let errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('hakimestan_student_name','سارا احمدی');localStorage.setItem('hk_no_stats','1')});
  for (const [id,total] of [['ertebat',20],['ehsasat',25],['hamdeli',9],['goruh',21],['jamiyat',17],['ab',20],['sanat',18]]) {
  let data;vm.runInNewContext(fs.readFileSync(`games/math-film/${id}/data.js`,'utf8'),{MATHFILM:{data:d=>{data=d}}});
  await p.goto(base+`games/motaleat-film-${id}.html`,{waitUntil:'networkidle2'});await p.waitForFunction(()=>window.MATHFILM&&MATHFILM._debug);
  assert.equal(data.scenes.filter(s=>!s.card).length,total,`${id} question count`);
  assert.equal(await p.$$eval('#olScenes .ol-sc',e=>e.length),data.scenes.length+1,`${id} scene list`);
  await p.$eval('#olCvPlay',e=>e.click());
  if(id==='jamiyat') {
   await p.evaluate(()=>MATHFILM._debug.at(3,1));
   await p.waitForFunction(()=>document.querySelector('.mf-an image') && document.querySelector('.mf-thumb')?.naturalWidth>0);
   const artwork=await p.$$eval('.mf-an image',e=>e.map(x=>x.getAttribute('href')));
   assert.ok(artwork.some(x=>/math-film\/jamiyat\/art\/classroom\.jpg$/.test(x)),'SVG animation receives story art from the shared art directory');
   assert.match(await p.$eval('.mf-thumb',e=>e.getAttribute('src')),/math-film\/jamiyat\/img\/q02\.jpg$/,'matching book crop renders beside the animation');
   await p.evaluate(()=>MATHFILM._debug.play());await p.waitForFunction(()=>MATHFILM._debug.state().playing);
   await p.evaluate(()=>MATHFILM._debug.pause());
   await p.waitForFunction(()=>document.querySelector('#olStage').classList.contains('mf-motion-paused'));
   assert.equal(await p.evaluate(()=>MATHFILM._debug.state().playing),false,'pause stops playback during an animated scene');
   await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const still=await p.$eval('.mf-an',e=>e.innerHTML);await new Promise(r=>setTimeout(r,120));
   assert.equal(await p.$eval('.mf-an',e=>e.innerHTML),still,'SVG motion respects reduced-motion preference');
   await p.emulateMediaFeatures([]);
   await p.evaluate(()=>MATHFILM._debug.at(10,1));
   const chartImages=await p.$$eval('.mf-an image',e=>e.map(x=>x.getAttribute('href')));
   assert.ok(chartImages.some(x=>/jamiyat\/img\/q09\.jpg$/.test(x)),'historical chart keeps the printed book image beside its animation');
  } else if(id==='ertebat' || id==='ehsasat') {
   await p.evaluate(()=>MATHFILM._debug.at(2,1));
   await p.waitForFunction(()=>document.querySelector('.mf-story-img')?.naturalWidth>0 && document.querySelector('.mf-thumb')?.naturalWidth>0);
   assert.equal(await p.$eval('.mf-story-img',e=>getComputedStyle(e).animationName),'mfStoryCamera');
   assert.equal(await p.$$eval('.mf-bd li',e=>e.length),0,'answer stays hidden before the pause');
   await p.$eval('.mf-thumb',e=>e.click());assert.equal(await p.$eval('#mfZoom',e=>e.hidden),false,'book crop can be enlarged');
   await p.$eval('#mfZoom',e=>e.click());
   await p.focus('#mfBookZoom');await p.keyboard.press('Enter');assert.equal(await p.$eval('#mfZoom',e=>e.hidden),false,'keyboard can open book');
   assert.equal(await p.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'بستن');await p.keyboard.press('Escape');
   assert.equal(await p.evaluate(()=>document.activeElement?.id),'mfBookZoom');
   await p.evaluate(()=>MATHFILM._debug.pause());
   await p.waitForFunction(()=>document.querySelector('#olStage').classList.contains('mf-motion-paused'));
   assert.equal(await p.$eval('.mf-story-img',e=>getComputedStyle(e).animationPlayState),'paused');
   await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
   assert.equal(await p.$eval('.mf-story-img',e=>getComputedStyle(e).animationName),'none');
   await p.emulateMediaFeatures([]);
   if(id==='ertebat') {
    const emotion=data.timeline.find(x=>x.id==='s16');
    await p.evaluate(t=>MATHFILM._debug.at(17,t+.1),emotion.cues[2]);
    assert.equal(await p.$$eval('.mf-emotion.on',e=>e.length),4,'first four faces appear with first answer');
    await p.evaluate(t=>MATHFILM._debug.at(17,t+.1),emotion.cues[3]);
    assert.equal(await p.$$eval('.mf-emotion.on',e=>e.length),7,'remaining faces appear with next answer');
   } else {
    await p.evaluate(()=>MATHFILM._debug.at(7,1));
    const eye=await p.$eval('.mf-concept',e=>e.innerHTML);
    await p.evaluate(()=>MATHFILM._debug.at(8,1));
    assert.notEqual(await p.$eval('.mf-concept',e=>e.innerHTML),eye,'seeing and hearing use distinct visual symbols');
    assert.equal(await p.$eval('.mf-story-img',e=>getComputedStyle(e).animationName),'mfFocusHear');
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    assert.equal(await p.$eval('.mf-story-img',e=>getComputedStyle(e).animationName),'none','focused scene respects reduced motion');
    await p.emulateMediaFeatures([]);
    await p.evaluate(()=>MATHFILM._debug.at(19,1));
    assert.equal(await p.$$eval('.mf-vector-walker',e=>e.length),1,'safe crossing diagram present');
    assert.ok(await p.$eval('.mf-thumb',e=>e.naturalWidth>0),'book is present beside crossing');
    await p.waitForFunction(()=>document.querySelector('#olStage').classList.contains('mf-motion-paused'));
    assert.equal(await p.$eval('.mf-vector-walker',e=>getComputedStyle(e).animationPlayState),'paused');
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    assert.equal(await p.$eval('.mf-vector-walker',e=>getComputedStyle(e).animationName),'none');
    await p.emulateMediaFeatures([]);
    await p.evaluate(()=>MATHFILM._debug.at(20,1));
    assert.equal(await p.$$eval('.mf-vector-route',e=>e.length),1,'route to safe help present');
    await p.evaluate(()=>MATHFILM._debug.at(23,1));
    assert.equal(await p.$$eval('.mf-story',e=>e.length),0,'workbook stays full-size');
    assert.match(await p.$eval('.mf-mp img',e=>e.src),/q18\.jpg$/);
   }
   await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
   await p.evaluate(()=>MATHFILM._debug.at(2,1));
   assert.ok(await p.$eval('.mf-story-img',e=>e.getBoundingClientRect().width>0),'story remains visible on mobile');
   await p.setViewport({width:800,height:600});
  }
  const pause=data.timeline[1].pauses[0].t;
  await p.evaluate(t=>{MATHFILM._debug.at(2,t-.4);MATHFILM._debug.play()},pause);
  await p.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:12000});
  assert.match(await p.$eval('#olWait',e=>e.textContent),/وقت فکر کردن/);
  await p.$eval('#olGo',e=>e.click());await p.waitForFunction(()=>!MATHFILM._debug.state().waiting);
  for(let i=1;i<data.scenes.length+1;i++){
   await p.evaluate(i=>MATHFILM._debug.at(i,9999),i);
   const question=!data.scenes[i-1].card;
   if(question)await p.waitForFunction(()=>document.querySelector('.mf-thumb')?.naturalWidth>0,{timeout:5000});
   const state=await p.evaluate(()=>({missing:[...document.querySelectorAll('.mf-bd li,.mf-end li')].some(e=>getComputedStyle(e).display==='none'),image:document.querySelector('.mf-thumb')?.naturalWidth,subject:document.querySelector('.hb').textContent}));
   assert.ok(!state.missing,'answer line hidden in scene '+i);assert.match(state.subject,/مطالعات اجتماعی/);
   if(question)assert.ok(state.image>0,'book image scene '+i);
  }
  const r=await p.evaluate(async id=>{let r=await fetch(`math-film/${id}/a/s01.mp3`,{headers:{Range:'bytes=0-15'}});return {status:r.status,len:(await r.arrayBuffer()).byteLength}},id);assert.deepEqual(r,{status:206,len:16});
  await p.evaluate((id,total)=>localStorage.setItem('hakim.mathfilm.v1',JSON.stringify({[id]:{seen:{s01:1},n:1,total}})),id,total);
  await p.goto(base+'motaleat.html',{waitUntil:'networkidle2'});assert.match(await p.$eval(`[data-film="${id}"] .social-film-progress`,e=>e.textContent),new RegExp('۱ از '+({ertebat:'۲۰',ehsasat:'۲۵',hamdeli:'۹',goruh:'۲۱',jamiyat:'۱۷',ab:'۲۰',sanat:'۱۸'}[id])));
  }
  assert.deepEqual(errs,[]);
  console.log('PASS: social film playback, pause, answer layout, book images, range and school progress');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
