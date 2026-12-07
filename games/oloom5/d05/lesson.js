/* مدرسهٔ علوم پنجم — درس ۵: حرکت بدن (صفحه‌های ۳۵ تا ۴۴)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 5)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var uid = 0;
  var SKIN = '#f6c79f', SKIND = '#d39b74', BONE = '#fdf6e3', BONED = '#b59f7a', MUS = '#ef5350', MUSD = '#b71c1c', MUS2 = '#e57373';
  var RED = '#e53935', BLUE = '#1e88e5', CARD_W = '#fafafa', CARD_Y = '#ffd54f', CORD = '#ffca28', NERVE = '#ffb300';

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
  function tr(el, x, y, s, r) { el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + (r ? ' rotate(' + (+r).toFixed(1) + ')' : '') + (s != null && s !== 1 ? ' scale(' + (+s).toFixed(3) + ')' : '')); }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(2)); }
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }

  /* ───── شکل‌های مشترک بدن ───── */
  /* استخوان دراز بین دو نقطه: {g, set(x1,y1,x2,y2,w)} */
  var BONE_D = 'M6 -4 H94 C97 -12 108 -9 105 0 C108 9 97 12 94 4 H6 C3 12 -8 9 -5 0 C-8 -9 3 -12 6 -4 Z';
  function longBone(parent, o) {
    o = o || {}; var g = S(parent, 'g', {});
    var p = S(g, 'path', { d: BONE_D, fill: o.fill || BONE, stroke: o.stroke || BONED, 'stroke-width': o.sw || 2.2, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' });
    function set(x1, y1, x2, y2, w) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, a = Math.atan2(dy, dx) * 180 / Math.PI;
      g.setAttribute('transform', 'translate(' + P(x1, y1) + ') rotate(' + a.toFixed(1) + ') scale(' + (L / 100).toFixed(3) + ' ' + ((w || 14) / 14).toFixed(3) + ')');
    }
    if (o.at) set.apply(null, o.at);
    return { g: g, path: p, set: set };
  }
  /* ماهیچهٔ دوکی شکل بین دو نقطه با شکم به یک سو: d برای path */
  function lens(a, b, w, side, w2) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L * side, ny = dx / L * side, k = w2 == null ? .45 : w2;
    return 'M' + P(a[0], a[1]) + ' Q' + P(mx + nx * w * 2, my + ny * w * 2) + ' ' + P(b[0], b[1]) + ' Q' + P(mx - nx * w * 2 * k, my - ny * w * 2 * k) + ' ' + P(a[0], a[1]) + ' Z';
  }
  /* دست یا پا با استخوان و دو ماهیچه — بازو عمودی است و ساعد از آرنج خم می‌شود.
     o = {x,y,s,fw(سمت جلو: -1 چپ، 1 راست),L1,L2,skin(شفافیت پوست),leg(ران و ساق),fist}  → {g, set(bend 0..1), pts} */
  function limb(parent, o) {
    o = o || {}; var fw = o.fw || -1, L1 = o.L1 || 150, L2 = o.L2 || 140, MAX = (o.max || 135) * Math.PI / 180;
    var g = S(parent, 'g', { transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ') scale(' + (o.s || 1) + ')' });
    var thick = o.leg ? 1.25 : 1;
    var sk1 = S(g, 'path', { stroke: o.skinCol || SKIN, 'stroke-width': 66 * thick, 'stroke-linecap': 'round', fill: 'none' });
    var sk2 = S(g, 'path', { stroke: o.skinCol || SKIN, 'stroke-width': 54 * thick, 'stroke-linecap': 'round', fill: 'none' });
    var end = S(g, 'g', {});
    if (o.leg) S(end, 'path', { d: 'M-16 -10 H16 Q20 14 0 16 L' + (-fw * 52) + ' 16 Q' + (-fw * 60) + ' 4 ' + (-fw * 40) + ' -4 Z', fill: o.shoe || '#455a64', stroke: '#263238', 'stroke-width': 2.5 });
    else { S(end, 'circle', { cx: 0, cy: 6, r: 25, fill: o.skinCol || SKIN, stroke: SKIND, 'stroke-width': 2.5 }); S(end, 'path', { d: 'M' + (fw * 12) + ' -10 q' + (fw * 14) + ' 4 ' + (fw * 12) + ' 18', stroke: SKIND, 'stroke-width': 2.4, fill: 'none' }); }
    var inside = S(g, 'g', {});
    var b1 = longBone(inside, {}), b2 = longBone(inside, {}), b3 = longBone(inside, {});
    var tri = S(inside, 'path', { fill: o.backCol || '#5c6bc0', stroke: o.backColD || '#283593', 'stroke-width': 2.5, opacity: .92 });
    var bic = S(inside, 'path', { fill: o.frontCol || MUS, stroke: o.frontColD || MUSD, 'stroke-width': 2.5, opacity: .92 });
    var fib = S(inside, 'g', { stroke: 'rgba(255,255,255,.45)', 'stroke-width': 1.6, fill: 'none' });
    var fb = [S(fib, 'path', {}), S(fib, 'path', {}), S(fib, 'path', {})];
    var joint = S(inside, 'circle', { r: 12, fill: '#b3e5fc', stroke: '#0288d1', 'stroke-width': 2.4, opacity: .85 });
    var api = { g: g, inside: inside, joint: joint, bic: bic, tri: tri, end: end, pts: {} };
    api.set = function (bend) {
      bend = cl(bend); var th = bend * MAX, d = [fw * Math.sin(th), Math.cos(th)], nf = [fw * Math.cos(th), -Math.sin(th)];
      var E = [0, L1], W = [E[0] + d[0] * L2, E[1] + d[1] * L2];
      sk1.setAttribute('d', 'M0 -6 L' + P(E[0], E[1])); sk2.setAttribute('d', 'M' + P(E[0], E[1]) + ' L' + P(W[0], W[1]));
      var ea = Math.atan2(d[1], d[0]) * 180 / Math.PI - 90;
      end.setAttribute('transform', 'translate(' + P(W[0] + d[0] * (o.leg ? 6 : 16), W[1] + d[1] * (o.leg ? 6 : 16)) + ') rotate(' + (o.leg ? ea * .35 : ea).toFixed(1) + ')');
      b1.set(0, -6, E[0], E[1] - 4, 18 * thick);
      b2.set(E[0] + nf[0] * 7 - d[0] * 6, E[1] + nf[1] * 7 - d[1] * 6, W[0] + nf[0] * 6, W[1] + nf[1] * 6, 11 * thick);
      b3.set(E[0] - nf[0] * 7 - d[0] * 12, E[1] - nf[1] * 7 - d[1] * 12, W[0] - nf[0] * 6, W[1] - nf[1] * 6, 11 * thick);
      var A1 = [fw * 11, 8], B1 = [E[0] + d[0] * 30 + nf[0] * 9, E[1] + d[1] * 30 + nf[1] * 9];
      var A2 = [-fw * 11, 10], O = [E[0] - d[0] * 12 - nf[0] * 12, E[1] - d[1] * 12 - nf[1] * 12];
      var wB = (o.leg ? 20 : 15) + bend * 20, wT = (o.leg ? 26 : 22) - bend * 12;
      bic.setAttribute('d', lens(A1, B1, wB * thick, fw > 0 ? -1 : 1));
      tri.setAttribute('d', lens(A2, O, wT * thick, fw > 0 ? 1 : -1));
      [0, 1, 2].forEach(function (i) { var mx = (A1[0] + B1[0]) / 2, my = (A1[1] + B1[1]) / 2, dx = B1[0] - A1[0], dy = B1[1] - A1[1], LL = Math.sqrt(dx * dx + dy * dy) || 1, sd = fw > 0 ? -1 : 1, kk = wB * thick * (.35 + i * .45); fb[i].setAttribute('d', 'M' + P(A1[0], A1[1] + 8) + ' Q' + P(mx - dy / LL * sd * kk, my + dx / LL * sd * kk) + ' ' + P(B1[0], B1[1] - 4)); });
      joint.setAttribute('cx', E[0].toFixed(1)); joint.setAttribute('cy', E[1].toFixed(1));
      api.pts = { E: E, W: W, d: d, nf: nf, bicMid: [(A1[0] + B1[0]) / 2 + fw * wB * .9, (A1[1] + B1[1]) / 2], triMid: [(A2[0] + O[0]) / 2 - fw * wT * .9, (A2[1] + O[1]) / 2], wB: wB, wT: wT };
      return api.pts;
    };
    api.skin = function (a) { op(sk1, a); op(sk2, a); };
    api.show = function (a) { op(inside, a); };
    api.set(0); api.skin(o.skin == null ? .5 : o.skin);
    return api;
  }
  /* مدل مقوّایی کتاب: مقوّای سفید (بازو) عمودی، مقوّای زرد (ساعد) با دکمهٔ فشاری می‌چرخد.
     {g, set(bend 0..1, pullR, pullB)} — سوراخ‌ها: زرد ۱،۲،۳ و سفید ۴،۵،۶؛ دکمه در ۲ و ۶ */
  function model(parent, o) {
    o = o || {}; var fw = o.fw || -1, MAX = (o.max || 120) * Math.PI / 180, Wd = 46;
    var g = S(parent, 'g', { transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ') scale(' + (o.s || 1) + ')' });
    var H4 = [fw * 13, -150], H5 = [-fw * 13, -112];
    var white = S(g, 'g', {});
    S(white, 'rect', { x: -Wd / 2, y: -176, width: Wd, height: 200, rx: 6, fill: CARD_W, stroke: '#9e9e9e', 'stroke-width': 2.5 });
    S(white, 'rect', { x: -Wd / 2 + 4, y: -172, width: 6, height: 192, rx: 3, fill: 'rgba(0,0,0,.05)' });
    var yel = S(g, 'g', {});
    S(yel, 'rect', { x: -Wd / 2, y: -30, width: Wd, height: 200, rx: 6, fill: CARD_Y, stroke: '#f9a825', 'stroke-width': 2.5 });
    S(yel, 'rect', { x: -Wd / 2 + 4, y: -26, width: 6, height: 192, rx: 3, fill: 'rgba(255,255,255,.35)' });
    var lab = o.nums !== false;
    function hole(par, x, y, n) { S(par, 'circle', { cx: x, cy: y, r: 4.6, fill: '#5d4037' }); if (lab) txt(par, x + (x > 0 ? 13 : -13), y + 5, FA(n), { size: 13, fill: '#6d4c41' }); }
    hole(white, H4[0], H4[1], 4); hole(white, H5[0], H5[1], 5);
    hole(yel, -fw * 13, -18, 3); hole(yel, fw * 13, 50, 1);
    var strR = S(g, 'path', { stroke: RED, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    var strB = S(g, 'path', { stroke: BLUE, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    var knR = S(g, 'circle', { r: 6, fill: RED }), knB = S(g, 'circle', { r: 6, fill: BLUE });
    var snap = S(g, 'g', {}); S(snap, 'circle', { r: 11, fill: '#b0bec5', stroke: '#546e7a', 'stroke-width': 3 }); S(snap, 'circle', { r: 4, fill: '#eceff1' });
    var tabR = S(g, 'g', {}); S(tabR, 'rect', { x: -9, y: -16, width: 18, height: 16, rx: 5, fill: RED });
    var tabB = S(g, 'g', {}); S(tabB, 'rect', { x: -9, y: -16, width: 18, height: 16, rx: 5, fill: BLUE });
    var api = { g: g, white: white, yel: yel, snap: snap, strR: strR, strB: strB, pts: {} };
    api.set = function (bend, pr, pb) {
      bend = cl(bend); var th = bend * MAX, d = [fw * Math.sin(th), Math.cos(th)], nf = [fw * Math.cos(th), -Math.sin(th)];
      yel.setAttribute('transform', 'rotate(' + (-fw * th * 180 / Math.PI).toFixed(1) + ')');
      var H1 = [d[0] * 50 + nf[0] * 13, d[1] * 50 + nf[1] * 13], H3 = [-d[0] * 18 - nf[0] * 13, -d[1] * 18 - nf[1] * 13];
      var tr1 = 230 - (pr || 0) * 0, ry = -190 - (pr || 0) * 40, by = -190 - (pb || 0) * 40;
      void tr1;
      strR.setAttribute('d', 'M' + P(H1[0], H1[1]) + ' L' + P(H4[0], H4[1]) + ' Q' + P(H4[0] + fw * 6, H4[1] - 20) + ' ' + P(H4[0] + fw * 22, ry));
      strB.setAttribute('d', 'M' + P(H3[0], H3[1]) + ' L' + P(H5[0], H5[1]) + ' Q' + P(H5[0] - fw * 8, H5[1] - 30) + ' ' + P(H5[0] - fw * 26, by));
      knR.setAttribute('cx', H1[0].toFixed(1)); knR.setAttribute('cy', H1[1].toFixed(1)); knB.setAttribute('cx', H3[0].toFixed(1)); knB.setAttribute('cy', H3[1].toFixed(1));
      tr(tabR, H4[0] + fw * 22, ry); tr(tabB, H5[0] - fw * 26, by);
      api.pts = { H1: H1, H3: H3, H4: H4, H5: H5, R: [H4[0] + fw * 22, ry], B: [H5[0] - fw * 26, by], end: [d[0] * 160, d[1] * 160] };
      return api.pts;
    };
    api.set(0, 0, 0);
    return api;
  }
  /* اسکلت کارتونی: {g, parts:{skull,ribs,spine,pelvis,arms,legs,hands,feet}, set(t,{wave,dance})} */
  function skeleton(parent, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ') scale(' + (o.s || 1) + ')' });
    var parts = {}, B = BONE, D = BONED;
    function grp(k) { parts[k] = S(g, 'g', {}); return parts[k]; }
    var legs = grp('legs'), feet = grp('feet');
    var lb = [longBone(legs), longBone(legs), longBone(legs), longBone(legs)];
    var ft = [S(feet, 'path', { d: 'M0 0 Q-4 10 6 12 L-30 12 Q-34 2 -20 -2 Z', fill: B, stroke: D, 'stroke-width': 2.2 }), S(feet, 'path', { d: 'M0 0 Q4 10 -6 12 L30 12 Q34 2 20 -2 Z', fill: B, stroke: D, 'stroke-width': 2.2 })];
    var pelvis = grp('pelvis'); S(pelvis, 'path', { d: 'M-46 44 Q-50 20 -26 22 Q0 32 26 22 Q50 20 46 44 Q40 70 18 74 Q0 64 -18 74 Q-40 70 -46 44 Z', fill: B, stroke: D, 'stroke-width': 2.4 }); S(pelvis, 'circle', { cx: -18, cy: 50, r: 7, fill: 'rgba(0,0,0,.12)' }); S(pelvis, 'circle', { cx: 18, cy: 50, r: 7, fill: 'rgba(0,0,0,.12)' });
    var spine = grp('spine'); for (var i = 0; i < 13; i++) S(spine, 'rect', { x: -8, y: -138 + i * 13, width: 16, height: 10, rx: 4, fill: B, stroke: D, 'stroke-width': 1.8 });
    var ribs = grp('ribs');
    for (var r = 0; r < 6; r++) { var y = -112 + r * 13, w = 34 + Math.sin((r + 1) / 7 * Math.PI) * 14; [-1, 1].forEach(function (s) { S(ribs, 'path', { d: 'M' + (s * 8) + ' ' + y + ' Q' + (s * (w + 6)) + ' ' + (y - 6) + ' ' + (s * w * .92) + ' ' + (y + 16) + '', stroke: B, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }); S(ribs, 'path', { d: 'M' + (s * 8) + ' ' + y + ' Q' + (s * (w + 6)) + ' ' + (y - 6) + ' ' + (s * w * .92) + ' ' + (y + 16) + '', stroke: D, 'stroke-width': 1.4, fill: 'none', opacity: .7 }); }); }
    S(ribs, 'rect', { x: -5, y: -118, width: 10, height: 60, rx: 4, fill: B, stroke: D, 'stroke-width': 1.8 });
    var coll = S(g, 'g', {}); [-1, 1].forEach(function (s) { S(coll, 'path', { d: 'M' + (s * 6) + ' -124 Q' + (s * 30) + ' -132 ' + (s * 52) + ' -126', stroke: B, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }); });
    var arms = grp('arms'), hands = grp('hands');
    var ab = [longBone(arms), longBone(arms), longBone(arms), longBone(arms)];
    var hd = [S(hands, 'g', {}), S(hands, 'g', {})];
    hd.forEach(function (h) { S(h, 'ellipse', { cx: 0, cy: 6, rx: 9, ry: 8, fill: B, stroke: D, 'stroke-width': 1.8 }); for (var f = 0; f < 4; f++) S(h, 'rect', { x: -9 + f * 5, y: 12, width: 4, height: 15 - Math.abs(f - 1.5) * 2, rx: 2, fill: B, stroke: D, 'stroke-width': 1.2 }); });
    var skull = grp('skull');
    S(skull, 'path', { d: 'M-34 -178 Q-36 -232 0 -234 Q36 -232 34 -178 Q34 -164 24 -160 L22 -148 H-22 L-24 -160 Q-34 -164 -34 -178 Z', fill: B, stroke: D, 'stroke-width': 2.6 });
    var eyes = [S(skull, 'ellipse', { cx: -13, cy: -186, rx: 9, ry: 10, fill: '#5d4037' }), S(skull, 'ellipse', { cx: 13, cy: -186, rx: 9, ry: 10, fill: '#5d4037' })];
    S(skull, 'path', { d: 'M0 -176 L-5 -166 H5 Z', fill: '#6d4c41' });
    for (var tI = 0; tI < 5; tI++) S(skull, 'rect', { x: -14 + tI * 6, y: -158, width: 5, height: 8, rx: 1.5, fill: '#fff', stroke: D, 'stroke-width': 1 });
    var api = { g: g, parts: parts };
    api.set = function (t, p) {
      p = p || {}; var wv = p.wave ? Math.sin(t * 6) * 30 : 0, dn = p.dance ? Math.sin(t * 5) : 0;
      var shL = [-54, -124], shR = [54, -124];
      var aL = (p.armL != null ? p.armL : 12 + dn * 30) * Math.PI / 180, aR = (p.armR != null ? p.armR : -12 - dn * 30 - (p.wave ? 140 + wv : 0)) * Math.PI / 180;
      var eL = [shL[0] - Math.sin(aL) * 80, shL[1] + Math.cos(aL) * 80], eR = [shR[0] - Math.sin(aR) * 80, shR[1] + Math.cos(aR) * 80];
      var fL = aL + (p.dance ? .6 : .15), fR = aR - (p.wave ? -.5 + Math.sin(t * 6) * .3 : .15);
      var wL = [eL[0] - Math.sin(fL) * 72, eL[1] + Math.cos(fL) * 72], wR = [eR[0] - Math.sin(fR) * 72, eR[1] + Math.cos(fR) * 72];
      ab[0].set(shL[0], shL[1], eL[0], eL[1], 14); ab[1].set(shR[0], shR[1], eR[0], eR[1], 14);
      ab[2].set(eL[0], eL[1], wL[0], wL[1], 10); ab[3].set(eR[0], eR[1], wR[0], wR[1], 10);
      hd[0].setAttribute('transform', 'translate(' + P(wL[0], wL[1]) + ') rotate(' + (fL * 180 / Math.PI).toFixed(1) + ')');
      hd[1].setAttribute('transform', 'translate(' + P(wR[0], wR[1]) + ') rotate(' + (fR * 180 / Math.PI).toFixed(1) + ')');
      var kn = p.dance ? Math.abs(dn) * 14 : 0, hip = [[-24, 62], [24, 62]];
      var kL = [-30 + kn, 168 - kn * .4], kR = [30 - kn, 168 - kn * .4], anL = [-30, 272], anR = [30, 272];
      lb[0].set(hip[0][0], hip[0][1], kL[0], kL[1], 17); lb[1].set(hip[1][0], hip[1][1], kR[0], kR[1], 17);
      lb[2].set(kL[0], kL[1], anL[0], anL[1], 13); lb[3].set(kR[0], kR[1], anR[0], anR[1], 13);
      tr(ft[0], -30, 272); tr(ft[1], 30, 272);
      skull.setAttribute('transform', 'rotate(' + ((p.dance ? dn * 8 : 0) + Math.sin(t * 1.4) * 2).toFixed(1) + ' 0 -150)');
      var bl = ((t * .3) % 1) < .05 ? .2 : 1; eyes.forEach(function (e) { e.setAttribute('ry', (10 * bl).toFixed(1)); });
    };
    api.set(0);
    return api;
  }
  /* قلب، معده، شش، مغز و مهره */
  var HEART_D = 'M0 30 C-50 -4 -40 -46 -12 -40 C-4 -38 0 -30 0 -26 C0 -30 4 -38 12 -40 C40 -46 50 -4 0 30 Z';
  function heart(parent, x, y, s, o) {
    o = o || {}; var g = S(parent, 'g', {}), inner = S(g, 'g', {});
    S(inner, 'path', { d: 'M-6 -36 Q-8 -54 -20 -60 M6 -36 Q10 -56 22 -58', stroke: o.vein || '#c62828', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' });
    S(inner, 'path', { d: HEART_D, fill: o.fill || '#e53935', stroke: o.stroke || '#8e0000', 'stroke-width': 3 });
    S(inner, 'path', { d: 'M-24 -24 Q-30 -12 -22 0', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
    if (o.face) { S(inner, 'circle', { cx: -10, cy: -10, r: 3.6, fill: '#3e0000' }); S(inner, 'circle', { cx: 10, cy: -10, r: 3.6, fill: '#3e0000' }); S(inner, 'path', { d: 'M-8 2 Q0 9 8 2', stroke: '#3e0000', 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }); }
    return { g: g, set: function (t, rate) { var r = rate || 1.2, ph = (t * r) % 1, b = 1 + (ph < .15 ? Math.sin(ph / .15 * Math.PI) * .14 : ph > .22 && ph < .34 ? Math.sin((ph - .22) / .12 * Math.PI) * .07 : 0); tr(g, x, y, s * b); } };
  }
  function stomach(parent, x, y, s) {
    var g = S(parent, 'g', {}), body = S(g, 'path', { fill: '#f48fb1', stroke: '#ad1457', 'stroke-width': 3 });
    S(g, 'path', { d: 'M-6 -60 V-40', stroke: '#ad1457', 'stroke-width': 12, 'stroke-linecap': 'round' });
    var food = []; for (var i = 0; i < 6; i++) food.push(S(g, 'circle', { r: 5, fill: ['#8d6e63', '#ffb74d', '#aed581'][i % 3] }));
    return { g: g, set: function (t) {
      var w = Math.sin(t * 3) * 5;
      body.setAttribute('d', 'M-14 -44 Q20 -50 34 -26 Q' + (52 + w) + ' 10 30 34 Q6 52 -22 40 Q-30 34 -24 26 Q' + (6 - w) + ' 28 8 6 Q' + (10 + w) + ' -16 -14 -26 Z');
      food.forEach(function (f, i) { var a = t * 1.6 + i; f.setAttribute('cx', (12 + Math.cos(a) * 14).toFixed(1)); f.setAttribute('cy', (4 + Math.sin(a) * 14).toFixed(1)); });
      tr(g, x, y, s);
    } };
  }
  function lungs(parent, x, y, s) {
    var g = S(parent, 'g', {}), L = S(g, 'g', {}), R = S(g, 'g', {});
    S(g, 'path', { d: 'M0 -60 V-20 M0 -24 L-16 -10 M0 -24 L16 -10', stroke: '#90a4ae', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' });
    S(L, 'path', { d: 'M-12 -14 Q-14 -40 -30 -34 Q-56 -20 -54 24 Q-52 46 -30 44 Q-12 40 -12 20 Z', fill: '#f8bbd0', stroke: '#c2185b', 'stroke-width': 3 });
    S(R, 'path', { d: 'M12 -14 Q14 -40 30 -34 Q56 -20 54 24 Q52 46 30 44 Q12 40 12 20 Z', fill: '#f8bbd0', stroke: '#c2185b', 'stroke-width': 3 });
    return { g: g, set: function (t, rate) { var k = 1 + Math.sin(t * (rate || 1.4) * Math.PI) * .08; tr(g, x, y, s); L.setAttribute('transform', 'translate(-12 0) scale(' + k.toFixed(3) + ') translate(12 0)'); R.setAttribute('transform', 'translate(12 0) scale(' + k.toFixed(3) + ') translate(-12 0)'); } };
  }
  function brain(parent, x, y, s, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' });
    S(g, 'path', { d: 'M-62 10 Q-74 -22 -50 -38 Q-44 -64 -14 -60 Q4 -76 26 -60 Q56 -66 62 -36 Q80 -16 66 10 Q70 34 44 40 Q30 56 8 46 Q-14 58 -32 44 Q-62 44 -62 10 Z', fill: o.fill || '#f8bbd0', stroke: o.stroke || '#ad1457', 'stroke-width': 3.2 });
    var fold = { stroke: o.stroke || '#ad1457', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round', opacity: .75 };
    ['M-44 -20 Q-30 -32 -18 -20 Q-8 -10 4 -22', 'M10 -40 Q22 -26 36 -36 Q50 -40 52 -22', 'M-48 12 Q-36 0 -24 14 Q-12 26 2 12', 'M14 6 Q28 -8 44 6 Q54 16 50 28', 'M-20 -48 Q-10 -36 0 -46', 'M-10 30 Q4 22 18 32', 'M0 -60 Q-4 -10 2 44'].forEach(function (d) { S(g, 'path', Object.assign({ d: d }, fold)); });
    if (o.face) { S(g, 'circle', { cx: -16, cy: 0, r: 5, fill: '#4a148c' }); S(g, 'circle', { cx: 16, cy: 0, r: 5, fill: '#4a148c' }); S(g, 'path', { d: 'M-12 16 Q0 26 12 16', stroke: '#4a148c', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }); }
    return g;
  }
  function vertebra(parent, x, y, s, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' });
    S(g, 'path', { d: 'M-46 4 Q-50 -16 -30 -18 H30 Q50 -16 46 4 Q44 18 24 18 H-24 Q-44 18 -46 4 Z', fill: o.fill || BONE, stroke: o.stroke || BONED, 'stroke-width': 2.6 });
    S(g, 'path', { d: 'M-22 -16 L-40 -34 M22 -16 L40 -34', stroke: o.fill || BONE, 'stroke-width': 10, 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M-22 -16 L-40 -34 M22 -16 L40 -34', stroke: o.stroke || BONED, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .6 });
    if (o.hole !== false) S(g, 'ellipse', { cx: 0, cy: 0, rx: 14, ry: 9, fill: o.holeFill || '#5d4037' });
    return g;
  }
  /* دست با انگشت‌های مفصل‌دار (نمای کنار): {g, set(bend 0..1, i)} */
  function finger(parent, o) {
    o = o || {}; var g = S(parent, 'g', { transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ') scale(' + (o.s || 1) + ')' });
    var L = o.L || [70, 50, 40], w = o.w || 34, segs = [], par = g;
    for (var i = 0; i < 3; i++) {
      var sg = S(par, 'g', {});
      S(sg, 'rect', { x: -w / 2, y: -L[i] - 4, width: w, height: L[i] + 8, rx: w / 2, fill: o.fill || SKIN, stroke: o.stroke || SKIND, 'stroke-width': 2.6 });
      if (o.bones) { S(sg, 'rect', { x: -w * .2, y: -L[i] + 6, width: w * .4, height: L[i] - 12, rx: w * .2, fill: BONE, stroke: BONED, 'stroke-width': 1.6 }); S(sg, 'ellipse', { cx: 0, cy: -2, rx: w * .26, ry: 4, fill: '#81d4fa', stroke: '#0288d1', 'stroke-width': 1.4 }); }
      if (i === 2 && o.nail !== false) S(sg, 'rect', { x: -w * .32, y: -L[i] + 2, width: w * .64, height: L[i] * .38, rx: 6, fill: '#ffe4d2', stroke: SKIND, 'stroke-width': 1.4 });
      segs.push({ g: sg, y: -L[i] }); par = sg;
    }
    return { g: g, set: function (b) { var y = 0; segs.forEach(function (s, i) { s.g.setAttribute('transform', 'translate(0 ' + (i ? segs[i - 1].y : 0) + ') rotate(' + (-(o.fw || 1) * b * [60, 70, 50][i]).toFixed(1) + ')'); y += s.y; }); } };
  }
  /* کوله‌پشتی */
  function backpack(parent, col) { var g = S(parent, 'g', {}); S(g, 'rect', { x: -26, y: -34, width: 52, height: 68, rx: 14, fill: col || '#ff7043', stroke: '#bf360c', 'stroke-width': 3 }); S(g, 'rect', { x: -18, y: 4, width: 36, height: 22, rx: 6, fill: 'rgba(255,255,255,.3)', stroke: '#bf360c', 'stroke-width': 2 }); return g; }
  /* شیشهٔ شیر و تخم‌مرغ و ران مرغ */
  function milk(parent, x, y, s) { var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' }); S(g, 'path', { d: 'M-18 -40 H18 L22 30 Q22 38 14 38 H-14 Q-22 38 -22 30 Z', fill: 'rgba(225,245,254,.85)', stroke: '#81d4fa', 'stroke-width': 3 }); S(g, 'path', { d: 'M-19 -22 H19 L22 30 Q22 38 14 38 H-14 Q-22 38 -22 30 Z', fill: '#fff', stroke: 'none' }); S(g, 'path', { d: 'M-12 -14 V24', stroke: 'rgba(129,212,250,.6)', 'stroke-width': 4, 'stroke-linecap': 'round' }); return g; }
  function egg(parent, x, y, s) { var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' }); S(g, 'ellipse', { cx: 0, cy: 0, rx: 22, ry: 28, fill: '#fff8e1', stroke: '#d7ccc8', 'stroke-width': 3 }); S(g, 'ellipse', { cx: -8, cy: -10, rx: 5, ry: 8, fill: '#fff', opacity: .9 }); return g; }
  function drum(parent, x, y, s) { var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' }); S(g, 'path', { d: 'M-6 10 L18 34', stroke: '#fff8e1', 'stroke-width': 9, 'stroke-linecap': 'round' }); S(g, 'circle', { cx: 20, cy: 38, r: 6, fill: '#fff8e1' }); S(g, 'circle', { cx: 26, cy: 32, r: 6, fill: '#fff8e1' }); S(g, 'ellipse', { cx: -12, cy: -6, rx: 26, ry: 20, fill: '#d4874a', stroke: '#8d4a1d', 'stroke-width': 3, transform: 'rotate(45 -12 -6)' }); return g; }

  /* ═════════ ۱) آزمایشگاه «مدلی برای حرکت» (صفحه‌های ۳۶ و ۳۷) ═════════ */
  function modelGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل — ساختن مدل:</b> مرحله‌های ساختن مدل را به ترتیب درست بچین.');
      var host = G.el('div', '', root), w = G.el('div', '', root);
      G.order(host, {
        q: 'مراحل ساختن مدل',
        steps: ['مقوّاها را به اندازهٔ ۱۲ در ۴ سانتی‌متر ببُر و جای عددها را با میخ سوراخ کن', 'نخ قرمز را در سوراخ ۱ گره بزن و از سوراخ ۴ رد کن', 'نخ آبی را در سوراخ ۳ گره بزن و از سوراخ ۵ رد کن', 'سوراخ ۲ و ۶ را روی هم بگذار و با دکمهٔ فشاری وصل کن', 'مقوّاها را عمود نگه دار و نخ‌ها را یکی‌یکی بکش'],
        onDone: function (m) { M += m; sim(); }
      });
      function sim() {
        G.el('p', 'ol-p', w, '<b>بخش دوم — آزمایش:</b> مدل آماده است! با دکمه‌ها نخ قرمز یا نخ آبی را بکش و ببین مقوّای زرد چه می‌کند.');
        var hs = G.el('div', 'ol-sim', w), sv = svgEl(hs, 460, 380, 'مدل مقوّایی بازو و ساعد با نخ قرمز و آبی');
        S(sv, 'rect', { width: 460, height: 380, fill: '#fff8e7' });
        S(sv, 'rect', { y: 330, width: 460, height: 50, fill: '#d7b48a' });
        var md = model(sv, { x: 250, y: 220, s: 1, fw: -1 }), lab = txt(sv, 230, 360, 'مقوّای زرد: راست', { size: 19, fill: '#5d4037', stroke: '#fff8e7', sw: 5 });
        var bend = 0, busy = false, seen = { r: 0, b: 0 };
        var row = G.el('div', 'ol-center', w);
        var bR = G.el('button', 'ol-btn', row, '🔴 نخ قرمز را بکش'), bB = G.el('button', 'ol-btn', row, '🔵 نخ آبی را بکش');
        bR.type = bB.type = 'button'; bR.style.background = RED; bB.style.background = BLUE; bR.style.margin = bB.style.margin = '4px';
        function pull(red) {
          if (busy) return; busy = true; var from = bend, to = red ? 1 : 0;
          anim(1100, function (p) { var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; bend = lerp(from, to, e); md.set(bend, red ? Math.sin(p * Math.PI) : 0, red ? 0 : Math.sin(p * Math.PI)); }, function () {
            busy = false; lab.textContent = red ? 'نخ قرمز ← مقوّای زرد بالا آمد و خم شد' : 'نخ آبی ← مقوّای زرد پایین رفت و راست شد';
            seen[red ? 'r' : 'b'] = 1; if (seen.r && seen.b && !table.parentNode) { w.appendChild(table); fill(); }
          });
        }
        bR.onclick = function () { pull(true); }; bB.onclick = function () { pull(false); };
        var table = document.createElement('div');
        function fill() {
          asks(table, G, [
            { id: 'red', q: '📋 جدول: وقتی نخ قرمز را می‌کشیم، مقوّای زرد چگونه حرکت می‌کند؟', opts: ['بالا می‌آید و خم می‌شود', 'پایین می‌رود و راست می‌شود', 'هیچ حرکتی نمی‌کند'], why: 'نخ قرمز مثل ماهیچهٔ روی بازو است؛ وقتی کشیده (کوتاه) می‌شود، ساعد را بالا می‌کشد و دست خم می‌شود.' },
            { id: 'blue', q: '📋 جدول: وقتی نخ آبی را می‌کشیم، مقوّای زرد چگونه حرکت می‌کند؟', opts: ['پایین می‌رود و راست می‌شود', 'بالا می‌آید و خم می‌شود', 'دور خودش می‌چرخد'], why: 'نخ آبی مثل ماهیچهٔ پشت بازو است؛ با کشیدنش ساعد پایین می‌رود و دست دوباره راست می‌شود.' },
            { id: 'white', q: 'در این مدل، مقوّای سفید کدام استخوان را نشان می‌دهد؟', opts: ['استخوان بازو', 'استخوان‌های ساعد', 'استخوان ران'], why: 'مقوّای سفید بالای دکمه است، همان جایی که در دست ما استخوان بازو قرار دارد.' },
            { id: 'yellow', q: 'مقوّای زرد کدام استخوان را نشان می‌دهد؟', opts: ['استخوان‌های ساعد', 'استخوان بازو', 'استخوان جمجمه'], why: 'مقوّای زرد پایین آرنج است و حرکت می‌کند؛ مثل استخوان‌های ساعد که بین آرنج و مچ هستند.' },
            { id: 'snap', q: 'دکمهٔ فشاری کار کدام قسمت دست را می‌کند؟', opts: ['آرنج (مفصل)', 'ماهیچه', 'مچ دست'], why: 'دکمه دو مقوّا را به هم وصل می‌کند ولی اجازهٔ چرخیدن می‌دهد؛ این همان کار مفصل آرنج است.' }
          ], function (m) { M += m; G.done(G.starsFor(M), 10, 10); again(table, G, start); });
        }
      }
    }
    start();
  }

  /* ═════════ ۲) آزمایشگاه «ماهیچه‌های بازو» (صفحه‌های ۳۷ و ۳۸) ═════════ */
  function armGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'با لغزنده، ساعد را <b>خم و راست</b> کن و ماهیچه‌ها را تماشا کن: <b style="color:#c62828">قرمز = ماهیچهٔ روی بازو</b>، <b style="color:#283593">آبی = ماهیچهٔ پشت بازو</b>.');
      var hs = G.el('div', 'ol-sim', root), sv = svgEl(hs, 460, 380, 'بازو با استخوان‌ها و ماهیچه‌های روی و پشت بازو');
      S(sv, 'rect', { width: 460, height: 380, fill: '#e3f2fd' });
      var lm = limb(sv, { x: 270, y: 60, s: 1.05, fw: -1, skin: .35 });
      var l1 = txt(sv, 120, 40, '', { size: 17, fill: '#b71c1c', stroke: '#e3f2fd', sw: 5 }), l2 = txt(sv, 310, 360, '', { size: 17, fill: '#283593', stroke: '#e3f2fd', sw: 5 });
      var w = G.el('div', '', root), st = 0, maxSeen = 0;
      slider(root, G, { label: '💪 خم کردن ساعد', min: 0, max: 100, value: 0, fmt: function (v) { return v < 15 ? 'راست' : v > 85 ? 'کاملاً خم' : 'نیمه‌خم'; }, on: function (v) {
        lm.set(v / 100);
        l1.textContent = v > 50 ? 'روی بازو: کوتاه و کلفت' : 'روی بازو: دراز و نازک';
        l2.textContent = v > 50 ? 'پشت بازو: دراز و کشیده' : 'پشت بازو: کوتاه و کلفت';
        maxSeen = Math.max(maxSeen, v);
        if (st === 0 && v >= 90) { st = 1; q1(); }
      } });
      root.appendChild(w);
      function q1() {
        asks(w, G, [
          { id: 'bendShort', q: 'وقتی ساعد روی بازو خم می‌شود، کدام ماهیچه کوتاه و کلفت می‌شود؟', opts: ['ماهیچهٔ روی بازو', 'ماهیچهٔ پشت بازو', 'هیچ‌کدام'], why: 'دست را خم کن و روی بازو را لمس کن: ماهیچهٔ جلوی بازو سفت و برآمده می‌شود، چون کوتاه شده و ساعد را بالا کشیده است.' },
          { id: 'bendLong', q: 'در همین حالت، ماهیچهٔ پشت بازو چه شکلی دارد؟', opts: ['دراز و کشیده', 'کوتاه و کلفت', 'ناپدید شده'], why: 'ماهیچه‌ها جفتی کار می‌کنند: وقتی ماهیچهٔ روی بازو کوتاه می‌شود، ماهیچهٔ پشت بازو شل و کشیده می‌ماند.' }
        ], function (m) {
          M += m; G.el('div', 'ol-msg ok', w, 'آفرین! حالا ساعد را کاملاً <b>راست</b> کن.');
          var chk = setInterval(function () { if (!document.body.contains(w)) return clearInterval(chk); var v = +root.querySelector('input[type=range]').value; if (v <= 8) { clearInterval(chk); q2(); } }, 250);
        });
      }
      function q2() {
        asks(w, G, [
          { id: 'straight', q: 'برای راست شدن ساعد، کدام ماهیچه کوتاه می‌شود؟', opts: ['ماهیچهٔ پشت بازو', 'ماهیچهٔ روی بازو', 'ماهیچهٔ قلب'], why: 'این بار کار برعکس است: ماهیچهٔ پشت بازو کوتاه می‌شود و ساعد را پایین می‌کشد.' },
          { id: 'red', q: 'در مدل مقوّایی، نخ قرمز کدام ماهیچه را نشان می‌دهد؟', opts: ['ماهیچهٔ روی بازو', 'ماهیچهٔ پشت بازو', 'استخوان ساعد'], why: 'نخ قرمز از جلوی مقوّای بازو رد شده و با کشیدنش دست خم می‌شود؛ پس نقش ماهیچهٔ روی بازو را دارد.' },
          { id: 'blue', q: 'نخ آبی کدام ماهیچه را نشان می‌دهد؟', opts: ['ماهیچهٔ پشت بازو', 'ماهیچهٔ روی بازو', 'مفصل آرنج'], why: 'نخ آبی از پشت رد شده و با کشیدنش دست راست می‌شود؛ پس نقش ماهیچهٔ پشت بازو را دارد.' },
          { id: 'how', q: 'ماهیچه چگونه استخوان را حرکت می‌دهد؟', opts: ['کوتاه می‌شود و استخوانی را که به آن وصل است می‌کشد', 'استخوان را هل می‌دهد و دراز می‌شود', 'به استخوان وصل نیست'], why: 'ماهیچه نمی‌تواند هُل بدهد؛ فقط کوتاه می‌شود و استخوانی را که به آن چسبیده به طرف خودش می‌کشد.' },
          { id: 'leg', q: '🦵 فکر کنید: اگر مدل را برای ساق پا به کار ببریم، دکمهٔ فشاری کدام مفصل می‌شود؟', opts: ['زانو', 'آرنج', 'مچ دست'], why: 'در پا، ران و ساق در زانو به هم می‌رسند؛ پس دکمه نقش مفصل زانو را بازی می‌کند.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 7, 7); again(w, G, start); });
      }
    }
    start();
  }

  /* ═════════ ۳) بازی «با اراده یا بی‌اراده؟» (صفحهٔ ۳۹) ═════════ */
  function willGame(root, G) {
    var host = G.el('div', '', root), w = G.el('div', '', root), M = 0;
    G.sort(host, {
      q: 'کدام ماهیچه با ارادهٔ ما کار می‌کند و کدام خودبه‌خود؟',
      bins: [{ k: 'y', title: '🙋 با ارادهٔ ما' }, { k: 'n', title: '😴 خودبه‌خود، حتّی در خواب' }],
      items: [
        { t: '✍️ ماهیچه‌های دست هنگام نوشتن', k: 'y', why: 'درست! هر وقت بخواهیم می‌نویسیم و هر وقت بخواهیم دست نگه می‌داریم.' },
        { t: '⚽ ماهیچه‌های پا هنگام ضربه به توپ', k: 'y', why: 'خودمان تصمیم می‌گیریم کی و چطور به توپ ضربه بزنیم؛ پس این ماهیچه‌ها با ارادهٔ ما کار می‌کنند.' },
        { t: '😄 ماهیچه‌های صورت هنگام خندیدن', k: 'y', why: 'می‌توانیم لبخند بزنیم یا جلوی خنده را بگیریم؛ پس ماهیچه‌های صورت با اراده کار می‌کنند.' },
        { t: '🗣️ ماهیچه‌های صورت هنگام صحبت کردن', k: 'y', why: 'هر وقت بخواهیم حرف می‌زنیم و هر وقت بخواهیم ساکت می‌شویم؛ پس این کار با اراده است.' },
        { t: '❤️ ماهیچهٔ قلب که خون را به جریان درمی‌آورد', k: 'n', why: 'درست! قلب شب و روز، حتّی در خواب، بدون ارادهٔ ما می‌تپد.' },
        { t: '🍽️ ماهیچهٔ معده هنگام گوارش غذا', k: 'n', why: 'معده غذا را خودش هم می‌زند و ما نمی‌توانیم به آن بگوییم کار کند یا بایستد؛ پس بی‌اراده است.' },
        { t: '💓 تپیدن قلب وقتی خوابیده‌ایم', k: 'n', why: 'قلب حتّی در خواب، بدون اینکه بخواهیم، می‌تپد؛ پس ماهیچهٔ قلب خودبه‌خود کار می‌کند.' },
        { t: '🏃 ماهیچه‌های پا هنگام دویدن', k: 'y', why: 'خودمان تصمیم می‌گیریم بدویم، تند کنیم یا بایستیم؛ پس ماهیچه‌های پا با اراده کار می‌کنند.' }
      ],
      onDone: function (m) {
        M = m;
        asks(w, G, [
          { id: 'food', q: '🥛 نکتهٔ بهداشتی: خوردن چه غذاهایی برای رشد ماهیچه‌ها لازم است؟', opts: ['شیر، گوشت و تخم‌مرغ', 'فقط شکلات و پفک', 'فقط نوشابه'], why: 'ماهیچه‌ها برای ساخته شدن به پروتئین نیاز دارند و شیر، گوشت و تخم‌مرغ پروتئین زیادی دارند.' },
          { id: 'sport', q: 'چه کاری به نیرومند شدن ماهیچه‌ها کمک می‌کند؟', opts: ['ورزش کردن', 'تمام روز نشستن', 'کم خوابیدن'], why: 'ماهیچه‌ای که کار می‌کند قوی‌تر می‌شود؛ ورزش منظّم ماهیچه‌ها را نیرومند می‌کند.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 10, 10); again(w, G, function () { root.innerHTML = ''; willGame(root, G); }); });
      }
    });
  }

  /* ═════════ ۴) بازی «اسکلت را بشناس» (صفحهٔ ۳۹) ═════════ */
  function skeletonGame(root, G) {
    var M = 0;
    var Q = [
      { k: 'skull', q: 'جُمجُمه (استخوان گرد سر) کجاست؟', ok: 'جمجمه گرد است و مغز را در خود نگه می‌دارد.' },
      { k: 'ribs', q: 'دنده‌ها (قفسهٔ سینه) کجا هستند؟', ok: 'دنده‌ها خمیده‌اند و قفسهٔ سینه را می‌سازند.' },
      { k: 'spine', q: 'ستون مُهره‌ها کجاست؟', ok: 'مهره‌ها روی هم قرار گرفته‌اند و نخاع درون آن‌هاست.' },
      { k: 'arms', q: 'استخوان‌های دراز دست (بازو و ساعد) را نشان بده.', ok: 'استخوان‌های دست دراز هستند.' },
      { k: 'legs', q: 'استخوان‌های دراز پا (ران و ساق) را نشان بده.', ok: 'استخوان ران، درازترین استخوان بدن است.' },
      { k: 'hands', q: 'استخوان‌های کوچک مچ و انگشتان دست کجا هستند؟', ok: 'مچ و انگشتان، استخوان‌های کوچک زیادی دارند.' },
      { k: 'pelvis', q: 'استخوان لگن کجاست؟', ok: 'لگن، پاها را به تنه وصل می‌کند.' }
    ];
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'روی بخشی از اسکلت که خواسته شده <b>بزن</b>.');
      var qd = G.el('div', 'ol-h', root); qd.style.fontSize = '20px'; qd.style.textAlign = 'center';
      var hs = G.el('div', 'ol-sim', root), sv = svgEl(hs, 360, 560, 'اسکلت انسان برای شناختن استخوان‌ها');
      S(sv, 'rect', { width: 360, height: 560, rx: 16, fill: '#263238' });
      var sk = skeleton(sv, { x: 180, y: 262, s: 1 }), msg = G.el('div', 'ol-msg', root), w = G.el('div', '', root), i = 0, tries = 0;
      msg.setAttribute('aria-live', 'polite');
      var glow = F0filter(sv);
      Object.keys(sk.parts).forEach(function (k) {
        var p = sk.parts[k]; p.style.cursor = 'pointer'; p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0');
        var hit = function () {
          if (i >= Q.length) return;
          var want = Q[i].k, ok = k === want || (want === 'hands' && k === 'hands') || (want === 'legs' && k === 'feet' && false);
          G.answer({ id: want, q: Q[i].q, ans: k, correct: want, ok: ok, attempts: tries + 1 });
          if (!ok) { tries++; M++; msg.className = 'ol-msg no'; msg.textContent = 'این‌جا نیست؛ دوباره نگاه کن.'; return; }
          p.setAttribute('filter', glow); p.style.opacity = 1; p.querySelectorAll('path,rect,ellipse').forEach(function (e) { if (e.getAttribute('fill') === BONE) e.setAttribute('fill', '#fff59d'); });
          msg.className = 'ol-msg ok'; msg.textContent = 'آفرین! ' + Q[i].ok; i++; tries = 0; show();
        };
        p.addEventListener('click', hit); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
      });
      function show() {
        if (i < Q.length) { qd.textContent = '🦴 ' + FA(i + 1) + ' از ' + FA(Q.length) + ': ' + Q[i].q; return; }
        qd.textContent = '🎉 همهٔ بخش‌ها را پیدا کردی!';
        asks(w, G, [
          { id: 'same', q: 'آیا استخوان‌های بدن شکل یکسانی دارند؟', opts: ['نه؛ گرد، خمیده، دراز و کوچک دارند', 'بله؛ همه دراز و صاف‌اند', 'بله؛ همه گرد هستند'], why: 'هر استخوان شکلی دارد که به کارش می‌خورد: استخوان ران دراز است، دنده‌ها خمیده‌اند و استخوان‌های مچ کوچک‌اند.' },
          { id: 'shape', q: 'مجموع استخوان‌ها چه چیزی را می‌سازد و کارش چیست؟', opts: ['اسکلت را می‌سازد که شکل بدن را به‌وجود می‌آورد', 'ماهیچه را می‌سازد که خون را جابه‌جا می‌کند', 'پوست را می‌سازد'], why: 'همهٔ استخوان‌ها با هم اسکلت را می‌سازند؛ اسکلت مثل چارچوب ساختمان، بدن را سرپا نگه می‌دارد و به آن شکل می‌دهد.' },
          { id: 'one', q: 'اگر دست فقط از یک استخوان ساخته شده بود، چه می‌شد؟', opts: ['مثل چوب صاف می‌ماند و خم نمی‌شد', 'بهتر خم می‌شد', 'فرقی نمی‌کرد'], why: 'خم شدن فقط در محلّ اتّصال دو استخوان (مفصل) ممکن است؛ یک استخوان یکپارچه مثل چوب خشک می‌ماند.' },
          { id: 'soft', q: 'چرا وقتی روی شکم را فشار می‌دهیم نرم است، امّا سر و زانو سفت‌اند؟', opts: ['چون زیر پوست سر و زانو استخوان است، امّا زیر پوست شکم استخوان نیست', 'چون شکم استخوان بیشتری دارد', 'چون سر ماهیچه ندارد'], why: 'سفتی‌ای که حس می‌کنی خود استخوان است؛ جمجمه زیر پوست سر و کشکک زیر پوست زانوست، امّا جلوی شکم استخوانی نیست.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 11, 11); again(w, G, start); });
      }
      show();
    }
    start();
  }
  function F0filter(sv) { return OLOOM.kit.fx.filt(sv, 'glow', 5); }

  /* ═════════ ۵) آزمایشگاه «مفصل‌ها» (صفحه‌های ۴۰ و ۴۱) ═════════ */
  function jointGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'با لغزنده انگشت را خم کن. بعد دکمهٔ <b>«ببند با چوب‌بستنی»</b> را بزن و دوباره امتحان کن!');
      var hs = G.el('div', 'ol-sim', root), sv = svgEl(hs, 460, 340, 'انگشت با سه بند و مفصل‌ها');
      S(sv, 'rect', { width: 460, height: 340, fill: '#fff3e0' });
      var palm = S(sv, 'rect', { x: 150, y: 250, width: 160, height: 100, rx: 30, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
      void palm;
      var fg = finger(sv, { x: 230, y: 262, s: 1.25, bones: true, fw: -1 });
      var sticks = S(sv, 'g', { opacity: 0 });
      S(sticks, 'rect', { x: 196, y: 70, width: 14, height: 196, rx: 7, fill: '#ffe0b2', stroke: '#bf8f5a', 'stroke-width': 2.5 });
      S(sticks, 'rect', { x: 250, y: 70, width: 14, height: 196, rx: 7, fill: '#ffe0b2', stroke: '#bf8f5a', 'stroke-width': 2.5 });
      [110, 170, 230].forEach(function (y) { S(sticks, 'path', { d: 'M192 ' + y + ' Q230 ' + (y + 10) + ' 268 ' + y + ' M192 ' + (y + 6) + ' Q230 ' + (y + 16) + ' 268 ' + (y + 6), stroke: '#8e24aa', 'stroke-width': 4, fill: 'none' }); });
      var lab = txt(sv, 230, 36, 'مفصل‌ها (آبی) جای اتّصال استخوان‌ها هستند', { size: 18, fill: '#e65100', stroke: '#fff3e0', sw: 5 });
      var bound = false, triedFree = false, triedBound = false, w = G.el('div', '', root);
      var inp = slider(root, G, { label: '☝️ خم کردن انگشت', min: 0, max: 100, value: 0, fmt: function (v) { return FA(v) + '٪'; }, on: function (v) {
        if (bound) { fg.set(Math.min(v, 6) / 100); if (v > 40) { lab.textContent = '😣 انگشت بسته شده خم نمی‌شود!'; if (!triedBound) { triedBound = true; finish(); } } }
        else { fg.set(v / 100); if (v > 80 && !triedFree) { triedFree = true; lab.textContent = 'انگشت آزاد به‌راحتی خم می‌شود 👍'; bindBtn.disabled = false; } }
      } });
      var row = G.el('div', 'ol-center', root), bindBtn = G.el('button', 'ol-btn', row, '🩹 ببند با چوب‌بستنی'); bindBtn.type = 'button'; bindBtn.disabled = true;
      root.appendChild(w);
      bindBtn.onclick = function () { bound = true; bindBtn.disabled = true; op(sticks, 1); inp.value = 0; fg.set(0); lab.textContent = 'حالا دوباره انگشت را خم کن…'; };
      function finish() {
        asks(w, G, [
          { id: 'can', q: 'وقتی انگشت‌ها را با چوب‌بستنی بستیم، آیا مثل قبل حرکت می‌کنند؟', opts: ['نه؛ چون مفصل‌ها نمی‌توانند حرکت کنند، انگشت خم نمی‌شود', 'بله؛ مثل قبل خم می‌شوند', 'بهتر از قبل خم می‌شوند'], why: 'چوب‌بستنی جلوی خم شدن مفصل‌ها را می‌گیرد؛ این نشان می‌دهد که خم شدن انگشت کار مفصل‌هاست.' },
          { id: 'joint', q: 'مَفصل چیست؟', opts: ['جایی که دو استخوان به هم وصل شده‌اند', 'یک ماهیچهٔ بزرگ', 'وسط یک استخوان دراز'], why: 'به محلّ به هم رسیدن دو استخوان مفصل می‌گویند؛ مثل آرنج، زانو و بندهای انگشت.' },
          { id: 'cart', q: 'در مفصل بین دو استخوان چه چیزی وجود دارد؟', opts: ['غضروف', 'مغز', 'ناخن'], why: 'سر استخوان‌ها در مفصل با غضروف نرم و صاف پوشیده شده تا به هم ساییده نشوند و راحت حرکت کنند.' },
          { id: 'glue', q: 'اگر در مدل، به جای دکمهٔ فشاری از چسب استفاده می‌کردیم چه می‌شد؟', opts: ['مقوّاها به هم می‌چسبیدند و خم و راست نمی‌شدند', 'بهتر خم می‌شدند', 'نخ‌ها پاره می‌شدند'], why: 'چسب دو مقوّا را محکم و بی‌حرکت به هم وصل می‌کند؛ دیگر چیزی مثل مفصل نداریم که بچرخد.' },
          { id: 'model', q: 'برای ساختن مدل مفصل انگشت نشانه، کدام کار درست است؟', opts: ['سه تکّه نی را پشت سر هم با دکمه یا نوار چسب وصل کنیم و نخی از زیرشان رد کنیم', 'یک نی بلند و یک‌تکّه بگذاریم', 'نی‌ها را کاملاً به هم بچسبانیم که تکان نخورند'], why: 'انگشت نشانه سه بند دارد؛ پس سه تکّه نی لازم است که مثل مفصل به هم وصل شوند، و نخ کار ماهیچه را می‌کند.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, start); });
      }
    }
    start();
  }

  /* ═════════ ۶) آزمایشگاه «ستون مهره‌ها» (صفحهٔ ۴۱) ═════════ */
  function spineGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, 'دکمهٔ <b>«یک مهرهٔ دیگر»</b> را بزن تا مهره‌ها روی هم بچینند. سوراخ‌هایشان باید <b>درست روی هم</b> بیفتد!');
      var hs = G.el('div', 'ol-sim', root), sv = svgEl(hs, 460, 420, 'چیدن مهره‌ها روی هم و ساختن لوله برای نخاع');
      S(sv, 'rect', { width: 460, height: 420, fill: '#ede7f6' });
      var stack = S(sv, 'g', {}), cord = S(sv, 'rect', { x: 222, y: 30, width: 16, height: 0, rx: 8, fill: CORD, stroke: '#f57f17', 'stroke-width': 2, opacity: .95 });
      var brn = brain(sv, 230, 38, .45, {}); op(brn, 0);
      var lab = txt(sv, 230, 405, '۰ مهره', { size: 18, fill: '#4527a0', stroke: '#ede7f6', sw: 5 });
      var N = 8, n = 0, w = G.el('div', '', root), row = G.el('div', 'ol-center', root);
      var add = G.el('button', 'ol-btn', row, '➕ یک مهرهٔ دیگر'); add.type = 'button';
      root.appendChild(w);
      add.onclick = function () {
        if (n >= N) return; add.disabled = true;
        var y = 370 - n * 38, v = vertebra(stack, 230, -40, .8, {}), k = n;
        anim(600, function (p) { var e = 1 - Math.pow(1 - p, 3); v.setAttribute('transform', 'translate(230 ' + lerp(-40, y, e).toFixed(1) + ') scale(.8 ' + (.8 * (p > .9 ? 1 - (1 - p) * 2 : 1)).toFixed(3) + ')'); }, function () {
          n++; lab.textContent = FA(n) + ' مهره روی هم'; add.disabled = n >= N; void k;
          if (n === N) { add.remove(); grow(); }
        });
      };
      function grow() {
        lab.textContent = 'از سوراخ مهره‌ها لوله‌ای درست شد…';
        op(brn, 1);
        anim(1800, function (p) { cord.setAttribute('height', (p * 350).toFixed(1)); }, function () {
          lab.textContent = 'نخاع درون این لوله قرار دارد!';
          G.blanks(w, {
            text: 'هر مهره یک [[سوراخ]] دارد. مهره‌ها [[روی هم]] قرار گرفته‌اند و لوله‌ای درست می‌کنند که [[نخاع]] درون آن است. بین مهره‌ها هم [[غضروف]] هست. وقتی پشت [[گردن]] را لمس می‌کنیم، برجستگی مهره‌ها را حس می‌کنیم.',
            extra: ['ماهیچه', 'قلب', 'زانو'],
            onDone: function (m) {
              M += m;
              asks(w, G, [
                { id: 'why', q: 'چرا نخاع درون ستون مهره‌ها قرار گرفته است؟', opts: ['چون نخاع نرم و آسیب‌پذیر است و مهره‌های سخت از آن محافظت می‌کنند', 'چون نخاع سخت‌ترین قسمت بدن است', 'چون نخاع خون را جابه‌جا می‌کند'], why: 'مهره‌ها روی هم یک لولهٔ محکم استخوانی می‌سازند که مثل زره از نخاعِ نرم نگهداری می‌کند.' },
                { id: 'cord', q: 'نخاع چه کمکی به بدن می‌کند؟', opts: ['در کنترل فعّالیت‌های بدن به مغز کمک می‌کند', 'غذا را گوارش می‌دهد', 'خون را تصفیه می‌کند'], why: 'نخاع مثل یک بزرگراه است: پیام‌ها را بین مغز و بدن جابه‌جا می‌کند و به مغز در کنترل کارهای بدن کمک می‌کند.' }
              ], function (mm) { M += mm; G.done(G.starsFor(M), 7, 7); again(w, G, start); });
            }
          });
        });
      }
    }
    start();
  }

  /* ═════════ ۷) بازی «مراقب سلامتی‌ات باش» (صفحه‌های ۴۲ و ۴۳) ═════════ */
  function careGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> فرهاد زمین خورد و پایش آسیب دید. کارهای درست را به ترتیب بچین تا استخوانش درست جوش بخورد.');
      var h1 = G.el('div', '', root), h2 = G.el('div', '', root), w = G.el('div', '', root);
      G.order(h1, {
        q: 'برای جوش خوردن استخوان',
        steps: ['نزد پزشک برویم', 'پزشک از پا عکس‌برداری (رادیولوژی) می‌کند', 'پزشک استخوان را در جای درستش قرار می‌دهد و با گچ بی‌حرکت نگه می‌دارد', 'استراحت می‌کنیم و به پا فشار نمی‌آوریم', 'شیر و غذای مفید می‌خوریم تا استخوان ترمیم شود'],
        onDone: function (m) {
          M += m;
          G.el('p', 'ol-p', h2, '<b>بخش دوم:</b> هر کار را در جعبهٔ درست بگذار.');
          G.sort(h2, {
            q: 'این کار به استخوان‌ها و ستون مهره‌ها کمک می‌کند یا آسیب می‌زند؟',
            bins: [{ k: 'g', title: '✅ مراقبت از سلامتی' }, { k: 'b', title: '❌ آسیب به بدن' }],
            items: [
              { t: '🪑 صاف نشستن پشت میز و تکیه دادن پشت', k: 'g', why: 'درست! با صاف نشستن، ستون مهره‌ها صاف می‌ماند.' },
              { t: '🎒 کوله‌پشتی روی هر دو شانه', k: 'g', why: 'درست! وزن کیف روی دو شانه پخش می‌شود.' },
              { t: '🥛 روزی یک لیوان شیر', k: 'g', why: 'شیر کلسیم دارد و کلسیم استخوان‌ها را محکم می‌کند.' },
              { t: '☀️ قرار گرفتن در معرض آفتاب', k: 'g', why: 'نور آفتاب به بدن کمک می‌کند ویتامین «د» بسازد که برای جذب کلسیم و محکمی استخوان لازم است.' },
              { t: '🧀 خوردن لبنیات به مقدار کافی', k: 'g', why: 'پنیر، ماست و دیگر لبنیات کلسیم دارند و به سالم و محکم ماندن استخوان‌ها کمک می‌کنند.' },
              { t: '💻 قوز کردن جلوی رایانه', k: 'b', why: 'درست! قوز کردن به ستون مهره‌ها فشار می‌آورد.' },
              { t: '👜 کیف سنگین روی یک شانه', k: 'b', why: 'وزن کیف فقط روی یک طرف بدن می‌افتد و ستون مهره‌ها را کج می‌کند؛ کولهٔ دوبنده را روی هر دو شانه بینداز.' },
              { t: '🛋️ لم دادن کج روی صندلی هنگام درس خواندن', k: 'b', why: 'نشستن کج به ستون مهره‌ها فشار می‌آورد و به مرور شکل آن را خراب می‌کند؛ صاف بنشین و به پشتی تکیه بده.' }
            ],
            onDone: function (mm) {
              M += mm;
              asks(w, G, [
                { id: 'alive', q: 'کدام جمله دربارهٔ استخوان درست است؟', opts: ['استخوان زنده است و از موادّ محکمی ساخته شده؛ امّا ممکن است ترک بردارد یا بشکند', 'استخوان مثل سنگ است و هرگز نمی‌شکند', 'استخوان شکسته هیچ‌وقت جوش نمی‌خورد'], why: 'استخوان زنده است، رشد می‌کند و اگر بشکند خودش را ترمیم می‌کند؛ امّا با ضربهٔ شدید ممکن است ترک بخورد یا بشکند.' },
                { id: 'xray', q: 'پزشک چرا از پای فرهاد عکس‌برداری کرد؟', opts: ['تا میزان آسیب‌دیدگی استخوان را تشخیص دهد', 'تا رنگ پوست را ببیند', 'برای یادگاری'], why: 'استخوان زیر پوست و ماهیچه پنهان است؛ عکس رادیولوژی آن را نشان می‌دهد تا پزشک ببیند کجا و چقدر آسیب دیده است.' }
              ], function (m3) { M += m3; G.done(G.starsFor(M), 15, 15); again(w, G, start); });
            }
          });
        }
      });
    }
    start();
  }

  /* ═════════ ۸) بازی «فرمان مغز به ماهیچه» (صفحه‌های ۴۳ و ۴۴) ═════════ */
  function nervesGame(root, G) {
    var M = 0;
    function start() {
      M = 0; root.innerHTML = '';
      G.el('p', 'ol-p', root, '<b>بخش اوّل:</b> تصمیم گرفتی ساعدت را خم کنی تا لیوان شیر را بالا بیاوری. فرمان از کجا به کجا می‌رود؟ به ترتیب بزن.');
      var hs = G.el('div', 'ol-sim', root), sv = svgEl(hs, 460, 380, 'مسیر فرمان از مغز به نخاع، عصب و ماهیچه');
      S(sv, 'rect', { width: 460, height: 380, fill: '#e8f5e9' });
      var body = S(sv, 'g', {});
      S(body, 'circle', { cx: 300, cy: 70, r: 48, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
      S(body, 'path', { d: 'M250 130 Q300 116 350 130 L346 330 H254 Z', fill: '#90caf9', stroke: '#1e88e5', 'stroke-width': 3 });
      brain(body, 300, 64, .5, {});
      var cordP = S(body, 'path', { d: 'M300 92 V300', stroke: CORD, 'stroke-width': 10, 'stroke-linecap': 'round' });
      var lm = limb(sv, { x: 238, y: 140, s: .78, fw: -1, skin: .35 });
      var nerveP = S(sv, 'path', { d: 'M300 160 Q250 150 238 160 Q232 200 236 250', stroke: NERVE, 'stroke-width': 5, fill: 'none', 'stroke-dasharray': '2 0' });
      var cup = milk(sv, 0, 0, .7);
      var dot = S(sv, 'circle', { r: 10, fill: '#ff1744', opacity: 0, filter: F0filter(sv) });
      var lab = txt(sv, 120, 36, '', { size: 18, fill: '#1b5e20', stroke: '#e8f5e9', sw: 5 });
      function place(b) { var p = lm.set(b), s = .78; tr(cup, 238 + (p.W[0] + p.d[0] * 30) * s, 140 + (p.W[1] + p.d[1] * 30) * s - 20, .7); }
      place(0); void cordP; void nerveP;
      var path = [[300, 64], [300, 160], [238, 160], [236, 220], [210, 220]];
      var steps = ['🧠 مغز تصمیم می‌گیرد و فرمان می‌دهد', '⬇️ فرمان از مغز به نخاع می‌رسد', '〰️ فرمان با عصبِ دست به ماهیچه می‌رسد', '💪 ماهیچهٔ روی بازو کوتاه می‌شود', '🥛 ساعد خم می‌شود و لیوان بالا می‌آید'];
      var w = G.el('div', '', root), pool = G.el('div', 'ol-pool', w), msg = G.el('div', 'ol-msg', w), k = 0, busy = false; msg.setAttribute('aria-live', 'polite');
      G.shuffle(steps.map(function (s, i) { return [s, i]; })).forEach(function (p) {
        var c = G.el('button', 'ol-chip', pool, esc(p[0])); c.type = 'button';
        c.onclick = function () {
          if (busy) return; var ok = p[1] === k;
          G.answer({ id: 'cmd' + (k + 1), q: 'مسیر فرمان — مرحلهٔ ' + FA(k + 1), ans: p[0], correct: steps[k], ok: ok });
          if (!ok) { M++; msg.className = 'ol-msg no'; msg.textContent = 'این مرحلهٔ ' + FA(k + 1) + ' نیست؛ فرمان از کجا شروع می‌شود؟'; return; }
          busy = true; c.remove(); msg.className = 'ol-msg ok'; msg.textContent = 'درست!'; lab.textContent = p[0];
          var a = path[Math.min(k, path.length - 2)], b = path[Math.min(k + 1, path.length - 1)];
          op(dot, 1);
          anim(800, function (q) { dot.setAttribute('cx', lerp(a[0], b[0], q).toFixed(1)); dot.setAttribute('cy', lerp(a[1], b[1], q).toFixed(1)); if (k === 3) place(q * .5); if (k === 4) place(.5 + q * .5); }, function () {
            if (k === 3) place(.5); if (k === 4) place(1);
            busy = false; k++; if (k === steps.length) { op(dot, 0); part2(); }
          });
        };
      });
      function part2() {
        pool.remove();
        G.el('p', 'ol-p', w, '<b>بخش دوم:</b> عصب‌ها هم فرمان می‌برند و هم پیام می‌آورند. هر کدام را در جعبهٔ درست بگذار.');
        var h2 = G.el('div', '', w), w2 = G.el('div', '', w);
        G.sort(h2, {
          q: 'این پیام از کجا به کجا می‌رود؟',
          bins: [{ k: 'out', title: '🧠➡️ فرمان مغز به بدن' }, { k: 'in', title: '👁️➡️🧠 پیام بدن به مغز' }],
          items: [
            { t: 'فرمان کوتاه شدن به ماهیچهٔ بازو', k: 'out', why: 'این پیام از مغز به سمت ماهیچه می‌رود تا کاری انجام شود؛ پس فرمان مغز به بدن است.' },
            { t: 'فرمان دویدن به ماهیچه‌های پا', k: 'out', why: 'مغز تصمیم می‌گیرد و از راه نخاع و عصب‌ها به ماهیچه‌های پا فرمان دویدن می‌دهد.' },
            { t: 'فرمان پلک زدن به ماهیچه‌های چشم', k: 'out', why: 'پلک زدن کار ماهیچه‌های پلک است و دستورش از مغز می‌آید؛ پس فرمان مغز به بدن است.' },
            { t: 'دیدن توپی که به سمتت می‌آید (از چشم)', k: 'in', why: 'درست! عصب‌ها پیام چشم را به مغز می‌رسانند.' },
            { t: 'شنیدن صدای زنگ مدرسه (از گوش)', k: 'in', why: 'گوش صدا را می‌گیرد و پیامش را از راه عصب به مغز می‌فرستد؛ پس پیام بدن به مغز است.' },
            { t: 'حس کردن داغی چای (از پوست دست)', k: 'in', why: 'پوست داغی را حس می‌کند و عصب‌ها این خبر را به مغز می‌رسانند؛ پس پیام بدن به مغز است.' }
          ],
          onDone: function (mm) {
            M += mm;
            asks(w2, G, [
              { id: 'boss', q: 'فرماندهٔ همهٔ کارهای بدن کیست؟', opts: ['مغز', 'معده', 'استخوان ران'], why: 'مغز پیام‌ها را از همهٔ بدن می‌گیرد و به ماهیچه‌ها فرمان می‌دهد؛ برای همین فرماندهٔ بدن است.' },
              { id: 'sleep', q: 'وقتی خواب هستیم، چه کسی قلب و شش‌ها را کنترل می‌کند؟', opts: ['مغز؛ حتّی در خواب کار می‌کند', 'هیچ‌کس؛ در خواب همه چیز خاموش است', 'ماهیچه‌های دست'], why: 'مغز هیچ‌وقت خاموش نمی‌شود؛ در خواب هم به قلب و شش‌ها فرمان می‌دهد تا کار کنند.' },
              { id: 'skull', q: 'چرا مغز درون جمجمه است؟', opts: ['چون مغز نرم و آسیب‌پذیر است و جمجمهٔ سخت مثل کلاه ایمنی از آن محافظت می‌کند', 'چون جمجمه نرم است', 'تا مغز بتواند غذا بخورد'], why: 'مغز بسیار نرم و حسّاس است؛ جمجمه استخوانی سخت و گرد است که مثل کلاه ایمنی دور آن را گرفته است.' },
              { id: 'neuron', q: 'در مغز و نخاع چند سلّول عصبی وجود دارد؟', opts: ['میلیون‌ها میلیون', 'فقط ده تا', 'هیچ'], why: 'تعداد سلّول‌های عصبی آن‌قدر زیاد است که نمی‌شود شمرد؛ میلیون‌ها میلیون سلّول با هم پیام می‌فرستند.' }
            ], function (m3) { M += m3; G.done(G.starsFor(M), 15, 15); again(w2, G, start); });
          }
        });
      }
    }
    start();
  }

  /* ═════════ پویانمایی‌های فیلم درس (vis.anim) — هر کدام تابعی خالص از زمانِ u (ثانیه) است تا جلو و عقب بردن فیلم درست کار کند ═════════ */
  var F = OLOOM.kit.fx, seg = F.seg, back = F.back;
  var COL = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a'];
  function skyRect(sv, top, bot) { return S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); }
  function ground(sv, y, c1, c2) { return S(sv, 'rect', { y: y, width: 760, height: 528 - y, fill: F.grad(sv, [[c1, 0], [c2, 1]]) }); }
  function sparkles(sv, n, box, col) { var a = []; for (var i = 0; i < n; i++) a.push({ el: F.star(sv, 0, 0, 9 + (i % 3) * 4, col || '#fff59d'), x: box[0] + ((i * 137) % 997) / 997 * box[2], y: box[1] + ((i * 71) % 991) / 991 * box[3], ph: i / n }); return a; }
  function twinkleAll(a, t, k) { a.forEach(function (s) { F.twinkle(s.el, s.x, s.y, t, s.ph, k == null ? 1 : k); if (k === 0) s.el.setAttribute('opacity', 0); }); }
  function tag(sv, x, y, s, o) { o = o || {}; var p = F.pill(sv, 0, 0, s, { size: o.size || 20, fill: o.fill || '#1f2a44', stroke: o.stroke || '#fff', bg: o.bg || '#fff' }); return { g: p.g, setText: p.setText, show: function (a, yy) { F.pop(p.g, x, yy == null ? y : yy, cl(a)); } }; }
  function arrow(sv, col, w) { return S(sv, 'path', { stroke: col || '#e65100', 'stroke-width': w || 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
  function setArrow(a, x1, y1, x2, y2) { var ang = Math.atan2(y2 - y1, x2 - x1), h = 14; a.setAttribute('d', 'M' + P(x1, y1) + ' L' + P(x2, y2) + ' M' + P(x2 - Math.cos(ang - .5) * h, y2 - Math.sin(ang - .5) * h) + ' L' + P(x2, y2) + ' L' + P(x2 - Math.cos(ang + .5) * h, y2 - Math.sin(ang + .5) * h)); }
  function ring(sv, col) { return S(sv, 'circle', { fill: 'none', stroke: col || '#ff7043', 'stroke-width': 4 }); }
  function setRing(r, x, y, u, per, R) { var p = (u % (per || 1)) / (per || 1); r.setAttribute('cx', x); r.setAttribute('cy', y); r.setAttribute('r', ((R || 30) * (.4 + p)).toFixed(1)); op(r, 1 - p); }
  function card(sv, x, y, w, h, col) { var g = S(sv, 'g', {}); S(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: '#fff', stroke: col || '#90caf9', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) }); tr(g, x, y); return g; }
  function check(sv, ok) { var g = S(sv, 'g', {}); S(g, 'circle', { r: 26, fill: ok ? '#43a047' : '#e53935', stroke: '#fff', 'stroke-width': 4 }); S(g, 'path', { d: ok ? 'M-12 0 L-3 10 L13 -10' : 'M-10 -10 L10 10 M10 -10 L-10 10', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); return g; }
  function bubble(sv, w, h, s, o) {
    o = o || {}; var g = S(sv, 'g', {});
    S(g, 'circle', { cx: o.tx || 0, cy: h / 2 + 22, r: 7, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 3 });
    S(g, 'circle', { cx: (o.tx || 0) * .6, cy: h / 2 + 8, r: 10, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 3 });
    S(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2.4, fill: '#fff', stroke: o.stroke || '#7e57c2', 'stroke-width': 4 });
    s.split('\n').forEach(function (l, i, arr) { F.text(g, 0, (i - (arr.length - 1) / 2) * 28 + 8, l, { size: o.size || 22, fill: o.fill || '#4527a0' }); });
    return g;
  }

  /* پس‌زمینهٔ متحرک این درس: استخوان‌ها، قلب‌ها، مهره‌ها و ستاره‌های شناور روی نوارهای رنگی موج‌دار */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#ef9a9a', '#fff59d', '#a5d6a7', '#90caf9', '#ce93d8'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [], kinds = ['bone', 'heart', 'vert', 'bolt', 'bone', 'brain'];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .14 }), k = kinds[i % kinds.length];
      if (k === 'bone') longBone(g, { at: [-34, 0, 34, 0, 18], fill: '#fff', stroke: '#8d6e63' });
      else if (k === 'heart') S(g, 'path', { d: HEART_D, fill: '#e57373', transform: 'scale(.7)' });
      else if (k === 'vert') vertebra(g, 0, 0, .55, { fill: '#fff', stroke: '#8d6e63' });
      else if (k === 'bolt') S(g, 'path', { d: 'M6 -30 L-14 4 H0 L-6 30 L16 -6 H2 Z', fill: '#ffb300' });
      else brain(g, 0, 0, .35, { fill: '#f8bbd0', stroke: '#ad1457' });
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
    /* ۱. نرمش صبحگاهی: سه بچه حرکت می‌کنند؛ برچسب‌های استخوان، ماهیچه، مفصل، مغز و عصب می‌پرند */
    exercise: function (sv) {
      skyRect(sv, '#b3e5fc', '#e1f5fe');
      var sun = F.sun(sv, 712, 50, 28); F.cloud(sv, 150, 70, .5);
      S(sv, 'rect', { x: 40, y: 150, width: 680, height: 160, fill: '#ffccbc', stroke: '#d84315', 'stroke-width': 4 });
      for (var i = 0; i < 6; i++) S(sv, 'rect', { x: 70 + i * 110, y: 180, width: 70, height: 60, rx: 6, fill: '#b3e5fc', stroke: '#d84315', 'stroke-width': 3 });
      ground(sv, 300, '#c5e1a5', '#9ccc65');
      var kids = [F.kid(sv, 190, 300, { s: 1, shirt: '#ef5350' }), F.kid(sv, 380, 300, { s: 1, shirt: '#42a5f5', hair: '#212121', ph: .3 }), F.kid(sv, 570, 300, { s: 1, shirt: '#66bb6a', ph: .6 })];
      var ball = S(sv, 'g', {}); S(ball, 'circle', { r: 18, fill: '#fff', stroke: '#37474f', 'stroke-width': 3 }); S(ball, 'path', { d: 'M-8 -6 L0 -12 L8 -6 L5 4 H-5 Z', fill: '#37474f' });
      var W = [['🦴 استخوان', '#6d4c41'], ['💪 ماهیچه', '#c62828'], ['🔗 مفصل', '#0277bd'], ['🧠 مغز و نخاع', '#ad1457'], ['⚡ عصب', '#ef6c00']];
      var tags = W.map(function (w, k) { return tag(sv, 84 + k * 148, 112, w[0], { size: 18, fill: w[1], stroke: w[1] }); });
      var st = sparkles(sv, 8, [80, 100, 600, 120]);
      var lab = F.pill(sv, 380, 44, 'بدن ما چگونه حرکت می‌کند؟', { size: 26, fill: '#01579b', stroke: '#4fc3f7' });
      return function (u) {
        sun.set(u);
        var jj = Math.sin(u * 5);
        kids[0].set(u, { arm: 90 + jj * 80, arm2: -90 - jj * 80, jump: .6, talk: false });
        kids[1].set(u, { arm: 170 + Math.sin(u * 3) * 10, arm2: -170 - Math.sin(u * 3) * 10, look: Math.sin(u * 3) * 12 });
        kids[2].set(u, { arm: 40 + Math.sin(u * 4) * 50, arm2: -30, jump: .3, talk: u > 2 && u < 4 });
        var bp = (u * .5) % 1; tr(ball, lerp(600, 180, bp), 260 - Math.sin(bp * Math.PI) * 170, 1, u * 300);
        tags.forEach(function (tg, k) { tg.show(seg(u, 2 + k * .9, .5), 112 + Math.sin(u * 3 + k) * 4); });
        twinkleAll(st, u, u > 6 ? 1 : 0);
        F.pop(lab.g, 380, 44, cl(u / .6));
      };
    },
    /* ۲. لمس بازو هنگام خم کردن ساعد؛ بعد پوست شفاف می‌شود: نرم = ماهیچه، سفت = استخوان */
    armTouch: function (sv) {
      skyRect(sv, '#fff3e0', '#ffe0b2');
      var lm = limb(sv, { x: 420, y: 80, s: 1.35, fw: -1, skin: 1 }), hd = S(sv, 'g', {});
      S(hd, 'rect', { x: -40, y: -24, width: 80, height: 48, rx: 24, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); for (var i = 0; i < 4; i++) S(hd, 'rect', { x: -44 + i * 22, y: -40, width: 18, height: 34, rx: 9, fill: SKIN, stroke: SKIND, 'stroke-width': 2.5 });
      var rg = [ring(sv, '#ff7043'), ring(sv, '#ff7043')];
      var tA = tag(sv, 170, 150, 'نرم: ماهیچه 💪', { fill: '#c62828', stroke: '#ef9a9a' }), tB = tag(sv, 170, 230, 'سفت: استخوان 🦴', { fill: '#5d4037', stroke: '#bcaaa4' }), tC = tag(sv, 600, 40, '', { fill: '#e65100', stroke: '#ffb74d' });
      return function (u) {
        var b = .5 - .5 * Math.cos(Math.max(0, u - .6) * 1.9), xr = seg(u, 4.2, 1.2);
        var p = lm.set(b); lm.skin(1 - xr * .65); lm.show(.25 + xr * .75);
        var s = 1.35; tr(hd, 420 + (p.bicMid[0] - 6) * s, 80 + p.bicMid[1] * s, 1, -90);
        rg.forEach(function (r, i) { setRing(r, 420 + p.bicMid[0] * s, 80 + p.bicMid[1] * s, u + i * .5, 1, 40 + b * 20); op(r, b > .55 ? 1 - ((u + i * .5) % 1) : 0); });
        tC.setText(b > .55 ? 'روی بازو سفت و برجسته شد!' : 'ساعد را خم کن…'); tC.show(1);
        tA.show(seg(u, 4.8, .5)); tB.show(seg(u, 5.4, .5));
      };
    },
    /* ۳. بریدن مقوّاها با قیچی، خط‌کش ۱۲ سانتی و سوراخ کردن با میخ */
    modelCut: function (sv) {
      skyRect(sv, '#e8f5e9', '#c8e6c9');
      S(sv, 'rect', { x: 40, y: 120, width: 680, height: 360, rx: 20, fill: '#d7b48a', stroke: '#a1775a', 'stroke-width': 5 });
      var big = S(sv, 'g', {}); S(big, 'rect', { x: 120, y: 160, width: 520, height: 280, fill: '#fff', stroke: '#bdbdbd', 'stroke-width': 3 });
      var cuts = [S(sv, 'path', { d: 'M150 230 H630', stroke: '#9e9e9e', 'stroke-width': 3, 'stroke-dasharray': '10 8' }), S(sv, 'path', { d: 'M150 360 H630', stroke: '#9e9e9e', 'stroke-width': 3, 'stroke-dasharray': '10 8' })];
      var Y = S(sv, 'g', {}); S(Y, 'rect', { x: -170, y: -32, width: 340, height: 64, rx: 6, fill: CARD_Y, stroke: '#f9a825', 'stroke-width': 3 });
      var Wt = S(sv, 'g', {}); S(Wt, 'rect', { x: -170, y: -32, width: 340, height: 64, rx: 6, fill: CARD_W, stroke: '#9e9e9e', 'stroke-width': 3 });
      var holesY = [[-120, 1], [-60, 2], [120, 3]].map(function (h) { var g = S(Y, 'g', {}); S(g, 'circle', { r: 8, fill: '#5d4037' }); F.text(g, 0, -16, FA(h[1]), { size: 20, fill: '#6d4c41' }); tr(g, h[0], 6); return g; });
      var holesW = [[-120, 4], [-60, 5], [120, 6]].map(function (h) { var g = S(Wt, 'g', {}); S(g, 'circle', { r: 8, fill: '#5d4037' }); F.text(g, 0, -16, FA(h[1]), { size: 20, fill: '#616161' }); tr(g, h[0], 6); return g; });
      var ruler = S(sv, 'g', {}); S(ruler, 'rect', { x: -170, y: -16, width: 340, height: 32, rx: 4, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 2 });
      for (var c = 0; c <= 12; c++) { S(ruler, 'line', { x1: -170 + c * 28.3, y1: -16, x2: -170 + c * 28.3, y2: c % 2 ? -6 : 0, stroke: '#5d4037', 'stroke-width': 2 }); F.text(ruler, -170 + c * 28.3, 12, FA(c), { size: 11, fill: '#5d4037' }); }
      var sc = S(sv, 'g', {}); [-1, 1].forEach(function (k) { var b = S(sc, 'g', {}); S(b, 'path', { d: 'M0 0 L70 ' + (k * 6) + ' L70 ' + (k * -2) + ' Z', fill: '#b0bec5', stroke: '#546e7a', 'stroke-width': 2 }); S(b, 'circle', { cx: -22, cy: k * 14, r: 14, fill: 'none', stroke: '#e53935', 'stroke-width': 7 }); b.setAttribute('data-k', k); });
      var nail = S(sv, 'g', {}); S(nail, 'rect', { x: -3, y: -70, width: 6, height: 66, fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 1.5 }); S(nail, 'rect', { x: -12, y: -76, width: 24, height: 8, rx: 3, fill: '#78909c' }); S(nail, 'path', { d: 'M-3 -4 L0 6 L3 -4 Z', fill: '#546e7a' });
      var lab = F.pill(sv, 380, 60, '', { size: 24, fill: '#1b5e20', stroke: '#81c784' });
      return function (u) {
        var c1 = seg(u, .3, 1.6), c2 = seg(u, 2, 1.6), sep = seg(u, 3.7, .8), rl = seg(u, 4.6, .6), pn = cl((u - 5.6) / 3);
        var sx = c2 > 0 ? lerp(150, 630, c2) : lerp(150, 630, c1), sy = c2 > 0 ? 360 : 230;
        tr(sc, 630 - (sx - 150), sy, 1.7, 180); op(sc, (c1 > 0 && c1 < 1) || (c2 > 0 && c2 < 1) ? 1 : 0);
        Array.prototype.forEach.call(sc.children, function (b) { var k = +b.getAttribute('data-k'); b.setAttribute('transform', 'rotate(' + (k * (8 + Math.sin(u * 14) * 8)).toFixed(1) + ')'); });
        op(big, 1 - sep); cuts.forEach(function (c) { op(c, 1 - sep); });
        tr(Y, 380, lerp(230, 210, sep), 1); tr(Wt, 380, lerp(360, 340, sep), 1); op(Y, sep); op(Wt, sep);
        tr(ruler, 380, 275, 1); op(ruler, rl * (1 - seg(u, 5.4, .3)));
        var hs = holesY.concat(holesW), idx = Math.min(5, Math.floor(pn * 6)), lp = (pn * 6) % 1;
        hs.forEach(function (h, i) { op(h, pn * 6 > i + .5 ? 1 : 0); });
        var tgt = [[260, 216], [320, 216], [500, 216], [260, 346], [320, 346], [500, 346]][idx];
        tr(nail, tgt[0], tgt[1] - 6 - Math.abs(Math.cos(lp * Math.PI)) * 30, 1); op(nail, pn > 0 && pn < 1 ? 1 : 0);
        lab.setText(u < 3.7 ? '✂️ مقوّاها را ببُر' : u < 5.6 ? '📏 طول ۱۲ و عرض ۴ سانتی‌متر' : '📍 با میخ، جای عددها را سوراخ کن');
      };
    },
    /* ۴. گره زدن نخ قرمز (۱ ← ۴) و نخ آبی (۳ ← ۵) و وصل کردن با دکمهٔ فشاری (۲ و ۶) */
    modelTie: function (sv) {
      skyRect(sv, '#ede7f6', '#d1c4e9');
      S(sv, 'rect', { x: 60, y: 380, width: 640, height: 120, rx: 20, fill: '#d7b48a' });
      var md = model(sv, { x: 380, y: 280, s: 1.15, fw: -1 });
      var lenR = md.strR.getTotalLength ? 0 : 0; void lenR;
      var snapPop = S(sv, 'g', {}); S(snapPop, 'circle', { r: 20, fill: '#b0bec5', stroke: '#546e7a', 'stroke-width': 4 }); S(snapPop, 'circle', { r: 8, fill: '#eceff1' });
      var tR = tag(sv, 170, 150, 'نخ قرمز: گره در ۱، عبور از ۴', { fill: '#c62828', stroke: '#ef9a9a', size: 19 }), tB = tag(sv, 590, 150, 'نخ آبی: گره در ۳، عبور از ۵', { fill: '#1565c0', stroke: '#90caf9', size: 19 }), tS = tag(sv, 600, 330, 'دکمهٔ فشاری: ۲ روی ۶', { fill: '#455a64', stroke: '#b0bec5', size: 19 });
      var st = sparkles(sv, 6, [300, 200, 160, 120]);
      return function (u) {
        md.set(.0, 0, 0);
        var r = seg(u, .4, 2), b = seg(u, 3, 2), sn = seg(u, 5.4, .6);
        md.strR.setAttribute('stroke-dasharray', '400'); md.strR.setAttribute('stroke-dashoffset', (400 * (1 - r)).toFixed(0));
        md.strB.setAttribute('stroke-dasharray', '400'); md.strB.setAttribute('stroke-dashoffset', (400 * (1 - b)).toFixed(0));
        op(md.strR, r > 0 ? 1 : 0); op(md.strB, b > 0 ? 1 : 0);
        F.pop(snapPop, 380, 280, sn > 0 ? 1 - sn * .5 : 0, 1.6 - sn * .6); op(md.snap, sn);
        tR.show(seg(u, .6, .5)); tB.show(seg(u, 3.2, .5)); tS.show(seg(u, 5.6, .5));
        twinkleAll(st, u, sn >= 1 ? 1 : 0);
      };
    },
    /* ۵. کشیدن نخ قرمز: مقوّای زرد بالا می‌آید؛ کشیدن نخ آبی: پایین می‌رود */
    modelPull: function (sv) {
      skyRect(sv, '#fffde7', '#fff9c4');
      var md = model(sv, { x: 420, y: 270, s: 1.05, fw: -1 });
      var hand = S(sv, 'g', {}); S(hand, 'circle', { r: 20, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(hand, 'path', { d: 'M-8 -16 Q0 -26 8 -16', stroke: SKIND, 'stroke-width': 3, fill: 'none' });
      var ar = arrow(sv, '#e65100', 6), tag1 = tag(sv, 222, 44, '', { size: 14, fill: '#b71c1c', stroke: '#ef9a9a' });
      var st = sparkles(sv, 5, [160, 300, 160, 100]);
      return function (u) {
        var pr = seg(u, .6, 1.4) * (1 - seg(u, 3.4, .3)), pb = seg(u, 4.6, 1.4) * (1 - seg(u, 7.4, .3));
        var bend = seg(u, .6, 1.4) - seg(u, 4.6, 1.4);
        var p = md.set(bend, pr, pb), red = u < 4.2;
        var hp = red ? p.R : p.B; tr(hand, 420 + hp[0] * 1.05, 270 + hp[1] * 1.05 - 14, 1); op(hand, (red ? seg(u, .2, .4) : seg(u, 4.2, .4)));
        var e = [420 + p.end[0] * 1.05, 270 + p.end[1] * 1.05];
        if (red) setArrow(ar, e[0] + 40, e[1] + 60, e[0] + 20, e[1] - 20); else setArrow(ar, e[0] - 50, e[1] - 40, e[0] - 30, e[1] + 30);
        op(ar, (red ? pr : pb) > .2 ? 1 : 0); ar.setAttribute('stroke', red ? RED : BLUE);
        tag1.setText(red ? 'نخ قرمز ← مقوّای زرد بالا می‌آید و خم می‌شود' : 'نخ آبی ← مقوّای زرد پایین می‌رود و راست می‌شود'); tag1.g.querySelector('text').setAttribute('fill', red ? '#b71c1c' : '#0d47a1');
        tag1.show(red ? seg(u, 1.2, .5) : seg(u, 5.2, .5), 44);
        twinkleAll(st, u, bend > .95 ? 1 : 0);
      };
    },
    /* ۶. بازو در دو حالت (الف و ب): ماهیچهٔ روی بازو کوتاه و کلفت، پشت بازو دراز */
    armBend: function (sv) {
      skyRect(sv, '#e3f2fd', '#bbdefb');
      var lm = limb(sv, { x: 400, y: 70, s: 1.35, fw: -1, skin: .28 });
      var tF = tag(sv, 150, 130, '', { fill: '#b71c1c', stroke: '#ef9a9a', size: 21 }), tBk = tag(sv, 620, 300, '', { fill: '#1a237e', stroke: '#9fa8da', size: 21 }), tS = tag(sv, 110, 50, '', { fill: '#37474f', stroke: '#b0bec5', size: 24 });
      var aF = arrow(sv, '#b71c1c', 4), aB = arrow(sv, '#1a237e', 4);
      return function (u) {
        var b = .5 - .5 * Math.cos(u * 1.1), p = lm.set(b), s = 1.35, on = b > .5;
        tF.setText(on ? 'روی بازو: کوتاه و کلفت' : 'روی بازو: دراز'); tBk.setText(on ? 'پشت بازو: دراز و کشیده' : 'پشت بازو: کوتاه و کلفت');
        tF.show(1); tBk.show(1); tS.setText(on ? 'شکل ب: خم' : 'شکل الف: راست'); tS.show(1);
        setArrow(aF, 230, 150, 400 + p.bicMid[0] * s + 20, 70 + p.bicMid[1] * s); setArrow(aB, 560, 300, 400 + p.triMid[0] * s - 14, 70 + p.triMid[1] * s);
      };
    },
    /* ۷. مدل و دست کنار هم، هم‌زمان خم می‌شوند؛ قسمت‌ها یکی‌یکی جفت می‌شوند */
    armModel: function (sv) {
      skyRect(sv, '#f3e5f5', '#e1bee7');
      var md = model(sv, { x: 640, y: 290, s: .95, fw: -1, nums: false }), lm = limb(sv, { x: 150, y: 70, s: 1.0, fw: -1, skin: .3 });
      var pairs = [['مقوّای سفید = استخوان بازو', '#616161'], ['مقوّای زرد = استخوان‌های ساعد', '#f57f17'], ['نخ قرمز = ماهیچهٔ روی بازو', '#c62828'], ['نخ آبی = ماهیچهٔ پشت بازو', '#1565c0'], ['دکمهٔ فشاری = آرنج (مفصل)', '#00838f']];
      var tags = pairs.map(function (p, i) { return tag(sv, 390, 0, p[0], { fill: p[1], stroke: p[1], size: 17 }); });
      var ln = [0, 1, 2, 3, 4].map(function (i) { return S(sv, 'path', { stroke: pairs[i][1], 'stroke-width': 3, 'stroke-dasharray': '7 6', fill: 'none' }); });
      return function (u) {
        var b = .5 - .5 * Math.cos(u * .9);
        var pm = md.set(b, 0, 0), pl = lm.set(b), sL = 1.0, sM = .95, LX = 150, LY = 70, MX = 640, MY = 290;
        var hiL = [[LX, LY + 70 * sL], [LX + (pl.E[0] + pl.d[0] * 70) * sL, LY + (pl.E[1] + pl.d[1] * 70) * sL], [LX + pl.bicMid[0] * sL, LY + pl.bicMid[1] * sL], [LX + pl.triMid[0] * sL, LY + pl.triMid[1] * sL], [LX, LY + pl.E[1] * sL]];
        var hiM = [[MX, MY - 90 * sM], [MX + pm.end[0] * .6 * sM, MY + pm.end[1] * .6 * sM], [MX + (pm.H1[0] + pm.H4[0]) / 2 * sM, MY + (pm.H1[1] + pm.H4[1]) / 2 * sM], [MX + (pm.H3[0] + pm.H5[0]) / 2 * sM, MY + (pm.H3[1] + pm.H5[1]) / 2 * sM], [MX, MY]];
        tags.forEach(function (t, i) { var a = seg(u, 1 + i * 2.2, .5), yy = 250 + i * 44; t.show(a, yy); ln[i].setAttribute('d', 'M' + P(hiL[i][0], hiL[i][1]) + ' Q' + P(390, yy - 120) + ' ' + P(hiM[i][0], hiM[i][1])); op(ln[i], a * (u < 1 + i * 2.2 + 3.5 || u > 12 ? 1 : .25)); });
      };
    },
    /* ۸. ساق پا: ماهیچهٔ پشت ران کوتاه ← ساق خم؛ جلوی ران کوتاه ← ساق راست؛ و ضربه به توپ */
    legBend: function (sv) {
      skyRect(sv, '#e0f7fa', '#b2ebf2');
      ground(sv, 470, '#a5d6a7', '#81c784');
      var lg = limb(sv, { x: 380, y: 80, s: 1.1, fw: 1, leg: true, skin: .3, max: 120, L1: 160, L2: 160, frontCol: '#ef5350', frontColD: '#b71c1c', backCol: '#7e57c2', backColD: '#4527a0' });
      var ball = S(sv, 'g', {}); S(ball, 'circle', { r: 26, fill: '#fff', stroke: '#37474f', 'stroke-width': 3 }); S(ball, 'path', { d: 'M-10 -8 L0 -16 L10 -8 L6 6 H-6 Z', fill: '#37474f' });
      var tA = tag(sv, 380, 34, '', { size: 20, fill: '#1f2a44', stroke: '#80deea' }), tK = tag(sv, 620, 400, 'دکمهٔ فشاری = زانو', { size: 19, fill: '#00838f', stroke: '#80deea' });
      var tF = tag(sv, 230, 180, 'جلوی ران', { fill: '#4527a0', stroke: '#b39ddb', size: 19 }), tB = tag(sv, 540, 180, 'پشت ران', { fill: '#b71c1c', stroke: '#ef9a9a', size: 19 });
      return function (u) {
        var cyc = u < 10 ? .5 - .5 * Math.cos(u * 1.1) : 1 - seg(u, 10, .5);
        var b = u < 10 ? cyc : (u < 13 ? cyc : 0), p = lg.set(b), s = 1.15;
        lg.g.setAttribute('transform', 'translate(380 80) scale(1.1) rotate(' + (u > 13 ? 18 * seg(u, 13, .4) * (1 - seg(u, 14, .6)) : 0).toFixed(1) + ' 0 0)');
        var kick = seg(u, 13.2, 1.5); tr(ball, 330 - kick * 300, 445 - Math.sin(kick * Math.PI) * 180, 1, -kick * 600);
        tA.setText(u > 12.4 ? '⚽ جلوی ران کوتاه ← ساق راست ← ضربه!' : b > .5 ? 'پشت ران کوتاه ← ساق خم شد' : 'جلوی ران کوتاه ← ساق راست شد'); tA.show(1);
        tK.show(seg(u, 1, .5)); tF.show(seg(u, 2, .5)); tB.show(seg(u, 2.5, .5));
        void p;
      };
    },
    /* ۹. کارهای ماهیچه‌ها: شش کارت پلک زدن، حرکت چشم، تنفّس، خندیدن، صحبت و راه رفتن */
    muscleJobs: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      var C = [[130, 150], [380, 150], [630, 150], [130, 370], [380, 370], [630, 370]], T = ['پلک زدن', 'حرکت چشم‌ها', 'تنفّس', 'خندیدن', 'صحبت کردن', 'راه رفتن و دویدن'], cards = [], parts = [];
      C.forEach(function (c, i) { var g = card(sv, c[0], c[1], 220, 190, COL[i]); cards.push(g); F.text(g, 0, 80, T[i], { size: 21, fill: '#3e2723' }); });
      function face(g) { S(g, 'circle', { cx: 0, cy: -10, r: 58, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); }
      face(cards[0]); var lids = [-20, 20].map(function (x) { S(cards[0], 'ellipse', { cx: x, cy: -18, rx: 13, ry: 11, fill: '#fff', stroke: '#5d4037', 'stroke-width': 2 }); S(cards[0], 'circle', { cx: x, cy: -18, r: 6, fill: '#3e2723' }); return S(cards[0], 'rect', { x: x - 14, y: -30, width: 28, height: 0, fill: SKIN, stroke: SKIND, 'stroke-width': 2 }); });
      S(cards[0], 'path', { d: 'M-14 14 Q0 22 14 14', stroke: '#8d2a1f', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
      face(cards[1]); var pup = [-20, 20].map(function (x) { S(cards[1], 'ellipse', { cx: x, cy: -18, rx: 14, ry: 12, fill: '#fff', stroke: '#5d4037', 'stroke-width': 2 }); return S(cards[1], 'circle', { cx: x, cy: -18, r: 6.5, fill: '#1565c0' }); });
      S(cards[1], 'path', { d: 'M-12 16 Q0 22 12 16', stroke: '#8d2a1f', 'stroke-width': 3, fill: 'none' });
      var lu = lungs(cards[2], 0, -6, .95), air = S(cards[2], 'path', { d: 'M-8 -70 Q0 -80 8 -70', stroke: '#4fc3f7', 'stroke-width': 4, fill: 'none' });
      face(cards[3]); [-20, 20].forEach(function (x) { S(cards[3], 'path', { d: 'M' + (x - 10) + ' -18 Q' + x + ' -28 ' + (x + 10) + ' -18', stroke: '#3e2723', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }); });
      var laugh = S(cards[3], 'path', { fill: '#b23b2e', stroke: '#8d2a1f', 'stroke-width': 2 });
      face(cards[4]); [-20, 20].forEach(function (x) { S(cards[4], 'circle', { cx: x, cy: -18, r: 6, fill: '#3e2723' }); }); var talk = S(cards[4], 'ellipse', { cx: 0, cy: 18, rx: 14, fill: '#b23b2e', stroke: '#8d2a1f', 'stroke-width': 2 });
      var tb = S(cards[4], 'g', {}); S(tb, 'rect', { x: 34, y: -70, width: 70, height: 34, rx: 14, fill: '#e1f5fe', stroke: '#0288d1', 'stroke-width': 2 }); F.text(tb, 69, -46, 'سلام!', { size: 16, fill: '#01579b' });
      var wk = F.kid(cards[5], 0, -40, { s: .55, shirt: '#7e57c2' }); parts.push(wk);
      var legs5 = S(cards[5], 'g', {}); void legs5;
      return function (u) {
        cards.forEach(function (g, i) { var a = seg(u, .3 + i * 1.2, .5); g.setAttribute('transform', 'translate(' + C[i][0] + ' ' + C[i][1] + ') scale(' + Math.max(.001, back(a)).toFixed(3) + ')'); op(g, a * 3); });
        var bl = ((u * .7) % 1) < .12 ? 1 : 0; lids.forEach(function (l) { l.setAttribute('height', (bl * 24).toFixed(0)); });
        pup.forEach(function (p, i) { p.setAttribute('cx', ((i ? 20 : -20) + Math.sin(u * 2) * 6).toFixed(1)); p.setAttribute('cy', (-18 + Math.cos(u * 1.3) * 3).toFixed(1)); });
        lu.set(u, 1); op(air, .5 + .5 * Math.sin(u * 1.4 * Math.PI));
        var lo = 6 + Math.abs(Math.sin(u * 8)) * 8; laugh.setAttribute('d', 'M-20 8 Q0 ' + (8 + lo * 2) + ' 20 8 Z');
        talk.setAttribute('ry', (3 + Math.abs(Math.sin(u * 10)) * 9).toFixed(1)); op(tb, Math.sin(u * 2) > 0 ? 1 : .3);
        wk.set(u, { arm: Math.sin(u * 8) * 40, arm2: -Math.sin(u * 8) * 40, jump: .8, talk: false }); wk.g.setAttribute('transform', 'translate(' + (Math.sin(u * 1.5) * 40).toFixed(1) + ' ' + (-30 - Math.abs(Math.sin(u * 8)) * 6).toFixed(1) + ') scale(' + (Math.cos(u * 1.5) > 0 ? -.55 : .55) + ' .55)');
      };
    },
    /* ۱۰. قلب می‌تپد و خون در رگ‌ها می‌چرخد؛ معده غذا را هم می‌زند */
    organs: function (sv) {
      skyRect(sv, '#fce4ec', '#f8bbd0');
      var g1 = card(sv, 200, 250, 300, 310, '#e53935'), g2 = card(sv, 560, 250, 300, 310, '#ec407a');
      var loop = S(sv, 'path', { d: 'M200 180 C60 130 60 370 200 350 C340 370 340 130 200 180', stroke: '#ef9a9a', 'stroke-width': 14, fill: 'none', opacity: .7 });
      var hr = heart(sv, 200, 262, 1.4, { face: true }), drops = []; for (var i = 0; i < 10; i++) drops.push(S(sv, 'circle', { r: 7, fill: '#c62828' }));
      var stm = stomach(sv, 560, 262, 1.7);
      var t1 = tag(sv, 200, 440, 'قلب: خون را به جریان درمی‌آورد', { size: 18, fill: '#b71c1c', stroke: '#ef9a9a' }), t2 = tag(sv, 560, 440, 'معده: به گوارش غذا کمک می‌کند', { size: 18, fill: '#880e4f', stroke: '#f48fb1' });
      var L = loop.getTotalLength ? null : null; void L; void g1; void g2;
      return function (u) {
        hr.set(u, 1.3); stm.set(u);
        drops.forEach(function (d, i) { var p = (u * .25 + i / 10) % 1, a = p * Math.PI * 2, x = 200 + Math.sin(a) * 110 * (Math.cos(a) > 0 ? 1 : 1), y = 295 - Math.cos(a * 2) * 0 + Math.sin(a * 2) * 70; d.setAttribute('cx', (200 + Math.sin(a) * 120).toFixed(1)); d.setAttribute('cy', (265 + Math.sin(a * 2) * 80).toFixed(1)); void x; void y; });
        t1.show(seg(u, .6, .5)); t2.show(seg(u, 2.4, .5));
      };
    },
    /* ۱۱. با اراده: «دستت را تکان بده!» ← تکان می‌دهد. بی‌اراده: در خواب هم قلب و معده کار می‌کنند */
    will: function (sv) {
      skyRect(sv, '#e8eaf6', '#c5cae9');
      S(sv, 'rect', { x: 380, y: 0, width: 380, height: 528, fill: '#283593' });
      for (var i = 0; i < 14; i++) S(sv, 'circle', { cx: 400 + (i * 97) % 340, cy: 30 + (i * 53) % 200, r: 2 + i % 3, fill: '#fff59d', opacity: .8 });
      S(sv, 'path', { d: 'M680 60 A34 34 0 1 0 700 120 A28 28 0 1 1 680 60 Z', fill: '#fff59d' });
      var kd = F.kid(sv, 190, 226, { s: 1.15, shirt: '#ff7043' });
      var bed = S(sv, 'g', {}); S(bed, 'rect', { x: 420, y: 360, width: 300, height: 50, rx: 12, fill: '#8d6e63' }); S(bed, 'rect', { x: 420, y: 330, width: 300, height: 36, rx: 14, fill: '#e3f2fd' });
      S(bed, 'circle', { cx: 470, cy: 318, r: 30, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(bed, 'path', { d: 'M454 316 q8 6 14 0 M476 316 q8 6 14 0', stroke: '#3e2723', 'stroke-width': 3, fill: 'none' });
      S(bed, 'path', { d: 'M440 300 Q470 270 500 300', fill: '#4e342e' });
      S(bed, 'rect', { x: 500, y: 316, width: 210, height: 40, rx: 16, fill: '#90caf9' });
      var hr = heart(sv, 590, 230, .65, { face: false }), stm = stomach(sv, 660, 240, .55);
      var zz = [0, 1, 2].map(function (k) { return F.text(sv, 0, 0, 'z', { size: 22 + k * 8, fill: '#fff' }); });
      var bub = bubble(sv, 210, 64, 'دستت را تکان بده!', { size: 21, stroke: '#ff7043', fill: '#bf360c' });
      var tY = tag(sv, 190, 448, '🙋 با ارادهٔ ما: دست، پا، صورت', { size: 19, fill: '#bf360c', stroke: '#ffab91' }), tN = tag(sv, 570, 448, '😴 بی‌اراده: قلب و معده', { size: 19, fill: '#1a237e', stroke: '#9fa8da' });
      return function (u) {
        var cmd = seg(u, .6, .5), act = u > 1.6;
        F.pop(bub, 190, 64, cmd * (1 - seg(u, 7, .4)));
        kd.set(u, { arm: act ? 150 + Math.sin(u * 9) * 25 : 8, arm2: -8, talk: false, jump: act && u > 4 ? .4 : 0 });
        hr.set(u, 1.1); stm.set(u);
        zz.forEach(function (z, k) { var p = (u * .4 + k / 3) % 1; z.setAttribute('x', (500 + p * 40 + k * 6).toFixed(1)); z.setAttribute('y', (290 - p * 90).toFixed(1)); op(z, Math.sin(p * Math.PI)); });
        tY.show(seg(u, 2, .5)); tN.show(seg(u, 4, .5));
      };
    },
    /* ۱۲. شیر، تخم‌مرغ و مرغ به سمت بچه پرواز می‌کنند؛ با ورزش ماهیچه‌ها نیرومند می‌شوند */
    strong: function (sv) {
      skyRect(sv, '#e8f5e9', '#c8e6c9');
      ground(sv, 440, '#aed581', '#8bc34a');
      var kd = F.kid(sv, 380, 284, { s: 1.05, shirt: '#26a69a' });
      var dbs = [0, 1].map(function () { var db = S(sv, 'g', {}); S(db, 'rect', { x: -22, y: -4, width: 44, height: 8, rx: 3, fill: '#607d8b' }); [-1, 1].forEach(function (k) { S(db, 'rect', { x: k * 22 - 7, y: -14, width: 14, height: 28, rx: 4, fill: '#37474f' }); }); return db; });
      var foods = [milk(sv, 0, 0, .9), egg(sv, 0, 0, 1), drum(sv, 0, 0, 1)], start = [[90, 140], [670, 140], [90, 360]];
      var meter = S(sv, 'g', {}); S(meter, 'rect', { x: 640, y: 220, width: 40, height: 200, rx: 20, fill: '#fff', stroke: '#2e7d32', 'stroke-width': 4 }); var fill = S(meter, 'rect', { x: 646, y: 414, width: 28, height: 0, rx: 14, fill: '#43a047' }); F.text(meter, 660, 450, '💪', { size: 28 });
      var st = sparkles(sv, 8, [280, 120, 200, 200]);
      var tg = tag(sv, 380, 50, '', { size: 23, fill: '#1b5e20', stroke: '#81c784' });
      return function (u) {
        foods.forEach(function (f, i) { var p = seg(u, .5 + i * 1.3, 1.1), s0 = start[i]; f.setAttribute('transform', 'translate(' + P(lerp(s0[0], 380, p), lerp(s0[1], 250, p) - Math.sin(p * Math.PI) * 80) + ') scale(' + (1 - p * .7).toFixed(2) + ')'); op(f, p < 1 ? 1 : 0); });
        var lift = u > 5 ? Math.abs(Math.sin((u - 5) * 2.4)) : 0;
        kd.set(u, { arm: 170 - lift * 30, arm2: -170 + lift * 30, jump: u > 5 ? .15 : 0, talk: false, look: 0 });
        var ang = (170 - lift * 30) * Math.PI / 180; dbs.forEach(function (db, k) { tr(db, 380 + (k ? 1 : -1) * (24 + 52 * Math.sin(ang)) * 1.05, 284 + (30 + 52 * Math.cos(ang)) * 1.05, 1); }); dbs.forEach(function (db) { op(db, seg(u, 4.6, .4)); });
        var lvl = cl(seg(u, .5, 4) * .5 + seg(u, 5, 5) * .5); fill.setAttribute('height', (lvl * 190).toFixed(1)); fill.setAttribute('y', (414 - lvl * 190).toFixed(1));
        twinkleAll(st, u, lvl > .9 ? 1 : 0);
        tg.setText(u < 4.6 ? '🥛 شیر، 🍗 گوشت و 🥚 تخم‌مرغ: برای رشد ماهیچه‌ها' : '🏋️ ورزش: ماهیچه‌های نیرومند'); tg.show(1);
      };
    },
    /* ۱۳. لمس سر، انگشت و زانو (سفت: استخوان زیر پوست) و شکم (نرم) */
    pressTouch: function (sv) {
      skyRect(sv, '#fff3e0', '#ffe0b2');
      var kd = F.kid(sv, 260, 210, { s: 1.6, shirt: '#5c6bc0' });
      var lens = S(sv, 'g', {}); S(lens, 'circle', { r: 62, fill: 'rgba(255,255,255,.85)', stroke: '#455a64', 'stroke-width': 6 });
      var lb = longBone(lens, { at: [-40, 0, 40, 0, 22] }), soft = S(lens, 'g', {}); [-20, 0, 20].forEach(function (x) { S(soft, 'ellipse', { cx: x, cy: 0, rx: 18, ry: 26, fill: '#ef9a9a', stroke: '#c62828', 'stroke-width': 2 }); });
      var fngr = S(sv, 'g', {}); S(fngr, 'rect', { x: -12, y: -60, width: 24, height: 64, rx: 12, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(fngr, 'rect', { x: -8, y: -6, width: 16, height: 12, rx: 5, fill: '#ffe4d2' });
      var Pn = [[262, 142, 'سر: سفت 🦴', 1], [194, 342, 'انگشتان: سفت 🦴', 1], [244, 404, 'زانو: سفت 🦴', 1], [262, 300, 'شکم: نرم 🫃', 0]];
      var tags = Pn.map(function (p, i) { return tag(sv, 590, 120 + i * 80, p[2], { size: 22, fill: p[3] ? '#4e342e' : '#c62828', stroke: p[3] ? '#bcaaa4' : '#ef9a9a' }); });
      return function (u) {
        kd.set(u, { arm: 20, arm2: -20, talk: false });
        var i = Math.min(3, Math.floor(Math.max(0, u - .5) / 2.6)), lp = (Math.max(0, u - .5) % 2.6) / 2.6, pt = Pn[i];
        var press = Math.sin(cl((lp - .15) / .5) * Math.PI);
        tr(fngr, pt[0] + 30, pt[1] - 4 + press * 6, 1, -30);
        tr(lens, 470, 400, 1); op(lens, press > .2 ? 1 : 0); op(lb.g, pt[3]); op(soft, 1 - pt[3]);
        soft.setAttribute('transform', 'scale(' + (1 + press * .15 * (1 - pt[3])).toFixed(2) + ' ' + (1 - press * .25 * (1 - pt[3])).toFixed(2) + ')');
        tags.forEach(function (t, k) { t.show(k < i || (k === i && lp > .45) ? 1 : 0); });
      };
    },
    /* ۱۴. اسکلت: جمجمهٔ گرد، دنده‌های خمیده، استخوان‌های دراز و کوچک یکی‌یکی می‌درخشند */
    skeleton: function (sv) {
      skyRect(sv, '#263238', '#37474f');
      var sk = skeleton(sv, { x: 300, y: 270, s: .86 }), glow = F.filt(sv, 'glow', 6);
      var L = [['skull', 'جمجمه: گرد', 260, -190], ['ribs', 'دنده‌ها: خمیده؛ قفسهٔ سینه', 330, -90], ['arms', 'دست: استخوان‌های دراز', 140, -40], ['legs', 'پا: استخوان‌های دراز', 160, 150], ['hands', 'مچ و انگشت: استخوان‌های کوچک', 100, 50]];
      var tags = L.map(function (l, i) { return tag(sv, 600, 90 + i * 76, l[1], { size: 19, fill: '#263238', stroke: '#ffd54f', bg: '#fffde7' }); });
      var lines = L.map(function () { return S(sv, 'path', { stroke: '#ffd54f', 'stroke-width': 3, 'stroke-dasharray': '6 5', fill: 'none' }); });
      var PT = { skull: [300, 105], ribs: [328, 190], arms: [362, 236], legs: [326, 385], hands: [368, 300] };
      return function (u) {
        sk.set(u, { wave: u > 9 });
        L.forEach(function (l, i) {
          var a = seg(u, .5 + i * 1.7, .5), on = u > .5 + i * 1.7 && u < .5 + i * 1.7 + 1.9;
          sk.parts[l[0]].setAttribute('filter', on ? glow : ''); sk.parts[l[0]].style.opacity = on || u > 9 ? 1 : .8;
          tags[i].show(a); var pt = PT[l[0]]; lines[i].setAttribute('d', 'M' + P(pt[0], pt[1]) + ' L' + P(470, 90 + i * 76)); op(lines[i], on ? 1 : a * .3);
        });
      };
    },
    /* ۱۵. دستِ یک‌تکّه سیب را به دهان نمی‌رساند؛ دستِ مفصل‌دار می‌رساند */
    oneBone: function (sv) {
      skyRect(sv, '#f1f8e9', '#dcedc8');
      S(sv, 'line', { x1: 380, y1: 40, x2: 380, y2: 500, stroke: '#9ccc65', 'stroke-width': 4, 'stroke-dasharray': '10 8' });
      function head(x) { var g = S(sv, 'g', {}); S(g, 'circle', { cx: x, cy: 130, r: 52, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(g, 'path', { d: 'M' + (x - 50) + ' 116 Q' + x + ' 50 ' + (x + 50) + ' 116 Q' + x + ' 84 ' + (x - 50) + ' 116 Z', fill: '#4e342e' }); S(g, 'circle', { cx: x - 16, cy: 126, r: 5, fill: '#3e2723' }); S(g, 'circle', { cx: x + 16, cy: 126, r: 5, fill: '#3e2723' }); return { g: g, m: S(g, 'ellipse', { cx: x, cy: 154, rx: 12, ry: 4, fill: '#b23b2e' }) }; }
      var h1 = head(190), h2 = head(570);
      var stiff = S(sv, 'g', {}); longBone(stiff, { at: [0, 0, 0, 250, 30] });
      var apple1 = S(sv, 'g', {}), apple2 = S(sv, 'g', {}); [apple1, apple2].forEach(function (a) { S(a, 'circle', { r: 22, fill: '#e53935', stroke: '#b71c1c', 'stroke-width': 3 }); S(a, 'path', { d: 'M0 -20 q4 -12 12 -14', stroke: '#5d4037', 'stroke-width': 3, fill: 'none' }); S(a, 'ellipse', { cx: 10, cy: -24, rx: 8, ry: 4, fill: '#7cb342' }); });
      var lm = limb(sv, { x: 520, y: 200, s: .9, fw: 1, skin: .55, max: 150 });
      var x1 = check(sv, false), x2 = check(sv, true);
      var t1 = tag(sv, 190, 36, 'یک استخوان: خم نمی‌شود', { size: 19, fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 570, 36, 'چند استخوان + مفصل: خم می‌شود', { size: 19, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var tryA = Math.sin(cl(u / 3) * Math.PI) * 18 + (u > 3 ? Math.sin(u * 12) * 3 * cl((u - 3) / .5) * (1 - cl((u - 4.5) / .5)) : 0);
        stiff.setAttribute('transform', 'translate(150 200) rotate(' + (-tryA).toFixed(1) + ')');
        var ea = -tryA * Math.PI / 180; tr(apple1, 150 - Math.sin(ea) * 270, 200 + Math.cos(ea) * 270, 1);
        h1.m.setAttribute('ry', (4 + (u > 3 && u < 6 ? 6 : 0)).toFixed(0));
        var b = Math.sin(cl((u - .5) / 3.5) * Math.PI / 2), p = lm.set(b);
        tr(apple2, 520 + (p.W[0] + p.d[0] * 22) * .9, 200 + (p.W[1] + p.d[1] * 22) * .9 - 10, 1);
        h2.m.setAttribute('ry', (4 + (b > .95 ? Math.abs(Math.sin(u * 8)) * 8 : 0)).toFixed(1));
        F.pop(x1, 300, 260, seg(u, 3.5, .5)); F.pop(x2, 690, 260, seg(u, 4.2, .5));
        t1.show(seg(u, 4, .5)); t2.show(seg(u, 4.8, .5));
      };
    },
    /* ۱۶. انگشت‌ها مداد را می‌گیرند؛ بعد با چوب‌بستنی بسته می‌شوند و دیگر خم نمی‌شوند */
    splint: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      S(sv, 'rect', { x: 40, y: 430, width: 680, height: 90, rx: 10, fill: '#d7b48a' });
      var palm = S(sv, 'g', {}); S(palm, 'rect', { x: 230, y: 330, width: 300, height: 140, rx: 50, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
      var fs = [0, 1, 2, 3].map(function (i) { return finger(sv, { x: 270 + i * 74, y: 342, s: .95, L: [62 - Math.abs(i - 1.5) * 6, 46, 36], w: 40, fw: -1 }); });
      var thumb = finger(sv, { x: 520, y: 390, s: .9, L: [50, 40, 1], w: 42, fw: 1, nail: false }); thumb.g.setAttribute('transform', 'translate(520 400) rotate(50) scale(.9)');
      var sticks = S(sv, 'g', {}); fs.forEach(function (f, i) { var x = 270 + i * 74; [-26, 26].forEach(function (d) { S(sticks, 'rect', { x: x + d - 6, y: 150, width: 12, height: 200, rx: 6, fill: '#ffe0b2', stroke: '#bf8f5a', 'stroke-width': 2 }); }); [200, 260, 320].forEach(function (y) { S(sticks, 'path', { d: 'M' + (x - 32) + ' ' + y + ' Q' + x + ' ' + (y + 8) + ' ' + (x + 32) + ' ' + y, stroke: '#8e24aa', 'stroke-width': 5, fill: 'none' }); }); });
      var pen = S(sv, 'g', {}); S(pen, 'rect', { x: -170, y: -9, width: 300, height: 18, rx: 4, fill: '#fdd835', stroke: '#f9a825', 'stroke-width': 2 }); S(pen, 'path', { d: 'M130 -9 L160 0 L130 9 Z', fill: '#ffccbc' }); S(pen, 'path', { d: 'M150 -3 L160 0 L150 3 Z', fill: '#37474f' });
      var tg = tag(sv, 380, 56, '', { size: 23, fill: '#e65100', stroke: '#ffb74d' }), xx = check(sv, false);
      return function (u) {
        var grab = Math.sin(cl((u - .3) / 2.6) * Math.PI), bind = seg(u, 3.4, .8), trying = u > 4.6 ? Math.abs(Math.sin((u - 4.6) * 4)) * .08 : 0;
        var b = u < 3.2 ? grab * .9 : trying; fs.forEach(function (f) { f.set(b); });
        op(sticks, bind); sticks.setAttribute('transform', 'translate(0 ' + ((1 - bind) * -40).toFixed(1) + ')');
        var fall = seg(u, 5.4, .8); tr(pen, 380, u < 3.2 ? 300 - grab * 40 : 270 + fall * 160, 1, fall * 25); op(pen, u < 3.2 ? cl(grab * 3) : 1);
        tg.setText(u < 3.2 ? '✏️ انگشت‌های آزاد مداد را می‌گیرند' : u < 4.6 ? '🩹 انگشت‌ها را با چوب‌بستنی ببند…' : '😣 خم نمی‌شوند! مداد افتاد'); tg.show(1);
        F.pop(xx, 640, 200, seg(u, 5.6, .5));
      };
    },
    /* ۱۷. دو مدل کنار هم: با دکمهٔ فشاری می‌چرخد؛ با چسب تکان نمی‌خورد */
    snapGlue: function (sv) {
      skyRect(sv, '#e0f2f1', '#b2dfdb');
      var m1 = model(sv, { x: 230, y: 300, s: .95, fw: -1, nums: false }), m2 = model(sv, { x: 560, y: 300, s: .95, fw: -1, nums: false });
      var glue = S(sv, 'g', {}); S(glue, 'ellipse', { cx: 0, cy: 0, rx: 34, ry: 26, fill: 'rgba(255,255,255,.75)', stroke: '#90a4ae', 'stroke-width': 3 }); S(glue, 'path', { d: 'M-20 -6 q10 -12 22 -2 q8 8 18 -2', stroke: '#b0bec5', 'stroke-width': 3, fill: 'none' });
      var tube = S(sv, 'g', {}); S(tube, 'rect', { x: -14, y: -50, width: 28, height: 70, rx: 8, fill: '#ffca28', stroke: '#f57f17', 'stroke-width': 3 }); S(tube, 'path', { d: 'M-6 20 L0 36 L6 20 Z', fill: '#f57f17' }); F.text(tube, 0, -10, 'چسب', { size: 11, fill: '#5d4037' });
      var c1 = check(sv, true), c2 = check(sv, false);
      var t1 = tag(sv, 230, 60, '🔘 دکمهٔ فشاری: مثل مفصل آرنج', { size: 19, fill: '#00695c', stroke: '#80cbc4' }), t2 = tag(sv, 560, 60, '🧴 چسب: خم و راست نمی‌شود', { size: 19, fill: '#c62828', stroke: '#ef9a9a' });
      return function (u) {
        var pull = u > 2 ? .5 - .5 * Math.cos((u - 2) * 1.6) : 0, b = pull;
        m1.set(b, pull, 0);
        var jit = u > 2 && pull > .3 ? Math.sin(u * 40) * .02 : 0; m2.set(Math.abs(jit), pull, 0);
        F.pop(glue, 560, 300, seg(u, .4, .6)); tr(tube, 600, 240 - seg(u, .2, .6) * 20, 1, 30); op(tube, 1 - seg(u, 1.4, .4));
        t1.show(seg(u, 2.4, .5)); t2.show(seg(u, 3, .5));
        F.pop(c1, 230, 470, seg(u, 4, .5)); F.pop(c2, 560, 470, seg(u, 4.4, .5));
      };
    },
    /* ۱۸. ذرّه‌بین روی مفصل انگشت: دو استخوان، غضروف آبی و رشته‌های محکم */
    joint: function (sv) {
      skyRect(sv, '#e1f5fe', '#b3e5fc');
      var big = S(sv, 'g', {}), jc = F.id('jc'); S(S(F.defs(sv), 'clipPath', { id: jc }), 'circle', { cx: 380, cy: 280, r: 204 });
      S(big, 'rect', { x: 560, y: 420, width: 40, height: 120, rx: 16, fill: '#6d4c41', transform: 'rotate(-45 580 440)' });
      S(big, 'circle', { cx: 380, cy: 280, r: 210, fill: '#fff8f0' });
      var inn = S(big, 'g', { 'clip-path': 'url(#' + jc + ')' }), top = S(inn, 'g', {}), bot = S(inn, 'g', {});
      S(bot, 'path', { d: 'M330 520 V330 Q330 290 380 290 Q430 290 430 330 V520 Z', fill: BONE, stroke: BONED, 'stroke-width': 3 });
      S(bot, 'path', { d: 'M332 320 Q336 292 380 292 Q424 292 428 320 Q380 306 332 320 Z', fill: '#4fc3f7', stroke: '#0277bd', 'stroke-width': 2.5 });
      S(top, 'path', { d: 'M330 70 V240 Q330 280 380 280 Q430 280 430 240 V70 Z', fill: BONE, stroke: BONED, 'stroke-width': 3 });
      S(top, 'path', { d: 'M332 250 Q336 278 380 278 Q424 278 428 250 Q380 264 332 250 Z', fill: '#4fc3f7', stroke: '#0277bd', 'stroke-width': 2.5 });
      var lig = [S(inn, 'path', { stroke: '#ef6c00', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), S(inn, 'path', { stroke: '#ef6c00', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' })];
      S(big, 'circle', { cx: 380, cy: 280, r: 210, fill: 'none', stroke: '#455a64', 'stroke-width': 12 });
      var t1 = tag(sv, 620, 120, '🔵 غضروف', { size: 22, fill: '#01579b', stroke: '#4fc3f7' }), t2 = tag(sv, 140, 200, 'رشته‌های محکم', { size: 20, fill: '#e65100', stroke: '#ffb74d' }), t3 = tag(sv, 380, 40, 'مفصل: جای اتّصال دو استخوان', { size: 22, fill: '#263238', stroke: '#90a4ae' });
      return function (u) {
        var a = Math.sin(u * 1.6) * 22;
        top.setAttribute('transform', 'rotate(' + a.toFixed(1) + ' 380 285)');
        var r = a * Math.PI / 180;
        function rp(x, y) { var dx = x - 380, dy = y - 285; return [380 + dx * Math.cos(r) - dy * Math.sin(r), 285 + dx * Math.sin(r) + dy * Math.cos(r)]; }
        var p1 = rp(332, 250), p2 = rp(428, 250); lig[0].setAttribute('d', 'M' + P(p1[0], p1[1]) + ' Q' + P(318, 290) + ' 332 330'); lig[1].setAttribute('d', 'M' + P(p2[0], p2[1]) + ' Q' + P(442, 290) + ' 428 330');
        F.pop(big, 0, 0, seg(u, 0, .6)); t3.show(seg(u, .3, .5)); t1.show(seg(u, 1.2, .5)); t2.show(seg(u, 2.2, .5));
      };
    },
    /* ۱۹. مدل انگشت با سه تکّه نی و نخ: نخ را می‌کشیم و انگشت خم می‌شود */
    fingerModel: function (sv) {
      skyRect(sv, '#f9fbe7', '#f0f4c3');
      var fm = finger(sv, { x: 300, y: 370, s: 1.3, L: [90, 70, 56], w: 30, fw: -1, fill: '#81d4fa', stroke: '#0277bd', nail: false });
      var str = S(sv, 'path', { stroke: RED, 'stroke-width': 4, fill: 'none', 'stroke-dasharray': '1 0' });
      var tab = S(sv, 'g', {}); S(tab, 'circle', { r: 18, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
      var real = finger(sv, { x: 560, y: 370, s: 1.15, L: [80, 60, 46], w: 38, fw: -1, bones: true });
      S(sv, 'rect', { x: 500, y: 370, width: 120, height: 70, rx: 24, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
      var t1 = tag(sv, 300, 50, 'مدل: سه تکّه نی + نخ', { size: 21, fill: '#01579b', stroke: '#81d4fa' }), t2 = tag(sv, 570, 90, 'انگشت نشانه: سه بند', { size: 21, fill: '#bf360c', stroke: '#ffab91' });
      return function (u) {
        var b = .5 - .5 * Math.cos(Math.max(0, u - 1) * 1.3); fm.set(b); real.set(b);
        var a1 = -b * 60 * Math.PI / 180;
        var tip = [300 + Math.sin(-a1) * -90 * 1.3 * .3, 430 - 90 * 1.3];
        void tip;
        var pull = b * 60; str.setAttribute('d', 'M300 370 V420 Q300 ' + (430 + pull) + ' 330 ' + (440 + pull)); tr(tab, 330, 440 + pull, 1);
        t1.show(seg(u, .3, .5)); t2.show(seg(u, 1.4, .5));
      };
    },
    /* ۲۰. لمس پشت گردن: مهره‌ها یکی‌یکی روشن می‌شوند */
    neckTouch: function (sv) {
      skyRect(sv, '#fbe9e7', '#ffccbc');
      var g = S(sv, 'g', { transform: 'translate(380 300)' });
      S(g, 'path', { d: 'M-120 230 Q-110 120 -40 100 L-30 40 H40 L50 100 Q120 120 130 230 Z', fill: '#7e57c2' });
      var hd = S(g, 'g', {}); S(hd, 'rect', { x: -32, y: -40, width: 64, height: 110, rx: 26, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(hd, 'ellipse', { cx: -84, cy: -96, rx: 14, ry: 22, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(hd, 'ellipse', { cx: 84, cy: -96, rx: 14, ry: 22, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(hd, 'circle', { cx: 0, cy: -100, r: 82, fill: '#4e342e', stroke: '#3e2723', 'stroke-width': 3 }); S(hd, 'path', { d: 'M-30 -30 Q0 -14 30 -30', stroke: '#3e2723', 'stroke-width': 3, fill: 'none' }); S(hd, 'path', { d: 'M-40 -150 Q-10 -130 20 -160 M-50 -110 Q-20 -96 10 -120', stroke: '#6d4c41', 'stroke-width': 3, fill: 'none' });
      var vs = []; for (var i = 0; i < 6; i++) vs.push(S(g, 'ellipse', { cx: 0, cy: -10 + i * 22, rx: 16, ry: 9, fill: BONE, stroke: BONED, 'stroke-width': 2 }));
      var hand = S(g, 'g', {}); S(hand, 'rect', { x: -10, y: -30, width: 120, height: 50, rx: 25, fill: '#f4b98b', stroke: SKIND, 'stroke-width': 3 }); for (var k = 0; k < 3; k++) S(hand, 'rect', { x: -26, y: -26 + k * 16, width: 40, height: 14, rx: 7, fill: '#f4b98b', stroke: SKIND, 'stroke-width': 2 });
      var tg = tag(sv, 380, 50, 'برجستگی‌های سفت = مهره‌ها', { size: 23, fill: '#4e342e', stroke: '#bcaaa4' }), glow = F.filt(sv, 'glow', 5);
      return function (u) {
        var bend = seg(u, .2, .8) * 14; hd.setAttribute('transform', 'rotate(' + bend.toFixed(1) + ' 0 40)');
        var k = Math.floor(Math.max(0, u - 1.2) / .55) % 7; tr(hand, 30, -10 + Math.min(k, 5) * 22, 1);
        vs.forEach(function (v, i) { v.setAttribute('filter', i === k ? glow : ''); v.setAttribute('fill', i <= k && u > 1.2 ? '#fff59d' : BONE); op(v, .35 + (u > 1.2 ? .65 : 0)); });
        tg.show(seg(u, 2.2, .5));
      };
    },
    /* ۲۱. مهره‌ها یکی‌یکی روی هم می‌افتند و نخاع درون لوله پایین می‌آید */
    spineStack: function (sv) {
      skyRect(sv, '#ede7f6', '#d1c4e9');
      var vs = []; for (var i = 0; i < 8; i++) vs.push(vertebra(sv, 0, 0, .9, {}));
      var cord = S(sv, 'rect', { x: 372, y: 54, width: 16, height: 0, rx: 8, fill: CORD, stroke: '#f57f17', 'stroke-width': 2 });
      var bn = brain(sv, 380, 46, .42, {});
      var tg = tag(sv, 600, 260, 'نخاع درون لوله', { size: 22, fill: '#e65100', stroke: '#ffb74d' }), t0 = tag(sv, 150, 160, 'هر مهره یک سوراخ', { size: 20, fill: '#4527a0', stroke: '#b39ddb' });
      return function (u) {
        vs.forEach(function (v, i) { var p = seg(u, .2 + i * .42, .45), y = 470 - i * 46; v.setAttribute('transform', 'translate(380 ' + lerp(-60, y, p).toFixed(1) + ') scale(.9)'); op(v, p > 0 ? 1 : 0); });
        var c = seg(u, 3.8, 1.6); cord.setAttribute('height', (c * 410).toFixed(1)); op(bn, seg(u, 3.6, .3));
        tg.show(seg(u, 4.4, .5)); t0.show(seg(u, .6, .5));
      };
    },
    /* ۲۲. فرهاد می‌دود، زمین می‌خورد و پایش درد می‌گیرد */
    farhad: function (sv) {
      skyRect(sv, '#b3e5fc', '#e1f5fe');
      var sun = F.sun(sv, 650, 80, 34); F.cloud(sv, 200, 90, .5);
      ground(sv, 400, '#9ccc65', '#7cb342');
      S(sv, 'rect', { x: 40, y: 220, width: 14, height: 190, fill: '#eceff1' }); S(sv, 'rect', { x: 40, y: 220, width: 160, height: 14, fill: '#eceff1' }); S(sv, 'rect', { x: 186, y: 220, width: 14, height: 190, fill: '#eceff1' });
      var fr = F.kid(sv, 0, 0, { s: 1, shirt: '#ff7043', hair: '#3e2723' }), friend = F.kid(sv, 0, 0, { s: .95, shirt: '#29b6f6', ph: .5 });
      var stone = S(sv, 'ellipse', { cx: 430, cy: 400, rx: 18, ry: 9, fill: '#8d6e63' });
      var ball = S(sv, 'g', {}); S(ball, 'circle', { r: 18, fill: '#fff', stroke: '#37474f', 'stroke-width': 3 }); S(ball, 'path', { d: 'M-8 -6 L0 -12 L8 -6 L5 4 H-5 Z', fill: '#37474f' });
      var stars = [0, 1, 2, 3].map(function () { return F.star(sv, 0, 0, 12, '#ffeb3b'); });
      var ow = tag(sv, 470, 150, 'آخ! پایم!', { size: 24, fill: '#c62828', stroke: '#ef9a9a' }), tg = tag(sv, 380, 46, '⚠️ مراقب باش!', { size: 26, fill: '#e65100', stroke: '#ffb74d' });
      return function (u) {
        sun.set(u);
        var run = cl(u / 2.4), fall = seg(u, 2.4, .5), x = lerp(160, 440, run);
        fr.set(u, { arm: run < 1 ? Math.sin(u * 10) * 50 : 120, arm2: run < 1 ? -Math.sin(u * 10) * 50 : -60, jump: run < 1 ? .5 : 0, sad: u > 2.6, talk: u > 3 && u < 5 });
        fr.g.setAttribute('transform', 'translate(' + P(x + fall * 30, 250 + fall * 110) + ') rotate(' + (fall * -80).toFixed(1) + ') scale(-1 1)');
        tr(ball, lerp(200, 520, run) + seg(u, 2.4, 1.2) * 160, 380 - Math.abs(Math.sin(u * 5)) * 30 * (1 - seg(u, 3, 1)), 1, u * 360);
        stars.forEach(function (s, i) { var a = u * 3 + i * Math.PI / 2; F.twinkle(s, 470 + Math.cos(a) * 50, 300 + Math.sin(a) * 18, u, i / 4, u > 2.8 ? 1 : 0); if (u < 2.8) s.setAttribute('opacity', 0); });
        var fx = lerp(-60, 300, seg(u, 4.2, 1.8)); friend.set(u, { arm: fx < 300 ? Math.sin(u * 10) * 40 : 60, arm2: -30, jump: fx < 300 ? .4 : 0, talk: u > 6.2 }); friend.g.setAttribute('transform', 'translate(' + P(fx, 252) + ') scale(-.95 .95)');
        ow.show(seg(u, 3, .4) * (1 - seg(u, 6, .4))); tg.show(seg(u, .2, .5)); void stone;
      };
    },
    /* ۲۳. عکس رادیولوژی: استخوان ترک‌خورده؛ گچ، استراحت و شیر ← جوش می‌خورد */
    xray: function (sv) {
      skyRect(sv, '#eceff1', '#cfd8dc');
      var box = S(sv, 'g', {}); S(box, 'rect', { x: 80, y: 70, width: 300, height: 400, rx: 16, fill: '#102027', stroke: '#546e7a', 'stroke-width': 8 });
      var bn = longBone(box, { at: [230, 110, 230, 430, 46], fill: '#cfe8ff', stroke: '#90caf9' }), crack = S(box, 'path', { d: 'M206 268 L222 262 L236 276 L254 266', stroke: '#102027', 'stroke-width': 5, fill: 'none' }), heal = S(box, 'path', { d: 'M206 268 L222 262 L236 276 L254 266', stroke: '#fff59d', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' });
      var leg = S(sv, 'g', {}); S(leg, 'rect', { x: 500, y: 90, width: 90, height: 330, rx: 40, fill: SKIN, stroke: SKIND, 'stroke-width': 3 }); S(leg, 'path', { d: 'M500 410 H640 Q660 450 620 450 H500 Z', fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
      var cast = S(sv, 'g', {}); for (var i = 0; i < 9; i++) S(cast, 'rect', { x: 490, y: 150 + i * 28, width: 110, height: 26, rx: 10, fill: '#fafafa', stroke: '#bdbdbd', 'stroke-width': 2 });
      var cal = S(sv, 'g', {}); S(cal, 'rect', { x: -50, y: -40, width: 100, height: 84, rx: 10, fill: '#fff', stroke: '#e53935', 'stroke-width': 3 }); S(cal, 'rect', { x: -50, y: -40, width: 100, height: 22, rx: 10, fill: '#e53935' }); var calT = F.text(cal, 0, 26, '', { size: 22, fill: '#b71c1c' });
      var gl = milk(sv, 680, 420, .9);
      var tg = tag(sv, 380, 40, '', { size: 23, fill: '#263238', stroke: '#90a4ae' });
      return function (u) {
        var c = seg(u, 4, 2.4); op(cast, c > 0 ? 1 : 0); Array.prototype.forEach.call(cast.children, function (r, i) { op(r, c * 9 > i ? 1 : 0); });
        var h = seg(u, 6.4, 3); op(heal, h); op(crack, 1 - h);
        tr(cal, 680, 150, 1); op(cal, seg(u, 6.2, .4)); calT.textContent = FA(Math.max(1, Math.round(h * 6))) + ' هفته';
        op(gl, seg(u, 6.6, .4));
        tg.setText(u < 2 ? '🩻 عکس رادیولوژی پای فرهاد' : u < 4 ? 'استخوان زنده و محکم است؛ امّا ترک برداشته' : u < 6.4 ? '🩹 گچ: استخوان بی‌حرکت می‌ماند' : '✨ استراحت و شیر ← استخوان جوش می‌خورد'); tg.show(1);
        void bn;
      };
    },
    /* ۲۴. نشستن و کیف برداشتن: درست و نادرست، با ستون مهره روی بدن */
    posture: function (sv) {
      skyRect(sv, '#fffde7', '#fff9c4');
      function sitter(x, good) {
        var g = S(sv, 'g', { transform: 'translate(' + x + ' 0)' });
        S(g, 'rect', { x: 40, y: 210, width: 130, height: 12, rx: 4, fill: '#8d6e63' }); S(g, 'rect', { x: 150, y: 222, width: 10, height: 80, fill: '#6d4c41' });
        S(g, 'rect', { x: -60, y: 250, width: 70, height: 10, rx: 4, fill: '#a1887f' }); S(g, 'rect', { x: -60, y: 160, width: 10, height: 96, fill: '#a1887f' }); S(g, 'rect', { x: -60, y: 258, width: 8, height: 50, fill: '#8d6e63' }); S(g, 'rect', { x: 2, y: 258, width: 8, height: 50, fill: '#8d6e63' });
        var body = S(g, 'path', { d: good ? 'M-36 248 Q-40 200 -34 160' : 'M-30 248 Q-4 210 26 182', stroke: '#5c6bc0', 'stroke-width': 40, 'stroke-linecap': 'round', fill: 'none' });
        var sp = S(g, 'path', { d: good ? 'M-36 246 Q-40 200 -34 162' : 'M-30 246 Q-4 210 26 184', stroke: '#fff8e1', 'stroke-width': 6, 'stroke-dasharray': '6 4', fill: 'none' });
        S(g, 'circle', { cx: good ? -32 : 42, cy: good ? 132 : 168, r: 26, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
        S(g, 'path', { d: 'M-20 250 H40 V300', stroke: '#37474f', 'stroke-width': 16, fill: 'none', 'stroke-linejoin': 'round' });
        S(g, 'rect', { x: 70, y: 180, width: 60, height: 30, rx: 3, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 2 });
        void body; void sp; return g;
      }
      function walker(x, good) {
        var g = S(sv, 'g', { transform: 'translate(' + x + ' 0)' });
        var b = backpack(g, good ? '#66bb6a' : '#ff7043'); b.setAttribute('transform', good ? 'translate(-30 430)' : 'translate(30 460) rotate(14)');
        S(g, 'path', { d: good ? 'M0 480 V400' : 'M0 480 Q-14 440 4 400', stroke: '#ffa726', 'stroke-width': 36, 'stroke-linecap': 'round', fill: 'none' });
        S(g, 'path', { d: good ? 'M0 478 V402' : 'M0 478 Q-14 440 4 402', stroke: '#fff8e1', 'stroke-width': 5, 'stroke-dasharray': '6 4', fill: 'none' });
        S(g, 'circle', { cx: good ? 0 : 8, cy: 374, r: 22, fill: SKIN, stroke: SKIND, 'stroke-width': 3 });
        if (good) S(g, 'path', { d: 'M-14 404 L-28 416 M14 404 L-24 416', stroke: '#2e7d32', 'stroke-width': 5, fill: 'none' }); else S(g, 'path', { d: 'M14 404 Q30 420 34 444', stroke: '#bf360c', 'stroke-width': 5, fill: 'none' });
        S(g, 'path', { d: 'M-8 494 V512 M8 494 V512', stroke: '#37474f', 'stroke-width': 12, 'stroke-linecap': 'round' });
        return g;
      }
      var A = sitter(560, false), B = sitter(200, true), C = walker(600, false), D = walker(240, true);
      var ok = [check(sv, true), check(sv, true)], no = [check(sv, false), check(sv, false)];
      var tg = tag(sv, 380, 40, '', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u) {
        var a1 = seg(u, .2, .6), a2 = seg(u, 5.5, .6);
        [A, B].forEach(function (g, i) { op(g, a1); g.setAttribute('transform', 'translate(' + (i ? 200 : 560) + ' ' + ((1 - a1) * 30).toFixed(1) + ')'); });
        [C, D].forEach(function (g, i) { op(g, a2); g.setAttribute('transform', 'translate(' + (i ? 240 : 600) + ' ' + ((1 - a2) * 30 - 36).toFixed(1) + ')'); });
        F.pop(no[0], 700, 150, seg(u, 1.6, .5)); F.pop(ok[0], 330, 150, seg(u, 2.6, .5));
        F.pop(no[1], 700, 336, seg(u, 6.8, .5)); F.pop(ok[1], 330, 336, seg(u, 7.6, .5));
        tg.setText(u < 5.5 ? '🪑 صاف بنشین و به پشتی تکیه بده' : u < 10 ? '🎒 کوله‌پشتی روی هر دو شانه' : '✅ ستون مهره‌ها صاف می‌ماند'); tg.show(1);
      };
    },
    /* ۲۵. مغز فرمانده: به یاد آوردن نام، حلّ مسئله و یاد گرفتن */
    brainBoss: function (sv) {
      skyRect(sv, '#f3e5f5', '#e1bee7');
      var bg2 = S(sv, 'circle', { cx: 380, cy: 290, r: 140, fill: F.grad(sv, [['#fff', 0, .9], ['#f8bbd0', 1, 0]], { radial: 1 }) });
      var br = S(sv, 'g', {}); brain(br, 0, 0, 1.5, { face: true });
      var crown = S(br, 'path', { d: 'M-34 -100 L-24 -126 L-8 -106 L0 -132 L8 -106 L24 -126 L34 -100 Z', fill: '#ffd54f', stroke: '#f9a825', 'stroke-width': 3 });
      var B = [bubble(sv, 200, 70, 'نام من: علیرضا', { size: 22, stroke: '#7e57c2' }), bubble(sv, 180, 70, '۲ + ۳ = ۵ ✔', { size: 24, stroke: '#00897b', fill: '#004d40' }), bubble(sv, 200, 70, '📖 یاد گرفتن', { size: 22, stroke: '#ef6c00', fill: '#e65100' })];
      var pos = [[150, 130], [610, 130], [380, 470]];
      var bolts = []; for (var i = 0; i < 8; i++) bolts.push(S(sv, 'path', { d: 'M6 -16 L-8 2 H0 L-4 16 L10 -2 H2 Z', fill: '#ffb300' }));
      var tg = tag(sv, 380, 40, '🧠 مغز: فرماندهٔ بدن', { size: 24, fill: '#6a1b9a', stroke: '#ce93d8' });
      return function (u) {
        tr(br, 380, 300 + Math.sin(u * 2) * 6, 1 + Math.sin(u * 3) * .02); void crown; void bg2;
        B.forEach(function (b, i) { F.pop(b, pos[i][0], pos[i][1] + Math.sin(u * 2 + i) * 5, seg(u, .5 + i * 1.6, .5)); });
        bolts.forEach(function (b, i) { var a = i / 8 * Math.PI * 2 + u * .6, r = 170 + Math.sin(u * 3 + i) * 10; tr(b, 380 + Math.cos(a) * r, 300 + Math.sin(a) * r * .7, 1); op(b, .4 + .6 * Math.abs(Math.sin(u * 4 + i))); });
        tg.show(seg(u, 5.5, .5));
      };
    },
    /* ۲۶. دویدن: قلب و شش‌ها تند می‌شوند؛ ایستادن: آرام می‌شوند */
    runHeart: function (sv) {
      skyRect(sv, '#e1f5fe', '#b3e5fc');
      ground(sv, 420, '#ffab91', '#ff8a65');
      for (var i = 0; i < 6; i++) S(sv, 'line', { x1: 0, y1: 440 + i * 14, x2: 760, y2: 440 + i * 14, stroke: '#fff', 'stroke-width': 2, opacity: .6 });
      var dash = S(sv, 'path', { d: 'M0 0', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' });
      var kd = F.kid(sv, 230, 270, { s: 1, shirt: '#e53935' });
      var cardG = card(sv, 560, 220, 300, 300, '#e53935');
      var hr = heart(sv, 500, 190, .9, { face: true }), lu = lungs(sv, 630, 190, .8);
      var bpm = F.text(sv, 560, 330, '', { size: 26, fill: '#b71c1c' });
      var ecg = S(sv, 'path', { stroke: '#e53935', 'stroke-width': 3, fill: 'none' });
      var puffs = [0, 1, 2].map(function () { return S(sv, 'circle', { r: 10, fill: '#fff', opacity: .7 }); });
      var tg = tag(sv, 380, 40, '', { size: 23, fill: '#b71c1c', stroke: '#ef9a9a' }); void cardG;
      return function (u) {
        var running = u < 6 ? seg(u, .3, 1.5) : 1 - seg(u, 6, 2.5), ph = u * (1 + running * 1.8);
        kd.set(ph, { arm: Math.sin(ph * 6) * 60 * running + 8 * (1 - running), arm2: -Math.sin(ph * 6) * 60 * running - 8 * (1 - running), jump: running * .6, talk: running > .5 });
        hr.set(u * (1 + running * 1.6), 1.1); lu.set(u * (1 + running * 1.4), 1.2);
        var off = (200 * Math.min(u, 6) + 250 * seg(u, 6, 2.5)) % 120, dd = ''; for (var x2 = -off; x2 < 780; x2 += 120) dd += 'M' + x2.toFixed(0) + ' 470 h50 '; dash.setAttribute('d', dd);
        bpm.textContent = '❤️ ' + FA(Math.round(80 + running * 60)) + ' تپش در دقیقه';
        var d = 'M430 380'; for (var x = 0; x <= 260; x += 4) { var q = ((x / 260) * (4 + running * 6) + u) % 1; d += ' L' + (430 + x) + ' ' + (380 - (q > .45 && q < .5 ? 30 : q > .5 && q < .55 ? -14 : 0)); } ecg.setAttribute('d', d);
        puffs.forEach(function (p, i) { var k = ((u * (1 + running * 2)) + i / 3) % 1; p.setAttribute('cx', (200 - k * 50).toFixed(1)); p.setAttribute('cy', (240 - k * 20).toFixed(1)); op(p, running * (1 - k) * .8); });
        tg.setText(u < 6 ? '🏃 دویدن ← ضربان قلب و تنفّس بیشتر' : '🧍 ایستادن ← قلب و شش‌ها آرام می‌شوند'); tg.show(1);
      };
    },
    /* ۲۷. جمجمه و مهره‌ها مثل کلاه ایمنی: توپ به سر می‌خورد و برمی‌گردد */
    skull: function (sv) {
      skyRect(sv, '#e8f5e9', '#c8e6c9');
      var g = S(sv, 'g', { transform: 'translate(300 250)' });
      S(g, 'path', { d: 'M-120 30 Q-130 -150 0 -154 Q130 -150 120 30 Q118 70 80 80 L70 120 H-70 L-80 80 Q-118 70 -120 30 Z', fill: BONE, stroke: BONED, 'stroke-width': 5, opacity: .95 });
      var inner = S(g, 'g', {}); brain(inner, 0, -40, 1.25, {});
      for (var i = 0; i < 4; i++) { vertebra(g, 0, 150 + i * 40, .6, { holeFill: CORD }); }
      S(g, 'rect', { x: -7, y: 90, width: 14, height: 200, fill: CORD, opacity: .9 });
      var shield = S(g, 'path', { d: 'M-140 30 Q-150 -170 0 -176 Q150 -170 140 30', stroke: '#26a69a', 'stroke-width': 8, fill: 'none', 'stroke-dasharray': '18 10' });
      var ball = S(sv, 'g', {}); S(ball, 'circle', { r: 26, fill: '#ff7043', stroke: '#bf360c', 'stroke-width': 3 }); S(ball, 'path', { d: 'M-24 0 Q0 -14 24 0 M0 -26 Q-10 0 0 26', stroke: '#bf360c', 'stroke-width': 2.5, fill: 'none' });
      var boom = F.star(sv, 0, 0, 34, '#ffeb3b');
      var t1 = tag(sv, 600, 140, '🪖 جمجمه: کلاه ایمنی مغز', { size: 20, fill: '#00695c', stroke: '#80cbc4' }), t2 = tag(sv, 600, 420, 'مهره‌ها: محافظ نخاع', { size: 20, fill: '#e65100', stroke: '#ffb74d' });
      return function (u) {
        var p = cl((u - .6) / 1.4), hit = u > 2 && u < 2.4;
        var bx = p < 1 ? lerp(760, 430, p) : lerp(430, 760, seg(u, 2, 1.2)), by = p < 1 ? lerp(60, 140, p) : lerp(140, 30, seg(u, 2, 1.2));
        tr(ball, bx, by, 1, u * 300); op(ball, u < 3.4 ? 1 : 0);
        F.twinkle(boom, 420, 140, u, 0, hit ? 1.4 : 0); if (!hit) boom.setAttribute('opacity', 0);
        op(shield, u > 2 ? .4 + .6 * Math.abs(Math.sin(u * 3)) : 0);
        inner.setAttribute('transform', 'translate(' + (hit ? Math.sin(u * 60) * 2 : 0).toFixed(1) + ' 0)');
        t1.show(seg(u, 2.6, .5)); t2.show(seg(u, 3.6, .5));
      };
    },
    /* ۲۸. سلّول عصبی: پیام در رشتهٔ دراز می‌دود و به ماهیچه می‌رسد */
    neuron: function (sv) {
      skyRect(sv, '#1a237e', '#283593');
      for (var i = 0; i < 30; i++) S(sv, 'circle', { cx: (i * 97) % 760, cy: (i * 61) % 528, r: 1.5 + i % 3, fill: '#fff', opacity: .25 });
      var glow = F.filt(sv, 'glow', 6);
      var n = S(sv, 'g', {});
      for (var k = 0; k < 7; k++) { var a = k / 7 * Math.PI * 2; S(n, 'path', { d: 'M140 260 Q' + (140 + Math.cos(a) * 60) + ' ' + (260 + Math.sin(a) * 60 + 20) + ' ' + (140 + Math.cos(a) * 100) + ' ' + (260 + Math.sin(a) * 90), stroke: '#ce93d8', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }); }
      S(n, 'circle', { cx: 140, cy: 260, r: 44, fill: '#ba68c8', stroke: '#7b1fa2', 'stroke-width': 4 }); S(n, 'circle', { cx: 140, cy: 260, r: 16, fill: '#6a1b9a' });
      var ax = S(n, 'path', { d: 'M184 262 C300 200 380 330 500 260 S590 250 600 260', stroke: '#ce93d8', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' });
      for (var j = 0; j < 5; j++) S(n, 'rect', { x: 240 + j * 80, y: 0, width: 50, height: 22, rx: 11, fill: '#f3e5f5', opacity: .55, transform: 'translate(0 ' + (250 + Math.sin(j * 1.4) * 30) + ')' });
      var mus = S(sv, 'g', {}); var mf = S(mus, 'ellipse', { cx: 0, cy: 0, rx: 60, ry: 32, fill: MUS, stroke: MUSD, 'stroke-width': 4 }); for (var q = -1; q <= 1; q++) S(mus, 'path', { d: 'M-60 ' + q * 12 + ' Q0 ' + (q * 12 - 6) + ' 60 ' + q * 12, stroke: 'rgba(255,255,255,.45)', 'stroke-width': 2, fill: 'none' });
      var dots = [0, 1, 2].map(function () { return S(sv, 'circle', { r: 11, fill: '#fff59d', filter: glow }); });
      var tg = tag(sv, 380, 50, '⚡ سلّول عصبی دستور را صادر می‌کند', { size: 22, fill: '#4a148c', stroke: '#ce93d8' }), t2 = tag(sv, 660, 340, 'ماهیچه', { size: 20, fill: '#b71c1c', stroke: '#ef9a9a' });
      var L = 0;
      return function (u) {
        if (!L) try { L = ax.getTotalLength(); } catch (e) { L = 500; }
        dots.forEach(function (d, i) { var p = ((u * .45) + i / 3) % 1, pt; try { pt = ax.getPointAtLength(p * L); } catch (e) { pt = { x: 184 + p * 456, y: 260 }; } d.setAttribute('cx', pt.x.toFixed(1)); d.setAttribute('cy', pt.y.toFixed(1)); op(d, Math.sin(p * Math.PI) + .2); });
        var hitk = Math.max.apply(null, dots.map(function (d, i) { var p = ((u * .45) + i / 3) % 1; return p > .9 ? 1 : 0; }));
        mf.setAttribute('rx', (60 - hitk * 12).toFixed(1)); mf.setAttribute('ry', (32 + hitk * 8).toFixed(1)); tr(mus, 660, 262, 1);
        tg.show(seg(u, .3, .5)); t2.show(seg(u, 1.2, .5));
      };
    },
    /* ۲۹. عصب‌ها در سراسر بدن: فرمان (قرمز) از مغز به دست و پا؛ پیام (آبی) از چشم و گوش به مغز */
    nerves: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3');
      var g = S(sv, 'g', { transform: 'translate(200 0)' });
      S(g, 'circle', { cx: 0, cy: 92, r: 54, fill: 'rgba(246,199,159,.55)', stroke: SKIND, 'stroke-width': 3 });
      S(g, 'path', { d: 'M-60 160 Q0 140 60 160 L70 330 L48 500 H14 L4 360 H-4 L-14 500 H-48 L-70 330 Z', fill: 'rgba(246,199,159,.45)', stroke: SKIND, 'stroke-width': 3 });
      S(g, 'path', { d: 'M-60 168 L-120 320 M60 168 L120 320', stroke: 'rgba(246,199,159,.6)', 'stroke-width': 34, 'stroke-linecap': 'round' });
      brain(g, 0, 86, .6, {});
      var paths = ['M0 120 V330', 'M0 170 Q-50 170 -70 200 L-118 316', 'M0 170 Q50 170 70 200 L118 316', 'M0 320 Q-20 340 -26 380 L-32 492', 'M0 320 Q20 340 26 380 L32 492', 'M0 220 Q-30 230 -50 250', 'M0 220 Q30 230 50 250', 'M0 270 Q-30 280 -46 300', 'M0 270 Q30 280 46 300'];
      var P2 = paths.map(function (d, i) { return S(g, 'path', { d: d, stroke: i ? NERVE : CORD, 'stroke-width': i ? 4 : 11, fill: 'none', 'stroke-linecap': 'round' }); });
      var eye = S(g, 'g', {}); S(eye, 'ellipse', { cx: 30, cy: 96, rx: 10, ry: 7, fill: '#fff', stroke: '#37474f', 'stroke-width': 2 }); S(eye, 'circle', { cx: 30, cy: 96, r: 4, fill: '#1565c0' });
      var inP = [S(g, 'path', { d: 'M30 96 Q20 90 10 86', stroke: '#42a5f5', 'stroke-width': 3, fill: 'none' }), S(g, 'path', { d: 'M54 92 Q30 80 12 82', stroke: '#42a5f5', 'stroke-width': 3, fill: 'none' })];
      var glow = F.filt(sv, 'glow', 4), outs = [1, 2, 3, 4].map(function () { return S(g, 'circle', { r: 8, fill: '#ff1744', filter: glow }); }), ins = [0, 1].map(function () { return S(g, 'circle', { r: 7, fill: '#2979ff', filter: glow }); });
      var t1 = tag(sv, 520, 160, '🔴 فرمان: مغز ← عصب ← ماهیچه', { size: 19, fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 520, 230, '🔵 پیام: چشم و گوش ← مغز', { size: 19, fill: '#1565c0', stroke: '#90caf9' }), t3 = tag(sv, 520, 90, 'عصب‌ها در سراسر بدن', { size: 21, fill: '#e65100', stroke: '#ffb74d' });
      var Ls = null;
      return function (u) {
        if (!Ls) { Ls = P2.map(function (p) { try { return p.getTotalLength(); } catch (e) { return 200; } }); }
        P2.forEach(function (p, i) { var a = seg(u, .2 + i * .15, .6); p.setAttribute('stroke-dasharray', Ls[i]); p.setAttribute('stroke-dashoffset', (Ls[i] * (1 - a)).toFixed(0)); });
        outs.forEach(function (d, k) { var p = ((u - 2) * .5 + k * .25) % 1, path = P2[k + 1], pt; if (u < 2) { op(d, 0); return; } try { pt = path.getPointAtLength(p * Ls[k + 1]); } catch (e) { pt = { x: 0, y: 0 }; } d.setAttribute('cx', pt.x.toFixed(1)); d.setAttribute('cy', pt.y.toFixed(1)); op(d, 1); });
        ins.forEach(function (d, k) { var p = ((u - 4) * .7 + k * .5) % 1, path = inP[k], pt, Lq; if (u < 4) { op(d, 0); return; } try { Lq = path.getTotalLength(); pt = path.getPointAtLength(p * Lq); } catch (e) { pt = { x: 0, y: 0 }; } d.setAttribute('cx', pt.x.toFixed(1)); d.setAttribute('cy', pt.y.toFixed(1)); op(d, 1); });
        t3.show(seg(u, .5, .5)); t1.show(seg(u, 2.2, .5)); t2.show(seg(u, 4.2, .5)); void eye;
      };
    },
    /* ۳۰. مسیر فرمان: «خم کن!» ← مغز ← نخاع ← عصب ← ماهیچهٔ روی بازو ← ساعد لیوان شیر را بالا می‌آورد */
    command: function (sv) {
      skyRect(sv, '#e8f5e9', '#c8e6c9');
      var body = S(sv, 'g', {});
      S(body, 'circle', { cx: 560, cy: 110, r: 62, fill: 'rgba(246,199,159,.7)', stroke: SKIND, 'stroke-width': 3 });
      S(body, 'path', { d: 'M490 186 Q560 168 630 186 L624 500 H496 Z', fill: 'rgba(144,202,249,.7)', stroke: '#1e88e5', 'stroke-width': 3 });
      brain(body, 560, 104, .62, {});
      var cord = S(body, 'path', { d: 'M560 140 V470', stroke: CORD, 'stroke-width': 12, 'stroke-linecap': 'round' });
      var lm = limb(sv, { x: 476, y: 196, s: .95, fw: -1, skin: .4 });
      var nerve = S(sv, 'path', { d: 'M560 220 Q500 210 482 236 Q474 268 466 300', stroke: NERVE, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
      var cup = milk(sv, 0, 0, .8), glow = F.filt(sv, 'glow', 6), dot = S(sv, 'circle', { r: 12, fill: '#ff1744', filter: glow });
      var bub = bubble(sv, 200, 62, 'ساعدم را خم کنم!', { size: 20, stroke: '#7e57c2' });
      var steps = ['۱. مغز فرمان می‌دهد 🧠', '۲. فرمان به نخاع می‌رسد', '۳. عصبِ دست فرمان را می‌برد', '۴. ماهیچهٔ روی بازو کوتاه می‌شود 💪', '۵. ساعد خم می‌شود 🥛'];
      var tags = steps.map(function (s, i) { return tag(sv, 200, 0, s, { size: 17, fill: '#1b5e20', stroke: '#a5d6a7' }); });
      var path = [[560, 104], [560, 220], [482, 236], [466, 300]], T = [1.4, 3, 4.6, 6.2, 7.6];
      void cord;
      return function (u) {
        F.pop(bub, 300, 64, seg(u, .2, .5));
        var seg1 = seg(u, 1.4, 1.4), seg2 = seg(u, 3, 1.4), seg3 = seg(u, 4.6, 1.4);
        var pt = u < 3 ? [lerp(path[0][0], path[1][0], seg1), lerp(path[0][1], path[1][1], seg1)] : u < 4.6 ? [lerp(path[1][0], path[2][0], seg2), lerp(path[1][1], path[2][1], seg2)] : [lerp(path[2][0], path[3][0], seg3), lerp(path[2][1], path[3][1], seg3)];
        dot.setAttribute('cx', pt[0].toFixed(1)); dot.setAttribute('cy', pt[1].toFixed(1)); op(dot, u > 1.2 && u < 6.4 ? 1 : 0);
        var b = seg(u, 6.2, 1.6) * (1 - seg(u, 11, 1) * .4), p = lm.set(b), s = .95;
        op(nerve, u > 4.4 ? 1 : .5);
        tr(cup, 476 + (p.W[0] + p.d[0] * 34) * s, 196 + (p.W[1] + p.d[1] * 34) * s - 22, .8);
        tags.forEach(function (t, i) { t.show(seg(u, T[i], .5), 150 + i * 62); });
      };
    },
    /* ۳۱. نقشهٔ ذهنی: «حرکت بدن» و پنج شاخه */
    summary: function (sv) {
      skyRect(sv, '#e3f2fd', '#fce4ec');
      var center = S(sv, 'g', {}); S(center, 'circle', { r: 86, fill: '#fff', stroke: '#7e57c2', 'stroke-width': 6, filter: F.filt(sv, 'shadow', 5) }); F.text(center, 0, -4, 'حرکت بدن', { size: 28, fill: '#4527a0' }); F.text(center, 0, 34, '🤸', { size: 32 });
      var N = [['🦴 استخوان و اسکلت', '#6d4c41', 160, 110], ['💪 ماهیچه', '#c62828', 600, 110], ['🔗 مفصل و غضروف', '#0277bd', 120, 300], ['🧠 مغز و نخاع', '#ad1457', 640, 300], ['⚡ عصب‌ها', '#ef6c00', 380, 436]];
      var lines = N.map(function (n) { return S(sv, 'path', { stroke: n[1], 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': '12 8' }); });
      var tags = N.map(function (n) { return tag(sv, n[2], n[3], n[0], { size: 22, fill: n[1], stroke: n[1] }); });
      var st = sparkles(sv, 10, [60, 60, 640, 420]);
      sv.appendChild(center);
      return function (u) {
        F.pop(center, 380, 280, seg(u, 0, .6), 1 + Math.sin(u * 2) * .03);
        N.forEach(function (n, i) { var a = seg(u, .8 + i * .9, .5); lines[i].setAttribute('d', 'M380 280 L' + P(lerp(380, n[2], a), lerp(280, n[3], a))); lines[i].setAttribute('stroke-dashoffset', (-u * 30).toFixed(0)); tags[i].show(a, n[3] + Math.sin(u * 2 + i) * 5); });
        twinkleAll(st, u, u > 5 ? 1 : 0);
      };
    },
    /* ۳۲. جشن پایان درس: بچه‌ها و اسکلت بامزه می‌رقصند، کاغذ رنگی می‌بارد */
    celebrate: function (sv) {
      skyRect(sv, '#b3e5fc', '#fff8e1');
      var sun = F.sun(sv, 660, 90, 40);
      ground(sv, 430, '#aed581', '#7cb342');
      var sk = skeleton(sv, { x: 380, y: 250, s: .62 });
      var kids = [F.kid(sv, 140, 290, { s: .95, girl: 1, shirt: '#ef5350', scarf: '#1a237e' }), F.kid(sv, 620, 290, { s: .95, shirt: '#42a5f5', ph: .5 })];
      var conf = []; for (var i = 0; i < 60; i++) conf.push(S(sv, 'rect', { width: 9, height: 14, rx: 2, fill: COL[i % 7] }));
      var st = sparkles(sv, 12, [60, 60, 640, 300]);
      var lab = F.pill(sv, 380, 60, '🎉 آفرین! درس «حرکت بدن» تمام شد', { size: 26, fill: '#e65100', stroke: '#ffb300' });
      return function (u) {
        sun.set(u); sk.set(u, { dance: true }); sk.g.setAttribute('transform', 'translate(380 ' + (250 - Math.abs(Math.sin(u * 5)) * 10).toFixed(1) + ') scale(.62)');
        kids.forEach(function (k, i) { k.set(u, { jump: 1, arm: 150 + Math.sin(u * 7 + i) * 18, arm2: -150 - Math.sin(u * 7 + i) * 18, talk: true }); });
        conf.forEach(function (c, i) { var p = (u * (.22 + (i % 5) * .03) + i / 60) % 1, x = (i * 67) % 760 + Math.sin(u * 2 + i) * 22, y = -20 + p * 560; c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', y.toFixed(1)); c.setAttribute('transform', 'rotate(' + ((u * 200 + i * 40) % 360).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); });
        twinkleAll(st, u, 1.1); F.pop(lab.g, 380, 60, cl((u - .2) / .6));
      };
    }
  };

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'model', tab: '🧩 مدل حرکت', title: 'آزمایشگاه «مدلی برای حرکت» (صفحه‌های ۳۶ و ۳۷)', intro: 'مدل را مرحله به مرحله بساز، بعد نخ‌ها را بکش و جدول را کامل کن.', mount: modelGame },
      { id: 'arm', tab: '💪 ماهیچه‌های بازو', title: 'آزمایشگاه «ماهیچه‌های بازو» (صفحه‌های ۳۷ و ۳۸)', intro: 'ساعد را خم و راست کن و ببین کدام ماهیچه کوتاه می‌شود.', mount: armGame },
      { id: 'will', tab: '🙋 با اراده؟', title: 'بازی «با اراده یا بی‌اراده؟» (صفحهٔ ۳۹)', intro: 'هر ماهیچه را در جعبهٔ درست بگذار.', mount: willGame },
      { id: 'skeleton', tab: '🦴 اسکلت', title: 'بازی «اسکلت را بشناس» (صفحهٔ ۳۹)', intro: 'استخوان‌های خواسته‌شده را روی اسکلت پیدا کن.', mount: skeletonGame },
      { id: 'joint', tab: '☝️ مفصل‌ها', title: 'آزمایشگاه «مفصل‌ها» (صفحه‌های ۴۰ و ۴۱)', intro: 'انگشت را خم کن؛ بعد آن را با چوب‌بستنی ببند و دوباره امتحان کن.', mount: jointGame },
      { id: 'spine', tab: '🧱 ستون مهره‌ها', title: 'آزمایشگاه «ستون مهره‌ها» (صفحهٔ ۴۱)', intro: 'مهره‌ها را روی هم بچین تا لوله‌ای برای نخاع درست شود.', mount: spineGame },
      { id: 'care', tab: '🩹 مراقب باش', title: 'بازی «مراقب سلامتی‌ات باش» (صفحه‌های ۴۲ و ۴۳)', intro: 'کارهای درست برای جوش خوردن استخوان و نشستن و کیف برداشتن درست را پیدا کن.', mount: careGame },
      { id: 'nerves', tab: '🧠 فرمان مغز', title: 'بازی «فرمان مغز به ماهیچه» (صفحه‌های ۴۳ و ۴۴)', intro: 'مسیر فرمان را از مغز تا ماهیچه بچین و پیام‌ها را جدا کن.', mount: nervesGame }
    ]
  });
})();
