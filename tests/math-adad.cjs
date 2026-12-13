// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-adad.cjs
// «عددستان» — فصل اول ریاضی پنجم: یادآوری عددنویسی و محاسبات عددی (ص ۱۲ تا ۱۷) و معرفی میلیارد (ص ۱۸ تا ۲۴).
// درس کوتاه اول، بعد بازی ایستگاه (آرکید) و در آخر سه سؤال طلایی کتاب؛ ابزارها مقدار درست می‌سازند و بازی‌ها سؤال درست تولید می‌کنند.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

function load(rel, name) {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox.window;
  vm.createContext(sandbox);
  vm.runInContext(read(rel), sandbox, { filename: rel });
  assert.ok(sandbox.window[name], `${rel} must expose ${name}`);
  return sandbox.window[name];
}

// ---- 1) بانک درس و تمرین ----------------------------------------------------
const D = load('games/math-adad/data.js', 'AdadData');
assert.equal(D.stages.length, 10, 'ten stations');
assert.deepEqual([...D.parts.map((p) => p.n)], [1, 2]);
assert.equal(D.stages.filter((s) => s.part === 1).length, 5, 'five stations for lesson 1 (pp. 12–17)');
assert.equal(D.stages.filter((s) => s.part === 2).length, 5, 'five stations for lesson 2 — billion (pp. 18–24)');
const ids = new Set();
const K = load('games/math-adad/kit.js', 'AdadKit');
const LAB_TYPES = ['pv', 'shift', 'axis', 'cards', 'cut'];
let choicePos = [0, 0, 0];
for (const s of D.stages) {
  for (const f of ['id', 'icon', 'badge', 'title', 'topic', 'pages', 'demoKind']) assert.ok(s[f], `${s.id}: ${f} missing`);
  for (const f of ['story', 'formula', 'worked', 'trap']) assert.ok(String(s.lesson[f] || '').length > 40, `${s.id}: lesson.${f} too short`);
  assert.ok(/^<svg class="ak-icon" viewBox="0 0 48 48" aria-hidden="true"/.test(K.icon(s.id)), `${s.id}: needs a dedicated SVG station icon`);
  assert.ok(K.types.includes(s.demoKind), `${s.id}: lesson demo ${s.demoKind} has no interactive tool`);
  assert.equal(s.tasks.length, 3, `${s.id}: exactly three golden book questions (only the key parts of the book)`);
  for (const t of s.tasks) {
    assert.ok(!ids.has(t.id), 'duplicate task id ' + t.id);
    ids.add(t.id);
    assert.ok(['number', 'choice', 'lab'].includes(t.kind), t.id + ': kind');
    assert.ok(t.steps && t.steps.length >= 2, t.id + ': needs step-by-step guidance (≥2 steps)');
    assert.ok(t.why && t.prompt, t.id + ': why/prompt');
    if (t.kind === 'choice') {
      assert.equal(t.options.length, 3, t.id + ': three options');
      assert.ok(Number.isInteger(t.answer) && t.options[t.answer], t.id + ': answer index');
      assert.equal(D.checkAnswer(t, t.answer), true, t.id + ': checkAnswer');
      assert.equal(D.checkAnswer(t, (t.answer + 1) % 3), false, t.id + ': wrong option rejected');
      choicePos[t.answer]++;
    } else {
      assert.ok(Number.isFinite(t.answer), t.id + ': numeric answer');
      assert.equal(D.checkAnswer(t, String(t.answer)), true, t.id + ': checkAnswer');
      assert.equal(D.checkAnswer(t, K.fmt(t.answer)), true, t.id + ': Persian grouped digits accepted');
      assert.equal(D.checkAnswer(t, t.answer * 10), false, t.id + ': an extra zero must be rejected');
      for (const ce of t.commonErrors || []) assert.notEqual(ce.val, t.answer, t.id + ': common error equals the answer');
    }
    if (t.kind === 'lab') assert.ok(LAB_TYPES.includes(t.lab.type), t.id + ': lab type ' + t.lab.type);
  }
}
assert.ok(choicePos.every((n) => n >= 1), 'correct choice positions must be spread out: ' + choicePos);
assert.equal(ids.size, 30, 'thirty golden questions');
const bookSubtraction = D.stages.flatMap(s => s.tasks).find(t => t.id === 'ac-num-3');
assert.equal(bookSubtraction.answer, 8040000 - 730000, 'page 16 subtraction');
assert.ok(bookSubtraction.prompt.includes('۸٬۰۴۰٬۰۰۰'));
assert.equal(D.checkAnswer(bookSubtraction, '۷٬۳۱۰٬۰۰۰'), true);
assert.equal(D.checkAnswer(bookSubtraction, '۷۴٬۰۰۰'), false);


// ---- 2) عدد به حروف -------------------------------------------------------
assert.equal(K.words(7296543570), 'هفت میلیارد و دویست و نود و شش میلیون و پانصد و چهل و سه هزار و پانصد و هفتاد');
assert.equal(K.words(1600000000), 'یک میلیارد و ششصد میلیون');
assert.equal(K.words(78420000), 'هفتاد و هشت میلیون و چهارصد و بیست هزار');
assert.equal(K.words(2040102), 'دو میلیون و چهل هزار و صد و دو');
assert.equal(K.words(0), 'صفر');
assert.equal(K.fmt(1000000000), '۱٬۰۰۰٬۰۰۰٬۰۰۰');

// ---- 3) ابزارها در DOM مقدار درست می‌سازند ----------------------------------
{
  const dom = new JSDOM('<!doctype html><div id="x"></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.eval(read('games/math-adad/kit.js'));
  const KK = w.AdadKit;
  const box = () => { const el = w.document.createElement('div'); w.document.body.appendChild(el); return el; };
  // جدول ارزش مکانی: ۲٬۰۴۰٬۱۰۲
  let el = box();
  let api = KK.mount(el, 'pv', { cols: 7 });
  String(2040102).split('').reverse().forEach((d, i) => { for (let k = 0; k < +d; k++) el.querySelector(`.ak-step[data-up="${i}"]`).click(); });
  assert.equal(api.value(), 2040102, 'pv tool builds 2,040,102');
  assert.match(el.textContent, /دو میلیون و چهل هزار و صد و دو/, 'pv tool reads the number aloud in words');
  // ماشین ×۱۰
  el = box();
  api = KK.mount(el, 'shift', { start: 270 });
  for (let k = 0; k < 3; k++) el.querySelector('[data-x]').click();
  assert.equal(api.value(), 270000, '270 × 1000');
  el.querySelector('[data-d]').click();
  assert.equal(api.value(), 27000, '÷10 moves digits back');
  // محور: بدون نمایش عدد تا پاسخ داده شود
  el = box();
  api = KK.mount(el, 'axis', { min: 0, step: 5000, n: 10, labels: [0, 2], snap: 5000 });
  for (let k = 0; k < 7; k++) el.querySelector('[data-g]').click();
  assert.equal(api.value(), 35000);
  assert.equal(el.querySelector('.ak-pval').textContent, '', 'axis lab must not reveal the value before checking');
  api.reveal();
  assert.match(el.querySelector('.ak-pval').textContent, /۳۵٬۰۰۰/);
  // کارت‌ها: ۹۱ × ۷۴
  el = box();
  api = KK.mount(el, 'cards', { digits: [1, 4, 7, 9] });
  [3, 0, 2, 1].forEach((i) => el.querySelector(`[data-card="${i}"]`).click());
  assert.equal(api.value(), 6734);
  // قیچی تقریب ۱۰ میلیون
  el = box();
  api = KK.mount(el, 'cut', { number: 7296543570 });
  el.querySelector('[data-cut="7"]').click();
  assert.equal(api.value(), 7290000000);
  // نمایش تمام ستون‌های تغییرکرده و نمونه‌های حمل و قرض
  el = box();
  api = KK.mount(el, 'addcol', {});
  el.querySelector('[data-op="400"]').click(); // ۵۲۷ ← ۹۲۷
  assert.equal(el.querySelectorAll('.ak-pv:first-child .ak-hi').length, 1);
  el.querySelector('[data-op="400"]').click(); // ۹۲۷ ← ۱٬۳۲۷
  assert.equal(api.value(), 1327);
  assert.equal(el.querySelectorAll('.ak-pv:first-child .ak-hi').length, 2);
  assert.match(el.querySelector('.ak-note').textContent, /حمل/);
  el.querySelector('[data-next]').click();
  assert.match(el.querySelector('.ak-regroup').textContent, /۱۳ صدتایی/);
  el.querySelector('[data-example="borrow"]').click();
  el.querySelector('[data-next]').click();
  assert.match(el.querySelector('.ak-regroup').textContent, /۱۰ یکی/);
  el.querySelector('[data-next]').click();
  assert.match(el.querySelector('.ak-guided .ak-explain').textContent, /۹۹۹/);
  // همهٔ نمایش‌های درسنامه بدون خطا ساخته می‌شوند
  for (const s of D.stages) {
    const e = box();
    assert.ok(KK.mount(e, s.demoKind, {}), 'demo ' + s.demoKind);
    assert.ok(e.querySelector('button'), 'demo ' + s.demoKind + ' must be interactive');
  }
  dom.window.close();
}

// ---- 4) پوسته، موسیقی، دنیا و ثبت در سایت ------------------------------------
const html = read('games/math-adad.html');
assert.ok(Buffer.byteLength(html) < 10 * 1024, 'light shell');
assert.match(html, /<body data-world="adad">/);
for (const f of ['style.css', 'data.js', 'kit.js', 'arcade.js', 'app.js']) {
  assert.ok(html.includes(`math-adad/${f}`), 'shell loads ' + f);
  assert.ok(read('sw.js').includes(`'./games/math-adad/${f}'`), 'sw precaches ' + f);
}
assert.ok(html.indexOf('math-adad/kit.js') < html.indexOf('math-adad/arcade.js') && html.indexOf('math-adad/arcade.js') < html.indexOf('math-adad/app.js'), 'kit → arcade → app');
const app = read('games/math-adad/app.js');
assert.ok(app.includes("music: 'audio/suno/bed-play.mp3'"), 'background music');
assert.ok(!/music[123]\.mp3/.test(app + html), 'music1–3 are exclusive to Fath-e Kohan');
assert.ok(app.includes('hakim.adad.v1') && app.includes('window.AdadApp'));
assert.ok(/stepsShown\+\+/.test(app), 'tasks reveal guidance one step at a time');
assert.ok(/openTask\(stageIndex, taskIndex\) \{[\s\S]{0,400}profile\.lessons\[us\.id\][\s\S]{0,200}openLesson\(stageIndex\)/.test(app), 'tasks open only after the lesson');
assert.ok(/function openGame\(stageIndex, autoStart\) \{[\s\S]{0,400}profile\.lessons\[s\.id\][\s\S]{0,200}openLesson\(stageIndex\)/.test(app), 'the station game opens only after the lesson');
assert.ok(/'🎮 یاد گرفتم! بریم سراغ بازی ←'/.test(app) && /openGame\(si, true\)/.test(app), 'the lesson leads straight into the game');
assert.ok(/solved: gameWon\(st\) \? stageTotal\(st\)/.test(app), 'winning the station game unlocks the next station');
assert.match(read('css/hakim-worlds.css'), /body\[data-world="adad"\]\s*\{[^}]*--hw-d1/);
assert.match(read('js/hakim-worlds.js'), /adad: function \(\)/, 'adad hero scene');
assert.ok(read('math-learning.html').includes('href="games/math-adad.html"'));
assert.ok(read('js/hakim-family.js').includes("id: 'math-adad'"));
assert.ok(read('masir-yadgiri.html').includes("href: 'games/math-adad.html'"));
assert.ok(read('sitemap.xml').includes('https://hakimistan.ir/games/math-adad.html'));
assert.ok(read('README.md').includes('`math-adad.html`'));
assert.ok(exists('games/audio/suno/bed-play.mp3'));
// ردیاب بازدید سایت + گزارش پاسخ/ایستگاه به پنل معلم + شخصیت حکیم
assert.ok(html.includes('../js/hakim-visit.js'), 'site visit tracker must be loaded');
assert.ok(/action: 'logVisit'/.test(read('js/hakim-visit.js')) && /hk_no_stats/.test(read('js/hakim-visit.js')), 'visit tracker logs visits and honours opt-out');
assert.ok(read('sw.js').includes("'./js/hakim-visit.js'"), 'sw precaches the visit tracker');
assert.ok(html.indexOf('../hakim-core.js') < html.indexOf('../js/hakim-companion.js'), 'Hakim Core before the companion');
assert.ok(/HC\(\)\?\.reportAnswer\(/.test(app) && /hc\.reportStage\(/.test(app), 'answers and stage sessions reach the teacher panel');
assert.ok(/HC\(\)\?\.mount\(\{ gameId: GAME_ID/.test(app) && /HC\(\)\?\.answer\(/.test(app), 'Hakim character reacts to answers');
// ---- 5) بازی‌های ایستگاه (آرکید) -------------------------------------------
{
  const dom = new JSDOM('<!doctype html><div id="g"></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.setTimeout = (fn) => { fn(); return 0; };
  w.eval(read('games/math-adad/kit.js'));
  w.eval(read('games/math-adad/arcade.js'));
  const A = w.AdadArcade;
  assert.equal(JSON.stringify([...A.ids].sort()), JSON.stringify(D.stages.map((s) => s.id).sort()), 'every station has its own game');
  for (const id of A.ids) {
    const G = A.GAMES[id];
    assert.ok(G.title && G.rule.length > 40, id + ': game title and rule');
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
    const api = A.mount(el, stage, { sound: (k) => sounds.push(k), onFinish: (r) => (result = r), extra: () => [{ label: 'سؤال‌های طلایی', fn: () => {} }] });
    assert.ok(el.querySelector('#arStart'), stage.id + ': intro screen with a start button');
    el.querySelector('#arStart').click();
    for (let round = 0; round < 8 && !result; round++) {
      const qText = el.querySelector('#arQ').textContent;
      assert.ok(qText.length > 3, stage.id + ': question visible');
      const btns = [...el.querySelectorAll('[data-ans]')];
      // پاسخ درست را از روی شمارهٔ گزینه‌ای که بعد از کلیک سبز می‌شود پیدا نمی‌کنیم؛ از خود موتور می‌پرسیم
      const right = btns.findIndex((b) => b.dataset.ans === String(A._last?.answer));
      const pickBtn = wrongAt.includes(round) ? btns[(right + 1) % btns.length] : btns[right];
      pickBtn.click();
      if (wrongAt.includes(round)) { assert.ok(el.querySelector('#arExplain').textContent.length > 20, stage.id + ': wrong answers get an explanation'); el.querySelector('#arGo').click(); }
    }
    api.destroy();
    return { result, sounds, el };
  };
  for (const s of D.stages) {
    const win = play(s, []);
    assert.ok(win.result && win.result.won && win.result.stars === 3 && win.result.correct === 8, s.id + ': a perfect run wins with 3 stars');
    assert.ok(win.result.score >= 80, s.id + ': coins are awarded');
    assert.ok(win.el.querySelector('.ar-chest.is-open') && win.el.querySelectorAll('.ar-star.on').length === 3, s.id + ': chest opens and 3 stars light up');
    assert.ok(win.el.querySelector('[data-extra]'), s.id + ': end screen leads to the golden questions');
    assert.ok(win.sounds.includes('coin') && win.sounds.includes('fanfare'), s.id + ': game sounds');
  }
  const two = play(D.stages[1], [0, 3]);
  assert.ok(two.result.won && two.result.stars === 1, 'two mistakes still win, with one star');
  const lose = play(D.stages[2], [0, 1, 2]);
  assert.ok(lose.result && !lose.result.won && lose.result.stars === 0, 'three mistakes end the game');
  assert.ok(lose.el.querySelector('.ar-end.is-lose') && lose.sounds.includes('lose'), 'losing screen invites another try');
  dom.window.close();
}

const teacherSrc = read('panels/teacher.html');
assert.ok(teacherSrc.includes("'math-adad':'عددستان'") && teacherSrc.includes("'games/math-adad.html':'عددستان'") && teacherSrc.includes('<option value="math-adad">'), 'teacher panel names results and visits');

console.log(JSON.stringify({ ok: true, stages: D.stages.length, tasks: ids.size, choicePos }));
