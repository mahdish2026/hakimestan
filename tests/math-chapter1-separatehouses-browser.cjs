// Page 31 isolated-house pattern; validates stage/clock behavior, not human AV review.
'use strict';
const assert = require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'), chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const exe=process.env.CHROME_PATH||await(chrome.default||chrome).executablePath();
 const browser=await pup.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try {
  const page=await browser.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-olgo30.html`,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s05'));assert.ok(index>=0);
  for(const [before,expected] of [[23.58,/سعیده و فاطمه/],[56.20,/هفت دسته/]]){
   await page.evaluate((i,t)=>{MATHFILM._debug.at(i,t);MATHFILM._debug.play();},index,before);
   await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
   assert.match(await page.$eval('#olWaitQ',e=>e.textContent),expected);
   const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));
   assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  }
  async function visible(time,value){
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,time);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   return page.evaluate(value=>Array.from(document.querySelectorAll('svg text')).filter(e=>e.textContent===value).some(e=>{
    for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')return false;
    return true;
   }),value);
  }
  assert.equal(await visible(33,'۲ چوب سقف'),true);
  assert.equal(await visible(33,'۱ پایین'),true);
  assert.equal(await visible(44,'۱۸'),true);assert.equal(await visible(44,'۲۴'),false);
  assert.equal(await visible(48,'۲۴'),true);assert.equal(await visible(48,'۳۰'),false);
  assert.equal(await visible(48,'هر عدد: چوب‌های همهٔ خانه‌ها تا آنجا'),true);
  assert.equal(await visible(66.4,'۱۲'),true);assert.equal(await visible(66.4,'۱۸'),false);
  assert.equal(await visible(80,'۷ × ۶ = ۴۲'),true);
  // The closing comparison appears late in the narration and must fit inside the board.
  await page.evaluate(i=>MATHFILM._debug.at(i, 92),index);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const bounds=await page.evaluate(()=>{
   const board=document.querySelector('.mf-an').getBoundingClientRect();
   const text=Array.from(document.querySelectorAll('.mf-an text')).find(e=>e.textContent==='دو روش، یک پاسخ');
   if(!text) return null;
   const b=text.getBoundingClientRect();return {bottom:b.bottom,top:b.top,boardBottom:board.bottom,boardTop:board.top,opacity:Number(getComputedStyle(text.parentElement).opacity)};
  });
  assert.ok(bounds && bounds.opacity > .1 && bounds.top >= bounds.boardTop && bounds.bottom <= bounds.boardBottom, 'closing comparison is visible within animation board');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p31 separate houses, two pauses, progressive cumulative counts and multiplication (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
