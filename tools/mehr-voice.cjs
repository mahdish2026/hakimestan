// Spoken texts for the story slides of «هدیه‌های مهر» (games/hediyeh5-mehr/audio/sNN-K.mp3).
// Usage: node tools/mehr-voice.cjs [out.json]  → [{k, t}] where t is the text sent to the voice model.
global.window = global;
require('../games/hediyeh5-mehr/data.js');
const pad = (n) => String(n).padStart(2, '0');
function spoken(t) {
  return String(t)
    .replace(/\(صلّی‌الله‌علیه‌وآله\)/g, 'صلّی الله علیه و آله')
    .replace(/\((انبیاء|مائده|حاقّه) ([۰-۹]+) و ([۰-۹]+)\)/g, (m, s, a, b) => `، سورهٔ ${s.replace('انبیاء', 'انبیا')}، آیه‌های ${a} و ${b}`)
    .replace(/\((انبیاء|مائده|حاقّه) ([۰-۹]+)\)/g, (m, s, a) => `، سورهٔ ${s.replace('انبیاء', 'انبیا')}، آیهٔ ${a}`)
    .replace(/\((خاطره‌ای از [^)]+)\)/g, '$1.')
    .replace(/\(([^)]+)\)/g, '، $1،')
    .replace(/ٰ/g, '')
    .replace(/\s*…\s*/g, '. ')
    .replace(/\s*—\s*/g, '؛ ')
    .replace(/\.\s*\./g, '.')
    .replace(/\s+/g, ' ').replace(/\s+([،.؛:!؟])/g, '$1').replace(/\.\s+»/g, '.»').trim()
    .replace(/([^.!؟»])$/, '$1.');
}
const items = [];
window.MehrData.stops.forEach((s, i) => s.story.forEach((x, j) => items.push({ k: 's' + pad(i) + '-' + j, t: spoken(x.text) })));
if (require.main === module) {
  const out = JSON.stringify(items, null, 1);
  if (process.argv[2]) require('fs').writeFileSync(process.argv[2], out); else console.log(out);
}
module.exports = { items, spoken };
