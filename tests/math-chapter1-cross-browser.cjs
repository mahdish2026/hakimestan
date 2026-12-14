// The cross digits must be centered inside the five corresponding squares.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-yadavari.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s17'));assert.ok(index>0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,22.9);MATHFILM._debug.play();},index);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,error:MATHFILM._debug.audio.error?.code||null}));assert.equal(c.error,null);assert.ok(Math.abs(c.t-c.a)<.5);await page.click('#olGo');
  for(const [t,values] of [[56,['۲','۱','۵','۳','۴']],[70,['۱','۳','۵','۲','۴']],[83,['۱','۵','۴','۲','۳']]]){
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const cells=await page.evaluate(()=>Array.from(document.querySelectorAll('[data-cross-cell]')).map(c=>{const rect=c.querySelector('rect').getBBox(),text=c.querySelector('text'),v=text.getBBox();return {value:text.textContent,x:v.x+v.width/2,y:v.y+v.height/2,cx:rect.x+rect.width/2,cy:rect.y+rect.height/2};}));
   assert.equal(cells.length,5);assert.deepEqual(cells.map(c=>c.value),values);for(const cell of cells){assert.ok(Math.abs(cell.x-cell.cx)<3,`t=${t}: digit horizontal alignment`);assert.ok(Math.abs(cell.y-cell.cy)<6,`t=${t}: digit vertical alignment`);}
  }
  assert.deepEqual(errors,[]);console.log('PASS: p17 all cross examples show digits inside their cells and pause/audio clock (not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
