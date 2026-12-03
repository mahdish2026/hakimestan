// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-learning-seq.cjs
// «🔊 شنیدن توضیح» در حباب حکیمِ «چکش تقسیم» (math-learning-1): متن با عددهای تصادفی، تکه‌به‌تکه با صدای آماده.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const SEQ = require('../js/hakim-read-seq.js');
const { collect, atoms } = require('../tools/read-seq.cjs');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

// ۱) قاعدهٔ خواندن عدد
const A = (v) => SEQ.numberAtoms(v).join(' ');
assert.equal(A(0), 'n0');
assert.equal(A(9), 'n9');
assert.equal(A(48), 'n48');
assert.equal(A(105), 'h1 vn5');
assert.equal(A(600), 'h6');
assert.equal(A(1000), 'hz', 'هزار، نه «یک هزار»');
assert.equal(A(1005), 'hz vn5');
assert.equal(A(1368), 'hz vh3 vn68');
assert.equal(A(2000), 'n2 hz');
assert.equal(A(45678), 'n45 hz vh6 vn78');
assert.equal(A(99999), 'n99 hz vh9 vn99');
assert.equal(A(250300), 'h2 vn50 hz vh3');
const atomText = new Map(atoms().map((a) => [a.k, a.t]));
assert.equal(['n45', 'hz', 'vh6', 'vn78'].map((k) => atomText.get(k)).join(' '), 'چهل و پنج هزار و ششصد و هفتاد و هشت');
assert.equal(atomText.get('n9'), 'نُه', '«نه» تنها را «نَه» می‌خواند؛ باید «نُه» باشد');

// ۲) تکه‌تکه کردن: گره‌های متنی، عدد، نشانهٔ ریاضی، ایموجی، نام دانش‌آموز
const doc = new JSDOM('<div id="b">چون <span class="m" dir="ltr"><b class="num">۱۲</b> × <b class="num">۴</b> = <b class="num">۴۸</b></span> → پس <b>۴</b> بار جا می‌شود!<br>✍️ <span>۱۲ × ۴ = ؟</span> آفرین! 👏 سلام <b data-hk-read-skip>مهدی</b>! 👨‍🏫 ⭐⭐☆</div>').window.document;
assert.deepEqual(SEQ.tokenize(doc.getElementById('b')), [
  { t: 'چون' }, { n: 12 }, { t: 'ضربدر' }, { n: 4 }, { t: 'مساوی' }, { n: 48 }, { t: 'پس' }, { n: 4 }, { t: 'بار جا می‌شود!' },
  { n: 12 }, { t: 'ضربدر' }, { n: 4 }, { t: 'مساوی' }, { t: 'چند؟' }, { t: 'آفرین!' }, { t: 'سلام' },
]);

// ۳) فایل‌ها، فهرست و sw
const manifest = read('js/hakim-read-clips.js');
const clipKeys = new Set(manifest.match(/HakimReadClips = "([^"]*)"/)[1].split(' ').filter(Boolean));
const numList = (manifest.match(/HakimReadNums = "([^"]*)"/) || [])[1];
assert.ok(numList !== undefined, 'manifest must list the number atoms (node tools/read-voice.cjs --manifest)');
const nums = new Set(numList.split(' ').filter(Boolean));
const numDir = path.join(root, 'games/audio/read/num');
const numFiles = fs.existsSync(numDir) ? fs.readdirSync(numDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)) : [];
assert.deepEqual([...nums].sort(), numFiles.sort(), 'number-atom manifest out of date');
assert.equal(nums.size, atomText.size, 'every number atom (0–99, «و …», hundreds, «هزار») must be voiced so any bubble number up to 999999 can be read');
for (const a of nums) {
  assert.ok(atomText.has(a), 'unknown number atom ' + a);
  assert.ok(fs.statSync(path.join(numDir, a + '.mp3')).size > 1200, 'number atom too small ' + a);
}
const sw = read('sw.js');
assert.ok(sw.includes("'./js/hakim-read-seq.js'"), 'sw must precache js/hakim-read-seq.js');
assert.ok(sw.includes('/^games\\/audio\\/read\\/num\\/(?:v?n\\d{1,2}|v?h[1-9]|hz)\\.mp3$/'), 'sw must cache number atoms');
const page = read('games/math-learning-1.html');
assert.ok(page.indexOf('<script src="../js/hakim-read-seq.js" defer></script>') >= 0 && page.indexOf('../js/hakim-read-seq.js') < page.indexOf('../js/hakim-read-aloud.js'), 'math-learning-1 must load hakim-read-seq.js before the read-aloud helper');
assert.match(page, /data-hk-read-aloud="#bubbleText" data-hk-read-seq/);
assert.match(page, /سلام <b data-hk-read-skip>\$\{playerName\(\)\}<\/b>/, 'the student name must be skipped (no clip for arbitrary names)');

(async () => {
  // ۴) پوشش: بازیکن خودکار همهٔ حالت‌ها را بازی می‌کند؛ هر تکهٔ متنی باید صدای آماده داشته باشد
  const frags = await collect(1);
  const missing = [...frags.keys()].filter((t) => !clipKeys.has(SEQ.readKey(t)));
  assert.ok(frags.size > 120, 'bot should see the whole bubble vocabulary, saw ' + frags.size);
  assert.deepEqual(missing, [], 'bubble phrases without a prepared clip (run node tools/read-seq.cjs items.json and voice them)');

  // ۵) پخش واقعی در صفحه
  let html = page.replace(/<script src="\.\.\/hakim-core\.js"><\/script>/g, '')
    .replace('<script src="../js/hakim-read-seq.js" defer></script>', `<script>${read('js/hakim-read-seq.js')}</script>`)
    .replace('<script src="../js/hakim-read-aloud.js" defer></script>', '');
  const dom = new JSDOM(html, {
    url: 'https://hakimistan.test/games/math-learning-1.html', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(window) {
      window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} });
      window.scrollTo = () => {};
      window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
      window.Hakim = { init() {}, setName() {}, say() {}, saveSession() {}, renderFace(_m, el) { el.textContent = '🧙'; } };
      window.AudioContext = class { constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; } createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: {} }; } createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; } };
    },
  });
  const w = dom.window, d = w.document;
  const played = []; let player = null;
  w.HTMLMediaElement.prototype.play = function () { player = this; played.push(this.src.replace(/^.*\/games\/audio\/read\//, '')); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
  w.speechSynthesis = { speak() { throw new Error('browser TTS must never be used'); }, cancel() {} };
  // همهٔ تکه‌ها + همهٔ اتم‌ها (فهرست آزمایشی) تا پخش کامل آزموده شود
  w.HakimReadClips = [...clipKeys].join(' ');
  w.HakimReadNums = atoms().map((a) => a.k).join(' ');
  w.eval(read('js/hakim-read-aloud.js'));
  const btn = d.querySelector('[data-hk-read-aloud="#bubbleText"]');
  w.eval("setBubbleText('چون <span class=\"m\" dir=\"ltr\">' + N(12) + ' × ' + N(4) + ' = ' + N(48) + '</span> → پس <b>' + N(4) + '</b> بار جا می‌شود!')");
  w.HakimReadAloud.refresh();
  assert.equal(btn.hidden, false, 'button must appear for a dynamic bubble when every phrase and number has a clip');
  btn.click();
  for (let i = 0; i < 40 && player && player.onended; i++) { const before = played.length; player.onended(); if (played.length === before) break; }
  const k = SEQ.readKey;
  assert.deepEqual(played, [k('چون'), 'num/n12', k('ضربدر'), 'num/n4', k('مساوی'), 'num/n48', k('پس'), 'num/n4', k('بار جا می‌شود!')].map((x) => x + '.mp3'), 'clips must play in reading order');
  assert.equal(btn.getAttribute('aria-pressed'), 'false', 'button resets after the last clip');
  // اتم عددی نداشته باشد → پنهان (بدون گفتار مرورگر)
  w.HakimReadAloud.stop();
  dom.window.eval("setBubbleText('🤔 ' + N(12) + ' چند بار در ' + N(45678) + ' جا می‌شود؟')");
  w.HakimReadAloud.refresh();
  assert.equal(btn.hidden, false);
  w.close();

  const dom2 = new JSDOM(html, { url: 'https://hakimistan.test/games/math-learning-1.html', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(window) { window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} }); window.scrollTo = () => {}; window.Hakim = { init() {}, setName() {}, say() {}, saveSession() {}, renderFace() {} }; window.AudioContext = class { constructor() { this.destination = {}; } createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: {} }; } createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; } }; } });
  dom2.window.HakimReadClips = [...clipKeys].join(' ');
  dom2.window.HakimReadNums = atoms().map((a) => a.k).filter((a) => a !== 'vn78').join(' ');
  dom2.window.eval(read('js/hakim-read-aloud.js'));
  dom2.window.eval("setBubbleText('🤔 ' + N(12) + ' چند بار در ' + N(45678) + ' جا می‌شود؟')");
  dom2.window.HakimReadAloud.refresh();
  assert.equal(dom2.window.document.querySelector('[data-hk-read-aloud="#bubbleText"]').hidden, true, 'a missing number atom must hide the button');
  dom2.window.close();

  console.log(`math-learning-seq: ${frags.size} bubble phrases voiced, ${nums.size}/${atomText.size} number atoms; sequenced playback OK`);
})().catch((e) => { console.error(e); process.exit(1); });
