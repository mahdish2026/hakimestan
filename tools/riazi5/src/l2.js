
  /* ───────────── تمرین ۲: کارت‌های رنگی عین کتاب ───────────── */
  var EX2 = [
    { k: 'a', l: [[30, 25], [30, 12]], s: [[6, 5, 5], [5, 2, 6]], eq: false },
    { k: 'b', l: [[18, 90], [30, 150]], s: [[1, 5, 18], [1, 5, 30]], eq: true },
    { k: 'p', l: [[30, 36], [10, 12]], s: [[5, 6, 6], [5, 6, 2]], eq: true },
    { k: 't', l: [[2, 42], [7, 28]], s: [[1, 21, 2], [1, 4, 7]], eq: false }
  ];
  var EX2POS = { a: [570, 110], b: [190, 110], p: [570, 300], t: [190, 300] };   /* مثل کتاب: الف بالا راست، ب بالا چپ، پ پایین راست، ت پایین چپ */
  function ex2Card(sv, g, q, w, h) {
    var c = card(sv, g, 0, 0, w, h, CARD[q.k], { r: 18 });
    badge(c, w / 2 - 34, -h / 2, LET[q.k], { r: 21, size: 17 });
    q.l.forEach(function (p, i) { T(c, w / 2 - 40, -h / 2 + 50 + i * 44, digitsOf(p[0] + ' به ' + p[1]), { anchor: 'start', size: 25, fill: C.ink }); });
    return c;
  }
  A.ex2cards = function (sv) {
    var g = G(sv), cs = EX2.map(function (q) { return ex2Card(sv, g, q, 330, 140); });
    return function (u, sp) {
      var P = clock(u, sp);
      EX2.forEach(function (q, i) { var p = EX2POS[q.k], a = seg(u, .2 + i * .35, .6); tr(cs[i], p[0], p[1] + (1 - eo(a)) * 40 + Math.sin(u * 1.5 + i) * 3, .9 + .1 * back(a), (1 - eo(a)) * (i % 2 ? 6 : -6)); op(cs[i], a); });
    };
  };
  /* یک ردیف ساده‌سازی: n/d ← ÷k ← n2/d2 */
  function simpRow(g, cy, n, d, k, n2, d2, o) {
    o = o || {}; var s = o.size || 54, col = o.col || C.blue, r = row(g, o.cx || 380, cy, [[n, d], '=', [n2, d2]], { size: s, gap: o.gap || 90 });
    var x1 = r[0].x + s * .45, x2 = r[2].x - s * .45, mul = o.mul;
    var lab = (mul ? '×' : '÷') + FA(k);
    var a1 = arc(g, x1, x2, cy - s * .62 - s * .55, true, lab, col, { h: 34 }), a2 = arc(g, x1, x2, cy + s * .66 + s * .55, false, lab, col, { h: 34 });
    r[2].set('', ''); var rec = { r: r, a1: a1, a2: a2, done: false };
    rec.set = function (p0, pA, pB, pR) {   /* p0 کسر اوّل، pA کمان بالا، pB کمان پایین، pR جواب */
      pop(r[0].g, r[0].x, cy, p0); op(r[1].g, pA > 0 ? 1 : 0); pop(r[2].g, r[2].x, cy, pA > 0 ? 1 : 0, 1);
      a1.set(pA); a2.set(pB); r[2].set(pA >= 1 ? n2 : '', pB >= 1 ? d2 : ''); op(r[2].bar, 1);
      var q = cl(pR); if (q > 0) { tr(r[2].g, r[2].x, cy, 1 + .18 * Math.sin(q * Math.PI)); }
    };
    return rec;
  }
  A.simpTip = function (sv) {
    var g = G(sv), r1 = simpRow(g, 205, 12, 18, 2, 6, 9, { cx: 260, size: 50, gap: 80, col: C.teal });
    var r2 = row(g, 610, 205, ['=', [2, 3]], { size: 50, gap: 30 });
    var a3 = arc(g, r1.r[2].x + 22, r2[1].x - 22, 120, true, '÷۳', C.pur, { h: 34 }), a4 = arc(g, r1.r[2].x + 22, r2[1].x - 22, 292, false, '÷۳', C.pur, { h: 34 });
    var tag = pill(sv, g, 'دیگر عدد مشترکی جز ۱ ندارند ✓', { size: 23, stroke: C.green, fill: C.greenD });
    var bs = burst(g, 10);
    return function (u, sp) {
      var P = clock(u, sp);
      r1.set(seg(u, .1, .5), P(.12, .9), P(.2, .9), P(.32, .6));
      a3.set(P(.45, .9)); a4.set(P(.52, .9)); op(r2[0].g, P(.45, .3)); pop(r2[1].g, r2[1].x, 205, P(.62, .6));
      pop(tag.g, 380, 400, P(.75, .6)); bs.set(r2[1].x, 205, cl((u - .25 - .66 * (sp - .25)) / 1.1));
    };
  };
  function simpAnim(k, i) {
    return function (sv) {
      var q = EX2[k], L = q.l[i], R = q.s[i], g = G(sv);
      var c = card(sv, g, 0, 0, 230, 62, CARD[q.k], { r: 31 }); T(c, 0, 1, digitsOf(L[0] + ' به ' + L[1]), { size: 27 }); badge(c, 100, -30, LET[q.k], { r: 19, size: 15 });
      var arrow = S(g, 'path', { d: 'M0 0 L0 30 M-10 20 L0 32 L10 20', stroke: '#90a4ae', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
      var sr = simpRow(g, 285, L[0], L[1], R[2], R[0], R[1], { col: CARD[q.k][1] === '#7cb9de' ? C.blue : q.k === 'b' ? C.pur : q.k === 'p' ? C.green : C.or, size: 56 });
      var bs = burst(g, 10);
      return function (u, sp) {
        var P = clock(u, sp);
        pop(c, 380, 60, seg(u, .05, .5)); tr(arrow, 380, 98); op(arrow, P(.18, .4));
        sr.set(P(.2, .5), P(.5, 1), P(.62, 1), P(.82, .7));
        bs.set(sr.r[2].x, 285, cl((u - .25 - .8 * (sp - .25)) / 1.1));
      };
    };
  }
  A.sA1 = simpAnim(0, 0); A.sA2 = simpAnim(0, 1); A.sB1 = simpAnim(1, 0); A.sB2 = simpAnim(1, 1);
  function twoSimp(k) {
    return function (sv) {
      var q = EX2[k], g = G(sv), col = k === 2 ? C.green : C.or;
      var c = card(sv, g, 0, 0, 120, 44, CARD[q.k], { r: 22 }); T(c, 0, 1, 'قسمت ' + LET[q.k], { size: 22 });
      var rows = q.l.map(function (L, i) { return simpRow(g, 122 + i * 222, L[0], L[1], q.s[i][2], q.s[i][0], q.s[i][1], { size: 44, gap: 80, col: col, cx: 400 }); });
      var lab = q.l.map(function (L, i) { var p = card(sv, g, 0, 0, 150, 48, CARD[q.k], { r: 24 }); T(p, 0, 1, digitsOf(L[0] + ' به ' + L[1]), { size: 22 }); return p; });
      return function (u, sp) {
        var P = clock(u, sp);
        pop(c, 668, 232, seg(u, .05, .5));
        rows.forEach(function (r, i) { var b = i * .5; pop(lab[i], 668, 122 + i * 222, P(b + .02, .5)); r.set(P(b + .05, .5), P(b + .15, .8), P(b + .22, .8), P(b + .38, .6)); });
      };
    };
  }
  A.sC = twoSimp(2); A.sD = twoSimp(3);
  /* مقایسهٔ دو کسرِ ساده‌شده */
  function cmpAnim(k) {
    return function (sv) {
      var q = EX2[k], g = G(sv), eq = q.eq, col = eq ? C.green : C.red;
      var top = row(g, 380, 130, [[q.l[0][0], q.l[0][1]], eq ? '=' : '≠', [q.l[1][0], q.l[1][1]]], { size: 52, gap: 70 });
      var bot = row(g, 380, 330, [[q.s[0][0], q.s[0][1], col], eq ? '=' : '≠', [q.s[1][0], q.s[1][1], col]], { size: 60, gap: 70 });
      var dn = [0, 2].map(function (j) { return S(g, 'path', { d: 'M0 -40 L0 28 M-11 16 L0 30 L11 16', stroke: '#90a4ae', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', transform: 'translate(' + top[j].x + ' 232)' }); });
      var box = rrect(g, 120, 260, 520, 140, 28, eq ? 'rgba(46,157,87,.08)' : 'rgba(229,57,53,.07)', col, 4);
      g.insertBefore(box, g.firstChild);
      var mk = mark(g, eq, 30), kid = F.kid(sv, 690, 360, { s: .5, shirt: eq ? '#43a047' : '#ef5350' });
      var bs = burst(g, 12, eq ? '#66bb6a' : '#ffca28');
      return function (u, sp) {
        var P = clock(u, sp);
        pop(top[0].g, top[0].x, 130, seg(u, .05, .5)); pop(top[2].g, top[2].x, 130, seg(u, .2, .5));
        dn.forEach(function (d, j) { op(d, seg(u, .4 + j * .15, .4)); });
        pop(bot[0].g, bot[0].x, 330, seg(u, .6, .5)); pop(bot[2].g, bot[2].x, 330, seg(u, .75, .5)); op(box, seg(u, .6, .5));
        var m = P(.35, .6); pop(bot[1].g, bot[1].x, 330, m, 1.3); pop(top[1].g, top[1].x, 130, P(.6, .6), 1.2);
        pop(mk, 590, 220, P(.45, .6)); if (!eq) tr(bot[1].g, bot[1].x + Math.sin(u * 30) * 5 * (1 - P(.55, .6)) * m, 330, 1.3 * back(m));
        kid.set(u, { sad: !eq, jump: eq ? .6 : 0, arm: eq ? -150 : 20, arm2: eq ? 150 : -20 }); op(kid.g, P(.4, .5));
        if (eq) bs.set(380, 330, cl((u - .25 - .4 * (sp - .25)) / 1.2)); else bs.set(0, 0, 0);
      };
    };
  }
  A.cA = cmpAnim(0); A.cB = cmpAnim(1); A.cC = cmpAnim(2); A.cD = cmpAnim(3);
  A.ex2sum = function (sv) {
    var g = G(sv), cs = EX2.map(function (q) {
      var c = card(sv, g, 0, 0, 330, 150, CARD[q.k], { r: 18 }); badge(c, 131, -75, LET[q.k], { r: 21, size: 17 });
      row(c, -10, 8, [[q.l[0][0], q.l[0][1]], q.eq ? '=' : '≠', [q.l[1][0], q.l[1][1]]], { size: 34, gap: 26, symFill: q.eq ? C.green : C.red });
      var m = mark(c, q.eq, 20); tr(m, 135, 8); c._m = m; return c;
    });
    var bs = burst(g, 12);
    return function (u, sp) {
      var P = clock(u, sp);
      EX2.forEach(function (q, i) { var p = EX2POS[q.k], a = P(.05 + [2, 0, 1, 3][i] * .18, .6); pop(cs[i], p[0], p[1] + 25, a, .98); pop(cs[i]._m, 135, 8, P(.15 + [2, 0, 1, 3][i] * .18, .5)); });
      bs.set(380, 210, cl((u - .25 - .85 * (sp - .25)) / 1.2));
    };
  };

  /* ───────────── تمرین ۳ ───────────── */
  var EX3 = [
    { t: '۱۲ میکروسکوپ برای ۵۴ دانش‌آموز، ۸ میکروسکوپ برای ۳۶ دانش‌آموز', eq: true },
    { t: '۶ مربّی برای ۴۰ شناگر، ۹ مربّی برای ۶۰ شناگر', eq: true },
    { t: '۲۵۰ کیلومتر در مدّت ۴ ساعت، ۷۵۰ کیلومتر در مدّت ۱۲ ساعت', eq: true },
    { t: '۴ توپ برای ۶ نفر، ۸ توپ برای ۱۶ نفر', eq: false }
  ];
  function micro(g, K2, x, y, h) { var im = S(g, 'image', { href: (K2 || OLOOM.kit).A('microscope.png'), x: x - h * .3, y: y - h / 2, width: h * .61, height: h }); return im; }
  A.ex3list = function (sv, K2) {
    var g = G(sv), im = micro(g, K2, 0, 0, 260), rows = EX3.map(function (q, i) {
      var r = G(g); rrect(r, -520, -26, 520, 52, 26, '#fff', '#e0115f', 2.5).setAttribute('filter', shadow(sv));
      T(r, -14, 1, LET['abpt'[i]] + ')', { anchor: 'start', size: 20, fill: C.pink }); T(r, -52, 1, q.t, { anchor: 'start', size: 15, fill: C.ink }); return r;
    });
    return function (u, sp) {
      tr(im, 0, Math.sin(u * 1.4) * 6); op(im, seg(u, .1, .6)); im.setAttribute('transform', 'translate(110 ' + (235 + Math.sin(u * 1.4) * 6).toFixed(1) + ') rotate(' + (Math.sin(u) * 2).toFixed(1) + ')');
      rows.forEach(function (r, i) { var a = seg(u, .3 + i * .35, .6); tr(r, 744 + (1 - eo(a)) * 120, 100 + i * 92); op(r, a); });
    };
  };
  /* کسر نسبت با برچسب واحد در کنار صورت و مخرج */
  function unitFrac(g, x, y, n, d, un, ud, col, s) {
    var u = G(g), f = frac(u, n, d, { size: s || 52, fill: col });
    T(u, -(s || 52) * 1.15 - 8, -(s || 52) * .62, un, { anchor: 'start', size: 20, fill: '#546e7a' });
    T(u, -(s || 52) * 1.15 - 8, (s || 52) * .66, ud, { anchor: 'start', size: 20, fill: '#546e7a' });
    tr(u, x, y); u._f = f; return u;
  }
  A.e3a = function (sv, K2) {
    var g = G(sv), ims = [], ppl = [];
    for (var i = 0; i < 6; i++) ims.push(micro(g, K2, 0, 0, 74));
    var f1 = unitFrac(g, 300, 330, 12, 54, 'میکروسکوپ', 'دانش‌آموز', C.blue), f2 = unitFrac(g, 640, 330, 8, 36, 'میکروسکوپ', 'دانش‌آموز', C.pur);
    var l1 = pill(sv, g, '۱۲ برای ۵۴', { size: 22, stroke: C.blue, fill: C.blueD }), l2 = pill(sv, g, '۸ برای ۳۶', { size: 22, stroke: C.pur, fill: C.pur });
    return function (u, sp) {
      var P = clock(u, sp);
      ims.forEach(function (m, i) { var a = seg(u, .1 + i * .12, .5); m.setAttribute('transform', 'translate(' + (120 + i * 104) + ' ' + (85 + (1 - back(a)) * -30 + Math.sin(u * 2 + i) * 4).toFixed(1) + ')'); op(m, a); });
      pop(l1.g, 230, 200, P(.1, .5)); pop(f1, 300, 330, P(.2, .6)); pop(l2.g, 570, 200, P(.55, .5)); pop(f2, 640, 330, P(.65, .6));
    };
  };
  function simpPair(rows, eq, o) {
    o = o || {};
    return function (sv) {
      var g = G(sv), col = eq ? C.green : C.red;
      var rs = rows.map(function (r, i) { return simpRow(g, 135 + i * 200, r[0], r[1], r[2], r[3], r[4], { size: 42, gap: 76, col: r[5] || C.blue, cx: 300, mul: r[6] }); });
      var labs = [pill(sv, g, rows[0][7] || '', { size: 18, stroke: rows[0][5] || C.blue, fill: rows[0][5] || C.blue })];
      var res = row(g, 640, 235, [[rows[0][3], rows[0][4], col], eq ? '=' : '≠', [rows[1][3], rows[1][4], col]], { size: 38, gap: 16 });
      var vbar = S(g, 'path', { d: 'M520 80 Q560 235 520 390', fill: 'none', stroke: '#b0bec5', 'stroke-width': 4, 'stroke-dasharray': '8 7' });
      var mk = mark(g, eq, 28), bs = burst(g, 12);
      return function (u, sp) {
        var P = clock(u, sp), st = o.split || [0, .38];
        rs.forEach(function (r, i) { var b = st[i]; r.set(P(b, .4), P(b + .1, .8), P(b + .17, .8), P(b + .3, .6)); if (!i) pop(labs[0].g, 640, 30, P(b, .5)); });
        op(vbar, P(.72, .5)); res.forEach(function (e, j) { pop(e.g, e.x, 235, P(.74 + j * .05, .5), j === 1 ? 1.2 : 1); });
        pop(mk, 640, 345, P(.85, .6)); bs.set(640, 235, eq ? cl((u - .25 - .87 * (sp - .25)) / 1.1) : 0);
      };
    };
  }
  A.e3aS = simpPair([[12, 54, 6, 2, 9, C.blue, 0, 'میکروسکوپ به دانش‌آموز'], [8, 36, 4, 2, 9, C.pur, 0, 'میکروسکوپ به دانش‌آموز']], true);
  A.e3b = (function () {
    var base = simpPair([[6, 40, 2, 3, 20, C.teal, 0, 'مربّی به شناگر'], [9, 60, 3, 3, 20, C.blue, 0, 'مربّی به شناگر']], true, { split: [.3, .55] });
    return function (sv, K2) {
      var w = G(sv), waves = [];
      for (var i = 0; i < 3; i++) waves.push(S(w, 'path', { fill: 'none', stroke: '#4fc3f7', 'stroke-width': 4, opacity: .55 }));
      var sw = G(w); S(sw, 'circle', { r: 11, fill: '#ffcc80' }); S(sw, 'path', { d: 'M-8 -6 Q0 -16 8 -6', fill: '#e53935' }); S(sw, 'path', { d: 'M10 4 L34 8 M-10 4 L-30 10', stroke: '#ffcc80', 'stroke-width': 6, 'stroke-linecap': 'round' });
      var upd = base(sv);
      return function (u, sp) {
        waves.forEach(function (p, i) { var d = 'M0 ' + (470 + i * 14); for (var x = 0; x <= 760; x += 40) d += ' Q' + (x + 20) + ' ' + (462 + i * 14 + Math.sin(u * 3 + x * .03 + i) * 6) + ' ' + (x + 40) + ' ' + (470 + i * 14); p.setAttribute('d', d); });
        tr(sw, (u * 70) % 860 - 50, 462 + Math.sin(u * 5) * 3); op(w, .9);
        upd(u, sp);
      };
    };
  })();
  A.e3c = function (sv) {
    var g = G(sv), road = G(g); rrect(road, 40, 100, 680, 54, 27, '#546e7a'); var dash = S(road, 'line', { x1: 60, x2: 700, y1: 127, y2: 127, stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '22 18' });
    var car = G(g); rrect(car, -38, -22, 76, 26, 10, '#e53935'); rrect(car, -22, -38, 42, 20, 8, '#ef9a9a'); S(car, 'circle', { cx: -22, cy: 6, r: 9, fill: '#263238' }); S(car, 'circle', { cx: 22, cy: 6, r: 9, fill: '#263238' });
    var clk = G(g); S(clk, 'circle', { r: 34, fill: '#fff', stroke: C.pur, 'stroke-width': 5 }); var hand = S(clk, 'line', { x1: 0, y1: 0, x2: 0, y2: -24, stroke: C.pur, 'stroke-width': 5, 'stroke-linecap': 'round' }); S(clk, 'line', { x1: 0, y1: 0, x2: 14, y2: 0, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' });
    var f1 = unitFrac(g, 330, 320, 250, 4, 'کیلومتر', 'ساعت', C.or), f2 = unitFrac(g, 650, 320, 750, 12, 'کیلومتر', 'ساعت', C.teal);
    return function (u, sp) {
      var P = clock(u, sp), x = 680 - ((u * 110) % 640);
      tr(car, x, 118, 1); car.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 118) scale(-1 1)'); dash.setAttribute('stroke-dashoffset', (u * 60).toFixed(0));
      tr(clk, 80, 230); hand.setAttribute('transform', 'rotate(' + (u * 120).toFixed(0) + ')');
      pop(f1, 330, 320, P(.15, .6)); pop(f2, 650, 320, P(.6, .6));
    };
  };
  A.e3cS = function (sv) {
    var g = G(sv), sr = simpRow(g, 230, 250, 4, 3, 750, 12, { mul: true, col: C.or, size: 58, gap: 110 });
    var mk = mark(g, true, 30), bs = burst(g, 12);
    var tag = pill(sv, g, 'صورت و مخرج × ۳', { size: 24, stroke: C.or, fill: C.orD });
    return function (u, sp) {
      var P = clock(u, sp); sr.set(seg(u, .05, .5), P(.25, .9), P(.38, .9), P(.55, .6));
      pop(tag.g, 380, 420, P(.3, .5)); pop(mk, 660, 90, P(.75, .6));
      pop(sr.r[1].g, sr.r[1].x, 230, P(.75, .6), 1.25);
      bs.set(sr.r[2].x, 230, cl((u - .25 - .78 * (sp - .25)) / 1.1));
    };
  };
  A.e3d = (function () {
    var base = simpPair([[4, 6, 2, 2, 3, C.or, 0, 'توپ به نفر'], [8, 16, 8, 1, 2, C.pink, 0, 'توپ به نفر']], false, { split: [.2, .45] });
    return function (sv) {
      var bl = G(sv), balls = [];
      for (var i = 0; i < 12; i++) { var b = G(bl); S(b, 'circle', { r: 14, fill: i < 4 ? '#ff7043' : '#ec407a', stroke: '#fff', 'stroke-width': 3 }); S(b, 'path', { d: 'M-14 0 Q0 -8 14 0 M0 -14 Q-7 0 0 14', stroke: '#fff', 'stroke-width': 2, fill: 'none' }); balls.push(b); }
      var upd = base(sv);
      return function (u, sp) {
        balls.forEach(function (b, i) { var x = 60 + i * 58, h = Math.abs(Math.sin(u * 4 + i * .6)) * 26; tr(b, x, 470 - h, 1, u * 200 + i * 30); op(b, seg(u, i * .06, .4)); });
        upd(u, sp);
      };
    };
  })();
  A.ex3sum = function (sv) {
    var g = G(sv), rows = [[[12, 54], [8, 36]], [[6, 40], [9, 60]], [[250, 4], [750, 12]], [[4, 6], [8, 16]]].map(function (p, i) {
      var r = G(g), eq = EX3[i].eq; rrect(r, -300, -46, 600, 92, 24, eq ? '#e8f5e9' : '#ffebee', eq ? C.green : C.red, 3);
      badge(r, 262, 0, LET['abpt'[i]], { r: 20, size: 16 }); row(r, -10, 0, [p[0], eq ? '=' : '≠', p[1]], { size: 30, gap: 24, symFill: eq ? C.green : C.red });
      var m = mark(r, eq, 20); tr(m, -255, 0); r._m = m; return r;
    });
    return function (u, sp) {
      var P = clock(u, sp);
      rows.forEach(function (r, i) { var a = P(i * .17, .5); tr(r, 380 + (1 - eo(a)) * (i % 2 ? -200 : 200), 70 + i * 102, .78); op(r, a); pop(r._m, -255, 0, P(i * .17 + .1, .5)); });
    };
  };

  /* ───────────── تمرین ۴: پنج سوم ───────────── */
  function e4Anim(stage, b) {
    return function (sv) {
      var g = G(sv), r = row(g, 380, 230, [[5, 3], '=', ['', '']], { size: 74, gap: 120 });
      var x1 = r[0].x + 34, x2 = r[2].x - 34, k = b ? 8 : 15;
      var aT = arc(g, x1, x2, 128, true, '×' + FA(k), C.green, { h: 40 }), aB = arc(g, x1, x2, 336, false, '×' + FA(k), C.green, { h: 40 });
      var calc = pill(sv, g, '', { size: 26, stroke: C.blue, fill: C.blueD, ltr: true });
      var bs = burst(g, 12), kid = F.kid(sv, 90, 330, { s: .6, girl: !b, shirt: b ? '#29b6f6' : '#ab47bc', scarf: '#ef6c00' });
      return function (u, sp) {
        var P = clock(u, sp), q = Math.abs(Math.sin(u * 4)) * 8;
        pop(r[0].g, r[0].x, 230, seg(u, .05, .5)); op(r[1].g, seg(u, .2, .4)); pop(r[2].g, r[2].x, 230, seg(u, .3, .5));
        kid.set(u, { talk: true, arm: -80 + Math.sin(u * 3) * 25 }); op(kid.g, .95);
        if (!b) {
          if (stage === 0) { r[2].set(P(.45, .01) > 0 ? 75 : '', '?'); tr(r[2].d, 0, -q); aT.set(0); aB.set(0); op(calc.g, 0); }
          else if (stage === 1) { r[2].set(75, '?'); aT.set(P(.35, 1)); aB.set(0); calc.setText('۷۵ ÷ ۵ = ۱۵'); pop(calc.g, 380, 425, P(.3, .6)); tr(r[2].d, 0, -q); }
          else { var f = P(.45, .4); r[2].set(75, f > 0 ? 45 : '?'); aT.set(1); aB.set(P(.1, 1)); calc.setText('۳ × ۱۵ = ۴۵'); pop(calc.g, 380, 425, P(.3, .6)); tr(r[2].d, 0, 0); if (f > 0) tr(r[2].d, 0, 0, 1 + .25 * Math.sin(cl(f * 2) * Math.PI)); bs.set(r[2].x, 230, cl((u - .25 - .5 * (sp - .25)) / 1.1)); }
        } else {
          if (stage === 0) { r[2].set('?', P(.45, .01) > 0 ? 24 : ''); tr(r[2].n, 0, -q); aT.set(0); aB.set(0); op(calc.g, 0); }
          else {
            var f1 = P(.42, .4), f2 = P(.62, .4);
            r[2].set(f2 > 0 ? 40 : '?', 24); aB.set(P(.05, 1)); aT.set(P(.32, 1));
            calc.setText(f2 > 0 ? '۵ × ۸ = ۴۰' : '۲۴ ÷ ۳ = ۸'); pop(calc.g, 380, 425, P(.05, .6));
            tr(r[2].n, 0, f2 > 0 ? 0 : -q, f2 > 0 ? 1 + .25 * Math.sin(cl(f2 * 2) * Math.PI) : 1); bs.set(r[2].x, 230, cl((u - .25 - .65 * (sp - .25)) / 1.1));
          }
        }
      };
    };
  }
  A.e4a0 = e4Anim(0, false); A.e4a1 = e4Anim(1, false); A.e4a2 = e4Anim(2, false); A.e4b0 = e4Anim(0, true); A.e4b1 = e4Anim(1, true);

  /* ───────────── تمرین ۵: کادرهای جای خالی (عین کتاب، از چپ به راست) ───────────── */
  var EX5 = [
    { c: 'y', it: [[6, 7], '=', [42, ''], '=', ['', 35], '=', [12, ''], '=', ['', '']], ans: [[6, 7], '=', [42, 49], '=', [30, 35], '=', [12, 14], '=', [18, 21]] },
    { c: 'k', it: [[180, ''], '=', [6, 7]], ans: [[180, 210], '=', [6, 7]], from: 2, to: 0, op: '×۳۰' },
    { c: 'a', it: [['', 5], '=', [6, 15]], ans: [[2, 5], '=', [6, 15]], from: 2, to: 0, op: '÷۳' },
    { c: 'p', it: [[6, 8], '=', [3, '']], ans: [[6, 8], '=', [3, 4]], from: 0, to: 2, op: '÷۲' },
    { c: 'k', it: [[5, 9], '=', ['', 36]], ans: [[5, 9], '=', [20, 36]], from: 0, to: 2, op: '×۴' }
  ];
  A.e5all = function (sv) {
    var g = G(sv), boxes = [];
    var b0 = card(sv, g, 0, 0, 560, 130, CARD.y, { r: 20 }); row(b0, 0, 0, EX5[0].it, { size: 38, gap: 14 }); boxes.push([b0, 380, 120]);
    [1, 2, 3, 4].forEach(function (k, i) { var b = card(sv, g, 0, 0, 160, 130, CARD[EX5[k].c], { r: 20 }); row(b, 0, 0, EX5[k].it, { size: 34, gap: 10 }); boxes.push([b, 638 - i * 172, 300]); });
    var pen = G(g); S(pen, 'rect', { x: -6, y: -50, width: 12, height: 50, rx: 4, fill: '#ffb300' }); S(pen, 'path', { d: 'M-6 0 L0 14 L6 0 Z', fill: '#5d4037' });
    return function (u, sp) {
      boxes.forEach(function (b, i) { var a = seg(u, .1 + i * .3, .6); pop(b[0], b[1], b[2] + Math.sin(u * 1.6 + i) * 3, a); });
      var t = (u * .6) % 5 | 0, bx = boxes[t]; tr(pen, bx[1] + 20 * Math.sin(u * 5), bx[2] - 20 + 6 * Math.cos(u * 7), 1, 25); op(pen, seg(u, 1.6, .5));
    };
  };
  function e5first(step) {
    return function (sv) {
      var g = G(sv), q = EX5[0], bx = card(sv, g, 380, 230, 720, 200, CARD.y, { r: 26 });
      var cur = q.it.map(function (x, i) { return Array.isArray(x) ? (i / 2 < step + 1 ? q.ans[i] : x) : x; });
      var r = row(g, 380, 230, cur, { size: 50, gap: 18 });
      var tgt = step * 2 + 2, T0 = q.ans[tgt], f = [1, 7, 5, 2, 3][step + 1];
      var k = [7, 5, 2, 3][step], lab = '×' + FA(k);
      var aT = arc(g, r[0].x + 18, r[tgt].x - 18, 160, true, lab, C.green, { h: 30 + step * 6 }), aB = arc(g, r[0].x + 18, r[tgt].x - 18, 300, false, lab, C.green, { h: 30 + step * 6 });
      var given = q.it[tgt], calc = pill(sv, g, '', { size: 24, stroke: C.blue, fill: C.blueD, ltr: true }), bs = burst(g, 10);
      var line = step === 0 ? ['۶ × ۷ = ۴۲', '۷ × ۷ = ۴۹'] : step === 1 ? ['۷ × ۵ = ۳۵', '۶ × ۵ = ۳۰'] : step === 2 ? ['۶ × ۲ = ۱۲', '۷ × ۲ = ۱۴'] : ['۶ × ۳ = ۱۸', '۷ × ۳ = ۲۱'];
      var free = step === 3 ? pill(sv, g, 'جواب آزاد: هر نسبت مساوی ۶ هفتم ✓', { size: 22, stroke: C.pur, fill: C.pur }) : null;
      return function (u, sp) {
        var P = clock(u, sp), firstTop = given[0] !== '' || step === 3;
        pop(bx, 380, 230, seg(u, .02, .4), 1);
        r.forEach(function (e, i) { if (Array.isArray(cur[i]) || 1) op(e.g, seg(u, .05 + i * .03, .3)); });
        var pa = P(.15, .9), pb = P(.5, .9);
        if (firstTop) { aT.set(pa); aB.set(pb); } else { aB.set(pa); aT.set(pb); }
        var n = q.ans[tgt][0], d = q.ans[tgt][1];
        var sN = given[0] !== '' ? given[0] : (firstTop ? (pa >= 1 ? n : '') : (pb >= 1 ? n : '')), sD = given[1] !== '' ? given[1] : (firstTop ? (pb >= 1 ? d : '') : (pa >= 1 ? d : ''));
        if (step === 3) { sN = pa >= 1 ? n : ''; sD = pb >= 1 ? d : ''; }
        r[tgt].set(sN, sD);
        calc.setText(pb > .5 ? line[1] : line[0]); pop(calc.g, 380, 420, P(.15, .5));
        bs.set(r[tgt].x, 230, cl((u - .25 - .62 * (sp - .25)) / 1.1));
        if (free) pop(free.g, 380, 72, P(.05, .6));
      };
    };
  }
  A.e5a1 = e5first(0); A.e5a2 = e5first(1); A.e5a3 = e5first(2); A.e5a4 = e5first(3);
  function e5box(k) {
    return function (sv) {
      var q = EX5[k], g = G(sv), bx = card(sv, g, 380, 230, 440, 260, CARD[q.c], { r: 28 });
      var r = row(g, 380, 230, q.it, { size: 66, gap: 70 }), t = q.from === 0 ? 2 : 0, s = q.from;
      var div = q.op[0] === '÷', mul = +String(q.op).slice(1).replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); });
      var aT = arc(g, r[s].x + (s < t ? 26 : -26), r[t].x + (s < t ? -26 : 26), 128, true, q.op, div ? C.blue : C.green, { h: 40 }), aB = arc(g, r[s].x + (s < t ? 26 : -26), r[t].x + (s < t ? -26 : 26), 336, false, q.op, div ? C.blue : C.green, { h: 40 });
      var miss = q.it[t][0] === '' ? 0 : 1;   /* کدام جای خالی است */
      var known = miss ? 0 : 1, kn = [q.it[s][0], q.it[s][1]], vals = [q.ans[t][0], q.ans[t][1]];
      var c1 = FA(kn[known]) + ' ' + (div ? '÷' : '×') + ' ' + FA(mul) + ' = ' + FA(vals[known]), c2 = FA(kn[miss]) + ' ' + (div ? '÷' : '×') + ' ' + FA(mul) + ' = ' + FA(vals[miss]);
      var calc = pill(sv, g, '', { size: 26, stroke: C.blue, fill: C.blueD, ltr: true }), bs = burst(g, 12);
      return function (u, sp) {
        var P = clock(u, sp), p1 = P(.2, .9), p2 = P(.5, .9);
        pop(bx, 380, 230, seg(u, .02, .4), 1);
        r.forEach(function (e) { op(e.g, seg(u, .1, .4)); });
        (known === 0 ? aT : aB).set(p1); (known === 0 ? aB : aT).set(p2);
        var f = [q.it[t][0], q.it[t][1]]; if (p2 >= 1) f[miss] = vals[miss]; else f[miss] = '';
        r[t].set(f[0], f[1]);
        calc.setText(p2 > .3 ? c2 : c1); pop(calc.g, 380, 428, P(.2, .5));
        var e = P(.75, .5); if (e > 0) tr((miss ? r[t].d : r[t].n), 0, 0, 1 + .25 * Math.sin(cl(e * 2) * Math.PI));
        bs.set(r[t].x, 230, cl((u - .25 - .76 * (sp - .25)) / 1.1));
      };
    };
  }
  A.e5b = e5box(1); A.e5c = e5box(2); A.e5d = e5box(3); A.e5e = e5box(4);
