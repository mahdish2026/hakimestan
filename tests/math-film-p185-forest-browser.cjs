'use strict';
// Responsive and browser-decoding smoke test for the open-ended p185 sample film.
// It does not certify human pronunciation, semantic adequacy, or AV synchronization.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const puppeteer = require('puppeteer-core');
const chromiumModule = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
const Chromium = chromiumModule && (chromiumModule.default || chromiumModule);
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
      if (await page.$('#hk-name-gate')) {
        await page.type('#hkngInput', 'آزمایش');
        await page.$eval('#hk-name-gate form', form => form.requestSubmit());
        await page.waitForFunction(() => !document.querySelector('#hk-name-gate'));
      }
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

    // Scene s02's paper story is a four-beat motion tied to the narration playhead.
    // Under reduced motion, keep the complete diagram visible and stop the moving paper marker.
    await page.setViewport({ width: 320, height: 900, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    await page.evaluate(() => window.P185FOREST_REVIEW.seek('s02', 0));
    await page.waitForFunction(() => {
      const sequence = document.querySelector('#paper-sequence');
      return sequence && !sequence.hidden && sequence.dataset.beat === 'static' && window.P185FOREST_REVIEW.state().id === 's02';
    }, { timeout: 15000 });
    const paperLayout = await page.evaluate(() => {
      const stage = document.querySelector('#forest-stage').getBoundingClientRect();
      const card = document.querySelector('#visual-card').getBoundingClientRect();
      const sequence = document.querySelector('#paper-sequence').getBoundingClientRect();
      return { cardBottom: card.bottom, stageBottom: stage.bottom, sequenceBottom: sequence.bottom, steps: document.querySelectorAll('#paper-sequence .paper-step').length };
    });
    assert.equal(paperLayout.steps, 4, 'the paper story shows both sides, recycling, reuse and reduced resource pressure');
    assert.ok(paperLayout.cardBottom <= paperLayout.stageBottom + 1 && paperLayout.sequenceBottom <= paperLayout.stageBottom + 1, `paper story fits the 320px stage: ${JSON.stringify(paperLayout)}`);
    await page.$eval('#forest-audio', audio => audio.play());
    // صدا در ماشین‌های کند دیرتر شروع می‌شود؛ همین انتظار با حوصلهٔ بیشتر، سنجش را ضعیف نمی‌کند.
    await page.waitForFunction(() => document.querySelector('#paper-sequence')?.dataset.beat === '0' && document.querySelector('#forest-stage')?.classList.contains('is-playing'), { timeout: 30000 });
    const markerPositions = [];
    for (const [ratio, beat] of [[0.1, '0'], [0.45, '1'], [0.68, '2'], [0.9, '3']]) {
      await page.$eval('#forest-audio', (audio, fraction) => { audio.currentTime = audio.duration * fraction; audio.dispatchEvent(new Event('timeupdate')); }, ratio);
      await page.waitForFunction(expected => document.querySelector('#paper-sequence')?.dataset.beat === expected, { timeout: 20000 }, beat);
      await new Promise(resolve => setTimeout(resolve, 700));
      markerPositions.push(await page.$eval('#paper-sequence .paper-token', token => token.getBoundingClientRect().left));
    }
    assert.ok(markerPositions[0] > markerPositions[1] && markerPositions[1] > markerPositions[2] && markerPositions[2] > markerPositions[3], `paper marker travels through the four beats in RTL order: ${markerPositions}`);
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.$eval('#forest-audio', audio => { audio.currentTime = audio.duration * 0.9; audio.dispatchEvent(new Event('timeupdate')); });
    await page.waitForFunction(() => document.querySelector('#paper-sequence')?.dataset.beat === 'static');
    const reducedMotionStyles = await page.$eval('#paper-sequence', sequence => {
      const token = getComputedStyle(sequence.querySelector('.paper-token'));
      const step = getComputedStyle(sequence.querySelector('.paper-step'));
      return { tokenDisplay: token.display, tokenTransition: token.transitionProperty, tokenTransitionDuration: token.transitionDuration, stepTransition: step.transitionProperty, stepTransform: step.transform, visibleSteps: [...sequence.querySelectorAll('.paper-step')].every(node => Number(getComputedStyle(node).opacity) === 1) };
    });
    assert.deepEqual(reducedMotionStyles, { tokenDisplay: 'none', tokenTransition: 'none', tokenTransitionDuration: '0s', stepTransition: 'none', stepTransform: 'none', visibleSteps: true }, 'reduced motion leaves a still, fully visible paper diagram');
    await page.$eval('#forest-audio', audio => audio.pause());
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    console.log('PASS p185 paper-motion: four narration beats move the page marker; reduced motion freezes the marker and keeps every step visible.');

    await page.evaluate(() => localStorage.removeItem('hakim.mathfilm.v1'));
    await page.goto(filmUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.P185FOREST_REVIEW && window.HakimCompanion?.reportStage, { timeout: 15000 });
    await page.evaluate(() => {
      window.__p185Reports = [];
      const companion = window.HakimCompanion;
      const original = companion.reportStage;
      companion.reportStage = function (details) {
        window.__p185Reports.push(details);
        return original.call(companion, details);
      };
    });
    await page.click('#play-all');
    for (let index = 0; index < 5; index++) {
      const sceneId = `s0${index}`;
      await page.waitForFunction(expected => {
        const audio = document.querySelector('#forest-audio');
        const state = window.P185FOREST_REVIEW.state();
        return state.id === expected && state.playing && state.time > 0.25 && audio && !audio.paused;
      }, { timeout: 10000 }, sceneId);
      await page.$eval('#forest-audio', audio => audio.dispatchEvent(new Event('ended')));
      if (index < 4) {
        const nextId = `s0${index + 1}`;
        await page.waitForFunction(expected => {
          const state = window.P185FOREST_REVIEW.state();
          return state.id === expected && state.playing && state.time > 0.15;
        }, { timeout: 15000 }, nextId);
      }
    }
    const p185Progress = await page.evaluate(() => JSON.parse(localStorage.getItem('hakim.mathfilm.v1') || '{}')['p185-forest']);
    assert.equal(p185Progress.n, 5, 'all five completed scenes are counted in the shared math-film record');
    assert.equal(p185Progress.total, 5);
    assert.equal(p185Progress.done, 1, 'the sample is complete only after all five clips end');
    assert.equal(Object.keys(p185Progress.seen).filter(id => /^s0[0-4]$/.test(id) && p185Progress.seen[id]).length, 5);
    const progressReports = await page.evaluate(() => window.__p185Reports);
    assert.deepEqual(progressReports.map(report => [report.gameId, report.solved, report.total]), [
      ['math-film-p185-forest', 2, 5],
      ['math-film-p185-forest', 3, 5],
      ['math-film-p185-forest', 4, 5],
      ['math-film-p185-forest', 5, 5]
    ], 'the teacher companion receives the independent film id and four progress milestones');

    // Leave the current document first so hash initialization runs on a fresh page load.
    await page.goto('about:blank');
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
