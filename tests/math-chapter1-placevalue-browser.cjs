// Page 12: the final value appears near its spoken phrase; ASR is approximate.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-yadavari.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s01'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,22.6);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  async function result(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>Array.from(document.querySelectorAll('svg text')).filter(e=>e.textContent==='۱٬۳۲۰٬۰۱۱').some(e=>{for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')return false;return true;}));}
  assert.equal(await result(56),false);assert.equal(await result(59.2),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p12 value timing, pause/audio clock (ASR-based; not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
