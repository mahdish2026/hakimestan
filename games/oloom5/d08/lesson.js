/* مدرسهٔ علوم پنجم — درس ۸: کارها آسان می‌شود (۱) — اهرم (صفحه‌های ۶۳ تا ۶۸)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 8)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم.
   شخصیت‌ها مثل کتاب: فراز و نوید و بچّه‌های پارک پسرند. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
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


  function boy(sv, x, y, o) { o = o || {}; o.shirt = o.shirt || '#283593'; o.pants = o.pants || '#1a237e'; return F.kid(sv, x, y, o); }
  /* حباب گفت‌وگو: set(متن) */
  function bubble(sv, x, y, w) {
    var g = S(sv, 'g', {}); w = w || 170;
    S(g, 'path', { d: 'M' + (-w / 2) + ' -30 H' + (w / 2) + ' V22 H18 L-2 46 L-4 22 H' + (-w / 2) + ' Z', fill: '#fff', stroke: '#455a64', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    var t = F.text(g, 0, 4, '', { size: 21, fill: '#263238' });
    tr(g, x, y);
    return { g: g, set: function (s) { t.textContent = s; } };
  }

  /* ═════════════ ابزار طراحی درس ۸ ═════════════ */
  var RED = '#e53935', YEL = '#fdd835', BLU = '#1e88e5', SKIN = '#f6c79f', SKIND = '#c98d64';
  var cm = function (v) { return FA(String(Math.round(v * 10) / 10).replace('.', '/')); };
  function rot(x, y, a) { var r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; }
  function tilt(tq, maxA, sens) { var x = tq / (sens || 4); var e = Math.exp(2 * Math.max(-20, Math.min(20, x))); return maxA * (e - 1) / (e + 1); }
  function dotMark(parent, x, y, col, r) { return S(parent, 'circle', { cx: x, cy: y, r: r || 11, fill: col, stroke: '#fff', 'stroke-width': 3.5 }); }
  function legend(sv, y) {   /* رمز رنگ‌های کتاب: قرمز تکیه‌گاه، زرد جسم، آبی نیرو */
    var g = S(sv, 'g', {});
    [[RED, 'تکیه‌گاه', 560], [YEL, 'جسم', 380], [BLU, 'نیرو', 200]].forEach(function (p) { dotMark(g, p[2] + 58, y, p[0], 12); F.text(g, p[2] + 40, y + 8, p[1], { size: 22, anchor: 'start', fill: '#263238' }); });
    return g;
  }

  /* ───────── پسرِ نشسته روی الاکلنگ؛ رو به +x. o: {s, shirt, pants, hair, wide} ───────── */
  function seatedBoy(parent, o) {
    o = o || {}; var g = S(parent, 'g', {}), inner = S(g, 'g', {}), w = o.wide ? 19 : 14;
    var shin = S(inner, 'g', {});
    S(shin, 'rect', { x: -6, y: 0, width: 13, height: 36, rx: 6, fill: o.pants || '#37474f' }); S(shin, 'ellipse', { cx: 6, cy: 38, rx: 11, ry: 6, fill: '#263238' });
    S(inner, 'rect', { x: -6, y: -17, width: 40, height: 15, rx: 7, fill: o.pants || '#37474f' });
    S(inner, 'path', { d: 'M' + (-w) + ' -4 Q' + (-w - 2) + ' -50 ' + (-w + 4) + ' -58 H' + (w - 4) + ' Q' + (w + 2) + ' -50 ' + w + ' -4 Z', fill: o.shirt || '#1e88e5' });
    var arm = S(inner, 'g', {}); S(arm, 'rect', { x: -5, y: -6, width: 34, height: 12, rx: 6, fill: o.shirt || '#1e88e5' }); S(arm, 'circle', { cx: 31, cy: 0, r: 7, fill: SKIN });
    var head = S(inner, 'g', {});
    S(head, 'circle', { cx: 2, cy: -80, r: 21, fill: SKIN, stroke: SKIND, 'stroke-width': 1.5 });
    S(head, 'path', { d: 'M-19 -80 Q-22 -106 2 -104 Q24 -106 23 -84 Q16 -96 2 -94 Q-8 -98 -19 -80 Z', fill: o.hair || '#4e342e' });
    var eye = S(head, 'ellipse', { cx: 13, cy: -82, rx: 3, ry: 4, fill: '#2b1a10' });
    var mouth = S(head, 'path', { d: 'M10 -70 Q15 -67 19 -71', stroke: '#8d2a1f', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' });
    S(head, 'circle', { cx: 8, cy: -74, r: 4, fill: '#ff8a80', opacity: .4 });
    var s = o.s || 1;
    return { g: g, place: function (x, y, flip) { g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (flip ? -s : s) + ' ' + s + ')'); },
      set: function (t, p) {
        p = p || {}; var k = p.kick ? Math.sin(t * 7) * 22 : 0;
        shin.setAttribute('transform', 'translate(32 -10) rotate(' + (-8 + k).toFixed(1) + ')');
        arm.setAttribute('transform', 'translate(2 -48) rotate(' + (p.wave ? -60 + Math.sin(t * 8) * 20 : 18) + ')');
        head.setAttribute('transform', 'rotate(' + (Math.sin(t * 1.4 + (o.ph || 0)) * 3).toFixed(1) + ' 2 -60)');
        var bl = ((t * .3 + (o.ph || 0)) % 1) < .05 ? .15 : 1; eye.setAttribute('ry', (4 * bl).toFixed(2));
        mouth.setAttribute('d', p.sad ? 'M10 -68 Q15 -72 19 -68' : p.talk ? 'M10 -71 Q15 ' + (-66 + Math.abs(Math.sin(t * 14)) * 4).toFixed(1) + ' 19 -71' : 'M10 -71 Q15 -66 19 -71');
      } };
  }

  /* ───────── الاکلنگ پارک (آبی با صندلی نارنجی مثل عکس کتاب) ─────────
     unit = فاصلهٔ هر پله از وسط تخته؛ riders: [{m, pos(+راست/−چپ), boy}] ؛ fx = جابه‌جایی تکیه‌گاه (به پله) */
  function seesaw(sv, o) {
    o = o || {}; var cx = o.x || 380, cy = o.y || 318, unit = o.unit || 56, half = unit * 5 + 26, gy = o.gy || 420;
    var stand = S(sv, 'g', {});
    S(stand, 'path', { d: 'M-46 ' + (gy - cy) + ' L-8 0 L8 0 L46 ' + (gy - cy) + ' L32 ' + (gy - cy) + ' L0 16 L-32 ' + (gy - cy) + ' Z', fill: '#1565c0', stroke: '#0d47a1', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    S(stand, 'circle', { r: 10, fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 3 });
    var pl = S(sv, 'g', {}), inner = S(pl, 'g', {});
    S(inner, 'rect', { x: -half, y: -8, width: half * 2, height: 16, rx: 7, fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 3 });
    [-1, 1].forEach(function (sd) {
      S(inner, 'rect', { x: sd * (half - 18) - 44, y: -14, width: 88, height: 10, rx: 5, fill: '#ff7043', stroke: '#d84315', 'stroke-width': 2 });
      S(inner, 'path', { d: 'M' + (sd * (half - 92)) + ' -8 V-46 H' + (sd * (half - 80)), stroke: '#1565c0', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    });
    for (var i = -5; i <= 5; i++) if (i) S(inner, 'circle', { cx: i * unit, cy: 0, r: 3.2, fill: '#bbdefb' });
    var riders = S(inner, 'g', {});
    function place(fx, a) {
      var px = cx + (fx || 0) * unit; stand.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + cy + ')');
      pl.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + cy + ') rotate(' + a.toFixed(2) + ')');
      inner.setAttribute('transform', 'translate(' + (-(fx || 0) * unit).toFixed(1) + ' 0)');
    }
    var api = { unit: unit, riders: riders, maxA: o.maxA || 12, place: place,
      seat: function (b, pos) { b.place(pos * unit, -8, pos > 0); },
      torque: function (list, fx) { return list.reduce(function (s, r) { return s + r.m * (r.pos - (fx || 0)); }, 0); },
      angle: function (list, fx) { return tilt(api.torque(list, fx), api.maxA, o.sens || 6); } };
    place(0, 0);
    return api;
  }
  function park(sv) {
    skyRect(sv, '#b3e5fc', '#e1f5fe'); F.cloud(sv, 160, 80, .55); F.cloud(sv, 600, 60, .4);
    [60, 150, 640, 720].forEach(function (x, i) { S(sv, 'rect', { x: x - 7, y: 220, width: 14, height: 200, fill: '#6d4c41' }); S(sv, 'circle', { cx: x, cy: 200 - (i % 2) * 14, r: 62, fill: i % 2 ? '#66bb6a' : '#43a047' }); });
    S(sv, 'rect', { x: 0, y: 300, width: 760, height: 40, fill: '#ef6c00', opacity: .55 });
    ground(sv, 420, '#bcaaa4', '#a1887f');
  }

  /* ───────── آزمایشگاه خط‌کش روی پاک‌کن (۱ سانتی‌متر = ۱۲ پیکسل) ───────── */
  function cupG(sv) {
    var g = S(sv, 'g', {}), stuff = S(g, 'g', {});
    S(g, 'path', { d: 'M-22 0 L22 0 L30 -66 L-30 -66 Z', fill: 'rgba(255,255,255,.45)', stroke: '#90a4ae', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    S(g, 'ellipse', { cx: 0, cy: -66, rx: 30, ry: 5, fill: 'none', stroke: '#90a4ae', 'stroke-width': 3 });
    var kind = '', n = -1;
    function clear() { while (stuff.firstChild) stuff.removeChild(stuff.firstChild); }
    function clipEl(i) {
      var c = S(stuff, 'g', {}), cols = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043'];
      S(c, 'rect', { x: -9, y: -3.5, width: 18, height: 7, rx: 3.5, fill: 'none', stroke: cols[i % 6], 'stroke-width': 2.6 });
      var col = i % 4, row = Math.floor(i / 4); tr(c, -13 + col * 9 + (row % 2) * 4, -6 - row * 6.5, 1, ((i * 47) % 50) - 25);
      return c;
    }
    return { g: g,
      clips: function (k) { k = Math.max(0, Math.round(k)); if (kind === 'clips' && n === k) return; kind = 'clips'; n = k; clear(); for (var i = 0; i < k; i++) clipEl(i); },
      doll: function (big) { if (kind === 'doll' + big) return; kind = 'doll' + big; clear(); var s = big ? 1.12 : .82, d = S(stuff, 'g', { transform: 'translate(0 -4) scale(' + s + ')' }), c = big ? '#c58b4e' : '#f3d9a4', cd = big ? '#8d5a2b' : '#c9a66b';
        S(d, 'ellipse', { cx: 0, cy: -20, rx: 17, ry: 19, fill: c, stroke: cd, 'stroke-width': 2 }); S(d, 'circle', { cx: 0, cy: -50, r: 15, fill: c, stroke: cd, 'stroke-width': 2 });
        S(d, 'circle', { cx: -12, cy: -62, r: 6, fill: c, stroke: cd, 'stroke-width': 2 }); S(d, 'circle', { cx: 12, cy: -62, r: 6, fill: c, stroke: cd, 'stroke-width': 2 });
        S(d, 'circle', { cx: -5, cy: -52, r: 2, fill: '#3e2723' }); S(d, 'circle', { cx: 5, cy: -52, r: 2, fill: '#3e2723' }); S(d, 'ellipse', { cx: 0, cy: -45, rx: 4, ry: 3, fill: '#5d4037' });
        if (big) S(d, 'rect', { x: -15, y: -36, width: 30, height: 7, rx: 3, fill: '#c62828' }); },
      obj: function (k) { if (kind === k) return; kind = k; clear();
        if (k === 'sharp') { S(stuff, 'rect', { x: -14, y: -24, width: 28, height: 22, rx: 4, fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 2 }); S(stuff, 'circle', { cx: 0, cy: -13, r: 5, fill: '#0d47a1' }); }
        else if (k === 'eraser') { S(stuff, 'rect', { x: -18, y: -18, width: 36, height: 16, rx: 3, fill: '#ec407a', stroke: '#ad1457', 'stroke-width': 2 }); S(stuff, 'rect', { x: -18, y: -18, width: 14, height: 16, rx: 3, fill: '#37474f' }); }
        else if (k === 'pencil') { S(stuff, 'path', { d: 'M-24 -10 L16 -10 L26 -6 L16 -2 L-24 -2 Z', fill: '#ffca28', stroke: '#f57f17', 'stroke-width': 2 }); } },
      empty: function () { kind = ''; n = -1; clear(); } };
  }
  function rulerLab(sv, o) {
    o = o || {}; var px = 380, top = o.top || 312, k = 12;
    if (!o.noBg) { skyRect(sv, '#eceff1', '#cfd8dc'); S(sv, 'rect', { y: 352, width: 760, height: 176, fill: '#d7b98e' }); S(sv, 'rect', { y: 352, width: 760, height: 8, fill: '#b08d5f' }); }
    var er = S(sv, 'g', {}); S(er, 'rect', { x: -30, y: top + 6, width: 60, height: 352 - top - 6, rx: 4, fill: '#283593', stroke: '#1a237e', 'stroke-width': 2 }); S(er, 'rect', { x: -30, y: top + 6, width: 60, height: 10, fill: '#5c6bc0' });
    tr(er, px, 0);
    var ru = S(sv, 'g', {});
    S(ru, 'rect', { x: -300, y: -7, width: 600, height: 14, rx: 2, fill: 'rgba(129,212,250,.75)', stroke: '#0288d1', 'stroke-width': 2 });
    for (var c = 0; c <= 50; c++) S(ru, 'line', { x1: -300 + c * k, y1: -7, x2: -300 + c * k, y2: c % 5 ? -2 : 3, stroke: '#01579b', 'stroke-width': c % 5 ? 1 : 1.6 });
    var cups = [cupG(sv), cupG(sv)], dims = S(sv, 'g', {}), dl = [];
    [0, 1].forEach(function () { var a = arrow(dims, '#5d4037', 2.5), t = F.text(dims, 0, 0, '', { size: 18, fill: '#4e342e', stroke: '#fff', sw: 4 }); dl.push({ a: a, t: t }); });
    var api = { cups: cups, k: k, px: px, top: top, eraser: er, ruler: ru, ang: 0,
      /* L و R: {d (سانتی‌متر از تکیه‌گاه), m (جرم)}؛ زاویه از گشتاور */
      set: function (L, R, opt) {
        opt = opt || {};
        var tq = (R ? R.m * R.d : 0) - (L ? L.m * L.d : 0), a = opt.a != null ? opt.a : tilt(tq, opt.maxA || 7.5, opt.sens || 3);
        api.ang = a; tr(ru, px, top, 1, a);
        [[L, -1, 0], [R, 1, 1]].forEach(function (p) {
          var c = cups[p[2]]; if (!p[0]) { c.g.setAttribute('opacity', 0); dl[p[2]].a.setAttribute('d', ''); dl[p[2]].t.textContent = ''; return; }
          var w = rot(p[1] * p[0].d * k, -7, a); c.g.setAttribute('opacity', p[0].op == null ? 1 : p[0].op); tr(c.g, px + w[0], top + w[1] + (p[0].lift || 0));
          if (opt.dims) { var y = 340 + (p[2] ? 0 : 0), x2 = px + p[1] * p[0].d * k; setArrow(dl[p[2]].a, px, y, x2, y); dl[p[2]].t.setAttribute('x', ((px + x2) / 2).toFixed(1)); dl[p[2]].t.setAttribute('y', (y - 8)); dl[p[2]].t.textContent = cm(p[0].d) + ' سانتی‌متر'; }
          else { dl[p[2]].a.setAttribute('d', ''); dl[p[2]].t.textContent = ''; }
        });
        return a;
      } };
    return api;
  }

  /* ───────── دیلم: میله، سنگ و تکیه‌گاه (۱۲ پله؛ سنگ روی پلهٔ ۰، دست روی پلهٔ ۱۲) ───────── */
  function crowbar(sv, o) {
    o = o || {}; var x0 = 170, x1 = 690, gy = 400, ph = 28, st = (x1 - x0) / 12;
    var rock = S(sv, 'g', {}); S(rock, 'path', { d: 'M-80 0 Q-92 -60 -40 -84 Q10 -104 56 -78 Q92 -54 80 0 Z', fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 4 }); S(rock, 'path', { d: 'M-40 -60 Q-20 -70 0 -62 M20 -40 Q40 -46 52 -30', stroke: '#607d8b', 'stroke-width': 3, fill: 'none' });
    var fl = S(sv, 'g', {}); S(fl, 'path', { d: 'M-24 0 Q-26 -' + ph + ' 0 -' + ph + ' Q26 -' + ph + ' 24 0 Z', fill: '#a1887f', stroke: '#6d4c41', 'stroke-width': 3 });
    var bar = S(sv, 'line', { stroke: '#8d6e63', 'stroke-width': 13, 'stroke-linecap': 'round' });
    var fArr = arrow(sv, BLU, 6), lab = F.pill(sv, 0, 0, '', { size: 20, fill: '#0d47a1', stroke: '#90caf9' });
    var api = { st: st, gy: gy, rock: rock,
      /* p = پلهٔ تکیه‌گاه (از سنگ)، lift = ۰..۱، force = عدد نیرو برای پیکان */
      set: function (p, lift, force, showLab) {
        var fx = x0 + p * st, py = gy - ph, a = -lift * 9;   /* زاویهٔ میله دور تکیه‌گاه */
        var L = rot(x0 - fx, 0, a), R = rot(x1 - fx, 0, a);
        tr(fl, fx, gy);
        bar.setAttribute('x1', (fx + L[0]).toFixed(1)); bar.setAttribute('y1', (py + L[1]).toFixed(1)); bar.setAttribute('x2', (fx + R[0]).toFixed(1)); bar.setAttribute('y2', (py + R[1]).toFixed(1));
        tr(rock, x0 - 20, gy + Math.min(0, L[1]) * 1.0);
        var ex = fx + R[0], ey = py + R[1], len = 26 + Math.min(120, (force || 0) * 1.6);
        setArrow(fArr, ex, ey - len - 8, ex, ey - 8);
        if (showLab) { lab.setText('نیروی لازم: ' + FA(Math.round(force))); F.pop(lab.g, Math.min(640, ex - 40), Math.max(60, ey - len - 34), 1); } else lab.g.setAttribute('opacity', 0);
        return { ex: ex, ey: ey };
      },
      need: function (W, p) { return W * p / (12 - p); } };
    return api;
  }

  /* ───────── ابزارها (رو به چپ؛ نقطه‌ها: f تکیه‌گاه، l جسم، e نیرو) ───────── */
  function toolG(parent, kind, k) {
    var g = S(parent, 'g', {}); k = k || 0;   /* k = ۰..۱ میزان فشردن */
    var P = {};
    if (kind === 'scissors') {
      var an = 9 * (1 - k);
      [-1, 1].forEach(function (sd) {
        var h = S(g, 'g', { transform: 'rotate(' + (sd * an) + ')' });
        S(h, 'path', { d: 'M12 0 L-168 ' + (sd * 2) + ' L-168 ' + (sd * 7) + ' L12 ' + (sd * 9) + ' Z', fill: '#cfd8dc', stroke: '#78909c', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
        S(h, 'path', { d: 'M12 ' + (sd * 4) + ' L66 ' + (sd * 20), stroke: '#e64a19', 'stroke-width': 11, 'stroke-linecap': 'round' });
        S(h, 'ellipse', { cx: 98, cy: sd * 28, rx: 30, ry: 18, fill: 'none', stroke: '#e64a19', 'stroke-width': 10 });
      });
      S(g, 'circle', { r: 7, fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 2.5 });
      P = { f: [0, 0], l: [-90, 0], e: [98, -28] };
    } else if (kind === 'pliers') {
      var ap = 7 * (1 - k);
      [-1, 1].forEach(function (sd) {
        var h = S(g, 'g', { transform: 'rotate(' + (sd * ap) + ')' });
        S(h, 'path', { d: 'M8 0 L-70 ' + (sd * 2) + ' Q-80 ' + (sd * 8) + ' -70 ' + (sd * 13) + ' L8 ' + (sd * 14) + ' Z', fill: '#b0bec5', stroke: '#607d8b', 'stroke-width': 2.5 });
        S(h, 'path', { d: 'M10 ' + (sd * 8) + ' Q60 ' + (sd * 18) + ' 150 ' + (sd * 30), stroke: '#c62828', 'stroke-width': 16, 'stroke-linecap': 'round', fill: 'none' });
      });
      S(g, 'circle', { r: 8, fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 2.5 });
      P = { f: [0, 0], l: [-60, 0], e: [120, -26] };
    } else if (kind === 'nut') {
      var sp = 26 * (1 - k * .45);
      S(g, 'circle', { cx: -78, cy: 0, r: 15 + 0 * k, fill: '#a1662f', stroke: '#6d4c41', 'stroke-width': 3 });
      [-1, 1].forEach(function (sd) { S(g, 'path', { d: 'M-150 0 Q-80 ' + (sd * (sp - 6)) + ' 150 ' + (sd * sp), stroke: '#d84315', 'stroke-width': 13, 'stroke-linecap': 'round', fill: 'none' }); });
      S(g, 'circle', { cx: -150, cy: 0, r: 10, fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 3 });
      P = { f: [-150, 0], l: [-78, 0], e: [120, -22] };
    } else if (kind === 'stapler') {
      S(g, 'rect', { x: -160, y: 18, width: 320, height: 16, rx: 7, fill: '#37474f' });
      S(g, 'rect', { x: 120, y: 12, width: 34, height: 6, fill: '#eceff1' });
      var top = S(g, 'g', { transform: 'rotate(' + (-6 * (1 - k)) + ' -140 10)' });
      S(top, 'path', { d: 'M-150 2 Q-150 -18 -120 -20 L140 -16 Q160 -14 158 4 L150 12 L-150 14 Z', fill: '#e53935', stroke: '#b71c1c', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      S(g, 'circle', { cx: -140, cy: 10, r: 7, fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 2.5 });
      P = { f: [-140, 10], l: [136, 12], e: [10, -20] };
    } else if (kind === 'tweezers') {
      var tw = 12 * (1 - k);
      [-1, 1].forEach(function (sd) { S(g, 'path', { d: 'M150 0 Q20 ' + (sd * (tw + 8)) + ' -150 ' + (sd * (tw * .2 + 1)), stroke: '#90a4ae', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }); });
      S(g, 'circle', { cx: 150, cy: 0, r: 8, fill: '#78909c' });
      P = { f: [150, 0], l: [-146, 0], e: [10, -16] };
    } else if (kind === 'hammer') {
      S(g, 'rect', { x: -170, y: 14, width: 260, height: 40, rx: 4, fill: '#d7a86e', stroke: '#a1774a', 'stroke-width': 3 });
      var hm = S(g, 'g', { transform: 'rotate(' + (-16 * k) + ' 0 14)' });
      S(hm, 'path', { d: 'M0 4 L170 -110', stroke: '#8d6e63', 'stroke-width': 16, 'stroke-linecap': 'round' });
      S(hm, 'path', { d: 'M-50 -10 Q-30 -26 -4 -16 L30 -16 L30 14 L-4 14 Q-20 0 -50 -10 Z', fill: '#78909c', stroke: '#455a64', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      S(g, 'path', { d: 'M-44 ' + (14 - 30 * k) + ' V' + (60 - 30 * k), stroke: '#455a64', 'stroke-width': 5 });
      P = { f: [8, 14], l: [-44, -8], e: [160, -104] };
    } else if (kind === 'barrow') {
      S(g, 'path', { d: 'M-130 -30 L80 -30 L60 24 L-104 24 Z', fill: '#43a047', stroke: '#1b5e20', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      for (var b = 0; b < 4; b++) S(g, 'rect', { x: -110 + b * 44, y: -56, width: 40, height: 26, rx: 3, fill: '#d84315', stroke: '#bf360c', 'stroke-width': 2 });
      S(g, 'path', { d: 'M-150 40 L-104 20 M50 20 L190 0', stroke: '#5d4037', 'stroke-width': 9, 'stroke-linecap': 'round' });
      S(g, 'path', { d: 'M40 24 L48 60', stroke: '#5d4037', 'stroke-width': 7, 'stroke-linecap': 'round' });
      S(g, 'circle', { cx: -150, cy: 40, r: 30, fill: '#37474f', stroke: '#263238', 'stroke-width': 4 }); S(g, 'circle', { cx: -150, cy: 40, r: 7, fill: '#b0bec5' });
      P = { f: [-150, 40], l: [-24, -40], e: [184, 2] };
    } else if (kind === 'opener') {
      S(g, 'path', { d: 'M-150 120 L-150 10 Q-150 -10 -136 -20 L-128 -40 L-92 -40 L-84 -20 Q-70 -10 -70 10 L-70 120 Z', fill: '#81c784', stroke: '#2e7d32', 'stroke-width': 3, opacity: .9 });
      S(g, 'rect', { x: -134, y: -50, width: 48, height: 12, rx: 3, fill: '#ffca28', stroke: '#f57f17', 'stroke-width': 2 });
      var op1 = S(g, 'g', { transform: 'rotate(' + (-12 * k) + ' -140 -54)' });
      S(op1, 'path', { d: 'M-150 -62 Q-150 -48 -136 -48 L-96 -40 L150 -48 Q162 -48 162 -60 Q162 -72 150 -72 L-96 -64 Q-120 -76 -150 -62 Z', fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 3 });
      P = { f: [-140, -60], l: [-96, -44], e: [140, -60] };
    } else if (kind === 'scale') {
      S(g, 'path', { d: 'M-40 90 H40 L10 70 V-60 H-10 V70 Z', fill: '#bf9b30', stroke: '#8d6e1f', 'stroke-width': 3 });
      var bm = S(g, 'g', { transform: 'translate(0 -60) rotate(' + (6 * Math.sin(k * 6.28)) + ')' });
      S(bm, 'rect', { x: -140, y: -5, width: 280, height: 10, rx: 5, fill: '#d4af37', stroke: '#8d6e1f', 'stroke-width': 2 });
      [-1, 1].forEach(function (sd) { S(bm, 'path', { d: 'M' + (sd * 130) + ' 0 L' + (sd * 130 - 36) + ' 70 M' + (sd * 130) + ' 0 L' + (sd * 130 + 36) + ' 70', stroke: '#8d6e1f', 'stroke-width': 2 }); S(bm, 'path', { d: 'M' + (sd * 130 - 46) + ' 70 Q' + (sd * 130) + ' 98 ' + (sd * 130 + 46) + ' 70 Z', fill: '#d4af37', stroke: '#8d6e1f', 'stroke-width': 2.5 }); });
      S(g, 'circle', { cx: 0, cy: -60, r: 8, fill: '#8d6e1f' });
      P = { f: [0, -60], l: [-130, 10], e: [130, 10] };
    } else if (kind === 'seesaw') {
      S(g, 'path', { d: 'M-30 60 L0 0 L30 60 Z', fill: '#1565c0' });
      var bb = S(g, 'g', { transform: 'rotate(' + (-8 + 16 * k) + ')' });
      S(bb, 'rect', { x: -170, y: -8, width: 340, height: 14, rx: 6, fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 2 });
      [-1, 1].forEach(function (sd) { S(bb, 'rect', { x: sd * 150 - 22, y: -14, width: 44, height: 8, rx: 4, fill: '#ff7043' }); });
      P = { f: [0, 0], l: [-150, -14], e: [150, -14] };
    }
    g.P = P;
    return g;
  }
  function placeTool(g, x, y, s, r) { tr(g, x, y, s, r); g.X = x; g.Y = y; g.S = s; g.R = r || 0; }
  function toolPt(g, key) { var p = g.P[key], w = rot(p[0] * g.S, p[1] * g.S, g.R); return [g.X + w[0], g.Y + w[1]]; }
  function toolDots(sv, g, a) {   /* سه نقطهٔ رنگی کتاب روی ابزار */
    var d = S(sv, 'g', {}); [['f', RED], ['l', YEL], ['e', BLU]].forEach(function (q, i) { var p = toolPt(g, q[0]), c = dotMark(d, 0, 0, q[1], 12); F.pop(c, p[0], p[1], seg(a, i * .35, .4)); });
    return d;
  }
  var TOOLNAME = { scissors: 'قیچی', pliers: 'انبردست', nut: 'فندق‌شکن', stapler: 'منگنه', tweezers: 'موچین', hammer: 'میخ‌کش', barrow: 'فرغون', opener: 'دربازکن', scale: 'ترازوی دوکفه‌ای', seesaw: 'الاکلنگ' };

  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#dcc4ff', '#90caf9', '#ffcc80', '#a5d6a7', '#fff59d'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .14 }), k = i % 3;
      if (k === 0) { S(g, 'rect', { x: -40, y: -5, width: 80, height: 10, rx: 4, fill: '#683b8c' }); S(g, 'path', { d: 'M-10 18 L0 5 L10 18 Z', fill: RED }); }
      else if (k === 1) { S(g, 'circle', { r: 10, fill: 'none', stroke: '#683b8c', 'stroke-width': 4 }); S(g, 'path', { d: 'M-40 0 H40', stroke: '#683b8c', 'stroke-width': 5 }); S(g, 'circle', { cx: 30, r: 6, fill: YEL }); }
      else { S(g, 'path', { d: 'M0 -26 V14 M-9 4 L0 16 L9 4', stroke: BLU, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }); }
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4 });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#e1bee7');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, Math.sin(t * .4 + i) * 20); });
      twinkleAll(st, t, .8);
    };
  }

  /* ابزارِ متحرّک: هر بار که میزان فشردن (k) عوض شود، از نو کشیده می‌شود */
  function animTool(parent, kind) {
    var host = S(parent, 'g', {}), last = -1, g = null;
    return { set: function (k, x, y, s, r) { k = Math.round(cl(k) * 40) / 40; if (k !== last) { if (g) host.removeChild(g); g = toolG(host, kind, k); last = k; } placeTool(g, x, y, s, r); return g; } };
  }
  var FAR = { m: 30, s: .95, shirt: '#e53935', pants: '#37474f', hair: '#3e2723' }, NAV = { m: 45, s: 1.15, wide: 1, shirt: '#1e88e5', pants: '#263238', hair: '#212121', ph: .5 };
  function riderPair(ss) { var f = seatedBoy(ss.riders, FAR), n = seatedBoy(ss.riders, NAV); return [f, n]; }

  var ANIMS = {
    /* ۱. فراز بالا گیر کرده و نوید پایین است */
    seesawStuck: function (sv) {
      park(sv); var ss = seesaw(sv), R = riderPair(ss);
      ss.seat(R[0], -5); ss.seat(R[1], 5);
      var t1 = tag(sv, 150, 110, 'فراز: سبک‌تر', { size: 21, fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 610, 170, 'نوید: سنگین‌تر', { size: 21, fill: '#0d47a1', stroke: '#90caf9' });
      var t3 = tag(sv, 380, 60, 'الاکلنگ تکان نمی‌خورد!', { size: 24, fill: '#e65100', stroke: '#ffcc80' });
      return function (u) {
        var a = ss.angle([{ m: 30, pos: -5 }, { m: 45, pos: 5 }]) * seg(u, .3, 1.1) + (u > 1.6 ? Math.sin(u * 9) * .4 * seg(u, 1.6, .3) : 0);
        ss.place(0, a); R[0].set(u, { kick: u > 1.6, sad: u > 1.6 }); R[1].set(u, { talk: u > 2.2 && u < 3.4 });
        t1.show(seg(u, .9, .5)); t2.show(seg(u, 1.2, .5)); t3.show(seg(u, 2.2, .5));
      };
    },
    /* ۲. خط‌کش روی پاک‌کن: پاک‌کن تکیه‌گاه است */
    rulerSetup: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].doll(false); lab.cups[1].doll(true);
      var aE = arrow(sv, '#6a1b9a', 4), aM = arrow(sv, '#6a1b9a', 4);
      var t1 = tag(sv, 470, 420, 'پاک‌کن = تکیه‌گاه (ثابت)', { size: 21, fill: '#4a148c', stroke: '#ce93d8' }), t2 = tag(sv, 380, 200, 'وسط خط‌کش', { size: 21, fill: '#01579b', stroke: '#81d4fa' });
      var t3 = tag(sv, 380, 60, 'دو عروسک با جرم‌های مختلف', { size: 22, fill: '#5d4037', stroke: '#ffcc80' });
      return function (u) {
        var c = seg(u, 2.4, .8);
        lab.set({ d: 15, m: 6, lift: -70, op: c }, { d: 15, m: 9, lift: -70, op: c }, { a: 0 });
        setArrow(aE, 470, 400, 405, 345); op(aE, seg(u, .5, .4)); t1.show(seg(u, .5, .5));
        setArrow(aM, 380, 220, 380, 296); op(aM, seg(u, 1.3, .4)); t2.show(seg(u, 1.3, .5)); t3.show(seg(u, 2.8, .5));
      };
    },
    /* ۳. فاصله‌های یکسان: لیوان سنگین‌تر پایین می‌رود */
    rulerEqual: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].doll(false); lab.cups[1].doll(true);
      var t1 = tag(sv, 200, 120, 'عروسک سبک', { size: 20, fill: '#6d4c41', stroke: '#ffe0b2' }), t2 = tag(sv, 560, 120, 'عروسک سنگین', { size: 20, fill: '#4e342e', stroke: '#d7ccc8' });
      var t3 = tag(sv, 380, 56, 'سنگین‌تر پایین رفت', { size: 24, fill: '#c62828', stroke: '#ef9a9a' });
      return function (u) {
        var d = seg(u, .3, 1);
        lab.set({ d: 15, m: 6 * d, lift: -70 * (1 - d) }, { d: 15, m: 9 * d, lift: -70 * (1 - d) }, { dims: true, sens: 3 });
        t1.show(seg(u, 1.2, .5)); t2.show(seg(u, 1.4, .5)); t3.show(seg(u, 2, .5));
      };
    },
    /* ۴. لیوان سنگین دورتر: محکم‌تر پایین */
    rulerFar: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].doll(false); lab.cups[1].doll(true);
      var push = arrow(sv, RED, 7), t1 = tag(sv, 380, 56, 'دورتر از تکیه‌گاه ← محکم‌تر پایین', { size: 23, fill: '#c62828', stroke: '#ef9a9a' });
      return function (u) {
        var d = 15 + 8 * seg(u, .6, 1.6);
        lab.set({ d: 15, m: 6 }, { d: d, m: 9 }, { dims: true, sens: 3 });
        var x = 380 + d * 12, len = 30 + (9 * d - 90) * .9;
        setArrow(push, x + 44, 150, x + 44, 150 + len); t1.show(seg(u, 1.6, .5));
      };
    },
    /* ۵. لیوان سنگین کم‌کم نزدیک‌تر: افقی و بعد بالا */
    rulerNear: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].doll(false); lab.cups[1].doll(true);
      var t1 = tag(sv, 380, 56, 'خط‌کش افقی شد!', { size: 24, fill: '#2e7d32', stroke: '#a5d6a7' }), t2 = tag(sv, 380, 56, 'لیوان سنگین بالا رفت!', { size: 24, fill: '#1565c0', stroke: '#90caf9' });
      return function (u) {
        var p = seg(u, .5, 4), d = 15 - 8 * p; if (Math.abs(d - 10) < .35) d = 10;
        lab.set({ d: 15, m: 6 }, { d: d, m: 9 }, { dims: true, sens: 3 });
        t1.show(d === 10 ? 1 : 0); t2.show(d < 9.4 ? seg(u, 3.4, .4) : 0);
      };
    },
    /* ۶. نوید نزدیک‌تر به وسط می‌نشیند و بازی شروع می‌شود */
    seesawFix: function (sv) {
      park(sv); var ss = seesaw(sv), R = riderPair(ss);
      var t1 = tag(sv, 560, 120, 'نوید نزدیک‌تر به وسط', { size: 21, fill: '#0d47a1', stroke: '#90caf9' }), t2 = tag(sv, 380, 56, 'حالا بازی می‌کنند!', { size: 24, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var p = 5 - (5 - 10 / 3) * seg(u, .6, 1.4), list = [{ m: 30, pos: -5 }, { m: 45, pos: p }];
        ss.seat(R[0], -5); ss.seat(R[1], p);
        var a = ss.angle(list); if (u > 2.4) a += Math.sin((u - 2.4) * 2.2) * 10 * seg(u, 2.4, .6);
        ss.place(0, a); R[0].set(u, { wave: u > 2.6 }); R[1].set(u, { talk: u > 2.6 && u < 3.6 });
        t1.show(seg(u, .8, .5)); t2.show(seg(u, 2.6, .5));
      };
    },
    /* ۷. کاوشگری: تکیه‌گاه به سمت نوید جابه‌جا می‌شود */
    fulcrumShift: function (sv) {
      park(sv); var ss = seesaw(sv), R = riderPair(ss); ss.seat(R[0], -5); ss.seat(R[1], 5);
      var aw = arrow(sv, '#6a1b9a', 6), t1 = tag(sv, 380, 56, 'تکیه‌گاه به سمت نوید رفت', { size: 23, fill: '#4a148c', stroke: '#ce93d8' });
      return function (u) {
        var fx = seg(u, .8, 1.6), list = [{ m: 30, pos: -5 }, { m: 45, pos: 5 }];
        ss.place(fx, ss.angle(list, fx)); R[0].set(u, { kick: u < .8, wave: fx > .98 }); R[1].set(u, {});
        setArrow(aw, 350, 452 - 20, 450, 452 - 20); op(aw, seg(u, .4, .4) * (1 - seg(u, 2.6, .4)));
        t1.show(seg(u, 1.6, .5));
      };
    },
    /* ۸. اهرم: میله + تکیه‌گاه */
    leverBasic: function (sv) {
      skyRect(sv, '#e1f5fe', '#f1f8e9'); ground(sv, 400, '#aed581', '#8bc34a');
      var cb = crowbar(sv), t1 = tag(sv, 520, 240, 'میله', { size: 22, fill: '#5d4037', stroke: '#d7ccc8' }), t2 = tag(sv, 300, 432, 'تکیه‌گاه', { size: 22, fill: '#c62828', stroke: '#ef9a9a' });
      var t3 = tag(sv, 380, 60, 'اهرم = میله + تکیه‌گاه', { size: 25, fill: '#683b8c', stroke: '#dcc4ff' });
      return function (u) {
        var lift = u > 2 ? .5 + .5 * Math.sin((u - 2) * 2 - 1.57) : 0;
        cb.set(3, lift, 18 + lift * 4, false);
        t1.show(seg(u, .5, .5)); t2.show(seg(u, 1, .5)); t3.show(seg(u, 1.6, .5));
      };
    },
    /* ۹. هر چه سنگ به تکیه‌گاه نزدیک‌تر، نیروی کمتر */
    leverLift: function (sv) {
      skyRect(sv, '#e1f5fe', '#f1f8e9'); ground(sv, 400, '#aed581', '#8bc34a');
      var cb = crowbar(sv), t1 = tag(sv, 380, 56, 'تکیه‌گاه نزدیک‌تر به سنگ ← نیروی کمتر', { size: 22, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var p = 8 - 6 * seg(u, .6, 3), lift = seg(u, 4, .8);
        cb.set(p, lift, cb.need(60, p), true); t1.show(seg(u, 2.6, .5));
      };
    },
    /* ۱۰. ۴ گیره در برابر ۴ گیره */
    clips44: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].clips(4);
      var t1 = tag(sv, 380, 56, '', { size: 23, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var m = 0; for (var i = 0; i < 4; i++) m += seg(u, .6 + i * .6, .35);
        lab.cups[1].clips(Math.ceil(m - .02));
        lab.set({ d: 15, m: 4 }, { d: 15, m: m }, { dims: true, sens: .8 });
        t1.setText('گیره‌ها: ' + FA(4) + ' و ' + FA(Math.ceil(m - .02)) + (m > 3.98 ? ' — افقی شد!' : ''));
        t1.show(seg(u, .4, .4));
      };
    },
    /* ۱۱. گیره‌های یک لیوان دو برابر می‌شود */
    clips84: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].clips(4);
      var t1 = tag(sv, 380, 56, '۸ گیره پایین رفت!', { size: 24, fill: '#c62828', stroke: '#ef9a9a' });
      return function (u) {
        var m = 4; for (var i = 0; i < 4; i++) m += seg(u, .6 + i * .4, .3);
        lab.cups[1].clips(Math.ceil(m - .02));
        lab.set({ d: 15, m: 4 }, { d: 15, m: m }, { dims: true, sens: .8 }); t1.show(seg(u, 2.6, .5));
      };
    },
    /* ۱۲. ۸ گیره در نصف فاصله */
    clipsHalf: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].clips(4); lab.cups[1].clips(8);
      var t1 = tag(sv, 380, 56, '۸ گیره در ۷/۵ سانتی‌متری: افقی!', { size: 23, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var d = 15 - 7.5 * seg(u, .6, 2.4);
        lab.set({ d: 15, m: 4 }, { d: d, m: 8 }, { dims: true, sens: .8 }); t1.show(seg(u, 3, .5));
      };
    },
    /* ۱۳. ۸ گیره در ۱۰ و ۴ گیره در ۲۰ */
    clipsDouble: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].clips(4); lab.cups[1].clips(8);
      var t1 = tag(sv, 380, 56, '۸ گیره در ۱۰ — ۴ گیره در ۲۰: افقی!', { size: 22, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var p = seg(u, .6, 2.4);
        lab.set({ d: 15 + 5 * p, m: 4 }, { d: 15 - 5 * p, m: 8 }, { dims: true, sens: .8 }); t1.show(seg(u, 3, .5));
      };
    },
    /* ۱۴. گیره × فاصله در دو طرف برابر */
    clipRule: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].clips(4); lab.cups[1].clips(8); lab.set({ d: 15, m: 4 }, { d: 7.5, m: 8 }, { dims: true });
      var c1 = card(sv, 0, 0, 250, 90, '#ffb74d'), c2 = card(sv, 0, 0, 250, 90, '#ffb74d');
      F.text(c1, 0, -12, 'لیوان چپ', { size: 18, fill: '#6d4c41' }); F.text(c1, 0, 26, '۴ × ۱۵ = ۶۰', { size: 28, fill: '#e65100' });
      F.text(c2, 0, -12, 'لیوان راست', { size: 18, fill: '#6d4c41' }); F.text(c2, 0, 26, '۸ × ۷/۵ = ۶۰', { size: 28, fill: '#e65100' });
      var eq = tag(sv, 380, 196, 'برابر!', { size: 24, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) { F.pop(c1, 190, 96, seg(u, .5, .5)); F.pop(c2, 570, 96, seg(u, 1.5, .5)); eq.show(seg(u, 2.6, .5)); };
    },
    /* ۱۵. ترازوی گیره‌ای: مدادتراش در برابر ۶ گیره */
    weighSharp: function (sv) {
      var lab = rulerLab(sv); lab.cups[0].obj('sharp');
      var t1 = tag(sv, 380, 56, '', { size: 22, fill: '#0d47a1', stroke: '#90caf9' }), t2 = tag(sv, 380, 200, '۶ گیره × ۲ گرم = ۱۲ گرم', { size: 24, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var n = 0; for (var i = 0; i < 6; i++) n += seg(u, .6 + i * .45, .3);
        var k = Math.ceil(n - .02); lab.cups[1].clips(k);
        lab.set({ d: 15, m: 12 }, { d: 15, m: n * 2 }, { dims: true, sens: 1.5 });
        t1.setText('مدادتراش در برابر ' + FA(k) + ' گیره'); t1.show(seg(u, .3, .4)); t2.show(seg(u, 3.6, .5));
      };
    },
    /* ۱۶. اهرم‌های اطراف ما */
    leverFamily: function (sv) {
      skyRect(sv, '#f3e5f5', '#e8eaf6');
      var L = [['seesaw', .42], ['scale', .5], ['opener', .42], ['scissors', .55], ['hammer', .5], ['stapler', .5]];
      var cards = L.map(function (it, i) {
        var x = 610 - (i % 3) * 230, y = 150 + Math.floor(i / 3) * 175, g = S(sv, 'g', {});
        S(g, 'rect', { x: -100, y: -74, width: 200, height: 148, rx: 20, fill: '#fff', stroke: i < 3 ? '#683b8c' : '#ab47bc', 'stroke-width': 4 });
        var tg = toolG(g, it[0], 0); placeTool(tg, it[0] === 'hammer' ? -10 : 0, it[0] === 'opener' ? -10 : it[0] === 'scale' ? 0 : -14, it[1] * (it[0] === 'scale' ? .8 : 1));
        F.text(g, 0, 62, TOOLNAME[it[0]], { size: 20, fill: '#4a148c' });
        return { g: g, x: x, y: y };
      });
      var t1 = tag(sv, 380, 46, 'همه اهرم‌اند یا مثل اهرم کار می‌کنند', { size: 22, fill: '#683b8c', stroke: '#dcc4ff' });
      return function (u) { cards.forEach(function (c, i) { F.pop(c.g, c.x, c.y, seg(u, .3 + i * .45, .45)); }); t1.show(seg(u, 3.2, .5)); };
    },
    /* ۱۷. سه قسمت اهرم */
    leverParts: function (sv) {
      skyRect(sv, '#fffde7', '#f3e5f5');
      var bar = S(sv, 'g', {}); S(bar, 'rect', { x: -200, y: -8, width: 540, height: 16, rx: 7, fill: '#8d6e63', stroke: '#5d4037', 'stroke-width': 3 });
      S(bar, 'rect', { x: -190, y: -78, width: 90, height: 70, rx: 8, fill: '#ffd54f', stroke: '#f9a825', 'stroke-width': 4 });
      S(sv, 'path', { d: 'M300 268 L268 330 L332 330 Z', fill: RED, stroke: '#b71c1c', 'stroke-width': 3 });
      var fa = arrow(sv, BLU, 8);
      var p1 = tag(sv, 600, 120, '۱ محلّ وارد شدن نیرو', { size: 21, fill: '#0d47a1', stroke: '#90caf9' }), p2 = tag(sv, 170, 120, '۲ محلّ قرار گرفتن جسم', { size: 21, fill: '#795548', stroke: '#ffe082' }), p3 = tag(sv, 300, 380, '۳ محلّ تکیه‌گاه', { size: 21, fill: '#b71c1c', stroke: '#ef9a9a' });
      return function (u) {
        var a = 4 * seg(u, 1, .6) * (u > 3.5 ? .5 + .5 * Math.cos((u - 3.5) * 3) : 1);
        tr(bar, 300, 260, 1, a); var w = rot(320, -8, a), ex = 300 + w[0], ey = 260 + w[1];
        setArrow(fa, ex, ey - 110, ex, ey - 6); op(fa, seg(u, .4, .4));
        p1.show(seg(u, .5, .5)); p2.show(seg(u, 1.4, .5)); p3.show(seg(u, 2.3, .5));
      };
    },
    /* ۱۸. رمز رنگ‌ها روی قیچی */
    dots: function (sv) {
      skyRect(sv, '#e3f2fd', '#fff8e1');
      var paper = S(sv, 'rect', { x: 190, y: 190, width: 110, height: 70, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 2 });
      var t = toolG(sv, 'scissors', .3); placeTool(t, 420, 226, 1.35);
      var ds = [['f', RED], ['l', YEL], ['e', BLU]].map(function (q) { return { c: dotMark(sv, 0, 0, q[1], 14), p: toolPt(t, q[0]) }; });
      var lg = legend(sv, 400);
      return function (u) { op(paper, 1); ds.forEach(function (d, i) { F.pop(d.c, d.p[0], d.p[1], seg(u, .5 + i * .8, .45)); }); op(lg, seg(u, 2.8, .5)); };
    },
    /* ۱۹. ابزارها کار سخت را آسان می‌کنند */
    toolUse: function (sv) {
      skyRect(sv, '#fff3e0', '#fce4ec');
      var X = [610, 380, 150], names = ['قیچی: بریدن', 'فندق‌شکن: شکستن', 'انبردست: گرفتن'], kinds = ['scissors', 'nut', 'pliers'];
      var cs = X.map(function (x, i) { var c = card(sv, x, 230, 210, 250, '#ffb74d'); return { c: c, x: x, tool: animTool(sv, kinds[i]), tg: tag(sv, x, 400, names[i], { size: 20, fill: '#bf360c', stroke: '#ffcc80' }) }; });
      var paperA = S(sv, 'rect', { width: 60, height: 40, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 2 }), shell = [S(sv, 'path', { d: 'M0 -14 A14 14 0 0 0 0 14 Z', fill: '#a1662f', stroke: '#6d4c41', 'stroke-width': 2 }), S(sv, 'path', { d: 'M0 -14 A14 14 0 0 1 0 14 Z', fill: '#a1662f', stroke: '#6d4c41', 'stroke-width': 2 })];
      return function (u) {
        cs.forEach(function (c, i) {
          var a = seg(u, .3 + i * .5, .4); c.c.setAttribute('opacity', a);
          var k = .5 + .5 * Math.sin(u * 3 + i), g = c.tool.set(k * a, c.x + (i === 1 ? 20 : 10), 230, .5, -90); g.setAttribute('opacity', a); c.tg.show(seg(u, .6 + i * .5, .4));
        });
        tr(paperA, 610 - 30, 140 - 10 + 0); paperA.setAttribute('opacity', seg(u, .3, .4));
        var sp = Math.max(0, Math.sin(u * 3 + 1)) * 6; tr(shell[0], 400 - sp, 191); tr(shell[1], 400 + sp, 191); op(shell[0], seg(u, .8, .4)); op(shell[1], seg(u, .8, .4));
      };
    },
    /* ۲۰. سه گروه اهرم */
    threeClasses: function (sv) {
      skyRect(sv, '#ede7f6', '#e3f2fd');
      var rows = [['تکیه‌گاه در وسط', 'انبردست، قیچی', ['l', 'f', 'e']], ['جسم در وسط', 'فندق‌شکن، دربازکن', ['f', 'l', 'e']], ['نیرو در وسط', 'منگنه، موچین', ['f', 'e', 'l']]];
      var R = rows.map(function (r, i) {
        var y = 120 + i * 120, g = S(sv, 'g', {});
        S(g, 'rect', { x: -360, y: -50, width: 720, height: 100, rx: 22, fill: '#fff', stroke: '#b39ddb', 'stroke-width': 3 });
        S(g, 'rect', { x: -330, y: -2, width: 360, height: 12, rx: 5, fill: '#8d6e63' });
        r[2].forEach(function (k, j) {
          var x = -320 + j * 170 + (j === 2 ? 10 : 0);
          if (k === 'f') S(g, 'path', { d: 'M' + x + ' 10 L' + (x - 16) + ' 40 L' + (x + 16) + ' 40 Z', fill: RED });
          else if (k === 'l') S(g, 'rect', { x: x - 20, y: -38, width: 40, height: 36, rx: 6, fill: YEL, stroke: '#f9a825', 'stroke-width': 3 });
          else S(g, 'path', { d: 'M' + x + ' -46 V-8 M' + (x - 10) + ' -20 L' + x + ' -6 L' + (x + 10) + ' -20', stroke: BLU, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' });
        });
        F.text(g, 330, -6, FA(i + 1) + '. ' + r[0], { size: 24, anchor: 'start', fill: '#4a148c' }); F.text(g, 330, 30, r[1], { size: 19, anchor: 'start', fill: '#37474f' });
        return { g: g, y: y };
      });
      return function (u) { R.forEach(function (r, i) { F.pop(r.g, 380, r.y, seg(u, .3 + i * .7, .45)); }); };
    },
    /* ۲۱. فرغون: جسم بین تکیه‌گاه و نیرو */
    barrow: function (sv) {
      skyRect(sv, '#e1f5fe', '#f1f8e9'); ground(sv, 380, '#bcaaa4', '#a1887f');
      var host = S(sv, 'g', {}), b = toolG(host, 'barrow', 0), kid = boy(sv, 640, 220, { s: .95, shirt: '#ffb300', flip: 1 });
      var dg = S(sv, 'g', {}), dd = [['f', RED], ['l', YEL], ['e', BLU]].map(function (q) { return [q[0], dotMark(dg, 0, 0, q[1], 13)]; });
      var t1 = tag(sv, 380, 56, 'فرغون: جسم بین تکیه‌گاه و نیرو', { size: 23, fill: '#2e7d32', stroke: '#a5d6a7' }), lg = legend(sv, 430);
      return function (u) {
        var k = seg(u, 1, .8) * (.8 + .2 * Math.sin(u * 2)), r = -6 * k;
        var axle = [250, 350]; placeTool(b, axle[0] + 150 * 1.05, axle[1] - 40 * 1.05, 1.05, 0);
        tr(host, 0, 0, 1, 0); host.setAttribute('transform', 'rotate(' + r.toFixed(2) + ' ' + axle[0] + ' ' + axle[1] + ')');
        kid.set(u, { arm: -60 - 10 * k, arm2: -40 });
        dd.forEach(function (d, i) { var p = toolPt(b, d[0]), w = rot(p[0] - axle[0], p[1] - axle[1], r); F.pop(d[1], axle[0] + w[0], axle[1] + w[1], seg(u, 1.8 + i * .5, .4)); });
        t1.show(seg(u, 3.4, .5)); op(lg, seg(u, 3, .5));
      };
    },
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff9c4');
      var sun = F.sun(sv, 690, 70, 32);
      var kids = [boy(sv, 150, 300, { shirt: '#1e88e5' }), boy(sv, 300, 300, { shirt: '#e53935', ph: .3 }), boy(sv, 460, 300, { shirt: '#ef6c00', ph: .5 }), boy(sv, 610, 300, { shirt: '#8e24aa', ph: .8 })];
      var conf = []; for (var i = 0; i < 60; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] }));
      var st = sparkles(sv, 12, [60, 60, 640, 300]);
      var lab = F.pill(sv, 380, 60, '🎉 آفرین! درس «کارها آسان می‌شود (۱)» تمام شد', { size: 23, fill: '#683b8c', stroke: '#dcc4ff' });
      return function (u) {
        sun.set(u);
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 60) % 1, x = (i * 67) % 760 + Math.sin(u * 2 + i) * 22, y = -20 + p * 560; c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', y.toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); });
        twinkleAll(st, u, 1.1); F.pop(lab.g, 380, 60, cl((u - .2) / .6));
      };
    }
  };

  /* ═════════════ بازی‌ها و آزمایشگاه‌ها ═════════════ */
  function head(root, G, html) { return G.el('p', 'ol-p', root, html); }

  /* ۱. الاکلنگ فراز و نوید (صفحهٔ ۶۴) */
  function seesawGame(root, G) {
    var M = 0;
    var ROUNDS = [
      { a: { n: 'فراز', m: 30 }, b: { n: 'نوید', m: 45 }, txt: 'فراز ۳۰ و نوید ۴۵ کیلوگرم است. جای نشستن هر دو را با لغزنده‌ها عوض کن تا الاکلنگ افقی شود؛ بعد «بازی کنید!» را بزن.' },
      { a: { n: 'فراز', m: 30 }, b: { n: 'پدر فراز', m: 75, big: 1 }, txt: 'حالا فراز (۳۰ کیلوگرم) می‌خواهد با پدرش (۷۵ کیلوگرم) بازی کند. چه کسی باید به وسط نزدیک‌تر بنشیند؟' },
      { a: { n: 'فراز', m: 30 }, b: { n: 'نوید', m: 45 }, fx: 1, txt: '<b>کاوشگری:</b> فراز و نوید هر دو روی سرِ الاکلنگ نشسته‌اند و جای نوید نباید عوض شود. این بار جای <b>تکیه‌گاه</b> را جابه‌جا کن.' }
    ];
    function round(i) {
      root.innerHTML = ''; var R = ROUNDS[i];
      head(root, G, '<b>مرحلهٔ ' + FA(i + 1) + ' از ۳:</b> ' + R.txt);
      var sv = sim(root, G, 760, 460, 'الاکلنگ و دو بازیکن', 680); park(sv);
      var ss = seesaw(sv, { y: 300 }), A = seatedBoy(ss.riders, FAR), B = seatedBoy(ss.riders, R.b.big ? { s: 1.3, wide: 1, shirt: '#546e7a', pants: '#263238', hair: '#424242' } : NAV);
      var la = tag(sv, 150, 60, R.a.n + ': ' + FA(R.a.m) + ' کیلوگرم', { size: 19, fill: '#c62828', stroke: '#ef9a9a' }), lb = tag(sv, 600, 60, R.b.n + ': ' + FA(R.b.m) + ' کیلوگرم', { size: 19, fill: '#0d47a1', stroke: '#90caf9' });
      la.show(1); lb.show(1);
      var pa = 5, pb = 5, fx = 0, play = -9, clock = 0;
      if (!R.fx) {
        slider(root, G, { label: 'فاصلهٔ ' + R.a.n + ' از وسط (پله)', min: 1, max: 5, value: 5, on: function (v) { pa = v; } });
        slider(root, G, { label: 'فاصلهٔ ' + R.b.n + ' از وسط (پله)', min: 1, max: 5, value: 5, on: function (v) { pb = v; } });
      } else slider(root, G, { label: 'جابه‌جایی تکیه‌گاه به سمت ' + R.b.n + ' (پله)', min: 0, max: 2, step: .5, value: 0, fmt: function (v) { return cm(v); }, on: function (v) { fx = v; } });
      var msg = msgBox(root, G), tries = 0;
      function list() { return [{ m: R.a.m, pos: -pa }, { m: R.b.m, pos: pb }]; }
      btn(root, G, '▶ بازی کنید!', function test() {
        var tq = ss.torque(list(), fx), ok = Math.abs(tq) < .01;
        G.answer({ id: 'seesaw' + i, q: 'الاکلنگ مرحلهٔ ' + (i + 1), ans: R.fx ? 'تکیه‌گاه ' + fx : R.a.n + ' ' + pa + ' و ' + R.b.n + ' ' + pb, correct: 'تعادل', ok: ok, attempts: tries + 1 });
        if (!ok) {
          tries++; M++;
          say(msg, false, (tq > 0 ? R.b.n + ' پایین مانده؛ ' : R.a.n + ' پایین مانده؛ ') + (R.fx ? 'تکیه‌گاه را کمی ' + (tq > 0 ? 'بیشتر' : 'کمتر') + ' به سمت ' + R.b.n + ' ببر.' : 'آن‌که سنگین‌تر است باید به وسط نزدیک‌تر بنشیند.'));
          btn(root, G, '▶ دوباره امتحان کن', test); return;
        }
        play = clock; say(msg, true, R.fx ? 'آفرین! با بردن تکیه‌گاه به سمت نوید، فاصلهٔ نوید کم و فاصلهٔ فراز زیاد شد و بازی ادامه پیدا کرد.' : 'آفرین! ' + R.b.n + ' در پلهٔ ' + FA(pb) + ' و ' + R.a.n + ' در پلهٔ ' + FA(pa) + '؛ سنگین‌تر نزدیک‌تر به وسط. الاکلنگ به تعادل رسید!');
        setTimeout(function () { if (i < 2) btn(root, G, 'مرحلهٔ بعد ←', function () { round(i + 1); }); else end(); }, 900);
      });
      loop(sv, function (t) {
        clock = t; ss.seat(A, -pa); ss.seat(B, pb);
        var a = ss.angle(list(), fx), on = play > 0; if (on) a = Math.sin((t - play) * 2.2) * 10;
        ss.place(fx, a); A.set(t, { wave: on, sad: !on && a < -3 }); B.set(t, { talk: on && ((t - play) % 3) < 1, sad: !on && a > 3 });
      });
    }
    function end() {
      var w = G.el('div', '', root);
      asks(w, G, [
        { id: 'heavy', q: 'روی الاکلنگ، کسی که سنگین‌تر است کجا باید بنشیند؟', opts: ['نزدیک‌تر به تکیه‌گاه (وسط)', 'دورتر از تکیه‌گاه', 'فرقی ندارد'], why: 'در اهرم، جسم سنگین‌تر هر چه به تکیه‌گاه نزدیک‌تر باشد، اثرش کمتر می‌شود؛ پس الاکلنگ متعادل می‌شود.' },
        { id: 'move', q: 'اگر جای نوید عوض نشود، چه کار دیگری می‌توان کرد؟', opts: ['تکیه‌گاه را به سمت نوید جابه‌جا کرد', 'تکیه‌گاه را به سمت فراز برد', 'نوید را سبک‌تر کرد'], why: 'اگر تکیه‌گاه به سمت نوید برود، فاصلهٔ او تا تکیه‌گاه کم و فاصلهٔ دوستش زیاد می‌شود؛ نتیجه همان تعادل است.' }
      ], function (k) { M += k; G.done(G.starsFor(M), 5, 5); again(w, G, function () { M = 0; round(0); }); });
    }
    round(0);
  }

  /* ۲. خط‌کش و عروسک‌ها (صفحهٔ ۶۵) */
  function rulerGame(root, G) {
    var M = 0;
    function start() {
      root.innerHTML = ''; M = 0;
      head(root, G, 'عروسک سبک در ۱۵ سانتی‌متری تکیه‌گاه ثابت است. لیوان عروسک سنگین را با لغزنده جابه‌جا کن و هر بار «ثبت در جدول» را بزن. باید دست‌کم یک بار لیوان سنگین را <b>بالاتر از لیوان سبک</b> ببری.');
      var tb = G.el('div', 'bk-tw', root);
      tb.innerHTML = '<table class="bk-table bk-fit"><thead><tr><th>مرحله</th><th>فاصلهٔ لیوان سبک</th><th>فاصلهٔ لیوان سنگین</th><th>شکل خط‌کش</th></tr></thead><tbody></tbody></table>';
      var body = tb.querySelector('tbody');
      var sv = sim(root, G, 760, 440, 'خط‌کش روی پاک‌کن با دو لیوان عروسک', 680), lab = rulerLab(sv); lab.cups[0].doll(false); lab.cups[1].doll(true);
      var d = 15, ang = 0, rows = 0, up = false;
      slider(root, G, { label: 'فاصلهٔ لیوان سنگین از پاک‌کن', min: 3, max: 24, value: 15, fmt: function (v) { return cm(v) + ' سانتی‌متر'; }, on: function (v) { d = v; } });
      var msg = msgBox(root, G), w = G.el('div', '', root), gb = G.el('div', 'ol-center', root), rec = G.el('button', 'ol-btn', gb, '📝 ثبت در جدول'); rec.type = 'button';
      function state() { var tq = 9 * d - 90; return tq > 0 ? 'سنگین پایین' : tq < 0 ? 'سنگین بالا' : 'افقی'; }
      rec.onclick = function () {
        if (rows >= 6) return; rows++; var st = state();
        var tr2 = G.el('tr', '', body); tr2.innerHTML = '<td>' + FA(rows) + '</td><td>' + FA(15) + '</td><td>' + cm(d) + '</td><td>' + st + '</td>';
        if (st === 'سنگین بالا') up = true;
        G.answer({ id: 'ruler-' + rows, q: 'ثبت مرحلهٔ ' + rows, ans: d + ' سانتی‌متر: ' + st, correct: st, ok: true, attempts: 1 });
        say(msg, true, 'ثبت شد: لیوان سنگین در ' + cm(d) + ' سانتی‌متری ← ' + st + '.');
        if (rows >= 3 && up) { rec.disabled = true; finish(); }
        else if (rows >= 3) say(msg, false, 'هنوز لیوان سنگین را بالاتر از لیوان سبک نبرده‌ای؛ آن را به تکیه‌گاه نزدیک‌تر کن و ثبت کن.');
      };
      function finish() {
        say(msg, true, 'جدول کامل شد. دیدی که در ۱۰ سانتی‌متری خط‌کش افقی شد و نزدیک‌تر از آن، لیوان سنگین بالا رفت.');
        asks(w, G, [
          { id: 'fixed', q: 'در این فعّالیت چه چیزی را تغییر دادیم؟', opts: ['فاصلهٔ لیوان سنگین تا تکیه‌گاه', 'جای پاک‌کن', 'عروسک سبک'], why: 'در آزمایش فقط یک چیز را تغییر می‌دهیم تا اثرش را ببینیم؛ این‌جا فاصلهٔ لیوان سنگین تا تکیه‌گاه بود.' },
          { id: 'same', q: 'چه چیزهایی ثابت ماند؟', opts: ['جای تکیه‌گاه، عروسک‌ها و فاصلهٔ لیوان سبک', 'فاصلهٔ لیوان سنگین', 'هیچ چیز'], why: 'بقیهٔ چیزها را ثابت نگه می‌داریم تا مطمئن شویم نتیجه فقط به خاطر همان تغییرِ فاصله است.' },
          { id: 'faraz', q: 'فراز چگونه می‌تواند مشکل بازی با نوید را حل کند؟', opts: ['نوید نزدیک‌تر به وسط و فراز روی سرِ الاکلنگ بنشیند', 'فراز نزدیک‌تر به وسط بنشیند', 'هر دو وسط بنشینند'], why: 'نوید سنگین‌تر است؛ اگر او نزدیک‌تر به تکیه‌گاه و فراز دورتر بنشیند، الاکلنگ متعادل می‌شود.' }
        ], function (k) { M += k; G.done(G.starsFor(M), 3, 3); again(w, G, start); });
      }
      loop(sv, function () { var tgt = lab.set({ d: 15, m: 6 }, { d: d, m: 9 }, { dims: true, sens: 3, a: ang }); void tgt; var tq = 9 * d - 90; ang += (tilt(tq, 7.5, 3) - ang) * .15; });
    }
    start();
  }

  /* ۳. بلند کردن سنگ با اهرم (صفحهٔ ۶۵) */
  function liftGame(root, G) {
    var M = 0, ROCKS = [{ W: 60, txt: 'سنگ ۶۰ است و زور بازوی پسر فقط ۲۰. تکیه‌گاه را جابه‌جا کن تا «نیروی لازم» به ۲۰ یا کمتر برسد؛ بعد «فشار بده!» را بزن.' }, { W: 110, txt: 'این سنگ بزرگ‌تر است: ۱۱۰! زور بازو هنوز ۲۰ است. تکیه‌گاه را کجا بگذاری؟' }];
    function round(i) {
      root.innerHTML = ''; var R = ROCKS[i], p = 8, lift = 0, t0 = -9, strain = -9, clock = 0, won = false;
      head(root, G, '<b>مرحلهٔ ' + FA(i + 1) + ' از ۲:</b> ' + R.txt);
      var sv = sim(root, G, 760, 460, 'دیلم، سنگ و تکیه‌گاه', 680); skyRect(sv, '#e1f5fe', '#f1f8e9'); ground(sv, 400, '#aed581', '#8bc34a');
      var cb = crowbar(sv), kid = boy(sv, 720, 210, { s: .9, shirt: '#ffb300', flip: 1 }), wl = tag(sv, 150, 230, 'سنگ: ' + FA(R.W), { size: 20, fill: '#37474f', stroke: '#cfd8dc' }), sl = tag(sv, 600, 60, 'زور بازو: ۲۰', { size: 20, fill: '#e65100', stroke: '#ffcc80' });
      wl.show(1); sl.show(1);
      slider(root, G, { label: 'فاصلهٔ تکیه‌گاه از سنگ (پله)', min: 1, max: 8, value: 8, on: function (v) { p = v; } });
      var msg = msgBox(root, G), tries = 0;
      btn(root, G, '💪 فشار بده!', function push() {
        var need = cb.need(R.W, p), ok = need <= 20.01;
        G.answer({ id: 'lift' + i, q: 'بلند کردن سنگ ' + R.W, ans: 'تکیه‌گاه در پلهٔ ' + p + ' (نیروی لازم ' + Math.round(need) + ')', correct: 'نیروی لازم ≤ ۲۰', ok: ok, attempts: tries + 1 });
        if (!ok) { tries++; M++; strain = clock; say(msg, false, 'نیروی لازم ' + FA(Math.round(need)) + ' است و زور پسر ۲۰؛ سنگ تکان نخورد! تکیه‌گاه را به سنگ نزدیک‌تر کن.'); btn(root, G, '💪 دوباره فشار بده', push); return; }
        won = true; t0 = clock; say(msg, true, 'آفرین! با نزدیک کردن تکیه‌گاه به سنگ، نیروی لازم ' + FA(Math.round(need)) + ' شد و سنگ بالا رفت.');
        setTimeout(function () { if (i < 1) btn(root, G, 'مرحلهٔ بعد ←', function () { round(i + 1); }); else end(); }, 1000);
      });
      loop(sv, function (t) {
        clock = t; lift = won ? cl((t - t0) / .8) : (t - strain < .8 ? Math.abs(Math.sin((t - strain) * 20)) * .04 : 0);
        var e = cb.set(p, lift, cb.need(R.W, p), true);
        kid.set(t, { arm: 40, arm2: 40, sad: t - strain < 1.2, talk: won && t - t0 < 1.5 }); kid.g.setAttribute('transform', 'translate(' + Math.min(728, e.ex + 34).toFixed(1) + ' 265) scale(-.9 .9)');
      });
    }
    function end() {
      var w = G.el('div', '', root);
      asks(w, G, [
        { id: 'near', q: 'در یک اهرم، هر چه جسم به تکیه‌گاه نزدیک‌تر شود، چه می‌شود؟', opts: ['برای بلند کردن آن به نیروی کمتری نیاز است', 'نیروی بیشتری لازم است', 'اصلاً بلند نمی‌شود'], why: 'وقتی جسم به تکیه‌گاه نزدیک و نیرو از آن دور باشد، با نیروی کم می‌شود جسم سنگین را بلند کرد.' },
        { id: 'parts', q: 'هر اهرم از چه چیزهایی تشکیل شده است؟', opts: ['یک میله و یک تکیه‌گاه', 'یک چرخ و یک طناب', 'یک لیوان و یک عروسک'], why: 'اهرم یک میلهٔ محکم است که روی یک تکیه‌گاه می‌چرخد.' }
      ], function (k) { M += k; G.done(G.starsFor(M), 4, 4); again(w, G, function () { M = 0; round(0); }); });
    }
    round(0);
  }

  /* ۴. گیره‌ها و تعادل (صفحهٔ ۶۶) */
  function clipsGame(root, G) {
    var CH = [
      { L: [4, 15], n: 0, d: 15, lockD: 1, q: 'لیوان چپ: ۴ گیره در ۱۵ سانتی‌متری. لیوان راست هم در ۱۵ سانتی‌متری است. آن‌قدر گیره بگذار تا خط‌کش افقی شود.' },
      { L: [4, 15], n: 8, d: 15, lockN: 1, q: 'لیوان راست ۸ گیره دارد (دو برابر). لیوان راست را جابه‌جا کن تا خط‌کش دوباره افقی شود.' },
      { L: [4, 20], n: 8, d: 15, lockN: 1, q: 'لیوان چپ: ۴ گیره در ۲۰ سانتی‌متری. لیوان ۸ گیره‌ای را کجا بگذاری؟' },
      { L: [6, 10], n: 2, d: 15, q: 'لیوان چپ: ۶ گیره در ۱۰ سانتی‌متری. تعداد گیره‌ها و جای لیوان راست را خودت انتخاب کن تا افقی شود.' }
    ];
    var M = 0;
    function round(i) {
      root.innerHTML = ''; var C = CH[i], n = C.n, d = C.d, ang = 0, solved = false, stable = 0;
      head(root, G, '<b>چالش ' + FA(i + 1) + ' از ۴:</b> ' + C.q);
      var sv = sim(root, G, 760, 440, 'خط‌کش و لیوان‌های گیره', 680), lab = rulerLab(sv); lab.cups[0].clips(C.L[0]);
      var info = tag(sv, 380, 56, '', { size: 21, fill: '#4a148c', stroke: '#ce93d8' }); info.show(1);
      if (!C.lockN) {
        var nb = G.el('div', 'ol-center', root);
        [['➖ برداشتن گیره', -1], ['➕ گذاشتن گیره', 1]].forEach(function (q) { var b = G.el('button', 'ol-btn ghost', nb, q[0]); b.type = 'button'; b.onclick = function () { if (!solved) n = Math.max(0, Math.min(12, n + q[1])); }; });
      }
      if (!C.lockD) slider(root, G, { label: 'فاصلهٔ لیوان راست از تکیه‌گاه', min: 2.5, max: 25, step: 2.5, value: d, fmt: function (v) { return cm(v) + ' سانتی‌متر'; }, on: function (v) { if (!solved) d = v; } });
      var msg = msgBox(root, G);
      loop(sv, function () {
        lab.cups[1].clips(n);
        var tq = n * d - C.L[0] * C.L[1]; ang += (tilt(tq, 7.5, 6) - ang) * .15;
        lab.set({ d: C.L[1], m: C.L[0] }, { d: d, m: n }, { dims: true, a: ang });
        info.setText('چپ: ' + FA(C.L[0]) + ' گیره × ' + cm(C.L[1]) + '   راست: ' + FA(n) + ' گیره × ' + cm(d));
        stable = tq === 0 && n > 0 ? stable + 1 : 0;
        if (!solved && stable > 30) {
          solved = true;
          G.answer({ id: 'clips' + i, q: C.q, ans: n + ' گیره در ' + d + ' سانتی‌متر', correct: 'تعادل', ok: true, attempts: 1 });
          say(msg, true, 'افقی شد! ' + FA(C.L[0]) + ' × ' + cm(C.L[1]) + ' = ' + FA(n) + ' × ' + cm(d) + ' = ' + cm(n * d));
          setTimeout(function () { if (i < 3) btn(root, G, 'چالش بعد ←', function () { round(i + 1); }); else end(); }, 600);
        }
      });
    }
    function end() {
      var w = G.el('div', '', root);
      asks(w, G, [
        { id: 'double', q: 'اگر تعداد گیره‌های یک لیوان دو برابر شود و جایش عوض نشود، چه می‌شود؟', opts: ['آن لیوان پایین می‌رود', 'آن لیوان بالا می‌رود', 'خط‌کش افقی می‌ماند'], why: 'آن طرف سنگین‌تر شده و فاصله‌اش هم همان است؛ پس آن طرف پایین می‌رود.' },
        { id: 'half', q: 'برای تعادل، لیوانی که گیره‌هایش دو برابر شده باید در چه فاصله‌ای باشد؟', opts: ['نصف فاصلهٔ قبلی', 'دو برابر فاصلهٔ قبلی', 'همان فاصله'], why: 'وزن دو برابر با فاصلهٔ نصف، همان اثر قبلی را دارد؛ پس دوباره تعادل برقرار می‌شود.' },
        { id: 'rule', q: 'بین تعداد گیره‌ها و فاصله تا تکیه‌گاه چه رابطه‌ای هست؟', opts: ['گیرهٔ بیشتر ← نزدیک‌تر به تکیه‌گاه', 'گیرهٔ بیشتر ← دورتر از تکیه‌گاه', 'هیچ رابطه‌ای ندارند'], why: 'هر چه جسم سنگین‌تر باشد، برای تعادل باید به تکیه‌گاه نزدیک‌تر شود.' }
      ], function (k) { M += k; G.done(G.starsFor(M), 7, 7); again(w, G, function () { M = 0; round(0); }); });
    }
    round(0);
  }

  /* ۵. ترازوی گیره‌ای (صفحهٔ ۶۷) */
  function weighGame(root, G) {
    var OBJ = [{ k: 'sharp', n: 'مدادتراش', c: 6 }, { k: 'eraser', n: 'پاک‌کن', c: 10 }, { k: 'pencil', n: 'مداد', c: 3 }], M = 0;
    function round(i) {
      root.innerHTML = ''; var O = OBJ[i], n = 0, ang = 0, solved = false, stable = 0;
      head(root, G, '<b>جسم ' + FA(i + 1) + ' از ۳: ' + O.n + '</b> — لیوان‌ها در فاصلهٔ مساوی (۱۵ سانتی‌متری) از تکیه‌گاه‌اند. در لیوان راست آن‌قدر گیره بگذار تا خط‌کش افقی شود. <b>هر گیره ۲ گرم است.</b>');
      var sv = sim(root, G, 760, 440, 'ترازوی گیره‌ای با ' + O.n, 680), lab = rulerLab(sv); lab.cups[0].obj(O.k);
      var info = tag(sv, 380, 56, '', { size: 21, fill: '#0d47a1', stroke: '#90caf9' }); info.show(1);
      var nb = G.el('div', 'ol-center', root);
      [['➖ برداشتن گیره', -1], ['➕ گذاشتن گیره', 1]].forEach(function (q) { var b = G.el('button', 'ol-btn ghost', nb, q[0]); b.type = 'button'; b.onclick = function () { if (!solved) n = Math.max(0, Math.min(14, n + q[1])); }; });
      var msg = msgBox(root, G), w = G.el('div', '', root);
      loop(sv, function () {
        lab.cups[1].clips(n);
        var tq = n * 2 - O.c * 2; ang += (tilt(tq, 7.5, 1.2) - ang) * .15;
        lab.set({ d: 15, m: O.c * 2 }, { d: 15, m: n * 2 }, { dims: true, a: ang });
        info.setText(O.n + ' در برابر ' + FA(n) + ' گیره');
        stable = tq === 0 ? stable + 1 : 0;
        if (!solved && stable > 30) {
          solved = true; say(msg, true, 'افقی شد! ' + FA(n) + ' گیره لازم بود.');
          ask(w, G, { id: 'mass-' + O.k, q: 'جرم ' + O.n + ' چند گرم است؟ (هر گیره ۲ گرم)', opts: [FA(O.c * 2) + ' گرم', FA(O.c) + ' گرم', FA(O.c * 2 + 2) + ' گرم'], why: 'درست! ' + FA(O.c) + ' گیره × ۲ گرم = ' + FA(O.c * 2) + ' گرم.' }, function (ok) {
            if (!ok) M++;
            if (i < 2) btn(w, G, 'جسم بعد ←', function () { round(i + 1); }); else end(w);
          });
        }
      });
    }
    function end(w) {
      asks(w, G, [{ id: 'how', q: 'برای اندازه‌گیری جرم با این اهرم، لیوان‌ها را چگونه می‌گذاریم؟', opts: ['در فاصلهٔ مساوی از تکیه‌گاه', 'یکی نزدیک و یکی دور', 'هر دو در یک طرف'], why: 'وقتی فاصله‌ها برابرند، اهرم فقط وقتی متعادل می‌شود که جرم دو طرف برابر باشد؛ ترازوی دوکفه‌ای همین‌طور کار می‌کند.' }],
        function (k) { M += k; G.done(G.starsFor(M), 4, 4); again(w, G, function () { M = 0; round(0); }); });
    }
    round(0);
  }

  /* ۶. سه قسمت اهرم (صفحهٔ ۶۷) */
  function partsGame(root, G) {
    var TOOLS = [['scissors', 410, 200, 1.25], ['nut', 380, 200, 1.3], ['stapler', 380, 210, 1.3]], M = { n: 0 };
    function round(i) {
      root.innerHTML = ''; var T = TOOLS[i], nm = TOOLNAME[T[0]];
      head(root, G, '<b>ابزار ' + FA(i + 1) + ' از ۳: ' + nm + '</b> — روی هر قسمتی که پرسیده می‌شود بزن.');
      var sv = sim(root, G, 760, 400, nm, 680); S(sv, 'rect', { width: 760, height: 400, fill: '#fffde7' });
      var g = toolG(sv, T[0], .2); placeTool(g, T[1], T[2], T[3]);
      var pts = {}; ['f', 'l', 'e'].forEach(function (k) { var p = toolPt(g, k); pts[k] = [p[0], p[1], 30]; });
      var w = G.el('div', '', root);
      hunt(root, G, sv, pts, [
        { k: 'f', q: 'تکیه‌گاهِ ' + nm + ' کجاست؟', name: 'تکیه‌گاه', ok: 'ابزار دور این نقطه می‌چرخد.' },
        { k: 'l', q: 'جسم (چیزی که بریده، شکسته یا فشرده می‌شود) کجا قرار می‌گیرد؟', name: 'جسم', ok: 'این‌جا جای جسم است.' },
        { k: 'e', q: 'دست ما کجا نیرو وارد می‌کند؟', name: 'نیرو', ok: 'دست ما این‌جا فشار می‌دهد.' }
      ], M, function () {
        var t = G.el('div', 'ol-center', w); void t;
        if (i < 2) btn(w, G, 'ابزار بعد ←', function () { round(i + 1); });
        else asks(w, G, [{ id: 'three', q: 'هر اهرم از چند قسمت تشکیل شده است؟', opts: ['سه قسمت: محلّ نیرو، محلّ جسم و محلّ تکیه‌گاه', 'دو قسمت: میله و جسم', 'یک قسمت'], why: 'در هر اهرم سه جا مهم است: جایی که نیرو وارد می‌کنیم، جای جسم و جای تکیه‌گاه.' }],
          function (k) { M.n += k; G.done(G.starsFor(M.n), 10, 10); again(w, G, function () { M.n = 0; round(0); }); });
      });
    }
    round(0);
  }

  /* ۷. هر ابزار برای چه کاری؟ (صفحهٔ ۶۸) */
  function usesGame(root, G) {
    var L = [
      ['scissors', 'قیچی به چه کاری می‌آید؟', ['بریدن کاغذ و پارچه با فشار کم', 'شکستن پوست گردو', 'برداشتن چیزهای خیلی ریز']],
      ['nut', 'فندق‌شکن چه کاری را آسان می‌کند؟', ['شکستن پوست سخت فندق و گردو', 'بریدن سیم', 'منگنه کردن کاغذها']],
      ['pliers', 'انبردست به چه کاری می‌آید؟', ['گرفتن و پیچاندن محکم اجسام', 'بریدن پارچه', 'اندازه‌گیری جرم']],
      ['stapler', 'منگنه چه کاری می‌کند؟', ['سوزن منگنه را با فشار کم در کاغذها فرو می‌کند', 'گردو را می‌شکند', 'میخ را بیرون می‌کشد']],
      ['tweezers', 'موچین به چه کاری می‌آید؟', ['برداشتن چیزهای بسیار ریز با دقّت', 'بلند کردن سنگ بزرگ', 'بریدن سیم']],
      ['hammer', 'میخ‌کش (پشت چکش) چه کاری را آسان می‌کند؟', ['بیرون کشیدن میخ از چوب', 'بریدن کاغذ', 'شکستن فندق']]
    ], M = 0;
    var host = G.el('div', '', root);
    head(host, G, 'هر ابزار را ببین و بگو چه کاری را آسان می‌کند.');
    function next(i) {
      if (i >= L.length) {
        ask(host, G, { id: 'why', q: 'چرا این ابزارها کار را آسان می‌کنند؟', opts: ['چون مانند اهرم عمل می‌کنند و با نیروی کمتر کار انجام می‌شود', 'چون رنگی‌اند', 'چون سنگین‌اند'], why: 'این ابزارها اهرم‌اند و با جابه‌جا کردن جای نیرو و تکیه‌گاه، کار با نیروی کمتری انجام می‌شود.' }, function (ok) { if (!ok) M++; G.done(G.starsFor(M), 7, 7); again(host, G, function () { root.innerHTML = ''; usesGame(root, G); }); });
        return;
      }
      var it = L[i], sv = sim(host, G, 600, 220, TOOLNAME[it[0]], 420); S(sv, 'rect', { width: 600, height: 220, rx: 18, fill: '#fff8e1' });
      var g = toolG(sv, it[0], .1); placeTool(g, it[0] === 'hammer' ? 280 : 300, it[0] === 'hammer' ? 150 : 110, it[0] === 'hammer' ? .9 : 1.1);
      ask(host, G, { id: 'use-' + it[0], q: FA(i + 1) + '. ' + it[1], opts: it[2] }, function (ok) { if (!ok) M++; next(i + 1); });
    }
    next(0);
  }

  /* ۸. سه گروه اهرم (صفحهٔ ۶۸) */
  function classesGame(root, G) {
    var host = G.el('div', '', root), h2 = G.el('div', '', root), w = G.el('div', '', root), M = 0;
    var ims = G.el('div', 'ol-center', host); ['cls-pliers.jpg', 'cls-nut.jpg', 'cls-stapler.jpg'].forEach(function (f, i) { var im = G.el('img', '', ims); im.src = G.img(f); im.alt = ['انبردست: تکیه‌گاه در وسط', 'فندق‌شکن: جسم در وسط', 'منگنه: نیرو در وسط'][i]; im.style.width = '30%'; im.style.maxWidth = '180px'; im.style.margin = '4px'; im.style.borderRadius = '12px'; im.loading = 'lazy'; });
    G.sort(G.el('div', '', host), {
      q: 'این اهرم در کدام گروه است؟ (🔴 تکیه‌گاه، 🟡 جسم، 🔵 نیرو)',
      bins: [{ k: 'f', title: '🔴 تکیه‌گاه بین جسم و نیرو' }, { k: 'l', title: '🟡 جسم بین تکیه‌گاه و نیرو' }, { k: 'e', title: '🔵 نیرو بین جسم و تکیه‌گاه' }],
      items: [
        { t: 'انبردست', k: 'f', why: 'درست! پیچ انبردست در وسط است: جسم در یک طرف و دست در طرف دیگر.' },
        { t: 'قیچی', k: 'f', why: 'در قیچی، پیچِ وسط تکیه‌گاه است؛ دست در یک طرفِ آن نیرو وارد می‌کند و کاغذ در طرف دیگر بریده می‌شود.' }, { t: 'سیم‌چین', k: 'f', why: 'در سیم‌چین هم پیچِ وسط تکیه‌گاه است و سیم و دست در دو طرف آن‌اند.' }, { t: 'الاکلنگ', k: 'f', why: 'تکیه‌گاه الاکلنگ درست وسط است و دو نفر در دو طرف آن می‌نشینند.' }, { t: 'ترازوی دوکفه‌ای', k: 'f', why: 'تکیه‌گاه ترازو وسط است و دو کفه در دو طرف آن قرار دارند.' },
        { t: 'میخ‌کش', k: 'f', why: 'درست! سرِ چکش روی چوب تکیه‌گاه است؛ میخ یک طرف و دسته طرف دیگر.' },
        { t: 'فندق‌شکن', k: 'l', why: 'درست! لولا تکیه‌گاه است، فندق در وسط و دست روی دسته‌ها.' },
        { t: 'دربازکن', k: 'l', why: 'در دربازکن، لبهٔ جلویی تکیه‌گاه است، درِ بطری در وسط و دست در انتها نیرو وارد می‌کند.' },
        { t: 'فرغون', k: 'l', why: 'درست! چرخ تکیه‌گاه است، بار در وسط و نیرو روی دسته‌ها.' },
        { t: 'منگنه', k: 'e', why: 'درست! لولای عقب تکیه‌گاه است، دست در وسط فشار می‌دهد و سوزن جلو بیرون می‌آید.' },
        { t: 'موچین', k: 'e', why: 'در موچین، دو سر به هم وصل‌اند (تکیه‌گاه)، انگشت‌ها در وسط فشار می‌دهند و نوکش جسم را می‌گیرد.' }, { t: 'انبرک قند', k: 'e', why: 'در انبرک قند، تکیه‌گاه بالای آن است، دست در وسط نیرو وارد می‌کند و نوکش قند را می‌گیرد.' }
      ],
      onDone: function (m) {
        M = m;
        G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> جاهای خالی خلاصهٔ درس را پر کن.');
        G.blanks(G.el('div', '', h2), {
          text: 'هر اهرم یک [[میله]] و یک [[تکیه‌گاه]] دارد. هر چه جسم به تکیه‌گاه [[نزدیک‌تر]] باشد، برای بلند کردن آن نیروی [[کمتری]] لازم است. روی الاکلنگ، کسی که [[سنگین‌تر]] است باید نزدیک‌تر به وسط بنشیند. اگر تعداد گیره‌ها دو برابر شود، برای تعادل فاصله باید [[نصف]] شود.',
          extra: ['دورتر', 'بیشتری', 'دو برابر'],
          onDone: function (mm) { M += mm; G.done(G.starsFor(M), 18, 18); again(w, G, function () { root.innerHTML = ''; classesGame(root, G); }); }
        });
      }
    });
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'seesaw', tab: '🎠 الاکلنگ', title: 'بازی «الاکلنگ فراز و نوید» (صفحه‌های ۶۴ و ۶۵)', intro: 'جای نشستن بچّه‌ها یا تکیه‌گاه را عوض کن تا الاکلنگ به تعادل برسد.', mount: seesawGame },
      { id: 'ruler', tab: '📏 خط‌کش و عروسک', title: 'آزمایشگاه «خط‌کش و عروسک‌ها» (صفحهٔ ۶۵)', intro: 'لیوان سنگین را جابه‌جا کن و جدول کاوشگری را کامل کن.', mount: rulerGame },
      { id: 'lift', tab: '🪨 بلند کردن سنگ', title: 'آزمایشگاه «بلند کردن سنگ با اهرم» (صفحهٔ ۶۵)', intro: 'تکیه‌گاه را جایی بگذار که با زور کم، سنگ بالا برود.', mount: liftGame },
      { id: 'clips', tab: '📎 گیره‌ها و تعادل', title: 'آزمایشگاه «گیره‌ها و تعادل» (صفحهٔ ۶۶)', intro: 'با گیره‌ها و فاصله‌ها خط‌کش را افقی کن و رابطه را کشف کن.', mount: clipsGame },
      { id: 'weigh', tab: '⚖️ ترازوی گیره‌ای', title: 'آزمایشگاه «ترازوی گیره‌ای» (صفحهٔ ۶۷)', intro: 'جرم مدادتراش، پاک‌کن و مداد را با گیره‌های ۲ گرمی اندازه بگیر.', mount: weighGame },
      { id: 'parts', tab: '🔴🟡🔵 سه قسمت', title: 'بازی «سه قسمت اهرم» (صفحهٔ ۶۷)', intro: 'تکیه‌گاه، جسم و نیرو را روی قیچی، فندق‌شکن و منگنه پیدا کن.', mount: partsGame },
      { id: 'uses', tab: '✂️ کاربرد ابزارها', title: 'بازی «هر ابزار برای چه کاری؟» (صفحهٔ ۶۸)', intro: 'بگو هر ابزار چه کاری را آسان می‌کند.', mount: usesGame },
      { id: 'classes', tab: '🏆 سه گروه اهرم', title: 'بازی پایانی «سه گروه اهرم» (صفحهٔ ۶۸)', intro: 'اهرم‌ها را در سه گروه بچین و خلاصهٔ درس را کامل کن.', mount: classesGame }
    ]
  });
})();
