/* Player regression: real audio clock, scene completion, saved progress and reload.
 * Seeking to each scene's end makes this a smoke test, not a full viewing or listening review. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ids = ['morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'];
const root = path.resolve(__dirname, '..');
const base = process.env.BASE_URL || 'http://localhost:8000/';
async function runFilm(browser, id) {
  let data;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'games/math-film', id, 'data.js'), 'utf8'), {MATHFILM:{data:v=>data=v}});
  const context = await browser.createBrowserContext();
  try {
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
    await page.setBypassServiceWorker(true);
    await page.goto(base + `games/math-film-${id}.html`, {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => window.MATHFILM?._debug);
    if (await page.$('#hk-name-gate')) {
      await page.type('#hkngInput','آزمایش');
      await page.$eval('#hk-name-gate form', f=>f.requestSubmit());
      await page.waitForFunction(() => !document.querySelector('#hk-name-gate'));
    }
    await page.click('#olCvPlay');
    const lookup = await page.evaluate(()=>MATHFILM._debug.scenes.map(s=>s.id));
    const first = lookup.indexOf(data.timeline[0].id);
    await page.evaluate(i=>{MATHFILM._debug.at(i,1);MATHFILM._debug.play();},first);
    await page.waitForFunction(()=>{const x=MATHFILM._debug;return !x.audio.paused && !x.audio.error && x.audio.currentTime > 1.25;},{timeout:12000});
    await page.evaluate(()=>MATHFILM._debug.pause());
    const saved = await page.evaluate(id=>JSON.parse(localStorage.getItem('hakim.mathfilm.v1'))[id].pos,id);
    assert.equal(saved.s,first,`${id}: paused scene saved`);
    assert.ok(saved.t > 1,`${id}: paused time saved`);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.MATHFILM?._debug);
    assert.equal(await page.$eval('#olCvRes',e=>e.hidden),false,`${id}: resume prompt`);
    await page.click('#olCvPlay');
    await page.waitForFunction((index,time)=>{const state=MATHFILM._debug.state();return state.cur===index && state.t>=time;},{timeout:10000},first,saved.t-.2);
    for (const [j, tl] of data.timeline.entries()) {
      const index = lookup.indexOf(tl.id);
      assert.ok(index > 0, `${id}/${tl.id}: missing scene`);
      await page.evaluate((i,t)=>{MATHFILM._debug.at(i,t);MATHFILM._debug.play();},index,tl.dur-.12);
      await page.waitForFunction((id,j,total)=>{
        const x=MATHFILM._debug, rec=JSON.parse(localStorage.getItem('hakim.mathfilm.v1')||'{}')[id];
        return rec && Object.keys(rec.seen||{}).filter(k=>k!=='s0').length >= j+1 && (j<total-1 ? x.state().cur>0 : !x.state().playing);
      },{timeout:10000},id,j,data.timeline.length);
    }
    let progress = await page.evaluate(id=>JSON.parse(localStorage.getItem('hakim.mathfilm.v1'))[id],id);
    assert.equal(progress.n,data.scenes.filter(s=>!s.card).length,`${id}: count`);
    assert.equal(progress.done,1,`${id}: done`);
    assert.equal(progress.pos,null,`${id}: end clears resume position`);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.MATHFILM?._debug);
    progress = await page.evaluate(id=>JSON.parse(localStorage.getItem('hakim.mathfilm.v1'))[id],id);
    assert.equal(progress.done,1,`${id}: completion persists after reload`);
    assert.deepEqual(errors,[],`${id}: player errors`);
    return data.timeline.length;
  } finally { await context.close(); }
}
(async()=>{
 const pup=require('puppeteer-core'), mod=process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await (mod.default||mod).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try {
   let count=0;
   // Two isolated players at a time keep Chromium stable in small CI runners.
   for(let i=0;i<ids.length;i+=2) count+=(await Promise.all(ids.slice(i,i+2).map(id=>runFilm(browser,id)))).reduce((a,b)=>a+b,0);
   assert.equal(count,42);
   console.log(`PASS: ${ids.length} films, ${count} seek-to-end completions; audio clock, resume and saved progress (not full listening)`);
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
