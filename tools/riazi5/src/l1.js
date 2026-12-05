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
