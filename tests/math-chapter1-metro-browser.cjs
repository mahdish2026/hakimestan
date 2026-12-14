// Page 29: verify all three train rows and their progressive reveal.
'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try {
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-morakab29.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
  if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
  await page.click('#olCvPlay');const i=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s01'));assert.ok(i>=0);
  await page.evaluate(i=>{MATHFILM._debug.at(i,27);MATHFILM._debug.play();},i);await page.click('#mfBoardFocus');await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});assert.equal(await page.$eval('#olWait',e=>e.classList.contains('on')),true);await page.click('#mfBoardFocus');
  const clock=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));assert.equal(clock.err,null);assert.ok(Math.abs(clock.t-clock.a)<.5);await page.click('#olGo');
  async function cells(t){await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),i,t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));return page.evaluate(()=>Array.from(document.querySelectorAll('[data-metro-cell]')).map(e=>({id:e.getAttribute('data-metro-cell'),text:e.textContent,visible:(()=>{for(let n=e;n&&n instanceof SVGElement;n=n.parentElement)if(Number(getComputedStyle(n).opacity)<.1||getComputedStyle(n).display==='none')return false;return true;})()})));}
  const early=await cells(34);assert.equal(early.find(c=>c.id==='0-0').visible,true);assert.equal(early.find(c=>c.id==='2-4').visible,false);
  const all=await cells(76);const expected=[['۱۰:۲۱','۱۰:۲۴','۱۰:۲۶','۱۰:۳۰','۱۰:۳۳'],['۱۱:۴۹','۱۱:۵۲','۱۱:۵۴','۱۱:۵۸','۱۲:۰۱'],['۱۲:۵۵','۱۲:۵۸','۱۳:۰۰','۱۳:۰۴','۱۳:۰۷']];
  assert.equal(all.length,15);for(let r=0;r<3;r++)for(let c=0;c<5;c++){const cell=all.find(x=>x.id===`${r}-${c}`);assert.equal(cell.text,expected[r][c]);assert.equal(cell.visible,true);}
  const before=await page.$eval('.mf-an',e=>e.getBoundingClientRect().width);
  await page.focus('#mfBoardFocus');await page.keyboard.press('Enter');
  const focused=await page.evaluate(()=>({width:document.querySelector('.mf-an').getBoundingClientRect().width,holder:document.querySelector('#olHolder').getBoundingClientRect().width,pressed:document.querySelector('#mfBoardFocus').getAttribute('aria-pressed')}));
  assert.equal(focused.pressed,'true');assert.ok(focused.width>before*1.5);assert.ok(Math.abs(focused.width-focused.holder)<2);
  assert.equal((await cells(76)).filter(c=>c.visible).length,15);
  await page.evaluate(()=>MATHFILM._debug.at(0,1));assert.equal(await page.$eval('#mfBoardFocus',e=>e.disabled),true);assert.equal(await page.$eval('#mfBoardFocus',e=>e.getAttribute('aria-pressed')),'false');
  await page.evaluate(i=>MATHFILM._debug.at(i,76),i);assert.equal(await page.$eval('#mfBoardFocus',e=>e.getAttribute('aria-pressed')),'true');await page.click('#mfBoardFocus');assert.equal(await page.$eval('#mfBoardFocus',e=>e.getAttribute('aria-pressed')),'false');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
  console.log('PASS: p29 metro table times, progressive reveal and pause/audio clock (not human AV review)');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
