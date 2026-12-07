/* مدرسهٔ علوم پنجم — درس ۱۲: از ریشه تا برگ — تار کشنده، آوند و رگبرگ، روزنه و تنفّس گیاه.
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 12)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم است.
   همهٔ شکل‌ها با SVG کشیده شده‌اند؛ رفتارها از روی علم درست ساخته شده‌اند:
   تارهای کشنده آب و موادّ محلول را جذب می‌کنند و بی آنها رشد کم می‌شود، آب و موادّ حل‌شده (قند، رنگ) از راه آوندها بالا می‌روند
   و در برگ رگبرگ می‌سازند، هوا از روزنه‌ها وارد برگ می‌شود (اکسیژن به داخل، کربن‌دی‌اکسید به بیرون) و روزنهٔ بسته با وازلین برگ را پژمرده می‌کند.
   شخصیت‌ها: پسرها و مردها. */
(function () {
  'use strict';
  var K = OLOOM.kit, S = K.S, FA = K.FA, esc = K.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, lerp = function (a, b, p) { return a + (b - a) * p; };
  var uid = 0;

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
    s.style.width = '100%'; s.style.height = 'auto'; s.style.display = 'block'; s.style.maxWidth = (w > 600 ? 760 : w) + 'px'; s.style.margin = '0 auto';
    parent.appendChild(s); return s;
  }
  function loop(sv, f) {   /* حلقهٔ پویانمایی بازی‌ها؛ وقتی svg از صفحه برداشته شود، خودش می‌ایستد */
    var t0 = performance.now();
    (function step(now) { if (!sv.isConnected) return; f((now - t0) / 1000); if (!reduced()) requestAnimationFrame(step); })(t0);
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
  function btns(root, G, list) {   /* ردیف دکمه‌های انتخابی: [{t, on}] ← {set(i)} */
    var c = G.el('div', 'ol-center', root), bs = list.map(function (x, i) { var b = G.el('button', 'ol-btn ghost', c, x.t); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { set(i); x.on(); }; return b; });
    function set(i) { bs.forEach(function (b, k) { b.classList.toggle('ghost', k !== i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
    return { set: set, el: c, bs: bs };
  }
  function tr(el, x, y, s, r) { el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + (r ? ' rotate(' + (+r).toFixed(1) + ')' : '') + (s != null && s !== 1 ? ' scale(' + (+s).toFixed(3) + ')' : '')); }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(2)); }
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }

  var F = OLOOM.kit.fx, seg = F.seg;
  var COL = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a'];
  function skyRect(sv, top, bot) { return S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); }
  function ground(sv, y, c1, c2) { return S(sv, 'rect', { y: y, width: 760, height: 528 - y, fill: F.grad(sv, [[c1, 0], [c2, 1]]) }); }
  function sparkles(sv, n, box, col) { var a = []; for (var i = 0; i < n; i++) a.push({ el: F.star(sv, 0, 0, 9 + (i % 3) * 4, col || '#fff59d'), x: box[0] + ((i * 137) % 997) / 997 * box[2], y: box[1] + ((i * 71) % 991) / 991 * box[3], ph: i / n }); return a; }
  function twinkleAll(a, t, k) { a.forEach(function (s) { F.twinkle(s.el, s.x, s.y, t, s.ph, k == null ? 1 : k); if (k === 0) s.el.setAttribute('opacity', 0); }); }
  function tag(sv, x, y, s, o) { o = o || {}; var hw = 0; var p = F.pill(sv, 0, 0, s, { size: o.size || 20, fill: o.fill || '#1f2a44', stroke: o.stroke || '#fff', bg: o.bg || '#fff' }); return { g: p.g, setText: p.setText, show: function (a, yy, xx) { var X = xx == null ? x : xx; if (a > 0) { hw = (+p.rect.getAttribute('width') || 0) / 2 * (o.scale || 1); if (hw) X = Math.max(hw + 8, Math.min(752 - hw, X)); } F.pop(p.g, X, yy == null ? y : yy, cl(a)); } }; }
  function arrow(sv, col, w) { return S(sv, 'path', { stroke: col || '#e65100', 'stroke-width': w || 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
  function setArrow(a, x1, y1, x2, y2) { var ang = Math.atan2(y2 - y1, x2 - x1), h = 14; a.setAttribute('d', 'M' + P(x1, y1) + ' L' + P(x2, y2) + ' M' + P(x2 - Math.cos(ang - .5) * h, y2 - Math.sin(ang - .5) * h) + ' L' + P(x2, y2) + ' L' + P(x2 - Math.cos(ang + .5) * h, y2 - Math.sin(ang + .5) * h)); }
  function card(sv, x, y, w, h, col) { var g = S(sv, 'g', {}); S(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: '#fff', stroke: col || '#90caf9', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) }); tr(g, x, y); return g; }
  function check(sv, ok) { var g = S(sv, 'g', {}); S(g, 'circle', { r: 26, fill: ok ? '#43a047' : '#e53935', stroke: '#fff', 'stroke-width': 4 }); S(g, 'path', { d: ok ? 'M-12 0 L-3 10 L13 -10' : 'M-10 -10 L10 10 M10 -10 L-10 10', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); return g; }
  /* موج صدا: کمان‌هایی که از (x,y) به سمت ang پخش می‌شوند */
  function waves(sv, n, col) { var a = []; for (var i = 0; i < n; i++) a.push(S(sv, 'path', { fill: 'none', stroke: col || '#7e57c2', 'stroke-width': 5, 'stroke-linecap': 'round' })); return a; }
  function setWaves(a, x, y, ang, u, len, spread, k) {
    a.forEach(function (w, i) {
      var p = ((u * (k || .8)) + i / a.length) % 1, r = 14 + p * (len || 200), s = (spread || .5);
      var a1 = ang - s, a2 = ang + s;
      w.setAttribute('d', 'M' + P(x + Math.cos(a1) * r, y + Math.sin(a1) * r) + ' A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + P(x + Math.cos(a2) * r, y + Math.sin(a2) * r));
      op(w, (1 - p) * Math.min(1, p * 5));
    });
  }
  function dots(sv, n, col, r) { var a = []; for (var i = 0; i < n; i++) a.push(S(sv, 'circle', { r: r || 7, fill: col || '#ffeb3b', stroke: '#f57f17', 'stroke-width': 2 })); return a; }
  /* حرکت نقطه‌ها روی مسیر path (پیام عصبی) */
  function runDots(a, path, u, k, on) {
    var L = path.getTotalLength ? path.getTotalLength() : 0;
    a.forEach(function (d, i) { var p = ((u * (k || .6)) + i / a.length) % 1; if (!L) return; var q = path.getPointAtLength(p * L); d.setAttribute('cx', q.x.toFixed(1)); d.setAttribute('cy', q.y.toFixed(1)); op(d, on == null ? 1 : on); });
  }

  function sim(root, G, w, h, label, maxw) { var hs = G.el('div', 'ol-sim', root); if (maxw) hs.style.maxWidth = maxw + 'px'; return svgEl(hs, w, h, label); }
  function msgBox(root, G) { var m = G.el('div', 'ol-msg', root); m.setAttribute('aria-live', 'polite'); return m; }
  function say(m, ok, t) { m.className = 'ol-msg ' + (ok ? 'ok' : 'no'); m.textContent = t; }
  /* پیدا کردن بخش‌ها روی شکل: parts = {key:[x,y,r]}, Q = [{k, q, ok}] */
  function hunt(root, G, sv, parts, Q, M, cb) {
    var qd = G.el('div', 'ol-h', root); qd.style.fontSize = '19px'; qd.style.textAlign = 'center';
    var msg = msgBox(root, G), i = 0, tries = 0, marks = S(sv, 'g', {});
    Object.keys(parts).forEach(function (k) {
      var p = parts[k], c = S(sv, 'circle', { cx: p[0], cy: p[1], r: p[2] || 26, fill: 'rgba(255,255,255,.01)', stroke: 'rgba(30,60,120,.35)', 'stroke-width': 2, 'stroke-dasharray': '5 5', role: 'button', tabindex: 0, 'aria-label': 'یک بخش از شکل' });
      c.style.cursor = 'pointer';
      var hit = function () {
        if (i >= Q.length) return;
        var ok = k === Q[i].k;
        G.answer({ id: Q[i].k, q: Q[i].q, ans: k, correct: Q[i].k, ok: ok, attempts: tries + 1 });
        if (!ok) { tries++; M.n++; say(msg, false, 'این‌جا نیست؛ دوباره نگاه کن.'); c.setAttribute('stroke', '#e53935'); setTimeout(function () { c.setAttribute('stroke', 'rgba(30,60,120,.35)'); }, 600); return; }
        c.setAttribute('stroke', '#43a047'); c.setAttribute('stroke-dasharray', ''); c.setAttribute('stroke-width', 4);
        var t = F.pill(marks, p[0] + (p[3] || 0), p[1] - (p[2] || 26) - 18 + (p[4] || 0), Q[i].name, { size: 17, fill: '#1b5e20', stroke: '#a5d6a7' }); void t;
        say(msg, true, 'آفرین! ' + Q[i].ok); i++; tries = 0; show();
      };
      c.addEventListener('click', hit); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
    });
    function show() { if (i < Q.length) { qd.textContent = '🔎 ' + FA(i + 1) + ' از ' + FA(Q.length) + ': ' + Q[i].q; return; } qd.textContent = '🎉 همه را پیدا کردی!'; cb(); }
    show();
  }


  function boy(sv, x, y, o) { o = o || {}; o.shirt = o.shirt || '#283593'; o.pants = o.pants || '#1a237e'; return F.kid(sv, x, y, o); }
  function man(sv, x, y, o) { o = o || {}; o.s = o.s || 1.25; o.shirt = o.shirt || '#5d4037'; o.pants = o.pants || '#3e2723'; o.hair = o.hair || '#3e2723'; return F.kid(sv, x, y, o); }

  var RED = '#e53935', YEL = '#fdd835', BLU = '#1e88e5', GRN = '#43a047', SKIN = '#f6c79f', SKIND = '#c98d64', INK = '#263238';
  function rnd(i) { var x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function wave(t, a, f) { return Math.sin(t * (f || 2)) * (a || 1); }

  /* ───── صدا (Web Audio، بدون فایل)؛ دکمهٔ صدای صفحه را رعایت می‌کند ───── */
  var AC = null, lastTick = 0;
  function sfxOn() { try { return localStorage.getItem('hakim.oloom5.sfx') !== '0'; } catch (e) { return true; } }
  function snd(kind, k) {
    if (!sfxOn()) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    if (!AC) return;
    try { if (AC.state === 'suspended') AC.resume(); } catch (e) {}
    var t = AC.currentTime, out = AC.createGain(); out.gain.value = .9; out.connect(AC.destination); k = k || 1;
    function osc(type, f0, f1, d, v, dl) {
      var o = AC.createOscillator(), g = AC.createGain(), t0 = t + (dl || 0); o.type = type; o.frequency.setValueAtTime(f0, t0);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + d);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + .03);
    }
    function noise(d, v, fq, q) {
      var n = AC.createBufferSource(), b = AC.createBuffer(1, Math.max(1, AC.sampleRate * d | 0), AC.sampleRate), a = b.getChannelData(0);
      for (var i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 2);
      n.buffer = b; var f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq || 1200; f.Q.value = q || 1;
      var g = AC.createGain(); g.gain.value = v; n.connect(f); f.connect(g); g.connect(out); n.start(t);
    }
    if (kind === 'tick') { if (t - lastTick < .06) return; lastTick = t; osc('square', 1700 * k, 0, .025, .025); }
    else if (kind === 'pop') osc('sine', 500, 1000, .12, .13);
    else if (kind === 'thud') { osc('sine', 150, 55, .2, .3); noise(.09, .2, 380); }
    else if (kind === 'clank') { osc('triangle', 820, 600, .18, .09); osc('sine', 1650, 0, .12, .04); noise(.05, .2, 3000, 4); }
    else if (kind === 'crack') { noise(.3, .55, 2000, .7); osc('sawtooth', 320, 70, .22, .06); }
    else if (kind === 'chop') { noise(.14, .4, 1700, 1.2); osc('sine', 240, 110, .12, .1); }
    else if (kind === 'ding') { osc('sine', 880, 0, .55, .12); osc('sine', 1320, 0, .4, .06, .06); }
    else if (kind === 'whoosh') noise(.4, .22, 800, .6);
    else if (kind === 'splash') { noise(.45, .3, 650, .8); osc('sine', 380, 900, .14, .04); }
    else if (kind === 'drip') osc('sine', 1200, 500, .09, .06);
    else if (kind === 'squeak') osc('triangle', 900 * k, 1250 * k, .07, .035);
    else if (kind === 'twist') { noise(.06, .25, 2600, 3); osc('square', 300, 0, .03, .02); }
  }

  /* ───── کشیدن روی شکل: مختصات اشاره‌گر در دستگاه svg ───── */
  function svgPt(sv, e) { var p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = sv.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  function dragOn(sv, el, h) {
    el.style.cursor = 'grab'; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {}
      el.style.cursor = 'grabbing'; h.start && h.start(svgPt(sv, e));
      function mv(ev) { h.move && h.move(svgPt(sv, ev)); }
      function up() { el.style.cursor = 'grab'; el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); h.end && h.end(); }
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }
  /* دکمه‌ای که تا وقتی نگهش داری کار می‌کند (موس، لمس، Space/Enter) ← {el, down} */
  function holdBtn(parent, G, txt, cls) {
    var b = G.el('button', 'ol-btn ' + (cls || ''), parent, txt), st = { el: b, down: false }; b.type = 'button'; b.style.touchAction = 'none'; b.style.userSelect = 'none';
    function on(e) { if (b.disabled) return; if (e && e.preventDefault) e.preventDefault(); st.down = true; b.classList.add('on'); b.style.filter = 'brightness(.85)'; b.style.transform = 'scale(.97)'; }
    function off() { st.down = false; b.classList.remove('on'); b.style.filter = ''; b.style.transform = ''; }
    b.addEventListener('pointerdown', function (e) { try { b.setPointerCapture(e.pointerId); } catch (_) {} on(e); });
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); b.addEventListener('blur', off);
    b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') on(e); });
    b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') off(); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    return st;
  }
  function row(root, G) { return G.el('div', 'ol-center', root); }
  function mkBtn(parent, G, txt, fn, cls) { var b = G.el('button', 'ol-btn ' + (cls || ''), parent, txt); b.type = 'button'; b.onclick = fn; return b; }

  /* ───── ذرّه‌ها ─────
     fixedBurst: برای فیلم (وابسته به زمان؛ با جلو و عقب رفتن فیلم درست می‌ماند) ← set(dt)
     liveBurst: برای بازی‌ها (با هر رویداد چند ذرّهٔ تازه) ← emit(x,y,n,o) و step(dt) */
  function fixedBurst(parent, n, o) {
    o = o || {}; var g = S(parent, 'g', {}), P = [];
    for (var i = 0; i < n; i++) {
      var a = (o.ang != null ? o.ang : -Math.PI / 2) + (rnd(i + (o.seed || 0)) - .5) * (o.spread != null ? o.spread : 2.4), v = (o.v || 220) * (.45 + rnd(i * 3.1 + (o.seed || 0)) * .8);
      var col = o.cols ? o.cols[i % o.cols.length] : (o.col || '#8d6e63');
      var e = o.rect ? S(g, 'rect', { x: -(o.w || 8) / 2, y: -(o.h || 5) / 2, width: o.w || 8, height: o.h || 5, rx: 1.5, fill: col }) : S(g, 'circle', { r: (o.r || 4) * (.6 + rnd(i * 7.7) * .7), fill: col });
      P.push({ e: e, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: (rnd(i * 5.3) - .5) * 700 });
    }
    return { g: g, set: function (dt, x, y) {
      var life = o.life || 1.1;
      P.forEach(function (p, i) {
        var d = dt - (o.stagger || 0) * i / n;
        if (d < 0 || d > life) { p.e.setAttribute('opacity', 0); return; }
        var px = x + p.vx * d, py = y + p.vy * d + .5 * (o.g == null ? 650 : o.g) * d * d;
        p.e.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' + (p.vr * d).toFixed(0) + ')');
        p.e.setAttribute('opacity', Math.min(1, (1 - d / life) * 2.2).toFixed(2));
      });
    } };
  }
  function liveBurst(parent) {
    var g = S(parent, 'g', {}), P = [];
    return { g: g,
      emit: function (x, y, n, o) {
        o = o || {};
        for (var i = 0; i < n; i++) {
          var a = (o.ang != null ? o.ang : -Math.PI / 2) + (Math.random() - .5) * (o.spread != null ? o.spread : 2.4), v = (o.v || 220) * (.45 + Math.random() * .8);
          var col = o.cols ? o.cols[i % o.cols.length] : (o.col || '#8d6e63');
          var e = o.rect ? S(g, 'rect', { x: -(o.w || 8) / 2, y: -(o.h || 5) / 2, width: o.w || 8, height: o.h || 5, rx: 1.5, fill: col }) : S(g, 'circle', { r: (o.r || 4) * (.6 + Math.random() * .7), fill: col });
          P.push({ e: e, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: (Math.random() - .5) * 700, r: 0, life: 0, max: o.life || 1.1, gy: o.g == null ? 650 : o.g });
        }
      },
      step: function (dt) {
        dt = Math.min(dt, .05);
        for (var i = P.length - 1; i >= 0; i--) {
          var p = P[i]; p.life += dt; p.vy += p.gy * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
          var a = 1 - p.life / p.max; if (a <= 0) { p.e.remove(); P.splice(i, 1); continue; }
          p.e.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + p.r.toFixed(0) + ')'); p.e.setAttribute('opacity', Math.min(1, a * 2.2).toFixed(2));
        }
      } };
  }
  /* حلقهٔ بازی با dt (ثانیه) */
  function tick(sv, f) { var last = null; loop(sv, function (t) { var dt = last == null ? 0 : t - last; last = t; f(t, Math.min(dt, .06)); }); }

  /* ───── بازوی دو تکّه که دست را به نقطهٔ هدف می‌رساند (IK) ───── */
  function ikArm(parent, col, L1, L2, w) {
    var u = S(parent, 'path', { stroke: col, 'stroke-width': w || 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
    var h = S(parent, 'circle', { r: (w || 13) * .62, fill: SKIN, stroke: SKIND, 'stroke-width': 1.5 });
    return { set: function (sx, sy, tx, ty, bend) {
      var dx = tx - sx, dy = ty - sy, d = Math.max(4, Math.min(Math.hypot(dx, dy), L1 + L2 - .5)), a = Math.atan2(dy, dx);
      var c = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))) * (bend == null ? 1 : bend);
      var ex = sx + Math.cos(a + c) * L1, ey = sy + Math.sin(a + c) * L1, hx = sx + Math.cos(a) * d, hy = sy + Math.sin(a) * d;
      u.setAttribute('d', 'M' + P(sx, sy) + ' L' + P(ex, ey) + ' L' + P(hx, hy)); h.setAttribute('cx', hx.toFixed(1)); h.setAttribute('cy', hy.toFixed(1));
      return [hx, hy];
    } };
  }

  /* ═════════ آدمک مفصل‌دار (نیم‌رخ): راه رفتن، خم شدن، دست‌ها به هدف ═════════
     person(parent, sv, o) o = {s, dir(1 راست/-1 چپ), shirt, pants, hair, helmet, beard, kid}
     set({x, y(زمینِ زیر پا), lean(درجه، رو به جلو +), walk(فاز رادیان یا null), stride, slope(dy/dx زمین), hands:[[x,y],[x,y]], look, talk, t}) */
  function ik2(sx, sy, tx, ty, L1, L2, bend) {
    var dx = tx - sx, dy = ty - sy, d = Math.max(2, Math.min(Math.hypot(dx, dy), L1 + L2 - .3)), a = Math.atan2(dy, dx);
    var c = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))) * bend;
    return [sx + Math.cos(a + c) * L1, sy + Math.sin(a + c) * L1, sx + Math.cos(a) * d, sy + Math.sin(a) * d];
  }
  function person(parent, sv, o) {
    o = o || {}; var s = o.s || 1, d = o.dir || 1, kidk = o.kid ? 1 : 0;
    var TH = (kidk ? 27 : 34) * s, SN = (kidk ? 27 : 34) * s, SH = kidk ? 44 : 56, UA = (kidk ? 24 : 29) * s, FA2 = (kidk ? 24 : 29) * s, HR = kidk ? 24 : 21;
    var shirt = o.shirt || '#1e88e5', pants = o.pants || '#37474f', skin = F.grad(sv, [['#ffe0c2', 0], ['#f3bf94', 1]], { radial: 1, cx: '45%', cy: '35%', r: '75%' });
    var root = S(parent, 'g', {}), sh = S(root, 'ellipse', { rx: 26 * s, ry: 5 * s, fill: 'rgba(0,0,0,.16)' });
    function limb(col, w) { return S(root, 'path', { stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }); }
    var legB = limb(F.grad(sv, [[pants, 0], [pants, 1]]), 15 * s), shoeB = S(root, 'path', { fill: '#3e2723' });
    var armB = limb(shirt, 12 * s), handB = S(root, 'circle', { r: 6.5 * s, fill: '#efb98c' });
    var body = S(root, 'g', {});
    S(body, 'path', { d: 'M-15 2 Q-18 -' + (SH * .55) + ' -13 -' + (SH - 2) + ' Q0 -' + (SH + 8) + ' 13 -' + (SH - 2) + ' Q18 -' + (SH * .55) + ' 15 2 Z', fill: shirt, stroke: 'rgba(0,0,0,.18)', 'stroke-width': 1.5 });
    S(body, 'path', { d: 'M-15 -6 H15', stroke: 'rgba(0,0,0,.25)', 'stroke-width': 4 });
    if (o.vest) { S(body, 'path', { d: 'M-15 -8 L-13 -' + (SH - 4) + ' L-4 -' + (SH - 2) + ' L-4 -8 Z M15 -8 L13 -' + (SH - 4) + ' L4 -' + (SH - 2) + ' L4 -8 Z', fill: o.vest, opacity: .95 }); S(body, 'path', { d: 'M-14 -' + (SH * .45) + ' H-4 M4 -' + (SH * .45) + ' H14', stroke: '#e0e0e0', 'stroke-width': 3 }); }
    var head = S(body, 'g', { transform: 'translate(0 -' + (SH + HR - 1) + ')' });
    S(head, 'rect', { x: -5, y: HR - 8, width: 10, height: 12, fill: '#efb98c' });
    S(head, 'circle', { r: HR, fill: skin, stroke: 'rgba(150,90,50,.35)', 'stroke-width': 1.2 });
    S(head, 'path', { d: 'M' + (HR * .95) + ' ' + (-HR * .05) + ' q5 4 0 7', fill: '#efb98c', stroke: 'rgba(150,90,50,.5)', 'stroke-width': 1.2 });   /* بینی */
    S(head, 'ellipse', { cx: -HR * .2, cy: 0, rx: 4, ry: 5.5, fill: '#efb98c', stroke: 'rgba(150,90,50,.5)', 'stroke-width': 1.2 });   /* گوش */
    if (!o.helmet) S(head, 'path', { d: 'M' + (-HR) + ' 2 Q' + (-HR - 3) + ' ' + (-HR - 6) + ' 2 ' + (-HR - 3) + ' Q' + (HR + 4) + ' ' + (-HR - 2) + ' ' + (HR * .9) + ' ' + (-HR * .38) + ' Q' + (HR * .2) + ' ' + (-HR * .62) + ' ' + (-HR * .45) + ' ' + (-HR * .35) + ' Q' + (-HR * .55) + ' ' + (-HR * .05) + ' ' + (-HR * .6) + ' 6 Z', fill: o.hair || '#3e2723' });
    else { S(head, 'path', { d: 'M' + (-HR - 2) + ' ' + (-HR * .25) + ' Q' + (-HR) + ' ' + (-HR - 9) + ' 2 ' + (-HR - 9) + ' Q' + (HR + 2) + ' ' + (-HR - 9) + ' ' + (HR + 1) + ' ' + (-HR * .25) + ' Z', fill: o.helmet, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1.5 }); S(head, 'path', { d: 'M' + (-HR - 4) + ' ' + (-HR * .25) + ' H' + (HR + 11), stroke: o.helmet, 'stroke-width': 5, 'stroke-linecap': 'round' }); S(head, 'path', { d: 'M-3 ' + (-HR - 8) + ' V' + (-HR * .3), stroke: 'rgba(255,255,255,.45)', 'stroke-width': 4 }); }
    if (o.beard) S(head, 'path', { d: 'M' + (-HR * .35) + ' ' + (HR * .25) + ' Q' + (-HR * .1) + ' ' + (HR * 1.05) + ' ' + (HR * .55) + ' ' + (HR * .82) + ' Q' + (HR * .95) + ' ' + (HR * .5) + ' ' + (HR * .92) + ' ' + (HR * .25) + ' Q' + (HR * .5) + ' ' + (HR * .45) + ' ' + (-HR * .35) + ' ' + (HR * .25) + ' Z', fill: o.beard });
    var eye = S(head, 'ellipse', { cx: HR * .5, cy: -HR * .12, rx: 2.8, ry: 3.6, fill: '#2b1a10' });
    S(head, 'path', { d: 'M' + (HR * .3) + ' ' + (-HR * .38) + ' q6 -3 11 0', stroke: o.hair || '#3e2723', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' });
    S(head, 'circle', { cx: HR * .45, cy: HR * .35, r: 4, fill: '#ff8a80', opacity: .4 });
    var mouth = S(head, 'path', { stroke: '#8d2a1f', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' });
    var legF = limb(pants, 15 * s), shoeF = S(root, 'path', { fill: '#4e342e' });
    var armF = limb(shirt, 12 * s), handF = S(root, 'circle', { r: 6.5 * s, fill: SKIN, stroke: SKIND, 'stroke-width': 1 });
    if (o.glove) { handB.setAttribute('fill', o.glove); handF.setAttribute('fill', o.glove); handF.setAttribute('stroke', shade(o.glove, -.3)); }
    function shoe(el, x, y, ang) { var c = Math.cos(ang), sn = Math.sin(ang), L = 13 * s, B = 6 * s; el.setAttribute('d', 'M' + P(x - c * 5 * s, y - sn * 5 * s - 6 * s) + ' L' + P(x + c * L + sn * 0, y + sn * L - 4 * s) + ' Q' + P(x + c * (L + 5 * s), y + sn * (L + 5 * s)) + ' ' + P(x + c * L, y + sn * L + 1) + ' L' + P(x - c * B, y - sn * B + 1) + ' Z'); }
    var api = { g: root, set: function (st) {
      var x = st.x, y = st.y, sl = st.slope || 0, lean = (st.lean || 0), stride = (st.stride == null ? 26 : st.stride) * s, t = st.t || 0;
      function gy(px) { return y + (px - x) * sl; }
      var bob = st.walk != null ? Math.abs(Math.cos(st.walk)) * 2.5 * s : Math.sin(t * 2) * .8, hipx = x - d * Math.sin(lean * Math.PI / 180) * 6 * s, hipy = y - (TH + SN) * .96 + bob - (st.crouch || 0) * s;
      var feet = [0, 1].map(function (i) {
        if (st.feet) return st.feet[i];
        if (st.walk == null) { var fx0 = x + d * (i ? 7 : -7) * s; return [fx0, gy(fx0)]; }
        var ph = st.walk + i * Math.PI, fx = x + d * Math.cos(ph) * stride / 2; return [fx, gy(fx) - Math.max(0, Math.sin(ph)) * 9 * s];
      });
      [[legB, shoeB, feet[1]], [legF, shoeF, feet[0]]].forEach(function (q) { var k = ik2(hipx, hipy, q[2][0], q[2][1] - 3 * s, TH, SN, -d); q[0].setAttribute('d', 'M' + P(hipx, hipy) + ' L' + P(k[0], k[1]) + ' L' + P(k[2], k[3])); shoe(q[1], k[2], k[3] + 3 * s, d > 0 ? Math.atan(sl) : Math.PI + Math.atan(sl)); });
      var la = lean * Math.PI / 180, shx = hipx + d * Math.sin(la) * SH * s * .9, shy = hipy - Math.cos(la) * SH * s * .9;
      body.setAttribute('transform', 'translate(' + P(hipx, hipy) + ') scale(' + (d * s).toFixed(3) + ' ' + s.toFixed(3) + ') rotate(' + lean.toFixed(1) + ')');
      head.setAttribute('transform', 'translate(0 -' + (SH + HR - 1) + ') rotate(' + ((st.look || 0) - lean * .4).toFixed(1) + ')');
      var bl = ((t * .31 + (o.ph || 0)) % 1) < .05 ? .15 : 1; eye.setAttribute('ry', (3.6 * bl).toFixed(2));
      var op2 = st.talk ? (.5 + .5 * Math.sin(t * 15)) * 5 : 0, sm = st.strain ? -2 : 4;
      mouth.setAttribute('d', 'M' + (HR * .25) + ' ' + (HR * .42) + ' Q' + (HR * .5) + ' ' + (HR * .42 + sm + op2) + ' ' + (HR * .8) + ' ' + (HR * .36));
      var hands = st.hands || [0, 1].map(function (i) { var sw = st.walk != null ? Math.sin(st.walk + i * Math.PI) * .45 : 0; return [shx + d * Math.sin(sw) * (UA + FA2) * .9 + d * 4 * s, shy + Math.cos(sw) * (UA + FA2) * .93]; });
      [[armB, handB, hands[1], -3], [armF, handF, hands[0], 3]].forEach(function (q) { var sx = shx - d * q[3] * s, k = ik2(sx, shy + 4 * s, q[2][0], q[2][1], UA, FA2, d); q[0].setAttribute('d', 'M' + P(sx, shy + 4 * s) + ' L' + P(k[0], k[1]) + ' L' + P(k[2], k[3])); q[1].setAttribute('cx', k[2].toFixed(1)); q[1].setAttribute('cy', k[3].toFixed(1)); });
      sh.setAttribute('cx', x.toFixed(1)); sh.setAttribute('cy', (y + 2).toFixed(1));
      return { sh: [shx, shy], hip: [hipx, hipy] };
    } };
    api.set({ x: 0, y: 0 });
    return api;
  }


  /* ═════════ صحنهٔ بیرون ═════════ */
  function outdoor(sv, gy, o) {
    o = o || {};
    skyRect(sv, o.top || '#81d4fa', o.bot || '#e1f5fe');
    var sun = o.sun === false ? null : F.sun(sv, o.sx || 80, o.sy || 70, 30, { face: false });
    var cl1 = F.cloud(sv, 0, 0, .45), cl2 = F.cloud(sv, 0, 0, .32);
    S(sv, 'path', { d: 'M0 ' + (gy - 40) + ' Q140 ' + (gy - 95) + ' 300 ' + (gy - 45) + ' T620 ' + (gy - 55) + ' T760 ' + (gy - 50) + ' V' + gy + ' H0 Z', fill: '#c5e1a5', opacity: .8 });
    ground(sv, gy, o.g1 || '#d7b98a', o.g2 || '#a98559');
    for (var i = 0; i < 26; i++) S(sv, 'circle', { cx: (i * 173) % 760, cy: gy + 10 + (i * 41) % (528 - gy - 14), r: 1.5 + (i % 3), fill: 'rgba(90,60,30,.25)' });
    return function (t) { if (sun) sun.set(t); cl1.setAttribute('transform', 'translate(' + ((t * 9 + 520) % 900 - 70).toFixed(1) + ' 80) scale(.45)'); cl2.setAttribute('transform', 'translate(' + ((t * 6 + 120) % 900 - 70).toFixed(1) + ' 140) scale(.32)'); };
  }
  function sweat(parent) { var a = [0, 1, 2].map(function () { return S(parent, 'path', { d: 'M0 -7 Q5 0 0 4 Q-5 0 0 -7 Z', fill: '#4fc3f7', stroke: '#0288d1', 'stroke-width': 1 }); }); return function (x, y, t, on) { a.forEach(function (e, i) { var p = (t * 1.2 + i / 3) % 1; tr(e, x + (i - 1) * 12 + p * 6 * (i - 1), y + p * 26); op(e, on * (1 - p)); }); }; }


  function clear(sv) { while (sv.firstChild) sv.removeChild(sv.firstChild); }
  function table(root, G, head, rows) {
    var t = G.el('table', 'ol-tbl', root), h = '<thead><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) { h += '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; });
    t.innerHTML = h + '</tbody>'; t.style.margin = '8px auto'; t.style.maxWidth = '100%';
    return { set: function (r, c, v) { var td = t.querySelectorAll('tbody tr')[r].children[c]; td.textContent = v; td.style.background = '#e8f5e9'; td.style.fontWeight = '900'; } };
  }
  function para(root, G, h) { return G.el('p', 'ol-p', root, h); }

  /* ═════════════ ابزار طراحی درس ۱۰: سنگ، خاک، لیوان، گلدان، گیاه، کوه، باران ═════════════ */
  var CLAY = '#c27a4a', SAND = '#e6c98a', GARD = '#5b4030', HUMUS = '#3b2a1f', WATER = '#64b5f6', MUD = '#9c7a5b', ICE = '#e1f5fe';
  var SOILS = [
    { k: 'clay', name: 'خاک رس', col: CLAY, dark: '#8d4f2c', fine: 1.2, settle: 60, pass: [10, 15, 20], icon: '🟤' },
    { k: 'sand', name: 'ماسه', col: SAND, dark: '#b8955a', fine: 4.2, settle: 2, pass: [70, 80, 85], icon: '🟡' },
    { k: 'gard', name: 'خاک باغچه', col: GARD, dark: '#3a271b', fine: 2.4, settle: 12, pass: [40, 50, 60], icon: '🟫' }
  ];
  function shade(c, k) {   /* k>0 روشن‌تر، k<0 تیره‌تر */
    var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(x) { return Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k)))); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function mix(a, b, p) {
    var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    function ch(s) { return Math.round(lerp((A >> s) & 255, (B >> s) & 255, cl(p))); }
    return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
  }
  function smooth(pts) {   /* مسیر بستهٔ نرم از میان نقطه‌ها */
    var n = pts.length, m = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    var d = 'M' + P.apply(null, m(pts[n - 1], pts[0]));
    for (var i = 0; i < n; i++) { var q = m(pts[i], pts[(i + 1) % n]); d += ' Q' + P(pts[i][0], pts[i][1]) + ' ' + P(q[0], q[1]); }
    return d + ' Z';
  }
  function rockPts(r, seed, n, sq) {
    n = n || 9; sq = sq || .82; var a = [];
    for (var i = 0; i < n; i++) { var an = i / n * Math.PI * 2 + (rnd(seed * 7 + i) - .5) * .5, rr = r * (.74 + rnd(seed * 3 + i * 1.7) * .36); a.push([Math.cos(an) * rr, Math.sin(an) * rr * sq]); }
    return a;
  }
  /* سنگ نامنظم با سایه‌روشن؛ مبدأ: وسط */
  function rockG(parent, sv, r, o) {
    o = o || {}; var col = o.col || '#9e9e9e', seed = o.seed || 1, g = S(parent, 'g', {});
    var pts = rockPts(r, seed, o.n || 9, o.sq), d = o.sharp ? 'M' + pts.map(function (p) { return P(p[0], p[1]); }).join(' L') + ' Z' : smooth(pts);
    S(g, 'path', { d: d, fill: F.grad(sv, [[shade(col, .38), 0], [col, .5], [shade(col, -.32), 1]], { x2: 1, y2: 1 }), stroke: shade(col, -.45), 'stroke-width': Math.max(1.2, r * .06), 'stroke-linejoin': 'round' });
    if (r > 14) for (var i = 0; i < (o.spk == null ? 4 : o.spk); i++) S(g, 'circle', { cx: (rnd(seed + i * 9.1) - .5) * r * .9, cy: (rnd(seed + i * 4.7) - .5) * r * .7, r: Math.max(1, r * .06 * (.6 + rnd(seed + i))), fill: shade(col, i % 2 ? -.25 : .3), opacity: .8 });
    if (o.crack) S(g, 'path', { d: 'M' + P(-r * .1, -r * .7) + ' L' + P(r * .05, -r * .25) + ' L' + P(-r * .08, r * .1) + ' L' + P(r * .06, r * .45), stroke: shade(col, -.55), 'stroke-width': Math.max(1.5, r * .05), fill: 'none', 'stroke-linecap': 'round' });
    return g;
  }
  /* ذرّه‌های ریز (دانه‌های خاک) در یک مستطیل */
  function grains(parent, n, x, y, w, h, cols, r0, r1, seed) {
    var g = S(parent, 'g', {});
    for (var i = 0; i < n; i++) S(g, 'circle', { cx: (x + rnd(seed + i * 1.31) * w).toFixed(1), cy: (y + rnd(seed + i * 2.17 + 5) * h).toFixed(1), r: (r0 + rnd(seed + i * .77) * (r1 - r0)).toFixed(1), fill: cols[i % cols.length] });
    return g;
  }
  function clipD(sv, d) { var id = F.id('c'), cp = S(F.defs(sv), 'clipPath', { id: id }); S(cp, 'path', { d: d }); return 'url(#' + id + ')'; }
  /* تپّهٔ خاک روی زمین؛ مبدأ: وسطِ پایین */
  function pileG(parent, sv, w, h, soil, seed) {
    var g = S(parent, 'g', {}), d = 'M' + (-w / 2) + ' 0 Q' + (-w * .32) + ' ' + (-h * .9) + ' 0 ' + (-h) + ' Q' + (w * .32) + ' ' + (-h * .9) + ' ' + (w / 2) + ' 0 Z';
    S(g, 'ellipse', { cx: 0, cy: 2, rx: w * .55, ry: 6, fill: 'rgba(0,0,0,.15)' });
    S(g, 'path', { d: d, fill: F.grad(sv, [[shade(soil.col, .2), 0], [soil.col, .6], [soil.dark, 1]]) });
    var gg = S(g, 'g', { 'clip-path': clipD(sv, d) });
    grains(gg, Math.round(w * h / (soil.fine * soil.fine * 9)), -w / 2, -h, w, h, [shade(soil.col, .3), soil.dark, shade(soil.col, -.15)], soil.fine * .45, soil.fine, seed || 3);
    if (soil.k === 'gard') for (var i = 0; i < 6; i++) S(gg, 'path', { d: 'M' + P((rnd(i + 40) - .5) * w * .6, -rnd(i + 50) * h * .7 - 4) + ' l' + P(8 + rnd(i) * 6, -3), stroke: i % 2 ? '#8d6e63' : '#689f38', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
    return g;
  }
  /* لیوان پلاستیکی شفّاف؛ مبدأ: وسطِ کف. inner: گروه بریده‌شده به شکل درون لیوان */
  function cupG(parent, sv, w, h, o) {
    o = o || {}; var bw = w * .74, g = S(parent, 'g', {}), d = 'M' + P(-w / 2, -h) + ' L' + P(w / 2, -h) + ' L' + P(bw / 2, 0) + ' L' + P(-bw / 2, 0) + ' Z';
    S(g, 'path', { d: d, fill: 'rgba(225,245,254,.35)' });
    var inner = S(g, 'g', { 'clip-path': clipD(sv, d) });
    S(g, 'path', { d: d, fill: 'none', stroke: o.stroke || '#90a4ae', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    S(g, 'path', { d: 'M' + P(-w / 2 + 8, -h + 10) + ' L' + P(-bw / 2 + 7, -10), stroke: 'rgba(255,255,255,.75)', 'stroke-width': 5, 'stroke-linecap': 'round' });
    S(g, 'ellipse', { cx: 0, cy: -h, rx: w / 2, ry: 5, fill: 'none', stroke: o.stroke || '#90a4ae', 'stroke-width': 2.5 });
    return { g: g, inner: inner, w: w, h: h, bw: bw, xAt: function (y) { return lerp(bw / 2, w / 2, -y / h); } };
  }
  /* گلدان سفالی با نمای برش (درونش پیداست)؛ مبدأ: وسطِ کف */
  function potG(parent, sv, w, h) {
    var bw = w * .7, g = S(parent, 'g', {}), d = 'M' + P(-w / 2, -h) + ' L' + P(w / 2, -h) + ' L' + P(bw / 2, 0) + ' L' + P(-bw / 2, 0) + ' Z';
    S(g, 'ellipse', { cx: 0, cy: 4, rx: w * .5, ry: 7, fill: 'rgba(0,0,0,.16)' });
    S(g, 'path', { d: d, fill: '#efe2d0' });
    var inner = S(g, 'g', { 'clip-path': clipD(sv, d) });
    var wall = F.grad(sv, [['#e57c4f', 0], ['#bf5b30', 1]], { x2: 1, y2: 0 });
    S(g, 'path', { d: 'M' + P(-w / 2, -h) + ' L' + P(-bw / 2, 0) + ' L' + P(-bw / 2 + 12, 0) + ' L' + P(-w / 2 + 12, -h) + ' Z', fill: wall });
    S(g, 'path', { d: 'M' + P(w / 2, -h) + ' L' + P(bw / 2, 0) + ' L' + P(bw / 2 - 12, 0) + ' L' + P(w / 2 - 12, -h) + ' Z', fill: wall });
    S(g, 'path', { d: 'M' + P(-bw / 2, 0) + ' H' + (bw / 2), stroke: '#a84e28', 'stroke-width': 8 });
    S(g, 'rect', { x: -w / 2 - 8, y: -h - 16, width: w + 16, height: 20, rx: 5, fill: F.grad(sv, [['#ef8a5c', 0], ['#c4602f', 1]]) });
    return { g: g, inner: inner, w: w, h: h, bw: bw, xAt: function (y) { return lerp(bw / 2, w / 2, -y / h) - 12; } };
  }
  /* برگ؛ مبدأ: دم برگ، رو به بالا */
  function leafD(L, W) { return 'M0 0 Q' + P(W, -L * .35) + ' 0 ' + (-L) + ' Q' + P(-W, -L * .35) + ' 0 0 Z'; }
  function leafG(parent, col, L, W) { var g = S(parent, 'g', {}); S(g, 'path', { d: leafD(L, W || L * .45), fill: col, stroke: shade(col, -.35), 'stroke-width': 1.4 }); S(g, 'path', { d: 'M0 0 V' + (-L * .85), stroke: shade(col, -.3), 'stroke-width': 1.2 }); return g; }
  /* گیاه لوبیا با ریشه: set(grow 0..1, x, ySoil, o{sway, root(0..1), wilt, yellow}) */
  var ROOTS = ['M0 0 C4 30 -6 62 2 96 S-4 136 0 154', 'M1 20 C18 28 32 42 44 70', 'M-1 28 C-22 38 -36 56 -44 86', 'M2 58 C22 68 32 88 40 118', 'M-2 70 C-20 84 -30 102 -40 132', 'M0 100 C14 110 20 126 26 146', 'M24 40 C34 52 30 66 38 80', 'M-26 52 C-34 64 -30 78 -36 94'];
  function beanG(parent, sv, o) {
    o = o || {}; var g = S(parent, 'g', {}), rg = S(g, 'g', {}), roots = ROOTS.map(function (d, i) { return S(rg, 'path', { d: d, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, stroke: '#f3e5c8', 'stroke-width': i ? 2.6 : 4.2, fill: 'none', 'stroke-linecap': 'round' }); });
    var seed = S(g, 'ellipse', { rx: 9, ry: 6, fill: '#f5f0e6', stroke: '#c8b89a', 'stroke-width': 1.5 });
    var stem = S(g, 'path', { stroke: '#7cb342', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
    var lv = [0, 1, 2, 3, 4, 5].map(function (i) { return leafG(g, i < 2 ? '#9ccc65' : '#66bb6a', i < 2 ? 22 : 30 + (i % 2) * 4); });
    return { g: g, roots: rg, set: function (k, x, y, p) {
      p = p || {}; var sw = p.sway || 0, wilt = p.wilt || 0, yel = p.yellow || 0, rk = p.root == null ? k : p.root;
      rg.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + (p.rs || 1) + ')');
      roots.forEach(function (r, i) { var q = cl(rk * 1.6 - (i ? .15 + i * .09 : 0)); r.setAttribute('stroke-dashoffset', (1 - q).toFixed(3)); });
      var sk = cl((k - .12) / .88), H = 150 * sk * (p.hs || 1), bend = wilt * 50 + sw;
      tr(seed, x, y - 4); op(seed, 1 - cl((k - .25) * 4));
      var tx = x + bend, ty = y - H + wilt * H * .35;
      stem.setAttribute('d', sk > 0 ? 'M' + P(x, y) + ' Q' + P(x + sw * .3, y - H * .6) + ' ' + P(tx, ty) : 'M0 0');
      stem.setAttribute('stroke', mix('#7cb342', '#c0ca33', yel));
      lv.forEach(function (l, i) {
        var at = i < 2 ? 0.3 : .45 + (i - 2) * .14, q = cl((sk - at) * 5), f = i < 2 ? .55 : .72 + (i - 2) * .09;
        var lx = lerp(x, tx, f * f), ly = lerp(y, ty, f) , side = i % 2 ? 1 : -1;
        if (i < 2) { lx = lerp(x, tx, .5); ly = y - H * .5; }
        l.setAttribute('transform', 'translate(' + P(lx, ly) + ') rotate(' + (side * (55 + wilt * 60) + sw * .4) + ') scale(' + Math.max(.001, q).toFixed(3) + ')');
        l.firstChild.setAttribute('fill', mix(i < 2 ? '#9ccc65' : '#66bb6a', '#d4c45a', yel));
      });
      return [tx, ty];
    } };
  }
  /* درخت ساده؛ مبدأ: پای تنه. set(sway, scale) */
  function treeG(parent, sv, o) {
    o = o || {}; var g = S(parent, 'g', {}), s = o.s || 1;
    S(g, 'ellipse', { cx: 0, cy: 3, rx: 40, ry: 7, fill: 'rgba(0,0,0,.14)' });
    S(g, 'path', { d: 'M-8 0 Q-5 -40 -9 -80 L9 -80 Q5 -40 8 0 Z', fill: F.grad(sv, [['#8d6e63', 0], ['#5d4037', 1]], { x2: 1, y2: 0 }) });
    var top = S(g, 'g', {}), cols = o.cols || ['#66bb6a', '#43a047', '#81c784'];
    [[0, -110, 44], [-30, -92, 30], [30, -94, 32], [-14, -132, 30], [18, -128, 28]].forEach(function (c, i) { S(top, 'circle', { cx: c[0], cy: c[1], r: c[2], fill: cols[i % cols.length] }); });
    if (o.fruit) for (var i = 0; i < 5; i++) S(top, 'circle', { cx: -26 + i * 13, cy: -100 - (i % 2) * 22, r: 5, fill: o.fruit });
    return { g: g, set: function (x, y, sw, sc) { var k = (sc == null ? 1 : sc) * s; g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + Math.max(.001, k).toFixed(3) + ')'); top.setAttribute('transform', 'rotate(' + (sw || 0).toFixed(2) + ' 0 -80)'); } };
  }
  function tuft(parent, x, y, s, col) { return S(parent, 'path', { d: 'M' + P(x - 8 * s, y) + ' q' + P(2 * s, -14 * s) + ' ' + P(4 * s, -16 * s) + ' M' + P(x, y) + ' q0 ' + (-18 * s) + ' ' + (-2 * s) + ' ' + (-22 * s) + ' M' + P(x + 8 * s, y) + ' q' + P(-2 * s, -12 * s) + ' ' + P(-6 * s, -15 * s), stroke: col || '#558b2f', 'stroke-width': 2.6 * s, fill: 'none', 'stroke-linecap': 'round' }); }
  /* کوهستان (مثل دماوند): آسمان، کوه برفی، تپّه‌ها؛ ← به‌روزرسانی ابرها */
  function mountains(sv, gy, o) {
    o = o || {};
    var sky = skyRect(sv, o.top || '#81d4fa', o.bot || '#e3f2fd');
    var sun = o.sun === false ? null : F.sun(sv, o.sx || 660, o.sy || 70, 28, { face: false });
    S(sv, 'path', { d: 'M120 ' + gy + ' L330 120 Q360 104 392 122 L620 ' + gy + ' Z', fill: F.grad(sv, [['#90a4ae', 0], ['#607d8b', 1]]) });
    S(sv, 'path', { d: 'M296 162 L330 120 Q360 104 392 122 L430 168 Q412 160 398 172 Q382 156 366 170 Q350 158 334 174 Q318 160 296 162 Z', fill: '#fafafa' });
    S(sv, 'path', { d: 'M-20 ' + gy + ' L110 200 L210 ' + (gy - 40) + ' Z', fill: '#78909c', opacity: .85 });
    S(sv, 'path', { d: 'M520 ' + gy + ' L660 210 L800 ' + gy + ' Z', fill: '#78909c', opacity: .8 });
    S(sv, 'path', { d: 'M0 ' + (gy - 30) + ' Q160 ' + (gy - 80) + ' 360 ' + (gy - 36) + ' T760 ' + (gy - 50) + ' V' + gy + ' H0 Z', fill: o.hill || '#9ccc65' });
    ground(sv, gy, o.g1 || '#a1887f', o.g2 || '#795548');
    var c1 = F.cloud(sv, 0, 0, .4), c2 = F.cloud(sv, 0, 0, .3);
    return { sky: sky, sun: sun, set: function (t) { if (sun) sun.set(t); c1.setAttribute('transform', 'translate(' + ((t * 8 + 500) % 900 - 70).toFixed(1) + ' 70) scale(.4)'); c2.setAttribute('transform', 'translate(' + ((t * 5 + 100) % 900 - 70).toFixed(1) + ' 120) scale(.3)'); } };
  }
  /* باران: set(t, شدت 0..1) در جعبهٔ [x,y,w,h] */
  function rainG(parent, n, box, col) {
    var g = S(parent, 'g', {}), a = [];
    for (var i = 0; i < n; i++) a.push({ e: S(g, 'path', { d: 'M0 0 l-3 12', stroke: col || '#4fc3f7', 'stroke-width': 2.2, 'stroke-linecap': 'round' }), x: rnd(i * 3.3) * box[2], ph: rnd(i * 1.9), sp: .7 + rnd(i * 7.1) * .5 });
    return { g: g, set: function (t, k) { a.forEach(function (d, i) { var p = (t * d.sp * 1.6 + d.ph) % 1; tr(d.e, box[0] + d.x + p * 8, box[1] + p * box[3]); op(d.e, (rnd(i * 5.5) < (k == null ? 1 : k)) ? .85 : 0); }); } };
  }
  /* تراکتور؛ مبدأ: زیر چرخ عقب؛ رو به راست. set(x, y, ang, wheel) */
  function tractorG(parent, sv, o) {
    o = o || {}; var g = S(parent, 'g', {}), body = S(g, 'g', {});
    S(body, 'path', { d: 'M-20 -60 H70 Q86 -60 88 -44 L92 -26 H-20 Z', fill: F.grad(sv, [[o.col || '#e53935', 0], [shade(o.col || '#e53935', -.3), 1]]) });
    S(body, 'path', { d: 'M-34 -112 H18 V-58 H-34 Z', fill: 'rgba(187,222,251,.55)', stroke: '#455a64', 'stroke-width': 4 });
    S(body, 'path', { d: 'M-40 -116 H24', stroke: '#455a64', 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(body, 'rect', { x: 52, y: -84, width: 7, height: 26, fill: '#424242' });
    var man1 = S(body, 'g', {}); S(man1, 'circle', { cx: -8, cy: -92, r: 11, fill: SKIN }); S(man1, 'path', { d: 'M-19 -96 Q-8 -112 4 -96 Z', fill: '#5d4037' }); S(man1, 'path', { d: 'M-20 -80 Q-8 -86 4 -80 V-60 H-20 Z', fill: '#1565c0' });
    if (o.plow !== false) S(body, 'path', { d: 'M-34 -36 L-70 -36 L-80 -4 M-58 -36 L-64 -4', stroke: '#546e7a', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
    function wh(r, cx) { var w = S(g, 'g', {}); S(w, 'circle', { r: r, fill: '#263238' }); S(w, 'circle', { r: r * .55, fill: '#fbc02d' }); for (var i = 0; i < 8; i++) S(w, 'rect', { x: -3, y: -r - 2, width: 6, height: 7, fill: '#37474f', transform: 'rotate(' + i * 45 + ')' }); return { w: w, cx: cx, r: r }; }
    var W1 = wh(30, 0), W2 = wh(17, 74);
    return { g: g, set: function (x, y, ang, rot) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (ang || 0).toFixed(1) + ')');
      W1.w.setAttribute('transform', 'translate(0 -30) rotate(' + (rot || 0).toFixed(1) + ')'); W2.w.setAttribute('transform', 'translate(74 -17) rotate(' + ((rot || 0) * 1.7).toFixed(1) + ')');
    } };
  }
  /* گوسفند؛ مبدأ: زیر پاها؛ رو به چپ. set(x, y, t, graze) */
  function sheepG(parent, sv, s) {
    var g = S(parent, 'g', {}), body = S(g, 'g', {});
    [[-14, 0], [12, 0]].forEach(function (p) { S(body, 'rect', { x: p[0] - 3, y: -16, width: 6, height: 16, fill: '#3e2723' }); });
    [[-18, -26, 13], [-2, -30, 15], [14, -26, 13], [-8, -20, 14], [8, -20, 14]].forEach(function (c) { S(body, 'circle', { cx: c[0], cy: c[1], r: c[2], fill: '#f5f5f5', stroke: '#bdbdbd', 'stroke-width': 1.2 }); });
    var head = S(g, 'g', {}); S(head, 'ellipse', { cx: 0, cy: 0, rx: 9, ry: 7, fill: '#4e342e' }); S(head, 'ellipse', { cx: 3, cy: -6, rx: 4, ry: 2.5, fill: '#4e342e' }); S(head, 'circle', { cx: -3, cy: -2, r: 1.6, fill: '#fff' });
    return { g: g, set: function (x, y, t, gr) { g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + (s || 1) + ')'); var d = gr ? 14 + Math.sin(t * 6) * 2 : 0; head.setAttribute('transform', 'translate(' + P(-30, -30 + d) + ')'); } };
  }
  /* کُندهٔ درخت */
  function stumpG(parent, sv, x, y, s) { var g = S(parent, 'g', { transform: 'translate(' + P(x, y) + ') scale(' + (s || 1) + ')' }); S(g, 'path', { d: 'M-16 0 Q-14 -18 -12 -26 L12 -26 Q14 -18 16 0 Z', fill: '#795548' }); S(g, 'ellipse', { cx: 0, cy: -26, rx: 12, ry: 4, fill: '#d7a86e', stroke: '#8d6e63', 'stroke-width': 1.5 }); return g; }
  /* ذرّه‌بین؛ مبدأ: مرکز عدسی */
  function lensRim(parent, sv, r) { var g = S(parent, 'g', {}); S(g, 'path', { d: 'M' + P(r * .7, r * .7) + ' L' + P(r * 1.6, r * 1.6), stroke: '#5d4037', 'stroke-width': 14, 'stroke-linecap': 'round' }); S(g, 'circle', { r: r, fill: 'none', stroke: '#455a64', 'stroke-width': 9 }); S(g, 'path', { d: 'M' + P(-r * .6, -r * .3) + ' A' + r * .7 + ' ' + r * .7 + ' 0 0 1 ' + P(-r * .2, -r * .65), stroke: 'rgba(255,255,255,.8)', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }); return g; }
  /* شمارندهٔ زمان (روز، هفته، سال) */
  function counter(sv, x, y, col) { var p = F.pill(sv, x, y, '', { size: 22, fill: col || '#1b5e20', stroke: '#c5e1a5' }); return p; }
  /* سنگ بزرگِ دو تکّه با شکاف (برای ریشه و یخ): set(باز شدن به درجه، افت) ← {wedge: [نوک چپ، نوک راست، لولا]} */
  var RK_L = [[0, -198], [-40, -200], [-96, -184], [-142, -132], [-160, -64], [-152, 0], [0, 0]], RK_R = [[0, -198], [44, -196], [104, -174], [150, -120], [160, -50], [150, 0], [0, 0]];
  var RK_C = [[0, -198], [-8, -160], [6, -122], [-4, -84], [0, -46]];
  function bigRock(parent, sv, o) {
    o = o || {}; var col = o.col || '#a1887f', g = S(parent, 'g', {}), piv = RK_C[RK_C.length - 1];
    function half(out, sgn) {
      var h = S(g, 'g', {}), pts = [piv].concat(RK_C.slice(0, RK_C.length - 1).reverse()).concat(out.slice(1, out.length - 1)).concat([[0, 0]]);
      S(h, 'path', { d: 'M' + pts.map(function (p) { return P(p[0], p[1]); }).join(' L') + ' Z', fill: F.grad(sv, [[shade(col, .3), 0], [col, .5], [shade(col, -.3), 1]], { x2: sgn > 0 ? 1 : 0, x1: sgn > 0 ? 0 : 1, y2: 1 }), stroke: shade(col, -.45), 'stroke-width': 3, 'stroke-linejoin': 'round' });
      for (var i = 0; i < 5; i++) S(h, 'circle', { cx: sgn * (30 + rnd(i * 3 + sgn) * 100), cy: -30 - rnd(i * 5 + sgn) * 130, r: 3 + rnd(i) * 4, fill: shade(col, i % 2 ? -.2 : .25), opacity: .7 });
      return h;
    }
    var L = half(RK_L, -1), R = half(RK_R, 1), fill = S(g, 'path', { fill: 'none' });
    function rot(p, a) { var c = Math.cos(a), s = Math.sin(a), dx = p[0] - piv[0], dy = p[1] - piv[1]; return [piv[0] + dx * c - dy * s, piv[1] + dx * s + dy * c]; }
    return { g: g, L: L, R: R, fill: fill, set: function (deg, fall, fillCol, fillOp) {
      var a = deg * Math.PI / 180, f = fall || 0;
      L.setAttribute('transform', 'translate(' + P(-f * 40, f * f * 30) + ') rotate(' + (-deg - f * 20).toFixed(2) + ' ' + piv[0] + ' ' + piv[1] + ')');
      R.setAttribute('transform', 'translate(' + P(f * 40, f * f * 30) + ') rotate(' + (deg + f * 20).toFixed(2) + ' ' + piv[0] + ' ' + piv[1] + ')');
      var cL = RK_C.map(function (p) { return rot(p, -a); }), cR = RK_C.map(function (p) { return rot(p, a); });
      if (fillCol && !f) { fill.setAttribute('d', 'M' + cL.map(function (p) { return P(p[0], p[1]); }).join(' L') + ' L' + cR.slice().reverse().map(function (p) { return P(p[0], p[1]); }).join(' L') + ' Z'); fill.setAttribute('fill', fillCol); op(fill, fillOp == null ? 1 : fillOp); }
      else op(fill, 0);
      return { tl: cL[0], tr: cR[0], piv: piv };
    } };
  }
  /* بطری پلاستیکی آب؛ مبدأ: وسطِ کف. set(پرشدگی 0..1، یخ 0..1، باد کردن 0..1) */
  function bottleG2(parent, sv, w, h) {
    var g = S(parent, 'g', {}), body = S(g, 'g', {});
    function d(b) { var W = w / 2 * (1 + b * .14); return 'M' + P(-W * .42, -h) + ' L' + P(-W * .42, -h * .9) + ' Q' + P(-W, -h * .82) + ' ' + P(-W, -h * .66) + ' L' + P(-W, -14) + ' Q' + P(-W, 0) + ' ' + P(-W + 14, 0) + ' L' + P(W - 14, 0) + ' Q' + P(W, 0) + ' ' + P(W, -14) + ' L' + P(W, -h * .66) + ' Q' + P(W, -h * .82) + ' ' + P(W * .42, -h * .9) + ' L' + P(W * .42, -h) + ' Z'; }
    var shp = S(body, 'path', { fill: 'rgba(225,245,254,.4)' }), id = F.id('c'), cp = S(F.defs(sv), 'clipPath', { id: id }), cpp = S(cp, 'path', {});
    var inner = S(body, 'g', { 'clip-path': 'url(#' + id + ')' });
    var water = S(inner, 'rect', { x: -w, width: 2 * w, fill: F.grad(sv, [['#90caf9', 0], ['#42a5f5', 1]]) });
    var ice = S(inner, 'rect', { x: -w, width: 2 * w, fill: F.grad(sv, [['#ffffff', 0], ['#e1f5fe', .5], ['#b3e5fc', 1]], { x2: 1, y2: 0 }) });
    var cracks = S(inner, 'path', { d: 'M-20 -40 l12 -20 l-6 -18 M10 -90 l-10 -16 l8 -20 M-6 -140 l14 -12', stroke: '#fff', 'stroke-width': 2, fill: 'none' });
    var out = S(body, 'path', { fill: 'none', stroke: '#78909c', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    var cap = S(g, 'rect', { x: -w * .25, width: w * .5, height: 16, rx: 3, fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 2 });
    return { g: g, set: function (fillK, iceK, bulge) {
      var dd = d(bulge || 0); shp.setAttribute('d', dd); cpp.setAttribute('d', dd); out.setAttribute('d', dd);
      var top = -h * .95 * fillK - (bulge || 0) * h * .05; water.setAttribute('y', top.toFixed(1)); water.setAttribute('height', (-top + 2).toFixed(1));
      ice.setAttribute('y', top.toFixed(1)); ice.setAttribute('height', (-top + 2).toFixed(1)); op(ice, iceK); op(cracks, iceK * .9);
      cap.setAttribute('y', (-h - 14 - (bulge || 0) * 10).toFixed(1));
    } };
  }
  /* قطره‌پاش (آب‌فشان)؛ مبدأ: سر افشانه */
  function sprayerG(parent, sv) { var g = S(parent, 'g', {}); S(g, 'path', { d: 'M8 -8 H30 V8 H8 Z', fill: '#fff176', stroke: '#f9a825', 'stroke-width': 2 }); S(g, 'path', { d: 'M30 -4 h18 v40 q-2 30 -22 30 h-8 q-20 0 -22 -30 v-26 Z', fill: 'rgba(129,212,250,.55)', stroke: '#0288d1', 'stroke-width': 2.4 }); S(g, 'path', { d: 'M42 8 l16 22', stroke: '#0288d1', 'stroke-width': 5, 'stroke-linecap': 'round' }); S(g, 'path', { d: 'M0 -3 H8 V3 H0 Z', fill: '#f9a825' }); return g; }
  function mist(parent, n) { var a = []; for (var i = 0; i < n; i++) a.push(S(parent, 'circle', { r: 2 + rnd(i) * 2, fill: '#4fc3f7' })); return function (x, y, p, k) { a.forEach(function (c, i) { var an = Math.PI + (rnd(i * 2.3) - .5) * .9, d = p * (60 + rnd(i * 4.1) * 50); tr(c, x + Math.cos(an) * d, y + Math.sin(an) * d + p * p * 30); op(c, k * (1 - p)); }); }; }

  /* ═════════════ ابزار طراحی درس ۱۱: گیاه عدس، گلدان برچسب‌دار، شمعدانی، ظرف شفّاف، جعبه، خط‌کش، نمودار ═════════════ */
  var LEAF = '#7cb342', YLEAF = '#d9c75a', DRYL = '#a1887f';
  function leafCol(yel, dry) { var c = mix(LEAF, YLEAF, cl(yel)); return dry > 0 ? mix(c, DRYL, cl(dry)) : c; }
  /* گیاه عدس با برگ‌های شانه‌ای: set(x, y, h پیکسل, o{sway, wilt, yellow, dry, thin}) ← نوک ساقه */
  function lentilG(parent) {
    var g = S(parent, 'g', {}), stem = S(g, 'path', { fill: 'none', 'stroke-linecap': 'round' }), lv = [];
    for (var i = 0; i < 7; i++) {
      var p = S(g, 'g', {}), pet = S(p, 'path', { d: 'M0 0 L0 -17', 'stroke-width': 1.6, fill: 'none' }), ls = [];
      for (var j = 0; j < 3; j++) { ls.push(S(p, 'ellipse', { cx: -4.6, cy: -5 - j * 5, rx: 4.2, ry: 2.3, transform: 'rotate(-20 -4.6 ' + (-5 - j * 5) + ')' })); ls.push(S(p, 'ellipse', { cx: 4.6, cy: -5 - j * 5, rx: 4.2, ry: 2.3, transform: 'rotate(20 4.6 ' + (-5 - j * 5) + ')' })); }
      lv.push({ g: p, pet: pet, ls: ls });
    }
    return { g: g, set: function (x, y, h, o) {
      o = o || {}; var w = cl(o.wilt || 0), yel = o.yellow || 0, dry = o.dry || 0, th = cl(o.thin || 0), sw = o.sway || 0;
      if (h < 2) { op(g, 0); return [x, y]; } op(g, 1);
      var tx = x + w * h * .55 + sw, ty = y - h + w * h * .42, cx = x + sw * .2, cy = y - h * .6, col = leafCol(yel, dry);
      stem.setAttribute('d', 'M' + P(x, y) + ' Q' + P(cx, cy) + ' ' + P(tx, ty)); stem.setAttribute('stroke', mix('#689f38', col, .6)); stem.setAttribute('stroke-width', Math.min(5, 2 + h / 50 * (1 - th * .6)).toFixed(1));
      var n = Math.max(1, Math.min(7, Math.floor(h / 13))); if (th) n = Math.max(1, Math.round(n * (1 - th * .55)));
      lv.forEach(function (L, i) {
        if (i >= n) { op(L.g, 0); return; } op(L.g, 1);
        var f = (i + 1) / (n + .4), qx = (1 - f) * (1 - f) * x + 2 * f * (1 - f) * cx + f * f * tx, qy = (1 - f) * (1 - f) * y + 2 * f * (1 - f) * cy + f * f * ty;
        var side = i % 2 ? 1 : -1, s = ((.75 + .35 * i / 7) * (1 - th * .5)) * Math.min(1, h / 36) + .15;
        L.g.setAttribute('transform', 'translate(' + P(qx, qy) + ') rotate(' + (side * (48 + w * 75) + sw * .5).toFixed(1) + ') scale(' + s.toFixed(2) + ')');
        L.pet.setAttribute('stroke', col); L.ls.forEach(function (e) { e.setAttribute('fill', col); });
      });
      return [tx, ty];
    } };
  }
  /* پنج گیاه عدس در یک گلدان: set(x, ySoil, h, o) — h عدد یا آرایه */
  function lentils(parent, n) { var a = []; for (var i = 0; i < (n || 5); i++) a.push(lentilG(parent)); return { list: a, set: function (x, y, h, o, gap) { gap = gap || 16; a.forEach(function (L, i) { var hh = Array.isArray(h) ? h[i] : h * (.88 + rnd(i * 3.3) * .24); var oo = {}; for (var k in (o || {})) oo[k] = o[k]; oo.sway = ((o && o.sway) || 0) + Math.sin(i * 1.7) * 2; L.set(x + (i - (a.length - 1) / 2) * gap, y, hh, oo); }); } }; }
  /* گلدان پلاستیکی با برچسب؛ مبدأ: وسط کف. top = بالای خاک */
  function npot(parent, sv, o) {
    o = o || {}; var w = o.w || 110, h = o.h || 90, col = o.col || '#e53935', g = S(parent, 'g', {}), bw = w * .72;
    S(g, 'ellipse', { cx: 0, cy: 3, rx: w * .5, ry: 6, fill: 'rgba(0,0,0,.15)' });
    var soil = S(g, 'ellipse', { cx: 0, cy: -h + 9, rx: w / 2 - 5, ry: 8, fill: o.soil || GARD });
    S(g, 'path', { d: 'M' + P(-w / 2 + 4, -h + 9) + ' L' + P(w / 2 - 4, -h + 9) + ' L' + P(bw / 2, 0) + ' L' + P(-bw / 2, 0) + ' Z', fill: F.grad(sv, [[shade(col, .2), 0], [col, .5], [shade(col, -.22), 1]], { x2: 1, y2: 0 }) });
    S(g, 'path', { d: 'M' + P(-w / 2, -h) + ' H' + (w / 2) + ' V' + (-h + 13) + ' H' + (-w / 2) + ' Z', fill: shade(col, .08), stroke: shade(col, -.25), 'stroke-width': 1.5 });
    if (o.label) { var lg = S(g, 'g', {}), lw = Math.min(w * .78, o.label.length * (o.ls || 13) * .55 + 18); S(lg, 'rect', { x: -lw / 2, y: -h * .66, width: lw, height: (o.ls || 13) * 2.4, rx: 4, fill: '#fff', stroke: '#cfd8dc' }); F.text(lg, 0, -h * .66 + (o.ls || 13) * 1.05, FA(o.num || ''), { size: (o.ls || 13), fill: '#263238' }); F.text(lg, 0, -h * .66 + (o.ls || 13) * 2.1, o.label, { size: (o.ls || 13) * .85, fill: '#263238' }); }
    return { g: g, top: -h + 9, soil: soil, w: w, h: h };
  }
  /* شمعدانی: set(x, y, سلامت 0..1, sway) */
  function geraniumG(parent, sv, s) {
    s = s || 1; var g = S(parent, 'g', {}), pot = S(g, 'g', {});
    S(pot, 'path', { d: 'M-34 -46 H34 L26 0 H-26 Z', fill: F.grad(sv, [['#e8a07c', 0], ['#c76f4b', 1]], { x2: 1, y2: 0 }) }); S(pot, 'rect', { x: -38, y: -52, width: 76, height: 10, rx: 3, fill: '#d98560' });
    var top = S(g, 'g', {}), lv = [], fl = [];
    [[-30, -70, 16], [28, -72, 16], [-12, -88, 18], [14, -92, 17], [0, -66, 15], [-38, -94, 13], [36, -98, 13], [0, -110, 14]].forEach(function (c) { lv.push(S(top, 'circle', { cx: c[0], cy: c[1], r: c[2], stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1.5 })); });
    [[-18, -126, 13], [16, -130, 14], [0, -142, 12], [-34, -116, 10], [34, -118, 10]].forEach(function (c) { var f = S(top, 'g', { transform: 'translate(' + c[0] + ' ' + c[1] + ')' }); for (var k = 0; k < 6; k++) S(f, 'circle', { cx: Math.cos(k) * c[2] * .55, cy: Math.sin(k) * c[2] * .55, r: c[2] * .5, fill: '#ec407a', stroke: '#ad1457', 'stroke-width': 1 }); fl.push(f); });
    return { g: g, set: function (x, y, hl, sw) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + s + ')'); top.setAttribute('transform', 'rotate(' + ((sw || 0) + (1 - hl) * 6).toFixed(1) + ' 0 -50) translate(0 ' + ((1 - hl) * 12).toFixed(1) + ')');
      lv.forEach(function (l, i) { l.setAttribute('fill', mix(i % 2 ? '#43a047' : '#66bb6a', i % 3 ? '#d4c45a' : '#c0a85a', cl((1 - hl) * (1.1 - (i % 3) * .2)))); });
      fl.forEach(function (f, i) { op(f, cl(hl * 1.6 - i * .22)); });
    } };
  }
  /* ظرف پلاستیکی شفّاف دردار؛ مبدأ: وسط کف. set(درِ بسته 0..1, مه 0..1) */
  function jarG(parent, sv, w, h) {
    var g = S(parent, 'g', {}), back = S(g, 'path', { d: 'M' + P(-w / 2, -h + 20) + ' Q' + P(-w / 2, -h) + ' ' + P(-w / 2 + 20, -h) + ' H' + (w / 2 - 20) + ' Q' + P(w / 2, -h) + ' ' + P(w / 2, -h + 20) + ' V-8 Q' + P(w / 2, 0) + ' ' + P(w / 2 - 10, 0) + ' H' + (-w / 2 + 10) + ' Q' + P(-w / 2, 0) + ' ' + P(-w / 2, -8) + ' Z', fill: 'rgba(225,245,254,.25)' });
    var inside = S(g, 'g', {});
    var fog = S(g, 'path', { d: back.getAttribute('d'), fill: 'rgba(236,239,241,.0)' });
    S(g, 'path', { d: back.getAttribute('d'), fill: 'none', stroke: '#b0bec5', 'stroke-width': 3 });
    S(g, 'path', { d: 'M' + P(-w / 2 + 12, -h + 30) + ' V-20', stroke: 'rgba(255,255,255,.8)', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var lid = S(parent, 'g', {}); S(lid, 'rect', { x: -w / 2 - 4, y: -14, width: w + 8, height: 24, rx: 7, fill: F.grad(sv, [['#ef5350', 0], ['#c62828', 1]]) }); for (var i = 0; i < 6; i++) S(lid, 'path', { d: 'M' + (-w / 2 + 6 + i * (w / 6)) + ' -10 v16', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 2 });
    return { g: g, inside: inside, lid: lid, set: function (x, y, lidOn, fogK) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ')'); var ly = lerp(-h - 160, -h, ease(lidOn)); lid.setAttribute('transform', 'translate(' + P(x, y + ly) + ')'); op(lid, lidOn > 0 ? 1 : 0);
      fog.setAttribute('fill', 'rgba(236,239,241,' + (cl(fogK) * .55).toFixed(2) + ')');
    } };
  }
  /* جعبهٔ مقوّایی؛ set(x, y, بالا رفتن 0..1) — مبدأ: وسط کف */
  function boxG(parent, sv, w, h) {
    var g = S(parent, 'g', {}), b = S(g, 'g', {});
    S(b, 'rect', { x: -w / 2, y: -h, width: w, height: h, rx: 4, fill: F.grad(sv, [['#d7a86e', 0], ['#b98a4f', 1]], { x2: 1, y2: 0 }), stroke: '#8d6e3a', 'stroke-width': 2 });
    S(b, 'path', { d: 'M' + (-w / 2) + ' ' + (-h + 18) + ' H' + (w / 2), stroke: '#a1783f', 'stroke-width': 2 }); S(b, 'rect', { x: -12, y: -h, width: 24, height: h, fill: 'rgba(255,236,179,.45)' });
    return { g: g, set: function (x, y, up) { g.setAttribute('transform', 'translate(' + P(x, y - ease(up) * (h + 40)) + ') rotate(' + (ease(up) * 18).toFixed(1) + ')'); } };
  }
  /* خط‌کش عمودی؛ مبدأ: صفرِ پایین. pxPerCm */
  function rulerG(parent, cm, pc) {
    var g = S(parent, 'g', {}); S(g, 'rect', { x: -2, y: -cm * pc - 8, width: 26, height: cm * pc + 12, rx: 3, fill: '#ffe082', stroke: '#c49000', 'stroke-width': 1.5 });
    for (var i = 0; i <= cm; i++) { S(g, 'path', { d: 'M0 ' + (-i * pc) + ' h' + (i % 5 ? 7 : 12), stroke: '#5d4037', 'stroke-width': 1.4 }); if (i % 5 === 0) F.text(g, 18, -i * pc + 4, FA(i), { size: 10, fill: '#5d4037' }); }
    return g;
  }
  /* نمودار ستونی: o{x,y,w,h,max,step,cats[],ser[{name,col}],vals[ser][cat], unit} ← set(p 0..1) */
  function barChart(parent, sv, o) {
    var g = S(parent, 'g', {}), X0 = o.x, Y0 = o.y, W = o.w, H = o.h, mx = o.max, bars = [];
    S(g, 'rect', { x: X0 - 46, y: Y0 - H - 34, width: W + 66, height: H + 76, rx: 16, fill: '#fff', stroke: '#e0e0e0', 'stroke-width': 2 });
    for (var v = 0; v <= mx; v += o.step) { var y = Y0 - v / mx * H; S(g, 'path', { d: 'M' + X0 + ' ' + y + ' H' + (X0 + W), stroke: '#eceff1', 'stroke-width': 1.5 }); F.text(g, X0 - 16, y + 5, FA(v), { size: 13, fill: '#607d8b' }); }
    S(g, 'path', { d: 'M' + X0 + ' ' + (Y0 - H - 8) + ' V' + Y0 + ' H' + (X0 + W), stroke: '#455a64', 'stroke-width': 2.5, fill: 'none' });
    if (o.unit) F.text(g, X0 + 30, Y0 - H - 14, o.unit, { size: 13, fill: '#455a64' });
    var nc = o.cats.length, ns = o.ser.length, gw = W / nc, bw = Math.min(46, (gw - 20) / ns);
    o.cats.forEach(function (c, ci) {
      var gx = X0 + ci * gw + (gw - bw * ns) / 2; F.text(g, X0 + ci * gw + gw / 2, Y0 + 22, c, { size: 14, fill: '#37474f' });
      o.ser.forEach(function (s, si) { var b = S(g, 'rect', { x: gx + si * bw + 2, width: bw - 4, rx: 4, fill: F.grad(sv, [[shade(o.catCols ? o.catCols[ci] : s.col, .25), 0], [o.catCols ? o.catCols[ci] : s.col, 1]]), stroke: shade(o.catCols ? o.catCols[ci] : s.col, -.3), 'stroke-width': 1.5 }); var lb = F.text(g, gx + si * bw + bw / 2, 0, '', { size: 13, fill: '#263238' }); bars.push({ b: b, lb: lb, v: o.vals[si][ci], ci: ci, si: si }); });
    });
    if (ns > 1) o.ser.forEach(function (s, si) { var lx = X0 + W - si * 112; S(g, 'rect', { x: lx - 14, y: Y0 - H - 28, width: 14, height: 14, rx: 3, fill: s.col }); F.text(g, lx - 22, Y0 - H - 16, s.name, { size: 13, fill: '#37474f', anchor: 'end' }); });
    return { g: g, bars: bars, setV: function (vs) {
      bars.forEach(function (B, i) { var v = vs[i], h = H * v / mx; B.b.setAttribute('y', (Y0 - h).toFixed(1)); B.b.setAttribute('height', Math.max(0, h).toFixed(1)); B.lb.setAttribute('y', (Y0 - h - 6).toFixed(1)); B.lb.textContent = faNum(v); op(B.lb, v > .05 ? 1 : 0); });
    }, set: function (p, only) {
      bars.forEach(function (B, i) { var q = only != null ? (B.ci === only || (Array.isArray(only) && only.indexOf(B.ci) >= 0) ? p : (only > B.ci ? 1 : 0)) : cl(p * bars.length - i * .8), h = H * B.v / mx * ease(q);
        B.b.setAttribute('y', (Y0 - h).toFixed(1)); B.b.setAttribute('height', Math.max(0, h).toFixed(1)); B.lb.setAttribute('y', (Y0 - h - 6).toFixed(1)); B.lb.textContent = FA(String(B.v).replace('.', '٫')); op(B.lb, q > .9 ? 1 : 0); });
    } };
  }
  /* بطری آب / لیوان؛ مبدأ: کف */
  function bottleG(parent, sv, col, label) {
    var g = S(parent, 'g', {}); S(g, 'path', { d: 'M-16 0 V-56 Q-16 -70 -7 -76 V-88 H7 V-76 Q16 -70 16 -56 V0 Z', fill: col || 'rgba(129,212,250,.55)', stroke: '#78909c', 'stroke-width': 2 }); S(g, 'rect', { x: -8, y: -96, width: 16, height: 9, rx: 2, fill: '#1e88e5' });
    if (label) { S(g, 'rect', { x: -15, y: -46, width: 30, height: 18, fill: '#fff' }); F.text(g, 0, -33, label, { size: 10, fill: '#263238' }); }
    return g;
  }
  function glassG(parent, sv) { var g = S(parent, 'g', {}), w = S(g, 'path', { fill: 'rgba(66,165,245,.7)' }); S(g, 'path', { d: 'M-16 -44 L-12 0 H12 L16 -44', fill: 'rgba(225,245,254,.35)', stroke: '#90a4ae', 'stroke-width': 2.2 }); return { g: g, water: w, set: function (x, y, rot, lvl) { g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + rot.toFixed(1) + ')'); var t = -44 * cl(lvl) * .9; w.setAttribute('d', 'M' + P(-12 + t / 11, t) + ' L-12 0 H12 L' + P(12 - t / 11, t) + ' Z'); } }; }
  /* جریان آب از (x1,y1) به (x2,y2) */
  function stream(parent, col) { var p = S(parent, 'path', { stroke: col || '#4fc3f7', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }); return { el: p, set: function (x1, y1, x2, y2, k) { p.setAttribute('d', 'M' + P(x1, y1) + ' Q' + P(x1 + (x2 - x1) * .2, y1 + (y2 - y1) * .1) + ' ' + P(x2, y2)); op(p, k); } }; }
  /* نخل خرما و درخت حرا */
  function palmG(parent, sv, s) {
    var g = S(parent, 'g', {}); S(g, 'path', { d: 'M-7 0 Q-2 -70 4 -150 L12 -150 Q8 -70 7 0 Z', fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]], { x2: 1, y2: 0 }) });
    for (var i = 0; i < 9; i++) S(g, 'path', { d: 'M0 -2 Q2 -8 0 -16', transform: 'translate(' + (2 + i * .6) + ' ' + (-12 - i * 15) + ')', stroke: '#5d4037', 'stroke-width': 2, fill: 'none' });
    var top = S(g, 'g', { transform: 'translate(8 -150)' });
    [-160, -125, -90, -55, -20, 15, 200, 235].forEach(function (a, i) { var r = a * Math.PI / 180, L = 70 + (i % 2) * 10; S(top, 'path', { d: 'M0 0 Q' + P(Math.cos(r) * L * .5, Math.sin(r) * L * .5 - 18) + ' ' + P(Math.cos(r) * L, Math.sin(r) * L + 14), stroke: i % 2 ? '#558b2f' : '#689f38', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }); });
    for (var k = 0; k < 6; k++) S(top, 'circle', { cx: -8 + (k % 3) * 8, cy: 10 + Math.floor(k / 3) * 8, r: 5, fill: '#e65100' });
    return { g: g, set: function (x, y, sw, sc) { g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + ((sc == null ? 1 : sc) * (s || 1)).toFixed(3) + ')'); top.setAttribute('transform', 'translate(8 -150) rotate(' + (sw || 0).toFixed(1) + ')'); } };
  }
  function mangroveG(parent, sv, s) {
    var g = S(parent, 'g', {});
    [-38, -22, -6, 10, 26, 40].forEach(function (x) { S(g, 'path', { d: 'M' + x + ' 6 Q' + (x * .5) + ' -30 0 -46', stroke: '#6d4c41', 'stroke-width': 4, fill: 'none' }); });
    S(g, 'path', { d: 'M-6 -40 Q-4 -80 -8 -100 L8 -100 Q4 -80 6 -40 Z', fill: '#6d4c41' });
    [[0, -120, 40], [-34, -106, 26], [34, -104, 28], [-14, -142, 26], [18, -140, 24]].forEach(function (c, i) { S(g, 'ellipse', { cx: c[0], cy: c[1], rx: c[2], ry: c[2] * .78, fill: ['#2e7d32', '#388e3c', '#43a047'][i % 3] }); });
    return { g: g, set: function (x, y, sc) { g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + ((sc == null ? 1 : sc) * (s || 1)).toFixed(3) + ')'); } };
  }
  /* بوتهٔ گز (پرهای صورتی) و تاغ */
  function shrubG(parent, sv, pink) { var g = S(parent, 'g', {}); S(g, 'path', { d: 'M0 0 Q-4 -30 -16 -54 M0 0 Q2 -36 6 -64 M0 0 Q6 -26 22 -48', stroke: '#6d4c41', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }); [[-18, -58], [6, -70], [24, -52], [-6, -46], [12, -40]].forEach(function (c, i) { S(g, 'ellipse', { cx: c[0], cy: c[1], rx: 15, ry: 11, fill: pink ? (i % 2 ? '#f48fb1' : '#9ccc65') : (i % 2 ? '#7cb342' : '#9e9d24'), opacity: .92 }); }); return g; }
  var DAYS = ['اوّل', 'سوم', 'پنجم', 'هفتم', 'نهم', 'یازدهم', 'سیزدهم'];
  /* داده‌های نمونهٔ کتاب (سانتی‌متر) */
  var WATER3 = [{ name: 'آب مقطّر', col: '#90caf9', v: [1, 2.5, 4, 6, 7.5, 9, 10] }, { name: 'آب معمولی', col: '#1e88e5', v: [1, 3, 5, 7.5, 9.5, 12, 14] }, { name: 'آب شور', col: '#bdbdbd', v: [1, 1.5, 2, 2.5, 2.5, 3, 3] }];
  var SOIL3 = [{ name: 'رس', col: CLAY, v: [0, 0, .3, .8, 1.3, 1.8, 2.4, 3, 3.6, 4] }, { name: 'ماسه', col: SAND, v: [0, .2, .6, 1.2, 1.8, 2.4, 3, 3.6, 4.2, 5] }, { name: 'خاک باغچه', col: GARD, v: [0, .5, 1.2, 2, 3, 4, 5.2, 6.5, 8, 9.5] }];
  function interp(arr, t) { t = Math.max(0, Math.min(arr.length - 1, t)); var i = Math.floor(t), f = t - i; return i >= arr.length - 1 ? arr[arr.length - 1] : lerp(arr[i], arr[i + 1], f); }
  function faNum(v) { return FA(String(Math.round(v * 10) / 10).replace('.', '٫')); }

  /* ───── ابزار صحنه‌ها ───── */
  /* متن ریاضی چپ‌به‌راست (۷۰ ÷ ۵ = ۱۴) */
  function mathT(g, x, y, s, o) { var t = F.text(g, x, y, s, o); t.setAttribute('direction', 'ltr'); return t; }
  /* کلاس با پنجره و میز؛ ← {sy, set(t)} */
  function room(sv, o) {
    o = o || {}; var wx = o.wx == null ? 230 : o.wx, ww = o.ww || 300, wy = 34, wh = o.wh || 220, SY = o.sy || 430;
    skyRect(sv, o.w1 || '#fff8e1', o.w2 || '#ffe0b2');
    S(sv, 'rect', { x: wx - 10, y: wy - 10, width: ww + 20, height: wh + 20, rx: 8, fill: '#8d6e63' });
    S(sv, 'rect', { x: wx, y: wy, width: ww, height: wh, fill: F.grad(sv, [['#64b5f6', 0], ['#e1f5fe', 1]]) });
    var sun = F.sun(sv, wx + ww - 56, wy + 54, 24, { face: false });
    S(sv, 'path', { d: 'M' + wx + ' ' + (wy + wh - 46) + ' Q' + (wx + ww * .3) + ' ' + (wy + wh - 86) + ' ' + (wx + ww * .6) + ' ' + (wy + wh - 50) + ' T' + (wx + ww) + ' ' + (wy + wh - 60) + ' V' + (wy + wh) + ' H' + wx + ' Z', fill: '#9ccc65' });
    S(sv, 'path', { d: 'M' + (wx + ww / 2) + ' ' + wy + ' V' + (wy + wh) + ' M' + wx + ' ' + (wy + wh / 2) + ' H' + (wx + ww), stroke: '#8d6e63', 'stroke-width': 7 });
    S(sv, 'rect', { x: wx - 22, y: wy + wh + 8, width: ww + 44, height: 12, rx: 4, fill: '#a1887f' });
    if (o.beam !== false) S(sv, 'path', { d: 'M' + wx + ' ' + (wy + wh) + ' L' + (wx + ww) + ' ' + (wy + wh) + ' L' + (wx + ww + 120) + ' ' + SY + ' L' + (wx - 60) + ' ' + SY + ' Z', fill: 'rgba(255,241,118,.16)' });
    S(sv, 'rect', { x: 0, y: SY, width: 760, height: 528 - SY, fill: F.grad(sv, [['#bc8f63', 0], ['#8d6346', 1]]) });
    S(sv, 'rect', { x: 0, y: SY, width: 760, height: 7, fill: '#d7a97c' });
    return { sy: SY, set: function (t) { sun.set(t); } };
  }
  /* آب‌پاش؛ مبدأ: دسته. set(x, y, کج شدن 0..1) ← نوک لوله */
  function canG(parent, sv, col) {
    var g = S(parent, 'g', {}); col = col || '#26a69a';
    S(g, 'path', { d: 'M-34 -10 Q-40 -44 -10 -46 Q14 -46 18 -22', fill: 'none', stroke: shade(col, -.25), 'stroke-width': 6 });
    S(g, 'path', { d: 'M-46 0 H24 L20 48 H-42 Z', fill: F.grad(sv, [[shade(col, .25), 0], [col, 1]], { x2: 1, y2: 0 }), stroke: shade(col, -.3), 'stroke-width': 2 });
    S(g, 'path', { d: 'M22 16 L70 -14', stroke: col, 'stroke-width': 8, 'stroke-linecap': 'round' }); S(g, 'ellipse', { cx: 72, cy: -16, rx: 7, ry: 10, transform: 'rotate(-30 72 -16)', fill: shade(col, -.2) });
    return { g: g, set: function (x, y, k) { var a = -ease(cl(k)) * 38; g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + a.toFixed(1) + ')'); var r = a * Math.PI / 180; return [x + 72 * Math.cos(r) + 16 * Math.sin(r), y + 72 * Math.sin(r) - 16 * Math.cos(r)]; } };
  }
  /* قطره‌های آب‌پاش از نوک لوله */
  function drops(parent, n, col) { var a = []; for (var i = 0; i < n; i++) a.push(S(parent, 'path', { d: 'M0 -5 Q4 1 0 4 Q-4 1 0 -5 Z', fill: col || '#4fc3f7' })); return function (x, y, t, k, fall) { a.forEach(function (d, i) { var p = (t * 1.6 + i / n) % 1; tr(d, x + (rnd(i * 3.1) - .3) * 26 * p, y + p * (fall || 70)); op(d, k * (1 - p * .3)); }); }; }
  /* دانهٔ عدس (عدسی شکل) */
  function seedL(parent) { return S(parent, 'ellipse', { rx: 7, ry: 4.5, fill: '#c58a4a', stroke: '#8d5a2b', 'stroke-width': 1.2 }); }
  /* دست (کف دست رو به بیننده)؛ با دستکش رنگی */
  function handG(parent, col, st) {
    var g = S(parent, 'g', {}), a = { fill: col, stroke: st || shade(col, -.3), 'stroke-width': 2 };
    [[-22, -40, -8], [-8, -48, -2], [7, -46, 3], [21, -38, 9]].forEach(function (f) { S(g, 'rect', Object.assign({ x: f[0] - 6.5, y: f[1] - 6, width: 13, height: 42, rx: 6.5, transform: 'rotate(' + f[2] + ' ' + f[0] + ' ' + (f[1] + 30) + ')' }, a)); });
    S(g, 'rect', Object.assign({ x: -30, y: 0, width: 13, height: 36, rx: 6.5, transform: 'rotate(-52 -24 26)' }, a));
    S(g, 'path', Object.assign({ d: 'M-28 -6 Q-30 40 -12 52 H14 Q30 40 28 -8 Z' }, a));
    return g;
  }
  /* خوشهٔ گندم؛ set(x,y,h, رسیدگی 0..1) */
  function wheatG(parent) { var g = S(parent, 'g', {}), st = S(g, 'path', { 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }), ear = S(g, 'ellipse', { rx: 3.6, ry: 9 }), lf = S(g, 'path', { fill: 'none', 'stroke-width': 2 }); return { g: g, set: function (x, y, h, ripe, sw) { if (h < 2) { op(g, 0); return; } op(g, 1); var c = mix('#7cb342', '#e0b03a', ripe), tx = x + (sw || 0); st.setAttribute('d', 'M' + P(x, y) + ' Q' + P(x, y - h * .6) + ' ' + P(tx, y - h)); st.setAttribute('stroke', c); lf.setAttribute('d', 'M' + P(x, y - h * .3) + ' q8 -6 12 -16'); lf.setAttribute('stroke', c); ear.setAttribute('cx', tx.toFixed(1)); ear.setAttribute('cy', (y - h - 6).toFixed(1)); ear.setAttribute('fill', mix('#9ccc65', '#f2c14e', ripe)); op(ear, cl(h / 30)); } }; }
  var HUM = { k: 'hum', col: HUMUS, dark: '#1b120c', fine: 2.2 };
  /* نشان‌های «درست/نادرست» با برچسب */
  function verdict(sv, x, y, ok, txt) { var t = tag(sv, x, y, (ok ? '✓ ' : '✗ ') + txt, { size: 19, fill: ok ? '#1b5e20' : '#b71c1c', stroke: ok ? '#a5d6a7' : '#ef9a9a' }); return t; }

  /* ═════════════ ابزار طراحی درس ۱۲: ریشه و تار کشنده، جوانهٔ گندم، لیوان، گل رز، جعفری، برگ و رگبرگ، روزنه، میکروسکوپ، قطره ═════════════ */
  var ROOTC = '#f3ead2', HAIRC = 'rgba(255,255,255,.95)', VES = '#29b6f6', O2C = '#42a5f5', CO2C = '#9e9e9e', DYES = [['قرمز', '#e53935'], ['آبی', '#1e88e5'], ['زرد', '#fdd835'], ['بنفش', '#8e24aa']];
  /* نقطه‌های یک منحنی درجهٔ دو و مسیر شکسته از روی آنها */
  function qpts(x0, y0, cx, cy, x1, y1, n) { var a = []; for (var i = 0; i <= n; i++) { var f = i / n, g = 1 - f; a.push([g * g * x0 + 2 * f * g * cx + f * f * x1, g * g * y0 + 2 * f * g * cy + f * f * y1]); } return a; }
  function polyD(a) { return a.map(function (p, i) { return (i ? 'L' : 'M') + P(p[0], p[1]); }).join(' '); }
  function upto(a, k) { var n = Math.max(1, Math.round((a.length - 1) * cl(k))); return a.slice(0, n + 1); }

  /* ریشه با تارهای کشنده؛ set(pts, k رشد, h طول تار 0..1, seed, hl طول بیشینهٔ تار). gone = سهم تارهای کنده‌شده */
  function hairyRoot(parent, o) {
    o = o || {}; var g = S(parent, 'g', {}), gone = 0;
    var hair = S(g, 'path', { stroke: o.hc || HAIRC, 'stroke-width': o.hw || 1.2, fill: 'none', 'stroke-linecap': 'round' });
    var root = S(g, 'path', { stroke: o.col || ROOTC, 'stroke-width': o.w || 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return { g: g, root: root, hair: hair, gone: function (v) { gone = v; }, set: function (pts, k, h, seed, hl) {
      var a = upto(pts, k), n = a.length - 1; seed = seed || 0;
      root.setAttribute('d', k > .02 ? polyD(a) : 'M0 0');
      var d = '', L = (hl || 10) * cl(h);
      if (L > .4 && k > .02) for (var i = 1; i < n - 1; i++) {   /* نزدیک نوک ریشه تار نیست */
        var p = a[i], q = a[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m;
        for (var j = 0; j < 4; j++) {
          if (rnd(seed * 3.7 + i * 11 + j * 5) < gone) continue;
          var f = j / 4, x = p[0] + dx * f, y = p[1] + dy * f, s = j % 2 ? 1 : -1, r = (.5 + rnd(seed + i * 7 + j) * .6) * Math.min(1, i / 3);
          d += 'M' + P(x, y) + ' l' + P((nx * s + dx / m * .35) * L * r, (ny * s + dy / m * .35) * L * r);
        }
      }
      hair.setAttribute('d', d || 'M0 0');
    } };
  }

  /* جوانهٔ گندم (دانهٔ خوابیده، سه ریشه با تار کشنده، ساقه و برگ باریک)؛ set(x, y, k 0..1, o{s, hair, gone, sway, wilt, yellow, tall}) ← نوک ساقه */
  function wheatSprout(parent, seed) {
    seed = seed || 0; var g = S(parent, 'g', {});
    var roots = [0, 1, 2].map(function () { return hairyRoot(g, { w: 2.6, hw: 1 }); });
    var shoot = S(g, 'path', { stroke: '#8bc34a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), leaf = S(g, 'path', { fill: '#7cb342' });
    var grain = S(g, 'g', {}); S(grain, 'ellipse', { rx: 10, ry: 6, fill: '#e2b764', stroke: '#a87b2c', 'stroke-width': 1.4 }); S(grain, 'path', { d: 'M-8 0 Q0 -2 8 0', stroke: '#a87b2c', 'stroke-width': 1.2, fill: 'none' });
    var R = [[-1, .7], [1, .8], [.15, 1]];
    return { g: g, set: function (x, y, k, o) {
      o = o || {}; var s = o.s || 1, sw = o.sway || 0, rk = cl(k * 1.7), sk = cl((k - .3) / .7), w = cl(o.wilt || 0), yl = o.yellow || 0;
      tr(grain, x, y, s, (seed * 37) % 40 - 20);
      roots.forEach(function (r, i) { var dir = R[i][0], L = 64 * s * R[i][1] * rk; r.gone(o.gone || 0); r.root.setAttribute('stroke-width', (2.6 * Math.sqrt(s)).toFixed(2)); r.hair.setAttribute('stroke-width', Math.max(1, .7 * s).toFixed(2)); r.set(qpts(x, y + 3 * s, x + dir * L * .75, y + 4 * s + L * .18, x + dir * L * 1.05, y + 6 * s + L * .3, 16), rk > .02 ? 1 : 0, cl((k - .35) * 2.4) * (o.hair == null ? 1 : o.hair), seed * 13 + i, 6.5 * s); });
      var H = 96 * s * sk * (o.tall == null ? 1 : o.tall), tx = x + 3 * s + sw + w * H * .5, ty = y - 4 * s - H + w * H * .35, col = mix('#8bc34a', '#d4c45a', yl);
      shoot.setAttribute('d', sk > 0 ? 'M' + P(x + 3 * s, y - 4 * s) + ' Q' + P(x + 3 * s + sw * .3, y - 4 * s - H * .6) + ' ' + P(tx, ty) : 'M0 0'); shoot.setAttribute('stroke', col); op(shoot, sk > 0 ? 1 : 0);
      var lq = cl((sk - .35) / .65), lx = lerp(x + 3 * s, tx, .5), ly = lerp(y - 4 * s, ty, .5), L2 = H * .62 * lq;
      leaf.setAttribute('d', lq > 0 ? 'M' + P(lx, ly) + ' Q' + P(lx - L2 * .2 - w * L2 * .3, ly - L2 * .6 + w * L2 * .5) + ' ' + P(lx - L2 * .5 - w * L2 * .5, ly - L2 + w * L2 * 1.1) + ' Q' + P(lx - L2 * .05, ly - L2 * .55) + ' ' + P(lx + 2.5 * s, ly) + ' Z' : 'M0 0');
      leaf.setAttribute('fill', mix('#7cb342', '#d4c45a', yl));
      return [tx, ty];
    } };
  }

  /* پارچهٔ نخیِ خیس؛ set(x, y, w, خیسی 0..1) */
  function clothG(parent) { var g = S(parent, 'g', {}), r = S(g, 'path', { stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1.5 }); return { g: g, set: function (x, y, w, wet, k) { k = k == null ? 1 : k; r.setAttribute('d', k > 0 ? 'M' + P(x - w / 2 * k, y) + ' q' + P(w * k * .25, -5) + ' ' + P(w * k * .5, -1) + ' t' + P(w * k * .5, 0) + ' v12 h' + (-w * k) + ' Z' : 'M0 0'); r.setAttribute('fill', mix('#f5f1e8', '#7f96a5', cl(wet))); } }; }

  /* لیوان شیشه‌ای با آب (رنگی)؛ مبدأ: وسط کف. ساقه‌ها را پیش از لیوان بکش تا پشت آب دیده شوند. set(x, y, سطح 0..1, رنگ) */
  function glassW(parent, sv, w, h) {
    var g = S(parent, 'g', {}), wat = S(g, 'path', {});
    S(g, 'path', { d: 'M' + P(-w / 2, -h) + ' L' + P(-w * .4, 0) + ' H' + (w * .4) + ' L' + P(w / 2, -h), fill: 'rgba(225,245,254,.22)', stroke: '#90a4ae', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    S(g, 'path', { d: 'M' + P(-w / 2 + 9, -h + 10) + ' L' + P(-w * .4 + 7, -10), stroke: 'rgba(255,255,255,.75)', 'stroke-width': 4, 'stroke-linecap': 'round' });
    return { g: g, set: function (x, y, lv, col) { g.setAttribute('transform', 'translate(' + P(x, y) + ')'); var t = -h * cl(lv) * .92, xl = lerp(w * .4, w / 2, -t / h); wat.setAttribute('d', 'M' + P(-xl, t) + ' L' + P(-w * .4, 0) + ' H' + (w * .4) + ' L' + P(xl, t) + ' Z'); wat.setAttribute('fill', col || 'rgba(129,212,250,.55)'); } };
  }

  /* گل رز با ساقه؛ مبدأ: پای ساقه. set(x, y, L, رنگ گلبرگ, رنگ مایع در ساقه, k بالا رفتن 0..1, sway, wilt) */
  function roseG(parent, sv) {
    var g = S(parent, 'g', {}), stem = S(g, 'path', { stroke: '#558b2f', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), dye = S(g, 'path', { 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' });
    var lv = [0, 1].map(function () { return S(g, 'path', { d: 'M0 0 Q14 -12 32 -6 Q16 6 0 0 Z', fill: '#689f38', stroke: '#33691e', 'stroke-width': 1 }); });
    var head = S(g, 'g', {}), pets = [];
    [[-15, 2, 15, 12], [15, 2, 15, 12], [0, -8, 19, 15], [-9, -15, 11, 9], [9, -15, 11, 9], [0, 0, 13, 11]].forEach(function (c) { pets.push(S(head, 'ellipse', { cx: c[0], cy: c[1], rx: c[2], ry: c[3], stroke: 'rgba(0,0,0,.14)', 'stroke-width': 1.4 })); });
    S(head, 'path', { d: 'M-6 -5 q6 -8 12 0 q-4 6 -8 2', fill: 'none', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 2 });
    S(head, 'path', { d: 'M-17 13 L0 7 L17 13 L0 10 Z', fill: '#558b2f' });
    return { g: g, set: function (x, y, L, petal, liq, k, sw, wilt) {
      sw = sw || 0; var tx = x + sw, ty = y - L, pts = qpts(x, y, x + sw * .3, y - L * .5, tx, ty, 24);
      stem.setAttribute('d', polyD(pts));
      dye.setAttribute('d', k > .01 ? polyD(upto(pts, k)) : 'M0 0'); dye.setAttribute('stroke', liq || 'none'); op(dye, k > .01 ? .9 : 0);
      [[.42, 1], [.62, -1]].forEach(function (q, i) { var p = pts[Math.round(q[0] * 24)]; lv[i].setAttribute('transform', 'translate(' + P(p[0], p[1]) + ') scale(' + q[1] + ' 1) rotate(' + (-15 + (wilt || 0) * 40) + ')'); });
      head.setAttribute('transform', 'translate(' + P(tx, ty - 12) + ') rotate(' + (sw * .6 + (wilt || 0) * 50).toFixed(1) + ')');
      pets.forEach(function (e, i) { e.setAttribute('fill', i === 2 || i === 5 ? shade(petal, -.08) : petal); });
    } };
  }

  /* دستهٔ جعفری؛ مبدأ: پای ساقه‌ها. set(x, y, L, k بالا رفتن آب قند 0..1, sway, cut زاویهٔ برش) */
  function parsleyG(parent, sv, n) {
    n = n || 4; var g = S(parent, 'g', {}), st = [], sug = [], tops = [];
    for (var i = 0; i < n; i++) { st.push(S(g, 'path', { stroke: '#7cb342', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'butt' })); sug.push(S(g, 'path', { stroke: '#fffde7', 'stroke-width': 2.4, 'stroke-dasharray': '3 6', fill: 'none', 'stroke-linecap': 'round' })); }
    for (var j = 0; j < n; j++) { var t = S(g, 'g', {}); for (var q = 0; q < 9; q++) { var a = q / 9 * 6.28; S(t, 'circle', { cx: Math.cos(a) * (q % 2 ? 13 : 20), cy: Math.sin(a) * (q % 2 ? 10 : 14) - 4, r: q % 2 ? 9 : 11, fill: q % 3 ? '#43a047' : '#66bb6a', stroke: '#2e7d32', 'stroke-width': 1 }); } S(t, 'circle', { cx: 0, cy: -4, r: 10, fill: '#558b2f' }); tops.push(t); }
    var stars = [0, 1, 2, 3, 4, 5].map(function (i) { return F.star(g, 0, 0, 6 + i % 2 * 3, '#fff59d'); });
    return { g: g, set: function (x, y, L, k, sw, t) {
      sw = sw || 0; t = t || 0;
      for (var i = 0; i < n; i++) {
        var dx = (i - (n - 1) / 2) * 16, spread = (i - (n - 1) / 2) * 24, tx = x + spread + sw, ty = y - L + Math.abs(i - (n - 1) / 2) * 16, pts = qpts(x + dx * .25, y, x + dx * .6 + sw * .3, y - L * .5, tx, ty, 20);
        st[i].setAttribute('d', polyD(pts)); sug[i].setAttribute('d', k > .01 ? polyD(upto(pts, k)) : 'M0 0'); sug[i].setAttribute('stroke-dashoffset', (-t * 14).toFixed(1)); op(sug[i], k > .01 ? 1 : 0);
        tops[i].setAttribute('transform', 'translate(' + P(tx, ty) + ') rotate(' + (spread * .5 + sw).toFixed(1) + ')');
      }
      var sweet = cl((k - .9) * 10);
      stars.forEach(function (s, i) { var a = i / 6 * 6.28 + t; F.twinkle(s, x + Math.cos(a) * 60 + sw, y - L - 10 + Math.sin(a) * 26, t, i / 6, sweet); if (!sweet) s.setAttribute('opacity', 0); });
    } };
  }

  /* برگ بزرگ با رگبرگ؛ kind: 'net' (چنار، منشعب) یا 'par' (ذرّت، موازی). مبدأ: دم برگ. set(x, y, s, rot, آب در رگبرگ 0..1, زردی) */
  function veinLeaf(parent, sv, kind) {
    var g = S(parent, 'g', {}), body = S(g, 'path', { stroke: '#33691e', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }), vb = S(g, 'g', {}), vw = S(g, 'g', {}), lines = [];
    function V(d, w, at) { S(vb, 'path', { d: d, stroke: '#c5e1a5', 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' }); lines.push({ e: S(vw, 'path', { d: d, stroke: VES, 'stroke-width': w * .7, fill: 'none', 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }), at: at }); }
    if (kind === 'par') {
      body.setAttribute('d', 'M-14 0 Q-40 -120 -6 -300 Q0 -316 6 -300 Q40 -120 14 0 Z');
      V('M0 30 V0', 6, 0);
      for (var i = -3; i <= 3; i++) V('M' + (i * 4) + ' 0 Q' + (i * 9) + ' -150 0 -304', i ? 2.2 : 4, .1 + Math.abs(i) * .04);
    } else {
      var C = [0, -60], tips = [[-90, 150], [-40, 128], [-140, 128], [5, 92], [-185, 92]], pts = [];
      tips.sort(function (a, b) { return a[0] - b[0]; });
      tips.forEach(function (tp, k) {
        var a = tp[0] * Math.PI / 180; pts.push([C[0] + Math.cos(a) * tp[1], C[1] + Math.sin(a) * tp[1]]);
        if (k < tips.length - 1) { var a2 = (tp[0] + tips[k + 1][0]) / 2 * Math.PI / 180; pts.push([C[0] + Math.cos(a2) * 50, C[1] + Math.sin(a2) * 50]); }
      });
      var d = 'M0 -6 L' + P(pts[0][0], pts[0][1]); for (var q = 1; q < pts.length; q++) d += ' L' + P(pts[q][0], pts[q][1]); body.setAttribute('d', d + ' Z');
      V('M0 40 V-6 L' + P(C[0], C[1]), 7, 0);
      tips.forEach(function (tp, k) {
        var a = tp[0] * Math.PI / 180, ex = C[0] + Math.cos(a) * tp[1] * .94, ey = C[1] + Math.sin(a) * tp[1] * .94; V('M' + P(C[0], C[1]) + ' L' + P(ex, ey), 4, .18);
        [.35, .6, .8].forEach(function (f, j) { var bx = C[0] + Math.cos(a) * tp[1] * f, by = C[1] + Math.sin(a) * tp[1] * f; [-1, 1].forEach(function (sd) { var b = a + sd * .75; V('M' + P(bx, by) + ' L' + P(bx + Math.cos(b) * (26 - j * 6), by + Math.sin(b) * (26 - j * 6)), 1.8, .4 + f * .4); }); });
      });
    }
    return { g: g, set: function (x, y, s, rot, w, yel) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (rot || 0).toFixed(1) + ') scale(' + s + ')');
      body.setAttribute('fill', mix(kind === 'par' ? '#9ccc65' : '#7cb342', '#d4c45a', yel || 0));
      lines.forEach(function (L) { var q = cl((w - L.at) / .5); L.e.setAttribute('stroke-dashoffset', (1 - q).toFixed(3)); });
    } };
  }

  /* روزنه (دو یاختهٔ نگهبان لوبیایی شکل)؛ مبدأ: وسط. set(x, y, s, باز 0..1, وازلین 0..1) */
  function stomaG(parent, sv) {
    var g = S(parent, 'g', {}), cells = [S(g, 'path', { fill: '#9ccc65', stroke: '#558b2f', 'stroke-width': 2 }), S(g, 'path', { fill: '#9ccc65', stroke: '#558b2f', 'stroke-width': 2 })];
    var pore = S(g, 'ellipse', { cx: 0, cy: 0, ry: 17, fill: '#2e3b1f' }), dots = [];
    for (var i = 0; i < 6; i++) dots.push(S(g, 'circle', { cx: (i % 2 ? 1 : -1) * 15, cy: -12 + (i >> 1) * 12, r: 2.6, fill: '#33691e' }));
    var plug = S(g, 'ellipse', { cx: 0, cy: 0, rx: 34, ry: 32, fill: 'rgba(255,224,130,.85)', stroke: '#f9a825', 'stroke-width': 2 });
    return { g: g, set: function (x, y, s, open, vas) {
      var o = 1.5 + cl(open) * 7;
      cells[0].setAttribute('d', 'M0 -26 Q-34 -26 -34 0 Q-34 26 0 26 Q' + (-o) + ' 0 0 -26 Z'); cells[1].setAttribute('d', 'M0 -26 Q34 -26 34 0 Q34 26 0 26 Q' + o + ' 0 0 -26 Z');
      pore.setAttribute('rx', (o * .8).toFixed(1)); g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + s + ')'); op(plug, (vas || 0) * .9);
    } };
  }

  /* میکروسکوپ مدرسه؛ مبدأ: وسط پایه. ← {g, stageY} */
  function microscopeG(parent, sv) {
    var g = S(parent, 'g', {}), m = F.grad(sv, [['#eceff1', 0], ['#b0bec5', 1]], { x2: 1, y2: 0 });
    S(g, 'path', { d: 'M-70 0 H70 Q74 -18 50 -20 H-50 Q-74 -18 -70 0 Z', fill: m, stroke: '#78909c', 'stroke-width': 2 });
    S(g, 'path', { d: 'M20 -20 Q46 -90 18 -170 L-2 -164 Q22 -90 2 -20 Z', fill: m, stroke: '#78909c', 'stroke-width': 2 });
    S(g, 'rect', { x: -60, y: -86, width: 92, height: 10, rx: 3, fill: '#455a64' });
    S(g, 'circle', { cx: -14, cy: -56, r: 12, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 2 });
    S(g, 'path', { d: 'M-24 -110 L-4 -190 L18 -184 L-2 -104 Z', fill: '#90caf9', stroke: '#1e88e5', 'stroke-width': 2 });
    S(g, 'rect', { x: -12, y: -222, width: 22, height: 36, rx: 4, fill: '#1e88e5', transform: 'rotate(14 0 -200)' });
    S(g, 'rect', { x: -24, y: -112, width: 22, height: 16, rx: 3, fill: '#546e7a' });
    S(g, 'circle', { cx: 30, cy: -96, r: 13, fill: '#607d8b', stroke: '#37474f', 'stroke-width': 2 });
    return { g: g, stageY: -86 };
  }

  /* نمای میکروسکوپی پوست برگ: یاخته‌های کشیده مثل آجر و چند روزنه، در دایره‌ای به شعاع r؛ ← {g, st:[{x,y,s}], set(x, y, open, blur?)} */
  function cellView(parent, sv, r, o) {
    o = o || {}; var g = S(parent, 'g', {}), id = F.id('cv'), cp = S(F.defs(sv), 'clipPath', { id: id }); S(cp, 'circle', { r: r });
    var in1 = S(g, 'g', { 'clip-path': 'url(#' + id + ')' });
    S(in1, 'rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, fill: o.bg || '#f4ecc2' });
    var cw = 96, ch = 30, rows = Math.ceil(2 * r / ch) + 1;
    for (var i = 0; i < rows; i++) for (var j = -1; j < Math.ceil(2 * r / cw) + 1; j++) S(in1, 'rect', { x: -r + j * cw + (i % 2 ? cw / 2 : 0) + 2, y: -r + i * ch + 2, width: cw - 4, height: ch - 4, rx: 10, fill: o.cell || '#efe3a8', stroke: o.line || '#b9a35a', 'stroke-width': 2 });
    var st = (o.pos || [[-r * .45, -r * .3], [r * .35, -r * .45], [r * .1, r * .15], [-r * .3, r * .5], [r * .55, r * .4]]).map(function (p) { var s = stomaG(in1, sv); return { x: p[0], y: p[1], s: s }; });
    S(g, 'circle', { r: r, fill: 'none', stroke: '#37474f', 'stroke-width': 10 });
    return { g: g, inner: in1, st: st, set: function (x, y, open, sc) { g.setAttribute('transform', 'translate(' + P(x, y) + ')'); st.forEach(function (q) { q.s.set(q.x, q.y, sc || .7, open, 0); }); } };
  }

  /* مولکول گاز؛ kind 'o' اکسیژن (آبی) یا 'c' کربن‌دی‌اکسید (خاکستری) */
  function gasG(parent, kind) { var g = S(parent, 'g', {}), c = kind === 'o' ? O2C : CO2C; S(g, 'circle', { cx: -6, cy: 0, r: 7, fill: c, stroke: '#fff', 'stroke-width': 1.5 }); S(g, 'circle', { cx: 6, cy: 0, r: 7, fill: c, stroke: '#fff', 'stroke-width': 1.5 }); if (kind !== 'o') S(g, 'circle', { cx: 0, cy: -9, r: 6, fill: '#424242', stroke: '#fff', 'stroke-width': 1.5 }); return g; }
  function gasLegend(sv, x, y) { var a = gasG(sv, 'o'), b = gasG(sv, 'c'); tr(a, x - 150, y); tr(b, x + 60, y); F.text(sv, x - 100, y + 7, 'اکسیژن', { size: 18, fill: '#1565c0' }); F.text(sv, x + 140, y + 7, 'کربن‌دی‌اکسید', { size: 18, fill: '#424242' }); }

  /* قطرهٔ آبِ خندان (شخصیت داستان)؛ set(x, y, s, t, rot) */
  function dropChar(parent, sv) {
    var g = S(parent, 'g', {}), b = S(g, 'g', {});
    S(b, 'path', { d: 'M0 -34 Q22 -6 22 10 Q22 30 0 30 Q-22 30 -22 10 Q-22 -6 0 -34 Z', fill: F.grad(sv, [['#b3e5fc', 0], ['#29b6f6', 1]]), stroke: '#0288d1', 'stroke-width': 2.5 });
    S(b, 'path', { d: 'M-12 2 Q-14 -8 -6 -16', stroke: 'rgba(255,255,255,.85)', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
    var eyes = [S(b, 'ellipse', { cx: -7, cy: 6, rx: 3.4, ry: 4.4, fill: '#0d2a4a' }), S(b, 'ellipse', { cx: 8, cy: 6, rx: 3.4, ry: 4.4, fill: '#0d2a4a' })];
    S(b, 'path', { d: 'M-7 16 Q1 23 9 16', stroke: '#0d2a4a', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' });
    S(b, 'circle', { cx: -14, cy: 14, r: 3.5, fill: '#f48fb1', opacity: .6 }); S(b, 'circle', { cx: 15, cy: 14, r: 3.5, fill: '#f48fb1', opacity: .6 });
    return { g: g, set: function (x, y, s, t, rot) { var sq = 1 + Math.sin((t || 0) * 6) * .04; g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (rot || 0).toFixed(1) + ') scale(' + (s * sq).toFixed(3) + ' ' + (s / sq).toFixed(3) + ')'); var bl = (((t || 0) * .4) % 1) < .05 ? .15 : 1; eyes.forEach(function (e) { e.setAttribute('ry', (4.4 * bl).toFixed(2)); }); } };
  }
  /* نقطه‌ای روی مسیر شکسته به نسبت f (0..1) */
  function along(a, f) { f = cl(f) * (a.length - 1); var i = Math.min(a.length - 2, Math.floor(f)), r = f - i; return [lerp(a[i][0], a[i + 1][0], r), lerp(a[i][1], a[i + 1][1], r)]; }
  /* ذرّه‌های خاک (گرد) */
  function soilBits(parent, n, box, seed) { for (var i = 0; i < n; i++) S(parent, 'circle', { cx: box[0] + rnd(seed + i) * box[2], cy: box[1] + rnd(seed + i * 2.7) * box[3], r: 3 + rnd(seed + i * 5.1) * 7, fill: ['#8d6e63', '#6d4c41', '#a1887f', '#5d4037'][i % 4], opacity: .85 }); }

  /* نقطهٔ دستِ یک F.kid (پسر/مرد) در مختصات صفحه: kid در (X, Y) با مقیاس s، بازو با زاویهٔ a درجه */
  function handAt(X, Y, s, a, lx, ly) { var r = a * Math.PI / 180; lx = lx || 0; ly = ly == null ? 52 : ly; return [X + s * (-24 + lx * Math.cos(r) - ly * Math.sin(r)), Y + s * (30 + lx * Math.sin(r) + ly * Math.cos(r))]; }
  /* گل‌های باغچه؛ set(x, y, شادابی 0..1, t) */
  function bedG(parent, sv, n) {
    var g = S(parent, 'g', {}); S(g, 'path', { d: 'M-80 0 Q-60 -26 0 -28 Q60 -26 80 0 Z', fill: '#6d4c41' }); S(g, 'path', { d: 'M-80 0 Q0 10 80 0', stroke: '#4e342e', 'stroke-width': 3, fill: 'none' });
    var fl = [];
    for (var i = 0; i < (n || 5); i++) { var f = S(g, 'g', {}), st = S(f, 'path', { stroke: '#558b2f', 'stroke-width': 3, fill: 'none' }), hd = S(f, 'g', {}); for (var k = 0; k < 5; k++) S(hd, 'circle', { cx: Math.cos(k * 1.257) * 6, cy: Math.sin(k * 1.257) * 6, r: 5.5 }); S(hd, 'circle', { r: 4, fill: '#fdd835' }); fl.push({ st: st, hd: hd, x: -56 + i * 28, c: ['#ec407a', '#ab47bc', '#ff7043', '#42a5f5', '#ef5350'][i % 5] }); }
    return { g: g, set: function (x, y, hp, t) { g.setAttribute('transform', 'translate(' + P(x, y) + ')'); fl.forEach(function (f, i) { var h = 34 + 16 * hp + (i % 2) * 8, sw = Math.sin(t * 1.5 + i) * 2 + (1 - hp) * 10; f.st.setAttribute('d', 'M' + f.x + ' -20 Q' + (f.x + sw * .3) + ' ' + (-20 - h * .5) + ' ' + (f.x + sw) + ' ' + (-20 - h)); tr(f.hd, f.x + sw, -20 - h, .7 + .4 * hp); for (var k = 0; k < 5; k++) f.hd.childNodes[k].setAttribute('fill', mix('#bdbdbd', f.c, hp)); }); } };
  }

  var ANIMS = {
    /* s1. سفر آب در درخت: از نوک ریشه‌ها، از میان تنه، تا برگ‌ها */
    rootToLeaf: function (sv) {
      var GY = 352; skyRect(sv, '#b3e5fc', '#f1f8e9');
      S(sv, 'rect', { y: GY, width: 760, height: 528 - GY, fill: F.grad(sv, [['#8d6e63', 0], ['#5d4037', 1]]) }); S(sv, 'path', { d: 'M0 ' + GY + ' Q190 ' + (GY - 12) + ' 380 ' + GY + ' T760 ' + GY + ' V' + (GY + 8) + ' H0 Z', fill: '#9ccc65' });
      soilBits(sv, 40, [0, GY + 14, 760, 528 - GY - 14], 4);
      var B = [372, GY + 6], tips = [[200, 470], [282, 512], [452, 512], [560, 468], [376, 522], [640, 410], [120, 410]];
      var roots = tips.map(function (tp, i) { var a = qpts(tp[0], tp[1], (tp[0] + B[0]) / 2 + (i % 2 ? 26 : -26), (tp[1] + B[1]) / 2 + 30, B[0], B[1], 14); S(sv, 'path', { d: polyD(a), stroke: '#efe1c6', 'stroke-width': 9 - (i > 4 ? 3 : 0), fill: 'none', 'stroke-linecap': 'round' }); return a; });
      S(sv, 'path', { d: 'M318 ' + (GY + 8) + ' Q330 250 344 120 L404 120 Q414 250 428 ' + (GY + 8) + ' Z', fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]], { x2: 1, y2: 0 }) });
      S(sv, 'path', { d: 'M346 ' + (GY + 4) + ' Q352 250 360 126 L390 126 Q396 250 402 ' + (GY + 4) + ' Z', fill: '#f5e6b8' });
      var trunk = qpts(B[0], B[1], 376, 240, 376, 132, 12), brs = [[[376, 132], [300, 116], [214, 88]], [[376, 132], [452, 110], [548, 82]], [[376, 132], [380, 90], [384, 44]]].map(function (b) { var a = qpts(b[0][0], b[0][1], b[1][0], b[1][1], b[2][0], b[2][1], 10); S(sv, 'path', { d: polyD(a), stroke: '#795548', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' }); S(sv, 'path', { d: polyD(a), stroke: '#f5e6b8', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }); return a; });
      var crown = S(sv, 'g', {}), lv = [];
      [[214, 80, 58], [300, 60, 62], [384, 44, 66], [470, 58, 62], [548, 78, 58], [250, 140, 44], [510, 136, 46], [384, 108, 50], [140, 120, 38], [624, 116, 40]].forEach(function (c, i) { lv.push(S(crown, 'circle', { cx: c[0], cy: c[1], r: c[2], fill: ['#66bb6a', '#43a047', '#81c784'][i % 3], opacity: .8 })); });
      var paths = []; roots.forEach(function (r, i) { paths.push(r.concat(trunk.slice(1), brs[i % 3].slice(1))); });
      var dr = []; for (var i = 0; i < 28; i++) dr.push({ e: S(sv, 'path', { d: 'M0 -7 Q5 1 0 5 Q-5 1 0 -7 Z', fill: '#29b6f6', stroke: '#fff', 'stroke-width': 1.2 }), p: paths[i % paths.length], ph: rnd(i * 3.3) });
      var arrow = S(sv, 'path', { d: polyD(trunk.concat(brs[1].slice(1))), stroke: 'rgba(171,71,188,.65)', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' });
      var q = tag(sv, 380, 300, 'آب چطور بالا می‌رود؟', { size: 22, fill: '#4a148c', stroke: '#ce93d8' });
      var tg = [tag(sv, 640, 490, 'ریشه', { size: 20, fill: '#5d4037', stroke: '#d7ccc8' }), tag(sv, 520, 250, 'تنه', { size: 20, fill: '#4e342e', stroke: '#d7ccc8' }), tag(sv, 660, 40, 'برگ‌ها', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' })];
      return function (u, dur) {
        var T = Math.max(9, dur), on = seg(u, .6, 1.2);
        dr.forEach(function (d, i) { var f = (u * .11 + d.ph) % 1, p = along(d.p, f); tr(d.e, p[0], p[1], .9); op(d.e, on * cl(f * 8) * cl((1 - f) * 8)); });
        arrow.setAttribute('stroke-dashoffset', (1 - seg(u, T * .35, T * .3)).toFixed(3));
        lv.forEach(function (c, i) { op(c, .75 + .2 * Math.sin(u * 2 + i) * on); });
        crown.setAttribute('transform', 'rotate(' + (Math.sin(u * .8) * .8).toFixed(2) + ' 380 300)');
        q.show(seg(u, T * .55, .6) * (1 - seg(u, T - .8, .6))); tg.forEach(function (t, i) { t.show(seg(u, 1.2 + i * 1.1, .5)); });
      };
    },
    /* s2. باغبان بوستان شادی: آب می‌دهد، کود می‌ریزد و بیل می‌زند */
    parkGardener: function (sv) {
      var GY = 410, od = outdoor(sv, GY, { g1: '#9ccc65', g2: '#689f38', sx: 680 });
      [[60, 300], [720, 290]].forEach(function (p) { var t = treeG(sv, sv, { s: 1.2 }); t.set(p[0], p[1] + 60, 0, 1); });
      var X = [175, 405, 635], beds = X.map(function () { return bedG(sv, sv, 5); });
      var W = S(sv, 'g', {}), m = man(W, 0, 0, { shirt: '#2e7d32', pants: '#5d4037' }), S0 = 1.25, gy = GY - 187;
      var can = canG(sv, sv, '#26a69a'), dp = drops(sv, 9), sack = S(sv, 'g', {}); S(sack, 'path', { d: 'M-16 -26 H16 L20 22 Q0 30 -20 22 Z', fill: '#d7ccc8', stroke: '#8d6e63', 'stroke-width': 2 }); F.text(sack, 0, 6, 'کود', { size: 12, fill: '#5d4037' });
      var gran = []; for (var i = 0; i < 14; i++) gran.push(S(sv, 'circle', { r: 3, fill: '#4e342e' }));
      var spade = S(sv, 'g', {}); S(spade, 'path', { d: 'M0 0 V110', stroke: '#8d6e63', 'stroke-width': 6, 'stroke-linecap': 'round' }); S(spade, 'path', { d: 'M-14 108 H14 L10 140 Q0 150 -10 140 Z', fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 2 });
      var clods = []; for (var j = 0; j < 8; j++) clods.push(S(sv, 'circle', { r: 4 + j % 3, fill: '#5d4037' }));
      var hp = [.35, .35, .35], tg = [tag(sv, X[0], 150, '💧 آب دادن', { size: 20 }), tag(sv, X[1], 150, '🟫 کود دادن', { size: 20 }), tag(sv, X[2], 150, '⛏️ بیل زدن', { size: 20 })];
      var fin = tag(sv, 380, 60, 'نور، آب، هوا و خاک مناسب', { size: 24, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(12, dur), A = T * .78, p = cl(u / A) * 3, b = Math.min(2, Math.floor(p)), q = p - b; od(u);
        var gx = b === 0 ? X[0] - 100 : lerp(X[b - 1] - 100, X[b] - 100, ease(q / .2)), act = cl((q - .2) / .8), arm = 8, walk = q < .2 && b > 0;
        op(can.g, b === 0 ? 1 : 0); op(sack, b === 1 ? 1 : 0); op(spade, b === 2 ? 1 : 0);
        var pour = u < A + .5 && act > .05 && act < .95 ? 1 : 0;
        if (b === 0) { arm = -72; var h = handAt(gx, gy, S0, arm), tip = can.set(h[0] - 6, h[1] - 6, pour); dp(tip[0], tip[1], u, pour, X[0] > 0 ? 62 : 60); }
        else dp(0, 0, u, 0);
        if (b === 1) { arm = -62; var h2 = handAt(gx, gy, S0, arm); tr(sack, h2[0] + 10, h2[1] - 10, 1, -40 - pour * 40); gran.forEach(function (c, i) { var f = (u * 1.4 + i / 14) % 1; tr(c, h2[0] + 32 + f * 26 + (i % 3) * 6, h2[1] - 4 + f * f * 120); op(c, pour * (1 - f * .3)); }); }
        else gran.forEach(function (c) { op(c, 0); });
        if (b === 2) { var dig = u < A + .5 && act > 0 ? Math.sin(act * 18) : 0; arm = -30 + dig * 14; var h3 = handAt(gx, gy, S0, arm); tr(spade, h3[0], h3[1] - 40 + Math.max(0, dig) * -14, 1, -24 + dig * 10); clods.forEach(function (c, i) { var f = (act * 9 + i / 8) % 1; tr(c, h3[0] + 40 + f * 40 + i * 4, GY - 24 - Math.sin(f * Math.PI) * 50); op(c, act > 0 && act < .98 ? .9 * (1 - f) : 0); }); }
        else clods.forEach(function (c) { op(c, 0); });
        for (var k = 0; k < 3; k++) { var target = k < b || (k === b && act > .5) ? 1 : .35; hp[k] = lerp(.35, 1, k < b ? 1 : k === b ? cl(act * 1.3) : 0); if (u >= A) hp[k] = 1; beds[k].set(X[k], GY + 4, hp[k], u + k); void target; }
        W.setAttribute('transform', 'translate(' + gx.toFixed(1) + ' ' + gy + ')');
        m.set(u, { arm: walk ? Math.sin(u * 8) * 20 : arm, arm2: walk ? -Math.sin(u * 8) * 20 : -8, look: 8, jump: 0 });
        tg.forEach(function (t, i) { t.show(seg(u, A / 3 * i + A / 3 * .25, .5) * (1 - seg(u, A / 3 * (i + 1), .5)) + (u > A ? 0 : 0)); });
        fin.show(seg(u, A + .2, .6));
      };
    },
    /* s3. جوانه زدن دانهٔ لوبیا: اوّل ریشه، بعد ساقه */
    seedRoot: function (sv) {
      var GY = 150; skyRect(sv, '#b3e5fc', '#e8f5e9');
      S(sv, 'rect', { y: GY, width: 760, height: 528 - GY, fill: F.grad(sv, [['#8d6e63', 0], ['#4e342e', 1]]) }); soilBits(sv, 60, [0, GY + 6, 760, 370], 9);
      var b = beanG(sv, sv), SY = 236;
      var lens = S(sv, 'g', {}), lid = F.id('lz'), cp = S(F.defs(sv), 'clipPath', { id: lid }); S(cp, 'circle', { cx: 600, cy: 380, r: 110 });
      var lin = S(lens, 'g', { 'clip-path': 'url(#' + lid + ')' }); S(lin, 'rect', { x: 480, y: 260, width: 240, height: 240, fill: '#5d4037' }); soilBits(lin, 26, [490, 270, 220, 220], 3);
      var hr = hairyRoot(lin, { w: 14, hw: 2, col: '#f3ead2' }), hp = qpts(470, 300, 590, 360, 700, 470, 16);
      S(lens, 'circle', { cx: 600, cy: 380, r: 110, fill: 'none', stroke: '#455a64', 'stroke-width': 9 });
      var l1 = S(sv, 'path', { stroke: '#29b6f6', 'stroke-width': 2.5, fill: 'none' });
      var dr = []; for (var i = 0; i < 10; i++) dr.push(S(sv, 'circle', { r: 4, fill: '#4fc3f7', stroke: '#fff', 'stroke-width': 1 }));
      var t1 = tag(sv, 200, 110, 'اوّل ریشه بیرون می‌آید', { size: 20, fill: '#5d4037', stroke: '#d7ccc8' }), t2 = tag(sv, 600, 225, 'ریشه آب را می‌گیرد', { size: 20, fill: '#01579b', stroke: '#81d4fa' });
      return function (u, dur) {
        var T = Math.max(7, dur), rk = seg(u, .3, T * .45), sk = seg(u, T * .35, T * .45), z = seg(u, T * .55, .7);
        b.set(.12 + sk * .88, 380, SY, { root: rk, rs: 1.25, hs: 1.05, sway: Math.sin(u * 1.4) * 2 });
        op(lens, z); hr.set(hp, 1, z, 5, 26); l1.setAttribute('d', 'M392 330 L500 300 M392 330 L520 466'); op(l1, z * .8);
        dr.forEach(function (d, i) { var f = (u * .5 + i / 10) % 1, a = i / 10 * 6.28, x = 380 + Math.cos(a) * (120 - f * 100), y = 330 + Math.sin(a) * (80 - f * 66); tr(d, x, y); op(d, seg(u, T * .5, .6) * (1 - f)); });
        t1.show(seg(u, T * .2, .5)); t2.show(seg(u, T * .62, .5));
      };
    },
    /* s4. کاوشگری: پارچهٔ خیس، پنج دانه گندم در هر ظرف، درِ ظرف و پشت پنجره */
    wheatJars: function (sv) {
      var R = room(sv, { sy: 404, wx: 240, ww: 280, wh: 170 }), X = [250, 510];
      var jars = X.map(function () { return jarG(sv, sv, 210, 180); }), cl2 = jars.map(function (j) { return clothG(j.inside); });
      var gr = jars.map(function (j, k) { var a = []; for (var i = 0; i < 5; i++) a.push(wheatSprout(j.inside, k * 5 + i)); return a; });
      var gl = glassW(sv, sv, 50, 70), dp = drops(sv, 8);
      X.forEach(function (x, i) { F.text(sv, x, 440, 'ظرف ' + FA(i + 1), { size: 20, fill: '#4e342e' }); });
      var t1 = tag(sv, 380, 470, 'هر روز سر بزن؛ پارچه خشک نشود!', { size: 20, fill: '#0d47a1', stroke: '#90caf9' }), num = tag(sv, 380, 40, 'پنج دانه گندم روی پارچهٔ خیس', { size: 20, fill: '#5d4037', stroke: '#d7ccc8' });
      return function (u, dur) {
        var T = Math.max(12, dur), ck = seg(u, .2, T * .12), wet = seg(u, T * .15, T * .18), gk = (u - T * .36) / (T * .26), lid = seg(u, T * .64, T * .1);
        R.set(u);
        var gx = lerp(80, 580, seg(u, T * .14, T * .2)), pouring = u > T * .15 && u < T * .34 ? 1 : 0, gi = u < T * .25 ? 0 : 1;
        gl.set(lerp(X[gi] - 30, X[gi] - 30, 0), 250, .7 - wet * .5, 'rgba(129,212,250,.6)'); gl.g.setAttribute('transform', 'translate(' + (X[gi] - 20) + ' 250) rotate(' + (pouring * 70).toFixed(1) + ')'); op(gl.g, pouring); dp(X[gi] + 20, 230, u, pouring, 120); void gx;
        jars.forEach(function (j, k) {
          j.set(X[k], 404, lid, 0); cl2[k].set(0, -12, 170, cl(wet * 2 - k), ck);
          gr[k].forEach(function (g, i) { var f = cl(gk * 5 - i - k * .5), x = (i - 2) * 30, y = lerp(-250, -18, ease(f)); g.set(x, y, 0, { s: 1 }); op(g.g, f > 0 ? 1 : 0); });
        });
        num.show(seg(u, T * .4, .5) * (1 - seg(u, T * .66, .4))); t1.show(seg(u, T * .78, .5));
      };
    },
    /* s5. زیر ذرّه‌بین: روی ریشه‌ها پر از تارهای ریز سفید است */
    magnifier: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#cfd8dc', 0], ['#90a4ae', 1]]) });
      S(sv, 'rect', { y: 300, width: 760, height: 228, fill: '#8ea3b1' }); for (var i = 0; i < 20; i++) S(sv, 'path', { d: 'M' + (i * 40) + ' 300 l20 228', stroke: 'rgba(0,0,0,.04)', 'stroke-width': 8 });
      var sp = wheatSprout(sv, 3), id = F.id('mg'), cp = S(F.defs(sv), 'clipPath', { id: id }), cc = S(cp, 'circle', { r: 96 });
      var mg = S(sv, 'g', { 'clip-path': 'url(#' + id + ')' }), bgc = S(mg, 'circle', { r: 96, fill: '#7890a0' }), sp2 = wheatSprout(mg, 3);
      var rim = lensRim(sv, sv, 96), t1 = tag(sv, 380, 60, 'روی ریشه چه می‌بینی؟', { size: 22, fill: '#e65100', stroke: '#ffcc80' }), t2 = tag(sv, 380, 60, 'تارهای ریز سفید!', { size: 24, fill: '#1b5e20', stroke: '#a5d6a7' });
      var X0 = 330, Y0 = 320, Z = 2.1;
      return function (u, dur) {
        var T = Math.max(8, dur), k = seg(u, 0, T * .3) * .35 + .65;
        sp.set(X0, Y0, k, { s: 2.2, hair: .22, sway: Math.sin(u) * 2 });
        var a = seg(u, T * .25, T * .3), lx = lerp(500, 282, a) + Math.sin(u * .9) * 14 * a, ly = lerp(190, 338, a) + Math.cos(u * .7) * 8 * a;
        cc.setAttribute('cx', lx.toFixed(1)); cc.setAttribute('cy', ly.toFixed(1)); bgc.setAttribute('cx', lx.toFixed(1)); bgc.setAttribute('cy', ly.toFixed(1));
        sp2.set(lx + (X0 - lx) * Z, ly + (Y0 - ly) * Z, k, { s: 2.2 * Z, hair: 1, sway: Math.sin(u) * 2 * Z });
        rim.setAttribute('transform', 'translate(' + P(lx, ly) + ')');
        t1.show(seg(u, .4, .5) * (1 - seg(u, T * .58, .3))); t2.show(seg(u, T * .6, .5));
      };
    },
    /* s5. چند روز بعد: ظرف ۱ (با تار کشنده) در برابر ظرف ۲ (تارها جدا شده) */
    compareJars: function (sv) {
      var R = room(sv, { sy: 404, wx: 240, ww: 280, wh: 170 }), X = [250, 510];
      var jars = X.map(function () { return jarG(sv, sv, 210, 230); }), cl2 = jars.map(function (j) { var c = clothG(j.inside); c.set(0, -12, 170, .8, 1); return c; });
      var sp = jars.map(function (j, k) { var a = []; for (var i = 0; i < 5; i++) a.push(wheatSprout(j.inside, k * 5 + i)); return a; });
      X.forEach(function (x, i) { F.text(sv, x, 440, 'ظرف ' + FA(i + 1), { size: 20, fill: '#4e342e' }); });
      var sub = [tag(sv, X[0], 470, 'تار کشنده سالم', { size: 17, fill: '#1b5e20', stroke: '#a5d6a7' }), tag(sv, X[1], 470, 'تارها جدا شده', { size: 17, fill: '#b71c1c', stroke: '#ef9a9a' })];
      var dc = counter(sv, 380, 40, '#e65100'), v1 = verdict(sv, X[0], 120, true, 'سالم و بلند'), v2 = verdict(sv, X[1], 120, false, 'کوتاه و کم‌جان');
      return function (u, dur) {
        var T = Math.max(8, dur), g = seg(u, .5, T * .62), day = 1 + Math.round(g * 6); R.set(u); dc.setText('روز ' + FA(day));
        jars.forEach(function (j, k) {
          j.set(X[k], 404, 1, 0);
          sp[k].forEach(function (s, i) { var x = (i - 2) * 32, sw = Math.sin(u * 1.3 + i) * 2; if (k === 0) s.set(x, -18, .55 + .45 * g, { s: 1, tall: 1 + rnd(i) * .2, sway: sw }); else s.set(x, -18, .55 + .25 * g, { s: 1, tall: .55, gone: 1 - g * .25, yellow: g * .45, wilt: g * .2, sway: sw }); });
        });
        sub.forEach(function (t) { t.show(seg(u, .3, .5)); }); v1.show(seg(u, T * .72, .5)); v2.show(seg(u, T * .78, .5));
      };
    },
    /* s6. تار کشنده آب و موادّ محلول را از لابه‌لای ذرّه‌های خاک می‌گیرد؛ اگر آسیب ببیند، آب کمتری می‌رسد */
    rootHairs: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: F.grad(sv, [['#795548', 0], ['#4e342e', 1]]) });
      for (var i = 0; i < 26; i++) S(sv, 'ellipse', { cx: rnd(i * 4.1) * 760, cy: rnd(i * 2.3) * 528, rx: 26 + rnd(i) * 30, ry: 14 + rnd(i * 7) * 16, fill: 'rgba(129,212,250,.28)' });
      soilBits(sv, 70, [0, 0, 760, 528], 21);
      var a = qpts(-30, 110, 300, 190, 690, 360, 22), hr = hairyRoot(sv, { w: 40, hw: 3.2, col: '#f3ead2' });
      var tipsAt = function (i, s) { var p = a[i], q = a[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy), nx = -dy / m, ny = dx / m; return [p[0] + (nx * s + dx / m * .35) * 60, p[1] + (ny * s + dy / m * .35) * 60]; };
      var pts = []; for (var k = 0; k < 18; k++) { var i2 = 2 + (k * 5) % 17, s = k % 2 ? 1 : -1, tp = tipsAt(i2, s), st = [tp[0] + (rnd(k) - .5) * 160, tp[1] + s * (60 + rnd(k * 3) * 70)], path = [st, tp, a[i2]].concat(a.slice(0, i2 + 1).reverse()); pts.push({ e: k % 3 ? S(sv, 'path', { d: 'M0 -8 Q6 1 0 6 Q-6 1 0 -8 Z', fill: '#4fc3f7', stroke: '#fff', 'stroke-width': 1.2 }) : S(sv, 'circle', { r: 5, fill: ['#ffb74d', '#ba68c8'][k % 2], stroke: '#fff', 'stroke-width': 1.2 }), p: path, ph: rnd(k * 9.1), lucky: rnd(k * 1.7) < .2 }); }
      var t1 = tag(sv, 200, 470, 'تار کشنده', { size: 22, fill: '#33691e', stroke: '#c5e1a5' }), t2 = tag(sv, 540, 60, 'آب و موادّ محلول ← ریشه', { size: 20, fill: '#01579b', stroke: '#81d4fa' }), t3 = tag(sv, 380, 470, 'تارِ آسیب‌دیده ← آب کمتر', { size: 22, fill: '#b71c1c', stroke: '#ef9a9a' });
      var leg = S(sv, 'g', {}); [['#4fc3f7', 'آب'], ['#ffb74d', 'موادّ محلول']].forEach(function (c, j) { S(leg, 'circle', { cx: 700 - j * 120, cy: 500, r: 7, fill: c[0], stroke: '#fff', 'stroke-width': 1.5 }); F.text(leg, 668 - j * 120, 506, c[1], { size: 16, fill: '#fff' }); });
      return function (u, dur) {
        var T = Math.max(14, dur), dmg = seg(u, T * .58, 1.6);
        hr.gone(dmg * .88); hr.set(a, seg(u, 0, .8) * .99 + .01, seg(u, .3, 1), 7, 60);
        pts.forEach(function (q, k) { var f = (u * .16 + q.ph) % 1, p = along(q.p, f), blocked = dmg > .3 && !q.lucky && f > .12; tr(q.e, p[0], p[1]); op(q.e, seg(u, .6, .8) * cl(f * 10) * cl((1 - f) * 10) * (blocked ? cl(1 - (f - .12) * 6) : 1)); });
        t1.show(seg(u, 1, .5) * (1 - dmg)); t2.show(seg(u, 2, .5) * (1 - dmg)); t3.show(seg(u, T * .6, .5)); op(leg, seg(u, 1.5, .5));
      };
    },
    /* s7. عوض کردن گلدان: با خاکِ دور ریشه ← سالم؛ تکاندن خاک ← تارها کنده می‌شوند و گیاه پژمرده می‌شود */
    transplant: function (sv) {
      skyRect(sv, '#fff8e1', '#ffe0b2'); S(sv, 'rect', { y: 470, width: 760, height: 58, fill: '#a1887f' }); S(sv, 'path', { d: 'M380 30 V470', stroke: 'rgba(0,0,0,.12)', 'stroke-width': 4, 'stroke-dasharray': '10 10' });
      var H = [{ x0: 100, x1: 280, ball: true }, { x0: 480, x1: 660, ball: false }];
      H.forEach(function (h) {
        h.pl = beanG(sv, sv); if (h.ball) h.bl = S(sv, 'ellipse', { rx: 44, ry: 50, fill: '#5d4037', stroke: '#3e2723', 'stroke-width': 2 });
        h.p0 = potG(sv, sv, 120, 92); tr(h.p0.g, h.x0, 470); h.p1 = potG(sv, sv, 120, 92); tr(h.p1.g, h.x1, 470);
        h.s0 = S(sv, 'ellipse', { cx: h.x0, cy: 384, rx: 52, ry: 9, fill: '#4e342e' }); h.s1 = S(sv, 'ellipse', { cx: h.x1, cy: 384, rx: 52, ry: 9, fill: '#4e342e' });
        h.bits = []; if (!h.ball) for (var i = 0; i < 16; i++) h.bits.push({ e: S(sv, 'circle', { r: 3 + i % 4, fill: '#5d4037' }), dx: (rnd(i) - .5) * 70, dy: rnd(i * 2) * 50, d: rnd(i * 5) * .4 });
      });
      var v1 = verdict(sv, 190, 70, true, 'با خاک ← سالم'), v2 = verdict(sv, 570, 70, false, 'بدون خاک ← پژمرده'), t0 = tag(sv, 380, 500, 'تارهای کشنده به خاک چسبیده‌اند', { size: 19, fill: '#4e342e', stroke: '#d7ccc8' });
      return function (u, dur) {
        var T = Math.max(9, dur), up = seg(u, T * .08, T * .18), mv = seg(u, T * .28, T * .16), dn = seg(u, T * .46, T * .14), heal = seg(u, T * .62, T * .3);
        H.forEach(function (h, k) {
          var shake = !h.ball && up >= 1 && mv < .02 ? Math.sin(u * 30) * 6 : 0, x = lerp(h.x0, h.x1, mv) + shake, y = 384 - up * 150 + dn * 150;
          var wilt = h.ball ? 0 : heal * .9, yel = h.ball ? 0 : heal * .8;
          h.pl.set(1, x, y, { root: 1, rs: .5, hs: .8, wilt: wilt, yellow: yel, sway: Math.sin(u * 1.3 + k) * 2 });
          if (h.bl) { h.bl.setAttribute('cx', x.toFixed(1)); h.bl.setAttribute('cy', (y + 38).toFixed(1)); }
          op(h.s1, dn >= .99 ? 1 : 0);
          h.bits.forEach(function (b) { var f = cl((u - T * .24 - b.d) / .9); tr(b.e, x + b.dx * .5, y + 30 + b.dy * .4 + f * f * 260); op(b.e, up > .9 ? (f < 1 ? 1 : 0) : 0); });
        });
        t0.show(seg(u, T * .3, .5) * (1 - seg(u, T * .62, .4))); v1.show(seg(u, T * .8, .5)); v2.show(seg(u, T * .85, .5));
      };
    },
    /* s8. جعفری در آب قند: قند از ساقه بالا می‌رود و برگ‌ها شیرین می‌شوند */
    parsleySugar: function (sv) {
      var R = room(sv, { sy: 450, wx: 40, ww: 220, wh: 150 }), GX = [190, 410];
      var ps = GX.map(function () { return parsleyG(sv, sv, 4); }), gs = GX.map(function () { return glassW(sv, sv, 120, 160); });
      var cubes = [0, 1, 2].map(function () { var c = S(sv, 'rect', { x: -10, y: -10, width: 20, height: 20, rx: 3, fill: '#fff', stroke: '#cfd8dc', 'stroke-width': 1.5 }); return c; });
      var bub = []; for (var i = 0; i < 10; i++) bub.push(S(sv, 'circle', { r: 2.5, fill: '#fff' }));
      F.text(sv, GX[0], 488, 'آب معمولی', { size: 18, fill: '#4e342e' }); F.text(sv, GX[1], 488, 'آب قند', { size: 18, fill: '#4e342e' });
      var k = boy(sv, 640, 290, { s: .9, shirt: '#ef6c00' }), t1 = tag(sv, GX[0], 70, 'مزهٔ معمولی', { size: 19, fill: '#455a64', stroke: '#cfd8dc' }), t2 = tag(sv, GX[1], 70, 'شیرین شد! 😋', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(8, dur), dis = seg(u, T * .12, T * .25), up = seg(u, T * .3, T * .45);
        R.set(u);
        GX.forEach(function (x, i) { ps[i].set(x, 438, 290, i ? up : 0, Math.sin(u * 1.2 + i) * 2, u); gs[i].set(x, 450, .55, i ? mix('#b3e5fc', '#fffde7', dis) : 'rgba(129,212,250,.55)'); });
        cubes.forEach(function (c, i) { var f = seg(u, i * .35, .7), y = lerp(150, 410, f); tr(c, GX[1] - 24 + i * 24, y, Math.max(.01, 1 - dis), f * 40); op(c, 1 - dis); });
        bub.forEach(function (b, i) { var f = (u * .8 + i / 10) % 1; tr(b, GX[1] - 40 + (i * 9) % 80, 440 - f * 70); op(b, dis > 0 && dis < 1 ? .8 * (1 - f) : 0); });
        var taste = seg(u, T * .78, .5);
        k.set(u, { talk: taste > 0 && taste < 1 ? 1 : 0, arm: -40 * taste, look: -8, jump: taste >= 1 ? .4 : 0 });
        t1.show(seg(u, T * .8, .5)); t2.show(seg(u, T * .85, .5));
      };
    },
    /* s9. آوندها: لوله‌های باریکی که آب را از ریشه به ساقه و برگ می‌برند */
    vessels: function (sv) {
      skyRect(sv, '#e8f5e9', '#f1f8e9');
      var mini = S(sv, 'g', {}), b = beanG(mini, sv); S(sv, 'rect', { x: 60, y: 330, width: 200, height: 160, rx: 8, fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]]) });
      var hl = S(sv, 'rect', { x: 150, y: 210, width: 40, height: 90, rx: 10, fill: 'none', stroke: '#e65100', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
      S(sv, 'path', { d: 'M190 210 L330 60 M190 300 L330 500', stroke: '#e65100', 'stroke-width': 2, 'stroke-dasharray': '6 5', fill: 'none' });
      S(sv, 'rect', { x: 330, y: 30, width: 300, height: 480, rx: 34, fill: F.grad(sv, [['#9ccc65', 0], ['#c5e1a5', .5], ['#9ccc65', 1]], { x2: 1, y2: 0 }), stroke: '#558b2f', 'stroke-width': 4 });
      var XS = [380, 440, 520, 580], flows = [];
      XS.forEach(function (x, i) {
        S(sv, 'rect', { x: x - 16, y: 40, width: 32, height: 460, rx: 14, fill: 'rgba(225,245,254,.85)', stroke: '#4fc3f7', 'stroke-width': 2.5 });
        for (var y = 90; y < 500; y += 70) S(sv, 'path', { d: 'M' + (x - 16) + ' ' + y + ' h32', stroke: 'rgba(79,195,247,.6)', 'stroke-width': 2 });
        flows.push(S(sv, 'path', { d: 'M' + x + ' 496 V44', stroke: VES, 'stroke-width': 10, 'stroke-dasharray': '16 22', 'stroke-linecap': 'round', fill: 'none' }));
      });
      var dr = []; for (var i = 0; i < 12; i++) dr.push(S(sv, 'path', { d: 'M0 -8 Q6 1 0 6 Q-6 1 0 -8 Z', fill: '#0288d1', stroke: '#fff', 'stroke-width': 1.2 }));
      var t1 = tag(sv, 480, 270, 'آوند', { size: 28, fill: '#01579b', stroke: '#81d4fa' }), t2 = tag(sv, 690, 160, '⬆ به برگ', { size: 18, fill: '#1b5e20', stroke: '#a5d6a7' }), t3 = tag(sv, 690, 440, 'از ریشه', { size: 18, fill: '#5d4037', stroke: '#d7ccc8' });
      return function (u, dur) {
        var T = Math.max(7, dur), on = seg(u, .4, .8);
        b.set(1, 170, 330, { root: 1, rs: .8, hs: .9, sway: Math.sin(u) * 2 });
        flows.forEach(function (f, i) { f.setAttribute('stroke-dashoffset', (u * 60 + i * 9).toFixed(1)); op(f, on * .8); });
        dr.forEach(function (d, i) { var f = (u * .22 + i / 12) % 1; tr(d, XS[i % 4], 490 - f * 450); op(d, on * cl(f * 8) * cl((1 - f) * 8)); });
        op(hl, .5 + .5 * Math.sin(u * 4)); t1.show(seg(u, T * .25, .5)); t2.show(seg(u, T * .4, .5)); t3.show(seg(u, T * .45, .5));
      };
    },

    /* s9. آب از دمبرگ وارد رگبرگ اصلی می‌شود و به همهٔ برگ می‌رسد؛ چنار (منشعب) و ذرّت (موازی) */
    leafVeins: function (sv) {
      skyRect(sv, '#f1f8e9', '#e3f2fd');
      var a = veinLeaf(sv, sv, 'net'), b = veinLeaf(sv, sv, 'par');
      var t1 = tag(sv, 210, 500, 'رگبرگ منشعب (چنار)', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), t2 = tag(sv, 560, 500, 'رگبرگ موازی (ذرّت)', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), t3 = tag(sv, 380, 40, 'رگبرگ‌ها همان آوندهای برگ‌اند', { size: 20, fill: '#01579b', stroke: '#81d4fa' });
      return function (u, dur) {
        var T = Math.max(6, dur), w = seg(u, .3, T * .7) * 1.15;
        a.set(210, 452, 1.15, Math.sin(u * .9) * 1.5, w, 0); b.set(560, 470, 1.25, 6 + Math.sin(u * .8) * 1.5, w, 0);
        t1.show(seg(u, .5, .5)); t2.show(seg(u, .8, .5)); t3.show(seg(u, T * .55, .5));
      };
    },
    /* s10. گل‌های سفید در آب رنگی: رنگ از راه آوندهای ساقه بالا می‌رود و گلبرگ‌ها رنگی می‌شوند */
    roseDye: function (sv) {
      var R = room(sv, { sy: 450, wx: 250, ww: 260, wh: 120, beam: false }), X = [190, 380, 570], C = [DYES[0], DYES[1], DYES[2]];
      var rs = X.map(function () { return roseG(sv, sv); }), gs = X.map(function () { return glassW(sv, sv, 110, 150); });
      var dc = counter(sv, 380, 40, '#6a1b9a'), t1 = tag(sv, 380, 500, 'آب رنگی ← آوند ← گلبرگ رنگی', { size: 20, fill: '#4a148c', stroke: '#ce93d8' });
      return function (u, dur) {
        var T = Math.max(8, dur), up = seg(u, T * .12, T * .42), tint = seg(u, T * .48, T * .35); R.set(u);
        dc.setText(u < T * .12 ? 'اوّل: گل سفید' : FA(Math.max(1, Math.round((up + tint) * 12))) + ' ساعت بعد');
        X.forEach(function (x, i) { var c = C[i][1]; rs[i].set(x, 444, 280, mix('#fafafa', c, tint * .85), c, up, Math.sin(u * 1.1 + i) * 3); gs[i].set(x, 450, .6, mix('#ffffff', c, .55) ); });
        t1.show(seg(u, T * .55, .5));
      };
    },
    /* s11. ما با بینی نفس می‌کشیم؛ گیاه از کجا؟ */
    noseLeaf: function (sv) {
      skyRect(sv, '#e3f2fd', '#fffde7'); S(sv, 'rect', { y: 440, width: 760, height: 88, fill: '#c5e1a5' }); S(sv, 'path', { d: 'M380 30 V440', stroke: 'rgba(0,0,0,.1)', 'stroke-width': 4, 'stroke-dasharray': '10 10' });
      var k = boy(sv, 190, 270, { s: 1.05, shirt: '#1e88e5' });
      var lungs = S(sv, 'g', { opacity: 0 }); S(lungs, 'path', { d: 'M-6 -30 Q-40 -30 -40 10 Q-40 40 -12 40 Q-6 30 -6 -30 Z', fill: '#f48fb1', stroke: '#c2185b', 'stroke-width': 2 }); S(lungs, 'path', { d: 'M6 -30 Q40 -30 40 10 Q40 40 12 40 Q6 30 6 -30 Z', fill: '#f48fb1', stroke: '#c2185b', 'stroke-width': 2 }); S(lungs, 'path', { d: 'M0 -60 V-28', stroke: '#c2185b', 'stroke-width': 5 });
      var air = []; for (var i = 0; i < 9; i++) air.push(gasG(sv, 'o'));
      var lf = veinLeaf(sv, sv, 'net'), holes = []; for (var j = 0; j < 9; j++) holes.push(S(sv, 'ellipse', { rx: 4, ry: 7, fill: '#33691e', stroke: '#c5e1a5', 'stroke-width': 2 }));
      var hp = [[580, 300], [556, 340], [604, 350], [536, 384], [624, 384], [580, 250], [520, 330], [640, 330], [580, 404]], air2 = []; for (var m = 0; m < 9; m++) air2.push(gasG(sv, 'o'));
      var t1 = tag(sv, 190, 60, 'بینی ← شش‌ها', { size: 22, fill: '#880e4f', stroke: '#f8bbd0' }), q = tag(sv, 570, 60, 'گیاه بینی ندارد! پس…؟', { size: 22, fill: '#e65100', stroke: '#ffcc80' }), t2 = tag(sv, 570, 60, 'سوراخ‌های ریزِ برگ', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(10, dur), br = .5 + .5 * Math.sin(u * 1.8), hole = seg(u, T * .62, 1);
        k.set(u, { look: 4 }); lungs.setAttribute('transform', 'translate(190 352) scale(' + (1 + br * .12).toFixed(3) + ')'); op(lungs, seg(u, .6, .6));
        air.forEach(function (a, i) { var f = (u * .3 + i / 9) % 1, p = f < .5 ? [lerp(60, 192, f * 2), lerp(150, 252, f * 2)] : [192 + (i % 2 ? 1 : -1) * (f - .5) * 40, lerp(252, 352, (f - .5) * 2)]; tr(a, p[0], p[1], .7); op(a, seg(u, .6, .6) * cl((1 - f) * 6)); });
        lf.set(580, 430, 1.05, Math.sin(u * .8) * 1.5, 0, 0);
        holes.forEach(function (h, i) { tr(h, hp[i][0], hp[i][1], Math.max(.01, hole)); op(h, hole); });
        air2.forEach(function (a, i) { var f = (u * .35 + i / 9) % 1, tp = hp[i], s = [tp[0] + 120 * (i % 2 ? 1 : -1), tp[1] - 140]; tr(a, lerp(s[0], tp[0], f), lerp(s[1], tp[1], f), .7 * (1 - f * .6)); op(a, hole * cl((1 - f) * 5)); });
        t1.show(seg(u, 1, .5)); q.show(seg(u, 2, .5) * (1 - seg(u, T * .62 - .4, .35))); t2.show(seg(u, T * .62, .5));
      };
    },
    /* s11. لایهٔ نازک برگ تره روی تیغه، قطرهٔ آب، تیغک و میکروسکوپ */
    microscope: function (sv) {
      skyRect(sv, '#eceff1', '#cfd8dc'); S(sv, 'rect', { y: 440, width: 760, height: 88, fill: F.grad(sv, [['#bc8f63', 0], ['#8d6346', 1]]) });
      var mc = microscopeG(sv, sv); tr(mc.g, 600, 440);
      var lA = S(sv, 'g', {}), lB = S(sv, 'g', {}); S(lA, 'rect', { x: -90, y: -18, width: 90, height: 36, rx: 8, fill: '#7cb342', stroke: '#33691e', 'stroke-width': 2 }); S(lB, 'rect', { x: 0, y: -18, width: 90, height: 36, rx: 8, fill: '#7cb342', stroke: '#33691e', 'stroke-width': 2 });
      var peel = S(sv, 'rect', { x: -40, y: -12, width: 80, height: 24, rx: 4, fill: 'rgba(255,255,255,.75)', stroke: '#b0bec5', 'stroke-width': 1.5 });
      var slide = S(sv, 'g', {}); S(slide, 'rect', { x: -100, y: -8, width: 200, height: 16, rx: 3, fill: 'rgba(225,245,254,.7)', stroke: '#90a4ae', 'stroke-width': 2 });
      var drop = S(sv, 'path', { d: 'M0 -9 Q7 2 0 7 Q-7 2 0 -9 Z', fill: '#4fc3f7' }), cover = S(sv, 'rect', { x: -32, y: -4, width: 64, height: 8, rx: 2, fill: 'rgba(225,245,254,.85)', stroke: '#78909c', 'stroke-width': 1.5 });
      var view = cellView(sv, sv, 120), t = tag(sv, 380, 40, '', { size: 21, fill: '#263238', stroke: '#b0bec5' });
      var steps = ['۱. برگ تره را بشکن', '۲. لایهٔ نازک را جدا کن و روی تیغه بگذار', '۳. یک قطره آب و تیغک', '۴. زیر میکروسکوپ ببین'];
      return function (u, dur) {
        var T = Math.max(9, dur), s1 = seg(u, .2, T * .12), s2 = seg(u, T * .16, T * .2), s3 = seg(u, T * .38, T * .14), s4 = seg(u, T * .54, T * .14), s5 = seg(u, T * .7, .8);
        tr(lA, 200 - s1 * 10, 170, 1, -s1 * 25); tr(lB, 200 + s1 * 10, 170, 1, s1 * 25); op(lA, 1 - s5); op(lB, 1 - s5);
        var sx = lerp(200, 600 - 14, s4), sy = lerp(330, 440 + mc.stageY - 6, s4);
        tr(slide, sx, sy); tr(peel, lerp(214, sx, s2), lerp(188, sy - 10, s2), lerp(.5, 1, s2)); op(peel, s1 > .9 ? 1 : 0);
        var df = seg(u, T * .38, T * .07); tr(drop, sx, lerp(240, sy - 16, df)); op(drop, s3 > 0 && s3 < .6 ? 1 : 0);
        tr(cover, sx, lerp(250, sy - 14, seg(u, T * .46, T * .06))); op(cover, s3 > .55 ? 1 : 0);
        view.set(230, 290, .8, .6); view.g.setAttribute('transform', 'translate(230 290) scale(' + Math.max(.01, s5).toFixed(3) + ')'); op(view.g, s5);
        var i = s5 > 0 ? 3 : s3 > 0 ? 2 : s2 > 0 ? 1 : 0; t.setText(steps[i]); t.show(seg(u, .1, .4));
      };
    },
    /* s12. روزنه: اکسیژن وارد برگ می‌شود و کربن‌دی‌اکسید بیرون می‌رود */
    stomata: function (sv) {
      S(sv, 'rect', { width: 760, height: 528, fill: '#c5e1a5' });
      for (var i = 0; i < 9; i++) for (var j = 0; j < 7; j++) S(sv, 'ellipse', { cx: j * 120 + (i % 2) * 60, cy: i * 64, rx: 58, ry: 30, fill: '#aed581', stroke: '#7cb342', 'stroke-width': 2 });
      var st = stomaG(sv, sv), gin = [], gout = [];
      for (var k = 0; k < 8; k++) { gin.push({ e: gasG(sv, 'o'), s: [60 + rnd(k) * 220, 30 + rnd(k * 3) * 160], ph: k / 8 }); gout.push({ e: gasG(sv, 'c'), s: [480 + rnd(k * 5) * 230, 30 + rnd(k * 7) * 160], ph: k / 8 + .06 }); }
      var lg = S(sv, 'g', {}); S(lg, 'rect', { x: 150, y: 466, width: 460, height: 46, rx: 23, fill: '#fff', opacity: .9 }); gasLegend(lg, 380, 490);
      var t1 = tag(sv, 380, 400, 'روزنه', { size: 26, fill: '#1b5e20', stroke: '#a5d6a7' }), a1 = tag(sv, 160, 230, 'به داخل ⬇', { size: 19, fill: '#1565c0', stroke: '#90caf9' }), a2 = tag(sv, 610, 230, 'به بیرون ⬆', { size: 19, fill: '#424242', stroke: '#bdbdbd' });
      return function (u, dur) {
        var T = Math.max(8, dur), on = seg(u, .4, .8), O = [380, 270];
        st.set(O[0], O[1], 3.2, .75 + .25 * Math.sin(u * 1.4), 0);
        gin.forEach(function (g) { var f = (u * .22 + g.ph) % 1; tr(g.e, lerp(g.s[0], O[0], f), lerp(g.s[1], O[1], f), Math.max(.01, 1 - Math.pow(f, 3))); op(g.e, on * cl(f * 6)); });
        gout.forEach(function (g) { var f = (u * .22 + g.ph) % 1; tr(g.e, lerp(O[0], g.s[0], f), lerp(O[1], g.s[1], f), Math.max(.01, Math.sqrt(f))); op(g.e, on * seg(u, T * .25, .6) * cl((1 - f) * 6)); });
        op(lg, seg(u, .8, .6)); t1.show(seg(u, .3, .5)); a1.show(seg(u, 1.4, .5)); a2.show(seg(u, T * .3, .5));
      };
    },
    /* s13. وازلین روزنه‌ها را می‌بندد؛ هوا رد نمی‌شود و برگ پژمرده می‌شود */
    vaseline: function (sv) {
      skyRect(sv, '#fffde7', '#f1f8e9'); S(sv, 'rect', { y: 470, width: 760, height: 58, fill: '#a1887f' });
      function geraLeaf(par) {
        var g = S(par, 'g', {}), pts = []; for (var i = 0; i < 14; i++) { var a = i / 14 * 6.283, r = i % 2 ? 92 : 108; pts.push([Math.cos(a) * r, Math.sin(a) * r * .9 - 120]); }
        S(g, 'path', { d: 'M0 0 Q4 -14 0 -30', stroke: '#689f38', 'stroke-width': 7, fill: 'none' });
        var body = S(g, 'path', { d: smooth(pts), stroke: '#33691e', 'stroke-width': 2.5 });
        S(g, 'path', { d: 'M0 -30 L0 -200 M0 -110 L-80 -160 M0 -110 L80 -160 M0 -70 L-90 -90 M0 -70 L90 -90', stroke: '#c5e1a5', 'stroke-width': 3, fill: 'none' });
        var st = [[-50, -150], [40, -170], [-20, -90], [60, -100], [-70, -110], [20, -140]].map(function (p) { var s = stomaG(g, sv); s.set(p[0], p[1], .28, .8, 0); return { s: s, x: p[0], y: p[1] }; });
        var id = F.id('vz'), cp = S(F.defs(sv), 'clipPath', { id: id }), cr = S(cp, 'rect', { x: -120, y: -240, width: 0, height: 240 });
        var vas = S(g, 'path', { d: smooth(pts), fill: 'rgba(255,236,150,.7)', 'clip-path': 'url(#' + id + ')' });
        return { g: g, body: body, st: st, cr: cr, vas: vas };
      }
      var L = [geraLeaf(sv), geraLeaf(sv)], X = [210, 550];
      X.forEach(function (x) { S(sv, 'path', { d: 'M' + x + ' 470 V300', stroke: '#689f38', 'stroke-width': 8 }); });
      var fing = handG(sv, '#ffe0b2'), air = []; for (var i = 0; i < 12; i++) air.push(gasG(sv, 'o'));
      var lb = [tag(sv, 210, 505, 'برگ معمولی', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), tag(sv, 550, 505, 'برگِ وازلین‌خورده', { size: 19, fill: '#e65100', stroke: '#ffcc80' })], v = verdict(sv, 380, 36, false, 'روزنهٔ بسته ← پژمرده'), x2 = tag(sv, 380, 80, '✗ هوا رد نمی‌شود', { size: 18, fill: '#b71c1c', stroke: '#ef9a9a' });
      return function (u, dur) {
        var T = Math.max(9, dur), rub = seg(u, T * .08, T * .25), shut = seg(u, T * .3, .8), wil = seg(u, T * .55, T * .35);
        L.forEach(function (l, k) {
          var w = k ? wil : 0; l.g.setAttribute('transform', 'translate(' + X[k] + ' 300) rotate(' + (k ? w * 38 : Math.sin(u) * 1.5).toFixed(1) + ')');
          l.body.setAttribute('fill', mix('#7cb342', '#cdbb55', w)); l.st.forEach(function (q) { q.s.set(q.x, q.y, .28, k ? .8 - shut * .8 : .8, k ? shut : 0); });
          if (k) l.cr.setAttribute('width', (rub * 240).toFixed(1)); else l.cr.setAttribute('width', 0);
        });
        tr(fing, 550 - 110 + rub * 220, 170 - Math.sin(rub * 12) * 20, .7, -20); op(fing, rub > 0 && rub < 1 ? 1 : 0);
        air.forEach(function (a, i) { var k = i % 2, f = (u * .4 + i / 12) % 1, tx = X[k] + ((i * 37) % 120 - 60), ty = 300 - 90 - (i * 23) % 80, sx = tx + (k ? 140 : -140), sy = ty - 120, ff = k && shut > .5 ? (f < .6 ? f : .6 - (f - .6)) : f; tr(a, lerp(sx, tx, ff), lerp(sy, ty, ff), .6); op(a, seg(u, .3, .5) * cl((1 - f) * 5)); });
        lb.forEach(function (t, i) { t.show(seg(u, .3 + i * .3, .5)); }); x2.show(seg(u, T * .4, .5)); v.show(seg(u, T * .8, .5));
      };
    },
    /* s14. داستان: سفر قطره از خاک تا روزنه */
    dropJourney: function (sv) {
      skyRect(sv, '#b3e5fc', '#e1f5fe'); var GY = 380;
      S(sv, 'rect', { y: GY, width: 760, height: 528 - GY, fill: F.grad(sv, [['#8d6e63', 0], ['#5d4037', 1]]) }); soilBits(sv, 40, [0, GY + 8, 760, 140], 31);
      var r1 = hairyRoot(sv, { w: 12, hw: 2, col: '#f3ead2' }), r2 = hairyRoot(sv, { w: 10, hw: 2, col: '#f3ead2' });
      var A1 = qpts(380, GY + 4, 320, 450, 150, 500, 18), A2 = qpts(380, GY + 4, 470, 450, 620, 500, 18);
      S(sv, 'rect', { x: 352, y: 150, width: 56, height: GY - 146, rx: 18, fill: F.grad(sv, [['#8bc34a', 0], ['#c5e1a5', .5], ['#8bc34a', 1]], { x2: 1, y2: 0 }), stroke: '#558b2f', 'stroke-width': 3 });
      S(sv, 'rect', { x: 370, y: 156, width: 20, height: GY - 156, rx: 9, fill: 'rgba(225,245,254,.9)', stroke: '#4fc3f7', 'stroke-width': 2 });
      var flow = S(sv, 'path', { d: 'M380 ' + GY + ' V160', stroke: VES, 'stroke-width': 6, 'stroke-dasharray': '10 14', fill: 'none' });
      var lf = veinLeaf(sv, sv, 'net'), lf2 = veinLeaf(sv, sv, 'net');
      var vap = [0, 1, 2].map(function () { return S(sv, 'path', { stroke: 'rgba(255,255,255,.9)', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }); });
      var W = [[110, 480, 'خاک'], [200, 470, 'تار کشنده'], [290, 432, 'ریشه'], [376, 386, ''], [380, 320, 'آوند؛ آسانسورِ گیاه!'], [380, 240, ''], [384, 168, ''], [440, 128, 'رگبرگ'], [500, 96, ''], [536, 78, 'روزنه'], [600, 50, ''], [680, 30, 'به هوا!']];
      var path = W.map(function (w) { return [w[0], w[1]]; }), d = dropChar(sv, sv), tg = tag(sv, 380, 500, '', { size: 22, fill: '#0d47a1', stroke: '#90caf9' });
      return function (u, dur) {
        var T = Math.max(12, dur), f = seg(u, .5, T * .82), p = along(path, f), idx = Math.min(W.length - 1, Math.floor(f * (W.length - 1) + .001)), lab = '';
        for (var i = idx; i >= 0; i--) if (W[i][2]) { lab = W[i][2]; break; }
        r1.set(A1, 1, 1, 3, 12); r2.set(A2, 1, 1, 8, 12); flow.setAttribute('stroke-dashoffset', (u * 40).toFixed(1));
        lf.set(392, 168, .78, 62 + Math.sin(u) * 1.5, f > .55 ? seg(f, .55, .25) * 1.2 : 0, 0); lf2.set(368, 220, .6, -60 + Math.sin(u + 1) * 1.5, .6, 0);
        var out = cl((f - .82) / .18); d.set(p[0], p[1], .8 * (1 - out * .5), u, f > .3 && f < .6 ? 0 : Math.sin(u * 3) * 8); op(d.g, 1 - out * .7);
        vap.forEach(function (v, i) { var y = 60 - i * 14 - out * 20; v.setAttribute('d', 'M' + (620 + i * 22) + ' ' + y + ' q6 -8 0 -16 q-6 -8 0 -16'); op(v, out * (1 - i * .2)); });
        tg.setText(lab); tg.show(seg(u, .5, .4));
      };
    },
    /* s15. خلاصه: تار کشنده ← آوند ← رگبرگ ← روزنه */
    summaryPlant: function (sv) {
      var GY = 330; skyRect(sv, '#e1f5fe', '#f1f8e9'); S(sv, 'rect', { y: GY, width: 760, height: 528 - GY, fill: F.grad(sv, [['#8d6e63', 0], ['#5d4037', 1]]) }); soilBits(sv, 30, [0, GY + 8, 460, 190], 41);
      var b = beanG(sv, sv), flow = S(sv, 'path', { d: 'M260 ' + GY + ' V150', stroke: VES, 'stroke-width': 5, 'stroke-dasharray': '10 12', fill: 'none', 'stroke-linecap': 'round' });
      var Lr = S(sv, 'g', {}), idr = F.id('sr'), c1 = S(F.defs(sv), 'clipPath', { id: idr }); S(c1, 'circle', { cx: 600, cy: 430, r: 80 });
      var ir = S(Lr, 'g', { 'clip-path': 'url(#' + idr + ')' }); S(ir, 'rect', { x: 500, y: 330, width: 200, height: 200, fill: '#5d4037' }); var hr = hairyRoot(ir, { w: 12, hw: 2 }), hp = qpts(520, 370, 600, 420, 690, 500, 14);
      S(Lr, 'circle', { cx: 600, cy: 430, r: 80, fill: 'none', stroke: '#455a64', 'stroke-width': 7 }); S(Lr, 'path', { d: 'M300 400 L522 420', stroke: '#455a64', 'stroke-width': 2, 'stroke-dasharray': '5 5' });
      var Ls = S(sv, 'g', {}), ids = F.id('ss'), c2 = S(F.defs(sv), 'clipPath', { id: ids }); S(c2, 'circle', { cx: 600, cy: 150, r: 80 });
      var is = S(Ls, 'g', { 'clip-path': 'url(#' + ids + ')' }); S(is, 'rect', { x: 500, y: 50, width: 200, height: 200, fill: '#c5e1a5' }); var st = stomaG(is, sv), g1 = gasG(is, 'o'), g2 = gasG(is, 'c');
      S(Ls, 'circle', { cx: 600, cy: 150, r: 80, fill: 'none', stroke: '#455a64', 'stroke-width': 7 }); S(Ls, 'path', { d: 'M300 200 L522 160', stroke: '#455a64', 'stroke-width': 2, 'stroke-dasharray': '5 5' });
      var tg = [tag(sv, 600, 300, 'تار کشنده', { size: 20, fill: '#5d4037', stroke: '#d7ccc8' }), tag(sv, 150, 250, 'آوند', { size: 22, fill: '#01579b', stroke: '#81d4fa' }), tag(sv, 120, 120, 'رگبرگ', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' }), tag(sv, 600, 40, 'روزنه', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' })];
      return function (u, dur) {
        var T = Math.max(16, dur), a = [seg(u, .4, .6), seg(u, T * .3, .6), seg(u, T * .44, .6), seg(u, T * .62, .6)];
        b.set(1, 260, GY, { root: 1, rs: 1.1, hs: 1.25, sway: Math.sin(u * 1.1) * 2 });
        op(Lr, a[0]); hr.set(hp, 1, a[0], 4, 18); flow.setAttribute('stroke-dashoffset', (u * 40).toFixed(1)); op(flow, a[1] * .85);
        op(Ls, a[3]); st.set(600, 150, 1.5, .8 + .2 * Math.sin(u * 1.5), 0);
        var f = (u * .35) % 1; tr(g1, lerp(540, 600, f), lerp(90, 150, f), Math.max(.01, 1 - f)); op(g1, a[3] * cl((1 - f) * 4)); tr(g2, lerp(600, 670, f), lerp(150, 90, f), Math.max(.01, f)); op(g2, a[3] * cl((1 - f) * 4));
        tg.forEach(function (t, i) { t.show(a[i]); });
      };
    },
    /* s15. آفرین کاوشگر! */
    celebrate: function (sv) {
      skyRect(sv, '#e1f5fe', '#fff8e1'); S(sv, 'rect', { y: 430, width: 760, height: 98, fill: '#9ccc65' });
      var k1 = boy(sv, 190, 290, { s: .9, shirt: '#2e7d32' }), k2 = boy(sv, 570, 296, { s: .86, shirt: '#ef6c00', hair: '#212121' }), tre = treeG(sv, sv, { s: 1.6, fruit: '#e53935' });
      var cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'], cf = []; for (var i = 0; i < 40; i++) cf.push({ e: S(sv, 'rect', { width: 8, height: 14, rx: 2, fill: cols[i % cols.length] }), x: (i * 97) % 760, sp: 60 + (i % 5) * 25, ph: (i * 37) % 528 });
      var dd = dropChar(sv, sv), st = sparkles(sv, 10, [40, 40, 680, 300]);
      var t = tag(sv, 380, 70, 'آفرین کاوشگر! 🌳', { size: 30, fill: '#1b5e20', stroke: '#a5d6a7' }), t2 = tag(sv, 380, 130, 'حالا بازی‌ها و آزمون پایانی', { size: 22, fill: '#0d47a1', stroke: '#90caf9' });
      return function (u, dur) {
        var T = Math.max(5, dur);
        k1.set(u, { jump: 1, arm: 150, arm2: -150 }); k2.set(u + .3, { jump: 1, arm: 150, arm2: -150 }); tre.set(380, 440, Math.sin(u * 1.2) * 2, .4 + seg(u, .2, 2) * .6);
        dd.set(470 + Math.sin(u * 2) * 20, 380 - Math.abs(Math.sin(u * 3)) * 40, .8, u, 0);
        cf.forEach(function (c, i) { var y = (c.ph + u * c.sp) % 560 - 30; tr(c.e, c.x + Math.sin(u * 2 + i) * 14, y, 1, u * 160 + i * 30); });
        twinkleAll(st, u); t.show(seg(u, .2, .6)); t2.show(seg(u, T * .4, .5));
      };
    }
  };

  /* ═════════════ بازی‌ها و آزمایشگاه‌ها ═════════════ */
  function imgRow(root, G, list) { var d = G.el('div', 'ol-center', root); list.forEach(function (f) { var im = G.el('img', '', d); im.src = G.img(f[0]); im.alt = f[1]; im.loading = 'lazy'; im.style.width = (f[2] || 46) + '%'; im.style.maxWidth = (f[3] || 260) + 'px'; im.style.margin = '4px'; im.style.borderRadius = '12px'; }); return d; }
  /* ناحیهٔ کلیک‌پذیر (با صفحه‌کلید هم کار می‌کند) */
  function hotspot(sv, x, y, w, h, label, fn) {
    var r = S(sv, 'rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 14, fill: 'rgba(255,255,255,.01)', stroke: 'rgba(30,60,120,.4)', 'stroke-width': 2.5, 'stroke-dasharray': '7 6', tabindex: 0, role: 'button', 'aria-label': label });
    r.style.cursor = 'pointer'; r.addEventListener('click', fn); r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    return r;
  }
  function markOk(r) { r.setAttribute('stroke', '#43a047'); r.setAttribute('stroke-dasharray', ''); r.setAttribute('stroke-width', 4); r.style.cursor = 'default'; }
  /* گلدان سفالی ساده؛ back = خاکِ رو، front = بدنه (بعد از گیاه بکش). مبدأ: وسط کف */
  function potBack(parent, x, y, w, h) { return S(parent, 'ellipse', { cx: x, cy: y - h + 12, rx: w / 2 - 8, ry: 9, fill: '#5d4037' }); }
  function potFront(parent, x, y, w, h, col) { var g = S(parent, 'g', {}); S(g, 'path', { d: 'M' + P(x - w / 2 + 6, y - h + 14) + ' L' + P(x - w * .38, y) + ' H' + (x + w * .38) + ' L' + P(x + w / 2 - 6, y - h + 14) + ' Z', fill: col || '#d1784f', stroke: shade(col || '#d1784f', -.3), 'stroke-width': 2 }); S(g, 'rect', { x: x - w / 2, y: y - h, width: w, height: 22, rx: 6, fill: shade(col || '#d1784f', .08), stroke: shade(col || '#d1784f', -.3), 'stroke-width': 2 }); return g; }
  /* گیاه با کلوخهٔ خاک و ریشه‌های تاردار؛ مبدأ: پای ساقه روی خاک. set(x, y, {ball, gone, wilt, sway}) */
  function plantRB(parent) {
    var g = S(parent, 'g', {}), roots = [-46, -18, 16, 44].map(function () { return hairyRoot(g, { w: 3.4, hw: 1.3 }); });
    var ball = S(g, 'ellipse', { cx: 0, cy: 36, rx: 54, ry: 44, fill: '#6d4c41', stroke: '#4e342e', 'stroke-width': 2 }), bits = [];
    for (var i = 0; i < 9; i++) bits.push(S(g, 'circle', { cx: -36 + (i * 29) % 72, cy: 14 + (i * 17) % 50, r: 3 + i % 3 * 1.6, fill: ['#8d6e63', '#4e342e', '#a1887f'][i % 3] }));
    var stem = S(g, 'path', { stroke: '#558b2f', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), lv = [0, 1, 2, 3, 4].map(function () { return S(g, 'path', { d: leafD(40, 18), stroke: '#2e7d32', 'stroke-width': 1.5 }); });
    var RD = [-46, -18, 16, 44];
    return { g: g, set: function (x, y, o) {
      o = o || {}; var w = cl(o.wilt || 0), sw = o.sway || 0; g.setAttribute('transform', 'translate(' + P(x, y) + ')');
      roots.forEach(function (r, i) { var dx = RD[i]; r.gone(o.gone || 0); r.set(qpts(dx * .2, 4, dx * .7, 34, dx, 76 - Math.abs(dx) * .15, 14), 1, 1, i * 3 + 1, 9); });
      op(ball, o.ball == null ? 1 : o.ball); bits.forEach(function (b) { op(b, o.ball == null ? 1 : o.ball); });
      var tx = sw + w * 46, ty = -120 + w * 44; stem.setAttribute('d', 'M0 0 Q' + P(sw * .3, -70) + ' ' + P(tx, ty));
      var col = mix('#66bb6a', '#c9b458', w * .9);
      lv.forEach(function (l, i) { var f = .35 + i * .15, px = lerp(0, tx, f * f), py = lerp(0, ty, f), s = i % 2 ? 1 : -1, a = s * (55 - w * 10) + w * 70 + (i === 4 ? -s * 45 : 0); l.setAttribute('transform', 'translate(' + P(px, py) + ') rotate(' + a.toFixed(1) + ')'); l.setAttribute('fill', col); });
    } };
  }

  /* ۱. کاوشگاه «تارهای کشندهٔ گندم» (صفحه‌های ۱۰۰ و ۱۰۱) */
  function wheatGame(root, G) {
    root.innerHTML = ''; var M = 0, day = 0, day2 = 0, gone = 0, lid2 = 1, lidT = 1, lensOn = false, lensK = 0, lensJ = 0, hold = null, phase = 0;
    imgRow(root, G, [['mat-wheat.jpg', 'وسایل: دو ظرف کوچک شفّاف، دردار و هم‌اندازه', 34, 190], ['mat-lens.jpg', 'وسایل: ذرّه‌بین، مقداری آب، پارچهٔ نخی و چند دانهٔ گندم', 18, 96]]);
    para(root, G, '<b>کاوشگری (صفحه‌های ۱۰۰ و ۱۰۱):</b> در هر ظرف روی پارچهٔ نخیِ خیس چند دانهٔ گندم گذاشتیم و درِ ظرف‌ها را بستیم. با لغزنده روزها را جلو ببر تا دانه‌ها جوانه بزنند.');
    var sv = sim(root, G, 760, 420, 'دو ظرف شیشه‌ای با دانه‌های گندم روی پارچهٔ خیس', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var R = room(sv, { sy: 390, wx: 290, ww: 180, wh: 110 }), X = [195, 565];
    var jars = X.map(function () { return jarG(sv, sv, 230, 200); }), cloths = jars.map(function (j) { return clothG(j.inside); });
    var sps = jars.map(function (j, k) { return [0, 1, 2].map(function (i) { return wheatSprout(j.inside, 1 + i + k * 3); }); });
    X.forEach(function (x, i) { F.text(sv, x, 414, 'ظرف ' + FA(i + 1), { size: 18, fill: '#fff' }); });
    var dc = counter(sv, 380, 140, '#e65100');
    var lens = S(sv, 'g', {}), lid = F.id('wl'), cp = S(F.defs(sv), 'clipPath', { id: lid }); S(cp, 'circle', { r: 84 });
    var lin = S(lens, 'g', { 'clip-path': 'url(#' + lid + ')' }); S(lin, 'rect', { x: -90, y: -90, width: 180, height: 180, fill: '#eef5e0' }); S(lin, 'rect', { x: -90, y: 8, width: 180, height: 90, fill: '#7f96a5' });
    var big = wheatSprout(lin, 7); lensRim(lens, sv, 84); op(lens, 0);
    var sl1 = slider(qa, G, { label: 'روزهای جوانه زدن', min: 0, max: 4, value: 0, fmt: function (v) { return v ? 'روز ' + FA(v) : 'امروز'; }, on: function (v) { day = v; if (v === 4 && !phase) { phase = 1; step1(); } } });
    say(msg, true, 'لغزنده را تا روز ۴ جلو ببر.');
    function step1() {
      say(msg, true, 'دانه‌ها جوانه زدند! اوّلین چیزی که بیرون آمد ریشه بود. حالا با ذرّه‌بین نگاه کن.');
      var b = mkBtn(ctl, G, '🔍 ذرّه‌بین را بیاور', function () {
        b.remove(); lensOn = true; lensJ = 0; snd('pop'); if (sl1 && sl1.parentNode) sl1.parentNode.remove();
        ask(qa, G, { id: 'wheat-see', q: 'گام ۵: با ذرّه‌بین روی ریشه چه می‌بینی؟', opts: ['تارهای سفید و خیلی نازک، مثل کُرک', 'ریشه صاف و بی‌مو است', 'برگ‌های سبز و ریز'], why: 'درست! به این تارهای نازک «تار کشنده» می‌گویند.', hint: 'دقیق‌تر به ریشهٔ سفید نگاه کن؛ چیزی مثل کُرک یا پرز روی آن هست؟' }, function (ok, tr2) { M += tr2; step2(); });
      }, 'big');
    }
    function step2() {
      lensJ = 1; lidT = 0; phase = 2; snd('whoosh');
      say(msg, true, 'گام ۶: درِ ظرف ۲ باز شد. دکمه را نگه دار تا تارهای ریزِ ریشه‌ها را آرام با انگشت جدا کنی؛ مراقب باش ریشه آسیب نبیند.');
      hold = holdBtn(ctl, G, '✋ نگه دار: جدا کردن تارهای ظرف ۲', 'big');
    }
    function step3() {
      phase = 3; hold.el.remove(); hold = null; snd('ding');
      say(msg, true, 'تارهای کشندهٔ گیاهان ظرف ۲ جدا شد. گام ۷: درِ ظرف ۲ را ببند.');
      var b = mkBtn(ctl, G, '🔒 درِ ظرف ۲ را ببند', function () {
        b.remove(); lidT = 1; lensOn = false; snd('thud');
        ask(qa, G, { id: 'wheat-predict', q: 'پیش‌بینی کن: چند روز بعد کدام ظرف گیاهان سرحال‌تری دارد؟', opts: ['ظرف ۱ (تارهایش سالم است)', 'ظرف ۲ (تارهایش جدا شده)', 'هیچ فرقی نمی‌کنند'], why: 'پیش‌بینی خوبی است! حالا روزها را جلو ببر و ببین.', hint: 'تارهای کشنده آب را جذب می‌کنند؛ گیاهی که تار ندارد چه می‌شود؟' }, function (ok, tr2) {
          M += tr2; slider(qa, G, { label: 'چند روز بعد', min: 0, max: 5, value: 0, fmt: function (v) { return v ? FA(v) + ' روز بعد' : 'امروز'; }, on: function (v) { day2 = v; if (v === 5 && phase === 3) { phase = 4; end(); } } });
        });
      }, 'big');
    }
    function end() {
      asks(qa, G, [
        { id: 'wheat-compare', q: 'گیاهان دو ظرف چه فرقی دارند؟', opts: ['گیاهان ظرف ۱ بلندتر و سرحال‌ترند؛ گیاهان ظرف ۲ کوتاه‌تر و کم‌جان‌ترند', 'گیاهان ظرف ۲ بلندترند', 'هر دو ظرف یک‌جور رشد کرده‌اند'], why: 'درست! گیاهان بی‌تار کندتر رشد کردند.' },
        { id: 'wheat-result', q: 'از این فعّالیت چه نتیجه‌ای می‌گیری؟', opts: ['تارهای کشنده آب و موادّ محلول را می‌گیرند و به رشد گیاه کمک می‌کنند', 'تارهای کشنده برای گیاه فایده‌ای ندارند', 'گیاه آب را فقط از برگ می‌گیرد'], why: 'آفرین! اگر تارهای کشنده آسیب ببینند، رشد گیاه کم یا متوقّف می‌شود.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 4, 4); again(w, G, function () { wheatGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      R.set(t);
      if (hold && hold.down && gone < 1) { gone = Math.min(1, gone + dt * .45); if (Math.random() < dt * 6) snd('tick', .3); if (gone >= 1) step3(); }
      var dl = lidT - lid2, stp = dt * 1.6; lid2 = Math.abs(dl) <= stp ? lidT : lid2 + (dl > 0 ? stp : -stp);
      lensK = cl(lensK + (lensOn ? dt : -dt) * 2.2);
      var k = cl(day / 4), g2 = gone * cl(1 - day2 * .12);
      dc.setText(phase < 3 ? (day ? 'روز ' + FA(day) : 'روز اوّل') : (day2 ? FA(day2) + ' روز بعد' : 'تارهای ظرف ۲ جدا شد'));
      jars.forEach(function (j, i) {
        j.set(X[i], 390, i ? lid2 : 1, 0); cloths[i].set(0, -16, 200, 1);
        sps[i].forEach(function (s, q) { s.set(-62 + q * 62, -22, k, { s: .8, gone: i ? g2 : 0, sway: Math.sin(t * 1.2 + q + i) * 1.5, tall: 1 + day2 * (i ? .03 : .16), yellow: i ? day2 * .07 : 0, wilt: i ? day2 * .03 : 0 }); });
      });
      op(lens, lensK); if (lensK > 0) { tr(lens, X[lensJ] + (lensJ ? -10 : 10), 104, .7 + lensK * .3); big.set(-30, -24, k, { s: 2.4, gone: lensJ ? g2 : 0 }); }
    });
  }

  /* ۲. بازی «عوض کردن گلدان» (صفحهٔ ۱۰۲) */
  function transplantGame(root, G) {
    root.innerHTML = ''; var M = 0, mode = '', ph = 0, tried = {}, fin = false;
    imgRow(root, G, [['remove.jpg', 'جدا کردن تارهای ریز ریشه با انگشت', 46, 260]]);
    para(root, G, '<b>فکر کنید (صفحهٔ ۱۰۲):</b> وقتی گلدان گیاهی را عوض می‌کنیم، چرا آن را با خاکِ اطراف ریشه‌اش جابه‌جا می‌کنیم؟ هر دو روش را امتحان کن و نتیجه را ببین.');
    var sv = sim(root, G, 760, 420, 'یک گیاه در گلدان قدیمی و یک گلدان تازه', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var Rm = room(sv, { sy: 380, wx: 300, ww: 160, wh: 100 }), PX = [190, 570], PW = 160, PH = 120, SY = 380 - PH + 12;
    potBack(sv, PX[0], 380, PW, PH); potBack(sv, PX[1], 380, PW, PH);
    var crumbs = []; for (var i = 0; i < 16; i++) crumbs.push({ e: S(sv, 'circle', { r: 3 + i % 3 * 1.8, fill: ['#6d4c41', '#8d6e63', '#4e342e'][i % 3] }), dx: (i * 23) % 90 - 45, dy: (i * 13) % 60, dl: (i % 6) * .12 });
    var pl = plantRB(sv); potFront(sv, PX[0], 380, PW, PH, '#d1784f'); potFront(sv, PX[1], 380, PW, PH, '#7e57c2');
    F.text(sv, PX[0], 408, 'گلدان قدیمی', { size: 17, fill: '#fff' }); F.text(sv, PX[1], 408, 'گلدان تازه', { size: 17, fill: '#fff' });
    var dc = counter(sv, 380, 150, '#5d4037'), tg = tag(sv, 380, 196, 'تارهای کشنده کنده شدند!', { size: 19, fill: '#b71c1c', stroke: '#ef9a9a' }), vd = tag(sv, 380, 40, '', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' });
    var bA, bB;
    function menu() {
      ctl.innerHTML = ''; fin = false; mode = ''; ph = 0;
      bA = mkBtn(ctl, G, '🟫 روش الف: با خاکِ دور ریشه', function () { go('A'); }, 'big green');
      bB = mkBtn(ctl, G, '👐 روش ب: خاک ریشه را بتکان', function () { go('B'); }, 'big');
      say(msg, true, tried.A || tried.B ? 'حالا روش دیگر را امتحان کن.' : 'یکی از روش‌ها را انتخاب کن.');
    }
    function go(m) { mode = m; ph = 0; ctl.innerHTML = ''; snd('whoosh'); say(msg, true, m === 'A' ? 'گیاه را با کلوخهٔ خاکِ دور ریشه‌اش برمی‌داریم…' : 'گیاه را برمی‌داریم و خاک ریشه‌اش را می‌تکانیم…'); }
    function finish() {
      fin = true; tried[mode] = 1; snd(mode === 'A' ? 'ding' : 'thud');
      say(msg, mode === 'A', mode === 'A' ? 'گیاه در گلدان تازه سرحال ماند؛ تارهای کشنده‌اش سالم بودند و آب را جذب کردند.' : 'گیاه پژمرده شد! با تکاندن خاک، تارهای کشنده کنده شدند و گیاه نتوانست آب بگیرد.');
      if (tried.A && tried.B) {
        ctl.innerHTML = '';
        asks(qa, G, [
          { id: 'tp-why', q: 'چرا گیاه را با خاکِ اطراف ریشه‌اش به گلدان دیگر می‌بریم؟', opts: ['تا تارهای کشندهٔ نازک که به خاک چسبیده‌اند کنده نشوند', 'تا گلدان تازه سنگین‌تر شود', 'چون خاک تازه برای گیاه ضرر دارد'], why: 'درست! خاکِ دور ریشه از تارهای کشنده محافظت می‌کند.' },
          { id: 'tp-hair', q: 'اگر تارهای کشنده کنده شوند چه می‌شود؟', opts: ['گیاه نمی‌تواند آب و موادّ لازم را جذب کند و پژمرده می‌شود', 'گیاه زودتر گل می‌دهد', 'هیچ اتّفاقی نمی‌افتد'], why: 'آفرین!' }
        ], function (m) { M += m; G.done(G.starsFor(M), 2, 2); again(w, G, function () { transplantGame(root, G); }); });
      } else mkBtn(ctl, G, '🔁 روش دیگر را امتحان کن', menu, 'big');
    }
    menu();
    tick(sv, function (t, dt) {
      Rm.set(t); if (mode && !fin) { ph += dt; if (ph > 8.6) finish(); }
      var B = mode === 'B', lift = seg(ph, 0, 1) - seg(ph, 3.4, .8), sh = B ? seg(ph, 1, 1.3) : 0, mv = seg(ph, 2.4, 1), day = mode ? seg(ph, 4.4, 4) * 7 : 0;
      var x = lerp(PX[0], PX[1], ease(mv)) + (B && ph > 1 && ph < 2.3 ? Math.sin(ph * 42) * 9 : 0), y = SY - 150 * ease(lift);
      pl.set(x, y, { ball: 1 - sh, gone: sh, wilt: B ? day / 7 * .95 : 0, sway: Math.sin(t * 1.3) * 2 });
      crumbs.forEach(function (c) { var f = cl((ph - 1 - c.dl) / .9); if (!B || f <= 0 || ph > 4) { op(c.e, 0); return; } op(c.e, 1); c.e.setAttribute('cx', (PX[0] + c.dx).toFixed(1)); c.e.setAttribute('cy', Math.min(372, SY - 150 + 30 + c.dy + f * f * 260).toFixed(1)); });
      dc.setText(mode && ph > 4.4 ? FA(Math.round(day)) + ' روز بعد' : mode ? (B ? 'روش ب' : 'روش الف') : 'گیاه در گلدان قدیمی'); 
      tg.show(B && ph > 1.6 && ph < 4.2 ? 1 : 0);
      if (fin) { vd.setText(B ? '✗ بدون خاکِ دور ریشه ← پژمرده' : '✓ با خاکِ دور ریشه ← سالم'); vd.show(1); } else vd.show(0);
    });
  }

  /* ۳. بازی «رگبرگ‌ها» (صفحهٔ ۱۰۲) */
  function veinsGame(root, G) {
    root.innerHTML = ''; var M = 0, wv = [0, 0], on = [false, false], got = 0;
    imgRow(root, G, [['veins.jpg', 'برگ ذرّت با رگبرگ‌های موازی و برگ چنار با رگبرگ‌های منشعب', 60, 380]]);
    para(root, G, '<b>آوند و رگبرگ (صفحهٔ ۱۰۲):</b> آوندها در برگ، رگبرگ را می‌سازند. روی <b>دمبرگ</b> هر برگ بزن تا آب را در رگبرگ‌هایش ببینی.');
    var sv = sim(root, G, 760, 420, 'برگ چنار و برگ ذرّت', 680), msg = msgBox(root, G), b2 = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#f1f8e9', '#e3f2fd');
    var L = [veinLeaf(sv, sv, 'net'), veinLeaf(sv, sv, 'par')], LX = [220, 560], LS = [1.2, 1.0], LY = 360;
    var lb = [tag(sv, 220, 30, 'برگ چنار', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), tag(sv, 560, 30, 'برگ ذرّت', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' })];
    var kind = [tag(sv, 220, 66, 'رگبرگ منشعب', { size: 18, fill: '#01579b', stroke: '#81d4fa' }), tag(sv, 560, 66, 'رگبرگ موازی', { size: 18, fill: '#01579b', stroke: '#81d4fa' })];
    var hs = LX.map(function (x, i) { return hotspot(sv, x, LY + 26, 80, 62, 'دمبرگ ' + (i ? 'ذرّت' : 'چنار'), function () { if (on[i]) return; on[i] = true; markOk(hs[i]); snd('drip'); got++; if (got === 2) part2(); }); });
    say(msg, true, 'روی دمبرگ‌ها (قاب‌های نقطه‌چین پایین) بزن.');
    function part2() {
      say(msg, true, 'دیدی؟ آب از دمبرگ وارد رگبرگ اصلی شد و به همهٔ برگ رسید. حالا برگ‌ها را دسته‌بندی کن.');
      G.sort(G.el('div', '', b2), {
        q: 'نوع رگبرگ',
        bins: [{ k: 'n', title: '🌿 رگبرگ منشعب' }, { k: 'p', title: '🌾 رگبرگ موازی' }],
        items: [{ t: 'چنار', k: 'n', why: 'رگبرگ‌های برگ چنار مثل شاخه‌های درخت از هم جدا می‌شوند؛ پس منشعب‌اند.' }, { t: 'لوبیا', k: 'n', why: 'در برگ لوبیا، رگبرگ‌ها از رگبرگ اصلی شاخه‌شاخه می‌شوند؛ پس منشعب‌اند.' }, { t: 'شمعدانی', k: 'n', why: 'رگبرگ‌های برگ گرد شمعدانی از یک نقطه شاخه‌شاخه پخش می‌شوند؛ پس منشعب‌اند.' }, { t: 'گل سرخ', k: 'n', why: 'برگ گل سرخ یک رگبرگ اصلی دارد که رگبرگ‌های کوچک از آن جدا می‌شوند؛ پس منشعب است.' }, { t: 'ذرّت', k: 'p', why: 'برگ ذرّت دراز و باریک است و رگبرگ‌هایش کنار هم و موازی، از پایین تا نوک برگ می‌روند.' }, { t: 'گندم', k: 'p', why: 'برگ گندم باریک و بلند است و رگبرگ‌هایش موازی‌اند.' }, { t: 'برنج', k: 'p', why: 'برنج هم مثل گندم برگ باریک با رگبرگ‌های موازی دارد.' }, { t: 'تره', k: 'p', why: 'برگ تره دراز است و رگبرگ‌هایش موازی و کنار هم کشیده شده‌اند.' }],
        onDone: function (m) {
          M += m;
          ask(b2, G, { id: 'veins-what', q: 'رگبرگ‌ها در واقع چه هستند؟', opts: ['آوندهایی که آب را به همهٔ قسمت‌های برگ می‌برند', 'رگ‌های خون گیاه', 'خط‌هایی که فقط برای زیبایی است'], why: 'آفرین! آوندها در برگ، رگبرگ را به وجود می‌آورند.' }, function (ok, t2) { M += t2; G.done(G.starsFor(M), 9, 9); again(w, G, function () { veinsGame(root, G); }); });
        }
      });
    }
    tick(sv, function (t, dt) {
      L.forEach(function (l, i) { if (on[i]) wv[i] = Math.min(1.2, wv[i] + dt * .45); l.set(LX[i], LY, LS[i], Math.sin(t * .8 + i) * 1.2, wv[i], 0); lb[i].show(1); kind[i].show(cl((wv[i] - .7) * 3)); });
    });
  }

  /* ۴. آزمایشگاه «جعفری و آب قند» (صفحهٔ ۱۰۲) */
  function parsleyGame(root, G) {
    root.innerHTML = ''; var M = 0, wash = 0, cut = 0, sugar = 0, hrs = 0, step = 0, tasted = {}, washing = false, sugaring = false;
    imgRow(root, G, [['mat-parsley.jpg', 'وسایل: جعفری، لیوان، آب و قند', 32, 190]]);
    para(root, G, '<b>فعّالیت (صفحهٔ ۱۰۲):</b> یک دسته جعفری در آب قند و یک دسته در آب معمولی می‌گذاریم. گام به گام جلو برو.');
    var sv = sim(root, G, 760, 420, 'دو دسته جعفری در دو لیوان', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var Rm = room(sv, { sy: 390, wx: 300, ww: 160, wh: 110, beam: false }), X = [210, 550];
    var ps = X.map(function () { return parsleyG(sv, sv, 4); }), gl = X.map(function () { return glassW(sv, sv, 140, 170); });
    var cubes = [0, 1, 2].map(function () { return S(sv, 'rect', { x: -11, y: -11, width: 22, height: 22, rx: 3, fill: '#fff', stroke: '#cfd8dc', 'stroke-width': 2 }); });
    var spray = []; for (var i = 0; i < 12; i++) spray.push(S(sv, 'path', { d: 'M0 -6 Q4 1 0 4 Q-4 1 0 -6 Z', fill: '#4fc3f7' }));
    F.text(sv, X[0], 414, 'آب معمولی', { size: 17, fill: '#fff' }); F.text(sv, X[1], 414, 'آب قند', { size: 17, fill: '#fff' });
    var dc = counter(sv, 380, 40, '#6d4c41'), tt = [tag(sv, X[0], 150, '😐 مزهٔ همیشگی', { size: 19, fill: '#37474f', stroke: '#cfd8dc' }), tag(sv, X[1], 150, '😋 کمی شیرین!', { size: 19, fill: '#e65100', stroke: '#ffcc80' })];
    var cutT = tag(sv, 380, 360, '', { size: 17, fill: '#4e342e', stroke: '#d7ccc8' });
    function s0() {
      say(msg, true, 'گام ۱: ساقه‌های جعفری را تمیز بشوی.');
      var b = mkBtn(ctl, G, '🚿 جعفری‌ها را بشوی', function () { b.remove(); washing = true; snd('splash'); setTimeout(s1, 1500); }, 'big');
    }
    function s1() {
      washing = false; wash = 1; say(msg, true, 'گام ۲: انتهای ساقه‌ها را چطور ببُریم؟');
      var bs = [mkBtn(ctl, G, '✂️ صاف ببُر', function () { M++; G.answer({ id: 'pars-cut', q: 'انتهای ساقه را چطور ببریم؟', ans: 'صاف', correct: 'مایل', ok: false }); say(msg, false, 'کتاب می‌گوید «مایل» ببُر. فکر کن چرا؟ برش مایل سطح بیشتری با آب تماس پیدا می‌کند.'); }), mkBtn(ctl, G, '✂️ مایل ببُر', function () {
        bs.forEach(function (x) { x.remove(); }); cut = 1; snd('chop'); G.answer({ id: 'pars-cut', q: 'انتهای ساقه را چطور ببریم؟', ans: 'مایل', correct: 'مایل', ok: true }); cutT.setText('برش مایل ← سطح بیشتر برای جذب آب'); s2();
      })];
    }
    function s2() {
      say(msg, true, 'گام ۳: در لیوان سمت راست قند حل کن تا «آب قند» درست شود.');
      var b = mkBtn(ctl, G, '🧊 قند را در لیوان راست بریز و هم بزن', function () { b.remove(); sugaring = true; snd('splash'); setTimeout(function () { sugaring = false; sugar = 1; s3(); }, 1800); }, 'big');
    }
    function s3() {
      ask(qa, G, { id: 'pars-predict', q: 'پیش‌بینی کن: مزهٔ برگ‌های جعفریِ آب قند تغییر می‌کند؟', opts: ['بله، کمی شیرین می‌شود', 'نه، هیچ تغییری نمی‌کند', 'تلخ می‌شود'], why: 'پیش‌بینی جالبی است! حالا چند ساعت صبر کن تا ببینیم.', hint: 'آب از ساقه بالا می‌رود؛ قندِ حل‌شده در آب چه می‌شود؟' }, function (ok, t2) {
        M += t2; step = 1;
        slider(qa, G, { label: 'گذشت زمان', min: 0, max: 6, value: 0, fmt: function (v) { return v ? FA(v) + ' ساعت بعد' : 'الان'; }, on: function (v) { hrs = v; if (v === 6 && step === 1) { step = 2; s4(); } } });
      });
    }
    function s4() {
      say(msg, true, 'شش ساعت گذشت. حالا برگ‌های هر دو دسته را بچش و مقایسه کن.');
      [0, 1].forEach(function (i) { var b = mkBtn(ctl, G, '👅 برگِ ' + (i ? 'جعفری آب قند' : 'جعفری معمولی') + ' را بچش', function () { b.remove(); tasted[i] = 1; snd(i ? 'ding' : 'pop'); if (tasted[0] && tasted[1]) end(); }); });
    }
    function end() {
      asks(qa, G, [
        { id: 'pars-diff', q: 'مزهٔ برگ‌ها چه فرقی کرد؟', opts: ['برگ‌های جعفری آب قند کمی شیرین بودند؛ برگ‌های معمولی نه', 'هر دو یک مزه داشتند', 'برگ‌های معمولی شیرین‌تر بودند'], why: 'درست!' },
        { id: 'pars-result', q: 'چه نتیجه‌ای می‌گیری؟', opts: ['آب و موادّ حل‌شده در آن از راه ساقه (آوندها) به برگ‌ها می‌روند', 'قند از هوا وارد برگ شد', 'برگ‌ها خودشان قند ساختند چون شسته شدند'], why: 'آفرین! آوندها آب و موادّ حل‌شده را بالا می‌برند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, function () { parsleyGame(root, G); }); });
    }
    s0();
    tick(sv, function (t, dt) {
      Rm.set(t); var k = hrs / 6;
      X.forEach(function (x, i) { ps[i].set(x, 386, 290, i ? k : 0, Math.sin(t * 1.1 + i) * 2.5, t); gl[i].set(x, 390, .55, i && (sugar || sugaring) ? 'rgba(245,245,240,.75)' : 'rgba(129,212,250,.55)'); tt[i].show(tasted[i] ? 1 : 0); });
      if (!sugaring) cubes.forEach(function (c) { op(c, 0); });
      if (sugaring) { cubes.forEach(function (c, i) { c._t = (c._t || 0) + dt; var f = cl((c._t - i * .3) / .8); tr(c, X[1] - 20 + i * 20, lerp(150, 360, f * f), 1 - cl((c._t - i * .3 - .8) / .8) * .9, c._t * 90); op(c, f > 0 ? 1 - cl((c._t - i * .3 - .9) / .8) : 0); }); }
      spray.forEach(function (d, i) { var p = (t * 1.4 + i / 12) % 1; tr(d, X[i % 2] + ((i * 37) % 80 - 40), 60 + p * 220); op(d, washing ? 1 - p : 0); });
      cutT.show(cut && hrs < 1 ? 1 : 0); dc.setText(hrs ? FA(hrs) + ' ساعت بعد' : 'شروع');
    });
  }

  /* ۵. بازی «گل‌فروشی رنگارنگ» (صفحهٔ ۱۰۳) */
  function roseGame(root, G) {
    root.innerHTML = ''; var M = 0, pick = [-1, -1, -1], want = G.shuffle([0, 1, 2, 3]).slice(0, 3), night = 0, run = false, done = false;
    imgRow(root, G, [['rose.jpg', 'یک گل رز سفید', 30, 160], ['n-rose.jpg', 'گل‌های رز در لیوان‌های آب رنگی که گلبرگ‌هایشان هم‌رنگ آب شده‌اند', 60, 380]]);
    para(root, G, '<b>فکر کنید (صفحهٔ ۱۰۳):</b> دوستت سه گل رنگی خواسته؛ امّا گل‌فروشی فقط گل سفید دارد! روی هر لیوان بزن تا رنگ خوراکی‌اش عوض شود، بعد یک شب صبر کن.');
    var sv = sim(root, G, 760, 420, 'سه گل رز سفید در سه لیوان آب', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var Rm = room(sv, { sy: 400, wx: 40, ww: 150, wh: 100, beam: false }), X = [250, 420, 590];
    var rs = X.map(function () { return roseG(sv, sv); }), gs = X.map(function () { return glassW(sv, sv, 100, 130); });
    var order = S(sv, 'g', {}); S(order, 'rect', { x: 630, y: 20, width: 120, height: 150, rx: 12, fill: '#fffde7', stroke: '#f9a825', 'stroke-width': 3 }); F.text(order, 690, 46, 'سفارش دوستم', { size: 15, fill: '#5d4037' });
    want.forEach(function (c, i) { S(order, 'circle', { cx: 660, cy: 74 + i * 34, r: 11, fill: DYES[c][1] }); F.text(order, 708, 80 + i * 34, DYES[c][0], { size: 16, fill: '#37474f' }); });
    X.forEach(function (x, i) { hotspot(sv, x, 340, 110, 140, 'لیوان ' + FA(i + 1) + '؛ عوض کردن رنگ', function () { if (run) return; pick[i] = (pick[i] + 2) % 5 - 1; snd('pop'); upd(); }); });
    var lbl = X.map(function (x) { return F.text(sv, x, 420 - 4, '', { size: 16, fill: '#fff' }); }), dc = counter(sv, 300, 40, '#4a148c');
    function upd() { pick.forEach(function (p, i) { lbl[i].textContent = p < 0 ? 'آب ساده' : 'آب ' + DYES[p][0]; }); }
    upd(); say(msg, true, 'روی لیوان‌ها بزن تا رنگ آبشان مطابق سفارش شود.');
    var go = mkBtn(ctl, G, '🌙 یک شب صبر کن', function () {
      var need = want.slice().sort().join(), have = pick.slice().sort().join();
      if (need !== have) { M++; G.answer({ id: 'rose-order', q: 'رنگ لیوان‌ها مطابق سفارش', ans: pick.map(function (p) { return p < 0 ? 'ساده' : DYES[p][0]; }).join('، '), correct: want.map(function (p) { return DYES[p][0]; }).join('، '), ok: false }); say(msg, false, 'هنوز رنگ آب لیوان‌ها با سفارش یکی نیست. به کارت سفارش نگاه کن.'); return; }
      G.answer({ id: 'rose-order', q: 'رنگ لیوان‌ها مطابق سفارش', ans: 'درست', correct: 'درست', ok: true });
      go.remove(); run = true; snd('whoosh'); say(msg, true, 'آب رنگی از راه آوندهای ساقه بالا می‌رود…');
    }, 'big');
    function end() {
      done = true; snd('ding'); say(msg, true, 'گل‌ها رنگی شدند! هدیهٔ دوستت آماده است.');
      asks(qa, G, [
        { id: 'rose-how', q: 'رنگ چگونه به گلبرگ‌ها رسید؟', opts: ['آب رنگی از راه آوندهای ساقه بالا رفت و به گلبرگ‌ها رسید', 'رنگ از هوا روی گلبرگ‌ها نشست', 'گل خودش رنگ ساخت'], why: 'درست! آوندها آب و موادّ حل‌شده را به همهٔ قسمت‌های گیاه می‌برند.' },
        { id: 'rose-cut', q: 'چرا ته ساقه را مایل می‌بُریم؟', opts: ['تا سطح بیشتری با آب تماس داشته باشد', 'تا گل سنگین‌تر شود', 'تا رنگ زودتر بپرد'], why: 'آفرین!' },
        { id: 'rose-two', q: 'اگر ساقه را از وسط دو نیم کنیم و هر نیمه را در یک رنگ بگذاریم، چه می‌شود؟', opts: ['گلی دو رنگ به دست می‌آید', 'گل سفید می‌ماند', 'گل سیاه می‌شود'], why: 'درست! هر نیمهٔ ساقه آوندهای خودش را دارد.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 4, 4); again(w, G, function () { roseGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      Rm.set(t); if (run && night < 1) { night = Math.min(1, night + dt / 5); if (night >= 1 && !done) end(); }
      var up = cl(night / .55), tint = cl((night - .45) / .55);
      dc.setText(night ? FA(Math.max(1, Math.round(night * 12))) + ' ساعت بعد' : 'شب اوّل');
      X.forEach(function (x, i) { var c = pick[i] < 0 ? null : DYES[pick[i]][1]; rs[i].set(x, 398, 230, c ? mix('#fafafa', c, tint * .85) : '#fafafa', c || 'rgba(129,212,250,.6)', c ? up : 0, Math.sin(t * 1.1 + i) * 3); gs[i].set(x, 400, .6, c ? mix('#ffffff', c, .55) : 'rgba(129,212,250,.55)'); });
    });
  }

  /* ۶. آزمایشگاه «میکروسکوپ و روزنه» (صفحه‌های ۱۰۳ و ۱۰۴) */
  function stomataGame(root, G) {
    root.innerHTML = ''; var M = 0;
    imgRow(root, G, [['mat-leek.jpg', 'وسایل: برگ تره، تیغه، تیغک، قطره‌چکان و میکروسکوپ', 34, 200], ['leek.jpg', 'جدا کردن لایهٔ نازک برگ تره', 34, 200]]);
    para(root, G, '<b>فعّالیت (صفحه‌های ۱۰۳ و ۱۰۴):</b> اوّل مرحله‌های آماده کردن نمونه را به ترتیب درست بزن.');
    var w = G.el('div', '');
    G.order(G.el('div', '', root), {
      q: 'دیدن لایهٔ برگ تره',
      steps: ['برگ تره را بشکن.', 'لایهٔ نازک روی برگ را جدا کن و روی تیغه بگذار.', 'یک قطره آب روی لایه بریز و تیغک را رویش بگذار.', 'نمونه را زیر میکروسکوپ مشاهده کن.', 'مشاهداتت را نقّاشی کن.'],
      doneText: 'آفرین! نمونه آماده است.',
      onDone: function (m) { M += m; part2(); }
    });
    function part2() {
      var box = G.el('div', '', root), found = 0, gasOn = 0; root.appendChild(w);
      imgRow(box, G, [['stomata.jpg', 'تصویر میکروسکوپی لایهٔ برگ تره و روزنه‌ها', 40, 230]]);
      para(box, G, '<b>زیر میکروسکوپ:</b> پنج روزنه در این تصویر هست. همه را پیدا کن و رویشان بزن.');
      var sv = sim(box, G, 760, 420, 'نمای میکروسکوپی لایهٔ برگ تره', 680), msg = msgBox(box, G), qa = G.el('div', '', box);
      S(sv, 'rect', { width: 760, height: 420, fill: '#263238' });
      var R = 190, CX = 380, CY = 210, cv = cellView(sv, sv, R, { pos: [[-110, -70], [70, -110], [20, 30], [-60, 120], [120, 80]] });
      cv.set(CX, CY, .8, .62); cv.inner.style.cursor = 'pointer';
      cv.inner.addEventListener('click', function () { if (found < 5) { M++; snd('thud'); say(msg, false, 'این یک یاخته است (مثل آجر). روزنه شکاف کوچکی بین دو یاختهٔ لوبیایی شکل است.'); } });
      var gas = []; cv.st.forEach(function (q, i) { gas.push({ o: gasG(sv, 'o'), c: gasG(sv, 'c'), x: CX + q.x, y: CY + q.y }); });
      var hs = cv.st.map(function (q, i) { var h = hotspot(sv, CX + q.x, CY + q.y, 58, 50, 'یک جای این تصویر', function () { if (h._ok) return; h._ok = 1; markOk(h); found++; snd('ding'); say(msg, true, 'روزنهٔ ' + FA(found) + ' از ۵ پیدا شد!'); if (found === 5) end(); }); h.setAttribute('stroke', 'rgba(0,0,0,0)'); return h; });
      var cnt = counter(sv, 670, 40, '#1b5e20'), lg = S(sv, 'g', { opacity: 0 }); S(lg, 'rect', { x: 150, y: 372, width: 460, height: 42, rx: 21, fill: '#fff' }); gasLegend(lg, 380, 394);
      say(msg, true, 'روی روزنه‌ها بزن.');
      function end() {
        gasOn = 1; say(msg, true, 'همه را پیدا کردی! ببین هوا از روزنه‌ها چطور رد می‌شود.');
        asks(qa, G, [
          { id: 'st-air', q: 'گیاهان هوا را از چه راهی می‌گیرند؟', opts: ['از راه روزنه‌های ریزِ رو و پشت برگ', 'از راه گلبرگ‌ها', 'فقط از راه ریشه'], why: 'درست! به این سوراخ‌های ریز روزنه می‌گویند.' },
          { id: 'st-in', q: 'کدام گاز از روزنه وارد گیاه می‌شود تا گیاه تنفّس کند؟', opts: ['اکسیژن', 'کربن‌دی‌اکسید', 'بخار رنگی'], why: 'آفرین! گیاهان هم مثل جانوران به اکسیژن نیاز دارند.' },
          { id: 'st-out', q: 'در تنفّس، کدام گاز از روزنه بیرون می‌رود؟', opts: ['کربن‌دی‌اکسید', 'اکسیژن', 'هیچ گازی'], why: 'درست! گیاه کربن‌دی‌اکسید را دفع می‌کند.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 8, 8); again(w, G, function () { stomataGame(root, G); }); });
      }
      tick(sv, function (t) {
        cnt.setText('روزنه: ' + FA(found) + ' از ۵');
        cv.st.forEach(function (q, i) { q.s.set(q.x, q.y, .62, .7 + .3 * Math.sin(t * 1.5 + i), 0); });
        op(lg, gasOn);
        gas.forEach(function (g, i) { var f = (t * .35 + i / 5) % 1, a = i * 1.3; tr(g.o, lerp(g.x + Math.cos(a) * 80, g.x, f), lerp(g.y - 70, g.y, f), Math.max(.01, .8 * (1 - f * f))); op(g.o, gasOn * cl((1 - f) * 5)); var f2 = (f + .5) % 1; tr(g.c, lerp(g.x, g.x - Math.cos(a) * 80, f2), lerp(g.y, g.y - 70, f2), Math.max(.01, .8 * Math.sqrt(f2))); op(g.c, gasOn * cl((1 - f2) * 5)); });
      });
    }
  }

  /* ۷. آزمایشگاه «برگ وازلینی» (صفحهٔ ۱۰۴) */
  function vaselineGame(root, G) {
    root.innerHTML = ''; var M = 0, side = 0, cov = [0, 0], day = 0, phase = 0;
    imgRow(root, G, [['vaseline.jpg', 'برگ شمعدانیِ وازلین‌خورده: اوّل سبز و بعد زرد و پژمرده', 60, 380]]);
    para(root, G, '<b>فکر کنید (صفحهٔ ۱۰۴):</b> روی برگ بکش تا وازلین بمالی؛ اوّل روی برگ و بعد پشت آن. بعد ببین چه می‌شود.');
    var sv = sim(root, G, 760, 420, 'یک برگ شمعدانی و نمای بزرگ‌شدهٔ روزنه‌ها', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#fffde7', '#f1f8e9'); S(sv, 'rect', { y: 395, width: 760, height: 25, fill: '#a1887f' });
    var LX = 250, LY = 330, LSc = 1.25, lf = veinLeaf(sv, sv, 'net'), body = lf.g.firstChild;
    var id = F.id('vz'), cp = S(F.defs(sv), 'clipPath', { id: id }); S(cp, 'path', { d: body.getAttribute('d') });
    var paint = S(lf.g, 'g', { 'clip-path': 'url(#' + id + ')' }), cells = {}, total = 0, last = null;
    for (var gx = -100; gx <= 100; gx += 25) for (var gy = -215; gy <= 0; gy += 25) if (Math.hypot(gx / 100, (gy + 105) / 112) < .9) { cells[gx + ',' + gy] = 0; total++; }
    var sideT = tag(sv, LX, 30, 'روی برگ', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' });
    var zoomG = S(sv, 'g', {}), zid = F.id('vzz'), zc = S(F.defs(sv), 'clipPath', { id: zid }); S(zc, 'circle', { r: 110 });
    var zin = S(zoomG, 'g', { 'clip-path': 'url(#' + zid + ')' }); S(zin, 'rect', { x: -120, y: -120, width: 240, height: 240, fill: '#c5e1a5' });
    var sts = [[-50, -40], [45, -10], [-20, 55]].map(function (p) { var s = stomaG(zin, sv); return { s: s, x: p[0], y: p[1] }; }), gas = []; for (var i = 0; i < 6; i++) gas.push(gasG(zin, 'o'));
    S(zoomG, 'circle', { r: 110, fill: 'none', stroke: '#455a64', 'stroke-width': 8 }); tr(zoomG, 590, 190);
    var zl = tag(sv, 590, 330, 'روزنه‌ها از نزدیک', { size: 17, fill: '#37474f', stroke: '#cfd8dc' }), cvr = counter(sv, 590, 40, '#e65100'), x2 = tag(sv, 590, 370, '✗ اکسیژن رد نمی‌شود', { size: 17, fill: '#b71c1c', stroke: '#ef9a9a' });
    function rub(p) {
      if (phase !== side) return; var lx = (p.x - LX) / LSc, ly = (p.y - LY) / LSc; if (!last || Math.hypot(lx - last[0], ly - last[1]) > 9) { last = [lx, ly]; S(paint, 'circle', { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 18, fill: '#fff3a0' }); }
      Object.keys(cells).forEach(function (k) { var q = k.split(','); if (!cells[k] && Math.hypot(lx - q[0], ly - q[1]) < 22) cells[k] = 1; });
      var c = 0; Object.keys(cells).forEach(function (k) { c += cells[k]; }); cov[side] = c / total;
      if (Math.random() < .05) snd('squeak', .25);
      if (cov[side] >= .8) sideDone();
    }
    dragOn(sv, lf.g, { start: rub, move: rub });
    function sideDone() {
      if (phase !== side) return;
      if (side === 0) { phase = 1; snd('ding'); say(msg, true, 'روی برگ پوشیده شد. حالا برگ را برگردان و پشتش را هم وازلین بمال.'); var b = mkBtn(ctl, G, '🔄 برگ را برگردان', function () { b.remove(); side = 1; Object.keys(cells).forEach(function (k) { cells[k] = 0; }); while (paint.firstChild) paint.removeChild(paint.firstChild); sideT.setText('پشت برگ'); snd('whoosh'); say(msg, true, 'حالا روی پشت برگ بکش.'); }, 'big'); }
      else { phase = 2; snd('ding'); say(msg, true, 'هر دو طرف برگ وازلین خورد. حالا روزها را جلو ببر.'); slider(qa, G, { label: 'گذشت روزها', min: 0, max: 5, value: 0, fmt: function (v) { return v ? 'روز ' + FA(v) : 'امروز'; }, on: function (v) { day = v; if (v === 5 && phase === 2) { phase = 3; end(); } } }); }
    }
    say(msg, true, 'با ماوس یا انگشت روی برگ بکش تا وازلین بمالی.');
    function end() {
      asks(qa, G, [
        { id: 'vas-what', q: 'برگِ وازلین‌خورده بعد از چند روز چه شد؟', opts: ['زرد و پژمرده شد', 'سبزتر و بزرگ‌تر شد', 'هیچ تغییری نکرد'], why: 'درست!' },
        { id: 'vas-why', q: 'چرا برگ پژمرده شد؟', opts: ['وازلین روزنه‌ها را بست و هوا نتوانست وارد و خارج شود', 'وازلین غذای برگ را خورد', 'برگ از نور زیاد سوخت'], why: 'آفرین! برگ اکسیژن لازم برای تنفّس را نگرفت و کربن‌دی‌اکسید هم بیرون نرفت.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 3, 3); again(w, G, function () { vaselineGame(root, G); }); });
    }
    tick(sv, function (t) {
      var shut = cl(Math.max(cov[0], phase >= 1 ? 1 : 0) * .5 + (phase >= 2 ? .5 : cov[1] * .5)), wl = day / 5;
      lf.set(LX, LY, LSc, Math.sin(t * .8) * 1.2 + wl * 14, .6, wl * .9); sideT.show(1); op(paint, .55);
      cvr.setText(phase < 2 ? 'وازلین: ' + FA(Math.round(cl(cov[side] / .8) * 100)) + '٪' : day ? 'روز ' + FA(day) : 'امروز');
      sts.forEach(function (q, i) { q.s.set(q.x, q.y, 1.1, (1 - shut) * (.7 + .3 * Math.sin(t * 1.4 + i)), shut); });
      gas.forEach(function (g, i) { var q = sts[i % 3], f = (t * .4 + i / 6) % 1, sx = q.x + (i % 2 ? 70 : -70), sy = q.y - 80, ff = shut > .5 ? (f < .5 ? f : 1 - f) * .9 : f; tr(g, lerp(sx, q.x, ff), lerp(sy, q.y, ff), .7); op(g, cl((1 - f) * 5)); });
      zl.show(1); x2.show(shut > .6 ? 1 : 0);
    });
  }

  /* ۸. بازی پایانی «سفر قطره» (صفحهٔ ۱۰۴) */
  function journeyGame(root, G) {
    root.innerHTML = ''; var M = 0;
    imgRow(root, G, [['n-story.jpg', 'قطرهٔ آبِ خندان که از خاک تا روزنهٔ برگ سفر می‌کند', 60, 380]]);
    para(root, G, '<b>داستان «از ریشه تا برگ» (صفحهٔ ۱۰۴):</b> ماجرای قطرهٔ آب را به ترتیب درست بچین.');
    var w = G.el('div', '');
    G.order(G.el('div', '', root), {
      q: 'سفر قطرهٔ آب',
      steps: ['در خاکِ خیسِ باغچه منتظر بودم.', 'تار کشنده مرا گرفت و به درون ریشه کشید.', 'سوار آوند شدم و از ساقه بالا رفتم.', 'از راه رگبرگ‌ها به همهٔ گوشه‌های برگ رفتم.', 'از روزنه بیرون پریدم و به هوا رفتم.'],
      doneText: 'آفرین! سفر قطره را درست چیدی.',
      onDone: function (m) {
        M += m; snd('ding'); var b2 = G.el('div', '', root); root.appendChild(w);
        para(b2, G, '<b>سفر را ببین:</b>');
        var sv = sim(b2, G, 760, 528, 'سفر قطرهٔ آب از خاک تا روزنهٔ برگ', 680), f = ANIMS.dropJourney(sv), u = 0, run = false, ctl = row(b2, G);
        var bb = mkBtn(ctl, G, '▶ سفر قطره را ببین', function () { u = 0; run = true; snd('whoosh'); bb.textContent = '🔁 دوباره ببین'; if (!b2._b) { b2._b = 1; setTimeout(part3, 1200); } }, 'big');
        tick(sv, function (t, dt) { if (run) u += dt; f(u, 16); });
        function part3() {
          para(b2, G, '<b>بخش آخر:</b> جاهای خالی داستان را پر کن.');
          G.blanks(G.el('div', '', b2), {
            text: 'من قطره‌ای آب در خاک بودم. یک [[تار کشنده]] مرا گرفت و به درون [[ریشه]] کشید. بعد سوار لوله‌ای باریک به نام [[آوند]] شدم و از ساقه بالا رفتم. در برگ از راه [[رگبرگ]]‌ها همه جا رفتم و آخر از یک [[روزنه]] بیرون پریدم. از همین روزنه‌ها [[اکسیژن]] وارد گیاه می‌شود.',
            extra: ['بینی', 'گلبرگ', 'شش'],
            onDone: function (mm) { M += mm; G.done(G.starsFor(M), 11, 11); again(w, G, function () { journeyGame(root, G); }); }
          });
        }
      }
    });
  }

  /* پس‌زمینهٔ متحرّک صفحه (۱۲۸۰×۷۲۰): برگ، مولکول اکسیژن و قطرهٔ آب */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#c5e1a5', '#aed581', '#dcedc8', '#a1887f', '#9ccc65'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .15 }), k = i % 3;
      if (k === 0) leafG(g, ['#8bc34a', '#66bb6a', '#aed581'][i % 3], 34, 15);
      else if (k === 1) { var e = gasG(g, 'o'); e.setAttribute('transform', 'scale(1.8)'); }
      else S(g, 'path', { d: 'M0 -16 Q12 2 0 12 Q-12 2 0 -16 Z', fill: '#4fc3f7' });
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, k: k });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#c5e1a5');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, f.k === 0 ? Math.sin(t * .8 + i) * 40 : f.k === 1 ? Math.sin(t + i) * 20 : 0); });
      twinkleAll(st, t, .8);
    };
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'wheat', tab: '🌾 تار کشندهٔ گندم', title: 'کاوشگاه «تارهای کشندهٔ گندم» (صفحه‌های ۱۰۰ و ۱۰۱)', intro: 'گندم را جوانه بزن، با ذرّه‌بین تار کشنده را ببین و تارهای ظرف ۲ را جدا کن.', mount: wheatGame },
      { id: 'transplant', tab: '🪴 عوض کردن گلدان', title: 'بازی «عوض کردن گلدان» (صفحهٔ ۱۰۲)', intro: 'گیاه را یک بار با خاکِ دور ریشه و یک بار بدون آن جابه‌جا کن.', mount: transplantGame },
      { id: 'parsley', tab: '🍬 جعفری و آب قند', title: 'آزمایشگاه «جعفری و آب قند» (صفحهٔ ۱۰۲)', intro: 'جعفری را در آب قند بگذار و مزهٔ برگ‌ها را مقایسه کن.', mount: parsleyGame },
      { id: 'veins', tab: '🍃 رگبرگ‌ها', title: 'بازی «رگبرگ‌ها» (صفحهٔ ۱۰۲)', intro: 'آب را در رگبرگ‌ها ببین و برگ‌ها را بر اساس رگبرگ دسته‌بندی کن.', mount: veinsGame },
      { id: 'rose', tab: '🌹 گل‌فروشی رنگارنگ', title: 'بازی «گل‌فروشی رنگارنگ» (صفحهٔ ۱۰۳)', intro: 'گل‌های سفید را با آب رنگی، مطابق سفارش دوستت رنگی کن.', mount: roseGame },
      { id: 'stomata', tab: '🔬 میکروسکوپ و روزنه', title: 'آزمایشگاه «میکروسکوپ و روزنه» (صفحه‌های ۱۰۳ و ۱۰۴)', intro: 'نمونهٔ برگ تره را آماده کن و روزنه‌ها را زیر میکروسکوپ پیدا کن.', mount: stomataGame },
      { id: 'vaseline', tab: '🧴 برگ وازلینی', title: 'آزمایشگاه «برگ وازلینی» (صفحهٔ ۱۰۴)', intro: 'رو و پشت برگ را وازلین بمال و ببین چه می‌شود.', mount: vaselineGame },
      { id: 'journey', tab: '💧 سفر قطره', title: 'بازی پایانی «سفر قطره» (صفحهٔ ۱۰۴)', intro: 'سفر قطرهٔ آب را از خاک تا روزنه بچین و داستانش را کامل کن.', mount: journeyGame }
    ]
  });
})();
