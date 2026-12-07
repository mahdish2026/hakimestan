/* مدرسهٔ علوم پنجم — درس ۱۱: بکارید و بخورید — اثر آب، نوع آب، خاک، هوا و نور بر رشد گیاه، گیاهان شورپسند و درخت‌کاری.
   متن صفحه‌ها و فیلم در data.js است (ساختهٔ tools/oloom5/build.py build 11)؛ این‌جا بازی‌ها، آزمایشگاه‌ها و پویانمایی‌های فیلم است.
   همهٔ شکل‌ها با SVG کشیده شده‌اند؛ رفتارها از روی علم درست ساخته شده‌اند:
   گیاهِ بی‌آب پژمرده و زرد می‌شود، آب شور رشد را کم می‌کند (آب معمولی > آب مقطّر > آب شور)،
   عدس در خاک باغچه بهتر از ماسه و رس رشد می‌کند، گیاهِ ظرف دربسته پژمرده و گیاهِ بی‌نور زرد و باریک و بلند می‌شود.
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

  var ANIMS = {
    /* s1. از دانه تا محصول: گوجه‌های رسیده و پرسش نیازهای گیاه */
    gardenIntro: function (sv) {
      var GY = 400, od = outdoor(sv, GY, { g1: '#8d6e63', g2: '#5d4037', sx: 90 });
      S(sv, 'path', { d: 'M40 ' + (GY + 4) + ' Q380 ' + (GY - 14) + ' 720 ' + (GY + 4) + ' V' + (GY + 30) + ' H40 Z', fill: '#6d4c41' });
      var X = [150, 290, 430], pl = X.map(function (x, i) {
        S(sv, 'path', { d: 'M' + (x + 14) + ' ' + (GY + 6) + ' V' + (GY - 190), stroke: '#bcaaa4', 'stroke-width': 5, 'stroke-linecap': 'round' });
        var b = beanG(sv, sv), fr = [0, 1, 2, 3].map(function (k) { return S(sv, 'circle', { r: 11, stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.5 }); });
        return { x: x, b: b, fr: fr };
      });
      var basket = S(sv, 'g', {}); S(basket, 'path', { d: 'M-40 -30 H40 L30 10 H-30 Z', fill: '#c49a6c', stroke: '#8d6e3a', 'stroke-width': 2.5 }); S(basket, 'path', { d: 'M-34 -30 Q0 -76 34 -30', fill: 'none', stroke: '#8d6e3a', 'stroke-width': 4 }); for (var i = 0; i < 4; i++) S(basket, 'path', { d: 'M-36 ' + (-22 + i * 8) + ' H36', stroke: 'rgba(110,80,40,.4)', 'stroke-width': 1.5 }); tr(basket, 610, GY + 4);
      var inB = [0, 1, 2].map(function (i) { var c = S(sv, 'circle', { r: 11, fill: '#e53935', stroke: '#b71c1c', 'stroke-width': 1.5 }); tr(c, 594 + i * 16, GY - 30); op(c, 0); return c; });
      var fly = S(sv, 'circle', { r: 11, fill: '#e53935', stroke: '#b71c1c', 'stroke-width': 1.5 }); op(fly, 0);
      var k = boy(sv, 690, GY - 124, { s: .82, shirt: '#2e7d32', pants: '#1b5e20' });
      var q = tag(sv, 380, 56, 'گیاه برای رشد به چه نیاز دارد؟', { size: 24, fill: '#33691e', stroke: '#c5e1a5' });
      var needs = ['💧 آب؟', '☀️ نور؟', '🟫 خاک؟', '🌬️ هوا؟'].map(function (s, i) { return tag(sv, 140 + i * 160, 112, s, { size: 20, fill: '#1f2a44', stroke: '#90caf9' }); });
      return function (u, dur) {
        var T = Math.max(8, dur); od(u);
        var g = seg(u, .2, T * .4), rp = seg(u, T * .32, T * .25), pk = seg(u, T * .6, 1.6);
        pl.forEach(function (p, i) {
          var top = p.b.set(g, p.x, GY, { root: 0, sway: Math.sin(u * 1.4 + i) * 3, hs: 1.05 });
          p.fr.forEach(function (c, j) {
            var f = [.42, .58, .7, .5][j], x = lerp(p.x, top[0], f) + (j % 2 ? 16 : -16), y = lerp(GY, top[1], f) + 6, a = cl((g - .55 - j * .08) * 4);
            var hide = i === 2 && j === 0 && pk > 0;
            tr(c, x, y, Math.max(.01, a)); op(c, hide ? 0 : a); c.setAttribute('fill', mix('#9ccc65', '#e53935', cl(rp * 1.3 - j * .1)));
            if (i === 2 && j === 0 && pk > 0) { var fx = lerp(x, 610, pk), fy = lerp(y, GY - 30, pk) - Math.sin(pk * Math.PI) * 80; tr(fly, fx, fy); op(fly, pk < 1 ? 1 : 0); }
          });
        });
        inB.forEach(function (c, i) { op(c, i === 0 ? (pk >= 1 ? 1 : 0) : rp > .9 ? 1 : 0); });
        k.set(u, { talk: 0, arm: pk > 0 && pk < 1 ? -70 : 8, look: -6, jump: pk >= 1 ? .3 * (1 - seg(u, T * .6 + 2, 1)) : 0 });
        q.show(seg(u, T * .7, .6)); needs.forEach(function (n, i) { n.show(seg(u, T * .74 + i * .35, .5)); });
      };
    },
    /* s2. راهروی مدرسه: شمعدانی‌های سالم و پژمرده */
    geraniumHall: function (sv) {
      skyRect(sv, '#e8f5e9', '#c8e6c9'); S(sv, 'rect', { y: 300, width: 760, height: 228, fill: F.grad(sv, [['#cfd8dc', 0], ['#90a4ae', 1]]) });
      for (var i = 0; i < 8; i++) S(sv, 'path', { d: 'M' + (i * 110 - 40) + ' 528 L' + (i * 110 + 30) + ' 300', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2 });
      [60, 420].forEach(function (x) { S(sv, 'rect', { x: x, y: 40, width: 220, height: 150, rx: 6, fill: '#bbdefb', stroke: '#8d6e63', 'stroke-width': 8 }); S(sv, 'path', { d: 'M' + (x + 110) + ' 40 V190', stroke: '#8d6e63', 'stroke-width': 6 }); });
      S(sv, 'rect', { x: 30, y: 352, width: 560, height: 16, rx: 4, fill: '#8d6e63' }); S(sv, 'rect', { x: 50, y: 368, width: 12, height: 110, fill: '#6d4c41' }); S(sv, 'rect', { x: 558, y: 368, width: 12, height: 110, fill: '#6d4c41' });
      var HL = [1, .2, .9, .3], X = [100, 230, 360, 490], gs = X.map(function () { return geraniumG(sv, sv, .95); });
      var k1 = boy(sv, 640, 300, { s: .72 }), k2 = boy(sv, 712, 306, { s: .7, shirt: '#ef6c00', pants: '#37474f', hair: '#212121' });
      var qs = X.map(function (x, i) { return HL[i] < .5 ? tag(sv, x, 168, '؟ پژمرده', { size: 19, fill: '#b71c1c', stroke: '#ef9a9a' }) : tag(sv, x, 168, '✓ سالم', { size: 19, fill: '#1b5e20', stroke: '#a5d6a7' }); });
      var big = tag(sv, 380, 236, 'چرا رشدشان فرق دارد؟', { size: 24, fill: '#4a148c', stroke: '#ce93d8' });
      return function (u, dur) {
        var T = Math.max(7, dur);
        gs.forEach(function (g, i) { var h = lerp(1, HL[i], seg(u, .6, T * .3)); g.set(X[i], 352, h, Math.sin(u * 1.3 + i) * 2 * h); });
        k1.set(u, { look: -10, arm: seg(u, T * .4, .6) * -60, talk: u > T * .45 && u < T * .7 ? 1 : 0 }); k2.set(u, { look: -14 });
        qs.forEach(function (q, i) { q.show(seg(u, T * .35 + i * .3, .5)); }); big.show(seg(u, T * .6, .6));
      };
    },
    /* s2. نکتهٔ بهداشتی: دستکش، سپس شستن دست‌ها با آب و مایع دستشویی */
    handWash: function (sv) {
      skyRect(sv, '#e0f7fa', '#b2ebf2');
      for (var i = 0; i < 9; i++) for (var j = 0; j < 4; j++) S(sv, 'rect', { x: i * 88, y: j * 70, width: 86, height: 68, fill: (i + j) % 2 ? '#e0f2f1' : '#f1f8e9', opacity: .7 });
      S(sv, 'path', { d: 'M150 380 H610 Q600 500 380 500 Q160 500 150 380 Z', fill: F.grad(sv, [['#ffffff', 0], ['#cfd8dc', 1]]), stroke: '#90a4ae', 'stroke-width': 3 });
      S(sv, 'ellipse', { cx: 380, cy: 382, rx: 230, ry: 18, fill: '#eceff1', stroke: '#b0bec5', 'stroke-width': 3 });
      S(sv, 'path', { d: 'M350 60 H430 V84 H400 V120 Q400 132 388 132 H372', fill: 'none', stroke: '#90a4ae', 'stroke-width': 18, 'stroke-linejoin': 'round' }); S(sv, 'rect', { x: 366, y: 128, width: 26, height: 16, rx: 4, fill: '#78909c' });
      var water = S(sv, 'rect', { x: 370, y: 144, width: 18, height: 240, rx: 9, fill: 'rgba(79,195,247,.75)' });
      var soap = S(sv, 'g', {}); S(soap, 'rect', { x: -22, y: -60, width: 44, height: 64, rx: 10, fill: '#f48fb1', stroke: '#ad1457', 'stroke-width': 2 }); S(soap, 'rect', { x: -6, y: -84, width: 12, height: 26, fill: '#ad1457' }); S(soap, 'path', { d: 'M-4 -82 H-26', stroke: '#ad1457', 'stroke-width': 6, 'stroke-linecap': 'round' }); F.text(soap, 0, -22, '🧼', { size: 22 }); tr(soap, 660, 380);
      var hL = handG(sv, '#f6c79f', '#d39b72'), hR = handG(sv, '#f6c79f', '#d39b72'), gL = handG(sv, '#42a5f5'), gR = handG(sv, '#42a5f5');
      var bub = []; for (i = 0; i < 18; i++) bub.push(S(sv, 'circle', { r: 4 + rnd(i) * 9, fill: 'rgba(255,255,255,.75)', stroke: 'rgba(129,212,250,.9)', 'stroke-width': 1.5 }));
      var pot = S(sv, 'g', {}); potG(pot, sv, 110, 80); S(pot, 'ellipse', { cx: 0, cy: -74, rx: 50, ry: 8, fill: GARD }); tr(pot, 120, 372);
      var t1 = tag(sv, 380, 40, '۱. هنگام کار با خاک دستکش بپوش 🧤', { size: 22, fill: '#0d47a1', stroke: '#90caf9' }), t2 = tag(sv, 380, 40, '۲. با آب و مایع دستشویی دست‌ها را بشوی', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(6, dur), off = seg(u, T * .38, .8), wash = seg(u, T * .45, .6), rub = u > T * .5 ? Math.sin(u * 7) * 18 : 0;
        var y = 300 - off * 10, xl = 300 + rub * (wash > 0 ? 1 : 0) + Math.sin(u * 2) * 4 * (1 - wash), xr = 460 - rub * (wash > 0 ? 1 : 0);
        tr(hL, xl, y, 1.25, 18); tr(hR, xr, y, 1.25, -18);
        tr(gL, xl - off * 160, y - off * 120, 1.3, 18 - off * 80); op(gL, 1 - off); tr(gR, xr + off * 160, y - off * 120, 1.3, -18 + off * 80); op(gR, 1 - off);
        op(water, wash); op(pot, 1 - off);
        bub.forEach(function (b, i) { var p = (u * .5 + i / 18) % 1; tr(b, 380 + Math.cos(i * 2.3) * (40 + p * 70), 320 - p * 120 + Math.sin(u * 3 + i) * 6); op(b, wash * (1 - p)); });
        t1.show(1 - seg(u, T * .4, .4)); t2.show(seg(u, T * .45, .5));
      };
    },
    /* s3. کاشت: خاک مساوی، ۵ دانهٔ هم‌اندازه، عمق ۱ سانتی‌متر */
    lentilPlant: function (sv) {
      skyRect(sv, '#fff8e1', '#ffecb3'); S(sv, 'rect', { y: 470, width: 760, height: 58, fill: '#a1887f' });
      var p = potG(sv, sv, 400, 250); tr(p.g, 360, 476);
      var SURF = -206, soil = S(p.inner, 'rect', { x: -220, width: 440, fill: F.grad(sv, [['#6d4c41', 0], [GARD, 1]]) });
      var gr = grains(p.inner, 160, -200, SURF, 400, 210, ['#3e2723', '#8d6e63', '#4e342e'], 1.2, 3.4, 7);
      var XS = [-120, -60, 0, 60, 120], holes = XS.map(function (x) { return S(p.inner, 'path', { d: 'M' + (x - 14) + ' ' + SURF + ' Q' + x + ' ' + (SURF + 46) + ' ' + (x + 14) + ' ' + SURF + ' Z', fill: '#fff8e1' }); });
      var seeds = XS.map(function () { return seedL(sv); });
      var cover = XS.map(function (x) { return S(p.inner, 'path', { d: 'M' + (x - 15) + ' ' + (SURF - 1) + ' Q' + x + ' ' + (SURF + 47) + ' ' + (x + 15) + ' ' + (SURF - 1) + ' Z', fill: '#5d4037' }); });
      var finger = S(sv, 'rect', { x: -9, y: -90, width: 18, height: 90, rx: 9, fill: '#f6c79f', stroke: '#d39b72', 'stroke-width': 2 });
      var dim = S(sv, 'g', {}); S(dim, 'path', { d: 'M0 0 V40 M-8 8 L0 0 L8 8 M-8 32 L0 40 L8 32', stroke: '#d84315', 'stroke-width': 3, fill: 'none' }); F.text(dim, 14, 26, '۱ سانتی‌متر', { size: 18, fill: '#d84315', anchor: 'end' });
      var steps = ['۱. خاک باغچهٔ مساوی', '۲. پنج دانهٔ سالم و هم‌اندازه', '۳. عمق یکسان: حدود ۱ سانتی‌متر', '۴. روی دانه‌ها را با خاک بپوشان'].map(function (s, i) { return tag(sv, 380, 40, s, { size: 22, fill: '#4e342e', stroke: '#d7ccc8' }); });
      return function (u, dur) {
        var T = Math.max(8, dur), f = seg(u, .2, T * .18), lv = lerp(0, SURF, f);
        soil.setAttribute('y', lv.toFixed(1)); soil.setAttribute('height', (-lv + 4).toFixed(1)); gr.setAttribute('transform', 'translate(0 ' + ((1 - f) * 220).toFixed(1) + ')');
        var t0 = T * .25, per = T * .07, cov = seg(u, T * .72, .8), fx = -999, fy = 0;
        XS.forEach(function (x, i) {
          var a = t0 + i * per, poke = cl((u - a) / (per * .5)), drop = seg(u, a + per * .5, per * .5);
          op(holes[i], poke > .5 ? 1 : 0); op(cover[i], cov);
          var sx = 360 + x, sy = 476 + SURF + 24;
          tr(seeds[i], sx, lerp(476 + SURF - 120, sy, drop), 1, 20 * (1 - drop)); op(seeds[i], drop > 0 ? 1 : 0);
          if (u > a && u < a + per * .5) { fx = sx; fy = 476 + SURF + 22 - Math.sin(poke * Math.PI) * 30 - 30; }
        });
        if (fx > -999) { tr(finger, fx, fy); op(finger, 1); } else op(finger, 0);
        tr(dim, 360 + 222, 476 + SURF - 2); op(dim, seg(u, T * .6, .5));
        var st = u < t0 ? 0 : u < t0 + per * 2 ? 1 : u < T * .7 ? 2 : 3;
        steps.forEach(function (s, i) { s.show(i === st ? 1 : 0); });
      };
    },
    /* s4. گلدان ۱ هر سه روز آب، گلدان ۲ بی‌آب */
    waterNoWater: function (sv) {
      var R = room(sv), SY = R.sy, X = [250, 510];
      var pots = [npot(sv, sv, { label: 'با آب', num: '۱', col: '#e53935' }), npot(sv, sv, { label: 'بدون آب', num: '۲', col: '#1e88e5' })];
      pots.forEach(function (p, i) { tr(p.g, X[i], SY); });
      var pls = X.map(function () { return lentils(sv, 5); });
      var gl = glassG(sv, sv), str = stream(sv), day = counter(sv, 380, 300, '#e65100');
      var v1 = verdict(sv, 250, 150, true, 'سالم و شاداب'), v2 = verdict(sv, 510, 150, false, 'پژمرده و خشک');
      var H1 = [1, 3, 5, 7.5, 9.5, 12, 14], H2 = [1, 2.5, 3.5, 4, 4, 4, 4];
      return function (u, dur) {
        var T = Math.max(9, dur); R.set(u);
        var d = 1 + 12 * cl((u - .6) / (T * .78)), ti = (d - 1) / 2;
        day.setText('روز ' + FA(Math.floor(d))); tr(day.g, 380, 300);
        var wet = -1; [1, 4, 7, 10, 13].forEach(function (w) { if (d >= w - .25 && d < w + .55) wet = (d - w + .25) / .8; });
        var top = SY + pots[0].top;
        if (wet >= 0) { var k = Math.sin(cl(wet) * Math.PI); gl.set(X[0] + 60, top - 70, -k * 100, 1 - wet); op(gl.g, 1); str.set(X[0] + 30, top - 80, X[0] + 10, top, k > .5 ? 1 : 0); }
        else { op(gl.g, 0); str.set(0, 0, 0, 0, 0); }
        pls[0].set(X[0], top, interp(H1, ti) * 9, { sway: Math.sin(u * 1.5) * 2 });
        var dry = cl((d - 6) / 6);
        pls[1].set(X[1], top, interp(H2, ti) * 9 * (1 - dry * .25), { wilt: cl((d - 5) / 5), yellow: cl((d - 5) / 4), dry: dry });
        v1.show(seg(u, T * .82, .5)); v2.show(seg(u, T * .86, .5));
      };
    },
    /* s5. آب مقطّر، آب معمولی، آب شور */
    threeWaters: function (sv) {
      var R = room(sv, { wx: 260, ww: 240, wh: 150 }), SY = R.sy, X = [150, 380, 610];
      var pots = WATER3.map(function (w, i) { var p = npot(sv, sv, { label: w.name, num: FA(i + 3), col: ['#7e57c2', '#00897b', '#f4511e'][i], w: 130, h: 92, ls: 14 }); tr(p.g, X[i], SY); return p; });
      var bt = WATER3.map(function (w, i) { var g = S(sv, 'g', {}); bottleG(g, sv, ['rgba(227,242,253,.8)', 'rgba(100,181,246,.6)', 'rgba(224,224,224,.75)'][i], ['مقطّر', 'معمولی', 'شور'][i]); if (i === 2) for (var k = 0; k < 9; k++) S(g, 'rect', { x: -12 + (k % 3) * 9, y: -14 - Math.floor(k / 3) * 7, width: 5, height: 5, fill: '#fff', stroke: '#9e9e9e', 'stroke-width': .8, transform: 'rotate(' + k * 20 + ')' }); return g; });
      var pls = X.map(function () { return lentils(sv, 5); }), day = counter(sv, 120, 60, '#e65100');
      var hs = X.map(function (x) { return tag(sv, x, 0, '', { size: 18, fill: '#0d47a1', stroke: '#90caf9' }); });
      return function (u, dur) {
        var T = Math.max(9, dur); R.set(u);
        var top = SY + pots[0].top, pour = seg(u, .3, 1.6);
        bt.forEach(function (b, i) { var k = Math.sin(pour * Math.PI); tr(b, X[i] + 50 - k * 10, top - 40 - k * 30, 1, -k * 110); op(b, 1 - seg(u, 2, .6)); });
        var d = 1 + 12 * cl((u - 2.4) / (T * .72)), ti = (d - 1) / 2;
        day.setText('روز ' + FA(Math.floor(d)));
        WATER3.forEach(function (w, i) { var h = interp(w.v, ti); pls[i].set(X[i], top, h * 10, { sway: Math.sin(u * 1.4 + i) * 2, yellow: i === 2 ? cl((d - 4) / 7) * .8 : 0, wilt: i === 2 ? cl((d - 7) / 6) * .3 : 0, thin: i === 2 ? .3 : 0 }, 18); hs[i].setText(faNum(h) + ' سانتی‌متر'); hs[i].show(seg(u, T * .8, .5), top - h * 10 - 34); });
      };
    },
    /* s5. اندازه‌گیری طول ساقه‌ها و میانگین */
    stemMeasure: function (sv) {
      skyRect(sv, '#f1f8e9', '#dcedc8'); S(sv, 'rect', { y: 460, width: 760, height: 68, fill: '#a1887f' });
      var PX = 230, p = npot(sv, sv, { w: 240, h: 110, col: '#00897b', label: 'آب معمولی', num: '۴', ls: 15 }); tr(p.g, PX, 462);
      var top = 462 + p.top, CM = [13, 15, 14, 14, 14], pc = 15, gap = 40, pl = lentils(sv, 5);
      var rul = rulerG(sv, 16, pc), nums = CM.map(function (c, i) { return tag(sv, PX + (i - 2) * gap, 0, FA(c), { size: 17, fill: '#e65100', stroke: '#ffcc80' }); });
      var cd = card(sv, 560, 250, 330, 300, '#ffb74d');
      var L = [mathT(sv, 560, 150, '۱۳ + ۱۵ + ۱۴ + ۱۴ + ۱۴', { size: 23, fill: '#37474f' }), mathT(sv, 560, 200, '= ۷۰', { size: 26, fill: '#37474f' }), mathT(sv, 560, 260, '۷۰ ÷ ۵ = ۱۴', { size: 30, fill: '#d84315' })];
      var res = F.text(sv, 560, 330, 'میانگین: ۱۴ سانتی‌متر', { size: 24, fill: '#1b5e20' }), hd = F.text(sv, 560, 116, 'جمع ÷ تعداد گیاهان', { size: 18, fill: '#6d4c41' });
      return function (u, dur) {
        var T = Math.max(8, dur);
        pl.set(PX, top, CM.map(function (c) { return c * pc; }), { sway: Math.sin(u * 1.3) * 1.5 }, gap);
        var per = T * .1, m = cl((u - .5) / per), idx = Math.min(4, Math.floor(m * 0 + (u - .5) / per)), mv = (u - .5) / per;
        if (u > .5 && mv < 5) { var i = Math.floor(mv), f = mv - i, x = PX + (i - 2) * gap + 10; tr(rul, x, top); op(rul, 1); } else op(rul, u > .5 ? 0 : 0);
        nums.forEach(function (n, i) { n.show(cl((mv - i - .6) * 3), top - CM[i] * pc - 26); });
        var e0 = .5 + per * 5.2; op(cd, seg(u, e0, .5)); op(hd, seg(u, e0, .5));
        L.forEach(function (l, i) { op(l, seg(u, e0 + .5 + i * per * .7, .5)); }); op(res, seg(u, e0 + .5 + 3 * per * .7, .5));
      };
    },
    /* s5. نمودار ستونی: رشد روز به روز تا روز سیزدهم */
    waterChart: function (sv) {
      skyRect(sv, '#f3f8ff', '#e3f2fd');
      var ch = barChart(sv, sv, { x: 150, y: 430, w: 540, h: 300, max: 15, step: 3, cats: WATER3.map(function (w) { return w.name; }), ser: [{ name: '', col: '#1e88e5' }], catCols: WATER3.map(function (w) { return w.col; }), vals: [[10, 14, 3]], unit: 'سانتی‌متر' });
      var day = counter(sv, 200, 60, '#e65100'), best = tag(sv, 530, 60, '🏆 آب معمولی: بیشترین رشد', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' }), low = tag(sv, 600, 290, 'آب شور: کمترین', { size: 18, fill: '#b71c1c', stroke: '#ef9a9a' });
      var pl = [0, 1, 2].map(function () { return lentilG(sv); });
      return function (u, dur) {
        var T = Math.max(7, dur), d = 1 + 12 * cl((u - .4) / (T * .6)), ti = (d - 1) / 2;
        var vs = WATER3.map(function (w) { return interp(w.v, ti); }); ch.setV(vs); day.setText('روز ' + FA(Math.floor(d)));
        vs.forEach(function (v, i) { var x = 150 + i * 180 + 90, y = 430 - v / 15 * 300 - 26; pl[i].set(x, y, 16 + v * 2.4, { yellow: i === 2 ? .7 : 0, sway: Math.sin(u * 2 + i) * 2 }); });
        best.show(seg(u, T * .7, .5)); low.show(seg(u, T * .78, .5));
      };
    },
    /* s6. آبیاری منظّم و به‌موقع با لوله‌های قطره‌ای */
    irrigate: function (sv) {
      var GY = 270, od = outdoor(sv, GY, { g1: '#8d6e63', g2: '#6d4c41', sx: 640, sy: 60 });
      var tank = S(sv, 'g', {}); S(tank, 'rect', { x: -36, y: -110, width: 72, height: 110, rx: 10, fill: F.grad(sv, [['#90caf9', 0], ['#1e88e5', 1]], { x2: 1, y2: 0 }), stroke: '#0d47a1', 'stroke-width': 2 }); F.text(tank, 0, -50, '💧', { size: 28 }); tr(tank, 56, 330);
      var ROWS = [330, 400, 470], pipes = [], plants = [], dr = [];
      ROWS.forEach(function (y, r) {
        S(sv, 'path', { d: 'M90 ' + (y + 4) + ' H730', stroke: '#5d4037', 'stroke-width': 18, 'stroke-linecap': 'round', opacity: .5 });
        pipes.push(S(sv, 'path', { d: 'M92 ' + (y - 2) + ' H730', stroke: '#263238', 'stroke-width': 5 }));
        for (var i = 0; i < 9; i++) { plants.push({ L: lentilG(sv), x: 130 + i * 68 + (r % 2) * 20, y: y, s: .7 + r * .15 }); dr.push({ e: S(sv, 'path', { d: 'M0 -4 Q3 1 0 3 Q-3 1 0 -4 Z', fill: '#29b6f6' }), x: 130 + i * 68 + (r % 2) * 20 + 14, y: y, ph: rnd(i + r * 9) }); }
      });
      var clk = S(sv, 'g', {}); S(clk, 'circle', { r: 32, fill: '#fff', stroke: '#455a64', 'stroke-width': 4 }); for (var h = 0; h < 12; h++) S(clk, 'path', { d: 'M0 -26 V-21', stroke: '#455a64', 'stroke-width': 2, transform: 'rotate(' + h * 30 + ')' });
      var hand = S(clk, 'path', { d: 'M0 0 V-22', stroke: '#e53935', 'stroke-width': 3.5, 'stroke-linecap': 'round' }); tr(clk, 200, 70);
      var t1 = tag(sv, 400, 70, 'آبیاری منظّم و به‌موقع', { size: 24, fill: '#0d47a1', stroke: '#90caf9' }), t2 = tag(sv, 400, 130, 'محصول بیشتر و مرغوب‌تر 🌾', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(7, dur), on = seg(u, .5, .6), g = seg(u, .8, T * .7); od(u);
        hand.setAttribute('transform', 'rotate(' + (u * 120).toFixed(1) + ')');
        plants.forEach(function (p, i) { p.L.set(p.x, p.y, (20 + g * 80) * p.s * (.9 + rnd(i) * .2), { sway: Math.sin(u * 1.5 + i) * 2, yellow: .5 * (1 - g) }); });
        dr.forEach(function (d) { var q = (u * .9 + d.ph) % 1; tr(d.e, d.x, d.y + 2 + q * 14); op(d.e, on * (q < .8 ? 1 : 0)); });
        t1.show(seg(u, T * .2, .5)); t2.show(seg(u, T * .6, .5));
      };
    },
    /* s6. گیاهان شورپسند: حرا در آب دریا، نخل، گز و تاغ */
    saltPlants: function (sv) {
      skyRect(sv, '#81d4fa', '#e1f5fe'); var sun = F.sun(sv, 680, 66, 28, { face: false });
      S(sv, 'path', { d: 'M0 300 H330 Q300 400 260 528 H0 Z', fill: F.grad(sv, [['#26c6da', 0], ['#00838f', 1]]) });
      S(sv, 'path', { d: 'M330 300 H760 V528 H260 Q300 400 330 300 Z', fill: F.grad(sv, [['#f5deb3', 0], ['#e0c08a', 1]]) });
      var wv = [0, 1, 2].map(function (i) { return S(sv, 'path', { fill: 'none', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 3, 'stroke-linecap': 'round' }); });
      var salt = grains(sv, 40, 360, 330, 390, 190, ['#ffffff', '#f5f5f5'], 1.4, 3, 3);
      var m1 = mangroveG(sv, sv, .95), m2 = mangroveG(sv, sv, .8), pm = palmG(sv, sv, 1.1), gz = S(sv, 'g', {}), tg = S(sv, 'g', {}); shrubG(gz, sv, true); shrubG(tg, sv, false);
      var nm = [['درخت حرا', 150, 200], ['نخل خرما', 420, 120], ['گز', 560, 290], ['تاغ', 680, 300]].map(function (n) { return [tag(sv, n[1], n[2], n[0], { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' }), n]; });
      var bad = card(sv, 560, 470, 340, 74, '#ef9a9a'); F.text(bad, 0, -8, '✗ لوبیا، عدس و کاهو', { size: 20, fill: '#b71c1c' }); F.text(bad, 0, 20, 'در آب شور آسیب می‌بینند', { size: 16, fill: '#6d4c41' });
      return function (u, dur) {
        var T = Math.max(7, dur); sun.set(u);
        wv.forEach(function (w, i) { var y = 340 + i * 50, o = (u * 30 + i * 40) % 80; w.setAttribute('d', 'M' + (-40 + o) + ' ' + y + ' q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0'); });
        var a = [seg(u, .3, .8), seg(u, .6, .8), seg(u, T * .25, .8), seg(u, T * .35, .8), seg(u, T * .45, .8)];
        m1.set(150, 420, Math.max(.01, a[0])); m2.set(250, 450, Math.max(.01, a[1])); pm.set(420, 360, Math.sin(u * 1.2) * 4, Math.max(.01, a[2]));
        tr(gz, 560, 400, Math.max(.01, a[3] * 1.2)); tr(tg, 680, 410, Math.max(.01, a[4] * 1.15));
        nm[0][0].show(a[0]); nm[1][0].show(a[2]); nm[2][0].show(a[3]); nm[3][0].show(a[4]);
        op(salt, .9); op(bad, seg(u, T * .7, .6));
      };
    },
    /* s7. سه گلدان با سه خاک؛ بقیهٔ شرایط یکسان */
    soilPots: function (sv) {
      var R = room(sv, { wx: 300, ww: 260, wh: 170 }), SY = R.sy, X = [170, 400, 630];
      var pots = SOILS.map(function (s, i) { var p = npot(sv, sv, { label: s.name, num: FA(i + 1), col: '#90a4ae', soil: s.col, w: 140, h: 100, ls: 15 }); tr(p.g, X[i], SY); return p; });
      var top = SY + pots[0].top;
      var mounds = SOILS.map(function (s, i) { var g = S(sv, 'g', {}); pileG(g, sv, 104, 26, s, 9 + i); tr(g, X[i], top + 6); return g; });
      var seeds = []; X.forEach(function (x) { for (var k = 0; k < 5; k++) seeds.push({ e: seedL(sv), x: x + (k - 2) * 16 }); });
      var can = canG(sv, sv), dr = drops(sv, 10);
      var ck = card(sv, 140, 140, 240, 200, '#a5d6a7'), rows = ['✓ دانهٔ یکسان', '✓ آب یکسان', '✓ نور یکسان', '🔁 فقط خاک فرق دارد'].map(function (s, i) { var t = F.text(ck, 0, -54 + i * 40, s, { size: 19, fill: i < 3 ? '#1b5e20' : '#d84315' }); return t; });
      return function (u, dur) {
        var T = Math.max(7, dur); R.set(u);
        mounds.forEach(function (m, i) { tr(m, X[i], top + 6 + (1 - seg(u, .2 + i * .3, .6)) * -200); op(m, seg(u, .2 + i * .3, .3)); });
        seeds.forEach(function (s, k) { var a = seg(u, 1.6 + k * .08, .5); tr(s.e, s.x, lerp(top - 120, top - 6, a)); op(s.e, a > 0 ? 1 - seg(u, 3.4, .4) : 0); });
        var w0 = T * .4, per = T * .12, wi = Math.floor((u - w0) / per);
        if (u > w0 && wi < 3) { var f = (u - w0) / per - wi, tip = can.set(X[wi] + 70, top - 110, Math.sin(cl(f) * Math.PI) * 1.2); op(can.g, 1); dr(tip[0], tip[1], u, f > .2 && f < .8 ? 1 : 0, 80); } else { op(can.g, 0); dr(0, 0, u, 0); }
        op(ck, seg(u, .4, .5)); rows.forEach(function (r, i) { op(r, seg(u, .8 + i * T * .12, .4)); });
      };
    },
    /* s7. ریشه در سه خاک: رس آب را نگه می‌دارد، ماسه آب را رد می‌کند، خاک باغچه بهترین */
    rootsInSoils: function (sv) {
      skyRect(sv, '#fff8e1', '#ffe0b2'); S(sv, 'rect', { y: 492, width: 760, height: 36, fill: '#a1887f' });
      var X = [130, 380, 630], RS = [.45, .95, 1], HS = [.42, .5, 1], SURF = -190;
      var pots = SOILS.map(function (s, i) {
        var p = potG(sv, sv, 200, 222); tr(p.g, X[i], 492);
        S(p.inner, 'rect', { x: -110, y: SURF, width: 220, height: 200, fill: F.grad(sv, [[shade(s.col, .1), 0], [s.dark, 1]]) });
        grains(p.inner, i === 1 ? 140 : 220, -100, SURF, 200, 200, [shade(s.col, .3), s.dark, shade(s.col, -.15)], s.fine * .4, s.fine * .9, 11 + i);
        return p;
      });
      var puddle = S(sv, 'ellipse', { cx: X[0], cy: 492 + SURF + 2, rx: 70, ry: 7, fill: 'rgba(79,195,247,.75)' });
      var wetG = S(sv, 'rect', { x: X[2] - 80, y: 492 + SURF, width: 160, height: 150, fill: 'rgba(79,195,247,.14)' });
      var dd = [0, 1, 2, 3].map(function () { return S(sv, 'path', { d: 'M0 -5 Q4 1 0 4 Q-4 1 0 -5 Z', fill: '#29b6f6' }); });
      var pl = SOILS.map(function () { return beanG(sv, sv); });
      var nm = SOILS.map(function (s, i) { return tag(sv, X[i], 40, s.name, { size: 21, fill: s.dark, stroke: shade(s.col, .3) }); });
      var vd = [['آب می‌ماند، هوا کم', 0], ['آب زود می‌رود', 0], ['بهترین رشد', 1]].map(function (v, i) { return verdict(sv, X[i], 92, v[1], v[0]); });
      return function (u, dur) {
        var T = Math.max(7, dur), g = seg(u, .5, T * .65);
        pl.forEach(function (b, i) { b.set(g, X[i], 492 + SURF, { root: g, rs: RS[i], hs: HS[i], sway: Math.sin(u * 1.4 + i) * 2, yellow: i < 2 ? .35 * g : 0 }); });
        op(puddle, .3 + .5 * seg(u, 1, 1)); op(wetG, seg(u, 1, 1));
        dd.forEach(function (d, i) { var q = (u * .8 + i / 4) % 1; tr(d, X[1] - 30 + i * 20, 494 + q * 30); op(d, q < .9 ? .9 : 0); });
        nm.forEach(function (n) { n.show(seg(u, .2, .5)); }); vd.forEach(function (v, i) { v.show(seg(u, T * .72 + i * .4, .5)); });
      };
    },
    /* s8. نمودار روز دهم: رس، ماسه، خاک باغچه */
    soilChart: function (sv) {
      skyRect(sv, '#fffaf0', '#fff3e0');
      var ch = barChart(sv, sv, { x: 150, y: 430, w: 540, h: 300, max: 10, step: 2, cats: SOIL3.map(function (s) { return s.name; }), ser: [{ name: '', col: GARD }], catCols: SOIL3.map(function (s) { return s.col; }), vals: [[4, 5, 9.5]], unit: 'سانتی‌متر' });
      var day = counter(sv, 200, 60, '#e65100'), best = tag(sv, 560, 60, '🏆 خاک باغچه', { size: 22, fill: '#1b5e20', stroke: '#a5d6a7' });
      var pl = [0, 1, 2].map(function () { return lentilG(sv); });
      return function (u, dur) {
        var T = Math.max(6, dur), d = 1 + 9 * cl((u - .4) / (T * .6)), ti = d - 1;
        var vs = SOIL3.map(function (s) { return interp(s.v, ti); }); ch.setV(vs); day.setText('روز ' + FA(Math.floor(d)));
        vs.forEach(function (v, i) { var x = 150 + i * 180 + 90, y = 430 - v / 10 * 300 - 26; pl[i].set(x, y, v > .1 ? 14 + v * 3 : 0, { sway: Math.sin(u * 2 + i) * 2, yellow: i < 2 ? .3 : 0 }); });
        best.show(seg(u, T * .72, .5));
      };
    },
    /* s8. ماسه + رس + کود = خاک باغچه؛ موادّ غذایی در آب حل می‌شوند و ریشه جذب می‌کند */
    gardenMix: function (sv) {
      skyRect(sv, '#f9fbe7', '#f0f4c3');
      var SRC = [SOILS[1], SOILS[0], HUM], NM = ['ماسه', 'رس', 'کود'], PX = [110, 250, 390];
      var piles = SRC.map(function (s, i) { var g = S(sv, 'g', {}); pileG(g, sv, 110, 60, s, 20 + i); return g; });
      var labs = NM.map(function (n, i) { return tag(sv, PX[i], 200, n, { size: 19, fill: '#4e342e', stroke: '#d7ccc8' }); });
      var plus = [180, 320].map(function (x) { return F.text(sv, x, 160, '+', { size: 34, fill: '#6d4c41' }); });
      var bowl = S(sv, 'g', {}); S(bowl, 'path', { d: 'M-130 0 Q-120 100 0 104 Q120 100 130 0 Z', fill: F.grad(sv, [['#90a4ae', 0], ['#546e7a', 1]]) });
      var mixE = S(bowl, 'ellipse', { cx: 0, cy: 2, rx: 124, ry: 20, fill: SAND }), sw = S(bowl, 'g', {}); for (var i = 0; i < 30; i++) S(sw, 'circle', { cx: Math.cos(i) * (20 + i * 3), cy: Math.sin(i) * (4 + i * .5), r: 3, fill: [SAND, CLAY, HUMUS][i % 3] });
      S(bowl, 'ellipse', { cx: 0, cy: 0, rx: 130, ry: 22, fill: 'none', stroke: '#455a64', 'stroke-width': 4 }); tr(bowl, 250, 360);
      var res = tag(sv, 250, 490, '= خاک باغچه', { size: 22, fill: '#3e2723', stroke: '#bcaaa4' });
      /* نمای بزرگ: آب، موادّ غذایی و ریشه */
      var zc = S(sv, 'g', {}), Z = 130, zx = 590, zy = 300, zin = S(zc, 'g', { 'clip-path': clipD(sv, 'M' + (zx - Z) + ' ' + zy + ' A' + Z + ' ' + Z + ' 0 1 0 ' + (zx + Z) + ' ' + zy + ' A' + Z + ' ' + Z + ' 0 1 0 ' + (zx - Z) + ' ' + zy + ' Z') });
      S(zin, 'circle', { cx: zx, cy: zy, r: Z, fill: '#6d4c41' }); grains(zin, 90, zx - Z, zy - Z, 2 * Z, 2 * Z, [SAND, '#8d6e63', CLAY, '#3e2723'], 3, 9, 4);
      var wt = S(zin, 'circle', { cx: zx, cy: zy, r: Z, fill: 'rgba(79,195,247,.0)' });
      S(zin, 'path', { d: 'M' + zx + ' ' + (zy - Z) + ' C' + (zx + 6) + ' ' + (zy - 40) + ' ' + (zx - 10) + ' ' + (zy + 20) + ' ' + (zx + 4) + ' ' + (zy + 90), stroke: '#f3e5c8', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' });
      for (i = 0; i < 10; i++) S(zin, 'path', { d: 'M' + (zx + (i % 2 ? 4 : -4)) + ' ' + (zy - 60 + i * 14) + ' l' + (i % 2 ? 22 : -22) + ' 6', stroke: '#f3e5c8', 'stroke-width': 2.5 });
      var nut = []; for (i = 0; i < 14; i++) nut.push({ e: S(zin, 'circle', { r: 5, fill: ['#ffca28', '#ab47bc', '#66bb6a'][i % 3], stroke: '#fff', 'stroke-width': 1.2 }), a: i * 2.1, r: 50 + (i % 4) * 18 });
      S(zc, 'circle', { cx: zx, cy: zy, r: Z, fill: 'none', stroke: '#ffffff', 'stroke-width': 8 }); S(zc, 'circle', { cx: zx, cy: zy, r: Z + 4, fill: 'none', stroke: '#5d4037', 'stroke-width': 3 });
      var zt = tag(sv, zx, 120, 'موادّ غذایی در آب حل می‌شوند', { size: 18, fill: '#0d47a1', stroke: '#90caf9' }), zt2 = tag(sv, zx, 478, 'ریشه آنها را جذب می‌کند', { size: 18, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(8, dur);
        piles.forEach(function (p, i) { var a = seg(u, T * .12 + i * .5, 1), x = lerp(PX[i], 250, a), y = lerp(150, 350, a) - Math.sin(a * Math.PI) * 60; tr(p, x, y, 1 - a * .6); op(p, 1 - seg(u, T * .12 + i * .5 + .8, .3)); labs[i].show(1 - seg(u, T * .12 + i * .5, .4)); op(plus[Math.min(1, i)], 1 - seg(u, T * .12, .4)); });
        var m = seg(u, T * .25, T * .15); mixE.setAttribute('fill', mix(SAND, GARD, m)); sw.setAttribute('transform', 'rotate(' + (u * 140 * (m > 0 && m < 1 ? 1 : 0)).toFixed(1) + ')'); op(sw, m < 1 ? .9 : 0); res.show(seg(u, T * .4, .5));
        var z = seg(u, T * .45, .8); op(zc, z); wt.setAttribute('fill', 'rgba(79,195,247,' + (seg(u, T * .5, 1) * .2).toFixed(2) + ')');
        nut.forEach(function (n, i) { var tt = cl((u - T * .55 - i * .25) / 2.2), ang = n.a + u * .3, x0 = zx + Math.cos(ang) * n.r, y0 = zy + Math.sin(ang) * n.r * .8, x = lerp(x0, zx, ease(tt)), y = lerp(y0, zy - Z * tt * .9, ease(tt)); n.e.setAttribute('cx', x.toFixed(1)); n.e.setAttribute('cy', y.toFixed(1)); op(n.e, z * (tt < 1 ? 1 : 0) * seg(u, T * .5, .6)); n.e.setAttribute('r', (5 * (1 - seg(u, T * .5, .6) * .3)).toFixed(1)); });
        zt.show(seg(u, T * .52, .5)); zt2.show(seg(u, T * .68, .5));
      };
    },
    /* s9. منطقهٔ کم‌باران: ماسه آب را زود رد می‌کند؛ خاکِ دارای رس و گیاخاک آب را نگه می‌دارد */
    dryLand: function (sv) {
      skyRect(sv, '#ffe0b2', '#fff8e1'); var sun = F.sun(sv, 380, 78, 34, { face: false });
      var X = [200, 560], SL = [SOILS[1], SOILS[2]], top = 240, h = 230, w = 240;
      var cols = SL.map(function (s, i) { var g = S(sv, 'g', {}); S(g, 'rect', { x: X[i] - w / 2, y: top, width: w, height: h, rx: 8, fill: F.grad(sv, [[shade(s.col, .1), 0], [s.dark, 1]]), stroke: '#5d4037', 'stroke-width': 3 }); grains(g, i ? 220 : 160, X[i] - w / 2 + 4, top + 4, w - 8, h - 8, [shade(s.col, .3), s.dark, i ? '#2b1a10' : shade(s.col, -.15)], s.fine * .4, s.fine * .9, 3 + i); return g; });
      var wet = X.map(function (x) { return S(sv, 'rect', { x: x - w / 2 + 2, y: top + 2, width: w - 4, height: 0, fill: 'rgba(41,182,246,.35)' }); });
      var out = [0, 1, 2, 3, 4].map(function () { return S(sv, 'path', { d: 'M0 -5 Q4 1 0 4 Q-4 1 0 -5 Z', fill: '#29b6f6' }); });
      var rain = rainG(sv, 40, [60, 130, 640, 100]), pl = X.map(function () { return lentils(sv, 3); });
      var nm = [tag(sv, X[0], 446, 'ماسه', { size: 20, fill: '#8d6e3a', stroke: '#ffe082' }), tag(sv, X[1], 446, 'خاک باغچه با رس و گیاخاک', { size: 18, fill: '#3e2723', stroke: '#bcaaa4' })];
      var vd = [verdict(sv, X[0], 150, false, 'آب زود رفت'), verdict(sv, X[1], 150, true, 'آب ماند')];
      return function (u, dur) {
        var T = Math.max(7, dur); sun.set(u);
        rain.set(u, 1 - seg(u, 2.2, .6)); op(rain.g, 1 - seg(u, 2.2, .6));
        var s1 = seg(u, .8, 1.6), dry1 = seg(u, T * .45, T * .25), s2 = seg(u, .8, 3);
        wet[0].setAttribute('y', (top + 2 + h * dry1).toFixed(1)); wet[0].setAttribute('height', Math.max(0, (h - 4) * (s1 - dry1)).toFixed(1));
        wet[1].setAttribute('height', ((h - 4) * .55 * s2).toFixed(1));
        out.forEach(function (d, i) { var q = (u * 1.1 + i / 5) % 1; tr(d, X[0] - 80 + i * 40, top + h + 4 + q * 40); op(d, s1 > .9 && dry1 < .9 ? 1 - q : 0); });
        var g = seg(u, .4, 3);
        pl[0].set(X[0], top, 30 + 30 * g, { wilt: seg(u, T * .55, T * .25), yellow: seg(u, T * .55, T * .25) * .8 }, 30);
        pl[1].set(X[1], top, 30 + 50 * g, { sway: Math.sin(u * 1.5) * 2 }, 30);
        nm.forEach(function (n) { n.show(seg(u, .2, .5)); }); vd[0].show(seg(u, T * .65, .5)); vd[1].show(seg(u, T * .72, .5));
      };
    },
    /* s10. گیاه هم مثل ما نفس می‌کشد */
    breathe: function (sv) {
      skyRect(sv, '#e1f5fe', '#f1f8e9'); S(sv, 'rect', { y: 440, width: 760, height: 88, fill: '#aed581' });
      var k = boy(sv, 170, 290, { s: .95 }), puffs = [0, 1, 2].map(function () { return S(sv, 'circle', { r: 10, fill: 'rgba(144,202,249,.6)' }); });
      var p = npot(sv, sv, { w: 160, h: 110, col: '#e64a19' }); tr(p.g, 520, 448);
      var pg = S(sv, 'g', {}), L = lentilG(pg); pg.setAttribute('transform', 'translate(520 ' + (448 + p.top) + ') scale(2.4)');
      var air = []; for (var i = 0; i < 22; i++) air.push({ e: S(sv, 'circle', { r: 5 + (i % 3) * 2, fill: i % 2 ? 'rgba(255,255,255,.95)' : 'rgba(129,212,250,.9)', stroke: 'rgba(3,169,244,.5)', 'stroke-width': 1.5 }), ph: i / 22, inn: i % 2 === 0 });
      var t1 = tag(sv, 170, 70, 'ما نفس می‌کشیم', { size: 20, fill: '#0d47a1', stroke: '#90caf9' }), t2 = tag(sv, 520, 70, 'گیاه هم به هوا نیاز دارد 🌬️', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' });
      return function (u, dur) {
        var T = Math.max(5, dur), br = .5 + .5 * Math.sin(u * 2);
        k.set(u, { talk: 0, look: 6 }); puffs.forEach(function (c, i) { var q = (u * .5 + i / 3) % 1; tr(c, 205 + q * 90, 270 - q * 30, .6 + q); op(c, (1 - q) * .9); });
        L.set(0, 0, 80, { sway: Math.sin(u * 1.2) * 2 }); pg.setAttribute('transform', 'translate(520 ' + (448 + p.top) + ') scale(' + (2.4 + br * .05).toFixed(3) + ')');
        air.forEach(function (a, i) { var q = (u * .22 + a.ph) % 1, ang = i * 1.7, r = a.inn ? lerp(220, 40, q) : lerp(40, 220, q); tr(a.e, 520 + Math.cos(ang) * r, 260 + Math.sin(ang) * r * .6); op(a.e, Math.sin(q * Math.PI)); });
        t1.show(seg(u, .3, .5)); t2.show(seg(u, T * .3, .5));
      };
    },
    /* s10. ظرف دربسته و ظرف درباز */
    airJars: function (sv) {
      var R = room(sv, { wx: 280, ww: 200, wh: 140 }), SY = R.sy, X = [230, 530];
      var jars = X.map(function () { return jarG(sv, sv, 190, 250); });
      var pots = jars.map(function (j) { var p = npot(j.inside, sv, { w: 100, h: 70, col: '#8d6e63' }); return p; });
      var pls = jars.map(function (j) { return lentils(j.inside, 5); });
      var air = []; for (var i = 0; i < 10; i++) air.push({ e: S(sv, 'circle', { r: 5, fill: 'rgba(129,212,250,.9)', stroke: '#fff', 'stroke-width': 1.5 }), ph: i / 10 });
      var day = counter(sv, 380, 300, '#e65100');
      var n1 = tag(sv, X[0], 120, 'درِ ظرف بسته', { size: 20, fill: '#b71c1c', stroke: '#ef9a9a' }), n2 = tag(sv, X[1], 120, 'درِ ظرف باز', { size: 20, fill: '#1b5e20', stroke: '#a5d6a7' });
      var v1 = verdict(sv, X[0], 70, false, 'پژمرده شد'), v2 = verdict(sv, X[1], 70, true, 'شاداب ماند');
      return function (u, dur) {
        var T = Math.max(8, dur); R.set(u);
        var lid = seg(u, .4, 1.2), d = 1 + 7 * cl((u - 2) / (T * .62)), sick = cl((d - 2.5) / 5);
        jars[0].set(X[0], SY, lid, sick * .9); jars[1].set(X[1], SY, 0, 0);
        day.setText('روز ' + FA(Math.floor(d)));
        pls.forEach(function (pl, i) { pl.set(0, pots[i].top, 50 + (i ? 30 : 10) * cl((d - 1) / 7), { sway: Math.sin(u * 1.3 + i) * 2, wilt: i ? 0 : sick * .9, yellow: i ? 0 : sick * .8 }, 14); });
        air.forEach(function (a, i) { var q = (u * .35 + a.ph) % 1, x = X[1] + Math.sin(i * 2.1) * 60, y = lerp(SY - 330, SY - 120, q); tr(a.e, x, i % 2 ? y : 2 * SY - 450 - y); op(a.e, Math.sin(q * Math.PI)); });
        n1.show(seg(u, 1.4, .5)); n2.show(seg(u, 1.6, .5)); v1.show(seg(u, T * .78, .5)); v2.show(seg(u, T * .82, .5));
      };
    },
    /* s11. آزمایش منصفانه: همه‌چیز یکسان، فقط نور فرق دارد */
    fairTest: function (sv) {
      skyRect(sv, '#f3e5f5', '#ede7f6'); S(sv, 'rect', { y: 470, width: 760, height: 58, fill: '#bc8f63' });
      var X = [130, 630], pots = X.map(function (x, i) { var p = npot(sv, sv, { w: 140, h: 100, col: '#00897b', num: FA(i + 1), label: 'گلدان' }); tr(p.g, x, 472); return p; });
      var pls = X.map(function () { return lentils(sv, 5); }), top = 472 + pots[0].top;
      var ROWS = [['🟫 خاک', 'یکسان', 1], ['💧 آب', 'یکسان', 1], ['🌱 دانه', 'یکسان', 1], ['🪴 گلدان', 'یکسان', 1], ['☀️ نور', 'متفاوت', 0]];
      var rows = ROWS.map(function (r, i) { var g = S(sv, 'g', {}), y = 70 + i * 66; S(g, 'rect', { x: 240, y: y - 26, width: 280, height: 52, rx: 14, fill: r[2] ? '#e8f5e9' : '#fff3e0', stroke: r[2] ? '#81c784' : '#ffb74d', 'stroke-width': 3 }); F.text(g, 440, y + 8, r[0], { size: 21, fill: '#37474f' }); F.text(g, 310, y + 8, (r[2] ? '= ' : '≠ ') + r[1], { size: 21, fill: r[2] ? '#2e7d32' : '#e65100' }); return g; });
      var sunG = F.sun(sv, 130, 120, 30, { face: false }), beam = S(sv, 'path', { d: 'M100 150 L60 ' + (top - 60) + ' H200 L160 150 Z', fill: 'rgba(255,241,118,.35)' });
      var bx = boxG(sv, sv, 150, 170);
      return function (u, dur) {
        var T = Math.max(6, dur); sunG.set(u);
        pls.forEach(function (p, i) { p.set(X[i], top, 40, { sway: Math.sin(u * 1.4 + i) * 2 }, 18); });
        rows.forEach(function (g, i) { var a = seg(u, .3 + i * T * .12, .5); tr(g, (1 - F.back(a)) * 30, 0); op(g, a); });
        var last = .3 + 4 * T * .12; op(sunG.g, seg(u, last, .5)); op(beam, seg(u, last, .5));
        bx.set(X[1], 472, 1 - seg(u, last + .3, .8)); op(bx.g, seg(u, last + .2, .3));
      };
    },
    /* s11. جعبه روی یک گلدان: گیاهِ بی‌نور زرد، باریک و دراز می‌شود */
    lightBox: function (sv) {
      var R = room(sv, { wx: 60, ww: 260, wh: 200 }), SY = R.sy, X = [210, 540];
      var pots = X.map(function (x, i) { var p = npot(sv, sv, { w: 130, h: 96, col: i ? '#5e35b1' : '#43a047', num: FA(i + 1), label: i ? 'زیر جعبه' : 'زیر نور', ls: 14 }); tr(p.g, x, SY); return p; });
      var top = SY + pots[0].top, pls = X.map(function () { return lentils(sv, 5); });
      var bx = boxG(sv, sv, 170, 270), day = counter(sv, 380, 60, '#e65100');
      var v1 = verdict(sv, X[0], 150, true, 'سبز و پرپشت'), v2 = verdict(sv, X[1], 120, false, 'زرد، باریک و دراز');
      return function (u, dur) {
        var T = Math.max(8, dur); R.set(u);
        var d = 1 + 9 * cl((u - .8) / (T * .55)), g = cl((d - 1) / 9), up = seg(u, T * .68, 1.2);
        day.setText('روز ' + FA(Math.floor(d)));
        pls[0].set(X[0], top, 20 + 90 * g, { sway: Math.sin(u * 1.3) * 2 }, 20);
        pls[1].set(X[1], top, 20 + 130 * g, { yellow: g * .9, thin: g * .85, wilt: g * .15, sway: Math.sin(u * 1.1) * 3 }, 20);
        bx.set(X[1], SY, up); op(bx.g, 1 - seg(u, T * .68 + 1, .4));
        v1.show(seg(u, T * .75, .5)); v2.show(seg(u, T * .8, .5));
      };
    },
    /* s12. کار کشاورز: شخم، کاشت، آبیاری، برداشت */
    farmerWork: function (sv) {
      var GY = 260, od = outdoor(sv, GY, { g1: '#a1887f', g2: '#795548', sx: 90 });
      var ROWS = [300, 360, 430, 505], fur = ROWS.map(function (y) { return S(sv, 'path', { d: 'M20 ' + y + ' H740', stroke: '#5d4037', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': '720 2000', 'stroke-dashoffset': 720 }); });
      var ch = ROWS.map(function (y) { return S(sv, 'path', { d: 'M20 ' + (y + 12) + ' H740', stroke: '#4fc3f7', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '720 2000', 'stroke-dashoffset': 720, opacity: .9 }); });
      var crops = []; ROWS.forEach(function (y, r) { for (var i = 0; i < 12; i++) crops.push({ w: wheatG(sv), x: 40 + i * 60 + (r % 2) * 25, y: y - 2, s: .6 + r * .15 }); });
      var tc = tractorG(sv, sv, {}), seeds = []; for (var i = 0; i < 12; i++) seeds.push(S(sv, 'circle', { r: 3, fill: '#ffe082' }));
      var fmW = S(sv, 'g', {}), fm = man(fmW, 0, 0, { s: .8 });
      var st = ['۱. شخم زدن', '۲. کاشت دانه', '۳. آبیاری', '۴. رشد و مراقبت', '۵. برداشت محصول 🌾'].map(function (s) { return tag(sv, 380, 50, s, { size: 24, fill: '#4e342e', stroke: '#ffe082' }); });
      return function (u, dur) {
        var T = Math.max(8, dur), s = T / 5, ph = Math.min(4, Math.floor(u / s)); od(u);
        st.forEach(function (t, i) { t.show(i === ph ? 1 : 0); });
        var pl = cl(u / (s * .9)); fur.forEach(function (f, i) { f.setAttribute('stroke-dashoffset', (720 * (1 - cl(pl * 1.1 - i * .03))).toFixed(1)); });
        tc.set(-160 + pl * 960, 300, 0, u * 200); op(tc.g, pl < 1 ? 1 : 0);
        var sw = cl((u - s) / s), fx = 40 + sw * 680; fmW.setAttribute('transform', 'translate(' + fx.toFixed(1) + ' 120)'); fm.set(u, { arm: -40 + Math.sin(u * 6) * 30 }); op(fmW, sw > 0 && sw < 1 ? 1 : 0);
        seeds.forEach(function (e, i) { var q = (u * 1.5 + i / 12) % 1; tr(e, fx - 20 + q * 50, 230 + q * 100 + (i % 4) * 20); op(e, sw > 0 && sw < 1 ? 1 - q : 0); });
        var wa = cl((u - 2 * s) / s); ch.forEach(function (c, i) { c.setAttribute('stroke-dashoffset', (720 * (1 - cl(wa * 1.2 - i * .06))).toFixed(1)); op(c, wa > 0 ? .9 * (1 - cl((u - 4 * s) / s) * .6) : 0); });
        var gr = cl((u - 2.4 * s) / (1.8 * s)), ripe = cl((u - 4 * s) / (s * .6));
        crops.forEach(function (c, i) { c.w.set(c.x, c.y, (gr * 60 + (gr > 0 ? 4 : 0)) * c.s, ripe, Math.sin(u * 1.5 + i * .4) * 3 * gr); });
      };
    },
    /* s12. گیاهان هوا را پاکیزه می‌کنند */
    greenCity: function (sv) {
      var sky = S(sv, 'rect', { width: 760, height: 528 }), skyB = skyRect(sv, '#64b5f6', '#e1f5fe');
      var B = [[20, 120, 90], [120, 170, 70], [200, 90, 100], [310, 150, 80], [400, 110, 110], [520, 180, 70], [600, 100, 90], [690, 160, 80]];
      B.forEach(function (b, i) { S(sv, 'rect', { x: b[0], y: b[1], width: b[2], height: 340 - b[1], fill: ['#90a4ae', '#b0bec5', '#78909c'][i % 3] }); for (var y = b[1] + 14; y < 320; y += 30) for (var x = b[0] + 12; x < b[0] + b[2] - 16; x += 24) S(sv, 'rect', { x: x, y: y, width: 12, height: 16, fill: '#fff59d', opacity: .7 }); });
      S(sv, 'rect', { y: 340, width: 760, height: 50, fill: '#c5e1a5' }); S(sv, 'rect', { y: 390, width: 760, height: 90, fill: '#546e7a' }); S(sv, 'path', { d: 'M0 435 H760', stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '30 24' }); S(sv, 'rect', { y: 480, width: 760, height: 48, fill: '#c5e1a5' });
      var trees = [60, 180, 300, 420, 540, 660].map(function (x, i) { return { t: treeG(sv, sv, { s: .85 }), x: x, y: i % 2 ? 372 : 366 }; });
      var trees2 = [120, 360, 600].map(function (x) { return { t: treeG(sv, sv, { s: .7, cols: ['#81c784', '#66bb6a', '#a5d6a7'] }), x: x }; });
      var car = S(sv, 'g', {}); S(car, 'rect', { x: -50, y: -30, width: 100, height: 26, rx: 8, fill: '#e53935' }); S(car, 'path', { d: 'M-30 -30 L-18 -50 H18 L30 -30 Z', fill: '#ef9a9a' }); S(car, 'circle', { cx: -28, cy: -4, r: 10, fill: '#263238' }); S(car, 'circle', { cx: 28, cy: -4, r: 10, fill: '#263238' });
      var smoke = [0, 1, 2, 3].map(function () { return S(sv, 'circle', { r: 10, fill: 'rgba(97,97,97,.5)' }); });
      var smog = S(sv, 'rect', { width: 760, height: 528, fill: '#9e9e9e' });
      var lv = []; for (var i = 0; i < 14; i++) lv.push(S(sv, 'circle', { r: 4, fill: 'rgba(255,255,255,.9)', stroke: '#a5d6a7', 'stroke-width': 1.5 }));
      var birds = [0, 1, 2].map(function () { return S(sv, 'path', { d: 'M-10 0 Q-5 -6 0 0 Q5 -6 10 0', stroke: '#37474f', 'stroke-width': 2.5, fill: 'none' }); });
      var t1 = tag(sv, 380, 60, 'گیاهان هوا را پاکیزه می‌کنند 🌳', { size: 24, fill: '#1b5e20', stroke: '#a5d6a7' });
      void sky;
      return function (u, dur) {
        var T = Math.max(6, dur), g = seg(u, .5, T * .6);
        trees.forEach(function (t, i) { var a = cl(g * 6 - i); t.t.set(t.x, t.y, Math.sin(u * 1.2 + i) * 2, Math.max(.01, F.back(a))); op(t.t.g, a > 0 ? 1 : 0); });
        trees2.forEach(function (t, i) { var a = cl(g * 6 - 2 - i * 1.5); t.t.set(t.x, 520, Math.sin(u + i) * 2, Math.max(.01, F.back(a) * .9)); op(t.t.g, a > 0 ? 1 : 0); });
        op(smog, .55 * (1 - g)); var cx = (u * 90) % 960 - 100; tr(car, cx, 430);
        smoke.forEach(function (s, i) { var q = (u * .8 + i / 4) % 1; tr(s, cx - 60 - q * 60, 410 - q * 40, .6 + q); op(s, (1 - q) * (1 - g * .7)); });
        lv.forEach(function (l, i) { var q = (u * .4 + i / 14) % 1, t = trees[i % 6]; tr(l, t.x + Math.sin(u + i) * 20, t.y - 120 - q * 120); op(l, g * (1 - q)); });
        birds.forEach(function (b, i) { tr(b, (u * 50 + i * 120) % 900 - 60, 100 + i * 24 + Math.sin(u * 3 + i) * 6, 1 + i * .2); op(b, seg(u, T * .6, 1)); });
        t1.show(seg(u, T * .3, .5));
      };
    },
    /* s13. کاشتن نهال: گودال، نهال صاف، خاک باغچه، آبیاری */
    plantTree: function (sv) {
      var GY = 330, od = outdoor(sv, GY, { g1: '#8d6e63', g2: '#5d4037', sx: 650 });
      grains(sv, 90, 0, GY + 8, 760, 190, ['#6d4c41', '#4e342e', '#a1887f'], 1.5, 4, 12);
      var HX = 380, hole = S(sv, 'path', { d: 'M-80 0 Q-70 120 0 124 Q70 120 80 0 Z', fill: '#3e2723' }), fill = S(sv, 'path', { d: 'M-80 0 Q-70 120 0 124 Q70 120 80 0 Z', fill: GARD });
      var pile = S(sv, 'g', {}); pileG(pile, sv, 150, 60, SOILS[2], 5);
      var tree = treeG(sv, sv, { s: .55 }), wet = S(sv, 'ellipse', { cx: HX, cy: GY + 6, rx: 90, ry: 14, fill: 'rgba(41,182,246,.0)' });
      var mW = S(sv, 'g', {}), m = man(mW, 0, 0, { s: .9, shirt: '#2e7d32', pants: '#3e2723' }), sh = S(m.arm, 'g', {}); S(sh, 'path', { d: 'M0 52 V150', stroke: '#8d6e63', 'stroke-width': 6, 'stroke-linecap': 'round' }); S(sh, 'path', { d: 'M-16 146 H16 L12 186 Q0 196 -12 186 Z', fill: '#90a4ae', stroke: '#546e7a', 'stroke-width': 2 });
      var can = canG(sv, sv), dr = drops(sv, 12);
      var steps = ['۱. گودالی بکن', '۲. نهال را صاف در گودال بگذار', '۳. دورش را با خاک باغچه پر کن', '۴. آبیاری کن 💧'].map(function (s) { return tag(sv, 380, 50, s, { size: 24, fill: '#33691e', stroke: '#c5e1a5' }); });
      return function (u, dur) {
        var T = Math.max(8, dur), s = T / 4.4, ph = Math.min(3, Math.floor(u / s)); od(u);
        steps.forEach(function (t, i) { t.show(i === ph ? 1 : 0); });
        var dig = cl(u / (s * .9)), place = seg(u, s, s * .6), fl = seg(u, 2 * s, s * .8), wa = cl((u - 3 * s) / s);
        tr(hole, HX, GY, 1); hole.setAttribute('transform', 'translate(' + HX + ' ' + GY + ') scale(1 ' + Math.max(.01, dig).toFixed(3) + ')');
        fill.setAttribute('transform', 'translate(' + HX + ' ' + GY + ') scale(1 ' + Math.max(.001, fl).toFixed(3) + ')'); op(fill, fl > 0 ? 1 : 0);
        tr(pile, 560, GY + 2, Math.max(.01, dig * (1 - fl))); 
        var ty = lerp(GY - 220, GY + 90 * (1 - fl * .55), place);
        tree.set(HX, place < 1 ? ty : GY + 90 * (1 - fl) * 0 + (1 - fl) * 40, Math.sin(u * 1.4) * 2, (.8 + seg(u, 3.4 * s, s) * .35)); op(tree.g, place > 0 ? 1 : 0);
        var dg = ph === 0 ? Math.sin(u * 5) : ph === 2 ? Math.sin(u * 5) : 0;
        mW.setAttribute('transform', 'translate(' + (ph === 3 ? 170 : 520) + ' ' + (GY - 135) + ')'); m.set(u, { arm: ph === 0 || ph === 2 ? -30 + dg * 25 : 8, look: -8 }); op(sh, ph === 0 || ph === 2 ? 1 : 0);
        var tip = can.set(HX - 120, GY - 120, wa > 0 ? Math.sin(cl(wa * 1.1) * Math.PI) * 1.3 : 0); op(can.g, wa > 0 ? 1 : 0); dr(tip[0], tip[1], u, wa > .1 && wa < .9 ? 1 : 0, 110);
        wet.setAttribute('fill', 'rgba(41,182,246,' + (wa * .45).toFixed(2) + ')');
      };
    },
    /* s14. سه زمین دشوار و سه راه‌حل */
    threePlaces: function (sv) {
      skyRect(sv, '#fffde7', '#fff9c4');
      var X = [130, 380, 630], W = 236, GY = 330;
      var panels = X.map(function (x, i) {
        var g = S(sv, 'g', {}), c = clipD(sv, 'M' + (x - W / 2) + ' 70 H' + (x + W / 2) + ' V500 H' + (x - W / 2) + ' Z'), inn = S(g, 'g', { 'clip-path': c });
        S(inn, 'rect', { x: x - W / 2, y: 70, width: W, height: 260, fill: i === 2 ? '#ffe0b2' : '#b3e5fc' });
        var soil = S(inn, 'rect', { x: x - W / 2, y: GY, width: W, height: 170, fill: [CLAY, '#bcaaa4', '#e6c98a'][i] });
        return { g: g, inn: inn, soil: soil, x: x };
      });
      /* رس: ترک و آب‌ماندگی */
      var cr = S(panels[0].inn, 'path', { d: 'M40 360 l20 30 l-10 30 M110 350 l-14 40 l20 30 M180 370 l-20 26', stroke: '#6d3b1f', 'stroke-width': 3, fill: 'none' }), pud = S(panels[0].inn, 'ellipse', { cx: 130, cy: GY + 4, rx: 70, ry: 8, fill: 'rgba(79,195,247,.8)' });
      var addS = grains(panels[0].inn, 70, 30, GY - 160, 200, 150, [SAND, HUMUS, '#e6c98a'], 2, 4, 30);
      /* شور: لکّه‌های سفید نمک */
      var crust = grains(panels[1].inn, 70, 265, GY - 2, 230, 30, ['#ffffff', '#f5f5f5'], 3, 7, 40), flow = S(panels[1].inn, 'rect', { x: 262, y: GY - 6, width: 0, height: 16, fill: 'rgba(41,182,246,.7)' });
      var gz = S(panels[1].inn, 'g', {}); shrubG(gz, sv, true);
      /* کم‌باران: آفتاب داغ، ترک، آبیاری قطره‌ای */
      var hs = F.sun(panels[2].inn, 690, 120, 26, { face: false }); S(panels[2].inn, 'path', { d: 'M540 360 l20 30 M620 350 l-14 40 l20 30 M690 370 l-20 26', stroke: '#a1887f', 'stroke-width': 3, fill: 'none' });
      var pipe = S(panels[2].inn, 'path', { d: 'M512 ' + (GY - 4) + ' H748', stroke: '#263238', 'stroke-width': 5 }), dd = [0, 1, 2, 3].map(function () { return S(panels[2].inn, 'path', { d: 'M0 -4 Q3 1 0 3 Q-3 1 0 -4 Z', fill: '#29b6f6' }); });
      var tg = S(panels[2].inn, 'g', {}); shrubG(tg, sv, false);
      X.forEach(function (x) { S(sv, 'rect', { x: x - W / 2, y: 70, width: W, height: 430, rx: 16, fill: 'none', stroke: '#8d6e63', 'stroke-width': 5 }); });
      var pls = X.map(function () { return lentilG(sv); });
      var nm = ['خاکِ پُررُس', 'خاکِ شور', 'جای کم‌باران'].map(function (s, i) { return tag(sv, X[i], 104, s, { size: 20, fill: '#4e342e', stroke: '#d7ccc8' }); });
      var fx = ['+ ماسه و کود', 'شستن + شورپسند', 'قطره‌ای + کم‌آب‌پسند'].map(function (s, i) { return tag(sv, X[i], 430, s, { size: 16, fill: '#1b5e20', stroke: '#a5d6a7' }); });
      return function (u, dur) {
        var T = Math.max(8, dur), t0 = T * .38, per = (T - t0) / 3.4; hs.set(u);
        var a = seg(u, t0, per * .9), b = seg(u, t0 + per, per * .9), c = seg(u, t0 + 2 * per, per * .9);
        tr(addS, 0, a * 160 * (a < 1 ? 1 : 1)); op(addS, a > 0 ? 1 - seg(u, t0 + per * .8, .3) : 0); panels[0].soil.setAttribute('fill', mix(CLAY, GARD, a)); op(pud, 1 - a); op(cr, 1 - a);
        flow.setAttribute('width', (236 * b).toFixed(1)); op(flow, b > 0 && b < 1 ? 1 : 1 - seg(u, t0 + 2 * per - .2, .3)); op(crust, 1 - b); tr(gz, 440, GY + 4, Math.max(.01, seg(u, t0 + per * 1.6, .6) * .9));
        op(pipe, c > 0 ? 1 : 0); dd.forEach(function (d, i) { var q = (u + i / 4) % 1; tr(d, 540 + i * 56, GY - 2 + q * 16); op(d, c > 0 ? 1 - q : 0); }); tr(tg, 590, GY + 4, Math.max(.01, seg(u, t0 + per * 2.6, .6) * .9));
        [a, b, c].forEach(function (k, i) { pls[i].set(X[i] + (i ? -40 : 0), GY, 50 + 30 * k, { wilt: .7 * (1 - k), yellow: .8 * (1 - k), sway: Math.sin(u * 1.4 + i) * 2 * k }); fx[i].show(seg(u, t0 + i * per + per * .6, .5)); });
        nm.forEach(function (n, i) { n.show(seg(u, .3 + i * .3, .5)); });
      };
    },
    /* s15. چهار نیاز گیاه */
    needsWheel: function (sv) {
      skyRect(sv, '#f1f8e9', '#e8f5e9');
      var p = npot(sv, sv, { w: 150, h: 100, col: '#e64a19' }); tr(p.g, 380, 470);
      var pg = S(sv, 'g', {}), L = lentilG(pg); pg.setAttribute('transform', 'translate(380 ' + (470 + p.top) + ') scale(2.3)');
      var N = [['💧', 'آب', 140, 120, '#29b6f6'], ['☀️', 'نور', 620, 120, '#ffb300'], ['🟫', 'خاک مناسب', 140, 380, '#8d6e63'], ['🌬️', 'هوا', 620, 380, '#80deea']];
      var lines = N.map(function (n) { return S(sv, 'path', { d: 'M' + n[2] + ' ' + n[3] + ' L380 260', stroke: n[4], 'stroke-width': 5, 'stroke-dasharray': '10 8', opacity: 0 }); });
      var cards = N.map(function (n) { var g = card(sv, n[2], n[3], 200, 110, n[4]); F.text(g, 0, -6, n[0], { size: 40 }); F.text(g, 0, 38, n[1], { size: 24, fill: '#37474f' }); return g; });
      var fl = [0, 1, 2, 3, 4].map(function () { var f = S(sv, 'g', {}); for (var k = 0; k < 5; k++) S(f, 'circle', { cx: Math.cos(k * 1.256) * 6, cy: Math.sin(k * 1.256) * 6, r: 5, fill: '#ce93d8' }); S(f, 'circle', { r: 4, fill: '#fff176' }); return f; });
      return function (u, dur) {
        var T = Math.max(6, dur), got = 0;
        N.forEach(function (n, i) { var a = seg(u, .3 + i * T * .17, .6); got += a; F.pop(cards[i], n[2], n[3], a); op(lines[i], a * .9); lines[i].setAttribute('stroke-dashoffset', (-u * 30).toFixed(1)); });
        var top = L.set(0, 0, 25 + got * 22, { sway: Math.sin(u * 1.3) * 2, yellow: .6 * (1 - got / 4) });
        fl.forEach(function (f, i) { var a = cl(got - 3.2 - i * .1); var x = 380 + (i - 2) * 22 * 2.3 * .4, y = 470 + p.top - (25 + got * 22) * 2.3 * (.75 + (i % 2) * .15); tr(f, x, y, Math.max(.01, a)); op(f, a); });
        void top;
      };
    },
    /* s15. آفرین باغبان کوچک! */
    celebrate: function (sv) {
      skyRect(sv, '#e1f5fe', '#fff8e1'); S(sv, 'rect', { y: 430, width: 760, height: 98, fill: '#9ccc65' });
      var k1 = boy(sv, 200, 290, { s: .9, shirt: '#2e7d32' }), k2 = boy(sv, 560, 296, { s: .86, shirt: '#ef6c00', hair: '#212121' });
      var p = npot(sv, sv, { w: 120, h: 90, col: '#e53935' }); tr(p.g, 380, 440);
      var pg = S(sv, 'g', {}), L = lentilG(pg); pg.setAttribute('transform', 'translate(380 ' + (440 + p.top) + ') scale(2)');
      var cf = []; for (var i = 0; i < 40; i++) cf.push({ e: S(sv, 'rect', { width: 8, height: 14, rx: 2, fill: COL[i % COL.length] }), x: (i * 97) % 760, sp: 60 + (i % 5) * 25, ph: (i * 37) % 528 });
      var st = sparkles(sv, 10, [40, 40, 680, 300]);
      var t = tag(sv, 380, 80, 'آفرین باغبان کوچک! 🌱', { size: 30, fill: '#1b5e20', stroke: '#a5d6a7' }), t2 = tag(sv, 380, 140, 'حالا بازی‌ها و آزمون پایانی', { size: 22, fill: '#0d47a1', stroke: '#90caf9' });
      return function (u, dur) {
        var T = Math.max(5, dur);
        k1.set(u, { jump: 1, arm: -150, arm2: 150 }); k2.set(u + .3, { jump: 1, arm: -150, arm2: 150 });
        L.set(0, 0, 40 + seg(u, .2, 2) * 60, { sway: Math.sin(u * 2) * 3 });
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

  /* ۱. کارآگاه شمعدانی (صفحهٔ ۹۰) */
  function geraniumGame(root, G) {
    root.innerHTML = ''; var M = 0, found = 0, busy = false;
    imgRow(root, G, [['geraniums.jpg', 'گلدان‌های شمعدانی؛ بعضی سالم و بعضی پژمرده', 60, 380]]);
    para(root, G, '<b>کارآگاه شمعدانی (صفحهٔ ۹۰):</b> روی هر شمعدانیِ <b>پژمرده</b> بزن، سرنخ را ببین و بگو کدام عامل باعث رشد کمترش شده است.');
    var sv = sim(root, G, 760, 400, 'چهار گلدان شمعدانی در راهروی مدرسه؛ یکی سالم و سه تا پژمرده', 680), msg = msgBox(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    skyRect(sv, '#e8f5e9', '#c8e6c9'); S(sv, 'rect', { y: 330, width: 760, height: 70, fill: '#90a4ae' });
    S(sv, 'rect', { x: 20, y: 40, width: 170, height: 150, rx: 6, fill: '#bbdefb', stroke: '#8d6e63', 'stroke-width': 8 }); S(sv, 'path', { d: 'M190 190 L360 330 H40 L20 190 Z', fill: 'rgba(255,241,118,.25)' });
    S(sv, 'rect', { x: 395, y: 20, width: 150, height: 210, rx: 6, fill: '#6d4c41' }); S(sv, 'rect', { x: 405, y: 30, width: 60, height: 190, fill: '#795548' }); S(sv, 'rect', { x: 475, y: 30, width: 60, height: 190, fill: '#795548' });
    S(sv, 'path', { d: 'M395 230 L545 230 L560 330 H380 Z', fill: 'rgba(0,0,0,.28)' });
    var X = [110, 290, 470, 650], HL = [1, .3, .3, .3], gs = X.map(function () { return geraniumG(sv, sv, .9); });
    var cr = S(sv, 'path', { d: 'M270 286 l8 4 l-4 5 M300 284 l-6 6 l6 3', stroke: '#5d4037', 'stroke-width': 2, fill: 'none' }); void cr;
    var pud = S(sv, 'ellipse', { cx: 650, cy: 287, rx: 26, ry: 4, fill: 'rgba(79,195,247,.85)' }); void pud;
    var CL = [null,
      { k: 'water', clue: 'خاک این گلدان خشک و ترک‌خورده است؛ مدّت‌هاست کسی به آن آب نداده.', q: 'به نظرت کدام عامل باعث پژمردگی این شمعدانی شده؟', opts: ['کمبود آب', 'کمبود نور', 'نوع خاک'], why: 'درست! گیاه بی‌آب پژمرده و زرد می‌شود.' },
      { k: 'light', clue: 'این گلدان زیر سایهٔ کمد و دور از پنجره است؛ نور کمی به آن می‌رسد.', q: 'کدام عامل باعث رشد کمتر این شمعدانی شده؟', opts: ['کمبود نور', 'کمبود آب', 'نوع آب'], why: 'آفرین! گیاه بدون نور کافی زرد و کم‌جان می‌شود.' },
      { k: 'soil', clue: 'خاک این گلدان رسیِ سفت است و آب روی آن مانده و فرو نمی‌رود.', q: 'کدام عامل در رشد کمتر این شمعدانی مؤثّر بوده؟', opts: ['نوع خاک', 'کمبود نور', 'کمبود هوا در اتاق'], why: 'درست! خاک رس آب را زیاد نگه می‌دارد و هوای کمی به ریشه می‌رسد.' }];
    var hs = X.map(function (x, i) {
      if (!i) return null;
      var r = hotspot(sv, x, 230, 130, 160, 'شمعدانی ' + FA(i + 1), function () {
        if (busy || r._ok) return; busy = true; say(msg, true, '🔎 سرنخ: ' + CL[i].clue); qa.innerHTML = '';
        ask(qa, G, { id: 'ger-' + CL[i].k, q: CL[i].q, opts: CL[i].opts, why: CL[i].why }, function (ok) { if (!ok) M++; r._ok = 1; markOk(r); busy = false; found++; snd('ding'); if (found === 3) part2(); else say(msg, true, 'آفرین! شمعدانیِ پژمردهٔ بعدی را بررسی کن.'); });
      });
      return r;
    }); void hs;
    say(msg, true, 'روی یکی از شمعدانی‌های پژمرده بزن.');
    function part2() {
      say(msg, true, 'هر سه را پیدا کردی! حالا مثل یک دانشمند فکر کن.');
      asks(qa, G, [
        { id: 'ger-hyp', q: 'به حدسی که باید با آزمایش بررسی شود چه می‌گویند؟', opts: ['فرضیه', 'نتیجه', 'مشاهده'], why: 'درست! «آب کم باعث پژمردگی می‌شود» یک فرضیه است.' },
        { id: 'ger-fair', q: 'می‌خواهیم اثر «آب» را بسنجیم. کدام آزمایش منصفانه است؟', opts: ['دو گلدان کاملاً یکسان؛ فقط به یکی آب بدهیم', 'یکی را پشت پنجره و دیگری را در کمد بگذاریم و فقط به یکی آب بدهیم', 'دو گلدان با دو خاک مختلف که به هر دو آب بدهیم'], why: 'آفرین! هر بار فقط یک چیز را تغییر می‌دهیم.' },
        { id: 'ger-hyg', q: 'نکتهٔ بهداشتی این درس چیست؟', opts: ['دستکش بپوشیم و در پایان دست‌ها را با آب و مایع دستشویی بشوییم', 'فقط دست‌ها را فوت کنیم', 'خاک را با دست خالی هم بزنیم'], why: 'درست! بهداشت را فراموش نکن.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 6, 6); again(w, G, function () { geraniumGame(root, G); }); });
    }
    loop(sv, function (t) { gs.forEach(function (g, i) { var hl = HL[i]; if (i && hs[i] && hs[i]._ok) hl = .3; g.set(X[i], 330, hl, Math.sin(t * 1.2 + i) * 2 * hl); }); });
  }

  /* ۲. با آبیاری و بدون آبیاری (صفحهٔ ۹۱) */
  function waterGame(root, G) {
    root.innerHTML = ''; var M = 0, day = 1, wat = {}, pourT = -9, pourP = 0, final = 0;
    imgRow(root, G, [['mat-water.jpg', 'وسایل: گلدان، خاک باغچه، دانهٔ عدس، لیوان آب', 26, 150], ['pots2.jpg', 'دو گلدان عدس: با آبیاری و بدون آبیاری', 60, 340]]);
    para(root, G, '<b>قسمت اوّل (صفحهٔ ۹۱):</b> به گلدان ۱ <b>هر سه روز یک بار</b> نصف لیوان آب بده (روزهای ۱، ۴، ۷، ۱۰ و ۱۳). به گلدان ۲ آب نده. با «روز بعد» جلو برو و جدول را ببین.');
    var sv = sim(root, G, 760, 400, 'دو گلدان عدس پشت پنجره: گلدان ۱ با آب و گلدان ۲ بدون آب', 680), msg = msgBox(root, G), ctl = row(root, G);
    var tb = table(root, G, ['روز', 'گلدان ۱ (با آب)', 'گلدان ۲ (بدون آب)'], [1, 3, 5, 7, 9, 11, 13].map(function (d) { return [FA(d), '…', '…']; }));
    var qa = G.el('div', '', root), w = G.el('div', '', root);
    var R = room(sv, { sy: 360, wh: 170 }), X = [250, 510], pots = [npot(sv, sv, { label: 'با آب', num: '۱', col: '#e53935', h: 80 }), npot(sv, sv, { label: 'بدون آب', num: '۲', col: '#1e88e5', h: 80 })];
    pots.forEach(function (p, i) { tr(p.g, X[i], 360); });
    var top = 360 + pots[0].top, pls = X.map(function () { return lentils(sv, 5); }), gl = glassG(sv, sv), str = stream(sv), dc = counter(sv, 380, 290, '#e65100');
    var H1 = [1, 3, 5, 7.5, 9.5, 12, 14], H2 = [1, 2.5, 3.5, 4, 4, 4, 4], S2 = ['تازه سبز شده', 'سالم', 'کمی پژمرده', 'پژمرده', 'زرد و پژمرده', 'خشک شده', 'خشک'];
    function isW(d) { return (d - 1) % 3 === 0; }
    function rec() { if (day % 2) { var i = (day - 1) / 2; tb.set(i, 1, 'سالم — ' + faNum(H1[i]) + ' سانتی‌متر'); tb.set(i, 2, S2[i]); } }
    function pour(k) { pourT = performance.now() / 1000; pourP = k; snd('splash'); }
    var b1 = mkBtn(ctl, G, '💧 آب به گلدان ۱', function () {
      if (final) return;
      if (!isW(day)) { M++; G.answer({ id: 'w-day' + day, q: 'آیا روز ' + FA(day) + ' روز آبیاری است؟', ans: 'آب داد', correct: 'نه', ok: false }); say(msg, false, 'امروز روز آبیاری نیست؛ هر سه روز یک بار: روزهای ۱، ۴، ۷، ۱۰ و ۱۳.'); return; }
      if (wat[day]) { say(msg, false, 'امروز آب دادی؛ نصف لیوان کافی است.'); return; }
      wat[day] = 1; pour(0); G.answer({ id: 'w-day' + day, q: 'آبیاری گلدان ۱ در روز ' + FA(day), ans: 'آب داد', correct: 'آب داد', ok: true }); say(msg, true, 'آفرین! نصف لیوان آب به گلدان ۱ دادی.');
    });
    var b2 = mkBtn(ctl, G, '💧 آب به گلدان ۲', function () { if (final) return; M++; G.answer({ id: 'w-pot2', q: 'آیا به گلدان ۲ آب بدهیم؟', ans: 'آب داد', correct: 'نه، بدون آب', ok: false }); say(msg, false, 'گلدان ۲ نباید آب بخورد؛ می‌خواهیم اثر نبودنِ آب را ببینیم.'); });
    var nx = mkBtn(ctl, G, '⏭ روز بعد', function () {
      if (isW(day) && !wat[day]) { M++; wat[day] = 1; pour(0); G.answer({ id: 'w-day' + day, q: 'آبیاری گلدان ۱ در روز ' + FA(day), ans: 'فراموش شد', correct: 'آب داد', ok: false }); say(msg, false, 'یادت رفت! امروز روز آبیاری بود؛ این بار من آب دادم.'); return; }
      if (day >= 13) return; day++; rec(); say(msg, true, 'روز ' + FA(day) + (isW(day) ? ' — امروز روز آبیاری گلدان ۱ است!' : ''));
      if (day === 13) nx.disabled = true;
    }, 'green');
    rec(); say(msg, true, 'روز ۱ — امروز روز آبیاری گلدان ۱ است!');
    var chk = setInterval(function () { if (!sv.isConnected) return clearInterval(chk); if (day === 13 && wat[13] && !final) { clearInterval(chk); final = 1; b1.disabled = b2.disabled = true; end(); } }, 300);
    function end() {
      say(msg, true, 'روز سیزدهم شد! جدول را ببین و جواب بده.');
      asks(qa, G, [
        { id: 'w-what', q: 'گیاه گلدان ۲ (بدون آب) چه شد؟', opts: ['کم‌کم پژمرده و زرد و سرانجام خشک شد', 'از گلدان ۱ بلندتر شد', 'هیچ تغییری نکرد'], why: 'درست! گیاه بدون آب نمی‌تواند زنده بماند.' },
        { id: 'w-result', q: 'از این آزمایش چه نتیجه‌ای می‌گیری؟', opts: ['گیاهان برای زنده ماندن و رشد کردن به آب نیاز دارند', 'گیاهان به آب نیاز ندارند', 'هر چه آب بیشتر، همیشه بهتر'], why: 'آفرین! آب برای رشد گیاه لازم است.' }
      ], function (m) {
        M += m; btn(qa, G, '💧 در پایان به هر دو گلدان آب بده', function () { final = 2; pour(0); setTimeout(function () { pour(1); }, 1300); say(msg, true, 'آفرین! حالا هر دو گیاه می‌توانند به زندگی ادامه دهند.'); G.done(G.starsFor(M), 7, 7); again(w, G, function () { waterGame(root, G); }); }, 'big green');
      });
    }
    var rev = 0;
    tick(sv, function (t, dt) {
      R.set(t); dc.setText('روز ' + FA(day));
      var ti = (day - 1) / 2, p = t - pourT;
      if (p > 0 && p < 1.2) { var k = Math.sin(p / 1.2 * Math.PI); gl.set(X[pourP] + 60, top - 70, -k * 100, 1 - p / 1.2); op(gl.g, 1); str.set(X[pourP] + 30, top - 80, X[pourP] + 10, top, k > .5 ? 1 : 0); } else { op(gl.g, 0); str.set(0, 0, 0, 0, 0); }
      if (final === 2) rev = Math.min(1, rev + dt * .5);
      pls[0].set(X[0], top, interp(H1, ti) * 9, { sway: Math.sin(t * 1.5) * 2 });
      var dry = cl((day - 6) / 6) * .75 * (1 - rev * .5);
      pls[1].set(X[1], top, interp(H2, ti) * 9, { wilt: cl((day - 5) / 5) * (1 - rev * .5), yellow: cl((day - 5) / 4) * (1 - rev * .3), dry: dry });
    });
  }

  /* ۳. سه نوع آب: آزمایش، میانگین و نمودار ستونی (صفحه‌های ۹۲ و ۹۳) */
  function saltGame(root, G) {
    root.innerHTML = ''; var M = 0, d = 1, run = false, fin = false, rr = -1;
    imgRow(root, G, [['pots3w.jpg', 'سه گلدان عدس با آب مقطّر، آب معمولی و آب شور', 60, 380]]);
    para(root, G, '<b>قسمت دوم (صفحهٔ ۹۲):</b> به گلدان ۳ آب مقطّر، به گلدان ۴ آب معمولی و به گلدان ۵ آب شور بده. هر دو روز یک بار <b>میانگین طول ساقه‌ها</b> را در جدول بنویس.');
    var sv = sim(root, G, 760, 400, 'سه گلدان عدس با سه نوع آب', 680), msg = msgBox(root, G), ctl = row(root, G);
    var tb = table(root, G, ['روز', 'آب مقطّر', 'آب معمولی', 'آب شور'], [1, 3, 5, 7, 9, 11, 13].map(function (x) { return [FA(x), '…', '…', '…']; }));
    var qa = G.el('div', '', root), chd = G.el('div', '', root), fq = G.el('div', '', root), w = G.el('div', '', root);
    var R = room(sv, { sy: 360, wx: 270, ww: 220, wh: 130 }), X = [150, 380, 610];
    var pots = WATER3.map(function (o, i) { var p = npot(sv, sv, { label: o.name, num: FA(i + 3), col: ['#7e57c2', '#00897b', '#f4511e'][i], w: 130, h: 80, ls: 14 }); tr(p.g, X[i], 360); return p; });
    var top = 360 + pots[0].top, pls = X.map(function () { return lentils(sv, 5); }), dc = counter(sv, 380, 220, '#e65100');
    say(msg, true, 'دکمهٔ شروع را بزن تا روزها بگذرند.');
    mkBtn(ctl, G, '▶ شروع آزمایش (هر سه روز آبیاری با آب خودش)', function (e) { e.target.remove(); run = true; snd('splash'); }, 'big');
    function rec(i) { WATER3.forEach(function (o, k) { tb.set(i, k + 1, faNum(o.v[i])); }); }
    function avg() {
      say(msg, true, 'روز سیزدهم شد! حالا میانگین را حساب کن.');
      ask(qa, G, { id: 'salt-avg', q: 'طول پنج گیاه گلدان آب معمولی در روز ۱۳: ۱۳، ۱۵، ۱۴، ۱۴ و ۱۴ سانتی‌متر. میانگین چند است؟', opts: ['۱۴ سانتی‌متر', '۷۰ سانتی‌متر', '۱۵ سانتی‌متر'], why: 'درست! (۱۳ + ۱۵ + ۱۴ + ۱۴ + ۱۴) = ۷۰ و ۷۰ ÷ ۵ = ۱۴', hint: 'عددها را جمع کن و بر تعداد گیاهان (۵) تقسیم کن.' }, function (ok) { if (!ok) M++; chart(); });
    }
    function chart() {
      para(chd, G, '<b>نمودار ستونی روز سیزدهم را بکش:</b> با لغزنده‌ها بلندی هر ستون را برابر عدد جدول کن.');
      var csv = svgEl(chd, 760, 470, 'نمودار ستونی طول ساقه در روز سیزدهم'); csv.style.maxWidth = '560px';
      var vals = [0, 0, 0], ch = barChart(csv, csv, { x: 150, y: 430, w: 540, h: 360, max: 15, step: 3, cats: WATER3.map(function (o) { return o.name; }), ser: [{ name: '', col: '#1e88e5' }], catCols: WATER3.map(function (o) { return o.col; }), vals: [[10, 14, 3]], unit: 'سانتی‌متر' });
      ch.setV(vals);
      WATER3.forEach(function (o, i) { slider(chd, G, { label: o.name, min: 0, max: 15, step: .5, value: 0, fmt: function (v) { return faNum(v) + ' سانتی‌متر'; }, on: function (v) { vals[i] = v; ch.setV(vals); } }); });
      var cm = msgBox(chd, G), tries = 0;
      btn(chd, G, '✔ نمودارم را بررسی کن', function check() {
        var want = [10, 14, 3], bad = want.map(function (v, i) { return Math.abs(vals[i] - v) > .01 ? WATER3[i].name : null; }).filter(Boolean);
        G.answer({ id: 'salt-chart', q: 'رسم نمودار ستونی روز ۱۳', ans: vals.map(faNum).join('، '), correct: '۱۰، ۱۴، ۳', ok: !bad.length, attempts: tries + 1 });
        if (bad.length) { tries++; M++; say(cm, false, 'ستونِ ' + bad.join(' و ') + ' با جدول (ردیف روز ۱۳) جور نیست.'); btn(chd, G, '✔ دوباره بررسی کن', check); return; }
        say(cm, true, 'آفرین! نمودارت درست است.'); snd('ding'); final();
      }, 'green');
    }
    function final() {
      asks(fq, G, [
        { id: 'salt-most', q: 'گیاه کدام گلدان بیشتر رشد کرد؟', opts: ['آب معمولی', 'آب مقطّر', 'آب شور'], why: 'درست! ۱۴ سانتی‌متر.' },
        { id: 'salt-least', q: 'گیاه کدام گلدان کمتر از همه رشد کرد؟', opts: ['آب شور', 'آب مقطّر', 'آب معمولی'], why: 'آفرین! آب شور به بیشتر گیاهان آسیب می‌زند.' },
        { id: 'salt-rule', q: 'نتیجه: نوع آب در رشد گیاهان…', opts: ['مؤثّر است', 'هیچ اثری ندارد', 'فقط روی رنگ گل اثر دارد'], why: 'درست! مقدار و نوع آب هر دو مهم‌اند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, function () { saltGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      R.set(t);
      if (run && !fin) { d = Math.min(13, d + dt * 1.3); var ri = Math.floor((d - 1) / 2); while (rr < ri) { rr++; rec(rr); } if (d >= 13) { fin = true; avg(); } }
      dc.setText('روز ' + FA(Math.floor(d)));
      var ti = (d - 1) / 2;
      WATER3.forEach(function (o, i) { pls[i].set(X[i], top, interp(o.v, ti) * 10, { sway: Math.sin(t * 1.4 + i) * 2, yellow: i === 2 ? cl((d - 4) / 7) * .8 : 0, wilt: i === 2 ? cl((d - 7) / 6) * .3 : 0, thin: i === 2 ? .3 : 0 }, 18); });
    });
  }

  /* ۴. گیاهان شورپسند (صفحهٔ ۹۳) */
  function haloGame(root, G) {
    root.innerHTML = ''; var w = G.el('div', '');
    para(root, G, '<b>جمع‌آوری اطّلاعات (صفحهٔ ۹۳):</b> کدام گیاهان می‌توانند در آب شور یا نسبتاً شور رشد کنند؟ هر گیاه را در جعبهٔ درست بگذار.');
    G.sort(G.el('div', '', root), {
      q: 'گیاهان و آب شور',
      bins: [{ k: 'ok', title: '🌊 شوری را تحمّل می‌کند' }, { k: 'no', title: '🚫 در آب شور آسیب می‌بیند' }],
      items: [
        { t: 'درخت حرا', k: 'ok', why: 'درست! حرا در آب شور ساحل خلیج فارس می‌روید.' }, { t: 'نخل خرما', k: 'ok', why: 'نخل خرما در خاک شور جنوب ایران هم رشد می‌کند؛ پس شوری را تحمّل می‌کند.' }, { t: 'گز', k: 'ok', why: 'درخت گز در زمین‌های شور و کویری می‌روید و شوری را تحمّل می‌کند.' }, { t: 'تاغ', k: 'ok', why: 'تاغ در خاک شور و خشک کویر هم زنده می‌ماند.' },
        { t: 'لوبیا', k: 'no', why: 'لوبیا در آب و خاک شور خوب رشد نمی‌کند و آسیب می‌بیند.' }, { t: 'عدس', k: 'no', why: 'درست! در آزمایش هم عدسِ آب شور زرد و کوتاه ماند.' }, { t: 'کاهو', k: 'no', why: 'کاهو گیاهی حسّاس است و آب شور به آن آسیب می‌زند.' }, { t: 'هویج', k: 'no', why: 'هویج هم در خاک شور خوب رشد نمی‌کند.' }
      ],
      onDone: function (m) {
        var M = m, qa = G.el('div', '', root); root.appendChild(w);
        asks(qa, G, [
          { id: 'halo-where', q: 'درخت حرا کجا می‌روید؟', opts: ['در آب شور دریا، کنار ساحل خلیج فارس', 'در کویر بی‌آب', 'فقط در گلدان خانه'], why: 'آفرین! جنگل‌های حرا در جنوب ایران‌اند.' },
          { id: 'halo-farm', q: 'کشاورزی که زمینش کمی شور است، بهتر است چه بکارد؟', opts: ['گیاهانی که شوری را تحمّل می‌کنند، مثل خرما', 'کاهو و لوبیا', 'هیچ گیاهی نکارد'], why: 'درست! گیاهان شورپسند را انتخاب کند.' }
        ], function (mm) { M += mm; G.done(G.starsFor(M), 10, 10); again(w, G, function () { haloGame(root, G); }); });
      }
    });
  }

  /* ۵. عدس در سه خاک (صفحه‌های ۹۴ و ۹۵) */
  function soilgrowGame(root, G) {
    root.innerHTML = ''; var M = 0, sel = -1, filled = [-1, -1, -1], d = 1, run = false, fin = false, wat = false;
    imgRow(root, G, [['mat-soil.jpg', 'وسایل: سه گلدان، خاک رس، ماسه، خاک باغچه و دانهٔ عدس', 26, 150], ['pots3s.jpg', 'سه گلدان عدس در سه نوع خاک', 60, 340]]);
    para(root, G, '<b>کاوشگری (صفحهٔ ۹۴):</b> اوّل روی یک خاک بزن، بعد روی یک گلدان خالی تا پر شود. هر گلدان یک نوع خاک.');
    var sv = sim(root, G, 760, 420, 'سه کپّهٔ خاک و سه گلدان خالی', 680), msg = msgBox(root, G), ctl = row(root, G);
    var tbd = G.el('div', '', root), chd = G.el('div', '', root), qa = G.el('div', '', root), w = G.el('div', '', root);
    var R = room(sv, { sy: 380, wx: 300, ww: 200, wh: 120 }), X = [160, 380, 600], top = 380 - 91;
    var pots = X.map(function (x, i) { var p = npot(sv, sv, { w: 130, h: 100, col: '#90a4ae', soil: '#eceff1', num: FA(i + 1), label: 'گلدان' }); tr(p.g, x, 380); return p; });
    var piles = SOILS.map(function (s, i) { var g = S(sv, 'g', {}); pileG(g, sv, 120, 50, s, 4 + i); tr(g, 160 + i * 220, 200); return g; });
    var pn = SOILS.map(function (s, i) { return F.text(sv, 160 + i * 220, 228, s.name, { size: 18, fill: s.dark }); });
    var pls = X.map(function () { return lentils(sv, 5); }), dc = counter(sv, 380, 60, '#e65100'); op(dc.g, 0);
    var hp = SOILS.map(function (s, i) { return hotspot(sv, 160 + i * 220, 196, 150, 80, s.name, function () { if (filled.indexOf(i) >= 0) return; sel = i; hp.forEach(function (h, k) { h.setAttribute('stroke', k === i ? '#ff6f00' : 'rgba(30,60,120,.4)'); }); say(msg, true, s.name + ' را برداشتی؛ حالا روی یک گلدان خالی بزن.'); }); });
    X.forEach(function (x, j) { hotspot(sv, x, 330, 150, 110, 'گلدان ' + FA(j + 1), function () {
      if (sel < 0 || filled[j] >= 0) { if (filled[j] < 0) say(msg, false, 'اوّل روی یکی از خاک‌ها بزن.'); return; }
      filled[j] = sel; pots[j].soil.setAttribute('fill', SOILS[sel].col); op(piles[sel], .15); op(hp[sel], 0); op(pn[sel], .4); snd('thud'); sel = -1;
      var lab = F.text(sv, x, 400, SOILS[filled[j]].name, { size: 17, fill: '#3e2723' }); void lab;
      if (filled.indexOf(-1) < 0) water(); else say(msg, true, 'آفرین! خاک بعدی را انتخاب کن.');
    }); });
    say(msg, true, 'روی یکی از کپّه‌های خاک بزن.');
    function water() {
      say(msg, true, 'در هر گلدان پنج دانه عدس با فاصله و عمق مساوی کاشتیم. حالا آب بده!');
      ask(qa, G, { id: 'sg-water', q: 'به گلدان‌ها چطور آب بدهیم؟', opts: ['به همه به یک اندازه آب بدهیم', 'به ماسه بیشتر آب بدهیم چون زود خشک می‌شود', 'فقط به خاک باغچه آب بدهیم'], why: 'درست! فقط نوع خاک فرق دارد؛ بقیهٔ شرایط باید یکسان باشد.', hint: 'آزمایش منصفانه: فقط یک چیز تغییر می‌کند.' }, function (ok) {
        if (!ok) M++; wat = true; op(dc.g, 1);
        btn(qa, G, '▶ ده روز مراقبت کن', function () { run = true; }, 'big');
      });
    }
    function end() {
      var vals = SOIL3.map(function (o) { return o.v; }), idx = function (k) { return filled.map(function (s) { return s; }).indexOf(k); }; void idx;
      table(tbd, G, ['نوع خاک', 'روز ۵', 'روز ۱۰'], SOIL3.map(function (o, i) { return [SOILS[i].name, faNum(vals[i][4]) + ' سانتی‌متر', faNum(vals[i][9]) + ' سانتی‌متر']; }));
      var csv = svgEl(chd, 760, 470, 'نمودار ستونی طول ساقه در روز دهم'); csv.style.maxWidth = '560px';
      var ch = barChart(csv, csv, { x: 150, y: 430, w: 540, h: 360, max: 10, step: 2, cats: SOILS.map(function (s) { return s.name; }), ser: [{ name: '', col: GARD }], catCols: SOILS.map(function (s) { return s.col; }), vals: [[4, 5, 9.5]], unit: 'سانتی‌متر' }); ch.set(1);
      asks(qa, G, [
        { id: 'sg-best', q: 'عدس در کدام خاک بهتر رشد کرد؟', opts: ['خاک باغچه', 'ماسه', 'خاک رس'], why: 'آفرین! ۹٫۵ سانتی‌متر در روز دهم.' },
        { id: 'sg-sand', q: 'چرا عدس در ماسه کمتر رشد کرد؟', opts: ['آب خیلی زود از ماسه می‌گذرد و موادّ غذایی کمی دارد', 'ماسه آب را زیادی نگه می‌دارد', 'ماسه رنگ تیره دارد'], why: 'درست!' },
        { id: 'sg-clay', q: 'چرا عدس در خاک رس کمتر رشد کرد؟', opts: ['رس آب را زیاد نگه می‌دارد، سفت می‌شود و هوای کمی به ریشه می‌رسد', 'آب زود از رس می‌گذرد', 'رس موادّ غذایی زیادی دارد'], why: 'درست!' },
        { id: 'sg-mix', q: 'خاک باغچه از چه درست شده است؟', opts: ['مخلوطی از ماسه، رس و مقداری کود', 'فقط ماسهٔ درشت', 'فقط سنگ‌ریزه'], why: 'آفرین! موادّ غذایی کود در آب حل می‌شوند و ریشه جذبشان می‌کند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 5, 5); again(w, G, function () { soilgrowGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      R.set(t);
      if (run && !fin) { d = Math.min(10, d + dt * 1.2); if (d >= 10) { fin = true; say(msg, true, 'روز دهم شد! جدول و نمودار را ببین.'); end(); } }
      dc.setText('روز ' + FA(Math.floor(d)));
      X.forEach(function (x, j) { var s = filled[j]; if (s < 0 || !wat) { pls[j].set(x, top, 0); return; } var h = interp(SOIL3[s].v, d - 1); pls[j].set(x, top, h > .05 ? 6 + h * 13 : 0, { sway: Math.sin(t * 1.3 + j) * 2, yellow: s < 2 ? .3 * cl(d / 10) : 0 }, 18); });
    });
  }

  /* ۶. هوا و رشد گیاه: ظرف دربسته (صفحهٔ ۹۷) */
  function airGame(root, G) {
    root.innerHTML = ''; var M = 0, shut = -1, d = 1;
    imgRow(root, G, [['mat-air.jpg', 'وسایل: دو گلدان عدس و دو ظرف پلاستیکی شفّاف دردار', 46, 260], ['airjars.jpg', 'دو گلدان عدس در دو ظرف شفّاف', 46, 260]]);
    para(root, G, '<b>فعّالیت (صفحهٔ ۹۷):</b> دو گلدان عدس را در دو ظرف شفّاف گذاشتیم. فقط <b>درِ یکی</b> را ببند.');
    var sv = sim(root, G, 760, 420, 'دو گلدان عدس در دو ظرف شفّاف دردار', 680), msg = msgBox(root, G), ctl = row(root, G), qa = G.el('div', '', root), w = G.el('div', '', root);
    var R = room(sv, { sy: 390, wx: 290, ww: 180, wh: 120 }), X = [230, 530];
    var jars = X.map(function () { return jarG(sv, sv, 180, 230); }), pots = jars.map(function (j) { return npot(j.inside, sv, { w: 96, h: 66, col: '#8d6e63' }); }), pls = jars.map(function (j) { return lentils(j.inside, 5); });
    X.forEach(function (x, i) { F.text(sv, x, 412, 'ظرف ' + FA(i + 1), { size: 18, fill: '#4e342e' }); });
    var dc = counter(sv, 380, 60, '#e65100'), lidT = [0, 0];
    var bs = [0, 1].map(function (i) { return mkBtn(ctl, G, '🔒 درِ ظرف ' + FA(i + 1) + ' را ببند', function () { choose(i); }); });
    var bb = mkBtn(ctl, G, '🔒🔒 درِ هر دو را ببند', function () { M++; G.answer({ id: 'air-both', q: 'در کدام ظرف را ببندیم؟', ans: 'هر دو', correct: 'فقط یکی', ok: false }); say(msg, false, 'اگر هر دو بسته باشند، چیزی برای مقایسه نداریم! فقط درِ یکی را ببند.'); });
    say(msg, true, 'یکی از دکمه‌ها را بزن.');
    function choose(i) {
      shut = i; bs.concat([bb]).forEach(function (b) { b.remove(); }); snd('pop'); G.answer({ id: 'air-shut', q: 'در کدام ظرف را ببندیم؟', ans: 'ظرف ' + FA(i + 1), correct: 'فقط یکی', ok: true });
      say(msg, true, 'درِ ظرف ' + FA(i + 1) + ' بسته شد.');
      ask(qa, G, { id: 'air-predict', q: 'پیش‌بینی کن: کدام گیاه سالم می‌ماند؟', opts: ['گیاهِ ظرف درباز', 'گیاهِ ظرف دربسته', 'هر دو یکسان'], why: 'پیش‌بینی خوبی است! حالا با لغزنده روزها را جلو ببر.', hint: 'پیش‌بینی‌ات را نگه دار؛ آزمایش جواب را نشان می‌دهد.' }, function () {
        slider(qa, G, { label: 'گذشت روزها', min: 1, max: 7, value: 1, fmt: function (v) { return 'روز ' + FA(v); }, on: function (v) { d = v; if (v === 7 && !qa._q) { qa._q = 1; end(); } } });
      });
    }
    function end() {
      var c = 'ظرف ' + FA(shut + 1), o = 'ظرف ' + FA(2 - shut);
      asks(qa, G, [
        { id: 'air-which', q: 'گیاه کدام ظرف پژمرده شد؟', opts: [c + ' (دربسته)', o + ' (درباز)', 'هیچ‌کدام'], why: 'درست! هوای تازه به گیاهِ ظرف دربسته نمی‌رسید.' },
        { id: 'air-result', q: 'از این فعّالیت چه نتیجه‌ای می‌گیری؟', opts: ['گیاه برای تنفّس و رشد به هوا نیاز دارد', 'گیاه بدون هوا بهتر رشد می‌کند', 'ظرف شفّاف گیاه را خشک می‌کند'], why: 'آفرین! گیاهان هم مثل همهٔ جانداران نفس می‌کشند.' }
      ], function (m) { M += m; G.done(G.starsFor(M), 3, 3); again(w, G, function () { airGame(root, G); }); });
    }
    tick(sv, function (t, dt) {
      R.set(t); dc.setText('روز ' + FA(d));
      [0, 1].forEach(function (i) { lidT[i] = Math.min(1, lidT[i] + (shut === i ? dt * 1.2 : 0)); var sick = shut === i ? cl((d - 2) / 5) : 0; jars[i].set(X[i], 390, lidT[i], sick * .9); pls[i].set(0, pots[i].top, 40 + 6 * d * (1 - sick * .3), { sway: Math.sin(t * 1.3 + i) * 2, wilt: sick * .9, yellow: sick * .8 }, 14); });
    });
  }

  /* ۷. طرّاحی آزمایش نور (صفحهٔ ۹۷) */
  function lightGame(root, G) {
    root.innerHTML = ''; var M = 0;
    imgRow(root, G, [['n-light.jpg', 'گلدانی زیر نور خورشید و گیاه رنگ‌پریده‌ای که از زیر جعبه بیرون آمده', 60, 380]]);
    para(root, G, '<b>طرّاحی آزمایش (صفحهٔ ۹۷):</b> نور چه تأثیری بر رشد گیاه دارد؟ اوّل مشخّص کن چه چیزهایی <b>یکسان</b> بماند و چه چیزی <b>تغییر</b> کند.');
    var w = G.el('div', '');
    G.sort(G.el('div', '', root), {
      q: 'طرّاحی آزمایش نور',
      bins: [{ k: 'same', title: '✅ یکسان نگه دار' }, { k: 'chg', title: '🔁 فقط این را تغییر بده' }],
      items: [{ t: 'نوع خاک', k: 'same', why: 'برای اینکه بفهمیم نتیجه فقط به خاطر چیزی است که تغییر داده‌ایم، نوع خاک باید در همهٔ گلدان‌ها یکسان باشد.' }, { t: 'مقدار آب', k: 'same', why: 'اگر مقدار آب فرق کند، نمی‌فهمیم تفاوت رشد از کدام عامل بوده است؛ پس آن را یکسان نگه می‌داریم.' }, { t: 'نوع و اندازهٔ دانه', k: 'same', why: 'دانه‌های متفاوت رشد متفاوتی دارند؛ پس برای آزمایش منصفانه، دانه‌ها باید یکسان باشند.' }, { t: 'اندازهٔ گلدان', k: 'same', why: 'گلدان بزرگ‌تر جای بیشتری به ریشه می‌دهد؛ پس اندازهٔ گلدان‌ها را یکسان نگه می‌داریم.' }, { t: 'دمای اتاق', k: 'same', why: 'گرما و سرما روی رشد گیاه اثر دارند؛ پس همهٔ گلدان‌ها باید در دمای یکسان باشند.' }, { t: 'نور', k: 'chg', why: 'آفرین! فقط نور را تغییر می‌دهیم.' }],
      onDone: function (m) { M += m; part2(); }
    });
    function part2() {
      var box = G.el('div', '', root), d = 1, run = false, up = 0, under = -1, lift = false;
      para(box, G, '<b>بخش دوم:</b> روی یکی از گلدان‌ها بزن تا جعبهٔ مقوّایی رویش بگذاریم.');
      var sv = sim(box, G, 760, 420, 'دو گلدان عدس پشت پنجره و یک جعبهٔ مقوّایی', 680), msg = msgBox(box, G), ctl = row(box, G), qa = G.el('div', '', box); root.appendChild(w);
      var R = room(sv, { sy: 390, wx: 60, ww: 240, wh: 160 }), X = [250, 530], pots = X.map(function (x, i) { var p = npot(sv, sv, { w: 130, h: 90, col: '#43a047', num: FA(i + 1), label: 'گلدان' }); tr(p.g, x, 390); return p; });
      var top = 390 + pots[0].top, pls = X.map(function () { return lentils(sv, 5); }), bx = boxG(sv, sv, 170, 260), dc = counter(sv, 400, 60, '#e65100'); op(bx.g, 0);
      var hs = X.map(function (x, i) { return hotspot(sv, x, 320, 160, 150, 'جعبه روی گلدان ' + FA(i + 1), function () { if (under >= 0) return; under = i; hs.forEach(function (h) { op(h, 0); }); op(bx.g, 1); snd('thud'); say(msg, true, 'جعبه روی گلدان ' + FA(i + 1) + ' گذاشته شد. به هر دو به یک اندازه آب می‌دهیم.'); btn(ctl, G, '▶ ده روز صبر کن', function () { run = true; }, 'big'); }); });
      say(msg, true, 'روی یک گلدان بزن.');
      tick(sv, function (t, dt) {
        R.set(t);
        if (run && d < 10) { d = Math.min(10, d + dt * 1.4); if (d >= 10) { say(msg, true, 'ده روز گذشت! جعبه را بردار.'); btn(ctl, G, '📦 جعبه را بردار', function () { lift = true; snd('whoosh'); setTimeout(end, 1300); }, 'big green'); } }
        if (lift) up = Math.min(1, up + dt); dc.setText('روز ' + FA(Math.floor(d)));
        var g = cl((d - 1) / 9);
        X.forEach(function (x, i) { var dark = i === under; pls[i].set(x, top, 20 + (dark ? 130 : 90) * g, dark ? { yellow: g * .9, thin: g * .85, wilt: g * .15, sway: Math.sin(t * 1.1) * 3 } : { sway: Math.sin(t * 1.3) * 2 }, 20); });
        if (under >= 0) { bx.set(X[under], 390, up); op(bx.g, 1 - cl((up - .8) * 5)); }
      });
      function end() {
        asks(qa, G, [
          { id: 'light-what', q: 'گیاهِ زیر جعبه چه شکلی شد؟', opts: ['زرد و کم‌رنگ، با ساقهٔ باریک و دراز', 'سبز و پرپشت', 'هیچ فرقی با دیگری نداشت'], why: 'درست! گیاه در تاریکی دنبال نور قد می‌کشد و سبزی‌اش را از دست می‌دهد.' },
          { id: 'light-result', q: 'نتیجهٔ آزمایش تو چیست؟', opts: ['گیاه برای رشد و سبز ماندن به نور نیاز دارد', 'گیاه در تاریکی بهتر رشد می‌کند', 'نور فقط برای گل‌ها لازم است'], why: 'آفرین! نور یکی از نیازهای گیاه است.' }
        ], function (m) { M += m; G.done(G.starsFor(M), 9, 9); again(w, G, function () { lightGame(root, G); }); });
      }
    }
  }

  /* ۸. راه‌حل برای هر زمین (صفحهٔ ۹۸) */
  function placesGame(root, G) {
    root.innerHTML = ''; var w = G.el('div', '');
    para(root, G, '<b>فکر کنید (صفحهٔ ۹۸):</b> برای کاشتن گیاه در این سه جا چه راه‌حلی پیشنهاد می‌کنی؟ هر راه‌حل را در جعبهٔ زمینِ خودش بگذار.');
    G.sort(G.el('div', '', root), {
      q: 'راه‌حل برای زمین‌های دشوار',
      bins: [{ k: 'clay', title: '🟤 خاکی که رس زیادی دارد' }, { k: 'salt', title: '🧂 خاکی که شور است' }, { k: 'dry', title: '☀️ جایی که باران کم می‌بارد' }],
      items: [
        { t: 'افزودن ماسه و کود به خاک', k: 'clay', why: 'درست! خاک نرم‌تر و هوادارتر می‌شود.' }, { t: 'زیر و رو کردن و نرم کردن خاک', k: 'clay', why: 'خاک رُسی سفت و فشرده است؛ زیر و رو کردن آن را نرم می‌کند تا هوا و ریشه راحت در آن نفوذ کنند.' },
        { t: 'شستن خاک با آب شیرین', k: 'salt', why: 'آب شیرین نمکِ اضافهٔ خاک را می‌شوید و با خود پایین می‌برد.' }, { t: 'کاشتن گیاهان شورپسند مثل گز و خرما', k: 'salt', why: 'در خاک شور، گیاهانی را می‌کاریم که شوری را تحمّل می‌کنند.' },
        { t: 'آبیاری قطره‌ای', k: 'dry', why: 'آفرین! آب کمتری هدر می‌رود.' }, { t: 'کاشتن گیاهان کم‌آب‌پسند مثل تاغ', k: 'dry', why: 'جایی که باران کم است، گیاهانی می‌کاریم که با آب کم زنده می‌مانند.' }, { t: 'خاکی که آب را نگه دارد (رس و گیاخاک)', k: 'dry', why: 'رس و گیاخاک آب را مثل اسفنج نگه می‌دارند؛ این در جای کم‌باران خیلی کمک می‌کند.' }
      ],
      onDone: function (m) {
        var M = m, qa = G.el('div', '', root); root.appendChild(w);
        ask(qa, G, { id: 'places-why', q: 'چرا ماسهٔ خالی برای منطقهٔ کم‌باران مناسب نیست؟', opts: ['چون آب خیلی زود از آن می‌گذرد', 'چون آب را زیادی نگه می‌دارد', 'چون خیلی سفت است'], why: 'درست! گیاه آب کافی نمی‌گیرد.' }, function (ok) { if (!ok) M++; G.done(G.starsFor(M), 8, 8); again(w, G, function () { placesGame(root, G); }); });
      }
    });
  }

  /* ۹. بازی پایانی: باغبان کوچک (صفحهٔ ۹۸) */
  function treeGame(root, G) {
    root.innerHTML = ''; var M = 0;
    imgRow(root, G, [['planting.jpg', 'کاشتن نهال', 60, 380]]);
    para(root, G, '<b>کاشتن نهال:</b> مرحله‌ها را به ترتیب درست بزن.');
    G.order(G.el('div', '', root), {
      q: 'ترتیب کاشتن نهال',
      steps: ['گودالی در زمین بکن.', 'نهال را صاف در گودال بگذار.', 'دور نهال را با خاک باغچه پر کن.', 'نهال را آبیاری کن.', 'به‌طور منظّم از آن مراقبت کن و آب بده.'],
      doneText: 'آفرین! نهالت را درست کاشتی.',
      onDone: function (m) {
        M += m; var b2 = G.el('div', '', root), w = G.el('div', '', root); snd('ding');
        para(b2, G, '<b>بخش دوم:</b> جاهای خالی خلاصهٔ درس را پر کن.');
        G.blanks(G.el('div', '', b2), {
          text: 'گیاهان برای رشد به [[آب]]، خاک مناسب، [[هوا]] و [[نور]] نیاز دارند. آب [[شور]] به بیشتر گیاهان آسیب می‌زند. خاک باغچه مخلوطی از ماسه، [[رس]] و کود است. گیاهِ ظرف دربسته [[پژمرده]] می‌شود و گیاهِ زیر جعبه [[زرد]] می‌شود. درخت [[حرا]] در آب شور دریا می‌روید.',
          extra: ['شیرین', 'سبز', 'خرما'],
          onDone: function (mm) { M += mm; G.done(G.starsFor(M), 13, 13); again(w, G, function () { treeGame(root, G); }); }
        });
      }
    });
  }

  /* پس‌زمینهٔ متحرّک صفحه (۱۲۸۰×۷۲۰): برگ، دانهٔ عدس و قطرهٔ آب */
  function bg(sv) {
    var band = S(sv, 'g', { opacity: .2 });
    ['#c5e1a5', '#aed581', '#dcedc8', '#a1887f', '#9ccc65'].forEach(function (c, i) { S(band, 'path', { d: 'M-80 ' + (590 + i * 26) + ' Q300 ' + (560 + i * 26) + ' 680 ' + (596 + i * 26) + ' T1440 ' + (580 + i * 26) + ' V' + (620 + i * 26) + ' H-80 Z', fill: c }); });
    var fl = [];
    for (var i = 0; i < 12; i++) {
      var g = S(sv, 'g', { opacity: .15 }), k = i % 3;
      if (k === 0) leafG(g, ['#8bc34a', '#66bb6a', '#aed581'][i % 3], 34, 15);
      else if (k === 1) { var e = seedL(g); e.setAttribute('transform', 'scale(2.4)'); }
      else S(g, 'path', { d: 'M0 -16 Q12 2 0 12 Q-12 2 0 -16 Z', fill: '#4fc3f7' });
      fl.push({ g: g, x: (i * 211) % 1260, y: 90 + (i * 137) % 480, sp: 8 + i % 4 * 4, k: k });
    }
    var st = sparkles(sv, 12, [10, 70, 1260, 560], '#c5e1a5');
    return function (t) {
      band.setAttribute('transform', 'translate(' + (Math.sin(t * .2) * 30).toFixed(1) + ' 0)');
      fl.forEach(function (f, i) { tr(f.g, (f.x + t * f.sp) % 1340 - 40, f.y + Math.sin(t * .6 + i) * 18, 1.4, f.k === 0 ? Math.sin(t * .8 + i) * 40 : f.k === 1 ? t * 20 : 0); });
      twinkleAll(st, t, .8);
    };
  }

  OLOOM.lesson({
    scenes: {},
    anims: ANIMS,
    bg: bg,
    games: [
      { id: 'geranium', tab: '🔎 کارآگاه شمعدانی', title: 'بازی «کارآگاه شمعدانی» (صفحهٔ ۹۰)', intro: 'سرنخ هر شمعدانیِ پژمرده را پیدا کن و عاملش را بگو.', mount: geraniumGame },
      { id: 'water', tab: '💧 با آب، بی‌آب', title: 'آزمایشگاه «با آبیاری، بدون آبیاری» (صفحهٔ ۹۱)', intro: 'هر سه روز به گلدان ۱ آب بده و سیزده روز مشاهده کن.', mount: waterGame },
      { id: 'salt', tab: '🧂 سه نوع آب', title: 'آزمایشگاه «سه نوع آب» (صفحه‌های ۹۲ و ۹۳)', intro: 'با آب مقطّر، معمولی و شور آزمایش کن، میانگین بگیر و نمودار بکش.', mount: saltGame },
      { id: 'halo', tab: '🌊 گیاهان شورپسند', title: 'بازی «گیاهان شورپسند» (صفحهٔ ۹۳)', intro: 'گیاهانی را که شوری را تحمّل می‌کنند جدا کن.', mount: haloGame },
      { id: 'soilgrow', tab: '🟫 عدس در سه خاک', title: 'کاوشگاه «عدس در سه خاک» (صفحه‌های ۹۴ و ۹۵)', intro: 'گلدان‌ها را با سه خاک پر کن، آب بده و رشد را مقایسه کن.', mount: soilgrowGame },
      { id: 'air', tab: '🫙 ظرف دربسته', title: 'آزمایشگاه «ظرف دربسته» (صفحهٔ ۹۷)', intro: 'درِ یک ظرف را ببند و ببین گیاه بدون هوا چه می‌شود.', mount: airGame },
      { id: 'light', tab: '📦 نور و جعبه', title: 'آزمایشگاه «طرّاحی آزمایش نور» (صفحهٔ ۹۷)', intro: 'آزمایش منصفانه طرّاحی کن و جعبه را روی یک گلدان بگذار.', mount: lightGame },
      { id: 'places', tab: '🗺️ راه‌حل هر زمین', title: 'بازی «راه‌حل برای هر زمین» (صفحهٔ ۹۸)', intro: 'برای خاک پررس، خاک شور و جای کم‌باران راه‌حل پیدا کن.', mount: placesGame },
      { id: 'tree', tab: '🏆 باغبان کوچک', title: 'بازی پایانی «باغبان کوچک» (صفحهٔ ۹۸)', intro: 'نهال بکار و خلاصهٔ درس را کامل کن.', mount: treeGame }
    ]
  });
})();
