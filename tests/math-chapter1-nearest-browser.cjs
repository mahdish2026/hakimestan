// Page 20: compare the two distances in each row as each one is explained.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-miliard.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const i=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s07'));assert.ok(i>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,26);MATHFILM._debug.play();},i);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const clock=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(clock.err,null);assert.ok(Math.abs(clock.t-clock.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>{const all={};document.querySelectorAll('[data-distance],[data-selected]').forEach(e=>{let visible=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')visible=false;all[(e.hasAttribute('data-distance')?'d:':'s:')+(e.getAttribute('data-distance')||e.getAttribute('data-selected'))]={visible,text:e.textContent};});return all;});}
  const checks=[[32,[]],[37,['d:first-right']],[46,['d:first-right','d:first-left']],[49,['d:first-right','d:first-left','s:first-right']],[74,['d:first-right','d:first-left','s:first-right','d:second-left']],[77,['d:first-right','d:first-left','s:first-right','d:second-left','d:second-right']],[80,['d:first-right','d:first-left','s:first-right','d:second-left','d:second-right','s:second-left']]];
  for(const [t,visible] of checks){const a=await state(t);assert.equal(Object.keys(a).length,6);for(const [key,val] of Object.entries(a))assert.equal(val.visible,visible.includes(key),`${t} ${key}`);}
  const last=await state(82);assert.match(last['d:first-right'].text,/۲۵/);assert.match(last['d:first-left'].text,/۷۵/);assert.match(last['d:second-left'].text,/۴/);assert.match(last['d:second-right'].text,/۶/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);console.log('PASS: p20 distances and choices staged in both rows, pause/audio clock (approximate ASR, not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
