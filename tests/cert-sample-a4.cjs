// Run with: node tests/cert-sample-a4.cjs
// صفحهٔ نمونهٔ چاپی گواهی‌نامهٔ فارسی (certificates/farsi-tazhib-a4.html) هم مثل هر صفحهٔ سایت
// باید کامل وصل باشد و در چاپ هم دقیقاً یک صفحهٔ A4 بماند؛ این آزمون همان دو چیز را می‌سنجد.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const PAGE = 'certificates/farsi-tazhib-a4.html';
const html = read(PAGE);
const doc = new JSDOM(html).window.document;

// ۱) پایهٔ صفحه و یک h1 معنایی
assert.equal(doc.documentElement.getAttribute('lang'), 'fa');
assert.equal(doc.documentElement.getAttribute('dir'), 'rtl');
assert.match(html, /name="viewport"/);
assert.match(doc.title, /[\u0600-\u06ff]/, 'title must be Persian');
assert.match(html, /name="description" content="[^"]*[\u0600-\u06ff]/, 'description must be Persian');
assert.equal(doc.querySelectorAll('h1').length, 1, 'the certificate page must have exactly one h1');
assert.equal(doc.querySelectorAll('h2, h3').length, 0, 'no extra section headings are needed on a one-page certificate');

// ۲) لایه‌های مشترک، حکیم، ردیاب بازدید (فقط یک ردیاب) و راه بازگشت
assert.match(html, /http-equiv="Content-Security-Policy"[^>]*object-src 'none'/, 'CSP meta is required');
for (const needle of ['css/a11y.css', 'js/hakim-security.js', 'js/hakim-a11y.js', 'js/hakim-sw-register.js']) {
  assert.ok(html.includes(needle), `shared layer missing: ${needle}`);
}
assert.ok(/<script src="\.\.\/hakim-core\.js"><\/script>/.test(html), 'hakim-core.js is required');
const visitTags = [...html.matchAll(/<script[^>]*src="[^"]*hakim-visit\.js"/g)];
assert.equal(visitTags.length, 1, 'exactly one visit tracker');
assert.ok(!/action:\s*'logVisit'/.test(html.replace(/<script[^>]+src=[^>]*><\/script>/g, '')), 'the page must not post logVisit itself');
assert.ok(/<a class="a4-back" href="\.\.\/farsi\.html">/.test(html), 'a back link to the Persian school is required');

// ۳) چاپ: یک صفحهٔ A4 بدون سرریز، و پنهان شدن ناوبری روی نمایشگر در چاپ
assert.match(html, /@page\s*\{\s*size:\s*A4;\s*margin:\s*0;/, '@page A4 with no margin is required');
assert.match(html, /#sheet\s*\{[^}]*width:\s*210mm[^}]*height:\s*297mm[^}]*overflow:\s*hidden/, 'the sheet must be exactly 210×297mm and clip overflow');
assert.match(html, /@media print\s*\{[\s\S]*?\.a4-back\s*\{\s*display:\s*none/, 'the back link must disappear when printing');

// ۴) خروجی‌های چاپی کنار صفحه هستند
for (const artifact of ['certificates/farsi-tazhib-a4.png', 'certificates/farsi-tazhib-a4.pdf']) {
  const info = fs.statSync(path.join(root, artifact));
  assert.ok(info.size > 50 * 1024, `${artifact} must be the real print artifact, not a stub`);
}
const pdf = fs.readFileSync(path.join(root, 'certificates/farsi-tazhib-a4.pdf'), 'latin1');
assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, 1, 'the PDF artifact stays a single A4 page');

// ۵) اتصال به سایت: پیش‌کش، نقشهٔ سایت و نام فارسی در پنل معلم
const sw = read('sw.js');
assert.ok(sw.includes(`'./${PAGE}'`), 'sw.js must precache the certificate page');
assert.ok(sw.includes("'./certificates/farsi-tazhib-a4.png'"), 'sw.js must precache the print image');
assert.match(sw, /const VERSION = 'hakim-v1\.5\.\d+';/, 'sw.js keeps the hakim-v1.5.N cache scheme');
assert.ok(read('sitemap.xml').includes(`https://hakimistan.ir/${PAGE}</loc>`), 'sitemap.xml needs the page');
const pageNames = read('panels/teacher.html');
const label = (pageNames.match(new RegExp(`'${PAGE}':'([^']+)'`)) || [])[1];
assert.ok(label, 'PAGE_NAMES must include the certificate page');
assert.match(label, /[\u0600-\u06ff]/, 'the PAGE_NAMES label must be Persian');

console.log('PASS: A4 certificate sample — wiring (CSP/core/meta/visit/back/sw/sitemap/panel), one h1, one printed page');
