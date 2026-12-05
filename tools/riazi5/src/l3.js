
  /* ───────────── تمرین ۶: سه دایرهٔ رنگی عین کتاب ───────────── */
  var EX6 = [
    { c: ['#fde3c8', '#f6b27a'], r: [12, 16], top: '×۲', bot: '×۲', ok: true },
    { c: ['#d4ebf8', '#7cb9de'], r: [3, 4], top: '÷۲', bot: '÷۲', ok: true },
    { c: ['#e6def0', '#a993cf'], r: [12, 4], top: '×۲', bot: '÷۲', ok: false }
  ];
  function e6disc(sv, g, q, R, s, o) {
    o = o || {}; var d = G(g); S(d, 'circle', { r: R, fill: q.c[0], stroke: q.c[1], 'stroke-width': 4 }).setAttribute('filter', shadow(sv));
    var r = row(d, 0, 0, [[6, 8], '=', q.r], { size: s, gap: s * .5 });
    var x1 = r[0].x + s * .3, x2 = r[2].x - s * .3;
    var aT = arc(d, x1, x2, -s * 1.2, true, q.top, q.top[0] === '÷' ? C.blue : C.green, { h: s * .5, ls: s * .38, sw: s * .08 }), aB = arc(d, x1, x2, s * 1.25, false, q.bot, q.bot[0] === '÷' ? C.blue : C.green, { h: s * .5, ls: s * .38, sw: s * .08 });
    d._r = r; d._aT = aT; d._aB = aB; return d;
  }
  A.e6all = function (sv) {
    var g = G(sv), ds = EX6.map(function (q) { return e6disc(sv, g, q, 112, 34); });
    return function (u, sp) {
      ds.forEach(function (d, i) { var a = seg(u, .2 + i * .4, .6); pop(d, 620 - i * 240, 230 + Math.sin(u * 1.5 + i) * 5, a); d._aT.set(seg(u, .5 + i * .4, .8)); d._aB.set(seg(u, .7 + i * .4, .8)); });
    };
  };
  function e6one(k) {
    return function (sv) {
      var q = EX6[k], g = G(sv), d = e6disc(sv, g, q, 205, 66), mk = mark(g, q.ok, 36), bs = burst(g, 14, q.ok ? '#66bb6a' : '#ffca28');
      var calc = [pill(sv, g, '', { size: 22, stroke: C.blue, fill: C.blueD, ltr: true }), pill(sv, g, '', { size: 22, stroke: C.blue, fill: C.blueD, ltr: true })];
      var lines = k === 0 ? ['۶ × ۲ = ۱۲', '۸ × ۲ = ۱۶'] : k === 1 ? ['۶ ÷ ۲ = ۳', '۸ ÷ ۲ = ۴'] : ['۶ × ۲ = ۱۲', '۸ ÷ ۲ = ۴'];
      calc[0].setText(lines[0]); calc[1].setText(lines[1]);
      var kid = F.kid(sv, 690, 360, { s: .5, girl: k === 1, shirt: q.ok ? '#43a047' : '#ef5350', scarf: '#6a1b9a' });
      return function (u, sp) {
        var P = clock(u, sp), m = P(.75, .5);
        pop(d, 360 + (q.ok ? 0 : Math.sin(u * 28) * 6 * cl(m * 3) * (1 - P(.85, .4))), 245, seg(u, .02, .5));
        d._aT.set(P(.12, .8)); d._aB.set(P(.38, .8));
        pop(calc[0].g, 100, 110, P(.15, .5)); pop(calc[1].g, 100, 380, P(.4, .5));
        pop(mk, 560, 90, m, 1.2); kid.set(u, { sad: !q.ok, jump: q.ok ? .6 : 0, arm: q.ok ? -150 : 30 }); op(kid.g, m);
        if (!q.ok) { d._r[1].g.firstChild.textContent = m > 0 ? '≠' : '='; d._r[1].g.firstChild.setAttribute('fill', m > 0 ? C.red : C.ink); }
        bs.set(560, 90, q.ok ? cl((u - .25 - .78 * (sp - .25)) / 1.1) : 0);
      };
    };
  }
  A.e6a = e6one(0); A.e6b = e6one(1); A.e6c = e6one(2);
  A.e6c2 = function (sv) {
    var g = G(sv);
    var lt = pill(sv, g, 'دوازده چهارم = ۳ واحد کامل', { size: 22, stroke: C.pur, fill: C.pur }), rt = pill(sv, g, 'شش هشتم: کمتر از یک واحد', { size: 22, stroke: C.or, fill: C.orD });
    var big = [0, 1, 2].map(function (i) { return fbar(g, 70 + i * 0, 0, 300, 44, 4, 4, '#b39ddb'); });
    var small = fbar(g, 420, 0, 300, 44, 6, 8, '#ffb74d');
    var f1 = frac(g, 12, 4, { size: 40, fill: C.pur }), f2 = frac(g, 6, 8, { size: 40, fill: C.orD });
    var ne = sym(g, '≠', { size: 70, fill: C.red });
    var rule = pill(sv, g, 'صورت و مخرج: هر دو ×، یا هر دو ÷، با یک عدد', { size: 22, stroke: C.green, fill: C.greenD });
    return function (u, sp) {
      var P = clock(u, sp);
      pop(rule.g, 380, 50, P(0, .6));
      pop(lt.g, 220, 112, P(.45, .5));
      big.forEach(function (b, i) { var a = P(.5 + i * .07, .4); tr(b.g, 0, 150 + i * 56); op(b.g, a); b.set(a); });
      pop(f1.g, 220, 345, P(.55, .5));
      pop(rt.g, 570, 112, P(.65, .5)); tr(small.g, 0, 206); op(small.g, P(.7, .4)); small.set(P(.72, .8)); pop(f2.g, 570, 345, P(.75, .5));
      pop(ne.g, 395, 345, P(.85, .5), 1 + .08 * Math.sin(u * 6));
    };
  };

  /* ───────────── تمرین ۷: دو مثلّث (مختصات از شکل کتاب) ───────────── */
  var TB = [[57, 281], [301, 39], [330, 206]], TS = [[122, 442], [240, 329], [263, 407]];
  var SB = [{ v: 12, a: 0, b: 1 }, { v: 6, a: 1, b: 2 }, { v: 10, a: 2, b: 0 }], SS = [{ v: 6, a: 0, b: 1 }, { v: 3, a: 1, b: 2 }, { v: 5, a: 2, b: 0 }];
  function triangle(g, P, sides, col, fill) {
    var t = G(g), poly = S(t, 'polygon', { points: P.map(function (p) { return p.join(','); }).join(' '), fill: fill, stroke: 'none' });
    var cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    var ls = sides.map(function (sd) {
      var A1 = P[sd.a], B1 = P[sd.b], ln = S(t, 'line', { x1: A1[0], y1: A1[1], x2: B1[0], y2: B1[1], stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' });
      var L = Math.hypot(B1[0] - A1[0], B1[1] - A1[1]); ln.setAttribute('stroke-dasharray', L.toFixed(1));
      var mx = (A1[0] + B1[0]) / 2, my = (A1[1] + B1[1]) / 2, nx = mx - cx, ny = my - cy, nl = Math.hypot(nx, ny);
      var lb = G(t); S(lb, 'circle', { r: 19, fill: '#fff', stroke: col, 'stroke-width': 2.5 }); T(lb, 0, 1, FA(sd.v), { size: 21, fill: C.ink });
      return { ln: ln, L: L, lb: lb, x: mx + nx / nl * 24, y: my + ny / nl * 24, v: sd.v, mx: mx, my: my };
    });
    return { g: t, poly: poly, ls: ls, set: function (draw, labA, hi) {
      op(poly, draw * .9);
      ls.forEach(function (s, i) { var p = cl(draw * 3 - i); s.ln.setAttribute('stroke-dashoffset', (s.L * (1 - p)).toFixed(1)); s.ln.setAttribute('stroke-width', hi === i ? 9 : 4); pop(s.lb, s.x, s.y, cl(labA * 3 - i), hi === i ? 1.25 : 1); });
    } };
  }
  function triScene(o) {
    return function (sv) {
      var g = G(sv), bgp = rrect(g, 20, 20, 360, 445, 22, '#dcebd5', 'none');
      var tb = triangle(g, TB, SB, C.or, 'rgba(255,183,77,.12)'), ts = triangle(g, TS, SS, C.green, 'rgba(129,199,132,.18)');
      var extra = o.make ? o.make(sv, g, tb, ts) : null;
      return function (u, sp) {
        var P = clock(u, sp); op(bgp, .9);
        o.run(u, sp, P, tb, ts, extra);
      };
    };
  }
  A.tri0 = triScene({ run: function (u, sp, P, tb, ts) { tb.set(P(.1, 1.4), P(.45, 1)); ts.set(0, 0); op(ts.g, .25); } });
  A.tri0b = triScene({ run: function (u, sp, P, tb, ts) { tb.set(1, 1); op(tb.g, .35); ts.set(P(.05, 1.2), P(.3, 1)); op(ts.g, 1); } });
  function sumRow(sv, g, y, vals, tot, col) {
    var items = [], x = 0, s = [];
    vals.forEach(function (v, i) { if (i) s.push('+'); s.push(String(v)); }); s.push('='); s.push(String(tot));
    var w = s.map(function (z) { return z.length > 1 && !/[+=]/.test(z) ? 40 : 30; }), tw = w.reduce(function (a, b) { return a + b; }, 0) + 10 * (w.length - 1), cx = 570 - tw / 2;
    s.forEach(function (z, i) { var e = T(g, 0, 0, digitsOf(z), { size: 36, fill: /[+=]/.test(z) ? C.ink : i === s.length - 1 ? col : C.num, ltr: true }); items.push({ e: e, x: cx + w[i] / 2, y: y }); cx += w[i] + 10; });
    var box = rrect(g, 395, y - 36, 350, 72, 20, '#fff', col, 3); g.insertBefore(box, items[0].e);
    return { items: items, box: box };
  }
  A.triBP = triScene({
    make: function (sv, g) { var t = pill(sv, g, 'محیط = مجموع ضلع‌ها', { size: 22, stroke: C.or, fill: C.orD }); return { t: t, sum: sumRow(sv, g, 230, [12, 6, 10], 28, C.or), bs: burst(g, 10) }; },
    run: function (u, sp, P, tb, ts, X) {
      var hi = -1; [0, 1, 2].forEach(function (i) { if (P(.25 + i * .14, .01) > 0) hi = i; }); if (P(.7, .01) > 0) hi = -1;
      tb.set(1, 1, hi); ts.set(1, 1); op(ts.g, .25); pop(X.t.g, 570, 110, P(.05, .5)); op(X.sum.box, P(.2, .4));
      X.sum.items.forEach(function (it, j) {
        var si = j / 2 | 0, isNum = j % 2 === 0 && j < 6, a = P(.25 + (isNum ? si : (j + 1) / 2 - .5) * .14, .45);
        if (j >= 5) a = P(.7 + (j - 5) * .06, .4);
        if (isNum) { var s = tb.ls[si]; it.e.setAttribute('transform', 'translate(' + lerp(s.x, it.x, eo(a)).toFixed(1) + ' ' + lerp(s.y, it.y, eo(a)).toFixed(1) + ') scale(' + lerp(.6, 1, a).toFixed(2) + ')'); op(it.e, a > 0 ? 1 : 0); }
        else { tr(it.e, it.x, it.y, back(a)); op(it.e, a); }
      });
      X.bs.set(X.sum.items[6].x, 230, cl((u - .25 - .76 * (sp - .25)) / 1.1));
    }
  });
  A.triSP = triScene({
    make: function (sv, g) { var t = pill(sv, g, 'محیط مثلّث کوچک', { size: 22, stroke: C.green, fill: C.greenD }); return { t: t, sum: sumRow(sv, g, 230, [6, 3, 5], 14, C.green), bs: burst(g, 10) }; },
    run: function (u, sp, P, tb, ts, X) {
      var hi = -1; [0, 1, 2].forEach(function (i) { if (P(.2 + i * .14, .01) > 0) hi = i; }); if (P(.65, .01) > 0) hi = -1;
      tb.set(1, 1); op(tb.g, .3); ts.set(1, 1, hi); pop(X.t.g, 570, 110, P(.0, .5)); op(X.sum.box, P(.15, .4));
      X.sum.items.forEach(function (it, j) {
        var si = j / 2 | 0, isNum = j % 2 === 0 && j < 6, a = P(.2 + (isNum ? si : (j + 1) / 2 - .5) * .14, .45);
        if (j >= 5) a = P(.65 + (j - 5) * .06, .4);
        if (isNum) { var s = ts.ls[si]; it.e.setAttribute('transform', 'translate(' + lerp(s.x, it.x, eo(a)).toFixed(1) + ' ' + lerp(s.y, it.y, eo(a)).toFixed(1) + ') scale(' + lerp(.6, 1, a).toFixed(2) + ')'); op(it.e, a > 0 ? 1 : 0); }
        else { tr(it.e, it.x, it.y, back(a)); op(it.e, a); }
      });
      X.bs.set(X.sum.items[6].x, 230, cl((u - .25 - .72 * (sp - .25)) / 1.1));
    }
  });
  A.triBR = triScene({
    make: function (sv, g) { var t = pill(sv, g, 'کوچک‌ترین ضلع ÷ محیط', { size: 21, stroke: C.or, fill: C.orD }); var sr = simpRow(g, 270, 6, 28, 2, 3, 14, { cx: 570, size: 42, gap: 60, col: C.or }); return { t: t, sr: sr, bs: burst(g, 10) }; },
    run: function (u, sp, P, tb, ts, X) {
      tb.set(1, 1, P(.05, .01) > 0 && P(.5, .01) === 0 ? 1 : -1); ts.set(1, 1); op(ts.g, .25); pop(X.t.g, 570, 90, P(.0, .5));
      X.sr.set(P(.3, .5), P(.6, .8), P(.68, .8), P(.85, .6)); X.bs.set(X.sr.r[2].x, 270, cl((u - .25 - .85 * (sp - .25)) / 1.1));
    }
  });
  A.triSR = triScene({
    make: function (sv, g) { var t = pill(sv, g, 'کوچک‌ترین ضلع ÷ محیط', { size: 21, stroke: C.green, fill: C.greenD }); var f = frac(g, 3, 14, { size: 60, fill: C.greenD }); return { t: t, f: f, bs: burst(g, 10) }; },
    run: function (u, sp, P, tb, ts, X) {
      tb.set(1, 1); op(tb.g, .3); ts.set(1, 1, P(.05, .01) > 0 && P(.55, .01) === 0 ? 1 : -1); pop(X.t.g, 570, 90, P(0, .5));
      pop(X.f.g, 570, 270, P(.45, .6)); X.bs.set(570, 270, cl((u - .25 - .5 * (sp - .25)) / 1.1));
    }
  });
  A.triEq = function (sv) {
    var g = G(sv), bgp = rrect(g, 20, 20, 360, 445, 22, '#dcebd5', 'none');
    var tb = triangle(g, TB, SB, C.or, 'rgba(255,183,77,.12)'), ts = triangle(g, TS, SS, C.green, 'rgba(129,199,132,.18)');
    var ghost = S(g, 'polygon', { fill: 'rgba(129,199,132,.25)', stroke: C.green, 'stroke-width': 4, 'stroke-dasharray': '10 6' });
    var r = row(g, 570, 150, [[6, 28, C.orD], '=', [3, 14, C.greenD]], { size: 46, gap: 26 });
    var tags = [pill(sv, g, '۳ × ۲ = ۶', { size: 21, stroke: C.green, fill: C.greenD, ltr: true }), pill(sv, g, '۵ × ۲ = ۱۰', { size: 21, stroke: C.green, fill: C.greenD, ltr: true }), pill(sv, g, '۶ × ۲ = ۱۲', { size: 21, stroke: C.green, fill: C.greenD, ltr: true })];
    var mk = mark(g, true, 28), bs = burst(g, 14);
    return function (u, sp) {
      var P = clock(u, sp); op(bgp, .9); tb.set(1, 1); ts.set(1, 1);
      r.forEach(function (e, j) { pop(e.g, e.x, 150, P(.05 + j * .07, .5), j === 1 ? 1.2 : 1); }); pop(mk, 690, 72, P(.3, .5));
      var m = P(.5, 1.2); ghost.setAttribute('points', TS.map(function (p, i) { return lerp(p[0], TB[i][0], m).toFixed(1) + ',' + lerp(p[1], TB[i][1], m).toFixed(1); }).join(' ')); op(ghost, P(.45, .3) * (1 - .5 * P(.9, .6)));
      tags.forEach(function (t, i) { pop(t.g, 570, 280 + i * 54, P(.55 + i * .1, .5)); });
      bs.set(570, 150, cl((u - .25 - .32 * (sp - .25)) / 1.1));
    };
  };

  /* ───────────── تمرین ۸: کاغذ شطرنجی ۱۲ در ۸ (عین کتاب) ───────────── */
  var GX = 176, GY = 24, CS = 34;
  function paper(g) {
    var p = G(g); rrect(p, GX - 6, GY - 6, 12 * CS + 12, 8 * CS + 12, 10, '#fff', '#cfd8dc', 2);
    for (var i = 0; i <= 12; i++) S(p, 'line', { x1: GX + i * CS, x2: GX + i * CS, y1: GY, y2: GY + 8 * CS, stroke: '#c9cfd6', 'stroke-width': 1.6 });
    for (var j = 0; j <= 8; j++) S(p, 'line', { x1: GX, x2: GX + 12 * CS, y1: GY + j * CS, y2: GY + j * CS, stroke: '#c9cfd6', 'stroke-width': 1.6 });
    return p;
  }
  function rectOn(g, c, r, w, h, col, sw) { return rrect(g, GX + c * CS, GY + r * CS, w * CS, h * CS, 2, 'none', col, sw || 6); }
  function cells(g, c, r, w, h, col) { var a = []; for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) a.push(S(g, 'rect', { x: GX + (c + i) * CS + 2, y: GY + (r + j) * CS + 2, width: CS - 4, height: CS - 4, rx: 4, fill: col })); return a; }
  var NEW = [7, 5];   /* جای مستطیل جدید روی کاغذ */
  function rectScene(o) {
    return function (sv) {
      var g = G(sv), pp = paper(g), cg = G(g), og = rectOn(g, 0, 0, 5, 3, '#2e9d57', 6);
      var ex = o.make ? o.make(sv, g, cg) : {};
      return function (u, sp) { var P = clock(u, sp); op(og, 1); o.run(u, sp, P, ex, og); };
    };
  }
  function edgeNums(g, n, horiz, col) { var a = []; for (var i = 0; i < n; i++) { var b = G(g); S(b, 'circle', { r: 13, fill: col }); T(b, 0, 1, FA(i + 1), { size: 15, fill: '#fff' }); a.push(b); } return a; }
  A.rect0 = rectScene({
    make: function (sv, g) { return { l: pill(sv, g, 'طول جدید = ۳ پنجمِ طول', { size: 22, stroke: C.blue, fill: C.blueD }), w: pill(sv, g, 'عرض جدید = ۱ سومِ عرض', { size: 22, stroke: C.pur, fill: C.pur }), f1: frac(g, 3, 5, { size: 36, fill: C.blueD }), f2: frac(g, 1, 3, { size: 36, fill: C.pur }) }; },
    run: function (u, sp, P, X, og) {
      og.setAttribute('stroke-width', (6 + 2 * Math.sin(u * 4)).toFixed(1));
      pop(X.l.g, 540, 350, P(.2, .5)); pop(X.f1.g, 540, 415, P(.25, .5), .9);
      pop(X.w.g, 210, 350, P(.6, .5)); pop(X.f2.g, 210, 415, P(.65, .5), .9);
    }
  });
  A.rectCount = rectScene({
    make: function (sv, g) { return { a: edgeNums(g, 5, true, C.blue), b: edgeNums(g, 3, false, C.pur), p1: pill(sv, g, 'طول: ۵ خانه', { size: 24, stroke: C.blue, fill: C.blueD }), p2: pill(sv, g, 'عرض: ۳ خانه', { size: 24, stroke: C.pur, fill: C.pur }) }; },
    run: function (u, sp, P, X) {
      X.a.forEach(function (b, i) { pop(b, GX + (i + .5) * CS, GY + 3 * CS + 22, P(.2 + i * .07, .35)); });
      X.b.forEach(function (b, i) { pop(b, GX + 5 * CS + 22, GY + (i + .5) * CS, P(.65 + i * .07, .35)); });
      pop(X.p1.g, 540, 370, P(.45, .5)); pop(X.p2.g, 230, 370, P(.85, .5));
    }
  });
  A.rectLen = rectScene({
    make: function (sv, g, cg) { return { c: cells(cg, 0, 0, 5, 1, '#90caf9'), n: edgeNums(g, 5, true, C.blue), t: pill(sv, g, '۳ از ۵ قسمت = ۳ خانه', { size: 24, stroke: C.blue, fill: C.blueD }), f: frac(g, 3, 5, { size: 44, fill: C.blueD }) }; },
    run: function (u, sp, P, X) {
      X.c.forEach(function (c, i) { var a = P(.1 + i * .06, .3); op(c, a * (i < 3 ? 1 : .35 + .1 * Math.sin(u * 5))); c.setAttribute('fill', i < 3 && P(.5, .01) > 0 ? '#1e88e5' : '#90caf9'); });
      X.n.forEach(function (b, i) { pop(b, GX + (i + .5) * CS, GY - 0 + 3 * CS + 22, P(.1 + i * .06, .35), i < 3 && P(.5, .01) > 0 ? 1.15 : 1); });
      pop(X.f.g, 640, 160, P(.3, .5)); pop(X.t.g, 380, 370, P(.6, .5));
    }
  });
  A.rectWid = rectScene({
    make: function (sv, g, cg) { return { c: cells(cg, 0, 0, 1, 3, '#ce93d8'), n: edgeNums(g, 3, false, C.pur), t: pill(sv, g, '۱ از ۳ قسمت = ۱ خانه', { size: 24, stroke: C.pur, fill: C.pur }), f: frac(g, 1, 3, { size: 44, fill: C.pur }) }; },
    run: function (u, sp, P, X) {
      X.c.forEach(function (c, i) { var a = P(.1 + i * .08, .3); op(c, a * (i < 1 ? 1 : .4)); c.setAttribute('fill', i < 1 && P(.45, .01) > 0 ? '#8e24aa' : '#ce93d8'); });
      X.n.forEach(function (b, i) { pop(b, GX - 22, GY + (i + .5) * CS, P(.1 + i * .08, .35)); });
      pop(X.f.g, 640, 160, P(.3, .5)); pop(X.t.g, 380, 370, P(.55, .5));
    }
  });
  function newRect(g) { var r = rectOn(g, NEW[0], NEW[1], 3, 1, C.or, 6); r.setAttribute('stroke-dasharray', (8 * CS).toFixed(0)); return r; }
  A.rectDraw = rectScene({
    make: function (sv, g) {
      var pen = G(g); S(pen, 'rect', { x: -7, y: -58, width: 14, height: 52, rx: 4, fill: '#ff7043' }); S(pen, 'path', { d: 'M-7 -6 L0 8 L7 -6 Z', fill: '#4e342e' });
      return { r: newRect(g), pen: pen, t: pill(sv, g, 'مستطیل جدید: طول ۳، عرض ۱', { size: 24, stroke: C.or, fill: C.orD }), bs: burst(g, 12) };
    },
    run: function (u, sp, P, X) {
      var p = P(.1, 1.8), L = 8 * CS, d = p * L; X.r.setAttribute('stroke-dashoffset', (L - d).toFixed(1)); op(X.r, p > 0 ? 1 : 0);
      var x0 = GX + NEW[0] * CS, y0 = GY + NEW[1] * CS, x, y; if (d < 3 * CS) { x = x0 + d; y = y0; } else if (d < 4 * CS) { x = x0 + 3 * CS; y = y0 + d - 3 * CS; } else if (d < 7 * CS) { x = x0 + 3 * CS - (d - 4 * CS); y = y0 + CS; } else { x = x0; y = y0 + CS - (d - 7 * CS); }
      tr(X.pen, x, y, 1, 20); op(X.pen, p > 0 && p < 1 ? 1 : 0); pop(X.t.g, 380, 370, P(.6, .5)); X.bs.set(x0 + 1.5 * CS, y0 + CS / 2, cl((u - .25 - .7 * (sp - .25)) / 1.1));
    }
  });
  A.rectArea = rectScene({
    make: function (sv, g, cg) { var r = newRect(g); return { r: r, c1: cells(cg, 0, 0, 5, 3, '#a5d6a7'), c2: cells(cg, NEW[0], NEW[1], 3, 1, '#ffcc80'), n1: pill(sv, g, '۵ × ۳ = ۱۵', { size: 22, stroke: C.green, fill: C.greenD, ltr: true }), n2: pill(sv, g, '۳ × ۱ = ۳', { size: 22, stroke: C.or, fill: C.orD, ltr: true }) }; },
    run: function (u, sp, P, X) {
      X.r.setAttribute('stroke-dashoffset', 0);
      X.c1.forEach(function (c, i) { op(c, P(.15 + i * .02, .2)); });
      X.c2.forEach(function (c, i) { op(c, P(.65 + i * .04, .2)); });
      pop(X.n1.g, 260, 370, P(.45, .5)); pop(X.n2.g, 520, 370, P(.85, .5));
    }
  });
  function wordFrac(sv, g, top, bot, a, b, col, bg2) {
    var w = G(g); rrect(w, -340, -58, 680, 116, 22, bg2, col, 3).setAttribute('filter', shadow(sv));
    T(w, 130, -24, top, { size: 21, fill: C.ink }); S(w, 'line', { x1: 10, x2: 250, y1: 0, y2: 0, stroke: C.ink, 'stroke-width': 3 }); T(w, 130, 26, bot, { size: 21, fill: C.ink });
    var e1 = T(w, -22, 2, '=', { size: 34, ltr: true }), f1 = frac(w, a[0], a[1], { size: 34, fill: col }), e2 = T(w, -150, 2, '=', { size: 34, ltr: true }), f2 = frac(w, b[0], b[1], { size: 34, fill: col });
    tr(f1.g, -86, 0); tr(f2.g, -214, 0); return { g: w, f1: f1, f2: f2, e1: e1, e2: e2 };
  }
  A.rectAreaR = function (sv) {
    var g = G(sv), w = wordFrac(sv, g, 'مساحت مستطیل جدید', 'مساحت مستطیل رسم‌شده', [3, 15], [1, 5], C.pur, '#e6e1f2');
    var a = arc(g, 380 - 86 + 18, 380 - 214 - 18, 175, true, '÷۳', C.blue, { h: 26 }), b = arc(g, 380 - 86 + 18, 380 - 214 - 18, 325, false, '÷۳', C.blue, { h: 26 });
    var m1 = G(g), c1 = cells(m1, 0, 0, 5, 3, '#a5d6a7'), m2 = G(g), c2 = cells(m2, 0, 0, 3, 1, '#ffcc80'), bs = burst(g, 12);
    return function (u, sp) {
      var P = clock(u, sp); pop(w.g, 380, 250, seg(u, .05, .5));
      op(w.f1.g, P(.25, .4)); op(w.e1, P(.25, .4)); a.set(P(.55, .7)); b.set(P(.6, .7)); op(w.f2.g, P(.75, .4)); op(w.e2, P(.75, .4));
      tr(m1, 500 - GX, 60 - GY, .55); op(m1, seg(u, .1, .5)); tr(m2, 180 - GX, 80 - GY, .55); op(m2, seg(u, .2, .5));
      bs.set(380 - 214, 250, cl((u - .25 - .8 * (sp - .25)) / 1.1));
    };
  };
  A.rectPer = rectScene({
    make: function (sv, g) {
      var r = newRect(g), dot1 = S(g, 'circle', { r: 10, fill: C.green, stroke: '#fff', 'stroke-width': 3 }), dot2 = S(g, 'circle', { r: 10, fill: C.or, stroke: '#fff', 'stroke-width': 3 });
      return { r: r, d1: dot1, d2: dot2, c1: pill(sv, g, '', { size: 22, stroke: C.green, fill: C.greenD, ltr: true }), c2: pill(sv, g, '', { size: 22, stroke: C.or, fill: C.orD, ltr: true }) };
    },
    run: function (u, sp, P, X) {
      X.r.setAttribute('stroke-dashoffset', 0);
      function walk(dot, c, r, w, h, p) { var L = 2 * (w + h), d = p * L, x, y; if (d < w) { x = c + d; y = r; } else if (d < w + h) { x = c + w; y = r + d - w; } else if (d < 2 * w + h) { x = c + w - (d - w - h); y = r + h; } else { x = c; y = r + h - (d - 2 * w - h); } dot.setAttribute('cx', (GX + x * CS).toFixed(1)); dot.setAttribute('cy', (GY + y * CS).toFixed(1)); op(dot, p > 0 ? 1 : 0); return Math.min(L, Math.floor(d + .001)); }
      var p1 = P(.05, 2.2), p2 = P(.6, 1.2), n1 = walk(X.d1, 0, 0, 5, 3, p1), n2 = walk(X.d2, NEW[0], NEW[1], 3, 1, p2);
      X.c1.setText(p1 >= 1 ? '(۵ + ۳) × ۲ = ۱۶' : FA(n1)); X.c2.setText(p2 >= 1 ? '(۳ + ۱) × ۲ = ۸' : FA(n2));
      pop(X.c1.g, 240, 370, P(.05, .4)); pop(X.c2.g, 540, 370, P(.6, .4));
    }
  });
  A.rectPerR = function (sv) {
    var g = G(sv), w = wordFrac(sv, g, 'محیط مستطیل جدید', 'محیط مستطیل رسم‌شده', [8, 16], [1, 2], C.red, '#fbe0d8');
    var a = arc(g, 380 - 86 + 18, 380 - 214 - 18, 175, true, '÷۸', C.blue, { h: 26 }), b = arc(g, 380 - 86 + 18, 380 - 214 - 18, 325, false, '÷۸', C.blue, { h: 26 });
    var bs = burst(g, 14), kids = [F.kid(sv, 90, 380, { s: .5, shirt: '#29b6f6' }), F.kid(sv, 670, 380, { s: .5, girl: true, shirt: '#ec407a', scarf: '#283593' })];
    return function (u, sp) {
      var P = clock(u, sp); pop(w.g, 380, 250, seg(u, .05, .5));
      op(w.f1.g, P(.25, .4)); op(w.e1, P(.25, .4)); a.set(P(.55, .7)); b.set(P(.6, .7)); op(w.f2.g, P(.75, .4)); op(w.e2, P(.75, .4));
      kids.forEach(function (k, i) { k.set(u, { jump: P(.8, .3), arm: -150, arm2: 150, talk: true }); op(k.g, seg(u, .3, .5)); });
      bs.set(380 - 214, 250, cl((u - .25 - .8 * (sp - .25)) / 1.1));
    };
  };

  /* ───────────── پایان ───────────── */
  function confetti(sv, n) { var COL = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043', '#26c6da'], a = []; for (var i = 0; i < n; i++) a.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] })); return function (u) { a.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / n) % 1, x = (i * 67) % 760 + Math.sin(u * 2 + i) * 22, y = -20 + p * 520; c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', y.toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + ')'); }); }; }
  A.celebrate = function (sv) {
    var g = G(sv), sun = F.sun(sv, 380, 120, 46), cf = confetti(sv, 60);
    var kids = [F.kid(sv, 150, 300, { s: .95, girl: true, shirt: '#ef5350', scarf: '#1a237e' }), F.kid(sv, 610, 300, { s: .95, shirt: '#42a5f5', ph: .5 })];
    var t = T(g, 0, 0, 'آفرین!', { size: 76, fill: '#e65100', stroke: '#fff', sw: 10 });
    var fr = [[1, 2], [2, 4], [3, 6], [6, 12]].map(function (q, i) { var c = G(g); rrect(c, -38, -50, 76, 100, 16, '#fff', ['#ef6c00', '#2e7d32', '#1565c0', '#ad1457'][i], 3); frac(c, q[0], q[1], { size: 30, fill: ['#ef6c00', '#2e7d32', '#1565c0', '#ad1457'][i] }); return c; });
    return function (u, sp) {
      sun.set(u); cf(u); kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
      pop(t, 380, 250 + Math.sin(u * 3) * 6, seg(u, .2, .7));
      fr.forEach(function (c, i) { pop(c, 230 + i * 100, 360 + Math.sin(u * 4 + i) * 8, seg(u, .6 + i * .2, .5), .85); });
    };
  };
  A.summary = function (sv) {
    var g = G(sv);
    var c1 = card(sv, g, 0, 0, 340, 300, ['#e8f5e9', '#81c784'], { r: 24 }), c2 = card(sv, g, 0, 0, 340, 300, ['#e3f2fd', '#64b5f6'], { r: 24 });
    T(c1, 0, -112, 'ضرب در یک عدد', { size: 26, fill: C.greenD }); T(c2, 0, -112, 'تقسیم بر یک عدد', { size: 26, fill: C.blueD });
    var r1 = row(c1, 0, 20, [[5, 3], '=', [40, 24]], { size: 48, gap: 50 }), r2 = row(c2, 0, 20, [[18, 90], '=', [1, 5]], { size: 48, gap: 50 });
    var a1 = arc(c1, r1[0].x + 22, r1[2].x - 26, -42, true, '×۸', C.green, { h: 26 }), a2 = arc(c1, r1[0].x + 22, r1[2].x - 26, 84, false, '×۸', C.green, { h: 26 });
    var b1 = arc(c2, r2[0].x + 28, r2[2].x - 20, -42, true, '÷۱۸', C.blue, { h: 26 }), b2 = arc(c2, r2[0].x + 28, r2[2].x - 20, 84, false, '÷۱۸', C.blue, { h: 26 });
    var bt = pill(sv, g, 'صورت و مخرج، هر دو، با یک عدد', { size: 24, stroke: C.pink, fill: C.pink });
    return function (u, sp) {
      var P = clock(u, sp);
      pop(c1, 570, 200, seg(u, .1, .6)); pop(c2, 190, 200, seg(u, .4, .6));
      a1.set(P(.2, .8)); a2.set(P(.3, .8)); b1.set(P(.5, .8)); b2.set(P(.6, .8)); pop(bt.g, 380, 405, P(.7, .6));
    };
  };
  A.celebrate2 = function (sv) {
    var g = G(sv), cf = confetti(sv, 30);
    function icon(kind, col) {
      var c = G(g); S(c, 'circle', { r: 78, fill: col[0], stroke: col[1], 'stroke-width': 5 }).setAttribute('filter', shadow(sv));
      if (kind === 0) { rrect(c, -46, -22, 92, 46, 22, '#5c6bc0'); S(c, 'rect', { x: -32, y: -4, width: 20, height: 7, rx: 2, fill: '#fff' }); S(c, 'rect', { x: -25.5, y: -11, width: 7, height: 21, rx: 2, fill: '#fff' }); S(c, 'circle', { cx: 22, cy: -5, r: 6, fill: '#ffca28' }); S(c, 'circle', { cx: 34, cy: 6, r: 6, fill: '#ef5350' }); }
      else if (kind === 1) { rrect(c, -34, -44, 68, 88, 8, '#fff', '#90a4ae', 3); for (var i = 0; i < 3; i++) { S(c, 'path', { d: 'M-22 ' + (-24 + i * 24) + ' l6 6 l10 -12', stroke: C.green, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }); S(c, 'line', { x1: 0, x2: 24, y1: -24 + i * 24, y2: -24 + i * 24, stroke: '#90a4ae', 'stroke-width': 4 }); } }
      else { rrect(c, -46, -34, 92, 60, 8, '#fff8e1', '#d4a017', 3); S(c, 'circle', { cx: 0, cy: 28, r: 18, fill: '#ffca28', stroke: '#e0a526', 'stroke-width': 3 }); F.star(c, 0, 28, 10, '#fff'); S(c, 'line', { x1: -30, x2: 30, y1: -16, y2: -16, stroke: '#bcaaa4', 'stroke-width': 4 }); S(c, 'line', { x1: -24, x2: 24, y1: -2, y2: -2, stroke: '#bcaaa4', 'stroke-width': 4 }); }
      return c;
    }
    var ic = [icon(0, ['#e8eaf6', '#7986cb']), icon(1, ['#e8f5e9', '#81c784']), icon(2, ['#fff8e1', '#ffca28'])];
    var lb = ['بازی‌ها', 'آزمون', 'گواهی‌نامه'].map(function (s) { return pill(sv, g, s, { size: 24, stroke: C.blue, fill: C.blueD }); });
    var ar = [0, 1].map(function () { return S(g, 'path', { d: 'M0 0 L40 0 M28 -10 L42 0 L28 10', stroke: '#90a4ae', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }); });
    return function (u, sp) {
      var P = clock(u, sp); cf(u);
      ic.forEach(function (c, i) { var x = 600 - i * 220, a = P(.05 + i * .2, .5); pop(c, x, 210 + Math.sin(u * 3 + i) * 6, a); pop(lb[i].g, x, 330, a); });
      ar.forEach(function (a, i) { a.setAttribute('transform', 'translate(' + (510 - i * 220) + ' 210) scale(-1 1)'); op(a, P(.15 + i * .2, .4)); });
    };
  };
