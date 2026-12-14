// Page 37: the original half remains visible beneath the reflected overlay.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-morur137.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s03'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,18);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  await page.evaluate(i=>MATHFILM._debug.at(i,49),index);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const overlays=await page.evaluate(()=>Array.from(document.querySelectorAll('g[clip-path^="url(#mirror37-"]')).map(e=>({opacity:Number(getComputedStyle(e).opacity),original:e.parentElement.querySelector(':scope > image')?.getAttribute('href'),reflected:e.querySelector('image')?.getAttribute('href')})));
  assert.equal(overlays.length,3);for(const o of overlays){assert.ok(o.opacity>.4&&o.opacity<.6);assert.ok(o.original);assert.equal(o.original,o.reflected);}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p37 translucent mirror overlays, pause and audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
