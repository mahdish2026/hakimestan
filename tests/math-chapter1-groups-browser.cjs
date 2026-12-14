// Page 37: do not reveal the four products before the spoken result.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-morur137.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const i=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s02'));assert.ok(i>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,19);MATHFILM._debug.play();},i);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const clock=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(clock.err,null);assert.ok(Math.abs(clock.t-clock.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>Array.from(document.querySelectorAll('[data-group-result]')).map(e=>{let visible=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')visible=false;return {value:e.textContent,visible};}));}
  const all=['۱۲۰٬۰۰۰','۱٬۰۰۰٬۰۰۰','۲٬۳۰۰٬۰۰۰','۱۵۰٬۰۰۰٬۰۰۰'];
  for(const [t,count] of [[24,0],[27.5,1],[31,1],[34,2],[38,2],[41,3],[45,3],[49,4]]){const actual=await state(t);assert.deepEqual(actual.map(x=>x.value),all);assert.deepEqual(actual.map(x=>x.visible),all.map((_,i)=>i<count),`t=${t}`);}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);console.log('PASS: p37 group products reveal at approximate spoken results; pause/audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
