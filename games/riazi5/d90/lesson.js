/* ریاضی پنجم — فصل ۳، درس «تناسب»: صفحه‌های ۹۰ تا ۹۲ — پویانمایی‌های فیلم و بازی‌ها */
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

  /* ═════════════ ابزار گام‌به‌گام: هر پویانمایی «نام:گام» است؛ گام‌های قبلی کامل دیده می‌شوند ═════════════ */
  function reg(key, n, build) {
    for (var i = 0; i < n; i++) (function (st) {
      A[key + ':' + st] = function (sv) {
        var upd = build(sv, st);
        return function (u, sp) {
          var P = clock(u, sp);
          var W = function (at, f, d) { return at < st ? 1 : at > st ? 0 : P(f || 0, d || .6); };
          upd(u, sp, W, P);
        };
      };
    })(i);
  }
  function txt(g, x, y, s, o) { var t = T(g, 0, 0, s, o); var w = G(g); w.appendChild(t); tr(w, x, y); return w; }
  function title(sv, g, s, col) { var p = pill(sv, g, s, { size: 24, stroke: col || C.pink, fill: col || C.pink }); return p; }
  /* معادلهٔ تناسب با کمان‌ها:
     c = {L:[n,d], R:[n,d], unk:'Rn'|'Rd'|'Ln'|'Ld', ans, k:'×۵', y, size, t: عنوان} — گام‌ها: a0 نمایش، a1 کمانِ معلوم، a2 کمان دوم، a3 جواب */
  function propEq(sv, g0, c) {
    var g = G(g0), s = c.size || 60, cy = c.y || 230;
    var Lv = c.L.slice(), Rv = c.R.slice(), u = c.unk;
    var blank = function (side, i) { return u === side + (i ? 'd' : 'n'); };
    var r = row(g, 380, cy, [[blank('L', 0) ? '?' : Lv[0], blank('L', 1) ? '?' : Lv[1]], '=', [blank('R', 0) ? '?' : Rv[0], blank('R', 1) ? '?' : Rv[1]]], { size: s, gap: 80 });
    var x1 = r[0].x + s * .5, x2 = r[2].x - s * .5, ky = u[1] === 'n' ? 'd' : 'n';
    var top = arc(g, x1, x2, cy - s * 1.02, true, c.k, c.col || C.green, { h: 40 }), bot = arc(g, x1, x2, cy + s * 1.06, false, c.k, c.col || C.green, { h: 40 });
    var known = ky === 'n' ? top : bot, other = ky === 'n' ? bot : top;
    var hiK = [S(g, 'rect', { rx: 12, fill: 'none', stroke: C.gold, 'stroke-width': 4 }), S(g, 'rect', { rx: 12, fill: 'none', stroke: C.gold, 'stroke-width': 4 })];
    var hy = ky === 'n' ? cy - s * .62 : cy + s * .66;
    [r[0], r[2]].forEach(function (e, i) { var w = Math.max(e.w(), s) + 14; hiK[i].setAttribute('x', e.x - w / 2); hiK[i].setAttribute('y', hy - s * .62); hiK[i].setAttribute('width', w); hiK[i].setAttribute('height', s * 1.24); });
    var fr = u[0] === 'L' ? r[0] : r[2], bs = burst(g, 12);
    var tt = c.t ? title(sv, g, c.t, c.tcol) : null;
    var fn = function (u2, W, sp) {
      if (tt) pop(tt.g, 380, 46, W(c.at0 || 0, 0, .5));
      var a = W(c.at0 || 0, .02, .6);
      pop(r[0].g, r[0].x, cy, a); op(r[1].g, W(c.at0 || 0, .12, .4)); pop(r[2].g, r[2].x, cy, W(c.at0 || 0, .2, .6));
      var h = W(c.at1, .05, .5); hiK.forEach(function (e) { op(e, h * (W(c.at3, .2, .5) < 1 ? 1 : .35)); });
      known.set(W(c.at1, .25, 1)); other.set(W(c.at2, c.at2 === c.at1 ? .6 : .2, 1));
      var q = W(c.at3, c.at3 === c.at2 ? .8 : .45, .6);
      if (q > 0) { var v = c.ans; if (u === 'Ln' || u === 'Rn') fr.set(v, u[0] === 'L' ? Lv[1] : Rv[1]); else fr.set(u[0] === 'L' ? Lv[0] : Rv[0], v); fr.n._t.setAttribute('fill', u[1] === 'n' ? C.green : C.num); fr.d._t.setAttribute('fill', u[1] === 'd' ? C.green : C.num); }
      else { if (u[1] === 'n') fr.set('?', u[0] === 'L' ? Lv[1] : Rv[1]); else fr.set(u[0] === 'L' ? Lv[0] : Rv[0], '?'); }
      tr(fr.g, fr.x, cy, 1 + .18 * Math.sin(Math.PI * q));
      bs.set(fr.x, cy + (u[1] === 'n' ? -s * .62 : s * .66), q > 0 && q < 1 ? q : 0);
    };
    fn.g = g; return fn;
  }
  /* جدول کتاب: rows=[[برچسب, مقدار۱, مقدار۲], …]؛ مقدار: 'متن' یا ['متن', گام, f] ؛ head=['', 'سرستون۱', 'سرستون۲'] */
  function table(sv, g, x, y, head, rows, o) {
    o = o || {}; var cw = o.cw || [170, 150, 150], rh = o.rh || 62, cells = [], tw = cw.reduce(function (a, b) { return a + b; }, 0);
    var tb = G(g); rrect(tb, -4, -4, tw + 8, rh * (rows.length + (head ? 1 : 0)) + 8, 18, '#fff', '#e2a04a', 3).setAttribute('filter', shadow(sv));
    var all = head ? [head].concat(rows) : rows;
    all.forEach(function (rw, j) {
      var xx = tw;   /* راست‌به‌چپ: ستون اوّل سمت راست */
      rw.forEach(function (v, i) {
        xx -= cw[i];
        var hd = head && j === 0, lab = i === 0;
        var fill = hd ? '#fde3c8' : lab ? '#fbd5c2' : '#fff4d6';
        S(tb, 'rect', { x: xx + 3, y: j * rh + 3, width: cw[i] - 6, height: rh - 6, rx: 10, fill: fill });
        var val = Array.isArray(v) ? v : [v, -1, 0];
        var t = txt(tb, xx + cw[i] / 2, j * rh + rh / 2, val[0], { size: lab || hd ? 22 : 28, fill: lab || hd ? C.ink : (val[3] || C.num), ltr: !lab && !hd });
        cells.push({ t: t, at: val[1], f: val[2] || 0, x: xx + cw[i] / 2, y: j * rh + rh / 2 });
      });
    });
    tr(tb, x - tw / 2, y);
    return { g: tb, w: tw, cells: cells, set: function (W, a) {
      op(tb, a); cells.forEach(function (c) { var q = c.at < 0 ? 1 : W(c.at, c.f, .6); pop(c.t, c.x, c.y, q); });
    } };
  }
  /* نوارهای قسمت‌ها: rows=[{lab, n, col}] */
  function strips(g, x0, y0, unit, h, rows, o) {
    o = o || {}; var out = [];
    rows.forEach(function (r, j) {
      var y = y0 + j * (h + (o.gap || 34)), cells = [];
      var lab = txt(g, x0 + r.n * unit + 70, y + h / 2, r.lab, { size: 22, fill: r.col });
      for (var i = 0; i < r.n; i++) {
        var c = G(g); S(c, 'rect', { x: 0, y: 0, width: unit - 4, height: h, rx: 8, fill: r.col, stroke: '#fff', 'stroke-width': 2 });
        var vt = T(c, (unit - 4) / 2, h / 2, '', { size: 20, fill: '#fff', ltr: true });
        tr(c, x0 + i * unit, y); cells.push({ g: c, t: vt, x: x0 + i * unit, y: y });
      }
      out.push({ lab: lab, cells: cells, y: y, n: r.n });
    });
    return out;
  }
  function brace(g, x1, x2, y, label, col) {
    var b = G(g); S(b, 'path', { d: 'M' + x1 + ' ' + y + ' q0 14 14 14 H' + ((x1 + x2) / 2 - 10) + ' q10 0 10 12 q0 -12 10 -12 H' + (x2 - 14) + ' q14 0 14 -14', fill: 'none', stroke: col || C.red, 'stroke-width': 4, 'stroke-linecap': 'round' });
    var p = G(b), bw = Math.max(140, label.length * 13 + 30); rrect(p, -bw / 2, -18, bw, 36, 18, '#fff', col || C.red, 3); T(p, 0, 1, label, { size: 20, fill: col || C.red }); tr(p, (x1 + x2) / 2, y + 50);
    return b;
  }
  function check(g, x, y) { var m = mark(g, true, 30); return m; }

  /* ───────────── آغاز ───────────── */
  reg('i1', 2, function (sv, st) {
    var g = G(sv), r = row(g, 380, 230, [[2, 3], '=', [4, 6]], { size: 70, gap: 90 });
    var a1 = arc(g, r[0].x + 30, r[2].x - 30, 158, true, '×۲', C.green, { h: 40 }), a2 = arc(g, r[0].x + 30, r[2].x - 30, 306, false, '×۲', C.green, { h: 40 });
    var lb = pill(sv, g, 'تناسب', { size: 30, stroke: C.pink, fill: C.pink }), n1 = pill(sv, g, 'نسبت', { size: 20, stroke: C.blue, fill: C.blue }), n2 = pill(sv, g, 'نسبت', { size: 20, stroke: C.blue, fill: C.blue });
    var b0 = fbar(g, 120, 400, 220, 40, 2, 3, '#ffb74d'), b1 = fbar(g, 420, 400, 220, 40, 4, 6, '#ffb74d'), bs = burst(g, 12);
    return function (u, sp, W) {
      pop(r[0].g, r[0].x, 230, W(0, .05)); op(r[1].g, W(0, .3)); pop(r[2].g, r[2].x, 230, W(0, .2));
      pop(n1.g, r[0].x, 120, W(0, .15)); pop(n2.g, r[2].x, 120, W(0, .3)); pop(lb.g, 380, 60, W(0, .65));
      a1.set(W(1, .25, 1)); a2.set(W(1, .4, 1));
      op(b0.g, W(1, .55)); b0.set(W(1, .6, .8)); op(b1.g, W(1, .7)); b1.set(W(1, .75, .8));
      bs.set(380, 60, cl((u - .4 * sp) / 1.2) * (st === 0 ? 1 : 0));
    };
  });
  function fbar(g, x, y, w, h, n, d, col) {
    var b = G(g), cells = [];
    for (var i = 0; i < d; i++) cells.push(S(b, 'rect', { x: x + i * w / d, y: y, width: w / d, height: h, fill: '#fff', stroke: '#455a64', 'stroke-width': 2 }));
    return { g: b, set: function (p) { cells.forEach(function (c, i) { c.setAttribute('fill', i < n && p * d > i ? col : '#fff'); }); } };
  }
  reg('i2', 1, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [3, 5], R: ['', 20], unk: 'Rn', ans: 12, k: '×۴', at1: 9, at2: 9, at3: 9, size: 66, y: 220 });
    var tips = ['📋 جدول', '✖️ ضرب', '➗ تقسیم'].map(function (s, i) { return pill(sv, g, s.replace(/^\S+ /, ''), { size: 24, stroke: [C.or, C.green, C.blue][i], fill: [C.or, C.green, C.blue][i] }); });
    var kid = F.kid(sv, 660, 330, { s: .7, girl: true, shirt: '#26a69a', scarf: '#5e35b1' });
    return function (u, sp, W) {
      eq(u, W, sp); tips.forEach(function (p, i) { pop(p.g, 210 + i * 170, 420, W(0, .45 + i * .12)); });
      kid.set(u, { look: -10, arm2: -140 + Math.sin(u * 4) * 10 }); op(kid.g, W(0, .2));
    };
  });

  /* ───────────── فعّالیت ۱: بهنام و مراد ───────────── */
  function money(g) { var m = G(g); rrect(m, -34, -18, 68, 36, 6, '#a5d6a7', '#2e7d32', 2.5); S(m, 'circle', { r: 10, fill: '#e8f5e9', stroke: '#2e7d32', 'stroke-width': 2 }); return m; }
  reg('w', 2, function (sv, st) {
    var g = G(sv);
    var kb = F.kid(sv, 190, 250, { s: .85, shirt: '#ef6c00' }), km = F.kid(sv, 560, 250, { s: .85, shirt: '#1e88e5', hair: '#212121' });
    var nb = pill(sv, g, 'بهنام', { size: 24, stroke: C.or, fill: C.or }), nm = pill(sv, g, 'مراد', { size: 24, stroke: C.blue, fill: C.blue });
    var days = [];
    for (var i = 0; i < 8; i++) { var d = G(g); rrect(d, -24, -24, 48, 48, 8, '#fff', i < 3 ? C.or : C.blue, 3); S(d, 'rect', { x: -24, y: -24, width: 48, height: 13, rx: 6, fill: i < 3 ? C.or : C.blue }); T(d, 0, 6, FA(i < 3 ? i + 1 : i - 2), { size: 20, fill: C.ink }); days.push(d); }
    var pot = G(g); rrect(pot, -120, -30, 240, 60, 30, '#fff8e1', '#f9a825', 3); T(pot, 0, 2, '۴۰۰۰۰۰ تومان', { size: 26, fill: '#8d5a00' });
    var ms = []; for (var j = 0; j < 8; j++) ms.push(money(g));
    var q = pill(sv, g, 'سهم هر کدام چقدر؟', { size: 24, stroke: C.red, fill: C.red });
    return function (u, sp, W) {
      kb.set(u, { talk: false, arm: st === 0 ? 8 : -30 }); km.set(u, { arm2: st === 0 ? -8 : 30 });
      op(kb.g, W(0, .02)); op(km.g, W(0, .1));
      pop(nb.g, 190, 440, W(0, .08)); pop(nm.g, 560, 440, W(0, .15));
      days.forEach(function (d, i) { var x = i < 3 ? 120 + i * 60 : 440 + (i - 3) * 60; pop(d, x, 120, W(0, (i < 3 ? .12 + i * .06 : .32 + (i - 3) * .05))); });
      pop(pot, 380, 40, W(0, .7));
      ms.forEach(function (m, i) {
        var a = W(1, .15 + i * .05, .5), sx = 380, sy = 40, tx = i < 3 ? 120 + i * 60 : 440 + (i - 3) * 60, ty = 190;
        tr(m, lerp(sx, tx, eo(a)), lerp(sy, ty, eo(a)) - Math.sin(Math.PI * a) * 40, .9); op(m, a > 0 ? 1 : 0);
      });
      pop(q.g, 380, 330, W(1, .7));
    };
  });
  reg('wt', 2, function (sv, st) {
    var g = G(sv);
    var t = table(sv, g, 380, 70, ['', 'کار (روز)', 'مزد (تومان)'], [
      ['بهنام', ['۳', 0, .2], ['□', 99]], ['مراد', ['۵', 0, .3], ['○', 99]], ['مجموع', ['۸', 0, .7, C.green], ['۴۰۰۰۰۰', 1, .2, C.green]]
    ], { cw: [150, 170, 210] });
    var plus = txt(g, 150, 230, '۳ + ۵ = ۸', { size: 30, fill: C.green, ltr: true });
    return function (u, sp, W) { t.set(W, 1); pop(plus, 380, 360, W(0, .6) * (1 - W(1, .9) * 0)); };
  });
  reg('wp', 3, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [3, 8], R: ['', 400000], unk: 'Rn', ans: 150000, k: '×۵۰۰۰۰', at1: 1, at2: 2, at3: 2, size: 54, y: 240, t: 'بهنام: روز به مزد', tcol: C.or });
    var lab = [txt(g, 0, 0, 'روز', { size: 20, fill: C.or }), txt(g, 0, 0, 'مزد', { size: 20, fill: C.or })];
    var calc = txt(g, 0, 0, '۴۰۰۰۰۰ ÷ ۸ = ۵۰۰۰۰', { size: 26, fill: C.green, ltr: true });
    return function (u, sp, W) { op(lab[0], 0); op(lab[1], 0); eq(u, W, sp); pop(calc, 380, 430, W(1, .55)); };
  });
  reg('wm', 1, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [5, 8], R: ['', 400000], unk: 'Rn', ans: 250000, k: '×۵۰۰۰۰', at1: 0, at2: 0, at3: 0, size: 54, y: 240, t: 'مراد: روز به مزد', tcol: C.blue });
    return function (u, sp, W) { eq(u, W, sp); };
  });
  reg('wc', 1, function (sv) {
    var g = G(sv), t = table(sv, g, 380, 60, ['', 'کار (روز)', 'مزد (تومان)'], [['بهنام', '۳', ['۱۵۰۰۰۰', 0, .05, C.green]], ['مراد', '۵', ['۲۵۰۰۰۰', 0, .15, C.green]], ['مجموع', '۸', ['۴۰۰۰۰۰', 0, .25]]], { cw: [150, 170, 210] });
    var sum = txt(g, 0, 0, '۱۵۰۰۰۰ + ۲۵۰۰۰۰ = ۴۰۰۰۰۰', { size: 30, fill: C.green, ltr: true }), m = mark(g, true, 32), bs = burst(g, 12);
    return function (u, sp, W) { t.set(W, 1); pop(sum, 380, 360, W(0, .45)); pop(m, 380, 425, W(0, .8)); bs.set(380, 425, cl((u - .85 * sp) / 1.2)); };
  });

  /* ───────────── زاویه‌ها ───────────── */
  function angle(g, x, y, deg, R, col, lab) {
    var a = G(g), rad = deg * Math.PI / 180;
    S(a, 'line', { x1: 0, y1: 0, x2: R, y2: 0, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' });
    var arm = S(a, 'line', { x1: 0, y1: 0, x2: R * Math.cos(rad), y2: -R * Math.sin(rad), stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' });
    var r2 = R * .38, wedge = S(a, 'path', { d: 'M0 0 L' + r2 + ' 0 A' + r2 + ' ' + r2 + ' 0 0 0 ' + (r2 * Math.cos(rad)).toFixed(1) + ' ' + (-r2 * Math.sin(rad)).toFixed(1) + ' Z', fill: col, opacity: .55 });
    var t = txt(a, (r2 + 34) * Math.cos(rad / 2), -(r2 + 34) * Math.sin(rad / 2), lab || '', { size: 24, fill: col, ltr: true });
    tr(a, x, y); return { g: a, t: t, wedge: wedge };
  }
  reg('ang', 1, function (sv) {
    var g = G(sv), a1 = angle(g, 110, 330, 30, 230, C.or, '؟'), a2 = angle(g, 430, 330, 50, 230, C.blue, '؟');
    var l1 = txt(g, 0, 0, 'کوچک‌تر', { size: 22, fill: C.or }), l2 = txt(g, 0, 0, 'بزرگ‌تر', { size: 22, fill: C.blue });
    var rt = pill(sv, g, 'نسبت ۳ به ۵   •   اختلاف °۱۰', { size: 24, stroke: C.pink, fill: C.pink });
    return function (u, sp, W) { pop(a1.g, 110, 330, W(0, .05)); pop(a2.g, 430, 330, W(0, .15)); pop(l1, 210, 380, W(0, .1)); pop(l2, 540, 380, W(0, .2)); pop(rt.g, 380, 60, W(0, .4)); };
  });
  reg('ang2', 1, function (sv) {
    var g = G(sv), a1 = angle(g, 110, 330, 36, 230, C.or, '؟'), a2 = angle(g, 430, 330, 60, 230, C.blue, '۶۰°');
    var l1 = txt(g, 0, 0, 'کوچک‌تر', { size: 22, fill: C.or }), l2 = txt(g, 0, 0, 'بزرگ‌تر', { size: 22, fill: C.blue });
    var rt = pill(sv, g, 'نسبت ۳ به ۵   •   بزرگ‌تر °۶۰', { size: 24, stroke: C.pink, fill: C.pink });
    return function (u, sp, W) { pop(a1.g, 110, 330, W(0, .05)); pop(a2.g, 430, 330, W(0, .2)); pop(l1, 210, 380, W(0, .1)); pop(l2, 540, 380, W(0, .25)); pop(rt.g, 380, 60, W(0, .45)); };
  });
  /* مدل نواری: کوچک ۳ قسمت، بزرگ ۵ قسمت؛ اختلاف ۲ قسمت = مقدار */
  function stripScene(key, o) {
    reg(key, o.n, function (sv, st) {
      var g = G(sv), unit = o.unit || 70, x0 = o.x0 || 130;
      var R = strips(g, x0, o.y0 || 120, unit, 56, [{ lab: o.labA, n: o.a, col: C.or }, { lab: o.labB, n: o.b, col: C.blue }], { gap: 50 });
      var dx1 = x0 + o.a * unit, dx2 = x0 + o.b * unit - 4, by = R[1].y + 56 + 6;
      var br = brace(g, dx1, dx2, by, o.diffLab, C.red);
      var hl = S(g, 'rect', { x: dx1 - 4, y: R[1].y - 6, width: dx2 - dx1 + 8, height: 68, rx: 12, fill: 'none', stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '8 6' });
      var ck = o.chk ? txt(g, 0, 0, o.chk, { size: 28, fill: C.green, ltr: true }) : null, mk = o.chk ? mark(g, true, 26) : null;
      var ex = o.extra ? txt(g, 0, 0, o.extra, { size: 26, fill: C.green }) : null;
      return function (u, sp, W) {
        R.forEach(function (r, j) { pop(r.lab, x0 + r.n * unit + 70, r.y + 28, W(0, .05 + j * .3)); r.cells.forEach(function (c, i) { pop(c.g, c.x, c.y, W(0, .1 + j * .3 + i * .04, .4)); c.t.textContent = o.val && W(o.valAt, .4) > .5 ? o.val : ''; }); });
        op(hl, W(o.diffAt, .1)); op(br, W(o.diffAt, .35));
        if (ex) pop(ex, 380, ck ? 385 : 430, W(o.valAt, .55));
        if (ck) { pop(ck, 350, 438, W(o.chkAt, .2)); pop(mk, 490, 438, W(o.chkAt, .6)); }
      };
    });
  }
  stripScene('bars', { n: 2, a: 3, b: 5, labA: 'کوچک‌تر', labB: 'بزرگ‌تر', diffAt: 1, diffLab: '۲ قسمت = °۱۰', valAt: 9 });
  reg('at', 1, function (sv) {
    var g = G(sv), t = table(sv, g, 380, 70, null, [['زاویهٔ کوچک‌تر', ['۳', 0, .15], ['□', 99]], ['زاویهٔ بزرگ‌تر', ['۵', 0, .25], ['○', 99]], ['اختلاف دو زاویه', ['۲', 0, .5, C.red], ['۱۰ درجه', 0, .75, C.red]]], { cw: [210, 130, 170] });
    return function (u, sp, W) { t.set(W, W(0, 0, .4)); };
  });
  reg('ap', 2, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [5, 2], R: ['', 10], unk: 'Rn', ans: 25, k: '×۵', at1: 1, at2: 1, at3: 1, size: 66, y: 240, t: 'زاویهٔ بزرگ‌تر', tcol: C.blue });
    var l = [txt(g, 0, 0, 'بزرگ‌تر', { size: 20, fill: C.blue }), txt(g, 0, 0, 'اختلاف', { size: 20, fill: C.red })];
    return function (u, sp, W) { eq(u, W, sp); pop(l[0], 150, 200, W(0, .3)); pop(l[1], 150, 285, W(0, .35)); };
  });
  reg('as', 1, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [3, 2], R: ['', 10], unk: 'Rn', ans: 15, k: '×۵', at1: 0, at2: 0, at3: 0, size: 66, y: 240, t: 'زاویهٔ کوچک‌تر', tcol: C.or });
    return function (u, sp, W) { eq(u, W, sp); };
  });
  reg('ac', 1, function (sv) {
    var g = G(sv), a1 = angle(g, 110, 300, 15 * 2, 220, C.or, '۱۵°'), a2 = angle(g, 430, 300, 25 * 2, 220, C.blue, '۲۵°');
    var s = txt(g, 0, 0, '۲۵° − ۱۵° = ۱۰°', { size: 34, fill: C.green, ltr: true }), m = mark(g, true, 30), bs = burst(g, 12);
    return function (u, sp, W) { pop(a1.g, 110, 300, W(0, .05)); pop(a2.g, 430, 300, W(0, .12)); pop(s, 380, 400, W(0, .35)); pop(m, 600, 400, W(0, .75)); bs.set(600, 400, cl((u - .8 * sp) / 1.2)); };
  });

  /* ───────────── کار در کلاس ۱ ───────────── */
  function fcard(sv, g, items, col) { var c = G(g); rrect(c, -110, -70, 220, 140, 20, col[0], col[1], 3).setAttribute('filter', shadow(sv)); row(c, 0, 0, items, { size: 36, gap: 26 }); return c; }
  reg('k1', 1, function (sv) {
    var g = G(sv), cs = [fcard(sv, g, [[4, 3], '=', [28, 21]], ['#dcefd9', '#8cc27a']), fcard(sv, g, [[7, 13], '=', ['', 65]], CARD.k), fcard(sv, g, [[15, 40], '=', ['', 8]], CARD.a), fcard(sv, g, [[354, 210], '=', [118, '']], CARD.y)];
    var tg = pill(sv, g, 'نمونهٔ حل شده', { size: 18, stroke: C.green, fill: C.green });
    var P = [[380, 120], [620, 330], [380, 330], [140, 330]];
    return function (u, sp, W) { cs.forEach(function (c, i) { pop(c, P[i][0], P[i][1], W(0, .1 + i * .15)); }); pop(tg.g, 380, 32, W(0, .15)); };
  });
  reg('kx', 1, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [4, 3], R: ['', 21], unk: 'Rn', ans: 28, k: '×۷', at1: 0, at2: 0, at3: 0, size: 70, t: 'نمونهٔ حل شده', tcol: C.green }); return function (u, sp, W) { eq(u, W, sp); }; });
  reg('ka', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [7, 13], R: ['', 65], unk: 'Rn', ans: 35, k: '×۵', at1: 1, at2: 1, at3: 1, size: 70, t: 'قسمت اوّل' }); return function (u, sp, W) { eq(u, W, sp); }; });
  reg('kb', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [15, 40], R: ['', 8], unk: 'Rn', ans: 3, k: '÷۵', col: C.blue, at1: 1, at2: 1, at3: 1, size: 70, t: 'قسمت دوم' }); return function (u, sp, W) { eq(u, W, sp); }; });
  reg('kc', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [354, 210], R: [118, ''], unk: 'Rd', ans: 70, k: '÷۳', col: C.blue, at1: 1, at2: 1, at3: 1, size: 64, t: 'قسمت سوم' }); return function (u, sp, W) { eq(u, W, sp); }; });

  /* ───────────── کار در کلاس ۲ ───────────── */
  reg('k2', 2, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [3, 5], R: ['', 60], unk: 'Rn', ans: 36, k: '×۱۲', at1: 1, at2: 1, at3: 1, size: 66, y: 250, t: 'کوچک‌تر به بزرگ‌تر', tcol: C.or });
    var l = [txt(g, 0, 0, 'کوچک‌تر', { size: 20, fill: C.or }), txt(g, 0, 0, 'بزرگ‌تر', { size: 20, fill: C.blue })];
    return function (u, sp, W) { eq(u, W, sp); pop(l[0], 150, 210, W(0, .3)); pop(l[1], 150, 295, W(0, .35)); };
  });

  /* ───────────── کار در کلاس ۳: مستطیل ───────────── */
  reg('r', 5, function (sv, st) {
    var g = G(sv), x0 = 180, y0 = 110, w = 400, h = 240;
    var rc = S(g, 'rect', { x: x0, y: y0, width: w, height: h, rx: 6, fill: '#e3f2fd', stroke: C.blueD, 'stroke-width': 5 });
    var grid = G(g); for (var i = 1; i < 5; i++) S(grid, 'line', { x1: x0 + i * w / 5, y1: y0, x2: x0 + i * w / 5, y2: y0 + h, stroke: '#90caf9', 'stroke-width': 2, 'stroke-dasharray': '6 6' });
    for (var j = 1; j < 3; j++) S(grid, 'line', { x1: x0, y1: y0 + j * h / 3, x2: x0 + w, y2: y0 + j * h / 3, stroke: '#90caf9', 'stroke-width': 2, 'stroke-dasharray': '6 6' });
    var per = S(g, 'path', { d: 'M' + x0 + ' ' + (y0 + h) + ' H' + (x0 + w) + ' V' + y0 + ' H' + x0 + ' Z', fill: 'none', stroke: C.or, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': 2 * (w + h), 'stroke-dashoffset': 2 * (w + h) });
    var half = S(g, 'path', { d: 'M' + x0 + ' ' + (y0 + h) + ' H' + (x0 + w) + ' V' + y0, fill: 'none', stroke: C.green, 'stroke-width': 11, 'stroke-linecap': 'round' });
    var Lt = txt(g, 0, 0, st >= 2 ? 'طول = ۷۵ متر' : 'طول: ۵ قسمت', { size: 24, fill: C.blueD }), Wt = txt(g, 0, 0, st >= 2 ? 'عرض = ۴۵' : 'عرض: ۳', { size: 24, fill: C.blueD });
    var pr = pill(sv, g, 'محیط = ۲۴۰ متر', { size: 24, stroke: C.or, fill: C.or }), hf = pill(sv, g, 'طول + عرض = ۲۴۰ ÷ ۲ = ۱۲۰', { size: 22, stroke: C.green, fill: C.green });
    var ck = txt(g, 0, 0, '۲ × (۷۵ + ۴۵) = ۲۴۰', { size: 28, fill: C.green, ltr: true }), m = mark(g, true, 26);
    var ar = txt(g, 0, 0, st >= 4 ? '۷۵ × ۴۵ = ۳۳۷۵' : 'مساحت = طول × عرض', { size: st >= 4 ? 34 : 30, fill: C.pink, ltr: st >= 4 }), un = txt(g, 0, 0, 'متر مربع', { size: 22, fill: C.pink });
    var bs = burst(g, 12);
    return function (u, sp, W) {
      op(rc, W(0, .02)); op(grid, W(0, .3)); pop(Lt, x0 + w / 2, y0 + h + 34, W(0, .3)); pop(Wt, x0 - 70, y0 + h / 2, W(0, .35));
      var p = st === 1 ? W(1, .05, 1.6) : (st === 0 ? W(0, .5, 1.4) : 0); per.setAttribute('stroke-dashoffset', (2 * (w + h) * (1 - p)).toFixed(1)); op(per, st <= 1 ? 1 : 0);
      op(half, st === 1 ? W(1, .55) : st === 2 ? 1 : 0);
      pop(pr.g, 380, 50, W(0, .2)); pop(hf.g, 380, 445, st === 1 ? W(1, .6) : 0);
      pop(ck, 380, 445, st === 2 ? W(2, .2) : 0); pop(m, 600, 445, st === 2 ? W(2, .7) : 0);
      rc.setAttribute('fill', st >= 3 ? 'rgba(236,64,122,' + (.12 + .2 * W(3, .3)).toFixed(2) + ')' : '#e3f2fd');
      pop(ar, 380, y0 + h / 2 - 12, st >= 3 ? W(st, .3) : 0); pop(un, 380, y0 + h / 2 + 30, st === 4 ? W(4, .7) : 0);
      if (st === 4) bs.set(380, y0 + h / 2, cl((u - .8 * sp) / 1.2));
    };
  });
  reg('rt', 1, function (sv) {
    var g = G(sv), t = table(sv, g, 380, 70, null, [['طول', ['۵', 0, .1], ['□', 99]], ['عرض', ['۳', 0, .2], ['○', 99]], ['طول + عرض', ['۸', 0, .45, C.green], ['۱۲۰ متر', 0, .7, C.green]]], { cw: [190, 130, 170] });
    return function (u, sp, W) { t.set(W, W(0, 0, .4)); };
  });
  reg('rp', 2, function (sv) {
    var g = G(sv), eq = propEq(sv, g, { L: [5, 8], R: ['', 120], unk: 'Rn', ans: 75, k: '×۱۵', at1: 1, at2: 1, at3: 1, size: 64, y: 220, t: 'طول به (طول + عرض)', tcol: C.blueD });
    var w = txt(g, 0, 0, 'عرض: ۳ × ۱۵ = ۴۵ متر', { size: 28, fill: C.green });
    return function (u, sp, W) { eq(u, W, sp); pop(w, 380, 430, W(1, .8)); };
  });

  /* ───────────── جمع‌بندی ───────────── */
  reg('sum', 4, function (sv, st) {
    var g = G(sv), L = ['۱. داده‌ها را در جدول بنویس', '۲. عدد ضرب یا تقسیم را پیدا کن', '۳. جای خالی را پر کن', '۴. جوابت را وارسی کن'], cols = [C.or, C.green, C.blue, C.pink];
    var it = L.map(function (s, i) { var c = G(g); rrect(c, -280, -34, 560, 68, 22, '#fff', cols[i], 4).setAttribute('filter', shadow(sv)); T(c, 0, 2, s, { size: 26, fill: cols[i] }); return c; });
    var tt = pill(sv, g, 'حل مسئلهٔ تناسب', { size: 26, stroke: C.ink, fill: C.ink });
    return function (u, sp, W) {
      pop(tt.g, 380, 46, W(0, .1));
      it.forEach(function (c, i) { var at = i < 2 ? i + 1 : (i === 2 ? 3 : 3), f = i === 3 ? .55 : .1; pop(c, 380, 130 + i * 92, W(at, f)); });
    };
  });
  reg('bye', 2, function (sv, st) {
    var g = G(sv), kids = [F.kid(sv, 200, 250, { s: .9, shirt: '#ef5350' }), F.kid(sv, 380, 250, { s: .9, girl: true, shirt: '#26a69a', scarf: '#3949ab' }), F.kid(sv, 560, 250, { s: .9, shirt: '#7e57c2', hair: '#212121' })];
    var p = pill(sv, g, st ? 'نوبت توست: مسئله بساز!' : 'فیلم بعدی: تمرین‌های ص ۹۱ و ۹۲', { size: 26, stroke: C.pink, fill: C.pink });
    return function (u, sp, W) {
      kids.forEach(function (k, i) { k.set(u, { arm: 150 + Math.sin(u * 6 + i) * 22, arm2: -20, jump: .5 }); op(k.g, W(0, .05 + i * .1)); });
      pop(p.g, 380, 60, W(0, .3));
    };
  });

  /* ═════════════ فیلم ۲: تمرین ═════════════ */
  reg('t1', 1, function (sv) {
    var g = G(sv), L = [['الف', '۱۲ کیلو آرد، ۳ کیلو شکر', '۷۲ کیلو آرد، ۱۸ کیلو شکر'], ['ب', '۳۲۰ متر در ۸ دقیقه', '۱۸۰ متر در ۶ دقیقه'], ['پ', '۲ معلّم، ۲۴ دانش‌آموز', '۶ معلّم، ۷۲ دانش‌آموز']], cols = [CARD.a, CARD.k, CARD.b];
    var cs = L.map(function (r, i) { var c = G(g); rrect(c, -330, -58, 660, 116, 20, cols[i][0], cols[i][1], 3).setAttribute('filter', shadow(sv)); badge(c, 300, 0, r[0], { r: 24, size: 18 }); T(c, 110, -20, r[1], { size: 24 }); T(c, 110, 24, r[2], { size: 24 }); return c; });
    var q = pill(sv, g, 'متناسب‌اند؟', { size: 24, stroke: C.red, fill: C.red });
    return function (u, sp, W) { cs.forEach(function (c, i) { pop(c, 380, 110 + i * 135, W(0, .1 + i * .15)); }); pop(q.g, 140, 245, W(0, .6)); };
  });
  /* دو جفت مقدار با کمان ضرب، یا مقایسهٔ «در هر واحد» */
  function pairScene(key, o) {
    reg(key, 2, function (sv, st) {
      var g = G(sv);
      var r = row(g, 380, 230, [[o.a[0], o.a[1]], o.ok ? '=' : '≠', [o.b[0], o.b[1]]], { size: 64, gap: 110 });
      var la = [txt(g, 0, 0, o.la, { size: 22, fill: C.or }), txt(g, 0, 0, o.lb, { size: 22, fill: C.blue })];
      var a1, a2, ex;
      if (o.ok) { a1 = arc(g, r[0].x + 34, r[2].x - 34, 166, true, o.k, C.green, { h: 40 }); a2 = arc(g, r[0].x + 34, r[2].x - 34, 298, false, o.k, C.green, { h: 40 }); }
      else ex = [txt(g, 0, 0, o.e1, { size: 26, fill: C.or, ltr: true }), txt(g, 0, 0, o.e2, { size: 26, fill: C.blue, ltr: true })];
      var m = mark(g, o.ok, 30), vd = pill(sv, g, o.ok ? 'متناسب‌اند' : 'متناسب نیستند', { size: 24, stroke: o.ok ? C.green : C.red, fill: o.ok ? C.green : C.red });
      var tt = pill(sv, g, o.t, { size: 22, stroke: C.pink, fill: C.pink }), bs = burst(g, 12);
      return function (u, sp, W) {
        pop(tt.g, 380, 40, W(0, .05));
        pop(r[0].g, r[0].x, 230, W(0, .15)); pop(r[2].g, r[2].x, 230, W(0, .55)); op(r[1].g, W(1, .7));
        var lo = 1 - W(1, 0, .3); pop(la[0], 380, 120, W(0, .2) * lo); pop(la[1], 380, 340, W(0, .3) * lo);
        if (o.ok) { a1.set(W(1, .1, 1)); a2.set(W(1, .3, 1)); }
        else { pop(ex[0], r[0].x, 345, W(1, .2)); pop(ex[1], r[2].x, 345, W(1, .45)); }
        pop(m, 300, 420, W(1, .75)); pop(vd.g, 430, 420, W(1, .78)); if (st === 1) bs.set(300, 420, cl((u - .8 * sp) / 1.2));
      };
    });
  }
  pairScene('t1a', { t: 'الف) آرد و شکر', a: [12, 3], b: [72, 18], la: 'آرد (کیلو)', lb: 'شکر (کیلو)', ok: true, k: '×۶' });
  pairScene('t1b', { t: 'ب) مسافت و زمان', a: [320, 8], b: [180, 6], la: 'متر', lb: 'دقیقه', ok: false, e1: '۳۲۰ ÷ ۸ = ۴۰', e2: '۱۸۰ ÷ ۶ = ۳۰' });
  pairScene('t1c', { t: 'پ) معلّم و دانش‌آموز', a: [2, 24], b: [6, 72], la: 'معلّم', lb: 'دانش‌آموز', ok: true, k: '×۳' });
  reg('t2a', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [63, 36], R: [7, ''], unk: 'Rd', ans: 4, k: '÷۹', col: C.blue, at1: 1, at2: 1, at3: 1, size: 70, t: 'تمرین ۲ — قسمت اوّل' }); return function (u, sp, W) { eq(u, W, sp); }; });
  reg('t2b', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [6, 1], R: ['', 2], unk: 'Rn', ans: 12, k: '×۲', at1: 1, at2: 1, at3: 1, size: 70, t: 'قسمت دوم' }); return function (u, sp, W) { eq(u, W, sp); }; });
  reg('t2c', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [16, 24], R: [2, ''], unk: 'Rd', ans: 3, k: '÷۸', col: C.blue, at1: 1, at2: 1, at3: 1, size: 70, t: 'قسمت سوم' }); return function (u, sp, W) { eq(u, W, sp); }; });
  reg('t2d', 2, function (sv) { var g = G(sv), eq = propEq(sv, g, { L: [20, 25], R: ['', 100], unk: 'Rn', ans: 80, k: '×۴', at1: 1, at2: 1, at3: 1, size: 70, t: 'قسمت چهارم' }); return function (u, sp, W) { eq(u, W, sp); }; });

  /* هواپیما */
  function plane(g) {
    var p = G(g);
    S(p, 'path', { d: 'M-60 0 Q-50 -12 40 -10 Q62 -8 66 0 Q62 8 40 10 Q-50 12 -60 0 Z', fill: '#eceff1', stroke: '#455a64', 'stroke-width': 3 });
    S(p, 'path', { d: 'M-5 -8 L-30 -48 L-14 -48 L22 -8 Z M-5 8 L-30 48 L-14 48 L22 8 Z', fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 2.5 });
    S(p, 'path', { d: 'M-52 -4 L-66 -30 L-56 -30 L-40 -6 Z', fill: '#e53935' });
    for (var i = 0; i < 4; i++) S(p, 'circle', { cx: 10 + i * 10, cy: -2, r: 3, fill: '#4fc3f7' });
    return p;
  }
  reg('pl', 1, function (sv) {
    var g = G(sv), cl1 = F.cloud ? F.cloud(sv, 150, 90, .8) : null, pl = plane(g);
    var road = S(g, 'line', { x1: 80, y1: 330, x2: 680, y2: 330, stroke: '#90a4ae', 'stroke-width': 4, 'stroke-dasharray': '14 10' });
    var t1 = pill(sv, g, '۱ ساعت و ۳۰ دقیقه', { size: 22, stroke: C.blue, fill: C.blue }), d1 = pill(sv, g, '۱۲۰۰ کیلومتر', { size: 22, stroke: C.or, fill: C.or }), q = pill(sv, g, '۲ ساعت ← چند کیلومتر؟', { size: 24, stroke: C.red, fill: C.red });
    return function (u, sp, W) {
      if (cl1 && cl1.set) cl1.set(u);
      op(road, W(0, .05)); var a = W(0, .1, 2.2); tr(pl, lerp(-80, 560, a), 250 - Math.sin(a * 3) * 10, .9); op(pl, 1);
      pop(t1.g, 260, 370, W(0, .35)); pop(d1.g, 520, 370, W(0, .45)); pop(q.g, 380, 435, W(0, .7));
    };
  });
  reg('pt', 3, function (sv, st) {
    var g = G(sv);
    var t = table(sv, g, 380, 40, ['', 'زمان (دقیقه)', 'مسافت (کیلومتر)'], [['اوّل', ['۹۰', 0, .2], ['۱۲۰۰', 0, .3]], ['قدم وسط', ['۳۰', 1, .35, C.green], ['۴۰۰', 1, .45, C.green]], ['دوم', ['۱۲۰', 0, .7], st >= 2 ? ['۱۶۰۰', 2, .6, C.green] : ['؟', 0, .75, C.red]]], { cw: [150, 180, 200], rh: 70 });
    var notes = [txt(g, 0, 0, '÷۳', { size: 28, fill: C.blue, ltr: true }), txt(g, 0, 0, '×۴', { size: 28, fill: C.green, ltr: true })];
    var mm = txt(g, 0, 0, '۱ ساعت و ۳۰ دقیقه = ۹۰ دقیقه   •   ۲ ساعت = ۱۲۰ دقیقه', { size: 22, fill: C.ink }), bs = burst(g, 12);
    return function (u, sp, W) {
      t.set(W, W(0, 0, .4));
      pop(notes[0], 90, 180, W(1, .25)); pop(notes[1], 90, 250, W(2, .3));
      pop(mm, 380, 400, W(0, .5));
      if (st === 2) bs.set(260, 215, cl((u - .7 * sp) / 1.2));
    };
  });

  /* شیرچای */
  function glass(g, col, x, y) {
    var c = G(g); S(c, 'path', { d: 'M-20 -36 L20 -36 L16 34 Q15 40 8 40 L-8 40 Q-15 40 -16 34 Z', fill: '#fff', stroke: '#90a4ae', 'stroke-width': 2.5 });
    S(c, 'path', { d: 'M-18 -18 L18 -18 L15.5 33 Q15 38 8 38 L-8 38 Q-15 38 -15.5 33 Z', fill: col }); tr(c, x, y); return c;
  }
  reg('mt', 4, function (sv, st) {
    var g = G(sv), gl = [], i;
    for (i = 0; i < 3; i++) gl.push(glass(g, '#fafafa', 200 + i * 52, 120));
    for (i = 0; i < 5; i++) gl.push(glass(g, '#a1582c', 400 + i * 52, 120));
    var lb = [txt(g, 0, 0, 'شیر ۳', { size: 22, fill: '#607d8b' }), txt(g, 0, 0, 'چای ۵', { size: 22, fill: '#8d4a22' })];
    var A1 = propEq(sv, g, { L: [3, 5], R: [12, ''], unk: 'Rd', ans: 20, k: '×۴', at0: st <= 1 ? 0 : -1, at1: 1, at2: 1, at3: 1, size: 54, y: 330 });
    var B1 = propEq(sv, g, { L: [3, 5], R: ['', 15], unk: 'Rn', ans: 9, k: '×۳', at0: 2, at1: 3, at2: 3, at3: 3, size: 54, y: 330 });
    var la = [txt(g, 0, 0, 'شیر', { size: 20, fill: '#607d8b' }), txt(g, 0, 0, 'چای', { size: 20, fill: '#8d4a22' })];
    return function (u, sp, W) {
      gl.forEach(function (c, k) { pop(c, k < 3 ? 200 + k * 52 : 400 + (k - 3) * 52, 120, W(0, .05 + k * .03)); });
      pop(lb[0], 252, 190, W(0, .2)); pop(lb[1], 504, 190, W(0, .3));
      op(A1.g, st <= 1 ? 1 : 0); op(B1.g, st >= 2 ? 1 : 0);
      if (st <= 1) A1(u, W, sp); else B1(u, W, sp);
      pop(la[0], 150, 295, W(0, .3)); pop(la[1], 150, 370, W(0, .35));
    };
  });

  /* بتن */
  function bucket(g, col, x, y) { var c = G(g); S(c, 'path', { d: 'M-18 -16 L18 -16 L14 18 L-14 18 Z', fill: col, stroke: '#455a64', 'stroke-width': 2.5 }); S(c, 'path', { d: 'M-18 -16 Q0 -38 18 -16', fill: 'none', stroke: '#455a64', 'stroke-width': 2.5 }); tr(c, x, y); return c; }
  reg('cn', 2, function (sv, st) {
    var g = G(sv), bk = [], i;
    for (i = 0; i < 7; i++) bk.push(bucket(g, '#e6c27a', 150 + i * 48, 110));
    for (i = 0; i < 2; i++) bk.push(bucket(g, '#9e9e9e', 530 + i * 48, 110));
    var lb = [txt(g, 0, 0, 'ماسه ۷', { size: 22, fill: '#a0742a' }), txt(g, 0, 0, 'سیمان ۲', { size: 22, fill: '#616161' })];
    var br = brace(g, 130, 574, 145, 'مخلوط: ۷ + ۲ = ۹', C.green);
    var fr = row(g, 380, 330, [[7, 9]], { size: 72 }), fl = [txt(g, 0, 0, 'ماسه', { size: 20, fill: '#a0742a' }), txt(g, 0, 0, 'مخلوط', { size: 20, fill: C.green })], bs = burst(g, 12);
    return function (u, sp, W) {
      bk.forEach(function (c, k) { pop(c, k < 7 ? 150 + k * 48 : 530 + (k - 7) * 48, 110, W(0, .05 + k * .03)); });
      pop(lb[0], 294, 60, W(0, .3)); pop(lb[1], 554, 60, W(0, .4)); op(br, W(1, .1));
      pop(fr[0].g, 380, 330, W(1, .55)); pop(fl[0], 270, 290, W(1, .6)); pop(fl[1], 270, 372, W(1, .65));
      if (st === 1) bs.set(380, 330, cl((u - .7 * sp) / 1.2));
    };
  });
  reg('ct', 3, function (sv, st) {
    var g = G(sv), t = table(sv, g, 380, 30, ['', 'دستور', 'در ۱۸۹ پیمانه'], [['ماسه', '۷', st >= 1 ? ['۱۴۷', 1, .45, C.green] : ['□', 99]], ['سیمان', '۲', st >= 1 ? ['۴۲', 1, .8, C.green] : ['○', 99]], ['مخلوط', ['۹', 0, .1, C.green], ['۱۸۹', 0, .3]]], { cw: [150, 140, 200], rh: 66 });
    var k = txt(g, 0, 0, '۹ × ۲۱ = ۱۸۹', { size: 30, fill: C.green, ltr: true }), s = txt(g, 0, 0, '۱۴۷ + ۴۲ = ۱۸۹', { size: 30, fill: C.green, ltr: true }), m = mark(g, true, 28), bs = burst(g, 12);
    return function (u, sp, W) { t.set(W, W(0, 0, .4)); pop(k, 380, 330, W(1, .15)); pop(s, 380, 400, W(2, .3)); pop(m, 590, 400, W(2, .7)); if (st === 2) bs.set(590, 400, cl((u - .75 * sp) / 1.2)); };
  });

  /* کتاب‌های زهره و نسرین */
  stripScene('bk', { n: 4, a: 3, b: 5, labA: 'نسرین', labB: 'زهره', diffAt: 1, diffLab: '۲ قسمت = ۱۲ کتاب', val: '۶', valAt: 2, extra: 'زهره ۵ × ۶ = ۳۰   •   نسرین ۳ × ۶ = ۱۸', chk: '۳۰ − ۱۸ = ۱۲', chkAt: 3 });

  /* تمرین ۷ */
  reg('t7', 3, function (sv, st) {
    var g = G(sv), t = table(sv, g, 380, 52, ['', 'مداد', 'قیمت (هزار تومان)'], [['خرید ۱', ['۲', 0, .2], ['۷', 0, .3]], ['خرید ۲', st >= 1 ? ['۶', 1, .5] : ['', 99], st >= 2 ? ['۲۱', 2, .5, C.green] : (st >= 1 ? ['؟', 1, .6, C.red] : ['', 99])]], { cw: [120, 160, 200], rh: 56 });
    var note = pill(sv, g, 'جدول کتاب: ۲ و ۷', { size: 22, stroke: C.pink, fill: C.pink });
    var eq = propEq(sv, g, { L: [2, 7], R: [6, ''], unk: 'Rd', ans: 21, k: '×۳', at0: 2, at1: 2, at2: 2, at3: 2, size: 42, y: 345 });
    return function (u, sp, W) { t.set(W, W(0, 0, .4)); pop(note.g, 380, 26, W(0, .1) * (st === 0 ? 1 : 0)); op(eq.g, st === 2 ? 1 : 0); if (st === 2) eq(u, W, sp); };
  });

  /* ═════════════════════════ بازی‌ها ═════════════════════════ */
  function fh(n, d, cls) { return '<span class="mf' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function H(root, html) { root.innerHTML = html; return function (s) { return root.querySelector(s); }; }
  function opts(box, list, onPick) {
    box.innerHTML = ''; var bs = [];
    list.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-chip mopt'; b.innerHTML = o.h; b.onclick = function () { onPick(o, b, bs); }; box.appendChild(b); bs.push(b); });
    return bs;
  }
  function shake(b) { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }
  function prog($, k, n) { $('.mg-prog').innerHTML = '<span style="width:' + (100 * k / n) + '%"></span>'; }
  function pad($, onKey) {
    var p = $('.mg-pad'); p.innerHTML = '';
    '7894561230'.split('').concat(['⌫', '✓']).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-btn ' + (c === '✓' ? 'green' : 'ghost'); b.textContent = /\d/.test(c) ? FA(c) : c; b.onclick = function () { onKey(c); }; p.appendChild(b); });
  }
  var SHELL = '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><div class="mg-eq"></div><div class="mg-hint"></div><div class="mg-opts"></div><div class="mg-pad"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>';
  var GOOD = ['عالی!', 'درست است!', 'همین است!', 'خیلی خوب!'];

  /* ۱) جای خالی تناسب — کار در کلاس ۱ و تمرین ۲ و نمونه‌های تازه */
  var MISS = [
    { L: [7, 13], R: [null, 65], ans: 35, k: '×۵', src: 'کار در کلاس ۱' }, { L: [15, 40], R: [null, 8], ans: 3, k: '÷۵', src: 'کار در کلاس ۱' }, { L: [354, 210], R: [118, null], ans: 70, k: '÷۳', src: 'کار در کلاس ۱' },
    { L: [63, 36], R: [7, null], ans: 4, k: '÷۹', src: 'تمرین ۲' }, { L: [6, 1], R: [null, 2], ans: 12, k: '×۲', src: 'تمرین ۲' }, { L: [16, 24], R: [2, null], ans: 3, k: '÷۸', src: 'تمرین ۲' }, { L: [20, 25], R: [null, 100], ans: 80, k: '×۴', src: 'تمرین ۲' },
    { L: [3, 8], R: [null, 40], ans: 15, k: '×۵', src: 'نمونهٔ تازه' }, { L: [45, 60], R: [3, null], ans: 4, k: '÷۱۵', src: 'نمونهٔ تازه' }, { L: [9, 4], R: [null, 28], ans: 63, k: '×۷', src: 'نمونهٔ تازه' }
  ];
  function gMiss(root, G2) {
    var st;
    function start() {
      st = { k: 0, mis: 0 };
      var $ = H(root, SHELL); $('[data-again]').onclick = start; $('.mg-q').textContent = 'عدد جای خالی را بنویس تا دو نسبت مساوی شوند.';
      round($);
    }
    function round($) {
      var q = MISS[st.k], mi = q.R[0] == null ? 0 : 1, val = '', tries = 0;
      prog($, st.k, MISS.length);
      function draw(done) {
        var box = '<span class="mg-box' + (done ? ' ok' : '') + '">' + (val ? FA(val) : '؟') + '</span>';
        $('.mg-eq').innerHTML = '<small>' + G2.esc(q.src) + '</small>' + fh(FA(q.L[0]), FA(q.L[1]), 'big') + '<em>=</em>' + fh(mi === 0 ? box : FA(q.R[0]), mi === 1 ? box : FA(q.R[1]), 'big');
      }
      draw(); $('.mg-hint').textContent = ''; $('.ol-msg').textContent = '';
      pad($, function (c) {
        var m = $('.ol-msg');
        if (/\d/.test(c)) { if (val.length < 4) val += c; draw(); return; }
        if (c === '⌫') { val = val.slice(0, -1); draw(); return; }
        if (!val) return;
        tries++; var ok = +val === q.ans;
        G2.answer({ id: 'm' + st.k, q: q.L.join('/') + ' = ' + (q.R[0] == null ? '?' : q.R[0]) + '/' + (q.R[1] == null ? '?' : q.R[1]), ans: val, correct: String(q.ans), ok: ok, attempts: tries });
        if (ok) {
          draw(true); m.className = 'ol-msg ok'; m.textContent = GOOD[st.k % 4] + ' صورت و مخرج هر دو ' + q.k + ' شدند.'; $('.mg-hint').textContent = '';
          st.k++; setTimeout(function () { if (st.k < MISS.length) round($); else { prog($, 1, 1); m.textContent = 'همهٔ جاهای خالی را درست پر کردی!'; G2.done(G2.starsFor(st.mis), MISS.length, MISS.length); } }, 1400);
        } else {
          st.mis++; val = ''; draw(); m.className = 'ol-msg no'; m.textContent = 'دوباره امتحان کن.';
          var kn = 1 - mi; $('.mg-hint').textContent = 'راهنما: ' + FA(q.L[kn]) + ' چه شده تا ' + FA(q.R[kn]) + ' شود؟' + (tries > 1 ? ' (' + q.k + ')' : '');
        }
      });
    }
    start();
  }

  /* ۲) متناسب‌اند؟ — تمرین ۱ و نمونه‌های تازه */
  var TF = [
    { t: 'الف) آرد و شکر', a: '۱۲ کیلو آرد، ۳ کیلو شکر', b: '۷۲ کیلو آرد، ۱۸ کیلو شکر', ok: true, why: 'هر دو عدد ×۶ شده‌اند.' },
    { t: 'ب) مسافت و زمان', a: '۳۲۰ متر در ۸ دقیقه', b: '۱۸۰ متر در ۶ دقیقه', ok: false, why: 'اوّلی در هر دقیقه ۴۰ متر، دومی ۳۰ متر.' },
    { t: 'پ) معلّم و دانش‌آموز', a: '۲ معلّم، ۲۴ دانش‌آموز', b: '۶ معلّم، ۷۲ دانش‌آموز', ok: true, why: 'هر دو عدد ×۳ شده‌اند.' },
    { t: 'نمونهٔ تازه', a: '۴ دفتر، ۱۲۰۰۰ تومان', b: '۱۰ دفتر، ۳۰۰۰۰ تومان', ok: true, why: 'هر دفتر ۳۰۰۰ تومان است.' },
    { t: 'نمونهٔ تازه', a: '۵ لیوان آب، ۲ لیوان آبلیمو', b: '۱۰ لیوان آب، ۶ لیوان آبلیمو', ok: false, why: 'آب ×۲ شده ولی آبلیمو ×۳.' },
    { t: 'نمونهٔ تازه', a: '۳ ساعت، ۱۸۰ کیلومتر', b: '۵ ساعت، ۳۰۰ کیلومتر', ok: true, why: 'در هر ساعت ۶۰ کیلومتر.' },
    { t: 'نمونهٔ تازه', a: '۸ کارگر، ۴۰ متر دیوار', b: '۴ کارگر، ۱۰ متر دیوار', ok: false, why: 'کارگرها ÷۲ شده ولی دیوار ÷۴.' }
  ];
  function gTF(root, G2) {
    var ord, st;
    function start() {
      ord = TF.slice(0, 3).concat(G2.shuffle(TF.slice(3))); st = { k: 0, mis: 0 };
      var $ = H(root, SHELL); $('[data-again]').onclick = start; $('.mg-q').textContent = 'این دو مقدار متناسب‌اند یا نه؟';
      round($);
    }
    function round($) {
      var q = ord[st.k], tries = 0;
      prog($, st.k, ord.length);
      $('.mg-eq').innerHTML = '<small>' + G2.esc(q.t) + '</small><div class="mg-pair"><span class="mg-tag">اوّل</span>' + G2.esc(q.a) + '</div><div class="mg-pair"><span class="mg-tag">دوم</span>' + G2.esc(q.b) + '</div>';
      $('.ol-msg').textContent = ''; $('.mg-hint').textContent = '';
      opts($('.mg-opts'), [{ h: '✓ متناسب‌اند', ok: q.ok }, { h: '✗ متناسب نیستند', ok: !q.ok }], function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'tf' + st.k, q: q.a + ' / ' + q.b, ans: b.textContent, correct: q.ok ? 'متناسب‌اند' : 'متناسب نیستند', ok: o.ok, attempts: tries });
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok'; m.textContent = GOOD[st.k % 4] + ' ' + q.why;
          st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { prog($, 1, 1); $('.mg-opts').innerHTML = ''; m.textContent = 'همه را درست تشخیص دادی!'; G2.done(G2.starsFor(st.mis), ord.length, ord.length); } }, 1900);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'ببین هر دو عدد در یک عدد ضرب شده‌اند یا نه.'; }
      });
    }
    start();
  }

  /* ۳ و ۴) مسئله‌های چندقدمی با صفحه‌کلید */
  function gWord(LIST, title) {
    return function (root, G2) {
      var st;
      function start() {
        st = { k: 0, s: 0, mis: 0 };
        var $ = H(root, SHELL); $('[data-again]').onclick = start; round($);
      }
      function round($) {
        var P = LIST[st.k], step = P.steps[st.s], val = '', tries = 0, total = 0, done = 0;
        LIST.forEach(function (p, i) { total += p.steps.length; if (i < st.k) done += p.steps.length; });
        prog($, done + st.s, total);
        $('.mg-q').textContent = P.q;
        function draw(ok) {
          var prev = P.steps.slice(0, st.s).map(function (s) { return '<div class="mg-pair" style="font-size:18px;padding:6px 12px;flex-direction:row;flex-wrap:wrap;justify-content:center;gap:8px">' + G2.esc(s[0]) + ' <b style="color:#1d7a45">' + FA(s[1]) + (s[3] ? ' ' + G2.esc(s[3]) : '') + '</b></div>'; }).join('');
          $('.mg-eq').innerHTML = prev + '<div class="mg-pair" style="font-size:20px;flex-direction:row;flex-wrap:wrap;justify-content:center;gap:10px">' + G2.esc(step[0]) + ' <span class="mg-box' + (ok ? ' ok' : '') + '">' + (val ? FA(val) : '؟') + '</span>' + (step[3] ? ' ' + G2.esc(step[3]) : '') + '</div>';
        }
        draw(); $('.mg-hint').textContent = ''; $('.ol-msg').textContent = '';
        pad($, function (c) {
          var m = $('.ol-msg');
          if (/\d/.test(c)) { if (val.length < 7) val += c; draw(); return; }
          if (c === '⌫') { val = val.slice(0, -1); draw(); return; }
          if (!val) return;
          tries++; var ok = +val === step[1];
          G2.answer({ id: title + st.k + '-' + st.s, q: P.q + ' — ' + step[0], ans: val, correct: String(step[1]), ok: ok, attempts: tries });
          if (ok) {
            draw(true); m.className = 'ol-msg ok'; m.textContent = GOOD[(st.k + st.s) % 4]; $('.mg-hint').textContent = '';
            st.s++; if (st.s >= P.steps.length) { st.s = 0; st.k++; }
            setTimeout(function () {
              if (st.k < LIST.length) round($);
              else { prog($, 1, 1); m.textContent = 'همهٔ مسئله‌ها را حل کردی!'; G2.done(G2.starsFor(st.mis), LIST.length, LIST.length); }
            }, st.s === 0 ? 1700 : 1000);
          } else { st.mis++; val = ''; draw(); m.className = 'ol-msg no'; m.textContent = 'دوباره امتحان کن.'; $('.mg-hint').textContent = 'راهنما: ' + step[2]; }
        });
      }
      start();
    };
  }
  /* هر قدم: [پرسش، جواب، راهنما، واحد] */
  var SHARE = [
    { q: 'بهنام ۳ روز و مراد ۵ روز کار کردند و روی هم ۴۰۰۰۰۰ تومان گرفتند. (فعّالیت ص ۹۰)', steps: [['روی هم چند روز؟', 8, '۳ + ۵', 'روز'], ['مزد یک روز؟', 50000, '۴۰۰۰۰۰ ÷ ۸', 'تومان'], ['سهم بهنام؟', 150000, '۳ × ۵۰۰۰۰', 'تومان'], ['سهم مراد؟', 250000, '۵ × ۵۰۰۰۰', 'تومان']] },
    { q: 'نسبت دو زاویه ۳ به ۵ است و اختلافشان ۱۰ درجه است. (فعّالیت ص ۹۰)', steps: [['اختلاف چند قسمت است؟', 2, '۵ − ۳', 'قسمت'], ['هر قسمت چند درجه؟', 5, '۱۰ ÷ ۲', 'درجه'], ['زاویهٔ کوچک‌تر؟', 15, '۳ × ۵', 'درجه'], ['زاویهٔ بزرگ‌تر؟', 25, '۵ × ۵', 'درجه']] },
    { q: 'محیط مستطیلی ۲۴۰ متر و نسبت طول به عرض ۵ به ۳ است. (کار در کلاس ص ۹۱)', steps: [['طول + عرض؟', 120, 'نصف محیط: ۲۴۰ ÷ ۲', 'متر'], ['هر قسمت چند متر؟', 15, '۱۲۰ ÷ ۸', 'متر'], ['طول؟', 75, '۵ × ۱۵', 'متر'], ['عرض؟', 45, '۳ × ۱۵', 'متر'], ['مساحت؟', 3375, '۷۵ × ۴۵', 'متر مربع']] },
    { q: 'زهره ۱۲ کتاب بیشتر از نسرین دارد و نسبت کتاب‌هایشان ۵ به ۳ است. (تمرین ۶)', steps: [['هر قسمت چند کتاب؟', 6, '۱۲ ÷ (۵ − ۳)', 'کتاب'], ['کتاب‌های زهره؟', 30, '۵ × ۶', 'کتاب'], ['کتاب‌های نسرین؟', 18, '۳ × ۶', 'کتاب']] },
    { q: 'نمونهٔ تازه: ۶۰ گردو را به نسبت ۲ به ۳ بین علی و سارا تقسیم می‌کنیم.', steps: [['روی هم چند قسمت؟', 5, '۲ + ۳', 'قسمت'], ['هر قسمت چند گردو؟', 12, '۶۰ ÷ ۵', 'گردو'], ['سهم سارا؟', 36, '۳ × ۱۲', 'گردو']] }
  ];
  var WORD = [
    { q: 'هواپیمایی ۱۲۰۰ کیلومتر را در ۱ ساعت و ۳۰ دقیقه می‌پیماید. (تمرین ۳)', steps: [['۱ ساعت و ۳۰ دقیقه چند دقیقه است؟', 90, '۶۰ + ۳۰', 'دقیقه'], ['در ۳۰ دقیقه چند کیلومتر؟', 400, '۱۲۰۰ ÷ ۳', 'کیلومتر'], ['در ۲ ساعت (۱۲۰ دقیقه) چند کیلومتر؟', 1600, '۴ × ۴۰۰', 'کیلومتر']] },
    { q: 'شیر و چای به نسبت ۳ به ۵ است. (تمرین ۴)', steps: [['با ۱۲ لیوان شیر، چند لیوان چای؟', 20, '۳ × ۴ = ۱۲، پس ۵ × ۴', 'لیوان'], ['با ۱۵ لیوان چای، چند لیوان شیر؟', 9, '۵ × ۳ = ۱۵، پس ۳ × ۳', 'لیوان']] },
    { q: '۷ پیمانه ماسه با ۲ پیمانه سیمان مخلوط می‌شود. (تمرین ۵)', steps: [['مخلوط چند پیمانه است؟', 9, '۷ + ۲', 'پیمانه'], ['در ۱۸۹ پیمانه مخلوط، چند پیمانه ماسه؟', 147, '۹ × ۲۱ = ۱۸۹، پس ۷ × ۲۱', 'پیمانه'], ['و چند پیمانه سیمان؟', 42, '۲ × ۲۱', 'پیمانه']] },
    { q: '۲ مداد ۷ هزار تومان است. (تمرین ۷ — نمونه)', steps: [['۶ مداد چند هزار تومان؟', 21, '۲ × ۳ = ۶، پس ۷ × ۳', 'هزار تومان']] },
    { q: 'نمونهٔ تازه: ۴ کیلو سیب ۱۰۰۰۰۰ تومان است.', steps: [['۱ کیلو چند تومان؟', 25000, '۱۰۰۰۰۰ ÷ ۴', 'تومان'], ['۱۰ کیلو چند تومان؟', 250000, '۱۰ × ۲۵۰۰۰', 'تومان']] }
  ];

  OLOOM.lesson({
    scenes: {},
    anims: A,
    bg: bg,
    games: [
      { id: 'miss', tab: '🔢 جای خالی', title: 'بازی «جای خالی تناسب» (کار در کلاس ۱ و تمرین ۲)', intro: 'با صفحه‌کلید، عددی بنویس که دو نسبت مساوی شوند.', mount: gMiss },
      { id: 'tf', tab: '⚖️ متناسب‌اند؟', title: 'بازی «متناسب‌اند؟» (تمرین ۱)', intro: 'دو مقدار را مقایسه کن و بگو متناسب‌اند یا نه.', mount: gTF },
      { id: 'share', tab: '🧩 قسمت‌ها', title: 'بازی «مجموع و اختلاف قسمت‌ها» (فعّالیت، کار در کلاس ۳، تمرین ۶)', intro: 'قدم‌به‌قدم: اوّل قسمت‌ها، بعد اندازهٔ هر قسمت، بعد جواب.', mount: gWord(SHARE, 's') },
      { id: 'word', tab: '✈️ مسئله‌ها', title: 'بازی «مسئله‌های تناسب» (تمرین ۳، ۴، ۵ و ۷)', intro: 'مسئله را قدم‌به‌قدم حل کن و جواب هر قدم را بنویس.', mount: gWord(WORD, 'w') }
    ]
  });
})();
