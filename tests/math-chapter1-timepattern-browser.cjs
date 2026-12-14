// Page 25 number patterns: structural browser timing, not human AV review.
'use strict';
const assert = require('node:assert/strict');
(async () => {
  const pup = require('puppeteer-core'), chromium = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const exe = process.env.CHROME_PATH || await (chromium.default || chromium).executablePath();
  const browser = await pup.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
  try {
    const page=await browser.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewport({width:320,height:812,isMobile:true,hasTouch:true});
    await page.setBypassServiceWorker(true);
    await page.goto(`${process.env.BASE_URL || 'http://localhost:8000/'}games/math-film-morakab.html`,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.MATHFILM?._debug);
    if(await page.$('#hk-name-gate')) {
      await page.type('#hkngInput','آزمایش');
      await page.$eval('#hk-name-gate form',f=>f.requestSubmit());
      await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));
    }
    await page.click('#olCvPlay');
    const index=await page.evaluate(()=>MATHFILM._debug.scenes.findIndex(s=>s.id==='s03'));
    assert.ok(index>=0);
    for(const [before,expected] of [[26.95,/۵۰ ثانیه/],[58.77,/۱:۲۱:۱۰/]]) {
      await page.evaluate((i,t)=>{MATHFILM._debug.at(i,t);MATHFILM._debug.play();},index,before);
      await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:8000});
      assert.match(await page.$eval('#olWaitQ',e=>e.textContent),expected);
      const c=await page.evaluate(()=>({t:MATHFILM._debug.state().t,a:MATHFILM._debug.audio.currentTime,err:MATHFILM._debug.audio.error?.code||null}));
      assert.equal(c.err,null);assert.ok(Math.abs(c.t-c.a)<.5);
      await page.click('#olGo');assert.equal(await page.evaluate(()=>MATHFILM._debug.state().playing),true);
    }
    async function visibleAt(time, value) {
      await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,time);
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      return page.evaluate(value=>Array.from(document.querySelectorAll('svg text')).filter(e=>e.textContent===value).some(e=>{
        for(let n=e;n && n instanceof SVGElement;n=n.parentElement) if(Number(getComputedStyle(n).opacity)<.1 || getComputedStyle(n).display==='none') return false;
        return true;
      }),value);
    }
    assert.equal(await visibleAt(86.5,'۱:۲۱:۲۰'),true);
    assert.equal(await visibleAt(86.5,'۱:۲۱:۳۰'),false);
    assert.equal(await visibleAt(90.5,'۱:۲۱:۳۰'),true);
    assert.equal(await visibleAt(90.5,'۱:۲۱:۴۰'),false);
    assert.equal(await visibleAt(95.0,'۱:۲۱:۴۰'),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    assert.deepEqual(errors,[]);
    console.log('PASS: p25 time pattern two pauses, audio clock and staged answers (not human AV review)');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
