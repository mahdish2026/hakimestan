// Page 34: differences and missing values appear as they are discussed, not all at once.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-olgo34.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const i=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s02'));assert.ok(i>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,19);MATHFILM._debug.play();},i);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const clock=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(clock.err,null);assert.ok(Math.abs(clock.t-clock.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>{const read=attr=>Array.from(document.querySelectorAll(`[${attr}]`)).map(e=>{for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')return false;return true;});return {seq:read('data-sequence'),dif:read('data-difference')};});}
  assert.deepEqual(await state(23),{seq:[true,true,true,true,false,false],dif:[false,false,false,false,false]});
  assert.deepEqual(await state(26.3),{seq:[true,true,true,true,false,false],dif:[true,false,false,false,false]});
  assert.deepEqual(await state(31),{seq:[true,true,true,true,false,false],dif:[true,true,true,false,false]});
  assert.deepEqual(await state(34.5),{seq:[true,true,true,true,false,false],dif:[true,true,true,true,true]});
  assert.deepEqual(await state(38),{seq:[true,true,true,true,true,false],dif:[true,true,true,true,true]});
  assert.deepEqual(await state(41),{seq:[true,true,true,true,true,true],dif:[true,true,true,true,true]});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p34 number pattern staged differences and values, pause/audio clock (approximate ASR, not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
