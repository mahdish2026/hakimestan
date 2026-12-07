/* مدرسهٔ علوم پنجم — درس ۲: مادّه تغییر می‌کند (صفحه‌های ۷ تا ۱۶)
   درس بدون فیلم: متن صفحه‌ها در data.js است (ساختهٔ tools/oloom5/build.py book 2)؛ این‌جا فقط بازی‌ها و آزمایش‌ها. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* پرسش چندگزینه‌ای کوچک داخل بازی‌ها: opts[0] جواب درست است. cb(بدون اشتباه؟) */
  function ask(root, G, o, cb) {
    var box = G.el('div', 'ol-ask', root), tries = 0, picked = [];
    box.innerHTML = '<div class="qq"></div><div class="ol-opts' + (o.pair ? ' ol-pair' : '') + '" role="group"></div><div class="ol-msg" aria-live="polite"></div>';
    box.querySelector('.qq').textContent = o.q;
    var bx = box.querySelector('.ol-opts'), msg = box.querySelector('.ol-msg'), done = false;
    (o.keep ? o.opts.map(function (t, i) { return [t, i === 0]; }) : G.shuffle(o.opts.map(function (t, i) { return [t, i === 0]; }))).forEach(function (p) {
      var b = G.el('button', 'ol-opt', bx); b.type = 'button'; b.textContent = p[0];
      b.onclick = function () {
        if (done || b.classList.contains('no')) return;
        picked.push(p[0]);
        G.answer({ id: o.id, q: o.q, ans: picked.join(' ← '), correct: o.opts[0], ok: p[1], attempts: tries + 1, why: p[1] ? o.why : '' });
        if (p[1]) {
          done = true; b.classList.add('ok'); msg.className = 'ol-msg ok'; msg.textContent = o.why || 'آفرین! درست است.';
          cb && cb(tries === 0, tries);
        } else { tries++; b.classList.add('no'); msg.className = 'ol-msg no'; msg.textContent = o.hint || 'نه، دوباره فکر کن.'; }
      };
    });
    return box;
  }
  function svgEl(parent, w, h) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('aria-hidden', 'true'); parent.appendChild(s); return s; }
  function anim(dur, f, end) {
    if (reduced()) { f(1); end && end(); return; }
    var t0 = null;
    (function step(now) { if (t0 == null) t0 = now; var p = Math.min(1, (now - t0) / dur); f(p); if (p < 1) requestAnimationFrame(step); else end && end(); })(performance.now());
  }
  function mix(a, b, p) {
    var pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)], pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    return 'rgb(' + pa.map(function (v, i) { return Math.round(v + (pb[i] - v) * p); }).join(',') + ')';
  }

  /* ═════════ ۱) بادبادک: ترتیب ساختن + جدول تغییرها (صفحهٔ ۹) ═════════ */
  function kiteGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      var a = G.el('div', '', root);
      G.el('p', 'ol-p', a, '<b>مرحلهٔ ۱:</b> مرحله‌های ساختن بادبادک را به ترتیب کتاب بزن.');
      var og = G.el('div', '', a);
      G.order(og, {
        q: 'ترتیب ساختن بادبادک',
        steps: ['یک ورق کاغذ رنگی را مانند شکل ببر.', 'دو تکّه چوب نازک را به اندازهٔ قطرهای کاغذ ببر و با نخ محکم به هم ببند.', 'چوب‌ها را با چسب نواری به کاغذ بچسبان، دو سوراخ ایجاد کن، نخ را رد کن و گره بزن.', 'از تکّه‌های کاغذ برای بادبادک دنباله درست کن.'],
        onDone: function (m) { M += m; og.querySelector('[data-again]').remove(); table(); }
      });
    }
    function table() {
      var b = G.el('div', '', root);
      b.innerHTML = '<p class="ol-p" style="margin-top:14px"><b>مرحلهٔ ۲: جدول صفحهٔ ۹ را پر کن.</b> در هر ردیف، روی ویژگی‌هایی که تغییر کرده‌اند بزن تا ✓ بخورند؛ بعد «بررسی کن» را بزن.</p>' +
        '<div class="bk-tw"><table class="ol-gt"><thead><tr><th>نام مادّه</th><th>کار انجام شده</th><th>شکل</th><th>اندازه</th><th>بو</th><th>رنگ</th></tr></thead><tbody></tbody></table></div>' +
        '<div class="ol-center"><button type="button" class="ol-btn" data-chk>بررسی کن</button></div><div class="ol-msg" aria-live="polite"></div>';
      var rows = [
        { m: 'کاغذ', w: 'بریدن', must: [0, 1], may: [] },
        { m: 'چوب و نخ', w: 'بریدن', must: [1], may: [0] },
        { m: 'نخ', w: 'بستن و گره‌زدن', must: [0], may: [1] }
      ], cols = ['شکل', 'اندازه', 'بو', 'رنگ'];
      var tb = b.querySelector('tbody'), msg = b.querySelector('.ol-msg'), cells = [];
      rows.forEach(function (r, i) {
        var tr = G.el('tr', '', tb); G.el('td', '', tr, esc(r.m)); G.el('td', '', tr, esc(r.w));
        cells[i] = cols.map(function (c, j) {
          var td = G.el('td', '', tr), x = G.el('button', 'ol-cell', td); x.type = 'button'; x.setAttribute('aria-pressed', 'false'); x.setAttribute('aria-label', r.m + ' — ' + c);
          x.onclick = function () { var on = x.getAttribute('aria-pressed') !== 'true'; x.setAttribute('aria-pressed', String(on)); x.textContent = on ? '✓' : ''; x.classList.remove('bad'); };
          return x;
        });
      });
      b.querySelector('[data-chk]').onclick = function () {
        var wrong = 0;
        rows.forEach(function (r, i) {
          var ok = true;
          cells[i].forEach(function (x, j) {
            var on = x.getAttribute('aria-pressed') === 'true', need = r.must.indexOf(j) >= 0, opt = r.may.indexOf(j) >= 0;
            var bad = (need && !on) || (on && !need && !opt);
            x.classList.toggle('bad', bad); if (bad) ok = false;
          });
          G.answer({ id: 'row' + (i + 1), q: 'جدول بادبادک: ' + r.m + ' (' + r.w + ')', ans: cols.filter(function (c, j) { return cells[i][j].getAttribute('aria-pressed') === 'true'; }).join('، ') || 'هیچ', correct: r.must.map(function (j) { return cols[j]; }).join('، '), ok: ok });
          if (!ok) wrong++;
        });
        if (wrong) { M++; msg.className = 'ol-msg no'; msg.textContent = 'خانه‌های قرمز درست نیستند. فکر کن: بریدن و گره زدن، رنگ یا بوی مادّه را عوض می‌کند؟'; return; }
        cells.forEach(function (r) { r.forEach(function (x) { x.disabled = true; }); });
        this.remove(); msg.className = 'ol-msg ok'; msg.textContent = 'جدول درست است! در ساختن بادبادک فقط شکل و اندازهٔ مواد تغییر کرد.';
        ask(root, G, { id: 'jens', q: 'آیا در ساختن بادبادک، جنس موادّی که به کار بردید، تغییر کرد؟', opts: ['نه؛ کاغذ، کاغذ ماند و چوب و نخ هم همان چوب و نخ ماندند.', 'بله؛ کاغذ به مادّهٔ جدیدی تبدیل شد.'], why: 'درست! مادّهٔ جدیدی به وجود نیامد؛ این‌ها تغییر فیزیکی هستند.' }, function (ok) {
          if (!ok) M++;
          G.done(G.starsFor(M), 3, 3);
          var c = G.el('div', 'ol-center', root); var again = G.el('button', 'ol-btn ghost', c, 'از اول'); again.type = 'button'; again.onclick = start;
        });
      };
    }
    start();
  }

  /* ═════════ ۲) آزمایشگاه حبّهٔ قند (صفحهٔ ۱۰) ═════════ */
  function sugarGame(root, G) {
    var M = 0, done = 0;
    function cube(g, x, y, s, fill) { return S(g, 'rect', { x: x, y: y, width: s, height: s, rx: 4, fill: fill || '#fff', stroke: '#9aa6bf', 'stroke-width': 2 }); }
    function start() {
      M = 0; done = 0;
      root.innerHTML = '<p class="ol-p">سه حبّه قند داری. با هر کدام کاری را که کتاب گفته انجام بده و ببین چه اتّفاقی می‌افتد؛ بعد به پرسش‌ها جواب بده. ⚠️ در کلاس، مرحلهٔ ۳ را فقط زیر نظر معلّم انجام بده.</p><div class="ol-labs"></div><div class="ol-msg" aria-live="polite"></div>';
      var labs = root.querySelector('.ol-labs');
      [
        { id: 'pound', t: '۱. کوبیدن قند در هاون', img: 'sugar-pound.jpg', btn: '🔨 بکوب', cap: 'یک حبّه قند را در هاون بکوب.', draw: drawPound, change: 0 },
        { id: 'water', t: '۲. حل کردن قند در آب', img: 'sugar-water.jpg', btn: '🥄 در آب حل کن', cap: 'حبّه قند دیگری را در آب حل کن.', draw: drawWater, change: 0 },
        { id: 'flame', t: '۳. قند روی شعله', img: 'sugar-flame.jpg', btn: '🔥 روی شعله نگه دار', cap: 'حبّه قند سوم را با قاشق روی شعلهٔ چراغ الکلی نگه دار.', draw: drawFlame, change: 1 }
      ].forEach(function (L) {
        var c = G.el('div', 'ol-lab', labs);
        c.innerHTML = '<h3>' + esc(L.t) + '</h3><div class="ph"><img src="' + G.img(L.img) + '" alt="' + esc(L.t) + ' — تصویر کتاب"><small>' + esc(L.cap) + '</small></div>';
        var sv = svgEl(c, 300, 200), api = L.draw(sv);
        var b = G.el('button', 'ol-btn', c, L.btn); b.type = 'button';
        var qa = G.el('div', '', c);
        b.onclick = function () {
          b.disabled = true; b.textContent = '…';
          api.run(function () {
            b.remove();
            ask(qa, G, { id: L.id + ':what', q: 'چه چیزی در قند عوض شد؟', opts: L.change ? ['رنگ و بوی قند', 'فقط شکل و اندازهٔ قند'] : ['شکل و اندازهٔ قند', 'رنگ و بوی قند'], keep: false,
              why: L.change ? 'درست! قند قهوه‌ای و سیاه شد و بوی سوختگی داد.' : (L.id === 'pound' ? 'درست! قند خرد و ریز شد؛ ولی هنوز سفید و شیرین است.' : 'درست! قند به ذره‌های بسیار ریز تبدیل شد که دیده نمی‌شوند؛ آب، شیرین شده است.') }, function (ok1) {
              if (!ok1) M++;
              ask(qa, G, { id: L.id + ':type', q: 'این چه تغییری است؟', opts: L.change ? ['تغییر شیمیایی؛ مادّهٔ جدیدی به وجود آمد', 'تغییر فیزیکی؛ هنوز همان قند است'] : ['تغییر فیزیکی؛ هنوز همان قند است', 'تغییر شیمیایی؛ مادّهٔ جدیدی به وجود آمد'], pair: false }, function (ok2) {
                if (!ok2) M++;
                c.classList.add('done'); done++;
                if (done === 3) {
                  var m = root.querySelector(':scope > .ol-msg'); m.className = 'ol-msg ok';
                  m.textContent = 'آزمایش تمام شد! کوبیدن و حل کردن قند تغییر فیزیکی است (شکل و اندازه عوض شد). سوختن قند تغییر شیمیایی است (رنگ و بو عوض شد و مادّهٔ جدیدی ساخته شد).';
                  G.done(G.starsFor(M), 6, 6);
                  var cc = G.el('div', 'ol-center', root); var again = G.el('button', 'ol-btn ghost', cc, 'از اول'); again.type = 'button'; again.onclick = start;
                }
              });
            });
          });
        };
      });
    }
    function drawPound(sv) {
      S(sv, 'ellipse', { cx: 150, cy: 186, rx: 90, ry: 9, fill: '#e5e9f2' });
      S(sv, 'path', { d: 'M70 110 Q72 186 150 186 Q228 186 230 110 Z', fill: '#efe3c8', stroke: '#b99b62', 'stroke-width': 3 });
      S(sv, 'ellipse', { cx: 150, cy: 110, rx: 80, ry: 14, fill: '#d9c79f', stroke: '#b99b62', 'stroke-width': 3 });
      var c = cube(sv, 132, 92, 34);
      var grains = S(sv, 'g', { opacity: 0 });
      for (var i = 0; i < 26; i++) S(grains, 'rect', { x: 104 + (i * 37) % 92, y: 100 + (i * 13) % 14, width: 4 + i % 4, height: 4 + (i * 3) % 4, fill: '#fff', stroke: '#b6bfd2', 'stroke-width': 1 });
      var pestle = S(sv, 'g', {});
      S(pestle, 'rect', { x: 138, y: 0, width: 24, height: 70, rx: 10, fill: '#e8d9b5', stroke: '#b99b62', 'stroke-width': 3 });
      S(pestle, 'ellipse', { cx: 150, cy: 70, rx: 18, ry: 10, fill: '#e8d9b5', stroke: '#b99b62', 'stroke-width': 3 });
      return { run: function (end) {
        anim(2200, function (p) {
          var hit = Math.abs(Math.sin(p * Math.PI * 3)); pestle.setAttribute('transform', 'translate(0 ' + (22 * (1 - hit)).toFixed(1) + ')');
          var k = Math.min(1, p * 1.3); c.setAttribute('opacity', (1 - k).toFixed(2)); grains.setAttribute('opacity', k.toFixed(2));
          if (p === 1) pestle.setAttribute('transform', 'translate(0 -10)');
        }, end);
      } };
    }
    function drawWater(sv) {
      S(sv, 'path', { d: 'M95 30 L110 186 H190 L205 30', fill: 'none', stroke: '#9fb7d8', 'stroke-width': 4 });
      var water = S(sv, 'path', { d: 'M100 80 L111 182 H189 L200 80 Z', fill: '#cfe8ff', opacity: .8 });
      var c = cube(sv, 133, 20, 34);
      var spoon = S(sv, 'g', { opacity: 0 });
      S(spoon, 'line', { x1: 210, y1: 10, x2: 160, y2: 150, stroke: '#9aa3b5', 'stroke-width': 6, 'stroke-linecap': 'round' });
      S(spoon, 'ellipse', { cx: 158, cy: 156, rx: 10, ry: 6, fill: '#9aa3b5' });
      var bub = S(sv, 'g', {});
      for (var i = 0; i < 7; i++) S(bub, 'circle', { cx: 125 + i * 9, cy: 170, r: 2.5, fill: '#fff', opacity: 0 });
      return { run: function (end) {
        anim(3200, function (p) {
          var f = Math.min(1, p / .25), s = 34 * (1 - Math.max(0, (p - .25) / .75));
          var y = 20 + f * 120; c.setAttribute('y', (y + (34 - s)).toFixed(1)); c.setAttribute('x', (150 - s / 2).toFixed(1)); c.setAttribute('width', s.toFixed(1)); c.setAttribute('height', s.toFixed(1));
          c.setAttribute('opacity', (1 - Math.max(0, (p - .8) / .2)).toFixed(2));
          spoon.setAttribute('opacity', p > .25 ? 1 : 0); spoon.setAttribute('transform', 'rotate(' + (Math.sin(p * 30) * 6).toFixed(1) + ' 210 10)');
          Array.prototype.forEach.call(bub.childNodes, function (b, i) { var q = (p * 3 + i / 7) % 1; b.setAttribute('cy', (170 - q * 80).toFixed(1)); b.setAttribute('opacity', p > .3 && p < .95 ? (1 - q).toFixed(2) : 0); });
          water.setAttribute('fill', mix('#cfe8ff', '#e3f0ff', p));
        }, end);
      } };
    }
    function drawFlame(sv) {
      S(sv, 'path', { d: 'M110 190 Q104 150 120 140 H180 Q196 150 190 190 Z', fill: '#f4f6fa', stroke: '#aab3c5', 'stroke-width': 3 });
      S(sv, 'rect', { x: 140, y: 126, width: 20, height: 16, fill: '#d8dde8', stroke: '#aab3c5', 'stroke-width': 2 });
      var fl = S(sv, 'path', { d: 'M150 70 Q132 100 140 116 Q150 128 160 116 Q168 100 150 70 Z', fill: '#ffb547', opacity: 0 });
      var fl2 = S(sv, 'path', { d: 'M150 88 Q142 104 146 114 Q150 120 154 114 Q158 104 150 88 Z', fill: '#fff1a8', opacity: 0 });
      S(sv, 'line', { x1: 280, y1: 30, x2: 168, y2: 60, stroke: '#9aa3b5', 'stroke-width': 6, 'stroke-linecap': 'round' });
      S(sv, 'ellipse', { cx: 150, cy: 64, rx: 24, ry: 8, fill: '#b5bccb' });
      var c = cube(sv, 138, 38, 24);
      var smoke = S(sv, 'g', {});
      for (var i = 0; i < 3; i++) S(smoke, 'path', { d: 'M150 36 q-8 -10 0 -18 q8 -8 0 -16', fill: 'none', stroke: '#8b8f99', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 });
      var lbl = S(sv, 'text', { x: 30, y: 30, 'font-size': 14, 'font-weight': 800, fill: '#8a4b1c', opacity: 0, 'font-family': 'Vazirmatn, Tahoma' }); lbl.textContent = 'بوی سوختگی!';
      return { run: function (end) {
        anim(4200, function (p) {
          var on = p > .05 ? 1 : 0; fl.setAttribute('opacity', on); fl2.setAttribute('opacity', on);
          var fk = 1 + Math.sin(p * 80) * .06; fl.setAttribute('transform', 'translate(150 116) scale(1 ' + fk.toFixed(3) + ') translate(-150 -116)');
          var q = Math.max(0, (p - .15) / .85);
          c.setAttribute('fill', q < .4 ? mix('#ffffff', '#e8b25c', q / .4) : q < .75 ? mix('#e8b25c', '#7a3e12', (q - .4) / .35) : mix('#7a3e12', '#24140b', (q - .75) / .25));
          c.setAttribute('stroke', q > .5 ? '#3b2210' : '#9aa6bf');
          Array.prototype.forEach.call(smoke.childNodes, function (s, i) { var r = (p * 2 + i / 3) % 1; s.setAttribute('transform', 'translate(' + (i * 9 - 9) + ' ' + (-r * 26).toFixed(1) + ')'); s.setAttribute('opacity', q > .45 ? (1 - r).toFixed(2) : 0); });
          lbl.setAttribute('opacity', q > .6 ? 1 : 0);
        }, end);
      } };
    }
    start();
  }

  /* ═════════ ۳) تخم‌مرغ‌ها (صفحهٔ ۱۱) ═════════ */
  function eggGame(root, G) {
    function start() {
      root.innerHTML = '<div class="bk-grid" style="margin-bottom:10px"><figure class="bk-fig"><img src="' + G.img('egg-raw.jpg') + '" alt=""><figcaption>🥚 خام (شکسته در ظرف)</figcaption></figure><figure class="bk-fig"><img src="' + G.img('egg-boiled.jpg') + '" alt=""><figcaption>🥚 آب‌پز (بریده از وسط)</figcaption></figure><figure class="bk-fig"><img src="' + G.img('egg-fried.jpg') + '" alt=""><figcaption>🍳 نیمرو</figcaption></figure></div><div data-s></div>';
      var M = 0;
      G.sort(root.querySelector('[data-s]'), {
        q: 'مقایسهٔ تخم‌مرغ‌ها',
        bins: [{ k: 'raw', title: '🥚 تخم‌مرغ خام' }, { k: 'boil', title: '🥚 تخم‌مرغ آب‌پز' }, { k: 'fry', title: '🍳 نیمرو' }],
        items: [
          { t: 'سفیده شفاف و روان است', k: 'raw', why: 'درست! در تخم‌مرغ خام، سفیده بی‌رنگ و روان است.' },
          { t: 'زرده نارنجی و مایع است', k: 'raw', why: 'در تخم‌مرغ خام هنوز گرمایی به زرده نرسیده، پس زرده مایع و نارنجی مانده است.' },
          { t: 'فقط شکسته شده و شکلش عوض شده (تغییر فیزیکی)', k: 'raw', why: 'درست! شکستن تخم‌مرغ، جنس آن را عوض نمی‌کند.' },
          { t: 'در آب جوش پخته و از وسط بریده شده', k: 'boil', why: 'تخم‌مرغ آب‌پز را با پوست در آب جوش می‌پزند و بعد برای دیدن داخلش از وسط می‌بُرند.' },
          { t: 'سفیده و زرده هر دو سفت شده‌اند و زرده زردِ کم‌رنگ است', k: 'boil', why: 'گرمای آب جوش به همهٔ تخم‌مرغ رسیده؛ برای همین سفیده و زرده هر دو سفت شده‌اند.' },
          { t: 'با کره در ظرف داغ پخته شده', k: 'fry', why: 'نیمرو را در ماهیتابه با کره یا روغن می‌پزند.' },
          { t: 'لبه‌های سفیده‌اش گاهی طلایی و برشته می‌شود', k: 'fry', why: 'لبهٔ سفیده روی ماهیتابهٔ داغ برشته و طلایی می‌شود؛ این فقط در نیمرو دیده می‌شود.' },
          { t: 'بو و مزهٔ کره و تخم‌مرغ پخته دارد', k: 'fry', why: 'نیمرو با کره پخته می‌شود؛ پس بو و مزهٔ کره را هم دارد.' }
        ],
        onDone: function (m) {
          M = m;
          ask(root, G, { id: 'egg:type', q: 'پختن تخم‌مرغ (آب‌پز و نیمرو) چه تغییری است؟', opts: ['تغییر شیمیایی؛ رنگ، بو، مزه و شکل عوض شد و دیگر خام نمی‌شود', 'تغییر فیزیکی؛ فقط شکل تخم‌مرغ عوض شد'], why: 'تخم‌مرغ پخته مادّهٔ تازه‌ای شده است: رنگ، بو و مزه‌اش عوض شده و دیگر نمی‌شود آن را به حالت خام برگرداند. این نشانهٔ تغییر شیمیایی است.' }, function (ok) {
            if (!ok) M++; G.done(G.starsFor(M), 9, 9);
          });
        }
      });
    }
    start();
  }

  /* ═════════ ۴) فیزیکی یا شیمیایی؟ (صفحه‌های ۸ تا ۱۲) ═════════ */
  var F = 'phys', C = 'chem';
  function sortGame(root, G) {
    G.sort(root, {
      q: 'فیزیکی یا شیمیایی',
      bins: [{ k: F, title: '✂️ تغییر فیزیکی (جنس عوض نمی‌شود)' }, { k: C, title: '🔥 تغییر شیمیایی (مادّهٔ جدید)' }],
      items: [
        { t: 'پختن مرغ', k: C, why: 'مرغ پخته رنگ، بو و مزهٔ تازه‌ای پیدا می‌کند و دیگر خام نمی‌شود؛ مادّهٔ جدید ساخته شده است.' }, { t: 'بریدن پارچه', k: F, why: 'پارچه فقط تکّه‌تکّه شده؛ جنسش همان پارچه است و مادّهٔ تازه‌ای ساخته نشده.' }, { t: 'شکستن لیوان', k: F, why: 'تکّه‌های لیوان شکسته هنوز همان شیشه‌اند؛ فقط شکلشان عوض شده است.' },
        { t: 'تبدیل انگور به سرکه', k: C, why: 'سرکه مزه و بوی کاملاً تازه‌ای دارد که در انگور نبود؛ مادّهٔ جدید ساخته شده است.' }, { t: 'درست کردن مربا', k: C, why: 'میوه و شکر با پختن مزه، رنگ و حالت تازه‌ای پیدا می‌کنند و دیگر به میوهٔ تازه برنمی‌گردند.' }, { t: 'تراشیدن مداد', k: F, why: 'تراشه‌های مداد همان چوب و مغز مدادند؛ فقط شکلشان عوض شده است.' },
        { t: 'آرد کردن گندم', k: F, why: 'درست! آرد همان گندم است که ریز شده.' }, { t: 'پوسیدن پارچه', k: C, why: 'پارچهٔ پوسیده جنسش عوض شده، سست و رنگ‌پریده شده و دیگر مثل اوّل نمی‌شود.' }, { t: 'زنگ زدن وسایل آهنی', k: C, why: 'درست! زنگ آهن مادّهٔ جدیدی با رنگ قهوه‌ای است.' },
        { t: 'تا کردن لباس', k: F, why: 'لباس تاشده همان لباس است؛ با باز کردنش دوباره مثل اوّل می‌شود.' }, { t: 'حل شدن قند در چای', k: F, hint: 'قند در چای ریز می‌شود، ولی چای شیرین می‌شود؛ یعنی هنوز قند است.', why: 'قند ریز و پخش شده ولی از بین نرفته؛ مزهٔ شیرینش هنوز در چای هست، پس مادّهٔ جدیدی ساخته نشده.' }, { t: 'روشن کردن کبریت', k: C, why: 'سر کبریت می‌سوزد و دود و خاکستر درست می‌شود؛ این‌ها مادّه‌های تازه‌اند.' },
        { t: 'پختن نان', k: C, why: 'خمیر با پختن به نانی با رنگ، بو و مزهٔ تازه تبدیل می‌شود و دیگر خمیر نمی‌شود.' }, { t: 'ترش شدن شیر', k: C, why: 'شیر ترش‌شده مزه و بوی تازه‌ای دارد؛ مادّهٔ جدید در آن ساخته شده است.' }, { t: 'یخ زدن آب', k: F, why: 'درست! یخ هنوز آب است؛ فقط حالتش جامد شده.' }, { t: 'بخار شدن آب', k: F, why: 'بخار هم همان آب است؛ اگر سرد شود دوباره آب مایع می‌شود.' }
      ],
      doneText: 'همه را درست گذاشتی! در تغییر فیزیکی جنس مادّه عوض نمی‌شود؛ در تغییر شیمیایی مادّهٔ جدیدی با رنگ، بو و مزهٔ تازه به وجود می‌آید.'
    });
  }

  /* ═════════ ۵) نوشیدنی گازدار (صفحهٔ ۱۳) ═════════ */
  function dooghGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>مرحلهٔ ۱:</b> مرحله‌های تهیهٔ نوشیدنی گازدار را به ترتیب کتاب بزن.');
      var og = G.el('div', '', root);
      G.order(og, {
        q: 'ترتیب تهیهٔ نوشیدنی گازدار',
        steps: ['یک لیوان شیر و یک لیوان آب ولرم را در پارچ مخلوط کن.', 'نصف لیوان ماست و کمی نمک را مخلوط کن و در پارچ بریز.', 'مخلوط را در بطری بریز (نه کاملاً پر)، درش را محکم ببند و کناری بگذار.', 'بعد از یک هفته، بطری را تکان بده و پس از ۲ دقیقه درش را آرام باز کن.', 'مشاهده‌هایت را بنویس.'],
        onDone: function (m) { M += m; og.querySelector('[data-again]').remove(); part2(); }
      });
    }
    function part2() {
      G.el('p', 'ol-p', root, '<b>مرحلهٔ ۲:</b> در هر مرحله چه تغییری رخ داده است؟').style.marginTop = '14px';
      var sg = G.el('div', '', root);
      G.sort(sg, {
        q: 'نوشیدنی گازدار: نوع تغییر',
        bins: [{ k: F, title: '✂️ تغییر فیزیکی' }, { k: C, title: '🫧 تغییر شیمیایی' }],
        items: [
          { t: 'مخلوط کردن شیر و آب ولرم', k: F, why: 'درست! فقط مخلوط شدند؛ مادّهٔ جدیدی ساخته نشد.' },
          { t: 'مخلوط کردن ماست و نمک و ریختن در پارچ', k: F, why: 'ماست و نمک فقط با هم مخلوط شده‌اند؛ هنوز مادّهٔ تازه‌ای ساخته نشده است.' },
          { t: 'ریختن مخلوط در بطری و بستن درِ آن', k: F, why: 'فقط جای مخلوط عوض شده؛ تغییر شیمیایی بعداً و آرام‌آرام در بطری بسته رخ می‌دهد.' },
          { t: 'در یک هفته: ساخته شدن گاز و ترش شدن مزه و بو', k: C, why: 'درست! گاز تازه‌ای ساخته شد و مزه و بو تغییر کرد؛ این تغییر شیمیایی است.' }
        ],
        onDone: function (m) {
          M += m;
          ask(root, G, { id: 'doogh:open', q: 'وقتی بعد از یک هفته درِ بطری را آرام باز می‌کنی، چه می‌بینی؟', opts: ['گاز با صدا بیرون می‌آید، حباب درست می‌شود و بوی ترش می‌دهد', 'هیچ تغییری نکرده و همان شیر شیرین است', 'مخلوط به یخ تبدیل شده است'], why: 'در این یک هفته در دوغ گاز تازه‌ای ساخته شده و طعمش ترش شده است؛ گاز با صدا بیرون می‌زند و حباب درست می‌شود.' }, function (ok) {
            if (!ok) M++; G.done(G.starsFor(M), 10, 10);
            var c = G.el('div', 'ol-center', root); var again = G.el('button', 'ol-btn ghost', c, 'از اول'); again.type = 'button'; again.onclick = start;
          });
        }
      });
    }
    start();
  }

  /* ═════════ ۶) سریع یا کند؟ (صفحه‌های ۱۳ و ۱۴) ═════════ */
  function speedGame(root, G) {
    var M = 0;
    var pairs = [
      { id: 'fridge', q: 'فاسد شدن موادّ غذایی کجا تندتر است؟', o: ['🌡️ بیرون از یخچال', '❄️ در یخچال'], why: 'درست! گرما فاسد شدن را تند می‌کند؛ برای همین غذا را در یخچال می‌گذاریم.' },
      { id: 'tea', q: 'شکر در کدام چای تندتر حل می‌شود؟', o: ['☕ چای داغ', '🧊 چای سرد'], why: 'درست! در آب گرم، شکر زودتر حل می‌شود.' },
      { id: 'rust', q: 'وسایل آهنی در کدام هوا سریع‌تر زنگ می‌زنند؟', o: ['💧 هوای مرطوب', '☀️ هوای خشک'], why: 'درست! رطوبت، زنگ زدن آهن را تند می‌کند؛ برای همین آهن را رنگ یا روغن می‌زنند.' }
    ];
    function start() {
      M = 0; root.innerHTML = '<p class="ol-p"><b>مرحلهٔ ۱:</b> هر تغییر در کدام حالت تندتر رخ می‌دهد؟</p>';
      var i = 0;
      (function next() {
        if (i >= pairs.length) return part2();
        var p = pairs[i++];
        ask(root, G, { id: p.id, q: p.q, opts: p.o, pair: true, why: p.why }, function (ok) { if (!ok) M++; next(); });
      })();
    }
    function part2() {
      G.el('p', 'ol-p', root, '<b>مرحلهٔ ۲:</b> این تغییرها سریع انجام می‌شوند یا به‌کندی؟').style.marginTop = '14px';
      var sg = G.el('div', '', root);
      G.sort(sg, {
        q: 'سریع یا کند',
        bins: [{ k: 'fast', title: '⚡ سریع' }, { k: 'slow', title: '🐢 کُند' }],
        items: [
          { t: 'سوختن گاز در اجاق', k: 'fast', why: 'گاز تا کبریت بخورد، در یک لحظه شعله‌ور می‌شود؛ پس تغییرش سریع است.' }, { t: 'سوختن چوب کبریت', k: 'fast', why: 'چوب کبریت در چند ثانیه می‌سوزد؛ پس تغییری سریع است.' }, { t: 'شکستن لیوان', k: 'fast', why: 'لیوان در یک چشم به هم زدن می‌شکند؛ پس تغییری سریع است.' },
          { t: 'درست کردن ماست', k: 'slow', why: 'شیر چند ساعت باید بماند تا آرام‌آرام ماست شود؛ پس تغییری کُند است.' }, { t: 'درست شدن دوغ گازدار', k: 'slow', why: 'گاز دوغ در چند روز کم‌کم ساخته می‌شود؛ پس تغییری کُند است.' }, { t: 'زنگ زدن وسایل آهنی', k: 'slow', why: 'آهن در روزها و ماه‌ها کم‌کم زنگ می‌زند؛ پس تغییری کُند است.' }, { t: 'رسیدن سیب', k: 'slow', why: 'سیب در چند هفته روی درخت آرام‌آرام می‌رسد؛ پس تغییری کُند است.' }
        ],
        onDone: function (m) {
          M += m; G.done(G.starsFor(M), 10, 10);
          var c = G.el('div', 'ol-center', root); var again = G.el('button', 'ol-btn ghost', c, 'از اول'); again.type = 'button'; again.onclick = start;
        }
      });
    }
    start();
  }

  /* ═════════ ۷) با دخالت انسان یا بدون آن؟ (صفحه‌های ۱۴ تا ۱۶) ═════════ */
  function humanGame(root, G) {
    root.innerHTML = '<div class="bk-grid" style="margin-bottom:10px">' + [['stone.jpg', 'سنگ‌نوشته‌ای در همدان'], ['apple.jpg', 'رسیدن سیب'], ['road.jpg', 'صاف کردن جادّه'], ['dig.jpg', 'کندن زمین با بیل مکانیکی']].map(function (x) {
      return '<figure class="bk-fig"><img src="' + G.img(x[0]) + '" alt=""><figcaption>' + esc(x[1]) + '</figcaption></figure>';
    }).join('') + '</div><div data-s></div>';
    var M = 0;
    G.sort(root.querySelector('[data-s]'), {
      q: 'دخالت انسان در تغییرها',
      bins: [{ k: 'h', title: '👷 با دخالت انسان' }, { k: 'n', title: '🌳 بدون دخالت انسان' }],
      items: [
        { t: 'سنگ‌نوشته‌ای در همدان', k: 'h', why: 'درست! انسان با ابزار، این نوشته را روی سنگ کنده است.' },
        { t: 'رسیدن سیب', k: 'n', why: 'درست! سیب خودش روی درخت می‌رسد.' },
        { t: 'صاف کردن جادّه', k: 'h', why: 'جادّه را کارگرها و ماشین‌ها صاف می‌کنند؛ پس این تغییر با دخالت انسان است.' }, { t: 'کندن زمین با بیل مکانیکی', k: 'h', why: 'بیل مکانیکی را انسان ساخته و انسان آن را می‌راند؛ پس این تغییر با دخالت انسان است.' },
        { t: 'تغییر فصل', k: 'n', why: 'فصل‌ها با گردش زمین به دور خورشید خودبه‌خود عوض می‌شوند و انسان در آن نقشی ندارد.' }, { t: 'آب شدن برف کوه‌ها در بهار', k: 'n', why: 'گرمای آفتاب بهار برف را آب می‌کند؛ این کار طبیعت است، نه انسان.' }, { t: 'یخ زدن آب برکه در زمستان', k: 'n', why: 'سرمای زمستان آب برکه را یخ می‌زند؛ این تغییر بدون دخالت انسان رخ می‌دهد.' },
        { t: 'ساختن بادبادک', k: 'h', why: 'بادبادک را انسان با کاغذ، چوب و نخ می‌سازد؛ پس با دخالت انسان است.' }, { t: 'پختن نان', k: 'h', why: 'نان را نانوا می‌پزد؛ بدون انسان، خمیر خودش نان نمی‌شود.' }, { t: 'بریدن چوب با اره', k: 'h', why: 'اره ابزار انسان است و انسان با آن چوب را می‌بُرد؛ پس با دخالت انسان است.' }
      ],
      onDone: function (m) {
        M = m;
        ask(root, G, { id: 'tools', q: 'انسان با کدام ابزارها در طبیعت تغییر ایجاد می‌کند؟', opts: ['چکش، میخ، بیل، کلنگ و بیل مکانیکی', 'فقط با دست، بدون هیچ ابزاری', 'انسان هیچ تغییری در طبیعت ایجاد نمی‌کند'], why: 'این‌ها ابزارهایی‌اند که انسان با آن‌ها می‌شکند، می‌کَند و می‌سازد؛ از چکش کوچک تا بیل مکانیکی بزرگ.' }, function (ok) {
          if (!ok) M++; G.done(G.starsFor(M), 11, 11);
        });
      }
    });
  }

  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'kite', tab: '🪁 بادبادک', title: 'بادبادک بسازیم و جدول تغییرها (صفحهٔ ۹)', intro: 'اول مرحله‌های ساختن بادبادک را به ترتیب بچین؛ بعد جدول کتاب را پر کن: در هر کار، کدام ویژگی مادّه تغییر کرد؟', mount: kiteGame },
      { id: 'sugar', tab: '🧪 حبّهٔ قند', title: 'آزمایشگاه حبّهٔ قند (صفحهٔ ۱۰)', intro: 'قند را بکوب، در آب حل کن و روی شعله بگیر؛ ببین در هر کار چه چیزی عوض می‌شود.', mount: sugarGame },
      { id: 'egg', tab: '🍳 تخم‌مرغ‌ها', title: 'تخم‌مرغ‌ها را مقایسه کن (صفحهٔ ۱۱)', intro: 'هر ویژگی را به تخم‌مرغ درستش بکش (یا اوّل ویژگی و بعد جعبه را بزن).', mount: eggGame },
      { id: 'sort', tab: '⚖️ فیزیکی یا شیمیایی؟', title: 'فیزیکی یا شیمیایی؟ (صفحهٔ ۱۲)', intro: 'هر تغییر را در جعبهٔ درست بگذار. یادت باشد: اگر مادّهٔ جدیدی به وجود بیاید، تغییر شیمیایی است.', mount: sortGame },
      { id: 'doogh', tab: '🫧 نوشیدنی گازدار', title: 'تهیهٔ نوشیدنی گازدار (صفحهٔ ۱۳)', intro: 'مرحله‌ها را به ترتیب بچین؛ بعد بگو در هر مرحله چه تغییری رخ داده است.', mount: dooghGame },
      { id: 'speed', tab: '⚡ سریع یا کند؟', title: 'سریع یا کند؟ (صفحه‌های ۱۳ و ۱۴)', intro: 'بگو هر تغییر در کدام حالت تندتر است؛ بعد تغییرها را به سریع و کند تقسیم کن.', mount: speedGame },
      { id: 'human', tab: '👷 دخالت انسان', title: 'با دخالت انسان یا بدون آن؟ (صفحه‌های ۱۴ و ۱۵)', intro: 'هر تغییر را در جعبهٔ درست بگذار.', mount: humanGame }
    ]
  });
})();
