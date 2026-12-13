/* Browser interaction regression only; does not certify narration or AV synchronization.
 * Serve the repository on localhost:8000, install puppeteer-core, and set CHROME_PATH.
 * BASE_URL can override the server address. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const BASE = process.env.BASE_URL || 'http://localhost:8000/';
const ids = ['morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137'];
(async () => {
  const pup = require('puppeteer-core');
  const chrome = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const binary = process.env.CHROME_PATH || await (chrome.default || chrome).executablePath();
  const browser = await pup.launch({executablePath: binary, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']});
  try {
    for (const [i, id] of ids.entries()) {
      let data;
      vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'games/math-film', id, 'data.js'), 'utf8'), {MATHFILM: {data: v => { data = v; }}});
      const pause = data.timeline[0].pauses[0].t;
      const context = await browser.createBrowserContext();
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.setViewport({width: i % 2 ? 390 : 320, height: 812, isMobile: true, hasTouch: true});
        await page.setBypassServiceWorker(true);
        await page.goto(`${BASE}games/math-film-${id}.html`, {waitUntil: 'domcontentloaded'});
        await page.waitForFunction(() => window.MATHFILM?._debug);
        if (await page.$('#hk-name-gate')) {
          await page.type('#hkngInput', 'آزمایش');
          await page.$eval('#hk-name-gate form', form => form.requestSubmit());
          await page.waitForFunction(() => !document.querySelector('#hk-name-gate'));
        }
        await page.click('#olCvPlay');
        await page.waitForFunction(() => MATHFILM._debug.state().playing);
        await page.click('#olNext');
        await page.waitForFunction(() => MATHFILM._debug.state().cur === 1);
        await page.click('#olPlay');
        assert.equal(await page.evaluate(() => MATHFILM._debug.state().playing), false, `${id}: pause`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${id}: horizontal overflow`);
        assert.equal(await page.evaluate(() => MATHFILM._debug.audio.error?.code || null), null, `${id}: audio error`);
        await page.click('#olSubBtn');
        assert.equal(await page.$eval('#olSub', el => el.hidden), true, `${id}: subtitle toggle`);
        await page.click('#olSubBtn');
        assert.equal(await page.$eval('#olSub', el => el.hidden), false, `${id}: subtitle restore`);
        const rateBefore = await page.$eval('#olRate', el => el.getAttribute('aria-label'));
        await page.click('#olRate');
        assert.notEqual(await page.$eval('#olRate', el => el.getAttribute('aria-label')), rateBefore, `${id}: speed toggle`);
        await page.click('#olPrev');
        assert.equal(await page.evaluate(() => MATHFILM._debug.state().cur), 0, `${id}: previous section`);
        // Start just before the first thinking pause and exercise the real wait/resume path.
        await page.evaluate(t => { MATHFILM._debug.at(1, t - .3); MATHFILM._debug.play(); }, pause);
        await page.waitForFunction(() => MATHFILM._debug.state().waiting, {timeout: 8000});
        const clocks = await page.evaluate(() => ({film: MATHFILM._debug.state().t, audio: MATHFILM._debug.audio.currentTime}));
        assert.ok(Math.abs(clocks.film - clocks.audio) < .5, `${id}: audio/film clock at thinking pause`);
        assert.equal(await page.$eval('#olWait', el => el.classList.contains('on')), true, `${id}: thinking prompt`);
        assert.ok(await page.$eval('#olWaitQ', el => el.textContent.trim().length > 0), `${id}: question text`);
        await page.click('#olGo');
        assert.equal(await page.evaluate(() => MATHFILM._debug.state().playing && !MATHFILM._debug.state().waiting), true, `${id}: resume after question`);
        assert.deepEqual(errors, [], `${id}: JavaScript errors`);
      } finally { await context.close(); }
    }
    console.log(`PASS: ${ids.length} chapter-one drafts: mobile player controls and layout (not AV review)`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
