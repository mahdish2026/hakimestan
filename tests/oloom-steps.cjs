'use strict';
// «پله‌پله تا پاسخ» — guards for every public games/oloom5/dNN/steps.js file.
// The public file may hold only the address and text of each book question;
// hints and answers live only in the teacher's private sheet (served one step at a time).
// The single exception is the open sample lesson 1 (OPEN): each item also carries x:[hint1, hint2, short, full],
// the lesson has no D.secure, and its source is tools/oloom5/open/d01-steps.json.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const PAGES = { '01': [1, 6], '02': [7, 16], '03': [17, 24], '04': [25, 34], '05': [35, 44], '06': [45, 52], '07': [53, 62], '08': [63, 68], '09': [69, 78], '10': [79, 88], '11': [89, 98], '12': [99, 104] };
const KINDS = new Set(['hakim', 'matn', 'kav', 'goft', 'fekr', 'faal', 'jam', 'azm', 'kar', 'moq', 'shegeft']);
const KEYS = ['id', 'p', 'k', 'sec', 'n', 'q', 'ref'];
const OPEN = new Set(['01']);
const faNum = (s) => String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const objOf = (src) => { const a = src.indexOf('{'), b = src.lastIndexOf('}'); return Function('return (' + src.slice(a, b + 1) + ')')(); };

const sw = read('sw.js');
const lessons = fs.readdirSync(path.join(ROOT, 'games/oloom5')).filter((d) => /^d\d\d$/.test(d) && fs.existsSync(path.join(ROOT, 'games/oloom5', d, 'steps.js')));
assert.ok(lessons.length >= 4, 'at least lessons 5–8 have «پله‌پله تا پاسخ»');
for (const want of ['d01', 'd02', 'd03', 'd04', 'd05', 'd06', 'd07', 'd08', 'd09', 'd10', 'd11', 'd12']) assert.ok(lessons.includes(want), want + ' must keep its steps.js');

const allIds = new Set();
let total = 0;
for (const d of lessons) {
  const nn = d.slice(1);
  const src = read(`games/oloom5/${d}/steps.js`);
  let items = null;
  Function('OLOOM', src)({ steps: (x) => { items = x; } });
  assert.ok(Array.isArray(items) && items.length >= 10, `${d}: steps.js must call OLOOM.steps with the list of questions`);

  // No answers or praise in the public file, and the right name.
  assert.ok(!/گام‌به‌گام|گام به گام|حل‌المسائل|آفرین(?!ش)|درست گفتی/.test(src), `${d}: forbidden wording in steps.js`);
  assert.ok(src.includes('پله‌پله تا پاسخ'), `${d}: header must name «پله‌پله تا پاسخ»`);

  const data = objOf(read(`games/oloom5/${d}/data.js`));
  const open = OPEN.has(nn);
  if (open) {
    assert.ok(!data.secure, `${d}: the open sample lesson must not be secure`);
    assert.ok(src.includes('نمونهٔ باز'), `${d}: header must say it is the open sample`);
  } else {
    assert.ok(data.secure, `${d}: only lesson 1 is open; every other lesson with steps must be secure`);
  }
  const bookIds = new Set();
  (function walk(o) { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return; if (typeof o.id === 'string' && /^b-[0-9a-f]{8}$/.test(o.id)) bookIds.add(o.id); Object.values(o).forEach(walk); })(data.book || data.scenes || []);
  assert.ok(open || bookIds.size >= 5, `${d}: data.js book questions not found`);
  const covered = new Set();
  const [lo, hi] = PAGES[nn];
  for (const it of items) {
    assert.deepStrictEqual(Object.keys(it).sort(), [...KEYS, ...(open ? ['x'] : [])].sort(), `${d} ${it.id}: only public keys (${KEYS.join(',')}) are allowed`);
    if (open) {
      assert.ok(Array.isArray(it.x) && it.x.length === 4 && it.x.every((t) => typeof t === 'string' && t.trim().length >= 3), `${d} ${it.id}: the open sample needs four steps`);
      assert.ok(!it.x.some((t) => /آفرین(?!ش)|درست گفتی/.test(t)), `${d} ${it.id}: no praise in the steps`);
    }
    assert.match(it.id, /^s-[0-9a-f]{8}$/, `${d}: bad id ${it.id}`);
    assert.ok(!allIds.has(it.id), `${d}: duplicate id ${it.id}`);
    allIds.add(it.id);
    assert.ok(KINDS.has(it.k), `${d} ${it.id}: unknown kind ${it.k}`);
    assert.ok(it.q && it.q.trim().length >= 8 && it.sec && it.n, `${d} ${it.id}: question, section and number are required`);
    const pages = faNum(it.p).match(/\d+/g) || [];
    assert.ok(pages.length && pages.every((p) => +p >= lo && +p <= hi), `${d} ${it.id}: page ${it.p} is outside the lesson (${lo}–${hi})`);
    const refs = Array.isArray(it.ref) ? it.ref : [it.ref];
    for (const r of refs) { assert.ok(bookIds.has(r), `${d} ${it.id}: ref ${r} is not a book question of this lesson`); covered.add(r); }
  }
  for (const b of bookIds) assert.ok(covered.has(b), `${d}: book question ${b} has no «پله‌پله» item`);

  // Wired into the lesson page (after data.js) and the offline cache.
  const html = read(`games/oloom5-${d}.html`);
  const iData = html.indexOf(`oloom5/${d}/data.js`), iSteps = html.indexOf(`oloom5/${d}/steps.js`);
  assert.ok(iData > 0 && iSteps > iData, `${d}: lesson page must load steps.js right after data.js`);
  assert.ok(sw.includes(`oloom5/${d}/steps.js`), `${d}: sw.js must cache steps.js`);
  total += items.length;
}
console.log(`oloom-steps: ${lessons.length} lessons, ${total} questions — ok`);
