// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/hakim-play-motion.cjs
// «حرکت حین بازی» (HakimPlay) در چهار کارگاه کتاب: سفر مهربانی (وانت)، باغ آیه‌ها (پروانه)، قلمستان (قلم نی) و هم‌آواستان (کتاب).
// نوار منظرهٔ هر بازی با هر پیشرفت جلو می‌رود، پاسخ درست کلمهٔ تشویق و فوران نماد دارد، پاسخ نادرست فقط موجی نرم،
// و جشن پایان مرحله (HakimWorlds.celebrate) مسافرِ همان بازی را تا پرچم می‌برد. «کاهش حرکت» همهٔ جلوه‌ها را خاموش می‌کند.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const GAMES = [
  { id: 'hediyeh5-mehr', theme: 'mehr', rider: 'whl', mod: 't-drive', deco: 'sunset' },
  { id: 'quran5-bagh', theme: 'bagh', rider: 'wg', mod: 't-flap', deco: 'bagh' },
  { id: 'khat5-qalam', theme: 'qalam', rider: 'drop', mod: 't-write', deco: 'paper' },
  { id: 'farsi5-hamava', theme: 'hamava', rider: 'pg', mod: 't-page', deco: 'parchment' },
  { id: 'mahalle-hamdeli', theme: 'hamdeli', rider: 'whl', mod: 't-drive', deco: 'mahalle' },
  { id: 'shahr-ghesseha', theme: 'ghesseha', rider: 'rug', mod: 't-carpet', deco: 'story' }
];

function makeDom(reduce) {
  const dom = new JSDOM('<!doctype html><html dir="rtl"><body><main id="main"><nav class="hw-steps"><ol><li><button type="button" id="s1">۱</button></li></ol></nav><div id="act"><button type="button" id="opt">گزینه</button></div></main></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://hakim.test/games/x.html' });
  const w = dom.window;
  /* jsdom چیدمان ندارد؛ پهنای نوار را می‌دهیم تا مسیر و ایستگاه‌ها ساخته شوند */
  Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return 640; } });
  Object.defineProperty(w.HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return 92; } });
  w.matchMedia = (q) => ({ matches: !!reduce && /reduce/.test(q), addEventListener() {}, removeEventListener() {} });
  w.eval(read('js/hakim-play-motion.js'));
  w.eval(read('js/hakim-worlds.js'));
  return w;
}

(async () => {
  const src = read('js/hakim-play-motion.js');
  /* ۱) چهار منظره و مسافر تازه */
  for (const G of GAMES) {
    const w = makeDom(false);
    const sc = w.HakimPlay.scenes[G.theme];
    assert.ok(sc && sc.svg && sc.glyphs.length >= 4, `${G.theme}: scene with its own rider`);
    assert.ok(sc.svg.includes(`class="${G.rider}"`), `${G.theme}: rider has its animated part (${G.rider})`);
    assert.ok(Array.isArray(sc.praise) && sc.praise.length >= 3, `${G.theme}: themed praise words`);
    assert.equal(sc.deco, G.deco, `${G.theme}: scene deco`);
    assert.ok(src.includes(`.hk-pm[data-deco="${G.deco}"]`), `${G.theme}: deco is styled`);
    assert.ok(src.includes(`.hk-pm-rider.${G.mod}`), `${G.theme}: rider motion ${G.mod} is styled`);
  }
  assert.ok(src.includes("font: \"'QalamNastaliq'"), 'qalam glyphs use the Nastaliq font');
  assert.match(src, /\.hk-pm-rider\.moving\.t-drive \.whl\{animation-duration:\.32s\}/, 'van wheels spin faster while driving');

  /* ۲) نوار پیشرفت: بعد از گام‌های درس می‌نشیند و با هر پیشرفت جلو می‌رود */
  {
    const w = makeDom(false);
    const d = w.document;
    let done = 0;
    w.HakimPlay.track({ theme: 'bagh', after: '#main .hw-steps', progress: () => ({ done, total: 4, key: 'L1' }) });
    await wait(30);
    const band = d.querySelector('.hk-pm');
    assert.ok(band, 'band rendered');
    assert.equal(band.previousElementSibling.className, 'hw-steps', 'band sits right after the lesson steps');
    assert.equal(band.getAttribute('aria-hidden'), 'true', 'band is decorative');
    assert.equal(band.getAttribute('data-deco'), 'bagh');
    assert.ok(band.querySelector('.hk-pm-canal') && band.querySelectorAll('.hk-pm-cy').length === 4, 'chaharbagh canal and cypresses');
    assert.ok(band.querySelector('.hk-pm-rider.t-flap .wg'), 'butterfly rider with flapping wings');
    assert.equal(band.querySelector('.hk-pm-count').textContent, '۰ از ۴');
    done = 1;
    w.HakimPlay.answer(true, d.getElementById('opt'));
    await wait(40);
    assert.equal(band.querySelector('.hk-pm-count').textContent, '۱ از ۴', 'band advances after a solved activity');
    assert.equal(w.HakimPlay._active().streak, 1);
    w.HakimPlay.answer(false, d.getElementById('opt'));
    assert.equal(w.HakimPlay._active().streak, 0, 'wrong answer resets the streak');
    assert.ok(band.querySelector('.hk-pm-puff'), 'rider asks «؟» after a wrong answer');
  }

  /* ۳) پاسخ درست: فوران نماد + کلمهٔ تشویقِ همان بازی؛ پاسخ نادرست: موج نرم، بی‌نوشته */
  {
    const w = makeDom(false);
    const d = w.document;
    w.HakimPlay.track({ theme: 'mehr', after: '#main .hw-steps', progress: () => ({ done: 0, total: 5, key: 'L1' }) });
    await wait(20);
    /* jsdom اندازه ندارد؛ جای آخرین لمس کاربر جایگزین می‌شود */
    d.getElementById('opt').dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true, clientX: 200, clientY: 300 }));
    w.HakimPlay.answer(true);
    const fx = d.querySelector('.hk-pm-fx');
    assert.ok(fx, 'correct answer bursts from the last tap');
    assert.ok(fx.querySelectorAll('i').length >= 9, 'burst of theme glyphs');
    const em = fx.querySelector('em');
    assert.ok(em && w.HakimPlay.scenes.mehr.praise.includes(em.textContent), 'mehr praise word');
    assert.equal(em.style.left, '200px');
    fx.remove();
    w.HakimPlay.answer(false);
    const no = d.querySelector('.hk-pm-fx');
    assert.ok(no && no.querySelectorAll('b.no').length === 2, 'wrong answer = soft double ripple');
    assert.equal(no.querySelector('em'), null, 'no text and no judgement on a wrong answer');
    assert.equal(no.textContent.trim(), '');
  }

  /* ۴) قلمستان: نمادها و فوران با خط نستعلیق، کلمهٔ تشویق با قلم معمولی صفحه */
  {
    const w = makeDom(false);
    const d = w.document;
    w.HakimPlay.track({ theme: 'qalam', after: '#main .hw-steps', progress: () => ({ done: 0, total: 6, key: 'k1' }) });
    await wait(20);
    assert.match(d.querySelector('.hk-pm-glyph').getAttribute('style'), /QalamNastaliq/, 'band glyphs in Nastaliq');
    assert.equal(d.querySelector('.hk-pm').getAttribute('data-path'), 'ink', 'ink road on the mashq paper');
    d.getElementById('opt').dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 60 }));
    w.HakimPlay.answer(true);
    const fx = d.querySelector('.hk-pm-fx');
    assert.match(fx.querySelector('i').style.fontFamily, /QalamNastaliq/, 'burst glyphs in Nastaliq');
    assert.doesNotMatch(fx.querySelector('em').style.fontFamily || '', /QalamNastaliq/, 'praise stays readable (page font)');
  }

  /* ۵) کاهش حرکت: بدون فوران، بدون موج */
  {
    const w = makeDom(true);
    const d = w.document;
    w.HakimPlay.track({ theme: 'hamava', before: '#act', progress: () => ({ done: 0, total: 6, key: 'c1' }) });
    await wait(20);
    assert.ok(d.querySelector('.hk-pm'), 'band still shows progress with reduced motion');
    d.getElementById('opt').dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 60 }));
    w.HakimPlay.answer(true);
    w.HakimPlay.answer(false);
    assert.equal(d.querySelector('.hk-pm-fx'), null, 'no bursts or ripples with reduced motion');
  }

  /* ۶) جشن پایان مرحله: رژهٔ مسافر همان بازی، کاغذرنگیِ نمادها و جرقهٔ ستاره‌ها */
  for (const G of GAMES) {
    const w = makeDom(false);
    const d = w.document;
    w.HakimPlay.track({ theme: G.theme });
    const cur = w.HakimPlay.current();
    assert.equal(cur.theme, G.theme, `${G.theme}: current rider`);
    const wrap = w.HakimWorlds.celebrate({ key: 'k-' + G.theme, title: 'درس ۱: آزمون', stars: 3, onNext() {}, onMap() {} });
    assert.ok(wrap.classList.contains('hw-cel-' + G.theme), `${G.theme}: celebration knows the game`);
    const parade = wrap.querySelector('.hw-cel-parade');
    assert.ok(parade && parade.getAttribute('aria-hidden') === 'true', `${G.theme}: decorative parade`);
    assert.ok(parade.querySelector(`.hw-par-rider.${G.mod} [class="${G.rider}"], .hw-par-rider.${G.mod} .${G.rider}`), `${G.theme}: parade uses the game rider`);
    assert.equal(parade.querySelectorAll('.hw-par-g').length, 5, `${G.theme}: glyph trail`);
    assert.ok(parade.querySelector('.hw-par-flag'), `${G.theme}: finish flag`);
    assert.ok(wrap.querySelectorAll('.hw-cel-confetti i.g').length >= 8, `${G.theme}: themed glyph confetti`);
    assert.ok(wrap.querySelector('[data-act="next"]'), 'buttons still there');
    wrap.remove();
  }
  {
    /* بازی‌ای که HakimPlay ندارد همان جشن قبلی را می‌گیرد */
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true });
    dom.window.eval(read('js/hakim-worlds.js'));
    const wrap = dom.window.HakimWorlds.celebrate({ key: 'plain', title: 'ایستگاه ۱', stars: 2 });
    assert.equal(wrap.querySelector('.hw-cel-parade'), null, 'no parade without a rider');
    assert.equal(wrap.querySelectorAll('.hw-cel-confetti i.g').length, 0);
  }
  const wcss = read('css/hakim-worlds.css');
  assert.match(wcss, /\.hw-star\.on::after/, 'star sparks');
  assert.match(wcss, /@keyframes hwParade/, 'parade animation');
  assert.match(wcss, /prefers-reduced-motion: reduce\) \{\n  \.hw-star\.on::after, \.hw-par-g \{ display: none; \}/, 'parade respects reduced motion');

  /* ۷) سیم‌کشی در چهار بازی */
  const sw = read('sw.js');
  assert.ok(sw.includes("'./js/hakim-play-motion.js'"), 'engine precached');
  for (const G of GAMES) {
    const html = read(`games/${G.id}.html`);
    const app = read(`games/${G.id}/app.js`);
    const iPm = html.indexOf('../js/hakim-play-motion.js'), iApp = html.indexOf(`${G.id}/app.js`);
    assert.ok(iPm > 0 && iPm < iApp, `${G.id}: engine loads before app.js`);
    assert.ok(html.indexOf('../js/hakim-worlds.js') < iPm, `${G.id}: after hakim-worlds`);
    assert.ok(app.includes(`HakimPlay.track({\n    theme: '${G.theme}'`), `${G.id}: band tracked with its theme`);
    assert.ok(/window\.HakimPlay\?\.answer\(/.test(app), `${G.id}: answers reach HakimPlay`);
  }
  console.log('hakim-play-motion: OK');
})().catch((e) => { console.error(e); process.exit(1); });
