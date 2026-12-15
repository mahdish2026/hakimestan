// Run with: node tests/visit-tracker.cjs
// هر بازی دانش‌آموزی باید (۱) بازدیدش را به جدول «بازدیدها»ی پنل معلم بفرستد،
// (۲) نتایجش (answer/session) را به همان سرور بفرستد و (۳) در فیلتر/نام‌های پنل معلم شناخته شود.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const API = 'script.google.com/macros/s/AKfycbztmPYCnyvlIpAlwC68yp6mLbUHbGKy6TA0875h_RK3CIN9h1lG5Uk_vrG28P1LbYgE/exec';

const visit = read('js/hakim-visit.js');
assert.ok(visit.includes(API), 'hakim-visit.js must post to the Hakimestan API');
assert.match(visit, /action: 'logVisit'/);
assert.match(visit, /hk_no_stats/, 'visit tracker must honour the privacy opt-out');
assert.ok(read('sw.js').includes("'./js/hakim-visit.js'"), 'sw.js must precache js/hakim-visit.js');

// صفحه‌هایی که بازی دانش‌آموزی نیستند
const NOT_GAMES = new Set(['games/teacher.html', 'games/math-decimals-teacher.html']);
const files = execFileSync('git', ['ls-files', 'games/*.html'], { cwd: root, encoding: 'utf8' }).trim().split('\n')
  .filter((f) => !f.includes('lab2d-apps/') && !NOT_GAMES.has(f));
assert.ok(files.length >= 26, 'expected all student games, got ' + files.length);

const teacher = read('panels/teacher.html');
const gameNames = Object.fromEntries([...teacher.match(/const GAME_NAMES=\{([\s\S]*?)\};/)[1].matchAll(/'([a-z0-9-]+)':'([^']+)'/g)].map((m) => [m[1], m[2]]));
const pageNames = teacher.match(/const PAGE_NAMES\s*=\s*\{([\s\S]*?)\};/)[1];
const filterOpts = new Set([...teacher.match(/<select id="fGame">([\s\S]*?)<\/select>/)[1].matchAll(/<option value="([a-z0-9-]+)"/g)].map((m) => m[1]));

function sources(rel) {
  let src = read(rel);
  const loaded = new Set();
  const append = (r) => {
    if (!r.endsWith('.js') || loaded.has(r) || !fs.existsSync(path.join(root, r))) return;
    loaded.add(r);
    src += '\n' + read(r);
  };
  const dir = rel.replace(/\.html$/, '');
  const walk = (d) => { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const r = d + '/' + e.name; if (e.isDirectory()) walk(r); else append(r); } };
  if (fs.existsSync(path.join(root, dir))) walk(dir);
  for (const [, raw] of read(rel).matchAll(/<script\b[^>]*\bsrc=["']([^"']+\.js)(?:[?#][^"']*)?["']/gi)) {
    if (/^(?:[a-z]+:)?\/\//i.test(raw)) continue;
    const r = path.posix.normalize(raw.startsWith('/') ? raw.slice(1) : path.posix.join(path.posix.dirname(rel), raw));
    if (!r.startsWith('../')) append(r);
  }
  return src;
}

for (const rel of files) {
  const html = read(rel);
  const src = sources(rel);
  const tracked = html.includes('../js/hakim-visit.js') || /action:\s*'logVisit'/.test(src);
  assert.ok(tracked, `${rel}: no site visit tracker (load ../js/hakim-visit.js)`);
  const filmOnly = /\bfilmOnly:\s*true\b/.test(html);
  const reportsSession = /reportStage|saveSession|enqueue\('session'/.test(src);
  if (filmOnly) {
    const engine = read('games/riazi5/engine.js');
    assert.ok(engine.includes('if (FILM_ONLY && n === NSC)') && engine.includes('reportStage({ stage: (BOOK ?'), `${rel}: completed film view is not reported to the teacher panel`);
  } else {
    const reportsAnswer = /HakimCompanion|HC\(\)\?\.report|Hakim\.saveAnswer|\.saveAnswer\(|enqueue\('answer'/.test(src);
    assert.ok(reportsAnswer && reportsSession, `${rel}: results (answer + session) are not reported to the teacher panel`);
  }
  const ids = [...new Set([...src.matchAll(/(?:game_?[iI]d|GAME_ID|GAME|gameId)\s*[:=]\s*['"]([a-z0-9_-]+)['"]/g)].map((m) => m[1]))];
  assert.ok(ids.length, `${rel}: no game id found`);
  for (const id of ids) {
    assert.ok(gameNames[id], `teacher GAME_NAMES must name ${id} (${rel})`);
    assert.ok(filterOpts.has(id), `teacher results filter #fGame must offer ${id} (${rel})`);
  }
  assert.ok(pageNames.includes(`'${rel}':`), `teacher PAGE_NAMES must name ${rel} for the visits table`);
}
console.log(`visit tracker + teacher-panel reporting: ${files.length} student games OK`);
