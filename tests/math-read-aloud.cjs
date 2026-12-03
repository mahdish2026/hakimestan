// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-read-aloud.cjs
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { readKey } = require('../tools/read-voice.cjs');

const helper = fs.readFileSync(path.join(__dirname, '../js/hakim-read-aloud.js'), 'utf8');
const games = ['math-learning-1', 'math-olgoha', 'math-nesbat'];
const faslHtml = fs.readFileSync(path.join(__dirname, '../games/math-fasl2.html'), 'utf8');
// صدای راهنمای حکیم دیگر به‌صورت base64 در HTML نیست؛ فایل جدا با preload=none (فقط هنگام پخش دانلود می‌شود) و در sw پیش‌بارگذاری آرام دارد.
const guideOk = (game, html) => {
  assert.doesNotMatch(html, /hakimGuideAudioData|data:audio\/mpeg;base64/, game + ': guide audio must not be inlined as base64');
  const clip = fs.readFileSync(path.join(__dirname, '../games/audio/guide-' + game + '.mp3'));
  assert.ok(clip.subarray(0, 3).toString() === 'ID3' && clip.length > 50000, game + ': male Hakim guide audio file missing or invalid');
  assert.ok(html.includes('audio.src="audio/guide-' + game + '.mp3"'), game + ': guide player must point at its MP3 file');
  const playerAt = html.indexOf('<audio id="hakimGuideAudio"'), loaderAt = html.indexOf('audio.src="audio/guide-' + game + '.mp3"');
  assert.ok(loaderAt > playerAt || /DOMContentLoaded/.test(html.slice(Math.max(0, loaderAt - 300), loaderAt + 300)), game + ': guide loader must run after the <audio> player exists (it sat in <head> in math-fasl2 and the player stayed silent)');
  assert.ok(fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8').includes("'./games/audio/guide-" + game + ".mp3'"), game + ': sw must prefetch the guide for offline use');
};
guideOk('math-fasl2', faslHtml);
assert.match(faslHtml, /<audio id="hakimGuideAudio" controls preload="none" aria-label="[^"]*صدای مرد/);
assert.match(faslHtml, /<details><summary>خواندن متن راهنمای صوتی<\/summary><p lang="fa-IR">[\s\S]{100,}?<\/p><\/details>/, 'math-fasl2: a transcript must accompany the recording');

for (const game of games) {
  let html = fs.readFileSync(path.join(__dirname, `../games/${game}.html`), 'utf8');
  html = html
    .replace(/<script src="\.\.\/hakim-core\.js"><\/script>/g, '')
    .replace(/<script src="\.\.\/js\/hakim-read-aloud\.js" defer><\/script>/g, '');
  guideOk(game, html);
  assert.match(html, /<audio id="hakimGuideAudio" controls preload="none" aria-label="[^"]*صدای مرد/);
  assert.match(html, /<details><summary>خواندن متن راهنمای صوتی<\/summary><p lang="fa-IR">[\s\S]{100,}?<\/p><\/details>/, `${game}: a text transcript must accompany the recording`);

  const dom = new JSDOM(html, {
    url: `https://hakimistan.test/games/${game}.html`,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(window) {
      window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} });
      window.scrollTo = () => {};
      window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
      window.Hakim = {
        init() {}, setName() {}, say() {}, saveSession() {},
        renderFace(_mood, element) { element.textContent = '🧙'; }
      };
      window.AudioContext = class {
        constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
        createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: {} }; }
        createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; }
      };
    }
  });

  try {
    const { document } = dom.window;
    const guidePlayer = document.getElementById('hakimGuideAudio');
    assert.ok(guidePlayer && guidePlayer.src.endsWith('/games/audio/guide-' + game + '.mp3') && guidePlayer.preload === 'none', `${game}: guide audio should load lazily from its file`);
    // گفتار مرورگر نباید هرگز صدا زده شود (فارسی را عربی می‌خواند)؛ فقط فایل‌های آماده
    const spoken = [];
    Object.defineProperty(dom.window, 'speechSynthesis', { configurable: true, value: { speaking: false, getVoices: () => [{ lang: 'fa-IR', name: 'Persian male test voice' }], speak(u) { spoken.push(u); }, cancel() {}, addEventListener() {} } });
    dom.window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    const played = [];
    dom.window.HTMLMediaElement.prototype.play = function () { played.push(this.src); return Promise.resolve(); };
    dom.window.HTMLMediaElement.prototype.pause = function () {};
    const TEXT = 'توضیح آموزشی برای شنیدن', DYN = 'درس کوتاه';
    dom.window.HakimReadClips = [readKey(TEXT), readKey(DYN)].join(' ');
    dom.window.eval(helper);

    let buttons = [...document.querySelectorAll('[data-hk-read-aloud]')];
    assert.ok(buttons.length > 0, `${game}: expected read-aloud controls`);
    for (const button of buttons) {
      assert.ok(document.querySelector(button.getAttribute('data-hk-read-aloud')), `${game}: narration source missing`);
      assert.equal(button.hidden, true, `${game}: a control must stay hidden while its current text has no prepared clip`);
    }
    for (const button of buttons) document.querySelector(button.getAttribute('data-hk-read-aloud')).textContent = TEXT;
    dom.window.HakimReadAloud.refresh();
    assert.ok(buttons.every(button => !button.hidden), `${game}: controls should appear when the shown text has a prepared clip`);

    for (const button of buttons) {
      button.click();
      assert.ok(played.at(-1).endsWith('/games/audio/read/' + readKey(TEXT) + '.mp3'), `${game}: the prepared clip of the current text should play (${played.at(-1)})`);
      assert.equal(button.getAttribute('aria-pressed'), 'true');
      assert.match(button.getAttribute('aria-label'), /توقف/);
      button.click();
      assert.equal(button.getAttribute('aria-pressed'), 'false');
      assert.equal(button.textContent, `🔊 ${button.dataset.hkReadAloudLabel}`);
    }
    // متن لحظه‌ای (تشویق/اشتباه) صدای آماده ندارد → دکمه پنهان می‌شود
    const first = buttons[0];
    document.querySelector(first.getAttribute('data-hk-read-aloud')).textContent = 'آفرین! عالی بود';
    dom.window.HakimReadAloud.refresh();
    assert.equal(first.hidden, true, `${game}: a live message without a clip must hide the control`);

    const dynamicButton = document.createElement('button');
    dynamicButton.dataset.hkReadAloud = '#dynamicLessonText';
    dynamicButton.dataset.hkReadAloudLabel = 'شنیدن درس';
    dynamicButton.textContent = '🔊 شنیدن درس';
    dynamicButton.hidden = true;
    const dynamicSource = document.createElement('p');
    dynamicSource.id = 'dynamicLessonText';
    dynamicSource.textContent = DYN;
    document.body.append(dynamicSource, dynamicButton);
    dom.window.HakimReadAloud.refresh();
    assert.equal(dynamicButton.hidden, false, `${game}: dynamically rendered lesson button should be wired`);
    dynamicButton.click();
    assert.ok(played.at(-1).endsWith('/games/audio/read/' + readKey(DYN) + '.mp3'));
    dynamicButton.click();
    assert.equal(spoken.length, 0, `${game}: browser speech synthesis must never be used`);

    console.log(`PASS ${game}: prepared-clip lookup, hidden without clip, playback, stop state, dynamic controls, no browser TTS`);
  } finally {
    dom.window.close();
  }
}
