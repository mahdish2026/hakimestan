/* مدرسهٔ علوم پنجم — درس ۷: چه خبر؟ (۲) — زبان، بینی و پوست (صفحه‌های ۵۳ تا ۶۲)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 7)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم.
   شخصیت‌ها مثل کتاب: مصطفی و محمّد و بچّه‌های سفرهٔ اردو پسرند؛ در عکس‌های آزمایش کتاب، دختران با مقنعه. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var uid = 0;
  var SKIN = '#f6c79f', SKIND = '#c98d64', NERVE = '#ffca28', NERVED = '#f9a825', BONE = '#f6e7c8', BONED = '#c8a96e';
  var IRIS = ['#6d4c41', '#a1887f', '#9e8a3c', '#43a047', '#42a5f5'];
  var NAVY = '#1a237e';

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
  function asks(root, G, list, cb, m) {
    m = m || 0;
    if (!list.length) { cb(m); return; }
    ask(root, G, list[0], function (ok) { asks(root, G, list.slice(1), cb, m + (ok ? 0 : 1)); });
  }
  function svgEl(parent, w, h, label) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } else s.setAttribute('aria-hidden', 'true');
    s.style.width = '100%'; s.style.height = 'auto'; s.style.display = 'block'; s.style.maxWidth = (w > 600 ? 760 : w) + 'px'; s.style.margin = '0 auto';
    parent.appendChild(s); return s;
  }
  function loop(sv, f) {   /* حلقهٔ پویانمایی بازی‌ها؛ وقتی svg از صفحه برداشته شود، خودش می‌ایستد */
    var t0 = performance.now();
    (function step(now) { if (!sv.isConnected) return; f((now - t0) / 1000); if (!reduced()) requestAnimationFrame(step); })(t0);
  }
  function slider(parent, G, o) {
    var w = G.el('div', 'ol-rng', parent), id = 'olr' + (++uid);
    w.innerHTML = '<label for="' + id + '">' + esc(o.label) + '</label><input type="range" id="' + id + '" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.value + '"><output for="' + id + '"></output>';
    var inp = w.querySelector('input'), out = w.querySelector('output');
    function upd() { var v = +inp.value; out.textContent = o.fmt ? o.fmt(v) : FA(v); inp.setAttribute('aria-valuetext', out.textContent); o.on && o.on(v); }
    inp.addEventListener('input', upd); upd();
    return inp;
  }
  function again(root, G, fn) { var c = G.el('div', 'ol-center', root); var b = G.el('button', 'ol-btn ghost', c, 'از اول'); b.type = 'button'; b.onclick = fn; }
  function btn(root, G, txt, fn, cls) { var c = G.el('div', 'ol-center', root), b = G.el('button', 'ol-btn ' + (cls || ''), c, txt); b.type = 'button'; b.onclick = function () { c.remove(); fn(); }; return b; }
  function btns(root, G, list) {   /* ردیف دکمه‌های انتخابی: [{t, on}] ← {set(i)} */
    var c = G.el('div', 'ol-center', root), bs = list.map(function (x, i) { var b = G.el('button', 'ol-btn ghost', c, x.t); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { set(i); x.on(); }; return b; });
    function set(i) { bs.forEach(function (b, k) { b.classList.toggle('ghost', k !== i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
    return { set: set, el: c, bs: bs };
  }
  function tr(el, x, y, s, r) { el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + (r ? ' rotate(' + (+r).toFixed(1) + ')' : '') + (s != null && s !== 1 ? ' scale(' + (+s).toFixed(3) + ')' : '')); }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(2)); }
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }

  var F = OLOOM.kit.fx, seg = F.seg;
  var COL = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a'];
  function skyRect(sv, top, bot) { return S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); }
  function ground(sv, y, c1, c2) { return S(sv, 'rect', { y: y, width: 760, height: 528 - y, fill: F.grad(sv, [[c1, 0], [c2, 1]]) }); }
  function sparkles(sv, n, box, col) { var a = []; for (var i = 0; i < n; i++) a.push({ el: F.star(sv, 0, 0, 9 + (i % 3) * 4, col || '#fff59d'), x: box[0] + ((i * 137) % 997) / 997 * box[2], y: box[1] + ((i * 71) % 991) / 991 * box[3], ph: i / n }); return a; }
  function twinkleAll(a, t, k) { a.forEach(function (s) { F.twinkle(s.el, s.x, s.y, t, s.ph, k == null ? 1 : k); if (k === 0) s.el.setAttribute('opacity', 0); }); }
  function tag(sv, x, y, s, o) { o = o || {}; var p = F.pill(sv, 0, 0, s, { size: o.size || 20, fill: o.fill || '#1f2a44', stroke: o.stroke || '#fff', bg: o.bg || '#fff' }); return { g: p.g, setText: p.setText, show: function (a, yy, xx) { F.pop(p.g, xx == null ? x : xx, yy == null ? y : yy, cl(a)); } }; }
  function arrow(sv, col, w) { return S(sv, 'path', { stroke: col || '#e65100', 'stroke-width': w || 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
  function setArrow(a, x1, y1, x2, y2) { var ang = Math.atan2(y2 - y1, x2 - x1), h = 14; a.setAttribute('d', 'M' + P(x1, y1) + ' L' + P(x2, y2) + ' M' + P(x2 - Math.cos(ang - .5) * h, y2 - Math.sin(ang - .5) * h) + ' L' + P(x2, y2) + ' L' + P(x2 - Math.cos(ang + .5) * h, y2 - Math.sin(ang + .5) * h)); }
  function card(sv, x, y, w, h, col) { var g = S(sv, 'g', {}); S(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: '#fff', stroke: col || '#90caf9', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) }); tr(g, x, y); return g; }
  function check(sv, ok) { var g = S(sv, 'g', {}); S(g, 'circle', { r: 26, fill: ok ? '#43a047' : '#e53935', stroke: '#fff', 'stroke-width': 4 }); S(g, 'path', { d: ok ? 'M-12 0 L-3 10 L13 -10' : 'M-10 -10 L10 10 M10 -10 L-10 10', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); return g; }
  /* موج صدا: کمان‌هایی که از (x,y) به سمت ang پخش می‌شوند */
  function waves(sv, n, col) { var a = []; for (var i = 0; i < n; i++) a.push(S(sv, 'path', { fill: 'none', stroke: col || '#7e57c2', 'stroke-width': 5, 'stroke-linecap': 'round' })); return a; }
  function setWaves(a, x, y, ang, u, len, spread, k) {
    a.forEach(function (w, i) {
      var p = ((u * (k || .8)) + i / a.length) % 1, r = 14 + p * (len || 200), s = (spread || .5);
      var a1 = ang - s, a2 = ang + s;
      w.setAttribute('d', 'M' + P(x + Math.cos(a1) * r, y + Math.sin(a1) * r) + ' A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + P(x + Math.cos(a2) * r, y + Math.sin(a2) * r));
      op(w, (1 - p) * Math.min(1, p * 5));
    });
  }
  function dots(sv, n, col, r) { var a = []; for (var i = 0; i < n; i++) a.push(S(sv, 'circle', { r: r || 7, fill: col || '#ffeb3b', stroke: '#f57f17', 'stroke-width': 2 })); return a; }
  /* حرکت نقطه‌ها روی مسیر path (پیام عصبی) */
  function runDots(a, path, u, k, on) {
    var L = path.getTotalLength ? path.getTotalLength() : 0;
    a.forEach(function (d, i) { var p = ((u * (k || .6)) + i / a.length) % 1; if (!L) return; var q = path.getPointAtLength(p * L); d.setAttribute('cx', q.x.toFixed(1)); d.setAttribute('cy', q.y.toFixed(1)); op(d, on == null ? 1 : on); });
  }

  function brain(parent, x, y, s, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' });
    var body = S(g, 'path', { d: 'M-62 10 Q-74 -22 -50 -38 Q-44 -64 -14 -60 Q4 -76 26 -60 Q56 -66 62 -36 Q80 -16 66 10 Q70 34 44 40 Q30 56 8 46 Q-14 58 -32 44 Q-62 44 -62 10 Z', fill: o.fill || '#f8bbd0', stroke: o.stroke || '#ad1457', 'stroke-width': 3.2 });
    var fold = { stroke: o.stroke || '#ad1457', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round', opacity: .75 };
    ['M-44 -20 Q-30 -32 -18 -20 Q-8 -10 4 -22', 'M10 -40 Q22 -26 36 -36 Q50 -40 52 -22', 'M-48 12 Q-36 0 -24 14 Q-12 26 2 12', 'M14 6 Q28 -8 44 6 Q54 16 50 28', 'M-20 -48 Q-10 -36 0 -46', 'M-10 30 Q4 22 18 32', 'M0 -60 Q-4 -10 2 44'].forEach(function (d) { S(g, 'path', Object.assign({ d: d }, fold)); });
    if (o.face) { S(g, 'circle', { cx: -16, cy: 0, r: 5, fill: '#4a148c' }); S(g, 'circle', { cx: 16, cy: 0, r: 5, fill: '#4a148c' }); S(g, 'path', { d: 'M-12 16 Q0 26 12 16', stroke: '#4a148c', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }); }
    g.body = body;
    return g;
  }
  function girl(sv, x, y, o) { o = o || {}; o.girl = 1; o.scarf = o.scarf || NAVY; o.shirt = o.shirt || '#283593'; o.pants = o.pants || '#1a237e'; return F.kid(sv, x, y, o); }
  function tipsAnim(sv, list, title, col) {
    skyRect(sv, '#fffde7', '#e8f5e9');
    var n = list.length, cols = n > 4 ? 3 : 2, rows = Math.ceil(n / cols), W = cols === 3 ? 220 : 300, H = 120;
    var cards = list.map(function (it, i) {
      var c = i % cols, r = Math.floor(i / cols), x = 380 + (c - (cols - 1) / 2) * (W + 20), y = 170 + r * (H + 24) - (rows > 2 ? 20 : 0);
      var g = S(sv, 'g', {}); S(g, 'rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 20, fill: '#fff', stroke: it[2] ? '#66bb6a' : '#ef5350', 'stroke-width': 4 });
      F.text(g, 0, -10, it[0], { size: 38 }); F.text(g, 0, 38, it[1], { size: cols === 3 ? 17 : 20, fill: '#263238' });
      var ck = check(g, !!it[2]); tr(ck, W / 2 - 22, -H / 2 + 22, .8);
      return { g: g, x: x, y: y };
    });
    var lab = F.pill(sv, 380, 54, title, { size: 28, fill: col, stroke: col });
    return function (u) {
      F.pop(lab.g, 380, 54, cl(u / .6));
      cards.forEach(function (c, i) { F.pop(c.g, c.x, c.y + Math.sin(u * 2 + i) * 3, seg(u, .6 + i * .7, .5)); });
    };
  }

  function sim(root, G, w, h, label, maxw) { var hs = G.el('div', 'ol-sim', root); if (maxw) hs.style.maxWidth = maxw + 'px'; return svgEl(hs, w, h, label); }
  function msgBox(root, G) { var m = G.el('div', 'ol-msg', root); m.setAttribute('aria-live', 'polite'); return m; }
  function say(m, ok, t) { m.className = 'ol-msg ' + (ok ? 'ok' : 'no'); m.textContent = t; }
  /* پیدا کردن بخش‌ها روی شکل: parts = {key:[x,y,r]}, Q = [{k, q, ok}] */
  function hunt(root, G, sv, parts, Q, M, cb) {
    var qd = G.el('div', 'ol-h', root); qd.style.fontSize = '19px'; qd.style.textAlign = 'center';
    var msg = msgBox(root, G), i = 0, tries = 0, marks = S(sv, 'g', {});
    Object.keys(parts).forEach(function (k) {
      var p = parts[k], c = S(sv, 'circle', { cx: p[0], cy: p[1], r: p[2] || 26, fill: 'rgba(255,255,255,.01)', stroke: 'rgba(30,60,120,.35)', 'stroke-width': 2, 'stroke-dasharray': '5 5', role: 'button', tabindex: 0, 'aria-label': 'یک بخش از شکل' });
      c.style.cursor = 'pointer';
      var hit = function () {
        if (i >= Q.length) return;
        var ok = k === Q[i].k;
        G.answer({ id: Q[i].k, q: Q[i].q, ans: k, correct: Q[i].k, ok: ok, attempts: tries + 1 });
        if (!ok) { tries++; M.n++; say(msg, false, 'این‌جا نیست؛ دوباره نگاه کن.'); c.setAttribute('stroke', '#e53935'); setTimeout(function () { c.setAttribute('stroke', 'rgba(30,60,120,.35)'); }, 600); return; }
        c.setAttribute('stroke', '#43a047'); c.setAttribute('stroke-dasharray', ''); c.setAttribute('stroke-width', 4);
        var t = F.pill(marks, p[0] + (p[3] || 0), p[1] - (p[2] || 26) - 18 + (p[4] || 0), Q[i].name, { size: 17, fill: '#1b5e20', stroke: '#a5d6a7' }); void t;
        say(msg, true, 'آفرین! ' + Q[i].ok); i++; tries = 0; show();
      };
      c.addEventListener('click', hit); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
    });
    function show() { if (i < Q.length) { qd.textContent = '🔎 ' + FA(i + 1) + ' از ' + FA(Q.length) + ': ' + Q[i].q; return; } qd.textContent = '🎉 همه را پیدا کردی!'; cb(); }
    show();
  }


  /* ───────── سر از پهلو (برش): رو به راست؛ مغز، حفرهٔ بینی با گیرنده‌های بو، دهان، زبان، عصب چشایی ───────── */
  function headX(parent, o) {
    o = o || {}; var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M-4 120 L-6 200 L96 200 L92 120 Z', fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
    S(g, 'path', { d: 'M-70 200 Q-60 170 -10 176 L110 176 Q150 180 156 200 Z', fill: o.shirt || '#283593' });
    S(g, 'path', { d: 'M-104 -40 Q-112 -150 8 -160 Q112 -164 124 -70 Q126 -40 134 -12 Q158 22 152 34 Q146 42 134 42 Q138 52 134 60 Q128 64 132 70 L132 92 Q126 120 98 128 Q62 136 30 128 Q-30 130 -62 100 Q-104 70 -104 -40 Z', fill: SKIN, stroke: SKIND, 'stroke-width': 4 });
    S(g, 'path', { d: 'M-108 -30 Q-120 -160 10 -168 Q120 -170 126 -84 Q96 -120 50 -118 Q0 -120 -40 -92 Q-70 -60 -80 10 Q-108 0 -108 -30 Z', fill: o.hair || '#3e2723' });
    var ear = S(g, 'path', { d: 'M-36 -30 Q-70 -32 -70 4 Q-70 34 -48 46 Q-34 52 -28 38 Q-24 26 -32 16 Q-18 0 -22 -16 Q-26 -30 -36 -30 Z', fill: '#f2b98f', stroke: SKIND, 'stroke-width': 3 });
    var br = brain(g, 8, -72, 1.02);
    var cav = S(g, 'path', { d: 'M134 30 Q118 8 100 -8 Q80 -20 56 -16 Q52 -8 64 -4 Q98 6 124 34 Z', fill: '#f8d7d0', stroke: '#e6a59a', 'stroke-width': 1.5, opacity: .75 });
    var rec = S(g, 'path', { d: 'M54 -18 Q76 -26 100 -10', fill: 'none', stroke: '#fbc02d', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var recL = S(g, 'g', {}); for (var i = 0; i < 6; i++) S(recL, 'line', { x1: 58 + i * 7, y1: -22 - (i % 2) * 2, x2: 58 + i * 7, y2: -32, stroke: '#e53935', 'stroke-width': 2.2 });
    var smellN = S(g, 'path', { d: 'M72 -28 Q66 -34 58 -38', fill: 'none', stroke: NERVE, 'stroke-width': 6, 'stroke-linecap': 'round' });
    var mouth = S(g, 'path', { d: 'M128 64 Q96 56 60 66 Q50 84 70 94 Q104 98 126 88 Z', fill: '#8d2a1f', opacity: .85 });
    var teethT = S(g, 'path', { d: 'M86 62 L124 64 L122 70 L88 68 Z', fill: '#fff' }), teethB = S(g, 'path', { d: 'M90 92 L124 88 L122 84 L92 88 Z', fill: '#fff' });
    var tongue = S(g, 'path', { d: 'M124 77 Q96 66 64 75 Q56 87 72 91 Q104 93 124 85 Z', fill: '#f48fb1', stroke: '#c2185b', 'stroke-width': 2.5 });
    var bumps = S(g, 'g', {}); for (var j = 0; j < 8; j++) S(bumps, 'circle', { cx: 72 + j * 6.5, cy: 76 - Math.sin(j / 7 * Math.PI) * 3, r: 2, fill: '#ad1457' });
    var tasteN = S(g, 'path', { d: 'M68 84 Q38 86 28 60 Q18 20 12 -28', fill: 'none', stroke: NERVE, 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(g, 'ellipse', { cx: 98, cy: -50, rx: 6, ry: 8, fill: '#2b1a10' }); S(g, 'path', { d: 'M86 -66 Q98 -72 110 -64', fill: 'none', stroke: '#3e2723', 'stroke-width': 4, 'stroke-linecap': 'round' });
    var api = { g: g, br: br, ear: ear, cav: cav, rec: rec, recL: recL, smellN: smellN, mouth: mouth, tongue: tongue, bumps: bumps, tasteN: tasteN, teeth: [teethT, teethB],
      nostril: [136, 32], recPt: [76, -20], tonguePt: [96, 80], brainPt: [8, -72],
      place: function (x, y, s) { api.X = x; api.Y = y; api.s = s; tr(g, x, y, s); } };
    api.place(o.x || 0, o.y || 0, o.s || 1);
    return api;
  }
  /* ───────── زبان از بالا با برجستگی‌ها: glow(k) ───────── */
  function tongueTop(parent) {
    var g = S(parent, 'g', {}), sv = parent.ownerSVGElement || parent;
    S(g, 'path', { d: 'M-150 -110 Q-160 60 -90 120 Q0 180 90 120 Q160 60 150 -110 Z', fill: '#f8bbd0', stroke: '#e57373', 'stroke-width': 4, opacity: .55 });
    S(g, 'path', { d: 'M-130 -110 Q-140 50 -80 104 Q0 160 80 104 Q140 50 130 -110 Z', fill: F.grad(sv, [['#f48fb1', 0], ['#ec407a', 1]]), stroke: '#ad1457', 'stroke-width': 4 });
    S(g, 'path', { d: 'M0 -100 Q-4 20 0 120', stroke: '#ad1457', 'stroke-width': 3, fill: 'none', opacity: .5 });
    var bs = [];
    for (var y = -94; y <= 110; y += 19) for (var x = -126; x <= 126; x += 19) {
      var ex = 130 - Math.max(0, (y - 20)) * .55; if (Math.abs(x) > ex - 8) continue;
      bs.push(S(g, 'circle', { cx: x + (Math.round((y + 94) / 19) % 2 ? 9 : 0), cy: y, r: 4.5, fill: '#fce4ec', stroke: '#c2185b', 'stroke-width': 1.2 }));
    }
    return { g: g, bs: bs, place: function (x, y, s) { tr(g, x, y, s); },
      glow: function (k, u) { bs.forEach(function (b, i) { var w = k * (.6 + .4 * Math.sin(u * 5 + i * .7)); b.setAttribute('fill', w > .25 ? 'rgb(255,' + Math.round(240 - w * 60) + ',' + Math.round(130 - w * 60) + ')' : '#fce4ec'); }); } };
  }
  /* ───────── مزه‌سنج / شدّت‌سنج عمودی ───────── */
  function meter(sv, x, y, label, col) {
    var g = S(sv, 'g', {}); S(g, 'rect', { x: x - 14, y: y, width: 28, height: 150, rx: 12, fill: '#eceff1', stroke: '#607d8b', 'stroke-width': 3 });
    var bar = S(g, 'rect', { x: x - 9, width: 18, rx: 8, fill: col || '#ec407a' });
    F.text(g, x, y + 182, label, { size: 18, fill: '#37474f' });
    return { g: g, set: function (k) { k = cl(k); bar.setAttribute('y', (y + 145 - 140 * k).toFixed(1)); bar.setAttribute('height', (140 * k).toFixed(1)); } };
  }
  /* ───────── دست (پشت دست با ناخن یا کف دست با خط‌ها) ───────── */
  function handShape(parent, o) {
    o = o || {};
    var g = S(parent, 'g', {}), out = S(g, 'g', {}), fil = S(g, 'g', {});
    var parts = [['rect', { x: -62, y: -10, width: 124, height: 130, rx: 44 }], ['rect', { x: -60, y: -120, width: 26, height: 124, rx: 13 }], ['rect', { x: -30, y: -150, width: 27, height: 154, rx: 13.5 }],
      ['rect', { x: 2, y: -142, width: 27, height: 146, rx: 13.5 }], ['rect', { x: 34, y: -112, width: 25, height: 116, rx: 12.5 }], ['rect', { x: -86, y: -16, width: 30, height: 104, rx: 15, transform: 'rotate(-30 -71 80)' }], ['rect', { x: -40, y: 100, width: 80, height: 70, rx: 10 }]];
    parts.forEach(function (p) { S(out, p[0], Object.assign({ fill: 'none', stroke: SKIND, 'stroke-width': 9 }, p[1])); S(fil, p[0], Object.assign({ fill: o.fill || '#f6c79f' }, p[1])); });
    if (o.palm) { ['M-50 30 Q0 10 52 24', 'M-54 56 Q-10 44 40 60', 'M-40 92 Q-30 40 -6 -6'].forEach(function (d) { S(g, 'path', { d: d, fill: 'none', stroke: '#c98d64', 'stroke-width': 3, 'stroke-linecap': 'round' }); }); }
    else { [[-47, -112], [-17, -142], [15, -134], [46, -104]].forEach(function (p) { S(g, 'rect', { x: p[0] - 8, y: p[1], width: 16, height: 18, rx: 7, fill: '#fde3d0', stroke: '#c98d64', 'stroke-width': 2 }); }); ['M-30 20 Q-20 60 -24 100', 'M10 16 Q14 60 8 100'].forEach(function (d) { S(g, 'path', { d: d, fill: 'none', stroke: '#90caf9', 'stroke-width': 3, opacity: .7 }); }); }
    return { g: g, tip: [-16, -140], palm: [0, 50], back: [0, 50], place: function (x, y, s, r) { tr(g, x, y, s, r); } };
  }
  /* ───────── برش پوست: لایه‌ها، مو، غدّهٔ چربی، غدّهٔ عرق، گیرنده‌ها و رگ‌ها (مختصات محلی 0..W × 0..300) ───────── */
  function skinBlock(parent, o) {
    o = o || {}; var W = o.w || 520, H = 300, g = S(parent, 'g', {});
    S(g, 'rect', { x: 0, y: 236, width: W, height: 64, fill: '#fff3c4', stroke: '#e0c060', 'stroke-width': 2 });
    for (var f = 0; f < 14; f++) S(g, 'circle', { cx: 20 + f * (W - 40) / 13, cy: 266 + (f % 2) * 10, r: 16, fill: '#ffe082', stroke: '#e0b040', 'stroke-width': 1.5 });
    S(g, 'rect', { x: 0, y: 60, width: W, height: 176, fill: '#f8c8c0', stroke: '#e0a090', 'stroke-width': 2 });
    S(g, 'rect', { x: 0, y: 18, width: W, height: 42, fill: '#f6d5b8', stroke: '#d9a982', 'stroke-width': 2 });
    var dead = S(g, 'rect', { x: 0, y: 0, width: W, height: 18, fill: '#efe2cf', stroke: '#c9b18e', 'stroke-width': 2 });
    for (var d = 0; d < W; d += 26) S(g, 'path', { d: 'M' + d + ' 9 q6 -6 13 0 t13 0', fill: 'none', stroke: '#c9b18e', 'stroke-width': 1.6 });
    var art = S(g, 'path', { d: 'M0 206 Q' + W * .25 + ' 186 ' + W * .5 + ' 206 T' + W + ' 200', fill: 'none', stroke: '#e53935', 'stroke-width': 7, 'stroke-linecap': 'round' });
    var vein = S(g, 'path', { d: 'M0 220 Q' + W * .25 + ' 236 ' + W * .5 + ' 218 T' + W + ' 222', fill: 'none', stroke: '#1e88e5', 'stroke-width': 7, 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M' + W * .62 + ' 204 Q' + W * .6 + ' 120 ' + W * .66 + ' 90 Q' + W * .7 + ' 120 ' + W * .7 + ' 210', fill: 'none', stroke: '#e53935', 'stroke-width': 4 });
    var hx = W * .3;
    S(g, 'path', { d: 'M' + (hx - 12) + ' 20 L' + (hx - 14) + ' 176 Q' + hx + ' 192 ' + (hx + 14) + ' 176 L' + (hx + 12) + ' 20 Z', fill: '#f3b3a6', stroke: '#c48272', 'stroke-width': 2 });
    var hair = S(g, 'path', { d: 'M' + hx + ' 178 L' + hx + ' 10 Q' + (hx + 6) + ' -50 ' + (hx + 34) + ' -86', fill: 'none', stroke: '#4e342e', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var oil = S(g, 'g', {}); [[22, 92], [34, 100], [26, 108], [38, 88]].forEach(function (p) { S(oil, 'circle', { cx: hx + p[0], cy: p[1], r: 10, fill: '#ffd54f', stroke: '#f9a825', 'stroke-width': 2 }); });
    var sx = W * .82;
    var duct = S(g, 'path', { d: 'M' + sx + ' 0 Q' + (sx - 10) + ' 40 ' + (sx + 6) + ' 80 Q' + (sx + 16) + ' 120 ' + sx + ' 170', fill: 'none', stroke: '#4fc3f7', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var coil = S(g, 'path', { d: 'M' + sx + ' 170 q-22 4 -16 18 q10 14 26 4 q14 -12 -4 -20 q-24 -6 -26 12 q2 20 26 16', fill: 'none', stroke: '#0288d1', 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(g, 'ellipse', { cx: sx, cy: 1, rx: 5, ry: 3, fill: '#5d4037' });
    var nerve = S(g, 'path', { d: 'M' + (W * .04) + ' 232 Q' + W * .2 + ' 160 ' + W * .16 + ' 70 M' + W * .2 + ' 180 Q' + W * .4 + ' 170 ' + W * .48 + ' 110 M' + W * .45 + ' 200 Q' + W * .55 + ' 230 ' + W * .56 + ' 150', fill: 'none', stroke: NERVE, 'stroke-width': 4 });
    var recs = [[W * .16, 66], [W * .48, 104], [W * .56, 146]].map(function (p) { var r = S(g, 'g', {}); S(r, 'ellipse', { cx: p[0], cy: p[1], rx: 9, ry: 13, fill: '#b39ddb', stroke: '#5e35b1', 'stroke-width': 2 }); S(r, 'ellipse', { cx: p[0], cy: p[1], rx: 4, ry: 7, fill: 'none', stroke: '#5e35b1', 'stroke-width': 1.5 }); return { g: r, x: p[0], y: p[1] }; });
    return { g: g, W: W, H: H, dead: dead, art: art, vein: vein, hair: hair, oil: oil, duct: duct, coil: coil, nerve: nerve, recs: recs,
      pts: { dead: [W * .5, 9], oil: [hx + 30, 98], sweat: [sx + 2, 182], rec: [W * .48, 104], blood: [W * .12, 206], hair: [hx + 16, -50] },
      ductTop: [sx, 0], oilTop: [hx + 10, 0], hx: hx, sx: sx, place: function (x, y, s) { g.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + s + ')'); } };
  }
  function boy(sv, x, y, o) { o = o || {}; o.shirt = o.shirt || '#283593'; o.pants = o.pants || '#1a237e'; return F.kid(sv, x, y, o); }
  /* حباب گفت‌وگو: set(متن) */
  function bubble(sv, x, y, w) {
    var g = S(sv, 'g', {}); w = w || 170;
    S(g, 'path', { d: 'M' + (-w / 2) + ' -30 H' + (w / 2) + ' V22 H18 L-2 46 L-4 22 H' + (-w / 2) + ' Z', fill: '#fff', stroke: '#455a64', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    var t = F.text(g, 0, 4, '', { size: 21, fill: '#263238' });
    tr(g, x, y);
    return { g: g, set: function (s) { t.textContent = s; } };
  }
  /* ظرف دردار با خوردنی رنده‌شده */
  var FOOD = [['سیب', '#ffcdd2', '#e53935'], ['خیار', '#c8e6c9', '#43a047'], ['سیب‌زمینی', '#fff3c4', '#c9a227'], ['هویج', '#ffe0b2', '#ef6c00']];
  function jar(sv, i, x, y, s) {
    var g = S(sv, 'g', {}), c = FOOD[i];
    S(g, 'rect', { x: -40, y: -36, width: 80, height: 72, rx: 12, fill: 'rgba(227,242,253,.75)', stroke: '#90a4ae', 'stroke-width': 3 });
    for (var k = 0; k < 9; k++) S(g, 'path', { d: 'M' + (-28 + (k % 3) * 20) + ' ' + (4 + Math.floor(k / 3) * 9) + ' q6 -5 12 0', stroke: c[2], 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
    var lid = S(g, 'rect', { x: -44, y: -46, width: 88, height: 14, rx: 6, fill: '#78909c' });
    F.text(g, 0, -8, FA(i + 1), { size: 22, fill: '#37474f' });
    tr(g, x, y, s || 1);
    return { g: g, lid: lid };
  }
  /* ذرّه‌های بودار: n نقطه که از (x1,y1) به (x2,y2) می‌روند */
  function scent(sv, n, col) { var a = []; for (var i = 0; i < n; i++) a.push(S(sv, 'circle', { r: 4 + (i % 3), fill: col || '#ab47bc', opacity: 0 })); return a; }
  function flowScent(a, x1, y1, x2, y2, u, k, on, wob) {
    a.forEach(function (d, i) { var p = ((u * (k || .35)) + i / a.length) % 1, w = (wob == null ? 18 : wob) * Math.sin(p * 9 + i);
      d.setAttribute('cx', lerp(x1, x2, p).toFixed(1)); d.setAttribute('cy', (lerp(y1, y2, p) + w * (1 - p)).toFixed(1)); op(d, (on == null ? 1 : on) * Math.min(1, p * 6) * (p > .92 ? (1 - p) * 12 : 1)); });
  }
  function flower(sv, x, y, s) {
    var g = S(sv, 'g', {}); S(g, 'path', { d: 'M0 0 Q-6 60 0 120', stroke: '#2e7d32', 'stroke-width': 6, fill: 'none' }); S(g, 'path', { d: 'M0 70 Q24 54 36 64 Q22 80 0 76', fill: '#43a047' });
    for (var i = 0; i < 6; i++) S(g, 'ellipse', { cx: Math.cos(i / 6 * 6.28) * 16, cy: Math.sin(i / 6 * 6.28) * 16, rx: 13, ry: 9, fill: '#e53935', transform: 'rotate(' + (i * 60) + ' ' + (Math.cos(i / 6 * 6.28) * 16).toFixed(1) + ' ' + (Math.sin(i / 6 * 6.28) * 16).toFixed(1) + ')' });
    S(g, 'circle', { r: 10, fill: '#ffca28' }); tr(g, x, y, s || 1); return g;
  }
  function breadG(sv) { var g = S(sv, 'g', {}); S(g, 'rect', { x: -60, y: -26, width: 120, height: 52, rx: 16, fill: '#f6c27a', stroke: '#c77d2a', 'stroke-width': 3 }); for (var i = 0; i < 6; i++) S(g, 'circle', { cx: -42 + i * 17, cy: (i % 2) * 12 - 6, r: 3, fill: '#c77d2a' }); return g; }

  /* پس‌زمینهٔ متحرک این درس: زبان، بینی، دست، گل و ذرّه‌های بو */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#f8bbd0', '#ce93d8', '#a5d6a7', '#fff59d', '#ffcc80'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [], kinds = ['tongue', 'flower', 'hand', 'dots', 'tongue', 'flower'];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .15 }), k = kinds[i % kinds.length];
      if (k === 'tongue') { S(g, 'path', { d: 'M-22 -20 Q-26 14 -12 24 Q0 32 12 24 Q26 14 22 -20 Z', fill: '#f48fb1', stroke: '#ad1457', 'stroke-width': 3 }); S(g, 'path', { d: 'M0 -18 V20', stroke: '#ad1457', 'stroke-width': 2 }); }
      else if (k === 'flower') { for (var p = 0; p < 5; p++) S(g, 'circle', { cx: Math.cos(p * 1.256) * 12, cy: Math.sin(p * 1.256) * 12, r: 9, fill: '#ef5350' }); S(g, 'circle', { r: 7, fill: '#ffca28' }); }
      else if (k === 'hand') S(g, 'path', { d: 'M-18 24 V-6 M-18 -6 V-26 M-6 24 V-32 M6 24 V-30 M18 24 V-22', stroke: '#c98d64', 'stroke-width': 9, 'stroke-linecap': 'round' });
      else for (var q = 0; q < 6; q++) S(g, 'circle', { cx: (q % 3) * 14 - 14, cy: Math.floor(q / 3) * 14 - 7, r: 4, fill: '#ab47bc' });
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4 });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#ffe082');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, Math.sin(t * .4 + i) * 20); });
      twinkleAll(st, t, .8);
    };
  }

  function wp(h, x, y) { return [h.X + x * h.s, h.Y + y * h.s]; }
  function glowBrain(br, u, on) { var g = .5 + .5 * Math.sin(u * 4); br.body.setAttribute('fill', on ? 'rgb(248,' + Math.round(187 - g * 50) + ',' + Math.round(208 - g * 40) + ')' : '#f8bbd0'); }
  function senseIcon(sv, k) {
    var g = S(sv, 'g', {});
    S(g, 'circle', { r: 50, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 4 });
    if (k === 'eye') { S(g, 'path', { d: 'M-34 0 Q0 -30 34 0 Q0 30 -34 0 Z', fill: '#fff', stroke: '#37474f', 'stroke-width': 3 }); S(g, 'circle', { r: 13, fill: '#6d4c41' }); S(g, 'circle', { r: 6, fill: '#111' }); }
    else if (k === 'ear') { S(g, 'path', { d: 'M-10 -32 Q22 -36 24 -6 Q24 14 6 22 Q0 26 0 34 Q-4 40 -12 34 Q-18 26 -10 16 Q2 8 4 -6 Q4 -18 -10 -16', fill: '#f6c79f', stroke: SKIND, 'stroke-width': 4 }); }
    else if (k === 'tongue') { S(g, 'path', { d: 'M-30 -14 Q34 -14 30 -14 Q32 22 0 32 Q-32 22 -30 -14 Z', fill: '#f48fb1', stroke: '#ad1457', 'stroke-width': 3 }); S(g, 'path', { d: 'M0 -12 V22', stroke: '#ad1457', 'stroke-width': 2.5 }); S(g, 'path', { d: 'M-38 -16 Q0 -30 38 -16', stroke: '#c62828', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }); }
    else if (k === 'nose') { S(g, 'path', { d: 'M-4 -34 Q-8 0 -24 14 Q-26 26 -12 26 Q-6 32 0 28 Q6 32 12 26 Q26 26 24 14 Q8 0 4 -34', fill: '#f6c79f', stroke: SKIND, 'stroke-width': 4 }); S(g, 'ellipse', { cx: -9, cy: 20, rx: 4, ry: 3, fill: '#8d6e63' }); S(g, 'ellipse', { cx: 9, cy: 20, rx: 4, ry: 3, fill: '#8d6e63' }); }
    else { var h = handShape(g, { palm: 1 }); h.place(0, 6, .24); }
    return g;
  }
  function kitchen(sv) {
    skyRect(sv, '#fff8e1', '#ffecb3');
    S(sv, 'rect', { x: 0, y: 330, width: 760, height: 198, fill: '#bcaaa4' });
    for (var i = 0; i < 8; i++) S(sv, 'rect', { x: i * 95, y: 0, width: 95, height: 330, fill: 'none', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 2 });
    var win = S(sv, 'g', {}); S(win, 'rect', { x: 560, y: 60, width: 150, height: 140, fill: '#b3e5fc', stroke: '#8d6e63', 'stroke-width': 8 });
    var sash = S(win, 'rect', { x: 564, y: 64, width: 71, height: 132, fill: '#e1f5fe', stroke: '#8d6e63', 'stroke-width': 5 }); S(win, 'rect', { x: 635, y: 64, width: 71, height: 132, fill: '#e1f5fe', stroke: '#8d6e63', 'stroke-width': 5 });
    S(sv, 'rect', { x: 140, y: 250, width: 300, height: 110, rx: 8, fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 4 });
    S(sv, 'rect', { x: 150, y: 236, width: 280, height: 18, rx: 6, fill: '#37474f' });
    [210, 370].forEach(function (x) { S(sv, 'ellipse', { cx: x, cy: 236, rx: 46, ry: 8, fill: '#212121' }); });
    [190, 290, 390].forEach(function (x) { S(sv, 'circle', { cx: x, cy: 300, r: 13, fill: '#455a64', stroke: '#263238', 'stroke-width': 3 }); });
    return { win: win, sash: sash };
  }
  function flame(sv, x, y) { var g = S(sv, 'g', {}); var a = S(g, 'path', { fill: '#ff7043' }), b = S(g, 'path', { fill: '#ffd54f' }); tr(g, x, y); return { g: g, set: function (k, u) { var h = 26 * k * (1 + .15 * Math.sin(u * 20)); a.setAttribute('d', 'M-30 0 Q-34 ' + (-h * .6) + ' -14 ' + (-h) + ' Q-6 ' + (-h * .5) + ' 0 ' + (-h * 1.2) + ' Q8 ' + (-h * .5) + ' 14 ' + (-h) + ' Q34 ' + (-h * .6) + ' 30 0 Z'); b.setAttribute('d', 'M-16 0 Q-14 ' + (-h * .5) + ' 0 ' + (-h * .8) + ' Q14 ' + (-h * .5) + ' 16 0 Z'); op(g, k > .05 ? 1 : 0); } }; }

  var ANIMS = {
    /* ۱. پنج خبررسان بدن: چشم و گوش (درس ۶) و زبان، بینی، پوست (این درس) */
    senses: function (sv) {
      skyRect(sv, '#e8f5e9', '#ede7f6');
      var br = brain(sv, 380, 268, 1.2, { face: 1 });
      var P5 = [['eye', 120, 150, 'چشم'], ['ear', 640, 150, 'گوش'], ['tongue', 110, 360, 'زبان'], ['nose', 650, 360, 'بینی'], ['hand', 380, 110, 'پوست']];
      var items = P5.map(function (p, i) {
        var path = S(sv, 'path', { d: 'M' + p[1] + ' ' + p[2] + ' Q' + ((p[1] + 380) / 2) + ' ' + (p[2] < 250 ? p[2] + 40 : p[2] - 40) + ' 380 268', fill: 'none', stroke: NERVE, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: .8 });
        var ic = senseIcon(sv, p[0]), lb = tag(sv, p[1], p[2] + 72, p[3], { size: 21, fill: i < 2 ? '#546e7a' : '#1b5e20', stroke: i < 2 ? '#cfd8dc' : '#a5d6a7' });
        return { p: p, path: path, ic: ic, lb: lb, d: dots(sv, 3, i < 2 ? '#e1bee7' : '#ffeb3b') };
      });
      var tN = tag(sv, 380, 432, '🧠 همه خبرها از راه عصب به مغز می‌رسند', { size: 22, fill: '#ad1457', stroke: '#f48fb1' });
      var lab = F.pill(sv, 380, 38, 'پنج خبررسان بدن', { size: 28, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        F.pop(lab.g, 380, 38, cl(u / .6));
        items.forEach(function (it, i) {
          var a = seg(u, .4 + i * .5, .5); F.pop(it.ic, it.p[1], it.p[2], a, i < 2 ? .8 : 1 + .05 * Math.sin(u * 3 + i)); op(it.path, a * (i < 2 ? .4 : .9)); it.lb.show(a);
          runDots(it.d, it.path, u + i * .2, .5, a * (i < 2 ? .5 : 1));
        });
        glowBrain(br, u, u > 2.6); tN.show(seg(u, 3.2, .5));
      };
    },
    /* ۲. بوی نان تازه در سفرهٔ اردو */
    breadSmell: function (sv) {
      skyRect(sv, '#b3e5fc', '#e8f5e9'); F.sun(sv, 680, 70, 28); F.cloud(sv, 170, 80, .5);
      ground(sv, 300, '#aed581', '#7cb342');
      [80, 200, 640].forEach(function (x, i) { S(sv, 'path', { d: 'M' + x + ' 300 L' + (x - 40) + ' 210 L' + x + ' 140 L' + (x + 40) + ' 210 Z', fill: i % 2 ? '#43a047' : '#2e7d32' }); S(sv, 'rect', { x: x - 6, y: 290, width: 12, height: 30, fill: '#6d4c41' }); });
      S(sv, 'path', { d: 'M170 360 L590 360 L640 450 L120 450 Z', fill: '#fff3e0', stroke: '#ef9a9a', 'stroke-width': 5 });
      for (var i = 0; i < 7; i++) S(sv, 'line', { x1: 190 + i * 64, y1: 360, x2: 160 + i * 74, y2: 450, stroke: '#ffcdd2', 'stroke-width': 3 });
      var trays = [[290, 395], [470, 395]].map(function (p) { S(sv, 'ellipse', { cx: p[0], cy: p[1] + 10, rx: 80, ry: 22, fill: '#a1887f' }); var b = breadG(sv); tr(b, p[0], p[1] - 4, 1); return p; });
      var k1 = boy(sv, 120, 280, { s: .9, shirt: '#1e88e5' }), k2 = boy(sv, 640, 280, { s: .9, shirt: '#43a047', flip: 1, ph: .4 });
      var sc1 = scent(sv, 10, '#ffb74d'), sc2 = scent(sv, 10, '#ffb74d');
      var t1 = tag(sv, 380, 300, '😋 چه بوی خوبی!', { size: 22, fill: '#e65100', stroke: '#ffcc80' });
      return function (u) {
        var on = seg(u, .4, .6);
        flowScent(sc1, trays[0][0], trays[0][1] - 20, 130, 262, u, .3, on, 30); flowScent(sc2, trays[1][0], trays[1][1] - 20, 630, 262, u + .5, .3, on, 30);
        k1.set(u, { look: -6, talk: u > 2.2 && u < 3.6, arm: u > 2 ? 40 : 8, jump: u > 2.4 ? .3 : 0 }); k2.set(u, { look: -6, arm: u > 2.6 ? 40 : 8 });
        t1.show(seg(u, 2.2, .5));
      };
    },
    /* ۳. تکّهٔ نان روی زبان، بدون جویدن: مزهٔ کم */
    breadTongue: function (sv) {
      skyRect(sv, '#fff8e1', '#fce4ec');
      var h = headX(sv, { x: 300, y: 270, s: 1.35 });
      var bread = S(sv, 'g', {}); S(bread, 'rect', { x: -14, y: -8, width: 28, height: 16, rx: 6, fill: '#f6c27a', stroke: '#c77d2a', 'stroke-width': 2 });
      var m = meter(sv, 640, 150, 'مزه', '#ec407a');
      var t1 = tag(sv, 600, 90, 'بدون جویدن', { size: 22, fill: '#6d4c41', stroke: '#ffcc80' }), t2 = tag(sv, 300, 432, 'نان روی زبان: مزهٔ کمی حس می‌شود', { size: 22, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        var a = seg(u, .3, 1.2), pt = wp(h, 96, 70);
        tr(bread, lerp(560, pt[0], a), lerp(330, pt[1], a), lerp(2.4, 1.35, a));
        m.set(seg(u, 1.6, 1.5) * .18 + .02 * Math.sin(u * 3)); t1.show(seg(u, .2, .5)); t2.show(seg(u, 2, .5));
      };
    },
    /* ۴. جویدن: آرواره بالا و پایین می‌رود، بزاق با غذا مخلوط می‌شود */
    chew: function (sv) {
      skyRect(sv, '#fff8e1', '#fce4ec');
      var h = headX(sv, { x: 290, y: 270, s: 1.35 });
      var crumbs = []; for (var i = 0; i < 10; i++) crumbs.push(S(sv, 'rect', { width: 8, height: 6, rx: 2, fill: '#f6c27a', stroke: '#c77d2a', 'stroke-width': 1 }));
      var sal = []; for (var j = 0; j < 8; j++) sal.push(S(sv, 'circle', { r: 4, fill: '#4fc3f7', opacity: 0 }));
      var m = meter(sv, 640, 150, 'مزه', '#ec407a');
      var t1 = tag(sv, 300, 432, '💧 بزاق (آب دهان) با غذا مخلوط می‌شود', { size: 21, fill: '#0277bd', stroke: '#81d4fa' }), t2 = tag(sv, 620, 92, 'مزه بیشتر شد!', { size: 21, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        var jaw = Math.abs(Math.sin(u * 5)) * 6;
        h.teeth[1].setAttribute('transform', 'translate(0 ' + jaw.toFixed(1) + ')'); h.tongue.setAttribute('transform', 'translate(0 ' + (jaw * .6).toFixed(1) + ')');
        h.mouth.setAttribute('transform', 'translate(0 ' + (jaw * .3).toFixed(1) + ')');
        var c = wp(h, 96, 74), sp = seg(u, .5, 2);
        crumbs.forEach(function (e, i) { var a = i * 2.4 + u * 2, r = 4 + sp * 14; tr(e, c[0] + Math.cos(a) * r * 1.5, c[1] + Math.sin(a) * r * .5 - 4, 1 - sp * .4, a * 30); });
        sal.forEach(function (e, i) { var a = i * .8 + u * 3; e.setAttribute('cx', (c[0] + Math.cos(a) * 22).toFixed(1)); e.setAttribute('cy', (c[1] + Math.sin(a) * 8).toFixed(1)); op(e, seg(u, .8, .6) * .9); });
        m.set(.15 + seg(u, 1, 3) * .65); t1.show(seg(u, 1, .5)); t2.show(seg(u, 3, .5));
      };
    },
    /* ۵. شیر: مایع است، زود روی همهٔ زبان پخش می‌شود */
    milk: function (sv) {
      skyRect(sv, '#e3f2fd', '#fce4ec');
      var h = headX(sv, { x: 250, y: 270, s: 1.3 });
      var cup = S(sv, 'g', {}); S(cup, 'path', { d: 'M-26 -40 L26 -40 L20 40 L-20 40 Z', fill: 'rgba(227,242,253,.8)', stroke: '#90a4ae', 'stroke-width': 3 }); var lvl = S(cup, 'path', { d: 'M-24 -20 L24 -20 L20 38 L-20 38 Z', fill: '#fff', stroke: '#e0e0e0' });
      var spread = S(sv, 'path', { fill: 'rgba(255,255,255,.95)', stroke: '#eeeeee', 'stroke-width': 1 });
      var mB = meter(sv, 560, 140, 'نان', '#f6a04d'), mM = meter(sv, 660, 140, 'شیر', '#ec407a');
      var t1 = tag(sv, 610, 86, 'کدام زودتر؟', { size: 22, fill: '#37474f', stroke: '#cfd8dc' }), t2 = tag(sv, 300, 432, 'شیر مایع است و زود همهٔ زبان را می‌پوشاند', { size: 21, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        var a = seg(u, .3, 1), m = wp(h, 132, 66);
        tr(cup, lerp(470, m[0] + 34, a), lerp(330, m[1] - 20, a), 1, -a * 60); lvl.setAttribute('transform', 'translate(0 ' + (seg(u, 1.3, 1.5) * 50).toFixed(1) + ')');
        var k = seg(u, 1.3, .9), x0 = wp(h, 124, 77), L = 60 * k * h.s;
        spread.setAttribute('d', k > .02 ? 'M' + P(x0[0], x0[1] - 6) + ' Q' + P(x0[0] - L * .5, x0[1] - 12) + ' ' + P(x0[0] - L, x0[1] - 3) + ' Q' + P(x0[0] - L * .5, x0[1] + 6) + ' ' + P(x0[0], x0[1] + 4) + ' Z' : '');
        mM.set(seg(u, 1.4, .8) * .9); mB.set(seg(u, 1.4, 4) * .5);
        t1.show(seg(u, .2, .5)); t2.show(seg(u, 2.6, .5));
      };
    },
    /* ۶. برجستگی‌های روی زبان، زیر ذرّه‌بین */
    bumps: function (sv) {
      skyRect(sv, '#fce4ec', '#f3e5f5');
      var t = tongueTop(sv); t.place(270, 270, 1.3);
      var lens = S(sv, 'g', {}), lid = F.id('lc'), cp = S(F.defs(sv), 'clipPath', { id: lid }); S(cp, 'circle', { cx: 0, cy: 0, r: 92 });
      var inner = S(lens, 'g', { 'clip-path': 'url(#' + lid + ')' }); S(inner, 'rect', { x: -100, y: -100, width: 200, height: 200, fill: '#ec407a' });
      for (var i = 0; i < 16; i++) { var x = -84 + (i % 4) * 56, y = -84 + Math.floor(i / 4) * 56; S(inner, 'path', { d: 'M' + (x - 20) + ' ' + (y + 18) + ' Q' + (x - 22) + ' ' + (y - 22) + ' ' + x + ' ' + (y - 24) + ' Q' + (x + 22) + ' ' + (y - 22) + ' ' + (x + 20) + ' ' + (y + 18) + ' Z', fill: '#f8bbd0', stroke: '#ad1457', 'stroke-width': 3 }); }
      S(lens, 'circle', { r: 92, fill: 'none', stroke: '#455a64', 'stroke-width': 12 }); S(lens, 'rect', { x: 70, y: 70, width: 26, height: 90, rx: 10, fill: '#6d4c41', transform: 'rotate(-45 83 115)' });
      var ln = arrow(sv, '#455a64', 4);
      var t1 = tag(sv, 580, 420, 'برجستگی‌های ریز روی زبان', { size: 22, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        t.glow(seg(u, 1.5, 1) * .8, u);
        var a = seg(u, .4, .8); F.pop(lens, 580, 220, a); var x = 300 + Math.sin(u * .8) * 40, y = 240 + Math.cos(u * .7) * 30;
        setArrow(ln, x, y, 510, 270); op(ln, a * .7); t1.show(seg(u, 1.2, .5));
      };
    },
    /* ۷. راه مزه: برجستگی‌های زبان ← عصب چشایی ← مغز */
    tasteNerve: function (sv) {
      skyRect(sv, '#fff8e1', '#ede7f6');
      var h = headX(sv, { x: 220, y: 280, s: 1.25 }), d = dots(h.g, 4, '#ffeb3b', 6);
      var t1 = tag(sv, 590, 370, '۱. برجستگی‌ها مزه را می‌گیرند', { size: 18, fill: '#ad1457', stroke: '#f48fb1' }), t2 = tag(sv, 590, 260, '۲. عصب چشایی پیام می‌برد', { size: 18, fill: '#e65100', stroke: '#ffcc80' }), t3 = tag(sv, 590, 150, '۳. مغز مزه را می‌شناسد', { size: 18, fill: '#4a148c', stroke: '#ce93d8' });
      return function (u) {
        var b = seg(u, .4, .5); h.bumps.setAttribute('opacity', (.5 + .5 * Math.sin(u * 8) * b).toFixed(2));
        h.tasteN.setAttribute('stroke-width', u > 1.6 ? 6 + Math.sin(u * 6) * 2 : 6); runDots(d, h.tasteN, u, .6, seg(u, 1.6, .4));
        glowBrain(h.br, u, u > 3); t1.show(seg(u, .5, .5)); t2.show(seg(u, 1.8, .5)); t3.show(seg(u, 3.1, .5));
      };
    },
    /* ۸. چهار مزه */
    tastes: function (sv) {
      skyRect(sv, '#fffde7', '#fce4ec');
      var L4 = [['🍯', 'شیرین', 'عسل', '#ffb300'], ['🧂', 'شور', 'نمک', '#78909c'], ['🍋', 'ترش', 'لیمو', '#c0ca33'], ['🌰', 'تلخ', 'پوست گردو', '#6d4c41']];
      var cs = L4.map(function (it, i) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: -78, y: -110, width: 156, height: 220, rx: 24, fill: '#fff', stroke: it[3], 'stroke-width': 5 });
        F.text(g, 0, -36, it[0], { size: 64 }); F.text(g, 0, 40, it[1], { size: 34, fill: it[3] }); F.text(g, 0, 84, it[2], { size: 21, fill: '#455a64' });
        return { g: g, x: 110 + i * 180 };
      });
      var lab = F.pill(sv, 380, 60, 'مزه‌هایی که حس می‌کنیم', { size: 28, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        F.pop(lab.g, 380, 60, cl(u / .6));
        cs.forEach(function (c, i) { var a = seg(u, .5 + i * .6, .5); F.pop(c.g, c.x, 280 + Math.sin(u * 2 + i) * 5, a); });
      };
    },
    /* ۹. حل شدن ذرّه‌های غذا در بزاق و رسیدن به برجستگی‌ها */
    dissolve: function (sv) {
      skyRect(sv, '#e1f5fe', '#fce4ec');
      S(sv, 'rect', { x: 60, y: 330, width: 640, height: 110, rx: 30, fill: '#ec407a', stroke: '#ad1457', 'stroke-width': 4 });
      S(sv, 'path', { d: 'M60 330 L60 250 Q380 200 700 250 L700 330 Z', fill: 'rgba(129,212,250,.5)', stroke: '#4fc3f7', 'stroke-width': 3 });
      var bp = []; for (var i = 0; i < 9; i++) { var x = 110 + i * 68; bp.push(S(sv, 'path', { d: 'M' + (x - 24) + ' 336 Q' + (x - 24) + ' 296 ' + x + ' 294 Q' + (x + 24) + ' 296 ' + (x + 24) + ' 336 Z', fill: '#f8bbd0', stroke: '#ad1457', 'stroke-width': 3 })); }
      var chunk = S(sv, 'rect', { x: -40, y: -26, width: 80, height: 52, rx: 12, fill: '#f6c27a', stroke: '#c77d2a', 'stroke-width': 3 });
      var pts = []; for (var j = 0; j < 30; j++) pts.push(S(sv, 'circle', { r: 5, fill: '#ff8f00', opacity: 0 }));
      var t1 = tag(sv, 380, 80, 'ذرّه‌های غذا در بزاق حل می‌شوند', { size: 23, fill: '#0277bd', stroke: '#81d4fa' }), t2 = tag(sv, 380, 432, 'برجستگی‌ها مزه را می‌گیرند', { size: 22, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        var a = seg(u, .3, 1), b = seg(u, 1.3, 1.6);
        tr(chunk, 380, lerp(130, 262, a), 1 - b * .9); op(chunk, 1 - b);
        pts.forEach(function (p, i) { var tx = 90 + ((i * 137) % 580), ty = 236 + (i % 5) * 11 + seg(u, 2.6, 1) * 40 * (i % 2), x = lerp(380, tx, b) + Math.sin(u * 2 + i) * 4, y = lerp(270, ty, b) + Math.cos(u * 2 + i) * 3; p.setAttribute('cx', x.toFixed(1)); p.setAttribute('cy', Math.min(y, 290).toFixed(1)); op(p, b > .02 ? .9 : 0); });
        var g = seg(u, 3, .6); bp.forEach(function (e, i) { e.setAttribute('fill', g > 0 && Math.sin(u * 6 + i) > -.3 ? '#fff176' : '#f8bbd0'); });
        t1.show(seg(u, 1.2, .5)); t2.show(seg(u, 3.2, .5));
      };
    },
    /* ۱۰. نه خیلی داغ، نه خیلی سرد */
    hotCold: function (sv) {
      skyRect(sv, '#fff3e0', '#e3f2fd');
      var B = [['❄️', 'خیلی سرد', '#29b6f6', 0], ['🙂', 'ولرم و مناسب', '#66bb6a', 1], ['🔥', 'خیلی داغ', '#ef5350', 0]];
      var cs = B.map(function (b, i) {
        var g = S(sv, 'g', {}), x = 140 + i * 240;
        S(g, 'path', { d: 'M-80 0 Q-80 70 0 70 Q80 70 80 0 Z', fill: '#fff', stroke: b[2], 'stroke-width': 5 }); S(g, 'ellipse', { cx: 0, cy: 0, rx: 80, ry: 16, fill: b[2], opacity: .6 });
        var st = []; if (i === 2) for (var k = 0; k < 3; k++) st.push(S(g, 'path', { fill: 'none', stroke: '#bdbdbd', 'stroke-width': 5, 'stroke-linecap': 'round' }));
        if (i === 0) [-30, 0, 30].forEach(function (dx) { S(g, 'rect', { x: dx - 12, y: -22, width: 24, height: 24, rx: 4, fill: '#e1f5fe', stroke: '#4fc3f7', 'stroke-width': 3 }); });
        F.text(g, 0, -70, b[0], { size: 40 }); F.text(g, 0, 110, b[1], { size: 22, fill: b[2] });
        var ck = check(g, !!b[3]); tr(ck, 70, -50, .9);
        return { g: g, x: x, st: st, ck: ck };
      });
      var lab = F.pill(sv, 380, 56, 'غذا و نوشیدنی خیلی سرد و خیلی گرم، نه!', { size: 24, fill: '#bf360c', stroke: '#ffab91' });
      return function (u) {
        F.pop(lab.g, 380, 56, cl(u / .6));
        cs.forEach(function (c, i) { F.pop(c.g, c.x, 280, seg(u, .4 + i * .5, .5)); c.st.forEach(function (s, k) { var x = -30 + k * 30, p = (u * .7 + k / 3) % 1; s.setAttribute('d', 'M' + x + ' ' + (-20 - p * 50) + ' q10 -12 0 -24 q-10 -12 0 -24'); op(s, (1 - p) * .9); }); c.ck.setAttribute('opacity', seg(u, 2.2 + i * .3, .4).toFixed(2)); });
      };
    },
    /* ۱۱. چهار ظرف شماره‌دار با خوردنی‌های رنده‌شده */
    jars: function (sv) {
      skyRect(sv, '#fffde7', '#f1f8e9');
      S(sv, 'rect', { x: 40, y: 330, width: 680, height: 40, rx: 8, fill: '#a1887f' });
      var J = FOOD.map(function (f, i) { var j = jar(sv, i, 0, 0, 1.3), t = tag(sv, 630 - i * 166, 400, f[0], { size: 22, fill: f[2], stroke: f[1] }); return { j: j, t: t, x: 630 - i * 166 }; });
      var sp = S(sv, 'g', {}); S(sp, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: 10, fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 2 }); S(sp, 'rect', { x: 12, y: -4, width: 70, height: 8, rx: 4, fill: '#b0bec5', transform: 'rotate(-20)' });
      var lab = F.pill(sv, 380, 60, 'چهار ظرف دردار، شماره‌گذاری‌شده', { size: 26, fill: '#33691e', stroke: '#aed581' });
      return function (u) {
        F.pop(lab.g, 380, 60, cl(u / .6));
        J.forEach(function (o, i) { var a = seg(u, .4 + i * .5, .5); F.pop(o.j.g, o.x, 280, a, 1.3); o.t.show(seg(u, .8 + i * .5, .4)); o.j.lid.setAttribute('transform', 'translate(0 ' + (-40 * (1 - seg(u, 3.4 + i * .2, .4))).toFixed(1) + ')'); });
        var k = Math.min(3, Math.floor(Math.max(0, u - .6) / .5)), x = 630 - k * 166; tr(sp, x + 30, 200 + Math.sin(u * 6) * 8, 1.2); op(sp, u < 3.2 ? 1 : 0);
      };
    },
    /* ۱۲. چشم بسته و بینی بسته: حدس اشتباه */
    blindTest: function (sv) { return blindAnim(sv, false); },
    /* ۱۳. چشم بسته، بینی باز: حدس درست */
    blindOpen: function (sv) { return blindAnim(sv, true); },
    /* ۱۴. بوهای گوناگون: گل‌ها، خاک باران‌خورده، غذای خوش */
    smells: function (sv) {
      skyRect(sv, '#e8f5e9', '#fff8e1');
      var C = [['بوی گل‌ها', '#c2185b'], ['بوی خاک باران‌خورده', '#5d4037'], ['بوی غذای خوش', '#e65100']];
      var panes = C.map(function (c, i) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: -110, y: -130, width: 220, height: 260, rx: 24, fill: '#fff', stroke: c[1], 'stroke-width': 4 });
        if (i === 0) { flower(g, -40, -10, .8); flower(g, 30, 0, .7); }
        else if (i === 1) { S(g, 'path', { d: 'M-60 -80 Q-60 -110 -30 -108 Q-10 -130 20 -112 Q60 -116 56 -84 Z', fill: '#90a4ae' }); for (var k = 0; k < 6; k++) S(g, 'line', { x1: -50 + k * 20, y1: -70, x2: -56 + k * 20, y2: -40, stroke: '#4fc3f7', 'stroke-width': 4, 'stroke-linecap': 'round' }); S(g, 'path', { d: 'M-100 60 Q0 40 100 60 V120 H-100 Z', fill: '#795548' }); }
        else { S(g, 'path', { d: 'M-60 10 L60 10 L50 80 L-50 80 Z', fill: '#78909c', stroke: '#455a64', 'stroke-width': 3 }); S(g, 'rect', { x: -70, y: 0, width: 140, height: 14, rx: 6, fill: '#546e7a' }); }
        F.text(g, 0, 112, c[0], { size: 19, fill: c[1] });
        return { g: g, x: 140 + i * 240, sc: scent(sv, 8, ['#f06292', '#a1887f', '#ffb74d'][i]) };
      });
      var nose = senseIcon(sv, 'nose');
      return function (u) {
        panes.forEach(function (p, i) { var a = seg(u, .3 + i * .7, .5); F.pop(p.g, p.x, 250, a); flowScent(p.sc, p.x, 210, 380, 420, u + i * .3, .3, a * .9, 26); });
        F.pop(nose, 380, 420, seg(u, 2.3, .5), .8);
      };
    },
    /* ۱۵. گل را نزدیک بینی می‌آوریم: ذرّه‌های بیشتر، بوی قوی‌تر */
    sniff: function (sv) {
      skyRect(sv, '#f3e5f5', '#e8f5e9');
      var h = headX(sv, { x: 170, y: 290, s: 1.05 });
      var fl = S(sv, 'g', {}); flower(fl, 0, 0, 1);
      var sc = scent(sv, 26, '#ab47bc');
      var m = meter(sv, 690, 130, 'بو', '#ab47bc');
      var tD = tag(sv, 470, 432, 'دور: ذرّه‌های کمی به بینی می‌رسند', { size: 21, fill: '#6a1b9a', stroke: '#ce93d8' }), tN = tag(sv, 470, 432, 'نزدیک: ذرّه‌های بیشتر، بوی قوی‌تر!', { size: 21, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var k = seg(u, 2.2, 1.6), fx = lerp(560, 360, k), fy = 230, n = wp(h, 136, 32);
        tr(fl, fx, fy, 1);
        sc.forEach(function (d, i) {
          var p = ((u * .3) + i / sc.length) % 1, ang = (i * 2.39) % 6.28, spread = p * 260;
          var toNose = i < 3 + Math.round(k * 20);
          var x = toNose ? lerp(fx, n[0], p) : fx + Math.cos(ang) * spread, y = toNose ? lerp(fy, n[1], p) + Math.sin(p * 10 + i) * 10 : fy + Math.sin(ang) * spread * .6;
          d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); op(d, Math.min(1, p * 5) * (1 - p) * 1.4);
        });
        m.set(.15 + k * .75 + .03 * Math.sin(u * 4)); tD.show(seg(u, .4, .5) * (1 - seg(u, 2.2, .3))); tN.show(seg(u, 3.4, .5));
      };
    },
    /* ۱۶. سفر بو: ذرّه‌های بودار ← بینی ← گیرنده‌های بو ← مغز */
    smellPath: function (sv) {
      skyRect(sv, '#f3e5f5', '#e8f5e9');
      var h = headX(sv, { x: 220, y: 290, s: 1.35 });
      var fl = S(sv, 'g', {}); flower(fl, 0, 0, .9); tr(fl, 600, 300);
      var sc = scent(sv, 14, '#ab47bc'), d = dots(h.g, 3, '#ffeb3b', 6);
      var t1 = tag(sv, 450, 432, '۱. ذرّه‌های بودار با هوا وارد بینی می‌شوند', { size: 18, fill: '#6a1b9a', stroke: '#ce93d8' }), t2 = tag(sv, 556, 150, '۲. به گیرنده‌های بالای بینی می‌رسند', { size: 18, fill: '#e65100', stroke: '#ffcc80' }), t3 = tag(sv, 560, 70, '۳. پیام به مغز می‌رود', { size: 18, fill: '#4a148c', stroke: '#e1bee7' });
      return function (u) {
        var n = wp(h, 136, 34), r = wp(h, 80, -22);
        sc.forEach(function (e, i) { var p = ((u * .32) + i / sc.length) % 1, x, y; if (p < .6) { var q = p / .6; x = lerp(600, n[0], q); y = lerp(270, n[1], q) + Math.sin(q * 8 + i) * 14; } else { var q2 = (p - .6) / .4; x = lerp(n[0], r[0], q2); y = lerp(n[1], r[1], q2); } e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); op(e, seg(u, .3, .5) * (p > .95 ? 0 : 1)); });
        h.recL.setAttribute('opacity', u > 1.8 ? (.5 + .5 * Math.sin(u * 8)).toFixed(2) : '1');
        runDots(d, h.smellN, u, .7, seg(u, 2.6, .4)); glowBrain(h.br, u, u > 3.2);
        t1.show(seg(u, .5, .5)); t2.show(seg(u, 1.8, .5)); t3.show(seg(u, 3, .5));
      };
    },
    /* ۱۷. بوی گاز: پنجره را باز کن، شعله و کلید روشن نکن، به بزرگ‌ترها خبر بده */
    gas: function (sv) {
      var k = kitchen(sv);
      var pipe = S(sv, 'path', { d: 'M430 280 H500 V420 H760', fill: 'none', stroke: '#fbc02d', 'stroke-width': 12 });
      S(sv, 'rect', { x: 490, y: 340, width: 20, height: 26, rx: 4, fill: '#e53935' }); void pipe;
      var sc = scent(sv, 18, '#9ccc65');
      var kd = boy(sv, 640, 300, { s: .9, shirt: '#1e88e5', flip: 1 });
      var bub = bubble(sv, 640, 190, 150);
      var steps = [['🪟 پنجره‌ها را باز کن', 0], ['🚫 شعله و کلید را روشن نکن', 1], ['📢 به بزرگ‌ترها خبر بده', 2]].map(function (s, i) { return tag(sv, 230, 400 + i * 0, s[0], { size: 21, fill: '#b71c1c', stroke: '#ef9a9a' }); });
      return function (u) {
        sc.forEach(function (d, i) { var p = ((u * .25) + i / sc.length) % 1; d.setAttribute('cx', (500 + p * 140 + Math.sin(p * 8 + i) * 16).toFixed(1)); d.setAttribute('cy', (340 - p * 150 + Math.cos(i) * 20).toFixed(1)); op(d, (1 - p) * .9); });
        kd.set(u, { look: u > 1.6 ? 8 : 0, arm: u > 2.6 ? 150 : 8, sad: u > 1.4 });
        bub.set(u < 1.4 ? '' : 'بوی گاز! ⚠️'); F.pop(bub.g, 640, 190, seg(u, 1.4, .4));
        var o = seg(u, 2.6, 1); k.sash.setAttribute('transform', 'translate(' + (o * 66).toFixed(1) + ' 0)');
        var st = u < 2.6 ? -1 : u < 4.2 ? 0 : u < 5.8 ? 1 : 2;
        steps.forEach(function (s, i) { s.show(i === st || (u > 7.4 && i === 2) ? 1 : 0, 420, 240); });
      };
    },
    /* ۱۸. بوی سوختگی: شعله را خاموش کن */
    burnt: function (sv) {
      kitchen(sv);
      var pan = S(sv, 'g', {}); S(pan, 'ellipse', { cx: 0, cy: 0, rx: 60, ry: 14, fill: '#424242' }); S(pan, 'rect', { x: 56, y: -6, width: 90, height: 12, rx: 6, fill: '#212121' }); S(pan, 'ellipse', { cx: 0, cy: -2, rx: 44, ry: 8, fill: '#3e2723' }); tr(pan, 210, 226);
      var fl = flame(sv, 210, 236);
      var sm = []; for (var i = 0; i < 8; i++) sm.push(S(sv, 'circle', { r: 16, fill: '#616161' }));
      var kd = boy(sv, 560, 300, { s: .9, shirt: '#43a047', flip: 1 }), bub = bubble(sv, 560, 190, 170);
      var t1 = tag(sv, 380, 432, 'بوی سوختگی ← شعله را خاموش کن!', { size: 22, fill: '#b71c1c', stroke: '#ef9a9a' });
      return function (u) {
        var off = seg(u, 3, .8); fl.set(1 - off, u);
        sm.forEach(function (c, i) { var p = ((u * .3) + i / sm.length) % 1; c.setAttribute('cx', (210 + Math.sin(p * 6 + i) * 20 + p * 120).toFixed(1)); c.setAttribute('cy', (210 - p * 180).toFixed(1)); c.setAttribute('r', (10 + p * 22).toFixed(1)); op(c, (1 - p) * .7 * (1 - off * .6)); });
        kd.set(u, { look: -8, arm: u > 2.4 && u < 3.8 ? 120 : 8, sad: u > 1.2 && u < 3.8 });
        bub.set(u < 3.8 ? 'چه بوی سوختگی!' : 'خاموشش کردم 👍'); F.pop(bub.g, 560, 190, seg(u, 1.2, .4)); t1.show(seg(u, 2.2, .5));
      };
    },
    /* ۱۹. پوست، سپر بدن: میکروب، سرما و گرما */
    shield: function (sv) {
      skyRect(sv, '#e3f2fd', '#fff3e0');
      var kd = boy(sv, 380, 220, { s: 1.6, shirt: '#ff7043' });
      var sh = S(sv, 'ellipse', { cx: 380, cy: 280, rx: 140, ry: 230, fill: 'rgba(129,212,250,.15)', stroke: '#29b6f6', 'stroke-width': 6, 'stroke-dasharray': '18 10' });
      var th = [];
      for (var i = 0; i < 9; i++) { var g = S(sv, 'g', {}), k = i % 3; if (k === 0) { S(g, 'circle', { r: 14, fill: '#7cb342' }); for (var j = 0; j < 6; j++) S(g, 'line', { x1: 0, y1: 0, x2: Math.cos(j) * 22, y2: Math.sin(j) * 22, stroke: '#558b2f', 'stroke-width': 3 }); } else F.text(g, 0, 10, k === 1 ? '❄️' : '🔥', { size: 32 }); th.push({ g: g, a: i * .7 + .3, k: k }); }
      var tags = [tag(sv, 130, 90, '🦠 میکروب‌ها', { size: 20, fill: '#33691e', stroke: '#aed581' }), tag(sv, 630, 90, '❄️ سرما', { size: 20, fill: '#01579b', stroke: '#81d4fa' }), tag(sv, 630, 420, '☀️ گرما', { size: 20, fill: '#bf360c', stroke: '#ffab91' })];
      var lab = F.pill(sv, 380, 40, 'پوست: سپر بدن', { size: 28, fill: '#0277bd', stroke: '#81d4fa' });
      return function (u) {
        kd.set(u, {}); F.pop(lab.g, 380, 40, cl(u / .6)); sh.setAttribute('stroke-dashoffset', (-u * 30).toFixed(0)); op(sh, .5 + .5 * seg(u, .5, .8));
        th.forEach(function (t, i) { var p = ((u * .28) + i / th.length) % 1, d = p < .55 ? 330 - p / .55 * 160 : 170 + (p - .55) / .45 * 200; tr(t.g, 380 + Math.cos(t.a) * d * 1.05, 280 + Math.sin(t.a) * d * 1.2, 1); op(t.g, Math.min(1, p * 6) * (p > .9 ? (1 - p) * 10 : 1)); });
        tags.forEach(function (t, i) { t.show(seg(u, 1 + i * .5, .4)); });
      };
    },
    /* ۲۰. برش پوست و بخش‌هایش */
    skinParts: function (sv) {
      skyRect(sv, '#fff8e1', '#fce4ec');
      var sk = skinBlock(sv, { w: 560 }); sk.place(100, 150, 1);
      var L6 = [['dead', 'لایهٔ سلّول‌های مرده', '#6d4c41', 0, -60], ['hair', 'مو', '#4e342e', -30, -6], ['oil', 'غدّهٔ چربی', '#f57f17', -120, 30], ['rec', 'گیرنده', '#5e35b1', 0, -70], ['sweat', 'غدّهٔ عرق', '#0277bd', 30, 60], ['blood', 'رگ‌های خونی', '#c62828', 30, 54]];
      var T = L6.map(function (l) { var p = sk.pts[l[0]], x = 100 + p[0] + l[3], y = 150 + p[1] + l[4]; return { t: tag(sv, Math.min(690, Math.max(80, x)), y, l[1], { size: 18, fill: l[2], stroke: '#fff' }), ln: arrow(sv, l[2], 3), p: [100 + p[0], 150 + p[1]], q: [Math.min(690, Math.max(80, x)), y] }; });
      var lab = F.pill(sv, 380, 40, 'برش پوست', { size: 28, fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        F.pop(lab.g, 380, 40, cl(u / .6));
        T.forEach(function (o, i) { var a = seg(u, .6 + i * .7, .4); o.t.show(a); setArrow(o.ln, o.q[0], o.q[1] + (o.q[1] < o.p[1] ? 16 : -16), o.p[0], o.p[1]); op(o.ln, a); });
      };
    },
    /* ۲۱. غدّهٔ چربی پوست را چرب و نرم، غدّهٔ عرق پوست را مرطوب می‌کند */
    sweatOil: function (sv) {
      skyRect(sv, '#fff8e1', '#e1f5fe');
      var sk = skinBlock(sv, { w: 560 }); sk.place(100, 170, 1);
      var oil = [], sw = [], top = [];
      for (var i = 0; i < 5; i++) { oil.push(S(sv, 'circle', { r: 7, fill: '#ffca28', stroke: '#f9a825', 'stroke-width': 2 })); sw.push(S(sv, 'circle', { r: 7, fill: '#4fc3f7', stroke: '#0288d1', 'stroke-width': 2 })); }
      for (var j = 0; j < 6; j++) top.push(S(sv, 'ellipse', { rx: 10, ry: 5, fill: j < 3 ? '#ffe082' : '#81d4fa', opacity: 0 }));
      var t1 = tag(sv, 220, 100, '🟡 چربی ← پوست نرم', { size: 21, fill: '#e65100', stroke: '#ffe082' }), t2 = tag(sv, 560, 100, '💧 عرق ← پوست مرطوب', { size: 21, fill: '#0277bd', stroke: '#81d4fa' });
      return function (u) {
        var ox = 100 + sk.hx + 22, sx = 100 + sk.sx;
        oil.forEach(function (d, i) { var p = ((u * .35) + i / oil.length) % 1; d.setAttribute('cx', lerp(ox + 10, ox - 8, p).toFixed(1)); d.setAttribute('cy', lerp(170 + 98, 170 + 4, p).toFixed(1)); op(d, seg(u, .4, .5)); });
        sw.forEach(function (d, i) { var p = ((u * .35) + i / sw.length) % 1; d.setAttribute('cx', (sx + Math.sin(p * 9) * 8).toFixed(1)); d.setAttribute('cy', lerp(170 + 180, 170 + 2, p).toFixed(1)); op(d, seg(u, 1.6, .5)); });
        top.forEach(function (e, i) { var x = i < 3 ? ox - 40 + i * 30 : sx - 40 + (i - 3) * 30; e.setAttribute('cx', x); e.setAttribute('cy', 170 - 4); op(e, seg(u, i < 3 ? 1.4 : 2.6, .6)); });
        t1.show(seg(u, .6, .5)); t2.show(seg(u, 1.8, .5));
      };
    },
    /* ۲۲. گیرنده‌های پوست: سرما، گرما و لمس ← پیام به مغز */
    receptors: function (sv) {
      skyRect(sv, '#ede7f6', '#fff8e1');
      var sk = skinBlock(sv, { w: 480 }); sk.place(60, 210, 1);
      var br = brain(sv, 650, 150, .8), np = S(sv, 'path', { d: 'M' + (60 + 480 * .04) + ' ' + (210 + 232) + ' Q300 500 560 470 Q690 420 650 200', fill: 'none', stroke: NERVE, 'stroke-width': 7, 'stroke-linecap': 'round' }), d = dots(sv, 4, '#ffeb3b', 6);
      var S3 = [['🧊', 'سرما', '#0277bd'], ['☕', 'گرما', '#d84315'], ['🐞', 'لمس', '#2e7d32']];
      var st = S3.map(function (s, i) { var g = S(sv, 'g', {}); F.text(g, 0, 14, s[0], { size: 44 }); return { g: g, t: tag(sv, 60 + sk.recs[i].x, 120, s[1], { size: 20, fill: s[2], stroke: '#fff' }), r: sk.recs[i] }; });
      return function (u) {
        var cyc = (u % 6) / 2, k = Math.min(2, Math.floor(cyc)), f = cyc - k;
        st.forEach(function (s, i) { var on = i === k; var y = on ? lerp(130, 186, seg(f, 0, .4)) : 120; tr(s.g, 60 + s.r.x, y, 1); op(s.g, on ? 1 : 0); s.t.show(on ? 1 : 0, 80); s.r.g.setAttribute('opacity', on && f > .4 ? (.5 + .5 * Math.sin(u * 12)).toFixed(2) : '1'); });
        runDots(d, np, u, .5, f > .4 ? 1 : 0); glowBrain(br, u, f > .7);
      };
    },
    /* ۲۳. ساختن مقوّاهای گیره: یک گیره و جفت‌ها با فاصلهٔ ۲ تا ۱۰ میلی‌متر */
    clipMake: function (sv) {
      skyRect(sv, '#fffde7', '#eceff1');
      var gaps = [0, 2, 4, 6, 8, 10];
      var cs = gaps.map(function (gp, i) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: -90, y: -45, width: 180, height: 90, rx: 6, fill: '#d7ccc8', stroke: '#8d6e63', 'stroke-width': 3 });
        var xs = gp ? [-gp * 3, gp * 3] : [0];
        xs.forEach(function (x) { S(g, 'path', { d: 'M' + x + ' 30 V-20 Q' + x + ' -32 ' + (x + 8) + ' -26 V18', fill: 'none', stroke: '#78909c', 'stroke-width': 4, 'stroke-linecap': 'round' }); S(g, 'rect', { x: x - 8, y: 4, width: 24, height: 14, fill: 'rgba(255,255,255,.75)' }); });
        F.text(g, 0, 70, gp ? FA(gp) + ' میلی‌متر' : 'یک گیره', { size: 20, fill: '#4e342e' });
        return { g: g, x: 140 + (i % 3) * 240, y: 160 + Math.floor(i / 3) * 190 };
      });
      return function (u) { cs.forEach(function (c, i) { F.pop(c.g, c.x, c.y, seg(u, .3 + i * .6, .5)); }); };
    },
    /* ۲۴. نوک گیره‌ها روی پشت دست و نوک انگشت */
    clipTest: function (sv) {
      skyRect(sv, '#eceff1', '#fff8e1');
      S(sv, 'line', { x1: 380, y1: 80, x2: 380, y2: 440, stroke: '#b0bec5', 'stroke-width': 3, 'stroke-dasharray': '8 8' });
      function side(cx, dense, title, res, col) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: cx - 160, y: 160, width: 320, height: 150, rx: 24, fill: '#f6c79f', stroke: SKIND, 'stroke-width': 4 });
        var rs = []; var n = dense ? 30 : 5; for (var i = 0; i < n; i++) { var x = dense ? cx - 135 + (i % 10) * 30 : cx - 120 + i * 60, y = dense ? 200 + Math.floor(i / 10) * 36 : 236; rs.push(S(g, 'circle', { cx: x, cy: y, r: dense ? 6 : 9, fill: '#b39ddb', stroke: '#5e35b1', 'stroke-width': 2 })); }
        var cp = S(sv, 'g', {}); S(cp, 'rect', { x: -60, y: -60, width: 120, height: 34, rx: 4, fill: '#d7ccc8', stroke: '#8d6e63', 'stroke-width': 3 }); [-15, 15].forEach(function (x) { S(cp, 'line', { x1: x, y1: -26, x2: x, y2: 0, stroke: '#546e7a', 'stroke-width': 4, 'stroke-linecap': 'round' }); });
        F.text(sv, cx, 130, title, { size: 22, fill: '#37474f' });
        var t = tag(sv, cx, 400, res, { size: 22, fill: col, stroke: '#fff' });
        return { cp: cp, t: t, cx: cx, rs: rs };
      }
      var A = side(570, false, 'پشت دست', '😕 فقط یک نقطه!', '#c62828'), B = side(190, true, 'نوک انگشت', '😃 دو نقطه!', '#2e7d32');
      return function (u) {
        [A, B].forEach(function (s, i) { var a = seg(u, .5 + i * 1.6, .6); tr(s.cp, s.cx, lerp(100, 236, a), 1); s.t.show(seg(u, 1.2 + i * 1.6, .4)); s.rs.forEach(function (r, k) { r.setAttribute('fill', a > .95 && (s === A ? k === 2 : (k === 14 || k === 15)) ? '#ffeb3b' : '#b39ddb'); }); });
      };
    },
    /* ۲۵. گیرندهٔ بیشتر ← پوست حسّاس‌تر */
    density: function (sv) {
      skyRect(sv, '#ede7f6', '#fffde7');
      var Z = [['پشت دست', 5, '#ef9a9a', .25], ['کف دست', 14, '#ffcc80', .55], ['نوک انگشت', 36, '#a5d6a7', .95]];
      var cs = Z.map(function (z, i) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: -100, y: -80, width: 200, height: 160, rx: 26, fill: '#f6c79f', stroke: SKIND, 'stroke-width': 4 });
        var nc = Math.ceil(Math.sqrt(z[1] * 1.4)), nr = Math.ceil(z[1] / nc); for (var k = 0; k < z[1]; k++) S(g, 'circle', { cx: (-80 + ((k % nc) + .5) * 160 / nc + Math.sin(k * 7.3) * 40 / nc).toFixed(1), cy: (-60 + (Math.floor(k / nc) + .5) * 120 / nr + Math.cos(k * 5.1) * 30 / nr).toFixed(1), r: 6, fill: '#b39ddb', stroke: '#5e35b1', 'stroke-width': 2 });
        F.text(g, 0, 112, z[0], { size: 22, fill: '#37474f' });
        var bar = S(sv, 'rect', { x: 580 - i * 210 - 30, width: 60, rx: 10, fill: z[2], stroke: '#78909c', 'stroke-width': 2 });
        return { g: g, x: 580 - i * 210, bar: bar, v: z[3] };
      });
      var lab = F.pill(sv, 380, 44, 'گیرندهٔ بیشتر ← پوست حسّاس‌تر', { size: 26, fill: '#4527a0', stroke: '#b39ddb' });
      return function (u) {
        F.pop(lab.g, 380, 44, cl(u / .6));
        cs.forEach(function (c, i) { F.pop(c.g, c.x, 190, seg(u, .4 + i * .5, .5)); var h = 120 * c.v * seg(u, 2 + i * .3, .8); c.bar.setAttribute('y', (440 - h).toFixed(1)); c.bar.setAttribute('height', Math.max(0, h).toFixed(1)); });
      };
    },
    /* ۲۶. خطّ بریل زیر سرانگشت */
    braille: function (sv) {
      skyRect(sv, '#fff8e1', '#efebe9');
      S(sv, 'rect', { x: 60, y: 250, width: 640, height: 130, rx: 14, fill: '#fafafa', stroke: '#bdbdbd', 'stroke-width': 3 });
      var cells = [[1, 0, 1, 1, 0, 0], [1, 1, 0, 0, 1, 0], [0, 1, 1, 0, 1, 1], [1, 0, 0, 1, 1, 0], [1, 1, 1, 0, 0, 1], [0, 1, 0, 1, 1, 0], [1, 0, 1, 0, 1, 1], [1, 1, 0, 1, 0, 0]];
      var ds = [];
      cells.forEach(function (c, i) { c.forEach(function (on, k) { var x = 640 - i * 72 + (k < 3 ? 0 : 22), y = 280 + (k % 3) * 30; S(sv, 'circle', { cx: x, cy: y, r: 3, fill: '#e0e0e0' }); if (on) ds.push({ el: S(sv, 'circle', { cx: x, cy: y, r: 8, fill: '#f5f5f5', stroke: '#9e9e9e', 'stroke-width': 2 }), x: x }); }); });
      var fg = S(sv, 'g', {}); S(fg, 'rect', { x: -32, y: -190, width: 64, height: 210, rx: 32, fill: '#f6c79f', stroke: SKIND, 'stroke-width': 4 }); S(fg, 'rect', { x: -20, y: -186, width: 40, height: 44, rx: 16, fill: '#fde3d0', stroke: '#c98d64', 'stroke-width': 2, transform: 'translate(0 -0)' });
      var t1 = tag(sv, 380, 428, 'سرانگشت، نقطه‌های برجستهٔ ریز را از هم تشخیص می‌دهد', { size: 19, fill: '#4e342e', stroke: '#d7ccc8' });
      var lab = F.pill(sv, 380, 50, 'خواندن با خطّ بریل', { size: 28, fill: '#5d4037', stroke: '#d7ccc8' });
      return function (u) {
        F.pop(lab.g, 380, 50, cl(u / .6));
        var x = 680 - ((u * 60) % 640); tr(fg, x, 290, 1, 180);
        ds.forEach(function (d) { var on = Math.abs(d.x - x) < 30; d.el.setAttribute('fill', on ? '#ffeb3b' : '#f5f5f5'); d.el.setAttribute('stroke', on ? '#f57f17' : '#9e9e9e'); });
        t1.show(seg(u, 1.2, .5));
      };
    },
    /* ۲۷. راه‌های مراقبت از پوست */
    skinTips: function (sv) {
      return tipsAnim(sv, [['🧼', 'شستن با آب و صابون', 1], ['🛁', 'حمّام و خشک کردن پوست', 1], ['🧢', 'کلاه و ضدّآفتاب', 1], ['🧤', 'دستکش در سرما', 1], ['🩹', 'تمیز نگه داشتن زخم', 1], ['🚫', 'حولهٔ دیگران، نه!', 0]], 'مراقب پوستم هستم', '#00897b');
    },
    /* ۲۸. پایان درس */
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff9c4');
      var sun = F.sun(sv, 690, 70, 32);
      var kids = [boy(sv, 150, 300, { shirt: '#1e88e5' }), boy(sv, 300, 300, { shirt: '#43a047', ph: .3 }), boy(sv, 460, 300, { shirt: '#ef6c00', ph: .5 }), boy(sv, 610, 300, { shirt: '#8e24aa', ph: .8 })];
      var conf = []; for (var i = 0; i < 60; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] }));
      var st = sparkles(sv, 12, [60, 60, 640, 300]);
      var lab = F.pill(sv, 380, 60, '🎉 آفرین! درس «چه خبر؟ (۲)» تمام شد', { size: 25, fill: '#e65100', stroke: '#ffb300' });
      return function (u) {
        sun.set(u);
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 60) % 1, x = (i * 67) % 760 + Math.sin(u * 2 + i) * 22, y = -20 + p * 560; c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', y.toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); });
        twinkleAll(st, u, 1.1); F.pop(lab.g, 380, 60, cl((u - .2) / .6));
      };
    }
  };
  /* آزمایش چشم‌بسته (مثل عکس کتاب: دانش‌آموز با مقنعه)؛ open = بینی باز */
  function blindAnim(sv, open) {
    skyRect(sv, '#f1f8e9', '#fff8e1');
    S(sv, 'rect', { x: 0, y: 380, width: 760, height: 148, fill: '#d7ccc8' });
    var g = girl(sv, 250, 230, { s: 1.5 });
    var cloth = S(sv, 'rect', { x: 250 - 48, y: 230 - 22 * 1.5 - 12, width: 96, height: 22, rx: 8, fill: '#e53935' });
    var hand = S(sv, 'g', {}); S(hand, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: 12, fill: '#f6c79f', stroke: SKIND, 'stroke-width': 3 }); S(hand, 'rect', { x: -10, y: 6, width: 20, height: 60, rx: 9, fill: '#283593' });
    var J = FOOD.map(function (f, i) { return jar(sv, i, 590 - (i % 2) * 120, 270 + Math.floor(i / 2) * 100, .9); });
    var sp = S(sv, 'g', {}); S(sp, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: 10, fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 2 }); S(sp, 'path', { d: 'M-8 -2 q5 -6 10 0 q5 -6 10 0', stroke: '#e53935', 'stroke-width': 4, fill: 'none' }); S(sp, 'rect', { x: 12, y: -4, width: 80, height: 8, rx: 4, fill: '#b0bec5' });
    var sc = scent(sv, 10, '#ef5350');
    var bub = bubble(sv, 130, 70, 200);
    var res = check(sv, open), m = meter(sv, 700, 120, 'بو', '#ab47bc');
    var t1 = tag(sv, 380, 428, open ? 'بینی باز: بو و مزه با هم ← درست حدس زد' : 'بینی بسته: فقط مزه ← حدس سخت شد', { size: 21, fill: open ? '#2e7d32' : '#c62828', stroke: '#fff' });
    void J;
    return function (u) {
      g.set(u, { talk: u > 2.4 && u < 3.4, look: 0 });
      var face = [250, 230 - 22 * 1.5 + 18];
      F.pop(hand, face[0] + 4, face[1] - 2, open ? 0 : 1); hand.setAttribute('opacity', open ? 0 : 1);
      var a = seg(u, .4, 1.2); tr(sp, lerp(480, face[0] + 34, a), lerp(250, face[1] + 14, a), 1, 0);
      flowScent(sc, face[0] + 40, face[1] + 14, face[0] + 4, face[1] - 4, u, .5, open ? seg(u, 1, .4) : 0, 4);
      m.set(open ? seg(u, 1.2, .8) * .8 : .03);
      bub.set(u < 2.4 ? '…' : open ? 'سیب است! 🍎' : 'سیب‌زمینی؟ 🤔'); F.pop(bub.g, 130, 70, seg(u, 1.8, .4));
      F.pop(res, 310, 80, seg(u, 3, .4), .8); void cloth; t1.show(seg(u, 3.2, .5));
    };
  }

  /* ═════════ ۱) آزمایشگاه نان و شیر روی زبان (صفحه‌های ۵۴ و ۵۵) ═════════ */
  function tasteGame(root, G) {
    var M = { n: 0 };
    function start() {
      M.n = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'هر بار دکمهٔ <b>قدم بعد</b> را بزن، ببین روی زبان چه می‌شود و به پرسش جواب بده. مزه‌سنج نشان می‌دهد چقدر مزه حس می‌شود.');
      var sv = sim(root, G, 640, 340, 'سر از پهلو، زبان و مزه‌سنج', 640);
      S(sv, 'rect', { width: 640, height: 340, fill: '#fff8e1' });
      var h = headX(sv, { x: 220, y: 175, s: .95 });
      var food = S(sv, 'g', {}); var br = breadG(food); tr(br, 0, 0, .25);
      var milkS = S(sv, 'path', { fill: '#fff', stroke: '#e0e0e0' });
      var sal = []; for (var i = 0; i < 6; i++) sal.push(S(sv, 'circle', { r: 3, fill: '#4fc3f7', opacity: 0 }));
      var lens = S(sv, 'g', { opacity: 0 }); var tt = tongueTop(lens); tt.place(0, 0, .55); S(lens, 'circle', { r: 86, fill: 'none', stroke: '#455a64', 'stroke-width': 8 });
      var m = meter(sv, 560, 60, 'مزه', '#ec407a'), lv = 0, goal = 0, st = 0, cs = -1, jaw = 0;
      var cap = F.pill(sv, 320, 26, 'آماده‌ای؟', { size: 18, fill: '#37474f', stroke: '#cfd8dc' });
      var w = G.el('div', '', root), msg = msgBox(root, G);
      var STEPS = [
        { cap: '۱. نان روی زبان، بدون جویدن', goal: .15, q: { id: 'raw', q: 'وقتی نان را بدون جویدن روی زبان گذاشتی، مزه‌اش چطور بود؟', opts: ['مزهٔ کمی حس شد', 'خیلی شیرین بود', 'مزهٔ ترش داشت'], why: 'تا غذا با بزاق مخلوط و حل نشود، زبان مزه‌اش را خوب حس نمی‌کند.' } },
        { cap: '۲. نان را آرام بجو', goal: .7, q: { id: 'chew', q: 'وقتی نان را جویدی چه شد؟', opts: ['با بزاق مخلوط شد و مزه‌اش بیشتر و کمی شیرین شد', 'مزه‌اش کاملاً از بین رفت', 'تلخ شد'], why: 'جویدن نان را ریز و با بزاق مخلوط می‌کند؛ بزاق کمی از نشاستهٔ نان را شیرین می‌کند و مزه بیشتر حس می‌شود.' } },
        { cap: '۳. دهان را بشوی و کمی شیر بنوش', goal: .9, q: { id: 'milk', q: 'مزهٔ کدام زودتر حس شد؟', opts: ['شیر؛ چون مایع است و زود روی زبان پخش می‌شود', 'نان؛ چون سفت است', 'هر دو هیچ مزه‌ای نداشتند'], why: 'مزه‌ها باید در مایع حل شوند تا زبان حسشان کند؛ شیر خودش مایع است و زود روی زبان پخش می‌شود.' } },
        { cap: '۴. زبان را در آینه ببین', goal: 0, q: { id: 'mirror', q: 'روی زبان چه دیدی؟', opts: ['برجستگی‌های بسیار کوچک', 'دندان‌های ریز', 'هیچ چیز'], why: 'روی زبان برجستگی‌های ریزی هست که گیرنده‌های چشایی در آن‌ها قرار دارند.' } }
      ];
      function next() {
        var S0 = STEPS[st]; cs = st; cap.setText(S0.cap); goal = S0.goal; if (st === 2) lv = 0;
        ask(w, G, S0.q, function (ok) { if (!ok) M.n++; st++; if (st < STEPS.length) btn(w, G, '⏭ قدم بعد', next); else part2(); });
      }
      function part2() {
        say(msg, true, 'آفرین! حالا راه مزه را تا مغز به ترتیب بچین.');
        var h2 = G.el('div', '', root), w2 = G.el('div', '', root);
        G.order(h2, {
          q: 'راه مزه',
          steps: ['غذا را می‌جویم', 'ذرّه‌های غذا در بزاق حل می‌شوند', 'برجستگی‌های زبان مزه را دریافت می‌کنند', 'عصب چشایی پیام را به مغز می‌برد', 'مغز مزه را تشخیص می‌دهد'],
          onDone: function (mm) {
            M.n += mm;
            asks(w2, G, [
              { id: 'tastes', q: 'کدام گروه، مزه‌هایی است که حس می‌کنیم؟', opts: ['شیرین، شور، ترش و تلخ', 'گرم، سرد، نرم و زبر', 'قرمز، سبز، زرد و آبی'], why: 'زبان چهار مزهٔ اصلی را حس می‌کند: شیرین، شور، ترش و تلخ.' },
              { id: 'hot', q: 'کدام کار برای زبان و دهان درست است؟', opts: ['از خوردن غذای خیلی داغ و خیلی سرد پرهیز کنیم', 'چای جوش را فوری بنوشیم', 'یخ را مدّت زیادی در دهان نگه داریم'], why: 'غذای خیلی داغ یا خیلی سرد به زبان و دهان آسیب می‌زند و حسّ چشایی را کم می‌کند.' }
            ], function (k) { M.n += k; G.done(G.starsFor(M.n), 11, 11); again(w2, G, start); });
          }
        });
      }
      btn(w, G, '⏭ قدم بعد', next);
      loop(sv, function (t) {
        lv += (goal - lv) * (cs === 3 ? .1 : cs === 2 ? .12 : .025); m.set(lv);
        var showBread = cs === 0 || cs === 1, chewing = cs === 1;
        jaw = chewing ? Math.abs(Math.sin(t * 5)) * 5 : 0;
        h.teeth[1].setAttribute('transform', 'translate(0 ' + jaw.toFixed(1) + ')'); h.tongue.setAttribute('transform', 'translate(0 ' + (jaw * .6).toFixed(1) + ')');
        var p = wp(h, 96, 70); tr(food, p[0], p[1] + jaw * .6, 1); op(food, showBread ? 1 : 0);
        sal.forEach(function (d, i) { var a = i + t * 3; d.setAttribute('cx', (p[0] + Math.cos(a) * 18).toFixed(1)); d.setAttribute('cy', (p[1] + Math.sin(a) * 6).toFixed(1)); op(d, cs === 1 ? .9 : 0); });
        var x0 = wp(h, 124, 77), L = 58 * h.s; milkS.setAttribute('d', cs === 2 ? 'M' + P(x0[0], x0[1] - 5) + ' Q' + P(x0[0] - L * .5, x0[1] - 11) + ' ' + P(x0[0] - L, x0[1] - 2) + ' Q' + P(x0[0] - L * .5, x0[1] + 6) + ' ' + P(x0[0], x0[1] + 4) + ' Z' : '');
        op(lens, cs === 3 ? 1 : 0); tr(lens, 440, 200); if (cs === 3) tt.glow(.6, t);
      });
    }
    start();
  }

  /* ═════════ ۲) آزمایشگاه چشیدن با بینی بسته (صفحه‌های ۵۶ و ۵۷) ═════════ */
  function flavorGame(root, G) {
    var M = 0;
    var SAYS = { c: ['سیب‌زمینی؟', 'خیار', 'سیب؟', 'نمی‌دانم!'], o: ['سیب', 'خیار', 'سیب‌زمینی', 'هویج'] };
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'چشم‌های دوستت بسته است. اوّل حالت بینی را انتخاب کن، بعد روی یک ظرف بزن تا با قاشق کمی از آن را بچشد. به جوابش گوش کن و بگو <b>درست</b> گفت یا <b>اشتباه</b>. جدول را برای هر دو حالت کامل کن.');
      var tb = G.el('div', 'bk-tw', root);
      tb.innerHTML = '<table class="bk-table bk-fit"><thead><tr><th>خوردنی</th><th>با بینی بسته</th><th>با بینی باز</th></tr></thead><tbody>' + FOOD.map(function (f, i) { return '<tr data-i="' + i + '"><td>' + FA(i + 1) + '. ' + esc(f[0]) + '</td><td></td><td></td></tr>'; }).join('') + '</tbody></table>';
      var mode = 'c';
      var pick = btns(root, G, [{ t: '🤏 بینی بسته', on: function () { mode = 'c'; } }, { t: '👃 بینی باز', on: function () { mode = 'o'; } }]); pick.set(0);
      var sv = sim(root, G, 640, 300, 'دانش‌آموز چشم‌بسته و چهار ظرف', 600);
      S(sv, 'rect', { width: 640, height: 300, fill: '#f1f8e9' }); S(sv, 'rect', { y: 230, width: 640, height: 70, fill: '#d7ccc8' });
      var g = girl(sv, 150, 120, { s: 1 }); S(sv, 'rect', { x: 118, y: 86, width: 64, height: 16, rx: 6, fill: '#e53935' });
      var hand = S(sv, 'g', {}); S(hand, 'ellipse', { cx: 0, cy: 0, rx: 12, ry: 9, fill: '#f6c79f', stroke: SKIND, 'stroke-width': 2 }); S(hand, 'rect', { x: -7, y: 5, width: 14, height: 44, rx: 7, fill: '#283593' });
      var bub = bubble(sv, 150, 30, 150); bub.g.setAttribute('opacity', 0);
      var done = {}, cur = null, J = FOOD.map(function (f, i) {
        var j = jar(sv, i, 570 - i * 80, 200, .75); j.g.style.cursor = 'pointer'; j.g.setAttribute('role', 'button'); j.g.setAttribute('tabindex', '0'); j.g.setAttribute('aria-label', 'ظرف ' + FA(i + 1));
        var go = function () { if (cur) return; cur = { i: i, m: mode }; bub.set(SAYS[mode][i]); F.pop(bub.g, 150, 30, 1); judge.style.display = ''; say(msg, true, 'دوستت گفت: «' + SAYS[mode][i] + '». درست گفت یا اشتباه؟'); };
        j.g.addEventListener('click', go); j.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        return j;
      });
      var msg = msgBox(root, G), judge = G.el('div', 'ol-center', root); judge.style.display = 'none';
      [['✔ درست گفت', 1], ['✘ اشتباه گفت', 0]].forEach(function (o) {
        var b = G.el('button', 'ol-opt', judge, o[0]); b.type = 'button';
        b.onclick = function () {
          if (!cur) return; var right = SAYS[cur.m][cur.i] === FOOD[cur.i][0], ok = (o[1] === 1) === right;
          G.answer({ id: 'blind-' + cur.m + cur.i, q: 'آیا دوستت «' + FOOD[cur.i][0] + '» را درست شناخت؟ (' + (cur.m === 'c' ? 'بینی بسته' : 'بینی باز') + ')', ans: o[0], correct: right ? '✔ درست گفت' : '✘ اشتباه گفت', ok: ok, attempts: 1 });
          if (!ok) { M++; say(msg, false, 'دقّت کن! در ظرف ' + FA(cur.i + 1) + '، ' + FOOD[cur.i][0] + ' بود.'); return; }
          tb.querySelector('tr[data-i="' + cur.i + '"]').children[cur.m === 'c' ? 1 : 2].textContent = (right ? '✔ ' : '✘ ') + SAYS[cur.m][cur.i];
          done[cur.m + cur.i] = 1; cur = null; judge.style.display = 'none'; bub.g.setAttribute('opacity', 0);
          var n = Object.keys(done).length;
          if (n < 8) { say(msg, true, 'ثبت شد! ' + (n === 4 && done.c0 && done.c1 && done.c2 && done.c3 ? 'حالا «بینی باز» را انتخاب کن و دوباره امتحان کن.' : 'ظرف بعدی را امتحان کن.')); return; }
          say(msg, true, 'جدول کامل شد!');
          asks(w, G, [
            { id: 'easy', q: 'در کدام حالت مزه‌ها را راحت‌تر تشخیص دادیم؟', opts: ['با بینی باز', 'با بینی بسته', 'فرقی نداشت'], why: 'بینی هم در شناختن غذا کمک می‌کند؛ وقتی بینی باز است، بوی غذا هم به ما کمک می‌کند.' },
            { id: 'mix', q: 'با بینی بسته کدام دو خوردنی را با هم اشتباه گرفت؟', opts: ['سیب و سیب‌زمینی', 'خیار و هویج', 'هیچ‌کدام'], why: 'سیب و سیب‌زمینی بافت مشابهی دارند و بدون بو، تشخیصشان سخت است.' },
            { id: 'why', q: 'پس برای تشخیص غذاهای مختلف چه لازم است؟', opts: ['هم مزه و هم بوی غذا را حس کنیم', 'فقط غذا را ببینیم', 'فقط غذا را لمس کنیم'], why: 'زبان و بینی با هم کار می‌کنند؛ مزه و بو با هم غذا را به ما می‌شناسانند.' }
          ], function (k) { M += k; G.done(G.starsFor(M), 11, 11); again(w, G, start); });
        };
      });
      var w = G.el('div', '', root);
      loop(sv, function (t) { g.set(t, { talk: !!cur && ((t * 2) % 2) < 1 }); F.pop(hand, 154, 108, mode === 'c' ? 1 : .001); J.forEach(function (j, i) { j.g.setAttribute('opacity', done[mode + i] ? .45 : 1); }); });
    }
    start();
  }

  /* ═════════ ۳) آزمایشگاه سفر بو تا مغز (صفحهٔ ۵۸) ═════════ */
  function smellGame(root, G) {
    var M = { n: 0 };
    function start() {
      M.n = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> با لغزنده، گل را به بینی نزدیک کن تا بوی آن را <b>قوی</b> حس کنی.');
      var sv = sim(root, G, 640, 330, 'سر از پهلو، گل و بوسنج', 640);
      S(sv, 'rect', { width: 640, height: 330, fill: '#f3e5f5' });
      var h = headX(sv, { x: 150, y: 175, s: .9 }), fl = S(sv, 'g', {}); flower(fl, 0, 0, .7);
      var sc = scent(sv, 24, '#ab47bc'), m = meter(sv, 612, 40, 'بو', '#ab47bc'), D = 100, k = 0, passed = false;
      var w1 = G.el('div', '', root), msg = msgBox(root, G), h2 = G.el('div', '', root), h3 = G.el('div', '', root), w = G.el('div', '', root);
      slider(w1, G, { label: '🌹 فاصلهٔ گل از بینی', min: 2, max: 100, value: 100, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) { D = v; } });
      loop(sv, function (t) {
        k = 1 - (D - 2) / 98; var n = wp(h, 136, 32), fx = n[0] + 40 + (D - 2) * 2.6, fy = 160;
        tr(fl, fx, fy, 1);
        sc.forEach(function (d, i) { var p = ((t * .3) + i / sc.length) % 1, ang = i * 2.39, go = i < 2 + Math.round(k * 20); var x = go ? lerp(fx, n[0], p) : fx + Math.cos(ang) * p * 200, y = go ? lerp(fy, n[1], p) + Math.sin(p * 9 + i) * 8 : fy + Math.sin(ang) * p * 120; d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); op(d, Math.min(1, p * 5) * (1 - p) * 1.4); });
        m.set(.08 + k * .85); h.recL.setAttribute('opacity', k > .75 ? (.5 + .5 * Math.sin(t * 10)).toFixed(2) : 1);
        if (!passed && k > .85) { passed = true; say(msg, true, 'بوی گل قوی شد!'); part1q(); }
      });
      function part1q() {
        ask(h2, G, { id: 'near', q: 'چرا وقتی گل نزدیک‌تر است، بویش را قوی‌تر حس می‌کنیم؟', opts: ['ذرّه‌های بودار بیشتری وارد بینی می‌شوند', 'گل بزرگ‌تر می‌شود', 'چشم گل را بهتر می‌بیند'], why: 'ذرّه‌های بودار از گل در هوا پخش می‌شوند؛ هر چه نزدیک‌تر باشیم، تعداد بیشتری از آن‌ها به بینی می‌رسد.' }, function (ok) {
          if (!ok) M.n++;
          G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> روی بخش خواسته‌شده در شکل بزن.');
          var parts = { nose: [wp(h, 136, 34)[0], wp(h, 136, 34)[1], 22, 0, 60], rec: [wp(h, 78, -22)[0], wp(h, 78, -22)[1], 20, 30, 0], nerve: [wp(h, 64, -36)[0], wp(h, 64, -36)[1] - 8, 14, 60, -10], brain: [wp(h, 8, -84)[0], wp(h, 8, -84)[1], 34, 0, 0] };
          hunt(h2, G, sv, parts, G.shuffle([
            { k: 'nose', name: 'سوراخ بینی', q: 'ذرّه‌های بودار از کجا همراه هوا وارد می‌شوند؟', ok: 'هوا و ذرّه‌های بودار از سوراخ بینی وارد می‌شوند.' },
            { k: 'rec', name: 'گیرنده‌های بو', q: 'سلّول‌های گیرندهٔ بو کجا هستند؟', ok: 'گیرنده‌های بو در قسمت بالای بینی هستند.' },
            { k: 'nerve', name: 'عصب بویایی', q: 'پیام بو از کدام راه به مغز می‌رود؟', ok: 'عصب، پیام گیرنده‌ها را به مغز می‌برد.' },
            { k: 'brain', name: 'مغز', q: 'بو در کجا تشخیص داده می‌شود؟', ok: 'مغز بوهای مختلف را تشخیص می‌دهد.' }
          ]), M, part3);
        });
      }
      function part3() {
        G.el('p', 'ol-p', h3, '<b>بخش سوم:</b> سفر بو را به ترتیب بچین.');
        G.order(G.el('div', '', h3), {
          q: 'سفر بو',
          steps: ['ذرّه‌های بودار از گل در هوا پخش می‌شوند', 'ذرّه‌ها همراه هوا وارد بینی می‌شوند', 'ذرّه‌ها به سلّول‌های گیرندهٔ بالای بینی می‌رسند', 'گیرنده‌ها به مغز پیام می‌فرستند', 'مغز بو را تشخیص می‌دهد'],
          onDone: function (mm) {
            M.n += mm;
            asks(w, G, [{ id: 'see', q: 'چرا ذرّه‌های بودار را نمی‌بینیم؟', opts: ['چون بسیار ریزند', 'چون رنگ سیاه دارند', 'چون فقط شب پخش می‌شوند'], why: 'این ذرّه‌ها آن‌قدر کوچک‌اند که با چشم دیده نمی‌شوند، امّا بینی آن‌ها را حس می‌کند.' }],
              function (kk) { M.n += kk; G.done(G.starsFor(M.n), 10, 10); again(w, G, start); });
          }
        });
      }
    }
    start();
  }

  /* ═════════ ۴) بازی «بو خبر می‌دهد» (صفحهٔ ۵۸) ═════════ */
  function dangerGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> این بو خبر <b>خطر</b> می‌دهد یا یک <b>بوی خوش</b> است؟');
      var h1 = G.el('div', '', root), h2 = G.el('div', '', root), w = G.el('div', '', root);
      G.sort(h1, {
        q: 'این بو چه خبری می‌دهد؟',
        bins: [{ k: 'd', title: '⚠️ خبر خطر' }, { k: 'g', title: '😊 بوی خوش' }],
        items: [
          { t: '🔥 بوی گاز در آشپزخانه', k: 'd', why: 'درست! بوی گاز یعنی گاز نشت کرده است.' },
          { t: '🍳 بوی سوختن غذا در ماهیتابه', k: 'd', why: 'بوی سوختگی یعنی غذا روی آتش مانده و ممکن است آتش‌سوزی شود؛ این خبر خطر است.' },
          { t: '💨 بوی دود در خانه', k: 'd', why: 'دود نشانهٔ آتش است؛ بینی ما را از خطر آتش‌سوزی باخبر می‌کند.' },
          { t: '🥛 بوی ترشیدگی شیرِ مانده', k: 'd', why: 'درست! بوی بد غذای خراب‌شده می‌گوید آن را نخوریم.' },
          { t: '🌹 بوی گل در بوستان', k: 'g', why: 'بوی گل خوشایند است و خطری ندارد.' },
          { t: '🍞 بوی نان تازه', k: 'g', why: 'بوی نان تازه خوشایند است و اشتها را باز می‌کند.' },
          { t: '🌧️ بوی خاک باران‌خورده', k: 'g', why: 'بوی خاک پس از باران خوشایند است و نشانهٔ خطری نیست.' },
          { t: '🍲 بوی غذای خوش در خانه', k: 'g', why: 'بوی غذای خوب خبر خوشایندی است و خطری ندارد.' }
        ],
        onDone: function (m) {
          M += m;
          G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> بوی گاز به مشامت رسیده است! هر کار را در جعبهٔ درست بگذار.');
          G.sort(G.el('div', '', h2), {
            q: 'وقتی بوی گاز می‌آید',
            bins: [{ k: 'y', title: '✅ کار درست' }, { k: 'n', title: '⛔ کار خطرناک' }],
            items: [
              { t: '🪟 پنجره‌ها را باز کنیم', k: 'y', why: 'درست! هوای تازه گاز را بیرون می‌برد.' },
              { t: '📢 فوراً به بزرگ‌ترها خبر بدهیم', k: 'y', why: 'بزرگ‌ترها می‌دانند چه کنند؛ زود خبر دادن جلوی آتش‌سوزی را می‌گیرد.' },
              { t: '🚶 از آشپزخانه بیرون برویم', k: 'y', why: 'دور شدن از جای خطر، کار درست و امن است.' },
              { t: '💡 کلید برق را روشن کنیم', k: 'n', why: 'درست! جرقهٔ کلید برق ممکن است باعث آتش‌سوزی شود.' },
              { t: '🔥 کبریت یا فندک روشن کنیم', k: 'n', why: 'اگر گاز نشت کرده باشد، یک جرقه هم ممکن است آتش‌سوزی یا انفجار درست کند.' },
              { t: '😴 به بو توجّه نکنیم و بخوابیم', k: 'n', why: 'بو هشدار خطر است؛ بی‌توجّهی به آن ممکن است به آتش‌سوزی یا مسمومیت بینجامد.' }
            ],
            onDone: function (mm) {
              M += mm;
              asks(w, G, [
                { id: 'burnt', q: 'بوی سوختگی از آشپزخانه می‌آید. بینی چه خبری به ما می‌دهد؟', opts: ['غذا دارد می‌سوزد و ممکن است آتش‌سوزی شود', 'غذا خوشمزه شده است', 'باید پنجره را ببندیم'], why: 'بوی سوختگی نشانهٔ خطر است: غذا می‌سوزد و ممکن است آتش‌سوزی شود؛ باید زود به بزرگ‌ترها خبر داد.' },
                { id: 'guard', q: 'چرا می‌گوییم بینی نگهبان بدن است؟', opts: ['چون با بوها ما را از خطر باخبر می‌کند', 'چون جلوی صورت است', 'چون می‌تواند ببیند'], why: 'بینی بوی دود، گاز یا غذای فاسد را حس می‌کند و ما را پیش از آسیب از خطر باخبر می‌کند.' }
              ], function (k) { M += k; G.done(G.starsFor(M), 16, 16); again(w, G, start); });
            }
          });
        }
      });
    }
    start();
  }

  /* ═════════ ۵) بازی «ساختمان پوست» (صفحهٔ ۵۹) ═════════ */
  function skinGame(root, G) {
    var M = { n: 0 };
    function start() {
      M.n = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> این برش پوست است. روی بخشی که خواسته شده <b>بزن</b>.');
      var sv = sim(root, G, 760, 440, 'برش پوست برای پیدا کردن بخش‌ها', 640);
      S(sv, 'rect', { width: 760, height: 440, fill: '#fff8e1' });
      var X = 80, Y = 120, sk = skinBlock(sv, { w: 600 }); sk.place(X, Y, 1);
      var pt = function (k, r, dx, dy) { var q = sk.pts[k]; return [X + q[0], Y + q[1], r, dx || 0, dy || 0]; };
      var parts = { dead: pt('dead', 22, 0, 0), hair: pt('hair', 22), oil: pt('oil', 24, 40, 0), sweat: pt('sweat', 26, 0, 80), rec: pt('rec', 20), blood: pt('blood', 22, 0, 70) };
      var h2 = G.el('div', '', root), w = G.el('div', '', root);
      hunt(root, G, sv, parts, G.shuffle([
        { k: 'dead', name: 'سلّول‌های مرده', q: 'لایهٔ سلّول‌های مرده، رویی‌ترین لایهٔ پوست، کجاست؟', ok: 'سلّول‌های مرده روی پوست را می‌پوشانند.' },
        { k: 'hair', name: 'مو', q: 'مو کجاست؟', ok: 'مو از درون پوست بیرون می‌آید.' },
        { k: 'oil', name: 'غدّهٔ چربی', q: 'غدّهٔ چربی، که کنار مو است، کجاست؟', ok: 'غدّهٔ چربی پوست را چرب و نرم می‌کند.' },
        { k: 'sweat', name: 'غدّهٔ عرق', q: 'غدّهٔ عرق کجاست؟', ok: 'غدّهٔ عرق، عرق را به سطح پوست می‌فرستد.' },
        { k: 'rec', name: 'گیرنده', q: 'یک گیرندهٔ پوست را پیدا کن.', ok: 'گیرنده‌ها سرما، گرما و لمس را به مغز خبر می‌دهند.' },
        { k: 'blood', name: 'رگ خونی', q: 'رگ‌های خونی کجا هستند؟', ok: 'رگ‌ها به پوست خون می‌رسانند.' }
      ]), M, function () {
        G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> به پرسش‌ها جواب بده.');
        asks(w, G, [
          { id: 'oily', q: 'پوست ما چگونه چرب و نرم می‌شود؟', opts: ['غدّهٔ چربی، چربی می‌سازد', 'رگ‌ها چربی می‌سازند', 'مو چربی را از بیرون می‌گیرد'], why: 'در پوست غدّه‌های چربی هستند که چربی می‌سازند و پوست را نرم نگه می‌دارند.' },
          { id: 'wet', q: 'پوست ما چگونه مرطوب می‌شود؟', opts: ['غدّهٔ عرق، عرق را به سطح پوست می‌فرستد', 'سلّول‌های مرده آب می‌سازند', 'گیرنده‌ها آب می‌سازند'], why: 'غدّه‌های عرق، عرق را به سطح پوست می‌فرستند؛ عرق پوست را مرطوب و بدن را خنک می‌کند.' },
          { id: 'bug', q: 'وقتی کفشدوزکی روی دستمان راه می‌رود، چگونه باخبر می‌شویم؟', opts: ['گیرنده‌های پوست به مغز پیام می‌فرستند', 'غدّهٔ عرق به ما خبر می‌دهد', 'مو به چشم خبر می‌دهد'], why: 'در پوست گیرنده‌های لمسی هست که حرکت کفشدوزک را حس می‌کنند و از راه عصب به مغز خبر می‌دهند.' },
          { id: 'guard', q: 'پوست بدن را از چه چیزهایی محافظت می‌کند؟', opts: ['میکروب‌ها، سرما و گرما', 'فقط از نور', 'فقط از صدا'], why: 'پوست مثل یک لباس محافظ، جلوی ورود میکروب‌ها را می‌گیرد و بدن را از سرما و گرما نگه می‌دارد.' }
        ], function (k) { M.n += k; G.done(G.starsFor(M.n), 10, 10); again(w, G, start); });
      });
    }
    start();
  }

  /* ═════════ ۶) آزمایشگاه گیره‌ها روی دست (صفحه‌های ۶۰ و ۶۱) ═════════ */
  function clipsGame(root, G) {
    var M = 0;
    var AREAS = [{ k: 'back', t: '🤚 پشت دست', two: 99 }, { k: 'palm', t: '✋ کف دست', two: 8 }, { k: 'tip', t: '☝️ نوک انگشت', two: 2 }], GAPS = [2, 4, 6, 8, 10];
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'چشم‌های دوستت بسته است. بخش دست را انتخاب کن، بعد مقوّای یکی از فاصله‌ها را بزن تا نوک گیره‌ها را <b>آرام</b> روی دستش بگذاری. ببین در چند نقطه حس می‌کند و جدول را کامل کن. <b>⚠️ هشدار: نوک گیره را در پوست فرو نکن.</b>');
      var tb = G.el('div', 'bk-tw', root);
      tb.innerHTML = '<table class="bk-table bk-fit"><thead><tr><th>بخش دست</th>' + GAPS.map(function (g) { return '<th>' + FA(g) + ' میلی‌متر</th>'; }).join('') + '</tr></thead><tbody>' + AREAS.map(function (a) { return '<tr data-k="' + a.k + '"><td>' + esc(a.t) + '</td>' + GAPS.map(function () { return '<td></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      var cur = AREAS[0], pick = btns(root, G, AREAS.map(function (a) { return { t: a.t, on: function () { cur = a; drawHand(); } }; })); pick.set(0);
      var sv = sim(root, G, 640, 300, 'دست دوست و مقوّای گیره', 560);
      S(sv, 'rect', { width: 640, height: 300, fill: '#eceff1' }); S(sv, 'rect', { y: 230, width: 640, height: 70, fill: '#a1887f' });
      var hb = handShape(sv, {}), hp2 = handShape(sv, { palm: 1 });
      var card = S(sv, 'g', {}); S(card, 'rect', { x: -50, y: -40, width: 100, height: 30, rx: 4, fill: '#d7ccc8', stroke: '#8d6e63', 'stroke-width': 3 }); var pr = [S(card, 'line', { y1: -10, y2: 10, stroke: '#546e7a', 'stroke-width': 4, 'stroke-linecap': 'round' }), S(card, 'line', { y1: -10, y2: 10, stroke: '#546e7a', 'stroke-width': 4, 'stroke-linecap': 'round' })];
      var bub = bubble(sv, 500, 60, 170); bub.g.setAttribute('opacity', 0);
      var tgt = [0, 0], t0 = -9, gapNow = 2, clock = 0;
      function drawHand() {
        var tip = cur.k === 'tip';
        hb.place(320, 200, .95, tip ? 0 : 90); hp2.place(320, 200, .95, 90);
        hb.g.setAttribute('opacity', cur.k === 'palm' ? 0 : 1); hp2.g.setAttribute('opacity', cur.k === 'palm' ? 1 : 0);
        tgt = tip ? [320 - 16 * .95, 200 - 140 * .95 + 10] : [300, 200];
        bub.g.setAttribute('opacity', 0);
      }
      drawHand();
      var gb = G.el('div', 'ol-center', root), msg = msgBox(root, G), w = G.el('div', '', root), got = {};
      GAPS.forEach(function (gp) {
        var b = G.el('button', 'ol-btn ghost', gb, '📏 ' + FA(gp) + ' میلی‌متر'); b.type = 'button';
        b.onclick = function () {
          if (Object.keys(got).length >= 15) return;
          gapNow = gp; t0 = clock; var n = gp >= cur.two ? 2 : 1;
          setTimeout(function () { bub.set(n === 2 ? 'دو نقطه!' : 'یک نقطه'); F.pop(bub.g, 500, 60, 1); }, 650);
          var row = tb.querySelector('tr[data-k="' + cur.k + '"]'); row.children[GAPS.indexOf(gp) + 1].textContent = FA(n);
          got[cur.k + gp] = 1; var c = Object.keys(got).length;
          say(msg, true, cur.t + ' با فاصلهٔ ' + FA(gp) + ' میلی‌متر: ' + (n === 2 ? 'دو نقطه' : 'یک نقطه') + ' حس شد. (' + FA(c) + ' از ۱۵ خانهٔ جدول)');
          G.answer({ id: 'clip-' + cur.k + gp, q: 'گیره روی ' + cur.t + ' با فاصلهٔ ' + gp + ' میلی‌متر', ans: n + ' نقطه', correct: n + ' نقطه', ok: true, attempts: 1 });
          if (c === 15) setTimeout(finish, 300);
          else if (GAPS.every(function (g) { return got[cur.k + g]; })) say(msg, true, 'این ردیف کامل شد! حالا بخش دیگری از دست را انتخاب کن.');
        };
      });
      function finish() {
        say(msg, true, 'جدول کامل شد! حالا نتیجه بگیر.');
        asks(w, G, [
          { id: 'most', q: 'کدام بخش دست حسّاس‌تر است؟', opts: ['نوک انگشت', 'پشت دست', 'کف دست'], why: 'نوک انگشت‌ها گیرنده‌های لمسی بیشتری دارند؛ برای همین از همه حسّاس‌ترند.' },
          { id: 'less', q: 'هر چه فاصلهٔ گیره‌ها کمتر شود، چه می‌شود؟', opts: ['تعداد نقطه‌هایی که حس می‌کنیم کمتر می‌شود', 'نقطه‌های بیشتری حس می‌کنیم', 'هیچ تغییری نمی‌کند'], why: 'وقتی دو نقطه خیلی نزدیک باشند، پوست آن‌ها را از هم جدا تشخیص نمی‌دهد و یک نقطه حس می‌شود.' },
          { id: 'why', q: 'چرا نوک انگشت از همه حسّاس‌تر است؟', opts: ['چون گیرنده‌های لمسی بیشتری دارد', 'چون ناخن دارد', 'چون مو ندارد'], why: 'گیرنده‌های لمسی در نوک انگشت فشرده‌تر و بیشترند؛ پس جزئیات بیشتری حس می‌شود.' },
          { id: 'braille', q: 'چرا نابینایان خطّ بریل را با سرانگشت می‌خوانند؟', opts: ['سرانگشت نقطه‌های برجستهٔ ریز و نزدیک به هم را از هم تشخیص می‌دهد', 'چون کف دست خسته می‌شود', 'چون سرانگشت گرم‌تر است'], why: 'سرانگشت آن‌قدر حسّاس است که نقطه‌های برجستهٔ ریز و نزدیک به هم را جدا از هم حس می‌کند.' }
        ], function (k) { M += k; G.done(G.starsFor(M), 4, 4); again(w, G, start); });
      }
      loop(sv, function (t) {
        clock = t; var a = t - t0, d = a < .6 ? a / .6 : a < 1.6 ? 1 : Math.max(0, 1 - (a - 1.6) / .5);
        var half = gapNow * 2.4; tr(card, tgt[0], lerp(20, tgt[1] - 10, d)); pr[0].setAttribute('x1', -half); pr[0].setAttribute('x2', -half); pr[1].setAttribute('x1', half); pr[1].setAttribute('x2', half);
        op(card, a < 2.2 ? 1 : .35);
      });
    }
    start();
  }

  /* ═════════ ۷) بازی «مراقب پوستم هستم» (صفحهٔ ۶۲) ═════════ */
  function skincareGame(root, G) {
    var host = G.el('div', '', root), w = G.el('div', '', root), M = 0;
    G.sort(host, {
      q: 'این کار برای پوست خوب است یا بد؟',
      bins: [{ k: 'g', title: '✅ مراقبت از پوست' }, { k: 'b', title: '❌ آسیب به پوست' }],
      items: [
        { t: '🧼 شستن دست‌ها با آب و صابون', k: 'g', why: 'درست! شستن، میکروب‌ها و آلودگی را از پوست دور می‌کند.' },
        { t: '🛁 حمّام کردن و خوب خشک کردن پوست', k: 'g', why: 'حمّام عرق و میکروب را از پوست می‌شوید و خشک کردن جلوی ترک خوردن پوست را می‌گیرد.' },
        { t: '🧢 کلاه و کرم ضدّآفتاب در آفتاب شدید', k: 'g', why: 'کلاه و کرم ضدّآفتاب جلوی سوختن پوست در آفتاب تند را می‌گیرند.' },
        { t: '🧤 پوشیدن دستکش در سرما', k: 'g', why: 'دستکش پوست دست را از سرما حفظ می‌کند تا خشک و ترک‌خورده نشود.' },
        { t: '🩹 تمیز نگه داشتن زخم', k: 'g', why: 'زخمِ تمیز میکروب نمی‌گیرد و زودتر خوب می‌شود.' },
        { t: '💧 نوشیدن آب کافی و خوردن میوه و سبزی', k: 'g', why: 'آب و ویتامین‌های میوه و سبزی پوست را سالم و شاداب نگه می‌دارند.' },
        { t: '🧺 استفاده از حولهٔ دیگران', k: 'b', why: 'درست! میکروب‌ها با حولهٔ مشترک از یک نفر به دیگری می‌رسند.' },
        { t: '☀️ ساعت‌ها بازی در آفتاب تند بدون کلاه', k: 'b', why: 'آفتاب تند و طولانی پوست را می‌سوزاند و به آن آسیب می‌زند.' },
        { t: '💅 خاراندن زخم با ناخن کثیف', k: 'b', why: 'زیر ناخنِ کثیف میکروب هست؛ خاراندن، زخم را عفونی می‌کند.' },
        { t: '❄️ بیرون رفتن در برف با دست‌های خیس', k: 'b', why: 'دست خیس در سرما زود سرد و ترک‌خورده می‌شود.' }
      ],
      onDone: function (m) {
        M = m;
        asks(w, G, [
          { id: 'sun', q: 'در آفتاب شدید برای مراقبت از پوست چه کنیم؟', opts: ['کلاه بگذاریم و کرم ضدّآفتاب بزنیم', 'بیشتر در آفتاب بمانیم', 'دستکش بپوشیم'], why: 'آفتاب تند پوست را می‌سوزاند؛ کلاه و کرم ضدّآفتاب جلوی آسیب را می‌گیرند.' },
          { id: 'cold', q: 'در هوای سرد برای مراقبت از پوست دست چه کنیم؟', opts: ['دستکش بپوشیم و دست‌ها را خشک نگه داریم', 'دست‌ها را خیس نگه داریم', 'کرم ضدّآفتاب بزنیم'], why: 'سرما و رطوبت پوست دست را خشک و ترک‌خورده می‌کند؛ دستکش و خشک نگه داشتن دست‌ها از آن مراقبت می‌کند.' }
        ], function (k) { M += k; G.done(G.starsFor(M), 12, 12); again(w, G, function () { root.innerHTML = ''; skincareGame(root, G); }); });
      }
    });
  }

  /* ═════════ ۸) بازی پایانی «پنج خبررسان بدن» ═════════ */
  function sensesGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> کدام خبررسان بدن این خبر را به مغز می‌رساند؟');
      var h1 = G.el('div', '', root), h2 = G.el('div', '', root), w = G.el('div', '', root);
      G.sort(h1, {
        q: 'این خبر را کدام اندام می‌گیرد؟',
        bins: [{ k: 't', title: '👅 زبان' }, { k: 'n', title: '👃 بینی' }, { k: 's', title: '✋ پوست' }],
        items: [
          { t: '🧂 شوری نمک', k: 't', why: 'درست! برجستگی‌های زبان مزه را می‌گیرند.' },
          { t: '🍯 شیرینی عسل', k: 't', why: 'شیرینی یک مزه است و مزه را زبان حس می‌کند.' },
          { t: '🌰 تلخی پوست گردو', k: 't', why: 'تلخی هم یکی از مزه‌هاست که زبان آن را حس می‌کند.' },
          { t: '🔥 بوی نشت گاز', k: 'n', why: 'درست! گیرنده‌های بالای بینی بو را می‌گیرند.' },
          { t: '🍞 بوی نان تازه', k: 'n', why: 'بو را بینی حس می‌کند، نه زبان.' },
          { t: '🌧️ بوی خاک باران‌خورده', k: 'n', why: 'ذرّه‌های بودار خاک به بینی می‌رسند و بینی بو را حس می‌کند.' },
          { t: '❄️ سرمای برف', k: 's', why: 'درست! گیرنده‌های پوست سرما را خبر می‌دهند.' },
          { t: '🐞 راه رفتن کفشدوزک روی دست', k: 's', why: 'گیرنده‌های لمسی پوست حرکت کفشدوزک را حس می‌کنند.' },
          { t: '⠿ نقطه‌های خطّ بریل', k: 's', why: 'نقطه‌های برجستهٔ بریل را پوستِ سرانگشت با لمس کردن حس می‌کند.' }
        ],
        onDone: function (m) {
          M += m;
          G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> جاهای خالی خلاصهٔ درس را پر کن.');
          G.blanks(G.el('div', '', h2), {
            text: 'برای چشیدن، ذرّه‌های غذا در [[بزاق]] حل می‌شوند و برجستگی‌های زبان از راه عصب [[چشایی]] به مغز پیام می‌دهند. ذرّه‌های [[بودار]] همراه هوا به گیرنده‌های [[بالای]] بینی می‌رسند. پوست [[گیرنده‌های]] گوناگونی دارد و [[نوک انگشت]] از همه حسّاس‌تر است.',
            extra: ['بینایی', 'پایین', 'پشت دست'],
            onDone: function (mm) {
              M += mm;
              asks(w, G, [
                { id: 'both', q: 'برای شناختن مزهٔ غذا کدام دو خبررسان با هم کار می‌کنند؟', opts: ['زبان و بینی', 'چشم و گوش', 'پوست و گوش'], why: 'زبان مزه را و بینی بو را حس می‌کند؛ این دو با هم غذا را به ما می‌شناسانند.' },
                { id: 'all', q: 'همهٔ خبررسان‌های بدن خبرها را به کجا می‌فرستند؟', opts: ['از راه عصب به مغز', 'به قلب', 'به معده'], why: 'چشم، گوش، زبان، بینی و پوست پیام‌هایشان را از راه عصب‌ها به مغز می‌فرستند و مغز آن‌ها را می‌فهمد.' }
              ], function (k) { M += k; G.done(G.starsFor(M), 17, 17); again(w, G, start); });
            }
          });
        }
      });
    }
    start();
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'taste', tab: '🍞 نان و شیر', title: 'آزمایشگاه «نان و شیر روی زبان» (صفحه‌های ۵۴ و ۵۵)', intro: 'نان و شیر را روی زبان آزمایش کن و راه مزه را تا مغز بچین.', mount: tasteGame },
      { id: 'flavor', tab: '🤏 بینی بسته', title: 'آزمایشگاه «چشیدن با بینی بسته» (صفحه‌های ۵۶ و ۵۷)', intro: 'خوردنی‌ها را با بینی بسته و باز به دوستت بچشان و جدول را پر کن.', mount: flavorGame },
      { id: 'smell', tab: '🌹 سفر بو', title: 'آزمایشگاه «سفر بو تا مغز» (صفحهٔ ۵۸)', intro: 'گل را نزدیک بینی بیاور، بخش‌ها را پیدا کن و سفر بو را بچین.', mount: smellGame },
      { id: 'danger', tab: '⚠️ بوی خطر', title: 'بازی «بو خبر می‌دهد» (صفحهٔ ۵۸)', intro: 'بوهای خطر را بشناس و بگو هنگام بوی گاز چه باید کرد.', mount: dangerGame },
      { id: 'skin', tab: '🔬 برش پوست', title: 'بازی «ساختمان پوست» (صفحهٔ ۵۹)', intro: 'بخش‌های پوست را روی برش پیدا کن.', mount: skinGame },
      { id: 'clips', tab: '📎 گیره‌ها', title: 'آزمایشگاه «گیره‌ها روی دست» (صفحه‌های ۶۰ و ۶۱)', intro: 'با گیره‌ها حسّاس‌ترین بخش دست را کشف کن.', mount: clipsGame },
      { id: 'skincare', tab: '🧴 مراقبت از پوست', title: 'بازی «مراقب پوستم هستم» (صفحهٔ ۶۲)', intro: 'کارهای خوب و بد برای پوست را جدا کن.', mount: skincareGame },
      { id: 'senses', tab: '🏆 پنج خبررسان', title: 'بازی پایانی «پنج خبررسان بدن»', intro: 'هر خبر را به خبررسان درستش برسان و خلاصهٔ درس را کامل کن.', mount: sensesGame }
    ]
  });
})();
