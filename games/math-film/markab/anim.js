/*!
 * math-film/markab/anim.js — پویانمایی فیلم «جمع و تفریق عددهای مخلوط» (ریاضی پنجم، صفحه‌های ۴۶ تا ۵۰)
 * ابزارها: ../anim-kit.js → K.tools()
 * تمام متن‌ها فارسی، تمام عبارات ریاضی چپ‌به‌راست (LTR)، نوارهای کسری واقعی، محورهای دقیق و بدون هم‌پوشانی.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp, fa = K.fa;
  var A = {};
  var TB = K.tools(), bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1971c2', ORA = '#d9480f', GRN = '#2b8a3e', PUR = '#7048e8', RED = '#e03131', INK = '#212529', TEAL = '#17614f';

  /* ───── ابزارهای مشترک ───── */
  function norm(s) {
    return String(s || '').replace(/\u200c/g, '').replace(/\u064a/g, 'ی').replace(/\u0643/g, 'ک');
  }
  function Wm(cx) {
    var m = {};
    return function (i, n, off) {
      var k = i + '|' + n + '|' + (off || 0);
      if (!(k in m)) {
        var ss = cx.scene.beats.filter(function (b) { return 's' in b; }).map(function (b) { return b.s; });
        var s = norm(ss[i] || '');
        var j = s.indexOf(norm(n));
        if (j < 0) {
          if (typeof console !== 'undefined') console.warn('markab-anim: «' + n + '» در جملهٔ ' + i + ' نیست');
          m[k] = off || 0;
        } else {
          m[k] = cl(j / Math.max(1, s.length) + (off || 0));
        }
      }
      return m[k];
    };
  }
  function PPf(P, W) {
    return function (i, n, d, off, dl) {
      return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl);
    };
  }
  function tag(sv, p, txt, o) {
    o = o || {};
    var sz = o.size || 16;
    var s = o.ltr ? '\u2066' + fa(txt) + '\u2069' : fa(txt);
    var w = o.w || Math.min(700, Math.max(76, Math.round(String(txt).length * sz * (o.ltr ? .56 : .52) + 34)));
    var h = o.h || Math.round(sz * 1.9 + 6);
    var c = g(p);
    K.rr(c, -w / 2, -h / 2, w, h, h / 2, o.bg || '#fff', o.stroke || 'none', o.stroke ? 2 : 0);
    T(c, 0, 1, s, { size: sz, w: o.weight || 900, fill: o.fill || INK, ltr: !!o.ltr, raw: true });
    op(c, 0);
    return c;
  }
  /* سربرگ صحنه در سمت راست تصویر کوچک کتاب (ناحیهٔ امن x=210..735) */
  function hdr(sv, L, txt) {
    var c = g(L);
    var w = Math.min(500, Math.max(280, Math.round(txt.length * 10.5 + 48)));
    K.rr(c, -w / 2, -22, w, 44, 22, TEAL, 'none', 0);
    T(c, 0, 1, fa(txt), { size: 19, w: 900, fill: '#fff', raw: true });
    at(c, 472, 46);
    return c;
  }
  /* نوار کسری واقعی با تقسیم‌بندی دقیق مخرج و رنگ‌آمیزی صورت */
  function bar(p, x, y, w, h, den, num, fillCol, strokeCol) {
    var c = g(p);
    var pw = w / den;
    for (var i = 0; i < den; i++) {
      var col = i < num ? fillCol : '#ffffff';
      K.rr(c, x + i * pw + 1, y, pw - 2, h, 4, col, strokeCol || '#868e96', 1.8);
    }
    op(c, 0);
    return c;
  }
  /* نوار ترکیبی دو رنگ برای نمایش حاصل جمع روی یک نوار */
  function dualBar(p, x, y, w, h, den, n1, c1, n2, c2, strokeCol) {
    var c = g(p);
    var pw = w / den;
    for (var i = 0; i < den; i++) {
      var col = i < n1 ? c1 : (i < n1 + n2 ? c2 : '#ffffff');
      K.rr(c, x + i * pw + 1, y, pw - 2, h, 4, col, strokeCol || '#495057', 1.8);
    }
    op(c, 0);
    return c;
  }
  /* عدد مخلوط عمودی با ارقام فارسی */
  function mixed(p, w, n, d, o) {
    o = o || {};
    var fs = o.size || 24, col = o.fill || INK, c = g(p);
    var fr = K.frac(c, fa(n), fa(d), { size: fs, fill: col });
    var fw = fr.__w || (fs * 1.4), ww = String(w).length * fs * .82 + 4, tot = ww + 6 + fw;
    T(c, -tot / 2 + ww / 2, fs * .08, fa(w), { size: Math.round(fs * 1.25), ltr: true, w: 900, fill: o.wFill || col, raw: true });
    at(fr, tot / 2 - fw / 2, 0);
    c.__w = tot;
    return c;
  }
  /* محور اعداد دقیق از ۰ تا maxVal */
  function axis(p, x1, x2, y, maxVal, o) {
    o = o || {};
    var c = g(p);
    S(c, 'line', { x1: x1 - 6, y1: y, x2: x2 + 18, y2: y, stroke: BLUE, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    S(c, 'path', { d: 'M' + (x2 + 12) + ' ' + (y - 6) + ' L' + (x2 + 22) + ' ' + y + ' L' + (x2 + 12) + ' ' + (y + 6) + ' Z', fill: BLUE });
    for (var i = 0; i <= maxVal; i++) {
      var x = lerp(x1, x2, i / maxVal);
      S(c, 'line', { x1: x, y1: y - 9, x2: x, y2: y + 9, stroke: BLUE, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
      if (!o.step || i % o.step === 0) {
        T(c, x, y + 24, fa(i), { size: o.ls || 15, ltr: true, w: 900, fill: INK, raw: true });
      }
      if (o.sub && i < maxVal) {
        for (var k = 1; k < o.sub; k++) {
          var sx = lerp(x1, x2, (i + k / o.sub) / maxVal);
          S(c, 'line', { x1: sx, y1: y - 4, x2: sx, y2: y + 4, stroke: '#74c0fc', 'stroke-width': 1.5 });
        }
      }
    }
    op(c, 0);
    return { g: c, px: function (v) { return lerp(x1, x2, cl(v / maxVal)); }, y: y };
  }
  function dotAt(p, x, y, col, r) {
    var c = g(p);
    S(c, 'circle', { cx: x, cy: y, r: r || 8, fill: col, stroke: '#fff', 'stroke-width': 2.5 });
    op(c, 0);
    return c;
  }
  function think(sv, L) {
    var q = K.qmark(L, L);
    return function (x, sh, X, Y) { pop(q, X || 670, Y || 150, (x.wait ? 1 : 0) * sh); };
  }

  /* ═════════ s00: شروع فیلم ═════════ */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv);
    K.rr(rib, -250, -38, 500, 76, 38, TEAL);
    T(rib, 0, 2, 'جمع و تفریق عددهای مخلوط', { size: 30, fill: '#fff', w: 900, raw: true });
    op(rib, 0);

    var sub = g(sv);
    K.rr(sub, -270, -22, 540, 44, 22, GOLD);
    T(sub, 0, 1, 'ریاضی پنجم · فصل ۲: کسر · صفحه‌های ۴۶ تا ۵۰', { size: 18, fill: '#5c3d00', w: 900, raw: true });
    op(sub, 0);

    var specs = [
      ['۱. برای مخرج‌های متفاوت، اول مخرج مشترک پیدا می‌کنیم', '#e7f5ff', BLUE, 'مخرج'],
      ['۲. کسر بزرگ‌تر از واحد را به عدد مخلوط تبدیل می‌کنیم', '#fff3bf', ORA, 'عدد مخلوط'],
      ['۳. با شکل و محور اعداد، جمع و تفریق را دقیق می‌بینیم', '#d3f9d8', GRN, 'محور اعداد']
    ];
    var cards = specs.map(function (q) {
      var c = g(sv);
      K.rr(c, -280, -25, 560, 50, 14, q[1], q[2], 2.2);
      T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true });
      op(c, 0);
      return c;
    });

    var note = g(sv);
    K.rr(note, -295, -36, 590, 72, 16, '#fff', TEAL, 2.5);
    T(note, 0, -11, 'هر جا فیلم ایستاد، اول خودت فکر کن و جوابت را بنویس', { size: 17, w: 900, fill: TEAL, raw: true });
    T(note, 0, 17, 'سپس دکمهٔ ادامه را بزن تا راه‌حل را ببینی', { size: 15, w: 700, fill: INK, raw: true });
    op(note, 0);

    return function (t, P, x) {
      var p = PPf(P, W);
      bd.set(x.clk);
      pop(rib, 380, 92, p(0, 'جمع و تفریق', .7));
      pop(sub, 380, 156, p(0, 'عددهای مخلوط', .8, .08));
      cards.forEach(function (c, i) { pop(c, 380, 230 + i * 64, p(1, specs[i][3], .7)); });
      pop(note, 380, 444, p(2, 'دکمهٔ ادامه', .7));
    };
  };

  /* ═════════ s01: ص۴۶ — داستان سعید و بهنام ═════════ */
  A.story = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۶: داستان سعید و بهنام', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۶: داستان پیاده‌روی سعید و بهنام');

    /* کارت سعید (راست) */
    var cS = K.card(sv, L, 300, 286, { stroke: BLUE, r: 16 }); at(cS, 550, 266); op(cS, 0);
    var k1 = K.kid(sv, cS, 0, -68, { shirt: '#42a5f5', ph: 0 });
    T(cS, 0, -10, 'سعید', { size: 20, w: 900, fill: BLUE, raw: true });
    var bS1 = bar(cS, -110, 10, 130, 24, 3, 2, '#74c69d', '#2b8a3e'); op(bS1, 1);
    T(cS, 72, 23, 'پنجشنبه', { size: 14, w: 700, fill: '#495057', raw: true });
    var bS2 = bar(cS, -110, 46, 130, 24, 4, 3, '#fcc419', '#d9480f'); op(bS2, 1);
    T(cS, 72, 59, 'جمعه', { size: 14, w: 700, fill: '#495057', raw: true });
    var eqS = tag(sv, cS, '۲/۳ + ۳/۴', { ltr: true, size: 19, bg: '#e7f5ff', fill: BLUE }); at(eqS, 0, 108); op(eqS, 1);

    /* کارت بهنام (چپ) */
    var cB = K.card(sv, L, 300, 286, { stroke: ORA, r: 16 }); at(cB, 210, 266); op(cB, 0);
    var k2 = K.kid(sv, cB, 0, -68, { shirt: '#f76707', ph: 1.5 });
    T(cB, 0, -10, 'بهنام', { size: 20, w: 900, fill: ORA, raw: true });
    var bB1 = bar(cB, -110, 10, 130, 24, 3, 1, '#74c69d', '#2b8a3e'); op(bB1, 1);
    T(cB, 72, 23, 'پنجشنبه', { size: 14, w: 700, fill: '#495057', raw: true });
    var bB2 = bar(cB, -110, 46, 130, 24, 2, 1, '#fcc419', '#d9480f'); op(bB2, 1);
    T(cB, 72, 59, 'جمعه', { size: 14, w: 700, fill: '#495057', raw: true });
    var eqB = tag(sv, cB, '۱/۳ + ۱/۲', { ltr: true, size: 19, bg: '#fff4e6', fill: ORA }); at(eqB, 0, 108); op(eqB, 1);

    var ask = tag(sv, L, 'هرکدام در دو روز روی هم چند کیلومتر پیاده‌روی کرده‌اند؟', { size: 17, bg: GOLD, fill: '#5c3d00' });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a1 = cl(p(1, 'سؤال کتاب', .6));
      op(cS, cl(a1 + p(1, 'حساب سعید', .5)));
      op(cB, cl(a1 + p(1, 'حساب بهنام', .5)));
      k1.set(x.clk, { talk: x.talk });
      k2.set(x.clk, { talk: x.talk });
      pop(ask, 380, 460, cl(p(1, 'چند کیلومتر', .7)));
      thk(x, shw, 690, 130); bAt(bs, 690, 130, t, x, 0, W(0, 'پیاده‌روی کرده'));
    };
  };

  /* ═════════ s02: ص۴۶ — شکل جمع بهنام (۱/۲ + ۱/۳ = ۵/۶) ═════════ */
  A.bahnam = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۶: شکل جمع بهنام', 0, 0]], gap: 260, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۶: شکل جمع بهنام');

    /* ردیف ۱: ۱/۲ + ۱/۳ */
    var r1 = g(L); op(r1, 0);
    var b1 = bar(r1, 90, 128, 220, 32, 2, 1, '#63e6be', '#0ca678'); op(b1, 1);
    T(r1, 200, 178, '\u2066۱/۲\u2069', { size: 18, ltr: true, w: 900, fill: '#0ca678', raw: true });
    T(r1, 380, 146, '\u2066+\u2069', { size: 32, ltr: true, w: 900, fill: INK, raw: true });
    var b2 = bar(r1, 450, 128, 220, 32, 3, 1, '#ffd43b', '#e67700'); op(b2, 1);
    T(r1, 560, 178, '\u2066۱/۳\u2069', { size: 18, ltr: true, w: 900, fill: '#d9480f', raw: true });

    var lcm = tag(sv, L, 'قدم ۱: مخرج مشترک ۲ و ۳ عدد ۶ است', { size: 16, bg: '#d3f9d8', fill: GRN });

    /* ردیف ۲: ۳/۶ + ۲/۶ */
    var r2 = g(L); op(r2, 0);
    var b3 = bar(r2, 90, 260, 220, 32, 6, 3, '#63e6be', '#0ca678'); op(b3, 1);
    T(r2, 200, 310, '\u2066۱/۲ = ۳/۶\u2069', { size: 17, ltr: true, w: 900, fill: '#0ca678', raw: true });
    T(r2, 380, 278, '\u2066+\u2069', { size: 32, ltr: true, w: 900, fill: INK, raw: true });
    var b4 = bar(r2, 450, 260, 220, 32, 6, 2, '#ffd43b', '#e67700'); op(b4, 1);
    T(r2, 560, 310, '\u2066۱/۳ = ۲/۶\u2069', { size: 17, ltr: true, w: 900, fill: '#d9480f', raw: true });

    /* ردیف ۳: حاصل جمع روی یک نوار ۶قسمتی */
    var resBar = dualBar(L, 210, 344, 340, 34, 6, 3, '#63e6be', 2, '#ffd43b', TEAL);
    var resEq = tag(sv, L, '۱/۲ + ۱/۳ = ۳/۶ + ۲/۶ = ۵/۶', { ltr: true, size: 20, bg: GOLD, fill: '#5c3d00' });
    var note = tag(sv, L, 'پنج از شش کوچک‌تر است؛ پس کسر کمتر از یک واحد است', { size: 15, bg: '#ebfbee', fill: TEAL, stroke: TEAL });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(r1, cl(shw));
      pop(lcm, 380, 220, cl(p(1, 'مخرج مشترک', .7)));
      op(r2, cl(p(2, 'سه ششم', .7)));
      op(resBar, cl(p(3, 'پنج', .7)));
      pop(resEq, 380, 416, cl(p(3, 'جمع، پنج‌ششم', .7)));
      pop(note, 380, 474, cl(p(4, 'کوچک‌تر است', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'جمع کنیم'));
    };
  };

  /* ═════════ s03: ص۴۶ — شکل جمع سعید (۲/۳ + ۳/۴ = ۱۷/۱۲ = ۱ + ۵/۱۲) ═════════ */
  A.tryad = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۶: شکل جمع سعید', 0, 0]], gap: 260, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۶: شکل جمع سعید');

    /* ردیف ۱: ۲/۳ + ۳/۴ */
    var r1 = g(L); op(r1, 0);
    var b1 = bar(r1, 90, 122, 220, 30, 3, 2, '#63e6be', '#0ca678'); op(b1, 1);
    T(r1, 200, 168, '\u2066۲/۳\u2069', { size: 17, ltr: true, w: 900, fill: '#0ca678', raw: true });
    T(r1, 380, 138, '\u2066+\u2069', { size: 30, ltr: true, w: 900, fill: INK, raw: true });
    var b2 = bar(r1, 450, 122, 220, 30, 4, 3, '#ffd43b', '#e67700'); op(b2, 1);
    T(r1, 560, 168, '\u2066۳/۴\u2069', { size: 17, ltr: true, w: 900, fill: '#d9480f', raw: true });

    var lcm = tag(sv, L, 'قدم ۱: مخرج مشترک ۳ و ۴ عدد ۱۲ است', { size: 16, bg: '#d3f9d8', fill: GRN });

    /* ردیف ۲: ۸/۱۲ + ۹/۱۲ */
    var r2 = g(L); op(r2, 0);
    var b3 = bar(r2, 90, 242, 220, 30, 12, 8, '#63e6be', '#0ca678'); op(b3, 1);
    T(r2, 200, 288, '\u2066۲/۳ = ۸/۱۲\u2069', { size: 16, ltr: true, w: 900, fill: '#0ca678', raw: true });
    T(r2, 380, 258, '\u2066+\u2069', { size: 30, ltr: true, w: 900, fill: INK, raw: true });
    var b4 = bar(r2, 450, 242, 220, 30, 12, 9, '#ffd43b', '#e67700'); op(b4, 1);
    T(r2, 560, 288, '\u2066۳/۴ = ۹/۱۲\u2069', { size: 16, ltr: true, w: 900, fill: '#d9480f', raw: true });

    /* ردیف ۳: دو نوار ۱۲قسمتی برای نمایش ۱۷/۱۲ = ۱ + ۵/۱۲ */
    var resG = g(L); op(resG, 0);
    var rb1 = dualBar(resG, 90, 322, 260, 32, 12, 8, '#63e6be', 4, '#ffd43b', TEAL); op(rb1, 1);
    T(resG, 220, 370, '۱ واحد کامل', { size: 15, w: 900, fill: TEAL, raw: true });
    var rb2 = bar(resG, 410, 322, 260, 32, 12, 5, '#ffd43b', '#d9480f'); op(rb2, 1);
    T(resG, 540, 370, '\u2066۵/۱۲\u2069', { size: 17, ltr: true, w: 900, fill: '#d9480f', raw: true });

    var eq1 = tag(sv, L, '۸/۱۲ + ۹/۱۲ = ۱۷/۱۲', { ltr: true, size: 19, bg: '#e7f5ff', fill: BLUE });
    var eq2 = tag(sv, L, '۱۷/۱۲ = ۱ + ۵/۱۲', { ltr: true, size: 21, bg: GOLD, fill: '#5c3d00' });
    var note = tag(sv, L, 'چون ۱۷ از ۱۲ بزرگ‌تر است، به عدد مخلوط تبدیل می‌کنیم', { size: 15, bg: '#fff4e6', fill: ORA, stroke: ORA });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(r1, cl(shw));
      pop(lcm, 380, 206, cl(p(1, 'مخرج مشترک', .7)));
      op(r2, cl(p(2, 'هشت دوازدهم', .7)));
      op(resG, cl(p(3, 'هفده', .7)));
      var mx = cl(p(4, 'عدد مخلوط', .7));
      pop(eq1, 380, 416, cl(p(3, 'جمع، هفده دوازدهم', .7)) * (1 - mx));
      pop(eq2, 380, 416, mx);
      pop(note, 380, 474, cl(p(5, 'بزرگ‌تر است', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'حساب کنیم'));
    };
  };

  /* ═════════ s04: ص۴۷ — قاعده، نمونهٔ ۱/۲ − ۱/۷ و ۵ تمرین ═════════ */
  A.rule = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۷: قاعده و پنج تمرین', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۷: قاعده و تمرین‌های جمع و تفریق');

    /* مرحلهٔ ۱: قاعده و نمونهٔ کتاب (۱/۲ − ۱/۷ = ۵/۱۴) */
    var st1 = g(L); op(st1, 0);
    var ruleChip = tag(sv, st1, 'اگر حاصل کسر بزرگ‌تر از واحد بود، به عدد مخلوط بنویسیم', { size: 16, bg: '#d3f9d8', fill: GRN });
    var exR1 = g(st1); op(exR1, 0);
    var e1 = bar(exR1, 90, 178, 220, 30, 2, 1, '#63e6be', '#0ca678'); op(e1, 1);
    T(exR1, 200, 224, '\u2066۱/۲\u2069', { size: 17, ltr: true, w: 900, fill: '#0ca678', raw: true });
    T(exR1, 380, 194, '\u2066−\u2069', { size: 32, ltr: true, w: 900, fill: RED, raw: true });
    var e2 = bar(exR1, 450, 178, 220, 30, 7, 1, '#ffd43b', '#e67700'); op(e2, 1);
    T(exR1, 560, 224, '\u2066۱/۷\u2069', { size: 17, ltr: true, w: 900, fill: '#d9480f', raw: true });

    var exLcm = tag(sv, st1, 'مخرج مشترک ۲ و ۷ عدد ۱۴ است', { size: 16, bg: '#e7f5ff', fill: BLUE });

    var exR2 = g(st1); op(exR2, 0);
    var e3 = bar(exR2, 90, 294, 220, 30, 14, 7, '#63e6be', '#0ca678'); op(e3, 1);
    T(exR2, 200, 340, '\u2066۱/۲ = ۷/۱۴\u2069', { size: 16, ltr: true, w: 900, fill: '#0ca678', raw: true });
    T(exR2, 380, 310, '\u2066−\u2069', { size: 32, ltr: true, w: 900, fill: RED, raw: true });
    var e4 = bar(exR2, 450, 294, 220, 30, 14, 2, '#ffd43b', '#e67700'); op(e4, 1);
    T(exR2, 560, 340, '\u2066۱/۷ = ۲/۱۴\u2069', { size: 16, ltr: true, w: 900, fill: '#d9480f', raw: true });

    var exAns = tag(sv, st1, '۷/۱۴ − ۲/۱۴ = ۵/۱۴', { ltr: true, size: 21, bg: GOLD, fill: '#5c3d00' });
    var exNote = tag(sv, st1, 'ساده‌ترین راه، گرفتن کوچک‌ترین مخرج مشترک است', { size: 15, bg: '#ebfbee', fill: TEAL, stroke: TEAL });

    /* مرحلهٔ ۲: پنج تمرین در ۵ ردیف تمیز بدون هم‌پوشانی */
    var st2 = g(L); op(st2, 0);
    var exList = [
      { idx: 5, k: 'تمرین اول', num: '۱', eq: '۱/۶ + ۱/۵ = ۵/۳۰ + ۶/۳۰ = ۱۱/۳۰', bg: '#e7f5ff', col: BLUE },
      { idx: 6, k: 'تمرین دوم', num: '۲', eq: '۳/۵ + ۲/۳ = ۹/۱۵ + ۱۰/۱۵ = ۱۹/۱۵ = ۱ + ۴/۱۵', bg: '#d3f9d8', col: GRN },
      { idx: 7, k: 'تمرین سوم', num: '۳', eq: '۷/۴ − ۲/۵ = ۳۵/۲۰ − ۸/۲۰ = ۲۷/۲۰ = ۱ + ۷/۲۰', bg: '#fff3bf', col: ORA },
      { idx: 8, k: 'تمرین چهارم', num: '۴', eq: '۳/۸ + ۴/۳ = ۹/۲۴ + ۳۲/۲۴ = ۴۱/۲۴ = ۱ + ۱۷/۲۴', bg: '#f3f0ff', col: PUR },
      { idx: 9, k: 'تمرین پنجم', num: '۵', eq: '۱۱/۲ − ۵/۳ = ۳۳/۶ − ۱۰/۶ = ۲۳/۶ = ۳ + ۵/۶', bg: '#fff0f6', col: '#c2255c' }
    ];
    var exRows = exList.map(function (it, i) {
      var y = 148 + i * 68;
      var c = g(st2);
      K.rr(c, 48, y - 26, 664, 54, 14, it.bg, it.col, 2);
      S(c, 'circle', { cx: 682, cy: y + 1, r: 16, fill: it.col });
      T(c, 682, y + 2, it.num, { size: 16, w: 900, fill: '#fff', raw: true });
      T(c, 355, y + 2, '\u2066' + it.eq + '\u2069', { size: 16, ltr: true, w: 900, fill: INK, raw: true });
      op(c, 0);
      return c;
    });
    var endTip = tag(sv, st2, 'هر گاه صورت از مخرج بزرگ‌تر شد، به عدد مخلوط تبدیل می‌کنیم', { size: 15, bg: GOLD, fill: '#5c3d00' });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a2 = cl(p(5, 'حالا تمرین‌ها', .5));
      var sh1 = shw * (1 - a2);
      op(st1, sh1);
      if (sh1 > 0) {
        pop(ruleChip, 380, 132, cl(p(0, 'عدد مخلوط', .6)));
        op(exR1, cl(p(1, 'یک دوم', .6)));
        pop(exLcm, 380, 260, cl(p(1, 'مخرج مشترک', .7)));
        op(exR2, cl(p(2, 'هفت‌چهارده‌ام', .7)));
        pop(exAns, 380, 396, cl(p(3, 'پنج‌چهارده‌ام', .7)));
        pop(exNote, 380, 464, cl(p(4, 'کوچک‌ترین مخرج مشترک', .7)));
      }
      op(st2, a2);
      if (a2 > 0) {
        exList.forEach(function (it, i) { op(exRows[i], cl(p(it.idx, it.k, .7))); });
        pop(endTip, 380, 476, cl(p(10, 'عدد مخلوط', .7)));
      }
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'عدد مخلوط'));
    };
  };

  /* ═════════ s05: ص۴۷ — مسئلهٔ راضیه (۱ + ۱/۴ و ۲ + ۳/۴ = ۴ ساعت، سه روش) ═════════ */
  A.rahieh = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۷: مسئلهٔ مطالعهٔ راضیه', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۷: مسئلهٔ مطالعهٔ راضیه');

    /* دو کارت بالای تابلو با عدد مخلوط عمودی واقعی (چپ به راست: ۱ + ۱/۴  +  ۲ + ۳/۴) */
    var topG = g(L); op(topG, 0);
    var c1 = K.card(sv, topG, 230, 96, { stroke: BLUE, r: 16 }); at(c1, 225, 168);
    T(c1, 0, -28, 'مطالعهٔ صبح', { size: 15, w: 900, fill: BLUE, raw: true });
    var m1 = mixed(c1, 1, 1, 4, { size: 22, fill: BLUE }); at(m1, 0, 14);

    T(topG, 380, 170, '\u2066+\u2069', { size: 32, ltr: true, w: 900, fill: INK, raw: true });

    var c2 = K.card(sv, topG, 230, 96, { stroke: ORA, r: 16 }); at(c2, 535, 168);
    T(c2, 0, -28, 'مطالعهٔ بعدازظهر', { size: 15, w: 900, fill: ORA, raw: true });
    var m2 = mixed(c2, 2, 3, 4, { size: 22, fill: ORA }); at(m2, 0, 14);

    /* سه ردیف روش حل (برچسب فارسی جدا از عبارت LTR) */
    var mSpecs = [
      { y: 266, lbl: 'روش ۱ (شکل)', eq: '۱/۴ + ۳/۴ = ۱   ,   ۱ + ۲ + ۱ = ۴', bg: '#d3f9d8', col: GRN, bi: 1, k: 'یک‌چهارم به‌علاوهٔ سه‌چهارم' },
      { y: 334, lbl: 'روش ۲ (جداسازی)', eq: '(۱ + ۲) + (۱/۴ + ۳/۴) = ۳ + ۱ = ۴', bg: '#fff3bf', col: ORA, bi: 3, k: 'عددهای مخلوط را به تکه‌ها' },
      { y: 402, lbl: 'روش ۳ (کسر یک‌پله)', eq: '۵/۴ + ۱۱/۴ = ۱۶/۴ = ۴', bg: '#e7f5ff', col: BLUE, bi: 4, k: 'تبدیل به کسرهای' }
    ];
    var mRows = mSpecs.map(function (ms) {
      var r = g(L);
      K.rr(r, 56, ms.y - 25, 648, 52, 14, ms.bg, ms.col, 2);
      K.rr(r, 540, ms.y - 18, 152, 38, 12, ms.col, 'none', 0);
      T(r, 616, ms.y + 2, ms.lbl, { size: 14, w: 900, fill: '#fff', raw: true });
      T(r, 298, ms.y + 2, '\u2066' + ms.eq + '\u2069', { size: 17, ltr: true, w: 900, fill: INK, raw: true });
      op(r, 0);
      return r;
    });

    var ans = tag(sv, L, 'راضیه در یک روز ۴ ساعت مطالعه کرده است', { size: 19, bg: GOLD, fill: '#5c3d00' });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(topG, cl(shw));
      mSpecs.forEach(function (ms, i) { op(mRows[i], cl(p(ms.bi, ms.k, .7))); });
      pop(ans, 380, 472, cl(p(5, 'چهار ساعت', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'مطالعه'));
    };
  };

  /* ═════════ s06: ص۴۸ — مسئلهٔ ظرف آب (۵ + ۱/۴ − ۲ = ۳ + ۱/۴، سه روش) ═════════ */
  A.water = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۸: مسئلهٔ ظرف آب', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۸: مسئلهٔ ظرف آب');

    /* مرحلهٔ ۱: روش الف — ظرف آبِ از پیش ساخته (بدون نشت DOM!) */
    var st1 = g(L); op(st1, 0);
    var jarG = g(st1); at(jarG, 210, 286);
    K.rr(jarG, -68, -126, 136, 252, 16, '#f8f9fa', BLUE, 3);
    /* ۵ لیتر کامل + ۱/۴ لیتر روی هم از پایین به بالا */
    var botY = 120, segH = 40;
    for (var i = 0; i < 3; i++) {
      K.rr(jarG, -60, botY - (i + 1) * segH, 120, segH - 4, 6, '#74c0fc', BLUE, 1.5);
      T(jarG, 0, botY - (i + 1) * segH + 19, fa(i + 1) + ' لیتر', { size: 13, w: 900, fill: '#0b4a8b', raw: true });
    }
    /* ۲ لیتر مصرف‌شده (خط‌خورده) */
    var usedG = g(jarG);
    for (var u = 3; u < 5; u++) {
      var uy = botY - (u + 1) * segH;
      K.rr(usedG, -60, uy, 120, segH - 4, 6, '#ffe3e3', RED, 1.8);
      S(usedG, 'line', { x1: -54, y1: uy + 6, x2: 54, y2: uy + segH - 10, stroke: RED, 'stroke-width': 2.5 });
    }
    /* ۱/۴ لیتر بالا */
    K.rr(jarG, -60, botY - 5 * segH - 16, 120, 14, 4, '#63e6be', '#0ca678', 1.5);
    T(jarG, 0, -104, '\u2066+ ۱/۴\u2069', { size: 13, ltr: true, w: 900, fill: TEAL, raw: true });

    var c1 = K.card(sv, st1, 360, 190, { stroke: GRN, r: 16 }); at(c1, 520, 270);
    T(c1, 0, -60, 'روش الف: به کمک شکل ظرف', { size: 18, w: 900, fill: GRN, raw: true });
    T(c1, 0, -16, 'پنج لیتر کامل و یک‌چهارم داریم', { size: 15, w: 700, fill: INK, raw: true });
    T(c1, 0, 18, 'دو لیتر کامل برداشته می‌شود', { size: 15, w: 700, fill: RED, raw: true });
    var eq1 = tag(sv, c1, '۵ + ۱/۴ − ۲ = ۳ + ۱/۴', { ltr: true, size: 19, bg: '#d3f9d8', fill: GRN }); at(eq1, 0, 62); op(eq1, 1);

    /* مرحلهٔ ۲: روش ب — محور اعداد دقیق ۰ تا ۶ */
    var st2 = g(L); op(st2, 0);
    var st2Hdr = tag(sv, st2, 'روش ب: روی محور اعداد از پنج و یک‌چهارم دو واحد به چپ می‌رویم', { size: 15, bg: '#fff3bf', fill: '#87510d' });
    var ax = axis(st2, 86, 654, 290, 6, { sub: 4 }); op(ax.g, 1);
    var x525 = ax.px(5.25), x425 = ax.px(4.25), x325 = ax.px(3.25);
    var d5 = dotAt(st2, x525, 290, BLUE, 8); op(d5, 1);
    T(st2, x525, 344, '\u2066۵ + ۱/۴\u2069', { size: 16, ltr: true, w: 900, fill: BLUE, raw: true });
    var jumpG = g(st2); op(jumpG, 0);
    S(jumpG, 'path', { d: 'M' + x525 + ' 282 Q' + ((x525 + x425) / 2) + ' 226 ' + x425 + ' 282', fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(jumpG, 'path', { d: 'M' + x425 + ' 282 Q' + ((x425 + x325) / 2) + ' 226 ' + x325 + ' 282', fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-linecap': 'round' });
    T(jumpG, (x525 + x425) / 2, 240, '\u2066− ۱\u2069', { size: 14, ltr: true, w: 900, fill: RED, raw: true });
    T(jumpG, (x425 + x325) / 2, 240, '\u2066− ۱\u2069', { size: 14, ltr: true, w: 900, fill: RED, raw: true });
    var d3 = dotAt(jumpG, x325, 290, GRN, 9); op(d3, 1);
    T(jumpG, x325, 344, '\u2066۳ + ۱/۴\u2069', { size: 17, ltr: true, w: 900, fill: GRN, raw: true });

    /* مرحلهٔ ۳: روش پ — تبدیل به کسر با مخرج ۴ (ارقام فارسی!) */
    var st3 = g(L); op(st3, 0);
    var st3Hdr = tag(sv, st3, 'روش پ: تبدیل هر دو عدد به کسر با مخرج ۴', { size: 16, bg: '#e7f5ff', fill: BLUE });
    var c3 = K.card(sv, st3, 620, 150, { stroke: BLUE, r: 16 }); at(c3, 380, 274);
    var f21 = K.frac(c3, '۲۱', '۴', { size: 28, fill: BLUE }); at(f21, -210, 0);
    T(c3, -142, 2, '\u2066−\u2069', { size: 32, ltr: true, w: 900, fill: RED, raw: true });
    var f8 = K.frac(c3, '۸', '۴', { size: 28, fill: ORA }); at(f8, -76, 0);
    T(c3, -8, 2, '\u2066=\u2069', { size: 32, ltr: true, w: 900, fill: INK, raw: true });
    var f13 = K.frac(c3, '۱۳', '۴', { size: 28, fill: GRN }); at(f13, 62, 0);
    T(c3, 130, 2, '\u2066=\u2069', { size: 32, ltr: true, w: 900, fill: INK, raw: true });
    var m3 = mixed(c3, 3, 1, 4, { size: 26, fill: TEAL }); at(m3, 212, 0);

    var ans = tag(sv, L, 'در ظرف سه و یک‌چهارم لیتر آب باقی می‌ماند', { size: 18, bg: GOLD, fill: '#5c3d00' });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a2 = cl(p(2, 'روش ب', .5)), a3 = cl(p(3, 'روش پ', .5));
      var sh1 = shw * (1 - a2);
      op(st1, sh1);
      if (sh1 > 0) op(usedG, cl(p(1, 'دو لیتر را', .6)));
      var sh2 = a2 * (1 - a3);
      op(st2, sh2);
      if (sh2 > 0) { pop(st2Hdr, 380, 156, a2); op(jumpG, cl(p(2, 'دو گام به چپ', .7))); }
      op(st3, a3);
      if (a3 > 0) pop(st3Hdr, 380, 156, a3);
      pop(ans, 380, 462, cl(p(4, 'سه و یک‌چهارم لیتر', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'لیتر'));
    };
  };

  /* ═════════ s07: ص۴۹ — جدول چپ (۵ نمونهٔ حل‌شده بدون هم‌پوشانی) ═════════ */
  A.tableL = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۹: جدول چپ — پنج نمونهٔ حل‌شده', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۹: جدول چپ — پنج نمونهٔ حل‌شده');

    var items = [
      { k: 'نمونهٔ اوّل', num: '۱', eq: '(۵ + ۳/۴) + ۲ = ۲۳/۴ + ۸/۴ = ۳۱/۴ = ۷ + ۳/۴', bg: '#e7f5ff', col: BLUE },
      { k: 'نمونهٔ دوّم', num: '۲', eq: '(۷ + ۲/۳) − ۵ = ۲۳/۳ − ۱۵/۳ = ۸/۳ = ۲ + ۲/۳', bg: '#d3f9d8', col: GRN },
      { k: 'نمونهٔ سوّم', num: '۳', eq: '(۴ + ۳/۴) − (۱ + ۲/۴) = ۱۹/۴ − ۶/۴ = ۱۳/۴ = ۳ + ۱/۴', bg: '#fff3bf', col: ORA },
      { k: 'نمونهٔ چهارم', num: '۴', eq: '(۵ + ۲/۳) + (۱ + ۱/۴) = ۶ + (۸/۱۲ + ۳/۱۲) = ۶ + ۱۱/۱۲', bg: '#f3f0ff', col: PUR },
      { k: 'نمونهٔ پنجم', num: '۵', eq: '(۶ + ۲/۵) + (۲ + ۱/۳) = ۸ + (۶/۱۵ + ۵/۱۵) = ۸ + ۱۱/۱۵', bg: '#fff0f6', col: '#c2255c' }
    ];
    var rows = items.map(function (it, i) {
      var y = 148 + i * 66;
      var r = g(L);
      K.rr(r, 38, y - 24, 684, 50, 14, it.bg, it.col, 2);
      S(r, 'circle', { cx: 694, cy: y + 1, r: 15, fill: it.col });
      T(r, 694, y + 2, it.num, { size: 15, w: 900, fill: '#fff', raw: true });
      T(r, 358, y + 2, '\u2066' + it.eq + '\u2069', { size: 15, ltr: true, w: 900, fill: INK, raw: true });
      op(r, 0);
      return r;
    });
    var pat = tag(sv, L, 'الگو: کسر با مخرج مشترک، یا جمع و تفریق جداگانهٔ عدد و کسر', { size: 15, bg: '#ebfbee', fill: TEAL, stroke: TEAL });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      items.forEach(function (it, k) { op(rows[k], cl(p(k + 1, it.k, .7))); });
      pop(pat, 380, 476, cl(p(6, 'الگوی این نمونه‌ها', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'نمونه'));
    };
  };

  /* ═════════ s08: ص۴۹ — جدول راست (۵ تمرین بدون هم‌پوشانی و ریاضی ۱۰۰٪ درست) ═════════ */
  A.tableR = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۴۹: جدول راست — پنج تمرین', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۴۹: جدول راست — پنج تمرین');

    var items = [
      { k: 'مخرج پنج', num: '۱', eq: '(۶ + ۲/۵) + ۴ = ۳۲/۵ + ۲۰/۵ = ۵۲/۵ = ۱۰ + ۲/۵', bg: '#e7f5ff', col: BLUE },
      { k: 'منهای', num: '۲', eq: '(۴ + ۳/۵) − ۲ = ۲۳/۵ − ۱۰/۵ = ۱۳/۵ = ۲ + ۳/۵', bg: '#d3f9d8', col: GRN },
      { k: 'منهای', num: '۳', eq: '(۳ + ۲/۳) − (۱ + ۱/۳) = (۳ − ۱) + (۲/۳ − ۱/۳) = ۲ + ۱/۳', bg: '#fff3bf', col: ORA },
      { k: 'مخرج مشترک', num: '۴', eq: '(۴ + ۲/۵) − (۲ + ۱/۳) = ۶۶/۱۵ − ۳۵/۱۵ = ۳۱/۱۵ = ۲ + ۱/۱۵', bg: '#f3f0ff', col: PUR },
      { k: 'مخرج مشترک', num: '۵', eq: '(۵ + ۳/۸) + (۴ + ۱/۲) = (۵ + ۳/۸) + (۴ + ۴/۸) = ۹ + ۷/۸', bg: '#fff0f6', col: '#c2255c' }
    ];
    var rows = items.map(function (it, i) {
      var y = 148 + i * 66;
      var r = g(L);
      K.rr(r, 38, y - 24, 684, 50, 14, it.bg, it.col, 2);
      S(r, 'circle', { cx: 694, cy: y + 1, r: 15, fill: it.col });
      T(r, 694, y + 2, it.num, { size: 15, w: 900, fill: '#fff', raw: true });
      T(r, 358, y + 2, '\u2066' + it.eq + '\u2069', { size: 15, ltr: true, w: 900, fill: INK, raw: true });
      op(r, 0);
      return r;
    });
    var note = tag(sv, L, 'همهٔ تمرین‌ها با دو روش کسر یک‌پله یا جداسازی حل شدند', { size: 15, bg: '#ebfbee', fill: TEAL, stroke: TEAL });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      items.forEach(function (it, k) { op(rows[k], cl(p(k + 1, it.k, .7))); });
      pop(note, 380, 476, cl(p(6, 'همهٔ تمرین‌ها', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'تمرین'));
    };
  };

  /* ═════════ s09: ص۵۰ — داستان ماهی بهمن و مجید (۱۲ + ۱/۳ − (۴ + ۱/۳) = ۸) ═════════ */
  A.fish = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۵۰: ماهی بهمن و مجید', 0, 0]], gap: 240, cs: 18, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    hdr(sv, L, 'ص۵۰: جرم ماهی بهمن و مجید');

    /* دو کارت ماهی بالای تابلو (چپ به راست: ۱۲ + ۱/۳  −  ۴ + ۱/۳) */
    var topG = g(L); op(topG, 0);
    var cA = K.card(sv, topG, 240, 88, { stroke: BLUE, r: 16 }); at(cA, 220, 154);
    T(cA, 0, -24, 'ماهی بهمن (کیلوگرم)', { size: 14, w: 900, fill: BLUE, raw: true });
    var mA = mixed(cA, 12, 1, 3, { size: 20, fill: BLUE }); at(mA, 0, 14);

    T(topG, 380, 156, '\u2066−\u2069', { size: 32, ltr: true, w: 900, fill: RED, raw: true });

    var cB = K.card(sv, topG, 240, 88, { stroke: ORA, r: 16 }); at(cB, 540, 154);
    T(cB, 0, -24, 'ماهی مجید (کیلوگرم)', { size: 14, w: 900, fill: ORA, raw: true });
    var mB = mixed(cB, 4, 1, 3, { size: 20, fill: ORA }); at(mB, 0, 14);

    /* روش ۱: جداسازی */
    var r1 = g(L); op(r1, 0);
    K.rr(r1, 56, 214, 648, 46, 14, '#d3f9d8', GRN, 2);
    K.rr(r1, 558, 220, 136, 34, 10, GRN, 'none', 0);
    T(r1, 626, 238, 'روش ۱ (جداسازی)', { size: 13, w: 900, fill: '#fff', raw: true });
    T(r1, 304, 238, '\u2066(۱۲ − ۴) + (۱/۳ − ۱/۳) = ۸ + ۰ = ۸\u2069', { size: 17, ltr: true, w: 900, fill: INK, raw: true });

    /* روش ۲: محور اعداد دقیق ۰ تا ۱۳ */
    var r2 = g(L); op(r2, 0);
    var ax = axis(r2, 82, 658, 316, 13, { ls: 13 }); op(ax.g, 1);
    var x4 = ax.px(4 + 1 / 3), x12 = ax.px(12 + 1 / 3);
    S(r2, 'line', { x1: x4, y1: 294, x2: x12, y2: 294, stroke: GRN, 'stroke-width': 4, 'stroke-linecap': 'round' });
    T(r2, (x4 + x12) / 2, 282, 'فاصله: ۸ واحد', { size: 14, w: 900, fill: GRN, raw: true });
    var dm1 = dotAt(r2, x12, 316, BLUE, 7); op(dm1, 1);
    var dm2 = dotAt(r2, x4, 316, ORA, 7); op(dm2, 1);

    /* روش ۳: تبدیل به کسر با مخرج ۳ (ارقام فارسی!) */
    var r3 = g(L); op(r3, 0);
    K.rr(r3, 56, 372, 648, 46, 14, '#e7f5ff', BLUE, 2);
    K.rr(r3, 558, 378, 136, 34, 10, BLUE, 'none', 0);
    T(r3, 626, 396, 'روش ۳ (کسر یک‌پله)', { size: 13, w: 900, fill: '#fff', raw: true });
    T(r3, 304, 396, '\u2066۳۷/۳ − ۱۳/۳ = ۲۴/۳ = ۸\u2069', { size: 18, ltr: true, w: 900, fill: INK, raw: true });

    var ans = tag(sv, L, 'جرم ماهی بهمن ۸ کیلوگرم بیشتر از ماهی مجید است', { size: 18, bg: GOLD, fill: '#5c3d00' });

    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(topG, cl(shw));
      op(r1, cl(p(2, 'دوازده منهای چهار', .7)));
      op(r2, cl(p(3, 'محور اعداد', .7)));
      op(r3, cl(p(4, 'سی‌وهفت سوم', .7)));
      pop(ans, 380, 466, cl(p(5, 'هشت کیلوگرم بیشتر', .7)));
      thk(x, shw, 690, 120); bAt(bs, 690, 120, t, x, 0, W(0, 'کیلوگرم'));
    };
  };

  /* ═════════ s10: جمع‌بندی و پایان ═════════ */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv);
    K.rr(hd, -240, -30, 480, 60, 30, TEAL);
    T(hd, 0, 2, 'جمع‌بندی جمع و تفریق عددهای مخلوط', { size: 23, fill: '#fff', w: 900, raw: true });
    op(hd, 0);

    var nSpecs = [
      { y: 158, bg: '#ebfbee', col: TEAL, t: '۱. برای مخرج‌های متفاوت، اول مخرج مشترک پیدا کن و صورت‌ها را جمع یا تفریق کن', bi: 0, k: 'مخرج مشترک' },
      { y: 238, bg: '#fff4e6', col: ORA, t: '۲. اگر کسر از واحد بزرگ‌تر شد، آن را به عدد مخلوط بنویس', bi: 0, k: 'عدد مخلوط' },
      { y: 318, bg: '#e7f5ff', col: BLUE, t: '۳. دو روش: تبدیل به کسر یک‌پله، یا جداسازی عدد کامل و کسر؛ با شکل و محور', bi: 1, k: 'عددهای مخلوط' }
    ];
    var cards = nSpecs.map(function (ns) {
      var c = g(sv);
      K.rr(c, -320, -28, 640, 56, 15, ns.bg, ns.col, 2.2);
      T(c, 0, 2, ns.t, { size: 15, w: 900, fill: INK, raw: true });
      op(c, 0);
      return c;
    });

    var end = g(sv);
    K.rr(end, -220, -36, 440, 72, 20, TEAL);
    T(end, 0, -10, 'خسته نباشی!', { size: 23, fill: GOLD, w: 900, raw: true });
    T(end, 0, 18, 'آموزگارت، مهدی شریفیان', { size: 17, fill: '#fff', w: 900, raw: true });
    op(end, 0);

    return function (t, P, x) {
      var p = PPf(P, W);
      bd.set(x.clk);
      pop(hd, 380, 72, p(0, 'جمع و تفریق', .7));
      nSpecs.forEach(function (ns, i) { pop(cards[i], 380, ns.y, p(ns.bi, ns.k, .6)); });
      pop(end, 380, 434, p(2, 'تا فیلم بعدی', .8));
    };
  };

  TB.solve(A, {});
  return A;
});
