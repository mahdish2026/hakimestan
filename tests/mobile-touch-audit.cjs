// بازبینی لمسی/موبایلی همهٔ بازی‌ها (۳۲ بازی) — جلوگیری از برگشت مشکل‌هایی که پیدا و رفع شد.
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ');
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// ۱) نقطه‌های اسلاید: فاصلهٔ ۱۰px و ناحیهٔ لمس ۴۴px که از دکمهٔ کناری بیرون نمی‌زند
for (const [file, cls] of [['games/hediyeh5-mehr/style.css', 'mh'], ['games/mahalle-hamdeli/style.css', 'hd'], ['games/shahr-ghesseha/style.css', 'gh']]) {
  const css = flat(read(file));
  ok(new RegExp(`\\.${cls}-dots \\{[^}]*gap: 10px`).test(css), `${file}: dots gap 10px`);
  ok(new RegExp(`\\.${cls}-dots button::after, \\.${cls}-dots button\\.a11y-hit::after \\{[^}]*left: -5px; right: -5px;[^}]*height: 44px`).test(css), `${file}: dot hit area stays inside its gap`);
}

// ۲) لایه‌های تزئینی نباید لمس سیاره/سنجاق را بدزدند
ok(/\.jg-sun \{\s*pointer-events: none;/.test(read('games/jahan-gard/style.css')), 'jahan-gard: sun is not tappable (planets are)');
ok(/\.ht-leader \{\s*pointer-events: none;/.test(read('css/hakim-trip.css')), 'hakim-trip: leader line does not cover pins');

// ۳) نسبتستان: عنوان در حالت روشن خوانا، و نام دروازه‌ها کامل (بدون «…»)
const nesbat = flat(read('games/math-nesbat.html'));
ok(/body:not\(\[data-theme="dark"\]\) \.title\{background-image:linear-gradient\(90deg,#0f766e/.test(nesbat), 'nesbat: dark gradient title in light mode');
ok(/\.gate-scene-card figcaption\{[^}]*white-space:normal;text-overflow:clip;overflow:visible/.test(nesbat), 'nesbat: gate captions wrap instead of ellipsis');

// ۴) هم‌آواستان: عنوان فصل‌ها کوتاه نشود
const hamava = flat(read('games/farsi5-hamava/style.css'));
const rowSmall = (hamava.match(/\.hb-row-t small \{[^}]*\}/) || [''])[0];
ok(rowSmall && !/ellipsis|nowrap/.test(rowSmall) && /overflow-wrap: anywhere/.test(rowSmall), 'hamava: chapter subtitle wraps');

// ۵) جعبهٔ نام و دکمهٔ «دیدن مثال» روی گوشی به اندازهٔ انگشت
for (const [file, sel, h] of [['games/math-learning-1.html', '#nameInput', 44], ['games/math-nesbat.html', '#nameIn', 44], ['games/math-olgoha.html', '#nameIn', 44], ['games/farsi5-vocab.html', '.word-example-action', 40]]) {
  const s = flat(read(file));
  const esc = sel.replace(/[.#]/g, (c) => '\\' + c);
  ok(new RegExp(`@media \\(max-width: 700px\\), \\(pointer: coarse\\) \\{ ${esc} \\{ min-height: ${h}px;`).test(s), `${file}: ${sel} min-height ${h}px on phones`);
}

console.log(`mobile-touch-audit: ${n} checks OK`);
