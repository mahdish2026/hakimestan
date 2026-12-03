// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/safar-ziarati.cjs
// «سفر زیارتی» — مطالعات اجتماعی پنجم، درس ۱۴ «سفر حج» (ص ۹۲ تا ۹۶)، درس ۱۵ «مدینه، شهر پیامبر» (ص ۹۷ تا ۹۹)،
// درس ۱۶ «سفر به کربلا (۱)» (ص ۱۰۰ تا ۱۰۲) و درس ۱۷ «سفر به کربلا (۲)» (ص ۱۰۳ تا ۱۰۷).
// هر ایستگاه: ماجراجویی حرکتی ← دو مأموریت صحنه‌ای ← چالش امتحان (آرکید سؤالی). نقشه‌ها از دادهٔ آزاد Natural Earth ساخته شده‌اند.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const G = 'games/safar-ziarati/';

function load(rels, name) {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox.window;
  vm.createContext(sandbox);
  for (const rel of [].concat(rels)) vm.runInContext(read(rel), sandbox, { filename: rel });
  assert.ok(sandbox.window[name], `${rels} must expose ${name}`);
  return sandbox.window[name];
}

// ---- 1) نقشه، داده و درس‌ها مطابق کتاب ---------------------------------------
const M = load(G + 'map.js', 'SafarMap');
assert.match(M.credit, /Natural Earth/, 'map data credit');
for (const f of ['arabia', 'iraq']) {
  assert.ok(M[f].W > 400 && M[f].H > 400 && M[f].proj && Number.isFinite(M[f].proj.k), f + ': frame + projection');
  for (const k of ['saudi', 'iraq', 'iran', 'kuwait', 'jordan', 'syria', 'turkey']) assert.ok(String(M[f].land[k] || '').startsWith('M'), `${f}: country path ${k}`);
}

const D = load(G + 'data.js', 'SafarData');
const IDS = ['hajj', 'qibla', 'mecca', 'hijrat', 'madineh', 'iraq', 'iraqlife', 'najaf', 'karbala'];
assert.equal(JSON.stringify(D.stages.map((s) => s.id)), JSON.stringify(IDS), 'nine stations in book order');
assert.equal(JSON.stringify(D.stages.map((s) => s.part)), JSON.stringify([14, 14, 14, 15, 15, 16, 16, 17, 17]), 'stations follow lessons 14–17');
for (const s of D.stages) {
  for (const f of ['id', 'title', 'topic', 'badge', 'pages']) assert.ok(s[f], `${s.id}: ${f}`);
  const L = s.lesson;
  for (const f of ['story', 'missionA', 'rule', 'missionB', 'trap']) assert.ok(String(L[f] || '').length > 20, `${s.id}: lesson.${f} too short`);
  assert.ok(Array.isArray(L.points) && L.points.length >= 2 && L.points.length <= 5, `${s.id}: 2–5 key points (only the important parts)`);
}
// رویدادهای خط زمان با سال هجری کتاب
const yr = Object.fromEntries(D.timeline.map((e) => [e.id, e.year]));
assert.equal(JSON.stringify(yr), JSON.stringify({ hijrat: 0, fath: 8, rehlat: 11, ali: 35, shahadat: 40, ashura: 61 }), 'hijri timeline years');
assert.equal(D.caliphs.map((c) => c.id).join(','), 'abubakr,omar,osman,ali', 'four caliphs in order');
assert.equal(D.siffin.length, 11, 'Siffin chain like worksheet 16');
assert.equal(JSON.stringify(D.siffin.map((x) => x.n)), JSON.stringify([...Array(11)].map((_, i) => i + 1)));

const bank = JSON.stringify(D) + ['art.js', 'scenes.js', 'scenes2.js', 'arcade.js'].map((f) => read(G + f)).join('');
for (const fact of ['جده', 'مسجدالحرام', 'شبه‌جزیره', 'طواف', 'جنوب غربی', 'قبله‌نما', 'حرا', 'بعثت', 'حبشه', 'شعب ابی‌طالب',
  'یثرب', 'مدینة‌النبی', 'بدر', 'خندق', 'ابوسفیان', '۶۳', 'دجله', 'فرات', 'اروندرود', 'کارون', 'بغداد', 'کاظمین', 'سامرا',
  'سومر', 'آشور', 'خرما', 'نفت', 'المطبّک', 'غدیر', 'صفین', 'عمروعاص', 'ابوموسی', 'خوارج', 'نهروان', 'کوفه',
  'بین‌الحرمین', 'یزید', 'عاشورا', 'اربعین', 'موکب']) {
  assert.ok(bank.includes(fact), 'book fact present: ' + fact);
}
// ادعاهای نادرست (خلاف کتاب) نباید جایی بیایند
for (const bad of [/پایتخت عراق (کربلا|نجف)/, /قبله.{0,12}(جنوب شرقی|شمال غربی) (است|ایران)/, /عاشورا.{0,20}سال ۴۰/, /فتح مکه.{0,20}خونین/]) {
  assert.ok(!bad.test(JSON.stringify(D)), 'no wrong claim: ' + bad);
}

const A = load([G + 'map.js', G + 'art.js'], 'SafarArt');
assert.equal(A.DIRS.find((d) => d.name === 'جنوب غربی').deg, 225, 'qibla direction is south-west (225°)');
for (const id of IDS) assert.ok(/^<svg/.test(A.icon(id)), id + ': dedicated SVG station icon');
const holy = Object.keys(A.CITIES).filter((k) => A.CITIES[k].holy).sort().join(',');
assert.equal(holy, ['karbala', 'kazimayn', 'mecca', 'medina', 'najaf', 'samarra'].sort().join(','), 'holy cities of the book');
assert.ok(!A.CITIES.baghdad.holy, 'Baghdad is the capital, not a holy-city dot');
// شهرها درون قاب نقشهٔ خودشان می‌افتند (بازرسی تصویرسازی)
const inside = (f, k) => { const [x, y] = A.P(f, A.CITIES[k].lat, A.CITIES[k].lon); return x > 0 && y > 0 && x < M[f].W && y < M[f].H; };
for (const k of ['mecca', 'medina', 'jeddah', 'tehran', 'tabriz', 'mashhad', 'bandarabbas']) assert.ok(inside('arabia', k), k + ' inside arabia frame');
for (const k of ['baghdad', 'karbala', 'najaf', 'samarra', 'kazimayn', 'basra', 'mosul']) assert.ok(inside('iraq', k), k + ' inside iraq frame');
const [mx, my] = A.P('arabia', A.CITIES.mecca.lat, A.CITIES.mecca.lon);
for (const k of ['tabriz', 'tehran', 'mashhad', 'bandarabbas']) {
  const [x, y] = A.P('arabia', A.CITIES[k].lat, A.CITIES[k].lon);
  assert.ok(mx < x && my > y, k + ': Mecca lies to the south-west on the map');
}

// ---- 2) صحنه‌های متحرک ساخته می‌شوند و قابل حل‌اند ---------------------------
{
  const dom = new JSDOM('<!doctype html><html dir="rtl"><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); // حرکت کم
  for (const f of ['map.js', 'data.js', 'art.js', 'scenes.js', 'scenes2.js']) w.eval(read(G + f));
  const S = w.SafarScenes;
  assert.equal(JSON.stringify(Object.keys(S.kinds).sort()), JSON.stringify([...IDS].sort()), 'every station has a scene');
  for (const kind of IDS) {
    for (const mode of [0, 1]) {
      const el = w.document.createElement('div');
      w.document.body.appendChild(el);
      const api = S.mount(el, kind, mode, { sound() {}, mission() {} });
      assert.ok(el.querySelector('.jg-scene'), `${kind}/${mode}: scene frame`);
      assert.ok(el.querySelector('svg'), `${kind}/${mode}: SVG art`);
      assert.ok(el.querySelector('button, [role="button"], [tabindex="0"]'), `${kind}/${mode}: interactive`);
      assert.ok(el.querySelector('.jg-checks li'), `${kind}/${mode}: mission checklist`);
      assert.ok(el.querySelector('[aria-live]'), `${kind}/${mode}: live feedback for screen readers`);
      assert.ok(!/undefined|NaN/.test(el.innerHTML.replace(/aria-[a-z]+="[^"]*"/g, '')), `${kind}/${mode}: no broken values`);
      api?.destroy?.();
      el.remove();
    }
  }
  w.setTimeout = (fn) => { fn(); return 0; };
  const click = (n) => n.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  // قبله‌یاب: در هر سه شهر فقط «جنوب غربی» پذیرفته می‌شود
  {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let finished = 0;
    S.mount(el, 'qibla', 0, { sound() {}, mission: () => finished++ });
    click(el.querySelector('#szQOk'));
    assert.equal(el.querySelectorAll('.jg-checks li.on').length, 0, 'the starting needle is not the qibla');
    for (const b of el.querySelectorAll('[data-city-pick]')) {
      click(b);
      for (let k = 0; k < 8; k++) {
        const before = el.querySelectorAll('.jg-checks li.on').length;
        click(el.querySelector('#szQOk'));
        if (el.querySelectorAll('.jg-checks li.on').length > before) { assert.match(el.querySelector('#szQnRead').textContent, /جنوب غربی/); break; }
        click(el.querySelector('#szRotR'));
      }
    }
    assert.equal(el.querySelectorAll('.jg-checks li.on').length, 3, 'qibla found in Tabriz, Mashhad and Bandar Abbas');
    assert.equal(finished, 1, 'mission completes exactly once');
    el.remove();
  }
  // کارت‌پستال‌های عراق: هر کارت فقط در سبد درست می‌نشیند
  {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let finished = 0, wrong = 0;
    S.mount(el, 'iraqlife', 0, { sound: (k) => { if (k === 'err') wrong++; }, mission: () => finished++ });
    let guard = 0;
    while (el.querySelector('.sz-chip:not(.is-gone)') && guard++ < 60) {
      const chip = el.querySelector('.sz-chip:not(.is-gone)');
      for (const bin of el.querySelectorAll('[data-drop]')) {
        if (chip.getAttribute('aria-pressed') !== 'true') click(chip);
        click(bin);
        if (chip.classList.contains('is-gone') || !chip.isConnected) break;
      }
    }
    assert.ok(wrong > 0, 'wrong bins are refused with feedback');
    assert.equal(el.querySelectorAll('.jg-checks li.on').length, el.querySelectorAll('.jg-checks li').length, 'all postcards sorted');
    assert.equal(finished, 1, 'sorting mission completes once');
  }
  dom.window.close();
}

// ---- 3) بازی‌های ایستگاه (آرکید) -------------------------------------------
{
  const dom = new JSDOM('<!doctype html><div id="g"></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.setTimeout = (fn) => { fn(); return 0; };
  for (const f of ['map.js', 'data.js', 'art.js', 'arcade.js']) w.eval(read(G + f));
  const AR = w.SafarArcade;
  assert.equal(JSON.stringify([...AR.ids].sort()), JSON.stringify([...IDS].sort()), 'every station has its own game');
  for (const id of AR.ids) {
    const GM = AR.GAMES[id];
    assert.ok(GM.title && GM.rule.length > 30, id + ': game title and rule');
    for (let r = 0; r < 300; r++) {
      const q = GM.gen(r % 8);
      assert.ok(q.prompt && q.explain && Array.isArray(q.options) && q.options.length >= 2, id + ': question shape');
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, id + ': answer index');
      assert.equal(new Set(q.options).size, q.options.length, id + ': options are distinct ' + q.options.join(' / '));
      assert.ok(!/NaN|undefined|Infinity/.test(q.prompt + q.explain + q.options.join('') + (q.visual || '')), id + ': no broken values');
    }
  }
  const play = (stage, wrongAt) => {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let result = null;
    const sounds = [];
    const api = AR.mount(el, stage, { sound: (k) => sounds.push(k), onFinish: (r) => (result = r), extra: () => [{ label: 'نقشه', fn: () => {} }] });
    el.querySelector('#arStart').click();
    for (let round = 0; round < 8 && !result; round++) {
      assert.ok(el.querySelector('#arQ').textContent.length > 3, stage.id + ': question visible');
      const btns = [...el.querySelectorAll('[data-ans]')];
      const right = btns.findIndex((b) => b.dataset.ans === String(AR._last?.answer));
      (wrongAt.includes(round) ? btns[(right + 1) % btns.length] : btns[right]).click();
      if (wrongAt.includes(round)) { assert.ok(el.querySelector('#arExplain').textContent.length > 15, stage.id + ': wrong answers get an explanation'); el.querySelector('#arGo').click(); }
    }
    api.destroy();
    return { result, sounds, el };
  };
  for (const s of D.stages) {
    const win = play(s, []);
    assert.ok(win.result && win.result.won && win.result.stars === 3 && win.result.correct === 8, s.id + ': a perfect run wins with 3 stars');
    assert.ok(win.el.querySelector('.ar-chest.is-open') && win.el.querySelectorAll('.ar-star.on').length === 3, s.id + ': chest opens, 3 stars');
    assert.ok(win.sounds.includes('coin') && win.sounds.includes('fanfare'), s.id + ': game sounds');
  }
  const lose = play(D.stages[4], [0, 1, 2]);
  assert.ok(lose.result && !lose.result.won && lose.el.querySelector('.ar-end.is-lose'), 'three mistakes end the game');
  dom.window.close();
}

// ---- 3b) ماجراجویی‌های حرکتی (SafarPlay): یک ربات بازیکن هر ۹ بازی را می‌برد ---------
{
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  let seed = 7;
  w.Math.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (const f of ['map.js', 'data.js', 'art.js', 'play.js']) w.eval(read(G + f));
  const SP = w.SafarPlay;
  assert.equal(JSON.stringify([...SP.ids].sort()), JSON.stringify([...IDS].sort()), 'every station has its own action game');
  const has = (s, c) => s.el.classList.contains(c);
const BOTS = {
    hajj(api) {
      const g = api.sprites;
      const p = api._ctx.pointer;
      const player = g.find((s) => has(s, 'sp-player'));
      if (!player) return;
      if (player.el.innerHTML.includes('sz-plane')) {
        // پرواز: امن‌ترین ارتفاع
        let best = 40, bestScore = -1e9;
        for (let y = 12; y <= 72; y += 3) {
          let sc = -Math.abs(y - player.y) * 0.05;
          for (const o of g) if (o.bad !== undefined && o.x > 70 && o.x < 150) { const d = Math.abs(o.y - y); if (o.bad) sc -= d < 15 ? (15 - d) * 4 : 0; else sc += d < 6 ? 2 : 0; }
          if (sc > bestScore) { bestScore = sc; best = y; }
        }
        p.down = true; p.has = true; p.y = best; p.x = 128;
      } else if (player.el.innerHTML.includes('sz-bus')) {
        const ys = [58, 75, 91];
        let best = 1, bs = -1e9;
        ys.forEach((y, i) => { let sc = -Math.abs(y - player.y) * 0.01; for (const o of g) if (o.lane === y && o.x > 80 && o.x < 140) sc += o.bad ? -10 : 1; if (sc > bs) { bs = sc; best = i; } });
        p.down = true; p.has = true; p.y = ys[best];
      } else { p.down = false; api.press('act'); }
    },
    qibla(api) {
      const g = api.state.game;
      if (Math.abs(((g.rel - 225 + 540) % 360) - 180) < 4) api.press('act');
    },
    mecca(api) {
      const g = api.sprites;
      const ter = g.find((s) => s.el.innerHTML.includes('#b45309') && has(s, 'sp-player'));
      if (ter) {
        const t = g.find((s) => has(s, 'sp-good'));
        const p = api._ctx.pointer;
        if (t) { p.down = true; p.x = t.x; p.y = t.y; }
        return;
      }
      const beam = g.find((s) => has(s, 'sp-beamwrap'));
      for (const s of g) if (has(s, 'sp-peep') && !s.offer && (!beam || Math.abs(beam.x - s.x) > 22)) { api.tap(s.x, s.y); break; }
    },
    hijrat(api) {
      const g = api.sprites;
      const p = api._ctx.pointer;
      const camel = g.find((s) => has(s, 'sp-player') && s.el.innerHTML.includes('sz-camel'));
      const st = api.state.game;
      if (!camel && !g.some((s) => s.el.innerHTML.includes('sp-block'))) { api.press('act'); return; }
      if (camel) {
        const ys = [58, 75, 91];
        const gates = g.filter((s) => s.el.innerHTML.includes('sp-gate'));
        const okG = gates.find((x) => x.ok);
        let best = 1, bs = -1e9;
        ys.forEach((y, i) => { let sc = -Math.abs(y - camel.y) * 0.01 + (okG && okG.lane === y ? 5 : 0); for (const o of g) if (o.lane === y && o.x > 80 && o.x < 140) sc += o.kind === 'water' ? 1 : -10; if (sc > bs) { bs = sc; best = i; } });
        p.down = true; p.has = true; p.y = ys[best];
        return;
      }
      p.down = false;
      const blocks = g.filter((s) => s.el.innerHTML.includes('sp-block'));
      if (blocks.length >= 2) {
        const cur = blocks[blocks.length - 1], top = blocks[blocks.length - 2];
        if (Math.abs(cur.x - top.x) < 1.2) api.press('act');
      }
      void st;
    },
    madineh(api) {
      const g = api.sprites;
      const idols = g.filter((s) => has(s, 'sp-idol'));
      if (idols.length || g.some((s) => has(s, 'sp-kaaba-big'))) { if (idols[0]) api.tap(idols[0].x, idols[0].y); return; }
      // مار: BFS روی شبکه
      const cell = (s) => [Math.round((s.x - 5) / 10), Math.round((s.y - 5) / 10)];
      const head = g.find((s) => has(s, 'sp-player'));
      if (!head) return;
      const people = g.filter((s) => !has(s, 'sp-player') && !has(s, 'sp-good') && s.c === undefined && s.el.innerHTML.includes('sz-person'));
      const targets = g.filter((s) => s.c !== undefined);
      const tgt = targets.find((s) => s.el.innerHTML.includes('مکه')) || targets.find((s) => s.el.innerHTML.includes('ابوسفیان')) || targets.find((s) => has(s, 'sp-shield')) || targets.find((s) => has(s, 'sp-good'));
      if (!tgt) return;
      const [hc, hr] = cell(head);
      const blocked = new Set(people.slice(0, -1).map((s) => cell(s).join(',')));
      const goal = tgt.c + ',' + tgt.r;
      const q = [[hc, hr, null]], seen = new Set([hc + ',' + hr]);
      let first = null;
      while (q.length) {
        const [c, r, f] = q.shift();
        if (c + ',' + r === goal) { first = f; break; }
        for (const [dc, dr, k] of [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']]) {
          const nc = c + dc, nr = r + dr, key = nc + ',' + nr;
          if (nc < 0 || nr < 0 || nc >= 16 || nr >= 10 || seen.has(key) || blocked.has(key)) continue;
          seen.add(key); q.push([nc, nr, f || k]);
        }
      }
      if (first) api.press(first);
    },
    iraq(api) {
      const g = api.sprites;
      const p = api._ctx.pointer;
      const drone = g.find((s) => has(s, 'sp-drone'));
      const next = g.find((s) => has(s, 'sp-next'));
      if (next) { p.down = true; p.x = next.x; p.y = next.y; return; }
      const ban = api.el.querySelector('#spBanner');
      if (!ban.classList.contains('is-on') || !ban.className.includes('is-q')) { p.down = false; return; }
      const t = ban.textContent;
      const A = api.w.SafarArt;
      const id = /پایتخت/.test(t) ? 'baghdad' : /امام علی/.test(t) ? 'najaf' : /بین‌الحرمین/.test(t) ? 'karbala' : /نفت/.test(t) ? 'kirkuk' : /کاظمین/.test(t) ? 'kazimayn' : /سامرا/.test(t) ? 'samarra' : null;
      if (!id) return;
      const f = A.MAP.iraq, k = Math.min(160 / f.W, 100 / f.H), ox = (160 - f.W * k) / 2, oy = (100 - f.H * k) / 2;
      const [x, y] = A.P('iraq', A.CITIES[id].lat, A.CITIES[id].lon);
      const tx = ox + x * k, ty = oy + y * k;
      p.down = true; p.x = tx; p.y = ty;
      if (Math.hypot(drone.x - tx, drone.y - ty) < 1.5) { p.down = false; api.press('act'); }
    },
    iraqlife(api) {
      const g = api.sprites;
      const p = api._ctx.pointer;
      const pot = g.find((s) => has(s, 'sp-player'));
      const heat = parseFloat(api.el.querySelector('.sp-thermo i').style.height) || 0;
      const orderNeeds = [...api.el.querySelectorAll('.sp-order i:not(.ok)')].map((i) => i.title);
      const NAMES = { meat: 'گوشت', rice: 'برنج', flour: 'آرد', oilc: 'روغن', sugar: 'شکر', date: 'خرما', sesame: 'کنجد' };
      const want = (s) => s.kind === 'water' ? heat > 45 : s.kind === 'barrel' ? true : orderNeeds.includes(NAMES[s.kind]);
      const falling = g.filter((s) => s.kind && s.y < 86).sort((a, b) => b.y - a.y);
      const danger = falling.filter((s) => !want(s) && s.y > 62);
      const goal = falling.find((s) => want(s) && Math.abs(s.x - pot.x) / 110 < (86 - s.y) / s.vy + 0.05);
      let tx = goal ? goal.x : pot.x;
      for (const d of danger) if (Math.abs(d.x - tx) < 13) tx = d.x + (tx >= d.x ? 14 : -14);
      p.down = true; p.x = Math.max(16, Math.min(144, tx));
    },
    najaf(api) {
      const g = api.sprites;
      const R = [['غسل زیارت', 'وضو', 'نماز در حرم'], ['ابوبکر', 'عمر', 'عثمان', 'امام علی (ع)'], ['قرآن‌ها بر سر نیزه', 'انتخاب دو نماینده', 'فریب ابوموسی', 'تشکیل خوارج', 'جنگ نهروان']];
      const lan = g.filter((s) => has(s, 'sp-lantern'));
      if (!lan.length) return;
      const texts = lan.map((l) => l.el.querySelector('.sp-lantern-t').textContent);
      const list = R.find((r) => texts.every((t) => r.includes(t)));
      const nextName = list.find((n) => texts.includes(n));
      const L = lan[texts.indexOf(nextName)];
      if (L.y > 4 && L.y < 96 && !api._cool) { api.tap(L.x, L.y); api._cool = 6; }
      if (api._cool) api._cool--;
    },
    karbala(api) {
      const g = api.sprites;
      const cur = g.find((s) => has(s, 'sp-spr') && s.state === 'wait');
      if (cur && !api._cool) { api.press(cur.need.k); api._cool = 10; }
      if (api._cool) api._cool--;
    }
  };
  
  for (const st of D.stages) {
    const GM = SP.GAMES[st.id];
    assert.ok(GM.title && GM.hook && GM.how.length >= 2 && GM.facts.length === 3 && GM.goals > 0, st.id + ': game card (hook, how-to, 3 souvenir facts)');
    let fin = null, tries = 0;
    while (!(fin && fin.won) && tries < 3) {
      tries++;
      const el = w.document.createElement('div');
      w.document.body.appendChild(el);
      fin = null;
      const sounds = new Set();
      const api = SP.mount(el, st, { manual: true, sound: (k) => sounds.add(k), onFinish: (r) => (fin = r), extra: () => [{ label: 'نقشه', fn() {} }] });
      api.el = el; api.w = w;
      assert.ok(el.querySelector('#spStart') && el.querySelector('.sp-how li'), st.id + ': intro card with how-to-play');
      el.querySelector('#spStart').click();
      assert.equal(el.querySelectorAll('.sp-hearts .on').length, 3, st.id + ': three lives');
      for (let fr = 0; !fin && fr < 60 * 240; fr++) { BOTS[st.id](api); api.step(16); }
      assert.ok(fin, st.id + ': game reaches an end');
      if (fin.won) {
        assert.ok(fin.stars >= 1 && fin.score > 0 && fin.correct === fin.total, st.id + ': a win gives stars and full goals');
        assert.ok(sounds.has('coin') && sounds.has('fanfare'), st.id + ': game sounds');
      }
      api.destroy();
      el.remove();
    }
    assert.ok(fin && fin.won, st.id + ': the bot wins the action game');
  }
  // بدون هیچ ورودی، بازی با تمام شدن جان‌ها می‌بازد (نه گیر کردن)
  {
    const el = w.document.createElement('div');
    w.document.body.appendChild(el);
    let fin = null;
    const api = SP.mount(el, D.stages[0], { manual: true, onFinish: (r) => (fin = r) });
    el.querySelector('#spStart').click();
    for (let fr = 0; !fin && fr < 60 * 120; fr++) api.step(16);
    assert.ok(fin && !fin.won && fin.stars === 0, 'doing nothing loses (lives run out)');
    api.destroy();
  }
  dom.window.close();
}

// ---- 4) پوسته، موسیقی، دنیا و ثبت در سایت ------------------------------------
const html = read('games/safar-ziarati.html');
assert.ok(Buffer.byteLength(html) < 10 * 1024, 'light shell');
assert.match(html, /<body data-world="safar">/);
const FILES = ['style.css', 'map.js', 'data.js', 'art.js', 'scenes.js', 'scenes2.js', 'arcade.js', 'play.js', 'app.js'];
const sw = read('sw.js');
for (const f of FILES) {
  assert.ok(html.includes(`safar-ziarati/${f}`), 'shell loads ' + f);
  assert.ok(sw.includes(`'./games/safar-ziarati/${f}'`), 'sw precaches ' + f);
}
assert.ok(sw.includes("'./games/safar-ziarati.html'"));
const order = FILES.slice(1).map((f) => html.indexOf('safar-ziarati/' + f));
assert.ok(order.every((v, i) => i === 0 || v > order[i - 1]), 'scripts load in dependency order');
assert.match(html, /Natural Earth/, 'footer credits the map data');
const doc = new JSDOM(html).window.document;
assert.equal(doc.documentElement.getAttribute('lang'), 'fa');
assert.equal(doc.documentElement.getAttribute('dir'), 'rtl');
assert.equal(doc.querySelectorAll('h1').length, 1, 'exactly one h1');
assert.ok(doc.querySelector('main#main') && doc.querySelector('link[rel="canonical"]') && doc.querySelector('meta[http-equiv="Content-Security-Policy"]'));
const css = read(G + 'style.css');
assert.match(css, /@media print/); assert.match(css, /size:\s*A4/); assert.match(css, /prefers-reduced-motion/);
const app = read(G + 'app.js');
assert.ok(app.includes("music: 'audio/suno/bed-journey.mp3'"), 'background music');
assert.ok(!/music[123]\.mp3/.test(app + html), 'music1–3 are exclusive to Fath-e Kohan');
assert.ok(app.includes('hakim.safar.v1') && app.includes('window.SafarApp') && app.includes("'safar-ziarati'"));
assert.match(app, /گواهی‌نامه/, 'certificate (with ZWNJ)');
assert.ok(/function openStation\(stageIndex\) \{ openPlay\(stageIndex\); \}/.test(app), 'a station opens with its action game first (game-first, not book text)');
assert.ok(/window\.SafarPlay\.mount\(\$\('playMount'\)/.test(app) && /profile\.games\[s\.id\] = g/.test(app), 'winning the action game is what unlocks the next station');
assert.ok(/profile\.quiz\[s\.id\] = q/.test(app) && /sp-review/.test(app), 'the exam quiz is a bonus challenge with a collapsible review card');
assert.ok(/HC\(\)\?\.mount\(\{ gameId: GAME_ID/.test(app) && /reportStage\(/.test(app), 'Hakim companion + teacher panel reports');
assert.ok(/HakimPlay\.track\(\{ theme: 'safar' \}\)/.test(app), 'own progress band');
assert.match(read('css/hakim-worlds.css'), /body\[data-world="safar"\]\s*\{[^}]*--hw-d1/);
assert.match(read('js/hakim-worlds.js'), /safar: function \(\)/, 'safar hero scene');
assert.match(read('js/hakim-play-motion.js'), /safar: \{ name:/, 'safar progress band');
assert.ok(read('motaleat.html').includes('href="games/safar-ziarati.html"'), 'motaleat school card');
assert.ok(read('index.html').includes('href="motaleat.html"'), 'lobby links the motaleat school');
assert.ok(read('js/hakim-family.js').includes("id: 'safar-ziarati'"));
assert.ok(read('masir-yadgiri.html').includes("href: 'games/safar-ziarati.html'"));
assert.ok(read('sitemap.xml').includes('https://hakimistan.ir/games/safar-ziarati.html'));
assert.ok(read('README.md').includes('`safar-ziarati.html`'));
assert.ok(read('judges.html').includes('<td>سفر زیارتی</td>'));
assert.ok(exists('games/audio/suno/bed-journey.mp3'));
assert.ok(html.includes('../js/hakim-visit.js'), 'site visit tracker');
const teacherSrc = read('panels/teacher.html');
assert.ok(teacherSrc.includes("'safar-ziarati':'سفر زیارتی'") && teacherSrc.includes("'games/safar-ziarati.html':'سفر زیارتی'") && teacherSrc.includes('<option value="safar-ziarati">'), 'teacher panel names results and visits');
// روایت صوتی فارسی: فایل ضبط‌شده برای هر ایستگاه
for (const id of IDS) {
  assert.ok(exists(`${G}audio/${id}.mp3`) && fs.statSync(path.join(root, `${G}audio/${id}.mp3`)).size > 50000, id + ': Persian narration mp3');
  assert.ok(sw.includes(`'./games/safar-ziarati/audio/${id}.mp3'`), id + ': narration precached for offline use');
}
assert.ok(!/speechSynthesis/.test(app), 'no browser TTS (it cannot speak Persian)');
assert.ok(/safar-ziarati\/audio\/\$\{id\}\.mp3/.test(app) && /duckMusic/.test(app), 'narration plays the recorded file and ducks the music');

console.log(JSON.stringify({ ok: true, stages: D.stages.length, games: IDS.length }));
