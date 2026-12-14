// Page 33: the tenth square grows row by row; not a human AV review.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-olgo32.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s03'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,20.2);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>{const grid=document.querySelector('[data-grid="tenth-square"]');const rows=Array.from(grid.querySelectorAll('[data-grid-row]'));return {opacity:Number(getComputedStyle(grid).opacity),rows:rows.map(r=>Number(getComputedStyle(r).opacity)),counts:rows.map(r=>r.querySelectorAll('circle').length),answer:Array.from(document.querySelectorAll('svg text')).filter(e=>e.textContent==='۱۰ × ۱۰ = ۱۰۰').some(e=>{for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1)return false;return true;})};});}
  let a=await state(61);assert.equal(a.opacity,0);assert.ok(a.counts.every(n=>n===10));assert.equal(a.answer,false);
  a=await state(64.5);assert.ok(a.opacity>.9);assert.ok(a.rows.some(n=>n>.9)&&a.rows.some(n=>n===0));assert.equal(a.answer,false);
  a=await state(65.2);assert.equal(a.answer,false);a=await state(66.5);assert.ok(a.rows.every(n=>n>.9));assert.equal(a.answer,true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p33 tenth square row-by-row, pause/audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
