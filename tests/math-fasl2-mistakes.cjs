// Misconception feedback in کسرستان: a "why" message must never appear on a correct
// answer, and the classic fraction mistakes must each be recognised.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const s = fs.readFileSync('games/math-fasl2.html', 'utf8');
const grab = (re) => { const m = s.match(re); assert.ok(m, 'missing helper ' + re); return m[0]; };
let src = [grab(/const DIGITS\s*=.*\n/), grab(/const fa = .*\n/), grab(/const gcd = .*\n/), grab(/const reduce = .*\n/),
  grab(/(const ascii\s*=.*|function ascii\(.*)\n/), grab(/function sameRational\(.*\n/)].join('');
const i = s.indexOf('    function fractionMistake'), j = s.indexOf('    function submitTask');
assert.ok(i > 0 && j > i, 'fractionMistake must sit before submitTask');
src += s.slice(i, j);
const { fractionMistake, reduce } = new Function(src + ';return {fractionMistake,reduce};')();
assert.match(s, /const why=fractionMistake\(q,answer\)/, 'submitTask must use fractionMistake');
const qs = [...s.matchAll(/\{kind:'answer',prompt:'[^']*',expression:'([^']*)',answer:\[(\d+),(\d+)\]/g)]
  .map((m) => ({ kind: 'answer', expression: m[1], answer: [+m[2], +m[3]] }));
assert.ok(qs.length >= 30, 'expected the answer bank, got ' + qs.length);
let diagnosable = 0;
for (const q of qs) {
  const right = reduce(...q.answer);
  assert.equal(fractionMistake(q, right), '', `${q.expression}: correct answer got a mistake message`);
  for (let d = 1; d <= 40; d++) for (let n = 0; n <= 200; n++) {
    const a = reduce(n, d);
    if (a[0] * right[1] === right[0] * a[1]) continue;
    const msg = fractionMistake(q, a);
    if (msg) { diagnosable++; assert.ok(msg.length > 20 && !/undefined|NaN/.test(msg), `${q.expression} ${a}: bad message ${msg}`); }
  }
}
const expect = (expression, answer, re) => {
  const q = qs.find((x) => x.expression.startsWith(expression));
  assert.ok(q, 'question not found: ' + expression);
  assert.match(fractionMistake(q, reduce(...answer)), re, `${expression} → ${answer.join('/')}`);
};
expect('1 1/2 + 2 1/4', [20, 6], /صورت‌ها با هم و مخرج‌ها با هم/);
expect('3/4 ÷ 2/3', [1, 2], /ضرب کرده‌ای/);
expect('3/4 ÷ 2/3', [8, 9], /وارونه/);
expect('1 1/2 × 1 1/3', [7, 6], /جدا ضرب/);
expect('2 ÷ 5', [5, 2], /صورت و عدد دوم/);
assert.ok(diagnosable >= 80, 'too few diagnosable mistakes: ' + diagnosable);
console.log(JSON.stringify({ questions: qs.length, falseOnCorrect: 0, diagnosable }));
