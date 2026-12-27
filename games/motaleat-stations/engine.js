/* ============================================================
   ایستگاه پایان فصل مطالعات اجتماعی پنجم — MOTST
   بازی‌های تصویری (صحنهٔ SVG برای هر موقعیت + گزینه‌های گرافیکی)،
   آزمون حرفه‌ای با مرور پاسخ‌ها و گواهی‌نامه.
   پیشرفت: localStorage['hakim.motst.v1'] · قبولی: score/total ≥ 0.7
   ============================================================ */
(function (g) {
  'use strict';
  var KEY = 'hakim.motst.v1', PASS = 0.7, DEFS = {}, D = null, root = null, tab = 'games', toastEl = null;

  var fa = function (v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var el = function (t, c, h) { var n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  var qs = function (s, b) { return (b || document).querySelector(s); };
  /* ترتیب تصادفی گزینه‌ها: پاسخ درست همیشه جای ثابت نباشد */
  function mix(n) {
    var a = [], i;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clearBody() { [].forEach.call(root.children, function (c) { if (!c.classList.contains('st-tabs')) c.remove(); }); }
  function swap(oldN, newN, fallback) {
    if (oldN && oldN.parentNode) oldN.parentNode.replaceChild(newN, oldN);
    else if (fallback) fallback.appendChild(newN);
  }
  var KEYS = ['۱', '۲', '۳', '۴'];

  /* ---------- تصویرسازی ---------- */
  function svg(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>'; }
  var SKIN = '#f0c6a2', SHIRT = ['#3d8a72', '#c08b32', '#6a86b8', '#a8763f'];
  function person(x, y, s, shirt, flip) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">' +
      '<path d="M-19 40 q0 -26 19 -26 q19 0 19 26 z" fill="' + (shirt || SHIRT[0]) + '"/>' +
      '<circle cx="0" cy="-2" r="15" fill="' + SKIN + '"/>' +
      '<path d="M-15 -6 q15 -16 30 0 q-4 -14 -15 -14 q-11 0 -15 14z" fill="#3a2b22"/>' +
      '<circle cx="-5" cy="0" r="1.8" fill="#2b2118"/><circle cx="5" cy="0" r="1.8" fill="#2b2118"/>' +
      '<path d="M-5 7 q5 4 10 0" stroke="#2b2118" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }
  function heart(x, y, s, col) {
    return '<path transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M0 12 C-14 2 -16 -8 -8 -11 C-3 -13 0 -9 0 -6 C0 -9 3 -13 8 -11 C16 -8 14 2 0 12Z" fill="' + (col || '#e2607a') + '"/>';
  }
  function bad(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" stroke="#c0392b" stroke-width="4" stroke-linecap="round"><path d="M-9 -9 L9 9"/><path d="M9 -9 L-9 9"/></g>';
  }
  function spark(x, y, s, col) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" fill="' + (col || '#e7c07a') + '"><path d="M0 -9 L3 -2 L10 0 L3 2 L0 9 L-3 2 L-10 0 L-3 -2Z"/></g>';
  }

  /* چهره‌های احساس */
  function face(kind, r) {
    var ink = '#2b2118', mouth, brows = '', extra = '', col = '#ffd9a8';
    if (kind === 'joy') { mouth = 'M-11 4 q11 13 22 0'; extra = '<circle cx="-16" cy="8" r="4" fill="#f3a3b3" opacity=".7"/><circle cx="16" cy="8" r="4" fill="#f3a3b3" opacity=".7"/>'; }
    else if (kind === 'sad') { mouth = 'M-11 10 q11 -12 22 0'; brows = '<path d="M-14 -12 q6 -4 11 1" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 -12 q-6 -4 -11 1" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; extra = '<path d="M18 2 q3 7 0 9 q-3 -2 0 -9" fill="#79b6e8"/>'; }
    else if (kind === 'anger') { mouth = 'M-10 10 q10 -8 20 0'; brows = '<path d="M-15 -14 L-4 -8" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/><path d="M15 -14 L4 -8" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>'; extra = '<path d="M-22 -18 l6 4 -6 4" fill="#e2607a" opacity=".8"/>'; }
    else if (kind === 'fear') { mouth = 'M-5.5 4 a5.5 7.5 0 1 0 11 0 a5.5 7.5 0 1 0 -11 0'; brows = '<path d="M-14 -13 q7 -2 11 3" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 -13 q-7 -2 -11 3" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }
    else if (kind === 'shy') { mouth = 'M-8 6 q8 7 16 0'; extra = '<circle cx="-17" cy="6" r="6" fill="#f08fa4" opacity=".75"/><circle cx="17" cy="6" r="6" fill="#f08fa4" opacity=".75"/>'; }
    else { mouth = 'M-6 5 a6 8 0 1 0 12 0 a6 8 0 1 0 -12 0'; brows = '<path d="M-14 -16 q7 -4 11 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 -16 q-7 -4 -11 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }
    return svg(100, 100,
      '<circle cx="50" cy="50" r="46" fill="' + col + '" stroke="#c98f52" stroke-width="3"/>' +
      '<g transform="translate(50,50)">' + brows +
      '<circle cx="-14" cy="-4" r="4.6" fill="' + ink + '"/><circle cx="14" cy="-4" r="4.6" fill="' + ink + '"/>' +
      '<path d="' + mouth + '" stroke="' + ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>' + extra + '</g>');
  }

  /* ---------- صحنه‌های موقعیت ---------- */
  var DEFS_SVG = '<defs>' +
    '<linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f4f7"/><stop offset="1" stop-color="#fdf7e9"/></linearGradient>' +
    '<linearGradient id="stwater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8e9f6"/><stop offset="1" stop-color="#8ccbe4"/></linearGradient>' +
    '<linearGradient id="stgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3e9da"/><stop offset="1" stop-color="#b3dcc3"/></linearGradient>' +
    '<linearGradient id="stroad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4adb6"/><stop offset="1" stop-color="#7d8791"/></linearGradient>' +
    '<linearGradient id="stgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2dcaa"/><stop offset="1" stop-color="#d6ab5e"/></linearGradient>' +
    '<radialGradient id="stglow"><stop offset="0" stop-color="#f9e4ad" stop-opacity=".85"/><stop offset="1" stop-color="#f9e4ad" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  /* نخل خرما برای صحنه‌های مدینه */
  function palm(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M0 0 v-34" stroke="#8a6b45" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M0 -34 q-18 -10 -26 2 q14 -2 26 -2z" fill="#3f8f6b"/>' +
      '<path d="M0 -34 q18 -10 26 2 q-14 -2 -26 -2z" fill="#4a9c76"/>' +
      '<path d="M0 -36 q-8 -14 -20 -16 q10 12 20 16z" fill="#57a880"/>' +
      '<path d="M0 -36 q8 -14 20 -16 q-10 12 -20 16z" fill="#3f8f6b"/>' +
      '<circle cx="-6" cy="-24" r="3" fill="#c08b32"/><circle cx="5" cy="-21" r="3" fill="#c08b32"/></g>';
  }
  function sky(opt) {
    opt = opt || {};
    var s = '<rect width="360" height="230" fill="url(#stsky)"/>';
    if (!opt.noSun) s += '<circle cx="302" cy="42" r="46" fill="url(#stglow)"/><circle cx="302" cy="42" r="20" fill="#f7d98c"/>';
    s += '<path class="st-bob" d="M52 54 q12 -16 30 -8 q10 -14 26 -4 q16 -2 16 12 Z" fill="#fff" opacity=".75"/>';
    s += '<path class="st-bob alt" d="M196 34 q10 -12 24 -6 q8 -10 20 -2 q12 -2 12 8 Z" fill="#fff" opacity=".6"/>';
    return s;
  }
  function ground(col) {
    return '<path d="M0 194 q88 -20 178 2 q98 24 182 -8 v42 H0Z" fill="' + (col || 'url(#stgr)') + '"/>';
  }
  function sea() {
    return '<path d="M0 176 h360 v54 H0Z" fill="url(#stwater)"/>' +
      '<path class="st-wave" d="M0 186 q22 -8 44 0 q22 8 44 0 q22 -8 44 0 q22 8 44 0 q22 -8 44 0 q22 8 44 0 q22 -8 44 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>';
  }
  function road() {
    return '<path d="M-10 196 q120 -16 380 -2 v40 H-10Z" fill="url(#stroad)"/>' +
      '<path d="M-10 214 q130 -14 380 0" stroke="#f4f6f4" stroke-width="3" stroke-dasharray="14 12" fill="none" opacity=".85"/>';
  }
  function wall(col) {
    return '<rect x="176" y="58" width="184" height="146" fill="' + (col || '#eee6d6') + '"/>' +
      '<path d="M176 58 h184 v10 h-184z" fill="#d9cdb6"/>' +
      '<rect x="206" y="108" width="46" height="42" rx="3" fill="#cfe0ec" stroke="#b9cfe0" stroke-width="2"/>' +
      '<rect x="278" y="108" width="46" height="42" rx="3" fill="#cfe0ec" stroke="#b9cfe0" stroke-width="2"/>';
  }
  function drip(x, y, delay) {
    return '<g transform="translate(' + x + ',' + y + ')"><path class="st-drip" style="animation-delay:' + (delay || 0) + 's" d="M0 0 C3 5 5 8 5 11 A5 5 0 0 1 -5 11 C-5 8 -3 5 0 0Z" fill="#7cc3e2"/></g>';
  }
  function faucet(x, y, open) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-4" y="-34" width="9" height="30" rx="3" fill="#b9c6d0"/>' +
      '<path d="M-4 -34 h22 a9 9 0 0 1 9 9 v7 h-9 v-7 h-18z" fill="#c9d6de" stroke="#9bb0bd" stroke-width="1.6"/>' +
      '<path d="M-8 -40 h17" stroke="#8fa4b2" stroke-width="5" stroke-linecap="round"/>' +
      (open ? drip(15, -12, 0) + drip(15, -12, 1.1) : '<path d="M18 -12 v5" stroke="#7cc3e2" stroke-width="3" stroke-linecap="round"/>') +
      '</g>';
  }
  function bucket(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><path d="M-16 0 h32 l-5 28 h-22z" fill="#cfd9e2" stroke="#a9b8c4" stroke-width="2"/>' +
      '<ellipse cx="0" cy="0" rx="16" ry="5" fill="#e7eef3" stroke="#a9b8c4" stroke-width="2"/>' +
      '<path d="M-16 0 q16 -12 32 0" stroke="#a9b8c4" stroke-width="2" fill="none"/></g>';
  }
  function sinkSet(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-58" y="26" width="116" height="10" rx="5" fill="#e2d7c3"/>' +
      '<path d="M-46 30 h92 l-6 26 h-80z" fill="#f3ece0" stroke="#ddd2bd" stroke-width="2"/>' +
      '<ellipse cx="0" cy="26" rx="34" ry="10" fill="#eef6fb" stroke="#b9cfe0" stroke-width="2"/>' +
      '<path d="M-6 22 v-22 h20 a7 7 0 0 1 7 7 v6" stroke="#a9b8c4" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<rect x="42" y="-42" width="44" height="52" rx="4" fill="#d8ecf5" stroke="#b9cfe0" stroke-width="2"/>' +
      '<path d="M-46 -30 l24 12" stroke="#e2607a" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M-52 -36 l24 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>';
  }
  function washer(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-32" y="-42" width="64" height="82" rx="8" fill="#eef3f7" stroke="#b7c6d2" stroke-width="2.5"/>' +
      '<circle cx="0" cy="2" r="22" fill="#dceaf2" stroke="#b7c6d2" stroke-width="2.5"/>' +
      '<g class="st-spin"><circle cx="0" cy="2" r="15" fill="#bfe4f5"/><path d="M-10 2 q10 -8 20 0" stroke="#8ccbe4" stroke-width="2.5" fill="none"/></g>' +
      '<rect x="-22" y="-34" width="44" height="8" rx="4" fill="#cfe0ec"/><circle cx="22" cy="-30" r="4" fill="#8fc9a9"/></g>';
  }
  function plants(offY) {
    offY = offY || 0;
    return '<g transform="translate(0,' + offY + ')">' +
      [0, 1, 2, 3].map(function (i) {
        var x = 40 + i * 46;
        return '<g transform="translate(' + x + ',186)"><path d="M0 0 v-22" stroke="#5f9a6f" stroke-width="3"/>' +
          '<path d="M0 -12 q-14 -6 -16 -18 q14 2 16 12" fill="#7fbd8e"/><path d="M0 -18 q14 -8 16 -20 q-14 2 -16 14" fill="#8fc9a9"/></g>';
      }).join('') +
      '<path d="M20 192 h320" stroke="#7cae8a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M20 192 h320" stroke="#bfe4f5" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 10" class="st-flow"/></g>';
  }
  function bottle(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-11" y="-26" width="22" height="40" rx="6" fill="#cfe9f4" stroke="#8cc0d8" stroke-width="2"/>' +
      '<rect x="-11" y="-6" width="22" height="20" rx="4" fill="#8ccbe4"/>' +
      '<rect x="-6" y="-34" width="12" height="10" rx="2" fill="#5aa8cd"/><rect x="-7" y="-36" width="14" height="4" rx="2" fill="#e7c07a"/></g>';
  }
  function trash(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><path d="M-14 0 q-8 10 0 16 q-6 10 6 12 q12 2 16 -8 q8 -6 0 -14 q4 -8 -6 -10z" fill="#b9c6c0" stroke="#98a8a2" stroke-width="1.8"/>' +
      '<path d="M-6 -18 l4 18" stroke="#8fa4a0" stroke-width="2"/></g>';
  }
  function factory(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-52 20 V-8 L-30 -8 V-22 L-8 -8 V-22 L14 -8 V20 Z" fill="#dbe4ef" stroke="#8c9bb0" stroke-width="2.2"/>' +
      '<rect x="-68" y="-46" width="14" height="66" fill="#c9d4e1" stroke="#8c9bb0" stroke-width="2"/>' +
      '<rect x="22" y="-38" width="12" height="58" fill="#c9d4e1" stroke="#8c9bb0" stroke-width="2"/>' +
      '<circle class="st-smoke" cx="-61" cy="-54" r="7" fill="#dfe6ea"/><circle class="st-smoke alt" cx="-61" cy="-54" r="7" fill="#dfe6ea"/>' +
      '<circle class="st-smoke late" cx="28" cy="-46" r="6" fill="#dfe6ea"/>' +
      '<rect x="-44" y="-2" width="14" height="14" rx="2" fill="#a7b6c9"/><rect x="-18" y="-2" width="14" height="14" rx="2" fill="#a7b6c9"/>' +
      '<rect x="4" y="-2" width="14" height="14" rx="2" fill="#a7b6c9"/></g>';
  }
  function conveyor(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-40" y="-6" width="80" height="9" rx="4" fill="#b7c6d2"/>' +
      '<circle cx="-28" cy="8" r="7" fill="#8c9bb0"/><circle cx="28" cy="8" r="7" fill="#8c9bb0"/>' +
      '<rect class="st-slide" x="-26" y="-20" width="16" height="14" rx="2" fill="#e7c07a" stroke="#c08b32" stroke-width="1.6"/>' +
      '<rect x="26" y="-18" width="14" height="12" rx="2" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="1.6"/></g>';
  }
  function trainSet(x, y, boxes) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-150 28 H150" stroke="#b9c6d6" stroke-width="4"/><path d="M-150 36 H150" stroke="#b9c6d6" stroke-width="4"/>' +
      '<g class="st-bob"><rect x="-146" y="-22" width="44" height="34" rx="6" fill="#4a90c2"/><rect x="-140" y="-30" width="18" height="10" rx="2" fill="#2b6cb0"/>' +
      '<rect x="-138" y="-14" width="14" height="12" rx="2" fill="#dceaf6"/><rect x="-116" y="-14" width="10" height="12" rx="2" fill="#dceaf6"/></g>' +
      '<rect x="-92" y="-16" width="66" height="30" rx="4" fill="#e0a63f" stroke="#b8812a" stroke-width="2"/>' +
      '<rect x="-84" y="-8" width="50" height="14" rx="3" fill="#f6e2bd"/>' +
      '<rect x="-14" y="-16" width="66" height="30" rx="4" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="2"/>' +
      '<rect x="-6" y="-8" width="50" height="14" rx="3" fill="#eef4fa"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<circle cx="' + (-132 + i * 26) + '" cy="20" r="6" fill="#3a4a56"/>'; }).join('') +
      '<circle cx="-58" cy="20" r="6" fill="#3a4a56"/><circle cx="18" cy="20" r="6" fill="#3a4a56"/>' + (boxes || '') + '</g>';
  }
  function planeCargo(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-96 6 L20 -10 L70 -2 L24 12 L-22 18 Z" fill="#eef4fa" stroke="#9bb0bd" stroke-width="2.4"/>' +
      '<path d="M-4 2 L-40 -34 L-18 -34 L24 -4 Z" fill="#dbe7f2" stroke="#9bb0bd" stroke-width="2"/>' +
      '<path d="M-2 10 L-26 34 L-8 34 L28 12 Z" fill="#dbe7f2" stroke="#9bb0bd" stroke-width="2"/>' +
      '<path d="M64 -2 L80 -20 L86 -18 L76 2 Z" fill="#cfdced" stroke="#9bb0bd" stroke-width="2"/>' +
      '<circle cx="8" cy="-2" r="4" fill="#7cc3e2"/><circle cx="-22" cy="2" r="4" fill="#7cc3e2"/>' +
      '<path class="st-runway" d="M-150 40 H150" stroke="#f4f6f4" stroke-width="4" stroke-dasharray="16 12"/></g>';
  }
  function ship(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-78 8 H78 L60 34 H-60 Z" fill="#2f5d7c"/>' +
      '<path d="M-78 8 H78" stroke="#24506b" stroke-width="3"/>' +
      '<rect x="-38" y="-10" width="34" height="18" rx="2" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="1.8"/>' +
      '<rect x="0" y="-10" width="24" height="18" rx="2" fill="#e0a63f" stroke="#b8812a" stroke-width="1.8"/>' +
      '<rect x="-30" y="-26" width="26" height="14" rx="2" fill="#e7eef7" stroke="#9bb0bd" stroke-width="1.8"/>' +
      '<rect x="-44" y="-30" width="10" height="22" rx="2" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="1.8"/>' +
      '<path class="st-bob" d="M-52 -32 v-12 h8 v12" fill="#b7c6d2"/></g>';
  }
  function crane(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-6 30 V-52 M-6 -52 H54 M-6 -52 L-30 30" stroke="#c08b32" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 -52 V-24" stroke="#8c9bb0" stroke-width="2"/>' +
      '<rect class="st-hang" x="30" y="-24" width="20" height="16" rx="2" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="1.8"/></g>';
  }
  function bikeKid(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<circle cx="-24" cy="14" r="14" fill="none" stroke="#3d5a80" stroke-width="3.4"/>' +
      '<circle cx="24" cy="14" r="14" fill="none" stroke="#3d5a80" stroke-width="3.4"/>' +
      '<path d="M-24 14 L-4 -10 L12 14 M-4 -10 L24 14 M-12 -10 h16" stroke="#3d5a80" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-4" cy="-18" r="7" fill="#f0c6a2"/><path d="M-11 -19 q7 -9 14 0 q-7 -5 -14 0" fill="#3d8a72"/>' +
      '<path d="M-2 -12 q10 4 8 12" stroke="#3d8a72" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-12 -30 q12 -6 24 0" stroke="#e0a63f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-14 -30 a12 8 0 0 1 28 0 z" fill="#e0a63f"/>' +
      '<path d="M-44 34 H44" stroke="#7cae8a" stroke-width="3" stroke-dasharray="6 8" class="st-flow"/></g>';
  }
  function metroSet(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-96" y="-56" width="192" height="62" rx="12" fill="#eef4fa" stroke="#9bb0bd" stroke-width="2.4"/>' +
      '<rect x="-84" y="-44" width="40" height="24" rx="3" fill="#bfd6ea"/><rect x="-32" y="-44" width="40" height="24" rx="3" fill="#bfd6ea"/>' +
      '<rect x="20" y="-44" width="40" height="24" rx="3" fill="#bfd6ea"/>' +
      '<path d="M-96 6 H96" stroke="#4a90c2" stroke-width="5"/>' +
      '<circle cx="-64" cy="10" r="7" fill="#3a4a56"/><circle cx="64" cy="10" r="7" fill="#3a4a56"/>' +
      '<rect x="-70" y="34" width="140" height="8" rx="4" fill="#cdd8c9"/>' +
      '<rect x="-30" y="-84" width="60" height="20" rx="5" fill="#17604f"/><path d="M-18 -74 h36" stroke="#e7c07a" stroke-width="3"/></g>';
  }
  function roadWorks(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-130 20 H130" stroke="#9aa3ad" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M-120 20 H120" stroke="#fff" stroke-width="3" stroke-dasharray="10 10"/>' +
      '<g transform="translate(56,-14)"><rect x="-26" y="-20" width="44" height="26" rx="3" fill="#e0a63f"/>' +
      '<path d="M18 -12 h14 l8 10 v8 h-22z" fill="#c08b32"/><circle cx="-16" cy="8" r="6" fill="#3a3a3a"/><circle cx="18" cy="8" r="6" fill="#3a3a3a"/></g>' +
      '<g transform="translate(-62,-38)"><path d="M0 0 v-14" stroke="#8c9bb0" stroke-width="4"/><rect x="-18" y="-52" width="36" height="30" rx="3" fill="#dbe4ef" stroke="#8c9bb0" stroke-width="2"/></g>' +
      person(-30, 4, .78, '#a8763f') + person(-4, 4, .78, '#6a86b8') + '</g>';
  }
  function parliament(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-84 18 V-18 H84 V18 Z" fill="#efe6d3" stroke="#d3c6ad" stroke-width="2"/>' +
      '<path d="M-92 -18 Q0 -58 92 -18 Z" fill="#d9cba9" stroke="#c3b493" stroke-width="2"/>' +
      '<circle cx="0" cy="-62" r="9" fill="#e7c07a" stroke="#c08b32" stroke-width="2"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (-66 + i * 34) + '" y="-10" width="12" height="28" rx="3" fill="#e3d8c0" stroke="#cdbfa3" stroke-width="1.6"/>'; }).join('') +
      '<rect x="-24" y="4" width="48" height="14" rx="3" fill="#c08b32" opacity=".55"/>' +
      '<path d="M-70 20 H70" stroke="#c9bda0" stroke-width="3"/></g>' +
      '<g transform="translate(0,196)"><rect x="106" y="-30" width="150" height="10" rx="4" fill="#cbbfa6"/>' +
      [0, 1, 2, 3].map(function (i) { return person(122 + i * 38, -14, .6, SHIRT[i], true); }).join('') + '</g>';
  }
  function courtHall(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-96" y="-52" width="192" height="8" rx="4" fill="#c9bda0"/>' +
      '<path d="M0 -96 V20 M-46 20 H46" stroke="#b98b3f" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-64 -74 H64" stroke="#b98b3f" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-64 -74 L-78 -44 H-50 Z" fill="#eef4fb" stroke="#b98b3f" stroke-width="2"/>' +
      '<path d="M64 -74 L50 -44 H78 Z" fill="#eef4fb" stroke="#b98b3f" stroke-width="2"/>' +
      '<rect x="-54" y="-14" width="108" height="10" rx="4" fill="#c9bda0"/>' +
      '<rect x="-40" y="-4" width="80" height="24" rx="4" fill="#e3d8c0" stroke="#cdbfa3" stroke-width="2"/></g>' +
      person(196, 168, .8, '#3d8a72') + person(268, 168, .8, '#6a86b8', true);
  }
  function govWorks(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-110 30 H110" stroke="#c9bda0" stroke-width="6"/>' +
      '<path d="M-96 30 V8 q48 -34 96 0 q48 34 96 0" stroke="#b9c6d0" stroke-width="8" fill="none"/>' +
      '<path d="M-64 22 V-6 q32 -22 64 0 v28" stroke="#dbe4ef" stroke-width="6" fill="none"/>' +
      '<rect x="-152" y="-42" width="52" height="72" rx="4" fill="#eef4fb" stroke="#9bb0bd" stroke-width="2"/>' +
      '<path d="M-144 -30 h36 M-144 -16 h36 M-144 -2 h20" stroke="#c3d3e2" stroke-width="3"/>' +
      '<path d="M-126 -42 V-56" stroke="#c08b32" stroke-width="3"/><path d="M-126 -56 h22 v12 h-22z" fill="#e0a63f"/></g>' +
      person(150, 168, .8, '#a8763f', true);
  }
  function ballot(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-34" y="-16" width="68" height="44" rx="6" fill="#cfe6d5" stroke="#86b79a" stroke-width="2.4"/>' +
      '<rect x="-14" y="-24" width="28" height="9" rx="2" fill="#5d8a70"/>' +
      '<rect class="st-slip" x="-10" y="-48" width="20" height="24" rx="2" fill="#fffdf8" stroke="#c9bda0" stroke-width="1.8"/>' +
      '<path d="M-4 -38 l4 5 7 -9" stroke="#3d8a72" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-44 28 H44" stroke="#cdbfa3" stroke-width="3"/></g>' + person(96, 156, .95, '#6a86b8', true);
  }
  function mine(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-80 30 V-20 Q0 -62 80 -20 V30 Z" fill="#a89880" stroke="#8b7c66" stroke-width="2"/>' +
      '<path d="M-34 30 V-4 Q0 -26 34 -4 V30 Z" fill="#3a2b22"/>' +
      '<path d="M-40 -6 H40" stroke="#c08b32" stroke-width="4"/>' +
      '<path d="M-30 -18 L30 -18" stroke="#c08b32" stroke-width="3" stroke-dasharray="5 5"/>' +
      '<g transform="translate(52,26)"><path d="M-26 0 h52 v-14 h-52z" fill="#8c9bb0"/><circle cx="-14" cy="6" r="6" fill="#3a4a56"/><circle cx="14" cy="6" r="6" fill="#3a4a56"/>' +
      '<circle cx="-6" cy="-8" r="6" fill="#8b7c66"/><circle cx="8" cy="-8" r="5" fill="#c08b32"/></g></g>';
  }
  function carpetShop(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-90" y="-56" width="180" height="86" rx="6" fill="#f3ece0" stroke="#ddd2bd" stroke-width="2"/>' +
      '<rect x="-74" y="-40" width="66" height="54" rx="3" fill="#b8503f"/>' +
      '<path d="M-74 -22 H-8 M-74 -4 H-8" stroke="#e7c07a" stroke-width="3"/>' +
      '<rect x="6" y="-40" width="66" height="54" rx="3" fill="#2f5d7c"/>' +
      '<path d="M6 -22 H72 M6 -4 H72" stroke="#cfe0ec" stroke-width="3"/>' +
      '<path d="M-90 -56 H90" stroke="#cdbfa3" stroke-width="4"/></g>' + person(120, 176, .85, '#3d8a72', true);
  }
  function cottonField(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      [0, 1, 2, 3, 4].map(function (i) {
        var px = -110 + i * 56;
        return '<g transform="translate(' + px + ',24)"><path d="M0 0 v-26" stroke="#7c9a6a" stroke-width="3"/>' +
          '<circle cx="-8" cy="-30" r="7" fill="#fff" stroke="#e2e6df" stroke-width="1.4"/>' +
          '<circle cx="6" cy="-34" r="7" fill="#fff" stroke="#e2e6df" stroke-width="1.4"/>' +
          '<circle cx="0" cy="-22" r="7" fill="#fff" stroke="#e2e6df" stroke-width="1.4"/></g>';
      }).join('') +
      '<path d="M-130 26 H130" stroke="#9c8a6a" stroke-width="4"/></g>';
  }
  function paperMill(x, y) {
    return factory(x, y) + '<g transform="translate(' + (x + 74) + ',' + (y + 34) + ')">' +
      '<rect x="-30" y="-34" width="18" height="40" rx="9" fill="#fffdf8" stroke="#c9bda0" stroke-width="2"/>' +
      '<rect x="-6" y="-28" width="16" height="34" rx="8" fill="#f3ece0" stroke="#c9bda0" stroke-width="2"/>' +
      '<path d="M6 -6 q18 4 14 18" stroke="#f3ece0" stroke-width="6" fill="none"/></g>';
  }
  function oilField(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-60 26 h120" stroke="#a89880" stroke-width="4"/>' +
      '<path d="M-40 26 V-16 M-40 -16 L24 -40 M-40 -16 L24 8" stroke="#5b6b7a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g class="st-pump"><path d="M24 -40 h26" stroke="#5b6b7a" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="46" y="-48" width="12" height="14" rx="3" fill="#c08b32"/></g>' +
      '<rect x="-8" y="-4" width="34" height="26" rx="4" fill="#5b6b7a"/>' +
      '<rect x="58" y="0" width="26" height="26" rx="6" fill="#2f5d7c"/><path d="M58 10 h26" stroke="#e7c07a" stroke-width="3"/></g>';
  }
  function plasticPlant(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-80" y="-30" width="160" height="56" rx="6" fill="#dbe4ef" stroke="#8c9bb0" stroke-width="2.2"/>' +
      '<path d="M-70 -30 V-48 M-40 -30 V-48 M-10 -30 V-48" stroke="#9bb0bd" stroke-width="5"/>' +
      '<g class="st-slide"><rect x="-62" y="6" width="52" height="12" rx="6" fill="#e0a63f"/></g>' +
      '<rect x="10" y="2" width="22" height="22" rx="4" fill="#2f5d7c"/><rect x="40" y="2" width="22" height="22" rx="4" fill="#2f5d7c"/>' +
      '<circle cx="21" cy="2" r="4" fill="#cfe0ec"/><circle cx="51" cy="2" r="4" fill="#cfe0ec"/></g>';
  }
  function magazine(x, y) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(-6)"><rect x="-30" y="-22" width="60" height="44" rx="3" fill="#fffdf8" stroke="#c9bda0" stroke-width="2"/>' +
      '<rect x="-24" y="-16" width="48" height="14" rx="2" fill="#cfe0ec"/><path d="M-24 4 h48 M-24 12 h30" stroke="#d9d3c3" stroke-width="2.4"/>' +
      '<rect x="-24" y="-16" width="14" height="14" rx="2" fill="#c08b32"/></g>';
  }
  function laptop(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-34" y="-28" width="68" height="44" rx="4" fill="#4a5b6b"/>' +
      '<rect x="-29" y="-23" width="58" height="34" rx="2" fill="#dff0f8"/>' +
      '<path d="M-44 16 h88 l-8 8 h-72z" fill="#9bb0bd"/>' +
      '<path d="M-18 -14 h30 M-18 -6 h22" stroke="#8ccbe4" stroke-width="2.6" stroke-linecap="round"/></g>';
  }
  function phone(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-13" y="-24" width="26" height="48" rx="6" fill="#3a4a56"/>' +
      '<rect x="-9" y="-18" width="18" height="32" rx="2" fill="#dff0f8"/>' +
      '<g class="st-bob"><path d="M14 -16 q10 6 0 12" stroke="#c08b32" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M22 -22 q16 10 0 22" stroke="#e7c07a" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';
  }
  function talkBubble(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><rect x="-26" y="-16" width="52" height="28" rx="10" fill="#fffdf8" stroke="#c08b32" stroke-width="2.4"/>' +
      '<path d="M-10 12 l-6 10 18 -10z" fill="#fffdf8" stroke="#c08b32" stroke-width="2.4"/>' +
      '<path d="M-16 -4 h32 M-16 4 h20" stroke="#c08b32" stroke-width="2.4" stroke-linecap="round"/></g>';
  }
  function shieldSmall(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><path d="M0 -20 L18 -12 V4 Q18 18 0 22 Q-18 18 -18 4 V-12 Z" fill="#eafaf1" stroke="#2b8a5b" stroke-width="2.4"/>' +
      '<path d="M-7 0 l5 6 10 -12" stroke="#2b8a5b" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
  }
  function bench(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-56" y="-8" width="112" height="10" rx="4" fill="#c9a06a"/>' +
      '<path d="M-44 2 v22 M44 2 v22" stroke="#a8794a" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="-64" y="-26" width="34" height="18" rx="3" fill="#e2607a"/><path d="M-64 -18 h34" stroke="#fff" stroke-width="2"/></g>';
  }
  function schoolYard() {
    return wall('#eee6d6') + faucet(96, 152, true) + bucket(126, 158) +
      '<path d="M24 172 q70 -10 140 2" stroke="#cdbfa3" stroke-width="6" fill="none" opacity=".6"/>' +
      '<ellipse cx="112" cy="176" rx="46" ry="8" fill="#bfe4f5" opacity=".55"/>' + plants(6);
  }
  function waterfront() {
    return sea() + ship(150, 128) + crane(268, 116) +
      '<rect x="20" y="120" width="34" height="26" rx="3" fill="#e0a63f" stroke="#b8812a" stroke-width="2"/>' +
      '<rect x="20" y="94" width="34" height="22" rx="3" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="2"/>' +
      '<path d="M10 196 h60" stroke="#cdbfa3" stroke-width="6"/>';
  }

  /* صحنهٔ موقعیت */
  function scene(kind) {
    var art = '', bg = '';
    if (kind === 'tap' || kind === 'water') { bg = sky(); art = schoolYard(); }
    else if (kind === 'brush') { bg = sky({ noSun: true }); art = wall('#f1ece2') + sinkSet(150, 132) + '<rect x="286" y="96" width="56" height="34" rx="3" fill="#eef6fb" stroke="#b9cfe0" stroke-width="2"/>'; }
    else if (kind === 'laundry') { bg = sky({ noSun: true }); art = wall('#f4efe6') + washer(120, 150) + '<path d="M196 190 h140" stroke="#ddd2bd" stroke-width="5"/>' + plants(10); }
    else if (kind === 'garden') { bg = sky(); art = plants(0) + faucet(292, 158, false); }
    else if (kind === 'bottle') { bg = sky(); art = '<rect x="96" y="176" width="170" height="10" rx="5" fill="#cdbfa3"/>' + '<path d="M96 186 v18 M266 186 v18" stroke="#b9a98c" stroke-width="5"/>' + bottle(150, 148) + bottle(196, 148) + plants(8); }
    else if (kind === 'river') { bg = sky(); art = sea() + '<path d="M0 176 q60 -22 130 6 q70 26 120 -4 q44 -26 110 -2" stroke="#bfe4f5" stroke-width="10" fill="none" opacity=".5"/>' + trash(96, 158, 1) + trash(232, 150, .8) + '<path d="M40 194 q40 -6 80 2" stroke="#8fbf9c" stroke-width="6" fill="none"/>'; }
    else if (kind === 'mine') { bg = sky({ noSun: true }); art = '<path d="M0 120 q60 -40 120 -10 q80 30 240 -6 v126 H0Z" fill="#c9bda0" opacity=".5"/>' + mine(150, 152) + ground('#d8cdb6'); }
    else if (kind === 'factory') { bg = sky(); art = factory(120, 150) + conveyor(250, 176) + ground(); }
    else if (kind === 'papermill') { bg = sky(); art = paperMill(120, 150) + ground(); }
    else if (kind === 'oil') { bg = sky(); art = oilField(150, 160) + ground('#d8cdb6'); }
    else if (kind === 'plastic') { bg = sky(); art = plasticPlant(160, 158) + ground(); }
    else if (kind === 'cotton') { bg = sky(); art = cottonField(180, 156) + ground(); }
    else if (kind === 'carpet') { bg = sky({ noSun: true }); art = carpetShop(160, 130) + '<rect x="0" y="196" width="360" height="34" fill="#e7dfcd"/>'; }
    else if (kind === 'train') { bg = sky(); art = trainSet(180, 150) + ground(); }
    else if (kind === 'planeCargo') { bg = sky(); art = planeCargo(170, 130) + ground('#cdd8c9'); }
    else if (kind === 'ship') { bg = sky(); art = waterfront(); }
    else if (kind === 'bike') { bg = sky(); art = bikeKid(180, 150) + ground(); }
    else if (kind === 'metro') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#eaeff4"/>' + metroSet(180, 120) + '<path d="M0 152 h360" stroke="#b7c6d2" stroke-width="6"/>'; }
    else if (kind === 'road') { bg = sky(); art = roadWorks(180, 170); }
    else if (kind === 'parliament') { bg = sky(); art = parliament(180, 132) + ground('#dfe8da'); }
    else if (kind === 'court') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#f1ede3"/>' + courtHall(150, 130) + '<path d="M0 196 h360" stroke="#ddd2bd" stroke-width="8"/>'; }
    else if (kind === 'govWorks') { bg = sky(); art = govWorks(180, 130) + ground('#dfe8da'); }
    else if (kind === 'vote') { bg = sky({ noSun: true }); art = wall('#efe9dd') + ballot(150, 150) + '<path d="M0 196 h360" stroke="#ddd2bd" stroke-width="6"/>'; }
    else if (kind === 'borrow') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#f4f0e6"/>' +
      '<rect x="30" y="128" width="300" height="16" rx="5" fill="#d9c9a8"/><path d="M54 144 v42 M306 144 v42" stroke="#c3b493" stroke-width="8"/>' +
      magazine(120, 118) + person(238, 112, .95, '#3d8a72') + person(300, 112, .95, '#6a86b8', true) + talkBubble(190, 74, .8) + '</g>'; }
    else if (kind === 'phone') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#f6efe4"/>' +
      '<rect x="24" y="126" width="312" height="14" rx="5" fill="#d9c9a8"/><path d="M48 140 v46 M312 140 v46" stroke="#c3b493" stroke-width="8"/>' +
      phone(116, 106) + '<ellipse cx="82" cy="120" rx="16" ry="6" fill="#e7c07a" stroke="#c08b32" stroke-width="1.8"/>' +
      person(238, 96, 1, '#a8763f') + person(300, 96, 1, '#6a86b8', true) + '</g>'; }
    else if (kind === 'share') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#f2f6f4"/>' +
      '<rect x="30" y="132" width="300" height="16" rx="5" fill="#d9c9a8"/><path d="M54 148 v38 M306 148 v38" stroke="#c3b493" stroke-width="8"/>' +
      laptop(180, 112) + person(96, 116, .95, '#3d8a72') + person(266, 116, .95, '#c08b32', true) + '</g>'; }
    else if (kind === 'bump') { bg = sky(); art = person(120, 150, 1.15, '#6a86b8') + person(236, 160, 1.05, '#c08b32', true) +
      '<path class="st-bob" d="M164 118 q16 -12 32 0" stroke="#3d8a72" stroke-width="3" fill="none" stroke-dasharray="5 5"/>' + heart(180, 104, .9) + ground(); }
    else if (kind === 'dialog') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#f4f1ea"/>' +
      person(104, 156, 1.15, '#3d8a72') + person(256, 156, 1.15, '#6a86b8', true) +
      talkBubble(104, 78, 1) + talkBubble(258, 96, .82) + '</g>'; }
    else if (kind === 'online') { bg = sky({ noSun: true }); art = '<rect y="0" width="360" height="230" fill="#eef3f6"/>' +
      '<rect x="86" y="66" width="188" height="118" rx="10" fill="#fffdf8" stroke="#c9bda0" stroke-width="2.4"/>' +
      '<rect x="86" y="66" width="188" height="22" rx="10" fill="#cfe0ec"/>' +
      '<rect x="104" y="100" width="86" height="40" rx="10" fill="#dff0f8" stroke="#9bb0bd" stroke-width="2"/>' +
      '<path d="M116 114 h60 M116 124 h40" stroke="#7d95b3" stroke-width="2.4" stroke-linecap="round"/>' +
      '<rect x="204" y="108" width="52" height="34" rx="8" fill="#f6e2bd" stroke="#c08b32" stroke-width="2"/>' +
      '<path d="M216 120 h28 M216 130 h18" stroke="#c08b32" stroke-width="2.4" stroke-linecap="round"/>' +
      shieldSmall(292, 118) + '</g>'; }
    else if (kind === 'bench') { bg = sky(); art = bench(150, 152) + person(258, 150, 1, '#c08b32', true) + ground(); }
    else if (kind === 'kaaba') {
      bg = sky({ noSun: true });
      art = '<circle cx="302" cy="40" r="17" fill="#f6e4b6"/>' +
        '<circle cx="310" cy="34" r="14" fill="#dcecf3"/>' +
        '<rect y="150" width="360" height="80" fill="#efe3cb"/>' +
        '<path d="M0 150 h360" stroke="#dccfae" stroke-width="3"/>' +
        '<g fill="#f7eedd" stroke="#ddcfae" stroke-width="2">' +
        [-150, -108, -66, 66, 108, 150].map(function (x) { return '<path d="M' + (180 + x) + ' 150 v-26 a13 13 0 0 1 26 0 v26z"/>'; }).join('') +
        '</g>' +
        '<g transform="translate(180,168)"><ellipse rx="86" ry="24" fill="none" stroke="#c9b48a" stroke-width="2" stroke-dasharray="6 6"/>' +
        '<rect x="-24" y="-58" width="48" height="58" rx="3" fill="#2b2118"/>' +
        '<rect x="-26" y="-34" width="52" height="9" fill="#e7c07a"/>' +
        '<rect x="-26" y="-22" width="52" height="4" fill="#c9a233" opacity=".7"/>' +
        '<rect x="-5" y="-20" width="12" height="20" fill="#e7c07a"/></g>' +
        [0, 1, 2, 3, 4, 5].map(function (i) {
          var a = -Math.PI / 2 + i * Math.PI / 3, x = 180 + Math.cos(a) * 86, y = 168 + Math.sin(a) * 24;
          return person(x, y - 20, .5, SHIRT[i % 4]);
        }).join('') +
        '<g transform="translate(38,120)"><rect width="8" height="52" fill="#e3d7bd"/><path d="M-3 -2 h14 l-7 -22z" fill="#c9a233"/></g>' +
        ground('#e6d8b6');
    }
    else if (kind === 'qibla') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#f7f3e8"/>' +
        '<g transform="translate(150,116)"><circle r="74" fill="#fffdf8" stroke="#d9c9a8" stroke-width="4"/>' +
        '<circle r="64" fill="none" stroke="#eadfc6" stroke-width="1.6"/>' +
        [0, 90, 180, 270].map(function (a, i) {
          var lbl = ['ش', 'ق', 'ج', 'غ'][i], rr = 50, x = Math.sin(a * Math.PI / 180) * rr, y = -Math.cos(a * Math.PI / 180) * rr;
          return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11" fill="#f1e7d2"/><text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#8a6b45" font-family="Tahoma">' + lbl + '</text>';
        }).join('') +
        '<g transform="rotate(135)"><path d="M0 -46 l8 30 l-8 -8 l-8 8z" fill="#c9584b"/><path d="M0 46 l8 -30 l-8 8 l-8 -8z" fill="#c9d3d8"/></g>' +
        '<circle r="5" fill="#2b2118"/></g>' +
        '<g transform="translate(266,96)"><rect x="-26" y="-26" width="52" height="52" rx="4" fill="#2b2118"/>' +
        '<rect x="-28" y="-8" width="56" height="9" fill="#e7c07a"/><text x="0" y="52" text-anchor="middle" font-size="13" font-weight="700" fill="#7a6a4f" font-family="Tahoma">کعبه</text></g>' +
        '<g transform="translate(258,44)"><path d="M-16 26 q-12 -30 16 -34 q28 4 16 34 q-16 8 -32 0z" fill="#dfeae0" stroke="#b9cfbd" stroke-width="2"/><text x="0" y="8" text-anchor="middle" font-size="12" font-weight="700" fill="#3d8a72" font-family="Tahoma">ایران</text></g>' +
        ground('#eae2cf');
    }
    else if (kind === 'masjidNabi') {
      bg = sky();
      art = '<g transform="translate(180,168)"><rect x="-84" y="-52" width="168" height="52" fill="#fbf3e2" stroke="#e0d3b8" stroke-width="2"/>' +
        '<path d="M-64 -6 v-22 a11 11 0 0 1 22 0 v22z M-11 -6 v-22 a11 11 0 0 1 22 0 v22z M42 -6 v-22 a11 11 0 0 1 22 0 v22z" fill="#eadfc6" stroke="#d8c8a6" stroke-width="1.6"/>' +
        '<path d="M-56 -52 q0 -34 56 -34 q56 0 56 34z" fill="#5aa88b" stroke="#3f8f6b" stroke-width="2"/>' +
        '<path d="M-4 -86 q4 -12 4 -18 q0 6 4 18z" fill="#e7c07a"/>' +
        '<g fill="#e3d7bd"><rect x="-104" y="-56" width="12" height="56"/><rect x="92" y="-56" width="12" height="56"/></g>' +
        '<g fill="#c9a233"><path d="M-108 -56 q6 -18 10 0z"/><path d="M96 -56 q6 -18 10 0z"/></g></g>' +
        palm(56, 196, .9) + palm(304, 198, .8) +
        [0, 1, 2, 3].map(function (i) { return person(126 + i * 34, 206, .62, SHIRT[i % 4]); }).join('') +
        '<g stroke="#8a9a93" stroke-width="2" fill="none" stroke-linecap="round"><path d="M64 66 q8 -8 16 0 M84 58 q8 -8 16 0"/></g>' +
        ground();
    }
    else if (kind === 'iraq') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#eef3ea"/>' +
        '<path d="M60 20 q70 -8 138 4 q58 12 104 -2 q30 -6 50 10 v126 q-44 14 -98 2 q-60 -12 -108 2 q-52 12 -86 -6z" fill="#e6dcbc" stroke="#d6caa4" stroke-width="2"/>' +
        '<path d="M0 176 h360 v54 H0z" fill="#cfe4ee"/>' +
        '<path d="M0 178 h360" stroke="#a9c8d9" stroke-width="2"/>' +
        '<path d="M136 22 q26 40 16 84 q-8 40 16 70" stroke="#7fb2d9" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M196 46 q22 32 12 68 q-8 34 12 62" stroke="#7fb2d9" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<g transform="translate(152,62)"><circle r="6" fill="#c9584b"/><text y="-12" text-anchor="middle" font-size="11" font-weight="700" fill="#5b4a33" font-family="Tahoma">بغداد</text></g>' +
        '<g transform="translate(102,106)"><circle r="6" fill="#c9584b"/><text y="-12" text-anchor="middle" font-size="11" font-weight="700" fill="#5b4a33" font-family="Tahoma">کربلا</text></g>' +
        '<g transform="translate(102,140)"><circle r="6" fill="#c9584b"/><text y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#5b4a33" font-family="Tahoma">نجف</text></g>' +
        '<g transform="translate(238,190)"><circle r="6" fill="#c9584b"/><text x="24" y="5" text-anchor="middle" font-size="11" font-weight="700" fill="#2f5568" font-family="Tahoma">بصره</text></g>' +
        '<g transform="translate(296,86)"><path d="M-16 26 q-12 -30 16 -34 q28 4 16 34 q-16 8 -32 0z" fill="#dfeae0" stroke="#b9cfbd" stroke-width="2"/>' +
        '<text y="8" text-anchor="middle" font-size="11" font-weight="700" fill="#3d8a72" font-family="Tahoma">ایران</text></g>' +
        '<text x="180" y="222" text-anchor="middle" font-size="11" font-weight="700" fill="#4a6b7d" font-family="Tahoma">خلیج فارس</text>';
    }
    else if (kind === 'haram') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#f4f0e4"/>' +
        '<g transform="translate(180,168)"><path d="M-104 0 h208 v26 h-208z" fill="#efe3cb" stroke="#dccfae" stroke-width="2"/>' +
        '<rect x="-78" y="-64" width="156" height="64" fill="#fbf3e2" stroke="#e0d3b8" stroke-width="2"/>' +
        '<path d="M-64 -6 v-24 a11 11 0 0 1 22 0 v24z M-11 -6 v-24 a11 11 0 0 1 22 0 v24z M42 -6 v-24 a11 11 0 0 1 22 0 v24z" fill="#eadfc6" stroke="#d8c8a6" stroke-width="1.6"/>' +
        '<path d="M-74 -64 q0 -52 74 -52 q74 0 74 52z" fill="#e7c07a" stroke="#c9a233" stroke-width="2.4"/>' +
        '<path d="M-2 -116 q4 -14 2 -22 q6 8 10 22z" fill="#c9a233"/>' +
        '<g fill="#5aa88b"><rect x="-102" y="-96" width="16" height="96" rx="4"/><rect x="86" y="-96" width="16" height="96" rx="4"/></g>' +
        '<g fill="#e7c07a"><path d="M-102 -96 q8 -22 16 0z"/><path d="M86 -96 q8 -22 16 0z"/></g>' +
        '<path d="M-6 -64 v-14" stroke="#c9a233" stroke-width="2"/></g>' +
        ground('#eae2cf') + palm(44, 196, .85) + palm(316, 194, .8) +
        [0, 1, 2, 3, 4].map(function (i) { return person(118 + i * 32, 204, .74, SHIRT[i % 4]); }).join('');
    }
    else if (kind === 'rashidin') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#f6f1e6"/>' +
        ['ابوبکر', 'عمر', 'عثمان', 'علی'].map(function (n, i) {
          var x = 18 + i * 84;
          return '<g transform="translate(' + x + ',58)"><rect width="74" height="100" rx="12" fill="#fffdf8" stroke="#d9c9a8" stroke-width="2.4"/>' +
            '<circle cx="37" cy="32" r="19" fill="' + SHIRT[i % 4] + '" opacity=".28"/>' +
            '<text x="37" y="38" text-anchor="middle" font-size="15" font-weight="700" fill="#5b4a33" font-family="Tahoma">' + fa(i + 1) + '</text>' +
            '<text x="37" y="80" text-anchor="middle" font-size="12.5" font-weight="700" fill="#7a6a4f" font-family="Tahoma">' + n + '</text></g>';
        }).join('') +
        '<path d="M60 176 h240" stroke="#c9b48a" stroke-width="3" stroke-dasharray="7 6"/>' +
        ground('#eae2cf');
    }
    else if (kind === 'palms') {
      bg = sky();
      art = '<path d="M0 178 q90 -22 180 0 q96 22 180 -6 v58 H0z" fill="#e2cfa4"/>' +
        [72, 132, 196, 268].map(function (x, i) { return palm(x, 186 - (i % 2) * 6, .95 + (i % 2) * .12); }).join('') +
        '<g transform="translate(300,168)"><ellipse rx="20" ry="8" fill="#c9a06a"/><ellipse cy="-6" rx="20" ry="8" fill="#d9b078"/>' +
        '<circle cx="-6" cy="-14" r="6" fill="#8a5a3c"/><circle cx="8" cy="-12" r="6" fill="#8a5a3c"/></g>' +
        '<text x="180" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#7a6a4f" font-family="Tahoma">نخلستان‌های خرما</text>' +
        ground('#e6d8b6');
    }
    else if (kind === 'scale') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#f2f6f2"/>' +
        '<g transform="translate(150,110)"><path d="M0 66 v-12" stroke="#8a6b45" stroke-width="6"/>' +
        '<path d="M-52 -34 h104" stroke="#8a6b45" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M0 58 v-92" stroke="#8a6b45" stroke-width="5"/>' +
        '<circle cx="0" cy="-40" r="6" fill="#c9a233"/>' +
        '<path d="M-52 -34 v10 M52 -34 v10" stroke="#8a6b45" stroke-width="3"/>' +
        '<path d="M-78 10 q26 18 52 0" stroke="#8a6b45" stroke-width="3" fill="none"/>' +
        '<path d="M26 10 q26 18 52 0" stroke="#8a6b45" stroke-width="3" fill="none"/>' +
        '<path d="M-70 -34 l-8 44 M-34 -34 l-8 44 M34 -34 l-8 44 M70 -34 l-8 44" stroke="#c3b493" stroke-width="1.6"/>' +
        '<ellipse cx="0" cy="68" rx="34" ry="7" fill="#d9cdb6"/></g>' +
        '<g transform="translate(270,150)"><ellipse rx="26" ry="10" fill="#e7c07a" stroke="#c08b32" stroke-width="2"/>' +
        '<ellipse cy="-8" rx="26" ry="10" fill="#f0d79a" stroke="#c08b32" stroke-width="2"/>' +
        '<path d="M-12 20 q12 8 24 0" stroke="#c08b32" stroke-width="2" fill="none"/></g>' +
        '<g transform="translate(66,152)"><rect x="-22" y="-18" width="44" height="34" rx="5" fill="#f6e2bd" stroke="#c08b32" stroke-width="2"/>' +
        '<path d="M-22 -8 h44" stroke="#c08b32" stroke-width="2"/><circle cy="-2" r="3" fill="#c08b32"/></g>' +
        ground('#dfe8da');
    }
    else if (kind === 'mihrab') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#eef1f4"/>' +
        '<g transform="translate(180,180)"><path d="M-96 0 v-96 q0 -60 96 -60 q96 0 96 60 V0z" fill="#2f5c4c" opacity=".16"/>' +
        '<path d="M-70 0 v-82 q0 -50 70 -50 q70 0 70 50 V0z" fill="#efe6d2" stroke="#c9b48a" stroke-width="3"/>' +
        '<path d="M-54 0 v-70 q0 -38 54 -38 q54 0 54 38 V0z" fill="#fbf6ea" stroke="#d9c9a8" stroke-width="2"/>' +
        '<path d="M-38 0 v-56 q0 -28 38 -28 q38 0 38 28 v56z" fill="#e7f1ea" stroke="#cfe0d6" stroke-width="2"/>' +
        '<path d="M0 -84 v-8" stroke="#8a6b45" stroke-width="2.4"/>' +
        '<g transform="translate(0,-66)"><path d="M-12 0 q12 12 24 0 l-4 14 h-16z" fill="#e7c07a" stroke="#c9a233" stroke-width="1.8"/>' +
        '<circle cy="6" r="4" fill="#f7d98c"/></g>' +
        '<ellipse cx="0" cy="4" rx="112" ry="8" fill="#d9cdb6" opacity=".7"/></g>' +
        '<text x="180" y="212" text-anchor="middle" font-size="12" font-weight="700" fill="#7a6a4f" font-family="Tahoma">مسجد کوفه</text>' +
        ground('#e7dfcd');
    }
    else if (kind === 'quranSpear') {
      bg = sky();
      art = '<path d="M0 178 q90 -22 180 0 q96 22 180 -6 v58 H0z" fill="#e7dcc0"/>' +
        [0, 1, 2, 3].map(function (i) {
          var x = 90 + i * 60, h = 104 - i * 6;
          return '<g transform="translate(' + x + ',182)"><path d="M0 0 v-' + h + '" stroke="#a8814d" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M0 -' + (h + 8) + ' l6 12 h-12z" fill="#c9a233"/>' +
            '<g transform="translate(0,-' + (h - 6) + ')"><rect x="-13" y="-20" width="26" height="30" rx="3" fill="#fffdf8" stroke="#c9a233" stroke-width="2"/>' +
            '<path d="M-6 -12 h12 M-6 -5 h12 M-6 2 h8" stroke="#c9a233" stroke-width="1.6" stroke-linecap="round"/></g></g>';
        }).join('') +
        ground('#e8d7ad') + [0, 1, 2, 3, 4].map(function (i) { return person(94 + i * 40, 206, .82, SHIRT[i % 4]); }).join('');
    }
    else if (kind === 'omavi') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#f6f0e6"/>' +
        '<g transform="translate(180,168)"><rect x="-104" y="-12" width="208" height="12" rx="4" fill="#c9b48a"/>' +
        '<rect x="-96" y="-64" width="192" height="52" fill="#fbf3e2" stroke="#e0d3b8" stroke-width="2"/>' +
        '<path d="M-64 -14 v-30 a11 11 0 0 1 22 0 v30z M-11 -14 v-30 a11 11 0 0 1 22 0 v30z M42 -14 v-30 a11 11 0 0 1 22 0 v30z" fill="#eadfc6" stroke="#d8c8a6" stroke-width="1.6"/>' +
        '<path d="M-50 -64 q0 -26 50 -26 q50 0 50 26z" fill="#c9a233" stroke="#a8862a" stroke-width="2"/>' +
        '<path d="M-24 0 v-26 q0 -16 24 -16 q24 0 24 16 v26z" fill="#8a6b45" opacity=".3"/></g>' +
        '<g transform="translate(286,64)"><path d="M-22 14 q0 -18 22 -18 q22 0 22 18z" fill="#e7c07a" stroke="#c9a233" stroke-width="2"/>' +
        '<circle cy="-8" r="4" fill="#c9a233"/><circle cx="-10" cy="-2" r="3.4" fill="#c9a233"/><circle cx="10" cy="-2" r="3.4" fill="#c9a233"/></g>' +
        '<g transform="translate(70,168)"><ellipse rx="18" ry="7" fill="#e7c07a" stroke="#c08b32" stroke-width="1.8"/><ellipse cy="-6" rx="18" ry="7" fill="#f0d79a" stroke="#c08b32" stroke-width="1.8"/></g>' +
        '<text x="180" y="206" text-anchor="middle" font-size="12" font-weight="700" fill="#7a6a4f" font-family="Tahoma">دربار بنی‌امیه</text>' +
        ground('#eae2cf');
    }
    else if (kind === 'caravan') {
      bg = sky();
      art = '<path d="M0 176 q60 -26 130 -4 q70 22 130 -12 q50 -18 100 4 v66 H0z" fill="#efdfb8"/>' +
        '<path d="M0 196 q70 -18 150 0 q80 18 210 -10 v44 H0z" fill="#e6d3a6"/>' +
        '<path d="M40 150 q60 -30 130 -10 q70 20 150 -6" stroke="#b9a06f" stroke-width="2.6" stroke-dasharray="7 7" fill="none"/>' +
        [0, 1, 2].map(function (i) {
          var x = 58 + i * 88, s = 1 - i * .06;
          return '<g transform="translate(' + x + ',168) scale(' + s + ')"><path d="M-18 0 q-6 -18 8 -18 q6 -14 18 -8 l14 4 q10 4 8 14 q-2 8 -12 8z" fill="#c9a06a" stroke="#a8814d" stroke-width="1.6"/>' +
            '<path d="M-14 0 v10 M-4 0 v10 M10 0 v10 M20 0 v10" stroke="#a8814d" stroke-width="3" stroke-linecap="round"/>' +
            '<path d="M26 -16 q6 -8 2 -16" stroke="#a8814d" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
        }).join('') +
        person(200, 176, .74, '#8a5a3c') + person(236, 180, .7, '#3d8a72', true) +
        '<circle cx="300" cy="44" r="18" fill="#f7d98c"/>' + ground('#e8d7ad');
    }
    else if (kind === 'nightPlot') {
      bg = '<rect width="360" height="230" fill="#2a3350"/>' +
        '<circle cx="296" cy="44" r="18" fill="#f6e4b6"/><circle cx="306" cy="38" r="15" fill="#2a3350"/>' +
        [22, 64, 106, 148, 214, 256, 330].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (24 + (i % 3) * 16) + '" r="1.8" fill="#ffffff" opacity=".8"/>'; }).join('') +
        '<rect y="164" width="360" height="66" fill="#3c4262"/>' +
        '<g transform="translate(196,150)"><rect x="-56" y="-40" width="112" height="40" fill="#4b5069"/><path d="M-64 -40 l64 -30 l64 30z" fill="#5a6078"/>' +
        '<rect x="-14" y="-22" width="28" height="22" fill="#f6cf7e"/></g>' +
        '<circle cx="196" cy="112" r="46" fill="#ffd98c" opacity=".16"/>' +
        [70, 100, 130].map(function (x, i) { return '<g transform="translate(' + x + ',176)"><circle r="10" fill="#2b2118"/><path d="M-13 24 q0 -18 13 -18 q13 0 13 18z" fill="#2b2118"/></g>'; }).join('') +
        '<g transform="translate(196,96)"><rect x="-13" y="-16" width="26" height="32" rx="3" fill="#e7c07a"/>' +
        '<path d="M-16 -20 h32 l-6 -8 h-20z" fill="#c9a233"/></g>';
      art = '<g transform="translate(58,196)"><path d="M0 0 v-40" stroke="#8a8f7a" stroke-width="3"/><path d="M0 -40 q-12 -16 -22 -12 q10 14 22 12z" fill="#6f8f6a"/></g>' +
        '<ellipse cx="196" cy="196" rx="34" ry="8" fill="#f6cf7e" opacity=".25"/>' +
        '<g transform="translate(304,178)"><path d="M-16 -14 h32 l-6 34 h-20z" fill="#8a8f7a"/><path d="M-14 -14 q2 -16 14 -16 q12 0 14 16z" fill="#6f8f6a"/></g>';
    }
    else if (kind === 'bedAli') {
      bg = '<rect width="360" height="230" fill="#eef2f7"/>' +
        '<rect y="168" width="360" height="62" fill="#dfe6ef"/>' +
        '<g transform="translate(74,64)"><rect width="80" height="62" rx="4" fill="#c7d8ea" stroke="#a8bccd" stroke-width="3"/>' +
        '<circle cx="52" cy="16" r="8" fill="#f6e4b6"/>' +
        [16, 40, 60].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (34 + (i % 2) * 14) + '" r="1.8" fill="#fff"/>'; }).join('') + '</g>';
      art = '<g transform="translate(196,150)"><rect x="-84" y="0" width="168" height="14" rx="6" fill="#b98f63"/>' +
        '<rect x="-80" y="-34" width="160" height="36" rx="8" fill="#f4f6fa" stroke="#d8dfe8" stroke-width="2"/>' +
        '<rect x="-80" y="-34" width="160" height="20" rx="8" fill="#9ec0a8"/>' +
        '<rect x="-80" y="-22" width="160" height="10" fill="#c9dbcd"/>' +
        '<rect x="46" y="-52" width="38" height="20" rx="8" fill="#fbfdfa" stroke="#d8dfe8" stroke-width="2"/>' +
        '<circle cx="34" cy="-40" r="11" fill="' + SKIN + '"/>' +
        '<path d="M23 -44 q11 -14 22 0 q-4 -12 -11 -12 q-7 0 -11 12z" fill="#3a2b22"/>' +
        '<path d="M28 -40 q6 3 12 0" stroke="#2b2118" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>' +
        '<g transform="translate(296,120)"><path d="M0 34 v-40" stroke="#b98f63" stroke-width="4"/><path d="M-18 -6 h36 l-8 -16 h-20z" fill="#f6cf7e" stroke="#c9a233" stroke-width="2"/></g>' +
        '<g transform="translate(320,180)"><path d="M-14 0 q14 -18 28 0 q-14 20 -28 0z" fill="#cfe0ec" stroke="#9bb0bd" stroke-width="2"/></g>';
    }
    else if (kind === 'welcomeMadinah') {
      bg = sky();
      art = '<path d="M0 186 h360 v44 H0z" fill="#e7dcc4"/>' +
        '<g transform="translate(180,188)"><rect x="-52" y="-92" width="104" height="92" fill="#fbf3e2" stroke="#e0d3b8" stroke-width="2"/>' +
        '<path d="M-30 -6 v-44 a30 30 0 0 1 60 0 v44z" fill="#efdfbe" stroke="#d8c8a6" stroke-width="2"/>' +
        '<path d="M-40 -92 q0 -26 40 -26 q40 0 40 26z" fill="#5aa88b" stroke="#3f8f6b" stroke-width="2"/></g>' +
        '<g transform="translate(180,74)"><rect x="-46" y="-14" width="92" height="18" rx="9" fill="#c9584b"/><text x="0" y="0" text-anchor="middle" font-size="11" font-weight="700" fill="#fffdf8" font-family="Tahoma">مدینه</text></g>' +
        [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return person(34 + i * 42, 204, i % 3 === 0 ? .56 : .64, SHIRT[i % 4], i % 2 === 0); }).join('') +
        palm(316, 196, .78) + palm(44, 200, .7) +
        '<g>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) {
          var x = 14 + i * 56, c = ['#c9584b', '#e7c07a', '#3f8f6b', '#6a86b8'][i % 4];
          return '<path d="M' + x + ' 18 l10 14 l-10 14 l-10 -14z" fill="' + c + '"/>';
        }).join('') + '</g>';
    }
    else if (kind === 'calendar') {
      bg = '<rect width="360" height="230" fill="#f4f1e6"/>';
      art = '<g transform="translate(180,110)"><rect x="-92" y="-64" width="184" height="128" rx="12" fill="#fffdf8" stroke="#d9c9a8" stroke-width="3"/>' +
        '<path d="M-92 -64 q92 -40 184 0 v-4 q-92 -40 -184 0z" fill="#c9584b"/>' +
        '<rect x="-92" y="-64" width="184" height="22" rx="10" fill="#c9584b"/>' +
        '<circle cx="-56" cy="-60" r="6" fill="#f7eedd"/><circle cx="56" cy="-60" r="6" fill="#f7eedd"/>' +
        '<text x="0" y="18" text-anchor="middle" font-size="42" font-weight="800" fill="#3d8a72" font-family="Tahoma">۱۴۰۴</text>' +
        '<text x="0" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="#8a6b45" font-family="Tahoma">هجری شمسی</text>' +
        '<path d="M-84 96 h168" stroke="#d9c9a8" stroke-width="3"/>' +
        [0, 1, 2, 3, 4].map(function (i) { return '<circle cx="' + (-84 + i * 42) + '" cy="96" r="5" fill="#c9a233"/>'; }).join('') +
        '<text x="-84" y="118" text-anchor="middle" font-size="11" fill="#8a6b45" font-family="Tahoma">هجرت</text>' +
        '<text x="84" y="118" text-anchor="middle" font-size="11" fill="#8a6b45" font-family="Tahoma">امسال</text></g>';
    }
    else if (kind === 'peaceMakkah') {
      bg = sky({ noSun: true });
      art = '<circle cx="296" cy="44" r="17" fill="#f6e4b6"/>' +
        '<g transform="translate(180,176)"><ellipse rx="80" ry="18" fill="#e6d8b6"/>' +
        '<rect x="-22" y="-52" width="44" height="52" rx="3" fill="#2b2118"/>' +
        '<rect x="-24" y="-32" width="48" height="8" fill="#e7c07a"/>' +
        '<rect x="-4" y="-18" width="10" height="18" fill="#e7c07a"/>' +
        '<g transform="translate(0,-52)"><path d="M0 0 v-32" stroke="#8a6b45" stroke-width="3"/><path d="M0 -32 q22 -10 34 2 q-20 6 -34 -2z" fill="#fbfdfa" stroke="#d9c9a8" stroke-width="1.6"/></g></g>' +
        '<g stroke="#fbfdfa" stroke-width="2" fill="none" stroke-linecap="round"><path d="M96 74 q8 -8 16 0 M112 64 q8 -8 16 0"/><path d="M236 62 q8 -8 16 0"/></g>' +
        [0, 1, 2, 3, 4].map(function (i) { return person(58 + i * 56, 200, .58, SHIRT[i % 4], i % 2 === 1); }).join('') +
        ground('#e6d8b6');
    }
    else if (kind === 'character') {
      bg = sky({ noSun: true });
      art = '<rect y="0" width="360" height="230" fill="#f7f4ea"/>' +
        '<g transform="translate(92,74)"><rect x="-52" y="-34" width="104" height="104" rx="14" fill="#fffdf8" stroke="#d9c9a8" stroke-width="2"/>' +
        '<path d="M-26 14 h52 v26 h-52z" fill="#e7c07a" stroke="#c9a233" stroke-width="2"/><path d="M-16 14 q0 -20 16 -20 q16 0 16 20z" fill="#e8c4a0"/>' +
        '<text x="0" y="60" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8a6b45" font-family="Tahoma">ساده‌زیستی</text></g>' +
        '<g transform="translate(266,74)"><rect x="-52" y="-34" width="104" height="104" rx="14" fill="#fffdf8" stroke="#d9c9a8" stroke-width="2"/>' +
        heart(0, -12, 1.5) + person(-24, 30, .5, '#3d8a72') + person(22, 30, .5, '#c08b32', true) +
        '<text x="0" y="60" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8a6b45" font-family="Tahoma">مهربانی</text></g>' +
        '<g transform="translate(92,176)"><rect x="-52" y="-34" width="104" height="76" rx="14" fill="#fffdf8" stroke="#d9c9a8" stroke-width="2"/>' +
        '<circle cy="-4" r="17" fill="#f7d98c" stroke="#c9a233" stroke-width="2"/>' +
        '<circle cx="-6" cy="-7" r="2" fill="#2b2118"/><circle cx="6" cy="-7" r="2" fill="#2b2118"/>' +
        '<path d="M-7 2 q7 6 14 0" stroke="#2b2118" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<text x="0" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8a6b45" font-family="Tahoma">خوش‌رویی</text></g>' +
        '<g transform="translate(266,176)"><rect x="-52" y="-34" width="104" height="76" rx="14" fill="#fffdf8" stroke="#d9c9a8" stroke-width="2"/>' +
        '<path d="M0 -22 q18 0 18 16 q0 14 -18 22 q-18 -8 -18 -22 q0 -16 18 -16z" fill="#cfe0ec" stroke="#8fa9bd" stroke-width="2"/>' +
        '<path d="M0 -12 v24 M-9 -2 h18" stroke="#8fa9bd" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="0" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8a6b45" font-family="Tahoma">استواری</text></g>';
    }
    else {
      /* صحنه‌های فصل ۱ و عمومی */
      bg = sky();
      if (kind === 'tv') art = '<g transform="translate(96,64)"><rect width="168" height="106" rx="12" fill="#2f4a58"/><rect x="9" y="9" width="150" height="88" rx="8" fill="#8fd3e8"/>' +
        '<path d="M40 52 q22 -18 44 0 q22 18 44 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>' +
        '<g transform="translate(286,52)"><path d="M0 0 l-16 22 h12 l-8 24 24 -30 h-12z" fill="#e7c07a" stroke="#c08b32" stroke-width="2"/></g>' + ground();
      else if (kind === 'friends') art = person(112, 138, 1.35, '#3d8a72') + person(248, 138, 1.35, '#c08b32', true) +
        '<path d="M168 96 q22 -26 44 0" stroke="#c08b32" stroke-width="3" fill="none" stroke-dasharray="6 6"/>' + heart(180, 78, 1.1) + ground();
      else if (kind === 'gift') art = '<g transform="translate(126,92)"><rect width="108" height="78" rx="8" fill="#e7b9c6"/><rect y="26" width="108" height="14" fill="#c08b32" opacity=".8"/>' +
        '<rect x="46" width="16" height="78" fill="#c08b32" opacity=".8"/><path d="M54 0 q-26 -22 -34 -6 q-6 14 34 6z" fill="#c08b32"/><path d="M54 0 q26 -22 34 -6 q6 14 -34 6z" fill="#c08b32"/></g>' + spark(258, 84, 1.1) + ground();
      else if (kind === 'sound') art = '<g transform="translate(120,96)"><path d="M0 0 h20 l26 -22 v68 l-26 -22 H0z" fill="#6a86b8"/></g>' +
        '<g stroke="#c08b32" stroke-width="4" fill="none" stroke-linecap="round"><path d="M182 78 q18 18 0 36"/><path d="M198 66 q28 30 0 60"/></g>' + person(268, 140, 1.2, '#a8763f', true) + ground();
      else if (kind === 'prize') art = '<g transform="translate(96,74)"><rect width="150" height="100" rx="10" fill="#fffdf8" stroke="#c08b32" stroke-width="3"/>' +
        '<path d="M18 30 h114 M18 50 h114 M18 70 h78" stroke="#d9d3c3" stroke-width="4" stroke-linecap="round"/></g>' + spark(270, 76, 1.5) + spark(296, 112, 1.1) + ground();
      else if (kind === 'class') art = '<g transform="translate(56,44)"><rect width="248" height="74" rx="8" fill="#2f5c4c"/><path d="M22 26 h96 M22 46 h150" stroke="#eaf6f1" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>' +
        person(96, 168, 1.15) + person(180, 168, 1.15, '#c08b32') + person(264, 168, 1.15, '#6a86b8') + ground();
      else if (kind === 'dark') art = '<g transform="translate(84,54)"><circle cx="0" cy="0" r="30" fill="#f6e4b6"/><circle cx="12" cy="-8" r="26" fill="#eaf6f1"/></g>' +
        '<g transform="translate(196,64)"><rect width="96" height="118" rx="6" fill="#7a5a3a"/><rect x="8" y="8" width="80" height="102" rx="4" fill="#3a2b22"/><circle cx="80" cy="60" r="4" fill="#e7c07a"/></g>' + person(128, 166, 1.05, '#6a86b8') + ground();
      else if (kind === 'pencil') art = '<g transform="translate(120,66) rotate(-18)"><rect width="120" height="26" rx="4" fill="#e7c07a"/><path d="M0 0 l-26 13 l26 13z" fill="#f0c6a2"/><path d="M-22 10 l-4 3 4 3z" fill="#2b2118"/><rect x="108" width="14" height="26" rx="3" fill="#e2607a"/></g>' +
        '<g transform="translate(258,110)"><circle r="24" fill="#fffdf8" stroke="#c08b32" stroke-width="3"/><text x="0" y="9" text-anchor="middle" font-size="26" fill="#c08b32" font-family="Tahoma">?</text></g>' + ground();
      else if (kind === 'crowd') art = [0, 1, 2, 3, 4, 5].map(function (i) { return person(58 + i * 50, 152, .84, SHIRT[i % 4]); }).join('') + ground();
      else if (kind === 'group') art = [[92, 132], [180, 100], [268, 132]].map(function (p, i) { return person(p[0], p[1], 1.05, SHIRT[i]); }).join('') +
        '<g stroke="#c08b32" stroke-width="3" stroke-dasharray="5 5" fill="none"><path d="M112 118 q30 -16 62 0"/><path d="M198 118 q30 16 62 0"/></g>' + heart(180, 66, 1) + ground();
      else if (kind === 'shop') art = '<g transform="translate(74,70)"><rect width="180" height="86" rx="8" fill="#e8eff6"/><path d="M0 26 h180" stroke="#b9cfe0" stroke-width="4"/><rect x="16" y="36" width="46" height="40" rx="4" fill="#cfe0ec"/><rect x="74" y="36" width="46" height="40" rx="4" fill="#cfe0ec"/></g>' +
        '<g transform="translate(240,140)"><path d="M0 0 h20 l14 40 h56 l12 -30" stroke="#6a86b8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="42" cy="52" r="6" fill="#6a86b8"/><circle cx="84" cy="52" r="6" fill="#6a86b8"/></g>' + ground();
      else if (kind === 'hospital') art = '<g transform="translate(112,70)"><rect width="136" height="96" rx="10" fill="#eef6f2" stroke="#b9d8cb" stroke-width="3"/><path d="M68 16 v64 M36 48 h64" stroke="#d05a4b" stroke-width="12" stroke-linecap="round"/></g>' +
        [0, 1, 2].map(function (i) { return person(64 + i * 46, 192, .8, '#8fb8c9'); }).join('') + ground();
      else if (kind === 'team') art = [[100, 132], [180, 118], [260, 132]].map(function (p, i) { return person(p[0], p[1], 1.1, SHIRT[i]); }).join('') +
        '<circle cx="180" cy="176" r="12" fill="#fff" stroke="#3a2b22" stroke-width="2"><animate attributeName="cy" values="176;166;176" dur="1.6s" repeatCount="indefinite"/></circle>' + ground();
      else if (kind === 'field') art = '<path d="M30 190 q150 -60 300 0" stroke="#9ec6a9" stroke-width="6" fill="none"/>' +
        '<g transform="translate(60,96)"><rect width="54" height="40" rx="4" fill="#cfe0ec"/><path d="M6 8 h42 M6 20 h42 M6 32 h28" stroke="#8fa9bd" stroke-width="3"/></g>' + person(220, 150, 1.2, '#3d8a72', true) + ground();
      else art = '<g transform="translate(96,74)"><rect width="168" height="104" rx="10" fill="#fffdf8" stroke="#c08b32" stroke-width="3"/>' +
        '<path d="M24 30 h120 M24 52 h120 M24 74 h84" stroke="#d9d3c3" stroke-width="4" stroke-linecap="round"/></g>' + spark(276, 82, 1.2) + ground();
    }
    return svg(360, 230, DEFS_SVG + bg + art);
  }
  function sceneKind(t) {
    t = String(t || '');
    if (/دجله|فرات|بین‌النّهرین|بصره|بغداد|عراق|خلیج فارس/.test(t)) return 'iraq';
    if (/حرم|گنبد|گلدسته|نجف/.test(t)) return 'haram';
    if (/نخلستان|خرما|نخل/.test(t)) return 'palms';
    if (/خلفای راشدین|ابوبکر|بیعت|سقیفه|غدیر/.test(t)) return 'rashidin';
    if (/ترازو|عدالت|بیت‌المال|ساده‌زیستی/.test(t)) return 'scale';
    if (/محراب|مسجد کوفه|نماز صبح|ابن‌ملجم/.test(t)) return 'mihrab';
    if (/نیزه|قرآن‌ها/.test(t)) return 'quranSpear';
    if (/بنی‌امیه|معاویه|یزید|دربار|کاخ/.test(t)) return 'omavi';
    if (/حیاط مدرسه|شیر آب|قطره|سرایدار/.test(t)) return 'tap';
    if (/مسواک|دستشویی|سینک/.test(t)) return 'brush';
    if (/لباس|ماشین لباسشویی|شویید/.test(t)) return 'laundry';
    if (/باغچه|آبیاری|قطره‌ای|کشتزار/.test(t)) return 'garden';
    if (/بطری|نیمه‌پر|یخدان/.test(t)) return 'bottle';
    if (/رودخانه|زباله|طبیعت|پلاستیکی/.test(t)) return 'river';
    if (/معدن|سنگ آهن/.test(t)) return 'mine';
    if (/کاغذ|کاغذسازی|نیشکر/.test(t)) return 'papermill';
    if (/نفت خام|پتروشیمی|چاه/.test(t)) return 'oil';
    if (/لوله|بشکه|پلاستیکی کارخانه/.test(t)) return 'plastic';
    if (/پنبه|کشاورز|مزرعه/.test(t)) return 'cotton';
    if (/فرش|فروشگاه فرش/.test(t)) return 'carpet';
    if (/کارخانه|ذوب|صنعت|موادّ|اوّلیه|کالا/.test(t)) return 'factory';
    if (/قطار|ریل|واگن|راهبر|باری|ایستگاه/.test(t)) return 'train';
    if (/هواپیما|پرواز|خلبان|فرودگاه/.test(t)) return 'planeCargo';
    if (/کشتی|بندر|ناخدا|دریا|بارگیری|صادرات|واردات/.test(t)) return 'ship';
    if (/دوچرخه|کلاه ایمنی|پیاده|جادّهٔ اصلی/.test(t)) return 'bike';
    if (/مترو|ترافیک|شهری/.test(t)) return 'metro';
    if (/جادّه|پل|کارگر|ساختن|شهرداری/.test(t)) return 'road';
    if (/نماینده|مجلس|بودجه|مقننه|قانون|سربازی|مقرّرات/.test(t)) return 'parliament';
    if (/دادگاه|قاضی|شکایت|تخلف|قضائیه|اختلاف/.test(t)) return 'court';
    if (/دولت|وزیر|رئیس‌جمهور|مجریه|اجرا|روابط|صادرات را/.test(t)) return 'govWorks';
    if (/رأی|انتخاب|صندوق/.test(t)) return 'vote';
    if (/فضای مجازی|ناشناس|اطلاعات شخصی|عکس و نشانی/.test(t)) return 'online';
    if (/مجله|هم‌کلاسی روی میز|ورق بزن/.test(t)) return 'borrow';
    if (/تلفن همراه|زنگ می‌زند|مهمانی/.test(t)) return 'phone';
    if (/کامپیوتر|کتاب تو استفاده/.test(t)) return 'share';
    if (/تنه زده|برخورد|بی‌توجهی کرده/.test(t)) return 'bump';
    if (/حرف او را می‌بری|قطع کردن سخن|گفت‌وگو|توضیح می‌دهد/.test(t)) return 'dialog';
    if (/خوراکی|زنگ تفریح|گرسنه/.test(t)) return 'bench';
    if (/تلویزیون|برق|خاموش/.test(t)) return 'tv';
    if (/دوری|می‌رود|سفر|نمی‌بینی/.test(t)) return 'friends';
    if (/هدیه/.test(t)) return 'gift';
    if (/صدا|ناگهان|درِ اتاق/.test(t)) return 'sound';
    if (/تشکر|مسابقه|برنده|جایزه/.test(t)) return 'prize';
    if (/کلاس|آموزگار|درس|تکلیف|مدرسه/.test(t)) return 'class';
    if (/تاریکی|شب/.test(t)) return 'dark';
    if (/مدادرنگی|گم|لوازم/.test(t)) return 'pencil';
    if (/صف|خریدار|فروشگاه|نانوایی/.test(t)) return 'shop';
    if (/بیمار|مطب|درمان/.test(t)) return 'hospital';
    if (/فوتبال|تیم|اردو|برنامه‌ریزی|تقسیم کار/.test(t)) return 'team';
    if (/سیل|همدردی|کمک/.test(t)) return 'field';
    if (/چند نفر|جمع/.test(t)) return 'crowd';
    return 'book';
  }

  function faceKind(t) {
    t = String(t || '');
    if (/شادی|رضایت|خوشحال|شاد/.test(t)) return 'joy';
    if (/دلتنگی|غم|ناراحت|اندوه/.test(t)) return 'sad';
    if (/خشم|عصبانی|ناراحتی/.test(t)) return 'anger';
    if (/ترس|تعجّب|تعجب/.test(t)) return 'fear';
    if (/خجالت/.test(t)) return 'shy';
    return 'surprise';
  }
  function actPict(t) {
    t = String(t || '');
    if (/کمک|جست‌وجو|یاری|شریک|کنارش|توضیح|حوصله|درک/.test(t))
      return '<g transform="translate(70,26)">' + heart(0, -2, 1.05, '#e2607a') +
        '<path d="M-22 14 q22 12 44 0" stroke="#3d8a72" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-26" cy="12" r="4" fill="#3d8a72"/><circle cx="26" cy="12" r="4" fill="#3d8a72"/></g>';
    if (/مسخره|بخندم|سرزنش|برچسب|توهین/.test(t))
      return '<g transform="translate(70,26)"><circle r="18" fill="#ffd9a8" stroke="#c98f52" stroke-width="2.2"/>' +
        '<circle cx="-6" cy="-4" r="2" fill="#2b2118"/><circle cx="6" cy="-4" r="2" fill="#2b2118"/>' +
        '<path d="M-7 8 q7 -6 14 0" stroke="#2b2118" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M-14 -12 l6 4" stroke="#2b2118" stroke-width="2.2" stroke-linecap="round"/><path d="M14 -12 l-6 4" stroke="#2b2118" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M24 -18 l12 12 M36 -18 l-12 12" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></g>';
    if (/بی‌توجه|بی‌تفاوت|تنها|رهایش|ساکت/.test(t))
      return '<g transform="translate(70,26)"><circle r="18" fill="#eef2ef" stroke="#b9c6c0" stroke-width="2.2"/>' +
        '<path d="M-8 -6 l6 6 -6 6 M8 -6 l-6 6 6 6" stroke="#8a9a93" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
    if (/می‌برم|مال من|دست من|زودتر|می‌گیرم|باید همین|خودم/.test(t))
      return '<g transform="translate(70,26)"><path d="M-24 12 q6 -14 20 -14 q14 0 20 14" stroke="#c0392b" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<rect x="-16" y="-24" width="34" height="26" rx="8" fill="#fdeceb" stroke="#c0392b" stroke-width="2.2"/>' +
        '<path d="M-10 -12 h22 M-6 -4 h14" stroke="#c0392b" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M20 -26 l14 14 M34 -26 l-14 14" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round"/></g>';
    if (/آب|شیر|مسواک|بطری|شلنگ|قطره|آبیاری|رودخانه|قنات|چاه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M0 -18 C10 -2 16 6 16 14 A16 16 0 0 1 -16 14 C-16 6 -10 -2 0 -18 Z" fill="#bfe4f5" stroke="#5aa8cd" stroke-width="2.6"/>' +
        '<path d="M-7 12 q7 6 14 0" stroke="#5aa8cd" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-26" cy="20" r="4" fill="#bfe4f5" stroke="#5aa8cd" stroke-width="1.6"/>' +
        '<circle cx="26" cy="22" r="3" fill="#bfe4f5" stroke="#5aa8cd" stroke-width="1.6"/></g>';
    if (/وانت|کامیون|نیسان|تریلی|ماشین|بار می‌برم|حمل/.test(t))
      return '<g transform="translate(70,28)">' +
        '<rect x="-34" y="-14" width="40" height="24" rx="3" fill="#e7eef7" stroke="#7d95b3" stroke-width="2.2"/>' +
        '<path d="M6 -6 h16 l10 12 v4 h-26 z" fill="#4a90c2" stroke="#2b6cb0" stroke-width="2"/>' +
        '<rect x="10" y="-2" width="9" height="7" rx="1.5" fill="#dceaf6"/>' +
        '<circle cx="-24" cy="13" r="6" fill="#2f3640"/><circle cx="2" cy="13" r="6" fill="#2f3640"/><circle cx="24" cy="13" r="6" fill="#2f3640"/></g>';
    if (/قطار|راهبر|ریل|باری|واگن|ایستگاه/.test(t))
      return '<g transform="translate(70,28)">' +
        '<rect x="-34" y="-14" width="50" height="24" rx="5" fill="#4a90c2"/><rect x="16" y="-10" width="18" height="20" rx="4" fill="#2b6cb0"/>' +
        '<rect x="-26" y="-8" width="12" height="10" rx="2" fill="#dceaf6"/><rect x="-8" y="-8" width="12" height="10" rx="2" fill="#dceaf6"/>' +
        '<circle cx="-22" cy="13" r="6" fill="#2f3640"/><circle cx="6" cy="13" r="6" fill="#2f3640"/><circle cx="26" cy="13" r="6" fill="#2f3640"/>' +
        '<path d="M-40 20 H44" stroke="#b9c6d6" stroke-width="3" stroke-linecap="round"/></g>';
    if (/هواپیما|پرواز|خلبان|فرودگاه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-30 4 L18 -6 L34 -2 L20 6 L-6 10 Z" fill="#e7eef7" stroke="#7d95b3" stroke-width="2.2"/>' +
        '<path d="M-4 2 L-16 -14 L-8 -14 L8 -2 Z" fill="#cfdced" stroke="#7d95b3" stroke-width="1.8"/>' +
        '<path d="M-2 8 L-12 22 L-4 22 L10 10 Z" fill="#cfdced" stroke="#7d95b3" stroke-width="1.8"/>' +
        '<path d="M-38 8 q10 -6 20 -2" stroke="#b9c6d6" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>';
    if (/کشتی|بندر|ناخدا|دریا|بارگیری/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-32 6 H32 L22 20 H-22 Z" fill="#2f5d7c"/>' +
        '<rect x="-16" y="-10" width="30" height="16" rx="3" fill="#e7eef7" stroke="#9db2c6" stroke-width="2"/>' +
        '<rect x="-6" y="-20" width="10" height="10" rx="2" fill="#c9d8ea" stroke="#9db2c6" stroke-width="2"/>' +
        '<path d="M-42 24 q10 -6 20 0 q10 6 20 0 q10 -6 20 0" stroke="#5aa8cd" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>';
    if (/دوچرخه|پیاده|کلاه ایمنی|مسیر/.test(t))
      return '<g transform="translate(70,26)">' +
        '<circle cx="-18" cy="8" r="11" fill="none" stroke="#3d5a80" stroke-width="3"/><circle cx="18" cy="8" r="11" fill="none" stroke="#3d5a80" stroke-width="3"/>' +
        '<path d="M-18 8 L-2 -8 L10 8 M-2 -8 L18 8" stroke="#3d5a80" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-2" cy="-14" r="5" fill="#e0a63f"/></g>';
    if (/مترو|ترافیک|شهری/.test(t))
      return '<g transform="translate(70,26)">' +
        '<rect x="-30" y="-16" width="60" height="26" rx="8" fill="#e7eef7" stroke="#7d95b3" stroke-width="2.4"/>' +
        '<rect x="-22" y="-9" width="14" height="11" rx="2" fill="#bfd6ea"/><rect x="-2" y="-9" width="14" height="11" rx="2" fill="#bfd6ea"/>' +
        '<circle cx="-20" cy="14" r="4" fill="#3a4a5a"/><circle cx="20" cy="14" r="4" fill="#3a4a5a"/>' +
        '<path d="M-36 22 H36" stroke="#b9c6d6" stroke-width="3" stroke-linecap="round"/></g>';
    if (/جادّه|پل|ساختن|کارگر|شهرداری/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-36 12 H36" stroke="#9aa3ad" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M-30 12 H30" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round"/>' +
        '<rect x="6" y="-20" width="22" height="14" rx="3" fill="#e0a63f"/><circle cx="12" cy="-3" r="4" fill="#3a3a3a"/><circle cx="24" cy="-3" r="4" fill="#3a3a3a"/></g>';
    if (/کارخانه|ذوب آهن|پتروشیمی|صنعت|معدن|موادّ|اوّلیه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-30 16 V-6 L-14 -6 V-16 L2 -6 V-16 L18 -6 V16 Z" fill="#dbe4ef" stroke="#8c9bb0" stroke-width="2.2"/>' +
        '<rect x="-22" y="4" width="10" height="10" rx="2" fill="#a7b6c9"/><rect x="-4" y="4" width="10" height="10" rx="2" fill="#a7b6c9"/>' +
        '<path d="M18 -8 q6 -10 12 -4" stroke="#b9c6c0" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>';
    if (/قانون|مجلس|نماینده|بودجه|مقرّرات|قاعده|مقنّنه|مقننه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<rect x="-20" y="-22" width="40" height="44" rx="4" fill="#fffdf8" stroke="#c08b32" stroke-width="2.4"/>' +
        '<path d="M-12 -12 H12 M-12 -2 H12 M-12 8 H4" stroke="#c08b32" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="16" cy="16" r="8" fill="#eefaf1" stroke="#3d8a72" stroke-width="2"/></g>';
    if (/دادگاه|قاضی|شکایت|تخلف|قضائیه|اختلاف/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M0 -20 V16 M-16 16 H16" stroke="#b98b3f" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-24 -12 H24" stroke="#b98b3f" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-24 -12 L-32 4 H-16 Z" fill="#eef4fb" stroke="#b98b3f" stroke-width="2"/>' +
        '<path d="M24 -12 L16 4 H32 Z" fill="#eef4fb" stroke="#b98b3f" stroke-width="2"/></g>';
    if (/دولت|وزیر|رئیس‌جمهور|اجرا|مجریه|مجریّه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-30 16 V-2 L0 -18 L30 -2 V16 Z" fill="#eef4fb" stroke="#7d95b3" stroke-width="2.4"/>' +
        '<rect x="-8" y="2" width="16" height="14" rx="2" fill="#bfd6ea"/>' +
        '<circle cx="0" cy="-6" r="4" fill="#7d95b3"/></g>';
    if (/رأی|انتخاب|صندوق|مردم/.test(t))
      return '<g transform="translate(70,26)">' +
        '<rect x="-22" y="-8" width="44" height="28" rx="5" fill="#cfe6d5" stroke="#86b79a" stroke-width="2.4"/>' +
        '<rect x="-9" y="-16" width="18" height="9" rx="2" fill="#5d8a70"/>' +
        '<rect x="-6" y="-34" width="12" height="16" rx="2" fill="#fffdf8" stroke="#c9bda0" stroke-width="1.8"/></g>';
    if (/اجازه|محترمانه|ببخشید|معذرت|لطفاً|خواهش/.test(t))
      return '<g transform="translate(70,26)"><rect x="-26" y="-16" width="52" height="30" rx="9" fill="#fffdf8" stroke="#c08b32" stroke-width="2.6"/>' +
        '<path d="M-14 -16 v-12 h14 v12" fill="#fdf3e3" stroke="#c08b32" stroke-width="2.4"/>' +
        '<path d="M-16 14 l-6 11 19 -11z" fill="#fffdf8" stroke="#c08b32" stroke-width="2.6"/>' +
        '<path d="M-14 -4 h28 M-14 6 h18" stroke="#c08b32" stroke-width="2.6" stroke-linecap="round"/></g>';
    return '<g transform="translate(70,26)"><circle r="17" fill="#eef8f4" stroke="#9db8ae" stroke-width="2.2"/>' +
      '<path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill="#cfe3d9" stroke="#9db8ae" stroke-width="1.8"/></g>';
  }
  var BPN = 0;
  /* نشانهٔ تصویری هر دسته: صحنهٔ کوچک با آسمان، زمین، سایه و جزئیات */
  function bucketPict(t) {
    t = String(t || '');
    var id = 'bk' + (++BPN);
    function u(k) { return 'url(#' + id + k + ')'; }
    var DEF = '<defs>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="SKY1"/><stop offset="1" stop-color="SKY2"/></linearGradient>' +
      '<linearGradient id="' + id + 'n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="GND1"/><stop offset="1" stop-color="GND2"/></linearGradient>' +
      '<linearGradient id="' + id + 'o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="GOLD1"/><stop offset=".55" stop-color="GOLD2"/><stop offset="1" stop-color="GOLD3"/></linearGradient>' +
      '<linearGradient id="' + id + 't" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc0a2"/><stop offset="1" stop-color="#2b7a61"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf6"/><stop offset="1" stop-color="#8ec9e4"/></linearGradient>' +
      '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'l"><stop offset="0" stop-color="#fff3cf" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7ad" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    function paint(d) {
      return DEF.replace('SKY1', d[0]).replace('SKY2', d[1]).replace('GND1', d[2]).replace('GND2', d[3])
        .replace('GOLD1', d[4] || '#fdf1cf').replace('GOLD2', d[5] || '#e9c47c').replace('GOLD3', d[6] || '#c79a4c');
    }
    function frame(d, inner, o) {
      o = o || {};
      var sky = '<rect width="140" height="52" rx="9" fill="' + u('s') + '"/>';
      var glow = o.glow === false ? '' : '<circle cx="' + (o.gx == null ? 108 : o.gx) + '" cy="' + (o.gy == null ? 12 : o.gy) + '" r="26" fill="' + u('l') + '"/>';
      var ground = '<path d="M0 35 q35 -6 70 0 q35 6 70 -2 V52 H0Z" fill="' + u('n') + '"/>' +
        '<path d="M0 35 q35 -6 70 0 q35 6 70 -2" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/>';
      return paint(d) + sky + glow + ground + inner;
    }
    function shadow(cx, rx) {
      return '<ellipse cx="' + cx + '" cy="42.5" rx="' + rx + '" ry="3.4" fill="#7d6a4a" opacity=".16"/>';
    }
    /* ردیف طاق‌های کوچک رواق مسجد در افق */
    function arcade(y, x0, x1, step, col) {
      var out = '', x;
      for (x = x0; x <= x1; x += step) out += '<path d="M' + (x - 3.6) + ' ' + y + ' v-3 a3.6 3.6 0 0 1 7.2 0 v3z" fill="' + col + '"/>';
      return out;
    }
    /* گنبد ترک‌دار */
    function dome(cx, base, r, h, fill, rib, finial) {
      var out = '<path d="M' + (cx - r) + ' ' + base + ' a' + r + ' ' + h + ' 0 0 1 ' + (2 * r) + ' 0z" fill="' + fill + '"/>';
      for (var i = -2; i <= 2; i++) out += '<path d="M' + cx + ' ' + (base - h) + ' q' + (i * r / 3) + ' ' + (h * .45) + ' ' + (i * r / 2.2) + ' ' + h + '" stroke="' + rib + '" stroke-width="1.1" fill="none" opacity=".55"/>';
      out += '<path d="M' + (cx - r) + ' ' + base + ' a' + r + ' ' + h + ' 0 0 1 ' + (2 * r) + ' 0" fill="none" stroke="#b8a075" stroke-width="1.1"/>';
      if (finial) out += '<path d="M' + cx + ' ' + (base - h) + ' v-4.4" stroke="#c79a4c" stroke-width="1.6" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + (base - h - 5.6) + '" r="1.9" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width=".9"/>';
      return out;
    }
    /* گلدسته */
    function tower(x, top, base, w, body, cap) {
      return '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (base - top) + '" rx="1.4" fill="' + body + '" stroke="#a89272" stroke-width=".9"/>' +
        '<rect x="' + (x - 1.6) + '" y="' + (top + (base - top) * .5) + '" width="' + (w + 3.2) + '" height="2.2" rx="1.1" fill="' + cap + '" stroke="#a89272" stroke-width=".6"/>' +
        '<path d="M' + (x - 1.8) + ' ' + top + ' q' + ((w + 3.6) / 2) + ' -6.4 ' + (w + 3.6) + ' 0z" fill="' + cap + '" stroke="#a89272" stroke-width=".8"/>' +
        '<circle cx="' + (x + w / 2) + '" cy="' + (top - 6.4) + '" r="1.5" fill="#f7dfa4" stroke="#b08b45" stroke-width=".7"/>';
    }
    function star(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff7dc" opacity=".9"/>'; }
    function bird(x, y) { return '<path d="M' + (x - 3) + ' ' + y + ' q3 -2.6 6 0" fill="none" stroke="#7b8b93" stroke-width="1.1" stroke-linecap="round"/>'; }

    /* ── مکّه: کعبه در مسجدالحرام ── */
    if (/مکّه|مکه/.test(t)) {
      return frame(['#d9eef8', '#fdf6e5', '#f4ecd9', '#e6d9bd'], 
        arcade(35, 14, 126, 8, '#e3d8c0') +
        tower(20, 13, 38, 4, '#f8f2e4', 'url(#' + id + 'o)') + tower(116, 13, 38, 4, '#f8f2e4', 'url(#' + id + 'o)') +
        shadow(70, 31) +
        '<rect x="41" y="35" width="58" height="6.4" rx="1.8" fill="#f7f0e0" stroke="#cfbf9f" stroke-width="1"/>' +
        '<rect x="41" y="35" width="58" height="1.6" rx=".8" fill="#fffaf0"/>' +
        '<rect x="50" y="11" width="40" height="24" rx="1.4" fill="#4d4b43" stroke="#33322c" stroke-width="1.1"/>' +
        '<rect x="50" y="11" width="40" height="5" rx="1.4" fill="#5a5850"/>' +
        '<rect x="50" y="15.4" width="40" height="4.2" fill="url(#' + id + 'o)"/>' +
        '<path d="M50 15.4h40M50 19.6h40" stroke="#a9813d" stroke-width=".8"/>' +
        '<circle cx="59" cy="17.5" r=".9" fill="#fff6dd"/><circle cx="70" cy="17.5" r=".9" fill="#fff6dd"/><circle cx="81" cy="17.5" r=".9" fill="#fff6dd"/>' +
        '<path d="M66 35 v-7.6 a4 4 0 0 1 8 0 V35z" fill="url(#' + id + 'o)" stroke="#a9813d" stroke-width=".9"/>' +
        '<path d="M70 28.4 v6.4" stroke="#a9813d" stroke-width=".6"/>' +
        bird(96, 12) + bird(88, 16));
    }
    /* ── مدینه: مسجدالنّبی ── */
    if (/مدینه/.test(t)) {
      return frame(['#d7eef2', '#fdf7e6', '#f3ecd9', '#e4d8bd'],
        tower(36, 14, 36, 4.4, '#f8f3e7', 'url(#' + id + 't)') + tower(100, 14, 36, 4.4, '#f8f3e7', 'url(#' + id + 't)') +
        '<path d="M124 43 v-9.6" stroke="#a98b5f" stroke-width="1.9" stroke-linecap="round"/>' +
        '<path d="M124 33.4 q-7 -1 -9.4 -4.4 q7 .4 9.4 2.8z" fill="#4f9c76"/>' +
        '<path d="M124 33.4 q7 -1 9.4 -4.4 q-7 .4 -9.4 2.8z" fill="#3f8a67"/>' +
        '<path d="M124 33.4 q-4.6 -4.2 -3.6 -8.6 q4 3.4 5 7.6z" fill="#57a880"/>' +
        '<path d="M124 33.4 q4.6 -4.2 3.6 -8.6 q-4 3.4 -5 7.6z" fill="#468f6d"/>' +

        shadow(70, 28) +
        '<rect x="41" y="24" width="58" height="14" rx="1.6" fill="#fbf6e8" stroke="#cebd9d" stroke-width="1"/>' +
        dome(70, 24, 21, 12, u('t'), '#1f6b53', true) +
        '<rect x="41" y="31" width="58" height="2" fill="url(#' + id + 'o)" opacity=".9"/>' +
        '<path d="M64 38 v-5 a6 6 0 0 1 12 0 v5z" fill="url(#' + id + 'o)" stroke="#a9813d" stroke-width=".9"/>' +
        '<path d="M49 38 v-4 a3.4 3.4 0 0 1 6.8 0 v4z" fill="#d8c8ab"/><path d="M84 38 v-4 a3.4 3.4 0 0 1 6.8 0 v4z" fill="#d8c8ab"/>' +
        bird(90, 11));
    }
    /* ── پیش از هجرت: شب مکّه ── */
    if (/پیش از هجرت/.test(t)) {
      return frame(['#222b44', '#5c6b88', '#39415a', '#252b3d'],
        star(18, 11, .9) + star(38, 7, .7) + star(56, 15, .8) + star(78, 8, .7) + star(92, 19, .6) + star(126, 16, .8) +
        '<circle cx="104" cy="15" r="11" fill="#f7dd9f" opacity=".18"/>' +
        '<circle cx="104" cy="15" r="7.6" fill="#f7dd9f"/><circle cx="107.8" cy="12.6" r="7.2" fill="#243049"/>' +
        '<path d="M-6 40 L24 17 L50 40z" fill="#414b60" stroke="#8b98ad" stroke-width="1"/>' +
        '<path d="M24 17 l-6.6 8 h13.2z" fill="#c2cddb" opacity=".85"/>' +
        '<path d="M34 40 L68 21 L102 40z" fill="#374054" stroke="#8b98ad" stroke-width="1"/>' +
        '<path d="M68 21 l-6 7.6 h12z" fill="#c2cddb" opacity=".7"/>' +
        '<circle cx="70" cy="36" r="20" fill="' + u('l') + '" opacity=".5"/>' +
        '<ellipse cx="70" cy="41.4" rx="17" ry="2.6" fill="#12161d" opacity=".55"/>' +
        '<rect x="59" y="30" width="22" height="11" rx="1.4" fill="#1d2330" stroke="#0f131a" stroke-width=".9"/>' +
        '<rect x="59" y="33" width="22" height="3" fill="#d9ae61"/>' +
        '<rect x="59" y="30" width="22" height="1.4" fill="#e9c98b"/>' +
        '<path d="M65 41 v-3.4 a2.8 2.8 0 0 1 5.6 0 V41z" fill="#c69a4e"/>' +
        '<g><path d="M104 0 v13" stroke="#8f8064" stroke-width=".9"/>' +
        '<circle cx="104" cy="20" r="8" fill="' + u('l') + '"/>' +
        '<path d="M101.4 14.6 h5.2 l.6 2.4 h-6.4z" fill="#c79a4c" stroke="#a9813d" stroke-width=".7"/>' +
        '<path d="M100.8 17.4 h6.4 l1.4 4.4 q0 4.4 -4.6 4.4 q-4.6 0 -4.6 -4.4z" fill="#f7d493" stroke="#c79a4c" stroke-width=".9"/>' +
        '<path d="M104 17.8 v8.2 M100.4 21 h7.2" stroke="#c79a4c" stroke-width=".7"/>' +
        '<path d="M102 26.6 h4 l-.8 2 h-2.4z" fill="#c79a4c"/></g>' +
        '<path d="M120 40 L134 30 L140 40z" fill="#2e3648"/>' +
        '<path d="M22 40 L36 32 L44 40z" fill="#2b3346"/>');
    }
    /* ── پس از هجرت: مسجد و آفتاب ── */
    if (/پس از هجرت/.test(t)) {
      return frame(['#ffe6bd', '#fff9ec', '#f6edd6', '#e8d9ba'],
        '<circle cx="30" cy="16" r="17" fill="' + u('l') + '"/>' +
        '<circle cx="30" cy="16" r="7.6" fill="#f7c46a" stroke="#e2a544" stroke-width="1"/>' +
        '<g stroke="#e8b25c" stroke-width="1.3" stroke-linecap="round">' +
        '<path d="M30 4.4v-3"/><path d="M30 27.6v3"/><path d="M18.4 16h-3"/><path d="M41.6 16h3"/>' +
        '<path d="M21.6 7.6l-2.1-2.1"/><path d="M38.4 24.4l2.1 2.1"/><path d="M38.4 7.6l2.1-2.1"/><path d="M21.6 24.4l-2.1 2.1"/></g>' +
        bird(50, 10) + bird(58, 14) +
        tower(58, 20, 38, 4, '#fbf5e6', 'url(#' + id + 'o)') + tower(110, 20, 38, 4, '#fbf5e6', 'url(#' + id + 'o)') +
        shadow(85, 27) +
        '<rect x="62" y="28" width="46" height="11" rx="1.4" fill="#fdf8ea" stroke="#cdbb9a" stroke-width="1"/>' +
        dome(85, 28, 18, 11, u('o'), '#b08b45', true) +
        '<path d="M80 39 v-5 a5 5 0 0 1 10 0 v5z" fill="url(#' + id + 't)" stroke="#2b7a61" stroke-width=".9"/>' +
        '<path d="M67 39 v-4 a3 3 0 0 1 6 0 v4z" fill="#d8c8ab"/><path d="M97 39 v-4 a3 3 0 0 1 6 0 v4z" fill="#d8c8ab"/>');
    }
    /* ── خلفای راشدین: ترازوی عدالت بر قرآن ── */
    if (/راشدین/.test(t)) {
      return frame(['#fbeecf', '#fffdf6', '#f2e6c9', '#e4d4b2'],
        '<circle cx="70" cy="22" r="27" fill="' + u('l') + '"/>' +
        '<ellipse cx="70" cy="44" rx="30" ry="3" fill="#7d6a4a" opacity=".13"/>' +
        '<path d="M70 36 V13" stroke="#b9945a" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M45 15.6 H95" stroke="#c79a4c" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="70" cy="11" r="2.6" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width=".8"/>' +
        '<path d="M46.4 16 v7.4 M93.6 16 v7.4" stroke="#b9945a" stroke-width=".9"/>' +
        '<path d="M46.4 22 L40 22 M46.4 22 L52.8 22" stroke="#c79a4c" stroke-width=".8"/>' +
        '<path d="M93.6 22 L87.2 22 M93.6 22 L100 22" stroke="#c79a4c" stroke-width=".8"/>' +
        '<path d="M36.4 22 a10 9 0 0 0 20 0z" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width="1"/>' +
        '<path d="M83.6 22 a10 9 0 0 0 20 0z" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width="1"/>' +
        '<path d="M70 26 l3.4 3.4 h-6.8z" fill="#c79a4c"/>' +
        '<path d="M70 34.2 L44 31.4 v7.2 L70 42z" fill="#fffdf6" stroke="#c3ae88" stroke-width="1.2"/>' +
        '<path d="M70 34.2 L96 31.4 v7.2 L70 42z" fill="#fffdf6" stroke="#c3ae88" stroke-width="1.2"/>' +
        '<path d="M44 31.4 q13 -1.4 26 2.8 q13 -4.2 26 -2.8" fill="none" stroke="#c3ae88" stroke-width="1.2"/>' +
        '<path d="M70 34.2 V42" stroke="#b8a480" stroke-width="1.1"/>' +
        '<path d="M48 35.6 h16 M48 37.6 h16 M48 39.4 h11 M76 35.6 h16 M76 37.6 h16 M82 39.4 h10" stroke="#e4d3b2" stroke-width=".95"/>' +
        '<path d="M41.4 39.4 q28.6 4.6 57.2 0" fill="none" stroke="#d6c4a2" stroke-width="1"/>');
    }
    /* ── بنی‌امیه: دربار ── */
    if (/بنی\s*امیه|بنی‌امیه/.test(t)) {
      return frame(['#f8dcc4', '#fff7e8', '#f1e3cb', '#e1d0b0'],
        '<circle cx="112" cy="13" r="22" fill="' + u('l') + '"/>' +
        '<ellipse cx="70" cy="43" rx="36" ry="3.2" fill="#7d6a4a" opacity=".13"/>' +
        '<rect x="27" y="16" width="9.4" height="23" rx="1.2" fill="#efe2c6" stroke="#bfa87f" stroke-width="1"/>' +
        '<rect x="103.6" y="16" width="9.4" height="23" rx="1.2" fill="#efe2c6" stroke="#bfa87f" stroke-width="1"/>' +
        '<rect x="27" y="12.2" width="9.4" height="3.8" fill="#ddcaa4" stroke="#bfa87f" stroke-width=".8"/>' +
        '<rect x="103.6" y="12.2" width="9.4" height="3.8" fill="#ddcaa4" stroke="#bfa87f" stroke-width=".8"/>' +
        '<circle cx="31.7" cy="10.2" r="1.7" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width=".7"/>' +
        '<circle cx="108.3" cy="10.2" r="1.7" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width=".7"/>' +
        '<path d="M29.6 30 v-3 a2.4 2.4 0 0 1 4.8 0 v3z" fill="#e8c48a" stroke="#c79a4c" stroke-width=".6"/>' +
        '<path d="M105.6 30 v-3 a2.4 2.4 0 0 1 4.8 0 v3z" fill="#e8c48a" stroke="#c79a4c" stroke-width=".6"/>' +
        '<rect x="27.6" y="24" width="8.4" height="1.6" fill="url(#' + id + 'o)"/>' +
        '<rect x="103.6" y="24" width="9.4" height="1.6" fill="url(#' + id + 'o)"/>' +
        '<rect x="60" y="18" width="20" height="9" rx="1" fill="#f3e8d2" stroke="#bfa87f" stroke-width=".9"/>' +
        '<rect x="60" y="22.2" width="20" height="1.8" fill="url(#' + id + 'o)"/>' +
        dome(70, 18, 18, 11, u('o'), '#b08b45', true) +
        '<rect x="42" y="26" width="56" height="14" rx="1.2" fill="#fbf5e6" stroke="#c6b28b" stroke-width="1"/>' +
        '<g fill="#e8b96a" stroke="#c79a4c" stroke-width=".7">' +
        '<path d="M48 39 v-6 a3.4 3.4 0 0 1 6.8 0 v6z"/><path d="M66.6 39 v-6 a3.4 3.4 0 0 1 6.8 0 v6z"/><path d="M85.2 39 v-6 a3.4 3.4 0 0 1 6.8 0 v6z"/></g>' +
        '<rect x="38" y="40" width="64" height="3" rx="1" fill="#f3e7d0" stroke="#c6b28b" stroke-width=".9"/>' +
        bird(90, 9));
    }
    /* ── نجف: حرم امام علی (ع) ── */
    if (/نجف/.test(t)) {
      return frame(['#cfe8ea', '#fdf6e6', '#f2ead6', '#e0d3b6'],
        '<circle cx="70" cy="18" r="30" fill="' + u('l') + '"/>' +
        tower(34, 16, 38, 4.6, '#f8f3e6', 'url(#' + id + 't)') + tower(101, 16, 38, 4.6, '#f8f3e6', 'url(#' + id + 't)') +
        shadow(70, 30) +
        '<rect x="44" y="26" width="52" height="13" rx="1.6" fill="#fdf8ea" stroke="#c8b591" stroke-width="1"/>' +
        dome(70, 26, 20, 13, u('o'), '#b08b45', true) +
        '<rect x="44" y="32.6" width="52" height="1.8" fill="url(#' + id + 'o)"/>' +
        '<path d="M62 39 v-6 a8 8 0 0 1 16 0 v6z" fill="url(#' + id + 'o)" stroke="#a9813d" stroke-width="1"/>' +
        '<path d="M70 32 v7" stroke="#a9813d" stroke-width=".8"/>' +
        '<circle cx="70" cy="35.6" r="4.6" fill="#fff6da" opacity=".5"/>' +
        '<path d="M50 39 v-4 a3 3 0 0 1 6 0 v4z" fill="#d8c8ab"/><path d="M84 39 v-4 a3 3 0 0 1 6 0 v4z" fill="#d8c8ab"/>');
    }
    /* ── کربلا: حرم و فرات ── */
    if (/کربلا/.test(t)) {
      return frame(['#ffd9b6', '#fff2e0', '#f3e6c9', '#e2d0ac'],
        '<circle cx="118" cy="14" r="24" fill="' + u('l') + '"/>' +
        tower(38, 18, 37, 4.2, '#f7f1e4', 'url(#' + id + 't)') + tower(98, 18, 37, 4.2, '#f7f1e4', 'url(#' + id + 't)') +
        shadow(70, 26) +
        '<rect x="48" y="26" width="44" height="12" rx="1.4" fill="#fdf8ea" stroke="#c8b591" stroke-width="1"/>' +
        dome(70, 26, 17, 11, u('o'), '#b08b45', false) +
        '<path d="M70 15 v-5" stroke="#9c8a6b" stroke-width="1.4"/>' +
        '<path d="M70 10 q7 -2 9 1 q-6 1 -9 3z" fill="#c0443c" stroke="#9c332d" stroke-width=".9"/>' +
        '<path d="M64 38 v-5 a6 6 0 0 1 12 0 v5z" fill="url(#' + id + 'o)" stroke="#a9813d" stroke-width=".9"/>' +
        '<path d="M0 44 q8 -3 17 0 q9 3 18 0 q9 -3 18 0 q9 3 18 0 q9 -3 18 0 q9 3 18 0 q9 -3 17 0 V52 H0Z" fill="' + u('w') + '" opacity=".95"/>' +
        '<path d="M0 44 q8 -3 17 0 q9 3 18 0 q9 -3 18 0 q9 3 18 0 q9 -3 18 0 q9 3 18 0 q9 -3 17 0" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.1"/>' +
        '<path d="M52 47.4 h10 M78 48.6 h8 M96 47 h9" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/>' +
        bird(86, 9 + 0) + bird(94, 12));
    }
    /* ── آذربایجان: سهند و آتش ── */
    if (/آذربایجان/.test(t)) {
      return frame(['#dceef3', '#fbf8ec', '#eee6d2', '#ddd0b4'],
        '<path d="M-8 38 L28 12 L56 38z" fill="#b9cbc6" stroke="#8fa7a0" stroke-width="1"/>' +
        '<path d="M28 12 l-6.6 8.6 h13.2z" fill="#f4f8f6" stroke="#8fa7a0" stroke-width=".8"/>' +
        '<path d="M28 12 l3 22" stroke="#a3b7b1" stroke-width="1" opacity=".55"/>' +
        '<path d="M34 38 L74 22 L104 38z" fill="#cfe0d5" stroke="#8fa7a0" stroke-width="1"/>' +
        '<path d="M74 22 l-5.2 6.6 h10.4z" fill="#f2f7f2" stroke="#8fa7a0" stroke-width=".7"/>' +
        '<path d="M96 38 L120 26 L140 38z" fill="#dbe8de" stroke="#9cb0a6" stroke-width="1"/>' +
        '<ellipse cx="112" cy="42" rx="15" ry="3" fill="#7d6a4a" opacity=".14"/>' +
        '<path d="M105 40 h14 l-2 3 h-10z" fill="#c9bda0" stroke="#a8987e" stroke-width=".9"/>' +
        '<path d="M112 39 q-7 -7 -3 -14 q3 4 5 4 q-2 -7 3 -9 q4 8 0 14 q-2 4 -5 5z" fill="#e8913f" stroke="#c06a2a" stroke-width="1"/>' +
        '<path d="M112 36 q-3 -4 0 -8 q3 3 3 5 q0 3 -3 3z" fill="#fbdc8f"/>' +
        '<path d="M120 39 v-4 M124 38 v-3" stroke="#8fa7a0" stroke-width=".9"/>');
    }
    /* ── ارمنستان: کلیسای سنگی و دریاچه ── */
    if (/ارمنستان/.test(t)) {
      return frame(['#e9f2f1', '#fcfaf0', '#eee8d8', '#ded4bd'],
        '<path d="M-6 38 L22 16 L50 38z" fill="#dfe8e5" stroke="#a7b6b0" stroke-width="1"/>' +
        '<path d="M22 16 l6.4 22" stroke="#f7faf9" stroke-width="1.2" opacity=".8"/>' +
        '<path d="M92 38 L118 18 L140 38z" fill="#dfe8e5" stroke="#a7b6b0" stroke-width="1"/>' +
        '<path d="M118 18 l-5.4 20" stroke="#f7faf9" stroke-width="1.2" opacity=".8"/>' +
        '<path d="M0 45 q35 -3 70 0 q35 3 70 -1 V52 H0Z" fill="' + u('w') + '" opacity=".8"/>' +
        '<path d="M12 47.5 h16 M40 48.5 h12 M96 47 h14" stroke="#ffffff" stroke-opacity=".6" stroke-width="1" stroke-linecap="round"/>' +
        shadow(70, 20) +
        '<rect x="56" y="24" width="28" height="14" rx="1.4" fill="#f5efe1" stroke="#b7a686" stroke-width="1"/>' +
        '<path d="M56 24 v-3.6 h28 v3.6" fill="#e2dbcb" stroke="#b7a686" stroke-width="1"/>' +
        '<path d="M53 20.4 L70 8 L87 20.4z" fill="#c3cfcb" stroke="#8fa09a" stroke-width="1.1"/>' +
        '<path d="M70 8 v-3.4" stroke="#8fa09a" stroke-width="1.4"/><circle cx="70" cy="3.6" r="1.4" fill="#c79a4c"/>' +
        '<path d="M66 38 v-6 a4 4 0 0 1 8 0 v6z" fill="#8a7b62" stroke="#6f6350" stroke-width=".9"/>' +
        '<path d="M61 29 v-3.4 a2.6 2.6 0 0 1 5.2 0 v3.4z" fill="#cfc4ae"/><path d="M74 29 v-3.4 a2.6 2.6 0 0 1 5.2 0 v3.4z" fill="#cfc4ae"/>');
    }
    /* ── گروه است / فقط کنار هم ── */
    if (/گروه/.test(t)) {
      return frame(['#eaf5f1', '#fdfaf0', '#eee7d6', '#ddd1b6'],
        '<circle cx="52" cy="26" r="6.4" fill="url(#' + id + 't)" stroke="#2b7a61" stroke-width="1"/>' +
        '<circle cx="72" cy="22" r="6.4" fill="url(#' + id + 'o)" stroke="#b08b45" stroke-width="1"/>' +
        '<circle cx="88" cy="29" r="6.4" fill="#f3dfc4" stroke="#c3a97e" stroke-width="1"/>' +
        '<path d="M58 28 q8 6 10 1 M77 26 q6 5 7 -1" stroke="#8fa79d" stroke-width="1.4" fill="none" stroke-dasharray="3 2.4"/>' +
        '<path d="M46 20 q6 -6 12 0" stroke="#8fa79d" stroke-width="1.4" fill="none" stroke-dasharray="3 2.4"/>' +
        '<ellipse cx="70" cy="40" rx="26" ry="3.2" fill="#7d6a4a" opacity=".12"/>' +
        '<path d="M40 40 h60" stroke="#cdbf9f" stroke-width="1.2" stroke-dasharray="5 4"/>');
    }
    if (/کنار/.test(t)) {
      return frame(['#f1f5f3', '#fdfbf3', '#eee7d6', '#ddd1b6'],
        '<circle cx="42" cy="27" r="6" fill="#dfe6e2" stroke="#b5c1bc" stroke-width="1"/>' +
        '<circle cx="62" cy="27" r="6" fill="#dfe6e2" stroke="#b5c1bc" stroke-width="1"/>' +
        '<circle cx="82" cy="27" r="6" fill="#dfe6e2" stroke="#b5c1bc" stroke-width="1"/>' +
        '<circle cx="102" cy="27" r="6" fill="#dfe6e2" stroke="#b5c1bc" stroke-width="1"/>' +
        '<ellipse cx="72" cy="40" rx="34" ry="3.2" fill="#7d6a4a" opacity=".12"/>' +
        '<path d="M36 40 h72" stroke="#cdbf9f" stroke-width="1.2" stroke-dasharray="5 4"/>');
    }
    return '';
  }

  /* ---------- وضعیت ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { chapters: {} }; } catch (e) { return { chapters: {} }; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function state() {
    var all = load(); all.chapters = all.chapters || {};
    var s = all.chapters[D.key] || (all.chapters[D.key] = { games: {}, quiz: null, cert: false });
    s.games = s.games || {}; return { all: all, s: s };
  }
  function learner() { try { return String(localStorage.getItem('hakimestan_student_name') || '').trim(); } catch (e) { return ''; } }
  function report(x) {
    try {
      if (g.Hakim && g.Hakim.saveSession) g.Hakim.saveSession({ gameId: D.gameId, chapter: D.chapter, at: Date.now(), data: x });
      else if (g.HakimCompanion && g.HakimCompanion.report) g.HakimCompanion.report({ gameId: D.gameId, data: x });
    } catch (e) {}
  }
  function gamesPct(s) { var n = 0; D.games.forEach(function (gm) { if (s.games[gm.id]) n++; }); return Math.round(n / D.games.length * 100); }
  function toast(msg) {
    if (!toastEl) { toastEl = el('div', 'st-toast'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- تب‌ها ---------- */
  function renderTabs() {
    var st = state(), qz = st.s.quiz, unlocked = !!qz && (qz.score / qz.total) >= PASS;
    var items = [['games', 'بازی‌ها', fa(gamesPct(st.s)) + '٪'], ['quiz', 'آزمون پایانی', qz ? fa(qz.score) + ' از ' + fa(qz.total) : fa(D.quiz.length) + ' سؤال'], ['cert', 'گواهی‌نامه', (st.s.cert || unlocked) ? 'آماده ✓' : 'قفل']];
    var w = el('div', 'st-tabs'); w.setAttribute('role', 'tablist');
    items.forEach(function (t) {
      var b = el('button', 'st-tab', esc(t[1]) + ' <b>' + esc(t[2]) + '</b>');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.tab = t[0];
      b.setAttribute('aria-selected', tab === t[0] ? 'true' : 'false');
      b.onclick = function () { tab = t[0]; paint(); };
      w.appendChild(b);
    });
    return w;
  }

  /* ---------- بازی‌ها ---------- */
  function faCount(n) { return ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت'][n] || fa(n); }
  function renderGames() {
    var st = state(), box = el('div');
    var hero = el('div', 'st-hero' + (D.heroArt ? ' has-art' : ''));
    hero.innerHTML = (D.heroArt ? '<div class="st-heroart" aria-hidden="true">' + D.heroArt + '</div>' : '') +
      '<h2>' + faCount(D.games.length) + ' بازی فصل ' + fa(D.chapter) + '</h2><p>' + esc(D.gamesIntro) + '</p>' +
      '<div class="st-meter"><span class="st-pill">' + esc(D.chapterName) + '</span><span class="st-pill">صفحه‌های ' + esc(D.pages) + '</span>' +
      '<span class="st-pill gold">' + fa(D.quiz.length) + ' سؤال آزمون · قبولی از ۷۰٪</span></div>';
    box.appendChild(hero);
    var grid = el('div', 'st-grid');
    D.games.forEach(function (gm, gi) {
      var done = !!st.s.games[gm.id], best = Math.max(0, Math.min(3, (st.s.best && st.s.best[gm.id]) || (done ? 3 : 0)));
      var c = el('div', 'st-card' + (done ? ' done' : ''));
      c.innerHTML = '<div class="st-emoji" aria-hidden="true">' + fa(gi + 1) + '</div><h3>' + esc(gm.title) + '</h3>' +
        '<p>' + esc(gm.subtitle || '') + '</p><div class="st-stars" aria-label="' + fa(best) + ' ستاره">' +
        '★★★'.slice(0, best) + '☆☆☆'.slice(0, 3 - best) + '</div>';
      var b = el('button', 'st-go', done ? 'بازی دوباره' : 'شروع بازی'); b.type = 'button';
      b.onclick = function () { playGame(gm); };
      c.appendChild(b); grid.appendChild(c);
    });
    box.appendChild(grid);
    return box;
  }

  function dots(n, at, marks) {
    var h = '';
    for (var i = 0; i < n; i++) {
      var cls = 'st-dot' + (marks && marks[i] ? ' ' + marks[i] : '') + (i === at ? ' now' : '');
      h += '<i class="' + cls + '" aria-hidden="true"></i>';
    }
    return '<div class="st-dots" role="presentation">' + h + '</div>';
  }
  function fbCard(ok, title, body) {
    return '<div class="st-fb-ic" aria-hidden="true">' + (ok ? '✓' : '!') + '</div>' +
      '<div class="st-fb-tx"><b>' + title + '</b><p>' + body + '</p></div>';
  }
  function confetti() {
    var h = '';
    for (var i = 0; i < 26; i++) {
      var x = (i * 37) % 100, d = (i % 7) * 0.09, c = ['#e7c07a', '#2fa588', '#6a86b8', '#e2607a'][i % 4];
      h += '<i style="inset-inline-start:' + x + '%;background:' + c + ';animation-delay:' + d.toFixed(2) + 's"></i>';
    }
    return '<div class="st-confetti" aria-hidden="true">' + h + '</div>';
  }

  function playGame(gm) {
    var mode = gm.mode || 'acts', run = { i: 0, right: 0, streak: 0, best: 0, marks: [], wrong: [] };
    var gi = D.games.indexOf(gm), nextGame = D.games[gi + 1] || null;
    clearBody();
    function head(txt, at) {
      return '<div class="st-head"><div class="st-headtx"><h2>' + esc(gm.title) + '</h2>' +
        '<span class="st-sub">' + esc(gm.subtitle || '') + '</span></div>' +
        '<div class="st-headside"><span class="st-step">' + txt + '</span>' + dots(gm.rounds.length, at, run.marks) + '</div></div>';
    }
    function round() {
      var r = gm.rounds[run.i], p = el('div', 'st-panel');
      var stageKind = r.art || sceneKind(r.scene || r.q);
      var order = mode === 'acts' ? mix(r.options.length) : r.options.map(function (_, k) { return k; });
      p.innerHTML = head('دور ' + fa(run.i + 1) + ' از ' + fa(gm.rounds.length), run.i) +
        '<div class="st-streak' + (run.streak > 1 ? ' on' : '') + '">' + (run.streak > 1 ? '🔥 ' + fa(run.streak) + ' پاسخ پشت سر هم' : '⭐ درست: ' + fa(run.right) + ' از ' + fa(gm.rounds.length)) + '</div>' +
        '<div class="st-play"><div class="st-stagewrap"><div class="st-stage">' + scene(stageKind) +
        (r.tag ? '<span class="st-scenetag">' + esc(r.tag) + '</span>' : '') + '</div></div>' +
        '<div class="st-side">' + (r.scene ? '<div class="st-scene"><b>موقعیت:</b> ' + esc(r.scene) + '</div>' : '') +
        '<div class="st-q">' + esc(r.q) + '</div><div class="st-opts' + (mode === 'faces' ? ' faces' : (mode === 'buckets' ? ' two' : '')) + '"></div>' +
        '<div class="st-fb"></div><div class="st-actions"></div></div></div>';
      var opts = qs('.st-opts', p), fb = qs('.st-fb', p), acts = qs('.st-actions', p);
      order.forEach(function (k) {
        var o = r.options[k], b;
        if (mode === 'faces') b = el('button', 'st-opt faces', face(faceKind(o)) + '<span>' + esc(o) + '</span>');
        else if (mode === 'buckets') {
          var bp = bucketPict(o);
          if (!bp) bp = k === 0
            ? '<g transform="translate(24,34)"><circle r="7" fill="#3d8a72"/><circle cx="46" cy="-10" r="7" fill="#c08b32"/><circle cx="92" cy="0" r="7" fill="#6a86b8"/>' +
              '<path d="M30 30 q16 -14 30 -10 M78 -2 q-16 4 -28 12" stroke="#8a9a93" stroke-width="2.4" fill="none" stroke-dasharray="4 4"/></g>'
            : '<g transform="translate(20,34)"><circle r="6" fill="#b9c6c0"/><circle cx="34" cy="-6" r="6" fill="#b9c6c0"/><circle cx="70" cy="4" r="6" fill="#b9c6c0"/><circle cx="104" cy="-2" r="6" fill="#b9c6c0"/></g>';
          b = el('button', 'st-opt bucket', '<div class="st-pict">' + svg(140, 52, bp) + '</div><span>' + esc(o) + '</span>');
        }
        else b = el('button', 'st-opt act', '<div class="st-pict">' + svg(140, 52, actPict(o)) + '</div><span>' + esc(o) + '</span>');
        b.type = 'button'; b.dataset.k = k; b.onclick = function () { pick(k, b); };
        opts.appendChild(b);
      });
      swap(root.querySelector('.st-panel'), p, root);
      p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

      function pick(k, btn) {
        [].forEach.call(opts.children, function (c) { c.disabled = true; });
        var ok = k === r.a;
        btn.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.children[order.indexOf(r.a)].classList.add('right');
        if (ok) { run.right++; run.streak++; if (run.streak > run.best) run.best = run.streak; }
        else { run.streak = 0; run.wrong.push(run.i); }
        run.marks[run.i] = ok ? 'ok' : 'no';
        var st = qs('.st-streak', p);
        if (st) { st.textContent = ok ? (run.streak > 1 ? '🔥 ' + fa(run.streak) + ' پاسخ پشت سر هم' : '✓ درست بود · ' + fa(run.right) + ' از ' + fa(gm.rounds.length)) : '✗ این یکی را با هم ببینیم'; st.className = 'st-streak' + (ok ? ' on' : ' off'); }
        var dts = qs('.st-dots', p);
        if (dts) { var c = dts.children[run.i]; if (c) c.className = 'st-dot ' + (ok ? 'ok' : 'no'); }
        fb.className = 'st-fb show ' + (ok ? 'ok' : 'no');
        fb.innerHTML = ok ? fbCard(true, 'درست است!', esc(r.why || ''))
          : fbCard(false, 'پاسخ درست: ' + esc(r.options[r.a]), esc(r.why || ''));
        var nx = el('button', 'st-btn', run.i === gm.rounds.length - 1 ? 'دیدن نتیجهٔ بازی' : 'دور بعد');
        nx.type = 'button'; nx.onclick = function () { run.i++; if (run.i < gm.rounds.length) round(); else done(); };
        acts.appendChild(nx); nx.focus();
        try { if (g.Hakim && g.Hakim.reportAnswer) g.Hakim.reportAnswer({ gameId: D.gameId, kind: 'game', game: gm.id, correct: ok }); } catch (e) {}
      }
      document.onkeydown = function (e) {
        var n = ['1', '2', '3', '4'].indexOf(e.key); if (n < 0 || n >= opts.children.length) return;
        var bt = opts.children[n]; if (bt && !bt.disabled) bt.click();
      };
    }
    function done() {
      document.onkeydown = null;
      var st = state(); st.s.games[gm.id] = true;
      var prev = st.s.best || {};
      var stars = run.right === gm.rounds.length ? 3 : (run.right >= gm.rounds.length - 1 ? 2 : (run.right >= gm.rounds.length / 2 ? 1 : 0));
      if (!prev[gm.id] || prev[gm.id] < stars) { prev[gm.id] = stars; st.s.best = prev; }
      save(st.all);
      var p = el('div', 'st-panel');
      p.innerHTML = '<div class="st-head"><div class="st-headtx"><h2>' + esc(gm.title) + '</h2>' +
        '<span class="st-sub">پایان بازی</span></div><span class="st-step">' + fa(run.right) + ' از ' + fa(gm.rounds.length) + ' درست</span></div>' +
        '<div class="st-score"><div class="st-ring" style="--p:' + Math.round(run.right / gm.rounds.length * 100) + '"><span>' + fa(run.right) + ' / ' + fa(gm.rounds.length) + '</span></div>' +
        '<div><div class="st-stars big" aria-label="' + fa(stars) + ' ستاره از ۳">' + '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) + '</div>' +
        '<div class="st-verdict ' + (run.right === gm.rounds.length ? 'pass' : '') + '">' +
        (run.right === gm.rounds.length ? 'همهٔ دورها را درست زدی! این بازی کامل شد.' : (run.right >= gm.rounds.length - 1 ? 'نزدیک بود؛ یک دور را دوباره ببین و باز هم تلاش کن.' : 'بازی را دوباره انجام بده تا همهٔ دورها را درست بزنی.')) + '</div>' +
        '<div class="st-chips"><span class="st-pill">بازی‌های تمام‌شده: ' + fa(gamesPct(st.s)) + '٪</span>' +
        (run.best > 1 ? '<span class="st-pill gold">بهترین زنجیره: ' + fa(run.best) + ' پاسخ</span>' : '') + '</div></div></div>' +
        (run.wrong.length ? '<div class="st-review"><h3>این دورها را یک بار دیگر ببین</h3><div class="st-rev">' +
          run.wrong.map(function (i) {
            var r = gm.rounds[i];
            return '<details><summary><span class="st-tag no">مرور</span>' + esc(r.q) + '</summary>' +
              '<div class="st-line">موقعیت: ' + esc(r.scene || '') + '</div>' +
              '<div class="st-line">پاسخ درست: <b>' + esc(r.options[r.a]) + '</b></div>' +
              '<div class="st-line">دلیل: ' + esc(r.why || '') + '</div></details>';
          }).join('') + '</div></div>' : '') +
        confetti();
      var acts = el('div', 'st-actions');
      var again = el('button', 'st-btn ghost', 'بازی دوباره'); again.type = 'button'; again.onclick = function () { playGame(gm); };
      acts.appendChild(again);
      if (nextGame) {
        var nb = el('button', 'st-btn', 'بازی بعدی: ' + esc(nextGame.title)); nb.type = 'button';
        nb.onclick = function () { playGame(nextGame); }; acts.appendChild(nb);
      }
      var next = el('button', 'st-btn ghost', 'بازگشت به بازی‌ها'); next.type = 'button'; next.onclick = function () { tab = 'games'; paint(); };
      acts.appendChild(next); p.appendChild(acts);
      swap(root.querySelector('.st-panel'), p, root);
      swap(root.querySelector('.st-tabs'), renderTabs(), root);
      toast('بازی ثبت شد ✓'); report({ game: gm.id, right: run.right, total: gm.rounds.length });
    }
    round();
  }

  /* ---------- آزمون ---------- */
  function startQuiz() {
    var run = { i: 0, right: 0, ans: [], streak: 0, best: 0, marks: [] };
    clearBody();
    function step() {
      var r = D.quiz[run.i], p = el('div', 'st-panel');
      p.innerHTML = '<div class="st-head"><div class="st-headtx"><h2>آزمون پایانی فصل ' + fa(D.chapter) + '</h2>' +
        '<span class="st-sub">' + fa(D.quiz.length) + ' سؤال از درس‌های فصل</span></div>' +
        '<div class="st-headside"><span class="st-step">سؤال ' + fa(run.i + 1) + ' از ' + fa(D.quiz.length) + '</span>' +
        dots(D.quiz.length, run.i, run.marks) + '</div></div>' +
        '<div class="st-progress"><i style="width:' + Math.round(run.i / D.quiz.length * 100) + '%"></i></div>' +
        '<div class="st-streak' + (run.streak > 1 ? ' on' : '') + '">' + (run.streak > 1 ? '🔥 ' + fa(run.streak) + ' پاسخ پشت سر هم' : '⭐ درست: ' + fa(run.right) + ' از ' + fa(D.quiz.length)) + '</div>' +
        (r.scene ? '<div class="st-scene"><b>موقعیت:</b> ' + esc(r.scene) + '</div>' : '') +
        '<div class="st-q">' + esc(r.q) + '</div>';
      var opts = el('div', 'st-opts'), fb = el('div', 'st-fb'), acts = el('div', 'st-actions');
      var order = mix(r.options.length);
      order.forEach(function (k, n) {
        var o = r.options[k];
        var b = el('button', 'st-opt', '<span class="st-key">' + KEYS[n] + '</span><span>' + esc(o) + '</span>');
        b.type = 'button'; b.dataset.k = k;
        b.onclick = function () {
          [].forEach.call(opts.children, function (c) { c.disabled = true; });
          var ok = k === r.a; if (ok) { run.right++; run.streak++; if (run.streak > run.best) run.best = run.streak; } else run.streak = 0;
          run.marks[run.i] = ok ? 'ok' : 'no';
          b.classList.add(ok ? 'right' : 'wrong'); if (!ok) opts.children[order.indexOf(r.a)].classList.add('right');
          run.ans.push({ i: run.i, pick: k, ok: ok });
          var ds = qs('.st-dots', p); if (ds && ds.children[run.i]) ds.children[run.i].className = 'st-dot ' + (ok ? 'ok' : 'no');
          var sc = qs('.st-streak', p);
          if (sc) { sc.textContent = ok ? (run.streak > 1 ? '🔥 ' + fa(run.streak) + ' پاسخ پشت سر هم' : '✓ درست بود · ' + fa(run.right) + ' از ' + fa(D.quiz.length)) : '✗ این سؤال را در کارنامه مرور کن'; sc.className = 'st-streak' + (ok ? ' on' : ' off'); }
          fb.className = 'st-fb show ' + (ok ? 'ok' : 'no');
          fb.innerHTML = ok ? fbCard(true, 'درست است!', esc(r.why || '')) : fbCard(false, 'پاسخ درست: ' + esc(r.options[r.a]), esc(r.why || ''));
          var nx = el('button', 'st-btn', run.i === D.quiz.length - 1 ? 'دیدن کارنامه' : 'سؤال بعد');
          nx.type = 'button'; nx.onclick = function () { run.i++; if (run.i < D.quiz.length) step(); else finish(); };
          acts.appendChild(nx); nx.focus();
        };
        opts.appendChild(b);
      });
      p.appendChild(opts); p.appendChild(fb); p.appendChild(acts);
      swap(root.querySelector('.st-panel'), p, root);
      p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      document.onkeydown = function (e) {
        var n = ['1', '2', '3', '4'].indexOf(e.key); if (n < 0 || n >= r.options.length) return;
        var bt = opts.children[n]; if (bt && !bt.disabled) bt.click();
      };
    }
    function finish() {
      document.onkeydown = null;
      var st = state(), total = D.quiz.length, pass = (run.right / total) >= PASS;
      st.s.quiz = { score: run.right, total: total, pct: Math.round(run.right / total * 1000) / 10, at: Date.now(), ans: run.ans };
      st.s.quizBest = Math.max(st.s.quizBest || 0, run.best);
      if (pass) st.s.cert = true;
      save(st.all); report({ quiz: { score: run.right, total: total, pass: pass } });
      tab = 'quiz'; paint(); toast(pass ? 'قبول شدی! گواهی‌نامه باز شد ✓' : 'کارنامه آماده است');
    }
    step();
  }

  function renderQuiz() {
    var st = state(), s = st.s.quiz, box = el('div');
    if (!s) {
      var intro = el('div', 'st-panel');
      intro.innerHTML = '<div class="st-head"><div class="st-headtx"><h2>آزمون پایانی فصل ' + fa(D.chapter) + '</h2>' +
        '<span class="st-sub">' + fa(D.quiz.length) + ' سؤال از ' + esc(D.quizScope || 'درس‌های این فصل') + '</span></div><span class="st-step">' + fa(D.quiz.length) + ' سؤال</span></div>' +
        '<div class="st-play"><div class="st-stagewrap"><div class="st-stage">' + scene('class') + '</div></div><div class="st-side">' +
        '<p class="st-lead">' + (D.quizIntro || 'سؤال‌ها از درس‌های همین فصل‌اند.') + '</p>' +
        '<ul class="st-list"><li>هر پاسخ را با <b>دلیلش</b> می‌بینی؛ همین‌جا یاد می‌گیری.</li>' +
        '<li>پیشرفت با نقطه‌های بالای آزمون نمایش داده می‌شود.</li>' +
        '<li>در پایان کارنامهٔ درصدی و مرور همهٔ سؤال‌ها را داری.</li></ul>' +
        '<div class="st-meter"><span class="st-pill gold">قبولی: ۷۰٪ یا بیشتر</span><span class="st-pill">بازی‌های انجام‌شده: ' + fa(gamesPct(state().s)) + '٪</span></div>' +
        '<div class="st-actions"><button type="button" class="st-btn" data-start>شروع آزمون</button></div></div></div>';
      qs('[data-start]', intro).onclick = startQuiz;
      box.appendChild(intro); return box;
    }
    var pct = Math.round(s.score / s.total * 100), pass = (s.score / s.total) >= PASS;
    var res = el('div', 'st-panel');
    res.innerHTML = '<div class="st-head"><h2>کارنامهٔ آزمون فصل ' + fa(D.chapter) + '</h2><span class="st-step">' + fa(s.total) + ' سؤال</span></div>' +
      '<div class="st-score"><div class="st-ring" style="--p:' + pct + '"><span>' + fa(pct) + '٪</span></div>' +
      '<div><div class="st-verdict ' + (pass ? 'pass' : 'fail') + '">' + (pass ? 'قبول شدی؛ گواهی‌نامه‌ات باز شد.' : 'قبول نشدی؛ برای قبولی به ۷۰٪ نیاز داری.') + '</div>' +
      '<div style="color:var(--muted);font-size:.9rem">' + fa(s.score) + ' پاسخ درست از ' + fa(s.total) + ' سؤال</div>' +
      '<div class="st-chips"><span class="st-pill">' + (pass ? 'قبولی: ۷۰٪ ✓' : 'حد قبولی: ۷۰٪') + '</span>' +
      '<span class="st-pill">بازی‌های فصل: ' + fa(gamesPct(state().s)) + '٪</span>' +
      ((s.quizBest || 0) > 1 ? '<span class="st-pill gold">بهترین زنجیره: ' + fa(s.quizBest) + ' پاسخ</span>' : '') + '</div></div></div>' +
      (pass ? confetti() : '');
    var acts = el('div', 'st-actions');
    var again = el('button', 'st-btn ghost', 'آزمون دوباره'); again.type = 'button'; again.onclick = startQuiz;
    var toCert = el('button', 'st-btn' + (pass ? ' gold' : ''), pass ? 'دیدن گواهی‌نامه' : 'گواهی‌نامه (قفل)');
    toCert.type = 'button'; toCert.onclick = function () { tab = 'cert'; paint(); };
    acts.appendChild(again); acts.appendChild(toCert); res.appendChild(acts);
    if (s.ans && s.ans.length === s.total) {
      var det = el('div', 'st-detail');
      det.innerHTML = '<h3>مرور پاسخ‌ها</h3><div class="st-rev"></div>';
      var rev = qs('.st-rev', det);
      s.ans.forEach(function (a) {
        var it = D.quiz[a.i]; if (!it) return;
        var d = el('details');
        d.innerHTML = '<summary><span class="st-tag ' + (a.ok ? 'ok' : 'no') + '">' + (a.ok ? 'درست' : 'نادرست') + '</span>' + esc(it.q) + '</summary>' +
          '<div class="st-line">پاسخ تو: <b>' + esc(it.options[a.pick] || '—') + '</b></div>' +
          '<div class="st-line">پاسخ درست: <b>' + esc(it.options[it.a]) + '</b></div>' +
          '<div class="st-line">دلیل: ' + esc(it.why || '') + '</div>';
        rev.appendChild(d);
      });
      res.appendChild(det);
    }
    box.appendChild(res); return box;
  }

  /* ---------- گواهی ---------- */
  function renderCert() {
    var st = state(), s = st.s.quiz, pass = !!s && (s.score / s.total) >= PASS, box = el('div');
    var lockIc = '<svg viewBox="0 0 24 24" fill="none" stroke="#b9862c" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.6" fill="#b9862c"/></svg>';
    if (!pass) {
      var lock = el('div', 'st-panel');
      lock.innerHTML = '<div class="st-head"><h2>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + '</h2><span class="st-step">قفل</span></div>' +
        '<div class="st-lock">' + lockIc + '<div>گواهی‌نامه پس از قبولی در آزمون پایانی (۷۰٪ یا بیشتر) باز می‌شود.<br>' +
        (s ? 'نتیجهٔ فعلی: ' + fa(s.score) + ' از ' + fa(s.total) : 'هنوز آزمون را نداده‌ای.') + '</div></div>';
      var b = el('button', 'st-btn', 'رفتن به آزمون'); b.type = 'button'; b.onclick = function () { tab = 'quiz'; paint(); };
      var acts = el('div', 'st-actions'); acts.appendChild(b); lock.appendChild(acts);
      box.appendChild(lock); return box;
    }
    var sheet = el('div', 'st-panel');
    sheet.innerHTML = '<div class="st-head"><h2>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + '</h2><span class="st-step">آمادهٔ چاپ</span></div>' +
      '<p style="color:var(--muted);font-size:.86rem">این گواهی با نام ثبت‌شدهٔ تو ساخته می‌شود؛ برای چاپ یا PDF از دکمهٔ پایین استفاده کن.</p>';
    var mount = el('div', 'st-certbox'); sheet.appendChild(mount);
    var acts = el('div', 'st-actions');
    var pr = el('button', 'st-btn gold', 'چاپ / ذخیرهٔ PDF'); pr.type = 'button';
    pr.onclick = function () { try { g.HakimCert.print(); } catch (e) { window.print(); } };
    acts.appendChild(pr); sheet.appendChild(acts); box.appendChild(sheet);
    setTimeout(function () {
      if (!g.HakimCert) { mount.innerHTML = '<div class="st-lock">برای ساخت گواهی، صفحه را دوباره باز کن.</div>'; return; }
      g.HakimCert.mount(mount, {
        world: 'مطالعات اجتماعی پنجم', kind: 'cert', subtitle: 'گواهی‌نامهٔ پایان فصل',
        name: learner() || 'دانش‌آموز مهمان', grade: 'پایهٔ پنجم دبستان',
        course: 'مطالعات اجتماعی · ' + D.chapterName,
        achievement: 'آزمون جامع پایان فصل را با موفقیت گذراند',
        program: D.certProgram || ('ایستگاه پایان فصل ' + fa(D.chapter)),
        stats: [
          { icon: '٪', value: fa(Math.round(s.score / s.total * 100)) + '٪', label: 'درصد آزمون' },
          { icon: '✓', value: fa(s.score) + ' از ' + fa(s.total), label: 'پاسخ درست' },
          { icon: '★', value: fa(gamesPct(state().s)) + '٪', label: 'بازی‌های فصل' }
        ],
        skillsTitle: 'مهارت‌های سنجیده‌شده',
        skills: (D.certSkills || []).map(function (t) { return { title: t, sub: '', done: true }; }),
        quote: 'یادگیری، نتیجهٔ تمرین و پرسیدن است.',
        accent: '#17604f', accent2: '#c08b32', ariaLabel: 'گواهی‌نامهٔ پایان فصل ' + D.chapter
      });
    }, 30);
    return box;
  }

  /* ---------- نقاشی ---------- */
  function paint() {
    [].forEach.call(root.children, function (c) { if (!c.classList.contains('st-tabs')) c.remove(); });
    swap(root.querySelector('.st-tabs'), renderTabs(), root);
    if (tab === 'games') root.appendChild(renderGames());
    else if (tab === 'quiz') root.appendChild(renderQuiz());
    else root.appendChild(renderCert());
    [].forEach.call(root.querySelectorAll('.st-tab'), function (b) { b.setAttribute('aria-selected', b.dataset.tab === tab ? 'true' : 'false'); });
  }

  g.MOTST = {
    define: function (d) { DEFS[d.key] = d; },
    start: function (opt) {
      D = DEFS[opt.key]; root = qs(opt.mount || '#stApp');
      if (!D || !root) return;
      root.innerHTML = ''; tab = 'games'; paint();
      try { if (g.HakimCompanion && g.HakimCompanion.mount) g.HakimCompanion.mount({ gameId: D.gameId, chapter: D.chapter }); } catch (e) {}
    },
    _pass: PASS
  };
})(window);
