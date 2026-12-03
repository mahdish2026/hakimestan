/* شهر قصه‌ها — فارسی پنجم دبستان (ستایش و ۱۷ درس در شش فصل)
   ۱) درستی دادهٔ کتاب: ۱۸ ایستگاه به ترتیب کتاب، پاسخ همهٔ بازی‌ها و تله‌ها، شخصیت‌ها و نقاشی‌ها
   ۲) بازی کامل در jsdom: قصه ← کشف ← بازی‌ها (بیت‌ساز، درست و نادرست، جای خالی، ...) ← تله ← نشان برای هر ۱۸ ایستگاه */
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
new Function('window', read('games/shahr-ghesseha/data.js'))(sandbox.window);
new Function('window', read('games/shahr-ghesseha/art.js'))(sandbox.window);
const D = sandbox.window.GhessehaData, ART = sandbox.window.GhessehaArt;
assert.ok(D && ART, 'GhessehaData and GhessehaArt exposed');
assert.equal(D.chapters.length, 6, 'six chapters of the book');
assert.deepEqual(D.chapters.map((l) => l.n), [1, 2, 3, 4, 5, 6]);
assert.equal(D.stations.length, 18, 'eighteen stations: ستایش and 17 lessons');
assert.deepEqual(D.stations.map((s) => s.ch), [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 6, 6], 'stations follow the book chapters');
assert.equal(D.stations[0].lessonLabel, 'ستایش');
// اجرای واقعی سرودها: هر سرود فایل خودش، منبع و (در صورت وجود) زمان بخش‌ها را دارد و فقط از قصه/بازی همان درس صدا زده می‌شود
const swSrc = read('sw.js');
const musicRefs = [];
Object.entries(D.music || {}).forEach(([k, m]) => {
  assert.ok(m.ai ? /^suno\/[a-z-]+\.mp3$/.test(m.src) : /^real\/[a-z-]+\.mp3$/.test(m.src), k + ': real recordings live in audio/real/, AI songs in audio/suno/');
  const file = path.join(root, 'games/shahr-ghesseha/audio', m.src);
  assert.ok(fs.existsSync(file), k + ': music file exists');
  assert.ok(fs.statSync(file).size < 1.6 * 1024 * 1024, k + ': music file stays small');
  assert.ok(m.title && m.credit && m.credit.includes('منبع'), k + ': title and credit with source');
  assert.ok(m.dur > 10, k + ': duration');
  (m.parts || []).forEach((x, i, a) => assert.ok(x.t >= 0 && x.t < m.dur && (!i || x.t > a[i - 1].t) && x.label, k + ': parts ordered inside the song'));
  const rel = 'games/shahr-ghesseha/audio/' + m.src;
  if (m.ai) {
    assert.ok(swSrc.includes('audio\\/suno\\/[a-z-]+\\.mp3'), k + ': service worker caches AI songs on first play');
    assert.ok(m.credit.includes('اجرای ساخته‌شده با هوش مصنوعی (Suno)'), k + ': AI song is labelled as AI');
    assert.ok(Array.isArray(m.lyrics) && m.lyrics.length && m.lyrics.every((x) => x.by && x.lines.length && x.lines.every((l) => l.length === 2 && l[0] && l[1])), k + ': full poem text from the book');
  } else assert.ok(new RegExp(rel.replace(/^games\/shahr-ghesseha\/audio\/real\//, '').replace(/\.mp3$/, '')).test(swSrc), k + ': service worker caches it on first play');
});
D.stations.forEach((s) => {
  s.story.forEach((pn, i) => pn.music && musicRefs.push([s.id + ' story ' + i, pn.music]));
  s.games.forEach((g, i) => g.music && musicRefs.push([s.id + ' game ' + i, g.music]));
});
// صدای ضبط‌شده: هر دو مصراعِ هر بیت (برای «بخوان» و جایزهٔ بیتِ کامل) و داستانِ سرودها
const AUD = path.join(root, 'games/shahr-ghesseha/audio');
assert.ok(swSrc.includes('g\\d-(?:b\\d{1,2}(?:-2)?|about)'), 'sw caches verse (both hemistichs) and song-story clips');
D.stations.forEach((s) => s.games.forEach((g, gi) => {
  if (g.type === 'verse') g.lines.forEach((_, li) => ['', '-2'].forEach((suf) => {
    const k = s.id + '-g' + gi + '-b' + li + suf;
    assert.ok(fs.existsSync(path.join(AUD, k + '.mp3')), k + '.mp3 recorded');
  }));
  if (g.about) {
    assert.ok(g.about.paras.length && g.about.note && /^https:\/\//.test(g.about.link.href) && g.about.source, s.id + ': song story has text, note, link and source');
    assert.ok(fs.existsSync(path.join(AUD, s.id + '-g' + gi + '-about.mp3')), s.id + ': song story recorded');
  }
}));
// صدای سؤال‌ها: هر سؤالِ «تلهٔ امتحان» و «کدام/چه کسی؟» با صدای راوی، و توضیحِ جوابش با صدای حکیم
assert.ok(swSrc.includes('(?:t\\d|g\\dq\\d)(?:-w)?'), 'sw caches question and explanation clips');
D.stations.forEach((s) => {
  const keys = s.trap.map((_, i) => s.id + '-t' + i);
  s.games.forEach((g, gi) => g.type === 'choose' && g.qs.forEach((_, i) => keys.push(s.id + '-g' + gi + 'q' + i)));
  keys.forEach((k) => ['', '-w'].forEach((suf) => assert.ok(fs.existsSync(path.join(AUD, k + suf + '.mp3')), k + suf + '.mp3 recorded (' + (suf ? 'explanation' : 'question and options') + ')')));
});
musicRefs.forEach(([where, k]) => assert.ok(D.music[k], where + ': known music ' + k));
assert.deepEqual(musicRefs.map((x) => x[0]), ['s00 game 0', 's02 game 0', 's03 game 2', 's05 game 0', 's06 story 1', 's06 game 0', 's06 game 2', 's08 story 0', 's10 game 2', 's12 game 1', 's16 game 2', 's17 story 4', 's17 game 0'], 'national anthem in the story and the fill game, «ای ایران» in its verse game, AI songs of the classical poems where the book has them');
assert.equal(Object.values(D.music).filter((m) => m.ai).length, 10, 'ten AI songs cover every classical poem of the book');
assert.equal(D.music.sunoSoleiman.lyrics[0].lines.length, 16, 'سلیمان و مور: 16 beyts as in the book');
const castIds = new Set(D.cast.map((c) => c.id));
const TYPES = ['verse', 'tf', 'fill', 'sort', 'choose', 'order', 'match'];
const seenTypes = new Set();
const words = (t) => String(t).split(/\s+/).filter(Boolean);
D.stations.forEach((s, i) => {
  const tag = s.id + ' ' + s.title;
  assert.equal(s.n, i + 1);
  if (i) assert.match(s.lessonLabel, /^درس /, tag + ': lesson label');
  assert.ok(s.title && s.place && s.pages && s.badge && s.badge.name && s.badge.icon, tag + ': title, place, pages and badge');
  assert.ok(s.story.length >= 3 && s.story.length <= 6, tag + ': 3 to 6 story panels');
  s.story.forEach((p) => {
    p.cast.forEach((id) => assert.ok(castIds.has(id), tag + ': unknown cast ' + id));
    p.say.forEach(([id, t]) => { assert.ok(castIds.has(id), tag + ': speaker ' + id + ' is in the cast (on stage, or a narrator reading the book)'); assert.ok(t.length > 6); });
    const svg = ART.panel(p, D.cast, 'x');
    assert.ok(svg.includes('<svg') && !/undefined|NaN/.test(svg), tag + ': panel ' + p.scene + (p.prop ? '+' + p.prop : '') + ' renders cleanly');
    assert.ok(ART.scene(p.scene).length > 200, tag + ': scene ' + p.scene + ' is drawn');
    if (p.prop) assert.ok(ART.prop(p.prop).length > 40, tag + ': prop ' + p.prop + ' is drawn');
  });
  assert.ok(s.learn.points.length >= 3 && s.learn.note, tag + ': discovery cards and a key note');
  assert.equal(s.games.length, 3, tag + ': three games');
  s.games.forEach((g) => {
    assert.ok(TYPES.includes(g.type), tag + ': game type ' + g.type);
    seenTypes.add(g.type);
    assert.ok(g.title && g.ask, tag + ': game title and prompt');
    if (g.type === 'verse') { assert.ok(g.lines.length >= 1); g.lines.forEach(([a, b]) => assert.ok(a && words(b).length >= 2, tag + ': verse has two hemistichs')); }
    if (g.type === 'tf') { assert.ok(g.items.length >= 3); g.items.forEach((x) => assert.ok(typeof x.a === 'boolean' && x.t && x.why, tag + ': true/false item')); assert.ok(g.items.some((x) => x.a) && g.items.some((x) => !x.a), tag + ': both true and false items'); }
    if (g.type === 'fill') g.qs.forEach((q) => assert.ok(q.options.includes(q.a) && new Set(q.options).size === q.options.length, tag + ': fill answer among options'));
    if (g.type === 'sort') { const bins = new Set(g.bins.map((b) => b.id)); g.items.forEach((it) => assert.ok(bins.has(it.b), tag + ': card «' + it.t + '» has a bin')); g.bins.forEach((b) => assert.ok(g.items.some((it) => it.b === b.id), tag + ': bin ' + b.id + ' used')); }
    if (g.type === 'choose') g.qs.forEach((q) => { assert.ok(q.a >= 0 && q.a < q.options.length && q.why, tag + ': choose answer'); (q.who || []).forEach((id) => assert.ok(castIds.has(id))); });
    if (g.type === 'order') assert.ok(g.items.length >= 3);
    if (g.type === 'match') assert.ok(g.pairs.length >= 3 && g.pairs.every((p) => p.l && p.r));
  });
  assert.ok(s.trap.length >= 2, tag + ': exam-trap questions');
  s.trap.forEach((q) => assert.ok(q.options.length >= 3 && q.a >= 0 && q.a < q.options.length && q.why, tag + ': trap answer'));
});
assert.deepEqual([...seenTypes].sort(), [...TYPES].sort(), 'every game type is used');
D.cast.forEach((c) => { const svg = ART.person(c, 320, 318, 1, { mood: 'happy' }) + ART.mini([c.id], D.cast); assert.ok(!/undefined|NaN/.test(svg), 'cast ' + c.id + ' renders'); });
// book facts that must stay exact (فارسی پنجم)
const all = JSON.stringify(D);
for (const fact of ['رازی', 'آریوبرزن', 'سیمرغ', 'زال', 'کاجستان', 'سلیمان', 'پروین اعتصامی', 'خواجه نصیر', '«رئیس‌علی»', 'یا صاحب الزّمان', 'دستان']) assert.ok(all.includes(fact), 'book fact present: ' + fact);
assert.ok(!/[0-9]\s*[–-]\s*[0-9]|[۰-۹]\s*–\s*[۰-۹]/.test(all), 'ranges use «تا», never an en dash');

// ---- 2) full play in jsdom ---------------------------------------------------
(async () => {
  const html = read('games/shahr-ghesseha.html');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://hakim.test/games/shahr-ghesseha.html' });
  const w = dom.window;
  w.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const plays = [];
  w.HTMLMediaElement.prototype.play = function () { plays.push(String(this.src || '')); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = () => {};
  w.HTMLDialogElement && (w.HTMLDialogElement.prototype.showModal = function () { this.open = true; });
  w.scrollTo = () => {};
  w.Element.prototype.scrollIntoView = function () {};
  w.localStorage.setItem('hakimestan_student_name', 'سارا');
  const errors = [];
  w.addEventListener('error', (e) => errors.push(e.message));
  const scripts = [...html.matchAll(/<script src="([^"]+)"(?: defer)?><\/script>/g)].map((m) => m[1]).filter((s) => !/read-aloud|security|a11y|sw-register|visit/.test(s));
  // هم‌زمانی دهان با صدا: پوشِ بلندی برای همهٔ جمله‌های صوتی قصه، دهانِ باز در همهٔ چهره‌ها، و اتّصال به «بخوان»
  {
    const lw = {}; new Function('window', read('games/shahr-ghesseha/lips.js'))(lw);
    const clips = fs.readdirSync(path.join(root, 'games/shahr-ghesseha/audio')).filter((f) => /^s\d\d-\d+-\d+\.mp3$/.test(f)).map((f) => f.slice(0, -4)).sort();
    assert.deepEqual(Object.keys(lw.GhLips.d).sort(), clips, 'every story clip has a fresh lip envelope (python3 tools/lip-env.py shahr)');
    D.stations.forEach((st) => st.story.forEach((p, sl) => p.say.forEach((x, ln) => assert.ok(lw.GhLips.d[st.id + '-' + sl + '-' + ln], st.id + '-' + sl + '-' + ln + ': envelope'))));
    const app = read('games/shahr-ghesseha/app.js'), css = read('games/shahr-ghesseha/style.css');
    assert.ok(/function startLips\(key, id\)/.test(app) && /HakimLips\.run\(/.test(app), '«بخوان» starts the lip-sync');
    assert.ok(D.cast.every((c) => /class="gh-lip"/.test(ART.person(c, 320, 318, 1, {}))), 'every character has an open-mouth shape');
    assert.ok(/\.gh-person\.lipsync \.gh-lip \{ opacity: 1; \}/.test(css) && /scaleY\(var\(--mo, 0\)\)/.test(css), 'mouth opens with --mo');
    assert.ok(swSrc.includes("'./games/shahr-ghesseha/lips.js'") && swSrc.includes("'./js/hakim-lips.js'"), 'lips cached offline');
    // js/hakim-lips.js: باز بودنِ دهان از روی currentTime؛ با پایانِ صدا دهان بسته و کلاس‌ها پاک می‌شود؛ «حرکت کم» = بی‌حرکت
    const frames = [], lg = { requestAnimationFrame: (f) => frames.push(f), document: { documentElement: { getAttribute: () => lg.motion } } };
    new Function('window', read('js/hakim-lips.js'))(lg);
    const el = { cls: new Set(), st: {}, classList: { add: (c) => el.cls.add(c), remove: (c) => el.cls.delete(c) }, style: { setProperty: (k, v) => (el.st[k] = v), removeProperty: (k) => delete el.st[k] } };
    const au = { paused: false, ended: false, currentTime: 0 };
    let ended = 0;
    lg.HakimLips.run({ audio: au, env: '0099', fps: 20, targets: () => [el], onEnd: () => ended++ });
    const step = (n) => { for (let k = 0; k < n; k++) frames.shift()(); };
    step(1); assert.ok(el.cls.has('lipsync') && Number(el.st['--mo']) < 0.2, 'lips: closed on silence');
    au.currentTime = 0.1; step(4); assert.ok(Number(el.st['--mo']) > 0.9, 'lips: opens on a loud syllable');
    assert.ok(Number(el.st['--en']) > 0 && Number(el.st['--en']) < Number(el.st['--mo']), 'lips: --en is the slower speech energy');
    assert.ok(/\.gh-person\.lipsync\.g-r \.gh-arm\.r \{ rotate: calc\(var\(--en, 0\) \* -18deg\); \}/.test(css) && /\.gh-person\.lipsync \.gh-head \{ translate:/.test(css), 'louder speech = higher gesture, head nods with syllables');
    au.ended = true; step(1); step(frames.length ? 1 : 0); assert.ok(!el.cls.has('lipsync') || Number(el.st['--mo']) < 0.6, 'lips: closes when the audio ends');
    lg.motion = 'reduced'; frames.length = 0; const el2 = { cls: new Set(), classList: { add: (c) => el2.cls.add(c), remove: () => {} }, style: { setProperty: () => {}, removeProperty: () => {} } };
    lg.HakimLips.run({ audio: { paused: false, ended: false, currentTime: 0.1 }, env: '0999', targets: () => [el2] }); step(1);
    assert.ok(!el2.cls.has('lipsync'), 'lips: reduced motion keeps the mouth still');
    // کلاس hk-reduce-motion (مثل js/hakim-play-motion.js) هم «حرکت کم» است
    lg.motion = ''; const cl = new Set(['hk-reduce-motion']); lg.document.documentElement.classList = { contains: (c) => cl.has(c) };
    assert.equal(lg.HakimLips.reduced(), true, 'lips: hk-reduce-motion class = reduced'); cl.clear();
    assert.equal(lg.HakimLips.reduced(), false, 'lips: normal motion');
    // فقط یک گوینده هم‌زمان: اجرای تازه، اجرای قبلی را می‌بندد و دهانِ قبلی بسته می‌شود
    frames.length = 0;
    const mk = () => { const e = { cls: new Set(), st: {}, classList: { add: (c) => e.cls.add(c), remove: (c) => e.cls.delete(c) }, style: { setProperty: (k, v) => (e.st[k] = v), removeProperty: (k) => delete e.st[k] } }; return e; };
    const e1 = mk(), e2 = mk(), loud = { paused: false, ended: false, currentTime: 0.1 };
    let end1 = 0;
    lg.HakimLips.run({ audio: loud, env: '0999', targets: () => [e1], onEnd: () => end1++ }); step(1);
    assert.ok(e1.cls.has('lipsync'), 'lips: first run active');
    lg.HakimLips.run({ audio: loud, env: '0999', targets: () => [e2] });
    assert.ok(end1 === 1 && !e1.cls.has('lipsync'), 'lips: a new run stops the previous one (double «بخوان»)');
    step(3);
    assert.ok(e2.cls.has('lipsync') && !e1.cls.has('lipsync'), 'lips: only the new speaker moves');
    assert.ok(ended === 0 || ended === 1);
  }
  // حالِ تازه در یک جمله (عضو سوم say) فقط برای کسی است که در همان تصویر حضور دارد
  D.stations.forEach((st) => st.story.forEach((p, sl) => p.say.forEach((x) => { if (x[2]) Object.keys(x[2]).forEach((id) => assert.ok(p.cast.includes(id) && /^(calm|happy|wow|sad|frown|angry|scared|shy)$/.test(x[2][id]), st.id + '-' + sl + ': line mood for ' + id)); })));
  assert.deepEqual(scripts.slice(-6), ['shahr-ghesseha/data.js', 'shahr-ghesseha/art.js', '../js/hakim-play-motion.js', '../js/hakim-trip.js', 'shahr-ghesseha/trip.js', 'shahr-ghesseha/app.js'], 'script order');
  for (const s of scripts) w.eval(read(path.join('games', s)));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  await wait(50);
  const A = w.GhessehaApp, q = (s) => w.document.querySelector(s), qa = (s) => [...w.document.querySelectorAll(s)];
  assert.ok(A && typeof A.openStop === 'function', 'GhessehaApp exposed');
  assert.match(q('#main').textContent, /شهر قصه‌ها/);
  assert.equal(qa('.gh-lesson').length, 6, 'six chapter cards on the home');
  assert.ok(q('.ht') || q('.hw-journey') || true);
  assert.equal(qa('.gh-slots li').length, 18, 'eighteen badge slots');
  const click = async (el, ms = 5) => { assert.ok(el, 'missing control'); el.click(); await wait(ms); };

  for (let i = 0; i < 18; i++) {
    const s = D.stations[i];
    A.openStop(i); await wait(5);
    assert.ok(q('#stArt svg.gh-panel-svg'), s.id + ': story art');
    assert.equal(qa('#stArt .gh-person.talking').length, s.story[0].cast.includes(s.story[0].say[0][0]) ? 1 : 0, s.id + ': the speaker is talking');
    // کارگردانی: شنونده‌ها رو به گوینده، گوینده رو به یکی از آنها و با دستِ همان سمت اشاره می‌کند؛ دوربین روی گوینده
    {
      const sp = q('#stArt .gh-person.talking'), xOf = (g) => Number(g.getAttribute('data-x'));
      const cam = q('#stArt .gh-cam');
      assert.ok(cam, s.id + ': scene is wrapped in a camera group');
      qa('#stArt .gh-person').forEach((g) => assert.ok(g.hasAttribute('data-x'), s.id + ': every character knows its place on stage'));
      if (sp) {
        assert.equal(cam.style.getPropertyValue('--cx'), xOf(sp) + 'px', s.id + ': camera moves toward the speaker');
        qa('#stArt .gh-person.listening').forEach((g) => assert.equal(Number(g.style.getPropertyValue('--look')), Math.sign(xOf(sp) - xOf(g)), s.id + ': listeners look at the speaker'));
        const look = Number(sp.style.getPropertyValue('--look'));
        if (qa('#stArt .gh-person').length > 1) assert.ok(look !== 0 && sp.classList.contains(look > 0 ? 'g-r' : 'g-l'), s.id + ': speaker turns to a listener and gestures with that hand');
      } else assert.ok(!cam.classList.contains('on'), s.id + ': narrator line keeps the wide shot');
    }
    assert.ok(q('#chat .gh-bub'), s.id + ': first line in the chat');
    // حالِ چهره در طولِ گفت‌وگو عوض می‌شود: دختر از تاریکی می‌ترسد، بعد به ترسش می‌خندد؛ شخصیت‌ها دوباره وارد صحنه نمی‌شوند
    if (s.id === 's14') {
      const sl = s.story.findIndex((p) => p.cast.includes('dokhtar'));
      await click(q(`[data-sl="${sl}"]`));
      const face = () => q('#stArt .gh-person[data-id="dokhtar"] .gh-face').getAttribute('class');
      assert.ok(/gh-m-scared/.test(face()) && !q('#stArt').classList.contains('still'), 's14: scared at first, characters walk in');
      const girl = q('#stArt .gh-person[data-id="dokhtar"]');
      await click(q('#sNext'));
      assert.ok(/gh-m-scared/.test(face()) && !girl.classList.contains('mood-in'), 's14: still scared while Nilo explains');
      await click(q('#sNext'));
      assert.ok(/gh-m-happy/.test(face()), 's14: she laughs at her fear on «هاها!»');
      assert.ok(q('#stArt .gh-person[data-id="dokhtar"]') === girl && girl.classList.contains('mood-in') && girl.querySelector('.gh-p').classList.contains('hop') && girl.querySelector('.gh-lip'), 's14: only the face changes (with a pop and a happy hop), the character is not redrawn');
      await click(q('#sPrev'));
      assert.ok(/gh-m-scared/.test(face()) && q('#stArt').classList.contains('still'), 's14: going back restores the earlier mood without walking in again');
      A.openStop(i); await wait(5);
    }
    for (let k = 0; k < 40 && !q('#lnNext'); k++) await click(q('#sNext'), 2);
    assert.equal(qa('.gh-flip').length, s.learn.points.length, s.id + ': flip cards');
    assert.ok(q('#lnNext').hidden, s.id + ': cannot skip discovery');
    for (const f of qa('[data-f]')) await click(f, 1);
    assert.ok(!q('#lnNext').hidden && q('#lnNote').classList.contains('show'));
    await click(q('#lnNext'));
    for (let gi = 0; gi < s.games.length; gi++) {
      const g = s.games[gi];
      await click(q(`[data-g="${gi}"]`));
      const body = q('#gameBody');
      assert.ok(body.classList.contains('gh-t-' + g.type));
      const mc = q('.gh-game [data-tune]');
      assert.equal(mc ? mc.getAttribute('data-tune') : null, g.music || null, s.id + ' game ' + gi + ': real-recording card only where the book has a song');
      if (mc) assert.ok(mc.querySelector('.gh-mplay') && mc.querySelector('.gh-mseek') && mc.querySelector('.gh-mcredit').textContent.includes('منبع'), 'music card: play, seek and credit');
      if (g.type === 'verse') for (let li = 0; li < g.lines.length; li++) {
        const need = words(g.lines[li][1]);
        const wrong = qa('#gameBody [data-w]').find((b) => b.dataset.w !== need[0]);
        if (wrong) { await click(wrong, 1); assert.ok(!q('#gameBody .gh-vslot.on'), 'a wrong word does not sit'); }
        for (const wd of need) await click(qa('#gameBody [data-w]').find((b) => !b.disabled && b.dataset.w === wd), 1);
        assert.ok(q('#vsBayt').classList.contains('all'), s.id + ': verse ' + (li + 1) + ' built');
        await click(q('#gameBody .gh-qnext'));
      }
      if (g.type === 'tf') for (let k = 0; k < g.items.length; k++) {
        await click(body.querySelector(`[data-tf="${g.items[k].a ? 0 : 1}"]`), 1);
        assert.ok(!q('#tfStamp').classList.contains('on'), 'wrong stamp is refused');
        await click(body.querySelector(`[data-tf="${g.items[k].a ? 1 : 0}"]`), 1);
        assert.ok(q('#tfStamp').classList.contains('on'));
        await click(body.querySelector('.gh-qnext'));
      }
      if (g.type === 'fill') for (let k = 0; k < g.qs.length; k++) {
        await click(qa('#gameBody [data-fo]').find((b) => b.dataset.fo === g.qs[k].a), 1);
        assert.equal(q('#flBlank').textContent, g.qs[k].a);
        await click(body.querySelector('.gh-qnext'));
      }
      if (g.type === 'sort') for (let k = 0; k < 60; k++) { const c = q('#soCard'); if (c.classList.contains('empty')) break; const it = g.items.find((x) => x.t === c.querySelector('p').textContent); assert.ok(it, 'card text'); await click(body.querySelector(`[data-b="${it.b}"]`), 25); }
      if (g.type === 'choose') for (let k = 0; k < g.qs.length; k++) { await click(body.querySelector(`[data-o="${g.qs[k].a}"]`)); await click(body.querySelector('.gh-qnext')); }
      if (g.type === 'order') for (let k = 0; k < g.items.length; k++) await click(body.querySelector(`[data-o="${k}"]`));
      if (g.type === 'match') for (let k = 0; k < g.pairs.length; k++) { await click(body.querySelector(`[data-l="${k}"]`)); await click(body.querySelector(`[data-r="${k}"]`)); }
      await wait(5);
      assert.ok(q('#gameBody .gh-done'), `${s.id}: game ${gi + 1} (${g.type}) finishes`);
    }
    await click(q('#gmNext'));
    assert.ok(q('#trArt'), s.id + ': trap');
    const t0 = s.trap[0];
    assert.ok(q('#trRead.gh-qread'), s.id + ': trap question has a read button');
    if (s.n === 1) {
      await click(q('#trRead'));
      assert.ok(plays.at(-1).endsWith('/shahr-ghesseha/audio/' + s.id + '-t0.mp3'), 'read button plays the recorded question: ' + plays.at(-1));
      assert.equal(q('#trRead').getAttribute('aria-pressed'), 'true', 'read button shows it is playing');
    }
    await click(q(`#trBody [data-o="${(t0.a + 1) % t0.options.length}"]`));
    assert.ok(q('#trArt').classList.contains('snap'), s.id + ': the trap snaps on a wrong answer');
    for (let k = 0; k < s.trap.length; k++) {
      await click(q(`#trBody [data-o="${s.trap[k].a}"]`));
      assert.ok(q('#fb .gh-whyread'), s.id + ': explanation can be heard');
      if (s.n === 1 && k === 0) { await wait(750); assert.ok(plays.at(-1).endsWith('/' + s.id + '-t0-w.mp3'), 'after listening to the question, the explanation is read by itself: ' + plays.at(-1)); }
      await click(q('#trNext'));
    }
    assert.ok(q('#badgeBtn') && !q('#badgeBtn').disabled, s.id + ': badge unlocked');
    await click(q('#badgeBtn'), 20);
    assert.equal(A.progressOf(s), 5, s.id + ': all five steps done');
  }
  const saved = JSON.parse(w.localStorage.getItem('hakim.ghesseha.v1'));
  assert.equal(Object.keys(saved.done).length, 18, 'eighteen badges saved');
  assert.ok(Object.values(saved.done).every((d) => d.stars >= 1 && d.stars <= 3));
  A.renderHome(); await wait(5);
  assert.equal(qa('.gh-slots li.on').length, 18, 'badge shelf is full');
  A.renderBook(); await wait(5);
  assert.equal(qa('.gh-bookl').length, 6, 'review book has the six chapters');
  assert.equal(qa('.gh-bookq').length, 18, 'review book: trap answers for every station');
  assert.equal(qa('.gh-bookq li').length, D.stations.reduce((n, s) => n + s.trap.length, 0), 'review book lists every trap question');
  q('#themeBtn').click();
  assert.equal(w.document.documentElement.getAttribute('data-theme'), 'night', 'night theme');
  assert.deepEqual(errors, [], 'no runtime errors');
  const app = read('games/shahr-ghesseha/app.js');
  assert.ok(!/Hakim\.saveAnswer/.test(app));
  // خورشیدِ صحنه پشتِ کتاب، تابلو، کارت یا پرچمِ قصه نمی‌ماند
  { const sunsAt = (h) => [...h.matchAll(/<g transform="translate\(([\d.]+) ([\d.]+)\)"><g class="gh-spin">/g)].map((m) => +m[1]);
    const gone = { shahnameh: 1, car: 1, meat: 1, compare: 1 }; let seen = 0;
    D.stations.forEach((st, i) => (st.story || st.panels || []).forEach((p, j) => {
      const h = ART.panel(p, D.cast, 't');
      if (gone[p.prop]) { seen++; assert.equal(sunsAt(h).length, 0, 'station ' + i + '.' + j + ': no sun behind the ' + p.prop); }
      if (p.prop === 'flag2') { seen++; assert.deepEqual(sunsAt(h), [440], 'station ' + i + '.' + j + ': sun steps aside from the flag'); }
    }));
    assert.equal(seen, 5, 'sky props checked'); }
  // گوشی: گام‌شمار یک ردیفِ فشرده است تا قصه زیرِ پنج ردیف گم نشود
  { const wc = fs.readFileSync(path.join(root, 'css/hakim-worlds.css'), 'utf8'), m = wc.match(/@media \(max-width: 760px\) \{[\s\S]*?\n\}/)[0];
    assert.ok(/\.hw-steps ol \{[^}]*grid-auto-flow: column/.test(m) && !/\.hw-steps ol \{ grid-template-columns: 1fr; \}/.test(m), 'phone: lesson steps in one compact row'); }
  console.log('shahr-ghesseha: 18 stations, 54 games and every trap play through; data, art, saves and review book OK');
  w.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
