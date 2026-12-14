// Page 36: unit construction and point contact; this is not an AV review.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-morur135.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s04'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,22.6);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>({lines:Array.from(document.querySelectorAll('[data-stick]')).map(e=>Number(getComputedStyle(e).opacity)),neighbour:Number(getComputedStyle(document.querySelector('[data-example="neighbour"]')).opacity),contact:Number(getComputedStyle(document.querySelector('[data-example="contact"]')).opacity),example:Number(getComputedStyle(document.querySelector('[data-example="sticks"]')).opacity)}));}
  let a=await state(25);assert.ok(a.lines[0]>.9&&a.lines[3]<.9);assert.equal(a.lines[4],0);assert.equal(a.neighbour,0);
  a=await state(28);assert.ok(a.lines.every(n=>n>.9));assert.equal(a.neighbour,0);
  a=await state(35);assert.ok(a.neighbour>.9&&a.contact>.9);a=await state(41);assert.ok(a.example<.1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p36 matchstick construction and point contact, pause/audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
