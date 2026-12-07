/* مدرسهٔ علوم پنجم — درس ۹: کارها آسان می‌شود (۲) — سطح شیب‌دار، گوه، پیچ، قرقره و چرخ و محور (صفحه‌های ۶۹ تا ۷۸)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 9)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم.
   همهٔ شکل‌ها با SVG کشیده شده‌اند (گرادیان، سایه، ذرّه‌ها)؛ حرکت‌ها از روی فیزیک ساده و درست ساخته شده‌اند:
   نیروی سطح شیب‌دار F = W·(sinθ + μ·cosθ)، چرخ و محور F = W·r/R، قرقرهٔ ثابت: جهت نیرو عوض می‌شود.
   شخصیت‌ها مثل کتاب: پسرها و مردها. */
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
  function tag(sv, x, y, s, o) { o = o || {}; var p = F.pill(sv, 0, 0, s, { size: o.size || 20, fill: o.fill || '#1f2a44', stroke: o.stroke || '#fff', bg: o.bg || '#fff' }); return { g: p.g, setText: p.setText, show: function (a, yy, xx) { F.pop(p.g, xx == null ? x : xx, yy == null ? y : yy, cl(a)); } }; }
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

  /* ═════════════ ابزار طراحی درس ۹ ═════════════ */
  var RED = '#e53935', YEL = '#fdd835', BLU = '#1e88e5', GRN = '#43a047', SKIN = '#f6c79f', SKIND = '#c98d64', INK = '#263238';
  var CMPX = 5;                     /* هر سانتی‌متر = ۵ پیکسل در آزمایشگاه سطح شیب‌دار */
  var REST = 10, MU = .2;           /* طول کش بدون کشش (سانتی‌متر) و ضریب اصطکاک کیسه روی تخته */
  function rnd(i) { var x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  function cmFa(v, d) { var k = Math.pow(10, d == null ? 1 : d); return FA(String(Math.round(v * k) / k).replace('.', '/')); }
  /* نیروی لازم برای بالا بردن جسم (نسبت به وزن): عمودی ← ۱؛ روی سطح شیب‌دار ← sinθ + μ·cosθ */
  function needF(h, len) { if (h >= len) return 1; var s = h / len, c = Math.sqrt(1 - s * s); return s + MU * c; }
  function bandLen(F) { return REST + 10 * F; }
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
  /* پسری که با یک دست چیزی را می‌گیرد: hold(t, x, tx, ty) — بدن روی x می‌ایستد و دستش به (tx,ty) می‌رسد */
  function puller(sv, y, o) {
    o = o || {}; var s = o.s || 1, k = boy(sv, 0, y, { s: s, shirt: o.shirt || '#1565c0', pants: o.pants || '#263238', flip: o.flip, ph: o.ph || 0 });
    k.arm.style.display = 'none'; var arm = ikArm(sv, o.shirt || '#1565c0', 37 * s, 38 * s, 13 * s), x0 = 0;
    return { kid: k, hold: function (t, x, tx, ty, p) {
      x0 = x; k.g.setAttribute('data-x', x); /* بدن */
      var bob = Math.sin(t * 2 + (o.ph || 0)) * 2;
      k.set(t, p || {});
      k.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (y + bob).toFixed(1) + ') scale(' + (o.flip ? -s : s) + ' ' + s + ')');
      var sx = x + (o.flip ? 24 : -24) * s, sy = y + bob + 30 * s;
      return arm.set(sx, sy, tx, ty, (ty < sy - 10 ? -1 : 1) * (o.flip ? -1 : 1));
    } };
  }

  /* ───── کش لاستیکی و متر نواری کنارش ───── */
  function bandG(parent) {
    var p = S(parent, 'path', { fill: 'none', stroke: '#d84315', 'stroke-width': 3.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    return { el: p, set: function (ax, ay, bx, by, restPx) {
      var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      if (L < restPx) {   /* شُل: آویزان */
        var sag = Math.sqrt(Math.max(0, restPx * restPx - L * L)) * .55, w = 3.5;
        p.setAttribute('d', 'M' + P(ax + nx * w, ay + ny * w) + ' Q' + P((ax + bx) / 2, (ay + by) / 2 + sag) + ' ' + P(bx + nx * w, by + ny * w) + ' M' + P(ax - nx * w, ay - ny * w) + ' Q' + P((ax + bx) / 2, (ay + by) / 2 + sag + 4) + ' ' + P(bx - nx * w, by - ny * w));
        p.setAttribute('stroke-width', 3.6); return L;
      }
      var r = Math.sqrt(restPx / L), w2 = 5.5 * r;   /* هر چه کشیده‌تر، باریک‌تر */
      p.setAttribute('d', 'M' + P(ax + nx * w2 * .5, ay + ny * w2 * .5) + ' L' + P(bx + nx * w2, by + ny * w2) + ' A' + w2.toFixed(1) + ' ' + w2.toFixed(1) + ' 0 0 0 ' + P(bx - nx * w2, by - ny * w2) + ' L' + P(ax - nx * w2 * .5, ay - ny * w2 * .5) + ' Z');
      p.setAttribute('stroke-width', (1.4 + 2.6 * r).toFixed(2)); return L;
    } };
  }
  function tapeG(parent, pxcm) {
    var g = S(parent, 'g', {}), body = S(g, 'path', { stroke: '#f9a825', 'stroke-width': 13, 'stroke-linecap': 'butt', fill: 'none', opacity: .92 });
    var ticks = S(g, 'path', { stroke: '#5d4037', 'stroke-width': 1.3, fill: 'none' }), lab = F.pill(g, 0, 0, '', { size: 17, fill: '#4e342e', stroke: '#f9a825' });
    return { g: g, set: function (ax, ay, bx, by, cmv, side, labOff) {
      var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * (side || 1), ny = ux * (side || 1), off = 17;
      var x1 = ax + nx * off, y1 = ay + ny * off, x2 = bx + nx * off, y2 = by + ny * off;
      body.setAttribute('d', 'M' + P(x1, y1) + ' L' + P(x2, y2));
      var d = '', n = Math.floor(L / pxcm + 1e-6);
      for (var i = 0; i <= n; i++) { var q = i * pxcm, len = i % 5 ? 4 : 8, px = x1 + ux * q, py = y1 + uy * q; d += 'M' + P(px - nx * 6, py - ny * 6) + ' L' + P(px - nx * (6 - len), py - ny * (6 - len)); }
      ticks.setAttribute('d', d); lab.setText(cmFa(cmv) + ' سانتی‌متر');
      var lo = labOff || 44; lab.g.setAttribute('transform', 'translate(' + ((x1 + x2) / 2 + nx * lo).toFixed(1) + ' ' + ((y1 + y2) / 2 + ny * lo).toFixed(1) + ')');
    } };
  }

  /* ═════════ کلاس و آزمایشگاه سطح شیب‌دار ═════════ */
  function classroom(sv, gy) {
    gy = gy || 420;
    S(sv, 'rect', { width: 760, height: gy, fill: F.grad(sv, [['#fff8e7', 0], ['#f3e3c3', 1]]) });
    S(sv, 'rect', { y: gy - 34, width: 760, height: 34, fill: '#d7c2a0' });
    var w = S(sv, 'g', {});   /* پنجره */
    S(w, 'rect', { x: 548, y: 46, width: 170, height: 150, rx: 8, fill: F.grad(sv, [['#b3e5fc', 0], ['#e1f5fe', 1]]), stroke: '#8d6e63', 'stroke-width': 8 });
    S(w, 'path', { d: 'M633 46 V196 M548 121 H718', stroke: '#8d6e63', 'stroke-width': 6 });
    F.cloud(w, 600, 90, .22); S(w, 'circle', { cx: 690, cy: 74, r: 13, fill: '#ffe082' });
    S(sv, 'rect', { x: 40, y: 56, width: 300, height: 128, rx: 6, fill: '#2e7d5b', stroke: '#8d6e63', 'stroke-width': 8 });
    S(sv, 'path', { d: 'M70 150 L150 150 L150 110 M80 100 Q120 80 160 96 M200 140 L300 100', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    S(sv, 'rect', { y: gy, width: 760, height: 528 - gy, fill: F.grad(sv, [['#c79a6a', 0], ['#a87b4f', 1]]) });
    for (var i = 0; i < 9; i++) S(sv, 'path', { d: 'M' + (i * 100 - 40) + ' ' + gy + ' L' + (i * 120 - 120) + ' 528', stroke: 'rgba(90,55,25,.22)', 'stroke-width': 2 });
    S(sv, 'path', { d: 'M0 ' + (gy + 40) + ' H760 M0 ' + (gy + 82) + ' H760', stroke: 'rgba(90,55,25,.18)', 'stroke-width': 2 });
  }
  function plankG(parent, sv, len, th) {
    var g = S(parent, 'g', {}); th = th || 12;
    S(g, 'rect', { x: 0, y: -th, width: len, height: th, rx: 3, fill: F.grad(sv, [['#f0c890', 0], ['#cf9a5c', .55], ['#a8743c', 1]]), stroke: '#7a5228', 'stroke-width': 2 });
    for (var i = 0; i < 5; i++) S(g, 'path', { d: 'M' + (10 + i * len / 5) + ' ' + (-th * .58) + ' q' + (len / 12) + ' -2.5 ' + (len / 6) + ' 0', stroke: 'rgba(110,70,30,.35)', 'stroke-width': 1.4, fill: 'none' });
    return g;
  }
  var BOOKC = [['#1e88e5', '#0d47a1'], ['#e53935', '#b71c1c'], ['#43a047', '#1b5e20'], ['#fb8c00', '#e65100'], ['#8e24aa', '#4a148c'], ['#00897b', '#004d40']];
  function bookStack(parent) {
    var g = S(parent, 'g', {});
    return { g: g, set: function (x, gy, hpx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var y = gy, i = 0;
      while (gy - y < hpx - .5) {
        var bh = Math.min(15 + (i % 3) * 3, hpx - (gy - y)), bw = 66 - (i % 2) * 8, c = BOOKC[i % BOOKC.length], dx = ((i * 37) % 9) - 4;
        S(g, 'rect', { x: x - bw / 2 + dx, y: y - bh, width: bw, height: bh, rx: 2, fill: c[0], stroke: c[1], 'stroke-width': 1.5 });
        if (bh > 6) S(g, 'rect', { x: x - bw / 2 + dx + 4, y: y - bh + 3, width: bw - 12, height: Math.max(1, bh - 6), fill: '#fffde7', opacity: .85 });
        y -= bh; i++;
      }
    } };
  }
  /* کیسهٔ نایلونی با دو کتاب؛ مبدأ: وسطِ پایین. گره: front ← کنار جلو، وگرنه بالا */
  function bookBag(parent, front) {
    var g = S(parent, 'g', {});
    S(g, 'rect', { x: -31, y: -38, width: 62, height: 17, rx: 3, fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 2 });
    S(g, 'rect', { x: -27, y: -35, width: 50, height: 4, fill: '#fffde7' });
    S(g, 'rect', { x: -33, y: -21, width: 66, height: 18, rx: 3, fill: '#e53935', stroke: '#b71c1c', 'stroke-width': 2 });
    S(g, 'rect', { x: -29, y: -18, width: 54, height: 4, fill: '#fffde7' });
    S(g, 'path', { d: 'M-39 0 Q-43 -24 -37 -44 Q-30 -51 -18 -47 L18 -47 Q30 -51 37 -44 Q43 -24 39 0 Z', fill: 'rgba(255,255,255,.38)', stroke: 'rgba(96,125,139,.85)', 'stroke-width': 2 });
    S(g, 'path', { d: 'M-28 -40 Q-24 -30 -30 -14 M26 -38 Q30 -26 24 -10', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' });
    if (front) S(g, 'path', { d: 'M-39 -22 H39 M39 -22 L44 -22', stroke: '#6d4c41', 'stroke-width': 3, fill: 'none' });
    else S(g, 'path', { d: 'M0 -2 V-47 M0 -47 Q-6 -55 0 -58 Q6 -55 0 -47', stroke: '#6d4c41', 'stroke-width': 3, fill: 'none' });
    S(g, 'circle', { cx: front ? 44 : 0, cy: front ? -22 : -58, r: 3.5, fill: '#6d4c41' });
    return { g: g, ax: front ? 46 : 0, ay: front ? -22 : -60 };
  }
  /* سطح شیب‌دار با کتاب، کش و پسری که می‌کشد. set({h, s, L, t, tape}) — h ارتفاع، s جای کیسه روی تخته، L طول کش (همه سانتی‌متر) */
  function rampRig(sv, o) {
    o = o || {}; var x0 = o.x0 || 90, gy = o.gy || 420, len = o.len || 60, PX = o.px || CMPX, th = 12;
    var kid = o.kid === false ? null : puller(sv, gy - 152 * (o.ks || 1.25), { s: o.ks || 1.25, shirt: o.shirt || '#00897b', ph: .4 });
    var stack = bookStack(sv), pl = S(sv, 'g', {}); plankG(pl, sv, len * PX, th);
    var bagW = S(sv, 'g', {}), bag = bookBag(bagW, true), band = bandG(sv), tape = tapeG(sv, PX);
    var shadow = S(sv, 'ellipse', { rx: 40, ry: 5, fill: 'rgba(0,0,0,.15)' }); sv.insertBefore(shadow, bagW);
    function W(lx, ly, c, s) { return [x0 + lx * c + ly * s, gy - lx * s + ly * c]; }
    var api = { set: function (st) {
      var h = st.h, th0 = Math.asin(Math.min(1, h / len)), c = Math.cos(th0), s = Math.sin(th0);
      stack.set(x0 + (len * PX - 18) * c, gy, (len * PX - 18) * s);
      pl.setAttribute('transform', 'translate(' + x0 + ' ' + gy + ') rotate(' + (-th0 * 180 / Math.PI).toFixed(2) + ')');
      var bx = 40 + st.s * PX, b = W(bx, -th, c, s);
      bagW.setAttribute('transform', 'translate(' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ') rotate(' + (-th0 * 180 / Math.PI).toFixed(2) + ')');
      shadow.setAttribute('cx', b[0].toFixed(1)); shadow.setAttribute('cy', (b[1] + 3).toFixed(1)); shadow.setAttribute('opacity', st.s < 1 ? 1 : 0);
      var k = W(bx + bag.ax, -th + bag.ay, c, s), hd = W(bx + bag.ax + st.L * PX, -th + bag.ay, c, s);
      var hand = hd;
      if (kid) hand = kid.hold(st.t || 0, Math.min(735, hd[0] + 66), hd[0], hd[1], { look: -6 });
      band.set(k[0], k[1], hand[0], hand[1], REST * PX);
      if (st.tape) { tape.g.setAttribute('opacity', 1); tape.set(k[0], k[1], hand[0], hand[1], Math.hypot(hand[0] - k[0], hand[1] - k[1]) / PX, -1, 40); } else tape.g.setAttribute('opacity', 0);
      return { knot: k, hand: hand, top: W(len * PX, -th, c, s), th: th0 };
    }, g: [stack.g, pl, bagW], kid: kid, band: band };
    return api;
  }
  /* بالا بردن عمودی: set({h, y, L, t, tape, target}) — y ارتفاع کف کیسه از زمین */
  function liftRig(sv, o) {
    o = o || {}; var x = o.x || 560, gy = o.gy || 420, PX = o.px || 4.5;
    var kid = o.kid === false ? null : puller(sv, gy - 152 * (o.ks || 1.25), { s: o.ks || 1.25, shirt: o.shirt || '#5e35b1', ph: .9 });
    var board = S(sv, 'g', {}); S(board, 'rect', { x: x - 126, y: gy - 36 * PX, width: 26, height: 36 * PX, rx: 3, fill: '#fffde7', stroke: '#bcaaa4', 'stroke-width': 2 });
    for (var c = 0; c <= 35; c++) S(board, 'path', { d: 'M' + (x - 100) + ' ' + (gy - c * PX) + ' h' + (c % 5 ? -6 : -12), stroke: '#795548', 'stroke-width': c % 5 ? 1 : 1.8 });
    for (var c2 = 10; c2 <= 30; c2 += 10) F.text(board, x - 134, gy - c2 * PX + 5, FA(c2), { size: 14, anchor: 'end', fill: '#6d4c41' });
    var tgt = S(sv, 'path', { stroke: GRN, 'stroke-width': 2.5, 'stroke-dasharray': '7 6', fill: 'none' });
    var bagW = S(sv, 'g', {}), bag = bookBag(bagW, false), band = bandG(sv), tape = tapeG(sv, PX);
    var shadow = S(sv, 'ellipse', { cx: x, cy: gy + 2, rx: 40, ry: 5, fill: 'rgba(0,0,0,.15)' }); sv.insertBefore(shadow, bagW);
    return { set: function (st) {
      var by = gy - st.y * PX; bagW.setAttribute('transform', 'translate(' + x + ' ' + by.toFixed(1) + ')');
      shadow.setAttribute('rx', (40 - Math.min(25, st.y * 1.2)).toFixed(1));
      tgt.setAttribute('d', st.target ? 'M' + (x - 100) + ' ' + (gy - st.target * PX) + ' H' + (x + 50) : '');
      var k = [x, by + bag.ay], hd = [x, by + bag.ay - st.L * PX], hand = hd;
      if (kid) hand = kid.hold(st.t || 0, x + 58, hd[0] + 4, hd[1], { look: -8 });
      band.set(k[0], k[1], hand[0], hand[1], REST * PX);
      if (st.tape) { tape.g.setAttribute('opacity', 1); tape.set(k[0], k[1], hand[0], hand[1], Math.hypot(hand[0] - k[0], hand[1] - k[1]) / PX, -1, 56); } else tape.g.setAttribute('opacity', 0);
      return { knot: k, hand: hand };
    }, board: board };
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

  /* ═════════ اشیای درس ═════════ */
  function barrowG(parent, sv) {   /* فرغون؛ مبدأ: نقطهٔ تماس چرخ با زمین؛ رو به راست */
    var g = S(parent, 'g', {}), w = S(g, 'g', {});
    S(g, 'path', { d: 'M-50 -26 L-54 0 M-56 0 H-48', stroke: '#455a64', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' });
    S(g, 'path', { d: 'M0 -15 L-62 -34 L-118 -46', stroke: '#5d4037', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' });
    S(g, 'path', { d: 'M-122 -47 L-104 -43', stroke: '#212121', 'stroke-width': 9, 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M-88 -74 L22 -74 L6 -28 Q-36 -18 -70 -28 Z', fill: F.grad(sv, [['#26a69a', 0], ['#00796b', 1]]), stroke: '#004d40', 'stroke-width': 2.5 });
    S(g, 'path', { d: 'M-80 -66 L14 -66', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 3 });
    S(g, 'path', { d: 'M-84 -74 Q-60 -104 -30 -96 Q-4 -110 18 -74 Z', fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]]) });
    for (var i = 0; i < 7; i++) S(g, 'circle', { cx: -72 + i * 14, cy: -82 - (i % 3) * 5, r: 2.5 + (i % 2), fill: '#4e342e', opacity: .7 });
    S(w, 'circle', { r: 15, fill: '#263238' }); S(w, 'circle', { r: 8, fill: '#90a4ae' }); S(w, 'path', { d: 'M-15 0 H15 M0 -15 V15', stroke: '#455a64', 'stroke-width': 2 }); S(w, 'circle', { r: 3, fill: '#37474f' });
    return { g: g, set: function (x, y, ang, lift, roll) {   /* ang: شیب (رادیان، رو به بالا منفی)، lift: بالا آمدن دسته‌ها (درجه) */
      var a = ang * 180 / Math.PI + (lift || 0);
      g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + a.toFixed(2) + ')');
      w.setAttribute('transform', 'translate(0 -15) rotate(' + (roll || 0).toFixed(1) + ')');
      var r = a * Math.PI / 180, c = Math.cos(r), s2 = Math.sin(r); return [x + (-116) * c - (-46) * s2, y + (-116) * s2 + (-46) * c];
    } };
  }
  function brickWall(parent, sv, x, y, w, h) {
    var g = S(parent, 'g', {}); S(g, 'rect', { x: x, y: y, width: w, height: h, fill: '#c1694f' });
    for (var r = 0; r * 14 < h; r++) for (var c = -1; c * 34 < w; c++) { var bx = x + c * 34 + (r % 2) * 17; if (bx + 32 < x || bx > x + w) continue; S(g, 'rect', { x: Math.max(x, bx), y: y + r * 14, width: Math.min(32, x + w - Math.max(x, bx), bx + 32 - x), height: 12, fill: (r + c) % 3 ? '#d4785c' : '#bf5f45', stroke: 'none' }); }
    return g;
  }
  function building(parent, sv, x, gy, floors, fh, w) {   /* اسکلت ساختمان در حال ساخت */
    var g = S(parent, 'g', {}); fh = fh || 80; w = w || 230;
    for (var f = 0; f < floors; f++) {
      var y = gy - (f + 1) * fh;
      if (f < floors - 1) brickWall(g, sv, x + 10, y + 12, w - 20, fh - 12);
      if (f < floors - 1) { S(g, 'rect', { x: x + 40, y: y + 26, width: 46, height: 40, fill: '#b3e5fc', stroke: '#eceff1', 'stroke-width': 4 }); S(g, 'rect', { x: x + w - 86, y: y + 26, width: 46, height: 40, fill: '#b3e5fc', stroke: '#eceff1', 'stroke-width': 4 }); }
      S(g, 'rect', { x: x, y: y, width: w, height: 12, fill: F.grad(sv, [['#cfd8dc', 0], ['#90a4ae', 1]]), stroke: '#78909c', 'stroke-width': 1.5 });
      S(g, 'rect', { x: x, y: y + 12, width: 12, height: fh - 12, fill: '#b0bec5' }); S(g, 'rect', { x: x + w - 12, y: y + 12, width: 12, height: fh - 12, fill: '#b0bec5' });
    }
    for (var k = 0; k < 4; k++) S(g, 'path', { d: 'M' + (x + 4 + k * (w - 8) / 3) + ' ' + (gy - floors * fh) + ' v-24', stroke: '#8d6e63', 'stroke-width': 3 });   /* میلگردها */
    return g;
  }
  function wheelG(parent, sv, r, o) {   /* قرقره یا چرخ پره‌دار؛ set(angle) */
    o = o || {}; var g = S(parent, 'g', {}), spin = S(g, 'g', {});
    S(spin, 'circle', { r: r, fill: F.grad(sv, [[o.c1 || '#b0bec5', 0], [o.c2 || '#546e7a', 1]], { radial: 1, cx: '40%', cy: '35%' }), stroke: o.edge || '#37474f', 'stroke-width': Math.max(2, r * .1) });
    S(spin, 'circle', { r: r * .76, fill: 'none', stroke: 'rgba(0,0,0,.28)', 'stroke-width': Math.max(1.5, r * .08) });
    for (var i = 0; i < (o.spokes || 4); i++) S(spin, 'path', { d: 'M0 0 L' + P(Math.cos(i * 2 * Math.PI / (o.spokes || 4)) * r * .74, Math.sin(i * 2 * Math.PI / (o.spokes || 4)) * r * .74), stroke: o.spoke || '#455a64', 'stroke-width': Math.max(2, r * .13), 'stroke-linecap': 'round' });
    S(spin, 'circle', { cx: r * .5, cy: -r * .3, r: Math.max(1.5, r * .07), fill: '#fff', opacity: .6 });
    S(g, 'circle', { r: Math.max(3, r * .2), fill: o.hub || '#fdd835', stroke: '#5d4037', 'stroke-width': 1.5 });
    return { g: g, set: function (x, y, ang) { g.setAttribute('transform', 'translate(' + P(x, y) + ')'); spin.setAttribute('transform', 'rotate(' + (ang || 0).toFixed(1) + ')'); } };
  }
  function ropeP(parent, col, w) { return S(parent, 'path', { stroke: col || '#8d6e63', 'stroke-width': w || 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': w > 3 ? null : null }); }
  /* طناب که روی قرقره (cx,cy,r) می‌گردد: از (ax,ay) سمت چپ پایین ← بالای قرقره ← (bx,by) سمت راست پایین */
  function ropeOver(el, ax, ay, cx, cy, r, bx, by) { el.setAttribute('d', 'M' + P(ax, ay) + ' L' + P(cx - r, cy) + ' A' + r + ' ' + r + ' 0 0 1 ' + P(cx + r, cy) + ' L' + P(bx, by)); }
  function hammerG(parent, sv) {   /* مبدأ: انتهای دسته؛ دسته رو به بالا (y منفی) */
    var g = S(parent, 'g', {});
    S(g, 'rect', { x: -5, y: -96, width: 10, height: 96, rx: 4, fill: F.grad(sv, [['#d7a86e', 0], ['#a0703c', 1]], { x2: 1, y2: 0 }) });
    S(g, 'rect', { x: -6, y: -26, width: 12, height: 26, rx: 4, fill: '#c62828' });
    S(g, 'path', { d: 'M-34 -112 H24 L30 -104 L24 -88 H-34 Q-40 -100 -34 -112 Z', fill: F.grad(sv, [['#cfd8dc', 0], ['#607d8b', 1]]), stroke: '#37474f', 'stroke-width': 2 });
    return g;
  }
  function wedgeG(parent, sv, w, h, col) {   /* گوه؛ مبدأ: تیزی پایین */
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M0 0 L' + (-w / 2) + ' ' + (-h) + ' L' + (w / 2) + ' ' + (-h) + ' Z', fill: F.grad(sv, [[col || '#cfd8dc', 0], ['#607d8b', 1]], { x2: 1, y2: 0 }), stroke: '#37474f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    S(g, 'path', { d: 'M' + (-w * .32) + ' ' + (-h * .9) + ' L-2 -8', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(g, 'rect', { x: -w / 2 - 2, y: -h - 6, width: w + 4, height: 7, rx: 2, fill: '#455a64' });
    return g;
  }
  function logG(parent, sv) {   /* نیمی از تنهٔ درخت (از روبه‌رو: مقطع)؛ دو نیمه جدا می‌شوند ← set(open) */
    var g = S(parent, 'g', {}), halves = [];
    [-1, 1].forEach(function (sd) {
      var h = S(g, 'g', {});
      S(h, 'path', { d: 'M0 -122 A70 62 0 0 ' + (sd > 0 ? 1 : 0) + ' 0 2 Z', transform: 'translate(0 0)', fill: F.grad(sv, [['#efcf9a', 0], ['#d6a565', 1]], { radial: 1, cx: sd > 0 ? '0%' : '100%', cy: '50%', r: '100%' }), stroke: '#6d4c2a', 'stroke-width': 9 });
      for (var r = 1; r < 5; r++) S(h, 'path', { d: 'M0 ' + (-60 - r * 11.5) + ' A' + (r * 13) + ' ' + (r * 11.5) + ' 0 0 ' + (sd > 0 ? 1 : 0) + ' 0 ' + (-60 + r * 11.5), fill: 'none', stroke: 'rgba(140,90,40,.45)', 'stroke-width': 1.6 });
      halves.push(h);
    });
    var crack = S(g, 'path', { stroke: '#4e342e', 'stroke-width': 2.5, fill: 'none' });
    return { g: g, set: function (x, y, open, rot, rk) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ')');
      halves.forEach(function (h, i) { var sd = i ? 1 : -1, k = i && rk != null ? rk : 1, o2 = open * 32 * k; h.setAttribute('transform', 'translate(' + (sd * o2).toFixed(1) + ' 0) rotate(' + (sd * open * k * (rot || 14)).toFixed(1) + ' 0 2)'); });
      crack.setAttribute('d', open > .02 && open < .25 ? 'M0 2 L-3 -40 L2 -60 L-2 -90' : '');
    } };
  }
  function appleG(parent, sv) {
    var g = S(parent, 'g', {}), L = S(g, 'g', {}), R = S(g, 'g', {}), fl = [];
    [[L, 1], [R, 0]].forEach(function (q) {
      S(q[0], 'path', { d: q[1] ? 'M0 -54 Q-30 -66 -52 -40 Q-70 -6 -46 26 Q-24 50 0 36 Z' : 'M0 -54 Q30 -66 52 -40 Q70 -6 46 26 Q24 50 0 36 Z', fill: F.grad(sv, [['#ef5350', 0], ['#b71c1c', 1]], { radial: 1, cx: q[1] ? '35%' : '65%', cy: '30%' }) });
      fl.push(S(q[0], 'path', { d: q[1] ? 'M0 -52 Q-14 -10 0 34' : 'M0 -52 Q14 -10 0 34', fill: '#fff8e1', stroke: '#f9e1b0', 'stroke-width': 2 }));
    });
    S(g, 'ellipse', { cx: -24, cy: -32, rx: 9, ry: 14, fill: '#fff', opacity: .35, transform: 'rotate(-30 -24 -32)' });
    S(g, 'path', { d: 'M0 -54 Q2 -70 8 -76', stroke: '#5d4037', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M6 -70 Q24 -84 36 -70 Q22 -62 6 -70 Z', fill: '#66bb6a', stroke: '#2e7d32', 'stroke-width': 1.5 });
    return { g: g, set: function (x, y, open) { fl.forEach(function (f) { op(f, open > .015 ? 1 : 0); }); g.setAttribute('transform', 'translate(' + P(x, y) + ')'); L.setAttribute('transform', 'translate(' + (-open * 22).toFixed(1) + ' 0) rotate(' + (-open * 9).toFixed(1) + ' 0 36)'); R.setAttribute('transform', 'translate(' + (open * 22).toFixed(1) + ' 0) rotate(' + (open * 9).toFixed(1) + ' 0 36)'); } };
  }
  function knifeG(parent, sv) {   /* مبدأ: نوک تیغه، تیغه رو به پایین */
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M0 0 L-14 -120 L14 -120 Q12 -60 0 0 Z', fill: F.grad(sv, [['#eceff1', 0], ['#90a4ae', 1]], { x2: 1, y2: 0 }), stroke: '#607d8b', 'stroke-width': 1.5 });
    S(g, 'path', { d: 'M-1 -6 L-10 -116', stroke: '#fff', 'stroke-width': 2, opacity: .8 });
    S(g, 'rect', { x: -12, y: -196, width: 24, height: 78, rx: 9, fill: F.grad(sv, [['#8d6e63', 0], ['#4e342e', 1]], { x2: 1, y2: 0 }) });
    S(g, 'circle', { cx: 0, cy: -140, r: 3, fill: '#d7ccc8' }); S(g, 'circle', { cx: 0, cy: -175, r: 3, fill: '#d7ccc8' });
    return g;
  }
  function spoonG(parent, sv) {   /* مبدأ: پشتِ کاسهٔ قاشق، دسته رو به بالا */
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M-5 -60 Q-6 -130 -3 -190 Q0 -196 3 -190 Q6 -130 5 -60 Z', fill: F.grad(sv, [['#f5f5f5', 0], ['#9e9e9e', 1]], { x2: 1, y2: 0 }), stroke: '#757575', 'stroke-width': 1.5 });
    S(g, 'ellipse', { cx: 0, cy: -30, rx: 24, ry: 32, fill: F.grad(sv, [['#fafafa', 0], ['#9e9e9e', 1]], { radial: 1, cx: '35%', cy: '30%' }), stroke: '#757575', 'stroke-width': 2 });
    return g;
  }
  function bottleG(parent, sv, plain) {   /* بطری؛ مبدأ: کفِ بطری؛ گردن با شیارهای مارپیچ */
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M-50 0 Q-56 0 -56 -10 L-56 -150 Q-56 -186 -24 -204 L-24 -226 L24 -226 L24 -204 Q56 -186 56 -150 L56 -10 Q56 0 50 0 Z', fill: F.grad(sv, [['rgba(129,212,250,.85)', 0], ['rgba(41,182,246,.6)', 1]], { x2: 1, y2: 0 }), stroke: '#0288d1', 'stroke-width': 3 });
    S(g, 'path', { d: 'M-52 -60 L52 -60 L52 -10 Q52 -4 46 -4 L-46 -4 Q-52 -4 -52 -10 Z', fill: 'rgba(3,169,244,.35)' });
    S(g, 'rect', { x: -56, y: -140, width: 112, height: 50, fill: '#ffca28', opacity: .9 }); F.text(g, 0, -108, 'آب', { size: 22, fill: '#e65100' });
    S(g, 'path', { d: 'M-40 -176 Q-46 -110 -40 -20', stroke: 'rgba(255,255,255,.75)', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' });
    if (!plain) for (var i = 0; i < 3; i++) S(g, 'path', { d: 'M-25 ' + (-212 - i * 7 + 4) + ' L25 ' + (-212 - i * 7), stroke: '#01579b', 'stroke-width': 3, 'stroke-linecap': 'round' });
    return g;
  }
  function capG(parent, sv, col) {   /* درِ بطری؛ مبدأ: لبهٔ پایین در */
    var g = S(parent, 'g', {}), rib = S(g, 'g', {});
    S(g, 'rect', { x: -30, y: -34, width: 60, height: 34, rx: 5, fill: F.grad(sv, [[col || '#e53935', 0], ['#7f0000', 1]], { x2: 1, y2: 0 }) });
    S(g, 'rect', { x: -30, y: -34, width: 60, height: 7, rx: 3, fill: 'rgba(255,255,255,.3)' });
    for (var i = 0; i < 9; i++) S(rib, 'path', { d: 'M' + (-26 + i * 6.5) + ' -26 V-4', stroke: 'rgba(0,0,0,.25)', 'stroke-width': 2 });
    return { g: g, set: function (x, y, ang) { g.setAttribute('transform', 'translate(' + P(x, y) + ')'); var o = ((ang || 0) % 360 + 360) % 360 / 360 * 6.5; rib.setAttribute('transform', 'translate(' + (o - 3.25).toFixed(2) + ' 0)'); } };
  }
  /* پیچ با شیار مارپیچ (نیم‌رخ)؛ مبدأ: سر پیچ؛ نوک رو به پایین؛ set(x,y,turn) ← شیارها با چرخش جابه‌جا می‌شوند */
  function screwG(parent, sv, len, rad, o) {
    o = o || {}; var g = S(parent, 'g', {}), pitch = o.pitch || 12;
    var id = F.id('cp'), cp = S(F.defs(sv), 'clipPath', { id: id }); S(cp, 'path', { d: 'M' + (-rad) + ' 0 L' + rad + ' 0 L' + rad + ' ' + (len - rad * 2) + ' L0 ' + len + ' L' + (-rad) + ' ' + (len - rad * 2) + ' Z' });
    S(g, 'path', { d: 'M' + (-rad * .62) + ' 0 L' + (rad * .62) + ' 0 L' + (rad * .62) + ' ' + (len - rad * 2) + ' L0 ' + len + ' L' + (-rad * .62) + ' ' + (len - rad * 2) + ' Z', fill: F.grad(sv, [['#90a4ae', 0], ['#eceff1', .4], ['#607d8b', 1]], { x2: 1, y2: 0 }) });
    var th = S(g, 'g', { 'clip-path': 'url(#' + id + ')' }), thr = S(th, 'path', { fill: 'none', stroke: o.col || '#78909c', 'stroke-width': rad * .45, 'stroke-linecap': 'round' }), hl = S(th, 'path', { fill: 'none', stroke: 'rgba(255,255,255,.7)', 'stroke-width': rad * .12 });
    var head = S(g, 'g', {}); S(head, 'path', { d: 'M' + (-rad * 2) + ' 0 Q' + (-rad * 2.1) + ' ' + (-rad * 1.2) + ' 0 ' + (-rad * 1.25) + ' Q' + (rad * 2.1) + ' ' + (-rad * 1.2) + ' ' + (rad * 2) + ' 0 Z', fill: F.grad(sv, [['#cfd8dc', 0], ['#546e7a', 1]], { x2: 1, y2: 0 }), stroke: '#37474f', 'stroke-width': 1.5 });
    var slot = S(head, 'rect', { y: -rad * 1.1, height: rad * .9, fill: '#263238', rx: 1 });
    return { g: g, set: function (x, y, turn) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ')' + (o.rot ? ' rotate(' + o.rot + ')' : ''));
      var ph = ((turn || 0) % 1 + 1) % 1, d = '', d2 = '';
      for (var k = -1; k * pitch < len + pitch; k++) { var y0 = k * pitch + ph * pitch; d += 'M' + (-rad) + ' ' + (y0 + pitch * .5).toFixed(1) + ' L' + rad + ' ' + y0.toFixed(1) + ' '; d2 += 'M' + (-rad * .2) + ' ' + (y0 + pitch * .3).toFixed(1) + ' L' + (rad * .6) + ' ' + (y0 + pitch * .1).toFixed(1) + ' '; }
      thr.setAttribute('d', d); hl.setAttribute('d', d2);
      var c = Math.cos((turn || 0) * Math.PI * 2), w = Math.max(2, Math.abs(c) * rad * 2.8); slot.setAttribute('x', (-w / 2).toFixed(1)); slot.setAttribute('width', w.toFixed(1));
    } };
  }
  function pencilG(parent, sv, len) {   /* مداد عمودی؛ مبدأ: وسط */
    var g = S(parent, 'g', {}), h = len / 2;
    S(g, 'rect', { x: -12, y: -h, width: 24, height: len - 30, fill: F.grad(sv, [['#ffd54f', 0], ['#ffb300', .5], ['#f57f17', 1]], { x2: 1, y2: 0 }), stroke: '#e65100', 'stroke-width': 1.5 });
    S(g, 'path', { d: 'M-12 ' + (h - 30) + ' L0 ' + h + ' L12 ' + (h - 30) + ' Z', fill: '#ffe0b2', stroke: '#e65100', 'stroke-width': 1.5 }); S(g, 'path', { d: 'M-4 ' + (h - 10) + ' L0 ' + h + ' L4 ' + (h - 10) + ' Z', fill: '#424242' });
    S(g, 'rect', { x: -12, y: -h - 18, width: 24, height: 18, rx: 4, fill: '#f48fb1' }); S(g, 'rect', { x: -13, y: -h - 4, width: 26, height: 8, fill: '#bdbdbd' });
    return g;
  }

  /* ═════════ قطعه‌های بیشتر ═════════ */
  /* جرثقیل برجی با قرقره: set(tx, hookY, loadOp) */
  function craneG(sv, GY, o) {
    o = o || {}; var mx = o.mx || 726, top = o.top || 52, j0 = o.j0 || 360, g = S(sv, 'g', {});
    var n = Math.floor((GY - top - 8) / 41);
    for (var i = 0; i < n; i++) S(g, 'path', { d: 'M' + (mx - 12) + ' ' + (GY - i * 41) + ' L' + (mx + 12) + ' ' + (GY - (i + 1) * 41) + ' M' + (mx + 12) + ' ' + (GY - i * 41) + ' L' + (mx - 12) + ' ' + (GY - (i + 1) * 41), stroke: '#f9a825', 'stroke-width': 2.5 });
    S(g, 'path', { d: 'M' + (mx - 12) + ' ' + GY + ' V' + top + ' M' + (mx + 12) + ' ' + GY + ' V' + top, stroke: '#f9a825', 'stroke-width': 5 });
    S(g, 'rect', { x: j0, y: top, width: 760 - j0, height: 14, fill: F.grad(sv, [['#ffee58', 0], ['#f9a825', 1]]), stroke: '#f57f17', 'stroke-width': 2 });
    for (var k = j0; k < 760; k += 22) S(g, 'path', { d: 'M' + k + ' ' + (top + 14) + ' L' + (k + 11) + ' ' + top + ' L' + (k + 22) + ' ' + (top + 14), stroke: '#f57f17', 'stroke-width': 1.5, fill: 'none' });
    S(g, 'path', { d: 'M' + mx + ' ' + top + ' L' + mx + ' ' + (top - 28) + ' L' + (j0 + 20) + ' ' + top + ' M' + mx + ' ' + (top - 28) + ' L760 ' + top, stroke: '#f57f17', 'stroke-width': 2.5, fill: 'none' });
    S(g, 'rect', { x: mx + 16, y: top + 14, width: 24, height: 34, fill: '#546e7a' }); S(g, 'rect', { x: mx - 26, y: top + 14, width: 38, height: 30, rx: 4, fill: '#ffee58', stroke: '#f57f17', 'stroke-width': 2 }); S(g, 'rect', { x: mx - 20, y: top + 20, width: 16, height: 14, fill: '#b3e5fc' });
    var trol = S(sv, 'g', {}); S(trol, 'rect', { x: -16, y: 0, width: 32, height: 10, rx: 2, fill: '#455a64' });
    var pw = wheelG(sv, sv, 11, { spokes: 4 }), rope = S(sv, 'path', { stroke: '#37474f', 'stroke-width': 2.4, fill: 'none' }), hook = S(sv, 'path', { d: 'M0 -14 V-4 Q0 4 -6 2', stroke: '#263238', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    var load = S(sv, 'g', {});
    S(load, 'path', { d: 'M-8 0 L0 -12 L8 0', stroke: '#37474f', 'stroke-width': 2.5, fill: 'none' }); S(load, 'path', { d: 'M-26 0 H26 L22 30 H-22 Z', fill: F.grad(sv, [['#90a4ae', 0], ['#546e7a', 1]]), stroke: '#37474f', 'stroke-width': 2 });
    for (var b = 0; b < 4; b++) S(load, 'rect', { x: -22 + b * 11, y: -8, width: 10, height: 9, fill: '#d4785c', stroke: '#8d3a26', 'stroke-width': 1 });
    return { g: g, set: function (tx, hookY, lop) { tr(trol, tx, top + 14); pw.set(tx, top + 30, -hookY * 3); rope.setAttribute('d', 'M' + P(tx, top + 30) + ' L' + P(tx, hookY - 14)); tr(hook, tx, hookY); tr(load, tx, hookY); op(load, lop == null ? 1 : lop); } };
  }
  /* پیکان چرخشی بیضوی: set(cx, cy, rx, ry, a0, a1) زاویه‌ها به رادیان */
  function rotArrow(parent, col, w) {
    var p = S(parent, 'path', { stroke: col || '#e65100', 'stroke-width': w || 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return { el: p, set: function (cx, cy, rx, ry, a0, a1) {
      var d = '', n = 24; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; d += (i ? ' L' : 'M') + P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); }
      var e = a1, ex = cx + Math.cos(e) * rx, ey = cy + Math.sin(e) * ry, sg = a1 > a0 ? 1 : -1, tx = -Math.sin(e) * rx * sg, ty = Math.cos(e) * ry * sg, L = Math.hypot(tx, ty) || 1, ux = tx / L, uy = ty / L, h = 11;
      d += ' M' + P(ex - ux * h - uy * h * .6, ey - uy * h + ux * h * .6) + ' L' + P(ex, ey) + ' L' + P(ex - ux * h + uy * h * .6, ey - uy * h - ux * h * .6);
      p.setAttribute('d', d);
    } };
  }
  /* آدمِ نشسته (روی ویلچر یا سرسره)؛ مبدأ: صندلی؛ رو به راست */
  function seatedFig(parent, sv, o) {
    o = o || {}; var g = S(parent, 'g', {}), s = o.s || 1;
    var skin = F.grad(sv, [['#ffe0c2', 0], ['#f3bf94', 1]], { radial: 1, cx: '45%', cy: '35%' });
    if (o.straight) S(g, 'path', { d: 'M0 -8 L52 -4', stroke: o.pants || '#37474f', 'stroke-width': 15, 'stroke-linecap': 'round' });
    else S(g, 'path', { d: 'M0 -8 L36 -8 L40 26', stroke: o.pants || '#37474f', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
    if (o.straight) S(g, 'ellipse', { cx: 60, cy: -6, rx: 9, ry: 6, fill: '#3e2723' }); else S(g, 'ellipse', { cx: 46, cy: 30, rx: 10, ry: 6, fill: '#3e2723' });
    S(g, 'path', { d: 'M-13 -2 Q-16 -36 -10 -54 Q2 -62 12 -54 Q16 -36 13 -2 Z', fill: o.shirt || '#1e88e5' });
    var hd = S(g, 'g', { transform: 'translate(0 -74)' });
    S(hd, 'circle', { r: o.kid ? 22 : 19, fill: skin }); S(hd, 'path', { d: 'M-20 0 Q-22 -26 2 -23 Q22 -22 18 -8 Q4 -14 -8 -10 Q-12 0 -14 6 Z', fill: o.hair || '#3e2723' });
    S(hd, 'ellipse', { cx: 9, cy: -2, rx: 2.6, ry: 3.4, fill: '#2b1a10' }); S(hd, 'path', { d: 'M6 9 Q11 13 16 8', stroke: '#8d2a1f', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }); S(hd, 'circle', { cx: 8, cy: 6, r: 3.5, fill: '#ff8a80', opacity: .4 });
    if (o.beard) S(hd, 'path', { d: 'M-6 6 Q0 20 12 16 Q19 10 18 4 Q10 10 -6 6 Z', fill: o.beard });
    var arm = S(g, 'path', { stroke: o.shirt || '#1e88e5', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }), hand = S(g, 'circle', { r: 6, fill: SKIN, stroke: SKIND, 'stroke-width': 1 });
    return { g: g, set: function (x, y, rot, hx, hy) { g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (rot || 0).toFixed(1) + ') scale(' + s + ')'); var k = ik2(2, -50, hx == null ? 22 : hx, hy == null ? -14 : hy, 24, 24, 1); arm.setAttribute('d', 'M2 -50 L' + P(k[0], k[1]) + ' L' + P(k[2], k[3])); hand.setAttribute('cx', k[2].toFixed(1)); hand.setAttribute('cy', k[3].toFixed(1)); } };
  }
  function axeG(parent, sv) {   /* مبدأ: انتهای دسته؛ رو به بالا */
    var g = S(parent, 'g', {});
    S(g, 'path', { d: 'M-5 0 Q-8 -60 -4 -150 L6 -150 Q4 -60 6 0 Z', fill: F.grad(sv, [['#d7a86e', 0], ['#8d5a2b', 1]], { x2: 1, y2: 0 }) });
    S(g, 'path', { d: 'M-6 -150 L-6 -128 L-56 -116 Q-66 -140 -56 -168 Z', fill: F.grad(sv, [['#eceff1', 0], ['#607d8b', 1]], { x2: 1, y2: 0 }), stroke: '#37474f', 'stroke-width': 2 });
    S(g, 'rect', { x: -8, y: -170, width: 18, height: 44, rx: 3, fill: '#455a64' });
    return g;
  }
  function nailG(parent, sv) { var g = S(parent, 'g', {}); S(g, 'path', { d: 'M-5 -150 L5 -150 L5 -18 L0 0 L-5 -18 Z', fill: F.grad(sv, [['#cfd8dc', 0], ['#78909c', 1]], { x2: 1, y2: 0 }), stroke: '#546e7a', 'stroke-width': 1.5 }); S(g, 'rect', { x: -16, y: -158, width: 32, height: 9, rx: 3, fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 1.5 }); return g; }
  function chiselG(parent, sv) { var g = S(parent, 'g', {}); S(g, 'path', { d: 'M-10 -90 L10 -90 L10 -20 L0 0 L-10 -20 Z', fill: F.grad(sv, [['#eceff1', 0], ['#78909c', 1]], { x2: 1, y2: 0 }), stroke: '#546e7a', 'stroke-width': 1.5 }); S(g, 'rect', { x: -14, y: -170, width: 28, height: 82, rx: 10, fill: F.grad(sv, [['#ef5350', 0], ['#b71c1c', 1]], { x2: 1, y2: 0 }) }); S(g, 'rect', { x: -15, y: -96, width: 30, height: 8, fill: '#9e9e9e' }); return g; }
  /* پرچم سه‌رنگ ایران که موج می‌زند؛ مبدأ: گوشهٔ بالا-چپ (کنار میله) */
  function flagG(parent, sv, W, H) {
    var g = S(parent, 'g', {}), cols = ['#239f40', '#ffffff', '#da0000'], bands = cols.map(function (c) { return S(g, 'path', { fill: c, stroke: 'rgba(0,0,0,.08)', 'stroke-width': .8 }); });
    var em = S(g, 'path', { fill: 'none', stroke: '#da0000', 'stroke-width': 1.6, 'stroke-linecap': 'round' }), sh = S(g, 'path', { fill: 'rgba(0,0,0,.12)' });
    return { g: g, set: function (t, k) {
      k = k == null ? 1 : k; function y(x, base) { return base + Math.sin(x / W * 5 - t * 6) * 5 * (x / W) * k; }
      bands.forEach(function (b, i) { var y0 = H * i / 3, y1 = H * (i + 1) / 3, d = 'M0 ' + y0; for (var x = 0; x <= W; x += W / 10) d += ' L' + P(x, y(x, y0)); for (var x2 = W; x2 >= 0; x2 -= W / 10) d += ' L' + P(x2, y(x2, y1)); b.setAttribute('d', d + ' Z'); });
      var cx = W / 2, cy = y(cx, H / 2), r = H * .11; em.setAttribute('d', 'M' + P(cx, cy - r) + ' V' + (cy + r).toFixed(1) + ' M' + P(cx - r * .5, cy - r * .7) + ' Q' + P(cx - r * 1.1, cy) + ' ' + P(cx - r * .4, cy + r * .8) + ' M' + P(cx + r * .5, cy - r * .7) + ' Q' + P(cx + r * 1.1, cy) + ' ' + P(cx + r * .4, cy + r * .8));
      var d2 = 'M0 0'; for (var x3 = 0; x3 <= W; x3 += W / 10) { var s = Math.sin(x3 / W * 5 - t * 6); d2 += ' L' + P(x3, y(x3, 0)); void s; } sh.setAttribute('d', '');
    } };
  }
  function steeringG(parent, sv) {
    var g = S(parent, 'g', {}), sp = S(g, 'g', {});
    S(sp, 'circle', { r: 56, fill: 'none', stroke: F.grad(sv, [['#616161', 0], ['#212121', 1]]), 'stroke-width': 14 });
    for (var i = 0; i < 3; i++) S(sp, 'path', { d: 'M0 0 L' + P(Math.cos(Math.PI / 2 + i * 2.094) * 50, Math.sin(Math.PI / 2 + i * 2.094) * 50), stroke: '#424242', 'stroke-width': 12, 'stroke-linecap': 'round' });
    S(sp, 'circle', { r: 16, fill: '#757575', stroke: '#212121', 'stroke-width': 3 }); S(sp, 'circle', { cx: 0, cy: -56, r: 5, fill: '#ffeb3b' });
    return { g: g, set: function (a) { sp.setAttribute('transform', 'rotate(' + a.toFixed(1) + ')'); } };
  }
  function screwdriverG(parent, sv) {   /* مبدأ: وسط دسته؛ میله رو به پایین */
    var g = S(parent, 'g', {}), rib = S(g, 'g', {});
    S(g, 'rect', { x: -4, y: 26, width: 8, height: 80, fill: F.grad(sv, [['#eceff1', 0], ['#78909c', 1]], { x2: 1, y2: 0 }) }); S(g, 'path', { d: 'M-4 106 L4 106 L2 116 L-2 116 Z', fill: '#546e7a' });
    S(g, 'rect', { x: -24, y: -44, width: 48, height: 72, rx: 16, fill: F.grad(sv, [['#ffca28', 0], ['#ef6c00', 1]], { x2: 1, y2: 0 }), stroke: '#bf360c', 'stroke-width': 2 });
    var clip = F.id('sd'), cp = S(F.defs(sv), 'clipPath', { id: clip }); S(cp, 'rect', { x: -24, y: -44, width: 48, height: 72, rx: 16 }); rib.setAttribute('clip-path', 'url(#' + clip + ')');
    var lines = []; for (var i = 0; i < 6; i++) lines.push(S(rib, 'path', { stroke: 'rgba(120,40,0,.4)', 'stroke-width': 4 }));
    return { g: g, set: function (a) { lines.forEach(function (l, i) { var ph = a * Math.PI / 180 + i * Math.PI / 3, x = Math.sin(ph) * 22; l.setAttribute('d', 'M' + x.toFixed(1) + ' -40 V24'); op(l, Math.cos(ph) > 0 ? 1 : .15); }); } };
  }
  function faucetG(parent, sv) {   /* مبدأ: لولهٔ دیوار */
    var g = S(parent, 'g', {}), hd = S(g, 'g', {});
    S(g, 'rect', { x: -70, y: -14, width: 40, height: 28, rx: 4, fill: '#b0bec5', stroke: '#607d8b', 'stroke-width': 2 });
    S(g, 'path', { d: 'M-32 -14 H30 Q56 -14 56 12 V34 H40 V14 Q40 4 30 4 H-32 Z', fill: F.grad(sv, [['#eceff1', 0], ['#90a4ae', 1]]), stroke: '#607d8b', 'stroke-width': 2 });
    S(g, 'rect', { x: -6, y: -40, width: 12, height: 28, fill: '#90a4ae' });
    for (var i = 0; i < 4; i++) S(hd, 'path', { stroke: '#e53935', 'stroke-width': 9, 'stroke-linecap': 'round' }); S(hd, 'ellipse', { rx: 10, ry: 5, fill: '#c62828' });
    return { g: g, set: function (a) { var r = a * Math.PI / 180; [].forEach.call(hd.querySelectorAll('path'), function (p, i) { var q = r + i * Math.PI / 2; p.setAttribute('d', 'M0 0 L' + P(Math.cos(q) * 34, Math.sin(q) * 10)); op(p, Math.sin(q) > -.2 ? 1 : .55); }); tr(hd, 0, -42); } };
  }
  function sharpenerG(parent, sv) {   /* مدادتراشِ دسته‌دار؛ مبدأ: محورِ دسته */
    var g = S(parent, 'g', {});
    S(g, 'rect', { x: -60, y: -40, width: 100, height: 90, rx: 14, fill: F.grad(sv, [['#4fc3f7', 0], ['#0277bd', 1]]), stroke: '#01579b', 'stroke-width': 2 });
    S(g, 'rect', { x: -52, y: 20, width: 84, height: 24, rx: 6, fill: 'rgba(255,255,255,.35)' }); S(g, 'circle', { cx: -30, cy: -10, r: 9, fill: '#263238' });
    var cr = S(g, 'g', {}); S(cr, 'path', { d: 'M0 0 L46 0', stroke: '#9e9e9e', 'stroke-width': 7, 'stroke-linecap': 'round' }); S(cr, 'rect', { x: 40, y: -8, width: 14, height: 30, rx: 6, fill: '#e53935' });
    S(g, 'circle', { r: 9, fill: '#bdbdbd', stroke: '#616161', 'stroke-width': 2 });
    return { g: g, set: function (a) { cr.setAttribute('transform', 'rotate(' + a.toFixed(1) + ')'); } };
  }
  /* چاه با چرخ و محور (پرسپکتیو)؛ set(angle) ← طناب دور محور می‌پیچد */
  function windlassG(sv, cx, cy, o) {
    o = o || {}; var g = S(sv, 'g', {}), drum = [cx - 120, cx + 60], R = 22, WR = o.WR || 74, GB = o.gy || cy + 210;
    S(g, 'path', { d: 'M' + (cx - 140) + ' ' + GB + ' V' + (cy - 14) + ' M' + (cx + 80) + ' ' + GB + ' V' + (cy - 14), stroke: '#6d4c41', 'stroke-width': 16, 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M' + (cx - 160) + ' ' + (cy - 20) + ' L' + (cx - 40) + ' ' + (cy - 80) + ' L' + (cx + 100) + ' ' + (cy - 20), stroke: '#8d6e63', 'stroke-width': 10, fill: 'none', 'stroke-linejoin': 'round' });
    S(g, 'rect', { x: drum[0], y: cy - R, width: drum[1] - drum[0], height: R * 2, rx: 6, fill: F.grad(sv, [['#d7a86e', 0], ['#a0703c', .6], ['#6d4c2a', 1]]), stroke: '#5d4037', 'stroke-width': 2 });
    var wraps = S(g, 'path', { stroke: '#c8a165', 'stroke-width': 4, fill: 'none' }), wrapsD = S(g, 'path', { stroke: 'rgba(80,50,20,.6)', 'stroke-width': 1.2, fill: 'none' });
    var wh = S(g, 'g', {}), rim = S(wh, 'ellipse', { rx: 20, ry: WR, 'data-k': 'rim', fill: 'none', stroke: '#8d5a2b', 'stroke-width': 9 }), spk = [];
    for (var i = 0; i < 6; i++) spk.push(S(wh, 'path', { stroke: '#a0703c', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    var handle = S(wh, 'path', { stroke: '#5d4037', 'stroke-width': 9, 'stroke-linecap': 'round' }); S(wh, 'ellipse', { rx: 6, ry: 12, fill: '#5d4037' });
    tr(wh, drum[1] + 16, cy);
    return { g: g, drumX: (drum[0] + drum[1]) / 2, R: R, set: function (a, wound) {
      var d = '', d2 = '', n = Math.min(14, Math.floor(wound / 7));
      for (var k = 0; k < n; k++) { var x = drum[0] + 20 + k * 9; d += 'M' + P(x, cy - R + 2) + ' L' + P(x + 5, cy + R - 2) + ' '; }
      for (var j = 0; j < 8; j++) { var q = ((a / 360 + j / 8) % 1), y = cy - R + 3 + q * (2 * R - 6); d2 += 'M' + P(drum[0] + 4, y) + ' H' + (drum[0] + 16) + ' '; }
      wraps.setAttribute('d', d); wrapsD.setAttribute('d', d2);
      var r = a * Math.PI / 180;
      spk.forEach(function (s, i) { var q = r + i * Math.PI / 3; s.setAttribute('d', 'M0 0 L' + P(Math.cos(q) * 16, Math.sin(q) * WR * .92)); op(s, Math.cos(q) > -0.1 ? 1 : .45); });
      var hx = Math.cos(r) * 20, hy = Math.sin(r) * WR; handle.setAttribute('d', 'M' + P(hx, hy) + ' L' + P(hx + 34, hy)); op(rim, 1);
      return [drum[1] + 16 + hx + 34, cy + hy];
    } };
  }

  /* ═════════ نمادهای متحرّک شش ماشین ساده (۱۲۰×۱۲۰، مبدأ: وسط) ═════════ */
  var MNAME = { ramp: 'سطح شیب‌دار', wedge: 'گُوِه', screw: 'پیچ', wheel: 'چرخ و محور', pulley: 'قرقره', lever: 'اهرم' };
  var MCOL = { ramp: '#43a047', wedge: '#e53935', screw: '#8e24aa', wheel: '#fb8c00', pulley: '#1e88e5', lever: '#6d4c41' };
  function machineIcon(parent, sv, kind) {
    var g = S(parent, 'g', {}), up;
    if (kind === 'ramp') {
      S(g, 'path', { d: 'M-54 40 L54 40 L54 -22 Z', fill: F.grad(sv, [['#a5d6a7', 0], ['#43a047', 1]]), stroke: '#1b5e20', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      var bx = S(g, 'g', {}); S(bx, 'rect', { x: -12, y: -24, width: 24, height: 24, rx: 3, fill: '#ffb74d', stroke: '#e65100', 'stroke-width': 2 }); S(bx, 'path', { d: 'M-12 -12 H12 M0 -24 V0', stroke: '#e65100', 'stroke-width': 1.5 });
      var ar = arrow(g, '#1b5e20', 3.5), a = Math.atan2(-62, 108);
      up = function (t) { var p = (t * .35) % 1, d = 14 + p * 92, x = -54 + Math.cos(a) * d, y = 40 + Math.sin(a) * d; bx.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (a * 180 / Math.PI).toFixed(1) + ')'); op(bx, Math.min(1, (1 - p) * 8)); setArrow(ar, x + 14, y - 26, x + 40, y - 41); op(ar, Math.min(1, (1 - p) * 8)); };
    } else if (kind === 'wedge') {
      var lg = logG(g, sv); var wd = S(g, 'g', {}); wedgeG(wd, sv, 30, 46);
      up = function (t) { var p = (t * .5) % 1, o2 = seg(p, .25, .4) * .5 - seg(p, .85, .15) * .5; lg.set(0, 52, o2, 6); lg.g.setAttribute('transform', 'translate(0 52) scale(.62)'); tr(wd, 0, -8 + (seg(p, .2, .45) - seg(p, .85, .15)) * 22); };
    } else if (kind === 'screw') {
      S(g, 'rect', { x: -50, y: 18, width: 100, height: 30, rx: 4, fill: F.grad(sv, [['#d7a86e', 0], ['#a0703c', 1]]), stroke: '#6d4c2a', 'stroke-width': 2 });
      var sc = screwG(g, sv, 64, 9, { pitch: 10 });
      up = function (t) { var p = (t * .3) % 1, d = ease(p / .8) * 30; sc.set(0, -42 + d, -t * 1.6); op(sc.g, Math.min(1, (1 - p) * 10)); };
    } else if (kind === 'wheel') {
      S(g, 'path', { d: 'M-40 -40 V44 M40 -40 V44', stroke: '#6d4c41', 'stroke-width': 6, 'stroke-linecap': 'round' });
      var ax = S(g, 'rect', { x: -40, y: -44, width: 80, height: 14, rx: 7, fill: F.grad(sv, [['#a1887f', 0], ['#5d4037', 1]]) });
      var wh = wheelG(g, sv, 30, { spokes: 6, c1: '#ffcc80', c2: '#ef6c00', edge: '#bf360c', spoke: '#bf360c' }), rp = ropeP(g, '#795548', 3), bk = S(g, 'g', {});
      S(bk, 'path', { d: 'M-12 0 L12 0 L9 18 L-9 18 Z', fill: '#78909c', stroke: '#37474f', 'stroke-width': 2 }); S(bk, 'path', { d: 'M-12 0 Q0 -12 12 0', stroke: '#37474f', 'stroke-width': 2, fill: 'none' });
      void ax;
      up = function (t) { var p = .5 - .5 * Math.cos(t * 1.4), y = 34 - p * 50; rp.setAttribute('d', 'M0 -30 V' + (y - 12).toFixed(1)); tr(bk, 0, y - 12); wh.set(46, -37, -p * 50 / 7 * 57.3); };
    } else if (kind === 'pulley') {
      S(g, 'path', { d: 'M-50 -52 H50', stroke: '#5d4037', 'stroke-width': 7, 'stroke-linecap': 'round' }); S(g, 'path', { d: 'M0 -52 V-36', stroke: '#455a64', 'stroke-width': 4 });
      var pw = wheelG(g, sv, 18, { spokes: 4 }), r2 = ropeP(g, '#8d6e63', 3), ld = S(g, 'g', {}), hd = S(g, 'g', {});
      S(ld, 'rect', { x: -14, y: 0, width: 28, height: 24, rx: 3, fill: '#ffb74d', stroke: '#e65100', 'stroke-width': 2 }); S(hd, 'circle', { r: 6, fill: SKIN, stroke: SKIND, 'stroke-width': 1.5 }); S(hd, 'path', { d: 'M0 4 V26', stroke: '#1e88e5', 'stroke-width': 7, 'stroke-linecap': 'round' });
      var ad = arrow(g, '#d32f2f', 3), au = arrow(g, '#2e7d32', 3);
      up = function (t) { var p = .5 - .5 * Math.cos(t * 1.3), ly = 36 - p * 40, hy = -4 + p * 40; pw.set(0, -24, p * 260); ropeOver(r2, -18, ly, 0, -24, 18, 18, hy); tr(ld, -18, ly); tr(hd, 18, hy); var dir = Math.sin(t * 1.3) > 0; setArrow(au, -40, ly + 18, -40, ly - 6); op(au, dir ? 1 : .15); setArrow(ad, 40, hy - 10, 40, hy + 14); op(ad, dir ? 1 : .15); };
    } else {
      var bar = S(g, 'g', {}); S(g, 'path', { d: 'M-12 40 L0 18 L12 40 Z', fill: '#e53935', stroke: '#b71c1c', 'stroke-width': 2 });
      S(bar, 'rect', { x: -58, y: -6, width: 116, height: 10, rx: 4, fill: F.grad(sv, [['#bcaaa4', 0], ['#6d4c41', 1]]) }); S(bar, 'rect', { x: 26, y: -30, width: 26, height: 24, rx: 3, fill: '#90a4ae', stroke: '#455a64', 'stroke-width': 2 });
      var ar2 = arrow(g, '#1e88e5', 3.5);
      up = function (t) { var a = Math.sin(t * 1.6) * 16; bar.setAttribute('transform', 'translate(0 14) rotate(' + a.toFixed(1) + ')'); var r = a * Math.PI / 180, x = -50 * Math.cos(r), y = 14 - 50 * Math.sin(r); setArrow(ar2, x, y - 34, x, y - 10); op(ar2, a > 0 ? 1 : .2); };
    }
    up(0);
    return { g: g, set: up };
  }
  /* کارت ماشین: نماد + نام */
  function machineCard(parent, sv, kind, w, h) {
    var g = S(parent, 'g', {}); w = w || 128; h = h || 160;
    S(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 20, fill: '#fff', stroke: MCOL[kind], 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) });
    S(g, 'rect', { x: -w / 2 + 8, y: -h / 2 + 8, width: w - 16, height: h - 52, rx: 14, fill: F.grad(sv, [['#ffffff', 0], [MCOL[kind], 1, .16]]) });
    var ic = machineIcon(g, sv, kind); ic.g.setAttribute('transform', 'translate(0 ' + (-h / 2 + 8 + (h - 52) / 2) + ') scale(' + ((h - 60) / 130).toFixed(3) + ')');
    F.text(g, 0, h / 2 - 16, MNAME[kind], { size: kind === 'ramp' || kind === 'wheel' ? 17 : 20, fill: MCOL[kind] });
    return { g: g, set: ic.set };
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

  var ANIMS = {
    /* s1. پنج ماشین سادهٔ تازه (و اهرمِ درس قبل) */
    sixIntro: function (sv) {
      skyRect(sv, '#ede7f6', '#fffde7');
      var st = sparkles(sv, 14, [20, 30, 720, 460], '#ffd54f');
      var rec = S(sv, 'g', {}); S(rec, 'rect', { x: -150, y: -74, width: 300, height: 148, rx: 24, fill: '#fff', stroke: '#8d6e63', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 4) });
      var lv = machineIcon(rec, sv, 'lever'); lv.g.setAttribute('transform', 'translate(70 4) scale(.85)');
      F.text(rec, -40, -12, 'درس قبل:', { size: 22, fill: '#6d4c41' }); F.text(rec, -40, 26, 'اهرم ✔', { size: 30, fill: '#4e342e' });
      var head = tag(sv, 380, 70, 'امروز: پنج ماشین سادهٔ دیگر', { size: 28, fill: '#4527a0', stroke: '#b39ddb' });
      var kinds = ['ramp', 'wedge', 'screw', 'pulley', 'wheel'], cards = kinds.map(function (k) { return machineCard(sv, sv, k, 128, 168); });
      return function (u) {
        twinkleAll(st, u, .8);
        var a = seg(u, .2, .6), b = seg(u, 3.2, .7);
        F.pop(rec, 380, 250 - b * 40, a, 1); op(rec, a * (1 - b));
        head.show(seg(u, 3.4, .6));
        cards.forEach(function (c, i) { var p = seg(u, 4.2 + i * 1.15, .55), x = 690 - i * 155 + 0, y = 285 + Math.sin(u * 1.4 + i) * 5; F.pop(c.g, x, y, p, 1); c.set(u); });
      };
    },
    /* s1. کارگاه ساختمانی: فرغون، کلنگ، جرثقیل و قرقره، چکش */
    siteBusy: function (sv) {
      var GY = 430, sky = outdoor(sv, GY, { sx: 300, sy: 64 });
      building(sv, sv, 470, GY, 3, 78, 220);
      var cr = craneG(sv, GY, { mx: 726, top: 52, j0: 360 });
      var dig = person(sv, sv, { s: 1, dir: 1, shirt: '#1565c0', pants: '#37474f', helmet: '#ffca28', vest: '#ff7043', beard: '#4e342e' }), pick = S(sv, 'g', {});
      S(pick, 'rect', { x: -4, y: -90, width: 8, height: 100, rx: 3, fill: '#a1887f' }); S(pick, 'path', { d: 'M-44 -92 Q0 -112 48 -86 L46 -80 Q0 -100 -42 -84 Z', fill: '#78909c', stroke: '#37474f', 'stroke-width': 2 });
      var hole = S(sv, 'ellipse', { cx: 150, cy: GY + 8, rx: 34, ry: 8, fill: '#5d4037' }), dirt = fixedBurst(sv, 12, { col: '#795548', cols: ['#795548', '#a1887f', '#5d4037'], v: 190, spread: 1.6, ang: -Math.PI / 2 - .3, life: .7 });
      var pusher = person(sv, sv, { s: .95, dir: 1, shirt: '#2e7d32', pants: '#263238', helmet: '#fb8c00', beard: '#3e2723', ph: .4 }), bw = barrowG(sv, sv);
      var ham = person(sv, sv, { s: .78, dir: -1, shirt: '#6a1b9a', pants: '#37474f', helmet: '#e0e0e0', ph: .8 }), hm = S(sv, 'g', {}); hammerG(hm, sv); var spark = fixedBurst(sv, 6, { col: '#ffeb3b', v: 140, life: .35, r: 2.5, g: 300 });
      var glow = S(sv, 'circle', { r: 70, fill: 'none', stroke: '#fff176', 'stroke-width': 8, opacity: 0 });
      var T = [tag(sv, 260, 240, 'فرغون: جابه‌جا کردن خاک', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), tag(sv, 160, 170, 'کلنگ و بیل: کندن زمین', { size: 19, fill: '#0d47a1', stroke: '#90caf9' }), tag(sv, 500, 130, 'جرثقیل و قرقره: بالا بردن بار', { size: 19, fill: '#e65100', stroke: '#ffcc80' }), tag(sv, 560, 300, 'چکش و پیچ: محکم کردن', { size: 19, fill: '#4a148c', stroke: '#ce93d8' })];
      var TT = [0.5, 3.6, 7.2, 11];
      return function (u) {
        sky(u);
        /* کلنگ‌زن */
        var c = (u * .8) % 1, sw = c < .3 ? ease(c / .3) : 1 - ease((c - .3) / .7), hx = 62 + sw * 20, hy = GY - 100 + sw * 50, ang = -150 + sw * 185;
        dig.set({ x: 42, y: GY, lean: 8 + sw * 22, hands: [[hx, hy], [hx - 10, hy + 8]], t: u, crouch: sw * 6 });
        tr(pick, hx, hy, 1, ang + 90);
        dirt.set(c - .28, 150, GY); op(hole, .6 + .4 * Math.min(1, u / 6));
        /* فرغون */
        var px = 250 + ((u * 34) % 190), ph = (px - 250) / 190, a = bw.set(px, GY, 0, 7, (px - 250) * 3.8);
        pusher.set({ x: a[0] - 34, y: GY, lean: 14, walk: (px - 250) / 26 * Math.PI, stride: 26, hands: [[a[0], a[1]], [a[0] + 4, a[1] - 3]], t: u });
        var fo = Math.min(1, ph * 10, (1 - ph) * 10); op(bw.g, fo); op(pusher.g, fo);
        /* جرثقیل: بالا بردن آجرها به بام */
        var q = (u / 8) % 1, tx = 420 + 160 * seg(q, .38, .2) - 160 * seg(q, .84, .12), hookY;
        if (q < .38) hookY = lerp(GY - 30, 150, ease((q - .04) / .32)); else if (q < .58) hookY = 150; else if (q < .82) hookY = lerp(150, 166, ease((q - .58) / .17)); else hookY = lerp(166, GY - 30, ease((q - .86) / .14));
        cr.set(tx, hookY, q < .78 ? 1 : q < .84 ? 1 - (q - .78) / .06 : q > .94 ? (q - .94) / .06 : 0);
        /* چکش‌زن روی طبقهٔ اوّل */
        var hc = (u * 1.4) % 1, hs = hc < .25 ? ease(hc / .25) : 1 - ease((hc - .25) / .75), hhx = 610 - 20 * (1 - hs), hhy = GY - 78 - 70 + hs * 28;
        ham.set({ x: 650, y: GY - 78, lean: 10 + hs * 10, hands: [[hhx, hhy], [628, GY - 78 - 64]], t: u });
        tr(hm, hhx, hhy, .55, 30 - hs * 172); spark.set(hc - .24, 576, GY - 80);
        T.forEach(function (tg, i) { tg.show(seg(u, TT[i], .5)); });
        var cur = -1; TT.forEach(function (x, i) { if (u > x) cur = i; });
        var G2 = [[px - 30, GY - 60], [100, GY - 60], [tx, hookY + 10], [612, GY - 120]][Math.max(0, cur)];
        glow.setAttribute('cx', G2[0].toFixed(1)); glow.setAttribute('cy', G2[1].toFixed(1)); op(glow, cur < 0 ? 0 : .35 + .35 * Math.sin(u * 5));
      };
    },
    /* s1. مستقیم بالا بردن سخت است؛ روی تخته آسان‌تر */
    plankRamp: function (sv) {
      var GY = 430, sky = outdoor(sv, GY, { sx: 90, sy: 60 });
      brickWall(sv, sv, 470, 300, 290, 130); S(sv, 'rect', { x: 466, y: 290, width: 294, height: 12, fill: F.grad(sv, [['#cfd8dc', 0], ['#90a4ae', 1]]) });
      var A = [150, 430], B = [470, 300], ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
      var plank = S(sv, 'g', {}); plankG(plank, sv, Math.hypot(B[0] - A[0], B[1] - A[1]) + 16, 12);
      var vd = S(sv, 'path', { d: 'M440 430 V300', stroke: '#e53935', 'stroke-width': 4, 'stroke-dasharray': '9 7', fill: 'none' }), sd = S(sv, 'path', { d: 'M' + P(A[0], A[1] - 22) + ' L' + P(B[0], B[1] - 22), stroke: '#2e7d32', 'stroke-width': 4, 'stroke-dasharray': '9 7', fill: 'none' });
      var man1 = person(sv, sv, { s: 1.05, dir: 1, shirt: '#1565c0', pants: '#37474f', helmet: '#ffca28', beard: '#4e342e', vest: '#ff7043' }), bw = barrowG(sv, sv), sw = sweat(sv);
      var big = arrow(sv, '#d32f2f', 9), small = arrow(sv, '#2e7d32', 6);
      var t1 = tag(sv, 290, 150, 'مستقیم بالا بردن: خیلی سخت!', { size: 21, fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 230, 120, 'روی سطح شیب‌دار: نیروی کمتر', { size: 21, fill: '#1b5e20', stroke: '#a5d6a7' });
      var t3 = tag(sv, 330, 408, 'راه بلندتر', { size: 19, fill: '#2e7d32', stroke: '#a5d6a7' }), t4 = tag(sv, 530, 365, 'راه کوتاه', { size: 19, fill: '#c62828', stroke: '#ef9a9a' });
      var path = [[-260, 430], A, B, [700, 300]];
      function pt(p) { for (var i = 0; i < path.length - 1; i++) { var a = path[i], b = path[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (p <= L || i === path.length - 2) { var k = p / L; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } p -= L; } }
      var p0 = Math.hypot(A[0] + 260, 0);
      return function (u) {
        sky(u);
        var pl = seg(u, 4.6, 1.1), lift = u < 4.6 ? Math.max(0, Math.sin(cl((u - .8) / 3.2) * Math.PI)) * 34 : 0, tremble = lift > 2 ? Math.sin(u * 40) * 1.6 : 0;
        var ox = A[0] + 6 - Math.sin(ang) * 12 - (1 - pl) * 420, oy = A[1] + Math.cos(ang) * 12;
        plank.setAttribute('transform', 'translate(' + P(ox, oy) + ') rotate(' + (ang * 180 / Math.PI * pl).toFixed(2) + ')'); op(plank, pl);
        if (u < 5.2) {
          var g = bw.set(430, GY - lift + tremble, 0, 4 + lift * .2, 0);
          man1.set({ x: g[0] - 30, y: GY, lean: -6 + lift * .2, hands: [[g[0], g[1]], [g[0] + 4, g[1] - 3]], t: u, strain: lift > 4, crouch: lift > 4 ? 0 : 10 * Math.sin(cl((u - .3) / .5) * Math.PI) });
          setArrow(big, 470, GY - 60 - lift, 470, GY - 150 - lift); op(big, seg(u, 1.2, .4) * (1 - seg(u, 4.4, .4)));
          sw(g[0] - 36, GY - 150, u, seg(u, 1.6, .3) * (1 - seg(u, 4.4, .3)));
          op(bw.g, 1 - seg(u, 4.6, .4)); op(man1.g, 1 - seg(u, 4.6, .4));
        } else {
          var p = p0 - 120 + Math.max(0, u - 5.6) * 54, w = pt(p), w2 = pt(p + 16), w1 = pt(p - 16), a = Math.atan2(w2[1] - w1[1], w2[0] - w1[0]);
          var g2 = bw.set(w[0], w[1], a, 6, p * 3.8), pm = pt(p - 150), pm1 = pt(p - 160), pm2 = pt(p - 140), sl = (pm2[1] - pm1[1]) / (pm2[0] - pm1[0] || 1);
          op(bw.g, seg(u, 5.2, .4)); op(man1.g, seg(u, 5.2, .4));
          man1.set({ x: pm[0], y: pm[1], slope: sl, lean: 16, walk: p / 24 * Math.PI, stride: 24, hands: [[g2[0], g2[1]], [g2[0] + 4, g2[1] - 3]], t: u });
          var sx = g2[0] + 24, sy = g2[1] - 50; setArrow(small, sx, sy, sx + Math.cos(a) * 54, sy + Math.sin(a) * 54); op(small, seg(u, 6.4, .4) * (p < p0 + 360 ? 1 : 1 - seg(u, 11.5, .5)));
          sw(0, 0, 0, 0);
        }
        t1.show(seg(u, 1.4, .5) * (1 - seg(u, 4.5, .4))); t2.show(seg(u, 6.6, .5));
        op(vd, seg(u, 9.6, .5)); op(sd, seg(u, 9.6, .5)); t3.show(seg(u, 10, .5)); t4.show(seg(u, 10.4, .5));
      };
    },
    /* s2. ۱ و ۲: سطح شیب‌دار و کیسهٔ کتاب */
    bandSetup: function (sv) {
      classroom(sv, 420); var rig = rampRig(sv, { x0: 70, gy: 420, len: 60, kid: false });
      var t1 = tag(sv, 260, 250, '۱. تخته + چند کتاب = سطح شیب‌دار', { size: 20, fill: '#5d4037', stroke: '#ffcc80' }), t2 = tag(sv, 330, 296, '۲. دو کتاب در کیسه، نخ و کش', { size: 20, fill: '#bf360c', stroke: '#ffab91' });
      return function (u) {
        var h = 20 * ease((u - .4) / 3.2), ba = seg(u, 4.2, .6);
        rig.set({ h: Math.max(.5, h), s: 0, L: 9, t: u });
        rig.g[2].style.opacity = ba;
        t1.show(seg(u, .6, .5)); t2.show(seg(u, 5, .5));
        op(rig.band.el, seg(u, 7, .6));
      };
    },
    /* s2. ۳: مستقیم بالا بردن کیسه با کش */
    bandUp: function (sv) {
      classroom(sv, 420); var rig = liftRig(sv, { x: 420, gy: 420 }), Lv = bandLen(1);
      var t1 = tag(sv, 148, 250, 'به آرامی و مستقیم بالا', { size: 21, fill: '#4527a0', stroke: '#b39ddb' }), up = arrow(sv, '#5e35b1', 6), t2 = tag(sv, 148, 300, 'ارتفاع معیّن: ۲۰ سانتی‌متر', { size: 18, fill: '#2e7d32', stroke: '#a5d6a7' });
      return function (u) {
        var L = lerp(9, Lv, ease((u - .6) / 1.4)), y = 20 * ease((u - 2.2) / 4.2);
        rig.set({ y: y, L: L, t: u, tape: u > 6.6, target: u > 1 ? 20 : 0 });
        setArrow(up, 350, 380 - y * 4.5, 350, 320 - y * 4.5); op(up, seg(u, 2.2, .4) * (1 - seg(u, 6.4, .4)));
        t1.show(seg(u, 2.4, .5)); t2.show(seg(u, 1.2, .5));
      };
    },
    /* s2. ۴: بالا بردن روی سطح شیب‌دار */
    bandRamp: function (sv) {
      classroom(sv, 420); var rig = rampRig(sv, { x0: 70, gy: 420, len: 60 }), Lr = bandLen(needF(20, 60));
      var t1 = tag(sv, 230, 120, 'به آرامی، روی شیب بالا', { size: 21, fill: '#00695c', stroke: '#80cbc4' }), ar = arrow(sv, '#00897b', 6);
      return function (u) {
        var L = lerp(9, Lr, ease((u - .5) / 1.3)), s = 38 * ease((u - 2) / 4.8);
        var r = rig.set({ h: 20, s: s, L: L, t: u, tape: u > 7 });
        var a = -r.th, k = r.knot; setArrow(ar, k[0] - 30, k[1] - 50, k[0] - 30 + Math.cos(a) * 60, k[1] - 50 + Math.sin(a) * 60); op(ar, seg(u, 2, .4) * (1 - seg(u, 6.8, .4)));
        t1.show(seg(u, 2.2, .5));
      };
    },
    /* s3. مقایسهٔ طول کش: عمودی ۲۰، روی شیب ۱۵/۲ */
    bandCompare: function (sv) {
      skyRect(sv, '#fff8e1', '#fffde7');
      var rows = [{ y: 170, L: bandLen(1), name: 'مستقیم بالا', col: '#5e35b1', vert: 1 }, { y: 340, L: bandLen(needF(20, 60)), name: 'روی سطح شیب‌دار', col: '#00897b' }], PXc = 15;
      rows.forEach(function (r) {
        r.card = S(sv, 'rect', { x: 24, y: r.y - 72, width: 712, height: 132, rx: 22, fill: '#fff', stroke: r.col, 'stroke-width': 3, filter: F.filt(sv, 'shadow', 3) });
        var ic = S(sv, 'g', {}); tr(ic, 660, r.y);
        if (r.vert) { S(ic, 'rect', { x: -36, y: 26, width: 72, height: 8, fill: '#a1887f' }); var bg2 = bookBag(ic, false); tr(bg2.g, 0, 6, .7); var a1 = arrow(ic, r.col, 4); setArrow(a1, 0, -40, 0, -64); }
        else { S(ic, 'path', { d: 'M-50 34 L50 34 L50 -14 Z', fill: '#d7a86e', stroke: '#8d6e63', 'stroke-width': 2 }); var bg3 = bookBag(ic, true); bg3.g.setAttribute('transform', 'translate(-12 14) rotate(-25.6) scale(.6)'); }
        F.text(sv, 660, r.y + 60 - 8, r.name, { size: 16, fill: r.col });
        r.band = bandG(sv); r.tape = tapeG(sv, PXc); r.knot = S(sv, 'circle', { r: 7, fill: '#6d4c41' }); r.hand = S(sv, 'g', {}); S(r.hand, 'circle', { r: 12, fill: SKIN, stroke: SKIND, 'stroke-width': 2 }); S(r.hand, 'rect', { x: -60, y: -9, width: 50, height: 18, rx: 8, fill: r.col });
      });
      var res = tag(sv, 380, 50, 'روی شیب، کش کمتر کشیده شد ← نیروی کمتر', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      var diff = S(sv, 'path', { stroke: '#e53935', 'stroke-width': 3, 'stroke-dasharray': '6 5', fill: 'none' });
      return function (u) {
        rows.forEach(function (r, i) {
          var L = lerp(REST, r.L, ease((u - .5 - i * 1.4) / 1.5)), kx = 600, hx = kx - L * PXc;
          r.band.set(kx, r.y, hx, r.y, REST * PXc); r.tape.set(kx, r.y, hx, r.y, L, -1, 36);
          r.knot.setAttribute('cx', kx); r.knot.setAttribute('cy', r.y); tr(r.hand, hx - 4, r.y);
          op(r.tape.g, seg(u, .8 + i * 1.4, .4));
        });
        var x1 = 600 - rows[0].L * PXc, x2 = 600 - rows[1].L * PXc; diff.setAttribute('d', 'M' + P(x1, 150) + ' V360 M' + P(x2, 320) + ' V360'); op(diff, seg(u, 4, .5));
        res.show(seg(u, 4.4, .6));
      };
    },
    /* s4. ارتفاع‌های مختلف: کش ۱۳/۶، ۱۵/۲، ۱۶/۷ */
    rampHeights: function (sv) {
      classroom(sv, 430); var PX4 = 4, rig = rampRig(sv, { x0: 40, gy: 430, len: 60, px: PX4, ks: 1.1 });
      var HS = [10, 20, 30], LS = HS.map(function (h) { return bandLen(needF(h, 60)); });
      var ch = S(sv, 'g', {}); S(ch, 'rect', { x: 500, y: 60, width: 246, height: 300, rx: 18, fill: 'rgba(255,255,255,.92)', stroke: '#bcaaa4', 'stroke-width': 3 });
      F.text(ch, 623, 92, 'طول کش (سانتی‌متر)', { size: 17, fill: '#4e342e' }); S(ch, 'path', { d: 'M520 320 H730', stroke: '#8d6e63', 'stroke-width': 2 });
      var BAR = [0, 1, 2].map(function (i) { var x = 545 + i * 66, b = S(ch, 'rect', { x: x, width: 44, rx: 6, fill: ['#81c784', '#ffb74d', '#e57373'][i], stroke: ['#2e7d32', '#ef6c00', '#c62828'][i], 'stroke-width': 2 }); F.text(ch, x + 22, 343, 'ارتفاع ' + FA(HS[i]), { size: 13, fill: '#5d4037' }); var t = F.text(ch, x + 22, 0, cmFa(LS[i]), { size: 15, fill: '#3e2723' }); return { b: b, t: t }; });
      var hl = tag(sv, 250, 70, 'بلندتر ← کش بیشتر کشیده می‌شود', { size: 21, fill: '#c62828', stroke: '#ef9a9a' }), ht = tag(sv, 200, 140, '', { size: 19, fill: '#5d4037', stroke: '#ffcc80' });
      return function (u) {
        var k = Math.min(2, Math.floor(Math.max(0, u - .4) / 3.4)), q = Math.max(0, u - .4) - k * 3.4, hPrev = k ? HS[k - 1] : 4;
        var h = lerp(hPrev, HS[k], ease(q / .8)), L = lerp(9, LS[k], ease((q - .8) / .5)), s = 34 * ease((q - 1.2) / 1.9);
        if (q < .8) { L = 9; s = 34 * (1 - ease(q / .5)) * (k ? 1 : 0); }
        rig.set({ h: h, s: s, L: L, t: u, tape: q > 1.4 && q < 3.3 });
        ht.setText('ارتفاع: ' + FA(HS[k]) + ' سانتی‌متر'); ht.show(seg(q, .1, .4));
        BAR.forEach(function (o, i) { var g = i < k ? 1 : i === k ? seg(q, 2.1, .7) : 0, hh = (LS[i] - 8) * 22 * g; o.b.setAttribute('y', (320 - hh).toFixed(1)); o.b.setAttribute('height', Math.max(0, hh).toFixed(1)); o.t.setAttribute('y', (312 - hh).toFixed(1)); op(o.t, g); });
        hl.show(seg(u, 10.6, .5));
      };
    },
    /* s4 و s13. شیب کمتر ← نیروی کمتر، راه بلندتر */
    rampTrade: function (sv) {
      var GY = 430, sky = outdoor(sv, GY, { sx: 690, sy: 300, sun: false }); var TOP = [600, 200];
      brickWall(sv, sv, 600, 200, 160, 230); S(sv, 'rect', { x: 596, y: 190, width: 164, height: 12, fill: '#90a4ae' }); S(sv, 'path', { d: 'M640 190 V130 M640 132 L690 146 L640 160', stroke: '#e53935', 'stroke-width': 4, fill: '#ef5350' });
      var R = [{ x: 470, col: '#e53935', name: 'تند: نیروی زیاد' }, { x: 300, col: '#fb8c00', name: 'متوسط' }, { x: 60, col: '#43a047', name: 'ملایم: نیروی کم' }];
      R.forEach(function (r, i) {
        r.L = Math.hypot(TOP[0] - r.x, TOP[1] - GY); r.a = Math.atan2(TOP[1] - GY, TOP[0] - r.x); r.F = needF(GY - TOP[1], r.L);
        S(sv, 'path', { d: 'M' + P(r.x, GY) + ' L' + P(TOP[0], TOP[1]), stroke: r.col, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: .85 });
        S(sv, 'path', { d: 'M' + P(r.x, GY) + ' L' + P(TOP[0], TOP[1]), stroke: 'rgba(255,255,255,.4)', 'stroke-width': 2, 'stroke-dasharray': '12 10' });
        r.box = S(sv, 'g', {}); S(r.box, 'rect', { x: -15, y: -30, width: 30, height: 26, rx: 3, fill: '#ffcc80', stroke: '#e65100', 'stroke-width': 2 }); S(r.box, 'path', { d: 'M-15 -17 H15 M0 -30 V-4', stroke: '#e65100', 'stroke-width': 1.5 });
        r.ar = arrow(sv, r.col, 6); r.tg = tag(sv, 0, 0, r.name, { size: 18, fill: r.col, stroke: r.col });
      });
      var fin = tag(sv, 300, 60, 'شیب ملایم‌تر ← نیروی کمتر، امّا راه بلندتر', { size: 23, fill: '#1b5e20', stroke: '#a5d6a7' });
      var TP = [[528, 404], [338, 404], [140, 404]];
      return function (u) {
        sky(u);
        R.forEach(function (r, i) {
          var d = Math.min(r.L - 34, Math.max(0, u - 1) * 62), x = r.x + Math.cos(r.a) * (d + 14), y = GY + Math.sin(r.a) * (d + 14);
          r.box.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (r.a * 180 / Math.PI).toFixed(1) + ')');
          var len = 120 * r.F, nx = Math.sin(r.a) * 38, ny = -Math.cos(r.a) * 38; setArrow(r.ar, x - nx, y - ny, x - nx + Math.cos(r.a) * len, y - ny + Math.sin(r.a) * len);
          var arr = Math.max(0, u - 1) * 62 >= r.L - 34, ta = arr ? (u - 1 - (r.L - 34) / 62) : 0; op(r.ar, seg(u, .6, .4) * (1 - cl(ta / .4))); op(r.box, 1 - cl(ta / .5));
          r.tg.show(seg(u, 1.4 + i * 1.2, .5), TP[i][1], TP[i][0]);
        });
        fin.show(seg(u, 8, .6));
      };
    },

    /* s5. پلّه، راه ویلچر، سرسره، جادهٔ کوهستان */
    zigzag: function (sv) {
      skyRect(sv, '#e3f2fd', '#fffde7');
      function panel(x, y, w, h, title, col) {
        var o = S(sv, 'g', {}), id = F.id('pn'), cp = S(F.defs(sv), 'clipPath', { id: id }); S(cp, 'rect', { x: 0, y: 0, width: w, height: h, rx: 18 });
        S(o, 'rect', { x: 0, y: 0, width: w, height: h, rx: 18, fill: '#fff', stroke: col, 'stroke-width': 4, filter: F.filt(sv, 'shadow', 3) });
        var g = S(o, 'g', { 'clip-path': 'url(#' + id + ')' }); S(g, 'rect', { width: w, height: h, fill: F.grad(sv, [['#e1f5fe', 0], ['#ffffff', 1]]) });
        var t = F.pill(o, w / 2, 26, title, { size: 18, fill: col, stroke: col, bg: '#fff' }); void t; o.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
        return { o: o, g: g };
      }
      var W = 362, H = 200, PN = [panel(392, 20, W, H, 'پلّه', '#5e35b1'), panel(6, 20, W, H, 'راه شیب‌دار ویلچر', '#00897b'), panel(392, 238, W, H, 'سرسره', '#e65100'), panel(6, 238, W, H, 'جادهٔ پیچ‌درپیچ کوهستان', '#2e7d32')];
      /* پلّه */
      var g1 = PN[0].g, st = ''; for (var i = 0; i < 6; i++) st += (i ? ' L' : 'M') + P(70 + i * 40, 196 - i * 22) + ' L' + P(110 + i * 40, 196 - i * 22) + ' L' + P(110 + i * 40, 196 - (i + 1) * 22);
      S(g1, 'path', { d: st + ' L330 64 L330 200 L70 200 Z', fill: F.grad(sv, [['#d7ccc8', 0], ['#a1887f', 1]]), stroke: '#6d4c41', 'stroke-width': 2 });
      var k1 = person(g1, sv, { s: .55, dir: 1, kid: 1, shirt: '#e53935', pants: '#283593' });
      /* راه ویلچر */
      var g2 = PN[1].g; S(g2, 'path', { d: 'M20 196 L270 116 L362 116 L362 200 L20 200 Z', fill: F.grad(sv, [['#cfd8dc', 0], ['#90a4ae', 1]]), stroke: '#607d8b', 'stroke-width': 2 });
      S(g2, 'path', { d: 'M20 166 L270 86 L362 86', stroke: '#455a64', 'stroke-width': 4, fill: 'none' }); for (var j = 0; j < 6; j++) S(g2, 'path', { d: 'M' + P(40 + j * 45, 190 - j * 14.4) + ' v-30', stroke: '#455a64', 'stroke-width': 3 });
      var wc = S(g2, 'g', {}), wcw = wheelG(wc, sv, 22, { spokes: 8, c1: '#eceff1', c2: '#9e9e9e', hub: '#616161' }), sf = seatedFig(wc, sv, { s: .78, shirt: '#00897b', pants: '#37474f', beard: '#4e342e' });
      S(wc, 'path', { d: 'M-18 -22 H18 V-4 M-16 -22 V-50', stroke: '#424242', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }); var fw = S(wc, 'circle', { cx: 30, cy: -6, r: 6, fill: '#424242' });
      void fw;
      /* سرسره */
      var g3 = PN[2].g; S(g3, 'path', { d: 'M290 196 V40 M320 196 V40', stroke: '#1565c0', 'stroke-width': 6 }); for (var r2 = 0; r2 < 6; r2++) S(g3, 'path', { d: 'M290 ' + (180 - r2 * 26) + ' H320', stroke: '#1565c0', 'stroke-width': 4 });
      var slide = [[288, 48], [200, 50], [150, 180], [30, 182]]; function bez(t) { var u = 1 - t; return [0, 1].map(function (k) { return u * u * u * slide[0][k] + 3 * u * u * t * slide[1][k] + 3 * u * t * t * slide[2][k] + t * t * t * slide[3][k]; }); }
      var sd = 'M' + P(slide[0][0], slide[0][1]) + ' C' + P(slide[1][0], slide[1][1]) + ' ' + P(slide[2][0], slide[2][1]) + ' ' + P(slide[3][0], slide[3][1]);
      S(g3, 'path', { d: sd, stroke: '#ff7043', 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' }); S(g3, 'path', { d: sd, stroke: '#ffccbc', 'stroke-width': 4, fill: 'none', transform: 'translate(0 -4)' });
      var kid3 = seatedFig(g3, sv, { s: .6, kid: 1, straight: 1, shirt: '#fdd835', pants: '#1565c0' }), ml = S(g3, 'path', { stroke: 'rgba(230,81,0,.6)', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
      /* کوهستان */
      var g4 = PN[3].g; S(g4, 'path', { d: 'M10 200 L180 34 L350 200 Z', fill: F.grad(sv, [['#a5d6a7', 0], ['#558b2f', 1]]), stroke: '#33691e', 'stroke-width': 2 }); S(g4, 'path', { d: 'M150 64 L180 34 L210 64 L195 58 L180 68 L165 58 Z', fill: '#fff' });
      var zz = [[64, 196], [292, 180], [96, 152], [262, 124], [126, 100], [220, 76], [180, 50]], zd = zz.map(function (p, i) { return (i ? 'L' : 'M') + P(p[0], p[1]); }).join(' ');
      S(g4, 'path', { d: zd, stroke: '#616161', 'stroke-width': 10, fill: 'none', 'stroke-linejoin': 'round' }); S(g4, 'path', { d: zd, stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', fill: 'none' });
      var stl = S(g4, 'path', { d: 'M180 196 L180 52', stroke: '#e53935', 'stroke-width': 3, 'stroke-dasharray': '6 5' }), xm = check(g4, false); tr(xm, 180, 120, .55);
      var car = S(g4, 'g', {}); S(car, 'rect', { x: -14, y: -14, width: 28, height: 10, rx: 4, fill: '#e53935' }); S(car, 'rect', { x: -8, y: -21, width: 15, height: 8, rx: 3, fill: '#ef9a9a' }); S(car, 'circle', { cx: -8, cy: -3, r: 4, fill: '#212121' }); S(car, 'circle', { cx: 8, cy: -3, r: 4, fill: '#212121' });
      var zl = [], zt = 0; for (var q = 0; q < zz.length - 1; q++) { var L = Math.hypot(zz[q + 1][0] - zz[q][0], zz[q + 1][1] - zz[q][1]); zl.push(L); zt += L; }
      function zpt(d) { d = ((d % zt) + zt) % zt; for (var q2 = 0; q2 < zl.length; q2++) { if (d <= zl[q2]) { var a = zz[q2], b = zz[q2 + 1], k = d / zl[q2]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] > a[0] ? 1 : -1, Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= zl[q2]; } return zz[zz.length - 1].concat([1, 0]); }
      var TT = [.3, 1.8, 5.6, 8.4];
      return function (u) {
        PN.forEach(function (p, i) { var a = seg(u, TT[i], .6); p.o.setAttribute('opacity', a.toFixed(2)); var x = i % 2 ? 6 : 392, y = i < 2 ? 20 : 238; p.o.setAttribute('transform', 'translate(' + x + ' ' + (y + (1 - a) * 30).toFixed(1) + ')'); });
        var c1 = (u * .16) % 1, x1 = 30 + c1 * 290, y1 = 196 - Math.max(0, Math.min(6, (x1 - 70) / 40)) * 22; k1.set({ x: x1, y: x1 < 70 ? 196 : x1 > 310 ? 64 : 196 - (x1 - 70) / 40 * 22, slope: x1 > 70 && x1 < 310 ? -.55 : 0, walk: x1 / 14 * Math.PI, stride: 20, t: u }); op(k1.g, Math.min(1, c1 * 12, (1 - c1) * 12)); void y1;
        var c2 = (u * .12) % 1, d2 = c2 * 300, wx = 10 + d2 * Math.cos(.31), wy = 196 - d2 * Math.sin(.31); if (wx > 270) { wy = 116; }
        wc.setAttribute('transform', 'translate(' + P(wx, wy - 22 * Math.cos(.31)) + ') rotate(' + (wx > 270 ? 0 : -17.7) + ')'); wcw.set(0, 0, d2 / 22 * 57.3); sf.set(-4, -26, 0, 14, -10 + Math.sin(u * 4) * 4); op(wc, Math.min(1, c2 * 12, (1 - c2) * 12));
        var c3 = (u * .3) % 1, b3 = bez(ease(c3 / .8)), b4 = bez(Math.min(1, ease(c3 / .8) + .02)), a3 = Math.atan2(b4[1] - b3[1], b4[0] - b3[0]) * 180 / Math.PI + 180;
        kid3.set(b3[0], b3[1] - 6, a3 > 180 ? a3 - 360 : a3, 26, -20); kid3.g.setAttribute('transform', kid3.g.getAttribute('transform').replace(/scale\([^)]*\)/, 'scale(-.6 .6)')); op(kid3.g, Math.min(1, c3 * 10, (1 - c3) * 6));
        ml.setAttribute('d', c3 > .15 && c3 < .8 ? 'M' + P(b3[0] + 30, b3[1] - 30) + ' l18 -2 M' + P(b3[0] + 30, b3[1] - 18) + ' l22 -1' : '');
        var zp = zpt(u * 34);
        car.setAttribute('transform', 'translate(' + P(zp[0], zp[1]) + ') rotate(' + (zp[2] > 0 ? zp[3] * 57.3 : zp[3] * 57.3 - 180).toFixed(1) + ') scale(' + zp[2] + ' 1)');
        op(stl, seg(u, 10, .5)); op(xm, seg(u, 10.4, .5));
      };
    },
    /* s5. کف شیب‌دار: آب به کف‌شوی می‌رود */
    floorDrain: function (sv) {
      skyRect(sv, '#eceff1', '#fafafa');
      function side(x0, sloped) {
        var g = S(sv, 'g', {}); S(g, 'rect', { x: x0, y: 40, width: 350, height: 360, rx: 16, fill: F.grad(sv, [['#e0f7fa', 0], ['#ffffff', 1]]), stroke: sloped ? '#00897b' : '#e53935', 'stroke-width': 3 });
        for (var i = 0; i < 6; i++) S(g, 'path', { d: 'M' + (x0 + 10) + ' ' + (70 + i * 46) + ' H' + (x0 + 340), stroke: 'rgba(0,150,170,.12)', 'stroke-width': 2 });
        S(g, 'path', { d: 'M' + (x0 + 175) + ' 40 V78', stroke: '#90a4ae', 'stroke-width': 8 }); S(g, 'path', { d: 'M' + (x0 + 145) + ' 78 H' + (x0 + 205) + ' L' + (x0 + 195) + ' 92 H' + (x0 + 155) + ' Z', fill: '#b0bec5', stroke: '#607d8b', 'stroke-width': 2 });
        var fy = function (x) { return sloped ? 350 + Math.abs(x - (x0 + 175)) * -0.16 + 26 : 362; };
        var fl = 'M' + (x0 + 4) + ' ' + fy(x0 + 4); for (var x = x0 + 4; x <= x0 + 346; x += 8) fl += ' L' + P(x, fy(x)); fl += ' L' + (x0 + 346) + ' 398 L' + (x0 + 4) + ' 398 Z';
        S(g, 'path', { d: fl, fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]), stroke: '#6d4c41', 'stroke-width': 2 });
        for (var tx = x0 + 30; tx < x0 + 346; tx += 44) S(g, 'path', { d: 'M' + P(tx, fy(tx)) + ' V398', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2 });
        if (sloped) { S(g, 'rect', { x: x0 + 155, y: fy(x0 + 175) - 2, width: 40, height: 12, fill: '#37474f' }); for (var b = 0; b < 5; b++) S(g, 'path', { d: 'M' + (x0 + 160 + b * 8) + ' ' + (fy(x0 + 175) - 2) + ' v12', stroke: '#b0bec5', 'stroke-width': 2 }); }
        var pud = S(g, 'ellipse', { cx: x0 + 175, cy: 362, rx: 0, ry: 6, fill: 'rgba(41,182,246,.6)' });
        var drops = []; for (var d = 0; d < 16; d++) drops.push(S(g, 'path', { d: 'M0 -7 Q5 0 0 4 Q-5 0 0 -7 Z', fill: '#29b6f6' }));
        return { x0: x0, fy: fy, drops: drops, pud: pud };
      }
      var A = side(392, false), B = side(18, true);
      var ta = tag(sv, 567, 140, 'کف صاف: آب می‌ماند', { size: 20, fill: '#c62828', stroke: '#ef9a9a' }), tb = tag(sv, 193, 140, 'کف شیب‌دار: آب به کف‌شوی می‌رود', { size: 19, fill: '#00695c', stroke: '#80cbc4' });
      var arL = arrow(sv, '#0288d1', 4), arR = arrow(sv, '#0288d1', 4);
      return function (u) {
        [A, B].forEach(function (S2, si) {
          S2.drops.forEach(function (e, i) {
            var ph = (u * .5 + i / 16) % 1, sx = S2.x0 + 150 + ((i * 37) % 50), lx = S2.x0 + 30 + ((i * 97) % 290), fyl = S2.fy(lx);
            if (u < (i / 16) * 2) { op(e, 0); return; }
            if (ph < .3) { var k = ph / .3; tr(e, lerp(sx, lx, k), lerp(96, fyl - 4, k * k), 1.6); op(e, 1); }
            else if (si === 1) { var k2 = cl((ph - .3) / .6), dx = (S2.x0 + 175) - lx, x = lx + dx * ease(k2); tr(e, x, S2.fy(x) - 5, 1.6); op(e, k2 < .95 ? 1 : 0); }
            else { tr(e, lx, fyl - 4, 1.6); op(e, 1 - cl((ph - .3) / .2)); }
          });
        });
        A.pud.setAttribute('rx', (Math.min(150, u * 26)).toFixed(1));
        setArrow(arL, 80, 300, 150, 318); setArrow(arR, 306, 300, 236, 318); op(arL, seg(u, 2, .5)); op(arR, seg(u, 2, .5));
        ta.show(seg(u, .5, .5)); tb.show(seg(u, 1.6, .5));
      };
    },
    /* s6. قاشق فرو نمی‌رود، چاقو فرو می‌رود */
    appleCut: function (sv) {
      skyRect(sv, '#fff3e0', '#fffde7');
      S(sv, 'path', { d: 'M0 410 H760 V528 H0 Z', fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]]) }); S(sv, 'rect', { x: 60, y: 404, width: 260, height: 14, rx: 7, fill: '#efebe9' }); S(sv, 'rect', { x: 420, y: 404, width: 280, height: 14, rx: 7, fill: '#efebe9' });
      var sqA = S(sv, 'g', {}), apA = appleG(sqA, sv), spoon = spoonG(sv, sv);
      var kn = knifeG(sv, sv), apB = appleG(sv, sv);
      var noM = check(sv, false), okM = check(sv, true);
      var t1 = tag(sv, 190, 130, 'دستهٔ پهن قاشق: فرو نمی‌رود', { size: 19, fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 560, 130, 'لبهٔ نازک چاقو: فرو می‌رود', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' });
      var ins = S(sv, 'g', {}); S(ins, 'circle', { r: 74, fill: '#fff', stroke: '#1e88e5', 'stroke-width': 4, filter: F.filt(sv, 'shadow', 3) }); S(ins, 'path', { d: 'M0 46 L-20 -44 L20 -44 Z', fill: F.grad(sv, [['#eceff1', 0], ['#90a4ae', 1]], { x2: 1, y2: 0 }), stroke: '#455a64', 'stroke-width': 2 });
      F.text(ins, 0, -52, 'پهن', { size: 17, fill: '#0d47a1' }); F.text(ins, 0, 66, 'نازک', { size: 17, fill: '#c62828' });
      return function (u) {
        var sp = ease((u - .4) / 1.4), press = u > 1.8 && u < 3.6 ? Math.sin((u - 1.8) * 9) * .5 + .5 : 0, sq = 1 - press * .05 * (u < 3.6 ? 1 : 0);
        apA.set(0, 0, 0); sqA.setAttribute('transform', 'translate(190 ' + (370 + 40 * (1 - sq)).toFixed(1) + ') scale(' + (1 + (1 - sq) * .6).toFixed(3) + ' ' + sq.toFixed(3) + ')');
        tr(spoon, 190, lerp(220, 316, sp) + press * 3 - seg(u, 3.8, .6) * 60); op(spoon, 1 - seg(u, 4, .5) * .5);
        F.pop(noM, 270, 290, seg(u, 2.6, .4)); t1.show(seg(u, 2.2, .5));
        var kd = ease((u - 4.2) / 2.6), ky = lerp(230, 404, kd); tr(kn, 560, ky); apB.set(560, 370, seg(u, 6.2, .7));
        F.pop(okM, 650, 290, seg(u, 6.6, .4)); t2.show(seg(u, 6.4, .5));
        F.pop(ins, 380, 250, seg(u, 7.6, .6));
      };
    },
    /* s7. گوه‌ها: تبر، چاقو، میخ، اسکنه */
    wedgeSplit: function (sv) {
      skyRect(sv, '#fbe9e7', '#fffde7');
      var T = [['axe', 'تبر'], ['knife', 'چاقو'], ['nail', 'میخ'], ['chisel', 'اسکنه']], C = [];
      T.forEach(function (it, i) {
        var cx = 650 - i * 180, g = S(sv, 'g', {});
        S(g, 'rect', { x: cx - 80, y: 60, width: 160, height: 330, rx: 22, fill: '#fff', stroke: '#ef9a9a', 'stroke-width': 3, filter: F.filt(sv, 'shadow', 3) });
        S(g, 'rect', { x: cx - 64, y: 326, width: 128, height: 40, rx: 6, fill: F.grad(sv, [['#d7a86e', 0], ['#a0703c', 1]]), stroke: '#6d4c2a', 'stroke-width': 2 }); S(g, 'path', { d: 'M' + (cx - 56) + ' 340 q30 -4 60 0 t50 0', stroke: 'rgba(110,70,30,.4)', 'stroke-width': 1.5, fill: 'none' });
        var tg = S(g, 'g', {}), tool, hl;
        if (it[0] === 'axe') { tool = axeG(tg, sv); hl = 'M-64 -142 L-6 -172 L-6 -124 Z'; }
        else if (it[0] === 'knife') { tool = knifeG(tg, sv); hl = 'M0 0 L-15 -122 L15 -122 Z'; }
        else if (it[0] === 'nail') { tool = nailG(tg, sv); hl = 'M0 0 L-9 -34 L9 -34 Z'; }
        else { tool = chiselG(tg, sv); hl = 'M0 0 L-12 -30 L12 -30 Z'; }
        var h = S(tool, 'path', { d: hl, fill: 'rgba(229,57,53,.35)', stroke: '#e53935', 'stroke-width': 3, 'stroke-linejoin': 'round' });
        F.text(g, cx, 98, it[1], { size: 24, fill: '#bf360c' });
        C.push({ g: g, tg: tg, h: h, cx: cx, kind: it[0], chips: fixedBurst(sv, 6, { cols: ['#d7a86e', '#a0703c'], rect: 1, w: 7, h: 4, v: 160, life: .6 }) });
      });
      var ban = tag(sv, 380, 440 - 14, 'همهٔ این‌ها گوه‌اند!', { size: 24, fill: '#b71c1c', stroke: '#ef9a9a' });
      return function (u) {
        C.forEach(function (c, i) {
          var a = seg(u, .2 + i * .5, .5); c.g.setAttribute('opacity', a.toFixed(2));
          var cyc = Math.max(0, u - 2.4 - i * .25) % 1.6, dip = cyc < .25 ? ease(cyc / .25) * 8 : cyc < .6 ? 8 : 8 * (1 - ease((cyc - .6) / .4));
          if (c.kind === 'axe') c.tg.setAttribute('transform', 'translate(' + (c.cx + 72) + ' ' + (268 + dip) + ') rotate(-90) scale(.92)');
          else if (c.kind === 'knife') c.tg.setAttribute('transform', 'translate(' + c.cx + ' ' + (322 + dip) + ') scale(.95)');
          else if (c.kind === 'nail') c.tg.setAttribute('transform', 'translate(' + c.cx + ' ' + (322 + dip * 1.5) + ') scale(1.2)');
          else c.tg.setAttribute('transform', 'translate(' + c.cx + ' ' + (322 + dip) + ') scale(1.15)');
          c.chips.set(u > 2.4 ? cyc - .22 : -1, c.cx - (c.kind === 'axe' ? 22 : 0), 330);
          op(c.h, seg(u, 3.4 + i * .4, .4) * (.65 + .35 * Math.sin(u * 4 + i)));
        });
        ban.show(seg(u, 5.4, .5));
      };
    },
    /* s8. گوه و چکش تنهٔ درخت را می‌شکافد */
    logSplit: function (sv) {
      var GY = 432, sky = outdoor(sv, GY, { g1: '#a5d6a7', g2: '#689f38', sx: 680, sy: 70 });
      for (var i = 0; i < 3; i++) { var tx = 60 + i * 90; S(sv, 'rect', { x: tx - 8, y: GY - 130, width: 16, height: 130, fill: '#6d4c41' }); S(sv, 'circle', { cx: tx, cy: GY - 150, r: 46 - i * 6, fill: ['#66bb6a', '#43a047', '#81c784'][i] }); }
      var lg = logG(sv, sv), wd = S(sv, 'g', {}); wedgeG(wd, sv, 44, 74);
      var man1 = person(sv, sv, { s: 1.2, dir: -1, shirt: '#c62828', pants: '#37474f', beard: '#3e2723', hair: '#212121' }), hm = S(sv, 'g', {}); hammerG(hm, sv);
      var bursts = [0, 1, 2, 3, 4].map(function (k) { return fixedBurst(sv, 9, { cols: ['#d7a86e', '#a0703c', '#efcf9a'], rect: 1, w: 8, h: 5, v: 230, spread: 2.6, life: .8, seed: k * 11 }); });
      var aL = arrow(sv, '#e53935', 6), aR = arrow(sv, '#e53935', 6), aD = arrow(sv, '#1e88e5', 6);
      var t1 = tag(sv, 240, 130, 'هر ضربه: گوه پایین‌تر می‌رود', { size: 19, fill: '#0d47a1', stroke: '#90caf9' }), t2 = tag(sv, 230, 190, 'دو طرف گوه چوب را باز می‌کند', { size: 19, fill: '#c62828', stroke: '#ef9a9a' });
      var LX = 330, HITS = [1.4, 2.8, 4.2, 5.6, 7.0];
      return function (u) {
        sky(u);
        var n = 0; HITS.forEach(function (h) { if (u >= h) n++; });
        var depth = Math.min(4, n) * 15 + (n >= 5 ? 10 : 0), last = n ? HITS[n - 1] : -9, kick = n ? Math.exp(-(u - last) * 18) : 0;
        var open = Math.max(0, n - 1) * .12 + (n >= 5 ? ease((u - 7.0) / .7) * .85 : 0);
        lg.set(LX, GY - 2, open, n >= 5 ? 14 : 10, n >= 5 ? lerp(1, .3, ease((u - 7.0) / .7)) : 1);
        var tipY = 314 + depth + kick * 4; tr(wd, LX, tipY); op(wd, n >= 5 ? 1 - seg(u, 7.2, .5) : 1);
        var cyc = u < .3 ? 0 : ((u - .3) % 1.4) / 1.4, raise = n >= 5 ? 1 - seg(u, 7.1, .8) : (cyc < .64 ? ease(cyc / .64) : cyc < .79 ? 1 - ease((cyc - .64) / .15) : 0);
        if (n >= 5) raise = 0;
        var topY = tipY - 80, hx = lerp(LX + 92, LX + 126, raise), hy = lerp(topY + 44, 238, raise), rot = lerp(-60, 40, raise);
        man1.set({ x: LX + 160, y: GY, lean: 14 - raise * 14, hands: [[hx, hy], [hx + 12, hy + 10]], t: u, strain: raise > .5 });
        tr(hm, hx, hy, 1, rot);
        bursts.forEach(function (b, k) { b.set(u - HITS[k], LX, k < 4 ? topY + 40 : GY - 60); });
        var aa = seg(u, 3, .4) * (n >= 5 ? 1 - seg(u, 7, .4) : 1); setArrow(aL, LX - 26, tipY - 30, LX - 80, tipY - 30); setArrow(aR, LX + 26, tipY - 30, LX + 80, tipY - 30); op(aL, aa); op(aR, aa);
        setArrow(aD, LX - 60, topY - 70, LX - 60, topY - 20); op(aD, seg(u, 1.4, .4) * (1 - seg(u, 4, .4)));
        t1.show(seg(u, 1.6, .5)); t2.show(seg(u, 3.2, .5));
      };
    },
    /* s9. درِ پیچ‌دار محکم بسته می‌شود؛ درِ بی‌پیچ شل است */
    bottleCap: function (sv) {
      skyRect(sv, '#e1f5fe', '#fffde7'); S(sv, 'rect', { y: 430, width: 760, height: 98, fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]) });
      var bA = S(sv, 'g', {}); bottleG(bA, sv, false); var cA = capG(bA, sv, '#1e88e5');
      var bB = S(sv, 'g', {}); bottleG(bB, sv, true); var cBw = S(sv, 'g', {}), cB = capG(cBw, sv, '#e53935');
      var ra = rotArrow(sv, '#1565c0', 4), cnt = tag(sv, 560, 120, '', { size: 21, fill: '#0d47a1', stroke: '#90caf9' });
      var t1 = tag(sv, 560, 60, 'پیچ‌دار: چند دور ← محکم', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' }), t2 = tag(sv, 200, 60, 'بی‌پیچ: زود شل می‌شود', { size: 20, fill: '#c62828', stroke: '#ef9a9a' });
      var spill = fixedBurst(sv, 14, { col: '#29b6f6', v: 200, spread: 1.4, ang: -Math.PI / 2 - .9, life: 1, r: 4 }), ok = check(sv, true), no = check(sv, false);
      return function (u) {
        /* درِ پیچ‌دار */
        var drop = ease((u - .3) / .8), turn = cl((u - 1.2) / 4.2) * 3, cy = -246 + drop * 22 + turn / 3 * 18;
        var shakeA = u > 6 && u < 7.6 ? Math.sin((u - 6) * 14) * 12 * (1 - (u - 6) / 1.6) : 0;
        bA.setAttribute('transform', 'translate(560 430) rotate(' + shakeA.toFixed(1) + ')'); cA.set(0, cy, turn * 360);
        var ac = u > 1.2 && u < 5.5; ra.set(560, 430 + cy - 17, 46, 13, -.4, -.4 + (u * 6 % 6.28) * .55 + 1.6); op(ra.el, ac ? 1 : 0);
        cnt.setText(FA(Math.min(3, Math.floor(turn + .001))) + ' دور'); cnt.show(u > 1.6 && u < 6 ? 1 : 0);
        F.pop(ok, 640, 170, seg(u, 7.6, .4)); t1.show(seg(u, 5.6, .5));
        /* درِ بی‌پیچ */
        var tilt = u > 3 ? Math.sin(cl((u - 3) / 2.4) * Math.PI * 2.5) * 22 * Math.min(1, (u - 3) * 2) : 0;
        bB.setAttribute('transform', 'translate(200 430) rotate(' + tilt.toFixed(1) + ')');
        var pop = u > 4.6 ? u - 4.6 : 0, r = tilt * Math.PI / 180;
        var bx = 200 + Math.sin(r) * 228, by = 430 - Math.cos(r) * 228;
        if (!pop) { cBw.setAttribute('transform', 'translate(' + P(200 + Math.sin(r) * 196, 430 - Math.cos(r) * 196) + ') rotate(' + tilt.toFixed(1) + ')'); cB.set(0, 0, 0); }
        else { var px = 200 + Math.sin(.38) * 196 - pop * 150, py = 430 - Math.cos(.38) * 196 - pop * 260 + pop * pop * 420; if (py > 420) py = 420; cBw.setAttribute('transform', 'translate(' + P(px, py) + ') rotate(' + (-pop * 540).toFixed(0) + ')'); }
        spill.set(pop ? pop - .05 : -1, bx, by); void by;
        F.pop(no, 110, 170, seg(u, 5.2, .4)); t2.show(seg(u, 5.2, .5));
      };
    },
    /* s9. کاغذ مثلثی دور مداد ← مارپیچ؛ پیچ = سطح شیب‌دارِ پیچیده */
    screwWrap: function (sv) {
      skyRect(sv, '#f3e5f5', '#fffde7');
      var PX0 = 160, R = 14, TOP = 120, BOT = 372, H = BOT - TOP, W = 330;
      var pc = pencilG(sv, sv, 290); tr(pc, PX0, (TOP + BOT) / 2 + 10);
      var band = S(sv, 'rect', { x: PX0 - R, y: TOP, width: R * 2, height: H, fill: F.grad(sv, [['#e0e0e0', 0], ['#fffde7', .45], ['#bdbdbd', 1]], { x2: 1, y2: 0 }), opacity: 0 });
      var back = S(sv, 'path', { stroke: 'rgba(229,57,53,.35)', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '4 4' }), front = S(sv, 'path', { stroke: '#e53935', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' });
      var tri = S(sv, 'path', { fill: F.grad(sv, [['#fffde7', 0], ['#fff59d', 1]]), stroke: '#bdbdbd', 'stroke-width': 2 }), hyp = S(sv, 'path', { stroke: '#e53935', 'stroke-width': 5, 'stroke-linecap': 'round' });
      var rl = tag(sv, 400, 200, 'لبهٔ شیب‌دار = سطح شیب‌دار', { size: 19, fill: '#c62828', stroke: '#ef9a9a' });
      var sc = screwG(sv, sv, 230, 18, { pitch: 30, col: '#8e24aa' }); var t2 = tag(sv, 470, 470, 'پیچ = سطح شیب‌دارِ پیچیده دور میله', { size: 20, fill: '#6a1b9a', stroke: '#ce93d8' });
      var arc = S(sv, 'path', { d: 'M230 250 Q340 170 450 250', stroke: '#8e24aa', 'stroke-width': 4, fill: 'none', 'stroke-dasharray': '8 6' }), arh = arrow(sv, '#8e24aa', 4);
      return function (u) {
        var w = ease((u - 1.6) / 5.6), l = w * W;
        function y(x) { return TOP + H * x / W; }
        var df = '', db = '', pf = null;
        for (var x = 0; x <= l + .01; x += 2.5) { var ph = x / R, X = PX0 + R * Math.cos(ph), Y = y(x), f = Math.sin(ph) > 0; if (f !== pf) { if (f) df += ' M' + P(X, Y); else db += ' M' + P(X, Y); } else { if (f) df += ' L' + P(X, Y); else db += ' L' + P(X, Y); } pf = f; }
        front.setAttribute('d', df); back.setAttribute('d', db); op(band, Math.min(.95, w * 6));
        var tx = PX0 + R, rem = W - l;
        tri.setAttribute('d', rem > .5 ? 'M' + P(tx, y(l)) + ' L' + P(tx, BOT) + ' L' + P(tx + rem, BOT) + ' Z' : ''); hyp.setAttribute('d', rem > .5 ? 'M' + P(tx, y(l)) + ' L' + P(tx + rem, BOT) : '');
        rl.show(seg(u, .4, .5) * (1 - seg(u, 2.4, .4)), 140 + 250, 230);
        var sa = seg(u, 7.4, .7); sc.set(580, 150 + (1 - sa) * 30, u * .6); op(sc.g, sa); t2.show(seg(u, 8, .5));
        op(arc, seg(u, 7.6, .5)); setArrow(arh, 430, 236, 452, 252); op(arh, seg(u, 7.6, .5));
      };
    },
    /* s10. ساختمان بلند: سطح شیب‌دار نمی‌رسد؛ قرقره می‌رساند */
    cranePulley: function (sv) {
      var GY = 432, sky = outdoor(sv, GY, { sx: 80, sy: 64 });
      building(sv, sv, 450, GY, 5, 62, 230); var cr = craneG(sv, GY, { mx: 726, top: 40, j0: 330 });
      var plank = S(sv, 'g', {}); plankG(plank, sv, 345, 12); var ang = Math.atan2(-62, 330);
      var ghost = S(sv, 'path', { d: 'M450 120 L' + P(450 - 2000, 120 + 2000 * 62 / 330), stroke: '#e53935', 'stroke-width': 5, 'stroke-dasharray': '12 9', fill: 'none' });
      var t1 = tag(sv, 260, 300, 'تا طبقهٔ اوّل: سطح شیب‌دار ✔', { size: 18, fill: '#2e7d32', stroke: '#a5d6a7' }), t2 = tag(sv, 220, 160, 'تا بالای ساختمان؟ راه خیلی بلند! ✗', { size: 18, fill: '#c62828', stroke: '#ef9a9a' }), t3 = tag(sv, 230, 100, 'قرقره بار را بالا می‌برد ✔', { size: 20, fill: '#0d47a1', stroke: '#90caf9' });
      var ok = check(sv, true);
      return function (u) {
        sky(u);
        var pa = seg(u, .4, 1); plank.setAttribute('transform', 'translate(' + P(120 - (1 - pa) * 300, GY + 2) + ') rotate(' + (ang * 57.3).toFixed(2) + ')'); op(plank, pa);
        t1.show(seg(u, 1.2, .5) * (1 - seg(u, 6, .4)));
        var gd = seg(u, 3.4, 1.2); ghost.setAttribute('stroke-dashoffset', 0); ghost.setAttribute('stroke-dasharray', '12 9'); op(ghost, gd * (1 - seg(u, 6.2, .5)));
        var len = 650 * gd; ghost.setAttribute('d', 'M450 120 L' + P(450 - len * Math.cos(ang), 120 - len * Math.sin(ang)));
        t2.show(seg(u, 4, .5) * (1 - seg(u, 6.2, .4)));
        var q = cl((u - 6.4) / 6), tx = 390 + 175 * seg(q, .45, .25), hy = q < .45 ? lerp(GY - 30, 70, ease(q / .42)) : q < .7 ? 70 : lerp(70, 90, ease((q - .7) / .2));
        cr.set(tx, u < 6.4 ? GY - 30 : hy, 1);
        t3.show(seg(u, 7, .5)); F.pop(ok, 565, 60 + 0, seg(u, 12, .4) * 0 + seg(u, 11.6, .4));
      };
    },
    /* s10. طناب را پایین می‌کشیم، پرچم بالا می‌رود */
    flagPulley: function (sv) {
      var GY = 440, sky = outdoor(sv, GY, { sx: 660, sy: 80, g1: '#cfd8dc', g2: '#90a4ae' });
      var PX = 330, TOPY = 60, R = 12;
      S(sv, 'path', { d: 'M' + (PX - 30) + ' ' + GY + ' h60 l-10 -16 h-40 Z', fill: '#78909c' }); S(sv, 'rect', { x: PX - 5, y: TOPY - 6, width: 10, height: GY - TOPY - 10, fill: F.grad(sv, [['#eceff1', 0], ['#90a4ae', 1]], { x2: 1, y2: 0 }) }); S(sv, 'circle', { cx: PX, cy: TOPY - 12, r: 8, fill: '#fdd835', stroke: '#f57f17', 'stroke-width': 2 });
      var rope = S(sv, 'path', { stroke: '#5d4037', 'stroke-width': 4, fill: 'none' }), pw = wheelG(sv, sv, R, { spokes: 4, c1: '#e0e0e0', c2: '#757575' });
      var marks = []; for (var i = 0; i < 14; i++) marks.push(S(sv, 'circle', { r: 2.6, fill: '#4e342e' }));
      var fl = flagG(sv, sv, 110, 70), clip = S(sv, 'rect', { width: 6, height: 74, fill: '#455a64' });
      var kid = person(sv, sv, { s: .95, dir: 1, kid: 1, shirt: '#1565c0', pants: '#37474f', hair: '#3e2723' });
      var aD = arrow(sv, '#d32f2f', 6), aU = arrow(sv, '#2e7d32', 6);
      var t1 = tag(sv, 170, 250, 'رو به پایین می‌کشیم', { size: 19, fill: '#c62828', stroke: '#ef9a9a' }), t2 = tag(sv, 560, 230, 'پرچم بالا می‌رود', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), t3 = tag(sv, 380, 30 + 10, 'قرقره جهت نیرو را عوض می‌کند', { size: 20, fill: '#0d47a1', stroke: '#90caf9' });
      var L0 = 330, FT0 = 360, travel = 280;
      return function (u) {
        sky(u);
        var d = travel * ease((u - .6) / 6.4), ft = FT0 - d, lx = PX - R, rx = PX + R;
        rope.setAttribute('d', 'M' + P(lx, GY - 30) + ' L' + P(lx, TOPY) + ' A' + R + ' ' + R + ' 0 0 1 ' + P(rx, TOPY) + ' L' + P(rx, GY - 30));
        pw.set(PX, TOPY, d / R * 57.3);
        marks.forEach(function (m, i) { var p = ((i / 14) * 760 + d * 1) % 760, x, y; if (p < 370) { x = lx; y = TOPY + 370 - p; } else if (p < 390) { x = PX; y = TOPY - R; } else { x = rx; y = TOPY + (p - 390); } m.setAttribute('cx', x.toFixed(1)); m.setAttribute('cy', y.toFixed(1)); op(m, y > TOPY - R - 1 && y < GY - 30 ? 1 : 0); });
        fl.g.setAttribute('transform', 'translate(' + P(rx + 4, ft) + ')'); fl.set(u, 1); tr(clip, rx - 1, ft - 2);
        var mv = u > .6 && u < 7, cyc = (Math.max(0, u - .6) * travel / 6.4 / 70) % 2, hA = cyc < 1 ? 318 + cyc * 70 : 388 - (cyc - 1) * 70, hB = cyc < 1 ? 388 - cyc * 70 : 318 + (cyc - 1) * 70;
        if (!mv) { hA = 330; hB = 368; }
        kid.set({ x: lx - 50, y: GY, lean: 4, hands: [[lx, hA], [lx, hB]], t: u, look: -14 });
        setArrow(aD, lx - 110, 270, lx - 110, 330); op(aD, seg(u, 1, .4) * (mv ? 1 : .3)); setArrow(aU, rx + 160, ft + 120, rx + 160, ft + 60); op(aU, seg(u, 1.4, .4) * (mv ? 1 : .3));
        t1.show(seg(u, 1.2, .5)); t2.show(seg(u, 1.8, .5), Math.max(110, ft + 150)); t3.show(seg(u, 5, .5));
      };
    },
    /* s11. چرخ و محور: چرخاندن دسته، طناب دور محور، سطل از چاه بالا می‌آید */
    windlass: function (sv) {
      var GY = 440, sky = outdoor(sv, GY, { sx: 90, sy: 70, g1: '#c5e1a5', g2: '#8bc34a' });
      var CX = 320, CY = 230;
      S(sv, 'ellipse', { cx: CX - 30, cy: 330, rx: 124, ry: 26, fill: '#455a64' }); S(sv, 'ellipse', { cx: CX - 30, cy: 334, rx: 108, ry: 20, fill: F.grad(sv, [['#0277bd', 0], ['#01579b', 1]]) });
      var wl = windlassG(sv, CX, CY, { WR: 52, gy: GY });
      var wcid = F.id('wl'), wcp = S(F.defs(sv), 'clipPath', { id: wcid }); S(wcp, 'rect', { x: 0, y: 0, width: 760, height: GY - 6 });
      var inWell = S(sv, 'g', { 'clip-path': 'url(#' + wcid + ')' }), rope = S(inWell, 'path', { stroke: '#a1887f', 'stroke-width': 4, fill: 'none' }), bucket = S(inWell, 'g', {});
      S(bucket, 'path', { d: 'M-26 0 L26 0 L20 44 L-20 44 Z', fill: F.grad(sv, [['#90a4ae', 0], ['#546e7a', 1]], { x2: 1, y2: 0 }), stroke: '#37474f', 'stroke-width': 2 }); S(bucket, 'path', { d: 'M-26 0 Q0 -26 26 0', stroke: '#37474f', 'stroke-width': 3, fill: 'none' }); S(bucket, 'ellipse', { cx: 0, cy: 3, rx: 24, ry: 5, fill: '#4fc3f7' });
      var drips = fixedBurst(inWell, 8, { col: '#29b6f6', v: 40, spread: .6, ang: Math.PI / 2, life: .8, r: 3, g: 500 });
      var wall = S(sv, 'path', { d: 'M' + (CX - 154) + ' 330 Q' + (CX - 30) + ' 362 ' + (CX + 94) + ' 330 V' + GY + ' H' + (CX - 154) + ' Z', fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]), stroke: '#5d4037', 'stroke-width': 3 });
      for (var r = 0; r < 4; r++) for (var c = 0; c < 7; c++) S(sv, 'path', { d: 'M' + (CX - 150 + c * 36 + (r % 2) * 18) + ' ' + (350 + r * 22) + ' h30', stroke: 'rgba(80,50,30,.4)', 'stroke-width': 2 });
      void wall;
      var man1 = person(sv, sv, { s: 1.35, dir: -1, shirt: '#00695c', pants: '#3e2723', beard: '#4e342e', hair: '#3e2723' });
      var l1 = tag(sv, 470, 120, 'چرخ', { size: 22, fill: '#e65100', stroke: '#ffcc80' }), l2 = tag(sv, 230, 150, 'محور', { size: 22, fill: '#4e342e', stroke: '#bcaaa4' }), ln1 = arrow(sv, '#e65100', 3), ln2 = arrow(sv, '#4e342e', 3);
      var rise = 200;
      return function (u) {
        sky(u);
        var k = ease((u - .3) / 5.2), lift = k * rise, a = lift / wl.R * 57.3, h = wl.set(a, lift / 3);
        var by = 300 + rise - lift, bx = wl.drumX + 20;
        rope.setAttribute('d', 'M' + P(bx, CY + 22) + ' L' + P(bx, by - 13)); tr(bucket, bx, by);
        bucket.setAttribute('opacity', 1); drips.set(u > 3 ? ((u - 3) % .8) : -1, bx, by + 44);
        man1.set({ x: h[0] + 58, y: GY, lean: 8, hands: [[h[0], h[1]], [h[0] + 6, h[1] + 6]], t: u, strain: true });
        l1.show(seg(u, .6, .5)); l2.show(seg(u, 1.4, .5)); setArrow(ln1, 460, 140, 420, 190); op(ln1, seg(u, .8, .4)); setArrow(ln2, 230, 172, 240, 210); op(ln2, seg(u, 1.6, .4));
      };
    },
    /* s11. فرمان، پیچ‌گوشتی، شیر آب، مدادتراش */
    wheelUses: function (sv) {
      skyRect(sv, '#fff3e0', '#fffde7');
      var K2 = [['steer', 'فرمان ماشین'], ['sd', 'پیچ‌گوشتی'], ['tap', 'دستهٔ شیر آب'], ['sharp', 'مدادتراش']], C = [];
      K2.forEach(function (it, i) {
        var cx = 655 - i * 183, g = S(sv, 'g', {});
        S(g, 'rect', { x: cx - 84, y: 60, width: 168, height: 330, rx: 22, fill: '#fff', stroke: '#ffb74d', 'stroke-width': 3, filter: F.filt(sv, 'shadow', 3) });
        F.text(g, cx, 370, it[1], { size: 19, fill: '#e65100' });
        var o = { g: g, cx: cx, k: it[0], ra: rotArrow(g, '#fb8c00', 4) }, obj;
        if (it[0] === 'steer') { obj = steeringG(g, sv); tr(obj.g, cx, 210, 1.05); }
        else if (it[0] === 'sd') { obj = screwdriverG(g, sv); tr(obj.g, cx, 180, 1.05); S(g, 'rect', { x: cx - 50, y: 304, width: 100, height: 26, rx: 4, fill: '#d7a86e', stroke: '#8d6e63', 'stroke-width': 2 }); }
        else if (it[0] === 'tap') { obj = faucetG(g, sv); tr(obj.g, cx - 10, 180, 1.2); o.water = S(g, 'path', { stroke: '#29b6f6', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', opacity: .85 }); }
        else { obj = sharpenerG(g, sv); tr(obj.g, cx, 210, 1.1); o.shav = fixedBurst(g, 6, { cols: ['#ffe0b2', '#f57f17'], rect: 1, w: 6, h: 3, v: 70, ang: Math.PI / 2, spread: 1.2, life: 1, g: 200 }); }
        o.obj = obj; C.push(o);
      });
      var ban = tag(sv, 380, 30 + 6, 'چرخ بزرگ را می‌چرخانیم ← محور با نیروی بیشتر می‌چرخد', { size: 18, fill: '#bf360c', stroke: '#ffcc80' });
      return function (u) {
        C.forEach(function (o, i) {
          var a = seg(u, .3 + i * 1.4, .5), sp = Math.max(0, u - .3 - i * 1.4), ang = sp * 90;
          o.g.setAttribute('opacity', a.toFixed(2)); o.g.setAttribute('transform', 'translate(0 ' + ((1 - a) * 24).toFixed(1) + ')');
          if (o.k === 'steer') { o.obj.set(Math.sin(sp * 1.2) * 70); o.ra.set(o.cx, 210, 78, 78, -2.4, -0.8 + Math.sin(sp * 1.2) * .3); }
          else if (o.k === 'sd') { o.obj.set(ang * 2); o.ra.set(o.cx, 172, 40, 10, .3, 2.9); }
          else if (o.k === 'tap') { var open = cl(sp / 2); o.obj.set(open * 180); o.ra.set(o.cx - 10, 130, 46, 14, .4, 2.8); var x0 = o.cx - 10 + 48 * 1.2 + 6, y0 = 180 + 34 * 1.2; o.water.setAttribute('d', open > .15 ? 'M' + P(x0 - 10, y0) + ' Q' + P(x0 - 10 + Math.sin(u * 9) * 2, y0 + 50) + ' ' + P(x0 - 10, y0 + 100 * open) : ''); }
          else { o.obj.set(ang * 1.5); o.ra.set(o.cx, 210, 62, 62, -2.6, -1.2); o.shav.set(sp > .5 ? (sp % 1) : -1, o.cx - 33, 264); }
          op(o.ra.el, a);
        });
        ban.show(seg(u, 6.6, .5));
      };
    },
    /* s12. شش ماشین ساده */
    sixMachines: function (sv) {
      skyRect(sv, '#e8eaf6', '#fffde7'); var st = sparkles(sv, 12, [20, 20, 720, 420], '#ffd54f');
      var kinds = ['ramp', 'wedge', 'screw', 'wheel', 'pulley', 'lever'], XY = [[630, 170], [380, 170], [130, 170], [630, 350], [380, 350], [130, 350]];
      var cards = kinds.map(function (k) { return machineCard(sv, sv, k, 190, 160); });
      var ban = tag(sv, 380, 50, 'این شش وسیله: ماشین‌های ساده', { size: 24, fill: '#283593', stroke: '#9fa8da' });
      return function (u) {
        twinkleAll(st, u, .7);
        cards.forEach(function (c, i) { F.pop(c.g, XY[i][0], XY[i][1] + Math.sin(u * 1.5 + i) * 4, seg(u, 1.1 + i * 1.05, .5)); c.set(u); });
        ban.show(seg(u, 7.6, .6));
      };
    },
    /* s13. جشن پایان درس */
    celebrate: function (sv) {
      skyRect(sv, '#fff8e1', '#e3f2fd');
      var conf = []; for (var i = 0; i < 46; i++) conf.push({ e: S(sv, 'rect', { x: -5, y: -3, width: 10, height: 6, rx: 1.5, fill: COL[i % COL.length] }), x: (i * 97) % 760, sp: 50 + (i * 37) % 70, ph: i * .37 });
      var trophy = S(sv, 'g', {}); S(trophy, 'path', { d: 'M-50 -70 H50 Q50 0 0 14 Q-50 0 -50 -70 Z', fill: F.grad(sv, [['#fff59d', 0], ['#fbc02d', .6], ['#f57f17', 1]]), stroke: '#e65100', 'stroke-width': 3 });
      S(trophy, 'path', { d: 'M-50 -60 Q-82 -58 -74 -28 Q-66 -8 -40 -14 M50 -60 Q82 -58 74 -28 Q66 -8 40 -14', stroke: '#f9a825', 'stroke-width': 8, fill: 'none' }); S(trophy, 'rect', { x: -10, y: 12, width: 20, height: 30, fill: '#f9a825' }); S(trophy, 'rect', { x: -40, y: 40, width: 80, height: 18, rx: 4, fill: '#6d4c41' });
      F.star(trophy, 0, -36, 20, '#fff');
      var kinds = ['ramp', 'wedge', 'screw', 'wheel', 'pulley', 'lever'], ic = kinds.map(function (k) { var g = S(sv, 'g', {}); S(g, 'circle', { r: 50, fill: '#fff', stroke: MCOL[k], 'stroke-width': 4, filter: F.filt(sv, 'shadow', 3) }); var m = machineIcon(g, sv, k); m.g.setAttribute('transform', 'scale(.62)'); return { g: g, m: m }; });
      var k1 = boy(sv, 92, 300, { s: .8, shirt: '#e53935' }), k2 = boy(sv, 668, 300, { s: .8, shirt: '#1e88e5', flip: 1, ph: .6 });
      var ttl = tag(sv, 380, 60, 'آفرین! شش ماشین ساده را شناختی', { size: 24, fill: '#2e7d32', stroke: '#a5d6a7' }), st = sparkles(sv, 14, [40, 40, 680, 380], '#fff59d');
      return function (u) {
        conf.forEach(function (c) { var y = ((u * c.sp + c.ph * 140) % 600) - 40; tr(c.e, c.x + Math.sin(u * 2 + c.ph) * 20, y, 1, u * 160 + c.ph * 100); });
        F.pop(trophy, 380, 270, seg(u, .2, .7), 1.1);
        ic.forEach(function (o, i) { var a = u * .5 + i * Math.PI / 3, p = seg(u, .6 + i * .2, .5); F.pop(o.g, 380 + Math.cos(a) * 178, 268 + Math.sin(a) * 128, p, .82); o.m.set(u); });
        [k1, k2].forEach(function (k, i) { var w = Math.sin(u * 7 + i * 2) * 18; k.set(u, { jump: 1, arm: 150 + w, arm2: -150 - w, talk: true }); });
        ttl.show(seg(u, .5, .6)); twinkleAll(st, u, .9);
      };
    }
  };

  /* ═════════════ بازی‌ها و آزمایشگاه‌ها ═════════════ */
  function clear(sv) { while (sv.firstChild) sv.removeChild(sv.firstChild); }
  function table(root, G, head, rows) {
    var t = G.el('table', 'ol-tbl', root), h = '<thead><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) { h += '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; });
    t.innerHTML = h + '</tbody>'; t.style.margin = '8px auto'; t.style.maxWidth = '100%';
    return { set: function (r, c, v) { var td = t.querySelectorAll('tbody tr')[r].children[c]; td.textContent = v; td.style.background = '#e8f5e9'; td.style.fontWeight = '900'; } };
  }
  function para(root, G, h) { return G.el('p', 'ol-p', root, h); }
  /* زاویهٔ کشیدن دورِ یک مرکز (برای چرخاندن با انگشت): onTurn(دلتا به دور؛ ساعت‌گرد +) */
  function turnDrag(sv, el, cx, cy, onTurn, sx) {
    var last = null; sx = sx || 1;
    dragOn(sv, el, { start: function (p) { last = Math.atan2(p.y - cy(), (p.x - cx()) * sx); }, move: function (p) { var a = Math.atan2(p.y - cy(), (p.x - cx()) * sx), d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; onTurn(d / (2 * Math.PI)); }, end: function () { last = null; } });
  }

  /* ۱. آزمایشگاه کش و سطح شیب‌دار (صفحهٔ ۷۱) */
  function rampGame(root, G) {
    root.innerHTML = ''; var M = 0, ph = 0, L = 9, pos = 0, fin = false, lastCm = 0, rig;
    para(root, G, '<b>کاوشگری صفحهٔ ۷۱:</b> دکمه را <b>نگه دار</b> تا کیسهٔ کتاب‌ها <b>آرام و یکنواخت</b> بالا برود. بعد طول کش را از روی متر بخوان و در جدول بنویس.');
    var sv = sim(root, G, 760, 470, 'آزمایشگاه کش لاستیکی و سطح شیب‌دار', 700);
    var tb = table(root, G, ['روش بالا بردن', 'طول کش (سانتی‌متر)'], [['۱. مستقیم تا ارتفاع ۲۰ سانتی‌متر', '؟'], ['۲. روی سطح شیب‌دار تا همان ارتفاع', '؟']]);
    var ctl = row(root, G), hb = holdBtn(ctl, G, '⬆️ نگه دار و بالا ببر', 'big green'), msg = msgBox(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var LV = bandLen(1), LR = bandLen(needF(20, 60)), hint;
    function scene() {
      clear(sv); classroom(sv, 420);
      rig = ph ? rampRig(sv, { x0: 70, gy: 420, len: 60 }) : liftRig(sv, { x: 420, gy: 420 });
      hint = tag(sv, 200, 60, ph ? 'مرحلهٔ ۲: روی سطح شیب‌دار' : 'مرحلهٔ ۱: مستقیم بالا', { size: 21, fill: ph ? '#00695c' : '#4527a0', stroke: ph ? '#80cbc4' : '#b39ddb' }); hint.show(1);
      L = 9; pos = 0; fin = false; lastCm = 0; hb.el.disabled = false; say(msg, true, ph ? 'حالا کیسه را پایین سطح شیب‌دار گذاشتیم. دکمه را نگه دار.' : 'دکمه را نگه دار تا کیسه به خط سبز برسد.');
    }
    function finish() {
      fin = true; hb.el.disabled = true; hb.down = false; snd('ding');
      var q = ph ? { id: 'ramp-slope', q: 'متر را نگاه کن: روی سطح شیب‌دار طول کش چقدر است؟', opts: ['حدود ۱۵ سانتی‌متر', '۲۰ سانتی‌متر', '۲۵ سانتی‌متر'], why: 'کش کمتر کشیده شده؛ یعنی بالا بردن جسم روی سطح شیب‌دار به نیروی کمتری نیاز دارد.' } : { id: 'ramp-up', q: 'متر را نگاه کن: وقتی مستقیم بالا بردی، طول کش چند سانتی‌متر است؟', opts: ['۲۰ سانتی‌متر', '۱۵ سانتی‌متر', '۱۰ سانتی‌متر'], why: 'کش بیشتر کشیده شده؛ یعنی بالا بردن مستقیم جسم نیروی بیشتری می‌خواهد.' };
      say(msg, true, 'رسید! حالا عدد روی متر را بخوان.');
      ask(qa, G, q, function (ok) {
        if (!ok) M++; tb.set(ph, 1, cmFa(ph ? LR : LV));
        if (!ph) { btn(qa, G, 'مرحلهٔ بعد: روی سطح شیب‌دار ⬅', function () { qa.innerHTML = ''; ph = 1; scene(); }); return; }
        asks(qa, G, [
          { id: 'ramp-less', q: 'در کدام روش کش کمتر کشیده شد؟', opts: ['روی سطح شیب‌دار', 'بالا بردن مستقیم', 'هر دو یکسان'], why: 'درست! ۱۵ کمتر از ۲۰ است.' },
          { id: 'ramp-force', q: 'کش کمتر کشیده شد؛ یعنی…', opts: ['روی سطح شیب‌دار نیروی کمتری لازم است', 'روی سطح شیب‌دار نیروی بیشتری لازم است', 'نیرو هیچ فرقی نکرد'], why: 'آفرین! سطح شیب‌دار نیروی لازم را کم می‌کند.' },
          { id: 'ramp-path', q: 'در عوض، روی سطح شیب‌دار کیسه چه راهی رفت؟', opts: ['راه طولانی‌تر', 'راه کوتاه‌تر', 'همان راه'], why: 'درست! نیرو کمتر، امّا راه بلندتر.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, function () { rampGame(root, G); }); });
      });
    }
    scene();
    tick(sv, function (t, dt) {
      if (hb.down && !fin) {
        var tgt = ph ? LR : LV;
        if (L < tgt - .01) L = Math.min(tgt, L + 12 * dt); else pos = Math.min(ph ? 38 : 20, pos + (ph ? 7 : 4) * dt);
        var cm = Math.floor(pos / 2); if (cm !== lastCm) { lastCm = cm; snd('tick', 1 + pos / 40); }
        if (pos >= (ph ? 38 : 20)) finish();
      }
      if (ph) rig.set({ h: 20, s: pos, L: L, t: t, tape: fin }); else rig.set({ y: pos, L: L, t: t, tape: fin, target: 20 });
    });
  }

  /* ۲. ارتفاع سطح شیب‌دار و طول کش (صفحهٔ ۷۲) */
  function heightGame(root, G) {
    root.innerHTML = ''; var M = 0, done2 = {}, run = -1, rt = 0, h = 20, rig, BAR = {};
    para(root, G, '<b>آزمایش صفحهٔ ۷۲:</b> ارتفاع سطح شیب‌دار را عوض کن و هر بار «آزمایش کن» را بزن. دست‌کم <b>سه ارتفاع مختلف</b> را امتحان کن و نمودار را نگاه کن.');
    var sv = sim(root, G, 760, 450, 'سطح شیب‌دار با ارتفاع قابل تغییر و نمودار طول کش', 700);
    classroom(sv, 430); rig = rampRig(sv, { x0: 40, gy: 430, len: 60, px: 4, ks: 1.1 });
    var ch = S(sv, 'g', {}); S(ch, 'rect', { x: 490, y: 40, width: 260, height: 330, rx: 18, fill: 'rgba(255,255,255,.94)', stroke: '#bcaaa4', 'stroke-width': 3 });
    F.text(ch, 620, 70, 'طول کش (سانتی‌متر)', { size: 16, fill: '#4e342e' }); S(ch, 'path', { d: 'M505 330 H738', stroke: '#8d6e63', 'stroke-width': 2 });
    var refY = 330 - (bandLen(1) - 8) * 20; S(ch, 'path', { d: 'M505 ' + refY + ' H738', stroke: '#5e35b1', 'stroke-width': 2, 'stroke-dasharray': '6 5' }); F.text(ch, 735, refY - 6, 'مستقیم: ۲۰', { size: 13, fill: '#5e35b1', anchor: 'start' });
    [5, 10, 15, 20, 25, 30, 35].forEach(function (v, i) { var x = 512 + i * 32; F.text(ch, x + 12, 350, FA(v), { size: 13, fill: '#5d4037' }); BAR[v] = { b: S(ch, 'rect', { x: x, y: 330, width: 24, height: 0, rx: 5, fill: F.grad(sv, [['#ffcc80', 0], ['#ef6c00', 1]]), stroke: '#e65100', 'stroke-width': 1.5 }), t: F.text(ch, x + 12, 326, '', { size: 12, fill: '#3e2723' }), v: 0, g: 0 }; });
    F.text(ch, 620, 366, 'ارتفاع (سانتی‌متر)', { size: 13, fill: '#5d4037' });
    var c1 = row(root, G), sl = slider(c1, G, { label: 'ارتفاع سطح شیب‌دار', min: 5, max: 35, step: 5, value: 20, fmt: function (v) { return FA(v) + ' سانتی‌متر'; }, on: function (v) { if (run < 0) h = v; } });
    var go = mkBtn(c1, G, '▶ آزمایش کن', function () { if (run >= 0) return; run = h; rt = 0; go.disabled = true; sl.disabled = true; snd('pop'); }, 'green');
    var msg = msgBox(root, G), qa = G.el('div', '', root), w = G.el('div', '', root), asked = false, hNow = 20;
    tick(sv, function (t, dt) {
      var L = 9, s = 0;
      hNow += (h - hNow) * Math.min(1, dt * 6);
      if (run >= 0) {
        rt += dt; var Lt = bandLen(needF(run, 60));
        L = lerp(9, Lt, ease((rt - .2) / .6)); s = 32 * ease((rt - .8) / 1.8);
        if (rt > 2.8 && !BAR[run].g) {
          BAR[run].g = 1; BAR[run].v = Lt; done2[run] = 1; snd('ding');
          var n = Object.keys(done2).length; say(msg, true, 'ارتفاع ' + FA(run) + ' سانتی‌متر ← طول کش ' + cmFa(Lt) + ' سانتی‌متر. ' + (n < 3 ? 'یک ارتفاع دیگر را امتحان کن.' : 'نمودار را نگاه کن!'));
        }
        if (rt > 3.6) { run = -1; go.disabled = false; sl.disabled = false; if (Object.keys(done2).length >= 3 && !asked) quiz(); }
      }
      rig.set({ h: hNow, s: s, L: L, t: t, tape: run >= 0 && rt > 1 });
      Object.keys(BAR).forEach(function (k) { var o = BAR[k]; if (!o.v) return; o.g = Math.min(1, o.g + dt * 2); var hh = (o.v - 8) * 20 * ease(o.g); o.b.setAttribute('y', (330 - hh).toFixed(1)); o.b.setAttribute('height', hh.toFixed(1)); o.t.setAttribute('y', (324 - hh).toFixed(1)); o.t.textContent = cmFa(o.v); });
    });
    function quiz() {
      asked = true;
      asks(qa, G, [
        { id: 'h-more', q: 'هر چه ارتفاع سطح شیب‌دار بیشتر شود، کش…', opts: ['بیشتر کشیده می‌شود', 'کمتر کشیده می‌شود', 'تغییری نمی‌کند'], why: 'درست! شیب تندتر ← نیروی بیشتر.' },
        { id: 'h-best', q: 'برای بالا بردن یک بشکهٔ سنگین روی کامیون، کدام تخته بهتر است؟', opts: ['تختهٔ بلند با شیب ملایم', 'تختهٔ کوتاه با شیب تند', 'فرقی ندارد'], why: 'آفرین! شیب ملایم نیروی کمتری می‌خواهد؛ فقط راه بلندتر است.' },
        { id: 'h-ref', q: 'کش در کدام حالت از همه بیشتر کشیده شد؟', opts: ['بالا بردن مستقیم', 'شیب ملایم', 'شیب متوسط'], why: 'درست! بالا بردن مستقیم مثل تندترین شیب است.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 3, 3); again(w, G, function () { heightGame(root, G); }); });
    }
  }

  /* ۳. سطح شیب‌دار در زندگی: کامیون در کوهستان + دسته‌بندی (صفحهٔ ۷۳) */
  function rampsGame(root, G) {
    root.innerHTML = ''; var M = 0, n = 0, run = null, solved = false;
    para(root, G, '<b>بخش اوّل:</b> کامیون باید از کوه بالا برود. تعداد پیچ‌های جاده را انتخاب کن و «حرکت» را بزن. زور کامیون محدود است!');
    var sv = sim(root, G, 760, 440, 'کوه، جادهٔ پیچ‌درپیچ و کامیون', 700);
    var ANG = [52, 33, 24, 19, 15], POW = .5, road, roadW, pts = [], lens = [], tot = 0, truck, meterNeed, flag, smoke = liveBurst(sv);
    function mtnX(y, side) { var k = (420 - y) * (150 / 270); return side < 0 ? 150 + k : 610 - k; }
    function build() {
      clear(sv); outdoor(sv, 420, { sx: 690, sy: 70 })(0);
      S(sv, 'path', { d: 'M110 420 L300 150 L460 150 L650 420 Z', fill: F.grad(sv, [['#9ccc65', 0], ['#558b2f', 1]]), stroke: '#33691e', 'stroke-width': 3 });
      S(sv, 'path', { d: 'M300 150 L460 150 L440 170 L320 170 Z', fill: '#7cb342' });
      flag = S(sv, 'g', {}); S(flag, 'path', { d: 'M0 0 V-46', stroke: '#5d4037', 'stroke-width': 3 }); S(flag, 'path', { d: 'M0 -46 L30 -38 L0 -30 Z', fill: '#e53935' }); tr(flag, 380, 152);
      pts = []; var k = n + 1;
      if (n === 0) pts = [[380, 418], [380, 156]];
      else for (var i = 0; i <= k; i++) { var y = 418 - (262 * i / k); pts.push(i === 0 ? [380, 418] : i === k ? [380, 156] : [mtnX(y, i % 2 ? 1 : -1) + (i % 2 ? -30 : 30), y]); }
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + P(p[0], p[1]); }).join(' ');
      road = S(sv, 'path', { d: d, stroke: '#616161', 'stroke-width': 14, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); roadW = S(sv, 'path', { d: d, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '8 8', fill: 'none' });
      lens = []; tot = 0; for (var j = 0; j < pts.length - 1; j++) { var L = Math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1]); lens.push(L); tot += L; }
      truck = S(sv, 'g', {}); S(truck, 'rect', { x: -22, y: -20, width: 30, height: 16, rx: 2, fill: '#1e88e5', stroke: '#0d47a1', 'stroke-width': 1.5 }); S(truck, 'path', { d: 'M8 -4 V-18 H16 L22 -10 V-4 Z', fill: '#fdd835', stroke: '#f57f17', 'stroke-width': 1.5 }); S(truck, 'rect', { x: 12, y: -16, width: 6, height: 5, fill: '#b3e5fc' });
      truck.wh = [S(truck, 'circle', { cx: -14, cy: -3, r: 5, fill: '#212121' }), S(truck, 'circle', { cx: 14, cy: -3, r: 5, fill: '#212121' })];
      var mg = S(sv, 'g', {}); S(mg, 'rect', { x: 20, y: 70, width: 70, height: 280, rx: 12, fill: 'rgba(255,255,255,.9)', stroke: '#90a4ae', 'stroke-width': 2 });
      F.text(mg, 55, 92, 'نیروی لازم', { size: 13, fill: '#37474f' }); S(mg, 'rect', { x: 42, y: 110, width: 26, height: 220, rx: 6, fill: '#eceff1', stroke: '#b0bec5' });
      var need = cl((Math.sin(ANG[n] * Math.PI / 180) + .05 * Math.cos(ANG[n] * Math.PI / 180))), hh = 220 * need;
      meterNeed = S(mg, 'rect', { x: 42, y: 330 - hh, width: 26, height: hh, rx: 6, fill: need > POW ? '#e53935' : '#43a047' });
      var py = 330 - 220 * POW; S(mg, 'path', { d: 'M34 ' + py + ' H76', stroke: '#ff6f00', 'stroke-width': 3, 'stroke-dasharray': '5 3' }); S(mg, 'rect', { x: 80, y: py - 13, width: 82, height: 26, rx: 13, fill: '#fff3e0', stroke: '#ff6f00', 'stroke-width': 2 }); F.text(mg, 121, py + 5, 'زور کامیون', { size: 14, fill: '#e65100' });
      F.text(sv, 150, 50, 'پیچ‌ها: ' + FA(n), { size: 20, fill: '#1b5e20', anchor: 'start' });
      sv.appendChild(smoke.g); place(0);
    }
    function at(d) { d = Math.max(0, Math.min(tot, d)); for (var i = 0; i < lens.length; i++) { if (d <= lens[i] || i === lens.length - 1) { var a = pts[i], b = pts[i + 1], k = Math.min(1, d / lens[i]); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dir: b[0] >= a[0] ? 1 : -1, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } d -= lens[i]; } }
    function place(d, spin) { var p = at(d), r = p.ang * 57.3; if (p.dir < 0) r -= 180; if (n === 0) r = -90 + 90; truck.setAttribute('transform', 'translate(' + P(p.x, p.y) + ') rotate(' + (n === 0 ? 0 : r).toFixed(1) + ') scale(' + (n === 0 ? 1 : p.dir) + ' 1)'); truck.wh.forEach(function (w) { w.setAttribute('stroke', spin ? '#ff7043' : 'none'); w.setAttribute('stroke-width', 2); }); }
    var c1 = row(root, G), sl = slider(c1, G, { label: 'تعداد پیچ‌های جاده', min: 0, max: 4, step: 1, value: 0, fmt: function (v) { return v ? FA(v) + ' پیچ' : 'جادهٔ مستقیم'; }, on: function (v) { if (run) return; n = v; build(); } });
    var go = mkBtn(c1, G, '▶ حرکت', function () { if (run) return; run = { t: 0, d: 0, fail: (Math.sin(ANG[n] * Math.PI / 180) + .05 * Math.cos(ANG[n] * Math.PI / 180)) > POW }; go.disabled = true; sl.disabled = true; snd('whoosh'); }, 'green');
    var msg = msgBox(root, G), part2 = G.el('div', '', root), w = G.el('div', '', root);
    build();
    tick(sv, function (t, dt) {
      smoke.step(dt); if (!run) return;
      run.t += dt;
      if (run.fail) {
        var up = Math.min(60, run.t * 40), back = run.t > 1.6 ? (run.t - 1.6) * 80 : 0; run.d = Math.max(0, up - back);
        place(run.d, run.t > 1.2 && run.t < 1.8); if (run.t > 1.1 && run.t < 1.7 && Math.random() < .5) { var p = at(run.d); smoke.emit(p.x, p.y - 4, 2, { cols: ['#9e9e9e', '#bdbdbd'], v: 40, g: -60, r: 6, life: .9 }); }
        if (run.t > 1.2 && run.t - dt <= 1.2) snd('squeak', .8);
        if (run.t > 2.5) { M++; say(msg, false, 'کامیون زورش نرسید و عقب رفت! شیب خیلی تند است. پیچ‌های جاده را بیشتر کن.'); run = null; go.disabled = false; sl.disabled = false; }
      } else {
        run.d += dt * 70; place(run.d); if (Math.random() < .1) { var p2 = at(run.d); smoke.emit(p2.x - 18 * p2.dir, p2.y - 6, 1, { cols: ['#cfd8dc'], v: 20, g: -40, r: 4, life: .7 }); }
        if (run.d >= tot) {
          snd('ding'); say(msg, true, 'رسید! با ' + FA(n) + ' پیچ، شیب ملایم شد و کامیون بالا رفت؛ امّا راهش ' + FA(Math.round(tot / 262 * 10) / 10 + '').replace('.', '/') + ' برابرِ ارتفاع کوه شد.'); run = null; go.disabled = false; sl.disabled = false;
          if (!solved) { solved = true; part(); }
        }
      }
    });
    function part() {
      ask(part2, G, { id: 'r-zig', q: 'چرا جاده‌های کوهستان را پیچ‌درپیچ می‌سازند؟', opts: ['تا شیب کم شود و ماشین‌ها راحت‌تر بالا بروند', 'تا راه کوتاه‌تر شود', 'تا ماشین‌ها تندتر بروند'], why: 'آفرین! راه بلندتر، امّا نیروی کمتر.' }, function (ok) {
        if (!ok) M++;
        para(part2, G, '<b>بخش دوم:</b> کدام‌ها از سطح شیب‌دار استفاده می‌کنند؟');
        G.sort(G.el('div', '', part2), {
          bins: [{ k: 'y', title: '📐 سطح شیب‌دار دارد' }, { k: 'n', title: '✖️ سطح شیب‌دار نیست' }],
          items: [
            { t: 'پلّه', k: 'y', why: 'پلّه‌ها یک سطح شیب‌دارِ پله‌پله‌اند که بالا رفتن را آسان‌تر می‌کنند.' }, { t: 'راه شیب‌دار ویلچر', k: 'y', why: 'ویلچر نمی‌تواند از پلّه بالا برود؛ سطح شیب‌دار بالا رفتن را برایش آسان می‌کند.' }, { t: 'سرسره', k: 'y', why: 'سرسره یک سطح شیب‌دار است که روی آن سُر می‌خوریم.' }, { t: 'جادهٔ پیچ‌درپیچ کوهستان', k: 'y', why: 'جادهٔ پیچ‌درپیچ مثل یک سطح شیب‌دارِ بلند دور کوه است؛ راه طولانی‌تر می‌شود، ولی بالا رفتن آسان‌تر.' },
            { t: 'کف حمام به سمت کف‌شوی', k: 'y', why: 'درست! کف کمی شیب دارد تا آب خودش به کف‌شوی برود.' }, { t: 'تختهٔ بار زدن پشت کامیون', k: 'y', why: 'هُل دادن بار روی تختهٔ شیب‌دار، از بلند کردن مستقیمِ آن خیلی آسان‌تر است.' },
            { t: 'قیچی', k: 'n', why: 'درست! قیچی اهرم است.' }, { t: 'قرقرهٔ میلهٔ پرچم', k: 'n', why: 'قرقره چرخی است که طناب روی آن می‌چرخد؛ سطح شیب‌دار نیست.' }, { t: 'دستهٔ شیر آب', k: 'n', why: 'درست! دستهٔ شیر آب چرخ و محور است.' }
          ],
          onDone: function (m) { M += m; G.done(G.starsFor(M), 10, 10); again(w, G, function () { rampsGame(root, G); }); }
        });
      });
    }
  }

  /* ۴. گوه: چاقو یا قاشق؟ و شکافتن تنهٔ درخت (صفحهٔ ۷۴) */
  function wedgeGame(root, G) {
    root.innerHTML = ''; var M = 0, tool = 0, force = 0, cut = 0, tried = [0, 0], partB = false;
    para(root, G, '<b>بخش اوّل:</b> یک وسیله انتخاب کن و دکمهٔ «فشار بده» را نگه دار. با کدام وسیله سیب بریده می‌شود؟');
    var sv = sim(root, G, 760, 420, 'سیب، چاقو و قاشق', 680);
    skyRect(sv, '#fff3e0', '#fffde7'); S(sv, 'rect', { y: 400, width: 760, height: 20, fill: '#8d6e63' }); S(sv, 'rect', { x: 240, y: 394, width: 280, height: 12, rx: 6, fill: '#efebe9' });
    var aw = S(sv, 'g', {}), ap = appleG(aw, sv), kn = knifeG(sv, sv), sp = spoonG(sv, sv);
    var gauge = S(sv, 'g', {}); S(gauge, 'rect', { x: 640, y: 80, width: 40, height: 260, rx: 10, fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 2 }); var gf = S(gauge, 'rect', { x: 644, width: 32, rx: 8, fill: '#ff7043' }); F.text(gauge, 660, 66, 'نیروی دست', { size: 15, fill: '#37474f' });
    var pr = tag(sv, 160, 80, '', { size: 18, fill: '#37474f', stroke: '#cfd8dc' }), chips = liveBurst(sv);
    var c1 = row(root, G), choose = btns(c1, G, [{ t: '🔪 چاقو (لبهٔ نازک)', on: function () { pick(0); } }, { t: '🥄 قاشق (لبهٔ پهن)', on: function () { pick(1); } }]);
    var c2 = row(root, G), hb = holdBtn(c2, G, '⬇️ فشار بده', 'big'), msg = msgBox(root, G), qa = G.el('div', '', root), bArea = G.el('div', '', root), w = G.el('div', '', root);
    function pick(i) { tool = i; force = 0; cut = i ? 0 : (tried[0] ? 1 : 0); say(msg, true, i ? 'قاشق آماده است. فشار بده!' : 'چاقو آماده است. فشار بده!'); }
    choose.set(0); pick(0);
    tick(sv, function (t, dt) {
      chips.step(dt);
      if (hb.down && (tool ? !tried[1] : cut < 1)) { force = Math.min(100, force + 45 * dt); var pres = force / (tool ? 8 : 1); if (pres >= 30 && !tool) { cut = Math.min(1, cut + dt * .6); if (Math.random() < .3) chips.emit(380, 330 + cut * 50, 1, { col: '#fff8e1', v: 90, r: 3, life: .5 }); if (cut >= 1) { snd('chop'); tried[0] = 1; check2(); } } if (tool && force >= 100 && !tried[1]) { tried[1] = 1; snd('thud'); say(msg, false, 'با همهٔ زورت فشار دادی؛ امّا قاشق در سیب فرو نمی‌رود! لبه‌اش پهن است.'); check2(); } }
      else if (!hb.down) force = Math.max(0, force - 80 * dt);
      var hh = 252 * force / 100; gf.setAttribute('y', (336 - hh).toFixed(1)); gf.setAttribute('height', hh.toFixed(1)); gf.setAttribute('fill', force > 80 ? '#e53935' : force > 40 ? '#fb8c00' : '#66bb6a');
      var sq = tool && force > 20 ? (force - 20) / 80 * .06 : 0;
      aw.setAttribute('transform', 'translate(380 ' + (360 + 40 * sq).toFixed(1) + ') scale(' + (1 + sq * .5).toFixed(3) + ' ' + (1 - sq).toFixed(3) + ')'); ap.set(0, 0, cut >= 1 ? 1 : cut * .12);
      op(kn, tool ? 0 : 1); op(sp, tool ? 1 : 0);
      if (!tool) tr(kn, 380, 300 + Math.min(1, force / 30) * 6 + cut * 92); else tr(sp, 380, 306 + Math.min(1, force / 20) * 4 + sq * 30);
      pr.setText(tool ? 'لبهٔ پهن: فشار پخش می‌شود' : 'لبهٔ نازک: فشار روی یک خط باریک'); pr.show(force > 5 ? 1 : 0);
    });
    function check2() {
      if (tried[0] && tried[1] && !partB) {
        partB = true; hb.el.disabled = true;
        ask(qa, G, { id: 'w-why', q: 'چرا چاقو در سیب فرو رفت امّا قاشق نه؟', opts: ['لبهٔ چاقو نازک‌تر است', 'چاقو سنگین‌تر است', 'قاشق از سیب نرم‌تر است'], why: 'آفرین! لبهٔ نازک به آسانی فرو می‌رود.' }, function (ok) { if (!ok) M++; logPart(); });
      } else if (tried[0] && !tried[1]) say(msg, true, 'سیب بریده شد! حالا قاشق را امتحان کن.');
      else if (tried[1] && !tried[0]) setTimeout(function () { say(msg, true, 'حالا چاقو را امتحان کن.'); }, 1600);
    }
    function logPart() {
      para(bArea, G, '<b>بخش دوم:</b> با چکش روی گوه بزن تا تنهٔ درخت دو تکّه شود. هر ضربه را بشمار!');
      var sv2 = sim(bArea, G, 760, 420, 'تنهٔ درخت، گوه و چکش', 680), hits = 0, last = -9;
      var sky = outdoor(sv2, 410, { g1: '#a5d6a7', g2: '#689f38', sx: 680, sy: 70 }), lg = logG(sv2, sv2), wd = S(sv2, 'g', {}); wedgeG(wd, sv2, 44, 74);
      var hm = S(sv2, 'g', {}); hammerG(hm, sv2); var ch2 = liveBurst(sv2), cnt = tag(sv2, 160, 70, '', { size: 21, fill: '#0d47a1', stroke: '#90caf9' });
      var aL = arrow(sv2, '#e53935', 6), aR = arrow(sv2, '#e53935', 6);
      var c3 = row(bArea, G), hit = mkBtn(c3, G, '🔨 ضربه بزن', function () { if (hits >= 5 || G.reduced && false) return; hits++; last = T; snd(hits >= 5 ? 'crack' : 'chop'); var tipY = 292 + Math.min(4, hits) * 15; ch2.emit(380, tipY - 70, 8, { cols: ['#d7a86e', '#a0703c', '#efcf9a'], rect: 1, w: 8, h: 5, v: 240, spread: 2.6, life: .8 }); if (hits >= 5) { hit.disabled = true; setTimeout(fin2, 1200); } }, 'big'), T = 0;
      var m2 = msgBox(bArea, G);
      tick(sv2, function (t, dt) {
        T = t; sky(t); ch2.step(dt);
        var k = t - last, swing = k < .12 ? 1 - k / .12 : k < .5 ? 0 : 0, open = Math.max(0, Math.min(4, hits) - 1) * .12 + (hits >= 5 ? ease(k / .7) * 1.3 : 0);
        lg.set(380, 408, open, hits >= 5 ? 18 : 10);
        var tipY = 292 + Math.min(4, hits) * 15 + (hits >= 5 ? 10 : 0) + (k < .15 ? (1 - k / .15) * 4 : 0); tr(wd, 380, tipY); op(wd, hits >= 5 ? 1 - cl((k - .3) / .5) : 1);
        var up = k < .12 ? 0 : k < .5 ? ease((k - .12) / .38) : 1; void swing;
        tr(hm, 470, tipY - 30 - up * 50, 1, lerp(-75, 10, up)); op(hm, hits >= 5 && k > .4 ? 1 - cl((k - .4) / .4) : 1);
        cnt.setText(FA(hits) + ' ضربه'); cnt.show(hits ? 1 : 0);
        var aa = hits >= 2 && hits < 5 ? 1 : 0; setArrow(aL, 354, tipY - 34, 296, tipY - 34); setArrow(aR, 406, tipY - 34, 464, tipY - 34); op(aL, aa); op(aR, aa);
      });
      function fin2() {
        say(m2, true, 'تنهٔ درخت با ۵ ضربه دو تکّه شد!');
        ask(bArea, G, { id: 'w-log', q: 'گوه چطور چوب را شکافت؟', opts: ['لبهٔ نازکش در چوب فرو رفت و دو طرفش چوب را از هم باز کرد', 'گوه چوب را داغ کرد', 'چکش به‌تنهایی چوب را برید'], why: 'درست! گوه کارها را آسان‌تر می‌کند.' }, function (ok) { if (!ok) M++; G.done(G.starsFor(M), 2, 2); again(w, G, function () { wedgeGame(root, G); }); });
      }
    }
  }

  /* ۵. گوه است یا نه؟ (صفحهٔ ۷۴) */
  function wsortGame(root, G) {
    root.innerHTML = '';
    var ims = G.el('div', 'ol-center', root); [['wedges.jpg', 'چند نوع گوه در کتاب'], ['teeth.jpg', 'دندان‌های پیش هم مثل گوه‌اند']].forEach(function (f) { var im = G.el('img', '', ims); im.src = G.img(f[0]); im.alt = f[1]; im.loading = 'lazy'; im.style.width = '46%'; im.style.maxWidth = '260px'; im.style.margin = '4px'; im.style.borderRadius = '12px'; });
    para(root, G, 'گوه وسیله‌ای است که <b>یک لبه‌اش از لبهٔ دیگر نازک‌تر</b> است. هر کارت را در جعبهٔ درست بگذار.');
    G.sort(G.el('div', '', root), {
      bins: [{ k: 'y', title: '🔺 گوه است' }, { k: 'n', title: '⭕ گوه نیست' }],
      items: [
        { t: 'چاقو', k: 'y', why: 'درست! تیغهٔ چاقو یک لبهٔ نازک و یک لبهٔ پهن دارد.' }, { t: 'تبر', k: 'y', why: 'تیغهٔ تبر گوه است: لبه‌اش باریک است و پهن می‌شود و چوب را از هم باز می‌کند.' }, { t: 'میخ', k: 'y', why: 'درست! نوک تیز میخ مثل گوه در چوب فرو می‌رود.' },
        { t: 'اسکنه', k: 'y', why: 'نوک اسکنه گوه‌ای است که در چوب فرو می‌رود و آن را می‌تراشد.' }, { t: 'سوزن', k: 'y', why: 'نوک تیز سوزن یک گوهٔ خیلی کوچک است که پارچه را باز می‌کند تا رد شود.' }, { t: 'کلنگ', k: 'y', why: 'نوک کلنگ گوه است و خاک و سنگ را می‌شکافد.' }, { t: 'دندان‌های پیش', k: 'y', why: 'درست! دندان‌های پیش لبهٔ نازک دارند و غذا را می‌بُرند.' },
        { t: 'قاشق', k: 'n', why: 'درست! لبهٔ قاشق پهن و گرد است.' }, { t: 'توپ', k: 'n', why: 'توپ گرد است و لبهٔ تیزی ندارد که چیزی را بشکافد؛ پس گوه نیست.' }, { t: 'قرقره', k: 'n', why: 'قرقره چرخی برای طناب است، نه لبه‌ای برای شکافتن؛ پس گوه نیست.' }, { t: 'دندان‌های آسیا', k: 'n', why: 'درست! دندان‌های آسیا پهن‌اند و غذا را خرد و آسیاب می‌کنند.' }, { t: 'بطری', k: 'n', why: 'بطری ظرفی برای نگه داشتن مایع است و لبهٔ گوه‌مانند ندارد.' }
      ]
    });
  }

  /* ۶. پیچ: در را ببند و کاغذ را دور مداد بپیچ (صفحه‌های ۷۵ و ۷۶) */
  function screwGame(root, G) {
    root.innerHTML = ''; var M = 0, turn = 0, locked = false, shake = -1;
    para(root, G, '<b>بخش اوّل:</b> درِ آبی را <b>دور خودش بچرخان</b> (با انگشت دورش بکش، یا دکمهٔ «بچرخان» را نگه دار) تا روی شیارهای بطری محکم شود.');
    var sv = sim(root, G, 760, 440, 'بطری پیچ‌دار و بطری بی‌پیچ', 680);
    skyRect(sv, '#e1f5fe', '#fffde7'); S(sv, 'rect', { y: 420, width: 760, height: 20, fill: '#8d6e63' });
    var bA = S(sv, 'g', {}); bottleG(bA, sv, false); var cA = capG(bA, sv, '#1e88e5'); var ra = rotArrow(sv, '#1565c0', 4);
    var bB = S(sv, 'g', {}); bottleG(bB, sv, true); var cBw = S(sv, 'g', {}); capG(cBw, sv, '#e53935');
    F.text(sv, 520, 52, 'پیچ‌دار', { size: 20, fill: '#1565c0' }); F.text(sv, 220, 52, 'بی‌پیچ', { size: 20, fill: '#c62828' });
    var cnt = tag(sv, 520, 92, '', { size: 19, fill: '#0d47a1', stroke: '#90caf9' }), spill = liveBurst(sv);
    var hit = S(sv, 'circle', { r: 90, fill: 'rgba(30,136,229,.06)', stroke: 'rgba(30,136,229,.4)', 'stroke-width': 2, 'stroke-dasharray': '6 6', role: 'button', 'aria-label': 'درِ بطری؛ برای چرخاندن دورش بکش' });
    var capY = function () { return 420 - 246 + Math.min(3, turn) / 3 * 22 + 6; };
    turnDrag(sv, hit, function () { return 520; }, capY, function (d) { spin(d); }, 3);
    var c1 = row(root, G), hb = holdBtn(c1, G, '↻ بچرخان', 'big'), shk = mkBtn(c1, G, '🫨 هر دو را تکان بده', function () { shake = 0; snd('whoosh'); shk.disabled = true; }, 'ghost'); shk.disabled = true;
    var msg = msgBox(root, G), qa = G.el('div', '', root), w = G.el('div', '', root), lastT = 0, popT = -1;
    function spin(d) { if (locked || d <= 0) return; turn = Math.min(3, turn + d); var k = Math.floor(turn * 6); if (k !== lastT) { lastT = k; snd('twist'); } if (turn >= 3) { locked = true; snd('ding'); say(msg, true, 'با سه دور چرخاندن، در محکم بسته شد! حالا هر دو بطری را تکان بده.'); shk.disabled = false; hb.el.disabled = true; } }
    tick(sv, function (t, dt) {
      spill.step(dt); if (hb.down) spin(dt * .55);
      var sh = shake >= 0 ? Math.sin(shake * 14) * 16 * Math.max(0, 1 - shake / 1.8) : 0; if (shake >= 0) shake += dt;
      bA.setAttribute('transform', 'translate(520 420) rotate(' + sh.toFixed(1) + ')'); cA.set(0, -246 + Math.min(3, turn) / 3 * 22 + 6 * 0 + 0, turn * 360);
      ra.set(520, capY() - 23, 50, 14, -.4, 2.2); op(ra.el, locked ? 0 : .5 + .5 * Math.sin(t * 4));
      hit.setAttribute('cx', 520); hit.setAttribute('cy', capY() - 20); op(hit, locked ? 0 : 1);
      cnt.setText(FA(Math.floor(turn + .001)) + ' دور از ۳'); cnt.show(turn > .05 ? 1 : 0);
      bB.setAttribute('transform', 'translate(220 420) rotate(' + sh.toFixed(1) + ')');
      var r = sh * Math.PI / 180;
      if (shake > .35 && popT < 0) { popT = 0; snd('pop'); }
      if (popT < 0) cBw.setAttribute('transform', 'translate(' + P(220 + Math.sin(r) * 196, 420 - Math.cos(r) * 196) + ') rotate(' + sh.toFixed(1) + ')');
      else { popT += dt; var px = 220 - popT * 160, py = Math.min(410, 224 - popT * 280 + popT * popT * 460); cBw.setAttribute('transform', 'translate(' + P(px, py) + ') rotate(' + (-popT * 600).toFixed(0) + ')'); if (popT < .5 && Math.random() < .6) spill.emit(220 + Math.sin(r) * 228, 420 - Math.cos(r) * 228, 2, { col: '#29b6f6', v: 160, spread: 1, ang: -Math.PI / 2 - .6, r: 4, life: .9 }); }
      if (shake > 1.9 && !qa.childNodes.length) { shake = -1; say(msg, true, 'درِ پیچ‌دار سر جایش ماند؛ درِ بی‌پیچ پرید و آب ریخت!'); quiz1(); }
    });
    function quiz1() {
      ask(qa, G, { id: 's-cap', q: 'چرا درِ پیچ‌دار محکم ماند؟', opts: ['شیارهای مارپیچ، در را محکم نگه می‌دارند', 'چون در آبی است', 'چون بطری پر از آب است'], why: 'درست! پیچ، بستن را محکم و آسان می‌کند.' }, function (ok) { if (!ok) M++; wrapPart(); });
    }
    function wrapPart() {
      para(qa, G, '<b>بخش دوم:</b> یک کاغذ مثلثی را دور مداد بپیچ. به <b>لبهٔ شیب‌دار قرمز</b> نگاه کن.');
      var sv2 = sim(qa, G, 760, 420, 'کاغذ مثلثی و مداد', 680); skyRect(sv2, '#f3e5f5', '#fffde7');
      var PX0 = 200, R = 14, TOP = 100, BOT = 360, H = BOT - TOP, W = 360;
      var pc = pencilG(sv2, sv2, 300); tr(pc, PX0, (TOP + BOT) / 2 + 10);
      var band = S(sv2, 'rect', { x: PX0 - R, y: TOP, width: R * 2, height: H, fill: F.grad(sv2, [['#e0e0e0', 0], ['#fffde7', .45], ['#bdbdbd', 1]], { x2: 1, y2: 0 }), opacity: 0 });
      var back = S(sv2, 'path', { stroke: 'rgba(229,57,53,.35)', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '4 4' }), front = S(sv2, 'path', { stroke: '#e53935', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' });
      var tri = S(sv2, 'path', { fill: F.grad(sv2, [['#fffde7', 0], ['#fff59d', 1]]), stroke: '#bdbdbd', 'stroke-width': 2 }), hyp = S(sv2, 'path', { stroke: '#e53935', 'stroke-width': 5, 'stroke-linecap': 'round' });
      var sc = screwG(sv2, sv2, 220, 17, { pitch: 30, col: '#8e24aa' }); op(sc.g, 0);
      var wv = 0, okd = false;
      function draw(t) {
        var l = wv * W; function y(x) { return TOP + H * x / W; }
        var df = '', db = '', pf = null;
        for (var x = 0; x <= l + .01; x += 2.5) { var ph = x / R, X = PX0 + R * Math.cos(ph), Y = y(x), f = Math.sin(ph) > 0; if (f !== pf) { if (f) df += ' M' + P(X, Y); else db += ' M' + P(X, Y); } else { if (f) df += ' L' + P(X, Y); else db += ' L' + P(X, Y); } pf = f; }
        front.setAttribute('d', df); back.setAttribute('d', db); op(band, Math.min(.95, wv * 6));
        var tx = PX0 + R, rem = W - l; tri.setAttribute('d', rem > .5 ? 'M' + P(tx, y(l)) + ' L' + P(tx, BOT) + ' L' + P(tx + rem, BOT) + ' Z' : ''); hyp.setAttribute('d', rem > .5 ? 'M' + P(tx, y(l)) + ' L' + P(tx + rem, BOT) : '');
        if (okd) { sc.set(580, 120, t * .5); op(sc.g, 1); }
      }
      var c2 = row(qa, G); slider(c2, G, { label: 'پیچیدن کاغذ دور مداد', min: 0, max: 100, step: 1, value: 0, fmt: function (v) { return FA(v) + '٪'; }, on: function (v) { wv = v / 100; if (v % 10 === 0) snd('tick'); if (v >= 100 && !okd) { okd = true; snd('ding'); quiz2(); } } });
      tick(sv2, function (t) { draw(t); });
      var q2 = G.el('div', '', qa);
      function quiz2() {
        asks(q2, G, [
          { id: 's-helix', q: 'لبهٔ شیب‌دار کاغذ، دور مداد شبیه چه شد؟', opts: ['شیار مارپیچ پیچ', 'یک دایرهٔ ساده', 'یک خط صاف'], why: 'آفرین! درست مثل شیار پیچی که کنارش ظاهر شد.' },
          { id: 's-what', q: 'پس پیچ در واقع چیست؟', opts: ['سطح شیب‌داری که دور یک میله پیچیده شده', 'یک اهرم کوچک', 'یک قرقرهٔ کوچک'], why: 'درست! پیچ همان سطح شیب‌دار است.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 3, 3); again(w, G, function () { screwGame(root, G); }); });
      }
    }
  }

  /* ۷. قرقره: پرچم را بالا ببر، بار را به بالای ساختمان برسان (صفحهٔ ۷۷) */
  function pulleyGame(root, G) {
    root.innerHTML = ''; var M = 0, d = 0, done1 = false, travel = 270;
    para(root, G, '<b>بخش اوّل:</b> دستگیرهٔ زرد طناب را <b>رو به پایین بکش</b> (یا دکمه را نگه دار) و ببین پرچم به کدام طرف می‌رود.');
    var sv = sim(root, G, 760, 460, 'میلهٔ پرچم با قرقره', 680);
    var GY = 440, sky = outdoor(sv, GY, { sx: 660, sy: 80, g1: '#cfd8dc', g2: '#90a4ae' }), PX = 360, TOPY = 60, R = 12;
    S(sv, 'path', { d: 'M' + (PX - 30) + ' ' + GY + ' h60 l-10 -16 h-40 Z', fill: '#78909c' }); S(sv, 'rect', { x: PX - 5, y: TOPY - 6, width: 10, height: GY - TOPY - 10, fill: F.grad(sv, [['#eceff1', 0], ['#90a4ae', 1]], { x2: 1, y2: 0 }) });
    var rope = S(sv, 'path', { stroke: '#8d6e63', 'stroke-width': 3, fill: 'none' }), pw = wheelG(sv, sv, R, { spokes: 4, c1: '#e0e0e0', c2: '#757575' }), marks = [];
    for (var i = 0; i < 14; i++) marks.push(S(sv, 'circle', { r: 2.6, fill: '#4e342e' }));
    var fl = flagG(sv, sv, 110, 70), clip = S(sv, 'rect', { width: 6, height: 74, fill: '#455a64' });
    var grip = S(sv, 'g', { role: 'button', 'aria-label': 'دستگیرهٔ طناب؛ رو به پایین بکش' }); S(grip, 'circle', { r: 24, fill: 'rgba(253,216,53,.25)' }); S(grip, 'rect', { x: -9, y: -16, width: 18, height: 32, rx: 8, fill: '#fdd835', stroke: '#f57f17', 'stroke-width': 2.5 });
    var aD = arrow(sv, '#d32f2f', 6), aU = arrow(sv, '#2e7d32', 6), tH = tag(sv, 190, 300, '', { size: 18, fill: '#c62828', stroke: '#ef9a9a' }), tF = tag(sv, 590, 200, '', { size: 18, fill: '#1b5e20', stroke: '#a5d6a7' });
    var lx = PX - R, rx = PX + R, gy0 = 250, y0 = null, d0 = 0, lastMk = 0;
    function addD(dd) { if (done1 || dd <= 0) return; d = Math.min(travel, d + dd); var k = Math.floor(d / 12); if (k !== lastMk) { lastMk = k; snd('squeak', 1 + d / 400); } if (d >= travel) { done1 = true; snd('ding'); fin1(); } }
    dragOn(sv, grip, { start: function (p) { y0 = p.y; d0 = 0; }, move: function (p) { var dy = p.y - y0; if (dy > d0) { addD(dy - d0); d0 = dy; } if (dy > 70) { y0 = p.y; d0 = 0; } }, end: function () { y0 = null; } });
    var c1 = row(root, G), hb = holdBtn(c1, G, '⬇️ طناب را پایین بکش', 'big'), msg = msgBox(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    tick(sv, function (t, dt) {
      sky(t); if (hb.down) addD(dt * 60);
      var ft = 350 - d;
      rope.setAttribute('d', 'M' + P(lx, GY - 30) + ' L' + P(lx, TOPY) + ' A' + R + ' ' + R + ' 0 0 1 ' + P(rx, TOPY) + ' L' + P(rx, GY - 30)); pw.set(PX, TOPY, d / R * 57.3);
      marks.forEach(function (m, i) { var p = ((i / 14) * 760 + d) % 760, x, y; if (p < 350) { x = lx; y = TOPY + 350 - p; } else if (p < 370) { x = PX; y = TOPY - R; } else { x = rx; y = TOPY + (p - 370); } m.setAttribute('cx', x.toFixed(1)); m.setAttribute('cy', y.toFixed(1)); op(m, y < GY - 30 ? 1 : 0); });
      fl.g.setAttribute('transform', 'translate(' + P(rx + 4, ft) + ')'); fl.set(t, 1); tr(clip, rx - 1, ft - 2);
      var gy = gy0 + (y0 != null ? Math.min(70, Math.max(0, d0)) : (d % 70)); tr(grip, lx, gy);
      setArrow(aD, lx - 70, gy - 30, lx - 70, gy + 30); op(aD, d > 0 ? 1 : .35); setArrow(aU, rx + 140, ft + 120, rx + 140, ft + 60); op(aU, d > 0 ? 1 : .35);
      tH.setText('دست: ' + FA(Math.round(d / 5)) + ' سانتی‌متر ↓'); tH.show(d > 0 ? 1 : 0); tF.setText('پرچم: ' + FA(Math.round(d / 5)) + ' سانتی‌متر ↑'); tF.show(d > 0 ? 1 : 0, Math.max(100, ft + 150));
    });
    function fin1() {
      hb.el.disabled = true; say(msg, true, 'پرچم بالای میله رسید! تو طناب را پایین کشیدی و پرچم بالا رفت.');
      ask(qa, G, { id: 'p-dir', q: 'قرقره چه کاری انجام داد؟', opts: ['جهت نیرو را عوض کرد', 'پرچم را سبک‌تر کرد', 'طناب را کوتاه کرد'], why: 'آفرین! قرقره جهت نیرو را عوض می‌کند و کار را آسان می‌کند.' }, function (ok) { if (!ok) M++; cranePart(); });
    }
    function cranePart() {
      para(qa, G, '<b>بخش دوم:</b> باید آجرها را به <b>بالای ساختمان پنج‌طبقه</b> برسانیم.');
      ask(qa, G, { id: 'p-how', q: 'با کدام وسیله؟', opts: ['جرثقیل با قرقره', 'یک تختهٔ شیب‌دار', 'یک گوه'], why: 'درست! برای ارتفاع زیاد، سطح شیب‌دار خیلی بلند می‌شود؛ قرقره بهتر است.', hint: 'برای پنج طبقه، تختهٔ شیب‌دار باید ده‌ها متر باشد! دوباره فکر کن.' }, function (ok) {
        if (!ok) M++;
        var sv2 = sim(qa, G, 760, 450, 'جرثقیل و ساختمان پنج‌طبقه', 680), GY2 = 432, sky2 = outdoor(sv2, GY2, { sx: 80, sy: 64 }); building(sv2, sv2, 450, GY2, 5, 62, 230); var cr = craneG(sv2, GY2, { mx: 726, top: 40, j0: 330 }), q = 0, fin = false;
        var c2 = row(qa, G), hb2 = holdBtn(c2, G, '⬆️ نگه دار و بالا ببر', 'big green'), m2 = msgBox(qa, G); say(m2, true, 'دکمه را نگه دار تا جرثقیل بار را بالا ببرد.');
        tick(sv2, function (t, dt) {
          sky2(t); if (hb2.down && !fin) { q = Math.min(1, q + dt / 6); if (Math.random() < .08) snd('tick', .8); if (q >= 1) { fin = true; hb2.el.disabled = true; snd('ding'); say(m2, true, 'آجرها بالای ساختمان رسیدند!'); end(); } }
          var tx = 390 + 175 * seg(q, .45, .25), hy = q < .45 ? lerp(GY2 - 30, 70, ease(q / .42)) : q < .7 ? 70 : lerp(70, 90, ease((q - .7) / .25)); cr.set(tx, hy, 1);
        });
        function end() { ask(qa, G, { id: 'p-where', q: 'در کدام وسیله قرقره به کار رفته است؟', opts: ['میلهٔ پرچم مدرسه', 'سرسره', 'چاقو'], why: 'درست!' }, function (ok2) { if (!ok2) M++; G.done(G.starsFor(M), 3, 3); again(w, G, function () { pulleyGame(root, G); }); }); }
      });
    }
  }

  /* ۸. چرخ و محور: سطل را از چاه بالا بکش (صفحهٔ ۷۸) */
  function wheelGame(root, G) {
    root.innerHTML = ''; var M = 0, WR = 30, lift = 0, a = 0, fin = false, strain = 0, hand = 0, wl, man1, rope, bucket, mtr, mline, rise = 200, STR = 25, W = 60;
    para(root, G, '<b>آزمایشگاه چاه:</b> اندازهٔ چرخ (دستهٔ چرخاندن) را انتخاب کن و بعد چرخ را <b>بچرخان</b> (دور دسته بکش یا دکمه را نگه دار). زور پسر محدود است!');
    var sv = sim(root, G, 760, 460, 'چاه با چرخ و محور', 680), GY = 440, CX = 300, CY = 220, sky;
    function need() { return W * 22 / WR; }
    function build() {
      clear(sv); sky = outdoor(sv, GY, { sx: 80, sy: 64, g1: '#c5e1a5', g2: '#8bc34a' });
      S(sv, 'ellipse', { cx: CX - 30, cy: 330, rx: 124, ry: 26, fill: '#455a64' }); S(sv, 'ellipse', { cx: CX - 30, cy: 334, rx: 108, ry: 20, fill: F.grad(sv, [['#0277bd', 0], ['#01579b', 1]]) });
      wl = windlassG(sv, CX, CY, { WR: WR, gy: GY }); rope = S(sv, 'path', { stroke: '#a1887f', 'stroke-width': 4, fill: 'none' }); bucket = S(sv, 'g', {});
      S(bucket, 'path', { d: 'M-26 0 L26 0 L20 44 L-20 44 Z', fill: F.grad(sv, [['#90a4ae', 0], ['#546e7a', 1]], { x2: 1, y2: 0 }), stroke: '#37474f', 'stroke-width': 2 }); S(bucket, 'path', { d: 'M-26 0 Q0 -26 26 0', stroke: '#37474f', 'stroke-width': 3, fill: 'none' }); S(bucket, 'ellipse', { cx: 0, cy: 3, rx: 24, ry: 5, fill: '#4fc3f7' });
      S(sv, 'path', { d: 'M' + (CX - 154) + ' 330 Q' + (CX - 30) + ' 362 ' + (CX + 94) + ' 330 V' + GY + ' H' + (CX - 154) + ' Z', fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]), stroke: '#5d4037', 'stroke-width': 3 });
      S(sv, 'rect', { x: CX + 120, y: GY - 60, width: 130, height: 60, rx: 6, fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]), stroke: '#5d4037', 'stroke-width': 2 });
      man1 = person(sv, sv, { s: 1.3, dir: -1, shirt: '#1565c0', pants: '#37474f', hair: '#3e2723', kid: 1 });
      var mg = S(sv, 'g', {}); S(mg, 'rect', { x: 640, y: 40, width: 104, height: 300, rx: 14, fill: 'rgba(255,255,255,.93)', stroke: '#90a4ae', 'stroke-width': 2 }); F.text(mg, 692, 64, 'نیروی لازم', { size: 14, fill: '#37474f' }); S(mg, 'rect', { x: 676, y: 80, width: 32, height: 240, rx: 8, fill: '#eceff1', stroke: '#b0bec5' });
      var nh = 240 * Math.min(1, need() / 50); mtr = S(mg, 'rect', { x: 676, y: 320 - nh, width: 32, height: nh, rx: 8, fill: need() > STR ? '#e53935' : '#43a047' });
      var py = 320 - 240 * STR / 50; mline = S(mg, 'path', { d: 'M666 ' + py + ' H718', stroke: '#ff6f00', 'stroke-width': 3, 'stroke-dasharray': '5 3' }); F.text(mg, 692, py - 8, 'زور پسر', { size: 12, fill: '#e65100' });
      var hz = S(sv, 'circle', { r: 46, fill: 'rgba(255,193,7,.08)', stroke: 'rgba(255,160,0,.5)', 'stroke-width': 2, 'stroke-dasharray': '6 6', role: 'button', 'aria-label': 'دستهٔ چرخ؛ برای چرخاندن دورش بکش' });
      hz.setAttribute('cx', CX + 76); hz.setAttribute('cy', CY); hz.setAttribute('r', WR + 30);
      turnDrag(sv, hz, function () { return CX + 76; }, function () { return CY; }, function (d) { tryTurn(-d * 360); }, WR / 20);
    }
    function tryTurn(deg) {
      if (fin || deg <= 0) return;
      if (need() > STR) { strain = .6; if (Math.random() < .2) snd('squeak', .7); return; }
      a += deg; lift = Math.min(rise, a * Math.PI / 180 * 22); hand = a * Math.PI / 180 * WR;
      if (Math.floor(a / 30) !== Math.floor((a - deg) / 30)) snd('squeak', 1.1);
      if (lift >= rise) { fin = true; snd('splash'); finish(); }
    }
    var c1 = row(root, G), sizes = [30, 45, 60, 75], sb = btns(c1, G, sizes.map(function (v, i) { return { t: ['چرخ کوچک', 'چرخ متوسط', 'چرخ بزرگ', 'چرخ خیلی بزرگ'][i], on: function () { if (a > 0) return; WR = v; build(); say(msg, need() <= STR, need() <= STR ? 'حالا بچرخان!' : 'نیروی لازم از زور پسر بیشتر است…'); } }; }));
    var c2 = row(root, G), hb = holdBtn(c2, G, '↻ بچرخان', 'big'), msg = msgBox(root, G), cntr = G.el('div', 'ol-p', root), qa = G.el('div', '', root), w = G.el('div', '', root);
    cntr.style.textAlign = 'center'; sb.set(0); build();
    tick(sv, function (t, dt) {
      sky(t); if (hb.down) tryTurn(dt * 120);
      strain = Math.max(0, strain - dt); var jig = strain > 0 ? Math.sin(t * 50) * 6 * strain : 0;
      if (strain > .55 && !fin) say(msg, false, 'زور پسر نمی‌رسد! چرخ بزرگ‌تری انتخاب کن.');
      var h = wl.set(a + jig, lift / 3), by = 300 + rise - lift, bx = wl.drumX + 20;
      rope.setAttribute('d', 'M' + P(bx, CY + 22) + ' L' + P(bx, by - 13)); tr(bucket, bx, by);
      man1.set({ x: Math.max(h[0] + 46, CX + 150), y: GY - 60, lean: 6, hands: [[h[0], h[1]], [h[0] + 5, h[1] + 6]], t: t, strain: strain > 0 });
      cntr.innerHTML = 'دست تو: <b>' + FA(Math.round(hand / 5)) + '</b> سانتی‌متر چرخید — سطل: <b>' + FA(Math.round(lift / 5)) + '</b> سانتی‌متر بالا آمد';
    });
    function finish() {
      hb.el.disabled = true; say(msg, true, 'سطل آب بالا آمد! با چرخ بزرگ، نیروی کمی لازم بود؛ امّا دستت راه بیشتری چرخید.');
      asks(qa, G, [
        { id: 'wh-big', q: 'با چرخ (دستهٔ) بزرگ‌تر چه شد؟', opts: ['نیروی کمتری لازم بود، امّا دست راه بیشتری چرخید', 'نیروی بیشتری لازم بود', 'سطل سنگین‌تر شد'], why: 'آفرین! درست مثل سطح شیب‌دار: نیروی کم، راه بیشتر.' },
        { id: 'wh-parts', q: 'چرخ و محور از چه چیزهایی درست شده است؟', opts: ['یک میله و چرخی که با آن می‌چرخد', 'یک طناب و یک قرقره', 'یک تخته و چند کتاب'], why: 'در این ماشین ساده، یک چرخ بزرگ‌تر به یک میله (محور) وصل است و هر دو با هم می‌چرخند.' }
      ], function (m) {
        M += m; para(qa, G, '<b>بخش آخر:</b> کدام‌ها چرخ و محور دارند؟');
        G.sort(G.el('div', '', qa), {
          bins: [{ k: 'y', title: '⚙️ چرخ و محور' }, { k: 'n', title: '✖️ چرخ و محور نیست' }],
          items: [{ t: 'فرمان ماشین', k: 'y', why: 'فرمان چرخ بزرگی است که به میله‌ای (محور) وصل است؛ با چرخاندن آسانِ فرمان، محور هم می‌چرخد.' }, { t: 'پیچ‌گوشتی', k: 'y', why: 'درست! دستهٔ پهن چرخ است و میلهٔ باریک محور.' }, { t: 'دستهٔ شیر آب', k: 'y', why: 'دستهٔ شیر مثل چرخ است و میلهٔ وسط محور؛ با نیروی کم، شیر باز و بسته می‌شود.' }, { t: 'مدادتراش دسته‌دار', k: 'y', why: 'دسته مثل چرخی بزرگ دور محور می‌چرخد و تیغه‌ها را آسان می‌چرخاند.' }, { t: 'چرخ چاه', k: 'y', why: 'با چرخاندن دستهٔ بزرگ، محور می‌چرخد و طناب و سطل آسان بالا می‌آیند.' }, { t: 'چاقو', k: 'n', why: 'درست! چاقو گوه است.' }, { t: 'سرسره', k: 'n', why: 'سرسره سطح شیب‌دار است، نه چرخی که دور محور بچرخد.' }, { t: 'الاکلنگ', k: 'n', why: 'الاکلنگ اهرم است: میله‌ای که روی تکیه‌گاه بالا و پایین می‌رود؛ چرخ و محور ندارد.' }],
          onDone: function (mm) { M += mm; G.done(G.starsFor(M), 10, 10); again(w, G, function () { wheelGame(root, G); }); }
        });
      });
    }
  }

  /* ۹. بازی پایانی: کارآگاه ماشین‌های ساده (صفحهٔ ۷۸) */
  function machinesGame(root, G) {
    root.innerHTML = ''; var M = { n: 0 };
    para(root, G, 'در این کارگاه <b>شش ماشین ساده</b> پنهان است. هر بار روی ماشینی که خواسته شده بزن.');
    var sv = sim(root, G, 760, 440, 'کارگاه با شش ماشین ساده', 720), GY = 420, sky = outdoor(sv, GY, { sx: 700, sy: 60 });
    /* سطح شیب‌دار و فرغون */
    brickWall(sv, sv, 190, 330, 120, 90); S(sv, 'rect', { x: 186, y: 322, width: 128, height: 10, fill: '#90a4ae' });
    var pl = S(sv, 'g', {}); plankG(pl, sv, 180, 10); pl.setAttribute('transform', 'translate(28 ' + (GY + 2) + ') rotate(' + (Math.atan2(-96, 168) * 57.3).toFixed(1) + ')');
    var bw = barrowG(sv, sv); bw.g.setAttribute('transform', 'translate(130 376) rotate(-29.7) scale(.6)');
    /* قرقره روی سه‌پایه */
    S(sv, 'path', { d: 'M318 ' + GY + ' L360 70 L404 ' + GY, stroke: '#6d4c41', 'stroke-width': 8, fill: 'none', 'stroke-linejoin': 'round' }); S(sv, 'path', { d: 'M334 300 H390', stroke: '#6d4c41', 'stroke-width': 5 }); var pw = wheelG(sv, sv, 16, { spokes: 4 }); pw.set(360, 86, 0);
    var rp = S(sv, 'path', { d: 'M344 86 V250 M376 86 V190', stroke: '#8d6e63', 'stroke-width': 3 }); void rp; var ld = S(sv, 'rect', { x: 330, y: 190, width: 30, height: 26, rx: 3, fill: '#ffb74d', stroke: '#e65100', 'stroke-width': 2, transform: 'translate(31 0)' }); void ld;
    /* گوه: تبر در کنده */
    S(sv, 'path', { d: 'M470 420 V372 Q520 360 570 372 V420 Z', fill: F.grad(sv, [['#a1887f', 0], ['#6d4c41', 1]]) }); S(sv, 'ellipse', { cx: 520, cy: 372, rx: 50, ry: 12, fill: '#d7a86e', stroke: '#8d6e63', 'stroke-width': 2 });
    var ax = S(sv, 'g', {}); axeG(ax, sv); ax.setAttribute('transform', 'translate(590 330) rotate(-62) scale(.55)');
    /* پیچ در تخته */
    S(sv, 'path', { d: 'M592 230 V262 L566 230 Z', fill: '#8d6e63' }); S(sv, 'rect', { x: 446, y: 206, width: 150, height: 26, rx: 4, fill: F.grad(sv, [['#d7a86e', 0], ['#a0703c', 1]]), stroke: '#6d4c2a', 'stroke-width': 2 }); var sc = screwG(sv, sv, 70, 8, { pitch: 10 }); sc.set(516, 166, 0);
    /* چرخ و محور: چاه کوچک */
    S(sv, 'path', { d: 'M604 150 V260 M724 150 V260', stroke: '#6d4c41', 'stroke-width': 7 }); S(sv, 'rect', { x: 604, y: 150, width: 120, height: 18, rx: 8, fill: '#a0703c' }); S(sv, 'ellipse', { cx: 734, cy: 159, rx: 9, ry: 30, fill: 'none', stroke: '#8d5a2b', 'stroke-width': 5 }); S(sv, 'path', { d: 'M734 129 h16', stroke: '#5d4037', 'stroke-width': 5 });
    S(sv, 'path', { d: 'M664 168 V236', stroke: '#8d6e63', 'stroke-width': 3 }); S(sv, 'rect', { x: 652, y: 232, width: 24, height: 20, fill: '#78909c' }); S(sv, 'ellipse', { cx: 664, cy: 262, rx: 72, ry: 12, fill: '#455a64' }); S(sv, 'path', { d: 'M592 262 Q664 284 736 262 V' + GY + ' H592 Z', fill: F.grad(sv, [['#bcaaa4', 0], ['#8d6e63', 1]]), stroke: '#5d4037', 'stroke-width': 2 }); for (var br = 0; br < 5; br++) S(sv, 'path', { d: 'M' + (600 + (br % 2) * 16) + ' ' + (300 + br * 24) + ' h128', stroke: 'rgba(80,50,30,.35)', 'stroke-width': 2, 'stroke-dasharray': '28 6' });
    /* اهرم: دیلم زیر سنگ */
    S(sv, 'path', { d: 'M40 210 Q60 170 110 178 Q140 190 132 220 Z', fill: '#9e9e9e', stroke: '#616161', 'stroke-width': 2 }); S(sv, 'path', { d: 'M150 236 L160 220 L170 236 Z', fill: '#e53935' }); S(sv, 'path', { d: 'M110 212 L240 186', stroke: '#455a64', 'stroke-width': 7, 'stroke-linecap': 'round' }); S(sv, 'path', { d: 'M20 236 H260', stroke: '#8d6e63', 'stroke-width': 3 });
    var parts = { ramp: [100, 380, 40], pulley: [360, 110, 36], wedge: [540, 330, 38], screw: [516, 196, 32], wheel: [664, 190, 50], lever: [150, 208, 42, 0, -6] };
    var Q = [
      { k: 'ramp', q: 'سطح شیب‌دار را پیدا کن.', name: 'سطح شیب‌دار', ok: 'تختهٔ کج، بالا بردن فرغون را آسان می‌کند.' },
      { k: 'wedge', q: 'گوه را پیدا کن.', name: 'گوه', ok: 'تیغهٔ تبر گوه است و چوب را می‌شکافد.' },
      { k: 'screw', q: 'پیچ را پیدا کن.', name: 'پیچ', ok: 'پیچ، سطح شیب‌دارِ پیچیده دور میله است.' },
      { k: 'pulley', q: 'قرقره را پیدا کن.', name: 'قرقره', ok: 'قرقره جهت نیرو را عوض می‌کند.' },
      { k: 'wheel', q: 'چرخ و محور را پیدا کن.', name: 'چرخ و محور', ok: 'با چرخاندن دستهٔ بزرگ، محور سطل را بالا می‌کشد.' },
      { k: 'lever', q: 'اهرم را پیدا کن (از درس قبل!).', name: 'اهرم', ok: 'دیلم روی تکیه‌گاه، سنگ سنگین را بلند می‌کند.' }
    ];
    tick(sv, function (t) { sky(t); });
    hunt(root, G, sv, parts, Q, M, function () {
      var b2 = G.el('div', '', root), w = G.el('div', '', root);
      snd('ding'); para(b2, G, '<b>بخش دوم:</b> جاهای خالی خلاصهٔ درس را پر کن.');
      G.blanks(G.el('div', '', b2), {
        text: 'سطح شیب‌دار نیروی لازم را [[کم]] می‌کند، امّا راه [[بلندتر]] می‌شود. وسیله‌ای که یک لبه‌اش از لبهٔ دیگر نازک‌تر است [[گوه]] نام دارد. پیچ، سطح شیب‌داری است که دور یک [[میله]] پیچیده شده است. قرقره [[جهت]] نیرو را عوض می‌کند. چرخ و محور از یک میله و یک [[چرخ]] درست شده است. این‌ها همراه با [[اهرم]] شش ماشین ساده‌اند.',
        extra: ['زیاد', 'کوتاه‌تر', 'قاشق'],
        onDone: function (mm) { M.n += mm; G.done(G.starsFor(M.n), 13, 13); again(w, G, function () { machinesGame(root, G); }); }
      });
    });
  }

  /* پس‌زمینهٔ متحرّک صفحه (۱۲۸۰×۷۲۰): نمادهای کم‌رنگ ماشین‌های ساده */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#c5e1a5', '#90caf9', '#ffcc80', '#ce93d8', '#fff59d'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .13 }), k = i % 4;
      if (k === 0) S(g, 'path', { d: 'M-40 20 H40 V-20 Z', fill: '#43a047' });
      else if (k === 1) { S(g, 'circle', { r: 22, fill: 'none', stroke: '#1e88e5', 'stroke-width': 6 }); S(g, 'path', { d: 'M0 0 L' + 0 + ' -22 M0 0 L19 11 M0 0 L-19 11', stroke: '#1e88e5', 'stroke-width': 4 }); }
      else if (k === 2) { S(g, 'path', { d: 'M0 30 L-16 -24 L16 -24 Z', fill: '#e53935' }); }
      else { S(g, 'rect', { x: -6, y: -30, width: 12, height: 60, rx: 4, fill: '#8e24aa' }); for (var j = 0; j < 5; j++) S(g, 'path', { d: 'M-10 ' + (-24 + j * 11) + ' L10 ' + (-20 + j * 11), stroke: '#fff', 'stroke-width': 2.5 }); }
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, k: k });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#c5e1a5');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, f.k === 1 ? t * 30 : Math.sin(t * .4 + i) * 20); });
      twinkleAll(st, t, .8);
    };
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'ramp', tab: '📐 کش و سطح شیب‌دار', title: 'آزمایشگاه «کش لاستیکی و سطح شیب‌دار» (صفحهٔ ۷۱)', intro: 'کیسهٔ کتاب‌ها را یک بار مستقیم و یک بار روی شیب بالا ببر و طول کش را بخوان.', mount: rampGame },
      { id: 'height', tab: '📈 ارتفاع شیب', title: 'آزمایش «ارتفاع سطح شیب‌دار و طول کش» (صفحهٔ ۷۲)', intro: 'ارتفاع را عوض کن، آزمایش کن و نمودار را ببین.', mount: heightGame },
      { id: 'ramps', tab: '⛰️ جادهٔ کوهستان', title: 'بازی «کامیون در کوهستان» و سطح شیب‌دار در زندگی (صفحهٔ ۷۳)', intro: 'جاده را طوری بساز که کامیون بالا برود؛ بعد وسیله‌ها را دسته‌بندی کن.', mount: rampsGame },
      { id: 'wedge', tab: '🔪 گوه', title: 'آزمایشگاه «چاقو یا قاشق؟» و شکافتن تنهٔ درخت (صفحهٔ ۷۴)', intro: 'ببین لبهٔ نازک چه کاری می‌کند؛ بعد با گوه و چکش چوب را بشکاف.', mount: wedgeGame },
      { id: 'wsort', tab: '🔺 گوه است؟', title: 'بازی «گوه است یا نه؟» (صفحهٔ ۷۴)', intro: 'وسیله‌هایی را که یک لبهٔ نازک‌تر دارند پیدا کن.', mount: wsortGame },
      { id: 'screw', tab: '🔩 پیچ', title: 'آزمایشگاه «درِ پیچ‌دار» و «کاغذ دور مداد» (صفحه‌های ۷۵ و ۷۶)', intro: 'در را با چرخاندن ببند و ببین پیچ چطور از سطح شیب‌دار ساخته می‌شود.', mount: screwGame },
      { id: 'pulley', tab: '🚩 قرقره', title: 'بازی «پرچم و جرثقیل» (صفحهٔ ۷۷)', intro: 'طناب را پایین بکش تا پرچم بالا برود؛ بعد آجرها را با جرثقیل بالا ببر.', mount: pulleyGame },
      { id: 'wheel', tab: '⚙️ چرخ و محور', title: 'آزمایشگاه «چاه و چرخ و محور» (صفحهٔ ۷۸)', intro: 'اندازهٔ چرخ را انتخاب کن و سطل آب را بالا بکش.', mount: wheelGame },
      { id: 'machines', tab: '🏆 شش ماشین ساده', title: 'بازی پایانی «کارآگاه ماشین‌های ساده» (صفحهٔ ۷۸)', intro: 'شش ماشین ساده را در کارگاه پیدا کن و خلاصهٔ درس را کامل کن.', mount: machinesGame }
    ]
  });
})();
