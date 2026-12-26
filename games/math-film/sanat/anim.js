/*
 * Film: از موادّ اوّلیه تا کالا — پایهٔ پنجم مطالعات اجتماعی (درس ۷)
 * هر عنصر با P() به همان جملهٔ گفتار وصل است.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var A = {}, C = K.C, S = K.S, g = K.g, T = K.T, at = K.at, op = K.op,
      pop = K.pop, rise = K.rise, cl = K.cl;

  /* ── پایه‌ها ── */
  /* rise در جعبه‌ابزار مختصات می‌گیرد؛ این‌جا مختصات اولیهٔ هر عنصر را نگه می‌داریم */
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
  function box(sv, x, y, w, h, fill) {
    return S(sv, 'rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 8, fill: fill });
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
  function arrow(sv, x1, y1, x2, y2, col) {
    var gg = g(sv), dx = x2 - x1, dy = y2 - y1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    S(gg, 'line', { x1: 0, y1: 0, x2: Math.sqrt(dx * dx + dy * dy) - 9, y2: 0, stroke: col || '#b98b3f', 'stroke-width': 4, 'stroke-linecap': 'round' });
    poly(gg, '0,0 11,-6 11,6', col || '#b98b3f');
    at(gg, x1, y1, 1); gg.setAttribute('transform', 'translate(' + x1 + ',' + y1 + ') rotate(' + ang.toFixed(1) + ')');
    return gg;
  }
  function gearIcon(sv, x, y, r, col) {
    var gg = g(sv), i;
    for (i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      S(gg, 'rect', { x: -4, y: -r - 7, width: 8, height: 9, rx: 2, fill: col || '#8a6a34',
        transform: 'rotate(' + (i * 45) + ')' });
    }
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: col || '#8a6a34' });
    S(gg, 'circle', { cx: 0, cy: 0, r: r * .38, fill: '#fff' });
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

  A.intro = function (sv, cx) {
    bg(sv, '#fbf7ee');
    var t1 = card(sv, 250, 150, 420, 74, '#fffdf7', '#e8dcc2');
    text(t1, 0, -6, 'درس ۷ · مطالعات اجتماعی پنجم', 20, '#8a6a34', 900);
    text(t1, 0, 22, 'از موادّ اوّلیه تا کالا', 25, C.ink, 900);
    var rowsData = [['۱', 'موادّ اوّلیه و کارخانه'], ['۲', 'صنعت و نیازهای کارخانه'], ['۳', 'صنایع مادر و مصرفی'], ['۴', 'معادن و گزارش']];
    var rows = rowsData.map(function (r, i) {
      var c = card(sv, 250, 250 + i * 54, 356, 44, '#ffffff', '#e8e2d4', 1.5);
      text(c, -120, 0, r[0], 17, '#b98b3f', 900);
      text(c, 14, 0, r[1], 18, C.ink, 800);
      return c;
    });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(t1, 250, 150, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 16, P(1, .1 + i * .12, .7)); });
      op(rows[3], P(2, .1, .6));
      rows.forEach(function (r) { op(r, P(0, .3, .5)); });
    };
  };

  /* ── ۲. منابع طبیعی ── */
  A.sources = function (sv, cx) {
    bg(sv, '#f6f8f1');
    var art = bookArt(sv, cx);
    var hub = card(sv, 300, 150, 180, 58, '#eef7e6', '#b7d29a');
    text(hub, 0, 0, 'منابع طبیعی', 21, '#3f6b2a', 900);
    var names = ['نفت و گاز', 'سنگ معدنی', 'خاک', 'گیاهان', 'جانوران'];
    var cols = ['#fff4e0', '#eef2fb', '#f7f1e6', '#eaf7ef', '#fdeef3'];
    var inks = ['#8a5a12', '#2f4f8a', '#6d5330', '#2b6b46', '#8d3a5c'];
    var items = names.map(function (n, i) {
      var x = 78 + i * 111, c = chip(sv, x, 236, n, cols[i], inks[i], 15);
      return c;
    });
    var chain = [['موادّ اوّلیه', 150], ['کارخانه', 300], ['کالا', 450]];
    var boxes = chain.map(function (c, i) {
      var b = card(sv, c[1], 320, 118, 52, '#ffffff', '#dcd6c6', 1.5);
      text(b, 0, 0, c[0], 17, C.ink, 800);
      return b;
    });
    var arr = [arrow(sv, 212, 320, 238, 320), arrow(sv, 362, 320, 388, 320)];
    var tail = chip(sv, 300, 396, 'صنعت: تبدیل موادّ اوّلیه به کالا', '#fff7e6', '#8a5a12', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(hub, 300, 150, P(0, .06, .8));
      items.forEach(function (c, i) { up(c, 14, P(1, .08 + i * .1, .6)); });
      boxes.forEach(function (b, i) { pop(b, [150, 300, 450][i], 320, P(3, .05 + i * .18, .6)); });
      arr.forEach(function (a, i) { op(a, P(3, .2 + i * .18, .4)); });
      op(tail, P(6, .1, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۳. کاربرگهٔ ۵ ── */
  A.worksheet = function (sv, cx) {
    bg(sv, '#fbf8f2');
    var art = bookArt(sv, cx);
    var head = card(sv, 300, 150, 300, 56, '#eef4fb', '#b9cbe4');
    text(head, 0, 0, 'کاربرگهٔ شمارهٔ ۵ · موادّ اوّلیه', 19, '#26456e', 900);
    var pairs = [['کفش', 'چرم'], ['فرش', 'پشم و پنبه'], ['شیشه', 'ماسه'], ['کاغذ', 'چوب']];
    var rows = pairs.map(function (p, i) {
      var y = 216 + i * 52, c = card(sv, 300, y, 344, 42, '#fff', '#e6e0d2', 1.5);
      text(c, -118, 0, p[0], 18, C.ink, 900);
      text(c, 96, 0, p[1], 18, '#8a5a12', 800);
      arrow(sv, 160, y, 200, y, '#cbb78a');
      return c;
    });
    var last = chip(sv, 300, 448, 'یک کالا می‌تواند چند مادّهٔ اوّلیه داشته باشد', '#fff7e6', '#8a5a12', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 150, P(0, .05, .8));
      rows.forEach(function (r, i) { up(r, 14, P(1, .06 + i * .1, .6)); });
      op(last, P(4, .1, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۴. نخ از کجا؟ ── */
  A.fiber = function (sv, cx) {
    bg(sv, '#f5f9f4');
    var art = bookArt(sv, cx);
    var plant = card(sv, 170, 200, 210, 96, '#eaf7ef', '#a9d3b6');
    text(plant, 0, -22, 'پنبه', 24, '#26603f', 900);
    text(plant, 0, 18, 'گیاه', 17, '#3d7a58', 800);
    var sheep = card(sv, 430, 200, 210, 96, '#fdf2f5', '#e3bcc9');
    text(sheep, 0, -22, 'پشم گوسفند', 22, '#7d3050', 900);
    text(sheep, 0, 18, 'جانور', 17, '#a15a75', 800);
    var yarn = card(sv, 300, 344, 200, 62, '#fffaf0', '#e2d5b6');
    text(yarn, 0, 0, 'نخ', 24, '#8a5a12', 900);
    var a1 = arrow(sv, 200, 252, 262, 322, '#b98b3f'), a2 = arrow(sv, 400, 252, 338, 322, '#b98b3f');
    var ans = chip(sv, 300, 424, 'پاسخ: گیاهان و جانوران', '#eef7e6', '#3f6b2a', 18);
    var more = chip(sv, 300, 464, 'ابریشم و کتان هم درست است', '#f7f7f7', '#5a5a5a', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(plant, 170, 200, P(2, .05, .7)); pop(sheep, 430, 200, P(3, .05, .7));
      op(a1, P(3, .3, .5)); op(a2, P(3, .35, .5));
      pop(yarn, 300, 344, P(3, .45, .6));
      op(ans, P(4, .1, .7)); op(more, P(4, .55, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۵. بیمه ── */
  A.insurance = function (sv, cx) {
    bg(sv, '#f7f8fb');
    var art = bookArt(sv, cx);
    var shield = g(sv);
    S(shield, 'path', { d: 'M0 -54 L46 -34 V8 C46 40 20 58 0 66 C-20 58 -46 40 -46 8 V-34 Z', fill: '#e8f0fb', stroke: '#7f9dc9', 'stroke-width': 3 });
    text(shield, 0, 6, 'بیمه', 20, '#26456e', 900);
    at(shield, 150, 230);
    var bens = [['درمان', 'هزینهٔ بیماری و آسیب'], ['درآمد', 'جبران مدتی از حقوق'], ['بازنشستگی', 'پشتیبانی در سال‌های بعد']];
    var rows = bens.map(function (b, i) {
      var c = card(sv, 420, 160 + i * 84, 300, 66, '#ffffff', '#dae1ee', 1.5);
      text(c, 0, -12, b[0], 19, '#26456e', 900);
      text(c, 0, 14, b[1], 15, '#5b6f8a', 700);
      return c;
    });
    var top = chip(sv, 300, 120, 'بیمه: قراردادی برای پشتیبانی از کارگر', '#eef4fb', '#26456e', 17);
    var bot = chip(sv, 300, 430, 'کارخانهٔ کارگرانِ بیمه‌شده امن‌تر است', '#eef7e6', '#3f6b2a', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(top, P(2, .05, .6));
      pop(shield, 150, 230, P(2, .2, .7));
      rows.forEach(function (r, i) { up(r, 14, P(2, .35 + i * .18, .6)); });
      op(bot, P(4, .2, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۶. گزارش بازدید ── */
  A.visit = function (sv, cx) {
    bg(sv, '#fbf9f3');
    var art = bookArt(sv, cx);
    var head = card(sv, 300, 142, 320, 54, '#fdf3e3', '#e2cba4');
    text(head, 0, 0, 'گزارش بازدید از یک کارخانه', 19, '#8a5a12', 900);
    var lines = ['نام کارخانه', 'کالایی که ساخته می‌شود', 'موادّ اوّلیه', 'تعداد کارگران و ماشین‌آلات', 'چیز تازه‌ای که یاد گرفتم'];
    var rows = lines.map(function (l, i) {
      var c = card(sv, 300, 202 + i * 50, 320, 40, '#fff', '#e8e2d4', 1.4);
      text(c, 0, 0, l, 16, C.ink, 800);
      return c;
    });
    var note = chip(sv, 300, 462, 'بازدید ممکن نشد؟ از یک کارخانهٔ نزدیک بپرس', '#f2f0ea', '#5a5a5a', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 142, P(0, .05, .7));
      rows.forEach(function (r, i) { up(r, 12, P(3, .06 + i * .1, .55)); });
      op(note, P(4, .15, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۷. کارگاه کوچک و کارخانه ── */
  A.handmade = function (sv, cx) {
    bg(sv, '#f7f6f0');
    var art = bookArt(sv, cx);
    var l = card(sv, 160, 210, 232, 150, '#fbf1e6', '#e0cbb0');
    text(l, 0, -48, 'کارگاه کوچک', 20, '#8a5a12', 900);
    text(l, 0, -8, 'کفّاش', 17, '#a9762b', 800);
    text(l, 0, 34, 'روزی چند جفت', 18, C.ink, 900);
    var r = card(sv, 440, 210, 232, 150, '#eef4fb', '#bccfe7');
    text(r, 0, -48, 'کارخانهٔ کفش', 20, '#26456e', 900);
    text(r, 0, -8, 'صدها کارگر و ماشین', 16, '#4a6a92', 800);
    text(r, 0, 34, 'روزی صدها جفت', 18, C.ink, 900);
    var mid = arrow(sv, 282, 210, 318, 210, '#b98b3f');
    var past = chip(sv, 160, 120, 'گذشته: تولید در خانه و کارگاه', '#f7f1e6', '#6d5330', 16);
    var now = chip(sv, 440, 120, 'امروز: تولید انبوه در کارخانه', '#eef4fb', '#26456e', 16);
    var bot = chip(sv, 300, 372, 'کارخانه نیاز جمعیت زیاد را برطرف می‌کند', '#eef7e6', '#3f6b2a', 17);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(past, P(0, .1, .6)); op(now, P(1, .2, .6));
      pop(l, 160, 210, P(3, .05, .7)); op(mid, P(3, .3, .5)); pop(r, 440, 210, P(3, .4, .7));
      op(bot, P(4, .2, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۸. نیازهای کارخانه ── */
  A.needs = function (sv, cx) {
    bg(sv, '#f6f8fb');
    var art = bookArt(sv, cx);
    var hub = card(sv, 300, 210, 190, 74, '#e9eff9', '#9db4d6');
    text(hub, 0, -12, 'کارخانه', 22, '#26456e', 900);
    text(hub, 0, 20, 'تولید کالا', 16, '#4a6a92', 800);
    var items = ['موادّ اوّلیه', 'سرمایه', 'نیروی کار', 'ماشین‌آلات و ابزار', 'دانش و فناوری'];
    var cols = ['#fff7e6', '#eef7e6', '#eef4fb', '#f7f1e6', '#fdf2f5'];
    var inks = ['#8a5a12', '#3f6b2a', '#26456e', '#6d5330', '#7d3050'];
    var chips = items.map(function (n, i) {
      var x = 96 + (i % 3) * 204, y = 330 + Math.floor(i / 3) * 62;
      return chip(sv, x, y, n, cols[i], inks[i], 16);
    });
    var tip = chip(sv, 300, 452, 'بدون هر کدام، تولید سخت یا ناممکن می‌شود', '#f2f0ea', '#5a5a5a', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(hub, 300, 210, P(0, .05, .8));
      chips.forEach(function (c, i) { pop(c, 96 + (i % 3) * 204, 330 + Math.floor(i / 3) * 62, P(2 + (i > 2 ? 1 : 0), .1 + (i % 3) * .12, .6)); });
      op(tip, P(4, .2, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۹. مادر و مصرفی ── */
  A.two_kinds = function (sv, cx) {
    bg(sv, '#f8f8f4');
    var art = bookArt(sv, cx);
    var L = card(sv, 170, 180, 236, 130, '#eef7e6', '#aed0b8');
    text(L, 0, -40, 'صنایع مادر', 21, '#2f6b45', 900);
    text(L, 0, 4, 'کالا برای کارخانه‌ها', 16, '#3f6b2a', 800);
    text(L, 0, 40, 'مردم آن را نمی‌خرند', 15, '#5b7a63', 700);
    var R = card(sv, 438, 180, 236, 130, '#eef4fb', '#b3c6e2');
    text(R, 0, -40, 'صنایع مصرفی', 21, '#26456e', 900);
    text(R, 0, 4, 'کالا برای مردم', 16, '#26456e', 800);
    text(R, 0, 40, 'مستقیم خریده می‌شود', 15, '#5b6f8a', 700);
    var a = arrow(sv, 216, 302, 300, 344, '#8bb89c'), b = arrow(sv, 392, 302, 300, 344, '#9fb6d6');
    var chain = [['ورق فولادی', 150, '#f2f6fd', '#26456e'], ['کارخانهٔ لوازم خانگی', 320, '#fdf7ea', '#8a5a12'], ['لوازم خانگی', 490, '#fdeef3', '#7d3050']];
    var boxes = chain.map(function (c) {
      var cb = card(sv, c[1], 384, 148, 58, c[2], '#e0dccf', 1.5);
      text(cb, 0, 0, c[0], 15, c[3], 900);
      return cb;
    });
    var arr = [arrow(sv, 226, 384, 246, 384, '#cbb78a'), arrow(sv, 396, 384, 416, 384, '#cbb78a')];
    var ans = chip(sv, 300, 456, 'پاسخ: لوازم خانگی صنعت مصرفی است', '#eef7e6', '#3f6b2a', 17);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(L, 170, 180, P(1, .05, .7)); pop(R, 438, 180, P(3, .05, .7));
      op(a, P(2, .1, .5)); op(b, P(3, .3, .5));
      boxes.forEach(function (bx, i) { pop(bx, chain[i][1], 384, P(2, .2 + i * .2, .6)); });
      arr.forEach(function (x2, i) { op(x2, P(2, .4 + i * .2, .4)); });
      op(ans, P(5, .15, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۰. سه صنعت مادر ── */
  A.three_mothers = function (sv, cx) {
    bg(sv, '#f7f7f2');
    var art = bookArt(sv, cx);
    var head = chip(sv, 300, 120, 'سه صنعت مادر مهم ایران', '#fff7e6', '#8a5a12', 19);
    var names = [['ذوب آهن', 'سنگ آهن ← آهن و ورق', '#f7f2e8', '#8a5a12'], ['پتروشیمی', 'نفت و گاز ← موادّ شیمیایی', '#eef4fb', '#26456e'], ['ماشین‌سازی', 'آهن و مس ← ماشین و ابزار', '#eef7e6', '#2f6b45']];
    var cards = names.map(function (n, i) {
      var y = 210 + i * 92, c = card(sv, 300, y, 420, 74, n[2], '#e0dccf', 1.5);
      text(c, -104, -12, n[0], 20, n[3], 900);
      text(c, 36, 18, n[1], 15, '#5a5a5a', 700);
      gearIcon(sv, 96, y, 14, n[3]);
      return c;
    });
    var bot = chip(sv, 300, 470, 'هر سه به کارخانه‌های دیگر کالا می‌دهند', '#f2f0ea', '#5a5a5a', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(head, P(0, .05, .6));
      cards.forEach(function (c, i) { up(c, 14, P(1, .06 + i * .16, .6)); });
      op(bot, P(2, .15, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۱. ذوب آهن ── */
  A.steel = function (sv, cx) {
    bg(sv, '#f9f6f0');
    var art = bookArt(sv, cx);
    var chain = [['معدن سنگ آهن (یزد)', 110, '#f2ece0'], ['کورهٔ داغ', 268, '#fdece7'], ['آهن، ورق و قطعه', 430, '#eef2f8'], ['کارخانه‌های دیگر', 574, '#eef7e6']];
    var boxes = chain.map(function (c) {
      var b = card(sv, c[1], 226, 122, 86, c[2], '#e0d8c8', 1.5);
      text(b, 0, 0, c[0], 14, C.ink, 800);
      return b;
    });
    var arr = [arrow(sv, 172, 226, 206, 226), arrow(sv, 330, 226, 366, 226), arrow(sv, 492, 226, 520, 226)];
    var ico = [box(sv, 110, 214, 26, 20, '#c9b48d'), box(sv, 268, 214, 30, 24, '#e8a08a'), box(sv, 430, 214, 34, 14, '#a3b4cf'), box(sv, 574, 214, 26, 20, '#9ec6a9')];
    var first = chip(sv, 240, 132, 'اولین کارخانهٔ ذوب آهن ایران: نزدیک اصفهان', '#fdf7ea', '#8a5a12', 16);
    var bot = chip(sv, 300, 344, 'سنگ آهن در کوره‌های بسیار داغ ذوب می‌شود', '#fdece7', '#9c3b1e', 16);
    var ans = chip(sv, 300, 392, 'آهن به کارخانه‌های دیگر می‌رود', '#eef7e6', '#2f6b45', 17);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(boxes[0], 110, 226, P(1, .05, .6)); op(ico[0], P(1, .2, .4));
      op(first, P(1, .4, .6));
      pop(boxes[1], 268, 226, P(2, .1, .6)); op(ico[1], P(2, .3, .4)); op(arr[0], P(2, .35, .4));
      pop(boxes[2], 430, 226, P(2, .45, .6)); op(bot, P(2, .6, .6));
      pop(boxes[3], 574, 226, P(3, .1, .6)); op(arr[1], P(3, .2, .4)); op(arr[2], P(3, .35, .4));
      op(ans, P(3, .5, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۲. پتروشیمی ── */
  A.petro = function (sv, cx) {
    bg(sv, '#f6f9f7');
    var art = bookArt(sv, cx);
    var src = card(sv, 150, 190, 200, 86, '#f0f3f7', '#b9c4d2');
    text(src, 0, -14, 'نفت و گاز', 21, '#33465e', 900);
    text(src, 0, 20, 'موادّ خام', 15, '#5b6f8a', 800);
    var mid = card(sv, 330, 190, 180, 86, '#fdf7ea', '#e2cba4');
    text(mid, 0, -14, 'موادّ شیمیایی', 19, '#8a5a12', 900);
    text(mid, 0, 20, 'پتروشیمی', 15, '#a9762b', 800);
    var a1 = arrow(sv, 254, 190, 236, 190, '#b98b3f');
    var prods = ['کود', 'رنگ', 'چسب', 'لاستیک', 'پودر شوینده'];
    var cs = prods.map(function (p, i) {
      return chip(sv, 88 + i * 108, 314, p, '#fdeef3', '#7d3050', 16);
    });
    var arr2 = prods.map(function (p, i) { return arrow(sv, 340 + (i - 2) * 34, 240, 88 + i * 108, 292, '#d9b7c4'); });
    var bot = chip(sv, 300, 396, 'پتروشیمی مادر است؛ محصولش به کارخانه‌های دیگر می‌رود', '#fff7e6', '#8a5a12', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(src, 150, 190, P(0, .05, .7));
      pop(mid, 330, 190, P(0, .5, .6)); op(a1, P(0, .4, .4));
      cs.forEach(function (c, i) { pop(c, 88 + i * 108, 314, P(1, .08 + i * .1, .6)); });
      arr2.forEach(function (a, i) { op(a, P(1, .3 + i * .1, .4)); });
      op(bot, P(3, .15, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۳. ماشین‌سازی ── */
  A.machine = function (sv, cx) {
    bg(sv, '#f7f8f4');
    var art = bookArt(sv, cx);
    var head = chip(sv, 300, 118, 'ماشین‌سازی: ابزار برای کارخانه‌ها', '#eef7e6', '#2f6b45', 18);
    var items = [['دیگ بخار', '#f2f6fd', '#26456e'], ['جرثقیل', '#fdf7ea', '#8a5a12'], ['ابزار و ماشین‌آلات', '#eef7e6', '#2f6b45'], ['کمباین (اراک)', '#fdeef3', '#7d3050']];
    var cards = items.map(function (it, i) {
      var x = 122 + (i % 2) * 200, y = 196 + Math.floor(i / 2) * 96;
      var c = card(sv, x, y, 180, 76, it[1], '#e0dccf', 1.5);
      text(c, 0, 0, it[0], 16, it[2], 900);
      return c;
    });
    var mat = chip(sv, 300, 400, 'موادّ اوّلیه از معادن آهن، سرب، روی و مس', '#f7f1e6', '#6d5330', 16);
    var bot = chip(sv, 300, 448, 'این‌ها کالای مصرفی خانه نیستند', '#f2f0ea', '#5a5a5a', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(head, P(0, .05, .6));
      cards.forEach(function (c, i) { pop(c, 122 + (i % 2) * 200, 196 + Math.floor(i / 2) * 96, P(1, .06 + i * .14, .6)); });
      op(mat, P(2, .1, .7)); op(bot, P(3, .1, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۴. نقشهٔ صنایع مادر ── */
  A.map_industry = function (sv, cx) {
    bg(sv, '#f4f8fb');
    var mapC = card(sv, 292, 268, 440, 300, '#f9fcfe', '#cfdde6');
    var art = K.art(sv, (cx.base || '') + 'img/q15.jpg', { book: true, small: { x: 292, y: 268, w: 396 } });
    if (art) art.set(0);
    var dots = [['اصفهان', 300, 300, '#b98b3f'], ['خوزستان', 214, 366, '#2f6b45'], ['بوشهر', 250, 424, '#26456e'], ['کرمان', 388, 386, '#7d3050'], ['مرکزی', 268, 268, '#8a5a12']];
    var marks = dots.map(function (d) {
      var gg = g(sv);
      S(gg, 'circle', { cx: 0, cy: 0, r: 7, fill: d[3], stroke: '#fff', 'stroke-width': 2 });
      at(gg, d[1], d[2]); return gg;
    });
    var labels = dots.map(function (d) {
      return chip(sv, d[1], d[2] - 22, d[0], '#ffffff', '#4a4a4a', 13);
    });
    var why = chip(sv, 560, 430, 'نزدیک معدن، آب و انرژی، راه‌ها', '#eef7e6', '#2f6b45', 15);
    var note = chip(sv, 560, 132, 'نقشهٔ پراکندگی صنایع مادر', '#fdf7ea', '#8a5a12', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(mapC, 292, 268, P(0, .05, .7));
      if (art) art.set(P(0, .2, .8), .9);
      marks.forEach(function (m, i) { pop(m, dots[i][1], dots[i][2], P(2, .06 + i * .1, .5)); op(labels[i], P(2, .12 + i * .1, .5)); });
      op(note, P(0, .3, .6)); op(why, P(3, .2, .7));
    };
  };

  /* ── ۱۵. معادن ── */
  A.mines = function (sv, cx) {
    bg(sv, '#faf6ee');
    var art = bookArt(sv, cx);
    var head = chip(sv, 300, 118, 'معادن: نعمت خدادادی ایران', '#fff7e6', '#8a5a12', 19);
    var rows = [['سنگ آهن', 'بافق، یزد', '#f2f6fd', '#26456e'], ['مس', 'سرچشمه، کرمان', '#fdf2ea', '#9c4b1e']];
    var cards = rows.map(function (r, i) {
      var c = card(sv, 300, 200 + i * 96, 420, 76, r[2], '#e0d8c8', 1.5);
      text(c, 0, -14, r[0], 20, r[3], 900);
      text(c, 0, 18, r[1], 17, '#5a5a5a', 800);
      return c;
    });
    var badge = chip(sv, 300, 372, 'سرچشمه: یکی از بزرگ‌ترین معادن مس دنیا', '#fdece7', '#9c3b1e', 17);
    var use = chip(sv, 300, 430, 'موادّ اوّلیهٔ صنایع مادر از همین‌جا می‌آید', '#eef7e6', '#2f6b45', 16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(head, P(0, .05, .6));
      cards.forEach(function (c, i) { pop(c, 300, 200 + i * 96, P(2 + i, .06, .6)); });
      op(badge, P(3, .3, .7)); op(use, P(0, .4, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۶. نمودار کارگاه‌ها ── */
  A.bars = function (sv, cx) {
    bg(sv, '#f8f9fb');
    var bars = [['تهران', 92, '#3b6ea5'], ['اصفهان', 74, '#4f8fc0'], ['خوزستان', 60, '#68a6cd'], ['خراسان رضوی', 46, '#93bedd'], ['مازندران', 36, '#b3d2e8']];
    var baseY = 392, unit = 3.1;
    var chart = card(sv, 300, 288, 470, 232, '#ffffff', '#dbe3ee', 1.5);
    var axis = S(sv, 'line', { x1: 96, y1: baseY, x2: 510, y2: baseY, stroke: '#b9c4d2', 'stroke-width': 2 });
    var cols = bars.map(function (b, i) {
      return S(sv, 'rect', { x: 112 + i * 82, y: baseY - b[1] * unit, width: 52, height: b[1] * unit, rx: 6, fill: b[2] });
    });
    var labs = bars.map(function (b, i) { return text(sv, 138 + i * 82, baseY + 18, b[0], 14, '#4a4a4a', 800); });
    var note = chip(sv, 380, 132, 'تعداد کارگاه‌های صنعتی ۱۰ نفر و بیشتر', '#eef4fb', '#26456e', 16);
    var note2 = chip(sv, 380, 168, 'سال‌های ۱۳۹۰ و ۱۳۹۱', '#f7f7f7', '#5a5a5a', 14);
    var ans = chip(sv, 380, 452, 'بیشترین: تهران، اصفهان، خوزستان', '#eef7e6', '#2f6b45', 17);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(chart, 300, 288, P(0, .05, .7)); op(axis, P(0, .4, .4));
      op(note, P(0, .1, .6)); op(note2, P(0, .3, .6));
      cols.forEach(function (c, i) { op(c, P(2, .08 + i * .1, .5)); op(labs[i], P(2, .1 + i * .1, .5)); });
      op(ans, P(3, .25, .7));
    };
  };

  /* ── ۱۷. چرا اطراف شهرهای بزرگ ── */
  A.near_city = function (sv, cx) {
    bg(sv, '#f7f8fb');
    var art = bookArt(sv, cx);
    var city = g(sv);
    [0, 1, 2, 3, 4].forEach(function (i) {
      var h = [54, 86, 66, 96, 60][i];
      S(city, 'rect', { x: -84 + i * 36, y: -h, width: 28, height: h, rx: 4, fill: ['#cbd9ea', '#b9cbe3', '#d5e1ef', '#adc2dd', '#cbd9ea'][i] });
    });
    at(city, 150, 210);
    var reasons = ['بازار فروش نزدیک', 'نیروی کار فراوان', 'راه و حمل‌ونقل آماده', 'آب و برق فراهم'];
    var cs = reasons.map(function (r, i) { return chip(sv, 420, 168 + i * 58, r, '#eef7e6', '#2f6b45', 16); });
    var q = chip(sv, 300, 118, 'چرا صنایع مصرفی اطراف شهرهای بزرگ؟', '#fff7e6', '#8a5a12', 18);
    var emp = chip(sv, 150, 366, 'کارخانه', '#f2f6fd', '#26456e', 16);
    var bot = chip(sv, 300, 452, 'کالا زودتر به دست خریدار می‌رسد', '#f2f0ea', '#5a5a5a', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(q, P(0, .05, .6));
      op(city, P(2, .1, .6)); op(emp, P(2, .3, .5));
      cs.forEach(function (c, i) { pop(c, 420, 168 + i * 58, P(2, .2 + i * .2, .6)); });
      op(bot, P(3, .2, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۸. دسته‌بندی شش صنعت ── */
  A.classify = function (sv, cx) {
    bg(sv, '#f8f8f3');
    var art = bookArt(sv, cx);
    var mother = [['فولاد', 0], ['پتروشیمی', 1]];
    var cons = [['کفش', 0], ['فرش', 1], ['شکر و قند', 2], ['پارچه‌بافی', 3]];
    var L = card(sv, 170, 148, 240, 46, '#eef7e6', '#aed0b8');
    text(L, 0, 0, 'صنایع مادر', 18, '#2f6b45', 900);
    var R = card(sv, 430, 148, 240, 46, '#eef4fb', '#b3c6e2');
    text(R, 0, 0, 'صنایع مصرفی', 18, '#26456e', 900);
    var m1 = mother.map(function (m, i) { return chip(sv, 170, 218 + i * 52, m[0], '#ffffff', '#2f6b45', 17); });
    var c1 = cons.map(function (c, i) { return chip(sv, 430, 218 + i * 52, c[0], '#ffffff', '#26456e', 16); });
    var q = chip(sv, 300, 104, 'کدام مادر، کدام مصرفی؟', '#fff7e6', '#8a5a12', 17);
    var whyM = chip(sv, 170, 344, 'محصولش به کارخانه‌ها می‌رود', '#f2f9f4', '#3f6b2a', 14);
    var whyC = chip(sv, 430, 404, 'مردم آن را می‌خرند', '#f4f8fd', '#26456e', 14);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(q, P(0, .05, .6)); op(L, P(1, .05, .5)); op(R, P(2, .05, .5));
      m1.forEach(function (c, i) { pop(c, 170, 218 + i * 52, P(1, .15 + i * .15, .6)); });
      c1.forEach(function (c, i) { pop(c, 430, 218 + i * 52, P(2, .12 + i * .12, .6)); });
      op(whyM, P(1, .5, .6)); op(whyC, P(2, .7, .6));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۱۹. گزارش کارخانهٔ محلی ── */
  A.report = function (sv, cx) {
    bg(sv, '#fbf9f2');
    var art = bookArt(sv, cx);
    var head = card(sv, 300, 140, 330, 52, '#fdf3e3', '#e2cba4');
    text(head, 0, 0, 'گزارش کارخانهٔ نزدیک محل زندگی', 18, '#8a5a12', 900);
    var lines = ['نام کارخانه', 'کالایی که می‌سازد', 'موادّ اوّلیه', 'مادر است یا مصرفی؟', 'تعداد کارگران'];
    var rows = lines.map(function (l, i) {
      var c = card(sv, 300, 198 + i * 48, 330, 38, '#fff', '#e8e2d4', 1.4);
      text(c, 0, 0, l, 16, C.ink, 800);
      return c;
    });
    var note = chip(sv, 300, 452, 'منبع گزارش را هم بنویس', '#eef4fb', '#26456e', 16);
    var cities = chip(sv, 300, 106, 'نمونهٔ شهرها: اصفهان · اهواز · اراک · تبریز', '#f7f7f7', '#5a5a5a', 14);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(cities, P(1, .1, .6));
      pop(head, 300, 140, P(0, .05, .6));
      rows.forEach(function (r, i) { up(r, 12, P(2, .05 + i * .1, .55)); });
      op(note, P(4, .1, .7));
      if (art) art.set(1 - P(0, .2, 1), .22);
    };
  };

  /* ── ۲۰. جمع‌بندی ── */
  A.recap = function (sv, cx) {
    bg(sv, '#fbf7ee');
    var head = card(sv, 300, 128, 360, 60, '#fffdf7', '#e8dcc2');
    text(head, 0, 0, 'جمع‌بندی درس ۷', 22, '#8a5a12', 900);
    var items = [['موادّ اوّلیه ← کارخانه ← کالا', '#f7f1e6', '#6d5330'], ['۴ نیاز کارخانه: سرمایه، نیروی کار، ماشین، دانش', '#eef4fb', '#26456e'], ['مادر برای کارخانه‌ها، مصرفی برای مردم', '#eef7e6', '#2f6b45'], ['موادّ اوّلیه از معدن‌ها می‌آید', '#fdeef3', '#7d3050']];
    var rows = items.map(function (it, i) {
      var c = card(sv, 300, 214 + i * 60, 460, 50, it[1], '#e0dccf', 1.5);
      text(c, 0, 0, it[0], 16, it[2], 900);
      return c;
    });
    var sig = chip(sv, 300, 468, 'خسته نباشی!', '#fdf7ea', '#8a5a12', 17);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 128, P(0, .05, .7));
      rows.forEach(function (r, i) { up(r, 14, P(0, .2 + i * .2, .6)); });
      op(sig, P(2, .3, .7));
    };
  };

  /* کارت نام صحنه و نقشهٔ «بیت ← جمله» */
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
