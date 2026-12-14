// Page 27: calculation shown matches the current unit; not a human AV review.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-morakab27.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s01'));assert.ok(index>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,21.6);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  async function visible(t,value){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(value=>Array.from(document.querySelectorAll('svg text')).filter(e=>e.textContent===value).some(e=>{for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')return false;return true;}),value);}
  const [a,b,c1,d,e,f]=['۸۸ − ۴۸ = ۴۰ ثانیه','۴۰ − ۲۰ = ۲۰ دقیقه','۱۵ − ۳ = ۱۲ ساعت','۴۹ − ۲۹ = ۲۰ ثانیه','۵۰ − ۲ = ۴۸ دقیقه','۶ − ۴ = ۲ ساعت'];
  assert.equal(await visible(40,a),true);assert.equal(await visible(40,b),false);assert.equal(await visible(45,b),true);assert.equal(await visible(45,a),false);assert.equal(await visible(48,c1),true);
  assert.equal(await visible(66,d),true);assert.equal(await visible(66,e),false);assert.equal(await visible(70,e),true);assert.equal(await visible(70,d),false);assert.equal(await visible(74,f),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p27 unit-by-unit subtraction, pause/audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
