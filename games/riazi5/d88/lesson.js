/* ریاضی پنجم — فصل ۳، درس «تناسب» (صفحه‌های ۸۸ تا ۹۰، تا سؤال ۲ کار در کلاس صفحهٔ ۹۰)
   متن صفحه‌ها و فیلم در data.js است؛ این‌جا پویانمایی‌های فیلم و بازی‌های برنامه. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var F = K.fx, seg = F.seg, back = F.back;
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var eio = function (x) { x = cl(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  var uid = 0;
  var PUR = '#5e35b1', PURD = '#4527a0', ORA = '#ef6c00', GRN = '#2e7d32', RED = '#d32f2f', INK = '#1f2a44';
  var COL = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a'];
  var CHALK = '#fbfbf2', CHY = '#ffe082', CHP = '#f8bbd0', CHG = '#b9f6ca';

  /* ───── HTML: کسر روی هم با $…$ و {a/b} ───── */
  function MXH(v) {
    return esc(v).replace(/\$([^$]+)\$/g, function (_, m) {
      return '<span class="mx" dir="ltr">' + m.replace(/[\u200e\u200f]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, function (_, a, b) { return '<span class="mf"><b>' + a + '</b><i>' + b + '</i></span>'; }) + '</span>';
    });
  }
  function MXT(v) { return String(v == null ? '' : v).replace(/\$([^$]+)\$/g, function (_, m) { return m.replace(/[\u200e\u200f]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '$1/$2'); }); }
  function fr(a, b) { return '$\u200e{' + FA(a) + '/' + FA(b) + '}$'; }

  /* ───── پرسش چندگزینه‌ای کوچک داخل بازی‌ها: opts[0] جواب درست است ───── */
  function ask(root, G, o, cb) {
    var box = G.el('div', 'ol-ask', root), tries = 0, picked = [];
    box.innerHTML = '<div class="qq"></div><div class="ol-opts" role="group"></div><div class="ol-msg" aria-live="polite"></div>';
    box.querySelector('.qq').innerHTML = MXH(o.q);
    var bx = box.querySelector('.ol-opts'), msg = box.querySelector('.ol-msg'), done = false;
    G.shuffle(o.opts.map(function (t, i) { return [t, i === 0]; })).forEach(function (p) {
      var b = G.el('button', 'ol-opt', bx); b.type = 'button'; b.innerHTML = MXH(p[0]);
      b.onclick = function () {
        if (done || b.classList.contains('no')) return;
        picked.push(MXT(p[0]));
        G.answer({ id: o.id, q: MXT(o.q), ans: picked.join(' ← '), correct: MXT(o.opts[0]), ok: p[1], attempts: tries + 1 });
        if (p[1]) {
          done = true; b.classList.add('ok'); msg.className = 'ol-msg ok'; msg.innerHTML = MXH(o.why || 'آفرین! درست است.');
          cb && cb(tries === 0, tries);
        } else { tries++; b.classList.add('no'); msg.className = 'ol-msg no'; msg.innerHTML = MXH(o.hint || 'نه، دوباره فکر کن.'); }
      };
    });
    try { box.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
    return box;
  }
  function asks(root, G, list, cb, m) {
    m = m || 0;
    if (!list.length) { cb(m); return; }
    ask(root, G, list[0], function (ok) { asks(root, G, list.slice(1), cb, m + (ok ? 0 : 1)); });
  }
  function svgEl(parent, w, h, label) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } else s.setAttribute('aria-hidden', 'true');
    parent.appendChild(s); return s;
  }
  function slider(parent, G, o) {
    var w = G.el('div', 'ol-rng', parent), id = 'olr' + (++uid);
    w.innerHTML = '<label for="' + id + '">' + esc(o.label) + '</label><input type="range" id="' + id + '" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.value + '"><output for="' + id + '"></output>';
    var inp = w.querySelector('input'), out = w.querySelector('output');
    function upd() { var v = +inp.value; out.textContent = o.fmt ? o.fmt(v) : FA(v); inp.setAttribute('aria-valuetext', out.textContent); o.on && o.on(v); }
    inp.addEventListener('input', upd); upd();
    return inp;
  }
  function again(root, G, fn) { var c = G.el('div', 'ol-center', root); var b = G.el('button', 'ol-btn ghost', c, 'از اول'); b.type = 'button'; b.onclick = fn; }
  function btn(root, G, t, fn, cls) { var c = G.el('div', 'ol-center', root), b = G.el('button', 'ol-btn ' + (cls || ''), c, t); b.type = 'button'; b.onclick = function () { c.remove(); fn(); }; return b; }

  /* ───── SVG ───── */
  function txt(g, x, y, s, o) {
    o = o || {}; var t = S(g, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', direction: o.ltr ? 'ltr' : 'rtl', 'font-size': o.size || 18, 'font-weight': o.weight || 900, fill: o.fill || INK, 'font-family': 'Vazirmatn, Tahoma, sans-serif' });
    if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 4); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    if (o.ltr) t.setAttribute('unicode-bidi', 'plaintext');
    t.textContent = s; return t;
  }
  function tr(el, x, y, s, r) { el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + (r ? ' rotate(' + (+r).toFixed(1) + ')' : '') + (s != null && s !== 1 ? ' scale(' + (+s).toFixed(3) + ')' : '')); }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(2)); }
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
  function skyRect(sv, top, bot) { return S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); }
  function sparkles(sv, n, box, col) { var a = []; for (var i = 0; i < n; i++) a.push({ el: F.star(sv, 0, 0, 8 + (i % 3) * 4, col || '#fff59d'), x: box[0] + ((i * 137) % 997) / 997 * box[2], y: box[1] + ((i * 71) % 991) / 991 * box[3], ph: i / n }); return a; }
  function twinkleAll(a, t, k) { a.forEach(function (s) { F.twinkle(s.el, s.x, s.y, t, s.ph, k == null ? 1 : k); if (k === 0) s.el.setAttribute('opacity', 0); }); }
  function pill(sv, s, o) { o = o || {}; return F.pill(sv, 0, 0, s, { size: o.size || 20, fill: o.fill || INK, stroke: o.stroke || '#fff', bg: o.bg || '#fff', filter: o.filter }); }
  function check(sv, ok) { var g = S(sv, 'g', {}); S(g, 'circle', { r: 24, fill: ok ? '#43a047' : '#e53935', stroke: '#fff', 'stroke-width': 4 }); S(g, 'path', { d: ok ? 'M-11 0 L-3 9 L12 -9' : 'M-9 -9 L9 9 M9 -9 L-9 9', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); return g; }

  /* کسر روی هم (چپ‌به‌راست) با رقم‌های فارسی؛ مرکز = خط کسر */
  function frac(parent, a, b, o) {
    o = o || {}; var s = o.size || 30, g = S(parent, 'g', {}), col = o.fill || INK;
    var la = String(a).length, lb = String(b).length, w = Math.max(la, lb) * s * .58 + s * .45;
    var to = { size: s, fill: col, stroke: o.stroke, sw: o.sw };
    txt(g, 0, -s * .2, typeof a === 'number' ? FA(a) : a, to);
    S(g, 'line', { x1: -w / 2, y1: 0, x2: w / 2, y2: 0, stroke: o.bar || col, 'stroke-width': Math.max(2.5, s * .085), 'stroke-linecap': 'round' });
    txt(g, 0, s * .9, typeof b === 'number' ? FA(b) : b, to);
    g._w = w; return g;
  }
  /* ردیف چپ‌به‌راست: [a,b] = کسر، رشته = نماد */
  function eqRow(parent, items, o) {
    o = o || {}; var s = o.size || 30, g = S(parent, 'g', {}), parts = [], x = 0, gap = s * .22;
    items.forEach(function (it) {
      var pg = S(g, 'g', {}), w;
      if (Array.isArray(it)) { var f = frac(pg, it[0], it[1], { size: s, fill: it[2] || o.fill, bar: o.bar, stroke: o.stroke }); w = f._w; }
      else { var str = String(it).replace(/\d/g, function (d) { return FA(d); }); txt(pg, 0, s * .36, str, { size: s * (o.sym || 1), fill: o.symFill || o.fill || INK, ltr: true, stroke: o.stroke }); w = str.length * s * .5 + s * .2; }
      parts.push({ g: pg, w: w, x: 0 });
    });
    var tot = parts.reduce(function (a, p) { return a + p.w; }, 0) + gap * (parts.length - 1);
    x = -tot / 2;
    parts.forEach(function (p) { p.x = x + p.w / 2; tr(p.g, p.x, 0); x += p.w + gap; });
    return { g: g, parts: parts, w: tot };
  }
  /* کمان با سرپیکان و برچسب بین دو نقطه (up = بالا) */
  function arcL(parent, x1, x2, y, up, label, col, s) {
    var g = S(parent, 'g', {}), h = up ? -1 : 1, mid = (x1 + x2) / 2, dy = 30 * h;
    col = col || ORA;
    S(g, 'path', { d: 'M' + P(x1, y) + ' Q' + P(mid, y + dy * 1.6) + ' ' + P(x2, y), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' });
    var ang = Math.atan2(-dy * 1.6, x2 - mid);
    S(g, 'path', { d: 'M' + P(x2 - Math.cos(ang + .5) * 13, y - Math.sin(ang + .5) * 13) + ' L' + P(x2, y) + ' L' + P(x2 - Math.cos(ang - .5) * 13, y - Math.sin(ang - .5) * 13), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    var lb = S(g, 'g', {}); tr(lb, mid, y + dy * 1.25);
    S(lb, 'rect', { x: -26, y: -17, width: 52, height: 32, rx: 16, fill: col });
    txt(lb, 0, 7, String(label).replace(/\d/g, function (d) { return FA(d); }), { size: s || 19, fill: '#fff', ltr: true });
    return g;
  }
  /* کسر با کمان‌های ×/÷ بالا و پایین: a/b = c/d */
  function eqArcs(parent, a, b, c, d, lab, o) {
    o = o || {}; var s = o.size || 34, g = S(parent, 'g', {});
    var R = eqRow(g, [[a, b], '=', [c, d]], { size: s, fill: o.fill, symFill: o.symFill });
    var x1 = R.parts[0].x + R.parts[0].w * .32, x2 = R.parts[2].x - R.parts[2].w * .32;
    var up = arcL(g, x1, x2, -s * 1.15, true, lab, o.col, o.ls), dn = arcL(g, x1, x2, s * 1.2, false, lab, o.col, o.ls);
    return { g: g, row: R, up: up, dn: dn };
  }
  /* چوب‌کبریت از (0,0) تا (L,0)؛ سر قرمز در انتها */
  function stick(parent, L, o) {
    o = o || {}; var g = S(parent, 'g', {});
    S(g, 'line', { x1: 4, y1: 0, x2: L - 4, y2: 0, stroke: o.edge || '#8d5a2b', 'stroke-width': 9, 'stroke-linecap': 'round' });
    var body = S(g, 'line', { x1: 4, y1: 0, x2: L - 4, y2: 0, stroke: o.wood || '#f4c47f', 'stroke-width': 5.5, 'stroke-linecap': 'round' });
    S(g, 'ellipse', { cx: L - 4, cy: 0, rx: 7.5, ry: 6, fill: '#e53935', stroke: '#8e1b1b', 'stroke-width': 1.6 });
    S(g, 'ellipse', { cx: L - 6, cy: -2, rx: 2.4, ry: 1.6, fill: '#ffcdd2' });
    g._body = body; return g;
  }
  function matchbox(parent, x, y, s) {
    var g = S(parent, 'g', {}); tr(g, x, y, s || 1);
    S(g, 'rect', { x: -40, y: -16, width: 80, height: 32, rx: 5, fill: '#ffca28', stroke: '#e65100', 'stroke-width': 3 });
    S(g, 'rect', { x: -40, y: -16, width: 10, height: 32, fill: '#6d4c41' }); S(g, 'rect', { x: 30, y: -16, width: 10, height: 32, fill: '#6d4c41' });
    S(g, 'circle', { cx: 0, cy: 0, r: 9, fill: '#e53935' }); S(g, 'path', { d: 'M-3 -3 Q0 -12 3 -3 Q6 2 0 5 Q-6 2 -3 -3 Z', fill: '#ffeb3b' });
    return g;
  }
  /* بطری کوچک شیر (۵ لیتر) با پایهٔ y */
  function bottle(parent, x, y, s) {
    var g = S(parent, 'g', {}); tr(g, x, y, s || 1);
    S(g, 'path', { d: 'M-5 -58 H5 V-48 Q10 -42 10 -34 V-6 Q10 0 4 0 H-4 Q-10 0 -10 -6 V-34 Q-10 -42 -5 -48 Z', fill: '#ffffff', stroke: '#90a4ae', 'stroke-width': 2.2 });
    S(g, 'rect', { x: -6.5, y: -64, width: 13, height: 7, rx: 2.5, fill: '#1e88e5' });
    S(g, 'rect', { x: -10, y: -28, width: 20, height: 10, fill: '#42a5f5', opacity: .85 });
    S(g, 'path', { d: 'M-6 -40 V-10', stroke: '#e3f2fd', 'stroke-width': 3, 'stroke-linecap': 'round' });
    return g;
  }
  /* مکعب کلسیم (۶ گرم) */
  function cube(parent, x, y, s) {
    var g = S(parent, 'g', {}); tr(g, x, y, s || 1);
    S(g, 'path', { d: 'M-9 -9 L-3 -15 H13 L7 -9 Z', fill: '#ffffff', stroke: '#7e8ca3', 'stroke-width': 1.5 });
    S(g, 'path', { d: 'M7 -9 L13 -15 V1 L7 7 Z', fill: '#c5cae9', stroke: '#7e8ca3', 'stroke-width': 1.5 });
    S(g, 'rect', { x: -9, y: -9, width: 16, height: 16, fill: '#eef1fb', stroke: '#7e8ca3', 'stroke-width': 1.5 });
    S(g, 'circle', { cx: -2, cy: -2, r: 2.2, fill: '#ffffff' });
    return g;
  }
  /* تختهٔ گچی */
  function board(sv, x, y, w, h) {
    var g = S(sv, 'g', {});
    S(g, 'rect', { x: x - 8, y: y - 8, width: w + 16, height: h + 16, rx: 12, fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]]), filter: F.filt(sv, 'shadow', 4) });
    S(g, 'rect', { x: x, y: y, width: w, height: h, rx: 6, fill: F.grad(sv, [['#2f6b57', 0], ['#1f4f40', 1]]) });
    for (var i = 0; i < 5; i++) S(g, 'ellipse', { cx: x + 30 + (i * 53) % (w - 40), cy: y + 40 + (i * 97) % (h - 60), rx: 40, ry: 12, fill: '#ffffff', opacity: .035 });
    S(g, 'rect', { x: x + w * .25, y: y + h - 2, width: w * .5, height: 8, rx: 3, fill: '#8d6e63' });
    S(g, 'rect', { x: x + w * .3, y: y + h - 6, width: 22, height: 6, rx: 2, fill: '#fff' });
    return g;
  }
  /* جدول راست‌به‌چپ مثل کتاب: ستون عنوان در راست */
  function rtTable(parent, o) {
    var g = S(parent, 'g', {}), ys = [], y = o.top, n = o.n;
    o.rows.forEach(function (r) { ys.push([y, r.h]); y += r.h; });
    var left = o.right - o.lw - n * o.cw;
    S(g, 'rect', { x: left - 5, y: o.top - 5, width: o.right - left + 10, height: y - o.top + 10, rx: 14, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 4, filter: o.shadow === false ? null : o.filter });
    var cells = [];
    o.rows.forEach(function (r, ri) {
      var yy = ys[ri][0], hh = ys[ri][1];
      S(g, 'rect', { x: o.right - o.lw + 1.5, y: yy + 1.5, width: o.lw - 3, height: hh - 3, rx: 7, fill: r.lfill || (r.head ? '#d1c4e9' : '#f8c9b9') });
      if (r.label) { var ln = r.label.split('\n'), lz = r.ls || o.ls || 16; ln.forEach(function (l, li) { txt(g, o.right - o.lw / 2, yy + hh / 2 + lz * .36 + (li - (ln.length - 1) / 2) * lz * 1.35, l, { size: lz, fill: '#4e2a14' }); }); }
      cells.push([]);
      for (var c = 0; c < n; c++) {
        var cx = o.right - o.lw - c * o.cw - o.cw / 2;
        cells[ri].push(S(g, 'rect', { x: cx - o.cw / 2 + 1.5, y: yy + 1.5, width: o.cw - 3, height: hh - 3, rx: 7, fill: r.head ? '#ede7f6' : (r.vfill || '#fde49a') }));
      }
    });
    return {
      g: g, left: left, bottom: y,
      cx: function (c) { return o.right - o.lw - c * o.cw - o.cw / 2; },
      cy: function (r) { return ys[r][0] + ys[r][1] / 2; },
      rowY: function (r) { return ys[r]; }, cell: function (r, c) { return cells[r][c]; },
      put: function (r, c, v, so) {
        so = so || {}; var pg = S(parent, 'g', {}), x = this.cx(c), yy = this.cy(r);
        if (Array.isArray(v)) frac(pg, v[0], v[1], { size: so.size || 19, fill: so.fill || INK });
        else txt(pg, 0, (so.size || 20) * .36, typeof v === 'number' ? FA(v) : v, { size: so.size || 20, fill: so.fill || INK });
        tr(pg, x, yy); return { g: pg, x: x, y: yy };
      }
    };
  }
  /* زمان‌بندی پاپ: t < 0 → از اول دیده می‌شود */
  function Pops() {
    var L = [];
    return {
      add: function (o, t, base) { L.push({ g: o.g, x: o.x, y: o.y, t: t, b: base || 1 }); if (t < 0) F.pop(o.g, o.x, o.y, 1, base || 1); return o; },
      at: function (g, x, y, t, base) { return this.add({ g: g, x: x, y: y }, t, base); },
      run: function (u) { L.forEach(function (p) { if (p.t >= 0) F.pop(p.g, p.x, p.y, cl((u - p.t) / .5), p.b); }); }
    };
  }
  function glowRect(parent, x, y, w, h, col) { return S(parent, 'rect', { x: x, y: y, width: w, height: h, rx: 10, fill: 'none', stroke: col || '#ff9800', 'stroke-width': 5, opacity: 0 }); }
  function pulse(el, u, t0, per) { if (u < t0) { op(el, 0); return; } op(el, .45 + .55 * (.5 + .5 * Math.sin((u - t0) * 2 * Math.PI / (per || 1.1)))); }

  /* ═════════ پس‌زمینهٔ متحرک: کسرها، نمادهای ریاضی، چوب‌کبریت و قطرهٔ شیر ═════════ */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#ce93d8', '#ffe082', '#a5d6a7', '#90caf9', '#f8bbd0'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [], kinds = ['f', '=', 'x', 'st', 'f', 'drop', '÷', 'f2', 'sq'];
    for (var i = 0; i < 14; i++) {
      var g = S(sv, 'g', { opacity: .13 }), k = kinds[i % kinds.length];
      if (k === 'f') frac(g, 6, 5, { size: 34, fill: '#5e35b1' });
      else if (k === 'f2') frac(g, 1, 3, { size: 30, fill: '#ef6c00' });
      else if (k === '=') txt(g, 0, 14, '=', { size: 54, fill: '#1e88e5' });
      else if (k === 'x') txt(g, 0, 14, '×', { size: 50, fill: '#e53935' });
      else if (k === '÷') txt(g, 0, 14, '÷', { size: 50, fill: '#2e7d32' });
      else if (k === 'st') tr(stick(g, 60), -30, 0);
      else if (k === 'drop') S(g, 'path', { d: 'M0 -26 Q18 0 14 10 Q8 24 0 24 Q-8 24 -14 10 Q-18 0 0 -26 Z', fill: '#fff', stroke: '#90caf9', 'stroke-width': 3 });
      else S(g, 'rect', { x: -22, y: -22, width: 44, height: 44, rx: 4, fill: 'none', stroke: '#7e57c2', 'stroke-width': 5 });
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, r: i * 37 });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#ffe082');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1, Math.sin(t * .4 + i) * 20); });
      twinkleAll(st, t, .8);
    };
  }

  /* ═════════ آزمایشگاه شیر و کلسیم: یک صحنهٔ پیوسته در ۱۲ گام (tb0 … tb11) ═════════ */
  function milkLab(sv, S0) {
    skyRect(sv, '#fffaf0', '#eef2ff');
    var PP = Pops(), loops = [];
    var CX = [575, 485, 395, 305];
    board(sv, 20, 38, 222, 466);
    var B = S(sv, 'g', {});
    /* قفسهٔ بطری‌ها و سینی مکعب‌ها */
    S(sv, 'rect', { x: 258, y: 142, width: 366, height: 10, rx: 4, fill: '#a1887f' });
    S(sv, 'rect', { x: 258, y: 200, width: 366, height: 8, rx: 4, fill: '#b0bec5' });
    var head = ['آزمایش ۱', 'آزمایش ۲', S0 >= 6 ? 'قسمت پ' : '…', S0 >= 8 ? 'قسمت ت' : '…'];
    var T = rtTable(sv, { right: 740, top: 236, lw: 120, cw: 90, n: 4, ls: 16, filter: F.filt(sv, 'shadow', 3),
      rows: [{ h: 36, head: true, label: '' }, { h: 46, label: 'کلسیم (گرم)' }, { h: 46, label: 'شیر (لیتر)' }] });
    head.forEach(function (h, c) { txt(sv, T.cx(c), 260, h, { size: 15, fill: PURD }); });
    /* راهنما */
    if (S0 >= 1) {
      var lg = S(sv, 'g', {}); bottle(lg, 652, 132, .8); txt(lg, 700, 112, '= ۵ لیتر', { size: 16, fill: '#1565c0' });
      cube(lg, 652, 190, 1); txt(lg, 702, 194, '= ۶ گرم', { size: 16, fill: '#5e35b1' });
      txt(lg, 690, 74, 'هر بطری و هر مکعب:', { size: 13, fill: '#607d8b' });
      if (S0 === 1) PP.at(lg, 0, 0, 2.2); else PP.at(lg, 0, 0, -1);
    }
    /* مقدارها: [ستون، کلسیم، شیر، گام کلسیم، گام شیر] */
    var V = [[0, 12, 10, 1, 1], [1, 18, 15, 1, 1], [2, 24, 20, 7, 6], [3, 6, 5, 8, 9]];
    V.forEach(function (v) {
      var c = v[0], nB = v[2] / 5, nC = v[1] / 6;
      function when(st, base) { return S0 === st ? base : (S0 > st ? -1 : null); }
      var tc = when(v[3], c === 1 ? 1.6 : .6), tm = when(v[4], c === 1 ? 2.0 : 1.0);
      if (c === 2 && S0 === 7) tc = 4.2; if (c === 3 && S0 === 9) tm = 4.6;
      if (tc != null) PP.add(T.put(1, c, v[1], { size: 22, fill: S0 === v[3] ? '#c62828' : INK }), tc);
      else if (S0 === v[4]) PP.add(T.put(1, c, '؟', { size: 24, fill: ORA }), 1.4);
      if (tm != null) PP.add(T.put(2, c, v[2], { size: 22, fill: S0 === v[4] ? '#1565c0' : INK }), tm);
      else if (S0 === v[3]) PP.add(T.put(2, c, '؟', { size: 24, fill: ORA }), 1.4);
      if (tm != null) for (var i = 0; i < nB; i++) PP.at(bottle(sv, 0, 0, .9), CX[c] + (i - (nB - 1) / 2) * 21, 140, tm < 0 ? -1 : tm + .25 + i * .22);
      if (tc != null) for (var j = 0; j < nC; j++) PP.at(cube(sv, 0, 0, 1), CX[c] + (j - (nC - 1) / 2) * 21, 194, tc < 0 ? -1 : tc + .25 + j * .22);
    });
    /* کارت‌های نسبت */
    var cardT = { 0: S0 === 2 ? 1.2 : -1, 1: S0 === 2 ? 2.6 : -1, 2: S0 === 7 ? 6.2 : -1, 3: S0 === 9 ? 6.4 : -1 }, cardS = { 0: 2, 1: 2, 2: 7, 3: 9 };
    [[12, 10], [18, 15], [24, 20], [6, 5]].forEach(function (f, c) {
      if (S0 < cardS[c]) return;
      var g = S(sv, 'g', {}); S(g, 'rect', { x: -38, y: -40, width: 76, height: 80, rx: 18, fill: '#fff', stroke: '#9575cd', 'stroke-width': 3.5, filter: F.filt(sv, 'shadow', 3) });
      frac(g, f[0], f[1], { size: 25, fill: PURD });
      PP.at(g, CX[c], 432, cardT[c]);
      var simp = (c === 0 && S0 >= 3) || (c === 1 && S0 >= 4) || (S0 >= 11 && c >= 2);
      if (simp) {
        var sg = S(sv, 'g', {}); if (c === 3) tr(check(sg, true), 0, 0, .6); else eqRow(sg, ['=', [6, 5]], { size: 16, fill: GRN });
        var ts = (c === 0 && S0 === 3) ? 5.2 : (c === 1 && S0 === 4) ? 4.6 : (S0 === 11 ? 3 + c * .5 : -1);
        if (S0 === 11 && c < 2) ts = 2 + c * .5;
        PP.at(sg, CX[c], 497, ts);
      }
    });
    if (S0 >= 5) { var eqg = S(sv, 'g', {}); txt(eqg, 0, 12, '=', { size: 38, fill: S0 === 5 ? RED : PUR }); PP.at(eqg, 530, 430, S0 === 5 ? 3.2 : -1); }
    if (S0 === 11) { for (var e = 1; e < 3; e++) { var q = S(sv, 'g', {}); txt(q, 0, 12, '=', { size: 34, fill: GRN }); PP.at(q, CX[e] + 45, 430, 1.4 + e * .4); } }
    /* برجسته کردن ستون */
    var hc = S0 === 6 ? 2 : S0 === 8 ? 3 : S0 === 2 ? -1 : null;
    if (hc != null && hc >= 0) { var gr = glowRect(sv, T.cx(hc) - 46, 232, 92, 140); loops.push(function (u) { pulse(gr, u, .3); }); }
    if (S0 === 10 || S0 === 11) { var gr2 = glowRect(sv, 262, 386, 360, 92, S0 === 11 ? '#43a047' : '#ff9800'); loops.push(function (u) { pulse(gr2, u, .6); }); }
    /* تخته گچی: محتوای هر گام */
    var bx = 131;
    function ch(s, y, t, o) { o = o || {}; var g = S(B, 'g', {}); txt(g, 0, 0, s, { size: o.size || 19, fill: o.fill || CHALK, ltr: o.ltr }); PP.at(g, bx, y, t); return g; }
    function chRow(items, y, t, o) { var g = S(B, 'g', {}); eqRow(g, items, Object.assign({ size: 30, fill: CHALK, symFill: CHY }, o || {})); PP.at(g, bx, y, t); return g; }
    if (S0 === 0) {
      ch('آزمایشگاه', 96, .3, { size: 24, fill: CHY }); ch('صنایع شیر', 130, .6, { size: 24, fill: CHY });
      var fl = S(B, 'g', {}); S(fl, 'path', { d: 'M-16 -60 H16 M-10 -60 V-20 L-40 40 Q-44 50 -32 50 H32 Q44 50 40 40 L10 -20 V-60', fill: 'none', stroke: CHALK, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      S(fl, 'path', { d: 'M-30 26 Q0 16 30 26 L38 42 Q40 46 34 46 H-34 Q-40 46 -38 42 Z', fill: '#ffffff', opacity: .85 });
      var bub = [0, 1, 2].map(function (i) { return S(fl, 'circle', { r: 4 + i, fill: 'none', stroke: CHALK, 'stroke-width': 2 }); });
      PP.at(fl, bx, 250, 1.2);
      loops.push(function (u) { bub.forEach(function (b, i) { var p = (u * .5 + i / 3) % 1; b.setAttribute('cx', (Math.sin(p * 6 + i) * 8).toFixed(1)); b.setAttribute('cy', (30 - p * 110).toFixed(1)); op(b, 1 - p); }); });
      ch('مقدار کلسیم شیر', 370, 2.4); ch('چقدر است؟', 402, 2.7, { fill: CHP, size: 24 });
    } else if (S0 === 1) {
      ch('آزمایش ۱', 110, .5, { fill: CHY }); ch('۱۰ لیتر شیر', 148, .9); ch('۱۲ گرم کلسیم', 184, 1.3, { fill: CHG });
      ch('آزمایش ۲', 270, 2.0, { fill: CHY }); ch('۱۵ لیتر شیر', 308, 2.4); ch('۱۸ گرم کلسیم', 344, 2.8, { fill: CHG });
    } else if (S0 === 2) {
      var wf = S(B, 'g', {}); frac(wf, 'کلسیم', 'شیر', { size: 26, fill: CHALK, bar: CHY }); PP.at(wf, bx, 120, .4);
      ch('نسبت کلسیم به شیر', 70, .2, { size: 17, fill: CHY });
      var a1 = S(B, 'g', {}); frac(a1, 12, 10, { size: 32, fill: CHG }); PP.at(a1, 180, 300, 1.4);
      var a2 = S(B, 'g', {}); frac(a2, 18, 15, { size: 32, fill: CHP }); PP.at(a2, 82, 300, 2.8);
      var l1 = S(B, 'g', {}); txt(l1, 0, 0, 'آزمایش ۱', { size: 15, fill: CHALK }); PP.at(l1, 180, 370, 1.6);
      var l2 = S(B, 'g', {}); txt(l2, 0, 0, 'آزمایش ۲', { size: 15, fill: CHALK }); PP.at(l2, 82, 370, 3);
    } else if (S0 === 3 || S0 === 4 || S0 === 7 || S0 === 9) {
      var cfg = { 3: [12, 10, 6, 5, '÷2', 'ساده کنیم'], 4: [18, 15, 6, 5, '÷3', 'ساده کنیم'], 7: [12, 10, 24, 20, '×2', 'دو برابر'], 9: [12, 10, 6, 5, '÷2', 'نصف'] }[S0];
      ch(cfg[5], 80, .2, { size: 22, fill: CHY });
      if (S0 === 7) { ch('۱۰ × ۲ = ۲۰', 132, .6, { ltr: true, size: 24 }); ch('۱۲ × ۲ = ۲۴', 176, 2.2, { ltr: true, size: 24, fill: CHG }); }
      if (S0 === 9) { ch('۱۲ ÷ ۲ = ۶', 132, .6, { ltr: true, size: 24, fill: CHG }); ch('۱۰ ÷ ۲ = ۵', 176, 2.4, { ltr: true, size: 24 }); }
      var ea = S(B, 'g', {}), E = eqArcs(ea, cfg[0], cfg[1], cfg[2], cfg[3], cfg[4], { size: 36, fill: CHALK, symFill: CHY, col: '#ff8a65' });
      var yy = S0 === 7 || S0 === 9 ? 330 : 270, tb = S0 === 7 || S0 === 9 ? 3.6 : .8;
      tr(ea, bx, yy);
      op(E.row.parts[2].g, 0); op(E.up, 0); op(E.dn, 0); op(E.row.parts[1].g, 0); op(E.row.parts[0].g, 0);
      loops.push(function (u) {
        op(E.row.parts[0].g, (u - tb) / .4); op(E.up, (u - tb - .9) / .4); op(E.dn, (u - tb - 1.5) / .4); op(E.row.parts[1].g, (u - tb - 2.1) / .4);
        F.pop(E.row.parts[2].g, E.row.parts[2].x, 0, cl((u - tb - 2.3) / .5));
      });
      if (S0 === 3 || S0 === 4) ch(S0 === 3 ? 'صورت و مخرج ÷ ۲' : 'صورت و مخرج ÷ ۳', 420, 2.6, { size: 17, fill: CHP });
    } else if (S0 === 5 || S0 === 11) {
      if (S0 === 5) {
        ch('هر دو مساوی', 96, .3, { fill: CHY }); chRow([[6, 5]], 160, .6, { size: 36, fill: CHG });
        chRow([[12, 10], '=', [18, 15]], 290, 1.6, { size: 32 });
        var tg = S(B, 'g', {}); S(tg, 'rect', { x: -70, y: -24, width: 140, height: 46, rx: 23, fill: 'none', stroke: CHY, 'stroke-width': 3, 'stroke-dasharray': '7 5' }); txt(tg, 0, 9, 'برابرند!', { size: 22, fill: CHY }); PP.at(tg, bx, 400, 3);
      } else {
        ch('همه با هم مساوی‌اند', 80, .2, { fill: CHY });
        chRow([[12, 10], '=', [18, 15]], 170, .8, { size: 28 }); chRow([[24, 20], '=', [6, 5]], 280, 1.6, { size: 28 });
        chRow(['=', [6, 5]], 400, 3.4, { size: 36, fill: CHG });
      }
    } else if (S0 === 6 || S0 === 8) {
      ch(S0 === 6 ? '۲۰ لیتر شیر' : '۶ گرم کلسیم', 120, .4, { size: 24, fill: S0 === 6 ? CHALK : CHG });
      ch('↓', 170, .7, { size: 30, fill: CHY });
      ch(S0 === 6 ? 'چند گرم کلسیم؟' : 'چند لیتر شیر؟', 220, 1, { size: 22, fill: CHP });
      var qm = S(B, 'g', {}); txt(qm, 0, 30, '؟', { size: 110, fill: CHY }); PP.at(qm, bx, 340, 1.4);
      loops.push(function (u) { if (u > 1.9) tr(qm, bx, 340 + Math.sin(u * 3) * 6, 1 + .05 * Math.sin(u * 5), Math.sin(u * 2) * 8); });
    } else if (S0 === 10) {
      ch('سه تناسب', 100, .3, { size: 28, fill: CHY }); ch('بنویس!', 140, .6, { size: 24, fill: CHP });
      for (var r = 0; r < 3; r++) { var rg = S(B, 'g', {}); eqRow(rg, [['؟', '؟'], '=', ['؟', '؟']], { size: 26, fill: CHALK, symFill: CHY }); PP.at(rg, bx, 220 + r * 92, 1 + r * .5); }
      var pen = S(B, 'g', {}); S(pen, 'path', { d: 'M0 0 L10 -6 L60 -6 L60 6 L10 6 Z', fill: '#ffb300', stroke: '#e65100', 'stroke-width': 2 }); S(pen, 'path', { d: 'M0 0 L10 -6 L10 6 Z', fill: '#4e342e' });
      loops.push(function (u) { tr(pen, 150 + Math.sin(u * 4) * 20, 220 + ((u * 30) % 200), 1, -30); });
    }
    return function (u) { PP.run(u); loops.forEach(function (f) { f(u); }); };
  }

  /* ═════════ مربّع‌ها: محیط و مساحت (sq0 … sq8) ═════════ */
  function squareLab(sv, S0) {
    skyRect(sv, '#fbf9ff', '#eef7ff');
    var PP = Pops(), loops = [], U = 14, base = 452;
    /* کاغذ شطرنجی */
    var gp = S(sv, 'g', {}); S(gp, 'rect', { x: 12, y: 70, width: 326, height: 420, rx: 16, fill: '#ffffff', stroke: '#c5cae9', 'stroke-width': 3, filter: F.filt(sv, 'shadow', 3) });
    for (var gx = 22; gx < 336; gx += U) S(gp, 'line', { x1: gx, y1: 78, x2: gx, y2: 482, stroke: '#e8eaf6', 'stroke-width': 1 });
    for (var gy = 84; gy < 482; gy += U) S(gp, 'line', { x1: 16, y1: gy, x2: 334, y2: gy, stroke: '#e8eaf6', 'stroke-width': 1 });
    var SQ = [[1, 22 + U * 0], [2, 22 + U * 2], [5, 22 + U * 5], [10, 22 + U * 11]];
    var colr = ['#ef5350', '#ffa726', '#42a5f5', '#7e57c2'];
    SQ.forEach(function (q, i) {
      var s = q[0], x = q[1], w = s * U, y = base - w, g = S(sv, 'g', {});
      var ghost = (i === 3 && S0 < 2);
      var fillT = (i < 2 && S0 >= 3) || (i >= 2 && S0 >= 4), fillNew = (i < 2 && S0 === 3) || (i >= 2 && S0 === 4);
      S(g, 'rect', { x: 0, y: 0, width: w, height: w, fill: ghost ? 'none' : colr[i], opacity: ghost ? 1 : .14, stroke: ghost ? '#9fa8da' : 'none', 'stroke-width': 2.5, 'stroke-dasharray': ghost ? '6 5' : null });
      var cells = [];
      if (fillT) for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) cells.push(S(g, 'rect', { x: c * U + 1.5, y: r * U + 1.5, width: U - 3, height: U - 3, rx: 3, fill: colr[i], opacity: fillNew ? 0 : .55 }));
      var per = (i < 2 && S0 >= 1) || (i >= 2 && S0 >= 2), perNew = (i < 2 && S0 === 1) || (i >= 2 && S0 === 2);
      var border = S(g, 'rect', { x: 0, y: 0, width: w, height: w, fill: 'none', stroke: per ? '#ff6f00' : (ghost ? 'none' : colr[i]), 'stroke-width': per ? 4.5 : 3, 'stroke-linejoin': 'round' });
      var dot = per && perNew ? S(g, 'circle', { r: 6, fill: '#ff6f00', stroke: '#fff', 'stroke-width': 2 }) : null;
      var lab = S(sv, 'g', {}); txt(lab, 0, 0, ghost ? '۱۰ ؟' : FA(s), { size: 15, fill: ghost ? '#9fa8da' : colr[i] });
      tr(lab, x + w / 2, base + 20);
      tr(g, x, y);
      if (S0 === 0 && i < 3) PP.at(g, x, y, .4 + i * .6);
      if (S0 === 2 && i === 3) { var gg = S(sv, 'g', {}); gg.appendChild(g); tr(g, -w / 2, -w / 2); PP.at(gg, x + w / 2, y + w / 2, .3); }
      if (perNew) {
        var tStart = i < 2 ? .8 + i * 2.4 : (i === 2 ? 1.8 : 3.4), L = 4 * w;
        border.setAttribute('stroke-dasharray', L + ' ' + L);
        loops.push(function (u) {
          var p = cl((u - tStart) / 1.6); border.setAttribute('stroke-dashoffset', (L * (1 - p)).toFixed(1));
          var d = p * L, px, py;
          if (d < w) { px = d; py = 0; } else if (d < 2 * w) { px = w; py = d - w; } else if (d < 3 * w) { px = 3 * w - d; py = w; } else { px = 0; py = 4 * w - d; }
          if (dot) { dot.setAttribute('cx', px.toFixed(1)); dot.setAttribute('cy', py.toFixed(1)); op(dot, p > 0 && p < 1 ? 1 : 0); }
        });
      }
      if (fillNew && cells.length) {
        var t0 = i < 2 ? .9 + i * 2.2 : (i === 2 ? 1.4 : 3.6), dur = i === 3 ? 2.6 : (i === 2 ? 1.6 : .8);
        loops.push(function (u) { cells.forEach(function (c, k) { op(c, cl((u - t0 - k / cells.length * dur) / .25) * .55); }); });
      }
    });
    /* فرمول بالای کاغذ */
    if (S0 >= 1) {
      var fm = S(sv, 'g', {}), fs = S0 >= 3 ? 'مساحت = ضلع × ضلع' : 'محیط = ضلع × ۴';
      S(fm, 'rect', { x: -130, y: -22, width: 260, height: 42, rx: 21, fill: S0 >= 3 ? '#7e57c2' : '#ff6f00' });
      txt(fm, 0, 8, fs, { size: 20, fill: '#fff' });
      PP.at(fm, 197, 40, (S0 === 1 || S0 === 3) ? .3 : -1);
    }
    /* جدول‌ها */
    function table(top, title, rowLab, vals, newAt, rat, ratNew, ratVals, okCol) {
      var tt = S(sv, 'g', {}); txt(tt, 0, 0, title, { size: 18, fill: PURD }); tr(tt, 545, top - 12);
      var T = rtTable(sv, { right: 746, top: top, lw: 112, cw: 72, n: 4, ls: 15, filter: F.filt(sv, 'shadow', 3),
        rows: [{ h: 38, label: 'اندازهٔ ضلع', lfill: '#f8c9b9' }, { h: 38, label: rowLab }].concat(rat ? [{ h: 74, label: 'نسبت ' + rowLab.replace('اندازهٔ ', '') + '\nبه ضلع' }] : []) });
      [1, 2, 5, 10].forEach(function (s, c) { T.put(0, c, s, { size: 20 }); });
      vals.forEach(function (v, c) {
        if (newAt[c] == null) return;
        PP.add(T.put(1, c, v, { size: 20, fill: newAt[c] >= 0 ? '#c62828' : INK }), newAt[c]);
      });
      if (rat) {
        [1, 2, 5, 10].forEach(function (s, c) {
          if (ratVals) {
            var g = S(sv, 'g', {}); eqRow(g, [[vals[c], s], '=', String(ratVals[c])], { size: 16, fill: INK, symFill: okCol });
            PP.at(g, T.cx(c), T.cy(2) - 4, ratNew ? 1 + c * .8 : -1);
          } else PP.add(T.put(2, c, '؟', { size: 22, fill: ORA }), ratNew === false ? -1 : .6 + c * .2);
        });
      }
      return T;
    }
    var pA = [S0 >= 1 ? (S0 === 1 ? 1.8 : -1) : null, S0 >= 1 ? (S0 === 1 ? 4.2 : -1) : null, S0 >= 2 ? (S0 === 2 ? 3.4 : -1) : null, S0 >= 2 ? (S0 === 2 ? 5.0 : -1) : null];
    var aA = [S0 >= 3 ? (S0 === 3 ? 1.8 : -1) : null, S0 >= 3 ? (S0 === 3 ? 4.0 : -1) : null, S0 >= 4 ? (S0 === 4 ? 3.2 : -1) : null, S0 >= 4 ? (S0 === 4 ? 6.4 : -1) : null];
    var T1 = table(84, 'جدول محیط', 'اندازهٔ محیط', [4, 8, 20, 40], pA, S0 >= 5, S0 === 5 ? true : (S0 === 6), S0 >= 6 ? [4, 4, 4, 4] : null, GRN);
    if (S0 === 5) { /* فقط ؟ */ }
    var T2 = table(S0 >= 5 ? 318 : 230, 'جدول مساحت', 'اندازهٔ مساحت', [1, 4, 25, 100], aA, S0 >= 7, S0 === 7 ? true : (S0 === 8), S0 >= 8 ? [1, 2, 5, 10] : null, RED);
    if (S0 >= 6) { var ok = S(sv, 'g', {}); var pk = pill(ok, 'همه ۴ ← برابرند: متناسب', { size: 16, fill: '#fff', bg: '#43a047' }); PP.at(ok, 545, 268, S0 === 6 ? 4.4 : -1); }
    if (S0 >= 8) { var no = S(sv, 'g', {}); pill(no, '۱، ۲، ۵، ۱۰ ← برابر نیستند', { size: 16, fill: '#fff', bg: '#e53935' }); PP.at(no, 545, 500, S0 === 8 ? 4.6 : -1); }
    if (S0 === 5 || S0 === 7) { var gr = glowRect(sv, 344, S0 === 5 ? 160 : 394, 406, 74); loops.push(function (u) { pulse(gr, u, .4); }); }
    var st = sparkles(sv, 6, [30, 90, 330, 300]);
    return function (u) { PP.run(u); loops.forEach(function (f) { f(u); }); twinkleAll(st, u, (S0 === 6) && u > 4.5 ? 1 : 0); };
  }

  /* ═════════ مثلّث‌های چوب‌کبریتی جدا (tri0 … tri6) ═════════ */
  function triLab(sv, S0) {
    skyRect(sv, '#fff8ee', '#f3eeff');
    var PP = Pops(), loops = [], Ls = 64;
    var figX = [635, 440, 185], base = 192;
    var figs = S(sv, 'g', {});
    S(figs, 'rect', { x: 18, y: 26, width: 724, height: 196, rx: 20, fill: '#fffdf7', stroke: '#ffcc80', 'stroke-width': 3 });
    var box = matchbox(figs, 70, 60, .8);
    var sticks = [], n = 0;
    figX.forEach(function (cx, f) {
      var cnt = f + 1, w = cnt * (Ls + 12) - 12, x0 = cx - w / 2;
      var lab = S(figs, 'g', {}); txt(lab, 0, 0, 'شکل ' + FA(cnt), { size: 16, fill: '#8d6e63' }); tr(lab, cx, 212);
      for (var j = 0; j < cnt; j++) {
        var ax = x0 + j * (Ls + 12), A = [ax, base], Bp = [ax + Ls, base], C = [ax + Ls / 2, base - Ls * .866];
        [[A, 0], [Bp, -120], [C, 120]].forEach(function (e) { var g = stick(figs, Ls); sticks.push({ g: g, x: e[0][0], y: e[0][1], r: e[1], f: f, k: n++ }); });
      }
    });
    var cnts = figX.map(function (cx, f) { var g = S(figs, 'g', {}); S(g, 'circle', { r: 18, fill: '#ff7043', stroke: '#fff', 'stroke-width': 3 }); var t = txt(g, 0, 7, FA(3 * (f + 1)), { size: 18, fill: '#fff' }); return { g: g, x: cx + (f + 1) * 33 + 18, y: 70 }; });
    if (S0 === 0) {
      loops.push(function (u) {
        sticks.forEach(function (s) {
          var t0 = .8 + s.k * .42, p = eio((u - t0) / .55);
          var x = lerp(70, s.x, p), y = lerp(60, s.y, p) - Math.sin(p * Math.PI) * 50, r = lerp(-40, s.r, p);
          tr(s.g, x, y, 1, r || 0.01); op(s.g, u > t0 ? 1 : 0);
        });
      });
    } else sticks.forEach(function (s) { tr(s.g, s.x, s.y, 1, s.r || 0.01); });
    if (S0 === 2) {
      loops.push(function (u) {
        sticks.forEach(function (s) { var t0 = .8 + s.f * 2.4 + (s.k - [0, 3, 9][s.f]) * (2 / (3 * (s.f + 1))); s.g._body.setAttribute('stroke', u > t0 && u < t0 + 1.2 ? '#ffee58' : '#f4c47f'); });
      });
      cnts.forEach(function (c, f) { PP.at(c.g, c.x, c.y, 2.6 + f * 2.4); });
    } else if (S0 > 2 && S0 < 6) cnts.forEach(function (c) { PP.at(c.g, c.x, c.y, -1); });
    else cnts.forEach(function (c) { op(c.g, 0); });
    if (S0 >= 6) {
      op(figs, .18);
      [[[1, 3], [2, 6], 255], [[2, 6], [3, 9], 525]].forEach(function (q, i) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: -120, y: -66, width: 240, height: 132, rx: 24, fill: '#fff', stroke: '#43a047', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) });
        eqRow(g, [q[0], '=', q[1]], { size: 40, fill: PURD, symFill: GRN }); var ck = check(g, true); tr(ck, 104, -60, .8);
        PP.at(g, q[2], 122, S0 === 6 ? 2.6 + i * 3.4 : -1);
      });
    }
    if (S0 >= 1) {
      var T = rtTable(sv, { right: 740, top: 262, lw: 150, cw: 82, n: 5, ls: 15, filter: F.filt(sv, 'shadow', 3),
        rows: [{ h: 44, label: 'تعداد مثلّث‌ها' }, { h: 44, label: 'تعداد چوب‌کبریت‌ها' }, { h: 74, label: 'نسبت تعداد مثلّث\nبه چوب‌کبریت', ls: 14 }] });
      if (S0 === 1) PP.at(T.g, 0, 0, .2);
      ['1', '2', '3', '…', '10'].forEach(function (v, c) { var o = T.put(0, c, v === '…' ? '……' : FA(v), { size: 20 }); if (S0 === 1) PP.add(o, .6 + c * .3); });
      var M = [3, 6, 9, null, 30], R = [[1, 3], [2, 6], [3, 9], null, [10, 30]];
      M.forEach(function (m, c) {
        var tm = c < 3 ? (S0 === 2 ? 2.6 + c * 2.4 : S0 > 2 ? -1 : null) : (c === 4 ? (S0 === 5 ? 3 : S0 > 5 ? -1 : null) : null);
        if (c === 3 && S0 >= 2) PP.add(T.put(1, c, '……', { size: 18 }), -1);
        if (m != null && tm != null) PP.add(T.put(1, c, m, { size: 21, fill: tm >= 0 ? '#c62828' : INK }), tm);
        else if (m != null) PP.add(T.put(1, c, '؟', { size: 20, fill: ORA }), S0 === 1 ? 2.4 + c * .2 : -1);
        var tr0 = c < 3 ? (S0 === 3 ? .8 + c * 1.1 : S0 > 3 ? -1 : null) : (c === 4 ? (S0 === 5 ? 4.6 : S0 > 5 ? -1 : null) : null);
        if (c === 3 && S0 >= 3) PP.add(T.put(2, c, '……', { size: 18 }), -1);
        if (R[c] && tr0 != null) PP.add(T.put(2, c, R[c], { size: 19, fill: tr0 >= 0 ? PURD : INK }), tr0);
        else if (R[c]) PP.add(T.put(2, c, '؟', { size: 20, fill: ORA }), S0 === 1 ? 2.8 + c * .2 : -1);
      });
      if (S0 >= 4) {
        var ar = S(sv, 'g', {}); S(ar, 'path', { d: 'M0 -22 Q-36 0 0 22', fill: 'none', stroke: ORA, 'stroke-width': 5, 'stroke-linecap': 'round' }); S(ar, 'path', { d: 'M-8 14 L0 22 L-10 28', fill: 'none', stroke: ORA, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        S(ar, 'rect', { x: -84, y: -18, width: 50, height: 34, rx: 17, fill: ORA }); txt(ar, -59, 8, '×۳', { size: 20, fill: '#fff', ltr: true });
        PP.at(ar, 172, 306, S0 === 4 ? 4.2 : -1);
        if (S0 === 4) { var gr = glowRect(sv, 168, 258, 576, 92); loops.push(function (u) { pulse(gr, u, 4.6); }); }
      }
      if (S0 === 5) { var cp = S(sv, 'g', {}); S(cp, 'rect', { x: -90, y: -24, width: 180, height: 46, rx: 23, fill: '#fff3e0', stroke: ORA, 'stroke-width': 3 }); txt(cp, 0, 9, '۱۰ × ۳ = ۳۰', { size: 22, fill: '#bf360c', ltr: true }); PP.at(cp, 380, 470, 1.2); var gr5 = glowRect(sv, 172, 258, 86, 166); loops.push(function (u) { pulse(gr5, u, 1.2); }); }
    }
    return function (u) { PP.run(u); loops.forEach(function (f) { f(u); }); };
  }

  /* ═════════ مربّع‌های چسبیده (ms0 … ms5) ═════════ */
  function msLab(sv, S0) {
    skyRect(sv, '#f6fbff', '#fff6f0');
    var PP = Pops(), loops = [], L = 62, X0 = 610, Y0 = 74;
    var top = S(sv, 'g', {});
    S(top, 'rect', { x: 18, y: 26, width: 724, height: 210, rx: 20, fill: '#fffdf7', stroke: '#90caf9', 'stroke-width': 3 });
    matchbox(top, 80, 70, .8);
    var list = [];
    for (var k = 0; k < 5; k++) {
      var xr = X0 - k * L, xl = xr - L;
      if (k === 0) list.push([xr, Y0, 90, 0, 'r']);
      list.push([xr, Y0, 180, k, 't']); list.push([xr, Y0 + L, 180, k, 'b']); list.push([xl, Y0, 90, k, 'l']);
    }
    var sticks = list.map(function (e, i) { var g = stick(top, L); return { g: g, x: e[0], y: e[1], r: e[2], sq: e[3], side: e[4], i: i }; });
    var cnt = S(top, 'g', {}); S(cnt, 'rect', { x: -86, y: -20, width: 172, height: 40, rx: 20, fill: '#1e88e5' }); var cntT = txt(cnt, 0, 8, '', { size: 18, fill: '#fff' });
    tr(cnt, 140, 200);
    if (S0 === 0) {
      loops.push(function (u) {
        var c = 0;
        sticks.forEach(function (s) {
          var t0 = .8 + s.i * .5, p = eio((u - t0) / .5);
          tr(s.g, lerp(80, s.x, p), lerp(70, s.y, p) - Math.sin(p * Math.PI) * 40, 1, lerp(-30, s.r, p)); op(s.g, u > t0 ? 1 : 0); if (p >= 1) c++;
        });
        cntT.textContent = 'چوب‌کبریت: ' + FA(c);
      });
    } else { sticks.forEach(function (s) { tr(s.g, s.x, s.y, 1, s.r); }); cntT.textContent = 'چوب‌کبریت: ' + FA(16); }
    var sqLab = [0, 1, 2, 3, 4].map(function (k) { var g = S(top, 'g', {}); txt(g, 0, 0, FA(k + 1), { size: 16, fill: '#90a4ae' }); tr(g, X0 - k * L - L / 2, Y0 + L / 2 + 6); return g; });
    if (S0 === 1) {
      var shared = sticks.filter(function (s) { return s.sq === 0 && s.side === 'l'; })[0];
      loops.push(function (u) {
        sticks.forEach(function (s) {
          var col = '#f4c47f';
          if (s.sq === 0 && u > .6) col = '#90caf9';
          if (s.sq === 1 && u > 4) col = '#ffcc80';
          if (s === shared && u > 6.2) col = (Math.floor(u * 3) % 2) ? '#ce93d8' : '#ab47bc';
          if (s.sq > 1) op(s.g, .25); else op(s.g, 1);
          s.g._body.setAttribute('stroke', col);
        });
      });
      var t4 = S(sv, 'g', {}); pill(t4, '۴ چوب‌کبریت', { size: 16, fill: '#fff', bg: '#1e88e5' }); PP.at(t4, 690, 105, 1.2);
      var t3 = S(sv, 'g', {}); pill(t3, '+۳', { size: 18, fill: '#fff', bg: ORA }); PP.at(t3, X0 - L * 1.5, 166, 4.4);
      var tsh = S(sv, 'g', {}); pill(tsh, 'ضلع مشترک', { size: 15, fill: '#fff', bg: '#8e24aa' }); PP.at(tsh, X0 - L, 52, 6.4);
      var t7 = S(sv, 'g', {}); pill(t7, '۲ مربّع = ۷ چوب‌کبریت', { size: 16, fill: '#fff', bg: GRN }); PP.at(t7, 330, 200, 9.2);
    }
    if (S0 >= 5) op(top, .2);
    if (S0 >= 2) {
      var T = rtTable(sv, { right: 740, top: 262, lw: 150, cw: 60, n: 7, ls: 15, filter: F.filt(sv, 'shadow', 3),
        rows: [{ h: 42, label: 'تعداد مربّع' }, { h: 42, label: 'تعداد چوب‌کبریت‌ها' }].concat(S0 >= 4 ? [{ h: 72, label: 'نسبت تعداد مربّع\nبه چوب‌کبریت', ls: 14 }] : []) });
      if (S0 === 2) PP.at(T.g, 0, 0, .1);
      ['1', '2', '3', '4', '5', '…', '10'].forEach(function (v, c) { PP.add(T.put(0, c, v === '…' ? '……' : FA(v), { size: 19 }), S0 === 2 ? .3 + c * .15 : -1); });
      var M = [4, 7, 10, 13, 16, '……', 31];
      M.forEach(function (m, c) {
        var tm = c < 2 ? (S0 === 2 ? .8 + c * .4 : -1) : c < 5 ? (S0 === 2 ? 2.6 + (c - 2) * 1.6 : -1) : (S0 >= 3 ? (S0 === 3 ? (c === 5 ? .5 : 5.4) : -1) : null);
        if (tm != null) PP.add(T.put(1, c, m, { size: c === 5 ? 17 : 20, fill: tm >= 0 ? '#c62828' : INK }), tm);
        else if (c === 6) PP.add(T.put(1, c, '؟', { size: 20, fill: ORA }), -1);
      });
      if (S0 === 2 || S0 === 3) {
        for (var c = 1; c < 5; c++) { var ag = S(sv, 'g', {}); S(ag, 'path', { d: 'M24 -2 Q0 18 -24 -2', fill: 'none', stroke: ORA, 'stroke-width': 3.5, 'stroke-linecap': 'round' }); S(ag, 'path', { d: 'M-16 -4 L-24 -2 L-22 -10', fill: 'none', stroke: ORA, 'stroke-width': 3.5, 'stroke-linecap': 'round' }); txt(ag, 0, 32, '+۳', { size: 16, fill: ORA, ltr: true }); PP.at(ag, T.cx(c) + 30, 350, S0 === 2 ? 2.2 + (c - 1) * 1.6 : -1); }
      }
      if (S0 === 3) { var cp = S(sv, 'g', {}); S(cp, 'rect', { x: -150, y: -24, width: 300, height: 46, rx: 23, fill: '#fff3e0', stroke: ORA, 'stroke-width': 3 }); txt(cp, 0, 9, '۴ + ۹ × ۳ = ۳۱', { size: 23, fill: '#bf360c', ltr: true }); PP.at(cp, 400, 430, 2.2); }
      if (S0 >= 4) {
        [[1, 4], [2, 7], [3, 10], [4, 13], [5, 16], null, [10, 31]].forEach(function (f, c) {
          if (!f) { PP.add(T.put(2, c, '……', { size: 17 }), -1); return; }
          PP.add(T.put(2, c, f, { size: 18, fill: PURD }), S0 === 4 ? .6 + c * .9 : -1);
        });
      }
      if (S0 >= 5) {
        var cmpG = S(sv, 'g', {}); S(cmpG, 'rect', { x: -330, y: -78, width: 660, height: 156, rx: 26, fill: '#fff', stroke: '#e53935', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 5) });
        var E = eqArcs(cmpG, 1, 4, 2, 8, '×2', { size: 34, fill: PURD, symFill: GRN, col: ORA }); tr(E.g, -90, 4);
        var ne = S(cmpG, 'g', {}); tr(ne, 90, 4); var R2 = eqRow(ne, ['≠', [2, 7]], { size: 34, fill: '#c62828', symFill: '#c62828' });
        var ck = check(cmpG, false); tr(ck, 270, -40, .9);
        PP.at(cmpG, 380, 126, S0 === 5 ? .4 : -1);
        if (S0 === 5) { op(ne, 0); op(ck, 0); loops.push(function (u) { op(ne, (u - 4.6) / .5); op(ck, (u - 6) / .5); }); }
      }
    }
    return function (u) { PP.run(u); loops.forEach(function (f) { f(u); }); };
  }

  function mk(fn, S0) { return function (sv) { return fn(sv, S0); }; }
  var ANIMS = {
    /* یادآوری: دو سوم = چهار ششم، با دو دایرهٔ رنگی */
    rem: function (sv) {
      skyRect(sv, '#fff8e1', '#f3e5f5');
      var PP = Pops();
      var E = S(sv, 'g', {}), R = eqArcs(E, 2, 3, 4, 6, '×2', { size: 54, fill: PURD, symFill: GRN, col: ORA, ls: 21 }); tr(E, 380, 130);
      op(R.up, 0); op(R.dn, 0); op(R.row.parts[2].g, 0); op(R.row.parts[1].g, 0);
      function pie(cx, cy, n, k, col) {
        var g = S(sv, 'g', {}), r = 92, sl = [];
        S(g, 'circle', { cx: 0, cy: 6, r: r + 4, fill: 'rgba(0,0,0,.08)' });
        for (var i = 0; i < n; i++) {
          var a1 = -Math.PI / 2 + i * 2 * Math.PI / n, a2 = a1 + 2 * Math.PI / n;
          sl.push(S(g, 'path', { d: 'M0 0 L' + P(Math.cos(a1) * r, Math.sin(a1) * r) + ' A' + r + ' ' + r + ' 0 0 1 ' + P(Math.cos(a2) * r, Math.sin(a2) * r) + ' Z', fill: '#fff', stroke: '#6d4c41', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
        }
        return { g: g, sl: sl, k: k, col: col, x: cx, y: cy };
      }
      var p1 = pie(540, 360, 3, 2, '#ffb74d'), p2 = pie(220, 360, 6, 4, '#ba68c8');
      PP.at(p1.g, p1.x, p1.y, .5); PP.at(p2.g, p2.x, p2.y, 3.4);
      var l1 = S(sv, 'g', {}); frac(l1, 2, 3, { size: 26, fill: '#e65100' }); PP.at(l1, 690, 360, 1.6);
      var l2 = S(sv, 'g', {}); frac(l2, 4, 6, { size: 26, fill: '#6a1b9a' }); PP.at(l2, 70, 360, 4.6);
      var eqq = S(sv, 'g', {}); txt(eqq, 0, 16, '=', { size: 64, fill: GRN }); PP.at(eqq, 380, 360, 6.4);
      var st = sparkles(sv, 8, [60, 220, 640, 280]);
      return function (u) {
        PP.run(u);
        op(R.row.parts[0].g, u / .5); op(R.up, (u - 2.4) / .4); op(R.dn, (u - 2.8) / .4); op(R.row.parts[1].g, (u - 3) / .4); op(R.row.parts[2].g, (u - 3.2) / .5);
        p1.sl.forEach(function (s, i) { s.setAttribute('fill', i < 2 && u > 1 + i * .4 ? p1.col : '#fff'); });
        p2.sl.forEach(function (s, i) { s.setAttribute('fill', i < 4 && u > 4 + i * .35 ? p2.col : '#fff'); });
        twinkleAll(st, u, u > 6.6 ? 1 : 0);
      };
    },
    /* شیر و استخوان محکم */
    milk: function (sv) {
      skyRect(sv, '#e3f2fd', '#fffde7');
      var sun = F.sun(sv, 690, 70, 32); F.cloud(sv, 170, 70, .5);
      S(sv, 'rect', { y: 420, width: 760, height: 108, fill: F.grad(sv, [['#c5e1a5', 0], ['#9ccc65', 1]]) });
      S(sv, 'rect', { x: 70, y: 330, width: 260, height: 18, rx: 6, fill: '#8d6e63' }); S(sv, 'rect', { x: 90, y: 348, width: 14, height: 80, fill: '#6d4c41' }); S(sv, 'rect', { x: 296, y: 348, width: 14, height: 80, fill: '#6d4c41' });
      var bt = S(sv, 'g', {}); S(bt, 'path', { d: 'M-14 -110 H14 V-90 Q30 -76 30 -56 V-6 Q30 6 18 6 H-18 Q-30 6 -30 -6 V-56 Q-30 -76 -14 -90 Z', fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 });
      S(bt, 'rect', { x: -16, y: -122, width: 32, height: 14, rx: 4, fill: '#1e88e5' }); S(bt, 'rect', { x: -30, y: -50, width: 60, height: 22, fill: '#42a5f5' }); txt(bt, 0, -34, 'شیر', { size: 15, fill: '#fff' });
      var glass = S(sv, 'g', {}); S(glass, 'path', { d: 'M-26 -70 L-20 0 H20 L26 -70 Z', fill: 'rgba(227,242,253,.6)', stroke: '#90a4ae', 'stroke-width': 3 });
      var level = S(glass, 'rect', { x: -23, y: 0, width: 46, height: 0, fill: '#ffffff' }); tr(glass, 250, 330);
      var stream = S(sv, 'path', { fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' });
      var kid = F.kid(sv, 450, 300, { s: 1.05, girl: 1, shirt: '#ec407a', scarf: '#283593' });
      /* استخوان */
      var bone = S(sv, 'g', {}), bp = 'M-60 -10 H60 C62 -30 92 -26 86 -6 C100 0 92 22 72 14 C62 30 60 10 60 10 H-60 C-62 30 -92 26 -86 6 C-100 0 -92 -22 -72 -14 C-62 -30 -60 -10 -60 -10 Z';
      var bglow = S(bone, 'path', { d: bp, fill: 'none', stroke: '#ffee58', 'stroke-width': 14, opacity: 0 });
      S(bone, 'path', { d: bp, fill: '#fffdf5', stroke: '#bcaaa4', 'stroke-width': 4 }); tr(bone, 640, 250);
      var parts = []; for (var i = 0; i < 10; i++) { var pg = S(sv, 'g', {}); S(pg, 'circle', { r: 9, fill: '#fff', stroke: '#7986cb', 'stroke-width': 2.5 }); parts.push(pg); }
      var lab = S(sv, 'g', {}); pill(lab, 'کلسیم ← استخوان محکم', { size: 20, fill: '#fff', bg: '#5e35b1' });
      var st = sparkles(sv, 8, [560, 170, 160, 160]);
      return function (u) {
        sun.set(u);
        var tilt = cl((u - .4) / .8) * (u < 4.6 ? 1 : cl(1 - (u - 4.6) / .6));
        tr(bt, 160, 320, 1, -tilt * 70);
        var pour = tilt > .9 && u < 4.6;
        stream.setAttribute('d', pour ? 'M196 262 Q236 270 246 ' + (320 - Math.min(60, (u - 1.2) * 40)).toFixed(0) : 'M0 0');
        var lv = cl((u - 1.4) / 3) * 60; level.setAttribute('y', (-lv).toFixed(1)); level.setAttribute('height', lv.toFixed(1));
        kid.set(u, { arm: 60 + Math.sin(u * 2) * 6, talk: u > 5 && u < 7, look: -8 });
        parts.forEach(function (p, i) { var t0 = 3 + i * .35, q = cl((u - t0) / 1.4); var x = lerp(250, 640 + (i % 5 - 2) * 26, q), y = lerp(270, 250 + (i % 2 ? 8 : -8), q) - Math.sin(q * Math.PI) * 120; tr(p, x, y); op(p, q > 0 && q < 1 ? 1 : 0); });
        op(bglow, cl((u - 4.6) / 1) * (.6 + .4 * Math.sin(u * 4)));
        tr(bone, 640, 250, 1 + cl((u - 4.6) / 1.5) * .12);
        F.pop(lab, 600, 380, cl((u - 5.4) / .6));
        twinkleAll(st, u, u > 5 ? 1 : 0);
      };
    },
    tb0: mk(milkLab, 0), tb1: mk(milkLab, 1), tb2: mk(milkLab, 2), tb3: mk(milkLab, 3), tb4: mk(milkLab, 4), tb5: mk(milkLab, 5),
    tb6: mk(milkLab, 6), tb7: mk(milkLab, 7), tb8: mk(milkLab, 8), tb9: mk(milkLab, 9), tb10: mk(milkLab, 10), tb11: mk(milkLab, 11),
    /* ترازوی تناسب */
    scale: function (sv) {
      skyRect(sv, '#f3e5f5', '#fffde7');
      S(sv, 'rect', { y: 440, width: 760, height: 88, fill: F.grad(sv, [['#d7ccc8', 0], ['#bcaaa4', 1]]) });
      var base = S(sv, 'g', {}); S(base, 'path', { d: 'M-70 0 H70 L50 -24 H-50 Z', fill: '#7e57c2' }); S(base, 'rect', { x: -9, y: -250, width: 18, height: 230, rx: 8, fill: '#9575cd' }); S(base, 'circle', { cx: 0, cy: -254, r: 16, fill: '#ffca28', stroke: '#ff8f00', 'stroke-width': 4 }); tr(base, 380, 440);
      var beam = S(sv, 'g', {}); S(beam, 'rect', { x: -230, y: -8, width: 460, height: 16, rx: 8, fill: '#5e35b1' });
      function pan(x) { var g = S(sv, 'g', {}); S(g, 'line', { x1: -60, y1: 0, x2: 0, y2: -110, stroke: '#7e57c2', 'stroke-width': 3 }); S(g, 'line', { x1: 60, y1: 0, x2: 0, y2: -110, stroke: '#7e57c2', 'stroke-width': 3 }); S(g, 'path', { d: 'M-80 0 H80 Q70 26 0 26 Q-70 26 -80 0 Z', fill: '#ffd54f', stroke: '#ff8f00', 'stroke-width': 3 }); return g; }
      var pl = pan(), pr = pan();
      function cardF(a, b, col) { var g = S(sv, 'g', {}); S(g, 'rect', { x: -44, y: -46, width: 88, height: 92, rx: 18, fill: '#fff', stroke: col, 'stroke-width': 4 }); frac(g, a, b, { size: 30, fill: col }); return g; }
      var cR = cardF(12, 10, '#e65100'), cL = cardF(18, 15, '#1565c0');
      var lab = S(sv, 'g', {}); var pk = pill(lab, 'تناسب', { size: 28, fill: '#fff', bg: GRN });
      var eq = S(sv, 'g', {}); eqRow(eq, [[12, 10], '=', [18, 15]], { size: 36, fill: PURD, symFill: GRN });
      var st = sparkles(sv, 10, [80, 40, 600, 140]);
      return function (u) {
        var ang = u < 1.2 ? 0 : 14 * Math.exp(-(u - 1.2) * .9) * Math.sin((u - 1.2) * 4.5);
        if (u < 1.2) ang = -8 * cl(u / .6) + 0;
        tr(beam, 380, 190, 1, ang);
        var rad = ang * Math.PI / 180, rx = 380 + Math.cos(rad) * 200, ry = 190 + Math.sin(rad) * 200, lx = 380 - Math.cos(rad) * 200, ly = 190 - Math.sin(rad) * 200;
        tr(pr, rx, ry + 110); tr(pl, lx, ly + 110);
        F.pop(cR, rx, ry + 64, cl((u - .2) / .5)); F.pop(cL, lx, ly + 64, cl((u - .7) / .5));
        F.pop(lab, 380, 52, cl((u - 3.6) / .6)); F.pop(eq, 380, 480, cl((u - 4.2) / .6));
        twinkleAll(st, u, u > 3.6 ? 1 : 0);
      };
    },
    /* متناسب: شیر دو برابر ← کلسیم دو برابر */
    mot: function (sv) {
      skyRect(sv, '#e8f5e9', '#ede7f6');
      var PP = Pops();
      S(sv, 'rect', { x: 60, y: 200, width: 640, height: 12, rx: 5, fill: '#a1887f' });
      S(sv, 'rect', { x: 60, y: 300, width: 640, height: 10, rx: 5, fill: '#b0bec5' });
      var bs = [], cs = [];
      for (var i = 0; i < 6; i++) { bs.push(bottle(sv, 0, 0, 1.25)); cs.push(cube(sv, 0, 0, 1.7)); }
      var rd = S(sv, 'g', {}), rL = txt(rd, 520, 400, '', { size: 26, fill: '#1565c0' }), rC = txt(rd, 520, 446, '', { size: 26, fill: '#5e35b1' });
      var fz = S(sv, 'g', {}); tr(fz, 200, 420);
      var sign = S(sv, 'g', {}); var sp = pill(sign, '', { size: 22, fill: '#fff', bg: ORA });
      var seq = [2, 4, 2, 1, 2, 3, 2], cur = -1;
      return function (u) {
        var k = Math.min(seq.length - 1, Math.floor(u / 1.9)), n = seq[k], prev = k ? seq[k - 1] : n, p = cl((u - k * 1.9) / .6);
        bs.forEach(function (b, i) { var on = i < n, was = i < prev, a = on ? (was ? 1 : p) : (was ? 1 - p : 0); F.pop(b, 380 + (i - (n - 1) / 2) * 56, 196, a, 1.25); });
        cs.forEach(function (c, i) { var on = i < n, was = i < prev, a = on ? (was ? 1 : p) : (was ? 1 - p : 0); F.pop(c, 380 + (i - (n - 1) / 2) * 56, 290, a, 1.7); });
        if (cur !== k) {
          cur = k; rL.textContent = 'شیر: ' + FA(5 * n) + ' لیتر'; rC.textContent = 'کلسیم: ' + FA(6 * n) + ' گرم';
          while (fz.firstChild) fz.removeChild(fz.firstChild);
          eqRow(fz, [[6 * n, 5 * n], '=', [6, 5, GRN]], { size: 34, fill: PURD, symFill: GRN });
          var r = n / prev; sp.setText(k === 0 ? 'نسبت همیشه یکی است' : r > 1 ? (r === 2 ? 'شیر ۲ برابر ← کلسیم ۲ برابر' : 'شیر بیشتر ← کلسیم بیشتر') : (r === .5 ? 'شیر نصف ← کلسیم نصف' : 'شیر کمتر ← کلسیم کمتر'));
        }
        F.pop(sign, 380, 60, p);
      };
    },
    props3: function (sv) {
      skyRect(sv, '#fff8e1', '#e8eaf6');
      var PP = Pops(), cols = ['#e65100', '#1565c0', '#2e7d32'];
      [[[12, 10], [18, 15]], [[12, 10], [24, 20]], [[18, 15], [6, 5]]].forEach(function (q, i) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: -230, y: -58, width: 460, height: 116, rx: 28, fill: '#fff', stroke: cols[i], 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) });
        var nb = S(g, 'g', {}); S(nb, 'circle', { r: 26, fill: cols[i] }); txt(nb, 0, 9, FA(i + 1), { size: 26, fill: '#fff' }); tr(nb, 200, 0);
        eqRow(g, [q[0], '=', q[1]], { size: 40, fill: PURD, symFill: cols[i] });
        var ck = check(g, true); tr(ck, -196, 0, .85);
        PP.at(g, 380, 96 + i * 158, 1 + i * 2.6);
      });
      var st = sparkles(sv, 10, [40, 30, 680, 460]);
      return function (u) { PP.run(u); twinkleAll(st, u, u > 7 ? 1 : 0); };
    },
    sq0: mk(squareLab, 0), sq1: mk(squareLab, 1), sq2: mk(squareLab, 2), sq3: mk(squareLab, 3), sq4: mk(squareLab, 4),
    sq5: mk(squareLab, 5), sq6: mk(squareLab, 6), sq7: mk(squareLab, 7), sq8: mk(squareLab, 8),
    tri0: mk(triLab, 0), tri1: mk(triLab, 1), tri2: mk(triLab, 2), tri3: mk(triLab, 3), tri4: mk(triLab, 4), tri5: mk(triLab, 5), tri6: mk(triLab, 6),
    ms0: mk(msLab, 0), ms1: mk(msLab, 1), ms2: mk(msLab, 2), ms3: mk(msLab, 3), ms4: mk(msLab, 4), ms5: mk(msLab, 5),
    /* خلاصه: نقشهٔ ذهنی */
    summary: function (sv) {
      skyRect(sv, '#ede7f6', '#e3f2fd');
      var center = S(sv, 'g', {}); S(center, 'circle', { r: 88, fill: '#fff', stroke: PUR, 'stroke-width': 6, filter: F.filt(sv, 'shadow', 5) }); txt(center, 0, -8, 'تناسب', { size: 32, fill: PURD }); var ef = S(center, 'g', {}); eqRow(ef, [[12, 10], '=', [18, 15]], { size: 15, fill: INK, symFill: GRN }); tr(ef, 0, 34);
      var N = [['دو نسبت مساوی = تناسب', PUR, 170, 80], ['کلسیم و شیر: متناسب', '#1565c0', 590, 80], ['ضلع و محیط مربّع: متناسب', GRN, 140, 268], ['ضلع و مساحت مربّع: نامتناسب', RED, 610, 268], ['مثلّث‌های جدا: متناسب', '#ef6c00', 190, 450], ['مربّع‌های چسبیده: نامتناسب', '#ad1457', 570, 450]];
      var lines = N.map(function (n) { return S(sv, 'path', { stroke: n[1], 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': '12 8' }); });
      var tags = N.map(function (n) { var g = S(sv, 'g', {}); pill(g, n[0], { size: 18, fill: n[1], stroke: n[1] }); return g; });
      var st = sparkles(sv, 10, [40, 40, 680, 460]);
      sv.appendChild(center);
      return function (u) {
        F.pop(center, 380, 266, seg(u, 0, .6), 1 + Math.sin(u * 2) * .03);
        N.forEach(function (n, i) { var a = seg(u, .7 + i * .6, .5); lines[i].setAttribute('d', 'M380 266 L' + P(lerp(380, n[2], a), lerp(266, n[3], a))); lines[i].setAttribute('stroke-dashoffset', (-u * 30).toFixed(0)); F.pop(tags[i], n[2], n[3], cl((u - .9 - i * .6) / .5)); });
        twinkleAll(st, u, u > 4 ? 1 : 0);
      };
    },
    /* جشن پایان */
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff8e1');
      var sun = F.sun(sv, 670, 90, 38);
      S(sv, 'rect', { y: 430, width: 760, height: 98, fill: F.grad(sv, [['#aed581', 0], ['#7cb342', 1]]) });
      var kids = [F.kid(sv, 150, 290, { s: .95, girl: 1, shirt: '#ef5350', scarf: '#1a237e' }), F.kid(sv, 380, 296, { s: .95, shirt: '#7e57c2', ph: .3 }), F.kid(sv, 610, 290, { s: .95, shirt: '#42a5f5', ph: .6 })];
      var balloons = [[6, 5, '#ef5350'], [1, 3, '#ffa726'], [12, 10, '#66bb6a'], [2, 6, '#42a5f5'], [24, 20, '#ab47bc']].map(function (b, i) {
        var g = S(sv, 'g', {}); S(g, 'path', { d: 'M0 40 Q6 70 -4 100', fill: 'none', stroke: '#78909c', 'stroke-width': 2 }); S(g, 'ellipse', { rx: 34, ry: 40, fill: b[2] }); S(g, 'ellipse', { cx: -12, cy: -16, rx: 8, ry: 12, fill: '#fff', opacity: .4 }); frac(g, b[0], b[1], { size: 20, fill: '#fff' }); return { g: g, x: 80 + i * 150, ph: i * .7 };
      });
      var conf = []; for (var i = 0; i < 50; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] }));
      var lab = S(sv, 'g', {}); pill(lab, 'آفرین! صفحه‌های ۸۸ تا ۹۰ تمام شد', { size: 26, fill: '#4527a0', stroke: '#b39ddb' });
      return function (u) {
        sun.set(u);
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        balloons.forEach(function (b, i) { var y = 520 - ((u * 40 + i * 90) % 640); tr(b.g, b.x + Math.sin(u * 1.5 + b.ph) * 20, y); });
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 50) % 1, x = (i * 67) % 760 + Math.sin(u * 2 + i) * 22, y = -20 + p * 560; c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', y.toFixed(1)); c.setAttribute('transform', 'rotate(' + (u * 200 + i * 40) % 360 + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); });
        F.pop(lab, 380, 52, cl((u - .2) / .6));
      };
    }
  };

  /* ═════════ بازی‌ها ═════════ */
  function readout(root, G) { return G.el('div', 'rz-read', root); }

  /* ۱) آزمایشگاه شیر و کلسیم */
  function milkGame(root, G) {
    function start() {
      root.innerHTML = '';
      var lab = G.el('div', 'rz-lab', root);
      G.el('p', 'ol-p', lab, 'لغزنده را حرکت بده و مقدار شیر را عوض کن. هر بطری ۵ لیتر شیر است و هر مکعب ۶ گرم کلسیم. ببین نسبت کلسیم به شیر چه می‌شود!');
      var sv = svgEl(lab, 640, 250, 'بطری‌های شیر و مکعب‌های کلسیم');
      var rd = readout(lab, G);
      S(sv, 'rect', { x: 20, y: 120, width: 600, height: 10, rx: 4, fill: '#a1887f' }); S(sv, 'rect', { x: 20, y: 200, width: 600, height: 8, rx: 4, fill: '#b0bec5' });
      txt(sv, 625, 30, 'شیر', { size: 18, fill: '#1565c0', anchor: 'start' }); txt(sv, 625, 160, 'کلسیم', { size: 18, fill: '#5e35b1', anchor: 'start' });
      var gB = S(sv, 'g', {}), gC = S(sv, 'g', {});
      slider(lab, G, { label: 'مقدار شیر (لیتر):', min: 5, max: 30, step: 5, value: 10, fmt: function (v) { return FA(v) + ' لیتر'; }, on: function (v) {
        var n = v / 5; while (gB.firstChild) gB.removeChild(gB.firstChild); while (gC.firstChild) gC.removeChild(gC.firstChild);
        for (var i = 0; i < n; i++) { bottle(gB, 300 + (i - (n - 1) / 2) * 44, 118, 1.2); cube(gC, 300 + (i - (n - 1) / 2) * 44, 192, 1.6); }
        rd.innerHTML = '<span>شیر: <b>' + FA(v) + '</b> لیتر</span><span>کلسیم: <b>' + FA(6 * n) + '</b> گرم</span><span>نسبت کلسیم به شیر: ' + MXH(fr(6 * n, v) + (n > 1 ? ' $\u200e= {۶/۵}$' : '')) + ' ✅</span>';
      } });
      btn(lab, G, 'حالا جدول را کامل کن ←', function () {
        asks(lab, G, [
          { id: 'l20', q: 'در ۱۰ لیتر شیر ۱۲ گرم کلسیم است. در ۲۰ لیتر از همین شیر چند گرم کلسیم است؟', opts: ['۲۴ گرم', '۲۲ گرم', '۲۰ گرم'], why: 'آفرین! شیر ۲ برابر شد، کلسیم هم ۲ برابر: $\u200e۱۲×۲=۲۴$' },
          { id: 'g6', q: 'برای ۶ گرم کلسیم چند لیتر شیر لازم است؟', opts: ['۵ لیتر', '۶ لیتر', '۴ لیتر'], why: 'درست! کلسیم نصف شد، شیر هم نصف: $\u200e۱۰÷۲=۵$' },
          { id: 'l30', q: 'در ۳۰ لیتر از همین شیر چند گرم کلسیم است؟', opts: ['۳۶ گرم', '۳۲ گرم', '۳۰ گرم'], why: 'عالی! ۳۰ لیتر، ۳ برابر ۱۰ لیتر است: $\u200e۱۲×۳=۳۶$' },
          { id: 'g30', q: '۳۰ گرم کلسیم در چند لیتر از این شیر است؟', opts: ['۲۵ لیتر', '۳۰ لیتر', '۲۴ لیتر'], why: 'آفرین! ۳۰ گرم، ۵ برابر ۶ گرم است: $\u200e۵×۵=۲۵$ لیتر' },
          { id: 'prop', q: 'کدام یک تناسب درست است؟', opts: ['$\u200e{۱۲/۱۰}={۲۴/۲۰}$', '$\u200e{۱۲/۱۰}={۲۴/۲۲}$', '$\u200e{۱۸/۱۵}={۲۰/۱۸}$'], why: 'درست! هر دو نسبت مساوی $\u200e{۶/۵}$ هستند.' }
        ], function (m) { G.done(G.starsFor(m), 5, 5); again(lab, G, start); });
      }, 'green');
    }
    start();
  }

  /* ۲) مربّع‌ساز: محیط و مساحت */
  function squareGame(root, G) {
    function start() {
      root.innerHTML = '';
      var lab = G.el('div', 'rz-lab', root);
      G.el('p', 'ol-p', lab, 'ضلع مربّع را با لغزنده عوض کن. نسبت محیط به ضلع را با نسبت مساحت به ضلع مقایسه کن.');
      var sv = svgEl(lab, 640, 300, 'مربّع روی کاغذ شطرنجی');
      var rd = readout(lab, G), g = S(sv, 'g', {});
      slider(lab, G, { label: 'اندازهٔ ضلع:', min: 1, max: 10, step: 1, value: 2, on: function (s) {
        while (g.firstChild) g.removeChild(g.firstChild);
        var U = 26, w = s * U, x = 320 - w / 2, y = 290 - w;
        for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) S(g, 'rect', { x: x + c * U + 1.5, y: y + r * U + 1.5, width: U - 3, height: U - 3, rx: 3, fill: '#b39ddb', opacity: .6 });
        S(g, 'rect', { x: x, y: y, width: w, height: w, fill: 'none', stroke: '#ff6f00', 'stroke-width': 5 });
        rd.innerHTML = '<span>محیط: <b>' + FA(4 * s) + '</b></span><span>مساحت: <b>' + FA(s * s) + '</b></span>' +
          '<span>محیط به ضلع: ' + MXH(fr(4 * s, s) + ' $\u200e= ۴$') + ' ✅</span><span>مساحت به ضلع: ' + MXH(fr(s * s, s) + ' $\u200e= ' + FA(s) + '$') + (s === 1 ? '' : ' ⚠️') + '</span>';
      } });
      btn(lab, G, 'حالا به پرسش‌ها جواب بده ←', function () {
        asks(lab, G, [
          { id: 'p3', q: 'محیط مربّعی با ضلع ۳ چند است؟', opts: ['۱۲', '۹', '۶'], why: 'آفرین! $\u200e۳×۴=۱۲$' },
          { id: 'a3', q: 'مساحت مربّعی با ضلع ۳ چند است؟', opts: ['۹', '۱۲', '۶'], why: 'درست! $\u200e۳×۳=۹$' },
          { id: 'r7', q: 'در مربّعی با ضلع ۷، نسبت محیط به ضلع چند است؟', opts: ['۴', '۷', '۲۸'], why: 'آفرین! $\u200e{۲۸/۷}=۴$؛ در همهٔ مربّع‌ها ۴ است.' },
          { id: 'x3p', q: 'اگر ضلع مربّع ۳ برابر شود، محیط آن چه می‌شود؟', opts: ['۳ برابر می‌شود', '۹ برابر می‌شود', 'تغییر نمی‌کند'] },
          { id: 'x3a', q: 'اگر ضلع مربّع ۳ برابر شود، مساحت آن چه می‌شود؟', opts: ['۹ برابر می‌شود', '۳ برابر می‌شود', '۶ برابر می‌شود'], why: 'درست! برای همین ضلع و مساحت متناسب نیستند.' },
          { id: 'which', q: 'کدام با اندازهٔ ضلع مربّع متناسب است؟', opts: ['محیط', 'مساحت', 'هیچ‌کدام'] }
        ], function (m) { G.done(G.starsFor(m), 6, 6); again(lab, G, start); });
      }, 'green');
    }
    start();
  }

  /* ۳) چوب‌کبریت‌باز: مثلّث‌های جدا و مربّع‌های چسبیده */
  function sticksGame(root, G) {
    function start() {
      root.innerHTML = '';
      var lab = G.el('div', 'rz-lab', root), mode = 't', n = 1;
      G.el('p', 'ol-p', lab, 'یک الگو را انتخاب کن و شکل اضافه کن. تعداد چوب‌کبریت‌ها و نسبت را ببین؛ کدام الگو متناسب است؟');
      var md = G.el('div', 'rz-modes', lab);
      var bT = G.el('button', 'ol-btn', md, '🔺 مثلّث‌های جدا'), bS = G.el('button', 'ol-btn ghost', md, '🟧 مربّع‌های چسبیده');
      var sv = svgEl(lab, 640, 200, 'الگوی چوب‌کبریتی'), g = S(sv, 'g', {});
      var ctl = G.el('div', 'rz-modes', lab), bM = G.el('button', 'ol-btn ghost', ctl, '➖ کم کن'), bP = G.el('button', 'ol-btn', ctl, '➕ اضافه کن');
      var rd = readout(lab, G), hist = G.el('div', 'rz-read', lab);
      [bT, bS, bM, bP].forEach(function (b) { b.type = 'button'; });
      function m(k) { return mode === 't' ? 3 * k : 3 * k + 1; }
      function draw() {
        while (g.firstChild) g.removeChild(g.firstChild);
        bT.className = 'ol-btn' + (mode === 't' ? '' : ' ghost'); bS.className = 'ol-btn' + (mode === 's' ? '' : ' ghost');
        bT.setAttribute('aria-pressed', mode === 't'); bS.setAttribute('aria-pressed', mode === 's');
        if (mode === 't') {
          var L = n > 6 ? 46 : 56, gap = 10, w = n * (L + gap) - gap, x0 = 320 + w / 2 - L;
          for (var j = 0; j < n; j++) { var ax = x0 - j * (L + gap), b = 160; [[ax, b, 0], [ax + L, b, -120], [ax + L / 2, b - L * .866, 120]].forEach(function (e) { tr(stick(g, L), e[0], e[1], 1, e[2] || .01); }); }
        } else {
          var L2 = n > 6 ? 52 : 64, X0 = 320 + n * L2 / 2, Y0 = 50;
          for (var k = 0; k < n; k++) { var xr = X0 - k * L2; if (!k) tr(stick(g, L2), xr, Y0, 1, 90); tr(stick(g, L2), xr, Y0, 1, 180); tr(stick(g, L2), xr, Y0 + L2, 1, 180); tr(stick(g, L2), xr - L2, Y0, 1, 90); }
        }
        var nm = mode === 't' ? 'مثلّث' : 'مربّع';
        rd.innerHTML = '<span>تعداد ' + nm + ': <b>' + FA(n) + '</b></span><span>چوب‌کبریت: <b>' + FA(m(n)) + '</b></span><span>نسبت ' + nm + ' به چوب‌کبریت: ' + MXH(fr(n, m(n))) + '</span>';
        var row = []; for (var i = 1; i <= Math.max(n, 3); i++) row.push(MXH(fr(i, m(i))));
        hist.innerHTML = '<span>' + row.join(' ، ') + '</span><span>' + (mode === 't' ? '✅ همه مساوی ' + MXH(fr(1, 3)) + ' ← متناسب' : '❌ نسبت‌ها برابر نیستند ← نامتناسب') + '</span>';
      }
      bT.onclick = function () { mode = 't'; n = 1; draw(); }; bS.onclick = function () { mode = 's'; n = 1; draw(); };
      bP.onclick = function () { if (n < 8) { n++; draw(); } }; bM.onclick = function () { if (n > 1) { n--; draw(); } };
      draw();
      btn(lab, G, 'حالا به پرسش‌ها جواب بده ←', function () {
        asks(lab, G, [
          { id: 't5', q: '۵ مثلّث جدا چند چوب‌کبریت لازم دارد؟', opts: ['۱۵', '۸', '۱۲'], why: 'آفرین! $\u200e۵×۳=۱۵$' },
          { id: 't21', q: 'با ۲۱ چوب‌کبریت چند مثلّث جدا می‌سازیم؟', opts: ['۷', '۶', '۲۱'], why: 'درست! $\u200e۲۱÷۳=۷$' },
          { id: 's6', q: '۶ مربّع چسبیده چند چوب‌کبریت دارد؟', opts: ['۱۹', '۲۴', '۱۸'], why: 'آفرین! $\u200e۴+۵×۳=۱۹$' },
          { id: 's10', q: '۱۰ مربّع چسبیده چند چوب‌کبریت دارد؟', opts: ['۳۱', '۴۰', '۳۰'], why: 'درست! $\u200e۴+۹×۳=۳۱$' },
          { id: 'pp', q: 'در کدام الگو، تعداد شکل‌ها و چوب‌کبریت‌ها متناسب‌اند؟', opts: ['مثلّث‌های جدا', 'مربّع‌های چسبیده', 'هر دو'], why: 'آفرین! در مثلّث‌های جدا همهٔ نسبت‌ها $\u200e{۱/۳}$ است.' }
        ], function (mm) { G.done(G.starsFor(mm), 5, 5); again(lab, G, start); });
      }, 'green');
    }
    start();
  }

  /* ۴) متناسب یا نه؟ */
  function tfGame(root, G) {
    function start() {
      root.innerHTML = '';
      var h1 = G.el('div', '', root), w = G.el('div', '', root);
      G.sort(h1, {
        q: 'این دو مقدار با هم متناسب‌اند یا نه؟ هر کارت را در جعبهٔ درست بگذار.',
        bins: [{ k: 'g', title: '✅ متناسب‌اند' }, { k: 'b', title: '❌ متناسب نیستند' }],
        items: [
          { t: '🥛 مقدار شیر و مقدار کلسیم آن', k: 'g', why: 'درست! شیر ۲ برابر شود، کلسیم هم ۲ برابر می‌شود.' },
          { t: '⬜ ضلع مربّع و محیط آن', k: 'g', why: 'درست! نسبت محیط به ضلع همیشه ۴ است.' },
          { t: '🔺 تعداد مثلّث‌های جدا و چوب‌کبریت‌ها', k: 'g' },
          { t: '🍞 تعداد نان‌ها و پول آن‌ها (همه هم‌قیمت)', k: 'g' },
          { t: '🟥 ضلع مربّع و مساحت آن', k: 'b', why: 'درست! ضلع ۲ برابر شود، مساحت ۴ برابر می‌شود.' },
          { t: '🧱 تعداد مربّع‌های چسبیده و چوب‌کبریت‌ها', k: 'b', why: 'درست! چون مربّع‌ها ضلع مشترک دارند.' },
          { t: '🧒 سنّ یک کودک و قدّ او', k: 'b' }
        ],
        onDone: function (m1) {
          asks(w, G, [
            { id: 'pair', q: 'کدام دو نسبت یک تناسب می‌سازند؟', opts: ['$\u200e{۳/۴}$ و $\u200e{۶/۸}$', '$\u200e{۳/۴}$ و $\u200e{۴/۵}$', '$\u200e{۱/۴}$ و $\u200e{۲/۷}$'], why: 'آفرین! $\u200e{۳/۴}={۶/۸}$ (صورت و مخرج ×۲).' },
            { id: 'is', q: 'آیا $\u200e{۱۸/۱۵}={۶/۵}$ یک تناسب است؟', opts: ['بله؛ چون $\u200e{۱۸/۱۵}$ ساده می‌شود و $\u200e{۶/۵}$ می‌شود', 'نه؛ چون عددهایشان فرق دارد', 'نه؛ چون ۱۸ از ۶ بزرگ‌تر است'] },
            { id: 'neq', q: 'نسبت‌های $\u200e{۱/۴}$، $\u200e{۲/۷}$ و $\u200e{۳/۱۰}$ را ببین. با آن‌ها تناسب می‌شود نوشت؟', opts: ['نه؛ هیچ دو تایی با هم مساوی نیستند', 'بله؛ همه با هم مساوی‌اند', 'بله؛ فقط $\u200e{۱/۴}={۲/۷}$'], why: 'درست! مثلاً $\u200e{۱/۴}={۲/۸}$ است، نه $\u200e{۲/۷}$.' }
          ], function (m2) { G.done(G.starsFor(m1 + m2), 10, 10); again(w, G, start); });
        }
      });
    }
    start();
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'milk', tab: '🥛 شیر و کلسیم', title: 'آزمایشگاه «شیر و کلسیم» (صفحهٔ ۸۸)', intro: 'مقدار شیر را عوض کن و ببین کلسیم چطور تغییر می‌کند؛ بعد جدول را کامل کن.', mount: milkGame },
      { id: 'square', tab: '⬜ مربّع‌ساز', title: 'آزمایشگاه «مربّع‌ساز» (صفحهٔ ۸۹)', intro: 'محیط و مساحت مربّع‌ها را بساز و نسبت‌ها را مقایسه کن.', mount: squareGame },
      { id: 'sticks', tab: '🔺 چوب‌کبریت‌باز', title: 'بازی «چوب‌کبریت‌باز» (صفحه‌های ۸۹ و ۹۰)', intro: 'مثلّث‌های جدا و مربّع‌های چسبیده بساز و چوب‌کبریت‌ها را بشمار.', mount: sticksGame },
      { id: 'tf', tab: '⚖️ متناسب یا نه؟', title: 'بازی «تناسب هست یا نه؟»', intro: 'کدام مقدارها با هم متناسب‌اند؟ کارت‌ها را دسته‌بندی کن.', mount: tfGame }
    ]
  });
})();
