/*
 * Film: راه‌ها و حمل و نقل — پایهٔ پنجم مطالعات اجتماعی (درس ۸)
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
    bg(sv, '#fbf7ee');
    var t1 = card(sv, 320, 148, 470, 78, '#fffdf7', '#e8dcc2');
    text(t1, 0, -8, 'درس ۸ · مطالعات اجتماعی پنجم', 19, '#8a6a34', 900);
    text(t1, 0, 22, 'راه‌ها و حمل و نقل', 26, C.ink, 900);
    var rowsData = [['۱', 'راه‌ها چه می‌کنند؟'], ['۲', 'سفر با مترو و اینترنت'], ['۳', 'صادرات، واردات و بازرگانی'], ['۴', 'ایمنی جاده']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 320, 236 + i * 52, 396, 44, '#ffffff', '#e8e2d4', 1.5);
      text(c, -150, 0, r[0], 17, '#b98b3f', 900);
      text(c, 22, 0, r[1], 18, C.ink, 800);
      return c;
    });
    var r1 = road(sv, 66, 446, 560, 446, '#9aa3ad');
    var car = g(sv);
    S(car, 'rect', { x: -20, y: -8, width: 40, height: 15, rx: 5, fill: '#2b6cb0' });
    S(car, 'rect', { x: -8, y: -14, width: 18, height: 9, rx: 4, fill: '#4a90c2' });
    [[-11, 8], [11, 8]].forEach(function (w) { S(car, 'circle', { cx: w[0], cy: w[1], r: 4.6, fill: '#2f3640' }); });
    at(car, 96, 438);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(t1, 320, 148, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 16, P(1, .1 + i * .12, .7)); });
      var k = cl((t - 6) / 22);
      op(r1, P(1, .1, .5));
      car.setAttribute('transform', 'translate(' + (96 + k * 420).toFixed(1) + ',438)');
      op(car, P(1, .2, .4));
      rows.forEach(function (r) { op(r, P(2, .12, .5)); });
    };
  };

  /* ── ۲. راه‌ها به چه کار می‌آیند؟ ── */
  A.roads = function (sv, cx) {
    bg(sv, '#f6f9f4');
    var art = bookArt(sv, cx);
    var hub = card(sv, 300, 140, 250, 56, '#eaf5ee', '#b6d3bd');
    text(hub, 0, 0, 'راه = پیوند مکان‌ها', 21, '#1c6045', 900);
    var spots = [[104, 254, 'خانه'], [300, 254, 'مدرسه'], [496, 254, 'بازار'], [148, 356, 'محل کار'], [452, 356, 'دیدار دوستان']];
    var nodes = spots.map(function (s, i) {
      var c = card(sv, s[0], s[1], 128, 48, i % 2 ? '#ffffff' : '#fdfaf2', '#e2ddd2', 1.5);
      text(c, 0, 0, s[2], 17, C.ink, 800);
      return c;
    });
    var pairs = [[[300, 140], [104, 254], 1], [[300, 140], [300, 254], 0], [[300, 140], [496, 254], 0],
      [[300, 254], [148, 356], 1], [[496, 254], [452, 356], 1]];
    var links = pairs.map(function (p) {
      var mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[0][1]) / 2 + (p[1][1] - p[0][1]) * .55;
      return path(sv, 'M' + p[0][0] + ' ' + (p[0][1] + 26) + ' Q' + mx + ' ' + my + ' ' + p[1][0] + ' ' + (p[1][1] - 26), '#bcc4cc', 8);
    });
    var tail = chip(sv, 300, 442, 'مدرسه · کار · خرید · سفر · دیدن اقوام', '#fff7e6', '#8a5a12', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(hub, 300, 140, P(0, .07, .8));
      var u = cl((t - 12) / 26);
      links.forEach(function (l, i) { op(l, P(1, .06 + i * .07, .5)); l.setAttribute('stroke-dashoffset', (1 - u) * 90); });
      nodes.forEach(function (n, i) { up(n, 18, P(2, .06 + i * .1, .6)); });
      op(tail, P(3, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۳. بی‌راه، هیچ‌جا به هم نمی‌رسد ── */
  A.network = function (sv, cx) {
    bg(sv, '#f7f7fb');
    var art = bookArt(sv, cx);
    var farm = card(sv, 118, 176, 132, 50, '#f1f8ec', '#b7d29a'); text(farm, 0, 0, 'مزرعه', 18, '#3f6b2a', 900);
    var market = card(sv, 470, 168, 132, 50, '#fdf3e7', '#e2c69b'); text(market, 0, 0, 'بازار', 18, '#8a5a12', 900);
    var work = card(sv, 132, 330, 148, 50, '#eef2fb', '#b9c8e2'); text(work, 0, 0, 'کارخانه', 18, '#2f4f8a', 900);
    var clinic = card(sv, 452, 336, 160, 50, '#fdeef3', '#e8bfd0'); text(clinic, 0, 0, 'درمانگاه', 18, '#8d3a5c', 900);
    var broken = path(sv, 'M190 200 C260 214 300 196 366 186', '#c94b4b', 6, '11 10');
    var cross = g(sv);
    S(cross, 'line', { x1: -11, y1: -11, x2: 11, y2: 11, stroke: '#c94b4b', 'stroke-width': 5, 'stroke-linecap': 'round' });
    S(cross, 'line', { x1: -11, y1: 11, x2: 11, y2: -11, stroke: '#c94b4b', 'stroke-width': 5, 'stroke-linecap': 'round' });
    at(cross, 278, 200); op(cross, 1);
    var okRoad = road(sv, 190, 200, 366, 186, '#8fb99a');
    var l2 = road(sv, 184, 330, 372, 344, '#8fb99a');
    var l3 = road(sv, 118, 208, 132, 300, '#8fb99a');
    var l4 = road(sv, 470, 198, 452, 306, '#8fb99a');
    var tail = card(sv, 300, 428, 470, 46, '#fff5f5', '#f0c2c2', 1.5);
    text(tail, 0, 0, 'کارخانه نمی‌رسد · بیمار درمانگاه نمی‌رسد', 17, '#a23636', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      [farm, market, work, clinic].forEach(function (n, i) { pop(n, [118, 470, 132, 452][i], [176, 168, 330, 336][i], P(0, .06 + i * .1, .7)); });
      op(broken, P(1, .05, .5)); op(cross, P(1, .2, .5));
      op(okRoad, P(2, .05, .6)); op(l2, P(2, .2, .6)); op(l3, P(2, .35, .6)); op(l4, P(2, .5, .6));
      op(broken, 1 - P(2, .1, .5)); op(cross, 1 - P(2, .15, .5));
      op(tail, P(3, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۴. پیش از اختراع اتومبیل ── */
  A.oldways = function (sv, cx) {
    bg(sv, '#fbf7ef');
    var art = bookArt(sv, cx);
    var head = card(sv, 300, 120, 430, 52, '#fff8ec', '#e6d3ae');
    text(head, 0, 0, 'سفر پیش از اتومبیل', 22, '#8a5a12', 900);
    var base = K.rr(sv, 60, 300, 620, 4, 2, '#e2d6bd');
    var items = [['اسب و قاطر', '#f6e3c5', '#8a5a12', 130], ['گاری و ارابه', '#efe6d6', '#6d5330', 265], ['کشتی بادبانی', '#e4eff8', '#2f5f8a', 400], ['پای پیاده', '#eaf6ee', '#2b6b46', 535]];
    var chips = items.map(function (it) {
      var c = card(sv, it[3], 232, 122, 52, it[1], '#e0d6c2', 1.6);
      text(c, 0, 0, it[0], 15, it[2], 800);
      return c;
    });
    function cart(x) {
      var gg = g(sv);
      S(gg, 'rect', { x: -20, y: -14, width: 40, height: 20, rx: 3, fill: '#e0c089', stroke: '#b98b3f', 'stroke-width': 2 });
      [[-12, 12], [12, 12]].forEach(function (w) { S(gg, 'circle', { cx: w[0], cy: w[1], r: 7, fill: 'none', stroke: '#8a6a34', 'stroke-width': 2.6 }); });
      S(gg, 'line', { x1: 20, y1: -6, x2: 34, y2: -14, stroke: '#8a6a34', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
      at(gg, x, 176); return gg;
    }
    function boat(x) {
      var gg = g(sv);
      S(gg, 'path', { d: 'M-24 6 L24 6 L16 18 L-16 18 Z', fill: '#cfe0ee', stroke: '#5a86a8', 'stroke-width': 2 });
      S(gg, 'path', { d: 'M0 4 L0 -18 L16 2 Z', fill: '#f2f7fb', stroke: '#5a86a8', 'stroke-width': 2 });
      at(gg, x, 176); return gg;
    }
    function walk(x) {
      var gg = g(sv);
      [[-10, 0], [2, 10], [-4, 20]].forEach(function (p, i) {
        S(gg, 'ellipse', { cx: p[0], cy: p[1] - 10, rx: 5, ry: 8, fill: '#9bb59f', transform: 'rotate(' + (i % 2 ? 18 : -12) + ' ' + p[0] + ' ' + (p[1] - 10) + ')' });
      });
      at(gg, x, 176); return gg;
    }
    var pics = [cart(265), boat(400), walk(535)];
    var slow = chip(sv, 205, 360, 'دیروز: روزها و هفته‌ها', '#fff2f2', '#a23636', 16);
    var fast = chip(sv, 430, 360, 'امروز: ساعت‌ها', '#eefaf1', '#1c6045', 16);
    var tail = card(sv, 300, 424, 480, 44, '#fffdf6', '#e8dcc2', 1.4);
    text(tail, 0, 0, 'بار کمتر · مسیر کندتر · خطر بیشتر', 16, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 120, P(0, .06, .8));
      op(base, P(1, .05, .5));
      chips.forEach(function (c, i) { up(c, 18, P(1, .1 + i * .1, .6)); });
      pics.forEach(function (p, i) { pop(p, [265, 400, 535][i], 176, P(1, .14 + i * .1, .5)); });
      op(slow, P(2, .08, .6)); op(fast, P(2, .24, .6));
      op(tail, P(2, .45, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۵. بیمار در روستای دور ── */
  A.rescue = function (sv, cx) {
    bg(sv, '#fdf6f6');
    var art = bookArt(sv, cx);
    var hills = poly(sv, '44,300 130,196 214,268 300,206 386,270 470,212 552,286 640,214 700,300', '#e4ecdb');
    var hill2 = poly(sv, '44,300 130,240 214,290 300,244 386,292 470,248 552,296 640,250 700,300', '#d5e1c9');
    var homes = [home(sv, 106, 264, 1.1), home(sv, 186, 272, .9), home(sv, 252, 262, 1)];
    var clinic = card(sv, 600, 240, 132, 56, '#fdeef3', '#e8bfd0');
    text(clinic, 0, -6, 'درمانگاه', 17, '#8d3a5c', 900);
    text(clinic, 0, 18, 'شهر نزدیک', 12, '#a0637a', 700);
    var oldWay = path(sv, 'M120 300 C220 336 320 322 420 306 C490 294 540 276 566 262', '#b08968', 5, '10 9');
    var stroller = g(sv);
    S(stroller, 'rect', { x: -22, y: -12, width: 44, height: 18, rx: 3, fill: '#e0c089', stroke: '#a9873f', 'stroke-width': 2 });
    [[-12, 10], [12, 10]].forEach(function (w) { S(stroller, 'circle', { cx: w[0], cy: w[1], r: 6, fill: 'none', stroke: '#8a6a34', 'stroke-width': 2.4 }); });
    at(stroller, 300, 316);
    var oldChip = chip(sv, 300, 366, 'اسب و گاری · ساعت‌ها راه', '#fff4e6', '#8a5a12', 15);
    var roadG = road(sv, 56, 424, 704, 424, '#9aa3ad');
    var amb = g(sv);
    S(amb, 'rect', { x: -34, y: -14, width: 62, height: 26, rx: 5, fill: '#fbfdff', stroke: '#c94b4b', 'stroke-width': 2 });
    S(amb, 'rect', { x: -10, y: -7, width: 15, height: 4.4, fill: '#c94b4b' }); S(amb, 'rect', { x: -5, y: -12, width: 4.4, height: 14, fill: '#c94b4b' });
    S(amb, 'rect', { x: 12, y: -8, width: 14, height: 10, rx: 2, fill: '#cfe2f3' });
    [[-20, 14], [20, 14]].forEach(function (w) { S(amb, 'circle', { cx: w[0], cy: w[1], r: 6, fill: '#2f3640' }); S(amb, 'circle', { cx: w[0], cy: w[1], r: 2.2, fill: '#cfd8dc' }); });
    at(amb, 180, 408);
    var heli = g(sv);
    S(heli, 'rect', { x: -24, y: -10, width: 48, height: 22, rx: 10, fill: '#e8f4ff', stroke: '#2f5f8a', 'stroke-width': 2.4 });
    S(heli, 'line', { x1: -38, y1: -20, x2: 38, y2: -20, stroke: '#2f5f8a', 'stroke-width': 4.4, 'stroke-linecap': 'round' });
    S(heli, 'line', { x1: 0, y1: -20, x2: 0, y2: -10, stroke: '#2f5f8a', 'stroke-width': 3 });
    S(heli, 'circle', { cx: -4, cy: 0, r: 4.4, fill: '#8fc0e0' });
    S(heli, 'line', { x1: -34, y1: 10, x2: 34, y2: 10, stroke: '#9db8cc', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
    at(heli, 566, 330);
    var newChip = chip(sv, 300, 470, 'آمبولانس و بالگرد · دقیقه‌ها', '#eefaf1', '#1c6045', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(hills, P(0, .05, .6)); op(hill2, P(0, .15, .6));
      homes.forEach(function (h, i) { pop(h, [106, 186, 252][i], [264, 272, 262][i], P(0, .2 + i * .08, .6)); });
      pop(clinic, 600, 240, P(0, .45, .7));
      op(oldWay, P(1, .06, .6)); op(stroller, P(1, .18, .5));
      var k1 = cl((t - 16) / 12);
      stroller.setAttribute('transform', 'translate(' + (220 + k1 * 240).toFixed(0) + ',' + (326 - k1 * 58).toFixed(0) + ')');
      op(oldChip, P(1, .35, .6));
      op(oldWay, 1 - P(2, .05, .5)); op(stroller, 1 - P(2, .05, .4));
      op(roadG, P(2, .1, .5));
      var k2 = cl((t - 26) / 16);
      op(amb, P(2, .2, .4)); amb.setAttribute('transform', 'translate(' + (150 + k2 * 380).toFixed(0) + ',408)');
      op(heli, P(3, .1, .5));
      heli.setAttribute('transform', 'translate(' + (500 + k2 * 120).toFixed(0) + ',' + (330 - Math.sin(t * 2) * 5).toFixed(1) + ')');
      op(newChip, P(3, .4, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۶. سفر به مریخ ── */
  A.space = function (sv, cx) {
    bg(sv, '#f2f5fb');
    var art = bookArt(sv, cx);
    [[110, 120, 2.2, '#cfd8e8'], [200, 78, 1.4, '#dfe6f2'], [640, 396, 2.6, '#cfd8e8'], [560, 92, 1.6, '#dfe6f2']].forEach(function (s) {
      S(sv, 'circle', { cx: s[0], cy: s[1], r: s[2], fill: s[3] });
    });
    var earth = g(sv); S(earth, 'circle', { cx: 0, cy: 0, r: 42, fill: '#bcd7f2' });
    S(earth, 'path', { d: 'M-26 -14 q16 -12 30 -2 q10 8 -4 14 q-18 8 -26 -12 Z', fill: '#7fb283' });
    at(earth, 112, 348);
    var mars = g(sv); S(mars, 'circle', { cx: 0, cy: 0, r: 34, fill: '#e0705a' });
    S(mars, 'circle', { cx: -10, cy: -6, r: 8, fill: '#c9563f' }); S(mars, 'circle', { cx: 9, cy: 10, r: 6, fill: '#c9563f' });
    at(mars, 626, 172);
    var arc = path(sv, 'M150 322 C280 190 430 118 592 168', '#8a93a8', 3.4, '8 9');
    var rocket = g(sv);
    S(rocket, 'path', { d: 'M0 -18 Q9 -4 9 10 L-9 10 Q-9 -4 0 -18 Z', fill: '#eef2f8', stroke: '#8a93a8', 'stroke-width': 2 });
    S(rocket, 'circle', { cx: 0, cy: -2, r: 3.4, fill: '#4a90c2' });
    poly(rocket, '-8,10 -4,20 0,10 4,20 8,10', '#f08c00');
    at(rocket, 150, 322);
    var chips = [['موشک بزرگ‌تر', 250, 256], ['سوخت و انرژی تازه', 390, 232], ['ایستگاه میانی', 520, 258]].map(function (c) {
      return chip(sv, c[1], c[2], c[0], '#fff7e6', '#8a5a12', 15);
    });
    var tail = card(sv, 300, 412, 470, 44, '#eef4fb', '#c9d8ea', 1.4);
    text(tail, 0, 0, 'اول راه ساخته می‌شود، بعد وسیله', 16, '#2f4f8a', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(earth, 112, 348, P(0, .06, .7)); pop(mars, 626, 172, P(0, .2, .7));
      op(arc, P(1, .05, .6));
      var k = cl((t - 16) / 24);
      op(rocket, P(1, .15, .4));
      rocket.setAttribute('transform', 'translate(' + (150 + k * 330).toFixed(1) + ',' + (322 - k * 128).toFixed(1) + ') rotate(' + (-24 + k * 6).toFixed(1) + ')');
      chips.forEach(function (c, i) { up(c, 12, P(2, .08 + i * .12, .6)); });
      op(tail, P(2, .5, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۷. مترو؛ قطار شهری ── */
  A.metro = function (sv, cx) {
    bg(sv, '#f5f8fa');
    var art = bookArt(sv, cx);
    var sky = K.rr(sv, 40, 96, 520, 120, 14, '#eef4fa');
    var bld = [];
    [['#c3d3e4', 84, 96], ['#b6c8db', 150, 82], ['#cad9e8', 214, 104], ['#bccddf', 288, 88], ['#cfdcea', 356, 98]].forEach(function (b) {
      var gg = g(sv);
      S(gg, 'rect', { x: b[1], y: 216 - b[2], width: 52, height: b[2], rx: 4, fill: b[0], stroke: '#b9c6d6', 'stroke-width': 1.2 });
      for (var r = 0; r < Math.floor((b[2] - 26) / 22); r++) {
        for (var c2 = 0; c2 < 2; c2++) {
          S(gg, 'rect', { x: b[1] + 10 + c2 * 20, y: 216 - b[2] + 14 + r * 22, width: 12, height: 12, rx: 2, fill: '#ffffff', opacity: .8 });
        }
      }
      bld.push(gg);
    });
    var roadTop = road(sv, 40, 230, 560, 230, '#a9b1ba');
    var cars = [0, 1, 2].map(function (i) {
      var c = g(sv);
      S(c, 'rect', { x: -13, y: -7, width: 26, height: 12, rx: 4, fill: ['#c0392b', '#2b6cb0', '#6d5330'][i] });
      S(c, 'rect', { x: -5, y: -12, width: 12, height: 6, rx: 3, fill: '#dbe6f0' });
      at(c, 110 + i * 140, 222); return c;
    });
    var ground = K.rr(sv, 40, 268, 520, 12, 4, '#cbbfa6');
    var tun = K.rr(sv, 40, 296, 520, 84, 16, K.grad(sv, [['#5b6472', 0], ['#3d4551', 1]], { vertical: 1 }), '#2f3742', 2);
    K.rr(sv, 52, 366, 496, 5, 2, '#c8ced6');
    text(K.rr(sv, 40, 296, 0, 0, 0, '#fff'), 0, 0, '', 1);
    var rail = road(sv, 56, 372, 544, 372, '#b0b8c1');
    var train = g(sv);
    S(train, 'rect', { x: -70, y: -25, width: 140, height: 44, rx: 12, fill: '#f2f6fa', stroke: '#7f8fa3', 'stroke-width': 2 });
    S(train, 'rect', { x: 12, y: -19, width: 46, height: 12, rx: 4, fill: '#4a90c2' });
    [-50, -24, 2].forEach(function (x) { S(train, 'rect', { x: x, y: -18, width: 20, height: 10, rx: 3, fill: '#bfd4e8' }); });
    S(train, 'rect', { x: -70, y: 12, width: 140, height: 5, rx: 2, fill: '#f08c00' });
    at(train, 180, 348);
    var level1 = card(sv, 300, 244, 92, 26, '#ffffff', '#dfe6ee', 1);
    text(level1, 0, 0, 'خیابان', 13, '#5b6472', 800);
    var level2 = card(sv, 300, 288, 118, 26, '#3d4551', '#2f3742', 1);
    text(level2, 0, 0, 'زیر زمین: مترو', 12, '#f2f6fa', 800);
    var chips = [['زیر زمین', 168, 100], ['بدون ترافیک', 318, 100], ['سرعت زیاد', 452, 100]].map(function (c, i) {
      return chip(sv, c[1], c[2], c[0], i === 1 ? '#eefaf1' : '#fff7e6', i === 1 ? '#1c6045' : '#8a5a12', 15);
    });
    var tail = card(sv, 300, 424, 500, 44, '#eefaf1', '#bfe0cb', 1.4);
    text(tail, 0, 0, 'مسافر بیشتر · خیابان خالی‌تر · هوای پاک‌تر', 16, '#1c6045', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(sky, P(0, .05, .5)); bld.forEach(function (b, i) { op(b, P(0, .1 + i * .06, .5)); });
      op(level1, P(0, .55, .4)); op(level2, P(1, .12, .4));
      op(roadTop, P(0, .4, .5));
      var k = cl((t - 12) / 30);
      cars.forEach(function (c, i) { op(c, P(0, .5, .4)); c.setAttribute('transform', 'translate(' + (100 + ((i * 150 + k * 150) % 380)).toFixed(0) + ',222)'); });
      op(ground, P(1, .05, .4)); op(tun, P(1, .15, .6)); op(rail, P(1, .3, .5));
      op(train, P(1, .35, .5)); train.setAttribute('transform', 'translate(' + (180 + k * 300).toFixed(0) + ',348)');
      chips.forEach(function (c, i) { up(c, 12, P(2, .06 + i * .12, .6)); });
      op(tail, P(2, .55, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۸. اینترنت و کاربرگهٔ ۷ ── */
  A.online = function (sv, cx) {
    bg(sv, '#f7f8f3');
    var art = bookArt(sv, cx);
    var screen = K.rr(sv, 56, 130, 330, 210, 14, '#fff', '#c9d2dd', 3);
    var bar = K.rr(sv, 56, 130, 330, 26, 12, '#e8eef6');
    [86, 104, 122].forEach(function (x) { S(sv, 'circle', { cx: x, cy: 143, r: 4, fill: '#b9c6d6' }); });
    var items = [['خرید اینترنتی', 112, 196, '#fff3e0', '#8a5a12'], ['پرداخت قبض', 224, 196, '#eef2fb', '#2f4f8a'], ['جلسهٔ آنلاین', 112, 276, '#fdeef3', '#8d3a5c'], ['آموزش مجازی', 224, 276, '#eaf7ef', '#2b6b46']];
    var cells = items.map(function (it) {
      var c = K.card(sv, sv, 96, 52, { fill: it[3], stroke: '#ded8c8', sw: 1.4, r: 12 });
      text(c, 0, 0, it[0], 14, it[4], 800); at(c, it[1], it[2]); return c;
    });
    var noTrip = card(sv, 552, 190, 200, 58, '#eefaf1', '#bfe0cb');
    text(noTrip, 0, -8, 'آمد و رفت کمتر', 17, '#1c6045', 900);
    text(noTrip, 0, 16, 'ترافیک و سوخت کمتر', 14, '#2b6b46', 700);
    var sheet = card(sv, 470, 320, 300, 132, '#fffdf7', '#e2d6bd', 2.4);
    text(sheet, 0, -42, 'کاربرگهٔ ۷', 18, '#8a5a12', 900);
    text(sheet, 0, -18, 'مسیر و وسیلهٔ رفت و آمد من', 13, '#6d5330', 700);
    var lines = [0, 1, 2].map(function (i) {
      return S(sheet, 'rect', { x: -120, y: -2 + i * 26, width: 240, height: 7, rx: 3, fill: '#efe6d2' });
    });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(screen, P(0, .05, .5)); op(bar, P(0, .1, .4));
      cells.forEach(function (c, i) { pop(c, items[i][1], items[i][2], P(1, .08 + i * .12, .6)); });
      pop(noTrip, 552, 190, P(2, .1, .7));
      pop(sheet, 470, 320, P(3, .08, .7)); lines.forEach(function (l, i) { op(l, P(3, .3 + i * .1, .4)); });
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۹. راه‌ها و رساندن کالاها ── */
  A.goods = function (sv, cx) {
    bg(sv, '#f8f6f1');
    var art = bookArt(sv, cx);
    var fac = factory(sv, 108, 196, 1.5);
    var wh = card(sv, 366, 176, 132, 54, '#f4f1e6', '#ddd2b8'); text(wh, 0, 0, 'انبار', 17, '#6d5330', 900);
    var whLink = path(sv, 'M382 206 L382 272', '#c9bda4', 3, '6 6');
    var sh = shop(sv, 612, 188, 1.5);
    var r1 = road(sv, 150, 276, 660, 276, '#9aa3ad');
    var truckA = truck(sv, 220, 262);
    var needs = [['راه مناسب', 118, 350], ['وسیلهٔ حمل', 258, 350], ['راننده و کارگر', 408, 350], ['بسته‌بندی', 548, 350]].map(function (c) {
      return chip(sv, c[1], c[2], c[0], '#fff', '#4a4a4a', 14);
    });
    var tail = card(sv, 300, 418, 460, 44, '#fff7e6', '#ecd9b4', 1.4);
    text(tail, 0, 0, 'بدون راه، کالا به فروشگاه نمی‌رسد', 16, '#8a5a12', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(fac, P(0, .05, .5)); pop(wh, 356, 176, P(0, .2, .7)); op(sh, P(0, .35, .5));
      op(r1, P(1, .05, .5)); op(whLink, P(1, .05, .4));
      var k = cl((t - 14) / 24);
      op(truckA, P(1, .2, .4)); truckA.setAttribute('transform', 'translate(' + (170 + k * 420).toFixed(0) + ',264)');
      needs.forEach(function (c, i) { up(c, 14, P(2, .06 + i * .12, .6)); });
      op(tail, P(3, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۰. صادرات، واردات و بازرگانی ── */
  A.trade = function (sv, cx) {
    bg(sv, '#f9f7f2');
    var art = bookArt(sv, cx);
    var a = card(sv, 150, 158, 210, 88, '#eaf7ef', '#bfe0cb');
    text(a, 0, -18, 'ناحیهٔ الف', 17, '#1c6045', 900);
    var a2 = chip(sv, 150, 196, 'تولید بیشتر از نیاز', '#ffffff', '#2b6b46', 13);
    var b = card(sv, 470, 158, 210, 88, '#fff4e6', '#e8cfa6');
    text(b, 0, -18, 'ناحیهٔ ب', 17, '#8a5a12', 900);
    var b2 = chip(sv, 470, 196, 'نیاز به آن کالا', '#ffffff', '#8a5a12', 13);
    var ex = arrow(sv, 262, 148, 356, 148, '#2b8a3e', 5);
    var im = arrow(sv, 356, 190, 262, 190, '#e8590c', 5);
    var lab1 = chip(sv, 309, 118, 'صادرات', '#eefaf1', '#1c6045', 15);
    var lab2 = chip(sv, 309, 220, 'واردات', '#fff4e6', '#8a5a12', 15);
    var money = card(sv, 300, 300, 300, 54, '#eef2fb', '#c9d8ea');
    text(money, 0, 0, 'بازرگانی = خرید و فروش کالا', 17, '#2f4f8a', 900);
    var tail = card(sv, 300, 402, 500, 44, '#fdfaf3', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'هر ناحیه کاری را می‌کند که در آن بهتر است', 16, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(a, 150, 158, P(0, .06, .7)); op(a2, P(0, .2, .5));
      pop(b, 470, 158, P(0, .35, .7)); op(b2, P(0, .5, .5));
      op(ex, P(1, .1, .6)); op(lab1, P(1, .25, .5));
      op(im, P(2, .1, .6)); op(lab2, P(2, .25, .5));
      pop(money, 300, 300, P(3, .1, .7));
      op(tail, P(4, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۱. چای و برنج گیلان؛ خرما و پسته ── */
  A.crops = function (sv, cx) {
    bg(sv, '#f8f8f2');
    var art = bookArt(sv, cx);
    var map = iranShape(sv, '#eaf3e6', '#a9c5a4');
    var gil = card(sv, 300, 126, 150, 42, '#eaf7ef', '#bfe0cb'); text(gil, 0, 0, 'گیلان', 15, '#1c6045', 900);
    var south = card(sv, 300, 396, 150, 42, '#fff4e6', '#e8cfa6'); text(south, 0, 0, 'جنوب و شرق', 14, '#8a5a12', 900);
    var tea = chip(sv, 226, 208, 'چای', '#eaf7ef', '#1c6045', 15);
    var rice = chip(sv, 384, 200, 'برنج', '#eefaf1', '#2b6b46', 15);
    var date = chip(sv, 180, 344, 'خرما', '#fdf3e7', '#8a5a12', 15);
    var pist = chip(sv, 418, 330, 'پسته و زعفران', '#fff7e6', '#8a5a12', 14);
    var note = card(sv, 300, 254, 214, 52, '#ffffff', '#e2ddd2', 1.4);
    text(note, 0, 0, 'خاک و آب و هوا', 16, C.ink, 800);
    var tail = card(sv, 616, 430, 220, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'هر ناحیه، محصول خودش', 14, '#6d5330', 800);
    var arrows = [arrow(sv, 292, 160, 244, 196, '#2b8a3e', 3), arrow(sv, 320, 158, 366, 188, '#2b8a3e', 3)].map(function (a) {
      a.setAttribute('opacity', 0); return a;
    });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(map, P(0, .05, .6)); pop(gil, 300, 126, P(0, .2, .7));
      op(tea, P(1, .08, .5)); op(rice, P(1, .22, .5)); arrows.forEach(function (a, i) { op(a, P(1, .35 + i * .1, .5)); });
      pop(note, 300, 254, P(1, .5, .7));
      pop(south, 300, 396, P(2, .08, .7));
      op(date, P(2, .2, .5)); op(pist, P(2, .35, .5));
      op(tail, P(3, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۲. بسته‌بندی و میوه‌های ناحیه ── */
  A.parcel = function (sv, cx) {
    bg(sv, '#faf7f0');
    var art = bookArt(sv, cx);
    var b1 = box(sv, 140, 196, 104, 88, '#f0c987');
    var b2 = box(sv, 140, 300, 84, 70, '#e7d6b4', '#b9a480');
    var tape = path(sv, 'M92 176 L92 216', '#b98b3f', 6);
    var lab = card(sv, 140, 116, 190, 44, '#ffffff', '#e2ddd2', 1.4);
    text(lab, 0, 0, 'کارخانهٔ سازنده', 15, C.ink, 800);
    var route = path(sv, 'M206 196 C300 210 360 250 420 300 C470 340 520 344 566 344', '#9aa3ad', 4, '9 9');
    var cities = [['کارخانه', 246, 208], ['شهر میانی', 396, 288], ['شهر ما', 566, 344]];
    var dots = cities.map(function (c) {
      var gg = g(sv); S(gg, 'circle', { cx: 0, cy: 0, r: 8, fill: '#c08b32' }); S(gg, 'circle', { cx: 0, cy: 0, r: 3.4, fill: '#fff' });
      at(gg, c[1], c[2]);
      var t = chip(sv, c[1], c[2] - 30, c[0], '#fff', '#6d5330', 13);
      return [gg, t];
    });
    var truckG = truck(sv, 330, 256, '#2b6b46');
    var tail = card(sv, 300, 428, 520, 44, '#fdfaf3', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'نام کارخانه · جادهٔ اصلی · فاصله · وسیلهٔ حمل', 15, '#6d5330', 800);
    var fruits = [['موز', 606, 150], ['آناناس', 606, 190]].map(function (f) {
      return chip(sv, f[1], f[2], f[0], '#fff4e6', '#8a5a12', 13);
    });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(lab, P(0, .05, .5)); up(b1, 14, P(0, .15, .6)); up(b2, 14, P(0, .3, .6)); op(tape, P(0, .4, .4));
      op(route, P(1, .05, .5));
      dots.forEach(function (d, i) { pop(d[0], cities[i][1], cities[i][2], P(1, .15 + i * .12, .6)); op(d[1], P(1, .2 + i * .12, .5)); });
      var k = cl((t - 32) / 22);
      op(truckG, P(2, .1, .4)); truckG.setAttribute('transform', 'translate(' + (250 + k * 280).toFixed(0) + ',' + (250 + k * 62).toFixed(0) + ')');
      op(tail, P(2, .3, .6));
      fruits.forEach(function (f, i) { up(f, 10, P(3, .1 + i * .15, .5)); });
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۳. سه دستهٔ راه‌ها ── */
  A.types = function (sv, cx) {
    bg(sv, '#f6f7f9');
    var art = bookArt(sv, cx);
    var head = card(sv, 300, 108, 420, 48, '#eef4fb', '#c9d8ea');
    text(head, 0, 0, 'راه‌ها و حمل و نقل', 20, '#2f4f8a', 900);
    var cols = [
      { x: 150, t: 'زمینی', bg: '#eefaf1', st: '#bfe0cb', ink: '#1c6045', sub: ['جادّه‌ای', 'راه‌آهن'] },
      { x: 380, t: 'هوایی', bg: '#eef4fb', st: '#c9d8ea', ink: '#2f4f8a', sub: ['هواپیما'] },
      { x: 610, t: 'آبی', bg: '#e8f4fa', st: '#bcdcea', ink: '#1c6e8a', sub: ['کشتی'] }
    ];
    var boxes = cols.map(function (c) {
      var b = card(sv, c.x, 206, 190, 92, c.bg, c.st);
      text(b, 0, -18, c.t, 20, c.ink, 900);
      return b;
    });
    var subs = [];
    cols.forEach(function (c, i) {
      c.sub.forEach(function (s, j) {
        subs.push(chip(sv, c.x + (c.sub.length > 1 ? (j ? 46 : -46) : 0), 286, s, '#ffffff', c.ink, 13));
      });
    });
    var rail = K.rr(sv, 66, 336, 560, 5, 2, '#b8c2cc');
    var train = g(sv);
    S(train, 'rect', { x: -60, y: -14, width: 120, height: 26, rx: 8, fill: '#eef3f7', stroke: '#7f8fa3', 'stroke-width': 2 });
    S(train, 'rect', { x: -52, y: -8, width: 96, height: 8, rx: 3, fill: '#bfd4e8' });
    at(train, 180, 326);
    var plane = g(sv);
    poly(plane, '0,-10 34,4 6,6 0,18 -6,6 -34,4', '#dfe8f2', '#7f8fa3', 2);
    at(plane, 520, 320);
    var tail = card(sv, 300, 416, 520, 44, '#fffdf7', '#e6dcc8', 1.4);
    text(tail, 0, 0, 'آزادراه: خط ضخیم‌تر و تعداد کمتر', 15, '#8a5a12', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 108, P(0, .06, .7));
      boxes.forEach(function (b, i) { pop(b, cols[i].x, 206, P(1, .08 + i * .14, .7)); });
      subs.forEach(function (s, i) { up(s, 12, P(2, .06 + i * .1, .5)); });
      var k = cl((t - 18) / 24);
      op(rail, P(2, .4, .4)); op(train, P(2, .45, .4));
      train.setAttribute('transform', 'translate(' + (150 + k * 240).toFixed(0) + ',326)');
      op(plane, P(3, .1, .5)); plane.setAttribute('transform', 'translate(' + (430 + k * 150).toFixed(0) + ',' + (320 - Math.sin(t * 1.6) * 6).toFixed(1) + ')');
      op(tail, P(4, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۴. ایمنی در جاده ── */
  A.safety = function (sv, cx) {
    bg(sv, '#fbf8f7');
    var art = bookArt(sv, cx);
    var dash = K.rr(sv, 60, 262, 480, 8, 4, '#e4ddd4');
    var car = g(sv);
    S(car, 'rect', { x: -56, y: -22, width: 112, height: 44, rx: 14, fill: '#2b6cb0' });
    S(car, 'path', { d: 'M-30 -22 q14 -20 30 -20 q16 0 30 20 Z', fill: '#4a90c2' });
    S(car, 'path', { d: 'M-22 -22 q10 -13 22 -13 q12 0 22 13 Z', fill: '#dbeaf6' });
    [[-32, 20], [32, 20]].forEach(function (w) { S(car, 'circle', { cx: w[0], cy: w[1], r: 11, fill: '#2f3640' }); S(car, 'circle', { cx: w[0], cy: w[1], r: 4.4, fill: '#cfd8dc' }); });
    var belt = path(sv, 'M-26 -12 L6 12', '#f08c00', 5);
    at(car, 200, 236);
    var spd = g(sv);
    S(spd, 'circle', { cx: 0, cy: 0, r: 34, fill: '#ffffff', stroke: '#c94b4b', 'stroke-width': 4 });
    [0, 1, 2, 3, 4].forEach(function (i) {
      var a = (-120 + i * 60) * Math.PI / 180;
      S(spd, 'line', { x1: Math.cos(a) * 22, y1: Math.sin(a) * 22, x2: Math.cos(a) * 29, y2: Math.sin(a) * 29, stroke: '#d9a3a3', 'stroke-width': 3, 'stroke-linecap': 'round' });
    });
    S(spd, 'circle', { cx: 0, cy: 0, r: 3.4, fill: '#c94b4b' });
    var needle = S(spd, 'line', { x1: 0, y1: 0, x2: -16, y2: 12, stroke: '#c94b4b', 'stroke-width': 4, 'stroke-linecap': 'round' });
    at(spd, 470, 158);
    var limit = chip(sv, 560, 158, 'سرعت مجاز', '#fff5f5', '#a23636', 14);
    var phone = g(sv);
    S(phone, 'rect', { x: -12, y: -20, width: 24, height: 40, rx: 5, fill: '#495057' });
    S(phone, 'rect', { x: -9, y: -15, width: 18, height: 26, rx: 2, fill: '#d0ebff' });
    at(phone, 470, 250);
    var no = g(sv);
    S(no, 'circle', { cx: 0, cy: 0, r: 24, fill: 'none', stroke: '#c94b4b', 'stroke-width': 5 });
    S(no, 'line', { x1: -17, y1: 17, x2: 17, y2: -17, stroke: '#c94b4b', 'stroke-width': 5, 'stroke-linecap': 'round' });
    at(no, 470, 250);
    var rows = [['کمربند برای همه', 128, 372], ['حواس جمع، بدون تلفن', 320, 372], ['سرعت مجاز', 500, 372]].map(function (r) {
      return chip(sv, r[1], r[2], r[0], '#fff', '#4a4a4a', 14);
    });
    var tail = card(sv, 300, 428, 470, 44, '#fff5f5', '#f0c2c2', 1.4);
    text(tail, 0, 0, 'سرعت زیاد نشانهٔ مهارت نیست', 16, '#a23636', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(dash, P(0, .05, .4)); pop(car, 200, 236, P(0, .12, .7)); op(belt, P(0, .4, .5));
      pop(spd, 470, 158, P(1, .08, .7)); op(limit, P(1, .3, .5));
      var k = cl((t - 16) / 20);
      needle.setAttribute('transform', 'rotate(' + (-120 + k * 150).toFixed(0) + ')');
      op(phone, P(2, .08, .5)); op(no, P(2, .3, .5));
      rows.forEach(function (r, i) { up(r, 12, P(3, .06 + i * .12, .6)); });
      op(tail, P(4, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۵. نقشهٔ راه‌های اصلی ایران ── */
  A.maproads = function (sv, cx) {
    bg(sv, '#f7f8f4');
    var art = bookArt(sv, cx);
    var map = iranShape(sv);
    var hubs = [['تبریز', 214, 162], ['مشهد', 428, 168], ['تهران', 306, 208], ['اصفهان', 320, 274], ['اهواز', 268, 318], ['شیراز', 344, 348], ['بندرعباس', 380, 396]];
    var roads = [['M214 162 C244 178 276 194 306 208', 4.6], ['M306 208 C344 190 390 172 428 168', 4.2],
      ['M306 208 C312 234 316 254 320 274', 4.4], ['M320 274 C300 292 282 306 268 318', 3.4],
      ['M320 274 C328 304 336 328 344 348', 4], ['M344 348 C356 372 370 386 380 396', 4.2],
      ['M214 162 C236 200 250 264 268 318', 2.8]];
    var paths = roads.map(function (r, i) {
      return path(sv, r[0], i === 6 ? '#b9c6a8' : '#c08b32', r[1], i === 6 ? '7 8' : '');
    });
    var dots = hubs.map(function (h) {
      var gg = g(sv); S(gg, 'circle', { cx: 0, cy: 0, r: 7, fill: '#17604f' }); S(gg, 'circle', { cx: 0, cy: 0, r: 2.8, fill: '#fff' });
      at(gg, h[1], h[2]);
      var t = chip(sv, h[1], h[2] - 26, h[0], '#ffffff', '#1f2a44', 12);
      return [gg, t];
    });
    var tail = card(sv, 300, 462, 520, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(tail, 0, 0, 'بیشتر راه‌ها از نواحی پرجمعیت می‌گذرند', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(map, P(0, .05, .6));
      paths.forEach(function (p, i) { op(p, P(0, .15 + i * .08, .5)); });
      dots.forEach(function (d, i) { pop(d[0], hubs[i][1], hubs[i][2], P(1, .05 + i * .1, .6)); op(d[1], P(1, .08 + i * .1, .5)); });
      op(tail, P(1, .5, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۶. جمع‌بندی ── */
  A.recap = function (sv) {
    bg(sv, '#fbf8f0');
    var head = card(sv, 300, 124, 420, 56, '#fff6e5', '#e8d3ac');
    text(head, 0, 0, 'جمع‌بندی درس ۸', 23, '#8a5a12', 900);
    var rowsData = [
      ['راه‌ها', 'مردم و کالاها را جابه‌جا و مکان‌ها را وصل می‌کنند'],
      ['سه دسته', 'زمینی (جادّه‌ای، راه‌آهن)، هوایی و آبی'],
      ['بازرگانی', 'صادرات، واردات و خرید و فروش کالا'],
      ['ایمنی', 'کمربند، سرعت مجاز و حواس جمع']
    ];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 300, 212 + i * 62, 520, 52, '#ffffff', '#e8e2d4', 1.5);
      var k = chip(sv, -214 + 46, 0, r[0], '#eefaf1', '#1c6045', 14);
      var t = text(c, 84, 0, r[1], 15, C.ink, 750);
      return [c, k, t];
    });
    var sig = card(sv, 300, 462, 380, 40, '#fdfaf3', '#e6dcc8', 1.2);
    text(sig, 0, 0, 'آموزگار: مهدی شریفیان', 14, '#6d5330', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 124, P(0, .05, .8));
      rows.forEach(function (r, i) {
        up(r[0], 14, P(1, .06 + i * .1, .6));
        op(r[1], P(1, .1 + i * .1, .5)); op(r[2], P(2, .04 + i * .08, .4));
      });
      op(sig, P(3, .15, .6));
    };
  };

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
        o.el.setAttribute('opacity', (.1 + .08 * (1 + Math.sin(t * .6 + o.p))) .toFixed(2));
      });
    };
  }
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
      var shift = 0, lastCue = cue.length - 1;
      return function (t, P, x) {
        if (art) art.set(cl(1 - (t - .5) / 1.7), x.clk);
        life(x && x.clk != null ? x.clk : t);
        return run(t, function (i, f, d) {
          var c = cue[Math.min(i + shift, Math.max(0, lastCue))];
          var ff = art ? Math.min(1, (f || 0) + .22) : f;
          return P(c == null ? i : c, ff, d);
        }, x);
      };
    };
  });

  return A;
});
