// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-adad.cjs
// «عددستان» — فصل اول ریاضی پنجم: یادآوری عددنویسی و محاسبات عددی (ص ۱۲ تا ۱۷) و معرفی میلیارد (ص ۱۸ تا ۲۴).
// درسنامه اول، بعد تمرین گام‌به‌گام؛ ابزارهای تعاملی واقعاً مقدار درست می‌سازند و پاسخ‌های بانک سؤال درست‌اند.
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
  assert.ok(s.tasks.length >= 5, `${s.id}: needs at least five tasks`);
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
assert.ok(choicePos.every((n) => n >= 3), 'correct choice positions must be spread out: ' + choicePos);
assert.ok(ids.size >= 55, 'at least 55 tasks');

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
for (const f of ['style.css', 'data.js', 'kit.js', 'app.js']) {
  assert.ok(html.includes(`math-adad/${f}`), 'shell loads ' + f);
  assert.ok(read('sw.js').includes(`'./games/math-adad/${f}'`), 'sw precaches ' + f);
}
assert.ok(html.indexOf('math-adad/kit.js') < html.indexOf('math-adad/app.js'), 'kit before app');
const app = read('games/math-adad/app.js');
assert.ok(app.includes("music: 'music8.mp3'"), 'background music');
assert.ok(!/music[123]\.mp3/.test(app + html), 'music1–3 are exclusive to Fath-e Kohan');
assert.ok(app.includes('hakim.adad.v1') && app.includes('window.AdadApp'));
assert.ok(/stepsShown\+\+/.test(app), 'tasks reveal guidance one step at a time');
assert.ok(/openTask\(stageIndex, taskIndex\) \{[\s\S]{0,400}profile\.lessons\[us\.id\][\s\S]{0,200}openLesson\(stageIndex\)/.test(app), 'tasks open only after the lesson');
assert.match(read('css/hakim-worlds.css'), /body\[data-world="adad"\]\s*\{[^}]*--hw-d1/);
assert.match(read('js/hakim-worlds.js'), /adad: function \(\)/, 'adad hero scene');
assert.ok(read('math-learning.html').includes('href="games/math-adad.html"'));
assert.ok(read('js/hakim-family.js').includes("id: 'math-adad'"));
assert.ok(read('masir-yadgiri.html').includes("href: 'games/math-adad.html'"));
assert.ok(read('sitemap.xml').includes('https://hakimistan.ir/games/math-adad.html'));
assert.ok(read('README.md').includes('`math-adad.html`'));
assert.ok(exists('games/music8.mp3'));
// ردیاب بازدید سایت + گزارش پاسخ/ایستگاه به پنل معلم + شخصیت حکیم
assert.ok(html.includes('../js/hakim-visit.js'), 'site visit tracker must be loaded');
assert.ok(/action: 'logVisit'/.test(read('js/hakim-visit.js')) && /hk_no_stats/.test(read('js/hakim-visit.js')), 'visit tracker logs visits and honours opt-out');
assert.ok(read('sw.js').includes("'./js/hakim-visit.js'"), 'sw precaches the visit tracker');
assert.ok(html.indexOf('../hakim-core.js') < html.indexOf('../js/hakim-companion.js'), 'Hakim Core before the companion');
assert.ok(/HC\(\)\?\.reportAnswer\(/.test(app) && /hc\.reportStage\(/.test(app), 'answers and stage sessions reach the teacher panel');
assert.ok(/HC\(\)\?\.mount\(\{ gameId: GAME_ID/.test(app) && /HC\(\)\?\.answer\(/.test(app), 'Hakim character reacts to answers');
const teacherSrc = read('panels/teacher.html');
assert.ok(teacherSrc.includes("'math-adad':'عددستان'") && teacherSrc.includes("'games/math-adad.html':'عددستان'") && teacherSrc.includes('<option value="math-adad">'), 'teacher panel names results and visits');

console.log(JSON.stringify({ ok: true, stages: D.stages.length, tasks: ids.size, choicePos }));
