/*
 * Film: حرکت‌های زمین — پایهٔ پنجم مطالعات اجتماعی (درس ۱۳)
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
  function bg(sv, tint, dark) {
    var t2 = tint || '#f7f6f2';
    if (dark) {
      K.rr(sv, 0, 0, 760, 528, 0, K.grad(sv, [['#0b1730', 0], ['#132445', 1]], { vertical: 1 }));
      K.rr(sv, 18, 18, 724, 492, 24, K.grad(sv, [['#122544', 0], ['#0d1b36', 1]], { vertical: 1 }), '#26406b', 2);
      for (var i = 0; i < 60; i++) Sg(sv, 'circle', { cx: 30 + (i * 97) % 700, cy: 34 + (i * 61) % 460, r: i % 5 ? 1 : 1.8, fill: '#dce9ff', opacity: i % 3 ? .5 : .9 });
      return;
    }
    K.rr(sv, 0, 0, 760, 528, 0, K.grad(sv, [[t2, 0], ['#ffffff', 1]], { vertical: 1 }));
    K.rr(sv, 18, 18, 724, 492, 24, K.grad(sv, [['#ffffff', 0], ['#fdfbf5', 1]], { vertical: 1 }), '#e6e2d8', 2);
    for (var sx = 44; sx < 730; sx += 46) for (var sy = 44; sy < 480; sy += 46) Sg(sv, 'circle', { cx: sx, cy: sy, r: 1.1, fill: '#e6e0d2', opacity: .5 });
    [[61, 70, 7, '#f3c98b'], [698, 75, 5, '#a8d5bd'], [680, 452, 7, '#c7d8f0'], [79, 448, 4, '#e7c6cf']].forEach(function (p) {
      Sg(sv, 'circle', { cx: p[0], cy: p[1], r: p[2], fill: p[3], opacity: .55 });
    });
  }
  function stage(sv) {
    var V = G(sv);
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
    var w = Math.max(54, (String(v).length * (size || 15) * 0.52) + 24);
    var gg = G(sv);
    K.rr(gg, -w / 2, -15, w, 30, 15, fill || '#fff', stroke || '#e2ddd2', 1.6);
    text(gg, 0, 6, v, size || 15, ink || C.ink, 900, { a: 'middle' });
    at(gg, x, y); return gg;
  }
  function arrow(sv, x1, y1, x2, y2, col, w, dash) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || '#b9ae9c', 'stroke-width': w || 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null });
    var a = Math.atan2(y2 - y1, x2 - x1), L = 9;
    S(gg, 'path', { d: 'M' + x2 + ',' + y2 + 'L' + (x2 - L * Math.cos(a - .45)) + ',' + (y2 - L * Math.sin(a - .45)) + 'L' + (x2 - L * Math.cos(a + .45)) + ',' + (y2 - L * Math.sin(a + .45)) + 'Z', fill: col || '#b9ae9c' });
    return gg;
  }
  /* کرهٔ زمین: نیمهٔ روشن و نیمهٔ تاریک */
  function globe(sv, x, y, r, opt) {
    sv = host(sv);
    var gg = G(sv); opt = opt || {};
    if (opt.rot) gg.setAttribute('transform', 'rotate(' + opt.rot + ')');
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: '#1f4f7a', stroke: '#123655', 'stroke-width': 2.4 });
    S(gg, 'path', { d: 'M0,' + (-r) + ' A' + r + ',' + r + ' 0 0,1 0,' + r + ' Z', fill: opt.lit || '#8fd0e6', opacity: opt.opacity == null ? .95 : opt.opacity });
    S(gg, 'path', { d: 'M-' + r * .55 + ',' + (-r * .5) + ' q' + r * .35 + ',' + (-r * .18) + ' ' + r * .5 + ',' + r * .1 + ' q-' + r * .1 + ',' + r * .3 + ' -' + r * .45 + ',' + r * .12 + ' Z', fill: '#7ec4a3', opacity: .65 });
    S(gg, 'path', { d: 'M' + r * .18 + ',' + (r * .18) + ' q' + r * .38 + ',' + r * .1 + ' ' + r * .3 + ',' + r * .45 + ' q-' + r * .3 + ',' + r * .1 + ' -' + r * .34 + ',-' + r * .2 + ' Z', fill: '#7ec4a3', opacity: .55 });
    S(gg, 'line', { x1: 0, y1: -r, x2: 0, y2: r, stroke: '#0d2b45', 'stroke-width': 1.6, opacity: .5, 'stroke-dasharray': '4 4' });
    at(gg, x, y, opt.scale || 1); return gg;
  }
  function sun(sv, x, y, r) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r * 1.7, fill: K.grad(sv, [['#ffd43b', 0, .55], ['#ffd43b', .55, .25], ['#ffd43b', 1, 0]], { radial: 1, r: '50%' }) });
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: K.grad(sv, [['#ffe066', 0], ['#f59f00', 1]]) });
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      S(gg, 'line', { x1: Math.cos(a) * r * 1.15, y1: Math.sin(a) * r * 1.15, x2: Math.cos(a) * r * 1.5, y2: Math.sin(a) * r * 1.5, stroke: '#f59f00', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: .8 });
    }
    at(gg, x, y); return gg;
  }
  function orbitRing(sv, cx, cy, rx, ry, col) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: 'none', stroke: col || '#9fb4c8', 'stroke-width': 2, 'stroke-dasharray': '7 7' });
    return gg;
  }
  function gridSphere(sv, x, y, r, kind) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: '#eaf4fb', stroke: '#8fb3c9', 'stroke-width': 2 });
    var i, y2;
    for (i = -3; i <= 3; i++) {
      y2 = i * r / 4;
      var w = Math.sqrt(Math.max(0, r * r - y2 * y2));
      S(gg, 'line', { x1: -w, y1: y2, x2: w, y2: y2, stroke: kind === 'parallel' ? '#3b82c4' : '#cfd9e3', 'stroke-width': i === 0 ? 3 : 1.4, opacity: i === 0 ? .95 : .55 });
    }
    for (i = 0; i < 6; i++) {
      var rx = Math.cos(i * Math.PI / 6) * r;
      S(gg, 'ellipse', { cx: 0, cy: 0, rx: Math.abs(rx), ry: r, fill: 'none', stroke: kind === 'meridian' ? '#3b82c4' : '#cfd9e3', 'stroke-width': 1.4, opacity: kind === 'meridian' ? .7 : .5 });
    }
    at(gg, x, y); return gg;
  }
  function flagMark(sv, x, y, col) {
    sv = host(sv);
    var gg = G(sv);
    S(gg, 'line', { x1: 0, y1: -22, x2: 0, y2: 14, stroke: '#8a6f4d', 'stroke-width': 3 });
    S(gg, 'path', { d: 'M0,-22 l22,7 l-22,7 Z', fill: col || '#c2255c' });
    at(gg, x, y); return gg;
  }
  function houseIcon(sv, x, y, s, col) {
    sv = host(sv);
    var gg = G(sv); s = s || 1;
    S(gg, 'path', { d: 'M-26,14 L-26,-10 L0,-30 L26,-10 L26,14 Z', fill: '#fffdf8', stroke: col || '#b9a482', 'stroke-width': 2.2 });
    S(gg, 'rect', { x: -7, y: -6, width: 14, height: 20, rx: 2, fill: col || '#b9a482' });
    at(gg, x, y, s); return gg;
  }

  /* ── ۱. زمین در منظومهٔ شمسی ── */
  A.solar = function (sv) {
    bg(sv, '#0d1b36', true); stage(sv);
    var s = sun(sv, 150, 264, 54);
    orbitRing(sv, 430, 264, 250, 132, '#31507a');
    var plan = [[250, 214, 9, '#c7b299'], [316, 300, 12, '#e1a86a'], [392, 196, 14, '#6fa8dc'], [470, 330, 11, '#c9895a'], [548, 214, 17, '#d9b382'], [624, 306, 13, '#9fc4d8']];
    var planets = plan.map(function (p) { return Sg(sv, 'circle', { cx: p[0], cy: p[1], r: p[2], fill: p[3], stroke: '#ffffff', 'stroke-width': 1, opacity: .95 }); });
    var earth = globe(sv, 392, 196, 17, { scale: 1, rot: 180 });
    var lbl = card(sv, 380, 452, 520, 46, '#0f2344', '#2b4468', 1.6);
    text(lbl, 0, 0, 'زمین: یک سیّاره از منظومهٔ شمسی', 15, '#dbe7ff', 900);
    var two = [chip(sv, 240, 400, 'حرکت چرخشی', '#12304f', '#bfe0ff', 14), chip(sv, 430, 400, 'حرکت انتقالی', '#12304f', '#ffd9a8', 14)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(s, 150, 264, P(0, .05, .9));
      op(planets[0], P(0, .35, .4)); op(planets[1], P(0, .45, .4)); op(planets[2], P(0, .55, .4)); op(planets[3], P(1, .1, .4)); op(planets[4], P(1, .2, .4)); op(planets[5], P(1, .3, .4));
      op(earth, P(1, .05, .6));
      up(lbl, 10, P(2, .05, .7));
      two.forEach(function (c, i) { up(c, 10, P(3, .1 + i * .3, .6)); });
    };
  };

  /* ── ۲. شب و روز ── */
  A.spinhalf = function (sv) {
    bg(sv, '#0e1c38', true); stage(sv);
    var head = card(sv, 380, 92, 460, 44, '#132c50', '#2b4468', 1.6);
    text(head, 0, 0, 'چرخش زمین به دور خود → شب و روز', 16, '#dbe7ff', 900);
    var gl = globe(sv, 300, 268, 96, { scale: 1 });
    var s = sun(sv, 616, 268, 42);
    var day = pill(sv, 300, 128, 'روز', '#1b3f6b', '#ffe9a8', 15, '#3d6191');
    var night = pill(sv, 300, 410, 'شب', '#132c50', '#bfd4f2', 15, '#2b4468');
    var note = card(sv, 380, 452, 540, 46, '#132c50', '#2b4468', 1.6);
    text(note, 0, 0, 'نیمهٔ رو به خورشید: روز · نیمهٔ پشت: شب', 14, '#dbe7ff', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 92, P(0, .05, .8));
      pop(gl, 300, 268, P(0, .35, .8));
      pop(s, 616, 268, P(1, .05, .7));
      up(day, 10, P(1, .3, .6)); up(night, 10, P(2, .05, .6));
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۳. طلوع، ظهر و غروب ── */
  A.halfcycle = function (sv) {
    bg(sv, '#f7f8fb'); stage(sv);
    var head = card(sv, 380, 70, 500, 40, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'طلوع از مشرق · ظهر بالای سر · غروب در مغرب', 14, '#2f4f8a', 900);
    var arc = Sg(sv, 'path', { d: 'M120,352 q260,-260 520,0', fill: 'none', stroke: '#c9d6e6', 'stroke-width': 3, 'stroke-dasharray': '8 8' });
    var gl = globe(sv, 380, 368, 66, { scale: 1 });
    var suns = [sun(sv, 150, 340, 22), sun(sv, 380, 158, 26), sun(sv, 610, 340, 22)];
    var lbls = [pill(sv, 150, 392, 'مشرق · طلوع', '#fff6e5', '#8a5a12', 13, '#e6cf9f'), pill(sv, 470, 158, 'ظهر', '#eef2f8', '#2f4f8a', 13, '#c9d6e6'), pill(sv, 610, 392, 'مغرب · غروب', '#fdf3e2', '#8a5a12', 13, '#e8d3ae')];
    var note = card(sv, 380, 462, 560, 46, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'ما چرخش زمین را حس نمی‌کنیم؛ خورشید را در حال حرکت می‌بینیم', 12.5, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 94, P(0, .05, .8));
      op(arc, P(0, .4, .6));
      op(gl, P(0, .3, .6));
      op(suns[0], P(1, .05, .6)); op(lbls[0], P(1, .1, .6));
      op(suns[1], P(2, .05, .6)); op(lbls[1], P(2, .1, .6));
      op(suns[2], P(2, .5, .6)); op(lbls[2], P(2, .55, .6));
      up(note, 10, P(3, .05, .7));
    };
  };

  /* ── ۴. تعریف حرکت چرخشی ── */
  A.spindef = function (sv) {
    bg(sv, '#f8f8fb'); stage(sv);
    var head = card(sv, 380, 96, 460, 46, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'حرکت چرخشی زمین', 17, '#1c6070', 900);
    var gl = globe(sv, 240, 260, 82, { scale: 1 });
    var ring = Sg(sv, 'path', { d: 'M152,352 q88,34 176,0', fill: 'none', stroke: '#9fc3cf', 'stroke-width': 2.4, 'stroke-dasharray': '7 6' });
    var card2 = card(sv, 566, 196, 280, 96, '#ffffff', '#e6e2d8', 1.5);
    text(card2, 0, -20, 'حرکت چرخشی', 15, '#1c6070', 900);
    text(card2, 0, 8, 'یک دور در ۲۴ ساعت', 14, '#4b5563', 800);
    text(card2, 0, 32, 'نتیجه: شب و روز', 14, '#a8446a', 900);
    var hours = [0, 6, 12, 18].map(function (h, i) {
      var a = (h / 24) * Math.PI * 2 - Math.PI / 2;
      return pill(sv, 240 + Math.cos(a) * 150, 260 + Math.sin(a) * 112, String(h) === '0' ? '۰' : (h === 6 ? '۶' : h === 12 ? '۱۲' : '۱۸'), '#ffffff', '#2c6c86', 12, '#bfdde6');
    });
    var note = card(sv, 380, 430, 560, 46, '#fff6e5', '#e6cf9f');
    text(note, 0, 0, 'شبانه‌روزِ ما، همان یک دور چرخش زمین است', 15, '#8a5a12', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 96, P(0, .05, .8));
      pop(gl, 240, 250, P(0, .35, .7));
      op(ring, P(1, .05, .6));
      up(card2, 12, P(1, .2, .7));
      hours.forEach(function (h, i) { op(h, P(2, .05 + i * .15, .5)); });
      up(note, 10, P(3, .05, .7));
    };
  };

  /* ── ۵. فعالیت‌های ۱ تا ۳ ── */
  A.hours = function (sv) {
    bg(sv, '#f9f7f2'); stage(sv);
    var head = card(sv, 380, 90, 420, 42, '#fdf7ea', '#e6d6b4');
    text(head, 0, 0, 'فعالیت‌های ۱ تا ۳ · صفحهٔ ۷۷', 15, '#8a6a34', 900);
    var rows = [
      ['۱', 'گردش زمین به دور خود چند ساعت است؟', '۲۴ ساعت'],
      ['۲', 'جابه‌جایی خورشید از حرکت کیست؟', 'حرکت زمین'],
      ['۳', 'ساختن ساعت آفتابی (به کار ببندیم)', 'ص ۸۵ کتاب']
    ];
    var cards = rows.map(function (r, i) {
      var y = 152 + i * 78;
      var c = card(sv, 380, y, 600, 66, '#ffffff', '#ece7db', 1.4);
      text(c, 268, -12, 'فعالیت ' + r[0], 12, '#a8874f', 900);
      text(c, 40, -12, r[1], 14, '#374151', 800);
      text(c, 40, 14, 'پاسخ: ' + r[2], 15, '#17614f', 900);
      return c;
    });
    var note = card(sv, 380, 408, 560, 50, '#eef7f9', '#bfdde6');
    text(note, 0, 0, 'ساعت آفتابی با سایهٔ خورشید، گذر زمان را نشان می‌دهد', 14, '#1c6070', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 90, P(0, .05, .8));
      cards.forEach(function (c, i) { up(c, 14, P(1, .05 + i * .18, .6)); });
      up(note, 10, P(5, .05, .7));
      op(cards[2], P(5, .05, .3));
    };
  };

  /* ── ۶. حرکت انتقالی ── */
  A.orbit = function (sv) {
    bg(sv, '#0f1f3c', true); stage(sv);
    var head = card(sv, 380, 92, 480, 44, '#132c50', '#2b4468', 1.6);
    text(head, 0, 0, 'حرکت انتقالی · گردش به دور خورشید', 15, '#dbe7ff', 900);
    orbitRing(sv, 380, 276, 250, 120, '#3a5c88');
    var s = sun(sv, 380, 276, 44);
    var e1 = globe(sv, 380, 156, 22, { scale: 1, rot: 90 }), e2 = globe(sv, 630, 276, 22, { scale: 1, rot: 180 }), e3 = globe(sv, 380, 396, 22, { scale: 1, rot: -90 }), e4 = globe(sv, 130, 276, 22, { scale: 1, rot: 0 });
    var arcs = [e1, e2, e3, e4].map(function () { return null; });
    var label = card(sv, 380, 452, 520, 46, '#0f2344', '#2b4468', 1.5);
    text(label, 0, 0, 'یک دور کامل: ۳۶۵ روز = یک سال', 15, '#ffe9a8', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 92, P(0, .05, .8));
      op(e1, P(0, .3, .6));
      pop(s, 380, 276, P(1, .05, .7));
      op(e2, P(2, .1, .5)); op(e3, P(2, .35, .5)); op(e4, P(2, .6, .5));
      up(label, 10, P(3, .05, .7));
    };
  };

  /* ── ۷. فصل‌ها ── */
  A.seasons = function (sv) {
    bg(sv, '#f7f9fb'); stage(sv);
    var head = card(sv, 380, 90, 460, 42, '#eefaf1', '#c3e3cf');
    text(head, 0, 0, 'بر اثر حرکت انتقالی، فصل‌ها پدید می‌آیند', 15, '#1c6045', 900);
    orbitRing(sv, 380, 276, 250, 122, '#b9cfe0');
    var s = sun(sv, 380, 276, 40);
    var seasons = [
      ['بهار', 380, 154, '#dff3e4', '#2f7d4f', e => e],
      ['تابستان', 130, 276, '#fff1cc', '#8a5a12', e => e],
      ['پاییز', 380, 398, '#fbe6cf', '#a15c1d', e => e],
      ['زمستان', 630, 276, '#e4f0f8', '#2f6f95', e => e]
    ];
    var items = seasons.map(function (q) {
      var gg = G(sv);
      K.rr(gg, -46, -22, 92, 44, 12, q[3], q[4], 1.8);
      text(gg, 0, 6, q[0], 15, q[4], 900, { a: 'middle' });
      at(gg, q[1], q[2]);
      return gg;
    });
    var note = card(sv, 380, 458, 520, 44, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'بهار · تابستان · پاییز · زمستان، هر سال به همین ترتیب', 12.5, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 90, P(0, .05, .8));
      op(s, P(0, .35, .6));
      items.forEach(function (it, i) { var q = seasons[i]; pop(it, q[1], q[2], P(1, .1 + i * .2, .6)); });
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۸. نتیجهٔ دو حرکت ── */
  A.orbitdef = function (sv) {
    bg(sv, '#f8f7f3'); stage(sv);
    var head = card(sv, 380, 92, 440, 44, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'دو حرکت زمین، دو نتیجه', 16, '#2f4f8a', 900);
    var left = card(sv, 240, 220, 270, 130, '#eef7f9', '#bfdde6');
    text(left, 0, -34, 'حرکت چرخشی', 15, '#1c6070', 900);
    text(left, 0, -6, 'به دور خود', 13, '#4b5563', 800);
    text(left, 0, 30, 'شب و روز', 18, '#1c6070', 900);
    var right = card(sv, 520, 220, 270, 130, '#fff6e5', '#e6cf9f');
    text(right, 0, -34, 'حرکت انتقالی', 15, '#8a5a12', 900);
    text(right, 0, -6, 'به دور خورشید', 13, '#4b5563', 800);
    text(right, 0, 30, 'فصل‌ها', 18, '#8a5a12', 900);
    var note = card(sv, 380, 392, 560, 52, '#ffffff', '#e6e2d8', 1.5);
    text(note, 0, 0, 'هر دو حرکت با هم، زندگی ما را روی زمین نظم می‌دهند', 14, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 92, P(0, .05, .8));
      up(left, 14, P(1, .05, .7));
      up(right, 14, P(2, .05, .7));
      up(note, 10, P(4, .05, .7));
      pop(left, 240, 220, P(3, .05, .3)); pop(right, 520, 220, P(3, .05, .3));
    };
  };

  /* ── ۹. فعالیت‌های ۴ تا ۶ ── */
  A.activity456 = function (sv) {
    bg(sv, '#f9f7f2'); stage(sv);
    var head = card(sv, 380, 90, 420, 42, '#fdf7ea', '#e6d6b4');
    text(head, 0, 0, 'فعالیت‌های ۴ تا ۶ · صفحهٔ ۷۸', 15, '#8a6a34', 900);
    var rows = [
      ['۴', 'چند بار به دور خورشید چرخیده‌ای؟', 'به تعداد سال‌های عمرت'],
      ['۵', 'نتیجهٔ حرکت چرخشی زمین؟', 'شب و روز'],
      ['۶', 'نتیجهٔ حرکت انتقالی زمین؟', 'فصل‌ها']
    ];
    var cards = rows.map(function (r, i) {
      var c = card(sv, 380, 152 + i * 78, 600, 66, '#ffffff', '#ece7db', 1.4);
      text(c, 268, -12, 'فعالیت ' + r[0], 12, '#a8874f', 900);
      text(c, 40, -12, r[1], 14, '#374151', 800);
      text(c, 40, 14, 'پاسخ: ' + r[2], 15, '#17614f', 900);
      return c;
    });
    var note = card(sv, 380, 408, 560, 50, '#eefaf1', '#c3e3cf');
    text(note, 0, 0, 'هر سال یک دور؛ پس سال‌های عمرت را بشمار', 14, '#1c6045', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 90, P(0, .05, .8));
      cards.forEach(function (c, i) { up(c, 14, P(1, .05 + i * .18, .6)); });
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۱۰. خطوط فرضی ── */
  A.gridlines = function (sv) {
    bg(sv, '#f7f9fb'); stage(sv);
    var head = card(sv, 380, 92, 460, 44, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'خط‌های فرضی روی کرهٔ جغرافیایی', 16, '#2f4f8a', 900);
    var gl = gridSphere(sv, 300, 272, 108, 'both');
    var c1 = card(sv, 596, 190, 220, 78, '#ffffff', '#e6e2d8', 1.4);
    text(c1, 0, -14, 'خط‌ها فرضی‌اند', 14, '#2f4f8a', 900);
    text(c1, 0, 12, 'روی زمین دیده نمی‌شوند', 12, '#4b5563', 800);
    var c2 = card(sv, 596, 292, 220, 78, '#eef7f9', '#bfdde6');
    text(c2, 0, -14, 'کارشان؟', 13, '#1c6070', 900);
    text(c2, 0, 12, 'تعیین دقیق مکان‌ها', 13, '#1c6070', 900);
    var note = card(sv, 380, 440, 540, 46, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'جغرافی‌دان‌ها با این خط‌ها زمین را بهتر مطالعه می‌کنند', 13, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 92, P(0, .05, .8));
      pop(gl, 300, 272, P(0, .35, .8));
      up(c1, 12, P(2, .05, .7));
      up(c2, 12, P(2, .35, .7));
      up(note, 10, P(3, .05, .7));
    };
  };

  /* ── ۱۱. نیمکره و قطب‌ها ── */
  A.hemispheres = function (sv) {
    bg(sv, '#f8f8f4'); stage(sv);
    var head = card(sv, 380, 92, 440, 44, '#eefaf1', '#c3e3cf');
    text(head, 0, 0, 'نیمکره · قطب شمال و قطب جنوب', 16, '#1c6045', 900);
    var top = globe(sv, 286, 196, 58, { scale: 1 });
    var bot = globe(sv, 286, 352, 58, { scale: 1 });
    var cut = Sg(sv, 'line', { x1: 206, y1: 274, x2: 366, y2: 274, stroke: '#c9a86a', 'stroke-width': 2.4, 'stroke-dasharray': '7 6' });
    var t2 = pill(sv, 164, 176, 'قطب شمال', '#eef7f9', '#1c6070', 12, '#bfdde6');
    var b2 = pill(sv, 164, 372, 'قطب جنوب', '#fdeff3', '#a8446a', 12, '#ecc9d6');
    var cutLbl = text(sv, 470, 274, 'برش از وسط', 12, '#a8874f', 800, { a: 'middle' });
    var side = card(sv, 560, 214, 300, 120, '#ffffff', '#e6e2d8', 1.5);
    text(side, 0, -34, 'نیمکره یعنی چه؟', 14, '#4b5563', 900);
    text(side, 0, -4, 'نیمهٔ کرهٔ زمین', 15, C.ink, 900);
    text(side, 0, 26, 'دو نیمکره روی هم = کرهٔ کامل', 12, '#6b7280', 800);
    var note = card(sv, 380, 420, 560, 50, '#fff6e5', '#e6cf9f');
    text(note, 0, 0, 'مثل نصف کردن هندوانه: دو نیمکره', 14, '#8a5a12', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 92, P(0, .05, .8));
      pop(top, 286, 196, P(1, .05, .6)); up(t2, 10, P(1, .1, .6));
      pop(bot, 286, 352, P(2, .05, .6)); up(b2, 10, P(2, .1, .6));
      op(cut, P(2, .3, .5)); op(cutLbl, P(2, .4, .5));
      up(side, 12, P(2, .45, .7));
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۱۲. خطّ استوا ── */
  A.equator = function (sv) {
    bg(sv, '#f7fafb'); stage(sv);
    var head = card(sv, 380, 92, 420, 44, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'خطّ استوا، کمربند زمین', 16, '#1c6070', 900);
    var g1 = globe(sv, 380, 276, 104, { scale: 1 });
    var belt = Sg(sv, 'rect', { x: 284, y: 268, width: 192, height: 15, rx: 7, fill: '#c2255c', opacity: .92 });
    var lbl = pill(sv, 596, 276, 'خطّ استوا', '#fdeff3', '#a8446a', 14, '#ecc9d6');
    var n = pill(sv, 380, 168, 'نیمکرهٔ شمالی', '#eef7f9', '#1c6070', 13, '#bfdde6');
    var s = pill(sv, 380, 386, 'نیمکرهٔ جنوبی', '#fff6e5', '#8a5a12', 13, '#e6cf9f');
    var note = card(sv, 380, 446, 520, 44, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'ایران، بالای خطّ استوا: نیمکرهٔ شمالی', 13, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 92, P(0, .05, .8));
      pop(g1, 380, 276, P(0, .35, .8));
      op(belt, P(1, .05, .6)); up(lbl, 10, P(1, .2, .6));
      up(n, 10, P(2, .05, .7)); up(s, 10, P(3, .05, .7));
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۱۳. مدارها ── */
  A.parallels = function (sv) {
    bg(sv, '#f7f9fb'); stage(sv);
    var head = card(sv, 380, 88, 440, 42, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'مدارها: از استوا تا قطب‌ها', 15, '#2f4f8a', 900);
    var gl = gridSphere(sv, 300, 274, 112, 'parallel');
    var degrees = [['۹۰', -84], ['۶۰', -56], ['۳۰', -28], ['۰', 0], ['۳۰', 28], ['۶۰', 56], ['۹۰', 84]];
    var nums = degrees.map(function (d) { return text(sv, 170, 274 + d[1] + 4.5, d[0], 13, '#6b7280', 800, { a: 'middle' }); });
    var eq = pill(sv, 596, 284, 'استوا = ۰ درجه', '#fdeff3', '#a8446a', 13, '#ecc9d6');
    var note = card(sv, 596, 200, 240, 74, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, -14, 'مدار = خطّ موازی استوا', 12, '#4b5563', 900);
    text(note, 0, 10, 'تا ۹۰ درجه در قطب‌ها', 12, '#6b7280', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 88, P(0, .05, .8));
      pop(gl, 300, 274, P(1, .05, .7));
      nums.forEach(function (n, i) { op(n, P(2, .04 + i * .07, .4)); });
      up(eq, 10, P(3, .05, .7));
      up(note, 10, P(2, .5, .6));
    };
  };

  /* ── ۱۴. نصف‌النّهارها ── */
  A.meridians = function (sv) {
    bg(sv, '#f8f9fc'); stage(sv);
    var head = card(sv, 380, 88, 460, 42, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'نصف‌النّهارها: از قطب شمال تا قطب جنوب', 15, '#1c6070', 900);
    var gl = gridSphere(sv, 380, 274, 122, 'meridian');
    var N = pill(sv, 380, 138, 'قطب شمال', '#ffffff', '#1c6070', 12, '#bfdde6');
    var Sp = pill(sv, 380, 412, 'قطب جنوب', '#ffffff', '#a8446a', 12, '#ecc9d6');
    var pm = Sg(sv, 'line', { x1: 380, y1: 152, x2: 380, y2: 396, stroke: '#c2255c', 'stroke-width': 3.4, 'stroke-linecap': 'round' });
    var m0 = pill(sv, 502, 352, 'مبدأ = ۰ درجه', '#fff6e5', '#8a5a12', 12, '#e6cf9f');
    var e = text(sv, 196, 274, 'شرق تا ۱۸۰', 12, '#2f4f8a', 900, { a: 'middle' });
    var w = text(sv, 566, 274, 'غرب تا ۱۸۰', 12, '#8a5a12', 900, { a: 'middle' });
    var note = card(sv, 380, 452, 520, 44, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'از مبدأ به شرق و غرب، هر طرف تا ۱۸۰ درجه', 12, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 88, P(0, .05, .8));
      pop(gl, 380, 274, P(1, .05, .7));
      up(N, 10, P(2, .05, .6)); up(Sp, 10, P(2, .25, .6));
      up(m0, 10, P(2, .5, .6)); op(pm, P(2, .35, .5));
      op(e, P(3, .1, .5)); op(w, P(3, .3, .5));
      up(note, 10, P(3, .5, .7));
    };
  };

  /* ── ۱۵. نصف‌النّهار مبدأ ── */
  A.primemerdian = function (sv) {
    bg(sv, '#f8fafb'); stage(sv);
    var head = card(sv, 380, 90, 460, 42, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'نصف‌النّهار مبدأ (گرینویچ)', 15, '#2f4f8a', 900);
    var gl = globe(sv, 380, 276, 104, { scale: 1 });
    var line = Sg(sv, 'line', { x1: 380, y1: 172, x2: 380, y2: 380, stroke: '#c2255c', 'stroke-width': 4, 'stroke-linecap': 'round' });
    var east = pill(sv, 230, 300, 'نیمکرهٔ شرقی', '#eef7f9', '#1c6070', 13, '#bfdde6');
    var west = pill(sv, 530, 300, 'نیمکرهٔ غربی', '#fff6e5', '#8a5a12', 13, '#e6cf9f');
    var gw = card(sv, 380, 430, 520, 54, '#ffffff', '#e6e2d8', 1.5);
    text(gw, 0, -10, 'کشور ایران در نیمکرهٔ شرقی', 13, '#4b5563', 800);
    text(gw, 0, 14, 'نصف‌النّهار مبدأ از دهکدهٔ گرینویچ، نزدیک لندن می‌گذرد', 13, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 90, P(0, .05, .8));
      pop(gl, 380, 276, P(0, .35, .8));
      op(line, P(1, .05, .6));
      up(east, 10, P(2, .05, .7)); up(west, 10, P(2, .3, .7));
      up(gw, 10, P(4, .05, .7));
    };
  };

  /* ── ۱۶. شبکهٔ مربعات ── */
  A.squaregrid = function (sv) {
    bg(sv, '#f8f7f2'); stage(sv);
    var head = card(sv, 380, 84, 470, 40, '#fdf7ea', '#e6d6b4');
    text(head, 0, 0, 'شبکهٔ مربعات: نشانی هر خانه', 14.5, '#8a6a34', 900);
    var x0 = 218, y0 = 140, cw = 82, ch = 54;
    var cols = ['د', 'ج', 'ب', 'الف'], rows = ['۱', '۲', '۳', '۴', '۵'];
    var table = G(sv);
    for (var r = 0; r <= rows.length; r++) S(table, 'line', { x1: x0, y1: y0 + r * ch, x2: x0 + cols.length * cw, y2: y0 + r * ch, stroke: '#cbbfa8', 'stroke-width': 1.8 });
    for (var c = 0; c <= cols.length; c++) S(table, 'line', { x1: x0 + c * cw, y1: y0, x2: x0 + c * cw, y2: y0 + rows.length * ch, stroke: '#cbbfa8', 'stroke-width': 1.8 });
    cols.forEach(function (v, i) { text(table, x0 + i * cw + cw / 2, y0 - 10, v, 12.5, '#8a6a34', 900, { a: 'middle' }); });
    rows.forEach(function (v, i) { text(table, x0 + cols.length * cw + 16, y0 + i * ch + ch / 2 + 4, v, 12.5, '#8a6a34', 900, { a: 'middle' }); });
    function cell(name, row) {
      var ci = cols.indexOf(name);
      return { x: x0 + ci * cw + cw / 2, y: y0 + row * ch + ch / 2, left: x0 + ci * cw, top: y0 + row * ch };
    }
    /* پارک در الف ۲ و ۳ */
    var park = cell('الف', 1);
    var parkBox = Sg(sv, 'rect', { x: park.left + 3, y: park.top + 3, width: cw - 6, height: ch * 2 - 6, rx: 8, fill: '#cfe8b8', stroke: '#8dbb6a', 'stroke-width': 2 });
    var parkTree = G(sv);
    S(parkTree, 'circle', { cx: 0, cy: -6, r: 12, fill: '#7fb069' });
    S(parkTree, 'rect', { x: -2.5, y: 4, width: 5, height: 12, rx: 2, fill: '#9c7b4f' });
    at(parkTree, park.x, park.y);
    /* استخر در ب ۵ */
    var pool = cell('ب', 4);
    var hl = Sg(sv, 'rect', { x: pool.left + 1, y: pool.top + 1, width: cw - 2, height: ch - 2, fill: '#ffe08a', 'fill-opacity': .55 });
    var poolIcon = G(sv);
    K.rr(poolIcon, -30, -17, 60, 34, 12, '#8fd0e6', '#5aa9c4', 2);
    S(poolIcon, 'path', { d: 'M-18,-4 q10,-6 20,0 t20,0', fill: 'none', stroke: '#ffffff', 'stroke-width': 2 });
    S(poolIcon, 'path', { d: 'M-18,6 q10,-6 20,0 t20,0', fill: 'none', stroke: '#ffffff', 'stroke-width': 2 });
    at(poolIcon, pool.x, pool.y);
    var lab = pill(sv, 624, 168, 'استخر: (ب ۵)', '#fff6e5', '#8a5a12', 13, '#e6cf9f');
    var lab2 = pill(sv, 624, 232, 'پارک: (الف ۲ و ۳)', '#eefaf1', '#2f7d4f', 13, '#c3e3cf');
    var note = card(sv, 380, 452, 560, 44, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'ستون + سطر = نشانی یکتای هر خانه', 12.5, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 84, P(0, .05, .8));
      op(table, P(0, .35, .7));
      op(hl, P(1, .05, .6));
      pop(poolIcon, pool.x, pool.y, P(1, .3, .6));
      up(lab, 10, P(2, .05, .7));
      op(parkBox, P(2, .45, .6)); pop(parkTree, park.x, park.y, P(2, .55, .6));
      up(lab2, 10, P(3, .05, .7));
      up(note, 10, P(3, .4, .7));
    };
  };

  /* ── ۱۷. خواندن نشانی روی نقشه ── */
  A.gridfind = function (sv) {
    bg(sv, '#f8f9f4'); stage(sv);
    var head = card(sv, 380, 86, 470, 42, '#eefaf1', '#c3e3cf');
    text(head, 0, 0, 'نشانی هتل، مسجد و راه‌آهن', 15, '#1c6045', 900);
    var rows = [['مسجد', 'ب ۱', '#eef7f9', '#1c6070'], ['راه‌آهن', 'الف ۱', '#fdf8ee', '#8a5a12'], ['هتل', 'د ۴', '#fdeff3', '#a8446a']];
    var cards = rows.map(function (r, i) {
      var c = card(sv, 380, 148 + i * 76, 520, 64, r[2], r[3], 1.5);
      text(c, 200, -10, r[0], 16, r[3], 900);
      text(c, 20, -10, 'نشانی', 12, '#6b7280', 800);
      text(c, 20, 16, r[1], 17, C.ink, 900);
      return c;
    });
    var note = card(sv, 380, 400, 540, 50, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'ستون‌ها از راست: الف، ب، ج، د · سطرها از بالا: ۱ تا ۵', 12, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 86, P(0, .05, .8));
      cards.forEach(function (c, i) { up(c, 14, P(1, .05 + i * .2, .6)); });
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۱۸. ایران، نیمکرهٔ شمالی و شرقی ── */
  A.iranhemis = function (sv) {
    bg(sv, '#f7fafb'); stage(sv);
    var head = card(sv, 380, 88, 500, 42, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'فعالیت ۷ تا ۹: خط‌ها روی کره و جای ایران', 14, '#2f4f8a', 900);
    var gl = globe(sv, 300, 280, 106, { scale: 1 });
    var eq = Sg(sv, 'line', { x1: 196, y1: 280, x2: 404, y2: 280, stroke: '#c2255c', 'stroke-width': 3 });
    var pm = Sg(sv, 'line', { x1: 300, y1: 176, x2: 300, y2: 384, stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
    var fl = flagMark(sv, 336, 236, '#c2255c');
    var lab = pill(sv, 336, 190, 'ایران', '#fff6e5', '#8a5a12', 13, '#e6cf9f');
    var c1 = card(sv, 596, 190, 240, 74, '#eef7f9', '#bfdde6', 1.4);
    text(c1, 0, -14, 'بالای استوا', 12, '#1c6070', 900);
    text(c1, 0, 12, 'نیمکرهٔ شمالی', 14, '#1c6070', 900);
    var c2 = card(sv, 596, 286, 240, 74, '#fff6e5', '#e6cf9f', 1.4);
    text(c2, 0, -14, 'شرق نصف‌النّهار مبدأ', 11, '#8a5a12', 900);
    text(c2, 0, 12, 'نیمکرهٔ شرقی', 14, '#8a5a12', 900);
    var note = card(sv, 380, 446, 540, 44, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'پس ایران در نیمکرهٔ شمالی و شرقی است', 13, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 88, P(0, .05, .8));
      op(gl, P(1, .05, .7)); op(eq, P(1, .2, .6)); op(pm, P(1, .35, .6));
      pop(fl, 336, 236, P(2, .05, .6)); up(lab, 10, P(2, .1, .6));
      op(c1, P(3, .05, .6)); op(c2, P(4, .05, .6));
      up(note, 10, P(5, .05, .7));
    };
  };

  /* ── ۱۹. مدار و نصف‌النّهار هر مکان ── */
  A.coords = function (sv) {
    bg(sv, '#f8f9fc'); stage(sv);
    var head = card(sv, 380, 84, 470, 40, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'هر مکان: یک مدار + یک نصف‌النّهار', 13.5, '#2f4f8a', 900);
    var gl = globe(sv, 300, 292, 100, { scale: 1 });
    var par = Sg(sv, 'line', { x1: 220, y1: 250, x2: 380, y2: 250, stroke: '#c2255c', 'stroke-width': 3 });
    var mer = Sg(sv, 'ellipse', { cx: 300, cy: 292, rx: 46, ry: 100, fill: 'none', stroke: '#1c7ed6', 'stroke-width': 3 });
    var mark = Sg(sv, 'circle', { cx: 332, cy: 250, r: 7, fill: '#ffd43b', stroke: '#8a5a12', 'stroke-width': 2 });
    var aLbl = pill(sv, 566, 196, 'مدار ۴۰° شمالی', '#fdeff3', '#a8446a', 12.5, '#ecc9d6');
    var bLbl = pill(sv, 566, 246, 'نصف‌النّهار ۲۰° شرقی', '#eef7f9', '#1c7ed6', 12.5, '#bfdde6');
    var mku = pill(sv, 566, 300, 'مکان الف', '#fff6e5', '#8a5a12', 12.5, '#e6cf9f');
    var note = card(sv, 380, 442, 590, 44, '#ffffff', '#e6e2d8', 1.4);
    text(note, 0, 0, 'کشتی‌ها و هواپیماها با همین دو عدد مسیر را می‌یابند', 12, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 84, P(0, .05, .8));
      op(gl, P(0, .35, .7));
      op(par, P(1, .05, .6)); up(aLbl, 10, P(1, .15, .6));
      op(mer, P(1, .4, .6)); up(bLbl, 10, P(1, .5, .6));
      op(mark, P(2, .05, .6)); up(mku, 10, P(2, .15, .6));
      up(note, 10, P(3, .05, .7));
    };
  };

  return A;
});
