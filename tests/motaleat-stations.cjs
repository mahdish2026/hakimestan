// ایستگاه‌های پایان فصل مطالعات اجتماعی: ساختار داده، آستانهٔ قبولی ۰٫۷، گواهی و اتصال کامل
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));
const sw = read('sw.js'), teacher = read('panels/teacher.html'), engine = read('games/motaleat-stations/engine.js');

assert.match(engine, /PASS = 0\.7/, 'قبولی ایستگاه باید ۰٫۷ باشد');
assert.match(engine, /score \/ quiz\.total\) >= PASS|run\.right \/ total\) >= PASS/, 'قبولی از روی نسبت پاسخ درست محاسبه می‌شود');
assert.match(engine, /HakimCert\.mount/, 'گواهی‌نامه با HakimCert ساخته می‌شود');
assert.match(engine, /hakim\.motst\.v1/, 'پیشرفت در localStorage ذخیره می‌شود');
assert.doesNotMatch(engine, /0\.75/, 'آستانهٔ ۰٫۷۵ از بازی‌های قدیمی کپی نشود');
assert.match(engine, /function scene\(kind\)/, 'صحنهٔ تصویری برای هر موقعیت');
assert.match(engine, /mix\(/, 'ترتیب گزینه‌ها تصادفی می‌شود تا پاسخ درست همیشه اول نباشد');
assert.match(engine, /st-dots/, 'نقطه‌های پیشرفت در بازی و آزمون');
assert.match(engine, /function actPict\(t\)/, 'نماد تصویری برای گزینه‌های متنی');

const dir = path.join(root, 'games/motaleat-stations');
const datas = fs.readdirSync(dir).filter((f) => /^chapter\d+\.data\.js$/.test(f));
assert.ok(datas.length >= 1, 'دست‌کم یک فصل باید ایستگاه داشته باشد');

for (const file of datas) {
  const caught = [];
  const ctx = { MOTST: { define: (d) => caught.push(d) } };
  vm.createContext(ctx);
  vm.runInContext(read('games/motaleat-stations/' + file), ctx);
  assert.equal(caught.length, 1, file + ' باید یک تعریف داشته باشد');
  const D = caught[0];
  const tag = 'فصل ' + D.chapter;
  assert.ok(D.key && D.gameId && D.chapterName && D.pages, tag + ': شناسه و عنوان کامل');
  assert.ok(D.games.length >= 4, tag + ': دست‌کم چهار بازی کوتاه');
  const engineKinds = new Set([...engine.matchAll(/kind === '([a-zA-Z]+)'/g)].map((m) => m[1]));
  engineKinds.add('book'); /* صحنهٔ پیش‌فرض کتاب */
  if (D.key === 'ch4') {
    assert.ok(D.games.length >= 9, 'فصل ۴: نه بازی برای چهار درس (۱۵ تا ۱۸)');
    assert.ok(D.quiz.length >= 45, 'فصل ۴: آزمون دست‌کم ۴۵ سؤالی');
    assert.match(D.chapterName, /۱۸/, 'فصل ۴: عنوان فصل درس ۱۸ را هم پوشش می‌دهد');
  }
  const ids = new Set();
  for (const gm of D.games) {
    assert.ok(gm.id && !ids.has(gm.id), tag + ': شناسهٔ یکتا برای هر بازی'); ids.add(gm.id);
    assert.ok(gm.title && gm.subtitle, tag + ': عنوان و توضیح بازی');
    assert.ok(gm.rounds.length >= 6, tag + '/' + gm.id + ': دست‌کم ۶ دور');
    for (const r of gm.rounds) {
      assert.ok(r.q, tag + '/' + gm.id + ': صورت دور');
      assert.ok(Array.isArray(r.options) && r.options.length >= 2, tag + '/' + gm.id + ': گزینه‌ها');
      assert.ok(Number.isInteger(r.a) && r.a >= 0 && r.a < r.options.length, tag + '/' + gm.id + ': پاسخ درست معتبر');
      assert.ok(r.why && r.why.length > 12, tag + '/' + gm.id + ': دلیل پاسخ برای یادگیری');
      if (r.art !== undefined) {
        assert.ok(typeof r.art === 'string' && r.art.trim().length >= 2, tag + '/' + gm.id + ': صحنهٔ تصویری معتبر');
        assert.ok(engineKinds.has(r.art), tag + '/' + gm.id + ': صحنهٔ «' + r.art + '» در موتور ساخته شده است');
      }
    }
  }
  assert.ok(D.quiz.length >= 20, tag + ': آزمون دست‌کم ۲۰ سؤال');
  const seen = new Set();
  for (const it of D.quiz) {
    assert.ok(it.q && !seen.has(it.q), tag + ': سؤال تکراری نباشد → ' + String(it.q).slice(0, 30)); seen.add(it.q);
    assert.ok(Array.isArray(it.options) && it.options.length >= 3, tag + ': گزینه‌های آزمون');
    assert.ok(Number.isInteger(it.a) && it.a >= 0 && it.a < it.options.length, tag + ': پاسخ درست آزمون');
    assert.ok(it.why && it.why.length > 12, tag + ': دلیل پاسخ آزمون');
  }

  const page = 'games/' + D.gameId + '.html';
  assert.ok(exists(page), page + ' ساخته شود');
  const html = read(page);
  const needed = ['motaleat-stations/station.css', 'motaleat-stations/engine.js',
    'motaleat-stations/' + file, 'js/hakim-cert.js', 'hakim-companion.js', 'hakim-visit.js',
    '../motaleat.html', "MOTST.start({ key: '" + D.key + "'"];
  for (const x of needed) assert.ok(html.includes(x), page + ' → ' + x);
  assert.ok(html.includes('hakimistan.ir/' + page), 'canonical');
  for (const f of [page, 'games/motaleat-stations/engine.js', 'games/motaleat-stations/station.css', 'games/motaleat-stations/' + file])
    assert.ok(sw.includes("'./" + f + "'"), f + ' پیش‌کش شود');
  assert.ok(read('sitemap.xml').includes('https://hakimistan.ir/' + page), 'sitemap');
  for (const x of ["'" + D.gameId + "':", '<option value="' + D.gameId + '">', "'" + page + "':"])
    assert.ok(teacher.includes(x), 'پنل معلم → ' + x);
  for (const f of ['js/hakim-family.js', 'masir-yadgiri.html', 'motaleat.html', 'judges.html', 'README.md']) {
    assert.ok(read(f).includes(page), f + ' باید به ایستگاه اشاره کند');
  }
  assert.ok(read('motaleat.html').includes('games/' + D.gameId + '.html'), 'کارت ایستگاه در قفسهٔ مطالعات');
  assert.ok(read('AGENTS.md').includes('motaleat-chapter1-end'), 'AGENTS.md وضعیت ایستگاه را ثبت کند');
}
console.log('PASS: studies chapter-end stations (4+ games per chapter, 20+ questions, 0.7 threshold, certificate, every scene art built) and all site wiring');
