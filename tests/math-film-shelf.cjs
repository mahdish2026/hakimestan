'use strict';
// Static DOM verifies ordering without relying on the browser to reorder cards.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const html = fs.readFileSync('math-learning.html', 'utf8');
const d = new JSDOM(html).window.document;
const expected = [
 ['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'],
 ['markab'], ['darsad','tarkib95','morur3'], ['taqaron','markazi','zavieh','chandzeli','morur4'],
 ['ashari','jamashari','tafriq','zarbashari','morur5'], ['lozi','mohit','hajm','ganjayesh','morur6'],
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
assert.equal(new Set(cards.map(a=>a.dataset.film)).size, 34);
for (const a of cards) {
 assert.ok(fs.existsSync(a.getAttribute('href')), `missing ${a.href}`);
 assert.ok(a.querySelector('.film-prog') && Number(a.dataset.total)>0);
}
assert.equal(d.querySelectorAll('a[data-prog-lesson]').length,3);
assert.match(d.querySelector('#film-chapter-3 .film-chapter-note').textContent, /۷۸ تا ۸۵/);
assert.match(d.querySelector('#film-chapter-2 .film-chapter-note').textContent, /بازبینی/);
console.log('PASS: film shelf chapters, order, links and progress hooks');
// Execute the actual progress updater independently of unrelated page scripts.
const updater = [...d.querySelectorAll('script')].map(s=>s.textContent).find(s=>s.includes("localStorage.getItem('hakim.mathfilm.v1')"));
assert.ok(updater, 'film progress updater exists');
const live = new JSDOM(html, {url:'https://example.test/math-learning.html', runScripts:'outside-only'});
live.window.localStorage.setItem('hakim.mathfilm.v1', JSON.stringify({yadavari:{seen:true,n:3},markab:{seen:true,done:true}}));
live.window.eval(updater);
assert.equal(live.window.document.querySelector('[data-film="yadavari"] .film-prog').textContent, '۳ از ۲۰');
assert.equal(live.window.document.querySelector('[data-film="markab"] .film-prog').textContent, '✓ دیده شد');
console.log('PASS: grouped film cards retain saved progress');
