// Page 22: distributive multiplication and the later estimate are staged.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-miliard.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const i=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s12'));assert.ok(i>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,20);MATHFILM._debug.play();},i);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const clock=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(clock.err,null);assert.ok(Math.abs(clock.t-clock.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>{const a={};document.querySelectorAll('[data-cars-part],[data-cars-stage]').forEach(e=>{let visible=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')visible=false;a[e.getAttribute('data-cars-part')??e.getAttribute('data-cars-stage')]={visible,text:e.textContent};});return a;});}
  const checks=[[30,[]],[34,['0']],[37,['0','1']],[40,['0','1','2']],[41.5,['0','1','2','sum']],[47,[]],[57,['multiply']],[62,['product']],[69,['product','estimate']],[99,['product','estimate','difference']]];
  for(const [t,visible] of checks){const a=await state(t);assert.equal(Object.keys(a).length,8);for(const [k,v] of Object.entries(a))assert.equal(v.visible,visible.includes(k),`${t} ${k}`);}
  const first=await state(41.5);assert.match(first['0'].text,/۱٬۲۰۰/);assert.match(first['1'].text,/۵۴۰/);assert.match(first['2'].text,/۳۰/);assert.equal(6*200+6*90+6*5,1770);assert.equal(295000000*60,17700000000);assert.equal(18000000000-17700000000,300000000);
  await page.click('#mfBoardFocus');
  for(const width of [320,390,1280]){
   await page.setViewport({width,height:812,isMobile:width<600,hasTouch:width<600});await state(41.5);
   const geometry=await page.evaluate(()=>{const h=document.querySelector('#olHolder').getBoundingClientRect();return {holder:{left:h.left,right:h.right,top:h.top,bottom:h.bottom},boxes:Array.from(document.querySelectorAll('[data-cars-part]')).map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};}),overflow:document.documentElement.scrollWidth-innerWidth};});
   assert.equal(geometry.overflow,0,`width ${width}`);for(const b of geometry.boxes){assert.ok(b.left>=geometry.holder.left-1 && b.right<=geometry.holder.right+1 && b.top>=geometry.holder.top-1 && b.bottom<=geometry.holder.bottom+1,`width ${width} card clipped`);}
   for(let k=1;k<geometry.boxes.length;k++)assert.ok(geometry.boxes[k-1].bottom<geometry.boxes[k].top,`width ${width} cards overlap`);
  }
  assert.deepEqual(errors,[]);console.log('PASS: p22 car sales breakdown, product and estimate staged, pause/audio clock (approximate ASR; not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
