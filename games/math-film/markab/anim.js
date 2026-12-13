/*!
 * math-film/markab/anim.js — پویانمایی فیلم ۲۴ «جمع و تفریق عددهای مخلوط» (ریاضی پنجم، صص ۴۶–۵۰)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. هر جمع و تفریق با نوار کسری نمایش می‌یابد؛ مخرج مشترک پیدا می‌شود و هر کسر با کمان ×k به مخرج تبدیل می‌شود؛
 * صورت‌ها جمع/تفریق می‌شوند؛ اگر کسر از واحد بزرگ‌تر شد، به عدد مخلوط تجزیه می‌شود (قسمت صحیح جداگانه، کسر جزء کنارش);
 * محور اعداد موقعیت و فاصله را ملموس می‌کند؛ و برای تمرین‌ها هر مرحله روی تابلو نوشته می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp, fa = K.fa;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';

  /* ───── هندسهٔ مشترک ───── */
  /* when با عادي‌سازي ZWJ: متن json از \u200c به‌جای فاصله بين کلمات استفاده می‌کند، بنابراین سوزن‌های چندکلمه‌ای را با عادي‌سازي دو طرف比较 می‌کنیم */
  function Wm(cx) { var m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) { var ss = cx.scene.beats.filter(function (b) { return 's' in b; }).map(function (b) { return b.s; }); var s = (ss[i] || '').replace(/\u200c/g, ''); var j = s.indexOf(String(n).replace(/\u200c/g, '')); if (j < 0) { if (typeof console !== 'undefined') console.warn('markab-anim: «' + n + '» در جملهٔ ' + i + ' نیست'); m[k] = off || 0; } else m[k] = cl(j / Math.max(1, s.length) + (off || 0)); } return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function chipAt(el, x, y, a) { pop(el, x, y, cl(a)); }
  function tick(p, s) { return K.check(p, s || .8); }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }
  function dot(L, col, x, y, r) { var c = g(L); S(c, 'circle', { cx: x, cy: y, r: r || 8, fill: col, stroke: '#fff', 'stroke-width': 2.5 }); op(c, 0); return c; }
  function arrow(p, col) { var e = S(p, 'path', { d: 'M-9 -7 L0 0 L-9 7', fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0); return e; }

  /* نوار کسری: دسته‌های مخرج نشان‌دهنده، و ریه‌ای که تا num/den پر می‌شود */
  function fracbar(sv, p, x, y, w, h, o) {
    o = o || {}; var fcol = o.fill || GRN, ecol = o.empty || '#eef2f5', scol = o.stroke || '#dee2e6';
    var c = g(p), segs = [], fill = null, key = -1;
    function rebuild(d) { while (c.firstChild) c.removeChild(c.firstChild); segs = []; var pw = w / d; for (var i = 0; i < d; i++) segs.push(K.rr(c, x + i * pw + 1.5, y, pw - 3, h, 3, ecol, scol, 1.5)); fill = K.rr(c, x, y, 0, h, 3, fcol, 'none'); c.appendChild(fill); }
    return { g: c, set: function (a, den, num) { a = cl(a || 0); den = Math.max(1, den | 0); if (den !== key) { key = den; rebuild(den); } fill.setAttribute('width', (w * cl(num || 0)).toFixed(1)); segs.forEach(function (s) { op(s, a); }); op(fill, a); op(c, a); } };
  }
  /* نوار کسری + etiqueta عددی مارسره */
  function fline(sv, p, x, y, w, o) {
    o = o || {}; var fb = fracbar(sv, p, x, y, w, 24, o);
    var lab2 = T(p, x, y + 42, '', { size: o.ls || 16, ltr: true, w: 900, fill: o.col || INK }); op(lab2, 0);
    return { g: fb.g, fb: fb, lab: lab2, set: function (a, den, num, txt) { fb.set(a, den, num); if (txt != null) lab2.textContent = fa(txt); op(lab2, a); } };
  }
  /* کسر عمودی قابل‌تبدیل */
  function vfrac(sv, p, x, y, o) {
    o = o || {}; var fs = o.size || 30; var f = K.frac(p, '۱', '۲', { size: fs, fill: o.fill || INK }); at(f, x, y); op(f, 0);
    return { g: f, set: function (a, n, d, col) { if (a <= 0) { op(f, 0); return; } op(f, a); n = String(n); d = String(d); if (f.num._v !== n) { f.num._v = n; f.num.textContent = n; } if (f.den._v !== d) { f.den._v = d; f.den.textContent = d; } if (col) { f.num.setAttribute('fill', col); f.den.setAttribute('fill', col); f.bar.setAttribute('stroke', col); } } };
  }
  /* محور اعداد: خط + تیک‌ها + برچسب‌ها، و نزول نشان‌ده‌ها */
  function numaxis(sv, p, x1, x2, y, o) {
    o = o || {}; var col = o.col || INK; var c = g(p);
    var main = ln(c, col, 3.5); lnSet(main, 1, x1, y, x2, y); op(main, 0);
    var ah = arrow(c, col); at(ah, x2, y); op(ah, 0);
    var tk = [], lb = []; var n = o.n || 6;
    for (var i = 0; i < n; i++) { var x = lerp(x1, x2, i / Math.max(1, n - 1)); var t = ln(c, '#adb5bd', 2.5); lnSet(t, 1, x, y - 6, x, y + 6); op(t, 0); tk.push(t); if (o.labels) { var l = T(c, x, y + 22, o.labels[i] || '', { size: 12, w: 700, fill: INK, ltr: true, raw: true }); op(l, 0); lb.push(l); } }
    return { g: c, show: function (a) { if (a <= 0) { op(c, 0); return; } op(c, 1); op(main, cl(a * 3)); op(ah, cl(a * 3 - .4)); tk.forEach(function (e, i) { op(e, cl(a * 3 - .25 - i * .05)); }); lb.forEach(function (e, i) { op(e, cl(a * 3 - .45 - i * .05)); }); }, px: function (f) { return lerp(x1, x2, cl(f)); }, y: y };
  }
  function mark(sv, p, col, r) { var c = g(p); var d = S(c, 'circle', { r: r || 7, fill: col, stroke: '#fff', 'stroke-width': 2.5 }); op(c, 0); return { g: c, set: function (x, y, a) { if (a <= 0) { op(c, 0); return; } op(c, 1); at(c, x, y); } }; }
  /* کارت تمرین: سه مرحله روی هم سرریز می‌شوند */
  function excard(sv, p, x, y, o) {
    var c = g(p);
    var l1 = ch(c, c, o.t1, { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var l2 = ch(c, c, o.t2, { size: 19, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var l3 = ch(c, c, o.t3, { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    return { g: c, draw: function (a1, a2, a3) { chipAt(l1, x, y, cl(a1)); chipAt(l2, x, y + 46, cl(a2)); chipAt(l3, x, y + 92, cl(a3)); } };
  }
  function think(sv, L) { var q = K.qmark(L, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }

  /* ═════════ s00: شروع فیلم ═════════ */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -250, -46, 500, 92, 46, C.teal); T(rib, 0, 2, 'جمع و تفریق عددهای مخلوط', { size: 32, fill: '#fff', w: 900 });
    var sub = g(sv); K.rr(sub, -300, -24, 600, 48, 24, GOLD); T(sub, 0, 1, 'ریاضی پنجم · فصل ۱: عددهای مخلوط · صفحه‌های ۴۶ تا ۵۰', { size: 19, fill: '#5c3d00', w: 900 });
    var cards = [];
    [['مخرج مشترک پیدا کن', '#a5d8ff', BLUE], ['کسر بزرگ‌تر از واحد → عدد مخلوط', '#ffec99', ORA], ['محور اعداد و شکل کمک می‌کنن', '#d3f9d8', GRN]].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -150, -26, 300, 52, 14, q[1], q[2], 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var note = K.card(sv, sv, 380, 130, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'هر جا فیلم ایستا', { size: 24, w: 900, raw: true }); T(note, 0, 24, 'اول خودت فکر کن و جوابت رو بنویس؛ بعد ادامه رو بزن', { size: 17, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 160, p(0, 'جمع و تفریق', .7));
      pop(sub, 380, 235, p(0, 'عددهای مخلوط', .8, .1));
      cards.forEach(function (c, i) { pop(c, 380, 320, p(1, ['مخرج', 'عدد مخلوط', 'محور اعداد'][i], .7, i * .18)); });
      pop(note, 380, 460, p(2, 'دکمهٔ ادامه', .7));
    };
  };

  /* ═════════ s01: ص۴۶ — داستان سعید و بهنام ═════════ */
  A.story = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۶: داستان سعید و بهنام', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var k1 = K.kid(sv, L, 200, 250, { shirt: '#42a5f5', ph: 0 });
    var k2 = K.kid(sv, L, 560, 250, { shirt: '#f783ac', girl: 1, ph: 1.5 });
    var nm1 = pc(L, L, 'سعید', INK, '#f8f9fa', 17);
    var nm2 = pc(L, L, 'بهنام', INK, '#f8f9fa', 17);
    var sA = fline(sv, L, 200, 340, 170, { fill: '#74c69d' });
    var sB = fline(sv, L, 560, 340, 170, { fill: '#fcc419' });
    var q1 = ch(L, L, 'سعید: ۲/۳ + ۳/۴ کیلومتر', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var q2 = ch(L, L, 'بهنام: ۱/۳ + ۱/۲ کیلومتر', { size: 18, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var ask = ch(L, L, 'هرکدام در دو روز روی هم چند کیلومتر پیاده‌روی کرد؟', { size: 19, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a1 = p(0, 'سعید', .6);
      op(k1.g, a1); k1.set(x.clk, { talk: x.talk });
      op(k2.g, cl(a1 * 1.5 - .4)); k2.set(x.clk, { talk: x.talk });
      pcoT(nm1, 200, 185, cl(a1)); pcoT(nm2, 560, 185, cl(a1 * 1.5 - .3));
      sA.set(cl(p(0, 'دو‌سه‌ام', .6)), 3, 2, '۲/۳');
      sA.set(cl(p(0, 'سه‌چهارم', .6)), 4, 3, '۳/۴');
      chipAt(q1, 200, 420, cl(p(0, 'سعید روز پنجشنبه', .7) * 1.3 - .3));
      sB.set(cl(p(0, 'بهنام روز پنجشنبه', .6)), 3, 1, '۱/۳');
      sB.set(cl(p(0, 'هلف', .6)), 2, 1, '۱/۲');
      chipAt(q2, 560, 420, cl(p(0, 'بهنام', .7) * 1.4 - .4));
      chipAt(ask, 380, 480, cl(p(1, 'چند کیلومتر', .7) * 1.3 - .3));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'پیاده‌روی کرده'));
    };
  };

  /* ═════════ s02: ص۴۶ — شکل جمع بهنام (۱/۲ + ۱/۳ = ۵/۶) ═════════ */
  A.bahnam = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۶: جمع بهنام — ۱/۲ + ۱/۳', 0, 0]], gap: 260, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var bar1 = fline(sv, L, 150, 180, 200, { fill: '#74c69d' });   /* ۱/۲ */
    var bar2 = fline(sv, L, 410, 180, 200, { fill: '#fcc419' });   /* ۱/۳ */
    var op1 = T(L, 330, 196, '+', { size: 40, ltr: true, w: 900, fill: INK, raw: true }); op(op1, 0);
    var eq = T(L, 560, 196, '=', { size: 40, ltr: true, w: 900, fill: INK, raw: true }); op(eq, 0);
    /* بعد از تبدیل: ۳/۶ + ۲/۶ */
    var bar3 = fline(sv, L, 150, 320, 200, { fill: '#74c69d' });
    var bar4 = fline(sv, L, 410, 320, 200, { fill: '#fcc419' });
    var op2 = T(L, 330, 336, '+', { size: 40, ltr: true, w: 900, fill: INK, raw: true }); op(op2, 0);
    var lcm = ch(L, L, 'مخرج مشترک = ۶', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var conv = ch(L, L, '۱/۲ = ۳/۶   و   ۱/۳ = ۲/۶', { size: 18, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var res = fline(sv, L, 300, 420, 260, { fill: '#2b8a3e' });
    var resChips = ch(L, L, '۳/۶ + ۲/۶ = ۵/۶ کیلومتر', { size: 22, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var note = pc(L, L, '۵ از ۶ کوچک‌تر است؛ کسر بزرگ‌تر از واحد نشده', TEAL, '#ebfbee', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* سؤال */
      bar1.set(p(0, 'یک‌هلف', .6), 2, 1, '۱/۲'); bar2.set(cl(p(0, 'یک‌سه‌ام', .6)), 3, 1, '۱/۳');
      op(op1, cl(p(0, 'جمع کنیم', .5))); op(eq, 0);
      /* مخرج مشترک */
      chipAt(lcm, 380, 250, cl(p(1, 'مخرج مشترک', .7) * 1.4 - .4));
      /* تبدیل */
      bar3.set(cl(p(2, 'سه‌ششها', .7)), 6, 3, '۳/۶'); bar4.set(cl(p(2, 'دو‌ششها', .7)), 6, 2, '۲/۶');
      op(op2, cl(p(2, 'می‌نویسیم', .5)));
      chipAt(conv, 380, 385, cl(p(2, 'یک‌هلف به‌علاوهٔ یک‌سه‌ام', .8) * 1.3 - .3));
      /* جمع صورت‌ها */
      res.set(cl(p(3, 'پنج', .7)), 6, 5, '۵/۶');
      chipAt(resChips, 380, 470, cl(p(3, 'جمع، پنج‌ششها', .8) * 1.3 - .3));
      pcoT(note, 380, 510, cl(p(4, 'کوچک‌تر است', .7)));
      thk(x, shw, 660, 150); bAt(bs, 660, 150, t, x, 0, W(0, 'جمع کنیم'));
    };
  };

  /* ═════════ s03: ص۴۶ — شکل جمع سعید (۲/۳ + ۳/۴ = ۱۷/۱۲ = ۱ ۵/۱۲) ═════════ */
  A.tryad = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۶: جمع سعید — ۲/۳ + ۳/۴', 0, 0]], gap: 260, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var bar1 = fline(sv, L, 150, 160, 200, { fill: '#74c69d' });
    var bar2 = fline(sv, L, 410, 160, 200, { fill: '#fcc419' });
    var op1 = T(L, 330, 176, '+', { size: 40, ltr: true, w: 900, fill: INK, raw: true }); op(op1, 0);
    var lcm = ch(L, L, 'مخرج مشترک = ۱۲', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var bar3 = fline(sv, L, 150, 300, 200, { fill: '#74c69d' });
    var bar4 = fline(sv, L, 410, 300, 200, { fill: '#fcc419' });
    var op2 = T(L, 330, 316, '+', { size: 40, ltr: true, w: 900, fill: INK, raw: true }); op(op2, 0);
    var conv = ch(L, L, '۲/۳ = ۸/۱۲   و   ۳/۴ = ۹/۱۲', { size: 18, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var res = fline(sv, L, 300, 400, 260, { fill: '#2b8a3e' });
    var resChip = ch(L, L, '۸/۱۲ + ۹/۱۲ = ۱۷/۱۲', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    /* عدد مخلوط: ۱ ۵/۱۲ */
    var whole = ch(L, L, '۱', { size: 40, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var frac12 = vfrac(sv, L, 560, 420, { size: 30, fill: '#2b8a3e' });
    var mixChip = ch(L, L, '۱۷/۱۲ = ۱ ۵/۱۲ کیلومتر', { size: 22, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var note = pc(L, L, '۱۷ از ۱۲ بزرگ‌تر است؛ پس به عدد مخلوط می‌نویسیم', ORA, '#fff4e6', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      bar1.set(p(0, 'دو‌سه‌ام', .6), 3, 2, '۲/۳'); bar2.set(cl(p(0, 'سه‌چهارم', .6)), 4, 3, '۳/۴');
      op(op1, cl(p(0, 'حساب کنیم', .5)));
      chipAt(lcm, 380, 235, cl(p(1, 'مخرج مشترک', .7) * 1.4 - .4));
      bar3.set(cl(p(2, 'هشت‌دوازدها', .7)), 12, 8, '۸/۱۲'); bar4.set(cl(p(2, 'نه‌دوازدها', .7)), 12, 9, '۹/۱۲');
      op(op2, cl(p(2, 'می‌نویسیم', .5)));
      chipAt(conv, 380, 365, cl(p(2, 'دو‌سه‌ام به‌علاوهٔ سه‌چهارم', .8) * 1.3 - .3));
      res.set(cl(p(3, 'هفده', .7)), 12, 17, '۱۷/۱۲');
      chipAt(resChip, 380, 455, cl(p(3, 'جمع، هفده‌دوازدها', .8) * 1.3 - .3));
      /* به عدد مخلوط */
      var mx = cl(p(4, 'عدد مخلوط', .8));
      chipAt(whole, 300, 420, mx); frac12.set(mx, 5, 12, '#2b8a3e');
      chipAt(mixChip, 380, 495, cl(mx * 1.3 - .3));
      pcoT(note, 380, 515, cl(p(5, 'بزرگ‌تر از واحد', .7) * 1.2 - .2));
      thk(x, shw, 660, 140); bAt(bs, 660, 140, t, x, 0, W(0, 'حساب کنیم'));
    };
  };

  /* ═════════ s04: ص۴۷ — قاعده و پنج تمرین ═════════ */
  A.rule = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۷: قاعده و تمرین جمع و تفریق', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var rule = ch(L, L, 'اگر حاصل کسر بزرگ‌تر از واحد بود، به عدد مخلوط بنویسی', { size: 17, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    /* نمونه کامل با نوار: ۱/۲ − ۱/۷ */
    var exA = fline(sv, L, 90, 175, 130, { fill: '#74c69d' });
    var exB = fline(sv, L, 330, 175, 130, { fill: '#fcc419' });
    var exOp = T(L, 240, 190, '−', { size: 40, ltr: true, w: 900, fill: RED, raw: true }); op(exOp, 0);
    var exLcm = ch(L, L, 'مخرج مشترک ۲ و ۷ = ۱۴', { size: 16, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var exA2 = fline(sv, L, 90, 300, 130, { fill: '#74c69d' });
    var exB2 = fline(sv, L, 330, 300, 130, { fill: '#fcc419' });
    var exOp2 = T(L, 240, 315, '−', { size: 40, ltr: true, w: 900, fill: RED, raw: true }); op(exOp2, 0);
    var exConv = ch(L, L, '۱/۲ = ۷/۱۴   و   ۱/۷ = ۲/۱۴', { size: 16, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var exRes = fline(sv, L, 210, 400, 180, { fill: '#2b8a3e' });
    var exResChip = ch(L, L, '۷/۱۴ − ۲/۱۴ = ۵/۱۴', { size: 20, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var exNote = pc(L, L, 'مخرج مشترک، کمترین مخرجی است که در هر دو کسر بخش شود', TEAL, '#ebfbee', 14);
    /* پنج تمرین به‌صورتِ کارت‌های می‌سازنده */
    var exs = [
      excard(sv, L, 470, 160, { t1: '۱/۶ + ۱/۵', t2: '۵/۳۰ + ۶/۳۰', t3: '۱۱/۳۰' }),
      excard(sv, L, 470, 290, { t1: '۳/۵ + ۲/۳', t2: '۹/۱۵ + ۱۰/۱۵', t3: '۱۹/۱۵ = ۱ ۴/۱۵' }),
      excard(sv, L, 470, 420, { t1: '۷/۴ − ۲/۵', t2: '۳۵/۲۰ − ۸/۲۰', t3: '۲۷/۲۰ = ۱ ۷/۲۰' }),
      excard(sv, L, 660, 160, { t1: '۳/۸ + ۴/۳', t2: '۹/۲۴ + ۳۲/۲۴', t3: '۴۱/۲۴ = ۱ ۱۷/۲۴' }),
      excard(sv, L, 660, 290, { t1: '۱۱/۲ − ۵/۳', t2: '۳۳/۶ − ۱۰/۶', t3: '۲۳/۶ = ۳ ۵/۶' })
    ];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(rule, 380, 130, p(0, 'عدد مخلوط', .6));
      /* نمونه: ۱/۲ − ۱/۷ */
      exA.set(p(1, 'یک‌هلف', .5), 2, 1, '۱/۲'); exB.set(cl(p(1, 'یک‌هفده‌ام', .5)), 7, 1, '۱/۷');
      op(exOp, cl(p(1, 'منهای', .4)));
      chipAt(exLcm, 380, 245, cl(p(1, 'مخرج مشترک', .7) * 1.4 - .4));
      exA2.set(cl(p(2, 'هفت‌چهارده‌ام', .6)), 14, 7, '۷/۱۴'); exB2.set(cl(p(2, 'دو‌چهارده‌ام', .6)), 14, 2, '۲/۱۴');
      op(exOp2, cl(p(2, 'منهای', .4)));
      chipAt(exConv, 380, 365, cl(p(2, 'تبدیل هر کسر', .8) * 1.3 - .3));
      exRes.set(cl(p(3, 'پنج', .6)), 14, 5, '۵/۱۴');
      chipAt(exResChip, 380, 440, cl(p(3, 'پنج‌چهارده‌ام', .8) * 1.3 - .3));
      pcoT(exNote, 200, 490, cl(p(4, 'کمترین مخرجی', .7)));
      /* تمرین‌ها */
      var st = [5, 6, 7, 8, 9];
      exs.forEach(function (e, k) {
        var i = st[k], a = cl(p(i, ['تمرین اوّل', 'تمرین دوم', 'تمرین سوم', 'تمرین چهارم', 'تمرین پنجم'][k], .75));
        e.draw(a, cl(a * 1.2 - .2), cl(a * 1.4 - .4));
      });
      thk(x, shw, 720, 200); bAt(bs, 720, 200, t, x, 0, W(0, 'عدد مخلوط'));
    };
  };

  /* ═════════ s05: ص۴۷ — مسئله راضیه (۱ ۱/۴ + ۲ ۳/۴ = ۴ ساعت، سه روش) ═════════ */
  A.rahieh = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۷: مسئله راضیه — ۱ ۱/۴ + ۲ ۳/۴', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var m1 = vfrac(sv, L, 200, 200, { size: 30, fill: BLUE });
    var m2 = vfrac(sv, L, 480, 200, { size: 30, fill: ORA });
    var m1w = ch(L, L, '۱', { size: 34, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var m2w = ch(L, L, '۲', { size: 34, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var sumF = fline(sv, L, 300, 320, 220, { fill: '#2b8a3e' });
    var r1 = ch(L, L, 'روش اوّل: ۱/۴ + ۳/۴ = ۱ → ۱ + ۲ + ۱ = ۴ ساعت', { size: 17, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var r2 = ch(L, L, 'روش دوّم: (۱/۴ + ۳/۴) + (۱ + ۲) = ۱ + ۳ = ۴', { size: 17, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var r3 = ch(L, L, 'روش سوّم: ۵/۴ + ۱۱/۴ = ۱۶/۴ = ۴ ساعت', { size: 17, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var ans = ch(L, L, 'راضیه در یک روز ۴ ساعت مطالعه کرد', { size: 21, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      m1w.textContent = '۱'; m2w.textContent = '۲';
      chipAt(m1w, 160, 200, p(0, 'یک و یک‌چهارم', .6)); m1.set(p(0, 'یک‌چهارم', .6), 1, 4, BLUE);
      chipAt(m2w, 520, 200, cl(p(0, 'دو و سه‌چهارم', .6) * 1.4 - .4)); m2.set(cl(p(0, 'سه‌چهارم', .6)), 3, 4, ORA);
      var a1 = cl(p(1, 'تابلو کامل', .7));
      sumF.set(a1, 4, 1, '۱/۴ + ۳/۴ = ۱');
      chipAt(r1, 380, 380, cl(p(1, 'یک‌چهارم به‌علاوهٔ سه‌چهارم', .8) * 1.3 - .3));
      chipAt(r2, 380, 420, cl(p(3, 'عددهای مخلوط را به تکه‌ها', .8) * 1.3 - .3));
      chipAt(r3, 380, 460, cl(p(4, 'کسرهای یك‌پله', .8) * 1.3 - .3));
      chipAt(ans, 380, 500, cl(p(5, 'چهار ساعت', .7) * 1.3 - .3));
      thk(x, shw, 660, 160); bAt(bs, 660, 160, t, x, 0, W(0, 'مطالعه'));
    };
  };

  /* ═════════ s06: ص۴۸ — مسئله ظرف آب (۵ ۱/۴ − ۲ = ۳ ۱/۴ لیتر، سه روش) ═════════ */
  A.water = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۸: ظرف آب — ۵ ۱/۴ − ۲', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* روش الف: ظرف با ۵ ۱/۴ */
    var jar = g(L); K.rr(jar, -70, -110, 140, 220, 14, '#e3f2fd', '#1c7ed6', 3); op(jar, 0);
    var jarWater = g(L); op(jarWater, 0);
    var jarLab = pc(L, L, 'ظرف: ۵ ۱/۴ لیتر', BLUE, '#e7f5ff', 15);
    var r1 = ch(L, L, 'روش الف: ۵ ۱/۴ − ۲ = ۳ ۱/۴ لیتر', { size: 17, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    /* روش ب: محور اعداد ۰ تا ۶ */
    var ax = numaxis(sv, L, 90, 670, 300, { n: 7, labels: ['۰', '۱', '۲', '۳', '۴', '۵', '۶'] });
    var m5 = mark(sv, L, BLUE, 8), m3 = mark(sv, L, GRN, 8);
    var r2 = ch(L, L, 'روش ب: محور اعداد ۰–۶؛ از ۵ ۱/۴ دو گام چپ → ۳ ۱/۴', { size: 16, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    /* روش پ: کسرهای یک‌پله */
    var w1 = vfrac(sv, L, 300, 400, { size: 26, fill: BLUE });
    var w2 = vfrac(sv, L, 440, 400, { size: 26, fill: ORA });
    var wOp = T(L, 380, 410, '−', { size: 34, ltr: true, w: 900, fill: RED, raw: true }); op(wOp, 0);
    var wRes = vfrac(sv, L, 560, 400, { size: 26, fill: GRN });
    var r3 = ch(L, L, 'روش پ: ۲۱/۴ − ۸/۴ = ۱۳/۴ = ۳ ۱/۴', { size: 16, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var ans = ch(L, L, 'در ظرف ۳ ۱/۴ لیتر آب باقی می‌ماند', { size: 20, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* روش الف */
      var aJ = cl(p(1, 'پنج و یک‌چهارم', .6));
      op(jar, aJ); op(jarWater, aJ);
      /* آب داخل ظرف: ۵ واحد کامل + ۱/۴ */
      var wH = 200; for (var i = 0; i < 5; i++) { var seg = K.rr(jarWater, -66, -106 + i * 40, 132, 38, 4, '#74c69d', '#2b8a3e', 1); op(seg, aJ); }
      var qSeg = K.rr(jarWater, -66, -106 + 5 * 40, 132 * .25, 38, 4, '#74c69d', '#2b8a3e', 1); op(qSeg, aJ);
      pcoT(jarLab, 130, 150, aJ);
      chipAt(r1, 380, 180, cl(p(1, 'سه و یک‌چهارم', .7) * 1.3 - .3));
      /* روش ب */
      ax.show(cl(p(2, 'محور اعداد', .6)));
      var a5 = cl(p(2, 'پنج و یک‌چهارم', .6));
      m5.set(ax.px(5.25), ax.y, a5);
      var a3 = cl(p(2, 'سه و یک‌چهارم', .6));
      m3.set(ax.px(3.25), ax.y, a3);
      chipAt(r2, 380, 350, cl(p(2, 'دو گام به چپ', .7) * 1.3 - .3));
      /* روش پ */
      w1.set(cl(p(3, '۲۱/۴', .6)), 21, 4, BLUE); w2.set(cl(p(3, '۸/۴', .6)), 8, 4, ORA);
      op(wOp, cl(p(3, 'منهای', .4)));
      wRes.set(cl(p(3, '۱۳/۴', .6)), 13, 4, GRN);
      chipAt(r3, 380, 450, cl(p(3, '۱۳/۴', .7) * 1.3 - .3));
      chipAt(ans, 380, 495, cl(p(4, 'سه و یک‌چهارم لیتر', .7) * 1.3 - .3));
      thk(x, shw, 660, 150); bAt(bs, 660, 150, t, x, 0, W(0, 'لیتر'));
    };
  };

  /* ═════════ s07: ص۴۹ — جدول چپ (نمونه‌های حل‌شده) ═════════ */
  A.tableL = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۹: جدول چپ — نمونه‌های حل‌شده', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var items = [
      { t: '۵ ۳/۴ + ۲', c1: '۲۳/۴ + ۸/۴', c2: '۳۱/۴ = ۷ ۳/۴', y: 150 },
      { t: '۷ ۲/۳ − ۵', c1: '۲۳/۳ − ۱۵/۳', c2: '۸/۳ = ۲ ۲/۳', y: 235 },
      { t: '۴ ۳/۴ − ۱ ۲/۴', c1: '۱۹/۴ − ۶/۴', c2: '۱۳/۴ = ۳ ۱/۴', y: 320 },
      { t: '۵ ۲/۳ + ۱ ۱/۴', c1: '۶ ۸/۱۲ + ۳/۱۲', c2: '۶ ۱۱/۱۲', y: 405 },
      { t: '۶ ۲/۵ + ۲ ۱/۳', c1: '۸ ۶/۱۵ + ۵/۱۵', c2: '۸ ۱۱/۱۵', y: 490 }
    ];
    var rows = items.map(function (it) {
      return {
        t: ch(L, L, it.t, { size: 18, bg: '#fff', fill: INK, stroke: '#ced4da' }),
        c1: ch(L, L, it.c1, { size: 17, bg: '#fff3bf', fill: '#87510d', stroke: 'none' }),
        c2: ch(L, L, it.c2, { size: 18, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' }),
        y: it.y
      };
    });
    var pat = pc(L, L, 'الگو: کسرهای یک‌پله + مخرج مشترک، یا اعداد و کسرها جداگانه', TEAL, '#ebfbee', 14);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var keys = ['نمونهٔ اوّل', 'نمونهٔ دوّم', 'نمونهٔ سوّم', 'نمونهٔ چهارم', 'نمونهٔ پنجم'];
      rows.forEach(function (r, k) {
        var a = cl(p(k + 1, keys[k], .75));
        chipAt(r.t, 380, r.y, a);
        chipAt(r.c1, 380, r.y + 34, cl(a * 1.2 - .2));
        chipAt(r.c2, 380, r.y + 68, cl(a * 1.4 - .4));
      });
      pcoT(pat, 380, 520, cl(p(6, 'الگوی این نمونه‌ها', .7)));
      thk(x, shw, 660, 120); bAt(bs, 660, 120, t, x, 0, W(0, 'نمونه'));
    };
  };

  /* ═════════ s08: ص۴۹ — جدول راست (تمرین) ═════════ */
  A.tableR = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۹: جدول راست — تمرین', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var items = [
      { t: '۶ ۲/۵ + ۴', c1: '۱۰ ۲/۵', c2: '۳۲/۵ + ۲۰/۵ = ۵۲/۵', y: 150 },
      { t: '۴ ۳/۵ − ۲', c1: '۲ ۳/۵', c2: '۲۳/۵ − ۱۰/۵ = ۱۳/۵', y: 235 },
      { t: '۳ ۲/۳ − ۱ ۱/۳', c1: '۲ ۱/۳', c2: '۲/۳ − ۱/۳ = ۱/۳ + (۳−۱)', y: 320 },
      { t: '۴ ۲/۵ − ۲ ۱/۳', c1: '۲ ۱/۱۵', c2: '۶۶/۱۵ − ۳۵/۱۵ = ۳۱/۱۵', y: 405 },
      { t: '۵ ۳/۸ + ۴ ۱/۲', c1: '۹ ۷/۸', c2: '۵ ۳/۸ + ۴ ۴/۸ = ۹ ۷/۸', y: 490 }
    ];
    var rows = items.map(function (it) {
      return {
        t: ch(L, L, it.t, { size: 18, bg: '#fff', fill: INK, stroke: '#ced4da' }),
        c1: ch(L, L, it.c1, { size: 18, bg: GOLD, fill: '#5c3d00', stroke: 'none' }),
        c2: ch(L, L, it.c2, { size: 16, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' }),
        y: it.y
      };
    });
    var note = pc(L, L, 'هر کدوم با همان دو روش قبلی حل شد: یک‌پله یا جداگانه', TEAL, '#ebfbee', 14);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var keys = ['مخرج پنج', 'منهای', 'منهای', 'مخرج مشترک', 'مخرج مشترک'];
      rows.forEach(function (r, k) {
        var a = cl(p(k + 1, keys[k], .75));
        chipAt(r.t, 380, r.y, a);
        chipAt(r.c1, 380, r.y + 34, cl(a * 1.2 - .2));
        chipAt(r.c2, 380, r.y + 68, cl(a * 1.4 - .4));
      });
      pcoT(note, 380, 520, cl(p(6, 'همه‌ی تمرین‌ها', .7)));
      thk(x, shw, 660, 120); bAt(bs, 660, 120, t, x, 0, W(0, 'تمرین'));
    };
  };

  /* ═════════ s09: ص۵۰ — داستان ماهی بهمن و مجید (۱۲ ۱/۳ − ۴ ۱/۳ = ۸ کیلوگرم) ═════════ */
  A.fish = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۵۰: ماهی بهمن و مجید — ۱۲ ۱/۳ − ۴ ۱/۳', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var fA = vfrac(sv, L, 220, 180, { size: 28, fill: BLUE });
    var fB = vfrac(sv, L, 480, 180, { size: 28, fill: ORA });
    var fOp = T(L, 380, 190, '−', { size: 36, ltr: true, w: 900, fill: RED, raw: true }); op(fOp, 0);
    var fAw = ch(L, L, '۱۲', { size: 30, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var fBw = ch(L, L, '۴', { size: 30, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var r1 = ch(L, L, 'روش اوّل: (۱۲ − ۴) + (۱/۳ − ۱/۳) = ۸ + ۰ = ۸ کیلوگرم', { size: 16, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var ax = numaxis(sv, L, 90, 670, 320, { n: 13, labels: null });
    var m1 = mark(sv, L, BLUE, 8), m2 = mark(sv, L, ORA, 8);
    var r2 = ch(L, L, 'روش محور اعداد: فاصله بین دو نقطه = ۸ واحد', { size: 16, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var p1 = vfrac(sv, L, 300, 410, { size: 24, fill: BLUE });
    var p2 = vfrac(sv, L, 440, 410, { size: 24, fill: ORA });
    var pOp = T(L, 380, 422, '−', { size: 30, ltr: true, w: 900, fill: RED, raw: true }); op(pOp, 0);
    var pRes = vfrac(sv, L, 560, 410, { size: 24, fill: GRN });
    var r3 = ch(L, L, 'روش سوّم: ۳۷/۳ − ۱۳/۳ = ۲۴/۳ = ۸ کیلوگرم', { size: 16, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var ans = ch(L, L, 'جرم ماهی بهمن ۸ کیلوگرم بیشتر از مجید است', { size: 19, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(fAw, 180, 180, p(0, 'دوازده و یک‌سه‌ام', .6)); fA.set(p(0, 'یک‌سه‌ام', .6), 1, 3, BLUE);
      chipAt(fBw, 520, 180, cl(p(0, 'چهار و یک‌سه‌ام', .6) * 1.4 - .4)); fB.set(cl(p(0, 'یک‌سه‌ام', .6)), 1, 3, ORA);
      op(fOp, cl(p(1, 'منهای', .4)));
      /* روش اوّل */
      chipAt(r1, 380, 250, cl(p(2, 'هشت کیلوگرم', .7) * 1.3 - .3));
      /* محور اعداد */
      ax.show(cl(p(3, 'محور اعداد', .6)));
      m1.set(ax.px(12.33), ax.y, cl(p(3, 'دوازده و یک‌سه‌ام', .6)));
      m2.set(ax.px(4.33), ax.y, cl(p(3, 'چهار و یک‌سه‌ام', .6) * 1.3 - .3));
      chipAt(r2, 380, 370, cl(p(3, 'فاصله بین آن دو', .7) * 1.3 - .3));
      /* روش سوّم */
      p1.set(cl(p(4, 'سی‌وهفت سه‌ام', .6)), 37, 3, BLUE); p2.set(cl(p(4, '۱۳ سه‌ام', .6)), 13, 3, ORA);
      op(pOp, cl(p(4, 'منهای', .4)));
      pRes.set(cl(p(4, '۲۴/۳', .6)), 24, 3, GRN);
      chipAt(r3, 380, 460, cl(p(4, 'هشت بار می‌شود', .7) * 1.3 - .3));
      chipAt(ans, 380, 500, cl(p(5, 'هشت کیلوگرم بیشتر', .7) * 1.3 - .3));
      thk(x, shw, 660, 150); bAt(bs, 660, 150, t, x, 0, W(0, 'کیلوگرم'));
    };
  };

  /* ═════════ s10: جمع‌بندی و پایان ═════════ */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -210, -42, 420, 84, 42, C.teal); T(hd, 0, 2, 'جمع‌بندی جمع و تفریق عددهای مخلوط', { size: 26, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: برای مخرج‌های مختلف، اول مخرج مشترک پیدا کن، هر کسر را به آن تبدیل کن، صورت‌ها را جمع/تفریق کن', TEAL, '#ebfbee', 15);
    var n2 = pc(sv, sv, '۲: اگر کسر از واحد بزرگ‌تر شد، به عدد مخلوط بنویسي‌م: قسمتش و اضافه‌اش کنارش', ORA, '#fff4e6', 15);
    var n3 = pc(sv, sv, '۳: اعداد مخلوط را دو جور حساب کرد: یک‌پله با مخرج مشترک، یا اعداد و کسرها جداگانه؛ از محور اعداد و شکل کمک بگیر', BLUE, '#e7f5ff', 15);
    var end = g(sv); K.rr(end, -180, -36, 360, 72, 36, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(2, 'تا فیلم بعدی', .55);
      pop(hd, 380, 240, p(0, 'جمع و تفریق', .7) * (1 - p(2, 0, .5)));
      chipAt(n1, 380, 255, p(0, 'مخرج مشترک', .6) * oB);
      chipAt(n2, 380, 330, p(0, 'عدد مخلوط', .6) * oB);
      chipAt(n3, 380, 405, p(1, 'عددهای مخلوط', .6) * oB);
      pop(end, 380, 470, p(2, 'تا فیلم بعدی', .8));
    };
  };

  TB.solve(A, {});
  return A;
});
