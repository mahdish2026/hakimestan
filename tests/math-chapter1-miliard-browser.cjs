// Browser check for the corrected page 18–19 scenes; not a human AV review.
'use strict';
const assert = require('node:assert/strict');
const BASE = process.env.BASE_URL || 'http://localhost:8000/';
(async () => {
  const pup = require('puppeteer-core'), chrome = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const binary = process.env.CHROME_PATH || await (chrome.default || chrome).executablePath();
  const browser = await pup.launch({ executablePath: binary, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewport({ width: 390, height: 812, isMobile: true, hasTouch: true });
    await page.setBypassServiceWorker(true);
    await page.goto(`${BASE}games/math-film-miliard.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.MATHFILM?._debug);
    if (await page.$('#hk-name-gate')) {
      await page.type('#hkngInput', 'آزمایش');
      await page.$eval('#hk-name-gate form', f => f.requestSubmit());
      await page.waitForFunction(() => !document.querySelector('#hk-name-gate'));
    }
    await page.click('#olCvPlay');
    const scenes = [
      ['s02', 18.85, 46, ['۱۰٬۰۰۰٬۰۰۰', '۱۰۰٬۰۰۰٬۰۰۰', '۱٬۰۰۰٬۰۰۰٬۰۰۰']],
      ['s03', 25.20, 68, ['۵۰۰ میلیون', '۸۰۰ میلیون', '۹۰۰ میلیون', '۱۰۰۰ میلیون']],
      ['s04', 23.20, 61, ['میلیارد', 'میلیون', 'هزار', 'یکان']]
    ];
    for (const [id, before, after, expected] of scenes) {
      const index = await page.evaluate(id => MATHFILM._debug.scenes.findIndex(s => s.id === id), id);
      assert.ok(index >= 0, id);
      await page.evaluate((i,t) => { MATHFILM._debug.at(i,t); MATHFILM._debug.play(); }, index, before);
      await page.waitForFunction(() => MATHFILM._debug.state().waiting, { timeout: 8000 });
      const clocks = await page.evaluate(() => ({ video: MATHFILM._debug.state().t, audio: MATHFILM._debug.audio.currentTime, error: MATHFILM._debug.audio.error?.code || null }));
      assert.equal(clocks.error, null, id); assert.ok(Math.abs(clocks.video - clocks.audio) < .5, id);
      await page.click('#olGo');
      await page.evaluate((i,t) => MATHFILM._debug.at(i,t), index, after);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const text = await page.evaluate(() => Array.from(document.querySelectorAll('svg')).map(el => el.textContent).join(' '));
      for (const value of expected) assert.ok(text.includes(value), `${id}: ${value}`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    }
    // First row answers emerge at their own narrated times, rather than together.
    const pattern = await page.evaluate(() => MATHFILM._debug.scenes.findIndex(s => s.id === 's03'));
    async function visibleAt(time, value) {
      await page.evaluate((i,t) => MATHFILM._debug.at(i,t), pattern, time);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      return page.evaluate(value => Array.from(document.querySelectorAll('svg text')).filter(e => e.textContent === value).some(e => {
        for (let n = e; n && n instanceof SVGElement; n = n.parentElement) {
          if (Number(getComputedStyle(n).opacity) < .1 || getComputedStyle(n).display === 'none') return false;
        }
        return true;
      }), value);
    }
    assert.equal(await visibleAt(36.6, '۸۰۰٬۰۰۰٬۰۰۰'), true);
    assert.equal(await visibleAt(36.6, '۹۰۰٬۰۰۰٬۰۰۰'), false);
    assert.equal(await visibleAt(38.0, '۹۰۰٬۰۰۰٬۰۰۰'), true);
    assert.equal(await visibleAt(38.0, '۱٬۰۰۰٬۰۰۰٬۰۰۰'), false);
    assert.equal(await visibleAt(39.2, '۱٬۰۰۰٬۰۰۰٬۰۰۰'), true);
    assert.deepEqual(errors, []);
    console.log('PASS: milliard s02–s04 mobile controls, audio clock, rendered answers and staggered pattern steps (not human AV review)');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
