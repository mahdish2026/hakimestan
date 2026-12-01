// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/safar-ziarati.cjs
// «سفر زیارتی» — مطالعات اجتماعی پنجم، درس ۱۴ «سفر حج» (ص ۹۲ تا ۹۶)، درس ۱۵ «مدینه، شهر پیامبر» (ص ۹۷ تا ۹۹)،
// درس ۱۶ «سفر به کربلا (۱)» (ص ۱۰۰ تا ۱۰۲) و درس ۱۷ «سفر به کربلا (۲)» (ص ۱۰۳ تا ۱۰۷).
// هر ایستگاه: درس کوتاه ← دو مأموریت صحنه‌ای ← بازی آرکید. نقشه‌ها از دادهٔ آزاد Natural Earth ساخته شده‌اند.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const G = 'games/safar-ziarati/';

function load(rels, name) {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox.window;
  vm.createContext(sandbox);
  for (const rel of [].concat(rels)) vm.runInContext(read(rel), sandbox, { filename: rel });
  assert.ok(sandbox.window[name], `${rels} must expose ${name}`);
  return sandbox.window[name];
}

// ---- 1) نقشه، داده و درس‌ها مطابق کتاب ---------------------------------------
const M = load(G + 'map.js', 'SafarMap');
assert.match(M.credit, /Natural Earth/, 'map data credit');
for (const f of ['arabia', 'iraq']) {
  assert.ok(M[f].W > 400 && M[f].H > 400 && M[f].proj && Number.isFinite(M[f].proj.k), f + ': frame + projection');
  for (const k of ['saudi', 'iraq', 'iran', 'kuwait', 'jordan', 'syria', 'turkey']) assert.ok(String(M[f].land[k] || '').startsWith('M'), `${f}: country path ${k}`);
}

const D = load(G + 'data.js', 'SafarData');
const IDS = ['hajj', 'qibla', 'mecca', 'hijrat', 'madineh', 'iraq', 'iraqlife', 'najaf', 'karbala'];
assert.equal(JSON.stringify(D.stages.map((s) => s.id)), JSON.stringify(IDS), 'nine stations in book order');
assert.equal(JSON.stringify(D.stages.map((s) => s.part)), JSON.stringify([14, 14, 14, 15, 15, 16, 16, 17, 17]), 'stations follow lessons 14–17');
for (const s of D.stages) {
  for (const f of ['id', 'title', 'topic', 'badge', 'pages']) assert.ok(s[f], `${s.id}: ${f}`);
  const L = s.lesson;
  for (const f of ['story', 'missionA', 'rule', 'missionB', 'trap']) assert.ok(String(L[f] || '').length > 20, `${s.id}: lesson.${f} too short`);
  assert.ok(Array.isArray(L.points) && L.points.length >= 2 && L.points.length <= 5, `${s.id}: 2–5 key points (only the important parts)`);
}
// رویدادهای خط زمان با سال هجری کتاب
const yr = Object.fromEntries(D.timeline.map((e) => [e.id, e.year]));
assert.equal(JSON.stringify(yr), JSON.stringify({ hijrat: 0, fath: 8, rehlat: 11, ali: 35, shahadat: 40, ashura: 61 }), 'hijri timeline years');
assert.equal(D.caliphs.map((c) => c.id).join(','), 'abubakr,omar,osman,ali', 'four caliphs in order');
assert.equal(D.siffin.length, 11, 'Siffin chain like worksheet 16');
assert.equal(JSON.stringify(D.siffin.map((x) => x.n)), JSON.stringify([...Array(11)].map((_, i) => i + 1)));

const bank = JSON.stringify(D) + ['art.js', 'scenes.js', 'scenes2.js', 'arcade.js'].map((f) => read(G + f)).join('');
for (const fact of ['جده', 'مسجدالحرام', 'شبه‌جزیره', 'طواف', 'جنوب غربی', 'قبله‌نما', 'حرا', 'بعثت', 'حبشه', 'شعب ابی‌طالب',
  'یثرب', 'مدینة‌النبی', 'بدر', 'خندق', 'ابوسفیان', '۶۳', 'دجله', 'فرات', 'اروندرود', 'کارون', 'بغداد', 'کاظمین', 'سامرا',
  'سومر', 'آشور', 'خرما', 'نفت', 'المطبّک', 'غدیر', 'صفین', 'عمروعاص', 'ابوموسی', 'خوارج', 'نهروان', 'کوفه',
  'بین‌الحرمین', 'یزید', 'عاشورا', 'اربعین', 'موکب']) {
  assert.ok(bank.includes(fact), 'book fact present: ' + fact);
}
// ادعاهای نادرست (خلاف کتاب) نباید جایی بیایند
for (const bad of [/پایتخت عراق (کربلا|نجف)/, /قبله.{0,12}(جنوب شرقی|شمال غربی) (است|ایران)/, /عاشورا.{0,20}سال ۴۰/, /فتح مکه.{0,20}خونین/]) {
  assert.ok(!bad.test(JSON.stringify(D)), 'no wrong claim: ' + bad);
}

const A = load([G + 'map.js', G + 'art.js'], 'SafarArt');
assert.equal(A.DIRS.find((d) => d.name === 'جنوب غربی').deg, 225, 'qibla direction is south-west (225°)');
for (const id of IDS) assert.ok(/^<svg/.test(A.icon(id)), id + ': dedicated SVG station icon');
const holy = Object.keys(A.CITIES).filter((k) => A.CITIES[k].holy).sort().join(',');
assert.equal(holy, ['karbala', 'kazimayn', 'mecca', 'medina', 'najaf', 'samarra'].sort().join(','), 'holy cities of the book');
assert.ok(!A.CITIES.baghdad.holy, 'Baghdad is the capital, not a holy-city dot');
// شهرها درون قاب نقشهٔ خودشان می‌افتند (بازرسی تصویرسازی)
const inside = (f, k) => { const [x, y] = A.P(f, A.CITIES[k].lat, A.CITIES[k].lon); return x > 0 && y > 0 && x < M[f].W && y < M[f].H; };
for (const k of ['mecca', 'medina', 'jeddah', 'tehran', 'tabriz', 'mashhad', 'bandarabbas']) assert.ok(inside('arabia', k), k + ' inside arabia frame');
for (const k of ['baghdad', 'karbala', 'najaf', 'samarra', 'kazimayn', 'basra', 'mosul']) assert.ok(inside('iraq', k), k + ' inside iraq frame');
const [mx, my] = A.P('arabia', A.CITIES.mecca.lat, A.CITIES.mecca.lon);
for (const k of ['tabriz', 'tehran', 'mashhad', 'bandarabbas']) {
  const [x, y] = A.P('arabia', A.CITIES[k].lat, A.CITIES[k].lon);
  assert.ok(mx < x && my > y, k + ': Mecca lies to the south-west on the map');
}

// ---- 2) صحنه‌های متحرک ساخته می‌شوند و قابل حل‌اند ---------------------------
{
  const dom = new JSDOM('<!doctype html><html dir="rtl"><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); // حرکت کم
  for (const f of ['map.js', 'data.js', 'art.js', 'scenes.js', 'scenes2.js']) w.eval(read(G + f));
  const S = w.SafarScenes;
  assert.equal(JSON.stringify(Object.keys(S.kinds).sort()), JSON.stringify([...IDS].sort()), 'every station has a scene');
  for (const kind of IDS) {
    for (const mode of [0, 1]) {
      const el = w.document.createElement('div');
      w.document.body.appendChild(el);
      const api = S.mount(el, kind, mode, { sound() {}, mission() {} });
      assert.ok(el.querySelector('.jg-scene'), `${kind}/${mode}: scene frame`);
      assert.ok(el.querySelector('svg'), `${kind}/${mode}: SVG art`);
      assert.ok(el.querySelector('button, [role="button"], [tabindex="0"]'), `${kind}/${mode}: interactive`);
      assert.ok(el.querySelector('.jg-checks li'), `${kind}/${mode}: mission checklist`);
      assert.ok(el.querySelector('[aria-live]'), `${kind}/${mode}: live feedback for screen readers`);
      assert.ok(!/undefined|NaN/.test(el.innerHTML.replace(/aria-[a-z]+="[^"]*"/g, '')), `${kind}/${mode}: no broken values`);
      api?.destroy?.();
      el.remove();
    }
  }
  w.setTimeout = (fn) => { fn(); return 0; };
  const click = (n) => n.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  // قبله‌یاب: در هر سه شهر فقط «جنوب غربی» پذیرفته می‌شود
  {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let finished = 0;
    S.mount(el, 'qibla', 0, { sound() {}, mission: () => finished++ });
    click(el.querySelector('#szQOk'));
    assert.equal(el.querySelectorAll('.jg-checks li.on').length, 0, 'the starting needle is not the qibla');
    for (const b of el.querySelectorAll('[data-city-pick]')) {
      click(b);
      for (let k = 0; k < 8; k++) {
        const before = el.querySelectorAll('.jg-checks li.on').length;
        click(el.querySelector('#szQOk'));
        if (el.querySelectorAll('.jg-checks li.on').length > before) { assert.match(el.querySelector('#szQnRead').textContent, /جنوب غربی/); break; }
        click(el.querySelector('#szRotR'));
      }
    }
    assert.equal(el.querySelectorAll('.jg-checks li.on').length, 3, 'qibla found in Tabriz, Mashhad and Bandar Abbas');
    assert.equal(finished, 1, 'mission completes exactly once');
    el.remove();
  }
  // کارت‌پستال‌های عراق: هر کارت فقط در سبد درست می‌نشیند
  {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let finished = 0, wrong = 0;
    S.mount(el, 'iraqlife', 0, { sound: (k) => { if (k === 'err') wrong++; }, mission: () => finished++ });
    let guard = 0;
    while (el.querySelector('.sz-chip:not(.is-gone)') && guard++ < 60) {
      const chip = el.querySelector('.sz-chip:not(.is-gone)');
      for (const bin of el.querySelectorAll('[data-drop]')) {
        if (chip.getAttribute('aria-pressed') !== 'true') click(chip);
        click(bin);
        if (chip.classList.contains('is-gone') || !chip.isConnected) break;
      }
    }
    assert.ok(wrong > 0, 'wrong bins are refused with feedback');
    assert.equal(el.querySelectorAll('.jg-checks li.on').length, el.querySelectorAll('.jg-checks li').length, 'all postcards sorted');
    assert.equal(finished, 1, 'sorting mission completes once');
  }
  dom.window.close();
}

// ---- 3) بازی‌های ایستگاه (آرکید) -------------------------------------------
{
  const dom = new JSDOM('<!doctype html><div id="g"></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.setTimeout = (fn) => { fn(); return 0; };
  for (const f of ['map.js', 'data.js', 'art.js', 'arcade.js']) w.eval(read(G + f));
  const AR = w.SafarArcade;
  assert.equal(JSON.stringify([...AR.ids].sort()), JSON.stringify([...IDS].sort()), 'every station has its own game');
  for (const id of AR.ids) {
    const GM = AR.GAMES[id];
    assert.ok(GM.title && GM.rule.length > 30, id + ': game title and rule');
    for (let r = 0; r < 300; r++) {
      const q = GM.gen(r % 8);
      assert.ok(q.prompt && q.explain && Array.isArray(q.options) && q.options.length >= 2, id + ': question shape');
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, id + ': answer index');
      assert.equal(new Set(q.options).size, q.options.length, id + ': options are distinct ' + q.options.join(' / '));
      assert.ok(!/NaN|undefined|Infinity/.test(q.prompt + q.explain + q.options.join('') + (q.visual || '')), id + ': no broken values');
    }
  }
  const play = (stage, wrongAt) => {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let result = null;
    const sounds = [];
    const api = AR.mount(el, stage, { sound: (k) => sounds.push(k), onFinish: (r) => (result = r), extra: () => [{ label: 'نقشه', fn: () => {} }] });
    el.querySelector('#arStart').click();
    for (let round = 0; round < 8 && !result; round++) {
      assert.ok(el.querySelector('#arQ').textContent.length > 3, stage.id + ': question visible');
      const btns = [...el.querySelectorAll('[data-ans]')];
      const right = btns.findIndex((b) => b.dataset.ans === String(AR._last?.answer));
      (wrongAt.includes(round) ? btns[(right + 1) % btns.length] : btns[right]).click();
      if (wrongAt.includes(round)) { assert.ok(el.querySelector('#arExplain').textContent.length > 15, stage.id + ': wrong answers get an explanation'); el.querySelector('#arGo').click(); }
    }
    api.destroy();
    return { result, sounds, el };
  };
  for (const s of D.stages) {
    const win = play(s, []);
    assert.ok(win.result && win.result.won && win.result.stars === 3 && win.result.correct === 8, s.id + ': a perfect run wins with 3 stars');
    assert.ok(win.el.querySelector('.ar-chest.is-open') && win.el.querySelectorAll('.ar-star.on').length === 3, s.id + ': chest opens, 3 stars');
    assert.ok(win.sounds.includes('coin') && win.sounds.includes('fanfare'), s.id + ': game sounds');
  }
  const lose = play(D.stages[4], [0, 1, 2]);
  assert.ok(lose.result && !lose.result.won && lose.el.querySelector('.ar-end.is-lose'), 'three mistakes end the game');
  dom.window.close();
}

// ---- 4) پوسته، موسیقی، دنیا و ثبت در سایت ------------------------------------
const html = read('games/safar-ziarati.html');
assert.ok(Buffer.byteLength(html) < 10 * 1024, 'light shell');
assert.match(html, /<body data-world="safar">/);
const FILES = ['style.css', 'map.js', 'data.js', 'art.js', 'scenes.js', 'scenes2.js', 'arcade.js', 'app.js'];
const sw = read('sw.js');
for (const f of FILES) {
  assert.ok(html.includes(`safar-ziarati/${f}`), 'shell loads ' + f);
  assert.ok(sw.includes(`'./games/safar-ziarati/${f}'`), 'sw precaches ' + f);
}
assert.ok(sw.includes("'./games/safar-ziarati.html'"));
const order = FILES.slice(1).map((f) => html.indexOf('safar-ziarati/' + f));
assert.ok(order.every((v, i) => i === 0 || v > order[i - 1]), 'scripts load in dependency order');
assert.match(html, /Natural Earth/, 'footer credits the map data');
const doc = new JSDOM(html).window.document;
assert.equal(doc.documentElement.getAttribute('lang'), 'fa');
assert.equal(doc.documentElement.getAttribute('dir'), 'rtl');
assert.equal(doc.querySelectorAll('h1').length, 1, 'exactly one h1');
assert.ok(doc.querySelector('main#main') && doc.querySelector('link[rel="canonical"]') && doc.querySelector('meta[http-equiv="Content-Security-Policy"]'));
const css = read(G + 'style.css');
assert.match(css, /@media print/); assert.match(css, /size:\s*A4/); assert.match(css, /prefers-reduced-motion/);
const app = read(G + 'app.js');
assert.ok(app.includes("music: 'music9.mp3'"), 'background music');
assert.ok(!/music[123]\.mp3/.test(app + html), 'music1–3 are exclusive to Fath-e Kohan');
assert.ok(app.includes('hakim.safar.v1') && app.includes('window.SafarApp') && app.includes("'safar-ziarati'"));
assert.match(app, /گواهی‌نامه/, 'certificate (with ZWNJ)');
assert.ok(/function openGame\(stageIndex, autoStart\) \{[\s\S]{0,400}profile\.lessons\[s\.id\][\s\S]{0,200}openLesson\(stageIndex\)/.test(app), 'the station game opens only after the lesson');
assert.ok(/'🎮 یاد گرفتم! بریم سراغ بازی ←'/.test(app) && /openGame\(si, true\)/.test(app), 'the lesson leads straight into the game');
assert.ok(/HC\(\)\?\.mount\(\{ gameId: GAME_ID/.test(app) && /reportStage\(/.test(app), 'Hakim companion + teacher panel reports');
assert.ok(/HakimPlay\.track\(\{ theme: 'safar' \}\)/.test(app), 'own progress band');
assert.match(read('css/hakim-worlds.css'), /body\[data-world="safar"\]\s*\{[^}]*--hw-d1/);
assert.match(read('js/hakim-worlds.js'), /safar: function \(\)/, 'safar hero scene');
assert.match(read('js/hakim-play-motion.js'), /safar: \{ name:/, 'safar progress band');
assert.ok(read('index.html').includes('href="games/safar-ziarati.html"'), 'lobby card');
assert.ok(read('js/hakim-family.js').includes("id: 'safar-ziarati'"));
assert.ok(read('masir-yadgiri.html').includes("href: 'games/safar-ziarati.html'"));
assert.ok(read('sitemap.xml').includes('https://hakimistan.ir/games/safar-ziarati.html'));
assert.ok(read('README.md').includes('`safar-ziarati.html`'));
assert.ok(read('judges.html').includes('<td>سفر زیارتی</td>'));
assert.ok(exists('games/music9.mp3'));
assert.ok(html.includes('../js/hakim-visit.js'), 'site visit tracker');
const teacherSrc = read('panels/teacher.html');
assert.ok(teacherSrc.includes("'safar-ziarati':'سفر زیارتی'") && teacherSrc.includes("'games/safar-ziarati.html':'سفر زیارتی'") && teacherSrc.includes('<option value="safar-ziarati">'), 'teacher panel names results and visits');
// روایت صوتی فارسی: فایل ضبط‌شده برای هر ایستگاه
for (const id of IDS) {
  assert.ok(exists(`${G}audio/${id}.mp3`) && fs.statSync(path.join(root, `${G}audio/${id}.mp3`)).size > 50000, id + ': Persian narration mp3');
  assert.ok(sw.includes(`'./games/safar-ziarati/audio/${id}.mp3'`), id + ': narration precached for offline use');
}
assert.ok(!/speechSynthesis/.test(app), 'no browser TTS (it cannot speak Persian)');
assert.ok(/safar-ziarati\/audio\/\$\{id\}\.mp3/.test(app) && /duckMusic/.test(app), 'narration plays the recorded file and ducks the music');

console.log(JSON.stringify({ ok: true, stages: D.stages.length, games: IDS.length }));
