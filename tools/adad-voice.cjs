#!/usr/bin/env node
/* متن گفتاری صداهای آمادهٔ «دنیای اعداد» (games/math-adad/audio/*.mp3) — جایگزین گفتار مرورگر
   LNN-s : داستان درسنامهٔ ایستگاه NN (گام ۱)         ← دکمهٔ «🔊» درسنامه
   LNN-w : قاعده + نمونهٔ حل‌شده (گام ۲ به بعد)
   t-<id>: صورت سؤال                                  ← دکمهٔ «🔊 خواندن سؤال»
   num-<n>: خواندن عددهای جمعیت صفحهٔ ۱۹ (kit.js، ابزار «رده‌ها»)
   عددها با AdadKit.words به حروف تبدیل می‌شوند تا گوینده آنها را درست و کامل بخواند.
   usage: node tools/adad-voice.cjs [out.json] */
'use strict';
const fs = require('fs');
const path = require('path');
const sandbox = {};
global.window = sandbox; global.document = undefined;
require(path.join(__dirname, '../games/math-adad/data.js'));
const kitSrc = fs.readFileSync(path.join(__dirname, '../games/math-adad/kit.js'), 'utf8');
new Function('window', 'self', 'globalThis', kitSrc.replace(/^\s*if \(typeof document[^\n]*\n/m, ''))(sandbox, sandbox, sandbox);
const D = sandbox.AdadData, K = sandbox.AdadKit;
if (!D || !K) throw new Error('AdadData / AdadKit not loaded');
const toLatin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const num = (s) => {
  const [i, f] = toLatin(s.replace(/[٬,]/g, '')).split(/[٫.]/);
  let w = K.words(Number(i)) || 'صفر';
  if (f) w += ' و ' + K.words(Number(f)) + ' ' + ({ 1: 'دهم', 2: 'صدم', 3: 'هزارم' }[f.length] || '');
  return w;
};
const dropSpelled = (s) => s.replace(/([0-9۰-۹]+(?:[٬,][0-9۰-۹]{3})*)([^()0-9۰-۹]{0,40}?)\s*\(([^)]*)\)/g,
  (m, n, mid, par) => (par.trim().replace(/^یک هزار/, 'هزار') === num(n).replace(/^یک هزار/, 'هزار') || par.trim() === num(n) ? n + mid : m));
const spoken = (s) => dropSpelled(String(s))
  .replace(/\(([^)]*)\)/g, '، $1،')
  .replace(/([0-9۰-۹]+(?:[٬,][0-9۰-۹]{3})*(?:[٫][0-9۰-۹]+)?)/g, (m) => ' ' + num(m) + ' ')
  .replace(/\s*×\s*/g, ' ضربدر ').replace(/\s*÷\s*/g, ' تقسیم بر ').replace(/\s*=\s*/g, ' مساوی ').replace(/\s*\+\s*/g, ' به‌علاوهٔ ')
  .replace(/\s*≈\s*/g, ' تقریباً ').replace(/\s*<\s*/g, ' کوچک‌تر از ').replace(/\s*>\s*/g, ' بزرگ‌تر از ').replace(/\s*[−]\s*/g, ' منهای ')
  .replace(/\s*←\s*/g, '؛ پس ').replace(/\s*·\s*/g, '، ').replace(/\.{3}|…/g, '، ').replace(/[🔊🎯✅❌💡]/gu, '')
  .replace(/\s+/g, ' ').replace(/\s+([،.؛:!؟])/g, '$1').replace(/،\s*([.؛:!؟])/g, '$1').replace(/،\s*،/g, '،')
  .replace(/(^|[\s،؛:«])یک هزار/g, '$1هزار')
  .replace(/؛ پس(?:[،\s]*؛ پس)+/g, '؛ پس').replace(/به‌علاوهٔ(?= و )/g, 'به‌علاوه')
  .replace(/«\s+/g, '«').replace(/\s+»/g, '»')
  .replace(/([^،.؛:!؟]{12,}?)، \1(?=[،.؛:!؟]|$)/g, '$1') // «۱٬۳۲۰٬۰۱۱ (یک میلیون و…)» یک بار خوانده شود
  .replace(/^\s*،\s*/, '').replace(/،\s*$/, '.').trim().replace(/([^.!؟»])$/, '$1.');
const pad = (n) => String(n).padStart(2, '0');
const items = [];
D.stages.forEach((s, i) => {
  items.push({ k: `L${pad(i)}-s`, v: 'hakim', t: spoken(s.lesson.story) });
  items.push({ k: `L${pad(i)}-w`, v: 'hakim', t: spoken(`${s.lesson.formula} ${s.lesson.worked}`) });
});
D.stages.forEach((s) => (s.tasks || []).forEach((t) => items.push({ k: `t-${t.id}`, v: 'hakim', t: spoken(t.prompt) })));
const NUMS = Function('return ' + /const NUMS = (\[[^;]*\]);/.exec(kitSrc)[1])();
NUMS.forEach(([, n]) => items.push({ k: `num-${n}`, v: 'hakim', t: K.words(n) + '.' }));
if (require.main === module) {
  const out = JSON.stringify(items, null, 1);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], out); else console.log(out);
}
module.exports = { items, spoken };
