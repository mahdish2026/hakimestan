/* سفر زیارتی — نقشهٔ سفر متحرک: از تهران با هواپیما به مکه، با کاروان شتر در راه هجرت و با اتوبوس در عراق (پیکربندی HakimTrip) */
(function (root) {
  'use strict';
  const A = root.SafarArt;
  const T = root.HakimTrip;
  if (!A || !T) return;
  const P = (la, lo) => A.P('arabia', la, lo);
  const C = (id) => { const c = A.CITIES[id]; return P(c.lat, c.lon); };
  const at = (id) => C(id);
  const pin = (id, o) => { const [x, y] = C(id); return Object.assign({ x, y, name: A.CITIES[id].name }, o); };

  const [mx, my] = C('mecca');
  const STOPS = [
    pin('tehran', { stage: null, name: 'تهران', lab: [0, -30] }),
    pin('mecca', { stage: 0, lab: [-30, 6], park: [-6, 24] }),
    pin('bandarabbas', { stage: 1, lab: [0, 31] }),
    { x: mx + 40, y: my + 22, at: at('mecca'), name: 'غار حرا', stage: 2, lab: [0, 31] },
    { x: mx + 36, y: my - 40, name: 'راه هجرت', stage: 3, lab: [40, 4] },
    pin('medina', { stage: 4, lab: [-36, 4], park: [8, -24] }),
    pin('baghdad', { stage: 5, lab: [36, 4], park: [8, -24] }),
    pin('basra', { stage: 6, lab: [0, 31] }),
    (() => { const [x, y] = C('najaf'); return { x: x + 22, y: y + 24, at: [x, y], name: 'نجف', stage: 7, lab: [0, 31] }; })(),
    (() => { const [x, y] = C('karbala'); return { x: x - 26, y: y + 18, at: [x, y], name: 'کربلا', stage: 8, lab: [0, 31], park: [-6, 26] }; })()
  ];
  const LEGS = [
    { v: 'plane', bend: 0.16, note: 'پرواز تا فرودگاه جده، بعد با اتوبوس تا مکه' },
    { v: 'plane', bend: -0.18, note: 'برگشت به ایران: قبله از اینجا کدام طرف است؟' },
    { v: 'plane', bend: 0.14, note: 'دوباره به مکه؛ این بار به روزگار پیامبر' },
    { v: 'camel', bend: 0.3, note: 'کاروان آرام در کوه و بیابان راه می‌رود' },
    { v: 'camel', bend: 0.25, note: 'هجرت از مکه به یثرب' },
    { v: 'plane', bend: -0.12, note: 'پرواز به عراق، همسایهٔ غربی ایران' },
    { v: 'bus', via: [P(32.3, 46.0), P(31.2, 47.2)], note: 'در جلگهٔ پهناور دجله و فرات' },
    { v: 'bus', via: [P(31.0, 46.3)], note: 'جادهٔ نخلستان‌ها' },
    { v: 'bus', bend: 0.2, note: 'زائران به سوی کربلا' }
  ];

  const R1 = (v) => Math.round(v * 10) / 10;
  const palm = (x, y, s) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><path d="M0 0Q1 -9 0 -18" stroke="#92400e" stroke-width="2.2" fill="none"/><g class="szt-sway"><path d="M0 -18q-8 -3 -12 2M0 -18q8 -3 12 2M0 -18q-5 -7 -11 -6M0 -18q5 -7 11 -6M0 -18q0 -6 1 -9" stroke="#16a34a" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="-2" cy="-16" r="1.6" fill="#b45309"/><circle cx="2" cy="-16" r="1.6" fill="#b45309"/></g></g>`;
  const camel = (s) => `<g transform="scale(${s})"><path d="M-9 -4Q-7 -11 -3 -7Q-1 -12 3 -7Q5 -6 6 -7L7 -11Q8 -13 10 -12L11 -11L10 -10L9 -10L8 -5Q7 -2 3 -2H-6Q-10 -2 -9 -4Z" fill="#b7793a"/><path class="szt-leg" d="M-6 -2V4M2 -2V4" stroke="#7c4a1d" stroke-width="1.4"/><path class="szt-leg2" d="M-3 -2V4M5 -2V4" stroke="#7c4a1d" stroke-width="1.4"/></g>`;

  function base() {
    const rivers = ['tigris', 'euphrates', 'arvand', 'karun'].map((k) => `<path class="szt-river" d="${A.smooth('arabia', A.RIVERS[k].pts)}"/>`).join('');
    const dunes = [[23.4, 45.2], [20.6, 47.6], [26.8, 42.6], [19.2, 44.4], [24.6, 49.4]].map(([la, lo], i) => { const [x, y] = P(la, lo); return `<path class="szt-dune" d="M${R1(x - 26)} ${R1(y)}q13 -10 26 0t26 0" style="animation-delay:-${i}s"/>`; }).join('');
    return T.baseInner(A.arabiaMap({ label: 'نقشهٔ عربستان، عراق و ایران', hl: ['saudi', 'iraq'], labels: ['saudi', 'iran'], kaaba: false })) +
      `<g class="szt-rivers">${rivers}</g><g class="szt-dunes">${dunes}</g>`;
  }
  function decor() {
    const [kx, ky] = P(23.0, 44.0), [gx, gy] = P(27.0, 51.6), [ox, oy] = P(30.9, 47.2);
    const palms = [[24.3, 39.3], [24.65, 39.85], [24.25, 39.75], [30.7, 47.4], [30.2, 47.9], [31.3, 46.6], [32.5, 44.7]].map(([la, lo], i) => { const [x, y] = P(la, lo); return palm(x, y, 0.7 + (i % 3) * 0.12); }).join('');
    return `<g class="szt">
      ${palms}
      <g transform="translate(${R1(kx)} ${R1(ky)})"><g class="szt-caravan">${camel(1)}<g transform="translate(15 0)">${camel(0.92)}</g><g transform="translate(29 0)">${camel(0.86)}</g><g transform="translate(42 0)">${camel(0.8)}</g></g></g>
      <g transform="translate(${R1(gx)} ${R1(gy)})"><g class="szt-ship"><path d="M-12 0H12L8 5H-8Z" fill="#1e40af"/><rect x="-7" y="-6" width="5" height="6" fill="#ef4444"/><rect x="-1" y="-6" width="5" height="6" fill="#f59e0b"/><rect x="5" y="-9" width="4" height="9" fill="#e2e8f0"/></g></g>
      <g transform="translate(${R1(ox)} ${R1(oy)})" class="szt-derrick"><path d="M-5 7L0 -12L5 7M-3.5 0H3.5M-4.2 3.5H4.2" stroke="#334155" stroke-width="1.5" fill="none"/><g class="szt-pump"><path d="M-9 -11H9" stroke="#0f172a" stroke-width="2.2"/><circle cx="9" cy="-11" r="2.2" fill="#f59e0b"/></g></g>
    </g>`;
  }

  root.SafarTrip = function (ctx) {
    return {
      id: 'safar-ziarati',
      title: 'نقشهٔ سفر زیارتی',
      sub: 'از تهران پرواز می‌کنیم؛ مکه، راه هجرت، مدینه و بعد عراق: نجف و کربلا!',
      mapLabel: 'نقشهٔ ایران، عربستان و عراق با ایستگاه‌های سفر',
      startText: 'سفر زیارتی از تهران شروع می‌شود. هواپیما آمادهٔ پرواز به سوی جده و مکه است!',
      vb: [196, 104, 530, 492],
      zoom: 1.6,
      accent: '#b45309',
      base: base(),
      decor: decor(),
      stops: STOPS,
      legs: LEGS,
      word: 'ایستگاه',
      icon: (i) => A.icon(ctx.stages[i].id),
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.SafarTrip.STOPS = STOPS;
  root.SafarTrip.LEGS = LEGS;
})(window);
