// Page 22: the strict boundary and all four examples are shown step by step.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-miliard.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const i=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s15'));assert.ok(i>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,22);MATHFILM._debug.play();},i);await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
  const clock=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(clock.err,null);assert.ok(Math.abs(clock.t-clock.a)<.5);await page.click('#olGo');
  async function state(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>{const a={};document.querySelectorAll('[data-inequality-example],[data-inequality-phase]').forEach(e=>{let visible=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')visible=false;a[e.getAttribute('data-inequality-example')??e.getAttribute('data-inequality-phase')]={visible,text:e.textContent};});return a;});}
  const checks=[[29,[]],[48,['boundary']],[51,['0']],[53,['0','1']],[55,['0','1','2']],[57,['0','1','2','3']],[64,['0','1','2','3','calculation']],[69,['0','1','2','3','calculation','comparison']],[76,['0','1','2','3','calculation','comparison','unbounded']]];
  for(const [t,visible] of checks){const a=await state(t);assert.equal(Object.keys(a).length,8);for(const [k,v] of Object.entries(a))assert.equal(v.visible,visible.includes(k),`${t} ${k}`);}
  const a=await state(76);for(const [i,n] of ['۱۰۰٬۰۰۰٬۰۰۱','۱۱۰٬۰۰۰٬۰۰۰','۲۰۰٬۰۰۰٬۰۰۰','۳۰۰٬۰۰۰٬۰۰۰'].entries())assert.equal(a[i].text,n);
  assert.ok(900000000+100000000===1000000000);for(const n of [100000001,110000000,200000000,300000000])assert.ok(1000000000<900000000+n);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);console.log('PASS: p22 inequality boundary, four staged examples and worked comparison, pause/audio clock (approximate ASR; not human AV review)');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
