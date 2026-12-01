// واژه‌ستان فارسی پنجم (۵ب): نقشهٔ سفر واژه‌ها، جلوه‌های حرکتی و سیم‌کشی صفحه
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const html = read('games/farsi5-vocab.html');
const sw = read('sw.js');

/* ۱) پیکربندی نقشه */
const win = {};
vm.runInNewContext(read('games/farsi5-vocab/trip.js'), { window: win, Math, String, Array, Object });
assert.ok(typeof win.VocabTrip === 'function', 'VocabTrip config factory is exported');
const cfg = win.VocabTrip({ info: () => ({}), open: () => {} });
assert.equal(cfg.stops.length, 18, 'start gate + 17 stations');
assert.equal(cfg.legs.length, 17, 'one carpet leg between consecutive stops');
assert.ok(cfg.legs.every((l) => l.v === 'carpet'), 'the flying carpet travels every leg');
assert.equal(cfg.stops[0].stage, null, 'first stop is the start gate');
const lessons = cfg.stops.slice(1).map((s) => s.lesson);
assert.deepEqual(lessons, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18], 'stations follow the book lessons that have vocabulary (L7 is a free lesson; 18 = bank)');
cfg.stops.slice(1).forEach((s) => assert.equal(s.stage, s.lesson - 1, 'stage number = lesson − 1 so the badge shows the lesson number'));
const [vx, vy, vw, vh] = cfg.vb;
cfg.stops.forEach((s) => assert.ok(s.x > vx + 20 && s.x < vx + vw - 20 && s.y > vy + 20 && s.y < vy + vh - 20, s.name + ' sits inside the map'));
for (let i = 0; i < cfg.stops.length; i++) for (let j = i + 1; j < cfg.stops.length; j++) {
  const a = cfg.stops[i], b = cfg.stops[j];
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 90, `stations ${a.name} and ${b.name} do not overlap`);
}
assert.ok(cfg.stops.every((s) => s.name.length <= 16), 'station tags stay short');
assert.ok(/<svg/.test(cfg.icon(17)) && /<svg/.test(cfg.icon(0)), 'every station has an icon (bank = treasure chest, fallback = book)');
assert.ok(cfg.base.length > 2000 && cfg.decor.length > 5000, 'map has a drawn landscape and animated decor');
assert.ok(/class="mht vzm"/.test(cfg.decor), 'decor uses the shared mht animation wrapper (reduced-motion aware)');
assert.equal(win.VocabTrip.CH.length, 7, 'six book chapters + the bank');

/* ۲) صفحه: بارگذاری فایل‌ها و قلاب‌ها */
for (const src of ['../js/hakim-trip.js', 'shahr-ghesseha/trip.js', 'farsi5-vocab/trip.js', 'farsi5-vocab/fx.js']) {
  assert.ok(html.includes(`<script src="${src}"></script>`), 'page loads ' + src);
}
assert.ok(html.indexOf('<script src="farsi5-vocab/trip.js">') < html.indexOf('<script src="farsi5-vocab/fx.js">'), 'map config loads before fx');
assert.ok(html.includes('href="../css/hakim-trip.css"') && html.includes('href="farsi5-vocab/fx.css"'), 'map and fx styles are linked');
assert.ok(html.includes('id="vzTripMount"'), 'lessons tab has the map mount');
assert.ok(/VocabFX\.answer\(!!isCorrect/.test(html), 'recordAnswer feeds the answer burst');
assert.ok(/VocabFX\.finish\(\{ percent, stars/.test(html), 'finishActiveGame triggers the stage-end celebration');
assert.ok(/VocabFX\.tab\(activeTab\)/.test(html), 'switchTab notifies fx');
assert.ok(/mapData: vocabMapData/.test(html) && /openLessonFromMap,/.test(html), 'App exposes the map bridge');
assert.ok(Buffer.byteLength(html) < 700 * 1024, 'page stays under the 700 KB budget');

/* ۳) پیش‌ذخیرهٔ آفلاین */
for (const f of ['./games/farsi5-vocab/fx.css', './games/farsi5-vocab/trip.js', './games/farsi5-vocab/fx.js', './games/shahr-ghesseha/trip.js', './js/hakim-trip.js', './css/hakim-trip.css']) {
  assert.ok(sw.includes(`'${f}'`), 'service worker precaches ' + f);
}

/* ۴) جلوه‌ها: آیکون ۹ بازی و کاهش حرکت */
const fx = read('games/farsi5-vocab/fx.js');
for (const k of ['mcq', 'match', 'memory', 'fillblank', 'bubbles', 'scramble', 'speed', 'millionaire', 'scale']) {
  assert.ok(new RegExp('\\b' + k + ": '").test(fx), 'animated icon for ' + k);
  assert.ok(html.includes(`App.startGame('${k}')`), 'game card exists for ' + k);
}
assert.ok(/prefers-reduced-motion/.test(fx) && /data-motion/.test(fx), 'fx checks reduced motion');
const css = read('games/farsi5-vocab/fx.css');
assert.ok(/@media \(prefers-reduced-motion: reduce\)/.test(css) && /html\[data-motion="reduced"\]/.test(css), 'fx.css turns animation off for reduced motion');
assert.ok(/aria-hidden/.test(fx), 'decorative layers are hidden from screen readers');
assert.ok(!/ستاره‌های ایستگاه.*درس ۱۸/.test(fx), 'bank is never called «درس ۱۸» in the map link');

console.log('farsi5-vocab motion: 17-station word map, animated icons, answer bursts and stage-end celebration OK');
