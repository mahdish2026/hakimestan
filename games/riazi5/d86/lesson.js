/* ریاضی پنجم — فصل ۳، درس «نسبت‌های مساوی»: تمرین صفحه‌های ۸۶ و ۸۷
   متن گفتار و زمان‌بندی در data.js (tools/riazi5/build.py)؛ این‌جا پویانمایی‌های فیلم و بازی‌ها. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc, F = K.fx;
  var NS = 'http://www.w3.org/2000/svg', FONT = 'Vazirmatn, Tahoma, sans-serif';
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var seg = F.seg, back = F.back;
  var C = { ink: '#1f2a44', num: '#17357a', or: '#f47b3b', orD: '#a8481a', blue: '#1e88e5', blueD: '#0d47a1', green: '#2e9d57', greenD: '#1b6e3a',
    red: '#e53935', redD: '#b71c1c', pur: '#7e57c2', gold: '#f5b301', pink: '#e0115f', teal: '#00897b' };
  var CARD = { a: ['#d4ebf8', '#7cb9de'], b: ['#e6def0', '#a993cf'], p: ['#d9ead3', '#8cc27a'], t: ['#fadbd0', '#eba58c'], y: ['#eef3b4', '#c7cf5a'], k: ['#fbe0ea', '#e79bb8'] };
  var LET = { a: 'الف', b: 'ب', p: 'پ', t: 'ت' };

  /* ───────────── ابزار SVG ───────────── */
  function T(g, x, y, s, o) {
    o = o || {};
    var t = S(g, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central', direction: o.ltr ? 'ltr' : 'rtl', 'font-size': o.size || 24, 'font-weight': o.weight || 900, fill: o.fill || C.ink, 'font-family': FONT });
    if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 5); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    t.textContent = s; return t;
  }
  function tr(el, x, y, s, r) {
    var c = el._cy ? ' translate(0 ' + el._cy + ')' : '', c2 = el._cy ? ' translate(0 ' + (-el._cy) + ')' : '';
    el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + c + (r ? ' rotate(' + (+r).toFixed(2) + ')' : '') + (s != null && s !== 1 ? ' scale(' + Math.max(.001, +s).toFixed(3) + ')' : '') + c2);
  }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(3)); el.style.visibility = a > .002 ? '' : 'hidden'; }
  function G(p, a) { return S(p, 'g', a || {}); }
  function pop(el, x, y, a, s) { tr(el, x, y, back(cl(a)) * (s || 1)); op(el, cl(a * 3)); }
  function rise(el, x, y, a, s) { tr(el, x, y + (1 - eo(a)) * 24, s || 1); op(el, a); }
  function eo(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
  function shadow(sv) { return sv._sh || (sv._sh = F.filt(sv, 'shadow', 4)); }
  function rrect(g, x, y, w, h, r, fill, stroke, sw) { return S(g, 'rect', { x: x, y: y, width: w, height: h, rx: r, fill: fill || '#fff', stroke: stroke || 'none', 'stroke-width': sw || 3 }); }
  function card(sv, g, cx, cy, w, h, col, o) {
    o = o || {}; var c = G(g);
    rrect(c, -w / 2, -h / 2, w, h, o.r || 22, col[0], col[1], 3).setAttribute('filter', shadow(sv));
    tr(c, cx, cy); return c;
  }
  function badge(g, x, y, s, o) { o = o || {}; var b = G(g); S(b, 'circle', { r: o.r || 22, fill: o.fill || '#ffcf7a' }); T(b, 0, 1, s, { size: o.size || 20, fill: o.color || C.pink }); tr(b, x, y); return b; }
  /* کسر: {g, set(n,d)}؛ n یا d برابر '' ← خانهٔ خالی، '?' ← علامت سؤال */
  function frac(g, n, d, o) {
    o = o || {}; var s = o.size || 46, f = G(g), col = o.fill || C.num;
    var bar = S(f, 'line', { y1: 0, y2: 0, stroke: o.bar || col, 'stroke-width': Math.max(3, s * .085), 'stroke-linecap': 'round' });
    function part(y) {
      var p = G(f); p._cy = +y.toFixed(1); p._box = S(p, 'rect', { x: -s * .42, y: y - s * .5, width: s * .84, height: s, rx: 8, fill: '#fff', stroke: '#90a4c4', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' });
      p._t = T(p, 0, y + s * .04, '', { size: s, fill: col, ltr: true }); return p;
    }
    var pn = part(-s * .62), pd = part(s * .66);
    function one(p, v) {
      var blank = v === '' || v == null, q = v === '?';
      p._t.textContent = blank ? '' : q ? '؟' : FA(v); p._t.setAttribute('fill', q ? C.red : col);
      p._box.style.display = blank || q ? '' : 'none';
      var len = blank || q ? 1.2 : String(v).length; p._box.setAttribute('width', (s * .62 * Math.max(1.2, len)).toFixed(1)); p._box.setAttribute('x', (-s * .31 * Math.max(1.2, len)).toFixed(1));
      return len;
    }
    function set(nn, dd) {
      var w = Math.max(one(pn, nn), one(pd, dd)) * s * .56 + s * .42; f._w = w;
      bar.setAttribute('x1', (-w / 2).toFixed(1)); bar.setAttribute('x2', (w / 2).toFixed(1));
    }
    set(n, d);
    return { g: f, set: set, n: pn, d: pd, bar: bar, w: function () { return f._w; } };
  }
  function sym(g, s, o) { o = o || {}; var e = G(g); T(e, 0, 2, s, { size: o.size || 46, fill: o.fill || C.ink, ltr: true }); return { g: e }; }
  /* ردیف چپ‌به‌راستِ کسرها و نمادها: items=[[n,d] | '=' | '≠' | '×' …] */
  function row(g, cx, cy, items, o) {
    o = o || {}; var s = o.size || 46, gap = o.gap || s * .3, out = [], w = [];
    items.forEach(function (it) {
      if (Array.isArray(it)) { var fr = frac(g, it[0], it[1], { size: s, fill: it[2] || o.fill }); out.push(fr); w.push(Math.max(fr.w(), s * 1.1)); }
      else { var sy = sym(g, it, { size: s * (it === '=' || it === '≠' ? .95 : .8), fill: o.symFill }); out.push(sy); w.push(s * .7); }
    });
    var tot = w.reduce(function (a, b) { return a + b; }, 0) + gap * (w.length - 1), x = cx - tot / 2;
    out.forEach(function (e, i) { e.x = x + w[i] / 2; e.y = cy; tr(e.g, e.x, e.y); x += w[i] + gap; });
    return out;
  }
  /* کمان پیکان‌دار از x1 به x2 (بالا یا پایین) با برچسب ×۲ یا ÷۲ */
  function arc(g, x1, x2, y, up, label, col, o) {
    o = o || {}; col = col || C.green;
    var a = G(g), h = (o.h || Math.min(70, 28 + Math.abs(x2 - x1) * .22)) * (up ? -1 : 1), cx = (x1 + x2) / 2;
    var d = 'M' + x1 + ' ' + y + ' Q' + cx + ' ' + (y + h * 2) + ' ' + x2 + ' ' + y;
    var pth = S(a, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': o.sw || 4.5, 'stroke-linecap': 'round' });
    var L = 0, px = x1, py = y; for (var i = 1; i <= 24; i++) { var t = i / 24, qx = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * cx + t * t * x2, qy = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + h * 2) + t * t * y; L += Math.hypot(qx - px, qy - py); px = qx; py = qy; }
    pth.setAttribute('stroke-dasharray', L.toFixed(1));
    var ang = Math.atan2(y - (y + h * 2), x2 - cx) * 180 / Math.PI;
    var head = S(a, 'path', { d: 'M0 0 L-15 -8 L-11 0 L-15 8 Z', fill: col, transform: 'translate(' + x2 + ' ' + y + ') rotate(' + ang.toFixed(1) + ')' });
    var lb = G(a); var lr = rrect(lb, -30, -17, 60, 34, 17, '#fff', col, 3); var lt = T(lb, 0, 1, label || '', { size: o.ls || 22, fill: col, ltr: true });
    var lw = Math.max(54, (label || '').length * 15 + 22); lr.setAttribute('x', -lw / 2); lr.setAttribute('width', lw);
    tr(lb, cx, y + h * 1.02 + (up ? -4 : 4));
    function set(p, lab) {
      pth.setAttribute('stroke-dashoffset', (L * (1 - cl(p))).toFixed(1)); op(pth, p > 0 ? 1 : 0);
      op(head, cl((p - .85) * 7)); var q = cl((p - .5) * 2.2); tr(lb, cx, y + h * 1.02 + (up ? -4 : 4), back(q)); op(lb, q);
      if (lab != null && lt.textContent !== lab) { lt.textContent = lab; var w2 = Math.max(54, lab.length * 15 + 22); lr.setAttribute('x', -w2 / 2); lr.setAttribute('width', w2); }
    }
    set(0); return { g: a, set: set };
  }
  /* نشان درست / نادرست */
  function mark(g, ok, r) {
    r = r || 26; var m = G(g);
    S(m, 'circle', { r: r, fill: ok ? '#2e9d57' : '#e53935', stroke: '#fff', 'stroke-width': 4 });
    S(m, 'path', { d: ok ? 'M' + (-r * .45) + ' 0 L' + (-r * .1) + ' ' + (r * .35) + ' L' + (r * .5) + ' ' + (-r * .35) : 'M' + (-r * .38) + ' ' + (-r * .38) + ' L' + (r * .38) + ' ' + (r * .38) + ' M' + (r * .38) + ' ' + (-r * .38) + ' L' + (-r * .38) + ' ' + (r * .38), fill: 'none', stroke: '#fff', 'stroke-width': r * .22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return m;
  }
  /* جرقّه‌های جشن دور یک نقطه */
  function burst(g, n, col) {
    var b = G(g), st = [];
    for (var i = 0; i < (n || 10); i++) st.push(F.star(b, 0, 0, 7 + (i % 3) * 3, i % 2 ? (col || '#ffca28') : '#ff7043'));
    return { g: b, set: function (x, y, p) {
      st.forEach(function (s, i) { var a = i / st.length * 6.283 + .4, R = 20 + 70 * eo(p); s.setAttribute('transform', 'translate(' + (x + Math.cos(a) * R).toFixed(1) + ' ' + (y + Math.sin(a) * R).toFixed(1) + ') rotate(' + (p * 200).toFixed(0) + ') scale(' + (1 - p * .6).toFixed(2) + ')'); });
      op(b, p > 0 && p < 1 ? Math.min(1, (1 - p) * 3) : 0);
    } };
  }
  function pill(sv, g, txt, o) {
    o = o || {}; var fs = o.size || 22, p = G(g);
    var r = rrect(p, 0, -fs * .9, 10, fs * 1.8, fs * .9, o.bg || '#fff', o.stroke || C.blue, 3); if (o.shadow !== false) r.setAttribute('filter', shadow(sv));
    var t = T(p, 0, 1, '', { size: fs, fill: o.fill || C.ink, ltr: o.ltr });
    function setText(s) { t.textContent = s; var w = Math.max(fs * 2, s.length * fs * .56 + fs * 1.3); r.setAttribute('x', (-w / 2).toFixed(1)); r.setAttribute('width', w.toFixed(1)); }
    setText(txt); return { g: p, setText: setText };
  }
  function digitsOf(s) { return String(s).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  /* ساعت گفتار: P(f, d) ← از ۰ تا ۱ وقتی f درصد گفتار گذشته (u ثانیه از آغاز لایه، sp طول جمله) */
  function clock(u, sp) { sp = Math.max(1.5, sp || 4); return function (f, d) { return seg(u, .25 + f * (sp - .25), d || .6); }; }
  var A = {};   /* پویانمایی‌ها */

  /* ───────────── پس‌زمینهٔ ریاضی: نمادهای شناور و حباب‌های نرم ───────────── */
  function bg(sv) {
    var cols = ['#bbdefb', '#c8e6c9', '#fff9c4', '#f8bbd0', '#d1c4e9', '#b2ebf2'], bub = [], sy = [];
    var SYM = ['+', '−', '×', '÷', '=', '½', '⅓', '¾', '٪', '۲', '۳', '۵', '۷'];
    for (var i = 0; i < 10; i++) bub.push(S(sv, 'circle', { r: 40 + (i * 37) % 80, fill: cols[i % cols.length], opacity: .33 }));
    for (var j = 0; j < 16; j++) sy.push(T(sv, 0, 0, SYM[j % SYM.length], { size: 34 + (j * 13) % 30, fill: ['#5c6bc0', '#26a69a', '#ef6c00', '#ec407a', '#7e57c2'][j % 5], ltr: true }));
    return function (t) {
      bub.forEach(function (b, i) { b.setAttribute('cx', ((i * 151 + t * (10 + i * 2)) % 1400 - 60).toFixed(1)); b.setAttribute('cy', (90 + (i * 97) % 560 + Math.sin(t * .5 + i) * 26).toFixed(1)); });
      sy.forEach(function (s, j) {
        var x = (j * 83 + 40 + Math.sin(t * .3 + j) * 30) % 1280, y = (720 - ((t * (14 + j % 5 * 4) + j * 61) % 760)) ;
        s.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (Math.sin(t * .7 + j) * 18).toFixed(1) + ')');
        s.setAttribute('opacity', (.16 + .1 * Math.sin(t + j)).toFixed(2));
      });
    };
  }

  /* ───────────── صحنهٔ ۱: آغاز ───────────── */
  A.intro = function (sv) {
    var g = G(sv), sun = F.sun(sv, 690, 70, 34);
    var bk = G(g); rrect(bk, -250, -110, 500, 220, 30, '#fff', '#5c6bc0', 4).setAttribute('filter', shadow(sv));
    S(bk, 'rect', { x: -250, y: -110, width: 500, height: 56, rx: 30, fill: '#5c6bc0' }); S(bk, 'rect', { x: -250, y: -80, width: 500, height: 26, fill: '#5c6bc0' });
    T(bk, 0, -82, 'ریاضی پنجم', { size: 26, fill: '#fff' });
    var num = badge(bk, 190, 10, '۳', { r: 44, size: 46, fill: '#ffcf7a', color: '#c2185b' });
    T(bk, -30, -4, 'فصل سوم', { size: 26, fill: '#5c6bc0' });
    T(bk, -30, 50, 'نسبت، تناسب و درصد', { size: 34, fill: C.ink });
    var ls = pill(sv, g, 'درس: نسبت‌های مساوی', { size: 26, stroke: C.pink, fill: C.pink });
    var fl = [[1, 2, '#ef6c00'], [2, 4, '#2e7d32'], [3, 6, '#1565c0'], [4, 8, '#ad1457'], [5, 10, '#6a1b9a']].map(function (q) { var c = G(g); rrect(c, -40, -54, 80, 108, 16, '#fff', q[2], 3); frac(c, q[0], q[1], { size: 34, fill: q[2] }); return c; });
    var kids = [F.kid(sv, 110, 330, { s: .82, shirt: '#ef5350' }), F.kid(sv, 650, 330, { s: .82, girl: true, shirt: '#26a69a', scarf: '#3949ab' })];
    return function (u, sp) {
      var P = clock(u, sp); sun.set(u);
      pop(bk, 380, 170, seg(u, .1, .7)); pop(num, 190, 10, seg(u, .6, .6));
      pop(ls.g, 380, 318, P(.45, .6));
      fl.forEach(function (c, i) { var a = seg(u, 1 + i * .25, .6), x = 210 + i * 85, y = 400 + Math.sin(u * 2 + i) * 6; pop(c, x, y, a, .66); });
      kids[0].set(u, { arm: -150 + Math.sin(u * 6) * 20, jump: .4 }); kids[1].set(u, { arm2: 150 + Math.sin(u * 6 + 1) * 20, jump: .4 });
      op(kids[0].g, seg(u, .3, .5)); op(kids[1].g, seg(u, .5, .5));
    };
  };
  /* یک نوار کسری: n قسمت از d قسمت رنگی */
  function fbar(g, x, y, w, h, n, d, col) {
    var b = G(g), cells = [];
    for (var i = 0; i < d; i++) cells.push(S(b, 'rect', { x: x + i * w / d, y: y, width: w / d, height: h, fill: '#fff', stroke: '#455a64', 'stroke-width': 2 }));
    return { g: b, set: function (p) { cells.forEach(function (c, i) { var on = i < n && p * d > i; c.setAttribute('fill', on ? col : '#fff'); }); } };
  }
  function ruleAnim(sv, mul) {
    var g = G(sv), n0 = mul ? 2 : 4, d0 = mul ? 3 : 6, n1 = mul ? 4 : 2, d1 = mul ? 6 : 3, opS = mul ? '×۲' : '÷۲', col = mul ? C.green : C.blue;
    var r = row(g, 380, 190, [[n0, d0], '=', [n1, d1]], { size: 64, gap: 70 });
    var a1 = arc(g, r[0].x + 26, r[2].x - 26, 128, true, opS, col), a2 = arc(g, r[0].x + 26, r[2].x - 26, 256, false, opS, col);
    var b0 = fbar(g, 110, 330, 230, 50, n0, d0, '#ffb74d'), b1 = fbar(g, 420, 330, 230, 50, n1, d1, '#ffb74d');
    var tip = pill(sv, g, mul ? 'صورت × ۲   و   مخرج × ۲' : 'صورت ÷ ۲   و   مخرج ÷ ۲', { size: 24, stroke: col, fill: col });
    var bs = burst(g, 10);
    return function (u, sp) {
      var P = clock(u, sp);
      pop(r[0].g, r[0].x, 190, seg(u, .1, .6)); op(r[1].g, P(.55, .4)); pop(r[2].g, r[2].x, 190, P(.75, .6));
      a1.set(P(.35, 1)); a2.set(P(.5, 1));
      op(b0.g, seg(u, .4, .5)); b0.set(seg(u, .5, 1)); op(b1.g, P(.75, .5)); b1.set(P(.8, 1));
      pop(tip.g, 380, 422, P(.45, .6)); bs.set(r[2].x, 190, cl((u - (.25 + .78 * (Math.max(1.5, sp) - .25))) / 1.2));
    };
  }
  A.ruleMul = function (sv) { return ruleAnim(sv, true); };
  A.ruleDiv = function (sv) { return ruleAnim(sv, false); };
  A.ruleBars = function (sv) {
    var g = G(sv), rows = [[2, 3], [4, 6], [6, 9]], bars = [], fr = [], eq = [];
    rows.forEach(function (q, i) { bars.push(fbar(g, 250, 70 + i * 120, 420, 64, q[0], q[1], ['#ff8a65', '#4db6ac', '#9575cd'][i])); var f = frac(g, q[0], q[1], { size: 42 }); fr.push(f); });
    var line = S(g, 'line', { x1: 250 + 420 * 2 / 3, x2: 250 + 420 * 2 / 3, y1: 50, y2: 440, stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '10 8' });
    var bs = burst(g, 12);
    return function (u, sp) {
      var P = clock(u, sp);
      bars.forEach(function (b, i) { var a = P(.05 + i * .2, .5); op(b.g, a); b.set(P(.1 + i * .2, .8)); pop(fr[i].g, 150, 102 + i * 120, a); });
      var l = P(.72, .8); op(line, l); line.setAttribute('y2', lerp(50, 440, l).toFixed(0));
      bs.set(250 + 280, 250, cl((u - .25 - .85 * (Math.max(1.5, sp) - .25)) / 1.2));
    };
  };

  /* ───────────── تمرین ۱: شبکهٔ ۲۴ دایره ───────────── */
  var GROUPS = {
    1: [], 2: [], 3: [], 4: [], 6: [], 12: [[0, 0, 5, 1], [0, 2, 5, 3]]
  };
  for (var gi = 0; gi < 6; gi++) { GROUPS[2].push([gi, 0, gi, 1]); }
  for (gi = 0; gi < 6; gi++) { GROUPS[2].push([gi, 2, gi, 3]); }
  for (var gj = 0; gj < 4; gj++) { GROUPS[3].push([0, gj, 2, gj], [3, gj, 5, gj]); GROUPS[6].push([0, gj, 5, gj]); }
  GROUPS[3].sort(function (a, b) { return a[1] - b[1]; });
  [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2]].forEach(function (p) { GROUPS[4].push([p[0], p[1], p[0] + 1, p[1] + 1]); });
  function circleGrid(g, cx, cy, gap, r) {
    var cs = [];
    for (var j = 0; j < 4; j++) for (var i = 0; i < 6; i++) {
      var c = S(g, 'circle', { cx: cx + (i - 2.5) * gap, cy: cy + (j - 1.5) * gap, r: r, fill: j < 2 ? C.or : '#fff', stroke: j < 2 ? '#7a3a16' : '#5b5b5b', 'stroke-width': Math.max(1.5, r * .09) });
      c._i = i; c._j = j; cs.push(c);
    }
    return { cs: cs, x: function (i) { return cx + (i - 2.5) * gap; }, y: function (j) { return cy + (j - 1.5) * gap; }, gap: gap, r: r };
  }
  function groupRects(g, grid, size, o) {
    o = o || {}; var pad = grid.r * .32 + 3;
    return GROUPS[size].map(function (q, k) {
      var x0 = grid.x(q[0]) - grid.r - pad, y0 = grid.y(q[1]) - grid.r - pad, w = grid.x(q[2]) - grid.x(q[0]) + 2 * (grid.r + pad), h = grid.y(q[3]) - grid.y(q[1]) + 2 * (grid.r + pad);
      var colored = q[1] < 2, gg = G(g);
      var rc = rrect(gg, x0, y0, w, h, grid.r + pad, colored ? 'rgba(244,123,59,.12)' : 'rgba(120,144,156,.10)', colored ? C.orD : '#546e7a', o.sw || 4);
      rc.setAttribute('stroke-dasharray', o.dash || '');
      var lb = null;
      if (o.num !== false) { lb = G(gg); S(lb, 'circle', { r: 13, fill: colored ? C.orD : '#546e7a' }); T(lb, 0, 1, '', { size: 15, fill: '#fff' }); tr(lb, x0 + 6, y0 + 6); }
      return { g: gg, rc: rc, lb: lb, colored: colored, cx: x0 + w / 2, cy: y0 + h / 2, x0: x0, y0: y0 };
    });
  }
  function gridLabels(g, x, y, top, bot) {
    var l = G(g); T(l, 0, -30, top, { size: 22, fill: C.orD }); S(l, 'line', { x1: -80, x2: 80, y1: 0, y2: 0, stroke: '#90a4ae', 'stroke-width': 2, 'stroke-dasharray': '4 4' }); T(l, 0, 32, bot, { size: 22, fill: '#455a64' }); tr(l, x, y); return l;
  }
  A.grid0 = function (sv) {
    var g = G(sv), grid = circleGrid(g, 380, 230, 66, 27);
    var hand = G(g); S(hand, 'circle', { r: 18, fill: '#ffe082', stroke: '#f9a825', 'stroke-width': 3 }); T(hand, 0, 1, '?', { size: 22, fill: '#e65100', ltr: true });
    return function (u, sp) {
      var P = clock(u, sp);
      grid.cs.forEach(function (c, k) { var a = seg(u, .2 + k * .07, .45); c.setAttribute('transform', 'translate(' + c.getAttribute('cx') + ' ' + c.getAttribute('cy') + ') scale(' + Math.max(.001, back(a)).toFixed(3) + ') translate(' + (-c.getAttribute('cx')) + ' ' + (-c.getAttribute('cy')) + ')'); op(c, cl(a * 3)); });
      var hp = P(.6, 1); pop(hand, 380 + Math.sin(u * 2) * 170, 230 + Math.cos(u * 1.6) * 90, hp, .9 + .1 * Math.sin(u * 5));
    };
  };
  A.gridCount = function (sv) {
    var g = G(sv), grid = circleGrid(g, 380, 200, 66, 27), nums = grid.cs.map(function (c, k) { return T(g, +c.getAttribute('cx'), +c.getAttribute('cy') + 1, FA(k < 12 ? k + 1 : k - 11), { size: 20, fill: k < 12 ? '#fff' : '#37474f' }); });
    var p1 = pill(sv, g, '۱۲ دایرهٔ رنگی', { size: 24, stroke: C.or, fill: C.orD }), p2 = pill(sv, g, '۱۲ دایرهٔ سفید', { size: 24, stroke: '#78909c', fill: '#37474f' }), p3 = pill(sv, g, 'همه: ۲۴ دایره', { size: 26, stroke: C.blue, fill: C.blueD });
    return function (u, sp) {
      var P = clock(u, sp);
      nums.forEach(function (n, k) { op(n, seg(u, .25 + (sp - .25) * (.2 + k * .028), .25)); });
      pop(p1.g, 560, 400, P(.6, .5)); pop(p2.g, 200, 400, P(.85, .5)); pop(p3.g, 380, 455, P(.95, .5));
    };
  };
  A.gridR = function (sv) {
    var g = G(sv), grid = circleGrid(g, 380, 150, 58, 24);
    var ring = rrect(g, 380 - 3 * 58 - 6, 150 - 2 * 58, 6 * 58 + 12, 2 * 58, 30, 'none', C.orD, 5);
    var all = rrect(g, 380 - 3 * 58 - 14, 150 - 2 * 58 - 6, 6 * 58 + 28, 4 * 58 + 12, 34, 'none', C.blue, 4); all.setAttribute('stroke-dasharray', '12 8');
    var f = frac(g, 12, 24, { size: 52 }), lab = gridLabels(g, 560, 375, 'دایره‌های رنگی', 'همهٔ دایره‌ها');
    return function (u, sp) {
      var P = clock(u, sp); op(ring, P(.25, .5)); op(all, P(.45, .5));
      pop(f.g, 360, 375, P(.55, .6)); pop(lab, 560, 375, P(.6, .6));
    };
  };
  function groupAnim(size, cnt, tot) {
    return function (sv) {
      var g = G(sv), grid = circleGrid(g, 380, 150, 60, 24), gr = groupRects(g, grid, size);
      var f = frac(g, '', '', { size: 50 }), lab = gridLabels(g, 570, 372, 'دسته‌های رنگی', 'همهٔ دسته‌ها');
      var tag = pill(sv, g, 'دسته‌های ' + FA(size) + 'تایی', { size: 24, stroke: C.pur, fill: C.pur });
      var bs = burst(g, 10);
      return function (u, sp) {
        var P = clock(u, sp), span = .55, colN = 0, all = 0;
        pop(tag.g, 165, 372, seg(u, .15, .5));
        gr.forEach(function (q, k) {
          var a = seg(u, .3 + (sp - .3) * (.12 + span * k / gr.length), .35);
          op(q.g, a); if (a > .5) { all++; if (q.colored) colN++; }
          if (q.lb) { q.lb.lastChild.textContent = FA(k + 1); tr(q.lb, q.x0 + 6, q.y0 + 6, back(a)); }
        });
        var fp = P(.7, .5);
        f.set(fp > 0 ? cnt : '', fp > 0 ? tot : '');
        pop(f.g, 380, 372, seg(u, .3, .5)); op(lab, seg(u, .4, .5));
        bs.set(380, 372, cl((u - .25 - .78 * (sp - .25)) / 1.1));
      };
    };
  }
  A.g2 = groupAnim(2, 6, 12); A.g3 = groupAnim(3, 4, 8); A.g4 = groupAnim(4, 3, 6); A.g6 = groupAnim(6, 2, 4); A.g12 = groupAnim(12, 1, 2);
  function miniGrid(g, size) {
    var m = G(g), grid = circleGrid(m, 0, 0, 15, 6);
    if (size > 1) groupRects(m, grid, size, { sw: 2, num: false });
    return m;
  }
  A.gridEq = function (sv) {
    var g = G(sv), items = [[12, 24], '=', [6, 12], '=', [4, 8], '=', [3, 6], '=', [2, 4], '=', [1, 2]];
    var r = row(g, 380, 300, items, { size: 44, gap: 16 });
    var fr = r.filter(function (_, i) { return i % 2 === 0; }), eqs = r.filter(function (_, i) { return i % 2 === 1; });
    var minis = [1, 2, 3, 4, 6, 12].map(function (s) { return miniGrid(g, s); });
    var band = rrect(g, 20, 230, 720, 140, 30, 'rgba(255,241,118,.35)', C.gold, 4);
    g.insertBefore(band, g.firstChild);
    var bs = burst(g, 14), ttl = pill(sv, g, 'تساوی نسبت‌های مساوی', { size: 26, stroke: C.green, fill: C.greenD });
    return function (u, sp) {
      var P = clock(u, sp);
      fr.forEach(function (f, i) { var a = P(.08 + i * .15, .5); pop(f.g, f.x, 300, a); pop(minis[i], f.x, 140, a, 1.05); });
      eqs.forEach(function (e, i) { op(e.g, P(.15 + i * .15, .4)); });
      op(band, P(.9, .6)); pop(ttl.g, 380, 440, P(.92, .6)); bs.set(380, 300, cl((u - .25 - .95 * (sp - .25)) / 1.3));
    };
  };
  A.gridEqW = function (sv) {
    var g = G(sv), grid = circleGrid(g, 380, 150, 50, 20), lines = [];
    for (var i = 0; i < 6; i++) for (var j = 0; j < 2; j++) lines.push(S(g, 'line', { x1: grid.x(i), y1: grid.y(j) + 20, x2: grid.x(i), y2: grid.y(j + 2) - 20, stroke: C.pur, 'stroke-width': 3, 'stroke-dasharray': '5 4' }));
    var r = row(g, 380, 390, [[12, 12], '=', [6, 6], '=', [4, 4], '=', [3, 3], '=', [2, 2], '=', [1, 1]], { size: 38, gap: 14 });
    var lab = pill(sv, g, 'رنگی به سفید', { size: 22, stroke: C.pur, fill: C.pur });
    return function (u, sp) {
      var P = clock(u, sp);
      lines.forEach(function (l, k) { op(l, P(.05 + k * .015, .3)); });
      pop(lab.g, 380, 285, P(.1, .5));
      r.forEach(function (e, k) { var a = P(.25 + k * .055, .4); if (k % 2) op(e.g, a); else pop(e.g, e.x, 390, a); });
    };
  };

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
    var lb = ['مرور فصل', 'بازی‌ها', 'آزمون جامع'].map(function (s) { return pill(sv, g, s, { size: 24, stroke: C.blue, fill: C.blueD }); });
    var ar = [0, 1].map(function () { return S(g, 'path', { d: 'M0 0 L40 0 M28 -10 L42 0 L28 10', stroke: '#90a4ae', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }); });
    return function (u, sp) {
      var P = clock(u, sp); cf(u);
      ic.forEach(function (c, i) { var x = 600 - i * 220, a = P(.05 + i * .2, .5); pop(c, x, 210 + Math.sin(u * 3 + i) * 6, a); pop(lb[i].g, x, 330, a); });
      ar.forEach(function (a, i) { a.setAttribute('transform', 'translate(' + (510 - i * 220) + ' 210) scale(-1 1)'); op(a, P(.15 + i * .2, .4)); });
    };
  };

  /* ═════════════════════════ بازی‌ها (یکی برای هر تمرین) ═════════════════════════ */
  function fh(n, d, cls) { return '<span class="mf' + (cls ? ' ' + cls : '') + '"><b>' + FA(n) + '</b><i>' + FA(d) + '</i></span>'; }
  function H(root, html) { root.innerHTML = html; return function (s) { return root.querySelector(s); }; }
  function opts(box, list, onPick) {   /* list: [{h, ok, v}] */
    box.innerHTML = ''; var bs = [];
    list.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-chip mopt'; b.innerHTML = o.h; b.onclick = function () { onPick(o, b, bs); }; box.appendChild(b); bs.push(b); });
    return bs;
  }
  function shake(b) { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }
  function stepper(G2, total) { var s = { k: 0, mis: 0 }; s.bar = function (el) { el.innerHTML = '<span style="width:' + (100 * s.k / total) + '%"></span>'; }; return s; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ۱) دسته‌بندی دایره‌ها */
  function gGrid(root, G2) {
    var sizes = [2, 3, 4, 6, 12], ord, st;
    function start() {
      ord = G2.shuffle(sizes); st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><svg class="mg-svg" viewBox="0 0 760 330"></svg><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start; round($);
    }
    function round($) {
      var n = ord[st.k], sv = $('.mg-svg'); sv.innerHTML = '';
      var g = G(sv), grid = circleGrid(g, 380, 165, 70, 28); groupRects(g, grid, n === 1 ? 2 : n, { sw: 4 }).forEach(function (q, k) { if (q.lb) { q.lb.lastChild.textContent = FA(k + 1); } });
      $('.mg-q').textContent = 'دسته‌های ' + FA(n) + 'تایی: نسبت دسته‌های رنگی به همهٔ دسته‌ها چند است؟';
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / ord.length) + '%"></span>';
      var all = 24 / n, c = 12 / n, list = G2.shuffle([{ h: fh(c, all), ok: true }, { h: fh(c, c), ok: false }, { h: fh(all, c), ok: false }, { h: fh(c, 24), ok: false }].filter(function (o, i, a) { return a.findIndex(function (x) { return x.h === o.h; }) === i; }));
      var tries = 0;
      opts($('.mg-opts'), list, function (o, b, bs) {
        tries++; G2.answer({ id: 'g' + n, q: 'دسته‌های ' + FA(n) + 'تایی', ans: b.textContent, correct: FA(c) + '/' + FA(all), ok: o.ok, attempts: tries });
        var m = $('.ol-msg');
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
          m.innerHTML = 'آفرین! ' + FA(c) + ' دستهٔ رنگی از ' + FA(all) + ' دسته ← ' + fh(c, all) + ' = ' + fh(1, 2);
          st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { m.innerHTML = 'همه را درست پیدا کردی: ' + fh(12, 24) + '=' + fh(6, 12) + '=' + fh(4, 8) + '=' + fh(3, 6) + '=' + fh(2, 4) + '=' + fh(1, 2); $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; G2.done(G2.starsFor(st.mis), 5, 5); } }, 1500);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'دسته‌های رنگی را بشمار، بعد همهٔ دسته‌ها را.'; }
      });
      $('.ol-msg').textContent = '';
    }
    start();
  }

  /* ۲) ساده کن و مقایسه کن (تمرین ۲ و ۳) */
  var PAIRS = [[30, 25, 30, 12, 'الف'], [18, 90, 30, 150, 'ب'], [30, 36, 10, 12, 'پ'], [2, 42, 7, 28, 'ت'], [12, 54, 8, 36, 'میکروسکوپ'], [6, 40, 9, 60, 'مربّی و شناگر'], [250, 4, 750, 12, 'کیلومتر و ساعت'], [4, 6, 8, 16, 'توپ']];
  function simp(n, d) { var k = gcd(n, d); return [n / k, d / k]; }
  function gSimp(root, G2) {
    var ord, st;
    function start() {
      ord = G2.shuffle(PAIRS); st = { k: 0, mis: 0, ph: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><div class="mg-pair"></div><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start; round($);
    }
    function round($) {
      var p = ord[st.k], s1 = simp(p[0], p[1]), s2 = simp(p[2], p[3]), eq = s1[0] === s2[0] && s1[1] === s2[1];
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / ord.length) + '%"></span>';
      var slots = ['<span class="mg-s" data-s="0">?</span>', '<span class="mg-s" data-s="1">?</span>'];
      $('.mg-pair').innerHTML = '<div class="mg-tag">' + G2.esc(p[4]) + '</div><div class="mg-rw">' + fh(p[0], p[1]) + '<em>=</em>' + slots[0] + '</div><div class="mg-rw">' + fh(p[2], p[3]) + '<em>=</em>' + slots[1] + '</div>';
      $('.ol-msg').textContent = '';
      function ask(ph) {
        var m = $('.ol-msg'), tries = 0;
        if (ph < 2) {
          var n = ph ? p[2] : p[0], d = ph ? p[3] : p[1], s = ph ? s2 : s1;
          $('.mg-q').textContent = 'سادهٔ ' + FA(n) + ' به ' + FA(d) + ' کدام است؟';
          var cand = [[s[0], s[1]], [s[1], s[0]], [s[0] * 2, s[1] * 2 + 1], [s[0] + 1, s[1]]], seen = {}, list = [];
          cand.forEach(function (c, i) { var key = c[0] + '/' + c[1]; if (!seen[key] && c[1] > 0) { seen[key] = 1; list.push({ h: fh(c[0], c[1]), ok: i === 0 }); } });
          opts($('.mg-opts'), G2.shuffle(list), function (o, b, bs) {
            tries++; G2.answer({ id: p[4] + ph, q: 'ساده کردن ' + n + '/' + d, ans: b.textContent, correct: s[0] + '/' + s[1], ok: o.ok, attempts: tries });
            if (o.ok) { b.classList.add('ok'); var sl = $('[data-s="' + ph + '"]'); sl.innerHTML = fh(s[0], s[1], 'ok'); sl.classList.add('ok'); m.className = 'ol-msg ok'; m.innerHTML = 'صورت و مخرج ÷ ' + FA(gcd(n, d)) + ' ← ' + fh(s[0], s[1]); setTimeout(function () { ask(ph + 1); }, 900); }
            else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'بزرگ‌ترین عددی را پیدا کن که صورت و مخرج هر دو بر آن بخش‌پذیرند.'; }
          });
        } else {
          $('.mg-q').textContent = 'این دو نسبت مساوی‌اند؟';
          opts($('.mg-opts'), [{ h: '✓ مساوی‌اند', ok: eq }, { h: '✗ مساوی نیستند', ok: !eq }], function (o, b, bs) {
            tries++; G2.answer({ id: p[4] + 'eq', q: 'تساوی ' + p[0] + '/' + p[1] + ' و ' + p[2] + '/' + p[3], ans: b.textContent, correct: eq ? 'مساوی' : 'نامساوی', ok: o.ok, attempts: tries });
            if (o.ok) {
              b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
              m.innerHTML = eq ? 'آفرین! ' + fh(p[0], p[1]) + ' = ' + fh(p[2], p[3]) : 'آفرین! ' + fh(s1[0], s1[1]) + ' ≠ ' + fh(s2[0], s2[1]) + ' ؛ پس تساوی ندارند.';
              st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; m.textContent = 'هر ۸ جفت را ساده و مقایسه کردی!'; G2.done(G2.starsFor(st.mis), 8, 8); } }, 1700);
            } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'دو کسر ساده‌شده را با هم مقایسه کن.'; }
          });
        }
      }
      ask(0);
    }
    start();
  }

  /* ۳) عدد گمشده (تمرین ۴ و ۵) — صفحه‌کلید عددی */
  var MISS = [
    { L: [5, 3], R: [75, null], k: '×۱۵', src: 'تمرین ۴ الف' }, { L: [5, 3], R: [null, 24], k: '×۸', src: 'تمرین ۴ ب' },
    { L: [6, 7], R: [42, null], k: '×۷', src: 'تمرین ۵' }, { L: [6, 7], R: [null, 35], k: '×۵', src: 'تمرین ۵' }, { L: [6, 7], R: [12, null], k: '×۲', src: 'تمرین ۵' },
    { L: [6, 7], R: [180, null], k: '×۳۰', src: 'تمرین ۵' }, { L: [6, 15], R: [null, 5], k: '÷۳', src: 'تمرین ۵' }, { L: [6, 8], R: [3, null], k: '÷۲', src: 'تمرین ۵' }, { L: [5, 9], R: [null, 36], k: '×۴', src: 'تمرین ۵' }
  ];
  function gMiss(root, G2) {
    var st;
    function start() {
      st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q">عدد گمشده را پیدا کن.</b></div><div class="mg-eq"></div><div class="mg-hint"></div><div class="mg-pad"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start;
      var pad = $('.mg-pad'); '7894561230'.split('').concat(['⌫', '✓']).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-btn ' + (c === '✓' ? 'green' : 'ghost'); b.textContent = /\d/.test(c) ? FA(c) : c; b.dataset.c = c; pad.appendChild(b); });
      round($);
    }
    function round($) {
      var q = MISS[st.k], mi = q.R[0] == null ? 0 : 1, mul = q.k[0] === '×', f = +q.k.slice(1).replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); });
      var ans = mul ? q.L[mi] * f : q.L[mi] / f, val = '', tries = 0;
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / MISS.length) + '%"></span>';
      function draw(done) {
        var box = '<span class="mg-box' + (done ? ' ok' : '') + '">' + (val ? FA(val) : '؟') + '</span>';
        $('.mg-eq').innerHTML = '<small>' + G2.esc(q.src) + '</small><span class="mf big"><b>' + FA(q.L[0]) + '</b><i>' + FA(q.L[1]) + '</i></span><em>=</em><span class="mf big"><b>' + (mi === 0 ? box : FA(q.R[0])) + '</b><i>' + (mi === 1 ? box : FA(q.R[1])) + '</i></span>';
      }
      draw(); $('.mg-hint').textContent = ''; $('.ol-msg').textContent = '';
      Array.prototype.forEach.call($('.mg-pad').children, function (b) {
        b.onclick = function () {
          var c = b.dataset.c, m = $('.ol-msg');
          if (/\d/.test(c)) { if (val.length < 4) val += c; draw(); }
          else if (c === '⌫') { val = val.slice(0, -1); draw(); }
          else if (val) {
            tries++; var ok = +val === ans;
            G2.answer({ id: 'm' + st.k, q: q.L.join('/') + ' = ' + (q.R[0] == null ? '?' : q.R[0]) + '/' + (q.R[1] == null ? '?' : q.R[1]), ans: val, correct: String(ans), ok: ok, attempts: tries });
            if (ok) {
              draw(true); m.className = 'ol-msg ok'; m.textContent = 'آفرین! صورت و مخرج هر دو ' + q.k + ' شدند.'; $('.mg-hint').textContent = '';
              st.k++; setTimeout(function () { if (st.k < MISS.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; m.textContent = 'همهٔ جاهای خالی را درست پر کردی!'; G2.done(G2.starsFor(st.mis), MISS.length, MISS.length); } }, 1300);
            } else {
              st.mis++; val = ''; draw(); m.className = 'ol-msg no'; m.textContent = 'دوباره امتحان کن.';
              var kn = 1 - mi; $('.mg-hint').textContent = 'راهنما: ' + FA(q.L[kn]) + ' چه شده تا ' + FA(q.R[kn]) + ' شود؟ ' + (tries > 1 ? '(' + q.k + ')' : '');
            }
          }
        };
      });
    }
    start();
  }

  /* ۴) درست یا نادرست (تمرین ۶ و نمونه‌های تازه) */
  var TF = [
    { a: [6, 8], b: [12, 16], t: '×۲', d: '×۲', ok: true }, { a: [6, 8], b: [3, 4], t: '÷۲', d: '÷۲', ok: true }, { a: [6, 8], b: [12, 4], t: '×۲', d: '÷۲', ok: false },
    { a: [4, 5], b: [12, 15], t: '×۳', d: '×۳', ok: true }, { a: [9, 12], b: [3, 6], t: '÷۳', d: '÷۲', ok: false }, { a: [2, 3], b: [8, 12], t: '×۴', d: '×۴', ok: true }, { a: [10, 15], b: [5, 30], t: '÷۲', d: '×۲', ok: false }
  ];
  function gTF(root, G2) {
    var ord, st;
    function start() {
      ord = TF.slice(0, 3).concat(G2.shuffle(TF.slice(3))); st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q">این محاسبه درست است یا نادرست؟</b></div><div class="mg-tf"></div><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start; round($);
    }
    function round($) {
      var q = ord[st.k], tries = 0;
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / ord.length) + '%"></span>';
      $('.mg-tf').innerHTML = '<div class="tf-c"><span class="tf-op">' + q.t + '</span><div class="tf-r">' + fh(q.a[0], q.a[1], 'big') + '<em>=</em>' + fh(q.b[0], q.b[1], 'big') + '</div><span class="tf-op">' + q.d + '</span></div>';
      $('.ol-msg').textContent = '';
      opts($('.mg-opts'), [{ h: '✓ درست', ok: q.ok }, { h: '✗ نادرست', ok: !q.ok }], function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'tf' + st.k, q: q.a.join('/') + ' = ' + q.b.join('/'), ans: b.textContent, correct: q.ok ? 'درست' : 'نادرست', ok: o.ok, attempts: tries });
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
          m.textContent = q.ok ? 'آفرین! صورت و مخرج هر دو ' + q.t + ' شده‌اند.' : 'آفرین! صورت ' + q.t + ' و مخرج ' + q.d + ' شده؛ باید هر دو یک کار را با یک عدد انجام دهند.';
          st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; m.textContent = 'همهٔ محاسبه‌ها را درست داوری کردی!'; G2.done(G2.starsFor(st.mis), ord.length, ord.length); } }, 1800);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'به عدد و علامت بالا و پایین دقّت کن.'; }
      });
    }
    start();
  }

  /* ۵) دو مثلّث */
  function gTri(root, G2) {
    var steps = [
      { q: 'محیط مثلّث بزرگ (۱۲، ۶، ۱۰) چند است؟', o: [28, 22, 18, 720], c: 28, hi: 'b', f: 0 },
      { q: 'نسبت کوچک‌ترین ضلع مثلّث بزرگ به محیط آن؟', o: [[3, 14], [6, 12], [12, 28], [10, 28]], c: 0, hi: 'b', f: 1 },
      { q: 'محیط مثلّث کوچک (۶، ۳، ۵) چند است؟', o: [14, 11, 9, 90], c: 14, hi: 's', f: 0 },
      { q: 'نسبت کوچک‌ترین ضلع مثلّث کوچک به محیط آن؟', o: [[3, 14], [5, 14], [3, 6], [6, 14]], c: 0, hi: 's', f: 1 },
      { q: 'آیا این دو نسبت با هم برابرند؟', o: ['بله، برابرند', 'نه، برابر نیستند'], c: 0, hi: '', f: 2 }
    ], st;
    function start() {
      st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><svg class="mg-svg" viewBox="0 0 420 470" style="max-width:360px"></svg><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start;
      var g = G($('.mg-svg')); rrect(g, 20, 20, 360, 440, 22, '#dcebd5'); st.tb = triangle(g, TB, SB, C.or, 'rgba(255,183,77,.12)'); st.ts = triangle(g, TS, SS, C.green, 'rgba(129,199,132,.18)');
      round($);
    }
    function round($) {
      var s = steps[st.k], tries = 0;
      $('.mg-q').textContent = s.q; $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / steps.length) + '%"></span>';
      st.tb.set(1, 1, s.f === 1 && s.hi === 'b' ? 1 : -1); st.ts.set(1, 1, s.f === 1 && s.hi === 's' ? 1 : -1);
      op(st.tb.g, s.hi === 's' ? .35 : 1); op(st.ts.g, s.hi === 'b' ? .35 : 1);
      var list = s.o.map(function (o, i) { return { h: s.f === 1 ? fh(o[0], o[1]) : s.f === 2 ? o : FA(o), ok: s.f === 0 ? o === s.c : i === s.c }; });
      $('.ol-msg').textContent = '';
      opts($('.mg-opts'), G2.shuffle(list), function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'tri' + st.k, q: s.q, ans: b.textContent, correct: '', ok: o.ok, attempts: tries });
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
          m.innerHTML = ['<span class="mx">۱۲ + ۶ + ۱۰ = ۲۸</span>', fh(6, 28) + ' = ' + fh(3, 14), '<span class="mx">۶ + ۳ + ۵ = ۱۴</span>', fh(3, 14), fh(6, 28) + ' = ' + fh(3, 14) + ' ؛ ضلع‌های بزرگ، دو برابر ضلع‌های کوچک‌اند.'][st.k];
          st.k++; setTimeout(function () { if (st.k < steps.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; G2.done(G2.starsFor(st.mis), 5, 5); } }, 1600);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = s.f === 0 ? 'سه ضلع را با هم جمع کن.' : s.f === 1 ? 'کوچک‌ترین ضلع را بر محیط بنویس و ساده کن.' : 'دو کسر ساده‌شده را مقایسه کن.'; }
      });
    }
    start();
  }

  /* ۶) مستطیل‌ساز روی کاغذ شطرنجی */
  function gRect(root, G2) {
    var st;
    function start() {
      st = { mis: 0, a: null, ph: 0 };
      var $ = H(root, '<div class="mg-top"><b class="mg-q">مستطیلی بکش که طولش ۳ پنجمِ طولِ مستطیل سبز و عرضش ۱ سومِ عرضِ آن باشد. روی دو خانهٔ گوشهٔ مستطیل بزن.</b></div><svg class="mg-svg" viewBox="160 10 440 300"></svg><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start;
      var sv = $('.mg-svg'), g = G(sv); paper(g); var hl = G(g), sel = G(g); rectOn(g, 0, 0, 5, 3, '#2e9d57', 6);
      for (var j = 0; j < 8; j++) for (var i = 0; i < 12; i++) (function (i, j) {
        var c = S(g, 'rect', { x: GX + i * CS, y: GY + j * CS, width: CS, height: CS, fill: 'transparent', style: 'cursor:pointer' });
        c.addEventListener('click', function () { pick(i, j); });
      })(i, j);
      function pick(i, j) {
        if (st.ph) return;
        var m = $('.ol-msg');
        if (!st.a) { st.a = [i, j]; sel.innerHTML = ''; cells(sel, i, j, 1, 1, '#ffcc80'); m.className = 'ol-msg'; m.textContent = 'حالا خانهٔ گوشهٔ روبه‌رو را بزن.'; return; }
        var c0 = Math.min(st.a[0], i), r0 = Math.min(st.a[1], j), w = Math.abs(st.a[0] - i) + 1, h = Math.abs(st.a[1] - j) + 1; st.a = null;
        sel.innerHTML = ''; cells(sel, c0, r0, w, h, '#ffcc80'); rectOn(sel, c0, r0, w, h, C.or, 5);
        var ok = w === 3 && h === 1;
        G2.answer({ id: 'draw', q: 'رسم مستطیل جدید', ans: FA(w) + ' در ' + FA(h), correct: '۳ در ۱', ok: ok });
        if (ok) { st.ph = 1; m.className = 'ol-msg ok'; m.textContent = 'آفرین! طول ۳ خانه (۳ پنجمِ ۵) و عرض ۱ خانه (۱ سومِ ۳).'; setTimeout(function () { ask($, 0); }, 1300); }
        else { st.mis++; m.className = 'ol-msg no'; m.textContent = 'طول کشیده‌شده ' + FA(w) + ' و عرض ' + FA(h) + ' است. طول مستطیل سبز ۵ خانه و عرض آن ۳ خانه است؛ ۳ پنجمِ ۵ و ۱ سومِ ۳ چند می‌شود؟'; }
      }
    }
    function ask($, k) {
      var Q = [
        { q: 'مساحت مستطیل جدید به مساحت مستطیل رسم‌شده؟', o: [[1, 5], [3, 5], [1, 3], [5, 1]], m: fh(3, 15) + ' = ' + fh(1, 5) },
        { q: 'محیط مستطیل جدید به محیط مستطیل رسم‌شده؟', o: [[1, 2], [3, 5], [1, 4], [2, 1]], m: fh(8, 16) + ' = ' + fh(1, 2) }
      ], s = Q[k], tries = 0;
      $('.mg-q').textContent = s.q; $('.ol-msg').textContent = '';
      opts($('.mg-opts'), G2.shuffle(s.o.map(function (o, i) { return { h: fh(o[0], o[1]), ok: i === 0 }; })), function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'r' + k, q: s.q, ans: b.textContent, correct: s.o[0].join('/'), ok: o.ok, attempts: tries });
        if (o.ok) { b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok'; m.innerHTML = 'آفرین! ' + s.m; setTimeout(function () { if (k === 0) ask($, 1); else { $('.mg-opts').innerHTML = ''; m.innerHTML = 'مساحت: ' + fh(1, 5) + ' — محیط: ' + fh(1, 2) + ' — عالی بود!'; G2.done(G2.starsFor(st.mis), 3, 3); } }, 1500); }
        else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = k === 0 ? 'خانه‌های هر مستطیل را بشمار: ۳ و ۱۵.' : 'دور هر مستطیل را بشمار: ۸ و ۱۶.'; }
      });
    }
    start();
  }

  OLOOM.lesson({
    scenes: {},
    anims: A,
    bg: bg,
    games: [
      { id: 'grid', tab: '🟠 دسته‌بندی', title: 'بازی «دسته‌بندی دایره‌ها» (تمرین ۱)', intro: 'دایره‌ها دسته‌بندی شده‌اند؛ نسبت دسته‌های رنگی به همهٔ دسته‌ها را پیدا کن.', mount: gGrid },
      { id: 'simp', tab: '✂️ ساده کن', title: 'بازی «ساده کن و مقایسه کن» (تمرین ۲ و ۳)', intro: 'هر نسبت را تا حدّ امکان ساده کن، بعد بگو دو نسبت مساوی‌اند یا نه.', mount: gSimp },
      { id: 'miss', tab: '🔢 عدد گمشده', title: 'بازی «عدد گمشده» (تمرین ۴ و ۵)', intro: 'با صفحه‌کلید، عددی بنویس که نسبت‌ها مساوی شوند.', mount: gMiss },
      { id: 'tf', tab: '✔️ درست یا نادرست', title: 'بازی «درست یا نادرست؟» (تمرین ۶)', intro: 'به کمان‌ها و عددهای بالا و پایین نگاه کن و داوری کن.', mount: gTF },
      { id: 'tri', tab: '🔺 دو مثلّث', title: 'بازی «دو مثلّث» (تمرین ۷)', intro: 'محیط‌ها و نسبت‌ها را پیدا کن.', mount: gTri },
      { id: 'rect', tab: '🟩 مستطیل‌ساز', title: 'بازی «مستطیل‌ساز» (تمرین ۸)', intro: 'مستطیل جدید را روی کاغذ شطرنجی بکش و نسبت‌ها را بنویس.', mount: gRect }
    ]
  });
})();
