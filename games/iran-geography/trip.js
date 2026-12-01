/* ایران‌گرد کوچک — نقشهٔ سفر متحرک روی نقشهٔ ایران (پیکربندی HakimTrip)
   ماشین از مشهد راه می‌افتد و ایستگاه به ایستگاه در ایران سفر می‌کند؛ گاهی با قطار و هواپیما. */
(function (root) {
  'use strict';
  const A = root.IranArt;
  const T = root.HakimTrip;
  if (!A || !T) return;
  const P = (la, lo) => A.P('iran', la, lo);
  const C = (id) => { const c = A.CITIES[id]; const [x, y] = P(c[0], c[1]); return { x, y, name: c[2] }; };

  /* ایستگاه ← شهر (به‌ترتیب درس‌ها) */
  const PLAN = [
    ['mashhad', { lab: [0, 31] }],
    ['sari', { lab: [0, -30], park: [24, 6] }],
    ['yazd', {}],
    ['isfahan', { lab: [-6, 31] }],
    ['arak', { lab: [0, -30] }],
    ['ahvaz', {}],
    ['rasht', { lab: [0, -30], park: [-24, 6] }],
    ['bandarabbas', { lab: [0, -30] }],
    ['tehran', { lab: [24, 30] }],
    ['tabriz', { lab: [0, 31] }]
  ];
  const STOPS = PLAN.map(([id, o], i) => Object.assign(C(id), o, { stage: i, city: id }));
  const V = (la, lo) => P(la, lo);
  const LEGS = [
    { v: 'car', via: [V(36.75, 57.4), V(36.85, 55.0)], note: 'از دامنهٔ البرز به سوی کرانهٔ دریای خزر' },
    { v: 'car', via: [V(35.58, 53.39), V(33.4, 53.9)], note: 'از البرز می‌گذریم و از کنار دشت کویر به یزد می‌رسیم' },
    { v: 'car', bend: -0.1, note: 'جاده‌ای در دل فلات ایران' },
    { v: 'car', bend: 0.14 },
    { v: 'train', via: [V(33.3, 48.9), V(32.3, 48.6)], note: 'سوار قطار شدیم! از کوه‌های زاگرس می‌گذریم' },
    { v: 'car', via: [V(32.8, 48.0), V(34.8, 48.5), V(36.74, 49.4)], note: 'راهی طولانی از جنوب غربی تا گیلان' },
    { v: 'plane', bend: -0.18, note: 'پرواز! از شمال ایران تا کنار خلیج فارس' },
    { v: 'train', via: [V(29.4, 55.0), V(32.4, 53.1), V(34.6, 51.6)], note: 'با قطار از بندر به پایتخت' },
    { v: 'car', via: [V(36.2, 50.0), V(36.67, 48.48)], note: 'از تهران به سوی شمال غرب ایران' }
  ];

  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="igt-sway"><path d="M0 0V-9" stroke="#78350f" stroke-width="2"/><path d="M0 -22L-7 -8H7Z" fill="#15803d"/><path d="M0 -27L-5.5 -15H5.5Z" fill="#22c55e"/></g></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q1 -9 0 -18" stroke="#92400e" stroke-width="2.2" fill="none"/><g class="igt-sway"><path d="M0 -18q-8 -3 -12 2M0 -18q8 -3 12 2M0 -18q-5 -7 -11 -6M0 -18q5 -7 11 -6M0 -18q0 -6 1 -9" stroke="#16a34a" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g>`;
  const camel = (s) => `<g transform="scale(${s})"><path d="M-9 -4Q-7 -11 -3 -7Q-1 -12 3 -7Q5 -6 6 -7L7 -11Q8 -13 10 -12L11 -11L10 -10L9 -10L8 -5Q7 -2 3 -2H-6Q-10 -2 -9 -4Z" fill="#b7793a"/><path class="igt-leg" d="M-6 -2V4M2 -2V4" stroke="#7c4a1d" stroke-width="1.4"/><path class="igt-leg2" d="M-3 -2V4M5 -2V4" stroke="#7c4a1d" stroke-width="1.4"/></g>`;

  function decor() {
    const [gx, gy] = P(27.3, 50.6), [cx, cy] = P(39.6, 51.0), [kx, ky] = P(34.3, 53.6), [ax, ay] = P(31.0, 49.3), [fx, fy] = P(32.4, 51.25), [ox, oy] = P(25.9, 57.3);
    const north = [[37.0, 50.2], [36.75, 51.6], [36.6, 52.8], [36.9, 54.2], [37.25, 49.0], [36.55, 53.4]].map(([la, lo], i) => { const [x, y] = P(la, lo); return tree(x, y, 0.8 + (i % 3) * 0.15); }).join('');
    const south = [[27.6, 52.2], [27.0, 55.0], [26.6, 57.2], [30.2, 50.2], [29.0, 51.0]].map(([la, lo], i) => { const [x, y] = P(la, lo); return palm(x, y, 0.85 + (i % 2) * 0.2); }).join('');
    return `<g class="igt">
      ${north}${south}
      <g transform="translate(${gx} ${gy})"><g class="igt-ship"><path d="M-12 0H12L8 6H-8Z" fill="#1e40af"/><rect x="-7" y="-6" width="5" height="6" fill="#ef4444"/><rect x="-1" y="-6" width="5" height="6" fill="#f59e0b"/><rect x="5" y="-9" width="4" height="9" fill="#e2e8f0"/></g></g>
      <g transform="translate(${ox} ${oy})"><g class="igt-ship igt-ship2"><path d="M-9 0H9L6 4H-6Z" fill="#0f766e"/><path d="M0 0V-12L7 -2Z" fill="#fff"/></g></g>
      <g transform="translate(${cx} ${cy})"><g class="igt-sail"><path d="M-9 0H9L6 4H-6Z" fill="#7c2d12"/><path d="M0 0V-14L8 -2Z" fill="#fff"/><path d="M-1 0V-11L-7 -2Z" fill="#fde68a"/></g></g>
      <g transform="translate(${kx - 40} ${ky + 6})"><g class="igt-caravan">${camel(1)}<g transform="translate(16 0)">${camel(0.9)}</g><g transform="translate(30 0)">${camel(0.85)}</g></g></g>
      <g transform="translate(${ax} ${ay})" class="igt-derrick"><path d="M-6 8L0 -14L6 8M-4 0H4M-5 4H5" stroke="#334155" stroke-width="1.6" fill="none"/><g class="igt-pump"><path d="M-10 -12H10" stroke="#0f172a" stroke-width="2.4"/><circle cx="10" cy="-12" r="2.4" fill="#f59e0b"/></g></g>
      <g transform="translate(${fx + 16} ${fy - 4})"><rect x="-4" y="-16" width="5" height="16" fill="#64748b"/><rect x="-10" y="-6" width="16" height="8" fill="#94a3b8"/><circle class="igt-smoke" cx="-1.5" cy="-18" r="3"/><circle class="igt-smoke igt-s2" cx="-1.5" cy="-18" r="3"/><circle class="igt-smoke igt-s3" cx="-1.5" cy="-18" r="3"/></g>
      <g transform="translate(698 92)" class="igt-compass"><circle r="22" fill="rgba(255,255,255,.85)" stroke="#0f766e" stroke-width="2"/><g class="igt-needle"><path d="M0 -17L5 0 0 17 -5 0Z" fill="#ef4444"/><path d="M0 0L5 0 0 17 -5 0Z" fill="#1e293b"/></g><text y="-25" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">ش</text></g>
    </g>`;
  }

  root.IranGeoTrip = function (ctx) {
    return {
      id: 'iran-geography',
      title: 'نقشهٔ سفر ایران‌گرد',
      sub: 'روی ایستگاه بعدی بزن؛ ماشین در جاده‌های ایران راه می‌افتد!',
      mapLabel: 'نقشهٔ ایران با ده ایستگاه سفر',
      vb: [70, 46, 670, 590],
      zoom: 1.75,
      accent: '#0f766e',
      base: T.baseInner(A.iranMap({ label: 'نقشهٔ ایران', mountains: true, deserts: true, rivers: 'faint', lakes: true, seas: true })),
      decor: decor(),
      stops: STOPS,
      legs: LEGS,
      word: 'ایستگاه',
      icon: (i) => A.icon(ctx.stages[i].id),
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.IranGeoTrip.STOPS = STOPS;
  root.IranGeoTrip.LEGS = LEGS;
})(window);
