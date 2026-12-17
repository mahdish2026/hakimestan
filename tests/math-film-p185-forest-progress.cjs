'use strict';
// Deterministic player-state test: media events are simulated, not decoded or listened to.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync('games/math-film-p185-forest.html', 'utf8');
const dom = new JSDOM(html, {
  url: 'https://hakimistan.test/games/math-film-p185-forest.html',
  runScripts: 'outside-only',
  pretendToBeVisual: true
});
const { window } = dom;
const audio = window.document.getElementById('forest-audio');
let paused = true;
let currentTime = 0;
let reduceMotion = false;
window.matchMedia = query => ({ matches: query === '(prefers-reduced-motion: reduce)' && reduceMotion });
Object.defineProperties(audio, {
  currentSrc: {
    configurable: true,
    get() { return audio.getAttribute('src') ? new URL(audio.getAttribute('src'), window.location.href).href : ''; }
  },
  readyState: { configurable: true, get() { return 1; } },
  duration: { configurable: true, get() { return 1; } },
  paused: { configurable: true, get() { return paused; } },
  currentTime: {
    configurable: true,
    get() { return currentTime; },
    set(value) { currentTime = value; }
  },
  seekable: { configurable: true, get() { return { length: 1, start: () => 0, end: () => 1 }; } }
});
audio.load = () => queueMicrotask(() => audio.dispatchEvent(new window.Event('loadedmetadata')));
audio.pause = () => { paused = true; audio.dispatchEvent(new window.Event('pause')); };
audio.play = async () => { paused = false; audio.dispatchEvent(new window.Event('play')); };

const reports = [];
window.HakimCompanion = { reportStage: details => reports.push(details) };
window.localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({ markab: { seen: true, done: true } }));
window.eval(fs.readFileSync('games/math-film/p185-forest/data.js', 'utf8'));
window.eval(fs.readFileSync('games/math-film/p185-forest/player.js', 'utf8'));

async function waitFor(predicate, message) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 2));
  }
  assert.fail(message);
}

(async () => {
  const paperMotion = window.P185ForestData.scenes.find(scene => scene.id === 's02').motion;
  assert.equal(paperMotion.type, 'paper-stewardship');
  assert.deepEqual(Array.from(paperMotion.cues), [0, 0.36, 0.57, 0.82], 'visual beats follow the narration in order');
  await window.P185FOREST_REVIEW.seek('s02');
  const paperSequence = window.document.getElementById('paper-sequence');
  assert.equal(paperSequence.hidden, false, 'the paper-care scene reveals its four-step visual');
  assert.equal(paperSequence.querySelectorAll('.paper-step').length, 4, 'two-sided use, recycling, reuse and resource impact each have a visual step');
  assert.equal(paperSequence.dataset.beat, 'static', 'scene selection alone does not animate');
  await audio.play();
  for (const [fraction, beat] of [[0.1, '0'], [0.4, '1'], [0.65, '2'], [0.9, '3']]) {
    audio.currentTime = fraction;
    audio.dispatchEvent(new window.Event('timeupdate'));
    assert.equal(paperSequence.dataset.beat, beat, `narration progress selects paper beat ${beat}`);
  }
  reduceMotion = true;
  audio.currentTime = 0.9;
  audio.dispatchEvent(new window.Event('timeupdate'));
  assert.equal(paperSequence.dataset.beat, 'static', 'reduced-motion preference freezes the narrative marker');
  await audio.pause();
  reduceMotion = false;
  await window.P185FOREST_REVIEW.seek('s00');
  assert.equal(paperSequence.hidden, true, 'the paper storyboard hides outside its scene');
  console.log('PASS p185 paper motion: four narration cues, still selection state, scene scope and reduced-motion freeze');
  assert.equal(JSON.parse(window.localStorage.getItem('hakim.mathfilm.v1'))['p185-forest'], undefined,
    'selecting a scene alone does not stamp progress');

  await window.P185FOREST_REVIEW.playAll();
  assert.equal(JSON.parse(window.localStorage.getItem('hakim.mathfilm.v1'))['p185-forest'], undefined,
    'starting playback alone does not stamp progress');
  for (let index = 0; index < 5; index++) {
    const expectedId = `s0${index}`;
    assert.equal(window.P185FOREST_REVIEW.state().id, expectedId);
    audio.dispatchEvent(new window.Event('ended'));
    if (index < 4) {
      const nextId = `s0${index + 1}`;
      const nextTitle = window.P185ForestData.scenes[index + 1].title;
      await waitFor(() => window.P185FOREST_REVIEW.state().id === nextId &&
        window.document.getElementById('film-status').textContent === `در حال پخش: ${nextTitle}`,
        `playback finishes loading and starts ${nextId}`);
    }
    const record = JSON.parse(window.localStorage.getItem('hakim.mathfilm.v1'))['p185-forest'];
    assert.equal(record.n, index + 1, `${expectedId} is counted only after its end event`);
    assert.equal(record.done, index === 4 ? 1 : 0, 'completion is set only after all five scenes end');
  }

  const store = JSON.parse(window.localStorage.getItem('hakim.mathfilm.v1'));
  const progress = store['p185-forest'];
  assert.deepEqual(Object.keys(progress.seen).sort(), ['s00', 's01', 's02', 's03', 's04']);
  assert.equal(progress.last, 4);
  assert.equal(progress.total, 5);
  assert.deepEqual(store.markab, { seen: true, done: true }, 'other math-film records are preserved');
  assert.deepEqual(reports.map(({ gameId, solved, total, stars }) => [gameId, solved, total, stars]), [
    ['math-film-p185-forest', 2, 5, 1],
    ['math-film-p185-forest', 3, 5, 2],
    ['math-film-p185-forest', 4, 5, 2],
    ['math-film-p185-forest', 5, 5, 3]
  ], 'the companion receives four independent progress milestones');
  console.log('PASS p185 progress: completion-only stamps, five-scene count, preserved records and teacher milestones');
  dom.window.close();
})().catch(error => {
  dom.window.close();
  console.error(error);
  process.exitCode = 1;
});
