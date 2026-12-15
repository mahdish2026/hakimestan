'use strict';
// Human AV review console smoke test. This verifies the review tool and cue loading,
// not the spoken content, pronunciation, or actual AV synchronization.
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const chromiumModule = require('@sparticuz/chromium');
const Chromium = chromiumModule.default || chromiumModule;

const base = process.env.BASE_URL || 'http://localhost:8000/';
const reviewUrl = new URL('tools/math-film/review/av-review.html', base).href;
const origin = new URL(base).origin;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || await Chromium.executablePath(),
    args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
  });
  const pageErrors = [];
  const assetErrors = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 900, isMobile: true, hasTouch: true });
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (new URL(response.url()).origin === origin && response.status() >= 400) {
        assetErrors.push(`HTTP ${response.status()} ${response.url()}`);
      }
    });
    page.on('requestfailed', request => {
      const failure = request.failure()?.errorText || '';
      if (new URL(request.url()).origin === origin && !failure.includes('ERR_ABORTED') && !failure.includes('ERR_CANCELED')) {
        assetErrors.push(`${request.url()} ${failure}`);
      }
    });
    await page.evaluateOnNewDocument(() => localStorage.removeItem('hakim.mathfilm.av-review.v1'));
    const response = await page.goto(reviewUrl, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, 'review console page loads');
    await page.waitForFunction(() => document.querySelectorAll('.cue-card').length === 35, { timeout: 15000 });
    assert.equal(await page.$eval('#count-total', el => el.textContent), '35', 'all human review items appear');
    assert.equal(await page.$eval('#count-pending', el => el.textContent), '35', 'no item is pre-approved');
    const mobileWidth = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(mobileWidth.scroll <= mobileWidth.inner, `mobile overflow: ${JSON.stringify(mobileWidth)}`);

    await page.click('[data-cue-id="tarkib95-full"] .cue-open');
    await page.waitForFunction(() => {
      const state = document.querySelector('#film-player')?.contentWindow?.MATHFILM?._debug?.state();
      return state && state.id === 's00';
    }, { timeout: 30000 });

    await page.click('[data-cue-id="p185-forest-s03"] .cue-open');
    await page.waitForFunction(() => {
      const state = document.querySelector('#film-player')?.contentWindow?.P185FOREST_REVIEW?.state();
      return state && state.id === 's03' && Math.abs(state.time) < 0.1 && state.source.endsWith('/p185-forest/a/s03.mp3');
    }, { timeout: 30000 });

    await page.click('[data-cue-id="taqaron-motion-s02-4-1"] .cue-open');
    await page.waitForFunction(() => {
      const state = document.querySelector('#film-player')?.contentWindow?.MATHFILM?._debug?.state();
      return state && state.id === 's02' && Math.abs(state.t - 52.72) < 0.1;
    }, { timeout: 30000 });
    const taqaronAudio = await page.evaluate(() => ({
      source: document.querySelector('#film-player').contentWindow.MATHFILM._debug.audio.currentSrc,
      status: document.querySelector('#player-status').textContent
    }));
    assert.ok(taqaronAudio.source.endsWith('/taqaron/a/s02.mp3'), `taqaron scene audio loaded: ${taqaronAudio.source}`);
    assert.match(taqaronAudio.status, /۵۲٫۷۲|52\.72|۵۲٫۷|52\.7/);

    await page.click('[data-cue-id="makhlut66-s01-15-66"] .cue-open');
    await page.waitForFunction(() => {
      const state = document.querySelector('#film-player')?.contentWindow?.MATHFILM?._debug?.state();
      return state && state.id === 's01' && Math.abs(state.t - 15.66) < 0.1;
    }, { timeout: 30000 });
    const makhlutAudio = await page.evaluate(() => document.querySelector('#film-player').contentWindow.MATHFILM._debug.audio.currentSrc);
    assert.ok(makhlutAudio.endsWith('/makhlut66-preview/a/s01.mp3'), `preview audio loaded: ${makhlutAudio}`);

    await page.select('[data-cue-id="makhlut66-s01-15-66"] select', 'pass');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('hakim.mathfilm.av-review.v1')));
    assert.equal(saved.version, 1);
    assert.equal(saved.entries['makhlut66-s01-15-66'].status, 'pass');
    assert.equal(await page.$eval('#count-reviewed', el => el.textContent), '1');
    assert.equal(await page.$eval('#count-pending', el => el.textContent), '34');

    await page.setViewport({ width: 1280, height: 900 });
    const desktopWidth = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(desktopWidth.scroll <= desktopWidth.inner, `desktop overflow: ${JSON.stringify(desktopWidth)}`);
    assert.deepEqual(pageErrors, [], `JavaScript errors: ${pageErrors.join(' | ')}`);
    assert.deepEqual(assetErrors, [], `local asset failures: ${assetErrors.join(' | ')}`);
    console.log('PASS: 35 cues load; tarkib95, p185 forest, taqaron and makhlut66 preview seek to their target; local status saving and mobile/desktop layout pass. Human AV sign-off is still pending.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
