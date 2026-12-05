/* مدرسهٔ علوم پنجم — درس ۳: رنگین کمان (صفحه‌های ۱۷ تا ۲۴)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 3)؛ این‌جا فقط بازی‌ها و آزمایشگاه‌ها. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var RB = [['قرمز', '#e53935'], ['نارنجی', '#fb8c00'], ['زرد', '#fdd835'], ['سبز', '#43a047'], ['آبی', '#1e88e5'], ['نیلی', '#3949ab'], ['بنفش', '#8e24aa']];
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var uid = 0;

  /* پرسش چندگزینه‌ای کوچک داخل بازی‌ها: opts[0] جواب درست است. cb(بدون اشتباه؟) */
  function ask(root, G, o, cb) {
    var box = G.el('div', 'ol-ask', root), tries = 0, picked = [];
    box.innerHTML = '<div class="qq"></div><div class="ol-opts" role="group"></div><div class="ol-msg" aria-live="polite"></div>';
    box.querySelector('.qq').textContent = o.q;
    var bx = box.querySelector('.ol-opts'), msg = box.querySelector('.ol-msg'), done = false;
    G.shuffle(o.opts.map(function (t, i) { return [t, i === 0]; })).forEach(function (p) {
      var b = G.el('button', 'ol-opt', bx); b.type = 'button'; b.textContent = p[0];
      b.onclick = function () {
        if (done || b.classList.contains('no')) return;
        picked.push(p[0]);
        G.answer({ id: o.id, q: o.q, ans: picked.join(' ← '), correct: o.opts[0], ok: p[1], attempts: tries + 1 });
        if (p[1]) {
          done = true; b.classList.add('ok'); msg.className = 'ol-msg ok'; msg.textContent = o.why || 'آفرین! درست است.';
          cb && cb(tries === 0, tries);
        } else { tries++; b.classList.add('no'); msg.className = 'ol-msg no'; msg.textContent = o.hint || 'نه، دوباره فکر کن.'; }
      };
    });
    try { box.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
    return box;
  }
  /* چند پرسش پشت سر هم؛ cb(تعداد اشتباه) */
  function asks(root, G, list, cb, m) {
    m = m || 0;
    if (!list.length) { cb(m); return; }
    ask(root, G, list[0], function (ok) { asks(root, G, list.slice(1), cb, m + (ok ? 0 : 1)); });
  }
  function svgEl(parent, w, h, label) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } else s.setAttribute('aria-hidden', 'true');
    parent.appendChild(s); return s;
  }
  function anim(dur, f, end) {
    if (reduced()) { f(1); end && end(); return; }
    var t0 = null;
    (function step(now) { if (t0 == null) t0 = now; var p = Math.min(1, (now - t0) / dur); f(p); if (p < 1) requestAnimationFrame(step); else end && end(); })(performance.now());
  }
  /* لغزنده با برچسب و مقدار */
  function slider(parent, G, o) {
    var w = G.el('div', 'ol-rng', parent), id = 'olr' + (++uid);
    w.innerHTML = '<label for="' + id + '">' + esc(o.label) + '</label><input type="range" id="' + id + '" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.value + '"><output for="' + id + '"></output>';
    var inp = w.querySelector('input'), out = w.querySelector('output');
    function upd() { var v = +inp.value; out.textContent = o.fmt ? o.fmt(v) : FA(v); inp.setAttribute('aria-valuetext', out.textContent); o.on && o.on(v); }
    inp.addEventListener('input', upd); upd();
    return inp;
  }
  function again(root, G, fn) { var c = G.el('div', 'ol-center', root); var b = G.el('button', 'ol-btn ghost', c, 'از اول'); b.type = 'button'; b.onclick = fn; }
  function sun(g, x, y, r) {
    var s = S(g, 'g', {});
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; S(s, 'line', { x1: x + Math.cos(a) * (r + 3), y1: y + Math.sin(a) * (r + 3), x2: x + Math.cos(a) * (r + 10), y2: y + Math.sin(a) * (r + 10), stroke: '#f9a825', 'stroke-width': 3, 'stroke-linecap': 'round' }); }
    S(s, 'circle', { cx: x, cy: y, r: r, fill: '#ffd54f', stroke: '#f9a825', 'stroke-width': 2 });
    return s;
  }
  /* نوار رنگی رنگین‌کمان (طیف) */
  function spectrum(g, x, y, w, h, vertical) {
    var s = S(g, 'g', {});
    RB.forEach(function (c, i) {
      if (vertical) S(s, 'rect', { x: x, y: y + i * h / 7, width: w, height: h / 7 + .5, fill: c[1] });
      else S(s, 'rect', { x: x + i * w / 7, y: y, width: w / 7 + .5, height: h, fill: c[1] });
    });
    return s;
  }

  /* ═════════ ۱) رنگین‌کمان بساز (صفحهٔ ۱۸) ═════════ */
  function rainbowGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>مرحلهٔ ۱:</b> در یک روز آفتابی در حیاط مدرسه هستی و یک آب‌فشان در دست داری. اول بگو کجا بایستی.');
      var sim = G.el('div', 'ol-sim', root), sv = svgEl(sim, 360, 220, 'حیاط مدرسه، خورشید و دانش‌آموزی با آب‌فشان');
      S(sv, 'rect', { x: 0, y: 0, width: 360, height: 220, fill: '#e3f2fd' });
      S(sv, 'rect', { x: 0, y: 170, width: 360, height: 50, fill: '#c5e1a5' });
      sun(sv, 320, 40, 18);
      var arcs = S(sv, 'g', { opacity: 0 });
      RB.forEach(function (c, i) { S(arcs, 'path', { d: 'M' + (40 + i * 5) + ' 170 A ' + (90 - i * 5) + ' ' + (90 - i * 5) + ' 0 0 1 ' + (220 - i * 5) + ' 170', fill: 'none', stroke: c[1], 'stroke-width': 5, opacity: .8 }); });
      var mist = S(sv, 'g', { opacity: 0 });
      for (var i = 0; i < 46; i++) S(mist, 'circle', { cx: 60 + (i * 37) % 150, cy: 80 + (i * 23) % 90, r: 1.6 + (i % 3) * .6, fill: '#90caf9' });
      var kid = S(sv, 'g', { transform: 'translate(250 0)' });
      S(kid, 'circle', { cx: 0, cy: 112, r: 12, fill: '#ffcc80', stroke: '#8d6e63', 'stroke-width': 2 });
      S(kid, 'rect', { x: -11, y: 124, width: 22, height: 34, rx: 6, fill: '#5c6bc0' });
      S(kid, 'rect', { x: -10, y: 156, width: 8, height: 16, fill: '#37474f' }); S(kid, 'rect', { x: 2, y: 156, width: 8, height: 16, fill: '#37474f' });
      var face = S(kid, 'g', {});
      S(face, 'circle', { cx: 5, cy: 110, r: 1.8, fill: '#3e2723' });
      var arm = S(kid, 'g', {});
      S(arm, 'line', { x1: 0, y1: 132, x2: 24, y2: 126, stroke: '#ffcc80', 'stroke-width': 5, 'stroke-linecap': 'round' });
      S(arm, 'rect', { x: 22, y: 116, width: 10, height: 16, rx: 3, fill: '#e53935' });
      var q = G.el('div', '', root);
      ask(q, G, { id: 'stand', q: 'برای دیدن رنگین‌کمانِ آب‌فشان، کجا باید بایستی؟', opts: ['پشت به آفتاب', 'رو به آفتاب'], why: 'درست! خورشید باید پشت سرت باشد تا رنگین‌کمان را روبه‌رویت ببینی.' }, function (ok) {
        if (!ok) M++;
        face.setAttribute('transform', 'translate(-10 0)'); arm.setAttribute('transform', 'translate(0 0) scale(-1 1)');
        var c = G.el('div', 'ol-center', q), b = G.el('button', 'ol-btn', c, '💦 در هوا آب بپاش'); b.type = 'button';
        b.onclick = function () {
          b.disabled = true;
          anim(2600, function (p) {
            mist.setAttribute('opacity', Math.min(1, p * 3).toFixed(2));
            mist.setAttribute('transform', 'translate(' + (Math.sin(p * 20) * 3).toFixed(1) + ' 0)');
            arcs.setAttribute('opacity', Math.max(0, (p - .3) / .7).toFixed(2));
          }, function () { b.remove(); colors(q); });
        };
      });
    }
    function colors(q) {
      G.el('p', 'ol-p', q, '<b>مرحلهٔ ۲:</b> رنگین‌کمان تشکیل شد! حالا مثل نقّاشی کتاب، رنگ‌هایش را به ترتیب از بالای کمان (بیرون) تا پایین (درون) بزن.').style.marginTop = '12px';
      var og = G.el('div', '', q);
      G.order(og, { q: 'ترتیب رنگ‌های رنگین‌کمان', steps: RB.map(function (c) { return c[0]; }), doneText: 'آفرین! قرمز، نارنجی، زرد، سبز، آبی، نیلی و بنفش؛ درست مثل رنگین‌کمان آسمان.',
        onDone: function (m) {
          M += m; var a = og.querySelector('[data-again]'); if (a) a.remove();
          Array.prototype.forEach.call(og.querySelectorAll('.ol-ord li'), function (li, i) { li.style.color = RB[i][1] === '#fdd835' ? '#b28704' : RB[i][1]; });
          asks(q, G, [
            { id: 'compare', q: 'رنگ‌های این رنگین‌کمان با رنگین‌کمان آسمان (صفحهٔ پیش) چه فرقی دارد؟', opts: ['همان رنگ‌ها و به همان ترتیب است؛ فقط کوچک‌تر است', 'رنگ‌هایش کاملاً فرق دارد', 'ترتیب رنگ‌هایش برعکس است'] },
            { id: 'hose', q: 'چرا برای درست کردن رنگین‌کمان از شیلنگ آب استفاده نمی‌کنیم؟', opts: ['آب زیادی به هدر می‌رود و اسراف می‌شود', 'با شیلنگ رنگین‌کمان سیاه می‌شود', 'شیلنگ نور خورشید را خاموش می‌کند'], why: 'درست! هشدار کتاب: اسراف نکنیم؛ یک آب‌فشان کوچک کافی است.' }
          ], function (mm) { M += mm; G.done(G.starsFor(M), 3, 3); again(q, G, start); });
        } });
    }
    start();
  }

  /* ═════════ ۲) آینه در ظرف آب (صفحهٔ ۱۹) ═════════ */
  function mirrorGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>مرحلهٔ ۱:</b> مرحله‌های «آزمایش کنید» را به ترتیب کتاب بزن.');
      var og = G.el('div', '', root);
      G.order(og, { q: 'ترتیب آزمایش آینه در ظرف آب', steps: ['۲/۳ حجم یک ظرف بزرگ را از آب پر کن.', 'یک آینهٔ تخت را در حالت کج، درون آن نگه دار.', 'ظرف و آینه را کنار دیوار و روبه‌روی نور خورشید بگذار.', 'ظرف و آینه را آن قدر جابه‌جا کن تا رنگ‌های نور روی دیوار دیده شود.'],
        onDone: function (m) { M += m; var a = og.querySelector('[data-again]'); if (a) a.remove(); lab(); } });
    }
    function lab() {
      var w = G.el('div', '', root);
      G.el('p', 'ol-p', w, '<b>مرحلهٔ ۲:</b> آینه را با لغزنده کج کن تا نوری که از آینه برمی‌گردد به دیوار بخورد و رنگ‌ها روی دیوار دیده شود.').style.marginTop = '12px';
      var sim = G.el('div', 'ol-sim', w), sv = svgEl(sim, 360, 240, 'ظرف آب، آینهٔ کج، نور خورشید و دیوار');
      S(sv, 'rect', { x: 0, y: 0, width: 360, height: 240, fill: '#fffaf0' });
      S(sv, 'rect', { x: 0, y: 0, width: 40, height: 240, fill: '#d7ccc8' });
      var tw = S(sv, 'text', { x: 20, y: 228, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#5d4037', 'font-family': 'Vazirmatn, Tahoma' }); tw.textContent = 'دیوار';
      sun(sv, 330, 26, 14);
      S(sv, 'path', { d: 'M150 150 L162 214 H318 L330 150', fill: '#e3f2fd', stroke: '#90a4ae', 'stroke-width': 3 });
      S(sv, 'rect', { x: 153, y: 166, width: 174, height: 46, fill: '#81d4fa', opacity: .55 });
      var inRay = S(sv, 'line', { stroke: '#fbc02d', 'stroke-width': 4, 'stroke-linecap': 'round' });
      var outRay = S(sv, 'line', { stroke: '#fff59d', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .9 });
      var mir = S(sv, 'line', { stroke: '#546e7a', 'stroke-width': 5, 'stroke-linecap': 'round' });
      var spot = S(sv, 'g', { opacity: 0 }); spectrum(spot, 34, -14, 8, 28, true);
      var P = { x: 240, y: 190 }, d = { x: -0.61, y: 0.79 };
      inRay.setAttribute('x1', P.x - d.x * 230); inRay.setAttribute('y1', P.y - d.y * 230); inRay.setAttribute('x2', P.x); inRay.setAttribute('y2', P.y);
      var msg = G.el('div', 'ol-msg', w); msg.setAttribute('aria-live', 'polite');
      var hit = false, found = false;
      slider(w, G, { label: '📐 کجیِ آینه', min: 0, max: 60, value: 45, fmt: function (v) { return FA(v) + ' درجه'; }, on: function (a) {
        var r = a * Math.PI / 180, mx = Math.cos(r) * 34, my = -Math.sin(r) * 34;
        mir.setAttribute('x1', P.x - mx); mir.setAttribute('y1', P.y - my); mir.setAttribute('x2', P.x + mx); mir.setAttribute('y2', P.y + my);
        var n = { x: Math.sin(r), y: Math.cos(r) }, dn = d.x * n.x + d.y * n.y, o = { x: d.x - 2 * dn * n.x, y: d.y - 2 * dn * n.y };
        var y = 1e9, ex, ey;
        if (o.x < 0) { var t = (40 - P.x) / o.x; y = P.y + t * o.y; }
        if (y > 20 && y < 168) { ex = 40; ey = y; } else { var t2 = 260; ex = P.x + o.x * t2; ey = P.y + o.y * t2; if (o.y > 0) { var t3 = (212 - P.y) / o.y; ex = P.x + o.x * t3; ey = 212; } }
        outRay.setAttribute('x1', P.x); outRay.setAttribute('y1', P.y); outRay.setAttribute('x2', ex.toFixed(1)); outRay.setAttribute('y2', ey.toFixed(1));
        hit = y > 20 && y < 168;
        spot.setAttribute('opacity', hit ? 1 : 0); if (hit) spot.setAttribute('transform', 'translate(0 ' + y.toFixed(1) + ')');
        if (!found) { msg.className = 'ol-msg ' + (hit ? 'ok' : 'no'); msg.textContent = hit ? 'رنگ‌ها روی دیوار افتاد! حالا «رنگ‌ها را دیدم» را بزن.' : 'هنوز رنگی روی دیوار نیست؛ آینه را کمتر یا بیشتر کج کن.'; }
      } });
      var c = G.el('div', 'ol-center', w), b = G.el('button', 'ol-btn green', c, '🌈 رنگ‌ها را دیدم'); b.type = 'button';
      b.onclick = function () {
        if (!hit) { M++; msg.className = 'ol-msg no'; msg.textContent = 'هنوز نور به دیوار نخورده است؛ آینه را جابه‌جا کن.'; G.fb(false); return; }
        found = true; b.remove(); msg.className = 'ol-msg ok'; msg.textContent = 'آفرین! رنگ‌های رنگین‌کمان روی دیوار دیده شد.'; G.fb(true);
        asks(w, G, [
          { id: 'what', q: 'روی دیوار چه دیدی؟', opts: ['رنگ‌های رنگین‌کمان', 'فقط یک نقطهٔ سفید', 'سایهٔ سیاه آینه'] },
          { id: 'why', q: 'چه چیزی نور خورشید را تجزیه کرد؟', opts: ['آبِ روی آینه، مثل منشور، رنگ‌های نور را از هم جدا کرد', 'آینه رنگ‌ها را از خودش ساخت', 'دیوار خودش رنگی بود'], why: 'درست! آب، رنگ‌های گوناگون نور خورشید را از هم جدا می‌کند؛ مثل ذرّه‌های آب در آسمان.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 3, 3); again(w, G, start); });
      };
    }
    start();
  }

  /* ═════════ ۳) منشور و لولهٔ خودکار (صفحه‌های ۱۹ و ۲۰) ═════════ */
  function prismGame(root, G) {
    var M = 0, done = 0;
    function start() {
      M = 0; done = 0;
      root.innerHTML = '<p class="ol-p">سه آزمایش کتاب را انجام بده: نور را از لولهٔ شفّاف خودکار و از منشور بگذران و روی کاغذ سفید ببین؛ بعد همین کار را در اتاق تاریک با یک باریکهٔ نور انجام بده.</p><div class="ol-labs"></div><div class="ol-msg" aria-live="polite"></div>';
      var labs = root.querySelector('.ol-labs');
      [
        { id: 'pen', t: '۱. لولهٔ شفّاف خودکار در آفتاب', img: 'pen.jpg', cap: 'لولهٔ خودکار را مقابل نور خورشید بگیر و کاغذ سفید را پشتش بگذار.', obj: 'pen', dark: 0, wide: 16, op: .5 },
        { id: 'prism', t: '۲. منشور در آفتاب', img: 'prism.jpg', cap: 'همین کار را با منشور انجام بده.', obj: 'prism', dark: 0, wide: 30, op: .85 },
        { id: 'dark', t: '۳. منشور در اتاق تاریک', img: 'prism.jpg', cap: 'در اتاق تاریک، یک باریکهٔ نور به منشور بتابان.', obj: 'prism', dark: 1, wide: 38, op: 1 }
      ].forEach(function (L) {
        var c = G.el('div', 'ol-lab', labs);
        c.innerHTML = '<h3>' + esc(L.t) + '</h3><div class="ph"><img src="' + G.img(L.img) + '" alt="' + esc(L.t) + ' — تصویر کتاب"><small>' + esc(L.cap) + '</small></div>';
        var sv = svgEl(c, 300, 170, L.t);
        S(sv, 'rect', { x: 0, y: 0, width: 300, height: 170, fill: L.dark ? '#1c2331' : '#fff8e1', rx: 12 });
        S(sv, 'rect', { x: 250, y: 30, width: 34, height: 120, fill: '#fff', stroke: '#b0bec5', 'stroke-width': 2 });
        if (L.dark) { S(sv, 'rect', { x: 0, y: 70, width: 24, height: 30, fill: '#ffee58' }); }
        else sun(sv, 26, 30, 14);
        var beam = S(sv, 'path', { d: L.dark ? 'M24 85 L130 85' : 'M30 40 L130 85', stroke: '#fff59d', 'stroke-width': L.dark ? 6 : 10, opacity: 0, 'stroke-linecap': 'round' });
        if (L.obj === 'pen') { S(sv, 'rect', { x: 110, y: 70, width: 60, height: 22, rx: 4, fill: '#e1f5fe', stroke: '#4fc3f7', 'stroke-width': 2, opacity: .9 }); S(sv, 'rect', { x: 170, y: 76, width: 8, height: 10, fill: '#90a4ae' }); }
        else S(sv, 'path', { d: 'M140 50 L172 112 H108 Z', fill: '#e1f5fe', stroke: '#4fc3f7', 'stroke-width': 2.5, opacity: .9 });
        var fan = S(sv, 'g', { opacity: 0 });
        RB.forEach(function (rb, i) { var y0 = 90 - L.wide / 2 + i * L.wide / 7; S(fan, 'path', { d: 'M150 88 L250 ' + y0.toFixed(1) + ' L250 ' + (y0 + L.wide / 7).toFixed(1) + ' Z', fill: rb[1], opacity: L.op * .55 }); });
        var band = S(sv, 'g', { opacity: 0 }); spectrum(band, 252, 90 - L.wide / 2, 30, L.wide, true);
        var b = G.el('button', 'ol-btn', c, L.dark ? '🔦 باریکهٔ نور را بتابان' : '☀️ نور را بگذران'); b.type = 'button';
        var qa = G.el('div', '', c);
        b.onclick = function () {
          b.disabled = true;
          anim(1800, function (p) { beam.setAttribute('opacity', Math.min(1, p * 2).toFixed(2)); var q = Math.max(0, (p - .4) / .6); fan.setAttribute('opacity', q.toFixed(2)); band.setAttribute('opacity', (q * L.op).toFixed(2)); }, function () {
            b.remove();
            ask(qa, G, { id: L.id + ':see', q: 'روی کاغذ سفید چه دیده می‌شود؟', opts: L.dark ? ['نوار رنگی بسیار واضحِ رنگین‌کمان', 'هیچ چیز؛ اتاق تاریک است', 'فقط نور سفید'] : ['رنگ‌های رنگین‌کمان', 'فقط سایهٔ سیاه', 'هیچ تغییری؛ فقط نور سفید'] }, function (ok) {
              if (!ok) M++; c.classList.add('done'); done++;
              if (done === 3) finish();
            });
          });
        };
      });
    }
    function finish() {
      var w = G.el('div', '', root);
      var f = G.el('figure', 'bk-fig sm', w); f.innerHTML = '<img src="' + G.img('drops.jpg') + '" alt="تصویر گل‌ها در قطره‌های آب"><figcaption>تصویر گل‌ها در قطره‌های آب (صفحهٔ ۲۰)</figcaption>';
      asks(w, G, [
        { id: 'compare', q: 'نتیجهٔ آزمایش لولهٔ خودکار و منشور را مقایسه کن.', opts: ['هر دو رنگ‌های رنگین‌کمان را ساختند؛ رنگ‌های منشور پهن‌تر و واضح‌تر بود', 'فقط منشور رنگ ساخت؛ لولهٔ خودکار هیچ رنگی نساخت', 'لولهٔ خودکار رنگ‌ها را برعکس ساخت'] },
        { id: 'darkwhy', q: 'چرا در اتاق تاریک رنگ‌ها واضح‌تر دیده شد؟', opts: ['چون نور دیگری در اتاق نبود که رنگ‌ها را کم‌رنگ کند', 'چون منشور در تاریکی رنگ می‌سازد', 'چون باریکهٔ نور، رنگی بود'] },
        { id: 'drop', q: 'به عکس «قطره‌های آب روی برگ» در کتاب نگاه کن. در قطره‌ها چه دیده می‌شود؟', opts: ['تصویر گل‌ها، درون قطره‌ها', 'رنگ‌های رنگین‌کمان', 'هیچ چیز'], why: 'درست! گاهی نور در قطرهٔ آب تجزیه نمی‌شود، بلکه تصویری از جسم درون قطره تشکیل می‌شود.' }
      ], function (mm) {
        M += mm; var m = root.querySelector(':scope > .ol-msg'); m.className = 'ol-msg ok';
        m.textContent = 'آفرین! منشور و لولهٔ شفّاف خودکار، نور را تجزیه می‌کنند؛ یعنی رنگ‌های گوناگون آن را از هم جدا می‌کنند.';
        root.appendChild(m); G.done(G.starsFor(M), 6, 6); again(root, G, start);
      });
    }
    start();
  }

  /* ═════════ ۴) روزنامه را بخوان: لیوان خالی، لیوان آب، ذرّه‌بین (صفحه‌های ۲۰ و ۲۱) ═════════ */
  var NEWS = ['حفاظت از کوه دماوند', 'جشنوارهٔ کتاب کودک', 'باغ پرندگان شهر', 'صرفه‌جویی در مصرف آب'];
  var FILL = 'دانش‌آموزان دبستان امروز در اردوی علمی شرکت کردند و دربارهٔ نور و رنگ آزمایش‌های جالبی انجام دادند. گزارش‌ها نشان می‌دهد که خواندن کتاب در خانواده‌ها بیشتر شده است. هواشناسی برای فردا هوای آفتابی همراه با وزش باد ملایم پیش‌بینی کرده است. ';
  function newsGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      var head = NEWS[Math.floor(Math.random() * NEWS.length)];
      G.el('p', 'ol-p', root, 'این روزنامه نوشته‌های خیلی ریزی دارد. یک وسیله انتخاب کن، آن را روی روزنامه بکش (یا با کلیدهای جهت جابه‌جا کن) و با لغزنده دور و نزدیکش کن. <b>هر سه وسیله را امتحان کن</b> و تیتر ریز وسط روزنامه را بخوان.');
      var tools = G.el('div', 'ol-tools', root);
      var paper = G.el('div', 'ol-news', root); paper.tabIndex = 0; paper.setAttribute('aria-label', 'روزنامه با نوشته‌های ریز؛ با کلیدهای جهت، وسیله را جابه‌جا کن');
      var txt = '<div class="nw">' + esc(FILL + FILL + FILL + FILL) + '<b class="hd">' + esc(head) + '</b>' + esc(FILL + FILL + FILL + FILL + FILL) + '</div>';
      paper.innerHTML = txt + '<div class="lens" aria-hidden="true"><div class="lin">' + txt + '</div><i class="rim"></i></div>';
      var lens = paper.querySelector('.lens'), lin = paper.querySelector('.lin');
      var T = { empty: { n: '🥛 لیوان خالی', k: 1.04, img: 'glass-news.jpg' }, water: { n: '💧 لیوان پر از آب', k: 1.9 }, mag: { n: '🔍 ذرّه‌بین', k: 2.7 } };
      var cur = 'empty', tried = {}, dist = 3, px = 0.5, py = 0.5, readOk = false, placed = false;
      Object.keys(T).forEach(function (k) {
        var b = G.el('button', 'ol-btn ghost', tools, T[k].n); b.type = 'button'; b.setAttribute('aria-pressed', String(k === cur));
        b.onclick = function () { cur = k; Array.prototype.forEach.call(tools.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); };
      });
      var msg = G.el('div', 'ol-msg', root); msg.setAttribute('aria-live', 'polite');
      slider(root, G, { label: '↕️ فاصله از روزنامه', min: 0, max: 10, value: 3, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) { dist = v; draw(); } });
      function mag() {
        var t = T[cur], k = t.k;
        if (cur === 'empty') return { s: 1.04, blur: 0 };
        var peak = cur === 'water' ? 4 : 6, f = dist <= peak ? dist / peak : 1, s = 1 + (k - 1) * (0.35 + 0.65 * f);
        var blur = Math.max(0, dist - peak - 1) * 1.4;
        return { s: s, blur: blur };
      }
      function draw() {
        var W = paper.clientWidth, H = paper.clientHeight, R = 64;
        if (!W) return;
        if (!placed) { placed = true; var hd = paper.querySelector('.nw .hd'); if (hd) { px = Math.min(.95, Math.max(.05, (hd.offsetLeft + hd.offsetWidth / 2) / W)); py = Math.min(.92, Math.max(.08, (hd.offsetTop + hd.offsetHeight / 2) / H)); } }
        var cx = px * W, cy = py * H, m = mag();
        lens.style.left = (cx - R) + 'px'; lens.style.top = (cy - R) + 'px';
        lin.style.width = W + 'px'; lin.style.height = H + 'px';
        lin.style.transformOrigin = cx + 'px ' + cy + 'px';
        lin.style.transform = 'translate(' + (R - cx) + 'px,' + (R - cy) + 'px) scale(' + m.s.toFixed(3) + ')';
        lin.style.filter = m.blur ? 'blur(' + m.blur.toFixed(1) + 'px)' : '';
        lens.dataset.t = cur;
        tried[cur] = 1;
        var n = Object.keys(tried).length;
        msg.className = 'ol-msg';
        msg.textContent = (cur === 'empty' ? 'با لیوان خالی، نوشته‌ها تقریباً همان‌قدر ریزند.' : m.blur > 2 ? 'وسیله خیلی دور است؛ نوشته‌ها تار شدند!' : 'نوشته‌ها درشت‌تر شدند!') + ' (' + FA(n) + ' از ۳ وسیله امتحان شد)';
        if (n === 3 && !readOk) { readOk = true; quiz(head); }
      }
      function moveTo(e) { var r = paper.getBoundingClientRect(); px = Math.min(.95, Math.max(.05, (e.clientX - r.left) / r.width)); py = Math.min(.92, Math.max(.08, (e.clientY - r.top) / r.height)); draw(); }
      paper.addEventListener('pointerdown', function (e) { try { paper.setPointerCapture(e.pointerId); } catch (_) {} moveTo(e); });
      paper.addEventListener('pointermove', function (e) { if (paper.hasPointerCapture && paper.hasPointerCapture(e.pointerId)) moveTo(e); });
      paper.addEventListener('keydown', function (e) {
        var dx = { ArrowLeft: -.05, ArrowRight: .05 }[e.key] || 0, dy = { ArrowUp: -.06, ArrowDown: .06 }[e.key] || 0;
        if (dx || dy) { e.preventDefault(); px = Math.min(.95, Math.max(.05, px + dx)); py = Math.min(.92, Math.max(.08, py + dy)); draw(); }
      });
      tried = {};
      if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(paper);
      function quiz(h) {
        var w = G.el('div', '', root);
        var others = NEWS.filter(function (x) { return x !== h; });
        asks(w, G, [
          { id: 'head', q: 'تیتر ریز وسط روزنامه چه بود؟ (اگر نخواندی، دوباره با ذرّه‌بین نگاه کن)', opts: [h].concat(others) },
          { id: 'empty', q: 'لیوان خالی روی روزنامه چه کرد؟', opts: ['تقریباً هیچ؛ نوشته‌ها همان‌قدر ریز ماندند', 'نوشته‌ها را خیلی درشت کرد', 'نوشته‌ها را پاک کرد'] },
          { id: 'water', q: 'وقتی لیوان را پر از آب کردیم، چه شد؟', opts: ['نوشته‌ها درشت‌تر و خواناتر شدند؛ آب و لیوان مثل ذرّه‌بین شدند', 'نوشته‌ها کوچک‌تر شدند', 'نوشته‌ها رنگین‌کمانی شدند'] },
          { id: 'far', q: 'وقتی لیوان یا ذرّه‌بین را زیاد از روزنامه دور کردیم، چه دیدیم؟', opts: ['نوشته‌ها تار شدند', 'نوشته‌ها همیشه واضح‌تر شدند', 'هیچ فرقی نکرد'] },
          { id: 'name', q: 'چرا به ذرّه‌بین «عدسی» هم می‌گویند؟', opts: ['چون آن را از شیشه یا پلاستیک شفّاف و به شکل عدس می‌سازند', 'چون با آن عدس می‌پزند', 'چون رنگش مثل عدس است'] }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 5, 5); again(w, G, start); });
      }
    }
    start();
  }

  /* ═════════ ۵) نقطهٔ روشن ذرّه‌بین و جدول (صفحه‌های ۲۱ و ۲۲) ═════════ */
  function focusGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      var F = [9 + Math.floor(Math.random() * 3), 16 + Math.floor(Math.random() * 4), 25 + Math.floor(Math.random() * 4)];
      var cur = 0, rec = [null, null, null], d = 36, hold = 0, timer = null;
      G.el('p', 'ol-p', root, 'ذرّه‌بین را با لغزنده به کاغذ نزدیک و دور کن تا نور خورشید در <b>یک نقطهٔ روشنِ کوچک</b> جمع شود. بعد «اندازه بگیر» را بزن تا فاصله در جدول نوشته شود. این کار را برای هر سه ذرّه‌بین انجام بده.');
      var tools = G.el('div', 'ol-tools', root);
      ['🔍 ذرّه‌بین ۱ (کوچک)', '🔍 ذرّه‌بین ۲ (متوسط)', '🔍 ذرّه‌بین ۳ (بزرگ)'].forEach(function (t, i) {
        var b = G.el('button', 'ol-btn ghost', tools, t); b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0));
        b.onclick = function () { cur = i; Array.prototype.forEach.call(tools.children, function (x, j) { x.setAttribute('aria-pressed', String(j === i)); }); draw(); };
      });
      var sim = G.el('div', 'ol-sim', root), sv = svgEl(sim, 360, 260, 'ذرّه‌بین بالای کاغذ و پرتوهای نور خورشید');
      S(sv, 'rect', { x: 0, y: 0, width: 360, height: 260, fill: '#fffde7' });
      sun(sv, 40, 26, 14);
      S(sv, 'rect', { x: 60, y: 236, width: 240, height: 12, fill: '#fff', stroke: '#b0bec5', 'stroke-width': 2 });
      var rays = S(sv, 'g', {}), lensG = S(sv, 'g', {});
      var lensE = S(lensG, 'ellipse', { cx: 180, rx: 60, ry: 7, fill: '#b3e5fc', stroke: '#0288d1', 'stroke-width': 3, opacity: .9 });
      var handle = S(lensG, 'line', { x1: 240, x2: 300, stroke: '#5d4037', 'stroke-width': 7, 'stroke-linecap': 'round' });
      var spot = S(sv, 'ellipse', { cx: 180, cy: 238, fill: '#fff59d', stroke: '#ffca28', 'stroke-width': 1 });
      var smoke = S(sv, 'g', { opacity: 0 });
      for (var i = 0; i < 3; i++) S(smoke, 'path', { d: 'M' + (174 + i * 6) + ' 232 q-6 -10 0 -18 q6 -8 0 -16', fill: 'none', stroke: '#9e9e9e', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
      var hot = S(sv, 'text', { x: 180, y: 222, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#d84315', 'font-family': 'Vazirmatn, Tahoma', opacity: 0 }); hot.textContent = '🔥 این نقطه داغ است!';
      var tbl = G.el('div', 'bk-tw', root);
      tbl.innerHTML = '<table class="ol-gt"><thead><tr><th>شمارهٔ ذرّه‌بین</th><th>۱</th><th>۲</th><th>۳</th></tr></thead><tbody><tr><td>فاصلهٔ وسط ذرّه‌بین تا نقطهٔ روشن</td><td data-c="0">…</td><td data-c="1">…</td><td data-c="2">…</td></tr></tbody></table>';
      var msg = G.el('div', 'ol-msg', root); msg.setAttribute('aria-live', 'polite');
      var inp = slider(root, G, { label: '↕️ فاصلهٔ ذرّه‌بین تا کاغذ', min: 2, max: 40, value: 36, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) { d = v; draw(); } });
      var c = G.el('div', 'ol-center', root), mb = G.el('button', 'ol-btn green', c, '📏 اندازه بگیر و در جدول بنویس'); mb.type = 'button';
      function draw() {
        var f = F[cur], ly = 236 - d * 5.2, rx = 34 + cur * 13;
        lensE.setAttribute('cy', ly); lensE.setAttribute('rx', rx); handle.setAttribute('x1', 180 + rx); handle.setAttribute('x2', 180 + rx + 50); handle.setAttribute('y1', ly); handle.setAttribute('y2', ly);
        var fy = ly + f * 5.2, k = Math.abs(d - f) / f, sr = Math.max(2.5, rx * Math.min(1.2, k));
        spot.setAttribute('rx', sr.toFixed(1)); spot.setAttribute('ry', Math.max(1.5, sr / 5).toFixed(1));
        spot.setAttribute('opacity', Math.min(1, .35 + 2.2 / sr).toFixed(2));
        while (rays.firstChild) rays.removeChild(rays.firstChild);
        [-1, -.5, 0, .5, 1].forEach(function (u) {
          var x = 180 + u * rx;
          S(rays, 'line', { x1: x, y1: 0, x2: x, y2: ly, stroke: '#ffd54f', 'stroke-width': 2, opacity: .8 });
          var tx = x + (180 - x) * (236 - ly) / (fy - ly);
          S(rays, 'line', { x1: x, y1: ly, x2: tx.toFixed(1), y2: 236, stroke: '#ffb300', 'stroke-width': 1.6, opacity: .8 });
        });
        var near = Math.abs(d - f) <= 1;
        hot.setAttribute('opacity', near ? 1 : 0);
        clearTimeout(timer); smoke.setAttribute('opacity', 0);
        if (near) timer = setTimeout(function () { smoke.setAttribute('opacity', .9); msg.className = 'ol-msg no'; msg.textContent = 'کاغذ دارد می‌سوزد! نقطهٔ روشن را مدّت زیادی روی کاغذ نگه ندار. ⚠️'; }, 2600);
        msg.className = 'ol-msg ' + (near ? 'ok' : ''); msg.textContent = near ? 'نقطهٔ روشن کوچک و پرنور شد! حالا اندازه بگیر.' : (d < f ? 'ذرّه‌بین را کمی دورتر کن…' : 'ذرّه‌بین را کمی نزدیک‌تر کن…');
      }
      mb.onclick = function () {
        var f = F[cur], ok = Math.abs(d - f) <= 1;
        G.answer({ id: 'lens' + (cur + 1), q: 'فاصلهٔ کانون ذرّه‌بین ' + FA(cur + 1), ans: FA(d) + ' سانتی‌متر', correct: FA(f) + ' سانتی‌متر', ok: ok });
        if (!ok) { M++; msg.className = 'ol-msg no'; msg.textContent = 'نقطهٔ روشن هنوز پخش است؛ جایی را پیدا کن که نقطه از همه کوچک‌تر شود.'; return; }
        rec[cur] = d; tbl.querySelector('[data-c="' + cur + '"]').textContent = FA(d) + ' سانتی‌متر';
        var left = rec.indexOf(null);
        if (left >= 0) { tools.children[left].click(); inp.value = 38; inp.dispatchEvent(new Event('input')); msg.className = 'ol-msg ok'; msg.textContent = 'در جدول نوشته شد! حالا ذرّه‌بین ' + FA(left + 1) + ' را امتحان کن.'; return; }
        clearTimeout(timer); mb.remove(); tools.remove();
        var w = G.el('div', '', root);
        asks(w, G, [
          { id: 'result', q: 'از جدول چه نتیجه‌ای می‌گیری؟', opts: ['فاصلهٔ نقطهٔ روشن تا ذرّه‌بین در ذرّه‌بین‌های مختلف فرق دارد', 'در همهٔ ذرّه‌بین‌ها این فاصله دقیقاً یکی است', 'ذرّه‌بین نور را پخش می‌کند و نقطه نمی‌سازد'] },
          { id: 'hand', q: 'اگر دستت را یک لحظه در نقطهٔ روشن بگذاری، چه حس می‌کنی؟', opts: ['داغ است؛ ذرّه‌بین نور را در آن نقطه جمع کرده است', 'سرد است', 'هیچ حسّی ندارد'], why: 'درست! فقط یک لحظه؛ بیشتر از آن دست می‌سوزد.' },
          { id: 'name', q: 'نقطه‌ای که ذرّه‌بین نور خورشید را در آن جمع می‌کند، چه نام دارد؟', opts: ['کانون عدسی', 'منشور', 'رنگین‌کمان'] }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 6, 6); again(w, G, start); });
      };
      draw();
    }
    start();
  }

  /* ═════════ ۶) تصویر شعلهٔ شمع روی کاغذ (صفحه‌های ۲۲ و ۲۳) ═════════ */
  function candleGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      var f = 16, u = 50, got = { big: 0, small: 0 }, fid = 'olcb' + (++uid);
      G.el('p', 'ol-p', root, 'شمع روشن است و کاغذ در فاصلهٔ <b>یک متری</b> شمع است. ذرّه‌بین را با لغزنده بین شمع و کاغذ جابه‌جا کن تا تصویر شعله روی کاغذ <b>واضح</b> شود و «تصویر واضح شد» را بزن. <b>دو جای مختلف</b> برای ذرّه‌بین پیدا کن!');
      var sim = G.el('div', 'ol-sim', root), sv = svgEl(sim, 360, 200, 'شمع، ذرّه‌بین و صفحهٔ کاغذ در یک متری');
      sv.innerHTML = '<defs><filter id="' + fid + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0"/></filter></defs>';
      S(sv, 'rect', { x: 0, y: 0, width: 360, height: 200, fill: '#2b2f3a' });
      S(sv, 'rect', { x: 0, y: 160, width: 360, height: 40, fill: '#c62828' });
      S(sv, 'rect', { x: 22, y: 100, width: 16, height: 60, rx: 3, fill: '#fdd835' });
      S(sv, 'line', { x1: 30, y1: 100, x2: 30, y2: 94, stroke: '#333', 'stroke-width': 2 });
      var flame = S(sv, 'path', { d: 'M30 66 Q20 84 24 92 Q30 100 36 92 Q40 84 30 66 Z', fill: '#ffb300' });
      S(sv, 'path', { d: 'M30 78 Q26 88 28 92 Q30 95 32 92 Q34 88 30 78 Z', fill: '#fff59d' });
      S(sv, 'rect', { x: 330, y: 30, width: 12, height: 130, fill: '#fafafa', stroke: '#bdbdbd', 'stroke-width': 2 });
      var img = S(sv, 'g', { filter: 'url(#' + fid + ')' });
      var ig = S(img, 'g', {});
      S(ig, 'path', { d: 'M0 -17 Q-6 -6 -4 -1 Q0 4 4 -1 Q6 -6 0 -17 Z', fill: '#ffb300' });
      S(ig, 'path', { d: 'M0 -10 Q-2 -4 -1 -1 Q0 1 1 -1 Q2 -4 0 -10 Z', fill: '#fff59d' });
      S(ig, 'line', { x1: 0, y1: 1, x2: 0, y2: 5, stroke: '#555', 'stroke-width': 1 });
      var lensG = S(sv, 'g', {});
      S(lensG, 'ellipse', { cx: 0, cy: 82, rx: 6, ry: 26, fill: '#b3e5fc', stroke: '#0288d1', 'stroke-width': 2.5, opacity: .85 });
      S(lensG, 'line', { x1: 0, y1: 108, x2: 0, y2: 150, stroke: '#5d4037', 'stroke-width': 5, 'stroke-linecap': 'round' });
      var ruler = S(sv, 'g', {});
      for (var i = 0; i <= 10; i++) { S(ruler, 'line', { x1: 30 + i * 30, y1: 172, x2: 30 + i * 30, y2: i % 5 ? 178 : 182, stroke: '#fff', 'stroke-width': 1.5 }); }
      var rl = S(sv, 'text', { x: 180, y: 195, 'text-anchor': 'middle', 'font-size': 10, fill: '#fff', 'font-family': 'Vazirmatn, Tahoma' }); rl.textContent = 'متر نواری: ۱۰۰ سانتی‌متر';
      var msg = G.el('div', 'ol-msg', root); msg.setAttribute('aria-live', 'polite');
      var state = { e: 1, m: 1 };
      slider(root, G, { label: '↔️ فاصلهٔ ذرّه‌بین از شمع', min: 6, max: 94, value: 50, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) {
        u = v; var vv = 100 - u, e = Math.abs(1 / u + 1 / vv - 1 / f), m = vv / u;
        lensG.setAttribute('transform', 'translate(' + (30 + u * 3) + ' 0)');
        var sc = Math.max(.25, Math.min(3.6, m)), blur = Math.min(9, e * 900), vb = Math.max(0, blur - 1.5);
        ig.setAttribute('transform', 'translate(336 95) scale(' + (sc * .8).toFixed(2) + ' ' + (-sc).toFixed(2) + ')');
        sv.querySelector('#' + fid + ' feGaussianBlur').setAttribute('stdDeviation', vb.toFixed(2));
        img.setAttribute('opacity', Math.max(.15, 1 - vb / 10).toFixed(2));
        state = { e: e, m: m };
        msg.className = 'ol-msg'; msg.textContent = blur < 2.5 ? 'تصویر شعله روی کاغذ واضح شد! 👀' : 'تصویر روی کاغذ تار است؛ ذرّه‌بین را جابه‌جا کن.';
      } });
      var c = G.el('div', 'ol-center', root), b = G.el('button', 'ol-btn green', c, '✨ تصویر واضح شد'); b.type = 'button';
      var note = G.el('p', 'ol-count', root, '');
      b.onclick = function () {
        var sharp = state.e * 900 < 2.5, kind = state.m > 1 ? 'big' : 'small';
        G.answer({ id: 'sharp', q: 'پیدا کردن جای ذرّه‌بین برای تصویر واضح', ans: FA(u) + ' سانتی‌متر از شمع', correct: '۲۰ یا ۸۰ سانتی‌متر از شمع', ok: sharp });
        if (!sharp) { M++; msg.className = 'ol-msg no'; msg.textContent = 'هنوز تصویر تار است؛ آرام‌تر جابه‌جا کن و به تصویر روی کاغذ نگاه کن.'; return; }
        if (got[kind]) { msg.className = 'ol-msg'; msg.textContent = 'این جا را پیدا کرده بودی؛ حالا جای دیگری پیدا کن (ذرّه‌بین را به طرف دیگر ببر).'; return; }
        got[kind] = 1; msg.className = 'ol-msg ok';
        msg.textContent = kind === 'big' ? 'آفرین! ذرّه‌بین نزدیک شمع است و تصویر شعله، بزرگ‌تر از خود شعله است.' : 'آفرین! ذرّه‌بین نزدیک کاغذ است و تصویر شعله، کوچک‌تر از خود شعله است.';
        note.textContent = 'پیدا شده: ' + (got.big ? '✓ تصویر بزرگ ' : '○ تصویر بزرگ ') + (got.small ? ' ✓ تصویر کوچک' : ' ○ تصویر کوچک');
        if (got.big && got.small) {
          b.remove(); var w = G.el('div', '', root);
          asks(w, G, [
            { id: 'diff', q: 'تصویر شعلهٔ شمع با شعلهٔ اصلی چه تفاوتی دارد؟', opts: ['وارونه است: نوک شعله پایین دیده می‌شود', 'درست مثل شعله و سرِ پاست', 'رنگین‌کمانی است'] },
            { id: 'size', q: 'وقتی ذرّه‌بین نزدیک کاغذ بود، تصویر شعله چگونه بود؟', opts: ['کوچک‌تر از شعلهٔ اصلی', 'بزرگ‌تر از شعلهٔ اصلی', 'اصلاً تصویری نبود'] },
            { id: 'result', q: 'از این فعّالیت چه نتیجه‌ای می‌گیری؟', opts: ['ذرّه‌بین می‌تواند تصویر اجسام را روی صفحه بسازد؛ تصویر وارونه است و فقط در جای مناسب واضح است', 'ذرّه‌بین فقط نور را رنگی می‌کند', 'تصویر در هر جایی که ذرّه‌بین باشد واضح است'] }
          ], function (mm) { M += mm; G.done(G.starsFor(M), 5, 5); again(w, G, start); });
        }
      };
    }
    start();
  }

  /* ═════════ ۷) لیوان آب و نقّاشی (صفحه‌های ۲۳ و ۲۴) ═════════ */
  function drawingSvg() {
    return '<svg viewBox="0 0 360 170" aria-hidden="true"><rect width="360" height="170" fill="#fff"/>' +
      '<g transform="translate(55 52)" stroke="#1e88e5" stroke-width="2.5" fill="#fff59d">' +
      '<circle cx="0" cy="-20" r="15"/><circle cx="20" cy="0" r="15"/><circle cx="0" cy="20" r="15"/><circle cx="-20" cy="0" r="15"/><circle cx="0" cy="0" r="9" fill="#fff" stroke="#e53935"/></g>' +
      '<g transform="translate(272 46)" fill="none" stroke="#e53935" stroke-width="2.5"><path d="M-40 0 Q-10 -26 26 0 Q-10 26 -40 0 Z" fill="#fff"/><path d="M-40 0 L-58 -14 L-58 14 Z"/><circle cx="12" cy="-4" r="3" fill="#e53935"/>' +
      '<path d="M-22 -10 V10 M-12 -14 V14 M-2 -14 V14"/><path d="M32 -6 h8 M34 4 h10" stroke-width="2"/></g>' +
      '<g transform="translate(180 128)"><path d="M-60 0 H40" stroke="#2e7d32" stroke-width="9" stroke-linecap="round"/><path d="M28 -16 L58 0 L28 16 Z" fill="#2e7d32"/></g></svg>';
  }
  function glassGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      var water = false, d = 12, step = 0;
      G.el('p', 'ol-p', root, 'مقوّا با نقّاشی گل، ماهی و پیکان روی دیوار است و یک لیوان شیشه‌ای خالی در ۱۲ سانتی‌متری آن گذاشته‌ایم. از بدنهٔ لیوان به نقّاشی نگاه کن.');
      var sc = G.el('div', 'ol-glass', root);
      sc.innerHTML = '<div class="dw">' + drawingSvg() + '</div><div class="gl" aria-hidden="true"><div class="gin"><div class="gdw">' + drawingSvg() + '</div></div><i class="wt"></i></div>';
      var gl = sc.querySelector('.gl'), gin = sc.querySelector('.gdw'), wt = sc.querySelector('.wt');
      sc.setAttribute('role', 'img');
      var w = G.el('div', '', root);
      function view() {
        var s = 1, blur = 0;
        if (water) { if (d <= 3) s = 1.25 + d * .05; else if (d < 7) { s = 1.4 - (d - 3) * .35; blur = 3 - Math.abs(d - 5) * 1.2; if (Math.abs(s) < .3) s = s < 0 ? -.3 : .3; } else s = -(1.15 + (d - 7) * .06); }
        gin.style.transform = 'scaleX(' + s.toFixed(2) + ')'; gin.style.filter = blur > 0 ? 'blur(' + blur.toFixed(1) + 'px)' : '';
        wt.style.height = water ? '78%' : '0';
        sc.setAttribute('aria-label', 'نقّاشی پشت لیوان ' + (water ? 'پر از آب' : 'خالی') + '؛ پیکان ' + (s < 0 ? 'برعکس (به چپ)' : 'به همان طرف (به راست)') + (Math.abs(s) > 1.1 ? ' و پهن‌تر' : '') + ' دیده می‌شود');
        return s;
      }
      var sl = slider(root, G, { label: '↔️ فاصلهٔ لیوان از نقّاشی', min: 1, max: 15, value: 12, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) { d = v; var s = view(); if (step === 3 && water && s > 1) near(); } });
      sl.disabled = true;
      root.appendChild(w);
      view();
      ask(w, G, { id: 'empty', q: 'از بدنهٔ لیوانِ خالی، نقّاشی را چگونه می‌بینی؟', opts: ['همان‌طور که هست؛ پیکان به همان طرف است', 'پیکان برعکس شده است', 'نقّاشی ناپدید شده است'] }, function (ok) {
        if (!ok) M++; step = 1;
        var c = G.el('div', 'ol-center', w), b = G.el('button', 'ol-btn', c, '💧 بدون جابه‌جا کردن لیوان، آب بریز'); b.type = 'button';
        b.onclick = function () {
          b.remove(); water = true; view(); step = 2;
          ask(w, G, { id: 'water', q: 'حالا از بدنهٔ لیوان، پیکان را چگونه می‌بینی؟', opts: ['برعکس (به طرف چپ) و پهن‌تر', 'بدون هیچ تغییری', 'کوچک‌تر و به همان طرف'] }, function (ok2) {
            if (!ok2) M++; step = 3; sl.disabled = false;
            G.el('p', 'ol-p', w, '<b>مرحلهٔ ۶:</b> حالا لیوان را با لغزنده آرام عقب و جلو ببر. لیوان را آن قدر به نقّاشی <b>نزدیک</b> کن تا پیکان دوباره به همان طرف اصلی دیده شود.').style.marginTop = '10px';
          });
        };
      });
      function near() {
        step = 4; sl.disabled = false;
        var m = G.el('div', 'ol-msg ok', w, 'آفرین! نزدیک نقّاشی، پیکان به همان طرف و کمی پهن‌تر دیده می‌شود؛ دورتر که ببری، برعکس می‌شود.');
        asks(w, G, [
          { id: 'mid', q: 'وقتی لیوان را از نزدیک کم‌کم دور می‌کنی، در میانهٔ راه تصویر چگونه می‌شود؟', opts: ['تار می‌شود و بعد برعکس می‌شود', 'همیشه واضح و به همان طرف می‌ماند', 'رنگین‌کمانی می‌شود'] },
          { id: 'result', q: 'از این مشاهده‌ها چه نتیجه‌ای می‌گیری؟', opts: ['لیوانِ پر از آب مانند عدسی عمل می‌کند؛ تصویر را بزرگ‌تر و برعکس نشان می‌دهد', 'آب، رنگ نقّاشی را عوض می‌کند', 'لیوان خالی هم دقیقاً همین کار را می‌کند'] }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 4, 4); again(w, G, start); });
        void m;
      }
    }
    start();
  }

  /* ═════════ ۸) کدام وسیله عدسی دارد؟ (صفحهٔ ۲۴) ═════════ */
  function usesGame(root, G) {
    root.innerHTML = '<div class="bk-grid" style="margin-bottom:10px">' + [['camera.jpg', 'دوربین عکاسی'], ['telescope.jpg', 'تلسکوپ'], ['microscope.jpg', 'میکروسکوپ'], ['binoculars.jpg', 'دوربین دوچشمی'], ['glasses.jpg', 'عینک']].map(function (x) {
      return '<figure class="bk-fig"><img src="' + G.img(x[0]) + '" alt="' + x[1] + '"><figcaption>' + x[1] + '</figcaption></figure>';
    }).join('') + '</div><p class="ol-p">هر وسیله را در جعبهٔ درست بگذار: در کدام‌ها از عدسی استفاده شده است؟</p><div data-s></div>';
    var host = root.querySelector('[data-s]'), M = 0;
    G.sort(host, {
      q: 'کدام وسیله عدسی دارد؟',
      bins: [{ k: 'y', title: '🔍 عدسی دارد' }, { k: 'n', title: '✖️ عدسی ندارد' }],
      items: [
        { t: 'دوربین عکاسی', k: 'y', why: 'درست! عدسی دوربین، تصویر را روی حسگر یا فیلم می‌سازد.' },
        { t: 'تلسکوپ', k: 'y', why: 'درست! با تلسکوپ ماه و ستاره‌ها را بزرگ‌تر می‌بینیم.' },
        { t: 'میکروسکوپ', k: 'y', why: 'درست! با میکروسکوپ موجودات خیلی ریز را می‌بینیم.' },
        { t: 'دوربین دوچشمی', k: 'y' }, { t: 'عینک', k: 'y' }, { t: 'ذرّه‌بین ساعت‌ساز (لوپ)', k: 'y' }, { t: 'ذرّه‌بین', k: 'y' },
        { t: 'قاشق', k: 'n' }, { t: 'قیچی', k: 'n' }, { t: 'خط‌کش', k: 'n' }, { t: 'شانه', k: 'n' }
      ],
      onDone: function (m) {
        M = m;
        var w = G.el('div', '', root);
        ask(w, G, { id: 'jam', q: 'ساعت‌سازها و طلافروش‌ها از عدسی چه استفاده‌ای می‌کنند؟', opts: ['قطعه‌های ریز ساعت و جزئیات طلا و نگین را درشت می‌بینند', 'با آن طلا را ذوب می‌کنند', 'با آن ساعت را رنگ می‌کنند'], why: 'درست! آن‌ها ذرّه‌بین کوچکی به نام «لوپ» را جلوی چشم می‌گذارند.' }, function (ok) {
          if (!ok) M++; G.done(G.starsFor(M), 12, 12);
        });
      }
    });
  }

  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'rainbow', tab: '🌈 رنگین‌کمان بساز', title: 'رنگین‌کمان بساز (صفحهٔ ۱۸)', intro: 'درست بایست، با آب‌فشان در هوا آب بپاش و رنگ‌های رنگین‌کمان را به ترتیب بچین.', mount: rainbowGame },
      { id: 'mirror', tab: '🪞 آینه در آب', title: 'آزمایش آینه در ظرف آب (صفحهٔ ۱۹)', intro: 'مرحله‌ها را به ترتیب بچین؛ بعد آینه را کج کن تا رنگ‌های نور روی دیوار بیفتد.', mount: mirrorGame },
      { id: 'prism', tab: '🔺 منشور', title: 'منشور و لولهٔ خودکار (صفحه‌های ۱۹ و ۲۰)', intro: 'نور را از لولهٔ خودکار و منشور بگذران و ببین روی کاغذ سفید چه می‌شود.', mount: prismGame },
      { id: 'news', tab: '📰 روزنامه و لیوان', title: 'روزنامه را بخوان (صفحه‌های ۲۰ و ۲۱)', intro: 'لیوان خالی، لیوان پر از آب و ذرّه‌بین را روی نوشته‌های ریز امتحان کن.', mount: newsGame },
      { id: 'focus', tab: '☀️ کانون ذرّه‌بین', title: 'نقطهٔ روشن ذرّه‌بین و جدول (صفحه‌های ۲۱ و ۲۲)', intro: 'نور خورشید را با سه ذرّه‌بین در یک نقطه جمع کن و فاصله‌ها را در جدول بنویس.', mount: focusGame },
      { id: 'candle', tab: '🕯️ تصویر شمع', title: 'تصویر شعلهٔ شمع (صفحه‌های ۲۲ و ۲۳)', intro: 'ذرّه‌بین را بین شمع و کاغذ جابه‌جا کن تا تصویر شعله واضح شود.', mount: candleGame },
      { id: 'glass', tab: '🥛 لیوان و نقّاشی', title: 'لیوان آب و نقّاشی (صفحه‌های ۲۳ و ۲۴)', intro: 'از بدنهٔ لیوان به نقّاشی نگاه کن؛ آب بریز و لیوان را عقب و جلو ببر.', mount: glassGame },
      { id: 'uses', tab: '🔭 کاربرد عدسی', title: 'کدام وسیله عدسی دارد؟ (صفحهٔ ۲۴)', intro: 'وسیله‌ها را در جعبهٔ درست بگذار.', mount: usesGame }
    ]
  });
})();
