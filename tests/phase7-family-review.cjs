// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/phase7-family-review.cjs
// مرور هوشمند (بانک اشتباه‌ها در Hakim Core + جعبهٔ لایتنر)، چالش روزانه و گزارش خانواده
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function boot(page, seed) {
  let html = read(page)
    .replace(/<script src="js\/hakim-(security|a11y|sw-register)\.js" defer><\/script>/g, '');
  const posts = [];
  const dom = new JSDOM(html, {
    url: 'https://hakimistan.test/' + page, runScripts: 'outside-only', pretendToBeVisual: true
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} });
  w.fetch = (u, o) => { posts.push(JSON.parse(o && o.body || '{}')); return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) }); };
  w.HTMLCanvasElement.prototype.getContext = () => ({ setTransform() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, clearRect() {} });
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
  w.localStorage.setItem('hakimestan_student_name', 'مبین');
  if (seed) seed(w);
  for (const src of ['hakim-core.js', 'js/hakim-family.js', page === 'morur.html' ? 'js/morur.js' : 'js/gozaresh.js']) w.eval(read(src));
  return { w, d: w.document, posts };
}

/* ── ۱. Hakim Core: پاسخ نادرست ← کارت مرور محلی ── */
{
  const { w } = boot('morur.html');
  const H = w.Hakim;
  const before = () => JSON.parse(w.localStorage.getItem('hakim_review_v1') || '[]');
  H.saveAnswer({ game_id: 'math-fasl2', question_id: 'q1', question_text: 'کسر ۳/۴ با کدام کسر مساوی است؟', student_answer: '۳/۸', correct_answer: '۶/۸', is_correct: false, stage: 'درس ۲' });
  H.saveAnswer({ game_id: 'math-fasl2', question_id: 'q2', question_text: 'نصف ۱/۲ چند است؟', student_answer: '۱/۴', correct_answer: '۱/۴', is_correct: true });
  H.saveAnswer({ game_id: 'negaresh5-dastan', question_id: 'essay', question_text: 'یک بند دربارهٔ بهار بنویس', student_answer: 'ب'.repeat(260), correct_answer: 'نوشتهٔ آزاد', is_correct: false });
  H.saveAnswer({ game_id: 'math-fasl2', question_id: 'q3', question_text: 'بی‌پاسخ', student_answer: 'x', correct_answer: '', is_correct: false });
  let bank = before();
  assert.equal(bank.length, 1, 'only the wrong, short, answerable question becomes a review card');
  assert.deepEqual([bank[0].g, bank[0].a, bank[0].w, bank[0].box, bank[0].miss], ['math-fasl2', '۶/۸', '۳/۸', 0, 1]);
  H.saveAnswer({ game_id: 'math-fasl2', question_id: 'q1', question_text: 'کسر ۳/۴ با کدام کسر مساوی است؟', student_answer: '۹/۱۶', correct_answer: '۶/۸', is_correct: false });
  bank = before();
  assert.equal(bank.length, 1, 'the same question is upserted, not duplicated');
  assert.equal(bank[0].miss, 2); assert.equal(bank[0].w, '۹/۱۶');
  H.saveAnswer({ game_id: 'hakim-morur', question_id: 'z', question_text: 'پرسش خود مرور', student_answer: 'a', correct_answer: 'b', is_correct: false });
  assert.equal(before().length, 1, 'review page answers never feed back into the bank');
  console.log('PASS hakim-core: local mistake bank (hakim_review_v1)');
}

/* ── ۲. HakimFamily: فهرست بازی‌ها، لایتنر، چالش، روزهای پیاپی ── */
{
  const { w } = boot('morur.html');
  const F = w.HakimFamily;
  const masirIds = [...read('masir-yadgiri.html').matchAll(/\{ id: '([^']+)', title:/g)].map((m) => m[1]);
  assert.equal(JSON.stringify(F.GAMES.map((g) => g.id)), JSON.stringify(masirIds), 'catalogue mirrors the passport (masir-yadgiri) game list');
  assert.equal(F.GAMES.length, 167, '30 games + 12 Science School lessons + 44 math solution films + 3 math reading films + the tracked p185 sample-answer film + 19 social-studies films + 2 interactive social-studies programs + 3 math practice programs + 7 math chapter-end stations + the social-studies chapter-1 and chapter-2 stations + 17 Persian lesson films, seventeen Negaresh lesson films and six Negaresh chapter-end stations');
  assert.equal(F.GAMES.filter((g) => g.program).map((g) => g.id).join(), 'math-ch1-end,math-ch2-end,math-ch3-end,math-ch4-end,math-ch5-end,math-ch6-end,math-ch7-end,riazi5-p86,riazi5-p88,riazi5-p90,motaleat-chapter1-end,motaleat-chapter2-end,motaleat-chapter3-end,motaleat-chapter4-end', 'all 7 math chapter-end stations and practice programs (pp. 86–92) plus both social-studies stations are in the catalogue');
  w.localStorage.setItem('hakim.mathch.v1', JSON.stringify({ lessons: { ch1: { pct: 25, games: { 'pv-builder': 3 } } } }));
  assert.ok(F.touched(F.game('math-ch1-end')), 'a started math chapter-end station counts as touched');
  assert.ok(!F.touched(F.game('math-ch2-end')), 'other chapter-end stations stay untouched (per-chapter detection)');
  w.localStorage.removeItem('hakim.mathch.v1');
  w.localStorage.setItem('hakim.riazi5.v1', JSON.stringify({ lessons: { 88: { pct: 12, seen: { s1: 1 }, games: {} } } }));
  assert.ok(F.touched(F.game('riazi5-p88')), 'a started math program counts as touched');
  assert.ok(!F.touched(F.game('riazi5-p90')), 'other math programs stay untouched (per-program detection)');
  w.localStorage.removeItem('hakim.riazi5.v1');
  assert.equal(F.GAMES.filter((g) => g.film).map((g) => g.id).join(), 'math-film-darsad,math-film-morur3,math-film-taqaron,math-film-markazi,math-film-zavieh,math-film-chandzeli,math-film-morur4,math-film-ashari,math-film-jamashari,math-film-tafriq,math-film-zarbashari,math-film-morur5,math-film-reading156,math-film-lozi,math-film-mohit,math-film-hajm,math-film-ganjayesh,math-film-morur6,math-film-p185-forest,math-film-dadasara,math-film-miangin,math-film-ehtemal,math-film-morur7,math-film-yadavari,math-film-miliard,math-film-morakab,math-film-morakab27,math-film-morakab28,math-film-morakab29,math-film-olgo30,math-film-olgo32,math-film-olgo34,math-film-morur135,math-film-morur137,math-film-reading38,math-film-kasr40,math-film-markab,math-film-jam51,math-film-zarb53,math-film-taqsim59,math-film-makhlut66,math-film-morur2,math-film-nesbat78,math-film-nesbat80,math-film-nesbat82,math-film-nesbat84,math-film-tarkib95,math-film-reading102,farsi-film-d01,farsi-film-d02,farsi-film-d03,farsi-film-d04,farsi-film-d05,farsi-film-d06,farsi-film-d07,farsi-film-d08,farsi-film-d09,farsi-film-d10,farsi-film-d11,farsi-film-d12,farsi-film-d13,farsi-film-d14,farsi-film-d15,farsi-film-d16,farsi-film-d17,motaleat-film-ertebat,motaleat-film-ehsasat,motaleat-film-hamdeli,motaleat-film-goruh,motaleat-film-jamiyat,motaleat-film-ab,motaleat-film-sanat,motaleat-film-rah,motaleat-film-rahn,motaleat-film-hokumat,motaleat-film-qova,motaleat-film-hamsaye1,motaleat-film-harkat,motaleat-film-navahi,motaleat-film-hajj,motaleat-film-madine,motaleat-film-karbala,motaleat-film-jamee,motaleat-film-iranian,motaleat-film-vozara,motaleat-film-moghul', 'math, Persian and social-studies films and the separately tracked p185 sample answer are in the catalogue');
  w.localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({ darsad: { seen: {} } }));
  assert.ok(!F.touched(F.game('math-film-darsad')), 'an unopened math film is not touched');
  w.localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({ darsad: { seen: { s03: 1 }, last: 3 }, 'p185-forest': { seen: { s00: 1 }, last: 0, n: 1, total: 5 } }));
  assert.ok(F.touched(F.game('math-film-darsad')), 'a watched math film counts as touched');
  assert.ok(F.touched(F.game('math-film-p185-forest')), 'a completed p185 sample scene stamps its independent passport item');
  assert.ok(!F.touched(F.game('math-film-morur3')), 'each math film is detected under its own id');
  w.localStorage.removeItem('hakim.mathfilm.v1');
  // فیلم فارسی کلید و کلید جدا دارد و با فیلم ریاضی قاطی نمی‌شود
  assert.equal(F.game('farsi-film-d01').keys.join(), 'hakim.farsifilm.v1', 'the Persian film keeps its own progress key');
  assert.equal(F.game('farsi-film-d02').keys.join(), 'hakim.farsifilm.v1', 'the second Persian film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d03').keys.join(), 'hakim.farsifilm.v1', 'the third Persian film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d04').keys.join(), 'hakim.farsifilm.v1', 'the fourth Persian film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d05').keys.join(), 'hakim.farsifilm.v1', 'the fifth Persian film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d06').keys.join(), 'hakim.farsifilm.v1', 'the sixth Persian film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d07').keys.join(), 'hakim.farsifilm.v1', 'the seventh open-ended film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d08').keys.join(), 'hakim.farsifilm.v1', 'the eighth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d09').keys.join(), 'hakim.farsifilm.v1', 'the ninth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d10').keys.join(), 'hakim.farsifilm.v1', 'the tenth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d11').keys.join(), 'hakim.farsifilm.v1', 'the eleventh-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d12').keys.join(), 'hakim.farsifilm.v1', 'the twelfth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d13').keys.join(), 'hakim.farsifilm.v1', 'the thirteenth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d14').keys.join(), 'hakim.farsifilm.v1', 'the fourteenth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d15').keys.join(), 'hakim.farsifilm.v1', 'the fifteenth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d16').keys.join(), 'hakim.farsifilm.v1', 'the sixteenth-lesson film shares only the Persian-film progress key');
  assert.equal(F.game('farsi-film-d17').keys.join(), 'hakim.farsifilm.v1', 'the seventeenth-lesson film shares only the Persian-film progress key');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d01: { seen: {} } }));
  assert.ok(!F.touched(F.game('farsi-film-d01')), 'an unopened Persian film is not touched');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d01: { seen: { s05: 1 }, n: 1, total: 31 } }));
  assert.ok(F.touched(F.game('farsi-film-d01')), 'a watched Persian film counts as touched');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d02: { seen: { s05: 1 }, n: 1, total: 8 } }));
  assert.ok(F.touched(F.game('farsi-film-d02')), 'the second Persian film is tracked under its own id');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d03: { seen: { s03: 1 }, n: 1, total: 8 } }));
  assert.ok(F.touched(F.game('farsi-film-d03')), 'the third Persian film is tracked under its own id');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d04: { seen: { s02: 1 }, n: 1, total: 8 } }));
  assert.ok(F.touched(F.game('farsi-film-d04')), 'the fourth Persian film is tracked under its own id');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d05: { seen: { s02: 1, s10: 1 }, n: 2, total: 9 } }));
  assert.ok(F.touched(F.game('farsi-film-d05')), 'the fifth Persian film is tracked under its own id');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d06: { seen: { s02: 1, s10: 1 }, n: 2, total: 10 } }));
  assert.ok(F.touched(F.game('farsi-film-d06')), 'the sixth Persian film is tracked under its own id');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d07: { seen: { s02: 1 }, n: 1, total: 8 } }));
  assert.ok(F.touched(F.game('farsi-film-d07')), 'the open-ended D07 film is tracked under its own id');
  w.localStorage.setItem('hakim.farsifilm.v1', JSON.stringify({ d08: { seen: { s02: 1, s13: 1 }, n: 2, total: 13 }, d09: { seen: { s02: 1, s08: 1 }, n: 2, total: 7 }, d10: { seen: { s02: 1, s09: 1 }, n: 2, total: 8 }, d11: { seen: { s03: 1, s09: 1 }, n: 2, total: 8 }, d12: { seen: { s03: 1, s09: 1 }, n: 2, total: 8 }, d13: { seen: { s03: 1 }, n: 1, total: 8 }, d14: { seen: { s04: 1 }, n: 1, total: 8 }, d15: { seen: { s05: 1 }, n: 1, total: 8 }, d16: { seen: { s02: 1 }, n: 1, total: 8 }, d17: { seen: { s02: 1 }, n: 1, total: 8 } }));
  assert.ok(F.touched(F.game('farsi-film-d08')), 'the d08 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d09')), 'the d09 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d10')), 'the d10 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d11')), 'the d11 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d12')), 'the d12 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d13')), 'the d13 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d14')), 'the d14 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d15')), 'the d15 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d16')), 'the d16 Persian film is tracked under its own id');
  assert.ok(F.touched(F.game('farsi-film-d17')), 'the d17 Persian film is tracked under its own id');
  assert.ok(!F.touched(F.game('farsi-film-d01')), 'watching d02 does not mark d01 as watched');
  assert.ok(!F.touched(F.game('math-film-darsad')), 'the Persian film does not mark a math film (and the other way round)');
  w.localStorage.removeItem('hakim.farsifilm.v1');
  assert.equal(F.GAMES.filter((g) => g.lesson && g.keys[0] === 'hakim.oloom5.v1').map((g) => g.id).join(), Array.from({ length: 12 }, (_, i) => 'oloom5-d' + String(i + 1).padStart(2, '0')).join(), 'all 12 Science School lessons are in the catalogue');
  assert.equal(F.game('negaresh5-d01').lesson, 1, 'Negaresh lesson 1 uses the shared per-lesson progress convention');
  w.localStorage.setItem('hakim.negaresh5.film.v1', JSON.stringify({ lessons: { 1: { pct: 40, seen: { 'a1-concept': 1 } } } }));
  assert.ok(F.touched(F.game('negaresh5-d01')), 'Negaresh progress is detected under its own lesson key');
  assert.equal(F.game('negaresh5-d02').lesson, 2, 'Negaresh lesson 2 uses the shared per-lesson progress convention');
  assert.equal(F.game('negaresh5-d03').lesson, 3, 'Negaresh lesson 3 uses the shared per-lesson progress convention');
  assert.equal(F.game('negaresh5-d04').lesson, 4, 'Negaresh lesson 4 uses the shared per-lesson progress convention');
  assert.equal(F.game('negaresh5-d05').lesson, 5, 'Negaresh lesson 5 uses the shared per-lesson progress convention');
  assert.equal(F.game('negaresh5-c01').chapter, 'c01', 'the chapter station has its own chapter key');
  w.localStorage.setItem('hakim.negaresh5.film.v1', JSON.stringify({ chapters: { c01: { pct: 40, seen: { 'd01:intro': 1 } } } }));
  assert.ok(F.touched(F.game('negaresh5-c01')), 'chapter progress is detected under chapters.c01, not under a lesson');
  w.localStorage.removeItem('hakim.negaresh5.film.v1');
  assert.equal(F.shortTitle(F.game('oloom5-d06')), 'درس ۶ علوم: چه خبر؟ (۱)', 'lesson short title keeps the book title intact');
  w.localStorage.setItem('hakim.oloom5.v1', JSON.stringify({ lessons: { 3: { pct: 40, seen: { s1: 1 }, games: {} } } }));
  assert.ok(F.touched(F.game('oloom5-d03')), 'a started science lesson counts as touched');
  assert.ok(!F.touched(F.game('oloom5-d04')), 'other science lessons stay untouched (per-lesson detection)');
  w.localStorage.removeItem('hakim.oloom5.v1');
  const today = F.dayStr();
  w.localStorage.setItem('hakim_review_v1', JSON.stringify([
    { k: 'a', g: 'math-fasl2', q: 'سؤال یک', a: '۱', box: 0, due: today, miss: 1 },
    { k: 'b', g: 'math-fasl2', q: 'سؤال دو', a: '۲', box: 2, due: F.addDays(today, 3), miss: 1 },
    { k: 'c', g: 'math-fasl2', q: 'سؤال سه', a: '۳', box: 4, due: today, miss: 1 }
  ]));
  assert.equal(F.dueItems().map((x) => x.k).join(), 'a,c');
  let x = F.grade('a', true); assert.equal(x.box, 1); assert.equal(x.due, F.addDays(today, 1));
  x = F.grade('c', true); assert.equal(x.box, F.MASTER_BOX, 'passing box 5 masters the card'); assert.ok(x.mastered);
  x = F.grade('a', false); assert.equal(x.box, 0, 'a miss sends the card back to box 1'); assert.equal(x.due, F.addDays(today, 1));
  const opts = F.optionsFor({ k: 'z', g: 'math-fasl2', a: '۴', w: '۵' }, F.bank());
  assert.ok(opts && opts[0] === '۴' && opts.includes('۵') && new Set(opts).size === opts.length, 'choices = right answer + own old answer + sibling answers');
  // چالش: مرور + بازی روز + دو بازی متفاوت ← مهر طلایی
  const god = F.gameOfDay();
  const other = F.GAMES.find((g) => g.id !== god.id && !/online/.test(g.id));
  const now = new Date().toISOString();
  w.localStorage.setItem('hakim_local_progress_v1', JSON.stringify([
    { game_id: god.id, experiment_id: 'L1', completed: true, stars: 3, duration: 300, finished_at: now },
    { game_id: 'hakim-morur', experiment_id: 'daily-review', completed: true, stars: 3, duration: 200, finished_at: now }
  ]));
  let r = F.refreshDaily();
  assert.equal(r.tasks.map((t) => t.done).join(), 'true,true,false', 'no cards due: playing ticks the review step; review sessions are not a game');
  w.localStorage.setItem('hakim_review_v1', JSON.stringify(F.bank().concat([{ k: 'd', g: 'math-fasl2', q: 'سؤال چهار', a: '۴', box: 0, due: today, miss: 1 }])));
  r = F.refreshDaily();
  assert.equal(r.tasks.map((t) => t.done).join(), 'false,true,false', 'with cards due, the review step waits for a real review');
  w.localStorage.setItem('hakim_local_progress_v1', JSON.stringify(JSON.parse(w.localStorage.getItem('hakim_local_progress_v1')).concat([{ game_id: other.id, completed: true, stars: 2, duration: 100, finished_at: now }])));
  r = F.markReviewDone();
  assert.ok(r.tasks.every((t) => t.done) && r.newly && r.rec.stamp, 'all three steps stamp the day');
  assert.equal(F.refreshDaily().newly, false, 'a day is stamped only once');
  const d = F.daily(); d.days[F.addDays(today, -1)] = { stamp: true }; d.days[F.addDays(today, -2)] = { stamp: true }; d.days[F.addDays(today, -4)] = { stamp: true };
  w.localStorage.setItem('hakim_daily_v1', JSON.stringify(d));
  assert.equal(JSON.stringify(F.streak()), JSON.stringify({ now: 3, best: 3, total: 4 }));
  console.log('PASS hakim-family: catalogue, Leitner boxes, daily challenge, streak');
}

/* ── ۲ب. جای هر فیلم نگارش در تقویم، مطابق درس متناظر فارسی ── */
{
  const source = read('masir-yadgiri.html');
  const match = source.match(/const MONTHS = (\[[\s\S]*?\n  \]);/);
  assert.ok(match, 'the academic-year month data must be present');
  const months = vm.runInNewContext('(' + match[1] + ')');
  const expected = ['mehr', 'mehr', 'aban', 'aban', 'aban', 'aban', 'aban', 'bahman', 'bahman', 'bahman', 'bahman', 'bahman', 'esfand', 'esfand', 'esfand', 'farvardin', 'farvardin'];
  expected.forEach((monthId, index) => {
    const href = `games/negaresh5-d${String(index + 1).padStart(2, '0')}.html`;
    const placements = months.filter(month => month.links.some(link => link.href === href));
    assert.equal(placements.map(month => month.id).join(), monthId, `${href} must occur exactly once, in ${monthId}`);
  });
  const chapterPlacements = months.filter(month => month.links.some(link => link.href === 'games/negaresh5-c01.html'));
  assert.equal(chapterPlacements.map(month => month.id).join(), 'mehr', 'the chapter-one station belongs after lessons 1–2 in Mehr');
  console.log('PASS masir-yadgiri: all 17 Negaresh films and the chapter station are in their curriculum months');
}

/* ── ۳. صفحهٔ مرور: یک جلسهٔ کامل ── */
{
  const today = new Date(); const day = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const { w, d, posts } = boot('morur.html', (w) => {
    w.localStorage.setItem('hakim_review_v1', JSON.stringify([
      { k: 'k1', g: 'math-fasl2', st: 'درس ۲', q: 'کسر ۳/۴ با کدام کسر مساوی است؟', a: '۶/۸', w: '۳/۸', box: 0, due: day, miss: 2 },
      { k: 'k2', g: 'math-fasl2', q: 'نصف ۱/۲ چند است؟', a: '۱/۴', w: '۱', box: 0, due: day, miss: 1 },
      { k: 'k3', g: 'math-fasl2', q: 'حاصل ۱/۳ + ۱/۳ چیست؟', a: '۲/۳', w: '۲/۶', box: 1, due: day, miss: 1 },
      { k: 'k4', g: 'khat5-qalam', q: 'نوشتن مانند سرمشق «مهربان»', a: 'شباهت بالای ۳۰٪', w: 'شباهت ۱۸٪', d: 'skill:khat', box: 0, due: day, miss: 1 },
      { k: 'k5', g: 'farsi5-vocab', q: 'معنی واژهٔ «نیاکان» چیست؟', a: 'پدران و اجداد', w: 'دوستان', box: 0, due: day, miss: 1 }
    ]));
  });
  assert.match(d.getElementById('mrSay').textContent, /مبین جان/);
  assert.match(d.getElementById('rvPill').textContent, /۵ کارت/);
  assert.equal(d.querySelectorAll('#dcList .dc-task').length, 3);
  assert.equal(d.querySelectorAll('#calGrid .d').length, 28);
  assert.ok(d.querySelector('#mrFace svg'), 'Hakim face comes from Hakim Core');
  d.querySelector('#rvBody [data-act="review"]').click();
  assert.ok(d.getElementById('rvStage').classList.contains('on'));
  const kinds = [];
  for (let guard = 0; guard < 20; guard++) {
    const card = d.getElementById('rvCard');
    if (card.querySelector('.rv-sum')) break;
    if (card.querySelector('.rv-opt')) {
      kinds.push('choice');
      card.querySelector('.rv-opt').click(); // درست یا نادرست؛ هر دو مسیر بازخورد دارند
    } else if (card.querySelector('.guide')) {
      kinds.push('write');
      assert.equal(card.querySelector('.guide').textContent, 'مهربان', 'qalam cards become a trace-over-the-model writing pad');
      card.querySelector('[data-self="1"]').click();
    } else {
      kinds.push('recall');
      card.querySelector('[data-act="flip"]').click();
      assert.ok(card.querySelector('#rvAns').classList.contains('on'));
      card.querySelector('[data-self="1"]').click();
    }
    assert.ok(!card.querySelector('#rvFb').hidden, 'Hakim gives feedback after every card');
    card.querySelector('[data-act="next"]').click();
  }
  assert.ok(kinds.includes('write') && kinds.includes('choice') && kinds.includes('recall'), 'all three card kinds appear: ' + kinds);
  assert.ok(d.querySelector('#rvCard .rv-sum'), 'session ends with a summary');
  const sess = JSON.parse(w.localStorage.getItem('hakim_local_progress_v1') || '[]').filter((s) => s.game_id === 'hakim-morur');
  assert.equal(sess.length, 1, 'finished review is saved through Hakim.saveSession');
  assert.ok(posts.some((p) => p.action === 'session' && p.game_id === 'hakim-morur'), 'and reaches the teacher tracker');
  assert.ok(w.HakimFamily.daily().days[day].review, 'daily challenge review step is ticked');
  d.querySelector('#rvCard [data-act="close"]').click();
  assert.ok(!d.getElementById('rvStage').classList.contains('on'));
  console.log('PASS morur.html: full 5-minute review session (' + kinds.join(',') + ')');
}

/* ── ۳ب. پیش‌بینی هفته، هدف هفته، مرور یک بازی و رمز روز ── */
{
  const now = new Date(); const day = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const plus = (n) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const { w, d } = boot('morur.html', (w) => {
    w.localStorage.setItem('hakim_review_v1', JSON.stringify([
      { k: 'a1', g: 'math-fasl2', q: 'نصف ۱/۲ چند است؟', a: '۱/۴', w: '۱', box: 0, due: day, miss: 1 },
      { k: 'a2', g: 'math-fasl2', q: 'حاصل ۱/۳ + ۱/۳ چیست؟', a: '۲/۳', box: 1, due: day, miss: 1 },
      { k: 'b1', g: 'farsi5-vocab', q: 'معنی واژهٔ «نیاکان» چیست؟', a: 'پدران و اجداد', box: 0, due: day, miss: 1 },
      { k: 'c1', g: 'math-fasl2', q: 'کسر مساوی ۲/۴؟', a: '۱/۲', box: 2, due: plus(1), miss: 1 },
      { k: 'c2', g: 'math-fasl2', q: 'کسر مساوی ۳/۶؟', a: '۱/۲', box: 3, due: plus(3), miss: 1 },
      { k: 'm1', g: 'math-fasl2', q: 'یاد گرفته', a: '۱', box: 5, due: plus(9), miss: 1, mastered: day }
    ]));
    w.localStorage.setItem('hakim_daily_v1', JSON.stringify({ days: { [day]: { stamp: true } } }));
  });
  const bars = [...d.querySelectorAll('#fcBars .fc-bar b')].map((b) => b.textContent);
  assert.equal(bars.length, 7, 'seven-day review forecast');
  assert.equal(bars.slice(0, 4).join(), '۳,۱,۰,۱', 'forecast counts today (with overdue), tomorrow and later days');
  assert.match(d.getElementById('fcBars').getAttribute('aria-label'), /فردا ۱ کارت/);
  assert.equal(d.querySelectorAll('#wkDays .wd').length, 7, 'week goal shows Saturday to Friday');
  assert.ok(d.querySelector('#wkDays .wd.today.stamp'), 'today is stamped in the week goal');
  assert.match(d.getElementById('wkTxt').textContent, /از ۵ روز/);
  assert.equal(d.querySelectorAll('#calGrid .d').length, 28, 'calendar keeps 28 days');
  const pads = d.querySelectorAll('#calGrid .pad').length;
  assert.ok(pads >= 0 && pads < 7, 'calendar is aligned to the Persian week');
  assert.ok(d.getElementById('mrTipText').textContent.length > 10, 'Hakim tip of the day');
  assert.ok(d.getElementById('mrNextTxt').textContent.length > 3, 'next streak milestone');
  const only = d.querySelector('#rvBody [data-act="review-g"][data-g="farsi5-vocab"]');
  assert.ok(only, 'one-game review buttons appear when several games have cards');
  only.click();
  assert.ok(d.getElementById('rvStage').classList.contains('on'));
  assert.equal(d.getElementById('rvCount').textContent, '۰/۱', 'one-game session holds only that game\'s cards');
  assert.match(d.querySelector('#rvCard .rv-src').textContent, /واژه‌ستان/);
  w.MorurApp.finish();
  d.querySelector('#rvCard [data-act="close"]').click();
  assert.match(d.getElementById('msBody').textContent, /کسرستان/, 'mastered cards show their game');
  console.log('PASS morur.html: forecast, week goal, Persian-week calendar, one-game review, tip of the day');
}

/* ── ۳ج. گذرنامهٔ دفترچه‌ای و نقشهٔ روزهای سال (masir-yadgiri) ── */
{
  const html = read('masir-yadgiri.html').replace(/<script src="js\/hakim-(security|a11y|sw-register|read-aloud)\.js" defer><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'https://hakimistan.test/masir-yadgiri.html', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
  w.scrollTo = () => {}; w.print = () => {};
  w.localStorage.setItem('hakimestan_student_name', 'مصطفی');
  const now = new Date().toISOString();
  w.localStorage.setItem('hakim_local_progress_v1', JSON.stringify([
    { game_id: 'math-fasl2', experiment_id: 'L1', completed: true, stars: 2, duration: 300, finished_at: now },
    { game_id: 'math-fasl2', experiment_id: 'L2', completed: true, stars: 3, duration: 240, finished_at: now },
    { game_id: 'quran5-bagh', experiment_id: 'L1', completed: true, stars: 3, duration: 200, finished_at: now }
  ]));
  w.localStorage.setItem('hakim.irangeo.v1', '{"stars":{"a":1}}');
  for (const src of ['hakim-core.js', 'js/hakim-family.js']) w.eval(read(src));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((c) => c.includes("LS_KEY = 'hakimestan_masir_v1'"));
  w.eval(inline);
  assert.equal(d.getElementById('heroNameInput').value, 'مصطفی', 'passport uses the site-wide student name');
  assert.ok(d.querySelector('.yr .yr-van') && d.querySelectorAll('.yr-ms').length === 8, 'school-year road with 8 month milestones');
  assert.ok(d.querySelectorAll('.hm-grid .hm-d').length > 200, 'year heatmap covers Mehr to Ordibehesht');
  assert.ok(d.querySelector('.hm-d.today.l2'), 'today shows two sessions on the heatmap');
  d.querySelector('[data-view="passport"]').click();
  assert.equal(d.querySelectorAll('.pps').length, 167, 'one stamp slot per game, Science School lesson, solution/reading/sample film, social-studies films and programs, math program, chapter-end station and Persian lesson film');
  assert.ok([...d.querySelectorAll('.pps')].some((stamp) => stamp.textContent.includes('حفظ جنگل‌ها')), 'the p185 sample answer has its own passport stamp');
  assert.equal(d.querySelectorAll('.pps.on').length, 3, 'played games are stamped (sessions or saved progress)');
  const kasr = [...d.querySelectorAll('.pps.on')].find((a) => /کسرستان/.test(a.textContent));
  assert.match(kasr.textContent, /۲ جلسه/); assert.ok(kasr.querySelector('.pps-stars'), 'best stars on the stamp');
  assert.match(d.querySelector('.pp-fields').textContent, /مصطفی/);
  assert.match(d.querySelector('.pp-fields').textContent, /HK5-\d{6}/);
  assert.equal(d.querySelectorAll('.pp-ring').length, 6, 'six subject rings');
  assert.equal(d.querySelectorAll('.md').length, 9, 'nine medals');
  assert.ok(d.getElementById('btnPrintPassport'), 'printable passport');
  console.log('PASS masir-yadgiri.html: year road, heatmap, booklet passport with stamps, rings and medals');
  dom.window.close();
}

/* ── ۴. گزارش خانواده ── */
{
  const { d, w } = boot('gozaresh-khanevadeh.html', (w) => {
    const now = new Date().toISOString();
    w.localStorage.setItem('hakim_local_progress_v1', JSON.stringify([
      { game_id: 'quran5-bagh', experiment_id: 'L1', completed: true, stars: 3, duration: 420, finished_at: now },
      { game_id: 'hediyeh5-mehr', experiment_id: 'L2', completed: true, stars: 2, duration: 300, finished_at: now }
    ]));
    w.localStorage.setItem('hakim_review_v1', JSON.stringify([{ k: 'x', g: 'math-fasl2', q: 'نصف ۱/۲ چند است؟', a: '۱/۴', box: 0, miss: 3, due: '2000-01-01' }, { k: 'y', g: 'khat5-qalam', q: 'نوشتن مانند سرمشق «باران»', a: 'شباهت بالای ۳۰٪', d: 'skill:khat', box: 0, miss: 1, due: '2000-01-01' }]));
  });
  assert.equal(d.querySelector('meta[name="hakim-name-gate"]').content, 'off', 'parents are not asked for a student name');
  assert.match(d.getElementById('rpName').textContent, /مبین/);
  const kpis = [...d.querySelectorAll('.rp-kpi b')].map((b) => b.textContent);
  assert.equal(kpis[0], '۱'); assert.equal(kpis[1], '۲'); assert.equal(kpis[2], '۱۲');
  assert.ok(d.querySelector('.rp-chart svg rect'), 'daily minutes chart');
  assert.equal(d.querySelectorAll('.rp-subj .row').length, 6);
  const body = d.getElementById('rpBody').textContent;
  assert.match(body, /باغ آیه‌ها/); assert.match(body, /نصف ۱\/۲ چند است؟/);
  assert.match(body, /نوشتن «باران» شبیه سرمشق/, 'handwriting items are described as practice, not a percentage');
  assert.doesNotMatch(body, /شباهت بالای/);
  // پیشنهادها همگام با راهنمای کتاب
  assert.match(body, /حفظ ترجمه از دانش‌آموز خواسته نمی‌شود/, 'Quran tip follows the book: reading, not memorising translations');
  assert.match(body, /جز شعر درس اول، چیزی برای حفظ‌کردن ندارد/, 'Hediyeh tip: only the lesson-1 poem is memorised');
  d.querySelector('[data-range="30"]').click();
  assert.equal(d.querySelector('[data-range="30"]').getAttribute('aria-pressed'), 'true');
  assert.ok(w.GozareshApp && typeof w.GozareshApp.render === 'function');
  console.log('PASS gozaresh-khanevadeh.html: KPIs, chart, subjects, hard questions, book-aligned tips');
}

/* ── ۴ب. گزارش خانواده — نسخهٔ حرفه‌ای: مقایسه با دورهٔ قبل، هدف روزانه، سهم درس‌ها، گفت‌وگو و پیام خانواده ── */
{
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString();
  const { d, w } = boot('gozaresh-khanevadeh.html', (w) => {
    w.localStorage.setItem('hakim_local_progress_v1', JSON.stringify([
      { game_id: 'quran5-bagh', experiment_id: 'L1', completed: true, stars: 3, duration: 1500, finished_at: day(0) },
      { game_id: 'math-fasl2', experiment_id: 'L2', completed: true, stars: 2, duration: 600, finished_at: day(1) },
      { game_id: 'math-fasl2', experiment_id: 'L1', completed: true, stars: 2, duration: 300, finished_at: day(9) }
    ]));
  });
  const kp = [...d.querySelectorAll('.rp-kpi')];
  assert.match(kp[0].querySelector('.dl').textContent, /▲ ۱ روز نسبت به هفتهٔ قبل/, 'active days are compared with the previous week');
  assert.ok(d.querySelector('.rp-chart svg line.goal'), 'chart draws the daily goal line');
  assert.ok([...d.querySelectorAll('.rp-chart text.ax')].every((t) => t.getAttribute('text-anchor') === 'start'), 'axis labels sit inside the viewBox');
  assert.equal(d.querySelectorAll('.rp-chart rect.bar.hit').length, 1, 'only the 25-minute day meets the default 20-minute goal');
  d.querySelector('[data-goal="15"]').click();
  assert.equal(JSON.parse(w.localStorage.getItem('hakim_family_goal_v1')).min, 15);
  assert.equal(d.querySelector('[data-goal="15"]').getAttribute('aria-pressed'), 'true');
  assert.match(d.querySelector('.rp-goal').textContent, /۱ روز از ۷ روز به هدف ۱۵ دقیقه/);
  const legend = d.querySelector('.rp-legend').textContent;
  assert.match(legend, /قرآن و هدیه‌های آسمان/); assert.match(legend, /ریاضی پنجم/);
  assert.match(d.querySelector('.rp-donut svg').getAttribute('aria-label'), /سهم هر درس/);
  assert.equal(d.querySelectorAll('.rp-tod > div').length, 4, 'time-of-day breakdown');
  const talk = [...d.querySelectorAll('.rp-talk .tk')];
  assert.equal(talk.length, 3, 'three conversation prompts');
  assert.ok(talk.every((t) => /ریاضی پنجم|قرآن و هدیه‌های آسمان/.test(t.textContent)), 'prompts come from subjects practised in this range');
  // پیام خانواده ← مرور هوشمند ← «دیده شد»
  d.getElementById('rpNoteIn').value = '  آفرین پسرم،   به تلاشت افتخار می‌کنیم!  ';
  d.getElementById('rpNoteSave').click();
  let note = JSON.parse(w.localStorage.getItem('hakim_family_note_v1'));
  assert.equal(note.text, 'آفرین پسرم، به تلاشت افتخار می‌کنیم!'); assert.equal(note.seen, false);
  assert.match(d.getElementById('rpNoteSt').textContent, /ذخیره شد/);
  assert.match(d.querySelector('.rp-note-print').textContent, /آفرین پسرم/, 'the note is printed with the report');
  const m = boot('morur.html', (mw) => mw.localStorage.setItem('hakim_family_note_v1', JSON.stringify(note)));
  assert.equal(m.d.getElementById('mrFamNote').hidden, false, 'the child sees the note on the review page');
  assert.equal(m.d.getElementById('mrFamNoteText').textContent, 'آفرین پسرم، به تلاشت افتخار می‌کنیم!');
  note = JSON.parse(m.w.localStorage.getItem('hakim_family_note_v1'));
  assert.equal(note.seen, true);
  w.localStorage.setItem('hakim_family_note_v1', JSON.stringify(note)); w.GozareshApp.render();
  assert.match(d.getElementById('rpNoteSt').textContent, /مبین پیام را دید/);
  assert.equal(boot('morur.html').d.getElementById('mrFamNote').hidden, true, 'no note → no banner');
  d.getElementById('rpNoteDel').click();
  assert.equal(w.localStorage.getItem('hakim_family_note_v1'), null);
  assert.ok(!/\bfetch\b|sendTelemetry/.test(read('js/gozaresh.js')), 'the family report never sends data');
  console.log('PASS gozaresh pro: period deltas, goal line, subject share, time of day, talk prompts, family note → morur');
}

/* ── ۴پ. گوشهٔ خانواده: کارت‌های زنده به‌جای پیوندهای متنی ── */
{
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString();
  const seed = (w) => {
    w.localStorage.setItem('hk_no_stats', '1');
    w.localStorage.setItem('hakim_local_progress_v1', JSON.stringify([
      { game_id: 'quran5-bagh', experiment_id: 'L1', completed: true, stars: 3, duration: 600, finished_at: day(0) },
      { game_id: 'math-fasl2', experiment_id: 'L2', completed: true, stars: 2, duration: 300, finished_at: day(2) }
    ]));
    w.localStorage.setItem('hakim_family_note_v1', JSON.stringify({ text: 'آفرین', seen: false }));
  };
  const { d } = boot('morur.html', seed);
  const corner = d.getElementById('famCorner');
  assert.ok(corner.classList.contains('fc-wrap'));
  assert.equal(corner.getAttribute('aria-labelledby'), 'famCornerT');
  assert.match(d.getElementById('famCornerT').textContent, /گوشهٔ خانواده/);
  const cards = [...corner.querySelectorAll('a.fc-card')];
  assert.deepEqual(cards.map((a) => a.getAttribute('href')), ['gozaresh-khanevadeh.html', 'privacy.html', 'masir-yadgiri.html'], 'morur shows report, privacy and passport cards');
  const rep = cards[0].textContent, pri = cards[1].textContent, pas = cards[2].textContent;
  assert.match(rep, /۲ روز فعال این هفته/); assert.match(rep, /۱۵ دقیقه/);
  assert.match(rep, /پیامتان دیده شد/, 'opening morur shows the family note, so the report card reports it as seen');
  assert.equal(cards[0].querySelectorAll('.fc-bars i').length, 7, '7-day mini chart');
  assert.match(pri, /آمار بازدید: خاموش/); assert.match(pri, /روی همین دستگاه/); assert.match(pri, /(بایت|کیلوبایت)/);
  assert.match(pas, /۲ از ۱۶۷ مهر/);
  for (const a of cards) {
    // named by its own visible text (title first), so the accessible name matches what is on screen (WCAG 2.5.3)
    assert.ok(!a.hasAttribute('aria-labelledby') && !a.hasAttribute('aria-label'), 'card name comes from its visible text');
    const title = a.querySelector('.fc-hd b'); assert.ok(title && title.textContent.trim() && a.textContent.includes(title.textContent.trim()), 'each card shows its title');
    assert.equal(a.querySelector('.fc-cta').getAttribute('aria-hidden'), 'true', 'the decorative call-to-action is not read twice');
  }
  assert.doesNotMatch(d.querySelector('main').innerHTML, /<p class="fam-foot">/, 'the old text-only footer links are gone');
  assert.match(read('morur.html'), /<noscript>[^]*href="privacy\.html"[^]*<\/noscript>/, 'no-JS fallback keeps the links');
  const g = boot('gozaresh-khanevadeh.html', seed);
  const gc = g.d.getElementById('famCorner');
  assert.ok(gc.classList.contains('no-print'), 'the corner is not printed with the report');
  assert.deepEqual([...gc.querySelectorAll('a.fc-card')].map((a) => a.getAttribute('href')), ['morur.html', 'masir-yadgiri.html', 'privacy.html']);
  const masir = read('masir-yadgiri.html');
  assert.match(masir, /<section class="fc-wrap" id="famCorner">/); assert.match(masir, /HakimFamily\.corner\(\$\('famCorner'\), \['morur', 'report', 'privacy'\]/);
  for (const f of ['morur.html', 'gozaresh-khanevadeh.html', 'masir-yadgiri.html']) assert.match(read(f), /<link rel="stylesheet" href="css\/hakim-family-corner\.css">/, f + ' loads the corner styles');
  assert.ok(read('sw.js').includes("'./css/hakim-family-corner.css'"), 'sw precaches the corner styles');
  assert.match(read('css/hakim-family-corner.css'), /prefers-reduced-motion/);
  console.log('PASS family corner: live report/privacy/passport/review cards replace the text links');
}

/* ── ۵. ثبت در سایت ── */
{
  const sw = read('sw.js'), sitemap = read('sitemap.xml'), index = read('index.html'), css = read('css/hakim-family.css');
  for (const f of ['morur.html', 'gozaresh-khanevadeh.html', 'css/hakim-family.css', 'js/hakim-family.js', 'js/morur.js', 'js/gozaresh.js']) assert.ok(sw.includes("'./" + f + "'"), 'sw precaches ' + f);
  for (const f of ['morur.html', 'gozaresh-khanevadeh.html']) {
    assert.ok(sitemap.includes('https://hakimistan.ir/' + f), 'sitemap lists ' + f);
    assert.ok(read('README.md').includes('`' + f + '`'), 'README documents ' + f);
    const html = read(f);
    assert.match(html, /<script src="hakim-core\.js"><\/script>\s*<script src="js\/hakim-family\.js"><\/script>/, f + ': Hakim Core loads first');
    assert.match(html, /بازگشت به لابی/, f + ': lobby link');
  }
  assert.ok(index.includes('href="morur.html"'), 'lobby links the daily review');
  assert.ok(read('masir-yadgiri.html').includes('href="gozaresh-khanevadeh.html"'), 'passport links the family report');
  assert.match(css, /@media print[\s\S]*size:A4/); assert.match(css, /prefers-reduced-motion/);
  console.log('PASS registration: sw, sitemap, README, lobby, passport, print/reduced-motion');
}

/* ── هر بازی یا درسی که در صفحهٔ یکی از مدرسه‌ها یا لابی است، باید در صفحه‌های مرکزی هم باشد:
      گذرنامه/مرور/گزارش (فهرست GAMES)، تقویم یادگیری (یک ماه) و معرفی تفصیلی ── */
{
  const fam = read('js/hakim-family.js'), masir = read('masir-yadgiri.html'), judges = read('judges.html');
  const famHrefs = new Set([...fam.matchAll(/href: '(games\/[^']+\.html)'/g)].map((m) => m[1]));
  const monthsSrc = masir.slice(masir.indexOf('const MONTHS = ['), masir.indexOf('let state = (function'));
  const calHrefs = new Set([...monthsSrc.matchAll(/href: '(games\/[^']+\.html)'/g)].map((m) => m[1]));
  const NOT_STUDENT = /teacher|lab2d-pro|decimals-check/;
  for (const school of ['math-learning.html', 'farsi.html', 'motaleat.html', 'oloom.html', 'index.html']) {
    const games = new Set([...read(school).matchAll(/href="(games\/[a-z0-9-]+\.html)"/g)].map((m) => m[1]).filter((h) => !NOT_STUDENT.test(h)));
    for (const g of games) {
      assert.ok(famHrefs.has(g), `${school} → ${g} is missing from the passport/review/report catalogue (js/hakim-family.js GAMES)`);
      if (!/online|hakim-cards|hakim-treasure|snake-ladder/.test(g)) assert.ok(calHrefs.has(g), `${school} → ${g} is missing from the learning calendar (masir-yadgiri MONTHS)`);
    }
  }
  for (const school of ['math-learning.html', 'farsi.html', 'motaleat.html', 'oloom.html']) {
    assert.ok(judges.includes(`href="${school}"`), `judges.html (detailed introduction) must link ${school}`);
    assert.ok(masir.includes(`href="${school}"`), `masir-yadgiri.html must link ${school}`);
  }
  for (let i = 1; i <= 12; i++) {
    const nn = String(i).padStart(2, '0');
    assert.ok(judges.includes(`href="games/oloom5-d${nn}.html"`), `judges.html introduces Science lesson ${nn}`);
    assert.ok(!read('videos.html').includes(`games/oloom5-d${nn}.html`), `videos.html must not list Science lesson program ${nn} (only real video files)`);
  }
  for (const n of [86, 88, 90]) {
    assert.ok(judges.includes(`href="games/riazi5-p${n}.html"`), `judges.html introduces math program p${n}`);
    assert.ok(!read('videos.html').includes(`games/riazi5-p${n}.html`), `videos.html must not list math program p${n} (only real video files)`);
  }
  assert.match(masir, /g\.cat === 'ریاضی پنجم' && !g\.film && !g\.program && g\.active/, 'math programs are not counted among the ten math-school games');
  console.log('PASS hub coverage: every school game/lesson is in the passport, calendar, review/report catalogue and judges page (programs stay out of videos.html)');
}
