'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const doc = new JSDOM(fs.readFileSync('math-learning.html','utf8')).window.document;
const cards = [...doc.querySelectorAll('.route-card')];
assert.equal(cards.length, 7);
for (let i=1; i<=7; i++) {
  const card=cards[i-1];
  assert.equal(card.querySelector('.route-main').getAttribute('href'), `#film-chapter-${i}`);
  assert.ok(doc.getElementById(`film-chapter-${i}`));
  const end=card.querySelector('.route-exam').getAttribute('href');
  assert.equal(end, `games/math-ch${i}-end.html`);
  assert.ok(fs.existsSync(end));
  assert.ok(doc.querySelector(`.ch-end-banner[data-chapter-end="ch${i}"]`));
}
assert.equal(doc.querySelectorAll('main.games-grid > a.game-card').length, 10);
const lobby = new JSDOM(fs.readFileSync('index.html','utf8')).window.document;
assert.match(lobby.querySelector('a.bento-card[href="math-learning.html"]').textContent, /۷ آزمون/);
const judges = new JSDOM(fs.readFileSync('judges.html','utf8')).window.document;
for (let i=1; i<=7; i++) assert.ok(judges.querySelector(`#school a[href="games/math-ch${i}-end.html"]`));
console.log('PASS: chapter route, original games, lobby and detailed introduction');
