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

  /* ═════════ پویانمایی‌های فیلم درس (vis.anim) — هر کدام تابعی خالص از زمانِ u (ثانیه) است تا جلو و عقب بردن فیلم درست کار کند ═════════ */
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var ez = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
  var seg = function (u, a, d) { return ez((u - a) / d); };
  function arcPath(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy; }
  function label(g, x, y, txt, size, fill) { var t = S(g, 'text', { x: x, y: y, 'text-anchor': 'middle', 'font-size': size || 24, 'font-weight': 900, fill: fill || '#123', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }); t.textContent = txt; return t; }
  function rays(g, n) { var a = []; for (var i = 0; i < n; i++) a.push(S(g, 'line', { 'stroke-linecap': 'round' })); return a; }
  function setL(l, x1, y1, x2, y2) { l.setAttribute('x1', x1.toFixed(1)); l.setAttribute('y1', y1.toFixed(1)); l.setAttribute('x2', x2.toFixed(1)); l.setAttribute('y2', y2.toFixed(1)); }
  function bigSun(g, x, y, r) { var s = S(g, 'g', {}); for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; S(s, 'line', { x1: x + Math.cos(a) * (r + 6), y1: y + Math.sin(a) * (r + 6), x2: x + Math.cos(a) * (r + 22), y2: y + Math.sin(a) * (r + 22), stroke: '#f9a825', 'stroke-width': 5, 'stroke-linecap': 'round' }); } S(s, 'circle', { cx: x, cy: y, r: r, fill: '#ffd54f', stroke: '#f9a825', 'stroke-width': 4 }); return s; }

  var ANIMS = {
    /* باران می‌بارد، خورشید از پشت ابر بیرون می‌آید و رنگین‌کمان کشیده می‌شود */
    rain: function (sv) {
      var sky = S(sv, 'rect', { width: 760, height: 528, fill: '#90a4ae' });
      var sun = bigSun(sv, 640, 110, 46);
      S(sv, 'path', { d: 'M0 420 Q120 360 260 400 T520 390 T760 380 V528 H0 Z', fill: '#7cb342' });
      S(sv, 'path', { d: 'M0 460 Q180 420 380 450 T760 440 V528 H0 Z', fill: '#558b2f' });
      [[90, 418], [140, 412], [200, 420], [560, 402], [610, 398]].forEach(function (h) { S(sv, 'rect', { x: h[0], y: h[1] - 26, width: 34, height: 26, fill: '#d7a86e', stroke: '#8d6e63', 'stroke-width': 2 }); S(sv, 'path', { d: 'M' + (h[0] - 4) + ' ' + (h[1] - 26) + ' L' + (h[0] + 17) + ' ' + (h[1] - 42) + ' L' + (h[0] + 38) + ' ' + (h[1] - 26) + ' Z', fill: '#a1543a' }); });
      var arcs = RB.map(function (c, i) { var r = 300 - i * 13, p = S(sv, 'path', { d: arcPath(330, 440, r), fill: 'none', stroke: c[1], 'stroke-width': 13, opacity: .85 }); var L = Math.PI * r; p.setAttribute('stroke-dasharray', L.toFixed(0)); p._L = L; return p; });
      var drops = S(sv, 'g', {}), dl = [];
      for (var i = 0; i < 70; i++) dl.push(S(drops, 'line', { stroke: '#e3f2fd', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: .8 }));
      var cloud = S(sv, 'g', {});
      [[560, 120, 70], [640, 96, 80], [720, 126, 64], [600, 150, 70], [690, 158, 60]].forEach(function (c) { S(cloud, 'circle', { cx: c[0], cy: c[1], r: c[2], fill: '#cfd8dc' }); });
      var cap = label(sv, 380, 60, '', 30, '#fff');
      return function (u) {
        var clear = seg(u, 1.2, 2.2), bow = seg(u, 2.6, 3.4);
        sky.setAttribute('fill', clear < .5 ? '#90a4ae' : '#81d4fa'); sky.setAttribute('opacity', 1);
        sky.style.fill = 'rgb(' + Math.round(144 - 15 * clear) + ',' + Math.round(164 + 48 * clear) + ',' + Math.round(174 + 76 * clear) + ')';
        cloud.setAttribute('transform', 'translate(' + (clear * 260).toFixed(0) + ' ' + (-clear * 40).toFixed(0) + ')'); cloud.setAttribute('opacity', (1 - clear * .7).toFixed(2));
        sun.setAttribute('opacity', (.3 + .7 * clear).toFixed(2));
        var rainA = 1 - seg(u, 2.2, 2.4);
        dl.forEach(function (l, i) { var x = (i * 53) % 760, y = ((i * 97) + u * 520) % 600 - 60; setL(l, x, y, x - 8, y + 26); l.setAttribute('opacity', (rainA * .8).toFixed(2)); });
        arcs.forEach(function (p, i) { var q = cl(bow * 1.15 - i * .02); p.setAttribute('stroke-dashoffset', (p._L * (1 - q)).toFixed(0)); });
        cap.textContent = u < 1.6 ? '🌧️ باران می‌بارد…' : u < 3 ? '☀️ خورشید نمایان شد' : '🌈 رنگین‌کمان!';
        cap.setAttribute('fill', u < 1.6 ? '#fff' : '#0d47a1');
      };
    },
    /* نور سفید وارد قطرهٔ آب می‌شود و به هفت رنگ تجزیه می‌شود */
    disperse: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#0f1b33' });
      for (var i = 0; i < 40; i++) S(sv, 'circle', { cx: (i * 137) % 760, cy: (i * 71) % 528, r: 1.4, fill: '#fff', opacity: .35 });
      S(sv, 'circle', { cx: 330, cy: 264, r: 130, fill: 'rgba(144,202,249,.25)', stroke: '#90caf9', 'stroke-width': 4 });
      S(sv, 'ellipse', { cx: 290, cy: 210, rx: 30, ry: 16, fill: '#fff', opacity: .35, transform: 'rotate(-30 290 210)' });
      var win = S(sv, 'line', { stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round' });
      var inside = rays(sv, 7), out = rays(sv, 7);
      inside.forEach(function (l, i) { l.setAttribute('stroke', RB[i][1]); l.setAttribute('stroke-width', 4); });
      out.forEach(function (l, i) { l.setAttribute('stroke', RB[i][1]); l.setAttribute('stroke-width', 8); });
      var names = RB.map(function (c, i) { return label(sv, 0, 0, c[0], 20, c[1] === '#3949ab' ? '#7986cb' : c[1]); });
      var l1 = label(sv, 110, 140, 'نور سفید خورشید', 24, '#fff'), l2 = label(sv, 330, 440, 'قطرهٔ آب', 24, '#90caf9');
      var A = { x: 205, y: 230 }, B = { x: 430, y: 330 };
      return function (u) {
        var p1 = seg(u, .2, 1.2), p2 = seg(u, 1.2, 1.2), p3 = seg(u, 2.3, 1.6);
        setL(win, 0, 160, lerp(0, A.x, p1), lerp(160, A.y, p1));
        inside.forEach(function (l, i) { var ty = B.y + (i - 3) * 9; setL(l, A.x, A.y, lerp(A.x, B.x, p2), lerp(A.y, ty, p2)); l.setAttribute('opacity', p2 > 0 ? 1 : 0); });
        out.forEach(function (l, i) { var sy = B.y + (i - 3) * 9, ex = 740, ey = 300 + (i - 3) * 46 + 80; setL(l, B.x, sy, lerp(B.x, ex, p3), lerp(sy, ey, p3)); l.setAttribute('opacity', p3 > 0 ? 1 : 0); });
        names.forEach(function (t, i) { t.setAttribute('x', 690); t.setAttribute('y', 300 + (i - 3) * 46 + 72); t.setAttribute('opacity', cl((p3 - .7) / .3 - i * .05).toFixed(2)); });
        l1.setAttribute('opacity', p1.toFixed(2)); l2.setAttribute('opacity', seg(u, .6, .6).toFixed(2));
      };
    },
    /* پشت به آفتاب، با آب‌فشان در هوا آب بپاش */
    spray: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#bbdefb' });
      S(sv, 'rect', { y: 420, width: 760, height: 108, fill: '#a5d6a7' });
      bigSun(sv, 680, 80, 40);
      var arcs = S(sv, 'g', {});
      RB.forEach(function (c, i) { S(arcs, 'path', { d: arcPath(250, 420, 170 - i * 9), fill: 'none', stroke: c[1], 'stroke-width': 9, opacity: .75 }); });
      var mist = S(sv, 'g', {}), md = [];
      for (var i = 0; i < 90; i++) md.push(S(mist, 'circle', { r: 2 + (i % 3), fill: '#e3f2fd', opacity: .9 }));
      var kid = S(sv, 'g', { transform: 'translate(560 0)' });
      S(kid, 'circle', { cx: 0, cy: 250, r: 30, fill: '#ffcc80', stroke: '#8d6e63', 'stroke-width': 3 });
      S(kid, 'path', { d: 'M-30 246 Q-26 212 0 214 Q28 212 30 246 Q20 232 0 232 Q-20 232 -30 246 Z', fill: '#4e342e' });
      S(kid, 'circle', { cx: -12, cy: 252, r: 3.5, fill: '#3e2723' });
      S(kid, 'rect', { x: -28, y: 282, width: 56, height: 90, rx: 14, fill: '#3f51b5' });
      S(kid, 'rect', { x: -24, y: 368, width: 20, height: 56, fill: '#37474f' }); S(kid, 'rect', { x: 4, y: 368, width: 20, height: 56, fill: '#37474f' });
      S(kid, 'line', { x1: -20, y1: 300, x2: -70, y2: 286, stroke: '#ffcc80', 'stroke-width': 13, 'stroke-linecap': 'round' });
      S(kid, 'rect', { x: -96, y: 272, width: 28, height: 40, rx: 6, fill: '#e53935' }); S(kid, 'rect', { x: -110, y: 278, width: 16, height: 8, fill: '#90a4ae' });
      var c1 = label(sv, 380, 50, '☀️ خورشید پشتِ سر', 26, '#0d47a1');
      return function (u) {
        var sp = seg(u, .5, .8), bw = seg(u, 1.4, 1.6);
        md.forEach(function (c, i) { var life = ((u * .9 + i / 90) % 1), ang = -2.6 + (i % 9) * .1, d = life * 300; c.setAttribute('cx', (450 + Math.cos(ang) * d).toFixed(1)); c.setAttribute('cy', (282 + Math.sin(ang) * d * .6 + life * life * 140).toFixed(1)); c.setAttribute('opacity', (sp * (1 - life) * .9).toFixed(2)); });
        arcs.setAttribute('opacity', (bw * (.75 + .1 * Math.sin(u * 3))).toFixed(2));
        c1.textContent = u < 1.4 ? '☀️ خورشید پشتِ سر — آب در هوا' : '🌈 رنگین‌کمان در قطره‌های آب';
      };
    },
    /* آینهٔ کج در ظرف آب نور خورشید را تجزیه می‌کند و رنگ‌ها روی دیوار می‌افتد */
    mirror: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#fff8e1' });
      S(sv, 'rect', { width: 90, height: 528, fill: '#d7ccc8' }); label(sv, 45, 510, 'دیوار', 22, '#5d4037');
      bigSun(sv, 680, 70, 34);
      S(sv, 'path', { d: 'M300 330 L320 470 H690 L710 330', fill: '#e3f2fd', stroke: '#78909c', 'stroke-width': 5 });
      S(sv, 'rect', { x: 306, y: 368, width: 398, height: 98, fill: '#81d4fa', opacity: .55 });
      S(sv, 'line', { x1: 450, y1: 452, x2: 560, y2: 390, stroke: '#455a64', 'stroke-width': 9, 'stroke-linecap': 'round' });
      var inR = S(sv, 'line', { stroke: '#fbc02d', 'stroke-width': 7, 'stroke-linecap': 'round' });
      var fan = rays(sv, 7); fan.forEach(function (l, i) { l.setAttribute('stroke', RB[i][1]); l.setAttribute('stroke-width', 5); l.setAttribute('opacity', .8); });
      var band = S(sv, 'g', {}); RB.forEach(function (c, i) { S(band, 'rect', { x: 80, y: 120 + i * 18, width: 14, height: 18, fill: c[1] }); });
      var P = { x: 505, y: 420 };
      return function (u) {
        var a = seg(u, .2, 1), b = seg(u, 1.3, 1.5), c = seg(u, 2.7, .6);
        setL(inR, 660, 100, lerp(660, P.x, a), lerp(100, P.y, a));
        fan.forEach(function (l, i) { var ty = 129 + i * 18; setL(l, P.x, P.y, lerp(P.x, 94, b), lerp(P.y, ty, b)); l.setAttribute('opacity', b > 0 ? .8 : 0); });
        band.setAttribute('opacity', c.toFixed(2));
      };
    },
    /* اتاق تاریک: باریکهٔ نور از منشور می‌گذرد و هفت رنگ روی پرده می‌افتد */
    prism: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#141a26' });
      S(sv, 'rect', { x: 20, y: 236, width: 50, height: 56, rx: 8, fill: '#455a64' }); S(sv, 'rect', { x: 66, y: 252, width: 12, height: 24, fill: '#ffee58' });
      S(sv, 'rect', { x: 672, y: 120, width: 40, height: 300, fill: '#fafafa', opacity: .9 });
      var beam = S(sv, 'line', { stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round' });
      var inner = S(sv, 'path', { fill: '#fff', opacity: .25 });
      S(sv, 'path', { d: 'M330 150 L420 330 H240 Z', fill: 'rgba(179,229,252,.25)', stroke: '#b3e5fc', 'stroke-width': 4 });
      var fan = S(sv, 'g', {}), fp = RB.map(function (c) { return S(fan, 'path', { fill: c[1], opacity: .7 }); });
      var band = S(sv, 'g', {}), bp = RB.map(function (c, i) { return S(band, 'rect', { x: 674, y: 0, width: 36, height: 0, fill: c[1] }); });
      var cap = label(sv, 380, 60, '🔦 باریکهٔ نور', 28, '#fff');
      return function (u) {
        var a = seg(u, .2, 1), b = seg(u, 1.2, .6), c = seg(u, 1.8, 1.6);
        setL(beam, 78, 264, lerp(78, 285, a), lerp(264, 250, a));
        inner.setAttribute('d', b ? 'M285 250 L' + lerp(285, 375, b).toFixed(0) + ' ' + lerp(250, 262, b).toFixed(0) + ' L' + lerp(285, 375, b).toFixed(0) + ' ' + lerp(250, 270, b).toFixed(0) + ' Z' : '');
        var spread = 140 * c, x2 = lerp(375, 672, c);
        fp.forEach(function (p, i) { var y0 = 266 - spread + i * spread * 2 / 7 + 30 * c, y1 = y0 + spread * 2 / 7; p.setAttribute('d', c ? 'M375 262 L375 270 L' + x2.toFixed(0) + ' ' + y1.toFixed(0) + ' L' + x2.toFixed(0) + ' ' + y0.toFixed(0) + ' Z' : ''); });
        bp.forEach(function (r, i) { var y0 = 266 - spread + i * spread * 2 / 7 + 30 * c; r.setAttribute('y', y0.toFixed(0)); r.setAttribute('height', (c > .98 ? spread * 2 / 7 + .5 : 0).toFixed(0)); });
        cap.textContent = c > .9 ? '🌈 هفت رنگ، بسیار واضح!' : '🔦 باریکهٔ نور ← منشور';
      };
    },
    /* ذرّه‌بین روی نوشته‌های ریز حرکت می‌کند و آن‌ها را درشت نشان می‌دهد */
    magnify: function (sv, K) {
      var id = 'olmg' + (++uid);
      S(sv, 'rect', { width: 760, height: 528, fill: '#f5efe0' });
      var lines = ['رنگین‌کمان پس از باران در آسمان دیده می‌شود.', 'منشور نور خورشید را به هفت رنگ تجزیه می‌کند.', 'ذرّه‌بین چیزهای ریز را درشت‌تر نشان می‌دهد.', 'لیوان پر از آب هم مانند ذرّه‌بین عمل می‌کند.', 'نقطهٔ روشن ذرّه‌بین را کانون عدسی می‌نامند.', 'ساعت‌سازها با لوپ قطعه‌های ریز را می‌بینند.'];
      function txt(g) { lines.forEach(function (l, i) { var t = S(g, 'text', { x: 380, y: 110 + i * 62, 'text-anchor': 'middle', direction: 'rtl', 'font-size': 16, 'font-weight': 700, fill: '#333', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }); t.textContent = l; }); }
      txt(S(sv, 'g', {}));
      var defs = S(sv, 'defs', {}), cp = S(defs, 'clipPath', { id: id }), cc = S(cp, 'circle', { r: 92 });
      var bg = S(sv, 'g', { 'clip-path': 'url(#' + id + ')' }); var bgr = S(bg, 'rect', { width: 760, height: 528, fill: '#fffaf0' });
      var big = S(bg, 'g', {}); txt(big);
      var rim = S(sv, 'circle', { r: 92, fill: 'none', stroke: '#37474f', 'stroke-width': 12 });
      var hd = S(sv, 'line', { stroke: '#6d4c41', 'stroke-width': 18, 'stroke-linecap': 'round' });
      return function (u) {
        var p = (u * .16) % 1, cx = 640 - Math.abs(Math.sin(p * Math.PI)) * 420 + 20, cy = 150 + Math.sin(u * .9) * 90 + 90;
        cc.setAttribute('cx', cx); cc.setAttribute('cy', cy); rim.setAttribute('cx', cx); rim.setAttribute('cy', cy);
        big.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') scale(2.2) translate(' + (-cx) + ' ' + (-cy) + ')');
        setL(hd, cx + 70, cy + 60, cx + 150, cy + 130);
      };
    },
    /* ذرّه‌بین پرتوهای موازی خورشید را در کانون جمع می‌کند */
    focus: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#fffde7' });
      bigSun(sv, 80, 60, 32);
      S(sv, 'rect', { x: 180, y: 440, width: 400, height: 18, fill: '#fff', stroke: '#b0bec5', 'stroke-width': 3 });
      var rs = rays(sv, 7), rs2 = rays(sv, 7);
      rs.forEach(function (l) { l.setAttribute('stroke', '#ffca28'); l.setAttribute('stroke-width', 4); });
      rs2.forEach(function (l) { l.setAttribute('stroke', '#ff8f00'); l.setAttribute('stroke-width', 3); });
      var lens = S(sv, 'ellipse', { cx: 380, rx: 140, ry: 16, fill: '#b3e5fc', stroke: '#0277bd', 'stroke-width': 5, opacity: .9 });
      var hand = S(sv, 'line', { stroke: '#5d4037', 'stroke-width': 14, 'stroke-linecap': 'round' });
      var glow = S(sv, 'circle', { cx: 380, cy: 442, fill: '#fff59d', stroke: '#ffb300', 'stroke-width': 2 });
      var smoke = S(sv, 'g', {}), sm = [0, 1, 2].map(function (i) { return S(smoke, 'path', { d: 'M' + (372 + i * 8) + ' 430 q-10 -16 0 -30 q10 -14 0 -28', fill: 'none', stroke: '#9e9e9e', 'stroke-width': 4, 'stroke-linecap': 'round' }); });
      var cap = label(sv, 560, 60, '', 26, '#bf360c');
      return function (u) {
        var d = 260 - 160 * seg(u, .3, 2.6), ly = 442 - d, f = 120, fy = ly + f;
        lens.setAttribute('cy', ly); setL(hand, 520, ly, 640, ly);
        rs.forEach(function (l, i) { var x = 260 + i * 40; setL(l, x, 0, x, ly); });
        rs2.forEach(function (l, i) { var x = 260 + i * 40, tx = x + (380 - x) * (442 - ly) / (fy - ly); setL(l, x, ly, tx, 442); });
        var sr = Math.max(5, Math.abs(1 - (442 - ly) / f) * 140); glow.setAttribute('r', sr.toFixed(1)); glow.setAttribute('opacity', Math.min(1, .3 + 12 / sr).toFixed(2));
        var hot = sr < 8 ? seg(u, 3.2, 1) : 0;
        smoke.setAttribute('transform', 'translate(0 ' + (-(u * 20) % 20).toFixed(1) + ')'); smoke.setAttribute('opacity', (hot * .8).toFixed(2));
        cap.textContent = sr < 8 ? '🎯 کانون: نقطهٔ روشن و داغ' : 'ذرّه‌بین را نزدیک و دور کن…';
      };
    },
    /* شمع، ذرّه‌بین و کاغذ: تصویر شعله وارونه روی کاغذ */
    candle: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#232834' });
      S(sv, 'rect', { y: 400, width: 760, height: 128, fill: '#6d4c41' });
      S(sv, 'rect', { x: 80, y: 290, width: 40, height: 110, rx: 6, fill: '#fdd835' });
      S(sv, 'line', { x1: 100, y1: 290, x2: 100, y2: 276, stroke: '#222', 'stroke-width': 3 });
      var fl = S(sv, 'path', { d: 'M100 200 Q74 246 84 266 Q100 284 116 266 Q126 246 100 200 Z', fill: '#ffb300' });
      S(sv, 'path', { d: 'M100 232 Q90 256 94 266 Q100 274 106 266 Q110 256 100 232 Z', fill: '#fff59d' });
      S(sv, 'ellipse', { cx: 360, cy: 250, rx: 14, ry: 80, fill: '#b3e5fc', stroke: '#0288d1', 'stroke-width': 4, opacity: .85 });
      S(sv, 'line', { x1: 360, y1: 330, x2: 360, y2: 400, stroke: '#5d4037', 'stroke-width': 10 });
      S(sv, 'rect', { x: 660, y: 120, width: 24, height: 280, fill: '#fafafa' });
      var r1 = S(sv, 'line', { stroke: '#ffcc80', 'stroke-width': 3, 'stroke-dasharray': '8 6' }), r2 = S(sv, 'line', { stroke: '#ffcc80', 'stroke-width': 3, 'stroke-dasharray': '8 6' });
      var img = S(sv, 'g', {});
      S(img, 'path', { d: 'M0 0 Q-26 -46 -16 -66 Q0 -84 16 -66 Q26 -46 0 0 Z', fill: '#ffb300' });
      S(img, 'path', { d: 'M0 -32 Q-10 -56 -6 -66 Q0 -74 6 -66 Q10 -56 0 -32 Z', fill: '#fff59d' });
      var cap = label(sv, 380, 60, '', 28, '#fff');
      return function (u) {
        var a = seg(u, .3, 1.2), b = seg(u, 1.5, 1), fk = 1 + Math.sin(u * 13) * .05;
        fl.setAttribute('transform', 'translate(100 266) scale(1 ' + fk.toFixed(3) + ') translate(-100 -266)');
        setL(r1, 100, 205, lerp(100, 672, a), lerp(205, 325, a)); setL(r2, 100, 266, lerp(100, 672, a), lerp(266, 236, a));
        img.setAttribute('transform', 'translate(672 325) scale(1.1 ' + (1.1 * fk).toFixed(3) + ')');   /* مسیر خودش وارونه کشیده شده: نوک پایین */ img.setAttribute('opacity', b.toFixed(2));
        cap.textContent = b > .5 ? '🔃 تصویر شعله روی کاغذ وارونه است' : 'شمع ← ذرّه‌بین ← کاغذ';
      };
    },
    /* آب در لیوان می‌ریزیم و پیکانِ پشت لیوان برعکس و پهن‌تر دیده می‌شود */
    arrow: function (sv) {
      var id = 'olgl' + (++uid);
      S(sv, 'rect', { width: 760, height: 528, fill: '#eceff1' });
      S(sv, 'rect', { x: 80, y: 120, width: 600, height: 300, fill: '#fff', stroke: '#b0bec5', 'stroke-width': 3 });
      function arr(g) { S(g, 'path', { d: 'M300 270 H420', stroke: '#2e7d32', 'stroke-width': 24, 'stroke-linecap': 'round' }); S(g, 'path', { d: 'M412 232 L470 270 L412 308 Z', fill: '#2e7d32' }); }
      arr(S(sv, 'g', {}));
      var fl = S(sv, 'g', { transform: 'translate(160 270)' }); [[0, -30], [30, 0], [0, 30], [-30, 0]].forEach(function (c) { S(fl, 'circle', { cx: c[0], cy: c[1], r: 24, fill: '#fff59d', stroke: '#1e88e5', 'stroke-width': 4 }); }); S(fl, 'circle', { r: 14, fill: '#fff', stroke: '#e53935', 'stroke-width': 4 });
      var fish = S(sv, 'g', { transform: 'translate(600 270)', fill: 'none', stroke: '#e53935', 'stroke-width': 4 }); S(fish, 'path', { d: 'M-50 0 Q-10 -36 36 0 Q-10 36 -50 0 Z', fill: '#fff' }); S(fish, 'path', { d: 'M-50 0 L-72 -18 L-72 18 Z' }); S(fish, 'circle', { cx: 16, cy: -5, r: 4, fill: '#e53935' });
      var defs = S(sv, 'defs', {}), cp = S(defs, 'clipPath', { id: id }); S(cp, 'rect', { x: 260, y: 90, width: 240, height: 360, rx: 16 });
      var inG = S(sv, 'g', { 'clip-path': 'url(#' + id + ')' });
      S(inG, 'rect', { x: 260, y: 90, width: 240, height: 360, fill: '#fff' });
      var flip = S(inG, 'g', {}); arr(flip);
      var water = S(inG, 'rect', { x: 260, width: 240, fill: 'rgba(100,181,246,.28)' });
      S(sv, 'rect', { x: 260, y: 90, width: 240, height: 360, rx: 16, fill: 'none', stroke: '#90caf9', 'stroke-width': 6 });
      var stream = S(sv, 'line', { x1: 380, y1: 0, x2: 380, stroke: '#64b5f6', 'stroke-width': 10, 'stroke-linecap': 'round' });
      var cap = label(sv, 380, 490, '', 28, '#1b5e20');
      return function (u) {
        var w = seg(u, .4, 1.8), f = seg(u, 2.2, 1.4), k = lerp(1, -1.5, f);
        water.setAttribute('y', (450 - 330 * w).toFixed(0)); water.setAttribute('height', (330 * w).toFixed(0));
        stream.setAttribute('y2', (u > .3 && u < 2.3 ? 450 - 330 * w : 0).toFixed(0)); stream.setAttribute('opacity', u > .3 && u < 2.3 ? 1 : 0);
        flip.setAttribute('transform', 'translate(380 270) scale(' + (Math.abs(k) < .06 ? .06 : k).toFixed(3) + ' 1) translate(-380 -270)');
        cap.textContent = u < 2.2 ? '💧 درون لیوان آب می‌ریزیم…' : '⬅️ پیکان برعکس و پهن‌تر شد!';
      };
    }
  };
  var lerp = function (a, b, p) { return a + (b - a) * p; };

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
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
