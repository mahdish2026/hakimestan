/* مطالعات اجتماعی پنجم — فصل ۲ «سرزمین ما»، درس ۱۰ «کشور ما چگونه اداره می‌شود؟» (صفحه‌های ۵۱ تا ۵۶ و کاربرگهٔ ۹)
   متن گفتار و زمان‌بندی در data.js (tools/motaleat5/build.py)؛ این‌جا پویانمایی‌های فیلم و بازی‌ها.
   l1: جعبه‌ابزار و شکل‌ها · l2: اردو، حکومت و وظایف · l3: جمهوری اسلامی، قانون اساسی، رهبری و سه قوّه · l4: کاربرگه، جمع‌بندی و بازی‌ها */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc, F = K.fx;
  var FONT = 'Vazirmatn, Tahoma, sans-serif';
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var seg = F.seg, back = F.back;
  var C = { ink: '#1f2a44', blue: '#1e88e5', blueD: '#0d47a1', green: '#2e9d57', greenD: '#1b6e3a', red: '#e53935', redD: '#b71c1c',
    or: '#f47b3b', orD: '#a8481a', pur: '#7e57c2', purD: '#4527a0', gold: '#f5b301', goldD: '#a86f00', pink: '#e0115f', teal: '#00897b', tealD: '#00695c', brown: '#8d6e63' };
  /* رنگ سه قوّه و رهبری (در همهٔ صحنه‌ها یکسان) */
  var PW = { lead: ['#fff3d6', '#c8930a', '#8a6100'], m: ['#e3f2fd', '#1e88e5', '#0d47a1'], e: ['#e8f5e9', '#2e9d57', '#1b6e3a'], q: ['#f3e5f5', '#8e44ad', '#5b2378'], ppl: ['#fff0e8', '#f47b3b', '#a8481a'] };

  /* ───────────── ابزار SVG ───────────── */
  function T(g, x, y, s, o) {
    o = o || {};
    var t = S(g, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central', direction: o.ltr ? 'ltr' : 'rtl', 'font-size': o.size || 24, 'font-weight': o.weight || 900, fill: o.fill || C.ink, 'font-family': FONT });
    if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 5); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    t.textContent = s; return t;
  }
  function tr(el, x, y, s, r) {
    var c = el._cy ? ' translate(0 ' + el._cy + ')' : '', c2 = el._cy ? ' translate(0 ' + (-el._cy) + ')' : '';
    el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + c + (r ? ' rotate(' + (+r).toFixed(2) + ')' : '') + (s != null && s !== 1 ? ' scale(' + Math.max(.001, +s).toFixed(3) + ')' : '') + c2);
  }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(3)); el.style.visibility = a > .002 ? '' : 'hidden'; }
  function G(p, a) { return S(p, 'g', a || {}); }
  function eo(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
  function pop(el, x, y, a, s) { tr(el, x, y, back(cl(a)) * (s || 1)); op(el, cl(a * 3)); }
  function rise(el, x, y, a, s) { tr(el, x, y + (1 - eo(a)) * 26, s || 1); op(el, a); }
  function slide(el, x0, y0, x1, y1, a, s) { var e = eo(a); tr(el, lerp(x0, x1, e), lerp(y0, y1, e), s || 1); op(el, cl(a * 4)); }
  function shadow(sv) { return sv._sh || (sv._sh = F.filt(sv, 'shadow', 4)); }
  function glow(sv) { return sv._gl || (sv._gl = F.filt(sv, 'glow', 5)); }
  function rrect(g, x, y, w, h, r, fill, stroke, sw) { return S(g, 'rect', { x: x, y: y, width: w, height: h, rx: r, fill: fill || '#fff', stroke: stroke || 'none', 'stroke-width': sw || 3 }); }
  function P(g, d, fill, stroke, sw, extra) { var a = { d: d, fill: fill || 'none' }; if (stroke) { a.stroke = stroke; a['stroke-width'] = sw || 3; a['stroke-linecap'] = 'round'; a['stroke-linejoin'] = 'round'; } for (var k in extra || {}) a[k] = extra[k]; return S(g, 'path', a); }
  function circ(g, x, y, r, fill, stroke, sw) { var a = { cx: x, cy: y, r: r, fill: fill || '#fff' }; if (stroke) { a.stroke = stroke; a['stroke-width'] = sw || 3; } return S(g, 'circle', a); }
  function badge(g, x, y, s, o) { o = o || {}; var b = G(g); circ(b, 0, 0, o.r || 22, o.fill || '#ffcf7a', o.stroke, 3); T(b, 0, 1, s, { size: o.size || 20, fill: o.color || C.pink }); tr(b, x, y); return b; }
  function tw(s, fs) { return String(s).length * fs * .52; }
  /* برچسب گرد: {g, setText, w} */
  function pill(sv, g, txt, o) {
    o = o || {}; var fs = o.size || 22, p = G(g);
    var r = rrect(p, 0, -fs * .9, 10, fs * 1.8, fs * .9, o.bg || '#fff', o.stroke || C.blue, 3); if (o.shadow !== false) r.setAttribute('filter', shadow(sv));
    var t = T(p, 0, 1, '', { size: fs, fill: o.fill || C.ink });
    var api = { g: p, w: 0 };
    api.setText = function (s) { t.textContent = s; var w = Math.max(fs * 2, tw(s, fs) + fs * 1.3); api.w = w; r.setAttribute('x', (-w / 2).toFixed(1)); r.setAttribute('width', w.toFixed(1)); };
    api.setText(txt); return api;
  }
  /* کارت با سرتیتر رنگی و چند سطر: {g, w, h, body} */
  function tcard(sv, g, w, h, title, lines, col, o) {
    o = o || {}; var c = G(g), fs = o.size || 22, hh = o.hh || 46;
    rrect(c, -w / 2, -h / 2, w, h, 18, col[0], col[1], 3.5).setAttribute('filter', shadow(sv));
    var hd = rrect(c, -w / 2, -h / 2, w, hh, 18, col[1]); S(c, 'rect', { x: -w / 2, y: -h / 2 + hh - 18, width: w, height: 18, fill: col[1] });
    T(c, 0, -h / 2 + hh / 2 + 1, title, { size: o.ts || 23, fill: '#fff' });
    var body = G(c), n = (lines || []).length, top = -h / 2 + hh, lh = Math.min(fs * 1.45, (h - hh - 10) / Math.max(1, n));
    (lines || []).forEach(function (s, i) { T(body, 0, top + 8 + lh * (i + .5), s, { size: fs, fill: col[2] || C.ink, weight: 800 }); });
    c._hd = hd; return { g: c, w: w, h: h, body: body };
  }
  function mark(g, ok, r) {
    r = r || 26; var m = G(g);
    circ(m, 0, 0, r, ok ? '#2e9d57' : '#e53935', '#fff', 4);
    P(m, ok ? 'M' + (-r * .45) + ' 0 L' + (-r * .1) + ' ' + (r * .35) + ' L' + (r * .5) + ' ' + (-r * .35) : 'M' + (-r * .38) + ' ' + (-r * .38) + ' L' + (r * .38) + ' ' + (r * .38) + ' M' + (r * .38) + ' ' + (-r * .38) + ' L' + (-r * .38) + ' ' + (r * .38), 'none', '#fff', r * .22);
    return m;
  }
  function burst(g, n, col) {
    var b = G(g), st = [];
    for (var i = 0; i < (n || 10); i++) st.push(F.star(b, 0, 0, 7 + (i % 3) * 3, i % 2 ? (col || '#ffca28') : '#ff7043'));
    return { g: b, set: function (x, y, p) {
      st.forEach(function (s, i) { var a = i / st.length * 6.283 + .4, R = 20 + 80 * eo(p); s.setAttribute('transform', 'translate(' + (x + Math.cos(a) * R).toFixed(1) + ' ' + (y + Math.sin(a) * R).toFixed(1) + ') rotate(' + (p * 200).toFixed(0) + ') scale(' + (1 - p * .6).toFixed(2) + ')'); });
      op(b, p > 0 && p < 1 ? Math.min(1, (1 - p) * 3) : 0);
    } };
  }
  /* کاغذ رنگی جشن */
  function confetti(g, n) {
    var cs = [], cols = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043'];
    for (var i = 0; i < n; i++) cs.push(S(g, 'rect', { x: -5, y: -3, width: 10, height: 6, rx: 2, fill: cols[i % cols.length] }));
    return function (u, a) {
      cs.forEach(function (c, i) { var x = (i * 71) % 760, y = ((u * (60 + i % 5 * 18) + i * 47) % 560) - 30; c.setAttribute('transform', 'translate(' + (x + Math.sin(u * 2 + i) * 18).toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ((u * 160 + i * 40) % 360).toFixed(0) + ')'); });
      op(g, a);
    };
  }
  /* پیکان کشیده‌شونده از (x1,y1) به (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col, o) {
    o = o || {}; var a = G(g), L = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    var ln = S(a, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.ink, 'stroke-width': o.sw || 5, 'stroke-linecap': 'round', 'stroke-dasharray': L.toFixed(1) });
    if (o.dash) ln.setAttribute('stroke-dasharray', o.dash);
    var hd = P(a, 'M0 0 L-16 -9 L-12 0 L-16 9 Z', col || C.ink); hd.setAttribute('transform', 'translate(' + x2 + ' ' + y2 + ') rotate(' + ang.toFixed(1) + ')');
    function set(p) { p = cl(p); if (!o.dash) ln.setAttribute('stroke-dashoffset', (L * (1 - p)).toFixed(1)); else op(ln, p); op(hd, cl((p - .8) * 5)); op(a, p > 0 ? 1 : 0); }
    set(0); return { g: a, set: set };
  }
  /* خط اتصال نمودار (کشیده‌شونده) */
  function wire(g, pts, col, sw) {
    var d = 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'), L = 0;
    for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var p = P(g, d, 'none', col || '#607d8b', sw || 4); p.setAttribute('stroke-dasharray', L.toFixed(1));
    return { el: p, set: function (a) { p.setAttribute('stroke-dashoffset', (L * (1 - cl(a))).toFixed(1)); op(p, a > 0 ? 1 : 0); } };
  }
  /* ساعت گفتار: P(f, d) ← از ۰ تا ۱ وقتی f درصد جمله گذشته (u ثانیه از آغاز لایه، sp طول جمله) */
  function clock(u, sp) { sp = Math.max(1.5, sp || 4); return function (f, d) { return seg(u, .25 + f * (sp - .25), d || .6); }; }
  /* حباب گفت‌وگو */
  function bubble(sv, g, txt, o) {
    o = o || {}; var fs = o.size || 20, b = G(g), w = Math.max(70, tw(txt, fs) + fs * 1.4), h = fs * 2;
    var tail = o.tail || 'l';
    rrect(b, -w / 2, -h / 2, w, h, h / 2, o.bg || '#fff', o.stroke || '#90a4ae', 3).setAttribute('filter', shadow(sv));
    P(b, tail === 'l' ? 'M' + (-w / 2 + 22) + ' ' + (h / 2 - 2) + ' l-14 18 l26 -16 Z' : 'M' + (w / 2 - 22) + ' ' + (h / 2 - 2) + ' l14 18 l-26 -16 Z', o.bg || '#fff', o.stroke || '#90a4ae', 3);
    T(b, 0, 1, txt, { size: fs, fill: o.fill || C.ink, weight: 800 });
    return b;
  }

  /* ───────────── شکل‌ها ───────────── */
  /* بزرگسال (مدیر، معاون، مسئول): {g, set(t, p)} — p: {talk, arm, arm2, look, jump} */
  function man(sv, x, y, o) {
    o = o || {}; var s = o.s || 1, root = G(sv), g = G(root);
    var skin = F.grad(sv, [['#ffe0c2', 0], ['#f3c299', 1]], { radial: 1, cx: '40%', cy: '35%', r: '75%' });
    S(g, 'ellipse', { cx: 0, cy: 186, rx: 50, ry: 9, fill: 'rgba(0,0,0,.13)' });
    rrect(g, -24, 110, 20, 74, 8, o.pants || '#37474f'); rrect(g, 4, 110, 20, 74, 8, o.pants || '#37474f');
    S(g, 'ellipse', { cx: -14, cy: 184, rx: 16, ry: 7, fill: '#212121' }); S(g, 'ellipse', { cx: 14, cy: 184, rx: 16, ry: 7, fill: '#212121' });
    var arm2 = G(g); rrect(arm2, -8, 0, 16, 62, 8, o.suit || '#455a64'); circ(arm2, 0, 64, 9, '#f3c299');
    if (o.chador) {
      P(g, 'M-40 120 Q-46 40 -30 10 Q0 -70 30 10 Q46 40 40 120 L42 186 H-42 Z', '#1b1b1b');
    } else {
      P(g, 'M-34 30 Q-36 16 -20 14 H20 Q36 16 34 30 L32 118 H-32 Z', o.suit || '#455a64');
      P(g, 'M-12 14 L0 46 L12 14 Z', '#fff'); if (o.tie !== false) P(g, 'M-4 18 L4 18 L6 44 L0 52 L-6 44 Z', o.tie || '#c62828');
      if (o.vest) { P(g, 'M-34 30 Q-36 16 -20 14 H20 Q36 16 34 30 L32 118 H-32 Z', 'none', o.vest, 0); P(g, 'M-33 56 H33 M-32 84 H32', 'none', '#ffeb3b', 6); }
    }
    var head = G(g);
    circ(head, 0, -16, 32, skin);
    if (o.chador) P(head, 'M-36 -6 Q-40 -58 0 -58 Q40 -58 36 -6 Q30 -44 0 -46 Q-30 -44 -36 -6 Z', '#1b1b1b');
    else P(head, 'M-32 -18 Q-34 -54 0 -52 Q32 -54 32 -20 Q26 -38 4 -36 Q-14 -42 -32 -18 Z', o.hair || '#3e2723');
    if (o.beard) P(head, 'M-28 -8 Q-26 22 0 24 Q26 22 28 -8 Q20 8 0 8 Q-20 8 -28 -8 Z', o.hair || '#3e2723');
    if (o.cap) { P(head, 'M-34 -28 Q-30 -62 0 -62 Q30 -62 34 -28 Z', o.cap); P(head, 'M10 -30 H50 Q48 -24 34 -24 H10 Z', o.cap); }
    if (o.glasses) { circ(head, -11, -18, 8, 'none', '#263238', 2.5); circ(head, 11, -18, 8, 'none', '#263238', 2.5); P(head, 'M-3 -18 H3', 'none', '#263238', 2.5); }
    var eyes = [S(head, 'ellipse', { cx: -11, cy: -18, rx: 3.4, ry: 4.4, fill: '#2b1a10' }), S(head, 'ellipse', { cx: 11, cy: -18, rx: 3.4, ry: 4.4, fill: '#2b1a10' })];
    var mouth = P(head, '', 'none', '#7b2a1f', 2.2);
    var arm = G(g); rrect(arm, -8, 0, 16, 62, 8, o.chador ? '#1b1b1b' : (o.suit || '#455a64')); var hand = G(arm); circ(hand, 0, 64, 9, '#f3c299'); hand.setAttribute('transform', 'translate(0 0)');
    if (o.chador) { arm2.firstChild.setAttribute('fill', '#1b1b1b'); }
    var ph = o.ph || 0;
    function set(t, p) {
      p = p || {};
      var jump = p.jump ? Math.abs(Math.sin(t * 5)) * 10 * p.jump : 0, bob = Math.sin(t * 2 + ph) * 1.6;
      root.setAttribute('transform', 'translate(' + (p.x != null ? p.x : x).toFixed(1) + ' ' + ((p.y != null ? p.y : y) - jump + bob).toFixed(1) + ') scale(' + (o.flip ? -s : s) + ' ' + s + ')');
      head.setAttribute('transform', 'rotate(' + ((p.look || 0) + Math.sin(t * 1.2 + ph) * 2.5).toFixed(1) + ' 0 -6)');
      var bl = ((t * .3 + ph) % 1) < .05 ? .12 : 1; eyes.forEach(function (e) { e.setAttribute('ry', (4.4 * bl).toFixed(2)); });
      var opn = p.talk ? (.5 + .5 * Math.sin(t * 15 + ph)) * 6 : 0, sm = p.sad ? -4 : 5;
      mouth.setAttribute('d', 'M-9 0 Q0 ' + (sm + opn) + ' 9 0' + (opn > .5 ? ' Q0 ' + (opn * .4) + ' -9 0' : ''));
      mouth.setAttribute('fill', opn > .5 ? '#b23b2e' : 'none');
      arm.setAttribute('transform', 'translate(-28 26) rotate(' + (p.arm != null ? p.arm : 8) + ')');
      arm2.setAttribute('transform', 'translate(28 26) rotate(' + (p.arm2 != null ? p.arm2 : -8) + ')');
    }
    set(0); return { g: root, set: set, hand: hand, arm: arm, adult: true };
  }
  function kid(sv, x, y, o) { return F.kid(sv, x, y, o); }
  /* بچه‌های رنگی آماده */
  var KIDS = [{ shirt: '#ef5350' }, { girl: true, shirt: '#26a69a', scarf: '#3949ab' }, { shirt: '#42a5f5', hair: '#212121' }, { girl: true, shirt: '#ffb300', scarf: '#6a1b9a' }, { shirt: '#66bb6a' }, { girl: true, shirt: '#ec407a', scarf: '#283593' }];
  function kidK(sv, i, x, y, s, extra) { var o = {}; for (var k in KIDS[i % KIDS.length]) o[k] = KIDS[i % KIDS.length][k]; o.s = s || .7; o.ph = i * .37; for (var e in extra || {}) o[e] = extra[e]; return F.kid(sv, x, y, o); }
  function tree(g, x, y, s, kind) {
    var t = G(g); rrect(t, -9, -10, 18, 70, 6, '#795548');
    if (kind === 'pine') { P(t, 'M0 -110 L44 -30 H-44 Z', '#2e7d32'); P(t, 'M0 -80 L54 0 H-54 Z', '#388e3c'); }
    else { circ(t, 0, -40, 46, '#43a047'); circ(t, -30, -20, 32, '#4caf50'); circ(t, 30, -22, 32, '#388e3c'); circ(t, 6, -70, 30, '#66bb6a'); }
    tr(t, x, y, s); t._x = x; t._y = y; t._s = s; return t;
  }
  function sway(t, u, k) { t.setAttribute('transform', 'translate(' + t._x + ' ' + t._y + ') scale(' + t._s + ') rotate(' + (Math.sin(u * 1.4 + (k || 0)) * 2.4).toFixed(2) + ' 0 60)'); }
  /* رودخانه با موج‌های روان */
  function river(sv, g, y, h) {
    var r = G(g), wv = [];
    S(r, 'path', { d: 'M0 ' + y + ' C200 ' + (y - 20) + ' 420 ' + (y + 30) + ' 760 ' + (y - 10) + ' V' + (y + h) + ' C440 ' + (y + h + 30) + ' 200 ' + (y + h - 20) + ' 0 ' + (y + h) + ' Z', fill: F.grad(sv, [['#81d4fa', 0], ['#29b6f6', 1]]) });
    for (var i = 0; i < 6; i++) wv.push(P(r, 'M0 0 q12 -6 24 0 t24 0', 'none', '#e1f5fe', 3));
    return function (u) { wv.forEach(function (w, i) { var x = ((u * 40 + i * 140) % 820) - 40, yy = y + h * (.3 + (i % 3) * .2); w.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + yy.toFixed(1) + ')'); }); };
  }
  function building(g, x, y, w, h, col, o) {
    o = o || {}; var b = G(g);
    rrect(b, -w / 2, -h, w, h, 6, col || '#ffe0b2', '#8d6e63', 3);
    P(b, 'M' + (-w / 2 - 14) + ' ' + (-h) + ' L0 ' + (-h - (o.roof || 46)) + ' L' + (w / 2 + 14) + ' ' + (-h) + ' Z', o.roofCol || '#d84315', '#8d3a1a', 3);
    var cols = Math.max(2, Math.round(w / 56)); for (var i = 0; i < cols; i++) for (var j = 0; j < Math.max(1, Math.round((h - 50) / 50)); j++) rrect(b, -w / 2 + 14 + i * (w - 28) / cols, -h + 16 + j * 50, (w - 28) / cols - 14, 30, 4, '#bbdefb', '#5d7fa3', 2);
    rrect(b, -16, -46, 32, 46, 4, '#8d6e63');
    tr(b, x, y); return b;
  }
  /* اتوبوس با چرخ‌های چرخان: set(x) */
  function bus(sv, g, s) {
    var b = G(g), body = G(b), wl = [];
    rrect(body, -120, -80, 240, 76, 18, '#ffb300', '#e65100', 3); rrect(body, -120, -30, 240, 12, 0, '#e65100');
    for (var i = 0; i < 4; i++) rrect(body, -104 + i * 50, -68, 40, 30, 6, '#e3f2fd', '#5d7fa3', 2);
    rrect(body, 96, -68, 18, 44, 6, '#e3f2fd', '#5d7fa3', 2);
    T(body, -10, -10, 'اردو', { size: 15, fill: '#fff' });
    [-76, 74].forEach(function (x) { var w = G(b); circ(w, 0, 0, 17, '#263238'); circ(w, 0, 0, 7, '#b0bec5'); P(w, 'M0 -14 V14 M-14 0 H14', 'none', '#546e7a', 2.5); w._x = x; wl.push(w); });
    return { g: b, set: function (x, y, u) { tr(b, x, y, s || 1); body.setAttribute('transform', 'translate(0 ' + (Math.sin(u * 14) * 1.2).toFixed(1) + ')'); wl.forEach(function (w) { w.setAttribute('transform', 'translate(' + w._x + ' -2) rotate(' + (u * 400 % 360).toFixed(0) + ')'); }); } };
  }
  /* پرچم جمهوری اسلامی ایران در اهتزاز: set(u) */
  function flag(sv, g, w, o) {
    o = o || {}; var f = G(g), h = w * .57, pole = rrect(f, -w / 2 - 12, -h / 2 - 10, 8, o.pole || h * 2.2, 4, '#8d6e63');
    var stripes = [S(f, 'path', { fill: '#239f40' }), S(f, 'path', { fill: '#fff' }), S(f, 'path', { fill: '#da0000' })];
    var trim = [S(f, 'path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }), S(f, 'path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' })];
    var em = G(f);
    P(em, 'M0 -' + h * .14 + ' C' + h * .13 + ' -' + h * .1 + ' ' + h * .13 + ' ' + h * .08 + ' 0 ' + h * .14 + ' C-' + h * .13 + ' ' + h * .08 + ' -' + h * .13 + ' -' + h * .1 + ' 0 -' + h * .14 + ' Z', 'none', '#da0000', h * .025);
    P(em, 'M0 -' + h * .15 + ' V' + h * .15, 'none', '#da0000', h * .03);
    function row(yy, u, amp) { var d = '', N = 16; for (var i = 0; i <= N; i++) { var xx = -w / 2 + w * i / N, wy = Math.sin(u * 3.2 - i * .55) * amp * (i / N); d += (i ? ' L' : 'M') + xx.toFixed(1) + ' ' + (yy + wy).toFixed(1); } return d; }
    function rowBack(yy, u, amp) { var d = '', N = 16; for (var i = N; i >= 0; i--) { var xx = -w / 2 + w * i / N, wy = Math.sin(u * 3.2 - i * .55) * amp * (i / N); d += ' L' + xx.toFixed(1) + ' ' + (yy + wy).toFixed(1); } return d; }
    return { g: f, set: function (u, amp) {
      amp = amp == null ? h * .07 : amp; var ys = [-h / 2, -h / 6, h / 6, h / 2];
      stripes.forEach(function (s, i) { s.setAttribute('d', row(ys[i], u, amp) + rowBack(ys[i + 1], u, amp) + ' Z'); });
      trim[0].setAttribute('d', row(ys[1] - 3, u, amp)); trim[1].setAttribute('d', row(ys[2] + 3, u, amp));
      em.setAttribute('transform', 'translate(0 ' + (Math.sin(u * 3.2 - 8 * .55) * amp * .5).toFixed(1) + ')');
    } };
  }
  /* صندوق رأی */
  function ballot(g, s) {
    var b = G(g); rrect(b, -70, -50, 140, 110, 10, '#eceff1', '#546e7a', 3); rrect(b, -70, -64, 140, 18, 6, '#90a4ae', '#546e7a', 3);
    rrect(b, -36, -59, 72, 8, 3, '#263238'); T(b, 0, 10, 'صندوق رأی', { size: 18, fill: '#37474f' });
    S(b, 'rect', { x: -70, y: 34, width: 140, height: 8, fill: '#239f40' }); S(b, 'rect', { x: -70, y: 42, width: 140, height: 8, fill: '#fff' }); S(b, 'rect', { x: -70, y: 50, width: 140, height: 8, fill: '#da0000' });
    if (s) tr(b, 0, 0, s); return b;
  }
  function paper(g, w, h, lines, col) {
    var p = G(g); rrect(p, -w / 2, -h / 2, w, h, 6, '#fffdf5', col || '#90a4ae', 2.5);
    for (var i = 0; i < (lines || 0); i++) P(p, 'M' + (-w / 2 + 12) + ' ' + (-h / 2 + 16 + i * 14) + ' H' + (w / 2 - 12 - (i % 2) * 14), 'none', '#b0bec5', 3);
    return p;
  }
  /* طومار قانون */
  function scroll(g, w, h, title, col) {
    var s = G(g); col = col || '#a1887f';
    rrect(s, -w / 2, -h / 2, w, h, 6, '#fff8e1', col, 3);
    rrect(s, -w / 2 - 10, -h / 2 - 10, w + 20, 20, 10, '#d7ccc8', col, 3); rrect(s, -w / 2 - 10, h / 2 - 10, w + 20, 20, 10, '#d7ccc8', col, 3);
    if (title) T(s, 0, -h / 2 + 30, title, { size: 20, fill: C.orD });
    for (var i = 0; i < 4; i++) P(s, 'M' + (-w / 2 + 16) + ' ' + (-h / 2 + 56 + i * 18) + ' H' + (w / 2 - 16 - (i % 2) * 24), 'none', '#bcaaa4', 3);
    return s;
  }
  /* کتاب قانون اساسی (سبز-سفید-سرخ) */
  function lawBook(g, s) {
    var b = G(g);
    rrect(b, -62, -84, 124, 168, 8, '#fff', '#8d6e63', 3);
    S(b, 'rect', { x: -58, y: -80, width: 116, height: 56, fill: '#239f40' }); S(b, 'rect', { x: -58, y: -24, width: 116, height: 52, fill: '#fff' }); S(b, 'rect', { x: -58, y: 28, width: 116, height: 52, fill: '#da0000' });
    T(b, 0, -62, 'قانون اساسی', { size: 15, fill: '#fff' }); T(b, 0, -40, 'جمهوری اسلامی ایران', { size: 10, fill: '#fff' });
    P(b, 'M0 -16 C10 -12 10 4 0 12 C-10 4 -10 -12 0 -16 Z M0 -18 V14', 'none', '#da0000', 3);
    S(b, 'rect', { x: -62, y: -84, width: 10, height: 168, fill: 'rgba(0,0,0,.12)' });
    if (s) tr(b, 0, 0, s); return b;
  }
  /* ترازوی عدالت: set(tilt) */
  function scales(g, col) {
    var sc = G(g); col = col || PW.q[1];
    rrect(sc, -6, -70, 12, 130, 5, col); P(sc, 'M-40 64 H40 L30 50 H-30 Z', col);
    circ(sc, 0, -74, 10, '#ffca28', col, 3);
    var beam = G(sc); rrect(beam, -80, -4, 160, 8, 4, col);
    var pans = [-72, 72].map(function (x) { var p = G(beam); P(p, 'M0 0 L-22 46 M0 0 L22 46', 'none', col, 2.5); P(p, 'M-30 46 H30 Q24 64 0 64 Q-24 64 -30 46 Z', '#ffca28', col, 2.5); p._x = x; return p; });
    return { g: sc, set: function (r) { beam.setAttribute('transform', 'translate(0 -60) rotate(' + r.toFixed(1) + ')'); pans.forEach(function (p) { p.setAttribute('transform', 'translate(' + p._x + ' 0) rotate(' + (-r).toFixed(1) + ')'); }); } };
  }
  /* ساختمان گنبددار مجلس */
  function domeHall(sv, g, col) {
    var d = G(g); col = col || PW.m;
    P(d, 'M-110 0 H110 V-14 H-110 Z', '#b0bec5', '#607d8b', 2.5);
    rrect(d, -96, -96, 192, 84, 4, '#eceff1', '#607d8b', 2.5);
    for (var i = 0; i < 6; i++) rrect(d, -84 + i * 30, -88, 14, 72, 3, '#cfd8dc', '#90a4ae', 2);
    P(d, 'M-104 -96 H104 L94 -112 H-94 Z', '#cfd8dc', '#607d8b', 2.5);
    P(d, 'M-50 -112 Q-50 -176 0 -180 Q50 -176 50 -112 Z', F.grad(sv, [['#64b5f6', 0], [col[2], 1]]), '#0d47a1', 2.5);
    P(d, 'M0 -180 V-204', 'none', '#607d8b', 3); P(d, 'M0 -204 L22 -197 L0 -190 Z', '#239f40');
    return d;
  }
  /* چرخ‌دنده: set(rot) */
  function gear(g, r, col) {
    var ge = G(g), d = '';
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2, a2 = a + Math.PI / 10; d += (i ? ' L' : 'M') + (Math.cos(a - .12) * r * 1.22).toFixed(1) + ' ' + (Math.sin(a - .12) * r * 1.22).toFixed(1) + ' L' + (Math.cos(a + .12) * r * 1.22).toFixed(1) + ' ' + (Math.sin(a + .12) * r * 1.22).toFixed(1) + ' L' + (Math.cos(a2) * r).toFixed(1) + ' ' + (Math.sin(a2) * r).toFixed(1); }
    P(ge, d + ' Z', col || C.green, '#1b5e20', 2); circ(ge, 0, 0, r * .4, '#fff', '#1b5e20', 2);
    return ge;
  }
  /* سپر */
  function shield(g, col, sym) {
    var s = G(g); P(s, 'M0 -54 L44 -38 Q46 18 0 54 Q-46 18 -44 -38 Z', col || C.blue, '#0d2a5a', 3);
    P(s, 'M0 -40 L32 -28 Q32 12 0 40 Z', 'rgba(255,255,255,.25)');
    if (sym === 'check') P(s, 'M-16 0 L-4 14 L18 -14', 'none', '#fff', 7);
    if (sym === 'star') F.star(s, 0, 0, 18, '#fff');
    return s;
  }
  /* ذرّه‌بین */
  function magnifier(g, r) { var m = G(g); circ(m, 0, 0, r || 30, 'rgba(225,245,254,.55)', '#37474f', 6); P(m, 'M' + (r || 30) * .72 + ' ' + (r || 30) * .72 + ' L' + (r || 30) * 1.6 + ' ' + (r || 30) * 1.6, 'none', '#5d4037', 10); return m; }
  /* تقویم برگه‌ای */
  function calendar(g, top, big, sub, col) {
    var c = G(g); col = col || C.red;
    rrect(c, -80, -80, 160, 170, 14, '#fff', '#90a4ae', 3); rrect(c, -80, -80, 160, 46, 14, col); S(c, 'rect', { x: -80, y: -50, width: 160, height: 16, fill: col });
    [-40, 40].forEach(function (x) { rrect(c, x - 5, -92, 10, 26, 5, '#546e7a'); });
    T(c, 0, -58, top, { size: 22, fill: '#fff' }); var b = T(c, 0, 10, big, { size: 64, fill: col }); T(c, 0, 66, sub, { size: 22, fill: '#455a64' });
    c._big = b; return c;
  }
  /* تاج (حکومت سلطنتی) */
  function crown(g) {
    var c = G(g); P(c, 'M-56 30 L-64 -30 L-30 0 L0 -44 L30 0 L64 -30 L56 30 Z', '#ffca28', '#a86f00', 3); rrect(c, -58, 26, 116, 18, 5, '#ffb300', '#a86f00', 3);
    [-34, 0, 34].forEach(function (x) { circ(c, x, 35, 5, '#e53935'); }); circ(c, 0, -44, 7, '#e53935', '#a86f00', 2); return c;
  }
  /* روزنامه */
  function newspaper(g, w, h, title) {
    var n = G(g); rrect(n, -w / 2, -h / 2, w, h, 6, '#fafafa', '#9e9e9e', 2.5);
    T(n, 0, -h / 2 + 22, title || 'روزنامه', { size: 22, fill: '#212121' }); P(n, 'M' + (-w / 2 + 10) + ' ' + (-h / 2 + 42) + ' H' + (w / 2 - 10), 'none', '#424242', 3);
    rrect(n, w / 2 - 12 - w * .42, -h / 2 + 52, w * .42, h * .34, 4, '#cfd8dc');
    for (var i = 0; i < 6; i++) P(n, 'M' + (-w / 2 + 12) + ' ' + (-h / 2 + 60 + i * 14) + ' H' + (w / 2 - 22 - w * .42), 'none', '#bdbdbd', 3);
    for (var j = 0; j < 4; j++) P(n, 'M' + (-w / 2 + 12) + ' ' + (h * .02 + 30 + j * 14) + ' H' + (w / 2 - 12), 'none', '#bdbdbd', 3);
    return n;
  }
  /* نشانک‌های ساده (بدون شکلک تا در فیلم هم دیده شود) */
  function ico(g, kind, x, y, s) {
    var i = G(g), k = kind;
    if (k === 'school') { P(i, 'M-40 -6 L0 -36 L40 -6 Z', '#e53935', '#8e1c1c', 2.5); rrect(i, -34, -6, 68, 46, 4, '#fff3e0', '#8d6e63', 2.5); rrect(i, -8, 14, 16, 26, 2, '#8d6e63'); rrect(i, -28, 2, 14, 12, 2, '#90caf9'); rrect(i, 14, 2, 14, 12, 2, '#90caf9'); P(i, 'M0 -36 V-52 L14 -47 L0 -42', '#239f40', '#455a64', 2); }
    else if (k === 'hospital') { rrect(i, -36, -34, 72, 74, 6, '#fff', '#90a4ae', 2.5); rrect(i, -7, -26, 14, 36, 2, '#e53935'); rrect(i, -18, -15, 36, 14, 2, '#e53935'); rrect(i, -10, 22, 20, 18, 2, '#90a4ae'); }
    else if (k === 'job') { rrect(i, -38, -16, 76, 54, 8, '#8d6e63', '#4e342e', 2.5); P(i, 'M-14 -16 V-28 H14 V-16', 'none', '#4e342e', 5); rrect(i, -38, 2, 76, 6, 0, '#5d4037'); rrect(i, -6, -2, 12, 14, 3, '#ffca28'); }
    else if (k === 'road') { P(i, 'M-46 40 L-12 -36 H12 L46 40 Z', '#546e7a'); P(i, 'M0 -30 V-16 M0 -4 V10 M0 22 V36', 'none', '#fff', 4); }
    else if (k === 'bridge') { P(i, 'M-48 10 Q0 -40 48 10', 'none', '#8d6e63', 7); rrect(i, -50, 6, 100, 10, 3, '#a1887f'); [-30, -10, 10, 30].forEach(function (xx) { P(i, 'M' + xx + ' 6 V' + (-14 + Math.abs(xx) * .5), 'none', '#8d6e63', 3); }); P(i, 'M-50 30 q12 -6 24 0 t24 0 t24 0 t24 0', 'none', '#29b6f6', 4); }
    else if (k === 'law') { scroll(i, 64, 76, ''); var pen = G(i); rrect(pen, -4, -30, 8, 44, 3, '#1565c0'); P(pen, 'M-4 14 L0 24 L4 14 Z', '#263238'); tr(pen, 32, -6, 1, 30); }
    else if (k === 'scales') { var sc = scales(i); sc.set(0); tr(sc.g, 0, 6, .5); }
    else if (k === 'shield') shield(i, C.blue, 'check');
    else if (k === 'defense') { shield(i, C.green, 'star'); }
    else if (k === 'farm') { rrect(i, -40, 18, 80, 18, 4, '#8d6e63'); for (var w = 0; w < 5; w++) { P(i, 'M' + (-32 + w * 16) + ' 18 V-24', 'none', '#f9a825', 4); S(i, 'ellipse', { cx: -32 + w * 16, cy: -28, rx: 6, ry: 12, fill: '#fbc02d' }); } }
    else if (k === 'factory') { P(i, 'M-44 38 V-6 L-20 -22 V-6 L4 -22 V-6 L28 -22 V-40 H40 V38 Z', '#90a4ae', '#455a64', 2.5); rrect(i, -34, 8, 14, 12, 2, '#ffe082'); rrect(i, -10, 8, 14, 12, 2, '#ffe082'); rrect(i, 14, 8, 14, 12, 2, '#ffe082'); }
    else if (k === 'ship') { P(i, 'M-48 8 H48 L34 34 H-34 Z', '#1565c0', '#0d2a5a', 2.5); rrect(i, -30, -14, 20, 22, 2, '#ef6c00'); rrect(i, -8, -14, 20, 22, 2, '#43a047'); rrect(i, 14, -14, 20, 22, 2, '#fdd835'); P(i, 'M-50 44 q12 -6 25 0 t25 0 t25 0 t25 0', 'none', '#29b6f6', 4); }
    else if (k === 'globe') { circ(i, 0, 0, 38, '#4fc3f7', '#01579b', 3); P(i, 'M-20 -26 Q-4 -18 -12 -4 Q-24 6 -10 18 Q0 26 -4 34 M10 -34 Q20 -20 30 -18 Q22 0 34 10', 'none', '#2e7d32', 6); S(i, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: 38, fill: 'none', stroke: '#01579b', 'stroke-width': 2 }); P(i, 'M-38 0 H38', 'none', '#01579b', 2); }
    else if (k === 'police') { shield(i, '#1a237e', 'star'); }
    else if (k === 'food') { S(i, 'ellipse', { cx: 0, cy: 18, rx: 44, ry: 12, fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 2.5 }); P(i, 'M-34 14 Q-34 -26 0 -26 Q34 -26 34 14 Z', '#ffb74d', '#e65100', 2.5); P(i, 'M-12 -30 q4 -10 0 -18 M4 -30 q4 -10 0 -18', 'none', '#b0bec5', 3); }
    else if (k === 'aid') { rrect(i, -36, -26, 72, 56, 10, '#fff', '#e53935', 4); rrect(i, -6, -16, 12, 36, 2, '#e53935'); rrect(i, -18, -4, 36, 12, 2, '#e53935'); P(i, 'M-12 -26 V-36 H12 V-26', 'none', '#e53935', 4); }
    else if (k === 'clock') { circ(i, 0, 0, 36, '#fff', '#37474f', 4); P(i, 'M0 0 V-24 M0 0 L16 8', 'none', '#e53935', 4); }
    else if (k === 'moon') { P(i, 'M10 -34 A36 36 0 1 0 34 14 A28 28 0 1 1 10 -34 Z', '#ffd54f', '#f9a825', 2); }
    else if (k === 'bag') { rrect(i, -28, -24, 56, 62, 14, '#ef6c00', '#bf360c', 3); P(i, 'M-14 -24 Q-14 -40 0 -40 Q14 -40 14 -24', 'none', '#bf360c', 5); rrect(i, -18, 0, 36, 22, 6, '#ffa726', '#bf360c', 2); }
    else if (k === 'stop') { circ(i, 0, 0, 36, '#fff', '#e53935', 7); P(i, 'M-24 24 L24 -24', 'none', '#e53935', 7); }
    else if (k === 'list') { paper(i, 60, 76, 0); [-20, 0, 20].forEach(function (yy) { P(i, 'M-20 ' + yy + ' l5 5 l9 -10', 'none', C.green, 4); P(i, 'M0 ' + yy + ' H20', 'none', '#90a4ae', 4); }); }
    else if (k === 'recycle') { rrect(i, -40, -20, 22, 56, 4, '#43a047'); rrect(i, -11, -20, 22, 56, 4, '#1e88e5'); rrect(i, 18, -20, 22, 56, 4, '#fdd835'); [-29, 0, 29].forEach(function (xx) { rrect(i, xx - 13, -28, 26, 8, 3, '#455a64'); }); }
    else if (k === 'snack') { rrect(i, -26, -30, 52, 66, 8, '#ec407a', '#880e4f', 3); P(i, 'M-26 -18 H26', 'none', '#880e4f', 3); circ(i, 0, 8, 12, '#fff59d'); }
    else if (k === 'check') { mark(i, true, 30); }
    else if (k === 'people') { [-24, 0, 24].forEach(function (xx, j) { circ(i, xx, -14 + (j === 1 ? -6 : 0), 12, '#ffcc80'); P(i, 'M' + (xx - 16) + ' 30 Q' + (xx - 16) + ' ' + (2 + (j === 1 ? -6 : 0)) + ' ' + xx + ' ' + (2 + (j === 1 ? -6 : 0)) + ' Q' + (xx + 16) + ' ' + (2 + (j === 1 ? -6 : 0)) + ' ' + (xx + 16) + ' 30 Z', ['#42a5f5', '#ef5350', '#66bb6a'][j]); }); }
    else if (k === 'book') { P(i, 'M0 -24 Q-22 -34 -44 -26 V30 Q-22 22 0 32 Q22 22 44 30 V-26 Q22 -34 0 -24 Z', '#fff', '#5d4037', 3); P(i, 'M0 -24 V32', 'none', '#5d4037', 3); [-10, 0, 10].forEach(function (yy) { P(i, 'M-36 ' + yy + ' Q-20 ' + (yy - 4) + ' -8 ' + yy + ' M8 ' + yy + ' Q20 ' + (yy - 4) + ' 36 ' + yy, 'none', '#bcaaa4', 2.5); }); }
    else if (k === 'heart') { P(i, 'M0 30 C-50 -4 -30 -40 0 -18 C30 -40 50 -4 0 30 Z', '#e53935', '#b71c1c', 3); }
    else if (k === 'lion') { circ(i, 0, 0, 34, '#ffb300', '#e65100', 3); circ(i, 0, 4, 22, '#ffe0b2'); circ(i, -8, 0, 3, '#3e2723'); circ(i, 8, 0, 3, '#3e2723'); P(i, 'M-6 10 Q0 15 6 10', 'none', '#3e2723', 2.5); }
    else if (k === 'mosque') { P(i, 'M-30 38 V0 H30 V38 Z', '#4db6ac', '#00695c', 2.5); P(i, 'M-24 0 Q-24 -36 0 -40 Q24 -36 24 0 Z', '#26a69a', '#00695c', 2.5); P(i, 'M0 -40 V-52', 'none', '#00695c', 3); rrect(i, 34, -40, 10, 78, 3, '#80cbc4', '#00695c', 2); rrect(i, -44, -40, 10, 78, 3, '#80cbc4', '#00695c', 2); rrect(i, -8, 14, 16, 24, 8, '#004d40'); }
    else if (k === 'eye') { P(i, 'M-40 0 Q0 -34 40 0 Q0 34 -40 0 Z', '#fff', '#37474f', 3.5); circ(i, 0, 0, 14, '#1e88e5'); circ(i, 0, 0, 6, '#0d1b2a'); circ(i, 4, -4, 3, '#fff'); }
    else if (k === 'compass') { circ(i, 0, 0, 36, '#fff8e1', '#a86f00', 4); P(i, 'M0 -28 L8 0 L0 28 L-8 0 Z', '#e53935', '#a86f00', 2); circ(i, 0, 0, 4, '#a86f00'); }
    else if (k === 'coin') { [0, 1, 2].forEach(function (j) { S(i, 'ellipse', { cx: 0, cy: 20 - j * 12, rx: 30, ry: 10, fill: '#ffca28', stroke: '#a86f00', 'stroke-width': 2.5 }); }); }
    else if (k === 'soldier') { P(i, 'M-34 4 Q-34 -34 0 -36 Q34 -34 34 4 Z', '#558b2f', '#33691e', 3); rrect(i, -40, 0, 80, 10, 5, '#33691e'); F.star(i, 0, -14, 9, '#ffeb3b'); }
    else if (k === 'question') { circ(i, 0, 0, 36, '#ffca28', '#e65100', 3); T(i, 0, 3, '؟', { size: 44, fill: '#bf360c' }); }
    else if (k === 'stamp') { rrect(i, -12, -40, 24, 34, 8, '#8d6e63'); rrect(i, -30, -8, 60, 18, 5, '#5d4037'); rrect(i, -34, 10, 68, 10, 3, '#c62828'); }
    else if (k === 'handshake') { P(i, 'M-46 8 L-18 -10 L4 4 L-10 16 Z', '#ffcc80', '#a1887f', 2.5); P(i, 'M46 8 L18 -10 L-4 4 L10 16 Z', '#ffb74d', '#a1887f', 2.5); rrect(i, -60, 0, 18, 26, 4, '#1e88e5'); rrect(i, 42, 0, 18, 26, 4, '#43a047'); }
    tr(i, x || 0, y || 0, s || 1); i._x = x || 0; i._y = y || 0; i._s = s || 1;
    return i;
  }
  /* نمودار سازمانی: بالا یک خانه، زیر آن چند خانه و (اختیاری) نوار «مردم».
     spec = {top:{t, col, w}, kids:[{t, lines:[…], col}], y0, y1, base:{t,col}} ← {set(o)} با o={top, wires, kids:[a…], hi, base} */
  function orgChart(sv, g, spec) {
    var ch = G(g), n = spec.kids.length, y0 = spec.y0 || 70, y1 = spec.y1 || 250, kw = spec.kw || 220, kh = spec.kh || 150, gap = (760 - 40) / n;
    var xs = spec.kids.map(function (_, i) { return 740 - gap * (i + .5); });
    var tw0 = spec.top.w || 300;
    var wireTop = wire(ch, [[380, y0 + 34], [380, (y0 + y1 - kh / 2) / 2 + 18]], '#78909c', 5);
    var wireBar = wire(ch, [[xs[n - 1], (y0 + y1 - kh / 2) / 2 + 18], [xs[0], (y0 + y1 - kh / 2) / 2 + 18]], '#78909c', 5);
    var drops = xs.map(function (x) { return wire(ch, [[x, (y0 + y1 - kh / 2) / 2 + 18], [x, y1 - kh / 2]], '#78909c', 5); });
    var top = G(ch); var tc = top; rrect(tc, -tw0 / 2, -34, tw0, 68, 22, spec.top.col[0], spec.top.col[1], 4).setAttribute('filter', shadow(sv)); T(tc, 0, 1, spec.top.t, { size: spec.top.size || 28, fill: spec.top.col[2] });
    var kids = spec.kids.map(function (k, i) { var c = tcard(sv, ch, kw, kh, k.t, k.lines, k.col, { size: k.size || 19, ts: k.ts || 22 }); return c; });
    var base = null;
    if (spec.base) { base = G(ch); rrect(base, -350, -26, 700, 52, 20, spec.base.col[0], spec.base.col[1], 4).setAttribute('filter', shadow(sv)); T(base, 0, 1, spec.base.t, { size: 26, fill: spec.base.col[2] }); }
    var hl = rrect(ch, -kw / 2 - 10, -kh / 2 - 10, kw + 20, kh + 20, 26, 'none', '#ffb300', 6); hl.setAttribute('filter', glow(sv));
    var hlTop = rrect(ch, -tw0 / 2 - 10, -44, tw0 + 20, 88, 30, 'none', '#ffb300', 6); hlTop.setAttribute('filter', glow(sv));
    return { g: ch, xs: xs, y1: y1, set: function (o, u) {
      pop(top, 380, y0, o.top == null ? 1 : o.top);
      wireTop.set(o.wires == null ? 1 : o.wires); wireBar.set(o.wires == null ? 1 : o.wires);
      drops.forEach(function (d) { d.set(o.wires == null ? 1 : o.wires); });
      kids.forEach(function (c, i) { var a = o.kids ? o.kids[i] : 1, dim = o.hi != null && o.hi >= 0 && o.hi !== i ? .45 : 1, big = o.hi === i ? 1.06 + .02 * Math.sin((u || 0) * 4) : 1; pop(c.g, xs[i], y1, a, big); if (a >= 1) op(c.g, dim); });
      if (base) pop(base, 380, spec.base.y || (y1 + kh / 2 + 52), o.base == null ? 1 : o.base);
      if (o.hi != null && o.hi >= 0) { tr(hl, xs[o.hi], y1, 1.06 + .02 * Math.sin((u || 0) * 4)); op(hl, (o.hiA == null ? 1 : o.hiA) * (.6 + .4 * Math.sin((u || 0) * 5))); } else op(hl, 0);
      if (o.hiTop) { tr(hlTop, 380, y0); op(hlTop, o.hiTop * (.6 + .4 * Math.sin((u || 0) * 5))); } else op(hlTop, 0);
    } };
  }
  /* تاب‌دادن نرم برای کارت‌های ثابت */
  function bob(u, k, a) { return Math.sin(u * 2 + (k || 0)) * (a || 4); }
  var A = {};   /* پویانمایی‌ها */

  /* ───────────── پس‌زمینه: نقشه‌وار، ستاره و پرچمک‌های شناور ───────────── */
  function bg(sv) {
    var cols = ['#c8e6c9', '#fff9c4', '#ffccbc', '#bbdefb', '#e1bee7', '#b2dfdb'], bub = [], fl = [], st = [];
    for (var i = 0; i < 10; i++) bub.push(S(sv, 'circle', { r: 40 + (i * 37) % 80, fill: cols[i % cols.length], opacity: .32 }));
    for (var j = 0; j < 9; j++) { var f = G(sv); S(f, 'rect', { x: 0, y: -12, width: 34, height: 8, fill: '#239f40' }); S(f, 'rect', { x: 0, y: -4, width: 34, height: 8, fill: '#fff' }); S(f, 'rect', { x: 0, y: 4, width: 34, height: 8, fill: '#da0000' }); S(f, 'rect', { x: -3, y: -12, width: 3, height: 44, fill: '#8d6e63' }); fl.push(f); }
    for (var k = 0; k < 12; k++) st.push(F.star(sv, 0, 0, 6 + k % 3 * 3, '#ffd54f'));
    return function (t) {
      bub.forEach(function (b, i) { b.setAttribute('cx', ((i * 151 + t * (10 + i * 2)) % 1400 - 60).toFixed(1)); b.setAttribute('cy', (90 + (i * 97) % 560 + Math.sin(t * .5 + i) * 26).toFixed(1)); });
      fl.forEach(function (f, j) { var x = (j * 149 + 40 + Math.sin(t * .3 + j) * 30) % 1280, y = 720 - ((t * (12 + j % 4 * 4) + j * 83) % 780); f.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (Math.sin(t * .8 + j) * 12).toFixed(1) + ')'); f.setAttribute('opacity', '.22'); });
      st.forEach(function (s, i) { F.twinkle(s, (i * 211) % 1260 + 10, 70 + (i * 131) % 600, t, i / 12, .9); });
    };
  }

  /* ═════════════ صحنه‌های اردو (صفحهٔ ۵۱) ═════════════ */
  /* منظرهٔ اردو: آسمان، تپه، جنگل، رودخانه و ساختمان */
  function scenery(sv, g, o) {
    o = o || {}; var sc = G(g);
    S(sc, 'rect', { x: 0, y: 0, width: 760, height: 528, rx: 18, fill: F.grad(sv, [['#e1f5fe', 0], ['#f1f8e9', .62], ['#c5e1a5', 1]]) });
    P(sc, 'M0 300 Q140 220 300 280 Q470 210 620 270 Q700 240 760 260 V528 H0 Z', '#aed581');
    P(sc, 'M0 340 Q200 300 380 336 Q560 300 760 330 V528 H0 Z', '#9ccc65');
    var sun = o.sun !== false ? F.sun(sc, 690, 64, 30) : null;
    var cl1 = F.cloud(sc, 140, 70, .55), cl2 = F.cloud(sc, 470, 50, .42);
    var trees = [], spots = o.trees || [[40, 300, .8, 'pine'], [110, 290, .65], [600, 296, .7, 'pine'], [700, 300, .85], [250, 286, .5, 'pine'], [520, 280, .5]];
    spots.forEach(function (t) { trees.push(tree(sc, t[0], t[1], t[2], t[3])); });
    var riv = o.river ? river(sv, sc, o.riverY || 430, 56) : null;
    var bld = o.building ? building(sc, o.bx || 380, o.by || 330, 170, 120, '#ffe0b2', { roof: 40 }) : null;
    return { g: sc, set: function (u) {
      if (sun) sun.set(u);
      cl1.setAttribute('transform', 'translate(' + (140 + Math.sin(u * .3) * 30).toFixed(1) + ' 70) scale(.55)'); cl2.setAttribute('transform', 'translate(' + (470 + Math.cos(u * .25) * 36).toFixed(1) + ' 50) scale(.42)');
      trees.forEach(function (t, i) { sway(t, u, i); }); if (riv) riv(u);
    } };
  }
  function title(sv, g, txt, col, y) { var p = pill(sv, g, txt, { size: 26, stroke: col || C.blue, fill: col || C.blueD }); return p; }

  /* آغاز درس */
  A.intro = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 320, .7, 'pine'], [720, 320, .8]] });
    var bk = G(g); rrect(bk, -270, -112, 540, 224, 30, '#fff', '#2e7d32', 4).setAttribute('filter', shadow(sv));
    S(bk, 'rect', { x: -270, y: -112, width: 540, height: 56, rx: 30, fill: '#2e7d32' }); S(bk, 'rect', { x: -270, y: -80, width: 540, height: 24, fill: '#2e7d32' });
    T(bk, 0, -84, 'مطالعات اجتماعی پنجم', { size: 26, fill: '#fff' });
    var num = badge(bk, 214, 10, '۱۰', { r: 44, size: 42, fill: '#ffcf7a', color: '#c2185b' });
    T(bk, -30, -12, 'فصل ۲: سرزمین ما', { size: 24, fill: '#2e7d32' });
    T(bk, -30, 44, 'کشور ما چگونه اداره می‌شود؟', { size: 31, fill: C.ink });
    var fl = flag(sv, g, 110, { pole: 150 });
    var path = [['اردو', C.or], ['حکومت', C.blue], ['سه قوّه', C.pur]].map(function (q) { return pill(sv, g, q[0], { size: 24, stroke: q[1], fill: q[1] }); });
    var arr = [arrow(g, 455, 400, 405, 400, '#78909c', { sw: 4 }), arrow(g, 335, 400, 285, 400, '#78909c', { sw: 4 })];
    var kids = [kidK(sv, 0, 90, 380, .62), kidK(sv, 1, 670, 380, .62)];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      pop(bk, 380, 170, seg(u, .1, .7)); pop(num, 214, 10, seg(u, .6, .6));
      tr(fl.g, 610, 70 + bob(u, 0, 2), .8); fl.set(u); op(fl.g, seg(u, .3, .6));
      [530, 370, 210].forEach(function (x, i) { pop(path[i].g, x, 400, P2(.25 + i * .22, .5)); });
      arr[0].set(P2(.4, .6)); arr[1].set(P2(.62, .6));
      kids[0].set(u, { arm: -150 + Math.sin(u * 6) * 20, jump: .4 }); kids[1].set(u, { arm2: 150 + Math.sin(u * 6 + 1) * 20, jump: .4 });
      op(kids[0].g, seg(u, .3, .5)); op(kids[1].g, seg(u, .5, .5));
    };
  };
  A.campScene = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { river: true, riverY: 400, trees: [[40, 300, .9, 'pine'], [120, 290, .7], [210, 300, .8, 'pine'], [560, 292, .75], [640, 300, .9, 'pine'], [720, 296, .7], [300, 286, .55], [460, 282, .55, 'pine']] });
    var lb = [pill(sv, g, 'جنگل', { size: 24, stroke: C.green, fill: C.greenD }), pill(sv, g, 'خوش آب و هوا', { size: 24, stroke: C.gold, fill: C.goldD }), pill(sv, g, 'رودخانه', { size: 24, stroke: C.blue, fill: C.blueD })];
    var birds = [0, 1, 2].map(function () { return P(g, 'M-12 0 Q-6 -8 0 0 Q6 -8 12 0', 'none', '#37474f', 3); });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      birds.forEach(function (b, i) { var x = ((u * 50 + i * 90) % 900) - 70, y = 120 + i * 18 + Math.sin(u * 3 + i) * 8; b.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(1 ' + (.6 + .4 * Math.sin(u * 10 + i)).toFixed(2) + ')'); });
      pop(lb[0].g, 600, 200, P2(.45, .5)); pop(lb[1].g, 380, 150, P2(.2, .5)); pop(lb[2].g, 380, 380, P2(.75, .5));
    };
  };
  A.campKids = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { river: true, riverY: 440, building: true, bx: 560, by: 330 });
    var ks = [0, 1, 2, 3].map(function (i) { return kidK(sv, i, 0, 0, .5); });
    var ball = G(g); circ(ball, 0, 0, 14, '#fff', '#e53935', 3); P(ball, 'M-14 0 H14 M0 -14 V14', 'none', '#e53935', 2);
    var lb = pill(sv, g, 'ساختمان کنار رودخانه', { size: 22, stroke: C.orD, fill: C.orD }), lb2 = pill(sv, g, 'گردش و بازی', { size: 22, stroke: C.green, fill: C.greenD });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      ks.forEach(function (k, i) { var x = 90 + i * 85 + Math.sin(u * 1.2 + i) * 30; k.set(u, { x: x, jump: .5 + (i % 2) * .3, arm: -40 + Math.sin(u * 6 + i) * 40, arm2: 40 - Math.sin(u * 6 + i) * 40 }); k.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (300 - Math.abs(Math.sin(u * 5 + i)) * 10).toFixed(1) + ') scale(.5)'); op(k.g, seg(u, .2 + i * .15, .4)); });
      var bx = 150 + Math.sin(u * 2.4) * 110, by = 250 - Math.abs(Math.sin(u * 4.8)) * 60; tr(ball, bx, by, 1, u * 300 % 360); op(ball, P2(.55, .4));
      pop(lb.g, 560, 120, P2(.1, .5)); pop(lb2.g, 200, 160, P2(.6, .5));
    };
  };
  A.campLeaders = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { building: true, bx: 380, by: 300 });
    var m = man(sv, 380, 250, { s: .78, suit: '#37474f', beard: true, glasses: true }), a1 = man(sv, 230, 262, { s: .7, suit: '#5d4037', ph: 1 }), a2 = man(sv, 530, 262, { s: .7, suit: '#1565c0', beard: true, ph: 2 });
    var lb = [pill(sv, g, 'مدیر', { size: 26, stroke: C.red, fill: C.redD }), pill(sv, g, 'معاون', { size: 22, stroke: C.blue, fill: C.blueD }), pill(sv, g, 'معاون', { size: 22, stroke: C.blue, fill: C.blueD })];
    var ks = [kidK(sv, 0, 90, 360, .45, { flip: true }), kidK(sv, 1, 670, 360, .45), kidK(sv, 4, 140, 370, .42), kidK(sv, 3, 620, 372, .42)];
    var crowns = [F.star(g, 0, 0, 16, '#ffca28')];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      m.set(u, { talk: true, arm: -30 + Math.sin(u * 3) * 10 }); op(m.g, seg(u, .2, .6));
      a1.set(u, {}); a2.set(u, {}); op(a1.g, P2(.6, .5)); op(a2.g, P2(.7, .5));
      pop(lb[0].g, 380, 140, P2(.3, .5)); pop(lb[1].g, 230, 170, P2(.7, .5)); pop(lb[2].g, 530, 170, P2(.78, .5));
      ks.forEach(function (k, i) { k.set(u, { look: i % 2 ? -10 : 10 }); });
      F.twinkle(crowns[0], 380, 100, u, 0, 1); op(crowns[0], P2(.35, .4));
    };
  };
  A.rulesBoard = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 300, .7, 'pine'], [720, 300, .8]] });
    var bd = G(g); rrect(bd, -170, -120, 340, 240, 14, '#2e7d32', '#5d4037', 10); rrect(bd, -150, -100, 300, 200, 6, '#fffdf5', '#c8b9a6', 2);
    T(bd, 0, -76, 'مقرّرات اردو', { size: 26, fill: C.orD });
    var lines = [0, 1, 2, 3].map(function (i) { return P(bd, 'M120 ' + (-36 + i * 36) + ' H-120', 'none', '#5d7fa3', 4); });
    lines.forEach(function (l) { l.setAttribute('stroke-dasharray', '240'); });
    var pen = G(g); rrect(pen, -4, -34, 8, 44, 3, '#1565c0'); P(pen, 'M-4 10 L0 20 L4 10 Z', '#263238');
    var m = man(sv, 120, 250, { s: .62, suit: '#37474f', beard: true, glasses: true }), a = man(sv, 640, 250, { s: .6, suit: '#1565c0', ph: 2 });
    var ks = [kidK(sv, 0, 230, 380, .42), kidK(sv, 1, 330, 384, .42), kidK(sv, 2, 430, 384, .42), kidK(sv, 3, 530, 380, .42)];
    var hint = pill(sv, g, 'با همفکری بچّه‌ها', { size: 22, stroke: C.pur, fill: C.purD });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      pop(bd, 380, 190, seg(u, .1, .6));
      lines.forEach(function (l, i) { var p = P2(.15 + i * .18, .9); l.setAttribute('stroke-dashoffset', (240 * (1 - p)).toFixed(1)); });
      var k = Math.min(3, Math.floor(cl((u - .25) / Math.max(1, sp - .25)) * 4 / .9)), pp = P2(.15 + k * .18, .9);
      tr(pen, 380 + 120 - 240 * pp, 190 - 36 + k * 36 - 26 + Math.sin(u * 20) * 2, 1, 20); op(pen, pp > 0 && pp < 1 ? 1 : 0);
      m.set(u, { talk: true, arm: -60 + Math.sin(u * 3) * 10 }); a.set(u, { arm2: 50 });
      ks.forEach(function (kd, i) { var up = Math.sin(u * 1.6 + i * 1.7) > .4; kd.set(u, { arm: up ? -160 : 8, look: (i - 1.5) * 6 }); op(kd.g, seg(u, .3 + i * .12, .4)); });
      pop(hint.g, 150, 40, P2(.35, .5));
    };
  };
  A.rulesList = function (sv) {
    var g = G(sv), data = [['moon', 'ساعت خوابیدن و بیدار شدن', '#5c6bc0'], ['food', 'ساعت غذا خوردن', C.or], ['stop', 'دور نشدن از گروه بدون اجازهٔ مدیر', C.red], ['bag', 'جای مخصوص ساک‌ها و کوله‌پشتی‌ها', C.teal]];
    var head = pill(sv, g, 'برای مثال:', { size: 26, stroke: C.orD, fill: C.orD });
    var cards = data.map(function (d, i) {
      var c = G(g); rrect(c, -330, -40, 660, 80, 22, '#fff', d[2], 4).setAttribute('filter', shadow(sv));
      circ(c, 280, 0, 32, '#f5f5f5', d[2], 3); ico(c, d[0], 280, 0, .6); if (d[0] === 'moon') { var sunI = F.sun(c, 230, 0, 13, { face: false }); c._sun = sunI; }
      T(c, -10, 2, d[1], { size: 25, fill: C.ink }); badge(c, -300, 0, FA(i + 1), { r: 20, size: 20, fill: d[2], color: '#fff' });
      return c;
    });
    var clk = ico(g, 'clock', 0, 0, .7), hand = P(clk, 'M0 0 V-22', 'none', '#1e88e5', 4);
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(head.g, 600, 46, seg(u, .1, .5));
      cards.forEach(function (c, i) { var a = P2(.05 + i * .22, .5); slide(c, 380 + 300, 112 + i * 92, 380, 112 + i * 92 + bob(u, i, 2), a); if (c._sun) c._sun.set(u); });
      tr(clk, 90, 46, .7); hand.setAttribute('transform', 'rotate(' + (u * 120 % 360).toFixed(0) + ')'); op(clk, seg(u, .2, .5));
    };
  };
  A.rolesIntro = function (sv) {
    var g = G(sv), sc = scenery(sv, g, {});
    var m = man(sv, 380, 200, { s: .72, suit: '#37474f', beard: true, glasses: true });
    var ppl = [man(sv, 130, 260, { s: .6, suit: '#5d4037', ph: 1 }), man(sv, 270, 270, { s: .6, suit: '#00695c', vest: '#ff6f00', ph: 2 }), man(sv, 500, 270, { s: .6, suit: '#1565c0', beard: true, ph: 3 }), kidK(sv, 2, 640, 330, .5)];
    var tags = [['food', C.or], ['aid', C.red], ['scales', C.pur], ['list', C.green]].map(function (q) { var b = G(g); circ(b, 0, 0, 30, '#fff', q[1], 4); ico(b, q[0], 0, 0, .55); return b; });
    var tx = [130, 270, 500, 640];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      m.set(u, { talk: true, arm: -90 + Math.sin(u * 4) * 30 }); op(m.g, seg(u, .1, .4));
      ppl.forEach(function (p, i) { p.set(u, {}); op(p.g, seg(u, .2 + i * .1, .4)); });
      tags.forEach(function (t, i) { var a = P2(.15 + i * .18, .9), e = eo(a), x = lerp(380, tx[i], e), y = lerp(200, i < 3 ? 150 : 230, e) - Math.sin(e * Math.PI) * 90; tr(t, x, y, .6 + .4 * e, (1 - e) * 360); op(t, a > 0 ? 1 : 0); });
    };
  };
  A.rolesAN = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { river: true, riverY: 450 });
    var ah = man(sv, 560, 220, { s: .74, suit: '#5d4037', ph: 1 }), na = man(sv, 200, 220, { s: .74, suit: '#00695c', vest: '#ff6f00', cap: '#f57c00', ph: 2 });
    var pot = ico(g, 'food', 0, 0, .9), aid = ico(g, 'aid', 0, 0, .8), sh = shield(g, C.green, 'check');
    var l1 = tcard(sv, g, 250, 96, 'آقای احمدی', ['تهیّه و توزیع غذا'], ['#fff3e0', C.or, C.orD], { size: 22 }), l2 = tcard(sv, g, 250, 96, 'آقای ناصری', ['ایمنی و حفاظت از بچّه‌ها'], ['#e0f2f1', C.teal, C.tealD], { size: 20 });
    var steam = [0, 1, 2].map(function () { return P(g, 'M0 0 q6 -10 0 -20 q-6 -10 0 -20', 'none', '#b0bec5', 3); });
    var kd = kidK(sv, 1, 330, 360, .42), kd2 = kidK(sv, 4, 420, 360, .42, { flip: true });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      ah.set(u, { arm2: -70, talk: P2(.45, .1) < 1 }); op(ah.g, seg(u, .1, .5));
      na.set(u, { arm: -150 + Math.sin(u * 4) * 10, talk: P2(.45, .1) > 0 }); op(na.g, P2(.4, .4));
      tr(pot, 630, 230 + bob(u, 0, 3), .8); op(pot, seg(u, .3, .4));
      steam.forEach(function (s, i) { s.setAttribute('transform', 'translate(' + (618 + i * 12) + ' ' + (196 - ((u * 20 + i * 7) % 20)) + ')'); op(s, seg(u, .3, .4) * .8); });
      tr(aid, 120, 230 + bob(u, 1, 3), .7); op(aid, P2(.5, .4)); pop(sh, 300, 160, P2(.62, .5), .8);
      pop(l1.g, 560, 80, P2(.08, .5)); pop(l2.g, 200, 80, P2(.5, .5));
      kd.set(u, { jump: .3 }); kd2.set(u, { jump: .3 }); op(kd.g, P2(.7, .4)); op(kd2.g, P2(.72, .4));
    };
  };
  A.rolesAlavi = function (sv) {
    var g = G(sv), sc = scenery(sv, g, {});
    var al = man(sv, 380, 200, { s: .72, suit: '#1565c0', beard: true, ph: 3 });
    var k1 = kidK(sv, 0, 200, 300, .58), k2 = kidK(sv, 2, 560, 300, .58, { flip: true });
    var b1 = bubble(sv, g, 'مال من است!', { size: 20, stroke: C.red, fill: C.redD }), b2 = bubble(sv, g, 'نه، مال من!', { size: 20, stroke: C.red, fill: C.redD, tail: 'r' });
    var sc2 = scales(g); var card = tcard(sv, g, 280, 96, 'آقای علوی', ['رسیدگی به اختلاف و مشکل'], PW.q, { size: 20 });
    var hrt = ico(g, 'heart', 0, 0, .6);
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      var calm = P2(.6, .6), shake = (1 - calm) * Math.sin(u * 18) * 4;
      k1.set(u, { sad: calm < .5, arm2: calm > .5 ? -70 * calm : 30, look: 10 }); k2.set(u, { sad: calm < .5, arm2: calm > .5 ? -70 * calm : 30, look: -10 });
      k1.g.setAttribute('transform', 'translate(' + (200 + shake + calm * 60).toFixed(1) + ' 300) scale(.58)'); k2.g.setAttribute('transform', 'translate(' + (560 - shake - calm * 60).toFixed(1) + ' 300) scale(-.58 .58)');
      pop(b1, 170, 190, seg(u, .2, .4) * (1 - calm)); pop(b2, 590, 190, seg(u, .4, .4) * (1 - calm));
      al.set(u, { talk: P2(.35, .2) > 0, arm: -60 * P2(.3, .5), arm2: 60 * P2(.3, .5) }); op(al.g, P2(.25, .4));
      pop(card.g, 380, 70, P2(.3, .5)); tr(sc2.g, 600, 120, .55); sc2.set(Math.sin(u * 3) * 14 * (1 - calm)); op(sc2.g, P2(.35, .4));
      pop(hrt, 380, 300, P2(.8, .5), .7 + .08 * Math.sin(u * 6));
    };
  };
  A.studentJobs = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 300, .7, 'pine'], [720, 300, .8]] });
    var jobs = [['list', 'حضور و غیاب', C.green, 0], ['snack', 'توزیع خوراکی', C.pink, 1], ['recycle', 'جمع کردن و تفکیک زباله', C.teal, 3]];
    var xs = [620, 380, 140], items = jobs.map(function (j, i) {
      var k = kidK(sv, j[3], 0, 0, .55); var ic = G(g); circ(ic, 0, 0, 40, '#fff', j[2], 4); ico(ic, j[0], 0, 0, .7);
      var lb = pill(sv, g, j[1], { size: j[1].length > 14 ? 18 : 22, stroke: j[2], fill: j[2] });
      return { k: k, ic: ic, lb: lb };
    });
    var bs = bus(sv, g, .7);
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      items.forEach(function (it, i) {
        var a = P2(.12 + i * .28, .5);
        it.k.set(u, { arm: -110 + Math.sin(u * 5 + i) * 25, jump: .2 }); it.k.g.setAttribute('transform', 'translate(' + xs[i] + ' ' + (260 - Math.abs(Math.sin(u * 5 + i)) * 2).toFixed(1) + ') scale(.55)'); op(it.k.g, a);
        pop(it.ic, xs[i] - 52, 190 + bob(u, i, 4), P2(.2 + i * .28, .5), .9); pop(it.lb.g, xs[i], 110, P2(.16 + i * .28, .5));
      });
    };
  };
  A.busHome = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[60, 300, .6, 'pine'], [700, 300, .7]] });
    P(g, 'M0 400 H760 V450 H0 Z', '#78909c'); var dash = P(g, 'M0 425 H760', 'none', '#fff', 4); dash.setAttribute('stroke-dasharray', '30 24');
    var houses = [0, 1, 2].map(function (i) { return building(g, 0, 0, 90, 70, ['#ffccbc', '#c5cae9', '#dcedc8'][i], { roof: 30, roofCol: ['#6d4c41', '#c62828', '#283593'][i] }); });
    var bs = bus(sv, g, .9), ks = [0, 1, 2].map(function (i) { return kidK(sv, i + 3, 0, 0, .38); });
    var lb = pill(sv, g, 'به سلامت به خانه!', { size: 24, stroke: C.green, fill: C.greenD });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      dash.setAttribute('stroke-dashoffset', (u * 120 % 54).toFixed(1));
      houses.forEach(function (h, i) { tr(h, 120 + i * 120, 330); op(h, seg(u, .2 + i * .1, .4)); });
      var p = P2(0, .75), bx = lerp(820, 470, eo(p)); bs.set(bx, 412, p < 1 ? u : 0);
      ks.forEach(function (k, i) { var a = P2(.75 + i * .06, .3); k.set(u, { arm: -150, jump: .6 }); k.g.setAttribute('transform', 'translate(' + (380 - i * 100 + (1 - a) * 80).toFixed(1) + ' ' + (356 - Math.abs(Math.sin(u * 5 + i)) * 6).toFixed(1) + ') scale(.38)'); op(k.g, a); });
      pop(lb.g, 380, 80, P2(.7, .5));
    };
  };
  A.teamwork = function (sv) {
    var g = G(sv), sc = scenery(sv, g, {});
    var ring = [man(sv, 0, 0, { s: .5, suit: '#37474f', beard: true, glasses: true }), kidK(sv, 0, 0, 0, .45), man(sv, 0, 0, { s: .5, suit: '#1565c0', ph: 1 }), kidK(sv, 1, 0, 0, .45), kidK(sv, 2, 0, 0, .45), man(sv, 0, 0, { s: .5, suit: '#5d4037', ph: 2 }), kidK(sv, 3, 0, 0, .45)];
    var xs = [380, 470, 560, 650, 110, 200, 290];
    var plus = pill(sv, g, 'همکاری  +  رعایت مقرّرات', { size: 26, stroke: C.green, fill: C.greenD });
    var res = pill(sv, g, 'اردوی خوب و شاد', { size: 28, stroke: C.or, fill: C.orD }), bs = burst(g, 12), cf = confetti(G(g), 30);
    var hs = [0, 1, 2, 3].map(function () { return ico(g, 'heart', 0, 0, .35); });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      ring.forEach(function (p, i) { p.set(u, { arm: -120, arm2: 120, jump: P2(.65, .3) * .5 }); var yy = (p.adult ? 230 : 280); p.g.setAttribute('transform', 'translate(' + xs[i] + ' ' + (yy - P2(.65, .3) * Math.abs(Math.sin(u * 5 + i)) * 8).toFixed(1) + ') scale(' + (p.adult ? .5 : .45) + ')'); op(p.g, seg(u, .1 + i * .08, .4)); });
      pop(plus.g, 380, 70, P2(.2, .5)); pop(res.g, 380, 140, P2(.7, .5)); bs.set(380, 140, P2(.72, 1));
      hs.forEach(function (h, i) { var a = P2(.7 + i * .05, .5); tr(h, [60, 200, 560, 700][i], 190 - ((u * 30 + i * 20) % 60), .35 + .1 * a); op(h, a * .9); });
      cf(u, P2(.75, .5));
    };
  };

  /* ═════════════ فعّالیت ۱: اردوی بی‌مدیر ═════════════ */
  function qCard(sv, g, num, txt, col) {
    var c = G(g); rrect(c, -330, -70, 660, 140, 26, '#fff', col, 4).setAttribute('filter', shadow(sv));
    rrect(c, 150, -92, 170, 44, 22, col); T(c, 235, -70, 'فعّالیت ' + num, { size: 22, fill: '#fff' });
    var words = txt.split('\n'); words.forEach(function (w, i) { T(c, 0, -14 + i * 40 - (words.length - 1) * 8, w, { size: 25, fill: C.ink }); });
    return c;
  }
  A.act1Q = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 300, .7, 'pine'], [720, 300, .8]] });
    var q = qCard(sv, g, '۱', 'اگر این گروه مدیر و معاونانی نداشت،\nچه مشکلاتی پیش می‌آمد؟', C.or);
    var m = man(sv, 380, 250, { s: .62, suit: '#37474f', beard: true, glasses: true }), x = mark(g, false, 40), qq = ico(g, 'question', 0, 0, 1);
    var ks = [kidK(sv, 0, 160, 330, .5), kidK(sv, 3, 600, 330, .5, { flip: true })];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      pop(q, 380, 104, seg(u, .1, .6));
      m.set(u, {}); op(m.g, (1 - P2(.5, .6)) * seg(u, .3, .4) * .9 + P2(.5, .6) * .25);
      pop(x, 380, 300, P2(.55, .5));
      ks.forEach(function (k, i) { k.set(u, { look: Math.sin(u * 2 + i) * 15, arm: i ? 8 : -140 }); });
      tr(qq, 520 + bob(u, 0, 6), 250, .8 + .06 * Math.sin(u * 4)); op(qq, P2(.75, .4));
    };
  };
  function chaos(name, o) {
    A[name] = function (sv) {
      var g = G(sv), sc = scenery(sv, g, { river: o.river, riverY: 430 });
      var st = G(g); rrect(st, -150, -36, 300, 72, 16, 'rgba(255,255,255,.85)', C.red, 6); T(st, 0, 2, o.stamp, { size: 30, fill: C.red });
      var parts = o.build(sv, g);
      return function (u, sp) {
        var P2 = clock(u, sp); sc.set(u); parts(u, P2);
        var a = P2(.72, .4); tr(st, 380, 80, 1 + (1 - a) * .8, -8); op(st, a);
      };
    };
  }
  chaos('chaos1', { stamp: 'بی‌مقرّرات!', build: function (sv, g) {
    var pp = [0, 1, 2, 3].map(function (i) { return paper(g, 70, 90, 4); }), ks = [0, 1, 2, 3, 4].map(function (i) { return kidK(sv, i, 0, 0, .45); });
    return function (u, P2) {
      pp.forEach(function (p, i) { var a = P2(.1, .6), x = 380 + (i - 1.5) * 50 + a * (i - 1.5) * 90, y = 220 + a * (60 + i * 20) + Math.sin(u * 3 + i) * 6; tr(p, x, y, 1, a * (i % 2 ? 50 : -40) + Math.sin(u * 2 + i) * 8); op(p, seg(u, .1, .3)); });
      ks.forEach(function (k, i) { var x = 80 + i * 150 + Math.sin(u * (1 + i * .3) + i) * 50; k.set(u, { jump: .8, arm: -150 + Math.sin(u * 7 + i) * 40, arm2: 150 - Math.sin(u * 7 + i) * 40, look: Math.sin(u * 3 + i) * 20 }); k.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (330 - Math.abs(Math.sin(u * 5 + i)) * 16).toFixed(1) + ') scale(' + (i % 2 ? -.45 : .45) + ' .45)'); });
    };
  } });
  chaos('chaos2', { stamp: 'غذا نرسید!', build: function (sv, g) {
    var clk = ico(g, 'clock', 0, 0, 1), qm = ico(g, 'question', 0, 0, .6), plates = [0, 1, 2].map(function () { var p = G(g); S(p, 'ellipse', { cx: 0, cy: 0, rx: 46, ry: 14, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 }); return p; });
    var ks = [0, 1, 2].map(function (i) { return kidK(sv, i + 1, 0, 0, .5); }), moon = ico(g, 'moon', 0, 0, .7), sun = F.sun(g, 0, 0, 22, {});
    return function (u, P2) {
      tr(clk, 380, 200, 1.1); clk.lastChild.setAttribute('transform', 'rotate(' + (u * 400 % 360).toFixed(0) + ')'); tr(qm, 440, 150, .6 + .05 * Math.sin(u * 5)); op(qm, P2(.1, .4));
      tr(moon, 200, 140, .7, Math.sin(u * 3) * 20); op(moon, .6 + .4 * Math.sin(u * 2)); sun.g.setAttribute('transform', 'translate(560 140)'); sun.set(u); op(sun.g, .6 - .4 * Math.sin(u * 2));
      plates.forEach(function (p, i) { tr(p, 180 + i * 200, 330 - 30); op(p, P2(.3, .4)); });
      ks.forEach(function (k, i) { k.set(u, { sad: true, arm: -40, arm2: 40 }); k.g.setAttribute('transform', 'translate(' + (180 + i * 200) + ' 260) scale(.5)'); op(k.g, P2(.35 + i * .08, .4)); });
    };
  } });
  chaos('chaos3', { stamp: 'خطر!', river: true, build: function (sv, g) {
    var k = kidK(sv, 2, 0, 0, .5), k2 = kidK(sv, 5, 0, 0, .45), warn = G(g); P(warn, 'M0 -44 L44 34 H-44 Z', '#ffca28', '#e65100', 4); T(warn, 0, 8, '!', { size: 44, fill: '#bf360c', ltr: true });
    var foot = [0, 1, 2, 3, 4].map(function () { return S(g, 'ellipse', { rx: 7, ry: 11, fill: 'rgba(93,64,55,.45)' }); });
    return function (u, P2) {
      var a = P2(.1, .8); k.set(u, { look: 15, arm: -60 }); k.g.setAttribute('transform', 'translate(' + lerp(380, 640, a).toFixed(1) + ' ' + lerp(260, 300, a).toFixed(1) + ') scale(.5)');
      foot.forEach(function (f, i) { var p = (i + 1) / 6; f.setAttribute('transform', 'translate(' + lerp(380, 640, p).toFixed(1) + ' ' + (lerp(340, 380, p) + (i % 2) * 10).toFixed(1) + ')'); op(f, a > p ? .8 : 0); });
      k2.set(u, { arm: -160 + Math.sin(u * 8) * 20, talk: true, sad: true }); k2.g.setAttribute('transform', 'translate(140 290) scale(.45)'); op(k2.g, P2(.4, .4));
      pop(warn, 560, 190, P2(.45, .5), 1 + .08 * Math.sin(u * 8));
    };
  } });
  chaos('chaos4', { stamp: 'بی‌نظم!', build: function (sv, g) {
    var k1 = kidK(sv, 0, 0, 0, .55), k2 = kidK(sv, 4, 0, 0, .55, { flip: true });
    var b1 = bubble(sv, g, 'تقصیر توست!', { size: 20, stroke: C.red, fill: C.redD }), b2 = bubble(sv, g, 'نه، تقصیر توست!', { size: 20, stroke: C.red, fill: C.redD, tail: 'r' });
    var empty = G(g); rrect(empty, -60, -26, 120, 52, 16, '#eceff1', '#90a4ae', 3); T(empty, 0, 2, 'کسی نیست!', { size: 20, fill: '#546e7a' }); var q = ico(g, 'question', 0, 0, .5);
    return function (u, P2) {
      var sh = Math.sin(u * 16) * 5;
      k1.set(u, { sad: true, arm2: -90 + Math.sin(u * 9) * 30, talk: true }); k2.set(u, { sad: true, arm2: -90 + Math.sin(u * 9 + 1) * 30, talk: true });
      k1.g.setAttribute('transform', 'translate(' + (260 + sh) + ' 260) scale(.55)'); k2.g.setAttribute('transform', 'translate(' + (500 - sh) + ' 260) scale(-.55 .55)');
      pop(b1, 220, 160, P2(.05, .4)); pop(b2, 540, 160, P2(.15, .4));
      pop(empty, 380, 380 - 10, P2(.4, .5)); tr(q, 380, 300 + bob(u, 0, 5), .5); op(q, P2(.45, .4));
    };
  } });

  /* ═════════════ نمودار اردو (صفحهٔ ۵۲) ═════════════ */
  var CAMP = { top: { t: 'مدیر مدرسه', col: ['#fde8e6', C.red, C.redD], w: 260 }, y0: 62, y1: 268, kh: 186, kw: 226,
    kids: [{ t: 'قوانین و مقرّرات', lines: ['مدیر', 'معاونان', 'دانش‌آموزان'], col: PW.m, size: 21 },
      { t: 'امور اجرایی', lines: ['آقای احمدی', 'نمایندهٔ', 'دانش‌آموزان'], col: PW.e, size: 21 },
      { t: 'اختلافات و ایمنی', lines: ['آقای علوی', 'آقای ناصری'], col: PW.q, size: 21 }] };
  function campChart(name, st) {
    A[name] = function (sv) {
      var g = G(sv), ch = orgChart(sv, g, CAMP), icons = [['law', PW.m[1]], ['food', PW.e[1]], ['scales', PW.q[1]]].map(function (q) { var b = G(g); circ(b, 0, 0, 30, '#fff', q[1], 4); ico(b, q[0], 0, 0, .5); return b; });
      var tag = st.tag ? pill(sv, g, st.tag, { size: 22, stroke: st.col || C.or, fill: st.col || C.orD }) : null, tent = G(g); P(tent, 'M-50 30 L0 -40 L50 30 Z', '#ff7043', '#bf360c', 3); P(tent, 'M0 -40 L-12 30 H12 Z', '#bf360c');
      return function (u, sp) {
        var P2 = clock(u, sp), o = { top: seg(u, .05, .5), wires: st.all ? P2(.2, .7) : 1, kids: [0, 1, 2].map(function (i) { return st.all ? P2(.35 + i * .15, .5) : 1; }), hi: st.hi, hiTop: st.hiTop ? P2(.1, .5) : 0 };
        ch.set(o, u);
        icons.forEach(function (b, i) { pop(b, ch.xs[i] + 86, 268 - 112, st.all ? P2(.45 + i * .15, .5) : (st.hi === i ? 1 : .001) * P2(.1, .5), st.hi === i ? 1 + .1 * Math.sin(u * 6) : 1); });
        if (tag) pop(tag.g, 380, 448 - 22, P2(.3, .5));
        tr(tent, 90, 70, .6); op(tent, seg(u, .1, .4));
      };
    };
  }
  campChart('cc0', { all: true });
  campChart('cc0b', { hiTop: true, tag: 'سرپرستی و هدایت گروه', col: C.red });
  campChart('cc1', { hi: 0, tag: 'نوشتن قوانین و مقرّرات', col: PW.m[1] });
  campChart('cc2', { hi: 1, tag: 'کارها را اجرا می‌کنند', col: PW.e[1] });
  campChart('cc3', { hi: 2, tag: 'رسیدگی به اختلافات و حفظ ایمنی', col: PW.q[1] });

  /* ═════════════ حکومت و وظایف آن (صفحهٔ ۵۲) ═════════════ */
  function skyline(sv, g) {
    var s = G(g);
    [[-150, 90, 120, '#90caf9'], [-70, 70, 170, '#a5d6a7'], [10, 80, 140, '#ffcc80'], [100, 70, 190, '#ce93d8'], [170, 60, 110, '#80deea']].forEach(function (b) { rrect(s, b[0], -b[2], b[1], b[2], 6, b[3], '#546e7a', 2.5); for (var j = 0; j < Math.floor(b[2] / 34); j++) rrect(s, b[0] + 12, -b[2] + 12 + j * 34, b[1] - 24, 16, 3, '#fffde7'); });
    return s;
  }
  A.govIntro = function (sv) {
    var g = G(sv);
    var left = G(g); rrect(left, -150, -150, 300, 300, 28, '#fff8e1', C.or, 4).setAttribute('filter', shadow(sv)); T(left, 0, -118, 'یک گروه (اردو)', { size: 24, fill: C.orD });
    P(left, 'M-60 70 L0 -40 L60 70 Z', '#ff7043', '#bf360c', 3); P(left, 'M0 -40 L-14 70 H14 Z', '#bf360c');
    var right = G(g); rrect(right, -150, -150, 300, 300, 28, '#e3f2fd', C.blue, 4).setAttribute('filter', shadow(sv)); T(right, 0, -118, 'یک کشور', { size: 24, fill: C.blueD });
    var sk = skyline(sv, right); tr(sk, 0, 110, .75); var fl = flag(sv, right, 70, { pole: 80 });
    var ar = arrow(g, 440, 230, 330, 230, C.ink, { sw: 6 });
    var tags = [pill(sv, g, 'مدیر و معاونان', { size: 22, stroke: C.or, fill: C.orD }), pill(sv, g, 'حکومت', { size: 30, stroke: C.blue, fill: C.blueD })];
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(left, 570, 230, seg(u, .1, .6)); pop(right, 190, 230, P2(.45, .6)); ar.set(P2(.4, .5));
      tr(fl.g, 60, -50, 1); fl.set(u);
      pop(tags[0].g, 570, 420, P2(.2, .5)); pop(tags[1].g, 190, 420, P2(.75, .5), 1 + .05 * Math.sin(u * 4) * P2(.75, .5));
    };
  };
  A.govPeople = function (sv) {
    var g = G(sv), roof = G(g);
    P(roof, 'M-300 0 L0 -70 L300 0 Z', '#1e88e5', '#0d47a1', 4); T(roof, 0, -24, 'حکومت', { size: 30, fill: '#fff' });
    var ms = [0, 1, 2, 3].map(function (i) { return man(sv, 0, 0, { s: .48, suit: ['#37474f', '#5d4037', '#1565c0', '#00695c'][i], beard: i % 2 === 0, ph: i }); });
    var ppl = [];
    for (var i = 0; i < 9; i++) ppl.push(i % 3 === 1 ? man(sv, 0, 0, { s: .32, suit: ['#8d6e63', '#7e57c2', '#26a69a'][i % 3], chador: i === 4, ph: i }) : kidK(sv, i, 0, 0, .3));
    var arrs = [0, 1, 2].map(function (i) { return arrow(g, 260 + i * 120, 290, 260 + i * 120, 330, C.blue, { sw: 5 }); });
    var lb = pill(sv, g, 'ادارهٔ امور مردم', { size: 24, stroke: C.blue, fill: C.blueD }), lb2 = pill(sv, g, 'مردم', { size: 24, stroke: C.or, fill: C.orD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(roof, 380, 112, seg(u, .1, .5));
      ms.forEach(function (m, i) { m.set(u, { talk: i === Math.floor(u) % 4 }); m.g.setAttribute('transform', 'translate(' + (220 + i * 106) + ' ' + (150 + bob(u, i, 1)).toFixed(1) + ') scale(.48)'); op(m.g, seg(u, .3 + i * .1, .4)); });
      arrs.forEach(function (a, i) { a.set(P2(.5 + i * .06, .4)); });
      ppl.forEach(function (p, i) { p.set(u, { arm: -150 + Math.sin(u * 4 + i) * 20 }); p.g.setAttribute('transform', 'translate(' + (80 + i * 75) + ' ' + (378 - (i % 2) * 6) + ') scale(' + (i % 3 === 1 ? .32 : .3) + ')'); op(p.g, P2(.55 + i * .03, .4)); });
      pop(lb.g, 600, 310, P2(.65, .5)); pop(lb2.g, 100, 300, P2(.6, .5));
    };
  };
  var DUTY = [['law', ['وضع قوانین', 'و مقرّرات'], C.blue], ['school', ['رفاه، آسایش', 'و پیشرفت'], C.green], ['scales', ['رسیدگی به', 'شکایت‌ها'], C.pur], ['police', ['حفظ امنیت'], '#283593'], ['defense', ['دفاع از کشور'], '#558b2f']];
  function dutyAnim(k) {
    return function (sv) {
      var g = G(sv), head = G(g); rrect(head, -250, -30, 500, 60, 24, '#fff3e0', C.or, 4).setAttribute('filter', shadow(sv)); T(head, 0, 2, 'وظایف حکومت', { size: 30, fill: C.orD });
      var cards = DUTY.map(function (d, i) { var c = G(g); rrect(c, -68, -86, 136, 172, 20, '#fff', d[2], 4).setAttribute('filter', shadow(sv)); circ(c, 0, -28, 44, '#f5f5f5', d[2], 3); ico(c, d[0], 0, -28, .72); badge(c, -50, -68, FA(i + 1), { r: 16, size: 17, fill: d[2], color: '#fff' }); var lines = d[1]; lines.forEach(function (s, j) { T(c, 0, 38 + j * 24 - (lines.length - 1) * 10, s, { size: 17, fill: d[2] }); }); return c; });
      var xs = [670, 525, 380, 235, 90];
      var big = k > 0 ? G(g) : null, extra = null;
      if (k === 2) { extra = [['school', 'آموزش و پرورش'], ['hospital', 'بهداشت و درمان'], ['job', 'ایجاد شغل'], ['road', 'جادّه'], ['bridge', 'پل']].map(function (q) { var b = G(g); circ(b, 0, 0, 40, '#fff', C.green, 3); ico(b, q[0], 0, -4, .62); var p = pill(sv, b, q[1], { size: 16, stroke: C.green, fill: C.greenD, shadow: false }); tr(p.g, 0, 56); return b; }); }
      var sc = k === 3 ? scales(g) : null, sh = k === 4 ? shield(g, '#283593', 'check') : null, fl = k === 5 ? flag(sv, g, 120, { pole: 170 }) : null, scr = k === 1 ? scroll(g, 180, 160, 'قانون') : null;
      var pen = k === 1 ? G(g) : null; if (pen) { rrect(pen, -5, -40, 10, 54, 4, '#1565c0'); P(pen, 'M-5 14 L0 26 L5 14 Z', '#263238'); }
      var sol = k === 5 ? [0, 1, 2].map(function (i) { return man(sv, 0, 0, { s: .4, suit: '#558b2f', cap: '#33691e', tie: false, ph: i }); }) : null;
      var ppl = k === 3 ? [kidK(sv, 0, 0, 0, .4), kidK(sv, 2, 0, 0, .4, { flip: true })] : null;
      var police = k === 4 ? man(sv, 0, 0, { s: .55, suit: '#1a237e', cap: '#1a237e', tie: false }) : null;
      return function (u, sp) {
        var P2 = clock(u, sp);
        pop(head, 380, 40, seg(u, .05, .4));
        cards.forEach(function (c, i) {
          var a = k === 0 ? P2(.4 + i * .1, .5) : 1, small = k > 0, on = i === k - 1;
          if (!small) pop(c, xs[i], 220, a);
          else { tr(c, 680 - i * 150, 150, on ? .62 + .03 * Math.sin(u * 5) : .55); op(c, on ? 1 : .45); }
        });
        if (k === 1) { pop(scr, 380, 330, seg(u, .2, .5)); var p = P2(.2, 1); tr(pen, 330 + (p * 5 % 1) * 100, 300 + Math.floor(p * 4) % 4 * 18 + Math.sin(u * 20) * 2, 1, 25); op(pen, p < 1 ? 1 : 0); }
        if (k === 2) extra.forEach(function (b, i) { pop(b, 650 - i * 135, 330 + bob(u, i, 4), P2(.3 + i * .12, .5)); });
        if (k === 3) { tr(sc.g, 380, 340, .9); sc.set(Math.sin(u * 2.2) * 16 * (1 - P2(.6, .6))); op(sc.g, seg(u, .2, .4)); ppl[0].set(u, { sad: P2(.6, .6) < .5, look: 10 }); ppl[1].set(u, { sad: P2(.6, .6) < .5, look: -10 }); ppl[0].g.setAttribute('transform', 'translate(200 320) scale(.4)'); ppl[1].g.setAttribute('transform', 'translate(560 320) scale(-.4 .4)'); }
        if (k === 4) { pop(sh, 300, 330, seg(u, .2, .5), 1.2); police.set(u, { arm: -150 * P2(.3, .4), talk: true }); police.g.setAttribute('transform', 'translate(470 260) scale(.55)'); op(police.g, P2(.2, .4)); }
        if (k === 5) { tr(fl.g, 220, 300, 1); fl.set(u); sol.forEach(function (s, i) { s.set(u, { arm2: -170 + 10 * Math.sin(u * 2) }); s.g.setAttribute('transform', 'translate(' + (420 + i * 90) + ' ' + (270 + bob(u, i, 1)) + ') scale(.4)'); op(s.g, P2(.2 + i * .1, .4)); }); }
      };
    };
  }
  for (var dk = 0; dk <= 5; dk++) A['duty' + dk] = dutyAnim(dk);

  /* ═════════════ فعّالیت ۲: شباهت‌ها ═════════════ */
  var SIM = [['قوانین و مقرّرات اردو', 'وضع قوانین و مقرّرات', PW.m], ['امور اجرایی (غذا)', 'رفاه و آسایش مردم', PW.e], ['اختلافات و ایمنی', 'شکایت‌ها و امنیت', PW.q]];
  function simAnim(k) {
    return function (sv) {
      var g = G(sv), hL = pill(sv, g, 'در اردو', { size: 24, stroke: C.or, fill: C.orD }), hR = pill(sv, g, 'در کشور (حکومت)', { size: 24, stroke: C.blue, fill: C.blueD });
      var rows = SIM.map(function (s, i) {
        var l = G(g); rrect(l, -140, -36, 280, 72, 20, s[2][0], s[2][1], 3.5).setAttribute('filter', shadow(sv)); T(l, 0, 2, s[0], { size: 21, fill: s[2][2] });
        var r = G(g); rrect(r, -140, -36, 280, 72, 20, '#fff', s[2][1], 3.5).setAttribute('filter', shadow(sv)); T(r, 0, 2, s[1], { size: 21, fill: s[2][2] });
        var eq = G(g); circ(eq, 0, 0, 22, s[2][1]); T(eq, 0, 1, '=', { size: 30, fill: '#fff', ltr: true });
        var ln = arrow(g, 418, 0, 340, 0, s[2][1], { sw: 4 });
        return { l: l, r: r, eq: eq, ln: ln };
      });
      var q = k === 0 ? qCard(sv, g, '۲', 'میان وظایف اصلی حکومت‌ها و نمودار اردو\nچه شباهت‌هایی هست؟', C.green) : null;
      var trio = k === 4 ? [['قانون', 'law', PW.m], ['اجرا', 'gear', PW.e], ['رسیدگی', 'scales', PW.q]].map(function (t) { var b = G(g); rrect(b, -100, -60, 200, 120, 24, t[2][0], t[2][1], 4).setAttribute('filter', shadow(sv)); if (t[1] === 'gear') { b._gear = gear(b, 22, PW.e[1]); tr(b._gear, 0, -14); } else ico(b, t[1], 0, -14, .55); T(b, 0, 36, t[0], { size: 26, fill: t[2][2] }); return b; }) : null;
      return function (u, sp) {
        var P2 = clock(u, sp);
        pop(hL.g, 570, 46, seg(u, .05, .4)); pop(hR.g, 190, 46, seg(u, .1, .4));
        rows.forEach(function (r, i) {
          var y = 130 + i * 100, show = k === 0 ? 0 : 1, on = k >= 1 && k <= 3 ? i <= k - 1 : k === 4;
          var aL = k === 0 ? 0 : 1, cur = k - 1 === i;
          pop(r.l, 570, y, k === 0 ? 0 : (k === 4 ? 1 : (i < k ? 1 : 0)));
          var a = cur ? P2(.35, .5) : (i < k - 1 || k === 4 ? 1 : 0);
          pop(r.r, 190, y, a, cur ? 1 + .04 * Math.sin(u * 5) : 1); r.ln.set(cur ? P2(.2, .5) : a); r.ln.g.setAttribute('transform', 'translate(0 ' + y + ')');
          pop(r.eq, 380, y, cur ? P2(.55, .4) : a);
        });
        if (q) { pop(q, 380, 250, seg(u, .1, .6)); }
        if (trio) { rows.forEach(function (r) { op(r.l, .25); op(r.r, .25); op(r.eq, .25); op(r.ln.g, .25); }); trio.forEach(function (b, i) { pop(b, 620 - i * 240, 300 + 80, P2(.3 + i * .2, .5)); if (b._gear) b._gear.setAttribute('transform', 'translate(0 -14) rotate(' + (u * 60 % 360).toFixed(0) + ')'); }); }
      };
    };
  }
  A.act2Q = simAnim(0); A.sim1 = simAnim(1); A.sim2 = simAnim(2); A.sim3 = simAnim(3); A.simAll = simAnim(4);

  /* ═════════════ حکومت در کشور ما (صفحهٔ ۵۳) ═════════════ */
  A.flagIR = function (sv) {
    var g = G(sv), fl = flag(sv, g, 300, { pole: 330 }), bs = burst(g, 14);
    var t = pill(sv, g, 'جمهوری اسلامی ایران', { size: 32, stroke: C.green, fill: C.greenD });
    var ks = [kidK(sv, 0, 110, 330, .55), kidK(sv, 1, 650, 330, .55, { flip: true })];
    var mini = [0, 1, 2, 3, 4, 5].map(function () { var f = flag(sv, g, 44, { pole: 60 }); return f; });
    return function (u, sp) {
      var P2 = clock(u, sp);
      tr(fl.g, 400, 170, back(seg(u, .1, .7))); op(fl.g, seg(u, .1, .3)); fl.set(u);
      pop(t.g, 380, 400, P2(.45, .5)); bs.set(380, 170, P2(.5, 1));
      ks.forEach(function (k, i) { k.set(u, { arm: i ? 8 : -150 + Math.sin(u * 5) * 15, arm2: i ? 150 - Math.sin(u * 5) * 15 : -8, jump: .3 }); op(k.g, P2(.3, .4)); });
      mini.forEach(function (m, i) { tr(m.g, i < 3 ? 40 + i * 30 : 640 + (i - 3) * 30, 120 + (i % 3) * 50, .8); m.set(u + i); op(m.g, P2(.6 + i * .04, .4) * .8); });
    };
  };
  /* خط زمان */
  function timeline(sv, g, marks, o) {
    o = o || {}; var tl = G(g), x0 = 700, x1 = 60, y = o.y || 250;
    rrect(tl, x1 - 10, y - 8, x0 - x1 + 20, 16, 8, '#cfd8dc');
    var fill = rrect(tl, x1, y - 8, 10, 16, 8, C.gold);
    var ms = marks.map(function (m) {
      var b = G(tl); circ(b, 0, 0, 16, '#fff', m.col || C.red, 5);
      var lb = G(b); rrect(lb, -100, -m.h - 30, 200, m.h, 18, '#fff', m.col || C.red, 3).setAttribute('filter', shadow(sv));
      m.lines.forEach(function (s, i) { T(lb, 0, -m.h - 30 + 26 + i * 30, s, { size: i ? 19 : 24, fill: i ? C.ink : (m.col || C.red) }); });
      var yr = T(b, 0, 40, m.year, { size: 24, fill: '#455a64' }); b._x = lerp(x0, x1, m.p);
      tr(b, b._x, y); return b;
    });
    return { g: tl, set: function (p, u) { var w = (x0 - x1) * cl(p); fill.setAttribute('x', (x0 - w).toFixed(1)); fill.setAttribute('width', Math.max(0, w).toFixed(1)); ms.forEach(function (b, i) { var a = cl((p - marks[i].p) * 6 + .4); pop(b, b._x, y, a); }); } };
  }
  A.tl1357 = function (sv) {
    var g = G(sv), tl = timeline(sv, g, [{ p: .15, year: 'پیش از ۱۳۵۷', lines: ['حکومت سلطنتی', 'پهلوی'], h: 90, col: '#6d4c41' }, { p: .62, year: '۲۲ بهمن ۱۳۵۷', lines: ['پیروزی انقلاب', 'به رهبری امام خمینی'], h: 90, col: C.green }], { y: 300 });
    var bs = burst(g, 14), fl = flag(sv, g, 90, { pole: 110 });
    return function (u, sp) {
      var P2 = clock(u, sp); tl.set(seg(u, .1, Math.max(1, sp * .7)) * .75, u);
      bs.set(lerp(700, 60, .62), 300, P2(.55, 1)); tr(fl.g, 160, 90, 1); fl.set(u); op(fl.g, P2(.6, .4));
    };
  };
  A.pahlavi = function (sv) {
    var g = G(sv), cr = crown(g), card = tcard(sv, g, 420, 130, 'حکومت سلطنتی پهلوی', ['ستمگر بود', 'مردم آن را انتخاب نکرده بودند'], ['#efebe9', '#6d4c41', '#3e2723'], { size: 23 });
    var x = mark(g, false, 34), crack = P(g, 'M-10 -30 L6 -6 L-6 6 L10 30', 'none', '#3e2723', 4);
    return function (u, sp) {
      var P2 = clock(u, sp), f = P2(.55, .7);
      tr(cr, 380 + f * 30, 120 + f * f * 220, 1.4, f * 80); op(cr, seg(u, .1, .4) * (1 - P2(.9, .3)));
      tr(crack, 380 + f * 30, 120 + f * f * 220, 1.4, f * 80); op(crack, P2(.4, .2) * (1 - P2(.9, .3)));
      pop(card.g, 380, 330, P2(.15, .5)); pop(x, 600, 300, P2(.6, .4));
    };
  };
  A.vote98 = function (sv) {
    var g = G(sv), bx = ballot(g), papers = [0, 1, 2, 3, 4, 5].map(function () { var p = G(g); rrect(p, -22, -14, 44, 28, 4, '#fff', '#90a4ae', 2); T(p, 0, 1, 'آری', { size: 13, fill: C.green }); return p; });
    var bar = G(g); rrect(bar, -300, -26, 600, 52, 26, '#eceff1', '#90a4ae', 3); var fillR = rrect(bar, 300, -22, 10, 44, 22, C.green), fillN = rrect(bar, -296, -22, 4, 44, 22, C.red);
    var pct = T(g, 0, 0, '', { size: 46, fill: C.greenD }), lbA = T(g, 0, 0, 'آری', { size: 26, fill: C.greenD }), lbN = T(g, 0, 0, 'نه', { size: 20, fill: C.redD });
    var ppl = [0, 1, 2, 3, 4, 5].map(function (i) { return i % 2 ? man(sv, 0, 0, { s: .38, suit: ['#5d4037', '#37474f', '#1565c0'][i % 3], chador: i === 3, ph: i }) : kidK(sv, i, 0, 0, .3); });
    return function (u, sp) {
      var P2 = clock(u, sp);
      tr(bx, 380, 160); op(bx, seg(u, .1, .4));
      papers.forEach(function (p, i) { var ph = ((u * .9 + i / 6) % 1); tr(p, 380 + Math.sin(i * 2) * 40 * (1 - ph), 30 + ph * 66, 1, Math.sin(i) * 20 * (1 - ph)); op(p, (ph < .85 ? 1 : 0) * seg(u, .3, .3)); });
      var a = P2(.3, 1.6), v = 98 * eo(a), w = 592 * v / 100;
      tr(bar, 380, 300); op(bar, P2(.2, .4)); fillR.setAttribute('x', (296 - w).toFixed(1)); fillR.setAttribute('width', Math.max(0, w).toFixed(1)); fillN.setAttribute('width', (a > .9 ? 10 : 4));
      pct.textContent = 'بیش از ' + FA(Math.round(v)) + '٪'; pct.setAttribute('x', 380); pct.setAttribute('y', 370); op(pct, P2(.3, .4));
      lbA.setAttribute('x', 560); lbA.setAttribute('y', 254); op(lbA, P2(.35, .4)); lbN.setAttribute('x', 110); lbN.setAttribute('y', 254); op(lbN, P2(.5, .4));
      ppl.forEach(function (p, i) { p.set(u, { arm: -150, jump: P2(.8, .3) * .5 }); var x = i < 3 ? 90 + i * 60 : 560 + (i - 3) * 60; p.g.setAttribute('transform', 'translate(' + x + ' ' + (130 + (p.adult ? 0 : 30)) + ') scale(' + (p.adult ? .38 : .3) + ')'); op(p.g, P2(.1 + i * .05, .4)); });
    };
  };
  A.farvardin12 = function (sv) {
    var g = G(sv), cal = calendar(g, 'فروردین', '۱۲', '۱۳۵۸', C.green), bs = burst(g, 14), cf = confetti(G(g), 26);
    var tag = pill(sv, g, 'روز جمهوری اسلامی', { size: 28, stroke: C.green, fill: C.greenD });
    var fl1 = flag(sv, g, 80, { pole: 100 }), fl2 = flag(sv, g, 80, { pole: 100 });
    return function (u, sp) {
      var P2 = clock(u, sp), a = seg(u, .1, .6);
      tr(cal, 380, 200, back(a) * 1.3, Math.sin(u * 2) * 3); op(cal, a);
      var n = Math.min(12, 1 + Math.floor(P2(.2, .9) * 11.99)); cal._big.textContent = FA(n);
      bs.set(380, 200, P2(.65, 1)); pop(tag.g, 380, 400, P2(.7, .5)); cf(u, P2(.7, .4));
      tr(fl1.g, 140, 160, 1); fl1.set(u); tr(fl2.g, 650, 160, 1); fl2.set(u + 1); op(fl1.g, P2(.6, .4)); op(fl2.g, P2(.6, .4));
    };
  };
  A.defIR = function (sv) {
    var g = G(sv);
    var c1 = tcard(sv, g, 300, 190, 'جمهوری', ['مردم در ادارهٔ کشور', 'و انتخاب افراد شایسته', 'نقش دارند'], PW.ppl, { size: 21 });
    var c2 = tcard(sv, g, 300, 190, 'اسلامی', ['قوانین اسلامی', 'اجرا می‌شود'], PW.e, { size: 23 });
    var plus = G(g); circ(plus, 0, 0, 26, C.gold); T(plus, 0, 2, '+', { size: 40, fill: '#fff', ltr: true });
    var res = pill(sv, g, 'جمهوری اسلامی', { size: 32, stroke: C.green, fill: C.greenD }), bs = burst(g, 12);
    var ic1 = ico(g, 'people', 0, 0, 1), ic2 = ico(g, 'mosque', 0, 0, .9);
    return function (u, sp) {
      var P2 = clock(u, sp), m = P2(.8, .5);
      pop(c2.g, 570 - m * 40, 190, P2(.1, .5)); pop(c1.g, 190 + m * 40, 190, P2(.35, .5)); pop(plus, 380, 190, P2(.55, .4));
      pop(ic2, 570 - m * 40, 330, P2(.15, .5)); pop(ic1, 190 + m * 40, 330, P2(.4, .5));
      pop(res.g, 380, 420, m); bs.set(380, 420, P2(.85, 1));
    };
  };

  /* ═════════════ قانون اساسی (صفحهٔ ۵۳) ═════════════ */
  A.lawTop = function (sv) {
    var g = G(sv), steps = [['قانون اساسی', C.green, 300], ['قانون‌های مجلس', C.blue, 420], ['مقرّرات و آیین‌نامه‌ها', C.pur, 540]];
    var bl = steps.map(function (s, i) { var b = G(g); rrect(b, -s[2] / 2, -40, s[2], 80, 18, i ? '#fff' : '#e8f5e9', s[1], 4).setAttribute('filter', shadow(sv)); T(b, 0, 2, s[0], { size: i ? 24 : 30, fill: s[1] }); return b; });
    var bk = lawBook(g), cr = F.star(g, 0, 0, 22, '#ffca28'), tag = pill(sv, g, 'مهم‌ترین قانون هر کشور', { size: 24, stroke: C.gold, fill: C.goldD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      bl.forEach(function (b, i) { rise(b, 380, 160 + i * 96, P2(.1 + (2 - i) * .15, .5)); });
      tr(bk, 120, 170 + bob(u, 0, 4), .8); op(bk, P2(.55, .4)); F.twinkle(cr, 380, 100, u, 0, 1.2); op(cr, P2(.6, .4));
      pop(tag.g, 380, 440 - 6, P2(.7, .5));
    };
  };
  A.lawBook = function (sv) {
    var g = G(sv), bk = G(g);
    var lp = G(bk), rp = G(bk);
    P(lp, 'M0 -120 Q-100 -140 -230 -118 V120 Q-100 100 0 120 Z', '#fffdf5', '#8d6e63', 3); P(rp, 'M0 -120 Q100 -140 230 -118 V120 Q100 100 0 120 Z', '#fffdf5', '#8d6e63', 3);
    T(rp, 115, -86, 'روش ادارهٔ کشور', { size: 22, fill: C.greenD });
    var mini = G(rp); rrect(mini, -40, -16, 80, 32, 10, PW.lead[0], PW.lead[1], 2.5); T(mini, 0, 1, 'رهبری', { size: 15, fill: PW.lead[2] });
    [[-70, PW.m, 'مقنّنه'], [0, PW.e, 'مجریه'], [70, PW.q, 'قضائیه']].forEach(function (q) { rrect(mini, q[0] - 32, 44, 64, 30, 9, q[1][0], q[1][1], 2.5); T(mini, q[0], 59, q[2], { size: 13, fill: q[1][2] }); P(mini, 'M0 16 V30 M' + q[0] + ' 30 V44', 'none', '#78909c', 2); });
    P(mini, 'M-70 30 H70', 'none', '#78909c', 2); rrect(mini, -100, 92, 200, 26, 10, PW.ppl[0], PW.ppl[1], 2.5); T(mini, 0, 105, 'مردم', { size: 14, fill: PW.ppl[2] });
    tr(mini, 115, -20);
    for (var i = 0; i < 7; i++) P(lp, 'M-30 ' + (-80 + i * 26) + ' H-200', 'none', '#d7ccc8', 4);
    T(lp, -115, -100, 'قانون اساسی', { size: 22, fill: C.orD });
    var cover = lawBook(g);
    return function (u, sp) {
      var P2 = clock(u, sp), o = P2(.1, .8);
      tr(cover, 380 - o * 0, 230, 1.3 * (1 - o) + .001); op(cover, 1 - o);
      tr(bk, 380, 240, .4 + .6 * eo(o)); op(bk, o); op(mini, P2(.5, .5));
    };
  };
  var GOV = { top: { t: 'رهبری', col: PW.lead, w: 240, size: 30 }, y0: 56, y1: 232, kh: 150, kw: 224,
    kids: [{ t: 'قوّهٔ مقنّنه', lines: ['مجلس شورای اسلامی', 'شورای نگهبان'], col: PW.m, size: 19 },
      { t: 'قوّهٔ مجریه', lines: ['رئیس‌جمهور', 'وزیران'], col: PW.e, size: 20 },
      { t: 'قوّهٔ قضائیه', lines: ['رئیس قوّهٔ قضائیه', 'دادسراها و دادگاه‌ها'], col: PW.q, size: 18 }],
    base: { t: 'مردم', col: PW.ppl, y: 372 } };
  function govChart(name, st) {
    A[name] = function (sv) {
      var g = G(sv), ch = orgChart(sv, g, GOV), icons = [['law', PW.m[1]], ['gear', PW.e[1]], ['scales', PW.q[1]]].map(function (q) { var b = G(g); circ(b, 0, 0, 28, '#fff', q[1], 4); if (q[0] === 'gear') { b._g = gear(b, 13, PW.e[1]); } else ico(b, q[0], 0, 0, .46); return b; });
      var ppl = [];
      for (var i = 0; i < 8; i++) ppl.push(kidK(sv, i, 0, 0, .22));
      var sun = F.star(g, 0, 0, 16, '#ffca28');
      return function (u, sp) {
        var P2 = clock(u, sp), all = st.all;
        var o = { top: all ? P2(.15, .5) : 1, wires: all ? P2(.3, .6) : 1, kids: [0, 1, 2].map(function (i) { return all ? P2(.45 + i * .1, .5) : (st.upto != null ? (i < st.upto ? 1 : i === st.upto ? P2(.1, .5) : 0) : 1); }), hi: st.hi, hiTop: st.hiTop ? P2(.1, .5) : 0, base: all ? P2(.8, .5) : (st.base ? P2(.1, .6) : (st.noBase ? 0 : 1)) };
        if (st.top0) o.top = P2(.1, .6);
        if (st.noKids) { o.kids = [0, 0, 0]; o.wires = 0; }
        ch.set(o, u);
        icons.forEach(function (b, i) { var a = o.kids[i]; pop(b, ch.xs[i] + 88, 232 - 78, a, st.hi === i ? 1 + .12 * Math.sin(u * 6) : 1); if (b._g) b._g.setAttribute('transform', 'rotate(' + (u * 60 % 360).toFixed(0) + ')'); });
        ppl.forEach(function (p, i) { p.set(u, { arm: -160 + Math.sin(u * 4 + i) * 20, jump: st.base ? .5 : 0 }); p.g.setAttribute('transform', 'translate(' + (i < 4 ? 70 + i * 26 : 610 + (i - 4) * 26) + ' ' + (440 - Math.abs(Math.sin(u * 5 + i)) * (st.base ? 6 : 0)).toFixed(1) + ') scale(.22)'); op(p.g, o.base); });
        F.twinkle(sun, 380 + 140, 40, u, 0, 1); op(sun, st.hiTop ? 1 : 0);
      };
    };
  }
  govChart('gc0', { all: true });
  govChart('gc1', { top0: true, hiTop: true, noKids: true, noBase: true });
  govChart('gc2', { upto: 0, hi: 0, noBase: true });
  govChart('gc3', { upto: 1, hi: 1, noBase: true });
  govChart('gc4', { upto: 2, hi: 2, noBase: true });
  govChart('gc5', { base: true });

  /* ═════════════ قوای سه‌گانه و رهبر (صفحهٔ ۵۴) ═════════════ */
  function temple(sv, g, o) {
    o = o || {}; var t = G(g);
    var base = G(t); rrect(base, -320, 0, 640, 46, 10, PW.ppl[0], PW.ppl[1], 4); T(base, 0, 24, 'مردم', { size: 24, fill: PW.ppl[2] });
    var cols = [[200, PW.m, 'مقنّنه'], [0, PW.e, 'مجریه'], [-200, PW.q, 'قضائیه']].map(function (c) {
      var p = G(t); rrect(p, -56, -200, 112, 200, 10, c[1][0], c[1][1], 4); for (var k = -30; k <= 30; k += 30) P(p, 'M' + k + ' -186 V-14', 'none', c[1][1], 2.5);
      rrect(p, -70, -214, 140, 22, 6, c[1][1]); rrect(p, -70, -12, 140, 16, 6, c[1][1]);
      var lb = G(p); rrect(lb, -54, -126, 108, 40, 14, '#fff', c[1][1], 3); T(lb, 0, -106, c[2], { size: 21, fill: c[1][2] });
      p._x = c[0]; p.setAttribute('transform', 'translate(' + c[0] + ' 0)'); return p;
    });
    var roof = G(t); P(roof, 'M-330 -216 L0 -300 L330 -216 Z', PW.lead[0], PW.lead[1], 4); T(roof, 0, -246, o.roof || 'حکومت', { size: 28, fill: PW.lead[2] });
    return { g: t, base: base, cols: cols, roof: roof };
  }
  A.pillars = function (sv) {
    var g = G(sv), tp = temple(sv, g, { roof: 'حکومت' });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(tp.g, 380, 410, .92);
      rise(tp.base, 0, 0, seg(u, .1, .5));
      tp.cols.forEach(function (c, i) { var a = P2(.2 + i * .15, .6); c.setAttribute('transform', 'translate(' + c._x + ' 0) scale(1 ' + Math.max(.001, eo(a)).toFixed(3) + ')'); op(c, a > 0 ? 1 : 0); });
      var r = P2(.7, .5); tr(tp.roof, 0, -(1 - eo(r)) * 80); op(tp.roof, r);
    };
  };
  A.oversee = function (sv) {
    var g = G(sv), beams = G(g), tp = temple(sv, g, { roof: 'رهبری' }), eye = ico(g, 'compass', 0, 0, 1);
    var bm = [200, 0, -200].map(function (x) { return P(beams, 'M0 0 L' + (x - 50) + ' 200 L' + (x + 50) + ' 200 Z', 'rgba(255,213,79,.35)'); });
    var t1 = pill(sv, g, 'نظارت', { size: 24, stroke: C.gold, fill: C.goldD }), t2 = pill(sv, g, 'هدایت', { size: 24, stroke: C.gold, fill: C.goldD });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(tp.g, 380, 420, .9); tr(beams, 380, 420 - 270 * .9, .9);
      bm.forEach(function (b, i) { op(b, P2(.3 + i * .1, .5) * (.6 + .4 * Math.sin(u * 3 + i))); });
      tr(eye, 380, 420 - 300 * .9 - 34, .7, u * 30 % 360); op(eye, P2(.2, .4));
      pop(t1.g, 120, 70, P2(.35, .5)); pop(t2.g, 640, 70, P2(.75, .5));
    };
  };
  A.faqih = function (sv) {
    var g = G(sv), card = tcard(sv, g, 480, 110, 'رهبر جامعهٔ اسلامی', ['فقیهی آگاه به مسائل زمان'], PW.lead, { size: 25 });
    var books = G(g); [['#8d6e63', 0], ['#2e7d32', -22], ['#1565c0', -44], ['#ad1457', -66]].forEach(function (b, i) { rrect(books, -70 + i * 4, b[1] - 10, 140 - i * 8, 22, 4, b[0]); });
    var glb = ico(g, 'globe', 0, 0, 1.1);
    var l1 = pill(sv, g, 'فقیه: دانا به احکام اسلام', { size: 21, stroke: C.brown, fill: '#4e342e' }), l2 = pill(sv, g, 'آگاه از مسائل زمان', { size: 21, stroke: C.blue, fill: C.blueD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(card.g, 380, 80, seg(u, .1, .5));
      rise(books, 560, 300, P2(.25, .5)); pop(l1.g, 560, 380, P2(.3, .5));
      tr(glb, 200, 270, back(P2(.6, .5)), u * 20 % 360); op(glb, P2(.6, .3)); pop(l2.g, 200, 380, P2(.65, .5));
    };
  };
  function traits(list) {
    return function (sv) {
      var g = G(sv), items = list.map(function (t) { var b = G(g); circ(b, 0, 0, 74, '#fff', t[2], 6).setAttribute('filter', shadow(sv)); ico(b, t[0], 0, -10, .9); T(b, 0, 110, t[1], { size: 26, fill: t[2] }); return b; });
      var head = pill(sv, g, 'ویژگی‌های رهبر', { size: 26, stroke: C.gold, fill: C.goldD });
      var n = list.length, xs = list.map(function (_, i) { return 380 + ((n - 1) / 2 - i) * (n > 2 ? 230 : 280); });
      return function (u, sp) {
        var P2 = clock(u, sp); pop(head.g, 380, 46, seg(u, .05, .4));
        items.forEach(function (b, i) { pop(b, xs[i], 220 + bob(u, i, 4), P2(.2 + i * (.7 / n), .5)); });
      };
    };
  }
  A.traits1 = traits([['book', 'عالِم', C.blue], ['scales', 'عادل', C.pur], ['lion', 'شجاع', C.or]]);
  A.traits2 = traits([['mosque', 'پیرو دستورهای اسلام', C.teal], ['eye', 'آگاه از اوضاع جامعه', C.green]]);
  /* لوح رهبران */
  function plaque(sv, g, num, name, sub, years, col) {
    var p = G(g); col = col || PW.lead;
    rrect(p, -110, -110, 220, 220, 22, '#fffaf0', col[1], 5).setAttribute('filter', shadow(sv)); rrect(p, -100, -100, 200, 200, 16, 'none', col[1], 1.5).setAttribute('stroke-dasharray', '6 5');
    badge(p, 0, -70, num, { r: 26, size: 26, fill: col[1], color: '#fff' });
    name.forEach(function (s, i) { T(p, 0, -18 + i * 32, s, { size: name.length > 2 ? 19 : 22, fill: col[2] }); });
    if (sub) T(p, 0, 58, sub, { size: 16, fill: '#6d4c41', weight: 800 });
    T(p, 0, 86, years, { size: 18, fill: '#455a64' });
    return p;
  }
  A.leaders1 = function (sv) {
    var g = G(sv), pl = plaque(sv, g, '۱', ['اوّلین رهبر', 'حضرت امام خمینی'], 'قُدِّسَ سِرُّه', 'رهبر انقلاب', PW.lead);
    var tl = timeline(sv, g, [{ p: .5, year: '۱۳۵۷', lines: ['هدایت انقلاب', 'و پیروزی آن'], h: 90, col: C.green }], { y: 340 }), fl = flag(sv, g, 90, { pole: 110 });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(pl, 600, 140, seg(u, .1, .6), .9);
      tl.set(P2(.35, .9) * .55, u); op(tl.g, P2(.3, .4)); tr(fl.g, 640, 80, 1); fl.set(u); op(fl.g, P2(.5, .4));
    };
  };
  A.leaders3 = function (sv) {
    var g = G(sv);
    var p1 = plaque(sv, g, '۱', ['حضرت', 'امام خمینی'], 'قُدِّسَ سِرُّه', '۱۳۵۷ تا ۱۳۶۸'), p2 = plaque(sv, g, '۲', ['آیت‌الله', 'سیّد علی خامنه‌ای'], 'شهادت: اسفند ۱۴۰۴', '۱۳۶۸ تا ۱۴۰۴'), p3 = plaque(sv, g, '۳', ['آیت‌الله', 'سیّد مجتبی خامنه‌ای'], 'برگزیدهٔ مجلس خبرگان', 'از اسفند ۱۴۰۴', PW.e);
    var ar = [arrow(g, 495, 200, 465, 200, '#8d6e63', { sw: 5 }), arrow(g, 295, 200, 265, 200, '#8d6e63', { sw: 5 })];
    var tag = pill(sv, g, 'مجلس خبرگان رهبری، رهبر را برمی‌گزیند', { size: 21, stroke: C.green, fill: C.greenD });
    var upd = pill(sv, g, 'به‌روزرسانی', { size: 18, stroke: C.red, fill: C.redD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(p1, 615, 200, seg(u, .05, .4), .92); pop(p2, 380, 200, seg(u, .2, .4), .92); pop(p3, 145, 200, P2(.45, .6), .95 + .03 * Math.sin(u * 4) * P2(.45, .6));
      ar[0].set(seg(u, .3, .4)); ar[1].set(P2(.4, .4));
      pop(tag.g, 380, 400, P2(.35, .5)); pop(upd.g, 145, 62, P2(.5, .4));
    };
  };

  /* ═════════════ قوّهٔ مقنّنه (صفحهٔ ۵۵) ═════════════ */
  A.lawsCountry = function (sv) {
    var g = G(sv), sk = skyline(sv, g), fl = flag(sv, g, 70, { pole: 90 });
    var scr = [0, 1, 2].map(function (i) { return scroll(g, 110, 120, 'قانون'); });
    var t = pill(sv, g, 'برای ادارهٔ کشور، قانون لازم است', { size: 24, stroke: C.blue, fill: C.blueD });
    var gr = [gear(g, 30, C.green), gear(g, 22, C.teal)];
    return function (u, sp) {
      var P2 = clock(u, sp); tr(sk, 380, 420); op(sk, seg(u, .1, .5)); tr(fl.g, 470, 210, 1); fl.set(u); op(fl.g, seg(u, .2, .4));
      scr.forEach(function (s, i) { var a = P2(.25 + i * .15, .5); tr(s, 170 + i * 210, lerp(-60, 150, eo(a)) + bob(u, i, 4), .8, Math.sin(u * 2 + i) * 4); op(s, a); });
      pop(t.g, 380, 50, P2(.1, .5));
      tr(gr[0], 650, 330, 1, u * 60 % 360); tr(gr[1], 694, 290, 1, -u * 82 % 360); op(gr[0], P2(.6, .4)); op(gr[1], P2(.6, .4));
    };
  };
  A.lawEx = function (sv) {
    var g = G(sv);
    var c1 = tcard(sv, g, 320, 300, 'بودجهٔ آموزش و پرورش', ['هر سال چقدر', 'از درآمد کشور؟'], PW.m, { size: 21, ts: 21 }), c2 = tcard(sv, g, 320, 300, 'سربازی جوانان', ['زمان و مدّت آن', 'چقدر باشد؟'], PW.e, { size: 21, ts: 21 });
    var sch = ico(g, 'school', 0, 0, 1.1), coins = [0, 1, 2, 3, 4].map(function () { return ico(g, 'coin', 0, 0, .35); }), sol = ico(g, 'soldier', 0, 0, 1.1), cal = calendar(g, 'سربازی', '؟', 'ماه', C.green);
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(c1.g, 570, 230, seg(u, .1, .5)); pop(c2.g, 190, 230, P2(.55, .5));
      tr(sch, 570, 320, 1); op(sch, P2(.2, .4));
      coins.forEach(function (c, i) { var ph = (u * .6 + i / 5) % 1; tr(c, 490 + ph * 60, 230 + ph * 60, .35); op(c, P2(.25, .4) * (1 - ph)); });
      tr(sol, 250, 320, 1); op(sol, P2(.6, .4)); tr(cal, 130, 330, .5); op(cal, P2(.7, .4));
    };
  };
  A.powM = function (sv) {
    var g = G(sv), dm = domeHall(sv, g, PW.m), scr = scroll(g, 160, 150, 'قانون'), st = G(g); rrect(st, -80, -26, 160, 52, 10, 'rgba(255,255,255,.8)', C.green, 5); T(st, 0, 2, 'تصویب شد', { size: 24, fill: C.green });
    var t = tcard(sv, g, 300, 100, 'قوّهٔ مقنّنه', ['قانون‌گذاری'], PW.m, { size: 26 }), stamp = ico(g, 'stamp', 0, 0, 1);
    return function (u, sp) {
      var P2 = clock(u, sp); tr(dm, 560, 400, 1.15); op(dm, seg(u, .1, .5));
      pop(scr, 200, 280, P2(.2, .5)); pop(t.g, 200, 80, seg(u, .15, .5));
      var a = P2(.55, .4); tr(stamp, 230, 230 - (1 - a) * 80 + (a >= 1 ? 0 : 0), 1); op(stamp, a > 0 && a < 1 ? 1 : 0);
      var b = P2(.65, .4); tr(st, 210, 320, 1 + (1 - b) * .5, -10); op(st, b);
    };
  };
  A.vote4 = function (sv) {
    var g = G(sv), bx = ballot(g), ring = G(g), dots = [];
    for (var i = 0; i < 4; i++) { var d = G(ring); circ(d, 0, 0, 36, '#fff', C.blue, 4); T(d, 0, 1, FA(i + 1), { size: 30, fill: C.blueD }); dots.push(d); }
    var lb = pill(sv, g, 'هر ۴ سال یک‌بار، با رأی مردم', { size: 26, stroke: C.blue, fill: C.blueD }), arc = P(g, '', 'none', C.blue, 5);
    var hand = G(g); rrect(hand, -22, -14, 44, 28, 4, '#fff', '#90a4ae', 2); T(hand, 0, 1, 'رأی', { size: 14, fill: C.green });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(bx, 380, 250, 1.1); op(bx, seg(u, .1, .4));
      var k = P2(.15, 1.2) * 4;
      dots.forEach(function (d, i) { var a = i / 4 * Math.PI * 2 - Math.PI / 2, x = 380 + Math.cos(a) * 170, y = 230 + Math.sin(a) * 140; pop(d, x, y, cl(k - i), i < k - .5 ? 1 + .1 * cl(1 - (k - i - 1)) : 1); });
      var ph = (u * .7) % 1; tr(hand, 380, 120 + ph * 70); op(hand, ph < .8 ? seg(u, .3, .3) : 0);
      pop(lb.g, 380, 440 - 10, P2(.6, .5));
    };
  };

  /* ═════════════ قوّهٔ مجریه (صفحهٔ ۵۵) ═════════════ */
  A.powE = function (sv) {
    var g = G(sv), t = tcard(sv, g, 320, 100, 'قوّهٔ مجریه', ['اجرای قوانین'], PW.e, { size: 26 });
    var scr = scroll(g, 140, 130, 'قانون'), gr = [gear(g, 40, C.green), gear(g, 28, C.teal)], ar = arrow(g, 470, 300, 380, 300, C.green, { sw: 6 });
    var res = [['school', 'آموزش'], ['hospital', 'بهداشت'], ['road', 'جادّه'], ['factory', 'پیشرفت']].map(function (q) { var b = G(g); circ(b, 0, 0, 44, '#fff', C.green, 4); ico(b, q[0], 0, -2, .7); var p = pill(sv, b, q[1], { size: 16, stroke: C.green, fill: C.greenD, shadow: false }); tr(p.g, 0, 60); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(t.g, 380, 70, seg(u, .1, .5));
      pop(scr, 600, 300, P2(.15, .5)); tr(gr[0], 380 - 50, 300, 1, u * 70 % 360); tr(gr[1], 380 - 105, 262, 1, -u * 100 % 360); op(gr[0], P2(.3, .4)); op(gr[1], P2(.3, .4)); ar.set(P2(.25, .4));
      res.forEach(function (b, i) { pop(b, 160 - (i % 2) * 90 + 40, 230 + Math.floor(i / 2) * 140 - (i % 2 ? 0 : 0), P2(.5 + i * .1, .5)); });
    };
  };
  A.govWorks = function (sv) {
    var g = G(sv), list = [['school', 'آموزش و پرورش'], ['hospital', 'بهداشت و درمان'], ['ship', 'صادرات و واردات'], ['globe', 'روابط با کشورها'], ['police', 'امنیت مردم']];
    var head = pill(sv, g, 'کارهای دولت', { size: 28, stroke: C.green, fill: C.greenD });
    var items = list.map(function (q) { var b = G(g); rrect(b, -66, -76, 132, 152, 22, '#fff', C.green, 4).setAttribute('filter', shadow(sv)); ico(b, q[0], 0, -18, .78); var w = q[1].split(' و '); (q[1].length > 11 ? [q[1].slice(0, q[1].lastIndexOf(' ')), q[1].slice(q[1].lastIndexOf(' ') + 1)] : [q[1]]).forEach(function (s, j, arr) { T(b, 0, 46 + j * 22 - (arr.length - 1) * 8, s, { size: 16, fill: C.greenD }); }); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(head.g, 380, 50, seg(u, .05, .4));
      items.forEach(function (b, i) { pop(b, 670 - i * 145, 240 + bob(u, i, 5), P2(.1 + i * .17, .5)); });
    };
  };

  /* ═════════════ قوّهٔ قضائیه (صفحهٔ ۵۶) ═════════════ */
  A.powQ = function (sv) {
    var g = G(sv), t = tcard(sv, g, 320, 100, 'قوّهٔ قضائیه', ['نظارت بر اجرای درست قوانین'], PW.q, { size: 20 });
    var sc = scales(g), scr = scroll(g, 150, 150, 'قانون'), mg = magnifier(g, 36), ok = mark(g, true, 24);
    return function (u, sp) {
      var P2 = clock(u, sp); pop(t.g, 380, 70, seg(u, .1, .5));
      tr(sc.g, 200, 300, 1.1); sc.set(Math.sin(u * 1.5) * 10 * (1 - P2(.8, .4))); op(sc.g, P2(.15, .4));
      pop(scr, 540, 290, P2(.3, .5)); tr(mg, 540 + Math.sin(u * 1.6) * 40, 280 + Math.cos(u * 2.1) * 30, 1); op(mg, P2(.45, .4)); pop(ok, 620, 210, P2(.8, .4));
    };
  };
  A.campVs = function (sv) {
    var g = G(sv), al = man(sv, 0, 0, { s: .62, suit: '#1565c0', beard: true, ph: 3 }), sc = scales(g);
    var c1 = pill(sv, g, 'در اردو: آقای علوی', { size: 22, stroke: C.or, fill: C.orD }), c2 = pill(sv, g, 'در کشور: قوّهٔ قضائیه', { size: 22, stroke: PW.q[1], fill: PW.q[2] });
    var eq = G(g); circ(eq, 0, 0, 30, C.gold); T(eq, 0, 2, '=', { size: 38, fill: '#fff', ltr: true });
    var tent = G(g); P(tent, 'M-40 24 L0 -32 L40 24 Z', '#ff7043', '#bf360c', 3);
    return function (u, sp) {
      var P2 = clock(u, sp); al.set(u, { talk: P2(0, .1) > 0 && P2(.45, .1) < 1, arm: -50 }); al.g.setAttribute('transform', 'translate(570 ' + (190 + bob(u, 0, 2)).toFixed(1) + ') scale(.62)'); op(al.g, seg(u, .1, .4));
      pop(c1.g, 570, 410 - 10, P2(.05, .5)); tr(tent, 680, 120, 1); op(tent, seg(u, .15, .4));
      pop(eq, 380, 260, P2(.4, .4)); tr(sc.g, 190, 290, 1.1); sc.set(Math.sin(u * 2) * 8); op(sc.g, P2(.5, .4)); pop(c2.g, 190, 410 - 10, P2(.55, .5));
    };
  };
  A.threeSum = function (sv) {
    var g = G(sv), data = [['قوّهٔ مقنّنه', 'قانون می‌گذارد', 'law', PW.m], ['قوّهٔ مجریه', 'قانون را اجرا می‌کند', 'gear', PW.e], ['قوّهٔ قضائیه', 'نظارت و رسیدگی', 'scales', PW.q]];
    var cs = data.map(function (d) { var b = G(g); rrect(b, -112, -150, 224, 300, 24, d[3][0], d[3][1], 4).setAttribute('filter', shadow(sv)); rrect(b, -112, -150, 224, 56, 24, d[3][1]); S(b, 'rect', { x: -112, y: -110, width: 224, height: 16, fill: d[3][1] }); T(b, 0, -122, d[0], { size: 24, fill: '#fff' }); circ(b, 0, -16, 52, '#fff', d[3][1], 4); if (d[2] === 'gear') b._g = gear(b, 26, d[3][1]); else ico(b, d[2], 0, -16, .78); T(b, 0, 90, d[1], { size: 20, fill: d[3][2] }); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp);
      cs.forEach(function (b, i) { pop(b, 620 - i * 240, 230 + bob(u, i, 3), P2(.1 + i * .27, .5)); if (b._g) b._g.setAttribute('transform', 'translate(0 -16) rotate(' + (u * 60 % 360).toFixed(0) + ')'); });
    };
  };

  /* ═════════════ فعّالیت‌های ۳ و ۴ (صفحهٔ ۵۶) ═════════════ */
  A.act3Q = function (sv) {
    var g = G(sv), q = qCard(sv, g, '۳', 'هم‌اکنون رئیس‌جمهور ما چه کسی است؟\nوزیر آموزش و پرورش کیست؟', C.blue);
    var mg = magnifier(g, 40), cards = [0, 1].map(function (i) { var b = G(g); rrect(b, -120, -60, 240, 120, 20, '#fff', i ? C.or : C.green, 4).setAttribute('filter', shadow(sv)); T(b, 0, -24, i ? 'وزیر آموزش و پرورش' : 'رئیس‌جمهور', { size: 21, fill: i ? C.orD : C.greenD }); T(b, 0, 22, '؟', { size: 40, fill: C.red }); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(q, 380, 104, seg(u, .1, .5));
      pop(cards[0], 540, 320, P2(.3, .5)); pop(cards[1], 220, 320, P2(.6, .5));
      tr(mg, 380 + Math.sin(u * 1.4) * 230, 320 + Math.cos(u * 2) * 30, 1); op(mg, P2(.4, .4));
    };
  };
  A.act3A = function (sv) {
    var g = G(sv), cal = pill(sv, g, 'سال ۱۴۰۵', { size: 24, stroke: C.red, fill: C.redD });
    var c1 = tcard(sv, g, 320, 170, 'رئیس‌جمهور', ['آقای دکتر', 'مسعود پزشکیان'], PW.e, { size: 26 }), c2 = tcard(sv, g, 320, 170, 'وزیر آموزش و پرورش', ['آقای', 'علیرضا کاظمی'], ['#fff3e0', C.or, C.orD], { size: 26 });
    var i1 = ico(g, 'people', 0, 0, .9), i2 = ico(g, 'school', 0, 0, .9), bs = burst(g, 12), ok = [mark(g, true, 22), mark(g, true, 22)];
    return function (u, sp) {
      var P2 = clock(u, sp); pop(cal.g, 380, 50, seg(u, .05, .4));
      pop(c1.g, 570, 220, P2(.2, .5)); pop(c2.g, 190, 220, P2(.6, .5)); bs.set(570, 220, P2(.3, 1));
      pop(i1, 570, 370, P2(.25, .5)); pop(i2, 190, 370, P2(.65, .5)); pop(ok[0], 700, 150, P2(.4, .4)); pop(ok[1], 320, 150, P2(.8, .4));
    };
  };
  A.newspaper = function (sv) {
    var g = G(sv), np = newspaper(g, 420, 300, 'روزنامه'), cut = G(g); rrect(cut, -90, -52, 180, 104, 4, 'none', C.red, 4).setAttribute('stroke-dasharray', '10 7');
    var sc = G(g); P(sc, 'M0 0 L-46 -18 M0 0 L-46 18', 'none', '#607d8b', 6); circ(sc, -54, -20, 10, 'none', C.red, 5); circ(sc, -54, 20, 10, 'none', C.red, 5);
    var clip = G(g); rrect(clip, -90, -52, 180, 104, 4, '#fff', '#9e9e9e', 2.5); T(clip, 0, -24, 'خبر مجلس', { size: 18, fill: C.blueD }); T(clip, 0, 4, 'یا دولت', { size: 18, fill: C.greenD }); P(clip, 'M-70 30 H70', 'none', '#bdbdbd', 3);
    var tag = pill(sv, g, 'جدا کن و به کلاس ببر', { size: 22, stroke: C.or, fill: C.orD });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(np, 380, 220, seg(u, .1, .5));
      var cp = P2(.25, .9); tr(cut, 380 + 105, 220 - 30, 1); op(cut, P2(.2, .3) * (1 - P2(.8, .2)));
      var per = 2 * (180 + 104), d = cp * per, sx, sy; if (d < 180) { sx = 90 - d; sy = -52; } else if (d < 284) { sx = -90; sy = -52 + (d - 180); } else if (d < 464) { sx = -90 + (d - 284); sy = 52; } else { sx = 90; sy = 52 - (d - 464); }
      tr(sc, 485 + sx, 190 + sy, 1, Math.sin(u * 14) * 10); op(sc, cp > 0 && cp < 1 ? 1 : 0);
      var f = P2(.8, .5); tr(clip, lerp(485, 160, eo(f)), lerp(190, 330, eo(f)), 1 + .1 * eo(f), -6 * eo(f)); op(clip, f > 0 ? 1 : 0);
      pop(tag.g, 380, 420, P2(.75, .5));
    };
  };
  A.newsSample = function (sv) {
    var g = G(sv), a = G(g), b = G(g);
    [[a, 'نمایندگان مجلس، قانون تازه‌ای', 'را بررسی کردند', PW.m, 'مربوط به مجلس'], [b, 'وزیر راه از جادّهٔ تازه', 'بازدید کرد', PW.e, 'مربوط به دولت']].forEach(function (q) { rrect(q[0], -160, -90, 320, 180, 8, '#fafafa', '#9e9e9e', 2.5).setAttribute('filter', shadow(sv)); T(q[0], 0, -50, q[1], { size: 19, fill: '#212121' }); T(q[0], 0, -20, q[2], { size: 19, fill: '#212121' }); P(q[0], 'M-130 10 H130 M-130 30 H100', 'none', '#bdbdbd', 3); var p = pill(sv, q[0], q[4], { size: 20, stroke: q[3][1], fill: q[3][2] }); tr(p.g, 0, 66); });
    var dm = domeHall(sv, g, PW.m), road = ico(g, 'road', 0, 0, 1);
    return function (u, sp) {
      var P2 = clock(u, sp); tr(a, 570, 200 + bob(u, 0, 3), back(P2(.1, .5)), -3); op(a, P2(.1, .3)); tr(b, 190, 200 + bob(u, 1, 3), back(P2(.55, .5)), 3); op(b, P2(.55, .3));
      tr(dm, 570, 420, .5); op(dm, P2(.3, .4)); tr(road, 190, 380, .9); op(road, P2(.75, .4));
    };
  };

  /* ═════════════ کاربرگهٔ ۹ (صفحهٔ ۶۴) ═════════════ */
  function wrap(s, n) {
    var w = s.split(' '), out = [''], i;
    for (i = 0; i < w.length; i++) { if ((out[out.length - 1] + ' ' + w[i]).trim().length > n && out[out.length - 1]) out.push(w[i]); else out[out.length - 1] = (out[out.length - 1] + ' ' + w[i]).trim(); }
    return out;
  }
  function k9(name, fill) {
    A[name] = function (sv) {
      var g = G(sv), sheet = G(g); rrect(sheet, -360, -238, 720, 476, 16, '#fffdf7', '#bcaaa4', 3).setAttribute('filter', shadow(sv));
      T(sheet, 0, -206, 'کاربرگهٔ ۹: چه کسانی کشور ما را اداره می‌کنند؟', { size: 24, fill: C.orD });
      var top = G(g); rrect(top, -110, -32, 220, 64, 20, PW.lead[0], PW.lead[1], 4); T(top, 0, 2, 'رهبری', { size: 28, fill: PW.lead[2] });
      var xs = [620, 380, 140], w = [wire(g, [[380, 150], [380, 196]], '#78909c', 5), wire(g, [[620, 196], [140, 196]], '#78909c', 5)].concat(xs.map(function (x) { return wire(g, [[x, 196], [x, 240]], '#78909c', 5); }));
      var names = ['قوّهٔ مقنّنه', 'قوّهٔ مجریه', 'قوّهٔ قضائیه'], cols = [PW.m, PW.e, PW.q];
      var boxes = xs.map(function (x, i) { var b = G(g); var r = rrect(b, -105, -40, 210, 80, 18, i === 0 || fill ? cols[i][0] : '#fff', i === 0 || fill ? cols[i][1] : '#90a4ae', 4); if (i > 0 && !fill) r.setAttribute('stroke-dasharray', '10 7'); b._t = T(b, 0, 2, i === 0 ? names[0] : (fill ? names[i] : '……… ؟'), { size: 25, fill: i === 0 || fill ? cols[i][2] : '#90a4ae' }); return b; });
      var pen = G(g); rrect(pen, -5, -40, 10, 54, 4, '#1565c0'); P(pen, 'M-5 14 L0 26 L5 14 Z', '#263238');
      var oks = [mark(g, true, 20), mark(g, true, 20)], given = pill(sv, g, 'کتاب نوشته است', { size: 16, stroke: '#90a4ae', fill: '#546e7a', shadow: false });
      var bs = burst(g, 12);
      return function (u, sp) {
        var P2 = clock(u, sp); pop(sheet, 380, 250, seg(u, .05, .5));
        pop(top, 380, 118, seg(u, .2, .4)); w.forEach(function (x, i) { x.set(seg(u, .3 + i * .08, .4)); });
        boxes.forEach(function (b, i) { var a = fill && i > 0 ? P2(.35 + (i - 1) * .25, .5) : seg(u, .5 + i * .1, .4); pop(b, xs[i], 280, fill && i > 0 ? 1 : a, fill && i > 0 ? 1 + .1 * Math.sin(Math.PI * cl(a)) : 1); if (fill && i > 0) { b._t.textContent = a > .3 ? names[i] : '……… ؟'; } });
        pop(given.g, 620, 344, seg(u, .7, .4));
        if (fill) { [1, 2].forEach(function (i, j) { var a = P2(.35 + j * .25, .5); pop(oks[j], xs[i] + 96, 246, a); }); var pa = P2(.25, .6) < 1 ? P2(.25, .6) : P2(.5, .4); var px = P2(.5, .1) > 0 ? xs[2] : xs[1]; tr(pen, px + 30 + Math.sin(u * 18) * 8, 250, 1, 25); op(pen, P2(.25, .2) * (1 - P2(.85, .2))); bs.set(260, 280, P2(.8, 1)); }
        else { [0, 1].forEach(function (j) { op(oks[j], 0); }); op(pen, 0); }
      };
    };
  }
  k9('k9a', false); k9('k9b', true);
  var NEWS = [['قانون مالیات شرکت‌ها به تصویب رسید.', 0], ['امروز رئیس‌جمهور کارخانهٔ فولاد را افتتاح کرد.', 1], ['آقای سعیدی با یک نفر بر سر قرارداد خرید زمین اختلاف پیدا کرده است.', 2], ['وزیر راه اعلام کرد: خطّ آهن سریع‌السّیر تهران ـ اصفهان ساخته می‌شود.', 1], ['امروز قوانین جدید راهنمایی و رانندگی در مجلس بررسی می‌شود.', 0]];
  var NWHY = ['تصویب قانون ← کار مجلس', 'رئیس‌جمهور ← سرپرست دولت', 'اختلاف ← دادگاه', 'وزیر راه ← دولت (نمونهٔ کتاب)', 'بررسی قانون در مجلس'];
  function news(k) {
    return function (sv) {
      var g = G(sv), cols = [PW.m, PW.e, PW.q], names = ['قوّهٔ مقنّنه', 'قوّهٔ مجریه', 'قوّهٔ قضائیه'], icn = ['law', 'gear', 'scales'], bx = [620, 380, 140];
      var bins = cols.map(function (c, i) { var b = G(g); rrect(b, -112, -70, 224, 140, 22, c[0], c[1], 4).setAttribute('filter', shadow(sv)); rrect(b, -112, -70, 224, 44, 22, c[1]); S(b, 'rect', { x: -112, y: -44, width: 224, height: 18, fill: c[1] }); T(b, 0, -48, names[i], { size: 22, fill: '#fff' }); var ic = G(b); if (icn[i] === 'gear') { b._g = gear(ic, 14, c[1]); } else ico(ic, icn[i], 0, 0, .42); tr(ic, 82, 34); b._n = 0; return b; });
      var chips = NEWS.map(function (n, i) { var c = G(g); rrect(c, -96, -13, 192, 26, 13, '#fff', cols[n[1]][1], 2.5); T(c, 0, 1, n[0].length > 24 ? n[0].slice(0, 22) + '…' : n[0], { size: 12, fill: cols[n[1]][2], weight: 800 }); return c; });
      var slot = [0, 0, 0], pos = NEWS.map(function (n, i) { var s = slot[n[1]]++; return [bx[n[1]], 372 + s * 32 - 28]; });
      var card = null, lines = null;
      if (k > 0) { var nn = NEWS[k - 1]; card = G(g); lines = wrap(nn[0], 30); var h = 40 + lines.length * 36; rrect(card, -300, -h / 2, 600, h, 12, '#fafafa', '#757575', 3).setAttribute('filter', shadow(sv)); rrect(card, 240, -h / 2 - 16, 70, 30, 10, '#424242'); T(card, 275, -h / 2 - 1, 'خبر ' + FA(k), { size: 15, fill: '#fff' }); lines.forEach(function (s, i) { T(card, 0, -h / 2 + 38 + i * 36, s, { size: 24, fill: '#212121' }); }); }
      var why = k > 0 ? pill(sv, g, NWHY[k - 1], { size: 20, stroke: cols[NEWS[k - 1][1]][1], fill: cols[NEWS[k - 1][1]][2] }) : null;
      var deck = k === 0 ? NEWS.map(function (n, i) { var c = G(g); rrect(c, -150, -46, 300, 92, 10, '#fafafa', '#9e9e9e', 2.5).setAttribute('filter', shadow(sv)); wrap(n[0], 26).slice(0, 2).forEach(function (s, j) { T(c, 0, -14 + j * 30, s, { size: 16, fill: '#212121', weight: 800 }); }); return c; }) : null;
      var bs = burst(g, 10);
      return function (u, sp) {
        var P2 = clock(u, sp);
        bins.forEach(function (b, i) { var hot = k > 0 && NEWS[k - 1][1] === i; pop(b, bx[i], 300 + 92, seg(u, .05 + i * .08, .4), hot ? 1 + .05 * Math.sin(u * 6) * P2(.3, .3) : 1); if (b._g) b._g.setAttribute('transform', 'rotate(' + (u * 60 % 360).toFixed(0) + ')'); });
        chips.forEach(function (c, i) {
          var done = k > 0 && i < k - 1;
          if (done) { tr(c, pos[i][0], pos[i][1], 1); op(c, 1); }
          else if (k > 0 && i === k - 1) { var f = P2(.55, .6); tr(c, lerp(380, pos[i][0], eo(f)), lerp(130, pos[i][1], eo(f)), 1 + (1 - f) * .3); op(c, f > 0 ? 1 : 0); }
          else op(c, 0);
        });
        if (card) { var f2 = P2(.55, .5); tr(card, 380, 120 - f2 * 0, 1 - f2 * .9); op(card, seg(u, .1, .4) * (1 - f2)); if (why) pop(why.g, 380, 220, P2(.4, .4) * (1 - P2(.95, .2) * 0)); bs.set(pos[k - 1][0], pos[k - 1][1], P2(.75, 1)); }
        if (deck) deck.forEach(function (c, i) { var a = P2(.1 + i * .12, .5); tr(c, 380 + (i - 2) * 26, 150 + (i - 2) * 10 + bob(u, i, 2), 1, (i - 2) * 4); op(c, a); });
      };
    };
  }
  for (var nk = 0; nk <= 5; nk++) A['nw' + nk] = news(nk);

  /* ═════════════ جمع‌بندی ═════════════ */
  A.celebrate = function (sv) {
    var g = G(sv), cf = confetti(G(g), 40), big = G(g); T(big, 0, 0, 'آفرین!', { size: 90, fill: C.pink, stroke: '#fff', sw: 10 });
    var ks = [0, 1, 2, 3, 4].map(function (i) { return kidK(sv, i, 0, 0, .55); }), stars = [0, 1, 2].map(function (i) { return F.star(g, 0, 0, 30, '#ffca28'); }), bs = burst(g, 14);
    return function (u, sp) {
      var P2 = clock(u, sp); cf(u, seg(u, .1, .4));
      tr(big, 380, 130, back(seg(u, .1, .6)) * (1 + .04 * Math.sin(u * 5))); op(big, seg(u, .1, .3)); bs.set(380, 130, seg(u, .3, 1));
      ks.forEach(function (k, i) { k.set(u, { arm: -150 + Math.sin(u * 7 + i) * 20, arm2: 150 - Math.sin(u * 7 + i) * 20, jump: 1 }); k.g.setAttribute('transform', 'translate(' + (100 + i * 140) + ' ' + (320 - Math.abs(Math.sin(u * 5 + i)) * 18).toFixed(1) + ') scale(.55)'); op(k.g, seg(u, .2 + i * .08, .3)); });
      stars.forEach(function (s, i) { F.twinkle(s, 220 + i * 160, 230, u, i / 3, 1.1); op(s, seg(u, .4 + i * .1, .3)); });
    };
  };
  A.summary = function (sv) {
    var g = G(sv), tp = temple(sv, g, { roof: 'رهبری' }), fl = flag(sv, g, 90, { pole: 120 });
    var lb = pill(sv, g, 'جمهوری اسلامی ایران', { size: 24, stroke: C.green, fill: C.greenD });
    var ppl = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return kidK(sv, i, 0, 0, .26); });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(tp.g, 380, 400, .86); op(tp.g, seg(u, .05, .4));
      tp.cols.forEach(function (c, i) { c.setAttribute('transform', 'translate(' + c._x + ' 0) scale(1 ' + Math.max(.001, eo(P2(.3 + i * .08, .5))).toFixed(3) + ')'); });
      tr(tp.roof, 0, -(1 - eo(P2(.2, .5))) * 60); op(tp.roof, P2(.2, .5)); op(tp.base, P2(.75, .4));
      tr(fl.g, 100, 90, 1); fl.set(u); pop(lb.g, 600, 60, P2(.05, .5));
      ppl.forEach(function (p, i) { p.set(u, { arm: -160, jump: .5 }); p.g.setAttribute('transform', 'translate(' + (150 + i * 76) + ' ' + (470 - Math.abs(Math.sin(u * 5 + i)) * 6).toFixed(1) + ') scale(.26)'); op(p.g, P2(.8, .4)); });
    };
  };
  A.celebrate2 = function (sv) {
    var g = G(sv), list = [['heart', 'بازی‌ها', C.pink], ['list', 'آزمون پایانی', C.blue], ['star', 'گواهی‌نامه', C.gold]];
    var cs = list.map(function (q) { var b = G(g); rrect(b, -100, -110, 200, 220, 26, '#fff', q[2], 5).setAttribute('filter', shadow(sv)); if (q[0] === 'star') { circ(b, 0, -20, 50, '#fff8e1', q[2], 4); F.star(b, 0, -20, 34, '#ffca28'); } else ico(b, q[0], 0, -20, 1); T(b, 0, 70, q[1], { size: 24, fill: q[2] }); return b; });
    var ar = [arrow(g, 505, 230, 480, 230, '#90a4ae', { sw: 5 }), arrow(g, 275, 230, 250, 230, '#90a4ae', { sw: 5 })], cf = confetti(G(g), 24);
    return function (u, sp) {
      var P2 = clock(u, sp);
      cs.forEach(function (b, i) { pop(b, 620 - i * 240, 230 + bob(u, i, 4), P2(.1 + i * .25, .5)); });
      ar[0].set(P2(.3, .3)); ar[1].set(P2(.55, .3)); cf(u, P2(.8, .4));
    };
  };

  /* ═════════════════════════ بازی‌ها ═════════════════════════ */
  var BINS3 = [{ k: 'm', title: '🏛️ قوّهٔ مقنّنه' }, { k: 'e', title: '⚙️ قوّهٔ مجریه' }, { k: 'q', title: '⚖️ قوّهٔ قضائیه' }];
  OLOOM.lesson({
    scenes: {},
    anims: A,
    bg: bg,
    games: [
      { id: 'news', tab: '📰 خبرها و سه قوّه', title: 'بازی «هر خبر، کدام قوّه؟» (کاربرگهٔ ۹)', intro: 'هر خبر را بکش و در جعبهٔ قوّهٔ مربوط بینداز (یا روی خبر و بعد روی جعبه بزن). پنج خبر اوّل، خبرهای کاربرگهٔ ۹ کتاب است.',
        mount: function (root, api) { api.sort(root, { q: 'خبر مربوط به کدام قوّه است', bins: BINS3, doneText: 'آفرین! همهٔ خبرها را درست دسته‌بندی کردی: مقنّنه قانون می‌گذارد، مجریه اجرا می‌کند، قضائیه نظارت و رسیدگی می‌کند.', items: [
          { t: 'قانون مالیات شرکت‌ها به تصویب رسید.', k: 'm', why: 'درست! تصویب قانون، کار مجلس (قوّهٔ مقنّنه) است.', hint: 'تصویب قانون کار کدام قوّه است؟' },
          { t: 'امروز رئیس‌جمهور کارخانهٔ فولاد را افتتاح کرد.', k: 'e', why: 'درست! رئیس‌جمهور سرپرست دولت (قوّهٔ مجریه) است.', hint: 'رئیس‌جمهور در کدام قوّه است؟' },
          { t: 'آقای سعیدی با یک نفر بر سر قرارداد خرید زمین اختلاف پیدا کرده است.', k: 'q', why: 'درست! به اختلاف‌ها در دادگاه (قوّهٔ قضائیه) رسیدگی می‌شود.', hint: 'به اختلاف مردم کجا رسیدگی می‌شود؟' },
          { t: 'وزیر راه اعلام کرد: خطّ آهن سریع‌السّیر تهران ـ اصفهان ساخته می‌شود.', k: 'e', why: 'درست! وزیران عضو دولت (قوّهٔ مجریه) هستند؛ این نمونهٔ خود کتاب است.', hint: 'وزیر عضو کدام قوّه است؟' },
          { t: 'امروز قوانین جدید راهنمایی و رانندگی در مجلس بررسی می‌شود.', k: 'm', why: 'درست! بررسی قانون در مجلس، کار قوّهٔ مقنّنه است.', hint: 'مجلس جزو کدام قوّه است؟' },
          { t: 'نمایندگان مجلس دربارهٔ سهم آموزش و پرورش از درآمد کشور تصمیم گرفتند.', k: 'm', why: 'درست! این تصمیم، قانون‌گذاری است.', hint: 'نمایندگان مجلس چه کاری می‌کنند؟' },
          { t: 'بیمارستان تازه‌ای با کمک دولت ساخته و افتتاح شد.', k: 'e', why: 'درست! ساختن بیمارستان از کارهای دولت است.', hint: 'ساختن بیمارستان کار کیست؟' },
          { t: 'دادگاه به شکایت یک کشاورز از همسایه‌اش رسیدگی کرد.', k: 'q', why: 'درست! دادگاه‌ها بخشی از قوّهٔ قضائیه‌اند.', hint: 'دادگاه جزو کدام قوّه است؟' },
          { t: 'به تخلّف یک کارخانه که قانون را رعایت نکرده بود رسیدگی شد.', k: 'q', why: 'درست! قوّهٔ قضائیه بر اجرای درست قوانین نظارت می‌کند.', hint: 'چه کسی بر اجرای درست قانون نظارت می‌کند؟' },
          { t: 'دولت برای کمک به کشاورزان، بذر و کود فراهم کرد.', k: 'e', why: 'درست! کمک به کشاورزی از کارهای دولت است.', hint: 'کمک به کشاورزی کار کدام قوّه است؟' }
        ] }); } },
      { id: 'camp', tab: '⛺ نقش‌ها در اردو', title: 'بازی «هر کار با کیست؟» (اردو و نمودار صفحهٔ ۵۲)', intro: 'هر کارِ اردو را در ستون درست نمودار بگذار.',
        mount: function (root, api) { api.sort(root, { q: 'این کار در نمودار اردو کجاست', bins: [{ k: 'r', title: '📜 قوانین و مقرّرات اردو' }, { k: 'x', title: '🍲 امور اجرایی' }, { k: 's', title: '🛡️ اختلافات و ایمنی' }], doneText: 'آفرین! حالا می‌دانی هر کس در اردو چه نقشی داشت؛ کشور هم همین‌طور اداره می‌شود.', items: [
          { t: 'تعیین ساعت خوابیدن و بیدار شدن', k: 'r', why: 'درست! این یکی از مقرّرات اردو است.', hint: 'این یک قانون است یا اجرای کار؟' },
          { t: 'تعیین ساعت غذا خوردن', k: 'r', why: 'درست! مقرّرات اردو را مدیر، معاونان و بچّه‌ها با هم نوشتند.', hint: 'این مقرّراتی است که از اوّل نوشته شد.' },
          { t: 'دور نشدن از گروه بدون اجازهٔ مدیر', k: 'r', why: 'درست! این هم از مقرّرات اردو است.', hint: 'این یک قانون اردو است.' },
          { t: 'تهیّه و توزیع غذا (آقای احمدی)', k: 'x', why: 'درست! آقای احمدی امور اجرایی را انجام می‌داد.', hint: 'آقای احمدی در کدام ستون است؟' },
          { t: 'حضور و غیاب موقع سوار شدن (نمایندهٔ دانش‌آموزان)', k: 'x', why: 'درست! نمایندهٔ دانش‌آموزان در امور اجرایی کمک می‌کرد.', hint: 'این انجام دادن یک کار است.' },
          { t: 'توزیع خوراکی بین بچّه‌ها', k: 'x', why: 'درست! این از امور اجرایی است.', hint: 'این انجام دادن یک کار است.' },
          { t: 'رسیدگی به اختلاف بچّه‌ها (آقای علوی)', k: 's', why: 'درست! آقای علوی به اختلاف‌ها رسیدگی می‌کرد.', hint: 'آقای علوی در کدام ستون است؟' },
          { t: 'حفاظت از بچّه‌ها در موقع گردش (آقای ناصری)', k: 's', why: 'درست! آقای ناصری مسئول ایمنی بود.', hint: 'ایمنی در کدام ستون است؟' }
        ] }); } },
      { id: 'fill', tab: '✍️ جای خالی', title: 'بازی «جمله‌ها را کامل کن» (صفحه‌های ۵۲ تا ۵۶)', intro: 'اوّل یک جای خالی را انتخاب کن، بعد کلمهٔ درست را بزن.',
        mount: function (root, api) { api.blanks(root, { q: 'کامل کردن جمله‌های درس', extra: ['سلطنتی', 'پنجاه', 'دو', 'بهمن', 'رئیس‌جمهور'], doneText: 'آفرین! همهٔ جمله‌های مهم درس را کامل کردی.',
          text: 'حکومت از افرادی تشکیل می‌شود که ادارهٔ امور مردم یک [[کشور]] را به عهده می‌گیرند. حکومت کشور ما [[جمهوری اسلامی]] است. در [[فروردین]] ماه ۱۳۵۸ بیش از [[نود و هشت]] درصد مردم به جمهوری اسلامی رأی «آری» دادند. مهم‌ترین قانون هر کشور، [[قانون اساسی]] است. قوّهٔ [[مقنّنه]] وظیفهٔ قانون‌گذاری را به عهده دارد؛ قوّهٔ [[مجریه]] همان دولت است و قوّهٔ [[قضائیه]] بر اجرای درست قوانین نظارت می‌کند. مقام [[رهبری]] بر فعّالیت‌های سه قوّه نظارت دارد. نمایندگان مجلس هر [[چهار]] سال یک‌بار با رأی مردم انتخاب می‌شوند.' }); } },
      { id: 'order', tab: '🗓️ به ترتیب زمان', title: 'بازی «به ترتیب زمان بچین» (صفحه‌های ۵۳ و ۵۴)', intro: 'رویدادها را از قدیمی‌ترین تا تازه‌ترین، به ترتیب بزن.',
        mount: function (root, api) { api.order(root, { q: 'ترتیب رویدادها', doneText: 'آفرین! رویدادها را به ترتیب درست چیدی.', steps: [
          'حکومت سلطنتی پهلوی که مردم انتخابش نکرده بودند',
          'پیروزی انقلاب اسلامی به رهبری امام خمینی',
          'رأی «آری» بیش از ۹۸ درصد مردم به جمهوری اسلامی',
          'تبدیل حکومت ایران به جمهوری اسلامی در ۱۲ فروردین',
          'انتخاب آیت‌الله خامنه‌ای به رهبری پس از رحلت امام',
          'انتخاب آیت‌الله سیّد مجتبی خامنه‌ای، سومین رهبر انقلاب'
        ] }); } }
    ]
  });
})();
