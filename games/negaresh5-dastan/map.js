/* داستان‌سرا — «سرزمین قصه‌ها»: نقشهٔ ماجرایی ۱۷ درس در شش سرزمین (فصل‌های کتاب).
   مبین با قلم پَر حکیم روی جاده راه می‌رود؛ هر سرزمین تا وقتی درس‌هایش انجام نشده بی‌رنگ است و با پیشرفت، رنگ‌هایش برمی‌گردد.
   window.DastanMap = { hero, render } — بدون وابستگی؛ app.js داده و رویدادها را می‌دهد. */
window.DastanMap = (function () {
  'use strict';
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── قهرمان: مبین با کوله، شال، کلاه، قلم پَر و همراه ───────── */
  const HATS = {
    beanie: '<path d="M-17 -40 C-16 -60 16 -60 17 -40Z" fill="#e53950"/><rect x="-18" y="-43" width="36" height="7" rx="3.5" fill="#fff"/><circle cy="-60" r="5" fill="#fff"/>',
    straw: '<ellipse cy="-41" rx="29" ry="7" fill="#e3b75a"/><path d="M-15 -42 C-15 -60 15 -60 15 -42Z" fill="#f0c96b"/><rect x="-15" y="-47" width="30" height="5" fill="#b8452f"/>',
    grad: '<path d="M-14 -46 h28 v8 c-8 4 -20 4 -28 0Z" fill="#26304a"/><path d="M0 -62 L30 -52 L0 -42 L-30 -52Z" fill="#33405f"/><path d="M22 -50 v14" stroke="#f5c542" stroke-width="2.5"/><circle cx="22" cy="-35" r="3" fill="#f5c542"/>',
    crown: '<path d="M-17 -40 L-19 -60 L-9 -50 L0 -64 L9 -50 L19 -60 L17 -40Z" fill="#f7d04b" stroke="#c8961d" stroke-width="2"/><circle cx="0" cy="-48" r="3" fill="#e53950"/><circle cx="-10" cy="-45" r="2.4" fill="#2f80ed"/><circle cx="10" cy="-45" r="2.4" fill="#27ae60"/>'
  };
  const CAPES = { green: '#27ae60', blue: '#2f80ed', purple: '#7b4fc9', red: '#d63a3a' };
  const QUILL = { white: ['#fbf7ee', '#cdbb95'], gold: ['#ffd65a', '#b8860b'], rainbow: ['url(#QG)', '#7b4fc9'] };
  function pet(kind) {
    if (kind === 'chick') return '<g class="pet" transform="translate(-34 -2)"><ellipse cy="-10" rx="11" ry="10" fill="#ffd84d"/><circle cx="-6" cy="-22" r="8" fill="#ffe066"/><circle cx="-8" cy="-24" r="1.6" fill="#222"/><path d="M-14 -22 l-6 2 6 2z" fill="#f08c00"/><path d="M-2 -1 v4 M3 -1 v4" stroke="#f08c00" stroke-width="2"/></g>';
    if (kind === 'cat') return '<g class="pet" transform="translate(-38 0)"><path d="M14 -10 C24 -14 26 -28 20 -30" stroke="#f0a04b" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cy="-10" rx="15" ry="10" fill="#f0a04b"/><circle cx="-12" cy="-22" r="10" fill="#f6b25e"/><path d="M-20 -28 l2 -10 6 6z M-10 -31 l5 -8 3 9z" fill="#f6b25e"/><circle cx="-15" cy="-23" r="1.6" fill="#222"/><circle cx="-9" cy="-23" r="1.6" fill="#222"/><path d="M-14 -18 q2 2 4 0" stroke="#7a3b2e" stroke-width="1.4" fill="none"/><path d="M-10 0 v0 M6 0 v0" /></g>';
    if (kind === 'owl') return '<g class="pet owl" transform="translate(-30 -64)"><ellipse cy="0" rx="12" ry="14" fill="#8a5a32"/><ellipse cy="4" rx="7" ry="8" fill="#e9cfa4"/><circle cx="-5" cy="-5" r="5" fill="#fff"/><circle cx="5" cy="-5" r="5" fill="#fff"/><circle cx="-5" cy="-5" r="2.3" fill="#222"/><circle cx="5" cy="-5" r="2.3" fill="#222"/><path d="M-2 0 l2 4 2 -4z" fill="#f08c00"/><path d="M-11 -12 l4 5 M11 -12 l-4 5" stroke="#8a5a32" stroke-width="3"/></g>';
    return '';
  }
  /* پاها جدا گروه‌بندی شده‌اند تا در راه رفتن تکان بخورند (کلاس walking روی گروه بیرونی). */
  function hero(o, uid) {
    o = o || {};
    const q = QUILL[o.quill] || QUILL.white, cape = CAPES[o.cape];
    const gid = 'QG' + (uid || '');
    return `<g class="hero-art">
      ${o.quill === 'rainbow' ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".35" stop-color="#ffd93d"/><stop offset=".65" stop-color="#4dd4ac"/><stop offset="1" stop-color="#6c8cff"/></linearGradient></defs>` : ''}
      <ellipse class="hero-shadow" cx="0" cy="2" rx="22" ry="5" fill="#000" opacity=".22"/>
      ${pet(o.pet)}
      ${cape ? `<path class="cape" d="M-12 -30 C-26 -16 -24 -2 -18 4 L18 4 C24 -2 26 -16 12 -30Z" fill="${cape}"/>` : ''}
      <rect x="10" y="-30" width="12" height="20" rx="4" fill="#e8892c"/><rect x="12" y="-26" width="8" height="5" rx="2" fill="#f6b25e"/>
      <g class="leg l1"><rect x="-9" y="-12" width="8" height="15" rx="3.5" fill="#34495e"/><ellipse cx="-6" cy="3" rx="6" ry="3" fill="#222"/></g>
      <g class="leg l2"><rect x="1" y="-12" width="8" height="15" rx="3.5" fill="#2c3e50"/><ellipse cx="5" cy="3" rx="6" ry="3" fill="#222"/></g>
      <rect x="-13" y="-34" width="26" height="25" rx="9" fill="#2f80ed"/>
      <path d="M-13 -22 h26" stroke="#2468c4" stroke-width="2"/>
      ${o.cape === 'green' || o.cape === 'blue' ? `<path d="M-12 -33 q12 7 24 0 l0 5 q-12 7 -24 0Z" fill="${cape}"/><rect x="-10" y="-30" width="6" height="14" rx="2" fill="${cape}"/>` : ''}
      <g class="arm"><rect x="-21" y="-32" width="8" height="18" rx="4" fill="#2f80ed" transform="rotate(18 -17 -32)"/></g>
      <circle cx="0" cy="-45" r="14" fill="#f2c9a0"/>
      <path d="M-14 -46 C-15 -62 15 -62 14 -46 C10 -54 -2 -55 -14 -46Z" fill="#2b1a10"/>
      <circle cx="-5" cy="-45" r="1.9" fill="#222"/><circle cx="5" cy="-45" r="1.9" fill="#222"/>
      <path d="M-5 -39 Q0 -35 5 -39" stroke="#7a3b2e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <circle cx="-9" cy="-40" r="2.4" fill="#f59e9e" opacity=".55"/><circle cx="9" cy="-40" r="2.4" fill="#f59e9e" opacity=".55"/>
      ${HATS[o.hat] ? `<g transform="translate(0 -9)">${HATS[o.hat]}</g>` : ''}
      <g class="quill" transform="translate(-22 -16) rotate(-28)"><path d="M0 0 C-6 -22 2 -44 16 -56 C14 -36 10 -18 2 0Z" fill="${o.quill === 'rainbow' ? `url(#${gid})` : q[0]}" stroke="${q[1]}" stroke-width="1.2"/><path d="M1 0 C5 -18 10 -36 15 -54" stroke="${q[1]}" stroke-width="1.2" fill="none"/><path d="M0 0 l-2 7" stroke="#333" stroke-width="2"/></g>
    </g>`;
  }

  /* ───────── تزئین‌های هر سرزمین ───────── */
  const DECO = [
    [ // ۱ آفرینش: باغ شکوفه، گل، پروانه
      '<g><rect x="-4" y="-6" width="8" height="26" rx="3" fill="#8a5a2b"/><circle cy="-18" r="20" fill="#f8bbd0"/><circle cx="-14" cy="-8" r="13" fill="#f48fb1"/><circle cx="14" cy="-9" r="14" fill="#f8a5c2"/><circle cx="-5" cy="-24" r="3" fill="#fff"/><circle cx="8" cy="-14" r="3" fill="#fff"/></g>',
      '<g><path d="M0 20 v-18" stroke="#3f9b4f" stroke-width="3"/>' + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12" rx="6" ry="10" fill="#ffb3c7" transform="rotate(${a} 0 0)"/>`).join('') + '<circle r="6" fill="#ffd54f"/></g>',
      '<g class="flap"><path d="M0 0 C-16 -18 -26 -2 -12 6 C-22 14 -8 22 0 8 C8 22 22 14 12 6 C26 -2 16 -18 0 0Z" fill="#ab47bc"/><circle cx="-10" cy="-4" r="3" fill="#fff59d"/><circle cx="10" cy="-4" r="3" fill="#fff59d"/><path d="M0 -8 v16" stroke="#4a148c" stroke-width="2.4"/></g>'
    ],
    [ // ۲ دانایی و هوشیاری: کتاب‌ها، جغد، گنبد بیمارستان رازی
      '<g><rect x="-22" y="4" width="44" height="10" rx="2" fill="#2f80ed"/><rect x="-18" y="-6" width="38" height="10" rx="2" fill="#e53950"/><rect x="-20" y="-16" width="40" height="10" rx="2" fill="#27ae60"/><rect x="-14" y="-26" width="30" height="10" rx="2" fill="#f2b632"/></g>',
      '<g><path d="M-14 16 h28" stroke="#6d4c2f" stroke-width="4"/><ellipse cy="0" rx="14" ry="16" fill="#8a5a32"/><ellipse cy="5" rx="8" ry="9" fill="#e9cfa4"/><circle cx="-6" cy="-6" r="6" fill="#fff"/><circle cx="6" cy="-6" r="6" fill="#fff"/><circle cx="-6" cy="-6" r="2.6" fill="#222" class="blink"/><circle cx="6" cy="-6" r="2.6" fill="#222" class="blink"/><path d="M-2 0 l2 5 2 -5z" fill="#f08c00"/></g>',
      '<g><rect x="-26" y="-4" width="52" height="24" fill="#e8d3a8"/><path d="M-20 -4 a20 20 0 0 1 40 0Z" fill="#2aa6b8"/><path d="M0 -24 v-8" stroke="#c8961d" stroke-width="3"/><rect x="-6" y="6" width="12" height="14" rx="6" fill="#8a5a2b"/><rect x="-20" y="4" width="8" height="8" fill="#9fd3e6"/><rect x="12" y="4" width="8" height="8" fill="#9fd3e6"/></g>'
    ],
    [ // ۳ ایران من: ستون تخت‌جمشید، پرچم، انار
      '<g><rect x="-22" y="16" width="44" height="6" fill="#c9a26b"/><rect x="-16" y="-26" width="9" height="42" fill="#e3c38d"/><rect x="7" y="-26" width="9" height="42" fill="#e3c38d"/><rect x="-22" y="-34" width="44" height="9" rx="2" fill="#d4ae73"/><path d="M-22 -34 q6 -8 12 0 M10 -34 q6 -8 12 0" stroke="#b08850" stroke-width="3" fill="none"/></g>',
      '<g><path d="M-12 22 v-52" stroke="#6d4c2f" stroke-width="3"/><g class="wave"><path d="M-12 -30 h30 v8 h-30z" fill="#239f40"/><path d="M-12 -22 h30 v8 h-30z" fill="#fff"/><path d="M-12 -14 h30 v8 h-30z" fill="#da0000"/></g></g>',
      '<g><circle cy="2" r="16" fill="#d32f2f"/><path d="M-6 -14 l6 -6 6 6z" fill="#b71c1c"/><circle cx="-5" cy="0" r="2.5" fill="#ffcdd2"/><circle cx="4" cy="5" r="2.5" fill="#ffcdd2"/><path d="M8 -20 c6 -4 12 -2 14 2 c-6 2 -10 1 -14 -2Z" fill="#43a047"/></g>'
    ],
    [ // ۴ نام‌آوران: بنای یادبود، مدال، طومار
      '<g><path d="M-26 22 L-8 -34 Q0 -42 8 -34 L26 22 L12 22 Q0 -4 -12 22Z" fill="#eae4f5" stroke="#9c88c9" stroke-width="2"/><path d="M-6 -20 h12 M-10 -6 h20" stroke="#9c88c9" stroke-width="2"/></g>',
      '<g><path d="M-8 -26 l8 14 8 -14z" fill="#2f80ed"/><path d="M-8 -26 l-6 0 10 16 M8 -26 l6 0 -10 16" fill="#e53950"/><circle cy="2" r="14" fill="#f7d04b" stroke="#c8961d" stroke-width="2.5"/><path d="M0 -6 l2.5 5 5.5 .8 -4 3.9 1 5.5 -5 -2.6 -5 2.6 1 -5.5 -4 -3.9 5.5 -.8z" fill="#fff6c9"/></g>',
      '<g><rect x="-20" y="-16" width="40" height="30" rx="3" fill="#fff3d6" stroke="#c9a26b" stroke-width="2"/><circle cx="-20" cy="-1" r="5" fill="#e3c38d"/><circle cx="20" cy="-1" r="5" fill="#e3c38d"/><path d="M-12 -8 h24 M-12 -1 h24 M-12 6 h16" stroke="#9c7a4a" stroke-width="2"/></g>'
    ],
    [ // ۵ راه زندگی: کاج، ابر باران، چتر
      '<g><rect x="-3" y="10" width="6" height="12" fill="#6d4c2f"/><path d="M0 -34 L18 -6 H8 L22 12 H-22 L-8 -6 H-18Z" fill="#2e7d4f"/><path d="M0 -34 L10 -18 H-4Z" fill="#43a067"/></g>',
      '<g><g fill="#cfd8e3"><ellipse cx="0" cy="-12" rx="22" ry="11"/><ellipse cx="14" cy="-18" rx="13" ry="10"/><ellipse cx="-14" cy="-16" rx="11" ry="8"/></g><g class="rain" stroke="#4fa3e0" stroke-width="2.5" stroke-linecap="round"><path d="M-12 2 l-3 8"/><path d="M0 4 l-3 8"/><path d="M12 2 l-3 8"/></g></g>',
      '<g><path d="M-22 -2 Q0 -30 22 -2 Q16 -8 11 -2 Q5 -8 0 -2 Q-5 -8 -11 -2 Q-16 -8 -22 -2Z" fill="#e53950"/><path d="M0 -2 v20 q0 5 -5 5" stroke="#5b3a2a" stroke-width="2.5" fill="none"/></g>'
    ],
    [ // ۶ علم و عمل: رصدخانه، دوربین نجومی، چرخ‌دنده
      '<g><rect x="-22" y="0" width="44" height="22" fill="#d9cbb0"/><path d="M-22 0 a22 22 0 0 1 44 0Z" fill="#7d8aa8"/><path d="M-3 -21 l20 -14 4 6 -20 12z" fill="#33405f"/></g>',
      '<g><path d="M-14 22 L0 0 L14 22 M0 0 v22" stroke="#6d4c2f" stroke-width="3" fill="none"/><rect x="-22" y="-12" width="40" height="10" rx="5" fill="#2f80ed" transform="rotate(-24)"/><circle cx="18" cy="-18" r="3" fill="#ffd54f" class="twinkle"/></g>',
      '<g class="spin"><circle r="16" fill="none" stroke="#e8892c" stroke-width="8" stroke-dasharray="6 4.5"/><circle r="9" fill="#f6b25e"/><circle r="3.5" fill="#fff3d6"/></g>'
    ]
  ];
  const LAND = [
    { c: '#bfe8b5', e: '#8fcf83', ink: '#2c6e2a', name: 'باغ آفرینش' },
    { c: '#c5dcf7', e: '#93bdee', ink: '#1f4f8c', name: 'شهر دانایی' },
    { c: '#f6dfae', e: '#e5bf72', ink: '#7a5310', name: 'سرزمین ایران' },
    { c: '#dccff4', e: '#b6a1e6', ink: '#4a2f8a', name: 'تالار نام‌آوران' },
    { c: '#b9e3d9', e: '#7fc8b6', ink: '#11584a', name: 'جنگل کاج‌ها' },
    { c: '#f7cfae', e: '#eba678', ink: '#7c3a10', name: 'رصدخانهٔ دانش' }
  ];

  /* ───────── چیدمان ───────── */
  function layout(wide, n, starts) {
    if (wide) {
      const W = 1200, H = 800, rows = [[1090, 920, 750, 580, 410, 240], [150, 330, 510, 690, 870, 1050], [1060, 870, 680, 490, 300]], ys = [170, 420, 660];
      const jit = [0, -16, 10, -12, 14, -6];
      const pts = [];
      rows.forEach((r, ri) => r.forEach((x, i) => pts.push([x, ys[ri] + jit[(i + ri) % 6]])));
      return { W, H, pts: pts.slice(0, n), goal: [118, 640], r: 31, font: 15 };
    }
    // باریک: جادهٔ مارپیچ عمودی؛ پیش از هر فصل فاصلهٔ بیشتری برای نوار نام فصل
    const W = 420, step = 118, gap = 58;
    let y = 120;
    const pts = Array.from({ length: n }, (_, i) => { if (i && starts.has(i)) y += gap; const p = [Math.round(210 + 112 * Math.sin(i * 1.05 + 0.5)), y]; y += step; return p; });
    return { W, H: y + 150, pts, goal: [210, y + 30], r: 30, font: 16 };
  }
  // منحنی نرم از میان نقطه‌ها (کتمول‌رام → بزیه)
  function segPath(p0, p1, p2, p3) {
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return `M${p1[0]} ${p1[1]} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  const textW = (t, f) => Math.max(60, t.length * f * 0.56 + 22);

  /* m = { lessons:[{n,title,chapter(ci), pct, stars, done, art:{has,done}, cur}], chapters:[{name, pct}], pos, outfit, nextIdx } */
  function render(box, m, on) {
    const wide = box.clientWidth >= 700;
    const starts = new Set(m.lessons.map((l, i) => (i && l.ci !== m.lessons[i - 1].ci ? i : -1)));
    const Lo = layout(wide, m.lessons.length, starts), P = Lo.pts.concat([Lo.goal]);
    const segs = P.slice(0, -1).map((p, i) => segPath(P[i - 1] || p, p, P[i + 1], P[i + 2] || P[i + 1]));
    // سرزمین‌ها: لکه‌های نرم دور ایستگاه‌های هر فصل
    const lands = m.chapters.map((ch, ci) => {
      const ids = m.lessons.map((l, i) => (l.ci === ci ? i : -1)).filter((i) => i >= 0), lc = LAND[ci % LAND.length];
      const R = wide ? 104 : 96;
      const blobs = ids.map((i) => `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="${R}"/>`).join('') + ids.slice(1).map((i) => `<circle cx="${(P[i][0] + P[i - 1][0]) / 2}" cy="${(P[i][1] + P[i - 1][1]) / 2}" r="${R * 0.92}"/>`).join('');
      const tone = ch.pct >= 1 ? 'full' : ch.pct > 0 ? 'part' : 'gray';
      // تزئین‌ها: کنار جاده، عمود بر مسیر
      const spots = [];
      ids.forEach((i, k) => {
        const a = P[i], b = P[i + 1] || P[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = wide ? 82 : 78, s = k % 2 ? -1 : 1;
        spots.push([mx + nx * d * s, my + ny * d * s]);
        if (k === 0 || k === ids.length - 1) spots.push([mx - nx * d * s, my - ny * d * s]);
      });
      const deco = spots.slice(0, 4).map((s, k) => `<g transform="translate(${s[0].toFixed(0)} ${s[1].toFixed(0)}) scale(${wide ? 1.05 : 0.95})">${DECO[ci % 6][k % 3]}</g>`).join('');
      return `<g class="land ${tone}" style="--lc:${lc.c};--le:${lc.e}">
        <g class="blob" fill="${lc.e}" transform="translate(0 6)">${blobs}</g><g class="blob" fill="${lc.c}">${blobs}</g>
        <g class="deco">${deco}</g>
      </g>`;
    }).join('');
    const ribbons = m.chapters.map((ch, ci) => {
      const ids = m.lessons.map((l, i) => (l.ci === ci ? i : -1)).filter((i) => i >= 0), lc = LAND[ci % LAND.length], f = P[ids[0]];
      const label = `فصل ${fa(ci + 1)}: ${ch.name}`, lw = textW(label, 14), tone = ch.pct >= 1 ? 'full' : ch.pct > 0 ? 'part' : 'gray';
      const ly = Math.max(28, f[1] - (wide ? 86 : 78)), lx = wide ? Math.min(Lo.W - lw / 2 - 10, Math.max(lw / 2 + 10, f[0])) : Lo.W / 2;
      return `<g class="ribbon ${tone}" transform="translate(${lx.toFixed(0)} ${ly})"><rect x="${(-lw / 2).toFixed(0)}" y="-15" width="${lw.toFixed(0)}" height="28" rx="14" fill="#fffaf0" stroke="${lc.e}" stroke-width="2.5"/><text y="5" text-anchor="middle" fill="${lc.ink}">${esc(label)}</text>
        ${tone === 'full' ? `<g class="shine"><path d="M${(lw / 2 + 6).toFixed(0)} -10 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#ffd54f"/></g>` : ''}</g>`;
    }).join('');
    const doneUpTo = m.lessons.reduce((a, l, i) => (l.done ? i : a), -1);
    const stations = m.lessons.map((l, i) => {
      const [x, y] = P[i], r = Lo.r, C = 2 * Math.PI * (r + 6), lc = LAND[l.ci % 6];
      const st = l.done ? 'done' : l.pct > 0 ? 'part' : 'new';
      const tw = textW(l.title, Lo.font - 2);
      const lab = `<g class="lab" transform="translate(0 ${r + 24})"><rect x="${(-tw / 2).toFixed(0)}" y="-14" width="${tw.toFixed(0)}" height="26" rx="13"/><text y="5" text-anchor="middle">${esc(l.title)}</text></g>`;
      const stars = l.stars ? `<g class="stars" transform="translate(0 ${-r - 14})">${[0, 1, 2].map((k) => `<path transform="translate(${(k - 1) * 17} ${k === 1 ? -4 : 0})" d="M0 -8 l2.4 5 5.4 .7 -4 3.8 1 5.4 -4.8 -2.6 -4.8 2.6 1 -5.4 -4 -3.8 5.4 -.7z" class="${k < l.stars ? 'on' : ''}"/>`).join('')}</g>` : '';
      const chest = l.art.has ? `<g class="chest ${l.art.done ? 'open' : ''}" transform="translate(${r + 20} ${-r + 6})" aria-hidden="true"><rect x="-14" y="-6" width="28" height="18" rx="3" fill="#a0602b" stroke="#6b3d16" stroke-width="2"/><rect x="-14" y="-1" width="28" height="3" fill="#f2c45a"/><g class="lid"><path d="M-15 -6 Q0 -20 15 -6Z" fill="#b8733a" stroke="#6b3d16" stroke-width="2"/></g><rect x="-3" y="-3" width="6" height="7" rx="1.5" fill="#f2c45a"/>${l.art.done ? '<circle class="glow" cy="-10" r="10" fill="#fff3b0" opacity=".8"/>' : ''}</g>` : '';
      return `<g class="station ${st}${l.cur ? ' cur' : ''}" transform="translate(${x} ${y})" data-st="${i}" role="button" tabindex="0" aria-label="درس ${fa(l.n)}: ${esc(l.title)} — ${l.done ? 'کامل شده' : l.pct > 0 ? 'در حال انجام' : 'شروع نشده'}${l.stars ? '، ' + fa(l.stars) + ' ستاره' : ''}">
        ${l.cur ? `<circle class="pulse" r="${r + 10}"/>` : ''}
        <circle r="${r + 9}" class="base"/>
        <circle r="${r + 6}" class="ring-bg"/><circle r="${r + 6}" class="ring" stroke-dasharray="${(C * l.pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90)" style="stroke:${lc.ink}"/>
        <circle r="${r}" class="disc" style="--dc:${lc.e};--dk:${lc.ink}"/>
        <text class="num" y="${Lo.font * 0.5}" text-anchor="middle">${fa(l.n)}</text>
        ${l.done ? `<g class="tick" transform="translate(${-r + 2} ${-r + 4})"><circle r="10" fill="#27ae60" stroke="#fff" stroke-width="2.5"/><path d="M-4.5 0 l3 3.5 6 -6.5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>` : ''}
        ${stars}${chest}${lab}
      </g>`;
    }).join('');
    const [gx, gy] = Lo.goal, allDone = m.lessons.every((l) => l.done);
    const goal = `<g class="goal${allDone ? ' won' : ''}" transform="translate(${gx} ${gy})" data-goal="1" role="button" tabindex="0" aria-label="کاخ قصه‌ها: گواهی‌نامهٔ داستان‌سرا">
        <circle r="62" fill="url(#mpGlow)" class="g-glow"/>
        <rect x="-44" y="-30" width="88" height="54" fill="#f3e3c3" stroke="#b9894a" stroke-width="2.5"/>
        <rect x="-54" y="-58" width="22" height="82" fill="#ead6ad" stroke="#b9894a" stroke-width="2.5"/><rect x="32" y="-58" width="22" height="82" fill="#ead6ad" stroke="#b9894a" stroke-width="2.5"/>
        <path d="M-58 -58 L-43 -80 L-28 -58Z M28 -58 L43 -80 L58 -58Z" fill="#7b4fc9"/><path d="M-30 -30 L0 -62 L30 -30Z" fill="#9b6fe0"/>
        <path d="M-43 -80 v-14 M43 -80 v-14" stroke="#6d4c2f" stroke-width="2"/><path class="flag" d="M-43 -94 h16 l-5 5 5 5 h-16z M43 -94 h16 l-5 5 5 5 h-16z" fill="#e53950"/>
        <path d="M-12 24 v-22 a12 12 0 0 1 24 0 v22Z" fill="#8a5a2b"/><circle cy="-38" r="8" fill="#f7d04b" stroke="#c8961d" stroke-width="2"/>
        <g class="lab" transform="translate(0 46)"><rect x="-62" y="-14" width="124" height="26" rx="13"/><text y="5" text-anchor="middle">🏆 کاخ قصه‌ها</text></g>
      </g>`;
    const pos = Math.max(0, Math.min(m.lessons.length - 1, m.pos ?? m.nextIdx));
    const clouds = [0, 1, 2].map((i) => `<g class="cloud c${i}" transform="translate(${[180, 640, 980][i] * (wide ? 1 : 0.35)} ${[54, 30, 70][i]})"><g fill="#fff" opacity=".85"><ellipse rx="34" ry="14"/><ellipse cx="22" cy="-8" rx="22" ry="14"/><ellipse cx="-20" cy="-6" rx="18" ry="11"/></g></g>`).join('');
    box.innerHTML = `<svg class="ds-map-svg ${wide ? 'wide' : 'tall'}" viewBox="0 0 ${Lo.W} ${Lo.H}" role="group" aria-label="نقشهٔ سرزمین قصه‌ها: ۱۷ درس در شش فصل" style="font-size:${Lo.font}px">
      <defs>
        <linearGradient id="mpSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6f0"/><stop offset="1" stop-color="#4fb0d8"/></linearGradient>
        <linearGradient id="mpLand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9f0d6"/><stop offset="1" stop-color="#eedfb7"/></linearGradient>
        <radialGradient id="mpGlow"><stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset="1" stop-color="#ffd877" stop-opacity="0"/></radialGradient>
        <pattern id="mpWave" width="60" height="26" patternUnits="userSpaceOnUse"><path d="M0 13 q15 -9 30 0 t30 0" stroke="#d8f3ff" stroke-width="2" fill="none" opacity=".55"/></pattern>
      </defs>
      <rect width="${Lo.W}" height="${Lo.H}" fill="url(#mpSea)"/><rect class="waves" x="-60" width="${Lo.W + 120}" height="${Lo.H}" fill="url(#mpWave)"/>
      <rect x="16" y="16" width="${Lo.W - 32}" height="${Lo.H - 32}" rx="${wide ? 70 : 54}" fill="#e9d29c"/>
      <rect x="24" y="22" width="${Lo.W - 48}" height="${Lo.H - 46}" rx="${wide ? 64 : 48}" fill="url(#mpLand)"/>
      ${lands}
      <g class="road">${segs.map((d) => `<path d="${d}" class="r-edge"/>`).join('')}${segs.map((d) => `<path d="${d}" class="r-mid"/>`).join('')}</g>
      <g class="road-done">${segs.map((d, i) => `<path d="${d}" class="seg${i < doneUpTo + 1 && i <= doneUpTo ? ' lit' : ''}" data-seg="${i}"/>`).join('')}</g>
      <g class="ribbons">${ribbons}</g>
      ${clouds}
      ${goal}
      ${stations}
      <g class="hero" id="mapHero" transform="translate(${P[pos][0]} ${P[pos][1] - Lo.r - 4})"><g class="hero-flip"><g class="hero-bob">${hero(m.outfit, 'map')}</g></g></g>
    </svg>`;
    const svg = box.firstElementChild, heroEl = svg.querySelector('#mapHero'), flip = heroEl.querySelector('.hero-flip'), mids = svg.querySelectorAll('.road .r-mid');
    let at = pos, busy = false;
    const lift = Lo.r + 4;
    const place = (x, y) => heroEl.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - lift).toFixed(1)})`);
    // راه رفتن روی جاده، بخش به بخش
    function walk(to, done) {
      if (busy) return; to = Math.max(0, Math.min(P.length - 1, to));
      if (to === at || reduce()) { at = to; place(P[to][0], P[to][1]); done && done(); return; }
      busy = true;
      const dir = to > at ? 1 : -1, list = [];
      for (let i = at; i !== to; i += dir) list.push(dir > 0 ? i : i - 1);
      const per = Math.max(170, Math.min(420, 1700 / list.length));
      heroEl.classList.add('walking');
      let k = 0;
      const stepSeg = () => {
        const p = mids[list[k]], Lp = p.getTotalLength(), t0 = performance.now();
        const frame = (now) => {
          const u = Math.min(1, (now - t0) / per), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          const d = dir > 0 ? e * Lp : (1 - e) * Lp, pt = p.getPointAtLength(d), pt2 = p.getPointAtLength(Math.min(Lp, Math.max(0, d + dir * 2)));
          if (Math.abs(pt2.x - pt.x) > 0.2) flip.setAttribute('transform', pt2.x < pt.x ? 'scale(-1 1)' : 'scale(1 1)');
          place(pt.x, pt.y);
          if (u < 1) requestAnimationFrame(frame);
          else if (++k < list.length) stepSeg();
          else { at = to; busy = false; heroEl.classList.remove('walking'); on.arrive && on.arrive(to); done && done(); }
        };
        requestAnimationFrame(frame);
      };
      stepSeg();
    }
    const act = (el) => {
      if (el.hasAttribute('data-goal')) { walk(P.length - 1, () => on.goal && on.goal()); return; }
      const i = Number(el.getAttribute('data-st'));
      walk(i, () => on.open && on.open(i));
    };
    svg.querySelectorAll('[data-st],[data-goal]').forEach((el) => {
      el.addEventListener('click', () => act(el));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(el); } });
    });
    return { walk, wide, svg, at: () => at, focusStation: (i) => svg.querySelector(`[data-st="${i}"]`) };
  }

  return { hero, render, LAND };
})();
