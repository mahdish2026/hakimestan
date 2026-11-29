// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-read-aloud.cjs
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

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
    let voices = [];
    let voicesChanged;
    const spoken = [];
    let cancellations = 0;
    const speechSynthesis = {
      speaking: false,
      getVoices: () => voices,
      speak(utterance) { spoken.push(utterance); this.speaking = true; },
      cancel() { cancellations += 1; this.speaking = false; },
      addEventListener(type, listener) { if (type === 'voiceschanged') voicesChanged = listener; }
    };
    Object.defineProperty(dom.window, 'speechSynthesis', { configurable: true, value: speechSynthesis });
    dom.window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    dom.window.eval(helper);

    let buttons = [...document.querySelectorAll('[data-hk-read-aloud]')];
    assert.ok(buttons.length > 0, `${game}: expected read-aloud controls`);
    for (const button of buttons) {
      assert.ok(document.querySelector(button.getAttribute('data-hk-read-aloud')), `${game}: narration source missing`);
      assert.equal(button.hidden, true, `${game}: controls should hide when there is no Persian voice`);
    }

    voices = [{ lang: 'fa-IR', name: 'Persian female test voice' }];
    voicesChanged();
    assert.ok(buttons.every(button => button.hidden), `${game}: controls must not select a voice identified as feminine`);
    voices.push({ lang: 'fa-IR', name: 'Persian male test voice' });
    voicesChanged();
    buttons = [...document.querySelectorAll('[data-hk-read-aloud]')];
    assert.ok(buttons.every(button => !button.hidden), `${game}: controls should appear with a masculine Persian voice`);

    for (const button of buttons) {
      const source = document.querySelector(button.getAttribute('data-hk-read-aloud'));
      source.textContent = 'توضیح آموزشی برای شنیدن';
      button.click();
      assert.equal(spoken.at(-1).text, 'توضیح آموزشی برای شنیدن', `${game}: current text should be spoken`);
      assert.equal(spoken.at(-1).lang, 'fa-IR', `${game}: speech should use Persian`);
      assert.equal(button.getAttribute('aria-pressed'), 'true');
      assert.match(button.getAttribute('aria-label'), /توقف/);
      button.click();
      assert.equal(button.getAttribute('aria-pressed'), 'false');
      assert.equal(button.textContent, `🔊 ${button.dataset.hkReadAloudLabel}`);
    }

    const dynamicButton = document.createElement('button');
    dynamicButton.dataset.hkReadAloud = '#dynamicLessonText';
    dynamicButton.dataset.hkReadAloudLabel = 'شنیدن درس';
    dynamicButton.textContent = '🔊 شنیدن درس';
    dynamicButton.hidden = true;
    const dynamicSource = document.createElement('p');
    dynamicSource.id = 'dynamicLessonText';
    dynamicSource.textContent = 'درس کوتاه';
    document.body.append(dynamicSource, dynamicButton);
    dom.window.HakimReadAloud.refresh();
    assert.equal(dynamicButton.hidden, false, `${game}: dynamically rendered lesson button should be wired`);
    dynamicButton.click();
    assert.equal(spoken.at(-1).text, 'درس کوتاه');
    dynamicButton.click();
    assert.ok(cancellations >= buttons.length + 1);

    console.log(`PASS ${game}: Persian voice detection, no-voice fallback, speech, stop state, dynamic controls`);
  } finally {
    dom.window.close();
  }
}
