/* مدرسهٔ علوم پنجم — درس ۱۰: خاک با ارزش — خرد شدن سنگ‌ها، تشکیل خاک، ریشه و یخ، سه نوع خاک، گیاخاک، نفوذ آب و فرسایش (صفحه‌های ۷۹ تا ۸۸)
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 10)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم.
   همهٔ شکل‌ها با SVG کشیده شده‌اند (گرادیان، سایه، ذرّه‌ها)؛ رفتارها از روی علم درست ساخته شده‌اند:
   ذرّه‌های درشت زودتر ته‌نشین می‌شوند (ماسه ← خاک باغچه ← رس)، آب از ماسه زودتر می‌گذرد و رس آب را نگه می‌دارد،
   یخ حدود یک‌دهم بیشتر از آب جا می‌گیرد، شخم در جهت شیب فرسایش را بیشتر می‌کند.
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

  /* سنگ‌های قوطی: نرم‌ها خرد می‌شوند، سخت‌ها می‌مانند */
  var CANROCKS = [
    { col: '#eeeeee', soft: 1, name: 'گچی' }, { col: '#7d8a91', soft: 0 }, { col: '#e0b47a', soft: 1 },
    { col: '#4f5b62', soft: 0 }, { col: '#c97b5a', soft: 1 }, { col: '#cfd8dc', soft: 0 }
  ];
  /* قوطی فلزّی با درون پیدا؛ مبدأ: وسط. set(x, y, ang, lid 0..1, level سطح خرد شدن 0..2، t) */
  function canG(parent, sv) {
    var g = S(parent, 'g', {}), W = 92, H = 120;
    S(g, 'rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 8, fill: F.grad(sv, [['#78909c', 0], ['#cfd8dc', .35], ['#90a4ae', .7], ['#546e7a', 1]], { x2: 1, y2: 0 }) });
    S(g, 'rect', { x: -W / 2 + 7, y: -H / 2 + 6, width: W - 14, height: H - 12, rx: 6, fill: '#37474f' });
    var rocks = S(g, 'g', {}), sets = CANROCKS.map(function (r, i) {
      var lv = [[rockG(rocks, sv, 15, { col: r.col, seed: i + 1, spk: 2 })], [rockG(rocks, sv, 10, { col: r.col, seed: i + 11, spk: 1 }), rockG(rocks, sv, 9, { col: r.col, seed: i + 21, spk: 1 })], [0, 1, 2, 3].map(function (j) { return rockG(rocks, sv, 5.5, { col: r.col, seed: i * 5 + j + 31, spk: 0 }); })];
      return lv;
    });
    S(g, 'rect', { x: -W / 2 + 7, y: -H / 2 + 6, width: W - 14, height: H - 12, rx: 6, fill: 'rgba(255,255,255,.08)', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2 });
    for (var i = 0; i < 3; i++) S(g, 'path', { d: 'M' + (-W / 2) + ' ' + (-30 + i * 30) + ' H' + (W / 2), stroke: 'rgba(55,71,79,.35)', 'stroke-width': 2 });
    var lid = S(g, 'g', {}); S(lid, 'rect', { x: -W / 2 - 5, y: -10, width: W + 10, height: 14, rx: 4, fill: F.grad(sv, [['#b0bec5', 0], ['#eceff1', .4], ['#78909c', 1]], { x2: 1, y2: 0 }), stroke: '#455a64', 'stroke-width': 2 });
    return { g: g, W: W, H: H, set: function (x, y, ang, lidK, level, t, shake) {
      g.setAttribute('transform', 'translate(' + P(x, y) + ') rotate(' + (ang || 0).toFixed(1) + ')');
      lid.setAttribute('transform', 'translate(' + P(lidK * 60, -H / 2 - lidK * 50) + ') rotate(' + (lidK * 70).toFixed(1) + ')');
      sets.forEach(function (lv, i) {
        var L = CANROCKS[i].soft ? Math.min(2, Math.floor(level)) : 0;
        lv.forEach(function (arr, k) { arr.forEach(function (e, j) {
          if (k !== L) { op(e, 0); return; }
          var bx = -28 + (i % 3) * 28 + (j % 2) * 10 - 5, by = 40 - Math.floor(i / 3) * 26 - Math.floor(j / 2) * 10;
          var jx = Math.sin(t * 23 + i * 2 + j) * 10 * shake, jy = -Math.abs(Math.sin(t * 19 + i * 1.3 + j)) * 30 * shake;
          tr(e, bx + jx, by + jy, 1, t * 200 * shake * (j % 2 ? 1 : -1) + i * 40); op(e, 1);
        }); });
      });
    } };
  }

  var ANIMS = {
    /* s1. از سنگ تا خاک */
    soilIntro: function (sv) {
      var GY = 440, M = mountains(sv, GY, { sx: 680, sy: 64 });
      var big = rockG(sv, sv, 74, { col: '#9e9e9e', seed: 4, crack: true });
      var pcs = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return { e: rockG(sv, sv, 22 + (i % 3) * 5, { col: ['#9e9e9e', '#a1887f', '#bcaaa4'][i % 3], seed: 9 + i }), a: -2.6 + i * .5 }; });
      var pile = S(sv, 'g', {}); pileG(pile, sv, 230, 70, SOILS[2], 5);
      var plant = beanG(sv, sv), arr = arrow(sv, '#6d4c41', 6);
      var t1 = tag(sv, 170, 250, 'سنگ', { size: 26, fill: '#455a64', stroke: '#b0bec5' }), t2 = tag(sv, 580, 300, 'خاک', { size: 26, fill: '#4e342e', stroke: '#bcaaa4' });
      var t3 = tag(sv, 380, 120, 'در طول سالیان دراز…', { size: 22, fill: '#6d4c41', stroke: '#d7ccc8' });
      return function (u) {
        M.set(u);
        var br = seg(u, 2.4, .4), wob = u < 2.4 ? Math.sin(u * 30) * seg(u, 1.4, 1) * 3 : 0;
        tr(big, 170 + wob, 370, 1 - br * .2); op(big, 1 - br);
        pcs.forEach(function (p, i) {
          var a = seg(u, 2.4, .7), m = seg(u, 3.3 + i * .22, 2), sx = 170 + Math.cos(p.a) * 60 * a, sy = 370 + Math.sin(p.a) * 30 * a + 20 * a;
          var tx = 500 + i * 22, ty = GY - 20 - (i % 3) * 10, x = lerp(sx, tx, m), y = lerp(sy, ty, m) - Math.sin(m * Math.PI) * 50;
          tr(pcs[i].e, x, y, 1 - m * .75, u * 90 * (1 - m)); op(pcs[i].e, br * (1 - seg(u, 5.3 + i * .22, .5)));
        });
        var pk = seg(u, 4, 3); pile.setAttribute('transform', 'translate(' + P(570, GY) + ') scale(' + Math.max(.001, pk).toFixed(3) + ' ' + Math.max(.001, pk).toFixed(3) + ')'); op(pile, pk * 3);
        plant.set(seg(u, 7, 3.5), 570, GY - 66 * pk, { sway: Math.sin(u * 2) * 3, root: 0 });
        t1.show(seg(u, .3, .5)); t2.show(seg(u, 6, .5)); t3.show(seg(u, 3, .6));
        var ak = seg(u, 2.8, 1); setArrow(arr, 270, 360, 270 + 170 * ak, 380); op(arr, ak);
      };
    },
    /* s2. تکان دادن قوطی سنگ‌ها و نتیجه */
    canShake: function (sv) {
      var GY = 470; skyRect(sv, '#fff8e1', '#ffe0b2'); ground(sv, GY, '#d7b98a', '#bf9f6f');
      S(sv, 'rect', { x: 470, y: 400, width: 290, height: 16, rx: 6, fill: '#8d6e63' }); S(sv, 'rect', { x: 490, y: 416, width: 14, height: 54, fill: '#6d4c41' }); S(sv, 'rect', { x: 726, y: 416, width: 14, height: 54, fill: '#6d4c41' });
      var tray = S(sv, 'g', {}); S(tray, 'rect', { x: 490, y: 382, width: 250, height: 18, rx: 6, fill: '#eceff1', stroke: '#90a4ae', 'stroke-width': 2 });
      var res = CANROCKS.map(function (r, i) { var g = S(tray, 'g', {}); if (r.soft) { for (var j = 0; j < 5; j++) rockG(g, sv, 5 + (j % 2) * 2, { col: r.col, seed: i * 7 + j, spk: 0 }).setAttribute('transform', 'translate(' + P((j - 2) * 9, -(j % 2) * 7) + ')'); grains(g, 14, -26, -6, 52, 6, [r.col, shade(r.col, -.2)], 1, 2, i); } else rockG(g, sv, 15, { col: r.col, seed: i + 1, spk: 2 }); return g; });
      var kid = person(sv, sv, { s: 1.55, dir: 1, kid: true, shirt: '#1565c0', pants: '#37474f', hair: '#3e2723' });
      var can = canG(sv, sv), dust = fixedBurst(sv, 16, { cols: ['#eeeeee', '#e0b47a', '#c97b5a'], v: 120, spread: .9, ang: .6, life: 1.4, r: 3, g: 500 });
      var cnt = counter(sv, 140, 64, '#e65100'), t1 = tag(sv, 560, 300, 'سنگ‌های نرم ← ریزریز', { size: 19, fill: '#bf360c', stroke: '#ffccbc' }), t2 = tag(sv, 600, 250, 'سنگ‌های سخت ← درشت', { size: 19, fill: '#37474f', stroke: '#cfd8dc' });
      return function (u) {
        var sh = u < 5.4 ? seg(u, .2, .4) : 0, lvl = cl((u - .5) / 4.4) * 2.99, pour = seg(u, 5.6, 1), back = seg(u, 8, .8);
        var cx = 330 + Math.sin(u * 17) * 22 * sh + pour * 70 - back * 70, cy = 300 + Math.cos(u * 21) * 8 * sh - pour * 30 + back * 30, ang = pour * 115 * (1 - back);
        can.set(cx, cy, ang, seg(u, 5.2, .5), lvl, u, sh);
        var c = Math.cos(ang * Math.PI / 180), s = Math.sin(ang * Math.PI / 180);
        function hp(lx, ly) { return [cx + lx * c - ly * s, cy + lx * s + ly * c]; }
        kid.set({ x: 220, y: GY, lean: 6 + pour * 10, hands: [hp(-40, 20), hp(-44, -18)], t: u, talk: u > 8.6 });
        var mouth = hp(0, -64); dust.set(u - 6.3, mouth[0], mouth[1]);
        res.forEach(function (g, i) { var p = seg(u, 6.3 + i * .12, .6); tr(g, 520 + i * 40, lerp(320, 380, p)); op(g, p); });
        cnt.setText(u < 5.4 ? 'تکان، تکان… ' + FA(Math.min(30, Math.floor(u * 6))) : 'درِ قوطی را باز کن!'); op(cnt.g, u < 9 ? 1 : 0);
        t1.show(seg(u, 7.4, .5)); t2.show(seg(u, 8, .5));
      };
    },
    /* s3. سنگ ← تکّه‌ها ← دانه‌ها ← خاک */
    rockToSoil: function (sv) {
      skyRect(sv, '#efebe9', '#fff8e1');
      var X = [100, 290, 480, 660], Y = 300, cards = X.map(function (x, i) { return card(sv, x, Y, 150, 190, ['#90a4ae', '#a1887f', '#d7ccc8', '#8d6e63'][i]); });
      rockG(cards[0], sv, 54, { col: '#9e9e9e', seed: 3 });
      for (var i = 0; i < 6; i++) rockG(cards[1], sv, 14 + (i % 3) * 5, { col: '#9e9e9e', seed: 20 + i }).setAttribute('transform', 'translate(' + P(-40 + (i % 3) * 38, -30 + Math.floor(i / 3) * 48) + ')');
      var g3 = grains(cards[2], 120, -60, -60, 120, 110, ['#9e9e9e', '#bdbdbd', '#8d8d8d'], 2, 5, 7);
      var g4 = S(cards[3], 'g', {}); pileG(g4, sv, 120, 70, SOILS[2], 9); g4.setAttribute('transform', 'translate(0 40)');
      var sp = beanG(cards[3], sv);
      var L = ['سنگ', 'تکّه‌سنگ', 'ذرّه‌های ریز', 'خاک'].map(function (s, i) { return tag(sv, X[i], 420, s, { size: 20, fill: '#4e342e', stroke: '#d7ccc8' }); });
      var A = [0, 1, 2].map(function () { return arrow(sv, '#6d4c41', 5); });
      var AL = [tag(sv, 195, 196, 'خرد شدن', { size: 16, fill: '#5d4037', stroke: '#d7ccc8' }), tag(sv, 385, 196, 'خرد شدن', { size: 16, fill: '#5d4037', stroke: '#d7ccc8' }), tag(sv, 570, 196, 'تغییر شیمیایی', { size: 16, fill: '#ad1457', stroke: '#f8bbd0' })];
      var bar = S(sv, 'rect', { x: 60, y: 470, height: 14, rx: 7, fill: '#8d6e63' }); S(sv, 'rect', { x: 60, y: 470, width: 640, height: 14, rx: 7, fill: 'none', stroke: '#8d6e63', 'stroke-width': 2 });
      var tl = tag(sv, 380, 506, 'سالیان دراز ⏳', { size: 18, fill: '#5d4037', stroke: '#d7ccc8' });
      return function (u) {
        cards.forEach(function (c, i) { F.pop(c, X[i], Y + Math.sin(u * 1.5 + i) * 3, seg(u, .2 + i * 2.2, .6), 1); L[i].show(seg(u, .5 + i * 2.2, .5)); });
        A.forEach(function (a, i) { var k = seg(u, 1.6 + i * 2.2, .6); setArrow(a, X[i] + 78, Y, X[i] + 78 + (X[i + 1] - X[i] - 156) * k, Y); op(a, k); AL[i].show(k); });
        var ch = seg(u, 6.2, 2); Array.prototype.forEach.call(g3.childNodes, function (c, i) { c.setAttribute('fill', mix(['#9e9e9e', '#bdbdbd', '#8d8d8d'][i % 3], ['#a1887f', '#8d6e63', '#c08a5a'][i % 3], ch)); });
        sp.set(seg(u, 7.6, 2.5), 0, -30, { sway: Math.sin(u * 2) * 3, root: 0, hs: .45 });
        bar.setAttribute('width', (640 * cl(u / 9.5)).toFixed(1)); tl.show(seg(u, .4, .5));
      };
    },
    /* s3. یک سانتی‌متر خاک = ۲۰۰ سال */
    soilClock: function (sv) {
      skyRect(sv, '#e3f2fd', '#fffde7');
      /* برش زمین */
      S(sv, 'rect', { x: 40, y: 140, width: 300, height: 340, rx: 18, fill: '#8d8d8d' });
      for (var i = 0; i < 9; i++) rockG(sv, sv, 22 + (i % 3) * 6, { col: '#9e9e9e', seed: 50 + i }).setAttribute('transform', 'translate(' + P(80 + (i % 3) * 100, 300 + Math.floor(i / 3) * 60) + ')');
      var layer = S(sv, 'rect', { x: 40, width: 300, rx: 0, fill: F.grad(sv, [['#5d4037', 0], ['#8d6e63', 1]]) });
      var grass = S(sv, 'g', {}); for (var j = 0; j < 12; j++) tuft(grass, 52 + j * 25, 0, .8);
      F.text(sv, 190, 120, 'برش زمین', { size: 22, fill: '#455a64' });
      /* خط‌کش بزرگ‌شده */
      var RX = 480, R0 = 430, CM = 220;
      S(sv, 'rect', { x: RX - 70, y: R0 - CM - 30, width: 60, height: CM + 60, rx: 8, fill: '#fff59d', stroke: '#f9a825', 'stroke-width': 3 });
      for (var k = 0; k <= 10; k++) S(sv, 'path', { d: 'M' + (RX - 10) + ' ' + (R0 - k * CM / 10) + ' h' + (k % 5 ? -14 : -26), stroke: '#5d4037', 'stroke-width': 2 });
      F.text(sv, RX - 40, R0 + 22, '۰', { size: 18, fill: '#5d4037' }); F.text(sv, RX - 40, R0 - CM - 8, '۱ سانتی‌متر', { size: 18, fill: '#5d4037' });
      S(sv, 'rect', { x: RX, y: R0 - CM - 10, width: 160, height: CM + 10, fill: '#9e9e9e', opacity: .35 });
      var fill = S(sv, 'rect', { x: RX, width: 160, fill: F.grad(sv, [['#6d4c41', 0], ['#a1887f', 1]]) });
      var gl = S(sv, 'g', {}); grains(gl, 160, RX, R0 - CM, 160, CM, ['#5d4037', '#8d6e63', '#3e2723'], 1.5, 3.5, 3);
      var clip = S(F.defs(sv), 'clipPath', { id: 'sc' + (++uid) }), cr = S(clip, 'rect', { x: RX, width: 160 }); gl.setAttribute('clip-path', 'url(#' + clip.id + ')');
      var yr = counter(sv, 560, 120, '#4e342e'), hg = S(sv, 'g', { transform: 'translate(690 300)' });
      S(hg, 'path', { d: 'M-26 -60 H26 L4 0 L26 60 H-26 L-4 0 Z', fill: 'rgba(255,255,255,.6)', stroke: '#6d4c41', 'stroke-width': 4 });
      var sTop = S(hg, 'path', { fill: '#d4a056' }), sBot = S(hg, 'path', { fill: '#d4a056' }), sStr = S(hg, 'path', { d: 'M0 0 V56', stroke: '#d4a056', 'stroke-width': 3 });
      return function (u, dur) {
        var p = seg(u, 1, Math.max(6, (dur || 10) - 2)), Hs = 10 + 60 * p;
        layer.setAttribute('y', (140 - 0).toFixed(1)); layer.setAttribute('height', Hs.toFixed(1)); grass.setAttribute('transform', 'translate(0 140)');
        var h = CM * p; fill.setAttribute('y', (R0 - h).toFixed(1)); fill.setAttribute('height', h.toFixed(1)); cr.setAttribute('y', (R0 - h).toFixed(1)); cr.setAttribute('height', h.toFixed(1));
        yr.setText(FA(Math.round(200 * p)) + ' سال');
        var a = 1 - p; sTop.setAttribute('d', 'M' + P(-22 * a, -56 * a) + ' L' + P(22 * a, -56 * a) + ' L0 -2 Z'); sBot.setAttribute('d', 'M' + P(-22 * p, 58) + ' L' + P(22 * p, 58) + ' L0 ' + (58 - 30 * p).toFixed(1) + ' Z'); op(sStr, p < 1 ? 1 : 0);
        hg.setAttribute('transform', 'translate(690 300) rotate(' + (Math.sin(u * 2) * 3).toFixed(1) + ')');
      };
    },
    /* s3، s15. باد، ریزش کوه، آب روان */
    rockAgents: function (sv) {
      skyRect(sv, '#e1f5fe', '#fffde7');
      var PX = [20, 267, 514], PW = 228, Y0 = 70, PH = 380, pn = [];
      function panel(i, top, bot) { var g = S(sv, 'g', {}), d = 'M' + PX[i] + ' ' + Y0 + ' h' + PW + ' v' + PH + ' h' + (-PW) + ' Z'; S(g, 'rect', { x: PX[i], y: Y0, width: PW, height: PH, rx: 20, fill: F.grad(sv, [[top, 0], [bot, 1]]) }); var in2 = S(g, 'g', { 'clip-path': clipD(sv, 'M' + (PX[i] + 4) + ' ' + (Y0 + 4) + ' h' + (PW - 8) + ' v' + (PH - 8) + ' h' + (-(PW - 8)) + ' Z') }); S(g, 'rect', { x: PX[i], y: Y0, width: PW, height: PH, rx: 20, fill: 'none', stroke: '#fff', 'stroke-width': 5 }); pn.push(g); return in2; }
      /* ۱. باد */
      var a = panel(0, '#ffe0b2', '#ffcc80'), GA = 380; S(a, 'rect', { x: PX[0], y: GA, width: PW, height: 80, fill: '#e0b97a' });
      var wr = rockG(a, sv, 46, { col: '#c58b5a', seed: 6 }); tr(wr, PX[0] + 140, GA - 40);
      var streaks = [0, 1, 2, 3, 4].map(function (i) { return S(a, 'path', { d: 'M0 0 h46', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }); });
      var sand = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return S(a, 'circle', { r: 2.5, fill: '#bf8f55' }); }), chips = fixedBurst(a, 6, { col: '#c58b5a', v: 110, ang: 0, spread: 1, life: .8, r: 3, g: 300 });
      /* ۲. ریزش کوه */
      var b = panel(1, '#cfd8dc', '#eceff1'), GB = 400, cx0 = PX[1] + PW;
      S(b, 'path', { d: 'M' + (cx0 - 120) + ' ' + GB + ' L' + (cx0 - 20) + ' ' + (Y0 + 90) + ' L' + (cx0 + 10) + ' ' + (Y0 + 80) + ' V' + (GB + 60) + ' Z', fill: F.grad(sv, [['#90a4ae', 0], ['#607d8b', 1]]) });
      S(b, 'rect', { x: PX[1], y: GB, width: PW, height: 60, fill: '#8d6e63' });
      var fall = rockG(b, sv, 20, { col: '#78909c', seed: 12 }), frag = [0, 1, 2, 3, 4].map(function (i) { return rockG(b, sv, 7 + (i % 2) * 3, { col: '#78909c', seed: 30 + i }); });
      var lying = [0, 1, 2, 3].map(function (i) { var r = rockG(b, sv, 6 + i % 2 * 3, { col: '#90a4ae', seed: 40 + i }); tr(r, PX[1] + 30 + i * 24, GB - 4); return r; });
      /* ۳. آب روان */
      var c = panel(2, '#b3e5fc', '#e1f5fe'), GC = 360; S(c, 'rect', { x: PX[2], y: GC + 60, width: PW, height: 50, fill: '#8d6e63' });
      S(c, 'rect', { x: PX[2], y: GC - 20, width: PW, height: 82, fill: F.grad(sv, [['#4fc3f7', 0], ['#0288d1', 1]]), opacity: .85 });
      var wv = [0, 1, 2].map(function (i) { return S(c, 'path', { stroke: 'rgba(255,255,255,.75)', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }); });
      var peb = [0, 1, 2, 3, 4].map(function (i) { return { e: rockG(c, sv, 10 + (i % 3) * 3, { col: ['#a1887f', '#90a4ae', '#bcaaa4'][i % 3], seed: 60 + i }), ph: i / 5 }; });
      var T = [tag(sv, PX[0] + PW / 2, 108, '💨 وزش باد', { size: 21, fill: '#e65100', stroke: '#ffcc80' }), tag(sv, PX[1] + PW / 2, 108, '⛰️ ریزش کوه', { size: 21, fill: '#455a64', stroke: '#b0bec5' }), tag(sv, PX[2] + PW / 2, 108, '🌊 آب روان', { size: 21, fill: '#01579b', stroke: '#81d4fa' })];
      var foot = tag(sv, 380, 494, 'سنگ‌ها به هم می‌خورند و خرد می‌شوند', { size: 20, fill: '#4e342e', stroke: '#d7ccc8' });
      return function (u) {
        pn.forEach(function (g, i) { op(g, seg(u, .2 + i * 1.4, .5)); }); T.forEach(function (t, i) { t.show(seg(u, .4 + i * 1.4, .5)); }); foot.show(seg(u, 4.6, .6));
        streaks.forEach(function (s, i) { var p = (u * .8 + i / 5) % 1; tr(s, PX[0] - 40 + p * 260, 160 + i * 42); op(s, Math.sin(p * Math.PI) * .8); });
        sand.forEach(function (s, i) { var p = (u * 1.1 + i / 10) % 1; s.setAttribute('cx', (PX[0] + p * 110).toFixed(1)); s.setAttribute('cy', (GA - 20 - (i % 4) * 16 + Math.sin(p * 9) * 3).toFixed(1)); });
        chips.set((u % 1.3) - .2, PX[0] + 180, GA - 50);
        var q = (u % 3) / 3, rx, ry, rr;
        if (q < .6) { var k = q / .6; rx = lerp(cx0 - 28, cx0 - 120, k); ry = lerp(Y0 + 70, GB - 20, k) - Math.abs(Math.sin(k * 9)) * 14; rr = k * 500; tr(fall, rx, ry, 1, rr); op(fall, 1); frag.forEach(function (f) { op(f, 0); }); }
        else { op(fall, 0); var d = (q - .6) * 3; frag.forEach(function (f, i) { var an = -Math.PI + i * .55 + .3; tr(f, cx0 - 120 + Math.cos(an) * 70 * d, GB - 10 + Math.sin(an) * 50 * d + 140 * d * d, 1, d * 300); op(f, 1 - cl((d - .8) * 5)); }); }
        wv.forEach(function (w, i) { var yy = GC + i * 22, o2 = (u * 60 + i * 30) % 60; w.setAttribute('d', 'M' + (PX[2] - 60 + o2) + ' ' + yy + ' q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0'); });
        peb.forEach(function (p, i) { var k = (u * .16 + p.ph) % 1; tr(p.e, PX[2] - 10 + k * (PW + 20), GC + 46 - (i % 2) * 8 + Math.sin(u * 4 + i) * 2, 1, u * 160 + i * 50); });
      };
    },
    /* s4. گِل رس ← گلوله‌ها ← خشک شدن ← یک‌سوم گلدان */
    clayBalls: function (sv) {
      skyRect(sv, '#fff3e0', '#ffe0b2'); S(sv, 'rect', { y: 410, width: 760, height: 118, fill: '#a1887f' }); S(sv, 'rect', { y: 404, width: 760, height: 10, fill: '#8d6e63' });
      var sun = F.sun(sv, 690, 70, 30, { face: false }); op(sun.g, 0);
      /* کاسه */
      var BX = 140, BY = 400, bowl = S(sv, 'g', {});
      var mud = S(bowl, 'ellipse', { cx: BX, cy: BY - 66, rx: 92, ry: 18, fill: CLAY });
      S(bowl, 'path', { d: 'M' + (BX - 100) + ' ' + (BY - 70) + ' Q' + BX + ' ' + (BY + 40) + ' ' + (BX + 100) + ' ' + (BY - 70) + ' Z', fill: F.grad(sv, [['#e3f2fd', 0], ['#90caf9', 1]]), stroke: '#64b5f6', 'stroke-width': 3, opacity: .92 });
      var stream = S(sv, 'path', { stroke: WATER, 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }), jug = S(sv, 'g', {});
      S(jug, 'path', { d: 'M0 0 h44 v50 q0 14 -14 14 h-16 q-14 0 -14 -14 Z', fill: 'rgba(187,222,251,.8)', stroke: '#1e88e5', 'stroke-width': 3 }); S(jug, 'path', { d: 'M44 10 q18 4 0 26', stroke: '#1e88e5', 'stroke-width': 4, fill: 'none' });
      var spoon = S(sv, 'g', {}); S(spoon, 'rect', { x: -3, y: -110, width: 6, height: 100, rx: 3, fill: '#b0bec5' }); S(spoon, 'ellipse', { cx: 0, cy: 0, rx: 10, ry: 15, fill: '#cfd8dc', stroke: '#90a4ae', 'stroke-width': 2 });
      /* گلوله‌ها روی سینی */
      S(sv, 'rect', { x: 270, y: 394, width: 220, height: 10, rx: 4, fill: '#eceff1', stroke: '#b0bec5', 'stroke-width': 2 });
      var balls = []; for (var i = 0; i < 10; i++) { var bg2 = S(sv, 'g', {}); S(bg2, 'circle', { r: 15, fill: F.grad(sv, [['#d79a6c', 0], ['#a65e34', 1]], { radial: 1, cx: '35%', cy: '30%' }) }); balls.push(bg2); }
      var pot = potG(sv, sv, 170, 190); pot.g.setAttribute('transform', 'translate(620 404)');
      var third = S(pot.inner, 'g', {}); for (var j = 0; j < 9; j++) { var c = S(third, 'circle', { cx: -50 + (j % 4) * 33 + (Math.floor(j / 4) % 2) * 14, cy: -16 - Math.floor(j / 4) * 26, r: 15, fill: '#d9a47a', stroke: '#a26a43', 'stroke-width': 1.5 }); void c; }
      var line = S(sv, 'path', { d: 'M520 340 H720', stroke: '#e53935', 'stroke-width': 3, 'stroke-dasharray': '8 6' }), lt = tag(sv, 470, 340, 'یک‌سوم', { size: 18, fill: '#c62828', stroke: '#ffcdd2' });
      var T = [tag(sv, 140, 210, '۱. آب + خاک رس = گِل رس', { size: 19, fill: '#6d4c41', stroke: '#d7ccc8' }), tag(sv, 380, 300, '۲. گلوله بساز، بگذار خشک شود', { size: 19, fill: '#6d4c41', stroke: '#d7ccc8' }), tag(sv, 620, 150, '۳. یک‌سوم گلدان', { size: 19, fill: '#6d4c41', stroke: '#d7ccc8' })];
      return function (u, dur) {
        var D = Math.max(10, dur || 13), s1 = D * .3, s2 = D * .62;
        var pour = seg(u, .4, .6) * (1 - seg(u, 2.6, .5));
        jug.setAttribute('transform', 'translate(' + P(160, 170) + ') rotate(' + (pour * 70).toFixed(1) + ' 22 30)');
        stream.setAttribute('d', pour > .5 ? 'M' + P(196, 196) + ' Q' + P(196, 280) + ' ' + P(180, BY - 66) : 'M0 0'); op(stream, pour > .5 ? 1 : 0);
        var wet = seg(u, 1, 2); mud.setAttribute('fill', mix('#d9a47a', '#8d4f2c', wet));
        var st = seg(u, 2.2, .3) * (1 - seg(u, s1, .3)); spoon.setAttribute('transform', 'translate(' + P(BX + Math.cos(u * 6) * 50 * st, BY - 70 + Math.sin(u * 6) * 10 * st) + ') rotate(' + (Math.cos(u * 6) * 18 * st) + ')'); op(spoon, st);
        var dry = seg(u, s2 - 2, 1.6); op(sun.g, dry); sun.set(u);
        balls.forEach(function (b, i) {
          var a = seg(u, s1 + i * .35, .4), mv = seg(u, s2 + i * .12, .8), x0 = 290 + (i % 5) * 44, y0 = 378 - Math.floor(i / 5) * 30;
          var tx = 560 + (i % 4) * 33, ty = 380 - Math.floor(i / 4) * 26, x = lerp(lerp(BX, x0, a), tx, mv), y = lerp(lerp(BY - 70, y0, a) - Math.sin(a * Math.PI) * 50, ty, mv) - Math.sin(mv * Math.PI) * 80;
          tr(b, x, y, a); op(b, a * (1 - seg(u, s2 + .7 + i * .12, .2)));
          b.firstChild.setAttribute('opacity', 1); b.firstChild.style.filter = 'brightness(' + (1 + dry * .25) + ')';
        });
        op(third, seg(u, s2 + .8, .8)); op(line, seg(u, s2 + 1.4, .5)); lt.show(seg(u, s2 + 1.4, .5));
        T[0].show(seg(u, .2, .5)); T[1].show(seg(u, s1, .5)); T[2].show(seg(u, s2, .5));
      };
    },
    /* s4. چهار هفته رشد لوبیا؛ ریشه‌ها در گلوله‌های رُسی */
    beanWeeks: function (sv) {
      skyRect(sv, '#e8f5e9', '#fffde7'); S(sv, 'rect', { y: 470, width: 760, height: 58, fill: '#bcaaa4' });
      var pot = potG(sv, sv, 300, 310); pot.g.setAttribute('transform', 'translate(320 472)');
      var I = pot.inner; S(I, 'rect', { x: -160, y: -110, width: 320, height: 110, fill: '#d9b48f' });
      var balls = [];
      for (var i = 0; i < 14; i++) { var bx = -110 + (i % 5) * 52 + (Math.floor(i / 5) % 2) * 24, by = -18 - Math.floor(i / 5) * 34; if (Math.abs(bx) > pot.xAt(by) - 10) continue; var bg2 = S(I, 'g', { transform: 'translate(' + P(bx, by) + ')' }); S(bg2, 'circle', { r: 17, fill: F.grad(sv, [['#dda57a', 0], ['#a8693f', 1]], { radial: 1, cx: '35%', cy: '30%' }) }); balls.push({ g: bg2, ck: S(bg2, 'path', { d: 'M-4 -15 L2 -6 L-3 2 L4 10 M2 -6 L10 -10', stroke: '#5d3a1a', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }), x: bx, y: by }); }
      S(I, 'rect', { x: -160, y: -165, width: 320, height: 55, fill: SAND }); grains(I, 90, -160, -165, 320, 55, ['#d4b06a', '#f3dfb0', '#c9a45e'], 1.5, 3, 4);
      S(I, 'rect', { x: -160, y: -245, width: 320, height: 80, fill: GARD }); grains(I, 80, -160, -245, 320, 80, ['#3e2a1e', '#7a5a45', '#6d4c41'], 1.5, 3.2, 8);
      [[-150, -55, 'گلوله‌های رُسی'], [-150, -138, 'ماسه'], [-150, -205, 'خاک باغچه']].forEach(function (l) { F.pill(sv, 320 + 240, 472 + l[1], l[2], { size: 17, fill: '#4e342e', stroke: '#d7ccc8' }); S(sv, 'path', { d: 'M' + (320 + 175) + ' ' + (472 + l[1]) + ' H' + (320 + 150), stroke: '#6d4c41', 'stroke-width': 2 }); });
      var plant = beanG(sv, sv), spr = S(sv, 'g', {}); sprayerG(spr, sv); var ms = mist(sv, 18);
      var wk = counter(sv, 120, 70, '#2e7d32');
      return function (u, dur) {
        var D = Math.max(8, dur || 10.6), k = cl((u - .5) / (D - 1.5));
        var top = plant.set(k, 320, 472 - 245, { sway: Math.sin(u * 1.8) * 4, rs: 1.35, root: cl(k * 1.15) });
        wk.setText('هفتهٔ ' + FA(Math.min(4, 1 + Math.floor(k * 4))));
        var sp = (u % 2.4) / 2.4; spr.setAttribute('transform', 'translate(' + P(470, 140 + Math.sin(u) * 6) + ') scale(-1 1)'); ms(470, 142, sp, sp < .5 ? 1 : 0);
        balls.forEach(function (b, i) { var near = Math.abs(b.x) < 80 + k * 20 && b.y > -110; op(b.ck, near ? cl((k - .55 - i * .015) * 4) : 0); });
        void top;
      };
    },
    /* s5. ریشه در شکاف سنگ بزرگ می‌شود و سنگ را می‌شکند */
    rootCrack: function (sv) {
      var GY = 452; mountains(sv, GY, { sx: 90, sy: 70 }).set(0);
      var rk = bigRock(sv, sv, { col: '#bcaaa4' }); rk.g.setAttribute('transform', 'translate(380 ' + GY + ')');
      var root = S(rk.g, 'path', { stroke: '#6d4c41', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      var tree = treeG(sv, sv, { s: 1 }), yr = counter(sv, 140, 70, '#4e342e');
      var push = [arrow(sv, '#d84315', 6), arrow(sv, '#d84315', 6)], lab = tag(sv, 380, 140, 'ریشه جا باز می‌کند!', { size: 21, fill: '#bf360c', stroke: '#ffccbc' });
      return function (u, dur) {
        var D = Math.max(7, dur || 7), k = cl(u / (D - .5)), deg = 7 * ease(k);
        var c = rk.set(deg, 0, '#795548', cl(k * 3));
        root.setAttribute('d', 'M0 -198 L-6 -160 L5 -122 L-3 -84 L0 -46 L-14 -20 M0 -46 L12 -16'); root.setAttribute('stroke-width', (3 + k * 12).toFixed(1)); op(root, cl(k * 4));
        tree.set(380 + (c.tl[0] + c.tr[0]) / 2, GY - 198 + 2, Math.sin(u * 1.4) * 2, .35 + k * .55);
        yr.setText(FA(Math.round(k * 40)) + ' سال');
        var a = seg(u, 2, 1) * (.6 + .4 * Math.sin(u * 5));
        setArrow(push[0], 360, GY - 120, 300 - deg * 6, GY - 130); setArrow(push[1], 400, GY - 120, 460 + deg * 6, GY - 130); push.forEach(function (p) { op(p, a); }); lab.show(seg(u, 2.4, .5));
      };
    },
    /* s6. یخ زدن آب در بطری */
    freezeBottle: function (sv) {
      skyRect(sv, '#e3f2fd', '#ffffff');
      /* فریزر */
      S(sv, 'rect', { x: 60, y: 60, width: 330, height: 420, rx: 22, fill: F.grad(sv, [['#eceff1', 0], ['#cfd8dc', 1]]), stroke: '#90a4ae', 'stroke-width': 5 });
      S(sv, 'rect', { x: 84, y: 84, width: 282, height: 372, rx: 12, fill: F.grad(sv, [['#e1f5fe', 0], ['#b3e5fc', 1]]) });
      var frost = S(sv, 'g', {}); for (var i = 0; i < 16; i++) { var x = 96 + (i * 67) % 260, y = 100 + (i * 89) % 340, s = 6 + i % 3 * 3; S(frost, 'path', { d: 'M' + (x - s) + ' ' + y + ' H' + (x + s) + ' M' + x + ' ' + (y - s) + ' V' + (y + s) + ' M' + (x - s * .7) + ' ' + (y - s * .7) + ' L' + (x + s * .7) + ' ' + (y + s * .7) + ' M' + (x + s * .7) + ' ' + (y - s * .7) + ' L' + (x - s * .7) + ' ' + (y + s * .7), stroke: '#fff', 'stroke-width': 2 }); }
      var bt = bottleG2(sv, sv, 96, 280);
      var lvl = S(sv, 'path', { stroke: '#e53935', 'stroke-width': 3, 'stroke-dasharray': '8 6' }), up = arrow(sv, '#e53935', 5);
      /* دماسنج */
      var TX = 470; S(sv, 'rect', { x: TX - 14, y: 90, width: 28, height: 300, rx: 14, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 }); S(sv, 'circle', { cx: TX, cy: 404, r: 24, fill: '#e53935' });
      var merc = S(sv, 'rect', { x: TX - 7, width: 14, rx: 7, fill: '#e53935' }); for (var j = 0; j <= 8; j++) S(sv, 'path', { d: 'M' + (TX + 14) + ' ' + (110 + j * 32) + ' h10', stroke: '#78909c', 'stroke-width': 2 });
      S(sv, 'path', { d: 'M' + (TX - 26) + ' 270 H' + (TX + 30), stroke: '#1e88e5', 'stroke-width': 3 }); F.text(sv, TX + 56, 276, '۰°', { size: 20, fill: '#1e88e5' });
      var tv = counter(sv, 600, 120, '#0d47a1'), res = tag(sv, 600, 360, 'یخ جای بیشتری می‌گیرد!', { size: 21, fill: '#0d47a1', stroke: '#90caf9' });
      return function (u, dur) {
        var D = Math.max(6, dur || 8), cool = seg(u, .3, D * .45), ice = seg(u, D * .3, D * .35), temp = lerp(20, -18, cool);
        var bx = 225 + seg(u, D * .78, .8) * 0; bt.set(.78, ice, ice);
        bt.g.setAttribute('transform', 'translate(' + P(bx, 440) + ')');
        var y0 = 440 - 280 * .95 * .78; lvl.setAttribute('d', 'M' + (bx - 70) + ' ' + y0.toFixed(1) + ' H' + (bx + 70)); op(lvl, seg(u, D * .55, .5));
        setArrow(up, bx + 86, y0, bx + 86, y0 - 30 * ice); op(up, ice > .3 ? 1 : 0);
        var my = lerp(270, 90 + 10, 0) + 0, h = 270 - (temp) * 4.4; merc.setAttribute('y', h.toFixed(1)); merc.setAttribute('height', (404 - h).toFixed(1));
        tv.setText(FA(Math.round(temp)).replace('-', '−') + ' درجه'); res.show(seg(u, D * .62, .6)); op(frost, .4 + cool * .6); void my;
      };
    },
    /* s7. ۱ نفوذ آب، ۲ یخ زدن، ۳ شکستن */
    iceCrack: function (sv) {
      var GY = 452; skyRect(sv, '#b3e5fc', '#e1f5fe'); ground(sv, GY, '#a1887f', '#795548');
      var rk = bigRock(sv, sv, { col: '#b0bec5' }); rk.g.setAttribute('transform', 'translate(380 ' + GY + ')');
      var rain = rainG(sv, 30, [300, 40, 160, 200]), flakes = [0, 1, 2].map(function (i) { return F.star(sv, 0, 0, 10, '#ffffff'); });
      var pushA = [arrow(sv, '#1565c0', 7), arrow(sv, '#1565c0', 7)], snap = fixedBurst(sv, 18, { cols: ['#b0bec5', '#90a4ae', '#cfd8dc'], v: 200, life: 1, r: 5 });
      var T = [tag(sv, 130, 90, '۱. آب در شکاف نفوذ می‌کند', { size: 19, fill: '#01579b', stroke: '#81d4fa' }), tag(sv, 130, 140, '۲. آب یخ می‌زند و باز می‌کند', { size: 19, fill: '#0d47a1', stroke: '#90caf9' }), tag(sv, 130, 190, '۳. سنگ شکسته می‌شود', { size: 19, fill: '#b71c1c', stroke: '#ffcdd2' })];
      return function (u, dur) {
        var D = Math.max(7, dur || 8), a1 = D * .35, a2 = D * .7;
        var w = seg(u, .3, a1 - .5), fr = seg(u, a1, 1), op2 = seg(u, a1 + .4, a2 - a1 - .4), brk = seg(u, a2 + .2, .8);
        var deg = .8 + op2 * 5;
        rk.set(deg, brk, mix('#29b6f6', '#e1f5fe', fr), w);
        rain.set(u, u < a1 ? 1 : 0); op(rain.g, u < a1 ? 1 : 0);
        flakes.forEach(function (f, i) { F.twinkle(f, 340 + i * 40, 230 + Math.sin(u + i) * 10, u, i / 3, fr * (1 - brk)); if (!fr || brk > .9) f.setAttribute('opacity', 0); });
        var pk = op2 > 0 && !brk ? .5 + .5 * Math.sin(u * 8) : 0; setArrow(pushA[0], 372, GY - 140, 330 - deg * 4, GY - 150); setArrow(pushA[1], 388, GY - 140, 430 + deg * 4, GY - 150); pushA.forEach(function (p) { op(p, pk); });
        snap.set(u - a2 - .2, 380, GY - 120);
        T[0].show(seg(u, .2, .5)); T[1].show(seg(u, a1, .5)); T[2].show(seg(u, a2, .5));
      };
    },
    /* s7. روز آب، شب یخ — شکاف هر شب بازتر می‌شود */
    mountainNight: function (sv) {
      var GY = 452, M = mountains(sv, GY, { sun: false });
      var night = S(sv, 'rect', { width: 760, height: 528, fill: '#0d1b3e', opacity: 0 });
      var sun = F.sun(sv, 0, 0, 26, { face: false }), moon = S(sv, 'g', {}); S(moon, 'circle', { r: 24, fill: '#fff9c4' }); S(moon, 'circle', { cx: 10, cy: -6, r: 20, fill: '#0d1b3e' });
      var stars = sparkles(sv, 14, [20, 20, 720, 200], '#fff59d');
      var rk = bigRock(sv, sv, { col: '#a1887f' }); rk.g.setAttribute('transform', 'translate(500 ' + GY + ') scale(.9)');
      var TX = 110; S(sv, 'rect', { x: TX - 12, y: 230, width: 24, height: 190, rx: 12, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 }); S(sv, 'circle', { cx: TX, cy: 430, r: 20, fill: '#e53935' });
      var merc = S(sv, 'rect', { x: TX - 6, width: 12, rx: 6, fill: '#e53935' }); S(sv, 'path', { d: 'M' + (TX - 22) + ' 340 H' + (TX + 22), stroke: '#1e88e5', 'stroke-width': 3 }); F.text(sv, TX + 40, 346, '۰°', { size: 18, fill: '#1e88e5' });
      var nc = counter(sv, 500, 60, '#1a237e'), lab = tag(sv, 500, 110, '', { size: 20, fill: '#0d47a1', stroke: '#90caf9' });
      return function (u) {
        M.set(u);
        var P0 = 4, cyc = u / P0, ph = cyc % 1, nightK = cl(Math.sin(ph * Math.PI * 2 - Math.PI / 2) * 1.6 + .2), n = Math.floor(cyc + .25);
        op(night, nightK * .7); twinkleAll(stars, u, nightK); if (nightK < .05) stars.forEach(function (s) { s.el.setAttribute('opacity', 0); });
        var an = ph * Math.PI * 2; op(sun.g, 1 - nightK);   /* خورشید روی کمانی بالای آسمان: ظهر وسط، غروب کنار */
        sun.g.setAttribute('transform', 'translate(' + P(380 + Math.sin(an) * 280, 70 + (1 - Math.cos(an)) * 60) + ')');
        tr(moon, 380 - Math.sin(an) * 280, 70 + (1 + Math.cos(an)) * 40); op(moon, nightK);
        var deg = Math.min(6, .6 + n * 1.1 + nightK * .6);
        rk.set(deg, 0, mix('#29b6f6', '#e1f5fe', nightK), 1);
        var temp = lerp(12, -8, nightK), h = 340 - temp * 5; merc.setAttribute('y', h.toFixed(1)); merc.setAttribute('height', (430 - h).toFixed(1));
        nc.setText('شب ' + FA(Math.max(1, n + (nightK > .5 ? 0 : 0)))); lab.setText(nightK > .5 ? 'شب: آب یخ می‌زند 🧊' : 'روز: یخ آب می‌شود 💧'); lab.show(1);
      };
    },

    /* s8. ذرّه‌بین روی سه خاک */
    magnify: function (sv) {
      skyRect(sv, '#fffde7', '#fff3e0'); S(sv, 'rect', { y: 430, width: 760, height: 98, fill: '#bcaaa4' });
      var X = [130, 380, 630], ORD = [0, 1, 2];
      X.forEach(function (x, i) { S(sv, 'rect', { x: x - 100, y: 372, width: 200, height: 66, rx: 6, fill: '#fff', stroke: '#e0e0e0', 'stroke-width': 2, transform: 'rotate(' + (i - 1) * 2 + ' ' + x + ' 400)' }); var p = S(sv, 'g', { transform: 'translate(' + x + ' 420)' }); pileG(p, sv, 150, 60, SOILS[ORD[i]], 11 + i); F.pill(sv, x, 466, SOILS[ORD[i]].name, { size: 19, fill: SOILS[ORD[i]].dark, stroke: '#fff' }); });
      var R = 92, zooms = ORD.map(function (si, i) {
        var g = S(sv, 'g', {}), s = SOILS[si], c = S(g, 'g', { 'clip-path': clipD(sv, 'M' + (-R) + ' 0 A' + R + ' ' + R + ' 0 1 0 ' + R + ' 0 A' + R + ' ' + R + ' 0 1 0 ' + (-R) + ' 0 Z') });
        S(c, 'circle', { r: R, fill: si === 1 ? '#f3e0b5' : si === 0 ? '#d79a6c' : '#6d4c41' });
        if (si === 0) grains(c, 900, -R, -R, 2 * R, 2 * R, ['#c27a4a', '#a8653a', '#d99a6c', '#8d4f2c'], 1.2, 2.4, 5);
        else if (si === 1) { for (var k = 0; k < 26; k++) { var rr = rockG(c, sv, 12 + rnd(k) * 6, { col: ['#e6c98a', '#f0dcae', '#d4b06a', '#c9a45e', '#fff3d6'][k % 5], seed: 70 + k, spk: 1, sq: .9 }); tr(rr, -R + 18 + (k % 6) * 32 + (Math.floor(k / 6) % 2) * 14, -R + 16 + Math.floor(k / 6) * 34); } }
        else { grains(c, 260, -R, -R, 2 * R, 2 * R, ['#3e2a1e', '#5b4030', '#7a5a45', '#2e1f16'], 1.5, 4, 9); for (var q = 0; q < 8; q++) { var rr2 = rockG(c, sv, 7 + rnd(q + 3) * 5, { col: ['#8d6e63', '#a1887f', '#6d4c41'][q % 3], seed: 90 + q, spk: 0 }); tr(rr2, (rnd(q * 3) - .5) * 150, (rnd(q * 5) - .5) * 150); } for (var lf = 0; lf < 5; lf++) { var l = leafG(c, ['#8d6e63', '#a1887f', '#689f38'][lf % 3], 26, 10); l.setAttribute('transform', 'translate(' + P((rnd(lf * 7) - .5) * 120, (rnd(lf * 9) - .5) * 120) + ') rotate(' + lf * 70 + ')'); } S(c, 'path', { d: 'M-60 40 q30 -20 70 -6 t50 -20', stroke: '#a1887f', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }); }
        lensRim(g, sv, R); return g;
      });
      var L = [tag(sv, 0, 0, 'بسیار ریز', { size: 21, fill: '#8d4f2c', stroke: '#ffccbc' }), tag(sv, 0, 0, 'درشت', { size: 21, fill: '#8d6e3a', stroke: '#ffe0b2' }), tag(sv, 0, 0, 'ریز و درشت + تکّه‌های گیاه', { size: 19, fill: '#3e2723', stroke: '#d7ccc8' })];
      return function (u) {
        var T = 3.6, i = Math.floor(u / T) % 3, f = (u % T) / T, mv = ease(cl(f / .25)), pi = (i + 2) % 3;
        var x = u < T * .25 ? X[0] : lerp(X[pi], X[i], mv), y = 230 + Math.sin(u * 2) * 6;
        x = Math.min(x, 600); zooms.forEach(function (z, k) { var a = k === i ? cl((f - .1) * 6) : (k === pi ? 1 - cl((f - .05) * 6) : 0); if (u < T * .25 && k === 0) a = cl(u * 3); tr(z, x, y); op(z, a); });
        L.forEach(function (l, k) { l.show(k === i && f > .3 && f < .95 ? 1 : 0, 104, X[k]); });
      };
    },
    /* s9. ته‌نشین شدن در سه لیوان */
    settleCups: function (sv) {
      skyRect(sv, '#e3f2fd', '#fffde7'); S(sv, 'rect', { y: 444, width: 760, height: 84, fill: '#a1887f' });
      var ORD = [0, 2, 1], X = [150, 380, 610], TAU = [12, 3, 0.7], SED = [26, 40, 46], cups = ORD.map(function (si, i) {
        var s = SOILS[si], c = cupG(sv, sv, 140, 210); c.g.setAttribute('transform', 'translate(' + X[i] + ' 444)');
        S(c.inner, 'rect', { x: -80, y: -170, width: 160, height: 170, fill: 'rgba(129,212,250,.55)' });
        var sed = S(c.inner, 'rect', { x: -80, width: 160, fill: F.grad(sv, [[shade(s.col, .15), 0], [s.dark, 1]]) });
        var cloud = S(c.inner, 'rect', { x: -80, y: -170, width: 160, height: 170, fill: s.col });
        var bits = S(c.inner, 'g', {}); if (si === 2) for (var k = 0; k < 7; k++) { var l = leafG(bits, ['#8d6e63', '#689f38', '#a1887f'][k % 3], 14, 6); l.setAttribute('transform', 'translate(' + P(-50 + k * 16, -168 + (k % 2) * 4) + ') rotate(' + (80 + k * 25) + ')'); }
        var fall = []; for (var j = 0; j < 22; j++) fall.push(S(c.inner, 'circle', { r: s.fine * .8, fill: s.dark }));
        F.pill(sv, X[i], 486, s.name, { size: 19, fill: s.dark, stroke: '#fff' });
        return { c: c, s: s, sed: sed, cloud: cloud, bits: bits, fall: fall, tau: TAU[si === 0 ? 0 : si === 2 ? 1 : 2], hs: SED[si === 0 ? 0 : si === 2 ? 1 : 2], si: si };
      });
      var tm = counter(sv, 380, 60, '#0d47a1'), ok = tag(sv, X[2], 170, 'زود ته‌نشین شد ✔', { size: 19, fill: '#2e7d32', stroke: '#a5d6a7' }), mud = tag(sv, X[0], 170, 'هنوز گل‌آلود است', { size: 19, fill: '#8d4f2c', stroke: '#ffccbc' }), fl = tag(sv, X[1], 200, 'برگ و ریشه روی آب', { size: 17, fill: '#33691e', stroke: '#c5e1a5' });
      return function (u) {
        var stir = u < 1.6, tt = Math.max(0, u - 1.6);
        tm.setText(stir ? 'هم بزن! 🥄' : FA(Math.round(tt * 2)) + ' دقیقه');
        cups.forEach(function (C, i) {
          var p = stir ? 0 : 1 - Math.exp(-tt / C.tau), h = C.hs * p;
          C.sed.setAttribute('y', (-h).toFixed(1)); C.sed.setAttribute('height', (h + 1).toFixed(1));
          C.cloud.setAttribute('y', (-170 + (C.si === 1 ? 0 : 0)).toFixed(1)); op(C.cloud, (stir ? .9 : .9 * (1 - p)) * (C.si === 1 ? .8 : 1));
          C.fall.forEach(function (f, j) { var q = stir ? (u * 2 + j / 22) % 1 : ((tt / C.tau) * 1.5 + j / 22) % 1; var x = -55 + rnd(j * 3.7 + i) * 110 + (stir ? Math.sin(u * 8 + j) * 18 : 0), y = stir ? -160 + rnd(j * 1.3 + u) * 0 + ((u * 90 + j * 37) % 160) : -165 + q * (165 - h); f.setAttribute('cx', x.toFixed(1)); f.setAttribute('cy', y.toFixed(1)); op(f, stir ? .9 : (1 - p) * 1.2); });
          C.bits.setAttribute('transform', 'translate(' + P(Math.sin(u * 1.4) * 4, stir ? 40 * Math.sin(u * 5) + 60 : (1 - cl(tt * 1.5)) * 60) + ')');
        });
        ok.show(seg(u, 3, .5)); mud.show(seg(u, 6, .5)); fl.show(seg(u, 4.4, .5));
      };
    },
    /* s10. باغبان برگ‌ها را جمع می‌کند و رویشان خاک می‌ریزد */
    leafPile: function (sv) {
      var GY = 440; skyRect(sv, '#ffe0b2', '#fff3e0'); ground(sv, GY, '#8d6e63', '#6d4c41');
      var tr1 = treeG(sv, sv, { s: 1.5, cols: ['#ff9800', '#f57c00', '#ffb74d'] }); tr1.set(130, GY, 0, 1);
      var falling = []; for (var i = 0; i < 14; i++) falling.push(leafG(sv, ['#ff9800', '#e65100', '#ffb300', '#a1887f'][i % 4], 18, 8));
      var ground1 = []; for (var j = 0; j < 18; j++) { var l = leafG(sv, ['#ff9800', '#e65100', '#ffb300', '#8d6e63'][j % 4], 16, 7); ground1.push({ e: l, x: 230 + rnd(j * 3) * 320, r: rnd(j) * 360 }); }
      var pile = S(sv, 'g', {}); for (var k = 0; k < 22; k++) leafG(pile, ['#ff9800', '#e65100', '#ffb300', '#8d6e63'][k % 4], 20, 9).setAttribute('transform', 'translate(' + P(-70 + rnd(k * 2) * 140, -rnd(k * 5) * 50 * (1 - Math.abs(rnd(k * 2) - .5))) + ') rotate(' + k * 47 + ')');
      var soil = S(sv, 'path', { d: 'M-95 0 Q-70 -78 0 -84 Q70 -78 95 0 Z', fill: F.grad(sv, [['#8d6e63', 0], ['#5d4037', 1]]) });
      var man1 = person(sv, sv, { s: 1.12, dir: 1, shirt: '#2e7d32', pants: '#4e342e', beard: '#5d4037', hair: '#4e342e' });
      var tool = S(sv, 'g', {}), handle = S(tool, 'path', { stroke: '#8d6e63', 'stroke-width': 6, 'stroke-linecap': 'round' }), head = S(tool, 'path', { stroke: '#546e7a', 'stroke-width': 5, fill: '#90a4ae', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      var dirt = fixedBurst(sv, 12, { cols: ['#6d4c41', '#8d6e63', '#4e342e'], v: 170, ang: -1.2, spread: .8, life: .8, r: 4 });
      var T1 = tag(sv, 560, 100, 'برگ‌های پاییزی را جمع کن 🍂', { size: 20, fill: '#e65100', stroke: '#ffcc80' }), T2 = tag(sv, 560, 150, 'رویشان را با خاک بپوشان', { size: 20, fill: '#4e342e', stroke: '#d7ccc8' });
      var PX = 560;
      return function (u, dur) {
        var D = Math.max(8, dur || 10), sw = D * .5, rk = cl(u / sw), cov = seg(u, sw + .4, D - sw - 1);
        tr1.set(130, GY, Math.sin(u * 1.5) * 2, 1);
        falling.forEach(function (l, i) { var p = (u * .22 + i / 14) % 1; l.setAttribute('transform', 'translate(' + P(90 + rnd(i) * 120 + Math.sin(p * 9 + i) * 30, 260 + p * (GY - 260)) + ') rotate(' + (p * 500 + i * 30).toFixed(0) + ')'); });
        ground1.forEach(function (g, i) { var mv = seg(rk, i / 18 * .7, .3), x = lerp(g.x, PX + (i % 5 - 2) * 18, mv); g.e.setAttribute('transform', 'translate(' + P(x, GY - 3 - mv * 10) + ') rotate(' + g.r + ')'); op(g.e, 1 - seg(rk, i / 18 * .7 + .25, .05)); });
        var pk = cl(rk * 1.3); pile.setAttribute('transform', 'translate(' + P(PX, GY) + ') scale(' + Math.max(.001, pk).toFixed(3) + ')');
        soil.setAttribute('transform', 'translate(' + P(PX, GY) + ') scale(' + Math.max(.001, cov).toFixed(3) + ' ' + Math.max(.001, cov).toFixed(3) + ')'); op(soil, cov > 0 ? 1 : 0);
        var shovel = u > sw, c = shovel ? ((u - sw) * .9) % 1 : (u * .8) % 1, s2 = Math.sin(c * Math.PI * 2);
        var tipX = shovel ? PX - 100 + s2 * 30 : 400 + s2 * 60, tipY = GY - 4 - (shovel ? Math.max(0, -s2) * 50 : 0);
        var topX = tipX - (shovel ? 60 : 80), topY = GY - 150, h1 = [lerp(topX, tipX, .12), lerp(topY, tipY, .12)], h2 = [lerp(topX, tipX, .42), lerp(topY, tipY, .42)];
        handle.setAttribute('d', 'M' + P(topX, topY) + ' L' + P(tipX, tipY));
        head.setAttribute('d', shovel ? 'M' + P(tipX - 4, tipY - 14) + ' Q' + P(tipX + 14, tipY - 12) + ' ' + P(tipX + 18, tipY + 2) + ' Q' + P(tipX + 4, tipY + 10) + ' ' + P(tipX - 8, tipY + 2) + ' Z' : 'M' + P(tipX - 22, tipY) + ' H' + P(tipX + 22, tipY).replace(/ .*/, '') + ' M' + P(tipX - 20, tipY) + ' v8 M' + P(tipX - 10, tipY) + ' v8 M' + P(tipX, tipY) + ' v8 M' + P(tipX + 10, tipY) + ' v8 M' + P(tipX + 20, tipY) + ' v8');
        man1.set({ x: topX - 30, y: GY, lean: 14 + (shovel ? Math.max(0, -s2) * 10 : 0), hands: [h2, h1], t: u });
        dirt.set(shovel ? ((u - sw) * .9) % 1 - .55 : -1, tipX + 10, tipY - 10);
        T1.show(seg(u, .3, .5)); T2.show(seg(u, sw, .5));
      };
    },
    /* s10. برگ‌ها می‌پوسند و گیاخاک می‌شوند */
    humusLayers: function (sv) {
      var SY = 200; skyRect(sv, '#e1f5fe', '#f1f8e9');
      S(sv, 'rect', { x: 0, y: SY, width: 760, height: 328, fill: F.grad(sv, [['#a1887f', 0], ['#bcaaa4', 1]]) });
      for (var i = 0; i < 10; i++) rockG(sv, sv, 12 + (i % 3) * 6, { col: '#9e9e9e', seed: 100 + i }).setAttribute('transform', 'translate(' + P(40 + i * 76, 420 + (i % 3) * 30) + ')');
      var hum = S(sv, 'rect', { x: 0, y: SY, width: 760, fill: F.grad(sv, [['#2e1f16', 0], ['#4e342e', 1]]) });
      var hg = grains(sv, 220, 0, SY, 760, 90, ['#1b120c', '#5d4037', '#3e2723'], 1.4, 3.2, 21), hclip = S(F.defs(sv), 'clipPath', { id: 'hc' + (++uid) }), hr = S(hclip, 'rect', { x: 0, y: SY, width: 760 }); hg.setAttribute('clip-path', 'url(#' + hclip.id + ')');
      var leaves = []; for (var j = 0; j < 34; j++) { var l = leafG(sv, '#ff9800', 22, 10); leaves.push({ e: l, x: 14 + j * 22 + rnd(j) * 10, y: SY - 2 + rnd(j * 3) * 26, r: rnd(j * 7) * 360, d: rnd(j * 11) * .3 }); }
      var worms = [0, 1].map(function () { return S(sv, 'path', { stroke: '#e57373', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }); });
      var plant = beanG(sv, sv), mc = counter(sv, 120, 60, '#4e342e');
      var L = [tag(sv, 600, 150, 'برگ تازه', { size: 19, fill: '#e65100', stroke: '#ffcc80' }), tag(sv, 600, 150, 'برگ پوسیده', { size: 19, fill: '#6d4c41', stroke: '#d7ccc8' }), tag(sv, 620, 300, 'گیاخاک: تیره و پرغذا', { size: 20, fill: '#fff', stroke: '#8d6e63', bg: '#3e2723' })];
      return function (u, dur) {
        var D = Math.max(9, dur || 13), k = cl((u - .5) / (D - 2));
        leaves.forEach(function (L2, i) {
          var p = cl((k - L2.d) / .6), col = p < .5 ? mix('#ff9800', '#8d6e63', p * 2) : mix('#8d6e63', '#2e1f16', (p - .5) * 2);
          L2.e.firstChild.setAttribute('fill', col); L2.e.setAttribute('transform', 'translate(' + P(L2.x, L2.y + p * 16) + ') rotate(' + (L2.r + p * 40).toFixed(0) + ') scale(' + Math.max(.001, 1 - p * .8).toFixed(3) + ')'); op(L2.e, 1 - cl((p - .85) * 6));
        });
        var h = 90 * k; hum.setAttribute('height', h.toFixed(1)); hr.setAttribute('height', h.toFixed(1));
        worms.forEach(function (w, i) { var x0 = 160 + i * 340 + Math.sin(u * .5 + i) * 60, y0 = SY + 40 + i * 40, ph = u * 5; w.setAttribute('d', 'M' + P(x0, y0) + ' q12 ' + (8 * Math.sin(ph)) + ' 24 0 t24 0 t24 0'); op(w, cl(k * 3)); });
        plant.set(cl(k * 1.2), 380, SY, { sway: Math.sin(u * 1.6) * 3, yellow: 1 - k, root: cl(k * 1.2), rs: .6 });
        mc.setText(FA(Math.max(1, Math.round(k * 12))) + ' ماه');
        L[0].show(k < .3 ? 1 : 0); L[1].show(k >= .3 && k < .7 ? 1 : 0); L[2].show(seg(k, .6, .15));
      };
    },
    /* s11. دستکش و بیلچه، سپس شستن دست‌ها */
    handWash: function (sv) {
      var GY = 460; skyRect(sv, '#e8f5e9', '#ffffff'); S(sv, 'rect', { y: GY, width: 760, height: 68, fill: '#cfd8dc' });
      var A = S(sv, 'g', {}), B = S(sv, 'g', {});
      /* صحنهٔ ۱ */
      S(A, 'rect', { x: 380, y: 360, width: 300, height: 16, rx: 6, fill: '#8d6e63' }); S(A, 'rect', { x: 400, y: 376, width: 12, height: 84, fill: '#6d4c41' }); S(A, 'rect', { x: 648, y: 376, width: 12, height: 84, fill: '#6d4c41' });
      var pot = potG(A, sv, 130, 100); pot.g.setAttribute('transform', 'translate(560 360)'); S(pot.inner, 'rect', { x: -80, y: -96, width: 160, height: 96, fill: GARD });
      var kidA = person(A, sv, { s: 1.45, dir: 1, kid: true, shirt: '#00897b', pants: '#37474f', glove: '#80deea' });
      var trowel = S(A, 'g', {}); S(trowel, 'rect', { x: -4, y: -44, width: 8, height: 30, rx: 3, fill: '#ff7043' }); S(trowel, 'path', { d: 'M-10 -16 H10 L6 10 L0 18 L-6 10 Z', fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 2 });
      var dig = fixedBurst(A, 8, { cols: ['#5b4030', '#3e2a1e'], v: 120, ang: -1.9, spread: .8, life: .6, r: 3 });
      var gl = tag(sv, 200, 90, '🧤 دستکش یک‌بارمصرف و بیلچه', { size: 20, fill: '#00695c', stroke: '#80cbc4' });
      /* صحنهٔ ۲ */
      S(B, 'rect', { x: 400, y: 330, width: 280, height: 130, rx: 10, fill: '#eceff1', stroke: '#b0bec5', 'stroke-width': 3 }); S(B, 'path', { d: 'M420 330 Q540 400 660 330 Z', fill: '#cfd8dc' });
      S(B, 'path', { d: 'M560 330 V250 Q560 230 580 230 H620 V246 H590 Q584 246 584 254 V262', stroke: '#90a4ae', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' }); S(B, 'rect', { x: 592, y: 214, width: 34, height: 12, rx: 5, fill: '#e53935' });
      var water = S(B, 'path', { d: 'M584 268 V330', stroke: '#4fc3f7', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .85 });
      var soap = S(B, 'g', { transform: 'translate(650 316)' }); S(soap, 'rect', { x: -14, y: -30, width: 28, height: 40, rx: 6, fill: '#ce93d8' }); S(soap, 'rect', { x: -4, y: -42, width: 8, height: 14, fill: '#8e24aa' });
      var kidB = person(B, sv, { s: 1.45, dir: 1, kid: true, shirt: '#00897b', pants: '#37474f' });
      var bub = []; for (var i = 0; i < 12; i++) bub.push(S(B, 'circle', { r: 4 + (i % 3) * 3, fill: 'rgba(255,255,255,.7)', stroke: '#b3e5fc', 'stroke-width': 1.5 }));
      var wl = tag(sv, 200, 90, '🧼 دست‌ها را با آب و مایع دستشویی بشوی', { size: 20, fill: '#1565c0', stroke: '#90caf9' });
      return function (u, dur) {
        var D = Math.max(8, dur || 10), sw = D * .5, a = 1 - seg(u, sw, .6), b = seg(u, sw, .6);
        op(A, a); op(B, b);
        var c = (u * 1.1) % 1, s2 = Math.sin(c * Math.PI * 2), tx = 540 + s2 * 20, ty = 268 + Math.max(0, s2) * 30;
        trowel.setAttribute('transform', 'translate(' + P(tx, ty) + ') rotate(' + (20 + s2 * 20) + ')');
        kidA.set({ x: 405, y: GY, lean: 18, hands: [[tx - 2, ty - 30], [tx - 50, 300]], t: u }); dig.set(c - .2, 560, 266);
        var rb = Math.sin(u * 9) * 8; kidB.set({ x: 500, y: GY, lean: 12, hands: [[580 + rb, 300], [586 - rb, 306]], t: u });
        bub.forEach(function (e, i) { var p = (u * .6 + i / 12) % 1; tr(e, 584 + Math.sin(i * 2 + u * 3) * 24, 300 - p * 70); op(e, b * (1 - p)); });
        op(water, .6 + .3 * Math.sin(u * 20));
        gl.show(a > .5 ? seg(u, .3, .5) : 0); wl.show(b > .5 ? 1 : 0);
      };
    },
    /* s11. آب از سه خاک می‌گذرد */
    drainCups: function (sv) {
      skyRect(sv, '#e3f2fd', '#ffffff'); S(sv, 'rect', { y: 452, width: 760, height: 76, fill: '#bcaaa4' });
      var ORD = [0, 1, 2], X = [150, 380, 610], SPEED = [9, 1.6, 4];
      var set = ORD.map(function (si, i) {
        var s = SOILS[si], low = cupG(sv, sv, 130, 120); low.g.setAttribute('transform', 'translate(' + X[i] + ' 452)');
        for (var k = 1; k <= 4; k++) S(low.g, 'path', { d: 'M' + (-low.xAt(-k * 22)) + ' ' + (-k * 22) + ' h14', stroke: '#e53935', 'stroke-width': 2 });
        var lw = S(low.inner, 'rect', { x: -80, width: 160, fill: 'rgba(66,165,245,.7)' });
        var top = cupG(sv, sv, 118, 140, { stroke: '#78909c' }); top.g.setAttribute('transform', 'translate(' + X[i] + ' 340)');
        S(top.inner, 'rect', { x: -70, y: -110, width: 140, height: 110, fill: s.col }); grains(top.inner, Math.round(5000 / (s.fine * s.fine * 6)), -70, -110, 140, 110, [s.dark, shade(s.col, .25)], s.fine * .4, s.fine * .9, 30 + i);
        var wet = S(top.inner, 'rect', { x: -70, y: -110, width: 140, fill: 'rgba(13,71,161,.35)' }), pond = S(top.inner, 'rect', { x: -70, width: 140, fill: 'rgba(66,165,245,.75)' });
        var drops = [0, 1, 2].map(function (j) { return S(sv, 'path', { d: 'M0 -6 Q4 0 0 4 Q-4 0 0 -6 Z', fill: '#42a5f5' }); });
        F.pill(sv, X[i], 494, s.name, { size: 19, fill: s.dark, stroke: '#fff' });
        return { s: s, lw: lw, wet: wet, pond: pond, drops: drops, sp: SPEED[i], fin: s.pass[2] };
      });
      var tm = counter(sv, 380, 56, '#0d47a1'), jug = [0, 1, 2].map(function (i) { return S(sv, 'path', { stroke: '#4fc3f7', 'stroke-width': 7, 'stroke-linecap': 'round' }); });
      return function (u, dur) {
        var D = Math.max(9, dur || 13), pour = seg(u, .3, .4) * (1 - seg(u, 1.4, .3)), tt = Math.max(0, u - 1);
        tm.setText(FA(Math.min(30, Math.round(tt / (D - 1.5) * 30))) + ' دقیقه');
        set.forEach(function (C, i) {
          jug[i].setAttribute('d', 'M' + X[i] + ' 120 V' + (230 - 0)); op(jug[i], pour > .3 ? 1 : 0);
          var front = cl(tt / C.sp), pondH = Math.max(0, 22 * (1 - cl(tt / (C.sp * 1.2)))) * cl((u - .5) * 3);
          C.wet.setAttribute('height', (110 * front).toFixed(1)); C.pond.setAttribute('y', (-110 - pondH).toFixed(1)); C.pond.setAttribute('height', pondH.toFixed(1));
          var flow = cl((tt - C.sp) / (D - 1.5 - C.sp)) , lvl = (C.fin / 100) * 88 * (front >= 1 ? Math.min(1, .15 + flow) : 0);
          C.lw.setAttribute('y', (-lvl).toFixed(1)); C.lw.setAttribute('height', (lvl + 1).toFixed(1));
          C.drops.forEach(function (d, j) { var p = (u * (C.fin / 40 + .4) + j / 3) % 1; tr(d, X[i] + (j - 1) * 12, 344 + p * (100 - lvl)); op(d, front >= 1 && C.fin > 15 ? 1 - p * .5 : (front >= 1 ? (j === 0 ? 1 - p : 0) : 0)); });
        });
      };
    },
    /* s11. نمودار ستونی آب خارج‌شده */
    drainChart: function (sv) {
      skyRect(sv, '#fffde7', '#ffffff');
      var X0 = 110, Y0 = 440, Wc = 600, Hc = 320;
      S(sv, 'rect', { x: X0 - 20, y: Y0 - Hc - 30, width: Wc + 50, height: Hc + 80, rx: 18, fill: '#fff', stroke: '#e0e0e0', 'stroke-width': 3 });
      for (var k = 0; k <= 4; k++) { var y = Y0 - k * Hc / 4; S(sv, 'path', { d: 'M' + X0 + ' ' + y + ' H' + (X0 + Wc), stroke: '#eceff1', 'stroke-width': 2 }); F.text(sv, X0 - 30, y + 7, FA(k * 25), { size: 16, fill: '#607d8b' }); }
      S(sv, 'path', { d: 'M' + X0 + ' ' + (Y0 - Hc - 10) + ' V' + Y0 + ' H' + (X0 + Wc), stroke: '#455a64', 'stroke-width': 3, fill: 'none' });
      F.text(sv, X0 + 40, Y0 - Hc - 14, 'میلی‌لیتر', { size: 16, fill: '#455a64' });
      var T = ['۱۵ دقیقه', '۲۰ دقیقه', '۳۰ دقیقه'], bars = [];
      T.forEach(function (t, g) {
        var gx = X0 + 60 + g * 190; F.text(sv, gx + 60, Y0 + 30, t, { size: 18, fill: '#37474f' });
        [0, 1, 2].forEach(function (si, j) { var s = SOILS[si], b = S(sv, 'rect', { x: gx + j * 42, width: 36, rx: 5, fill: F.grad(sv, [[shade(s.col, .2), 0], [s.dark, 1]]) }), lb = F.text(sv, gx + j * 42 + 18, 0, FA(s.pass[g]), { size: 15, fill: '#263238' }); bars.push({ b: b, lb: lb, v: s.pass[g], g: g, j: j }); });
      });
      SOILS.forEach(function (s, j) { var lx = 640 - j * 130; S(sv, 'rect', { x: lx, y: 54, width: 22, height: 22, rx: 4, fill: s.col }); F.text(sv, lx - 44, 72, s.name, { size: 17, fill: '#37474f' }); });
      return function (u) {
        bars.forEach(function (B) { var p = seg(u, .6 + B.g * 2 + B.j * .3, 1), h = Hc * B.v / 100 * p; B.b.setAttribute('y', (Y0 - h).toFixed(1)); B.b.setAttribute('height', h.toFixed(1)); B.lb.setAttribute('y', (Y0 - h - 6).toFixed(1)); op(B.lb, p); });
      };
    },
    /* s12. فضای خالی میان ذرّه‌ها */
    poreZoom: function (sv) {
      skyRect(sv, '#e3f2fd', '#fffde7');
      var CX = [200, 560], R = 150;
      function circ(cx) { var g = S(sv, 'g', {}), c = S(g, 'g', { 'clip-path': clipD(sv, 'M' + (cx - R) + ' 260 A' + R + ' ' + R + ' 0 1 0 ' + (cx + R) + ' 260 A' + R + ' ' + R + ' 0 1 0 ' + (cx - R) + ' 260 Z') }); S(g, 'circle', { cx: cx, cy: 260, r: R, fill: 'none', stroke: '#455a64', 'stroke-width': 8 }); return c; }
      var a = circ(CX[0]), b = circ(CX[1]);
      S(a, 'rect', { x: CX[0] - R, y: 110, width: 2 * R, height: 300, fill: '#fff8e1' });
      for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) { var r = rockG(a, sv, 26 + rnd(i * 5 + j) * 4, { col: ['#e6c98a', '#d4b06a', '#f0dcae'][(i + j) % 3], seed: 200 + i * 5 + j, spk: 2, sq: .95 }); tr(r, CX[0] - 132 + i * 66, 128 + j * 66); }
      var dA = []; for (var k = 0; k < 10; k++) dA.push(S(a, 'path', { d: 'M0 -9 Q7 0 0 7 Q-7 0 0 -9 Z', fill: '#1e88e5' }));
      S(b, 'rect', { x: CX[1] - R, y: 110, width: 2 * R, height: 300, fill: '#a8653a' });
      for (var y = 0; y < 30; y++) for (var x = 0; x < 30; x++) S(b, 'ellipse', { cx: CX[1] - R + x * 10.5 + (y % 2) * 5, cy: 112 + y * 10, rx: 5.6, ry: 3.4, fill: ['#c27a4a', '#d99a6c', '#b06a3e'][(x + y) % 3] });
      var film = S(b, 'rect', { x: CX[1] - R, y: 110, width: 2 * R, fill: 'rgba(33,150,243,.35)' });
      var dB = []; for (var m = 0; m < 6; m++) dB.push(S(b, 'path', { d: 'M0 -9 Q7 0 0 7 Q-7 0 0 -9 Z', fill: '#1e88e5' }));
      var L = [tag(sv, CX[0], 60, 'ماسه: فضای خالی زیاد', { size: 20, fill: '#8d6e3a', stroke: '#ffe0b2' }), tag(sv, CX[1], 60, 'خاک رس: ذرّه‌های ریز و چسبیده', { size: 20, fill: '#8d4f2c', stroke: '#ffccbc' }), tag(sv, CX[0], 460, 'آب زود رد می‌شود 💨', { size: 19, fill: '#0d47a1', stroke: '#90caf9' }), tag(sv, CX[1], 460, 'آب در خاک می‌ماند 💧', { size: 19, fill: '#0d47a1', stroke: '#90caf9' })];
      return function (u) {
        dA.forEach(function (d, i) { var p = (u * .55 + i / 10) % 1, col = i % 4; tr(d, CX[0] - 99 + col * 66 + Math.sin(p * 20 + i) * 2, 100 + p * 330); });
        dB.forEach(function (d, i) { var p = Math.min(1, ((u * .06 + i / 6) % 1)); tr(d, CX[1] - 100 + i * 40, 100 + p * 70); op(d, 1 - cl((p - .7) * 4)); });
        var fh = Math.min(300, 40 + u * 18); film.setAttribute('height', fh.toFixed(1));
        L.forEach(function (l, i) { l.show(seg(u, .3 + i * .6, .5)); });
      };
    },
    /* s12. کدام گلدان بهتر رشد کرد؟ */
    farmSoil: function (sv) {
      skyRect(sv, '#e8f5e9', '#fffde7'); S(sv, 'rect', { y: 440, width: 760, height: 88, fill: '#bcaaa4' });
      var X = [150, 380, 610], ORD = [1, 0, 2], pl = [], drips = [], extra = [];
      ORD.forEach(function (si, i) {
        var s = SOILS[si], pot = potG(sv, sv, 150, 130); pot.g.setAttribute('transform', 'translate(' + X[i] + ' 440)');
        S(pot.inner, 'rect', { x: -90, y: -122, width: 180, height: 122, fill: s.col }); grains(pot.inner, 70, -90, -122, 180, 122, [s.dark, shade(s.col, .25)], s.fine * .4, s.fine * .9, 50 + i);
        if (si === 0) extra.push(S(sv, 'ellipse', { cx: X[i], cy: 440 - 122, rx: 0, ry: 6, fill: 'rgba(66,165,245,.75)' }));
        pl.push(beanG(sv, sv)); drips.push(si === 1 ? [0, 1, 2].map(function () { return S(sv, 'path', { d: 'M0 -6 Q4 0 0 4 Q-4 0 0 -6 Z', fill: '#42a5f5' }); }) : []);
        F.pill(sv, X[i], 482, s.name, { size: 19, fill: s.dark, stroke: '#fff' });
      });
      var T = [tag(sv, X[0], 110, 'آب زود رفت؛ پژمرده', { size: 17, fill: '#8d6e3a', stroke: '#ffe0b2' }), tag(sv, X[1], 110, 'آب ماند؛ زرد شد', { size: 17, fill: '#8d4f2c', stroke: '#ffccbc' }), tag(sv, X[2], 110, 'بهترین رشد! ⭐', { size: 19, fill: '#2e7d32', stroke: '#a5d6a7' })];
      var st = F.star(sv, 0, 0, 22, '#ffd54f');
      return function (u) {
        var k = cl(u / 5);
        pl[0].set(k * .8, X[0], 318, { wilt: seg(u, 3, 2) * .8, sway: Math.sin(u * 2) * 2, root: 0, hs: .8 });
        pl[1].set(k * .75, X[1], 318, { yellow: seg(u, 3, 2), sway: Math.sin(u * 2 + 1) * 2, root: 0, hs: .75 });
        pl[2].set(k, X[2], 318, { sway: Math.sin(u * 2 + 2) * 3, root: 0, hs: 1 });
        drips[0].forEach(function (d, j) { var p = (u * .9 + j / 3) % 1; tr(d, X[0] + (j - 1) * 16, 444 + p * 60); op(d, 1 - p); });
        extra[0].setAttribute('rx', (60 * seg(u, 1, 2)).toFixed(1));
        T.forEach(function (t, i) { t.show(seg(u, 3.5 + i * .5, .5)); }); F.twinkle(st, X[2] + 70, 170, u, 0, seg(u, 5, .5) * 1.2); if (u < 5) st.setAttribute('opacity', 0);
      };
    },
    /* s13. شخم در جهت شیب در برابر شخم در عرض شیب */
    rainSlope: function (sv) {
      skyRect(sv, '#90a4ae', '#cfd8dc');
      var cl1 = F.cloud(sv, 200, 70, .7, { fill: '#78909c' }), cl2 = F.cloud(sv, 560, 60, .7, { fill: '#78909c' }); void cl1; void cl2;
      var GY = 440, PX = [30, 400], loss = [];
      S(sv, 'rect', { y: GY, width: 760, height: 88, fill: '#8d6e63' });
      PX.forEach(function (x0, i) {
        var bl = [x0 + 20, GY], br = [x0 + 320, GY], tl = [x0 + 100, 190], trr = [x0 + 240, 190];
        S(sv, 'path', { d: 'M' + P(bl[0], bl[1]) + ' L' + P(tl[0], tl[1]) + ' Q' + P(x0 + 170, 170) + ' ' + P(trr[0], trr[1]) + ' L' + P(br[0], br[1]) + ' Z', fill: F.grad(sv, [['#a1887f', 0], ['#795548', 1]]) });
        var fur = S(sv, 'g', {}), flow = S(sv, 'g', {});
        if (i === 0) for (var k = 1; k < 9; k++) { var f = k / 9, a = [lerp(tl[0], trr[0], f), 190 - Math.sin(f * Math.PI) * 14], b = [lerp(bl[0], br[0], f), GY]; S(fur, 'path', { d: 'M' + P(a[0], a[1]) + ' L' + P(b[0], b[1]), stroke: '#5d4037', 'stroke-width': 4 }); S(flow, 'path', { d: 'M' + P(a[0], a[1]) + ' L' + P(b[0], b[1]), stroke: MUD, 'stroke-width': 5, 'stroke-dasharray': '14 18', fill: 'none', 'stroke-linecap': 'round' }); }
        else for (var m = 1; m < 8; m++) { var g = m / 8, y = lerp(190, GY, g), xl = lerp(tl[0], bl[0], g), xr = lerp(trr[0], br[0], g); S(fur, 'path', { d: 'M' + P(xl + 4, y) + ' Q' + P((xl + xr) / 2, y + 6) + ' ' + P(xr - 4, y), stroke: '#5d4037', 'stroke-width': 4, fill: 'none' }); S(flow, 'path', { d: 'M' + P(xl + 14, y - 3) + ' Q' + P((xl + xr) / 2, y + 3) + ' ' + P(xr - 14, y - 3), stroke: '#4fc3f7', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }); }
        var fan = S(sv, 'ellipse', { cx: x0 + 170, cy: GY + 14, rx: 0, ry: 12, fill: i ? 'rgba(79,195,247,.6)' : MUD });
        var trac = tractorG(sv, sv, { col: i ? '#43a047' : '#e53935' }); if (i) trac.set(x0 + 230, 190 + 0, 0, 0); else trac.set(x0 + 236, 200, 60, 0); trac.g.setAttribute('transform', trac.g.getAttribute('transform') + ' scale(.45)');
        var bar = S(sv, 'rect', { x: x0 + 70, y: 486, height: 18, rx: 9, fill: i ? '#43a047' : '#e53935' }); S(sv, 'rect', { x: x0 + 70, y: 486, width: 200, height: 18, rx: 9, fill: 'none', stroke: '#fff', 'stroke-width': 2 });
        F.text(sv, x0 + 300, 501, 'خاکِ رفته', { size: 15, fill: '#fff' });
        loss.push({ flow: flow, fan: fan, bar: bar, i: i });
      });
      var rain = rainG(sv, 70, [0, 100, 760, 320]);
      var T = [tag(sv, 200, 150, 'شخم در جهت شیب', { size: 20, fill: '#b71c1c', stroke: '#ffcdd2' }), tag(sv, 570, 150, 'شخم در عرض شیب', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' })];
      return function (u) {
        rain.set(u, seg(u, .3, 1));
        loss.forEach(function (L) {
          var k = seg(u, 1, 7);
          if (!L.i) Array.prototype.forEach.call(L.flow.childNodes, function (p) { p.setAttribute('stroke-dashoffset', (-u * 60).toFixed(1)); op(p, seg(u, .8, 1)); });
          else Array.prototype.forEach.call(L.flow.childNodes, function (p, j) { op(p, seg(u, 1 + j * .2, 1) * (.6 + .3 * Math.sin(u * 3 + j))); });
          L.fan.setAttribute('rx', ((L.i ? 30 : 150) * k).toFixed(1)); L.bar.setAttribute('width', ((L.i ? 30 : 190) * k).toFixed(1));
        });
        T.forEach(function (t, i) { t.show(seg(u, .2 + i * .4, .5)); });
      };
    },
    /* s13. باد و آب خاک را جابه‌جا می‌کنند */
    windErosion: function (sv) {
      var GY = 330; skyRect(sv, '#ffe0b2', '#fff8e1');
      var field = S(sv, 'path', { fill: F.grad(sv, [['#d7a86e', 0], ['#a1887f', 1]]) });
      var dust = []; for (var i = 0; i < 40; i++) dust.push(S(sv, 'circle', { r: 2 + rnd(i) * 3, fill: '#c69c6d' }));
      var cloudD = S(sv, 'ellipse', { rx: 120, ry: 40, fill: '#d7a86e', opacity: .35 });
      var streaks = []; for (var s = 0; s < 6; s++) streaks.push(S(sv, 'path', { d: 'M0 0 q20 -8 40 0 t40 0', stroke: '#fff', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }));
      /* رود گل‌آلود */
      S(sv, 'rect', { y: 380, width: 760, height: 148, fill: '#8d6e63' });
      S(sv, 'path', { d: 'M0 410 Q200 390 380 412 T760 404 V490 Q560 506 380 486 T0 492 Z', fill: F.grad(sv, [['#a1887f', 0], ['#795548', 1]]) });
      var chunks = []; for (var c = 0; c < 9; c++) chunks.push(rockG(sv, sv, 6 + (c % 3) * 3, { col: '#6d4c41', seed: 300 + c, spk: 0 }));
      var wv = [0, 1, 2].map(function () { return S(sv, 'path', { stroke: 'rgba(255,255,255,.4)', 'stroke-width': 3, fill: 'none' }); });
      var T = [tag(sv, 180, 90, '💨 باد خاک را می‌برد', { size: 21, fill: '#bf360c', stroke: '#ffccbc' }), tag(sv, 560, 370, '🌊 آب خاک را می‌برد', { size: 21, fill: '#4e342e', stroke: '#d7ccc8' })];
      return function (u) {
        var low = Math.min(18, u * 2.2);
        field.setAttribute('d', 'M0 ' + (GY - 10 + low * .4) + ' Q190 ' + (GY - 30 + low) + ' 380 ' + (GY - 14 + low * .6) + ' T760 ' + (GY - 20 + low) + ' V384 H0 Z');
        dust.forEach(function (d, i) { var p = (u * .4 + i / 40) % 1; d.setAttribute('cx', (p * 820 - 30).toFixed(1)); d.setAttribute('cy', (GY - 20 - p * 160 * rnd(i * 3) + Math.sin(p * 12 + i) * 8).toFixed(1)); op(d, Math.sin(p * Math.PI)); });
        cloudD.setAttribute('cx', ((u * 70) % 1000 - 120).toFixed(1)); cloudD.setAttribute('cy', (GY - 80).toFixed(1));
        streaks.forEach(function (s2, i) { var p = (u * .7 + i / 6) % 1; tr(s2, p * 860 - 80, 140 + i * 30); op(s2, Math.sin(p * Math.PI) * .8); });
        chunks.forEach(function (c2, i) { var p = (u * .12 + i / 9) % 1; tr(c2, p * 800 - 20, 446 + Math.sin(u * 2 + i) * 8 + (i % 3 - 1) * 14, 1, u * 90); });
        wv.forEach(function (w, i) { var o = (u * 50 + i * 40) % 80; w.setAttribute('d', 'M' + (-80 + o) + ' ' + (430 + i * 20) + ' q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0'); });
        T.forEach(function (t, i) { t.show(seg(u, .3 + i * 1.2, .5)); });
      };
    },
    /* s14. شخم نادرست، قطع درختان، چرای زیاد ← زمین برهنه */
    erosionCauses: function (sv) {
      skyRect(sv, '#e1f5fe', '#fffde7');
      var PX = [20, 267, 514], PW = 228, Y0 = 70, PH = 340, GY = 330, pn = [];
      function panel(i) { var g = S(sv, 'g', {}); S(g, 'rect', { x: PX[i], y: Y0, width: PW, height: PH, rx: 20, fill: F.grad(sv, [['#b3e5fc', 0], ['#e1f5fe', 1]]) }); var c = S(g, 'g', { 'clip-path': clipD(sv, 'M' + (PX[i] + 4) + ' ' + (Y0 + 4) + ' h' + (PW - 8) + ' v' + (PH - 8) + ' h' + (-(PW - 8)) + ' Z') }); S(c, 'rect', { x: PX[i], y: GY, width: PW, height: 90, fill: '#8d6e63' }); S(g, 'rect', { x: PX[i], y: Y0, width: PW, height: PH, rx: 20, fill: 'none', stroke: '#fff', 'stroke-width': 5 }); pn.push(g); return c; }
      /* ۱. شخم */
      var a = panel(0), grassA = S(a, 'rect', { x: PX[0], y: GY - 6, height: 10, fill: '#7cb342' }), tA = tractorG(a, sv, { col: '#e53935' }), dustA = []; for (var i = 0; i < 12; i++) dustA.push(S(a, 'circle', { r: 4 + rnd(i) * 6, fill: '#d7a86e', opacity: .6 }));
      /* ۲. قطع درختان */
      var b = panel(1), trees = [0, 1, 2].map(function (j) { var t = treeG(b, sv, { s: .7 }); return t; }), stumps = [0, 1, 2].map(function (j) { var s = stumpG(b, sv, PX[1] + 50 + j * 64, GY + 2, .9); return s; }), runoff = S(b, 'path', { d: 'M' + (PX[1] + 10) + ' ' + (GY + 30) + ' Q' + (PX[1] + 110) + ' ' + (GY + 50) + ' ' + (PX[1] + 220) + ' ' + (GY + 34), stroke: MUD, 'stroke-width': 10, fill: 'none', 'stroke-dasharray': '18 12', 'stroke-linecap': 'round' });
      var rainB = rainG(b, 24, [PX[1], Y0, PW, GY - Y0]);
      /* ۳. چرای دام */
      var c = panel(2), tufts = []; for (var k = 0; k < 14; k++) tufts.push(tuft(c, PX[2] + 12 + k * 15, GY + 2, 1.1, '#689f38'));
      var sheep = [0, 1, 2].map(function () { return sheepG(c, sv, .8); });
      var T = [tag(sv, PX[0] + PW / 2, 106, 'شخم نادرست', { size: 20, fill: '#b71c1c', stroke: '#ffcdd2' }), tag(sv, PX[1] + PW / 2, 106, 'قطع درختان', { size: 20, fill: '#4e342e', stroke: '#d7ccc8' }), tag(sv, PX[2] + PW / 2, 106, 'چرای زیاد دام', { size: 20, fill: '#33691e', stroke: '#c5e1a5' })];
      var res = tag(sv, 380, 470, 'زمین برهنه ← خاک بی‌پناه ← فرسایش', { size: 21, fill: '#fff', stroke: '#e53935', bg: '#c62828' });
      return function (u, dur) {
        var D = Math.max(9, dur || 11);
        pn.forEach(function (g, i) { op(g, seg(u, .1 + i * .8, .5)); }); T.forEach(function (t, i) { t.show(seg(u, .3 + i * .8, .5)); });
        var px = PX[0] + 230 - ((u * 40) % 300); tA.set(px, GY + 2, 0, -u * 200); tA.g.setAttribute('transform', tA.g.getAttribute('transform') + ' scale(.62)');
        grassA.setAttribute('width', Math.max(0, px - PX[0] + 50).toFixed(1));
        dustA.forEach(function (d, i) { var p = (u * .9 + i / 12) % 1; d.setAttribute('cx', (px + 80 + p * 70).toFixed(1)); d.setAttribute('cy', (GY - 10 - p * 50).toFixed(1)); op(d, (1 - p) * .6); });
        trees.forEach(function (t, j) { var f = seg(u, 1.5 + j * 1.1, .8); t.set(PX[1] + 50 + j * 64, GY + 2, f * 90 + Math.sin(u * 2) * 2, 1); t.g.setAttribute('transform', 'translate(' + P(PX[1] + 50 + j * 64, GY + 2) + ') rotate(' + (f * 88).toFixed(1) + ') scale(.7)'); op(t.g, 1 - seg(u, 2.5 + j * 1.1, .4)); });
        stumps.forEach(function (s, j) { op(s, seg(u, 1.8 + j * 1.1, .2)); });
        var rk = seg(u, 5, .8); rainB.set(u, rk); op(rainB.g, rk); runoff.setAttribute('stroke-dashoffset', (-u * 40).toFixed(1)); op(runoff, rk);
        sheep.forEach(function (s, j) { var x = PX[2] + 200 - ((u * 14 + j * 60) % 230); s.set(x, GY + 2, u + j, 1); });
        tufts.forEach(function (tf, k) { var eaten = seg(u, 1 + k * (D - 3) / 14, .4); op(tf, 1 - eaten); });
        res.show(seg(u, D * .6, .6));
      };
    },
    /* s14. نگهبانان خاک: پلکان، درخت، شخم در عرض شیب */
    saveSoil: function (sv) {
      var GY = 460; skyRect(sv, '#b3e5fc', '#e8f5e9'); var sun = F.sun(sv, 70, 60, 26, { face: false });
      var N = 6, X0 = 40, X1 = 600, Y0 = GY, Y1 = 250, xs = [], i;
      for (i = 0; i <= N; i++) xs.push(lerp(X0, X1, i / N));
      var hill = S(sv, 'path', { fill: F.grad(sv, [['#a5d6a7', 0], ['#8d6e63', .08], ['#6d4c41', 1]]) }), edge = S(sv, 'path', { stroke: '#558b2f', 'stroke-width': 6, fill: 'none', 'stroke-linejoin': 'round' });
      S(sv, 'rect', { x: 600, y: Y1, width: 160, height: GY - Y1 + 70, fill: '#6d4c41' }); S(sv, 'rect', { y: GY, width: 760, height: 70, fill: '#5d4037' });
      var water = S(sv, 'path', { d: 'M0 ' + (GY + 24) + ' H760', stroke: '#4fc3f7', 'stroke-width': 10, 'stroke-dasharray': '30 14', fill: 'none' });
      var trees = []; for (i = 0; i < N; i++) trees.push(treeG(sv, sv, { s: .55 }));
      var grass = []; for (i = 0; i < 18; i++) grass.push(tuft(sv, 0, 0, 1, '#43a047'));
      var rain = rainG(sv, 40, [40, 120, 600, 300]);
      var kid = person(sv, sv, { s: 1.2, dir: -1, kid: true, shirt: '#ef6c00', pants: '#37474f' });
      var T = [tag(sv, 290, 70, 'زمین شیب‌دار را پلکانی کن', { size: 19, fill: '#33691e', stroke: '#c5e1a5' }), tag(sv, 290, 112, 'درخت و گیاه بکار 🌳', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }), tag(sv, 290, 154, 'از چرای زیاد دام جلوگیری کن', { size: 19, fill: '#4e342e', stroke: '#d7ccc8' })];
      function yAt(x, k) { var lin = lerp(Y0, Y1, (x - X0) / (X1 - X0)); return lin; }
      return function (u, dur) {
        sun.set(u);
        var D = Math.max(8, dur || 10), k = seg(u, .5, D * .3), tk = seg(u, D * .3, D * .3), gk = seg(u, D * .5, D * .3);
        var pts = [[X0, Y0]];
        for (i = 0; i < N; i++) { var xa = xs[i], xb = xs[i + 1], ya = yAt(xa), yb = yAt(xb); pts.push([lerp(xa, xa + 4, k), lerp(ya, yb, k)]); pts.push([xb, yb]); }
        var d = 'M' + pts.map(function (p) { return P(p[0], p[1]); }).join(' L');
        hill.setAttribute('d', d + ' L' + P(X1, GY + 70) + ' L' + P(X0, GY + 70) + ' Z'); edge.setAttribute('d', d);
        trees.forEach(function (t, j) { var x = (xs[j] + xs[j + 1]) / 2 + 10, y = lerp(yAt(xs[j]), yAt(xs[j + 1]), k) + (1 - k) * (yAt(x) - yAt(xs[j + 1])); t.set(x, y, Math.sin(u * 1.5 + j) * 2, seg(tk, j / N * .6, .4)); });
        grass.forEach(function (g, j) { var seg2 = j % N, x = lerp(xs[seg2], xs[seg2 + 1], .2 + (j / N | 0) * .25), y = lerp(yAt(xs[seg2]), yAt(xs[seg2 + 1]), k) + (1 - k) * (yAt(x) - yAt(xs[seg2 + 1])); g.setAttribute('transform', 'translate(' + P(x, y) + ') scale(' + Math.max(.001, gk).toFixed(3) + ')'); });
        rain.set(u, seg(u, D * .55, 1)); water.setAttribute('stroke-dashoffset', (-u * 50).toFixed(1));
        kid.set({ x: 690, y: Y1, t: u, talk: true, hands: [[650, Y1 - 90 - Math.abs(Math.sin(u * 4)) * 20], [672, Y1 - 50]] });
        T.forEach(function (t, j) { t.show(seg(u, .4 + j * D * .25, .5)); });
      };
    },
    /* s15. آفرین نگهبان خاک! */
    celebrate: function (sv) {
      skyRect(sv, '#fff8e1', '#e8f5e9'); var st = sparkles(sv, 22, [20, 20, 720, 480], '#ffd54f');
      var pile = S(sv, 'g', { transform: 'translate(380 430)' }); pileG(pile, sv, 300, 90, SOILS[2], 31);
      var plant = beanG(sv, sv), kids = [boy(sv, 150, 300, { s: 1, shirt: '#1565c0' }), boy(sv, 610, 300, { s: 1, shirt: '#2e7d32', flip: true })];
      var badge = S(sv, 'g', {}); S(badge, 'circle', { r: 70, fill: F.grad(sv, [['#ffe082', 0], ['#ffb300', 1]]), stroke: '#ff8f00', 'stroke-width': 6 }); F.text(badge, 0, -6, 'نگهبان', { size: 24, fill: '#5d4037' }); F.text(badge, 0, 26, 'خاک', { size: 30, fill: '#3e2723' });
      var conf = fixedBurst(sv, 40, { cols: COL, v: 380, spread: 2.6, life: 2.2, rect: true, g: 300 });
      return function (u) {
        twinkleAll(st, u, .9); plant.set(seg(u, .2, 2.5), 380, 344, { sway: Math.sin(u * 2) * 4, root: 0 });
        kids.forEach(function (k, i) { k.set(u, { jump: seg(u, 1, .5), talk: true, arm: -130 + Math.sin(u * 6 + i) * 20, arm2: 130 + Math.sin(u * 6 + i) * 20 }); });
        F.pop(badge, 380, 140 + Math.sin(u * 2) * 5, seg(u, 1.2, .8), 1); conf.set((u - 1.4) % 2.6, 380, 150);
      };
    }
  };

  /* ═════════════ بازی‌ها و آزمایشگاه‌ها ═════════════ */
  function tapEl(el, label, fn) {
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', 0); el.setAttribute('aria-label', label); el.style.cursor = 'pointer';
    el.addEventListener('click', fn); el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function imgRow(root, G, list) { var d = G.el('div', 'ol-center', root); list.forEach(function (f) { var im = G.el('img', '', d); im.src = G.img(f[0]); im.alt = f[1]; im.loading = 'lazy'; im.style.width = (f[2] || 46) + '%'; im.style.maxWidth = (f[3] || 260) + 'px'; im.style.margin = '4px'; im.style.borderRadius = '12px'; }); return d; }
  /* نمای بزرگ‌شدهٔ ذرّه‌های یک خاک در دایره‌ای به شعاع R (مبدأ: مرکز) */
  function zoomG(parent, sv, si, R) {
    var g = S(parent, 'g', {}), c = S(g, 'g', { 'clip-path': clipD(sv, 'M' + (-R) + ' 0 A' + R + ' ' + R + ' 0 1 0 ' + R + ' 0 A' + R + ' ' + R + ' 0 1 0 ' + (-R) + ' 0 Z') }), k = R / 92;
    S(c, 'circle', { r: R, fill: si === 1 ? '#f3e0b5' : si === 0 ? '#d79a6c' : '#6d4c41' });
    if (si === 0) grains(c, Math.round(900 * k * k), -R, -R, 2 * R, 2 * R, ['#c27a4a', '#a8653a', '#d99a6c', '#8d4f2c'], 1.2, 2.4, 5);
    else if (si === 1) { for (var q = 0; q < 30; q++) { var rr = rockG(c, sv, (12 + rnd(q) * 6) * k, { col: ['#e6c98a', '#f0dcae', '#d4b06a', '#c9a45e', '#fff3d6'][q % 5], seed: 70 + q, spk: 1, sq: .9 }); tr(rr, -R + 18 * k + (q % 6) * 32 * k + (Math.floor(q / 6) % 2) * 14 * k, -R + 16 * k + Math.floor(q / 6) * 34 * k); } }
    else { grains(c, Math.round(260 * k * k), -R, -R, 2 * R, 2 * R, ['#3e2a1e', '#5b4030', '#7a5a45', '#2e1f16'], 1.5, 4, 9); for (var j = 0; j < 8; j++) tr(rockG(c, sv, (7 + rnd(j + 3) * 5) * k, { col: ['#8d6e63', '#a1887f', '#6d4c41'][j % 3], seed: 90 + j, spk: 0 }), (rnd(j * 3) - .5) * 1.6 * R, (rnd(j * 5) - .5) * 1.6 * R); for (var l = 0; l < 5; l++) leafG(c, ['#8d6e63', '#a1887f', '#689f38'][l % 3], 26 * k, 10 * k).setAttribute('transform', 'translate(' + P((rnd(l * 7) - .5) * 1.3 * R, (rnd(l * 9) - .5) * 1.3 * R) + ') rotate(' + l * 70 + ')'); }
    lensRim(g, sv, R); return g;
  }

  /* ۱. سنگ‌ها در قوطی (صفحهٔ ۸۰) */
  var RNAME = ['سنگ گچ', 'سنگ خارا', 'ماسه‌سنگ', 'سنگ سیاه', 'سنگ رُسی', 'قلوه‌سنگ'];
  function shakeGame(root, G) {
    root.innerHTML = ''; var M = 0, pred = {}, stage = 0, shakes = 0, level = 0;
    imgRow(root, G, [['rocks.jpg', 'سنگ‌های رنگارنگ کتاب'], ['can.jpg', 'تکان دادن قوطی سنگ‌ها']]);
    para(root, G, '<b>فعّالیت صفحهٔ ۸۰:</b> اوّل <b>پیش‌بینی کن</b>: روی سنگ‌هایی بزن که فکر می‌کنی با تکان خوردن در قوطی <b>خرد می‌شوند</b>. بعد آنها را در قوطی بریز و تکان بده.');
    var sv = sim(root, G, 760, 450, 'میز آزمایش با شش سنگ و یک قوطی فلزّی', 720), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#fff8e1', '#ffe0b2'); S(sv, 'rect', { y: 210, width: 760, height: 240, fill: '#d7b98a' }); S(sv, 'rect', { y: 204, width: 760, height: 10, fill: '#bf9f6f' });
    var rocks = CANROCKS.map(function (r, i) {
      var x = 70 + i * 124, g = S(sv, 'g', { transform: 'translate(' + x + ' 120)' }), whole = rockG(g, sv, 34, { col: r.col, seed: i + 1, spk: 3 });
      var after = S(g, 'g', { opacity: 0 }); if (r.soft) { for (var j = 0; j < 7; j++) tr(rockG(after, sv, 6 + (j % 3) * 2, { col: r.col, seed: i * 9 + j, spk: 0 }), (j - 3) * 9, 20 - (j % 2) * 9); grains(after, 26, -34, 22, 68, 8, [r.col, shade(r.col, -.2)], 1, 2.2, i); } else rockG(after, sv, 31, { col: r.col, seed: i + 1, spk: 3, n: 11 });
      var mark = S(g, 'g', { opacity: 0, transform: 'translate(30 -30)' }); S(mark, 'circle', { r: 14, fill: '#e65100', stroke: '#fff', 'stroke-width': 3 }); F.text(mark, 0, 7, '✓', { size: 18, fill: '#fff' });
      F.text(sv, x, 186, RNAME[i], { size: 17, fill: '#4e342e' });
      tapEl(g, RNAME[i] + ': پیش‌بینی خرد شدن', function () { if (stage) return; pred[i] = !pred[i]; mark.setAttribute('opacity', pred[i] ? 1 : 0); g.setAttribute('aria-pressed', pred[i] ? 'true' : 'false'); snd('pop'); });
      return { g: g, whole: whole, after: after, mark: mark };
    });
    var can = canG(sv, sv); op(can.g, 0);
    var bar = S(sv, 'rect', { x: 230, y: 420, height: 16, rx: 8, fill: '#e65100' }); S(sv, 'rect', { x: 230, y: 420, width: 300, height: 16, rx: 8, fill: 'none', stroke: '#8d6e63', 'stroke-width': 2 });
    say(msg, true, 'روی سنگ‌هایی بزن که فکر می‌کنی خرد می‌شوند (می‌توانی چندتا را انتخاب کنی).');
    var go = mkBtn(ctl, G, 'سنگ‌ها را در قوطی بریز ⬅', function () {
      if (!Object.keys(pred).some(function (k) { return pred[k]; })) { say(msg, false, 'اوّل دست‌کم یک سنگ را برای پیش‌بینی انتخاب کن.'); return; }
      stage = 1; go.remove(); rocks.forEach(function (r) { op(r.g, .25); }); op(can.g, 1); snd('clank');
      say(msg, true, 'درِ قوطی را بستیم. حالا دکمه را نگه دار تا قوطی تکان بخورد!'); hb.el.style.display = '';
    }, 'big');
    var hb = holdBtn(ctl, G, '🥫 نگه دار و تکان بده', 'big green'); hb.el.style.display = 'none';
    function openCan() {
      stage = 3; hb.el.remove(); snd('ding');
      var right = 0, wrong = 0; CANROCKS.forEach(function (r, i) { op(rocks[i].g, 1); op(rocks[i].whole, 0); op(rocks[i].after, 1); if (!!pred[i] === !!r.soft) right++; else wrong++; });
      M += wrong > 2 ? 2 : wrong > 0 ? 1 : 0;
      say(msg, wrong === 0, wrong === 0 ? 'آفرین! پیش‌بینی‌ات کاملاً درست بود: سنگ‌های نرم خرد شدند و سنگ‌های سخت سالم ماندند.' : 'نتیجه را ببین: ' + FA(right) + ' پیش‌بینی درست بود. سنگ گچ، ماسه‌سنگ و سنگ رُسی نرم‌اند و خرد شدند؛ بقیه سخت‌اند.');
      asks(qa, G, [
        { id: 'shake-which', q: 'کدام سنگ‌ها بیشتر خرد شدند؟', opts: ['سنگ‌های نرم مثل گچ و ماسه‌سنگ', 'سنگ‌های سخت مثل خارا و قلوه‌سنگ', 'همه به یک اندازه'], why: 'درست! سنگ‌های نرم زودتر خرد می‌شوند.' },
        { id: 'shake-same', q: 'آیا قطعه‌های به دست آمده از نظر رنگ و اندازه یکسان‌اند؟', opts: ['نه؛ رنگ و اندازه‌شان فرق دارد', 'بله؛ همه یک رنگ و یک اندازه‌اند'], why: 'آفرین! هر سنگ رنگ خودش را دارد و ریز یا درشت خرد می‌شود.' },
        { id: 'shake-why', q: 'پس چرا رنگ و اندازهٔ ذرّه‌های خاک‌ها متفاوت است؟', opts: ['چون از خرد شدن سنگ‌های مختلف ساخته شده‌اند', 'چون باران آنها را رنگ کرده است', 'چون بعضی خاک‌ها تازه‌اند'], why: 'درست! خاک‌های گوناگون از سنگ‌های گوناگون درست شده‌اند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 4, 4); again(w, G, function () { shakeGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      var on = stage === 1 && hb.down;
      if (on) { shakes = Math.min(1, shakes + dt / 4); if (Math.random() < dt * 9) snd('clank'); if (shakes >= 1) { stage = 2; hb.down = false; hb.el.disabled = true; say(msg, true, 'خوب تکانش دادی! حالا درِ قوطی را باز کن.'); mkBtn(ctl, G, 'درِ قوطی را باز کن 🔓', function (e) { e.target.remove(); openCan(); }, 'big'); } }
      level = shakes * 2.99; bar.setAttribute('width', (300 * shakes).toFixed(1));
      if (stage >= 1 && stage < 3) can.set(380 + (on ? Math.sin(t * 30) * 16 : 0), 310 + (on ? Math.cos(t * 26) * 6 : 0), on ? Math.sin(t * 22) * 8 : 0, 0, level, t, on ? 1 : .05);
      else if (stage === 3) { can.set(380, 310, 0, 1, level, t, 0); }
    });
  }

  /* ۲. کاوشگری لوبیا و گلوله‌های رُسی (صفحه‌های ۸۱ و ۸۲) */
  function beanGame(root, G) {
    root.innerHTML = ''; var M = 0, step = 0, week = 0, watered = false, k = 0, kT = 0, broken = 0;
    imgRow(root, G, [['mat-plant.jpg', 'وسایل کاوشگری: خاک رس، ماسه، خاک باغچه، قاشق، آب و گلدان کوچک', 30, 160], ['beanpot.jpg', 'گیاه لوبیا و گلوله‌های رُسی بعد از شکستن گلدان', 46, 240]]);
    para(root, G, '<b>کاوشگری صفحهٔ ۸۱:</b> گلدان را <b>به ترتیب درست</b> پر کن. بعد چهار هفته به لوبیا آب بده و در آخر گلدان را بشکن.');
    var sv = sim(root, G, 760, 470, 'گلدان با نمای برش: گلوله‌های رُسی، ماسه، خاک باغچه و لوبیا', 640), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#e8f5e9', '#fffde7'); S(sv, 'rect', { y: 450, width: 760, height: 20, fill: '#bcaaa4' });
    var pot = potG(sv, sv, 300, 310), I = pot.inner, PX = 330, PY = 452; pot.g.setAttribute('transform', 'translate(' + PX + ' ' + PY + ')');
    var Lb = S(I, 'g', { opacity: 0 }), balls = []; S(Lb, 'rect', { x: -160, y: -110, width: 320, height: 110, fill: '#d9b48f' });
    for (var i = 0; i < 14; i++) { var bx = -110 + (i % 5) * 52 + (Math.floor(i / 5) % 2) * 24, by = -18 - Math.floor(i / 5) * 34; if (Math.abs(bx) > pot.xAt(by) - 10) continue; var bg2 = S(Lb, 'g', { transform: 'translate(' + P(bx, by) + ')' }); S(bg2, 'circle', { r: 17, fill: F.grad(sv, [['#dda57a', 0], ['#a8693f', 1]], { radial: 1, cx: '35%', cy: '30%' }) }); balls.push({ x: bx, y: by, ck: S(bg2, 'path', { d: 'M-4 -15 L2 -6 L-3 2 L4 10 M2 -6 L10 -10', stroke: '#5d3a1a', 'stroke-width': 2.4, fill: 'none', opacity: 0 }) }); }
    var Ls = S(I, 'g', { opacity: 0 }); S(Ls, 'rect', { x: -160, y: -165, width: 320, height: 55, fill: SAND }); grains(Ls, 90, -160, -165, 320, 55, ['#d4b06a', '#f3dfb0', '#c9a45e'], 1.5, 3, 4);
    var Lg = S(I, 'g', { opacity: 0 }); S(Lg, 'rect', { x: -160, y: -245, width: 320, height: 80, fill: GARD }); grains(Lg, 80, -160, -245, 320, 80, ['#3e2a1e', '#7a5a45', '#6d4c41'], 1.5, 3.2, 8);
    var plant = beanG(sv, sv); op(plant.g, 0);
    var spr = S(sv, 'g', { opacity: 0 }); sprayerG(spr, sv); var ms = mist(sv, 18), sprT = -9;
    var wk = counter(sv, 640, 60, '#2e7d32'); op(wk.g, 0); var meter = tag(sv, 640, 110, '', { size: 17, fill: '#0277bd', stroke: '#b3e5fc' });
    var STEPS = [['گلوله‌های رُسی خشک (یک‌سوم گلدان)', Lb], ['یک لایه ماسه', Ls], ['خاک باغچه', Lg], ['دانهٔ لوبیای خیس‌خورده', plant.g]];
    var opts = G.el('div', 'ol-opts', ctl);
    G.shuffle(STEPS.map(function (s, i) { return [s, i]; })).forEach(function (p) {
      var b = G.el('button', 'ol-opt', opts, p[0][0]); b.type = 'button';
      b.onclick = function () {
        if (step >= 4 || b.classList.contains('ok')) return;
        var ok = p[1] === step; G.answer({ id: 'bean-step' + (step + 1), q: 'مرحلهٔ ' + FA(step + 1) + ' پر کردن گلدان', ans: p[0][0], correct: STEPS[step][0], ok: ok });
        if (!ok) { M++; say(msg, false, 'این مرحلهٔ ' + FA(step + 1) + ' نیست. از ته گلدان شروع کن: اوّل چه چیزی پایین‌تر است؟'); b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 700); return; }
        b.classList.add('ok'); b.disabled = true; op(p[0][1], 1); snd('pop'); step++;
        if (step < 4) say(msg, true, 'درست! حالا مرحلهٔ ' + FA(step + 1) + '.');
        else { opts.remove(); grow(); }
      };
    });
    say(msg, true, 'مرحلهٔ ۱: اوّل چه چیزی را در گلدان می‌ریزیم؟');
    function grow() {
      op(wk.g, 1); op(spr, 1); week = 0; wk.setText('هفتهٔ ۰'); meter.setText('خاک خشک است'); meter.show(1);
      say(msg, true, 'آفرین! لوبیا کاشته شد. هر هفته با آب‌فشان آب بده، بعد «یک هفته بعد» را بزن.');
      mkBtn(ctl, G, '💦 آب‌فشان', function () { watered = true; sprT = performance.now() / 1000; snd('splash'); meter.setText('خاک مرطوب است 💧'); }, 'big');
      mkBtn(ctl, G, '⏭ یک هفته بعد', function () {
        if (week >= 4) return;
        if (!watered) { M++; snd('thud'); say(msg, false, 'خاک خشک است! لوبیا بدون آب رشد نمی‌کند. اوّل آب بده.'); return; }
        week++; watered = false; kT = week / 4; wk.setText('هفتهٔ ' + FA(week)); meter.setText('خاک دارد خشک می‌شود');
        say(msg, true, week < 4 ? 'هفتهٔ ' + FA(week) + ': لوبیا رشد کرد. ریشه‌ها را زیر خاک ببین!' : 'چهار هفته گذشت. حالا گلدان را بشکن!');
        if (week === 4) { ctl.innerHTML = ''; mkBtn(ctl, G, '🔨 گلدان را بشکن', function () { ctl.innerHTML = ''; broken = performance.now() / 1000; snd('crack'); say(msg, true, 'گلدان شکست! خاک را کنار زدیم؛ ریشه‌ها و گلوله‌ها را ببین.'); setTimeout(ask3, 1400); }, 'big green'); }
      });
    }
    function ask3() {
      asks(qa, G, [
        { id: 'bean-roots', q: 'ریشه‌ها با گلوله‌های رُسی چه کردند؟', opts: ['از لایشان رد شدند و بعضی را ترک انداختند', 'آنها را آب کردند', 'هیچ کاری نکردند'], why: 'درست! ریشه‌ها به گلوله‌ها فشار آوردند.' },
        { id: 'bean-result', q: 'از این کاوشگری چه نتیجه‌ای می‌گیری؟', opts: ['ریشهٔ گیاهان سنگ‌ها را می‌شکنند و به ساخته شدن خاک کمک می‌کنند', 'گیاهان سنگ را می‌خورند', 'لوبیا فقط در ماسه رشد می‌کند'], why: 'آفرین! گیاهان هم سازندهٔ خاک‌اند.' },
        { id: 'bean-why', q: 'چرا ریشه در شکاف سنگ، سنگ را می‌شکند؟', opts: ['چون بزرگ‌تر می‌شود و جای بیشتری لازم دارد', 'چون ریشه داغ است', 'چون ریشه تیز است'], why: 'درست! ریشه برای خودش جا باز می‌کند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 7, 7); again(w, G, function () { beanGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      k += (kT - k) * Math.min(1, dt * 2);
      plant.set(step >= 4 ? Math.max(.05, k) : 0, PX, PY - 245, { sway: Math.sin(t * 1.8) * 4, rs: 1.35, root: cl(k * 1.15) });
      balls.forEach(function (b, j) { var near = Math.abs(b.x) < 100 && b.y > -110; b.ck.setAttribute('opacity', near ? cl((k - .55 - j * .02) * 4) : 0); });
      var sp = t - sprT; spr.setAttribute('transform', 'translate(' + P(500, 150 + Math.sin(t) * 5) + ') scale(-1 1)'); ms(500, 152, cl(sp / 1.2), sp < 1.2 ? 1 : 0);
      if (broken) { var b2 = cl((t - broken) / 1); op(Lg, 1 - b2); op(Ls, 1 - b2); pot.g.querySelectorAll('path, rect').forEach(function (e) { if (e.parentNode === pot.g) e.setAttribute('opacity', (1 - b2).toFixed(2)); }); }
    });
  }

  /* ۳. یخ در بطری و در شکاف سنگ (صفحهٔ ۸۳) */
  function freezeGame(root, G) {
    root.innerHTML = ''; var M = 0, ph = 0, temp = 20, iceK = 0, water = 0, frozen = false, opened = 0, nights = 0, brk = 0;
    imgRow(root, G, [['bottleice.jpg', 'بطری پر از یخ', 30, 170], ['icecrack.jpg', 'سه مرحلهٔ یخ زدن آب در شکاف سنگ', 60, 420]]);
    var intro = para(root, G, '<b>فعّالیت صفحهٔ ۸۳:</b> بطری پر از آب را در فریزر بگذار و دمای فریزر را پایین بیاور. ببین چه می‌شود.');
    var sv = sim(root, G, 760, 460, 'فریزر با بطری آب و دماسنج', 640), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var A = S(sv, 'g', {}), B = S(sv, 'g', { opacity: 0 });
    S(A, 'rect', { width: 760, height: 460, fill: '#e3f2fd' });
    S(A, 'rect', { x: 120, y: 30, width: 300, height: 410, rx: 22, fill: F.grad(sv, [['#eceff1', 0], ['#cfd8dc', 1]]), stroke: '#90a4ae', 'stroke-width': 5 }); S(A, 'rect', { x: 142, y: 52, width: 256, height: 366, rx: 12, fill: F.grad(sv, [['#e1f5fe', 0], ['#b3e5fc', 1]]) });
    var bt = bottleG2(A, sv, 96, 280); bt.g.setAttribute('transform', 'translate(270 410)');
    var lvl = S(A, 'path', { d: '', stroke: '#e53935', 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: 0 });
    var TX = 540; S(A, 'rect', { x: TX - 14, y: 60, width: 28, height: 300, rx: 14, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 }); S(A, 'circle', { cx: TX, cy: 374, r: 24, fill: '#e53935' });
    var merc = S(A, 'rect', { x: TX - 7, width: 14, rx: 7, fill: '#e53935' }); S(A, 'path', { d: 'M' + (TX - 26) + ' 240 H' + (TX + 30), stroke: '#1e88e5', 'stroke-width': 3 }); F.text(A, TX + 56, 246, '۰°', { size: 20, fill: '#1e88e5' });
    var tv = counter(A, 660, 120, '#0d47a1');
    /* بخش ۲: سنگ کوهستان */
    var GY = 430; skyRect(B, '#b3e5fc', '#e1f5fe'); var nightR = S(B, 'rect', { width: 760, height: 460, fill: '#0d1b3e', opacity: 0 }); ground(B, GY, '#a1887f', '#795548');
    var rk = bigRock(B, sv, { col: '#b0bec5' }); rk.g.setAttribute('transform', 'translate(380 ' + GY + ')');
    var rain = rainG(B, 30, [300, 20, 160, 200]), rainT = -9, snap = fixedBurst(B, 18, { cols: ['#b0bec5', '#90a4ae'], v: 200, r: 5 }), nc = counter(B, 130, 50, '#1a237e');
    var deg = .8, degT = .8;
    var sl = slider(ctl, G, { label: 'دمای فریزر', min: -18, max: 20, value: 20, fmt: function (v) { return FA(v).replace('-', '−') + ' درجه'; }, on: function (v) { temp = v; } });
    say(msg, true, 'دستگیره را به چپ ببر تا فریزر زیر صفر درجه سرد شود؛ هر چه سردتر، آب زودتر یخ می‌زند.');
    function part2() {
      ph = 1; ctl.innerHTML = ''; op(A, 0); op(B, 1); intro.innerHTML = '<b>گفت‌وگوی صفحهٔ ۸۳:</b> در کوهستان، آب در شکاف سنگ می‌رود و شب‌ها یخ می‌زند. با دکمه‌ها باران بباران و شب را بیاور. چند شب لازم است تا سنگ بشکند؟';
      say(msg, true, 'شکاف سنگ خالی است. اوّل چه چیزی لازم است؟');
      mkBtn(ctl, G, '🌧️ باران', function () { if (brk) return; rainT = performance.now() / 1000; water = 1; frozen = false; snd('splash'); say(msg, true, 'آب در شکاف سنگ نفوذ کرد. حالا شب را بیاور.'); });
      mkBtn(ctl, G, '🌙 شب سرد', function () {
        if (brk) return;
        if (!water) { M++; snd('thud'); say(msg, false, 'شکاف آب ندارد؛ پس یخی هم تشکیل نمی‌شود. اوّل باران لازم است.'); return; }
        if (frozen) { say(msg, false, 'آب شکاف همین الان یخ است. بگذار روز شود و دوباره باران ببارد.'); return; }
        frozen = true; nights++; degT = Math.min(6, .8 + nights * 1.3); nc.setText('شب ' + FA(nights)); snd('crack');
        if (nights >= 4) { brk = performance.now() / 1000; say(msg, true, 'شب چهارم: یخ آن‌قدر فشار آورد که سنگ شکست! 🪨💥'); setTimeout(ask2, 1300); }
        else say(msg, true, 'آب یخ زد و جای بیشتری گرفت؛ شکاف بازتر شد! حالا روز را بیاور.');
      });
      mkBtn(ctl, G, '☀️ روز', function () { if (brk) return; if (frozen) { frozen = false; water = 0; say(msg, true, 'یخ آب شد و رفت. شکاف کمی بازتر مانده است. دوباره باران لازم است.'); } else say(msg, true, 'روز شد.'); });
    }
    function ask2() {
      ctl.innerHTML = '';
      asks(qa, G, [
        { id: 'ice-space', q: 'یخ نسبت به آب…', opts: ['فضای بیشتری اشغال می‌کند', 'فضای کمتری اشغال می‌کند', 'همان فضا را اشغال می‌کند'], why: 'درست! برای همین بطری باد کرد و سنگ شکست.' },
        { id: 'ice-where', q: 'این نوع خرد شدن سنگ بیشتر کجا رخ می‌دهد؟', opts: ['در جاهای سرد و کوهستانی', 'کنار دریای گرم', 'داخل خانه‌ها'], why: 'آفرین! شب‌های سرد کوهستان آب را یخ می‌زنند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, function () { freezeGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      if (!ph) {
        if (temp < 0) iceK = Math.min(1, iceK + dt * (3 - temp) / 45); else if (temp > 4) iceK = Math.max(0, iceK - dt * .12);
        bt.set(.78, iceK, iceK); var y0 = 410 - 280 * .95 * .78; lvl.setAttribute('d', 'M200 ' + y0.toFixed(1) + ' H340'); op(lvl, iceK > .2 ? 1 : 0);
        var h = 240 - temp * 4.4; merc.setAttribute('y', h.toFixed(1)); merc.setAttribute('height', (374 - h).toFixed(1)); tv.setText(FA(Math.round(temp)).replace('-', '−') + ' درجه');
        if (iceK > .93 && !opened) {
          opened = 1; sl.disabled = true; snd('ding'); say(msg, true, 'آب کاملاً یخ زد. بطری را نگاه کن!');
          ask(qa, G, { id: 'ice-bottle', q: 'بطری چه تغییری کرد؟', opts: ['باد کرد و شکلش عوض شد؛ چون یخ جای بیشتری می‌گیرد', 'کوچک‌تر و جمع شد', 'هیچ تغییری نکرد'], why: 'درست! آب وقتی یخ می‌زند، فضای بیشتری را اشغال می‌کند.' }, function (ok) { if (!ok) M++; btn(qa, G, 'بخش دوم: یخ در شکاف سنگ ⬅', function () { qa.innerHTML = ''; part2(); }); });
        }
      } else {
        deg += (degT - deg) * Math.min(1, dt * 3);
        var fall = brk ? cl((t - brk) / 1.2) : 0, rt = t - rainT;
        rk.set(deg, fall, mix('#29b6f6', '#e1f5fe', frozen ? 1 : 0), water || frozen ? 1 : 0);
        rain.set(t, 1); op(rain.g, rt < 1.6 ? 1 : 0); op(nightR, frozen ? .55 : 0); snap.set(brk ? t - brk : -1, 380, GY - 120);
      }
    });
  }

  /* ۴. ذرّه‌بین و سه خاک (صفحهٔ ۸۴) */
  function soilsGame(root, G) {
    root.innerHTML = ''; var M = 0, seen = {}, lx = 380, ly = 170, cur = -1;
    imgRow(root, G, [['mat-soil.jpg', 'وسایل: خاک رس، ماسه، خاک باغچه، ذرّه‌بین، لیوان آب و قاشق', 30, 170], ['soils3.jpg', 'سه نوع خاک', 60, 420]]);
    para(root, G, '<b>فعّالیت صفحهٔ ۸۴:</b> ذرّه‌بین را <b>بکش</b> و روی هر سه خاک ببر (یا دکمه‌ها را بزن). ذرّه‌ها را خوب نگاه کن، بعد جدول را کامل کن.');
    var sv = sim(root, G, 760, 470, 'سه خاک روی کاغذ و یک ذرّه‌بین', 680), ctl = row(root, G), msg = msgBox(root, G);
    var tb = table(root, G, ['نمونهٔ خاک', 'رنگ', 'اندازهٔ ذرّه‌ها'], [['خاک رس', '؟', '؟'], ['ماسه', '؟', '؟'], ['خاک باغچه', '؟', '؟']]);
    var qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#fffde7', '#fff3e0'); S(sv, 'rect', { y: 400, width: 760, height: 70, fill: '#bcaaa4' });
    var X = [130, 380, 630];
    X.forEach(function (x, i) { S(sv, 'rect', { x: x - 105, y: 352, width: 210, height: 70, rx: 6, fill: '#fff', stroke: '#e0e0e0', 'stroke-width': 2 }); var p = S(sv, 'g', { transform: 'translate(' + x + ' 400)' }); pileG(p, sv, 160, 62, SOILS[i], 11 + i); F.pill(sv, x, 446, SOILS[i].name, { size: 19, fill: SOILS[i].dark, stroke: '#fff' }); });
    var lens = S(sv, 'g', {}), zs = [0, 1, 2].map(function (i) { var z = zoomG(lens, sv, i, 96); op(z, 0); return z; }), empty = S(lens, 'g', {}); S(empty, 'circle', { r: 96, fill: 'rgba(255,255,255,.25)' }); lensRim(empty, sv, 96);
    dragOn(sv, lens, { move: function (p) { lx = Math.max(100, Math.min(660, p.x)); ly = Math.max(100, Math.min(260, p.y - 40)); } });
    SOILS.forEach(function (s, i) { mkBtn(ctl, G, '🔍 ' + s.name, function () { lx = X[i]; ly = 200; }, 'ghost'); });
    say(msg, true, 'ذرّه‌بین را روی یکی از خاک‌ها ببر.');
    var COLS = ['قهوه‌ای روشن (مایل به قرمز)', 'کرم و زرد روشن', 'قهوه‌ای تیره'], SIZES = ['بسیار ریز', 'درشت', 'ریز و درشت + تکّه‌های گیاه'];
    function quiz() {
      ctl.innerHTML = ''; say(msg, true, 'هر سه را دیدی! حالا جدول را کامل کن.');
      asks(qa, G, [
        { id: 'soil-clay', q: 'ذرّه‌های خاک رس چه اندازه‌اند؟', opts: ['بسیار ریز', 'درشت', 'ریز و درشت با تکّه‌های گیاه'], why: 'درست! ذرّه‌های رس آن‌قدر ریزند که تک‌تک دیده نمی‌شوند.' },
        { id: 'soil-sand', q: 'ذرّه‌های ماسه چه اندازه‌اند؟', opts: ['درشت', 'بسیار ریز', 'ریز و درشت با تکّه‌های گیاه'], why: 'درست! دانه‌های ماسه درشت و براق‌اند.' },
        { id: 'soil-gard', q: 'در خاک باغچه چه می‌بینی؟', opts: ['ذرّه‌های ریز و درشت همراه با تکّه‌های گیاه', 'فقط دانه‌های درشت', 'فقط ذرّه‌های بسیار ریز'], why: 'آفرین! خاک باغچه اجزای گوناگونی دارد.' },
        { id: 'soil-alike', q: 'آیا اجزای همهٔ خاک‌ها مشابه‌اند؟', opts: ['نه، با هم فرق دارند', 'بله، همه یکسان‌اند'], why: 'درست! رنگ، اندازهٔ ذرّه‌ها و اجزای خاک‌ها فرق دارد.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 4, 4); again(w, G, function () { soilsGame(root, G); }); });
      var n = 0, iv = setInterval(function () { if (!root.isConnected || n > 2) { clearInterval(iv); return; } var done = qa.querySelectorAll('.ol-opt.ok').length; while (n < Math.min(3, done)) { tb.set(n, 1, COLS[n]); tb.set(n, 2, SIZES[n]); n++; } }, 300);
    }
    tick(sv, function (t) {
      tr(lens, lx, ly); var best = -1; X.forEach(function (x, i) { if (Math.abs(lx - x) < 80) best = i; });
      zs.forEach(function (z, i) { op(z, i === best ? 1 : 0); }); op(empty, best < 0 ? 1 : 0);
      if (best !== cur) { cur = best; if (best >= 0) { snd('pop'); if (!seen[best]) { seen[best] = 1; say(msg, true, SOILS[best].name + ': ' + ['ذرّه‌های بسیار ریز، رنگ قهوه‌ای روشن.', 'دانه‌های درشت و براق، رنگ کرم.', 'ذرّه‌های ریز و درشت، تکّه‌های برگ و ریشه!'][best]); if (Object.keys(seen).length === 3) setTimeout(quiz, 900); } } }
    });
  }

  /* ۵. خاک در آب: ته‌نشین شدن (صفحهٔ ۸۴) */
  function settleGame(root, G) {
    root.innerHTML = ''; var M = 0, t0 = 0, st = 0, scoop = 0;
    imgRow(root, G, [['soilcup.jpg', 'جدا کردن تکّه‌های روی آب با قاشق', 30, 170]]);
    para(root, G, '<b>فعّالیت صفحهٔ ۸۴:</b> سه خاک را در سه لیوان آب ریختیم. اوّل پیش‌بینی کن، بعد هم بزن و ببین کدام زودتر ته‌نشین می‌شود.');
    var sv = sim(root, G, 760, 450, 'سه لیوان آب با خاک رس، خاک باغچه و ماسه', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#e3f2fd', '#fffde7'); S(sv, 'rect', { y: 410, width: 760, height: 40, fill: '#a1887f' });
    var ORD = [0, 2, 1], X = [150, 380, 610], TAU = { 0: 14, 2: 3.5, 1: .8 }, SED = { 0: 26, 2: 40, 1: 46 };
    var cups = ORD.map(function (si, i) {
      var s = SOILS[si], c = cupG(sv, sv, 140, 210); c.g.setAttribute('transform', 'translate(' + X[i] + ' 410)');
      S(c.inner, 'rect', { x: -80, y: -170, width: 160, height: 170, fill: 'rgba(129,212,250,.55)' });
      var sed = S(c.inner, 'rect', { x: -80, width: 160, fill: F.grad(sv, [[shade(s.col, .15), 0], [s.dark, 1]]) }), cloud = S(c.inner, 'rect', { x: -80, y: -170, width: 160, height: 170, fill: s.col, opacity: 0 });
      var bits = [];
      if (si === 2) for (var k = 0; k < 6; k++) { var l = leafG(sv, ['#8d6e63', '#689f38', '#a1887f'][k % 3], 16, 7); bits.push({ e: l, x: X[i] - 48 + k * 19, y: 410 - 172 + (k % 2) * 4, r: 80 + k * 25, on: 1 }); }
      F.pill(sv, X[i], 436, s.name, { size: 18, fill: s.dark, stroke: '#fff' });
      return { s: s, si: si, sed: sed, cloud: cloud, bits: bits };
    });
    var paper = S(sv, 'g', { opacity: 0 }); S(paper, 'rect', { x: 600, y: 40, width: 140, height: 80, rx: 6, fill: '#fff', stroke: '#e0e0e0', 'stroke-width': 2 });
    var tm = counter(sv, 380, 40, '#0d47a1'); op(tm.g, 0);
    ask(qa, G, { id: 'settle-predict', q: 'پیش‌بینی کن: موادّ کدام لیوان زودتر ته‌نشین می‌شود؟', opts: ['ماسه', 'خاک رس', 'خاک باغچه'], why: 'پیش‌بینی خوبی است! حالا آزمایش کن.', hint: 'پیش‌بینی‌ات را نگه دار؛ آزمایش جواب را نشان می‌دهد.' }, function () {
      qa.innerHTML = ''; say(msg, true, 'حالا خاک و آب را خوب هم بزن.');
      mkBtn(ctl, G, '🥄 هم بزن', function (e) { e.target.remove(); st = 1; t0 = performance.now() / 1000; snd('splash'); op(tm.g, 1); say(msg, true, 'هم زدیم! حالا لیوان‌ها را تکان نمی‌دهیم و صبر می‌کنیم…'); }, 'big');
    });
    function phase2() {
      st = 2; say(msg, true, '۳۰ دقیقه گذشت. لیوان‌ها را مقایسه کن.');
      asks(qa, G, [
        { id: 'settle-mud', q: 'کدام لیوان گل و لای بیشتری دارد؟', opts: ['خاک رس', 'ماسه', 'خاک باغچه'], why: 'درست! ذرّه‌های بسیار ریز رس دیر ته‌نشین می‌شوند.' },
        { id: 'settle-fast', q: 'موادّ کدام لیوان زودتر ته‌نشین شد؟', opts: ['ماسه', 'خاک رس', 'خاک باغچه'], why: 'آفرین! ذرّه‌های درشت و سنگین ماسه زود پایین می‌روند.' }
      ], function (m) {
        M += m; say(msg, true, 'روی آب لیوان خاک باغچه چیزهایی شناور است. با قاشق روی آنها بزن تا روی کاغذ بیایند.'); op(paper, 1);
        cups[1].bits.forEach(function (b, k) { tapEl(b.e, 'تکّهٔ شناور روی آب', function () { if (!b.on) return; b.on = 0; scoop++; snd('pop'); b.x = 620 + (k % 3) * 40; b.y = 70 + Math.floor(k / 3) * 30; if (scoop === cups[1].bits.length) last(); }); });
      });
    }
    function last() {
      say(msg, true, 'همه را جدا کردی! با ذرّه‌بین نگاه کن: برگ، ساقه و ریشه‌های ریز.');
      ask(qa, G, { id: 'settle-float', q: 'روی آب لیوان خاک باغچه چه چیزهایی جمع شده بود؟', opts: ['تکّه‌های برگ، ساقه و ریشهٔ گیاه', 'تکّه‌های یخ', 'دانه‌های درشت ماسه'], why: 'درست! این باقی‌ماندهٔ گیاهان، گیاخاک را می‌سازد.' }, function (ok) {
        if (!ok) M++; ask(qa, G, { id: 'settle-rule', q: 'هر چه ذرّه‌های خاک ریزتر باشند…', opts: ['آب را بیشتر گل‌آلود می‌کنند و دیرتر ته‌نشین می‌شوند', 'زودتر ته‌نشین می‌شوند', 'آب را صاف‌تر می‌کنند'], why: 'آفرین! قاعدهٔ ته‌نشینی را یاد گرفتی.' }, function (ok2) { if (!ok2) M++; G.done(G.starsFor(M), 5, 5); again(w, G, function () { settleGame(root, G); }); });
      });
    }
    tick(sv, function (t) {
      var tt = st ? t - t0 : -1, stir = st && tt < 1.4, T = Math.max(0, tt - 1.4);
      if (st === 1) { tm.setText(stir ? 'هم بزن! 🥄' : FA(Math.min(30, Math.round(T * 3))) + ' دقیقه'); if (T >= 10) phase2(); }
      cups.forEach(function (C) {
        var p = !st ? 0 : stir ? 0 : 1 - Math.exp(-T / TAU[C.si]), h = SED[C.si] * (st ? p : 1) * (st ? 1 : 0) + (!st ? SED[C.si] : 0);
        if (!st) h = SED[C.si];
        C.sed.setAttribute('y', (-h).toFixed(1)); C.sed.setAttribute('height', (h + 1).toFixed(1)); op(C.cloud, !st ? 0 : stir ? .9 : .9 * (1 - p));
        C.bits.forEach(function (b, k) { b.e.setAttribute('transform', 'translate(' + P(b.x + (b.on ? Math.sin(t * 1.4 + k) * 3 : 0), b.y + (b.on && stir ? 40 : 0)) + ') rotate(' + b.r + ')'); op(b.e, !st && b.on ? 0 : 1); });
      });
    });
  }

  /* ۶. برگ‌ها و گیاخاک (صفحه‌های ۸۵ و ۸۶) */
  function humusGame(root, G) {
    root.innerHTML = ''; var M = 0, day = 0, wet = .3, dec = 0, decT = 0, fin = false;
    imgRow(root, G, [['leaves.jpg', 'تغییر برگ‌ها روی زمین: از برگ سالم تا خاک تیره', 60, 380]]);
    para(root, G, '<b>فعّالیت صفحهٔ ۸۵:</b> برگ‌ها را در گلدان زیر خاک گذاشتیم. سه هفته خاک را <b>مرطوب</b> نگه دار (نه خشک، نه خیلی خیس) و ببین برگ‌ها چه می‌شوند.');
    var sv = sim(root, G, 760, 440, 'گلدان با برگ‌های زیر خاک و رطوبت‌سنج', 640), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#f1f8e9', '#fffde7'); S(sv, 'rect', { y: 420, width: 760, height: 20, fill: '#bcaaa4' });
    var pot = potG(sv, sv, 320, 300), I = pot.inner; pot.g.setAttribute('transform', 'translate(300 422)');
    S(I, 'rect', { x: -170, y: -300, width: 340, height: 300, fill: '#8d6e63' }); grains(I, 140, -170, -280, 340, 280, ['#6d4c41', '#a1887f', '#5d4037'], 1.5, 3.4, 12);
    var hum = S(I, 'rect', { x: -170, width: 340, fill: F.grad(sv, [['#2e1f16', 0], ['#4e342e', 1]]) });
    var lv = []; for (var i = 0; i < 26; i++) { var l = leafG(I, ['#ff9800', '#e65100', '#ffb300', '#7cb342'][i % 4], 26, 11); lv.push({ e: l, x: -130 + (i % 9) * 32 + rnd(i) * 10, y: -150 + Math.floor(i / 9) * 22 + rnd(i * 3) * 8, r: rnd(i * 7) * 360, c: ['#ff9800', '#e65100', '#ffb300', '#7cb342'][i % 4], d: rnd(i * 11) * .25 }); }
    var top = S(I, 'rect', { x: -170, y: -300, width: 340, height: 100, fill: '#795548' }); grains(I, 60, -170, -300, 340, 95, ['#5d4037', '#8d6e63'], 1.5, 3, 31);
    var dropG = S(sv, 'g', {}), drops = [0, 1, 2, 3, 4].map(function () { return S(dropG, 'path', { d: 'M0 -7 Q5 0 0 4 Q-5 0 0 -7 Z', fill: '#29b6f6' }); }), dropT = -9;
    /* رطوبت‌سنج */
    S(sv, 'rect', { x: 560, y: 90, width: 46, height: 280, rx: 23, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 });
    S(sv, 'rect', { x: 566, y: 96 + 268 * .0, width: 34, height: 268 * .2, rx: 6, fill: '#ffcdd2' }); S(sv, 'rect', { x: 566, y: 96 + 268 * .8, width: 34, height: 268 * .2, rx: 6, fill: '#ffe0b2' });
    var wbar = S(sv, 'rect', { x: 572, width: 22, rx: 8, fill: '#29b6f6' }); F.text(sv, 670, 110, 'خیلی خیس', { size: 16, fill: '#c62828' }); F.text(sv, 670, 240, 'مرطوب ✔', { size: 17, fill: '#2e7d32' }); F.text(sv, 670, 366, 'خشک', { size: 16, fill: '#ef6c00' });
    var dc = counter(sv, 300, 50, '#4e342e');
    say(msg, true, 'روز ۰: برگ‌ها زیر خاک‌اند. اوّل کمی آب بده، بعد روزها را جلو ببر.');
    mkBtn(ctl, G, '💧 آب بده', function () { if (fin) return; wet = Math.min(1.1, wet + .3); dropT = performance.now() / 1000; snd('splash'); if (wet > .95) say(msg, false, 'خیلی خیس شد! خاک گل شده؛ کمی صبر کن تا رطوبت کم شود.'); else say(msg, true, 'خاک مرطوب شد. 👍'); }, 'big');
    mkBtn(ctl, G, '⏭ ۳ روز بعد', function () {
      if (fin) return;
      day += 3; wet = Math.max(0, wet - .28);
      if (wet < .2) { M++; snd('thud'); say(msg, false, 'روز ' + FA(day) + ': خاک خشک شد و برگ‌ها تغییری نکردند. باید آب بدهی.'); }
      else if (wet > .9) { say(msg, false, 'روز ' + FA(day) + ': خاک هنوز خیلی خیس است و هوا به برگ‌ها نمی‌رسد.'); decT = Math.min(1, decT + .06); }
      else { decT = Math.min(1, decT + 1 / 6.5); say(msg, true, 'روز ' + FA(day) + ': برگ‌ها نرم‌تر و تیره‌تر شدند.'); }
      if (decT >= .99 || day >= 30) {
        fin = true; decT = 1; ctl.innerHTML = ''; snd('ding'); say(msg, true, 'روز ' + FA(day) + ': خاک را کنار زدیم؛ برگ‌ها پوسیده‌اند و خاک تیره شده است. این گیاخاک است!');
        ask(qa, G, { id: 'humus-what', q: 'برگ‌ها چه تغییری کردند؟', opts: ['پوسیدند و با خاک مخلوط شدند و گیاخاک تیره ساختند', 'سبزتر و بزرگ‌تر شدند', 'به سنگ تبدیل شدند'], why: 'درست! گیاخاک موادّ لازم برای رشد گیاهان را دارد.' }, function (ok) {
          if (!ok) M++; para(qa, G, '<b>بخش دوم:</b> کدام‌ها در خاک می‌پوسند و گیاخاک می‌شوند؟');
          G.sort(G.el('div', '', qa), { bins: [{ k: 'y', title: '🍂 گیاخاک می‌شود' }, { k: 'n', title: '🚫 گیاخاک نمی‌شود' }], items: [{ t: 'برگ خشک', k: 'y', why: 'برگ از گیاه است؛ ریزجانداران آن را می‌پوسانند و به گیاخاک تبدیل می‌کنند.' }, { t: 'پوست میوه', k: 'y', why: 'پوست میوه از موجود زنده است و می‌پوسد و گیاخاک می‌شود.' }, { t: 'باقی‌ماندهٔ سبزی', k: 'y', why: 'باقی‌ماندهٔ سبزی می‌پوسد و به گیاخاکِ پرمادّهٔ غذایی تبدیل می‌شود.' }, { t: 'ساقهٔ گیاه', k: 'y', why: 'ساقهٔ گیاه هم بقایای موجود زنده است و کم‌کم می‌پوسد.' }, { t: 'تفالهٔ چای', k: 'y', why: 'تفالهٔ چای از برگ گیاه چای است و می‌پوسد و گیاخاک می‌شود.' }, { t: 'کیسهٔ پلاستیکی', k: 'n', why: 'درست! پلاستیک صدها سال در خاک می‌ماند.' }, { t: 'قوطی فلزّی', k: 'n', why: 'فلز از موجود زنده نیست و نمی‌پوسد؛ پس گیاخاک نمی‌شود.' }, { t: 'شیشه', k: 'n', why: 'شیشه سال‌های سال در خاک می‌ماند و نمی‌پوسد.' }, { t: 'سنگ‌ریزه', k: 'n', why: 'سنگ‌ریزه از موجود زنده نیست؛ ممکن است خرد شود، امّا گیاخاک نمی‌شود.' }], onDone: function (m) {
            M += m; ask(qa, G, { id: 'humus-hygiene', q: 'نکتهٔ بهداشتی: بعد از کار با خاک چه کنیم؟', opts: ['دست‌ها را با آب و مایع دستشویی بشوییم', 'دست‌ها را فقط فوت کنیم', 'با دستکشِ خاکی غذا بخوریم'], why: 'آفرین! دستکش بپوش و بعد دست‌هایت را بشوی.' }, function (ok3) { if (!ok3) M++; G.done(G.starsFor(M), 11, 11); again(w, G, function () { humusGame(root, G); }); });
          } });
        });
      }
    });
    tick(sv, function (t, dt) {
      dec += (decT - dec) * Math.min(1, dt * 2);
      lv.forEach(function (L) { var p = cl((dec - L.d) / .7), col = p < .5 ? mix(L.c, '#8d6e63', p * 2) : mix('#8d6e63', '#2e1f16', (p - .5) * 2); L.e.firstChild.setAttribute('fill', col); L.e.setAttribute('transform', 'translate(' + P(L.x, L.y + p * 12) + ') rotate(' + (L.r + p * 40).toFixed(0) + ') scale(' + Math.max(.001, 1 - p * .75).toFixed(3) + ')'); op(L.e, 1 - cl((p - .85) * 6)); });
      var h = 110 * dec; hum.setAttribute('y', (-200 + 10).toFixed(1)); hum.setAttribute('height', h.toFixed(1)); op(hum, cl(dec * 2));
      op(top, fin ? 1 - cl(dec - .9) * 10 * 0 - (fin ? .85 : 0) : 1);
      var wv = Math.min(1, wet), bh = 268 * wv; wbar.setAttribute('y', (364 - bh).toFixed(1)); wbar.setAttribute('height', bh.toFixed(1)); wbar.setAttribute('fill', wet < .2 ? '#ffb74d' : wet > .9 ? '#ef5350' : '#29b6f6');
      dc.setText('روز ' + FA(day)); var dt2 = t - dropT; drops.forEach(function (d, j) { var p = cl(dt2 / .9 - j * .08); tr(d, 220 + j * 40, 70 + p * 80); op(d, p > 0 && p < 1 ? 1 : 0); });
    });
  }

  /* یک دستگاه نفوذ آب (لیوان سوراخ‌دار روی لیوان مدرّج)؛ set(دقیقه) */
  function drainRig(parent, sv, x, si) {
    var s = SOILS[si], low = cupG(parent, sv, 130, 120); low.g.setAttribute('transform', 'translate(' + x + ' 420)');
    for (var k = 1; k <= 4; k++) { S(low.g, 'path', { d: 'M' + (-low.xAt(-k * 22)) + ' ' + (-k * 22) + ' h14', stroke: '#e53935', 'stroke-width': 2 }); F.text(low.g, -low.xAt(-k * 22) + 30, -k * 22 + 5, FA(k * 25), { size: 12, fill: '#c62828' }); }
    var lw = S(low.inner, 'rect', { x: -80, width: 160, fill: 'rgba(66,165,245,.7)' });
    var top = cupG(parent, sv, 118, 140, { stroke: '#78909c' }); top.g.setAttribute('transform', 'translate(' + x + ' 308)');
    S(top.inner, 'rect', { x: -70, y: -110, width: 140, height: 110, fill: s.col }); grains(top.inner, Math.round(5000 / (s.fine * s.fine * 6)), -70, -110, 140, 110, [s.dark, shade(s.col, .25)], s.fine * .4, s.fine * .9, 30 + si);
    var wet = S(top.inner, 'rect', { x: -70, y: -110, width: 140, fill: 'rgba(13,71,161,.35)' }), pond = S(top.inner, 'rect', { x: -70, width: 140, fill: 'rgba(66,165,245,.75)' });
    var drops = [0, 1, 2].map(function () { return S(parent, 'path', { d: 'M0 -6 Q4 0 0 4 Q-4 0 0 -6 Z', fill: '#42a5f5' }); });
    F.pill(parent, x, 456, s.name, { size: 18, fill: s.dark, stroke: '#fff' });
    var FRONT = { 0: 12, 1: 1.5, 2: 5 }[si];
    function out(m) { var P2 = s.pass; if (m <= FRONT) return 0; if (m <= 15) return P2[0] * (m - FRONT) / (15 - FRONT); if (m <= 20) return lerp(P2[0], P2[1], (m - 15) / 5); return lerp(P2[1], P2[2], Math.min(1, (m - 20) / 10)); }
    return { out: out, set: function (m, t, poured) {
      var front = poured ? cl(m / FRONT) : 0, pondH = poured ? Math.max(0, 22 * (1 - cl(m / (FRONT * 1.3)))) : 0, v = poured ? out(m) : 0, lvl = v / 100 * 88;
      wet.setAttribute('height', (110 * front).toFixed(1)); pond.setAttribute('y', (-110 - pondH).toFixed(1)); pond.setAttribute('height', pondH.toFixed(1));
      lw.setAttribute('y', (-lvl).toFixed(1)); lw.setAttribute('height', (lvl + 1).toFixed(1));
      var rate = m < 30 && front >= 1 ? 1 : 0; drops.forEach(function (d, j) { var p = (t * (s.pass[2] / 40 + .4) + j / 3) % 1; tr(d, x + (j - 1) * 12, 312 + p * (100 - lvl)); op(d, rate * (si === 0 && j ? 0 : 1 - p * .5)); });
    } };
  }
  /* ۷. نفوذ آب در خاک (صفحه‌های ۸۶ و ۸۷) */
  function drainGame(root, G) {
    root.innerHTML = ''; var M = 0, min = 0, poured = false, run = false, stopAt = 15, CH = [15, 20, 30], ci = 0;
    imgRow(root, G, [['draincups.jpg', 'سه لیوان خاک روی لیوان‌های دیگر؛ آب از خاک‌ها رد شده است', 60, 380]]);
    para(root, G, '<b>فعّالیت صفحهٔ ۸۶:</b> روی سه خاک به اندازهٔ مساوی و هم‌زمان آب بریز. در دقیقه‌های ۱۵، ۲۰ و ۳۰ آب جمع‌شده را <b>اندازه بگیر</b>.');
    var sv = sim(root, G, 760, 470, 'سه لیوان سوراخ‌دار با خاک رس، ماسه و خاک باغچه روی سه لیوان مدرّج', 680), msg = msgBox(root, G), ctl = row(root, G);
    var tb = table(root, G, ['نوع خاک', '۱۵ دقیقه', '۲۰ دقیقه', '۳۰ دقیقه'], SOILS.map(function (s) { return [s.name, '؟', '؟', '؟']; }));
    var ch = G.el('div', '', root), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#e3f2fd', '#ffffff'); S(sv, 'rect', { y: 420, width: 760, height: 50, fill: '#bcaaa4' });
    var X = [150, 380, 610], rigs = SOILS.map(function (s, i) { return drainRig(sv, sv, X[i], i); });
    var streams = X.map(function (x) { return S(sv, 'path', { d: 'M' + x + ' 90 V188', stroke: '#4fc3f7', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }); }), pourT = -9;
    var tm = counter(sv, 380, 40, '#0d47a1'); tm.setText('۰ دقیقه');
    var csv = svgEl(ch, 760, 300, 'نمودار ستونی آب خارج‌شده'); csv.style.maxWidth = '560px'; csv.style.display = 'none';
    say(msg, true, 'دکمهٔ «آب بریز» را بزن.');
    mkBtn(ctl, G, '🚰 به اندازهٔ مساوی آب بریز', function (e) { e.target.remove(); poured = true; run = true; pourT = performance.now() / 1000; snd('splash'); say(msg, true, 'آب ریختیم! زمان می‌گذرد…'); }, 'big');
    function measure() {
      run = false; snd('ding'); say(msg, true, FA(stopAt) + ' دقیقه شد! آب لیوان‌های پایینی را اندازه بگیر.');
      mkBtn(ctl, G, '📏 اندازه بگیر', function (e) {
        e.target.remove(); rigs.forEach(function (r, i) { tb.set(i, ci + 1, FA(Math.round(SOILS[i].pass[ci])) + ' میلی‌لیتر'); }); ci++;
        if (ci < 3) { stopAt = CH[ci]; run = true; say(msg, true, 'نوشتیم. زمان ادامه دارد تا دقیقهٔ ' + FA(stopAt) + '…'); }
        else { say(msg, true, 'جدول کامل شد! حالا نمودار ستونی را ببین.'); chart(); }
      }, 'big green');
    }
    function chart() {
      csv.style.display = 'block'; var X0 = 90, Y0 = 250, Hc = 200;
      for (var k = 0; k <= 4; k++) { var y = Y0 - k * Hc / 4; S(csv, 'path', { d: 'M' + X0 + ' ' + y + ' H700', stroke: '#eceff1', 'stroke-width': 2 }); F.text(csv, X0 - 26, y + 6, FA(k * 25), { size: 15, fill: '#607d8b' }); }
      S(csv, 'path', { d: 'M' + X0 + ' 40 V' + Y0 + ' H700', stroke: '#455a64', 'stroke-width': 3, fill: 'none' });
      ['۱۵ دقیقه', '۲۰ دقیقه', '۳۰ دقیقه'].forEach(function (t, g) { var gx = X0 + 50 + g * 200; F.text(csv, gx + 60, Y0 + 28, t, { size: 17, fill: '#37474f' }); SOILS.forEach(function (s, j) { var h = Hc * s.pass[g] / 100; S(csv, 'rect', { x: gx + j * 42, y: Y0 - h, width: 36, height: h, rx: 5, fill: s.col, stroke: s.dark, 'stroke-width': 2 }); F.text(csv, gx + j * 42 + 18, Y0 - h - 6, FA(s.pass[g]), { size: 14, fill: '#263238' }); }); });
      SOILS.forEach(function (s, j) { var lx = 650 - j * 120; S(csv, 'rect', { x: lx, y: 10, width: 20, height: 20, rx: 4, fill: s.col }); F.text(csv, lx - 40, 26, s.name, { size: 15, fill: '#37474f' }); });
      asks(qa, G, [
        { id: 'drain-most', q: 'آب در کدام خاک بیشتر نفوذ می‌کند؟', opts: ['ماسه', 'خاک رس', 'خاک باغچه'], why: 'درست! بین دانه‌های درشت ماسه فضای خالی زیادی هست.' },
        { id: 'drain-keep', q: 'کدام خاک آب بیشتری در خود نگه می‌دارد؟', opts: ['خاک رس', 'ماسه', 'خاک باغچه'], why: 'آفرین! از رس کمترین آب بیرون آمد؛ بقیه‌اش در خاک ماند.' },
        { id: 'drain-farm', q: 'کدام خاک برای کشاورزی مناسب‌تر است؟', opts: ['خاک باغچه', 'ماسه', 'خاک رس'], why: 'درست! آب را به اندازه نگه می‌دارد و گیاخاک دارد.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 3, 3); again(w, G, function () { drainGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      if (run) { min = Math.min(stopAt, min + dt * 2.2); if (min >= stopAt) measure(); }
      tm.setText(FA(Math.floor(min)) + ' دقیقه');
      var pt = t - pourT; streams.forEach(function (s) { op(s, pt > 0 && pt < 1.2 ? 1 : 0); });
      rigs.forEach(function (r) { r.set(min, t, poured); });
    });
  }

  /* ۸. باران روی تپّه: شخم در جهت شیب یا در عرض شیب (صفحهٔ ۸۷) */
  function slopeGame(root, G) {
    root.innerHTML = ''; var M = 0, dir = -1, trees = false, raining = 0, loss = 0, res = {}, rk = 0;
    imgRow(root, G, [['erosion2.jpg', 'دو زمین: شخم در جهت شیب و شخم در عرض شیب', 60, 400]]);
    para(root, G, '<b>صفحهٔ ۸۷:</b> جهت شخم زدن تپّه را انتخاب کن و باران بباران. هر دو روش را آزمایش کن تا بفهمی در کدام، آب خاک را بیشتر می‌شوید.');
    var sv = sim(root, G, 760, 460, 'تپّهٔ شخم‌خورده زیر باران', 680), msg = msgBox(root, G), ctl = row(root, G);
    var tb = table(root, G, ['روش', 'خاکِ شسته‌شده'], [['شخم در جهت شیب', '؟'], ['شخم در عرض شیب', '؟']]);
    var qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#b0bec5', '#eceff1'); F.cloud(sv, 220, 60, .7, { fill: '#90a4ae' }); F.cloud(sv, 540, 50, .8, { fill: '#90a4ae' });
    var GY = 400, bl = [110, GY], br = [650, GY], tl = [260, 150], trr = [500, 150];
    S(sv, 'rect', { y: GY, width: 760, height: 60, fill: '#8d6e63' });
    S(sv, 'path', { d: 'M' + P(bl[0], bl[1]) + ' L' + P(tl[0], tl[1]) + ' Q380 128 ' + P(trr[0], trr[1]) + ' L' + P(br[0], br[1]) + ' Z', fill: F.grad(sv, [['#a1887f', 0], ['#795548', 1]]) });
    var furD = S(sv, 'g', {}), furA = S(sv, 'g', {}), flowD = S(sv, 'g', {}), flowA = S(sv, 'g', {});
    for (var k = 1; k < 11; k++) { var f = k / 11, a = [lerp(tl[0], trr[0], f), 150 - Math.sin(f * Math.PI) * 16], b = [lerp(bl[0], br[0], f), GY]; S(furD, 'path', { d: 'M' + P(a[0], a[1]) + ' L' + P(b[0], b[1]), stroke: '#5d4037', 'stroke-width': 5 }); S(flowD, 'path', { d: 'M' + P(a[0], a[1]) + ' L' + P(b[0], b[1]), stroke: MUD, 'stroke-width': 6, 'stroke-dasharray': '16 18', fill: 'none', 'stroke-linecap': 'round' }); }
    for (var m = 1; m < 9; m++) { var g = m / 9, y = lerp(150, GY, g), xl = lerp(tl[0], bl[0], g), xr = lerp(trr[0], br[0], g); S(furA, 'path', { d: 'M' + P(xl + 4, y) + ' Q' + P((xl + xr) / 2, y + 7) + ' ' + P(xr - 4, y), stroke: '#5d4037', 'stroke-width': 5, fill: 'none' }); S(flowA, 'path', { d: 'M' + P(xl + 16, y - 3) + ' Q' + P((xl + xr) / 2, y + 4) + ' ' + P(xr - 16, y - 3), stroke: '#4fc3f7', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }); }
    var TR = S(sv, 'g', { opacity: 0 }); [[220, 260], [330, 200], [440, 210], [540, 270], [280, 330], [480, 340]].forEach(function (p) { treeG(TR, sv, { s: .42 }).set(p[0], p[1], 0, 1); });
    var fan = S(sv, 'ellipse', { cx: 380, cy: GY + 18, rx: 0, ry: 14, fill: MUD }), rain = rainG(sv, 80, [60, 70, 640, 320]);
    var bar = S(sv, 'rect', { x: 230, y: 430, height: 16, rx: 8, fill: '#e53935' }); S(sv, 'rect', { x: 230, y: 430, width: 300, height: 16, rx: 8, fill: 'none', stroke: '#fff', 'stroke-width': 2 }); F.text(sv, 600, 444, 'خاکِ رفته', { size: 16, fill: '#fff' });
    op(furD, 0); op(furA, 0); op(flowD, 0); op(flowA, 0);
    var opts = G.el('div', 'ol-opts', ctl), bD = G.el('button', 'ol-opt', opts, '⬇️ شخم در جهت شیب'), bA = G.el('button', 'ol-opt', opts, '↔️ شخم در عرض شیب'), rb = mkBtn(ctl, G, '🌧️ باران ببار', function () { if (dir < 0) { say(msg, false, 'اوّل جهت شخم را انتخاب کن.'); return; } if (raining) return; raining = performance.now() / 1000; loss = 0; snd('whoosh'); say(msg, true, 'باران می‌بارد… آب را روی تپّه دنبال کن.'); }, 'big');
    bD.type = bA.type = 'button';
    function pick(d) { if (raining) return; dir = d; loss = 0; op(furD, d === 0 ? 1 : 0); op(furA, d === 1 ? 1 : 0); bD.classList.toggle('ok', d === 0); bA.classList.toggle('ok', d === 1); say(msg, true, d === 0 ? 'شیارها از بالا به پایینِ تپّه کشیده شدند.' : 'شیارها در عرض تپّه کشیده شدند.'); }
    bD.onclick = function () { pick(0); }; bA.onclick = function () { pick(1); };
    say(msg, true, 'جهت شخم زدن را انتخاب کن.');
    function after() {
      var tested = Object.keys(res).length;
      if (tested < 2) { say(msg, true, 'نتیجه در جدول نوشته شد. حالا روش دیگر را هم آزمایش کن.'); return; }
      ctl.innerHTML = ''; say(msg, true, 'هر دو روش را آزمایش کردی! جدول را مقایسه کن.');
      asks(qa, G, [
        { id: 'slope-which', q: 'در کدام زمین آب زودتر خاک را می‌شوید و با خود می‌برد؟', opts: ['زمینی که در جهت شیب شخم خورده', 'زمینی که در عرض شیب شخم خورده', 'هر دو یکسان'], why: 'درست! آب در شیارهای سراشیب تند پایین می‌رود و خاک را می‌برد.' },
        { id: 'slope-name', q: 'به جابه‌جا شدن خاک به وسیلهٔ آب و باد چه می‌گویند؟', opts: ['فرسایش خاک', 'ته‌نشین شدن', 'گیاخاک'], why: 'آفرین! این فرسایش خاک است.' }
      ], function (mm) {
        M += mm; para(qa, G, '<b>آزمایش آزاد:</b> حالا درخت بکار و دوباره باران بباران. خاک کمتری می‌رود؟');
        var r2 = row(qa, G); mkBtn(r2, G, '🌳 درخت بکار', function (e) { e.target.remove(); trees = true; op(TR, 1); snd('pop'); raining = performance.now() / 1000; loss = 0; dir = 0; op(furD, 1); op(furA, 0); }, 'big green');
        G.done(G.starsFor(M), 4, 4); again(w, G, function () { slopeGame(root, G); });
      });
    }
    tick(sv, function (t, dt) {
      var on = raining && t - raining < 5;
      rk += ((on ? 1 : 0) - rk) * Math.min(1, dt * 3); rain.set(t, rk); op(rain.g, rk > .02 ? 1 : 0);
      if (on) loss = Math.min(1, loss + dt / 5);
      var tot = (dir === 0 ? 80 : 22) * (trees ? .35 : 1), v = tot * loss;
      bar.setAttribute('width', (300 * v / 100).toFixed(1)); fan.setAttribute('rx', (180 * v / 100).toFixed(1));
      op(flowD, dir === 0 ? rk : 0); op(flowA, dir === 1 ? rk * (.6 + .3 * Math.sin(t * 3)) : 0);
      Array.prototype.forEach.call(flowD.childNodes, function (p) { p.setAttribute('stroke-dashoffset', (-t * 70).toFixed(1)); });
      if (raining && t - raining >= 5) { raining = 0; snd('ding'); if (!trees) { res[dir] = 1; tb.set(dir, 1, dir === 0 ? 'زیاد (' + FA(Math.round(tot)) + ' از ۱۰۰)' : 'کم (' + FA(Math.round(tot)) + ' از ۱۰۰)'); after(); } else say(msg, true, 'با درختان، فقط ' + FA(Math.round(tot)) + ' از ۱۰۰ خاک رفت؛ ریشه‌ها خاک را نگه داشتند! 🌳'); }
    });
  }

  /* ۹. بازی پایانی: نگهبان خاک (صفحهٔ ۸۸) */
  function guardGame(root, G) {
    root.innerHTML = ''; var M = 0;
    imgRow(root, G, [['plow.jpg', 'شخم زدن', 31, 170], ['stumps.jpg', 'قطع درختان', 31, 170], ['graze.jpg', 'چرای دام', 31, 170]]);
    para(root, G, '<b>جمع‌آوری اطّلاعات و فکر کنید (صفحهٔ ۸۸):</b> هر کار را در جعبهٔ درست بگذار: فرسایش خاک را <b>بیشتر</b> می‌کند یا از آن <b>جلوگیری</b> می‌کند؟');
    G.sort(G.el('div', '', root), {
      bins: [{ k: 'bad', title: '😟 فرسایش را بیشتر می‌کند' }, { k: 'good', title: '🛡️ از فرسایش جلوگیری می‌کند' }],
      items: [
        { t: 'قطع درختان', k: 'bad', why: 'درست! بدون ریشهٔ درختان، خاک بی‌پناه می‌شود.' }, { t: 'چرای بیش از اندازهٔ دام', k: 'bad', why: 'درست! گیاهان و ریشه‌هایشان از بین می‌روند.' }, { t: 'شخم زدن در جهت شیب', k: 'bad', why: 'شیارهایی که رو به پایین شیب‌اند، راه آب باران می‌شوند و خاک را با خود می‌شویند.' }, { t: 'رها کردن زمین بدون گیاه', k: 'bad', why: 'ریشهٔ گیاهان خاک را نگه می‌دارد؛ زمینِ بی‌گیاه را باد و باران زود می‌برند.' }, { t: 'آتش زدن مراتع', k: 'bad', why: 'آتش گیاهان را از بین می‌برد و خاکِ بی‌پناه را برای فرسایش آماده می‌کند.' },
        { t: 'کاشتن درخت', k: 'good', why: 'آفرین! ریشه‌ها خاک را نگه می‌دارند.' }, { t: 'پلکانی کردن زمین شیب‌دار', k: 'good', why: 'پلّه‌ها سرعت آب را کم می‌کنند و آب فرصت دارد در خاک فرو برود، نه اینکه خاک را بشوید.' }, { t: 'شخم زدن در عرض شیب', k: 'good', why: 'شیارهای عرضی مثل سدهای کوچک جلوی جاری شدن آب و شسته شدن خاک را می‌گیرند.' }, { t: 'ردیف درخت برای جلوگیری از باد', k: 'good', why: 'ردیف درختان سرعت باد را کم می‌کند و نمی‌گذارد خاک را با خودش ببرد.' }, { t: 'مراقبت از جنگل و مرتع', k: 'good', why: 'گیاهان جنگل و مرتع با ریشه‌هایشان خاک را نگه می‌دارند و از آن در برابر باد و باران محافظت می‌کنند.' }
      ],
      onDone: function (m) {
        M += m; var b2 = G.el('div', '', root), w = G.el('div', '', root); snd('ding');
        para(b2, G, '<b>بخش دوم:</b> جاهای خالی خلاصهٔ درس را پر کن.');
        G.blanks(G.el('div', '', b2), {
          text: 'سنگ‌ها بر اثر باد، آب روان، ریشهٔ گیاهان و [[یخ]] زدن آب خرد می‌شوند. برای ساخته شدن یک سانتی‌متر خاک حدود [[۲۰۰]] سال زمان لازم است. ذرّه‌های خاک رس بسیار [[ریز]] است و آب را [[نگه]] می‌دارد. آب از [[ماسه]] زودتر می‌گذرد. باقی‌ماندهٔ پوسیدهٔ گیاهان در خاک [[گیاخاک]] نام دارد. به جابه‌جا شدن خاک با آب و باد [[فرسایش]] می‌گویند.',
          extra: ['درشت', '۲', 'گرما'],
          onDone: function (mm) { M += mm; G.done(G.starsFor(M), 17, 17); again(w, G, function () { guardGame(root, G); }); }
        });
      }
    });
  }

  /* پس‌زمینهٔ متحرّک صفحه (۱۲۸۰×۷۲۰): برگ، دانه‌های خاک و سنگ‌ریزه */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .22 });
    ['#d7ccc8', '#bcaaa4', '#c5e1a5', '#a1887f', '#e6c98a'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .14 }), k = i % 3;
      if (k === 0) leafG(g, ['#8bc34a', '#ff9800', '#a1887f'][i % 3], 34, 15);
      else if (k === 1) rockG(g, sv, 18, { col: ['#a1887f', '#90a4ae', '#e6c98a'][i % 3], seed: 400 + i, spk: 0 });
      else grains(g, 14, -20, -20, 40, 40, ['#8d6e63', '#c27a4a', '#e6c98a'], 2, 4.5, i);
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, k: k });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#c5e1a5');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, f.k === 0 ? Math.sin(t * .8 + i) * 40 : t * 12); });
      twinkleAll(st, t, .8);
    };
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'shake', tab: '🥫 سنگ‌ها در قوطی', title: 'آزمایشگاه «سنگ‌ها در قوطی» (صفحهٔ ۸۰)', intro: 'پیش‌بینی کن کدام سنگ‌ها خرد می‌شوند؛ بعد قوطی را تکان بده.', mount: shakeGame },
      { id: 'bean', tab: '🌱 لوبیا و رس', title: 'کاوشگاه «لوبیا و گلوله‌های رُسی» (صفحه‌های ۸۱ و ۸۲)', intro: 'گلدان را به ترتیب پر کن، چهار هفته آب بده و گلدان را بشکن.', mount: beanGame },
      { id: 'freeze', tab: '🧊 یخ و سنگ', title: 'آزمایشگاه «یخ در بطری و شکاف سنگ» (صفحهٔ ۸۳)', intro: 'فریزر را سرد کن؛ بعد با باران و شب‌های سرد سنگ را بشکن.', mount: freezeGame },
      { id: 'soils', tab: '🔍 سه خاک', title: 'آزمایشگاه «ذرّه‌بین و سه خاک» (صفحهٔ ۸۴)', intro: 'با ذرّه‌بین ذرّه‌های سه خاک را ببین و جدول را کامل کن.', mount: soilsGame },
      { id: 'settle', tab: '🥛 خاک در آب', title: 'آزمایشگاه «خاک در آب» (صفحهٔ ۸۴)', intro: 'پیش‌بینی کن، هم بزن و ته‌نشین شدن سه خاک را مقایسه کن.', mount: settleGame },
      { id: 'humus', tab: '🍂 گیاخاک', title: 'آزمایشگاه «برگ‌ها و گیاخاک» (صفحه‌های ۸۵ و ۸۶)', intro: 'خاک را مرطوب نگه دار تا برگ‌ها گیاخاک شوند.', mount: humusGame },
      { id: 'drain', tab: '💧 نفوذ آب', title: 'آزمایشگاه «نفوذ آب در خاک» (صفحه‌های ۸۶ و ۸۷)', intro: 'آب بریز، در دقیقه‌های ۱۵، ۲۰ و ۳۰ اندازه بگیر و نمودار را ببین.', mount: drainGame },
      { id: 'slope', tab: '🌧️ باران و تپّه', title: 'آزمایشگاه «باران روی تپّه» (صفحهٔ ۸۷)', intro: 'جهت شخم را انتخاب کن، باران بباران و خاکِ شسته‌شده را مقایسه کن.', mount: slopeGame },
      { id: 'guard', tab: '🏆 نگهبان خاک', title: 'بازی پایانی «نگهبان خاک» (صفحهٔ ۸۸)', intro: 'کارهای خوب و بد برای خاک را جدا کن و خلاصهٔ درس را کامل کن.', mount: guardGame }
    ]
  });
})();
