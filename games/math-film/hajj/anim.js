/*
 * Film: بازگشت از سفر حج — پایهٔ پنجم مطالعات اجتماعی (درس ۱۵)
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
  function story(sv, o, box) {
    if (!o || !o.art) return null;
    return K.art(sv, o.art, box || { top: 22, small: { x: 588, y: 96, w: 156 } });
  }
  /* ── جانِ صحنه: غبار معلق، بخار، برگ، ستاره و موج ── */
  function dust(sv, n, x, y, w, h, col) {
    var ps = [];
    for (var i = 0; i < n; i++) {
      ps.push({ el: Sg(sv, 'circle', { r: .9 + (i % 4) * .5, fill: col || '#fff8e2' }),
        x: x + (i * 137 % w), y: y + (i * 83 % h), vy: 5 + (i % 5) * 4, ph: i * 1.9, amp: 5 + (i % 3) * 6 });
    }
    return function (t, a) {
      ps.forEach(function (q) {
        var yy = y + (((q.y - y) - t * q.vy) % h + h) % h;
        at(q.el, q.x + Math.sin(t * .55 + q.ph) * q.amp, yy);
        q.el.setAttribute('opacity', ((a == null ? .5 : a) * (.3 + .7 * Math.abs(Math.sin(t * .6 + q.ph)))).toFixed(3));
      });
    };
  }
  function rise(els, t, x, y, h, sp) {
    els.forEach(function (e, i) {
      var k = ((((t * (sp || .4)) + i * .33) % 1) + 1) % 1;
      at(e, x + Math.sin(t * .8 + i * 1.7) * 7, y - k * (h || 40));
      e.setAttribute('opacity', (.6 * Math.sin(Math.PI * k)).toFixed(3));
    });
  }
  function waveX(els, t, amp, sp) {
    els.forEach(function (e, i) {
      e.setAttribute('transform', 'translate(' + (Math.sin(t * (sp || .8) + i * .7) * (amp || 6)).toFixed(2) + ' 0)');
    });
  }
  function storyDraw(AR, t, P) {
    if (!AR) return;
    AR.set(Math.max(0, 1 - P(0, .18, 1.1)), t);   /* تصویر تمام‌بوم کمی بیشتر می‌ماند، بعد نرم جمع می‌شود */
    op(AR.g, 1 - P(2, .12, .5));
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
  function blob(sv, cx, cy, rx, ry, fill, stroke, rot) {
    var gg = G(sv);
    S(gg, 'ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: fill, stroke: stroke || 'none', 'stroke-width': 1.6, transform: rot ? 'rotate(' + rot + ' ' + cx + ' ' + cy + ')' : null });
    return gg;
  }
  /* ── شکل‌های این درس ── */
  function kaaba(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -38, y: -32, width: 76, height: 64, rx: 2, fill: K.grad(sv, [['#33373d', 0], ['#191c20', 1]], { vertical: 1 }), stroke: '#0f1114', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -40, y: -13, width: 80, height: 10, fill: K.grad(sv, [['#f9e08a', 0], ['#c9a233', 1]], { vertical: 1 }), stroke: '#a5842a', 'stroke-width': .8 });
    S(gg, 'rect', { x: -38, y: -2, width: 12, height: 34, fill: '#f6f3ea', opacity: .92 });
    S(gg, 'rect', { x: 2, y: 10, width: 12, height: 22, rx: 1.5, fill: '#e8c14a', stroke: '#b8901f', 'stroke-width': .8 });
    S(gg, 'rect', { x: -6, y: -32, width: 14, height: 5, fill: '#f2e6b8', opacity: .55 });
    at(gg, x, y, s); return gg;
  }
  function dome(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1; col = col || '#7fb7a3';
    S(gg, 'path', { d: 'M-26,16 a26,26 0 0 1 52,0 Z', fill: col, stroke: '#4f8a77', 'stroke-width': 1.4 });
    S(gg, 'rect', { x: -26, y: 16, width: 52, height: 14, fill: '#eae2cd', stroke: '#c9bfa4', 'stroke-width': 1.2 });
    S(gg, 'line', { x1: 0, y1: -26, x2: 0, y2: -34, stroke: '#c9a233', 'stroke-width': 2.4 });
    at(gg, x, y, s); return gg;
  }
  function minaret(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -7, y: -46, width: 14, height: 76, rx: 3, fill: '#f1ece0', stroke: '#cfc4a8', 'stroke-width': 1.3 });
    S(gg, 'path', { d: 'M-10,-46 L0,-62 L10,-46 Z', fill: '#8fbfa8', stroke: '#5c9b83', 'stroke-width': 1.2 });
    S(gg, 'rect', { x: -10, y: -18, width: 20, height: 5, fill: '#d9cfb4' });
    at(gg, x, y, s); return gg;
  }
  function person(sv, x, y, s, col, scarf) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-14,26 q0,-22 14,-22 q14,0 14,22 Z', fill: col || '#5f8fbf' });
    S(gg, 'circle', { cx: 0, cy: -12, r: 9, fill: '#f2d6bd' });
    S(gg, 'path', { d: 'M-9,-13 q0,-11 9,-11 q9,0 9,11 q-9,-5 -18,0 Z', fill: scarf || '#8fb7d6' });
    at(gg, x, y, s); return gg;
  }
  function camel(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1; col = col || '#c99a5b';
    S(gg, 'ellipse', { cx: -2, cy: -4, rx: 22, ry: 12, fill: col });
    S(gg, 'path', { d: 'M-16,-8 q6,-12 16,-12 q10,0 14,10', fill: col });
    S(gg, 'path', { d: 'M16,-8 q10,-2 12,-16 q1,-6 6,-5 q5,1 5,6', fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(gg, 'circle', { cx: 39, cy: -27, r: 5.5, fill: col });
    S(gg, 'path', { d: 'M-24,-6 q-6,2 -7,8', fill: 'none', stroke: col, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
    [[-16, 6], [-9, 6], [9, 6], [15, 6]].forEach(function (p) {
      S(gg, 'line', { x1: p[0], y1: p[1], x2: p[0], y2: p[1] + 14, stroke: col, 'stroke-width': 3.2, 'stroke-linecap': 'round' });
    });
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
  function dune(sv, x, y, w, fill) {
    var gg = G(sv);
    S(gg, 'path', { d: 'M' + x + ',' + y + ' q' + (w * .3) + ',-34 ' + (w * .55) + ',0 q' + (w * .25) + ',-22 ' + (w * .45) + ',0 Z', fill: fill || '#f3dfb3' });
    return gg;
  }
  function house(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -44, y: -10, width: 88, height: 54, fill: '#f3e6cf', stroke: '#d9c7a6', 'stroke-width': 1.6 });
    S(gg, 'path', { d: 'M-52,-10 L0,-46 L52,-10 Z', fill: '#c8776b', stroke: '#a95c51', 'stroke-width': 1.4 });
    S(gg, 'rect', { x: -12, y: 14, width: 24, height: 30, rx: 2, fill: '#8d6a4a' });
    S(gg, 'rect', { x: 18, y: -2, width: 16, height: 14, rx: 2, fill: '#bfe0ea', stroke: '#8fb7c6', 'stroke-width': 1.2 });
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
  function car(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-38,4 q2,-14 14,-16 l8,-10 q4,-4 12,-4 l16,0 q8,0 12,6 l6,8 q14,2 14,16 Z', fill: col || '#9ec5d8', stroke: '#6f97ab', 'stroke-width': 1.6 });
    S(gg, 'circle', { cx: -20, cy: 6, r: 8, fill: '#3c4650' }); S(gg, 'circle', { cx: 22, cy: 6, r: 8, fill: '#3c4650' });
    S(gg, 'circle', { cx: -20, cy: 6, r: 3, fill: '#cfd8e0' }); S(gg, 'circle', { cx: 22, cy: 6, r: 3, fill: '#cfd8e0' });
    at(gg, x, y, s); return gg;
  }
  function compass(sv, x, y, r) {
    var gg = G(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: K.grad(sv, [['#fdf8ea', 0], ['#f0e6cd', 1]]) , stroke: '#c9a233', 'stroke-width': 3 });
    for (var i = 0; i < 24; i++) {
      var a = i * Math.PI / 12;
      S(gg, 'line', { x1: Math.cos(a) * (r - 10), y1: Math.sin(a) * (r - 10), x2: Math.cos(a) * (r - 4), y2: Math.sin(a) * (r - 4), stroke: '#b9a873', 'stroke-width': 1.4 });
    }
    S(gg, 'line', { x1: -r + 18, y1: 0, x2: r - 18, y2: 0, stroke: '#cdbf9a', 'stroke-width': 1.2 });
    S(gg, 'line', { x1: 0, y1: -r + 18, x2: 0, y2: r - 18, stroke: '#cdbf9a', 'stroke-width': 1.2 });
    var L = r * .78;
    var needle = Sg(gg, 'g');
    S(needle, 'path', { d: 'M0,-' + L + ' L8,0 L0,0 Z', fill: '#c92a2a', stroke: '#8f1f1f', 'stroke-width': 1 });
    S(needle, 'path', { d: 'M0,' + L + ' L8,0 L0,0 Z', fill: '#adb7bd', stroke: '#8e989e', 'stroke-width': 1 });
    S(needle, 'circle', { cx: 0, cy: 0, r: 5, fill: '#8a6f2a' });
    at(gg, x, y);
    return { g: gg, needle: needle };
  }
  function scroll(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -46, y: -34, width: 92, height: 68, rx: 6, fill: '#f7efdb', stroke: '#c9b48a', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -52, y: -38, width: 12, height: 76, rx: 6, fill: '#e2d2ae', stroke: '#c9b48a', 'stroke-width': 1.2 });
    S(gg, 'rect', { x: -46, y: -38, width: 12, height: 76, rx: 6, fill: '#e2d2ae', stroke: '#c9b48a', 'stroke-width': 1.2 });
    for (var i = 0; i < 5; i++) S(gg, 'line', { x1: -30, y1: -18 + i * 12, x2: 26, y2: -18 + i * 12, stroke: '#b9a77f', 'stroke-width': 2 });
    at(gg, x, y, s); return gg;
  }
  function termite(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'ellipse', { cx: 0, cy: 0, rx: 9, ry: 6, fill: '#8a6a45' });
    S(gg, 'circle', { cx: 11, cy: -2, r: 5, fill: '#a3825a' });
    S(gg, 'line', { x1: 10, y1: -6, x2: 16, y2: -12, stroke: '#8a6a45', 'stroke-width': 1.6 });
    S(gg, 'line', { x1: 8, y1: -6, x2: 12, y2: -13, stroke: '#8a6a45', 'stroke-width': 1.6 });
    at(gg, x, y, s); return gg;
  }
  function flagMini(sv, x, y) {
    var gg = G(sv);
    S(gg, 'line', { x1: 0, y1: 0, x2: 0, y2: -22, stroke: '#8a6f4d', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M0,-22 L16,-17 L0,-12 Z', fill: '#2f9e44' });
    at(gg, x, y); return gg;
  }

  /* ── ۱. بازگشت مسافران ── */
  A.homecoming = function (sv, o) {
    bg(sv); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 588, y: 96, w: 156 } });

    var petals = [];
    for (var pt = 0; pt < 16; pt++) petals.push({ el: Sg(sv, 'ellipse', { rx: 3.4, ry: 1.9, fill: ['#f3b9c7', '#f7d9a8', '#cfe3d8'][pt % 3] }), x: 90 + (pt * 79) % 580, y: 112 + (pt * 53) % 260, sp: 13 + (pt % 4) * 8, ph: pt * .8 });
    var life = function (t) {
      petals.forEach(function (q, i) {
        var yy = 112 + ((q.y - 112 + t * q.sp) % 268);
        at(q.el, q.x + Math.sin(t * 1.1 + q.ph) * 18, yy, 1, 18 + Math.sin(t + i) * 40);
        q.el.setAttribute('opacity', (.85 * Math.sin(Math.PI * ((yy - 112) / 268))).toFixed(3));
      });
    };
    var head = card(sv, 380, 62, 610, 42, '#fdf1e3', '#f0d3b4');
    text(head, 0, 0, 'عصر پنجشنبه؛ خانهٔ سارا پر از جنب‌وجوش', 16, '#a9531a', 900);
    var street = K.rr(host(sv), 46, 424, 668, 58, 12, K.grad(sv, [['#e9e2d4', 0], ['#d7cdba', 1]], { vertical: 1 }), '#cbbfa8', 1.4);
    var h2 = house(sv, 138, 352, 1.05);
    var h1 = house(sv, 620, 344, .95);
    var bunt = bunting(sv, 92, 668, 214);
    var lamp = Sg(sv, 'path', { d: 'M120,232 q0,-14 12,-14 q12,0 12,14', fill: 'none', stroke: '#b9ae9c', 'stroke-width': 2 });
    var smoke = [0, 1, 2].map(function (i) {
      return Sg(sv, 'path', { d: 'M' + (150 + i * 6) + ',' + (196 - i * 12) + ' q10,-14 0,-26', fill: 'none', stroke: '#cbbfa8', 'stroke-width': 2, opacity: .8 });
    });
    var c1 = car(sv, 380, 300, 1.15, '#a9cbe0');
    var p1 = person(sv, 296, 322, 1.55, '#4f7faf', '#93bfd6');
    var p2 = person(sv, 468, 322, 1.5, '#c98099', '#e7b6c6');
    var wreath = Sg(sv, 'g');
    S(wreath, 'ellipse', { cx: 296, cy: 342, rx: 19, ry: 11, fill: 'none', stroke: '#2f9e44', 'stroke-width': 5 });
    [[288, 330], [304, 330], [296, 354], [286, 348], [306, 348]].forEach(function (p) {
      S(wreath, 'circle', { cx: p[0], cy: p[1], r: 3.4, fill: '#e8590c' });
    });
    var flowers = [0, 1, 2].map(function (i) {
      return Sg(sv, 'circle', { cx: 474 + i * 6, cy: 330 - i * 5, r: 5, fill: ['#f0a41d', '#c2255c', '#e8590c'][i] });
    });
    var k1 = pill(sv, 380, 120, 'زیارت قبول! رسیدن شما به خیر', '#f2fbf4', '#2f7d5a', 15, '#c8e2cf');
    var k2 = pill(sv, 380, 160, 'بوی اسپند همه‌جا را پر کرده بود', '#fff7e6', '#8a5a12', 13, '#e8d3ae');
    var sparks = [0, 1, 2, 3, 4, 5].map(function (i) {
      return Sg(sv, 'circle', { cx: 200 + i * 62, cy: 250 + (i % 3) * 18, r: 3, fill: '#f0a41d', opacity: .9 });
    });
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(street, P(1, .05, .5));
      up(h1, 10, P(1, .1, .5)); up(h2, 10, P(1, .18, .5));
      up(bunt, 8, P(2, .05, .55));
      [lamp, smoke[0], smoke[1], smoke[2]].forEach(function (e, i) { op(e, P(3, .1 + i * .12, .5)); });
      op(c1, P(3, .3, .5));
      [p1, p2].forEach(function (p, i) { up(p, 10, P(4, .1 + i * .15, .5)); });
      op(wreath, P(5, .2, .5));
      flowers.forEach(function (f, i) { op(f, P(6, .15 + i * .1, .4)); });
      up(k1, 8, P(6, .35, .5));
      sparks.forEach(function (s, i) { op(s, P(6, .5 + i * .06, .4)); });
      up(k2, 8, P(7, .1, .5));
    };
  };

  /* ── ۲. روز سوم ── */
  A.thirdday = function (sv, o) {
    bg(sv); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 586, y: 100, w: 150 } });

    var steam = [0, 1, 2].map(function () {
      return Sg(sv, 'path', { d: 'M0,0 q-7,-11 1,-20 q8,-9 1,-20', fill: 'none', stroke: '#e2d7c2', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    });
    var life = function (t) { rise(steam, t, 372, 340, 48, .5); };
    var head = card(sv, 380, 62, 560, 42, '#eef4fb', '#cbdcf0');
    text(head, 0, 0, 'روز سوم؛ بچّه‌ها دور پدر و مادر جمع شدند', 15.5, '#1c4b78', 900);
    var sofa = K.rr(host(sv), 74, 250, 612, 78, 18, K.grad(sv, [['#f3dcb9', 0], ['#e2c79c', 1]], { vertical: 1 }), '#c8ab7f', 2);
    var backR = K.rr(host(sv), 70, 214, 620, 44, 16, '#e9d2ad', '#c8ab7f', 2);
    var table = Sg(sv, 'ellipse', { cx: 380, cy: 388, rx: 148, ry: 42, fill: K.grad(sv, [['#f6e6cc', 0], ['#ecd4b0', 1]], { vertical: 1 }), stroke: '#cbb089', 'stroke-width': 2 });
    var teapot = Sg(sv, 'g');
    S(teapot, 'path', { d: 'M-16,0 q0,-18 16,-18 q16,0 16,18 Z', fill: '#8fbfa8', stroke: '#4f8a77', 'stroke-width': 1.4 });
    S(teapot, 'path', { d: 'M14,-12 q12,4 0,12', fill: 'none', stroke: '#4f8a77', 'stroke-width': 3 });
    at(teapot, 330, 388);
    var cups = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-7,0 q7,14 14,0 Z', fill: '#ffffff', stroke: '#c9bfa4', 'stroke-width': 1.3 });
      at(gg, 398 + i * 26, 378 + (i % 2) * 8); return gg;
    });
    var fruit = blob(sv, 456, 378, 26, 15, '#fbe9c0', '#e0cd9f');
    [[448, 372, 6, '#e8590c'], [462, 370, 6, '#c92a2a'], [455, 382, 6, '#2f9e44']].forEach(function (f) {
      Sg(sv, 'circle', { cx: f[0], cy: f[1], r: f[2], fill: f[3] });
    });
    var cushion = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      K.rr(gg, -26, -20, 52, 40, 12, ['#f6e2c8', '#e8d7f2', '#d9ecd9'][i], '#d3bd9c', 1.2);
      at(gg, 214 + i * 82, 258); return gg;
    });
    var tray = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-8,0 q8,12 16,0 Z', fill: '#ffffff', stroke: '#c9bfa4', 'stroke-width': 1.3 });
      S(gg, 'ellipse', { cx: 0, cy: 0, rx: 8, ry: 2.6, fill: '#d98c3f' });
      at(gg, 352 + i * 30, 392); return gg;
    });
    var bubble = card(sv, 250, 176, 310, 60, '#ffffff', '#f0a41d', 2.4, 16);
    text(bubble, 0, 0, 'شما به عربستان رفته بودید؟', 15, '#8a5a12', 900);
    var qm = Sg(sv, 'circle', { cx: 250, cy: 224, r: 7, fill: '#f0a41d' });
    var days = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      K.rr(gg, -30, -14, 60, 28, 14, '#ffffff', '#cbdcf0', 1.6);
      text(gg, 0, 5, ['روز ۱', 'روز ۲', 'روز ۳'][i], 12, '#1c4b78', 900, { anchor: 'middle' });
      at(gg, 150 + i * 78, 448); return gg;
    });
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(sofa, P(0, .2, .5)); op(backR, P(0, .25, .5));
      days.forEach(function (d, i) { pop(d, 150 + i * 78, 448, P(0, .35 + i * .15, .5)); });
      cushion.forEach(function (c, i) { up(c, 8, P(1, .1 + i * .13, .5)); });
      op(table, P(1, .45, .5)); op(teapot, P(1, .55, .5));
      cups.forEach(function (c, i) { op(c, P(2, .05 + i * .1, .4)); });
      op(fruit, P(2, .3, .4));
      tray.forEach(function (c, i) { op(c, P(2, .45 + i * .1, .4)); });
      pop(bubble, 250, 176, P(3, .2, .7)); op(qm, P(3, .7, .3));
    };
  };

  /* ── ۳. از جدّه تا مکّه ── */
  A.journey = function (sv, o) {
    bg(sv, '#fbf7ee'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 56, y: 100, w: 150 } });

    var airDust = dust(sv, 22, 70, 350, 620, 118, '#fff3d4');
    var life = function (t) { airDust(t, .45); };
    var head = card(sv, 380, 62, 560, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'از فرودگاه جدّه تا مکّه: تمام راه بیابان', 15.5, '#8a5a12', 900);
    var sand = K.rr(host(sv), 40, 356, 680, 116, 16, K.grad(sv, [['#f8e6bf', 0], ['#eed6a6', 1]], { vertical: 1 }), '#dfc48f', 1.6);
    var d1 = dune(sv, 40, 356, 240, '#f6e0b2');
    var d2 = dune(sv, 300, 356, 260, '#f2d9a6');
    var d3 = dune(sv, 540, 356, 200, '#f7e3b8');
    var sunc = Sg(sv, 'circle', { cx: 640, cy: 150, r: 30, fill: K.grad(sv, [['#ffe08a', 0], ['#f0a41d', 1]]) });
    var plane = Sg(sv, 'path', { d: 'M-26,0 l52,-8 l-10,8 l10,8 Z', fill: '#9ec5d8', stroke: '#6f97ab', 'stroke-width': 1.4 });
    at(plane, 108, 210);
    var jeddah = Sg(sv, 'circle', { cx: 188, cy: 330, r: 7, fill: '#c92a2a', stroke: '#8f1f1f', 'stroke-width': 2 });
    var mkk = Sg(sv, 'circle', { cx: 560, cy: 300, r: 7, fill: '#2f9e44', stroke: '#1f7a33', 'stroke-width': 2 });
    var road = Sg(sv, 'path', { d: 'M196,326 q90,26 180,4 q90,-22 178,-24', fill: 'none', stroke: '#b9834a', 'stroke-width': 3.4, 'stroke-dasharray': '9 7' });
    var ljeddah = pill(sv, 176, 300, 'جدّه', '#fdecec', '#8f1f1f', 13, '#f0c9c9');
    var lmakk = pill(sv, 592, 272, 'مکّه', '#eef8f0', '#1f7a33', 13, '#c8e2cf');
    var kb = kaaba(sv, 560, 316, .62);
    var caravan = [0, 1, 2].map(function (i) { var c = camel(sv, 300 + i * 62, 372 + (i % 2) * 6, .8); return c; });
    var pal = palm(sv, 690, 404, .9);
    var k2 = pill(sv, 380, 470, 'مکّه و مدینه: مقدّس‌ترین شهرهای مسلمانان', '#fff7e6', '#8a5a12', 13, '#e8d3ae');
    var heat = [0, 1, 2, 3].map(function (i) {
      return Sg(sv, 'path', { d: 'M' + (150 + i * 150) + ',440 q8,-14 0,-26', fill: 'none', stroke: '#e2b787', 'stroke-width': 2, opacity: .8 });
    });
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(sand, P(0, .2, .5));
      [d1, d2, d3].forEach(function (d, i) { op(d, P(0, .3 + i * .1, .5)); });
      op(sunc, P(0, .55, .6));
      up(plane, 8, P(0, .7, .5));
      op(jeddah, P(1, .1, .4)); up(ljeddah, 6, P(1, .2, .4));
      op(road, P(1, .4, .8));
      op(mkk, P(1, .8, .4)); up(lmakk, 6, P(1, .85, .4));
      op(kb, P(2, .1, .5));
      caravan.forEach(function (c, i) { up(c, 8, P(2, .25 + i * .15, .5)); });
      op(pal, P(2, .6, .4));
      heat.forEach(function (h, i) { op(h, P(2, .7 + i * .05, .4)); });
      up(k2, 8, P(4, .1, .5));
    };
  };

  /* ── ۴. کعبه و مسجدالحرام ── */
  A.kaaba = function (sv, o) {
    bg(sv, '#f0f6f8'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 592, y: 96, w: 148 } });

    var airDust = dust(sv, 14, 90, 300, 580, 150, '#fff6e0');
    var life = function (t) {
      tawaf.setAttribute('transform', 'rotate(' + (t * 4.5).toFixed(1) + ' 381 392)');
      airDust(t, .3);
    };
    var head = card(sv, 380, 62, 600, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'خانهٔ کعبه در مسجدالحرام؛ قبلهٔ مسلمانان', 15.5, '#12556e', 900);
    var ground = K.rr(host(sv), 60, 372, 640, 92, 14, K.grad(sv, [['#f1ece0', 0], ['#e3dbc9', 1]], { vertical: 1 }), '#cdc3ab', 1.4);
    var rows = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 16; c++) {
      var cx = 130 + c * 38 + (r % 2) * 12, cy = 400 - r * 26;
      if (Math.abs(cx - 380) < 92 && r < 2) continue;
      rows.push(Sg(sv, 'circle', { cx: cx, cy: cy, r: 5.4, fill: r === 0 ? '#d9c7a6' : '#e6dcc6' }));
    }
    var kb = kaaba(sv, 380, 330, 1.9);
    var band = Sg(sv, 'rect', { x: 306, y: 300, width: 148, height: 10, fill: '#f7d774', opacity: 0 });
    var m1 = minaret(sv, 196, 330, 1.5), m2 = minaret(sv, 564, 330, 1.5);
    var arc = Sg(sv, 'path', { d: 'M96,300 q284,-190 568,0', fill: 'none', stroke: '#9ec5d8', 'stroke-width': 3, 'stroke-dasharray': '8 7' });
    var lab1 = pill(sv, 380, 244, 'کعبه', '#f6f3ea', '#6a5a2a', 13, '#ddd3b6');
    var lab2 = pill(sv, 112, 404, 'مسجدالحرام', '#eef7f9', '#12556e', 12.5, '#bfdde6');
    var qibla = Sg(sv, 'g');
    S(qibla, 'path', { d: 'M640,330 l-52,-6 l14,7 l-14,7 Z', fill: '#c92a2a' });
    at(qibla, 0, 0);
    var lq = pill(sv, 660, 300, 'قبلهٔ مسلمانان', '#fdecec', '#8f1f1f', 12.5, '#f0c9c9');
    var tawaf = Sg(sv, 'path', { d: 'M306,392 a76,26 0 1 0 150,0', fill: 'none', stroke: '#7048e8', 'stroke-width': 3, 'stroke-dasharray': '7 6' });
    var lt = pill(sv, 380, 452, 'طواف: گردیدن به دور کعبه', '#f1eeff', '#4b2fa8', 13, '#d6cdf7');
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(ground, P(1, .05, .5));
      rows.forEach(function (e, i) { op(e, P(1, .15 + (i % 8) * .04, .4)); });
      up(m1, 10, P(1, .5, .5)); up(m2, 10, P(1, .6, .5));
      op(arc, P(1, .7, .6));
      pop(kb, 380, 330, P(2, .1, .8));
      op(band, P(2, .6, .3));
      up(lab1, 6, P(2, .3, .4)); up(lab2, 6, P(2, .75, .4));
      op(qibla, P(3, .2, .5)); up(lq, 6, P(3, .5, .4));
      op(tawaf, P(4, .1, .7)); up(lt, 8, P(4, .6, .5));
    };
  };

  /* ── ۵. شبه‌جزیره ── */
  A.peninsula = function (sv) {
    bg(sv, '#f2f8fb'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'شبه‌جزیره: سه طرف آب، یک طرف خشکی', 15.5, '#12556e', 900);
    var sea = K.rr(host(sv), 46, 108, 668, 288, 18, K.grad(sv, [['#dceff8', 0], ['#c3e2f2', 1]], { vertical: 1 }), '#a8d2e6', 1.6);
    var LANDD = 'M286,144 q86,-24 158,4 q60,22 86,60 q22,32 4,62 q-24,40 -78,54 q-58,16 -104,-2 q-32,-12 -46,-44 q-16,-38 -32,-62 q-14,-22 12,-72 Z';
    var landSh = Sg(sv, 'path', { d: LANDD, fill: '#9c7f4a', opacity: 0, transform: 'translate(6,10)' });
    var land = Sg(sv, 'path', { d: LANDD, fill: '#f2dda6', stroke: '#c9ad6e', 'stroke-width': 2 });
    var inner = Sg(sv, 'path', { d: 'M312,178 q74,-18 138,4 q54,20 76,52 q18,28 2,52 q-22,34 -68,44 q-50,12 -88,-2 q-30,-10 -40,-38 q-14,-34 -26,-54 q-10,-20 6,-58 Z', fill: '#f8e8bf' });
    var kb = kaaba(sv, 404, 246, .62);
    var mkkL = pill(sv, 404, 292, 'مکّه', '#fff7e6', '#8a5a12', 12.5, '#e8d3ae');
    var w1 = pill(sv, 110, 214, 'دریای سرخ', '#e8f4fb', '#12556e', 12.5, '#bcd9e9');
    var w2 = pill(sv, 640, 172, 'خلیج فارس', '#e8f4fb', '#12556e', 12.5, '#bcd9e9');
    var w3 = pill(sv, 648, 246, 'دریای عمان', '#e8f4fb', '#12556e', 12.5, '#bcd9e9');
    var w4 = pill(sv, 470, 358, 'اقیانوس هند', '#e8f4fb', '#12556e', 12.5, '#bcd9e9');
    var ripples = [[336, 214, 74], [352, 262, 86], [318, 306, 62], [430, 330, 70]].map(function (q) {
      return Sg(sv, 'path', { d: 'M' + q[0] + ',' + q[1] + ' q' + (q[2] / 2) + ',-11 ' + q[2] + ',1', fill: 'none', stroke: '#e3ca92', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0 });
    });
    var def = card(sv, 380, 444, 630, 54, '#fffdf5', '#e8d3ae');
    var life = (function () {
      var wv = [];
      [[86, 316], [128, 344], [578, 336], [620, 358]].forEach(function (q, i) {
        var e = Sg(sv, 'path', { d: 'M-24,0 q12,-5 24,0 q12,5 24,0', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
        at(e, q[0], q[1]); wv.push({ el: e, x: q[0], y: q[1], ph: i * 1.4 });
      });
      return function (t) {
        wv.forEach(function (q) {
          at(q.el, q.x + Math.sin(t * .7 + q.ph) * 8, q.y + Math.sin(t * .9 + q.ph) * 2);
          q.el.setAttribute('opacity', (.16 + .34 * Math.abs(Math.sin(t * .8 + q.ph))).toFixed(3));
        });
      };
    })();
    text(def, 0, -12, 'شبه‌جزیره: سرزمینی که از سه طرف به آب', 13, '#6b5320', 900);
    text(def, 0, 12, 'و از یک طرف به خشکی راه دارد', 13, '#6b5320', 900);
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      op(sea, P(0, .15, .5));
      op(landSh, P(1, .1, .8) * .55); op(land, P(1, .1, .8)); op(inner, P(1, .3, .6));
      ripples.forEach(function (r, i) { op(r, P(1, .4 + i * .08, .5) * .85); });
      op(kb, P(1, .5, .5)); up(mkkL, 6, P(1, .55, .4));
      [w1, w2, w3, w4].forEach(function (w, i) { up(w, 6, P(2, .1 + i * .15, .5)); });
      up(def, 8, P(4, .1, .5));
      life(x && x.clk != null ? x.clk : t);
    };
  };

  /* ── ۶. فعّالیت ۱ و ۲ ── */
  A.act12 = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 560, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'فعّالیت ۱ و ۲: دریاها و آب‌وهوا', 15.5, '#8a5a12', 900);
    var q = card(sv, 220, 152, 344, 44, '#ffffff', '#e2ddd2', 1.6);
    text(q, 0, 0, 'دریاهای اطراف شبه‌جزیره؟', 13, '#4b5563', 800);
    var waters = ['دریای سرخ', 'خلیج فارس', 'دریای عمان', 'دریای مدیترانه', 'اقیانوس هند'];
    var wp = waters.map(function (v, i) {
      var gg = G(sv);
      K.rr(gg, -70, -16, 140, 32, 16, '#e8f4fb', '#bcd9e9', 1.4);
      text(gg, 0, 6, v, 12.5, '#12556e', 900, { anchor: 'middle' });
      at(gg, 140 + (i % 3) * 150, 226 + Math.floor(i / 3) * 44); return gg;
    });
    var q2 = card(sv, 570, 152, 300, 44, '#ffffff', '#e2ddd2', 1.6);
    text(q2, 0, 0, 'عربستان چه آب‌وهوایی دارد؟', 13, '#4b5563', 800);
    var sunc = Sg(sv, 'circle', { cx: 590, cy: 300, r: 34, fill: K.grad(sv, [['#ffe08a', 0], ['#f0a41d', 1]], { radial: 1 }) });
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (i) {
      var a = i * Math.PI / 4;
      Sg(sv, 'line', { x1: (590 + Math.cos(a) * 40).toFixed(1), y1: (300 + Math.sin(a) * 40).toFixed(1), x2: (590 + Math.cos(a) * 52).toFixed(1), y2: (300 + Math.sin(a) * 52).toFixed(1), stroke: '#f0a41d', 'stroke-width': 2 });
    });
    var dunes = dune(sv, 470, 372, 240, '#f3dfb3');
    var a1 = card(sv, 210, 396, 350, 40, '#f2fbf4', '#c8e2cf', 1.6);
    text(a1, 0, 0, 'پاسخ ۱: سرخ، خلیج فارس، عمان، مدیترانه، هند', 12, '#1f7a33', 900);
    var a2 = card(sv, 588, 442, 330, 40, '#fff7e6', '#e8d3ae', 1.6);
    text(a2, 0, 0, 'پاسخ ۲: گرم و خشک بیابانی، باران کم', 12, '#8a5a12', 900);
    var halo = Sg(sv, 'circle', { cx: 590, cy: 300, r: 48, fill: 'none', stroke: '#f6c34a', 'stroke-width': 2, opacity: 0 });
    var rain = [0, 1, 2].map(function (i) {
      return Sg(sv, 'path', { d: 'M' + (500 + i * 26) + ',176 l0,10', stroke: '#a8d2e6', 'stroke-width': 2.4, opacity: .9 });
    });
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      up(q, 8, P(1, .1, .5));
      wp.forEach(function (e, i) { pop(e, 140 + (i % 3) * 150, 226 + Math.floor(i / 3) * 44, P(2, .1 + i * .13, .5)); });
      up(a1, 8, P(2, .75, .5));
      up(q2, 8, P(3, .1, .5));
      op(sunc, P(4, .1, .5)); op(dunes, P(4, .3, .5));
      rain.forEach(function (r, i) { op(r, P(5, .1 + i * .1, .4)); });
      var hp = ((t * .5) % 1);
      halo.setAttribute('r', (44 + hp * 26).toFixed(1));
      halo.setAttribute('opacity', (P(4, .3, .5) * .5 * (1 - hp)).toFixed(3));
      rain.forEach(function (r) { r.setAttribute('transform', 'translate(0 ' + (((t * 34) % 46) - 18).toFixed(1) + ')'); });
      up(a2, 8, P(6, .2, .5));
    };
  };

  /* ── ۷. مکّه و کاروان‌ها ── */
  A.caravan = function (sv, o) {
    bg(sv, '#fbf7ee'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 56, y: 96, w: 150 } });

    var airDust = dust(sv, 20, 60, 300, 640, 150, '#fff3d4');
    var life = function (t) { airDust(t, .4); };
    var head = card(sv, 380, 62, 580, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'چرا مکّه مهم‌ترین شهر عربستان بود؟', 15.5, '#8a5a12', 900);
    var sand = K.rr(host(sv), 40, 300, 680, 168, 16, K.grad(sv, [['#f8e6bf', 0], ['#eed6a6', 1]], { vertical: 1 }), '#dfc48f', 1.6);
    var path = Sg(sv, 'path', { d: 'M78,398 q120,-40 240,-16 q120,24 340,-22', fill: 'none', stroke: '#b9834a', 'stroke-width': 3.4, 'stroke-dasharray': '10 8' });
    var cams = [0, 1, 2, 3].map(function (i) { return camel(sv, 130 + i * 96, 380 - (i % 2) * 8, .9); });
    var bundle = [0, 1, 2].map(function (i) {
      return Sg(sv, 'rect', { x: 96 + i * 20, y: 352, width: 16, height: 12, rx: 3, fill: ['#c2255c', '#1c7ed6', '#2f9e44'][i] });
    });
    var kb = kaaba(sv, 600, 286, .8);
    var lb = pill(sv, 600, 240, 'خانهٔ کعبه', '#f6f3ea', '#6a5a2a', 12.5, '#ddd3b6');
    var lc = pill(sv, 220, 300, 'کاروان بازرگانی', '#fdf1e3', '#a9531a', 12.5, '#f0d3b4');
    var a = card(sv, 380, 434, 640, 52, '#f2fbf4', '#c8e2cf');
    text(a, 0, 0, 'این شهر بر سر راه کاروان‌های بازرگانی بود و خانهٔ کعبه در آن‌جا قرار داشت', 13, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(sand, P(0, .15, .5));
      op(path, P(1, .1, .9));
      cams.forEach(function (c, i) { up(c, 8, P(2, .1 + i * .12, .5)); });
      bundle.forEach(function (b, i) { op(b, P(2, .6 + i * .08, .4)); });
      up(lc, 6, P(2, .4, .4));
      op(kb, P(3, .1, .5)); up(lb, 6, P(3, .3, .4));
      up(a, 8, P(4, .1, .5));
    };
  };

  /* ── ۸. جهت قبله ── */
  A.qibladir = function (sv) {
    bg(sv, '#f2f8fb'); stage(sv);
    var head = card(sv, 380, 62, 600, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'قبله در ایران: رو به جنوب غربی', 15.5, '#12556e', 900);
    var sea = K.rr(host(sv), 46, 108, 668, 300, 18, K.grad(sv, [['#dceff8', 0], ['#c3e2f2', 1]], { vertical: 1 }), '#a8d2e6', 1.6);
    var IRD = 'M330,150 q86,-14 138,18 q52,32 34,76 q-20,46 -86,54 q-74,8 -108,-26 q-32,-32 -18,-72 q16,-40 40,-50 Z';
    var iranSh = Sg(sv, 'path', { d: IRD, fill: '#9c7f4a', opacity: 0, transform: 'translate(5,9)' });
    var iran = Sg(sv, 'path', { d: IRD, fill: '#f2dda6', stroke: '#c9ad6e', 'stroke-width': 2 });
    var ARD = 'M470,300 q86,-8 122,34 q34,40 -6,66 q-44,26 -108,8 q-54,-16 -46,-58 q6,-38 38,-50 Z';
    var arabSh = Sg(sv, 'path', { d: ARD, fill: '#9c7f4a', opacity: 0, transform: 'translate(5,9)' });
    var arabia = Sg(sv, 'path', { d: ARD, fill: '#efe3bd', stroke: '#c9ad6e', 'stroke-width': 1.8 });
    var kb = kaaba(sv, 520, 372, .5);
    var liran = pill(sv, 404, 168, 'ایران', '#fff7e6', '#8a5a12', 13, '#e8d3ae');
    var larab = pill(sv, 512, 300, 'عربستان', '#efe3bd', '#6b5320', 12.5, '#d8c79d');
    var ar = Sg(sv, 'path', { d: 'M404,196 q26,66 96,140', fill: 'none', stroke: '#c92a2a', 'stroke-width': 4, 'stroke-dasharray': '10 8' });
    var arhead = Sg(sv, 'path', { d: 'M500,336 l-2,-18 l-14,12 Z', fill: '#c92a2a' });
    var south = card(sv, 176, 348, 240, 76, '#ffffff', '#e2ddd2', 1.6);
    text(south, 0, -12, 'جنوب غربی ایران', 13, '#6b5320', 900);
    text(south, 0, 14, 'همان سمت مکّه', 12.5, '#8f1f1f', 800);
    var rose = compass(sv, 648, 186, 50);
    var airDust = dust(sv, 14, 70, 120, 620, 290, '#ffffff');
    var life = function (t) {
      ar.setAttribute('stroke-dashoffset', (-t * 16).toFixed(1));
      airDust(t, .22);
    };
    var lbl = pill(sv, 648, 258, 'جنوب غربی', '#fdecec', '#8f1f1f', 12.5, '#f0c9c9');
    var a = card(sv, 380, 434, 620, 48, '#f2fbf4', '#c8e2cf');
    text(a, 0, 0, 'هر جا در ایران رو به جنوب غربی بایستیم، رو به قبله ایستاده‌ایم', 13, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      op(sea, P(0, .15, .5));
      op(iranSh, P(1, .1, .7) * .5); op(iran, P(1, .1, .7)); up(liran, 6, P(1, .35, .4));
      op(arabSh, P(1, .5, .6) * .5); op(arabia, P(1, .5, .6)); up(larab, 6, P(1, .75, .4));
      op(kb, P(1, .8, .4));
      rose.needle.setAttribute('transform', 'rotate(225 0 0)');
      op(rose.g, P(2, .1, .5)); op(lbl, P(2, .3, .4));
      op(ar, P(3, .1, .8)); op(arhead, P(3, .8, .3));
      up(south, 8, P(3, .45, .5));
      up(a, 8, P(4, .1, .5));
      life(x && x.clk != null ? x.clk : t);
    };
  };

  /* ── ۹. قبله‌نما ── */
  A.compass = function (sv, o) {
    bg(sv, '#fbf6ea'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 56, y: 96, w: 148 } });

    var airDust = dust(sv, 14, 70, 120, 620, 300, '#fff6e0');
    var life = function (t) {
      cp.needle.setAttribute('transform', 'rotate(' + (15 * Math.sin(t * 1.5) * Math.cos(t * .3)).toFixed(2) + ')');
      airDust(t, .28);
    };
    var head = card(sv, 380, 62, 600, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'قبله‌نما: یافتن جهت قبله در هر جا', 15.5, '#8a5a12', 900);
    var prayer = K.rr(host(sv), 66, 112, 628, 300, 18, K.grad(sv, [['#f7f1e0', 0], ['#efe6cf', 1]], { vertical: 1 }), '#d9cba7', 1.6);
    for (var i = 0; i < 5; i++) {
      Sg(sv, 'path', { d: 'M' + (110 + i * 6) + ',396 q210,-14 420,0', fill: 'none', stroke: '#e0d3b3', 'stroke-width': 2 });
    }
    var cp = compass(sv, 360, 268, 114);
    var kb = kaaba(sv, 360, 268, .44);
    var north = text(G(sv), 380, 132, 'شمال', 13, '#6b5320', 900);
    var sw = pill(sv, 214, 372, 'جنوب غربی', '#fdecec', '#8f1f1f', 13, '#f0c9c9');
    var nw = pill(sv, 610, 168, 'شمال شرقی', '#eef7f9', '#12556e', 11.5, '#bfdde6');
    var a = card(sv, 380, 452, 600, 48, '#ffffff', '#e2ddd2');
    text(a, 0, 0, 'در ایران عقربهٔ قبله‌نما سمت جنوب غربی را نشان می‌دهد', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(prayer, P(0, .15, .5));
      op(cp.g, P(0, .3, .7));
      op(kb, P(0, .6, .5));
      op(north, P(1, .1, .4));
      var turn = P(1, .1, 1.2);
      cp.needle.setAttribute('transform', 'rotate(' + (turn * 225).toFixed(1) + ' 0 0)');
      up(sw, 6, P(2, .6, .4));
      op(nw, P(2, .2, .4));
      up(a, 8, P(3, .1, .5));
    };
  };

  /* ── ۱۰. فعّالیت ۳ ── */
  A.act3map = function (sv, o) {
    bg(sv, '#f2f8fb'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 56, y: 100, w: 142 } });

    var airDust = dust(sv, 16, 60, 120, 640, 300, '#ffffff');
    var life = function (t) { airDust(t, .3); };
    var head = card(sv, 380, 62, 600, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'فعّالیت ۳: پیکان قبله در سه شهر', 15.5, '#12556e', 900);
    var sea = K.rr(host(sv), 46, 108, 668, 300, 18, K.grad(sv, [['#dceff8', 0], ['#c3e2f2', 1]], { vertical: 1 }), '#a8d2e6', 1.6);
    var IRD = 'M330,150 q86,-14 138,18 q52,32 34,76 q-20,46 -86,54 q-74,8 -108,-26 q-32,-32 -18,-72 q16,-40 40,-50 Z';
    var iranSh = Sg(sv, 'path', { d: IRD, fill: '#9c7f4a', opacity: 0, transform: 'translate(5,9)' });
    var iran = Sg(sv, 'path', { d: IRD, fill: '#f2dda6', stroke: '#c9ad6e', 'stroke-width': 2 });
    var ARD = 'M470,300 q86,-8 122,34 q34,40 -6,66 q-44,26 -108,8 q-54,-16 -46,-58 q6,-38 38,-50 Z';
    var arabSh = Sg(sv, 'path', { d: ARD, fill: '#9c7f4a', opacity: 0, transform: 'translate(5,9)' });
    var arabia = Sg(sv, 'path', { d: ARD, fill: '#efe3bd', stroke: '#c9ad6e', 'stroke-width': 1.8 });
    var kb = kaaba(sv, 520, 372, .5);
    var lmk = pill(sv, 566, 396, 'مکّه', '#f6f3ea', '#6a5a2a', 12, '#ddd3b6');
    var cities = [
      { x: 366, y: 174, n: 'تبریز' },
      { x: 486, y: 186, n: 'مشهد' },
      { x: 430, y: 254, n: 'بندرعبّاس' }
    ];
    var dots = [], labels = [], arrows = [];
    cities.forEach(function (c) {
      dots.push(Sg(sv, 'circle', { cx: c.x, cy: c.y, r: 5.4, fill: '#1c7ed6' }));
      labels.push(pill(sv, c.x + (c.n === 'بندرعبّاس' ? 54 : -8), c.y - 24, c.n, '#eef4fb', '#1c4b78', 12, '#cbdcf0'));
      arrows.push(arrow(sv, c.x + 6, c.y + 6, 512, 362, '#c92a2a', 2.6));
    });
    var a = card(sv, 380, 434, 640, 50, '#fdecec', '#f0c9c9');
    text(a, 0, 0, 'پیکان هر سه شهر به سمت جنوب غربی است؛ همان سمت مکّه', 13, '#8f1f1f', 900);
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(sea, P(0, .15, .5));
      op(iranSh, P(1, .1, .7) * .5); op(iran, P(1, .1, .7));
      op(arabSh, P(1, .4, .6) * .5); op(arabia, P(1, .4, .6)); op(kb, P(1, .65, .4)); up(lmk, 6, P(1, .75, .4));
      dots.forEach(function (d, i) { pop(d, cities[i].x, cities[i].y, P(2, .1 + i * .12, .5)); labels.forEach(function (l, j) { if (j === i) up(l, 6, P(2, .1 + i * .12, .5)); }); });
      arrows.forEach(function (ar, i) { op(ar, P(3, .1 + i * .2, .7)); });
      up(a, 8, P(4, .1, .5));
    };
  };

  /* ── ۱۱. غار حرا ── */
  A.hara = function (sv, o) {
    bg(sv, '#eef2f7'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 592, y: 96, w: 148 } });

    var airDust = dust(sv, 18, 70, 120, 620, 270, '#fff6e0');
    var life = function (t) { airDust(t, .34); };
    var head = card(sv, 380, 62, 580, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'غار حرا در نزدیکی مکّه؛ جایگاه بعثت', 15.5, '#12556e', 900);
    var sky = Sg(sv, 'rect', { x: 60, y: 106, width: 640, height: 288, rx: 16, fill: K.grad(sv, [['#cfe4f2', 0], ['#eef2f7', 1]], { vertical: 1 }) });
    var stars = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      return Sg(sv, 'circle', { cx: 120 + i * 82, cy: 132 + (i % 3) * 20, r: 2.4, fill: '#f0c14b' });
    });
    var ridge = Sg(sv, 'path', { d: 'M140,394 L392,132 L646,394 Z', fill: K.grad(sv, [['#cbb79f', 0], ['#9d8975', 1]], { vertical: 1 }) });
    var shade = Sg(sv, 'path', { d: 'M392,132 L646,394 L392,394 Z', fill: '#8a7764' });
    var foot = Sg(sv, 'path', { d: 'M600,394 L660,326 L716,394 Z', fill: K.grad(sv, [['#d6c5b0', 0], ['#b09c88', 1]], { vertical: 1 }) });
    var cave = Sg(sv, 'path', { d: 'M366,266 q26,-24 52,0 q10,14 6,30 q-32,10 -64,0 q-4,-16 6,-30 Z', fill: '#3a3029' });
    var glow = Sg(sv, 'path', { d: 'M374,274 q20,-16 40,0 q8,10 4,22 q-24,8 -48,0 q-4,-12 4,-22 Z', fill: '#ffe9a3', opacity: .92 });
    var lb = pill(sv, 392, 232, 'غار حرا', '#f6f3ea', '#4a3f33', 12.5, '#ddd3b6');
    var houses = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'rect', { x: -13, y: 0, width: 26, height: 20, rx: 2, fill: '#efe4cb', stroke: '#c9b48a', 'stroke-width': 1 });
      S(gg, 'path', { d: 'M-16,1 L0,-13 L16,1 Z', fill: '#d9a06a' });
      at(gg, 148 + i * 36, 366); return gg;
    });
    var ltown = pill(sv, 184, 400, 'شهر مکّه', '#fff7e6', '#8a5a12', 12, '#e8d3ae');
    var ray = [0, 1, 2].map(function (i) {
      return Sg(sv, 'path', { d: 'M' + (380 + i * 12) + ',' + (266 - i * 14) + ' q6,-18 0,-32', fill: 'none', stroke: '#f0c14b', 'stroke-width': 2.4, opacity: .95 });
    });
    var a = card(sv, 380, 448, 620, 44, '#f2fbf4', '#c8e2cf');
    text(a, 0, 0, 'پیامبر در همین غار به پیامبری مبعوث شد', 13, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(sky, P(0, .15, .5));
      stars.forEach(function (s, i) { op(s, P(0, .3 + i * .05, .4)); });
      op(foot, P(1, .1, .6)); op(ridge, P(1, .2, .7)); op(shade, P(1, .4, .5));
      houses.forEach(function (hh, i) { pop(hh, 148 + i * 36, 366, P(1, .5 + i * .07, .5)); });
      up(ltown, 6, P(1, .72, .4));
      op(cave, P(2, .1, .5)); op(lb, P(2, .2, .4));
      op(glow, P(3, .1, .6)); ray.forEach(function (r, i) { op(r, P(3, .3 + i * .1, .5)); });
      up(a, 8, P(4, .1, .5));
    };
  };

  /* ── ۱۲. دعوت پنهانی و آشکار ── */
  A.secretcall = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 600, 42, '#eef4fb', '#cbdcf0');
    text(head, 0, 0, 'سه سال دعوت پنهانی، سپس دعوت آشکار', 15.5, '#1c4b78', 900);
    var houseG = house(sv, 200, 250, 1.25);
    var hidden = [0, 1, 2].map(function (i) {
      return Sg(sv, 'circle', { cx: 168 + i * 30, cy: 300, r: 8, fill: '#8fb7d6' });
    });
    var lockOn = Sg(sv, 'g');
    S(lockOn, 'rect', { x: -10, y: -4, width: 20, height: 16, rx: 3, fill: '#c9a233' });
    S(lockOn, 'path', { d: 'M-6,-4 q0,-12 6,-12 q6,0 6,12', fill: 'none', stroke: '#c9a233', 'stroke-width': 3 });
    at(lockOn, 200, 240);
    var years = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      K.rr(gg, -34, -16, 68, 32, 16, '#ffffff', '#cbdcf0', 1.6);
      text(gg, 0, 6, 'سال ' + ['اول', 'دوم', 'سوم'][i], 12, '#1c4b78', 900, { anchor: 'middle' });
      at(gg, 148 + i * 76, 402); return gg;
    });
    var mount = Sg(sv, 'path', { d: 'M452,394 L560,264 L672,394 Z', fill: K.grad(sv, [['#a08c78', 0], ['#6f6152', 1]], { vertical: 1 }) });
    var crowd = [];
    for (var i = 0; i < 8; i++) {
      crowd.push(person(sv, 458 + (i % 4) * 62, 372 - Math.floor(i / 4) * 30, 1.0, i % 2 ? '#5f8fbf' : '#7fa88f', i % 2 ? '#cfe0ef' : '#cfe4d7'));
    }
    var sunR = Sg(sv, 'circle', { cx: 690, cy: 150, r: 22, fill: K.grad(sv, [['#ffe08a', 0], ['#f0a41d', 1]], { radial: 1 }) });
    var lb1 = pill(sv, 200, 330, 'دعوت پنهانی', '#eef4fb', '#1c4b78', 12.5, '#cbdcf0');
    var smoke = [0, 1, 2].map(function () {
      return Sg(sv, 'path', { d: 'M0,0 q-6,-12 1,-22 q7,-10 1,-22', fill: 'none', stroke: '#c8ccd2', 'stroke-width': 2, 'stroke-linecap': 'round' });
    });
    var airDust = dust(sv, 14, 70, 120, 620, 290, '#ffffff');
    var life = function (t) { rise(smoke, t, 250, 196, 44, .45); airDust(t, .22); };
    var lb2 = pill(sv, 560, 408, 'دعوت آشکار', '#fff7e6', '#8a5a12', 12.5, '#e8d3ae');
    var a = card(sv, 380, 456, 620, 40, '#ffffff', '#e2ddd2');
    text(a, 0, 0, 'نخست خویشاوندان و آشنایان، سپس همهٔ مردم', 12.5, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      up(houseG, 10, P(1, .1, .6));
      op(lockOn, P(1, .4, .4));
      hidden.forEach(function (h, i) { op(h, P(2, .1 + i * .12, .4)); });
      years.forEach(function (y, i) { pop(y, 148 + i * 76, 402, P(2, .3 + i * .15, .5)); });
      up(lb1, 6, P(2, .8, .4));
      op(mount, P(3, .1, .6)); op(sunR, P(3, .3, .5));
      crowd.forEach(function (c, i) { op(c, P(3, .35 + i * .05, .4)); });
      up(lb2, 6, P(3, .9, .4));
      up(a, 8, P(5, .1, .5));
      life(x && x.clk != null ? x.clk : t);
    };
  };

  /* ── ۱۳. احساس خطر کافران ── */
  A.threat = function (sv) {
    bg(sv, '#fbf2f2'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#fdecec', '#f0c9c9');
    var airDust = dust(sv, 12, 70, 120, 620, 280, '#ffffff');
    var life = function (t) { airDust(t, .22); };
    text(head, 0, 0, 'کافران از گسترش اسلام احساس خطر کردند', 15.5, '#8f1f1f', 900);
    var wall = K.rr(host(sv), 60, 108, 640, 264, 16, K.grad(sv, [['#fdf6f1', 0], ['#f4e6dd', 1]], { vertical: 1 }), '#e6cfc3', 1.6);
    var idols = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'rect', { x: -8, y: -6, width: 16, height: 30, rx: 3, fill: '#b9a77f' });
      S(gg, 'circle', { cx: 0, cy: -10, r: 7, fill: '#c9b48a' });
      at(gg, 128 + i * 44, 226); return gg;
    });
    var cross = Sg(sv, 'g');
    S(cross, 'line', { x1: 100, y1: 196, x2: 232, y2: 262, stroke: '#c92a2a', 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(cross, 'line', { x1: 232, y1: 196, x2: 100, y2: 262, stroke: '#c92a2a', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var lbIdol = pill(sv, 166, 300, 'بت‌پرستی از میان برود', '#fdecec', '#8f1f1f', 12.5, '#f0c9c9');
    var scale = Sg(sv, 'g');
    S(scale, 'line', { x1: 0, y1: -44, x2: 0, y2: 32, stroke: '#8a6f4d', 'stroke-width': 4 });
    S(scale, 'line', { x1: -46, y1: -40, x2: 46, y2: -40, stroke: '#8a6f4d', 'stroke-width': 3.4 });
    S(scale, 'path', { d: 'M-46,-40 l-16,26 l30,0 Z', fill: '#d9c7a6', stroke: '#8a6f4d', 'stroke-width': 1.4 });
    S(scale, 'path', { d: 'M46,-40 l-16,26 l30,0 Z', fill: '#d9c7a6', stroke: '#8a6f4d', 'stroke-width': 1.4 });
    at(scale, 380, 216);
    var lbEq = pill(sv, 380, 300, 'مردم با هم برابر باشند', '#eef8f0', '#1f7a33', 12.5, '#c8e2cf');
    var coins = [0, 1, 2].map(function (i) {
      return Sg(sv, 'circle', { cx: 594 + (i % 2) * 26, cy: 200 + i * 24, r: 12, fill: K.grad(sv, [['#f7d774', 0], ['#c9a233', 1]], { radial: 1 }), stroke: '#a5842a', 'stroke-width': 1.4 });
    });
    var lbMoney = pill(sv, 610, 306, 'پول و مقام', '#fff7e6', '#8a5a12', 12.5, '#e8d3ae');
    var no = Sg(sv, 'g');
    S(no, 'circle', { cx: 610, cy: 232, r: 52, fill: 'none', stroke: '#c92a2a', 'stroke-width': 5 });
    S(no, 'line', { x1: 573, y1: 195, x2: 647, y2: 269, stroke: '#c92a2a', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var a = card(sv, 380, 428, 640, 60, '#ffffff', '#e2ddd2');
    text(a, 0, -11, 'پیشنهاد کافران: پول و مقام', 12.5, '#8f1f1f', 900);
    text(a, 0, 13, 'پاسخ پیامبر: نه؛ من از راه خدا بازنمی‌گردم', 12.5, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      op(wall, P(0, .15, .5));
      idols.forEach(function (e, i) { up(e, 8, P(1, .1 + i * .12, .5)); });
      op(cross, P(1, .55, .5)); up(lbIdol, 6, P(1, .7, .4));
      op(scale, P(2, .1, .6)); up(lbEq, 6, P(2, .4, .4));
      coins.forEach(function (c, i) { pop(c, 594 + (i % 2) * 26, 200 + i * 24, P(3, .1 + i * .15, .5)); });
      up(lbMoney, 6, P(3, .6, .4));
      op(no, P(4, .1, .5));
      up(a, 8, P(4, .35, .5));
      
      life(x && x.clk != null ? x.clk : t);
    };
  };

  /* ── ۱۴. آزار و مهربانی ── */
  A.harm = function (sv) {
    bg(sv, '#f7f4ef'); stage(sv);
    var head = card(sv, 380, 62, 620, 42, '#eef4fb', '#cbdcf0');
    text(head, 0, 0, 'آزار کافران و مهربانی پیامبر', 15.5, '#1c4b78', 900);
    var shield = Sg(sv, 'path', { d: 'M380,148 L470,182 q6,74 -90,116 q-96,-42 -90,-116 Z', fill: K.grad(sv, [['#cfe4d7', 0], ['#a8cfb4', 1]], { vertical: 1 }), stroke: '#4f8a77', 'stroke-width': 3 });
    var heart = Sg(sv, 'path', { d: 'M380,214 q-22,-26 -40,-10 q-16,14 6,34 l34,28 l34,-28 q22,-20 6,-34 q-18,-16 -40,10 Z', fill: '#e8687f', opacity: .95 });
    var stones = [0, 1, 2, 3, 4].map(function (i) {
      var gg = G(sv);
      S(gg, 'circle', { cx: 0, cy: 0, r: 6 + (i % 3), fill: '#9aa2ac', stroke: '#7b838d', 'stroke-width': 1.2 });
      at(gg, 240 + i * 12, 170 + i * 14, 1); return gg;
    });
    var rays = [0, 1, 2, 3, 4, 5].map(function (i) {
      var a = -Math.PI / 2 + (i - 2.5) * .34;
      return Sg(sv, 'line', { x1: (380 + Math.cos(a) * 120).toFixed(1), y1: (238 + Math.sin(a) * 120).toFixed(1), x2: (380 + Math.cos(a) * 164).toFixed(1), y2: (238 + Math.sin(a) * 164).toFixed(1), stroke: '#f0c14b', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .9 });
    });
    var l1 = pill(sv, 176, 200, 'شکنجه و آزار', '#fdecec', '#8f1f1f', 12.5, '#f0c9c9');
    var l2 = pill(sv, 588, 296, 'مهربانی و دعوت', '#f2fbf4', '#1f7a33', 12.5, '#c8e2cf');
    var yar = [0, 1, 2].map(function (i) { return person(sv, 128 + i * 52, 352, 1.0, '#7fa88f', '#cfe4d7'); });
    var a = card(sv, 380, 440, 640, 62, '#ffffff', '#e2ddd2');
    var rings = [0, 1].map(function () {
      return Sg(sv, 'circle', { cx: 380, cy: 238, r: 120, fill: 'none', stroke: '#f0c14b', 'stroke-width': 2.4, opacity: 0 });
    });
    var airDust = dust(sv, 12, 70, 120, 620, 300, '#ffffff');
    var life = function (t, P) {
      var base = P(3, .35, .5);
      rings.forEach(function (r, i) {
        var k = ((t * .45 + i * .5) % 1);
        r.setAttribute('r', (108 + k * 46).toFixed(1));
        r.setAttribute('opacity', (base * .55 * (1 - k)).toFixed(3));
      });
      airDust(t, .2);
    };
    text(a, 0, -11, 'یاران پیامبر شکنجه را تحمّل کردند و بر ایمان ماندند', 12.5, '#8f1f1f', 900);
    text(a, 0, 13, 'پیامبر در برابر آزار، مهربانی کرد و به راه خدا دعوت نمود', 12.5, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      op(shield, P(0, .1, .7));
      stones.forEach(function (s, i) { op(s, P(1, .15 + i * .08, .4)); });
      yar.forEach(function (y, i) { up(y, 8, P(1, .5 + i * .1, .5)); });
      up(l1, 6, P(1, .7, .4));
      op(heart, P(3, .1, .6));
      rays.forEach(function (r, i) { op(r, P(3, .35 + i * .06, .5)); });
      up(l2, 6, P(4, .2, .4));
      up(a, 8, P(5, .1, .5));
      life(t, P);
    };
  };

  /* ── ۱۵. هجرت به حبشه ── */
  A.habasha = function (sv, o) {
    bg(sv, '#fbf7ee'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 56, y: 96, w: 148 } });

    var airDust = dust(sv, 14, 60, 120, 640, 270, '#ffffff');
    var life = function (t) { waveX(wave, t, 8, .9); airDust(t, .25); };
    var head = card(sv, 380, 62, 600, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'هجرت گروهی از مسلمانان به حبشه', 15.5, '#8a5a12', 900);
    var sea = K.rr(host(sv), 46, 108, 668, 292, 18, K.grad(sv, [['#dceff8', 0], ['#c3e2f2', 1]], { vertical: 1 }), '#a8d2e6', 1.6);
    var arab = Sg(sv, 'path', { d: 'M420,150 q110,-12 150,34 q34,42 -8,70 q-52,28 -126,8 q-60,-18 -50,-64 q8,-38 34,-48 Z', fill: '#f2dda6', stroke: '#c9ad6e', 'stroke-width': 2 });
    var hab = Sg(sv, 'path', { d: 'M110,236 q96,-16 148,26 q34,32 2,64 q-46,30 -118,10 q-56,-16 -46,-56 q6,-30 14,-44 Z', fill: '#efe3bd', stroke: '#c9ad6e', 'stroke-width': 2 });
    var wave = [0, 1, 2].map(function (i) {
      return Sg(sv, 'path', { d: 'M250,' + (200 + i * 26) + ' q26,-10 52,0 q26,10 52,0 q26,-10 52,0', fill: 'none', stroke: '#9fcfe6', 'stroke-width': 2, opacity: .85 });
    });
    var boat = Sg(sv, 'g');
    S(boat, 'path', { d: 'M-26,0 q6,14 26,14 q20,0 26,-14 Z', fill: '#a98457', stroke: '#8a6f4d', 'stroke-width': 1.4 });
    S(boat, 'path', { d: 'M0,0 L0,-24 L16,-4 Z', fill: '#f6f3ea', stroke: '#c9bfa4', 'stroke-width': 1.2 });
    at(boat, 300, 236);
    var kb = kaaba(sv, 556, 178, .5);
    var lArab = pill(sv, 556, 134, 'مکّه', '#f6f3ea', '#6a5a2a', 12, '#ddd3b6');
    var lHab = pill(sv, 186, 300, 'حبشه', '#efe3bd', '#6b5320', 12, '#d8c79d');
    var crown = Sg(sv, 'g');
    S(crown, 'path', { d: 'M-20,8 L-20,-10 L-8,0 L0,-14 L8,0 L20,-10 L20,8 Z', fill: '#f0c14b', stroke: '#c9a233', 'stroke-width': 1.4 });
    at(crown, 186, 340);
    var lbJust = pill(sv, 186, 372, 'پادشاه عادل', '#f2fbf4', '#1f7a33', 12, '#c8e2cf');
    var ar = arrow(sv, 520, 200, 210, 268, '#c92a2a', 3, '9 7');
    var a = card(sv, 380, 434, 640, 48, '#f2fbf4', '#c8e2cf');
    text(a, 0, 0, 'مسلمانان در حبشه آزادانه زندگی می‌کردند', 13, '#1f7a33', 900);
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(sea, P(0, .15, .5));
      op(arab, P(0, .3, .6)); op(kb, P(0, .45, .4)); up(lArab, 6, P(0, .5, .4));
      op(hab, P(1, .1, .6)); up(lHab, 6, P(1, .3, .4));
      op(crown, P(1, .45, .5)); up(lbJust, 6, P(1, .6, .4));
      wave.forEach(function (w, i) { op(w, P(2, .1 + i * .1, .5)); });
      op(boat, P(2, .2, .5));
      op(ar, P(3, .1, .9));
      up(a, 8, P(4, .1, .5));
    };
  };

  /* ── ۱۶. شِعب ابی‌طالب ── */
  A.shaab = function (sv, o) {
    bg(sv, '#fbf7ee'); stage(sv);
    var AR = story(sv, o, { top: 22, small: { x: 592, y: 96, w: 148 } });

    var airDust = dust(sv, 18, 70, 170, 620, 220, '#fff3d4');
    var life = function (t) { airDust(t, .35); };
    var head = card(sv, 380, 62, 620, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'شِعب ابی‌طالب: سه سال در سختی', 15.5, '#8a5a12', 900);
    var valleyBack = Sg(sv, 'path', { d: 'M70,364 L200,150 L330,364 Z', fill: K.grad(sv, [['#a89a86', 0], ['#8d7b6a', 1]], { vertical: 1 }) });
    var v2 = Sg(sv, 'path', { d: 'M280,364 L420,168 L560,364 Z', fill: K.grad(sv, [['#a08c78', 0], ['#6f6152', 1]], { vertical: 1 }) });
    var v3 = Sg(sv, 'path', { d: 'M480,364 L600,196 L700,364 Z', fill: K.grad(sv, [['#b3a08b', 0], ['#8a7a67', 1]], { vertical: 1 }) });
    var ground = K.rr(host(sv), 60, 356, 640, 44, 10, '#f3e3c2');
    var tents = [
      (function () {
        var gg = G(sv);
        S(gg, 'path', { d: 'M-30,18 L0,-22 L30,18 Z', fill: '#d8c39b', stroke: '#a78a5c', 'stroke-width': 2 });
        S(gg, 'path', { d: 'M-9,18 L0,2 L9,18 Z', fill: '#8f7548' });
        at(gg, 156, 366); return gg;
      })(),
      (function () {
        var gg = G(sv);
        S(gg, 'path', { d: 'M-26,16 L0,-20 L26,16 Z', fill: '#e2d0ab', stroke: '#a78a5c', 'stroke-width': 2 });
        S(gg, 'path', { d: 'M-8,16 L0,2 L8,16 Z', fill: '#8f7548' });
        at(gg, 258, 368); return gg;
      })()
    ];
    var palm1 = palm(sv, 330, 372, .9);
    var sc = scroll(sv, 548, 296, .95);
    var holes = [0, 1, 2, 3].map(function (i) {
      return Sg(sv, 'circle', { cx: 528 + (i % 2) * 34, cy: 272 + Math.floor(i / 2) * 26, r: 7, fill: '#efe3c4', stroke: '#c9b48a', 'stroke-width': 1.2 });
    });
    var term = termite(sv, 466, 330, 1.5);
    var lb1 = pill(sv, 196, 224, 'سه سال اقامت', '#fff7e6', '#8a5a12', 12.5, '#e8d3ae');
    var lb2 = pill(sv, 548, 226, 'عهدنامهٔ کافران', '#fdf1e3', '#a9531a', 12.5, '#f0d3b4');
    var lb3 = pill(sv, 380, 404, 'موریانه عهدنامه را خورد', '#f2fbf4', '#1f7a33', 12.5, '#c8e2cf');
    var a = card(sv, 380, 456, 640, 42, '#ffffff', '#e2ddd2');
    text(a, 0, 0, 'پیمان شکست و مسلمانان دوباره به مکّه بازگشتند', 13, '#33413c', 900);
    return function (t, P, x) {
      P = capP(P, x);
      storyDraw(AR, t, P);
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .04, .8));
      op(valleyBack, P(0, .1, .6)); op(v2, P(0, .2, .6)); op(v3, P(0, .3, .6));
      op(ground, P(0, .4, .5));
      tents.forEach(function (tn, i) { up(tn, 8, P(1, .1 + i * .15, .5)); });
      op(palm1, P(1, .4, .4));
      up(lb1, 6, P(1, .55, .4));
      up(sc, 8, P(3, .1, .6)); up(lb2, 6, P(3, .5, .4));
      holes.forEach(function (h, i) { op(h, P(4, .1 + i * .1, .4)); });
      op(term, P(4, .35, .5));
      up(lb3, 6, P(4, .6, .4));
      up(a, 8, P(6, .1, .5));
    };
  };

  /* ── ۱۷. فعّالیت ۴ و ۵ ── */
  A.act45 = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 600, 42, '#fff6e5', '#ecd6ac');
    text(head, 0, 0, 'فعّالیت ۴ و ۵: پاسخ‌های کامل', 15.5, '#8a5a12', 900);
    var q1 = card(sv, 196, 150, 320, 44, '#ffffff', '#e2ddd2', 1.6);
    text(q1, 0, 0, 'چرا کافران احساس خطر کردند؟', 13, '#4b5563', 800);
    var a1 = card(sv, 196, 226, 324, 96, '#fdf6f1', '#e6cfc3', 1.6);
    text(a1, 0, -26, 'نمی‌خواستند بت‌پرستی از میان برود', 11.5, '#8f1f1f', 800);
    text(a1, 0, 0, 'و می‌ترسیدند حکومت ستمگرشان پایان یابد', 11.5, '#8f1f1f', 800);
    text(a1, 0, 26, 'و مردم با هم برابر شوند', 11.5, '#8f1f1f', 800);
    var q2 = card(sv, 572, 150, 316, 44, '#ffffff', '#e2ddd2', 1.6);
    text(q2, 0, 0, 'پیامبر در برابر آزار چه کرد؟', 13, '#4b5563', 800);
    var a2 = card(sv, 572, 226, 320, 96, '#f2fbf4', '#c8e2cf', 1.6);
    text(a2, 0, -26, 'صبر کرد و آزار نرساند', 11.5, '#1f7a33', 800);
    text(a2, 0, 0, 'با مهربانی همه را به راه خدا دعوت کرد', 11.5, '#1f7a33', 800);
    text(a2, 0, 26, 'و از راه خود بازنگشت', 11.5, '#1f7a33', 800);
    var ck1 = Sg(sv, 'path', { d: 'M330,306 l10,12 l20,-24', fill: 'none', stroke: '#2f9e44', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var ck2 = Sg(sv, 'path', { d: 'M700,306 l10,12 l20,-24', fill: 'none', stroke: '#2f9e44', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var sum = card(sv, 380, 404, 640, 60, '#ffffff', '#e2ddd2');
    text(sum, 0, -13, 'کافران از برابری مردم و پایان ستم می‌ترسیدند', 12, '#8f1f1f', 900);
    text(sum, 0, 13, 'پیامبر پاسخ آزار را با صبر و مهربانی داد', 12, '#1f7a33', 900);
    var spark = [0, 1, 2, 3, 4, 5].map(function (i) {
      return Sg(sv, 'circle', { cx: 160 + i * 90, cy: 356 + (i % 2) * 14, r: 3, fill: '#f0a41d' });
    });
    var airDust = dust(sv, 12, 60, 130, 640, 280, '#ffffff');
    var life = function (t) { airDust(t, .2); };
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      up(q1, 8, P(0, .3, .5)); up(a1, 8, P(1, .1, .6)); op(ck1, P(1, .7, .4));
      up(q2, 8, P(2, .2, .5)); up(a2, 8, P(3, .1, .6)); op(ck2, P(3, .7, .4));
      up(sum, 8, P(5, .1, .5));
      spark.forEach(function (s, i) { op(s, P(5, .4 + i * .06, .4)); });
          life(x && x.clk != null ? x.clk : t);
    };
  };

  /* ── ۱۸. خطّ زمان ── */
  A.timeline = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 600, 42, '#eef4fb', '#cbdcf0');
    text(head, 0, 0, 'خطّ زمان رویدادهای آغاز اسلام', 15.5, '#1c4b78', 900);
    var barG = K.rr(host(sv), 60, 246, 640, 34, 10, K.grad(sv, [['#dbe9f6', 0], ['#c3dbf0', 1]], { vertical: 1 }), '#a9c7e2', 1.4);
    var items = ['بعثت پیامبر', 'دعوت پنهانی', 'دعوت آشکار', 'هجرت به حبشه', 'شِعب ابی‌طالب'];
    var boxes = [], nums = [], labs = [];
    var barW = 640;
    for (var i = 0; i < 5; i++) {
      var x = 660 - i * 128;
      var b = K.card(host(sv), host(sv), 112, 40, { fill: i === 2 ? '#e8f4fb' : '#ffffff', stroke: i === 2 ? '#a8d2e6' : '#e2ddd2', sw: 1.6, r: 10, shadow: false });
      at(b, x, 263);
      b.__x = x;
      boxes.push(b);
      var gg = G(sv);
      S(gg, 'circle', { cx: 0, cy: 0, r: 15, fill: '#ffffff', stroke: '#a9c7e2', 'stroke-width': 2 });
      text(gg, 0, 1, ['۱', '۲', '۳', '۴', '۵'][i], 13, '#1c4b78', 900, { anchor: 'middle' });
      at(gg, x, 206); nums.push(gg);
      var lb = card(sv, x, 330, 118, 52, '#ffffff', '#e2ddd2', 1.4, 12);
      text(lb, 0, 0, items[i], 11.5, '#33413c', 800);
      labs.push(lb);
    }
    var a = card(sv, 380, 404, 640, 56, '#f2fbf4', '#c8e2cf');
    text(a, 0, -12, '۱ بعثت · ۲ دعوت پنهانی · ۳ دعوت آشکار', 12.5, '#1f7a33', 900);
    text(a, 0, 12, '۴ هجرت به حبشه · ۵ اقامت در شِعب ابی‌طالب', 12.5, '#1f7a33', 900);
    var note = pill(sv, 380, 470, 'خانهٔ سوم: دعوت آشکار', '#eef4fb', '#1c4b78', 12, '#cbdcf0');
    var sparkline = Sg(sv, 'line', { x1: 96, y1: 263, x2: 664, y2: 263, stroke: '#7fb7d6', 'stroke-width': 2, opacity: 0 });
    return function (t, P, x) {
      P = capP(P, x);
      pop(head, 380, 62, P(0, .04, .8));
      op(barG, P(1, .1, .5)); op(sparkline, P(1, .3, .4));
      nums.forEach(function (n, i) { pop(n, 660 - i * 128, 206, P(2, .1 + i * .08, .5)); });
      boxes.forEach(function (b, i) { pop(b, 660 - i * 128, 263, P(3, .1 + i * .09, .5)); });
      labs.forEach(function (l, i) { up(l, 8, P(3, .35 + i * .09, .5)); });
      up(a, 8, P(4, .15, .5));
      up(note, 6, P(5, .2, .4));
    };
  };

  return A;
});
