/*
 * Film: منابع آب ایران — پایهٔ پنجم مطالعات اجتماعی
 * هر توالی با P() به گفتار و seek همان جمله وصل است؛ حرکت‌های آزاد آرام و تزئینی‌اند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var A = {}, C = K.C, S = K.S, g = K.g, T = K.T, at = K.at, op = K.op,
      pop = K.pop, rise = K.rise, cl = K.cl, eo = K.eo, lerp = K.lerp;

  function bg(sv, tint) {
    K.rr(sv, 0, 0, 760, 528, 0, tint || '#f4fbfd');
    K.rr(sv, 18, 18, 724, 492, 24, '#ffffff', '#dfe9ec', 2);
    K.rr(sv, 35, 483, 690, 3, 2, '#e3ecee');
    [[61, 70, 7, '#8fd3e8'], [698, 75, 5, '#9ad9c0'], [680, 452, 7, '#f6c98a'], [79, 448, 4, '#a8c6ef']].forEach(function (p) {
      S(sv, 'circle', { cx: p[0], cy: p[1], r: p[2], fill: p[3], opacity: .55 });
    });
  }
  function text(p, x, y, value, size, fill, weight, more) {
    var o = Object.assign({ size: size || 22, fill: fill || C.ink, w: weight || 800 }, more || {});
    return T(p, x, y, value, o);
  }
  function card(sv, x, y, w, h, fill, stroke, sw) {
    var c = K.card(sv, sv, w, h, { fill: fill || '#fff', stroke: stroke || '#dbe7e9', sw: sw == null ? 2 : sw, r: 18 });
    at(c, x, y); return c;
  }
  function chip(sv, x, y, value, fill, ink, size) {
    var c = K.chip(sv, sv, value, { size: size || 17, bg: fill || '#fff', fill: ink || C.ink, stroke: '#dbe7e9', sw: 1, shadow: false });
    at(c, x, y); return c;
  }
  function path(sv, d, color, width, dash) {
    return S(sv, 'path', { d: d, fill: 'none', stroke: color || '#2d8fb3', 'stroke-width': width || 4,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash || '' });
  }
  function poly(sv, pts, fill, stroke, sw) {
    return S(sv, 'polygon', { points: pts, fill: fill, stroke: stroke || 'none', 'stroke-width': sw || 0 });
  }
  function dot(sv, x, y, r, fill, stroke) {
    return S(sv, 'circle', { cx: x, cy: y, r: r, fill: fill || '#2d8fb3', stroke: stroke || '#fff', 'stroke-width': 2 });
  }
  function storyArt(sv, cx, small) {
    var a = K.art(sv, cx.art || '', { small: small || { x: 592, y: 14, w: 150 } });
    a.set(0);   /* تختهٔ این درس تمام‌عرض است؛ عکس از آغاز کارت کوچک گوشه می‌ماند */
    return a;
  }
  function bookArt(sv, cx, id, small) {
    var a = K.art(sv, (cx.base || '') + 'img/' + id + '.jpg', { book: true, small: small || { x: 596, y: 12, w: 146 } });
    a.set(0);
    return a;
  }
  function shrink(a, t, P, i, x, f) {
    if (a) a.set(1 - P(i, f || 0, 1), x.clk);
  }
  function peak(sv, x, y, w, h, color, snow) {
    var gg = g(sv);
    poly(gg, (-w / 2) + ',0 0,' + (-h) + ' ' + (w / 2) + ',0', color || '#a7cfbf');
    if (snow !== false) poly(gg, (-w * .19) + ',' + (-h * .62) + ' 0,' + (-h) + ' ' + (w * .19) + ',' + (-h * .62) + ' ' + (w * .07) + ',' + (-h * .7) + ' 0,' + (-h * .6) + ' ' + (-w * .08) + ',' + (-h * .7), '#ffffff');
    at(gg, x, y); return gg;
  }
  function cloud(sv, x, y, s) {
    var gg = g(sv);
    [[-22, 4, 17], [0, -4, 21], [22, 3, 16]].forEach(function (c) { S(gg, 'circle', { cx: c[0], cy: c[1], r: c[2], fill: '#ffffff', stroke: '#cfe0e7', 'stroke-width': 2 }); });
    K.rr(gg, -34, 2, 68, 16, 8, '#ffffff', '#cfe0e7', 2);
    at(gg, x, y, s || 1); return gg;
  }
  function dropShape(sv, x, y, s, fill) {
    var d = g(sv);
    S(d, 'path', { d: 'M0 -16 C9 -5 14 2 14 9 A14 14 0 0 1 -14 9 C-14 2 -9 -5 0 -16 Z', fill: fill || '#4db3d9' });
    at(d, x, y, s || 1); return d;
  }
  function xmark(sv, x, y, col) {
    var d = g(sv);
    poly(d, '-11,-11 11,11 5,15 -15,0', col || '#e03131');
    poly(d, '-11,11 11,-11 15,-5 0,15', col || '#e03131');
    at(d, x, y); return d;
  }
  function checkMark(sv, x, y, col) {
    var d = g(sv);
    poly(d, '-13,1 -4,11 14,-13 8,-18 -4,0', col || '#2b8a3e');
    at(d, x, y); return d;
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

  A.intro = function (sv, cx) {
    bg(sv, '#eef8fb');
    var art = storyArt(sv, cx, { x: 548, y: 16, w: 192 });
    var title = card(sv, 372, 372, 470, 112, '#fff', '#a8d5e2');
    text(title, 0, -20, 'منابع آب ایران', 34, C.teal, 900);
    text(title, 0, 24, 'از باران و برف تا قنات و سد', 20, '#4d6773', 800);
    var snow = peak(sv, 150, 322, 176, 132, '#b6d6c8');
    var rv = path(sv, 'M150 210 C176 258 236 274 286 300 C338 328 392 348 470 356', '#3f9fc6', 9);
    var sea = S(sv, 'path', { d: 'M470 336 q40 0 62 20 q-30 24 -70 20 q-24 -18 8 -40 Z', fill: '#8fd3e8' });
    var clouds = [cloud(sv, 96, 128, .9), cloud(sv, 214, 104, .75)];
    var chips = [chip(sv, 120, 448, 'باران و برف', '#eaf6ff', '#1b5f85'), chip(sv, 258, 448, 'رود', '#e8f7ef', '#267449'), chip(sv, 366, 448, 'قنات', '#fff4d6', '#805900'), chip(sv, 470, 448, 'سد', '#f3f0ff', '#5f3dc4')];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(title, 372, 366, P(0, .15, .8));
      op(snow, P(1, .05, .8)); op(rv, P(1, .3, .8)); op(sea, P(1, .6, .5));
      clouds.forEach(function (c, i) { var q = P(1, .04 + i * .1, .6); op(c, q); at(c, 96 + i * 118, 128 - i * 24 + Math.sin(x.clk * .8 + i) * 3, i ? .75 : .9); });
      chips.forEach(function (c, i) { op(c, P(2, .04 + i * .12, .5)); });
    };
  };

  /* ── ۲. آب دریاها ── */
  A.salty_sea = function (sv, cx) {
    bg(sv, '#eef7fb');
    var art = storyArt(sv, cx, { x: 552, y: 16, w: 188 });
    var seaBox = card(sv, 214, 292, 448, 168, '#d9f0f9', '#8fc7dc');
    var waves = [];
    for (var r = 0; r < 3; r++) waves.push(path(seaBox, 'M-210 ' + (-44 + r * 40) + ' q34 -16 68 0 t68 0 t68 0 t68 0 t68 0 t68 0', '#4aa9c9', 4));
    var salt = [];
    for (var i = 0; i < 7; i++) salt.push(poly(sv, '-6,-6 6,-6 6,6 -6,6', '#ffffff', '#9db9c4', 1.5));
    var noUse = xmark(sv, 214, 292, '#d13b3b');
    var glass = g(sv);
    K.rr(glass, -22, -46, 44, 88, 8, '#ffffff', '#9ec9d8', 3);
    K.rr(glass, -18, -10, 36, 46, 4, '#bfe6f5');
    at(glass, 640, 300);
    var lblSea = chip(sv, 214, 380, 'شور، به کار نمی‌آید', '#ffe8e8', '#a52020', 16);
    var lblFresh = chip(sv, 640, 380, 'آب شیرین', '#e6f7ee', '#1f6b45', 16);
    var river = path(sv, 'M96 452 C168 428 232 448 300 436', '#3f9fc6', 7);
    var ground = S(sv, 'path', { d: 'M300 436 q46 -8 74 12 q-34 20 -74 12 Z', fill: '#a9dcea' });
    var gw = K.rr(sv, 96, 466, 0, 0, 0, 'none');
    var gwLayer = g(sv);
    K.rr(gwLayer, -110, -26, 220, 52, 12, '#dff2f8', '#7fb6cb', 2);
    dropShape(gwLayer, -78, -2, .8, '#3f9fc6'); dropShape(gwLayer, -30, -2, .8, '#3f9fc6'); dropShape(gwLayer, 18, -2, .8, '#3f9fc6');
    at(gwLayer, 190, 470);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(seaBox, 214, 292, P(0, .05, .8));
      waves.forEach(function (w, i) { op(w, P(0, .1 + i * .08, .6)); });
      salt.forEach(function (c, i) { op(c, P(0, .2 + i * .06, .4)); at(c, 70 + (i % 4) * 96, 268 + Math.floor(i / 4) * 44, 1); });
      op(noUse, P(1, .1, .5));
      op(lblSea, P(2, .05, .6));
      op(glass, P(3, .04, .7)); op(lblFresh, P(3, .2, .6));
      op(river, P(4, .05, .9)); op(ground, P(4, .5, .5));
      op(gwLayer, P(5, .04, .8));
    };
  };

  /* ── ۳. فعالیت ۱: یک روز بی‌آب ── */
  A.no_water_day = function (sv, cx) {
    bg(sv, '#f5f7fb');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var head = card(sv, 214, 330, 448, 66, '#fff', '#c9d6e3');
    text(head, 0, 0, 'اگر از شب تا صبح آب نباشد...', 21, C.teal, 900);
    var names = ['آشامیدن', 'پخت‌وپز', 'بهداشت', 'کشاورزی', 'مدرسه', 'کارخانه'];
    var cols = ['#e7f5ff', '#eaf7ef', '#fff4d6', '#f3f0ff', '#fff0f4', '#eef7fb'];
    var inks = ['#1b6c99', '#267449', '#805900', '#5f3dc4', '#a02c58', '#236a7d'];
    var items = [], xs = [];
    names.forEach(function (n, i) {
      var x = 118 + (i % 3) * 152, y = 208 + Math.floor(i / 3) * 96;
      xs.push([x, y]);
      var c = card(sv, x, y, 132, 76, cols[i], inks[i]);
      text(c, 0, -12, n, 16, inks[i], 900);
      var m = xmark(c, 44, -24, '#d13b3b'); items.push({ c: c, m: m });
    });
    var more = chip(sv, 214, 452, 'نمونه‌های دیگر هم درست است', '#fff8e6', '#8a6100', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 214, 330, P(0, .05, .8));
      items.forEach(function (o, i) {
        var q = P(2, .04 + i * .07, .5); pop(o.c, xs[i][0], xs[i][1], q);
        op(o.m, P(3, .04 + i * .06, .4));
      });
      op(more, P(4, .05, .6));
    };
  };

  /* ── ۴. فعالیت ۲: چرا کنار رودها ── */
  A.near_rivers = function (sv, cx) {
    bg(sv, '#eef8f2');
    var art = storyArt(sv, cx, { x: 552, y: 16, w: 188 });
    var rv = path(sv, 'M74 392 C168 366 214 404 302 380 C376 360 424 386 500 372', '#3f9fc6', 10);
    var bank = S(sv, 'path', { d: 'M74 400 q120 -10 214 6 q102 18 212 2 v40 H74 Z', fill: '#cfe9c8' });
    var houses = [];
    [150, 228, 306].forEach(function (hx, i) {
      var h = g(sv);
      poly(h, '-26,10 0,-16 26,10', '#e8b27a');
      K.rr(h, -22, 10, 44, 34, 3, '#fff6e6', '#d9a97a', 2);
      K.rr(h, -6, 24, 14, 20, 2, '#c98b52');
      at(h, hx, 318, .95); houses.push(h);
    });
    var wheat = [];
    for (var i = 0; i < 9; i++) {
      var w = path(sv, 'M0 0 v-26', '#7aa93f', 3);
      path(w, 'M0 -12 l7 -6 M0 -18 l-7 -6', '#7aa93f', 2);
      at(w, 356 + i * 17, 350, 1); wheat.push(w);
    }
    var chips = [
      chip(sv, 200, 434, 'آب برای کشت', '#eaf6ff', '#1b5f85'),
      chip(sv, 330, 434, 'خاک آماده', '#f4f9e8', '#5c7a1e'),
      chip(sv, 452, 434, 'راه رفت‌وآمد', '#fff2e5', '#9c5a13')];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(bank, P(0, .05, .7)); op(rv, P(0, .2, .8));
      houses.forEach(function (h, i) { var q = P(2, .04 + i * .1, .6); pop(h, [150, 228, 306][i], 318, q, .95); });
      wheat.forEach(function (w, i) { op(w, P(2, .2 + i * .03, .4)); });
      chips.forEach(function (c, i) { op(c, P(3, .05 + i * .12, .5)); });
    };
  };

  /* ── ۵. فعالیت ۳: مراحل تشکیل رود ── */
  A.river_stages = function (sv, cx) {
    bg(sv, '#eef8fb');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var m1 = peak(sv, 128, 344, 200, 168, '#a9cfc0');
    var m2 = peak(sv, 236, 344, 168, 116, '#bcd9cd');
    var spring = dropShape(sv, 128, 190, .8, '#3f9fc6');
    var st1 = path(sv, 'M128 196 C126 232 118 254 106 274', '#3f9fc6', 5);
    var st2 = path(sv, 'M106 274 C126 300 168 306 210 314', '#3f9fc6', 7);
    var st3 = path(sv, 'M210 314 C280 336 348 350 430 356', '#3f9fc6', 10);
    var sea = S(sv, 'path', { d: 'M430 336 q46 -4 70 18 q-32 24 -76 18 q-24 -18 6 -36 Z', fill: '#8fd3e8' });
    var marks = [[128, 168, '۱'], [80, 292, '۲'], [318, 328, '۳'], [498, 380, '۴']].map(function (m) {
      var c = card(sv, m[0], m[1], 34, 34, '#fff', '#8fc7dc', 2);
      text(c, 0, 0, m[2], 18, '#1b5f85', 900); return c;
    });
    var labels = [
      chip(sv, 150, 148, 'سرچشمه', '#eaf6ff', '#1b5f85', 15),
      chip(sv, 70, 322, 'جویبار', '#eaf6ff', '#1b5f85', 15),
      chip(sv, 318, 300, 'پیوستن جویبارها', '#eaf6ff', '#1b5f85', 15),
      chip(sv, 500, 348, 'دهانه', '#e8f7ef', '#267449', 15)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(m1, P(0, .05, .7)); op(m2, P(0, .15, .7));
      op(spring, P(2, .04, .6)); op(st1, P(2, .2, .6)); pop(marks[0], 128, 168, P(2, .1, .6)); op(labels[0], P(2, .4, .5));
      op(st2, P(3, .04, .7)); pop(marks[1], 80, 292, P(3, .1, .6)); op(labels[1], P(3, .5, .4));
      op(st3, P(4, .04, .8)); pop(marks[2], 318, 328, P(4, .1, .6)); op(labels[2], P(4, .5, .4));
      op(sea, P(5, .04, .6)); pop(marks[3], 498, 380, P(5, .2, .6)); op(labels[3], P(5, .5, .4));
      if (x.clk) { var o = (x.clk * 30) % 24; op(spring, cl(P(2, .04, .6))); at(spring, 128, 190 + o * .6, .8); }
    };
  };

  /* ── ۶. فعالیت ۴: کوهستان ── */
  A.mountains = function (sv, cx) {
    bg(sv, '#f0f6fb');
    var art = storyArt(sv, cx, { x: 552, y: 16, w: 188 });
    var p1 = peak(sv, 150, 340, 220, 180, '#b3d3c6');
    var p2 = peak(sv, 268, 340, 176, 128, '#c5ddd3');
    var flake = [];
    for (var i = 0; i < 6; i++) flake.push(dot(sv, 90 + i * 44, 150 + (i % 3) * 22, 3.4, '#ffffff', '#b9d9e6'));
    var cl1 = cloud(sv, 178, 96, 1);
    var rv = path(sv, 'M150 236 C170 282 214 300 292 320 C356 336 412 352 486 356', '#3f9fc6', 8);
    var field = [];
    for (var j = 0; j < 5; j++) field.push(path(sv, 'M470 ' + (368 + j * 12) + ' q40 -8 80 0', '#8fbf5c', 4));
    var chips = [
      chip(sv, 176, 424, 'انبار برف و باران', '#eaf6ff', '#1b5f85', 16),
      chip(sv, 344, 424, 'سرچشمهٔ رودها', '#e8f7ef', '#267449', 16),
      chip(sv, 500, 424, 'برق و کشاورزی', '#fff4d6', '#805900', 16)];
    var ws = card(sv, 214, 466, 448, 0, 'transparent', 'transparent', 0);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(p1, P(0, .04, .7)); op(p2, P(0, .16, .7));
      var q = P(2, .04, .6); op(cl1, q); at(cl1, 178, 96 + (1 - eo(q)) * -14, 1);
      flake.forEach(function (f, i) { op(f, P(2, .1 + i * .05, .5)); at(f, 90 + i * 44, 150 + (i % 3) * 22 + Math.sin(x.clk * 1.2 + i) * 4, 1); });
      op(rv, P(3, .04, .9));
      field.forEach(function (f, i) { op(f, P(3, .4 + i * .1, .5)); });
      chips.forEach(function (c, i) { op(c, P(4, .04 + i * .12, .5)); });
    };
  };

  /* ── ۷. قنات چیست ── */
  A.qanat = function (sv, cx) {
    bg(sv, '#faf6ee');
    var art = storyArt(sv, cx, { x: 552, y: 16, w: 188 });
    var ground = S(sv, 'path', { d: 'M46 214 H714 V430 H46 Z', fill: '#f2e5cd' });
    var top = S(sv, 'path', { d: 'M46 214 H714 V196 Q380 176 46 200 Z', fill: '#d8c39b' });
    var hill = peak(sv, 596, 214, 240, 150, '#c9b48c', false);
    var tunnel = path(sv, 'M604 268 L236 356', '#c9a45c', 20, '');
    var waterIn = path(sv, 'M604 268 L236 356', '#3f9fc6', 10);
    var shafts = [];
    [566, 486, 406, 326].forEach(function (sx, i) {
      var y = 268 + (604 - sx) / 368 * 88;
      shafts.push(S(sv, 'rect', { x: sx - 7, y: 214, width: 14, height: Math.max(18, y - 214), fill: '#f7f0e2', stroke: '#bda274', 'stroke-width': 2 }));
    });
    var outlet = g(sv);
    K.rr(outlet, -22, -12, 44, 24, 6, '#dff2f8', '#7fb6cb', 2);
    at(outlet, 208, 366);
    var pool = S(sv, 'path', { d: 'M150 386 q40 -10 70 4 q-30 16 -70 10 Z', fill: '#a9dcea' });
    var sun = S(sv, 'circle', { cx: 110, cy: 78, r: 22, fill: '#ffd479' });
    var sunX = xmark(sv, 110, 78, '#d13b3b');
    var lbl1 = chip(sv, 300, 432, 'تونل زیرزمینی', '#fff4d6', '#805900', 16);
    var lbl2 = chip(sv, 500, 300, 'سرازیری', '#eaf6ff', '#1b5f85', 16);
    var lbl3 = chip(sv, 118, 446, 'تبخیر بسیار کم', '#e8f7ef', '#267449', 16);
    var flag = chip(sv, 596, 112, 'کار ایرانیان', '#f3f0ff', '#5f3dc4', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(ground, P(0, .04, .7)); op(top, P(0, .1, .7)); op(hill, P(0, .2, .7));
      shafts.forEach(function (s, i) { op(s, P(1, .04 + i * .06, .5)); });
      op(tunnel, P(2, .04, .7)); op(waterIn, P(2, .25, .7));
      if (waterIn) { waterIn.setAttribute('stroke-dasharray', '14 12'); waterIn.setAttribute('stroke-dashoffset', (-(x.clk || 0) * 26 % 26).toFixed(1)); }
      op(outlet, P(2, .6, .5)); op(pool, P(2, .7, .5));
      op(lbl1, P(2, .5, .5));
      op(sun, P(3, .04, .5)); op(sunX, P(3, .4, .4)); op(lbl3, P(3, .6, .5));
      op(lbl2, P(4, .04, .6));
      op(flag, P(5, .04, .6));
      op(lbl3, P(6, .1, .5));
    };
  };

  /* ── ۸. ساختمان قنات ── */
  A.qanat_parts = function (sv, cx) {
    bg(sv, '#fbf7ef');
    var art = storyArt(sv, cx, { x: 552, y: 16, w: 188 });
    var rock = S(sv, 'path', { d: 'M60 430 V236 H700 V430 Z', fill: '#f0e2c9' });
    var rockLow = S(sv, 'path', { d: 'M60 430 V372 H700 V430 Z', fill: '#cbb28a' });
    var soil = S(sv, 'path', { d: 'M60 236 H700 V266 H60 Z', fill: '#dcc9a4' });
    var motherWell = g(sv);
    S(motherWell, 'rect', { x: -13, y: -70, width: 26, height: 208, fill: '#f7f0e2', stroke: '#a98f63', 'stroke-width': 3 });
    at(motherWell, 598, 300);
    var tunnel = path(sv, 'M598 372 L200 372 L200 344', '#b69560', 26);
    var water = path(sv, 'M598 372 L200 372', '#3f9fc6', 12);
    var aquifer = S(sv, 'path', { d: 'M420 300 q140 -12 240 6 q-10 44 -120 44 q-110 0 -120 -50 Z', fill: '#cfe9f6', opacity: '.9' });
    var mozhar = g(sv);
    K.rr(mozhar, -17, -12, 34, 24, 6, '#dff2f8', '#7fb6cb', 2);
    at(mozhar, 200, 340);
    var lMother = chip(sv, 598, 168, 'مادرچاه', '#fff4d6', '#805900', 16);
    var lAqua = chip(sv, 540, 452, 'سفرهٔ آب زیرزمینی', '#eaf6ff', '#1b5f85', 16);
    var lRock = chip(sv, 300, 452, 'سنگ نفوذناپذیر', '#f1f1f1', '#4a4a4a', 16);
    var lMoz = chip(sv, 150, 300, 'مظهر قنات', '#e8f7ef', '#267449', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(rock, P(0, .04, .7)); op(soil, P(0, .1, .7)); op(rockLow, P(0, .2, .7));
      op(motherWell, P(2, .04, .6)); op(lMother, P(2, .2, .5));
      op(aquifer, P(3, .04, .7)); op(lAqua, P(3, .1, .5)); op(lRock, P(3, .4, .5));
      op(tunnel, P(3, .5, .7)); op(water, P(3, .7, .5));
      if (water) { water.setAttribute('stroke-dasharray', '16 12'); water.setAttribute('stroke-dashoffset', (-(x.clk || 0) * 22 % 28).toFixed(1)); }
      op(mozhar, P(4, .04, .5)); op(lMoz, P(4, .1, .5));
      op(lMoz, P(5, .1, .4));
    };
  };

  /* ── نقشه‌ها: چارچوب مشترک ── */
  function mapBase(sv, cx, title, tint) {
    bg(sv, tint || '#f5fbfe');
    var art = bookArt(sv, cx, 'q08', { x: 556, y: 16, w: 182 });
    var head = card(sv, 196, 62, 380, 56, '#fff', '#a8d5e2');
    text(head, 0, 0, title, 20, '#1b5f85', 900);
    return { art: art, head: head };
  }

  /* ── ۹. نقشه‌خوانی ۱ ── */
  A.map_intro = function (sv, cx) {
    var b = mapBase(sv, cx, 'رودهای ایران: از کوه تا دریا', '#eef8fb');
    var band = K.rr(sv, 96, 130, 452, 46, 14, '#dff2f8', '#8fc7dc', 2);
    text(sv, 322, 153, 'البرز و زاگرس: سرچشمهٔ بیشتر رودها', 18, '#1b5f85', 900);
    var chips = [
      chip(sv, 200, 214, 'دریای خزر', '#eaf6ff', '#1b5f85', 16),
      chip(sv, 356, 214, 'خلیج‌فارس', '#eaf6ff', '#1b5f85', 16),
      chip(sv, 500, 214, 'دریای عمان', '#eaf6ff', '#1b5f85', 16)];
    var spring = g(sv);
    dropShape(spring, 0, 0, .9, '#3f9fc6');
    at(spring, 322, 296);
    var lblSpring = chip(sv, 322, 340, 'چشمه: آب زیرزمینی روی زمین', '#e8f7ef', '#267449', 16);
    var qCard = card(sv, 214, 392, 448, 62, '#fff4e0', '#e6c98a');
    text(qCard, 0, 0, 'کدام رود به خلیج‌فارس می‌ریزد؟', 19, '#7a5400', 900);
    var ans = [chip(sv, 300, 462, 'کارون', '#e8f7ef', '#267449', 17), chip(sv, 440, 462, 'اروندرود', '#e8f7ef', '#267449', 17)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(b.head, 214, 62, P(0, .04, .7));
      op(band, P(1, .04, .7));
      chips.forEach(function (c, i) { op(c, P(2, .04 + i * .12, .5)); });
      op(spring, P(3, .04, .6)); op(lblSpring, P(3, .2, .5));
      pop(qCard, 214, 392, P(4, .04, .6));
      ans.forEach(function (c, i) { op(c, P(6, .05 + i * .15, .5)); });
      if (spring) at(spring, 322, 296 + Math.sin(x.clk * 1.6) * 3, .9);
    };
  };

  A.map_urmia = function (sv, cx) {
    var b = mapBase(sv, cx, 'دریاچهٔ ارومیه', '#f4fbfe');
    var lake = S(sv, 'ellipse', { cx: 322, cy: 306, rx: 96, ry: 62, fill: '#bfe3f2', stroke: '#7fb6cb', 'stroke-width': 3 });
    var rivers = [[188, 186, 268, 274], [322, 168, 322, 250], [456, 190, 380, 272]].map(function (r) {
      return path(sv, 'M' + r[0] + ' ' + r[1] + ' Q' + ((r[0] + r[2]) / 2) + ' ' + (r[1] + 30) + ' ' + r[2] + ' ' + r[3], '#3f9fc6', 6);
    });
    var peaks = [peak(sv, 188, 186, 96, 62, '#b3d3c6'), peak(sv, 322, 168, 96, 62, '#c5ddd3'), peak(sv, 456, 190, 96, 62, '#b3d3c6')];
    var salt = chip(sv, 322, 386, 'آب شور، راه خروج ندارد', '#ffe8e8', '#a52020', 16);
    var names = chip(sv, 322, 438, 'تلخه‌رود · زرینه‌رود · سیمینه‌رود · مهاباد', '#eaf6ff', '#1b5f85', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(b.head, 214, 62, P(0, .04, .7));
      op(lake, P(1, .04, .7));
      peaks.forEach(function (p, i) { op(p, P(2, .04 + i * .1, .6)); });
      rivers.forEach(function (r, i) { op(r, P(2, .3 + i * .12, .6)); });
      op(salt, P(3, .04, .6));
      op(names, P(2, .7, .5));
      var w = .6 + Math.sin(x.clk * 1.1) * .04; at(lake, 322, 306, 1);
    };
  };

  A.map_tehran = function (sv, cx) {
    var b = mapBase(sv, cx, 'آب تهران از البرز', '#f6fbfe');
    var ridge = path(sv, 'M120 236 L196 152 L268 236 L338 168 L410 236 L470 196 L540 236', '#b3d3c6', 8);
    var flake = [dot(sv, 190, 150, 3, '#fff', '#b9d9e6'), dot(sv, 340, 166, 3, '#fff', '#b9d9e6'), dot(sv, 470, 194, 3, '#fff', '#b9d9e6')];
    var city = [];
    [196, 262, 328].forEach(function (cx0, i) {
      var h = g(sv); K.rr(h, -16, -30, 32, 60, 4, ['#dbe9f5', '#cfe0ee', '#e3edf7'][i], '#88a9c4', 2);
      [14, 30, 46].forEach(function (yy) { K.rr(h, -9, yy - 52, 18, 8, 2, '#9dc0d9'); });
      at(h, cx0, 366, 1); city.push(h);
    });
    var rivers = [[196, 238, 196, 336], [328, 238, 328, 336]].map(function (r) { return path(sv, 'M' + r[0] + ' ' + r[1] + ' V' + r[3], '#3f9fc6', 6); });
    var dams = [path(sv, 'M186 288 h20', '#8a6d3b', 6), path(sv, 'M318 300 h20', '#8a6d3b', 6)];
    var names = chip(sv, 322, 424, 'کرج · جاجرود · لار', '#eaf6ff', '#1b5f85', 17);
    var damLbl = chip(sv, 322, 462, 'سد کرج · لتیان · لار', '#fff4d6', '#805900', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(b.head, 214, 62, P(0, .04, .7));
      op(ridge, P(1, .04, .7)); flake.forEach(function (f) { op(f, P(1, .2, .5)); });
      rivers.forEach(function (r, i) { op(r, P(2, .04 + i * .14, .7)); });
      city.forEach(function (c, i) { var q = P(2, .3 + i * .1, .6); pop(c, [196, 262, 328][i], 366, q); });
      op(names, P(2, .5, .5));
      dams.forEach(function (d, i) { op(d, P(3, .04 + i * .15, .5)); });
      op(damLbl, P(3, .4, .5));
    };
  };

  A.map_caspian = function (sv, cx) {
    var b = mapBase(sv, cx, 'رودهایی که به دریای خزر می‌ریزند', '#f2fbfd');
    var sea = K.rr(sv, 96, 130, 452, 78, 16, '#bfe3f2', '#7fb6cb', 3);
    text(sv, 322, 168, 'دریای خزر', 20, '#12617f', 900);
    var rivers = [[168, 208, 150, 300], [322, 208, 322, 300], [462, 208, 486, 302]].map(function (r, i) {
      return path(sv, 'M' + r[2] + ' ' + r[3] + ' Q' + ((r[0] + r[2]) / 2) + ' ' + (r[3] - 52) + ' ' + r[0] + ' ' + r[1], '#3f9fc6', 7);
    });
    var names = ['سفیدرود', 'هراز', 'گرگان‌رود'];
    var chips = names.map(function (n, i) { return chip(sv, [150, 322, 486][i], 348, n, '#eaf6ff', '#1b5f85', 16); });
    var wheat = [];
    for (var i = 0; i < 5; i++) wheat.push(path(sv, 'M0 0 v-20', '#7aa93f', 3));
    wheat.forEach(function (w, i) { at(w, 150 + i * 12, 426, 1); });
    var note = chip(sv, 322, 452, 'آب کشتزارهای شمال', '#e8f7ef', '#267449', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(b.head, 214, 62, P(0, .04, .7));
      op(sea, P(1, .04, .7));
      rivers.forEach(function (r, i) { op(r, P(2, .05 + i * .1, .7)); });
      chips.forEach(function (c, i) { op(c, P(2, .3 + i * .1, .5)); });
      wheat.forEach(function (w, i) { op(w, P(3, .04 + i * .06, .4)); });
      op(note, P(3, .4, .5));
    };
  };

  A.map_zayandeh = function (sv, cx) {
    var b = mapBase(sv, cx, 'زاینده‌رود و کارون', '#f7fbfd');
    var zay = path(sv, 'M150 190 C210 224 236 274 236 330 C236 376 268 404 306 420', '#3f9fc6', 7);
    var kar = path(sv, 'M452 178 C420 236 386 274 350 316 C322 350 306 388 300 424', '#2d8fb3', 8);
    var cIsf = g(sv); K.rr(cIsf, -46, -18, 92, 36, 12, '#fff', '#a8d5e2', 2); text(cIsf, 0, 0, 'اصفهان', 17, '#1b5f85', 900); at(cIsf, 236, 306);
    var cAhv = g(sv); K.rr(cAhv, -46, -18, 92, 36, 12, '#fff', '#a8d5e2', 2); text(cAhv, 0, 0, 'اهواز', 17, '#1b5f85', 900); at(cAhv, 318, 356);
    var gav = chip(sv, 150, 452, 'پایان زاینده‌رود: گاوخونی', '#f1efe6', '#6b5a2e', 15);
    var arv = chip(sv, 430, 460, 'کارون به اروندرود', '#eaf6ff', '#1b5f85', 15);
    var sea = S(sv, 'path', { d: 'M268 442 q52 -10 88 6 q-40 22 -88 12 Z', fill: '#8fd3e8' });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(b.head, 214, 62, P(0, .04, .7));
      op(zay, P(1, .04, .8)); op(kar, P(1, .2, .8));
      pop(cIsf, 236, 306, P(2, .04, .7)); pop(cAhv, 318, 356, P(2, .2, .7));
      op(sea, P(3, .04, .6)); op(gav, P(3, .2, .5)); op(arv, P(3, .4, .5));
    };
  };

  A.map_sefidrud = function (sv, cx) {
    var b = mapBase(sv, cx, 'سفیدرود از پیوستن دو رود', '#f5fbfa');
    var qz = path(sv, 'M150 176 C210 216 250 252 322 286', '#3f9fc6', 7);
    var sh = path(sv, 'M492 168 C440 210 392 250 322 286', '#2d8fb3', 7);
    var sef = path(sv, 'M322 286 C300 320 280 350 266 386', '#17614f', 10);
    var join = dot(sv, 322, 286, 11, '#17614f');
    var l1 = chip(sv, 148, 146, 'قزل‌اوزن', '#eaf6ff', '#1b5f85', 16);
    var l2 = chip(sv, 496, 138, 'شاهرود', '#eaf6ff', '#1b5f85', 16);
    var l3 = chip(sv, 190, 420, 'سفیدرود', '#e8f7ef', '#17614f', 17);
    var sea = K.rr(sv, 168, 436, 148, 40, 12, '#bfe3f2', '#7fb6cb', 2);
    text(sv, 242, 456, 'دریای خزر', 15, '#12617f', 900);
    var gilan = chip(sv, 470, 424, 'جلگهٔ گیلان', '#f4f9e8', '#5c7a1e', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(b.head, 214, 62, P(0, .04, .7));
      op(qz, P(1, .04, .8)); op(sh, P(1, .16, .8)); op(l1, P(1, .3, .4)); op(l2, P(1, .4, .4));
      pop(join, 322, 286, P(2, .04, .7)); op(sef, P(2, .2, .8)); op(l3, P(2, .4, .5));
      op(sea, P(3, .04, .6)); op(gilan, P(3, .2, .5));
    };
  };

  /* ── ۱۴. فعالیت ۷ و ۸ ── */
  A.village_city = function (sv, cx) {
    bg(sv, '#f6fbf8');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var left = card(sv, 196, 306, 298, 258, '#eef9f0', '#8bcf9c');
    text(left, 0, -108, 'روستا', 24, '#267449', 900);
    var right = card(sv, 470, 306, 298, 258, '#eef6ff', '#8fc0e6');
    text(right, 0, -108, 'شهر', 24, '#175d88', 900);
    var rItems = ['آبیاری کشتزار', 'دامداری', 'پرورش ماهی', 'شست‌وشو'];
    var cItems = ['آشامیدن', 'بهداشت و حمام', 'کارخانه', 'فضای سبز'];
    var rList = rItems.map(function (s, i) { var t = text(left, 0, -66 + i * 40, s, 16, '#1f6b45', 800); return t; });
    var cList = cItems.map(function (s, i) { var t = text(right, 0, -66 + i * 40, s, 16, '#175d88', 800); return t; });
    var tick = []; rList.forEach(function (_, i) { tick.push(checkMark(sv, 84, 246 + i * 40, '#2b8a3e')); });
    var tick2 = []; cList.forEach(function (_, i) { tick2.push(checkMark(sv, 358, 246 + i * 40, '#1c7ed6')); });
    var filter = chip(sv, 322, 452, 'در هر دو جا: آب باید تصفیه شود', '#fff8e6', '#8a6100', 16);
    var glass = g(sv); K.rr(glass, -14, -20, 28, 40, 5, '#dff2f8', '#7fb6cb', 2); at(glass, 322, 250);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(left, 196, 306, P(1, .04, .7)); pop(right, 470, 306, P(1, .1, .7));
      rList.forEach(function (c, i) { op(c, P(2, .04 + i * .08, .5)); op(tick[i], P(2, .1 + i * .08, .4)); });
      cList.forEach(function (c, i) { op(c, P(3, .04 + i * .08, .5)); op(tick2[i], P(3, .1 + i * .08, .4)); });
      op(glass, P(4, .04, .6)); op(filter, P(4, .2, .6));
    };
  };

  /* ── ۱۵. فعالیت ۹: رود محل زندگی ── */
  A.local_river = function (sv, cx) {
    bg(sv, '#f6fbfd');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var house = g(sv);
    poly(house, '-56,10 0,-40 56,10', '#e8b27a');
    K.rr(house, -46, 10, 92, 66, 4, '#fff6e6', '#d9a97a', 2);
    K.rr(house, -14, 34, 28, 42, 3, '#c98b52');
    at(house, 220, 250);
    var rv = path(sv, 'M110 396 C196 366 262 400 350 380 C420 364 478 388 540 376', '#3f9fc6', 9);
    var qm = g(sv);
    var q1 = text(qm, 0, 0, '؟', 56, '#f08c00', 900);
    at(qm, 430, 300);
    var ask = card(sv, 196, 118, 380, 58, '#fff4e0', '#e6c98a');
    text(ask, 0, 0, 'نزدیک خانهٔ ما رود هست؟', 20, '#7a5400', 900);
    var pts = [chip(sv, 168, 448, 'نام رود', '#eaf6ff', '#1b5f85', 15), chip(sv, 300, 448, 'فاصله', '#e8f7ef', '#267449', 15), chip(sv, 440, 448, 'استفاده‌ها', '#fff2e5', '#9c5a13', 15)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(house, 220, 250, P(0, .04, .7)); op(rv, P(0, .2, .8));
      op(ask, P(1, .04, .6)); pop(qm, 430, 300, P(1, .3, .6)); at(qm, 430, 300 + Math.sin(x.clk * 2) * 4, 1);
      pts.forEach(function (c, i) { op(c, P(3, .04 + i * .14, .5)); });
    };
  };

  /* ── ۱۶. ایران، کشوری کم‌آب ── */
  A.dry_country = function (sv, cx) {
    bg(sv, '#fdf8ef');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var sun = S(sv, 'circle', { cx: 128, cy: 148, r: 40, fill: '#ffd479', stroke: '#f0b429', 'stroke-width': 3 });
    var rays = [];
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      rays.push(path(sv, 'M' + (128 + Math.cos(a) * 46) + ' ' + (148 + Math.sin(a) * 46) + ' L' + (128 + Math.cos(a) * 62) + ' ' + (148 + Math.sin(a) * 62), '#f0b429', 4));
    }
    var ground = S(sv, 'path', { d: 'M60 396 q140 -22 280 0 q160 14 320 -6 v46 H60 Z', fill: '#e7d9b8' });
    var cracks = [path(sv, 'M140 404 l22 18 l-10 14', '#c9b48c', 3), path(sv, 'M330 410 l26 14 l-8 16', '#c9b48c', 3), path(sv, 'M500 402 l20 20 l-12 10', '#c9b48c', 3)];
    var gauge = g(sv);
    K.rr(gauge, -26, -80, 52, 160, 10, '#fff', '#b9cbd6', 3);
    K.rr(gauge, -20, -20, 40, 94, 6, '#8fd3e8');
    [40, 80, 120].forEach(function (y, i) { path(gauge, 'M-26 ' + (y - 80) + ' h12', '#7f97a5', 2); });
    at(gauge, 610, 300);
    var gLbl = chip(sv, 610, 396, 'کمتر از ۲۵۰ میلی‌متر', '#eaf6ff', '#1b5f85', 15);
    var dry = chip(sv, 214, 148, 'ناحیهٔ خشک: بیشترین وسعت', '#fff2e5', '#9c5a13', 15);
    var seasonal = chip(sv, 322, 452, 'بیشتر رودها فصلی‌اند', '#fff4d6', '#805900', 16);
    var empty = path(sv, 'M200 424 q60 -16 120 0', '#c9b48c', 5, '6 8');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(sun, P(0, .04, .6)); rays.forEach(function (r, i) { op(r, P(0, .1 + i * .03, .4)); });
      op(ground, P(1, .04, .7));
      op(gauge, P(1, .2, .7)); op(gLbl, P(1, .4, .5));
      op(dry, P(3, .04, .6));
      op(seasonal, P(4, .04, .6)); op(empty, P(4, .2, .6)); cracks.forEach(function (c, i) { op(c, P(5, .04 + i * .1, .5)); });
      if (sun) at(sun, 128, 148 + Math.sin(x.clk * .9) * 2, 1);
    };
  };

  /* ── ۱۷. رود، منبع آب شیرین ── */
  A.river_life = function (sv, cx) {
    bg(sv, '#f1fafd');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var water = S(sv, 'path', { d: 'M70 300 q120 -18 240 0 q150 20 340 -6 v130 H70 Z', fill: '#bfe6f5' });
    var bank = S(sv, 'path', { d: 'M70 292 q120 -18 240 0 q150 20 340 -6 v10 q-190 26 -340 6 q-120 -18 -240 0 Z', fill: '#cfe9c8' });
    var fish = [], birds = [];
    for (var i = 0; i < 4; i++) {
      var f = g(sv);
      S(f, 'path', { d: 'M-16 0 q14 -12 30 0 q-16 12 -30 0 Z', fill: ['#f08c00', '#e8590c', '#2f9e44', '#1c7ed6'][i] });
      S(f, 'path', { d: 'M14 0 l12 -7 v14 z', fill: ['#f08c00', '#e8590c', '#2f9e44', '#1c7ed6'][i] });
      at(f, 140 + i * 74, 350 + (i % 2) * 26); fish.push(f);
    }
    for (var j = 0; j < 3; j++) {
      var b = path(sv, 'M0 0 q9 -9 18 0 q-9 5 -18 0 Z', '#5c7a8a', 3); at(b, 240 + j * 66, 232 + (j % 2) * 16); birds.push(b);
    }
    var green = chip(sv, 190, 168, 'زیستگاه ماهی و پرنده', '#e8f7ef', '#267449', 16);
    var waste = chip(sv, 322, 250, 'آلودگی و مصرف نادرست: هدر رفتن آب', '#ffe8e8', '#a52020', 15);
    var tips = [chip(sv, 150, 448, 'بستن شیر', '#eaf6ff', '#1b5f85', 15), chip(sv, 300, 448, 'حمام کوتاه', '#eaf6ff', '#1b5f85', 15), chip(sv, 452, 448, 'تعمیر نشتی', '#eaf6ff', '#1b5f85', 15)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(water, P(1, .04, .7)); op(bank, P(1, .04, .7));
      fish.forEach(function (f, i) { op(f, P(1, .2 + i * .08, .5)); at(f, 140 + i * 74 + Math.sin(x.clk * 1.4 + i) * 10, 350 + (i % 2) * 26 + Math.sin(x.clk + i) * 4, 1); });
      birds.forEach(function (b, i) { op(b, P(1, .5 + i * .1, .5)); at(b, 240 + i * 66 + Math.sin(x.clk * .8 + i) * 14, 232 + (i % 2) * 16, 1); });
      op(green, P(1, .3, .5)); op(waste, P(2, .04, .6));
      tips.forEach(function (c, i) { op(c, P(5, .04 + i * .12, .5)); });
    };
  };

  /* ── ۱۸. آبیاری قطره‌ای و سد ── */
  A.drip_dam = function (sv, cx) {
    bg(sv, '#f4fbf4');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var soil = S(sv, 'path', { d: 'M70 330 q120 -10 240 0 q120 8 250 0 v96 H70 Z', fill: '#c9a97a' });
    var pipe = path(sv, 'M96 250 H470', '#3f4a55', 8);
    var drips = [], roots = [];
    for (var i = 0; i < 5; i++) {
      var dx = 130 + i * 78;
      drips.push(dropShape(sv, dx, 274, .6, '#4db3d9'));
      var plant = g(sv);
      path(plant, 'M0 0 C0 -26 -10 -38 -20 -46 M0 0 C4 -26 14 -36 22 -44', '#4f9d3f', 4);
      path(plant, 'M0 0 C-2 -30 2 -44 0 -56', '#63b04a', 4);
      at(plant, dx, 348, 1); roots.push(plant);
    }
    var dam = g(sv);
    poly(dam, '-58,0 58,0 34,-88 -34,-88', '#b6bcc4', '#8d959e', 3);
    var waterL = S(dam, 'path', { d: 'M-120 -8 q60 -22 120 0 v40 h-120 Z', fill: '#8fd3e8' });
    at(dam, 360, 396);
    var turbine = g(sv);
    S(turbine, 'circle', { cx: 0, cy: 0, r: 22, fill: '#eaf6ff', stroke: '#1b5f85', 'stroke-width': 3 });
    var blades = [];
    for (var k = 0; k < 4; k++) blades.push(path(turbine, 'M0 0 L' + (Math.cos(k * Math.PI / 2) * 18) + ' ' + (Math.sin(k * Math.PI / 2) * 18), '#1b5f85', 4));
    at(turbine, 430, 388);
    var bulb = g(sv);
    K.rr(bulb, -30, -22, 60, 44, 10, '#fff8e6', '#e6c98a', 2);
    text(bulb, 0, 0, 'برق', 16, '#8a6100', 900);
    at(bulb, 640, 388);
    var dripLbl = chip(sv, 214, 452, 'قطره پای ریشه، کم‌ترین تبخیر', '#e8f7ef', '#267449', 16);
    var damLbl = chip(sv, 470, 452, 'سد: ذخیرهٔ آب و مهار سیل', '#eaf6ff', '#1b5f85', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(soil, P(1, .04, .7));
      op(pipe, P(1, .2, .6));
      drips.forEach(function (d, i) { var q = P(1, .3 + i * .06, .5); op(d, q); at(d, 130 + i * 78, 274 + Math.sin(x.clk * 2 + i) * 3, .6); });
      roots.forEach(function (p, i) { op(p, P(1, .4 + i * .05, .5)); });
      op(dripLbl, P(2, .04, .6));
      op(dam, P(3, .04, .7)); op(waterL, P(4, .04, .6));
      op(damLbl, P(4, .2, .5));
      op(turbine, P(4, .3, .5)); op(bulb, P(4, .5, .5));
      if (turbine) turbine.setAttribute('transform', 'translate(430 388) rotate(' + ((x.clk || 0) * 90 % 360).toFixed(1) + ')');
    };
  };

  /* ── ۱۹. فعالیت ۱۱: آب شور ── */
  A.salty_soil = function (sv, cx) {
    bg(sv, '#fdfaf3');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var soil = S(sv, 'path', { d: 'M70 320 q130 -12 250 0 q120 10 250 -2 v112 H70 Z', fill: '#cbb28a' });
    var salt = [];
    for (var i = 0; i < 10; i++) salt.push(poly(sv, '-7,-7 7,-7 7,7 -7,7', '#ffffff', '#b9b2a0', 1.5));
    var plant = g(sv);
    path(plant, 'M0 0 C-6 -34 -18 -50 -30 -62 M0 0 C6 -32 18 -46 30 -58 M0 0 C0 -40 0 -56 0 -70', '#a8b86a', 4);
    at(plant, 300, 344, 1);
    var wilt = path(sv, 'M330 268 q16 12 10 28', '#8f9a4e', 4);
    var river = path(sv, 'M96 236 C160 214 216 250 280 232 C340 216 396 244 470 228', '#6fa9b8', 8);
    var saltLbl = chip(sv, 214, 150, 'عبور از نمکزار: آب شور', '#ffe8e8', '#a52020', 16);
    var dryLbl = chip(sv, 470, 150, 'تابستان: کم‌آب و خشک', '#fff4d6', '#805900', 16);
    var ans = chip(sv, 322, 452, 'شوری و کم‌آبی: کشاورزی سخت می‌شود', '#f1efe6', '#6b5a2e', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      op(river, P(0, .04, .7));
      op(soil, P(1, .04, .7));
      salt.forEach(function (c, i) { op(c, P(2, .15 + i * .04, .4)); at(c, 130 + (i % 5) * 84, 350 + Math.floor(i / 5) * 46, 1); });
      op(saltLbl, P(2, .04, .6));
      op(plant, P(3, .04, .7)); op(wilt, P(3, .3, .5));
      op(dryLbl, P(3, .4, .5)); op(ans, P(3, .6, .5));
    };
  };

  /* ── ۲۰. فعالیت ۱۲: آلودگی ── */
  A.pollution = function (sv, cx) {
    bg(sv, '#f7f7fa');
    var art = storyArt(sv, cx, { x: 556, y: 16, w: 184 });
    var factory = g(sv);
    K.rr(factory, -80, -50, 160, 74, 6, '#cdb9a6', '#a08a76', 2);
    K.rr(factory, -62, -92, 26, 46, 3, '#b9a892', '#a08a76', 2);
    K.rr(factory, -18, -84, 26, 38, 3, '#b9a892', '#a08a76', 2);
    at(factory, 200, 250);
    var smoke = [];
    for (var i = 0; i < 3; i++) smoke.push(cloud(sv, 150 + i * 44, 140 - i * 6, .5 + i * .1));
    var pipeOut = path(sv, 'M240 268 q26 20 26 44', '#8a8f98', 8);
    var water = S(sv, 'path', { d: 'M70 340 q140 -16 280 0 q140 16 250 -6 v92 H70 Z', fill: '#8fb3a6' });
    var trash = [];
    for (var j = 0; j < 5; j++) trash.push(K.rr(sv, 120 + j * 66, 396 + (j % 2) * 14, 22, 12, 3, ['#e8a13a', '#d9534f', '#5b9bd5', '#9ac26f', '#c9a0dc'][j]));
    var lbl = chip(sv, 214, 168, 'فاضلاب · پساب · زباله · سم', '#ffe8e8', '#a52020', 16);
    var fixes = [chip(sv, 128, 462, 'تصفیهٔ فاضلاب', '#e8f7ef', '#267449', 15), chip(sv, 306, 462, 'نریختن زباله', '#e8f7ef', '#267449', 15), chip(sv, 470, 462, 'کود و سم درست', '#e8f7ef', '#267449', 15)];
    var tks = [checkMark(sv, 62, 462), checkMark(sv, 240, 462), checkMark(sv, 408, 462)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      pop(factory, 200, 250, P(0, .04, .7));
      smoke.forEach(function (s, i) { var q = P(0, .2 + i * .12, .6); op(s, q * .8); at(s, 150 + i * 44 + Math.sin(x.clk * .7 + i) * 5, 140 - i * 6 - (1 - q) * 10, .5 + i * .1); });
      op(pipeOut, P(2, .04, .5));
      op(water, P(2, .2, .7));
      trash.forEach(function (r, i) { op(r, P(3, .04 + i * .07, .5)); });
      op(lbl, P(3, .04, .6));
      fixes.forEach(function (c, i) { op(c, P(4, .06 + i * .14, .5)); op(tks[i], P(4, .1 + i * .14, .4)); });
    };
  };

  /* ── ۲۱. پاسخ‌ها برای نوشتن ── */
  A.answer_deck = function (sv, cx) {
    bg(sv, '#f7fbfd');
    var items = cx.scene.beats.filter(function (b) { return typeof b.s === 'string'; }).map(function (b) { return b.s; });
    var title = text(sv, 380, 62, 'پاسخ‌های کوتاه برای مرور و نوشتن', 24, C.teal, 900);
    var pageLabel = text(sv, 468, 92, '', 13, '#52656e', 800);
    var cards = [], lines = [];
    for (var i = 0; i < 4; i++) {
      var x = 205 + (i % 2) * 350, y = 214 + Math.floor(i / 2) * 134;
      var c = card(sv, x, y, 322, 112, '#fff', ['#72b6d4', '#7fbd8c', '#e1b255', '#b399de'][i]);
      var n = text(c, -137, -38, '', 13, ['#24698c', '#2c7b48', '#8c641e', '#67499d'][i], 900, { anchor: 'start' });
      var t1 = text(c, 0, -10, '', 14, C.ink, 800), t2 = text(c, 0, 14, '', 14, C.ink, 800), t3 = text(c, 0, 38, '', 14, C.ink, 800);
      cards.push(c); lines.push([n, t1, t2, t3]);
    }
    var progress = K.rr(sv, 86, 468, 588, 6, 3, '#dce5ed'), fill = K.rr(sv, 86, 468, 0, 6, 3, C.teal);
    function wrap(s, max) {
      var words = String(s).split(/\s+/), out = [], line = '';
      words.forEach(function (w) { var next = line ? line + ' ' + w : w; if (next.length > max && line) { out.push(line); line = w; } else line = next; });
      if (line) out.push(line); return out.slice(0, 3);
    }
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      var active = Math.max(0, Math.min(items.length - 1, (x.k || 0))), page = Math.floor(active / 4), start = page * 4;
      pageLabel.textContent = 'بخش ' + K.fa(page + 1) + ' از ' + K.fa(Math.ceil(items.length / 4));
      for (var j = 0; j < 4; j++) {
        var idx = start + j, c = cards[j], ls = lines[j], valid = idx < items.length;
        op(c, valid ? 1 : 0); op(ls[0], valid ? 1 : 0);
        if (!valid) { ls.slice(1).forEach(function (q) { op(q, 0); }); continue; }
        var row = wrap(items[idx], 30); ls[0].textContent = K.fa('پاسخ ' + (idx + 1));
        for (var k = 0; k < 3; k++) { ls[k + 1].textContent = row[k] || ''; op(ls[k + 1], row[k] ? 1 : 0); }
        c.querySelector('rect').setAttribute('stroke', idx === active ? '#f08c00' : ['#72b6d4', '#7fbd8c', '#e1b255', '#b399de'][j]);
        c.querySelector('rect').setAttribute('stroke-width', idx === active ? '4' : '2');
      }
      fill.setAttribute('width', (588 * (active + 1) / items.length).toFixed(1));
      op(title, 1); op(pageLabel, 1); op(progress, 1);
    };
  };

  /* ── ۲۲. جمع‌بندی ── */
  A.recap = function (sv, cx) {
    bg(sv, '#f1f9fb');
    var art = storyArt(sv, cx, { x: 560, y: 14, w: 178 });
    var items = [
      ['باران و برف: سرچشمه', '#eaf6ff', '#1b5f85'],
      ['مراحل رود تا دهانه', '#e8f7ef', '#267449'],
      ['قنات، کار ایرانیان', '#fff4d6', '#805900'],
      ['نگهداری از آب', '#f3f0ff', '#5f3dc4']];
    var cards = [];
    items.forEach(function (it, i) {
      var c = card(sv, 118 + (i % 2) * 216, 214 + Math.floor(i / 2) * 118, 200, 96, it[1], it[2]);
      text(c, 0, 0, it[0], 17, it[2], 900);
      cards.push(c);
    });
    var link = path(sv, 'M318 214 v118 M118 326 h216', '#9fc4cd', 4, '5 9');
    var finish = chip(sv, 380, 452, 'خسته نباشی!', '#fff4d6', '#805900', 17), burst = K.burst(sv, 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P, x) {
      life(x && x.clk != null ? x.clk : t);
      cards.forEach(function (c, i) { var p = P(i, .04, .7); pop(c, 118 + (i % 2) * 216, 214 + Math.floor(i / 2) * 118, p); });
      op(link, P(3, .3, .6));
      var q = P(4, .1, .7); pop(finish, 380, 452, q); burst.set(380, 400, cl(P(4, .2, .8)));
    };
  };

  /* کارت پرسش: نام صحنه بالای تخته می‌ماند تا از ثانیهٔ اول معلوم باشد چه می‌پرسیم */
  function qchip(sv, cx) {
    var t = String((cx.scene && cx.scene.name) || '').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    var w = Math.min(400, 26 + t.length * 9.4);
    var c = card(sv, 34 + w / 2, 44, w, 40, '#eefaf6', '#8fd0bd', 2);
    text(c, 0, 0, t, 16, '#17614f', 900);
    return c;
  }
  Object.keys(A).forEach(function (k) {
    var orig = A[k], sc = (k === 'intro' || k === 'answer_deck' || k === 'recap' || k.indexOf('map_') === 0);
    A[k] = function (sv, cx) {
      var run = orig(sv, cx);
      if (!sc && cx && cx.scene && !cx.scene.card) qchip(sv, cx);
      /* بیت‌های «مکث» جملهٔ صوتی ندارند؛ شمارهٔ بیت را به شمارهٔ جمله تبدیل می‌کنیم */
      var cue = [], n = 0;
      ((cx && cx.scene && cx.scene.beats) || []).forEach(function (b) {
        if ('s' in b) { cue.push(n); n++; } else { cue.push(n > 0 ? n - 1 : 0); }
      });
      return function (t, P, x) {
        return run(t, function (i, f, d) { var c = cue[i]; return P(c == null ? i : c, f, d); }, x);
      };
    };
  });

  return A;
});
