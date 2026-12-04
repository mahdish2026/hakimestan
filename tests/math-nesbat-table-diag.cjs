// نسبتستان: wrong cells in the two-row proportion tables are named, highlighted,
// and the reasoning error (additive thinking, copying the other row, guessing the
// factor from the column number, fraction→percent) is explained.
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('games/math-nesbat.html', 'utf8')
  .replace('const QSTEPS = STEPS.filter', 'window.__STEPS=STEPS;window.__check=checkCurrent;const QSTEPS = STEPS.filter');
const errors = [];
const vc = new VirtualConsole(); vc.on('jsdomError', (e) => errors.push(e.message));
const dom = new JSDOM(html, {
  url: 'https://example.test/games/math-nesbat.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} }); w.requestAnimationFrame = (c) => setTimeout(c, 0); }
});
setTimeout(() => {
  try {
    const w = dom.window, tables = w.__STEPS.filter((s) => s.type === 'table2');
    assert.ok(tables.length >= 5, 'expected the proportion tables');
    const find = (re) => { const s = tables.find((x) => re.test(x.title)); assert.ok(s, 'table missing ' + re); return s; };
    const run = (s, fill) => {
      const entered = {}, cells = [];
      s.table2.rows.forEach((R, r) => Object.keys(R.answers).forEach((k) => { const v = fill[r][k]; entered[r + ':' + k] = v; if (v !== R.answers[k]) cells.push({ r, k: +k, v }); }));
      return cells.length ? w.diagnoseNesbat(s, { wrongCells: cells.length, cells, entered }) : '';
    };
    const lemon = find(/شربت/), lab = find(/محلول/), snail = find(/حلزون/), pct = find(/درصد/), square = find(/مربع/);
    assert.equal(run(lemon, [{ 1: 4, 2: 6, 3: 8 }, { 1: 6, 2: 9, 3: 12 }]), '', 'correct table');
    let m = run(lemon, [{ 1: 4, 2: 6, 3: 8 }, { 1: 5, 2: 7, 3: 9 }]);
    assert.match(m, /جمع و تفریق کرده‌ای/); assert.match(m, /«آب، ستون ۲»/); assert.doesNotMatch(m, /آب‌لیمو، /, 'correct lemon cells must not be named');
    assert.match(run(lemon, [{ 1: 4, 2: 6, 3: 8 }, { 1: 4, 2: 6, 3: 8 }]), /تکرار کرده‌ای/);
    assert.match(run(lemon, [{ 1: 4, 2: 6, 3: 8 }, { 1: 6, 2: 9, 3: 13 }]), /^خانهٔ «آب، ستون ۴» هنوز/);
    assert.match(run(lab, [{ 1: 10, 2: 20, 3: 15 }, { 1: 8, 2: 18, 3: 13 }]), /جمع و تفریق/);
    assert.match(run(lab, [{ 1: 10, 2: 15, 3: 20 }, { 1: 6, 2: 9, 3: 12 }]), /شمارهٔ ستون/);
    assert.match(run(snail, [{}, { 0: 45, 1: 46, 3: 52 }]), /جمع و تفریق/);
    assert.match(run(pct, [{}, { 0: 2, 1: 4, 2: 4, 3: 10 }]), /^درصد، صورت یا مخرجِ کسر نیست/);
    assert.match(run(pct, [{}, { 0: 50, 1: 25, 2: 34, 3: 10 }]), /«درصد، پ».*۳\/۴.*۲۵/);
    assert.match(run(square, [{}, { 1: 5, 2: 8, 3: 13 }]), /جمع و تفریق/);
    // every single-cell slip in every table gets a message naming that cell, never undefined/NaN
    for (const s of tables) s.table2.rows.forEach((R, r) => Object.keys(R.answers).forEach((k) => {
      for (const delta of [-3, -1, 1, 2, 7]) {
        const fill = s.table2.rows.map((RR) => ({ ...RR.answers })); fill[r][k] = R.answers[k] + delta;
        const msg = run(s, fill);
        assert.ok(msg.length > 30 && !/undefined|NaN/.test(msg), `${s.title} ${r}:${k}${delta}: ${msg}`);
      }
    }));
    // in the page: wrong cells are marked red + aria-invalid, and the mark clears on edit
    const d = w.document;
    d.body.insertAdjacentHTML('beforeend', '<div id="answerBox"></div><div id="feed"></div><div id="acts"></div><p id="hakimText"></p>');
    const box = d.querySelectorAll('#answerBox'); const host = box[box.length - 1];
    host.innerHTML = '<table class="tbl ptable">' + [[1, 1, 4], [1, 2, 6], [1, 3, 8], [0, 1, 4], [0, 2, 6], [0, 3, 8]].map(([r, k, v]) => `<input data-r="${r}" data-k="${k}" value="${v}">`).join('') + '</table>';
    const real = d.querySelector('#answerBox'); if (real !== host) { real.id = 'answerBoxOld'; }
    w.__check(lemon);
    const bad = [...host.querySelectorAll('input.cell-bad')].map((i) => i.dataset.r + ':' + i.dataset.k);
    assert.deepEqual(bad.sort(), ['1:1', '1:2', '1:3'], 'exactly the wrong water cells should be red');
    assert.ok(host.querySelector('input.cell-bad').getAttribute('aria-invalid') === 'true');
    const first = host.querySelector('input.cell-bad'); first.value = '6'; first.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.ok(!first.classList.contains('cell-bad') && !first.hasAttribute('aria-invalid'), 'editing should clear the red mark');
    assert.match(fs.readFileSync('games/math-nesbat.html', 'utf8'), /\.tbl input\.cell-bad\{/, 'cell-bad style missing');
    assert.equal(errors.length, 0, errors.join(' | '));
    console.log(JSON.stringify({ tables: tables.length, ok: true }));
    process.exit(0);
  } catch (e) { console.error(e); process.exit(1); }
}, 1500);
