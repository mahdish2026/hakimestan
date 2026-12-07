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
        G.answer({ id: o.id, q: o.q, ans: picked.join(' ← '), correct: o.opts[0], ok: p[1], attempts: tries + 1, why: p[1] ? o.why : '' });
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
            { id: 'compare', q: 'رنگ‌های این رنگین‌کمان با رنگین‌کمان آسمان (صفحهٔ پیش) چه فرقی دارد؟', opts: ['همان رنگ‌ها و به همان ترتیب است؛ فقط کوچک‌تر است', 'رنگ‌هایش کاملاً فرق دارد', 'ترتیب رنگ‌هایش برعکس است'], why: 'هر دو از تجزیهٔ نور سفید ساخته می‌شوند؛ پس همان رنگ‌ها به همان ترتیب دیده می‌شوند، فقط اندازه‌اش کوچک‌تر است.' },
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
          { id: 'what', q: 'روی دیوار چه دیدی؟', opts: ['رنگ‌های رنگین‌کمان', 'فقط یک نقطهٔ سفید', 'سایهٔ سیاه آینه'], why: 'نور سفید از چند رنگ ساخته شده است؛ وقتی از آب یا شیشه می‌گذرد، رنگ‌هایش از هم جدا و روی دیوار دیده می‌شوند.' },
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
        { id: 'compare', q: 'نتیجهٔ آزمایش لولهٔ خودکار و منشور را مقایسه کن.', opts: ['هر دو رنگ‌های رنگین‌کمان را ساختند؛ رنگ‌های منشور پهن‌تر و واضح‌تر بود', 'فقط منشور رنگ ساخت؛ لولهٔ خودکار هیچ رنگی نساخت', 'لولهٔ خودکار رنگ‌ها را برعکس ساخت'], why: 'هر دو نور سفید را به رنگ‌هایش تجزیه می‌کنند؛ منشور شیشه‌ای و بزرگ‌تر است، برای همین رنگ‌هایش پهن‌تر و روشن‌ترند.' },
        { id: 'darkwhy', q: 'چرا در اتاق تاریک رنگ‌ها واضح‌تر دیده شد؟', opts: ['چون نور دیگری در اتاق نبود که رنگ‌ها را کم‌رنگ کند', 'چون منشور در تاریکی رنگ می‌سازد', 'چون باریکهٔ نور، رنگی بود'], why: 'در اتاق روشن، نورهای دیگر روی رنگ‌ها می‌افتند و آن‌ها را کم‌رنگ می‌کنند؛ در تاریکی فقط نور آزمایش دیده می‌شود.' },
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
          { id: 'head', q: 'تیتر ریز وسط روزنامه چه بود؟ (اگر نخواندی، دوباره با ذرّه‌بین نگاه کن)', opts: [h].concat(others), why: 'ذرّه‌بین نوشته‌های ریز را درشت‌تر نشان می‌دهد؛ برای همین تیتر ریز را با آن راحت‌تر می‌شود خواند.' },
          { id: 'empty', q: 'لیوان خالی روی روزنامه چه کرد؟', opts: ['تقریباً هیچ؛ نوشته‌ها همان‌قدر ریز ماندند', 'نوشته‌ها را خیلی درشت کرد', 'نوشته‌ها را پاک کرد'], why: 'لیوان خالی کار عدسی را نمی‌کند؛ برای همین نوشته‌ها تقریباً همان اندازه دیده می‌شوند.' },
          { id: 'water', q: 'وقتی لیوان را پر از آب کردیم، چه شد؟', opts: ['نوشته‌ها درشت‌تر و خواناتر شدند؛ آب و لیوان مثل ذرّه‌بین شدند', 'نوشته‌ها کوچک‌تر شدند', 'نوشته‌ها رنگین‌کمانی شدند'], why: 'آبِ درون لیوان، مثل یک عدسی، نور را خم می‌کند و نوشته‌ها را درشت‌تر نشان می‌دهد.' },
          { id: 'far', q: 'وقتی لیوان یا ذرّه‌بین را زیاد از روزنامه دور کردیم، چه دیدیم؟', opts: ['نوشته‌ها تار شدند', 'نوشته‌ها همیشه واضح‌تر شدند', 'هیچ فرقی نکرد'], why: 'ذرّه‌بین فقط در فاصلهٔ مناسب تصویر واضح می‌سازد؛ اگر زیاد دور شود، تصویر تار می‌شود.' },
          { id: 'name', q: 'چرا به ذرّه‌بین «عدسی» هم می‌گویند؟', opts: ['چون آن را از شیشه یا پلاستیک شفّاف و به شکل عدس می‌سازند', 'چون با آن عدس می‌پزند', 'چون رنگش مثل عدس است'], why: 'شیشهٔ ذرّه‌بین وسطش برآمده و لبه‌هایش نازک است، درست مثل یک دانهٔ عدس.' }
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
          { id: 'result', q: 'از جدول چه نتیجه‌ای می‌گیری؟', opts: ['فاصلهٔ نقطهٔ روشن تا ذرّه‌بین در ذرّه‌بین‌های مختلف فرق دارد', 'در همهٔ ذرّه‌بین‌ها این فاصله دقیقاً یکی است', 'ذرّه‌بین نور را پخش می‌کند و نقطه نمی‌سازد'], why: 'هر ذرّه‌بین نور را در فاصلهٔ خودش جمع می‌کند؛ برای همین این فاصله در ذرّه‌بین‌های مختلف یکسان نیست.' },
          { id: 'hand', q: 'اگر دستت را یک لحظه در نقطهٔ روشن بگذاری، چه حس می‌کنی؟', opts: ['داغ است؛ ذرّه‌بین نور را در آن نقطه جمع کرده است', 'سرد است', 'هیچ حسّی ندارد'], why: 'درست! فقط یک لحظه؛ بیشتر از آن دست می‌سوزد.' },
          { id: 'name', q: 'نقطه‌ای که ذرّه‌بین نور خورشید را در آن جمع می‌کند، چه نام دارد؟', opts: ['کانون عدسی', 'منشور', 'رنگین‌کمان'], why: 'ذرّه‌بین پرتوهای نور خورشید را در یک نقطهٔ کوچک و داغ جمع می‌کند که به آن کانون عدسی می‌گویند.' }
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
            { id: 'diff', q: 'تصویر شعلهٔ شمع با شعلهٔ اصلی چه تفاوتی دارد؟', opts: ['وارونه است: نوک شعله پایین دیده می‌شود', 'درست مثل شعله و سرِ پاست', 'رنگین‌کمانی است'], why: 'پرتوهای نور هنگام گذشتن از ذرّه‌بین جابه‌جا می‌شوند؛ برای همین تصویر روی کاغذ وارونه است.' },
            { id: 'size', q: 'وقتی ذرّه‌بین نزدیک کاغذ بود، تصویر شعله چگونه بود؟', opts: ['کوچک‌تر از شعلهٔ اصلی', 'بزرگ‌تر از شعلهٔ اصلی', 'اصلاً تصویری نبود'], why: 'وقتی ذرّه‌بین به کاغذ نزدیک و از شمع دور است، تصویر شعله کوچک‌تر از خود شعله دیده می‌شود.' },
            { id: 'result', q: 'از این فعّالیت چه نتیجه‌ای می‌گیری؟', opts: ['ذرّه‌بین می‌تواند تصویر اجسام را روی صفحه بسازد؛ تصویر وارونه است و فقط در جای مناسب واضح است', 'ذرّه‌بین فقط نور را رنگی می‌کند', 'تصویر در هر جایی که ذرّه‌بین باشد واضح است'], why: 'ذرّه‌بین می‌تواند تصویر چیزها را روی کاغذ بسازد؛ این تصویر وارونه است و فقط در فاصلهٔ مناسب واضح می‌شود.' }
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
      ask(w, G, { id: 'empty', q: 'از بدنهٔ لیوانِ خالی، نقّاشی را چگونه می‌بینی؟', opts: ['همان‌طور که هست؛ پیکان به همان طرف است', 'پیکان برعکس شده است', 'نقّاشی ناپدید شده است'], why: 'لیوان خالی نور را تقریباً خم نمی‌کند؛ پس نقّاشی همان‌طور که هست دیده می‌شود.' }, function (ok) {
        if (!ok) M++; step = 1;
        var c = G.el('div', 'ol-center', w), b = G.el('button', 'ol-btn', c, '💧 بدون جابه‌جا کردن لیوان، آب بریز'); b.type = 'button';
        b.onclick = function () {
          b.remove(); water = true; view(); step = 2;
          ask(w, G, { id: 'water', q: 'حالا از بدنهٔ لیوان، پیکان را چگونه می‌بینی؟', opts: ['برعکس (به طرف چپ) و پهن‌تر', 'بدون هیچ تغییری', 'کوچک‌تر و به همان طرف'], why: 'لیوانِ پر از آب مثل عدسی کار می‌کند؛ تصویر را برعکس و پهن‌تر نشان می‌دهد.' }, function (ok2) {
            if (!ok2) M++; step = 3; sl.disabled = false;
            G.el('p', 'ol-p', w, '<b>مرحلهٔ ۶:</b> حالا لیوان را با لغزنده آرام عقب و جلو ببر. لیوان را آن قدر به نقّاشی <b>نزدیک</b> کن تا پیکان دوباره به همان طرف اصلی دیده شود.').style.marginTop = '10px';
          });
        };
      });
      function near() {
        step = 4; sl.disabled = false;
        var m = G.el('div', 'ol-msg ok', w, 'آفرین! نزدیک نقّاشی، پیکان به همان طرف و کمی پهن‌تر دیده می‌شود؛ دورتر که ببری، برعکس می‌شود.');
        asks(w, G, [
          { id: 'mid', q: 'وقتی لیوان را از نزدیک کم‌کم دور می‌کنی، در میانهٔ راه تصویر چگونه می‌شود؟', opts: ['تار می‌شود و بعد برعکس می‌شود', 'همیشه واضح و به همان طرف می‌ماند', 'رنگین‌کمانی می‌شود'], why: 'در یک فاصلهٔ خاص تصویر تار می‌شود و بعد از آن، تصویر برعکس دیده می‌شود.' },
          { id: 'result', q: 'از این مشاهده‌ها چه نتیجه‌ای می‌گیری؟', opts: ['لیوانِ پر از آب مانند عدسی عمل می‌کند؛ تصویر را بزرگ‌تر و برعکس نشان می‌دهد', 'آب، رنگ نقّاشی را عوض می‌کند', 'لیوان خالی هم دقیقاً همین کار را می‌کند'], why: 'لیوانِ پر از آب مثل یک عدسی، تصویر را بزرگ‌تر و برعکس نشان می‌دهد.' }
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
        { t: 'دوربین دوچشمی', k: 'y', why: 'در دوربین دوچشمی چند عدسی هست که چیزهای دور را نزدیک و بزرگ نشان می‌دهند.' }, { t: 'عینک', k: 'y', why: 'شیشه‌های عینک عدسی‌اند و نور را طوری خم می‌کنند که بهتر ببینیم.' }, { t: 'ذرّه‌بین ساعت‌ساز (لوپ)', k: 'y', why: 'لوپ یک ذرّه‌بین کوچک و قوی است که ساعت‌ساز قطعه‌های ریز را با آن بزرگ می‌بیند.' }, { t: 'ذرّه‌بین', k: 'y', why: 'ذرّه‌بین خودش یک عدسی است.' },
        { t: 'قاشق', k: 'n', why: 'قاشق از فلز ساخته شده و شفّاف نیست؛ پس عدسی ندارد.' }, { t: 'قیچی', k: 'n', why: 'قیچی برای بریدن است و هیچ شیشهٔ شفّافی ندارد که نور را خم کند.' }, { t: 'خط‌کش', k: 'n', why: 'خط‌کش حتّی اگر شفّاف باشد صاف است و برآمدگی عدسی را ندارد.' }, { t: 'شانه', k: 'n', why: 'شانه برای مرتّب کردن موست و هیچ عدسی‌ای در آن نیست.' }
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
  var F = OLOOM.kit.fx, lerp = function (a, b, p) { return a + (b - a) * p; }, cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var seg = F.seg, back = F.back, setL = F.setL;
  function arcPath(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy; }
  function rbArcs(sv, g, cx, cy, r, w, glow) {
    var f = glow ? F.filt(sv, 'glow', 4) : null;
    return RB.map(function (c, i) { var rr = r - i * w, p = S(g, 'path', { d: arcPath(cx, cy, rr), fill: 'none', stroke: c[1], 'stroke-width': w + .6, 'stroke-linecap': 'butt', filter: f }); p._L = Math.PI * rr; p.setAttribute('stroke-dasharray', p._L.toFixed(0)); return p; });
  }
  function drawArcs(arcs, q) { arcs.forEach(function (p, i) { var k = cl(q * 1.12 - i * .02); p.setAttribute('stroke-dashoffset', (p._L * (1 - k)).toFixed(1)); }); }
  function skyRect(sv, top, bot) { return S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); }
  function hills(sv, y, c1, c2, amp) { return S(sv, 'path', { d: 'M0 ' + y + ' Q190 ' + (y - amp) + ' 380 ' + (y - amp * .3) + ' T760 ' + (y - amp * .5) + ' V528 H0 Z', fill: F.grad(sv, [[c1, 0], [c2, 1]]) }); }
  function house(g, x, y, s, wall, roof) {
    var h = S(g, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' });
    S(h, 'rect', { x: -22, y: -34, width: 44, height: 34, rx: 3, fill: wall || '#e8b98a', stroke: '#a1775a', 'stroke-width': 2 });
    S(h, 'path', { d: 'M-28 -32 L0 -56 L28 -32 Z', fill: roof || '#c0563b', stroke: '#8d3a26', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    S(h, 'rect', { x: -14, y: -26, width: 11, height: 11, rx: 2, fill: '#fff3c4', stroke: '#a1775a', 'stroke-width': 1.5 });
    S(h, 'rect', { x: 4, y: -20, width: 11, height: 20, rx: 2, fill: '#8d5a3b' });
    return h;
  }
  function tree(g, x, y, s) { var t = S(g, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }); S(t, 'rect', { x: -4, y: -20, width: 8, height: 22, rx: 3, fill: '#795548' }); S(t, 'circle', { cx: 0, cy: -34, r: 20, fill: '#43a047' }); S(t, 'circle', { cx: -9, cy: -40, r: 11, fill: '#66bb6a' }); return t; }
  function flower(g, x, y, c) { var f = S(g, 'g', { transform: 'translate(' + x + ' ' + y + ')' }); S(f, 'path', { d: 'M0 0 Q-3 -14 0 -26', stroke: '#2e7d32', 'stroke-width': 3, fill: 'none' }); var hd = S(f, 'g', { transform: 'translate(0 -28)' }); for (var i = 0; i < 5; i++) S(hd, 'ellipse', { cx: 0, cy: -6, rx: 4, ry: 7, fill: c, transform: 'rotate(' + i * 72 + ')' }); S(hd, 'circle', { r: 4, fill: '#ffeb3b' }); f._hd = hd; return f; }
  function sparkles(sv, n, box, col) { var a = []; for (var i = 0; i < n; i++) a.push({ el: F.star(sv, 0, 0, 9 + (i % 3) * 4, col || '#fff59d'), x: box[0] + ((i * 137) % 997) / 997 * box[2], y: box[1] + ((i * 71) % 991) / 991 * box[3], ph: i / n }); return a; }
  function twinkleAll(a, t, k) { a.forEach(function (s) { F.twinkle(s.el, s.x, s.y, t, s.ph, k == null ? 1 : k); if (k === 0) s.el.setAttribute('opacity', 0); }); }
  function bubble(sv, x, y, w, h, txt, o) {
    o = o || {}; var g = S(sv, 'g', {}), inner = S(g, 'g', {});
    S(inner, 'circle', { cx: o.tx || 0, cy: h / 2 + 22, r: 7, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 3 });
    S(inner, 'circle', { cx: (o.tx || 0) * .6, cy: h / 2 + 8, r: 10, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 3 });
    S(inner, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2.4, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 4, filter: o.filter });
    txt.split('\n').forEach(function (l, i, arr) { F.text(inner, 0, (i - (arr.length - 1) / 2) * 30 + 9, l, { size: o.size || 24, fill: o.fill || '#4527a0' }); });
    return { g: g, set: function (a) { F.pop(g, x, y, a); } };
  }

  /* پس‌زمینهٔ متحرک این درس: کمان رنگی نرم، گوی‌های نور رنگی و ستاره‌های ریز */
  function bg(sv) {
    var rg = S(sv, 'g', { opacity: .2 }); RB.forEach(function (c, i) { S(rg, 'path', { d: arcPath(110, 780, 560 - i * 18), fill: 'none', stroke: c[1], 'stroke-width': 18 }); });
    var bl = F.filt(sv, 'blur', 10), orbs = RB.concat(RB).map(function (c, i) { return S(sv, 'circle', { r: 26 + (i * 13) % 30, fill: c[1], opacity: .22, filter: bl }); });
    var st = sparkles(sv, 14, [10, 70, 1260, 640], '#ffe082');
    return function (t) {
      rg.setAttribute('transform', 'translate(' + (Math.sin(t * .25) * 24).toFixed(1) + ' ' + (Math.cos(t * .2) * 10).toFixed(1) + ')');
      orbs.forEach(function (o, i) { o.setAttribute('cx', ((i * 181 + t * (14 + i % 5 * 4)) % 1420 - 70).toFixed(1)); o.setAttribute('cy', (360 + Math.sin(t * .5 + i) * 240 + (i % 3) * 40).toFixed(1)); });
      twinkleAll(st, t, .9);
    };
  }

  var ANIMS = {
    /* ۱. باران، کنار رفتن ابرها، طلوع خورشید خندان، کشیده شدن رنگین‌کمان و شادی بچه‌ها */
    rain: function (sv) {
      var gray = skyRect(sv, '#78909c', '#b0bec5'), blue = skyRect(sv, '#4fc3f7', '#e1f5fe');
      var sun = F.sun(sv, 590, 130, 46);
      S(sv, 'path', { d: 'M0 330 L90 250 L170 300 L260 210 L360 290 L450 230 L560 300 L650 240 L760 300 V528 H0 Z', fill: F.grad(sv, [['#90a4ae', 0], ['#b0bec5', 1]]), opacity: .8 });
      var bowG = S(sv, 'g', {}), arcs = rbArcs(sv, bowG, 380, 420, 290, 15, true);
      hills(sv, 400, '#9ccc65', '#558b2f', 60);
      var vil = S(sv, 'g', {}); house(vil, 120, 410, 1, '#f0c9a0'); house(vil, 175, 404, .9, '#e8b98a', '#b84a32'); house(vil, 600, 398, 1, '#f3d2ae'); house(vil, 650, 404, .85); tree(vil, 230, 410, 1); tree(vil, 545, 400, 1.1); tree(vil, 700, 410, .9);
      hills(sv, 470, '#7cb342', '#33691e', 30);
      var pud = [[300, 478], [470, 488], [620, 482]].map(function (p) { var g = S(sv, 'g', {}); S(g, 'ellipse', { cx: p[0], cy: p[1], rx: 46, ry: 9, fill: '#81d4fa', opacity: .75 }); var r = S(g, 'ellipse', { cx: p[0], cy: p[1], fill: 'none', stroke: '#e1f5fe', 'stroke-width': 2 }); return r; });
      var kids = [F.kid(sv, 230, 410, { s: .78, shirt: '#ef5350' }), F.kid(sv, 320, 416, { s: .74, girl: 1, shirt: '#7e57c2', scarf: '#1a237e', ph: .4 })];
      var clouds = [F.cloud(sv, 0, 0, 1.2), F.cloud(sv, 0, 0, 1), F.cloud(sv, 0, 0, 1.3), F.cloud(sv, 0, 0, .9)];
      var CP = [[150, 100, -1], [330, 70, -1], [520, 110, 1], [690, 80, 1]];
      var drops = S(sv, 'g', {}), dl = []; for (var i = 0; i < 90; i++) dl.push(S(drops, 'line', { stroke: '#e3f2fd', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
      var birds = [0, 1, 2].map(function () { return S(sv, 'path', { d: 'M-12 0 Q-6 -8 0 0 Q6 -8 12 0', fill: 'none', stroke: '#37474f', 'stroke-width': 3, 'stroke-linecap': 'round' }); });
      var st = sparkles(sv, 10, [120, 140, 520, 220]);
      var lab = F.pill(sv, 380, 46, '', { size: 26, bg: 'rgba(255,255,255,.92)', fill: '#0d47a1' });
      return function (u) {
        var clear = seg(u, 1.4, 1.6), rise = seg(u, 1.8, 1.6), bow = seg(u, 3, 2.2), kidA = cl((u - 4.6) / .6);
        blue.setAttribute('opacity', clear.toFixed(3));
        sun.g.setAttribute('transform', 'translate(0 ' + ((1 - rise) * 190).toFixed(1) + ')'); sun.set(u);
        CP.forEach(function (c, i) { clouds[i].setAttribute('transform', 'translate(' + (c[0] + c[2] * clear * 330 + Math.sin(u + i) * 6).toFixed(1) + ' ' + (c[1] - clear * 30).toFixed(1) + ') scale(' + [1.2, 1, 1.3, .9][i] + ')'); clouds[i].setAttribute('opacity', (1 - clear * .6).toFixed(2)); });
        var rainA = 1 - seg(u, 2.2, .8);
        dl.forEach(function (l, i) { var x = (i * 53) % 800, y = ((i * 97) + u * 640) % 640 - 80; setL(l, x, y, x - 9, y + 28); l.setAttribute('opacity', (rainA * .85).toFixed(2)); });
        pud.forEach(function (r, i) { var q = (u * 1.4 + i * .33) % 1; r.setAttribute('rx', (8 + q * 40).toFixed(1)); r.setAttribute('ry', (2 + q * 8).toFixed(1)); r.setAttribute('opacity', (rainA * (1 - q)).toFixed(2)); });
        drawArcs(arcs, bow); bowG.setAttribute('opacity', (.9 + .1 * Math.sin(u * 3)).toFixed(2));
        twinkleAll(st, u, bow > .6 ? 1 : 0);
        kids.forEach(function (k, i) { k.set(u, { arm: 150 + Math.sin(u * 6 + i) * 10, arm2: -20, talk: kidA > 0 && i === (Math.floor(u) % 2), jump: kidA, look: -6 }); k.g.setAttribute('opacity', kidA.toFixed(2)); });
        birds.forEach(function (b, i) { var q = cl((u - 3.6 - i * .3) / 6); b.setAttribute('transform', 'translate(' + lerp(-40, 820, q).toFixed(1) + ' ' + (150 + i * 26 + Math.sin(u * 3 + i) * 10).toFixed(1) + ') scale(1 ' + (1 + .4 * Math.sin(u * 12 + i)).toFixed(2) + ')'); b.setAttribute('opacity', q > 0 && q < 1 ? 1 : 0); });
        lab.setText(u < 1.6 ? '🌧️ باران می‌بارد…' : u < 3.1 ? '☀️ خورشید نمایان شد' : '🌈 رنگین‌کمان زیبا!');
      };
    },
    /* ۲. سه پرسش بچه‌ها در حباب‌های فکر */
    questions: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      S(sv, 'rect', { x: 170, y: 26, width: 420, height: 96, rx: 14, fill: '#2e5d4b', stroke: '#8d6e63', 'stroke-width': 10 });
      F.text(sv, 380, 88, 'رنگین‌کمان 🌈', { size: 40, fill: '#f1f8e9' });
      S(sv, 'rect', { y: 440, width: 760, height: 88, fill: F.grad(sv, [['#d7ccc8', 0], ['#bcaaa4', 1]]) });
      var qs = []; for (var i = 0; i < 9; i++) qs.push(F.text(sv, 0, 0, '؟', { size: 30 + i % 3 * 10, fill: RB[i % 7][1], stroke: '#fff', sw: 4 }));
      var sh = F.filt(sv, 'shadow', 4);
      var kids = [F.kid(sv, 600, 330, { s: .9, shirt: '#29b6f6' }), F.kid(sv, 380, 334, { s: .9, girl: 1, shirt: '#ec407a', scarf: '#1a237e', ph: .3 }), F.kid(sv, 160, 330, { s: .9, shirt: '#66bb6a', hair: '#212121', ph: .6 })];
      var bub = [bubble(sv, 600, 190, 206, 76, 'چگونه تشکیل\nمی‌شود؟', { size: 21, filter: sh, stroke: '#0288d1', fill: '#01579b' }), bubble(sv, 380, 196, 206, 76, 'چرا همیشه\nدر آسمان نیست؟', { size: 21, filter: sh, stroke: '#d81b60', fill: '#880e4f' }), bubble(sv, 160, 190, 206, 76, 'چگونه می‌شود\nدرستش کرد؟', { size: 21, filter: sh, stroke: '#43a047', fill: '#1b5e20' })];
      var T = [.2, 2.4, 4.8];
      return function (u) {
        kids.forEach(function (k, i) { var on = u >= T[i] && u < T[i] + 2.2; k.set(u, { talk: on, arm: on ? 125 + Math.sin(u * 5) * 12 : 6, look: on ? 0 : (i === 0 ? -10 : 10), jump: on ? .25 : 0 }); });
        bub.forEach(function (b, i) { b.set(cl((u - T[i]) / .6)); });
        qs.forEach(function (q, i) { var p = ((u * .18 + i / 9) % 1); q.setAttribute('x', (60 + (i * 83) % 660 + Math.sin(u + i) * 14).toFixed(1)); q.setAttribute('y', (430 - p * 380).toFixed(1)); q.setAttribute('opacity', (Math.sin(p * Math.PI) * .9).toFixed(2)); });
      };
    },
    /* ۳. پشت به آفتاب، پاشیدن آب و پیدا شدن رنگین‌کمان کوچک در قطره‌ها */
    spray: function (sv) {
      skyRect(sv, '#81d4fa', '#e1f5fe');
      var sun = F.sun(sv, 680, 86, 40);
      S(sv, 'rect', { x: 0, y: 250, width: 760, height: 120, fill: F.grad(sv, [['#ffccbc', 0], ['#e0a98c', 1]]) });
      for (var r = 0; r < 6; r++) for (var c = 0; c < 16; c++) S(sv, 'rect', { x: c * 50 + (r % 2) * 25 - 10, y: 252 + r * 20, width: 46, height: 17, rx: 2, fill: 'none', stroke: 'rgba(160,90,60,.35)', 'stroke-width': 1.5 });
      S(sv, 'rect', { y: 368, width: 760, height: 160, fill: F.grad(sv, [['#9ccc65', 0], ['#689f38', 1]]) });
      var fl = []; for (var i = 0; i < 9; i++) fl.push(flower(sv, 30 + i * 86, 520 - (i % 2) * 12, RB[i % 7][1]));
      var bowG = S(sv, 'g', {}), arcs = rbArcs(sv, bowG, 250, 400, 175, 11, true);
      var mist = S(sv, 'g', {}), md = [], gl = F.filt(sv, 'glow', 2);
      for (var j = 0; j < 110; j++) md.push(S(mist, 'circle', { r: 2.2 + (j % 3), fill: '#e1f5fe', filter: j % 4 ? null : gl }));
      var kid = F.kid(sv, 560, 300, { s: 1.15, shirt: '#ff7043' });
      var bottle = S(kid.arm, 'g', {}); S(bottle, 'rect', { x: -12, y: 48, width: 24, height: 34, rx: 7, fill: '#29b6f6', stroke: '#0277bd', 'stroke-width': 2 }); S(bottle, 'rect', { x: -5, y: 80, width: 10, height: 12, rx: 2, fill: '#90a4ae' });
      var st = sparkles(sv, 8, [110, 240, 300, 150]);
      var lab = F.pill(sv, 330, 44, '', { size: 25, fill: '#0d47a1' });
      return function (u) {
        sun.set(u);
        var sp = seg(u, .6, .6), bw = seg(u, 1.6, 2);
        kid.set(u, { arm: 90 + Math.sin(u * 9) * (sp > 0 ? 3 : 0), arm2: -12, look: -8, talk: u > 3.4 });
        var ox = 560 - 116 * 1.15, oy = 300 + 30 * 1.15;
        md.forEach(function (c, i) { var life = ((u * 1.1 + i / 110) % 1), ang = Math.PI + (-.55 + (i % 11) * .1), d = life * 330; c.setAttribute('cx', (ox + Math.cos(ang) * d).toFixed(1)); c.setAttribute('cy', (oy + Math.sin(ang) * d * .7 + life * life * 120).toFixed(1)); c.setAttribute('opacity', (sp * (1 - life)).toFixed(2)); });
        drawArcs(arcs, bw); bowG.setAttribute('opacity', (sp * (.7 + .15 * Math.sin(u * 4))).toFixed(2));
        twinkleAll(st, u, bw > .7 ? 1 : 0);
        fl.forEach(function (f, i) { f._hd.setAttribute('transform', 'translate(0 -28) rotate(' + (Math.sin(u * 2 + i) * 10).toFixed(1) + ')'); });
        lab.setText(u < .9 ? '☀️ پشت به آفتاب بایست' : u < 2.6 ? '💦 با آب‌فشان در هوا آب بپاش' : '🌈 رنگین‌کمان کوچک ما!');
      };
    },
    /* ۴. هشدار: شیلنگ آب را هدر می‌دهد، آب‌فشان کوچک کافی است */
    hose: function (sv) {
      skyRect(sv, '#e3f2fd', '#ffffff');
      S(sv, 'line', { x1: 380, y1: 70, x2: 380, y2: 500, stroke: '#cfd8dc', 'stroke-width': 4, 'stroke-dasharray': '10 10' });
      S(sv, 'rect', { y: 430, width: 760, height: 98, fill: '#c5e1a5' });
      /* راست: شیلنگ */
      S(sv, 'rect', { x: 690, y: 160, width: 50, height: 26, rx: 6, fill: '#90a4ae' }); S(sv, 'rect', { x: 700, y: 140, width: 12, height: 24, rx: 4, fill: '#e53935' });
      S(sv, 'path', { d: 'M690 172 Q610 170 600 230 Q590 300 520 300', fill: 'none', stroke: '#43a047', 'stroke-width': 18, 'stroke-linecap': 'round' });
      var jet = S(sv, 'path', { fill: 'none', stroke: '#4fc3f7', 'stroke-width': 22, 'stroke-linecap': 'round', opacity: .85 });
      var pool = S(sv, 'ellipse', { cx: 470, cy: 452, fill: '#4fc3f7', opacity: .7 });
      var meter1 = F.pill(sv, 570, 90, '', { size: 26, bg: '#ffebee', fill: '#c62828' });
      var bad = S(sv, 'g', {}); S(bad, 'circle', { r: 44, fill: '#e53935' }); S(bad, 'path', { d: 'M-18 -18 L18 18 M18 -18 L-18 18', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round' });
      /* چپ: آب‌فشان */
      var kid = F.kid(sv, 230, 300, { s: .95, girl: 1, shirt: '#26a69a', scarf: '#1a237e' });
      var bottle = S(kid.arm, 'g', {}); S(bottle, 'rect', { x: -11, y: 48, width: 22, height: 30, rx: 6, fill: '#29b6f6', stroke: '#0277bd', 'stroke-width': 2 }); S(bottle, 'rect', { x: -4, y: 76, width: 8, height: 10, rx: 2, fill: '#90a4ae' });
      var mist = []; for (var i = 0; i < 30; i++) mist.push(S(sv, 'circle', { r: 2.4, fill: '#81d4fa' }));
      var meter2 = F.pill(sv, 190, 90, '', { size: 26, bg: '#e8f5e9', fill: '#2e7d32' });
      var good = S(sv, 'g', {}); S(good, 'circle', { r: 44, fill: '#43a047' }); S(good, 'path', { d: 'M-20 0 L-6 14 L20 -14', fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      var lab = F.pill(sv, 380, 40, '💧 آب را هدر نده؛ اسراف نکن!', { size: 26, bg: '#fff8e1', fill: '#e65100' });
      return function (u) {
        var w = Math.sin(u * 14) * 6;
        jet.setAttribute('d', 'M520 300 Q' + (470 + w) + ' 330 470 450');
        pool.setAttribute('rx', (40 + Math.min(130, u * 30)).toFixed(1)); pool.setAttribute('ry', (8 + Math.min(18, u * 4)).toFixed(1));
        meter1.setText('🚿 ' + FA(Math.floor(u * 41)) + ' لیتر');
        F.pop(bad, 650, 330, cl((u - 1.2) / .6));
        kid.set(u, { arm: 100, look: -6 });
        var ox = 230 - 112 * .95, oy = 300 + 30 * .95;
        mist.forEach(function (c, i) { var life = (u * 1.2 + i / 30) % 1, ang = Math.PI - .3 + (i % 6) * .1; c.setAttribute('cx', (ox + Math.cos(ang) * life * 110).toFixed(1)); c.setAttribute('cy', (oy + Math.sin(ang) * life * 70 + life * life * 40).toFixed(1)); c.setAttribute('opacity', (1 - life).toFixed(2)); });
        meter2.setText('💦 ' + FA((Math.floor(u * 2) / 10).toFixed(1)).replace('.', '٫') + ' لیتر');
        F.pop(good, 90, 330, cl((u - 2.2) / .6));
        F.pop(lab.g, 380, 40, cl((u - 3) / .6));
      };
    },
    /* ۵. نور سفید خورشید در قطرهٔ آب به هفت رنگ تجزیه می‌شود */
    disperse: function (sv) {
      skyRect(sv, '#1a237e', '#3949ab');
      var stars = sparkles(sv, 16, [10, 10, 740, 500], '#fff');
      var sun = F.sun(sv, 70, 80, 38, { face: true });
      var drop = S(sv, 'g', {});
      S(drop, 'path', { d: 'M330 92 Q420 210 440 270 A112 112 0 1 1 220 270 Q240 210 330 92 Z', fill: F.grad(sv, [['#e1f5fe', 0, .55], ['#4fc3f7', .7, .35], ['#0288d1', 1, .45]], { radial: 1, cx: '40%', cy: '60%', r: '70%' }), stroke: '#b3e5fc', 'stroke-width': 4 });
      S(drop, 'ellipse', { cx: 280, cy: 250, rx: 22, ry: 40, fill: '#fff', opacity: .45, transform: 'rotate(25 280 250)' });
      var gl = F.filt(sv, 'glow', 5);
      var win = S(sv, 'line', { stroke: '#fffde7', 'stroke-width': 12, 'stroke-linecap': 'round', filter: gl });
      var inside = RB.map(function (c) { return S(sv, 'line', { stroke: c[1], 'stroke-width': 4, opacity: .9 }); });
      var out = RB.map(function (c) { return S(sv, 'line', { stroke: c[1], 'stroke-width': 10, 'stroke-linecap': 'round', filter: gl, 'stroke-dasharray': '26 12' }); });
      var names = RB.map(function (c) { return F.pill(sv, 0, 0, c[0], { size: 19, bg: c[1], fill: c[1] === '#fdd835' ? '#5d4037' : '#fff' }); });
      var l1 = F.pill(sv, 190, 150, 'نور سفید خورشید', { size: 22, bg: '#fffde7', fill: '#5d4037' }), l2 = F.pill(sv, 470, 110, '💧 قطرهٔ آب', { size: 22, bg: '#e1f5fe', fill: '#01579b' });
      var A = { x: 232, y: 236 }, B = { x: 418, y: 318 };
      return function (u) {
        twinkleAll(stars, u, .7); sun.set(u);
        var p1 = seg(u, .2, 1.1), p2 = seg(u, 1.3, 1), p3 = seg(u, 2.2, 1.5);
        setL(win, 96, 104, lerp(96, A.x, p1), lerp(104, A.y, p1));
        inside.forEach(function (l, i) { var ty = B.y + (i - 3) * 8; setL(l, A.x, A.y, lerp(A.x, B.x, p2), lerp(A.y, ty, p2)); l.setAttribute('opacity', p2 > 0 ? .9 : 0); });
        out.forEach(function (l, i) { var sy = B.y + (i - 3) * 8, ex = 600, ey = 230 + i * 40; setL(l, B.x, sy, lerp(B.x, ex, p3), lerp(sy, ey, p3)); l.setAttribute('opacity', p3 > 0 ? 1 : 0); l.setAttribute('stroke-dashoffset', (-u * 60).toFixed(0)); });
        names.forEach(function (n, i) { F.pop(n.g, 668, 232 + i * 40, cl((p3 - .75) / .25 * 1.4 - i * .12)); });
        F.pop(l1.g, 190, 150, cl(u / .6)); F.pop(l2.g, 480, 110, cl((u - .5) / .6));
      };
    },
    /* ۶. آینهٔ کج در ظرف آب؛ رنگ‌ها روی دیوار و ذوق دختر کوچک */
    mirror: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#fff3e0', 0], ['#ffe0b2', 1]]) });
      S(sv, 'rect', { y: 440, width: 760, height: 88, fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]) });
      S(sv, 'rect', { x: 0, y: 0, width: 70, height: 440, fill: '#efebe9', stroke: '#d7ccc8', 'stroke-width': 3 });
      S(sv, 'rect', { x: 520, y: 30, width: 200, height: 150, rx: 8, fill: '#81d4fa', stroke: '#8d6e63', 'stroke-width': 10 }); S(sv, 'line', { x1: 620, y1: 30, x2: 620, y2: 180, stroke: '#8d6e63', 'stroke-width': 6 });
      var sun = F.sun(sv, 670, 80, 26);
      var gl = F.filt(sv, 'glow', 5);
      var inR = S(sv, 'line', { stroke: '#fff59d', 'stroke-width': 9, 'stroke-linecap': 'round', filter: gl });
      S(sv, 'path', { d: 'M250 330 L272 450 H640 L662 330', fill: 'rgba(225,245,254,.6)', stroke: '#78909c', 'stroke-width': 6, 'stroke-linejoin': 'round' });
      var water = S(sv, 'path', { fill: F.grad(sv, [['#4fc3f7', 0, .55], ['#0288d1', 1, .6]]) });
      S(sv, 'line', { x1: 400, y1: 436, x2: 520, y2: 378, stroke: '#455a64', 'stroke-width': 11, 'stroke-linecap': 'round' });
      var glint = F.star(sv, 0, 0, 14, '#fff');
      var fan = RB.map(function (c) { return S(sv, 'line', { stroke: c[1], 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .85, filter: gl }); });
      var band = S(sv, 'g', { filter: gl }); RB.forEach(function (c, i) { S(band, 'rect', { x: 58, y: 120 + i * 20, width: 18, height: 20, fill: c[1] }); });
      var st = sparkles(sv, 6, [70, 100, 60, 180]);
      var girl = F.kid(sv, 180, 340, { s: .8, girl: 1, shirt: '#ab47bc', scarf: '#311b92' });
      var P = { x: 462, y: 406 };
      return function (u) {
        sun.set(u);
        var a = seg(u, .2, 1), b = seg(u, 1.3, 1.4), c = seg(u, 2.6, .5);
        var wv = ''; for (var x = 258; x <= 654; x += 22) wv += (x === 258 ? 'M' : 'L') + x + ' ' + (370 + Math.sin(x * .05 + u * 3) * 3).toFixed(1) + ' ';
        water.setAttribute('d', wv + 'L640 450 H272 Z');
        setL(inR, 640, 110, lerp(640, P.x, a), lerp(110, P.y, a));
        fan.forEach(function (l, i) { var ty = 130 + i * 20; setL(l, P.x, P.y, lerp(P.x, 76, b), lerp(P.y, ty, b)); l.setAttribute('opacity', b > 0 ? .85 : 0); });
        band.setAttribute('opacity', c.toFixed(2)); twinkleAll(st, u, c > .5 ? 1 : 0);
        F.twinkle(glint, P.x, P.y, u, 0, a > .9 ? 1.3 : 0);
        girl.set(u, { jump: c, arm: c > .5 ? 150 : 8, arm2: c > .5 ? -150 : -8, talk: c > .5, look: -8 });
      };
    },
    /* ۷. لولهٔ شفّاف خودکار هم نور را تجزیه می‌کند */
    pen: function (sv) {
      skyRect(sv, '#fffde7', '#fff3e0');
      var sun = F.sun(sv, 80, 90, 44);
      S(sv, 'rect', { x: 0, y: 420, width: 760, height: 108, fill: F.grad(sv, [['#d7ccc8', 0], ['#a1887f', 1]]) });
      var gl = F.filt(sv, 'glow', 4);
      var beam = S(sv, 'line', { stroke: '#fff59d', 'stroke-width': 14, 'stroke-linecap': 'round', filter: gl });
      var pen = S(sv, 'g', { transform: 'rotate(-12 330 260)' });
      S(pen, 'rect', { x: 230, y: 244, width: 200, height: 32, rx: 10, fill: F.grad(sv, [['#ffffff', 0, .9], ['#b3e5fc', .5, .6], ['#e1f5fe', 1, .9]]), stroke: '#4fc3f7', 'stroke-width': 3 });
      S(pen, 'rect', { x: 238, y: 256, width: 184, height: 7, rx: 3, fill: '#1e88e5', opacity: .55 });
      S(pen, 'path', { d: 'M430 248 L462 260 L430 272 Z', fill: '#90a4ae' }); S(pen, 'rect', { x: 200, y: 246, width: 34, height: 28, rx: 6, fill: '#1e88e5' });
      S(sv, 'rect', { x: 610, y: 150, width: 120, height: 270, rx: 6, fill: '#fff', stroke: '#cfd8dc', 'stroke-width': 3 });
      var fan = RB.map(function (c) { return S(sv, 'path', { fill: c[1], opacity: .45 }); });
      var strip = S(sv, 'g', {}); RB.forEach(function (c, i) { S(strip, 'rect', { x: 640, y: 250 + i * 9, width: 60, height: 9, fill: c[1], opacity: .75 }); });
      var st = sparkles(sv, 5, [620, 230, 100, 90]);
      var lab = F.pill(sv, 330, 392, '', { size: 23, fill: '#4e342e' });
      return function (u) {
        sun.set(u);
        var a = seg(u, .2, 1), b = seg(u, 1.2, 1.4);
        setL(beam, 110, 116, lerp(110, 300, a), lerp(116, 250, a));
        fan.forEach(function (p, i) { var x2 = lerp(450, 610, b), y0 = 250 + i * 9 * b + (1 - b) * 20, y1 = y0 + 9 * b; p.setAttribute('d', b ? 'M450 236 L450 244 L' + x2.toFixed(0) + ' ' + y1.toFixed(0) + ' L' + x2.toFixed(0) + ' ' + y0.toFixed(0) + ' Z' : ''); });
        strip.setAttribute('opacity', seg(u, 2.4, .6).toFixed(2)); twinkleAll(st, u, b > .9 ? 1 : 0);
        lab.setText(b > .9 ? '🖊️ رنگ‌های کم‌رنگ و باریک روی کاغذ سفید' : '☀️ نور خورشید ← لولهٔ شفّاف خودکار');
      };
    },
    /* ۸. اتاق تاریک: باریکهٔ نور، ذرّه‌های غبار، منشور و طیف درخشان */
    prism: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#0d1321', 0], ['#1d2d44', 1]], { radial: 1, cx: '40%', cy: '50%', r: '80%' }) });
      S(sv, 'rect', { y: 410, width: 760, height: 118, fill: '#141c2b' });
      var torch = S(sv, 'g', {}); S(torch, 'rect', { x: 20, y: 236, width: 74, height: 52, rx: 12, fill: '#546e7a' }); S(torch, 'rect', { x: 90, y: 242, width: 16, height: 40, rx: 4, fill: '#cfd8dc' }); var lamp = S(torch, 'ellipse', { cx: 106, cy: 262, rx: 6, ry: 18, fill: '#fff59d' });
      var gl = F.filt(sv, 'glow', 6);
      var beam = S(sv, 'path', { fill: 'rgba(255,253,231,.85)', filter: gl });
      var dust = []; for (var i = 0; i < 26; i++) dust.push(S(sv, 'circle', { r: 1.6 + i % 2, fill: '#fffde7' }));
      var prism = S(sv, 'path', { d: 'M340 150 L436 330 H244 Z', fill: F.grad(sv, [['#e1f5fe', 0, .45], ['#81d4fa', 1, .2]]), stroke: '#b3e5fc', 'stroke-width': 4, 'stroke-linejoin': 'round' });
      S(sv, 'path', { d: 'M340 166 L268 316', stroke: '#fff', 'stroke-width': 3, opacity: .5 });
      var fan = RB.map(function (c) { return S(sv, 'path', { fill: c[1], opacity: .78, filter: gl }); });
      S(sv, 'rect', { x: 676, y: 100, width: 44, height: 310, rx: 4, fill: '#eceff1' });
      var band = RB.map(function (c) { return S(sv, 'rect', { x: 680, width: 36, fill: c[1], filter: gl }); });
      var names = RB.map(function (c) { return F.text(sv, 0, 0, c[0], { size: 18, fill: c[1] === '#3949ab' ? '#9fa8da' : c[1], stroke: '#0d1321', sw: 4 }); });
      var lab = F.pill(sv, 380, 54, '', { size: 26, bg: 'rgba(255,255,255,.95)', fill: '#1a237e' });
      return function (u) {
        var a = seg(u, .3, 1), c = seg(u, 1.5, 1.6);
        lamp.setAttribute('opacity', (u > .2 ? .8 + .2 * Math.sin(u * 20) : .2).toFixed(2));
        var bx = lerp(106, 296, a); beam.setAttribute('d', 'M106 252 L' + bx.toFixed(0) + ' 246 L' + bx.toFixed(0) + ' 258 L106 272 Z');
        dust.forEach(function (d, i) { var x = 110 + ((i * 47 + u * 22) % 186), y = 250 + Math.sin(u * 1.5 + i) * 9; d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); d.setAttribute('opacity', x < bx ? (.4 + .4 * Math.sin(u * 3 + i)).toFixed(2) : 0); });
        var spread = 150 * c, x2 = lerp(384, 676, c);
        fan.forEach(function (p, i) { var y0 = 240 - spread + i * spread * 2 / 7 + 40 * c, y1 = y0 + spread * 2 / 7; p.setAttribute('d', c ? 'M384 250 L384 260 L' + x2.toFixed(0) + ' ' + y1.toFixed(0) + ' L' + x2.toFixed(0) + ' ' + y0.toFixed(0) + ' Z' : ''); });
        band.forEach(function (r, i) { var y0 = 240 - spread + i * spread * 2 / 7 + 40 * c; r.setAttribute('y', y0.toFixed(0)); r.setAttribute('height', (c > .97 ? spread * 2 / 7 + .6 : 0).toFixed(1)); });
        names.forEach(function (n, i) { n.setAttribute('x', 640); n.setAttribute('y', (240 - 150 + i * 300 / 7 + 40 + 26).toFixed(0)); n.setAttribute('opacity', cl((u - 3.1 - i * .15) / .4).toFixed(2)); n.setAttribute('text-anchor', 'end'); });
        lab.setText(c > .95 ? '🌈 هفت رنگ، بسیار واضح!' : '🔦 باریکهٔ نور ← منشور');
      };
    },
    /* ۹. ذرّه‌بین روی روزنامه: نوشته‌های ریز درشت می‌شوند */
    magnify: function (sv) {
      var id = 'olmg' + (++uid);
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#fbf6ea', 0], ['#efe6d0', 1]]) });
      function paper(g) {
        F.text(g, 380, 70, 'روزنامهٔ حکیمستان', { size: 40, fill: '#3e2723' });
        S(g, 'rect', { x: 60, y: 86, width: 640, height: 4, fill: '#3e2723' });
        ['رنگین‌کمان پس از باران در آسمان دیده می‌شود.', 'منشور نور خورشید را به هفت رنگ تجزیه می‌کند.', 'ذرّه‌بین چیزهای ریز را درشت‌تر نشان می‌دهد.', 'لیوان پر از آب هم مانند ذرّه‌بین عمل می‌کند.', 'نقطهٔ روشن ذرّه‌بین را کانون عدسی می‌نامند.', 'ساعت‌سازها با لوپ قطعه‌های ریز را می‌بینند.', 'هوای فردا آفتابی و ملایم پیش‌بینی می‌شود.'].forEach(function (l, i) { F.text(g, 380, 136 + i * 50, l, { size: 15, weight: 700, fill: '#424242' }); });
      }
      paper(S(sv, 'g', {}));
      var cp = S(F.defs(sv), 'clipPath', { id: id }), cc = S(cp, 'circle', { r: 96 });
      var inG = S(sv, 'g', { 'clip-path': 'url(#' + id + ')' }); S(inG, 'rect', { width: 760, height: 528, fill: '#fffdf5' });
      var big = S(inG, 'g', {}); paper(big);
      var glass = S(sv, 'circle', { r: 96, fill: F.grad(sv, [['#ffffff', 0, .35], ['#b3e5fc', 1, .12]], { radial: 1, cx: '35%', cy: '30%' }) });
      var rim = S(sv, 'circle', { r: 96, fill: 'none', stroke: F.grad(sv, [['#78909c', 0], ['#263238', 1]]), 'stroke-width': 14 });
      var hl = S(sv, 'path', { fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .7 });
      var hd = S(sv, 'line', { stroke: F.grad(sv, [['#a1887f', 0], ['#5d4037', 1]]), 'stroke-width': 22, 'stroke-linecap': 'round' });
      return function (u) {
        var cx = 380 + Math.sin(u * .55) * 120, cy = 250 + Math.sin(u * .9 + 1) * 110;
        cc.setAttribute('cx', cx.toFixed(1)); cc.setAttribute('cy', cy.toFixed(1)); glass.setAttribute('cx', cx.toFixed(1)); glass.setAttribute('cy', cy.toFixed(1)); rim.setAttribute('cx', cx.toFixed(1)); rim.setAttribute('cy', cy.toFixed(1));
        big.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') scale(2.3) translate(' + (-cx).toFixed(1) + ' ' + (-cy).toFixed(1) + ')');
        hl.setAttribute('d', 'M' + (cx - 60).toFixed(0) + ' ' + (cy - 30).toFixed(0) + ' A70 70 0 0 1 ' + (cx - 20).toFixed(0) + ' ' + (cy - 66).toFixed(0));
        setL(hd, cx + 74, cy + 64, cx + 160, cy + 140);
      };
    },
    /* ۱۰. ذرّه‌بین پرتوهای خورشید را در کانون جمع می‌کند؛ دماسنج بالا می‌رود */
    focus: function (sv) {
      skyRect(sv, '#e1f5fe', '#fffde7');
      var sun = F.sun(sv, 90, 70, 38);
      S(sv, 'rect', { y: 456, width: 760, height: 72, fill: F.grad(sv, [['#d7ccc8', 0], ['#a1887f', 1]]) });
      S(sv, 'rect', { x: 170, y: 444, width: 400, height: 14, rx: 3, fill: '#fff', stroke: '#b0bec5', 'stroke-width': 2 });
      var gl = F.filt(sv, 'glow', 4);
      var rs = [], rs2 = []; for (var i = 0; i < 7; i++) { rs.push(S(sv, 'line', { stroke: '#ffca28', 'stroke-width': 4, 'stroke-dasharray': '16 10', opacity: .9 })); rs2.push(S(sv, 'line', { stroke: '#ff8f00', 'stroke-width': 3.5, opacity: .9 })); }
      var lens = S(sv, 'ellipse', { cx: 370, rx: 140, ry: 17, fill: F.grad(sv, [['#e1f5fe', 0, .9], ['#4fc3f7', 1, .7]]), stroke: '#0277bd', 'stroke-width': 5 });
      var hand = S(sv, 'line', { stroke: F.grad(sv, [['#a1887f', 0], ['#5d4037', 1]]), 'stroke-width': 16, 'stroke-linecap': 'round' });
      var halo = S(sv, 'circle', { cx: 370, cy: 446, fill: F.grad(sv, [['#fffde7', 0, 1], ['#ffeb3b', .4, .8], ['#ff9800', 1, 0]], { radial: 1 }) });
      var smoke = [0, 1, 2].map(function (i) { return S(sv, 'path', { d: 'M' + (362 + i * 8) + ' 436 q-10 -16 0 -30 q10 -14 0 -28', fill: 'none', stroke: '#9e9e9e', 'stroke-width': 4, 'stroke-linecap': 'round' }); });
      S(sv, 'rect', { x: 640, y: 210, width: 30, height: 220, rx: 15, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 4 }); S(sv, 'circle', { cx: 655, cy: 440, r: 24, fill: '#e53935', stroke: '#90a4ae', 'stroke-width': 4 });
      var merc = S(sv, 'rect', { x: 648, width: 14, rx: 7, fill: '#e53935' });
      var lab = F.pill(sv, 380, 44, '', { size: 25, fill: '#bf360c' });
      return function (u) {
        sun.set(u);
        var d = 270 - 170 * seg(u, .3, 2.6), ly = 446 - d, f = 100, fy = ly + f;
        lens.setAttribute('cy', ly.toFixed(1)); setL(hand, 510, ly, 620, ly - 10);
        rs.forEach(function (l, i) { var x = 250 + i * 40; setL(l, x, 0, x, ly); l.setAttribute('stroke-dashoffset', (-u * 50).toFixed(0)); });
        rs2.forEach(function (l, i) { var x = 250 + i * 40, tx = x + (370 - x) * (446 - ly) / (fy - ly); setL(l, x, ly, tx, 446); });
        var sr = Math.max(7, Math.abs(1 - (446 - ly) / f) * 140), hot = cl(1 - (sr - 7) / 40);
        halo.setAttribute('r', (sr * 1.6 + 6 * hot * Math.sin(u * 8)).toFixed(1)); halo.setAttribute('filter', hot > .8 ? gl : null);
        var mh = 30 + 160 * hot; merc.setAttribute('y', (430 - mh).toFixed(0)); merc.setAttribute('height', (mh + 10).toFixed(0));
        var sm = hot > .9 ? seg(u, 3.2, .8) : 0;
        smoke.forEach(function (p, i) { p.setAttribute('transform', 'translate(' + (Math.sin(u * 2 + i) * 4).toFixed(1) + ' ' + (-((u * 22 + i * 8) % 26)).toFixed(1) + ')'); p.setAttribute('opacity', (sm * .75).toFixed(2)); });
        lab.setText(hot > .9 ? '🎯 کانون: نقطهٔ روشن و داغ!' : '🔍 ذرّه‌بین را نزدیک و دور کن…');
      };
    },
    /* ۱۱. اگر نقطهٔ روشن روی کاغذ بماند، کاغذ می‌سوزد (با هشدار ایمنی) */
    burn: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#fff8e1', 0], ['#ffe0b2', 1]]) });
      S(sv, 'rect', { y: 380, width: 760, height: 148, fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]) });
      S(sv, 'path', { d: 'M200 300 L560 300 L620 420 L140 420 Z', fill: '#fff', stroke: '#cfd8dc', 'stroke-width': 3 });
      for (var i = 0; i < 6; i++) S(sv, 'line', { x1: 210 - i * 10, y1: 318 + i * 18, x2: 550 + i * 10, y2: 318 + i * 18, stroke: '#e3f2fd', 'stroke-width': 3 });
      var gl = F.filt(sv, 'glow', 5);
      S(sv, 'ellipse', { cx: 380, cy: 150, rx: 120, ry: 15, fill: F.grad(sv, [['#e1f5fe', 0, .9], ['#4fc3f7', 1, .7]]), stroke: '#0277bd', 'stroke-width': 5 });
      for (var j = 0; j < 5; j++) S(sv, 'line', { x1: 290 + j * 45, y1: 156, x2: 380, y2: 360, stroke: '#ffb300', 'stroke-width': 2.5, opacity: .7 });
      var char = S(sv, 'ellipse', { cx: 380, cy: 362, fill: F.grad(sv, [['#3e2723', 0], ['#6d4c41', .6], ['#d7a86e', 1, 0]], { radial: 1 }) });
      var ember = S(sv, 'ellipse', { cx: 380, cy: 362, fill: '#ff6f00', filter: gl });
      var smoke = [0, 1, 2, 3].map(function (i) { return S(sv, 'path', { d: 'M' + (370 + i * 7) + ' 350 q-14 -22 0 -42 q14 -20 0 -40 q-14 -20 0 -38', fill: 'none', stroke: '#9e9e9e', 'stroke-width': 5, 'stroke-linecap': 'round' }); });
      var warn = F.pill(sv, 380, 60, '⚠️ فقط با بزرگ‌ترها! هرگز به خورشید نگاه نکن.', { size: 22, bg: '#fff3e0', stroke: '#ef6c00', fill: '#e65100' });
      return function (u) {
        var b = seg(u, .4, 3);
        char.setAttribute('rx', (8 + 46 * b).toFixed(1)); char.setAttribute('ry', (3 + 14 * b).toFixed(1));
        ember.setAttribute('rx', (5 + 8 * b + Math.sin(u * 12) * 1.5).toFixed(1)); ember.setAttribute('ry', (2 + 3 * b).toFixed(1)); ember.setAttribute('opacity', (.6 + .4 * Math.sin(u * 9)).toFixed(2));
        smoke.forEach(function (p, i) { p.setAttribute('transform', 'translate(' + (Math.sin(u * 2 + i) * 8).toFixed(1) + ' ' + (-((u * 26 + i * 12) % 40)).toFixed(1) + ')'); p.setAttribute('opacity', (b * .7 * (1 - ((u * .6 + i / 4) % 1) * .5)).toFixed(2)); });
        F.pop(warn.g, 380, 60, cl((u - 1) / .6));
      };
    },
    /* ۱۲. شمع، ذرّه‌بین و کاغذ: تصویر وارونهٔ شعله کم‌کم واضح می‌شود */
    candle: function (sv) {
      var bid = 'olcbl' + (++uid);
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#1b1f2b', 0], ['#2c3345', 1]]) });
      var halo = S(sv, 'circle', { cx: 100, cy: 236, fill: F.grad(sv, [['#ffe082', 0, .55], ['#ffb300', .5, .15], ['#ffb300', 1, 0]], { radial: 1 }) });
      S(sv, 'rect', { y: 400, width: 760, height: 128, fill: F.grad(sv, [['#795548', 0], ['#4e342e', 1]]) });
      S(sv, 'rect', { x: 78, y: 290, width: 44, height: 112, rx: 8, fill: F.grad(sv, [['#fff59d', 0], ['#fbc02d', 1]], { x2: 1, y2: 0 }) });
      S(sv, 'path', { d: 'M82 296 q4 16 0 26 M112 296 q-3 12 0 20', stroke: '#fff9c4', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
      S(sv, 'line', { x1: 100, y1: 290, x2: 100, y2: 276, stroke: '#222', 'stroke-width': 3 });
      var fl = S(sv, 'g', {}); S(fl, 'path', { d: 'M100 198 Q72 246 84 266 Q100 284 116 266 Q128 246 100 198 Z', fill: '#ffb300' }); S(fl, 'path', { d: 'M100 230 Q90 256 94 266 Q100 274 106 266 Q110 256 100 230 Z', fill: '#fff59d' });
      var lensG = S(sv, 'g', {}); S(lensG, 'ellipse', { cx: 0, cy: 250, rx: 15, ry: 82, fill: F.grad(sv, [['#e1f5fe', 0, .9], ['#4fc3f7', 1, .7]], { x2: 1, y2: 0 }), stroke: '#0288d1', 'stroke-width': 4 }); S(lensG, 'rect', { x: -5, y: 330, width: 10, height: 72, fill: '#5d4037' });
      S(sv, 'rect', { x: 660, y: 120, width: 26, height: 282, fill: '#fafafa' });
      var r1 = S(sv, 'line', { stroke: '#ffcc80', 'stroke-width': 3, 'stroke-dasharray': '10 7' }), r2 = S(sv, 'line', { stroke: '#ffcc80', 'stroke-width': 3, 'stroke-dasharray': '10 7' });
      var f = S(F.defs(sv), 'filter', { id: bid, x: '-80%', y: '-80%', width: '260%', height: '260%' }), fb = S(f, 'feGaussianBlur', { stdDeviation: 8 });
      var img = S(sv, 'g', { filter: 'url(#' + bid + ')' });
      var ig = S(img, 'g', {}); S(ig, 'path', { d: 'M0 0 Q-26 -46 -16 -66 Q0 -84 16 -66 Q26 -46 0 0 Z', fill: '#ffb300' }); S(ig, 'path', { d: 'M0 -32 Q-10 -56 -6 -66 Q0 -74 6 -66 Q10 -56 0 -32 Z', fill: '#fff59d' });
      var rul = S(sv, 'g', {}); S(rul, 'rect', { x: 100, y: 430, width: 573, height: 26, rx: 4, fill: '#ffe082' }); for (var i = 0; i <= 20; i++) S(rul, 'line', { x1: 100 + i * 28.65, y1: 430, x2: 100 + i * 28.65, y2: i % 5 ? 440 : 448, stroke: '#6d4c41', 'stroke-width': 2 });
      F.text(sv, 386, 490, '۱ متر', { size: 24, fill: '#ffe082' });
      var lab = F.pill(sv, 380, 50, '', { size: 25, bg: 'rgba(255,255,255,.95)', fill: '#3e2723' });
      return function (u) {
        var fk = 1 + Math.sin(u * 13) * .05 + Math.sin(u * 7.3) * .03;
        fl.setAttribute('transform', 'translate(100 266) scale(' + (1 + Math.sin(u * 9) * .03).toFixed(3) + ' ' + fk.toFixed(3) + ') translate(-100 -266)');
        halo.setAttribute('r', (110 + Math.sin(u * 6) * 8).toFixed(1));
        var m = seg(u, .2, 2.2), lx = lerp(250, 360, m); lensG.setAttribute('transform', 'translate(' + lx.toFixed(1) + ' 0)');
        setL(r1, 100, 203, 672, 325); setL(r2, 100, 266, 672, 236); r1.setAttribute('opacity', m.toFixed(2)); r2.setAttribute('opacity', m.toFixed(2));
        r1.setAttribute('stroke-dashoffset', (-u * 40).toFixed(0)); r2.setAttribute('stroke-dashoffset', (-u * 40).toFixed(0));
        fb.setAttribute('stdDeviation', ((1 - m) * 9).toFixed(2));
        ig.setAttribute('transform', 'translate(673 325) scale(1.1 ' + (1.1 * fk).toFixed(3) + ')'); img.setAttribute('opacity', (.25 + .75 * m).toFixed(2));
        lab.setText(m > .95 ? '🔃 تصویر شعله روی کاغذ وارونه است!' : '🕯️ ذرّه‌بین را جابه‌جا کن تا تصویر واضح شود');
      };
    },
    /* ۱۳. آب در لیوان می‌ریزیم و پیکانِ پشت لیوان برعکس و پهن‌تر می‌شود */
    arrow: function (sv) {
      var id = 'olgl' + (++uid);
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#eceff1', 0], ['#cfd8dc', 1]]) });
      S(sv, 'rect', { x: 70, y: 120, width: 620, height: 300, rx: 10, fill: '#fff', stroke: '#b0bec5', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 5) });
      function arr(g) { S(g, 'path', { d: 'M300 270 H420', stroke: '#2e7d32', 'stroke-width': 24, 'stroke-linecap': 'round' }); S(g, 'path', { d: 'M412 232 L470 270 L412 308 Z', fill: '#2e7d32' }); }
      arr(S(sv, 'g', {}));
      var fl = S(sv, 'g', { transform: 'translate(160 270)' }); [[0, -30], [30, 0], [0, 30], [-30, 0]].forEach(function (c) { S(fl, 'circle', { cx: c[0], cy: c[1], r: 24, fill: '#fff59d', stroke: '#1e88e5', 'stroke-width': 4 }); }); S(fl, 'circle', { r: 14, fill: '#fff', stroke: '#e53935', 'stroke-width': 4 });
      var fish = S(sv, 'g', { fill: 'none', stroke: '#e53935', 'stroke-width': 4 }); S(fish, 'path', { d: 'M-50 0 Q-10 -36 36 0 Q-10 36 -50 0 Z', fill: '#fff' }); S(fish, 'path', { d: 'M-50 0 L-72 -18 L-72 18 Z' }); S(fish, 'circle', { cx: 16, cy: -5, r: 4, fill: '#e53935' });
      var cp = S(F.defs(sv), 'clipPath', { id: id }); S(cp, 'rect', { x: 262, y: 92, width: 236, height: 356, rx: 18 });
      var inG = S(sv, 'g', { 'clip-path': 'url(#' + id + ')' }); S(inG, 'rect', { x: 260, y: 90, width: 240, height: 360, fill: '#fff' });
      var flip = S(inG, 'g', {}); arr(flip);
      var water = S(inG, 'rect', { x: 260, width: 240, fill: F.grad(sv, [['#90caf9', 0, .35], ['#42a5f5', 1, .35]]) });
      var bub = []; for (var i = 0; i < 12; i++) bub.push(S(inG, 'circle', { r: 3 + i % 3, fill: '#fff', opacity: .7 }));
      S(sv, 'rect', { x: 260, y: 90, width: 240, height: 360, rx: 18, fill: 'none', stroke: '#90caf9', 'stroke-width': 7 });
      S(sv, 'rect', { x: 276, y: 110, width: 14, height: 320, rx: 7, fill: '#fff', opacity: .6 });
      var jug = S(sv, 'g', {}); S(jug, 'path', { d: 'M-40 -30 H30 L40 40 H-50 Z', fill: '#bbdefb', stroke: '#1e88e5', 'stroke-width': 4 }); S(jug, 'path', { d: 'M30 -20 Q60 -10 40 20', fill: 'none', stroke: '#1e88e5', 'stroke-width': 6 });
      var stream = S(sv, 'path', { fill: 'none', stroke: '#64b5f6', 'stroke-width': 12, 'stroke-linecap': 'round' });
      var burst = sparkles(sv, 8, [300, 200, 170, 140]);
      var lab = F.pill(sv, 380, 32, '', { size: 23, fill: '#1b5e20' });
      return function (u) {
        var w = seg(u, .5, 1.8), f = seg(u, 2.4, 1.2), k = lerp(1, -1.5, back(f) > 1 ? 1 + (back(f) - 1) * .3 : back(f));
        k = lerp(1, -1.5, f) + (f > 0 && f < 1 ? Math.sin(f * Math.PI) * -.2 : 0);
        fish.setAttribute('transform', 'translate(600 270) rotate(' + (Math.sin(u * 2) * 4).toFixed(1) + ')');
        var top = 448 - 320 * w; water.setAttribute('y', top.toFixed(0)); water.setAttribute('height', (320 * w + 4).toFixed(0));
        var pour = u > .3 && u < 2.4, ja = pour ? 1 : cl(1 - (u - 2.4) / .4) * (u > .3 ? 1 : cl(u / .3));
        jug.setAttribute('transform', 'translate(445 82) rotate(' + (pour ? -30 : -5) + ')'); jug.setAttribute('opacity', ja.toFixed(2));
        stream.setAttribute('d', pour ? 'M410 96 Q' + (392 + Math.sin(u * 14) * 4).toFixed(1) + ' ' + ((96 + top) / 2).toFixed(0) + ' 390 ' + top.toFixed(0) : '');
        bub.forEach(function (b, i) { var q = (u * .7 + i / 12) % 1; b.setAttribute('cx', (290 + (i * 37) % 180).toFixed(0)); b.setAttribute('cy', (446 - q * (446 - top)).toFixed(1)); b.setAttribute('opacity', (w > .1 ? .7 * (1 - q) : 0).toFixed(2)); });
        flip.setAttribute('transform', 'translate(380 270) scale(' + (Math.abs(k) < .06 ? .06 : k).toFixed(3) + ' 1) translate(-380 -270)');
        twinkleAll(burst, u, f > .9 && u < 5.5 ? 1.2 : 0);
        lab.setText(u < 2.4 ? '💧 بدون جابه‌جا کردن لیوان، آب می‌ریزیم…' : '⬅️ پیکان برعکس و پهن‌تر شد!');
      };
    },
    /* ۱۴. سه کار عدسی: درشت‌نمایی، جمع کردن نور، ساختن تصویر وارونه */
    powers: function (sv) {
      skyRect(sv, '#f3e5f5', '#e8eaf6');
      var sh = F.filt(sv, 'shadow', 5), cards = [], T = [.2, 1.8, 3.4];
      var cols = [['#0288d1', '#e1f5fe', '🔍 درشت نشان می‌دهد'], ['#ef6c00', '#fff3e0', '🎯 نور را جمع می‌کند'], ['#6a1b9a', '#f3e5f5', '🔃 تصویر می‌سازد']];
      cols.forEach(function (c, i) {
        var g = S(sv, 'g', {}), x = 620 - i * 240;
        S(g, 'rect', { x: -108, y: -170, width: 216, height: 340, rx: 26, fill: '#fff', stroke: c[0], 'stroke-width': 5, filter: sh });
        S(g, 'rect', { x: -96, y: -158, width: 192, height: 220, rx: 18, fill: c[1] });
        F.text(g, 0, 120, c[2], { size: 21, fill: c[0] });
        cards.push({ g: g, x: x, inner: S(g, 'g', {}) });
      });
      /* ۱: مورچه زیر ذرّه‌بین */
      var a1 = cards[0].inner, ant = S(a1, 'g', {}); [[-10, 0], [0, 0], [11, 0]].forEach(function (p, i) { S(ant, 'ellipse', { cx: p[0], cy: p[1] - 50, rx: i === 1 ? 5 : 7, ry: 5, fill: '#3e2723' }); }); for (var l = 0; l < 3; l++) S(ant, 'path', { d: 'M' + (-6 + l * 6) + ' -50 l-6 10 M' + (-6 + l * 6) + ' -50 l6 -10', stroke: '#3e2723', 'stroke-width': 2 });
      var lz = S(a1, 'g', {}); S(lz, 'circle', { cy: -50, r: 46, fill: 'rgba(179,229,252,.35)', stroke: '#37474f', 'stroke-width': 7 }); S(lz, 'line', { x1: 32, y1: -18, x2: 66, y2: 16, stroke: '#5d4037', 'stroke-width': 10, 'stroke-linecap': 'round' });
      /* ۲: پرتوها به کانون */
      var a2 = cards[1].inner, rr = []; for (var i = 0; i < 5; i++) rr.push(S(a2, 'path', { fill: 'none', stroke: '#ffb300', 'stroke-width': 3 })); S(a2, 'ellipse', { cy: -80, rx: 70, ry: 9, fill: '#81d4fa', stroke: '#0277bd', 'stroke-width': 3 }); var dot = S(a2, 'circle', { cy: 30, fill: '#fff59d', stroke: '#ff9800', 'stroke-width': 2 });
      /* ۳: شمع و تصویر وارونه */
      var a3 = cards[2].inner; S(a3, 'rect', { x: -78, y: -40, width: 14, height: 40, fill: '#fdd835' }); var f3 = S(a3, 'path', { d: 'M-71 -66 Q-80 -50 -76 -44 Q-71 -38 -66 -44 Q-62 -50 -71 -66 Z', fill: '#ffb300' });
      S(a3, 'ellipse', { cx: -6, cy: -40, rx: 6, ry: 34, fill: '#81d4fa', stroke: '#0277bd', 'stroke-width': 3 }); S(a3, 'rect', { x: 66, y: -92, width: 8, height: 100, fill: '#eceff1' });
      var i3 = S(a3, 'path', { d: 'M0 0 Q-9 -16 -5 -22 Q0 -28 5 -22 Q9 -16 0 0 Z', fill: '#ffb300' });
      return function (u) {
        cards.forEach(function (c, i) { var a = cl((u - T[i]) / .6); c.g.setAttribute('transform', 'translate(' + c.x + ' ' + (270 + (1 - back(a)) * 80 + Math.sin(u * 2 + i) * 4).toFixed(1) + ') scale(' + Math.max(.01, back(a)).toFixed(3) + ')'); c.g.setAttribute('opacity', cl(a * 3).toFixed(2)); });
        var lx = Math.sin(u * 1.4) * 34; lz.setAttribute('transform', 'translate(' + lx.toFixed(1) + ' 0)'); var near = 1 - Math.min(1, Math.abs(lx) / 34);
        ant.setAttribute('transform', 'translate(0 -50) scale(' + (1 + near * 1.3).toFixed(2) + ') translate(0 50)');
        var q = .5 + .5 * Math.sin(u * 1.2);
        rr.forEach(function (p, i) { var x = -56 + i * 28; p.setAttribute('d', 'M' + x + ' -150 L' + x + ' -80 L' + (x * (1 - q) * .6).toFixed(1) + ' 30'); });
        dot.setAttribute('r', (4 + (1 - q) * 22).toFixed(1)); dot.setAttribute('opacity', (.5 + q * .5).toFixed(2));
        var fk = 1 + Math.sin(u * 11) * .07; f3.setAttribute('transform', 'translate(-71 -44) scale(1 ' + fk.toFixed(2) + ') translate(71 44)');
        i3.setAttribute('transform', 'translate(70 -28) scale(1.3 ' + (1.3 * fk).toFixed(2) + ')');
      };
    },
    /* ۱۵. جشن پایان درس: رنگین‌کمان، کاغذ رنگی، جام و بچه‌های شاد */
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff8e1');
      var bowG = S(sv, 'g', {}), arcs = rbArcs(sv, bowG, 380, 430, 330, 18, true);
      var sun = F.sun(sv, 660, 90, 40);
      S(sv, 'rect', { y: 430, width: 760, height: 98, fill: F.grad(sv, [['#aed581', 0], ['#7cb342', 1]]) });
      var cup = S(sv, 'g', {}); S(cup, 'path', { d: 'M-60 -90 H60 Q60 -10 0 10 Q-60 -10 -60 -90 Z', fill: F.grad(sv, [['#fff59d', 0], ['#ffb300', 1]], { x2: 1, y2: 0 }), stroke: '#f57f17', 'stroke-width': 4 }); S(cup, 'path', { d: 'M-60 -76 Q-96 -76 -84 -40 Q-74 -18 -44 -20 M60 -76 Q96 -76 84 -40 Q74 -18 44 -20', fill: 'none', stroke: '#ffb300', 'stroke-width': 9 }); S(cup, 'rect', { x: -12, y: 8, width: 24, height: 34, fill: '#ffb300' }); S(cup, 'rect', { x: -44, y: 40, width: 88, height: 22, rx: 6, fill: '#8d6e63' }); F.star(cup, 0, -50, 22, '#fff');
      var kids = [F.kid(sv, 170, 300, { s: .95, shirt: '#ef5350' }), F.kid(sv, 590, 300, { s: .95, girl: 1, shirt: '#7e57c2', scarf: '#1a237e', ph: .5 })];
      var conf = []; for (var i = 0; i < 70; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: RB[i % 7][1] }));
      var st = sparkles(sv, 12, [60, 60, 640, 300]);
      var lab = F.pill(sv, 380, 60, '🎉 درس رنگین‌کمان تمام شد! 🎉', { size: 30, fill: '#e65100', stroke: '#ffb300' });
      return function (u) {
        sun.set(u); drawArcs(arcs, seg(u, 0, 1.6));
        cup.setAttribute('transform', 'translate(380 ' + (330 - Math.abs(Math.sin(u * 3)) * 18).toFixed(1) + ') rotate(' + (Math.sin(u * 3) * 4).toFixed(1) + ') scale(' + Math.max(.01, back(cl((u - .4) / .7))).toFixed(3) + ')');
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 70) % 1; c.setAttribute('x', ((i * 67) % 760 + Math.sin(u * 2 + i) * 22).toFixed(1)); c.setAttribute('y', (-20 + p * 560).toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + c.getAttribute('x') + ' ' + c.getAttribute('y') + ')'); });
        twinkleAll(st, u, 1.1);
        F.pop(lab.g, 380, 60, cl((u - .2) / .6));
      };
    }
  };

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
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
