/*
 * Film: کشورهای همسایه (۱) — پایهٔ پنجم مطالعات اجتماعی (درس ۱۲)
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
  /* قاب مرکزی: همهٔ عناصر ۱۶٪ بزرگ‌تر و پرتر می‌شوند تا بوم پر باشد */
  function stage(sv) {
    var V = g(sv);
    V.setAttribute('transform', 'translate(380 264) scale(1.16) translate(-380 -264)');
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
  function arrow(sv, x1, y1, x2, y2, col, w) {
    sv = host(sv);
    var gg = g(sv);
    S(gg, 'line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || '#b9ae9c', 'stroke-width': w || 2.4, 'stroke-linecap': 'round' });
    var a = Math.atan2(y2 - y1, x2 - x1), L = 9;
    S(gg, 'path', { d: 'M' + x2 + ',' + y2 + 'L' + (x2 - L * Math.cos(a - .45)) + ',' + (y2 - L * Math.sin(a - .45)) + 'L' + (x2 - L * Math.cos(a + .45)) + ',' + (y2 - L * Math.sin(a + .45)) + 'Z', fill: col || '#b9ae9c' });
    return gg;
  }
  function pill(sv, x, y, v, fill, ink, size, stroke) {
    sv = host(sv);
    var w = Math.max(58, (String(v).length * (size || 15) * 0.52) + 26);
    var box = K.rr(sv, -w / 2, -15, w, 30, 15, fill || '#fff', stroke || '#e2ddd2', 1.6);
    var gg = g(sv); gg.appendChild(box);
    text(gg, 0, 6, v, size || 15, ink || C.ink, 900, { a: 'middle' });
    at(gg, x, y); return gg;
  }
  function house(sv, x, y, s, fill, stroke) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    S(gg, 'path', { d: 'M-34,0 L-34,-30 L0,-54 L34,-30 L34,0 Z', fill: fill || '#fdf3e2', stroke: stroke || '#c8b18a', 'stroke-width': 2.2 });
    S(gg, 'rect', { x: -9, y: -22, width: 18, height: 22, rx: 3, fill: stroke || '#c8b18a' });
    S(gg, 'rect', { x: 12, y: -26, width: 12, height: 10, rx: 2, fill: '#bcd8ea', stroke: stroke || '#c8b18a', 'stroke-width': 1.6 });
    S(gg, 'rect', { x: -26, y: -26, width: 12, height: 10, rx: 2, fill: '#bcd8ea', stroke: stroke || '#c8b18a', 'stroke-width': 1.6 });
    at(gg, x, y, s); return gg;
  }
  function mount(sv, x, y, w, col, snow) {
    sv = host(sv);
    var gg = g(sv), h = w * .52;
    S(gg, 'path', { d: 'M' + (-w / 2) + ',0 L' + (-w * .12) + ',' + (-h) + ' L' + (w * .16) + ',' + (-h * .45) + ' L' + (w * .3) + ',' + (-h * .72) + ' L' + (w / 2) + ',0 Z', fill: col || '#cbb28d' });
    if (snow) S(gg, 'path', { d: 'M' + (-w * .12) + ',' + (-h) + ' L' + (-w * .04) + ',' + (-h * .72) + ' L' + (-w * .2) + ',' + (-h * .7) + ' Z', fill: '#ffffff', opacity: .92 });
    at(gg, x, y); return gg;
  }
  function lake(sv, x, y, w, h) {
    sv = host(sv);
    var gg = g(sv);
    S(gg, 'ellipse', { cx: 0, cy: 0, rx: w / 2, ry: h / 2, fill: '#8fd0e6', stroke: '#5aa9c4', 'stroke-width': 2 });
    for (var i = 1; i <= 2; i++) S(gg, 'path', { d: 'M' + (-w * .28) + ',' + (-h * .12 * i) + ' q' + (w * .14) + ',' + (-6 * i) + ' ' + (w * .3) + ',0', fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: .75 });
    at(gg, x, y); return gg;
  }
  function sea(sv, x, y, w, h, label) {
    sv = host(sv);
    var gg = g(sv);
    K.rr(gg, -w / 2, -h / 2, w, h, 14, K.grad(sv, [['#bfe6f2', 0], ['#93cfe4', 1]], { vertical: 1 }), '#7bbdd4', 2);
    for (var i = 1; i <= 3; i++) S(gg, 'path', { d: 'M' + (-w / 2 + 10) + ',' + (-h / 2 + i * (h / 4)) + ' q' + (w * .12) + ',-7 ' + (w * .24) + ',0 t' + (w * .24) + ',0 t' + (w * .24) + ',0', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.2, opacity: .8 });
    if (label) text(gg, 0, 6, label, 16, '#2c6c86', 900, { a: 'middle' });
    at(gg, x, y); return gg;
  }
  function bar(sv, x, y, w, h, fill, stroke) {
    sv = host(sv);
    var gg = g(sv);
    K.rr(gg, 0, 0, w, h, h / 2, fill || '#e9f2f8', stroke || null, 0);
    at(gg, x, y); return gg;
  }
  function iconCircle(sv, x, y, r, fill, stroke) {
    sv = host(sv);
    var gg = g(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: r, fill: fill || '#fff', stroke: stroke || '#e2ddd2', 'stroke-width': 2 });
    at(gg, x, y); return gg;
  }
  function grape(sv, x, y, s) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    S(gg, 'path', { d: 'M0,-26 q10,-8 16,-2', fill: 'none', stroke: '#4b8b3b', 'stroke-width': 3 });
    for (var r = 0; r < 4; r++) for (var c = 0; c <= r; c++)
      S(gg, 'circle', { cx: (c - r / 2) * 11, cy: -14 + r * 10, r: 5.2, fill: r % 2 ? '#7d4d9b' : '#8f5cb0', stroke: '#5f3977', 'stroke-width': 1.2 });
    at(gg, x, y, s); return gg;
  }
  function cotton(sv, x, y, s) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    S(gg, 'path', { d: 'M0,26 L0,-4', stroke: '#6b7f4a', 'stroke-width': 3 });
    [[-9, -12], [0, -18], [9, -12], [-4, -4], [5, -3]].forEach(function (p, i) {
      S(gg, 'circle', { cx: p[0], cy: p[1], r: 7.5, fill: '#ffffff', stroke: '#ddd6c6', 'stroke-width': 1.6 });
    });
    at(gg, x, y, s); return gg;
  }
  function derrick(sv, x, y, s) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    S(gg, 'path', { d: 'M-18,26 L0,-30 L18,26 Z', fill: 'none', stroke: '#8d7451', 'stroke-width': 3 });
    S(gg, 'line', { x1: -12, y1: 12, x2: 12, y2: 12, stroke: '#8d7451', 'stroke-width': 2 });
    S(gg, 'rect', { x: -22, y: 26, width: 44, height: 7, rx: 3, fill: '#b49a72' });
    at(gg, x, y, s); return gg;
  }
  function rug(sv, x, y, w, h) {
    sv = host(sv);
    var gg = g(sv);
    K.rr(gg, -w / 2, -h / 2, w, h, 4, '#b8433a', '#8c2f28', 2);
    K.rr(gg, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 3, '#e8c37a', null, 0);
    K.rr(gg, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 2, '#b8433a', null, 0);
    S(gg, 'path', { d: 'M0,' + (-h / 2 + 18) + ' L' + (w / 2 - 18) + ',0 L0,' + (h / 2 - 18) + ' L' + (-w / 2 + 18) + ',0 Z', fill: '#f0d9a6', opacity: .9 });
    at(gg, x, y); return gg;
  }
  function church(sv, x, y, s) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    S(gg, 'rect', { x: -26, y: -6, width: 52, height: 34, rx: 3, fill: '#e5d6bd', stroke: '#b9a482', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M-30,-6 L0,-34 L30,-6 Z', fill: '#cdb795', stroke: '#b9a482', 'stroke-width': 2 });
    S(gg, 'rect', { x: -6, y: 6, width: 12, height: 22, rx: 6, fill: '#8a6f4d' });
    S(gg, 'circle', { cx: -16, cy: 6, r: 4, fill: '#a9c6da' });
    at(gg, x, y, s); return gg;
  }
  function chess(sv, x, y, w) {
    sv = host(sv);
    var gg = g(sv), n = 4, cw = w / n;
    K.rr(gg, -w / 2, -cw / 2, w, cw, 4, '#fff8ea', '#cdbfa5', 1.6);
    for (var r = 0; r < 1; r++) for (var c = 0; c < n; c++) if (c % 2 === 0) S(gg, 'rect', { x: -w / 2 + c * cw, y: -cw / 2, width: cw, height: cw, fill: '#5a4630' });
    S(gg, 'circle', { cx: -w * .12, cy: 0, r: cw * .26, fill: '#3b2c1b' });
    S(gg, 'circle', { cx: w * .18, cy: 0, r: cw * .26, fill: '#fffdf7', stroke: '#3b2c1b', 'stroke-width': 1.6 });
    at(gg, x, y); return gg;
  }
  function truck(sv, x, y, s) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    K.rr(gg, -44, -18, 46, 30, 4, '#dbe7f2', '#9fb4c8', 1.8);
    K.rr(gg, 2, -12, 26, 24, 4, '#e8b86a', '#c1913f', 1.8);
    [[-26, 14], [12, 14]].forEach(function (p) { S(gg, 'circle', { cx: p[0], cy: p[1], r: 6, fill: '#5a6a7a' }); });
    at(gg, x, y, s); return gg;
  }
  function book(sv, x, y, s) {
    sv = host(sv);
    var gg = g(sv); s = s || 1;
    K.rr(gg, -40, -30, 80, 60, 6, '#fdfbf3', '#d8cdb4', 2);
    for (var i = 0; i < 4; i++) S(gg, 'rect', { x: -30, y: -20 + i * 12, width: i === 3 ? 34 : 60, height: 5, rx: 2.5, fill: '#e3dbc9' });
    S(gg, 'line', { x1: 0, y1: -30, x2: 0, y2: 30, stroke: '#cfc4ac', 'stroke-width': 2 });
    at(gg, x, y, s); return gg;
  }

  /* ── ۱. همسایگی ── */
  A.neighbors = function (sv) {
    bg(sv, '#f8f7f2'); stage(sv);
    var head = card(sv, 320, 112, 440, 56, '#fdf7ea', '#e6d6b4');
    text(head, 0, -6, 'همسایه یعنی چه؟', 16, '#8a6a34', 900);
    text(head, 0, 18, 'خانه‌هایی که دیوارشان به هم می‌رسد', 16, C.ink, 800);
    var hs = [house(sv, 170, 300, 1), house(sv, 300, 300, 1.1), house(sv, 430, 300, .95), house(sv, 560, 300, 1.05)];
    hs[1].setAttribute('filter', K.shadow(sv, 6));
    var fence = S(sv, 'line', { x1: 110, y1: 316, x2: 640, y2: 316, stroke: '#cbbfa8', 'stroke-width': 3, 'stroke-dasharray': '8 8' });
    var iran = pill(sv, 300, 404, 'ایران', '#fff6e5', '#8a5a12', 18, '#e0c68e');
    var near = pill(sv, 470, 404, 'کشورهای همسایه', '#eef7f9', '#1c6070', 16, '#bfdde6');
    var note = card(sv, 380, 462, 520, 48, '#ffffff', '#e6e2d8', 1.5);
    text(note, 0, 0, 'مرز مشترک، همسایگی می‌سازد؛ مثل خانه‌های یک کوچه', 15, '#4a5568', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 320, 112, P(0, .05, .8));
      hs.forEach(function (h, i) { up(h, 18, P(1, .06 + i * .12, .7)); });
      op(fence, P(1, .35, .5));
      pop(iran, 300, 404, P(2, .05, .7));
      up(near, 12, P(3, .1, .7));
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۲. هفت همسایه و پهناورترین ── */
  A.sevenmap = function (sv) {
    bg(sv, '#f6f9fb'); stage(sv);
    var land = g(sv);
    S(land, 'path', { d: 'M300,196 L360,182 L410,190 L452,214 L470,262 L498,286 L492,330 L462,360 L430,392 L392,394 L356,374 L330,340 L304,300 L292,250 Z', fill: '#fdf1c9', stroke: '#d9c07a', 'stroke-width': 3 });
    text(land, 380, 306, 'ایران', 20, '#8a5a12', 900, { a: 'middle' });
    var seven = [
      ['ترکیه', 120, 172, '#eef2f8'], ['عراق', 158, 306, '#fdf8ee'], ['آذربایجان', 330, 150, '#eef7f9'],
      ['ارمنستان', 206, 160, '#fdeff3'], ['ترکمنستان', 505, 150, '#eefaf1'], ['افغانستان', 612, 232, '#f6f0fb'], ['پاکستان', 596, 350, '#fdf3e2']
    ];
    var lines = seven.map(function (n) {
      var dx = n[1] - 380, dy = n[2] - 300, L = Math.sqrt(dx * dx + dy * dy) || 1;
      return arrow(sv, 380 + dx / L * 116, 300 + dy / L * 94, n[1] - dx / L * 48, n[2] - dy / L * 24, '#c8cfd8', 1.8);
    });
    var pills = seven.map(function (n) { return pill(sv, n[1], n[2], n[0], n[3], '#374151', 14, '#e0dcd2'); });
    var count = card(sv, 380, 66, 300, 44, '#eaf6f1', '#c5e0d5');
    text(count, 0, 0, 'هفت همسایهٔ خشکی', 16, '#17614f', 900);
    var wide = chip(sv, 380, 452, 'ایران از همهٔ همسایه‌ها پهناورتر است', '#fff6e5', '#8a5a12', 15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      op(land, P(0, .05, .7));
      pop(count, 380, 66, P(0, .1, .8));
      lines.forEach(function (l, i) { op(l, P(1, .05 + i * .06, .5)); });
      pills.forEach(function (p, i) { up(p, 14, P(2, .05 + i * .07, .6)); });
      up(wide, 10, P(4, .05, .7));
    };
  };

  /* ── ۳. شمال ایران ── */
  function compass(sv, x, y) {
    var gg = g(sv);
    S(gg, 'circle', { cx: 0, cy: 0, r: 30, fill: '#ffffff', stroke: '#d7d1c3', 'stroke-width': 2 });
    S(gg, 'path', { d: 'M0,-22 L7,2 L0,-2 L-7,2 Z', fill: '#c2255c' });
    text(gg, 0, 18, 'شمال', 10, '#8a5a12', 800, { a: 'middle' });
    at(gg, x, y); return gg;
  }
  A.north = function (sv) {
    bg(sv, '#f7f8f5'); stage(sv);
    var c = compass(sv, 640, 110);
    var head = card(sv, 300, 104, 380, 46, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'نقشه‌خوانی ۱ · شمال ایران', 16, '#1c6070', 900);
    var iran = K.rr(sv, 300, 214, 160, 130, 22, '#fdf1c9', '#d9c07a', 3); at(iran, 0, 0);
    text(sv, 380, 292, 'ایران', 18, '#8a5a12', 900, { a: 'middle' });
    var names = [['آذربایجان', 210, 176], ['ارمنستان', 322, 162], ['ترکمنستان', 500, 172]];
    var pills = names.map(function (n) { return pill(sv, n[1], n[2], n[0], '#ffffff', '#1c6070', 14, '#bfdde6'); });
    var arc = S(sv, 'path', { d: 'M300,150 q80,-44 220,-6', fill: 'none', stroke: '#9fc3cf', 'stroke-width': 2.4, 'stroke-dasharray': '7 7' });
    var note = card(sv, 380, 418, 560, 52, '#ffffff', '#e6e2d8', 1.5);
    text(note, 0, -8, 'سه کشور در شمال ایران', 14, '#6b7280', 800);
    text(note, 0, 14, 'آذربایجان · ارمنستان · ترکمنستان', 17, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 104, P(0, .05, .8));
      op(iran, P(1, .05, .7));
      op(arc, P(1, .35, .6));
      pills.forEach(function (p, i) { up(p, 14, P(2, .05 + i * .16, .7)); });
      up(note, 12, P(2, .5, .7));
      op(c, P(0, .4, .6));
    };
  };

  /* ── ۴. شرق ایران ── */
  A.east = function (sv) {
    bg(sv, '#f8f7f4'); stage(sv);
    var head = card(sv, 300, 104, 380, 46, '#fdf3e2', '#e8d3ae');
    text(head, 0, 0, 'نقشه‌خوانی ۲ · شرق ایران', 16, '#8a5a12', 900);
    var iran = K.rr(sv, 286, 208, 150, 132, 22, '#fdf1c9', '#d9c07a', 3); at(iran, 0, 0);
    text(sv, 361, 288, 'ایران', 18, '#8a5a12', 900, { a: 'middle' });
    var afg = pill(sv, 512, 226, 'افغانستان', '#f6f0fb', '#5b3b8a', 15, '#ded0ee');
    var pak = pill(sv, 528, 322, 'پاکستان', '#eefaf1', '#1c6045', 15, '#c3e3cf');
    var a1 = arrow(sv, 366, 258, 470, 230, '#cbbfa8', 2.2), a2 = arrow(sv, 366, 300, 480, 320, '#cbbfa8', 2.2);
    var note = card(sv, 380, 420, 540, 54, '#ffffff', '#e6e2d8', 1.5);
    text(note, 0, -8, 'همسایگان شرقی ایران', 14, '#6b7280', 800);
    text(note, 0, 14, 'افغانستان و پاکستان', 18, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 104, P(0, .05, .8));
      op(iran, P(0, .4, .6));
      op(a1, P(1, .1, .6)); up(afg, 14, P(2, .05, .7));
      op(a2, P(1, .3, .6)); up(pak, 14, P(2, .4, .7));
      up(note, 12, P(2, .7, .6));
    };
  };

  /* ── ۵. غرب ایران ── */
  A.west = function (sv) {
    bg(sv, '#f8f8f6'); stage(sv);
    var head = card(sv, 300, 104, 380, 46, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'نقشه‌خوانی ۳ · غرب ایران', 16, '#2f4f8a', 900);
    var iran = K.rr(sv, 320, 208, 150, 132, 22, '#fdf1c9', '#d9c07a', 3); at(iran, 0, 0);
    text(sv, 395, 288, 'ایران', 18, '#8a5a12', 900, { a: 'middle' });
    var iraq = pill(sv, 180, 300, 'عراق', '#fdf8ee', '#8a5a12', 16, '#e8dcc2');
    var tur = pill(sv, 196, 208, 'ترکیه', '#eef2f8', '#2f4f8a', 16, '#c9d6e6');
    var a1 = arrow(sv, 340, 292, 250, 300, '#cbbfa8', 2.2), a2 = arrow(sv, 344, 240, 258, 214, '#cbbfa8', 2.2);
    var yes = card(sv, 380, 420, 480, 52, '#eaf6f1', '#c5e0d5');
    text(yes, 0, 0, 'بله · ترکیه و عراق همسایگان غربی‌اند', 17, '#17614f', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 104, P(0, .05, .8));
      op(iran, P(0, .4, .6));
      op(a1, P(1, .1, .6)); up(iraq, 14, P(1, .4, .7));
      op(a2, P(1, .3, .6)); up(tur, 14, P(2, .1, .7));
      up(yes, 12, P(2, .45, .7));
    };
  };

  /* ── ۶. کوچک‌ترین همسایه ── */
  A.smallest = function (sv) {
    bg(sv, '#f8f7f3'); stage(sv);
    var head = card(sv, 380, 104, 420, 46, '#fdeff3', '#ecc9d6');
    text(head, 0, 0, 'نقشه‌خوانی ۴ · کم‌وسعت‌ترین همسایه', 16, '#a8446a', 900);
    var rows = [['ترکیه', 783356, '#c9d6e6'], ['پاکستان', 796095, '#c3e3cf'], ['افغانستان', 652000, '#ded0ee'], ['ترکمنستان', 488100, '#d5e8d8'], ['عراق', 438317, '#f0e3c8'], ['آذربایجان', 86600, '#bfdde6'], ['ارمنستان', 29800, '#ecc9d6']];
    var maxA = 796095;
    var bars = rows.map(function (r, i) {
      var y = 168 + i * 40, w = Math.max(12, r[1] / maxA * 330);
      var gg = g(sv);
      text(gg, 692, 6, r[0], 14, '#4b5563', 900, { a: 'start' });
      K.rr(gg, 545 - w, -10, w, 20, 10, r[2], null, 0);
      text(gg, 545 - w - 10, 6, fa_km(r[1]), 12, '#6b7280', 800, { a: 'end' });
      gg.setAttribute('transform', 'translate(0 ' + y + ')');
      return gg;
    });
    var call = card(sv, 380, 462, 560, 50, '#fff6e5', '#e6cf9f');
    text(call, -150, 0, 'کوچک‌ترین:', 15, '#8a5a12', 900);
    text(call, 70, 0, 'ارمنستان · ۲۹٬۸۰۰ کیلومتر مربّع', 16, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 380, 104, P(0, .05, .8));
      bars.forEach(function (b, i) { op(b, P(1, .04 + i * .06, .5)); });
      up(call, 10, P(3, .05, .7));
    };
  };
  function fa_km(v) { return v.toLocaleString('fa-IR'); }

  /* ── ۷. دریای خزر ── */
  A.caspian = function (sv) {
    bg(sv, '#f7fafb'); stage(sv);
    var head = card(sv, 300, 100, 380, 46, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'نقشه‌خوانی ۵ · دریای خزر', 16, '#1c6070', 900);
    var s = sea(sv, 380, 176, 560, 66, 'دریای خزر');
    var iran = K.rr(sv, 320, 240, 130, 92, 18, '#fdf1c9', '#d9c07a', 3); at(iran, 0, 0);
    text(sv, 385, 292, 'ایران', 17, '#8a5a12', 900, { a: 'middle' });
    var az = pill(sv, 276, 264, 'آذربایجان', '#ffffff', '#1c6070', 14, '#bfdde6');
    var tm = pill(sv, 490, 264, 'ترکمنستان', '#ffffff', '#1c6070', 14, '#bfdde6');
    var note = card(sv, 380, 408, 540, 52, '#eef7f9', '#bfdde6');
    text(note, 0, -8, 'مانند ایران به دریای خزر راه دارند', 14, '#1c6070', 800);
    text(note, 0, 14, 'جمهوری آذربایجان و ترکمنستان', 17, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 100, P(0, .05, .8));
      pop(s, 380, 176, P(1, .05, .7));
      op(iran, P(1, .35, .6));
      up(az, 12, P(2, .05, .7)); up(tm, 12, P(2, .3, .7));
      up(note, 12, P(2, .55, .6));
    };
  };

  /* ── ۸. دریای عمان ── */
  A.oman = function (sv) {
    bg(sv, '#f8fafb'); stage(sv);
    var head = card(sv, 300, 100, 400, 46, '#eefaf1', '#c3e3cf');
    text(head, 0, 0, 'نقشه‌خوانی ۶ · دریای عمان', 16, '#1c6045', 900);
    var iran = K.rr(sv, 250, 170, 250, 100, 18, '#fdf1c9', '#d9c07a', 3); at(iran, 0, 0);
    text(sv, 375, 222, 'ایران', 17, '#8a5a12', 900, { a: 'middle' });
    var pak = pill(sv, 560, 196, 'پاکستان', '#eefaf1', '#1c6045', 15, '#c3e3cf');
    var s = sea(sv, 400, 330, 580, 74, 'دریای عمان');
    var a1 = arrow(sv, 320, 272, 330, 292, '#9ec9b6', 2.4), a2 = arrow(sv, 545, 232, 500, 296, '#9ec9b6', 2.4);
    var note = card(sv, 380, 426, 520, 50, '#ffffff', '#e6e2d8', 1.5);
    text(note, 0, 0, 'پاکستان، مانند ایران، به دریای عمان راه دارد', 16, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 100, P(0, .05, .8));
      op(iran, P(0, .4, .6));
      up(pak, 12, P(1, .1, .7)); op(a2, P(1, .45, .5));
      pop(s, 400, 330, P(2, .05, .7)); op(a1, P(2, .35, .5));
      up(note, 12, P(2, .55, .6));
    };
  };

  /* ── ۹. جدول مساحت، جمعیت، پایتخت ── */
  A.table = function (sv) {
    bg(sv, '#f8f8f5'); stage(sv);
    var head = card(sv, 300, 96, 420, 44, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'جدول کشورهای همسایهٔ ایران', 16, '#2f4f8a', 900);
    var cols = [['کشور', 606], ['مساحت', 452], ['جمعیت', 316], ['پایتخت', 168]];
    var hdr = card(sv, 380, 152, 600, 38, '#fdfbf5', '#e6e2d8', 1.5, 8);
    cols.forEach(function (c) { text(hdr, c[1] - 380, 5, c[0], 14, '#6b7280', 900); });
    var data = [['پاکستان', '۷۹۶٬۰۹۵', '۲۳۱٫۴', 'اسلام‌آباد'], ['ترکیه', '۷۸۳٬۳۵۶', '۸۴٫۷', 'آنکارا'], ['ایران', '۱٬۶۴۸٬۱۹۵', '۸۷', 'تهران'], ['ارمنستان', '۲۹٬۸۰۰', '۲٫۷', 'ایروان']];
    var rows = data.map(function (r, i) {
      var y = 178 + i * 40;
      var c = card(sv, 380, y, 600, 36, i === 0 ? '#fff6e5' : '#ffffff', '#ece7db', 1.2, 8);
      text(c, 606 - 380, 5, r[0], 14, C.ink, 900);
      text(c, 452 - 380, 5, r[1], 13, '#4b5563', 800);
      text(c, 316 - 380, 5, r[2], 13, '#4b5563', 800);
      text(c, 168 - 380, 5, r[3], 13, '#4b5563', 800);
      return c;
    });
    var note = card(sv, 380, 412, 560, 56, '#eaf6f1', '#c5e0d5');
    text(note, 0, -10, 'پرجمعیت‌ترین: پاکستان ۲۳۱٫۴ میلیون', 15, '#17614f', 900);
    text(note, 0, 12, 'کم‌جمعیت‌ترین: ارمنستان ۲٫۷ میلیون', 14, '#3d6b58', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 96, P(0, .05, .8));
      pop(hdr, 380, 152, P(0, .4, .6));
      rows.forEach(function (r, i) { up(r, 12, P(1, .05 + i * .1, .6)); });
      up(note, 12, P(3, .05, .7));
    };
  };

  /* ── ۱۰. سفر به همسایه‌ها ── */
  A.travel = function (sv) {
    bg(sv, '#f7f9fb'); stage(sv);
    var head = card(sv, 300, 100, 460, 46, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'نقشه‌خوانی ۷ · تجربهٔ سفر', 16, '#1c6070', 900);
    var path = S(sv, 'path', { d: 'M150,360 q120,-140 300,-120 t160,60', fill: 'none', stroke: '#9fc3cf', 'stroke-width': 3, 'stroke-dasharray': '9 9' });
    var dots = [[150, 360], [300, 246], [452, 232], [612, 300]].map(function (p, i) {
      return S(sv, 'circle', { cx: p[0], cy: p[1], r: i === 3 ? 9 : 6, fill: i === 3 ? '#c2255c' : '#1c7ed6', opacity: 1 });
    });
    var bubbles = [
      chip(sv, 236, 388, 'ترکیه', '#ffffff', '#2f4f8a', 14),
      chip(sv, 402, 356, 'عراق', '#ffffff', '#8a5a12', 14),
      chip(sv, 566, 372, 'آذربایجان', '#ffffff', '#17614f', 14)
    ];
    var q = card(sv, 380, 152, 520, 60, '#ffffff', '#e6e2d8', 1.5);
    text(q, 0, -8, 'پرسش شخصی', 13, '#a8446a', 900);
    text(q, 0, 14, 'تو به کدام کشور همسایه سفر کرده‌ای؟', 17, C.ink, 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 100, P(0, .05, .8));
      up(q, 12, P(0, .4, .6));
      op(path, P(1, .05, .7));
      dots.forEach(function (d, i) { op(d, P(1, .2 + i * .1, .4)); });
      bubbles.forEach(function (b, i) { up(b, 12, P(2, .05 + i * .18, .7)); });
    };
  };

  /* ── ۱۱. آذربایجان: دو قسمت و نخجوان ── */
  A.azparts = function (sv) {
    bg(sv, '#f8f7f4'); stage(sv);
    var head = card(sv, 300, 98, 440, 44, '#fdf3e2', '#e8d3ae');
    text(head, 0, 0, 'جمهوری آذربایجان · شمال غربی ایران', 16, '#8a5a12', 900);
    var big = card(sv, 300, 210, 260, 120, '#eef7f9', '#bfdde6', 2.4, 26);
    text(big, 0, -14, 'بخش بزرگ‌تر', 15, '#1c6070', 900);
    text(big, 0, 12, 'کنار دریای خزر', 14, '#4b5563', 800);
    var arm = card(sv, 480, 210, 120, 120, '#fdeff3', '#ecc9d6', 2.4, 22);
    text(arm, 0, -10, 'ارمنستان', 14, '#a8446a', 900);
    text(arm, 0, 12, 'در میان', 12, '#7a5462', 800);
    var nax = pill(sv, 300, 366, 'نخجوان · بخش کوچک‌تر', '#fff6e5', '#8a5a12', 15, '#e0c68e');
    var tar = arrow(sv, 480, 292, 380, 350, '#cbbfa8', 2.2);
    var note = card(sv, 380, 446, 560, 48, '#ffffff', '#e6e2d8', 1.5);
    text(note, 0, 0, 'کوهستان در بیشتر جاها؛ جلگهٔ پست در نواحی داخلی و شرقی', 14, '#4b5563', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 98, P(0, .05, .8));
      up(big, 14, P(1, .1, .7));
      up(arm, 14, P(2, .1, .7));
      op(tar, P(3, .05, .6)); up(nax, 12, P(4, .05, .7));
      up(note, 10, P(5, .05, .7));
    };
  };

  /* ── ۱۲. نقشهٔ آذربایجان ── */
  A.azmap = function (sv) {
    bg(sv, '#f8fafb'); stage(sv);
    var head = card(sv, 300, 96, 400, 44, '#eef7f9', '#bfdde6');
    text(head, 0, 0, 'نقشهٔ جمهوری آذربایجان', 16, '#1c6070', 900);
    var shape = S(sv, 'path', { d: 'M250,200 L330,178 L392,196 L420,240 L396,300 L340,332 L286,318 L246,272 Z', fill: '#f2e3bd', stroke: '#c9ab6d', 'stroke-width': 3 });
    var nax = S(sv, 'path', { d: 'M268,338 L320,330 L336,356 L300,376 L262,364 Z', fill: '#f2e3bd', stroke: '#c9ab6d', 'stroke-width': 2.6 });
    var seaC = sea(sv, 520, 216, 170, 190);
    text(sv, 520, 226, 'دریای خزر', 14, '#2c6c86', 900, { a: 'middle' });
    var baku = S(sv, 'circle', { cx: 470, cy: 208, r: 7, fill: '#c2255c', stroke: '#ffffff', 'stroke-width': 2 });
    var bakuLbl = pill(sv, 408, 150, 'باکو · پایتخت', '#fff6e5', '#8a5a12', 13, '#e0c68e');
    var qaf = mount(sv, 300, 186, 76, '#cbb28d', true);
    var tal = mount(sv, 292, 330, 70, '#c2a882', true);
    var l1 = pill(sv, 190, 150, 'کوه‌های قفقاز', '#ffffff', '#4b5563', 12, '#e2ddd2');
    var l2 = pill(sv, 176, 356, 'کوه‌های تالش', '#ffffff', '#4b5563', 12, '#e2ddd2');
    var legend = card(sv, 150, 446, 220, 44, '#fdfbf5', '#e6e2d8', 1.2, 10);
    text(legend, 0, 0, 'راهنما: شهر · پایتخت · رود · کوه', 11, '#6b7280', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 96, P(0, .05, .8));
      op(shape, P(1, .05, .6)); op(nax, P(1, .05, .6));
      pop(seaC, 520, 216, P(1, .3, .6));
      op(baku, P(2, .05, .6)); up(bakuLbl, 10, P(2, .1, .6));
      op(qaf, P(2, .45, .5)); up(l1, 8, P(3, .05, .6));
      op(tal, P(3, .1, .5)); up(l2, 8, P(3, .2, .6));
      op(legend, P(4, .05, .6));
    };
  };

  /* ── ۱۳. کشاورزی و منابع آذربایجان ── */
  A.azfarm = function (sv) {
    bg(sv, '#f7faf5'); stage(sv);
    var head = card(sv, 300, 96, 420, 44, '#eefaf1', '#c3e3cf');
    text(head, 0, 0, 'کشاورزی و منابع آذربایجان', 16, '#1c6045', 900);
    var cards = [
      [grape(sv, 150, 232, 1.1), 'انگور', 125, 300],
      [cotton(sv, 300, 232, 1.1), 'پنبه', 275, 300],
      [cotton(sv, 450, 232, 1.1), 'توتون', 425, 300],
      [derrick(sv, 600, 232, 1.1), 'نفت و گاز', 575, 300]
    ];
    var boxes = cards.map(function (c) {
      var gg = g(sv);
      K.rr(gg, 0, 0, 130, 108, 16, '#ffffff', '#e3e7dd', 1.8);
      at(gg, c[2], 168);
      return gg;
    });
    var labels = cards.map(function (c) { return text(sv, c[2] + 65, 300, c[1], 15, '#4b5563', 900, { a: 'middle' }); });
    var fish = g(sv);
    S(fish, 'path', { d: 'M-22,0 q16,-14 34,0 q-18,14 -34,0 Z', fill: '#8fd0e6', stroke: '#5aa9c4', 'stroke-width': 2 });
    S(fish, 'path', { d: 'M14,0 l12,-9 l0,18 Z', fill: '#8fd0e6', stroke: '#5aa9c4', 'stroke-width': 2 });
    S(fish, 'circle', { cx: -8, cy: -2, r: 1.8, fill: '#2c6c86' });
    at(fish, 380, 352);
    var fLbl = text(sv, 380, 386, 'ماهیگیری در دریای خزر', 14, '#2c6c86', 900, { a: 'middle' });
    var note = card(sv, 380, 436, 520, 48, '#fff6e5', '#e6cf9f');
    text(note, 0, 0, 'کشور ثروتمند: کشاورزی پربازده + نفت و گاز', 15, '#8a5a12', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 96, P(0, .05, .8));
      boxes.forEach(function (b, i) { up(b, 16, P(1, .05 + i * .12, .6)); });
      labels.forEach(function (l, i) { op(l, P(1, .15 + i * .12, .5)); });
      cards.forEach(function (c, i) { op(c[0], P(2, .05 + i * .1, .5)); });
      op(fish, P(3, .05, .6)); op(fLbl, P(3, .2, .5));
      up(note, 10, P(5, .05, .7));
    };
  };

  /* ── ۱۴. صنایع دستی و مردم آذربایجان ── */
  A.azcraft = function (sv) {
    bg(sv, '#f9f7f4'); stage(sv);
    var head = card(sv, 300, 96, 420, 44, '#fdeff3', '#ecc9d6');
    text(head, 0, 0, 'هنر دست و مردم آذربایجان', 16, '#a8446a', 900);
    var rug1 = rug(sv, 200, 230, 150, 96);
    var pot = g(sv);
    S(pot, 'path', { d: 'M-22,-20 q22,-10 44,0 l-6,34 q-16,10 -32,0 Z', fill: '#d79b6a', stroke: '#a9703f', 'stroke-width': 2 });
    S(pot, 'ellipse', { cx: 0, cy: -20, rx: 22, ry: 6, fill: '#e8b98d', stroke: '#a9703f', 'stroke-width': 2 });
    at(pot, 380, 246);
    var met = g(sv);
    S(met, 'rect', { x: -26, y: -10, width: 52, height: 26, rx: 5, fill: '#c8d3dd', stroke: '#93a3b3', 'stroke-width': 2 });
    S(met, 'circle', { cx: 0, cy: 3, r: 7, fill: '#f0d9a6', stroke: '#b58c33', 'stroke-width': 2 });
    at(met, 560, 240);
    var lbls = [text(sv, 200, 300, 'فرش‌بافی', 14, '#4b5563', 900, { a: 'middle' }), text(sv, 380, 300, 'سفالگری', 14, '#4b5563', 900, { a: 'middle' }), text(sv, 560, 300, 'فلزکاری', 14, '#4b5563', 900, { a: 'middle' })];
    var people = card(sv, 380, 356, 560, 56, '#eef7f9', '#bfdde6');
    text(people, 0, -8, 'مسلمان · زبان ترکی', 15, '#1c6070', 900);
    text(people, 0, 14, 'کنده‌کاری روی اشیا هم رونق دارد', 13, '#4b5563', 800);
    var noruz = card(sv, 380, 432, 380, 48, '#eefaf1', '#c3e3d0');
    text(noruz, 0, 0, 'جشن نوروز، همه‌ساله با شکوه', 15, '#17614f', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 96, P(0, .05, .8));
      op(rug1, P(1, .05, .6)); op(pot, P(1, .2, .6)); op(met, P(1, .35, .6));
      lbls.forEach(function (l, i) { op(l, P(1, .45 + i * .1, .5)); });
      up(people, 12, P(2, .05, .7));
      up(noruz, 12, P(3, .05, .7));
    };
  };

  /* ── ۱۵. دیدنی‌ها، ورزش و غذا ── */
  A.azfood = function (sv) {
    bg(sv, '#f8faf9'); stage(sv);
    var head = card(sv, 300, 92, 420, 42, '#eefaf1', '#c3e3cf');
    text(head, 0, 0, 'دیدنی‌ها، ورزش و غذای آذربایجان', 15, '#1c6045', 900);
    var mt = mount(sv, 210, 250, 150, '#cbb28d', true);
    var seaBox = sea(sv, 420, 216, 150, 64, 'خزر');
    var sights = card(sv, 300, 300, 460, 44, '#ffffff', '#e6e2d8', 1.4);
    text(sights, 0, 0, 'کوه‌ها، دامنه‌های سرسبز و سواحل خزر', 14, '#4b5563', 800);
    var medal = g(sv);
    S(medal, 'circle', { cx: 0, cy: 0, r: 20, fill: '#f0d9a6', stroke: '#b58c33', 'stroke-width': 2.4 });
    S(medal, 'path', { d: 'M-9,14 l-6,16 l9,-6 l6,6 l0,-16', fill: '#c9593f', stroke: '#8f3a28', 'stroke-width': 1.6 });
    at(medal, 130, 356);
    var ch = chess(sv, 300, 356, 72);
    var tea = g(sv);
    S(tea, 'path', { d: 'M-14,-14 l28,0 l-4,26 l-20,0 Z', fill: '#c9593f', stroke: '#8f3a28', 'stroke-width': 2, opacity: .9 });
    S(tea, 'path', { d: 'M-14,-16 q14,-8 28,0', fill: 'none', stroke: '#b58c33', 'stroke-width': 2 });
    at(tea, 470, 352);
    var sport = text(sv, 150, 400, 'کشتی و شطرنج', 13, '#8a5a12', 900, { a: 'middle' });
    var food = card(sv, 470, 408, 300, 46, '#fff6e5', '#e6cf9f');
    text(food, -60, 0, 'پیتی · دلمه', 14, '#8a5a12', 900);
    text(food, 78, 0, 'باقلوا', 13, '#a9703f', 800);
    var drink = text(sv, 470, 386, 'چای سیاه در چایخانه', 12, '#8f3a28', 800, { a: 'middle' });
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 92, P(0, .05, .8));
      op(mt, P(1, .05, .6)); pop(seaBox, 420, 216, P(1, .25, .6));
      up(sights, 10, P(1, .5, .6));
      op(medal, P(2, .05, .6)); op(ch, P(2, .2, .6)); op(sport, P(2, .35, .5));
      op(tea, P(3, .05, .6)); op(drink, P(3, .2, .5));
      up(food, 12, P(4, .05, .7));
      op(mt, P(5, .05, .3));
    };
  };

  /* ── ۱۶. ارمنستان: جغرافیا ── */
  A.armland = function (sv) {
    bg(sv, '#f7f9fb'); stage(sv);
    var head = card(sv, 300, 94, 440, 44, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'جمهوری ارمنستان · کشور کوهستانی', 16, '#2f4f8a', 900);
    var m1 = mount(sv, 200, 268, 190, '#c3b6a4', true);
    var m2 = mount(sv, 350, 268, 230, '#b7a893', true);
    var m3 = mount(sv, 500, 268, 170, '#cbc0b0', true);
    var h4000 = card(sv, 350, 210, 210, 40, '#eef2f8', '#c9d6e6', 1.6);
    text(h4000, 0, 0, 'قلّه‌ها بیش از ۴۰۰۰ متر', 13, '#2f4f8a', 900);
    var lk = lake(sv, 240, 372, 210, 70);
    var lkLbl = text(sv, 240, 410, 'دریاچهٔ سوان · آب شیرین', 13, '#2c6c86', 900, { a: 'middle' });
    var wint = chip(sv, 480, 340, 'زمستان: سرد و پربرف', '#eef7f9', '#1c6070', 13);
    var summ = chip(sv, 480, 384, 'تابستان: معتدل و خشک', '#fff6e5', '#8a5a12', 13);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 94, P(0, .05, .8));
      op(m1, P(1, .05, .6)); op(m2, P(1, .18, .6)); op(m3, P(1, .3, .6));
      up(h4000, 10, P(1, .45, .6));
      pop(lk, 240, 372, P(2, .05, .7)); op(lkLbl, P(2, .2, .5));
      up(wint, 10, P(3, .05, .6));
      up(summ, 10, P(3, .3, .6));
    };
  };

  /* ── ۱۷. نقشهٔ ارمنستان ── */
  A.armmap = function (sv) {
    bg(sv, '#f8f9fb'); stage(sv);
    var head = card(sv, 300, 96, 400, 44, '#eef2f8', '#c9d6e6');
    text(head, 0, 0, 'نقشهٔ ارمنستان', 16, '#2f4f8a', 900);
    var shape = S(sv, 'path', { d: 'M300,180 L400,190 L448,236 L430,300 L470,344 L420,392 L352,376 L300,330 L286,252 Z', fill: '#f2e3bd', stroke: '#c9ab6d', 'stroke-width': 3 });
    var yer = S(sv, 'circle', { cx: 372, cy: 276, r: 8, fill: '#c2255c', stroke: '#fff', 'stroke-width': 2 });
    var yerLbl = pill(sv, 372, 232, 'ایروان · پایتخت', '#fff6e5', '#8a5a12', 13, '#e0c68e');
    var lk = lake(sv, 430, 210, 90, 44);
    var lkLbl = pill(sv, 500, 168, 'دریاچهٔ سوان', '#eef7f9', '#1c6070', 12, '#bfdde6');
    var roads = S(sv, 'path', { d: 'M372,284 L300,330 M372,284 L330,340 M372,284 L420,360 M372,284 L440,320', fill: 'none', stroke: '#9fc3cf', 'stroke-width': 2, 'stroke-dasharray': '5 5' });
    var nb = pill(sv, 200, 168, 'ارمنستان', '#fdeff3', '#a8446a', 13, '#ecc9d6');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 96, P(0, .05, .8));
      op(shape, P(0, .35, .6));
      pop(lk, 430, 210, P(1, .05, .6)); up(lkLbl, 10, P(1, .2, .6));
      op(yer, P(2, .05, .6)); up(yerLbl, 10, P(2, .1, .6));
      op(roads, P(3, .05, .7));
      up(nb, 10, P(4, .05, .6));
    };
  };

  /* ── ۱۸. صنعت و صنایع دستی ارمنستان ── */
  A.armindustry = function (sv) {
    bg(sv, '#f8f7f4'); stage(sv);
    var head = card(sv, 300, 94, 420, 44, '#fdf8ee', '#e8dcc2');
    text(head, 0, 0, 'صنعت و صنایع دستی ارمنستان', 16, '#8a5a12', 900);
    var fac = g(sv);
    S(fac, 'rect', { x: -60, y: -30, width: 120, height: 62, rx: 6, fill: '#e3e9f0', stroke: '#a8b6c6', 'stroke-width': 2 });
    S(fac, 'path', { d: 'M-60,-30 l30,-26 l0,26 Z', fill: '#c9d6e6', stroke: '#a8b6c6', 'stroke-width': 2 });
    S(fac, 'path', { d: 'M-30,-30 l30,-26 l0,26 Z', fill: '#c9d6e6', stroke: '#a8b6c6', 'stroke-width': 2 });
    for (var i = 0; i < 3; i++) S(fac, 'rect', { x: -44 + i * 34, y: 0, width: 20, height: 22, rx: 3, fill: '#b7c9da' });
    at(fac, 240, 250);
    var lbl1 = text(sv, 240, 300, 'الکتریکی · شیمیایی · لاستیک', 13, '#4b5563', 900, { a: 'middle' });
    var imp = truck(sv, 490, 246, 1.1);
    var lbl2 = text(sv, 490, 300, 'موادّ اوّلیه از خارج', 13, '#8a5a12', 900, { a: 'middle' });
    var a = arrow(sv, 400, 244, 430, 244, '#cbbfa8', 2.4);
    var crafts = card(sv, 380, 352, 600, 46, '#ffffff', '#e6e2d8', 1.4);
    text(crafts, 0, 0, 'منبّت‌کاری · عروسک چوبی · فرش و گلیم · جواهرسازی', 14, C.ink, 800);
    var note = card(sv, 380, 420, 560, 50, '#eaf6f1', '#c5e0d5');
    text(note, 0, 0, 'کم‌وسعت و فقیر از نظر منابع معدنی', 15, '#17614f', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 94, P(0, .05, .8));
      op(fac, P(1, .05, .6)); op(lbl1, P(1, .2, .5));
      op(a, P(2, .05, .5)); op(imp, P(2, .1, .6)); op(lbl2, P(2, .25, .5));
      up(crafts, 10, P(3, .05, .7));
      up(note, 10, P(4, .05, .7));
    };
  };

  /* ── ۱۹. مردم، دیدنی‌ها و غذای ارمنستان ── */
  A.armpeople = function (sv) {
    bg(sv, '#f9f8f5'); stage(sv);
    var head = card(sv, 300, 92, 420, 42, '#fdeff3', '#ecc9d6');
    text(head, 0, 0, 'مردم، دیدنی‌ها و غذای ارمنستان', 15, '#a8446a', 900);
    var ch = church(sv, 190, 236, 1.2);
    var ski = g(sv);
    S(ski, 'path', { d: 'M-40,26 L0,-30 L40,26 Z', fill: '#dfe6ec', stroke: '#a8b6c6', 'stroke-width': 2 });
    S(ski, 'path', { d: 'M-14,26 L10,4 L26,26 Z', fill: '#ffffff', opacity: .9 });
    S(ski, 'line', { x1: -30, y1: 34, x2: 30, y2: 34, stroke: '#8a6f4d', 'stroke-width': 3 });
    at(ski, 380, 232);
    var c2 = chess(sv, 566, 236, 78);
    var lbls = [text(sv, 190, 292, 'کلیساها', 13, '#4b5563', 900, { a: 'middle' }), text(sv, 380, 292, 'پیست اسکی', 13, '#4b5563', 900, { a: 'middle' }), text(sv, 566, 292, 'شطرنج', 13, '#4b5563', 900, { a: 'middle' })];
    var ppl = card(sv, 380, 348, 560, 50, '#eef2f8', '#c9d6e6');
    text(ppl, 0, 0, 'زبان ارمنی · ۹۸٪ مسیحی ارمنی', 15, '#2f4f8a', 900);
    var fd = card(sv, 380, 418, 560, 50, '#fff6e5', '#e6cf9f');
    text(fd, 0, 0, 'کباب · دلمه · آش با ادویهٔ تند · ماهی ایشخان', 13, '#8a5a12', 800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 92, P(0, .05, .8));
      op(ch, P(1, .05, .6)); op(ski, P(1, .25, .6)); op(c2, P(1, .45, .6));
      lbls.forEach(function (l, i) { op(l, P(1, .55 + i * .08, .4)); });
      up(ppl, 10, P(2, .05, .7));
      up(fd, 10, P(4, .05, .7));
      op(ch, P(5, .05, .3));
    };
  };

  /* ── ۲۰. فعالیت ۸ و کاربرگهٔ ۱۰ ── */
  A.activity8 = function (sv) {
    bg(sv, '#f8f7f3'); stage(sv);
    var head = card(sv, 300, 96, 420, 44, '#fdf7ea', '#e6d6b4');
    text(head, 0, 0, 'فعالیت ۸ · کاربرگهٔ شمارهٔ ۱۰', 16, '#8a6a34', 900);
    var bk = book(sv, 200, 230, 1.2);
    var map = g(sv);
    S(map, 'path', { d: 'M-46,-32 L46,-32 L46,32 L-46,32 Z', fill: '#eef7f9', stroke: '#bfdde6', 'stroke-width': 2 });
    S(map, 'path', { d: 'M-24,-14 q20,-12 40,4 q-6,26 -30,26 q-12,-16 -10,-30 Z', fill: '#fdf1c9', stroke: '#d9c07a', 'stroke-width': 2 });
    at(map, 380, 230);
    var tab = g(sv);
    K.rr(tab, -46, -30, 92, 60, 6, '#ffffff', '#d8cdb4', 2);
    for (var r = 0; r < 3; r++) S(tab, 'rect', { x: -38, y: -20 + r * 15, width: 76, height: 8, rx: 3, fill: r === 0 ? '#e8dcc2' : '#eeeade' });
    at(tab, 560, 230);
    var lbls = [text(sv, 200, 292, 'درس را بخوان', 13, '#4b5563', 900, { a: 'middle' }), text(sv, 380, 292, 'روی نقشه پیدا کن', 13, '#1c6070', 900, { a: 'middle' }), text(sv, 560, 292, 'در جدول بنویس', 13, '#8a5a12', 900, { a: 'middle' })];
    var steps = card(sv, 380, 356, 560, 56, '#ffffff', '#e6e2d8', 1.4);
    text(steps, 0, -8, '۱ خواندن متن  ۲ یافتن روی نقشه  ۳ نوشتن در جدول', 13, '#6b7280', 800);
    text(steps, 0, 14, 'پاسخ را از متن درس بردار، نه از حافظه', 14, C.ink, 900);
    var note = card(sv, 380, 430, 520, 46, '#eefaf1', '#c3e3d0');
    text(note, 0, 0, 'آذربایجان و ارمنستان، همسایه‌های شمال غربی', 14, '#17614f', 900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .22); };
    return function (t, P) {
      life(x && x.clk != null ? x.clk : t);
      pop(head, 300, 96, P(0, .05, .8));
      op(bk, P(0, .4, .6));
      op(map, P(1, .05, .6)); op(tab, P(1, .25, .6));
      lbls.forEach(function (l, i) { op(l, P(1, .4 + i * .08, .4)); });
      up(steps, 10, P(2, .05, .7));
      up(note, 10, P(3, .05, .7));
      op(bk, P(4, .05, .3));
    };
  };

  return A;
});
