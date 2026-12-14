// Chapter-one films: optional enlarged board preserves the full view and controls.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  for(const film of ['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137']){
   await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-${film}.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
   if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
   await page.click('#olCvPlay');const indexes=await page.evaluate(()=>MATHFILM._debug.scenes.map((s,i)=>s.an?i:-1).filter(i=>i>=0));let selected=false;
   for(const i of indexes){await page.evaluate(i=>MATHFILM._debug.at(i,3),i);if(!await page.$eval('#mfBoardFocus',e=>e.disabled)){selected=true;break;}}
   assert.ok(selected,`${film}: no animated board`);const before=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);
   await page.click('#mfBoardFocus');const after=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);assert.ok(after>before*1.5,`${film}: board did not enlarge`);assert.equal(await page.$eval('#mfBoardFocus',e=>e.getAttribute('aria-pressed')),'true');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
   await page.click('#mfBoardFocus');assert.equal(await page.$eval('#mfBoardFocus',e=>e.getAttribute('aria-pressed')),'false');assert.ok(Math.abs((await page.$eval('.mf-an',e=>e.getBoundingClientRect().width))-before)<2);
  }
  assert.deepEqual(errors,[]);console.log('PASS: optional enlarged board and return across 11 chapter-one films (not a full readability review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
