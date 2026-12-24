/* ═══════════════════════════════════════════════════════════════════════
   مدرسهٔ نگارش پنجم — موتور مشترک درس‌ها
   هر درس:  negaresh5/dNN/data.js   ← OLOOM.data({...})   (ساختهٔ tools/negaresh5/build.py: متن، زمان‌بندی صدا، پاسخ‌ها، آزمون)
            negaresh5/dNN/lesson.js ← OLOOM.lesson({ scenes:{s1:fn,...}, games:[{id,tab,title,intro,mount(root,G)}] })
            سپس OLOOM.start()
   فیلم درس: صحنهٔ ۱۲۸۰×۷۲۰ که هر قاب آن تابعی از (صحنه، زمان، زمان‌بندی جمله‌ها) است؛ سر هر پرسش صبر می‌کند.
   پنل معلم: HakimCompanion.reportAnswer / reportStage (game_id = negaresh5-dNN یا negaresh5-cNN) — گواهی: HakimCert
   پیشرفت: localStorage «hakim.negaresh5.film.v1» ← صفحهٔ مدرسهٔ فارسی (farsi.html) درصد هر درس را از همین‌جا می‌خواند.
   ═══════════════════════════════════════════════════════════════════════ */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1280, H = 720;
  var KEY = 'hakim.negaresh5.film.v1';
  var D = null, LS = null;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var eo = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  var eio = function (x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var ap = function (t, t0, d) { return eo((t - t0) / (d || .55)); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  var FA = function (n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = function () { try { return G.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  /* ───────────── پوسته‌ها: روشن · کاغذی · شب (html[data-theme]) ─────────────
     انتخاب کاربر در «hakim.negaresh5.film.theme»؛ اگر هنوز انتخاب نکرده، پوستهٔ تیرهٔ لابی/مدرسه یا حالت تیرهٔ دستگاه ← شب. */
  var THEMES = [['light', '☀️', 'روشن'], ['paper', '📜', 'کاغذی'], ['night', '🌙', 'شب']], TKEY = 'hakim.negaresh5.film.theme';
  function themeNow() {
    var v = null, lob = '';
    try { v = localStorage.getItem(TKEY); lob = localStorage.getItem('hakimestan_lobby_theme') || ''; } catch (e) {}
    if (v === 'light' || v === 'paper' || v === 'night') return v;
    if (/^(night|ocean|forest)$/.test(lob)) return 'night';
    try { if (G.matchMedia('(prefers-color-scheme: dark)').matches) return 'night'; } catch (e) {}
    return 'light';
  }
  function applyTheme(v) {
    var r = document.documentElement;
    if (v === 'light') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', v);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', v === 'night' ? '#101a2e' : v === 'paper' ? '#f4ecdc' : '#2b59c3');
  }
  try { applyTheme(themeNow()); } catch (e) {}
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* ───────────── stage kit (برای نقاشی صحنه‌ها در lesson.js) ───────────── */
  function el(tag, cls, parent, html) {
    var e = document.createElement(tag); if (cls) e.className = cls;
    if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e;
  }
  function box(parent, cls, x, y, w, h, html) {
    var e = el('div', 'bx ' + (cls || ''), parent, html);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px';
    return e;
  }
  function img(parent, src, x, y, w, h, cls) {
    var e = el('img', 'bx ' + (cls || ''), parent); e.src = src; e.alt = ''; e.decoding = 'async';
    e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; if (h) e.style.height = h + 'px';
    return e;
  }
  function svg(parent, x, y, w, h, vb) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'bx'); s.setAttribute('width', w); s.setAttribute('height', h);
    s.setAttribute('viewBox', vb || ('0 0 ' + w + ' ' + h)); s.style.left = x + 'px'; s.style.top = y + 'px';
    parent.appendChild(s); return s;
  }
  function S(parent, tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    parent.appendChild(e); return e;
  }
  function show(e, a, dy, sc, extra) {
    e.style.opacity = a.toFixed(3);
    e.style.visibility = a <= 0.001 ? 'hidden' : 'visible';
    var tr = '';
    if (dy) tr += 'translateY(' + ((1 - a) * dy).toFixed(1) + 'px) ';
    if (sc) tr += 'scale(' + lerp(sc, 1, a).toFixed(3) + ') ';
    if (extra) tr += extra;
    e.style.transform = tr;
  }
  function moveTo(e, x, y) { e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; }
  function pulse(t, t0, t1, amp, per) {
    if (t < t0 || t > t1) return 1;
    var k = Math.min(1, (t - t0) / .3, (t1 - t) / .3);
    return 1 + amp * k * (.5 + .5 * Math.sin((t - t0) * 2 * Math.PI / (per || .9) - Math.PI / 2));
  }

  /* ───── جعبه‌ابزار پویانمایی (KIT.fx): گرادیان، درخشش، خورشید خندان، ابر، بچه‌ها، ستاره و برچسب — برای صحنه‌های همهٔ درس‌ها ───── */
  var FX = (function () {
    var n = 0;
    function nid(p) { return 'fx' + (p || '') + (++n); }
    function defs(sv) { var d = sv.querySelector('defs'); if (!d) { d = document.createElementNS(NS, 'defs'); sv.insertBefore(d, sv.firstChild); } return d; }
    function grad(sv, stops, o) {
      o = o || {}; var id = nid('g');
      var g = S(defs(sv), o.radial ? 'radialGradient' : 'linearGradient', o.radial ? { id: id, cx: o.cx || '50%', cy: o.cy || '50%', r: o.r || '60%' } : { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 != null ? o.x2 : 0, y2: o.y2 != null ? o.y2 : 1 });
      stops.forEach(function (s, k) { S(g, 'stop', { offset: s[1] != null ? s[1] : k / Math.max(1, stops.length - 1), 'stop-color': s[0], 'stop-opacity': s[2] != null ? s[2] : 1 }); });
      return 'url(#' + id + ')';
    }
    function filt(sv, kind, v) {
      var id = nid('f'), f = S(defs(sv), 'filter', { id: id, x: '-60%', y: '-60%', width: '220%', height: '220%' });
      if (kind === 'shadow') S(f, 'feDropShadow', { dx: 0, dy: v || 6, stdDeviation: (v || 6) * 1.1, 'flood-color': '#0b1d3a', 'flood-opacity': .22 });
      else { S(f, 'feGaussianBlur', { stdDeviation: v || 6, result: 'b' }); if (kind === 'glow') { var m = S(f, 'feMerge', {}); S(m, 'feMergeNode', { in: 'b' }); S(m, 'feMergeNode', { in: 'SourceGraphic' }); } }
      return 'url(#' + id + ')';
    }
    function back(x) { x = clamp(x); var c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
    function seg(u, a, d) { return eio(clamp((u - a) / d)); }
    function star(g, x, y, r, col) { return S(g, 'path', { d: 'M0 ' + (-r) + ' Q' + r * .18 + ' ' + (-r * .18) + ' ' + r + ' 0 Q' + r * .18 + ' ' + r * .18 + ' 0 ' + r + ' Q' + (-r * .18) + ' ' + r * .18 + ' ' + (-r) + ' 0 Q' + (-r * .18) + ' ' + (-r * .18) + ' 0 ' + (-r) + 'Z', fill: col || '#fff', transform: 'translate(' + x + ' ' + y + ')' }); }
    function twinkle(el, x, y, t, ph, sc) { var k = .5 + .5 * Math.sin(t * 4 + (ph || 0) * 6.28); el.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + (t * 40 + (ph || 0) * 90).toFixed(1) + ') scale(' + ((sc || 1) * (.45 + .65 * k)).toFixed(3) + ')'); el.setAttribute('opacity', (.35 + .65 * k).toFixed(2)); }
    /* خورشید خندان با هاله و پرتوهای چرخان */
    function sun(sv, x, y, r, o) {
      o = o || {};
      var g = S(sv, 'g', {});
      var halo = S(g, 'circle', { cx: x, cy: y, r: r * 2.3, fill: grad(sv, [['#fff59d', 0, .75], ['#ffe082', .45, .35], ['#ffe082', 1, 0]], { radial: 1 }) });
      var rays = S(g, 'g', {});
      for (var i = 0; i < 12; i++) S(rays, 'path', { d: 'M' + (-r * .16) + ' ' + (-r * 1.22) + ' L0 ' + (-r * (i % 2 ? 1.62 : 1.85)) + ' L' + (r * .16) + ' ' + (-r * 1.22) + ' Z', fill: '#ffb300', transform: 'rotate(' + i * 30 + ')' });
      rays.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      S(g, 'circle', { cx: x, cy: y, r: r, fill: grad(sv, [['#fff8c4', 0], ['#ffd54f', .55], ['#ffb300', 1]], { radial: 1, cx: '38%', cy: '35%', r: '70%' }), stroke: '#ffa000', 'stroke-width': Math.max(2, r * .06) });
      var eyes = [];
      if (o.face !== false) {
        eyes.push(S(g, 'ellipse', { cx: x - r * .32, cy: y - r * .12, rx: r * .09, ry: r * .13, fill: '#6d3b00' }), S(g, 'ellipse', { cx: x + r * .32, cy: y - r * .12, rx: r * .09, ry: r * .13, fill: '#6d3b00' }));
        S(g, 'path', { d: 'M' + (x - r * .36) + ' ' + (y + r * .18) + ' Q' + x + ' ' + (y + r * .55) + ' ' + (x + r * .36) + ' ' + (y + r * .18), fill: 'none', stroke: '#6d3b00', 'stroke-width': Math.max(2, r * .08), 'stroke-linecap': 'round' });
        S(g, 'circle', { cx: x - r * .55, cy: y + r * .18, r: r * .13, fill: '#ff8a65', opacity: .55 }); S(g, 'circle', { cx: x + r * .55, cy: y + r * .18, r: r * .13, fill: '#ff8a65', opacity: .55 });
      }
      return { g: g, set: function (t) {
        rays.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + (t * 14).toFixed(1) + ') scale(' + (1 + .05 * Math.sin(t * 3)).toFixed(3) + ')');
        halo.setAttribute('r', (r * (2.2 + .15 * Math.sin(t * 2))).toFixed(1));
        var bl = ((t * .35 + .3) % 1) < .05 ? .15 : 1; eyes.forEach(function (e) { e.setAttribute('ry', (r * .13 * bl).toFixed(1)); });
      } };
    }
    function cloud(sv, x, y, s, o) {
      o = o || {};
      var g = S(sv, 'g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' });
      S(g, 'path', { d: 'M-90 30 Q-110 30 -110 8 Q-110 -16 -84 -16 Q-80 -50 -42 -50 Q-20 -76 14 -62 Q40 -82 66 -54 Q104 -56 104 -18 Q126 -12 120 12 Q116 30 94 30 Z', fill: o.fill || grad(sv, [['#ffffff', 0], ['#dde9f5', 1]]), stroke: o.stroke || 'rgba(120,150,190,.35)', 'stroke-width': 3 });
      return g;
    }
    /* بچه (پسر یا دختر با مقنعه): {g, set(t, {talk, arm, arm2, look, jump})} */
    function kid(sv, x, y, o) {
      o = o || {}; var s = o.s || 1;
      var root = S(sv, 'g', {}), g = S(root, 'g', {});
      var skin = grad(sv, [['#ffe0c2', 0], ['#f6c79f', 1]], { radial: 1, cx: '40%', cy: '35%', r: '75%' });
      S(g, 'ellipse', { cx: 0, cy: 150, rx: 44, ry: 8, fill: 'rgba(0,0,0,.12)' });
      S(g, 'rect', { x: -22, y: 92, width: 18, height: 56, rx: 8, fill: o.pants || '#37474f' }); S(g, 'rect', { x: 4, y: 92, width: 18, height: 56, rx: 8, fill: o.pants || '#37474f' });
      S(g, 'ellipse', { cx: -13, cy: 148, rx: 14, ry: 7, fill: '#263238' }); S(g, 'ellipse', { cx: 13, cy: 148, rx: 14, ry: 7, fill: '#263238' });
      var arm2 = S(g, 'g', { transform: 'translate(24 30)' }); S(arm2, 'rect', { x: -7, y: 0, width: 14, height: 50, rx: 7, fill: o.shirt || '#42a5f5' }); S(arm2, 'circle', { cx: 0, cy: 52, r: 8, fill: '#f6c79f' });
      S(g, 'path', { d: 'M-30 34 Q-32 22 -18 20 H18 Q32 22 30 34 L28 100 H-28 Z', fill: o.shirt || '#42a5f5' });
      if (o.girl) S(g, 'path', { d: 'M-34 -30 Q-40 30 -26 40 L26 40 Q40 30 34 -30 Q30 -70 0 -70 Q-30 -70 -34 -30 Z', fill: o.scarf || '#283593' });
      var head = S(g, 'g', {});
      S(head, 'circle', { cx: 0, cy: -22, r: 30, fill: skin });
      if (o.girl) S(head, 'path', { d: 'M-30 -26 Q-30 -56 0 -56 Q30 -56 30 -26 Q24 -44 0 -44 Q-24 -44 -30 -26 Z', fill: o.scarf || '#283593' });
      else S(head, 'path', { d: 'M-31 -22 Q-34 -58 0 -56 Q30 -58 31 -24 Q24 -40 6 -38 Q-10 -46 -31 -22 Z', fill: o.hair || '#4e342e' });
      var eyes = [S(head, 'ellipse', { cx: -10, cy: -22, rx: 3.6, ry: 4.6, fill: '#2b1a10' }), S(head, 'ellipse', { cx: 10, cy: -22, rx: 3.6, ry: 4.6, fill: '#2b1a10' })];
      S(head, 'circle', { cx: -18, cy: -12, r: 4.5, fill: '#ff8a80', opacity: .45 }); S(head, 'circle', { cx: 18, cy: -12, r: 4.5, fill: '#ff8a80', opacity: .45 });
      var mouth = S(head, 'path', { fill: '#b23b2e', stroke: '#8d2a1f', 'stroke-width': 2, 'stroke-linecap': 'round' });
      var arm = S(g, 'g', { transform: 'translate(-24 30)' }); S(arm, 'rect', { x: -7, y: 0, width: 14, height: 50, rx: 7, fill: o.shirt || '#42a5f5' }); var hand = S(arm, 'circle', { cx: 0, cy: 52, r: 8, fill: '#f6c79f' });
      var ph = o.ph || 0;
      function set(t, p) {
        p = p || {};
        var jump = p.jump ? Math.abs(Math.sin(t * 5)) * 12 * p.jump : 0, bob = Math.sin(t * 2 + ph) * 2;
        root.setAttribute('transform', 'translate(' + x + ' ' + (y - jump + bob).toFixed(1) + ') scale(' + (o.flip ? -s : s) + ' ' + s + ')');
        head.setAttribute('transform', 'rotate(' + ((p.look || 0) + Math.sin(t * 1.3 + ph) * 3).toFixed(1) + ' 0 -10)');
        var bl = ((t * .3 + ph) % 1) < .05 ? .12 : 1; eyes.forEach(function (e) { e.setAttribute('ry', (4.6 * bl).toFixed(2)); });
        var open = p.talk ? (.5 + .5 * Math.sin(t * 16)) * 6 : 0, smile = p.sad ? -4 : 6;
        mouth.setAttribute('d', 'M-9 -6 Q0 ' + (-6 + smile + open) + ' 9 -6' + (open > .5 ? ' Q0 ' + (-6 + open * .4) + ' -9 -6' : ''));
        mouth.setAttribute('fill', open > .5 ? '#b23b2e' : 'none');
        arm.setAttribute('transform', 'translate(-24 30) rotate(' + (p.arm != null ? p.arm : 8) + ')');
        arm2.setAttribute('transform', 'translate(24 30) rotate(' + (p.arm2 != null ? p.arm2 : -8) + ')');
      }
      set(0);
      return { g: root, arm: arm, hand: hand, set: set };
    }
    /* برچسب گرد با متن فارسی */
    function pill(sv, x, y, txt, o) {
      o = o || {}; var fs = o.size || 22;
      var g = S(sv, 'g', { transform: 'translate(' + x + ' ' + y + ')' });
      var r = S(g, 'rect', { y: -fs * .95, height: fs * 1.75, rx: fs * .87, fill: o.bg || '#fff', stroke: o.stroke || 'none', 'stroke-width': 3, filter: o.shadow === false ? null : o.filter || '' });
      var t = S(g, 'text', { x: 0, y: fs * .1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', direction: 'rtl', 'font-size': fs, 'font-weight': 900, fill: o.fill || '#1f2a44', 'font-family': 'Vazirmatn, Tahoma, sans-serif' });
      function setText(s) { t.textContent = s; var w = Math.max(fs * 2, s.length * fs * .56 + fs * 1.4); r.setAttribute('x', (-w / 2).toFixed(1)); r.setAttribute('width', w.toFixed(1)); }
      setText(txt || '');
      return { g: g, setText: setText, text: t, rect: r };
    }
    function text(g, x, y, s, o) { o = o || {}; var t = S(g, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', direction: 'rtl', 'font-size': o.size || 24, 'font-weight': o.weight || 900, fill: o.fill || '#1f2a44', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }); if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 5); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); } t.textContent = s; return t; }
    function line(g, a) { return S(g, 'line', a || {}); }
    function setL(l, x1, y1, x2, y2) { l.setAttribute('x1', x1.toFixed(1)); l.setAttribute('y1', y1.toFixed(1)); l.setAttribute('x2', x2.toFixed(1)); l.setAttribute('y2', y2.toFixed(1)); }
    function pop(el, x, y, a, base) { var b = back(a) * (base || 1); el.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + Math.max(.001, b).toFixed(3) + ')'); el.setAttribute('opacity', clamp(a * 3).toFixed(2)); }
    return { id: nid, defs: defs, grad: grad, filt: filt, back: back, seg: seg, star: star, twinkle: twinkle, sun: sun, cloud: cloud, kid: kid, pill: pill, text: text, line: line, setL: setL, pop: pop };
  })();
  /* پس‌زمینهٔ متحرک پیش‌فرض صحنه‌ها: حباب‌های رنگی نرم و ستاره‌های ریز */
  function defaultBg(sv) {
    var cols = ['#bbdefb', '#c8e6c9', '#fff9c4', '#f8bbd0', '#d1c4e9', '#b2ebf2'], bub = [], st = [];
    for (var i = 0; i < 14; i++) bub.push(S(sv, 'circle', { r: 30 + (i * 37) % 70, fill: cols[i % cols.length], opacity: .35 }));
    for (var j = 0; j < 12; j++) st.push(FX.star(sv, 0, 0, 7 + j % 3 * 3, '#ffd54f'));
    return function (t) {
      bub.forEach(function (b, i) { var x = (i * 97 + t * (8 + i % 4 * 3)) % 1400 - 60, y = 690 - ((i * 53 + t * (10 + i % 5 * 4)) % 760); b.setAttribute('cx', x.toFixed(1)); b.setAttribute('cy', y.toFixed(1)); });
      st.forEach(function (s, i) { FX.twinkle(s, (i * 211) % 1260 + 10, 70 + (i * 131) % 600, t, i / 12, .9); });
    };
  }
  var KIT = { W: W, H: H, el: el, box: box, img: img, svg: svg, S: S, show: show, moveTo: moveTo, pulse: pulse, ap: ap, eo: eo, eio: eio, lerp: lerp, clamp: clamp, FA: FA, esc: esc, fx: FX };

  /* ───────────── ذخیرهٔ پیشرفت ───────────── */
  function loadAll() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function saveAll(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var store = null, rec = null;
  function progressScenes() { return (D.scenes || []).filter(function (s) { return !s.bism && s.id !== 's0'; }); }
  function pct() {
    return G.NegareshProgress.snapshot(rec, {
      sceneIds: progressScenes().map(function (s) { return s.id; }),
      gameIds: D.lessonOnly ? [] : (LS.games || []).map(function (g) { return g.id; }),
      quizTotal: D.lessonOnly ? 0 : (D.quiz || []).length,
      lessonOnly: !!D.lessonOnly, chapter: !!D.chapterEnd
    }).pct;
  }
  function persist() {
    rec.pct = pct(); rec.title = D.title; rec.t = Date.now();
    if (D.chapterEnd) {
      store.chapters = store.chapters || {};
      store.chapters[D.chapterId || D.nn] = rec;
    } else {
      store.lessons = store.lessons || {}; store.lessons[D.n] = rec;
    }
    saveAll(store);
  }

  /* ───────────── پنل معلم و حکیم ───────────── */
  var GAME_ID = '';
  var HC = function () { return G.HakimCompanion; };
  function kidName() {
    /* Only the site-wide student store identifies the student.  Names saved
       with an old quiz or the sample certificate are history, not identity. */
    try { return (G.HakimStudent && G.HakimStudent.name('')) || ''; } catch (e) { return ''; }
  }
  function report(o) { try { HC() && HC().reportAnswer(Object.assign({ gameId: GAME_ID, name: kidName() || 'دانش‌آموز' }, o)); } catch (e) {} }
  function reportStage(o) { try { HC() && HC().reportStage(Object.assign({ gameId: GAME_ID, name: kidName() || 'دانش‌آموز' }, o)); } catch (e) {} }

  /* ───────────── صدا ───────────── */
  var BASE = 'negaresh5/', cache = {}, clip = null, sfxOn = true;
  function audioUrl(id) {
    var tl = (D.timeline && D.timeline.scenes || []).filter(function (x) { return x.id === id; })[0];
    return tl && tl.src ? tl.src : BASE + 'd' + D.nn + '/a/' + id + '.mp3';   /* src: صدای مشترک (مثل بسم‌الله با تلاوت عفاسی) */
  }
  function getA(url) { if (!cache[url]) { cache[url] = new Audio(url); cache[url].preload = 'auto'; } return cache[url]; }
  function stopClip() { if (clip) { try { clip.pause(); } catch (e) {} clip = null; } }
  function fb(ok) {
    if (!sfxOn) return;
    stopClip(); var a = getA(BASE + 'audio/' + (ok ? 'ok' : 'no') + '.mp3'); clip = a;
    try { a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* صدای بی‌کلامِ «پله باز شد»: چون دیدن راهنمایی یا پاسخ به معنای درست بودن جواب نیست، «آفرین، درست گفتی» پخش نمی‌شود */
  var chimeCtx = null;
  function chime() {
    if (!sfxOn) return;
    try {
      var AC = G.AudioContext || G.webkitAudioContext; if (!AC) return;
      chimeCtx = chimeCtx || new AC(); if (chimeCtx.state === 'suspended' && chimeCtx.resume) chimeCtx.resume();
      var t0 = chimeCtx.currentTime;
      [523.25, 659.25].forEach(function (f, i) {
        var o = chimeCtx.createOscillator(), g = chimeCtx.createGain(), t = t0 + i * 0.11;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g); g.connect(chimeCtx.destination); o.start(t); o.stop(t + 0.4);
      });
    } catch (e) {}
  }

  /* ═════════════════════════ اجرا ═════════════════════════ */
  function start(cfg) {
    cfg = cfg || {};
    if (!D || !LS) { console.error('OLOOM: data.js or lesson.js missing'); return; }
    var chapter = !!D.chapterEnd;
    D.nn = chapter ? (D.chapterId || D.nn || 'c01') : ((D.n < 10 ? '0' : '') + D.n);
    GAME_ID = cfg.gameId || (chapter ? ('negaresh5-' + D.nn) : ('negaresh5-d' + D.nn));
    /* Keep the completed scroll-version progress, but use a separate store for
       the new film player so the historical version is not damaged. */
    var legacy = null;
    try { legacy = JSON.parse(localStorage.getItem('hakim.negaresh5.v1') || 'null'); } catch (e) {}
    store = loadAll(); store.lessons = store.lessons || {};
    /* The historical scroll-player key belongs only to d01.  Never copy its
       records into another lesson when a new film lesson is added. */
    if (!chapter && D.n === 1 && legacy && !store.lessons[D.n]) {
      var migrated = G.NegareshProgress.legacyRecord(legacy, {
        gameIds: (LS.games || []).map(function (g) { return g.id; }),
        pairTotal: (D.pairGame || []).length,
        connectorTotal: (D.gameData && D.gameData.punctuation && D.gameData.punctuation.length) || 7,
        quizTotal: (D.quiz || []).length
      });
      migrated.name = legacy.name || '';
      if (migrated.quiz) migrated.quiz.name = migrated.name;
      store.lessons[D.n] = migrated; saveAll(store);
    }
    if (chapter) {
      store.chapters = store.chapters || {};
      rec = store.chapters[D.chapterId || D.nn] || {};
      rec.seen = rec.seen || {}; rec.games = rec.games || {};
      /* Film progress stays with its lesson, while the chapter station gets a
         namespaced view of those same scenes.  Assessment results are not
         silently merged from the old per-lesson quizzes. */
      ((D.chapterInfo && D.chapterInfo.lessons) || []).forEach(function (lesson) {
        var old = store.lessons[lesson.n];
        if (!old || !old.seen) return;
        Object.keys(old.seen).forEach(function (id) {
          if (old.seen[id] && id !== 's0') rec.seen[lesson.id + ':' + id] = 1;
        });
      });
    } else {
      rec = store.lessons[D.n] || {}; rec.seen = rec.seen || {}; rec.games = rec.games || {};
    }
    try { sfxOn = localStorage.getItem('hakim.negaresh5.film.sfx') !== '0'; } catch (e) {}
    BOOK = !D.timeline && !chapter;
    stIndex();
    buildShell();
    if (chapter) initChapter();
    else {
      if (BOOK) initBook(); else { initPlayer(); if (D.book) initBook(); }
      if (!D.lessonOnly) { initSong(); initAnswers(); }
    }
    /* Lesson pages deliberately have no game, quiz or certificate pane.  A
       chapter page has all three, after both of its lesson films. */
    if (!D.lessonOnly) { initGames(); loadTeacherQs(); initQuiz(); }
    initTop();
    if (STEPS) { stHash(); G.addEventListener('hashchange', stHash); }
    var intro = chapter ? 'سلام! من حکیمم. حالا بعد از فیلم‌های فصل، بازی‌های کوتاه، آزمون جامع و گواهی‌نامهٔ پایان فصل را انجام بده.' : (BOOK ? 'سلام! من حکیمم. درس را صفحه به صفحه، مثل کتاب، بخوان و سر هر پرسش اول خودت فکر کن.' : 'سلام! من حکیمم. اول فیلم درس و توضیح فعالیت‌ها را ببین؛ فعالیت‌های پایان فصل بعد از درس‌های فصل در صفحهٔ جداگانه است.');
    try { HC() && HC().mount({ gameId: GAME_ID, name: kidName(), intro: intro }); } catch (e) {}
    persist();
  }

  var TABS = [], BOOK = false;
  function buildShell() {
    var main = $('#main'), chapter = !!D.chapterEnd, lessonOnly = !!D.lessonOnly;
    var games = lessonOnly ? [] : (LS.games || []);
    TABS = chapter ? [{ id: 'chapter', label: '🗺️ ' + (D.chapterInfo && D.chapterInfo.shortTitle || 'پایان فصل') }] : [{ id: 'lesson', label: BOOK ? '📖 درس صفحه به صفحه' : '🎬 فیلم درس' }];
    if (!chapter && !BOOK && D.book) TABS.push({ id: 'book', label: '📖 صفحه‌های کتاب' });
    TABS = TABS.concat(games.map(function (g) { return { id: 'g-' + g.id, label: g.tab, game: g }; }));
    if (!chapter && !lessonOnly && LS.song) TABS.push({ id: 'song', label: '🎵 آهنگ درس' });
    if (!chapter && !lessonOnly) TABS.push({ id: 'ans', label: '✍ پاسخ‌ها', hidden: true });
    if (!lessonOnly) TABS = TABS.concat([{ id: 'quiz', label: chapter ? '🏆 آزمون جامع فصل' : '🏆 آزمون پایانی', cls: 'qt' }, { id: 'cert', label: chapter ? '📜 گواهی‌نامهٔ فصل' : '📜 گواهی‌نامه', hidden: true }]);
    var tabs = '<nav class="ol-tabs" role="tablist" aria-label="بخش‌های ' + (chapter ? 'پایان فصل' : 'درس') + '">' + TABS.filter(function (t) { return !t.hidden; }).map(function (t, i) {
      return '<button type="button" role="tab" id="tab-' + t.id + '" aria-controls="p-' + t.id + '" aria-selected="' + (i === 0) + '" data-p="' + t.id + '"' + (t.cls ? ' class="' + t.cls + '"' : '') + '>' + FA(i + 1) + '. ' + t.label + (t.game ? ' <span class="st" aria-hidden="true"></span>' : '') + '</button>';
    }).join('') + '</nav>';
    var panes = TABS.map(function (t, i) { return '<section class="ol-pane' + (i === 0 ? ' on' : '') + '" id="p-' + t.id + '" role="tabpanel" aria-labelledby="tab-' + t.id + '"></section>'; }).join('');
    main.innerHTML = tabs + panes;
    document.body.classList.toggle('negaresh-film-open', TABS[0].id === 'lesson');
    document.body.classList.toggle('negaresh-chapter-open', chapter);
    document.body.classList.toggle('negaresh-cert-open', TABS[0].id === 'cert');
    $$('.ol-tabs button').forEach(function (b) { b.onclick = function () { openTab(b.dataset.p); }; });
    paintTabStars();
  }
  /* صدای بازی‌های ایستگاهی: عنوان، راهنما و متن‌های بازی یک‌بار بعد از باز شدن تب خوانده می‌شود */
  var GMAP = null, GMAPp = null;
  function gameMap() {
    if (!GMAPp) GMAPp = fetch(BASE + 'game-audio/map.json').then(function (r) { return r.json(); })
      .then(function (m) { GMAP = m; }).catch(function () { GMAP = {}; });
    return GMAPp;
  }
  function gameSpeak(gid) {
    gameMap().then(function () { var u = GMAP && GMAP[gid]; if (u && sfxOn) playSeq([u]); });
  }
  /* صدای پیام‌های بازخورد (ol-msg): وقتی متن ثابتی روی صفحه می‌آید، همان جمله گفته می‌شود */
  var FBMAP = null, FBp = null, fbLast = '', fbStarted = false;
  function fbMap() {
    if (!FBp) FBp = fetch(BASE + 'game-audio/fb/map.json').then(function (r) { return r.json(); })
      .then(function (m) { FBMAP = m; }).catch(function () { FBMAP = {}; });
    return FBp;
  }
  function fbKey(t) { return String(t || '').replace(/\u200c/g, '').replace(/\s+/g, ' ').trim(); }
  /* بازخورد بازی‌های درست یا نادرست: هر جواب، همان متن روی صفحه را می‌خواند (کلیدها در game-audio/fb/map.json) */
  document.addEventListener('nz-tf-answer', function (e) {
    fbMap().then(function () {
      var k = fbKey(e && e.detail && e.detail.text);
      if (sfxOn && FBMAP && FBMAP[k]) { stopClip(); playSeq([FBMAP[k]]); }
    });
  });
  function fbWatch() {
    if (!window.MutationObserver) return;
    fbMap();
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        var n = r.target && r.target.nodeType === 1 ? r.target : (r.target && r.target.parentNode);
        var box = n && n.closest ? n.closest('.ol-msg') : null;
        if (!box || !sfxOn || !FBMAP) return;
        var k = fbKey(box.textContent);
        if (!k || k === fbLast || !FBMAP[k]) return;
        fbLast = k; stopClip(); playSeq([FBMAP[k]]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  function openTab(id) {
    var pane = $('#p-' + id); if (!pane) return;
    document.body.classList.toggle('negaresh-film-open', id === 'lesson');
    document.body.classList.toggle('negaresh-chapter-open', !!D.chapterEnd);
    document.body.classList.toggle('negaresh-cert-open', id === 'cert');
    $$('.ol-tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x.dataset.p === id)); });
    $$('.ol-pane').forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + id); });
    stopClip();
    if (!fbStarted) { fbStarted = true; fbWatch(); }
    if (id.indexOf('g-') === 0) gameSpeak(id.slice(2));
    /* هر بازی فصل، نشان تصویری همان فصل را دارد (کتاب، پرچم، ستاره) */
    if (D.chapterEnd && D.chapterId && id.indexOf('g-') === 0) pane.classList.add('ch-game-' + D.chapterId);
    if (id !== 'lesson') lessonPause(); else if (!BOOK) fit();
    if (id === 'cert') renderCert(pane);
    var tb = $('#tab-' + id); if (tb && tb.scrollIntoView) try { tb.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    G.scrollTo(0, 0);
  }
  function paintTabStars() {
    (LS.games || []).forEach(function (g) {
      var s = $('#tab-g-' + g.id + ' .st'), n = rec.games[g.id] || 0;
      if (s) s.textContent = n ? '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n) : '';
    });
  }

  /* The chapter station is intentionally separate from both lesson players.
     Its home pane links back to the films, then leads to the short games,
     the chapter quiz and the chapter certificate. */
  function initChapter() {
    var p = $('#p-chapter'); if (!p) return;
    var info = D.chapterInfo || {}, lessons = info.lessons || [], games = LS.games || [];
    var cards = lessons.map(function (lesson) {
      var count = (D.scenes || []).filter(function (scene) { return scene.id.indexOf(lesson.id + ':') === 0 && rec.seen[scene.id]; }).length;
      return '<a class="ol-card" href="' + esc(lesson.href) + '" style="display:block;color:inherit;text-decoration:none"><div class="ol-h">🎬 درس ' + FA(lesson.n) + ': ' + esc(lesson.title) + '</div><p class="ol-p">' + esc(lesson.pages) + ' · ' + FA(count) + ' از ' + FA(lesson.sceneTotal || 0) + ' بخش فیلم دیده شده</p><span class="ol-btn ghost">بازگشت به فیلم درس ←</span></a>';
    }).join('');
    p.innerHTML = '<div class="ol-card ol-qin"><div class="ic ch-anim' + (D.chapterId ? ' ch-anim-' + D.chapterId : '') + '" aria-hidden="true">🏆</div><div class="ol-h">' + esc(info.title || D.title) + '</div><p class="ol-p">' + esc(info.subtitle || D.summary) + '</p><div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:16px 0">' + cards + '</div><div class="ol-row" style="justify-content:center">' + (games.length ? '<button type="button" class="ol-btn yel big" id="olChapterGames">🧩 شروع بازی‌های کوتاه ←</button>' : '') + '<button type="button" class="ol-btn ghost" id="olChapterQuiz">🏆 آزمون جامع فصل</button></div></div>';
    var gb = $('#olChapterGames'); if (gb) gb.onclick = function () { if (games.length) openTab('g-' + games[0].id); };
    var qb = $('#olChapterQuiz'); if (qb) qb.onclick = function () { openTab('quiz'); };
  }

  /* ═════════════════════════ فیلم درس ═════════════════════════ */
  var stage = { scenes: [], header: null, overlay: null, cur: -1 };
  var TL, NSC, cur = 0, t = 0, playing = false, last = 0, waitFor = null, doneP = {}, stopAtQ = true;
  var RATES = [0.75, 1, 1.25], RATE = 1, posT = 0, cvReady = false;
  function resumeAt(i, tt) {
    go(i, tt);
    TL.scenes[cur].pauses.forEach(function (pp, k) { if (pp.s + .6 <= t) doneP[k] = 1; });
  }
  function savePos(clear) {
    if (!TL) return;
    if (clear) delete rec.pos; else rec.pos = { s: cur, t: Math.round(t * 10) / 10 };
    persist();
  }
  function initPlayer() {
    var p = $('#p-lesson');
    p.innerHTML = '<div id="olHolder"><div id="olStage" aria-hidden="true"></div>' +
      '<div class="ol-cover" id="olCover"><span class="cv-n">درس ' + FA(D.n) + ' نگارش پنجم</span><span class="cv-t">' + esc(D.title) + '</span>' +
      '<button type="button" class="cv-play" id="olCvPlay" aria-label="پخش فیلم درس">▶</button><span class="cv-p" id="olCvSub"></span><div class="cv-res" id="olCvRes" hidden></div></div><div class="ol-note" id="olNote" role="status"></div></div>' +
      '<div class="ol-sub" id="olSub" aria-live="off"></div>' +
      '<div class="ol-ctl"><button type="button" class="ol-btn" id="olPlay">▶ پخش</button>' +
      '<button type="button" class="ol-btn ghost" id="olPrev" aria-label="بخش قبل">→</button>' +
      '<button type="button" class="ol-btn ghost" id="olNext" aria-label="بخش بعد">←</button>' +
      '<div class="ol-prog" id="olBar" role="slider" tabindex="0" aria-label="جای پخش فیلم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
      '<span class="ol-time" id="olTime"></span></div>' +
      '<div class="ol-wait" id="olWait" role="status"><span>⏸ وقت فکر کردن! <b id="olWaitQ"></b> جوابت را بگو، بعد ادامه بده.</span><button type="button" class="ol-btn green" id="olGo">ادامه ←</button></div>' +
      '<div class="ol-sw" style="margin-top:8px"><button type="button" id="olStop" aria-pressed="true">⏸ سر هر پرسش صبر کن</button><button type="button" id="olSubBtn" aria-pressed="true">💬 زیرنویس</button><button type="button" id="olRate" aria-pressed="false"></button><button type="button" id="olFull" aria-pressed="false">⛶ تمام‌صفحه (برای ضبط فیلم)</button></div>' +
      (D.lessonOnly && D.chapterHref ? '<div class="ol-banner" style="margin:12px 0 0"><span>📽 فیلم و توضیح فعالیت‌های این درس را دیدی؟ حالا بعد از فیلم‌های فصل به <b>ایستگاه پایان فصل</b> برو.</span><a class="ol-btn yel" href="' + esc(D.chapterHref) + '">رفتن به ایستگاه فصل ←</a></div>' : D.lessonOnly ? '<div class="ol-banner" style="margin:12px 0 0"><span>📽 فیلم درس را دیدی؟ به قفسهٔ فیلم‌های نگارش برگرد و درس بعدی را انتخاب کن.</span><a class="ol-btn yel" href="../farsi.html#negareshFilmShelfTitle">بازگشت به فیلم‌ها ←</a></div>' : '<div class="ol-banner" style="margin:12px 0 0"><span>📽 فیلم درس را قبلاً دیده‌ای؟ مستقیم برو سراغ <b>آزمون پایانی</b> و گواهی‌نامه‌ات را بگیر.</span><button type="button" class="ol-btn yel" data-go="quiz">برو به آزمون ←</button></div>') +
      labBanner() + '<div class="ol-scenes" id="olScenes"></div>';
    TL = D.timeline; NSC = D.scenes.length;
    var t0 = 0; TL.scenes.forEach(function (s) { s.start = t0; t0 += s.dur; });
    stageInit($('#olStage'));
    var lsc = $('#olScenes');
    D.scenes.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-sc';
      b.innerHTML = '<b>' + FA(i + 1) + '</b><span>' + esc(s.name) + '<small>صفحهٔ ' + esc(s.page) + ' کتاب</small></span>';
      b.onclick = function () { go(i, 0); lessonPlay(); G.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); }; lsc.appendChild(b);
    });
    $('#olPlay').onclick = function () { if (playing) lessonPause(); else { if (cur === NSC - 1 && t >= sc().dur - .05) go(0, 0); lessonPlay(); } };
    $('#olGo').onclick = function () { if (waitFor) t = Math.max(t, waitFor.e - .3); lessonPlay(); };
    $('#olPrev').onclick = function () { var p = playing; go(t > 2 ? cur : cur - 1, 0); if (p) lessonPlay(); };
    $('#olNext').onclick = function () { var p = playing; markSeen(cur); go(cur + 1, 0); if (p) lessonPlay(); };
    $('#olBar').onclick = function (e) { var r = this.getBoundingClientRect(); seekFrac((r.right - e.clientX) / r.width); };
    $('#olBar').onkeydown = function (e) {
      var g = sc().start + t, tot = total();
      if (e.key === 'ArrowLeft') { e.preventDefault(); seekFrac((g + 5) / tot); } else if (e.key === 'ArrowRight') { e.preventDefault(); seekFrac((g - 5) / tot); }
    };
    $('#olStop').onclick = function () { stopAtQ = !stopAtQ; this.setAttribute('aria-pressed', String(stopAtQ)); };
    $('#olFull').onclick = function () {
      /* تمام‌صفحه کل محتوای درس را می‌گیرد (زبانه‌ها، فیلم، زیرنویس، کنترل‌ها، جدول‌ها و پاسخ‌ها) */
      var h = $('#main') || $('#olHolder'); if (!h) return;
      if (document.fullscreenElement) { document.exitFullscreen && document.exitFullscreen(); return; }
      try { var pr = h.requestFullscreen ? h.requestFullscreen() : (h.webkitRequestFullscreen && h.webkitRequestFullscreen()); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    };
    document.addEventListener('fullscreenchange', function () { var m = $('#main'); var on = !!m && document.fullscreenElement === m; if (m) m.classList.toggle('pl-fs', on); $('#olHolder').classList.toggle('fs', false); $('#olFull').setAttribute('aria-pressed', String(on)); fit(); });
    $('#olSubBtn').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', String(on)); $('#olSub').hidden = !on; };
    /* سرعت پخش: ۰٫۷۵ / ۱ / ۱٫۲۵ (صدا با همان زیر و بمی) */
    try { RATE = parseFloat(localStorage.getItem('hakim.negaresh5.film.rate')) || 1; } catch (e) {}
    if (RATES.indexOf(RATE) < 0) RATE = 1;
    var paintRate = function () { var b = $('#olRate'); b.textContent = (RATE < 1 ? '🐢' : RATE > 1 ? '🐇' : '⏱') + ' سرعت: ' + FA(String(RATE).replace('.', '٫')) + '×'; b.setAttribute('aria-pressed', String(RATE !== 1)); b.setAttribute('aria-label', 'سرعت پخش فیلم: ' + FA(String(RATE).replace('.', '٫')) + ' برابر — برای تغییر بزن'); };
    $('#olRate').onclick = function () { RATE = RATES[(RATES.indexOf(RATE) + 1) % RATES.length]; try { localStorage.setItem('hakim.negaresh5.film.rate', String(RATE)); } catch (e) {} paintRate(); try { var a = aud(); a.playbackRate = RATE; a.defaultPlaybackRate = RATE; } catch (e) {} };
    paintRate();
    /* پردهٔ شروع: پخش از اول یا ادامه از جای قبلی */
    var pos = rec.pos, cvSub = $('#olCvSub'), cvRes = $('#olCvRes');
    cvSub.textContent = 'صفحه‌های ' + FA(D.pages || '') + ' کتاب · ' + FA(NSC) + ' بخش · ' + (function (x) { return FA(Math.round(x / 60)); })(total()) + ' دقیقه';
    if (!D.pages) cvSub.textContent = FA(NSC) + ' بخش · ' + FA(Math.round(total() / 60)) + ' دقیقه';
    if (pos && pos.s >= 0 && pos.s < NSC && (pos.s > 0 || pos.t > 5)) {
      resumeAt(pos.s, pos.t);
      cvRes.hidden = false;
      cvRes.innerHTML = '<span>دفعهٔ قبل تا «' + esc(D.scenes[pos.s].name) + '» دیدی.</span><button type="button" id="olCvAgain">↺ از اول ببین</button>';
      $('#olCvPlay').setAttribute('aria-label', 'ادامهٔ فیلم از «' + D.scenes[pos.s].name + '»');
      $('#olCvAgain').onclick = function () { go(0, 0); lessonPlay(); };
    }
    $('#olCvPlay').onclick = function () { lessonPlay(); };
    $('#olStage').addEventListener('click', function () { $('#olPlay').click(); });
    $('#olNote').addEventListener('click', function () { if (voTap) $('#olPlay').click(); });
    $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { openTab(b.dataset.go); }); });
    G.addEventListener('resize', fit); fit();
    G.addEventListener('keydown', function (e) {
      if (!$('#p-lesson').classList.contains('on') || e.ctrlKey || e.metaKey || e.altKey) return;
      var free = e.target === document.body || e.target === $('#main') || e.target === $('#olStage');
      if (!free) return;
      if (e.code === 'Space') { e.preventDefault(); $('#olPlay').click(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); var g = sc().start + t; seekFrac((g + (e.key === 'ArrowLeft' ? 5 : -5)) / total()); }
      else if (e.code === 'KeyF') { e.preventDefault(); $('#olFull').click(); }
    });
    paint(); cvReady = true; G.requestAnimationFrame(function (n) { last = n; tick(n); });
  }
  function total() { var s = TL.scenes[NSC - 1]; return s.start + s.dur; }
  function seekFrac(f) {
    f = clamp(f); var g = f * total(), i = 0;
    while (i < NSC - 1 && g >= TL.scenes[i].start + TL.scenes[i].dur) i++;
    var p = playing; lessonPause(); go(i, g - TL.scenes[i].start);
    TL.scenes[i].pauses.forEach(function (pp, k) { if (pp.s + .6 <= t) doneP[k] = 1; });
    if (p) lessonPlay(); else savePos();
  }
  function fit() {
    var holder = $('#olHolder'); if (!holder || !holder.parentNode.clientWidth) return;
    var w = holder.parentNode.clientWidth, k = Math.min(w, 1176, (G.innerHeight - 270) * 16 / 9) / W;
    k = Math.max(k, Math.min(w, 1176) / W * .62);
    if ($('#main') && $('#main').classList.contains('pl-fs')) k = Math.min((G.innerWidth - 32) / W, 1176 / W);
    $('#olStage').style.transform = 'scale(' + k + ')'; holder.style.width = W * k + 'px'; holder.style.height = H * k + 'px';
    /* subtitle and controls take the same width as the picture, so the column lines up */
    if (!holder.classList.contains('fs')) ['#olSub', '#olHolder + .ol-sub', '.ol-ctl'].forEach(function (q) { var el = document.querySelector(q); if (el) { el.style.maxWidth = (W * k) + 'px'; el.style.marginInline = 'auto'; } });
  }
  function sc() { return TL.scenes[cur]; }
  /* ── گوینده: یک پخش‌کنندهٔ ثابت برای همهٔ بخش‌ها ──
     • آیفون/سافاری فقط پخش‌کننده‌ای را آزاد می‌کند که یک بار با لمس کاربر شروع شده؛ پس یکی می‌سازیم و همان را نگه می‌داریم.
     • اگر صدا هنوز نرسیده (اینترنت کند)، فیلم حداکثر VO_PATIENCE ثانیه منتظر می‌ماند و بعد با زیرنویس جلو می‌رود؛
       به‌محض رسیدن صدا، صدا با فیلم هم‌گام می‌شود. خطای بارگیری هر چند ثانیه دوباره امتحان می‌شود.
     • صدای بخش بعد از پیش بارگیری می‌شود تا وسط فیلم وقفه نیفتد. */
  var VO = null, VO_PATIENCE = 3, voPrimed = false, voWait = 0, voFree = false, voErrAt = 0, voTap = false, voFetched = {}, voNote = '';
  function voice() {
    if (!VO) { VO = new Audio(); VO.preload = 'auto'; VO.addEventListener('error', function () { voErrAt = Date.now(); }); }
    return VO;
  }
  function aud() {
    var a = voice(), u = audioUrl(sc().id);
    if (a.__u !== u) { a.__u = u; voWait = 0; voFree = false; voErrAt = 0; a.src = u; try { a.defaultPlaybackRate = RATE; } catch (e) {} prefetch(cur + 1); }
    return a;
  }
  function prefetch(i) {
    if (i < 0 || i >= NSC || typeof G.fetch !== 'function') return;
    var u = audioUrl(TL.scenes[i].id); if (voFetched[u]) return; voFetched[u] = 1;
    try { G.fetch(u).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () { voFetched[u] = 0; }); } catch (e) { voFetched[u] = 0; }
  }
  function primeA(a) {   /* در همان لمس کاربر: آزادکردن پخش‌کننده برای پخش‌های بعدی (بی‌صدا، چون فوراً متوقف می‌شود) */
    if (voPrimed) return; voPrimed = true; if (!a.paused) return;
    try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); a.pause(); } catch (e) {}
  }
  function playA(a) {
    var pr; try { pr = a.play(); } catch (e) {}
    if (pr && pr.catch) pr.catch(function (e) {
      if (e && e.name === 'NotAllowedError' && playing) { lessonPause(); voTap = true; }
    });
  }
  function setNote(m) {
    if (m === voNote) return; voNote = m; var n = $('#olNote'); if (!n) return;
    n.textContent = m; n.classList.toggle('on', !!m); n.classList.toggle('tap', m !== '' && voTap);
  }
  function go(i, tt) {
    try { aud().pause(); } catch (e) {}
    cur = Math.max(0, Math.min(NSC - 1, i)); t = tt || 0; doneP = {}; waitFor = null; $('#olWait').classList.remove('on');
    if (cvReady) { var cv = $('#olCover'); if (cv) cv.hidden = true; }
    var a2 = aud(); try { a2.pause(); a2.currentTime = 0; } catch (e) {}
    paint();
  }
  function lessonPlay() { stopClip(); stopSong(); playing = true; voTap = false; waitFor = null; $('#olWait').classList.remove('on'); var cv = $('#olCover'); if (cv) cv.hidden = true; primeA(aud()); syncA(true); $('#olPlay').textContent = '❚❚ توقف'; }
  function lessonPause() { if (!TL) return; var was = playing; playing = false; try { aud().pause(); } catch (e) {} var b = $('#olPlay'); if (b) b.textContent = '▶ پخش'; if (was) savePos(); }
  function syncA(force) {
    var a = aud(), s = sc(), at = t - TL.lead;
    if (playing && at >= 0 && at < s.adur) {
      /* Never seek past the end of a short clip.  The film clock can finish
         the remaining tail while the narration has already ended. */
      if (isFinite(a.duration) && a.duration > 0 && at >= a.duration - .05) {
        if (!a.paused) { try { a.pause(); } catch (e) {} }
        return;
      }
      if (a.error) { if (!force && Date.now() - voErrAt < 6000) return; voErrAt = Date.now(); try { a.load(); } catch (e) {} }
      if (a.paused || force) { try { a.currentTime = at; a.playbackRate = RATE; } catch (e) {} playA(a); }
    }
    else if (!a.paused) a.pause();
  }
  function markSeen(i) {
    var meta = D.scenes[i], id = meta.id;
    /* The Basmala is an opening, not one of the twenty narrated lessons. */
    if (meta.bism || id === 's0' || rec.seen[id]) return;
    rec.seen[id] = 1; persist();
    var list = progressScenes(), n = list.filter(function (s) { return rec.seen[s.id]; }).length;
    if (n === list.length) {
      reportStage({ stage: (BOOK ? 'خواندن درس: ' : 'فیلم درس: ') + D.title, stageId: BOOK ? 'book' : 'film', solved: n, total: list.length, stars: 3, durationSec: BOOK ? (Date.now() - bookT0) / 1000 : total() });
      try { HC() && HC().stageDone(BOOK ? 'خواندن همهٔ صفحه‌های درس' : 'فیلم درس', true); } catch (e) {}
    }
  }
  function curSentence() {
    var s = sc(), k = -1;
    for (var i = 0; i < s.cues.length; i++) if (t >= s.cues[i] - .05) k = i;
    if (k < 0) return '';
    if (t > s.ends[k] + 1.2 && !(k + 1 < s.cues.length)) return D.scenes[cur].text[k];
    return D.scenes[cur].text[k];
  }
  var lastSub = null;
  function paint() {
    stageDraw(cur, t, sc());
    var tot = total(), g = Math.min(tot, sc().start + t), f = 100 * g / tot;
    $('#olBar i').style.width = f.toFixed(2) + '%'; $('#olBar').setAttribute('aria-valuenow', String(Math.round(f)));
    var mm = function (x) { return FA(Math.floor(x / 60) + ':' + ('0' + Math.floor(x % 60)).slice(-2)); };
    $('#olTime').textContent = mm(g) + ' / ' + mm(tot);
    var sub = curSentence(); if (sub !== lastSub) { $('#olSub').textContent = sub || '…'; lastSub = sub; }
    $$('.ol-sc', $('#olScenes')).forEach(function (b, i) { b.classList.toggle('on', i === cur); b.classList.toggle('seen', !!rec.seen[D.scenes[i].id] && i !== cur); });
  }
  function tick(now) {
    var dt = Math.min(.1, (now - last) / 1000); last = now;
    if (playing) {
      var s = sc(), a = aud(), at = t - TL.lead, inA = at >= 0 && at < s.adur;
      var audioDone = a.ended || (a.paused && isFinite(a.duration) && a.duration > 0 && a.currentTime >= a.duration - .06);
      if (inA && audioDone) {
        /* A clip can be shorter than its timeline entry (or end while a seek
           is pending).  Continue the film rather than seeking to the same
           end of the audio forever. */
        t += dt * RATE; voWait = 0;
      }
      else if (inA && !a.paused && !a.error) {
        if (a.readyState >= 3 && !a.seeking) {
          if (voFree) { voFree = false; if (Math.abs(a.currentTime - at) > .4) try { a.currentTime = at; } catch (e) {} }
          else if (at > .75 && a.currentTime < .25) {
            /* Seeking before the MP3 metadata is ready can leave currentTime
               at zero.  Keep the film/subtitles moving instead of jumping
               back to the beginning; the next sync retries the seek. */
            voFree = true;
            t += dt * RATE;
          }
          else t = TL.lead + a.currentTime;
          voWait = 0;
        } else if ((voWait += dt) > VO_PATIENCE) { voFree = true; t += dt * RATE; }   /* صدا نرسیده: فیلم نایستد */
      } else t += dt * RATE;
      if ((posT += dt) > 5) { posT = 0; savePos(); }
      if ((a.paused || a.error) && !audioDone && t - TL.lead >= 0 && t - TL.lead < s.adur - .05) syncA();
      setNote(!playing ? '' : inA && a.error ? '🔇 صدا هنوز نرسیده؛ با زیرنویس ادامه می‌دهیم…' : inA && !a.paused && voWait > .6 ? '⏳ صدا در راه است…' : '');
      if (stopAtQ) s.pauses.forEach(function (p, k) {
        if (!doneP[k] && t >= p.s + .6) { doneP[k] = 1; t = p.s + .6; lessonPause(); waitFor = p; $('#olWaitQ').textContent = p.q; $('#olWait').classList.add('on'); try { $('#olWait').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
      });
      if (t >= s.dur) {
        markSeen(cur);
        if (cur < NSC - 1) { go(cur + 1, 0); playing = true; $('#olPlay').textContent = '❚❚ توقف'; }
        else { t = s.dur; lessonPause(); savePos(true); }
      }
    }
    else setNote(voTap ? '🔈 برای شنیدن صدا اینجا را بزن' : '');
    if ($('#p-lesson').classList.contains('on')) paint();
    G.requestAnimationFrame(tick);
  }

  /* صحنه‌ها */
  function stageInit(root) {
    root.classList.add('stage'); root.innerHTML = '';
    stage.cur = -1; stage.scenes = [];
    KIT.A = function (f) { return BASE + 'd' + D.nn + '/img/' + f; };
    KIT.D = D;
    stage.header = box(root, 'hdr', 0, 0, W, 64, '<span class="hn"></span><span class="hp"></span><span class="hb">نگارش پنجم · درس ' + FA(D.n) + ' · ' + esc(D.title) + '</span>');
    D.scenes.forEach(function (s) {
      var st = box(root, 'scene', 0, 0, W, H, ''); st.style.display = 'none';
      var mk = LS.scenes[s.id] || (s.id === 's0' ? introScene(s) : s.vis ? autoScene(s) : null);
      stage.scenes.push({ el: st, draw: mk ? mk(st, KIT) : function () {} });
    });
    stage.overlay = box(root, 'pause', 300, 526, 680, 76, '<svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" class="pr0"/><circle cx="27" cy="27" r="23" class="pr1"/><text x="27" y="36">؟</text></svg><div><b>فکر کن…</b><span class="pq"></span></div>');
    /* A separate narrator rail stays below the lesson, rather than covering
       its reading panel.  It is shared by the custom film scenes and s0. */
    stage.hakim = box(root, 'nz-hakim-dock', 36, 614, 1208, 82,
      '<div class="nz-hk-face" aria-hidden="true"></div><div class="nz-hk-copy"><b>حکیم</b><span class="nz-hk-line">آمادهٔ روایت…</span></div><div class="nz-hk-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>');
    stage.hakimFace = stage.hakim.querySelector('.nz-hk-face');
    stage.hakimLine = stage.hakim.querySelector('.nz-hk-line');
    stage.hakimTitle = stage.hakim.querySelector('.nz-hk-copy b');
    stage.hakimWave = Array.prototype.slice.call(stage.hakim.querySelectorAll('.nz-hk-wave i'));
    stage.hakimMood = '';
    if (G.Hakim && G.Hakim.renderFace) { try { G.Hakim.renderFace('wise', stage.hakimFace); } catch (e) {} }
  }

  /* ───── آغاز هر فیلم (صحنهٔ s0): «بسم الله الرحمن الرحیم» با خط و قاب ویژهٔ هر درس، سپس شناسهٔ درس ───── */
  var BSM = [
    { f: 'olAmiri', c1: '#0f4c81', c2: '#d4a017', bg: ['#fffaf0', '#f3e7c9'], frame: 'arch', anim: 'write' },
    { f: 'olNastaliq', c1: '#1d5e3a', c2: '#c8962e', bg: ['#f4fbf6', '#dcefe2'], frame: 'shamse', anim: 'words' },
    { f: 'olRuqaa', c1: '#5b2a86', c2: '#e0a526', bg: ['#fbf7ff', '#eadcf7'], frame: 'corners', anim: 'glow' },
    { f: 'olScheherazade', c1: '#7a2e1d', c2: '#d9a441', bg: ['#fff8f1', '#f6e0c8'], frame: 'tile', anim: 'blur' },
    { f: 'olMirza', c1: '#0e6b78', c2: '#e2b13c', bg: ['#f1fbfc', '#d3eef1'], frame: 'arch', anim: 'words' },
    { f: 'olNotoNastaliq', c1: '#8a1c3b', c2: '#cf9b2e', bg: ['#fff5f8', '#f7dbe3'], frame: 'shamse', anim: 'write' },
    { f: 'olAmiri', c1: '#284b9c', c2: '#e2a93b', bg: ['#f5f8ff', '#dde6fb'], frame: 'tile', anim: 'glow' },
    { f: 'olRuqaa', c1: '#2f6b2a', c2: '#d8a12c', bg: ['#f7fcf3', '#e0f0d4'], frame: 'corners', anim: 'blur' },
    { f: 'olNastaliq', c1: '#6b3a12', c2: '#c9962f', bg: ['#fffaf3', '#f2e2c9'], frame: 'arch', anim: 'glow' },
    { f: 'olScheherazade', c1: '#174f5f', c2: '#d6a33a', bg: ['#f2fafc', '#d6ebf1'], frame: 'shamse', anim: 'words' },
    { f: 'olMirza', c1: '#4a2a7a', c2: '#e3b03e', bg: ['#f8f5ff', '#e3dbf6'], frame: 'tile', anim: 'write' },
    { f: 'olNotoNastaliq', c1: '#0f5a46', c2: '#d4a53b', bg: ['#f2fbf7', '#d5eee4'], frame: 'corners', anim: 'blur' }
  ];
  function frameSvg(kind, c1, c2) {
    var g = '';
    if (kind === 'arch') g = '<path d="M140 640 V300 Q140 110 640 70 Q1140 110 1140 300 V640 Z" fill="none" stroke="' + c2 + '" stroke-width="10"/><path d="M170 640 V310 Q170 140 640 102 Q1110 140 1110 310 V640" fill="none" stroke="' + c1 + '" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>';
    else if (kind === 'shamse') { g = '<g transform="translate(640 360)">'; for (var i = 0; i < 24; i++) g += '<path d="M0 -330 L18 -300 L0 -270 L-18 -300 Z" fill="' + (i % 2 ? c1 : c2) + '" opacity=".75" transform="rotate(' + (i * 15) + ')"/>'; g += '<circle r="262" fill="none" stroke="' + c2 + '" stroke-width="6"/><circle r="250" fill="none" stroke="' + c1 + '" stroke-width="2"/></g>'; }
    else if (kind === 'corners') { [[90, 90, 0], [1190, 90, 90], [1190, 630, 180], [90, 630, 270]].forEach(function (p) { g += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"><path d="M0 120 Q0 0 120 0" fill="none" stroke="' + c2 + '" stroke-width="10"/><path d="M26 120 Q26 26 120 26" fill="none" stroke="' + c1 + '" stroke-width="3"/><circle cx="34" cy="34" r="12" fill="' + c2 + '"/></g>'; }); g += '<rect x="70" y="70" width="1140" height="580" rx="40" fill="none" stroke="' + c1 + '" stroke-width="2" opacity=".5"/>'; }
    else { g = '<rect x="60" y="60" width="1160" height="600" rx="30" fill="none" stroke="' + c2 + '" stroke-width="12"/><rect x="84" y="84" width="1112" height="552" rx="20" fill="none" stroke="' + c1 + '" stroke-width="3"/>'; for (var j = 0; j < 22; j++) g += '<path d="M' + (120 + j * 50) + ' 60 l12 -14 l12 14 l-12 14 Z" fill="' + c1 + '"/><path d="M' + (120 + j * 50) + ' 660 l12 -14 l12 14 l-12 14 Z" fill="' + c1 + '"/>'; }
    return '<svg width="1280" height="720" viewBox="0 0 1280 720" aria-hidden="true">' + g + '</svg>';
  }
  /* شناسهٔ درس — همان شناسهٔ برنامهٔ صفحهٔ ۳۹ و ۴۰ */
  var IDINFO = { teacher: 'مهدی شریفیان', grade: 'پنجم دبستان', school: 'دبستان حکمت', place: 'استان گلستان، شهرستان گنبدکاووس', placeShort: 'گلستان — گنبدکاووس', year: '۱۴۰۵–۱۴۰۶' };
  var IDIC = {
    teacher: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
    grade: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    school: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/>',
    place: '<path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    year: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pages: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>'
  };
  /* صحنهٔ s0: تلاوت «بسم الله الرحمن الرحیم» (استاد مشاری العفاسی) با خط و قاب ویژهٔ هر درس، سپس شناسهٔ درس (بی‌صدا)
     tm.bism = پایان بخش بسم‌الله (ثانیه)؛ از آن‌جا تا پایان صحنه، شناسه */
  function introScene(meta) {
    return function (st, K) {
      var I = D.intro || {}, sty = BSM[((I.style == null ? D.n - 1 : I.style) % BSM.length + BSM.length) % BSM.length];
      var bg = K.box(st, 'ol-bsmbg', 0, 0, W, H); bg.style.background = 'radial-gradient(900px 520px at 50% 45%, ' + sty.bg[0] + ', ' + sty.bg[1] + ')';
      var fr = K.box(st, '', 0, 0, W, H, frameSvg(sty.frame, sty.c1, sty.c2));
      var words = ['بِسْمِ', 'اللّٰهِ', 'الرَّحْمٰنِ', 'الرَّحِیمِ'];
      var bs = K.box(st, 'ol-bsm', 140, 215, 1000, 220, '<div class="in">' + words.map(function (w) { return '<span>' + w + '</span>'; }).join(' ') + '</div>');
      var inn = bs.firstChild, maxW = sty.frame === 'shamse' ? 470 : sty.frame === 'arch' ? 860 : 920, fitted = 0;
      bs.style.fontFamily = sty.f + ', olAmiri, serif'; bs.style.color = sty.c1; bs.style.textShadow = '0 3px 0 ' + sty.c2 + '55';
      var ws = Array.prototype.slice.call(bs.querySelectorAll('span'));
      var sh = K.box(st, 'ol-bsmsh', 140, 215, 1000, 220);
      var tr = K.box(st, 'ol-bsmf', 140, 450, 1000, null, 'به نام خداوند بخشندهٔ مهربان'); tr.style.color = sty.c1;
      /* شناسه */
      var card = K.box(st, 'ol-id', 110, 54, 1060, 530);
      var top = K.el('div', 'idtop', card, '<span class="ids">' + IDINFO.school + '</span><span class="idp">' + IDINFO.place + '</span>');
      top.style.background = 'linear-gradient(90deg,' + sty.c1 + ',' + sty.c1 + 'bb)';
      var ttl = K.el('div', 'idttl', card, '<div class="s" style="color:' + sty.c1 + '">نگارش پنجم</div><div class="l" style="border-color:' + sty.c2 + '">' + esc(I.icon ? I.icon + ' ' : '') + 'درس ' + FA(D.n) + ': ' + esc(D.title) + '</div>');
      var grid = K.el('div', 'idgrid', card, '');
      var pg = String(D.pages || ''), pages = (/تا/.test(pg) ? 'صفحه‌های ' : 'صفحهٔ ') + pg + ' کتاب';
      var rows = [['teacher', 'آموزگار', IDINFO.teacher], ['grade', 'پایه', IDINFO.grade], ['pages', 'محتوا', pages],
        ['school', 'آموزشگاه', IDINFO.school], ['place', 'استان / شهرستان', IDINFO.placeShort], ['year', 'سال تحصیلی', IDINFO.year]];
      var items = rows.map(function (r) {
        var e = K.el('div', 'iditem', grid, '<svg viewBox="0 0 24 24">' + IDIC[r[0]] + '</svg><div><small>' + r[1] + '</small><b>' + esc(r[2]) + '</b></div>');
        e.querySelector('svg').style.background = sty.c1; return e;
      });
      return function (t, C, tm) {
        tm = tm || {};
        if (!fitted && inn.offsetWidth) { fitted = 1; var k = Math.min(1, maxW / inn.offsetWidth); inn.style.transform = 'scale(' + k.toFixed(3) + ')'; }   /* خط‌های پهن (نستعلیق) داخل قاب بمانند */
        var a0 = tm.adur || 6, B = tm.bism || (TL.lead + a0 + 1.6), end = tm.dur || B + 9;
        var out = 1 - ap(t, B - .9, .8);
        show(bg, 1); show(fr, ap(t, .1, 1.2) * out, 0, .94);
        var p = clamp((t - TL.lead) / (a0 * .85));
        ws.forEach(function (w) { w.style.opacity = 1; w.style.transform = ''; });
        bs.style.clipPath = ''; bs.style.filter = ''; bs.style.transform = '';
        if (sty.anim === 'write') { bs.style.clipPath = 'inset(0 0 0 ' + ((1 - eio(p)) * 100).toFixed(1) + '%)'; bs.style.opacity = ((p > 0 ? 1 : 0) * out).toFixed(3); }
        else if (sty.anim === 'words') { bs.style.opacity = out.toFixed(3); ws.forEach(function (w, i) { var q = ap(t, TL.lead + i * a0 * .85 / 4, .55); w.style.opacity = q.toFixed(3); w.style.transform = 'translateY(' + ((1 - q) * 30).toFixed(1) + 'px)'; }); }
        else if (sty.anim === 'glow') { var g = ap(t, TL.lead - .3, 1.6); bs.style.opacity = (g * out).toFixed(3); bs.style.transform = 'scale(' + lerp(.86, 1, g).toFixed(3) + ')'; bs.style.textShadow = '0 0 ' + (30 * (1 - g) + 8).toFixed(0) + 'px ' + sty.c2 + ', 0 3px 0 ' + sty.c2 + '55'; }
        else { var b = ap(t, TL.lead - .3, 1.5); bs.style.opacity = (b * out).toFixed(3); bs.style.filter = 'blur(' + (12 * (1 - b)).toFixed(1) + 'px)'; }
        show(tr, ap(t, TL.lead + a0 * .6, .8) * out, 14);
        var sx = clamp((t - TL.lead - a0 * .85) / 1.2); sh.style.opacity = (sx > 0 && sx < 1 ? .9 : 0) * out; sh.style.background = 'linear-gradient(100deg, transparent ' + (sx * 120 - 30).toFixed(0) + '%, rgba(255,255,255,.7) ' + (sx * 120 - 15).toFixed(0) + '%, transparent ' + (sx * 120).toFixed(0) + '%)';
        /* شناسه — مثل صفحهٔ ۳۹ و ۴۰ */
        var u = t - B, cout = 1 - ap(t, end - .7, .6);
        show(card, ap(u, .05, .6) * cout, 30, .97);
        show(top, ap(u, .3, .5)); show(ttl, ap(u, .55, .6), 16);
        items.forEach(function (e, k) { show(e, ap(u, 1.1 + k * .28, .5), 18); });
      };
    };
  }

  /* ───── صحنهٔ خودکار: برای هر جمله یک تصویر/کارت (vis) که با صدای حکیم می‌آید؛ نکته‌های کلیدی در ستون کنار ─────
     vis[k] (برای جملهٔ k؛ اگر نباشد تصویر قبلی می‌ماند): {img} | {imgs:[…]} | {big:'متن', em:'🧪', sub} | {cmp:[[عنوان, [موارد]], [عنوان, [موارد]]]} | {anim:'نام'} (پویانمایی از OLOOM.lesson({anims}))
     و اختیاری: pt:'نکتهٔ کلیدی' (به ستون نکته‌ها اضافه می‌شود)، cap:'زیرنویس تصویر'، tone:'ok|warn|blue' */
  function autoScene(meta) {
    return function (st, K) {
      var vis = meta.vis || [], layers = [], pts = [];
      var bgs = K.svg(st, 0, 0, W, H); bgs.classList.add('ol-fx');
      var bgUpd = (LS.bg || defaultBg)(bgs, K);
      var still = reduced();   /* کاربرانِ «حرکت کمتر»: پس‌زمینه ثابت می‌ماند */
      var panel = K.box(st, 'ol-mp', 36, 86, 760, 528);
      var side = K.box(st, 'ol-side', 820, 86, 424, 528, '<div class="sh">' + esc(meta.name) + '</div><ul></ul>');
      var ul = side.querySelector('ul');
      /* حکیمِ گوینده: هنگام صحبت سر تکان می‌دهد و موج صدا دارد؛ سر پرسش‌ها به فکر فرو می‌رود */
      var hk = K.box(st, 'ol-hk', 836, 486, 392, 118, '<div class="hf"></div><div class="hw"><b>حکیم</b><span class="wv"><i></i><i></i><i></i><i></i><i></i></span></div>');
      var hf = hk.querySelector('.hf'), wv = Array.prototype.slice.call(hk.querySelectorAll('.wv i')), mood = '';
      vis.forEach(function (v, k) {
        if (!v) return;
        if (v.img || v.imgs || v.big || v.cmp || v.anim) {
          var L = K.el('div', 'ol-ly', panel), upd = null, words = [], em = null;
          if (v.anim) {   /* پویانمایی درس: LS.anims[نام](svg, K) ← تابعِ (ثانیه از آغاز لایه) */
            L.classList.add('anim');
            var sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 760 528'); sv.setAttribute('aria-hidden', 'true'); L.appendChild(sv);
            if (v.cap) K.el('div', 'ly-cap', L, esc(v.cap));
            upd = LS.anims && LS.anims[v.anim] ? LS.anims[v.anim](sv, K) : null;
          } else if (v.img) L.innerHTML = '<div class="ph"><img src="' + K.A(v.img) + '" alt="' + esc(v.cap || 'تصویر درس') + '"><i class="shine"></i></div>' + (v.cap ? '<div class="ly-cap">' + esc(v.cap) + '</div>' : '');
          else if (v.imgs) { L.classList.add('g' + Math.min(4, v.imgs.length)); L.innerHTML = v.imgs.map(function (f, i) { return '<figure><img src="' + K.A(f) + '" alt="' + esc((v.caps || [])[i] || 'تصویر درس') + '">' + ((v.caps || [])[i] ? '<figcaption>' + esc(v.caps[i]) + '</figcaption>' : '') + '</figure>'; }).join(''); }
          else if (v.big) {
            L.classList.add('big', 'tone-' + (v.tone || 'blue'));
            L.innerHTML = (v.em ? '<div class="em">' + esc(v.em) + '</div>' : '') + '<div class="bt">' + String(v.big).split(' ').map(function (w) { return '<span>' + esc(w) + '</span>'; }).join(' ') + '</div>' + (v.sub ? '<div class="bs">' + esc(v.sub) + '</div>' : '');
            words = Array.prototype.slice.call(L.querySelectorAll('.bt span')); em = L.querySelector('.em');
          }
          else { L.classList.add('cmp'); L.innerHTML = v.cmp.map(function (c, j) { return '<div class="col c' + j + '"><h4>' + esc(c[0]) + '</h4>' + c[1].map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>'; }).join(''); }
          layers.push({ k: k, el: L, upd: upd, words: words, em: em, bs: L.querySelector('.bs'), shine: L.querySelector('.shine'), ph: L.querySelector('.ph'), cols: Array.prototype.slice.call(L.querySelectorAll('.col')), items: Array.prototype.slice.call(L.querySelectorAll('.col span')), figs: Array.prototype.slice.call(L.querySelectorAll('figure')) });
        }
        if (v.pt) { var li = K.el('li', v.tone ? 'tone-' + v.tone : '', ul, esc(v.pt)); pts.push({ k: k, el: li }); }
      });
      return function (t, C, tm) {
        bgUpd(still ? 0 : t);
        var curL = -1;
        layers.forEach(function (L, i) { if (t >= C(L.k) - .25) curL = i; });
        if (curL < 0 && layers.length) curL = 0;
        layers.forEach(function (L, i) {
          var tin = i === 0 ? 0 : C(L.k) - .25, a = i === curL ? ap(t, tin, .6) : (i === curL - 1 ? 1 - ap(t, C(layers[curL].k) - .25, .6) : 0);
          L.el.style.opacity = a.toFixed(3); L.el.style.visibility = a > .001 ? 'visible' : 'hidden';
          if (a <= .001) return;
          var next = i + 1 < layers.length ? C(layers[i + 1].k) : (C.end(99) < 1e8 ? C.end(99) : tin + 12);
          if (next > 1e8) next = tin + 12;
          var kb = clamp((t - tin) / Math.max(3, next - tin + 1)), e = FX.back(clamp((t - tin) / .7));
          if (L.upd) { L.upd(Math.max(0, t - tin), Math.max(1, next - tin)); L.el.style.transform = ''; }
          else if (L.cols.length) {
            var n = L.items.length, span = Math.min(n * .45, Math.max(1.5, (next - tin) - 1));
            L.cols.forEach(function (c, j) { var q = ap(t, tin + j * .25, .6); c.style.transform = 'translateX(' + ((1 - q) * (j ? -60 : 60)).toFixed(1) + 'px)'; c.style.opacity = q.toFixed(3); });
            L.items.forEach(function (x, j) { var q = clamp((t - tin - .5 - j * span / Math.max(1, n)) / .45); x.style.opacity = clamp(q * 2).toFixed(3); x.style.transform = 'scale(' + lerp(.5, 1, FX.back(q)).toFixed(3) + ')'; });
            L.el.style.transform = '';
          } else if (L.figs.length) {
            L.figs.forEach(function (f, j) { var q = clamp((t - tin - j * .3) / .6); f.style.opacity = clamp(q * 2).toFixed(3); f.style.transform = 'translateY(' + ((1 - eo(q)) * 30).toFixed(1) + 'px) rotate(' + ((1 - FX.back(q)) * (j % 2 ? 4 : -4)).toFixed(2) + 'deg) scale(' + (lerp(.85, 1, FX.back(q)) * lerp(1, 1.04, kb)).toFixed(3) + ')'; });
          } else if (L.words.length) {
            L.words.forEach(function (w, j) { var q = clamp((t - tin - .15 - j * .14) / .4); w.style.opacity = clamp(q * 2.5).toFixed(3); w.style.transform = 'translateY(' + ((1 - eo(q)) * 26).toFixed(1) + 'px) scale(' + lerp(.4, 1, FX.back(q)).toFixed(3) + ')'; });
            if (L.em) L.em.style.transform = 'scale(' + (lerp(.2, 1, e) * (1 + .06 * Math.sin(t * 4))).toFixed(3) + ') rotate(' + (Math.sin(t * 2.6) * 7).toFixed(1) + 'deg) translateY(' + (Math.sin(t * 3.2) * -6).toFixed(1) + 'px)';
            if (L.bs) { var qb = ap(t, tin + .3 + L.words.length * .14, .5); L.bs.style.opacity = qb.toFixed(3); L.bs.style.transform = 'translateY(' + ((1 - qb) * 16).toFixed(1) + 'px)'; }
            L.el.style.transform = '';
          } else {
            var dir = (L.k % 2 ? 1 : -1);
            L.el.style.transform = 'scale(' + (lerp(.86, 1, e) * lerp(1, 1.07, eio(kb))).toFixed(3) + ') translateX(' + (dir * 14 * eio(kb)).toFixed(1) + 'px) rotate(' + ((1 - e) * dir * -3).toFixed(2) + 'deg)';
            if (L.shine) L.shine.style.transform = 'translateX(' + lerp(-140, 160, clamp((t - tin - .3) / 1.1)).toFixed(0) + '%) skewX(-18deg)';
          }
        });
        var shown = pts.filter(function (p) { return t >= C(p.k) - .1; }), keep = shown.slice(-4);
        pts.forEach(function (p) {
          var on = keep.indexOf(p) >= 0, a = on ? clamp((t - C(p.k) + .1) / .5) : 0;
          p.el.style.display = on ? '' : 'none'; p.el.style.opacity = clamp(a * 2).toFixed(3); p.el.style.transform = 'translateX(' + ((1 - eo(a)) * -40).toFixed(1) + 'px) scale(' + lerp(.8, 1, FX.back(a)).toFixed(3) + ')';
          p.el.classList.toggle('now', p === shown[shown.length - 1]);
        });
        /* حکیم */
        var cues = (tm && tm.cues) || [], ends = (tm && tm.ends) || [], talk = false, think = false, ok = false;
        for (var q = 0; q < cues.length; q++) if (t >= cues[q] && t <= (ends[q] || cues[q] + 2)) { talk = true; ok = vis[q] && vis[q].tone === 'ok'; }
        ((tm && tm.pauses) || []).forEach(function (p) { if (t >= p.s && t <= p.e) think = true; });
        var m = think ? 'thinking' : ok ? 'excited' : talk ? 'happy' : 'wise';
        if (m !== mood && G.Hakim && G.Hakim.renderFace) { mood = m; try { G.Hakim.renderFace(m, hf); } catch (er) {} }
        hf.style.transform = 'translateY(' + (talk ? -Math.abs(Math.sin(t * 7)) * 5 : Math.sin(t * 1.6) * 3).toFixed(1) + 'px) rotate(' + (talk ? Math.sin(t * 5) * 4 : think ? -8 : 0).toFixed(1) + 'deg)';
        wv.forEach(function (b, j) { b.style.transform = 'scaleY(' + (talk ? .25 + .75 * Math.abs(Math.sin(t * (9 + j * 2.3) + j)) : .18).toFixed(3) + ')'; });
        hk.classList.toggle('talk', talk); hk.classList.toggle('think', think);
        show(panel, ap(t, 0, .5), 16); show(side, ap(t, .15, .5), 0, .97); show(hk, ap(t, .3, .5), 20);
      };
    };
  }
  function drawHakim(i, tt, tm) {
    var hk = stage.hakim;
    if (!hk) return;
    var meta = D.scenes[i] || {}, isBism = meta.id === 's0';
    var at = tt - (TL.lead || 0), inAudio = at >= 0 && at < (tm.adur || 0);
    var thinking = !!waitFor || (tm.pauses || []).some(function (p) { return tt >= p.s && tt <= p.e; });
    var talk = !isBism && playing && inAudio && !thinking;
    var mood = thinking ? 'thinking' : isBism ? 'wise' : meta.kind === 'summary' ? 'happy' : meta.stage === 'answer' ? 'excited' : 'wise';
    if (mood !== stage.hakimMood && G.Hakim && G.Hakim.renderFace) {
      stage.hakimMood = mood;
      try { G.Hakim.renderFace(mood, stage.hakimFace); } catch (e) {}
    }
    hk.classList.toggle('talk', talk);
    hk.classList.toggle('think', thinking);
    hk.classList.toggle('bismala', isBism);
    hk.dataset.mood = mood;
    stage.hakimTitle.textContent = isBism ? 'بسم‌الله' : 'حکیم';
    var line = isBism ? 'تلاوت استاد مشاری العفاسی' : (curSentence() || meta.label || 'در حال روایت…');
    if (stage.hakimLine.textContent !== line) stage.hakimLine.textContent = line;
    var still = reduced();
    stage.hakimFace.style.transform = still ? '' : 'translateY(' + (talk ? -Math.abs(Math.sin(tt * 7)) * 4 : Math.sin(tt * 1.6) * 2).toFixed(1) + 'px) rotate(' + (talk ? Math.sin(tt * 5) * 3 : thinking ? -7 : 0).toFixed(1) + 'deg)';
    stage.hakimWave.forEach(function (bar, j) {
      var amount = talk && !still ? .25 + .75 * Math.abs(Math.sin(tt * (9 + j * 2.3) + j)) : .18;
      bar.style.transform = 'scaleY(' + amount.toFixed(3) + ')';
    });
  }
  function stageDraw(i, tt, tm) {
    if (i !== stage.cur) { stage.scenes.forEach(function (s, k) { s.el.style.display = k === i ? 'block' : 'none'; }); stage.cur = i; }
    var meta = D.scenes[i];
    stage.header.querySelector('.hn').textContent = meta.name;
    stage.header.querySelector('.hp').textContent = meta.pageLabel || ('صفحهٔ ' + meta.page + ' کتاب');
    stage.header.style.visibility = meta.id === 's0' ? 'hidden' : 'visible';
    var cues = tm.cues || [], ends = tm.ends || [];
    var C = function (k, f) {
      if (k >= cues.length) return 1e9;
      return cues[k] + (f || 0) * Math.max(.3, (ends[k] || cues[k] + 2) - cues[k]);
    };
    C.end = function (k) { return k < ends.length ? ends[k] : 1e9; };
    C.pause = function (k) { var p = (tm.pauses || [])[k || 0]; return p ? p.s : 1e9; };
    try { stage.scenes[i].draw(tt, C, tm); } catch (e) { if (!stage.err) { stage.err = 1; console.error(e); } }
    var pz = null; (tm.pauses || []).forEach(function (p) { if (tt >= p.s - .05 && tt <= p.e + .1) pz = p; });
    var ov = stage.overlay;
    /* A book board already holds the question in the reading panel; the think prompt would cover its last row, so hide it while a board is visible. */
    var boardUp = !!(document.querySelector('.nz-board-wrap') && [].some.call(document.querySelectorAll('.nz-board-wrap'), function (w) { return w.offsetParent !== null; }));
    if (pz && !boardUp) {
      ov.querySelector('.pq').textContent = pz.q;
      var f = clamp((tt - pz.s) / Math.max(.1, pz.e - pz.s));
      ov.querySelector('.pr1').style.strokeDashoffset = (144.5 * (1 - f)).toFixed(1);
      show(ov, Math.min(ap(tt, pz.s, .3), 1 - ap(tt, pz.e - .15, .25)), 20);
    } else show(ov, 0);
    drawHakim(i, tt, tm);
  }


  /* ═════════════════════ درس صفحه به صفحه (درس‌های بدون فیلم) ═════════════════════
     هر بخش = یک صفحهٔ کتاب: { id:'p7', name, page:'۷', blocks:[…] }
     blocks: {t:'p',x} متن کتاب · {t:'h',x} تیتر · {t:'img',f,cap} · {t:'imgs',f:[…],cap:[…]}
             {t:'box',k:'kav|fekr|faal|hoshdar|goft|jam|azm',title,x:[…],steps:[…],mat:'img.jpg'}
             {t:'q',x,a} پرسش با «پاسخ حکیم» · {t:'table',head:[…],rows:[[…]]} · {t:'game',id,x} */
  var bookCur = 0, bookT0 = Date.now(), bookTimer = null, PG = [], BHOST = '#p-lesson';
  var BOXK = { kav: ['🔎', 'کاوشگری'], fekr: ['💡', 'فکر کنید'], faal: ['✅', 'فعّالیت'], hoshdar: ['⚠️', 'هشدار'], goft: ['💬', 'گفت‌وگو'], jam: ['📚', 'جمع‌آوری اطّلاعات'], azm: ['🧪', 'آزمایش کنید'], behd: ['🧼', 'نکتهٔ بهداشتی'], ramz: ['🗝️', 'رمزگشایی'], moq: ['⚖️', 'مقایسه کنید'], shegeft: ['🌿', 'شگفتی‌های آفرینش'] };
  function A(f) { return BASE + 'd' + D.nn + '/img/' + f; }
  function blockHtml(b, sid, k) {
    var id = sid + '-' + k;
    if (b.t === 'p') return '<p class="bk-p">' + esc(b.x) + '</p>';
    if (b.t === 'h') return '<h3 class="bk-h">' + esc(b.x) + '</h3>';
    if (b.t === 'img') return '<figure class="bk-fig' + (b.small ? ' sm' : '') + '"><img src="' + A(b.f) + '" alt="' + esc(b.cap || b.alt || '') + '" loading="lazy">' + (b.cap ? '<figcaption>' + esc(b.cap) + '</figcaption>' : '') + '</figure>';
    if (b.t === 'imgs') return '<div class="bk-grid">' + b.f.map(function (f, i) { var c = (b.cap || [])[i] || ''; return '<figure class="bk-fig"><img src="' + A(f) + '" alt="' + esc(c || (b.alt || [])[i] || '') + '" loading="lazy">' + (c ? '<figcaption>' + esc(c) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>';
    if (b.t === 'q' && b.id && !('a' in b) && STEPMAP[b.id]) { var its = STEPMAP[b.id]; return '<div class="bk-q st-host"><div class="bk-qq">🤔 ' + esc(b.x) + '</div>' + its.map(function (it) { return stBox(it, { showQ: its.length > 1 }); }).join('') + '</div>'; }
    if (b.t === 'q' && b.id && !('a' in b)) return '<div class="bk-q sec-q" data-sid="' + esc(b.id) + '"><div class="bk-qq">🤔 ' + esc(b.x) + '</div>' + secBox() + '</div>';
    if (b.t === 'q') return '<div class="bk-q"><div class="bk-qq">🤔 ' + esc(b.x) + '</div><button type="button" class="bk-reveal" aria-expanded="false" aria-controls="' + id + '">اول خودت فکر کن… بعد «پاسخ حکیم» را ببین</button><div class="bk-a" id="' + id + '" hidden>' + esc(b.a) + '</div></div>';
    if (b.t === 'table') return '<div class="bk-tw"><table class="bk-table"><thead><tr>' + b.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      b.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (b.cap ? '<p class="bk-cap">' + esc(b.cap) + '</p>' : '');
    if (b.t === 'game') return '<button type="button" class="bk-game" data-go="g-' + b.id + '">🎮 ' + esc(b.x) + ' ←</button>';
    if (b.t === 'box') {
      var kk = BOXK[b.k] || ['📌', ''];
      var inner = (b.title ? '<div class="bk-bt">' + esc(b.title) + '</div>' : '') +
        (b.mat ? '<figure class="bk-mat"><img src="' + A(b.mat) + '" alt="وسایل و موادّ لازم" loading="lazy"></figure>' : '') +
        (b.x || []).map(function (x) { return typeof x === 'string' ? '<p class="bk-p">' + esc(x) + '</p>' : blockHtml(x, id, 'x' + (b.x.indexOf(x))); }).join('') +
        (b.steps ? '<ol class="bk-steps">' + b.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '') +
        (b.after || []).map(function (x, j) { return typeof x === 'string' ? '<p class="bk-p">' + esc(x) + '</p>' : blockHtml(x, id, 'a' + j); }).join('');
      return '<section class="bk-box k-' + b.k + '"><div class="bk-tag"><span aria-hidden="true">' + kk[0] + '</span> ' + esc(kk[1]) + '</div><div class="bk-in">' + inner + '</div></section>';
    }
    return '';
  }
  /* آزمایشگاه هر درس در «آزمایشگاه حکیم» (lab2d.html?exp=…) — همان فهرست EXPS در lab2d.html */
  var LABS = {
    1: [['helicopter', 'فرفرهٔ چرخان']], 2: [['change', 'تغییر مواد']], 3: [['rainbow', 'رنگین‌کمان و ذره‌بین']],
    4: [['fossil', 'فسیل و لایه‌های رسوبی']], 5: [['arm', 'مدل بازو و مفصل']], 6: [['hakim-gosh', 'چشم و دیدن'], ['hakim-goosh', 'گوش و شنیدن']],
    7: [['senses', 'چشایی، بویایی و لامسه']], 8: [['lever', 'اهرم و تعادل']], 9: [['pulley', 'قرقره و چرخ و محور'], ['incline', 'سطح شیب‌دار، گوه و پیچ']],
    10: [['erosion', 'فرسایش خاک']], 11: [['plant', 'گیاه چه می‌خواهد؟']], 12: [['water-transfer', 'از ریشه تا برگ']]
  };
  function labBanner() {
    var L = null; if (!L) return '';
    return '<div class="ol-banner ol-labnote"><span>🔬 این درس در <b>آزمایشگاه حکیم</b> هم آزمایش دارد: ' + L.map(function (x) { return '«' + esc(x[1]) + '»'; }).join(' و ') + '. خودت دست‌به‌کار شو!</span><span class="ol-lab-go">' +
      L.map(function (x) { return '<a class="ol-btn green" href="lab2d.html?exp=' + x[0] + '&amp;from=d' + D.nn + '"' + (L.length > 1 ? ' aria-label="برو به آزمایش ' + esc(x[1]) + '"' : '') + '>' + (L.length > 1 ? esc(x[1]) : 'برو به آزمایشگاه') + ' ←</a>'; }).join('') + '</span></div>';
  }
  function initBook() {
    PG = BOOK ? D.scenes : D.book; BHOST = BOOK ? '#p-lesson' : '#p-book';
    if (BOOK) NSC = PG.length;
    var p = $(BHOST);
    p.innerHTML = '<div class="ol-banner"><span>📖 ' + (BOOK ? 'درس را مثل کتاب، صفحه به صفحه بخوان. درس را قبلاً خوانده‌ای؟ مستقیم برو سراغ <b>آزمون پایانی</b>.' : 'متن و تصویرهای کتاب، صفحه به صفحه؛ سر هر پرسش اول خودت فکر کن، بعد «پاسخ حکیم» را ببین.') + '</span><button type="button" class="ol-btn yel" data-go="quiz">برو به آزمون ←</button></div>' +
      '<nav class="bk-nav" id="bkNav" aria-label="صفحه‌های درس"></nav><article class="ol-card bk-page" id="bkPage" tabindex="-1" aria-live="polite"></article>' +
      '<div class="ol-ctl bk-ctl"><button type="button" class="ol-btn ghost" id="bkPrev">→ صفحهٔ قبل</button><span class="ol-time" id="bkCount"></span><button type="button" class="ol-btn" id="bkNext">صفحهٔ بعد ←</button></div>' + (BOOK ? labBanner() : '');
    var nav = $('#bkNav');
    PG.forEach(function (s, i) {
      var b = el('button', 'bk-pg', nav); b.type = 'button'; b.innerHTML = '<b>' + esc(s.page) + '</b><span>' + esc(s.name) + '</span>';
      b.title = 'صفحهٔ ' + s.page + ': ' + s.name; b.onclick = function () { bookGo(i, true); };
    });
    $('#bkPrev').onclick = function () { bookGo(bookCur - 1, true); };
    $('#bkNext').onclick = function () {
      if (BOOK) markSeen(bookCur);
      if (bookCur < PG.length - 1) bookGo(bookCur + 1, true);
      else openTab((LS.games && LS.games.length) ? 'g-' + LS.games[0].id : 'ans');
    };
    $$('[data-go]', p).forEach(function (b) { b.addEventListener('click', function () { openTab(b.dataset.go); }); });
    var first = 0; if (BOOK) for (var i = 0; i < PG.length; i++) if (!rec.seen[PG[i].id]) { first = i; break; }
    bookGo(first, false);
  }
  function bookGo(i, focus) {
    bookCur = Math.max(0, Math.min(PG.length - 1, i));
    var s = PG[bookCur], pg = $('#bkPage');
    pg.innerHTML = '<header class="bk-head"><span class="bk-no">صفحهٔ ' + esc(s.page) + ' کتاب</span><h2>' + esc(s.name) + '</h2></header>' + s.blocks.map(function (b, k) { return blockHtml(b, s.id, k); }).join('');
    $$('.bk-reveal', pg).forEach(function (b) {
      b.onclick = function () { var a = document.getElementById(b.getAttribute('aria-controls')); a.hidden = false; b.setAttribute('aria-expanded', 'true'); b.remove(); chime(); };
    });
    var extra = STEPS ? STEPS.filter(function (it) { return !(it.ref && it.ref.length) && stPages(it).indexOf(s.page) >= 0; }) : [];
    if (extra.length) pg.insertAdjacentHTML('beforeend', extra.map(function (it) {
      var kk = BOXK[it.k] || ['🪜', 'پرسش کتاب'];
      return '<section class="bk-box k-' + esc(it.k) + ' st-extra"><div class="bk-tag"><span aria-hidden="true">' + kk[0] + '</span> ' + esc(kk[1]) + '</div><div class="bk-in"><div class="bk-bt">' + esc(it.sec) + (it.n ? ' — ' + esc(it.n) : '') + '</div>' + stBox(it, { showQ: true }) + '</div></section>';
    }).join(''));
    secWire(pg); stWire(pg);
    $$('[data-go]', pg).forEach(function (b) { b.onclick = function () { openTab(b.dataset.go); }; });
    $$('.bk-pg', $('#bkNav')).forEach(function (b, k) { b.classList.toggle('on', k === bookCur); b.classList.toggle('seen', BOOK && !!rec.seen[PG[k].id]); if (k === bookCur) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('#bkPrev').disabled = bookCur === 0;
    $('#bkNext').textContent = bookCur < PG.length - 1 ? 'صفحهٔ بعد ←' : ((LS.games && LS.games.length) ? 'تمام شد؛ برو سراغ بازی‌ها ←' : 'تمام شد؛ برو سراغ پاسخ‌ها ←');
    $('#bkCount').textContent = FA(bookCur + 1) + ' از ' + FA(PG.length);
    var cb = $('#tab-lesson'); if (cb && focus) try { var nb = $('.bk-pg.on'); nb && nb.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    if (focus) { try { pg.focus({ preventScroll: true }); } catch (e) {} G.scrollTo({ top: Math.max(0, $('#bkNav').getBoundingClientRect().top + G.scrollY - 70), behavior: reduced() ? 'auto' : 'smooth' }); }
    clearTimeout(bookTimer); var at = bookCur; if (!BOOK) return;
    bookTimer = setTimeout(function () { if (at === bookCur && $('#p-lesson').classList.contains('on')) { markSeen(at); var b = $$('.bk-pg', $('#bkNav'))[at]; if (b) b.classList.add('seen'); } }, 8000);
  }

  /* ═════════════════════════ بازی‌ها ═════════════════════════ */
  /* ───── آهنگ درس (اختیاری: LS.song = { src, title, lyrics: [[عنوان بند, [سطرها], ۱=ترجیع‌بند]] }) ───── */
  var songEl = null;
  function stopSong() { if (songEl && !songEl.paused) try { songEl.pause(); } catch (e) {} }
  function initSong() {
    var S = LS.song, p = $('#p-song'); if (!S || !p) return;
    var ly = (S.lyrics || []).map(function (b) {
      return '<div class="sg-b' + (b[2] ? ' ch' : '') + '"><b>' + esc(b[0]) + '</b>' + b[1].map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>';
    }).join('');
    p.innerHTML = '<div class="ol-card ol-song"><div class="sg-top"><div class="sg-disc" aria-hidden="true"></div><div><div class="ol-h">«' + esc(S.title) + '»</div>' +
      '<p class="ol-p">آهنگ درس ' + FA(D.n) + ' نگارش پنجم — با آهنگ بخوان و درس را به خاطر بسپار!</p></div></div>' +
      '<audio class="sg-audio" controls preload="none" src="' + esc(S.src) + '"></audio>' +
      '<small class="sg-ai">اجرای ساخته‌شده با هوش مصنوعی (Suno) · متن: حکیمستان</small>' +
      (ly ? '<h3 class="sg-lh">متن آهنگ</h3><div class="sg-ly">' + ly + '</div>' : '') + '</div>';
    songEl = p.querySelector('audio');
    songEl.addEventListener('play', function () { try { lessonPause(); } catch (e) {} stopClip(); HakimEndSongStop(); p.querySelector('.ol-song').classList.add('on'); });
    songEl.addEventListener('pause', function () { p.querySelector('.ol-song').classList.remove('on'); });
  }
  function initGames() { (LS.games || []).forEach(mountGame); }
  function mountGame(g) {
    var p = $('#p-g-' + g.id);
    p.innerHTML = '<div class="ol-card"><div class="ol-h">' + esc(g.title) + '</div>' + (g.intro ? '<p class="ol-p">' + g.intro + '</p>' : '') + '<div class="ol-game"></div><div class="ol-review" hidden></div></div>';
    var api = gameApi(g);
    try { g.mount(p.querySelector('.ol-game'), api); } catch (e) { console.error(e); }
  }
  /* ───── مرور جواب‌های یک بازی (دکمهٔ «📋 مرور جواب‌ها و توضیح‌ها» در پنجرهٔ پایان بازی) ───── */
  function nextTabAfter(id) {
    var vis = TABS.filter(function (t) { return !t.hidden; }), i = vis.map(function (t) { return t.id; }).indexOf(id);
    return i > -1 && i < vis.length - 1 ? vis[i + 1] : null;
  }
  function tabName(t) { return String(t.label || '').replace(/^[^\u0600-\u06FF«]+/, '').trim(); }
  /* «آفرین! درست است.» توضیح نیست: واژه‌های تشویق از آغاز جمله برداشته می‌شوند و اگر چیزی نماند، توضیحی نشان داده نمی‌شود */
  function whyText(t) {
    t = String(t || '').trim();
    var P = '(آفرین|عالی|عالیه|درسته|درست است|درست بود|درست|بله|بارک‌الله|احسنت)';
    if (new RegExp('^(' + P + '[\\s!.،:؛]*)+$').test(t)) return '';
    for (var i = 0; i < 3; i++) t = t.replace(new RegExp('^' + P + '\\s*[!.،:؛]+\\s*'), '').trim();
    return t.length > 6 ? t : '';
  }
  function gameReview(g, list) {
    var p = $('#p-g-' + g.id), box = p && $('.ol-review', p); if (!box) return;
    var ok1 = list.filter(function (r) { return r.first; }).length;
    box.innerHTML = '<div class="rv-h">📋 مرور جواب‌های این بازی</div>' +
      '<p class="rv-sum">' + FA(list.length) + ' پرسش · ' + FA(ok1) + ' تا را بار اول درست زدی' + (ok1 < list.length ? ' · بقیه را با دوباره فکر کردن درست کردی 💪' : ' 🌟') + '</p>' +
      '<ol class="rv-list">' + (function () {
        var prev = null, cnt = {};
        list.forEach(function (r) { var q = String(r.q || ''), c = q.indexOf(': '); if (c > 8) cnt[q.slice(0, c)] = (cnt[q.slice(0, c)] || 0) + 1; });
        return list.map(function (r) {
        /* پرسش مشترک بازی‌های دسته‌بندی («…؟: مورد»)، اگر دست‌کم دو بار آمده باشد، یک بار به‌صورت سرگروه */
        var q = String(r.q || 'پرسش'), cut = q.indexOf(': '), head = '';
        if (cut > 8 && cut < q.length - 2 && cnt[q.slice(0, cut)] > 1) { var pre = q.slice(0, cut); if (pre !== prev) head = '<li class="rv-g">' + esc(pre) + '</li>'; prev = pre; q = q.slice(cut + 2); } else prev = null;
        return head + '<li class="' + (r.first ? 'ok' : 'retry') + '"><div class="rv-q">' + esc(q) + '</div>' +
          '<div class="rv-row"><span class="rv-tag">' + (r.first ? '✅ بار اول درست' : '🔁 بعد از ' + FA(r.tries) + ' بار تلاش') + '</span></div>' +
          (r.correct ? '<div class="rv-row"><b>جواب درست:</b> ' + esc(r.correct) + '</div>' : '') +
          (!r.first && r.wrong.length ? '<div class="rv-row rv-wrong"><b>جواب‌های نادرست تو:</b> ' + r.wrong.map(esc).join('، ') + '</div>' : '') +
          (r.why ? '<div class="rv-row rv-why"><b>💡 توضیح:</b> ' + esc(r.why) + '</div>' : '') + '</li>';
      }).join(''); })() + '</ol>' +
      '<div class="rv-act"><button type="button" class="ol-btn ghost" data-rv-again>🔁 دوباره بازی کن</button>' +
      (function () { var n = nextTabAfter('g-' + g.id); return n ? '<button type="button" class="ol-btn" data-rv-next="' + esc(n.id) + '">' + esc(n.game ? 'بازی بعد: ' + tabName(n) : 'برو به ' + tabName(n)) + ' ←</button>' : ''; })() + '</div>';
    box.hidden = false;
    $('[data-rv-again]', box).onclick = function () { mountGame(g); G.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); };
    var nx = $('[data-rv-next]', box); if (nx) nx.onclick = function () { openTab(nx.getAttribute('data-rv-next')); };
    try { box.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
    try { $('.rv-h', box).setAttribute('tabindex', '-1'); $('.rv-h', box).focus({ preventScroll: true }); } catch (e) {}
  }
  function gameApi(g) {
    var startedAt = Date.now(), log = [], logBy = {};
    function remember(o) {
      var k = String(o.id != null && o.id !== '' ? o.id : o.q || log.length), r = logBy[k];
      if (!r) { r = logBy[k] = { q: o.q, correct: o.correct, tries: 0, first: null, wrong: [], why: '' }; log.push(r); }
      r.tries++;
      if (r.first === null) r.first = !!o.ok;
      if (!o.ok && o.ans != null && String(o.ans) && r.wrong.indexOf(String(o.ans)) < 0 && r.wrong.length < 4) r.wrong.push(String(o.ans));
      if (o.ok) {
        if (o.why) r.why = whyText(o.why);
        else setTimeout(function () { /* توضیحی که خود بازی پس از جواب درست نشان داد */
          var m = $('#p-g-' + g.id + ' .ol-game .ol-msg.ok');
          if (m && !r.why) r.why = whyText(m.textContent);
        }, 0);
      }
    }
    var api = {
      el: el, FA: FA, esc: esc, shuffle: shuffle, kit: KIT, fb: fb, reduced: reduced,
      img: function (f) { return BASE + 'd' + D.nn + '/img/' + f; },
      say: function (m, mood) { try { HC() && HC().say(m, mood); } catch (e) {} },
      answer: function (o) {
        report({ stage: 'بازی: ' + g.title, questionId: g.id + ':' + (o.id || ''), questionText: o.q || '', studentAnswer: o.ans, correctAnswer: o.correct, isCorrect: !!o.ok, attempts: o.attempts || 1 });
        fb(!!o.ok);
        try { remember(o); } catch (e) {}
      },
      /* پایان بازی: stars ۱ تا ۳ */
      done: function (stars, solved, totalN) {
        stars = Math.max(1, Math.min(3, stars | 0));
        var best = Math.max(rec.games[g.id] || 0, stars); rec.games[g.id] = best; persist(); paintTabStars();
        reportStage({ stage: 'بازی: ' + g.title, stageId: g.id, solved: solved == null ? 1 : solved, total: totalN || 1, stars: stars, durationSec: (Date.now() - startedAt) / 1000, startedAt: startedAt });
        startedAt = Date.now();
        var list = log.slice(), nx = nextTabAfter('g-' + g.id); log = []; logBy = {};
        setTimeout(function () { /* توضیح‌هایی که با setTimeout ثبت می‌شوند */
          try {
            G.HakimWorlds && G.HakimWorlds.celebrate({
              title: g.title, stars: stars, word: 'بازی', key: g.id + ':' + Date.now(),
              text: stars === 3 ? 'بی‌اشتباه! آفرین نویسندهٔ کوچک.' : 'آفرین! می‌توانی دوباره بازی کنی تا ستاره‌هایت بیشتر شود.',
              reviewLabel: list.length ? '📋 مرور جواب‌ها و توضیح‌ها' : 'ماندن در همین بازی',
              onReview: list.length ? function () { gameReview(g, list); } : null,
              onNext: nx ? function () { openTab(nx.id); } : null,
              nextLabel: nx ? (nx.game ? 'بازی بعد ←' : 'برو به ' + tabName(nx) + ' ←') : ''
            });
          } catch (e) {}
        }, 30);
        try { HC() && HC().stageDone(g.title, stars === 3); } catch (e) {}
      }
    };
    api.sort = function (root, o) { return sortGame(root, o, api); };
    api.order = function (root, o) { return orderGame(root, o, api); };
    api.blanks = function (root, o) { return blanksGame(root, o, api); };
    api.starsFor = function (mistakes) { return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1; };
    return api;
  }

  /* کشیدن یا «زدن و زدن»: chip ← bin */
  function dragDrop(chip, bins, onDrop, selected) {
    var sx = 0, sy = 0, ghost = null, moved = false, hot = null;
    chip.addEventListener('pointerdown', function (e) {
      if (chip.classList.contains('ok')) return;
      sx = e.clientX; sy = e.clientY; moved = false;
      try { chip.setPointerCapture(e.pointerId); } catch (_) {}
    });
    chip.addEventListener('pointermove', function (e) {
      if (!chip.hasPointerCapture || !chip.hasPointerCapture(e.pointerId)) return;
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
      if (!moved) { moved = true; ghost = chip.cloneNode(true); ghost.classList.add('drag'); ghost.style.width = chip.offsetWidth + 'px'; document.body.appendChild(ghost); chip.style.opacity = '.35'; }
      ghost.style.left = (e.clientX - chip.offsetWidth / 2) + 'px'; ghost.style.top = (e.clientY - 22) + 'px';
      var under = document.elementFromPoint(e.clientX, e.clientY), b = null;
      bins().forEach(function (x) { if (under && x.contains(under)) b = x; });
      if (hot !== b) { if (hot) hot.classList.remove('hot'); hot = b; if (hot) hot.classList.add('hot'); }
    });
    function end(e) {
      if (!moved) return;
      moved = false; chip.style.opacity = ''; if (ghost) { ghost.remove(); ghost = null; }
      if (hot) { hot.classList.remove('hot'); var b = hot; hot = null; onDrop(chip, b); }
      chip.dataset.justDragged = '1'; setTimeout(function () { delete chip.dataset.justDragged; }, 60);
    }
    chip.addEventListener('pointerup', end); chip.addEventListener('pointercancel', end);
    chip.addEventListener('click', function () { if (chip.dataset.justDragged || chip.classList.contains('ok')) return; selected(chip); });
  }

  /* بازی دسته‌بندی: o = { bins:[{k,title}], items:[{t,k,why?}], doneText } */
  function sortGame(root, o, api) {
    var mistakes = 0, sel = null, left = 0;
    function build() {
      mistakes = 0; sel = null;
      root.innerHTML = '<div class="ol-pool" data-pool></div><div class="ol-bins">' + o.bins.map(function (b) {
        return '<div class="ol-bin" tabindex="0" role="button" data-k="' + b.k + '" aria-label="جعبهٔ ' + esc(b.title) + '"><h3>' + esc(b.title) + '</h3><div class="ol-pool"></div></div>';
      }).join('') + '</div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>';
      var pool = root.querySelector('[data-pool]'), msg = root.querySelector('.ol-msg');
      var bins = function () { return $$('.ol-bin', root); };
      var items = shuffle(o.items); left = items.length;
      items.forEach(function (it) {
        var c = el('button', 'ol-chip', pool, esc(it.t)); c.type = 'button'; c._it = it;
        dragDrop(c, bins, drop, function (ch) { if (sel) sel.classList.remove('sel'); sel = sel === ch ? null : ch; if (sel) sel.classList.add('sel'); });
      });
      bins().forEach(function (b) {
        var act = function () { if (sel) { var s = sel; sel.classList.remove('sel'); sel = null; drop(s, b); } };
        b.addEventListener('click', function (e) { if (e.target.closest('.ol-chip')) return; act(); });
        b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      });
      function drop(c, b) {
        var it = c._it, ok = b.dataset.k === it.k;
        api.answer({ id: it.t, q: (o.q || 'دسته‌بندی') + ': ' + it.t, ans: b.querySelector('h3').textContent, correct: o.bins.filter(function (x) { return x.k === it.k; })[0].title, ok: ok, attempts: (c._tries || 0) + 1, why: ok ? it.why : '' });
        if (ok) {
          c.classList.add('ok'); c.disabled = true; b.querySelector('.ol-pool').appendChild(c); left--;
          msg.className = 'ol-msg ok'; msg.textContent = it.why || 'آفرین! درست است.';
          if (!left) { msg.textContent = o.doneText || 'همه را درست گذاشتی!'; if (o.onDone) o.onDone(mistakes); else api.done(api.starsFor(mistakes), o.items.length - Math.min(mistakes, o.items.length), o.items.length); }
        } else {
          mistakes++; c._tries = (c._tries || 0) + 1; c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad');
          msg.className = 'ol-msg no'; msg.textContent = it.hint || 'نه، دوباره فکر کن.';
        }
      }
      root.querySelector('[data-again]').onclick = build;
    }
    build();
  }

  /* بازی ترتیب: o = { steps:[متن به ترتیب درست], q } — به ترتیب روی مرحله‌ها بزن */
  function orderGame(root, o, api) {
    var mistakes = 0, k = 0;
    function build() {
      mistakes = 0; k = 0;
      root.innerHTML = '<ol class="ol-ord" style="padding:0 22px 0 0;margin:0 0 10px;line-height:1.9;font-weight:800"></ol><div class="ol-pool" data-pool style="flex-direction:column;align-items:stretch"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>';
      var pool = root.querySelector('[data-pool]'), list = root.querySelector('.ol-ord'), msg = root.querySelector('.ol-msg');
      shuffle(o.steps.map(function (s, i) { return [s, i]; })).forEach(function (p) {
        var c = el('button', 'ol-chip', pool, esc(p[0])); c.type = 'button'; c.style.textAlign = 'right';
        c.onclick = function () {
          var ok = p[1] === k;
          api.answer({ id: 'step' + (k + 1), q: (o.q || 'ترتیب مراحل') + ' — مرحلهٔ ' + FA(k + 1), ans: p[0], correct: o.steps[k], ok: ok });
          if (ok) {
            el('li', '', list, esc(p[0])); c.remove(); k++;
            msg.className = 'ol-msg ok'; msg.textContent = 'درست! مرحلهٔ ' + FA(k) + '.';
            if (k === o.steps.length) { msg.textContent = o.doneText || 'همهٔ مراحل به ترتیب درست چیده شد!'; if (o.onDone) o.onDone(mistakes); else api.done(api.starsFor(mistakes), o.steps.length, o.steps.length); }
          } else { mistakes++; c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad'); msg.className = 'ol-msg no'; msg.textContent = 'این مرحلهٔ ' + FA(k + 1) + ' نیست؛ دوباره فکر کن.'; }
        };
      });
      root.querySelector('[data-again]').onclick = build;
    }
    build();
  }

  /* جای خالی: o = { text: 'فرفره‌ای که ... [[دیرتر]] ...', extra:['زودتر',...], q } */
  function blanksGame(root, o, api) {
    var mistakes = 0;
    function build() {
      mistakes = 0;
      var answers = [], html = esc(o.text).replace(/\[\[(.+?)\]\]/g, function (_, w) { answers.push(w); return '<button type="button" class="ol-blank" data-i="' + (answers.length - 1) + '" aria-label="جای خالی ' + FA(answers.length) + '">……</button>'; });
      root.innerHTML = '<div class="ol-btext" style="font-size:19px;line-height:2.4;font-weight:800;background:#fff8e1;border:2px solid #f4c84a;border-radius:16px;padding:12px 16px">' + html + '</div>' +
        '<p class="ol-count" style="margin:10px 0 4px">اول یک جای خالی را انتخاب کن، بعد کلمهٔ درست را بزن.</p><div class="ol-pool" data-pool></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>';
      var pool = root.querySelector('[data-pool]'), msg = root.querySelector('.ol-msg'), blanks = $$('.ol-blank', root), cur = null, left = answers.length;
      blanks.forEach(function (b) {
        b.classList.add('ol-blank-live');
        b.onclick = function () { if (b.disabled) return; blanks.forEach(function (x) { x.classList.remove('cur'); }); cur = b; b.classList.add('cur'); };
      });
      function pickFirst() { cur = blanks.filter(function (b) { return !b.disabled; })[0] || null; blanks.forEach(function (x) { x.classList.remove('cur'); }); if (cur) cur.classList.add('cur'); }
      pickFirst();
      var words = []; answers.forEach(function (w) { if (words.indexOf(w) < 0) words.push(w); }); (o.extra || []).forEach(function (w) { if (words.indexOf(w) < 0) words.push(w); });
      shuffle(words).forEach(function (w) {
        var c = el('button', 'ol-chip', pool, esc(w)); c.type = 'button';
        c.onclick = function () {
          if (!cur) { msg.className = 'ol-msg no'; msg.textContent = 'اول یک جای خالی را انتخاب کن.'; return; }
          var i = +cur.dataset.i, ok = answers[i] === w;
          api.answer({ id: 'blank' + (i + 1), q: (o.q || 'کامل کردن جمله') + ' — جای خالی ' + FA(i + 1), ans: w, correct: answers[i], ok: ok });
          if (ok) {
            cur.textContent = w; cur.disabled = true; cur.classList.remove('cur'); cur.classList.add('filled'); left--;
            msg.className = 'ol-msg ok'; msg.textContent = 'آفرین!';
            if (!left) { msg.textContent = o.doneText || 'جمله کامل شد!'; if (o.onDone) o.onDone(mistakes); else api.done(api.starsFor(mistakes), answers.length, answers.length); }
            else pickFirst();
          } else { mistakes++; c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad'); msg.className = 'ol-msg no'; msg.textContent = 'این کلمه این‌جا درست نیست؛ دوباره فکر کن.'; }
        };
      });
      root.querySelector('[data-again]').onclick = build;
    }
    build();
  }

  /* ═════════════════════════ پاسخ‌های امن ═════════════════════════
     مخزن سایت عمومی است؛ پس در درس‌های امن (D.secure) هیچ پاسخی و هیچ «جواب درست» آزمونی در data.js نیست.
     پاسخ هر پرسش و درستیِ هر گزینه فقط از سرور «پاسخ‌های امن» (server/secure-answers/Code.gs، شیت خصوصی آموزگار)
     و فقط با کد شخصی می‌آید: دانش‌آموز اول جواب خودش را می‌نویسد، بعد یک پاسخ می‌گیرد (سقف ساعتی، با گزارش).
     آموزگار (نقش «آموزگار») کلید کامل درس را یک‌جا می‌بیند و چاپ می‌کند. درس ۱ نمونهٔ باز است (بدون کد). */
  var SECURE_API = 'https://script.google.com/macros/s/AKfycby_5uC6YTWSZPMWeNrxc8tveSAVgpzPtuno3L6KN55V01gol1M6x8xB1ZYkZVyZUfx0Zw/exec';
  var SKEY = 'hakim.secure.v1';
  var SEC_ERR = {
    code: 'این کد درست نیست. کد را دوباره از آموزگارت بپرس.', inactive: 'این کد فعلاً غیرفعال است؛ به آموزگارت بگو.',
    expired: 'زمان این کد تمام شده است.', limit: 'در این ساعت به سقف پاسخ‌ها رسیدی. کمی بعد دوباره امتحان کن 🌱',
    attempt: 'اول جواب خودت را بنویس، بعد پاسخ حکیم را ببین.', busy: 'سرور شلوغ است؛ یک دقیقهٔ دیگر امتحان کن.',
    'teacher-only': 'این بخش فقط برای آموزگار است.', offline: 'برای دیدن پاسخ‌ها و دادن آزمون به اینترنت وصل شو.',
    setup: 'سامانهٔ پاسخ‌های امن هنوز راه‌اندازی نشده است؛ به‌زودی فعال می‌شود.', server: 'ارتباط با سرور برقرار نشد؛ دوباره امتحان کن.',
    'not-found': 'پاسخ این پرسش هنوز در بانک پاسخ‌ها نیست.', 'bad-request': 'درخواست نادرست بود.', cancel: '',
    order: 'پله‌ها را به‌ترتیب باز کن؛ اول پلهٔ قبلی را ببین.', same: 'فکر تازه‌ات را بنویس؛ با کمک پلهٔ قبل جوابت را کامل‌تر کن ✏️'
  };
  var ROLE_FA = { student: 'دانش‌آموز', teacher: 'آموزگار', judge: 'داور' };
  var secSeen = {};
  function secApi() { return String(G.HAKIM_SECURE_API || SECURE_API || ''); }
  function secUser() { try { var u = JSON.parse(localStorage.getItem(SKEY) || 'null'); return u && u.code ? u : null; } catch (e) { return null; } }
  function secSave(u) { try { if (u) localStorage.setItem(SKEY, JSON.stringify(u)); else localStorage.removeItem(SKEY); } catch (e) {} secRefresh(); }
  function secErr(e) { return e in SEC_ERR ? SEC_ERR[e] : SEC_ERR.server; }
  function secCall(action, body) {
    return new Promise(function (done) {
      var url = secApi();
      if (!url) return done({ ok: false, error: 'setup' });
      if (navigator.onLine === false || !G.fetch) return done({ ok: false, error: 'offline' });
      var ctl = G.AbortController ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : 0;
      G.fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action, lesson: D.nn }, body || {})), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) { done(j && typeof j === 'object' ? j : { ok: false, error: 'server' }); })
        .catch(function () { done({ ok: false, error: navigator.onLine === false ? 'offline' : 'server' }); })
        .then(function () { clearTimeout(tm); });
    });
  }
  /* درخواست با کد ذخیره‌شده؛ اگر کدی نیست یا باطل شده، پنجرهٔ ورود باز می‌شود. */
  function secAsk(action, body) {
    return secLogin().then(function (u) {
      if (!u) return { ok: false, error: 'cancel' };
      return secCall(action, Object.assign({ code: u.code }, body)).then(function (r) {
        if (!r.ok && /^(code|inactive|expired)$/.test(r.error)) secSave(null);
        return r;
      });
    });
  }
  function secLogin() { var u = secUser(); return u ? Promise.resolve(u) : secDialog(); }
  function secDialog() {
    return new Promise(function (done) {
      if (!secApi()) { secToast(SEC_ERR.setup); return done(null); }
      var back = document.activeElement, ov = el('div', 'sec-ov', document.body);
      ov.innerHTML = '<div class="sec-dlg" role="dialog" aria-modal="true" aria-labelledby="secT"><div class="sec-ic" aria-hidden="true">🔐</div><h2 id="secT">کد شخصی‌ات را بنویس</h2>' +
        '<p>پاسخ‌های حکیم و آزمون امن‌اند و فقط با کدی که آموزگارت به تو داده باز می‌شوند. این کد را به کسی نده.</p>' +
        '<form class="sec-form"><label for="secCode">کد شخصی</label><input id="secCode" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="ABCD-EFGH" required>' +
        '<div class="sec-msg" role="alert"></div><div class="ol-row" style="justify-content:center"><button type="submit" class="ol-btn yel">ورود ←</button><button type="button" class="ol-btn ghost" data-x>انصراف</button></div></form></div>';
      var inp = $('#secCode', ov), msg = $('.sec-msg', ov), btn = $('button[type=submit]', ov), fin = false;
      function close(u) { if (fin) return; fin = true; ov.remove(); document.removeEventListener('keydown', key, true); try { back && back.focus && back.focus(); } catch (e) {} done(u); }
      function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(null); } }
      document.addEventListener('keydown', key, true);
      $('[data-x]', ov).onclick = function () { close(null); };
      ov.addEventListener('click', function (e) { if (e.target === ov) close(null); });
      $('form', ov).onsubmit = function (e) {
        e.preventDefault();
        var code = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (code.length < 8) { msg.textContent = 'کد دست‌کم ۸ حرف و عدد دارد.'; inp.focus(); return; }
        btn.disabled = true; msg.textContent = 'در حال بررسی…';
        secCall('login', { code: code }).then(function (r) {
          btn.disabled = false;
          if (!r.ok) { msg.textContent = secErr(r.error); inp.select(); return; }
          var u = { code: code, name: String(r.name || ''), role: r.role in ROLE_FA ? r.role : 'student' };
          secSave(u); secToast('سلام ' + u.name + '! خوش آمدی 🌟'); close(u);
        });
      };
      setTimeout(function () { inp.focus(); }, 30);
    });
  }
  function secToast(t) {
    if (!t) return;
    var x = el('div', 'sec-toast', document.body); x.setAttribute('role', 'status'); x.textContent = t;
    setTimeout(function () { x.classList.add('on'); }, 20); setTimeout(function () { x.remove(); }, 4200);
  }
  function secBar() { return '<div class="sec-bar" data-secbar></div>'; }
  function secRefresh() {
    var u = secUser();
    $$('[data-secbar]').forEach(function (b) {
      b.innerHTML = u ? '<span>👤 ' + esc(u.name) + ' <small>(' + esc(ROLE_FA[u.role] || '') + ')</small></span><button type="button" class="ol-btn ghost" data-secout>خروج</button>'
        : '<span>🔐 پاسخ‌ها امن‌اند؛ با کد شخصی‌ات وارد شو.</span><button type="button" class="ol-btn" data-secin>ورود با کد</button>';
      var o = $('[data-secout]', b), i = $('[data-secin]', b);
      if (o) o.onclick = function () { secSave(null); secSeen = {}; stSeen = {}; $$('.st-q').forEach(function (q) { stPaint(q.getAttribute('data-st')); }); secToast('از حساب خارج شدی.'); };
      if (i) i.onclick = function () { secDialog(); };
    });
    var k = $('#secKeyRow'); if (k) k.hidden = !(u && u.role === 'teacher');
  }
  function secBox() {
    return '<label class="sec-l">✏️ جواب خودت:<textarea class="sec-try" rows="2" maxlength="300" placeholder="اول جوابت را این‌جا بنویس…"></textarea></label>' +
      '<button type="button" class="bk-reveal sec-go">🔐 دیدن پاسخ حکیم</button><div class="bk-a sec-a" hidden></div><div class="sec-msg" aria-live="polite"></div>';
  }
  function secWire(root) {
    $$('.sec-q', root).forEach(function (box) {
      var id = box.getAttribute('data-sid'), go = $('.sec-go', box), a = $('.sec-a', box), msg = $('.sec-msg', box), ta = $('.sec-try', box);
      function show(t) { a.textContent = t; a.hidden = false; if (go) go.remove(); msg.textContent = ''; }
      if (secSeen[id]) { show(secSeen[id].a); ta.value = secSeen[id].t || ''; return; }
      go.onclick = function () {
        var u = secUser(), t = ta.value.trim();
        if ((!u || u.role === 'student') && t.replace(/\s/g, '').length < 2) { msg.textContent = SEC_ERR.attempt; ta.focus(); return; }
        go.disabled = true; msg.textContent = 'در حال گرفتن پاسخ…';
        secAsk('answer', { id: id, attempt: t }).then(function (r) {
          go.disabled = false;
          if (!r.ok) { msg.textContent = secErr(r.error); return; }
          secSeen[id] = { a: String(r.answer || ''), t: t }; show(secSeen[id].a); chime();
        });
      };
    });
  }
  /* کلید کامل درس برای آموزگار — نمایش و چاپ (فقط نقش «آموزگار»، از سرور) */
  function secKey() {
    var host = $('#secKey'), u = secUser();
    host.innerHTML = '<p class="ol-count">در حال گرفتن کلید درس…</p>';
    secAsk('lessonAll', {}).then(function (r) {
      if (!r.ok) { host.innerHTML = '<p class="ol-msg no">' + esc(secErr(r.error)) + '</p>'; return; }
      var hd = 'کلید پاسخ آموزگار — درس ' + FA(D.n) + ': ' + D.title + ' (صفحه‌های ' + D.pages + ')', stl = r.steps || [];
      var html = '<div class="sec-keyhead"><b>' + esc(hd) + '</b><span>ویژهٔ ' + esc((u && u.name) || 'آموزگار') + ' — محرمانه؛ در اختیار دانش‌آموزان قرار نگیرد</span></div>' +
        (stl.length ? '<h3 class="bk-h">🪜 پله‌پله تا پاسخ — همهٔ پرسش‌های کتاب</h3><ol class="sec-keylist st-keylist">' + stl.map(function (x) {
          return '<li><div class="q"><span class="sec-pg">صفحهٔ ' + esc(x.page) + '</span> <small>' + esc(x.sec) + (x.n ? ' › ' + esc(x.n) : '') + '</small><br>' + esc(x.q) + '</div>' +
            (x.steps || []).map(function (t, k) { return '<div class="st-k st-k' + (k + 1) + '"><b>' + STEP_META[k][0] + ' ' + STEP_META[k][1] + ':</b> ' + esc(t) + '</div>'; }).join('') + '</li>';
        }).join('') + '</ol>' : '') +
        (stl.length ? '' : '<h3 class="bk-h">پرسش‌های کتاب</h3><ol class="sec-keylist">' + (r.answers || []).map(function (x) {
          return '<li><div class="q">' + (x.page ? '<span class="sec-pg">صفحهٔ ' + esc(x.page) + '</span> ' : '') + esc(x.q.replace(/^\s*صفحهٔ\s*[۰-۹]+\s*:\s*/, '')) + '</div><div class="a">' + esc(x.a) + '</div></li>';
        }).join('') + '</ol>') + '<h3 class="bk-h">آزمون پایانی</h3><ol class="sec-keylist">' + (r.quiz || []).map(function (x) {
          return '<li><div class="q">' + esc(x.q) + '</div><div class="a">✔ ' + esc(x.correct) + (x.explain ? ' — ' + esc(x.explain) : '') + '</div></li>';
        }).join('') + '</ol>';
      host.innerHTML = '<div class="ol-row no-print" style="justify-content:center;margin:8px 0"><button type="button" class="ol-btn green" id="secPrintBtn">🖨️ چاپ کلید</button><button type="button" class="ol-btn ghost" id="secHide">بستن</button></div><div class="sec-key">' + html + '</div>';
      $('#secHide').onclick = function () { host.innerHTML = ''; };
      $('#secPrintBtn').onclick = function () {
        var pr = el('div', 'sec-print', document.body); pr.id = 'secPrint'; pr.innerHTML = html;
        document.body.classList.add('sec-printing');
        var end = function () { document.body.classList.remove('sec-printing'); pr.remove(); G.removeEventListener('afterprint', end); };
        G.addEventListener('afterprint', end); G.print(); setTimeout(end, 60000);
      };
    });
  }

  /* ═════════════════════════ پله‌پله تا پاسخ ═════════════════════════
     dNN/steps.js فقط نشانی و متن پرسش‌ها را دارد: OLOOM.steps([{ id:'s-…', p:'۳۶', k, sec, n, q, ref:['b-…'] }]).
     هر پرسش ۴ پله دارد (راهنمایی ۱ ← راهنمایی ۲ ← پاسخ کوتاه ← پاسخ کامل) که هر کدام جدا از سرور می‌آید (کار «step»)؛
     پیش از هر پله دانش‌آموز باید فکر تازهٔ خودش را بنویسد و سرور هم ترتیب پله‌ها را نگه می‌دارد.
     هر پرسش نشانی دقیق (کتاب › درس › صفحه › بخش › شماره)، دکمهٔ «📖 صفحهٔ کتاب» و پیوند مستقیم (#q=s-…) دارد.
     نمونهٔ باز (فقط درس ۱، بدون D.secure): هر پرسش x:[راهنمایی ۱، راهنمایی ۲، پاسخ کوتاه، پاسخ کامل] را خودش دارد؛
     همان پله‌ها و همان «اول فکر خودت را بنویس»، امّا بی‌کد و بی‌سرور (ST_OPEN). درس‌های امن هرگز x ندارند و اگر داشته باشند، نادیده گرفته می‌شود. */
  var STEPS = null, STEPMAP = {}, stSeen = {}, stFilter = { pg: '', q: '' }, ST_OPEN = false;
  var STEP_META = [['💡', 'راهنمایی ۱'], ['🔦', 'راهنمایی ۲'], ['✅', 'پاسخ کوتاه'], ['🏁', 'پاسخ کامل']];
  function stepsReg(list) { STEPS = Array.isArray(list) ? list.filter(function (x) { return x && /^s-[0-9a-f]{8}$/.test(x.id); }) : null; }
  function stIndex() {
    STEPMAP = {};
    ST_OPEN = !!(STEPS && STEPS.length && !D.secure && STEPS.every(function (it) { return Array.isArray(it.x) && it.x.length === 4 && it.x.every(function (t) { return typeof t === 'string' && t.trim(); }); }));
    if (!STEPS || !STEPS.length || !(D.secure || ST_OPEN)) { STEPS = null; ST_OPEN = false; return; }
    if (D.secure) STEPS.forEach(function (it) { delete it.x; });
    STEPS.forEach(function (it) { (it.ref || []).forEach(function (r) { (STEPMAP[r] = STEPMAP[r] || []).push(it); }); });
  }
  function stItem(id) { return STEPS ? STEPS.filter(function (x) { return x.id === id; })[0] : null; }
  function stPages(it) { return String(it.p || '').match(/[۰-۹0-9]+/g) || []; }
  function stAddr(it) {
    return '<nav class="st-addr" aria-label="نشانی پرسش"><span>نگارش پنجم</span><i aria-hidden="true">›</i><span>درس ' + FA(D.n) + '</span><i aria-hidden="true">›</i><span class="pg">صفحهٔ ' + esc(it.p) + '</span><i aria-hidden="true">›</i><span>' + esc(it.sec) + '</span>' + (it.n ? '<i aria-hidden="true">›</i><span>' + (/^[۰-۹0-9]+$/.test(it.n) ? 'پرسش ' : '') + esc(it.n) + '</span>' : '') + '</nav>';
  }
  function stBox(it, o) {
    o = o || {};
    return '<div class="st-q" data-st="' + esc(it.id) + '"' + (o.list ? ' id="q-' + esc(it.id) + '" tabindex="-1"' : '') + '>' +
      (o.list ? stAddr(it) : '') + (o.showQ ? '<div class="st-qq">' + (o.list ? '🤔 ' : '') + esc(it.q) + '</div>' : '') +
      '<ol class="st-stairs" aria-label="پله‌ها">' + STEP_META.map(function (m, k) { return '<li class="s' + (k + 1) + '"><span aria-hidden="true">' + m[0] + '</span>' + m[1] + '</li>'; }).join('') + '</ol>' +
      '<div class="st-open"></div>' +
      '<div class="st-ask"><label class="st-l"><span class="st-lt">✏️ اول فکر خودت را بنویس:</span><textarea class="st-try" rows="2" maxlength="300"></textarea></label>' +
      '<button type="button" class="st-go"></button></div><div class="st-msg" aria-live="polite"></div>' +
      (o.list ? '<div class="st-tools">' + (D.book || BOOK ? '<button type="button" class="ol-btn ghost st-book">📖 صفحهٔ کتاب</button>' : '') + '<button type="button" class="ol-btn ghost st-link">🔗 پیوند این پرسش</button></div>' : '') + '</div>';
  }
  /* همهٔ نمونه‌های یک پرسش (در صفحهٔ کتاب و در زبانهٔ پاسخ‌ها) با هم به‌روز می‌شوند */
  function stPaint(id) {
    var st = stSeen[id] || { open: [] }, n = st.open.length;
    $$('.st-q[data-st="' + id + '"]').forEach(function (box) {
      $$('.st-stairs li', box).forEach(function (li, k) { li.classList.toggle('on', k < n); li.classList.toggle('next', k === n); });
      $('.st-open', box).innerHTML = st.open.map(function (x, k) {
        return '<div class="st-step st-k' + (k + 1) + '">' + (x.t ? '<div class="st-mine"><b>✏️ فکر تو:</b> ' + esc(x.t) + '</div>' : '') + '<div class="st-tx"><b>' + STEP_META[k][0] + ' ' + STEP_META[k][1] + ':</b> ' + esc(x.x) + '</div></div>';
      }).join('') + (n >= 4 ? '<div class="st-done">🏁 همهٔ پله‌ها باز شد. حالا پاسخ کامل را با جواب‌های خودت مقایسه کن: کجا درست فکر کرده بودی و کجا را باید درست کنی؟ بعد آن را در کتابت بنویس.</div>' : '');
      $('.st-ask', box).hidden = n >= 4;
      var go = $('.st-go', box), lt = $('.st-lt', box), ta = $('.st-try', box);
      if (n < 4) {
        go.textContent = '🪜 پلهٔ ' + FA(n + 1) + ': دیدن ' + STEP_META[n][1];
        lt.textContent = n ? '✏️ با کمک ' + STEP_META[n - 1][1] + '، فکر تازه‌ات را بنویس:' : '✏️ اول فکر خودت را بنویس:';
        ta.placeholder = n ? 'جوابت را کامل‌تر یا درست‌تر بنویس…' : 'هر چه به ذهنت می‌رسد، با جملهٔ خودت بنویس…';
      }
    });
  }
  function stWire(root) {
    $$('.st-q', root).forEach(function (box) {
      if (box._st) return; box._st = 1;
      var id = box.getAttribute('data-st'), go = $('.st-go', box), ta = $('.st-try', box), msg = $('.st-msg', box);
      go.onclick = function () {
        var u = secUser(), t = ta.value.trim(), st = stSeen[id] || { open: [] }, n = st.open.length, kid = !u || u.role === 'student';
        if (n >= 4) return;
        if (kid && t.replace(/\s/g, '').length < 2) { msg.textContent = n ? SEC_ERR.same : SEC_ERR.attempt.replace('پاسخ حکیم', 'راهنمایی'); ta.focus(); return; }
        if (kid && n && st.open[n - 1].t && t.replace(/\s+/g, ' ') === st.open[n - 1].t.replace(/\s+/g, ' ')) { msg.textContent = SEC_ERR.same; ta.focus(); return; }
        go.disabled = true; msg.textContent = ST_OPEN ? '' : 'در حال گرفتن پله…';
        var it = stItem(id);
        (ST_OPEN ? Promise.resolve({ ok: true, text: it.x[n] }) : secAsk('step', { id: id, step: n + 1, attempt: t })).then(function (r) {
          go.disabled = false;
          if (!r.ok) { msg.textContent = r.error === 'limit' ? 'در این ساعت به سقف پله‌ها رسیدی. کمی بعد دوباره امتحان کن 🌱' : r.error === 'bad-request' ? 'سرور پاسخ‌ها هنوز نسخهٔ تازه (۱.۲) را ندارد؛ به آموزگارت بگو 🛠️' : r.error === 'not-found' ? 'پله‌های این پرسش هنوز در بانک نیست.' : secErr(r.error); return; }
          st.open.push({ t: t, x: String(r.text || '') }); stSeen[id] = st;
          $$('.st-q[data-st="' + id + '"] .st-try').forEach(function (x) { x.value = ''; });
          $$('.st-q[data-st="' + id + '"] .st-msg').forEach(function (x) { x.textContent = ''; });
          stPaint(id); chime();
          var last = $$('.st-step', box).pop(); if (last && last.scrollIntoView) try { last.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
        });
      };
      var bk = $('.st-book', box); if (bk) bk.onclick = function () { stBook(id); };
      var ln = $('.st-link', box); if (ln) ln.onclick = function () { stCopy(id); };
      stPaint(id);
    });
  }
  function stFlash(n) { if (!n) return; n.classList.remove('hl'); void n.offsetWidth; n.classList.add('hl'); setTimeout(function () { n.classList.remove('hl'); }, 2600); }
  /* 📖 رفتن به همان صفحهٔ کتاب و همان پرسش */
  function stBook(id) {
    var it = stItem(id); if (!it || !PG.length) return;
    var pgs = stPages(it), idx = -1;
    PG.forEach(function (s, i) { if (idx < 0 && pgs.indexOf(String(s.page)) >= 0) idx = i; });
    if (idx < 0) return;
    openTab(BOOK ? 'lesson' : 'book'); bookGo(idx, true);
    setTimeout(function () {
      var q = $('#bkPage .st-q[data-st="' + id + '"]'), host = q && (q.closest ? q.closest('.bk-q, .bk-box') : q) || q;
      if (host) { try { host.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {} stFlash(host); }
    }, 350);
  }
  function stUrl(id) { return String(location.href).split('#')[0] + '#q=' + id; }
  function stCopy(id) {
    var url = stUrl(id), ok = function () { secToast('🔗 پیوند این پرسش کپی شد؛ هر جا بفرستی، همین پرسش باز می‌شود.'); };
    try { history.replaceState(null, '', '#q=' + id); } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { secToast('پیوند در نوار نشانی مرورگر است؛ از همان‌جا کپی‌اش کن.'); });
    else secToast('پیوند در نوار نشانی مرورگر است؛ از همان‌جا کپی‌اش کن.');
  }
  /* #q=s-xxxxxxxx ← زبانهٔ پاسخ‌ها، همان پرسش */
  function stHash() {
    var m = /^#q=(s-[0-9a-f]{8})$/.exec(String(location.hash || ''));
    if (!m || !stItem(m[1])) return false;
    stFilter = { pg: '', q: '' }; stApply();
    openTab('ans');
    var n = document.getElementById('q-' + m[1]);
    if (n) setTimeout(function () { try { n.scrollIntoView({ block: 'center' }); n.focus({ preventScroll: true }); } catch (e) {} stFlash(n); }, 60);
    return true;
  }
  function stNorm(x) { return String(x || '').replace(/[\u200c\u064b-\u0652]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim(); }
  function stApply() {
    var host = $('#stList'); if (!host) return;
    var q = stNorm(stFilter.q), shown = 0;
    $$('.st-q', host).forEach(function (box) {
      var it = stItem(box.getAttribute('data-st')), ok = (!stFilter.pg || stPages(it).indexOf(stFilter.pg) >= 0) && (!q || stNorm(it.q + ' ' + it.sec + ' ' + it.p).indexOf(q) >= 0);
      box.hidden = !ok; if (ok) shown++;
    });
    $$('.st-page', host).forEach(function (sec) { sec.hidden = !$$('.st-q', sec).some(function (b) { return !b.hidden; }); });
    $$('.st-chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-pg') === stFilter.pg)); });
    var inp = $('#stSearch'); if (inp && inp.value !== stFilter.q) inp.value = stFilter.q;
    var c = $('#stCount'); if (c) c.textContent = shown ? FA(shown) + ' پرسش' + (shown < STEPS.length ? ' از ' + FA(STEPS.length) : '') : 'پرسشی پیدا نشد؛ کلمهٔ دیگری بنویس یا «همه» را بزن.';
  }
  function stAnswers(p) {
    var pages = [], byPg = {};
    STEPS.forEach(function (it) { var k = stPages(it)[0] || '؟'; if (!byPg[k]) { byPg[k] = []; pages.push(k); } byPg[k].push(it); });
    var allPg = []; STEPS.forEach(function (it) { stPages(it).forEach(function (x) { if (allPg.indexOf(x) < 0) allPg.push(x); }); });
    p.innerHTML = '<div class="ol-card st-card"><div class="ol-h">🪜 پله‌پله تا پاسخ — پرسش‌های کتاب (صفحه‌های ' + esc(D.pages) + ')</div>' + (ST_OPEN ? '' : secBar()) +
      '<div class="st-how"><p class="ol-p">برای هر پرسش، پله‌پله بالا برو: پیش از هر پله فکر خودت را بنویس، بعد پلهٔ بعد را باز کن. ' + (ST_OPEN ? 'این درس نمونهٔ باز است؛ پله‌ها بدون کد و بدون اینترنت باز می‌شوند.' : 'هر پله جدا و فقط با کد شخصی‌ات از سرور امن می‌آید.') + '</p>' +
      '<ol class="st-stairs st-legend" aria-label="چهار پله">' + STEP_META.map(function (m, k) { return '<li class="s' + (k + 1) + ' on"><span aria-hidden="true">' + m[0] + '</span>' + m[1] + '</li>'; }).join('') + '</ol></div>' +
      '<div class="st-bar"><div class="st-chips" role="group" aria-label="صفحهٔ کتاب"><button type="button" class="st-chip" data-pg="" aria-pressed="true">همه</button>' +
      allPg.map(function (x) { return '<button type="button" class="st-chip" data-pg="' + esc(x) + '" aria-pressed="false" aria-label="صفحهٔ ' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<input type="search" id="stSearch" class="st-search" placeholder="🔍 جست‌وجو در پرسش‌ها…" aria-label="جست‌وجو در پرسش‌های کتاب"></div>' +
      '<p class="st-count" id="stCount" aria-live="polite"></p><div id="stList">' +
      pages.map(function (k) { return '<section class="st-page" data-pg="' + esc(k) + '"><h3 class="st-ph">📄 صفحهٔ ' + esc(k) + '</h3>' + byPg[k].map(function (it) { return stBox(it, { list: true, showQ: true }); }).join('') + '</section>'; }).join('') + '</div>' +
      (ST_OPEN ? '</div>' : '<div class="ol-center" id="secKeyRow" hidden style="margin-top:10px"><button type="button" class="ol-btn ghost" id="secKeyBtn">🗝️ کلید کامل درس (ویژهٔ آموزگار)</button> <a class="ol-btn ghost" href="../panels/codes.html">🔑 مدیریت کدهای دانش‌آموزان</a></div><div id="secKey"></div></div>');
    stWire($('#stList'));
    $$('.st-chip', p).forEach(function (c) { c.onclick = function () { stFilter.pg = c.getAttribute('data-pg'); stApply(); }; });
    $('#stSearch').addEventListener('input', function () { stFilter.q = this.value; stApply(); });
    if (!ST_OPEN) { $('#secKeyBtn').onclick = secKey; secRefresh(); }
    stApply();
  }

  /* ═════════════════════════ پاسخ‌ها ═════════════════════════ */
  function initAnswers() {
    var p = $('#p-ans');
    if (STEPS) { stAnswers(p); return; }
    if (D.secure) {
      p.innerHTML = '<div class="ol-card"><div class="ol-h">✍ پاسخ پرسش‌های کتاب (صفحه‌های ' + esc(D.pages) + ')</div>' + secBar() +
        '<p class="ol-p">اول جواب خودت را بنویس، بعد روی «دیدن پاسخ حکیم» بزن و با جواب خودت مقایسه کن. پاسخ‌ها روی سرور امن‌اند و فقط با کد شخصی و اینترنت باز می‌شوند.</p><div id="olAns"></div>' +
        '<div class="ol-center" id="secKeyRow" hidden style="margin-top:10px"><button type="button" class="ol-btn ghost" id="secKeyBtn">🗝️ کلید کامل درس (ویژهٔ آموزگار)</button> <a class="ol-btn ghost" href="../panels/codes.html">🔑 مدیریت کدهای دانش‌آموزان</a></div><div id="secKey"></div></div>';
      var sl = $('#olAns');
      D.answers.forEach(function (qa, i) {
        var d = el('div', 'ol-ans sec-q', sl); d.setAttribute('data-sid', qa[1]);
        d.innerHTML = '<div class="q"><b>' + FA(i + 1) + '</b><span></span></div>' + secBox().replace('bk-a sec-a', 'a sec-a');
        d.querySelector('.q span').textContent = qa[0];
      });
      secWire(sl); $('#secKeyBtn').onclick = secKey; secRefresh();
      return;
    }
    p.innerHTML = '<div class="ol-card"><div class="ol-h">✍ پاسخ پرسش‌های کتاب (صفحه‌های ' + esc(D.pages) + ')</div><p class="ol-p">اول خودت فکر کن و جواب بده، بعد روی «پاسخ را ببین» بزن و در کتابت بنویس.</p><div id="olAns"></div><div class="ol-center" style="margin-top:10px"><button type="button" class="ol-btn ghost" id="olAnsAll">همهٔ پاسخ‌ها را نشان بده</button></div></div>';
    var al = $('#olAns');
    D.answers.forEach(function (qa, i) {
      var d = el('div', 'ol-ans', al);
      d.innerHTML = '<div class="q"><b>' + FA(i + 1) + '</b><span></span></div><button type="button">پاسخ را ببین</button><div class="a" hidden></div>';
      d.querySelector('.q span').textContent = qa[0]; d.querySelector('.a').textContent = qa[1];
      d.querySelector('button').onclick = function () { d.querySelector('.a').hidden = false; this.remove(); };
    });
    $('#olAnsAll').onclick = function () { $$('.ol-ans', al).forEach(function (d) { d.querySelector('.a').hidden = false; var b = d.querySelector('button'); if (b) b.remove(); }); this.remove(); };
  }

  /* ═════════════════════════ آزمون پایانی ═════════════════════════ */
  var qbox, order = [], qi = 0, qres = [], qStarted = 0, lastResult = null, QL = [];

  /* ── سؤال‌های آموزگار از پنل معلم (tpGetQuestions، game_id = negaresh5-dNN) ──
     آموزگار در پنل معلم ← «سؤال‌ها» برای هر درس یا ایستگاه فصل سؤال چندگزینه‌ای یا درست/نادرست می‌گذارد؛
     همین‌جا گرفته می‌شود و با برچسب «سؤال آموزگار» به آزمون پایانی یا آزمون جامع فصل اضافه می‌شود (حداکثر ۱۰ سؤال).
     نسخهٔ آخر روی دستگاه می‌ماند تا بدون اینترنت هم همان سؤال‌ها بیاید. */
  var TQ = [], TQ_MAX = 10;
  var TQ_API = 'https://script.google.com/macros/s/AKfycbztmPYCnyvlIpAlwC68yp6mLbUHbGKy6TA0875h_RK3CIN9h1lG5Uk_vrG28P1LbYgE/exec';
  function tqKey() { return 'hakim.negaresh5.film.tq.' + GAME_ID; }
  function tqList(v) { if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = v.split(/\n|\|/); } } return Array.isArray(v) ? v : []; }
  function tqText(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 300); }
  function tqNorm(raw, k) {
    if (!raw || typeof raw !== 'object') return null;
    var type = String(raw.type || 'mcq').toLowerCase(), text = tqText(raw.text || raw.question || raw.prompt);
    if (!text) return null;
    var ans = raw.answer !== undefined ? raw.answer : raw.correct !== undefined ? raw.correct : raw.correctIndex;
    var id = 'teacher:' + tqText(raw.id || (k + 1)).slice(0, 40), opts, ci;
    if (type === 'tf') {
      var yes = typeof ans === 'boolean' ? ans : ['true', '1', 'درست', 'صحیح', 'بله', 'yes'].indexOf(String(ans).trim().toLowerCase()) >= 0;
      return [text, yes ? ['درست', 'نادرست'] : ['نادرست', 'درست'], tqText(raw.explanation), id, 1];
    }
    if (type !== 'mcq') return null;
    opts = tqList(raw.options || raw.choices).map(tqText);
    if (typeof ans === 'number' || /^\d+$/.test(String(ans).trim())) ci = Number(ans);
    else ci = opts.indexOf(tqText(ans));
    if (ci < 0 || ci >= opts.length || !opts[ci]) return null;
    var right = opts[ci], wrong = opts.filter(function (o, j) { return o && j !== ci && o !== right; });
    wrong = wrong.filter(function (o, j) { return wrong.indexOf(o) === j; });
    if (!wrong.length) return null;
    return [text, [right].concat(wrong), tqText(raw.explanation), id, 1];
  }
  function tqApply(list) {
    var seen = {}, own = {};
    D.quiz.forEach(function (q) { own[q[0]] = 1; });
    TQ = (Array.isArray(list) ? list : []).map(tqNorm).filter(function (q) { if (!q || own[q[0]] || seen[q[0]]) return false; seen[q[0]] = 1; return true; }).slice(0, TQ_MAX);
  }
  function loadTeacherQs() {
    try { tqApply(JSON.parse(localStorage.getItem(tqKey()) || '[]')); } catch (e) { TQ = []; }
    if (!G.fetch || navigator.onLine === false) return;
    var ctl = G.AbortController ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 9000) : 0;
    G.fetch(TQ_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'tpGetQuestions', gameId: GAME_ID }), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || res.ok !== true || !Array.isArray(res.questions)) return;
        var raw = res.questions.filter(function (q) { return q && typeof q === 'object'; }).slice(0, 40);
        try { localStorage.setItem(tqKey(), JSON.stringify(raw)); } catch (e) {}
        var before = TQ.length; tqApply(raw);
        if ((TQ.length || before) && qbox && !order.length && !lastResult) qIntro();
      })
      .catch(function () {})
      .then(function () { clearTimeout(tm); });
  }
  function initQuiz() {
    $('#p-quiz').innerHTML = '<div class="ol-card" id="olQuiz"></div>';
    qbox = $('#olQuiz'); qIntro();
    try {
      G.HakimStudent && G.HakimStudent.onChange(function (name) {
        if (!name) return;
        try { HC() && HC().setName(name); } catch (e) {}
        if (document.body.classList.contains('negaresh-cert-open')) renderCert($('#p-cert'));
        var inlineCert = $('#olQCertBox');
        if (inlineCert && rec.quiz) renderCert(inlineCert, true);
        if ((!order.length || qi >= order.length) && !lastResult) qIntro();
      });
    } catch (e) {}
  }
  function qIntro() {
    var n = kidName(), best = rec.quiz;
    qbox.innerHTML = '<div class="ol-qin"><div class="ic ch-anim' + (D.chapterId ? ' ch-anim-' + D.chapterId : '') + '" aria-hidden="true">🏆</div><div class="ol-h">' + (D.chapterEnd ? 'آزمون جامع پایان فصل ' + FA(D.chapterInfo && D.chapterInfo.number || D.chapterNumber || '') + ': ' + esc(D.chapterInfo && D.chapterInfo.name || D.title) : 'آزمون پایانی درس ' + FA(D.n) + ': ' + esc(D.title)) + '</div>' +
      '<p class="ol-p">' + FA(D.quiz.length + TQ.length) + (D.chapterEnd ? ' سؤال از درس‌های فصل' : ' سؤال از همهٔ صفحه‌های درس') + (TQ.length ? ' (همراه ' + FA(TQ.length) + ' سؤال از آموزگارت)' : '') + '. اگر جوابی اشتباه بود، دوباره امتحان کن؛ امّا فقط جواب‌های بار اول امتیاز دارند. در پایان، گواهی‌نامه‌ات ساخته می‌شود و نتیجه روی همین دستگاه ذخیره می‌ماند.</p>' +
      (n ? '<div class="ol-name">👤 ' + esc(n) + ' <button type="button" class="ol-btn ghost" id="olEditName" style="min-height:34px;padding:4px 10px;font-size:13px">تغییر نام</button></div>' : '<p class="ol-msg no" style="font-size:15px">پیش از شروع، نام و نام خانوادگی‌ات را ثبت کن.</p>') +
      (D.secure ? secBar() + '<p class="ol-count">🔐 جواب‌ها روی سرور امن بررسی می‌شود؛ برای آزمون، کد شخصی و اینترنت لازم است.</p>' : '') +
      (best ? '<p class="ol-count">بهترین نتیجهٔ تو تا حالا: ' + FA(best.best) + ' از ' + FA(best.tot) + '</p>' : '') +
      '<div class="ol-row" style="justify-content:center"><button type="button" class="ol-btn yel big" id="olQStart">شروع آزمون ←</button>' + (best ? '<button type="button" class="ol-btn ghost" id="olQCert">📜 گواهی‌نامه‌ام</button>' : '') + '</div></div>';
    var en = $('#olEditName'); if (en) en.onclick = function () { G.HakimStudent && G.HakimStudent.edit({ returnFocus: en }); };
    var qc = $('#olQCert'); if (qc) qc.onclick = function () { openTab('cert'); };
    if (D.secure) secRefresh();
    var go = function () { if (!D.secure) return qStart(); secLogin().then(function (u) { if (u) qStart(); }); };
    $('#olQStart').onclick = function () {
      if (G.HakimStudent && !G.HakimStudent.has()) { G.HakimStudent.require(function () { go(); }); return; }
      go();
    };
  }
  /* صدای آزمون: هر سؤال با گزینه‌هایش خوانده می‌شود؛ توضیح پس از پاسخ خوانده می‌شود */
  var QMAP = null, QMAPp = null;
  function quizMap() {
    if (!QMAPp) QMAPp = fetch(BASE + 'quiz-audio/map.json').then(function (r) { return r.json(); })
      .then(function (m) { QMAP = m; }).catch(function () { QMAP = {}; });
    return QMAPp;
  }
  function quizEntry(q) {
    if (!QMAP || !D || !D.nn) return null;
    var list = QMAP[D.nn] || [];
    for (var i = 0; i < list.length; i++) if (list[i].q === q[0]) return list[i];
    return null;
  }
  function playSeq(urls) {
    stopClip(); var i = 0;
    (function next() {
      if (i >= urls.length) return;
      var a = getA(BASE + urls[i++]); clip = a; a.currentTime = 0;
      a.onended = next;
      try { var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    })();
  }
  function quizSpeak(q) { var e = quizEntry(q); if (e && sfxOn) playSeq([e.ask]); }
  function quizSay(ok, q) {
    var e = quizEntry(q);
    if (!e || !sfxOn) return fb(ok);
    playSeq(ok ? ['quiz-audio/phrase-ok.mp3', e.why] : ['quiz-audio/phrase-no.mp3']);
  }
  function qStart() {
    QL = D.quiz.concat(TQ); order = shuffle(QL.map(function (_, i) { return i; })); qi = 0; qres = []; qStarted = Date.now(); lastResult = null;
    try { HC() && HC().setName(kidName()); HC() && HC().taskStart(); } catch (e) {}
    quizMap().then(function () { qShow(); });
  }
  function qShow() {
    stopClip();
    if (qi >= order.length) return qEnd();
    var q = QL[order[qi]], tries = 0, picked = [];
    var bar = '<div class="ol-qbar" aria-hidden="true">' + order.map(function (_, k) { return '<i class="' + (k < qi ? (qres[k] ? 'ok' : 'no') : k === qi ? 'cur' : '') + '"></i>'; }).join('') + '</div>';
    qbox.innerHTML = bar + '<div class="ol-count">سؤال ' + FA(qi + 1) + ' از ' + FA(order.length) + (q[4] ? ' <span class="ol-tq">👩‍🏫 سؤال آموزگار</span>' : '') + '</div><div class="ol-q" id="olQText" tabindex="-1">' + esc(q[0]) + '</div><div class="ol-opts" role="group" aria-labelledby="olQText"></div><div class="ol-msg" id="olQMsg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn" id="olQNext" hidden>سؤال بعد ←</button></div>';
    var bx = $('.ol-opts', qbox), done = false;
    quizSpeak(q);
    var secure = D.secure && !q[4], busy = false;
    shuffle(q[1].map(function (o, k) { return [o, !secure && k === 0]; })).forEach(function (o) {
      var b = el('button', 'ol-opt', bx); b.type = 'button'; b.textContent = o[0];
      b.onclick = function () {
        if (done || busy || b.classList.contains('no')) return;
        if (secure) {
          /* درستیِ گزینه فقط روی سرور معلوم است (data.js جواب درست را ندارد) */
          busy = true; b.classList.add('wait'); $('#olQMsg').textContent = 'در حال بررسی…'; $('#olQMsg').className = 'ol-msg';
          secAsk('quiz', { id: q[2], choice: o[0] }).then(function (r) {
            busy = false; b.classList.remove('wait');
            if (!r.ok) { $('#olQMsg').textContent = secErr(r.error); $('#olQMsg').className = 'ol-msg no'; return; }
            judge(r.correct === true, r.answer);
          });
          return;
        }
        judge(o[1], q[1][0]);
      };
      function judge(right, correctText) {
        picked.push(o[0]);
        if (right) {
          done = true; b.classList.add('ok'); qres[qi] = tries === 0;
          $('#olQMsg').textContent = 'آفرین! درست گفتی.' + (q[4] && q[2] ? ' ' + q[2] : q[3] ? ' ' + q[3] : ''); $('#olQMsg').className = 'ol-msg ok'; quizSay(true, q);
          report({ stage: 'آزمون پایانی', questionId: q[4] ? q[3] : secure ? q[2] : 'quiz:' + (order[qi] + 1), questionNum: qi + 1, questionText: q[0], studentAnswer: picked.join(' ← '), correctAnswer: correctText || o[0], isCorrect: tries === 0, attempts: tries + 1 });
          try { HC() && HC().answer(tries === 0); } catch (e) {}
          var nx = $('#olQNext'); nx.hidden = false; nx.focus();
        } else { tries++; b.classList.add('no'); $('#olQMsg').textContent = 'نه، دوباره فکر کن.'; $('#olQMsg').className = 'ol-msg no'; quizSay(false, q); }
      }
    });
    $('#olQNext').onclick = function () { qi++; qShow(); var qt = $('#olQText'); if (qt) qt.focus({ preventScroll: true }); };
  }
  function starsOf(n, tot) { var r = n / tot; return r >= .9 ? 3 : r >= .7 ? 2 : 1; }
  function qEnd() {
    var n = qres.filter(Boolean).length, tot = order.length, stars = starsOf(n, tot);
    var prev = rec.quiz || { best: 0, tot: tot, tries: 0 };
    rec.quiz = { best: Math.max(prev.best || 0, n), tot: tot, last: n, tries: (prev.tries || 0) + 1, date: Date.now(), name: kidName() };
    if (n >= (prev.best || 0)) rec.quiz.res = qres.slice();
    persist();
    lastResult = { n: n, tot: tot };
    reportStage({ stage: (D.chapterEnd ? 'آزمون جامع فصل: ' : 'آزمون پایانی: ') + D.title, stageId: 'quiz', solved: n, total: tot, stars: stars, durationSec: (Date.now() - qStarted) / 1000, startedAt: qStarted });
    var msg = n === tot ? 'عالی! همه را با تلاش اول درست جواب دادی.' : n >= tot * .7 ? 'خیلی خوب بود! یک بار دیگر بخش‌هایی را که اشتباه کردی در ' + (D.chapterEnd ? 'فیلم‌های فصل ببین.' : (BOOK ? 'درس بخوان.' : 'فیلم ببین.')) : 'خوب تلاش کردی! ' + (D.chapterEnd ? 'فیلم‌های فصل' : (BOOK ? 'صفحه‌های درس' : 'فیلم درس')) + ' را دوباره ببین و باز امتحان کن.';
    qbox.innerHTML = '<div class="ol-end"><div class="big">' + FA(n) + ' از ' + FA(tot) + '</div><div style="font-size:34px;color:#e3a008" aria-label="' + FA(stars) + ' ستاره">' + '★★★'.slice(0, stars) + '<span style="color:#d6dbe6">' + '★★★'.slice(0, 3 - stars) + '</span></div>' +
      '<p class="ol-p" style="font-size:18px;font-weight:800;color:var(--ink)">' + msg + '</p><p class="ol-count">نتیجه روی همین دستگاه ذخیره شد. گواهی‌نامه‌ات این پایین است؛ می‌توانی آن را چاپ کنی یا PDF بگیری.</p>' +
      '<div class="ol-row no-print" style="justify-content:center"><button type="button" class="ol-btn green" id="olPrint">🖨️ چاپ / ذخیرهٔ PDF گواهی‌نامه</button><button type="button" class="ol-btn ghost" id="olQAgain">دوباره امتحان کن</button></div></div>' +
      '<div class="ol-certwrap" id="olQCertBox"></div>';
    $('#olQAgain').onclick = function () { HakimEndSongStop(); lastResult = null; qIntro(); };
    $('#olPrint').onclick = printCert;
    renderCert($('#olQCertBox'), true);
    try { HC() && HC().finish(n === tot ? 'همه را درست جواب دادی! تو یک نویسندهٔ کوچک هستی.' : 'آزمون تمام شد! آفرین به تلاشت.'); } catch (e) {}
    try { if (G.HakimEndSong) G.HakimEndSong.play('end', { delay: 900 }); } catch (e) {}
  }
  function HakimEndSongStop() { try { G.HakimEndSong && G.HakimEndSong.stop(); } catch (e) {} }
  function printCert() { if (G.HakimCert) G.HakimCert.print(); else G.print(); }
  /* دانلود گواهی به‌صورت تصویر PNG: گواهی را در SVG/foreignObject می‌کشیم و روی canvas می‌ریزیم. */
  var lastSheet = null;
  function downloadCert(el) {
    if (!el) return printCert();
    var w = el.offsetWidth || 900, h = el.offsetHeight || 1200, scale = 2, css = '';
    Array.prototype.forEach.call(document.styleSheets, function (ss) {
      try { Array.prototype.forEach.call(ss.cssRules, function (r) { css += r.cssText + '\n'; }); } catch (e) {}
    });
    var xml = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl"><style>' + css.replace(/[<>]/g, '') + '</style>' + new XMLSerializer().serializeToString(el) + '</div></foreignObject></svg>';
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
      var ctx = c.getContext('2d'); ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.scale(scale, scale); ctx.drawImage(img, 0, 0, w, h);
      c.toBlob(function (blob) {
        if (!blob) return printCert();
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = 'gavahi-negaresh5-' + D.nn + '.png'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }, 'image/png');
    };
    img.onerror = function () { printCert(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  }
  /* جشن کوتاه در لحظهٔ دریافت گواهی: چند تکه‌کاغذ رنگی که می‌افتند و محو می‌شوند. */
  function celebrate(host) {
    if (!host || host.getAttribute('data-celebrated')) return;
    host.setAttribute('data-celebrated', '1');
    if (!document.getElementById('olConfettiCss')) {
      var st = document.createElement('style'); st.id = 'olConfettiCss';
      st.textContent = '@keyframes olFall{0%{transform:translateY(-10px) rotate(0);opacity:1}100%{transform:translateY(340px) rotate(540deg);opacity:0}}.ol-confetti{position:absolute;top:0;width:10px;height:14px;border-radius:3px;pointer-events:none;animation:olFall 1.8s ease-in forwards;z-index:5}@media (prefers-reduced-motion:reduce){.ol-confetti{display:none}}';
      document.head.appendChild(st);
    }
    var colors = ['#ffd166', '#ef8354', '#6ec6b8', '#8e7dbe', '#f4a261', '#0d5546'];
    for (var i = 0; i < 36; i++) {
      var p = document.createElement('span'); p.className = 'ol-confetti';
      p.style.left = (Math.random() * 100).toFixed(1) + '%'; p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
      host.appendChild(p);
      setTimeout(function (el) { return function () { el.remove(); }; }(p), 2800);
    }
  }

  /* ═════════════════════════ گواهی‌نامه ═════════════════════════ */
  function renderCert(host, inline) {
    var q = rec.quiz, chapter = !!D.chapterEnd, info = D.chapterInfo || {};
    if (!inline) {
      var sample = chapter ? '' : '<p class="ol-count">نمونهٔ چاپی موجود با نام <b>علی احمدی</b>: <a href="negaresh5/d' + D.nn + '/cert-final.pdf" target="_blank" rel="noopener">دیدن گواهی‌نامهٔ نمونه</a></p>';
      host.innerHTML = q ? '<div class="ol-row no-print" style="justify-content:space-between;margin-bottom:12px"><button type="button" class="ol-btn ghost" id="olCertBack">' + (chapter ? '🗺️ بازگشت به ایستگاه فصل' : '🎬 بازگشت به درس') + '</button><button type="button" class="ol-btn green" id="olCertPrint">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button><button type="button" class="ol-btn yel" id="olCertDl">⬇️ دانلود تصویر گواهی (PNG)</button></div><div id="olCertMount"></div>'
        : '<div class="ol-card ol-qin"><div class="ic" aria-hidden="true">📜</div><div class="ol-h">گواهی‌نامه هنوز آماده نیست</div><p class="ol-p">' + (chapter ? 'اول آزمون جامع پایان فصل را بده؛ بعد گواهی‌نامهٔ فصل این‌جا ساخته می‌شود.' : 'اول آزمون پایانی این درس را بده؛ بعد گواهی‌نامه‌ات این‌جا ساخته می‌شود.') + '</p>' + sample + '<button type="button" class="ol-btn yel" id="olCertQuiz">برو به آزمون ←</button></div>';
      if (!q) { $('#olCertQuiz').onclick = function () { openTab('quiz'); }; return; }
      $('#olCertBack').onclick = function () { openTab(chapter ? 'chapter' : 'lesson'); };
      $('#olCertPrint').onclick = printCert;
      host = $('#olCertMount');
    }
    if (!G.HakimCert || !q) return;
    var lessonScenes = progressScenes(), seen = lessonScenes.filter(function (s) { return rec.seen[s.id]; }).length, gs = LS.games || [];
    var gDone = gs.filter(function (g) { return rec.games[g.id]; }).length, gStars = gs.reduce(function (a, g) { return a + (rec.games[g.id] || 0); }, 0);
    var full = q.best === q.tot;
    var name = kidName() || q.name || '';
    var skills;
    if (chapter) {
      skills = ((info.lessons || []).map(function (lesson) {
        var count = lessonScenes.filter(function (scene) { return scene.id.indexOf(lesson.id + ':') === 0 && rec.seen[scene.id]; }).length;
        return { title: 'درس ' + FA(lesson.n) + ': ' + lesson.title, sub: FA(count) + ' از ' + FA(lesson.sceneTotal || 0) + ' بخش فیلم', done: count >= (lesson.sceneTotal || 0) };
      })).concat(gs.map(function (g) { return { title: g.title, sub: rec.games[g.id] ? FA(rec.games[g.id]) + ' ستاره' : 'هنوز بازی نشده', done: !!rec.games[g.id] }; }));
    } else {
      skills = lessonScenes.map(function (s) { return { title: s.name, sub: 'صفحهٔ ' + s.page + ' کتاب', done: !!rec.seen[s.id] }; })
        .concat(gs.map(function (g) { return { title: g.title, sub: rec.games[g.id] ? FA(rec.games[g.id]) + ' ستاره' : 'هنوز بازی نشده', done: !!rec.games[g.id] }; }));
    }
    var TZ = G.FarsiTazhib || null;
    var sheet = G.HakimCert.mount(host, {
      world: 'مدرسهٔ نگارش', program: 'مدرسهٔ نگارش پنجم — حکیمستان',
      subtitle: chapter ? 'ایستگاه پایان فصل · فارسی و نگارش پنجم ' + FA(info.number || D.chapterNumber || '') + ': ' + (info.name || D.title) : 'نگارش پنجم · درس ' + FA(D.n) + ': ' + D.title,
      name: name, grade: 'پنجم دبستان',
      number: 'HK-NZ' + FA(D.nn) + '-' + FA(q.best) + FA(q.tot),
      course: chapter ? 'ایستگاه پایان فصل فارسی و نگارش «' + FA(info.number || D.chapterNumber || '') + ': ' + (info.name || D.title) + '» — صفحه‌های ' + D.pages + ' کتاب' : 'برنامهٔ تعاملی «درس ' + FA(D.n) + ': ' + D.title + '» — نگارش پنجم، صفحه‌های ' + D.pages + ' کتاب',
      achievement: (full ? 'به همهٔ ' + FA(q.tot) + ' سؤال ' + (chapter ? 'آزمون جامع فصل' : 'آزمون پایانی') + ' با تلاش اول پاسخ درست داده' : 'در ' + (chapter ? 'آزمون جامع فصل' : 'آزمون پایانی') + ' به ' + FA(q.best) + ' سؤال از ' + FA(q.tot) + ' سؤال با تلاش اول پاسخ درست داده') + ' و ' + (chapter ? (info.certQuote || D.summary) : D.summary) + ' را آموخته',
      stats: [
        { icon: '🏆', value: FA(q.best) + ' / ' + FA(q.tot), label: chapter ? 'آزمون جامع فصل' : 'آزمون پایانی' },
        { icon: BOOK ? '📖' : '🎬', value: FA(seen) + ' / ' + FA(lessonScenes.length), label: chapter ? 'بخش‌های فیلم فصل' : (BOOK ? 'صفحهٔ درس' : 'بخش فیلم درس') },
        { icon: '🎮', value: FA(gDone) + ' / ' + FA(gs.length), label: 'بازی و تمرین' },
        { icon: '⭐', value: FA(gStars) + ' / ' + FA(gs.length * 3), label: 'ستارهٔ بازی‌ها' }
      ],
      skillsTitle: chapter ? 'کارنامهٔ فصل' : 'کارنامهٔ بخش‌های درس', skills: skills,
      quote: chapter ? (info.certQuote || 'فصل را با دقت آموختی؛ آفرین!') : (full ? 'مثل یک نویسنده فکر کن: بپرس، پیش‌بینی کن، آزمایش کن و نتیجه بگیر. آفرین!' : 'هر بار که دوباره امتحان کنی، نویسنده‌تر می‌شوی!'),
      seal: { label: chapter ? 'پایان فصل' : 'مدرسهٔ نگارش', sub: full ? 'مهر نویسندهٔ کوچک' : 'مهر پیشرفت' },
      accent: '#1f4e9c', accent2: '#b8862b',
      /* تذهیب ویژهٔ بخش فارسی و نگارش (js/farsi-tazhib.js): لاجورد و زرین با فیروزه‌ای */
      verse: TZ ? 'گه تدبیر، عاقل باش و بینا / ره امروز را مسپار فردا' : '', verseBy: TZ ? 'پروین اعتصامی، «کار و تلاش»' : '',
      theme: TZ ? 'farsi' : '', artHtml: TZ ? TZ.sheet() : '',
      sealHtml: TZ ? TZ.seal(full) + TZ.stamp('', '۱۴۰۵–۱۴۰۶') : ''
    });
    lastSheet = sheet; if (sheet) { celebrate(sheet); }
    var dl = $('#olCertDl'); if (dl) dl.onclick = function () { downloadCert(lastSheet); };
    if (!TZ || !sheet) return;
    /* سخن حکیم با چهرهٔ خودش، مثل «لوح جامع حکیمِ جوان» */
    var qt = sheet.querySelector('.hk-a4-quote');
    if (qt) {
      qt.insertAdjacentHTML('afterbegin', '<span class="olz-face" data-hk-face="' + (full ? 'happy' : 'wise') + '" aria-hidden="true"></span>');
      try { HC() && HC().paintFaces && HC().paintFaces(qt); } catch (e) {}
      if (G.HakimCert.fit) G.HakimCert.fit(sheet);
    }
  }

  /* ═════════════════════════ نوار بالا ═════════════════════════ */
  function initTop() {
    var cb = $('#certNavBtn'); if (cb) cb.onclick = function () { openTab('cert'); };
    var sb = $('#soundBtn');
    var paint = function () { sb.innerHTML = '<span class="ic" aria-hidden="true">' + (sfxOn ? '🔊' : '🔇') + '</span><span class="tx">صدای بازی: ' + (sfxOn ? 'روشن' : 'خاموش') + '</span>'; sb.setAttribute('aria-label', 'صدای بازی: ' + (sfxOn ? 'روشن' : 'خاموش')); sb.setAttribute('aria-pressed', String(sfxOn)); };
    /* دکمهٔ پوسته (روشن ← کاغذی ← شب) */
    var nav = $('.top-nav'), hbtn = $('#helpBtn');
    if (nav && !$('#themeBtn')) {
      var tb = document.createElement('button'); tb.type = 'button'; tb.id = 'themeBtn';
      nav.insertBefore(tb, hbtn && hbtn.parentNode === nav ? hbtn : null);
      var tpaint = function () {
        var v = themeNow(), th = THEMES.filter(function (x) { return x[0] === v; })[0];
        tb.innerHTML = '<span class="ic" aria-hidden="true">' + th[1] + '</span><span class="tx">پوسته: ' + th[2] + '</span>';
        tb.setAttribute('aria-label', 'پوستهٔ صفحه: ' + th[2] + ' — برای تغییر بزن'); tb.title = 'پوستهٔ صفحه: روشن، کاغذی یا شب';
      };
      tb.onclick = function () {
        var v = themeNow(), i = 0; THEMES.forEach(function (x, k) { if (x[0] === v) i = k; });
        var n = THEMES[(i + 1) % THEMES.length][0];
        try { localStorage.setItem(TKEY, n); } catch (e) {}
        applyTheme(n); tpaint();
        try { G.HakimA11y && G.HakimA11y.announce && G.HakimA11y.announce('پوستهٔ ' + THEMES[(i + 1) % THEMES.length][2]); } catch (e) {}
      };
      tpaint();
    }
    /* نشانه و متن جدا تا در گوشی فقط نشانه بماند */
    $$('.top-nav > a, .top-nav > button').forEach(function (b) {
      if (b.id === 'soundBtn' || b.id === 'themeBtn' || b.querySelector('.tx')) return;
      var m = (b.textContent || '').trim().match(/^([^\s\u0621-\u064A\u0660-\u06FFa-zA-Z0-9]+)\s+(.+)$/);
      if (!m) return;
      b.innerHTML = '<span class="ic" aria-hidden="true">' + esc(m[1]) + '</span><span class="tx">' + esc(m[2]) + '</span>';
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', m[2]);
    });
    var hdl = $('#helpDialog');
    if (hdl && !$('#olHelpKeys')) {
      var hp = document.createElement('div'); hp.id = 'olHelpKeys';
      hp.innerHTML = '<p><b>⌨ میان‌بُرهای فیلم:</b> «فاصله» پخش و توقف · «←» و «→» پنج ثانیه جلو و عقب · «F» تمام‌صفحه. دکمهٔ <b>⏱ سرعت</b> فیلم را آهسته‌تر یا تندتر می‌کند و فیلم از همان جایی که ماندی ادامه پیدا می‌کند.</p><p><b>🎨 پوسته:</b> با دکمهٔ ☀️/📜/🌙 بالای صفحه، پوستهٔ روشن، کاغذی (برای خواندن راحت) یا شب را انتخاب کن.</p>';
      hdl.appendChild(hp);
    }
    if (sb) { paint(); sb.onclick = function () { sfxOn = !sfxOn; try { localStorage.setItem('hakim.negaresh5.film.sfx', sfxOn ? '1' : '0'); } catch (e) {} paint(); }; }
    var hb = $('#helpBtn'), hd = $('#helpDialog');
    if (hb && hd) { hb.onclick = function () { if (hd.showModal) hd.showModal(); }; $('#closeHelpBtn').onclick = function () { hd.close(); }; }
  }

  G.OLOOM = { data: function (d) { D = d; }, lesson: function (l) { LS = l; }, steps: stepsReg, start: start, kit: KIT, KEY: KEY,
    _state: function () { return { D: D, rec: rec, cur: cur, t: t, playing: playing }; }, _go: function (i, tt) { if (BOOK) bookGo(i, false); else go(i, tt); }, _open: openTab };
})(window);
