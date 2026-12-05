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
