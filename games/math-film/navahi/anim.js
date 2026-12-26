/*
 * Film: زندگی در نواحی مختلف جهان — پایهٔ پنجم مطالعات اجتماعی (درس ۱۴)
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
  function steam(sv, n, x, y, h) {
    var es = [];
    for (var i = 0; i < n; i++) es.push(Sg(sv, 'path', { d: 'M0,0 q-6,-12 1,-22 q7,-10 1,-22', fill: 'none', stroke: '#e2d7c2', 'stroke-width': 1.9, 'stroke-linecap': 'round' }));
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
  function chip(sv, x, y, v, fill, ink, size) {
    sv = host(sv);
    var c = K.chip(sv, sv, v, { size: size || 16, bg: fill || '#fff', fill: ink || C.ink, stroke: '#e2ddd2', sw: 1, shadow: false });
    at(c, x, y); return c;
  }
  function pill(sv, x, y, v, fill, ink, size, stroke) {
    sv = host(sv);
    var w = Math.max(54, (String(v).length * (size || 15) * 0.63) + 24);
    var gg = G(sv);
    K.rr(gg, -w / 2, -15, w, 30, 15, fill || '#fff', stroke || '#e2ddd2', 1.6);
    text(gg, 0, 6, v, size || 15, ink || C.ink, 900, { anchor: 'middle' });
    at(gg, x, y); return gg;
  }
  function arrow(sv, x1, y1, x2, y2, col, w, dash) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || '#b9ae9c', 'stroke-width': w || 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null });
    var a = Math.atan2(y2 - y1, x2 - x1), L = 10;
    S(gg, 'path', { d: 'M' + x2 + ',' + y2 + 'L' + (x2 - L * Math.cos(a - .45)) + ',' + (y2 - L * Math.sin(a - .45)) + 'L' + (x2 - L * Math.cos(a + .45)) + ',' + (y2 - L * Math.sin(a + .45)) + 'Z', fill: col || '#b9ae9c' });
    return gg;
  }
  /* ── شکل‌های پایه ── */
  function blob(sv, cx, cy, rx, ry, fill, stroke, rot) {
    var gg = G(sv);
    S(gg, 'ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: fill, stroke: stroke || 'none', 'stroke-width': 1.6, transform: rot ? 'rotate(' + rot + ' ' + cx + ' ' + cy + ')' : null });
    return gg;
  }
  function pine(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1;
    S(gg, 'rect', { x: -3, y: 10, width: 6, height: 16, fill: '#8a6f4d' });
    S(gg, 'path', { d: 'M0,-30 L16,2 L-16,2 Z', fill: col || '#2f7d5a' });
    S(gg, 'path', { d: 'M0,-14 L20,12 L-20,12 Z', fill: col || '#2f7d5a', opacity: .92 });
    at(gg, x, y, s); return gg;
  }
  function palm(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M0,30 q9,-20 5,-46', fill: 'none', stroke: '#a8804a', 'stroke-width': 7, 'stroke-linecap': 'round' });
    [[-30, -4], [30, -4], [-26, 14], [26, 12], [0, -20]].forEach(function (d) {
      S(gg, 'path', { d: 'M5,-16 q' + (d[0] * .55) + ',' + (d[1] * .9 - 10) + ' ' + d[0] + ',' + d[1], fill: 'none', stroke: '#3f8f5b', 'stroke-width': 6, 'stroke-linecap': 'round' });
    });
    S(gg, 'circle', { cx: 5, cy: -15, r: 4, fill: '#c98b3f' });
    at(gg, x, y, s); return gg;
  }
  function camel(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-22,0 q6,-16 20,-16 q14,0 18,16', fill: 'none', stroke: col || '#c99a5b', 'stroke-width': 7, 'stroke-linecap': 'round' });
    S(gg, 'path', { d: 'M14,-14 q10,-2 12,-14 q1,-5 5,-4', fill: 'none', stroke: col || '#c99a5b', 'stroke-width': 5.5, 'stroke-linecap': 'round' });
    [[-18, 0], [-12, 0], [8, 0], [14, 0]].forEach(function (p) {
      S(gg, 'line', { x1: p[0], y1: p[1], x2: p[0], y2: p[1] + 12, stroke: col || '#c99a5b', 'stroke-width': 3.4, 'stroke-linecap': 'round' });
    });
    at(gg, x, y, s); return gg;
  }
  function tent(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-34,20 L0,-24 L34,20 Z', fill: '#d8c39b', stroke: '#a78a5c', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M0,-24 L0,20', stroke: '#a78a5c', 'stroke-width': 1.8, 'stroke-dasharray': '4 4' });
    S(gg, 'path', { d: 'M-10,20 L0,2 L10,20 Z', fill: '#8f7548' });
    at(gg, x, y, s); return gg;
  }
  function igloo(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-46,22 a46,44 0 0 1 92,0 Z', fill: '#f2f8fd', stroke: '#b7cee0', 'stroke-width': 2.2 });
    [[-30, 8], [0, 2], [30, 8], [-16, 18], [16, 18]].forEach(function (p) {
      S(gg, 'path', { d: 'M' + (p[0] - 12) + ',' + p[1] + ' a12,11 0 0 1 24,0', fill: 'none', stroke: '#cfe0ec', 'stroke-width': 1.6 });
    });
    S(gg, 'path', { d: 'M-14,22 a14,16 0 0 1 28,0 Z', fill: '#9fc0d6' });
    at(gg, x, y, s); return gg;
  }
  function sled(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-6,6 q-30,0 -38,-16', fill: 'none', stroke: '#8a6f4d', 'stroke-width': 3.6, 'stroke-linecap': 'round' });
    S(gg, 'path', { d: 'M-2,0 L30,0 q6,0 6,-6 L36,-16 M-2,0 q-8,0 -8,-8 L-10,-14', fill: 'none', stroke: '#8a6f4d', 'stroke-width': 3.2, 'stroke-linecap': 'round' });
    S(gg, 'rect', { x: -2, y: -10, width: 34, height: 6, rx: 3, fill: '#a98457' });
    S(gg, 'rect', { x: 2, y: -26, width: 22, height: 16, rx: 4, fill: '#c9a978', stroke: '#8a6f4d', 'stroke-width': 1.4 });
    S(gg, 'line', { x1: 24, y1: -26, x2: 24, y2: -4, stroke: '#8a6f4d', 'stroke-width': 2.4 });
    at(gg, x, y, s); return gg;
  }
  function dog(sv, x, y, s, col) {
    var gg = G(sv); s = s || 1;
    S(gg, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: 9, fill: col || '#dfe6ea', stroke: '#b6c4cc', 'stroke-width': 1.4 });
    S(gg, 'circle', { cx: 15, cy: -6, r: 7, fill: col || '#dfe6ea', stroke: '#b6c4cc', 'stroke-width': 1.4 });
    S(gg, 'path', { d: 'M18,-13 l4,-7 l4,7 Z', fill: '#b6c4cc' });
    [[-10, 8], [-4, 8], [6, 8], [11, 8]].forEach(function (p) {
      S(gg, 'line', { x1: p[0], y1: p[1], x2: p[0], y2: p[1] + 8, stroke: '#b6c4cc', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
    });
    at(gg, x, y, s); return gg;
  }
  function earth(sv, x, y, r) {
    var gg = G(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: K.grad(sv, [['#7cc0e8', 0], ['#2f6fa8', 1]]) });
    S(gg, 'path', { d: 'M-' + r * .6 + ',' + (-r * .3) + ' q' + r * .3 + ',' + (-r * .25) + ' ' + r * .55 + ',' + r * .05 + ' q-' + r * .12 + ',' + r * .32 + ' -' + r * .5 + ',' + r * .16 + ' Z', fill: '#6dbf74', opacity: .9 });
    S(gg, 'path', { d: 'M' + r * .1 + ',' + (r * .2) + ' q' + r * .42 + ',' + r * .06 + ' ' + r * .35 + ',' + r * .42 + ' q-' + r * .34 + ',' + r * .1 + ' -' + r * .4 + ',-' + r * .18 + ' Z', fill: '#6dbf74', opacity: .85 });
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: 'none', stroke: '#1d4d72', 'stroke-width': 2.4 });
    at(gg, x, y); return gg;
  }
  function cloud(sv, x, y, s) {
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-30,6 a12,12 0 0 1 4,-23 a16,16 0 0 1 30,-4 a12,12 0 0 1 22,10 a10,10 0 0 1 -2,17 Z', fill: '#ffffff', stroke: '#dbe6ee', 'stroke-width': 1.6 });
    at(gg, x, y, s); return gg;
  }
  function sun(sv, x, y, r) {
    var gg = G(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r * 1.8, fill: K.grad(sv, [['#ffd43b', 0, .5], ['#ffd43b', 1, 0]], { radial: 1, r: '50%' }) });
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: K.grad(sv, [['#ffe066', 0], ['#f59f00', 1]]) });
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      S(gg, 'line', { x1: Math.cos(a) * r * 1.2, y1: Math.sin(a) * r * 1.2, x2: Math.cos(a) * r * 1.55, y2: Math.sin(a) * r * 1.55, stroke: '#f59f00', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .75 });
    }
    at(gg, x, y); return gg;
  }
  function icePanel(sv, x, y, w, h) {
    return K.rr(host(sv), x, y, w, h, 16, K.grad(sv, [['#eaf6fd', 0], ['#d3ecf9', 1]], { vertical: 1 }), '#bcd9e9', 1.6);
  }

  /* ── ۱. قارّه‌ها و اقیانوس‌ها ── */
  A.continents = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 64, 540, 44, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'خشکی‌های بزرگ زمین را قارّه می‌گویند', 16, '#1c6070', 900);
    var sea = icePanel(sv, 72, 100, 616, 250);
    var isle = blob(sv, 128, 322, 15, 9, '#cfe3b4', '#a9c489');
    var isleLbl = pill(sv, 128, 352, 'جزیره', '#f2f8ec', '#4a7a3c', 12, '#c8ddb4');
    var land = [
      [200, 168, 54, 34, 'آمریکای شمالی', 13, '#f3c9a4'],
      [214, 272, 30, 42, 'آمریکای جنوبی', 12, '#f0b7b0'],
      [352, 152, 23, 19, 'اروپا', 12, '#e8cf8f'],
      [368, 246, 36, 48, 'آفریقا', 13, '#f2d090'],
      [492, 178, 84, 52, 'آسیا', 18, '#bfe0a8'],
      [606, 292, 30, 19, 'استرالیا', 12, '#e3b98c'],
      [380, 336, 250, 9, 'قطب جنوب', 11, '#e8f2f8']
    ];
    var lands = land.map(function (l) {
      var gg = G(sv);
      S(gg, 'ellipse', { cx: l[0], cy: l[1], rx: l[2], ry: l[3], fill: l[6], stroke: '#9dbb8e', 'stroke-width': 1.4 });
      text(gg, l[0], l[1] + (l[5] > 15 ? 0 : 4), l[4], l[5], '#37502f', 900);
      return gg;
    });
    var stat = card(sv, 596, 404, 252, 44, '#fff7e6', '#e8d3ae');
    text(stat, 0, 0, 'بیش از ۸ میلیارد نفر روی خشکی‌ها', 13, '#8a5a12', 900);
    var w3 = pill(sv, 190, 404, 'حدود ۳/۴ سطح زمین آب است', '#eaf6fd', '#1c6070', 13, '#bcd9e9');
    var waves = [0, 1, 2].map(function (i) {
      return Sg(sv, 'path', { d: 'M110,' + (128 + i * 22) + ' q26,-10 52,0 q26,10 52,0 q26,-10 52,0 q26,10 52,0 q26,-10 52,0 q26,10 52,0', fill: 'none', stroke: '#9fcfe6', 'stroke-width': 2, opacity: .8 });
    });
    var def = pill(sv, 380, 404, 'قارّه = خشکی بسیار بزرگ میان آب‌ها', '#eef7f9', '#1c6070', 13, '#bfdde6');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 64, P(0, .05, .8));
      op(sea, P(0, .15, .5));
      op(stat, P(0, .5, .6));
      lands.forEach(function (l, i) { op(l, P(1, .05 + i * .09, .5)); });
      op(isle, P(3, .05, .5)); op(isleLbl, P(3, .1, .5));
      op(def, P(3, .25, .6));
      waves.forEach(function (w, i) { op(w, P(4, .05 + i * .12, .6)); });
      up(w3, 8, P(4, .35, .6));
    };
  };

  /* ── ۲. هفت قارّه و پنج اقیانوس ── */
  A.oceansfive = function (sv) {
    bg(sv, '#f4f9fb'); stage(sv);
    var head = card(sv, 380, 62, 470, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, '۷ قارّه  ·  ۵ اقیانوس', 17, '#1c6070', 900);
    var names = ['آسیا', 'اروپا', 'آفریقا', 'آمریکای شمالی', 'آمریکای جنوبی', 'استرالیا', 'قطب جنوب'];
    var chips = names.map(function (n, i) {
      return pill(sv, 640 - (i % 4) * 128, 116 + Math.floor(i / 4) * 40, n, '#f2f8ec', '#3f6b34', 12, '#cfe3c0');
    });
    var bowl = Sg(sv, 'path', { d: 'M92,226 q96,124 192,0 Z', fill: '#bfe3f2', stroke: '#8fbcd0', 'stroke-width': 2.4 });
    var water = Sg(sv, 'path', { d: 'M104,236 q84,100 168,0 q-84,20 -168,0 Z', fill: '#8ecbe6' });
    var bowlLbl = card(sv, 190, 336, 220, 40, '#ffffff', '#cadbe6');
    text(bowlLbl, 0, 0, 'چاله‌های بزرگ پر از آب', 13, '#1c6070', 900);
    var oceans = ['اقیانوس آرام', 'اقیانوس اطلس', 'اقیانوس هند', 'منجمد شمالی', 'منجمد جنوبی'];
    var ghosts = oceans.map(function (n, i) {
      return K.rr(host(sv), 512 - 148, 196 + i * 46 - 19, 296, 38, 16, '#fbfcfd', '#e9eef1', 1.4);
    });
    var rows = oceans.map(function (n, i) {
      var c = card(sv, 512, 196 + i * 46, 296, 38, i === 0 ? '#e7f4fb' : '#ffffff', i === 0 ? '#9fcfe6' : '#e2ddd2');
      text(c, 0, 0, n, 14.5, i === 0 ? '#12556e' : C.ink, 900);
      return c;
    });
    var gl = earth(sv, 620, 420, 40);
    var blue = pill(sv, 420, 420, 'زمین = سیّارهٔ آبی', '#eaf6fd', '#12556e', 13, '#bcd9e9');
    var south = pill(sv, 190, 400, 'بیشتر آب‌ها در نیم‌کرهٔ جنوبی', '#f4f9fb', '#2f4f8a', 12, '#cfdcea');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      chips.forEach(function (c, i) { up(c, 8, P(0, .1 + i * .06, .5)); });
      op(bowl, P(1, .05, .5)); op(water, P(1, .2, .5)); op(bowlLbl, P(1, .45, .6));
      ghosts.forEach(function (g, i) { op(g, P(1, .1 + i * .05, .5)); });
      rows.forEach(function (r, i) { up(r, 10, P(3, .05 + i * .1, .55)); });
      up(south, 8, P(4, .05, .55));
      op(gl, P(4, .25, .6)); up(blue, 8, P(4, .4, .55));
    };
  };

  /* ── ۳. فعّالیت‌های ۱ و ۲ ── */
  A.act12 = function (sv) {
    bg(sv); stage(sv);
    var p1 = card(sv, 520, 250, 340, 330, '#ffffff', '#cfe3c0', 2);
    var h1 = card(sv, 520, 108, 300, 38, '#f2f8ec', '#cfe3c0');
    text(h1, 0, 0, 'فعّالیت ۱ · نام قارّه‌ها', 14, '#3f6b34', 900);
    var p2 = card(sv, 210, 250, 300, 330, '#ffffff', '#cadbe6', 2);
    var h2 = card(sv, 210, 108, 262, 38, '#eef7f9', '#bfdde6');
    text(h2, 0, 0, 'فعّالیت ۲ · نام اقیانوس‌ها', 13.5, '#1c6070', 900);
    var conts = ['آسیا', 'اروپا', 'آفریقا', 'آمریکای شمالی', 'آمریکای جنوبی'];
    var rs = conts.map(function (n, i) {
      var c = card(sv, 520, 158 + i * 52, 288, 40, '#fbfdf6', '#dfeacd', 1.2, 12);
      text(c, 0, 0, (i + 1) + '. ' + n, 14, '#37502f', 800);
      return c;
    });
    var given = pill(sv, 520, 398, 'در کتاب: استرالیا', '#f4f1e8', '#7a6a4a', 12, '#e0d8c4');
    var ocs = ['آرام', 'اطلس', 'هند', 'منجمد شمالی', 'منجمد جنوبی'];
    var ghosts = ocs.map(function (n, i) {
      return K.rr(host(sv), 210 - 130, 158 + i * 52 - 20, 260, 40, 12, '#fbfcfd', '#e9eef1', 1.4);
    });
    var os = ocs.map(function (n, i) {
      var c = card(sv, 210, 158 + i * 52, 260, 40, '#f7fbfd', '#d6e6f0', 1.2, 12);
      text(c, 0, 0, (i + 1) + '. اقیانوس ' + n, 13, '#1c6070', 800);
      return c;
    });
    var next = card(sv, 380, 462, 420, 42, '#fff7e6', '#e8d3ae');
    text(next, 0, 0, 'فعّالیت ۳ و ۴ در صحنه‌های بعد', 13, '#8a5a12', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(h1, 520, 108, P(0, .05, .8)); op(p1, P(0, .1, .5));
      rs.forEach(function (r, i) { up(r, 8, P(1, .05 + i * .11, .45)); });
      op(given, P(1, .65, .5));
      op(h2, P(2, .05, .6)); op(p2, P(2, .1, .5));
      ghosts.forEach(function (g, i) { op(g, P(2, .2 + i * .06, .5)); });
      os.forEach(function (r, i) { up(r, 8, P(4, .05 + i * .11, .45)); });
      up(next, 8, P(5, .05, .6));
    };
  };

  /* ── ۴. قارّه‌های کهن و تازه ── */
  A.history = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 520, 42, '#f4f1e8', '#e0d8c4');
    text(head, 0, 0, 'کدام قارّه‌ها زودتر محلّ زندگی انسان شدند؟', 14.5, '#7a6a4a', 900);
    var oldBox = card(sv, 232, 214, 288, 176, '#fbfdf6', '#cfe3c0', 2);
    text(oldBox, 0, -62, 'آسیا · اروپا · آفریقا', 14, '#3f6b34', 900);
    var farm = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-8,10 l8,-22 l8,22 Z', fill: '#7fb069' });
      S(gg, 'line', { x1: 0, y1: -14, x2: 0, y2: 10, stroke: '#5e8a4e', 'stroke-width': 2 });
      at(gg, 176 + i * 56, 246);
      return gg;
    });
    var oldLbl = pill(sv, 232, 310, 'از دیرباز محلّ سکونت', '#f2f8ec', '#3f6b34', 12, '#cfe3c0');
    var newBox = card(sv, 528, 214, 288, 176, '#f7fbfd', '#cadbe6', 2);
    text(newBox, 0, -62, 'آمریکا · استرالیا', 14, '#1c6070', 900);
    var dots = [];
    for (var i = 0; i < 5; i++) dots.push(Sg(sv, 'circle', { cx: 452 + i * 38, cy: 246, r: 5, fill: '#9fcfe6' }));
    var newLbl = pill(sv, 528, 310, 'دیرتر کشف شدند', '#eef7f9', '#12556e', 12, '#bfdde6');
    var q = card(sv, 380, 372, 520, 40, '#fff7e6', '#e8d3ae');
    text(q, 0, 0, 'چرا آسیا و اروپا جمعیت بیشتری دارند؟', 13.5, '#8a5a12', 900);
    var why = pill(sv, 250, 430, 'کشاورزی و شهرنشینی زودتر', '#f2f8ec', '#3f6b34', 12, '#cfe3c0');
    var ship = G(sv);
    S(ship, 'path', { d: 'M-24,6 L24,6 L14,20 L-14,20 Z', fill: '#a98457' });
    S(ship, 'path', { d: 'M-2,6 L-2,-20 L22,-14 L-2,-8 Z', fill: '#f2f8ec', stroke: '#cfe3c0', 'stroke-width': 1.4 });
    at(ship, 512, 424);
    var shipLbl = pill(sv, 512, 452, 'دریانوردی و کشف سرزمین‌ها', '#f7fbfd', '#1c6070', 11, '#cadbe6');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(oldBox, P(0, .2, .6));
      farm.forEach(function (f, i) { op(f, P(0, .4 + i * .12, .5)); });
      up(oldLbl, 8, P(0, .75, .5));
      op(newBox, P(1, .05, .6)); up(newLbl, 8, P(1, .35, .5));
      dots.forEach(function (d, i) { op(d, P(2, .1 + i * .1, .5)); });
      up(q, 8, P(3, .05, .6));
      up(why, 8, P(4, .05, .6));
      op(ship, P(5, .05, .6)); up(shipLbl, 8, P(5, .25, .55));
    };
  };

  /* ── ۵. فعّالیت ۳ · ایران و همسایه‌ها و کشورها ── */
  A.act3 = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 560, 62, 320, 40, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'ایران در کدام قارّه است؟', 14, '#1c6070', 900);
    var ring = Sg(sv, 'circle', { cx: 560, cy: 268, r: 122, fill: '#f7fbfd', stroke: '#cfdcea', 'stroke-width': 2, 'stroke-dasharray': '7 7' });
    var ir = G(sv);
    S(ir, 'circle', { cx: 560, cy: 268, r: 44, fill: '#cfe3c0', stroke: '#7fae68', 'stroke-width': 2 });
    text(ir, 560, 262, 'ایران', 16, '#2f5223', 900);
    text(ir, 560, 282, 'آسیا', 11, '#4a7a3c', 800);
    var nb = [[452, 336, 'ترکیه'], [468, 190, 'ارمنستان'], [560, 158, 'آذربایجان'], [652, 192, 'ترکمنستان'], [676, 264, 'افغانستان'], [640, 340, 'پاکستان'], [484, 262, 'عراق']];
    var pills = nb.map(function (n) {
      return pill(sv, n[0], n[1], n[2], '#ffffff', '#37502f', 11.5, '#cfe3c0');
    });
    var ans = pill(sv, 560, 430, 'ایران و همهٔ همسایه‌ها در آسیا', '#f2f8ec', '#2f5223', 13, '#cfe3c0');
    var g1 = card(sv, 190, 128, 300, 36, '#f4f1e8', '#e0d8c4');
    text(g1, 0, 0, 'آسیا: چین · هند', 13, '#7a6a4a', 900);
    var g2 = card(sv, 190, 176, 300, 36, '#f4f1e8', '#e0d8c4');
    text(g2, 0, 0, 'اروپا: آلمان · فرانسه', 13, '#7a6a4a', 900);
    var g3 = card(sv, 190, 224, 300, 36, '#f4f1e8', '#e0d8c4');
    text(g3, 0, 0, 'آفریقا: مصر · نیجریه', 13, '#7a6a4a', 900);
    var g4 = card(sv, 190, 306, 300, 34, '#eef2f8', '#cfdcea');
    text(g4, 0, 0, 'آمریکای شمالی: کانادا · مکزیک', 12, '#2f4f8a', 900);
    var g5 = card(sv, 190, 348, 300, 34, '#eef2f8', '#cfdcea');
    text(g5, 0, 0, 'آمریکای جنوبی: برزیل · آرژانتین', 12, '#2f4f8a', 900);
    var g6 = card(sv, 190, 390, 300, 34, '#eef2f8', '#cfdcea');
    text(g6, 0, 0, 'استرالیا: استرالیا · نیوزیلند', 12, '#2f4f8a', 900);
    var ask = pill(sv, 190, 272, 'از هر قارّه دو کشور', '#fff7e6', '#8a5a12', 12, '#e8d3ae');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 560, 62, P(0, .05, .8));
      op(ring, P(0, .2, .5)); op(ir, P(0, .3, .6));
      pills.forEach(function (c, i) { up(c, 8, P(0, .4 + i * .08, .45)); });
      up(ans, 8, P(1, .05, .6));
      up(ask, 8, P(2, .05, .55));
      [g1, g2, g3].forEach(function (c, i) { up(c, 8, P(3, .05 + i * .16, .5)); });
      [g4, g5, g6].forEach(function (c, i) { up(c, 8, P(5, .05 + i * .16, .5)); });
    };
  };

  /* ── ۶. چرا آرام دو بار نوشته شده است ── */
  A.pacific = function (sv) {
    bg(sv, '#f4f9fb'); stage(sv);
    var head = card(sv, 380, 62, 520, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'نقشهٔ مسطّح: کرهٔ زمین روی کاغذ پهن شده است', 14, '#1c6070', 900);
    var map = icePanel(sv, 60, 118, 640, 168);
    text(G(sv), 110, 172, 'آرام', 15, '#2f6fa8', 900);
    text(G(sv), 650, 172, 'آرام', 15, '#2f6fa8', 900);
    var aL = arrow(sv, 148, 218, 46, 218, '#2f6fa8', 2.4, '6 5');
    var aR = arrow(sv, 612, 218, 710, 218, '#2f6fa8', 2.4, '6 5');
    var wrapPill = pill(sv, 380, 178, 'یک اقیانوس، دو لبهٔ نقشه', '#ffffff', '#12556e', 14, '#bcd9e9');
    var mid = pill(sv, 380, 246, 'آسیا · آمریکا در دو سوی نقشه', '#f7fbfd', '#2f6fa8', 12, '#cadbe6');
    var q = card(sv, 380, 316, 500, 40, '#fff7e6', '#e8d3ae');
    text(q, 0, 0, 'آیا دو اقیانوس آرام وجود دارد؟', 14, '#8a5a12', 900);
    var ball = earth(sv, 268, 414, 44);
    var paper = Sg(sv, 'path', { d: 'M232,414 q112,-64 158,0 q-30,44 -158,0 Z', fill: '#ffffff', stroke: '#c9d6e6', 'stroke-width': 1.8, opacity: .95 });
    var paperLbl = card(sv, 520, 414, 268, 58, '#ffffff', '#e2ddd2');
    text(paperLbl, 0, -12, 'کاغذ را دور توپ بپیچان؛', 12.5, '#4b5563', 800);
    text(paperLbl, 0, 12, 'دو سرِ کاغذ به هم می‌رسند', 12.5, '#1c6070', 900);
    var ans = pill(sv, 380, 300, 'نه! فقط یک اقیانوس آرام داریم', '#eef7f9', '#12556e', 13, '#bfdde6');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(map, P(1, .05, .5));
      op(aL, P(1, .3, .5)); op(aR, P(1, .45, .5));
      up(wrapPill, 8, P(1, .55, .55)); up(mid, 8, P(1, .8, .5));
      up(q, 8, P(2, .05, .6));
      up(ans, 8, P(3, .05, .6));
      op(ball, P(4, .05, .6)); op(paper, P(4, .3, .6)); up(paperLbl, 8, P(4, .5, .6));
    };
  };

  /* ── ۷. نمودار جمعیت قارّه‌ها ── */
  A.asiachart = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 520, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'درصد جمعیت قارّه‌های جهان (سال ۲۰۲۳)', 14.5, '#1c6070', 900);
    var axis = Sg(sv, 'line', { x1: 120, y1: 380, x2: 680, y2: 380, stroke: '#cfd8e0', 'stroke-width': 2 });
    var data = [['آسیا', 59, '#1f6f8b'], ['آفریقا', 18, '#3f8f6b'], ['اروپا', 9.5, '#c08a3e'], ['آمریکای شمالی', 7.5, '#a05a7a'], ['آمریکای جنوبی', 5.5, '#7a6fae'], ['استرالیا', .5, '#9aa7b3']];
    var W = 62, gap = 30, x0 = 656;
    var hi = Sg(sv, 'rect', { x: 0, y: 140, width: 0, height: 240, rx: 10, fill: '#ffe9a8', opacity: .55 });
    var bars = data.map(function (d, i) {
      var r = Sg(sv, 'rect', { x: 0, y: 380, width: W, height: 0, rx: 8, fill: d[2] });
      r.__x = x0 - i * (W + gap) - W;
      r.__h = Math.max(6, d[1] * 3.4);
      r.setAttribute('x', r.__x);
      return r;
    });
    var labels = data.map(function (d, i) {
      var gg = G(sv);
      text(gg, x0 - i * (W + gap) - W / 2 + 6, 400, d[0].replace('آمریکای ', 'آمریکای '), 10.5, '#4b5563', 800);
      return gg;
    });
    var vals = data.map(function (d, i) {
      var gg = G(sv);
      text(gg, x0 - i * (W + gap) - W / 2 + 6, 380 - Math.max(6, d[1] * 3.4) - 16, d[1] + '٪', 12, d[2], 900);
      return gg;
    });
    var hiLbl = pill(sv, 300, 152, 'بیشترین: آسیا', '#fff7e6', '#8a5a12', 12, '#e8d3ae');
    var top2 = pill(sv, 560, 428, 'پرجمعیت‌ترین قارّه: آسیا', '#eef7f9', '#12556e', 12, '#bfdde6');
    var order = card(sv, 250, 428, 320, 38, '#ffffff', '#e2ddd2');
    text(order, 0, 0, 'سپس آفریقا · اروپا · آمریکا', 12, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(axis, P(1, .05, .5));
      var g = P(1, .1, .85);
      bars.forEach(function (r, i) {
        var h = r.__h * cl((g - i * .08) / .62);
        r.setAttribute('height', Math.max(0, h));
        r.setAttribute('y', 380 - Math.max(0, h));
        op(vals[i], cl((g - i * .08) / .5));
      });
      labels.forEach(function (l, i) { op(l, P(1, .3 + i * .06, .5)); });
      hi.setAttribute('x', 656 - W); hi.setAttribute('width', W + 12);
      op(hi, P(3, .05, .5)); up(hiLbl, 8, P(3, .2, .5));
      up(order, 8, P(4, .05, .55)); up(top2, 8, P(4, .35, .55));
    };
  };

  /* ── ۸. چین و هند و ایران ── */
  A.chinaindia = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 520, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'پرجمعیت‌ترین کشورهای جهان، هر دو در آسیا', 14, '#1c6070', 900);
    var base = Sg(sv, 'line', { x1: 110, y1: 372, x2: 690, y2: 372, stroke: '#cfd8e0', 'stroke-width': 2 });
    var mk = function (x, w, h, col, name, num) {
      var r = Sg(sv, 'rect', { x: x, y: 372, width: w, height: 0, rx: 8, fill: col });
      var gg = G(sv);
      text(gg, x + w / 2, 392, name, 13, '#33413c', 900);
      var v = text(gg, x + w / 2, 372 - h - 16, num, 13, col, 900);
      return { r: r, h: h, v: v };
    };
    var china = mk(470, 74, 240, '#c0392b', 'چین', '۱٫۴۱ میلیارد');
    var india = mk(360, 74, 244, '#1f6f8b', 'هند', '۱٫۴۳ میلیارد');
    var iran = mk(180, 42, 16, '#3f8f6b', 'ایران', '۹۰ میلیون');
    var flag = pill(sv, 236, 112, 'بیش از ۱٫۴ میلیارد نفر', '#fff7e6', '#8a5a12', 13, '#e8d3ae');
    var needs = ['🍚 غذا', '💧 آب', '🏠 خانه', '🏫 مدرسه', '🏥 بیمارستان'];
    var ch = needs.map(function (n, i) {
      return chip(sv, 176 + i * 102, 432, n, '#f7fbfd', '#12556e', 11);
    });
    var mid = card(sv, 274, 300, 84, 34, '#f4f1e8', '#e0d8c4');
    text(mid, 0, 0, 'نیازها', 11, '#7a6a4a', 900);
    var note = pill(sv, 560, 432, 'برنامه‌ریزی برای محیط زیست', '#f2f8ec', '#2f5223', 12, '#cfe3c0');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(base, P(0, .3, .5));
      var g = P(1, .05, .8);
      [china, india].forEach(function (b) {
        var h = b.h * cl(g);
        b.r.setAttribute('height', h); b.r.setAttribute('y', 372 - h);
        op(b.v, cl(g));
      });
      op(iran.r, P(3, .7, .5)); op(iran.v, P(3, .8, .5));
      up(flag, 8, P(1, .55, .55));
      op(mid, P(3, .05, .5));
      ch.forEach(function (c, i) { up(c, 8, P(3, .15 + i * .1, .45)); });
      up(note, 8, P(3, .75, .5));
    };
  };

  /* ── ۹. انسان و محیط ── */
  A.humanenv = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 62, 520, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'انسان و محیط طبیعی', 16, '#1c6070', 900);
    var facs = ['ناهمواری', 'آب و هوا', 'پوشش گیاهی', 'منابع طبیعی'];
    var cols = ['#a8cbe0', '#f3d19a', '#bfe0a8', '#e6c3d0'];
    var fs = facs.map(function (n, i) {
      var c = card(sv, 622, 138 + i * 62, 196, 46, '#ffffff', '#dfe6ec', 1.4);
      var dot = Sg(sv, 'circle', { cx: 700, cy: 138 + i * 62, r: 9, fill: cols[i] });
      text(c, 8, 0, n, 13.5, '#33413c', 900);
      return c;
    });
    var hub = card(sv, 380, 262, 200, 78, '#eef7f9', '#bfdde6', 2);
    text(hub, 0, -10, 'محیط طبیعی', 15, '#12556e', 900);
    text(hub, 0, 16, 'هر ناحیه متفاوت', 11.5, '#3f6b8a', 800);
    var inA = arrow(sv, 524, 210, 486, 244, '#9fcfe6', 2.2);
    var inB = arrow(sv, 524, 318, 486, 288, '#9fcfe6', 2.2);
    var needLbl = card(sv, 186, 186, 232, 52, '#fbfdf6', '#cfe3c0');
    text(needLbl, 0, -12, 'نیازها: غذا · پوشاک', 12, '#2f5223', 900);
    text(needLbl, 0, 12, 'مسکن · ابزار زندگی', 12, '#2f5223', 900);
    var outA = arrow(sv, 280, 262, 232, 262, '#7fb069', 2.2);
    var q0 = card(sv, 380, 372, 420, 36, '#fff7e6', '#e8d3ae');
    text(q0, 0, 0, 'چرا شیوهٔ زندگی متفاوت است؟', 12.5, '#8a5a12', 900);
    var life = card(sv, 150, 262, 132, 58, '#f2f8ec', '#cfe3c0', 1.6);
    text(life, 0, -10, 'شیوهٔ', 13, '#2f5223', 900);
    text(life, 0, 12, 'زندگی', 13, '#2f5223', 900);
    var regs = [['قطبی', '#dbeefa'], ['بیابانی', '#f7e4bf'], ['استوایی', '#d5ecd0']];
    var rp = regs.map(function (r, i) {
      return pill(sv, 268 + i * 112, 404, 'ناحیهٔ ' + r[0], r[1], '#33413c', 12, '#d5d0c4');
    });
    var ex = pill(sv, 380, 452, 'نمونه‌هایی از قارّهٔ آسیا', '#eef7f9', '#12556e', 12.5, '#bfdde6');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      fs.forEach(function (c, i) { up(c, 8, P(0, .15 + i * .12, .5)); });
      op(hub, P(1, .05, .6));
      op(inA, P(1, .2, .5)); op(inB, P(1, .3, .5));
      op(needLbl, P(1, .45, .6)); op(outA, P(1, .6, .5)); op(life, P(1, .7, .6));
      up(q0, 8, P(2, .05, .5));
      rp.forEach(function (c, i) { up(c, 8, P(4, .05 + i * .14, .45)); });
      up(ex, 8, P(5, .05, .55));
    };
  };

  /* ── ۱۰. نقشهٔ کشورهای آسیا ── */
  A.asiamap = function (sv) {
    bg(sv, '#f4f9fb'); stage(sv);
    var head = card(sv, 380, 62, 470, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'قارّهٔ آسیا و کشورهای آن', 16, '#1c6070', 900);
    var asia = Sg(sv, 'path', { d: 'M150,236 L196,186 L266,166 L330,142 L404,132 L478,140 L548,164 L606,198 L632,246 L600,286 L554,310 L508,344 L462,358 L424,330 L392,300 L352,296 L318,318 L276,330 L232,306 L196,278 Z', fill: '#dcecd2', stroke: '#8fb77a', 'stroke-width': 2.2 });
    var ir = G(sv);
    S(ir, 'circle', { cx: 300, cy: 264, r: 26, fill: '#cfe3c0', stroke: '#5f8f4a', 'stroke-width': 2 });
    text(ir, 300, 260, 'ایران', 12, '#2f5223', 900);
    var nb = [[214, 214, 'ترکیه'], [252, 178, 'ارمنستان'], [308, 158, 'آذربایجان'], [382, 172, 'ترکمنستان'], [420, 216, 'افغانستان'], [426, 274, 'پاکستان'], [220, 268, 'عراق']];
    var ps = nb.map(function (n) {
      return pill(sv, n[0], n[1], n[2], '#ffffff', '#37502f', 11, '#bfd9ae');
    });
    var far = [['ترکیه · عربستان', 636, 356], ['ژاپن · فیلیپین', 636, 396]];
    var fars = far.map(function (f) {
      var c = card(sv, f[1], f[2], 150, 32, '#ffffff', '#e2ddd2', 1.2, 12);
      text(c, 0, 0, f[0], 11, '#4b5563', 800);
      return c;
    });
    var rus = card(sv, 470, 112, 132, 32, '#f7e4e4', '#e2c0c0', 1.2, 12);
    text(rus, 0, 0, 'روسیه: بزرگ‌ترین', 11, '#8a4a4a', 900);
    var cn = card(sv, 530, 200, 130, 32, '#eef7f9', '#bfdde6', 1.2, 12);
    text(cn, 0, 0, 'چین · هند: پرجمعیت', 11, '#12556e', 900);
    var note = pill(sv, 380, 436, 'ایران در غرب آسیا، با ۷ کشور همسایه', '#f2f8ec', '#2f5223', 12.5, '#cfe3c0');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 62, P(0, .05, .8));
      op(asia, P(0, .15, .6));
      op(ir, P(2, .05, .6));
      ps.forEach(function (c, i) { up(c, 8, P(2, .25 + i * .09, .45)); });
      fars.forEach(function (c, i) { up(c, 8, P(1, .2 + i * .25, .5)); });
      up(rus, 8, P(5, .05, .55)); up(cn, 8, P(5, .25, .55));
      up(note, 8, P(0, .6, .55));
    };
  };

  /* ── ۱۱. ساعت آفتابی ── */
  A.sundial14 = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 58, 470, 40, '#f4f1e8', '#e0d8c4');
    text(head, 0, 0, 'به کار ببندیم: ساعت آفتابی بسازیم', 14, '#7a6a4a', 900);
    var board = card(sv, 330, 296, 300, 200, '#fffdf8', '#cbbfa6', 2.4, 14);
    var sx = 330, sy = 296;
    var stick = Sg(sv, 'line', { x1: sx, y1: sy, x2: sx, y2: sy - 42, stroke: '#a98457', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var sunA = sun(sv, 118, 128, 20);
    var arc = Sg(sv, 'path', { d: 'M92,196 q238,-128 476,0', fill: 'none', stroke: '#e6cf9f', 'stroke-width': 2.4, 'stroke-dasharray': '7 7' });
    var hours = [[202, 116, '۸'], [218, 100, '۹'], [234, 84, '۱۰'], [252, 66, '۱۱'], [270, 52, '۱۲'], [292, 68, '۱۳'], [318, 86, '۱۴']];
    var sh = hours.map(function (h) {
      var gg = G(sv);
      var ex = sx + Math.cos(h[0] * Math.PI / 180) * h[1], ey = sy + Math.sin(h[0] * Math.PI / 180) * h[1];
      S(gg, 'line', { x1: sx, y1: sy, x2: ex, y2: ey, stroke: '#8f9598', 'stroke-width': 3.4, 'stroke-linecap': 'round' });
      var d = S(gg, 'circle', { cx: ex, cy: ey, r: 3.4, fill: '#7e6a4a' });
      var lb = text(gg, ex + Math.cos(h[0] * Math.PI / 180) * 14, ey + Math.sin(h[0] * Math.PI / 180) * 14, h[2], 12, '#7a6a4a', 900);
      return gg;
    });
    var a1 = pill(sv, 604, 176, 'الف: صبح بلند، ظهر کوتاه، عصر بلند', '#fff7e6', '#8a5a12', 11.5, '#e8d3ae');
    var a2 = pill(sv, 604, 216, 'ب: کمترین سایه نزدیک ظهر', '#fff7e6', '#8a5a12', 11.5, '#e8d3ae');
    var a3 = pill(sv, 604, 256, 'ج: از چرخش زمین و خورشید', '#eef7f9', '#12556e', 11.5, '#bfdde6');
    var a4 = pill(sv, 604, 296, 'د: بله، ساعت را می‌خوانیم', '#eef7f9', '#12556e', 11.5, '#bfdde6');
    var cardLbl = pill(sv, 330, 404, 'مقوّا + چوب ۳۰ سانتی‌متری عمود', '#ffffff', '#7a6a4a', 11.5, '#e0d8c4');
    var noon = pill(sv, 330, 436, 'ظهر: سایه کوتاه، خورشید بالای سر', '#fff7e6', '#8a5a12', 11, '#e8d3ae');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 58, P(0, .05, .8));
      op(board, P(1, .05, .6)); op(stick, P(1, .25, .5));
      op(arc, P(1, .4, .5)); op(sunA, P(1, .5, .55));
      sh.forEach(function (s, i) { op(s, P(2, .05 + i * .12, .45)); });
      up(cardLbl, 8, P(2, .8, .5));
      up(a1, 8, P(4, .05, .5));
      up(a2, 8, P(5, .05, .5)); up(noon, 8, P(5, .3, .5));
      up(a3, 8, P(6, .05, .5));
      up(a4, 8, P(7, .05, .5));
    };
  };

  /* ── ۱۲. من زمینم را دوست دارم ── */
  A.earthcare = function (sv) {
    bg(sv, '#f4f9fb'); stage(sv);
    var head = card(sv, 380, 60, 460, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'زمین، خانهٔ همهٔ ما', 16, '#1c6070', 900);
    var ea = earth(sv, 208, 264, 88);
    var harm = ['افزایش زباله‌ها', 'آلودگی هوا', 'آلودگی دریاها', 'کمبود آب', 'از بین رفتن گونه‌ها'];
    var hs = harm.map(function (h, i) {
      return chip(sv, 566, 152 + i * 38, h, '#fdeeee', '#8a4a4a', 11.5);
    });
    var hLbl = pill(sv, 566, 118, 'خطرهای امروز سیّارهٔ ما', '#fdeeee', '#8a4a4a', 12, '#e8c0c0');
    var acts = ['کاهش زباله', 'درخت‌کاری', 'صرفه‌جویی آب', 'بازیافت'];
    var as = acts.map(function (a, i) {
      return pill(sv, 566, 400 + Math.floor(i / 2) * 40, a, '#f2f8ec', '#2f5223', 12, '#cfe3c0');
    });
    var aLbl = pill(sv, 566, 352, 'اگر مسئول باشیم...', '#f2f8ec', '#2f5223', 12, '#cfe3c0');
    var band = card(sv, 380, 462, 600, 40, '#fff7e6', '#e8d3ae');
    text(band, 0, 0, 'زمین خانهٔ همهٔ ماست؛ باید از آن مراقبت کنیم', 13, '#8a5a12', 900);
    var grp = pill(sv, 208, 400, 'گروه محیط زیستی کلاس', '#eef7f9', '#12556e', 11.5, '#bfdde6');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 60, P(0, .05, .8));
      op(ea, P(1, .05, .7));
      up(grp, 8, P(1, .45, .5));
      up(hLbl, 8, P(2, .05, .55));
      hs.forEach(function (c, i) { up(c, 8, P(2, .12 + i * .1, .45)); });
      up(aLbl, 8, P(4, .05, .55));
      as.forEach(function (c, i) { up(c, 8, P(4, .15 + i * .12, .45)); });
      up(band, 8, P(5, .05, .6));
    };
  };

  /* ── ۱۳. نواحی قطبی ── */
  A.polar = function (sv) {
    bg(sv, '#eaf4fb'); stage(sv);
    var head = card(sv, 380, 58, 470, 40, '#e6f2fb', '#bcd9e9');
    text(head, 0, 0, 'نزدیک قطب شمال: سرزمین یخ و برف', 14, '#12556e', 900);
    var ground = Sg(sv, 'path', { d: 'M48,406 q180,-46 340,-8 q160,38 324,-6 L712,470 L48,470 Z', fill: '#f7fcff', stroke: '#d3e6f2', 'stroke-width': 2 });
    var cl = cloud(sv, 148, 130, 1.1), cl2 = cloud(sv, 620, 116, .9);
    var sn = sun(sv, 660, 92, 15);
    var ig = igloo(sv, 452, 372, 1.4);
    var tent1 = tent(sv, 604, 386, 1.05);
    var tr = [pine(sv, 214, 356, 1.15, '#3f7f6a'), pine(sv, 274, 376, .95, '#3f7f6a'), pine(sv, 160, 380, .85, '#3f7f6a')];
    var bears = [0, 1].map(function (i) {
      var gg = G(sv);
      S(gg, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: 11, fill: '#ffffff', stroke: '#c9d6dd', 'stroke-width': 1.4 });
      S(gg, 'circle', { cx: 14, cy: -7, r: 7, fill: '#ffffff', stroke: '#c9d6dd', 'stroke-width': 1.4 });
      at(gg, 118 + i * 52, 404 - i * 10, 1.25);
      return gg;
    });
    var sledge = sled(sv, 560, 330, 1.5);
    var dogs = [dog(sv, 636, 334, 1.15), dog(sv, 686, 350, 1.05)];
    var l1 = pill(sv, 200, 168, 'ایگلو: خانه از یخ و برف', '#e6f2fb', '#12556e', 12, '#bcd9e9');
    var l2 = pill(sv, 606, 244, 'چادر پوستی در تابستان', '#ffffff', '#7a6a4a', 11.5, '#e0d8c4');
    var l3 = pill(sv, 214, 214, 'لباس از پوست خز، شکار', '#ffffff', '#7a6a4a', 11.5, '#e0d8c4');
    var l4 = pill(sv, 470, 268, 'سورتمه با سگ‌های قطبی', '#e6f2fb', '#12556e', 11.5, '#bcd9e9');
    var l5 = pill(sv, 380, 446, 'درختان سوزنی‌برگ · گوزن و خرس و روباه قطبی', '#ffffff', '#37502f', 11.5, '#cfe3c0');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 58, P(0, .05, .8));
      op(ground, P(0, .15, .6)); op(cl, P(0, .2, .5)); op(cl2, P(0, .3, .5)); op(sn, P(0, .35, .5));
      op(ig, P(1, .05, .7)); up(l1, 8, P(1, .25, .5));
      op(tent1, P(1, .45, .6)); up(l2, 8, P(1, .6, .5));
      up(l3, 8, P(2, .1, .5));
      op(sledge, P(4, .05, .6)); dogs.forEach(function (d, i) { op(d, P(4, .2 + i * .12, .55)); });
      up(l4, 8, P(4, .45, .5));
      tr.forEach(function (x, i) { op(x, P(5, .05 + i * .12, .55)); });
      bears.forEach(function (b, i) { op(b, P(5, .2 + i * .1, .55)); });
      up(l5, 8, P(5, .45, .55));
    };
  };

  /* ── ۱۴. نواحی بیابانی ── */
  A.desert = function (sv) {
    bg(sv, '#fdf6e7'); stage(sv);
    var head = card(sv, 380, 58, 470, 40, '#fff7e6', '#e8d3ae');
    text(head, 0, 0, 'بیابان: گرم و خشک', 15, '#8a5a12', 900);
    var sky = K.rr(host(sv), 48, 88, 664, 210, 18, K.grad(sv, [['#fdf1d6', 0], ['#f8e7c4', 1]], { vertical: 1 }));
    var cl1 = cloud(sv, 190, 150, 1.05), cl2 = cloud(sv, 350, 126, .8);
    var sn = sun(sv, 626, 140, 26);
    var d1 = Sg(sv, 'path', { d: 'M48,352 q132,-84 264,-16 q132,68 400,-38 L712,470 L48,470 Z', fill: '#f0d9ad' });
    var d2 = Sg(sv, 'path', { d: 'M48,392 q168,-70 310,-6 q142,64 354,-30 L712,470 L48,470 Z', fill: '#e6c894' });
    var tn = tent(sv, 226, 348, 1.25);
    var cam = camel(sv, 400, 352, 1.2, '#b98c52');
    var cam2 = camel(sv, 484, 366, .9, '#c99a5b');
    var pl = palm(sv, 596, 352, 1.25);
    var shrubs = [0, 1, 2].map(function (i) {
      var gg = G(sv);
      S(gg, 'path', { d: 'M-10,6 q5,-14 10,0 q5,-14 10,0', fill: 'none', stroke: '#a8b57a', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
      at(gg, 120 + i * 34, 404 + i * 6, .85);
      return gg;
    });
    var l1 = pill(sv, 380, 168, 'تعداد کمی از مردم، قبیله‌ای', '#ffffff', '#8a5a12', 11.5, '#e8d3ae');
    var l2 = pill(sv, 190, 250, 'کوچ با دام‌ها به دنبال چراگاه', '#fff7e6', '#8a5a12', 11, '#e8d3ae');
    var l3 = pill(sv, 540, 258, 'دام‌پروری: غذا، پوشاک، چادر', '#fff7e6', '#8a5a12', 11, '#e8d3ae');
    var l4 = pill(sv, 380, 436, 'پوشش گیاهی فقیر · شتر، موش صحرایی، خزندگان', '#ffffff', '#7a6a4a', 11, '#e8e0cc');
    var l5 = pill(sv, 380, 462, 'زندگی هماهنگ با شرایط سخت بیابان', '#f2f8ec', '#2f5223', 11.5, '#cfe3c0');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 58, P(0, .05, .8));
      op(sky, P(0, .1, .5)); op(cl1, P(0, .16, .5)); op(cl2, P(0, .22, .5)); op(sn, P(0, .28, .5));
      op(d1, P(0, .35, .6)); op(d2, P(0, .45, .6));
      op(tn, P(1, .05, .7)); up(l1, 8, P(0, .6, .5)); up(l2, 8, P(1, .3, .5));
      op(cam, P(2, .05, .65)); op(cam2, P(2, .25, .6)); up(l3, 8, P(2, .45, .5));
      shrubs.forEach(function (s, i) { op(s, P(4, .05 + i * .12, .5)); });
      op(pl, P(4, .25, .6)); up(l4, 8, P(4, .45, .5));
      up(l5, 8, P(5, .05, .55));
    };
  };

  /* ── ۱۵. جنگل‌های استوایی ── */
  A.forest = function (sv) {
    bg(sv, '#f2fbf3'); stage(sv);
    var head = card(sv, 380, 58, 470, 40, '#f2f8ec', '#cfe3c0');
    text(head, 0, 0, 'جنگل استوایی: گرم و پرباران', 14.5, '#2f5223', 900);
    var eq = Sg(sv, 'line', { x1: 56, y1: 232, x2: 704, y2: 232, stroke: '#f0b849', 'stroke-width': 2.4, 'stroke-dasharray': '9 7' });
    var eqLbl = pill(sv, 620, 210, 'خطّ استوا', '#fff7e6', '#8a5a12', 11.5, '#e8d3ae');
    var ground = Sg(sv, 'path', { d: 'M48,420 q170,-24 340,-6 q170,18 324,-8 L712,470 L48,470 Z', fill: '#cfe3b0' });
    var bigs = [[130, 380, 1.15], [232, 396, 1.0], [596, 384, 1.1]].map(function (b) {
      var gg = G(sv);
      S(gg, 'rect', { x: -6, y: 0, width: 12, height: 52, fill: '#8a6f4d' });
      S(gg, 'circle', { cx: 0, cy: -14, r: 34, fill: '#4f9a5c' });
      S(gg, 'circle', { cx: -26, cy: 4, r: 22, fill: '#3f8a51' });
      S(gg, 'circle', { cx: 26, cy: 2, r: 24, fill: '#57a765' });
      at(gg, b[0], b[1] - 26, b[2]);
      return gg;
    });
    var pal = [palm(sv, 336, 400, 1.15), palm(sv, 500, 408, 1)];
    var rain = [];
    for (var i = 0; i < 14; i++) rain.push(Sg(sv, 'line', { x1: 76 + i * 46, y1: 96, x2: 68 + i * 46, y2: 150, stroke: '#8fc3e0', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .85 }));
    var mon = G(sv);
    S(mon, 'path', { d: 'M6,0 q18,4 14,-12', fill: 'none', stroke: '#8a6f4d', 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(mon, 'ellipse', { cx: 0, cy: -2, rx: 9, ry: 11, fill: '#b98c52' });
    S(mon, 'circle', { cx: 0, cy: -17, r: 8, fill: '#c99a5b' });
    S(mon, 'circle', { cx: -7, cy: -18, r: 3.2, fill: '#c99a5b' });
    S(mon, 'circle', { cx: 7, cy: -18, r: 3.2, fill: '#c99a5b' });
    S(mon, 'circle', { cx: -2.5, cy: -18, r: 1.2, fill: '#4a3b2a' });
    S(mon, 'circle', { cx: 2.5, cy: -18, r: 1.2, fill: '#4a3b2a' });
    S(mon, 'line', { x1: -7, y1: 4, x2: -10, y2: 14, stroke: '#a87c46', 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(mon, 'line', { x1: 7, y1: 4, x2: 10, y2: 14, stroke: '#a87c46', 'stroke-width': 3, 'stroke-linecap': 'round' });
    at(mon, 400, 326);
    var l1 = pill(sv, 380, 176, 'باران هر روز · هوا گرم در تمام سال', '#eaf6fd', '#12556e', 12, '#bcd9e9');
    var l2 = pill(sv, 560, 300, 'جنگل انبوه و درختان بلند', '#f2f8ec', '#2f5223', 11.5, '#cfe3c0');
    var l3 = pill(sv, 190, 300, 'بومیان مالزی و اندونزی: قبیله‌ای', '#ffffff', '#7a6a4a', 11, '#e0d8c4');
    var l4 = pill(sv, 380, 430, 'شکار و جمع‌آوری میوه و سبزیجات', '#f2f8ec', '#2f5223', 11.5, '#cfe3c0');
    var l5 = pill(sv, 380, 458, 'مزرعه‌های موز و نارگیل و آناناس', '#fff7e6', '#8a5a12', 11.5, '#e8d3ae');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 58, P(0, .05, .8));
      op(eq, P(0, .2, .5)); up(eqLbl, 8, P(0, .35, .5)); up(l1, 8, P(0, .5, .5));
      op(ground, P(0, .55, .5));
      bigs.forEach(function (b, i) { op(b, P(1, .05 + i * .13, .6)); });
      pal.forEach(function (b, i) { op(b, P(1, .3 + i * .1, .6)); });
      rain.forEach(function (r, i) { op(r, P(1, .5 + (i % 7) * .05, .5)); });
      up(l2, 8, P(1, .6, .5));
      up(l3, 8, P(2, .05, .5));
      op(mon, P(4, .05, .6)); up(l4, 8, P(4, .25, .5));
      up(l5, 8, P(5, .05, .55));
    };
  };

  /* ── ۱۶. نقشهٔ سه ناحیه ── */
  A.regionsmap = function (sv) {
    bg(sv, '#f4f9fb'); stage(sv);
    var head = card(sv, 380, 58, 480, 40, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'سه ناحیه روی نقشهٔ آسیا', 15, '#1c6070', 900);
    var asia = Sg(sv, 'path', { d: 'M170,250 L216,200 L286,180 L350,156 L424,146 L498,154 L568,178 L620,212 L640,258 L610,296 L564,318 L518,350 L472,364 L434,336 L402,308 L362,304 L328,326 L286,336 L242,314 L206,286 Z', fill: '#e5efdc', stroke: '#a8c493', 'stroke-width': 2 });
    var top = pill(sv, 470, 118, 'نواحی قطبی · سیبری', '#e6f2fb', '#12556e', 11.5, '#bcd9e9');
    var bl = pill(sv, 196, 392, 'بیابان · عربستان', '#fff7e6', '#8a5a12', 11.5, '#e8d3ae');
    var br = pill(sv, 600, 392, 'جنگل استوایی · مالزی', '#f2f8ec', '#2f5223', 11.5, '#cfe3c0');
    var a1 = arrow(sv, 470, 148, 470, 232, '#4b8fb0', 2.6, '7 5');
    var a2 = arrow(sv, 220, 366, 268, 318, '#c08a3e', 2.6, '7 5');
    var a3 = arrow(sv, 570, 366, 546, 312, '#3f8f6b', 2.6, '7 5');
    var markCold = G(sv); [0, 1, 2, 3].forEach(function (k) {
      var a = k * Math.PI / 4;
      S(markCold, 'line', { x1: 470 - Math.cos(a) * 11, y1: 252 - Math.sin(a) * 11, x2: 470 + Math.cos(a) * 11, y2: 252 + Math.sin(a) * 11, stroke: '#5c9fc0', 'stroke-width': 2, 'stroke-linecap': 'round' });
    });
    var markHot = G(sv);
    S(markHot, 'circle', { cx: 300, cy: 300, r: 8, fill: '#f0b849' });
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (k) {
      var a = k * Math.PI / 4;
      S(markHot, 'line', { x1: 300 + Math.cos(a) * 12, y1: 300 + Math.sin(a) * 12, x2: 300 + Math.cos(a) * 17, y2: 300 + Math.sin(a) * 17, stroke: '#f0b849', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    });
    var markWet = G(sv);
    S(markWet, 'path', { d: 'M512,296 q-8,-12 0,-18 q8,6 0,18 Z', fill: '#5fa86b' });
    S(markWet, 'path', { d: 'M520,296 q-6,-10 0,-15 q6,5 0,15 Z', fill: '#7cbb85' });
    var marks = [markCold, markHot, markWet];
    var note = pill(sv, 380, 436, 'هر ناحیه: آب و هوا، گیاهان و شیوهٔ زندگی خود', '#ffffff', '#4b5563', 12, '#e2ddd2');
    var wk = pill(sv, 380, 462, 'فعّالیت ص ۸۷ + کاربرگهٔ ۱۲', '#fff7e6', '#8a5a12', 12, '#e8d3ae');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 58, P(0, .05, .8));
      op(asia, P(0, .15, .6));
      up(top, 8, P(1, .05, .5)); op(a1, P(1, .2, .5));
      up(bl, 8, P(2, .05, .5)); op(a2, P(2, .2, .5));
      up(br, 8, P(4, .05, .5)); op(a3, P(4, .2, .5));
      [1, 2, 4].forEach(function (k, i) { op(marks[i], P(k, .45, .5)); });
      up(note, 8, P(4, .4, .55));
      up(wk, 8, P(5, .05, .55));
    };
  };

  /* ── ۱۷. کاربرگهٔ ۱۲: مقایسهٔ سه ناحیه ── */
  A.act87 = function (sv) {
    bg(sv); stage(sv);
    var head = card(sv, 380, 58, 500, 40, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'کاربرگهٔ ۱۲ · مقایسهٔ سه ناحیه', 15, '#1c6070', 900);
    var cols = [['قطبی', 512, '#e6f2fb'], ['بیابانی', 356, '#fff7e6'], ['استوایی', 200, '#f2f8ec']];
    var hs = cols.map(function (c) {
      return pill(sv, c[1], 106, c[0], c[2], '#33413c', 12.5, '#d9d3c4');
    });
    var rows = [
      ['آب و هوا', ['سرد و یخی', 'گرم و خشک', 'گرم و پرباران'], 152],
      ['پوشش گیاهی', ['سوزنی‌برگ', 'فقیر', 'پهن‌برگ انبوه'], 202],
      ['خانه و پوشاک', ['ایگلو و پوست', 'چادر', 'خانه‌های سبک'], 252],
      ['معیشت', ['شکار', 'دام و کوچ', 'شکار و کشت'], 302]
    ];
    var cells = [];
    rows.forEach(function (r, ri) {
      var lab = card(sv, 656, r[2], 108, 40, '#f4f1e8', '#e0d8c4', 1.2, 12);
      text(lab, 0, 0, r[0], 11.5, '#7a6a4a', 900);
      cells.push({ el: lab, at: ri === 0 || ri === 1 ? 1 : 3, i: ri });
      r[1].forEach(function (v, ci) {
        var c = card(sv, cols[ci][1], r[2], 140, 40, cols[ci][2], '#e2ddd2', 1.2, 12);
        text(c, 0, 0, v, 11.5, '#33413c', 800);
        cells.push({ el: c, at: ri === 0 || ri === 1 ? 1 : 3, i: ri });
      });
    });
    var sum = pill(sv, 380, 372, 'تفاوت اصلی: آب و هوا و پوشش گیاهی', '#fff7e6', '#8a5a12', 12.5, '#e8d3ae');
    var s1 = pill(sv, 566, 410, 'قطب: شکار و پوست و سورتمه', '#e6f2fb', '#12556e', 11, '#bcd9e9');
    var s2 = pill(sv, 380, 410, 'بیابان: دام و کوچ', '#fff7e6', '#8a5a12', 11, '#e8d3ae');
    var s3 = pill(sv, 176, 410, 'استوا: شکار و کشت', '#f2f8ec', '#2f5223', 11, '#cfe3c0');
    var fin = card(sv, 380, 452, 520, 38, '#ffffff', '#e2ddd2', 1.4);
    text(fin, 0, 0, 'مردم هر ناحیه ابزار و خانه را با محیط هماهنگ می‌کنند', 11.5, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 58, P(0, .05, .8));
      hs.forEach(function (h, i) { up(h, 8, P(1, .05 + i * .1, .5)); });
      cells.forEach(function (c) {
        var from = c.at === 1 ? .2 : .05;
        up(c.el, 8, P(c.at, from + (c.i % 2) * .12 + (c.i > 1 ? .12 : 0), .5));
      });
      up(sum, 8, P(3, .05, .55));
      [s1, s2, s3].forEach(function (s, i) { up(s, 8, P(4, .05 + i * .12, .5)); });
      up(fin, 8, P(1, .75, .5));
    };
  };

  return A;
});
