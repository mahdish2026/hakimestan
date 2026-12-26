/*
 * Film: راه‌آهن، دریا و هوا — پایهٔ پنجم مطالعات اجتماعی (درس ۹)
 * هر عنصر با P() به همان جملهٔ گفتار وصل است.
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
    K.rr(sv, 35, 483, 690, 3, 2, '#eeeade');
    [[61, 70, 7, '#f3c98b'], [698, 75, 5, '#a8d5bd'], [680, 452, 7, '#c7d8f0'], [79, 448, 4, '#e7c6cf']].forEach(function (p) {
      S(sv, 'circle', { cx: p[0], cy: p[1], r: p[2], fill: p[3], opacity: .55 });
    });
  }
  function text(p, x, y, value, size, fill, weight, more) {
    var o = Object.assign({ size: size || 22, fill: fill || C.ink, w: weight || 800 }, more || {});
    return T(p, x, y, value, o);
  }
  function card(sv, x, y, w, h, fill, stroke, sw) {
    var c = K.card(sv, sv, w, h, { fill: fill || '#fff', stroke: stroke || '#e2ddd2', sw: sw == null ? 2 : sw, r: 18 });
    at(c, x, y);
    try { c.setAttribute('filter', K.shadow(sv, 4)); } catch (e) {}
    return c;
  }
  function chip(sv, x, y, value, fill, ink, size) {
    var c = K.chip(sv, sv, value, { size: size || 17, bg: fill || '#fff', fill: ink || C.ink, stroke: '#e2ddd2', sw: 1, shadow: false });
    at(c, x, y); return c;
  }
  function path(sv, d, color, width, dash) {
    return S(sv, 'path', { d: d, fill: 'none', stroke: color || '#b98b3f', 'stroke-width': width || 4,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash || '' });
  }
  function poly(sv, pts, fill, stroke, sw) {
    return S(sv, 'polygon', { points: pts, fill: fill, stroke: stroke || 'none', 'stroke-width': sw || 0 });
  }
  function wave(sv, x, y, w, h, fill) {
    return S(sv, 'path', { d: 'M' + x + ' ' + y + ' q' + (w / 6) + ' -' + h + ' ' + (w / 3) + ' 0 q' + (w / 6) + ' ' + h + ' ' + (w / 3) + ' 0',
      fill: 'none', stroke: fill || '#1c7ed6', 'stroke-width': 3, 'stroke-linecap': 'round' });
  }
  function storyArt(sv, cx) {
    if (!cx.art) return null;
    var a = K.art(sv, cx.art, { small: { x: 534, y: 30, w: 198 } });
    a.set(0);
    return a;
  }
  function shrink(a, t, P, i, x, f) {
    if (a) a.set(1 - P(i, f || 0, 1), x.clk);
  }
  function bookArt(sv, cx) {
    var id = cx.scene && cx.scene.img;
    if (!id || cx.art) return null;
    var a = K.art(sv, (cx.base || '') + 'img/' + id + '.jpg', { book: true, small: { x: 598, y: 14, w: 142 } });
    a.set(0);
    return a;
  }
  function arrow(sv, x1, y1, x2, y2, col, w) {
    var gg = g(sv), dx = x2 - x1, dy = y2 - y1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    S(gg, 'line', { x1: 0, y1: 0, x2: Math.sqrt(dx * dx + dy * dy) - 10, y2: 0, stroke: col || '#b98b3f', 'stroke-width': w || 4, 'stroke-linecap': 'round' });
    poly(gg, '0,0 12,-6.5 12,6.5', col || '#b98b3f');
    gg.setAttribute('transform', 'translate(' + x1 + ',' + y1 + ') rotate(' + ang.toFixed(1) + ')');
    return gg;
  }
  /* شکل سادهٔ ایران برای نقشه‌ها (مختصات دستی، شبیه به نقشهٔ کتاب) */
  function iranD() {
    return 'M206 156 C214 140 232 132 250 138 C270 128 292 132 306 124 C326 116 348 118 366 126 ' +
      'C386 132 408 142 424 154 C440 162 452 176 456 194 C462 212 458 232 452 250 ' +
      'C448 268 442 284 434 300 C426 318 414 332 402 346 C392 360 386 378 384 396 ' +
      'C382 408 372 414 362 410 C352 406 346 396 340 386 C330 372 316 366 302 360 ' +
      'C286 352 272 342 260 330 C248 318 238 304 230 288 C220 270 210 254 204 236 ' +
      'C196 216 194 194 198 176 C200 166 202 160 206 156 Z';
  }
  function iranShape(sv, fill, stroke) {
    return S(sv, 'path', { d: iranD(), fill: fill || '#f1f3ea', stroke: stroke || '#b9c6a8', 'stroke-width': 3, 'stroke-linejoin': 'round' });
  }
  /* جاده با خط‌چین وسط */
  function road(sv, x1, y1, x2, y2, col) {
    var gg = g(sv);
    S(gg, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || '#9aa3ad', 'stroke-width': 17, 'stroke-linecap': 'round' });
    S(gg, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#fff', 'stroke-width': 2.6, 'stroke-dasharray': '9 11', 'stroke-linecap': 'round' });
    return gg;
  }
  /* خانه، مدرسه، بیمارستان، کارخانه: نشانه‌های کوچک نقشه */
  function home(sv, x, y, s, fill) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -18, y: -2, width: 36, height: 26, rx: 3, fill: fill || '#fff3e0', stroke: '#c9a26a', 'stroke-width': 2 });
    poly(gg, '-24,-2 0,-24 24,-2', '#d9822b');
    S(gg, 'rect', { x: -6, y: 8, width: 12, height: 16, rx: 2, fill: '#8d6e63' });
    at(gg, x, y, s); return gg;
  }
  function factory(sv, x, y, s) {
    var gg = g(sv);
    S(gg, 'rect', { x: -26, y: 0, width: 52, height: 30, rx: 3, fill: '#dbe4ef', stroke: '#8c9bb0', 'stroke-width': 2 });
    S(gg, 'rect', { x: -26, y: -6, width: 14, height: 10, rx: 2, fill: '#a7b6c9' });
    S(gg, 'rect', { x: 12, y: -22, width: 10, height: 24, rx: 2, fill: '#b6c3d3' });
    S(gg, 'rect', { x: -14, y: 8, width: 10, height: 10, fill: '#7f8fa3' });
    S(gg, 'rect', { x: 2, y: 8, width: 10, height: 10, fill: '#7f8fa3' });
    at(gg, x, y, s || 1); return gg;
  }
  function shop(sv, x, y, s) {
    var gg = g(sv);
    S(gg, 'rect', { x: -24, y: -6, width: 48, height: 34, rx: 3, fill: '#fff' , stroke: '#c0a06a', 'stroke-width': 2 });
    poly(gg, '-28,-6 0,-20 28,-6', '#c0392b');
    S(gg, 'rect', { x: -18, y: 6, width: 36, height: 8, fill: '#e9d8b4' });
    at(gg, x, y, s || 1); return gg;
  }
  function truck(sv, x, y, col) {
    var gg = g(sv);
    S(gg, 'rect', { x: -34, y: -14, width: 44, height: 26, rx: 3, fill: col || '#2b6cb0' });
    S(gg, 'rect', { x: 10, y: -6, width: 22, height: 18, rx: 3, fill: '#4a90c2' });
    S(gg, 'rect', { x: 16, y: -2, width: 9, height: 8, rx: 1, fill: '#dceaf6' });
    [[-22, 14], [16, 14]].forEach(function (w) { S(gg, 'circle', { cx: w[0], cy: w[1], r: 6, fill: '#2f3640' }); S(gg, 'circle', { cx: w[0], cy: w[1], r: 2.4, fill: '#cfd8dc' }); });
    at(gg, x, y); return gg;
  }
  function box(sv, x, y, w, h, fill, stroke) {
    var gg = g(sv);
    S(gg, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 4, fill: fill || '#f0c987', stroke: stroke || '#b98b3f', 'stroke-width': 2 });
    S(gg, 'rect', { x: -5, y: -h / 2, width: 10, height: h, fill: '#e6b876' });
    at(gg, x, y); return gg;
  }


  /* ذره‌های نرم نور که فضای تابلو را زنده نگه می‌دارند */
  function sparkles(sv) {
    var list = [], cols = ['#c08b32', '#17604f', '#7aa7d9', '#d98b8b', '#8fbf9a', '#c9a7d9'];
    for (var i = 0; i < 9; i++) {
      list.push({ el: S(sv, 'circle', { cx: 0, cy: 0, r: 3 + (i % 3) * 2, fill: cols[i % cols.length], opacity: .16 }),
        x: 60 + (i * 83) % 650, y: 90 + (i * 131) % 380, p: i * 1.1 });
    }
    return function (t) {
      list.forEach(function (o, i) {
        at(o.el, o.x + Math.sin(t * .35 + o.p) * 18, o.y + Math.cos(t * .27 + o.p) * 14);
        o.el.setAttribute('opacity', (.1 + .08 * (1 + Math.sin(t * .6 + o.p))).toFixed(2));
      });
    };
  }
  /* شکل سادهٔ ایران و نشانه‌های حمل و نقل */
  function iranShape(sv, fill, stroke) {
    return S(sv, 'path', { d: 'M206 156 C214 140 232 132 250 138 C270 128 292 132 306 124 C326 116 348 118 366 126 ' +
      'C386 132 408 142 424 154 C440 162 452 176 456 194 C462 212 458 232 452 250 C448 268 442 284 434 300 ' +
      'C426 318 414 332 402 346 C392 360 386 378 384 396 C382 408 372 414 362 410 C352 406 346 396 340 386 ' +
      'C330 372 316 366 302 360 C286 352 272 342 260 330 C248 318 238 304 230 288 C220 270 210 254 204 236 ' +
      'C196 216 194 194 198 176 C200 166 202 160 206 156 Z', fill: fill || '#f1f6ee', stroke: stroke || '#b9c6a8', 'stroke-width': 3, 'stroke-linejoin': 'round' });
  }
  function rail(sv, d, col, w) {
    var gg = g(sv);
    S(gg, 'path', { d: d, fill: 'none', stroke: col || '#8a93a8', 'stroke-width': (w || 6) + 3, 'stroke-linecap': 'round' });
    S(gg, 'path', { d: d, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, 'stroke-dasharray': '6 8', 'stroke-linecap': 'round' });
    return gg;
  }
  function loco(sv, x, y, s) {
    var gg = g(sv), k = s || 1;
    K.rr(gg, -46, -20, 92, 32, 8, '#2b6cb0');
    K.rr(gg, -46, -32, 40, 14, 5, '#4a90c2');
    S(gg, 'rect', { x: -38, y: -28, width: 16, height: 9, rx: 2, fill: '#dceaf6' });
    S(gg, 'rect', { x: 6, y: -14, width: 22, height: 14, rx: 3, fill: '#f2f6fa' });
    S(gg, 'rect', { x: 40, y: -18, width: 8, height: 8, rx: 2, fill: '#f08c00' });
    [[-30, 16], [0, 16], [30, 16]].forEach(function (w) { S(gg, 'circle', { cx: w[0], cy: w[1], r: 7, fill: '#2f3640' }); S(gg, 'circle', { cx: w[0], cy: w[1], r: 2.6, fill: '#cfd8dc' }); });
    at(gg, x, y, k); return gg;
  }
  function wagon(sv, x, y, kind) {
    var gg = g(sv);
    S(gg, 'rect', { x: -34, y: -20, width: 68, height: 34, rx: 4, fill: kind === 'box' ? '#c9a06a' : '#9fb4c9', stroke: '#7b8794', 'stroke-width': 2 });
    if (kind === 'box') { K.rr(gg, -26, -14, 22, 20, 2, '#e0be8a'); K.rr(gg, 2, -14, 22, 20, 2, '#e0be8a'); }
    else { S(gg, 'circle', { cx: -12, cy: 0, r: 9, fill: '#e6edf4' }); }
    [[-20, 18], [20, 18]].forEach(function (w) { S(gg, 'circle', { cx: w[0], cy: w[1], r: 6, fill: '#2f3640' }); });
    at(gg, x, y); return gg;
  }
  function sv_poly(sv, pts, fill) {
    return S(sv, 'polygon', { points: pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: fill });
  }
  function ship(sv, x, y, s) {
    var gg = g(sv), k = s || 1;
    poly(gg, '-70,10 70,10 54,34 -54,34', '#2b6cb0');
    K.rr(gg, -58, -14, 116, 24, 4, '#e9eef4');
    [-40, -18, 4, 26].forEach(function (cx, i) { K.rr(gg, cx, -22, 18, 14, 2, ['#e8590c', '#2f9e44', '#1c7ed6', '#c2255c'][i]); });
    K.rr(gg, 42, -34, 20, 22, 3, '#f2f6fa');
    at(gg, x, y, k); return gg;
  }
  function plane(sv, x, y, s) {
    var gg = g(sv), k = s || 1;
    poly(gg, '0,-14 56,4 12,8 0,26 -8,8 -50,4', '#eef3f9', '#8a93a8', 2.4);
    poly(gg, '0,-6 26,4 0,6', '#c9d8ea');
    S(gg, 'circle', { cx: 14, cy: 2, r: 2.4, fill: '#4a90c2' });
    at(gg, x, y, k); return gg;
  }
  function waves(sv, y, col) {
    var gg = g(sv);
    for (var i = 0; i < 4; i++) S(gg, 'path', { d: 'M' + (40 + i * 12) + ' ' + (y + i * 9) + ' q18 -7 36 0 q18 7 36 0 q18 -7 36 0', fill: 'none', stroke: col || '#a9cfe2', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 });
    return gg;
  }
  function crane(sv, x, y) {
    var gg = g(sv), col = '#c08b32';
    S(gg, 'rect', { x: -4, y: -96, width: 8, height: 96, fill: col });
    S(gg, 'rect', { x: -52, y: -104, width: 104, height: 8, fill: col });
    S(gg, 'line', { x1: 34, y1: -96, x2: 34, y2: -34, stroke: '#7b8794', 'stroke-width': 3 });
    S(gg, 'rect', { x: 22, y: -34, width: 24, height: 16, rx: 2, fill: '#1c7ed6' });
    S(gg, 'rect', { x: -30, y: -50, width: 22, height: 16, rx: 2, fill: '#2f9e44' });
    at(gg, x, y); return gg;
  }
  function wheel(sv, x, y, r) {
    var gg = g(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r || 22, fill: 'none', stroke: '#8a6a34', 'stroke-width': 5 });
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; S(gg, 'line', { x1: 0, y1: 0, x2: Math.cos(a) * (r || 22), y2: Math.sin(a) * (r || 22), stroke: '#8a6a34', 'stroke-width': 3.4, 'stroke-linecap': 'round' }); }
    S(gg, 'circle', { cx: 0, cy: 0, r: 4, fill: '#8a6a34' });
    at(gg, x, y); return gg;
  }

  /* ── ۱. شروع ── */
  /* ── جانِ صحنه: غبار معلق ── */
  function dust(sv, n, x, y, w, h, col) {
    var ps = [];
    for (var i = 0; i < n; i++) ps.push({ el: S(sv, 'circle', { r: .9 + (i % 4) * .5, fill: col || '#fff6e0' }),
      x: x + (i * 137 % w), y: y + (i * 83 % h), vy: 5 + (i % 5) * 4, ph: i * 1.9, amp: 5 + (i % 3) * 6 });
    return function (t, a) {
      ps.forEach(function (q) {
        var yy = y + (((q.y - y) - t * q.vy) % h + h) % h;
        at(q.el, q.x + Math.sin(t * .55 + q.ph) * q.amp, yy);
        q.el.setAttribute('opacity', ((a == null ? .45 : a) * (.3 + .7 * Math.abs(Math.sin(t * .6 + q.ph)))).toFixed(3));
      });
    };
  }

  A.intro = function (sv) {
    bg(sv, '#f7fafc');
    var t1 = card(sv, 320, 148, 470, 78, '#fdfdfb', '#e2ddd2');
    text(t1, 0, -8, 'درس ۹ · مطالعات اجتماعی پنجم', 19, '#8a6a34', 900);
    text(t1, 0, 22, 'راه‌آهن، دریا و هوا', 26, C.ink, 900);
    var rowsData = [['۱', 'قطار، راهبر و ایمنی'], ['۲', 'راه‌آهن و جابه‌جایی کالا'], ['۳', 'دریا، بندر و ناخدا'], ['۴', 'هواپیما، خلبان و فرودگاه']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 320, 236 + i * 52, 396, 44, '#ffffff', '#e8e2d4', 1.5);
      text(c, -150, 0, r[0], 17, '#b98b3f', 900);
      text(c, 22, 0, r[1], 18, C.ink, 800);
      return c;
    });
    var r1 = rail(sv, 'M60 452 L700 452', '#b9c6d6', 7);
    var tr = loco(sv, 130, 442, .8);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(t1, 320, 148, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 16, P(1, .1 + i * .12, .7)); });
      op(r1, P(1, .1, .5));
      var k = cl((t - 6) / 24);
      op(tr, P(1, .3, .4)); tr.setAttribute('transform', 'translate(' + (130 + k * 470).toFixed(1) + ',442) scale(.8)');
      rows.forEach(function (r) { op(r, P(2, .12, .5)); });
    };
  };

  /* ── ۲. قطار؛ مسافربری یا باری ── */
  A.trainkind = function (sv, cx) {
    bg(sv, '#f6faf8');
    var left = card(sv, 200, 176, 250, 118, '#eef4fb', '#c9d8ea');
    text(left, 0, -32, 'قطار مسافربری', 18, '#2f4f8a', 900);
    var right = card(sv, 500, 176, 250, 118, '#fff7e6', '#ecd9b4');
    text(right, 0, -32, 'قطار حمل بار', 18, '#8a5a12', 900);
    var coach = g(sv);
    K.rr(coach, -58, -13, 108, 30, 7, '#4a90c2'); K.rr(coach, 50, -13, 9, 30, 4, '#2b6cb0');
    [-40, -14, 12, 38].forEach(function (x) { S(coach, 'rect', { x: x - 9, y: -8, width: 18, height: 14, rx: 2, fill: '#dceaf6' }); });
    [[-38, 20], [34, 20]].forEach(function (w) { S(coach, 'circle', { cx: w[0], cy: w[1], r: 7, fill: '#2f3640' }); S(coach, 'circle', { cx: w[0], cy: w[1], r: 2.6, fill: '#cfd8dc' }); });
    at(coach, 200, 196);
    var w1 = wagon(sv, 500, 196, 'box'), w2 = wagon(sv, 408, 196, 'iron');
    var railA = rail(sv, 'M96 236 L304 236', '#c3ccd6', 5);
    var railB = rail(sv, 'M372 236 L628 236', '#c3ccd6', 5);
    var tail = chip(sv, 350, 330, 'هر دو با راهبر حرکت می‌کنند', '#ffffff', '#4a4a4a', 16);
    var tail2 = card(sv, 350, 400, 470, 44, '#fffdf6', '#e8dcc2', 1.4);
    text(tail2, 0, 0, 'سفر با قطار: آرام · جای باز · تماشای راه', 16, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(left, 200, 176, P(0, .06, .7)); pop(right, 500, 176, P(0, .2, .7));
      op(railA, P(0, .3, .5)); op(railB, P(0, .4, .5));
      pop(coach, 200, 196, P(1, .1, .7));
      pop(w1, 500, 196, P(1, .3, .6)); pop(w2, 404, 196, P(1, .45, .6));
      up(tail, 12, P(2, .1, .6)); op(tail2, P(2, .4, .6));
      if (cx.art) { /* تصویر روایی بالای صحنه است */ }
    };
  };

  /* ── ۳. راهبر ── */
  A.driver = function (sv) {
    bg(sv, '#f8f6fb');
    var cab = card(sv, 210, 214, 260, 160, '#eef2f7', '#c9d2dd');
    text(cab, 0, -58, 'اتاق راهبر', 16, '#4a5568', 800);
    var person = g(sv);
    S(person, 'circle', { cx: 0, cy: -26, r: 15, fill: '#ffd2aa', stroke: '#d9996e', 'stroke-width': 1.6 });
    S(person, 'path', { d: 'M-16 -30 Q-16 -48 0 -48 Q16 -48 16 -30 Q8 -40 0 -40 Q-8 -40 -16 -30 Z', fill: '#3b4d5a' });
    K.rr(person, -20, -8, 40, 42, 8, '#2f6f8f');
    S(person, 'circle', { cx: -6, cy: -26, r: 2.2, fill: '#2b1a10' }); S(person, 'circle', { cx: 6, cy: -26, r: 2.2, fill: '#2b1a10' });
    at(person, 210, 232);
    var dashb = card(sv, 500, 176, 210, 96, '#ffffff', '#dbe3ec');
    text(dashb, 0, -26, 'مرکز تماس', 16, '#2f4f8a', 900);
    text(dashb, 0, 2, 'شبکهٔ بی‌سیم', 14, '#4a5568', 700);
    var wavesE = [];
    for (var i = 0; i < 3; i++) wavesE.push(S(sv, 'path', { d: 'M' + (300 + i * 22) + ' ' + (188 - i * 12) + ' q16 12 0 24', fill: 'none', stroke: '#4a90c2', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    var two = card(sv, 500, 300, 210, 74, '#fff7e6', '#ecd9b4');
    text(two, 0, -16, 'مسیر طولانی', 15, '#8a5a12', 900);
    text(two, 0, 8, 'دو راهبر', 15, '#8a5a12', 800);
    var one = chip(sv, 500, 388, 'مسیر کوتاه: یک راهبر', '#eefaf1', '#1c6045', 14);
    var tail = card(sv, 350, 440, 470, 42, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'راهبر مسیر را از مرکز تماس می‌گیرد', 15, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(cab, 210, 214, P(0, .06, .7)); pop(person, 210, 232, P(0, .2, .7));
      pop(dashb, 500, 176, P(1, .1, .7));
      wavesE.forEach(function (w2, i) { op(w2, P(1, .35 + i * .1, .5)); });
      pop(two, 500, 300, P(2, .1, .7)); op(one, P(2, .35, .6));
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۴. ترمز و ایمنی ── */
  A.brake = function (sv) {
    bg(sv, '#fdf7f7');
    var line = rail(sv, 'M50 300 L710 300', '#c9b8b8', 8);
    var tr = loco(sv, 250, 288, .95);
    var bar = K.rr(sv, 270, 344, 380, 16, 8, '#f3d6d6');
    var fillBar = K.rr(sv, 270, 344, 10, 16, 8, '#c94b4b');
    var marker = g(sv);
    S(marker, 'circle', { cx: 0, cy: 0, r: 8, fill: '#c94b4b' });
    at(marker, 650, 288);
    var lab = chip(sv, 470, 382, '۸۰۰ تا ۱۰۰۰ متر تا ایستادن کامل', '#fff5f5', '#a23636', 15);
    var stop = card(sv, 300, 176, 380, 54, '#fff5f5', '#f0c2c2');
    text(stop, 0, 0, 'ایستادن قطار زمان می‌برد', 18, '#a23636', 900);
    var tail = card(sv, 350, 438, 500, 44, '#fdfaf3', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'هیچ‌گاه در مسیر قطار حرکت نکنیم', 16, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(line, P(0, .05, .5)); pop(tr, 250, 288, P(0, .12, .7));
      pop(stop, 300, 176, P(1, .1, .7));
      op(bar, P(1, .4, .4)); op(fillBar, P(2, .05, .8));
      op(marker, P(2, .2, .5)); op(lab, P(2, .45, .6));
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۵. راه‌آهن و کالا ── */
  A.freight = function (sv) {
    bg(sv, '#f7f8f4');
    var tr = loco(sv, 170, 236, .7);
    var wa = [wagon(sv, 270, 240, 'box'), wagon(sv, 360, 240, 'box'), wagon(sv, 450, 240, 'iron')];
    var rd = road(sv, 90, 352, 690, 352, '#a9b1ba');
    var tk = truck(sv, 330, 336, '#2b6b46');
    var capA = chip(sv, 300, 176, 'یک قطار: بار بسیار بیشتر', '#eef4fb', '#2f4f8a', 15);
    var capB = chip(sv, 300, 404, 'کامیون: بار کمتر، هزینهٔ بیشتر', '#fff7e6', '#8a5a12', 15);
    var bar1 = K.rr(sv, 80, 286, 260, 14, 7, '#c9d8ea');
    var bar2 = K.rr(sv, 420, 386, 120, 14, 7, '#e8cfa6');
    var tail = card(sv, 350, 452, 460, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'هزینهٔ حمل هر تن بار با قطار کمتر است', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(tr, 170, 236, P(0, .05, .7));
      wa.forEach(function (w, i) { pop(w, [270, 360, 450][i], 240, P(0, .2 + i * .1, .6)); });
      op(capA, P(1, .05, .6)); op(bar1, P(1, .25, .5));
      op(rd, P(2, .05, .5)); pop(tk, 330, 336, P(2, .15, .6));
      op(capB, P(2, .35, .6)); op(bar2, P(2, .5, .5));
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۶. نقشهٔ راه‌آهن و بندرها ── */
  A.railmap = function (sv) {
    bg(sv, '#f7f9f5');
    var map = iranShape(sv);
    var north = 'M300 150 C320 168 344 172 372 172';
    var mid = 'M300 150 L268 214';
    var south1 = 'M268 214 C296 250 330 274 344 300';
    var south2 = 'M344 300 L360 372';
    var l1 = rail(sv, north, '#7f8fa3', 4), l2 = rail(sv, mid, '#7f8fa3', 4), l3 = rail(sv, south1, '#7f8fa3', 4), l4 = rail(sv, south2, '#7f8fa3', 4);
    var ports = [['انزلی', 268, 156], ['امیرآباد', 300, 148], ['بندرعباس', 358, 380]].map(function (p, i) {
      var gg = g(sv); S(gg, 'circle', { cx: 0, cy: 0, r: 7, fill: '#1c6e8a' }); S(gg, 'circle', { cx: 0, cy: 0, r: 2.6, fill: '#fff' });
      at(gg, p[1], p[2]);
      return [gg, chip(sv, p[1], p[2] - 24, p[0], '#e8f4fa', '#1c6e8a', 13)];
    });
    var hub = chip(sv, 300, 214, 'تهران', '#ffffff', '#1f2a44', 13);
    var tail = card(sv, 350, 452, 520, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'خط آهن، بندرهای شمال و جنوب را به مرکز وصل می‌کند', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(map, P(0, .05, .6));
      [l1, l2, l3, l4].forEach(function (l, i) { op(l, P(0, .2 + i * .1, .5)); });
      op(hub, P(1, .05, .5));
      ports.forEach(function (p, i) { pop(p[0], [268, 300, 358][i], [156, 148, 380][i], P(1, .12 + i * .12, .6)); op(p[1], P(1, .18 + i * .12, .5)); });
      op(tail, P(2, .1, .6));
    };
  };

  /* ── ۷. راه دریا ── */
  A.searoad = function (sv) {
    bg(sv, '#f4f9fc');
    var sea = K.rr(sv, 30, 250, 700, 220, 18, K.grad(sv, [['#cfe7f3', 0], ['#a9d2e8', 1]], { vertical: 1 }));
    var wv = [waves(sv, 290), waves(sv, 340, '#8fc0d8'), waves(sv, 396, '#8fc0d8')];
    var sp = ship(sv, 300, 320, 1.1);
    var chipsA = [['ارزان', 150, 210], ['مناسب بار سنگین', 380, 206], ['آهسته', 590, 212]].map(function (c, i) {
      return chip(sv, c[1], c[2], c[0], i === 2 ? '#fff7e6' : '#eefaf1', i === 2 ? '#8a5a12' : '#1c6045', 15);
    });
    var tail = card(sv, 350, 452, 500, 40, '#ffffff', '#cfe0ea', 1.2);
    text(tail, 0, 0, 'کشتی: فضای زیاد · هزینهٔ کم · سرعت کم', 14, '#2f5f8a', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(sea, P(0, .05, .6)); wv.forEach(function (w, i) { op(w, P(0, .2 + i * .1, .5)); });
      chipsA.forEach(function (c, i) { up(c, 12, P(1, .06 + i * .12, .6)); });
      op(sp, P(2, .1, .6));
      var k = Math.sin(t * .8) * 3;
      sp.setAttribute('transform', 'translate(300,' + (320 + k).toFixed(1) + ') scale(1.1)');
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۸. بندر ── */
  A.port = function (sv) {
    bg(sv, '#f5f9fb');
    var sea = K.rr(sv, 320, 250, 410, 190, 16, K.grad(sv, [['#cfe7f3', 0], ['#a9d2e8', 1]], { vertical: 1 }));
    var sp = ship(sv, 520, 320, .95);
    var quay = K.rr(sv, 30, 320, 290, 24, 8, '#cbbfa6');
    var cr = crane(sv, 220, 320);
    var boxes = [box(sv, 90, 300, 54, 40), box(sv, 150, 300, 54, 40), box(sv, 120, 258, 54, 40)];
    var tk = truck(sv, 130, 392, '#2b6b46');
    var rd2 = road(sv, 40, 404, 300, 404, '#a9b1ba');
    var chipsB = [['بارگیری', 88, 210], ['تخلیه', 196, 210], ['صادرات و واردات', 470, 190]].map(function (c) {
      return chip(sv, c[1], c[2], c[0], '#ffffff', '#2f5f8a', 14);
    });
    var tail = card(sv, 350, 452, 500, 40, '#ffffff', '#cfe0ea', 1.2);
    text(tail, 0, 0, 'کالا از کشتی به قطار و کامیون می‌رسد', 14, '#2f5f8a', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(sea, P(0, .05, .5)); op(sp, P(0, .2, .6));
      op(quay, P(1, .05, .5)); pop(cr, 220, 320, P(1, .15, .7));
      boxes.forEach(function (b, i) { pop(b, [90, 150, 120][i], [300, 300, 258][i], P(1, .3 + i * .1, .5)); });
      chipsB.forEach(function (c, i) { up(c, 10, P(1, .5 + i * .1, .5)); });
      op(rd2, P(2, .05, .5)); pop(tk, 130, 392, P(2, .15, .6));
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۹. ناخدا ── */
  A.captain = function (sv) {
    bg(sv, '#f6f8fb');
    var cap = g(sv);
    S(cap, 'circle', { cx: 0, cy: -8, r: 18, fill: '#ffd2aa', stroke: '#d9996e', 'stroke-width': 1.6 });
    K.rr(cap, -20, -40, 40, 14, 6, '#264653');
    S(cap, 'rect', { x: -24, y: -32, width: 48, height: 5, rx: 2, fill: '#1f3b47' });
    K.rr(cap, -22, 10, 44, 46, 10, '#1c6e8a');
    S(cap, 'circle', { cx: -6, cy: -8, r: 2.3, fill: '#2b1a10' }); S(cap, 'circle', { cx: 6, cy: -8, r: 2.3, fill: '#2b1a10' });
    at(cap, 240, 316, 1.25);
    var helm = K.rr(sv, 96, 216, 268, 196, 22, '#eef4fb');
    K.rr(sv, 110, 230, 240, 168, 16, '#f8fbfd');
    var wh = wheel(sv, 300, 300, 46);
    var cap = K.kid(sv, sv, 180, 300, { s: 0.62, shirt: '#2f5d7c', pants: '#22384a', hair: '#3a2a20' });
    var hat = g(sv);
    S(hat, 'ellipse', { cx: 0, cy: 0, rx: 33, ry: 12, fill: '#efe9da', stroke: '#c9a26a', 'stroke-width': 2 });
    S(hat, 'path', { d: 'M-25 0 Q-25 -26 0 -26 Q25 -26 25 0 Z', fill: '#fbf8ef', stroke: '#c9a26a', 'stroke-width': 2 });
    S(hat, 'circle', { cx: 0, cy: -12, r: 5, fill: '#c08b32' });
    at(hat, 180, 277, 0.62);
    var storm = card(sv, 520, 176, 210, 92, '#eef4fb', '#c9d8ea');
    text(storm, 0, -20, 'توفان', 16, '#2f4f8a', 900);
    text(storm, 0, 6, 'آرامش ناخدا', 14, '#4a5568', 700);
    var duty = card(sv, 520, 296, 210, 92, '#eefaf1', '#bfe0cb');
    text(duty, 0, -20, 'مدیریت خدمه', 15, '#1c6045', 900);
    text(duty, 0, 6, 'نجات سرنشینان', 14, '#2b6b46', 700);
    var tail = card(sv, 350, 452, 500, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'ناخدا یا کاپیتان، کشتی را هدایت می‌کند', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(helm, P(0, .04, .5));
      pop(wh, 300, 300, P(0, .1, .7));
      cap.set(t, { x: 180, y: 300, talk: true, arm: -46, arm2: 8, look: 6 });
      op(hat, P(0, .3, .6));
      wh.setAttribute('transform', 'translate(300,300) rotate(' + (Math.sin(t * .9) * 14).toFixed(1) + ')');
      pop(storm, 520, 176, P(1, .1, .7)); pop(duty, 520, 296, P(2, .1, .7));
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۱۰. مسیر‌یابی ── */
  A.gps = function (sv) {
    bg(sv, '#f5f8fd');
    var grid = g(sv);
    for (var i = 0; i < 6; i++) S(grid, 'line', { x1: 60 + i * 110, y1: 150, x2: 60 + i * 110, y2: 420, stroke: '#dde6f2', 'stroke-width': 1.4 });
    for (var j = 0; j < 4; j++) S(grid, 'line', { x1: 60, y1: 150 + j * 90, x2: 660, y2: 150 + j * 90, stroke: '#dde6f2', 'stroke-width': 1.4 });
    var sat = g(sv);
    K.rr(sat, -14, -10, 28, 20, 4, '#8a93a8'); S(sat, 'rect', { x: -22, y: -6, width: 8, height: 12, fill: '#4a90c2' }); S(sat, 'rect', { x: 14, y: -6, width: 8, height: 12, fill: '#4a90c2' });
    at(sat, 580, 118);
    var pathD = path(sv, 'M110 396 C220 350 260 300 360 276 C450 254 520 216 600 190', '#1c6e8a', 4, '10 9');
    var sp = ship(sv, 360, 320, .55);
    var pin = g(sv); S(pin, 'circle', { cx: 0, cy: 0, r: 9, fill: '#e8590c' }); S(pin, 'circle', { cx: 0, cy: 0, r: 3.4, fill: '#fff' });
    at(pin, 360, 276);
    var lab = chip(sv, 360, 214, 'جی‌پی‌اس: مسیر و فاصله', '#eef4fb', '#2f4f8a', 15);
    var tail = card(sv, 350, 452, 500, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'در گذشته مسیر‌یابی سخت بود؛ امروز با رایانه آسان است', 13, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(grid, P(0, .05, .5)); pop(sat, 580, 118, P(0, .2, .7));
      op(pathD, P(1, .1, .7)); pop(sp, 360, 320, P(1, .2, .6));
      var k = cl((t - 20) / 12);
      sp.setAttribute('transform', 'translate(' + (200 + k * 260).toFixed(0) + ',' + (350 - k * 66).toFixed(0) + ') scale(.55)');
      pop(pin, 360, 276, P(2, .1, .6)); op(lab, P(2, .3, .6));
      op(tail, P(2, .55, .6));
    };
  };

  /* ── ۱۱. کالاهای صادراتی و وارداتی ── */
  A.tradegoods = function (sv) {
    bg(sv, '#f9f8f3');
    var a = card(sv, 200, 176, 260, 96, '#eefaf1', '#bfe0cb');
    text(a, 0, -22, 'صادرات ما', 17, '#1c6045', 900);
    text(a, 0, 6, 'فرش · خشکبار · مس', 13, '#2b6b46', 700);
    var b = card(sv, 500, 176, 260, 96, '#fff7e6', '#ecd9b4');
    text(b, 0, -22, 'واردات ما', 17, '#8a5a12', 900);
    text(b, 0, 6, 'ماشین‌آلات · دارو · کاغذ', 13, '#8a5a12', 700);
    var more1 = chip(sv, 200, 246, 'نفت · گاز · پتروشیمی', '#f4fbf6', '#2b6b46', 12);
    var more2 = chip(sv, 500, 246, 'محصولات کشاورزی', '#fffdf4', '#8a5a12', 12);
    var arr1 = arrow(sv, 340, 150, 220, 150, '#2b8a3e', 4);
    var arr2 = arrow(sv, 360, 210, 480, 210, '#e8590c', 4);
    var hub = card(sv, 350, 320, 250, 56, '#ffffff', '#e2ddd2');
    text(hub, 0, 0, 'بندر و گمرک', 17, C.ink, 900);
    var tail = card(sv, 350, 420, 500, 44, '#fdfaf3', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'هر کشور در ساختن بعضی کالاها توانمندتر است', 15, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(a, 200, 176, P(0, .06, .7)); op(more1, P(0, .3, .5));
      pop(b, 500, 176, P(0, .45, .7)); op(more2, P(0, .65, .5));
      op(arr1, P(1, .1, .5)); op(arr2, P(1, .3, .5));
      pop(hub, 350, 320, P(3, .1, .7)); op(tail, P(4, .1, .6));
    };
  };

  /* ── ۱۲. حمل و نقل هوایی ── */
  A.airfreight = function (sv) {
    bg(sv, '#f4f8fd');
    var sky = K.rr(sv, 40, 150, 680, 150, 18, K.grad(sv, [['#eaf3fb', 0], ['#d8e8f6', 1]], { vertical: 1 }));
    var pl = plane(sv, 220, 226, 1.15);
    var dashl = path(sv, 'M300 226 C420 200 540 190 660 200', '#8a93a8', 3, '8 9');
    var gauges = [['سرعت زیاد', 160, 340, '#eef4fb', '#2f4f8a'], ['کالای سبک', 350, 340, '#eefaf1', '#1c6045'], ['هزینهٔ زیاد', 545, 340, '#fff5f5', '#a23636']].map(function (g2) {
      return chip(sv, g2[1], g2[2], g2[0], g2[3], g2[4], 15);
    });
    var tail = card(sv, 350, 424, 500, 44, '#fdfaf3', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'مسافت طولانی در مدّت کم، ولی گران', 15, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(sky, P(0, .05, .5)); pop(pl, 220, 226, P(0, .15, .7));
      var k = cl((t - 10) / 18);
      pl.setAttribute('transform', 'translate(' + (200 + k * 380).toFixed(0) + ',' + (226 - k * 24).toFixed(0) + ') scale(1.15)');
      op(dashl, P(1, .1, .6));
      gauges.forEach(function (g2, i) { up(g2, 12, P(2, .06 + i * .12, .6)); });
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۱۳. خلبان ── */
  A.pilot = function (sv) {
    bg(sv, '#f7f9fb');
    var panel = card(sv, 210, 210, 280, 150, '#2f3742', '#243040');
    var items = [['سوخت', -70, -40], ['سیستم ایمنی', 30, -40], ['آب و هوا', -70, 26], ['برج مراقبت', 30, 26]].map(function (it) {
      var gg = g(sv);
      S(gg, 'circle', { cx: 0, cy: 0, r: 9, fill: '#2f9e44' });
      S(gg, 'path', { d: 'M-4 0 L-1 4 L5 -4', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      at(gg, 210 + it[1] + 30, 210 + it[2] + 34);
      var t = text(panel, it[1], it[2], it[0], 14, '#e9eef4', 800);
      return [gg, t];
    });
    var tower = card(sv, 520, 200, 210, 92, '#eef4fb', '#c9d8ea');
    text(tower, 0, -20, 'برج مراقبت', 16, '#2f4f8a', 900);
    text(tower, 0, 6, 'اجازهٔ پرواز', 13, '#4a5568', 700);
    var pl = plane(sv, 520, 330, .8);
    var tail = card(sv, 350, 424, 520, 44, '#fdfaf3', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'خلبان + کمک‌خلبان + فهرست بررسی', 15, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(panel, 210, 210, P(0, .06, .7));
      items.forEach(function (it, i) { pop(it[0], 210 + [-40, 60, -40, 60][i], 210 + [-6, -6, 60, 60][i], P(1, .08 + i * .12, .5)); op(it[1], P(1, .12 + i * .12, .4)); });
      pop(tower, 520, 200, P(2, .1, .7)); pop(pl, 520, 330, P(2, .4, .6));
      op(tail, P(3, .1, .6));
    };
  };

  /* ── ۱۴. بیمه ── */
  A.insurance = function (sv) {
    bg(sv, '#f8f8f4');
    var shield = g(sv);
    S(shield, 'path', { d: 'M0 -60 L54 -38 V10 C54 44 28 64 0 74 C-28 64 -54 44 -54 10 V-38 Z', fill: '#e7f3ec', stroke: '#3f8f63', 'stroke-width': 3.4 });
    S(shield, 'path', { d: 'M-20 4 L-4 22 L24 -16', fill: 'none', stroke: '#2f9e44', 'stroke-width': 6, 'stroke-linecap': 'round' });
    at(shield, 300, 220);
    var a = card(sv, 150, 350, 190, 62, '#eef4fb', '#c9d8ea'); text(a, 0, 0, 'مسافر بیمه', 15, '#2f4f8a', 900);
    var b = card(sv, 450, 350, 190, 62, '#fff7e6', '#ecd9b4'); text(b, 0, 0, 'بار بیمه', 15, '#8a5a12', 900);
    var tail = card(sv, 300, 440, 520, 42, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'بیمه، خسارت حادثه را جبران می‌کند', 15, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(shield, 300, 220, P(0, .06, .8));
      pop(a, 150, 350, P(1, .1, .7)); pop(b, 450, 350, P(1, .3, .7));
      op(tail, P(2, .1, .6));
    };
  };

  /* ── ۱۵. فرودگاه‌ها ── */
  A.airports = function (sv) {
    bg(sv, '#f6f9f7');
    var map = iranShape(sv);
    var pts = [['تهران', 306, 206, 1], ['مشهد', 428, 168, 1], ['شیراز', 344, 348, 1], ['تبریز', 214, 162, 0], ['اصفهان', 320, 274, 0], ['اهواز', 268, 318, 0], ['بندرعباس', 380, 396, 1]].map(function (p, i) {
      var gg = g(sv); S(gg, 'circle', { cx: 0, cy: 0, r: p[3] ? 8 : 5.6, fill: p[3] ? '#c08b32' : '#8a93a8' }); S(gg, 'circle', { cx: 0, cy: 0, r: 2.8, fill: '#fff' });
      at(gg, p[1], p[2]);
      return [gg, chip(sv, p[1], p[2] - 22, p[0], '#ffffff', '#4a5568', 12)];
    });
    var key = card(sv, 620, 430, 116, 58, '#ffffff', '#e2ddd2', 1.2);
    S(key, 'circle', { cx: -34, cy: -10, r: 6, fill: '#c08b32' });
    text(key, 10, -10, 'بین‌المللی', 11, '#4a5568', 700);
    S(key, 'circle', { cx: -34, cy: 14, r: 5, fill: '#8a93a8' });
    text(key, 10, 14, 'داخلی', 11, '#4a5568', 700);
    var tail = card(sv, 320, 452, 470, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'با هواپیما از شهری به شهر دیگر یا خارج از کشور', 13, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(map, P(0, .05, .6));
      pts.forEach(function (p, i) { pop(p[0], [306, 428, 344, 214, 320, 268, 380][i], [206, 168, 348, 162, 274, 318, 396][i], P(1, .05 + i * .08, .6)); op(p[1], P(1, .08 + i * .08, .5)); });
      op(key, P(2, .1, .6));
      op(tail, P(2, .4, .6));
    };
  };

  /* ── ۱۶. کاربرگه و مقایسه ── */
  A.activity6 = function (sv) {
    bg(sv, '#faf9f4');
    var head = card(sv, 300, 150, 520, 52, '#eef4fb', '#c9d8ea');
    text(head, 0, 0, 'کاربرگهٔ ۸: مقایسهٔ وسایل حمل و نقل', 18, '#2f4f8a', 900);
    var data = [['قطار', 2, 3, 3], ['کشتی', 1, 3, 3], ['هواپیما', 3, 1, 1], ['کامیون', 2, 1, 2]];
    var cells = [];
    var rows = data.map(function (r, i) {
      var c = card(sv, 300, 218 + i * 48, 460, 40, '#ffffff', '#e8e2d4', 1.2);
      text(c, -196, 0, r[0], 15, C.ink, 800);
      [1, 2, 3].forEach(function (col, j) {
        for (var d = 0; d < r[col]; d++) {
          cells.push(S(c, 'rect', { x: -60 + j * 96 + d * 26, y: -6, width: 20, height: 12, rx: 3, fill: ['#4a90c2', '#c08b32', '#2f9e44'][j], opacity: .88 }));
        }
      });
      return c;
    });
    var cols = ['سرعت', 'هزینه', 'بار'].map(function (n, i) {
      return chip(sv, 240 + i * 96, 192, n, '#f4f1e6', '#6d5330', 13);
    });
    var net = card(sv, 300, 430, 480, 42, '#eefaf1', '#bfe0cb');
    text(net, 0, 0, 'مسیر تازه: فرستادن اطلاعات با اینترنت', 14, '#1c6045', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 150, P(0, .06, .7));
      cols.forEach(function (c, i) { up(c, 10, P(1, .06 + i * .1, .5)); });
      rows.forEach(function (r, i) { up(r, 12, P(1, .2 + i * .1, .5)); });
      cells.forEach(function (c, i) { op(c, P(2, Math.min(.9, i * .03), .4)); });
      op(net, P(3, .1, .6));
    };
  };

  /* ── ۱۷. جمع‌بندی ── */
  A.recap = function (sv) {
    bg(sv, '#fbf8f0');
    var head = card(sv, 300, 124, 420, 56, '#fff6e5', '#e8d3ac');
    text(head, 0, 0, 'جمع‌بندی درس ۹', 23, '#8a5a12', 900);
    var rowsData = [
      ['راه‌آهن', 'راهبر قطار را هدایت می‌کند؛ ترمز تا ۸۰۰–۱۰۰۰ متر'],
      ['ایمنی', 'هرگز در مسیر قطار حرکت نکنیم'],
      ['بندر', 'کشتی ارزان و سنگین‌بر؛ بندر دروازهٔ تجارت'],
      ['هواپیما', 'سریع ولی گران؛ خلبان و برج مراقبت']
    ];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 212 + i * 62, 520, 52, '#ffffff', '#e8e2d4', 1.5);
      chip(sv, -214 + 46, 212 + i * 62, r[0], '#eefaf1', '#1c6045', 14);
      text(c, 84, 0, r[1], 15, C.ink, 750);
      return c;
    });
    var sig = card(sv, 300, 462, 360, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(sig, 0, 0, 'آموزگار: مهدی شریفیان', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 124, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 14, P(1, .06 + i * .1, .6)); op(r, P(2, .04 + i * .08, .4)); });
      op(sig, P(3, .15, .6));
    };
  };


  function qchip(sv, cx) {
    var t = String((cx.scene && cx.scene.name) || '').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    var w = Math.min(392, 26 + t.length * 9.2);
    var c = card(sv, 34 + w / 2, 44, w, 40, '#fbf7ee', '#e0d3b6', 2);
    text(c, 0, 0, t, 16, '#6d5330', 900);
    return c;
  }
  Object.keys(A).forEach(function (k) {
    var orig = A[k], skip = (k === 'intro' || k === 'recap');
    A[k] = function (sv, cx) {
      var run = orig(sv, cx);
      var art = storyArt(sv, cx);
      var life = sparkles(sv);
      if (!skip) qchip(sv, cx);
      var cue = [], n = 0;
      ((cx && cx.scene && cx.scene.beats) || []).forEach(function (b) {
        if ('s' in b) { cue.push(n); n++; } else { cue.push(n > 0 ? n - 1 : 0); }
      });
      var lastCue = cue.length - 1;
      return function (t, P, x) {
        if (art) art.set(cl(1 - (t - .5) / 1.7), x.clk);
        life(x && x.clk != null ? x.clk : t);
        return run(t, function (i, f, d) {
          var c = cue[Math.min(i, Math.max(0, lastCue))];
          var ff = art ? Math.min(1, (f || 0) + .22) : f;
          return P(c == null ? i : c, ff, d);
        }, x);
      };
    };
  });

  return A;
});
