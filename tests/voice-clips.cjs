/* صداهای آمادهٔ فارسی: هر متنی که دکمهٔ «بخوان/شنیدن» دارد، فایل mp3 آماده دارد و service worker آن را نگه می‌دارد.
   گفتار مرورگر (speechSynthesis) ممنوع است: فارسی را عربی می‌خواند. */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const sw = read('sw.js');

// ابزار هر بازی فهرست کلیدها را می‌دهد؛ در فرایند جدا اجرا می‌شود تا window سراسری آلوده نشود
const SETS = [
  { game: 'mahalle-hamdeli', tool: 'tools/hamdeli-voice.cjs', min: 144 },
  { game: 'farsi5-hamava', tool: 'tools/hamava-voice.cjs', min: 55 },
  { game: 'math-adad', tool: 'tools/adad-voice.cjs', min: 55 },
  { game: 'math-measurement', tool: 'tools/math-voice.cjs', args: ['math-measurement'], min: 70 },
  { game: 'math-stats', tool: 'tools/math-voice.cjs', args: ['math-stats'], min: 63 },
];
let total = 0;
for (const set of SETS) {
  const items = JSON.parse(execFileSync(process.execPath, [path.join(root, set.tool), ...(set.args || [])], { encoding: 'utf8', maxBuffer: 1 << 24 }));
  assert.ok(items.length >= set.min, set.game + ': ' + items.length + ' voice items');
  const res = [...sw.matchAll(new RegExp('/\\^games\\\\/' + set.game.replace(/-/g, '\\-') + '\\\\/audio[^\\n]*?\\.test\\(rel\\)', 'g'))]
    .map((m) => new Function('return ' + m[0].replace(/\.test\(rel\)$/, ''))());
  assert.ok(res.length, set.game + ': sw caches its audio');
  for (const it of items) {
    const rel = `games/${set.game}/audio/${it.k}.mp3`, abs = path.join(root, rel);
    assert.ok(fs.existsSync(abs), 'missing voice clip ' + rel);
    assert.ok(fs.statSync(abs).size > 2000, 'voice clip too small ' + rel);
    assert.ok(res.some((r) => r.test(rel)), 'sw regex does not cover ' + rel);
    total++;
  }
  const app = read(`games/${set.game}/app.js`);
  assert.ok(!/speechSynthesis|SpeechSynthesisUtterance/.test(app), set.game + ': no browser TTS');
}

// اشتراکی‌ها هم بدون گفتار مرورگر
for (const rel of ['js/hakim-worlds.js', 'games/shahr-ghesseha/app.js', 'games/hediyeh5-mehr/app.js']) {
  assert.ok(!/SpeechSynthesisUtterance|speechSynthesis\.speak\(/.test(read(rel)), rel + ': no browser TTS');
}
// هیچ صفحه یا اسکریپتی در کل سایت گفتار مرورگر را به کار نمی‌برد
const skip = new Set(['node_modules', '.git', 'tests', 'exports', 'books']);
const offenders = [];
(function walk(dir) {
  for (const ent of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = dir ? dir + '/' + ent.name : ent.name;
    if (ent.isDirectory()) { if (!skip.has(ent.name) && !ent.name.startsWith('.')) walk(rel); continue; }
    if (/\.(html|js|mjs)$/.test(ent.name) && /speechSynthesis|SpeechSynthesisUtterance/.test(read(rel))) offenders.push(rel);
  }
})('');
assert.deepEqual(offenders, [], 'browser speech synthesis reads Persian as Arabic; use prepared clips instead: ' + offenders.join(', '));

// دکمه‌های مشترک «🔊 شنیدن…» (js/hakim-read-aloud.js): هر فایل games/audio/read در فهرست هست و sw آن را نگه می‌دارد
const { readKey } = require('../tools/read-voice.cjs');
assert.equal(readKey('درس کوتاه'), readKey(' درس  کوتاه\n'), 'read keys ignore whitespace like the browser helper');
const readDir = path.join(root, 'games/audio/read');
const readFiles = fs.existsSync(readDir) ? fs.readdirSync(readDir).filter((f) => f.endsWith('.mp3')) : [];
const manifest = read('js/hakim-read-clips.js').match(/HakimReadClips = "([^"]*)"/);
assert.ok(manifest, 'js/hakim-read-clips.js must define window.HakimReadClips');
assert.deepEqual(manifest[1].split(' ').filter(Boolean).sort(), readFiles.map((f) => f.slice(0, 8)).sort(), 'read-aloud manifest out of date: run node tools/read-voice.cjs --manifest');
for (const f of readFiles) {
  assert.ok(/^[0-9a-f]{8}\.mp3$/.test(f), 'bad read clip name ' + f);
  assert.ok(fs.statSync(path.join(readDir, f)).size > 2000, 'read clip too small ' + f);
}
assert.ok(/\^games\\\/audio\\\/read\\\/\[0-9a-f\]\{8\}\\\.mp3\$/.test(sw), 'sw must cache games/audio/read clips');
assert.ok(sw.includes("'./js/hakim-read-clips.js'"), 'sw must precache the read-aloud manifest');
total += readFiles.length;

console.log('voice-clips: ' + total + ' prepared Persian clips present and cached; no browser TTS in ' + SETS.length + ' games + shared players');
