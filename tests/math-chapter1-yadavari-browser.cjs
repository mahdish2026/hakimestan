/* Run with a local BASE_URL, puppeteer-core and CHROME_PATH (or @sparticuz/chromium).
 * Tests this corrected scene's playback and controls, not human AV synchronization. */
'use strict';
const assert = require('node:assert/strict');
const BASE = process.env.BASE_URL || 'http://localhost:8000/';
(async () => {
  const pup = require('puppeteer-core');
  const chrome = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const binary = process.env.CHROME_PATH || await (chrome.default || chrome).executablePath();
  const browser = await pup.launch({ executablePath: binary, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewport({ width: 390, height: 812, isMobile: true, hasTouch: true });
    await page.setBypassServiceWorker(true);
    await page.goto(`${BASE}games/math-film-yadavari.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.MATHFILM?._debug);
    if (await page.$('#hk-name-gate')) {
      await page.type('#hkngInput', 'آزمایش');
      await page.$eval('#hk-name-gate form', f => f.requestSubmit());
      await page.waitForFunction(() => !document.querySelector('#hk-name-gate'));
    }
    await page.click('#olCvPlay');
    // The debug scene list includes the introductory bismillah card.
    const index = await page.evaluate(() => MATHFILM._debug.scenes.findIndex(s => s.id === 's10'));
    assert.ok(index >= 0);
    await page.evaluate(index => { MATHFILM._debug.at(index, 26.55); MATHFILM._debug.play(); }, index);
    await page.waitForFunction(() => MATHFILM._debug.state().waiting, { timeout: 8000 }).catch(async e => { console.error(await page.evaluate(() => ({ state: MATHFILM._debug.state(), currentTime: MATHFILM._debug.audio.currentTime, error: MATHFILM._debug.audio.error?.code, src: MATHFILM._debug.audio.currentSrc }))); throw e; });
    const clocks = await page.evaluate(() => ({ video: MATHFILM._debug.state().t, audio: MATHFILM._debug.audio.currentTime, error: MATHFILM._debug.audio.error?.code || null }));
    assert.equal(clocks.error, null);
    assert.ok(Math.abs(clocks.video - clocks.audio) < .5, 'audio and film clock at pause');
    assert.match(await page.$eval('#olWaitQ', el => el.textContent), /صدیقه و مائده/);
    await page.click('#olGo');
    assert.equal(await page.evaluate(() => MATHFILM._debug.state().playing), true);
    await page.evaluate(index => MATHFILM._debug.at(index, 82), index);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const text = await page.evaluate(() => Array.from(document.querySelectorAll('svg')).map(el => el.textContent).join(' '));
    for (const expression of ['۹۴ × ۷ = ۶۵۸', '۹۴ × ۱۰ = ۹۴۰', '۶۵۸ + ۹۴۰ = ۱٬۵۹۸']) assert.ok(text.includes(expression), expression);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    assert.deepEqual(errors, []);
    // Page 13 number lines: question, pause, and all five answers.
    const axes = await page.evaluate(() => MATHFILM._debug.scenes.findIndex(s => s.id === 's21'));
    assert.ok(axes >= 0);
    await page.evaluate(i => { MATHFILM._debug.at(i, 17.25); MATHFILM._debug.play(); }, axes);
    await page.waitForFunction(() => MATHFILM._debug.state().waiting, { timeout: 8000 });
    assert.match(await page.$eval('#olWaitQ', el => el.textContent), /فاصله/);
    await page.click('#olGo');
    await page.evaluate(i => MATHFILM._debug.at(i, 44), axes);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const axesText = await page.evaluate(() => Array.from(document.querySelectorAll('svg')).map(el => el.textContent).join(' '));
    for (const n of ['۲۰٬۰۰۰', '۵۰٬۰۰۰', '۶۰۰٬۰۰۰', '۱٬۰۰۰٬۰۰۰', '۱٬۳۰۰٬۰۰۰']) assert.ok(axesText.includes(n), n);
    // Legacy numeric resume for s06 (index 7 before insertion) must still resume s06.
    await page.evaluate(() => localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({ yadavari: { seen: { s05: 1 }, last: 6, pos: { s: 7, t: 8 } } })));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.MATHFILM?._debug);
    assert.equal(await page.evaluate(() => MATHFILM._debug.state().id), 's06');
    const migrated = await page.evaluate(() => JSON.parse(localStorage.getItem('hakim.mathfilm.v1')).yadavari);
    assert.equal(migrated.pos.s, 8); assert.equal(migrated.seen.s05, 1);
    assert.deepEqual(errors, []);
    console.log('PASS: yadavari p13 and p15 scenes, pause/resume, audio clock, answers and legacy resume migration (not AV review)');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
