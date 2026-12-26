/*
 * Film: سفر به کربلا — پایهٔ پنجم مطالعات اجتماعی (درس ۱۷)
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
    /* درس ۱۷ از لبه تا لبهٔ بوم طراحی شده؛ بزرگ‌نمایی لازم نیست وگرنه کارت‌های پایین بریده می‌شوند. */
    var V = g(sv);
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
  function waveX(els, t, amp, sp) {
    els.forEach(function (e, i) { e.setAttribute('transform', 'translate(' + (Math.sin(t * (sp || .8) + i * .7) * (amp || 6)).toFixed(2) + ' 0)'); });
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
  function heart(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M0,10 C-14,0 -14,-12 -6,-12 C-2,-12 0,-9 0,-7 C0,-9 2,-12 6,-12 C14,-12 14,0 0,10 Z', fill: col || '#e88fa4' });
    at(gg, x, y, s); return gg;
  }

  function sparkle(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M0,-13 L3.4,-3.4 L13,0 L3.4,3.4 L0,13 L-3.4,3.4 L-13,0 L-3.4,-3.4 Z', fill: '#f0c14b' });
    S(gg, 'circle', { cx: 0, cy: 0, r: 2.4, fill: '#fff8e1' });
    at(gg, x, y, s); return gg;
  }

  /* ── شکل‌های ویژهٔ درس ۱۷ ── */
  function plane(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1; col = col || '#e8eef5';
    S(gg, 'path', { d: 'M-40,0 L14,-8 L32,-24 L40,-22 L30,-6 L44,2 L44,10 L28,12 L34,26 L26,28 L14,12 L-40,10 Z', fill: col, stroke: '#9fb0c2', 'stroke-width': 1.6 });
    S(gg, 'circle', { cx: 18, cy: 2, r: 3, fill: '#8fb7d6' });
    at(gg, x, y, s); return gg;
  }
  function robot(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -20, y: -8, width: 40, height: 34, rx: 6, fill: '#dfe8f2', stroke: '#a8bccd', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -10, y: 26, width: 8, height: 10, rx: 3, fill: '#b9c8d6' });
    S(gg, 'rect', { x: 2, y: 26, width: 8, height: 10, rx: 3, fill: '#b9c8d6' });
    S(gg, 'circle', { cx: 0, cy: -22, r: 15, fill: '#eef4fa', stroke: '#a8bccd', 'stroke-width': 1.6 });
    S(gg, 'circle', { cx: -5, cy: -24, r: 2.6, fill: '#2b3a46' });
    S(gg, 'circle', { cx: 5, cy: -24, r: 2.6, fill: '#2b3a46' });
    S(gg, 'path', { d: 'M-6,-16 q6,5 12,0', fill: 'none', stroke: '#2b3a46', 'stroke-width': 1.6, 'stroke-linecap': 'round' });
    S(gg, 'line', { x1: 0, y1: -37, x2: 0, y2: -46, stroke: '#a8bccd', 'stroke-width': 2 });
    S(gg, 'circle', { cx: 0, cy: -49, r: 3.4, fill: '#e8c14a' });
    S(gg, 'rect', { x: -30, y: 6, width: 8, height: 18, rx: 4, fill: '#cfdbe6', stroke: '#a8bccd', 'stroke-width': 1.3 });
    S(gg, 'rect', { x: 22, y: 6, width: 8, height: 18, rx: 4, fill: '#cfdbe6', stroke: '#a8bccd', 'stroke-width': 1.3 });
    at(gg, x, y, s); return gg;
  }
  function derrick(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-26,40 L0,-46 L26,40', fill: 'none', stroke: '#9c8b6b', 'stroke-width': 4, 'stroke-linejoin': 'round' });
    S(gg, 'path', { d: 'M-18,20 L18,20 M-11,0 L11,0 M-5,-20 L5,-20', fill: 'none', stroke: '#b3a181', 'stroke-width': 3 });
    S(gg, 'line', { x1: 0, y1: 44, x2: 0, y2: 4, stroke: '#6f6152', 'stroke-width': 3 });
    S(gg, 'rect', { x: -34, y: 40, width: 68, height: 10, rx: 4, fill: '#cdbf9f' });
    at(gg, x, y, s); return gg;
  }
  function tablet(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-24,-18 q24,-6 48,0 l0,36 q-24,6 -48,0 Z', fill: '#e9dcc0', stroke: '#c9b48a', 'stroke-width': 1.6 });
    for (var i = 0; i < 3; i++) S(gg, 'path', { d: 'M-16,' + (-8 + i * 11) + ' l10,3 l-3,4 l6,2', fill: 'none', stroke: '#a8905f', 'stroke-width': 2 });
    at(gg, x, y, s); return gg;
  }
  function plate(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'ellipse', { cx: 0, cy: 8, rx: 46, ry: 14, fill: '#f2e6cd', stroke: '#d3c09a', 'stroke-width': 1.6 });
    S(gg, 'ellipse', { cx: 0, cy: 4, rx: 38, ry: 11, fill: '#f7edd6' });
    S(gg, 'path', { d: 'M-30,2 q12,-10 24,-2 q12,8 24,0 q-8,10 -24,8 q-16,-2 -24,-6 Z', fill: '#d9a24a' });
    S(gg, 'circle', { cx: -8, cy: -1, r: 5, fill: '#b5762f' });
    S(gg, 'circle', { cx: 10, cy: 1, r: 4.4, fill: '#c98a3a' });
    at(gg, x, y, s); return gg;
  }
  function dates(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'ellipse', { cx: 0, cy: 6, rx: 30, ry: 11, fill: '#f3e7d0', stroke: '#d3c09a', 'stroke-width': 1.4 });
    [[-12, 0], [0, -4], [12, 0], [-6, 4], [7, 4]].forEach(function (d) {
      S(gg, 'ellipse', { cx: d[0], cy: d[1], rx: 5.6, ry: 7.4, fill: '#8a5a2b' });
    });
    at(gg, x, y, s); return gg;
  }
  function calendar(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    K.rr(gg, -58, -44, 116, 96, 10, '#fffdf8', '#d9c9a8', 2);
    S(gg, 'rect', { x: -58, y: -44, width: 116, height: 22, rx: 9, fill: '#c9584b' });
    S(gg, 'circle', { cx: -34, cy: -44, r: 4, fill: '#f7eedd' });
    S(gg, 'circle', { cx: 34, cy: -44, r: 4, fill: '#f7eedd' });
    for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) S(gg, 'rect', { x: -44 + c * 20, y: -10 + r * 18, width: 12, height: 12, rx: 3, fill: '#eae0cb' });
    at(gg, x, y, s); return gg;
  }
  function suitcase(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1; col = col || '#7fb7d6';
    K.rr(gg, -30, -18, 60, 40, 7, col, '#5d93b0', 1.6);
    S(gg, 'path', { d: 'M-10,-18 v-8 h20 v8', fill: 'none', stroke: '#5d93b0', 'stroke-width': 3 });
    S(gg, 'line', { x1: -30, y1: 0, x2: 30, y2: 0, stroke: '#5d93b0', 'stroke-width': 2 });
    at(gg, x, y, s); return gg;
  }
  function shrine(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -86, y: 6, width: 172, height: 54, rx: 4, fill: K.grad(sv, [['#fdf6e4', 0], ['#efe3c8', 1]], { vertical: 1 }), stroke: '#d3c09a', 'stroke-width': 1.6 });
    S(gg, 'path', { d: 'M-62,6 q0,-30 62,-30 q62,0 62,30 Z', fill: K.grad(sv, [['#f7d97a', 0], ['#d9a92f', 1]], { vertical: 1 }), stroke: '#b8902a', 'stroke-width': 1.6 });
    S(gg, 'path', { d: '-6,-24 q0,-16 6,-22 q6,6 6,22 Z', fill: '#d9a92f' });
    S(gg, 'rect', { x: -6, y: 30, width: 12, height: 30, rx: 6, fill: '#f7e6b0', stroke: '#d3b26a', 'stroke-width': 1.2 });
    [-92, 92].forEach(function (dx) {
      S(gg, 'rect', { x: dx - 6, y: -34, width: 12, height: 94, rx: 3, fill: '#f7f2e6', stroke: '#cfc4a8', 'stroke-width': 1.3 });
      S(gg, 'path', { d: 'M' + (dx - 9) + ',-34 L' + dx + ',-50 L' + (dx + 9) + ',-34 Z', fill: '#e8c14a', stroke: '#c9a233', 'stroke-width': 1.2 });
    });
    at(gg, x, y, s); return gg;
  }
  function windowView(sv, x, y, w, h) {
    var gg = G(sv);
    K.rr(gg, -w / 2, -h / 2, w, h, 8, '#dceaf4', '#b9cfe0', 2);
    S(gg, 'circle', { cx: -w / 5, cy: -h / 6, r: 12, fill: '#f7d98c' });
    S(gg, 'path', { d: 'M' + (-w / 2) + ',' + (h / 2) + ' q' + (w / 4) + ',-' + (h / 3) + ' ' + (w / 2) + ',0 q' + (w / 4) + ',' + (h / 4) + ' ' + (w / 2) + ',0 v' + (h / 2) + ' Z', fill: '#cbe3c6' });
    S(gg, 'line', { x1: 0, y1: -h / 2, x2: 0, y2: h / 2, stroke: '#b9cfe0', 'stroke-width': 2 });
    at(gg, x, y); return gg;
  }
  function thermometer(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -6, y: -54, width: 12, height: 58, rx: 6, fill: '#fdf8ee', stroke: '#cfc4a8', 'stroke-width': 1.6 });
    S(gg, 'circle', { cx: 0, cy: 12, r: 12, fill: '#e2607a', stroke: '#b8455c', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -3, y: -14, width: 6, height: 26, rx: 3, fill: '#e2607a' });
    at(gg, x, y, s); return gg;
  }

  /* ── ۱. خبر خوش عماد ── */
  A.news = function (sv, o) {
    bg(sv, '#fdf6ea'); stage(sv);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#fff8e6'); return function (t) { d(t, .24); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'خبر خوش در خانهٔ عماد', 15.5, '#8a5a12', 900);
    var wall = G(sv); K.rr(wall, 60, 108, 640, 226, 18, '#fbf3e2', '#e6d8b6', 2);
    var win = windowView(sv, 176, 176, 128, 86);
    var pic = G(sv); K.rr(pic, -30, -22, 60, 44, 6, '#e8f2ea', '#cfc4a8', 1.4); at(pic, 590, 168);
    var rugWide = rug(sv, 380, 356, 560, 48, '#e9d7c0');
    var mother = person(sv, 268, 322, 1.15, '#b4708f', '#d8a3b8');
    var father = person(sv, 500, 326, 1.2, '#5f8fbf', '#9fb8cc');
    var omid = person(sv, 384, 300, 1.05, '#3f8f6b', '#8fb7a3');
    var reza = person(sv, 176, 336, .8, '#c98a3a', '#e0b877');
    var spark1 = sparkle(sv, 640, 140, 1.1), spark2 = sparkle(sv, 120, 150, .9);
    var bub = speech(sv, 384, 216, 300, 'زیارت کربلا نصیب من شده!', '#ffffff', '#1f7a33');
    var ans = card(sv, 380, 428, 620, 46, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'عماد از سفر زیارتی کربلا خبر آورد', 13.5, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(wall, P(0, .1, .7)); op(win, P(1, .2, .5)); op(pic, P(1, .3, .4));
      op(rugWide, P(1, .45, .5));
      pop(omid, 384, 300, P(1, .6, .6)); op(mother, P(2, .2, .5)); op(father, P(2, .35, .5)); op(reza, P(2, .5, .5));
      pop(bub, 384, 216, P(2, .7, .6));
      op(spark1, P(3, .2, .5)); op(spark2, P(3, .35, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 196, 1), P(5, .3, .4));
    };
  };

  /* ── ۲. جایزهٔ مسابقه ── */
  A.prize = function (sv) {
    bg(sv, '#f2f6fb'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eaf1fa', '#c6d8ea');
    text(head, 0, 0, 'جایزهٔ مسابقهٔ علمی دانشگاه', 15.5, '#2f5a86', 900);
    var stageD = G(sv); K.rr(stageD, -180, -16, 360, 74, 14, '#dfe8f2', '#b9cbdb', 2); at(stageD, 380, 330);
    var steps = G(sv); K.rr(steps, -120, 58, 240, 26, 8, '#cfe0ec', '#a8bccd', 1.6); at(steps, 380, 330);
    var plat = text(G(sv), 380, 322, 'سکوی مسابقهٔ روبات‌ها', 12, '#5a7389', 900, { anchor: 'middle' });
    var rob = robot(sv, 380, 246, 1.15);
    var cup = G(sv); S(cup, 'path', { d: 'M-22,-16 h44 v18 a22,22 0 0 1 -44,0 Z', fill: K.grad(sv, [['#f9e08a', 0], ['#c9a233', 1]], { vertical: 1 }), stroke: '#a5842a', 'stroke-width': 1.6 }); S(cup, 'rect', { x: -8, y: 24, width: 16, height: 8, rx: 3, fill: '#c9a233' }); S(cup, 'rect', { x: -16, y: 32, width: 32, height: 6, rx: 3, fill: '#a5842a' }); at(cup, 624, 268);
    var tagU = card(sv, 200, 190, 210, 40, '#ffffff', '#c6d8ea');
    text(tagU, 0, 0, 'مسابقهٔ علمی دانشگاه', 13, '#2f5a86', 900);
    var tagK = card(sv, 200, 250, 210, 40, '#eafaf0', '#bfe0cf');
    text(tagK, 0, 0, 'جایزه: سفر به کربلا', 13, '#1f7a33', 900);
    var arr = arrow(sv, 306, 220, 330, 244, '#8fb7d6', 3, '7 6');
    var ans = card(sv, 380, 428, 620, 46, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'روبات کلاس، جایزهٔ سفر زیارتی را آورد', 13.5, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#fff8e6'); return function (t) { d(t, .24); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(stageD, P(0, .2, .5)); op(steps, P(0, .3, .5)); op(plat, P(0, .5, .5));
      pop(rob, 380, 246, P(1, .2, .7));
      op(tagU, P(1, .6, .5));
      pop(cup, 624, 268, P(2, .2, .6));
      op(tagK, P(2, .5, .5)); op(arr, P(2, .7, .5));
      up(ans, 8, P(3, .3, .5)); op(check(sv, 668, 150, 1), P(4, .3, .4));
      op(sparkle(sv, 480, 180, 1), P(5, .2, .5));
    };
  };

  /* ── ۳. کربلا کجاست؟ ── */
  A.whereIraq = function (sv) {
    bg(sv, '#f4f8f2'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eaf6f1', '#bfe0d5');
    text(head, 0, 0, 'کربلا در کدام کشور است؟', 15.5, '#0f6e5f', 900);
    var map = G(sv); K.rr(map, 60, 112, 500, 250, 18, '#fdfbf3', '#e0d8c2', 2);
    var iran = G(sv); S(iran, 'path', { d: 'M-90,-40 q60,-30 120,10 q30,26 -10,58 q-56,26 -104,-6 q-26,-30 -6,-62 Z', fill: '#e3f0e6', stroke: '#a8c9b4', 'stroke-width': 2 }); at(iran, 250, 200);
    var iraq = G(sv); S(iraq, 'path', { d: 'M-70,-30 q54,-14 96,18 q20,26 -6,52 q-46,20 -86,-6 q-18,-28 -4,-64 Z', fill: '#f6efe0', stroke: '#d6c8a6', 'stroke-width': 2 }); at(iraq, 430, 244);
    var karbala = G(sv); S(karbala, 'circle', { cx: 0, cy: 0, r: 7, fill: '#c9584b', stroke: '#fff', 'stroke-width': 2 }); at(karbala, 418, 262);
    var lblK = pill(sv, 418, 300, 'کربلا', '#fdecea', '#8f2f24', 14, '#e6b8b0');
    var lblI = pill(sv, 430, 340, 'عراق', '#f7f2e4', '#7a6a4f', 13, '#e0d5ba');
    var lblIr = pill(sv, 250, 258, 'ایران', '#eaf6f1', '#0f6e5f', 13, '#bfe0d5');
    var pl = plane(sv, 596, 190, .9);
    var path = G(sv); S(path, 'path', { d: 'M330,180 q120,-40 240,20', fill: 'none', stroke: '#8fb7d6', 'stroke-width': 2.6, 'stroke-dasharray': '7 7' });
    var tagPlane = pill(sv, 600, 236, 'راه هوایی', '#eef4fa', '#2f5a86', 12.5, '#c6d8ea');
    var tagRoad = pill(sv, 596, 300, 'راه زمینی', '#fff7e6', '#8a5a12', 12.5, '#ecd6ac');
    var ans = card(sv, 380, 424, 620, 48, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'کربلا در عراق است؛ هم با هواپیما، هم با زمین', 13.5, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(map, P(0, .2, .7));
      pop(iran, 250, 200, P(1, .2, .6)); pop(iraq, 430, 244, P(1, .45, .6));
      pop(karbala, 418, 262, P(1, .8, .5)); op(lblK, P(2, .2, .4)); op(lblI, P(2, .35, .4)); op(lblIr, P(2, .5, .4));
      op(path, P(3, .2, .5)); pop(pl, 596, 190, P(3, .5, .6)); op(tagPlane, P(3, .8, .4)); op(tagRoad, P(3, .95, .4));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 200, 1), P(5, .3, .4));
    };
  };

  /* ── ۴. همسایهٔ غربی ایران ── */
  A.iraq = function (sv) {
    bg(sv, '#f7f4ea'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'عراق، همسایهٔ غربی ایران', 15.5, '#8a5a12', 900);
    var map = G(sv); K.rr(map, 56, 110, 560, 260, 18, '#fffdf6', '#e0d8c2', 2);
    var iq = G(sv);
    S(iq, 'path', { d: 'M-150,-70 q90,-26 160,26 q34,52 -18,96 q-84,34 -150,-16 q-34,-64 8,-106 Z', fill: K.grad(sv, [['#e7f0d6', 0], ['#d9e8c2', 1]], { vertical: 1 }), stroke: '#b9cf9f', 'stroke-width': 2 });
    at(iq, 380, 240);
    var cities = [
      [-64, -34, 'موصِل'], [46, -10, 'بغداد'], [-30, 46, 'کربلا'], [30, 58, 'نجف'], [120, 96, 'بصره']
    ].map(function (c) {
      var gg = G(sv);
      S(gg, 'circle', { cx: 0, cy: 0, r: 4.6, fill: c[2] === 'بغداد' ? '#2b2118' : '#c9584b', stroke: '#fff', 'stroke-width': 1.6 });
      text(gg, 0, -12, c[2], 11.5, '#5a5140', 800, { anchor: 'middle' });
      at(gg, 380 + c[0], 240 + c[1]); return gg;
    });
    var comp = G(sv); S(comp, 'path', { d: 'M0,-26 l9,26 -9,-7 -9,7 Z', fill: '#c9584b' }); text(comp, 0, 34, 'غرب', 12, '#8a6b45', 900, { anchor: 'middle' }); at(comp, 120, 176);
    var lbl = pill(sv, 640, 208, 'ایران', '#eaf6f1', '#0f6e5f', 13, '#bfe0d5');
    var arrowW = arrow(sv, 620, 250, 540, 250, '#8fb7d6', 3.4, '8 7');
    var note = card(sv, 380, 392, 600, 44, '#fdfbf3', '#e0d8c2');
    text(note, 0, 0, 'بیشتر خاک عراق جلگهٔ پست است؛ فقط شمالش کوهستانی است', 12.5, '#5a5140', 800);
    var ans = card(sv, 380, 452, 620, 44, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'عراق در غرب ایران قرار دارد', 13.5, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(map, P(0, .2, .7));
      pop(iq, 380, 240, P(1, .15, .7));
      cities.forEach(function (c, i) { op(c, P(1, .3 + i * .12, .4)); });
      op(comp, P(2, .2, .5));
      op(arrowW, P(2, .5, .5)); op(lbl, P(2, .7, .5));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 168, 1), P(5, .3, .4));
    };
  };

  /* ── ۵. دجله و فرات ── */
  A.rivers = function (sv) {
    bg(sv, '#eef6f7'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#e8f4f6', '#bcdde2');
    text(head, 0, 0, 'جلگهٔ دجله و فرات؛ بین‌النّهرین', 15.5, '#125a63', 900);
    var sky = G(sv); K.rr(sky, 60, 110, 640, 270, 18, '#f6fbfb', '#d6e6e8', 2);
    var mount = G(sv); S(mount, 'path', { d: 'M-140,40 L-70,-40 L0,40 Z', fill: '#cfd9cd', stroke: '#b3c0b3', 'stroke-width': 2 }); S(mount, 'path', { d: 'M20,40 L90,-46 L160,40 Z', fill: '#dfe7db', stroke: '#b3c0b3', 'stroke-width': 2 }); at(mount, 380, 168);
    var tigris = G(sv); S(tigris, 'path', { d: 'M0,0 q40,40 26,84 q-12,44 12,78 q16,26 8,46', fill: 'none', stroke: '#5fb3d1', 'stroke-width': 12, 'stroke-linecap': 'round' }); at(tigris, 330, 168);
    var euph = G(sv); S(euph, 'path', { d: 'M0,0 q-44,44 -30,88 q10,42 -18,74 q-14,20 -8,42', fill: 'none', stroke: '#7fc5dd', 'stroke-width': 12, 'stroke-linecap': 'round' }); at(euph, 438, 168);
    var l1 = pill(sv, 292, 226, 'دجله', '#e8f4f6', '#125a63', 12.5, '#bcdde2');
    var l2 = pill(sv, 480, 232, 'فرات', '#eef8fb', '#1c6f8a', 12.5, '#c3dfe8');
    var sea = G(sv); S(sea, 'path', { d: 'M-90,0 q90,-14 180,0 q-90,16 -180,0 Z', fill: '#bfe4f5' }); text(sea, 0, 24, 'خلیج فارس', 11.5, '#31718a', 800, { anchor: 'middle' }); at(sea, 380, 372);
    var note = card(sv, 380, 404, 600, 44, '#fdfbf3', '#d6e6e8');
    text(note, 0, 0, 'آبرفت این دو رود، جلگهٔ پهناور عراق را ساخته است', 12.5, '#3c5a60', 800);
    var ans = card(sv, 380, 460, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'دو رود مهمّ عراق: دجله و فرات', 13, '#33413c', 900);
    var life = (function () { var d = dust(sv, 14, 60, 120, 640, 300, '#eaf5fd'); return function (t) { d(t, .22); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(sky, P(0, .18, .7));
      op(mount, P(1, .2, .5));
      op(tigris, P(1, .4, .6)); op(euph, P(1, .6, .6));
      op(l1, P(2, .2, .4)); op(l2, P(2, .35, .4));
      op(sea, P(3, .3, .5));
      up(note, 6, P(4, .2, .5));
      up(ans, 8, P(5, .3, .5)); op(check(sv, 668, 166, 1), P(5, .6, .4));
    };
  };

  /* ── ۶. آب‌وهوای گرم و خشک ── */
  A.climate = function (sv) {
    bg(sv, '#fdf7ea'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#fff3dc', '#ecd6ac');
    text(head, 0, 0, 'آب‌وهوای عراق: گرم و خشک', 15.5, '#8a5a12', 900);
    var ground = G(sv); S(ground, 'path', { d: 'M-300,80 q150,-30 300,0 q150,30 300,0 v70 h-600 Z', fill: '#efdfb8' }); at(ground, 380, 300);
    var sun = G(sv); S(sun, 'circle', { cx: 0, cy: 0, r: 44, fill: '#f9e08a' }); S(sun, 'circle', { cx: 0, cy: 0, r: 30, fill: '#f7d98c' });
    for (var r = 0; r < 8; r++) { var a = r * Math.PI / 4; S(sun, 'line', { x1: Math.cos(a) * 50, y1: Math.sin(a) * 50, x2: Math.cos(a) * 62, y2: Math.sin(a) * 62, stroke: '#f0c14b', 'stroke-width': 3, 'stroke-linecap': 'round' }); }
    at(sun, 620, 172);
    var th = thermometer(sv, 220, 220, 1.15);
    var t40 = card(sv, 220, 330, 120, 40, '#fdecea', '#e6b8b0');
    text(t40, 0, 0, '۴۰ درجه', 13.5, '#8f2f24', 900);
    var palmA = palm(sv, 420, 330, 1.1), palmB = palm(sv, 500, 344, .92);
    var hot = G(sv); S(hot, 'path', { d: 'M0,0 q14,-18 0,-36 q-14,-18 0,-36', fill: 'none', stroke: '#e8a13c', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: .8 }); at(hot, 300, 320);
    var note = card(sv, 380, 392, 600, 40, '#fdfbf3', '#ecd6ac');
    text(note, 0, 0, 'کنار دریا هوا گرم و مرطوب است', 12.5, '#8a5a12', 800);
    var ans = card(sv, 380, 448, 620, 42, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'تابستان عراق بسیار گرم است؛ گاهی بیش از ۴۰ درجه', 13, '#33413c', 900);
    var life = (function () { var d = dust(sv, 14, 60, 150, 640, 270, '#fff3d4'); return function (t) { d(t, .26); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(ground, P(0, .2, .5));
      pop(sun, 620, 172, P(1, .15, .7));
      pop(th, 220, 220, P(1, .5, .6)); op(t40, P(1, .8, .4));
      op(palmA, P(2, .2, .5)); op(palmB, P(2, .35, .5)); op(hot, P(2, .6, .5));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 150, 1), P(5, .3, .4));
    };
  };

  /* ── ۷. نفت و نخلستان ── */
  A.oil = function (sv, o) {
    bg(sv, '#f7f4ea'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 60, 130, 640, 290, '#fff3d0'); return function (t) { d(t, .28); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'نفت، بندر بصره و نخلستان', 15.5, '#8a5a12', 900);
    var sand = G(sv); S(sand, 'path', { d: 'M-320,60 q160,-26 320,0 q160,26 320,0 v80 h-640 Z', fill: '#e9d7ad' }); at(sand, 380, 300);
    var der = derrick(sv, 180, 250, 1.15);
    var tank = G(sv); K.rr(tank, -40, -22, 80, 44, 8, '#cdbf9f', '#b3a181', 1.6); at(tank, 300, 300);
    var pipe = G(sv); S(pipe, 'path', { d: 'M232,272 q34,10 66,0', fill: 'none', stroke: '#9c8b6b', 'stroke-width': 4 }); at(pipe, 0, 0);
    var ship = G(sv); S(ship, 'path', { d: 'M-54,10 h108 l-14,22 h-80 Z', fill: '#4f6d8f', stroke: '#3a5470', 'stroke-width': 1.6 }); S(ship, 'rect', { x: -30, y: -14, width: 46, height: 24, rx: 3, fill: '#e8eef5' }); S(ship, 'rect', { x: 16, y: -6, width: 20, height: 16, fill: '#dbe6f2' }); at(ship, 560, 296);
    var water = G(sv); S(water, 'path', { d: 'M-80,0 q20,-8 40,0 q20,8 40,0 q20,-8 40,0', fill: 'none', stroke: '#9fd0e0', 'stroke-width': 4 }); at(water, 560, 330);
    var lblPort = pill(sv, 560, 356, 'بندر بصره', '#eef4fa', '#2f5a86', 12, '#c6d8ea');
    var palmA = palm(sv, 420, 340, .95), palmB = palm(sv, 468, 348, .8);
    var dt = dates(sv, 620, 360, .9);
    var note = card(sv, 380, 398, 600, 38, '#fdfbf3', '#ecd6ac');
    text(note, 0, 0, 'خرما مهم‌ترین محصول کشاورزی عراق است', 12.5, '#8a5a12', 800);
    var ans = card(sv, 380, 450, 620, 42, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'عراق نفت‌خیز است و نخلستان‌های زیادی دارد', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(sand, P(0, .2, .5));
      pop(der, 180, 250, P(0, .3, .7)); op(tank, P(0, .6, .5)); op(pipe, P(0, .8, .4));
      op(ship, P(1, .2, .6)); op(water, P(1, .4, .5)); op(lblPort, P(1, .6, .4));
      op(palmA, P(2, .2, .5)); op(palmB, P(2, .35, .5)); pop(dt, 620, 360, P(2, .6, .6));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 152, 1), P(5, .3, .4));
    };
  };

  /* ── ۸. مردم عراق ── */
  A.people = function (sv) {
    bg(sv, '#f6f4ee'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef4fa', '#c6d8ea');
    text(head, 0, 0, 'مردم عراق', 15.5, '#2f5a86', 900);
    var floor = G(sv); S(floor, 'path', { d: 'M-320,50 q160,-22 320,0 q160,22 320,0 v80 h-640 Z', fill: '#e8e2d4' }); at(floor, 380, 310);
    var domeA = dome(sv, 190, 236, 1.1, '#7fb7a3');
    var minA = minaret(sv, 120, 260, .9), minB = minaret(sv, 260, 260, .9);
    var p1 = person(sv, 340, 320, .95, '#5f8fbf', '#a8c4d8');
    var p2 = person(sv, 402, 326, .98, '#b4708f', '#d8a3b8');
    var p3 = person(sv, 464, 320, .95, '#3f8f6b', '#a8cfb8');
    var p4 = person(sv, 526, 326, .95, '#c98a3a', '#e8c48f');
    var lbl = pill(sv, 402, 388, 'بیش از نیمی شیعه', '#eaf6f1', '#0f6e5f', 12.5, '#bfe0d5');
    var langCard = card(sv, 620, 236, 170, 64, '#fffdf8', '#c6d8ea');
    text(langCard, 0, -12, 'زبان', 12, '#5a6b7a', 800);
    text(langCard, 0, 14, 'عربی', 18, '#2f5a86', 900);
    var note = card(sv, 380, 420, 600, 40, '#fdfbf3', '#d8d2c2');
    text(note, 0, 0, 'نجف و کربلا، شهرهای زیارتی مهمّ شیعیان', 12.5, '#5a5140', 800);
    var ans = card(sv, 380, 468, 620, 38, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'بیشتر مردم مسلمان‌اند و عربی صحبت می‌کنند', 12.8, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(floor, P(0, .2, .5));
      pop(domeA, 190, 236, P(0, .35, .6)); op(minA, P(0, .6, .5)); op(minB, P(0, .7, .5));
      [p1, p2, p3, p4].forEach(function (p, i) { pop(p, [340, 402, 464, 526][i], 322, P(1, .15 + i * .15, .5)); });
      op(lbl, P(2, .3, .5));
      pop(langCard, 620, 236, P(2, .6, .6));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 150, 1), P(5, .3, .4));
    };
  };

  /* ── ۹. سال‌های سخت عراق ── */
  A.hardYears = function (sv) {
    bg(sv, '#f4f2f6'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#efeaf4', '#d8cfe4');
    text(head, 0, 0, 'سال‌های سخت مردم عراق', 15.5, '#4b3a63', 900);
    var line = G(sv); S(line, 'line', { x1: -280, y1: 0, x2: 280, y2: 0, stroke: '#b7a9c9', 'stroke-width': 4, 'stroke-linecap': 'round' }); at(line, 380, 260);
    var marks = [
      [-220, 'حکومت صدام', '#8f6aa8'],
      [-70, 'حملهٔ ۱۳۵۹', '#c9584b'],
      [80, 'جنگ هشت‌ساله', '#8a5a12'],
      [230, 'سرنگونی حکومت', '#3f6f8f']
    ].map(function (m) {
      var gg = G(sv);
      S(gg, 'circle', { cx: 0, cy: 0, r: 9, fill: m[2] });
      S(gg, 'line', { x1: 0, y1: -10, x2: 0, y2: -34, stroke: m[2], 'stroke-width': 2.6 });
      text(gg, 0, -46, m[1], 12, '#4b3a63', 800, { anchor: 'middle' });
      at(gg, 380 + m[0], 260); return gg;
    });
    var yr = card(sv, 310, 340, 190, 42, '#fdecea', '#e6b8b0');
    text(yr, 0, 0, 'سال ۱۳۵۹', 15, '#8f2f24', 900);
    var note = card(sv, 380, 400, 600, 40, '#fbf9fd', '#d8cfe4');
    text(note, 0, 0, 'جنگ هشت سال طول کشید و برای دو ملت رنج آورد', 12.5, '#4b3a63', 800);
    var ans = card(sv, 380, 452, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'حملهٔ صدام به ایران در سال ۱۳۵۹ بود', 13, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#eef2f8'); return function (t) { d(t, .22); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(line, P(0, .2, .6));
      marks.forEach(function (m, i) { pop(m, 380 + [-220, -70, 80, 230][i], 260, P(1, .15 + i * .2, .5)); });
      pop(yr, 310, 340, P(2, .2, .6));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 420, 1), P(5, .3, .4));
    };
  };

  /* ── ۱۰. تمدّن‌های کهن ── */
  A.civilizations = function (sv, o) {
    bg(sv, '#fbf5e8'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 60, 150, 640, 270, '#fff0cf'); return function (t) { d(t, .28); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#f7eddb', '#e6d3ae');
    text(head, 0, 0, 'تمدن‌های کهن بین‌النّهرین', 15.5, '#8a5a12', 900);
    var sand = G(sv); S(sand, 'path', { d: 'M-320,60 q160,-26 320,0 q160,26 320,0 v80 h-640 Z', fill: '#efdfb8' }); at(sand, 380, 300);
    var zig = G(sv);
    S(zig, 'path', { d: 'M-96,60 h192 l-26,-26 h-140 Z', fill: '#e0c99a', stroke: '#c1a877', 'stroke-width': 2 });
    S(zig, 'path', { d: 'M-70,34 h140 l-22,-24 h-96 Z', fill: '#e8d5ab', stroke: '#c1a877', 'stroke-width': 2 });
    S(zig, 'path', { d: 'M-48,10 h96 l-18,-22 h-60 Z', fill: '#f0e0bd', stroke: '#c1a877', 'stroke-width': 2 });
    S(zig, 'rect', { x: -10, y: 60, width: 20, height: 22, fill: '#c1a877' });
    at(zig, 190, 250);
    var tabletA = tablet(sv, 420, 250, 1.1);
    var tabletB = tablet(sv, 500, 262, .9);
    var cols = G(sv);
    [0, 1, 2].forEach(function (i) { S(cols, 'rect', { x: -60 + i * 52, y: -46, width: 16, height: 92, rx: 3, fill: '#e8d5ab', stroke: '#c1a877', 'stroke-width': 1.6 }); });
    S(cols, 'rect', { x: -68, y: -56, width: 128, height: 12, rx: 3, fill: '#e0c99a', stroke: '#c1a877', 'stroke-width': 1.5 });
    at(cols, 614, 270);
    var names = ['سومر', 'اَکد', 'آشور'].map(function (n, i) {
      var gg = pill(sv, 190 + i * 96, 344, n, '#fff7e6', '#8a5a12', 12.5, '#ecd6ac'); return gg;
    });
    var note = card(sv, 380, 398, 600, 38, '#fdfbf3', '#e6d3ae');
    text(note, 0, 0, 'حدود چهار هزار سال پیش، نخستین تمدّن‌ها اینجا شکل گرفتند', 12.5, '#8a5a12', 800);
    var ans = card(sv, 380, 450, 620, 42, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'زیگورات و بناهای کهن، یادگار آن تمدّن‌هاست', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(sand, P(0, .2, .5));
      pop(zig, 190, 250, P(0, .3, .7));
      pop(tabletA, 420, 250, P(1, .2, .6)); op(tabletB, P(1, .45, .5));
      op(cols, P(1, .7, .6));
      names.forEach(function (n, i) { op(n, P(2, .2 + i * .18, .4)); });
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 152, 1), P(5, .3, .4));
    };
  };

  /* ── ۱۱. آثار باستانی ── */
  A.ruins = function (sv, o) {
    bg(sv, '#f6f2e8'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 60, 140, 640, 280, '#fff0cf'); return function (t) { d(t, .28); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#f2ece0', '#ddd0b2');
    text(head, 0, 0, 'آثار باستانی: شهر نمرود', 15.5, '#6b5636', 900);
    var sand = G(sv); S(sand, 'path', { d: 'M-320,58 q160,-24 320,0 q160,24 320,0 v82 h-640 Z', fill: '#e8d9b4' }); at(sand, 380, 300);
    var ruin = G(sv);
    [0, 1, 2, 3, 4].forEach(function (i) {
      var h = i % 2 ? 76 : 92;
      S(ruin, 'rect', { x: -120 + i * 52, y: 44 - h, width: 20, height: h, rx: 4, fill: '#f0e6cf', stroke: '#c9b48a', 'stroke-width': 1.8 });
      S(ruin, 'rect', { x: -124 + i * 52, y: 40 - h, width: 28, height: 8, rx: 2, fill: '#e2d4b6', stroke: '#c9b48a', 'stroke-width': 1.4 });
    });
    S(ruin, 'rect', { x: -132, y: 44, width: 260, height: 12, rx: 3, fill: '#ddceac', stroke: '#c9b48a', 'stroke-width': 1.6 });
    at(ruin, 344, 262);
    var tagN = pill(sv, 344, 150, 'نمرود', '#fdf6e4', '#8a5a12', 13.5, '#e6d3ae');
    var tagM = pill(sv, 620, 190, 'موصِل', '#fdecea', '#8f2f24', 12.5, '#e6b8b0');
    var arrM = arrow(sv, 560, 196, 470, 160, '#c9a233', 2.6, '6 6');
    var note = card(sv, 380, 366, 600, 38, '#fdfbf3', '#ddd0b2');
    text(note, 0, 0, 'نمرود در نزدیکی موصِل، در شمال عراق است', 12.5, '#6b5636', 800);
    var ans = card(sv, 380, 418, 620, 42, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'حفظ این آثار، وظیفهٔ همهٔ ماست', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(sand, P(0, .2, .5));
      pop(ruin, 344, 262, P(0, .3, .7)); op(tagN, P(1, .2, .4));
      op(tagM, P(2, .3, .4)); op(arrM, P(2, .5, .4));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 152, 1), P(5, .3, .4));
    };
  };

  /* ── ۱۲. غذا و شیرینی عراق ── */
  A.food = function (sv, o) {
    bg(sv, '#fdf7ef'); stage(sv);
    var st = steam(sv, 3, 300, 330, 46);
    var d2 = dust(sv, 10, 60, 120, 640, 300, '#fff8e6');
    var life = function (t) { st(t); d2(t, .18); };
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#fdeee2', '#eccdb4');
    text(head, 0, 0, 'غذا و شیرینی عراق', 15.5, '#8a4a12', 900);
    var tablec = G(sv); K.rr(tablec, -280, 40, 560, 76, 14, '#e8d3ae', '#cdb48a', 2); at(tablec, 380, 300);
    var pl = plate(sv, 300, 288, 1.25);
    var tagP = pill(sv, 300, 372, 'اَلمُطَبَّک', '#fdf6e4', '#8a5a12', 12.5, '#e6d3ae');
    var sw = G(sv); S(sw, 'ellipse', { cx: 0, cy: 8, rx: 40, ry: 12, fill: '#f3e7d0', stroke: '#d3c09a', 'stroke-width': 1.4 });
    [[-14, 0, '#b5762f'], [0, -4, '#c98a3a'], [14, 2, '#a8682a'], [-4, 6, '#c98a3a'], [10, 8, '#b5762f']].forEach(function (d) {
      S(sw, 'circle', { cx: d[0], cy: d[1], r: 6, fill: d[2] });
    });
    at(sw, 492, 292);
    var tagS = pill(sv, 492, 372, 'شیرینی خرما', '#fdf6e4', '#8a5a12', 12.5, '#e6d3ae');
    var dt = dates(sv, 630, 292, 1);
    var tagD = pill(sv, 630, 372, 'خرما', '#fdf6e4', '#8a5a12', 12.5, '#e6d3ae');
    var tea = G(sv); S(tea, 'path', { d: 'M-10,-20 h20 l-3,20 h-14 Z', fill: '#f7d98c', stroke: '#d3a63a', 'stroke-width': 1.4 }); S(tea, 'ellipse', { cx: 0, cy: -20, rx: 10, ry: 3, fill: '#f2e6cd' }); at(tea, 200, 288);
    var note = card(sv, 380, 414, 600, 36, '#fdfbf3', '#eccdb4');
    text(note, 0, 0, 'با آرد، روغن، شکر، خرما و کنجد هم شیرینی می‌پزند', 12.2, '#8a4a12', 800);
    var ans = card(sv, 380, 462, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'غذای مشهور عراق «اَلمُطَبَّک» است', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(tablec, P(0, .2, .5));
      pop(pl, 300, 288, P(0, .3, .7)); op(tagP, P(1, .3, .4));
      pop(sw, 492, 292, P(1, .6, .6)); op(tagS, P(2, .2, .4));
      pop(dt, 630, 292, P(2, .5, .6)); op(tagD, P(2, .8, .4));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 150, 1), P(5, .3, .4));
    };
  };

  /* ── ۱۳. فعّالیت صفحهٔ ۱۰۲ ── */
  A.activity = function (sv) {
    bg(sv, '#f4f8f6'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eaf6f1', '#bfe0d5');
    text(head, 0, 0, 'فعّالیت صفحهٔ ۱۰۲ و کاربرگهٔ ۱۳', 15.5, '#0f6e5f', 900);
    var sheet = G(sv); K.rr(sheet, -240, -96, 480, 210, 16, '#fffdf8', '#cfe0d5', 2); at(sheet, 380, 250);
    var line1 = text(G(sv), 380, 186, '۱) متن درس جمهوری عراق را مطالعه کن.', 13.5, '#33413c', 800, { anchor: 'middle' });
    var line2 = text(G(sv), 380, 226, '۲) کاربرگهٔ شمارهٔ ۱۳ را در کلاس انجام بده.', 13.5, '#33413c', 800, { anchor: 'middle' });
    var box1 = G(sv); S(box1, 'rect', { x: -22, y: -11, width: 22, height: 22, rx: 5, fill: '#eafaf0', stroke: '#8fbfa3', 'stroke-width': 2 }); at(box1, 570, 190);
    var box2 = G(sv); S(box2, 'rect', { x: -22, y: -11, width: 22, height: 22, rx: 5, fill: '#eafaf0', stroke: '#8fbfa3', 'stroke-width': 2 }); at(box2, 570, 230);
    var chk1 = check(sv, 559, 186, 1), chk2 = check(sv, 559, 226, 1);
    var ansA = card(sv, 380, 300, 460, 40, '#fdfbf3', '#cfe0d5');
    text(ansA, 0, 0, 'پاسخ: عراق همسایهٔ غربی ایران، نفت‌خیز و خرماپرور است', 12.2, '#3c5a4f', 800);
    var ansB = card(sv, 380, 348, 460, 38, '#fdfbf3', '#cfe0d5');
    text(ansB, 0, 0, 'بیشتر مردمش مسلمان و عرب‌زبان‌اند', 12.2, '#3c5a4f', 800);
    var wg = G(sv); K.rr(wg, -120, -22, 240, 44, 10, '#fff7e6', '#ecd6ac', 1.8); text(wg, 0, 0, 'کاربرگهٔ شمارهٔ ۱۳', 15, '#8a5a12', 900, { anchor: 'middle' }); at(wg, 380, 412);
    var ans = card(sv, 380, 462, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'کاربرگهٔ این فعّالیت شمارهٔ ۱۳ است', 13, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      pop(sheet, 380, 250, P(0, .2, .7));
      op(line1, P(1, .2, .4)); op(box1, P(1, .4, .4)); op(chk1, P(1, .7, .4));
      op(line2, P(2, .2, .4)); op(box2, P(2, .4, .4)); op(chk2, P(2, .7, .4));
      up(ansA, 6, P(3, .2, .5)); up(ansB, 6, P(3, .6, .5));
      pop(wg, 380, 412, P(4, .3, .6));
      up(ans, 8, P(5, .3, .5)); op(check(sv, 668, 152, 1), P(5, .7, .4));
    };
  };

  /* ── ۱۴. یک هفته انتظار ── */
  A.waiting = function (sv) {
    bg(sv, '#f6f5f0'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef2f7', '#ccd8e4');
    text(head, 0, 0, 'یک هفته انتظار برای بازگشت عماد', 15.5, '#2f4a63', 900);
    var room = G(sv); K.rr(room, 60, 108, 640, 232, 18, '#fbf8f1', '#e4dccb', 2);
    var cal = calendar(sv, 210, 210, 1.2);
    var days = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-5,-5 l10,10 M5,-5 l-10,10', stroke: '#c9584b', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
      at(gg, 210 - 44 + c * 20, 210 - 10 + r * 18);
      days.push(gg);
    }
    var reza = person(sv, 470, 330, 1.1, '#c98a3a', '#e8c48f');
    var win = windowView(sv, 600, 205, 130, 90);
    var thought = G(sv); S(thought, 'circle', { cx: 0, cy: 0, r: 12, fill: '#fff', stroke: '#d8dee8', 'stroke-width': 1.6 }); S(thought, 'circle', { cx: 18, cy: -14, r: 8, fill: '#fff', stroke: '#d8dee8', 'stroke-width': 1.4 }); at(thought, 498, 262);
    var pl = plane(sv, 604, 196, .8);
    var tag7 = pill(sv, 210, 300, 'هفت روز', '#fdecea', '#8f2f24', 12.5, '#e6b8b0');
    var note = card(sv, 380, 398, 600, 38, '#fdfbf3', '#e4dccb');
    text(note, 0, 0, 'رضا و خواهرانش منتظر شنیدن خاطرات سفر بودند', 12.4, '#5a5140', 800);
    var ans = card(sv, 380, 450, 620, 42, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'یک هفته از سفر عماد گذشته بود', 13, '#33413c', 900);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#eef2f8'); return function (t) { d(t, .22); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(room, P(0, .2, .7));
      pop(cal, 210, 210, P(1, .2, .7));
      days.forEach(function (d, i) { op(d, P(1, .3 + (i % 5) * .1, .35)); });
      op(tag7, P(2, .3, .4));
      op(win, P(2, .5, .5)); pop(reza, 470, 330, P(2, .7, .6));
      op(thought, P(3, .3, .5)); op(pl, P(3, .6, .5));
      up(note, 6, P(4, .3, .5));
      up(ans, 8, P(5, .3, .5)); op(check(sv, 668, 150, 1), P(5, .7, .4));
    };
  };

  /* ── ۱۵. استقبال در فرودگاه ── */
  A.airport = function (sv, o) {
    bg(sv, '#eef3f8'); stage(sv);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#e8eef7', '#c6d4e4');
    text(head, 0, 0, 'استقبال در فرودگاه', 15.5, '#2f4a63', 900);
    var hall = G(sv); K.rr(hall, 40, 104, 680, 250, 18, '#f7fafd', '#d4e0ec', 2);
    var glass = G(sv);
    [-2, -1, 0, 1, 2].forEach(function (i) { S(glass, 'rect', { x: i * 84, y: -66, width: 76, height: 132, rx: 4, fill: '#dceaf4', stroke: '#b9cfe0', 'stroke-width': 1.6 }); });
    at(glass, 380, 176);
    var pl = plane(sv, 560, 176, 1.1);
    var omid = person(sv, 420, 316, 1.12, '#3f8f6b', '#a8cfb8');
    var father = person(sv, 342, 320, 1.1, '#8a6a52', '#c8ab8c');
    var mother = person(sv, 508, 322, 1.1, '#b4708f', '#d8a3b8');
    var kid1 = person(sv, 574, 334, .78, '#d9a24a', '#f0cf9a');
    var kid2 = person(sv, 620, 338, .72, '#c98a3a', '#e8c48f');
    var aunty = person(sv, 268, 330, 1.0, '#6c7f95', '#b8c4d2');
    var suit = suitcase(sv, 476, 348, 1);
    var tagArr = pill(sv, 380, 140, 'فرودگاه', '#eef4fa', '#2f5a86', 12.5, '#c6d4e4');
    var note = card(sv, 380, 400, 600, 38, '#fbfdff', '#d4e0ec');
    text(note, 0, 0, 'خانواده، خویشان و دوستان برای استقبال آمدند', 12.4, '#3c5a74', 800);
    var ans = card(sv, 380, 452, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'رضا صبر کرد تا در خانه سؤال‌هایش را بپرسد', 12.8, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(hall, P(0, .2, .7)); op(glass, P(0, .45, .5)); op(tagArr, P(0, .7, .4));
      op(pl, P(1, .2, .5));
      pop(omid, 420, 316, P(1, .4, .6)); op(father, P(1, .7, .5)); op(mother, P(1, .85, .5));
      op(aunty, P(2, .2, .5)); op(kid1, P(2, .4, .5)); op(kid2, P(2, .5, .5)); op(suit, P(2, .7, .5));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 152, 1), P(5, .3, .4));
    };
  };

  /* ── ۱۶. سوغاتی‌ها ── */
  A.gifts = function (sv, o) {
    bg(sv, '#fdf8f0'); stage(sv);
    var pt = petals(sv, 14, 80, 120, 600, 250);
    var life = function (t) { pt(t); };
    var AR = story(sv, o, { top: 22, small: { x: 556, y: 96, w: 160 } });
    var head = card(sv, 380, 62, 620, 42, '#fdf3e4', '#ecd9bd');
    text(head, 0, 0, 'سوغاتی‌های سفر', 15.5, '#8a5a12', 900);
    var floor = G(sv); S(floor, 'path', { d: 'M-320,58 q160,-24 320,0 q160,24 320,0 v82 h-640 Z', fill: '#eee0c8' }); at(floor, 380, 302);
    var suit = suitcase(sv, 380, 288, 1.9, '#7fb7d6');
    var open = G(sv); K.rr(open, -58, -15, 116, 50, 6, '#eaf2f8', '#9dbdd2', 1.6); at(open, 380, 272);
    var bead = G(sv); S(bead, 'circle', { cx: 0, cy: 0, r: 10, fill: '#e8c14a' });
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; S(bead, 'circle', { cx: Math.cos(a) * 16, cy: Math.sin(a) * 16, r: 2.6, fill: '#3f8f6b' }); }
    at(bead, 380, 254);
    var rugS = rug(sv, 300, 330, 96, 44, '#e7d3f2');
    var dt = dates(sv, 486, 324, 1.15);
    var kidA = person(sv, 214, 322, 1.0, '#c98a3a', '#e8c48f');
    var kidB = person(sv, 268, 332, .84, '#b4708f', '#d8a3b8');
    var omid = person(sv, 556, 312, 1.1, '#3f8f6b', '#a8cfb8');
    var h1 = heart(sv, 240, 268, .8), h2 = heart(sv, 300, 250, .6);
    var note = card(sv, 380, 402, 600, 38, '#fdfbf3', '#ecd9bd');
    text(note, 0, 0, 'سوغاتی یادگار سفر است؛ بچّه‌ها تشکّر کردند', 12.4, '#8a5a12', 800);
    var ans = card(sv, 380, 452, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'عماد برای رضا و خواهرانش سوغاتی آورده بود', 12.8, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(floor, P(0, .2, .5));
      pop(suit, 380, 288, P(0, .3, .7)); op(open, P(0, .7, .5));
      pop(bead, 380, 254, P(1, .2, .6));
      op(rugS, P(1, .5, .5)); op(dt, P(1, .7, .5));
      op(kidA, P(2, .2, .5)); op(kidB, P(2, .35, .5)); op(omid, P(2, .5, .5));
      op(h1, P(2, .7, .5)); op(h2, P(2, .85, .5));
      up(note, 6, P(3, .3, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 152, 1), P(5, .3, .4));
    };
  };

  /* ── ۱۷. از فرودگاه نجف ── */
  A.najaf = function (sv, o) {
    bg(sv, '#f4f7f4'); stage(sv);
    var life = (function () { var d = dust(sv, 16, 60, 120, 640, 300, '#ffe9b0'); return function (t) { d(t, .3); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var head = card(sv, 380, 62, 620, 42, '#eaf6f1', '#bfe0d5');
    text(head, 0, 0, 'از فرودگاه نجف، نه بغداد', 15.5, '#0f6e5f', 900);
    var map = G(sv); K.rr(map, 66, 112, 560, 244, 18, '#fffdf6', '#dfd8c2', 2);
    var iq = G(sv); S(iq, 'path', { d: 'M-140,-64 q86,-24 152,24 q34,50 -18,92 q-82,32 -146,-16 q-32,-60 12,-100 Z', fill: '#e7f0d6', stroke: '#b9cf9f', 'stroke-width': 2 }); at(iq, 360, 238);
    var bagh = G(sv); S(bagh, 'rect', { x: -6, y: -6, width: 12, height: 12, fill: '#2b2118' }); text(bagh, 0, -14, 'بغداد', 11.5, '#5a5140', 800, { anchor: 'middle' });
    at(bagh, 416, 210);
    var no = G(sv); S(no, 'path', { d: 'M-11,-11 l22,22 M11,-11 l-22,22', stroke: '#c9584b', 'stroke-width': 4, 'stroke-linecap': 'round' }); at(no, 416, 210);
    var naj = G(sv); S(naj, 'circle', { cx: 0, cy: 0, r: 7, fill: '#2f9e44', stroke: '#fff', 'stroke-width': 2 }); text(naj, 0, -14, 'نجف', 11.5, '#0f6e5f', 800, { anchor: 'middle' });
    at(naj, 366, 268);
    var pl = plane(sv, 200, 200, 1);
    var path = G(sv); S(path, 'path', { d: 'M120,196 q90,30 210,64', fill: 'none', stroke: '#8fb7d6', 'stroke-width': 2.6, 'stroke-dasharray': '7 7' });
    var stars = [0, 1, 2].map(function (i) { var g2 = star(sv, 320 + i * 30, 340, 11, '#f0c14b'); return g2; });
    var lblDays = pill(sv, 350, 372, 'سه روز در نجف', '#eaf6f1', '#0f6e5f', 12.5, '#bfe0d5');
    var ans = card(sv, 380, 414, 620, 42, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'آن‌ها در نجف پیاده شدند؛ پایتخت عراق بغداد است', 12.8, '#33413c', 900);
    var ans2 = card(sv, 380, 462, 620, 40, '#fdfbf3', '#e2ddd2');
    text(ans2, 0, 0, 'بعد از نجف، راهی کربلا شدند', 12.6, '#5a5140', 800);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(map, P(0, .2, .7));
      pop(iq, 360, 238, P(1, .2, .6));
      op(bagh, P(1, .45, .4)); op(no, P(1, .75, .4));
      pop(naj, 366, 268, P(2, .2, .5));
      op(path, P(3, .2, .5)); op(pl, P(3, .5, .5)); op(lblDays, P(3, .8, .4));
      stars.forEach(function (s, i) { pop(s, 320 + i * 30, 340, P(4, .2 + i * .2, .5)); });
      up(ans, 8, P(4, .8, .5)); up(ans2, 6, P(5, .3, .5));
    };
  };

  /* ── ۱۸. حرم امام علی (ع) ── */
  A.shrine = function (sv, o) {
    bg(sv, '#f7f5ee'); stage(sv);
    var life = (function () { var d = dust(sv, 18, 60, 110, 640, 310, '#ffe9b0'); return function (t) { d(t, .32); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 556, y: 372, w: 168 } });
    var head = card(sv, 380, 62, 620, 42, '#fff3dc', '#ecd3a6');
    text(head, 0, 0, 'حرم حضرت علی در نجف', 15.5, '#8a5a12', 900);
    var floor = G(sv); S(floor, 'path', { d: 'M-320,60 q160,-24 320,0 q160,24 320,0 v80 h-640 Z', fill: '#ece2cb' }); at(floor, 380, 300);
    var shr = shrine(sv, 380, 250, 1.25);
    var glow = G(sv); S(glow, 'ellipse', { cx: 0, cy: 0, rx: 120, ry: 60, fill: '#fdf0c4', opacity: .7 }); at(glow, 380, 226);
    var pA = person(sv, 210, 340, 1.05, '#5f8fbf', '#a8c4d8');
    var pB = person(sv, 290, 350, .95, '#b4708f', '#d8a3b8');
    var pC = person(sv, 470, 350, .95, '#3f8f6b', '#a8cfb8');
    var pD = person(sv, 550, 340, 1.05, '#c98a3a', '#e8c48f');
    var lbl = pill(sv, 380, 156, 'نجف', '#fff7e6', '#8a5a12', 13, '#ecd3a6');
    var tag3 = card(sv, 380, 396, 560, 40, '#fffdf6', '#ecd3a6');
    text(tag3, 0, 0, 'غسل زیارت، وضو و دعا در حرم', 12.6, '#8a5a12', 900);
    var ans = card(sv, 380, 452, 620, 40, '#ffffff', '#e2ddd2');
    text(ans, 0, 0, 'آرامگاه حضرت علی در شهر نجف است', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(head, 380, 62, P(0, .04, .8));
      op(floor, P(0, .2, .5));
      op(glow, P(0, .35, .6));
      pop(shr, 380, 250, P(1, .2, .8)); op(lbl, P(1, .6, .4));
      [pA, pB, pC, pD].forEach(function (p, i) { pop(p, [210, 290, 470, 550][i], 344, P(2, .15 + i * .18, .5)); });
      op(tag3, P(3, .2, .5));
      up(ans, 8, P(4, .3, .5)); op(check(sv, 668, 152, 1), P(5, .3, .4));
    };
  };

  return A;
});
