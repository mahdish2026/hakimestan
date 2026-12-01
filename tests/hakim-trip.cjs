// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/hakim-trip.cjs
// «نقشهٔ سفر متحرک» (HakimTrip) در سه بازی مطالعات (ایران‌گرد کوچک، جهان‌گرد، سفر زیارتی) و سه کارگاه کتاب (سفر مهربانی، باغ آیه‌ها، قلمستان).
// وسیله از ایستگاهی به ایستگاه دیگر می‌رود، راه‌های قفل بسته می‌مانند، وضعیت سفر ذخیره می‌شود و
// رسیدن به ایستگاه تازه خودِ ایستگاه را باز می‌کند. (در jsdom حرکت پرشی است.)
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const GAMES = [
  { id: 'iran-geography', files: ['iran-map.js', 'art.js', 'data.js'], data: 'IranGardData', make: 'IranGeoTrip', start: false, vehicles: ['car', 'train', 'plane'] },
  { id: 'jahan-gard', files: ['world.js', 'art.js', 'data.js'], data: 'JahanData', make: 'JahanTrip', start: false, vehicles: ['rocket', 'plane', 'ship'] },
  { id: 'safar-ziarati', files: ['map.js', 'data.js', 'art.js'], data: 'SafarData', make: 'SafarTrip', start: true, vehicles: ['plane', 'camel', 'bus'] },
  /* سه کارگاه کتاب: ون مهربانی در شهر قصه‌ها، پروانه در چهارباغ و قلم نی روی برگ مذهّب */
  { id: 'hediyeh5-mehr', files: ['data.js', 'art.js'], data: 'MehrData', list: 'stops', make: 'MehrTrip', start: false, vehicles: ['van'] },
  { id: 'quran5-bagh', files: ['data.js'], data: 'BaghData', list: 'lessons', make: 'BaghTrip', start: false, vehicles: ['butterfly'] },
  { id: 'khat5-qalam', files: ['data.js'], data: 'QalamData', list: 'lessons', make: 'QalamTrip', start: false, vehicles: ['nib'] },
  /* محلهٔ همدلی: دوچرخه در کوچه‌های مارپیچ چهار درس */
  { id: 'mahalle-hamdeli', files: ['data.js', 'art.js'], data: 'HamdeliData', list: 'stations', make: 'HamdeliTrip', start: false, vehicles: ['bike'] },
  { id: 'shahr-ghesseha', files: ['data.js', 'art.js'], data: 'GhessehaData', list: 'stations', make: 'GhessehaTrip', start: false, vehicles: ['carpet'] }
];

(async () => {
  for (const G of GAMES) {
    const dom = new JSDOM('<!doctype html><html dir="rtl"><body><main id="m"></main></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://hakim.test/games/' + G.id + '.html' });
    const w = dom.window;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    for (const f of G.files) w.eval(read(`games/${G.id}/${f}`));
    w.eval(read('js/hakim-trip.js'));
    w.eval(read(`games/${G.id}/trip.js`));
    const D0 = w[G.data];
    const D = G.list ? { stages: D0[G.list].map((u) => ({ id: u.id || 'L' + u.n, title: u.title, topic: u.title, pages: '' })) } : D0;
    assert.ok(w.HakimTrip && typeof w[G.make] === 'function', `${G.id}: trip config is exposed`);

    /* وضعیت ساختگی: ایستگاه‌ها به‌ترتیب باز می‌شوند */
    const done = new Set();
    const seen = new Set();
    const calls = { open: [], locked: [], toast: [] };
    const info = (i) => ({
      locked: i > 0 && !done.has(i - 1) && !seen.has(i),
      seen: seen.has(i), solved: done.has(i) ? 3 : 0, total: 3, stars: done.has(i) ? 3 : 0, won: done.has(i),
      title: D.stages[i].title, topic: D.stages[i].topic, pages: D.stages[i].pages
    });
    const ctx = { stages: D.stages, info, open: (i) => { calls.open.push(i); seen.add(i); }, tone() {}, sound: () => false, toast: (m) => calls.toast.push(m), lockedNotice: (i) => calls.locked.push(i) };
    const cfg = w[G.make](ctx);

    /* ── هندسه ── */
    const off = G.start ? 1 : 0;
    assert.equal(cfg.stops.length, D.stages.length + off, `${G.id}: one map stop per station${G.start ? ' + start city' : ''}`);
    assert.equal(cfg.legs.length, cfg.stops.length - 1, `${G.id}: a road between consecutive stops`);
    cfg.stops.forEach((s, i) => {
      assert.equal(s.stage, i - off < 0 ? null : i - off, `${G.id}: stop ${i} maps to the right station`);
      assert.ok(s.name && s.name.length >= 2, `${G.id}: stop ${i} has a place name`);
      const [x, y, W, H] = cfg.vb;
      assert.ok(s.x > x + 10 && s.x < x + W - 10 && s.y > y + 10 && s.y < y + H - 10, `${G.id}: stop ${s.name} lies inside the visible map`);
      cfg.stops.forEach((t, j) => { if (j > i) assert.ok(Math.hypot(s.x - t.x, s.y - t.y) >= 30, `${G.id}: pins ${s.name} and ${t.name} must not overlap`); });
    });
    for (const v of G.vehicles) assert.ok(cfg.legs.some((l) => l.v === v), `${G.id}: travels by ${v}`);
    cfg.legs.forEach((l) => assert.ok(w.HakimTrip.VEH[l.v], `${G.id}: known vehicle ${l.v}`));

    const trip = w.HakimTrip.create(cfg);
    trip._samp.forEach((s, k) => {
      assert.ok(s.L > 20, `${G.id}: road ${k} has a length`);
      const a = s.at(0), b = s.at(1);
      assert.ok(Math.hypot(a[0] - cfg.stops[k].x, a[1] - cfg.stops[k].y) < 0.5 && Math.hypot(b[0] - cfg.stops[k + 1].x, b[1] - cfg.stops[k + 1].y) < 0.5, `${G.id}: road ${k} joins its two stops`);
    });

    /* ── HTML و دسترس‌پذیری ── */
    const main = w.document.getElementById('m');
    main.innerHTML = trip.render();
    trip.mount(main);
    const svg = main.querySelector('#htSvg');
    assert.equal(svg.getAttribute('role'), 'group', `${G.id}: map is a labelled group`);
    assert.ok(svg.getAttribute('aria-label'), `${G.id}: map has a label`);
    const pins = [...main.querySelectorAll('.ht-stop')];
    assert.equal(pins.length, cfg.stops.length);
    for (const p of pins) {
      assert.equal(p.getAttribute('role'), 'button');
      assert.equal(p.getAttribute('tabindex'), '0');
      assert.ok(p.getAttribute('aria-label').length > 5, `${G.id}: every stop is named for screen readers`);
    }
    assert.equal(main.querySelectorAll('.ht-veh-skin:not([hidden])').length, 1, `${G.id}: exactly one vehicle skin visible`);
    assert.equal(main.querySelectorAll('.ht-road').length, cfg.legs.length);
    assert.ok(main.querySelectorAll('.ht-road.is-locked').length >= cfg.legs.length - 1, `${G.id}: roads ahead start locked`);
    assert.ok(main.querySelector('#htCard').textContent.trim().length > 10, `${G.id}: side card shows the current stop`);

    const click = (i) => main.querySelector(`[data-ht-stop="${i}"]`).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    const KEY = 'hakim.trip.' + G.id;

    /* ایستگاه قفل ← بوق و پیام، وسیله حرکت نمی‌کند */
    click(off + 2);
    await wait(10);
    assert.equal(trip.at, 0, `${G.id}: cannot drive to a locked stop`);
    assert.deepEqual(calls.locked, [2], `${G.id}: locked stop explains what to do`);

    if (G.start) {
      /* سفر زیارتی: از تهران به ایستگاه ۱ */
      click(1);
      await wait(1000);
      assert.equal(trip.at, 1, 'safar: the plane flies from Tehran to Mecca');
      assert.deepEqual(calls.open, [0], 'safar: arriving at a new station opens it');
    } else {
      /* ایستگاه فعلی ← باز کردن مستقیم */
      click(0);
      assert.deepEqual(calls.open, [0], `${G.id}: tapping the current stop opens it`);
    }

    /* ایستگاه اول کامل ← راه بعدی باز و آسفالت می‌شود */
    done.add(0);
    main.innerHTML = trip.render();
    trip.mount(main);
    assert.ok(main.querySelector(`[data-ht-road="${off}"]`).classList.contains('is-open'), `${G.id}: next road opens after winning`);
    assert.ok(main.querySelector(`[data-ht-stop="${off + 1}"]`).classList.contains('is-next'), `${G.id}: next stop pulses`);
    assert.equal(JSON.parse(w.localStorage.getItem(KEY)).paved, off + 1, `${G.id}: paved roads are remembered`);
    calls.open.length = 0;
    await trip.goNext();
    await wait(1000);
    assert.equal(trip.at, off + 1, `${G.id}: «continue» drives to the next stop`);
    assert.deepEqual(calls.open, [1], `${G.id}: new station opens on arrival`);
    assert.equal(JSON.parse(w.localStorage.getItem(KEY)).at, off + 1, `${G.id}: vehicle position is saved`);

    /* برگشت به ایستگاه قبلی آزاد است */
    click(off);
    await wait(50);
    assert.equal(trip.at, off, `${G.id}: can drive back to an earlier stop`);

    /* بازسازی ← وسیله همان‌جا پارک است */
    const trip2 = w.HakimTrip.create(w[G.make](ctx));
    main.innerHTML = trip2.render();
    trip2.mount(main);
    assert.equal(trip2.at, off, `${G.id}: trip state survives a reload`);
    w.close();
  }

  /* ── اتصال به بازی‌ها، صفحه‌ها و کش آفلاین ── */
  const sw = read('sw.js');
  for (const a of ['./js/hakim-trip.js', './css/hakim-trip.css']) assert.ok(sw.includes(`'${a}'`), 'precache ' + a);
  for (const G of GAMES) {
    const html = read(`games/${G.id}.html`);
    assert.ok(html.includes('href="../css/hakim-trip.css"'), `${G.id}.html loads trip css`);
    const iT = html.indexOf('src="../js/hakim-trip.js"'), iC = html.indexOf(`src="${G.id}/trip.js"`), iA = html.indexOf(`src="${G.id}/app.js"`);
    assert.ok(iT > 0 && iC > iT && iA > iC, `${G.id}.html loads engine → config → app`);
    assert.ok(sw.includes(`'./games/${G.id}/trip.js'`), `precache ${G.id}/trip.js`);
    const app = read(`games/${G.id}/app.js`);
    assert.match(app, /function makeTrip\(\)/, `${G.id}: app builds the trip`);
    assert.match(app, /trip\.render\(\)/, `${G.id}: home renders the trip map`);
    assert.match(app, /trip\.mount\(main\)/, `${G.id}: home mounts the trip map`);
    assert.match(app, /trip\.goNext\(\)/, `${G.id}: «continue» button drives`);
  }
  /* وسیله‌های تازه و گزینه‌های پیکربندی موتور */
  const engine = read('js/hakim-trip.js');
  for (const k of ['van', 'butterfly', 'nib', 'bike', 'carpet']) assert.match(engine, new RegExp('\\b' + k + ': \\{'), 'engine has the ' + k + ' vehicle');
  for (const opt of ['cfg.hint', 'cfg.again', 'cfg.status', 'cfg.clouds']) assert.ok(engine.includes(opt), 'engine supports ' + opt);
  assert.ok(!/fa\(s?\.?stage \+ 1\)\} · /.test(engine), 'no «·» right after a Persian number (reads like ۰)');
  /* سفر چندایستگاهی کوتاه و بی‌توقف است */
  assert.match(engine, /2\.4 \/ n/, 'multi-stop trips are compressed');
  /* قلمستان حرف‌ها را با قلم نستعلیق می‌نویسد (style، چون CSS نقشه font-family را inherit می‌کند) */
  assert.match(read('games/khat5-qalam/trip.js'), /style="font-family:\$\{NAS\}"/, 'qalam letters use the Nastaliq font via inline style');
  console.log('hakim-trip: all checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
