/*
 * Film: کشور ما چگونه اداره می‌شود؟ — پایهٔ پنجم مطالعات اجتماعی (درس ۱۰)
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
    var t1 = card(sv, 300, 132, 470, 76, '#fdfdfb', '#e2ddd2');
    text(t1, 0, -8, 'درس ۱۰ · مطالعات اجتماعی پنجم', 18, '#8a6a34', 900);
    text(t1, 0, 22, 'کشور ما چگونه اداره می‌شود؟', 24, C.ink, 900);
    var rowsData = [['۱', 'اردو، قانون و سرپرست'], ['۲', 'نقش‌ها و وظایف در اردو'], ['۳', 'حکومت و وظایف آن'], ['۴', 'جمهوری اسلامی و سه قوّه']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 214 + i * 50, 396, 42, '#ffffff', '#e8e2d4', 1.5);
      text(c, -150, 0, r[0], 16, '#b98b3f', 900);
      text(c, 22, 0, r[1], 17, C.ink, 800);
      return c;
    });
    var ground = K.rr(sv, 40, 444, 680, 44, 18, K.grad(sv, [['#e8f3e4', 0], ['#dcebd8', 1]], { vertical: 1 }));
    var tnt = tent(sv, 120, 438, .8);
    var tr1 = tree(sv, 66, 448, .7), tr2 = tree(sv, 196, 448, .55, true);
    var kids = [person(sv, { s: .42, shirt: '#7aa7d9' }), person(sv, { s: .42, shirt: '#d98b8b' }), person(sv, { s: .42, shirt: '#8fbf9a' })];
    kids.forEach(function (k, i) { k.set(0, { x: 250 + i * 46, y: 452 }); });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(t1, 300, 132, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 16, P(1, .1 + i * .12, .7)); });
      op(ground, P(1, .12, .5));
      op(tr1, P(1, .2, .4)); op(tr2, P(1, .26, .4));
      pop(tnt, 120, 438, P(2, .1, .7));
      kids.forEach(function (k, i) { op(k.g, P(2, .3 + i * .1, .4)); k.set(t, { x: 250 + i * 46 + Math.sin(t * .8 + i) * 3, y: 452 - Math.abs(Math.sin(t * 2.2 + i)) * 4, arm: 14 }); });
      rows.forEach(function (r) { op(r, P(2, .12, .5)); });
    };
  };

  /* ── ۲. اردو و مقرّرات ── */
  A.camprules = function (sv) {
    bg(sv, '#f8fbf7');
    var ground = K.rr(sv, 26, 372, 708, 106, 26, K.grad(sv, [['#e9f4e4', 0], ['#d9e9d3', 1]], { vertical: 1 }));
    var river = S(sv, 'path', { d: 'M26 452 C150 436 250 470 380 452 C500 436 610 468 734 448', fill: 'none', stroke: '#bfe0ef', 'stroke-width': 20, 'stroke-linecap': 'round' });
    var river2 = S(sv, 'path', { d: 'M40 452 C150 438 250 468 380 452 C500 438 610 466 724 450', fill: 'none', stroke: '#e8f6fc', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '14 16' });
    var ldg = lodge(sv, 176, 348, .92);
    var tnt = tent(sv, 306, 366, .85);
    var tr1 = tree(sv, 402, 372, .75), tr2 = tree(sv, 452, 380, .55, true);
    var kids = [person(sv, { s: .46, shirt: '#7aa7d9' }), person(sv, { s: .46, shirt: '#d98b8b', scarf: '#efd3e0' }), person(sv, { s: .46, shirt: '#8fbf9a' })];
    var rules = [['ساعت خواب و بیداری', '#eef4fb', '#2f4f8a'], ['ساعت غذا خوردن', '#fff6e5', '#8a5a12'], ['دور نشدن از گروه', '#eefaf1', '#1c6045']];
    var cards = rules.map(function (r, i) {
      var c = card(sv, 210, 150 + i * 62, 300, 48, r[1], '#e2ddd2', 1.5);
      text(c, 0, 0, r[0], 16, r[2], 900);
      return c;
    });
    var head = chip(sv, 210, 104, 'مقرّرات اردو', '#ffffff', '#6d5330', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(ground, P(0, .04, .5)); op(river, P(0, .12, .6)); op(river2, P(0, .26, .6));
      pop(ldg, 176, 348, P(0, .18, .7)); pop(tnt, 306, 366, P(0, .3, .7));
      op(tr1, P(1, .06, .5)); op(tr2, P(1, .14, .5));
      kids.forEach(function (k, i) {
        op(k.g, P(1, .2 + i * .12, .5));
        k.set(t, { x: 540 + i * 58, y: 384 + Math.sin(t * 1.6 + i) * 2, arm: 12 + Math.sin(t * 2 + i) * 6 });
      });
      pop(head, 210, 104, P(2, .04, .6));
      cards.forEach(function (c, i) { up(c, 12, P(2, .1 + i * .18, .6)); });
    };
  };

  /* ── ۳. نقش‌ها و وظایف در اردو ── */
  A.roles = function (sv) {
    bg(sv, '#f8f9fc');
    var top = orgbox(sv, 380, 118, 176, 46, 'مدیر مدرسه', '#fde8ef', '#a8446a', 17);
    var l1 = orgbox(sv, 150, 246, 200, 52, 'نوشتن قوانین اردو', '#eef4fb', '#2f4f8a', 14);
    var l2 = orgbox(sv, 380, 246, 190, 52, 'امور اجرایی اردو', '#fff6e5', '#8a5a12', 14);
    var l3 = orgbox(sv, 610, 246, 200, 52, 'رسیدگی و حفظ ایمنی', '#eefaf1', '#1c6045', 14);
    var s1 = chip(sv, 150, 308, 'معاونان و دانش‌آموزان', '#ffffff', '#4a4a4a', 12);
    var s2 = chip(sv, 380, 308, 'آقای احمدی و نماینده', '#ffffff', '#4a4a4a', 12);
    var s3 = chip(sv, 610, 308, 'آقای علوی و آقای ناصری', '#ffffff', '#4a4a4a', 12);
    var lines = [arrow(sv, 302, 150, 190, 218, '#c9b7a0', 2.4), arrow(sv, 380, 150, 380, 218, '#c9b7a0', 2.4), arrow(sv, 458, 150, 570, 218, '#c9b7a0', 2.4)];
    var down = [arrow(sv, 150, 276, 150, 292, '#cfd6df', 2), arrow(sv, 380, 276, 380, 292, '#cfd6df', 2), arrow(sv, 610, 276, 610, 292, '#cfd6df', 2)];
    var tail = card(sv, 380, 384, 560, 56, '#fffdf6', '#e8dcc2', 1.6);
    text(tail, 0, -9, 'کارهای دانش‌آموزان', 13, '#8a6a34', 800);
    text(tail, 0, 14, 'حضور و غیاب · توزیع خوراکی · جمع‌کردن زباله', 15, C.ink, 800);
    var box = [l1, l2, l3], sub = [s1, s2, s3];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(top, 380, 118, P(0, .06, .7));
      lines.forEach(function (l) { op(l, P(0, .3, .5)); });
      box.forEach(function (b, i) { up(b, 14, P(1, .06 + i * .12, .6)); });
      sub.forEach(function (b, i) { op(b, P(1, .3 + i * .1, .4)); });
      down.forEach(function (l) { op(l, P(1, .4, .4)); });
      up(tail, 14, P(3, .1, .7));
    };
  };

  /* ── ۴. فعالیت ۱؛ اگر مدیر نبود ── */
  A.campmissing = function (sv) {
    bg(sv, '#fdf8f8');
    var empty = dashbox(sv, 380, 132, 190, 48, 'مدیر ندارد!', '#a35555');
    var probs = [['بی‌برنامه', 'ساعت خواب و غذا معلوم نیست'], ['بی‌سرپرست', 'کسی جای بچّه‌ها را نمی‌شمارد'], ['بی‌ایمنی', 'زخمی را کسی رسیدگی نمی‌کند']];
    var rows = probs.map(function (p, i) {
      var c = card(sv, 344, 226 + i * 62, 400, 52, '#ffffff', '#e8dede', 1.5);
      text(c, 44, 0, p[1], 13.5, '#6b4a4a', 750);
      return c;
    });
    var tags = probs.map(function (p, i) { return chip(sv, 66, 226 + i * 62, p[0], '#fbeaea', '#a35555', 13); });
    var kids = [person(sv, { s: .44, shirt: '#d98b8b' }), person(sv, { s: .44, shirt: '#7aa7d9' }), person(sv, { s: .44, shirt: '#c8b07a' })];
    var base = [[612, 322], [666, 404], [520, 432]];
    kids.forEach(function (k, i) { k.set(0, { x: base[i][0], y: base[i][1] }); });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(empty, 380, 132, P(0, .06, .7));
      rows.forEach(function (r, i) { up(r, 14, P(2, .06 + i * .16, .6)); });
      tags.forEach(function (r, i) { op(r, P(2, .12 + i * .16, .4)); });
      kids.forEach(function (k, i) {
        op(k.g, P(1, .1 + i * .14, .5));
        var ran = cl((t - 3) / 12);
        k.set(t, { x: base[i][0] + Math.sin(t * .7 + i * 2) * (14 + ran * 26), y: base[i][1] + Math.cos(t * .55 + i) * 10, look: Math.sin(t + i) * 10 });
      });
    };
  };

  /* ── ۵. از اردو به حکومت ── */
  A.government = function (sv) {
    bg(sv, '#f7fafc');
    var small = card(sv, 150, 226, 210, 128, '#eef4fb', '#c9d8ea');
    text(small, 0, -44, 'یک گروه', 15, '#2f4f8a', 900);
    var kids = [person(sv, { s: .38, shirt: '#7aa7d9' }), person(sv, { s: .38, shirt: '#d98b8b' })];
    var big = card(sv, 610, 226, 210, 128, '#eefaf1', '#bfe0cb');
    text(big, 0, -44, 'یک کشور', 15, '#1c6045', 900);
    var gov = orgbox(sv, 610, 264, 156, 44, 'حکومت', '#ffffff', '#1c6045', 16);
    var ar = arrow(sv, 262, 250, 498, 250, '#b98b3f', 3);
    var def = card(sv, 380, 372, 620, 74, '#fffdf6', '#e8dcc2', 1.6);
    text(def, 0, -11, 'حکومت', 14, '#8a6a34', 900);
    text(def, 0, 14, 'افرادی که ادارهٔ امور مردم یک کشور را به عهده می‌گیرند', 15, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(small, 150, 226, P(0, .06, .7));
      kids.forEach(function (k, i) {
        op(k.g, P(0, .1 + i * .1, .4));
        k.set(t, { x: 118 + i * 56, y: 262 + Math.sin(t * 2 + i) * 2, arm: 12 });
      });
      pop(big, 610, 226, P(0, .3, .7));
      op(ar, P(1, .06, .6));
      pop(gov, 610, 264, P(1, .3, .7));
      up(def, 14, P(2, .12, .7));
    };
  };

  /* ── ۶. وظایف حکومت ── */
  A.duties = function (sv) {
    bg(sv, '#fbf9f3');
    var head = card(sv, 380, 112, 320, 50, '#fff6e5', '#e8d3ac');
    text(head, 0, 0, 'مهم‌ترین وظایف حکومت', 18, '#8a5a12', 900);
    var rowsData = [
      ['۱', 'وضع قوانین و مقرّرات', '#eef4fb', '#2f4f8a'],
      ['۲', 'تأمین رفاه، بهداشت و آموزش', '#fff6e5', '#8a5a12'],
      ['۳', 'رسیدگی به شکایت‌ها', '#eefaf1', '#1c6045'],
      ['۴', 'حفظ امنیت', '#fbeef1', '#a8446a'],
      ['۵', 'دفاع از کشور', '#f0eefb', '#4b3f8a']
    ];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 182 + i * 54, 480, 44, '#ffffff', '#e8e2d4', 1.4);
      chip(sv, 62, 182 + i * 54, r[0], r[2], r[3], 15);
      text(c, 26, 0, r[1], 16, C.ink, 800);
      return c;
    });
    var marks = [tick(sv, 604, 182, .8), tick(sv, 604, 236, .8), tick(sv, 604, 290, .8), tick(sv, 604, 344, .8), tick(sv, 604, 398, .8)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 112, P(0, .05, .7));
      rows.forEach(function (r, i) { up(r, 14, P(i < 4 ? 1 : 3, .08 + (i % 4) * .14, .6)); });
      marks.forEach(function (m, i) { op(m, P(i < 4 ? 1 : 3, .3 + (i % 4) * .14, .4)); });
    };
  };

  /* ── ۷. فعالیت ۲؛ شباهت اردو و حکومت ── */
  A.similar = function (sv) {
    bg(sv, '#f8fbf9');
    var h1 = chip(sv, 190, 120, 'در اردو', '#fff6e5', '#8a5a12', 17);
    var h2 = chip(sv, 570, 120, 'در حکومت', '#eef4fb', '#2f4f8a', 17);
    var pairs = [['مدیر و معاونان قانون نوشتند', 'قانون‌گذاری برای جامعه'], ['به اختلاف‌ها رسیدگی شد', 'رسیدگی به شکایت‌ها'], ['مسئول ایمنی از بچّه‌ها مراقبت کرد', 'حفظ امنیت مردم']];
    var left = pairs.map(function (p, i) { return card(sv, 190, 200 + i * 78, 300, 58, '#fffdf4', '#e8dcc2', 1.5); });
    var right = pairs.map(function (p, i) { return card(sv, 570, 200 + i * 78, 300, 58, '#f4f9ff', '#cfdcec', 1.5); });
    left.forEach(function (c, i) { text(c, 0, 0, pairs[i][0], 14, '#6d5330', 800); });
    right.forEach(function (c, i) { text(c, 0, 0, pairs[i][1], 14, '#2f4f8a', 800); });
    var arms = pairs.map(function (p, i) { return arrow(sv, 346, 200 + i * 78, 414, 200 + i * 78, '#b3c4b8', 2.6); });
    var tail = card(sv, 380, 442, 520, 46, '#ffffff', '#e8e2d4', 1.4);
    text(tail, 0, 0, 'همان کارها، یک‌بار در گروه کوچک و یک‌بار در کشور', 14, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(h1, 190, 120, P(0, .05, .7)); pop(h2, 570, 120, P(0, .16, .7));
      left.forEach(function (c, i) { up(c, 12, P(1, .06 + i * .16, .6)); });
      arms.forEach(function (a, i) { op(a, P(2, .06 + i * .16, .5)); });
      right.forEach(function (c, i) { up(c, 12, P(2, .22 + i * .16, .6)); });
      up(tail, 12, P(3, .12, .7));
    };
  };

  /* ── ۸. حکومت در کشور ما ── */
  A.republic = function (sv) {
    bg(sv, '#f7faf8');
    var title = card(sv, 380, 126, 330, 54, '#eefaf1', '#bfe0cb');
    text(title, 0, 0, 'جمهوری اسلامی', 21, '#1c6045', 900);
    var def = card(sv, 380, 220, 600, 62, '#ffffff', '#e2ddd2', 1.5);
    text(def, 0, -10, 'قوانین اسلامی اجرا می‌شود', 15, C.ink, 800);
    text(def, 0, 14, 'و مردم در ادارهٔ کشور و انتخاب افراد شایسته نقش دارند', 14, '#4a4a4a', 750);
    var bx = ballot(sv, 200, 322, 1.15);
    var bk = book(sv, 386, 322, 1.15);
    var pr = person(sv, { s: .58, shirt: '#2f7d5c' }); pr.set(0, { x: 566, y: 344 });
    var labels = [chip(sv, 200, 396, 'صندوق رأی', '#ffffff', '#4a4a4a', 13), chip(sv, 386, 396, 'قانون اساسی', '#ffffff', '#4a4a4a', 13), chip(sv, 566, 396, 'انتخاب افراد شایسته', '#ffffff', '#4a4a4a', 12)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(title, 380, 126, P(0, .05, .7));
      up(def, 14, P(1, .1, .7));
      pop(bx, 200, 322, P(2, .06, .6)); pop(bk, 386, 322, P(2, .2, .6));
      op(pr.g, P(2, .34, .5)); pr.set(t, { x: 566, y: 344 + Math.sin(t * 2) * 2, arm: -30, talk: true });
      labels.forEach(function (c, i) { up(c, 10, P(3, .08 + i * .14, .5)); });
    };
  };

  /* ── ۹. انقلاب و پایان پهلوی ── */
  A.revolution = function (sv) {
    bg(sv, '#fbf9f6');
    var line = K.rr(sv, 80, 268, 600, 6, 3, '#e2d7c2');
    var d1 = orgbox(sv, 190, 266, 150, 44, 'سال ۱۳۵۷', '#fff6e5', '#8a5a12', 16);
    var d2 = orgbox(sv, 570, 266, 150, 44, 'پس از انقلاب', '#eefaf1', '#1c6045', 15);
    var crown = g(sv);
    poly(crown, '-24,10 24,10 18,-2 12,4 6,-6 0,4 -6,-6 -12,4 -18,-2', '#c08b32');
    S(crown, 'rect', { x: -26, y: 12, width: 52, height: 7, rx: 3, fill: '#a5762a' });
    at(crown, 190, 210);
    var cross = g(sv);
    S(cross, 'circle', { cx: 0, cy: 0, r: 34, fill: 'none', stroke: '#c0392b', 'stroke-width': 4, opacity: .8 });
    S(cross, 'line', { x1: -24, y1: -24, x2: 24, y2: 24, stroke: '#c0392b', 'stroke-width': 4, 'stroke-linecap': 'round' });
    S(cross, 'line', { x1: 24, y1: -24, x2: -24, y2: 24, stroke: '#c0392b', 'stroke-width': 4, 'stroke-linecap': 'round' });
    at(cross, 190, 210);
    var people = [person(sv, { s: .5, shirt: '#7aa7d9' }), person(sv, { s: .5, shirt: '#d98b8b' }), person(sv, { s: .5, shirt: '#c8b07a' }), person(sv, { s: .5, shirt: '#8fbf9a' })];
    people.forEach(function (p, i) { p.set(0, { x: 470 + i * 62, y: 392 }); });
    var lab = chip(sv, 190, 330, 'حکومت پهلوی سرنگون شد', '#fbeaea', '#a35555', 14);
    var lab2 = chip(sv, 570, 330, 'مردم آن را انتخاب نکرده بودند', '#ffffff', '#4a4a4a', 13);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(line, P(0, .06, .5));
      pop(d1, 190, 266, P(0, .16, .6)); pop(d2, 570, 266, P(0, .34, .6));
      pop(crown, 190, 210, P(1, .08, .6));
      op(cross, P(1, .5, .5));
      pop(lab, 190, 330, P(1, .66, .5));
      people.forEach(function (p, i) { op(p.g, P(2, .08 + i * .1, .4)); p.set(t, { x: 470 + i * 62, y: 392 + Math.sin(t * 2.4 + i) * 3, arm: 16 * Math.sin(t * 3 + i) }); });
      op(lab2, P(2, .34, .5));
    };
  };

  /* ── ۱۰. همه‌پرسی فروردین ۱۳۵۸ ── */
  A.referendum = function (sv) {
    bg(sv, '#f8fbf9');
    var bx = ballot(sv, 190, 316, 1.5);
    var bar = K.rr(sv, 350, 292, 340, 40, 20, '#eef4ef', '#d8e3da', 2);
    var fill = K.rr(sv, 0, 0, 340, 40, 20, K.grad(sv, [['#7fc49b', 0], ['#2f9e44', 1]]));
    var clip = g(sv, { 'clip-path': 'inset(0 0 0 0)' });
    fill.setAttribute('transform', 'translate(350,292)');
    var pct = card(sv, 520, 210, 150, 52, '#ffffff', '#cfe3d4', 1.4);
    text(pct, 0, 0, '۹۸٪ رأی آری', 18, '#1c6045', 900);
    var date = card(sv, 380, 372, 300, 52, '#fff6e5', '#e8d3ac', 1.4);
    text(date, 0, 0, '۱۲ فروردین ۱۳۵۸', 19, '#8a5a12', 900);
    var hands = [person(sv, { s: .46, shirt: '#7aa7d9' }), person(sv, { s: .46, shirt: '#d98b8b' })];
    hands.forEach(function (p, i) { p.set(0, { x: 96 + i * 0, y: 400 }); });
    var slips = [g(sv), g(sv)];
    slips.forEach(function (s2) { S(s2, 'rect', { x: -7, y: -9, width: 14, height: 18, rx: 2, fill: '#fdfdf7', stroke: '#c9bda0', 'stroke-width': 1.4 }); });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(bx, 190, 316, P(0, .06, .7));
      hands.forEach(function (p, i) { op(p.g, P(0, .2, .5)); p.set(t, { x: 96, y: 400 + Math.sin(t * 2) * 2, arm: -52 }); });
      op(bar, P(2, .06, .5));
      var k = cl((t - 14) / 8);
      pop(pct, 520, 210, P(2, .2, .6));
      fill.setAttribute('clip-path', '');
      fill.setAttribute('transform', 'translate(350,292) scale(' + (0.02 + .98 * k).toFixed(3) + ',1)');
      op(fill, P(2, .28, .3));
      pop(date, 380, 372, P(3, .06, .7));
    };
  };

  /* ── ۱۱. قانون اساسی ── */
  A.constitution = function (sv) {
    bg(sv, '#fbf9f3');
    var bk = book(sv, 230, 268, 2.1);
    var rowsData = [['مهم‌ترین قانون کشور', '#eefaf1', '#1c6045'], ['روش ادارهٔ کشور را مشخّص می‌کند', '#eef4fb', '#2f4f8a'], ['افراد شایسته آن را می‌نویسند', '#fff6e5', '#8a5a12']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 490, 168 + i * 70, 360, 56, r[1], r[2], 1.4);
      text(c, 16, 0, r[0], 14, '#3a3a3a', 800);
      return c;
    });
    var tail = card(sv, 380, 412, 560, 50, '#ffffff', '#e2ddd2', 1.4);
    text(tail, 0, 0, 'یک اشتباه در قانون اساسی به همهٔ قانون‌ها سرایت می‌کند', 14, C.ink, 800);
    var marks = [tick(sv, 306, 168, .8), tick(sv, 306, 238, .8), tick(sv, 306, 308, .8)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(bk, 230, 268, P(0, .06, .7));
      rows.forEach(function (c, i) { up(c, 12, P(1, .06 + i * .18, .6)); });
      marks.forEach(function (m, i) { op(m, P(1, .3 + i * .18, .4)); });
      up(tail, 12, P(3, .1, .7));
    };
  };

  /* ── ۱۲. رهبری و سه قوّه ── */
  A.branches = function (sv) {
    bg(sv, '#f8f9fc');
    var top = orgbox(sv, 380, 112, 180, 46, 'مقام رهبری', '#fde8ef', '#a8446a', 17);
    var q = [
      orgbox(sv, 150, 232, 190, 52, 'قوّهٔ مقننه', '#eef4fb', '#2f4f8a', 16),
      orgbox(sv, 380, 232, 190, 52, 'قوّهٔ مجریه', '#fff6e5', '#8a5a12', 16),
      orgbox(sv, 610, 232, 190, 52, 'قوّهٔ قضائیه', '#eefaf1', '#1c6045', 16)
    ];
    var s1 = chip(sv, 150, 288, 'مجلس و شورای نگهبان', '#ffffff', '#4a4a4a', 12);
    var s2 = chip(sv, 380, 288, 'رئیس‌جمهور و وزیران', '#ffffff', '#4a4a4a', 12);
    var s3 = chip(sv, 610, 288, 'دادگاه‌ها و دادسراها', '#ffffff', '#4a4a4a', 12);
    var l1 = arrow(sv, 316, 144, 190, 204, '#c9b7a0', 2.4), l2 = arrow(sv, 380, 144, 380, 204, '#c9b7a0', 2.4), l3 = arrow(sv, 444, 144, 570, 204, '#c9b7a0', 2.4);
    var band = g(sv);
    K.rr(band, -300, -26, 600, 52, 18, K.grad(sv, [['#fff2d9', 0], ['#f7e3ba', 1]]), '#e3cb96', 2);
    text(band, 0, 0, 'مردم', 20, '#8a5a12', 900);
    at(band, 380, 400);
    var up1 = arrow(sv, 380, 344, 380, 370, '#d9c39a', 2.4);
    var note = card(sv, 380, 452, 560, 42, '#ffffff', '#e8e2d4', 1.2);
    text(note, 0, 0, 'کارهای سه قوّه زیر نظر رهبری و با پشتوانهٔ مردم است', 13, C.ink, 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(top, 380, 112, P(0, .05, .7));
      [l1, l2, l3].forEach(function (l) { op(l, P(0, .3, .5)); });
      q.forEach(function (b, i) { up(b, 14, P(1, .05 + i * .1, .6)); });
      [s1, s2, s3].forEach(function (c, i) { op(c, P(1, .24 + i * .08, .4)); });
      pop(band, 380, 400, P(4, .06, .7));
      op(up1, P(4, .3, .4));
      up(note, 8, P(6, .1, .7));
      q.forEach(function (b, i) { op(b, P(i + 1, .5, .5)); });
    };
  };

  /* ── ۱۳. جمع‌بندی ── */
  A.recap = function (sv) {
    bg(sv, '#fbf8f0');
    var head = card(sv, 300, 108, 360, 52, '#fff6e5', '#e8d3ac');
    text(head, 0, 0, 'جمع‌بندی درس ۱۰', 21, '#8a5a12', 900);
    var rowsData = [
      ['اردو', 'قانون و سرپرست، گروه را سالم نگه می‌دارد'],
      ['حکومت', 'قانون، رفاه، رسیدگی، امنیت و دفاع'],
      ['جمهوری اسلامی', 'رأی آری مردم در ۱۲ فروردین ۱۳۵۸'],
      ['سه قوّه', 'مقننه، مجریه، قضائیه زیر نظر رهبری']
    ];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 178 + i * 54, 520, 46, '#ffffff', '#e8e2d4', 1.5);
      chip(sv, 300 - 260 + 58, 178 + i * 54, r[0], '#eefaf1', '#1c6045', 13);
      text(c, 74, 0, r[1], 14, C.ink, 750);
      return c;
    });
    var sig = card(sv, 300, 432, 360, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(sig, 0, 0, 'آموزگار: مهدی شریفیان', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 108, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 14, P(i < 4 ? 1 : 3, .06 + i * .1, .6)); });
      rows.forEach(function (r) { op(r, P(3, .1, .5)); });
      op(sig, P(4, .2, .6));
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
