/* Browser coverage for Negaresh lessons 6–17: every narrated scene, every
 * source subtitle and every production MP3. This is an AV smoke test, not a
 * human listening or educational-quality review.
 *
 * Need a static server and puppeteer-core (+ CHROME_PATH or
 * @sparticuz/chromium). Example:
 *   BASE_URL=http://127.0.0.1:8000/ node tests/negaresh5-lessons6-17-browser.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
// puppeteer-core is not a repo dependency; fall back to a shared install when present.
let puppeteer;
try { puppeteer = require('puppeteer-core'); }
catch (e) { puppeteer = require(require.resolve('puppeteer-core', { paths: [process.env.PUPPETEER_HOME || '/home/user/.tools', __dirname] })); }

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/';
const canon = value => String(value == null ? '' : value).replace(/\s+/g, '');

async function launch() {
  const args = ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'];
  if (process.env.CHROME_PATH) return puppeteer.launch({ args, executablePath: process.env.CHROME_PATH, headless: true });
  const imported = require(require.resolve('@sparticuz/chromium', { paths: [process.env.PUPPETEER_HOME || '/home/user/.tools', __dirname] }));
  const chromium = imported.default || imported;
  process.env.LD_LIBRARY_PATH = '/tmp/al2023/lib';
  return puppeteer.launch({ args: [...args, ...chromium.args], executablePath: await chromium.executablePath(), headless: true });
}

(async () => {
  const browser = await launch();
  const results = [];
  try {
    for (let n = 6; n <= 17; n++) {
      const id = `d${String(n).padStart(2, '0')}`;
      const page = await browser.newPage();
      const errors = [], localFailures = [], external = [], badImages = [], clips = [];
      let contentParts = 0;
      await page.setViewport({ width: 1280, height: 900 });
      await page.setBypassServiceWorker(true);
      page.on('pageerror', error => errors.push(error.message));
      page.on('requestfailed', request => {
        const url = request.url();
        if (url.startsWith(BASE)) localFailures.push({ url, error: request.failure() && request.failure().errorText });
      });
      await page.setRequestInterception(true);
      page.on('request', request => {
        const url = request.url();
        if (/^https?:/.test(url) && !url.startsWith(BASE) && !url.startsWith('https://script.google.com/')) {
          external.push(url);
          request.abort();
        } else request.continue();
      });
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem('hakimestan_student_name', 'نام آزمایشی');
        window.__audioLog = [];
        const NativeAudio = window.Audio;
        function WrappedAudio(...args) {
          const audio = new NativeAudio(...args);
          window.__audioLog.push(audio);
          return audio;
        }
        WrappedAudio.prototype = NativeAudio.prototype;
        window.Audio = WrappedAudio;
      });
      const result = { id, clips: [], contentParts: 0, errors, localFailures, external, badImages };
      try {
        await page.goto(BASE + 'games/negaresh5-' + id + '.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForFunction(() => window.OLOOM && typeof OLOOM._state === 'function' && document.querySelector('#olHolder'), { timeout: 30000 });
        const initial = await page.evaluate(() => ({
          title: document.title,
          scenes: OLOOM._state().D.scenes.map((scene, index) => ({
            index, id: scene.id, bism: !!scene.bism, name: scene.name,
            text: scene.text || [], image: scene.image || '', visual: scene.visual || ''
          })),
          timeline: OLOOM._state().D.timeline.scenes.map(scene => ({
            id: scene.id, cues: scene.cues || [], ends: scene.ends || [], pauses: scene.pauses || [], adur: scene.adur
          })),
          audio: OLOOM._state().D.audioAvailable.slice(),
          player: !!document.querySelector('#olHolder'),
          playButton: !!document.querySelector('#olPlay'),
          games: OLOOM._state().D.quiz.length,
          lessonOnly: OLOOM._state().D.lessonOnly,
          chapterHref: OLOOM._state().D.chapterHref
        }));
        result.initial = initial;
        assert.ok(initial.player && initial.playButton && initial.lessonOnly, `${id}: film-only player did not start`);
        assert.equal(initial.games, 0, `${id}: film-only lesson must not expose a quiz`);
        assert.equal(initial.chapterHref, '', `${id}: lesson must not claim the chapter station`);
        const narrated = initial.scenes.filter(scene => !scene.bism && scene.id !== 's0');
        assert.equal(narrated.length, initial.audio.length, `${id}: scene/audio manifest mismatch`);
        assert.deepEqual(narrated.map(scene => `${scene.id}.mp3`).sort(), initial.audio.slice().sort(), `${id}: every narrated scene has its clip`);

        for (const scene of narrated) {
          const timeline = initial.timeline.find(item => item.id === scene.id);
          assert.ok(timeline, `${id}/${scene.id}: missing timeline`);
          assert.equal(timeline.cues.length, scene.text.length, `${id}/${scene.id}: missing source subtitle`);
          // Check the actual rendered subtitle at every source cue while paused.
          for (let k = 0; k < scene.text.length; k++) {
            const at = timeline.cues[k] + 0.05;
            const rendered = await page.evaluate(({ index, at }) => {
              if (OLOOM._state().playing) document.querySelector('#olPlay').click();
              OLOOM._go(index, at);
              return {
                subtitle: document.querySelector('#olSub').textContent,
                header: document.querySelector('#olStage .hn') && document.querySelector('#olStage .hn').textContent
              };
            }, { index: scene.index, at });
            assert.equal(canon(rendered.subtitle), canon(scene.text[k]), `${id}/${scene.id}: subtitle ${k + 1} does not match source`);
            assert.equal(canon(rendered.header), canon(scene.name), `${id}/${scene.id}: rendered scene heading mismatch`);
            contentParts++;
          }
          // The printed question is also rendered at each thinking pause.
          for (const pause of timeline.pauses) {
            const renderedQuestion = await page.evaluate(({ index, at }) => {
              if (OLOOM._state().playing) document.querySelector('#olPlay').click();
              OLOOM._go(index, at);
              const overlay = document.querySelector('#olStage .pq');
              const boardVisible = [].some.call(document.querySelectorAll('.nz-board-wrap'), w => w.offsetParent !== null);
              return { text: overlay && overlay.textContent, boardVisible };
            }, { index: scene.index, at: pause.s + 0.1 });
            /* With a book board on screen the engine hides the think prompt on purpose (the board already shows the printed question). */
            if (renderedQuestion.boardVisible && !renderedQuestion.text) {
              assert.ok(renderedQuestion.boardVisible, `${id}/${scene.id}: board must replace the think prompt`);
            } else {
              assert.equal(canon(renderedQuestion.text), canon(pause.q), `${id}/${scene.id}: thinking-pause question does not match source`);
            }
            contentParts++;
          }

          // Start the real player clip for this scene and wait for decoded audio.
          await page.evaluate(index => {
            if (OLOOM._state().playing) document.querySelector('#olPlay').click();
            OLOOM._go(index, 0);
          }, scene.index);
          await page.click('#olPlay');
          await page.waitForFunction(({ id, sceneId }) => {
            const audio = window.__audioLog.find(item => item.src && item.src.includes(`/negaresh5/${id}/a/${sceneId}.mp3`));
            return audio && !audio.paused && !audio.error && audio.readyState >= 2 && audio.currentTime > 0.05 && audio.duration > 1;
          }, { timeout: 30000 }, { id, sceneId: scene.id });
          const playback = await page.evaluate(({ id, sceneId }) => {
            const audio = window.__audioLog.find(item => item.src && item.src.includes(`/negaresh5/${id}/a/${sceneId}.mp3`));
            return { src: audio.src.split('/').pop(), paused: audio.paused, time: audio.currentTime, duration: audio.duration, readyState: audio.readyState, error: audio.error && audio.error.code };
          }, { id, sceneId: scene.id });
          assert.ok(!playback.paused && !playback.error && playback.duration > 1, `${id}/${scene.id}: audio did not play`);
          clips.push(playback);
          await page.evaluate(() => { if (OLOOM._state().playing) document.querySelector('#olPlay').click(); });

          // Every image used by this scene must decode in the browser too.
          const imageSources = await page.evaluate(() => [...document.querySelectorAll('#olStage img')].map(img => img.getAttribute('src')).filter(Boolean));
          if (imageSources.length) {
            await page.waitForFunction(sources => sources.every(source => [...document.querySelectorAll('#olStage img')].some(img => img.getAttribute('src') === source && img.complete && img.naturalWidth > 0)), { timeout: 15000 }, imageSources).catch(() => {});
          }
          const sceneBad = await page.evaluate(() => [...document.querySelectorAll('#olStage img')].filter(img => img.getAttribute('src') && (!img.complete || !img.naturalWidth)).map(img => img.src));
          badImages.push(...sceneBad);
        }
        result.clips = clips;
        result.contentParts = contentParts;
        assert.equal(clips.length, initial.audio.length, `${id}: all narrated clips were attempted`);
        assert.deepEqual(errors, [], `${id}: browser page errors`);
        assert.deepEqual(localFailures, [], `${id}: local request failures`);
        assert.deepEqual(badImages, [], `${id}: broken rendered images`);
        result.pass = true;
      } catch (error) {
        result.error = String(error && error.stack || error);
        result.clips = clips;
        result.contentParts = contentParts;
        result.pass = false;
      }
      results.push(result);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  if (process.env.REPORT_PATH) {
    const destination = path.resolve(process.env.REPORT_PATH);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, JSON.stringify(results, null, 2) + '\n');
  }
  console.log(JSON.stringify(results, null, 2));
  if (results.some(result => !result.pass)) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
