// Book page 32 shared walls: rendering and audio clock, not a human AV review.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'), chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const exe=process.env.CHROME_PATH||await(chrome.default||chrome).executablePath();
 const browser=await pup.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try {
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-olgo32.html`,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s01'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,22.35);MATHFILM._debug.play();},index);
  await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  assert.match(await page.$eval('#olWaitQ',e=>e.textContent),/شکل ششم/);
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));
  assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  async function visible(time,value){
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,time);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   return page.evaluate(value=>Array.from(document.querySelectorAll('[data-shared-houses="body"] text')).filter(e=>e.textContent===value).some(e=>{
    for(let n=e;n&&n instanceof SVGElement;n=n.parentElement) if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')return false;
    return true;
   }),value);
  }
  assert.equal(await visible(30,'یک دیوار مشترک'),true);
  assert.equal(await visible(34.4,'۳'),true);
  assert.equal(await visible(34.4,'۵'),false);
  assert.equal(await visible(34.4,'۶ + ۵ = ۱۱'),false);
  assert.equal(await visible(35.6,'۵'),true);
  assert.equal(await visible(36.6,'۶'),true);
  assert.equal(await visible(36.6,'۱۱'),false);
  assert.equal(await visible(38.8,'۱۱'),true);
  assert.equal(await visible(38.8,'۳۱'),false);
  assert.equal(await visible(45,'۳۱'),true);
  assert.equal(await visible(60,'۳۶ − ۵ = ۳۱'),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p32 shared-wall construction, staged counting and pause/audio clock (not human AV review)');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
