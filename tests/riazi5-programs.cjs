// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/riazi5-programs.cjs
// برنامه‌های تمرین ریاضی پنجم، ص ۸۶ تا ۹۲ (games/riazi5-pNN.html): فیلم با صدای حکیم + بازی + پاسخ‌ها + آزمون پایانی.
// به خواست صاحب پروژه در سایت‌اند و باید کاملاً وصل باشند: حکیم، پنل معلم، آمار بازدید، sw، sitemap، گذرنامه، مدرسهٔ ریاضی و…
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const PROGRAMS = [86, 88, 90];

function data(n) {
  const s = read(`games/riazi5/d${n}/data.js`);
  return JSON.parse(s.slice(s.indexOf('OLOOM.data(') + 11, s.lastIndexOf(');')));
}

// ---- 1) موتور ساختهٔ tools/riazi5/fork_engine.py است و با موتور مدرسهٔ علوم هم‌گام می‌ماند ----
{
  const before = read('games/riazi5/engine.js'), beforeCss = read('games/riazi5/engine.css');
  execFileSync('python3', ['tools/riazi5/fork_engine.py'], { cwd: root });
  assert.equal(read('games/riazi5/engine.js'), before, 'games/riazi5/engine.js is up to date with tools/riazi5/fork_engine.py (run it after changing games/oloom5/engine.js)');
  assert.equal(read('games/riazi5/engine.css'), beforeCss, 'games/riazi5/engine.css is up to date with tools/riazi5/fork_engine.py');
  const e = before;
  assert.match(e, /var KEY = 'hakim\.riazi5\.v1';/, 'own progress key');
  assert.match(e, /GAME_ID = cfg\.gameId \|\| \('riazi5-p' \+ D\.nn\)/);
  assert.match(e, /HakimCompanion/, 'reports to Hakim / teacher panel');
  assert.match(e, /HakimCert/, 'certificate');
  assert.match(e, /آموزگار: <b>' \+ esc\(IDINFO\.teacher\)/, 'teacher name visible on the film header');
  assert.match(e, /class="tn">آموزگار: ' \+ esc\(IDINFO\.teacher\)/, 'teacher name under the narrator');
  assert.doesNotMatch(e, /hakim\.oloom5\.|'oloom5\/'|علوم پنجم/, 'no science-school leftovers in the math engine');
  // دیدن پاسخ کتاب فقط صدای بی‌کلام دارد، نه «آفرین»
  assert.match(e, /b\.remove\(\); chime\(\); \};/, 'book answers reveal with chime(), never «آفرین»');
}

// ---- 2) هر برنامه ----------------------------------------------------------
for (const n of PROGRAMS) {
  const page = `games/riazi5-p${n}.html`, html = read(page), D = data(n);
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('h1').length, 1, page + ': one <h1>');
  assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), `https://hakimistan.ir/${page}`);
  const scripts = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  for (const s of ['../hakim-core.js', '../js/hakim-companion.js', '../js/hakim-worlds.js', '../js/hakim-logo.js', '../js/hakim-cert.js', 'riazi5/engine.js', `riazi5/d${n}/data.js`, `riazi5/d${n}/lesson.js`, '../js/hakim-visit.js', '../js/hakim-security.js', '../js/hakim-a11y.js', '../js/hakim-sw-register.js']) {
    assert.ok(scripts.includes(s), `${page} loads ${s}`);
  }
  assert.equal(scripts.filter((s) => /hakim-visit/.test(s)).length, 1, page + ': exactly one visit tracker');
  assert.ok(scripts.indexOf('../hakim-core.js') === 0, page + ': Hakim Core first');
  assert.match(html, new RegExp(`OLOOM\\.start\\(\\{ gameId: 'riazi5-p${n}', filmOnly: true \\}\\)`), page + ': gameId');
  assert.ok(doc.querySelector('a[href="../math-learning.html"]'), page + ': back link to the math school');
  assert.ok(doc.querySelector('a[href="../index.html"]'), page + ': lobby link');
  assert.match(doc.querySelector('.site-footer').textContent, /آموزگار: مهدی شریفیان/);

  assert.equal(D.n, n);
  assert.equal(D.chapter, 'فصل ۳: نسبت، تناسب و درصد', `p${n}: chapter 3 of the book`);
  for (const k of ['course', 'lesson', 'short', 'certQuote', 'pages', 'summary']) assert.ok(D[k], `p${n}: data.${k}`);
  assert.ok(D.answers.length >= 8 && D.quiz.length >= 12, `p${n}: answers and quiz`);
  assert.doesNotMatch(JSON.stringify([D.answers, D.book || []]), /آفرین|درست گفتی/, `p${n}: no «آفرین / درست گفتی» in the answers`);
  assert.doesNotMatch(JSON.stringify(D), /"dars\/|"shared\/|LESSON_ASSETS/, `p${n}: no leftovers of the single-file build`);
  // صدای هر بخش فیلم و همهٔ تصویرها روی سایت هست
  for (const s of D.scenes) {
    const tl = D.timeline && D.timeline.scenes ? D.timeline.scenes.find((x) => x.id === s.id) : null;
    const src = tl && tl.src ? tl.src : `riazi5/d${n}/a/${s.id}.mp3`;
    assert.ok(exists('games/' + src), `p${n}: narration ${src}`);
  }
  const lesson = read(`games/riazi5/d${n}/lesson.js`);
  for (const m of (JSON.stringify(D) + lesson).matchAll(/['"]([a-z0-9_-]+\.(?:jpg|png))['"]/gi)) {
    assert.ok(exists(`games/riazi5/d${n}/img/${m[1]}`), `p${n}: image ${m[1]}`);
  }
  assert.doesNotMatch(lesson, /G\.SOLO|dars\.|LESSON_ASSETS/, `p${n}: lesson has no solo-build code`);
}

// ---- 3) سیم‌کشی سایت --------------------------------------------------------
{
  const sw = read('sw.js'), sitemap = read('sitemap.xml'), teacher = read('panels/teacher.html');
  const fam = read('js/hakim-family.js'), masir = read('masir-yadgiri.html'), ml = read('math-learning.html');
  const videos = read('videos.html'), judges = read('judges.html'), readme = read('README.md'), agents = read('AGENTS.md');
  for (const f of ['games/riazi5/engine.js', 'games/riazi5/engine.css']) assert.ok(sw.includes(`'./${f}'`), 'sw precaches ' + f);
  for (const n of PROGRAMS) {
    const id = `riazi5-p${n}`, page = `games/${id}.html`;
    for (const f of [page, `games/riazi5/d${n}/data.js`, `games/riazi5/d${n}/lesson.js`]) assert.ok(sw.includes(`'./${f}'`), 'sw precaches ' + f);
    assert.ok(sitemap.includes(`https://hakimistan.ir/${page}`), 'sitemap lists ' + page);
    assert.ok(teacher.includes(`'${id}':'`), 'teacher panel GAME_NAMES maps ' + id);
    assert.ok(teacher.includes(`<option value="${id}">`), 'teacher panel results filter lists ' + id);
    assert.ok(teacher.includes(`'${page}':'`), 'teacher panel visit names map ' + page);
    assert.ok(new RegExp(`\\{ id: '${id}', [^}]*href: '${page}', keys: \\['hakim\\.riazi5\\.v1'\\], program: ${n} \\}`).test(fam), 'family catalogue lists ' + id);
    assert.ok(new RegExp(`\\{ id: '${id}', [^}]*program: ${n} \\}`).test(masir), 'passport lists ' + id);
    assert.ok(masir.includes(`href: '${page}'`), 'learning calendar links ' + page);
    assert.ok(ml.includes(`href="${page}"`) && ml.includes(`data-prog-lesson="${n}"`), 'math school shelf links ' + page);
    assert.ok(!videos.includes(`id:'${id}'`) && !videos.includes(page), 'videos.html must NOT list the program ' + id + ' (only real video files)');
    assert.ok(judges.includes(`href="${page}"`), 'judges.html introduces ' + id);
    assert.ok(readme.includes(`riazi5-p${n}.html`), 'README documents ' + page);
  }
  // این سه صفحه اکنون فقط فیلم هستند و آزمون جداگانه ندارند.
  assert.ok(teacher.includes("!/^riazi5-p(?:86|88|90)$/.test(String(g.id))"), 'film-only pages are excluded from teacher question authoring');
  // ده بازی مدرسهٔ ریاضی همان ده تا می‌ماند
  assert.match(masir, /g\.cat === 'ریاضی پنجم' && !g\.film && !g\.program && g\.active/);
  assert.match(agents, /riazi5-p/, 'AGENTS.md documents the math programs');
  assert.ok(!exists('incoming'), 'uploaded raw files are not left on the site');
}

console.log('riazi5-programs: 3 film-only chapter-three pages; engine fork, source assets and site wiring OK');
