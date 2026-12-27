/*
 * Film: جامعهٔ اسلامی بعد از پیامبر — پایهٔ پنجم مطالعات اجتماعی (درس ۱۸)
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
    /* این درس هم از لبه تا لبهٔ بوم طراحی شده؛ بزرگ‌نمایی لازم نیست وگرنه کارت‌های پایین بریده می‌شوند. */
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
  /* قاب تصویر داستانی: جملهٔ اوّل که گفته می‌شود تمام بوم را پر می‌کند و بعد
     آرام به گوشه می‌رود؛ پیش از آمدن پاسخ‌ها هم محو می‌شود تا تخته تمیز بماند. */
  function story(sv, o, box) {
    if (!o || !o.art) return null;
    return K.art(sv, o.art, box || { top: 22, small: { x: 588, y: 96, w: 156 } });
  }
  function storyDraw(AR, t, P) {
    if (!AR) return;
    AR.set(Math.max(0, 1 - P(0, .18, 1.1)), t);   /* تصویر تمام‌بوم کمی بیشتر می‌ماند، بعد نرم جمع می‌شود */   /* اوّل تمام‌قد، بعد کارت گوشه */
    op(AR.g, 1 - P(2, .12, .5));                  /* با آمدن پاسخ، محو می‌شود */
  }
  /* ── جانِ صحنه: غبار معلق، برگ، بخار، موج ── */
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
  function flame(el, t, x, y) {
    at(el, x, y, 1, Math.sin(t * 6) * 3);
    el.setAttribute('opacity', (.55 + .45 * Math.abs(Math.sin(t * 7 + 1))).toFixed(3));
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

  /* ── شکل‌های ویژهٔ درس ۱۸ ── */
  function crowd(sv, x, y, n, s, gap) {
    var gg = G(sv); s = s || 1; gap = gap || 34;
    var cols = [['#5f8fbf', '#a8c4d8'], ['#3f8f6b', '#a8cfb8'], ['#c98a3a', '#e8c48f'], ['#8a6a9a', '#c0a8cc'], ['#b4708f', '#d8a3b8']];
    for (var i = 0; i < n; i++) {
      var c = cols[i % cols.length], px = (-(n - 1) / 2 + i) * gap;
      var p = g(gg);
      S(p, 'path', { d: 'M-12,30 q0,-26 12,-26 q12,0 12,26 Z', fill: c[0] });
      S(p, 'circle', { cx: 0, cy: -10, r: 10, fill: c[1] });
      S(p, 'path', { d: 'M-12,-8 q12,-14 24,0 q-4,-10 -12,-10 q-8,0 -12,10 Z', fill: c[0], opacity: .8 });
      at(p, px, 0);
    }
    at(gg, x, y, s); return gg;
  }
  function scroll(sv, x, y, s, w) {
    var gg = G(sv); s = s || 1; w = w || 120;
    K.rr(gg, -w / 2, -30, w, 60, 6, '#fffaf0', '#d8c9a4', 1.8);
    S(gg, 'path', { d: 'M' + (-w / 2) + ',-30 q-8,30 0,60', fill: 'none', stroke: '#cbb98f', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M' + (w / 2) + ',-30 q8,30 0,60', fill: 'none', stroke: '#cbb98f', 'stroke-width': 2 });
    for (var i = 0; i < 3; i++) S(gg, 'path', { d: 'M' + (-w / 2 + 14) + ',' + (-12 + i * 14) + ' h' + (w - 28), stroke: '#cbb98f', 'stroke-width': 2, 'stroke-dasharray': '9 7' });
    at(gg, x, y, s); return gg;
  }
  function sword(sv, x, y, s, rot) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-3,-46 h6 v70 h-6 Z', fill: '#dfe8ef', stroke: '#9fb0c2', 'stroke-width': 1.2 });
    S(gg, 'rect', { x: -14, y: 24, width: 28, height: 6, rx: 3, fill: '#c9a233' });
    S(gg, 'rect', { x: -4, y: 30, width: 8, height: 20, rx: 4, fill: '#8a6a52' });
    at(gg, x, y, s, rot || 0); return gg;
  }
  function banner(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1; col = col || '#2f7d5a';
    S(gg, 'rect', { x: -2, y: -70, width: 4, height: 104, rx: 2, fill: '#a08b6a' });
    S(gg, 'path', { d: 'M2,-68 q26,8 44,2 v34 q-20,8 -44,0 Z', fill: col, opacity: .92 });
    S(gg, 'circle', { cx: 2, cy: -70, r: 5, fill: '#e8c14a' });
    at(gg, x, y, s); return gg;
  }
  function mapSham(sv, x, y, w, h) {
    var gg = G(sv);
    K.rr(gg, -w / 2, -h / 2, w, h, 16, '#fdfbf3', '#e0d8c2', 2);
    S(gg, 'path', { d: 'M' + (-w / 2 + 30) + ',' + (h / 2 - 18) + ' q' + (w * .2) + ',-' + (h * .5) + ' ' + (w * .42) + ',-' + (h * .16) + ' q' + (w * .16) + ',-' + (h * .26) + ' ' + (w * .3) + ',-' + (h * .04) + ' q-' + (w * .2) + ',' + (h * .26) + ' -' + (w * .3) + ',' + (h * .18) + ' q-' + (w * .24) + ',' + (h * .1) + ' -' + (w * .42) + ',' + (h * .02) + ' Z', fill: '#e7f0d6', stroke: '#b9cf9f', 'stroke-width': 1.8 });
    at(gg, x, y); return gg;
  }
  function mihrab(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-64,60 v-56 q0,-34 64,-34 q64,0 64,34 v56 Z', fill: K.grad(sv, [['#f2f8f5', 0], ['#dcece6', 1]], { vertical: 1 }), stroke: '#b9d3c9', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M-44,60 v-50 q0,-26 44,-26 q44,0 44,26 v50 Z', fill: '#f7fcfa', stroke: '#cfe3db', 'stroke-width': 1.6 });
    S(gg, 'circle', { cx: 0, cy: -6, r: 5, fill: '#e8c14a' });
    S(gg, 'line', { x1: 0, y1: -34, x2: 0, y2: -11, stroke: '#cbb98f', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -74, y: 58, width: 148, height: 10, rx: 3, fill: '#e6dcc4', stroke: '#cfc4a8', 'stroke-width': 1.2 });
    at(gg, x, y, s); return gg;
  }
  function tomb(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    K.rr(gg, -58, 6, 116, 40, 4, '#f6efdc', '#d3c09a', 1.6);
    S(gg, 'path', { d: 'M-44,6 q0,-22 44,-22 q44,0 44,22 Z', fill: K.grad(sv, [['#f7d97a', 0], ['#d9a92f', 1]], { vertical: 1 }), stroke: '#b8902a', 'stroke-width': 1.2 });
    [-62, 62].forEach(function (dx) { S(gg, 'rect', { x: dx - 4, y: -26, width: 8, height: 62, rx: 2, fill: '#f7f2e6', stroke: '#cfc4a8', 'stroke-width': 1 }); });
    at(gg, x, y, s); return gg;
  }
  function coin(sv, x, y, s, fill) {
    var gg = G(sv); s = s || 1;
    S(gg, 'circle', { cx: 0, cy: 0, r: 12, fill: fill || '#f0c14b', stroke: '#c9a233', 'stroke-width': 1.4 });
    S(gg, 'circle', { cx: 0, cy: 0, r: 5, fill: 'none', stroke: '#c9a233', 'stroke-width': 1.2 });
    at(gg, x, y, s); return gg;
  }

  function calendar(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    K.rr(gg, -46, -40, 92, 80, 8, '#fffdf8', '#d9cdb4', 1.8);
    S(gg, 'rect', { x: -46, y: -40, width: 92, height: 22, rx: 6, fill: '#c9584b' });
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) S(gg, 'rect', { x: -34 + c * 20, y: -8 + r * 18, width: 12, height: 11, rx: 2, fill: '#f0e7d4' });
    at(gg, x, y, s); return gg;
  }

  /* سرِ صحنه: نوار عنوان هم‌رنگ موضوع */
  function head(sv, label, fill, stroke, ink) {
    var h = card(sv, 380, 62, 620, 42, fill || '#eef4fb', stroke || '#c9d8e8');
    text(h, 0, 0, label, 15.5, ink || '#2f4a63', 900);
    return h;
  }
  function answer(sv, line1, line2, tint) {
    var a = card(sv, 380, 434, 620, 44, tint || '#ffffff', '#e2ddd2');
    text(a, 0, 0, line1, 12.8, '#33413c', 900);
    var out = { main: a, second: null };
    if (line2) {
      var b = card(sv, 380, 482, 620, 36, '#fdfbf3', '#e2ddd2');
      text(b, 0, 0, line2, 12.2, '#5a5140', 800);
      out.second = b;
    }
    return out;
  }

  /* ── ۱. اختلاف بر سر جانشینی ── */
  A.succession = function (sv, o) {
    bg(sv, '#f6f4ff'); stage(sv);
    var life = (function () { var d = dust(sv, 14, 60, 130, 640, 290, '#fff3d0'); return function (t) { d(t, .26); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var hd = head(sv, 'اختلاف بر سر جانشینی پیامبر', '#efeafc', '#cfc2ea', '#463393');
    var floor = G(sv); S(floor, 'path', { d: 'M-320,60 q160,-24 320,0 q160,24 320,0 v80 h-640 Z', fill: '#ece7f8' }); op(floor, 1); at(floor, 380, 300);
    var group1 = crowd(sv, 250, 300, 4, 1.05, 40);
    var group2 = crowd(sv, 512, 300, 4, 1.05, 40);
    var gapMark = G(sv); S(gapMark, 'path', { d: 'M0,-30 v60', stroke: '#c9584b', 'stroke-width': 3, 'stroke-dasharray': '7 7' }); at(gapMark, 381, 296);
    var gh = G(sv); K.rr(gh, -110, -26, 220, 52, 26, '#fff7e6', '#ecd3a6', 1.8); text(gh, 0, 0, 'غدیر خُم', 16, '#8a5a12', 900, { anchor: 'middle' }); at(gh, 380, 190);
    var arr = arrow(sv, 380, 220, 380, 262, '#b9a06a', 3, '7 6');
    var ans = answer(sv, 'پیامبر در غدیر خُم، جانشین خود را معرّفی کرد');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      op(floor, P(0, .2, .5));
      op(group1, P(0, .35, .6)); op(group2, P(0, .55, .6));
      op(gapMark, P(1, .25, .5)); pop(gh, 380, 190, P(1, .5, .6)); op(arr, P(1, .8, .4));
      op(sparkle(sv, 620, 160, 1.1), P(2, .3, .5));
      up(ans.main, 8, P(3, .3, .5)); op(check(sv, 668, 430, 1), P(3, .8, .4));
    };
  };

  /* ── ۲. بیعت با ابوبکر ── */
  A.bayat = function (sv, o) {
    bg(sv, '#f3f8f4'); stage(sv);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffeec6'); return function (t) { d(t, .22); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 150 } });
    var hd = head(sv, 'بیعت با ابوبکر', '#eaf6ee', '#bfe0cf', '#1f6b45');
    var sc = scroll(sv, 380, 208, 1.15, 240);
    var hand = G(sv);
    S(hand, 'path', { d: 'M-40,10 q16,-20 34,-4 q8,8 2,16 q-12,10 -36,-12 Z', fill: '#e8c48f', stroke: '#c9a277', 'stroke-width': 1.4 });
    at(hand, 380, 246);
    var c1 = crowd(sv, 380, 330, 5, 1.0, 46);
    var quiet = G(sv); K.rr(quiet, -150, -20, 300, 40, 20, '#fdfbf3', '#e2ddd2', 1.6); text(quiet, 0, 0, 'علی (ع) و یارانش سکوت کردند', 12.4, '#5a5140', 800, { anchor: 'middle' }); at(quiet, 380, 158);
    var ans = answer(sv, 'بیعت یعنی پیمان پیروی از دستورات');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(sc, 380, 208, P(0, .25, .7)); op(hand, P(0, .6, .5));
      op(c1, P(1, .2, .6));
      op(quiet, P(1, .55, .55));
      up(ans.main, 8, P(2, .3, .5)); op(check(sv, 668, 430, 1), P(2, .8, .4));
    };
  };

  /* ── ۳. خلافت عمر و گسترش سرزمین‌ها ── */
  A.omar = function (sv) {
    bg(sv, '#fdf7ef'); stage(sv);
    var hd = head(sv, 'خلافت عمر و گسترش سرزمین‌ها', '#fdeee2', '#eccdb4', '#8a4a12');
    var map = G(sv); K.rr(map, 60, 108, 640, 250, 18, '#fffdf6', '#e0d8c2', 2); op(map, 1);
    var iran = G(sv); S(iran, 'path', { d: 'M-92,-40 q64,-26 118,12 q26,24 -8,54 q-56,24 -104,-6 q-24,-28 -6,-60 Z', fill: '#e3f0e6', stroke: '#a8c9b4', 'stroke-width': 2 }); at(iran, 262, 232);
    var arab = G(sv); S(arab, 'path', { d: 'M-80,-34 q60,-16 106,20 q22,26 -8,50 q-52,18 -94,-8 q-16,-26 -4,-62 Z', fill: '#f6efe0', stroke: '#d6c8a6', 'stroke-width': 2 }); at(arab, 470, 250);
    var tagI = pill(sv, 262, 300, 'ایران', '#eaf6ee', '#1f6b45', 13, '#bfe0cf');
    var tagA = pill(sv, 470, 314, 'قلمرو اسلام', '#fff7e6', '#8a5a12', 12.5, '#ecd3a6');
    var bn = banner(sv, 660, 300, 1.0, '#2f7d5a');
    var ans = answer(sv, 'ایران در زمان عمر به قلمرو اسلام افزوده شد', 'دومین خلیفه، ده سال خلافت کرد');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      op(map, P(0, .2, .5));
      pop(arab, 470, 250, P(0, .35, .6)); op(tagA, P(0, .6, .4));
      pop(iran, 262, 232, P(1, .2, .7)); op(tagI, P(1, .5, .4));
      op(bn, P(1, .7, .5));
      up(ans.main, 8, P(2, .25, .5)); up(ans.second, 8, P(2, .6, .5));
      op(check(sv, 668, 430, 1), P(2, .9, .4));
    };
  };

  /* ── ۴. پایان خلافت عمر ── */
  A.omarEnd = function (sv) {
    bg(sv, '#f7f6f2'); stage(sv);
    var hd = head(sv, 'پایان ده سال خلافت', '#eef2f7', '#ccd8e4', '#2f4a63');
    var ten = G(sv);
    for (var i = 0; i < 10; i++) S(ten, 'rect', { x: -160 + i * 34, y: -16, width: 22, height: 32, rx: 4, fill: i < 9 ? '#e8eef6' : '#f4d6d6', stroke: '#b9cbdb', 'stroke-width': 1.4 });
    at(ten, 380, 216);
    var lbl10 = pill(sv, 380, 264, 'ده سال', '#fdf6e4', '#8a5a12', 13, '#ecd3a6');
    var cand = lamp(sv, 300, 320, .9);
    var rose = G(sv); S(rose, 'circle', { cx: 0, cy: 0, r: 10, fill: '#e88fa4' }); S(rose, 'path', { d: 'M0,0 v30', stroke: '#6c9a72', 'stroke-width': 3 }); at(rose, 470, 320);
    var ans = answer(sv, 'عمر پس از ده سال خلافت مجروح شد و درگذشت');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#eef2f8'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      op(ten, P(0, .2, .5));
      ten.children && null;
      op(lbl10, P(0, .55, .4));
      op(cand, P(1, .2, .5)); op(rose, P(1, .4, .5));
      up(ans.main, 8, P(1, .65, .5));
      op(check(sv, 668, 430, 1), P(1, .9, .4));
    };
  };

  /* ── ۵. خلافت عثمان و نارضایتی ── */
  A.othman = function (sv) {
    bg(sv, '#fbf6f2'); stage(sv);
    var hd = head(sv, 'خلافت عثمان و نارضایتی مردم', '#f6ede6', '#e0cbb9', '#7b4a2a');
    var gov = G(sv);
    [[-150, '#f4d6d6'], [0, '#f4d6d6'], [150, '#e8f0f6']].forEach(function (d, i) {
      var gg = g(gov);
      K.rr(gg, d[0] - 56, -22, 112, 44, 10, d[1], '#d9b3b3', 1.4);
      text(gg, d[0], 0, i < 2 ? 'حاکم ستمگر' : 'حاکم دادگر', 11.5, '#8a4a12', 800, { anchor: 'middle' });
    });
    at(gov, 380, 190);
    var people = crowd(sv, 380, 300, 6, 1.0, 42);
    var ask = G(sv); K.rr(ask, -170, -22, 340, 44, 22, '#fffdf6', '#e6d3ae', 1.6); text(ask, 0, 0, 'مردم: حاکمان ستمگر را برکنار کن', 11.8, '#8a5a12', 800, { anchor: 'middle' }); at(ask, 380, 246);
    var no = G(sv); S(no, 'path', { d: 'M-12,-12 l24,24 M12,-12 l-24,24', stroke: '#c9584b', 'stroke-width': 4, 'stroke-linecap': 'round' }); at(no, 640, 200);
    var ans = answer(sv, 'خلیفه به خواستهٔ مردم توجّهی نکرد');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      op(gov, P(0, .2, .6));
      op(people, P(1, .2, .6));
      pop(ask, 380, 300, P(2, .25, .6)); op(no, P(2, .7, .5));
      up(ans.main, 8, P(3, .3, .5));
      op(check(sv, 668, 430, 1), P(3, .8, .4));
    };
  };

  /* ── ۶. محاصرهٔ خانهٔ عثمان ── */
  A.siege = function (sv) {
    bg(sv, '#f8f3ef'); stage(sv);
    var hd = head(sv, 'محاصرهٔ خانهٔ عثمان', '#f6ebe4', '#dcc4b4', '#7b4a2a');
    var h = house(sv, 380, 300, 1.5, '#e6d3ae');
    var ring = G(sv);
    S(ring, 'ellipse', { cx: 0, cy: 12, rx: 140, ry: 66, fill: 'none', stroke: '#c9584b', 'stroke-width': 3, 'stroke-dasharray': '10 8' });
    at(ring, 380, 300);
    var c = crowd(sv, 380, 330, 7, .9, 38);
    var calm = G(sv); K.rr(calm, -150, -20, 300, 40, 20, '#eaf6ee', '#bfe0cf', 1.6); text(calm, 0, 0, 'تلاش حضرت علی (ع) برای آرام‌کردن', 11.8, '#1f6b45', 800, { anchor: 'middle' }); at(calm, 380, 178);
    var ans = answer(sv, 'نارضایتی و حمله به خانهٔ عثمان', 'ستم حاکمان، آرامش جامعه را از بین برد');
    var life = (function () { var d = dust(sv, 14, 60, 130, 640, 280, '#fff0cf'); return function (t) { d(t, .26); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(h, 380, 300, P(0, .25, .7));
      op(ring, P(0, .6, .5)); op(c, P(0, .8, .5));
      pop(calm, 380, 178, P(1, .25, .6));
      up(ans.main, 8, P(1, .65, .5)); up(ans.second, 8, P(1, .85, .5));
      op(check(sv, 668, 430, 1), P(2, .3, .4));
    };
  };

  /* ── ۷. خلافت حضرت علی (ع) ── */
  A.aliCaliph = function (sv, o) {
    bg(sv, '#f4f8f6'); stage(sv);
    var life = (function () { var d = dust(sv, 14, 60, 130, 640, 290, '#fff3d0'); return function (t) { d(t, .26); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 552, y: 372, w: 168 } });
    var hd = head(sv, 'خلافت حضرت علی (ع) و شهر کوفه', '#eaf6f1', '#bfe0d5', '#0f6e5f');
    var m = mapSham(sv, 380, 220, 600, 230);
    var dot = G(sv); S(dot, 'circle', { cx: 0, cy: 0, r: 7, fill: '#2f9e44', stroke: '#fff', 'stroke-width': 2 }); at(dot, 366, 232);
    var name = pill(sv, 366, 272, 'کوفه', '#eaf6f1', '#0f6e5f', 12.5, '#bfe0d5');
    var mosqueS = mosque(sv, 560, 250, .85);
    var c = crowd(sv, 380, 318, 6, .95, 42);
    var ans = answer(sv, 'مسلمانان با حضرت علی (ع) بیعت کردند', 'کوفه، در عراق، مرکز خلافت شد');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(m, 380, 220, P(0, .2, .7));
      pop(dot, 366, 232, P(1, .2, .5)); op(name, P(1, .45, .4));
      op(mosqueS, P(1, .6, .5));
      op(c, P(1, .8, .5));
      up(ans.main, 8, P(2, .3, .5)); up(ans.second, 8, P(2, .6, .5));
      op(check(sv, 668, 430, 1), P(2, .9, .4));
    };
  };

  /* ── ۸. عدالت و ساده‌زیستی ── */
  A.justice = function (sv, o) {
    bg(sv, '#fdfaf3'); stage(sv);
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#fff6e0'); return function (t) { d(t, .22); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var hd = head(sv, 'عدالت و ساده‌زیستی', '#fdf3e4', '#ecd9bd', '#8a5a12');
    var sc = scales(sv, 300, 250, 1.2);
    var treasury = G(sv); K.rr(treasury, -70, -34, 140, 68, 8, '#f3e7d0', '#cdb48a', 2); S(treasury, 'path', { d: 'M-70,-34 h140', stroke: '#cdb48a', 'stroke-width': 3 }); S(treasury, 'circle', { cx: 0, cy: 0, r: 9, fill: '#e8c14a', stroke: '#c9a233', 'stroke-width': 1.4 }); at(treasury, 566, 262);
    var lock = G(sv); S(lock, 'rect', { x: -12, y: -8, width: 24, height: 20, rx: 4, fill: '#c9a233' }); S(lock, 'path', { d: 'M-7,-8 v-8 a7,7 0 0 1 14,0 v8', fill: 'none', stroke: '#c9a233', 'stroke-width': 3 }); at(lock, 566, 226);
    var bread = G(sv); S(bread, 'ellipse', { cx: 0, cy: 0, rx: 26, ry: 14, fill: '#e8c48f', stroke: '#cdae7d', 'stroke-width': 1.4 }); at(bread, 150, 300);
    var cup = G(sv); S(cup, 'path', { d: 'M-9,-10 h18 l-3,20 h-12 Z', fill: '#fdfbf3', stroke: '#cfc4a8', 'stroke-width': 1.4 }); at(cup, 204, 300);
    var ans = answer(sv, 'زندگی ساده، عدالت و بستن دست ستمگران از بیت‌المال');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(sc, 300, 250, P(0, .25, .7));
      op(treasury, P(0, .55, .6)); op(lock, P(0, .8, .5));
      op(bread, P(1, .2, .5)); op(cup, P(1, .35, .5));
      up(ans.main, 8, P(1, .6, .5));
      op(check(sv, 668, 430, 1), P(1, .9, .4));
    };
  };

  /* ── ۹. خلفای راشدین ── */
  A.rashidin = function (sv) {
    bg(sv, '#f7f7fb'); stage(sv);
    var hd = head(sv, 'چهار خلیفهٔ نخستین (خلفای راشدین)', '#eef0fa', '#cdd4ee', '#3b4a8f');
    var names = ['ابوبکر', 'عمر', 'عثمان', 'حضرت علی (ع)'];
    var cols = ['#dbe9f6', '#e6f2e9', '#f8ecd8', '#efe4f7'];
    var pills = names.map(function (n, i) {
      var gg = G(sv); K.rr(gg, -66, -34, 132, 68, 14, cols[i], '#cbbfda', 1.6);
      text(gg, 0, 0, n, 13.2, '#33413c', 900, { anchor: 'middle' });
      at(gg, 140 + i * 160, 240); return gg;
    });
    var line = G(sv); S(line, 'line', { x1: 60, y1: 0, x2: 560, y2: 0, stroke: '#c7cee6', 'stroke-width': 3, 'stroke-dasharray': '8 8' }); at(line, 380, 300);
    var ans = answer(sv, 'ابوبکر، عمر، عثمان و حضرت علی (ع)', 'به این چهار نفر، خلفای راشدین می‌گویند');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      pills.forEach(function (p, i) { pop(p, 140 + i * 160, 240, P(0, .2 + i * .16, .55)); });
      op(line, P(1, .2, .5));
      up(ans.main, 8, P(1, .5, .5)); up(ans.second, 8, P(1, .75, .5));
      op(check(sv, 668, 430, 1), P(2, .3, .4));
    };
  };

  /* ── ۱۰. جنگ صِفّین ── */
  A.siffin = function (sv, o) {
    bg(sv, '#f6f3ee'); stage(sv);
    var life = (function () { var d = dust(sv, 18, 60, 170, 640, 250, '#fff0cf'); return function (t) { d(t, .3); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 46, y: 302, w: 118 } });
    var hd = head(sv, 'جنگ صِفّین', '#f3ece1', '#dcc9ae', '#7b5320');
    var m = mapSham(sv, 380, 200, 560, 180);
    var sham = pill(sv, 520, 220, 'شام (سوریه)', '#fff7e6', '#8a5a12', 12.5, '#ecd3a6');
    var kufa = pill(sv, 250, 220, 'کوفه', '#eaf6f1', '#0f6e5f', 12.5, '#bfe0d5');
    var b1 = banner(sv, 250, 300, 1.0, '#2f7d5a');
    var b2 = banner(sv, 512, 300, 1.0, '#8f4a3a');
    var c1 = crowd(sv, 250, 330, 4, .8, 34);
    var c2 = crowd(sv, 512, 330, 4, .8, 34);
    var mu = pill(sv, 512, 296, 'معاویه', '#fdecea', '#8f2f24', 12, '#e6b8b0');
    var ans = answer(sv, 'معاویه از فرمان امام علی (ع) سرپیچی کرد', 'و میان آن دو جنگ درگرفت');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(m, 380, 200, P(0, .2, .7));
      op(sham, P(1, .3, .4)); op(mu, P(1, .5, .4));
      op(kufa, P(1, .7, .4));
      op(b1, P(2, .2, .5)); op(c1, P(2, .35, .5));
      op(b2, P(2, .55, .5)); op(c2, P(2, .7, .5));
      up(ans.main, 8, P(3, .3, .5)); up(ans.second, 8, P(3, .6, .5));
      op(check(sv, 668, 430, 1), P(3, .9, .4));
    };
  };

  /* ── ۱۱. قرآن بر نیزه ── */
  A.quranSpears = function (sv) {
    bg(sv, '#f7f4ee'); stage(sv);
    var hd = head(sv, 'حیلهٔ قرآن بر نیزه', '#f3ece1', '#dcc9ae', '#7b5320');
    var spears = [];
    for (var i = 0; i < 4; i++) {
      var gg = G(sv);
      S(gg, 'line', { x1: 0, y1: 0, x2: 0, y2: 108, stroke: '#a08863', 'stroke-width': 4 });
      S(gg, 'path', { d: 'M0,-14 l10,16 h-20 Z', fill: '#b9a06a' });
      K.rr(gg, -14, -44, 28, 34, 3, '#fffaf0', '#cdb98f', 1.4);
      S(gg, 'path', { d: 'M-8,-34 h16 M-8,-24 h16', stroke: '#cdb98f', 'stroke-width': 1.6 });
      at(gg, 200 + i * 112, 200);
      spears.push(gg);
    }
    var shout = G(sv); K.rr(shout, -190, -24, 380, 48, 24, '#fffdf6', '#e6d3ae', 1.6);
    text(shout, 0, 0, '«ما همه پیرو این کتابیم و نباید بجنگیم»', 12, '#8a5a12', 800, { anchor: 'middle' });
    at(shout, 380, 350);
    var stopped = crowd(sv, 380, 300, 5, .85, 44);
    var ans = answer(sv, 'برخی از سپاهیان از جنگ دست کشیدند', 'امام علی (ع) تلاش کرد آنان را آگاه کند، امّا نشد');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      spears.forEach(function (s, i) { pop(s, 200 + i * 112, 200, P(1, .15 + i * .15, .5)); });
      pop(shout, 380, 350, P(1, .8, .5));
      op(stopped, P(2, .2, .55));
      up(ans.main, 8, P(2, .55, .5)); up(ans.second, 8, P(2, .8, .5));
      op(check(sv, 668, 430, 1), P(3, .3, .4));
    };
  };

  /* ── ۱۲. حکمیت و فریب ── */
  A.hokam = function (sv) {
    bg(sv, '#f6f5f8'); stage(sv);
    var hd = head(sv, 'حکمیت: دو نماینده، یک فریب', '#efeef7', '#cfcbe4', '#463a8f');
    var p1 = person(sv, 250, 300, 1.15, '#3f8f6b', '#a8cfb8');
    var p2 = person(sv, 512, 300, 1.15, '#8f4a3a', '#cfa79a');
    var t1 = pill(sv, 250, 214, 'ابوموسیٰ اشعری (ساده‌لوح)', '#eaf6ee', '#1f6b45', 11.2, '#bfe0cf');
    var t2 = pill(sv, 512, 214, 'عمروعاص (حیله‌گر)', '#fdecea', '#8f2f24', 11.2, '#e6b8b0');
    var tableG = G(sv); K.rr(tableG, -70, -14, 140, 28, 8, '#f3e7d0', '#cdb48a', 1.6); at(tableG, 380, 320);
    var trick = G(sv); S(trick, 'path', { d: 'M-24,-14 q24,28 48,0', fill: 'none', stroke: '#c9a233', 'stroke-width': 4 }); at(trick, 424, 286);
    var cross = G(sv); S(cross, 'path', { d: 'M-40,-26 l80,52 M40,-26 l-80,52', stroke: '#c9584b', 'stroke-width': 3, 'stroke-dasharray': '7 6' }); at(cross, 380, 372);
    var ans = answer(sv, 'ابوموسیٰ فریب خورد و معاویه خلیفه اعلام شد', 'حکمیت به سود معاویه تمام شد');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(p1, 250, 300, P(0, .2, .6)); op(t1, P(0, .45, .4));
      pop(p2, 512, 300, P(1, .2, .6)); op(t2, P(1, .45, .4));
      pop(tableG, 380, 320, P(1, .65, .5));
      op(trick, P(2, .2, .5)); op(cross, P(2, .5, .5));
      up(ans.main, 8, P(3, .3, .5)); up(ans.second, 8, P(3, .6, .5));
      op(check(sv, 668, 430, 1), P(3, .9, .4));
    };
  };

  /* ── ۱۳. خوارج ── */
  A.khawarej = function (sv) {
    bg(sv, '#f7f4f2'); stage(sv);
    var hd = head(sv, 'خوارج؛ گروهی که راه را گم کرد', '#f4ece8', '#dcc7bd', '#7b3a2a');
    var main = crowd(sv, 300, 300, 6, 1.0, 42);
    var split = G(sv);
    [[0, -1], [1, 1]].forEach(function () {});
    var outc1 = person(sv, 560, 300, 1.0, '#8f4a3a', '#cfa79a');
    var outc2 = person(sv, 620, 306, .92, '#8f4a3a', '#cfa79a');
    var arr = arrow(sv, 440, 290, 520, 292, '#c9584b', 3, '7 6');
    var warn = G(sv); S(warn, 'path', { d: 'M0,-24 L24,20 H-24 Z', fill: '#fdecea', stroke: '#c9584b', 'stroke-width': 2.2 }); S(warn, 'path', { d: 'M0,-12 v14', stroke: '#c9584b', 'stroke-width': 3 }); S(warn, 'circle', { cx: 0, cy: 12, r: 2.4, fill: '#c9584b' }); at(warn, 380, 170);
    var lbl = pill(sv, 380, 216, 'سرپیچی از امام و آزار مسلمانان', '#fdecea', '#8f2f24', 11.6, '#e6b8b0');
    var ans = answer(sv, 'خوارج به جای پذیرش اشتباه، با امام خود دشمن شدند');
    var life = (function () { var d = dust(sv, 12, 60, 130, 640, 280, '#eef2f8'); return function (t) { d(t, .22); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      op(main, P(0, .2, .55));
      op(arr, P(1, .25, .5)); op(outc1, P(1, .45, .5)); op(outc2, P(1, .6, .5));
      pop(warn, 380, 170, P(1, .75, .5)); op(lbl, P(1, .9, .4));
      up(ans.main, 8, P(2, .4, .5));
      op(check(sv, 668, 430, 1), P(1, .95, .4));
    };
  };

  /* ── ۱۴. نَهروان و عدالت ── */
  A.nahrawan = function (sv, o) {
    bg(sv, '#f5f7f2'); stage(sv);
    var life = (function () { var d = dust(sv, 14, 60, 150, 640, 270, '#fff0cf'); return function (t) { d(t, .26); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var hd = head(sv, 'جنگ نَهروان و پنج سال عدالت', '#eef6ec', '#c8e0c4', '#2f6b3a');
    var sc = scales(sv, 250, 230, 1.1);
    var b1 = banner(sv, 470, 250, 1.0, '#2f7d5a');
    var b2 = banner(sv, 560, 250, .9, '#8f4a3a');
    var clash = G(sv); S(clash, 'path', { d: 'M-16,-16 l32,32 M16,-16 l-32,32', stroke: '#b08a5a', 'stroke-width': 4, 'stroke-linecap': 'round' }); at(clash, 515, 200);
    var years = G(sv);
    for (var i = 0; i < 5; i++) S(years, 'rect', { x: -84 + i * 36, y: -14, width: 26, height: 28, rx: 4, fill: '#eaf6ee', stroke: '#bfe0cf', 'stroke-width': 1.4 });
    at(years, 380, 336);
    var lblY = pill(sv, 380, 372, 'پنج سال خلافت', '#eaf6ee', '#1f6b45', 12, '#bfe0cf');
    var orphan = person(sv, 200, 330, .9, '#5f8fbf', '#a8c4d8');
    var orphan2 = person(sv, 244, 336, .8, '#b4708f', '#d8a3b8');
    var h1 = heart(sv, 222, 288, .7);
    var ans = answer(sv, 'امام علی (ع) در جنگ نَهروان پیروز شد', 'و در پنج سال، عدالت را در جامعه برقرار کرد');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(sc, 250, 230, P(0, .25, .7));
      op(b1, P(1, .2, .5)); op(b2, P(1, .35, .5)); op(clash, P(1, .5, .5));
      op(years, P(1, .7, .5)); op(lblY, P(1, .85, .4));
      op(orphan, P(2, .2, .5)); op(orphan2, P(2, .35, .5)); op(h1, P(2, .5, .5));
      up(ans.main, 8, P(2, .7, .5)); up(ans.second, 8, P(2, .9, .5));
    };
  };

  /* ── ۱۵. شهادت امام علی (ع) ── */
  A.mihrab = function (sv, o) {
    bg(sv, '#f4f7f4'); stage(sv);
    var life = (function () { var d = dust(sv, 14, 60, 120, 640, 300, '#ffeec6'); return function (t) { d(t, .26); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 150 } });
    var hd = head(sv, 'شهادت امام علی (ع) در محراب', '#eef4ef', '#c8dcc9', '#2f6b3a');
    var mh = mihrab(sv, 380, 258, 1.35);
    var lampG = lamp(sv, 380, 236, .9);
    var date = calendar(sv, 190, 250, 1.0);
    var d19 = pill(sv, 190, 330, '۱۹ رمضان', '#fdf6e4', '#8a5a12', 12, '#ecd3a6');
    var d21 = pill(sv, 190, 368, '۲۱ رمضان', '#fdecea', '#8f2f24', 12, '#e6b8b0');
    var star1 = star(sv, 570, 210, 12, '#f0c14b'), star2 = star(sv, 620, 250, 9, '#f0c14b');
    var ans = answer(sv, 'در محراب مسجد کوفه، در ماه رمضان', '۱۹ رمضان مجروح و ۲۱ رمضان به شهادت رسید');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(mh, 380, 258, P(0, .2, .7)); op(lampG, P(0, .5, .5));
      pop(date, 190, 250, P(0, .7, .6)); op(d19, P(1, .3, .4)); op(d21, P(1, .55, .4));
      op(star1, P(1, .75, .5)); op(star2, P(2, .2, .5));
      up(ans.main, 8, P(2, .5, .5)); up(ans.second, 8, P(2, .75, .5));
    };
  };

  /* ── ۱۶. خلافت امام حسن (ع) ── */
  A.hasan = function (sv) {
    bg(sv, '#f4f7fa'); stage(sv);
    var hd = head(sv, 'خلافت امام حسن (ع)', '#eaf1fa', '#c6d8ea', '#2f5a86');
    var c = crowd(sv, 300, 300, 6, 1.0, 42);
    var bayat = G(sv); K.rr(bayat, -130, -22, 260, 44, 22, '#eaf6ee', '#bfe0cf', 1.6); text(bayat, 0, 0, 'بیعت پیروان با امام حسن (ع)', 11.6, '#1f6b45', 800, { anchor: 'middle' }); at(bayat, 300, 176);
    var march = crowd(sv, 570, 330, 4, .85, 34);
    var arr = arrow(sv, 490, 300, 420, 300, '#c9584b', 3, '7 6');
    var flag = banner(sv, 640, 280, .9, '#8f4a3a');
    var split = G(sv); S(split, 'path', { d: 'M0,-26 v52', stroke: '#c9a233', 'stroke-width': 3, 'stroke-dasharray': '7 6' }); at(split, 570, 250);
    var ans = answer(sv, 'معاویه با سپاه به عراق آمد', 'سپاه امام حسن (ع) از هم پاشید');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      op(c, P(0, .2, .55)); pop(bayat, 300, 176, P(0, .5, .6));
      op(flag, P(1, .2, .5)); op(march, P(1, .4, .5)); op(arr, P(1, .55, .5));
      op(split, P(2, .2, .5));
      up(ans.main, 8, P(2, .5, .5)); up(ans.second, 8, P(2, .75, .5));
      op(check(sv, 668, 430, 1), P(2, .95, .4));
    };
  };

  /* ── ۱۷. صلح امام حسن (ع) ── */
  A.peace = function (sv) {
    bg(sv, '#f8f6f1'); stage(sv);
    var hd = head(sv, 'صلح‌نامه و پیمان‌شکنی', '#f4efe4', '#ddd0b2', '#7b5a20');
    var sc = scroll(sv, 380, 230, 1.25, 260);
    var seal = G(sv); S(seal, 'circle', { cx: 0, cy: 0, r: 20, fill: '#f6e2b8', stroke: '#c9a233', 'stroke-width': 2 }); S(seal, 'path', { d: 'M-8,0 l6,8 l12,-16', fill: 'none', stroke: '#2f9e44', 'stroke-width': 4, 'stroke-linecap': 'round' }); at(seal, 470, 268);
    var broken = G(sv); S(broken, 'path', { d: 'M-30,-14 q30,20 0,28', fill: 'none', stroke: '#c9584b', 'stroke-width': 4 }); at(broken, 300, 268);
    var ans = answer(sv, 'امام حسن (ع) برای مصلحت مسلمانان صلح کرد', 'امّا معاویه به شرایط صلح‌نامه عمل نکرد');
    var life = (function () { var d = dust(sv, 12, 60, 120, 640, 300, '#ffffff'); return function (t) { d(t, .2); }; })();
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(sc, 380, 230, P(0, .2, .7)); op(seal, P(0, .6, .55));
      op(broken, P(1, .3, .5));
      up(ans.main, 8, P(1, .55, .5)); up(ans.second, 8, P(1, .8, .5));
      op(check(sv, 668, 430, 1), P(2, .3, .4));
    };
  };

  /* ── ۱۸. حکومت بنی‌امیه ── */
  A.omavi = function (sv, o) {
    bg(sv, '#f7f3ee'); stage(sv);
    var life = (function () { var d = dust(sv, 14, 60, 120, 640, 300, '#ffeec6'); return function (t) { d(t, .26); }; })();
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });
    var hd = head(sv, 'تأسیس حکومت بنی‌امیه', '#f4ece0', '#ddc9a8', '#7b5320');
    var palace = G(sv);
    K.rr(palace, -150, -6, 300, 82, 6, '#f6efdc', '#d3c09a', 2);
    S(palace, 'path', { d: 'M-150,-6 q30,-46 60,0 q30,-46 60,0 q30,-46 60,0 q30,-46 60,0 q30,-46 60,0 Z', fill: '#efe3c8', stroke: '#d3c09a', 'stroke-width': 1.6 });
    [-120, -40, 40, 120].forEach(function (dx) { S(palace, 'rect', { x: dx - 9, y: 20, width: 18, height: 30, rx: 9, fill: '#cdb48a' }); });
    at(palace, 380, 250);
    var coins = [coin(sv, 200, 330, 1), coin(sv, 236, 344, .85), coin(sv, 168, 348, .75)];
    var crown = G(sv); S(crown, 'path', { d: 'M-26,10 l6,-26 l14,14 l6,-20 l6,20 l14,-14 l6,26 Z', fill: '#f0c14b', stroke: '#c9a233', 'stroke-width': 1.6 }); at(crown, 566, 320);
    var tag = pill(sv, 566, 372, 'جانشینی یزید', '#fdecea', '#8f2f24', 12, '#e6b8b0');
    var ans = answer(sv, 'دربار باشکوه از بیت‌المال، جانشینی یزید', 'و تأسیس حکومت بنی‌امیه (امویان)');
    return function (t, P, x) {
      P = capP(P, x);
      life(x && x.clk != null ? x.clk : t);
      storyDraw(AR, t, P);
      pop(hd, 380, 62, P(0, .04, .8));
      pop(palace, 380, 250, P(0, .2, .7));
      coins.forEach(function (c, i) { op(c, P(1, .2 + i * .15, .5)); });
      pop(crown, 566, 320, P(1, .7, .6)); op(tag, P(1, .9, .4));
      up(ans.main, 8, P(2, .3, .5)); up(ans.second, 8, P(2, .6, .5));
      op(check(sv, 668, 430, 1), P(2, .9, .4));
    };
  };

  return A;
});
