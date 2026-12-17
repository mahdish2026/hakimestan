'use strict';
// Static DOM verifies ordering without relying on the browser to reorder cards.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const html = fs.readFileSync('math-learning.html', 'utf8');
const d = new JSDOM(html).window.document;
const expected = [
 ['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137','reading38'],
 ['kasr40','markab','jam51','zarb53','taqsim59','makhlut66','morur2'],
 ['nesbat78','nesbat80','nesbat82','nesbat84','darsad','tarkib95','morur3','reading102'],
 ['taqaron','markazi','zavieh','chandzeli','morur4'],
 ['ashari','jamashari','tafriq','zarbashari','morur5','reading156'], ['lozi','mohit','hajm','ganjayesh','morur6'],
 ['dadasara','miangin','ehtemal','morur7']
];
const chapters = [...d.querySelectorAll('.film-shelf--chapters .film-chapter')];
assert.equal(chapters.length, 7);
const links = [...d.querySelectorAll('.film-chapter-nav a')];
assert.equal(links.length, 7);
for (let i=0; i<7; i++) {
 assert.equal(chapters[i].id, `film-chapter-${i+1}`);
 assert.equal(links[i].getAttribute('href'), `#${chapters[i].id}`);
 assert.ok(d.getElementById(chapters[i].getAttribute('aria-labelledby')));
 assert.deepEqual([...chapters[i].querySelectorAll('a[data-film]')].map(a=>a.dataset.film), expected[i]);
}
const cards = [...d.querySelectorAll('.film-shelf--chapters a[data-film]')];
assert.equal(new Set(cards.map(a=>a.dataset.film)).size, 47);
for (const a of cards) {
 assert.ok(fs.existsSync(a.getAttribute('href')), `missing ${a.href}`);
 assert.ok(a.querySelector('.film-prog') && Number(a.dataset.total)>0);
}
assert.equal(d.querySelectorAll('a[data-prog-lesson]').length,3);
assert.equal(d.querySelector('#film-chapter-3 .film-chapter-note'), null, 'p78-85 films are published in the shelf');
assert.equal(d.querySelector('#film-chapter-2 .film-chapter-note'), null, 'chapter 2 preview films are published in the shelf');
const p185Note = d.querySelector('#film-chapter-7 [data-open-question="185"]');
assert.ok(p185Note, 'the p185 open-ended forest question and sample answer stay visible in chapter 7');
assert.ok(p185Note.textContent.includes('پوشش جنگلی') && p185Note.textContent.includes('حفظ جنگل‌ها'));
assert.ok(p185Note.textContent.includes('پاسخ کامل') && p185Note.querySelector('a[href="games/math-film-miangin.html"]'), 'p196 is a related example, not the answer to p185');
assert.ok(p185Note.querySelector('details.film-open-answer summary')?.textContent.includes('پاسخ نمونه'));
assert.ok(p185Note.querySelector('details.film-open-answer')?.textContent.includes('آتش‌سوزی'));
assert.equal(p185Note.querySelector('a.film-open-answer__video')?.getAttribute('href'), 'games/math-film-p185-forest.html');
assert.ok(p185Note.querySelector('[data-p185-progress]'), 'the open-answer sample exposes its own progress state');
for(const id of ['reading38','reading102','reading156']) assert.equal(d.querySelectorAll(`a[data-film="${id}"]`).length, 1, `${id} reading card`);
console.log('PASS: film shelf chapters, order, links and progress hooks');
// Execute the actual progress updater independently of unrelated page scripts.
const updater = [...d.querySelectorAll('script')].map(s=>s.textContent).find(s=>s.includes("localStorage.getItem('hakim.mathfilm.v1')"));
assert.ok(updater, 'film progress updater exists');
const live = new JSDOM(html, {url:'https://example.test/math-learning.html', runScripts:'outside-only'});
live.window.localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({yadavari:{seen:true,n:3},markab:{seen:true,done:true},'p185-forest':{seen:{s00:1,s01:1},n:2,total:5}}));
live.window.eval(updater);
assert.equal(live.window.document.querySelector('[data-film="yadavari"] .film-prog').textContent, '۳ از ۲۰');
assert.equal(live.window.document.querySelector('[data-film="markab"] .film-prog').textContent, '✓ دیده شد');
assert.equal(live.window.document.querySelector('[data-p185-progress]').textContent, 'پیشرفت پاسخ نمونه: ۲ از ۵ بخش');
console.log('PASS: grouped film cards retain saved progress');
