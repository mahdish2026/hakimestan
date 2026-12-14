/* Smoke test only: run a local server at BASE_URL, install puppeteer-core and
 * @sparticuz/chromium (or set CHROME_PATH). Samples three times per scene;
 * it does not check teaching accuracy, audio, visual quality or synchronization. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const BASE = process.env.BASE_URL || 'http://localhost:8000/';
const ids = ['yadavari', 'miliard', 'morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137'];
(async () => {
  const pup = require('puppeteer-core');
  const chrome = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const binary = process.env.CHROME_PATH || await (chrome.default || chrome).executablePath();
  const browser = await pup.launch({ executablePath: binary, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const id of ids) {
      let data;
      vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'games/math-film', id, 'data.js'), 'utf8'), { MATHFILM: { data: value => { data = value; } } });
      const context = await browser.createBrowserContext();
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.setViewport({ width: 390, height: 812, isMobile: true, hasTouch: true });
        await page.setBypassServiceWorker(true);
        await page.goto(`${BASE}games/math-film-${id}.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.MATHFILM?._debug);
        if (await page.$('#hk-name-gate')) {
          await page.type('#hkngInput', 'آزمایش');
          await page.$eval('#hk-name-gate form', form => form.requestSubmit());
          await page.waitForFunction(() => !document.querySelector('#hk-name-gate'));
        }
        await page.click('#olCvPlay');
        await page.evaluate(() => MATHFILM._debug.pause());
        for (const [i, scene] of data.scenes.entries()) {
          const index = await page.evaluate(id => MATHFILM._debug.scenes.findIndex(s => s.id === id), scene.id);
          assert.ok(index >= 0, `${id}/${scene.id}: missing player scene`);
          for (const fraction of [0.1, 0.5, 0.9]) {
            await page.evaluate(([index, time]) => MATHFILM._debug.at(index, time), [index, data.timeline[i].dur * fraction]);
            assert.equal(await page.evaluate(() => MATHFILM._debug.state().id), scene.id, `${id}/${scene.id}: wrong player scene`);
            // Let the player's animation frame run, rather than checking only the seek call.
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${id}/${scene.id}: horizontal overflow`);
          }
        }
        assert.deepEqual(errors, [], `${id}: JavaScript errors during scene seeks`);
      } finally { await context.close(); }
    }
    console.log(`PASS: sampled scenes in ${ids.length} chapter-one films (not AV or content review)`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
