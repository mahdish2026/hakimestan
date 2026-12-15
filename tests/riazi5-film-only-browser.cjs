/* Chapter 3 retains its existing films and progress, without per-lesson games or certificates. */
'use strict';
const assert = require('node:assert/strict');
const pup = require('puppeteer-core');
(async () => {
  const mod = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const chrome = mod && (mod.default || mod);
  const browser = await pup.launch({executablePath: process.env.CHROME_PATH || await chrome.executablePath(), args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']});
  try {
    for (const n of [86, 88, 90]) {
      const page = await browser.newPage(), errors = [];
      page.on('pageerror', err => errors.push(err.message));
      await page.setViewport({width: 390, height: 844});
      await page.setBypassServiceWorker(true);
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem('hakimestan_student_name', 'آزمایش');
        localStorage.setItem('hakim.riazi5.v1', JSON.stringify({lessons:{86:{seen:{s0:1},games:{legacy:3},quiz:{best:5,tot:5},cert:true}}}));
      });
      await page.goto(`${process.env.BASE_URL || 'http://localhost:8000/'}games/riazi5-p${n}.html`, {waitUntil:'domcontentloaded'});
      await page.waitForSelector('#olCvPlay');
      assert.deepEqual(await page.$$eval('.ol-tabs button', els => els.map(e => e.dataset.p)), ['lesson']);
      assert.equal(await page.$('#p-cert,#p-quiz,[id^="p-g-"],#certNavBtn'), null);
      assert.ok(await page.$('a[href="math-ch3-end.html"]'));
      await page.$eval('#olCvPlay', b => b.click());
      await page.$$eval('#olScenes button', a => a[a.length-1].click());
      await new Promise(resolve => setTimeout(resolve, 200));
      assert.deepEqual(errors, []);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (n === 86) assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('hakim.riazi5.v1')).lessons[86].games.legacy), 3, 'old saves are not deleted');
      await page.close();
    }
    console.log('PASS: three chapter-three film-only players, navigation, legacy data and mobile layout');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
