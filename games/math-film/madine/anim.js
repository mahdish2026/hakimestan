/*
 * Film: مدینه، شهر پیامبر (ص) — پایهٔ پنجم مطالعات اجتماعی (درس ۱۶)
 * هر عنصر با P() به همان جملهٔ گفتار وصل است. بوم: ۷۶۰×۵۲۸
 */
MATHFILM.anims(function (K) {
  'use strict';
  var A = {}, C = K.C, S = K.S, g = K.g, T = K.T, at = K.at, op = K.op,
      pop = K.pop, rise = K.rise, cl = K.cl;

  function up(el, dy, a) {
    if (el.__bx == null) {
      var m = /translate\(([-\d.]+)[ ,]([-\d.]+)/.exec(el.getAttribute('transform') || '');
      el.__bx = m ? +m[1] : 0; el.__by = m ? +m[2] : 0;
    }
    return rise(el, el.__bx, el.__by, a, dy);
  }
  function bg(sv, tint) {
    var t2 = tint || '#f7f6f2';
    K.rr(sv, 0, 0, 760, 528, 0, K.grad(sv, [[t2, 0], ['#ffffff', 1]], { vertical: 1 }));
    K.rr(sv, 18, 18, 724, 492, 24, K.grad(sv, [['#ffffff', 0], ['#fdfbf5', 1]], { vertical: 1 }), '#e6e2d8', 2);
    for (var sx = 44; sx < 730; sx += 46) for (var sy = 44; sy < 480; sy += 46) S(sv, 'circle', { cx: sx, cy: sy, r: 1.1, fill: '#e6e0d2', opacity: .5 });
    [[61, 70, 7, '#f3c98b'], [698, 75, 5, '#a8d5bd'], [680, 452, 7, '#c7d8f0'], [79, 448, 4, '#e7c6cf']].forEach(function (p) {
      S(sv, 'circle', { cx: p[0], cy: p[1], r: p[2], fill: p[3], opacity: .55 });
    });
  }
  function stage(sv) {
    var V = g(sv);
    V.setAttribute('transform', 'translate(380 264) scale(1.14) translate(-380 -264)');
    sv.__v = V; return V;
  }
  /* P از موتور، ایندکس جمله را می‌گیرد؛ اگر پویانمایی یک ضرب جلوتر از شمار جمله‌های
     گفتار باشد، ضرب آخر به آخرین جمله بسته می‌شود تا هیچ عنصری جا نماند. */
  function capP(P, x) {
    var n = (x && x.cues && x.cues.length) || 0;
    if (!n) return P;
    return function (i, f, d) { return P(Math.min(i, n - 1), f, d); };
  }
  /* قاب تصویر داستانی: در جملهٔ اوّل تمام بوم، بعد کارت گوشه، و با آمدن پاسخ محو می‌شود */
  function story(sv, o, box) {
    if (!o || !o.art) return null;
    return K.art(sv, o.art, box || { top: 22, small: { x: 588, y: 96, w: 156 } });
  }
  function storyDraw(AR, t, P) {
    if (!AR) return;
    AR.set(Math.max(0, 1 - P(0, .18, 1.1)), t);   /* تصویر تمام‌بوم کمی بیشتر می‌ماند، بعد نرم جمع می‌شود */
    op(AR.g, 1 - P(2, .12, .5));
  }
  /* ── جانِ صحنه: غبار معلق، برگ، بخار ── */
  function dust(sv, n, x, y, w, h, col) {
    var ps = [];
    for (var i = 0; i < n; i++) ps.push({ el: Sg(sv, 'circle', { r: .9 + (i % 4) * .5, fill: col || '#fff6e0' }),
      x: x + (i * 137 % w), y: y + (i * 83 % h), vy: 5 + (i % 5) * 4, ph: i * 1.9, amp: 5 + (i % 3) * 6 });
    return function (t, a) {
      ps.forEach(function (q) {
        var yy = y + (((q.y - y) - t * q.vy) % h + h) % h;
        at(q.el, q.x + Math.sin(t * .55 + q.ph) * q.amp, yy);
        q.el.setAttribute('opacity', ((a == null ? .45 : a) * (.3 + .7 * Math.abs(Math.sin(t * .6 + q.ph)))).toFixed(3));
      });
    };
  }
  function petals(sv, n, x, y, w, h) {
    var ps = [];
    for (var i = 0; i < n; i++) ps.push({ el: Sg(sv, 'ellipse', { rx: 3.2, ry: 1.8, fill: ['#f3d9a8', '#dfeccf', '#f7e3ea'][i % 3] }),
      x: x + (i * 79 % w), y: y + (i * 53 % h), sp: 12 + (i % 4) * 7, ph: i * .8 });
    return function (t) {
      ps.forEach(function (q, i) {
        var yy = y + (((q.y - y) + t * q.sp) % h);
        at(q.el, q.x + Math.sin(t * 1.1 + q.ph) * 16, yy, 1, 18 + Math.sin(t + i) * 40);
        q.el.setAttribute('opacity', (.8 * Math.sin(Math.PI * ((yy - y) / h))).toFixed(3));
      });
    };
  }
  function steam(sv, n, x, y, h, col) {
    var es = [];
    for (var i = 0; i < n; i++) es.push(Sg(sv, 'path', { d: 'M0,0 q-6,-12 1,-22 q7,-10 1,-22', fill: 'none', stroke: col || '#e2d7c2', 'stroke-width': 1.9, 'stroke-linecap': 'round' }));
    return function (t) {
      es.forEach(function (e, i) {
        var k = ((((t * .45) + i * .33) % 1) + 1) % 1;
        at(e, x + Math.sin(t * .8 + i * 1.7) * 7, y - k * h);
        e.setAttribute('opacity', (.6 * Math.sin(Math.PI * k)).toFixed(3));
      });
    };
  }
  function host(sv) { return (sv && sv.__v) || sv; }
  function Sg(sv, tag, a) { return S(host(sv), tag, a); }
  function G(sv) { return g(host(sv)); }
  function text(p, x, y, v, size, fill, weight, more) {
    var o = Object.assign({ size: size || 22, fill: fill || C.ink, w: weight || 800 }, more || {});
    return T(p, x, y, v, o);
  }
  function card(sv, x, y, w, h, fill, stroke, sw, r) {
    sv = host(sv);
    var c = K.card(sv, sv, w, h, { fill: fill || '#fff', stroke: stroke || '#e2ddd2', sw: sw == null ? 2 : sw, r: r == null ? 18 : r });
    at(c, x, y);
    try { c.setAttribute('filter', K.shadow(sv, 4)); } catch (e) {}
    return c;
  }
  function pill(sv, x, y, v, fill, ink, size, stroke) {
    var w = Math.max(54, (String(v).length * (size || 15) * 0.6) + 26);
    var gg = G(sv);
    K.rr(gg, -w / 2, -16, w, 32, 16, fill || '#fff', stroke || '#e2ddd2', 1.6);
    text(gg, 0, 6, v, size || 15, ink || C.ink, 900, { anchor: 'middle' });
    at(gg, x, y); return gg;
  }
  function arrow(sv, x1, y1, x2, y2, col, w, dash) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || '#b9ae9c', 'stroke-width': w || 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null });
    var a = Math.atan2(y2 - y1, x2 - x1), L = 11;
    S(gg, 'path', { d: 'M' + x2 + ',' + y2 + 'L' + (x2 - L * Math.cos(a - .45)).toFixed(1) + ',' + (y2 - L * Math.sin(a - .45)).toFixed(1) + 'L' + (x2 - L * Math.cos(a + .45)).toFixed(1) + ',' + (y2 - L * Math.sin(a + .45)).toFixed(1) + 'Z', fill: col || '#b9ae9c' });
    return gg;
  }
  /* ── شکل‌های این درس ── */
  function dome(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1; col = col || '#7fb7a3';
    S(gg, 'path', { d: 'M-26,16 a26,26 0 0 1 52,0 Z', fill: K.grad(sv, [[col, 0], ['#4f8a77', 1]], { vertical: 1 }), stroke: '#4f8a77', 'stroke-width': 1.4 });
    S(gg, 'rect', { x: -26, y: 16, width: 52, height: 14, fill: '#eae2cd', stroke: '#c9bfa4', 'stroke-width': 1.2 });
    S(gg, 'line', { x1: 0, y1: -20, x2: 0, y2: -30, stroke: '#c9a233', 'stroke-width': 2.4 });
    S(gg, 'circle', { cx: 0, cy: -32, r: 2.6, fill: '#e8c14a' });
    at(gg, x, y, s); return gg;
  }
  function minaret(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -7, y: -46, width: 14, height: 76, rx: 3, fill: K.grad(sv, [['#f7f2e6', 0], ['#e4dbc6', 1]], { vertical: 1 }), stroke: '#cfc4a8', 'stroke-width': 1.3 });
    S(gg, 'path', { d: 'M-10,-46 L0,-62 L10,-46 Z', fill: '#8fbfa8', stroke: '#5c9b83', 'stroke-width': 1.2 });
    S(gg, 'rect', { x: -10, y: -18, width: 20, height: 5, fill: '#d9cfb4' });
    S(gg, 'rect', { x: -4, y: -40, width: 8, height: 7, rx: 3.5, fill: '#bfe0ea' });
    at(gg, x, y, s); return gg;
  }
  function mosque(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -74, y: 8, width: 148, height: 58, rx: 4, fill: K.grad(sv, [['#f8f2e2', 0], ['#e9dfc9', 1]], { vertical: 1 }), stroke: '#cfc4a8', 'stroke-width': 1.6 });
    S(gg, 'path', { d: 'M-22,8 v-16 q22,-16 44,0 v16 Z', fill: '#eae2cd', stroke: '#cfc4a8', 'stroke-width': 1.3 });
    S(gg, 'path', { d: 'M-58,66 v-22 a12,12 0 0 1 24,0 v22 Z', fill: '#dfeae4', stroke: '#cfc4a8', 'stroke-width': 1.1 });
    S(gg, 'path', { d: 'M34,66 v-22 a12,12 0 0 1 24,0 v22 Z', fill: '#dfeae4', stroke: '#cfc4a8', 'stroke-width': 1.1 });
    S(gg, 'rect', { x: -10, y: 34, width: 20, height: 32, rx: 10, fill: '#cfe0da', stroke: '#a9c7bb', 'stroke-width': 1.2 });
    at(gg, x, y, s); return gg;
  }
  function person(sv, x, y, s, col, scarf) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-14,26 q0,-22 14,-22 q14,0 14,22 Z', fill: col || '#5f8fbf' });
    S(gg, 'circle', { cx: 0, cy: -12, r: 9, fill: '#f2d6bd' });
    S(gg, 'path', { d: 'M-9,-13 q0,-11 9,-11 q9,0 9,11 q-9,-5 -18,0 Z', fill: scarf || '#8fb7d6' });
    at(gg, x, y, s); return gg;
  }
  function palm(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M0,26 q8,-18 5,-40', fill: 'none', stroke: '#a8804a', 'stroke-width': 6, 'stroke-linecap': 'round' });
    [[-26, -2], [26, -2], [-22, 12], [22, 10], [0, -18]].forEach(function (d) {
      S(gg, 'path', { d: 'M5,-16 q' + (d[0] * .55).toFixed(1) + ',' + (d[1] * .8 - 8).toFixed(1) + ' ' + d[0] + ',' + d[1], fill: 'none', stroke: '#3f8f5b', 'stroke-width': 5, 'stroke-linecap': 'round' });
    });
    at(gg, x, y, s); return gg;
  }
  function house(sv, x, y, s, roof) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -40, y: -8, width: 80, height: 48, fill: K.grad(sv, [['#f7ebd4', 0], ['#eddfc2', 1]], { vertical: 1 }), stroke: '#d9c7a6', 'stroke-width': 1.6 });
    S(gg, 'path', { d: 'M-48,-8 L0,-42 L48,-8 Z', fill: roof || '#cf8b7d', stroke: '#a95c51', 'stroke-width': 1.4 });
    S(gg, 'rect', { x: -10, y: 14, width: 20, height: 26, rx: 2, fill: '#8d6a4a' });
    S(gg, 'rect', { x: 16, y: 0, width: 14, height: 12, rx: 2, fill: '#bfe0ea', stroke: '#8fb7c6', 'stroke-width': 1.2 });
    at(gg, x, y, s); return gg;
  }
  function bunting(sv, x1, x2, y) {
    var gg = G(sv), n = Math.max(4, Math.round((x2 - x1) / 26)), cols = ['#e8590c', '#2f9e44', '#1c7ed6', '#c2255c', '#f0a41d'];
    S(gg, 'path', { d: 'M' + x1 + ',' + y + ' q' + ((x2 - x1) / 2) + ',26 ' + (x2 - x1) + ',0', fill: 'none', stroke: '#b9ae9c', 'stroke-width': 1.6 });
    for (var i = 0; i < n; i++) {
      var fx = x1 + (i + .5) * (x2 - x1) / n, fy = y + 5 + Math.sin((i + .5) / n * Math.PI) * 12;
      S(gg, 'path', { d: 'M' + (fx - 7) + ',' + fy + ' L' + (fx + 7) + ',' + fy + ' L' + fx + ',' + (fy + 16) + ' Z', fill: cols[i % cols.length] });
    }
    return gg;
  }
  function kaaba(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -32, y: -28, width: 64, height: 56, rx: 2, fill: K.grad(sv, [['#33373d', 0], ['#191c20', 1]], { vertical: 1 }), stroke: '#0f1114', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -34, y: -11, width: 68, height: 9, fill: K.grad(sv, [['#f9e08a', 0], ['#c9a233', 1]], { vertical: 1 }), stroke: '#a5842a', 'stroke-width': .8 });
    S(gg, 'rect', { x: 2, y: 8, width: 11, height: 20, rx: 1.5, fill: '#e8c14a', stroke: '#b8901f', 'stroke-width': .8 });
    at(gg, x, y, s); return gg;
  }
  function star(sv, x, y, r, fill) {
    var gg = G(sv), d = '';
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
      d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1);
    }
    S(gg, 'path', { d: d + 'Z', fill: fill || '#f0c14b' });
    at(gg, 0, 0);
    return gg;
  }
  function lamp(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'line', { x1: 0, y1: -46, x2: 0, y2: -18, stroke: '#b9a77f', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M-16,-18 L16,-18 L11,16 L-11,16 Z', fill: K.grad(sv, [['#ffe9a8', 0], ['#f0c14b', 1]], { vertical: 1 }), stroke: '#d3a63a', 'stroke-width': 1.4 });
    S(gg, 'circle', { cx: 0, cy: 0, r: 22, fill: '#fff3c4', opacity: .45 });
    at(gg, x, y, s); return gg;
  }
  function speech(sv, x, y, w, v, fill, ink, stroke) {
    var gg = G(sv);
    K.rr(gg, -w / 2, -22, w, 44, 14, fill || '#ffffff', stroke || '#e2ddd2', 2);
    text(gg, 0, 7, v, 14, ink || '#33413c', 900, { anchor: 'middle' });
    S(gg, 'path', { d: 'M-8,22 L8,22 L0,34 Z', fill: fill || '#ffffff' });
    at(gg, x, y); return gg;
  }
  function scales(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'line', { x1: 0, y1: -22, x2: 0, y2: 22, stroke: '#8a7a5e', 'stroke-width': 3 });
    S(gg, 'line', { x1: -26, y1: -14, x2: 26, y2: -14, stroke: '#8a7a5e', 'stroke-width': 3 });
    S(gg, 'path', { d: 'M-34,-14 a8,8 0 0 0 16,0 Z', fill: '#c9a233' });
    S(gg, 'path', { d: 'M18,-14 a8,8 0 0 0 16,0 Z', fill: '#c9a233' });
    S(gg, 'rect', { x: -14, y: 20, width: 28, height: 5, rx: 2.5, fill: '#8a7a5e' });
    at(gg, x, y, s); return gg;
  }
  function book(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-26,-16 q13,-6 26,0 q13,-6 26,0 l0,30 q-13,-6 -26,0 q-13,-6 -26,0 Z', fill: '#fdf8ee', stroke: '#cfc4a8', 'stroke-width': 1.6 });
    S(gg, 'line', { x1: 0, y1: -14, x2: 0, y2: 14, stroke: '#cfc4a8', 'stroke-width': 1.4 });
    at(gg, x, y, s); return gg;
  }
  function rug(sv, x, y, w, h, fill) {
    var gg = G(sv);
    K.rr(gg, -w / 2, -h / 2, w, h, 10, fill || '#e7d3f2', '#cdb2df', 1.6);
    for (var i = 0; i < 3; i++) S(gg, 'path', { d: 'M' + (-w / 2 + 14 + i * (w / 3)) + ',' + (-h / 2 + 8) + ' q' + (w / 7) + ',10 0,20', fill: 'none', stroke: '#bfa3d6', 'stroke-width': 2 });
    at(gg, x, y); return gg;
  }
  function check(sv, x, y, a) {
    var gg = G(sv);
    S(gg, 'path', { d: 'M-11,0 l8,10 l16,-20', fill: 'none', stroke: '#2f9e44', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    at(gg, x, y); return gg;
  }

  /* ── ۱. بعد از شام، دور هم ── */
  A.dinner = function (sv) {
    bg(sv, '#fbf6ea'); stage(sv);
    var head = card(sv, 380, 62, 600, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'بعد از شام، همه دور هم نشسته بودند', 15.5, '#8a5a12', 900);
    var floor = Sg(sv, 'rect', { x: 60, y: 356, width: 640, height: 96, fill: '#ecdcbf' });
    var skirting = Sg(sv, 'rect', { x: 60, y: 350, width: 640, height: 8, fill: '#dcc9a6' });
    var rugEl = rug(sv, 380, 410, 340, 62, '#e7d3f2');
    /* تابلو روی دیوار */
    var frame = G(sv);
    K.rr(frame, -146, -60, 292, 120, 10, '#fffdf6', '#c9a233', 3);
    K.rr(frame, -134, -48, 268, 96, 6, '#f4ecd8', '#e2d3ae', 1);
    at(frame, 380, 176);
    var artMsq = mosque(sv, 380, 206, .58);
    var artDome = dome(sv, 380, 186, .55, '#8fc7b1');
    var artM1 = minaret(sv, 322, 226, .45), artM2 = minaret(sv, 438, 226, .45);
    var artLb = text(G(sv), 380, 246, 'مسجدالنّبی', 10.5, '#8a7a5e', 800, { anchor: 'middle' });
    /* مبل و میز */
    var sofa = G(sv);
    K.rr(sofa, -170, -34, 340, 46, 14, '#e8cfa8', '#d3b78b', 1.6);
    K.rr(sofa, -154, -56, 96, 28, 12, '#f3e2c6', '#d9c3a0', 1.2);
    K.rr(sofa, -48, -56, 96, 28, 12, '#f3e2c6', '#d9c3a0', 1.2);
    K.rr(sofa, 58, -56, 96, 28, 12, '#f3e2c6', '#d9c3a0', 1.2);
    at(sofa, 430, 340);
    var table = G(sv);
    K.rr(table, -84, 0, 168, 16, 6, '#c79b6b', '#a8814f', 1.4);
    S(table, 'rect', { x: -70, y: 16, width: 8, height: 30, fill: '#b08a5c' });
    S(table, 'rect', { x: 62, y: 16, width: 8, height: 30, fill: '#b08a5c' });
    S(table, 'ellipse', { cx: -36, cy: -2, rx: 12, ry: 5, fill: '#fdf8ee', stroke: '#ddd2bb', 'stroke-width': 1 });
    S(table, 'circle', { cx: 14, cy: -3, r: 6, fill: '#d94f4f' });
    S(table, 'circle', { cx: 34, cy: 0, r: 5.5, fill: '#f0a41d' });
    S(table, 'circle', { cx: 54, cy: -2, r: 5, fill: '#8fbf6a' });
    at(table, 430, 416);
    /* آدم‌ها */
    var sara = person(sv, 250, 356, 1.25, '#e8845f', '#f4c3ae');
    var mom = person(sv, 340, 352, 1.2, '#7fa88f', '#cfe4d7');
    var dad = person(sv, 500, 352, 1.25, '#6f8fbf', '#dbe6f2');
    var kid = person(sv, 160, 360, 1.0, '#f0c14b', '#f7e2a8');
    var arm = Sg(sv, 'line', { x1: 262, y1: 338, x2: 300, y2: 288, stroke: '#e8845f', 'stroke-width': 7, 'stroke-linecap': 'round' });
    var bubble = speech(sv, 316, 254, 210, 'اینجا کجاست؟', '#ffffff', '#8a5a12', '#f0c14b');
    var lampG = lamp(sv, 640, 214, .8);
    var ans = pill(sv, 380, 466, 'تابلو: مسجدالنّبی', '#f2fbf4', '#1f7a33', 13.5, '#c8e2cf');
    var d = dust(sv, 12, 60, 120, 640, 300, '#fff8e6');
    var st = steam(sv, 3, 250, 344, 46);
    var life = function (t) { d(t, .22); st(t); };
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(floor, P(0, .15, .5)); op(skirting, P(0, .2, .5)); op(rugEl, P(0, .3, .5));
      op(frame, P(0, .38, .5)); op(lampG, P(0, .5, .4));
      up(sofa, 8, P(0, .6, .5)); up(table, 8, P(0, .72, .5));
      up(sara, 8, P(1, .05, .5)); up(kid, 8, P(1, .15, .5));
      op(arm, P(1, .4, .5)); pop(bubble, 316, 254, P(1, .55, .6));
      up(mom, 8, P(1, .75, .5)); up(dad, 8, P(1, .85, .5));
      op(artMsq, P(2, .1, .5)); pop(artDome, 380, 186, P(2, .3, .5));
      pop(artM1, 322, 226, P(2, .45, .5)); pop(artM2, 438, 226, P(2, .5, .5));
      up(artLb, 4, P(2, .7, .4));
      pop(ans, 380, 466, P(3, .2, .6));
    };
  };

  /* ── ۲. اینجا کجاست؟ ── */
  A.where = function (sv) {
    bg(sv, '#eef7f4'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eaf6f1', '#bfe0d5');
    text(head, 0, 0, 'مسجدالنّبی، دومین مسجد مهمّ مسلمانان', 15.5, '#0f6e5f', 900);
    var panel = K.rr(host(sv), 80, 118, 600, 268, 20, K.grad(sv, [['#fdf8ea', 0], ['#f4ecd8', 1]], { vertical: 1 }), '#d9c9a3', 2.4);
    var base = Sg(sv, 'rect', { x: 120, y: 330, width: 520, height: 46, rx: 8, fill: '#e2d3ae' });
    var msq = mosque(sv, 330, 264, 1.0);
    var dm = dome(sv, 330, 242, 1.0, '#8fc7b1');
    var mn1 = minaret(sv, 246, 302, 1.0), mn2 = minaret(sv, 414, 302, 1.0);
    var beam = Sg(sv, 'path', { d: 'M286,132 L374,132 L348,238 L312,238 Z', fill: '#fbf3dc' });
    var plus = pill(sv, 380, 402, 'مسجدالنّبی', '#ffffff', '#0f6e5f', 14, '#bfe0d5');
    var mapG = G(sv);
    K.rr(mapG, -80, -50, 160, 100, 14, '#eaf4ef', '#c3ddce', 10);
    S(mapG, 'path', { d: 'M-58,24 q26,-38 70,-22 q34,12 36,28 q-18,22 -58,17 q-34,-5 -48,-23 Z', fill: '#f2dda6', stroke: '#c9ad6e', 'stroke-width': 1.6 });
    S(mapG, 'circle', { cx: 16, cy: 4, r: 4.5, fill: '#c92a2a' });
    at(mapG, 578, 178);
    var mapLb = pill(sv, 578, 236, 'شهر مدینه', '#fff7e6', '#8a5a12', 11.5, '#e8d3ae');
    var second = pill(sv, 380, 440, 'دومین مسجد مهمّ مسلمانان', '#eef7f9', '#12556e', 13, '#bfdde6');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(panel, P(0, .15, .5)); op(base, P(0, .3, .5));
      op(msq, P(1, .05, .5)); pop(dm, 330, 242, P(1, .2, .6));
      pop(mn1, 246, 302, P(1, .4, .5)); pop(mn2, 414, 302, P(1, .5, .5));
      op(beam, P(1, .7, .5));
      pop(plus, 380, 402, P(2, .1, .6));
      op(mapG, P(2, .35, .5)); up(mapLb, 6, P(2, .6, .4));
      pop(second, 380, 440, P(3, .2, .6));
      op(check(sv, 620, 440, 1), P(4, .2, .4));
    };
  };

  /* ── ۳. مسجدالنّبی، بیرون و درون ── */
  A.prophetmosque = function (sv, o) {
    bg(sv, '#f2f8fb'); stage(sv);
    var life = (function () { var d = dust(sv, 18, 70, 110, 620, 310, '#fff3d0'); return function (t) { d(t, .3); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'مسجدالنّبی: گنبد سبز و مناره‌های بلند', 15.5, '#12556e', 900);
    var sky = K.rr(host(sv), 60, 108, 300, 250, 18, K.grad(sv, [['#d6ecf7', 0], ['#eef7fb', 1]], { vertical: 1 }), '#bcd9e6', 1.6);
    var ground = Sg(sv, 'rect', { x: 60, y: 318, width: 300, height: 40, fill: '#e7ddc6' });
    var msq = mosque(sv, 210, 286, .95);
    var dm = dome(sv, 210, 262, 1.05, '#79b79c');
    var mn1 = minaret(sv, 120, 316, 1.0), mn2 = minaret(sv, 300, 316, 1.0);
    var yard = [0, 1, 2, 3, 4].map(function (i) { return person(sv, 96 + i * 34, 346, .5, i % 2 ? '#7fa88f' : '#6f8fbf', i % 2 ? '#cfe4d7' : '#dbe6f2'); });
    var inner = K.rr(host(sv), 400, 108, 300, 250, 18, K.grad(sv, [['#efe7d4', 0], ['#fbf5e6', 1]], { vertical: 1 }), '#d9cba7', 1.6);
    var arches = [];
    for (var i = 0; i < 4; i++) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-26,40 v-26 a26,26 0 0 1 52,0 v26', fill: 'none', stroke: '#cbb894', 'stroke-width': 3 });
      S(gg, 'rect', { x: -30, y: 40, width: 60, height: 8, fill: '#dac9a4' });
      at(gg, 452 + i * 68, 232 + i * 6, 1 - i * .06);
      arches.push(gg);
    }
    var ceil = Sg(sv, 'path', { d: 'M410,124 q140,26 280,0 l0,-16 q-140,24 -280,0 Z', fill: '#e3d5b2' });
    var chan = lamp(sv, 550, 186, .85);
    var carp = Sg(sv, 'path', { d: 'M420,338 l260,0 l-22,14 l-216,0 Z', fill: '#d9b3c4' });
    var mihrab = Sg(sv, 'path', { d: 'M528,320 v-34 a22,22 0 0 1 44,0 v34 Z', fill: '#e8ddc2', stroke: '#cbb894', 'stroke-width': 2 });
    var lb1 = pill(sv, 210, 384, 'نمای بیرونی', '#ffffff', '#12556e', 12.5, '#c3dbe6');
    var lb2 = pill(sv, 550, 384, 'نمای داخلی', '#ffffff', '#8a5a12', 12.5, '#e8d3ae');
    var a = card(sv, 380, 446, 620, 42, '#f2fbf4', '#c8e2cf');
    text(a, 0, 0, 'پیامبر در همین مسجد نماز می‌خواند و به مردم آموزش می‌داد', 13, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(sky, P(0, .15, .5)); op(ground, P(0, .25, .5));
      op(msq, P(1, .05, .5)); pop(dm, 210, 262, P(1, .2, .6)); pop(mn1, 120, 316, P(1, .4, .5)); pop(mn2, 300, 316, P(1, .5, .5));
      yard.forEach(function (y2, i) { pop(y2, 96 + i * 34, 346, P(1, .65 + i * .06, .4)); });
      up(lb1, 6, P(1, .85, .4));
      op(inner, P(2, .05, .5)); op(ceil, P(2, .2, .5));
      arches.forEach(function (ar, i) { pop(ar, 452 + i * 68, 232 + i * 6, P(2, .3 + i * .1, .5)); });
      op(mihrab, P(2, .55, .4)); op(carp, P(2, .65, .4)); op(chan, P(2, .7, .4)); up(lb2, 6, P(2, .85, .4));
      up(a, 8, P(3, .15, .5));
    };
  };

  /* ── ۴. یثرب، نام قدیم مدینه ── */
  A.yathreb = function (sv, o) {
    bg(sv, '#fdf8ec'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 70, 120, 620, 300, '#fff6e2'); return function (t) { d(t, .28); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 600, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'نام قدیم مدینه: یثرب', 15.5, '#8a5a12', 900);
    var ground = Sg(sv, 'path', { d: 'M60,340 q160,-16 320,0 q160,16 320,0 l0,80 l-640,0 Z', fill: '#f0dda8' });
    var h1 = house(sv, 150, 316, .82), h2 = house(sv, 236, 322, .72), h3 = house(sv, 604, 318, .8);
    var p1 = palm(sv, 320, 330, .95), p2 = palm(sv, 420, 336, .8), p3 = palm(sv, 676, 332, .85);
    var sun = Sg(sv, 'circle', { cx: 640, cy: 156, r: 24, fill: K.grad(sv, [['#ffe08a', 0], ['#f0a41d', 1]], { radial: 1 }) });
    var oldPlate = G(sv);
    K.rr(oldPlate, -110, -34, 220, 68, 14, '#f6ecd2', '#cbb68c', 2.2);
    text(oldPlate, 0, -4, 'یثرب', 26, '#7a6135', 900, { anchor: 'middle' });
    text(oldPlate, 0, 20, 'نام قدیم شهر', 11.5, '#a08a5c', 700, { anchor: 'middle' });
    at(oldPlate, 200, 200);
    var strike = Sg(sv, 'line', { x1: 96, y1: 176, x2: 304, y2: 224, stroke: '#c9a233', 'stroke-width': 4, 'stroke-linecap': 'round' });
    var newPlate = G(sv);
    K.rr(newPlate, -140, -38, 280, 76, 16, K.grad(sv, [['#ffffff', 0], ['#f3fbf7', 1]], { vertical: 1 }), '#8fc7b1', 3);
    text(newPlate, 0, -6, 'مدینةالنّبی', 27, '#0f6e5f', 900, { anchor: 'middle' });
    text(newPlate, 0, 22, 'شهر پیامبر', 12, '#3f8f74', 800, { anchor: 'middle' });
    at(newPlate, 552, 200);
    var arr = arrow(sv, 330, 202, 404, 202, '#c9a233', 3.4, '8 7');
    var dm = dome(sv, 552, 268, .8, '#8fc7b1');
    var ans = pill(sv, 380, 446, 'یثرب ← مدینةالنّبی (شهر پیامبر)', '#f2fbf4', '#1f7a33', 13.5, '#c8e2cf');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(ground, P(0, .2, .5));
      pop(h1, 150, 316, P(0, .35, .5)); pop(h2, 236, 322, P(0, .45, .5)); pop(h3, 604, 318, P(0, .55, .5));
      pop(p1, 320, 330, P(1, .1, .5)); pop(p2, 420, 336, P(1, .2, .5)); pop(p3, 676, 332, P(1, .3, .5));
      op(sun, P(1, .45, .5));
      pop(oldPlate, 200, 200, P(2, .1, .7));
      op(strike, P(2, .6, .5));
      op(arr, P(2, .75, .6));
      pop(newPlate, 552, 200, P(3, .1, .7)); pop(dm, 552, 268, P(3, .5, .5));
      pop(ans, 380, 446, P(4, .2, .6));
    };
  };

  /* ── ۵. هجرت یعنی چه؟ ── */
  A.hijra = function (sv, o) {
    bg(sv, '#f2f8fb'); stage(sv);
    var life = (function () { var d = dust(sv, 18, 60, 110, 640, 320, '#ffe9b0'); return function (t) { d(t, .32); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'هجرت: سفر پیامبر از مکّه به مدینه', 15.5, '#12556e', 900);
    var panel = K.rr(host(sv), 60, 108, 640, 292, 20, K.grad(sv, [['#fdf6e6', 0], ['#f4ead2', 1]], { vertical: 1 }), '#ddcba6', 2);
    var sun = Sg(sv, 'circle', { cx: 640, cy: 152, r: 26, fill: K.grad(sv, [['#ffe08a', 0], ['#f0a41d', 1]], { radial: 1 }) });
    var kb = kaaba(sv, 596, 330, .7);
    var msq = mosque(sv, 176, 300, .72);
    var dm = dome(sv, 176, 282, .7, '#8fc7b1');
    var lmk = pill(sv, 596, 386, 'مکّه', '#f6f3ea', '#6a5a2a', 12.5, '#ddd3b6');
    var lmd = pill(sv, 176, 356, 'مدینه', '#f2fbf4', '#1f7a33', 12.5, '#c8e2cf');
    var path = Sg(sv, 'path', { d: 'M566,314 q-120,-86 -300,-28', fill: 'none', stroke: '#c92a2a', 'stroke-width': 3.6, 'stroke-dasharray': '9 8' });
    var camels = [0, 1, 2].map(function (i) { return camelMini(sv, 320 + i * 74, 316 - i * 12, .7); });
    var dune = Sg(sv, 'path', { d: 'M60,400 q150,-26 300,0 q160,26 340,0 l0,0 l-640,0 Z', fill: '#f0dda8' });
    var ans = pill(sv, 380, 446, 'هجرت: از مکّه به مدینه', '#fdf1e3', '#a9531a', 13.5, '#f0d3b4');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(panel, P(0, .15, .5)); op(dune, P(0, .3, .5));
      op(sun, P(0, .4, .4));
      op(kb, P(1, .1, .5)); up(lmk, 6, P(1, .3, .4));
      op(msq, P(2, .05, .5)); pop(dm, 176, 282, P(2, .25, .5)); up(lmd, 6, P(2, .45, .4));
      op(path, P(3, .05, .9));
      camels.forEach(function (c, i) { pop(c, 320 + i * 74, 316 - i * 12, P(3, .35 + i * .15, .5)); });
      pop(ans, 380, 446, P(4, .2, .6));
    };
  };

  function camelMini(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'ellipse', { cx: 0, cy: 0, rx: 17, ry: 9, fill: '#c99a5b' });
    S(gg, 'path', { d: 'M-11,-4 q5,-9 12,-9 q8,0 11,7', fill: '#c99a5b' });
    S(gg, 'path', { d: 'M13,-5 q8,-1 9,-12 q1,-5 5,-4', fill: 'none', stroke: '#c99a5b', 'stroke-width': 4.6, 'stroke-linecap': 'round' });
    S(gg, 'circle', { cx: 30, cy: -20, r: 4.4, fill: '#c99a5b' });
    [[-11, 6], [-6, 6], [7, 6], [12, 6]].forEach(function (p) {
      S(gg, 'line', { x1: p[0], y1: p[1], x2: p[0], y2: p[1] + 11, stroke: '#c99a5b', 'stroke-width': 2.8, 'stroke-linecap': 'round' });
    });
    at(gg, x, y, s); return gg;
  }

  /* ── ۶. تصمیم شبانهٔ کافران ── */
  A.plot = function (sv) {
    bg(sv, '#e9eef6'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef2fa', '#c8d4ea');
    text(head, 0, 0, 'کافران برای پیامبر نقشه کشیدند', 15.5, '#2b4a7d', 900);
    var night = K.rr(host(sv), 60, 108, 640, 300, 20, K.grad(sv, [['#2f3f63', 0], ['#54628a', 1]], { vertical: 1 }));
    var moon = Sg(sv, 'circle', { cx: 620, cy: 172, r: 26, fill: '#fdf3c9' });
    var moon2 = Sg(sv, 'circle', { cx: 606, cy: 164, r: 22, fill: '#3a4a70' });
    var stars = [0, 1, 2, 3, 4].map(function (i) { return Sg(sv, 'circle', { cx: 120 + i * 96, cy: 140 + (i % 2) * 26, r: 2.2, fill: '#ffe9a3' }); });
    var ground = Sg(sv, 'rect', { x: 60, y: 344, width: 640, height: 64, fill: '#3d4a6b' });
    var hs = house(sv, 380, 316, 1.0, '#7d5a63');
    var win = Sg(sv, 'rect', { x: 366, y: 296, width: 28, height: 24, rx: 3, fill: '#ffe9a3' });
    var men = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-13,24 q0,-20 13,-20 q13,0 13,20 Z', fill: '#2b3550' });
      S(gg, 'circle', { cx: 0, cy: -12, r: 8, fill: '#2b3550' });
      at(gg, 150 + i * 44, 344, .95); return gg;
    });
    var lampG = lamp(sv, 132, 320, .5);
    var plan = speech(sv, 196, 262, 190, 'نقشهٔ شبانه', '#fdf3c9', '#2b3550', '#c9a233');
    var light = Sg(sv, 'path', { d: 'M300,108 L460,108 L410,286 L350,286 Z', fill: '#ffe9a3', opacity: .18 });
    var shield = G(sv);
    S(shield, 'path', { d: 'M0,-34 L30,-22 L30,10 q0,26 -30,38 q-30,-12 -30,-38 L0,-34 Z', fill: '#e8f4ee', stroke: '#3f8f74', 'stroke-width': 2.4 });
    S(shield, 'path', { d: 'M-11,2 l8,9 l16,-19', fill: 'none', stroke: '#2f9e44', 'stroke-width': 4, 'stroke-linecap': 'round' });
    at(shield, 380, 230);
    var ans = pill(sv, 380, 446, 'نقشهٔ کافران، نقش بر آب شد', '#fdf1e3', '#a9531a', 13.5, '#f0d3b4');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#dfe8f6'); return function (t) { d(t, .22); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(night, P(0, .15, .5)); op(moon, P(0, .3, .4)); op(moon2, P(0, .34, .4));
      stars.forEach(function (s, i) { op(s, P(0, .4 + i * .06, .4)); });
      op(ground, P(0, .6, .5)); up(hs, 8, P(0, .7, .5)); op(win, P(0, .85, .4));
      men.forEach(function (m, i) { pop(m, 150 + i * 44, 344, P(1, .1 + i * .12, .5)); });
      op(lampG, P(1, .4, .4)); pop(plan, 196, 262, P(1, .55, .6));
      op(light, P(2, .1, .7)); pop(shield, 380, 230, P(3, .2, .6));
      pop(ans, 380, 446, P(4, .2, .6));
    };
  };

  /* ── ۷. علی (ع) در بستر پیامبر ── */
  A.bed = function (sv, o) {
    bg(sv, '#eef1f8'); stage(sv);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#dfe8f6'); return function (t) { d(t, .22); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 640, 42, '#eef2fa', '#c8d4ea');
    text(head, 0, 0, 'حضرت علی (ع) در بستر پیامبر خوابید', 15.5, '#2b4a7d', 900);
    var room = K.rr(host(sv), 60, 108, 640, 300, 20, K.grad(sv, [['#f7f3ea', 0], ['#efe9dc', 1]], { vertical: 1 }), '#ddd3bf', 2);
    var floor = Sg(sv, 'rect', { x: 60, y: 344, width: 640, height: 64, fill: '#e3d8c2' });
    var win = G(sv);
    K.rr(win, -46, -46, 92, 92, 10, '#2f3f63', '#c9bfa4', 3);
    S(win, 'circle', { cx: 12, cy: -14, r: 18, fill: '#fdf3c9' });
    S(win, 'circle', { cx: 2, cy: -20, r: 15, fill: '#2f3f63' });
    at(win, 168, 196);
    var bed = G(sv);
    K.rr(bed, -140, -12, 280, 62, 12, '#e8d6b6', '#cbae83', 2);
    K.rr(bed, -132, 34, 264, 16, 8, '#c9a97c');
    K.rr(bed, -152, -46, 34, 96, 12, '#dcc39c', '#c0a274', 1.6);
    at(bed, 452, 300);
    var pillow = Sg(sv, 'rect', { x: 330, y: 244, width: 50, height: 26, rx: 12, fill: '#f6efe0', stroke: '#d9cfb4', 'stroke-width': 1.4 });
    var blanket = Sg(sv, 'path', { d: 'M372,258 q46,-8 86,6 q10,4 10,14 l0,26 q0,10 -12,10 l-158,0 q-10,0 -10,-10 l0,-24 q0,-12 12,-14 q36,-8 72,-8 Z', fill: '#8fb7a6', stroke: '#5f8f7c', 'stroke-width': 1.6 });
    var sleeper = Sg(sv, 'circle', { cx: 356, cy: 262, r: 15, fill: '#f2d6bd' });
    var cap = Sg(sv, 'path', { d: 'M340,256 q0,-16 16,-16 q16,0 16,16 q-16,-7 -32,0 Z', fill: '#d7e6df' });
    var cloak = G(sv);
    S(cloak, 'path', { d: 'M0,-26 q22,4 22,30 q0,26 -22,26 q-22,0 -22,-26 q0,-26 22,-30 Z', fill: '#5f8fbf', stroke: '#3f6f9f', 'stroke-width': 1.6 });
    S(cloak, 'line', { x1: 0, y1: -26, x2: 0, y2: 26, stroke: '#3f6f9f', 'stroke-width': 1.4 });
    S(cloak, 'path', { d: 'M-16,-26 q16,-12 32,0', fill: 'none', stroke: '#b9ae9c', 'stroke-width': 2 });
    at(cloak, 626, 216, .85);
    var steps = [0, 1, 2].map(function (i) { return Sg(sv, 'ellipse', { cx: 596 + i * 22, cy: 372 - i * 8, rx: 7, ry: 3.4, fill: '#cbb894' }); });
    var moonPath = arrow(sv, 566, 214, 668, 200, '#c9a233', 2.6, '7 6');
    var l1 = pill(sv, 452, 214, 'بستر پیامبر', '#ffffff', '#2b4a7d', 12, '#c8d4ea');
    var l2 = pill(sv, 626, 296, 'ردای پیامبر', '#eef7f9', '#12556e', 11.5, '#bfdde6');
    var ans = pill(sv, 380, 446, 'علی (ع) در بستر؛ پیامبر در راه مدینه', '#f2fbf4', '#1f7a33', 13, '#c8e2cf');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(room, P(0, .15, .5)); op(floor, P(0, .3, .5)); op(win, P(0, .45, .4));
      up(bed, 8, P(0, .6, .5));
      op(pillow, P(1, .1, .4)); op(blanket, P(1, .25, .5)); pop(sleeper, 356, 262, P(1, .45, .5)); op(cap, P(1, .6, .4));
      up(l1, 6, P(1, .6, .4));
      op(cloak, P(2, .1, .5)); pop(l2, 626, 296, P(2, .45, .4));
      op(moonPath, P(2, .6, .6)); steps.forEach(function (s, i) { op(s, P(2, .75 + i * .06, .4)); });
      pop(ans, 380, 446, P(3, .2, .6));
    };
  };

  /* ── ۸. استقبال مردم مدینه ── */
  A.welcome = function (sv) {
    bg(sv, '#fbf7ea'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'استقبال گرم مردم مدینه از پیامبر', 15.5, '#8a5a12', 900);
    var sky = Sg(sv, 'rect', { x: 60, y: 108, width: 640, height: 200, fill: K.grad(sv, [['#cfe6f5', 0], ['#f4f9fc', 1]], { vertical: 1 }) });
    var ground = Sg(sv, 'path', { d: 'M60,308 q160,-16 320,0 q160,16 320,0 l0,116 l-640,0 Z', fill: '#f0dda8' });
    var bt = bunting(sv, 80, 680, 148);
    var gate = G(sv);
    S(gate, 'path', { d: 'M-66,44 v-44 a66,66 0 0 1 132,0 v44 Z', fill: '#f6efdd', stroke: '#cfc4a8', 'stroke-width': 2 });
    S(gate, 'path', { d: 'M-24,44 v-30 a24,24 0 0 1 48,0 v30 Z', fill: '#e2d3ae' });
    S(gate, 'circle', { cx: 40, cy: -40, r: 0 });
    at(gate, 380, 300, .92);
    var msq = mosque(sv, 620, 268, .58);
    var dm = dome(sv, 620, 252, .55, '#8fc7b1');
    var palms = [palm(sv, 110, 330, .9), palm(sv, 176, 342, .75), palm(sv, 664, 330, .85)];
    var crowd = [], i;
    for (i = 0; i < 7; i++) crowd.push(person(sv, 150 + i * 74, 372 - (i % 2) * 10, .9, i % 2 ? '#5f8fbf' : '#7fa88f', i % 2 ? '#cfe0ef' : '#cfe4d7'));
    var kids = [0, 1, 2].map(function (k) { return person(sv, 236 + k * 58, 418, .6, '#e8845f', '#f4c3ae'); });
    var cm = camelMini(sv, 604, 396, .8);
    var sun = Sg(sv, 'circle', { cx: 130, cy: 168, r: 22, fill: K.grad(sv, [['#ffe08a', 0], ['#f0a41d', 1]], { radial: 1 }) });
    var ans = pill(sv, 380, 462, 'مدینه: شهر پیامبر و پناهگاه مسلمانان', '#f2fbf4', '#1f7a33', 13, '#c8e2cf');
    var pt = petals(sv, 16, 80, 112, 600, 262);
    var life = function (t) { pt(t); };
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(sky, P(0, .15, .5)); op(sun, P(0, .3, .4)); op(ground, P(0, .35, .5));
      op(bt, P(0, .5, .5)); pop(gate, 380, 300, P(0, .65, .6));
      op(msq, P(1, .1, .5)); pop(dm, 620, 252, P(1, .3, .5));
      palms.forEach(function (p, k) { pop(p, 0, 0, P(1, .45 + k * .1, .5)); });
      crowd.forEach(function (c, k) { pop(c, 150 + k * 74, 372 - (k % 2) * 10, P(2, .1 + k * .08, .5)); });
      kids.forEach(function (k2, k) { pop(k2, 236 + k * 58, 418, P(2, .7 + k * .08, .5)); });
      pop(cm, 604, 396, P(3, .2, .5));
      pop(ans, 380, 462, P(4, .2, .6));
    };
  };

  /* ── ۹. مبدأ تاریخ مسلمانان ── */
  A.calendar = function (sv) {
    bg(sv, '#f2f8fb'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'هجرت، مبدأ تاریخ مسلمانان', 15.5, '#12556e', 900);
    var cal = G(sv);
    K.rr(cal, -156, -92, 312, 196, 16, K.grad(sv, [['#ffffff', 0], ['#f7fbf9', 1]], { vertical: 1 }), '#bfd8d0', 2.4);
    K.rr(cal, -156, -92, 312, 42, 16, '#0f6e5f');
    S(cal, 'rect', { x: -156, y: -62, width: 312, height: 12, fill: '#0f6e5f' });
    text(cal, 0, -62, 'تقویم هجری شمسی', 14.5, '#ffffff', 900, { anchor: 'middle' });
    text(cal, 0, 6, '۱۴۰۰', 44, '#0f6e5f', 900, { anchor: 'middle' });
    text(cal, 0, 40, 'هجری شمسی', 13, '#6b8a7f', 800, { anchor: 'middle' });
    at(cal, 250, 226);
    var pin = G(sv);
    S(pin, 'path', { d: 'M0,0 q-14,-16 -14,-28 a14,14 0 0 1 28,0 q0,12 -14,28 Z', fill: '#c92a2a' });
    S(pin, 'circle', { cx: 0, cy: -28, r: 5.4, fill: '#fff' });
    at(pin, 250, 160);
    var line = Sg(sv, 'rect', { x: 112, y: 366, width: 536, height: 6, rx: 3, fill: '#dbe8e3' });
    var lineOn = Sg(sv, 'rect', { x: 112, y: 366, width: 0, height: 6, rx: 3, fill: '#3f8f74' });
    lineOn.setAttribute('data-anim', 'grow');
    var t0 = pill(sv, 118, 402, 'هجرت', '#fdf1e3', '#a9531a', 12, '#f0d3b4');
    var t1 = pill(sv, 642, 402, 'امروز', '#eef7f9', '#12556e', 12, '#bfdde6');
    var marks = [0, 1, 2, 3, 4, 5].map(function (i) {
      return Sg(sv, 'line', { x1: 112 + i * 107, y1: 356, x2: 112 + i * 107, y2: 380, stroke: '#bcd4cb', 'stroke-width': 2 });
    });
    var ans = pill(sv, 380, 448, 'سال هجری = چند سال از هجرت پیامبر', '#f2fbf4', '#1f7a33', 13, '#c8e2cf');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      pop(cal, 250, 226, P(1, .1, .8));
      pop(pin, 250, 156, P(1, .5, .5));
      op(line, P(2, .1, .5)); marks.forEach(function (m, i) { op(m, P(2, .2 + i * .08, .4)); });
      lineOn.setAttribute('width', (P(2, .5, 1.1) * 536).toFixed(1));
      pop(t0, 118, 402, P(3, .1, .5)); pop(t1, 642, 402, P(3, .3, .5));
      pop(ans, 380, 448, P(4, .2, .6));
    };
  };

  /* ── ۱۰. چند قرن گذشته است؟ ── */
  A.century = function (sv) {
    bg(sv, '#fbf7ee'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'هر قرن صد سال؛ چند قرن از هجرت گذشته؟', 15.5, '#8a5a12', 900);
    var qs = [
      ['۱', 'سال تولّد من', '#eef7f9', '#12556e', '#bfdde6'],
      ['۲', 'امسال', '#f2fbf4', '#1f7a33', '#c8e2cf'],
      ['۳', 'هر قرن = ۱۰۰ سال', '#fff7e6', '#8a5a12', '#e8d3ae']
    ].map(function (q, i) {
      var gg = G(sv);
      K.rr(gg, -150, -30, 300, 60, 14, '#ffffff', q[4], 1.8);
      S(gg, 'circle', { cx: -124, cy: 0, r: 15, fill: q[2], stroke: q[4], 'stroke-width': 1.4 });
      text(gg, -124, 6, q[0], 14, q[3], 900, { anchor: 'middle' });
      text(gg, 12, 6, q[1], 14, q[3], 900, { anchor: 'middle' });
      at(gg, 214, 152 + i * 82); return gg;
    });
    var blocks = [];
    for (var i = 0; i < 14; i++) {
      blocks.push(pill(sv, 424 + (i % 7) * 38, 168 + Math.floor(i / 7) * 48, '۱۰۰', '#f2fbf4', '#1f7a33', 9, '#c8e2cf'));
    }
    var bigG = G(sv);
    text(bigG, 0, 0, '۱۴', 50, '#0f6e5f', 900, { anchor: 'middle' });
    text(bigG, 0, 30, 'قرن', 15, '#6b8a7f', 800, { anchor: 'middle' });
    at(bigG, 470, 296);
    var note = card(sv, 380, 378, 630, 52, '#ffffff', '#e2ddd2');
    text(note, 0, 0, 'یک قرن صد سال است؛ پس حدود ۱۴ قرن از هجرت پیامبر گذشته است', 12.5, '#33413c', 900);
    var ans = pill(sv, 380, 448, 'هر قرن = ۱۰۰ سال', '#eef7f9', '#12556e', 12.5, '#bfdde6');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      pop(qs[0], 214, 152, P(1, .1, .6));
      blocks.forEach(function (b, i) { pop(b, 424 + (i % 7) * 38, 168 + Math.floor(i / 7) * 48, P(2, .05 + i * .05, .4)); });
      pop(qs[1], 214, 234, P(3, .1, .6));
      pop(qs[2], 214, 316, P(4, .1, .6));
      pop(bigG, 470, 296, P(4, .45, .7));
      up(note, 8, P(5, .1, .5));
      pop(ans, 380, 448, P(5, .5, .5));
    };
  };

  /* ── ۱۱. نخستین کار در مدینه ── */
  A.firstworks = function (sv, o) {
    bg(sv, '#eef7f1'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 70, 120, 620, 300, '#fff3d0'); return function (t) { d(t, .28); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#eaf6f1', '#bfe0d5');
    text(head, 0, 0, 'نخستین کار پیامبر در مدینه', 15.5, '#0f6e5f', 900);
    var step1 = G(sv);
    K.rr(step1, -96, -74, 192, 148, 18, '#ffffff', '#bfe0d5', 2);
    S(step1, 'circle', { cx: -66, cy: -46, r: 16, fill: '#eaf6f1', stroke: '#bfe0d5', 'stroke-width': 1.4 });
    text(step1, -66, -40, '۱', 15, '#0f6e5f', 900, { anchor: 'middle' });
    at(step1, 210, 250);
    var msq1 = mosque(sv, 210, 268, .62);
    var dm1 = dome(sv, 210, 252, .58, '#8fc7b1');
    var lb1 = text(G(sv), 210, 348, 'ساختن مسجد', 14, '#0f6e5f', 900, { anchor: 'middle' });
    var step2 = G(sv);
    K.rr(step2, -96, -74, 192, 148, 18, '#ffffff', '#e8d3ae', 2);
    S(step2, 'circle', { cx: -66, cy: -46, r: 16, fill: '#fff7e6', stroke: '#e8d3ae', 'stroke-width': 1.4 });
    text(step2, -66, -40, '۲', 15, '#8a5a12', 900, { anchor: 'middle' });
    at(step2, 550, 250);
    var pol = G(sv);
    S(pol, 'line', { x1: 0, y1: 26, x2: 0, y2: -34, stroke: '#8a6f4d', 'stroke-width': 3 });
    S(pol, 'path', { d: 'M0,-34 L44,-24 L0,-14 Z', fill: '#2f9e44' });
    at(pol, 550, 274);
    var sc = G(sv);
    K.rr(sc, -34, -22, 68, 44, 6, '#f7efdb', '#c9b48a', 1.6);
    for (var i = 0; i < 3; i++) S(sc, 'line', { x1: -24, y1: -10 + i * 12, x2: 24, y2: -10 + i * 12, stroke: '#b9a77f', 'stroke-width': 1.6 });
    at(sc, 596, 300, .8);
    var lb2 = text(G(sv), 550, 348, 'حکومت اسلامی', 14, '#8a5a12', 900, { anchor: 'middle' });
    var arr = arrow(sv, 320, 250, 436, 250, '#c9a233', 3.4, '8 7');
    var ans = card(sv, 380, 424, 620, 52, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'مسجد، مرکز زندگی مسلمانان شد', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      pop(step1, 210, 250, P(0, .2, .7)); op(msq1, P(0, .5, .5)); pop(dm1, 210, 252, P(0, .65, .5));
      up(lb1, 6, P(0, .8, .4));
      pop(step2, 550, 250, P(1, .1, .7)); op(pol, P(1, .5, .5)); op(sc, P(1, .65, .4));
      up(lb2, 6, P(1, .8, .4));
      op(arr, P(1, .9, .5));
      up(ans, 8, P(2, .2, .5));
      op(check(sv, 668, 196, 1), P(3, .2, .4));
    };
  };

  /* ── ۱۲. مسجد، خانهٔ همهٔ کارها ── */
  A.mosqueworks = function (sv, o) {
    bg(sv, '#fbf7ee'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 70, 120, 620, 300, '#fff3d0'); return function (t) { d(t, .28); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'مسجد در آن روزگار، خانهٔ همهٔ کارها بود', 15.5, '#8a5a12', 900);
    var center = G(sv);
    S(center, 'circle', { cx: 0, cy: 0, r: 74, fill: '#f3fbf7', stroke: '#bfe0d5', 'stroke-width': 2 });
    at(center, 380, 268);
    var msq = mosque(sv, 380, 282, .62);
    var dm = dome(sv, 380, 262, .58, '#8fc7b1');
    var items = [
      { t: 'عبادت', x: 168, y: 168, fill: '#eef7f9', ink: '#12556e', stroke: '#bfdde6' },
      { t: 'آموزش', x: 592, y: 168, fill: '#f2fbf4', ink: '#1f7a33', stroke: '#c8e2cf' },
      { t: 'داوری', x: 168, y: 366, fill: '#fff7e6', ink: '#8a5a12', stroke: '#e8d3ae' },
      { t: 'مشورت', x: 592, y: 366, fill: '#f6f0fa', ink: '#6b3f8f', stroke: '#ddc9ec' }
    ];
    var boxes = items.map(function (it) {
      var gg = G(sv);
      K.rr(gg, -66, -30, 132, 60, 14, it.fill, it.stroke, 1.8);
      text(gg, 0, 7, it.t, 14, it.ink, 900, { anchor: 'middle' });
      at(gg, it.x, it.y); return gg;
    });
    var links = items.map(function (it) { return arrow(sv, it.x + (it.x < 380 ? 74 : -74), it.y + (it.y < 268 ? 22 : -22), 380 + (it.x < 380 ? -78 : 78), 268 + (it.y < 268 ? -40 : 40), '#c9b48a', 2, '6 6'); });
    var pr = G(sv);
    S(pr, 'path', { d: 'M-14,14 v-16 a14,14 0 0 1 28,0 v16 Z', fill: '#e8f4fb', stroke: '#12556e', 'stroke-width': 1.6 });
    S(pr, 'line', { x1: -16, y1: 14, x2: 16, y2: 14, stroke: '#12556e', 'stroke-width': 2 });
    at(pr, 168, 336);
    var bk = book(sv, 592, 168, .5);
    var scl = scales(sv, 168, 366, .55);
    var group = [0, 1, 2].map(function (i) { return person(sv, 566 + i * 26, 366, .42, '#7fa88f', '#cfe4d7'); });
    var ans = pill(sv, 380, 452, 'عبادت · آموزش · داوری · مشورت', '#ffffff', '#33413c', 13.5, '#e2ddd2');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      pop(center, 380, 268, P(0, .2, .7)); op(msq, P(0, .5, .5)); pop(dm, 380, 262, P(0, .65, .5));
      pop(boxes[0], 168, 168, P(1, .1, .6)); op(bk, P(2, .1, .4));
      pop(boxes[1], 592, 168, P(2, .1, .6));
      pop(boxes[2], 168, 366, P(3, .1, .6)); op(scl, P(3, .2, .4)); op(pr, P(3, .1, .4));
      pop(boxes[3], 592, 366, P(3, .4, .6));
      group.forEach(function (g2, i) { pop(g2, 566 + i * 26, 366, P(3, .6 + i * .08, .4)); });
      links.forEach(function (l, i) { op(l, P(4, .1 + i * .1, .5)); });
      pop(ans, 380, 452, P(4, .55, .6));
    };
  };

  /* ── ۱۳. جنگ‌های پیامبر ── */
  A.battles = function (sv) {
    bg(sv, '#f4f2ee'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef2fa', '#c8d4ea');
    text(head, 0, 0, 'مهم‌ترین جنگ‌های پیامبر: بدر، احد، خندق', 15.5, '#2b4a7d', 900);
    var data = [
      ['بدر', '#eef7f9', '#12556e', '#bfdde6', 168],
      ['احد', '#f2fbf4', '#1f7a33', '#c8e2cf', 380],
      ['خندق (احزاب)', '#fff7e6', '#8a5a12', '#e8d3ae', 592]
    ];
    var cards = data.map(function (d) {
      var gg = G(sv);
      K.rr(gg, -86, -60, 172, 132, 16, d[1], d[3], 1.8);
      text(gg, 0, 52, d[0], 14, d[2], 900, { anchor: 'middle' });
      at(gg, d[4], 268); return gg;
    });
    var mt1 = G(sv);
    S(mt1, 'path', { d: 'M-52,26 L0,-32 L52,26 Z', fill: '#c9b49c', stroke: '#a18c76', 'stroke-width': 1.4 });
    at(mt1, 168, 250);
    var mt2 = G(sv);
    S(mt2, 'path', { d: 'M-56,26 q28,-58 56,0 Z', fill: '#b8c9a5', stroke: '#94a983', 'stroke-width': 1.4 });
    S(mt2, 'path', { d: 'M-20,26 q20,-40 40,0 Z', fill: '#c9d8b6' });
    at(mt2, 380, 250);
    var tr = G(sv);
    S(tr, 'path', { d: 'M-58,20 l24,-16 l24,16 l24,-16 l24,16', fill: 'none', stroke: '#a9946f', 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(tr, 'rect', { x: -58, y: 20, width: 116, height: 10, rx: 3, fill: '#c9b48a' });
    at(tr, 592, 244);
    var shield = G(sv);
    S(shield, 'path', { d: 'M0,-30 L26,-19 L26,9 q0,23 -26,33 q-26,-10 -26,-33 L0,-30 Z', fill: '#eef2fa', stroke: '#2b4a7d', 'stroke-width': 2.2 });
    at(shield, 380, 150, .8);
    var note = pill(sv, 380, 388, 'دفاع از دین و مسلمانان', '#ffffff', '#2b4a7d', 12.5, '#c8d4ea');
    var ans = card(sv, 380, 440, 620, 48, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'جنگ‌های پیامبر برای دفاع بود، نه کشورگشایی', 12.5, '#33413c', 900);
    var life = (function () { var d = dust(sv, 14, 60, 200, 640, 230, '#fff3d4'); return function (t) { d(t, .3); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      pop(cards[0], 168, 268, P(1, .1, .6)); op(mt1, P(1, .35, .5));
      pop(cards[1], 380, 268, P(2, .1, .6)); op(mt2, P(2, .35, .5));
      pop(cards[2], 592, 268, P(3, .1, .6)); op(tr, P(3, .35, .5));
      pop(shield, 380, 150, P(1, .6, .5)); pop(note, 380, 388, P(4, .2, .5));
      up(ans, 8, P(5, .1, .5));
    };
  };

  /* ── ۱۴. جهاد در راه خدا ── */
  A.jihad = function (sv) {
    bg(sv, '#f2f8f4'); stage(sv);
    var head = card(sv, 380, 62, 640, 42, '#eaf6f1', '#bfe0d5');
    text(head, 0, 0, 'جهاد در راه خدا: دفاع از دین و مسلمانان', 15.5, '#0f6e5f', 900);
    var shield = G(sv);
    S(shield, 'path', { d: 'M0,-88 L54,-56 L54,26 q0,64 -54,92 q-54,-28 -54,-92 L0,-88 Z', fill: K.grad(sv, [['#ffffff', 0], ['#eaf6f1', 1]], { vertical: 1 }), stroke: '#3f8f74', 'stroke-width': 3 });
    S(shield, 'path', { d: 'M0,-56 L32,-38 L32,18 q0,42 -32,62 q-32,-20 -32,-62 L0,-56 Z', fill: '#f3fbf7', stroke: '#bfe0d5', 'stroke-width': 1.6 });
    at(shield, 300, 282);
    var dm = dome(sv, 300, 268, 1.0, '#8fc7b1');
    var fam = [0, 1, 2].map(function (i) { return person(sv, 512 + i * 50, 356, 1.15, i === 1 ? '#d98aa0' : '#5f8fbf', i === 1 ? '#e7b6c6' : '#cfe0ef'); });
    var heart = G(sv);
    S(heart, 'path', { d: 'M0,20 q-30,-24 -18,-38 q10,-12 18,2 q8,-14 18,-2 q12,14 -18,38 Z', fill: '#e8845f' });
    at(heart, 540, 268, .75);
    var no = card(sv, 380, 402, 620, 50, '#ffffff', '#e2ddd2');
    text(no, 0, 0, 'جنگ برای دفاع از خود، دین و خانواده بود', 13, '#33413c', 900);
    var ans = pill(sv, 380, 452, 'جهاد: دفاع، نه کشورگشایی', '#eef7f9', '#12556e', 12.5, '#bfdde6');
    var arr = arrow(sv, 386, 300, 474, 320, '#c9a233', 2.6, '7 6');
    var life = (function () { var d = dust(sv, 14, 60, 200, 640, 230, '#fff3d4'); return function (t) { d(t, .3); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      pop(shield, 300, 282, P(0, .2, .8)); pop(dm, 300, 268, P(0, .6, .5));
      fam.forEach(function (f, i) { pop(f, 512 + i * 50, 356, P(1, .15 + i * .12, .5)); });
      pop(heart, 540, 268, P(1, .6, .5));
      op(arr, P(2, .1, .5));
      up(no, 8, P(3, .15, .5)); pop(ans, 380, 452, P(4, .2, .6));
    };
  };

  /* ── ۱۵. فتح مکّه بدون جنگ ── */
  A.conquest = function (sv) {
    bg(sv, '#f2f8fb'); stage(sv);
    var head = card(sv, 380, 62, 640, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'فتح مکّه: بدون جنگ و کشتار', 15.5, '#12556e', 900);
    var panel = K.rr(host(sv), 60, 108, 640, 280, 20, K.grad(sv, [['#fdf6e6', 0], ['#f2e6cc', 1]], { vertical: 1 }), '#ddcba6', 2);
    var dune = Sg(sv, 'path', { d: 'M60,330 q160,-22 320,0 q160,22 320,0 l0,58 l-640,0 Z', fill: '#efdcab' });
    var gate = G(sv);
    S(gate, 'path', { d: 'M-62,40 v-40 a62,62 0 0 1 124,0 v40 Z', fill: '#f3ead4', stroke: '#cfc4a8', 'stroke-width': 2 });
    S(gate, 'path', { d: 'M-20,40 v-26 a20,20 0 0 1 40,0 v26 Z', fill: '#e6d8b6' });
    at(gate, 600, 300, .95);
    var kb = kaaba(sv, 600, 336, .52);
    var kmk = pill(sv, 600, 382, 'مکّه', '#f6f3ea', '#6a5a2a', 12, '#ddd3b6');
    var banner = G(sv);
    S(banner, 'line', { x1: 0, y1: 30, x2: 0, y2: -46, stroke: '#8a6f4d', 'stroke-width': 3 });
    S(banner, 'path', { d: 'M0,-46 L52,-32 L0,-18 Z', fill: '#2f9e44' });
    at(banner, 162, 320);
    var crowd = [];
    for (var i = 0; i < 7; i++) crowd.push(person(sv, 116 + i * 40, 342 - (i % 2) * 8, .85, i % 3 ? '#7fa88f' : '#5f8fbf', i % 3 ? '#cfe4d7' : '#cfe0ef'));
    var path = arrow(sv, 300, 300, 486, 300, '#c92a2a', 3.4, '9 7');
    var flag = G(sv);
    S(flag, 'line', { x1: 0, y1: 26, x2: 0, y2: -30, stroke: '#8a6f4d', 'stroke-width': 2.6 });
    S(flag, 'path', { d: 'M0,-30 q20,8 34,0 l0,20 q-14,8 -34,0 Z', fill: '#ffffff', stroke: '#cfc4a8', 'stroke-width': 1.2 });
    at(flag, 482, 186);
    var wave = [0, 1, 2].map(function (i) { return Sg(sv, 'path', { d: 'M-16,' + (-14 + i * 12) + ' q16,-10 32,0', fill: 'none', stroke: '#c9a233', 'stroke-width': 2.4 }); });
    var ans = pill(sv, 380, 424, 'فتح مکّه: بدون جنگ و کشتار', '#f2fbf4', '#1f7a33', 13, '#c8e2cf');
    var life = (function () { var d = dust(sv, 14, 60, 180, 640, 250, '#fff3d4'); return function (t) { d(t, .3); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(panel, P(0, .15, .5)); op(dune, P(0, .3, .5));
      pop(gate, 600, 300, P(0, .5, .6)); op(kb, P(0, .7, .5)); up(kmk, 6, P(0, .85, .4));
      op(banner, P(1, .1, .5));
      crowd.forEach(function (c, k) { pop(c, 116 + k * 40, 342 - (k % 2) * 8, P(2, .05 + k * .07, .5)); });
      op(path, P(2, .7, .6));
      pop(flag, 482, 186, P(3, .2, .6)); wave.forEach(function (w, i) { pop(w, 482, 186 + i * 12, P(3, .5 + i * .1, .4)); });
      pop(ans, 380, 424, P(4, .2, .6));
    };
  };

  /* ── ۱۶. پس از فتح مکّه ── */
  A.idols = function (sv) {
    bg(sv, '#fbf7ee'); stage(sv);
    var head = card(sv, 380, 62, 640, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'خانهٔ کعبه از بت‌ها پاک شد', 15.5, '#8a5a12', 900);
    var panel = K.rr(host(sv), 60, 108, 640, 290, 20, K.grad(sv, [['#f7f2e6', 0], ['#efe6d0', 1]], { vertical: 1 }), '#ddd0b2', 2);
    var ground = Sg(sv, 'rect', { x: 60, y: 356, width: 640, height: 42, fill: '#e6d8b6' });
    var kb = kaaba(sv, 380, 300, 1.5);
    var idols = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-14,22 v-30 q14,-14 28,0 v30 Z', fill: '#c9bda2', stroke: '#a89a7d', 'stroke-width': 1.2 });
      S(gg, 'circle', { cx: 0, cy: -18, r: 5, fill: '#a89a7d' });
      at(gg, 250 + i * 36, 330, .9); return gg;
    });
    var shards = [0, 1, 2, 3, 4, 5].map(function (i) {
      return Sg(sv, 'path', { d: 'M0,0 l7,4 l-3,7 Z', fill: '#c9bda2', opacity: .9 });
    });
    var waves = [0, 1, 2].map(function (i) {
      return Sg(sv, 'path', { d: 'M-24,' + (i * 14) + ' q24,-14 48,0', fill: 'none', stroke: '#3f8f74', 'stroke-width': 3, opacity: .8 });
    });
    var muezzin = person(sv, 380, 196, .7, '#5f8fbf', '#dbe6f2');
    var glow = Sg(sv, 'ellipse', { cx: 380, cy: 356, rx: 190, ry: 44, fill: '#f7ecc6' });
    try { host(sv).insertBefore(glow, kb); } catch (e) {}
    var ans = pill(sv, 380, 424, 'بت‌ها شکست؛ اذان بر بام کعبه', '#f2fbf4', '#1f7a33', 13, '#c8e2cf');
    var note = card(sv, 380, 460, 600, 34, '#ffffff', '#e2ddd2', 1.4, 12);
    text(note, 0, 0, 'خانهٔ خدا از بت‌ها پاک شد', 11.5, '#33413c', 800);
    var life = (function () { var d = dust(sv, 12, 60, 140, 640, 280, '#fff6e2'); return function (t) { d(t, .26); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(panel, P(0, .15, .5)); op(ground, P(0, .3, .5));
      pop(kb, 380, 300, P(0, .45, .8));
      idols.forEach(function (o, i) { pop(o, 250 + i * 36, 330, P(1, .05 + i * .1, .5)); });
      idols.forEach(function (o, i) { o.setAttribute('opacity', (1 - P(1, .65 + i * .06, .5)).toFixed(2)); });
      shards.forEach(function (s, i) { pop(s, 210 + i * 26, 300 + (i % 3) * 16, P(1, .8 + i * .03, .3)); });
      pop(muezzin, 380, 196, P(2, .1, .5));
      waves.forEach(function (w, i) { op(w, P(2, .4 + i * .12, .4)); });
      op(glow, P(3, .1, .6));
      pop(ans, 380, 424, P(3, .4, .6)); up(note, 6, P(3, .7, .4));
    };
  };

  /* ── ۱۷. رحلت پیامبر ── */
  A.passing = function (sv) {
    bg(sv, '#f2f4f8'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef2fa', '#c8d4ea');
    text(head, 0, 0, 'رحلت پیامبر در ۶۳ سالگی، در مدینه', 15.5, '#2b4a7d', 900);
    var panel = K.rr(host(sv), 60, 108, 640, 288, 20, K.grad(sv, [['#e8eef9', 0], ['#f7faff', 1]], { vertical: 1 }), '#c8d4ea', 2);
    var msq = mosque(sv, 380, 300, .9);
    var dm = dome(sv, 380, 276, .95, '#8fc7b1');
    var mn1 = minaret(sv, 300, 320, .9), mn2 = minaret(sv, 460, 320, .9);
    var badge = G(sv);
    S(badge, 'circle', { cx: 0, cy: 0, r: 44, fill: '#ffffff', stroke: '#c9a233', 'stroke-width': 3 });
    text(badge, 0, -4, '۶۳', 30, '#0f6e5f', 900, { anchor: 'middle' });
    text(badge, 0, 20, 'سالگی', 11, '#8a7a5e', 800, { anchor: 'middle' });
    at(badge, 178, 190);
    var stars = [0, 1, 2, 3, 4].map(function (i) { return star(sv, 520 + i * 34, 168 + (i % 2) * 22, 6, '#e8c14a'); });
    var lantern = lamp(sv, 596, 244, .8);
    var tomb = pill(sv, 380, 388, 'آرامگاه: مسجدالنّبی', '#ffffff', '#2b4a7d', 12.5, '#c8d4ea');
    var ans = pill(sv, 380, 440, 'رحلت در ۶۳ سالگی؛ آرامگاه در مسجدالنّبی', '#eef7f9', '#12556e', 12.5, '#bfdde6');
    var glow = Sg(sv, 'ellipse', { cx: 380, cy: 360, rx: 150, ry: 40, fill: '#fff3c4', opacity: .5 });
    var life = (function () { var d = dust(sv, 12, 60, 130, 640, 290, '#eef2f8'); return function (t) { d(t, .24); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(panel, P(0, .15, .5)); pop(glow, 380, 360, P(0, .3, .6));
      op(msq, P(0, .4, .5)); pop(dm, 380, 276, P(0, .55, .6));
      pop(mn1, 300, 320, P(0, .7, .4)); pop(mn2, 460, 320, P(0, .78, .4));
      pop(badge, 178, 190, P(1, .1, .7));
      stars.forEach(function (s, i) { op(s, P(1, .5 + i * .08, .4)); });
      op(lantern, P(2, .1, .5));
      pop(tomb, 380, 388, P(2, .4, .5)); pop(ans, 380, 440, P(3, .2, .6));
    };
  };

  /* ── ۱۸. اخلاق پیامبر ── */
  A.character = function (sv) {
    bg(sv, '#fbf7ee'); stage(sv);
    var head = card(sv, 380, 62, 640, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'رفتار و کردار پیامبر: بهترین سرمشق ما', 15.5, '#8a5a12', 900);
    var halo = Sg(sv, 'circle', { cx: 200, cy: 254, r: 92, fill: '#fff3c4', opacity: .55 });
    var ring = Sg(sv, 'circle', { cx: 200, cy: 254, r: 74, fill: 'none', stroke: '#e8c14a', 'stroke-width': 3, 'stroke-dasharray': '7 6' });
    var fig = person(sv, 200, 268, 2.1, '#8fb7a6', '#d7e6df');
    var traits = [
      ['ساده‌زیستی', 'خانه و غذا و لباسش ساده بود', 470, 176, '#f6f0fa', '#6b3f8f', '#ddc9ec'],
      ['مهربانی با کودکان', 'کودکان را بسیار دوست داشت', 470, 258, '#fdf1e3', '#a9531a', '#f0d3b4'],
      ['چهرهٔ خندان و اخلاق خوش', 'با همه مهربان و خوش‌رو بود', 470, 340, '#f2fbf4', '#1f7a33', '#c8e2cf']
    ].map(function (tr) {
      var gg = G(sv);
      K.rr(gg, -140, -32, 280, 64, 14, tr[4], tr[6], 1.8);
      text(gg, 0, -8, tr[0], 13.5, tr[5], 900, { anchor: 'middle' });
      text(gg, 0, 14, tr[1], 11, '#6b7a72', 700, { anchor: 'middle' });
      at(gg, tr[2], tr[3]); return gg;
    });
    var hum = G(sv);
    K.rr(hum, -110, -22, 220, 44, 12, '#ffffff', '#e2ddd2', 1.6);
    text(hum, 0, 6, 'خود را برتر از دیگران نمی‌دانست', 11.5, '#33413c', 800, { anchor: 'middle' });
    at(hum, 200, 392);
    var ans = pill(sv, 380, 448, 'ساده‌زیستی · مهربانی · اخلاق خوش', '#ffffff', '#8a5a12', 13, '#e8d3ae');
    var life = (function () { var d = dust(sv, 14, 60, 120, 640, 300, '#fff6e0'); return function (t) { d(t, .26); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(halo, P(0, .15, .6)); op(ring, P(0, .3, .6)); pop(fig, 200, 268, P(0, .45, .8));
      pop(traits[0], 470, 176, P(1, .1, .6));
      up(hum, 6, P(2, .15, .5));
      pop(traits[1], 470, 258, P(3, .1, .6));
      pop(traits[2], 470, 340, P(4, .1, .6));
      pop(ans, 380, 448, P(6, .2, .6));
    };
  };

  return A;
});
