/* مدرسهٔ علوم پنجم — درس ۶: چه خبر؟ (۱) — چشم و گوش (صفحه‌های ۴۵ تا ۵۲)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 6)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم.
   شخصیت‌ها مثل کتاب: نسترن (والیبال) و زهرا (عینکی) دخترند با مقنعه. */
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

  /* ───────── کرهٔ چشم از پهلو (برش): نور از چپ می‌آید؛ پشت چشم و عصب بینایی سمت راست ───────── */
  function eyeX(parent, o) {
    o = o || {};
    var g = S(parent, 'g', {}), sv = parent.ownerSVGElement || parent;
    var nerve = S(g, 'path', { d: 'M96 22 Q150 34 210 78', stroke: NERVED, 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M96 22 Q150 34 210 78', stroke: NERVE, 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' });
    S(g, 'circle', { r: 110, fill: F.grad(sv, [['#ffffff', 0], ['#ffe9dc', 1]], { radial: 1, cx: '35%', cy: '35%' }), stroke: '#d9967a', 'stroke-width': 5 });
    S(g, 'circle', { r: 100, fill: '#fff8f2', stroke: '#f3c9b4', 'stroke-width': 3 });
    var A = Math.PI * 70 / 180;
    var ret = S(g, 'path', { d: 'M' + P(100 * Math.cos(-A), 100 * Math.sin(-A)) + ' A100 100 0 0 1 ' + P(100 * Math.cos(A), 100 * Math.sin(A)), stroke: '#ef5350', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' });
    ['M96 10 Q60 -20 40 -60', 'M96 14 Q70 40 50 70', 'M96 12 Q66 4 30 -10'].forEach(function (d) { S(g, 'path', { d: d, stroke: '#e57373', 'stroke-width': 2.4, fill: 'none', opacity: .8 }); });
    var cornea = S(g, 'path', { d: 'M-96 -54 Q-152 0 -96 54', fill: 'rgba(179,229,252,.6)', stroke: '#4fc3f7', 'stroke-width': 3.5 });
    var irT = S(g, 'rect', { x: -101, y: -58, width: 11, height: 40, rx: 3, fill: o.iris || IRIS[0] });
    var irB = S(g, 'rect', { x: -101, y: 18, width: 11, height: 40, rx: 3, fill: o.iris || IRIS[0] });
    var lens = S(g, 'ellipse', { cx: -70, cy: 0, rx: 16, ry: 40, fill: 'rgba(227,242,253,.95)', stroke: '#64b5f6', 'stroke-width': 3.5 });
    var api = {
      g: g, nerve: nerve, retina: ret, cornea: cornea, lens: lens,
      pts: { cornea: [-124, 0], iris: [-95, -40], pupil: [-95, 0], lens: [-70, 0], retina: [77, -64], nerve: [168, 46], back: [100, 0] },
      pupil: function (r) { r = Math.max(4, Math.min(40, r)); irT.setAttribute('height', (58 - r).toFixed(1)); irB.setAttribute('y', r.toFixed(1)); irB.setAttribute('height', (58 - r).toFixed(1)); },
      place: function (x, y, s) { tr(g, x, y, s); }
    };
    api.pupil(18); if (o.x != null) api.place(o.x, o.y, o.s || 1);
    return api;
  }
  /* ───────── چشم از روبه‌رو با پلک: set({pupil, blink, look, iris}) ───────── */
  function eyeF(parent, o) {
    o = o || {}; var sv = parent.ownerSVGElement || parent;
    var g = S(parent, 'g', {}), cid = F.id('ec');
    var cp = S(F.defs(sv), 'clipPath', { id: cid }); S(cp, 'path', { d: 'M-150 0 Q0 -112 150 0 Q0 112 -150 0 Z' });
    S(g, 'ellipse', { cx: 0, cy: -24, rx: 215, ry: 170, fill: F.grad(sv, [[o.skin || SKIN, 0], [o.skin || SKIN, .72], [o.skin || SKIN, 1, 0]], { radial: 1, r: '50%' }) });
    S(g, 'path', { d: 'M-150 0 Q0 -112 150 0 Q0 112 -150 0 Z', fill: '#fff', stroke: '#c48b6b', 'stroke-width': 4 });
    var inner = S(g, 'g', { 'clip-path': 'url(#' + cid + ')' });
    var irisG = S(inner, 'g', {});
    var irisC = S(irisG, 'circle', { r: 60, fill: o.iris || IRIS[2], stroke: 'rgba(0,0,0,.35)', 'stroke-width': 4 });
    for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2; S(irisG, 'line', { x1: Math.cos(a) * 22, y1: Math.sin(a) * 22, x2: Math.cos(a) * 56, y2: Math.sin(a) * 56, stroke: 'rgba(0,0,0,.18)', 'stroke-width': 2.5 }); }
    S(irisG, 'circle', { r: 58, fill: F.grad(sv, [['#fff', 0, 0], ['#000', 1, .25]], { radial: 1 }) });
    var pupil = S(irisG, 'circle', { r: 22, fill: '#111' });
    var shine = S(irisG, 'ellipse', { cx: -20, cy: -24, rx: 12, ry: 8, fill: '#fff', opacity: .85 });
    var lid = S(g, 'path', { fill: o.skin || SKIN, stroke: '#c48b6b', 'stroke-width': 4, 'clip-path': 'url(#' + cid + ')' });
    S(g, 'path', { d: 'M-150 0 Q0 -112 150 0 Q0 112 -150 0 Z', fill: 'none', stroke: '#c48b6b', 'stroke-width': 4 });
    var lash = S(g, 'path', { fill: 'none', stroke: '#3e2723', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var brow = S(g, 'path', { d: 'M-130 -110 Q0 -160 130 -110', fill: 'none', stroke: o.brow || '#4e342e', 'stroke-width': 14, 'stroke-linecap': 'round' });
    function set(p) {
      p = p || {};
      if (p.pupil != null) pupil.setAttribute('r', Math.max(6, Math.min(48, p.pupil)).toFixed(1));
      if (p.iris) irisC.setAttribute('fill', p.iris);
      tr(irisG, p.look || 0, p.lookY || 0);
      var b = cl(p.blink || 0), Y = lerp(-112, 116, b);
      lid.setAttribute('d', 'M-172 0 Q0 ' + (Y - 4).toFixed(1) + ' 172 0 L172 -150 L-172 -150 Z');
      var ly = (Y - 4) / 2;   /* نقطهٔ وسط لبهٔ پلک */
      lash.setAttribute('d', 'M-110 ' + (ly * .62).toFixed(1) + ' l-12 -14 M-60 ' + (ly * .9).toFixed(1) + ' l-6 -16 M0 ' + ly.toFixed(1) + ' l0 -18 M60 ' + (ly * .9).toFixed(1) + ' l6 -16 M110 ' + (ly * .62).toFixed(1) + ' l12 -14');
    }
    set({ pupil: 22 });
    return { g: g, set: set, pupil: pupil, iris: irisC, shine: shine, place: function (x, y, s) { tr(g, x, y, s); } };
  }
  /* ───────── گوش (برش): لاله سمت چپ، مجرا، پرده، استخوان‌های کوچک، حلزونی، عصب شنوایی ───────── */
  function earX(parent, o) {
    o = o || {};
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M-150 -130 Q40 -150 230 -120 L230 130 Q40 150 -150 130 Z', fill: BONE, stroke: BONED, 'stroke-width': 4 });
    for (var i = 0; i < 9; i++) S(g, 'circle', { cx: -110 + (i * 97) % 320, cy: -100 + (i * 61) % 200, r: 3 + i % 3, fill: '#e6d3a8' });
    var pin = S(g, 'path', { d: 'M-142 -140 Q-214 -150 -238 -70 Q-252 -10 -226 50 Q-206 100 -190 134 Q-172 160 -146 140 Q-150 100 -150 70 Q-150 30 -146 18 L-146 -18 Q-150 -40 -146 -90 Z', fill: SKIN, stroke: SKIND, 'stroke-width': 4 });
    S(g, 'path', { d: 'M-160 -112 Q-206 -110 -214 -56 Q-218 -8 -196 30', fill: 'none', stroke: SKIND, 'stroke-width': 4, 'stroke-linecap': 'round' });
    var canal = S(g, 'path', { d: 'M-150 -17 Q-90 -24 -28 -16 L-28 16 Q-90 24 -150 17 Z', fill: '#ffccbc', stroke: '#d84315', 'stroke-width': 3 });
    var drum = S(g, 'ellipse', { cx: -24, cy: 0, rx: 5, ry: 26, fill: '#ffab91', stroke: '#bf360c', 'stroke-width': 3 });
    var bones = S(g, 'g', {});
    S(bones, 'path', { d: 'M-18 -16 Q-6 -24 0 -12 L-6 10 Q-14 12 -14 4 Z', fill: '#fff8e1', stroke: '#8d6e63', 'stroke-width': 2.5 });
    S(bones, 'path', { d: 'M0 -14 Q14 -24 20 -10 L14 6 Q4 2 2 -4 Z', fill: '#fff8e1', stroke: '#8d6e63', 'stroke-width': 2.5 });
    S(bones, 'path', { d: 'M16 -2 L34 -8 L36 10 L18 10 Z M22 2 L30 0 L30 6 L22 6 Z', fill: '#fff8e1', stroke: '#8d6e63', 'stroke-width': 2.5, 'fill-rule': 'evenodd' });
    S(g, 'path', { d: 'M40 -40 Q40 -76 66 -76 Q92 -76 90 -44 M52 -40 Q60 -62 76 -54 Q86 -44 78 -30', fill: 'none', stroke: '#ffb74d', 'stroke-width': 9, 'stroke-linecap': 'round' });
    var sp = 'M', cx = 74, cy = 16; for (var k = 0; k <= 60; k++) { var a = k / 60 * Math.PI * 4.2, r = 36 - k * .5; sp += (k ? ' L' : '') + P(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    var coch = S(g, 'path', { d: sp, fill: 'none', stroke: '#ffcc80', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    S(g, 'path', { d: sp, fill: 'none', stroke: '#e65100', 'stroke-width': 2.5, opacity: .7 });
    var nerve = S(g, 'path', { d: 'M100 0 Q150 -24 214 -76', stroke: NERVE, 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' });
    var api = {
      g: g, drum: drum, bones: bones, coch: coch, nerve: nerve, canal: canal, pinna: pin,
      pts: { pinna: [-212, -40], canal: [-92, 0], drum: [-24, 0], bones: [10, -6], coch: [74, 16], nerve: [168, -44], bone: [150, 80] },
      vib: function (u, amp) { amp = amp || 0; var w = Math.sin(u * 40) * amp; drum.setAttribute('cx', (-24 + w * 3).toFixed(2)); tr(bones, w * 2.4, Math.cos(u * 40) * amp, 1, w * 4); },
      glow: function (a) { coch.setAttribute('stroke', a > .05 ? 'rgb(255,' + Math.round(204 - a * 90) + ',' + Math.round(128 - a * 100) + ')' : '#ffcc80'); },
      place: function (x, y, s) { tr(g, x, y, s); }
    };
    if (o.x != null) api.place(o.x, o.y, o.s || 1);
    return api;
  }
  /* ───────── سر از پهلو (رو به راست) با گوش؛ برای فعّالیت لیوان و دست پشت گوش ───────── */
  function headSide(parent, o) {
    o = o || {};
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M-40 70 L-46 150 L56 150 L46 70 Z', fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
    S(g, 'path', { d: 'M-90 150 Q-80 110 -30 118 L60 118 Q110 120 116 150 L116 200 L-90 200 Z', fill: o.shirt || '#5c6bc0' });
    S(g, 'path', { d: 'M-80 -10 Q-84 -100 6 -104 Q92 -102 96 -20 Q100 0 112 18 Q118 28 104 32 Q102 50 96 58 Q90 66 98 74 Q86 96 40 96 Q-10 100 -50 80 Q-82 60 -80 -10 Z', fill: SKIN, stroke: SKIND, 'stroke-width': 4 });
    S(g, 'path', { d: 'M-84 -6 Q-92 -110 8 -112 Q94 -112 98 -34 Q70 -66 30 -64 Q-10 -60 -30 -40 Q-48 -10 -60 30 Q-84 20 -84 -6 Z', fill: o.hair || '#3e2723' });
    S(g, 'ellipse', { cx: 62, cy: -16, rx: 6, ry: 8, fill: '#2b1a10' });
    S(g, 'path', { d: 'M48 -34 Q62 -42 76 -34', fill: 'none', stroke: '#3e2723', 'stroke-width': 4, 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M74 62 Q86 66 94 60', fill: 'none', stroke: '#8d2a1f', 'stroke-width': 4, 'stroke-linecap': 'round' });
    var ear = S(g, 'g', { transform: 'translate(-26 4)' });
    S(ear, 'path', { d: 'M-4 -38 Q-34 -40 -36 -6 Q-36 24 -16 38 Q-4 46 4 34 Q8 24 2 14 Q14 0 10 -20 Q8 -36 -4 -38 Z', fill: '#f2b98f', stroke: SKIND, 'stroke-width': 3.5 });
    S(ear, 'path', { d: 'M-6 -26 Q-24 -24 -24 -4 Q-24 12 -12 22', fill: 'none', stroke: SKIND, 'stroke-width': 3 });
    var hole = S(ear, 'ellipse', { cx: -2, cy: 4, rx: 5, ry: 7, fill: '#5d4037' });
    return { g: g, ear: ear, hole: hole, earPt: [-28, 4], place: function (x, y, s, flip) { g.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')'); } };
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
  function ball(parent, r, kind) {   /* توپ والیبال یا فوتبال */
    var g = S(parent, 'g', {});
    if (kind === 'foot') { S(g, 'circle', { r: r, fill: '#fff', stroke: '#263238', 'stroke-width': 3 }); S(g, 'path', { d: 'M0 ' + (-r * .4) + ' L' + (r * .38) + ' ' + (-r * .12) + ' L' + (r * .24) + ' ' + (r * .32) + ' L' + (-r * .24) + ' ' + (r * .32) + ' L' + (-r * .38) + ' ' + (-r * .12) + ' Z', fill: '#263238' }); return g; }
    S(g, 'circle', { r: r, fill: '#fff8e1', stroke: '#1565c0', 'stroke-width': 3 });
    S(g, 'path', { d: 'M' + (-r) + ' 0 Q0 ' + (-r * .5) + ' ' + r + ' 0 M0 ' + (-r) + ' Q' + (r * .5) + ' 0 0 ' + r + ' M' + (-r * .7) + ' ' + (-r * .7) + ' Q' + (-r * .1) + ' ' + (r * .1) + ' ' + (r * .7) + ' ' + (r * .7), fill: 'none', stroke: '#1565c0', 'stroke-width': 3 });
    S(g, 'path', { d: 'M0 ' + (-r) + ' A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0 Q' + (r * .3) + ' ' + (-r * .3) + ' 0 ' + (-r) + ' Z', fill: '#ffca28', opacity: .9 });
    return g;
  }
  function glasses(parent, col) { var g = S(parent, 'g', {}); [-12, 12].forEach(function (x) { S(g, 'circle', { cx: x, cy: 0, r: 9, fill: 'rgba(225,245,254,.45)', stroke: col || '#5d4037', 'stroke-width': 3 }); }); S(g, 'path', { d: 'M-3 -1 Q0 -4 3 -1', stroke: col || '#5d4037', 'stroke-width': 3, fill: 'none' }); return g; }
  function girl(sv, x, y, o) { o = o || {}; o.girl = 1; o.scarf = o.scarf || NAVY; o.shirt = o.shirt || '#283593'; o.pants = o.pants || '#1a237e'; return F.kid(sv, x, y, o); }

  /* پس‌زمینهٔ متحرک این درس: چشم‌ها، گوش‌ها، نت‌های صدا و ستاره‌ها */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#90caf9', '#ce93d8', '#a5d6a7', '#fff59d', '#ffab91'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [], kinds = ['eye', 'note', 'ear', 'wave', 'eye', 'note'];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .15 }), k = kinds[i % kinds.length];
      if (k === 'eye') { S(g, 'path', { d: 'M-30 0 Q0 -24 30 0 Q0 24 -30 0 Z', fill: '#fff', stroke: '#1565c0', 'stroke-width': 3 }); S(g, 'circle', { r: 10, fill: '#42a5f5' }); S(g, 'circle', { r: 4, fill: '#0d47a1' }); }
      else if (k === 'ear') S(g, 'path', { d: 'M4 -26 Q-22 -28 -22 -2 Q-22 18 -8 26 Q2 30 6 20 Q8 12 2 6 Q12 -4 10 -16 Q8 -26 4 -26 Z', fill: '#ffccbc', stroke: '#bf360c', 'stroke-width': 3 });
      else if (k === 'note') { S(g, 'path', { d: 'M0 -24 V10', stroke: '#6a1b9a', 'stroke-width': 4 }); S(g, 'ellipse', { cx: -7, cy: 12, rx: 9, ry: 7, fill: '#6a1b9a' }); S(g, 'path', { d: 'M0 -24 Q12 -18 14 -6', stroke: '#6a1b9a', 'stroke-width': 4, fill: 'none' }); }
      else S(g, 'path', { d: 'M-20 -16 Q-6 0 -20 16 M-6 -24 Q14 0 -6 24 M8 -30 Q32 0 8 30', fill: 'none', stroke: '#7e57c2', 'stroke-width': 4, 'stroke-linecap': 'round' });
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, r: i * 37 });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#ffe082');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, Math.sin(t * .4 + i) * 20); });
      twinkleAll(st, t, .8);
    };
  }

  var ANIMS = {
    /* ۱. خبررسان‌های بدن: پیام از چشم و گوش به مغز */
    news: function (sv) {
      skyRect(sv, '#e3f2fd', '#ede7f6');
      var br = brain(sv, 380, 250, 1.25, { face: 1 });
      var eye = eyeF(sv); eye.place(150, 200, .5);
      var hs = headSide(sv); hs.place(640, 210, .9, true);
      var pE = S(sv, 'path', { d: 'M200 210 Q280 160 316 220', fill: 'none', stroke: NERVE, 'stroke-width': 10, 'stroke-linecap': 'round' });
      var pA = S(sv, 'path', { d: 'M640 214 Q520 150 450 220', fill: 'none', stroke: NERVE, 'stroke-width': 10, 'stroke-linecap': 'round' });
      var dE = dots(sv, 4), dA = dots(sv, 4, '#ce93d8'), wv = waves(sv, 4);
      var tE = tag(sv, 150, 330, '👁️ چشم: دیدن', { fill: '#1565c0', stroke: '#90caf9' }), tA = tag(sv, 620, 380, '👂 گوش: شنیدن', { fill: '#6a1b9a', stroke: '#ce93d8' }), tB = tag(sv, 380, 366, '🧠 مغز خبر را می‌فهمد', { fill: '#ad1457', stroke: '#f48fb1' });
      var lab = F.pill(sv, 380, 56, 'چه خبر؟', { size: 34, fill: '#0d47a1', stroke: '#64b5f6' });
      return function (u) {
        eye.set({ pupil: 20, blink: ((u * .35) % 1) < .05 ? 1 : 0, look: Math.sin(u) * 14 });
        runDots(dE, pE, u, .7, seg(u, .8, .5)); runDots(dA, pA, u + .3, .7, seg(u, 2, .5));
        setWaves(wv, 760, 180, Math.PI, u, 130, .45);
        var g = .5 + .5 * Math.sin(u * 4); br.body.setAttribute('fill', u > 1.5 ? 'rgb(248,' + Math.round(187 - g * 40) + ',' + Math.round(208 - g * 30) + ')' : '#f8bbd0');
        tE.show(seg(u, 1, .5)); tA.show(seg(u, 2.2, .5)); tB.show(seg(u, 3.4, .5));
        F.pop(lab.g, 380, 56, cl(u / .6));
      };
    },
    /* ۲. والیبال: نسترن به توپ نگاه می‌کند و به سمتش می‌دود */
    volley: function (sv) {
      skyRect(sv, '#81d4fa', '#e1f5fe');
      var sun = F.sun(sv, 690, 60, 26); F.cloud(sv, 170, 70, .45);
      S(sv, 'rect', { x: 0, y: 150, width: 760, height: 150, fill: '#d7a26b' });
      for (var r = 0; r < 6; r++) for (var c = 0; c < 16; c++) S(sv, 'rect', { x: c * 50 - (r % 2) * 25, y: 150 + r * 25, width: 48, height: 23, fill: 'none', stroke: '#b9834f', 'stroke-width': 2 });
      ground(sv, 300, '#cfd8dc', '#b0bec5');
      S(sv, 'rect', { x: 376, y: 170, width: 8, height: 230, fill: '#546e7a' });
      var net = S(sv, 'g', {}); S(net, 'rect', { x: 384, y: 180, width: 4, height: 1, fill: '#fff' });
      S(sv, 'rect', { x: 384, y: 178, width: 360, height: 70, fill: 'none', stroke: '#eceff1', 'stroke-width': 4 });
      for (var i = 0; i < 18; i++) S(sv, 'line', { x1: 384 + i * 20, y1: 178, x2: 384 + i * 20, y2: 248, stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2 });
      for (var j = 0; j < 4; j++) S(sv, 'line', { x1: 384, y1: 178 + j * 23, x2: 744, y2: 178 + j * 23, stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2 });
      var fr = [girl(sv, 600, 300, { s: .8, ph: .2 }), girl(sv, 700, 296, { s: .78, ph: .6 })];
      var n = girl(sv, 200, 300, { s: 1.15 });
      var b = ball(sv, 20);
      var line = S(sv, 'path', { stroke: '#e53935', 'stroke-width': 3, 'stroke-dasharray': '8 7', fill: 'none' });
      var tE = tag(sv, 150, 110, '👁️ چشم توپ را می‌بیند', { fill: '#1565c0', stroke: '#90caf9' }), tM = tag(sv, 170, 456 - 40, '💪 ماهیچه‌ها حرکت می‌دهند', { fill: '#c62828', stroke: '#ef9a9a' });
      return function (u) {
        sun.set(u);
        var p = (u * .28) % 1, bx = lerp(640, 230, p), by = 210 - Math.sin(p * Math.PI) * 150 + p * 20;
        tr(b, bx, by, 1, u * 200);
        var run = Math.min(1, u / 3), nx = 200 + Math.sin(u * 1.2) * 30;
        n.set(u, { arm: p > .7 ? 160 : 30 + Math.sin(u * 6) * 30, arm2: p > .7 ? -160 : -30 - Math.sin(u * 6) * 30, look: -12 });
        n.g.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + (300 - (p > .82 ? Math.sin((p - .82) / .18 * Math.PI) * 40 : 0)).toFixed(1) + ') scale(1.15)');
        fr.forEach(function (k, i) { k.set(u, { arm: 60 + Math.sin(u * 5 + i) * 40, arm2: -60 - Math.sin(u * 5 + i) * 40, talk: true }); });
        var ex = nx + 10 * 1.15, ey = 300 - 22 * 1.15;
        line.setAttribute('d', 'M' + P(ex, ey) + ' L' + P(bx, by)); op(line, seg(u, 1, .6));
        tE.show(seg(u, 1.2, .5)); tM.show(seg(u, 3, .5)); void run;
      };
    },
    /* ۳. نگاه به چشم در آینه */
    mirror: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      var g0 = girl(sv, 130, 290, { s: 1.2, look: 10 });
      var fr = S(sv, 'ellipse', { cx: 470, cy: 230, rx: 230, ry: 190, fill: '#b2ebf2', stroke: '#8d6e63', 'stroke-width': 16 });
      var cid = F.id('mc'), cp = S(F.defs(sv), 'clipPath', { id: cid }); S(cp, 'ellipse', { cx: 470, cy: 230, rx: 222, ry: 182 });
      var ins = S(sv, 'g', { 'clip-path': 'url(#' + cid + ')' });
      S(ins, 'rect', { x: 240, y: 40, width: 460, height: 380, fill: F.grad(sv, [['#e0f7fa', 0], ['#b2ebf2', 1]]) });
      var e = eyeF(ins); e.place(470, 240, .95);
      var sh = S(ins, 'path', { d: 'M260 60 L330 60 L230 400 L160 400 Z', fill: '#fff', opacity: .25 });
      void fr;
      var t1 = tag(sv, 300, 80, 'سفیدی چشم', { fill: '#455a64', stroke: '#b0bec5' }), t2 = tag(sv, 640, 110, 'بخش رنگی', { fill: '#2e7d32', stroke: '#a5d6a7' }), t3 = tag(sv, 600, 400, 'دایرهٔ سیاه وسط', { fill: '#212121', stroke: '#9e9e9e' });
      return function (u) {
        g0.set(u, { arm: 20, look: 8 });
        var ci = Math.floor(u / 1.6) % IRIS.length;
        e.set({ pupil: 22 + Math.sin(u) * 2, iris: u > 5 ? IRIS[ci] : IRIS[2], blink: ((u * .3) % 1) < .04 ? 1 : 0 });
        tr(sh, (u * 60) % 600 - 120, 0);
        t1.show(seg(u, 1.4, .5)); t2.show(seg(u, 2.4, .5)); t3.show(seg(u, 3.4, .5));
      };
    },
    /* ۴. بخش‌های کرهٔ چشم یکی‌یکی */
    eyeParts: function (sv) {
      skyRect(sv, '#e8eaf6', '#f3e5f5');
      var e = eyeX(sv); e.place(360, 240, 1.45);
      var L = [['قرنیه', 'cornea', -1, '#0277bd'], ['عنبیه', 'iris', -1, '#6d4c41'], ['مردمک', 'pupil', -1, '#212121'], ['عدسی', 'lens', 1, '#1565c0'], ['شبکیه', 'retina', 1, '#c62828'], ['عصب بینایی', 'nerve', 1, '#ef6c00']];
      var pos = [[110, 390], [110, 110], [90, 250], [300, 70], [560, 70], [610, 400]];
      var items = L.map(function (l, i) { var a = arrow(sv, l[3], 4), t = tag(sv, pos[i][0], pos[i][1], l[0], { fill: l[3], stroke: l[3], size: 22 }); return { a: a, t: t, l: l, p: pos[i] }; });
      return function (u) {
        e.pupil(18 + Math.sin(u * 1.5) * 3);
        items.forEach(function (it, i) {
          var a = seg(u, .6 + i * 1.1, .5), q = e.pts[it.l[1]], X = 360 + q[0] * 1.45, Y = 240 + q[1] * 1.45;
          it.t.show(a); setArrow(it.a, it.p[0] + (X > it.p[0] ? 40 : -40) * .6, it.p[1] + (Y > it.p[1] ? 18 : -18), X, Y); op(it.a, a);
        });
      };
    },
    /* ۵. کرهٔ چشم درون کاسهٔ استخوانی سر */
    eyeSkull: function (sv) {
      skyRect(sv, '#eceff1', '#cfd8dc');
      var sk = S(sv, 'g', {});
      S(sk, 'path', { d: 'M300 120 Q330 40 450 40 Q590 44 610 170 Q622 250 570 300 L560 350 Q540 372 500 366 L470 380 Q430 400 400 380 L360 392 Q330 396 320 370 L300 330 Q286 300 296 280 L272 262 Q262 250 276 238 L286 226 Q262 196 274 160 Z', fill: BONE, stroke: BONED, 'stroke-width': 6, 'stroke-linejoin': 'round' });
      S(sk, 'path', { d: 'M296 280 Q330 290 360 282 M420 300 Q470 320 540 300', fill: 'none', stroke: BONED, 'stroke-width': 4 });
      for (var i = 0; i < 5; i++) S(sk, 'rect', { x: 330 + i * 26, y: 346, width: 20, height: 26, rx: 5, fill: '#fffdf5', stroke: BONED, 'stroke-width': 2 });
      S(sk, 'path', { d: 'M290 236 L272 250 L292 258 Z', fill: '#8d6e63' });
      S(sk, 'ellipse', { cx: 352, cy: 186, rx: 62, ry: 56, fill: '#8d6e63', opacity: .6 });
      var e = eyeX(sv); e.place(366, 186, .48);
      var lidT = S(sv, 'path', { d: 'M300 140 Q330 128 352 132', fill: 'none', stroke: BONED, 'stroke-width': 10, 'stroke-linecap': 'round' });
      void lidT;
      var cut = S(sv, 'path', { d: 'M318 154 Q296 186 318 218', fill: 'none', stroke: '#2e7d32', 'stroke-width': 8, 'stroke-linecap': 'round' });
      var a1 = arrow(sv, '#2e7d32'), a2 = arrow(sv, '#5d4037');
      var t1 = tag(sv, 170, 96, '👀 این بخش کوچک دیده می‌شود', { fill: '#2e7d32', stroke: '#a5d6a7' }), t2 = tag(sv, 560, 430, '🦴 بیشتر چشم درون استخوان سر است', { fill: '#5d4037', stroke: '#bcaaa4' });
      return function (u) {
        e.pupil(14); op(cut, .5 + .5 * Math.sin(u * 5));
        var s1 = seg(u, .6, .5), s2 = seg(u, 2.6, .5);
        t1.show(s1); setArrow(a1, 170, 116, 298, 178); op(a1, s1);
        t2.show(s2); setArrow(a2, 520, 410, 400, 222); op(a2, s2);
      };
    },
    /* ۶. چشم از روبه‌رو: عنبیه، مردمک و قرنیهٔ شفّاف */
    eyeFront: function (sv) {
      skyRect(sv, '#fffde7', '#fff3e0');
      var e = eyeF(sv); e.place(380, 250, 1.35);
      var dome = S(sv, 'ellipse', { cx: 380, cy: 250, rx: 92, ry: 92, fill: 'rgba(179,229,252,.25)', stroke: '#4fc3f7', 'stroke-width': 4, 'stroke-dasharray': '10 8' });
      var a1 = arrow(sv, '#2e7d32'), a2 = arrow(sv, '#212121'), a3 = arrow(sv, '#0277bd');
      var t1 = tag(sv, 140, 110, 'عنبیه: بخش رنگی', { fill: '#2e7d32', stroke: '#a5d6a7' }), t2 = tag(sv, 620, 110, 'مردمک: وسط عنبیه', { fill: '#212121', stroke: '#9e9e9e' }), t3 = tag(sv, 620, 420, 'قرنیه: پردهٔ شفّاف روی عنبیه', { fill: '#0277bd', stroke: '#81d4fa' });
      return function (u) {
        e.set({ pupil: 24, iris: IRIS[0], blink: ((u * .3) % 1) < .04 ? 1 : 0 });
        var s1 = seg(u, .5, .5), s2 = seg(u, 1.8, .5), s3 = seg(u, 3.2, .5);
        t1.show(s1); setArrow(a1, 180, 136, 318, 220); op(a1, s1);
        t2.show(s2); setArrow(a2, 580, 136, 396, 240); op(a2, s2);
        t3.show(s3); setArrow(a3, 560, 400, 450, 312); op(a3, s3); op(dome, s3 * (.6 + .4 * Math.sin(u * 4)));
      };
    },
    /* ۷. کنار پنجرهٔ پرنور: مردمک تنگ می‌شود */
    window: function (sv) {
      skyRect(sv, '#ffe0b2', '#ffcc80');
      var w = S(sv, 'g', {}); S(w, 'rect', { x: 40, y: 50, width: 220, height: 270, rx: 8, fill: '#fffde7', stroke: '#8d6e63', 'stroke-width': 10 }); S(w, 'path', { d: 'M150 50 V320 M40 185 H260', stroke: '#8d6e63', 'stroke-width': 8 });
      var sun = F.sun(sv, 150, 130, 34, { face: false });
      var rays = S(sv, 'path', { d: 'M260 70 L520 200 L520 420 L260 320 Z', fill: '#fff59d', opacity: .4 });
      var g1 = girl(sv, 340, 300, { s: 1.05, ph: .2 }), g2 = girl(sv, 470, 300, { s: 1.05, flip: 1, ph: .5, scarf: '#283593' });
      var cardG = card(sv, 640, 190, 210, 230, '#ffb74d');
      var e = eyeF(cardG); e.place(0, -10, .55);
      var pen = S(cardG, 'text', { x: 0, y: 86, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: '#e65100', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }); pen.textContent = '';
      return function (u) {
        sun.set(u); var b = seg(u, 1.2, 2.2);
        op(rays, .2 + b * .5);
        g1.set(u, { look: 6, arm: 30 }); g2.set(u, { look: -6, arm: -30, talk: u > 3 });
        e.set({ pupil: lerp(30, 12, b), iris: IRIS[0] });
        pen.textContent = b > .9 ? 'مردمک تنگ شد!' : b > .1 ? 'نور بیشتر…' : 'نور معمولی';
      };
    },
    /* ۸. نور زیاد و تاریکی: مردمک تنگ و گشاد می‌شود */
    pupil: function (sv) {
      var back = skyRect(sv, '#fffde7', '#fff59d');
      var dark = S(sv, 'rect', { width: 760, height: 528, fill: '#0d1b2a' });
      var lamp = S(sv, 'g', {}); S(lamp, 'path', { d: 'M110 40 V90', stroke: '#455a64', 'stroke-width': 5 }); var bulb = S(lamp, 'circle', { cx: 110, cy: 112, r: 26, fill: '#fff176', stroke: '#f9a825', 'stroke-width': 4 }); var halo = S(lamp, 'circle', { cx: 110, cy: 112, r: 70, fill: '#fff59d', opacity: .5 });
      var e = eyeF(sv); e.place(420, 250, 1.2);
      var meter = S(sv, 'g', {}); S(meter, 'rect', { x: 680, y: 80, width: 30, height: 300, rx: 15, fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 3 }); var lvl = S(meter, 'rect', { x: 684, width: 22, rx: 11, fill: '#ffb300' });
      var t = tag(sv, 420, 60, '', { size: 26, fill: '#e65100', stroke: '#ffb74d' });
      void back;
      return function (u) {
        var L = .5 + .5 * Math.cos(u * .9);   /* ۱ = روشن، ۰ = تاریک */
        op(dark, (1 - L) * .88); op(halo, L * .6); bulb.setAttribute('fill', L > .3 ? '#fff176' : '#9e9e9e');
        e.set({ pupil: lerp(42, 11, L), iris: IRIS[1] });
        lvl.setAttribute('y', (376 - L * 292).toFixed(1)); lvl.setAttribute('height', (L * 292).toFixed(1));
        t.setText(L > .6 ? '☀️ نور زیاد: مردمک تنگ' : L < .4 ? '🌙 تاریکی: مردمک گشاد' : '…'); t.show(1);
      };
    },
    /* ۹. راه نور: از توپ تا شبکیه */
    lightPath: function (sv) { return lightAnim(sv, false); },
    pathSteps: function (sv) { return lightAnim(sv, true); },
    /* ۱۰. از شبکیه با عصب بینایی تا مغز */
    toBrain: function (sv) {
      skyRect(sv, '#ede7f6', '#e8eaf6');
      var bf = ball(sv, 30, 'foot'); tr(bf, 70, 240);
      var e = eyeX(sv); e.place(250, 240, .95);
      var p = S(sv, 'path', { d: 'M410 316 Q470 360 520 300', fill: 'none', stroke: NERVE, 'stroke-width': 16, 'stroke-linecap': 'round' });
      var br = brain(sv, 600, 240, 1.2);
      var img = ball(sv, 10, 'foot');
      var inB = ball(sv, 22, 'foot');
      var d = dots(sv, 4, '#fff176');
      var r1 = S(sv, 'path', { d: 'M100 230 L132 236 L345 240', stroke: '#ffd54f', 'stroke-width': 4, fill: 'none', opacity: .8 });
      var t1 = tag(sv, 220, 80, 'سلّول‌های شبکیه نور را می‌گیرند', { fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 470, 420, 'عصب بینایی پیام را می‌برد', { fill: '#ef6c00', stroke: '#ffcc80' }), t3 = tag(sv, 600, 80, 'رنگ و شکل را تشخیص می‌دهیم', { fill: '#ad1457', stroke: '#f48fb1' });
      return function (u) {
        e.pupil(16); op(r1, .5 + .4 * Math.sin(u * 6)); tr(img, 345, 240, 1); op(img, seg(u, .5, .5));
        runDots(d, p, u, .8, seg(u, 1.6, .4));
        var b = seg(u, 3, .6); tr(inB, 600, 236, b + .001, u * 40); op(inB, b);
        var g = .5 + .5 * Math.sin(u * 5); br.body.setAttribute('fill', b > 0 ? 'rgb(248,' + Math.round(187 - g * 50) + ',' + Math.round(208 - g * 40) + ')' : '#f8bbd0');
        t1.show(seg(u, .6, .5)); t2.show(seg(u, 1.8, .5)); t3.show(seg(u, 3.2, .5));
      };
    },
    /* ۱۱. عینک زهرا: تختهٔ کلاس تار، با عینک واضح */
    glasses: function (sv) {
      skyRect(sv, '#fff8e1', '#ffe0b2');
      var fid = F.id('bl'), fl = S(F.defs(sv), 'filter', { id: fid, x: '-10%', y: '-10%', width: '120%', height: '120%' }), gb = S(fl, 'feGaussianBlur', { stdDeviation: 6 });
      var board = S(sv, 'g', { filter: 'url(#' + fid + ')' });
      S(board, 'rect', { x: 170, y: 40, width: 420, height: 190, rx: 10, fill: '#2e7d32', stroke: '#6d4c41', 'stroke-width': 12 });
      F.text(board, 380, 110, 'چشم و گوش', { size: 40, fill: '#fff' }); F.text(board, 380, 170, 'خبررسان‌های بدن', { size: 32, fill: '#fff59d' });
      for (var i = 0; i < 3; i++) S(sv, 'rect', { x: 120 + i * 200, y: 300, width: 120, height: 16, rx: 4, fill: '#a1887f' });
      var z = girl(sv, 380, 330, { s: 1.25, scarf: '#90caf9', shirt: '#5c6bc0' });
      var gl = glasses(sv);
      var t = tag(sv, 380, 270, '', { size: 24, fill: '#e65100', stroke: '#ffb74d' });
      return function (u) {
        var on = seg(u, 2.4, 1);
        gb.setAttribute('stdDeviation', (6 * (1 - on)).toFixed(2));
        z.set(u, { look: 0, arm: on > 0 && on < 1 ? 150 : 10, arm2: on > 0 && on < 1 ? -150 : -10 });
        var gy = lerp(240, 330 - 22 * 1.25 - 0, on); tr(gl, 380, gy, 1.25); op(gl, seg(u, 1.6, .5));
        t.setText(on > .95 ? '👓 با عینک: واضح!' : '😕 بدون عینک: تار'); t.show(1);
      };
    },
    /* ۱۲. روزنامه روی دیوار: آرام‌آرام دور شو */
    newsWall: function (sv) {
      skyRect(sv, '#f1f8e9', '#dcedc8');
      S(sv, 'rect', { x: 0, y: 0, width: 150, height: 528, fill: '#e0e0e0' });
      var fid = F.id('nb'), fl = S(F.defs(sv), 'filter', { id: fid }), gb = S(fl, 'feGaussianBlur', { stdDeviation: 0 });
      var np = S(sv, 'g', {}); S(np, 'rect', { x: 30, y: 90, width: 110, height: 150, fill: '#fafafa', stroke: '#9e9e9e', 'stroke-width': 3 });
      var lines = S(np, 'g', { filter: 'url(#' + fid + ')' });
      F.text(lines, 85, 118, 'روزنامه', { size: 18, fill: '#263238' });
      for (var i = 0; i < 7; i++) S(lines, 'rect', { x: 42, y: 132 + i * 14, width: 86 - (i % 3) * 12, height: 6, fill: '#607d8b' });
      ground(sv, 410, '#bcaaa4', '#a1887f');
      var tape = S(sv, 'rect', { x: 150, y: 420, height: 18, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 2 });
      var g = girl(sv, 200, 410, { s: .95, flip: 1 });
      var t = tag(sv, 420, 80, '', { size: 26, fill: '#33691e', stroke: '#aed581' });
      var t2 = tag(sv, 420, 140, '', { size: 22, fill: '#e65100', stroke: '#ffb74d' });
      return function (u) {
        var p = cl(u / 7), x = 200 + p * 420, cm = Math.round(10 + p * 50);
        g.set(u, { look: 0, arm: 10 + Math.sin(u * 5) * 14, arm2: -10 - Math.sin(u * 5) * 14 });
        g.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (410 - Math.abs(Math.sin(u * 5)) * (p < 1 ? 4 : 0)).toFixed(1) + ') scale(-.95 .95)');
        tape.setAttribute('width', Math.max(1, x - 150).toFixed(1));
        gb.setAttribute('stdDeviation', Math.max(0, (cm - 30) / 6).toFixed(2));
        t.setText('📏 ' + FA(cm) + ' سانتی‌متر'); t.show(1);
        t2.setText(cm < 28 ? 'راحت می‌خوانم' : cm < 36 ? 'هنوز می‌خوانم…' : 'خواندن سخت شد! همین‌جا بایست'); t2.show(seg(u, .5, .5));
      };
    },
    /* ۱۳. تصویر روی شبکیه = واضح */
    focus: function (sv) { return focusAnim(sv, 'ok'); },
    /* ۱۴. نزدیک‌بین: تصویر جلوی شبکیه؛ با عدسی کمکی درست می‌شود */
    nearFar: function (sv) { return focusAnim(sv, 'near'); },
    /* ۱۵. پلک زدن: جلوی گرد و خاک و پخش اشک */
    blink: function (sv) {
      skyRect(sv, '#e0f7fa', '#b2ebf2');
      var e = eyeF(sv); e.place(380, 250, 1.3);
      var tear = S(sv, 'path', { d: 'M560 160 Q570 180 560 190 Q550 180 560 160 Z', fill: '#4fc3f7' });
      var wet = S(sv, 'ellipse', { cx: 380, cy: 250, rx: 180, ry: 90, fill: '#81d4fa', opacity: 0 });
      var dust = []; for (var i = 0; i < 9; i++) dust.push(S(sv, 'circle', { r: 4 + i % 3 * 2, fill: '#8d6e63' }));
      var t1 = tag(sv, 380, 60, '🛡️ پلک: جلوی گرد و خاک', { fill: '#5d4037', stroke: '#bcaaa4' }), t2 = tag(sv, 380, 430, '💧 پلک زدن: اشک پخش می‌شود؛ چشم مرطوب', { fill: '#0277bd', stroke: '#81d4fa' });
      return function (u) {
        var cyc = u % 2.4, bl = cyc > 1.9 && cyc < 2.3 ? Math.sin((cyc - 1.9) / .4 * Math.PI) : 0;
        e.set({ pupil: 20, iris: IRIS[3], blink: bl });
        dust.forEach(function (d, i) { var p = ((u * .5) + i / 9) % 1, x = 760 - p * 400 + Math.sin(i) * 40, y = 120 + (i * 37) % 260 + Math.sin(u * 3 + i) * 10; if (bl > .5 && p > .6) { x += 40; } d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); op(d, (u < 4 ? 1 : .3) * (1 - Math.max(0, p - .8) * 5)); });
        op(wet, bl * .5 + (cyc > 2.3 ? .25 * (1 - (cyc - 2.3) / .1) : 0)); tr(tear, 0, (u * 40) % 60); op(tear, u > 3 ? .9 : 0);
        t1.show(seg(u, .4, .5)); t2.show(seg(u, 3.2, .5));
      };
    },
    /* ۱۶. کارهای دیگر برای مراقبت از چشم */
    eyeTips: function (sv) { return tipsAnim(sv, [['☀️', 'به خورشید مستقیم نگاه نکن', 0], ['🤚', 'چشم را با دست کثیف نمال', 0], ['💡', 'در نور کافی درس بخوان', 1], ['📱', 'زیاد به صفحه خیره نشو', 0], ['🥕', 'میوه و سبزی بخور', 1], ['👩‍⚕️', 'معاینهٔ چشم نزد پزشک', 1]], 'مراقبت از چشم 👁️', '#1565c0'); },
    /* ۱۷. دوستان نسترن تشویق می‌کنند؛ صدا به گوش او می‌رسد */
    cheer: function (sv) {
      skyRect(sv, '#b3e5fc', '#e1f5fe');
      ground(sv, 320, '#cfd8dc', '#b0bec5');
      var fr = [girl(sv, 90, 320, { s: .9 }), girl(sv, 180, 320, { s: .9, ph: .4, scarf: '#283593' }), girl(sv, 270, 320, { s: .9, ph: .7 })];
      var n = girl(sv, 600, 320, { s: 1.2, flip: 1 });
      var b = ball(sv, 20);
      var wv = [waves(sv, 4, '#7e57c2'), waves(sv, 4, '#7e57c2'), waves(sv, 4, '#7e57c2')];
      var notes = []; for (var i = 0; i < 5; i++) { var g = S(sv, 'g', {}); F.text(g, 0, 0, ['♪', '👏', '♫', 'آفرین!', 'بزن!'][i], { size: 26, fill: '#6a1b9a' }); notes.push(g); }
      var ring = S(sv, 'circle', { fill: 'none', stroke: '#ff7043', 'stroke-width': 4 });
      var t = tag(sv, 600, 90, '👂 صدا به گوش نسترن می‌رسد', { fill: '#6a1b9a', stroke: '#ce93d8' });
      return function (u) {
        fr.forEach(function (k, i) { k.set(u, { jump: .6, arm: 150 + Math.sin(u * 8 + i) * 20, arm2: -150 - Math.sin(u * 8 + i) * 20, talk: true }); });
        n.set(u, { arm: 160 + Math.sin(u * 3) * 8, arm2: -160 - Math.sin(u * 3) * 8, look: 0 });
        tr(b, 620, 120 + Math.sin(u * 3) * 20, 1, u * 100);
        wv.forEach(function (w, i) { setWaves(w, 90 + i * 90, 280 - 25 * .9, -.15, u + i * .2, 380, .25, .5); });
        notes.forEach(function (g, i) { var p = ((u * .25) + i / 5) % 1; tr(g, lerp(120 + i * 30, 560, p), 200 - Math.sin(p * Math.PI) * 80 + i * 6); op(g, Math.sin(p * Math.PI)); });
        op(ring, 0);
        t.show(seg(u, 1.6, .5));
      };
    },
    /* ۱۸. لالهٔ گوش و سوراخ گوش */
    earOut: function (sv) {
      skyRect(sv, '#fff3e0', '#ffe0b2');
      var h = headSide(sv); h.place(380, 230, 1.9);
      var a1 = arrow(sv, '#bf360c'), a2 = arrow(sv, '#4e342e');
      var t1 = tag(sv, 130, 110, 'لالهٔ گوش', { size: 26, fill: '#bf360c', stroke: '#ffab91' }), t2 = tag(sv, 210, 380, 'سوراخ گوش ← آغاز مجرای شنوایی', { size: 22, fill: '#4e342e', stroke: '#bcaaa4' });
      var ring = S(sv, 'circle', { fill: 'none', stroke: '#ff7043', 'stroke-width': 4 });
      return function (u) {
        var s1 = seg(u, .5, .5), s2 = seg(u, 2.2, .5);
        t1.show(s1); setArrow(a1, 180, 130, 300, 190); op(a1, s1);
        t2.show(s2); setArrow(a2, 250, 360, 326, 250); op(a2, s2);
        var p = u % 1; ring.setAttribute('cx', 380 - 28 * 1.9); ring.setAttribute('cy', 230 + 8 * 1.9); ring.setAttribute('r', (8 + p * 30).toFixed(1)); op(ring, (1 - p) * s2);
      };
    },
    /* ۱۹. لیوان بی‌ته روی گوش: صدای بیشتری جمع می‌شود */
    cup: function (sv) { return collectAnim(sv, 'cup'); },
    /* ۲۰. دست پشت گوش */
    handEar: function (sv) { return collectAnim(sv, 'hand'); },
    /* ۲۱. بخش‌های گوش یکی‌یکی */
    earParts: function (sv) {
      skyRect(sv, '#fbe9e7', '#fff3e0');
      var e = earX(sv); e.place(400, 250, 1.3);
      var L = [['لالهٔ گوش', 'pinna', '#bf360c', [90, 90]], ['مجرای شنوایی', 'canal', '#d84315', [150, 420]], ['پردهٔ گوش', 'drum', '#6d4c41', [330, 60]], ['استخوان‌های کوچک', 'bones', '#5d4037', [470, 420]], ['بخش حلزونی', 'coch', '#e65100', [640, 400]], ['عصب شنوایی', 'nerve', '#f9a825', [650, 60]]];
      var items = L.map(function (l) { return { a: arrow(sv, l[2], 4), t: tag(sv, l[3][0], l[3][1], l[0], { fill: l[2], stroke: l[2], size: 21 }), l: l }; });
      return function (u) {
        e.vib(u, u > 6 ? .6 : 0);
        items.forEach(function (it, i) {
          var a = seg(u, .5 + i * 1, .5), q = e.pts[it.l[1]], X = 400 + q[0] * 1.3, Y = 250 + q[1] * 1.3, p = it.l[3];
          it.t.show(a); setArrow(it.a, p[0], p[1] + (Y > p[1] ? 20 : -20), X, Y); op(it.a, a);
        });
      };
    },
    /* ۲۲. سفر صدا: پرده می‌لرزد ← استخوان‌ها ← حلزونی ← عصب ← مغز */
    hearPath: function (sv) {
      skyRect(sv, '#ede7f6', '#fce4ec');
      var e = earX(sv); e.place(330, 270, 1.15);
      var br = brain(sv, 650, 120, .75);
      var link = S(sv, 'path', { d: 'M576 182 Q600 160 610 150', stroke: NERVE, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' });
      void link;
      var wv = waves(sv, 4, '#7e57c2'), dd = dots(sv, 4, '#fff176', 6);
      var steps = ['صدا', 'پرده', 'استخوان‌ها', 'حلزونی', 'عصب', 'مغز'];
      var chips = steps.map(function (s, i) { return tag(sv, 0, 0, s, { size: 17, fill: '#4527a0', stroke: '#b39ddb' }); });
      var nerveAbs = S(sv, 'path', { d: 'M' + P(330 + 100 * 1.15, 270) + ' Q' + P(330 + 150 * 1.15, 270 - 24 * 1.15) + ' ' + P(330 + 214 * 1.15, 270 - 76 * 1.15) + ' L610 150', fill: 'none', stroke: 'none' });
      return function (u) {
        var st = Math.min(5, Math.floor(u / 1.4));
        setWaves(wv, 30, 270, 0, u, 100, .35, 1);
        e.vib(u, st >= 1 ? 1 : 0); e.glow(st >= 3 ? .5 + .5 * Math.sin(u * 6) : 0);
        runDots(dd, nerveAbs, u, .9, st >= 4 ? 1 : 0);
        var g = .5 + .5 * Math.sin(u * 5); br.body.setAttribute('fill', st >= 5 ? 'rgb(248,' + Math.round(187 - g * 50) + ',' + Math.round(208 - g * 40) + ')' : '#f8bbd0');
        chips.forEach(function (c, i) { c.show(i <= st ? 1 : .0001, 40, 560 - i * 96); });
      };
    },
    /* ۲۳. مادّهٔ چرب گوش: نگهبان در برابر جانوران ریز */
    wax: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      S(sv, 'path', { d: 'M40 150 Q380 120 700 160 L700 360 Q380 400 40 370 Z', fill: '#ffccbc', stroke: '#d84315', 'stroke-width': 5 });
      S(sv, 'path', { d: 'M40 120 Q380 80 720 130 L720 150 Q380 110 40 150 Z M40 370 Q380 400 720 360 L720 390 Q380 430 40 400 Z', fill: BONE, stroke: BONED, 'stroke-width': 3 });
      var drum = S(sv, 'ellipse', { cx: 700, cy: 260, rx: 12, ry: 100, fill: '#ffab91', stroke: '#bf360c', 'stroke-width': 4 });
      void drum;
      var blobs = []; [[200, 160], [320, 150], [460, 156], [260, 362], [400, 372], [540, 366]].forEach(function (p) { blobs.push(S(sv, 'ellipse', { cx: p[0], cy: p[1], rx: 30, ry: 12, fill: '#fbc02d', stroke: '#f57f17', 'stroke-width': 2 })); });
      var plug = S(sv, 'ellipse', { cx: 676, cy: 260, rx: 26, ry: 70, fill: '#f9a825', stroke: '#f57f17', 'stroke-width': 3 });
      var bugs = []; for (var i = 0; i < 3; i++) { var b = S(sv, 'g', {}); S(b, 'ellipse', { rx: 12, ry: 8, fill: '#37474f' }); S(b, 'path', { d: 'M-6 -6 L-10 -14 M0 -7 L0 -15 M6 -6 L10 -14 M-6 6 L-10 14 M0 7 L0 15 M6 6 L10 14', stroke: '#37474f', 'stroke-width': 2 }); bugs.push(b); }
      var t1 = tag(sv, 380, 60, '🛡️ مادّهٔ چرب جلوی جانوران ریز را می‌گیرد', { fill: '#e65100', stroke: '#ffcc80' }), t2 = tag(sv, 380, 450 - 20, '⚠️ اگر زیاد شود، روی پرده می‌چسبد؛ پزشک آن را خارج می‌کند', { size: 18, fill: '#b71c1c', stroke: '#ef9a9a' });
      return function (u) {
        bugs.forEach(function (b, i) { var p = ((u * .3) + i / 3) % 1, x = p < .5 ? lerp(-20, 240 + i * 60, p * 2) : lerp(240 + i * 60, -20, (p - .5) * 2), y = 230 + i * 30 + Math.sin(u * 8 + i) * 6; tr(b, x, y, 1, p < .5 ? 0 : 180); op(b, u < 6 ? 1 : 0); });
        blobs.forEach(function (bl, i) { bl.setAttribute('rx', (30 + Math.sin(u * 2 + i) * 3).toFixed(1)); });
        var pl = seg(u, 4.5, 1.2) * (1 - seg(u, 7.5, 1)); plug.setAttribute('rx', (26 * pl + .01).toFixed(1)); op(plug, pl);
        t1.show(seg(u, .5, .5)); t2.show(seg(u, 4.6, .5));
      };
    },
    /* ۲۴. چهار قانون مراقبت از گوش */
    earRules: function (sv) { return tipsAnim(sv, [['✏️', 'چیز نوک‌تیز در گوش', 0], ['📢', 'داد زدن در گوش', 0], ['✋', 'ضربه زدن به گوش', 0], ['🔊', 'صدای خیلی بلند', 0]], 'مراقبت از گوش 👂', '#6a1b9a'); },
    /* ۲۵. خلاصه */
    summary: function (sv) {
      skyRect(sv, '#e8eaf6', '#fce4ec');
      var br = brain(sv, 380, 250, 1.1, { face: 1 });
      var e = eyeF(sv); e.place(140, 170, .42);
      var h = headSide(sv); h.place(640, 170, .7, true);
      var p1 = S(sv, 'path', { d: 'M200 190 Q260 210 316 236', fill: 'none', stroke: NERVE, 'stroke-width': 9, 'stroke-linecap': 'round' }), p2 = S(sv, 'path', { d: 'M620 190 Q520 200 446 236', fill: 'none', stroke: NERVE, 'stroke-width': 9, 'stroke-linecap': 'round' });
      var d1 = dots(sv, 3), d2 = dots(sv, 3, '#ce93d8');
      var W = [['قرنیه ← مردمک ← عدسی ← شبکیه', 140, 300, '#1565c0'], ['عصب بینایی', 140, 350, '#ef6c00'], ['لاله ← پرده ← استخوان‌ها ← حلزونی', 610, 300, '#6a1b9a'], ['عصب شنوایی', 620, 350, '#ef6c00']];
      var tg = W.map(function (w) { return tag(sv, w[1], w[2], w[0], { size: 17, fill: w[3], stroke: w[3] }); });
      var lab = F.pill(sv, 380, 60, 'چه خبر؟ چشم و گوش خبر می‌آورند', { size: 26, fill: '#0d47a1', stroke: '#64b5f6' });
      return function (u) {
        e.set({ pupil: 20, iris: IRIS[0], blink: ((u * .3) % 1) < .04 ? 1 : 0 });
        runDots(d1, p1, u, .7); runDots(d2, p2, u + .4, .7);
        tg.forEach(function (t, i) { t.show(seg(u, .6 + i * .9, .5)); });
        F.pop(lab.g, 380, 60, cl(u / .6));
        var g = .5 + .5 * Math.sin(u * 4); br.body.setAttribute('fill', 'rgb(248,' + Math.round(187 - g * 40) + ',' + Math.round(208 - g * 30) + ')');
      };
    },
    /* ۲۶. جشن پایان درس */
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff9c4');
      var sun = F.sun(sv, 690, 70, 32);
      var kids = [girl(sv, 150, 300, { s: 1 }), girl(sv, 300, 300, { s: 1, scarf: '#90caf9', shirt: '#5c6bc0', ph: .3 }), F.kid(sv, 460, 300, { s: 1, shirt: '#42a5f5', ph: .5 }), F.kid(sv, 610, 300, { s: 1, shirt: '#66bb6a', ph: .8 })];
      var gl = glasses(sv);
      var conf = []; for (var i = 0; i < 60; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] }));
      var st = sparkles(sv, 12, [60, 60, 640, 300]);
      var lab = F.pill(sv, 380, 60, '🎉 آفرین! درس «چه خبر؟ (۱)» تمام شد', { size: 25, fill: '#e65100', stroke: '#ffb300' });
      return function (u) {
        sun.set(u);
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        tr(gl, 300, 300 - 22 - Math.abs(Math.sin(u * 5)) * 12, 1);
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 60) % 1, x = (i * 67) % 760 + Math.sin(u * 2 + i) * 22, y = -20 + p * 560; c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', y.toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); });
        twinkleAll(st, u, 1.1); F.pop(lab.g, 380, 60, cl((u - .2) / .6));
      };
    }
  };

  /* راه نور در چشم (lightPath و pathSteps) */
  function lightAnim(sv, steps) {
    skyRect(sv, '#e3f2fd', '#e8eaf6');
    var X = 430, Y = 260, s = 1.35;
    var bf = ball(sv, 34, 'foot'); tr(bf, 70, Y);
    var e = eyeX(sv); e.place(X, Y, s);
    var rays = [-28, 0, 28].map(function () { return S(sv, 'path', { stroke: '#ffd54f', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: .9 }); });
    var img = ball(sv, 9, 'foot');
    var names = ['جسم', 'قرنیه', 'مردمک', 'عدسی', 'شبکیه'], keys = [null, 'cornea', 'pupil', 'lens', 'back'];
    var chips = names.map(function (n) { return tag(sv, 0, 0, n, { size: 20, fill: '#0d47a1', stroke: '#90caf9' }); });
    var hl = S(sv, 'circle', { r: 26, fill: 'none', stroke: '#ff7043', 'stroke-width': 5 });
    var tl = tag(sv, 380, 60, '', { size: 24, fill: '#e65100', stroke: '#ffb74d' });
    return function (u) {
      e.pupil(16);
      var p = cl(u / 3.2);
      var lx = X + (-70) * s, rx = X + 100 * s;
      rays.forEach(function (r, i) {
        var dy = [-28, 0, 28][i], cx = X + (-124) * s, cy = Y + dy * .55 * s;
        var d = 'M' + P(100, Y + dy * .3) + ' L' + P(cx, cy) + ' L' + P(lx, Y + dy * .35 * s) + ' L' + P(rx, Y);
        r.setAttribute('d', d); var L = r.getTotalLength(); r.setAttribute('stroke-dasharray', L.toFixed(0)); r.setAttribute('stroke-dashoffset', (L * (1 - p)).toFixed(0));
      });
      tr(img, rx - 6, Y, 1, 180); op(img, seg(u, 3.1, .4));
      if (steps) {
        var st = Math.min(4, Math.floor(u / 1.2));
        chips.forEach(function (c, i) { c.show(i <= st ? 1 : .0001, 120, 680 - i * 140); });
        var k = keys[st], q = k ? e.pts[k] : [-250, 0];
        hl.setAttribute('cx', (X + q[0] * s).toFixed(1)); hl.setAttribute('cy', (Y + q[1] * s).toFixed(1)); op(hl, .5 + .5 * Math.sin(u * 8));
        op(tl.g, 0);
      } else {
        chips.forEach(function (c) { op(c.g, 0); }); op(hl, 0);
        tl.setText(u < 3.2 ? 'نور از مردمک و عدسی می‌گذرد…' : 'تصویر روی شبکیه تشکیل شد!'); tl.show(1);
      }
    };
  }
  /* تمرکز تصویر: ok = روی شبکیه؛ near = جلوی شبکیه و سپس عدسی کمکی */
  function focusAnim(sv, mode) {
    skyRect(sv, '#f3e5f5', '#e8eaf6');
    var X = 430, Y = 250, s = 1.3;
    var tree = S(sv, 'g', {}); S(tree, 'rect', { x: -6, y: 0, width: 12, height: 40, fill: '#6d4c41' }); S(tree, 'circle', { cx: 0, cy: -10, r: 28, fill: '#43a047' }); tr(tree, 80, Y);
    var e = eyeX(sv); e.place(X, Y, s);
    var rays = [-1, 1].map(function () { return S(sv, 'path', { stroke: '#ffd54f', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }); });
    var spot = S(sv, 'circle', { fill: '#43a047', opacity: .8 });
    var gl = S(sv, 'path', { d: 'M-14 -60 Q0 0 -14 60 L14 60 Q0 0 14 -60 Z', fill: 'rgba(179,229,252,.7)', stroke: '#0277bd', 'stroke-width': 4 });
    var t = tag(sv, 380, 60, '', { size: 24, fill: '#4a148c', stroke: '#ce93d8' });
    var inset = S(sv, 'g', {}); var fid = F.id('fb'), fl = S(F.defs(sv), 'filter', { id: fid }), gb = S(fl, 'feGaussianBlur', { stdDeviation: 0 });
    S(inset, 'rect', { x: 560, y: 380, width: 180, height: 60, rx: 12, fill: '#fff', stroke: '#b39ddb', 'stroke-width': 3 });
    var itree = S(inset, 'g', { filter: 'url(#' + fid + ')' }); S(itree, 'rect', { x: 596, y: 404, width: 6, height: 24, fill: '#6d4c41' }); S(itree, 'circle', { cx: 599, cy: 400, r: 14, fill: '#43a047' });
    var book = S(inset, 'g', {}); S(book, 'rect', { x: 650, y: 396, width: 60, height: 34, rx: 3, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 2 }); S(book, 'path', { d: 'M680 396 V430', stroke: '#f9a825', 'stroke-width': 2 });
    return function (u) {
      e.pupil(16);
      var near = mode === 'near', fix = near ? seg(u, 5, 1.2) : 0;
      var focusX = near ? lerp(X + 40 * s, X + 98 * s, fix) : X + 98 * s;
      var gx = lerp(220, 250, fix); tr(gl, gx, Y, 1); op(gl, fix);
      rays.forEach(function (r, i) {
        var sg = i ? 1 : -1, ly = Y + sg * 30 * s;
        var d = 'M' + P(110, Y + sg * 18) + ' L' + P(X - 70 * s, ly) + ' L' + P(focusX, Y) + ' L' + P(X + 98 * s, Y - sg * (X + 98 * s - focusX) * .45);
        r.setAttribute('d', d);
      });
      var blur = Math.abs(X + 98 * s - focusX) / 6;
      spot.setAttribute('cx', (X + 96 * s).toFixed(1)); spot.setAttribute('cy', Y); spot.setAttribute('r', (6 + blur).toFixed(1)); op(spot, Math.max(.25, .9 - blur * .04));
      gb.setAttribute('stdDeviation', (near ? 3.5 * (1 - fix) : 0).toFixed(2));
      op(inset, near ? 1 : 0);
      t.setText(!near ? '✅ تصویر درست روی شبکیه: واضح' : fix < .5 ? '👓 نزدیک‌بین: تصویر جسم دور جلوی شبکیه؛ تار' : '✅ با عدسی کمکی: روی شبکیه؛ واضح'); t.show(1);
    };
  }
  /* کارت‌های مراقبت (درست ✅ / نادرست ❌) */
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
  /* جمع کردن صدا: بدون لیوان/با لیوان یا با دست */
  function collectAnim(sv, kind) {
    skyRect(sv, '#f3e5f5', '#ede7f6');
    var fr = F.kid(sv, 120, 300, { s: 1.1, shirt: '#ef5350' });
    var h = headSide(sv); h.place(560, 220, 1.3);
    var ex = 560 - 28 * 1.3, ey = 220 + 4 * 1.3;
    var cup = S(sv, 'g', {}); S(cup, 'path', { d: 'M0 -22 L-90 -60 L-90 60 L0 22 Z', fill: '#efebe9', stroke: '#8d6e63', 'stroke-width': 4 }); for (var i = 0; i < 4; i++) S(cup, 'path', { d: 'M' + (-20 - i * 20) + ' ' + (-26 - i * 9) + ' V' + (26 + i * 9), stroke: '#bcaaa4', 'stroke-width': 3 });
    var hand = S(sv, 'g', {}); S(hand, 'path', { d: 'M14 -70 Q-56 -72 -62 0 Q-56 72 14 70 L18 48 Q-30 44 -32 0 Q-30 -44 18 -48 Z', fill: '#ffd3b0', stroke: '#8d5a3a', 'stroke-width': 4 }); S(hand, 'path', { d: 'M-40 -40 Q-50 -20 -52 0 M-40 40 Q-50 20 -52 0', fill: 'none', stroke: '#c98d64', 'stroke-width': 3 });
    var wv = waves(sv, 6, '#7e57c2');
    var meter = S(sv, 'g', {}); S(meter, 'rect', { x: 690, y: 330, width: 40, height: 110, rx: 10, fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 3 });
    var bars = []; for (var b = 0; b < 5; b++) bars.push(S(meter, 'rect', { x: 696, y: 420 - b * 20, width: 28, height: 14, rx: 4, fill: ['#66bb6a', '#9ccc65', '#ffee58', '#ffa726', '#ef5350'][b] }));
    var t = tag(sv, 380, 60, '', { size: 24, fill: '#4a148c', stroke: '#ce93d8' });
    return function (u) {
      var on = seg(u, 3, .8);
      fr.set(u, { talk: true, arm: 20, look: 6 });
      tr(cup, ex - 4 + (1 - on) * -60, ey, 1); op(cup, kind === 'cup' ? on : 0);
      hand.setAttribute('transform', 'translate(' + (ex + 10) + ' ' + (ey - 2) + ')'); op(hand, kind === 'hand' ? on : 0);
      setWaves(wv, 160, 270, -.12, u, ex - 180, .3 + on * .12, .7);
      var lev = 2 + Math.round(on * 3) - (Math.sin(u * 9) > .6 ? 1 : 0);
      bars.forEach(function (bb, i) { op(bb, i < lev ? 1 : .15); });
      t.setText(on < .5 ? '🔉 بدون ' + (kind === 'cup' ? 'لیوان' : 'دست') + ': صدای معمولی' : kind === 'cup' ? '🔊 با لیوان: بلندتر و واضح‌تر' : '🔊 دست پشت گوش: صدای بیشتر جمع می‌شود'); t.show(1);
    };
  }

  /* ═════════════════════════ بازی‌ها و آزمایشگاه‌ها ═════════════════════════ */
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

  /* ═════════ ۱) ساختمان چشم (صفحه‌های ۴۶ و ۴۷) ═════════ */
  function eyeGame(root, G) {
    var M = { n: 0 };
    function start() {
      M.n = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> روی بخشی از کرهٔ چشم که خواسته شده <b>بزن</b>.');
      var sv = sim(root, G, 760, 440, 'برش کرهٔ چشم برای پیدا کردن بخش‌ها', 640);
      S(sv, 'rect', { width: 760, height: 440, fill: '#f3f6ff' });
      var X = 360, Y = 220, s = 1.4, e = eyeX(sv); e.place(X, Y, s);
      var pt = function (k, r) { var q = e.pts[k]; return [X + q[0] * s, Y + q[1] * s, r]; };
      var parts = { cornea: pt('cornea', 24), iris: pt('iris', 22), pupil: pt('pupil', 18), lens: pt('lens', 24), retina: pt('retina', 30), nerve: pt('nerve', 30) };
      parts.cornea.push(-30, 92); parts.pupil.push(0, 112); parts.lens.push(46, 0); parts.iris.push(0, -6);
      var Q = G.shuffle([
        { k: 'cornea', name: 'قرنیه', q: 'قَرنیه، پردهٔ شفّاف جلوی چشم، کجاست؟', ok: 'قرنیه شفّاف است و روی عنبیه را می‌پوشاند.' },
        { k: 'iris', name: 'عنبیه', q: 'عِنَبیه، بخش رنگی چشم، کجاست؟', ok: 'عنبیه به چشم رنگ می‌دهد.' },
        { k: 'pupil', name: 'مردمک', q: 'مَردُمَک، سوراخ وسط عنبیه، کجاست؟', ok: 'نور از مردمک وارد چشم می‌شود.' },
        { k: 'lens', name: 'عدسی', q: 'عدسی چشم کجاست؟', ok: 'عدسی پشت مردمک است.' },
        { k: 'retina', name: 'شبکیه', q: 'شَبَکیه، پرده‌ای که تصویر روی آن تشکیل می‌شود، کجاست؟', ok: 'شبکیه در عقب کرهٔ چشم است.' },
        { k: 'nerve', name: 'عصب بینایی', q: 'عصب بینایی کجاست؟', ok: 'عصب بینایی پیام را از پشت چشم به مغز می‌برد.' }
      ]);
      var h2 = G.el('div', '', root), w = G.el('div', '', root);
      hunt(root, G, sv, parts, Q, M, function () {
        G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> راه نور را از جسم تا مغز به ترتیب بچین.');
        G.order(h2, {
          q: 'راه نور در چشم',
          steps: ['نور از جسم به چشم می‌رسد', 'نور از قرنیه می‌گذرد', 'نور از مردمک وارد چشم می‌شود', 'نور از عدسی عبور می‌کند', 'تصویر روی شبکیه تشکیل می‌شود', 'عصب بینایی پیام را به مغز می‌برد'],
          onDone: function (m) {
            M.n += m;
            asks(w, G, [
              { id: 'mirror', q: 'کدام بخش‌های چشم را در آینه می‌توانیم ببینیم؟', opts: ['قرنیه، عنبیه و مردمک', 'عدسی و شبکیه', 'عصب بینایی'], why: 'قرنیه، عنبیه و مردمک در جلوی چشم‌اند؛ بقیهٔ بخش‌ها مثل شبکیه داخل کاسهٔ چشم پنهان‌اند.' },
              { id: 'skull', q: 'چرا بیشتر قسمت‌های چشم به‌خوبی محافظت می‌شوند؟', opts: ['چون درون استخوان سر قرار دارند', 'چون رنگی هستند', 'چون عینک می‌زنیم'], why: 'کرهٔ چشم در کاسه‌ای از استخوان سر نشسته و فقط جلوی آن بیرون است؛ استخوان مثل سپر از آن نگهداری می‌کند.' }
            ], function (mm) { M.n += mm; G.done(G.starsFor(M.n), 10, 10); again(w, G, start); });
          }
        });
      });
    }
    start();
  }

  /* ═════════ ۲) آزمایشگاه مردمک (صفحهٔ ۴۷) ═════════ */
  function pupilGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'نور اتاق را با لغزنده کم و زیاد کن و مردمک دوستت را تماشا کن. بعد اندازهٔ مردمک را در سه حالت <b>ثبت</b> کن.');
      var sv = sim(root, G, 600, 360, 'چشم دوست در نور کم و زیاد', 560);
      var back = S(sv, 'rect', { width: 600, height: 360, fill: '#fffde7' });
      var dark = S(sv, 'rect', { width: 600, height: 360, fill: '#0d1b2a', opacity: 0 });
      var e = eyeF(sv); e.place(300, 190, .95);
      var sunI = S(sv, 'text', { x: 40, y: 56, 'font-size': 40 }); sunI.textContent = '☀️';
      var L = 50, rec = {};
      function draw() { var l = L / 100; op(dark, (1 - l) * .85); e.set({ pupil: lerp(44, 11, l), iris: IRIS[0] }); sunI.textContent = l > .66 ? '☀️' : l > .33 ? '⛅' : '🌙'; }
      slider(root, G, { label: '💡 نور اتاق', min: 0, max: 100, value: 50, fmt: function (v) { return v > 66 ? 'نور زیاد' : v > 33 ? 'نور معمولی' : 'تاریک'; }, on: function (v) { L = v; draw(); } });
      var tb = G.el('div', 'bk-tw', root);
      tb.innerHTML = '<table class="bk-table bk-fit"><thead><tr><th>حالت</th><th>اندازهٔ مردمک</th></tr></thead><tbody><tr><td>کنار پنجرهٔ پرنور</td><td data-k="hi">…</td></tr><tr><td>نور معمولی کلاس</td><td data-k="mid">…</td></tr><tr><td>جای تاریک</td><td data-k="lo">…</td></tr></tbody></table>';
      var bh = G.el('div', '', root), msg = msgBox(root, G), w = G.el('div', '', root);
      btn(bh, G, '📝 ثبت اندازهٔ مردمک در این نور', function rec1() {
        var k = L > 66 ? 'hi' : L > 33 ? 'mid' : 'lo', sz = L > 66 ? 'تنگ (کوچک)' : L > 33 ? 'متوسّط' : 'گشاد (بزرگ)';
        rec[k] = 1; tb.querySelector('[data-k="' + k + '"]').textContent = sz;
        say(msg, true, 'ثبت شد: ' + sz + '. ' + (Object.keys(rec).length < 3 ? 'حالا نور را تغییر بده و حالت دیگری را ثبت کن.' : 'هر سه حالت ثبت شد!'));
        if (Object.keys(rec).length < 3) { btn(bh, G, '📝 ثبت اندازهٔ مردمک در این نور', rec1); return; }
        asks(w, G, [
          { id: 'hi', q: 'در نور زیاد، مردمک چه تغییری می‌کند؟', opts: ['تنگ می‌شود', 'گشاد می‌شود', 'تغییری نمی‌کند'], why: 'نور زیاد به چشم آسیب می‌زند؛ مردمک تنگ می‌شود تا نور کمتری وارد چشم شود.' },
          { id: 'lo', q: 'در جای تاریک، مردمک چه تغییری می‌کند؟', opts: ['گشاد می‌شود', 'تنگ می‌شود', 'بسته می‌شود'], why: 'در تاریکی نور کم است؛ مردمک گشاد می‌شود تا نور بیشتری وارد چشم شود و بهتر ببینیم.' },
          { id: 'why', q: 'از این آزمایش چه نتیجه‌ای می‌گیریم؟', opts: ['مردمک میزان نوری را که وارد چشم می‌شود، تنظیم می‌کند', 'مردمک رنگ چشم را عوض می‌کند', 'مردمک پیام را به مغز می‌برد'], why: 'مردمک مثل پنجره‌ای است که خودبه‌خود باز و بسته می‌شود و مقدار نورِ واردشده به چشم را تنظیم می‌کند.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 6, 6); again(w, G, start); });
      });
      draw(); void back;
      loop(sv, function (t) { e.set({ pupil: lerp(44, 11, L / 100), iris: IRIS[0], blink: ((t * .3) % 1) < .04 ? 1 : 0 }); });
    }
    start();
  }

  /* ═════════ ۳) روزنامه روی دیوار (صفحه‌های ۴۸ و ۴۹) ═════════ */
  function readGame(root, G) {
    var M = 0;
    var TYPES = [
      { k: 'n', t: '🙂 چشم معمولی', max: 42, min: 8 },
      { k: 'near', t: '👓 نزدیک‌بین (بدون عینک)', max: 22, min: 6 },
      { k: 'far', t: '📖 دوربین (بدون عینک)', max: 70, min: 38 },
      { k: 'nearG', t: '😎 نزدیک‌بین با عینک', max: 42, min: 8 }
    ];
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'چهار دانش‌آموز با چشم‌های گوناگون جلوی روزنامه می‌ایستند. یکی را انتخاب کن، با لغزنده او را از روزنامه دور کن و <b>دورترین فاصله‌ای</b> را که هنوز می‌تواند بخواند، ثبت کن.');
      var cur = TYPES[0], D = 20, done = {};
      var tb = G.el('div', 'bk-tw', root);
      tb.innerHTML = '<table class="bk-table bk-fit"><thead><tr><th>دانش‌آموز</th><th>کمتر از ۳۰</th><th>حدود ۳۰</th><th>بیش از ۳۰</th></tr></thead><tbody>' + TYPES.map(function (x) { return '<tr data-k="' + x.k + '"><td>' + esc(x.t) + '</td><td></td><td></td><td></td></tr>'; }).join('') + '</tbody></table>';
      var pick = btns(root, G, TYPES.map(function (x) { return { t: x.t, on: function () { cur = x; draw(); } }; })); pick.set(0);
      var sv = sim(root, G, 600, 260, 'روزنامه روی دیوار و فاصلهٔ دانش‌آموز', 600);
      S(sv, 'rect', { width: 600, height: 260, fill: '#f1f8e9' }); S(sv, 'rect', { width: 90, height: 260, fill: '#e0e0e0' });
      var fid = F.id('rb'), fl = S(F.defs(sv), 'filter', { id: fid }), gb = S(fl, 'feGaussianBlur', { stdDeviation: 0 });
      S(sv, 'rect', { x: 20, y: 40, width: 66, height: 96, fill: '#fafafa', stroke: '#9e9e9e', 'stroke-width': 2 });
      var tx = S(sv, 'g', { filter: 'url(#' + fid + ')' }); for (var i = 0; i < 8; i++) S(tx, 'rect', { x: 28, y: 50 + i * 10, width: 50 - (i % 3) * 8, height: 4, fill: '#455a64' });
      S(sv, 'rect', { x: 0, y: 200, width: 600, height: 60, fill: '#bcaaa4' });
      var tape = S(sv, 'rect', { x: 90, y: 206, height: 12, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 2 });
      var kid = girl(sv, 150, 200, { s: .7, flip: 1 }), gl = glasses(sv);
      var big = S(sv, 'g', {}); S(big, 'rect', { x: 380, y: 20, width: 200, height: 120, rx: 12, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 2 });
      var bt = S(big, 'g', { filter: 'url(#' + fid + ')' }); F.text(bt, 480, 62, 'خبر امروز', { size: 24, fill: '#263238' }); F.text(bt, 480, 100, 'چشم و گوش', { size: 20, fill: '#455a64' });
      var bh, msg, w;
      function blur() { if (D <= cur.max && D >= cur.min) return 0; return D > cur.max ? (D - cur.max) / 4 : (cur.min - D) / 2.5; }
      function draw() {
        var x = 90 + D * 7; kid.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 200) scale(-.7 .7)'); tape.setAttribute('width', (x - 90).toFixed(1));
        tr(gl, x, 200 - 22 * .7, .7); op(gl, cur.k === 'nearG' ? 1 : 0);
        gb.setAttribute('stdDeviation', Math.min(6, blur()).toFixed(2));
      }
      slider(root, G, { label: '📏 فاصله از روزنامه', min: 5, max: 70, value: 20, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) { D = v; draw(); } });
      bh = G.el('div', '', root); msg = msgBox(root, G); w = G.el('div', '', root);
      btn(bh, G, '📝 ثبت: این دورترین جایی است که می‌خواند', function recF() {
        var b = blur(), ok = b < .4 && D >= cur.max - 6;
        G.answer({ id: 'read-' + cur.k, q: 'دورترین فاصلهٔ خواندن: ' + cur.t, ans: FA(D) + ' سانتی‌متر', correct: 'حدود ' + FA(cur.max) + ' سانتی‌متر', ok: ok, attempts: 1 });
        if (!ok) { M++; say(msg, false, b >= .4 ? 'در این فاصله نوشته تار است و نمی‌تواند بخواند. کمی نزدیک‌تر بیا.' : 'هنوز می‌تواند بخواند! کمی دورتر برو تا خواندن سخت شود.'); }
        else {
          var col = cur.max < 27 ? 1 : cur.max <= 45 ? 2 : 3;
          var row = tb.querySelector('tr[data-k="' + cur.k + '"]'); [1, 2, 3].forEach(function (c) { row.children[c].textContent = c === col ? '✔ ' + FA(D) : ''; });
          done[cur.k] = 1; say(msg, true, 'ثبت شد! ' + cur.t + ' تا حدود ' + FA(D) + ' سانتی‌متر را می‌خواند.' + (Object.keys(done).length < 4 ? ' حالا دانش‌آموز دیگری را انتخاب کن.' : ''));
        }
        if (Object.keys(done).length < 4) { btn(bh, G, '📝 ثبت: این دورترین جایی است که می‌خواند', recF); return; }
        asks(w, G, [
          { id: 'most', q: 'بیشتر دانش‌آموزان (با چشم معمولی) نوشته را تا چه فاصله‌ای راحت می‌خوانند؟', opts: ['حدود ۳۰ سانتی‌متر یا کمی بیشتر', 'فقط از ۵ سانتی‌متری', 'از ۲ متری'], why: 'چشم معمولی نوشته را در فاصلهٔ حدود ۳۰ سانتی‌متر یا کمی بیشتر به‌راحتی و واضح می‌بیند.' },
          { id: 'near', q: 'دانش‌آموز نزدیک‌بین بدون عینک چه حالی داشت؟', opts: ['فقط از فاصلهٔ نزدیک می‌توانست بخواند', 'از دور بهتر می‌خواند', 'اصلاً نمی‌توانست ببیند'], why: 'نزدیک‌بین چیزهای نزدیک را خوب می‌بیند ولی دورها را تار؛ برای همین فقط از نزدیک می‌توانست بخواند.' },
          { id: 'glass', q: 'وقتی دانش‌آموز نزدیک‌بین عینک زد، چه شد؟', opts: ['مثل بقیّه از فاصلهٔ مناسب خواند', 'باز هم فقط از نزدیک خواند', 'دیگر نتوانست بخواند'], why: 'عدسی عینک کمک می‌کند تصویر درست روی شبکیه بیفتد؛ پس او هم مثل بقیّه از فاصلهٔ مناسب خواند.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 7, 7); again(w, G, start); });
      });
      draw();
      loop(sv, function (t) { kid.set(t, { look: 0 }); kid.g.setAttribute('transform', 'translate(' + (90 + D * 7).toFixed(1) + ' 200) scale(-.7 .7)'); });
    }
    start();
  }

  /* ═════════ ۴) نزدیک‌بین یا دوربین؟ (صفحهٔ ۴۹) ═════════ */
  function glassGame(root, G) {
    var host = G.el('div', '', root), w = G.el('div', '', root), M = 0;
    G.sort(host, {
      q: 'این جمله دربارهٔ نزدیک‌بین است یا دوربین؟',
      bins: [{ k: 'n', title: '👓 نزدیک‌بین' }, { k: 'f', title: '📖 دوربین' }],
      items: [
        { t: '🏫 نوشته‌های دورِ تختهٔ کلاس را تار می‌بیند', k: 'n', why: 'درست! نزدیک‌بین اجسام دور را واضح نمی‌بیند.' },
        { t: '📕 کتاب جلوی چشمش را خوب می‌خواند', k: 'n', why: 'نزدیک‌بین چیزهای نزدیک را خوب می‌بیند؛ مشکلش با دیدن دورهاست.' },
        { t: '🚌 شمارهٔ اتوبوسِ دور را نمی‌تواند بخواند', k: 'n', why: 'نزدیک‌بین چیزهای دور را تار می‌بیند؛ پس شمارهٔ اتوبوس دور را نمی‌خواند.' },
        { t: '👧 زهرا که در ردیف آخر می‌نشیند و عینک می‌زند', k: 'n', why: 'از ردیف آخر، تخته دور است؛ زهرا برای دیدن دورها عینک لازم دارد، پس نزدیک‌بین است.' },
        { t: '🧵 نخ کردن سوزنِ نزدیک برایش سخت است', k: 'f', why: 'درست! دوربین اجسام نزدیک را واضح نمی‌بیند.' },
        { t: '📱 نوشته‌های گوشیِ نزدیک چشم را تار می‌بیند', k: 'f', why: 'دوربین دورها را خوب می‌بیند ولی نزدیک‌ها را تار؛ پس نوشتهٔ نزدیک برایش تار است.' },
        { t: '📰 روزنامه را دور از چشم نگه می‌دارد تا بخواند', k: 'f', why: 'فرد دوربین چیزهای دور را بهتر می‌بیند؛ برای همین روزنامه را دور نگه می‌دارد.' },
        { t: '🏔️ کوه‌های دور را خوب می‌بیند امّا کتابِ نزدیک را تار', k: 'f', why: 'دیدنِ خوبِ دورها و تار دیدنِ نزدیک‌ها، نشانهٔ دوربینی است.' }
      ],
      onDone: function (m) {
        M = m;
        asks(w, G, [
          { id: 'clear', q: 'چشم ما یک جسم را چه زمانی واضح می‌بیند؟', opts: ['وقتی تصویر آن روی شبکیه تشکیل شود', 'وقتی تصویر آن روی قرنیه تشکیل شود', 'وقتی مردمک بسته شود'], why: 'شبکیه پردهٔ پشت چشم است؛ اگر تصویر دقیقاً روی آن تشکیل شود، جسم را واضح می‌بینیم.' },
          { id: 'help', q: 'افراد نزدیک‌بین برای خوب دیدن چه می‌کنند؟', opts: ['از عدسی کمکی (عینک) استفاده می‌کنند', 'چشم‌هایشان را می‌مالند', 'به خورشید نگاه می‌کنند'], why: 'عینک یک عدسی کمکی است که تصویر را روی شبکیه می‌اندازد تا دورها هم واضح دیده شوند.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 10, 10); again(w, G, function () { root.innerHTML = ''; glassGame(root, G); }); });
      }
    });
  }

  /* ═════════ ۵) مراقب چشم‌هایم هستم (صفحه‌های ۴۹ و ۵۰) ═════════ */
  function eyecareGame(root, G) {
    var M = 0;
    var PICS = [
      ['care-goggles-ok.jpg', 1, 'آزمایش با عینک ایمنی'], ['care-read-no.jpg', 0, 'سر گذاشتن روی کتاب'], ['care-sun-ok.jpg', 1, 'عینک آفتابی در آفتاب تند'],
      ['care-goggles-no.jpg', 0, 'آزمایش بدون عینک ایمنی'], ['care-read-ok.jpg', 1, 'صاف نشستن و فاصلهٔ مناسب'], ['care-sun-no.jpg', 0, 'آفتاب تند بدون عینک آفتابی']
    ];
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل (تصویرهای کتاب):</b> هر تصویر، کار درست را نشان می‌دهد یا کار نادرست؟');
      var grid = G.el('div', 'bk-grid', root), left = PICS.length, h2 = G.el('div', '', root), w = G.el('div', '', root);
      G.shuffle(PICS).forEach(function (p) {
        var f = G.el('figure', 'bk-fig', grid), tries = 0;
        f.innerHTML = '<img src="' + G.img(p[0]) + '" alt="' + esc(p[2]) + '"><figcaption></figcaption>';
        var cap = f.querySelector('figcaption'), row = G.el('div', 'ol-center', f);
        [['✅ درست', 1], ['❌ نادرست', 0]].forEach(function (o) {
          var b = G.el('button', 'ol-opt', row, o[0]); b.type = 'button';
          b.onclick = function () {
            if (f.dataset.done) return;
            var ok = o[1] === p[1];
            G.answer({ id: p[0], q: 'مراقبت از چشم: ' + p[2], ans: o[0], correct: p[1] ? '✅ درست' : '❌ نادرست', ok: ok, attempts: tries + 1 });
            if (!ok) { tries++; M++; b.classList.add('no'); return; }
            b.classList.add('ok'); f.dataset.done = 1; cap.textContent = (p[1] ? '✅ ' : '❌ ') + p[2]; left--;
            if (!left) part2();
          };
        });
      });
      function part2() {
        G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> کارهای دیگر را هم در جعبهٔ درست بگذار.');
        G.sort(G.el('div', '', h2), {
          q: 'این کار برای چشم خوب است یا بد؟',
          bins: [{ k: 'g', title: '✅ مراقبت از چشم' }, { k: 'b', title: '❌ آسیب به چشم' }],
          items: [
            { t: '💡 درس خواندن در نور کافی', k: 'g', why: 'در نور کم چشم باید بیشتر تلاش کند و زود خسته می‌شود؛ نور کافی از چشم مراقبت می‌کند.' },
            { t: '🥕 خوردن میوه و سبزی', k: 'g', why: 'میوه و سبزی، به‌ویژه هویج، ویتامین‌هایی دارند که برای سلامت چشم لازم است.' },
            { t: '👩‍⚕️ معاینهٔ چشم نزد پزشک', k: 'g', why: 'پزشک مشکل‌های چشم را زود پیدا می‌کند، پیش از آنکه بزرگ شوند.' },
            { t: '😉 پلک زدن تا چشم خشک نشود', k: 'g', why: 'درست! با پلک زدن، اشک روی چشم پخش می‌شود.' },
            { t: '☀️ نگاه کردن مستقیم به خورشید', k: 'b', why: 'درست! نور شدید خورشید به چشم آسیب می‌زند.' },
            { t: '🤚 مالیدن چشم با دست کثیف', k: 'b', why: 'میکروب‌های دست کثیف وارد چشم می‌شوند و ممکن است چشم را عفونی کنند.' },
            { t: '📱 ساعت‌ها خیره شدن به صفحهٔ گوشی', k: 'b', why: 'خیره ماندن طولانی به صفحه چشم را خشک و خسته می‌کند؛ گاهی باید به دوردست نگاه کرد و استراحت داد.' },
            { t: '✏️ گرفتن مداد نوک‌تیز رو به چشم دوست', k: 'b', why: 'نوک تیز مداد ممکن است به چشم فرو برود و آسیب جدّی بزند.' }
          ],
          onDone: function (m) {
            M += m;
            asks(w, G, [{ id: 'lid', q: 'پلک‌ها چه کمکی به چشم می‌کنند؟', opts: ['جلوی گرد و خاک را می‌گیرند و با پلک زدن، اشک روی چشم پخش می‌شود', 'رنگ چشم را تعیین می‌کنند', 'تصویر را روی شبکیه می‌اندازند'], why: 'پلک‌ها مثل پرده جلوی گرد و خاک را می‌گیرند و با هر پلک زدن، اشک روی چشم پخش می‌شود تا چشم مرطوب و تمیز بماند.' }],
              function (mm) { M += mm; G.done(G.starsFor(M), 15, 15); again(w, G, start); });
          }
        });
      }
    }
    start();
  }

  /* ═════════ ۶) آزمایشگاه لیوان روی گوش (صفحه‌های ۵۰ و ۵۱) ═════════ */
  function cupGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'دوستت با صدای معمولی یک جمله می‌گوید. هر سه حالت را امتحان کن و ببین صدا چقدر بلند به گوش می‌رسد.');
      var mode = 'none', tried = {};
      var sv = sim(root, G, 640, 320, 'دوستی که حرف می‌زند و گوشی که صدا را می‌گیرد', 600);
      S(sv, 'rect', { width: 640, height: 320, fill: '#f3e5f5' });
      var fr = F.kid(sv, 90, 230, { s: .9, shirt: '#ef5350' });
      var h = headSide(sv); h.place(470, 160, 1.05);
      var ex = 470 - 28 * 1.05, ey = 160 + 4 * 1.05;
      var cup = S(sv, 'g', {}); S(cup, 'path', { d: 'M0 -18 L-80 -54 L-80 54 L0 18 Z', fill: '#efebe9', stroke: '#8d6e63', 'stroke-width': 4 }); tr(cup, ex - 2, ey);
      var hand = S(sv, 'g', {}); S(hand, 'path', { d: 'M12 -56 Q-46 -58 -50 0 Q-46 58 12 56 L16 38 Q-24 35 -26 0 Q-24 -35 16 -38 Z', fill: '#ffd3b0', stroke: '#8d5a3a', 'stroke-width': 4 }); hand.setAttribute('transform', 'translate(' + (ex + 8) + ' ' + ey + ')');
      var wv = waves(sv, 6, '#7e57c2');
      var bars = []; for (var b = 0; b < 5; b++) bars.push(S(sv, 'rect', { x: 590, y: 280 - b * 22, width: 30, height: 16, rx: 4, fill: ['#66bb6a', '#9ccc65', '#ffee58', '#ffa726', '#ef5350'][b] }));
      var LV = { none: 2, cup: 5, hand: 4 };
      var tb = G.el('div', 'bk-tw', root);
      tb.innerHTML = '<table class="bk-table bk-fit"><thead><tr><th>حالت</th><th>صدا را چگونه شنیدی؟</th></tr></thead><tbody><tr><td>بدون لیوان</td><td data-k="none">…</td></tr><tr><td>با لیوان روی گوش</td><td data-k="cup">…</td></tr><tr><td>دست پشت لالهٔ گوش</td><td data-k="hand">…</td></tr></tbody></table>';
      var w = G.el('div', '', root), msg;
      var pk = btns(root, G, [{ t: '👂 بدون لیوان', on: function () { set('none'); } }, { t: '🥤 با لیوان', on: function () { set('cup'); } }, { t: '✋ دست پشت گوش', on: function () { set('hand'); } }]);
      msg = msgBox(root, G);
      function set(m) {
        mode = m; op(cup, m === 'cup' ? 1 : 0); op(hand, m === 'hand' ? 1 : 0);
        var txt = { none: 'صدای معمولی', cup: 'خیلی بلندتر و واضح‌تر', hand: 'بلندتر از حالت معمولی' }[m];
        tb.querySelector('[data-k="' + m + '"]').textContent = txt; tried[m] = 1;
        say(msg, true, Object.keys(tried).length < 3 ? 'ثبت شد: ' + txt + '. حالت دیگری را هم امتحان کن.' : 'هر سه حالت را امتحان کردی!');
        if (Object.keys(tried).length === 3 && !w.firstChild) asks(w, G, [
          { id: 'cup', q: 'از این فعّالیت چه نتیجه‌ای می‌گیری؟', opts: ['لیوان مثل لالهٔ گوشی بزرگ، صدای بیشتری جمع می‌کند و به گوش می‌فرستد', 'لیوان جلوی صدا را می‌گیرد', 'لیوان فرقی ایجاد نمی‌کند'], why: 'دهانهٔ پهن لیوان صدای بیشتری جمع می‌کند و به گوش می‌رساند؛ همان کاری که لالهٔ گوش انجام می‌دهد.' },
          { id: 'pinna', q: 'لالهٔ گوش در شنیدن چه نقشی دارد؟', opts: ['صداها را جمع می‌کند و به مجرای شنوایی می‌فرستد', 'پیام را به مغز می‌برد', 'گوش را گرم نگه می‌دارد'], why: 'لالهٔ گوش مثل یک قیف، صداها را جمع می‌کند و به داخل مجرای شنوایی می‌فرستد.' },
          { id: 'hand', q: 'چرا بعضی‌ها برای بهتر شنیدن، دستشان را پشت لالهٔ گوش می‌گذارند؟', opts: ['دست مثل لاله‌ای بزرگ‌تر صدای بیشتری جمع می‌کند', 'تا گوش سرد نشود', 'تا صدا کمتر شود'], why: 'دست، لاله را بزرگ‌تر می‌کند و صدای بیشتری به گوش می‌رسد؛ مثل همان لیوان در آزمایش.' },
          { id: 'see', q: 'از گوش دوستمان کدام بخش‌ها با چشم دیده می‌شوند؟', opts: ['لالهٔ گوش و سوراخ گوش', 'پردهٔ گوش و حلزونی', 'عصب شنوایی'], why: 'فقط لاله و سوراخ ورودی گوش بیرون‌اند؛ بقیهٔ گوش درون استخوان سر پنهان است.' }
        ], function (m2) { M += m2; G.done(G.starsFor(M), 7, 7); again(w, G, start); });
      }
      op(cup, 0); op(hand, 0); pk.set(-1);
      loop(sv, function (t) {
        fr.set(t, { talk: true, arm: 20, look: 6 });
        setWaves(wv, 120, 205, -.1, t, ex - 140, mode === 'none' ? .26 : .4, .7);
        var lev = LV[mode] - (Math.sin(t * 9) > .6 ? 1 : 0);
        bars.forEach(function (bb, i) { op(bb, i < lev ? 1 : .15); });
      });
    }
    start();
  }

  /* ═════════ ۷) سفر صدا در گوش (صفحهٔ ۵۱) ═════════ */
  function earGame(root, G) {
    var M = { n: 0 };
    function start() {
      M.n = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> روی بخشی از گوش که خواسته شده <b>بزن</b>.');
      var sv = sim(root, G, 760, 400, 'برش گوش برای پیدا کردن بخش‌ها', 660);
      S(sv, 'rect', { width: 760, height: 400, fill: '#fff8f2' });
      var X = 400, Y = 200, s = 1.25, e = earX(sv); e.place(X, Y, s);
      var pt = function (k, r) { var q = e.pts[k]; return [X + q[0] * s, Y + q[1] * s, r]; };
      var parts = { pinna: pt('pinna', 34), canal: pt('canal', 26), drum: pt('drum', 22), bones: pt('bones', 22), coch: pt('coch', 34), nerve: pt('nerve', 28) };
      parts.canal.push(-20, 104); parts.drum.push(-14, -26); parts.bones.push(30, -60); parts.coch.push(40, 112);
      var Q = G.shuffle([
        { k: 'pinna', name: 'لالهٔ گوش', q: 'لالهٔ گوش که صدا را جمع می‌کند، کجاست؟', ok: 'لالهٔ گوش بیرون سر است و دیده می‌شود.' },
        { k: 'canal', name: 'مجرای شنوایی', q: 'مجرای شنوایی کجاست؟', ok: 'سوراخ گوش، ابتدای مجرای شنوایی است.' },
        { k: 'drum', name: 'پردهٔ گوش', q: 'پردهٔ گوش کجاست؟', ok: 'پردهٔ گوش در انتهای مجرای شنوایی است.' },
        { k: 'bones', name: 'استخوان‌های کوچک', q: 'استخوان‌های کوچک گوش کجا هستند؟', ok: 'این استخوان‌های بسیار کوچک پشت پرده‌اند.' },
        { k: 'coch', name: 'بخش حلزونی', q: 'بخش حلزونی‌شکل گوش کجاست؟', ok: 'بخش حلزونی لرزش را می‌گیرد و پیام می‌فرستد.' },
        { k: 'nerve', name: 'عصب شنوایی', q: 'عصب شنوایی کجاست؟', ok: 'عصب شنوایی پیام را به مغز می‌برد.' }
      ]);
      var h2 = G.el('div', '', root), w = G.el('div', '', root);
      loop(sv, function (t) { e.vib(t, .25); });
      hunt(root, G, sv, parts, Q, M, function () {
        G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> سفر صدا را از بیرون تا مغز به ترتیب بچین.');
        G.order(h2, {
          q: 'سفر صدا',
          steps: ['لالهٔ گوش صدا را جمع می‌کند', 'صدا از مجرای شنوایی می‌گذرد', 'صدا پردهٔ گوش را می‌لرزاند', 'استخوان‌های کوچک پشت پرده می‌لرزند', 'لرزش به بخش حلزونی می‌رسد', 'عصب شنوایی پیام را به مغز می‌برد'],
          onDone: function (m) {
            M.n += m;
            asks(w, G, [
              { id: 'bone', q: 'مجرای شنوایی و بخش‌های درونی گوش کجا قرار گرفته‌اند؟', opts: ['درون استخوان سر', 'روی پوست صورت', 'درون مغز'], why: 'بخش‌های حسّاس گوش درون استخوان سر قرار دارند تا از ضربه و آسیب در امان باشند.' },
              { id: 'hear', q: 'ما صداها را با کمک کدام عضو می‌فهمیم؟', opts: ['مغز، که پیام عصب شنوایی را می‌گیرد', 'فقط لالهٔ گوش', 'پردهٔ گوش به‌تنهایی'], why: 'گوش صدا را می‌گیرد، امّا عصب شنوایی پیام را به مغز می‌برد و مغز می‌فهمد این چه صدایی است.' }
            ], function (mm) { M.n += mm; G.done(G.starsFor(M.n), 10, 10); again(w, G, start); });
          }
        });
      });
    }
    start();
  }

  /* ═════════ ۸) مراقب گوش‌هایم هستم (صفحهٔ ۵۲) ═════════ */
  function earcareGame(root, G) {
    var host = G.el('div', '', root), w = G.el('div', '', root), M = 0;
    G.sort(host, {
      q: 'این کار برای گوش و شنوایی خوب است یا بد؟',
      bins: [{ k: 'g', title: '✅ مراقبت از گوش' }, { k: 'b', title: '❌ آسیب به گوش' }],
      items: [
        { t: '🔉 صدای تلویزیون و هدفون را کم نگه داشتن', k: 'g', why: 'درست! صدای بیش از حد بلند به گوش آسیب می‌زند.' },
        { t: '👨‍⚕️ رفتن نزد پزشک وقتی گوش درد می‌کند', k: 'g', why: 'گوش‌درد ممکن است نشانهٔ عفونت باشد؛ پزشک آن را درمان می‌کند تا به شنوایی آسیب نرسد.' },
        { t: '🙉 گرفتن گوش‌ها در جای خیلی پرسروصدا', k: 'g', why: 'صدای خیلی بلند به گوش آسیب می‌زند؛ گرفتن گوش‌ها از آن محافظت می‌کند.' },
        { t: '🧽 تمیز کردن بیرون گوش با حوله', k: 'g', why: 'بیرون گوش را با حوله تمیز می‌کنیم؛ داخل مجرا را نباید با چیزی کاوید.' },
        { t: '✏️ فرو کردن مداد یا چوب کبریت در گوش', k: 'b', why: 'درست! چیزهای نوک‌تیز ممکن است پردهٔ گوش را پاره کنند.' },
        { t: '📢 داد زدن در گوش دوست', k: 'b', why: 'صدای بلند و ناگهانی نزدیک گوش ممکن است به پردهٔ گوش آسیب بزند.' },
        { t: '✋ ضربه زدن به گوش کسی', k: 'b', why: 'ضربه به گوش ممکن است پردهٔ نازک گوش را پاره کند و شنوایی را کم کند.' },
        { t: '🔊 گوش دادن به صدای خیلی بلند با هدفون', k: 'b', why: 'صدای بلند در هدفون مستقیم به گوش می‌رسد و به مرور شنوایی را کم می‌کند.' }
      ],
      onDone: function (m) {
        M = m;
        asks(w, G, [
          { id: 'wax', q: 'مادّهٔ چربی که در مجرای شنوایی ترشّح می‌شود، چه فایده‌ای دارد؟', opts: ['از ورود جانوران ریز به گوش جلوگیری می‌کند', 'صدا را بلندتر می‌کند', 'گوش را رنگی می‌کند'], why: 'این مادّهٔ چسبناک مثل یک نگهبان، جلوی ورود گرد و خاک و جانوران ریز به گوش را می‌گیرد.' },
          { id: 'much', q: 'اگر این مادّه زیاد شود و روی پرده بچسبد، چه باید کرد؟', opts: ['نزد پزشک متخصّص رفت تا آن را خارج کند', 'با سنجاق‌سر آن را درآورد', 'کاری نکرد'], why: 'داخل گوش حسّاس است و نباید با گوش‌پاک‌کن یا چیز نوک‌تیز در آن کاوید؛ پزشک آن را بی‌خطر بیرون می‌آورد.' },
          { id: 'aid', q: 'سمعک به افراد کم‌شنوا چه کمکی می‌کند؟', opts: ['صداها را بلندتر می‌کند تا بهتر بشنوند', 'جلوی گرد و خاک را می‌گیرد', 'گوش را تمیز می‌کند'], why: 'سمعک صداها را بلندتر می‌کند تا گوشِ کم‌شنوا هم بتواند آن‌ها را بشنود.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 11, 11); again(w, G, function () { root.innerHTML = ''; earcareGame(root, G); }); });
      }
    });
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'eye', tab: '👁️ ساختمان چشم', title: 'بازی «ساختمان چشم» (صفحه‌های ۴۶ و ۴۷)', intro: 'بخش‌های کرهٔ چشم را پیدا کن و راه نور را تا مغز بچین.', mount: eyeGame },
      { id: 'pupil', tab: '⚫ مردمک', title: 'آزمایشگاه «مردمک در نور و تاریکی» (صفحهٔ ۴۷)', intro: 'نور را کم و زیاد کن و تغییر مردمک را ثبت کن.', mount: pupilGame },
      { id: 'read', tab: '📰 روزنامه', title: 'آزمایشگاه «روزنامه روی دیوار» (صفحه‌های ۴۸ و ۴۹)', intro: 'فاصلهٔ خواندن چهار دانش‌آموز را اندازه بگیر و جدول را کامل کن.', mount: readGame },
      { id: 'glass', tab: '👓 نزدیک‌بین؟', title: 'بازی «نزدیک‌بین یا دوربین؟» (صفحهٔ ۴۹)', intro: 'هر جمله را در جعبهٔ درست بگذار.', mount: glassGame },
      { id: 'eyecare', tab: '🕶️ مراقبت از چشم', title: 'بازی «مراقب چشم‌هایم هستم» (صفحه‌های ۴۹ و ۵۰)', intro: 'کار درست و نادرست را در تصویرهای کتاب و کارهای دیگر پیدا کن.', mount: eyecareGame },
      { id: 'cup', tab: '🥤 لیوان و گوش', title: 'آزمایشگاه «لیوان روی گوش» (صفحه‌های ۵۰ و ۵۱)', intro: 'بدون لیوان، با لیوان و با دست پشت گوش امتحان کن.', mount: cupGame },
      { id: 'ear', tab: '👂 سفر صدا', title: 'بازی «سفر صدا در گوش» (صفحهٔ ۵۱)', intro: 'بخش‌های گوش را پیدا کن و سفر صدا را تا مغز بچین.', mount: earGame },
      { id: 'earcare', tab: '🔉 مراقبت از گوش', title: 'بازی «مراقب گوش‌هایم هستم» (صفحهٔ ۵۲)', intro: 'کارهای خوب و بد برای گوش را جدا کن.', mount: earcareGame }
    ]
  });
})();
