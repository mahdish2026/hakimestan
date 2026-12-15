/* Responsive/runtime smoke test for the corrected percent film.
 * This checks rendering and playback, not spoken-word accuracy or human AV sign-off. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const puppeteer = require('puppeteer-core');
const chromiumModule = require('@sparticuz/chromium');
const Chromium = chromiumModule.default || chromiumModule;

let data;
vm.runInNewContext(fs.readFileSync('games/math-film/tarkib95/data.js', 'utf8'), {
  MATHFILM: { data: value => { data = value; } }
});
const origin = new URL(process.env.BASE_URL || 'http://localhost:8000/').origin;
const filmUrl = new URL('games/math-film-tarkib95.html', process.env.BASE_URL || 'http://localhost:8000/').href;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || await Chromium.executablePath(),
    args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
  });
  const pageErrors = [];
  const assetErrors = [];
  try {
    for (const width of [320, 390, 768, 1280]) {
      const page = await browser.newPage();
      await page.setViewport({ width, height: 900, isMobile: width < 500, hasTouch: width < 500 });
      await page.setBypassServiceWorker(true);
      page.on('pageerror', error => pageErrors.push(`${width}px: ${error.message}`));
      page.on('response', response => {
        if (new URL(response.url()).origin === origin && response.status() >= 400) {
          assetErrors.push(`${width}px: HTTP ${response.status()} ${response.url()}`);
        }
      });
      page.on('requestfailed', request => {
        const error = request.failure()?.errorText || '';
        // Rendering another scene replaces its image request; Chromium reports that
        // expected cancellation as ERR_ABORTED. Final/current media are checked below.
        if (new URL(request.url()).origin === origin && !error.includes('ERR_ABORTED')) {
          assetErrors.push(`${width}px: ${request.url()} ${error}`);
        }
      });
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem('hakimestan_student_name', 'آزمایش');
        localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({ tarkib95: { seen: true, n: 3 } }));
      });
      const response = await page.goto(filmUrl, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200, `film page at ${width}px`);
      await page.waitForFunction(() => window.MATHFILM?._debug && document.querySelector('#olPlay'), { timeout: 15000 });
      const runtimeIds = await page.evaluate(() => MATHFILM._debug.scenes.map(scene => scene.id));
      for (const scene of data.scenes) assert.ok(runtimeIds.includes(scene.id), `${scene.id}: player scene at ${width}px`);
      const pageWidth = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      assert.ok(pageWidth.scrollWidth <= pageWidth.width, `horizontal page overflow at ${width}px`);

      // Sample every spoken beat at two points. Catch off-board SVG labels and
      // non-finite geometry without relying on a single screenshot/frame.
      for (const timeline of data.timeline) {
        const sceneIndex = runtimeIds.indexOf(timeline.id);
        assert.ok(sceneIndex >= 0, `${timeline.id}: runtime index`);
        for (let beat = 0; beat < timeline.cues.length; beat++) {
          const span = timeline.ends[beat] - timeline.cues[beat];
          for (const fraction of [0.25, 0.75]) {
            const time = timeline.cues[beat] + span * fraction;
            await page.evaluate((index, t) => MATHFILM._debug.at(index, t), sceneIndex, time);
            await page.evaluate(() => new Promise(requestAnimationFrame));
            const result = await page.evaluate(() => {
              const root = document.querySelector('.mf-an');
              if (!root) return { missing: true };
              const bounds = root.getBoundingClientRect();
              const overflow = [];
              const invalid = [];
              for (const element of root.querySelectorAll('text')) {
                if (!element.textContent.trim()) continue;
                let visible = true;
                for (let parent = element; parent && parent instanceof SVGElement; parent = parent.parentElement) {
                  const style = getComputedStyle(parent);
                  if (Number(style.opacity) < 0.2 || style.display === 'none' || style.visibility === 'hidden') {
                    visible = false;
                    break;
                  }
                }
                if (!visible) continue;
                const rect = element.getBoundingClientRect();
                if (rect.width > 2 && (rect.left < bounds.left - 5 || rect.right > bounds.right + 5 ||
                    rect.top < bounds.top - 5 || rect.bottom > bounds.bottom + 5)) {
                  overflow.push(element.textContent.trim());
                }
              }
              for (const element of root.querySelectorAll('*')) {
                for (const attribute of element.attributes) {
                  if (/NaN|Infinity/.test(attribute.value)) invalid.push(`${element.tagName}.${attribute.name}=${attribute.value}`);
                }
              }
              return { overflow, invalid };
            });
            assert.notEqual(result.missing, true, `${timeline.id}: missing animation at ${width}px`);
            assert.deepEqual(result.overflow, [], `${timeline.id}: SVG text outside board at ${width}px`);
            assert.deepEqual(result.invalid, [], `${timeline.id}: invalid SVG geometry at ${width}px`);
          }
        }
      }

      // Load and play an actual MP3 on the page, and compare its browser duration
      // with the narration timing stored in the generated timeline.
      const firstNarratedIndex = runtimeIds.indexOf('s01');
      await page.evaluate(index => MATHFILM._debug.at(index, 1), firstNarratedIndex);
      await page.waitForFunction(() => MATHFILM._debug.audio.readyState >= 1 && !MATHFILM._debug.audio.error,
        { timeout: 15000 });
      await page.click('#olPlay');
      await page.waitForFunction(() => MATHFILM._debug.audio.readyState >= 2 && MATHFILM._debug.audio.currentTime > 1.1,
        { timeout: 8000 });
      const audio = await page.evaluate(() => ({
        source: MATHFILM._debug.audio.currentSrc,
        duration: MATHFILM._debug.audio.duration,
        currentTime: MATHFILM._debug.audio.currentTime,
        error: MATHFILM._debug.audio.error?.code ?? null
      }));
      assert.ok(audio.source.endsWith('/tarkib95/a/s01.mp3'), `correct scene audio at ${width}px`);
      assert.ok(Math.abs(audio.duration - data.timeline.find(item => item.id === 's01').adur) <= 0.2,
        `audio duration and timeline agree at ${width}px`);
      assert.ok(audio.currentTime > 1.1 && audio.error === null, `audio plays at ${width}px`);
      await page.evaluate(() => MATHFILM._debug.pause());
      await page.close();
      console.log(`PASS ${width}px: all ${data.scenes.length} scenes / ${data.timeline.reduce((sum, item) => sum + item.cues.length * 2, 0)} beat samples; player audio plays`);
    }
    assert.deepEqual(pageErrors, [], `JavaScript errors: ${pageErrors.join(' | ')}`);
    assert.deepEqual(assetErrors, [], `local asset errors: ${assetErrors.join(' | ')}`);
    console.log('PASS: Tarkib95 browser/rendering/audio smoke test at 320, 390, 768 and 1280 px');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
