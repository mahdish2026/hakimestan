#!/usr/bin/env node
/* صداهای «تکه‌ای» برای حباب حکیم در «چکش تقسیم» (math-learning-1) — متن‌هایی که عددهای تصادفی دارند.
 *   usage: node tools/read-seq.cjs [items.json] [--runs N]
 *     items.json ← فهرست تکه‌های بی‌صدا (کلید/متن) برای ساخت صدا؛ عددها: games/audio/read/num/<atom>.mp3
 *   usage: node tools/read-seq.cjs --atoms atoms.json     فهرست اتم‌های عدد (n0..n99 ، vn ، h ، vh ، hz)
 * روش: صفحه در jsdom با زمان‌سنج‌های سریع باز می‌شود و یک «بازیکن خودکار» همهٔ مرحله‌ها، هر سه حالت گام
 * (خودم حل می‌کنم / دستی / خودکار)، آموزش و مرور را با پاسخ‌های درست و نادرست و تخمین بازی می‌کند؛
 * هر متنی که در حباب نشان داده شود با js/hakim-read-seq.js تکه‌تکه و جمع‌آوری می‌شود.
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const SEQ = require(path.join(root, 'js/hakim-read-seq.js'));
const { readKey } = SEQ;

const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نُه'];
const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const HUND = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
function words99(n) {
  if (n === 0) return 'صفر';
  if (n < 10) return ONES[n];
  if (n < 20) return TEENS[n - 10];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ' و ' + ONES[n % 10] : '');
}
function atoms() {
  const out = [];
  for (let n = 0; n < 100; n++) out.push({ k: 'n' + n, t: words99(n) });
  for (let n = 1; n < 100; n++) out.push({ k: 'vn' + n, t: 'و ' + words99(n) });
  for (let h = 1; h < 10; h++) out.push({ k: 'h' + h, t: HUND[h] });
  for (let h = 1; h < 10; h++) out.push({ k: 'vh' + h, t: 'و ' + HUND[h] });
  out.push({ k: 'hz', t: 'هزار' });
  return out;
}

async function collect(runs) {
  const { JSDOM } = require('jsdom');
  let html = fs.readFileSync(path.join(root, 'games/math-learning-1.html'), 'utf8');
  const frags = new Map(); // متن → نمونه‌ای از جایی که دیده شد
  const seenText = new Set();
  const dom = new JSDOM(html, {
    url: 'https://hakimistan.test/games/math-learning-1.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(window) {
      const st = window.setTimeout.bind(window);
      window.setTimeout = (f, _ms, ...a) => st(f, 0, ...a);
      window.requestAnimationFrame = (f) => st(() => f(0), 0);
      window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} });
      window.scrollTo = () => {};
      window.Element.prototype.scrollIntoView = function () {};
      window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
      window.localStorage.setItem('x', '1');
      window.Hakim = { init() {}, setName() {}, say() {}, saveSession() {}, saveAnswer() {}, renderFace(_m, el) { el.textContent = '🧙'; } };
      window.AudioContext = class {
        constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
        createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, type: '' }; }
        createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} } }; }
        resume() { return Promise.resolve(); }
      };
      window.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
      window.HTMLMediaElement.prototype.pause = function () {};
    },
  });
  const w = dom.window, doc = w.document;
  const bubble = doc.getElementById('bubbleText');
  const record = () => {
    const h = bubble.innerHTML;
    if (seenText.has(h)) return;
    seenText.add(h);
    for (const tk of SEQ.tokenize(bubble)) if (tk.t !== undefined && !frags.has(tk.t)) frags.set(tk.t, bubble.textContent.slice(0, 120));
  };
  w.eval('(function(){const a=setBubbleText,b=showBubble;window.__rec=null;setBubbleText=function(t){a(t);window.__rec&&window.__rec();};showBubble=function(h,s){b(h,s);window.__rec&&window.__rec();};})()');
  w.__rec = record;
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const rnd = (n) => Math.floor(Math.random() * n);
  async function drive(maxSteps) {
    for (let i = 0; i < maxSteps; i++) {
      await tick(); await tick();
      const ov = doc.getElementById('overlay');
      if (ov && !ov.classList.contains('hidden')) return 'overlay';
      if (!doc.getElementById('menu').classList.contains('hidden')) return 'menu';
      const opts = [...doc.querySelectorAll('#opts button:not([disabled])')];
      const acts = [...doc.querySelectorAll('#actions button')];
      const est = acts.find((b) => /تخمین/.test(b.textContent));
      if (est && Math.random() < 0.5) { est.click(); continue; }
      if (opts.length) { opts[rnd(opts.length)].click(); continue; }
      const act = acts.find((b) => !/تخمین/.test(b.textContent));
      if (act) { act.click(); continue; }
    }
    return 'steps';
  }
  w.eval("saved.name='آزمون'");
  const modes = ['self', 'manual', 'auto'];
  for (let r = 0; r < runs; r++) {
    for (const sm of modes) {
      for (let lv = 0; lv < 5; lv++) {
        w.eval(`G.stepMode='${sm}'`);
        w.eval(`hideOverlay&&hideOverlay(); startGame(${lv})`);
        const end = await drive(4000);
        if (end === 'overlay' && Math.random() < 0.7) {
          w.eval('startMissedReview()');
          await drive(4000);
        }
      }
    }
    w.eval("G.stepMode='self'; hideOverlay&&hideOverlay(); startGame(0,'tutorial')");
    await drive(400);
    process.stderr.write(`run ${r + 1}/${runs}: ${frags.size} fragments, ${seenText.size} bubble states\n`);
  }
  w.close();
  return frags;
}

module.exports = { atoms, collect, words99 };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    if (args[0] === '--atoms') {
      fs.writeFileSync(args[1], JSON.stringify(atoms(), null, 1));
      console.log('atoms:', atoms().length);
      return;
    }
    const ri = args.indexOf('--runs');
    const runs = ri >= 0 ? Number(args[ri + 1]) : 6;
    const out = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--runs');
    const frags = await collect(runs);
    const dir = path.join(root, 'games/audio/read');
    const items = [...frags.keys()].sort().map((t) => ({ k: readKey(t), t, have: fs.existsSync(path.join(dir, readKey(t) + '.mp3')), seen: frags.get(t) }));
    console.log('fragments:', items.length, 'without clip:', items.filter((x) => !x.have).length);
    if (out) fs.writeFileSync(out, JSON.stringify(items.map(({ k, t, have, seen }) => ({ k, t, have, seen })), null, 1));
  })().catch((e) => { console.error(e); process.exit(1); });
}
