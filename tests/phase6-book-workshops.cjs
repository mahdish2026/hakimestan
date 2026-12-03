// کارگاه‌های کتاب پایهٔ پنجم: قلمستان (خط تحریری)، باغ آیه‌ها (آموزش قرآن)، داستان‌سرا (نگارش)، سفر مهربانی (هدیه‌های آسمان)
// همان قراردادهای فاز ۵: Hakim Core → همراه حکیم → پوستهٔ جهان‌ها → app، گزارش snake_case، گواهی‌نامه و ثبت در همهٔ نقطه‌های سایت.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const size = (rel) => fs.statSync(path.join(root, rel)).size;
function loadData(rel, name) {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read(rel), sandbox, { filename: rel });
  assert.ok(sandbox.window[name], rel + ' must expose window.' + name);
  return sandbox.window[name];
}
const GAMES = [
  { id: 'khat5-qalam', name: 'قلمستان', world: 'qalam', global: 'QalamData', app: 'QalamApp', storage: 'hakim.qalam.v1', music: 'audio/suno/bed-journey.mp3', files: ['data.js', 'app.js'] },
  { id: 'quran5-bagh', name: 'باغ آیه‌ها', world: 'bagh', global: 'BaghData', app: 'BaghApp', storage: 'hakim.bagh.v1', music: null, files: ['data.js', 'app.js'] },
  { id: 'negaresh5-dastan', name: 'داستان‌سرا', world: 'dastan', global: 'DastanData', app: 'DastanApp', storage: 'hakim.dastan.v1', music: 'audio/suno/bed-journey.mp3', files: ['data.js', 'art.js', 'book.js', 'fx.js', 'map.js', 'arcade.js', 'app.js'] },
  { id: 'hediyeh5-mehr', name: 'سفر مهربانی', world: 'mehr', global: 'MehrData', app: 'MehrApp', storage: 'hakim.mehr.v1', music: 'audio/suno/bed-play.mp3', files: ['data.js', 'art.js', 'app.js'] },
  { id: 'mahalle-hamdeli', name: 'محلهٔ همدلی', world: 'hamdeli', global: 'HamdeliData', app: 'HamdeliApp', storage: 'hakim.hamdeli.v1', music: 'audio/suno/bed-journey.mp3', files: ['data.js', 'art.js', 'trip.js', 'app.js'] },
  { id: 'shahr-ghesseha', name: 'شهر قصه‌ها', world: 'ghesseha', global: 'GhessehaData', app: 'GhessehaApp', storage: 'hakim.ghesseha.v1', music: 'audio/suno/bed-play.mp3', files: ['data.js', 'art.js', 'trip.js', 'app.js'] }
];
const index = read('index.html'), masir = read('masir-yadgiri.html'), teacher = read('panels/teacher.html');
const judges = read('judges.html'), readme = read('README.md'), sitemap = read('sitemap.xml'), sw = read('sw.js');
const worldsCss = read('css/hakim-worlds.css');
for (const g of GAMES) {
  const html = 'games/' + g.id + '.html', appJs = 'games/' + g.id + '/app.js';
  const page = read(html);
  assert.ok(size(html) < 10 * 1024, html + ' shell must stay under 10 KB');
  assert.match(page, /<html lang="fa" dir="rtl"/, html + ' must be lang=fa dir=rtl');
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1, html + ' needs exactly one h1');
  assert.ok(page.includes('rel="canonical"') && page.includes('Content-Security-Policy'), html + ' needs canonical + CSP meta');
  assert.ok(page.includes('<main id="main"') && page.includes(`<body data-world="${g.world}">`), html + ' needs main#main and its world skin');
  assert.ok(page.includes('بازگشت به لابی'), html + ' must offer «بازگشت به لابی»');
  const at = (s) => page.indexOf(s);
  assert.ok(at('../hakim-core.js') > 0 && at('../js/hakim-companion.js') > at('../hakim-core.js') && at('../js/hakim-worlds.js') > at('../js/hakim-companion.js') && at(g.id + '/app.js') > at('../js/hakim-worlds.js'), html + ' script order');
  for (const f of g.files) { assert.ok(page.includes(g.id + '/' + f), html + ' must load ' + f); assert.ok(sw.includes(`'./games/${g.id}/${f}'`), 'sw.js must precache ' + g.id + '/' + f); }
  assert.ok(sw.includes(`'./games/${g.id}.html'`) && sw.includes(`'./games/${g.id}/style.css'`), 'sw.js must precache ' + g.id);
  assert.ok(worldsCss.includes(`body[data-world="${g.world}"]`), 'hakim-worlds.css needs the ' + g.world + ' palette');
  const app = read(appJs);
  for (const needle of [g.storage, 'window.' + g.app, g.id, 'گواهی‌نامه', ...(g.music ? [`music: '${g.music}'`] : []), 'W().journey(', 'W().certBanner(', 'w.celebrate(', 'HakimCompanion', 'HakimCert']) {
    assert.ok(app.includes(needle), appJs + ' must contain ' + needle);
  }
  assert.ok(/reportStage|reportAnswer/.test(app), appJs + ' must report through HakimCompanion');
  assert.ok(!/Hakim\s*\.\s*save(Answer|Session)\s*\(/.test(app), appJs + ' must not bypass the telemetry bridge');
  if (g.music) assert.ok(exists('games/' + g.music), 'missing music ' + g.music);
  else assert.ok(!/music:\s*'/.test(read(appJs)), g.id + ' must stay without background music');
  // موسیقی‌های music1/2/3 مخصوص بازی «فتح کهن» (kohan-diyar) است و جای دیگری استفاده نمی‌شود.
  assert.ok(!/music[123]\.mp3/.test(app), appJs + ' must not reuse Fath-e Kohan music (music1/2/3 are exclusive to kohan-diyar)');
  const css = read('games/' + g.id + '/style.css');
  assert.ok(/@media print/.test(css) && /size:\s*A4/.test(css) && /prefers-reduced-motion/.test(css), g.id + ' CSS needs A4 print + reduced motion');
  let total = size(html);
  for (const f of fs.readdirSync(path.join(root, 'games', g.id))) total += size('games/' + g.id + '/' + f);
  assert.ok(total < 700 * 1024, g.id + ' total weight must stay under 700 KB (got ' + total + ')');
  for (const f of ['app.js', 'style.css', ...g.files]) for (const m of read('games/' + g.id + '/' + f).matchAll(/data:[a-z/+]+;base64,[A-Za-z0-9+/=]+/g)) assert.ok(m[0].length < 10240, g.id + '/' + f + ' has a data URI over 10 KB');
  // ثبت در سایت
  /* بازی‌های فارسی/نگارش از صفحهٔ مدرسهٔ فارسی باز می‌شوند؛ بقیه مستقیم از لابی */
  const SCHOOL = { 'negaresh5-dastan': 'farsi.html', 'shahr-ghesseha': 'farsi.html', 'mahalle-hamdeli': 'motaleat.html' };
  const hub = SCHOOL[g.id] ? read(SCHOOL[g.id]) : index;
  assert.ok(hub.includes(`href="games/${g.id}.html"`), 'lobby/school must link ' + g.id);
  assert.ok(masir.includes(`{ id: '${g.id}'`) && masir.includes(`'${g.storage}'`), 'passport must stamp ' + g.id);
  assert.ok(teacher.includes(`'${g.id}':'${g.name}'`) && teacher.includes(`'games/${g.id}.html':'${g.name}'`), 'teacher panel must name ' + g.id);
  assert.ok(judges.includes('<td>' + g.name + '</td>'), 'judges.html must introduce ' + g.name);
  assert.ok(readme.includes('`' + g.id + '.html`'), 'README must list ' + g.id);
  assert.ok(sitemap.includes('/games/' + g.id + '.html'), 'sitemap must list ' + g.id);
}

// محتوا بر پایهٔ کتاب
const qalam = loadData('games/khat5-qalam/data.js', 'QalamData');
const qLessons = qalam.lessons || [];
assert.ok(qLessons.length >= 15, 'قلمستان must follow the khat book lessons');
assert.ok(read('games/khat5-qalam/OFL.txt').includes('SIL OPEN FONT LICENSE'), 'IranNastaliq subset must ship its OFL licence');

const bagh = loadData('games/quran5-bagh/data.js', 'BaghData');
assert.equal(bagh.lessons.length, 12, 'باغ آیه‌ها follows the 12 sessions of the Quran book');
const baghApp = read('games/quran5-bagh/app.js');
assert.ok(/اختیاری/.test(baghApp + JSON.stringify(bagh)), 'memorisation must be marked optional, as the book guidance says');
// تلاوت قاری: هر سطر روان‌خوانی و هر پیام قرآنی صدای جداگانهٔ خودش را دارد
assert.ok(bagh.recite && bagh.recite.source && Array.isArray(bagh.recite.reciters), 'باغ آیه‌ها must credit the audio source and list reciters');
assert.equal(JSON.stringify(bagh.recite.reciters.map((r) => r.id)), JSON.stringify(['afasy', 'husary', 'minshawi', 'abdulbaset']), 'four selectable reciters, Afasy first (default)');
for (const r of bagh.recite.reciters) {
  assert.ok(r.name && r.short && r.style, r.id + ' needs a credited name');
  bagh.lessons.forEach((l) => {
    const c = r.clips[l.n];
    assert.ok(c, r.id + ' lesson ' + l.n + ' needs recitation clips');
    assert.equal(c.lines.length, l.read.length, r.id + ' lesson ' + l.n + ': one clip per reading line');
    const pad = String(l.n).padStart(2, '0');
    c.lines.forEach((sec, i) => {
      const f = 'games/quran5-bagh/audio/' + r.id + '/L' + pad + '-' + i + '.mp3';
      assert.ok(exists(f), f + ' must exist');
      assert.ok(sec > 1.5 && sec < 30 && size(f) > 10000 && size(f) < 400 * 1024, f + ' must be a real, compact line recitation');
    });
    assert.equal(c.message != null, !!l.message, r.id + ' lesson ' + l.n + ': message recitation only where the lesson has a message');
    if (l.message) assert.ok(exists('games/quran5-bagh/audio/' + r.id + '/L' + pad + '-m.mp3'), r.id + ' lesson ' + l.n + ' message audio');
  });
}
// «خواندن روزانهٔ قرآن» پایان هر درس و «قرآن در تابستان» — دقیقاً همان آیه‌های کتاب (ویرایش ۱۴۰۵–۱۴۰۶)
const BOOK_DAILY = { 1: ['لقمان', 4], 2: ['اعراف', 7], 3: ['اعراف', 6], 4: ['هود', 5], 5: ['انعام', 5], 6: ['مائده', 3], 7: ['بقره', 2], 8: ['توبه', 2], 9: ['نحل', 4], 10: ['نور', 1], 11: ['یونس', 4], 12: ['فرقان', 6] };
bagh.lessons.forEach((l) => {
  const [surah, count] = BOOK_DAILY[l.n];
  assert.ok(l.daily && l.daily.surah.includes(surah), 'lesson ' + l.n + ' daily reading must be from سورهٔ ' + surah);
  assert.equal(l.daily.lines.length, count, 'lesson ' + l.n + ' daily reading must have ' + count + ' verses like the book');
  l.daily.lines.forEach((x) => assert.ok(x.ar && x.fa && x.n, 'lesson ' + l.n + ' daily verse needs Arabic, translation and verse number'));
});
assert.equal(JSON.stringify((bagh.summer || []).map((x) => [x.id, x.surah, x.lines.length])), JSON.stringify([['S1', 'بروج', 22], ['S2', 'انفطار', 19], ['S3', 'انشقاق', 25]]), 'قرآن در تابستان: full surahs Buruj, Infitar, Inshiqaq');
assert.ok(bagh.dailyCredit && /حفظ/.test(bagh.dailyCredit), 'daily translations must be credited and marked not-for-memorising');
for (const r of bagh.recite.reciters) {
  const sets = bagh.lessons.map((l) => ['L' + l.n, l.daily.lines.length, 'L' + String(l.n).padStart(2, '0') + '-d']).concat(bagh.summer.map((x) => [x.id, x.lines.length, x.id + '-']));
  for (const [key, count, prefix] of sets) {
    const d = r.daily && r.daily[key];
    assert.ok(Array.isArray(d) && d.length === count, r.id + ' ' + key + ': one clip duration per verse');
    d.forEach((sec, i) => {
      const f = 'games/quran5-bagh/audio/' + r.id + '/' + prefix + i + '.mp3';
      assert.ok(exists(f), f + ' must exist');
      assert.ok(sec > 1 && sec < 90 && size(f) > 8000 && size(f) < 1100 * 1024, f + ' must be a real verse recitation');
    });
  }
}
assert.ok(/d\[0-9\]/.test(sw) && /S\[1-3\]/.test(sw), 'sw.js must also cache daily-reading and summer clips');
assert.ok(/function renderDaily/.test(baghApp) && /function renderSummer/.test(baghApp), 'the game needs daily-reading and summer screens');
assert.ok(/role="radiogroup"/.test(baghApp) && /profile\.reciter = id/.test(baghApp), 'the student can choose and keep a reciter');
assert.ok(/data-say/.test(baghApp) && /rdFollow/.test(baghApp) && /rdAll/.test(baghApp), 'reading lines need listen buttons, play-all and follow-the-reciter mode');
assert.ok(/duckMusic/.test(baghApp) && /function duckMusic/.test(read('js/hakim-companion.js')), 'recitation must quiet the background music through Hakim companion');
// باغ: جمله‌های «حروف ناخوانا» و تمرین‌های قاعده یا از آیه‌های خود درس‌اند یا عیناً از «جلسهٔ چهارم» کتاب (با شمارهٔ صفحه)؛ نشانی ساختگی نداریم.
{
  const MARKS = /[\u064B-\u065F\u0670\u06D6-\u06ED{}\[\]\s۝]/g;
  const norm = (t) => String(t).replace(MARKS, '');
  const bookPages = { 1: ['۲', '۷'], 2: ['۱۳'], 3: ['۱۹'], 4: ['۲۷'], 5: ['۳۳'], 6: ['۳۹'], 7: ['۴۷'], 8: ['۵۳'], 9: ['۵۹'], 10: ['۶۵'], 11: ['۷۳'], 12: ['۷۹'] };
  for (const l of bagh.lessons) {
    const own = norm(l.read.map((r) => r.ar).join(' ') + ' ' + (l.daily ? l.daily.lines.map((x) => x.ar).join(' ') : '') + ' ' + (l.message ? l.message.ar : ''));
    for (const it of [...(l.items || []), ...(l.quiz || [])]) {
      const text = it.u || it.ar && it.w && it.ar + ' ' + it.w || '';
      assert.ok(it.ref, 'lesson ' + l.n + ' practice item needs its surah/ayah reference: ' + JSON.stringify(it));
      if (it.p) assert.ok(bookPages[l.n].includes(it.p), 'lesson ' + l.n + ' item cites a page outside its own fourth session: ' + it.p);
      else if (text) assert.ok(own.includes(norm(text)), 'lesson ' + l.n + ' item without a book page must come from the lesson text: ' + text);
    }
    for (const it of l.items) { assert.ok(/[{[]/.test(it.u), 'unread item must mark at least one unread letter: ' + it.u); }
  }
  assert.ok(!JSON.stringify(bagh.lessons).includes('انعام ۵۴'), 'the misattributed «الذین آمنوا بآیاتنا — انعام ۵۴» line is gone');
  assert.ok(exists('games/quran5-bagh/tazhib.js') && /quran5-bagh\/tazhib\.js/.test(read('games/quran5-bagh.html')) && /quran5-bagh\/tazhib\.js/.test(sw), 'the illuminated Quran certificate art is loaded and cached offline');
  assert.ok(/theme: body \? 'tazhib'/.test(baghApp), 'bagh certificate uses its own tazhib theme');
  assert.ok(/class=\"bg-lt\"/.test(baghApp) && /bg-tilebox/.test(read('games/quran5-bagh/style.css')), 'unread letters are picked in big separate tiles');
}
assert.ok(/quran5-bagh\\\/audio/.test(sw), 'sw.js must cache bagh recitation clips with Range support');

const dastan = loadData('games/negaresh5-dastan/data.js', 'DastanData');
assert.equal(dastan.lessons.length, 17, 'داستان‌سرا follows the 17 lessons of the negaresh book');
const dastanBook = (() => { const sb = { window: {} }; vm.runInNewContext(read('games/negaresh5-dastan/book.js'), sb); return sb.window.DastanBook; })();
const bookKinds = new Set(dastanBook.kinds());
const toc = [8, 12, 18, 23, 27, 34, 38, 40, 48, 53, 57, 62, 68, 73, 77, 84, 89];
let dsLastPage = 0;
dastan.lessons.forEach((l, i) => {
  assert.equal(l.n, i + 1, 'lessons must be in book order');
  assert.equal(l.page, toc[i], 'lesson ' + l.n + ' starts on its book page');
  assert.ok(l.title && l.chapter, 'lesson ' + l.n + ' needs title and chapter');
  assert.ok(!l.warm, 'lesson ' + l.n + ': the old self-made warm-up is replaced by the book exercises');
  assert.ok(l.write && dastan.genres[l.write.genre], 'lesson ' + l.n + ' needs a writing genre');
  assert.ok(Array.isArray(l.write.tips) && l.write.tips.length >= 2, 'lesson ' + l.n + ' needs the book «توجّه» checklist');
  assert.ok(Array.isArray(l.write.topics) && l.write.topics.length >= 1, 'lesson ' + l.n + ' needs book topics');
  if (l.n !== 7 && l.n !== 12) assert.ok(Array.isArray(l.book) && l.book.length >= 1, 'lesson ' + l.n + ' needs its املا/درک متن exercises');
  for (const ex of [...(l.book || []), ...(l.art ? l.art.ex : [])]) {
    assert.ok(bookKinds.has(ex.type) || ex.type === 'comic', 'lesson ' + l.n + ': unknown exercise type ' + ex.type);
    assert.ok(ex.title && ex.ask, 'lesson ' + l.n + ' exercise needs a title and the book instruction');
  }
  for (const ex of l.book || []) {
    assert.ok(['imla', 'read', 'kb'].includes(ex.sec), 'lesson ' + l.n + ' exercise section ' + ex.sec);
    assert.ok(ex.p >= l.page && ex.p < (toc[i + 1] || 97), 'lesson ' + l.n + ' exercise page ' + ex.p + ' must be inside the lesson');
    assert.ok(ex.p >= dsLastPage, 'exercises follow book page order (lesson ' + l.n + ', page ' + ex.p + ')'); dsLastPage = ex.p;
  }
});
assert.equal(dastan.lessons.filter((l) => l.art).map((l) => l.n).join(), '2,5,8,12,15,17', 'every chapter ends with its «هنر و سرگرمی» page');
assert.ok(dastan.lessons[4].art.ex.some((e) => e.type === 'comic'), 'lesson 5 «هنر و سرگرمی» keeps the comic maker');
assert.ok(dastan.lessons[1].art.ex.some((e) => e.type === 'oddone') && dastan.lessons[14].art.ex.some((e) => e.type === 'crossword'), 'p16 word flowers and p82 crossword are playable');
assert.ok(JSON.stringify(dastan.lessons[16].art.ex).includes('به قدر یک نفس پرواز'), 'p94 calligraphy model is copied from the book');
assert.ok(/negaresh5-dastan\/book\.js/.test(read('games/negaresh5-dastan.html')) && /negaresh5-dastan\/book\.js/.test(sw), 'book exercises engine is loaded and cached offline');
const art = read('games/negaresh5-dastan/art.js');
for (const s of Object.keys(dastan.scenes)) assert.ok(art.includes(s), 'art.js must draw scene ' + s);
for (const c of dastan.cast) assert.ok(c.id && c.name && c.shirt && c.hair, 'cast member needs id, name, shirt and hair');

// سفر مهربانی: ۱۷ ایستگاه به ترتیب درس‌های هدیه‌های آسمان
const mehr = loadData('games/hediyeh5-mehr/data.js', 'MehrData');
assert.equal(mehr.stops.length, 17, 'سفر مهربانی follows the 17 lessons of the hediyeh book');
const mehrArt = read('games/hediyeh5-mehr/art.js'), mehrApp = read('games/hediyeh5-mehr/app.js');
const workTypes = new Set();
let lastPage = 0;
mehr.stops.forEach((s, i) => {
  assert.equal(s.n, i + 1, 'stops must be in book order');
  assert.ok(s.page > lastPage, 'stop ' + s.n + ' page must follow the book'); lastPage = s.page;
  assert.ok(mehr.areas[s.area], 'stop ' + s.n + ' needs a book area');
  assert.ok(s.title && s.souvenir && s.souvenir.name && s.see, 'stop ' + s.n + ' needs title, souvenir and «ببین و بگو»');
  assert.ok(Array.isArray(s.story) && s.story.length >= 3, 'stop ' + s.n + ' needs a picture story');
  for (const p of s.story) {
    assert.ok(mehrArt.includes(p.scene + ':') || mehrArt.includes(p.scene + ': ('), 'art.js must draw scene ' + p.scene);
    // چند وسیله با هم («minbar+pilgrims»): هر کدام باید کشیده شود
    for (const k of String(p.prop).split('+')) assert.ok(mehrArt.includes(k + ':') || mehrArt.includes(k + ': ('), 'art.js must draw prop ' + k);
    for (const c of p.cast) assert.ok(mehr.cast.some((m) => m.id === c), 'unknown cast ' + c);
  }
  assert.ok(s.dilemma && s.dilemma.options.filter((o) => o.best).length === 1, 'stop ' + s.n + ' needs one kind choice');
  assert.ok(s.work.length >= 1, 'stop ' + s.n + ' needs hands-on work');
  s.work.forEach((w) => workTypes.add(w.type));
  if (s.tadabbor) assert.ok(s.tadabbor.fa && s.tadabbor.ref && s.tadabbor.opts.length >= 3, 'stop ' + s.n + ' tadabbor needs text, ref and options');
  assert.ok(s.think && s.think.q && s.family && s.family.text, 'stop ' + s.n + ' needs think + family');
});
for (const t of ['match', 'sort', 'quiz', 'grow', 'name', 'find', 'order', 'letter', 'card', 'cloud', 'calc', 'plan']) {
  assert.ok(workTypes.has(t), 'work type ' + t + ' unused');
  assert.ok(mehrApp.includes(t + ': w'), 'app.js must implement work type ' + t);
}
assert.ok(/shuffle\(t\.opts\)/.test(mehrApp) && /shuffle\(it\.opts\)/.test(mehrApp), 'first option is the answer in data, so options must be shuffled');
assert.ok(/حفظ کردن/.test(mehrApp), 'tadabbor must say understanding, not memorising, is the goal (book guidance)');
assert.ok(!/<circle[^>]*class="mh-sway"|transform="[^"]+" class="mh-/.test(mehrArt), 'CSS animations must not override SVG transforms in art.js');
console.log('phase6 book workshops: OK');
