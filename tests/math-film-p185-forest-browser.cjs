'use strict';
// Responsive and browser-decoding smoke test for the open-ended p185 sample film.
// It does not certify human pronunciation, semantic adequacy, or AV synchronization.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const puppeteer = require('puppeteer-core');
const chromiumModule = require('@sparticuz/chromium');
const Chromium = chromiumModule.default || chromiumModule;
const base = process.env.BASE_URL || 'http://localhost:8000/';
const filmUrl = new URL('games/math-film-p185-forest.html', base).href;
const origin = new URL(base).origin;
const signalReport = JSON.parse(fs.readFileSync('tools/math-film/review/p185-forest-audio-signal.json', 'utf8'));

(async () => {
  assert.equal(signalReport.scenes.length, 5);
  for (const scene of signalReport.scenes) {
    const bytes = fs.readFileSync(scene.path);
    assert.equal(bytes.length, scene.bytes, `${scene.id}: pinned file size`);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), scene.sha256, `${scene.id}: pinned audio hash`);
    assert.ok(scene.decodedPcmSamplePeak < signalReport.measurement.sampleCeiling, `${scene.id}: PCM sample ceiling`);
  }

  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || await Chromium.executablePath(),
    args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
  });
  const errors = [];
  let measured;
  let directFractionalSeekVerified = false;
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (new URL(response.url()).origin === origin && response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`);
    });
    page.on('requestfailed', request => {
      const failure = request.failure()?.errorText || '';
      if (new URL(request.url()).origin === origin && !failure.includes('ERR_ABORTED') && !failure.includes('ERR_CANCELED')) {
        errors.push(`${request.url()} ${failure}`);
      }
    });
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewport({ width, height: 900, isMobile: width < 500, hasTouch: width < 500 });
      const response = await page.goto(filmUrl, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200, `page loads at ${width}px`);
      await page.waitForFunction(() => window.P185FOREST_REVIEW && window.P185ForestData?.scenes?.length === 5, { timeout: 15000 });
      await page.waitForFunction(() => {
        const audio = document.querySelector('#forest-audio');
        return audio && audio.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 0;
      }, { timeout: 15000 });
      assert.equal(await page.$eval('#scene-nav .scene-button', el => el.parentElement.children.length), 5);
      assert.ok(await page.$eval('#film-title', el => el.textContent.includes('حفظ جنگل‌ها')));
      assert.ok(await page.$eval('.notice', el => el.textContent.includes('غیرانحصاری')));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `page overflow at ${width}px`);

      if (!measured) {
        measured = await page.evaluate(async () => {
          const context = new AudioContext();
          const out = [];
          for (const scene of window.P185ForestData.scenes) {
            const response = await fetch(scene.audio, { cache: 'no-store' });
            if (!response.ok) throw new Error(`audio HTTP ${response.status}: ${scene.audio}`);
            const bytes = await response.arrayBuffer();
            const buffer = await context.decodeAudioData(bytes.slice(0));
            let peak = 0;
            let samples = 0;
            for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
              const data = buffer.getChannelData(channel);
              samples += data.length;
              for (let i = 0; i < data.length; i++) if (Math.abs(data[i]) > peak) peak = Math.abs(data[i]);
            }
            out.push({ id: scene.id, duration: buffer.duration, peak, samples });
          }
          await context.close();
          return out;
        });
        assert.equal(measured.length, signalReport.scenes.length);
        measured.forEach((actual, index) => {
          const expected = signalReport.scenes[index];
          assert.equal(actual.id, expected.id);
          assert.ok(Math.abs(actual.duration - expected.durationSeconds) < 0.01, `${actual.id}: decoded duration`);
          assert.ok(Math.abs(actual.peak - expected.decodedPcmSamplePeak) < 0.0001, `${actual.id}: decoded PCM sample peak`);
          assert.equal(actual.samples, expected.decodedPcmSampleCount, `${actual.id}: decoded sample count`);
        });
      }

      await page.click('#play-all');
      await page.waitForFunction(() => {
        const audio = document.querySelector('#forest-audio');
        return audio && !audio.paused && audio.currentTime > 0.35;
      }, { timeout: 8000 });
      const pausedAt = await page.$eval('#forest-audio', audio => audio.currentTime);
      await page.$eval('#forest-audio', audio => audio.pause());
      await page.waitForFunction(() => document.querySelector('#play-all').textContent.includes('ادامهٔ روایت'));
      await page.click('#play-all');
      await page.waitForFunction(previous => {
        const audio = document.querySelector('#forest-audio');
        return audio && !audio.paused && audio.currentTime > previous + 0.15;
      }, { timeout: 8000 }, pausedAt);
      await page.$eval('#forest-audio', audio => audio.dispatchEvent(new Event('ended')));
      await page.waitForFunction(() => {
        const state = window.P185FOREST_REVIEW.state();
        return state.id === 's01' && state.playing && state.time > 0.15 && state.source.endsWith('/p185-forest/a/s01.mp3');
      }, { timeout: 15000 });
      await page.$eval('#forest-audio', audio => audio.pause());
      await page.evaluate(() => window.P185FOREST_REVIEW.seek('s03', 0));
      await page.waitForFunction(() => {
        const state = window.P185FOREST_REVIEW.state();
        return state.id === 's03' && state.time < 0.1 && state.source.endsWith('/p185-forest/a/s03.mp3');
      }, { timeout: 15000 });
      if (width === 320) {
        const rangeResponse = await page.evaluate(async () => {
          const source = new URL(window.P185ForestData.scenes[3].audio, location.href);
          const response = await fetch(source, { headers: { Range: 'bytes=0-127' } });
          return { status: response.status, contentRange: response.headers.get('Content-Range') };
        });
        const mediaSeekable = await page.$eval('#forest-audio', audio => audio.seekable.length > 0 && audio.seekable.end(0) >= 0.5);
        if (rangeResponse.status === 206 && rangeResponse.contentRange?.startsWith('bytes 0-127/') && mediaSeekable) {
          await page.evaluate(() => window.P185FOREST_REVIEW.seek('s03', 0.5));
          await page.waitForFunction(() => {
            const state = window.P185FOREST_REVIEW.state();
            return state.id === 's03' && Math.abs(state.time - 0.5) < 0.1;
          }, { timeout: 8000 });
          directFractionalSeekVerified = true;
          await page.evaluate(() => window.P185FOREST_REVIEW.seek('s03', 0));
        } else if (!mediaSeekable) {
          assert.equal(await page.evaluate(() => window.P185FOREST_REVIEW.seek('s03', 0.5)), false, 'the reviewer must not claim an unsupported fractional seek succeeded');
        }
      }
      assert.ok(await page.$eval('#scene-title', el => el.textContent.includes('زیستگاه')));
      console.log(`PASS ${width}px: all five clips decode, sequential playback advances, reviewer scene selection works; total ${signalReport.totalDurationSeconds.toFixed(2)}s`);
    }
    await page.goto(`${filmUrl}#s03`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.P185FOREST_REVIEW?.state().id === 's03', { timeout: 15000 });

    // Exercise the installed worker, its precache, Range responder, and actual offline playback.
    await page.evaluate(async workerPath => {
      await navigator.serviceWorker.register(workerPath);
      await navigator.serviceWorker.ready;
    }, new URL('sw.js', base).pathname);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 60000 });
    const cacheChecks = await page.evaluate(async paths => Promise.all(paths.map(async path => [path, !!await caches.match(new URL(path, location.origin + '/').href)])), [
      'games/math-film-p185-forest.html',
      'games/math-film/p185-forest/data.js',
      'games/math-film/p185-forest/player.js',
      ...Array.from({ length: 5 }, (_, index) => `games/math-film/p185-forest/a/s0${index}.mp3`)
    ]);
    assert.ok(cacheChecks.every(([, cached]) => cached), `p185 page/player/audio precache: ${JSON.stringify(cacheChecks)}`);
    const rangeResult = await page.evaluate(async () => {
      const response = await fetch(new URL('/games/math-film/p185-forest/a/s03.mp3', location.origin), { headers: { Range: 'bytes=0-127' } });
      return { status: response.status, bytes: (await response.arrayBuffer()).byteLength, contentRange: response.headers.get('Content-Range') };
    });
    assert.deepEqual(rangeResult, { status: 206, bytes: 128, contentRange: `bytes 0-127/${signalReport.scenes[3].bytes}` });
    await page.setOfflineMode(true);
    const offlineResponse = await page.goto(filmUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    assert.equal(offlineResponse.status(), 200, 'p185 film shell loads while offline');
    await page.waitForFunction(() => window.P185FOREST_REVIEW && document.querySelector('#forest-audio')?.readyState >= 1, { timeout: 15000 });
    assert.equal(await page.$eval('#film-title', element => element.textContent.includes('حفظ جنگل‌ها')), true);
    assert.equal(await page.evaluate(() => window.P185FOREST_REVIEW.seek('s00', 0.5)), true, 'the installed worker makes an offline sub-second seek available');
    await page.waitForFunction(() => Math.abs(window.P185FOREST_REVIEW.state().time - 0.5) < 0.1, { timeout: 8000 });
    await page.evaluate(() => window.P185FOREST_REVIEW.seek('s00', 0));
    await page.waitForFunction(() => window.P185FOREST_REVIEW.state().time < 0.1, { timeout: 8000 });
    await page.click('#play-all');
    await page.waitForFunction(() => {
      const audio = document.querySelector('#forest-audio');
      return audio && !audio.paused && audio.currentTime > 0.35;
    }, { timeout: 8000 });
    await page.setOfflineMode(false);
    assert.deepEqual(errors, [], `browser errors/assets: ${errors.join(' | ')}`);
    console.log(`PASS: p185 audio hashes and decoded PCM peaks (${Math.max(...measured.map(item => item.peak)).toFixed(3)} max); deep-link, four viewport widths, ${directFractionalSeekVerified ? 'native' : 'offline-SW'} fractional seek and offline playback`);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
