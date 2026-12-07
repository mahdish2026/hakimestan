/* مدرسهٔ علوم پنجم — درس ۴: برگی از تاریخ زمین (صفحه‌های ۲۵ تا ۳۴)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 4)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var F0 = K.fx;
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var uid = 0;
  var CLAY = '#c79a6b', CLAYD = '#8a6340', SKIN = '#f6c79f', SKIND = '#d39b74';

  /* پرسش چندگزینه‌ای کوچک داخل بازی‌ها: opts[0] جواب درست است. cb(بدون اشتباه؟) */
  function ask(root, G, o, cb) {
    var box = G.el('div', 'ol-ask', root), tries = 0, picked = [];
    box.innerHTML = '<div class="qq"></div><div class="ol-opts" role="group"></div><div class="ol-msg" aria-live="polite"></div>';
    box.querySelector('.qq').textContent = o.q;
    var bx = box.querySelector('.ol-opts'), msg = box.querySelector('.ol-msg'), done = false;
    G.shuffle(o.opts.map(function (t, i) { return [t, i === 0]; })).forEach(function (p) {
      var b = G.el('button', 'ol-opt', bx); b.type = 'button'; b.textContent = p[0];
      b.onclick = function () {
        if (done || b.classList.contains('no')) return;
        picked.push(p[0]);
        G.answer({ id: o.id, q: o.q, ans: picked.join(' ← '), correct: o.opts[0], ok: p[1], attempts: tries + 1, why: p[1] ? o.why : '' });
        if (p[1]) {
          done = true; b.classList.add('ok'); msg.className = 'ol-msg ok'; msg.textContent = o.why || 'آفرین! درست است.';
          cb && cb(tries === 0, tries);
        } else { tries++; b.classList.add('no'); msg.className = 'ol-msg no'; msg.textContent = o.hint || 'نه، دوباره فکر کن.'; }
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
  function anim(dur, f, end) {
    if (reduced()) { f(1); end && end(); return; }
    var t0 = null;
    (function step(now) { if (t0 == null) t0 = now; var p = Math.min(1, (now - t0) / dur); f(p); if (p < 1) requestAnimationFrame(step); else end && end(); })(performance.now());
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
  function btn(root, G, txt, fn, cls) { var c = G.el('div', 'ol-center', root), b = G.el('button', 'ol-btn ' + (cls || ''), c, txt); b.type = 'button'; b.onclick = function () { c.remove(); fn(); }; return b; }
  function txt(g, x, y, s, o) {
    o = o || {}; var t = S(g, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', direction: 'rtl', 'font-size': o.size || 18, 'font-weight': o.weight || 900, fill: o.fill || '#1f2a44', 'font-family': 'Vazirmatn, Tahoma, sans-serif' });
    if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 4); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    t.textContent = s; return t;
  }

  /* ───── شکل‌های مشترک: دست، ردّ پاها، ماهی، صدف، سرخس ───── */
  /* دست (انگشت‌ها رو به بالا): o = {x,y,s,w,L:[شست،اشاره،میانی،حلقه،کوچک],fill,stroke,lines,q,flip} */
  function hand(parent, o) {
    var g = S(parent, 'g', { transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ') scale(' + (o.flip ? -(o.s || 1) : (o.s || 1)) + ' ' + (o.s || 1) + ')' });
    var w = o.w || 70, h = w * 1.02, fw = w * .235, f = o.fill || SKIN, st = o.stroke || SKIND, sw = o.sw || 3, L = o.L || [34, 50, 56, 52, 40];
    for (var i = 1; i < 5; i++) {
      var x = -w / 2 + fw * .55 + (i - 1) * (w - fw * 1.1) / 3, len = L[i], rot = (i - 2.5) * 5;
      S(g, 'rect', { x: (x - fw / 2).toFixed(1), y: (-h / 2 - len + fw * .3).toFixed(1), width: fw, height: (len + fw * .9).toFixed(1), rx: fw / 2, fill: f, stroke: st, 'stroke-width': sw, transform: 'rotate(' + rot + ' ' + x.toFixed(1) + ' ' + (-h / 2).toFixed(1) + ')' });
      if (o.nails) S(g, 'rect', { x: (x - fw * .3).toFixed(1), y: (-h / 2 - len + fw * .45).toFixed(1), width: fw * .6, height: fw * .55, rx: fw * .25, fill: '#ffe4d2', stroke: st, 'stroke-width': 1.2, transform: 'rotate(' + rot + ' ' + x.toFixed(1) + ' ' + (-h / 2).toFixed(1) + ')' });
    }
    S(g, 'rect', { x: -fw * .52, y: -L[0], width: fw * 1.04, height: L[0] + fw * .6, rx: fw / 2, fill: f, stroke: st, 'stroke-width': sw, transform: 'translate(' + (-w / 2 + 6) + ' ' + (h * .1).toFixed(1) + ') rotate(-50)' });
    S(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: w * .3, fill: f, stroke: st, 'stroke-width': sw });
    S(g, 'rect', { x: -w / 2 + sw, y: -h / 2 - 2, width: w - sw * 2, height: fw * .8, fill: f });
    if (o.lines) {
      var lc = o.lc || 'rgba(120,60,30,.5)', q = o.q || [0, 0, 0], a = { fill: 'none', stroke: lc, 'stroke-width': o.lw || 2.4, 'stroke-linecap': 'round' };
      S(g, 'path', Object.assign({ d: 'M' + (-w * .44) + ' ' + (-h * .16 + q[0]) + ' Q' + (w * .02) + ' ' + (-h * .32) + ' ' + (w * .44) + ' ' + (-h * .22) }, a));
      S(g, 'path', Object.assign({ d: 'M' + (-w * .44) + ' ' + (h * .0) + ' Q' + (w * .06) + ' ' + (-h * .1 + q[1]) + ' ' + (w * .34) + ' ' + (h * .02) }, a));
      S(g, 'path', Object.assign({ d: 'M' + (-w * .16) + ' ' + (h * .48) + ' Q' + (-w * .34 + q[2]) + ' ' + (h * .12) + ' ' + (-w * .4) + ' ' + (-h * .06) }, a));
    }
    return g;
  }
  var PR = {
    dino: 'M0 0 C-14 0 -20 -14 -16 -28 L-44 -86 C-48 -96 -38 -100 -33 -92 L-8 -50 L-5 -102 C-4 -112 6 -112 6 -102 L9 -50 L34 -92 C39 -100 49 -96 45 -86 L17 -28 C21 -14 14 0 0 0 Z',
    foot: 'M0 0 C-15 0 -19 -18 -17 -38 C-15 -56 -22 -68 -19 -82 C-15 -96 15 -98 19 -82 C23 -64 15 -50 15 -30 C15 -10 13 0 0 0 Z',
    hoof: 'M-3 0 C-16 0 -20 -22 -15 -42 C-12 -54 -5 -58 -3 -53 Z M3 0 C16 0 20 -22 15 -42 C12 -54 5 -58 3 -53 Z',
    paw: 'M0 0 C-20 0 -27 -13 -19 -24 C-11 -33 11 -33 19 -24 C27 -13 20 0 0 0 Z',
    duck: 'M0 0 L-30 -40 Q-15 -33 0 -48 Q15 -33 30 -40 Z'
  };
  function footprint(parent, kind, x, y, s, rot, o) {
    o = o || {};
    var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')' }), f = o.fill || '#5d4037';
    if (kind === 'bird') S(g, 'path', { d: 'M0 4 L0 -42 M0 -8 L-24 -38 M0 -8 L24 -38 M0 4 L0 14', stroke: f, 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' });
    else if (kind === 'foot') { S(g, 'path', { d: PR.foot, fill: f }); [[13, -100, 7], [0, -104, 5], [-9, -101, 4.5], [-16, -95, 4], [-21, -87, 3.5]].forEach(function (c) { S(g, 'circle', { cx: c[0], cy: c[1], r: c[2], fill: f }); }); }
    else if (kind === 'paw') { S(g, 'path', { d: PR.paw, fill: f }); [[-22, -38], [-8, -48], [8, -48], [22, -38]].forEach(function (c) { S(g, 'ellipse', { cx: c[0], cy: c[1], rx: 6.5, ry: 8.5, fill: f }); }); }
    else if (kind === 'duck') { S(g, 'path', { d: PR.duck, fill: f, opacity: .55 }); S(g, 'path', { d: 'M0 4 L-30 -40 M0 4 L0 -48 M0 4 L30 -40', stroke: f, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }); }
    else S(g, 'path', { d: PR[kind], fill: f });
    return g;
  }
  function fish(parent, o) {
    o = o || {}; var g = S(parent, 'g', {}), c = o.col || '#4fc3f7';
    var body = S(g, 'g', {});
    S(body, 'path', { d: 'M38 0 L62 -20 L58 0 L62 20 Z', fill: o.col2 || '#0288d1' });
    S(body, 'ellipse', { cx: 0, cy: 0, rx: 44, ry: 22, fill: c, stroke: o.col2 || '#0288d1', 'stroke-width': 2.5 });
    S(body, 'path', { d: 'M-4 -20 Q8 -34 22 -18', fill: o.col2 || '#0288d1' });
    S(body, 'path', { d: 'M-20 -14 Q-10 0 -20 14', fill: 'none', stroke: o.col2 || '#0288d1', 'stroke-width': 2 });
    S(body, 'circle', { cx: -30, cy: -5, r: 5, fill: '#fff' }); S(body, 'circle', { cx: -31, cy: -5, r: 2.6, fill: '#1a237e' });
    var bones = S(g, 'g', { opacity: 0 });
    S(bones, 'path', { d: 'M-40 0 L44 0', stroke: '#f5f0e1', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    for (var i = 0; i < 8; i++) { var x = -20 + i * 8; S(bones, 'path', { d: 'M' + x + ' -' + (16 - Math.abs(i - 3) * 1.6) + ' Q' + (x + 4) + ' 0 ' + x + ' ' + (16 - Math.abs(i - 3) * 1.6), stroke: '#f5f0e1', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }); }
    S(bones, 'circle', { cx: -34, cy: -2, r: 9, fill: 'none', stroke: '#f5f0e1', 'stroke-width': 3 });
    S(bones, 'path', { d: 'M44 0 L60 -16 M44 0 L60 16 M44 0 L60 0', stroke: '#f5f0e1', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
    return { g: g, body: body, bones: bones };
  }
  function ammonite(parent, x, y, r, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ')' }), d = '', a, rr;
    for (var i = 0; i <= 80; i++) { a = i * .2; rr = r * Math.exp(-a * .12) * (a / 16 + .05) / 1.05; d += (i ? 'L' : 'M') + (Math.cos(a) * r * (1 - i / 92)).toFixed(1) + ' ' + (Math.sin(a) * r * (1 - i / 92)).toFixed(1); void rr; }
    S(g, 'circle', { r: r, fill: o.fill || '#d7b98a', stroke: o.stroke || '#8d6e4a', 'stroke-width': 2.5 });
    S(g, 'path', { d: d, fill: 'none', stroke: o.stroke || '#8d6e4a', 'stroke-width': 2 });
    for (var j = 0; j < 14; j++) { var aa = j * Math.PI / 7; S(g, 'line', { x1: (Math.cos(aa) * r * .62).toFixed(1), y1: (Math.sin(aa) * r * .62).toFixed(1), x2: (Math.cos(aa) * r * .98).toFixed(1), y2: (Math.sin(aa) * r * .98).toFixed(1), stroke: o.stroke || '#8d6e4a', 'stroke-width': 1.4 }); }
    return g;
  }
  function shell(parent, x, y, s, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' });
    S(g, 'path', { d: 'M0 14 L-26 -8 Q-24 -30 0 -32 Q24 -30 26 -8 Z', fill: o.fill || '#ffcc80', stroke: o.stroke || '#e65100', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    for (var i = -2; i <= 2; i++) S(g, 'line', { x1: 0, y1: 12, x2: i * 11, y2: -28 + Math.abs(i) * 4, stroke: o.stroke || '#e65100', 'stroke-width': 1.6 });
    S(g, 'rect', { x: -8, y: 10, width: 16, height: 8, rx: 3, fill: o.fill || '#ffcc80', stroke: o.stroke || '#e65100', 'stroke-width': 2 });
    return g;
  }
  function fern(parent, x, y, s, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' }), c = o.col || '#43a047';
    S(g, 'path', { d: 'M0 0 Q4 -50 -6 -100', stroke: c, 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round' });
    for (var i = 0; i < 9; i++) { var yy = -12 - i * 10, l = 30 - i * 2.8, xx = Math.sin(i * .25) * -3; S(g, 'ellipse', { cx: xx - l / 2, cy: yy, rx: l / 2, ry: 4.5, fill: c, transform: 'rotate(18 ' + xx + ' ' + yy + ')' }); S(g, 'ellipse', { cx: xx + l / 2, cy: yy, rx: l / 2, ry: 4.5, fill: c, transform: 'rotate(-18 ' + xx + ' ' + yy + ')' }); }
    return g;
  }
  function leaf(parent, x, y, s, rot, col) {
    var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')' });
    S(g, 'path', { d: 'M0 20 Q-18 0 0 -26 Q18 0 0 20 Z', fill: col || '#7cb342' }); S(g, 'path', { d: 'M0 20 L0 -22', stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1.6 });
    return g;
  }
  function trilobite(parent, x, y, s) {
    var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' });
    S(g, 'path', { d: 'M0 -26 Q22 -24 20 -10 Q18 14 0 26 Q-18 14 -20 -10 Q-22 -24 0 -26 Z', fill: '#a1887f', stroke: '#5d4037', 'stroke-width': 2 });
    for (var i = 0; i < 6; i++) S(g, 'line', { x1: -16 + i * .8, y1: -8 + i * 5, x2: 16 - i * .8, y2: -8 + i * 5, stroke: '#5d4037', 'stroke-width': 1.4 });
    S(g, 'line', { x1: 0, y1: -24, x2: 0, y2: 24, stroke: '#5d4037', 'stroke-width': 1.4 });
    return g;
  }
  function bone(parent, x, y, s, rot) {
    var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')' });
    S(g, 'path', { d: 'M-22 -4 H22 M-22 4 H22', stroke: '#fffbe9', 'stroke-width': 0 });
    S(g, 'rect', { x: -20, y: -4, width: 40, height: 8, fill: '#fff8e1', stroke: '#a1887f', 'stroke-width': 1.6 });
    [[-22, -5], [-22, 5], [22, -5], [22, 5]].forEach(function (c) { S(g, 'circle', { cx: c[0], cy: c[1], r: 6, fill: '#fff8e1', stroke: '#a1887f', 'stroke-width': 1.6 }); });
    S(g, 'rect', { x: -20, y: -3, width: 40, height: 6, fill: '#fff8e1' });
    return g;
  }
  function starfish(parent, x, y, s) {
    var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' }), d = '';
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 24; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
    S(g, 'path', { d: d + 'Z', fill: '#ff8a65', stroke: '#d84315', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    return g;
  }

  /* ═════════ ۱) آزمایشگاه «اثر دست روی گل» (صفحه‌های ۲۷ و ۲۸) ═════════ */
  function clayGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'وسایل روی میز آماده است: <b>گل مجسّمه‌سازی، ظرف، لیوان آب، قاشق، ذرّه‌بین و خط‌کش</b>. کارها را به ترتیب درست انجام بده تا اثر دستت روی گل بماند.');
      var host = G.el('div', 'ol-sim', root), sv = svgEl(host, 460, 300, 'میز کاوشگری با ظرف گل مجسّمه‌سازی');
      S(sv, 'rect', { width: 460, height: 300, fill: '#fff8e7' });
      var win = S(sv, 'g', { opacity: 0 });
      S(win, 'rect', { x: 300, y: 14, width: 140, height: 110, rx: 6, fill: '#b3e5fc', stroke: '#8d6e63', 'stroke-width': 7 });
      S(win, 'line', { x1: 370, y1: 14, x2: 370, y2: 124, stroke: '#8d6e63', 'stroke-width': 5 }); S(win, 'line', { x1: 300, y1: 69, x2: 440, y2: 69, stroke: '#8d6e63', 'stroke-width': 5 });
      S(win, 'circle', { cx: 410, cy: 44, r: 16, fill: '#ffd54f' });
      S(sv, 'rect', { y: 210, width: 460, height: 90, fill: '#d7b48a' }); S(sv, 'rect', { y: 206, width: 460, height: 8, fill: '#a1775a' });
      var cup = S(sv, 'g', {}); S(cup, 'path', { d: 'M24 150 L30 214 H66 L72 150 Z', fill: 'rgba(179,229,252,.7)', stroke: '#4fc3f7', 'stroke-width': 3 }); S(cup, 'rect', { x: 30, y: 170, width: 39, height: 42, fill: 'rgba(41,182,246,.45)' });
      S(sv, 'rect', { x: 110, y: 168, width: 240, height: 56, rx: 18, fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 3 });
      var clay = S(sv, 'rect', { x: 122, y: 160, width: 216, height: 34, rx: 12, fill: CLAY, stroke: CLAYD, 'stroke-width': 2.5 });
      var lumps = S(sv, 'g', {}); [[150, 160, 14], [190, 156, 18], [240, 158, 15], [285, 155, 19], [318, 160, 12]].forEach(function (c) { S(lumps, 'ellipse', { cx: c[0], cy: c[1], rx: c[2] * 1.4, ry: c[2] * .7, fill: CLAY, stroke: CLAYD, 'stroke-width': 2 }); });
      var spoon = S(sv, 'g', { opacity: 0 }); S(spoon, 'ellipse', { cx: 0, cy: 0, rx: 18, ry: 9, fill: '#cfd8dc', stroke: '#78909c', 'stroke-width': 2 }); S(spoon, 'rect', { x: 14, y: -4, width: 70, height: 8, rx: 4, fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 2 });
      var printG = S(sv, 'g', { opacity: 0 });
      S(printG, 'ellipse', { cx: 230, cy: 177, rx: 70, ry: 16, fill: 'rgba(0,0,0,.08)' });
      var pr = hand(printG, { x: 230, y: 178, s: .62, fill: CLAYD, stroke: '#6b4a2d', lines: true, lc: 'rgba(255,230,200,.5)' }); pr.setAttribute('transform', 'translate(230 178) scale(.62 .2)');
      var handG = S(sv, 'g', {}), hd = hand(handG, { x: 0, y: 0, s: 1, lines: true, nails: false });
      var drops = S(handG, 'g', { opacity: 0 }); [[-20, -10], [14, 4], [-4, 22], [22, -26]].forEach(function (c) { S(drops, 'path', { d: 'M' + c[0] + ' ' + (c[1] - 7) + ' Q' + (c[0] + 5) + ' ' + c[1] + ' ' + c[0] + ' ' + (c[1] + 3) + ' Q' + (c[0] - 5) + ' ' + c[1] + ' ' + c[0] + ' ' + (c[1] - 7) + 'Z', fill: '#4fc3f7' }); });
      void hd;
      var lens = S(sv, 'g', { opacity: 0 });
      var cid = 'clp' + (++uid), cp = S(S(sv, 'defs', {}), 'clipPath', { id: cid }); S(cp, 'circle', { cx: 0, cy: 0, r: 44 });
      var zoom = S(lens, 'g', { 'clip-path': 'url(#' + cid + ')' }); S(zoom, 'rect', { x: -50, y: -50, width: 100, height: 100, fill: CLAYD });
      for (var r = 6; r < 60; r += 6) S(zoom, 'ellipse', { cx: 6, cy: 10, rx: r * 1.2, ry: r, fill: 'none', stroke: 'rgba(255,225,190,.75)', 'stroke-width': 2.2 });
      S(lens, 'circle', { r: 44, fill: 'none', stroke: '#37474f', 'stroke-width': 7 }); S(lens, 'rect', { x: 34, y: 30, width: 16, height: 56, rx: 7, fill: '#6d4c41', transform: 'rotate(-45 40 36)' });
      var lab = S(sv, 'g', {}), labT = txt(lab, 230, 40, '', { size: 20, fill: '#5d4037', stroke: '#fff8e7', sw: 6 });
      var st = { hx: 230, hy: 70, sp: 0 };
      function draw() { handG.setAttribute('transform', 'translate(' + st.hx.toFixed(1) + ' ' + st.hy.toFixed(1) + ') scale(.62)'); }
      draw();
      var steps = [
        ['🥄 سطح گل را با قاشق صاف کن', function (end) { spoon.setAttribute('opacity', 1); anim(1400, function (p) { spoon.setAttribute('transform', 'translate(' + (140 + p * 180 * (1 - Math.abs(Math.sin(p * Math.PI * 2)) * .2)).toFixed(1) + ' ' + (158 - Math.sin(p * Math.PI * 6) * 3).toFixed(1) + ')'); lumps.setAttribute('opacity', (1 - p).toFixed(2)); }, function () { spoon.setAttribute('opacity', 0); labT.textContent = 'سطح گل صاف شد ✓'; end(); }); }],
        ['💧 دستت را با کمی آب مرطوب کن', function (end) { anim(900, function (p) { st.hx = lerp(230, 60, Math.sin(p * Math.PI)); st.hy = lerp(70, 120, Math.sin(p * Math.PI)); draw(); drops.setAttribute('opacity', cl(p * 2 - .6).toFixed(2)); }, function () { labT.textContent = 'دست مرطوب شد ✓'; end(); }); }],
        ['✋ کف دستت را روی گل بگذار و فشار بده', function (end) { anim(900, function (p) { st.hy = lerp(70, 150, p); draw(); }, function () { labT.textContent = 'فشار بده… محکم و آرام ✓'; end(); }); }],
        ['⬆️ دستت را به آرامی بردار', function (end) { printG.setAttribute('opacity', 1); anim(900, function (p) { st.hy = lerp(150, 60, p); draw(); drops.setAttribute('opacity', 0); handG.setAttribute('opacity', (1 - p * .9).toFixed(2)); }, function () { labT.textContent = 'اثر دستت روی گل ماند! ✓'; end(); }); }],
        ['🪟 نمونه را کنار پنجره بگذار تا خشک شود', function (end) { anim(1000, function (p) { win.setAttribute('opacity', p.toFixed(2)); clay.setAttribute('fill', p > .5 ? '#d9b48a' : CLAY); }, function () { labT.textContent = 'خشک شد ✓'; end(); }); }]
      ];
      var w = G.el('div', '', root), pool = G.el('div', 'ol-pool', w), msg = G.el('div', 'ol-msg', w); msg.setAttribute('aria-live', 'polite');
      var k = 0, busy = false;
      G.shuffle(steps.map(function (s, i) { return [s, i]; })).forEach(function (p) {
        var c = G.el('button', 'ol-chip', pool, esc(p[0][0])); c.type = 'button';
        c.onclick = function () {
          if (busy) return;
          var ok = p[1] === k;
          G.answer({ id: 'step' + (k + 1), q: 'آزمایش گل — مرحلهٔ ' + FA(k + 1), ans: p[0][0], correct: steps[k][0], ok: ok });
          if (!ok) { M++; msg.className = 'ol-msg no'; msg.textContent = 'این کار، مرحلهٔ ' + FA(k + 1) + ' نیست؛ اوّل باید کار دیگری بکنی.'; return; }
          busy = true; c.remove(); msg.className = 'ol-msg ok'; msg.textContent = 'درست! مرحلهٔ ' + FA(k + 1) + '.';
          p[0][1](function () { busy = false; k++; if (k === steps.length) loupe(); });
        };
      });
      function loupe() {
        pool.remove(); msg.textContent = 'آفرین! حالا با ذرّه‌بین به اثر دستت نگاه کن.';
        btn(w, G, '🔍 با ذرّه‌بین نگاه کن', function () {
          lens.setAttribute('opacity', 1);
          anim(2200, function (p) { lens.setAttribute('transform', 'translate(' + (180 + Math.sin(p * Math.PI * 1.5) * 60).toFixed(1) + ' ' + (150 - Math.sin(p * Math.PI) * 40).toFixed(1) + ')'); }, function () {
            labT.textContent = 'خطوط ریز و نقش سر انگشتان!';
            asks(w, G, [
              { id: 'k3', q: 'اثر دست روی گل چه شکلی است؟', opts: ['۵ انگشت دارد و شکل و اندازه‌اش شبیه دست من است', '۴ انگشت دارد و از دستم خیلی کوچک‌تر است', 'هیچ شباهتی به دست من ندارد'], why: 'اثر هر چیز شکل و اندازهٔ همان چیز را نگه می‌دارد؛ پس اثر دست هم پنج انگشت و اندازهٔ دست تو را دارد.' },
              { id: 'k4', q: 'با ذرّه‌بین چه چیز تازه‌ای دیده می‌شود؟', opts: ['خطوط ریز کف دست و نقش سر انگشتان', 'رنگ پوست دست', 'استخوان‌های دست'], why: 'ذرّه‌بین جزئیات ریز را بزرگ نشان می‌دهد؛ خطوط کف دست و نقش سر انگشت‌ها هم روی گل مانده‌اند.' },
              { id: 'k6', q: 'کدام یک تفاوتِ دست با اثر آن است؟', opts: ['اثر، گود و هم‌رنگ گل است و ناخن و رنگ پوست ندارد', 'اثر، انگشت‌های بیشتری دارد', 'دست، خطوط کف دست ندارد'], why: 'اثر فقط شکل دست را نگه می‌دارد؛ جنسش گل است، پس رنگ پوست و ناخن را ندارد و به جای برآمدگی، گود است.' },
              { id: 'wash', q: '🧼 نکتهٔ بهداشتی: در پایان کار با گل چه باید کرد؟', opts: ['دست‌ها را با آب و صابون بشوییم', 'دست‌ها را به لباس بمالیم', 'کاری لازم نیست'], why: 'گل ممکن است میکروب داشته باشد؛ بعد از کار، دست‌ها را با آب و صابون بشوییم.' }
            ], function (m) { M += m; G.done(G.starsFor(M), 9, 9); again(w, G, start); });
          });
        });
      }
    }
    start();
  }

  /* ═════════ ۲) بازی «این اثر دست مال کیست؟» (صفحهٔ ۲۸) ═════════ */
  var PEOPLE = [
    { n: 'سارا', w: 60, L: [30, 46, 52, 48, 36], q: [6, -4, 4], c: '#ec407a' },
    { n: 'علی', w: 80, L: [38, 56, 62, 58, 46], q: [-4, 6, -6], c: '#42a5f5' },
    { n: 'نسرین', w: 66, L: [28, 60, 62, 44, 30], q: [0, 10, 8], c: '#ab47bc' },
    { n: 'رضا', w: 76, L: [36, 44, 50, 48, 44], q: [10, -8, -2], c: '#66bb6a' }
  ];
  function handCard(parent, p, print) {
    var sv = svgEl(parent, 200, 230, print ? 'اثر دست روی گل' : 'دست ' + p.n);
    S(sv, 'rect', { width: 200, height: 230, rx: 16, fill: print ? '#e6c9a3' : '#fffdf6' });
    for (var i = 1; i < 10; i++) S(sv, 'line', { x1: i * 20, y1: 0, x2: i * 20, y2: 230, stroke: 'rgba(0,0,0,.06)' });
    for (var j = 1; j < 12; j++) S(sv, 'line', { x1: 0, y1: j * 20, x2: 200, y2: j * 20, stroke: 'rgba(0,0,0,.06)' });
    hand(sv, { x: 104, y: 150, s: 1, w: p.w, L: p.L, q: p.q, lines: true, flip: !!print, fill: print ? CLAYD : SKIN, stroke: print ? '#6b4a2d' : SKIND, lc: print ? 'rgba(255,230,200,.55)' : null, nails: !print });
    return sv;
  }
  function whoseGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'چهار هم‌گروه دستشان را روی گل گذاشته‌اند. یک اثر را تصادفی برداشته‌ایم. با مقایسهٔ <b>اندازهٔ دست، طول انگشت‌ها و خطوط کف دست</b> بگو این اثر مال کیست. (یادت باشد اثر روی گل، چپ و راستش برعکس است، مثل آینه.)');
      var top = G.el('div', 'ol-sim', root); top.style.maxWidth = '220px';
      var cards = G.el('div', 'bk-grid', root), msg = G.el('div', 'ol-msg', root); msg.setAttribute('aria-live', 'polite');
      var order = G.shuffle([0, 1, 2, 3]).slice(0, 3), r = 0, tries = 0, w = G.el('div', '', root);
      PEOPLE.forEach(function (p, i) {
        var b = G.el('button', 'ol-opt', cards); b.type = 'button'; b.style.display = 'flex'; b.style.flexDirection = 'column'; b.style.alignItems = 'center'; b.style.padding = '6px';
        handCard(b, p).style.width = '100%'; G.el('b', '', b, esc('دست ' + p.n)).style.color = p.c;
        b.onclick = function () {
          if (r >= order.length) return;
          var ok = i === order[r];
          G.answer({ id: 'round' + (r + 1), q: 'اثر دست شمارهٔ ' + FA(r + 1) + ' مال کیست؟', ans: p.n, correct: PEOPLE[order[r]].n, ok: ok, attempts: tries + 1 });
          if (!ok) { tries++; M++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 700); msg.className = 'ol-msg no'; msg.textContent = 'نه؛ اندازهٔ کف دست و طول انگشت‌ها را دوباره مقایسه کن.'; return; }
          msg.className = 'ol-msg ok'; msg.textContent = 'آفرین! این اثر دست ' + p.n + ' است.'; r++; tries = 0;
          if (r < order.length) setTimeout(show, 700); else finish();
        };
      });
      function show() { top.innerHTML = ''; handCard(top, PEOPLE[order[r]], true); G.el('div', 'ol-center', top, '<b>اثر شمارهٔ ' + FA(r + 1) + ' از ' + FA(order.length) + '</b>'); }
      function finish() {
        asks(w, G, [
          { id: 'rand', q: 'چرا می‌توانیم بفهمیم هر اثر مال کدام دانش‌آموز است؟', opts: ['چون اندازهٔ دست، طول انگشت‌ها و خطوط کف دستِ هر کس با دیگران فرق دارد', 'چون همهٔ دست‌ها کاملاً مثل هم‌اند', 'چون اثر دست رنگِ لباس را نشان می‌دهد'], why: 'دست هیچ دو نفری کاملاً مثل هم نیست؛ اندازه، طول انگشت‌ها و خطوط کف دست هر کس فرق دارد.' },
          { id: 'k8', q: 'اگر پشت دست را روی گل بگذاریم، در اثر آن چه چیزی دیده نمی‌شود؟', opts: ['خطوط کف دست و نقش سر انگشتان', 'شکل انگشت‌ها', 'اندازهٔ دست'], why: 'خطوط و نقش‌ها روی کف دست و سر انگشت‌هاست، نه پشت دست؛ پس در این اثر دیده نمی‌شوند.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, start); });
      }
      show();
    }
    start();
  }

  /* ═════════ ۳) آزمایشگاه «ردّ پای دایناسور را اندازه بگیر» (صفحهٔ ۲۹) ═════════ */
  function dinoGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'این ردّ پای سه‌انگشتی در <b>معدن زغال‌سنگ کرمان</b> پیدا شده است. با لغزنده، خطِ قرمزِ خط‌کش را از پاشنه بالا ببر تا به <b>نوک انگشت وسط</b> برسد.');
      var host = G.el('div', 'ol-sim', root), sv = svgEl(host, 460, 320, 'سنگ با ردّ پای سه‌انگشتی دایناسور و یک خط‌کش');
      S(sv, 'rect', { width: 460, height: 320, fill: '#6f7f73' });
      for (var i = 0; i < 40; i++) S(sv, 'circle', { cx: (i * 97) % 460, cy: (i * 61) % 320, r: 4 + (i % 5) * 3, fill: i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)' });
      var PX = 6, H0 = 290;
      var pg = S(sv, 'g', { transform: 'translate(250 ' + H0 + ') scale(' + (32 * PX / 112).toFixed(3) + ')' });
      S(pg, 'path', { d: PR.dino, fill: '#46524a', stroke: '#f5f5f5', 'stroke-width': 1.4, 'stroke-dasharray': '3 2' });
      var rl = S(sv, 'g', {});
      S(rl, 'rect', { x: 70, y: H0 - 41 * PX, width: 34, height: 41 * PX + 6, rx: 3, fill: '#dfe6ea', stroke: '#90a4ae', 'stroke-width': 2 });
      for (var c = 0; c <= 40; c++) { var yy = H0 - c * PX; S(rl, 'line', { x1: 104, y1: yy, x2: 104 - (c % 10 ? (c % 5 ? 7 : 11) : 16), y2: yy, stroke: '#37474f', 'stroke-width': c % 10 ? 1 : 2 }); if (c % 5 === 0 && c) txt(rl, 80, yy + 5, FA(c), { size: 11, fill: c % 10 ? '#263238' : '#d32f2f' }); }
      var mk = S(sv, 'g', {}), ml = S(mk, 'line', { x1: 70, x2: 320, stroke: '#ff1744', 'stroke-width': 3, 'stroke-dasharray': '8 5' });
      var mt = txt(mk, 380, 0, '', { size: 18, fill: '#fff', stroke: '#c62828', sw: 5 });
      var cmp = S(sv, 'g', { opacity: 0 }); footprint(cmp, 'foot', 400, H0, 21 * PX / 104, 0, { fill: '#90caf9' }); txt(cmp, 400, H0 + 22, 'پای تو ~۲۱', { size: 13, fill: '#e3f2fd' });
      var w = G.el('div', '', root), found = false;
      slider(root, G, { label: '📏 بالا بردن خط اندازه', min: 0, max: 40, value: 5, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) {
        var y = H0 - v * PX; ml.setAttribute('y1', y); ml.setAttribute('y2', y); mt.setAttribute('y', y - 8); mt.textContent = FA(v) + ' سانتی‌متر';
        if (!found && v >= 31 && v <= 33) { found = true; cmp.setAttribute('opacity', 1); G.answer({ id: 'len', q: 'طول ردّ پای دایناسور تقریباً چند سانتی‌متر است؟', ans: FA(v) + ' سانتی‌متر', correct: 'حدود ۳۲ سانتی‌متر', ok: true }); next(); }
      } });
      root.appendChild(w);
      function next() {
        G.el('div', 'ol-msg ok', w, 'آفرین! طول این ردّ پا <b>تقریباً ۳۲ سانتی‌متر</b> است؛ یعنی بیشتر از یک‌ونیم برابرِ پای یک دانش‌آموز!');
        asks(w, G, [
          { id: 'toes', q: 'این دایناسور چند انگشت در پا داشته است؟', opts: ['سه انگشت', 'پنج انگشت', 'دو سُم'], why: 'در هر ردّ پا جای سه انگشت دیده می‌شود؛ پس پای این دایناسور سه انگشت داشته است.' },
          { id: 'size', q: 'از بزرگی ردّ پا دربارهٔ خود دایناسور چه می‌فهمیم؟', opts: ['جانوری خیلی بزرگ‌تر از ما بوده است', 'از یک گربه کوچک‌تر بوده است', 'هیچ چیز نمی‌فهمیم'], why: 'ردّ پای بزرگ مال پای بزرگ است و پای بزرگ مال جانوری بزرگ؛ این ردّ پا از پای ما خیلی بزرگ‌تر است.' },
          { id: 'mud', q: 'وقتی دایناسور از آن‌جا می‌گذشت، زمین چگونه بوده است؟', opts: ['نرم و گل‌آلود؛ برای همین ردّ پایش ماند', 'سنگِ سخت و خشک', 'یخ‌زده و لیز'], why: 'پا فقط روی زمین نرم و گل‌آلود اثر می‌گذارد؛ بعدها این گل سفت و سنگ شده و ردّ پا مانده است.' },
          { id: 'foot', q: 'از ردّ پای انسان (گفت‌وگوی صفحهٔ ۲۹) چه می‌توان فهمید؟', opts: ['پای کودک است یا بزرگسال، و به کدام سو می‌رفته است', 'رنگ لباس او', 'نام او'], why: 'اندازهٔ ردّ پا نشان می‌دهد پای کودک است یا بزرگسال، و جهت انگشت‌ها نشان می‌دهد به کدام سو رفته است.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, start); });
      }
    }
    start();
  }

  /* ═════════ ۴) آزمایشگاه «مثل زمین‌شناس حفّاری کن» (صفحه‌های ۳۰ و ۳۱) ═════════ */
  function digGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> مرحله‌های پر کردن لیوان را به ترتیب درست بچین.');
      var host = G.el('div', '', root), w = G.el('div', '', root);
      G.order(host, {
        q: 'ترتیب پر کردن لیوان',
        steps: ['سوراخ کردن ته لیوان یونولیتی', 'ریختن یک قاشق خاک معمولی', 'گذاشتن بقایای جاندار و پوشاندن با خاک معمولی', 'ریختن یک قاشق ماسه', 'گذاشتن بقایای دیگر روی ماسه و پوشاندن با ماسه', 'ریختن دو قاشق خاک رس و نصف لیوان آب', 'صبر کردن چند روز تا خاک خشک شود'],
        onDone: function (m) { M += m; dig(); }
      });
      function dig() {
        G.el('p', 'ol-p', w, '<b>بخش دوم:</b> لیوان را با قیچی بریدیم و لایه‌های خاک را بیرون آوردیم. حالا مثل زمین‌شناس با <b>برس</b> روی لایه‌ها بکش (یا دکمه‌ها را بزن) تا بقایای جانداران پیدا شود؛ آرام، تا چیزی نشکند!');
        var hs = G.el('div', 'ol-sim', w), sv = svgEl(hs, 460, 360, 'ستون خاک سه‌لایه برای حفّاری');
        sv.style.touchAction = 'none'; sv.style.cursor = 'crosshair';
        S(sv, 'rect', { width: 460, height: 360, fill: '#fffaf0' });
        var LAY = [{ n: 'بالا (خاک رس)', y: 50, c: '#c1774f', d: '#e3a782' }, { n: 'وسط (ماسه)', y: 140, c: '#e8c66f', d: '#f6e2a8' }, { n: 'پایین (خاک معمولی)', y: 230, c: '#6d4c41', d: '#a1887f' }];
        LAY.forEach(function (l) { S(sv, 'rect', { x: 130, y: l.y, width: 200, height: 90, fill: l.d }); txt(sv, 120, l.y + 50, l.n, { size: 14, anchor: 'end', fill: '#4e342e' }); });
        shell(sv, 200, 190, 1.1); starfish(sv, 270, 280, 1);
        var cells = [], foundG = S(sv, 'g', {});
        LAY.forEach(function (l, li) { for (var r = 0; r < 5; r++) for (var c = 0; c < 10; c++) { var e = S(sv, 'rect', { x: 130 + c * 20, y: l.y + r * 18, width: 20.6, height: 18.6, fill: l.c }); if ((r + c) % 3 === 0) S(sv, 'circle', { cx: 140 + c * 20, cy: l.y + r * 18 + 9, r: 2, fill: 'rgba(0,0,0,.15)', 'pointer-events': 'none' })._cell = e; cells.push({ e: e, li: li, x: 130 + c * 20, y: l.y + r * 18, on: true }); } });
        var dots = Array.prototype.slice.call(sv.querySelectorAll('circle')).filter(function (d) { return d._cell; });
        var targets = [{ li: 1, box: [170, 158, 60, 50], name: '🐚 صدف', got: false }, { li: 2, box: [244, 254, 52, 52], name: '⭐ ستارهٔ دریایی', got: false }];
        var msg = G.el('div', 'ol-msg', w); msg.setAttribute('aria-live', 'polite');
        function clear(cc) { if (!cc.on) return; cc.on = false; cc.e.setAttribute('opacity', 0); dots.forEach(function (d) { if (d._cell === cc.e) d.setAttribute('opacity', 0); }); }
        function check() {
          targets.forEach(function (t) {
            if (t.got) return;
            var rest = cells.filter(function (c) { return c.on && c.x + 20 > t.box[0] && c.x < t.box[0] + t.box[2] && c.y + 18 > t.box[1] && c.y < t.box[1] + t.box[3]; });
            if (!rest.length) { t.got = true; var p = F0.pill(sv, t.box[0] + t.box[2] / 2, t.box[1] - 6, t.name + ' پیدا شد!', { size: 14, bg: '#fff', fill: '#2e7d32', stroke: '#66bb6a' }); foundG.appendChild(p.g); msg.className = 'ol-msg ok'; msg.textContent = t.name + ' پیدا شد! ادامه بده.'; }
          });
          var left = cells.filter(function (c) { return c.on; }).length;
          if (left === 0 && !doneDig) { doneDig = true; table(); }
        }
        var doneDig = false, down = false;
        function brushAt(ev) {
          var pt = sv.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var m = sv.getScreenCTM(); if (!m) return; var q = pt.matrixTransform(m.inverse());
          cells.forEach(function (c) { if (c.on && Math.abs(c.x + 10 - q.x) < 22 && Math.abs(c.y + 9 - q.y) < 20) clear(c); }); check();
        }
        sv.addEventListener('pointerdown', function (e) { down = true; try { sv.setPointerCapture(e.pointerId); } catch (x) {} brushAt(e); });
        sv.addEventListener('pointermove', function (e) { if (down) brushAt(e); });
        sv.addEventListener('pointerup', function () { down = false; }); sv.addEventListener('pointercancel', function () { down = false; });
        var bt = G.el('div', 'ol-tools', w);
        LAY.forEach(function (l, li) { var b = G.el('button', 'ol-btn ghost', bt, '🖌️ برس روی لایهٔ ' + l.n.split(' ')[0]); b.type = 'button'; b.onclick = function () { var on = G.shuffle(cells.filter(function (c) { return c.on && c.li === li; })); on.slice(0, 13).forEach(clear); check(); }; });
      }
      function table() {
        var t = G.el('div', '', w);
        G.el('div', 'ol-msg ok', t, 'همهٔ لایه‌ها را کندی! حالا جدول صفحهٔ ۳۱ را کامل کن.');
        asks(t, G, [
          { id: 'top', q: 'لایهٔ بالا (خاک رس): بقایای موجود زنده…', opts: ['وجود ندارد', 'وجود دارد — صدف', 'وجود دارد — ستارهٔ دریایی'], why: 'در لایهٔ رسِ بالایی چیزی نگذاشته بودیم؛ پس در آن اثری از موجود زنده نیست.' },
          { id: 'mid', q: 'لایهٔ وسط (ماسه): بقایای موجود زنده…', opts: ['وجود دارد — شکل صدف', 'وجود ندارد', 'وجود دارد — ستارهٔ دریایی'], why: 'در لایهٔ ماسه شکل صدف را گذاشته بودیم؛ پس در این لایه بقایای موجود زنده هست.' },
          { id: 'bot', q: 'لایهٔ پایین (خاک معمولی): بقایای موجود زنده…', opts: ['وجود دارد — شکل ستارهٔ دریایی', 'وجود ندارد', 'وجود دارد — صدف'], why: 'در لایهٔ پایین شکل ستارهٔ دریایی را گذاشته بودیم؛ پس در این لایه هم بقایای موجود زنده هست.' },
          { id: 'old', q: 'بقایای کدام لایه زودتر در لیوان گذاشته شد؟', opts: ['لایهٔ پایین؛ چون اوّل ریخته شد', 'لایهٔ بالا', 'هر دو با هم'], why: 'لایه‌ها را به‌ترتیب روی هم ریختیم؛ لایهٔ پایین اوّل ریخته شد، پس بقایای آن از همه قدیمی‌تر است.' }
        ], function (m) {
          M += m;
          G.el('div', 'ol-tbl-wrap', t, '<table class="bk-table"><thead><tr><th>لایه‌های خاک</th><th>بقایای موجودات زنده وجود دارد ـ وجود ندارد</th><th>شکل بقایا</th></tr></thead><tbody><tr><td>بالا</td><td>وجود ندارد</td><td>—</td></tr><tr><td>وسط</td><td>وجود دارد</td><td>صدف 🐚</td></tr><tr><td>پایین</td><td>وجود دارد</td><td>ستارهٔ دریایی ⭐</td></tr></tbody></table>');
          G.done(G.starsFor(M), 11, 11); again(t, G, start);
        });
      }
    }
    start();
  }

  /* ═════════ ۵) بازی «لایه‌های رسوبی» (صفحهٔ ۳۲) ═════════ */
  var STRATA = [
    { c: '#f4a259', f: ['fern', 'leaf', 'bone'] }, { c: '#b7bec6', f: ['fern', 'leaf', 'print'] }, { c: '#a5c97a', hatch: 1, f: [] },
    { c: '#f6dc6b', f: ['leaf', 'print'] }, { c: '#8fc1e3', hatch: 1, f: [] }, { c: '#f3b1b8', f: ['fish', 'amm', 'shell'] }, { c: '#7fb77e', f: ['amm', 'tri'] }
  ];
  function drawStrata(sv, x, y, w, lh, o) {
    o = o || {}; var gs = [];
    STRATA.forEach(function (L, i) {
      var g = S(sv, 'g', {}), yy = y + i * lh;
      var r = S(g, 'path', { d: 'M' + x + ' ' + (yy + 4) + ' Q' + (x + w * .3) + ' ' + (yy - 4) + ' ' + (x + w * .6) + ' ' + (yy + 3) + ' T' + (x + w) + ' ' + yy + ' V' + (yy + lh + 3) + ' Q' + (x + w * .6) + ' ' + (yy + lh - 4) + ' ' + (x + w * .3) + ' ' + (yy + lh + 4) + ' T' + x + ' ' + (yy + lh + 4) + ' Z', fill: L.c, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1.5 });
      if (L.hatch) for (var k = 0; k < w; k += 14) S(g, 'line', { x1: x + k, y1: yy + lh * .5 - 3, x2: x + k + 9, y2: yy + lh * .5 + 3, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 2 });
      var sc = lh / 48;
      L.f.forEach(function (f, j) {
        var fx = x + w * (.2 + j * .3), fy = yy + lh / 2;
        if (f === 'fern') fern(g, fx, fy + 18 * sc, .38 * sc, { col: '#5d4037' });
        else if (f === 'leaf') leaf(g, fx, fy, .7 * sc, 30, '#6d4c41');
        else if (f === 'bone') bone(g, fx, fy, .7 * sc, -15);
        else if (f === 'print') { footprint(g, 'bird', fx - 12 * sc, fy + 8 * sc, .35 * sc, 0, { fill: '#5d4037' }); footprint(g, 'bird', fx + 14 * sc, fy - 2 * sc, .35 * sc, 0, { fill: '#5d4037' }); }
        else if (f === 'fish') { var fs = fish(g, { col: '#f8d7da', col2: '#8d6e63' }); fs.g.setAttribute('transform', 'translate(' + fx + ' ' + fy + ') scale(' + (.32 * sc) + ')'); fs.bones.setAttribute('opacity', 1); fs.body.setAttribute('opacity', .4); }
        else if (f === 'amm') ammonite(g, fx, fy, 14 * sc);
        else if (f === 'shell') shell(g, fx, fy + 4 * sc, .55 * sc);
        else if (f === 'tri') trilobite(g, fx, fy, .6 * sc);
      });
      if (o.nums) txt(g, x + w + 16, yy + lh / 2 + 6, FA(i + 1), { size: 16, fill: '#37474f' });
      gs.push({ g: g, r: r });
    });
    return gs;
  }
  function strataGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'این همان لایه‌های رسوبی صفحهٔ ۳۲ است. لایه‌ها از بالا شماره دارند.');
      var host = G.el('div', 'ol-sim', root), sv = svgEl(host, 460, 380, 'هفت لایهٔ رسوبی با فسیل‌ها');
      S(sv, 'rect', { width: 460, height: 380, fill: '#fffaf0' });
      var gs = drawStrata(sv, 60, 20, 340, 48, { nums: 1 });
      var w = G.el('div', '', root), msg = G.el('div', 'ol-msg', root); msg.setAttribute('aria-live', 'polite');
      var mode = 0, need = [], got = [];
      gs.forEach(function (o, i) {
        o.g.setAttribute('role', 'button'); o.g.setAttribute('tabindex', '0'); o.g.setAttribute('aria-label', 'لایهٔ ' + FA(i + 1)); o.g.style.cursor = 'pointer';
        function hit() {
          if (!mode || got.indexOf(i) >= 0) return;
          var ok = need.indexOf(i) >= 0;
          G.answer({ id: 'm' + mode + '-' + (i + 1), q: mode === 1 ? 'لایه‌ای که باقی‌ماندهٔ جاندار ندارد' : 'قدیمی‌ترین باقی‌مانده', ans: 'لایهٔ ' + FA(i + 1), correct: need.map(function (n) { return 'لایهٔ ' + FA(n + 1); }).join(' و '), ok: ok });
          if (!ok) { M++; msg.className = 'ol-msg no'; msg.textContent = mode === 1 ? 'در این لایه باقی‌ماندهٔ جاندار هست! دقیق‌تر نگاه کن.' : 'نه؛ یادت باشد کدام لایه اوّل ته‌نشین شده است.'; o.r.setAttribute('stroke', '#e53935'); o.r.setAttribute('stroke-width', 4); setTimeout(function () { o.r.setAttribute('stroke', 'rgba(0,0,0,.25)'); o.r.setAttribute('stroke-width', 1.5); }, 700); return; }
          got.push(i); o.r.setAttribute('stroke', '#2e7d32'); o.r.setAttribute('stroke-width', 5);
          if (got.length === need.length) { mode === 1 ? step3() : step4(); }
          else { msg.className = 'ol-msg ok'; msg.textContent = 'درست! یک لایهٔ دیگر هم هست.'; }
        }
        o.g.addEventListener('click', hit); o.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
      });
      ask(w, G, { id: 'count', q: '۱ـ در این تصویر چند لایه می‌بینید؟', opts: ['۷ لایه', '۵ لایه', '۹ لایه'], why: 'اگر لایه‌ها را از بالا تا پایین با رنگ و جنس متفاوتشان بشماری، هفت لایه می‌شوند.' }, function (ok) {
        if (!ok) M++; mode = 1; need = [2, 4]; got = [];
        msg.className = 'ol-msg'; msg.textContent = '۲ـ روی لایه‌هایی بزن که در آن‌ها باقی‌ماندهٔ جانداری دیده نمی‌شود (دو لایه).';
      });
      function step3() {
        msg.className = 'ol-msg ok'; msg.textContent = 'آفرین! در لایه‌های ۳ و ۵ باقی‌ماندهٔ جانداری نیست. ۳ـ حالا روی لایه‌ای بزن که باقی‌ماندهٔ آن از همه قدیمی‌تر است.';
        gs.forEach(function (o) { o.r.setAttribute('stroke', 'rgba(0,0,0,.25)'); o.r.setAttribute('stroke-width', 1.5); });
        mode = 2; need = [6]; got = [];
      }
      function step4() {
        mode = 0; msg.className = 'ol-msg ok'; msg.textContent = 'درست! لایهٔ ۷ پایین‌ترین لایه است و باقی‌ماندهٔ آن از همه قدیمی‌تر است.';
        asks(w, G, [
          { id: 'why', q: 'چرا باقی‌ماندهٔ لایهٔ پایین‌تر قدیمی‌تر است؟', opts: ['چون لایه‌ها به‌ترتیب روی هم ته‌نشین می‌شوند و لایهٔ پایین اوّل تشکیل شده است', 'چون رنگش سبز است', 'چون از همه بزرگ‌تر است'], why: 'لایه‌ها در طول زمان روی هم ته‌نشین می‌شوند؛ هر لایه روی لایهٔ قبلی می‌نشیند، پس پایین‌ترین لایه از همه قدیمی‌تر است.' },
          { id: 'sea', q: 'در لایه‌های ۶ و ۷ فسیل ماهی، صدف و تریلوبیت هست. آن زمان آن‌جا چگونه بوده است؟', opts: ['زیر آب دریا بوده است', 'بیابان خشک بوده است', 'قلّهٔ کوه یخی بوده است'], why: 'ماهی، صدف و تریلوبیت جانوران دریایی‌اند؛ پس آن زمان آن‌جا زیر آب دریا بوده است.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 6, 6); again(w, G, start); });
      }
    }
    start();
  }

  /* ═════════ ۶) بازی «فسیل چگونه ساخته می‌شود؟» (صفحهٔ ۳۳) ═════════ */
  function fossilizeGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'با لغزندهٔ <b>ماشین زمان</b> میلیون‌ها سال جلو برو و ببین بر سر یک ماهی چه می‌آید.');
      var host = G.el('div', 'ol-sim', root), sv = svgEl(host, 460, 300, 'ماشین زمان: تشکیل فسیل ماهی');
      var water = S(sv, 'rect', { width: 460, height: 300, fill: '#4fc3f7' });
      var land = S(sv, 'rect', { width: 460, height: 300, fill: '#c5e1a5', opacity: 0 });
      var weeds = S(sv, 'g', {}); for (var i = 0; i < 6; i++) S(weeds, 'path', { d: 'M' + (30 + i * 80) + ' 250 q-10 -30 0 -60 q10 -30 0 -50', stroke: '#2e7d32', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
      var floor = S(sv, 'rect', { x: 0, y: 240, width: 460, height: 60, fill: '#a1887f' });
      var f = fish(sv, { col: '#ffb74d', col2: '#e65100' });
      var mud = [], MC = ['#8d6e63', '#bcaaa4', '#a1887f', '#d7ccc8', '#8d6e63'];
      for (var k = 0; k < 5; k++) mud.push(S(sv, 'rect', { x: 0, width: 460, height: 0, fill: MC[k], stroke: 'rgba(0,0,0,.15)' }));
      var dig = S(sv, 'g', { opacity: 0 }); txt(dig, 230, 40, '⛏️ زمین‌شناس فسیل را پیدا می‌کند!', { size: 18, fill: '#1b5e20', stroke: '#fff', sw: 5 });
      var lab = txt(sv, 230, 26, '', { size: 18, fill: '#0d47a1', stroke: '#fff', sw: 6 });
      var w = G.el('div', '', root), done = false;
      slider(root, G, { label: '⏳ ماشین زمان', min: 0, max: 100, value: 0, fmt: function (v) { return v < 25 ? 'امروزِ ماهی' : FA(Math.round(v / 100 * 7 * 10) / 10) + ' میلیون سال بعد'; }, on: function (v) {
        var p = v / 100, sink = cl((p - .15) / .2), cover = cl((p - .35) / .25), pile = cl((p - .6) / .25), dry = cl((p - .85) / .15);
        var fx = 120 + (1 - sink) * Math.sin(v / 4) * 50 + sink * 110, fy = lerp(120, 228, sink);
        f.g.setAttribute('transform', 'translate(' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ') rotate(' + (sink * 180).toFixed(0) + ') scale(.9)');
        f.body.setAttribute('opacity', (1 - cl((p - .4) / .2)).toFixed(2)); f.bones.setAttribute('opacity', cl((p - .4) / .2).toFixed(2));
        var top = 240 - cover * 20;
        mud.forEach(function (m, j) { var hh = j === 0 ? cover * 26 : cl(pile * 4 - (j - 1)) * 22, base = j === 0 ? 240 + 2 : top - (j - 1) * 22 - 6; m.setAttribute('y', (base - hh + (j === 0 ? 0 : 0)).toFixed(1)); m.setAttribute('height', hh.toFixed(1)); });
        floor.setAttribute('y', 240);
        land.setAttribute('opacity', dry.toFixed(2)); weeds.setAttribute('opacity', (1 - pile).toFixed(2));
        dig.setAttribute('opacity', cl((p - .95) / .05).toFixed(2));
        lab.textContent = p < .15 ? '۱ـ ماهی در دریا زندگی می‌کند 🐟' : p < .35 ? '۲ـ ماهی می‌میرد و روی کف دریا می‌افتد' : p < .6 ? '۳ـ گل‌ولای آن را می‌پوشاند؛ فقط استخوان می‌ماند' : '۴ـ لایه‌های رسوبی روی هم سنگ می‌شوند';
        if (v >= 100 && !done) { done = true; order(); }
      } });
      root.appendChild(w);
      function order() {
        G.el('p', 'ol-p', w, 'حالا مرحله‌های تشکیل فسیل (تصویرهای صفحهٔ ۳۳) را به ترتیب بچین:');
        var h = G.el('div', '', w), w2 = G.el('div', '', w);
        G.order(h, {
          q: 'مراحل تشکیل فسیل',
          steps: ['ماهی‌ها و جانوران صدف‌دار در دریا زندگی می‌کنند', 'پس از مرگ، بدنشان روی گل‌ولای کف دریا می‌افتد', 'گل‌ولای روی آن‌ها را می‌پوشاند و قسمت‌های نرم از بین می‌رود', 'لایه‌های رسوبی روی هم انباشته و سنگ می‌شوند و فسیل ساخته می‌شود'],
          onDone: function (m) {
            M += m;
            asks(w2, G, [
              { id: 'hard', q: 'کدام قسمت بدن جانوران بیشتر فسیل می‌شود؟', opts: ['قسمت‌های سخت مانند استخوان، دندان و صدف', 'قسمت‌های نرم مانند گوشت و پوست', 'چشم‌ها'], why: 'قسمت‌های نرم بدن زود از بین می‌روند، امّا استخوان، دندان و صدف سخت‌اند و فرصت دارند فسیل شوند.' },
              { id: 'insect', q: 'چرا فسیل حشره‌ها کم است، با این‌که تعدادشان خیلی زیاد است؟', opts: ['چون بدنشان کوچک و نرم است و استخوان ندارد', 'چون حشره‌ها هرگز نمی‌میرند', 'چون حشره‌ها فقط در آسمان‌اند'], why: 'بدن حشره کوچک و نرم است و استخوان ندارد؛ برای همین معمولاً پیش از فسیل شدن از بین می‌رود.' }
            ], function (mm) { M += mm; G.done(G.starsFor(M), 6, 6); again(w2, G, start); });
          }
        });
      }
    }
    start();
  }

  /* ═════════ ۷) بازی «ردّ پای کیست؟» (صفحه‌های ۳۳ و ۳۴) ═════════ */
  function tracksGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '<figure class="bk-fig"><img src="' + G.img('tracks.jpg') + '" alt="چهار ردّ پا: ۱ سم دوتکه، ۲ پای سه‌انگشتی باریک، ۳ پنجه، ۴ پای پرده‌دار"><figcaption>ردّ پای چهار جانور (صفحهٔ ۳۴)</figcaption></figure>';
      var w = G.el('div', '', root);
      asks(w, G, [
        { id: 't1', q: 'ردّ پای شمارهٔ ۱ (دو سمِ کشیده کنار هم) مال کدام جانور است؟', opts: ['جانور سُم‌دار مانند آهو یا گاو', 'مرغ', 'اردک'], why: 'درست! سُمِ دوتکه مال جانورانی مثل آهو، بز و گاو است.' },
        { id: 't2', q: 'ردّ پای شمارهٔ ۲ (سه انگشت باریک و جدا) مال کیست؟', opts: ['پرنده‌ای مانند مرغ', 'گربه', 'گاو'], why: 'درست! انگشت‌های باریک و جدا، ردّ پای پرنده‌ای مثل مرغ است.' },
        { id: 't3', q: 'ردّ پای شمارهٔ ۳ (یک بالشتک و چهار انگشت گرد) مال کیست؟', opts: ['سگ یا گربه', 'اردک', 'آهو'], why: 'درست! پنجه با بالشتک نرم، مال سگ یا گربه است.' },
        { id: 't4', q: 'ردّ پای شمارهٔ ۴ (سه انگشت با پرده بین آن‌ها) مال کیست؟', opts: ['اردک یا غاز', 'مرغ', 'سگ'], why: 'درست! پرده بین انگشت‌ها برای شنا کردن است.' },
        { id: 'kinds', q: '• در این شکل، چند نوع ردّ پا وجود دارد؟', opts: ['چهار نوع', 'دو نوع', 'شش نوع'], why: 'اگر شکل ردّ پاها را با هم مقایسه کنی، چهار شکل متفاوت پیدا می‌کنی؛ پس چهار نوع جانور از آن‌جا گذشته‌اند.' },
        { id: 'birds', q: '• چند ردّ پای پرنده را می‌بینید؟', opts: ['دو ردّ پا: شمارهٔ ۲ و شمارهٔ ۴', 'یک ردّ پا: شمارهٔ ۳', 'سه ردّ پا: شمارهٔ ۱، ۲ و ۳'], why: 'ردّ پای پرنده انگشت‌های باریک و جدا از هم دارد؛ ردّ پاهای شمارهٔ ۲ و ۴ این شکل را دارند.' },
        { id: 'water', q: '• کدام ردّ پا مربوط به پرنده‌ای است که در کنار آب زندگی می‌کند؟', opts: ['شمارهٔ ۴؛ چون بین انگشت‌هایش پرده دارد', 'شمارهٔ ۲', 'شمارهٔ ۱'], why: 'پرنده‌های آبزی مثل اردک بین انگشت‌هایشان پرده دارند تا شنا کنند؛ ردّ پای شمارهٔ ۴ این پرده را نشان می‌دهد.' },
        { id: 'ramz', q: '🗝️ رمزگشایی: از ردّ پاهای پشت سر هم چه چیزی را نمی‌توان فهمید؟', opts: ['رنگ پوست جانور', 'جهت حرکت جانور', 'اندازهٔ تقریبی جانور'], why: 'ردّ پا شکل و اندازهٔ پا و جهت حرکت را نشان می‌دهد، امّا رنگ پوست روی گل نمی‌ماند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 8, 8); again(w, G, start); });
    }
    start();
  }

  /* ═════════ ۸) بازی «فسیل‌ها چه می‌گویند؟» (صفحهٔ ۳۴) ═════════ */
  function regionsGame(root, G) {
    root.innerHTML = '<div class="bk-grid" style="margin-bottom:10px">' + [['r-shell.jpg', 'فسیل تعدادی صدف'], ['r-fern.jpg', 'فسیل گیاه سرخس'], ['r-fish.jpg', 'فسیل ماهی']].map(function (x) {
      return '<figure class="bk-fig"><img src="' + G.img(x[0]) + '" alt="' + x[1] + '"><figcaption>' + x[1] + '</figcaption></figure>';
    }).join('') + '</div><p class="ol-p">هر فسیل را در جعبهٔ درست بگذار: جایی که آن پیدا شده، در گذشته چگونه بوده است؟</p><div data-s></div>';
    var host = root.querySelector('[data-s]'), M = 0;
    G.sort(host, {
      q: 'این فسیل دربارهٔ گذشتهٔ منطقه چه می‌گوید؟',
      bins: [{ k: 'w', title: '🌊 روزگاری زیر آب بوده' }, { k: 'l', title: '🌿 خشکی پر از گیاه، گرم و مرطوب' }],
      items: [
        { t: 'فسیل تعدادی صدف', k: 'w', why: 'درست! صدف‌ها در آب زندگی می‌کنند؛ پس آن‌جا روزگاری زیر آب دریا بوده است.' },
        { t: 'فسیل ماهی', k: 'w', why: 'درست! ماهی فقط در آب زندگی می‌کند.' },
        { t: 'فسیل گیاه سرخس', k: 'l', why: 'درست! سرخس در خشکیِ گرم و مرطوب و پرگیاه می‌روید.' },
        { t: 'فسیل صدف مارپیچ', k: 'w', why: 'صدف‌ها در آب زندگی می‌کنند؛ پس جایی که فسیل صدف دارد، روزگاری زیر آب بوده است.' }, { t: 'فسیل تریلوبیت (جانور دریایی)', k: 'w', why: 'تریلوبیت جانوری دریایی بوده؛ پس فسیلش نشان می‌دهد آن‌جا روزی دریا بوده است.' }, { t: 'فسیل مرجان', k: 'w', why: 'مرجان‌ها در دریاهای گرم زندگی می‌کنند؛ فسیل مرجان یعنی آن‌جا زیر آب بوده است.' },
        { t: 'فسیل برگ درخت', k: 'l', why: 'درخت در خشکی می‌روید؛ فسیل برگ نشان می‌دهد آن‌جا خشکیِ پر از گیاه بوده است.' }, { t: 'فسیل تنهٔ درخت', k: 'l', why: 'تنهٔ درخت مال جنگل‌های خشکی است؛ پس آن‌جا روزی خشکیِ پر از گیاه بوده است.' }
      ],
      onDone: function (m) {
        M = m; var w = G.el('div', '', root);
        asks(w, G, [
          { id: 'tabriz', q: 'چرا در تبریز که دریا ندارد، فسیل ماهی پیدا شده است؟', opts: ['چون میلیون‌ها سال پیش آن‌جا آب بوده و شکل خشکی‌ها و دریاها تغییر کرده است', 'چون پرنده‌ها ماهی را به آن‌جا برده‌اند', 'چون ماهی‌ها روی خشکی هم زندگی می‌کنند'], why: 'شکل خشکی‌ها و دریاها در میلیون‌ها سال تغییر کرده؛ جایی که امروز خشکی است، روزی زیر آب بوده است.' },
          { id: 'jam', q: '📚 کدام یک از کاربردهای فسیل‌ها است؟', opts: ['فهمیدن آب و هوای گذشته و قدیمی یا جدید بودن لایه‌های زمین', 'پیش‌بینی هوای فردا', 'اندازه گرفتن دمای بدن'], why: 'فسیل‌ها نشان می‌دهند در گذشته کجا دریا یا جنگل بوده و کدام لایهٔ زمین قدیمی‌تر است.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 10, 10); });
      }
    });
  }

  /* ═════════ پویانمایی‌های فیلم درس (vis.anim) — هر کدام تابعی خالص از زمانِ u (ثانیه) است تا جلو و عقب بردن فیلم درست کار کند ═════════ */
  var F = OLOOM.kit.fx, seg = F.seg, back = F.back;
  var COL = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a'];
  function skyRect(sv, top, bot) { return S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); }
  function hills(sv, y, c1, c2, amp) { return S(sv, 'path', { d: 'M0 ' + y + ' Q190 ' + (y - amp) + ' 380 ' + (y - amp * .3) + ' T760 ' + (y - amp * .5) + ' V528 H0 Z', fill: F.grad(sv, [[c1, 0], [c2, 1]]) }); }
  function sparkles(sv, n, box, col) { var a = []; for (var i = 0; i < n; i++) a.push({ el: F.star(sv, 0, 0, 9 + (i % 3) * 4, col || '#fff59d'), x: box[0] + ((i * 137) % 997) / 997 * box[2], y: box[1] + ((i * 71) % 991) / 991 * box[3], ph: i / n }); return a; }
  function twinkleAll(a, t, k) { a.forEach(function (s) { F.twinkle(s.el, s.x, s.y, t, s.ph, k == null ? 1 : k); if (k === 0) s.el.setAttribute('opacity', 0); }); }
  function bubble(sv, x, y, w, h, s, o) {
    o = o || {}; var g = S(sv, 'g', {}), inner = S(g, 'g', {});
    S(inner, 'circle', { cx: o.tx || 0, cy: h / 2 + 22, r: 7, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 3 });
    S(inner, 'circle', { cx: (o.tx || 0) * .6, cy: h / 2 + 8, r: 10, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 3 });
    S(inner, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2.4, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 4, filter: o.filter });
    s.split('\n').forEach(function (l, i, arr) { F.text(inner, 0, (i - (arr.length - 1) / 2) * 28 + 8, l, { size: o.size || 22, fill: o.fill || '#4527a0' }); });
    return { g: g, set: function (a) { F.pop(g, x, y, a); } };
  }
  function tr(el, x, y, s, r) { el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (r ? ' rotate(' + r.toFixed(1) + ')' : '') + (s != null && s !== 1 ? ' scale(' + (+s).toFixed(3) + ')' : '')); }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(2)); }
  /* دایناسور گردن‌دراز بامزه: {g, set(t, walk)} */
  function sauro(sv, o) {
    o = o || {}; var g = S(sv, 'g', {}), c = o.col || '#66bb6a', d = o.col2 || '#388e3c';
    var legs = [[-40, 1], [-14, 0], [24, 1], [48, 0]].map(function (l) { var lg = S(g, 'g', {}); S(lg, 'rect', { x: -10, y: 0, width: 22, height: 58, rx: 10, fill: l[1] ? d : c, stroke: d, 'stroke-width': 2 }); return { g: lg, x: l[0], ph: l[1] }; });
    S(g, 'path', { d: 'M-70 0 Q-140 10 -180 -20 Q-130 -10 -70 -30 Z', fill: c, stroke: d, 'stroke-width': 3 });
    S(g, 'ellipse', { cx: 0, cy: -10, rx: 82, ry: 52, fill: c, stroke: d, 'stroke-width': 3 });
    for (var i = 0; i < 5; i++) S(g, 'circle', { cx: -40 + i * 20, cy: -40 + Math.abs(i - 2) * 4, r: 7, fill: '#a5d6a7', opacity: .8 });
    var neck = S(g, 'g', {});
    S(neck, 'path', { d: 'M50 -40 Q80 -120 100 -170 L130 -160 Q110 -110 80 -10 Z', fill: c, stroke: d, 'stroke-width': 3 });
    S(neck, 'ellipse', { cx: 126, cy: -176, rx: 34, ry: 22, fill: c, stroke: d, 'stroke-width': 3 });
    S(neck, 'circle', { cx: 132, cy: -184, r: 6, fill: '#fff' }); S(neck, 'circle', { cx: 134, cy: -184, r: 3.4, fill: '#1b1b1b' });
    S(neck, 'path', { d: 'M136 -166 Q148 -160 156 -170', stroke: d, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    S(neck, 'circle', { cx: 116, cy: -168, r: 5, fill: '#ff8a80', opacity: .6 });
    return { g: g, set: function (t, walk) { legs.forEach(function (l) { tr(l.g, l.x, 26, 1, Math.sin(t * 6 + l.ph * Math.PI) * 16 * (walk || 0)); }); neck.setAttribute('transform', 'rotate(' + (Math.sin(t * 1.5) * 4).toFixed(1) + ' 60 -30)'); } };
  }
  /* دایناسور دوپای سه‌انگشتی (صاحب ردّ پای کرمان) */
  function rex(sv, o) {
    o = o || {}; var g = S(sv, 'g', {}), c = o.col || '#ffa726', d = o.col2 || '#e65100';
    var legs = [0, 1].map(function (k) { var lg = S(g, 'g', {}); S(lg, 'path', { d: 'M-12 0 Q-16 40 -4 70 L-20 84 H22 L8 70 Q16 40 12 0 Z', fill: k ? d : c, stroke: d, 'stroke-width': 2.5 }); return lg; });
    S(g, 'path', { d: 'M-40 -10 Q-120 -10 -150 -50 Q-100 -20 -40 -40 Z', fill: c, stroke: d, 'stroke-width': 3 });
    S(g, 'ellipse', { cx: 0, cy: -20, rx: 52, ry: 40, fill: c, stroke: d, 'stroke-width': 3 });
    S(g, 'path', { d: 'M30 -40 Q50 -90 70 -96 L110 -92 Q124 -80 110 -66 L74 -62 Q60 -40 44 -10 Z', fill: c, stroke: d, 'stroke-width': 3 });
    S(g, 'circle', { cx: 88, cy: -84, r: 6, fill: '#fff' }); S(g, 'circle', { cx: 90, cy: -84, r: 3.2, fill: '#1b1b1b' });
    S(g, 'path', { d: 'M96 -70 Q104 -66 112 -72', stroke: d, 'stroke-width': 2.5, fill: 'none' });
    S(g, 'path', { d: 'M36 -14 q14 6 20 18', stroke: d, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' });
    for (var i = 0; i < 4; i++) S(g, 'path', { d: 'M' + (-30 + i * 18) + ' -56 l8 -12 l8 12 Z', fill: d });
    return { g: g, set: function (t, walk) { legs.forEach(function (l, k) { l.setAttribute('transform', 'translate(' + (k ? 10 : -10) + ' 4) rotate(' + (Math.sin(t * 6 + k * Math.PI) * 20 * (walk || 0)).toFixed(1) + ')'); }); } };
  }
  function cupShape(g, x, y, s) { var c = S(g, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }); return c; }
  function magnifier(sv, r) { var g = S(sv, 'g', {}); S(g, 'rect', { x: r * .7, y: r * .6, width: r * .36, height: r * 1.3, rx: r * .16, fill: '#6d4c41', transform: 'rotate(-45 ' + r * .7 + ' ' + r * .7 + ')' }); S(g, 'circle', { r: r, fill: 'rgba(225,245,254,.25)', stroke: '#37474f', 'stroke-width': r * .16 }); S(g, 'path', { d: 'M' + (-r * .55) + ' ' + (-r * .2) + ' A' + r * .6 + ' ' + r * .6 + ' 0 0 1 ' + (-r * .1) + ' ' + (-r * .6), stroke: '#fff', 'stroke-width': r * .1, fill: 'none', 'stroke-linecap': 'round', opacity: .8 }); return g; }
  function brushTool(parent) { var b = S(parent, 'g', {}); S(b, 'rect', { x: -4, y: 40, width: 8, height: 30, rx: 3, fill: '#8d6e63' }); S(b, 'rect', { x: -8, y: 66, width: 16, height: 8, fill: '#90a4ae' }); S(b, 'path', { d: 'M-9 74 h18 l3 18 h-24 Z', fill: '#ffcc80' }); return b; }

  /* پس‌زمینهٔ متحرک این درس: نوارهای لایه‌های رسوبی، فسیل‌ها و ردّ پاهای شناور و ستاره‌های ریز */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .22 });
    ['#f4a259', '#b7bec6', '#a5c97a', '#f6dc6b', '#8fc1e3', '#f3b1b8', '#7fb77e'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (560 + i * 24) + ' Q300 ' + (540 + i * 24) + ' 680 ' + (566 + i * 24) + ' T1440 ' + (556 + i * 24) + ' V' + (586 + i * 24) + ' H-80 Z', fill: c }); });
    var fl = [], kinds = ['amm', 'leaf', 'dino', 'shell', 'fern', 'paw', 'amm', 'bird'];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .16 }), k = kinds[i % kinds.length];
      if (k === 'amm') ammonite(g, 0, 0, 22); else if (k === 'leaf') leaf(g, 0, 0, 1.2, 0, '#8d6e63'); else if (k === 'shell') shell(g, 0, 0, 1); else if (k === 'fern') fern(g, 0, 40, .5, { col: '#6d4c41' });
      else footprint(g, k, 0, 30, .45, 0, { fill: '#6d4c41' });
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, r: i * 37 });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#ffe082');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1, f.r + Math.sin(t * .4 + i) * 20); });
      twinkleAll(st, t, .8);
    };
  }

  var ANIMS = {
    /* ۱. روزگار دایناسورها: آتشفشان دودکن، سرخس‌ها، دایناسور گردن‌دراز و پرنده‌سانِ پرنده */
    dinos: function (sv) {
      skyRect(sv, '#ffcc80', '#fff3e0');
      var sun = F.sun(sv, 640, 96, 40);
      var vol = S(sv, 'g', {}); S(vol, 'path', { d: 'M60 330 L170 150 H210 L320 330 Z', fill: F.grad(sv, [['#8d6e63', 0], ['#5d4037', 1]]) }); S(vol, 'path', { d: 'M170 150 H210 L200 190 L185 175 L172 196 Z', fill: '#ff7043' });
      var smoke = []; for (var i = 0; i < 6; i++) smoke.push(S(sv, 'circle', { fill: '#bdbdbd', opacity: .6 }));
      hills(sv, 360, '#aed581', '#689f38', 40);
      var ferns = []; [[40, 470, 1.1], [330, 440, .9], [700, 460, 1.2], [520, 470, .8], [250, 480, .7]].forEach(function (p) { ferns.push(fern(sv, p[0], p[1], p[2], { col: '#2e7d32' })); });
      var sa = sauro(sv), ptero = S(sv, 'g', {});
      S(ptero, 'path', { d: 'M-50 0 Q-25 -26 0 -4 Q25 -26 50 0 Q25 -8 0 6 Q-25 -8 -50 0 Z', fill: '#8e24aa' }); S(ptero, 'path', { d: 'M0 -4 L22 -10 L6 4 Z', fill: '#6a1b9a' });
      S(sv, 'rect', { y: 470, width: 760, height: 58, fill: F.grad(sv, [['#8d6e63', 0], ['#6d4c41', 1]]) });
      var st = sparkles(sv, 6, [400, 140, 300, 120]);
      var lab = F.pill(sv, 380, 48, '', { size: 26, fill: '#bf360c' });
      return function (u) {
        sun.set(u);
        smoke.forEach(function (c, i) { var p = (u * .35 + i / 6) % 1; c.setAttribute('cx', (190 + Math.sin(p * 6 + i) * 20 + p * 60).toFixed(1)); c.setAttribute('cy', (140 - p * 140).toFixed(1)); c.setAttribute('r', (12 + p * 30).toFixed(1)); op(c, .7 * (1 - p)); });
        var x = lerp(820, 470, seg(u, 0, 3.5)); tr(sa.g, x, 400, .8); sa.set(u, u < 3.5 ? 1 : .15);
        ferns.forEach(function (f, i) { var b = f.getAttribute('transform').replace(/ rotate\([^)]*\)/, ''); f.setAttribute('transform', b + ' rotate(' + (Math.sin(u * 1.6 + i) * 4).toFixed(1) + ')'); });
        tr(ptero, (u * 120) % 980 - 100, 180 + Math.sin(u * 2) * 26, 1); ptero.firstChild.setAttribute('d', 'M-50 0 Q-25 ' + (-26 + Math.sin(u * 8) * 16).toFixed(0) + ' 0 -4 Q25 ' + (-26 + Math.sin(u * 8) * 16).toFixed(0) + ' 50 0 Q25 -8 0 6 Q-25 -8 -50 0 Z');
        twinkleAll(st, u, u > 4 ? 1 : 0);
        lab.setText(u < 3 ? '🦕 میلیون‌ها سال پیش…' : '🌍 جانورانی که امروز دیگر نیستند');
      };
    },
    /* ۲. سارا و نسرین روزنامه و کتاب می‌خوانند؛ تیتر خبر بیرون می‌پرد */
    reading: function (sv) {
      skyRect(sv, '#e3f2fd', '#fff8e1');
      S(sv, 'rect', { x: 40, y: 40, width: 200, height: 160, rx: 8, fill: '#8d6e63' }); for (var i = 0; i < 3; i++) { S(sv, 'rect', { x: 50, y: 80 + i * 40, width: 180, height: 6, fill: '#5d4037' }); for (var j = 0; j < 6; j++) S(sv, 'rect', { x: 58 + j * 28, y: 52 + i * 40, width: 20, height: 28, rx: 2, fill: COL[(i * 3 + j) % 7] }); }
      var rocks = S(sv, 'g', {}); [[600, 120, '#90a4ae'], [650, 112, '#bcaaa4'], [700, 124, '#a1887f']].forEach(function (r) { S(rocks, 'ellipse', { cx: r[0], cy: r[1], rx: 26, ry: 16, fill: r[2], stroke: '#546e7a', 'stroke-width': 2 }); });
      var kids = [F.kid(sv, 210, 290, { s: 1, girl: 1, shirt: '#ec407a', scarf: '#1a237e' }), F.kid(sv, 550, 290, { s: 1, girl: 1, shirt: '#26a69a', scarf: '#311b92', ph: .4, flip: 1 })];
      S(sv, 'rect', { x: 120, y: 380, width: 520, height: 26, rx: 6, fill: '#a1887f' }); S(sv, 'rect', { x: 150, y: 404, width: 16, height: 124, fill: '#8d6e63' }); S(sv, 'rect', { x: 594, y: 404, width: 16, height: 124, fill: '#8d6e63' });
      var paper = S(sv, 'g', {}); S(paper, 'rect', { x: -110, y: -70, width: 220, height: 140, rx: 4, fill: '#fafafa', stroke: '#bdbdbd', 'stroke-width': 2 });
      for (var k = 0; k < 6; k++) S(paper, 'rect', { x: -96, y: -30 + k * 14, width: k % 2 ? 110 : 190, height: 6, rx: 3, fill: '#cfd8dc' });
      S(paper, 'rect', { x: 20, y: -30, width: 74, height: 54, fill: '#b0bec5' }); var pf = fish(paper, { col: '#cfd8dc', col2: '#78909c' }); tr(pf.g, 57, -3, .5); op(pf.bones, 1); op(pf.body, .3);
      S(paper, 'rect', { x: -96, y: -60, width: 190, height: 16, rx: 3, fill: '#37474f' });
      var head = S(sv, 'g', {}); S(head, 'rect', { x: -230, y: -34, width: 460, height: 64, rx: 32, fill: '#fff', stroke: '#e53935', 'stroke-width': 5 }); F.text(head, 0, 10, '🐟 فسیل ماهیِ ۷ میلیون ساله در تبریز!', { size: 26, fill: '#b71c1c' });
      var mg = magnifier(sv, 34), st = sparkles(sv, 8, [180, 60, 400, 120]);
      return function (u) {
        kids.forEach(function (kd, i) { kd.set(u, { talk: (Math.floor(u / 1.6) % 2) === i, arm: 70 + Math.sin(u * 2 + i) * 6, arm2: -40, look: i ? -8 : 8 }); });
        tr(paper, 380, 340 - seg(u, .2, .8) * 20, .9 + seg(u, .2, .8) * .1, Math.sin(u * 1.4) * 2);
        tr(mg, 380 + Math.sin(u * 1.3) * 70, 320 + Math.cos(u * 1.1) * 20, 1);
        var a = cl((u - 1.6) / .6); F.pop(head, 380, 120 + Math.sin(u * 2) * 4, a); twinkleAll(st, u, a > .9 ? 1 : 0);
      };
    },
    /* ۳. چهار پرسش بچّه‌ها در حباب‌های فکر */
    questions: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      S(sv, 'rect', { x: 200, y: 22, width: 360, height: 76, rx: 14, fill: '#2e5d4b', stroke: '#8d6e63', 'stroke-width': 9 });
      F.text(sv, 380, 72, 'فسیل چیست؟ 🦴', { size: 32, fill: '#f1f8e9' });
      S(sv, 'rect', { y: 448, width: 760, height: 80, fill: F.grad(sv, [['#d7ccc8', 0], ['#bcaaa4', 1]]) });
      var sh = F.filt(sv, 'shadow', 4), X = [650, 470, 290, 110];
      var kids = [F.kid(sv, X[0], 330, { s: .82, girl: 1, shirt: '#ec407a', scarf: '#1a237e' }), F.kid(sv, X[1], 334, { s: .82, girl: 1, shirt: '#26a69a', scarf: '#311b92', ph: .3 }), F.kid(sv, X[2], 330, { s: .82, girl: 1, shirt: '#ffa726', scarf: '#4a148c', ph: .6 }), F.kid(sv, X[3], 334, { s: .82, girl: 1, shirt: '#5c6bc0', scarf: '#004d40', ph: .9 })];
      var Q = ['فسیل\nچیست؟', 'تبریز که\nدریا ندارد!', 'بقیهٔ بدن\nماهی چه شد؟', 'چطور تا امروز\nباقی ماند؟'], C = ['#d81b60', '#00897b', '#ef6c00', '#3949ab'];
      var bub = Q.map(function (q, i) { return bubble(sv, X[i], 190 + (i % 2) * 22, 168, 72, q, { size: 19, filter: sh, stroke: C[i], fill: C[i] }); });
      var T = [.2, 1.8, 3.4, 5];
      var qs = []; for (var i = 0; i < 8; i++) qs.push(F.text(sv, 0, 0, '؟', { size: 28 + i % 3 * 10, fill: COL[i % 7], stroke: '#fff', sw: 4 }));
      return function (u) {
        kids.forEach(function (k, i) { var on = u >= T[i] && u < T[i] + 1.6; k.set(u, { talk: on, arm: on ? 130 + Math.sin(u * 5) * 12 : 6, jump: on ? .25 : 0, look: on ? 0 : -6 }); });
        bub.forEach(function (b, i) { b.set(cl((u - T[i]) / .6)); });
        qs.forEach(function (q, i) { var p = ((u * .18 + i / 8) % 1); q.setAttribute('x', (60 + (i * 89) % 660).toFixed(1)); q.setAttribute('y', (440 - p * 330).toFixed(1)); op(q, Math.sin(p * Math.PI) * .9); });
      };
    },
    /* ۴. صاف کردن گل با قاشق، فشار دادن دست و برداشتن آن */
    clay: function (sv) {
      skyRect(sv, '#fff3e0', '#ffe0b2');
      S(sv, 'rect', { y: 380, width: 760, height: 148, fill: '#d7b48a' }); S(sv, 'rect', { y: 374, width: 760, height: 10, fill: '#a1775a' });
      S(sv, 'ellipse', { cx: 380, cy: 360, rx: 260, ry: 60, fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 4 });
      S(sv, 'ellipse', { cx: 380, cy: 346, rx: 236, ry: 48, fill: CLAY, stroke: CLAYD, 'stroke-width': 3 });
      var lumps = S(sv, 'g', {}); [[260, 340, 30], [340, 330, 36], [420, 336, 28], [500, 344, 32], [380, 360, 24]].forEach(function (c) { S(lumps, 'ellipse', { cx: c[0], cy: c[1], rx: c[2] * 1.3, ry: c[2] * .55, fill: CLAY, stroke: CLAYD, 'stroke-width': 2.5 }); });
      var printG = S(sv, 'g', {}); var pr = hand(printG, { x: 0, y: 0, s: 1, fill: CLAYD, stroke: '#6b4a2d', lines: true, lc: 'rgba(255,230,200,.5)' }); void pr;
      var spoon = S(sv, 'g', {}); S(spoon, 'ellipse', { cx: 0, cy: 0, rx: 30, ry: 14, fill: '#cfd8dc', stroke: '#78909c', 'stroke-width': 3 }); S(spoon, 'rect', { x: 26, y: -6, width: 120, height: 12, rx: 6, fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 2 });
      var hg = S(sv, 'g', {}); hand(hg, { x: 0, y: 0, s: 1, lines: true, nails: true });
      var drops = []; for (var i = 0; i < 5; i++) drops.push(S(sv, 'circle', { r: 5, fill: '#4fc3f7' }));
      var st = sparkles(sv, 8, [220, 270, 320, 120]);
      var lab = F.pill(sv, 380, 46, '', { size: 26, fill: '#5d4037' });
      return function (u) {
        var sm = seg(u, .2, 1.8), down = seg(u, 2.3, .7), up = seg(u, 3.6, .8);
        tr(spoon, 240 + Math.sin(sm * Math.PI * 3) * 140 + sm * 40, 330 - Math.abs(Math.sin(sm * Math.PI * 6)) * 6, 1); op(spoon, sm > 0 && sm < 1 ? 1 : 0);
        op(lumps, 1 - sm);
        var hy = lerp(150, 300, down) - up * 170;
        tr(hg, 380, hy - 20, 1.9 - down * .2); op(hg, u < 2.1 ? 0 : 1 - up * .4);
        printG.setAttribute('transform', 'translate(380 344) scale(1.6 ' + (.32 * cl(up * 3)).toFixed(3) + ')'); op(printG, up > 0 ? 1 : 0);
        drops.forEach(function (d, i) { var p = ((u * 1.2 + i / 5) % 1); d.setAttribute('cx', (340 + i * 20).toFixed(1)); d.setAttribute('cy', (hy + 40 + p * 40).toFixed(1)); op(d, u > 2.1 && down < 1 ? (1 - p) : 0); d.setAttribute('cy', (hy + 80 + p * 40).toFixed(1)); });
        twinkleAll(st, u, up > .8 ? 1 : 0);
        lab.setText(u < 2.1 ? '🥄 ۱. سطح گل را صاف کن' : u < 3.6 ? '✋ ۲. دست مرطوب را فشار بده' : '✨ اثر دستت روی گل ماند!');
      };
    },
    /* ۵. ذرّه‌بین روی اثر دست؛ داخل عدسی خطوط ریز و اثر انگشت درشت دیده می‌شود */
    loupe: function (sv) {
      skyRect(sv, '#efebe9', '#d7ccc8');
      S(sv, 'rect', { x: 120, y: 40, width: 520, height: 450, rx: 40, fill: CLAY, stroke: CLAYD, 'stroke-width': 5 });
      hand(sv, { x: 380, y: 300, s: 2.1, fill: CLAYD, stroke: '#6b4a2d', lines: true, lc: 'rgba(255,230,200,.55)', lw: 1.6 });
      var cid = F.id('lp'), cp = S(F.defs(sv), 'clipPath', { id: cid }), cc = S(cp, 'circle', { r: 92 });
      var zoom = S(sv, 'g', { 'clip-path': 'url(#' + cid + ')' }), zin = S(zoom, 'g', {});
      S(zin, 'rect', { x: -400, y: -400, width: 1600, height: 1600, fill: '#7a5636' });
      for (var r = 8; r < 140; r += 9) S(zin, 'ellipse', { cx: 0, cy: 0, rx: r * 1.25, ry: r, fill: 'none', stroke: 'rgba(255,225,190,.8)', 'stroke-width': 3.2 });
      for (var k = 0; k < 6; k++) S(zin, 'path', { d: 'M-160 ' + (-90 + k * 36) + ' Q0 ' + (-120 + k * 36) + ' 160 ' + (-80 + k * 36), stroke: 'rgba(60,30,10,.55)', 'stroke-width': 2, fill: 'none' });
      var mg = magnifier(sv, 96);
      var lab = F.pill(sv, 380, 40, '', { size: 25, fill: '#4e342e' });
      return function (u) {
        var x = 380 + Math.sin(u * .8) * 150, y = 230 + Math.cos(u * .6) * 80;
        cc.setAttribute('cx', x.toFixed(1)); cc.setAttribute('cy', y.toFixed(1)); tr(zin, x, y, 1, u * 4); tr(mg, x, y, 1);
        lab.setText(Math.floor(u / 3) % 2 ? '🔍 نقش سر انگشتان' : '🔍 خطوط ریز کف دست');
      };
    },
    /* ۶. اندازه گرفتن طول انگشت‌ها با خط‌کش؛ عددها روی هر انگشت می‌نشیند */
    measure: function (sv) {
      skyRect(sv, '#e8f5e9', '#fffde7');
      var H = { x: 380, y: 380, s: 2, w: 70, L: [34, 50, 56, 52, 40] };
      hand(sv, { x: H.x, y: H.y, s: H.s, fill: CLAYD, stroke: '#6b4a2d', lines: true, lc: 'rgba(255,230,200,.5)' });
      var ru = S(sv, 'g', {}); S(ru, 'rect', { x: -14, y: -150, width: 28, height: 150, rx: 3, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 2 });
      for (var i = 0; i <= 15; i++) S(ru, 'line', { x1: -14, y1: -i * 10, x2: -14 + (i % 5 ? 8 : 14), y2: -i * 10, stroke: '#5d4037', 'stroke-width': 1.5 });
      var fw = H.w * .235, cm = ['۵', '۶', '۷', '۶٫۵', '۵'], FX = [], tags = [];
      for (var k = 1; k < 5; k++) FX.push([H.x + (-H.w / 2 + fw * .55 + (k - 1) * (H.w - fw * 1.1) / 3) * H.s, H.y - H.w * .51 * H.s, H.L[k] * H.s]);
      FX.unshift([H.x + (-H.w / 2 - 14) * H.s, H.y - 4 * H.s, H.L[0] * H.s]);
      var ord = [1, 2, 3, 4, 0];
      var TX = [120, 245, 380, 515, 640];
      ord.forEach(function (fi, j) { var ln = S(sv, 'line', { x1: TX[fi], y1: 132, x2: FX[fi][0], y2: FX[fi][1] - FX[fi][2] + (fi ? 0 : 30), stroke: '#66bb6a', 'stroke-width': 3, 'stroke-dasharray': '6 4' }); var t = F.pill(sv, 0, 0, cm[fi] + ' سانتی‌متر', { size: 17, bg: '#fff', fill: '#1b5e20', stroke: '#66bb6a' }); tags.push({ t: t, f: FX[fi], j: j, x: TX[fi], ln: ln }); });
      var lab = F.pill(sv, 380, 40, '📏 طول هر انگشت را اندازه بگیر', { size: 24, fill: '#1b5e20' });
      return function (u) {
        var j = Math.min(4, Math.floor(u / 1.3)), f = FX[ord[j]], p = seg(u - j * 1.3, 0, .5);
        tr(ru, f[0] + 20, f[1] + 4, 1, fi0(ord[j]) * p);
        tags.forEach(function (t) { var a = cl((u - t.j * 1.3 - .6) / .4); F.pop(t.t.g, t.x, 112, a); op(t.ln, a); });
        void lab;
      };
      function fi0(k) { return k === 0 ? -50 : (k - 2.5) * 5; }
    },
    /* ۷. چهار اثر دست هم‌گروه‌ها با اندازه‌های گوناگون؛ ذرّه‌بین مقایسه می‌کند */
    hands: function (sv) {
      skyRect(sv, '#f3e5f5', '#fff8e1');
      var cards = PEOPLE.map(function (p, i) { var g = S(sv, 'g', {}); S(g, 'rect', { x: -78, y: -110, width: 156, height: 210, rx: 18, fill: '#e6c9a3', stroke: '#a1775a', 'stroke-width': 3 }); hand(g, { x: 0, y: 30, s: .95, w: p.w, L: p.L, q: p.q, lines: true, fill: CLAYD, stroke: '#6b4a2d', lc: 'rgba(255,230,200,.55)' }); F.text(g, 0, 128, p.n, { size: 22, fill: p.c, stroke: '#fff', sw: 5 }); return g; });
      var mg = magnifier(sv, 50), lab = F.pill(sv, 380, 40, '', { size: 24, fill: '#6a1b9a' });
      var neq = []; for (var i = 0; i < 3; i++) neq.push(F.text(sv, 0, 0, '≠', { size: 40, fill: '#e53935', stroke: '#fff', sw: 5 }));
      return function (u) {
        cards.forEach(function (c, i) { var a = cl((u - i * .4) / .5); tr(c, 110 + i * 180, 290 + (1 - back(a)) * 60 + Math.sin(u * 2 + i) * 4, Math.max(.01, back(a))); op(c, a * 3); });
        neq.forEach(function (n, i) { n.setAttribute('x', 200 + i * 180); n.setAttribute('y', 300); op(n, cl((u - 2.4 - i * .3) / .4)); });
        var k = Math.floor(u / 1.2) % 4; tr(mg, 110 + k * 180 + Math.sin(u * 3) * 10, 250, 1);
        lab.setText(u < 2.4 ? '✋ همه ۵ انگشت دارند…' : '📐 امّا اندازه و خطوطشان فرق دارد!');
      };
    },
    /* ۸. این اثر دست مال کیست؟ اثر با یکی از بچه‌ها جور می‌شود */
    whose: function (sv) {
      skyRect(sv, '#e1f5fe', '#fffde7');
      var pr = S(sv, 'g', {}); S(pr, 'rect', { x: -90, y: -120, width: 180, height: 220, rx: 20, fill: '#e6c9a3', stroke: '#a1775a', 'stroke-width': 4 }); var P = PEOPLE[2]; hand(pr, { x: 0, y: 30, s: 1.05, w: P.w, L: P.L, q: P.q, lines: true, flip: 1, fill: CLAYD, stroke: '#6b4a2d', lc: 'rgba(255,230,200,.55)' });
      var qm = F.text(sv, 380, 450, '؟', { size: 70, fill: '#e53935', stroke: '#fff', sw: 6 });
      var X = [80, 205, 555, 680], kids = PEOPLE.map(function (p, i) { return F.kid(sv, X[i], 330, { s: .8, girl: i % 2 === 0, shirt: p.c, scarf: '#1a237e', ph: i * .3, hair: '#3e2723' }); });
      var names = PEOPLE.map(function (p, i) { return F.text(sv, X[i], 470, p.n, { size: 22, fill: p.c, stroke: '#fff', sw: 5 }); });
      var ring = S(sv, 'circle', { cx: X[2], cy: 360, r: 88, fill: 'none', stroke: '#43a047', 'stroke-width': 7, 'stroke-dasharray': '14 8' });
      var ok = F.pill(sv, X[2], 210, '✓ اثر دست نسرین!', { size: 22, fill: '#1b5e20', stroke: '#66bb6a' });
      var st = sparkles(sv, 8, [440, 220, 180, 200]); void names;
      return function (u) {
        tr(pr, 380, 250 + Math.sin(u * 2) * 5, .82); op(qm, u < 3.4 ? .5 + .5 * Math.sin(u * 5) : 0);
        var scan = Math.floor(u / .8) % 4, fin = u > 3.4;
        kids.forEach(function (k, i) { var on = fin ? i === 2 : i === scan; k.set(u, { look: i < 2 ? 10 : -10, jump: on && fin ? 1 : 0, arm: on ? 140 + Math.sin(u * 6) * 14 : 8, talk: on }); });
        var a = cl((u - 3.4) / .5); op(ring, a); ring.setAttribute('stroke-dashoffset', (u * 30).toFixed(0)); F.pop(ok.g, X[2], 210, a); twinkleAll(st, u, a > .9 ? 1 : 0);
      };
    },
    /* ۹. نکتهٔ بهداشتی: شستن دست زیر شیر آب با صابون و حباب‌های رنگی */
    wash: function (sv) {
      skyRect(sv, '#e0f7fa', '#ffffff');
      for (var i = 0; i < 8; i++) for (var j = 0; j < 5; j++) S(sv, 'rect', { x: i * 96, y: j * 76, width: 94, height: 74, fill: (i + j) % 2 ? '#e0f2f1' : '#f1f8e9' });
      S(sv, 'path', { d: 'M150 420 H610 Q600 500 380 510 Q160 500 150 420 Z', fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 4 });
      var tap = S(sv, 'g', {}); S(tap, 'rect', { x: 340, y: 60, width: 30, height: 70, fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 3 }); S(tap, 'path', { d: 'M355 128 h60 v26 h-26 v20 h-34 Z', fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 3 });
      var stream = S(sv, 'rect', { x: 382, y: 172, width: 16, height: 0, rx: 8, fill: 'rgba(79,195,247,.75)' });
      var soap = S(sv, 'g', {}); S(soap, 'rect', { x: -40, y: -20, width: 80, height: 40, rx: 16, fill: '#f48fb1', stroke: '#c2185b', 'stroke-width': 3 }); F.text(soap, 0, 9, 'صابون', { size: 18, fill: '#fff' });
      var h1 = S(sv, 'g', {}), h2 = S(sv, 'g', {}); hand(h1, { s: 1.1, nails: true, lines: true }); hand(h2, { s: 1.1, flip: 1, nails: true, lines: true });
      var bubs = []; for (var k = 0; k < 22; k++) bubs.push(S(sv, 'circle', { fill: 'rgba(255,255,255,.55)', stroke: COL[k % 7], 'stroke-width': 2 }));
      var st = sparkles(sv, 8, [260, 200, 260, 160]);
      var lab = F.pill(sv, 380, 40, '', { size: 26, fill: '#00695c' });
      return function (u) {
        stream.setAttribute('height', (seg(u, .1, .4) * 210).toFixed(0));
        var rub = seg(u, 1.2, .4);
        tr(h1, 350 + Math.sin(u * 7) * 12 * rub, 320, 1, 20); tr(h2, 420 - Math.sin(u * 7) * 12 * rub, 320, 1, -20);
        tr(soap, lerp(640, 680, rub), 440, 1, Math.sin(u * 3) * 6);
        bubs.forEach(function (b, i) { var p = ((u * .4 + i / 22) % 1); b.setAttribute('cx', (300 + (i * 53) % 180 + Math.sin(u * 2 + i) * 16).toFixed(1)); b.setAttribute('cy', (340 - p * 280).toFixed(1)); b.setAttribute('r', (6 + (i % 4) * 4).toFixed(0)); op(b, rub * Math.sin(p * Math.PI)); });
        twinkleAll(st, u, u > 4 ? 1 : 0);
        lab.setText(u < 1.2 ? '🚰 دست‌ها را خیس کن' : u < 4 ? '🧼 با صابون خوب بشوی' : '✨ دست‌ها تمیز شد!');
      };
    },
    /* ۱۰. دایناسور دوپا از زمین گل‌آلود می‌گذرد؛ ردّ پایش می‌ماند و میلیون‌ها سال بعد سنگ می‌شود */
    dinoTrack: function (sv) {
      skyRect(sv, '#ffe0b2', '#fff8e1');
      var sun = F.sun(sv, 650, 80, 34);
      fern(sv, 60, 300, 1.1, { col: '#558b2f' }); fern(sv, 700, 290, 1, { col: '#558b2f' });
      var mud = S(sv, 'path', { d: 'M0 280 Q380 250 760 280 V528 H0 Z', fill: '#8d6e63' });
      var stone = S(sv, 'path', { d: 'M0 280 Q380 250 760 280 V528 H0 Z', fill: '#78909c', opacity: 0 });
      var prints = []; for (var i = 0; i < 6; i++) prints.push(footprint(sv, 'dino', 0, 0, .55, 90 - 90, { fill: '#5d4037' }));
      var PX = [640, 540, 440, 340, 240, 140], PY = [400, 440, 400, 440, 400, 440];
      var rx = rex(sv);
      var ruler = S(sv, 'g', {}); S(ruler, 'rect', { x: -4, y: -64, width: 70, height: 20, rx: 3, fill: '#eceff1', stroke: '#78909c', 'stroke-width': 2 }); for (var k = 0; k <= 6; k++) S(ruler, 'line', { x1: k * 10, y1: -64, x2: k * 10, y2: -54, stroke: '#37474f' });
      var lab = F.pill(sv, 380, 40, '', { size: 25, fill: '#4e342e' }), len = F.pill(sv, 0, 0, '۳۲ سانتی‌متر', { size: 18, fill: '#c62828', stroke: '#ef9a9a' });
      return function (u) {
        sun.set(u);
        var x = lerp(820, -160, cl(u / 5)); rx.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 330) scale(-.9 .9)'); rx.set(u, 1);
        prints.forEach(function (p, i) { var vis = x < PX[i] - 20 ? 1 : 0; tr(p, PX[i], PY[i] + 40, .55, -90); op(p, vis); });
        var age = seg(u, 5.2, 1.4); op(stone, age); prints.forEach(function (p) { p.firstChild.setAttribute('fill', age > .5 ? '#455a64' : '#5d4037'); });
        tr(ruler, PX[2] - 30, PY[2] + 6, 1, 0); op(ruler, cl((u - 6.4) / .4)); F.pop(len.g, PX[2], PY[2] - 74, cl((u - 6.6) / .4));
        lab.setText(u < 5 ? '🦖 دایناسور از زمین نرم می‌گذرد…' : '🪨 میلیون‌ها سال بعد: ردّ پا در سنگ!');
      };
    },
    /* ۱۱. ردّ پای بزرگسال و کودک روی ماسهٔ ساحل */
    beach: function (sv) {
      skyRect(sv, '#81d4fa', '#e1f5fe');
      var sun = F.sun(sv, 120, 80, 34);
      var sea = S(sv, 'path', { fill: '#29b6f6' });
      S(sv, 'path', { d: 'M0 230 Q380 210 760 236 V528 H0 Z', fill: F.grad(sv, [['#ffe0b2', 0], ['#ffcc80', 1]]) });
      var A = [], C = [];
      for (var i = 0; i < 6; i++) { A.push(footprint(sv, 'foot', 0, 0, .55, 0, { fill: '#d39e5f' })); C.push(footprint(sv, 'foot', 0, 0, .34, 0, { fill: '#c98f4f' })); }
      var shellG = shell(sv, 640, 470, .9);
      var t1 = F.pill(sv, 230, 160, '👣 بزرگسال', { size: 20, fill: '#5d4037' }), t2 = F.pill(sv, 540, 160, '👣 کودک', { size: 20, fill: '#5d4037' });
      var lab = F.pill(sv, 380, 40, '', { size: 24, fill: '#01579b' }); void shellG;
      return function (u) {
        sun.set(u);
        var w = Math.sin(u * 1.4) * 10; sea.setAttribute('d', 'M0 150 H760 V' + (240 + w) + ' Q570 ' + (226 - w) + ' 380 ' + (240 + w) + ' T0 ' + (236 - w) + ' Z');
        A.forEach(function (p, i) { var a = cl((u - i * .5) / .3); tr(p, 230 + (i % 2 ? 24 : -24), 500 - i * 50, .55, i % 2 ? 8 : -8); if (i % 2) p.setAttribute('transform', p.getAttribute('transform') + ' scale(-1 1)'); op(p, a); });
        C.forEach(function (p, i) { var a = cl((u - i * .5 - .25) / .3); tr(p, 540 + (i % 2 ? 14 : -14), 500 - i * 38, .34, i % 2 ? 8 : -8); if (i % 2) p.setAttribute('transform', p.getAttribute('transform') + ' scale(-1 1)'); op(p, a); });
        F.pop(t1.g, 230, 160, cl((u - 2.4) / .4)); F.pop(t2.g, 540, 160, cl((u - 2.8) / .4));
        lab.setText(u < 3.2 ? '🏖️ ردّ پای دو نفر روی ماسه' : '📏 بزرگ و کوچک؛ هر دو به یک سو می‌روند');
      };
    },
    /* ۱۲. زمین‌شناس با برس لایه‌های رسوبی را می‌کَند و اسکلت فسیل پیدا می‌شود */
    dig: function (sv) {
      skyRect(sv, '#b3e5fc', '#e1f5fe');
      var sun = F.sun(sv, 660, 70, 30);
      var LY = ['#d7a86e', '#c58b5a', '#e6c47d', '#a1887f', '#8d6e63'];
      LY.forEach(function (c, i) { S(sv, 'path', { d: 'M0 ' + (200 + i * 66) + ' Q380 ' + (186 + i * 66) + ' 760 ' + (204 + i * 66) + ' V528 H0 Z', fill: c, stroke: 'rgba(0,0,0,.12)', 'stroke-width': 2 }); });
      var pit = S(sv, 'path', { d: 'M150 300 Q380 280 610 300 L580 470 Q380 490 180 470 Z', fill: '#bfa07a', stroke: '#8d6e63', 'stroke-width': 3 });
      var sk = S(sv, 'g', {}); var BN = [];
      S(sk, 'path', { d: 'M220 400 Q300 360 380 380 Q460 400 520 380', stroke: '#fff8e1', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' });
      for (var i = 0; i < 9; i++) BN.push(S(sk, 'path', { d: 'M' + (280 + i * 22) + ' ' + (372 + Math.abs(i - 4) * 2) + ' q6 24 -2 46', stroke: '#fff8e1', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }));
      S(sk, 'path', { d: 'M520 380 q30 -30 60 -20 q14 16 -6 30 q-30 8 -54 -10 Z', fill: '#fff8e1', stroke: '#bcaaa4', 'stroke-width': 2 }); S(sk, 'circle', { cx: 560, cy: 372, r: 6, fill: '#8d6e63' });
      bone(sk, 300, 440, 1, 60); bone(sk, 450, 440, 1, -60);
      var cover = []; for (var r = 0; r < 4; r++) for (var c = 0; c < 10; c++) cover.push(S(sv, 'rect', { x: 200 + c * 38, y: 330 + r * 34, width: 39, height: 35, fill: '#bfa07a' }));
      var kd = F.kid(sv, 650, 250, { s: .85, shirt: '#ff7043', flip: 1 }); var vest = S(kd.g.firstChild, 'path', { d: 'M-26 36 L26 36 L24 96 L-24 96 Z', fill: 'rgba(255,152,0,.55)' }); void vest;
      var br = brushTool(kd.arm);
      var dust = []; for (var d = 0; d < 16; d++) dust.push(S(sv, 'circle', { r: 3 + d % 3, fill: '#d7ccc8' }));
      var lab = F.pill(sv, 380, 40, '', { size: 24, fill: '#4e342e' }); void br; void pit;
      return function (u) {
        sun.set(u);
        var p = seg(u, .3, 5); kd.set(u, { arm: 60 + Math.sin(u * 10) * 18, arm2: -10, look: 14 });
        cover.forEach(function (c, i) { var th = ((i * 37) % 40) / 40; op(c, p > th ? 0 : 1); });
        dust.forEach(function (c, i) { var q = ((u * 1.6 + i / 16) % 1); c.setAttribute('cx', (520 - q * 80 + Math.sin(i) * 30).toFixed(1)); c.setAttribute('cy', (360 - q * 90 - (i % 4) * 8).toFixed(1)); op(c, p < 1 ? (1 - q) * .8 : 0); });
        lab.setText(p < .5 ? '🖌️ کندن با دقّت…' : p < 1 ? '🦴 استخوان‌ها پیدا می‌شوند!' : '🎉 یک اسکلت سالم از دل لایه‌ها!');
      };
    }
  };

  /* ۱۳ تا ۱۷. لیوان کاوشگری صفحهٔ ۳۰ و ۳۱ — یک پویانمایی با ۵ مرحله */
  function cupAnim(stage) {
    return function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      S(sv, 'rect', { y: 440, width: 760, height: 88, fill: '#d7b48a' }); S(sv, 'rect', { y: 434, width: 760, height: 8, fill: '#a1775a' });
      var CX = 300, TOP = 150, BOT = 430, WT = 150, WB = 110;
      function xAt(y, side) { var k = (y - TOP) / (BOT - TOP), hw = lerp(WT, WB, k) / 2; return CX + side * hw; }
      function band(y1, y2, fill) { return S(sv, 'path', { d: 'M' + xAt(y1, -1) + ' ' + y1 + ' L' + xAt(y1, 1) + ' ' + y1 + ' L' + xAt(y2, 1) + ' ' + y2 + ' L' + xAt(y2, -1) + ' ' + y2 + ' Z', fill: fill }); }
      var H = 50, L0 = BOT - 4;
      var Ls = [{ c: '#6d4c41', y: L0, h: H, n: 'خاک معمولی' }, { c: '#795548', y: L0 - H, h: H * .7, n: 'خاک معمولی' }, { c: '#e8c66f', y: L0 - H * 1.7, h: H * .6, n: 'ماسه' }, { c: '#f1d58c', y: L0 - H * 2.3, h: H * .6, n: 'ماسه' }, { c: '#c1774f', y: L0 - H * 2.9, h: H * 1.1, n: 'خاک رس' }];
      var bands = Ls.map(function (l) { return band(l.y - l.h, l.y, l.c); });
      var sf = starfish(sv, CX - 8, L0 - H - 4, .9), sh = shell(sv, CX + 12, L0 - H * 2.3 - 6, .8);
      var water = band(TOP + 20, L0 - H * 4, 'rgba(79,195,247,.55)');
      var cupO = S(sv, 'path', { d: 'M' + xAt(TOP, -1) + ' ' + TOP + ' L' + xAt(BOT, -1) + ' ' + BOT + ' L' + xAt(BOT, 1) + ' ' + BOT + ' L' + xAt(TOP, 1) + ' ' + TOP, fill: 'rgba(255,255,255,.35)', stroke: '#90a4ae', 'stroke-width': 5, 'stroke-linejoin': 'round' });
      var rim = S(sv, 'ellipse', { cx: CX, cy: TOP, rx: WT / 2, ry: 10, fill: 'none', stroke: '#90a4ae', 'stroke-width': 4 });
      var holes = S(sv, 'g', {}); for (var i = 0; i < 4; i++) S(holes, 'circle', { cx: CX - 36 + i * 24, cy: BOT + 2, r: 3.5, fill: '#37474f' });
      var drips = []; for (var d = 0; d < 4; d++) drips.push(S(sv, 'circle', { r: 4, fill: '#4fc3f7' }));
      var spoon = S(sv, 'g', {}); S(spoon, 'ellipse', { cx: 0, cy: 0, rx: 26, ry: 12, fill: '#cfd8dc', stroke: '#78909c', 'stroke-width': 3 }); S(spoon, 'rect', { x: 22, y: -5, width: 110, height: 10, rx: 5, fill: '#b0bec5', stroke: '#78909c', 'stroke-width': 2 }); var load = S(spoon, 'ellipse', { cx: 0, cy: -6, rx: 20, ry: 8 });
      var grains = []; for (var gi = 0; gi < 14; gi++) grains.push(S(sv, 'circle', { r: 3 }));
      var pin = S(sv, 'g', {}); S(pin, 'rect', { x: -3, y: -60, width: 6, height: 60, fill: '#90a4ae' }); S(pin, 'circle', { cy: -64, r: 9, fill: '#e53935' });
      var glass = S(sv, 'g', {}); S(glass, 'path', { d: 'M-24 -40 L-18 30 H18 L24 -40 Z', fill: 'rgba(179,229,252,.7)', stroke: '#4fc3f7', 'stroke-width': 3 }); S(glass, 'rect', { x: -19, y: -16, width: 38, height: 44, fill: 'rgba(41,182,246,.5)' });
      var pour = S(sv, 'path', { stroke: 'rgba(41,182,246,.8)', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' });
      var sun = F.sun(sv, 620, 110, 34); var cal = F.pill(sv, 620, 210, '', { size: 20, fill: '#e65100', stroke: '#ffcc80' });
      var cut = S(sv, 'g', {}); var scis = S(sv, 'text', { 'font-size': 46, x: 0, y: 0 }); scis.textContent = '✂️'; cut.appendChild(scis);
      var cutLine = S(sv, 'line', { stroke: '#e53935', 'stroke-width': 4, 'stroke-dasharray': '10 6' });
      var kd = F.kid(sv, 560, 280, { s: .8, girl: 1, shirt: '#7e57c2', scarf: '#1a237e', flip: 1 }), brush = brushTool(kd.arm);
      var fog = [band(L0 - H * 1.7, L0 - H * 1.1, '#e8c66f'), band(L0 - H * 1.1, L0 - H * .2, '#6d4c41')];
      var tags = Ls.filter(function (l, i) { return i !== 1 && i !== 3; }).map(function (l) { return F.pill(sv, 0, 0, l.n, { size: 16, bg: '#fff', fill: '#4e342e' }); });
      var found = [F.pill(sv, 0, 0, '🐚 صدف', { size: 16, fill: '#2e7d32', stroke: '#66bb6a' }), F.pill(sv, 0, 0, '⭐ ستارهٔ دریایی', { size: 16, fill: '#2e7d32', stroke: '#66bb6a' })];
      var LBL = { 1: ['📍 سوراخ در ته لیوان', '🥄 یک قاشق خاک معمولی'], 2: ['⭐ بقایای جاندار روی خاک', '🥄 رویش خاک معمولی'], 3: ['🥄 یک قاشق ماسه', '🐚 بقایای دیگر و باز هم ماسه'], 4: ['🥄 دو قاشق خاک رس + 💧 آب', '☀️ چند روز صبر تا خشک شود'], 5: ['✂️ بریدن لیوان از کناره', '🖌️ کندن لایه‌ها و پیدا کردن بقایا'] }[stage];
      var lab = F.pill(sv, 380, 44, '', { size: 24, fill: '#4e342e' });
      var GC = { soil: '#6d4c41', sand: '#e8c66f', clay: '#c1774f' };
      return function (u) {
        /* چه لایه‌هایی از قبل هست و کدام همین حالا اضافه می‌شود */
        var pre = [0, 0, 1, 2, 4, 5][stage], pA = seg(u, .6, 1.6), pB = seg(u, 2.6, 1.6);
        var MAP = { 1: { 0: pA }, 2: { 1: pB }, 3: { 2: pA, 3: pB }, 4: { 4: pA }, 5: {} }[stage];
        bands.forEach(function (b, i) { op(b, i < pre ? 1 : MAP[i] != null ? MAP[i] : 0); });
        op(sf, stage >= 2 ? (stage === 2 ? cl((u - .2) / .4) : 1) : 0); op(sh, stage >= 3 ? (stage === 3 ? cl((u - 2.3) / .4) : 1) : 0);
        if (stage === 2) tr(sf, CX - 8, lerp(L0 - H - 120, L0 - H - 4, seg(u, .2, .6)), .9);
        if (stage === 3) tr(sh, CX + 12, lerp(L0 - H * 2.3 - 120, L0 - H * 2.3 - 6, seg(u, 2.2, .6)), .8);
        var wA = u > .5 && u < 2.3, wB = u > 2.5 && u < 4.3;
        var doing = (stage === 1 && wA) || (stage === 2 && wB) || (stage === 3 && (wA || wB)) || (stage === 4 && wA);
        var gk = stage === 1 || stage === 2 ? 'soil' : stage === 3 ? 'sand' : 'clay';
        load.setAttribute('fill', GC[gk]); tr(spoon, CX + 20 + (doing ? 0 : 200), TOP - 40 + (doing ? Math.sin(u * 4) * 6 : 0), 1, doing ? -20 - Math.sin(u * 3) * 14 : 0); op(spoon, doing ? 1 : 0);
        grains.forEach(function (g, i) { var q = ((u * 1.8 + i / 14) % 1); g.setAttribute('fill', GC[gk]); g.setAttribute('cx', (CX + 6 + Math.sin(i * 2) * 14).toFixed(1)); g.setAttribute('cy', (TOP - 30 + q * 160).toFixed(1)); op(g, doing ? 1 - q : 0); });
        op(holes, stage === 1 ? cl((u - .2) / .3) : 1); tr(pin, CX - 36 + Math.min(3, Math.floor(u / .15)) * 24, BOT + 6 + Math.sin(u * 20) * 4, 1, 180); op(pin, stage === 1 && u < .6 ? 1 : 0);
        var pw = stage === 4 ? seg(u, 2.4, 1) : 0; op(water, stage === 4 ? pw * (1 - seg(u, 4, 2)) : 0);
        tr(glass, CX + 70, TOP - 70, 1, stage === 4 && u > 2.3 && u < 3.8 ? -60 : 0); op(glass, stage === 4 && u > 2.2 && u < 3.9 ? 1 : 0);
        pour.setAttribute('d', 'M' + (CX + 46) + ' ' + (TOP - 84) + ' Q' + (CX + 20) + ' ' + (TOP - 60) + ' ' + CX + ' ' + (TOP + 20)); op(pour, stage === 4 && u > 2.5 && u < 3.6 ? 1 : 0);
        drips.forEach(function (d, i) { var q = ((u + i / 4) % 1); d.setAttribute('cx', CX - 36 + i * 24); d.setAttribute('cy', (BOT + 6 + q * 30).toFixed(1)); op(d, stage === 4 && u > 3 && u < 6 ? 1 - q : 0); });
        op(sun.g, stage === 4 ? cl((u - 4) / .5) : 0); sun.set(u); var day = Math.min(5, 1 + Math.floor(cl((u - 4.2) / 2.4) * 5)); cal.setText('📅 روز ' + FA(day)); F.pop(cal.g, 620, 210, stage === 4 ? cl((u - 4.2) / .4) : 0);
        var cp = stage === 5 ? seg(u, .3, 1.6) : 0, open = stage === 5 ? seg(u, 2, .8) : 0;
        cutLine.setAttribute('x1', xAt(TOP, 1)); cutLine.setAttribute('y1', TOP); cutLine.setAttribute('x2', lerp(xAt(TOP, 1), xAt(BOT, 1), cp)); cutLine.setAttribute('y2', lerp(TOP, BOT, cp)); op(cutLine, stage === 5 && open < 1 ? 1 : 0);
        tr(cut, lerp(xAt(TOP, 1), xAt(BOT, 1), cp) - 10, lerp(TOP, BOT, cp) + 14, 1); op(cut, stage === 5 && cp > 0 && cp < 1 ? 1 : 0);
        cupO.setAttribute('transform', 'translate(' + (open * 260).toFixed(1) + ' 0) rotate(' + (open * 20).toFixed(1) + ' ' + CX + ' ' + BOT + ')'); op(cupO, 1 - open * .8); op(rim, 1 - open);
        var bp = stage === 5 ? seg(u, 3, 3) : 0; op(fog[0], stage === 5 ? 1 - cl(bp * 2) : 0); op(fog[1], stage === 5 ? 1 - cl(bp * 2 - 1) : 0);
        kd.set(u, { arm: stage === 5 && u > 3 ? 70 + Math.sin(u * 10) * 14 : 10, look: 10, talk: stage === 5 && bp >= 1 }); op(kd.g, stage === 5 ? cl((u - 2.6) / .4) : 0); void brush;
        var ty = [L0 - H / 2, L0 - H * 2, L0 - H * 3.45];
        tags.forEach(function (t, i) { var show = stage === 5 ? cl((u - 2.4) / .4) : stage === 4 && u > 4 ? 1 : 0; F.pop(t.g, xAt(ty[i], -1) - 70, ty[i], show); });
        F.pop(found[0].g, CX + 150, L0 - H * 2.3, stage === 5 ? cl(bp * 2 - .8) : 0); F.pop(found[1].g, CX + 160, L0 - H, stage === 5 ? cl(bp * 2 - 1.8) : 0);
        lab.setText(u < (stage === 4 ? 3.9 : 2.4) ? LBL[0] : LBL[1]);
      };
    };
  }
  [1, 2, 3, 4, 5].forEach(function (n) { ANIMS['cup' + n] = cupAnim(n); });

  Object.assign(ANIMS, {
    /* ۱۸. هفت لایهٔ رسوبی یکی‌یکی از پایین ته‌نشین می‌شوند؛ ۳ و ۵ خالی؛ پایینی قدیمی‌تر */
    strata: function (sv) {
      skyRect(sv, '#e1f5fe', '#fffde7');
      var gs = drawStrata(sv, 140, 64, 420, 56, { nums: 1 });
      var rain = []; for (var i = 0; i < 24; i++) rain.push(S(sv, 'circle', { r: 3, fill: '#8d6e63' }));
      var arr = S(sv, 'g', {}); S(arr, 'path', { d: 'M0 -150 V150 M-14 128 L0 152 L14 128 M-14 -128 L0 -152 L14 -128', stroke: '#5d4037', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' });
      var tNew = F.pill(sv, 670, 90, '⬆️ جدیدتر', { size: 18, fill: '#1565c0' }), tOld = F.pill(sv, 670, 470, '⬇️ قدیمی‌تر', { size: 18, fill: '#bf360c' });
      var x3 = F.pill(sv, 80, 64 + 2.5 * 56, '۳ ✗', { size: 18, fill: '#c62828', stroke: '#ef9a9a' }), x5 = F.pill(sv, 80, 64 + 4.5 * 56, '۵ ✗', { size: 18, fill: '#c62828', stroke: '#ef9a9a' });
      var ring = S(sv, 'rect', { x: 130, y: 64 + 6 * 56 - 6, width: 440, height: 68, rx: 14, fill: 'none', stroke: '#ff6f00', 'stroke-width': 6, 'stroke-dasharray': '14 8' });
      var lab = F.pill(sv, 380, 32, '', { size: 22, fill: '#4e342e' });
      return function (u) {
        gs.forEach(function (o, i) { var k = 6 - i, a = cl((u - k * .45) / .4); o.g.setAttribute('transform', 'translate(0 ' + ((1 - a) * -40).toFixed(1) + ')'); op(o.g, a); });
        var build = u < 3.4;
        rain.forEach(function (r, i) { var q = ((u * 1.2 + i / 24) % 1); r.setAttribute('cx', (160 + (i * 67) % 400).toFixed(1)); r.setAttribute('cy', (40 + q * 80).toFixed(1)); op(r, build ? 1 - q : 0); });
        tr(arr, 650, 280, 1); op(arr, cl((u - 3.4) / .5)); F.pop(tNew.g, 670, 90, cl((u - 3.6) / .4)); F.pop(tOld.g, 670, 470, cl((u - 3.8) / .4));
        F.pop(x3.g, 80, 64 + 2.5 * 56, cl((u - 4.6) / .4)); F.pop(x5.g, 80, 64 + 4.5 * 56, cl((u - 4.9) / .4));
        op(ring, u > 5.6 ? .6 + .4 * Math.sin(u * 4) : 0); ring.setAttribute('stroke-dashoffset', (u * 30).toFixed(0));
        lab.setText(u < 3.4 ? '⏳ لایه‌ها یکی‌یکی روی هم ته‌نشین می‌شوند' : u < 5.6 ? '۷ لایه؛ در لایه‌های ۳ و ۵ بقایایی نیست' : '🦴 بقایای پایین‌ترین لایه از همه قدیمی‌تر است');
      };
    },
    /* ۱۹. قسمت‌های نرم از بین می‌روند، استخوان و صدف می‌مانند */
    bones: function (sv) {
      skyRect(sv, '#4fc3f7', '#0277bd');
      S(sv, 'path', { d: 'M0 380 Q380 350 760 380 V528 H0 Z', fill: '#a1887f' });
      var f = fish(sv, { col: '#ffb74d', col2: '#e65100' }), shG = shell(sv, 560, 420, 1.4);
      var bub = []; for (var i = 0; i < 12; i++) bub.push(S(sv, 'circle', { r: 4 + i % 4 * 2, fill: 'none', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2 }));
      var t1 = F.pill(sv, 230, 140, '🥩 نرم ← از بین می‌رود', { size: 20, fill: '#c62828' }), t2 = F.pill(sv, 520, 140, '🦴 سخت ← می‌ماند', { size: 20, fill: '#2e7d32' });
      void shG;
      return function (u) {
        var rot = seg(u, 1.2, 2.4);
        tr(f.g, 320, 400, 2.4, 180 + Math.sin(u) * 2); op(f.body, 1 - rot); op(f.bones, cl(rot * 1.4));
        bub.forEach(function (b, i) { var q = ((u * .5 + i / 12) % 1); b.setAttribute('cx', (100 + (i * 59) % 560).toFixed(1)); b.setAttribute('cy', (380 - q * 360).toFixed(1)); op(b, 1 - q); });
        F.pop(t1.g, 230, 140, cl((u - 1.4) / .4)); F.pop(t2.g, 520, 140, cl((u - 3.2) / .4));
      };
    },
    /* ۲۰. از دریا تا سنگ: ماهی زندگی می‌کند، می‌میرد، پوشیده می‌شود، لایه‌ها انباشته و سنگ می‌شوند */
    fossilize: function (sv) {
      var sea = skyRect(sv, '#4fc3f7', '#01579b'), sky = skyRect(sv, '#b3e5fc', '#e1f5fe'); op(sky, 0);
      var weeds = S(sv, 'g', {}); for (var i = 0; i < 7; i++) S(weeds, 'path', { d: 'M' + (40 + i * 110) + ' 440 q-14 -40 0 -80 q14 -40 0 -70', stroke: '#2e7d32', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' });
      var floor = S(sv, 'rect', { y: 430, width: 760, height: 98, fill: '#a1887f' });
      var f = fish(sv, { col: '#ffb74d', col2: '#e65100' }), f2 = fish(sv, { col: '#81c784', col2: '#2e7d32' }), am = ammonite(sv, 0, 0, 22);
      var MC = ['#8d6e63', '#bcaaa4', '#a1887f', '#d7ccc8', '#8d6e63', '#bcaaa4'], mud = MC.map(function (c) { return S(sv, 'rect', { x: 0, width: 760, height: 0, fill: c, stroke: 'rgba(0,0,0,.12)' }); });
      var land = S(sv, 'path', { d: 'M0 120 Q200 80 380 110 T760 100 V140 H0 Z', fill: '#9ccc65', opacity: 0 });
      var nums = [1, 2, 3, 4].map(function (n) { return F.pill(sv, 0, 0, FA(n), { size: 22, bg: '#ffeb3b', fill: '#4e342e' }); });
      var lab = F.pill(sv, 380, 40, '', { size: 22, fill: '#0d47a1' });
      return function (u) {
        var die = seg(u, 1.4, .5), sink = seg(u, 1.6, 1.6), cover = seg(u, 3.4, 1.4), pile = seg(u, 5, 2.4), dry = seg(u, 7.2, 1);
        var fx = 200 + (1 - die) * u * 60 % 300, fy = lerp(220 + Math.sin(u * 3) * 14, 410, sink);
        tr(f.g, fx, fy, 1.2, die * 180); op(f.body, 1 - seg(u, 3.6, 1.2)); op(f.bones, seg(u, 3.6, 1.2));
        tr(f2.g, (u * 90) % 900 - 70, 150 + Math.sin(u * 2) * 20, .8); op(f2.g, 1 - pile);
        tr(am, 520, 410 - Math.abs(Math.sin(u)) * 6 * (1 - cover), 1);
        var top = 430 - cover * 26;
        mud.forEach(function (m, j) { var hh = j === 0 ? cover * 30 : cl(pile * 5 - (j - 1)) * 48, base = j === 0 ? 432 : top - (j - 1) * 48 - 4; m.setAttribute('y', (base - hh).toFixed(1)); m.setAttribute('height', hh.toFixed(1)); });
        op(sky, dry); op(sea, 1 - dry); op(weeds, 1 - pile); op(land, dry);
        var T = [0, 1.4, 3.4, 5]; nums.forEach(function (n, i) { F.pop(n.g, 60, 100 + i * 50, cl((u - T[i]) / .4)); });
        lab.setText(u < 1.4 ? '۱ـ زندگی در دریا 🐟' : u < 3.4 ? '۲ـ ماهی می‌میرد و به کف دریا می‌افتد' : u < 5 ? '۳ـ گل‌ولای آن را می‌پوشاند' : '۴ـ لایه‌های رسوبی انباشته و سنگ می‌شوند');
      };
    },
    /* ۲۱. تبریزِ میلیون‌ها سال پیش زیر آب؛ آب می‌رود و شهر امروز با فسیل در سنگ پیدا می‌شود */
    tabriz: function (sv) {
      var sky = skyRect(sv, '#b3e5fc', '#e1f5fe');
      S(sv, 'path', { d: 'M0 300 L120 170 L200 230 L300 120 L420 240 L520 160 L640 250 L760 190 V528 H0 Z', fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]]) });
      S(sv, 'path', { d: 'M280 140 L300 120 L320 142 L310 150 L300 140 L290 152 Z', fill: '#fff' });
      var city = S(sv, 'g', {});
      for (var i = 0; i < 9; i++) { var x = 60 + i * 76, h = 50 + (i * 37) % 60; S(city, 'rect', { x: x, y: 400 - h, width: 54, height: h, rx: 4, fill: ['#ffcc80', '#ffe0b2', '#bcaaa4', '#ffab91'][i % 4], stroke: '#8d6e63', 'stroke-width': 2 }); for (var w = 0; w < 2; w++) S(city, 'rect', { x: x + 10 + w * 22, y: 412 - h, width: 12, height: 14, fill: '#fff59d' }); }
      S(city, 'path', { d: 'M560 330 Q600 270 640 330 Z', fill: '#4fc3f7', stroke: '#0277bd', 'stroke-width': 2 }); S(city, 'rect', { x: 556, y: 330, width: 88, height: 70, fill: '#26c6da', stroke: '#00838f', 'stroke-width': 2 });
      S(sv, 'rect', { y: 400, width: 760, height: 128, fill: '#8d6e63' });
      var rock = S(sv, 'g', {}); S(rock, 'ellipse', { cx: 0, cy: 0, rx: 90, ry: 40, fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 3 }); var ff = fish(rock, { col: '#b0bec5', col2: '#546e7a' }); tr(ff.g, 0, 0, .9); op(ff.body, .3); op(ff.bones, 1);
      var water = S(sv, 'rect', { x: 0, width: 760, fill: 'rgba(3,155,229,.72)' });
      var fishes = [0, 1, 2].map(function (k) { return fish(sv, { col: COL[k + 1], col2: '#37474f' }); });
      var lab = F.pill(sv, 380, 40, '', { size: 24, fill: '#01579b' }); void sky;
      return function (u) {
        var drain = seg(u, 1.8, 2.4), wy = lerp(110, 530, drain);
        water.setAttribute('y', (wy + Math.sin(u * 2) * 5).toFixed(1)); water.setAttribute('height', Math.max(0, 528 - wy).toFixed(1));
        fishes.forEach(function (f, k) { tr(f.g, ((u * (60 + k * 20) + k * 260) % 900) - 70, Math.max(wy + 40, 200 + k * 80) + Math.sin(u * 2 + k) * 10, .7); op(f.g, 1 - drain * 1.5); });
        op(city, cl((u - 3.6) / .8)); tr(rock, 380, 470, 1); op(rock, cl((u - 4.2) / .6));
        lab.setText(u < 1.8 ? '🌊 ۷ میلیون سال پیش: این‌جا زیر آب بود' : u < 4.2 ? '⏳ آب کم‌کم رفت…' : '🏙️ تبریزِ امروز؛ و فسیل ماهی در سنگ!');
      };
    },
    /* ۲۲. بدن نرم پروانه زود از بین می‌رود؛ صدف سخت می‌ماند */
    insect: function (sv) {
      skyRect(sv, '#e8f5e9', '#fff8e1');
      S(sv, 'path', { d: 'M0 360 Q380 340 760 360 V528 H0 Z', fill: '#a1887f' });
      var bf = S(sv, 'g', {}); var wl = S(bf, 'path', { d: 'M0 0 Q-50 -50 -60 -10 Q-56 20 0 6 Z', fill: '#ab47bc', stroke: '#6a1b9a', 'stroke-width': 2 }), wr = S(bf, 'path', { d: 'M0 0 Q50 -50 60 -10 Q56 20 0 6 Z', fill: '#ab47bc', stroke: '#6a1b9a', 'stroke-width': 2 }); S(bf, 'ellipse', { cx: 0, cy: 2, rx: 5, ry: 22, fill: '#4a148c' });
      var shG = shell(sv, 520, 370, 1.6);
      var mud = S(sv, 'rect', { x: 0, width: 760, fill: '#8d6e63' });
      var t1 = F.pill(sv, 230, 140, '🦋 بدن نرم ← زود از بین می‌رود', { size: 19, fill: '#6a1b9a' }), t2 = F.pill(sv, 540, 140, '🐚 پوستهٔ سخت ← فسیل می‌شود', { size: 19, fill: '#2e7d32' });
      var gone = F.pill(sv, 230, 390, '✗', { size: 26, fill: '#c62828', stroke: '#ef9a9a' }); void shG;
      return function (u) {
        var land = seg(u, 0, 1.6), fade = seg(u, 2, 2), cover = seg(u, 4.4, 1.2);
        var fl = Math.sin(u * 12) * (1 - land) * .6 + .4 + (land >= 1 ? .5 : 0);
        tr(bf, lerp(120, 230, land), lerp(160, 360, land) + Math.sin(u * 3) * 10 * (1 - land), 1.3);
        wl.setAttribute('transform', 'scale(' + Math.max(.2, fl).toFixed(2) + ' 1)'); wr.setAttribute('transform', 'scale(' + Math.max(.2, fl).toFixed(2) + ' 1)'); op(bf, 1 - fade);
        var my = lerp(528, 340, cover); mud.setAttribute('y', my.toFixed(1)); mud.setAttribute('height', (528 - my).toFixed(1));
        F.pop(t1.g, 230, 140, cl((u - 2) / .4)); F.pop(t2.g, 540, 140, cl((u - 3) / .4)); F.pop(gone.g, 230, 380, cl((u - 4) / .4));
      };
    },
    /* ۲۳. رمزگشایی: جانوران از کنار آب می‌گذرند و ردّ پایشان روی گل‌ولای می‌ماند */
    tracks: function (sv) {
      skyRect(sv, '#c8e6c9', '#f1f8e9');
      S(sv, 'path', { d: 'M0 90 Q380 60 760 96 V170 Q380 150 0 176 Z', fill: '#4fc3f7' });
      S(sv, 'path', { d: 'M0 176 Q380 150 760 170 V528 H0 Z', fill: F.grad(sv, [['#a1887f', 0], ['#8d6e63', 1]]) });
      var R = [{ k: 'duck', em: '🦆', y: 230, s: .42, n: 7 }, { k: 'bird', em: '🐔', y: 310, s: .42, n: 8 }, { k: 'paw', em: '🐕', y: 390, s: .5, n: 7 }, { k: 'hoof', em: '🦌', y: 470, s: .55, n: 6 }];
      R.forEach(function (r, ri) { r.p = []; for (var i = 0; i < r.n; i++) r.p.push(footprint(sv, r.k, 0, 0, r.s, -90, { fill: '#4e342e' })); r.a = S(sv, 'text', { 'font-size': 46, 'text-anchor': 'middle' }); r.a.textContent = r.em; r.t0 = ri * 1.1; });
      var lab = F.pill(sv, 380, 40, '🗝️ این ردّ پاها مال کیست؟', { size: 24, fill: '#33691e' });
      return function (u) {
        R.forEach(function (r) {
          var x = lerp(-60, 820, cl((u - r.t0) / 5));
          r.a.setAttribute('x', x.toFixed(1)); r.a.setAttribute('y', (r.y + 14 - Math.abs(Math.sin(u * 8)) * 6).toFixed(1));
          r.p.forEach(function (p, i) { var px = 40 + i * (700 / r.n); tr(p, px, r.y + (i % 2 ? 12 : -12), r.s, 90); op(p, x > px + 30 ? 1 : 0); });
        });
        void lab;
      };
    },
    /* ۲۴. چهار ردّ پای صفحهٔ ۳۴ با کارت‌های چرخان: صاحب هر ردّ پا */
    prints4: function (sv) {
      skyRect(sv, '#fff3e0', '#ffe0b2');
      var D = [['hoof', '🦌', 'آهو / گاو', '#8d6e63'], ['bird', '🐔', 'مرغ', '#f9a825'], ['paw', '🐕', 'سگ', '#6d4c41'], ['duck', '🦆', 'اردک', '#0288d1']];
      var cards = D.map(function (d, i) {
        var g = S(sv, 'g', {}), fr = S(g, 'g', {}), bk = S(g, 'g', {});
        S(fr, 'rect', { x: -78, y: -110, width: 156, height: 220, rx: 18, fill: '#d7b48a', stroke: '#8d6e63', 'stroke-width': 4 }); footprint(fr, d[0], 0, 40, .95, 0, { fill: '#4e342e' }); F.text(fr, 0, -78, FA(i + 1), { size: 30, fill: '#4e342e' });
        S(bk, 'rect', { x: -78, y: -110, width: 156, height: 220, rx: 18, fill: '#fff', stroke: d[3], 'stroke-width': 5 }); var e = S(bk, 'text', { x: 0, y: 10, 'font-size': 70, 'text-anchor': 'middle' }); e.textContent = d[1]; F.text(bk, 0, 76, d[2], { size: 24, fill: d[3] }); F.text(bk, 0, -78, FA(i + 1), { size: 26, fill: d[3] });
        return { g: g, fr: fr, bk: bk };
      });
      var bird = F.pill(sv, 380, 450, '🐦 پرنده: ۲ و ۴    💧 کنار آب: ۴', { size: 22, fill: '#01579b', stroke: '#4fc3f7' });
      var lab = F.pill(sv, 380, 40, '🔎 هر ردّ پا مال کیست؟', { size: 24, fill: '#4e342e' });
      var X = [640, 460, 280, 100];
      return function (u) {
        cards.forEach(function (c, i) {
          var k = i, f = seg(u, .6 + k * .9, .5), sx = Math.abs(Math.cos(f * Math.PI));
          var hi = u > 4.6 && (i === 1 || i === 3) ? 1 + .06 * Math.sin(u * 5) : 1;
          c.g.setAttribute('transform', 'translate(' + X[i] + ' ' + (250 + Math.sin(u * 2 + i) * 4).toFixed(1) + ') scale(' + (Math.max(.02, sx) * hi).toFixed(3) + ' ' + hi.toFixed(3) + ')');
          op(c.fr, f < .5 ? 1 : 0); op(c.bk, f >= .5 ? 1 : 0);
        });
        F.pop(bird.g, 380, 450, cl((u - 4.6) / .5)); void lab;
      };
    },
    /* ۲۵. سه فسیل، سه منطقه: سنگ فسیل به منظرهٔ گذشته تبدیل می‌شود */
    regions: function (sv) {
      skyRect(sv, '#eceff1', '#fafafa');
      var P = [{ x: 510, t: 'صدف‌ها ← دریا 🌊', c: '#0277bd' }, { x: 270, t: 'سرخس ← جنگل مرطوب 🌿', c: '#2e7d32' }, { x: 30, t: 'ماهی ← آب 🐟', c: '#0277bd' }];
      var panels = P.map(function (p, i) {
        var g = S(sv, 'g', {}), cid = F.id('rg'), cp = S(F.defs(sv), 'clipPath', { id: cid }); S(cp, 'rect', { x: p.x, y: 104, width: 220, height: 340, rx: 20 });
        var inner = S(g, 'g', { 'clip-path': 'url(#' + cid + ')' });
        var past = S(inner, 'g', {});
        if (i === 1) { S(past, 'rect', { x: p.x, y: 104, width: 220, height: 340, fill: F.grad(sv, [['#a5d6a7', 0], ['#2e7d32', 1]]) }); for (var k = 0; k < 5; k++) fern(past, p.x + 30 + k * 40, 430, .9 + (k % 2) * .3, { col: k % 2 ? '#1b5e20' : '#388e3c' }); }
        else { S(past, 'rect', { x: p.x, y: 104, width: 220, height: 340, fill: F.grad(sv, [['#4fc3f7', 0], ['#01579b', 1]]) }); if (i === 0) { shell(past, p.x + 60, 400, 1); shell(past, p.x + 150, 410, .8); ammonite(past, p.x + 110, 380, 18); } }
        var mist = []; if (i === 1) for (var m = 0; m < 10; m++) mist.push(S(past, 'circle', { r: 2.5, fill: '#e3f2fd' }));
        var sw = i !== 1 ? fish(past, { col: '#ffb74d', col2: '#e65100' }) : null;
        var rock = S(inner, 'g', {}); S(rock, 'rect', { x: p.x, y: 104, width: 220, height: 340, fill: '#b0a89a' });
        if (i === 0) { shell(rock, p.x + 70, 240, 1.3, { fill: '#cfc6b6', stroke: '#6d6457' }); shell(rock, p.x + 150, 300, 1, { fill: '#cfc6b6', stroke: '#6d6457' }); shell(rock, p.x + 90, 340, .9, { fill: '#cfc6b6', stroke: '#6d6457' }); }
        else if (i === 1) fern(rock, p.x + 110, 380, 2.2, { col: '#6d6457' });
        else { var ff = fish(rock, { col: '#cfc6b6', col2: '#6d6457' }); tr(ff.g, p.x + 110, 260, 1.5); op(ff.body, .35); op(ff.bones, 1); }
        S(g, 'rect', { x: p.x, y: 104, width: 220, height: 340, rx: 20, fill: 'none', stroke: '#fff', 'stroke-width': 7 });
        var tg = F.pill(sv, p.x + 110, 76, p.t, { size: 16, fill: p.c, stroke: p.c });
        return { rock: rock, mist: mist, sw: sw, tg: tg, p: p };
      });
      var lab = null;
      return function (u) {
        panels.forEach(function (o, i) {
          var a = seg(u, 1 + i * 1.3, .8); op(o.rock, 1 - a);
          o.mist.forEach(function (m, k) { var q = ((u * .7 + k / 10) % 1); m.setAttribute('cx', (o.p.x + 20 + (k * 47) % 180).toFixed(1)); m.setAttribute('cy', (100 + q * 320).toFixed(1)); op(m, .8); });
          if (o.sw) tr(o.sw.g, o.p.x + 110 + Math.sin(u * 1.4 + i) * 60, 200 + Math.cos(u + i) * 20, .8, 0);
          F.pop(o.tg.g, o.p.x + 110, 76, cl((u - 1.6 - i * 1.3) / .4));
        });
        void lab;
      };
    },
    /* ۲۶. خلاصه: کتاب زمین ورق می‌خورد و نشانه‌های درس یکی‌یکی روی صفحه‌ها می‌نشیند */
    summary: function (sv) {
      skyRect(sv, '#ede7f6', '#fff8e1');
      var book = S(sv, 'g', {});
      S(book, 'path', { d: 'M100 120 Q240 96 380 130 V460 Q240 430 100 456 Z', fill: '#fffdf6', stroke: '#8d6e63', 'stroke-width': 5 });
      S(book, 'path', { d: 'M660 120 Q520 96 380 130 V460 Q520 430 660 456 Z', fill: '#fffdf6', stroke: '#8d6e63', 'stroke-width': 5 });
      var page = S(sv, 'path', { fill: '#fff8e1', stroke: '#a1887f', 'stroke-width': 3 });
      var it = [];
      var a = S(sv, 'g', {}); hand(a, { x: 0, y: 10, s: .7, fill: CLAYD, stroke: '#6b4a2d', lines: true }); it.push([a, 190, 230]);
      var b = S(sv, 'g', {}); footprint(b, 'dino', 0, 40, .6, 0, { fill: '#5d4037' }); it.push([b, 300, 330]);
      var c = S(sv, 'g', {}); drawStrata(c, -60, -70, 120, 20); it.push([c, 470, 230]);
      var d = S(sv, 'g', {}); var ff = fish(d, { col: '#cfc6b6', col2: '#6d6457' }); op(ff.body, .35); op(ff.bones, 1); it.push([d, 570, 340]);
      var tl = F.pill(sv, 380, 56, '📖 برگی از تاریخ زمین', { size: 28, fill: '#4527a0', stroke: '#b39ddb' });
      var st = sparkles(sv, 10, [120, 120, 520, 320]);
      return function (u) {
        var f = (u * .5) % 1, x = 380 + Math.cos(f * Math.PI) * 280;
        page.setAttribute('d', 'M380 130 Q' + ((380 + x) / 2).toFixed(1) + ' ' + (100 - Math.sin(f * Math.PI) * 30).toFixed(1) + ' ' + x.toFixed(1) + ' 120 V456 Q' + ((380 + x) / 2).toFixed(1) + ' ' + (430 - Math.sin(f * Math.PI) * 30).toFixed(1) + ' 380 460 Z'); op(page, Math.sin(f * Math.PI) > .05 ? 1 : 0);
        it.forEach(function (q, i) { F.pop(q[0], q[1], q[2] + Math.sin(u * 2 + i) * 4, cl((u - .4 - i * 1.2) / .5)); });
        F.pop(tl.g, 380, 56, cl(u / .5)); twinkleAll(st, u, u > 5 ? 1 : 0);
      };
    },
    /* ۲۷. جشن پایان درس: دایناسور شاد، کاغذ رنگی و بچه‌های خوشحال */
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff8e1');
      var sun = F.sun(sv, 660, 90, 40);
      S(sv, 'rect', { y: 430, width: 760, height: 98, fill: F.grad(sv, [['#aed581', 0], ['#7cb342', 1]]) });
      var sa = sauro(sv, { col: '#81c784', col2: '#2e7d32' });
      var kids = [F.kid(sv, 130, 300, { s: .95, girl: 1, shirt: '#ef5350', scarf: '#1a237e' }), F.kid(sv, 640, 300, { s: .95, shirt: '#42a5f5', ph: .5 })];
      var conf = []; for (var i = 0; i < 60; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] }));
      var st = sparkles(sv, 12, [60, 60, 640, 300]);
      var lab = F.pill(sv, 380, 60, '🎉 آفرین! درس «برگی از تاریخ زمین» تمام شد', { size: 26, fill: '#e65100', stroke: '#ffb300' });
      return function (u) {
        sun.set(u); tr(sa.g, 400, 380 - Math.abs(Math.sin(u * 3)) * 16, .8); sa.set(u, .6);
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 60) % 1; c.setAttribute('x', ((i * 67) % 760 + Math.sin(u * 2 + i) * 22).toFixed(1)); c.setAttribute('y', (-20 + p * 560).toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + c.getAttribute('x') + ' ' + c.getAttribute('y') + ')'); });
        twinkleAll(st, u, 1.1); F.pop(lab.g, 380, 60, cl((u - .2) / .6));
      };
    }
  });

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'clay', tab: '✋ اثر دست روی گل', title: 'آزمایشگاه «اثر دست روی گل» (صفحه‌های ۲۷ و ۲۸)', intro: 'کارها را به ترتیب انجام بده تا اثر دستت روی گل بماند؛ بعد با ذرّه‌بین نگاهش کن.', mount: clayGame },
      { id: 'whose', tab: '🤚 اثر دست کیست؟', title: 'این اثر دست مال کیست؟ (صفحهٔ ۲۸)', intro: 'اثر دست را با دست چهار هم‌گروه مقایسه کن و صاحبش را پیدا کن.', mount: whoseGame },
      { id: 'dino', tab: '🦖 ردّ پای دایناسور', title: 'ردّ پای دایناسور را اندازه بگیر (صفحهٔ ۲۹)', intro: 'با خط‌کش طول ردّ پا را اندازه بگیر و بگو از آن چه می‌فهمیم.', mount: dinoGame },
      { id: 'dig', tab: '⛏️ حفّاری در لیوان', title: 'مثل زمین‌شناس حفّاری کن (صفحه‌های ۳۰ و ۳۱)', intro: 'لیوان را به ترتیب پر کن، بعد با برس لایه‌ها را بکَن و جدول را کامل کن.', mount: digGame },
      { id: 'strata', tab: '🪨 لایه‌های رسوبی', title: 'لایه‌های رسوبی (صفحهٔ ۳۲)', intro: 'لایه‌ها را بشمار، لایه‌های خالی و قدیمی‌ترین لایه را پیدا کن.', mount: strataGame },
      { id: 'fossilize', tab: '🐟 ساختن فسیل', title: 'فسیل چگونه ساخته می‌شود؟ (صفحهٔ ۳۳)', intro: 'با ماشین زمان جلو برو و مرحله‌های تشکیل فسیل را به ترتیب بچین.', mount: fossilizeGame },
      { id: 'tracks', tab: '🐾 ردّ پای کیست؟', title: 'ردّ پای کیست؟ (صفحه‌های ۳۳ و ۳۴)', intro: 'هر ردّ پا را به صاحبش برسان و به پرسش‌های کتاب جواب بده.', mount: tracksGame },
      { id: 'regions', tab: '🌍 فسیل‌ها چه می‌گویند؟', title: 'فسیل‌ها چه می‌گویند؟ (صفحهٔ ۳۴)', intro: 'هر فسیل را در جعبهٔ درست بگذار: آن منطقه در گذشته چگونه بوده است؟', mount: regionsGame }
    ],
    /* آهنگ درس (ساختهٔ کاربر با Suno؛ متن از فرادادهٔ همان فایل) — [عنوان بند، سطرها، ۱=ترجیع‌بند] */
    song: { src: 'audio/suno/oloom5-d04-song.mp3', title: 'برگی از تاریخ زمین', lyrics: [["بند ۱", ["در تبریز بی‌دریا", "ماهی‌ای در سنگ، به خواب", "هفت میلیون سال پیش", "بوده آن‌جا پر ز آب"]], ["ترجیع‌بند", ["لایه لایه، برگ برگ", "زمین کتابی کهنه‌ست", "هر فسیلی یک ورق", "قصّه‌ای از گذشته‌ست", "بیا با هم بخوانیم", "هر چه در سنگ نوشته‌ست"], 1], ["بند ۲", ["دستم را روی گل گذاشتم", "جای دستم ماند به جا", "ذرّه‌بین گفت: هیچ دستی", "نیست مثل دست شما"]], ["بند ۳", ["ردّ پای دایناسور", "مانده در کرمان، در سنگ", "سی‌ودو سانت است طولش", "پای یک غول قشنگ", "شصت‌وپنج میلیون سال است", "که رفته‌اند از زمین", "امّا ردّ پایشان هست", "در دل سنگ، تو ببین"]], ["ترجیع‌بند", ["لایه لایه، برگ برگ", "زمین کتابی کهنه‌ست", "هر فسیلی یک ورق", "قصّه‌ای از گذشته‌ست", "بیا با هم بخوانیم", "هر چه در سنگ نوشته‌ست"], 1], ["بند ۴", ["لایه‌های رسوبی", "روی هم خوابیده‌اند", "آن‌ها که پایین‌ترند", "زودتر آمده‌اند"]], ["بند ۵", ["ماهی مرده ته آب", "شن و گل رویش نشست", "میلیون‌ها سال گذشت و", "شد فسیل و آمد به دست"]], ["میان‌بند", ["مثل یک زمین‌شناس", "با برس، آرام آرام", "خاک را کنار می‌زنم", "تا بماند سالم و تمام"]], ["بند ۶", ["ردّ سم و ردّ پنجه", "ردّ مرغ و ردّ اردک", "هر کدام قصّه دارد", "از گذشته، یک‌به‌یک"]], ["بند ۷", ["صدف و ماهی می‌گویند", "این‌جا روزی زیر آب بود", "سرخس آهسته می‌گوید", "جنگلی گرم و مرطوب بود"]], ["ترجیع‌بند", ["لایه لایه، برگ برگ", "زمین کتابی کهنه‌ست", "هر فسیلی یک ورق", "قصّه‌ای از گذشته‌ست", "بیا با هم بخوانیم", "هر چه در سنگ نوشته‌ست"], 1], ["پایان", ["لایه لایه، برگ برگ", "برگی از تاریخ زمین"]]] }
  });
})();
