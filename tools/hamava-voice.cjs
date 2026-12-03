#!/usr/bin/env node
/* متن گفتاری صداهای آمادهٔ هم‌آواستان (games/farsi5-hamava/audio/v-*.mp3) — جایگزین گفتار مرورگر
   v-chN-pK  : رمز K فصل N («الف در برابر ب. رمز»)          ← دکمهٔ «شنیدن رمزهای این فصل» پشت‌سرهم پخش می‌کند
   v-<task>  : جملهٔ چالش، با «جای خالی» به جای ___             ← دکمهٔ «🔊» چالش
   usage: node tools/hamava-voice.cjs [out.json] */
'use strict';
const path = require('path');
const sandbox = {};
global.window = sandbox; require(path.join(__dirname, '../games/farsi5-hamava/data.js'));
const D = Object.values(sandbox).find((x) => x && x.chapters);
const spoken = (s) => String(s)
  .replace(/هم[\u200c ]?آوا/g, 'هَم آوا').replace(/هم[\u200c ]?نگاره/g, 'هَم نِگاره')
  .replace(/\s*\/\s*/g, '، ').replace(/\s*—\s*/g, '، ').replace(/\.{3}|…/g, '').replace(/عدد ۰/g, 'عدد صفر').replace(/هـ/g, 'هِ')
  .replace(/\s*\(([^)]+)\)/g, '، $1،')
  .replace(/«([^«»]*_{2,}[^«»]*)»/g, '$1')
  .replace(/\u200c?_{2,}\u200c?(ی(?=\s))?/g, '، جای خالی، ')
  .replace(/\s+/g, ' ').replace(/\s+([،.؛:!؟])/g, '$1').replace(/،\s*([.؛:!؟])/g, '$1').replace(/،\s*،/g, '،')
  .replace(/^\s*،\s*/, '').replace(/،\s*$/, '.').trim().replace(/([^.!؟»])$/, '$1.');
const items = [];
// رمزهای تکراری (مرور فصل ۶) فایل جدا ندارند؛ برنامه به اولین رمز هم‌متن اشاره می‌کند (pairKey در app.js)
const seen = new Set();
D.chapters.forEach((ch, ci) => {
  ch.pairs.forEach((p, j) => {
    const t = spoken(`${p.a} در برابر ${p.b}. ${p.tip}`);
    if (seen.has(t)) return; seen.add(t);
    items.push({ k: `v-ch${ci + 1}-p${j + 1}`, v: 'narrator', t });
  });
});
D.chapters.forEach((ch) => ch.tasks.forEach((t) => items.push({ k: `v-${t.id}`, v: 'narrator', t: spoken(t.sentence) })));
if (require.main === module) {
  const out = JSON.stringify(items, null, 1);
  if (process.argv[2]) require('fs').writeFileSync(process.argv[2], out); else console.log(out);
}
module.exports = { items, spoken };
