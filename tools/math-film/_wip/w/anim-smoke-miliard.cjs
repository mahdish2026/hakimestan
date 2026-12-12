// تست دود پویانمایی فیلم miliard — با همان قراردادی که engine.js صحنه‌ها را صدا می‌زند:
//   کارخانه: anF(svg, {art, artBook, base, scene})   درایو: animDraw(t, P, {k, talk, wait, clk, e0, cues, ends, pauses})
//   P(i, f, d) = پیشرفت جملهٔ i با تأخیر f (۰..۱)
// Run: node tools/math-film/_wip/w/anim-smoke-miliard.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..', '..', '..', '..');
const dom = new JSDOM('<!doctype html><html><body><svg id="sv"></svg></body></html>', { url: 'file://' + root + '/' });
const w = dom.window;
w.SVGElement.prototype.getBBox = function () { return { x: -50, y: -10, width: 100, height: 20 }; };
const sbx = { window: w, document: w.document, console, Math, Date, performance: { now: () => 0 }, requestAnimationFrame: () => {}, setTimeout, clearTimeout, navigator: { userAgent: 'node' } };
vm.createContext(sbx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sbx, { filename: f });
vm.runInContext('MATHFILM = { data: function () {}, anims: function (f) { A_OUT = f(window.MATHFILM_KIT); } }', sbx);
load('games/math-film/anim-kit.js');
load('games/math-film/miliard/anim.js');
const A = vm.runInContext('A_OUT', sbx);
const dataTxt = fs.readFileSync(path.join(root, 'games/math-film/miliard/data.js'), 'utf8');
const D = JSON.parse(dataTxt.slice(dataTxt.indexOf('MATHFILM.data(') + 14, dataTxt.lastIndexOf(');')));
const tl = {}; D.timeline.forEach((t) => { tl[t.id] = t; });
const clamp = (v) => Math.max(0, Math.min(1, v));
const eio = (u) => (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
const sv = w.document.getElementById('sv');
let bad = 0;
for (const s of D.scenes) {
  const f = A[s.an];
  if (!f) { console.log('MISSING factory', s.id, s.an); bad++; continue; }
  try {
    const T = tl[s.id];
    const cx = { art: s.img && !s.card ? 'img/' + s.img + '.jpg' : '', artBook: !!s.img && !s.card, base: 'img/', scene: s };
    const draw = f(sv, cx);
    if (typeof draw !== 'function') { console.log('NO draw', s.id); bad++; continue; }
    for (const t of [0.2, 2, 5, 9, 14, 20, 30, 45, 60, 80, 100, 130]) {
      const k = T.cues.filter((c) => c <= t).length ? T.cues.reduce((a, c, i) => (t >= c ? i : a), 0) : 0;
      const wait = T.pauses.some((p) => t > p.t && t < p.t + 8);
      const P = function (i, fr, d) { var a0 = T.cues[i], e0 = T.ends[i]; if (a0 == null) return 0; return eio(clamp((t - (a0 + (fr || 0) * (e0 - a0))) / (d || .6))); };
      draw(t, P, { k: k, talk: !wait, wait: wait, clk: t, e0: T.ends[0] || 0, cues: T.cues, ends: T.ends, pauses: T.pauses });
    }
    console.log('ok', s.id, s.an, '(' + (s.name || '').slice(0, 26) + ')');
  } catch (e) {
    bad++;
    console.log('ERR', s.id, s.an, '::', e.message.split('\n')[0]);
  }
}
console.log(bad ? 'FAIL ' + bad : 'PASS: all ' + D.scenes.length + ' anim scenes run');
process.exit(bad ? 1 : 0);
