// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/oloom-school.cjs
// «مدرسهٔ علوم»: ۱۲ کارت درس به ترتیب کتاب، پیشرفت از ذخیرهٔ محلی (hakim.oloom5.v1)،
// برنامهٔ هر درس (فیلم با صدای حکیم + بازی + پاسخ‌ها + آزمون) و سیم‌کشی سایت.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const src = read('oloom.html');

function load(seed) {
  const dom = new JSDOM(src, {
    url: 'https://hakimistan.ir/oloom.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      for (const k in seed || {}) w.localStorage.setItem(k, JSON.stringify(seed[k]));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = () => Promise.resolve({});
    }
  });
  return dom.window;
}

// ---- 1) صفحهٔ مدرسه -------------------------------------------------------
const doc = new JSDOM(src).window.document;
assert.equal(doc.querySelector('h1').textContent.trim(), 'مدرسه علوم');
assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://hakimistan.ir/oloom.html');
assert.match(doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'), /object-src 'none'/);
assert.doesNotMatch(src, /مطالعات|motaleat|atlasMap/, 'no leftovers from the studies template');
const TITLES = ['زنگ علوم', 'مادّه تغییر می‌کند', 'رنگین کمان', 'برگی از تاریخ زمین', 'حرکت بدن', 'چه خبر؟ (۱)', 'چه خبر؟ (۲)', 'کارها آسان می‌شود (۱)', 'کارها آسان می‌شود (۲)', 'خاک با ارزش', 'بکارید و بخورید', 'از ریشه تا برگ'];
const cards = [...doc.querySelectorAll('main.games-grid > .game-card[data-lesson]')];
assert.equal(cards.length, 12, 'one card per lesson');
assert.deepEqual(cards.map((c) => c.querySelector('.card-name').textContent), TITLES, 'textbook order');
cards.forEach((card, i) => {
  const nn = String(i + 1).padStart(2, '0');
  assert.equal(card.getAttribute('data-lesson'), String(i + 1));
  assert.deepEqual([...card.children].map((el) => el.className), ['card-top', 'card-tags', 'card-cta']);
  assert.ok(card.getAttribute('aria-label'));
  assert.equal(card.querySelectorAll('.topic').length, 2);
  assert.ok(card.querySelector('.trip-progress[aria-hidden="true"] .tp-bar i'));
  const live = exists(`games/oloom5-d${nn}.html`);
  if (live) {
    assert.equal(card.tagName, 'A', `lesson ${i + 1} is built, its card must link`);
    assert.equal(card.getAttribute('href'), `games/oloom5-d${nn}.html`);
  } else {
    assert.ok(card.classList.contains('is-soon') && card.tagName !== 'A', `lesson ${i + 1} not built yet → «به‌زودی»`);
  }
});
assert.ok(doc.querySelector('#labDrawing[aria-hidden="true"] .lab-spin'), 'animated lab header');
assert.match(src, /@media \(prefers-reduced-motion:no-preference\)[\s\S]*\.lab-spin/, 'header motion only without reduced-motion');

// ---- 2) پیشرفت از ذخیرهٔ محلی ----------------------------------------------
let w = load({});
assert.ok(w.document.getElementById('atlasTotal').hidden, 'no total before any play');
assert.match(w.document.querySelector('.game-card').querySelector('.tp-txt').textContent, /شروع نشده/);
assert.equal(w.document.querySelector('.game-card .cta-text').textContent, 'ورود به درس ۱');
w = load({ 'hakim.oloom5.v1': { lessons: { 1: { pct: 60, quiz: { best: 10, tot: 12 } } } } });
let c1 = w.document.querySelector('.game-card');
assert.equal(c1.querySelector('.tp-txt').textContent, '۶۰٪ از درس، آزمون ۱۰ از ۱۲');
assert.equal(c1.querySelector('.cta-text').textContent, 'ادامهٔ درس ۱');
assert.equal(w.document.getElementById('atlasTotal').textContent, '🧳 تا این‌جا ۵٪ از کل سفر علوم را رفته‌ای.');
w = load({ 'hakim.oloom5.v1': { lessons: { 1: { pct: 100, quiz: { best: 12, tot: 12 } } } } });
c1 = w.document.querySelector('.game-card');
assert.equal(c1.querySelector('.tp-txt').textContent, 'درس کامل شد! آزمون ۱۲ از ۱۲');
assert.ok(c1.querySelector('.trip-progress').classList.contains('is-done'));
// کارنامهٔ مدرسه: درصد کل، درس‌های کامل، گواهی‌ها، ستاره‌ها و «ادامه بده» به آخرین درس نیمه‌کاره
w = load({});
assert.equal(w.document.getElementById('odPct').textContent, '۰٪');
assert.equal(w.document.getElementById('odGo').getAttribute('href'), 'games/oloom5-d01.html');
assert.equal(w.document.querySelector('#olDash a[href="games/lab2d.html"]') !== null, true, 'lab link in dashboard');
w = load({ 'hakim.oloom5.v1': { lessons: { 1: { pct: 100, quiz: { best: 12, tot: 12 }, games: { a: 3, b: 2 }, t: 1 }, 2: { pct: 100, quiz: { best: 9, tot: 16 }, games: { a: 3 }, t: 2 }, 4: { pct: 40, games: { a: 1 }, t: 9 }, 3: { pct: 20, t: 3 } } } });
assert.equal(w.document.getElementById('odDone').textContent, '۲');
assert.equal(w.document.getElementById('odCert').textContent, '۲');
assert.equal(w.document.getElementById('odStars').textContent, '۹');
assert.equal(w.document.getElementById('odPct').textContent, '۲۲٪');
assert.equal(w.document.getElementById('odGo').getAttribute('href'), 'games/oloom5-d04.html', 'continue the most recent unfinished lesson');
assert.equal(w.document.getElementById('odGoTxt').textContent, 'ادامهٔ درس ۴');
w = load({ 'hakim.oloom5.v1': { lessons: { 1: { pct: 100, t: 1 }, 2: { pct: 100, t: 2 } } } });
assert.equal(w.document.getElementById('odGo').getAttribute('href'), 'games/oloom5-d03.html', 'next new lesson');

// ---- 3) برنامهٔ هر درس --------------------------------------------------------
const built = cards.map((c, i) => i + 1).filter((n) => exists(`games/oloom5-d${String(n).padStart(2, '0')}.html`));
assert.ok(built.length >= 1);
for (const n of built) {
  const nn = String(n).padStart(2, '0'), page = `games/oloom5-d${nn}.html`, html = read(page);
  for (const s of ['oloom5/engine.js', `oloom5/d${nn}/data.js`, `oloom5/d${nn}/lesson.js`, '../js/hakim-companion.js', '../js/hakim-cert.js', 'end-song.js', '../js/hakim-visit.js']) {
    assert.ok(html.includes(`src="${s}"`), `${page} loads ${s}`);
  }
  assert.ok(html.includes(`OLOOM.start({ gameId: 'oloom5-d${nn}' })`), 'game id for the teacher panel');
  assert.ok(html.includes('<a class="top-link" href="../oloom.html">← مدرسهٔ علوم</a>'), 'links back to the school');
  assert.ok(html.includes('طراحی و توسعه: مهدی شریفیان'), 'credit');
  // data.js: صحنه‌ها با متن کامل، صدای هر صحنه، پاسخ‌ها و آزمون
  let D = null;
  vm.runInNewContext(read(`games/oloom5/d${nn}/data.js`), { OLOOM: { data: (d) => { D = d; } } });
  assert.equal(D.n, n);
  assert.equal(D.title.replace(/\s/g, ''), TITLES[n - 1].replace(/\s/g, ''), 'lesson title');
  assert.ok(D.timeline, 'every lesson plays start to end like a film (▶)');
  {
    // فیلم درس: اول بسم‌الله با تلاوت عفاسی و شناسهٔ درس (مثل برنامهٔ صفحهٔ ۳۹ و ۴۰)، بعد صحنه‌ها با متن کامل و صدای حکیم
    assert.equal(D.scenes.length, D.timeline.scenes.length);
    const s0 = D.timeline.scenes[0];
    assert.equal(D.scenes[0].id, 's0', 'Bismillah + ID card first');
    assert.equal(s0.src, 'quran5-bagh/audio/afasy/L01-0.mp3', 'Bismillah recited by Mishary Alafasy');
    assert.ok(exists('games/' + s0.src) && s0.bism > s0.adur && s0.dur >= s0.bism + 8, 'Bismillah, then the ID card');
    assert.ok(D.intro && D.intro.icon, 'lesson ID card data');
    D.scenes.forEach((s, i) => {
      const t = D.timeline.scenes[i];
      assert.equal(t.id, s.id);
      if (i === 0) return;
      assert.doesNotMatch(s.text.join(' '), /تجربی/, 'Hakim TTS mispronounces «تجربی» — keep it out of the narration');
      assert.equal(t.cues.length, s.text.length, `${s.id}: one cue per sentence`);
      assert.ok(exists(`games/oloom5/d${nn}/a/${s.id}.mp3`), `${s.id}.mp3 (صدای حکیم)`);
      assert.ok(t.dur > t.adur && t.adur > 5);
      if (s.vis) {
        assert.equal(s.vis.length, s.text.length, `${s.id}: one picture/card per sentence`);
        for (const v of s.vis) for (const f of [].concat((v && (v.img || v.imgs)) || [])) assert.ok(exists(`games/oloom5/d${nn}/img/${f}`), 'image ' + f);
      }
    });
  }
  if (D.book) {
    // صفحه‌های کتاب (زبانهٔ جدا): هر صفحهٔ کتاب یک بخش، همهٔ تصویرها موجود، هر پرسش با پاسخ
    const want = D.pages.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).match(/\d+/g).map(Number);
    assert.equal(D.book.length, want[1] - want[0] + 1, 'one section per book page');
    const walk = (b, f) => { f(b); for (const k of ['x', 'after']) for (const c of b[k] || []) if (typeof c === 'object') walk(c, f); };
    let qs = 0;
    D.book.forEach((s, i) => {
      assert.equal(s.page.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)), String(want[0] + i), 'pages in order');
      assert.ok(s.blocks.length >= 1);
      s.blocks.forEach((b) => walk(b, (x) => {
        for (const f of [].concat(x.f || [], x.mat || [])) assert.ok(exists(`games/oloom5/d${nn}/img/${f}`), 'image ' + f);
        if (x.t === 'q') {
          qs++;
          if (D.secure) assert.ok(!('a' in x) && /^b-[0-9a-f]{8}$/.test(x.id), 'secure lesson: book question has an id and NO answer: ' + x.x);
          else assert.ok(x.a && x.a.length > 10, 'answer for: ' + x.x);
        }
      }));
    });
    assert.ok(qs >= D.answers.length, 'every book question has a «پاسخ حکیم» in its page');
  }
  assert.ok(D.answers.length >= 5, 'book questions answered');
  assert.ok(D.quiz.length >= 10, 'final quiz');
  for (const q of D.quiz) assert.ok(q[1].length >= 2 && new Set(q[1]).size === q[1].length, 'distinct options: ' + q[0]);
  // پاسخ‌های امن: درس ۱ نمونهٔ باز است؛ درس ۲ تا ۱۲ هیچ پاسخ و هیچ «جواب درست» آزمونی در فایل عمومی ندارند
  assert.equal(!!D.secure, n !== 1, 'lessons 2–12 are secure, lesson 1 is the open demo');
  if (D.secure) {
    const ids = new Set();
    for (const qa of D.answers) { assert.ok(qa.length === 2 && /^a-[0-9a-f]{8}$/.test(qa[1]), 'secure answers carry only an id: ' + qa[0]); ids.add(qa[1]); }
    for (const q of D.quiz) { assert.ok(q.length === 3 && /^q-[0-9a-f]{8}$/.test(q[2]), 'secure quiz carries only an id: ' + q[0]); ids.add(q[2]); }
    assert.equal(ids.size, D.answers.length + D.quiz.length, 'secure ids are unique');
    assert.ok(D.quiz.filter((q) => q[1][0] === q[1].slice().sort()[0]).length < D.quiz.length, 'options are not stored in a revealing order');
    assert.doesNotMatch(read(`games/oloom5/d${nn}/data.js`), /"a":"/, 'no answer field anywhere in data.js');
    assert.ok(!exists(`tools/oloom5/d${nn}.json`) && !exists(`tools/oloom5/d${nn}.py`), 'private lesson source is not in the public repo');
  }
  // lesson.js: هر صحنه یک رسم‌کننده دارد، تصاویر وجود دارند
  const L = read(`games/oloom5/d${nn}/lesson.js`);
  for (const s of D.scenes) if (s.id !== 's0' && !s.vis) assert.ok(L.includes(`SC.${s.id} = function`), `lesson.js draws ${s.id}`);
  for (const m of L.matchAll(/G\.img\('([^']+)'\)/g)) assert.ok(exists(`games/oloom5/d${nn}/img/${m[1]}`), 'image ' + m[1]);
  for (const m of L.matchAll(/K\.A\('([^']+)'\)/g)) assert.ok(exists(`games/oloom5/d${nn}/img/${m[1]}`), 'image ' + m[1]);
}
assert.ok(exists('games/oloom5/audio/ok.mp3') && exists('games/oloom5/audio/no.mp3'));

// ---- 4) سیم‌کشی سایت ----------------------------------------------------------
assert.ok(read('index.html').includes('<a href="oloom.html" class="bento-card'), 'lobby card');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/oloom.html</loc>'), 'sitemap');
assert.match(read('sw.js'), /'\.\/oloom\.html'/, 'sw precache');
assert.match(read('sw.js'), /games\\\/oloom5\\\//, 'sw caches lesson audio');
assert.ok(read('README.md').includes('oloom.html'), 'README');
assert.ok(read('masir-yadgiri.html').includes('href="oloom.html"'), 'learning-path link');
const teacher = read('panels/teacher.html');
assert.ok(teacher.includes("'oloom.html':'مدرسه علوم'"), 'teacher page name');
for (const n of built) {
  const id = 'oloom5-d' + String(n).padStart(2, '0');
  assert.ok(teacher.includes(`'${id}':'`) && teacher.includes(`<option value="${id}">`), 'teacher panel knows ' + id);
  assert.ok(read('sw.js').includes(`'./games/${id}.html'`), 'sw precache ' + id);
}
// هر درس پیوند آزمایشگاه دارد و شناسه‌ها در فهرست آزمایشگاه (lab2d.html) وجود دارند
{
  const eng = read('games/oloom5/engine.js'), lab = read('games/lab2d.html');
  const m = eng.match(/var LABS = (\{[\s\S]*?\n  \});/); assert.ok(m, 'engine LABS map');
  const LABS = vm.runInNewContext('(' + m[1] + ')');
  for (let n = 1; n <= 12; n++) {
    assert.ok(LABS[n] && LABS[n].length, 'lab link for lesson ' + n);
    for (const [id] of LABS[n]) assert.ok(new RegExp("\\{id:'" + id + "', title:'[^']*', lesson:'درس " + String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) + "'").test(lab), 'lab2d experiment ' + id + ' belongs to lesson ' + n);
  }
  assert.ok(/href="lab2d\.html\?exp=/.test(eng), 'lab deep link');
}
// آهنگ درس ۴ (Suno): فایل، سربرگ آهنگ، متن و کش آفلاین
{
  const l4 = read('games/oloom5/d04/lesson.js');
  assert.ok(/song: \{ src: 'audio\/suno\/oloom5-d04-song\.mp3', title: 'برگی از تاریخ زمین'/.test(l4), 'lesson 4 song config');
  assert.ok(fs.statSync(path.join(root, 'games/audio/suno/oloom5-d04-song.mp3')).size > 1000000, 'oloom5-d04-song.mp3 present');
  assert.ok((l4.match(/'ترجیع‌بند'/g) || []).length >= 3 || (l4.match(/"ترجیع‌بند"/g) || []).length >= 3, 'song lyrics with chorus');
  const eng = read('games/oloom5/engine.js');
  assert.ok(eng.includes("LS.song ? [{ id: 'song', label: '🎵 آهنگ درس' }]") && eng.includes('function initSong()'), 'engine song tab');
  assert.ok(/stopSong\(\)/.test(eng.match(/function lessonPlay\(\) \{[^\n]*/)[0]), 'film stops the song');
  assert.ok(read('sw.js').includes('oloom5-d(?:0[1-9]|1[0-2])-song'), 'sw caches lesson songs');
  assert.ok(!fs.readdirSync(path.join(root, 'games/audio/suno')).some(f => /[^\x00-\x7f]|\s/.test(f)), 'suno file names are ASCII without spaces');
}
// کش آفلاین: صفحه، data.js و lesson.js همهٔ ۱۲ درس در پیش‌کش سرویس‌ورکر
{
  const sw = read('sw.js');
  for (let n = 1; n <= 12; n++) {
    const nn = String(n).padStart(2, '0');
    for (const f of [`./games/oloom5-d${nn}.html`, `./games/oloom5/d${nn}/data.js`, `./games/oloom5/d${nn}/lesson.js`]) assert.ok(sw.includes(`'${f}'`), 'sw precache ' + f);
  }
}
// سؤال‌های آموزگار از پنل معلم ← آزمون پایانی؛ و پنل همهٔ درس‌ها را در فهرست سؤال‌ها نشان می‌دهد
{
  const eng = read('games/oloom5/engine.js');
  assert.ok(eng.includes("action: 'tpGetQuestions', gameId: GAME_ID"), 'lesson receives teacher questions');
  assert.ok(/loadTeacherQs\(\);\n    initQuiz\(\);/.test(eng), 'teacher questions (cache) ready before the quiz intro');
  assert.ok(eng.includes("QL = D.quiz.concat(TQ)") && eng.includes("questionId: q[4] ? q[3] : secure ? q[2] : 'quiz:'"), 'teacher questions join the quiz and report with their own id');
  // پاسخ‌های امن: کد شخصی، یک پاسخ در هر درخواست، بررسی آزمون روی سرور، کلید کامل فقط برای آموزگار
  assert.ok(eng.includes("secAsk('answer', { id: id, attempt: t })") && eng.includes("secAsk('quiz', { id: q[2], choice: o[0] })") && eng.includes("secAsk('lessonAll', {})"), 'secure answers come from the server one at a time');
  assert.ok(eng.includes("var secure = D.secure && !q[4]") && eng.includes("[o, !secure && k === 0]"), 'secure quiz never trusts the option order');
  assert.ok(!/olAnsAll/.test(eng.slice(eng.indexOf('if (D.secure) {\n      p.innerHTML'), eng.indexOf("p.innerHTML = '<div class=\"ol-card\"><div class=\"ol-h\">✍ پاسخ پرسش‌های کتاب (صفحه‌های ' + esc(D.pages) + ')</div><p class=\"ol-p\">اول خودت"))), 'no «show all answers» for secure lessons');
  const gs = read('server/secure-answers/Code.gs');
  assert.ok(gs.includes("if (u.role !== 'teacher')") && gs.includes("error: 'attempt'") && gs.includes('LockService') && gs.includes("function makeCodes()"), 'secure server: teacher-only key, attempt first, rate limit, code maker');
  assert.ok(!/\b(correct|answer)\s*:\s*'[^']{12,}'/.test(gs), 'server code holds no answers (they live only in the private sheet)');
  const teacherPanel = read('panels/teacher.html');
  assert.ok(teacherPanel.includes("Object.keys(GAME_NAMES).filter(id=>/^oloom5-d\\d\\d$/.test(id)&&!have.has(id))"), 'panel adds every missing oloom lesson for questions');
  assert.ok(teacherPanel.includes("!/^riazi5-p(?:86|88|90)$/.test(String(g.id))"), 'film-only math pages are excluded from teacher question authoring');
  // آزمایشگاه ← بازگشت به همان درس
  assert.ok(eng.includes("'&amp;from=d' + D.nn"), 'lab links carry the lesson');
  assert.ok(read('games/lab2d.html').includes('<script src="lab2d-from-lesson.js"></script>\n</head>') && read('sw.js').includes("'./games/lab2d-from-lesson.js'"), 'lab loads back-to-lesson script');
  const lab = read('games/lab2d-from-lesson.js');
  assert.ok(lab.includes("RX = /^d(0[1-9]|1[0-2])$/") && lab.includes("a.href = 'oloom5-d' + m[1] + '.html'"), 'lab back-to-lesson link');
}
// بازی‌های هر درس: هر پرسش چندگزینه‌ای و هر مورد دسته‌بندی «توضیح» (why) دارد تا «📋 مرور جواب‌ها و توضیح‌ها» خالی نماند
for (let n = 1; n <= 12; n++) {
  const f = 'games/oloom5/d' + String(n).padStart(2, '0') + '/lesson.js';
  if (!exists(f)) continue;
  const L = read(f), miss = [];
  for (const m of L.matchAll(/\{ *id: *'([^']+)', *q: *'([^']*)', *opts: *\[[^\]]*\]([^}]*)\}/g)) if (!/why:/.test(m[3])) miss.push(m[2]);
  for (const m of L.matchAll(/\{ *t: *'([^']*)', *k: *'?[A-Za-z0-9_]+'?([^}]*)\}/g)) if (!/why:/.test(m[2])) miss.push(m[1]);
  assert.deepEqual(miss, [], f + ': every game question has an explanation (why)');
  if (/function ask\(root, G, o, cb\)/.test(L)) assert.ok(L.includes("why: p[1] ? o.why : ''"), f + ': ask() passes the explanation to the answer review');
}
// درس دهم مطالعاتِ درایوی در سایت نیست؛ برنامه‌های تعاملی درس‌های ۱ و ۲ در games/motaleat5/ هستند؛ برنامه‌های تمرین ریاضی ص ۸۶–۹۲ نیز در سایت‌اند (tests/riazi5-programs.cjs)
assert.ok(!exists('games/motaleat5-d10.html') && !exists('games/motaleat5/d10'), 'Drive-only lesson 10 is not on the site');
console.log(`oloom-school: 12 lessons in textbook order (${built.length} built), progress and site wiring OK`);
