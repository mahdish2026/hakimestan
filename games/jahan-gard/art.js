/* جهان‌گرد کوچک — کتابخانهٔ تصویرها (SVG) : نمادهای ایستگاه، خورشید و سیاره‌ها، کرهٔ زمین، نقشه‌ها و تصویرهای سؤال
   همه با SVG ساخته می‌شوند (بدون ایموجی) تا در همهٔ دستگاه‌ها یکسان و زیبا دیده شوند. */
(function (root) {
  'use strict';

  const M = root.JahanWorld;
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uidN = 0;
  const uid = (p) => 'jg' + (p || '') + (++uidN);
  const R2 = (v) => Math.round(v * 10) / 10;

  /* تصویر نقشهٔ «نچرال ارث» (همان فرمول d3) برای گذاشتن سنجاق روی نقشهٔ جهان */
  function nat(lat, lon) {
    const l = lon * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [R2(M.proj.tx + M.proj.k * x), R2(M.proj.ty - M.proj.k * y)];
  }

  /* ستاره‌های آسمان با جای ثابت (تصادفی ولی همیشه یکسان) */
  function stars(w, h, n, seed) {
    let s = seed || 7;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = R2(rnd() * w), y = R2(rnd() * h), r = R2(0.5 + rnd() * 1.4), d = R2(rnd() * 4);
      out += `<circle class="jg-twinkle" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${d}s"/>`;
    }
    return `<g class="jg-stars" fill="#fff">${out}</g>`;
  }

  /* ───── خورشید ───── */
  function sun(cx, cy, r, opts = {}) {
    const g = uid('sun');
    const rays = Array.from({ length: 12 }, (_, i) => {
      const a = i * 30;
      return `<path d="M0 ${-r * 1.18}L${r * 0.11} ${-r * 1.45}L0 ${-r * 1.62}L${-r * 0.11} ${-r * 1.45}Z" transform="rotate(${a})"/>`;
    }).join('');
    return `<g class="jg-sun ${opts.cls || ''}" transform="translate(${cx} ${cy})">
      <defs><radialGradient id="${g}" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffd84d"/><stop offset="1" stop-color="#ff8a1f"/></radialGradient>
      <radialGradient id="${g}h"><stop offset=".55" stop-color="#ffcf4d" stop-opacity=".55"/><stop offset="1" stop-color="#ff9f1c" stop-opacity="0"/></radialGradient></defs>
      <circle class="jg-sun-halo" r="${r * 2.1}" fill="url(#${g}h)"/>
      ${opts.noRays ? '' : `<g class="jg-sun-rays" fill="#ffc83d">${rays}</g>`}
      <circle r="${r}" fill="url(#${g})"/>
      ${opts.face ? `<g class="jg-sun-face" fill="none" stroke="#b45309" stroke-width="${r * 0.07}" stroke-linecap="round"><path d="M${-r * 0.38} ${-r * 0.1}q${r * 0.12} ${-r * 0.14} ${r * 0.24} 0M${r * 0.14} ${-r * 0.1}q${r * 0.12} ${-r * 0.14} ${r * 0.24} 0"/><path d="M${-r * 0.3} ${r * 0.22}q${r * 0.3} ${r * 0.3} ${r * 0.6} 0"/></g><circle cx="${-r * 0.52}" cy="${r * 0.18}" r="${r * 0.12}" fill="#ff7a59" opacity=".5"/><circle cx="${r * 0.52}" cy="${r * 0.18}" r="${r * 0.12}" fill="#ff7a59" opacity=".5"/>` : ''}
    </g>`;
  }

  /* ───── سیاره‌ها ───── */
  const PLANETS = [
    { id: 'mercury', name: 'عطارد', c1: '#d6cfc7', c2: '#8d8378', r: 7, fact: 'نزدیک‌ترین سیاره به خورشید.' },
    { id: 'venus', name: 'ناهید', c1: '#fff1c4', c2: '#d9a441', r: 10, fact: 'دومین سیاره از خورشید.' },
    { id: 'earth', name: 'زمین', c1: '#8fd3ff', c2: '#1f6fd1', r: 11, fact: 'خانهٔ ما! سومین سیاره از خورشید.', earth: true },
    { id: 'mars', name: 'مریخ', c1: '#ffb08a', c2: '#c2410c', r: 8.5, fact: 'چهارمین سیاره؛ همسایهٔ بیرونی زمین.' },
    { id: 'jupiter', name: 'مشتری', c1: '#fbe3c2', c2: '#c27a3e', r: 24, fact: 'بزرگ‌ترین سیارهٔ منظومهٔ شمسی؛ پنجمین سیاره از خورشید.', bands: true },
    { id: 'saturn', name: 'زحل', c1: '#fff3cf', c2: '#d6a65a', r: 19, fact: 'سیاره‌ای با حلقه‌های زیبا؛ ششمین سیاره از خورشید.', ring: true },
    { id: 'uranus', name: 'اورانوس', c1: '#d9fbff', c2: '#4cc3d1', r: 14, fact: 'هفتمین سیاره از خورشید.' },
    { id: 'neptune', name: 'نپتون', c1: '#a9c3ff', c2: '#2f4fd6', r: 13.5, fact: 'دورترین سیاره از خورشید در منظومهٔ شمسی.' }
  ];
  function planet(p, r, opts = {}) {
    const g = uid('pl');
    const R = r || p.r;
    let deco = '';
    if (p.bands) deco = `<g opacity=".55" clip-path="url(#${g}c)"><rect x="${-R}" y="${-R * 0.45}" width="${R * 2}" height="${R * 0.16}" fill="#b0652d"/><rect x="${-R}" y="${-R * 0.05}" width="${R * 2}" height="${R * 0.22}" fill="#e8b98a"/><rect x="${-R}" y="${R * 0.35}" width="${R * 2}" height="${R * 0.14}" fill="#a85a28"/><ellipse cx="${R * 0.35}" cy="${R * 0.28}" rx="${R * 0.2}" ry="${R * 0.11}" fill="#c0392b"/></g>`;
    if (p.earth) deco = `<g clip-path="url(#${g}c)" fill="#3fbf6a"><path d="M${-R * 0.6} ${-R * 0.5}c${R * 0.4} ${-R * 0.3} ${R * 0.7} 0 ${R * 0.5} ${R * 0.3}s${-R * 0.5} ${R * 0.2} ${-R * 0.3} ${R * 0.5}s${-R * 0.4} ${R * 0.1} ${-R * 0.5} ${-R * 0.2}Z"/><path d="M${R * 0.2} ${R * 0.1}c${R * 0.3} 0 ${R * 0.6} ${R * 0.2} ${R * 0.4} ${R * 0.5}s${-R * 0.4} ${R * 0.2} ${-R * 0.5} 0Z"/></g>`;
    const ring = p.ring ? (front) => `<ellipse rx="${R * 1.85}" ry="${R * 0.5}" fill="none" stroke="#e9cf8f" stroke-width="${R * 0.28}" opacity=".9" ${front ? `clip-path="url(#${g}f)"` : ''}/>` : () => '';
    return `<g class="jg-planet ${opts.cls || ''}" ${opts.attrs || ''}>
      <defs><radialGradient id="${g}" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></radialGradient>
      <clipPath id="${g}c"><circle r="${R}"/></clipPath><clipPath id="${g}f"><rect x="${-R * 2.2}" y="0" width="${R * 4.4}" height="${R}"/></clipPath></defs>
      ${p.ring ? `<g transform="rotate(-16)">${ring(false)}</g>` : ''}
      <circle r="${R}" fill="url(#${g})"/>${deco}
      <circle r="${R}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
      ${p.ring ? `<g transform="rotate(-16)">${ring(true)}</g>` : ''}
    </g>`;
  }

  /* ───── کرهٔ زمین از بالای قطب شمال (شعاع ۱۰۰) ───── */
  const IRAN_POLAR_ANGLE = Math.atan2(M.globes.polarIran[1], M.globes.polarIran[0]) * 180 / Math.PI; // ≈ ۳۷ درجه
  /* زاویهٔ چرخش برای اینکه ساعت محلی ایران «h» باشد (خورشید در سمت راست) */
  const polarThetaForHour = (h) => IRAN_POLAR_ANGLE + (h - 12) * 15;
  function polarEarth(opts = {}) {
    const g = uid('pe');
    const theta = opts.theta ?? polarThetaForHour(opts.hour ?? 12);
    const [ix, iy] = M.globes.polarIran;
    return `<g class="jg-polar">
      <defs>
        <radialGradient id="${g}o" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#4fb3ff"/><stop offset="1" stop-color="#1550b8"/></radialGradient>
        <linearGradient id="${g}n" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#050a26" stop-opacity=".82"/><stop offset=".47" stop-color="#050a26" stop-opacity=".66"/><stop offset=".53" stop-color="#050a26" stop-opacity="0"/></linearGradient>
        <radialGradient id="${g}a"><stop offset=".9" stop-color="#9be7ff" stop-opacity="0"/><stop offset=".96" stop-color="#9be7ff" stop-opacity=".55"/><stop offset="1" stop-color="#9be7ff" stop-opacity="0"/></radialGradient>
        <clipPath id="${g}c"><circle r="100"/></clipPath>
      </defs>
      <circle r="112" fill="url(#${g}a)"/>
      <circle r="100" fill="url(#${g}o)"/>
      <g class="jg-polar-spin" transform="rotate(${R2(-theta)})">
        <path d="${M.globes.polar}" fill="#46b86a" stroke="#2f8a4d" stroke-width=".6"/>
        <circle r="7" fill="#f5fbff" opacity=".9"/>
        ${opts.iran === false ? '' : `<g transform="translate(${ix} ${iy})"><circle class="jg-pulse" r="9" fill="#ffd84d" opacity=".5"/><circle r="5" fill="#e11d48" stroke="#fff" stroke-width="2"/></g>`}
      </g>
      <rect x="-100" y="-100" width="200" height="200" fill="url(#${g}n)" clip-path="url(#${g}c)" class="jg-night"/>
      <circle r="100" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.5"/>
    </g>`;
  }

  /* ───── زمین کوچک در مدار (با محور کج و نیمهٔ تاریک رو به خورشید نیست) ───── */
  function miniEarth(r, sunAngleDeg, opts = {}) {
    const g = uid('me');
    return `<g class="jg-mini-earth">
      <defs><radialGradient id="${g}" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#1b5fc4"/></radialGradient><clipPath id="${g}c"><circle r="${r}"/></clipPath></defs>
      <circle r="${r * 1.25}" fill="#9be7ff" opacity=".18"/>
      <circle r="${r}" fill="url(#${g})"/>
      <g clip-path="url(#${g}c)" fill="#48b86c"><path d="M${-r * 0.7} ${-r * 0.4}c${r * 0.4} ${-r * 0.5} ${r * 0.9} ${-r * 0.2} ${r * 0.7} ${r * 0.2}s${-r * 0.6} ${r * 0.3} ${-r * 0.4} ${r * 0.6}s${-r * 0.5} 0 ${-r * 0.4} ${-r * 0.5}Z"/><path d="M${r * 0.15} ${r * 0.25}c${r * 0.3} -${r * 0.05} ${r * 0.6} ${r * 0.15} ${r * 0.45} ${r * 0.5}s-${r * 0.45} ${r * 0.15} -${r * 0.5} -${r * 0.1}Z"/><ellipse cy="${-r * 0.9}" rx="${r * 0.6}" ry="${r * 0.22}" fill="#f1f8ff"/></g>
      <g transform="rotate(${R2(sunAngleDeg)})" clip-path="url(#${g}c)"><path d="M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z" fill="#06102e" opacity=".62"/></g>
      ${opts.axis === false ? '' : `<line x1="${R2(-Math.sin(0.41) * r * 1.5)}" y1="${R2(Math.cos(0.41) * r * 1.5)}" x2="${R2(Math.sin(0.41) * r * 1.5)}" y2="${R2(-Math.cos(0.41) * r * 1.5)}" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2" opacity=".85"/>`}
    </g>`;
  }

  /* ───── زمین روبه‌رو (برای خط‌های فرضی) شعاع ۱۰۰ ───── */
  function frontGlobeBase(g) {
    return `<defs>
        <radialGradient id="${g}o" cx="38%" cy="34%" r="75%"><stop offset="0" stop-color="#6cc6ff"/><stop offset=".7" stop-color="#1e6fd8"/><stop offset="1" stop-color="#0d3c8f"/></radialGradient>
        <radialGradient id="${g}s" cx="34%" cy="30%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <clipPath id="${g}c"><circle r="100"/></clipPath>
      </defs>`;
  }

  /* مدار عرض جغرافیایی lat روی کرهٔ روبه‌رو: یک خط افقی (نمای دقیقاً از روبه‌رو) */
  const latY = (lat) => R2(-100 * Math.sin(lat * Math.PI / 180));
  const latHalf = (lat) => R2(100 * Math.cos(lat * Math.PI / 180));
  /* نصف‌النهار lon روی کرهٔ روبه‌رو: نیم‌بیضی */
  function meridianPath(lon) {
    const rx = R2(Math.abs(100 * Math.sin(lon * Math.PI / 180)));
    if (rx < 0.5) return 'M0 -100V100';
    return `M0 -100A${rx} 100 0 0 ${lon > 0 ? 1 : 0} 0 100`;
  }

  /* ───── نقشهٔ جهان ───── */
  const CONT = {
    asia: { name: 'آسیا', color: '#9ad94e', dark: '#5c9a1f' },
    europe: { name: 'اروپا', color: '#f2685c', dark: '#b33a2f' },
    africa: { name: 'آفریقا', color: '#ffc94a', dark: '#c48b0c' },
    namerica: { name: 'آمریکای شمالی', color: '#f58cc4', dark: '#b84d88' },
    samerica: { name: 'آمریکای جنوبی', color: '#c49cff', dark: '#7d52c9' },
    australia: { name: 'استرالیا', color: '#f59a4a', dark: '#b8611a' },
    antarctica: { name: 'قطب جنوب', color: '#f4fbff', dark: '#9fb6c8' }
  };
  const OCEANS = {
    pacific: { name: 'اقیانوس آرام', at: ['pacific', 'pacific2'] },
    atlantic: { name: 'اقیانوس اطلس', at: ['atlantic'] },
    indian: { name: 'اقیانوس هند', at: ['indian'] },
    arctic: { name: 'اقیانوس منجمد شمالی', at: ['arctic'] },
    southern: { name: 'اقیانوس منجمد جنوبی', at: ['southern'] }
  };
  function worldMap(opts = {}) {
    const g = uid('wm');
    const hl = opts.highlight || null;
    const lands = Object.keys(CONT).map((k) => {
      const c = CONT[k];
      const on = !hl || hl === k;
      const fill = opts.plain ? '#7bc96f' : on ? c.color : '#c9d6c5';
      return `<path class="jg-cont ${hl === k ? 'is-hl' : ''}" data-cont="${k}" d="${M.continents[k]}" fill="${fill}" stroke="${opts.plain ? '#4f8f45' : on ? c.dark : '#9fb09a'}" stroke-width=".7" ${opts.interactive ? `tabindex="0" role="button" aria-label="${c.name}"` : ''}/>`;
    }).join('');
    const ru = (key) => {
      const on = !hl || hl === key;
      const c = CONT[key];
      return `<path class="jg-cont ${hl === key ? 'is-hl' : ''}" data-cont="${key}" d="${M.russia}" clip-path="url(#${g}${key === 'europe' ? 'w' : 'e'})" fill="${opts.plain ? '#7bc96f' : on ? c.color : '#c9d6c5'}" stroke="${opts.plain ? '#4f8f45' : on ? c.dark : '#9fb09a'}" stroke-width=".7"/>`;
    };
    return `<svg class="jg-map ${opts.cls || ''}" viewBox="0 0 ${M.w} ${M.h}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ جهان با قاره‌ها و اقیانوس‌ها')}" direction="rtl">
      <defs>
        <clipPath id="${g}w"><path d="${M.clips.west}"/></clipPath><clipPath id="${g}e"><path d="${M.clips.east}"/></clipPath>
        <clipPath id="${g}s"><path d="${M.sphere}"/></clipPath>
        <linearGradient id="${g}o" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#bfe9ff"/><stop offset=".5" stop-color="#8fd3fb"/><stop offset="1" stop-color="#bfe9ff"/></linearGradient>
        <pattern id="${g}wv" width="40" height="16" patternUnits="userSpaceOnUse"><path class="jg-wave-path" d="M0 8q10-6 20 0t20 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></pattern>
      </defs>
      <path class="jg-ocean" d="${M.sphere}" fill="url(#${g}o)" ${opts.interactive ? 'data-ocean-hit="1"' : ''}/>
      <g clip-path="url(#${g}s)"><rect class="jg-waves" x="-40" y="0" width="${M.w + 80}" height="${M.h}" fill="url(#${g}wv)" pointer-events="none"/></g>
      ${opts.grid === false ? '' : `<path d="${M.graticule}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".7" pointer-events="none"/>`}
      ${lands}${ru('europe')}${ru('asia')}
      ${opts.iran ? `<path d="${M.iran}" fill="#16a34a" stroke="#fff" stroke-width="1"/>` : ''}
      ${opts.equator ? `<path d="${M.equator}" fill="none" stroke="#e11d48" stroke-width="2.4" stroke-dasharray="${opts.equator === 'solid' ? 'none' : '7 4'}" pointer-events="none"/>` : ''}
      ${opts.prime ? `<path d="${M.prime}" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-dasharray="7 4" pointer-events="none"/>` : ''}
      <path d="${M.sphere}" fill="none" stroke="#5b8db8" stroke-width="2" pointer-events="none"/>
      ${opts.extra || ''}
    </svg>`;
  }
  function pin(x, y, color = '#e11d48', label) {
    return `<g class="jg-pin" transform="translate(${x} ${y})"><ellipse cy="2" rx="7" ry="2.5" fill="rgba(0,0,0,.25)"/><g class="jg-pin-drop"><path d="M0 0C-4-8-11-12-11-20a11 11 0 0 1 22 0C11-12 4-8 0 0Z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cy="-20" r="4.2" fill="#fff"/></g>${label ? `<text y="-36" text-anchor="middle" class="jg-pin-label">${esc(label)}</text>` : ''}</g>`;
  }

  /* ───── نقشهٔ شطرنجی شهر (صفحهٔ ۷۹ کتاب) ───── */
  const COLS = ['الف', 'ب', 'ج', 'د'];
  const ROWS = ['۱', '۲', '۳', '۴', '۵'];
  const GRID = { x0: 14, top: 34, cw: 88, rh: 66 };
  const cellX = (c) => GRID.x0 + (3 - c) * GRID.cw; // ستون الف سمت راست
  const cellY = (r) => GRID.top + r * GRID.rh;
  const PLACES = [
    { id: 'mosque', name: 'مسجد', cells: [[2, 0]] },
    { id: 'rail', name: 'ایستگاه راه‌آهن', cells: [[0, 0]] },
    { id: 'fire', name: 'آتش‌نشانی', cells: [[3, 1]] },
    { id: 'park', name: 'پارک', cells: [[0, 1], [0, 2]] },
    { id: 'shop', name: 'فروشگاه', cells: [[1, 2], [2, 2]] },
    { id: 'hotel', name: 'هتل', cells: [[3, 3]] },
    { id: 'gov', name: 'ساختمان دولتی', cells: [[2, 4]] },
    { id: 'pool', name: 'استخر', cells: [[1, 4]] }
  ];
  const cellName = (c, r) => COLS[c] + ROWS[r];
  const placeAddr = (p) => {
    if (p.cells.length === 1) return cellName(...p.cells[0]);
    const [a, b] = p.cells;
    if (a[0] === b[0]) return `${COLS[a[0]]}${ROWS[a[1]]} و ${COLS[b[0]]}${ROWS[b[1]]}`;
    return `${COLS[a[0]]} و ${COLS[b[0]]}${ROWS[a[1]]}`;
  };
  function placeArt(id) {
    const { cw, rh } = GRID;
    switch (id) {
      case 'mosque': return `<g transform="translate(${cw / 2} ${rh - 8})">
        <rect x="-26" y="-26" width="52" height="26" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/>
        <path d="M-17-26a17 17 0 0 1 34 0Z" fill="#14b8a6" stroke="#0f766e" stroke-width="1.6"/><path d="M0-43v-6" stroke="#eab308" stroke-width="2"/><circle cy="-50" r="2.2" fill="#eab308"/>
        <rect x="28" y="-46" width="7" height="46" rx="2" fill="#fef3c7" stroke="#b45309" stroke-width="1.4"/><path d="M27.5-46l4-8 4 8Z" fill="#14b8a6"/>
        <path d="M-5 0v-12a5 5 0 0 1 10 0V0Z" fill="#0f766e"/></g>`;
      case 'rail': return `<g><rect x="4" y="${rh / 2 - 2}" width="${cw - 8}" height="20" fill="#e7e5e4"/>
        <g stroke="#78716c" stroke-width="2.2">${Array.from({ length: 9 }, (_, i) => `<line x1="${8 + i * 9.5}" y1="${rh / 2}" x2="${8 + i * 9.5}" y2="${rh / 2 + 16}"/>`).join('')}</g>
        <line x1="4" y1="${rh / 2 + 3}" x2="${cw - 4}" y2="${rh / 2 + 3}" stroke="#57534e" stroke-width="2"/><line x1="4" y1="${rh / 2 + 13}" x2="${cw - 4}" y2="${rh / 2 + 13}" stroke="#57534e" stroke-width="2"/>
        <g class="jg-train"><rect x="0" y="${rh / 2 - 12}" width="30" height="20" rx="4" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.4"/><rect x="5" y="${rh / 2 - 8}" width="8" height="7" rx="1.5" fill="#bfdbfe"/><rect x="16" y="${rh / 2 - 8}" width="8" height="7" rx="1.5" fill="#bfdbfe"/><rect x="25" y="${rh / 2 - 20}" width="5" height="9" fill="#7f1d1d"/><circle class="jg-smoke" cx="27" cy="${rh / 2 - 25}" r="4" fill="#e5e7eb"/><circle cx="7" cy="${rh / 2 + 9}" r="3.4" fill="#1f2937"/><circle cx="23" cy="${rh / 2 + 9}" r="3.4" fill="#1f2937"/></g></g>`;
      case 'fire': return `<g transform="translate(${cw / 2} ${rh - 8})">
        <path d="M-30 0v-30l30-14 30 14V0Z" fill="#fca5a5" stroke="#991b1b" stroke-width="1.6"/><rect x="-20" y="-24" width="40" height="24" rx="2" fill="#7f1d1d"/>
        <g stroke="#b91c1c" stroke-width="1.2">${[-17, -11, -5].map((y) => `<line x1="-20" y1="${y}" x2="20" y2="${y}"/>`).join('')}</g>
        <circle class="jg-siren" cx="0" cy="-34" r="4.5" fill="#f43f5e"/><circle cx="0" cy="-34" r="2" fill="#fff"/></g>`;
      case 'park': return `<g><rect x="6" y="6" width="${cw - 12}" height="${rh * 2 - 12}" rx="14" fill="#86efac" stroke="#15803d" stroke-width="1.6"/>
        <path d="M${cw / 2} 10V${rh * 2 - 10}" stroke="#fde68a" stroke-width="6" stroke-linecap="round"/>
        ${[[22, 30], [66, 40], [24, 96], [66, 104]].map(([x, y], i) => `<g class="jg-sway" style="animation-delay:${i * 0.4}s" transform="translate(${x} ${y})"><rect x="-2" y="2" width="4" height="12" fill="#92400e"/><circle r="11" fill="#22c55e"/><circle cx="-4" cy="-3" r="5" fill="#4ade80"/></g>`).join('')}
        <g transform="translate(${cw / 2} ${rh})"><circle r="12" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6"/><circle class="jg-ripple" r="5" fill="none" stroke="#fff" stroke-width="1.4"/><path class="jg-fountain" d="M0 0v-12" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
      case 'shop': return `<g transform="translate(${cw} ${rh - 6})">
        <rect x="-70" y="-38" width="140" height="38" rx="3" fill="#fff7ed" stroke="#9a3412" stroke-width="1.6"/>
        <g>${Array.from({ length: 10 }, (_, i) => `<path d="M${-70 + i * 14} -50h14v10a7 7 0 0 1-14 0Z" fill="${i % 2 ? '#fff' : '#f97316'}" stroke="#9a3412" stroke-width="1"/>`).join('')}</g>
        <rect x="-38" y="-62" width="76" height="14" rx="4" fill="#9a3412"/><text y="-51.5" text-anchor="middle" class="jg-grid-sign">فروشگاه</text>
        <rect x="-60" y="-26" width="36" height="20" rx="2" fill="#bae6fd" stroke="#9a3412"/><rect x="24" y="-26" width="36" height="20" rx="2" fill="#bae6fd" stroke="#9a3412"/>
        <rect x="-10" y="-28" width="20" height="28" rx="2" fill="#9a3412"/>
        <g transform="translate(-48 -14)"><circle r="3.4" fill="#ef4444"/><circle cx="8" r="3.4" fill="#facc15"/><circle cx="16" r="3.4" fill="#22c55e"/></g></g>`;
      case 'hotel': return `<g transform="translate(${cw / 2} ${rh - 6})">
        <rect x="-22" y="-56" width="44" height="56" rx="3" fill="#e0e7ff" stroke="#3730a3" stroke-width="1.6"/>
        ${[-48, -36, -24].map((y) => [-15, -3, 9].map((x) => `<rect class="jg-window" x="${x}" y="${y}" width="7" height="7" rx="1" fill="#fde68a" style="animation-delay:${((x + y) % 5 + 5) * 0.37}s"/>`).join('')).join('')}
        <rect x="-6" y="-12" width="12" height="12" rx="2" fill="#3730a3"/><circle cx="30" cy="-46" r="9" fill="#3730a3"/><text x="30" y="-42.5" text-anchor="middle" class="jg-grid-h">H</text></g>`;
      case 'gov': return `<g transform="translate(${cw / 2} ${rh - 6})">
        <path d="M-30-30L0-44l30 14Z" fill="#e7e5e4" stroke="#57534e" stroke-width="1.6"/><rect x="-30" y="-30" width="60" height="30" fill="#f5f5f4" stroke="#57534e" stroke-width="1.6"/>
        ${[-22, -11, 0, 11, 22].map((x) => `<rect x="${x - 2.5}" y="-27" width="5" height="25" fill="#d6d3d1"/>`).join('')}
        <path d="M0-44v-14" stroke="#44403c" stroke-width="1.6"/><g class="jg-flag" transform="translate(0 -58)"><path d="M0 0h18v3.2H0Z" fill="#16a34a"/><path d="M0 3.2h18v3.2H0Z" fill="#fff"/><path d="M0 6.4h18v3.2H0Z" fill="#dc2626"/></g></g>`;
      case 'pool': return `<g transform="translate(${cw / 2} ${rh / 2 + 2})">
        <rect x="-34" y="-20" width="68" height="40" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.6"/><rect x="-28" y="-14" width="56" height="28" rx="5" fill="#38bdf8"/>
        <path class="jg-pool-wave" d="M-28-2q7-5 14 0t14 0 14 0 14 0M-28 7q7-5 14 0t14 0 14 0 14 0" fill="none" stroke="#e0f2fe" stroke-width="1.6"/>
        <path d="M22-24v14M28-24v14M22-20h6M22-14h6" stroke="#64748b" stroke-width="1.6"/></g>`;
      default: return '';
    }
  }
  function gridMap(opts = {}) {
    const { x0, top, cw, rh } = GRID;
    const W = x0 + cw * 4 + 34, H = top + rh * 5 + 10;
    let cells = '';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
      cells += `<rect class="jg-cell" data-cell="${c},${r}" x="${cellX(c)}" y="${cellY(r)}" width="${cw}" height="${rh}" fill="#ecfccb" stroke="#a3a3a3" stroke-width="1" ${opts.interactive ? `tabindex="0" role="button" aria-label="خانهٔ ${cellName(c, r)}"` : ''}/>`;
    }
    const places = PLACES.filter((p) => !opts.only || opts.only.includes(p.id)).map((p) => {
      const [c, r] = p.cells.reduce((a, b) => [Math.max(a[0], b[0]), Math.min(a[1], b[1])]);
      return `<g class="jg-place" data-place="${p.id}" transform="translate(${cellX(c)} ${cellY(r)})" pointer-events="none">${placeArt(p.id)}</g>`;
    }).join('');
    const hl = (opts.highlight || []).map(([c, r]) => `<rect class="jg-cell-hl" x="${cellX(c) + 2}" y="${cellY(r) + 2}" width="${cw - 4}" height="${rh - 4}" rx="6"/>`).join('');
    const colHead = COLS.map((t, c) => `<g transform="translate(${cellX(c) + cw / 2} ${top - 14})"><circle r="12" fill="#1e40af"/><text y="5" text-anchor="middle" class="jg-grid-head">${t}</text></g>`).join('');
    const rowHead = ROWS.map((t, r) => `<g transform="translate(${x0 + cw * 4 + 17} ${cellY(r) + rh / 2})"><circle r="12" fill="#b45309"/><text y="5" text-anchor="middle" class="jg-grid-head">${t}</text></g>`).join('');
    return `<svg class="jg-grid ${opts.cls || ''}" viewBox="0 0 ${W} ${H}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ شطرنجی شهر با ستون‌های الف تا د و ردیف‌های ۱ تا ۵')}" direction="rtl">
      <rect x="${x0 - 4}" y="${top - 4}" width="${cw * 4 + 8}" height="${rh * 5 + 8}" rx="10" fill="#d4d4d8"/>
      ${cells}${places}${hl}${colHead}${rowHead}${opts.extra || ''}</svg>`;
  }

  /* ───── نقشهٔ دریانوردی (مدار و نصف‌النهار) ───── */
  const CH = { x0: 34, y0: 24, sx: 3.1, sy: 2.6, lon: 60, lat: 60 };
  const chX = (lon) => R2(CH.x0 + (lon + CH.lon) * CH.sx);
  const chY = (lat) => R2(CH.y0 + (CH.lat - lat) * CH.sy);
  function chart(opts = {}) {
    const g = uid('ch');
    const W = chX(CH.lon) + 34, H = chY(-CH.lat) + 30;
    let lines = '';
    for (let v = -CH.lon; v <= CH.lon; v += 10) lines += `<line x1="${chX(v)}" y1="${chY(CH.lat)}" x2="${chX(v)}" y2="${chY(-CH.lat)}" class="${v === 0 ? 'jg-ch-prime' : v % 20 ? 'jg-ch-minor' : 'jg-ch-line'}"/>`;
    for (let v = -CH.lat; v <= CH.lat; v += 10) lines += `<line x1="${chX(-CH.lon)}" y1="${chY(v)}" x2="${chX(CH.lon)}" y2="${chY(v)}" class="${v === 0 ? 'jg-ch-eq' : v % 20 ? 'jg-ch-minor' : 'jg-ch-line'}"/>`;
    let labels = '';
    for (let v = -CH.lon; v <= CH.lon; v += 20) labels += `<text x="${chX(v)}" y="${chY(-CH.lat) + 18}" text-anchor="middle" class="jg-ch-num">${fa(Math.abs(v))}°</text>`;
    for (let v = -CH.lat; v <= CH.lat; v += 20) labels += `<text x="${chX(CH.lon) + 6}" y="${chY(v) + 4}" class="jg-ch-num" text-anchor="end">${fa(Math.abs(v))}°</text>`;
    return `<svg class="jg-chart ${opts.cls || ''}" viewBox="0 0 ${R2(W)} ${R2(H)}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ دریانوردی با مدارها و نصف‌النهارها')}" direction="rtl">
      <defs><linearGradient id="${g}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0e7fc7"/><stop offset="1" stop-color="#0a4f8f"/></linearGradient>
      <pattern id="${g}w" width="36" height="20" patternUnits="userSpaceOnUse"><path d="M0 10q9-7 18 0t18 0" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.4"/></pattern></defs>
      <rect x="${chX(-CH.lon)}" y="${chY(CH.lat)}" width="${R2(CH.lon * 2 * CH.sx)}" height="${R2(CH.lat * 2 * CH.sy)}" rx="8" fill="url(#${g})"/>
      <rect class="jg-waves" x="${chX(-CH.lon)}" y="${chY(CH.lat)}" width="${R2(CH.lon * 2 * CH.sx)}" height="${R2(CH.lat * 2 * CH.sy)}" fill="url(#${g}w)"/>
      ${lines}${labels}
      <text x="${chX(0) + 6}" y="${chY(CH.lat) + 14}" class="jg-ch-tag jg-ch-tag-p" text-anchor="end">نصف‌النهار مبدأ ۰°</text>
      <text x="${chX(-CH.lon) + 8}" y="${chY(0) - 6}" class="jg-ch-tag jg-ch-tag-e" text-anchor="end">استوا ۰°</text>
      ${[[chX(CH.lon / 2), chY(CH.lat) - 8, 'شرقی', 1, 0], [chX(-CH.lon / 2), chY(CH.lat) - 8, 'غربی', -1, 0], [R2(chX(-CH.lon) - 14), chY(CH.lat / 2), 'شمالی', 1, 1], [R2(chX(-CH.lon) - 14), chY(-CH.lat / 2), 'جنوبی', -1, 1]].map(([x, y, t, d, rot]) => `<g transform="translate(${x} ${y})${rot ? ' rotate(-90)' : ''}"><text text-anchor="middle" class="jg-ch-dir">${t}</text><path d="M${d * 24} -4H${d * 42}M${d * 36} -9L${d * 42} -4L${d * 36} 1" class="jg-ch-arr"/></g>`).join('')}
      ${opts.extra || ''}</svg>`;
  }
  function shipSvg(scale = 1) {
    return `<g class="jg-ship" transform="scale(${scale})"><g class="jg-bob">
      <path d="M-18 0h36l-6 9h-24Z" fill="#b91c1c" stroke="#450a0a" stroke-width="1.4"/><rect x="-12" y="-7" width="20" height="7" rx="1.5" fill="#fff" stroke="#334155"/>
      <path d="M0-7V-30" stroke="#78350f" stroke-width="2"/><path d="M1-29l13 10H1Z" fill="#fef3c7" stroke="#92400e" stroke-width="1.2"/><path d="M-1-26l-11 8h11Z" fill="#fff" stroke="#92400e" stroke-width="1.2"/><path d="M0-30l6-3-6-2" fill="#22c55e"/></g></g>`;
  }
  const coordText = (lat, lon) => `${fa(Math.abs(lat))} درجهٔ ${lat === 0 ? '(روی استوا)' : lat > 0 ? 'شمالی' : 'جنوبی'}، ${fa(Math.abs(lon))} درجهٔ ${lon === 0 ? '(روی نصف‌النهار مبدأ)' : lon > 0 ? 'شرقی' : 'غربی'}`;

  /* ───── اقلام و جانوران سه سرزمین ───── */
  const ITEMS = {
    igloo: { name: 'ایگلو (خانهٔ یخی)', region: 'polar', svg: '<path d="M6 44a26 26 0 0 1 52 0Z" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="2"/><path d="M12 32h40M9 39h46M20 22h24M22 44V32M38 44V32M30 32V22M18 32V22M44 32V22" stroke="#bae6fd" stroke-width="1.6"/><path d="M24 44v-8a8 8 0 0 1 16 0v8Z" fill="#0c4a6e"/>' },
    sled: { name: 'سورتمه با سگ', region: 'polar', svg: '<path d="M6 46h34q6 0 8-5" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><rect x="10" y="34" width="26" height="8" rx="2" fill="#b45309"/><path d="M40 38l8-6" stroke="#475569" stroke-width="1.5"/><g transform="translate(50 30)"><ellipse cx="2" cy="4" rx="8" ry="5" fill="#e5e7eb" stroke="#64748b"/><circle cx="9" cy="-1" r="4.4" fill="#e5e7eb" stroke="#64748b"/><path d="M8-5l1-4 2 3" fill="#64748b"/><path d="M-3 8v6M6 8v6" stroke="#64748b" stroke-width="2"/><circle cx="10.5" cy="-1.5" r="1" fill="#1f2937"/></g>' },
    reindeer: { name: 'گوزن شمالی', region: 'polar', svg: '<ellipse cx="30" cy="36" rx="15" ry="8" fill="#a16207"/><path d="M20 42v10M26 43v9M36 43v9M41 42v10" stroke="#713f12" stroke-width="3" stroke-linecap="round"/><path d="M42 32q4-8 8-10" stroke="#a16207" stroke-width="5" stroke-linecap="round"/><ellipse cx="51" cy="21" rx="5" ry="4" fill="#a16207"/><path d="M49 17q-3-8-8-9M49 13l-5-1M52 17q2-8 7-10M56 11l3 2" stroke="#78350f" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="55" cy="22" r="1.6" fill="#dc2626"/>' },
    bear: { name: 'خرس قطبی', region: 'polar', svg: '<ellipse cx="30" cy="38" rx="18" ry="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><circle cx="48" cy="31" r="7.5" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><circle cx="46" cy="24" r="2.4" fill="#f8fafc" stroke="#94a3b8"/><circle cx="54.5" cy="32" r="1.6" fill="#1f2937"/><circle cx="50" cy="29" r="1" fill="#1f2937"/><path d="M18 46v6M26 47v5M36 47v5M42 45v7" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>' },
    fox: { name: 'روباه قطبی', region: 'polar', svg: '<path d="M10 40q-6-10 4-16 0 8 8 10" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.4"/><ellipse cx="30" cy="38" rx="12" ry="7" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.4"/><path d="M38 34l8-8 6 8-4 6Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.4"/><path d="M45 27l1-6 3 5M50 28l3-5 0 6" fill="#f8fafc" stroke="#94a3b8"/><circle cx="48" cy="32" r="1.2" fill="#1f2937"/><circle cx="52.5" cy="36" r="1.2" fill="#1f2937"/><path d="M24 44v7M34 44v7" stroke="#94a3b8" stroke-width="2.6" stroke-linecap="round"/>' },
    pine: { name: 'درخت سوزنی‌برگ', region: 'polar', svg: '<rect x="28" y="46" width="8" height="10" fill="#78350f"/><path d="M32 6l14 18h-7l11 12h-8l10 12H12l10-12h-8l11-12h-7Z" fill="#166534"/><path d="M32 6l6 8M26 26l-6 6M40 26l6 6" stroke="#f0f9ff" stroke-width="2.6" stroke-linecap="round"/>' },
    furcoat: { name: 'لباس از پوست خرس', region: 'polar', svg: '<path d="M20 14q12 6 24 0l10 10-6 6v26H16V30l-6-6Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.6"/><path d="M32 18v38" stroke="#cbd5e1" stroke-width="2"/><path d="M16 30h32" stroke="#cbd5e1" stroke-dasharray="3 3"/><ellipse cx="32" cy="14" rx="11" ry="5" fill="#e2e8f0" stroke="#94a3b8"/>' },
    hunt: { name: 'شکار (کار اصلی قطبی‌ها)', region: 'polar', svg: '<path d="M8 52L54 10" stroke="#78350f" stroke-width="3.4" stroke-linecap="round"/><path d="M54 10l-12 3 9 9Z" fill="#94a3b8" stroke="#475569"/><ellipse cx="22" cy="48" rx="12" ry="3" fill="#bae6fd"/><path d="M14 48q8-12 16 0" fill="#38bdf8" opacity=".7"/>' },
    camel: { name: 'شتر', region: 'desert', svg: '<path d="M10 38q2-14 12-14 4-10 10-2 6-10 12 0h4q4-8 10-6l-2 6h-4q-2 14-10 16H16Z" fill="#d6a058" stroke="#92400e" stroke-width="1.6" stroke-linejoin="round"/><path d="M18 38v16M24 38v16M38 38v16M44 38v16" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><circle cx="55" cy="21" r="1.2" fill="#1f2937"/>' },
    tent: { name: 'چادر از موی و پوست دام', region: 'desert', svg: '<path d="M4 50L22 18h22l16 32Z" fill="#57534e" stroke="#292524" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 18l10 32M44 18L32 50" stroke="#a8a29e" stroke-width="1.4"/><path d="M27 50l5-14 5 14Z" fill="#1c1917"/><path d="M14 30l8-12M52 30l-8-12" stroke="#78716c" stroke-width="1.4" stroke-dasharray="2 2"/>' },
    sheep: { name: 'دامپروری (گله‌داری)', region: 'desert', svg: '<g fill="#fafaf9" stroke="#a8a29e" stroke-width="1.4"><circle cx="22" cy="34" r="7"/><circle cx="30" cy="30" r="8"/><circle cx="38" cy="34" r="7"/><circle cx="30" cy="38" r="8"/></g><ellipse cx="46" cy="30" rx="6" ry="5" fill="#44403c"/><circle cx="48" cy="29" r="1" fill="#fff"/><path d="M22 44v8M28 45v8M34 45v8M40 44v8" stroke="#44403c" stroke-width="2.6" stroke-linecap="round"/>' },
    mouse: { name: 'موش صحرایی', region: 'desert', svg: '<path d="M10 44q-6-2-4-8" fill="none" stroke="#a16207" stroke-width="1.6"/><ellipse cx="28" cy="42" rx="14" ry="8" fill="#e7c08a" stroke="#a16207" stroke-width="1.4"/><circle cx="42" cy="38" r="6" fill="#e7c08a" stroke="#a16207" stroke-width="1.4"/><circle cx="40" cy="31" r="4.6" fill="#f5d6a8" stroke="#a16207"/><circle cx="45" cy="37" r="1.2" fill="#1f2937"/><path d="M40 52l-2-6M22 50l-1-4" stroke="#a16207" stroke-width="2"/>' },
    lizard: { name: 'خزندگان (سوسمار)', region: 'desert', svg: '<path d="M8 40q10 8 20 0t18-6q6-2 10 2-4 4-10 2-8 6-18 10t-20-8Z" fill="#a3a33a" stroke="#4d4d16" stroke-width="1.4"/><path d="M22 38l-4-7M30 40l3 7M38 34l-2-7M44 36l5 5" stroke="#4d4d16" stroke-width="2.2" stroke-linecap="round"/><circle cx="51" cy="34" r="1.1" fill="#1f2937"/>' },
    nomad: { name: 'عشایر کوچ‌رو', region: 'desert', svg: '<circle cx="24" cy="16" r="6" fill="#d6a37a"/><path d="M16 14q8-10 16 0" fill="#fafaf9" stroke="#a8a29e"/><path d="M14 56l4-30h12l4 30Z" fill="#fafaf9" stroke="#a8a29e" stroke-width="1.4"/><path d="M38 12v44" stroke="#78350f" stroke-width="2.6" stroke-linecap="round"/><path d="M38 12q6 0 6 6" fill="none" stroke="#78350f" stroke-width="2.6" stroke-linecap="round"/><path d="M48 50l6-6M48 44l6 6" stroke="#d6a058" stroke-width="2"/>' },
    stilt: { name: 'خانهٔ چوبی روی پایه', region: 'tropic', svg: '<path d="M8 28L32 10l24 18Z" fill="#a16207" stroke="#713f12" stroke-width="1.6"/><path d="M8 28l24-18 24 18" fill="none" stroke="#facc15" stroke-width="1" stroke-dasharray="2 2"/><rect x="13" y="28" width="38" height="16" fill="#d97706" stroke="#713f12" stroke-width="1.6"/><rect x="28" y="32" width="8" height="12" fill="#713f12"/><path d="M16 44v14M26 44v14M38 44v14M48 44v14" stroke="#713f12" stroke-width="3"/><path d="M4 56q8-3 16 0t16 0 16 0 8 0" fill="none" stroke="#38bdf8" stroke-width="2"/>' },
    monkey: { name: 'میمون', region: 'tropic', svg: '<path d="M40 44q14 2 12-12" fill="none" stroke="#7c2d12" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="30" cy="40" rx="10" ry="12" fill="#9a3412"/><circle cx="30" cy="20" r="10" fill="#9a3412"/><circle cx="19" cy="19" r="4" fill="#fdba74"/><circle cx="41" cy="19" r="4" fill="#fdba74"/><ellipse cx="30" cy="23" rx="7" ry="6" fill="#fdba74"/><circle cx="27" cy="20" r="1.3" fill="#1f2937"/><circle cx="33" cy="20" r="1.3" fill="#1f2937"/><path d="M27 25q3 2 6 0" stroke="#7c2d12" fill="none"/><path d="M22 36q-8 4-6 12M38 36q8 0 8-8" stroke="#9a3412" stroke-width="4" stroke-linecap="round" fill="none"/>' },
    snake: { name: 'مار', region: 'tropic', svg: '<path d="M8 50q10-10 20 0t20 0q6-6 0-12-8-8-18-4" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/><path d="M8 50q10-10 20 0t20 0q6-6 0-12-8-8-18-4" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/><ellipse cx="28" cy="34" rx="6" ry="4.4" fill="#16a34a"/><circle cx="26" cy="33" r="1" fill="#1f2937"/><path d="M22 35l-5 1 3 1" stroke="#dc2626" stroke-width="1.2" fill="none"/>' },
    palm: { name: 'درخت پهن‌برگ', region: 'tropic', svg: '<rect x="29" y="34" width="6" height="22" rx="2" fill="#78350f"/><ellipse cx="32" cy="26" rx="20" ry="14" fill="#15803d"/><ellipse cx="22" cy="22" rx="10" ry="7" fill="#22c55e"/><ellipse cx="40" cy="20" rx="9" ry="7" fill="#16a34a"/><path d="M32 18v14M24 22l8 6M40 20l-8 8" stroke="#14532d" stroke-width="1.2"/>' },
    banana: { name: 'موز، نارگیل و آناناس', region: 'tropic', svg: '<path d="M8 22q4 22 26 22-14-8-18-24Z" fill="#facc15" stroke="#a16207" stroke-width="1.4"/><circle cx="42" cy="46" r="9" fill="#78350f"/><circle cx="39" cy="43" r="1.4" fill="#1c1917"/><circle cx="44" cy="42" r="1.4" fill="#1c1917"/><ellipse cx="46" cy="22" rx="7" ry="10" fill="#f59e0b" stroke="#b45309"/><path d="M41 18l10 8M41 26l10-8" stroke="#b45309" stroke-width="1"/><path d="M46 12l-4-8M46 12l0-9M46 12l5-7" stroke="#16a34a" stroke-width="2.4" stroke-linecap="round"/>' },
    rain: { name: 'بارش هر روزه', region: 'tropic', svg: '<path d="M14 30a10 10 0 0 1 4-19 13 13 0 0 1 24-2 9 9 0 0 1 8 17Z" fill="#94a3b8"/><g stroke="#0ea5e9" stroke-width="3" stroke-linecap="round"><path d="M18 38l-3 8M30 38l-3 8M42 38l-3 8M24 48l-2 6M36 48l-2 6"/></g>' }
  };
  const REGIONS = {
    polar: { name: 'قطبی', place: 'شمال سیبری', climate: 'بسیار سرد', color: '#0ea5e9' },
    desert: { name: 'بیابانی', place: 'عربستان', climate: 'گرم و خشک', color: '#f59e0b' },
    tropic: { name: 'استوایی', place: 'مالزی و اندونزی', climate: 'گرم و پرباران', color: '#16a34a' }
  };
  const itemSvg = (k, size = 64) => `<svg class="jg-item-svg" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${ITEMS[k].svg}</svg>`;

  /* ───── نمادهای ایستگاه‌ها و نکته‌ها (۶۴×۶۴) ───── */
  const ICONS = {
    solar: () => `${sun(20, 22, 11, { noRays: true })}<ellipse cx="32" cy="34" rx="28" ry="10" fill="none" stroke="#a5b4fc" stroke-width="1.6" stroke-dasharray="3 3"/><g transform="translate(52 40)">${planet(PLANETS[2], 6)}</g><g transform="translate(12 42)">${planet(PLANETS[5], 5)}</g>`,
    spin: () => `<g transform="translate(30 32) scale(.24)">${polarEarth({ hour: 15 })}</g>${sun(56, 32, 6, { noRays: true })}<path d="M10 10a26 26 0 0 1 34-2" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/><path d="M44 8l-1 6-5-3Z" fill="#f59e0b"/>`,
    orbit: () => `<ellipse cx="32" cy="34" rx="28" ry="13" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 3"/>${sun(32, 34, 9, { noRays: true })}<g transform="translate(6 34)">${miniEarth(6, 0, { axis: false })}</g><g transform="translate(58 34)">${miniEarth(5, 180, { axis: false })}</g><path d="M50 14q4-6 10-4" stroke="#16a34a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="16" cy="12" r="4" fill="#f97316"/>`,
    lines: () => { const g = uid('ic'); return `<g transform="translate(32 32) scale(.27)">${frontGlobeBase(g)}<circle r="100" fill="url(#${g}o)"/><path d="${M.globes.front}" fill="#48b86c" clip-path="url(#${g}c)"/><g fill="none" stroke="#fff" stroke-width="4" opacity=".8"><path d="${meridianPath(45)}"/><path d="${meridianPath(-45)}"/><path d="M-87 -50H87M-87 50H87"/></g><path d="M-100 0H100" stroke="#e11d48" stroke-width="9"/><path d="M0-100V100" stroke="#7c3aed" stroke-width="7"/><circle r="100" fill="url(#${g}s)"/></g>`; },
    grid: () => `<rect x="6" y="10" width="52" height="46" rx="5" fill="#ecfccb" stroke="#65a30d" stroke-width="2"/><path d="M19 10v46M32 10v46M45 10v46M6 21.5h52M6 33h52M6 44.5h52" stroke="#84cc16" stroke-width="1.4"/><rect x="32" y="21.5" width="13" height="11.5" fill="#fde68a" stroke="#d97706" stroke-width="2"/><path d="M36 25l5 4M41 25l-5 4" stroke="#b91c1c" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(14 52)"><path d="M0 0C-3-6-8-8-8-14a8 8 0 0 1 16 0C8-8 3-6 0 0Z" fill="#e11d48" stroke="#fff" stroke-width="1.6"/><circle cy="-14" r="3" fill="#fff"/></g>`,
    ship: () => `<rect x="4" y="8" width="56" height="48" rx="6" fill="#0e7fc7"/><path d="M4 32h56" stroke="#f43f5e" stroke-width="2.2"/><path d="M32 8v48" stroke="#a78bfa" stroke-width="2.2"/><path d="M18 8v48M46 8v48M4 20h56M4 44h56" stroke="#fff" stroke-opacity=".35"/><g transform="translate(44 24) scale(.62)">${shipSvg()}</g>`,
    continents: () => `<g transform="translate(2 14) scale(.075)"><path d="${M.sphere}" fill="#9bd8fb"/>${['asia', 'europe', 'africa', 'namerica', 'samerica', 'australia'].map((k) => `<path d="${M.continents[k]}" fill="${CONT[k].color}" stroke="${CONT[k].dark}" stroke-width="3"/>`).join('')}<path d="${M.russia}" fill="${CONT.asia.color}"/></g>`,
    people: () => `${[[14, '#f97316'], [32, '#16a34a'], [50, '#2563eb']].map(([x, c], i) => `<g transform="translate(${x} ${i === 1 ? 26 : 32})"><circle cy="-8" r="6" fill="#fcd9b6" stroke="#9a3412" stroke-width="1.2"/><path d="M-9 14v-8a9 9 0 0 1 18 0v8Z" fill="${c}"/></g>`).join('')}<path d="M6 52h52" stroke="#a3a3a3" stroke-width="2"/><text x="32" y="62" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">۸ میلیارد</text>`,
    regions: () => `<g transform="translate(-2 -2) scale(.5)">${ITEMS.igloo.svg}</g><g transform="translate(32 -2) scale(.5)">${ITEMS.camel.svg}</g><g transform="translate(15 30) scale(.52)">${ITEMS.stilt.svg}</g>`,
    sun: () => sun(32, 32, 14, { face: true }),
    order: () => PLANETS.map((p, i) => `<g transform="translate(${6 + i * 7.3} ${32})">${planet(p, Math.max(2.4, p.r / 5.4))}</g>`).join(''),
    earth: () => `<g transform="translate(32 32)">${planet(PLANETS[2], 20)}</g>`,
    two: () => `<g transform="translate(32 32)">${miniEarth(16, 0)}</g><path d="M10 18a26 26 0 0 1 20-12M54 46a26 26 0 0 1-20 12" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><path d="M30 2l2 6-6 0Z M34 62l-2-6 6 0Z" fill="#f59e0b"/>`,
    clock: () => `<circle cx="32" cy="32" r="24" fill="#fff" stroke="#1e40af" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<line x1="32" y1="11" x2="32" y2="15" stroke="#1e40af" stroke-width="2" transform="rotate(${i * 30} 32 32)"/>`).join('')}<path d="M32 32V18M32 32l9 5" stroke="#e11d48" stroke-width="3" stroke-linecap="round"/><text x="32" y="47" text-anchor="middle" font-size="9" font-weight="900" fill="#1e40af">۲۴</text>`,
    east: () => `<path d="M4 44h56" stroke="#65a30d" stroke-width="3"/><path d="M8 44a24 24 0 0 1 48 0" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3 3"/>${sun(12, 40, 6, { noRays: true })}<path d="M48 22l6 4-6 4" fill="none" stroke="#f59e0b" stroke-width="2.4"/><text x="12" y="58" text-anchor="middle" font-size="8" font-weight="900" fill="#b45309">مشرق</text><text x="52" y="58" text-anchor="middle" font-size="8" font-weight="900" fill="#7c3aed">مغرب</text>`,
    noon: () => `${sun(32, 14, 8, { noRays: true })}<path d="M32 24v14" stroke="#f59e0b" stroke-width="2" stroke-dasharray="2 2"/><circle cx="32" cy="42" r="4" fill="#fcd9b6"/><path d="M27 58v-8a5 5 0 0 1 10 0v8Z" fill="#2563eb"/><ellipse cx="32" cy="59" rx="6" ry="1.6" fill="#1f2937" opacity=".4"/>`,
    half: () => `<g transform="translate(30 32) scale(.25)">${polarEarth({ hour: 12, iran: false })}</g>${sun(58, 32, 5, { noRays: true })}`,
    year: () => `<rect x="10" y="12" width="44" height="42" rx="6" fill="#fff" stroke="#dc2626" stroke-width="2.4"/><rect x="10" y="12" width="44" height="12" rx="6" fill="#dc2626"/><path d="M20 8v8M44 8v8" stroke="#334155" stroke-width="3" stroke-linecap="round"/><text x="32" y="46" text-anchor="middle" font-size="15" font-weight="900" fill="#1e293b">۳۶۵</text>`,
    seasons: () => `<circle cx="20" cy="20" r="11" fill="#f9a8d4"/><circle cx="44" cy="20" r="11" fill="#86efac"/><circle cx="20" cy="44" r="11" fill="#fdba74"/><circle cx="44" cy="44" r="11" fill="#bae6fd"/><path d="M44 38l0 12M38 44h12M40 40l8 8M48 40l-8 8" stroke="#fff" stroke-width="1.8"/><path d="M20 14v12M14 20h12" stroke="#fff" stroke-width="2"/>`,
    cake: () => `<rect x="12" y="34" width="40" height="20" rx="4" fill="#f9a8d4" stroke="#be185d" stroke-width="1.6"/><path d="M12 40q5 4 10 0t10 0 10 0 10 0" fill="none" stroke="#fff" stroke-width="2.4"/>${[20, 32, 44].map((x) => `<rect x="${x - 2}" y="22" width="4" height="12" rx="1" fill="#60a5fa"/><path class="jg-flame" d="M${x} 13q4 5 0 9-4-4 0-9Z" fill="#f59e0b"/>`).join('')}`,
    eq: () => `<circle cx="32" cy="32" r="24" fill="#60a5fa"/><path d="M8 32h48" stroke="#e11d48" stroke-width="3"/><path d="M12 20h40M12 44h40" stroke="#fff" stroke-width="1.6" opacity=".8"/><text x="58" y="35" font-size="8" font-weight="900" fill="#e11d48" text-anchor="end">۰°</text><text x="32" y="7" text-anchor="middle" font-size="7" font-weight="900" fill="#1e3a8a">۹۰°</text>`,
    mer: () => `<circle cx="32" cy="32" r="24" fill="#60a5fa"/><g fill="none" stroke="#fff" stroke-width="1.8"><path d="M32 8a12 24 0 0 1 0 48M32 8a12 24 0 0 0 0 48"/></g><path d="M32 8v48" stroke="#7c3aed" stroke-width="3"/>`,
    gw: () => `<rect x="10" y="30" width="44" height="22" fill="#e7e5e4" stroke="#57534e" stroke-width="1.6"/><path d="M8 30l24-14 24 14Z" fill="#a8a29e" stroke="#57534e" stroke-width="1.6"/><circle cx="32" cy="26" r="5" fill="#fff" stroke="#57534e"/><path d="M32 4v56" stroke="#7c3aed" stroke-width="3" stroke-dasharray="4 3"/>`,
    iran: () => `<g transform="translate(-624.0 -129.4) scale(1.2903)"><path d="${M.iran}" fill="#16a34a" stroke="#14532d" stroke-width="1.08"/></g>`,
    col: () => `<g font-size="11" font-weight="900" text-anchor="middle">${COLS.map((t, i) => `<rect x="${50 - i * 14}" y="20" width="12" height="24" rx="3" fill="${i === 0 ? '#1e40af' : '#93c5fd'}"/><text x="${56 - i * 14}" y="36" fill="#fff">${t}</text>`).join('')}</g><path d="M58 52H8" stroke="#1e40af" stroke-width="2"/><path d="M8 52l5-3v6Z" fill="#1e40af"/>`,
    row: () => `<g font-size="10" font-weight="900" text-anchor="middle">${ROWS.map((t, i) => `<rect x="22" y="${4 + i * 11.4}" width="20" height="10" rx="3" fill="${i === 0 ? '#b45309' : '#fcd34d'}"/><text x="32" y="${12.4 + i * 11.4}" fill="#422006">${t}</text>`).join('')}</g>`,
    meet: () => `<rect x="8" y="8" width="48" height="48" rx="5" fill="#ecfccb"/><path d="M38 8v48" stroke="#1e40af" stroke-width="10" opacity=".35"/><path d="M8 26h48" stroke="#b45309" stroke-width="10" opacity=".35"/><circle cx="38" cy="26" r="7" fill="#e11d48"/><circle cx="38" cy="26" r="2.6" fill="#fff"/>`,
    big: () => `<rect x="10" y="6" width="44" height="52" rx="10" fill="#86efac" stroke="#15803d" stroke-width="2"/><path d="M10 32h44" stroke="#15803d" stroke-dasharray="3 3"/><circle cx="24" cy="18" r="7" fill="#22c55e"/><circle cx="40" cy="44" r="7" fill="#22c55e"/>`,
    lat: () => `<rect x="6" y="8" width="52" height="48" rx="6" fill="#0e7fc7"/><path d="M6 32h52" stroke="#f43f5e" stroke-width="3"/><path d="M6 20h52M6 44h52" stroke="#fff" stroke-opacity=".6"/><text x="32" y="17" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">شمالی</text><text x="32" y="54" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">جنوبی</text>`,
    lon: () => `<rect x="6" y="8" width="52" height="48" rx="6" fill="#0e7fc7"/><path d="M32 8v48" stroke="#a78bfa" stroke-width="3"/><path d="M18 8v48M46 8v48" stroke="#fff" stroke-opacity=".6"/><text x="46" y="35" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">شرقی</text><text x="18" y="35" text-anchor="middle" font-size="7" font-weight="900" fill="#fff">غربی</text>`,
    water: () => `<circle cx="32" cy="32" r="24" fill="#3b82f6"/><path d="M18 22q6-6 12 0t4 10-8 6-8-6Z" fill="#4ade80"/><path d="M38 38q6-2 8 4t-6 6-4-6Z" fill="#4ade80"/><path d="M10 48q6-4 12 0t12 0 12 0 12 0" fill="none" stroke="#bfdbfe" stroke-width="2"/>`,
    asia: () => `<g transform="translate(-86.0 6.5) scale(0.2067)"><path d="${M.continents.asia}" fill="#9ad94e" stroke="#5c9a1f" stroke-width="4"/><path d="${M.russia}" fill="#9ad94e"/></g>`,
    pac: () => `<rect x="4" y="12" width="56" height="40" rx="6" fill="#bfe9ff"/><rect x="18" y="16" width="28" height="32" rx="3" fill="#9ad94e"/><text x="10" y="37" font-size="9" font-weight="900" fill="#0369a1" text-anchor="middle">آ</text><text x="54" y="37" font-size="9" font-weight="900" fill="#0369a1" text-anchor="middle">آ</text>`,
    pole: () => `<circle cx="32" cy="32" r="24" fill="#93c5fd"/><circle cx="32" cy="32" r="12" fill="#f8fafc"/><path d="M32 8v8M32 48v8" stroke="#1e3a8a" stroke-width="2"/>`,
    pop: () => ICONS.people(),
    old: () => `<g transform="translate(-54.0 7.2) scale(0.1614)"><path d="${M.continents.europe}" fill="#f2685c"/><path d="${M.continents.africa}" fill="#ffc94a"/><path d="${M.continents.asia}" fill="#9ad94e"/><path d="${M.russia}" fill="#9ad94e"/></g>`,
    polar: () => `<rect x="4" y="4" width="56" height="56" rx="12" fill="#e0f2fe"/><g transform="translate(2 4) scale(.94)">${ITEMS.igloo.svg}</g>`,
    desert: () => `<rect x="4" y="4" width="56" height="56" rx="12" fill="#fef3c7"/><g transform="translate(2 4) scale(.94)">${ITEMS.camel.svg}</g>`,
    tropic: () => `<rect x="4" y="4" width="56" height="56" rx="12" fill="#dcfce7"/><g transform="translate(2 2) scale(.94)">${ITEMS.palm.svg}</g>`,
    adapt: () => `<path d="M32 6l8 16 18 2-13 12 4 18-17-9-17 9 4-18L6 24l18-2Z" fill="#fde68a" stroke="#d97706" stroke-width="2"/>`
  };
  ICONS.ship2 = ICONS.ship;
  function icon(id) {
    const f = ICONS[id] || ICONS.adapt;
    return `<svg class="ak-icon jg-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${f()}</svg>`;
  }

  /* ───── تصویرهای کوچک سؤال‌های بازی ───── */
  const V = {
    solarRow(hl) {
      const xs = [64, 104, 146, 188, 250, 330, 404, 466];
      return `<svg class="jg-qv jg-qv-solar" viewBox="0 0 500 120" role="img" aria-label="ردیف سیاره‌ها از نزدیک به خورشید تا دور؛ یکی چشمک می‌زند" direction="rtl">
        <rect width="500" height="120" rx="16" fill="#0b1437"/>${stars(500, 120, 30, 3)}
        ${sun(-6, 60, 46, { noRays: true })}
        ${PLANETS.map((p, i) => `<g transform="translate(${xs[i]} 60)">${i === hl ? `<circle class="jg-pulse" r="${p.r + 10}" fill="none" stroke="#fde047" stroke-width="3"/>` : ''}${planet(p, p.r * 0.9)}</g>`).join('')}
        ${hl == null ? '' : `<path class="jg-qv-arrow" d="M${xs[hl]} 18l-7-10h14Z" fill="#fde047"/>`}</svg>`;
    },
    planetOne(i) {
      return `<svg class="jg-qv jg-qv-one" viewBox="0 0 220 130" role="img" aria-label="یک سیاره" direction="rtl"><rect width="220" height="130" rx="16" fill="#0b1437"/>${stars(220, 130, 18, 11)}<g transform="translate(110 65)" class="jg-float">${planet(PLANETS[i], 34)}</g></svg>`;
    },
    polar(hour, opts = {}) {
      return `<svg class="jg-qv jg-qv-polar" viewBox="0 0 360 230" role="img" aria-label="کرهٔ زمین از بالای قطب شمال؛ خورشید سمت راست است و نقطهٔ قرمز ایران است" direction="rtl">
        <rect width="360" height="230" rx="16" fill="#0b1437"/>${stars(360, 230, 26, 5)}
        <g class="jg-sunbeam" opacity=".22">${[-60, -30, 0, 30, 60].map((y) => `<path d="M300 ${115 + y * 0.4}L150 ${115 + y * 1.5}" stroke="#ffe066" stroke-width="12"/>`).join('')}</g>
        ${sun(336, 115, 34)}
        <g transform="translate(150 115) scale(.92)">${polarEarth({ hour })}</g>
        ${opts.labels === false ? '' : '<text x="230" y="24" class="jg-qv-cap" text-anchor="middle">رو به خورشید</text><text x="60" y="24" class="jg-qv-cap jg-qv-cap-n" text-anchor="middle">پشت به خورشید</text>'}</svg>`;
    },
    orbit(day) {
      const p = orbitPos(day, 180, 100, 150, 62);
      const a = Math.atan2(100 - p[1], 180 - p[0]) * 180 / Math.PI;
      return `<svg class="jg-qv jg-qv-orbit" viewBox="0 0 360 200" role="img" aria-label="زمین در جایی از مدار خود به دور خورشید" direction="rtl">
        <rect width="360" height="200" rx="16" fill="#0b1437"/>${stars(360, 200, 22, 9)}
        <ellipse cx="180" cy="100" rx="150" ry="62" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="5 5" opacity=".7"/>
        ${sun(180, 100, 24)}
        <g transform="translate(${R2(p[0])} ${R2(p[1])})">${miniEarth(15, a)}</g>
        <text x="180" y="22" class="jg-qv-cap" text-anchor="middle">جهت گردش: خلاف عقربه‌های ساعت</text></svg>`;
    },
    mapPin(lat, lon) {
      const [x, y] = nat(lat, lon);
      return worldMap({ cls: 'jg-qv jg-qv-map', equator: true, prime: true, grid: true, plain: true, label: 'نقشهٔ جهان با خط استوا (قرمز)، نصف‌النهار مبدأ (بنفش) و یک سنجاق', extra: pin(x, y, '#f59e0b') + `<text x="20" y="${M.h / 2 - 6}" class="jg-map-line-tag jg-red" text-anchor="start">استوا</text><text x="${M.w / 2 + 6}" y="20" class="jg-map-line-tag jg-purple" text-anchor="start">گرینویچ</text>` });
    },
    globeLines(which) {
      const g = uid('gl');
      return `<svg class="jg-qv jg-qv-globe" viewBox="0 0 240 240" role="img" aria-label="کرهٔ زمین با یک خط رنگی" direction="rtl"><rect width="240" height="240" rx="16" fill="#0b1437"/>${stars(240, 240, 16, 4)}
        <g transform="translate(120 120)">${frontGlobeBase(g)}<circle r="100" fill="url(#${g}o)"/><path d="${M.globes.front}" fill="#48b86c" clip-path="url(#${g}c)"/>
        ${which === 'eq' ? '<path class="jg-draw" d="M-100 0H100" stroke="#fde047" stroke-width="6"/>' : which === 'prime' ? '<path class="jg-draw" d="M0-100V100" stroke="#fde047" stroke-width="6"/>' : which === 'par' ? [30, 60, -30, -60].map((l) => `<path d="M${-latHalf(l)} ${latY(l)}H${latHalf(l)}" stroke="#fde047" stroke-width="4"/>`).join('') : [30, 60, -30, -60].map((l) => `<path d="${meridianPath(l)}" stroke="#fde047" stroke-width="4" fill="none"/>`).join('')}
        <circle r="100" fill="url(#${g}s)"/></g></svg>`;
    },
    grid(highlight) { return gridMap({ cls: 'jg-qv jg-qv-grid', highlight }); },
    chart(lat, lon) {
      return chart({ cls: 'jg-qv jg-qv-chart', extra: `<line x1="${chX(-CH.lon)}" y1="${chY(lat)}" x2="${chX(CH.lon)}" y2="${chY(lat)}" class="jg-ch-guide"/><line x1="${chX(lon)}" y1="${chY(CH.lat)}" x2="${chX(lon)}" y2="${chY(-CH.lat)}" class="jg-ch-guide"/><g transform="translate(${chX(lon)} ${chY(lat)})">${shipSvg(0.9)}</g>` });
    },
    contHL(k) { return worldMap({ cls: 'jg-qv jg-qv-map', highlight: k, label: 'نقشهٔ جهان؛ یک قاره رنگی شده است' }); },
    oceanHL(k) {
      const pts = OCEANS[k].at.map((a) => M.labels[a]);
      return worldMap({ cls: 'jg-qv jg-qv-map', plain: true, label: 'نقشهٔ جهان؛ جای یک اقیانوس با علامت سؤال نشان داده شده', extra: pts.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle class="jg-pulse" r="22" fill="#fde047" opacity=".45"/><circle r="14" fill="#f59e0b" stroke="#fff" stroke-width="2.4"/><text y="6" text-anchor="middle" class="jg-q-mark">؟</text></g>`).join('') });
    },
    item(k) { return `<div class="jg-qv jg-qv-item"><span class="jg-item-badge">${itemSvg(k, 110)}</span></div>`; },
    region(k) {
      const key = k === 'polar' ? 'siberia' : k === 'desert' ? 'arabia' : 'equatorial';
      const d = key === 'siberia' ? `<path d="${M.russia}" clip-path="url(#jgSib)" fill="#38bdf8"/>` : `<path d="${M.regions[key]}" fill="${REGIONS[k].color}"/>`;
      return worldMap({ cls: 'jg-qv jg-qv-map', plain: true, label: 'نقشهٔ جهان؛ یک ناحیه رنگی شده است', extra: `<defs><clipPath id="jgSib"><path d="${M.clips.siberia}"/></clipPath></defs><g class="jg-region-hl">${d}</g>` });
    },
    popBars() {
      const rows = [['آسیا', 68, '#9ad94e'], ['آفریقا', 12, '#ffc94a'], ['اروپا', 11, '#f2685c'], ['آمریکا', 8, '#f58cc4'], ['اقیانوسیه', 1, '#f59a4a']];
      return `<svg class="jg-qv jg-qv-bars" viewBox="0 0 360 170" role="img" aria-label="نمودار سهم جمعیت قاره‌ها" direction="rtl"><rect width="360" height="170" rx="16" fill="#fff7ed"/>
        ${rows.map(([n, v, c], i) => `<text x="344" y="${34 + i * 28}" text-anchor="start" class="jg-bar-name" direction="rtl">${n}</text><rect x="${270 - v * 3.8}" y="${20 + i * 28}" width="${R2(v * 3.8 + 2)}" height="18" rx="9" fill="${c}" class="jg-bar-grow" style="animation-delay:${i * 0.1}s"/><text x="${v > 40 ? R2(280 - v * 3.8) : R2(262 - v * 3.8)}" y="${34 + i * 28}" text-anchor="${v > 40 ? 'end' : 'start'}" class="jg-bar-val" direction="rtl">${v === 1 ? 'کمتر از ۱٪' : 'حدود ' + fa(v) + '٪'}</text>`).join('')}</svg>`;
    }
  };

  /* جای زمین روی مدار بیضی؛ روز ۰ = نوروز (بالای مدار)، جهت خلاف عقربه‌ها از بالا */
  function orbitPos(day, cx, cy, rx, ry) {
    const phi = -Math.PI / 2 - (2 * Math.PI * day) / 365;
    return [cx + rx * Math.cos(phi), cy + ry * Math.sin(phi)];
  }
  const SEASONS = [
    { name: 'بهار', c: '#f472b6', months: 'فروردین، اردیبهشت، خرداد' },
    { name: 'تابستان', c: '#22c55e', months: 'تیر، مرداد، شهریور' },
    { name: 'پاییز', c: '#f97316', months: 'مهر، آبان، آذر' },
    { name: 'زمستان', c: '#38bdf8', months: 'دی، بهمن، اسفند' }
  ];
  const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  function dayInfo(day) {
    const d = ((Math.floor(day) % 365) + 365) % 365;
    let m = 0, left = d;
    const len = (i) => (i < 6 ? 31 : i < 11 ? 30 : 29);
    while (left >= len(m)) { left -= len(m); m++; }
    return { d, month: m, monthName: MONTHS[m], dom: left + 1, season: Math.floor(m / 3) };
  }

  root.JahanArt = {
    fa, esc, uid, nat, stars, sun, planet, PLANETS, polarEarth, polarThetaForHour, IRAN_POLAR_ANGLE, miniEarth, frontGlobeBase, latY, latHalf, meridianPath,
    CONT, OCEANS, worldMap, pin, COLS, ROWS, GRID, cellX, cellY, PLACES, cellName, placeAddr, placeArt, gridMap,
    CH, chX, chY, chart, shipSvg, coordText, ITEMS, REGIONS, itemSvg, icon, V, orbitPos, SEASONS, MONTHS, dayInfo
  };
})(window);
