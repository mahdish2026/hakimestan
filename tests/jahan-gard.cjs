// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/jahan-gard.cjs
// «جهان‌گرد کوچک» — مطالعات اجتماعی پنجم، درس ۱۲ «حرکت‌های زمین» (ص ۷۶ تا ۸۰) و درس ۱۳ «زندگی در نواحی مختلف جهان» (ص ۸۱ تا ۸۷).
// هر ایستگاه: درس کوتاه با صحنهٔ متحرک ← دو مأموریت تعاملی ← بازی آرکید. نقشه‌ها از دادهٔ آزاد Natural Earth ساخته شده‌اند.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

function load(rels, name) {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox.window;
  vm.createContext(sandbox);
  for (const rel of [].concat(rels)) vm.runInContext(read(rel), sandbox, { filename: rel });
  assert.ok(sandbox.window[name], `${rels} must expose ${name}`);
  return sandbox.window[name];
}

// ---- 1) داده‌های نقشه و درس ------------------------------------------------
const M = load('games/jahan-gard/world.js', 'JahanWorld');
for (const k of ['asia', 'europe', 'africa', 'namerica', 'samerica', 'australia', 'antarctica']) assert.ok(M.continents[k] && M.continents[k].length > 500, 'continent path ' + k);
for (const k of ['sphere', 'graticule', 'equator', 'prime', 'iran', 'equirect']) assert.ok(typeof M[k] === 'string' && M[k].startsWith('M'), 'map path ' + k);
assert.match(M.credit, /Natural Earth/, 'map data credit');

const D = load('games/jahan-gard/data.js', 'JahanData');
const IDS = ['solar', 'spin', 'orbit', 'lines', 'grid', 'ship', 'continents', 'people', 'regions'];
assert.equal(JSON.stringify(D.stages.map((s) => s.id)), JSON.stringify(IDS), 'nine stations in book order');
assert.equal(D.stages.filter((s) => s.part === 12).length, 6, 'six stations for lesson 12');
assert.equal(D.stages.filter((s) => s.part === 13).length, 3, 'three stations for lesson 13');
for (const s of D.stages) {
  for (const f of ['id', 'title', 'topic', 'badge', 'pages']) assert.ok(s[f], `${s.id}: ${f}`);
  const L = s.lesson;
  for (const f of ['story', 'missionA', 'rule', 'missionB', 'trap']) assert.ok(String(L[f] || '').length > 20, `${s.id}: lesson.${f} too short`);
  assert.ok(Array.isArray(L.points) && L.points.length >= 2 && L.points.length <= 5, `${s.id}: 2–5 key points (only the important parts)`);
}
const allText = JSON.stringify(D) + ['art.js', 'scenes12.js', 'scenes13.js'].map((f) => read('games/jahan-gard/' + f)).join('');
for (const fact of ['۲۴ ساعت', '۳۶۵ روز', 'استوا', 'گرینویچ', 'اسکیمو', 'ایگلو', 'شتر', 'مالزی']) assert.ok(allText.includes(fact), 'book fact present: ' + fact);

const A = load(['games/jahan-gard/world.js', 'games/jahan-gard/art.js'], 'JahanArt');
assert.equal(A.PLANETS.map((p) => p.name).join('،'), 'عطارد،ناهید،زمین،مریخ،مشتری،زحل،اورانوس،نپتون', 'planets in order from the sun');
assert.equal(A.PLANETS.findIndex((p) => p.earth), 2, 'Earth is the third planet');
// جدول شهر کتاب (ستون‌ها از راست: الف تا د)
const at = (k) => A.PLACES.find((p) => p.id === k || p.name === k);
assert.ok(A.PLACES.length >= 8, 'eight places of the book town grid');
assert.ok(/[الف|ب|ج|د]/.test(A.placeAddr(A.PLACES[0])), 'place address uses letters');
assert.ok(A.coordText(40, 20).includes('۴۰ درجهٔ شمالی') && A.coordText(40, 20).includes('۲۰ درجهٔ شرقی'), 'coordinates read like the book');
assert.ok(A.coordText(-20, -30).includes('جنوبی') && A.coordText(-20, -30).includes('غربی'));
for (const id of IDS) assert.ok(/^<svg/.test(A.icon(id)), id + ': dedicated SVG station icon');
void at;

// ---- 2) صحنه‌های متحرک در DOM ساخته می‌شوند ---------------------------------
{
  const dom = new JSDOM('<!doctype html><html dir="rtl"><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); // حرکت کم: حلقهٔ انیمیشن ثابت می‌ماند
  w.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 10, height: 10 });
  w.SVGElement.prototype.getScreenCTM = () => ({ inverse: () => ({}) });
  for (const f of ['world.js', 'art.js', 'scenes12.js', 'scenes13.js']) w.eval(read('games/jahan-gard/' + f));
  const S = w.JahanScenes;
  assert.equal(JSON.stringify(Object.keys(S.kinds).sort()), JSON.stringify([...IDS].sort()), 'every station has a scene');
  for (const kind of IDS) {
    for (const mode of [0, 1]) {
      const el = w.document.createElement('div');
      w.document.body.appendChild(el);
      const api = S.mount(el, kind, mode, { sound() {}, mission() {} });
      assert.ok(el.querySelector('.jg-scene'), `${kind}/${mode}: scene frame`);
      assert.ok(el.querySelector('svg'), `${kind}/${mode}: animated SVG`);
      assert.ok(el.querySelector('button, [role="button"], [tabindex="0"]'), `${kind}/${mode}: interactive`);
      assert.ok(el.querySelector('.jg-checks li'), `${kind}/${mode}: mission checklist`);
      assert.ok(el.querySelector('[aria-live]'), `${kind}/${mode}: live feedback for screen readers`);
      assert.ok(!/undefined|NaN/.test(el.innerHTML.replace(/aria-[a-z]+="[^"]*"/g, '')), `${kind}/${mode}: no broken values`);
      api?.destroy?.();
    }
  }
  // مأموریت اول منظومهٔ شمسی: زدن روی هر هشت سیاره همهٔ تیک‌ها را روشن می‌کند
  const el = w.document.createElement('div');
  w.document.body.appendChild(el);
  let finished = 0;
  w.setTimeout = (fn) => { fn(); return 0; };
  S.mount(el, 'solar', 0, { sound() {}, mission: () => finished++ });
  el.querySelectorAll('.jg-pl-node').forEach((n) => n.dispatchEvent(new w.MouseEvent('click', { bubbles: true })));
  assert.equal(el.querySelectorAll('.jg-checks li.on').length, 8, 'tapping all planets checks all eight');
  assert.match(el.querySelector('.jg-say').textContent, /نپتون/);
  assert.equal(finished, 1, 'mission completes exactly once');
  dom.window.close();
}

// ---- 3) بازی‌های ایستگاه (آرکید) -------------------------------------------
{
  const dom = new JSDOM('<!doctype html><div id="g"></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.setTimeout = (fn) => { fn(); return 0; };
  for (const f of ['world.js', 'art.js', 'arcade.js']) w.eval(read('games/jahan-gard/' + f));
  const AR = w.JahanArcade;
  assert.equal(JSON.stringify([...AR.ids].sort()), JSON.stringify([...IDS].sort()), 'every station has its own game');
  for (const id of AR.ids) {
    const G = AR.GAMES[id];
    assert.ok(G.title && G.rule.length > 30, id + ': game title and rule');
    for (let r = 0; r < 300; r++) {
      const q = G.gen(r % 8);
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
  const lose = play(D.stages[3], [0, 1, 2]);
  assert.ok(lose.result && !lose.result.won && lose.el.querySelector('.ar-end.is-lose'), 'three mistakes end the game');
  dom.window.close();
}

// ---- 4) پوسته، موسیقی، دنیا و ثبت در سایت ------------------------------------
const html = read('games/jahan-gard.html');
assert.ok(Buffer.byteLength(html) < 10 * 1024, 'light shell');
assert.match(html, /<body data-world="jahan">/);
const FILES = ['style.css', 'world.js', 'data.js', 'art.js', 'scenes12.js', 'scenes13.js', 'arcade.js', 'app.js'];
for (const f of FILES) {
  assert.ok(html.includes(`jahan-gard/${f}`), 'shell loads ' + f);
  assert.ok(read('sw.js').includes(`'./games/jahan-gard/${f}'`), 'sw precaches ' + f);
}
assert.ok(read('sw.js').includes("'./games/jahan-gard.html'"));
const order = ['world.js', 'data.js', 'art.js', 'scenes12.js', 'scenes13.js', 'arcade.js', 'app.js'].map((f) => html.indexOf('jahan-gard/' + f));
assert.ok(order.every((v, i) => i === 0 || v > order[i - 1]), 'scripts load in dependency order');
assert.match(html, /Natural Earth/, 'footer credits the map data');
const app = read('games/jahan-gard/app.js');
assert.ok(app.includes("music: 'audio/suno/bed-journey.mp3'"), 'background music');
assert.ok(!/music[123]\.mp3/.test(app + html), 'music1–3 are exclusive to Fath-e Kohan');
assert.ok(app.includes('hakim.jahan.v1') && app.includes('window.JahanApp'));
assert.ok(/function openGame\(stageIndex, autoStart\) \{[\s\S]{0,400}profile\.lessons\[s\.id\][\s\S]{0,200}openLesson\(stageIndex\)/.test(app), 'the station game opens only after the lesson');
assert.ok(/'🎮 یاد گرفتم! بریم سراغ بازی ←'/.test(app) && /openGame\(si, true\)/.test(app), 'the lesson leads straight into the game');
assert.ok(/HC\(\)\?\.mount\(\{ gameId: GAME_ID/.test(app) && /reportStage\(/.test(app), 'Hakim companion + teacher panel reports');
assert.match(read('css/hakim-worlds.css'), /body\[data-world="jahan"\]\s*\{[^}]*--hw-d1/);
assert.match(read('js/hakim-worlds.js'), /jahan: function \(\)/, 'jahan hero scene');
assert.match(read('js/hakim-play-motion.js'), /jahan: \{ name:/, 'jahan progress band');
assert.ok(read('motaleat.html').includes('href="games/jahan-gard.html"'), 'motaleat school card');
assert.ok(read('index.html').includes('href="motaleat.html"'), 'lobby links the motaleat school');
assert.ok(read('js/hakim-family.js').includes("id: 'jahan-gard'"));
assert.ok(read('masir-yadgiri.html').includes("href: 'games/jahan-gard.html'"));
assert.ok(read('sitemap.xml').includes('https://hakimistan.ir/games/jahan-gard.html'));
assert.ok(read('README.md').includes('`jahan-gard.html`'));
assert.ok(exists('games/audio/suno/bed-journey.mp3'));
assert.ok(html.includes('../js/hakim-visit.js'), 'site visit tracker');
const teacherSrc = read('panels/teacher.html');
assert.ok(teacherSrc.includes("'jahan-gard':'جهان‌گرد کوچک'") && teacherSrc.includes("'games/jahan-gard.html':'جهان‌گرد کوچک'") && teacherSrc.includes('<option value="jahan-gard">'), 'teacher panel names results and visits');
// روایت صوتی فارسی: فایل ضبط‌شده برای هر ایستگاه (speechSynthesis از فارسی پشتیبانی نمی‌کند)
const sw = read('sw.js');
for (const id of IDS) {
  assert.ok(exists(`games/jahan-gard/audio/${id}.mp3`) && fs.statSync(path.join(root, `games/jahan-gard/audio/${id}.mp3`)).size > 50000, id + ': Persian narration mp3');
  assert.ok(sw.includes(`'./games/jahan-gard/audio/${id}.mp3'`), id + ': narration precached for offline use');
}
assert.ok(!/speechSynthesis/.test(app), 'no browser TTS (it cannot speak Persian)');
assert.ok(/jahan-gard\/audio\/\$\{id\}\.mp3/.test(app) && /duckMusic/.test(app), 'narration plays the recorded file and ducks the music');

console.log(JSON.stringify({ ok: true, stages: D.stages.length, games: IDS.length }));
