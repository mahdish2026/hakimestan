// Page 16: staged division in book orientation, checked against approximate cue times only.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-yadavari.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s14'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,13.3);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>Object.fromEntries(Array.from(document.querySelectorAll('[data-division]')).map(e=>{let visible=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')visible=false;return [e.dataset.division,visible]})));}
  let s=await state(23);assert.equal(s['first-q1'],false);assert.equal(s['first-q2'],false);assert.equal(s['first-product1'],false);
  s=await state(26.1);assert.equal(s['first-q1'],true);assert.equal(s['first-q2'],false);assert.equal(s['first-product1'],false);
  s=await state(31.7);assert.equal(s['first-product1'],true);assert.equal(s['first-rem1'],true);assert.equal(s['first-down'],true);assert.equal(s['first-q2'],false);
  s=await state(38.8);assert.equal(s['first-q2'],true);assert.equal(s['first-product2'],true);assert.equal(s['first-rem2'],true);
  const orientation=await page.evaluate(()=>{const divisor=document.querySelector('[data-division-divisor="۹"]'),quotient=document.querySelector('[data-division="first-q1"]');return {divisorY:+divisor.getAttribute('y'),quotientY:+quotient.getAttribute('y')};});assert.ok(orientation.divisorY<orientation.quotientY);
  s=await state(49);assert.equal(s['second-q1'],false);s=await state(51.4);assert.equal(s['second-q1'],true);assert.equal(s['second-q2'],false);
  s=await state(56);assert.equal(s['second-product1'],true);assert.equal(s['second-rem1'],true);assert.equal(s['second-down1'],true);assert.equal(s['second-q2'],false);
  s=await state(63.5);assert.equal(s['second-q2'],true);assert.equal(s['second-product2'],true);assert.equal(s['second-rem2'],true);assert.equal(s['second-down2'],true);assert.equal(s['second-q3'],false);
  s=await state(71.8);assert.equal(s['second-q3'],true);assert.equal(s['second-product3'],true);assert.equal(s['second-rem3'],true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p16 long divisions staged by unit, pause and audio clock (approximate ASR; not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
