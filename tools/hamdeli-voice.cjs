// Spoken texts for «محلهٔ همدلی» (games/mahalle-hamdeli/audio/).
//   story line : sNN-P-L.mp3  (station index, panel, line) — voiced by the speaking character
//   learn card : sNN-l-0 (title), sNN-l-1… (one per point), sNN-l-K (note, K = points + 1) — voiced by Hakim
// Usage: node tools/hamdeli-voice.cjs [out.json]  → [{k, v, t}]  (v = voice group: girl|boy|woman|man|hakim)
global.window = global;
require('../games/mahalle-hamdeli/data.js');
const H = window.HamdeliData;
const pad = (n) => String(n).padStart(2, '0');
const KIND = { girl: 'girl', boy: 'boy', child: 'boy', woman: 'woman', oldwoman: 'woman', man: 'man', oldman: 'man' };
function spoken(t) {
  let s = String(t);
  s = /•/.test(s) ? s.replace(/\s*←\s*/g, ': ').replace(/\s*•\s*/g, '؛ ') : s.replace(/\s*←\s*/g, '، بعد ');
  return s
    .replace(/\(([^)]+)\)/g, '، $1،')
    .replace(/\s*…\s*$/g, '…')
    .replace(/\s*…\s*(?!$)/g, '، ')
    .replace(/\s+/g, ' ').replace(/\s+([،.؛:!؟])/g, '$1').replace(/،([.؛:!؟])/g, '$1').replace(/،\s*$/, '.').replace(/؟:/g, '؟').trim()
    .replace(/([^.!؟»…])$/, '$1.');
}
const items = [];
H.stations.forEach((st, i) => {
  st.story.forEach((pn, p) => pn.say.forEach(([who, text], l) => {
    const c = H.cast.find((x) => x.id === who) || {};
    items.push({ k: `s${pad(i)}-${p}-${l}`, v: KIND[c.kind] || 'woman', t: spoken(text) });
  }));
  const lr = st.learn;
  items.push({ k: `s${pad(i)}-l-0`, v: 'hakim', t: spoken(lr.title) });
  lr.points.forEach((pt, j) => items.push({ k: `s${pad(i)}-l-${j + 1}`, v: 'hakim', t: spoken(pt.t.replace(/…$/, '') + ': ' + pt.d) }));
  items.push({ k: `s${pad(i)}-l-${lr.points.length + 1}`, v: 'hakim', t: spoken(lr.note) });
});
if (require.main === module) {
  const out = JSON.stringify(items, null, 1);
  if (process.argv[2]) require('fs').writeFileSync(process.argv[2], out); else console.log(out);
}
module.exports = { items, spoken };
