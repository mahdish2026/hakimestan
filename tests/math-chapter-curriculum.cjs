// Guard the audited end-of-chapter question banks against known curriculum regressions.
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const chapters = [];
for (let n = 1; n <= 7; n++) {
  let data;
  vm.runInNewContext(fs.readFileSync(`games/math-chapter/ch${n}.js`, 'utf8'), {MATHCH: {define(value) { data = value; }}});
  assert.strictEqual(data.quiz.length, 20, `chapter ${n}: 20 questions`);
  assert.strictEqual(data.games.length, 4);
  const topics = data.skills.map(s => s.title);
  for (const topic of topics) assert(data.quiz.filter(q => q.topic === topic).length >= 4, `${n}: ${topic}`);
  for (const q of data.quiz) {
    assert(topics.includes(q.topic), `${n}: unknown topic ${q.topic}`);
    assert.strictEqual(q.opts.length, 4);
    assert.strictEqual(new Set(q.opts).size, 4, `${n}: duplicate choices`);
    assert(q.explain && q.q && q.opts[0]);
  }
  for (const game of data.games) assert.strictEqual(game.rounds.length, 4);
  chapters.push(data);
}
const text = n => JSON.stringify(chapters[n-1]);
for (const n of [1, 5]) assert(!/گرد\s*کرد|گردشده/.test(text(n)), `chapter ${n}: rounding method`);
assert(!/هکتار/.test(text(6)));
assert(!/دقیقاً بین ۲٫۵ و ۲٫۶/.test(text(5)));
assert(!/عدد ۲٫۷ بین کدام دو عدد طبیعی/.test(text(5)));
assert(chapters[5].games.find(g => g.id === 'circle-perim').rounds.every(r => /≈ ۳٫۱۴/.test(r.prompt)));
assert(chapters[5].quiz.some(q => /طول کمان خمیدهٔ نیم‌دایره/.test(q.q)));
assert(!chapters[5].quiz.some(q => /طول دور \(محیط\) نیم‌دایره/.test(q.q)));
assert(chapters[5].quiz.some(q => /محیط دایره‌ای تقریباً ۳۱٫۴/.test(q.q)));
assert(!/منتظم/.test(text(4)));
assert(chapters[3].quiz.filter(q => /نیمساز/.test(q.q)).length >= 4);
assert(!/بازهٔ صفر تا یک|احتمال\s*=/.test(text(7)));
assert(chapters[6].quiz.some(q => /عادلانه/.test(q.q)));
assert(chapters[2].pages.startsWith('۷۸'));
assert(chapters[2].quiz.some(q => /کارگر با سرعت یکسان/.test(q.q)));
assert(chapters[2].quiz.some(q => /با مصرف ثابت/.test(q.q)));
assert(chapters[3].quiz.some(q => /نه مستطیل است و نه لوزی/.test(q.q)));
assert(chapters[6].quiz.some(q => /بی‌نگاه/.test(q.q) && /هم‌اندازه/.test(q.q)));
assert(chapters[6].games.some(g => g.rounds.some(r => /بی‌نگاه/.test(r.prompt))));
console.log('PASS: seven chapter banks and curriculum regression checks');
