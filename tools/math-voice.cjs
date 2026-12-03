#!/usr/bin/env node
/* متن گفتاری صداهای آمادهٔ بازی‌های ریاضی هم‌قالب (پیمانه‌ستان، آمارستان) — جایگزین گفتار مرورگر
   games/<game>/audio/LNN-s.mp3  داستان درسنامه (گام ۱)
                      LNN-w.mp3  قاعده + نمونهٔ حل‌شده (گام ۲ به بعد)
                      t-<id>.mp3 صورت سؤال («🔊 خواندن صورت سؤال»)
   عددها با AdadKit.words به حروف تبدیل می‌شوند (اعشار: «سه و چهارده صدم»).
   usage: node tools/math-voice.cjs <math-measurement|math-stats> [out.json] */
'use strict';
const fs = require('fs');
const path = require('path');
const GAMES = { 'math-measurement': 'MeasurementData', 'math-stats': 'StatsData' };
function load(game) {
  const sb = {};
  global.window = sb; global.self = sb;
  const kitSrc = fs.readFileSync(path.join(__dirname, '../games/math-adad/kit.js'), 'utf8');
  new Function('window', 'self', 'globalThis', kitSrc)(sb, sb, sb);
  new Function('window', 'self', 'globalThis', fs.readFileSync(path.join(__dirname, `../games/${game}/data.js`), 'utf8'))(sb, sb, sb);
  return { D: sb[GAMES[game]], K: sb.AdadKit };
}
function loadKit() {
  const sb = {};
  new Function('window', 'self', 'globalThis', fs.readFileSync(path.join(__dirname, '../games/math-adad/kit.js'), 'utf8'))(sb, sb, sb);
  return sb.AdadKit;
}
function makeSpoken(K) {
  const toLatin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const num = (s) => {
    const [i, f] = toLatin(s.replace(/[٬,]/g, '')).split(/[٫.]/);
    let w = K.words(Number(i)) || 'صفر';
    if (f) w = (Number(i) ? w + ' و ' : '') + K.words(Number(f)) + ' ' + ({ 1: 'دهم', 2: 'صدم', 3: 'هزارم' }[f.length] || '');
    return w.replace(/^یک هزار/, 'هزار').replace(/ و یک هزار/g, ' و هزار');
  };
  // عدد ترتیبیِ مخرج کسر: «سه» ← «سوم»، «سی» ← «سی‌ام»، «دو» ← «دوم»
  const ord = (w) => (/سه$/.test(w) ? w.replace(/سه$/, 'سوم') : /[ی]$/.test(w) ? w + '‌ام' : w + 'م');
  const dropSpelled = (s) => s.replace(/([0-9۰-۹]+(?:[٬,][0-9۰-۹]{3})*)([^()0-9۰-۹]{0,40}?)\s*\(([^)]*)\)/g,
    (m, n, mid, par) => (par.trim() === num(n) ? n + mid : m));
  return (s) => dropSpelled(String(s)).replace(/([0-9۰-۹٬]{2,}) و ([0-9۰-۹])/g, '$1، و $2').replace(/((?:^|[^0-9۰-۹٬٫])[0-9۰-۹]*[0۰]) و ([0-9۰-۹])/g, '$1، و $2').replace(/((?:^|[^0-9۰-۹٬٫])[0-9۰-۹]*[0۰]) و ([0-9۰-۹])/g, '$1، و $2') /* «۲۰ و ۱» نه «بیست و یک» */.replace(/(هزار|میلیون|میلیارد) و ([0-9۰-۹]{1,3}٬)/g, '$1، و $2').replace(/(^|[\s:«])([0-9۰-۹])\s*\)/g, (m, a, d, off, str) => { const before = str.slice(0, off); return before.lastIndexOf('(') > before.lastIndexOf(')') ? m : a + d + '، '; }).replace(/[☐□]/g, '').replace(/؟(\s*؟)+/g, '؟').replace(/\s*—\s*/g, '، ')
    .replace(/\bL(?=\s*شکل|‌شکل)/g, 'اِل ').replace(/\bL\b/g, 'اِل')
    .replace(/\(([^)]*)\)/g, '، $1،')
    .replace(/؟\s*\/\s*([0-9۰-۹]+)/g, (m, b) => ' چند ' + ord(num(b)) + '، ')
    .replace(/([0-9۰-۹]+)\s*\/\s*([0-9۰-۹]+)/g, (m, a, b) => num(a) + ' ' + ord(num(b)))
    .replace(/([0-9۰-۹]+(?:[٬,][0-9۰-۹]{3})*(?:[٫][0-9۰-۹]+)?)\s*٪/g, (m, n) => ' ' + num(n) + ' درصد ')
    .replace(/([0-9۰-۹]+(?:[٬,][0-9۰-۹]{3})*(?:[٫][0-9۰-۹]+)?)/g, (m) => ' ' + num(m) + ' ')
    .replace(/\s*×\s*/g, ' ضربدر ').replace(/\s*÷\s*/g, ' تقسیم بر ').replace(/\s*=\s*/g, ' مساوی ').replace(/\s*\+\s*/g, ' به‌علاوهٔ ')
    .replace(/\s*≈\s*/g, ' تقریباً ').replace(/\s*<\s*/g, ' کوچک‌تر از ').replace(/\s*>\s*/g, ' بزرگ‌تر از ').replace(/\s*[−]\s*/g, ' منهای ')
    .replace(/\s*←\s*/g, '، یعنی ').replace(/\s*\|\s*/g, '؛ ').replace(/\s*·\s*/g, '، ').replace(/\s*—\s*/g, '، ').replace(/\s+\/\s+/g, '، ')
    .replace(/\.{3}|…/g, '، ').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
    .replace(/به‌علاوهٔ(?= و )/g, 'به‌علاوه')
    .replace(/\s+/g, ' ').replace(/((?:[آ-ی]+ ){1,12}?(?:هزار|میلیون|میلیارد))([^،.؛:!؟]{0,16})، \1(?=[.،؛])/g, '$1$2').replace(/«\s+/g, '«').replace(/\s+»/g, '»')
    .replace(/\s+([،.؛:!؟])/g, '$1').replace(/،\s*([.؛:!؟])/g, '$1').replace(/([؛،])\s*[؛،]/g, '$1')
    .replace(/([.؟!])\s*[،؛]/g, '$1').replace(/([.؟!])\./g, '$1').replace(/^\s*[،؛]\s*/, '').replace(/[،؛]\s*$/, '.').trim().replace(/([^.!؟»])$/, '$1.');
}
function build(game) {
  if (!GAMES[game]) throw new Error('unknown game ' + game);
  const { D, K } = load(game), spoken = makeSpoken(K), pad = (n) => String(n).padStart(2, '0'), items = [];
  D.stages.forEach((s, i) => {
    items.push({ k: `L${pad(i)}-s`, v: 'hakim', t: spoken(s.lesson.story) });
    items.push({ k: `L${pad(i)}-w`, v: 'hakim', t: spoken(`${s.lesson.formula}. ${s.lesson.worked}`) });
  });
  D.stages.forEach((s) => (s.tasks || []).forEach((t) => items.push({ k: `t-${t.id}`, v: 'hakim', t: spoken(t.prompt) })));
  return items;
}
if (require.main === module) {
  const out = JSON.stringify(build(process.argv[2]), null, 1);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], out); else console.log(out);
}
module.exports = { build, GAMES, makeSpoken, loadKit };
