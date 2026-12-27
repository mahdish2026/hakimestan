/*
 * Film: قوای سه‌گانه — پایهٔ پنجم مطالعات اجتماعی (درس ۱۱)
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
    var gg = g(sv), dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
    S(gg, 'line', { x1: 0, y1: 0, x2: len - 9, y2: 0, stroke: col || '#b98b3f', 'stroke-width': w || 4, 'stroke-linecap': 'round' });
    poly(gg, len + ',0 ' + (len - 12) + ',-6.5 ' + (len - 12) + ',6.5', col || '#b98b3f');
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

  /* ── ابزارهای ویژهٔ درس ۱۰ ── */
  function sparkles(sv) {
    var list = [], cols = ['#c08b32', '#17604f', '#7aa7d9', '#d98b8b', '#8fbf9a', '#c9a7d9'];
    for (var i = 0; i < 9; i++) {
      list.push({ el: S(sv, 'circle', { cx: 0, cy: 0, r: 3 + (i % 3) * 2, fill: cols[i % cols.length], opacity: .16 }),
        x: 60 + (i * 83) % 650, y: 96 + (i * 131) % 360, p: i * 1.1 });
    }
    return function (t) {
      list.forEach(function (o, i) {
        at(o.el, o.x + Math.sin(t * .35 + o.p) * 18, o.y + Math.cos(t * .27 + o.p) * 14);
        o.el.setAttribute('opacity', (.1 + .08 * (1 + Math.sin(t * .6 + o.p))).toFixed(2));
      });
    };
  }
  /* درخت سادهٔ تبریزی */
  function tree(sv, x, y, s, dark) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -3, y: -6, width: 6, height: 26, rx: 2, fill: '#8d6e4f' });
    S(gg, 'ellipse', { cx: 0, cy: -24, rx: 16, ry: 30, fill: dark ? '#2f7d5c' : '#4c9c73' });
    S(gg, 'ellipse', { cx: -9, cy: -14, rx: 10, ry: 18, fill: dark ? '#3a8f69' : '#5cae82' });
    at(gg, x, y, s); return gg;
  }
  /* چادر اردو */
  function tent(sv, x, y, s) {
    var gg = g(sv); s = s || 1;
    poly(gg, '-34,18 0,-26 34,18', '#f4ead2', '#d9c8a3', 2);
    poly(gg, '-34,18 0,-26 0,18', '#ece0c4');
    S(gg, 'path', { d: 'M-9 18 L0 2 L9 18 Z', fill: '#b6a483' });
    at(gg, x, y, s); return gg;
  }
  /* ساختمان کوچک کنار رودخانه */
  function lodge(sv, x, y, s) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -40, y: -26, width: 80, height: 44, rx: 4, fill: '#f3e4cd', stroke: '#cbb08b', 'stroke-width': 2 });
    poly(gg, '-48,-26 0,-52 48,-26', '#c98d5a', '#a9713f', 2);
    S(gg, 'rect', { x: -10, y: 0, width: 20, height: 18, rx: 2, fill: '#9a6b48' });
    S(gg, 'rect', { x: -32, y: -14, width: 14, height: 12, rx: 2, fill: '#cfe3ef' });
    S(gg, 'rect', { x: 18, y: -14, width: 14, height: 12, rx: 2, fill: '#cfe3ef' });
    at(gg, x, y, s); return gg;
  }
  /* آدم‌ها: دختر/زن با حجاب کامل یا مرد */
  function person(sv, o) {
    var p = K.kid(sv, sv, 0, 0, { s: (o && o.s) || 1, girl: !(o && o.man), scarf: (o && o.scarf) || '#f1f3f5',
      shirt: (o && o.shirt) || '#4a90c2', pants: (o && o.pants) || '#37474f', hair: (o && o.hair) || '#4e342e' });
    return p;
  }
  /* جعبهٔ نمودار */
  function orgbox(sv, x, y, w, h, label, fill, ink, size) {
    var c = card(sv, x, y, w, h, fill || '#eef4fb', '#c9d8ea', 2);
    text(c, 0, 0, label, size || 16, ink || '#2f4f8a', 900);
    return c;
  }
  /* صندوق رأی */
  function ballot(sv, x, y, s) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -34, y: -20, width: 68, height: 46, rx: 6, fill: '#cfe6d5', stroke: '#86b79a', 'stroke-width': 2.5 });
    S(gg, 'rect', { x: -22, y: -30, width: 44, height: 12, rx: 3, fill: '#e7f2e9', stroke: '#86b79a', 'stroke-width': 2 });
    S(gg, 'rect', { x: -14, y: -27, width: 28, height: 5, rx: 2.5, fill: '#5d8a70' });
    S(gg, 'rect', { x: -8, y: -46, width: 16, height: 16, rx: 2, fill: '#fdfdf7', stroke: '#c9bda0', 'stroke-width': 1.5 });
    at(gg, x, y, s); return gg;
  }
  /* کتاب قانون اساسی */
  function book(sv, x, y, s) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -44, y: -30, width: 88, height: 60, rx: 5, fill: '#2f7d5c', stroke: '#1d5c41', 'stroke-width': 2 });
    S(gg, 'rect', { x: -34, y: -22, width: 68, height: 44, rx: 3, fill: '#f7f3e6' });
    S(gg, 'rect', { x: -44, y: -30, width: 10, height: 60, rx: 4, fill: '#25634a' });
    for (var i = 0; i < 3; i++) S(gg, 'rect', { x: -18, y: -12 + i * 12, width: 44, height: 3.4, rx: 1.7, fill: '#c3bda8' });
    at(gg, x, y, s); return gg;
  }
  /* نشان درست */
  function tick(sv, x, y, s, col) {
    var gg = g(sv); s = s || 1;
    S(gg, 'circle', { cx: 0, cy: 0, r: 15, fill: col || '#2f9e44', opacity: .16 });
    S(gg, 'path', { d: 'M-7 0 L-2 6 L8 -6', fill: 'none', stroke: col || '#2f9e44', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    at(gg, x, y, s); return gg;
  }
  function dashbox(sv, x, y, w, h, label, ink) {
    var r = K.rr(sv, -w / 2, -h / 2, w, h, 16, '#fbf4f4', '#d9b3b3', 2, '7 7');
    var c = g(sv); c.appendChild(r); text(c, 0, 0, label, 16, ink || '#a35555', 900);
    at(c, x, y); return c;
  }
  function pill(sv, x, y, w, h, fill, stroke) {
    var r = K.rr(sv, -w / 2, -h / 2, w, h, h / 2, fill, stroke, 2);
    var c = g(sv); c.appendChild(r); at(c, x, y); return c;
  }

  /* ── ابزارهای ویژهٔ درس ۱۱ ── */
  function scale(sv, x, y, s, col) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -2.5, y: -6, width: 5, height: 62, rx: 2, fill: col || '#b98b3f' });
    S(gg, 'rect', { x: -22, y: 54, width: 44, height: 7, rx: 3, fill: col || '#b98b3f' });
    S(gg, 'line', { x1: -44, y1: -6, x2: 44, y2: -6, stroke: col || '#b98b3f', 'stroke-width': 5, 'stroke-linecap': 'round' });
    S(gg, 'circle', { cx: 0, cy: -10, r: 6, fill: col || '#b98b3f' });
    S(gg, 'path', { d: 'M-44 -6 L-56 14 L-32 14 Z', fill: '#eef4fb', stroke: col || '#b98b3f', 'stroke-width': 2.4 });
    S(gg, 'path', { d: 'M44 -6 L32 14 L56 14 Z', fill: '#eef4fb', stroke: col || '#b98b3f', 'stroke-width': 2.4 });
    at(gg, x, y, s); return gg;
  }
  /* مدالیون پرتره برای دو رهبر */
  function medallion(sv, x, y, s, tone, label) {
    var gg = g(sv); s = s || 1;
    S(gg, 'circle', { cx: 0, cy: 0, r: 50, fill: tone || '#eefaf1', stroke: '#d8cdb4', 'stroke-width': 3 });
    S(gg, 'path', { d: 'M-34 46 Q-34 4 -14 -2 H14 Q34 4 34 46 Z', fill: '#2f4d5a' });
    S(gg, 'rect', { x: -7, y: -6, width: 14, height: 22, rx: 5, fill: '#eec9aa' });
    S(gg, 'ellipse', { cx: 0, cy: -20, rx: 19, ry: 22, fill: '#f6d9bc' });
    S(gg, 'path', { d: 'M-19 -24 Q-19 -50 0 -50 Q19 -50 19 -24 Q12 -34 0 -34 Q-12 -34 -19 -24 Z', fill: '#fbfaf3', stroke: '#ddd6c4', 'stroke-width': 1.6 });
    S(gg, 'ellipse', { cx: 0, cy: -30, rx: 22, ry: 8, fill: '#fbfaf3', stroke: '#ddd6c4', 'stroke-width': 1.6 });
    S(gg, 'path', { d: 'M-13 -8 Q0 6 13 -8 Q12 12 0 16 Q-12 12 -13 -8 Z', fill: '#e6e3da' });
    S(gg, 'ellipse', { cx: -7, cy: -22, rx: 2.6, ry: 3.4, fill: '#3b2a20' });
    S(gg, 'ellipse', { cx: 7, cy: -22, rx: 2.6, ry: 3.4, fill: '#3b2a20' });
    text(gg, 0, 74, label || '', 14, '#6d5330', 900);
    at(gg, x, y, s); return gg;
  }
  /* نیمکت‌های مجلس */
  function seats(sv, x, y, cols, rows, gap) {
    var gg = g(sv);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      S(gg, 'rect', { x: c * (gap || 30), y: r * 26, width: 22, height: 16, rx: 4, fill: r % 2 ? '#dce9f5' : '#e7f0f8', stroke: '#c2d3e4', 'stroke-width': 1.4 });
    }
    at(gg, x, y); return gg;
  }
  function podium(sv, x, y, s) {
    var gg = g(sv); s = s || 1;
    S(gg, 'path', { d: 'M-18,44 L-22,0 L22,0 L18,44 Z', fill: '#cbb08b', stroke: '#a98a5f', 'stroke-width': 2 });
    S(gg, 'rect', { x: -30, y: -8, width: 60, height: 10, rx: 4, fill: '#e6d2b3', stroke: '#a98a5f', 'stroke-width': 1.6 });
    at(gg, x, y, s); return gg;
  }
  function file(sv, x, y, col) {
    var gg = g(sv);
    S(gg, 'rect', { x: -18, y: -12, width: 36, height: 24, rx: 3, fill: col || '#eef4fb', stroke: '#c2cfdd', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -18, y: -12, width: 8, height: 24, rx: 2, fill: col || '#dce9f5' });
    at(gg, x, y); return gg;
  }
  function news(sv, x, y, s) {
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -46, y: -34, width: 92, height: 68, rx: 4, fill: '#fdfbf3', stroke: '#d8cdb4', 'stroke-width': 2 });
    S(gg, 'rect', { x: -36, y: -24, width: 72, height: 10, rx: 2, fill: '#e8dcc2' });
    for (var i = 0; i < 3; i++) S(gg, 'rect', { x: -36, y: -8 + i * 12, width: i === 1 ? 50 : 72, height: 5, rx: 2.5, fill: '#dfd7c6' });
    S(gg, 'rect', { x: -36, y: 28, width: 30, height: 4, rx: 2, fill: '#cfc5b1' });
    at(gg, x, y, s); return gg;
  }
  function searchbar(sv, x, y, w) {
    var c = g(sv), r = K.rr(sv, -w / 2, -18, w, 36, 18, '#ffffff', '#cfd8e4', 2);
    c.appendChild(r);
    S(c, 'circle', { cx: w / 2 - 30, cy: -2, r: 8, fill: 'none', stroke: '#8fa3b8', 'stroke-width': 2.6 });
    S(c, 'line', { x1: w / 2 - 24, y1: 4, x2: w / 2 - 18, y2: 10, stroke: '#8fa3b8', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
    text(c, -18, 0, 'رئیس‌جمهور · وزیر آموزش و پرورش', 14, '#5b6b7c', 800);
    at(c, x, y); return c;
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
    var t1 = card(sv, 300, 128, 470, 74, '#fdfdfb', '#e2ddd2');
    text(t1, 0, -8, 'درس ۱۱ · مطالعات اجتماعی پنجم', 18, '#8a6a34', 900);
    text(t1, 0, 21, 'قوای سه‌گانه', 26, C.ink, 900);
    var rowsData = [['۱', 'چرا حکومت سه قوّه دارد؟'], ['۲', 'رهبر و رهبری جامعه'], ['۳', 'مقننه، مجریه، قضائیه'], ['۴', 'فعالیت‌های کتاب']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 208 + i * 50, 396, 42, '#ffffff', '#e8e2d4', 1.5);
      text(c, -150, 0, r[0], 16, '#b98b3f', 900);
      text(c, 22, 0, r[1], 17, C.ink, 800);
      return c;
    });
    var trio = [['مقننه', '#eef4fb', '#2f4f8a'], ['مجریه', '#fff6e5', '#8a5a12'], ['قضائیه', '#eefaf1', '#1c6045']];
    var boxes = trio.map(function (t, i) { return orgbox(sv, 190 + i * 190, 438, 160, 42, t[0], t[1], t[2], 15); });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(t1, 300, 128, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 16, P(1, .1 + i * .12, .7)); });
      boxes.forEach(function (b, i) { up(b, 12, P(2, .08 + i * .14, .6)); });
      op(t1, P(2, .1, .4));
    };
  };

  /* ── ۲. سه قوّه و نظارت رهبری ── */
  A.threebranches = function (sv) {
    bg(sv, '#f8f9fc');
    var top = orgbox(sv, 380, 128, 180, 46, 'مقام رهبری', '#fde8ef', '#a8446a', 17);
    var q = [
      orgbox(sv, 150, 254, 190, 54, 'قوّهٔ مقننه', '#eef4fb', '#2f4f8a', 16),
      orgbox(sv, 380, 254, 190, 54, 'قوّهٔ مجریه', '#fff6e5', '#8a5a12', 16),
      orgbox(sv, 610, 254, 190, 54, 'قوّهٔ قضائیه', '#eefaf1', '#1c6045', 16)
    ];
    var sub = [
      chip(sv, 150, 312, 'قانون‌گذاری', '#ffffff', '#4a4a4a', 13),
      chip(sv, 380, 312, 'اجرای قانون', '#ffffff', '#4a4a4a', 13),
      chip(sv, 610, 312, 'نظارت بر اجرا', '#ffffff', '#4a4a4a', 13)
    ];
    var l1 = arrow(sv, 316, 158, 190, 226, '#c9b7a0', 2.4), l2 = arrow(sv, 380, 158, 380, 226, '#c9b7a0', 2.4), l3 = arrow(sv, 444, 158, 570, 226, '#c9b7a0', 2.4);
    var note = card(sv, 380, 400, 600, 56, '#fffdf6', '#e8dcc2', 1.5);
    text(note, 0, -10, 'نظارت و هدایت', 13, '#8a6a34', 800);
    text(note, 0, 13, 'رهبری بر همهٔ فعّالیت‌های سه قوّه نظارت دارد', 14, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(top, 380, 128, P(0, .05, .7));
      [l1, l2, l3].forEach(function (l) { op(l, P(0, .3, .5)); });
      q.forEach(function (b, i) { up(b, 14, P(0, .34 + i * .08, .6)); });
      sub.forEach(function (c, i) { op(c, P(1, .2 + i * .12, .5)); });
      up(note, 12, P(1, .5, .6));
    };
  };

  /* ── ۳. رهبر و صفات او ── */
  A.leader = function (sv) {
    bg(sv, '#f7faf8');
    var head = card(sv, 300, 116, 420, 52, '#eefaf1', '#bfe0cb');
    text(head, 0, 0, 'رهبر جامعهٔ اسلامی', 19, '#1c6045', 900);
    var def = card(sv, 300, 194, 520, 58, '#ffffff', '#e2ddd2', 1.5);
    text(def, 0, 0, 'فقیهی که از مسائل زمان آگاهی داشته باشد', 15, C.ink, 800);
    var traits = [['عالم', '#eef4fb', '#2f4f8a'], ['عادل', '#fff6e5', '#8a5a12'], ['شجاع', '#fbeef1', '#a8446a'], ['پیرو دستورهای اسلام', '#eefaf1', '#1c6045'], ['آگاه از اوضاع جامعه', '#f0eefb', '#4b3f8a']];
    var chips = traits.map(function (tr, i) { return chip(sv, 190 + (i % 3) * 180, 286 + Math.floor(i / 3) * 58, tr[0], tr[1], tr[2], 13); });
    var tail = card(sv, 380, 420, 560, 48, '#fffdf6', '#e8dcc2', 1.4);
    text(tail, 0, 0, 'نمونهٔ یک مسلمان کامل در رفتار و تصمیم‌ها', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 116, P(0, .05, .7));
      up(def, 12, P(0, .3, .6));
      chips.forEach(function (c, i) { up(c, 10, P(1, .06 + i * .13, .55)); });
      up(tail, 10, P(2, .12, .6));
    };
  };

  /* ── ۴. دو رهبر انقلاب ── */
  A.leaders = function (sv) {
    bg(sv, '#fbf9f6');
    var line = K.rr(sv, 90, 258, 580, 6, 3, '#e2d7c2');
    var m1 = medallion(sv, 230, 210, .92, '#eefaf1', 'امام خمینی');
    var m2 = medallion(sv, 530, 210, .92, '#eef4fb', 'آیت‌الله خامنه‌ای');
    var d1 = chip(sv, 230, 320, 'رهبر انقلاب از ۱۳۵۷', '#fff6e5', '#8a5a12', 13);
    var d2 = chip(sv, 530, 320, 'رهبری از ۱۳۶۸', '#eef4fb', '#2f4f8a', 13);
    var dot1 = S(sv, 'circle', { cx: 230, cy: 261, r: 7, fill: '#b98b3f' });
    var dot2 = S(sv, 'circle', { cx: 530, cy: 261, r: 7, fill: '#7aa7d9' });
    var tail = card(sv, 380, 400, 620, 58, '#ffffff', '#e8e2d4', 1.5);
    text(tail, 0, -10, 'دو دورهٔ رهبری', 13, '#8a6a34', 800);
    text(tail, 0, 13, 'امام خمینی انقلاب را به پیروزی رساند؛ پس از رحلت ایشان در ۱۳۶۸ رهبری ادامه یافت', 13, C.ink, 750);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(line, P(0, .06, .5));
      pop(m1, 230, 210, P(0, .16, .7));
      pop(m2, 530, 210, P(1, .06, .7));
      op(dot1, P(0, .4, .4)); op(dot2, P(1, .3, .4));
      up(d1, 8, P(0, .5, .5)); up(d2, 8, P(2, .1, .5));
      up(tail, 10, P(2, .3, .6));
    };
  };

  /* ── ۵. قوّهٔ مقننه ── */
  A.legislative = function (sv) {
    bg(sv, '#f8f9fc');
    var need = card(sv, 150, 168, 210, 92, '#fff7e6', '#ecd9b4');
    text(need, 0, -16, 'نیاز گروه', 13, '#8a5a12', 800);
    text(need, 0, 12, 'قانون و مقرّرات', 15, C.ink, 900);
    var law = card(sv, 380, 168, 180, 92, '#eef4fb', '#c9d8ea');
    text(law, 0, -16, 'قوّهٔ مقننه', 13, '#2f4f8a', 800);
    text(law, 0, 12, 'قانون‌گذاری', 15, C.ink, 900);
    var maj = card(sv, 610, 168, 210, 92, '#eefaf1', '#bfe0cb');
    text(maj, 0, -16, 'مجلس شورای اسلامی', 12, '#1c6045', 800);
    text(maj, 0, 12, 'نمایندگان مردم', 15, C.ink, 900);
    var a1 = arrow(sv, 262, 214, 284, 214, '#b98b3f', 2.6), a2 = arrow(sv, 476, 214, 499, 214, '#b98b3f', 2.6);
    var ex = [['بودجهٔ آموزش و پرورش', '#eef4fb', '#2f4f8a'], ['مدّت سربازی', '#fff6e5', '#8a5a12'], ['قانون‌های اقتصاد', '#eefaf1', '#1c6045']];
    var exs = ex.map(function (e, i) { return chip(sv, 210 + i * 180, 316, e[0], e[1], e[2], 13); });
    var tail = card(sv, 380, 396, 620, 56, '#fffdf6', '#e8dcc2', 1.5);
    text(tail, 0, -9, 'هر چهار سال یک‌بار', 13, '#8a6a34', 800);
    text(tail, 0, 14, 'نمایندگان مجلس با رأی مردم انتخاب می‌شوند', 14, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      up(need, 12, P(0, .06, .6));
      op(a1, P(0, .3, .4));
      up(law, 12, P(0, .34, .6));
      op(a2, P(0, .5, .4));
      up(maj, 12, P(0, .56, .6));
      exs.forEach(function (c, i) { up(c, 10, P(2, .06 + i * .14, .55)); });
      up(tail, 10, P(3, .1, .6));
    };
  };

  /* ── ۶. مجلس و رأی مردم ── */
  A.parliament = function (sv) {
    bg(sv, '#f8fbf9');
    var hall = K.rr(sv, 60, 132, 620, 214, 20, '#f4f7fb', '#dbe4ee', 2);
    var st = seats(sv, 110, 158, 17, 4, 32);
    var speaker = person(sv, { s: .42, shirt: '#3d5a80', man: true }); speaker.set(0, { x: 380, y: 262 });
    var pod = podium(sv, 380, 284, 1.35);
    var votes = [tick(sv, 200, 372, .9), tick(sv, 300, 372, .9), tick(sv, 380, 372, .9), tick(sv, 470, 372, .9), tick(sv, 570, 372, .9)];
    var note = card(sv, 380, 372, 0.1, 0.1, '#fff', '#fff', 0);
    var tail = card(sv, 380, 428, 560, 50, '#ffffff', '#e8e2d4', 1.4);
    text(tail, 0, 0, 'قانون از دل رأی و نظر مردم بیرون می‌آید', 14, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(hall, P(0, .05, .7));
      op(st, P(0, .2, .6));
      op(speaker.g, P(1, .06, .5)); speaker.set(t, { x: 380, y: 262 + Math.sin(t * 2) * 1.5, talk: true, arm: -26 });
      pop(pod, 380, 284, P(0, .36, .6));
      votes.forEach(function (v, i) { op(v, P(1, .2 + i * .1, .4)); });
      up(tail, 10, P(2, .12, .6));
    };
  };

  /* ── ۷. قوّهٔ مجریه ── */
  A.executive = function (sv) {
    bg(sv, '#fbf9f3');
    var gov = orgbox(sv, 380, 132, 190, 48, 'دولت', '#fff7e6', '#8a5a12', 17);
    var p = orgbox(sv, 230, 236, 190, 50, 'رئیس‌جمهور', '#eef4fb', '#2f4f8a', 15);
    var m = orgbox(sv, 530, 236, 190, 50, 'هیئت وزیران', '#eefaf1', '#1c6045', 15);
    var l1 = arrow(sv, 330, 162, 250, 206, '#c9b7a0', 2.4), l2 = arrow(sv, 430, 162, 510, 206, '#c9b7a0', 2.4);
    var sub = [chip(sv, 230, 292, 'با رأی مردم، هر چهار سال', '#ffffff', '#4a4a4a', 12), chip(sv, 530, 292, 'هر وزیر مسئول یک بخش', '#ffffff', '#4a4a4a', 12)];
    var works = [['جادّه و پل', '#eef4fb'], ['بیمارستان', '#fbeef1'], ['مدرسه', '#eefaf1'], ['صادرات و واردات', '#fff6e5'], ['روابط خارجی', '#f0eefb'], ['امنیت مردم', '#f3f4f6']];
    var ws = works.map(function (w, i) { return chip(sv, 130 + (i % 3) * 250, 356 + Math.floor(i / 3) * 52, w[0], w[1], '#3a3a3a', 13); });
    var tail = card(sv, 380, 452, 560, 42, '#ffffff', '#e8e2d4', 1.2);
    text(tail, 0, 0, 'قوّهٔ مجریه قانون را اجرا می‌کند و رفاه مردم را می‌سازد', 13, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(gov, 380, 132, P(0, .05, .7));
      [l1, l2].forEach(function (l) { op(l, P(0, .3, .4)); });
      pop(p, 230, 236, P(0, .34, .6)); pop(m, 530, 236, P(0, .46, .6));
      sub.forEach(function (c, i) { op(c, P(1, .2 + i * .1, .4)); });
      ws.forEach(function (c, i) { up(c, 10, P(3, .06 + (i % 3) * .12, .5)); });
      up(tail, 8, P(3, .5, .5));
    };
  };

  /* ── ۸. جلسهٔ وزیران و کارهای دولت ── */
  A.ministers = function (sv) {
    bg(sv, '#f8f9fc');
    var room = K.rr(sv, 46, 140, 320, 216, 18, '#fdfaf3', '#e8ddc6', 2);
    var table = K.rr(sv, 76, 236, 260, 74, 22, '#e9d8b4', '#cbb08b', 2);
    var around = [person(sv, { s: .34, shirt: '#3d5a80', man: true }), person(sv, { s: .34, shirt: '#5b6b7c', man: true }), person(sv, { s: .34, shirt: '#2f7d5c', man: true })];
    var road = K.rr(sv, 394, 140, 320, 216, 18, '#f4f7fb', '#dbe4ee', 2);
    var strip = K.rr(sv, 414, 250, 280, 34, 12, '#b9c0c8');
    var dash = S(sv, 'line', { x1: 424, y1: 267, x2: 684, y2: 267, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '12 12' });
    var roller = g(sv);
    S(roller, 'rect', { x: -26, y: -13, width: 52, height: 26, rx: 5, fill: '#e0a63f', stroke: '#c08b32', 'stroke-width': 1.6 });
    [[-15, 15], [15, 15]].forEach(function (w) { S(roller, 'circle', { cx: w[0], cy: w[1], r: 9, fill: '#3a3a3a' }); });
    at(roller, 516, 232, 1.15);
    var worker = person(sv, { s: .4, shirt: '#e0a63f', man: true }); worker.set(0, { x: 616, y: 276 });
    var t1 = chip(sv, 206, 322, 'جلسهٔ رئیس‌جمهور و وزیران', '#ffffff', '#6d5330', 12);
    var t2 = chip(sv, 554, 322, 'جادّه‌سازی دولت', '#ffffff', '#6d5330', 12);
    var tail = card(sv, 380, 408, 600, 54, '#fffdf6', '#e8dcc2', 1.4);
    text(tail, 0, -9, 'هر وزارتخانه', 13, '#8a6a34', 800);
    text(tail, 0, 13, 'بخشی از کارهای دولت را به عهده دارد و همه با هم هماهنگ می‌شوند', 13, C.ink, 780);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(room, P(0, .05, .7)); op(road, P(1, .06, .7));
      op(table, P(0, .2, .5));
      around.forEach(function (k, i) { op(k.g, P(0, .3 + i * .1, .4)); k.set(t, { x: 138 + i * 96, y: 214, talk: i === 1 }); });
      op(strip, P(1, .2, .5)); op(dash, P(1, .34, .5));
      pop(roller, 516, 232, P(1, .4, .5));
      op(worker.g, P(1, .5, .5)); worker.set(t, { x: 616, y: 276 + Math.sin(t * 2) * 1.5, arm: -18 });
      up(t1, 8, P(0, .5, .5)); up(t2, 8, P(1, .6, .5));
      up(tail, 10, P(2, .14, .6));
    };
  };

  /* ── ۹. قوّهٔ قضائیه ── */
  A.judiciary = function (sv) {
    bg(sv, '#f7faf9');
    var sc = scale(sv, 220, 172, 1.25, '#b98b3f');
    var head = card(sv, 480, 150, 380, 58, '#eefaf1', '#bfe0cb');
    text(head, 0, 0, 'نظارت بر اجرای درست قانون', 15, '#1c6045', 900);
    var def = card(sv, 480, 224, 380, 58, '#eef4fb', '#c9d8ea');
    text(def, 0, 0, 'رسیدگی به تخلف‌ها', 15, '#2f4f8a', 900);
    var def2 = card(sv, 480, 298, 380, 58, '#fff7e6', '#ecd9b4');
    text(def2, 0, 0, 'رسیدگی به اختلاف و شکایت مردم', 14, '#8a5a12', 900);
    var tail = card(sv, 380, 404, 620, 56, '#ffffff', '#e8e2d4', 1.4);
    text(tail, 0, -9, 'دادگاه‌ها و دادسراها', 13, '#6d5330', 800);
    text(tail, 0, 14, 'بدون رسیدگی، قانون فقط روی کاغذ می‌ماند', 14, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(sc, 220, 172, P(0, .05, .7));
      sc.setAttribute('transform', 'translate(220,172) scale(1.25) rotate(' + (Math.sin(t * .8) * 3).toFixed(1) + ')');
      up(head, 12, P(0, .22, .6)); up(def, 12, P(0, .4, .6)); up(def2, 12, P(1, .1, .6));
      up(tail, 10, P(2, .16, .6));
    };
  };

  /* ── ۱۰. دادگاه‌ها و دادسراها ── */
  A.courts = function (sv) {
    bg(sv, '#fbf9f6');
    var bench = K.rr(sv, 56, 226, 300, 118, 18, '#e9d8b4', '#cbb08b', 2);
    var judge = person(sv, { s: .5, shirt: '#3d3f4a', man: true }); judge.set(0, { x: 150, y: 244 });
    var gavel = g(sv);
    S(gavel, 'rect', { x: -18, y: -6, width: 36, height: 12, rx: 4, fill: '#a9713f' });
    S(gavel, 'rect', { x: -4, y: 4, width: 8, height: 22, rx: 3, fill: '#8d5b33' });
    at(gavel, 288, 250);
    var judgeLab = chip(sv, 150, 316, 'قاضی', '#ffffff', '#6d5330', 13);
    var desk = K.rr(sv, 430, 268, 250, 16, 8, '#d9c8a3');
    var files = [file(sv, 486, 250, '#eef4fb'), file(sv, 520, 242, '#fbeef1'), file(sv, 554, 250, '#eefaf1'), file(sv, 520, 264, '#fff6e5')];
    var fileLab = chip(sv, 555, 306, 'پرونده‌ها', '#ffffff', '#6d5330', 13);
    var parties = [person(sv, { s: .46, shirt: '#7aa7d9' }), person(sv, { s: .46, shirt: '#8a8f98', man: true })];
    var q = chip(sv, 380, 156, 'هر پرونده، یک اختلاف', '#fff6e5', '#8a5a12', 14);
    var tail = card(sv, 380, 446, 600, 46, '#ffffff', '#e8e2d4', 1.4);
    text(tail, 0, 0, 'قاضی به گفته‌های هر دو طرف گوش می‌دهد', 14, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(bench, P(0, .05, .7));
      op(judge.g, P(0, .2, .5)); judge.set(t, { x: 150, y: 244 + Math.sin(t * 2) * 1.4, look: -4 });
      pop(gavel, 288, 250, P(0, .34, .5));
      gavel.setAttribute('transform', 'translate(288,250) rotate(' + (Math.sin(t * 3) * 7).toFixed(1) + ')');
      op(judgeLab, P(0, .48, .4));
      op(desk, P(1, .06, .5));
      files.forEach(function (f, i) { pop(f, 486 + (i === 1 || i === 3 ? 34 : 0) + (i === 2 ? 68 : 0), 250 - (i === 1 ? 8 : 0) + (i === 3 ? 14 : 0), P(1, .16 + i * .1, .45)); });
      op(fileLab, P(1, .4, .4));
      parties.forEach(function (p, i) { op(p.g, P(2, .1 + i * .16, .45)); p.set(t, { x: 470 + i * 96, y: 372, arm: 10 }); });
      up(q, 8, P(0, .6, .4));
      up(tail, 10, P(2, .6, .6));
    };
  };

  /* ── ۱۱. فعالیت ۳؛ جست‌وجوی مسئولان ── */
  A.activity3 = function (sv) {
    bg(sv, '#f7fafc');
    var bar = searchbar(sv, 380, 138, 520);
    var ok1 = card(sv, 210, 236, 250, 88, '#eefaf1', '#bfe0cb');
    text(ok1, 0, -18, 'پایگاه رسمی دولت', 14, '#1c6045', 900);
    text(ok1, 0, 8, 'منبع مورد اعتماد', 12, '#3a5a4a', 700);
    var ok2 = card(sv, 550, 236, 250, 88, '#eefaf1', '#bfe0cb');
    text(ok2, 0, -18, 'وزارت آموزش و پرورش', 13, '#1c6045', 900);
    text(ok2, 0, 8, 'منبع مورد اعتماد', 12, '#3a5a4a', 700);
    var bad = dashbox(sv, 380, 352, 330, 62, 'خبر بدون منبع ✗', '#a35555');
    var t1 = tick(sv, 300, 216, .85), t2 = tick(sv, 640, 216, .85);
    var note = card(sv, 380, 446, 600, 40, '#ffffff', '#e8e2d4', 1.2);
    text(note, 0, 0, 'نام مسئولان تغییر می‌کند؛ پیش از باور، منبع رسمی را ببین', 13, C.ink, 780);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(bar, 380, 138, P(0, .05, .6));
      pop(ok1, 210, 236, P(0, .2, .6)); pop(ok2, 550, 236, P(0, .32, .6));
      op(t1, P(0, .46, .4)); op(t2, P(0, .52, .4));
      pop(bad, 380, 352, P(1, .1, .6));
      up(note, 8, P(2, .16, .6));
    };
  };

  /* ── ۱۲. فعالیت ۴ و ۵؛ خبر و کاربرگه ── */
  A.activity45 = function (sv) {
    bg(sv, '#fbf8f0');
    var np = news(sv, 180, 210, 1.5);
    var rowsData = [['مقننه', 'قانون می‌نویسد', '#eef4fb', '#2f4f8a'], ['مجریه', 'قانون را اجرا می‌کند', '#fff6e5', '#8a5a12'], ['قضائیه', 'بر اجرا نظارت می‌کند', '#eefaf1', '#1c6045']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 520, 168 + i * 72, 340, 56, '#ffffff', '#e8e2d4', 1.5);
      chip(sv, 520 - 170 + 44, 168 + i * 72, r[0], r[2], r[3], 12);
      text(c, 48, 0, r[1], 14, C.ink, 780);
      return c;
    });
    var head = chip(sv, 520, 116, 'کاربرگهٔ ۹ · کارهای سه قوّه', '#fff6e5', '#8a5a12', 13);
    var q = chip(sv, 180, 300, 'خبر روزنامه', '#ffffff', '#6d5330', 13);
    var tail = card(sv, 380, 420, 620, 54, '#ffffff', '#e8e2d4', 1.4);
    text(tail, 0, -9, 'از هر خبر بپرس', 13, '#8a6a34', 800);
    text(tail, 0, 13, 'موضوع چیست؟ کدام قوّه کار کرده؟ نتیجه چه بوده؟', 13, C.ink, 780);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(np, 180, 210, P(0, .06, .7));
      op(q, P(0, .4, .5));
      pop(head, 520, 116, P(1, .05, .6));
      rows.forEach(function (c, i) { up(c, 12, P(2, .06 + i * .14, .6)); });
      up(tail, 10, P(3, .12, .6));
    };
  };

  /* ── ۱۳. جمع‌بندی ── */
  A.recap = function (sv) {
    bg(sv, '#fbf8f0');
    var head = card(sv, 300, 104, 360, 52, '#fff6e5', '#e8d3ac');
    text(head, 0, 0, 'جمع‌بندی درس ۱۱', 21, '#8a5a12', 900);
    var rowsData = [
      ['سه قوّه', 'تقسیم کار برای انجام درست وظایف حکومت'],
      ['رهبری', 'نظارت و هدایت سه قوّه؛ فقیه آگاه و عادل'],
      ['مقننه', 'مجلس شورای اسلامی، انتخاب هر چهار سال'],
      ['مجریه', 'دولت: رئیس‌جمهور و وزیران، اجرای قانون'],
      ['قضائیه', 'دادگاه‌ها و رسیدگی به شکایت مردم']
    ];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 172 + i * 52, 520, 44, '#ffffff', '#e8e2d4', 1.5);
      chip(sv, 300 - 260 + 56, 172 + i * 52, r[0], '#eefaf1', '#1c6045', 12);
      text(c, 70, 0, r[1], 13.5, C.ink, 760);
      return c;
    });
    var sig = card(sv, 300, 448, 360, 38, '#fdfaf3', '#e6dcc8', 1.2);
    text(sig, 0, 0, 'آموزگار: مهدی شریفیان', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 104, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 14, P(i < 4 ? 1 : 3, .06 + (i % 4) * .1, .6)); });
      rows.forEach(function (r) { op(r, P(4, .1, .5)); });
      op(sig, P(4, .3, .6));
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
