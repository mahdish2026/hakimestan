/* محلهٔ همدلی — مطالعات پنجم، فصل ۱ (درس‌های ۱ تا ۴)
   ۱) درستی دادهٔ کتاب: ۱۲ ایستگاه، سه ایستگاه برای هر درس، پاسخ همهٔ بازی‌ها و تله‌ها
   ۲) بازی کامل در jsdom: ماجرا ← کشف ← بازی‌ها ← تله ← نشان برای هر ۱۲ ایستگاه، با ذخیره و گزارش */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- 1) data -----------------------------------------------------------------
const sandbox = { window: {} };
new Function('window', read('games/mahalle-hamdeli/data.js'))(sandbox.window);
const D = sandbox.window.HamdeliData;
assert.ok(D, 'HamdeliData exposed');
assert.equal(D.lessons.length, 4, 'four lessons of chapter 1');
assert.deepEqual(D.lessons.map((l) => l.n), [1, 2, 3, 4]);
assert.equal(D.stations.length, 12, 'twelve stations');
const castIds = new Set(D.cast.map((c) => c.id));
const TYPES = ['rings', 'pick', 'sort', 'choose', 'faces', 'order', 'match', 'vote'];
const STYLES = ['gift', 'sun', 'lantern', 'bloom', 'truck', 'puzzle'];
const seenTypes = new Set();
D.stations.forEach((s, i) => {
  const tag = s.id + ' ' + s.title;
  assert.equal(s.id, 'S' + (i + 1));
  assert.equal(s.n, i + 1);
  assert.equal(s.lesson, Math.floor(i / 3) + 1, tag + ': three stations per lesson, in book order');
  assert.ok(s.title && s.place && s.badge && s.badge.name && s.badge.icon, tag + ': title, place and badge');
  assert.ok(s.story.length >= 3 && s.story.length <= 4, tag + ': 3–4 story panels');
  s.story.forEach((p) => {
    p.cast.forEach((id) => assert.ok(castIds.has(id), tag + ': unknown cast ' + id));
    p.say.forEach(([id, t]) => { assert.ok(p.cast.includes(id), tag + ': speaker ' + id + ' is on stage'); assert.ok(t.length > 8); });
  });
  assert.ok(s.learn.points.length >= 3 && s.learn.note, tag + ': discovery cards and a key note');
  assert.equal(s.games.length, 2, tag + ': two games');
  s.games.forEach((g) => {
    assert.ok(TYPES.includes(g.type), tag + ': game type ' + g.type);
    seenTypes.add(g.type);
    assert.ok(g.title && g.ask, tag + ': game title and prompt');
    if (g.type === 'rings') assert.ok(g.center && g.items.length >= 3);
    if (g.type === 'pick') { assert.ok(STYLES.includes(g.style), tag + ': pick style'); const ok = g.items.filter((x) => x.ok).length; assert.ok(ok >= 2 && ok <= 8 && ok < g.items.length, tag + ': pick has right and wrong answers'); }
    if (g.type === 'sort') { const bins = new Set(g.bins.map((b) => b.id)); g.items.forEach((it) => assert.ok(bins.has(it.b), tag + ': card «' + it.t + '» has a bin')); g.bins.forEach((b) => assert.ok(g.items.some((it) => it.b === b.id), tag + ': bin ' + b.id + ' is used')); g.items.forEach((it) => (it.who || []).forEach((id) => assert.ok(castIds.has(id)))); assert.equal(new Set(g.items.map((x) => x.t)).size, g.items.length, tag + ': unique cards'); }
    if (g.type === 'choose') g.qs.forEach((q) => { assert.ok(q.a >= 0 && q.a < q.options.length && q.why, tag + ': choose answer'); (q.who || []).forEach((id) => assert.ok(castIds.has(id))); });
    if (g.type === 'faces') assert.ok(g.items.length >= 5 && new Set(g.items.map((x) => x.t)).size === g.items.length);
    if (g.type === 'order') assert.ok(g.items.length >= 3);
    if (g.type === 'match') assert.ok(g.pairs.length >= 3 && g.pairs.every((p) => p.l && p.r));
    if (g.type === 'vote') { assert.equal(g.cands.filter((c) => c.best).length, 1, tag + ': exactly one good representative'); g.cands.forEach((c) => assert.ok(castIds.has(c.who) && c.why)); }
  });
  assert.equal(s.trap.length, 2, tag + ': two exam-trap questions');
  s.trap.forEach((q) => assert.ok(q.options.length >= 3 && q.a >= 0 && q.a < q.options.length && q.why, tag + ': trap answer'));
});
assert.deepEqual([...seenTypes].sort(), [...TYPES].sort(), 'every game type is used');
// book facts that must stay exact
const all = JSON.stringify(D);
for (const fact of ['شوریٰ', '۳۸', 'هلال احمر', '۱۸ سال', 'آبان', 'خوشایند', 'ناخوشایند', 'حریم']) assert.ok(all.includes(fact), 'book fact present: ' + fact);
assert.ok(!/[0-9]\s*[–-]\s*[0-9]|[۰-۹]\s*–\s*[۰-۹]/.test(all), 'ranges use «تا», never an en dash');

// ---- 2) full play in jsdom ---------------------------------------------------
(async () => {
  const html = read('games/mahalle-hamdeli.html');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://hakim.test/games/mahalle-hamdeli.html' });
  const w = dom.window;
  w.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const played = [];
  w.HTMLMediaElement.prototype.play = function () { played.push(this.src); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = () => {};
  w.HTMLDialogElement && (w.HTMLDialogElement.prototype.showModal = function () { this.open = true; });
  w.scrollTo = () => {};
  w.Element.prototype.scrollIntoView = function () {};
  w.localStorage.setItem('hakimestan_student_name', 'سارا');
  const errors = [];
  w.addEventListener('error', (e) => errors.push(e.message));
  const scripts = [...html.matchAll(/<script src="([^"]+)"(?: defer)?><\/script>/g)].map((m) => m[1]).filter((s) => !/read-aloud|security|a11y|sw-register|visit/.test(s));
  assert.deepEqual(scripts.slice(-6), ['mahalle-hamdeli/data.js', 'mahalle-hamdeli/art.js', '../js/hakim-play-motion.js', '../js/hakim-trip.js', 'mahalle-hamdeli/trip.js', 'mahalle-hamdeli/app.js'], 'script order');
  for (const s of scripts) w.eval(read(path.join('games', s)));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  await wait(50);
  const A = w.HamdeliApp, q = (s) => w.document.querySelector(s), qa = (s) => [...w.document.querySelectorAll(s)];
  assert.ok(A && typeof A.openStop === 'function', 'HamdeliApp exposed');
  assert.match(q('#main').textContent, /محلهٔ همدلی/);
  assert.equal(qa('.hd-lesson').length, 4, 'four lesson cards on the home');
  assert.equal(qa('.hd-slots li').length, 12, 'twelve badge slots');
  const click = async (el, ms = 5) => { assert.ok(el, 'missing control'); el.click(); await wait(ms); };

  for (let i = 0; i < 12; i++) {
    const s = D.stations[i];
    A.openStop(i); await wait(5);
    assert.ok(q('#stArt svg.hd-panel-svg'), s.id + ': story art');
    assert.equal(qa('#stArt .hd-person.talking').length, 1, s.id + ': the speaker is talking');
    if (i === 0) {
      // «بخوان» = فایل آمادهٔ همان جمله با صدای همان شخصیت؛ زدن دوباره = توقف
      played.length = 0; await click(q('#sRead'));
      assert.ok(/mahalle-hamdeli\/audio\/s00-0-0\.mp3$/.test(played[0] || ''), 'story line plays its own clip: ' + played[0]);
      assert.equal(q('#sRead').getAttribute('aria-pressed'), 'true');
      await click(q('#sRead')); assert.equal(q('#sRead').getAttribute('aria-pressed'), 'false', 'second tap stops');
    }
    for (let k = 0; k < 40 && !q('#lnNext'); k++) await click(q('#sNext'), 2);
    assert.equal(qa('.hd-flip').length, s.learn.points.length, s.id + ': flip cards');
    assert.ok(q('#lnNext').hidden, s.id + ': cannot skip discovery');
    if (i === 0) {
      played.length = 0; await click(q('#lnRead'));
      assert.ok(/audio\/s00-l-0\.mp3$/.test(played[0] || ''), 'learn reading starts with the title clip');
      assert.equal(played.length, 1, 'one clip at a time');
      await click(q('#lnRead')); assert.equal(q('#lnRead').getAttribute('aria-pressed'), 'false');
    }
    for (const f of qa('[data-f]')) await click(f, 1);
    assert.ok(!q('#lnNext').hidden && q('#lnNote').classList.contains('show'));
    await click(q('#lnNext'));
    for (let gi = 0; gi < s.games.length; gi++) {
      const g = s.games[gi];
      await click(q(`[data-g="${gi}"]`));
      const body = q('#gameBody');
      assert.ok(body.classList.contains('hd-t-' + g.type));
      if (g.type === 'rings') { await click(body.querySelector(`[data-r="${g.items.length - 1}"]`)); assert.ok(!q('.hd-ring.on'), 'outer ring first is wrong'); for (let k = 0; k < g.items.length; k++) await click(body.querySelector(`[data-r="${k}"]`)); }
      if (g.type === 'pick') { const bad = qa('#gameBody [data-k]').find((b) => !g.items[+b.dataset.k].ok); await click(bad); assert.ok(bad.classList.contains('no')); for (const b of qa('#gameBody [data-k]')) if (g.items[+b.dataset.k].ok) await click(b, 1); assert.ok(q('#pkArt').classList.contains('all'), s.id + ': the scene comes alive'); }
      if (g.type === 'sort') for (let k = 0; k < 60; k++) { const c = q('#soCard'); if (c.classList.contains('empty')) break; const it = g.items.find((x) => x.t === c.querySelector('p').textContent); assert.ok(it, 'card text'); await click(body.querySelector(`[data-b="${it.b}"]`), 25); }
      if (g.type === 'choose') for (let k = 0; k < g.qs.length; k++) { await click(body.querySelector(`[data-o="${g.qs[k].a}"]`)); await click(body.querySelector('.hd-qnext')); }
      if (g.type === 'faces') for (let k = 0; k < 40 && !/همهٔ/.test(q('#fcProg').textContent); k++) { const pr = q('#fcProg').textContent; for (const b of qa('#gameBody [data-m]:not(:disabled)')) { b.click(); if (b.classList.contains('ok')) break; } await wait(380); assert.notEqual(q('#fcProg').textContent, pr); }
      if (g.type === 'order') for (let k = 0; k < g.items.length; k++) await click(body.querySelector(`[data-o="${k}"]`));
      if (g.type === 'match') for (let k = 0; k < g.pairs.length; k++) { await click(body.querySelector(`[data-l="${k}"]`)); await click(body.querySelector(`[data-r="${k}"]`)); }
      if (g.type === 'vote') await click(body.querySelector(`[data-v="${g.cands.findIndex((c) => c.best)}"]`), 10);
      await wait(5);
      assert.ok(q('#gameBody .hd-done'), `${s.id}: game ${gi + 1} (${g.type}) finishes`);
    }
    await click(q('#gmNext'));
    assert.ok(q('#trArt'), s.id + ': trap');
    const t0 = s.trap[0];
    await click(q(`#trBody [data-o="${(t0.a + 1) % t0.options.length}"]`));
    assert.ok(q('#trArt').classList.contains('snap'), s.id + ': the trap snaps on a wrong answer');
    for (let k = 0; k < s.trap.length; k++) { await click(q(`#trBody [data-o="${s.trap[k].a}"]`)); await click(q('#trNext')); }
    assert.ok(q('#badgeBtn') && !q('#badgeBtn').disabled, s.id + ': badge unlocked');
    await click(q('#badgeBtn'), 20);
    assert.equal(A.progressOf(s), 5, s.id + ': all five steps done');
  }
  const saved = JSON.parse(w.localStorage.getItem('hakim.hamdeli.v1'));
  assert.equal(Object.keys(saved.done).length, 12, 'twelve badges saved');
  assert.ok(Object.values(saved.done).every((d) => d.stars >= 1 && d.stars <= 3));
  A.renderHome(); await wait(5);
  assert.equal(qa('.hd-slots li.on').length, 12, 'badge shelf is full');
  A.renderBook(); await wait(5);
  assert.equal(qa('.hd-bookl').length, 4, 'review book has the four lessons');
  assert.equal(qa('.hd-bookq').length, 12, 'review book: trap answers for every station');
  assert.equal(qa('.hd-bookq li').length, 24, 'review book lists all 24 trap questions');
  q('#themeBtn').click();
  assert.equal(w.document.documentElement.getAttribute('data-theme'), 'night', 'night theme');
  assert.deepEqual(errors, [], 'no runtime errors');
  const app = read('games/mahalle-hamdeli/app.js');
  assert.ok(!/Hakim\.saveAnswer/.test(app));
  // صدا: فایل آماده برای هر جملهٔ ماجرا و هر کارت کشف؛ گفتار مرورگر ممنوع (فارسی را عربی می‌خواند)
  assert.ok(!/speechSynthesis|SpeechSynthesisUtterance/.test(app), 'no browser TTS');
  // ترانهٔ ویژهٔ پایان «دست در دست»
  assert.ok(/song: 'hamdeli'/.test(app) && /hamdeli: \{ src: BASE \+ 'audio\/suno\/hamdeli-song\.mp3'/.test(read('games/end-song.js')), 'hamdeli end song wired');
  assert.ok(fs.statSync(path.join(root, 'games/audio/suno/hamdeli-song.mp3')).size > 300000, 'hamdeli-song.mp3 present');
  const sw = read('sw.js'), swRe = /\/\^games\\\/mahalle-hamdeli\\\/audio[^\n]*?\.test\(rel\)/.exec(sw);
  assert.ok(swRe, 'sw caches the hamdeli voice clips');
  const clipRe = new Function('return ' + swRe[0].replace(/\.test\(rel\)$/, ''))();
  const pad = (n) => String(n).padStart(2, '0'), keys = [];
  D.stations.forEach((st, i) => {
    st.story.forEach((pn, p) => pn.say.forEach((_, l) => keys.push(`s${pad(i)}-${p}-${l}`)));
    for (let k = 0; k <= st.learn.points.length + 1; k++) keys.push(`s${pad(i)}-l-${k}`);
  });
  for (const k of keys) {
    const rel = 'games/mahalle-hamdeli/audio/' + k + '.mp3';
    assert.ok(fs.existsSync(path.join(root, rel)), 'voice clip exists: ' + rel);
    assert.ok(clipRe.test(rel), 'sw regex covers ' + rel);
  }
  console.log('mahalle-hamdeli: 12 stations, 24 games and 24 traps play through; data, saves and review book OK');
  w.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
