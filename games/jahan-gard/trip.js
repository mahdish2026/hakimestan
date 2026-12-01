/* جهان‌گرد کوچک — نقشهٔ سفر متحرک: از فضا با موشک، بعد با هواپیما و کشتی دور زمین (پیکربندی HakimTrip) */
(function (root) {
  'use strict';
  const A = root.JahanArt;
  const M = root.JahanWorld;
  const T = root.HakimTrip;
  if (!A || !M || !T) return;
  const N = (la, lo) => A.nat(la, lo);
  const pt = (la, lo, o) => { const [x, y] = N(la, lo); return Object.assign({ x, y }, o); };

  const STOPS = [
    { x: 168, y: -78, name: 'خورشید و سیاره‌ها', lab: [0, 31] },
    { x: 408, y: -100, name: 'زمینِ چرخان', lab: [0, 31] },
    { x: 646, y: -78, name: 'مدار زمین', lab: [0, 31] },
    pt(0, 20, { name: 'خط استوا', lab: [0, 31] }),
    pt(28.2, 55.6, { name: 'ایران', lab: [0, 31], park: [-22, 8] }),
    pt(-14, 74, { name: 'اقیانوس هند', lab: [0, 31] }),
    pt(-25, 134, { name: 'استرالیا', lab: [0, 31] }),
    pt(33, 102, { name: 'آسیا', lab: [0, -30] }),
    pt(74, -40, { name: 'سرزمین‌های شگفت', lab: [0, 31] })
  ].map((s, i) => Object.assign(s, { stage: i }));
  const LEGS = [
    { v: 'rocket', bend: 0.18, note: 'در فضا به سوی سیارهٔ سوم: زمین' },
    { v: 'rocket', bend: 0.18 },
    { v: 'rocket', bend: 0.25, note: 'فرود روی سیارهٔ زمین!' },
    { v: 'plane', bend: -0.2 },
    { v: 'ship', via: [N(25.4, 57.8), N(18, 62), N(5, 70)], note: 'با کشتی از خلیج فارس به اقیانوس هند' },
    { v: 'ship', via: [N(-24, 100), N(-33, 115)], note: 'دریانوردی تا قارهٔ استرالیا' },
    { v: 'plane', bend: 0.18 },
    { v: 'plane', bend: -0.22, note: 'پرواز بلند به سوی شمال زمین' }
  ];

  /* ستاره‌های چشمک‌زن با جای ثابت */
  function stars() {
    let s = 7, out = '';
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 70; i++) {
      const x = R1(rnd() * 800), y = R1(-138 + rnd() * 540), r = (0.5 + rnd() * 1.3).toFixed(2);
      out += `<circle class="jgt-star" cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${(rnd() * 4).toFixed(2)}s"/>`;
    }
    return out;
  }
  function R1(v) { return Math.round(v * 10) / 10; }

  function base() {
    const planets = [[70, 9, '#f97316', 9], [102, 4, '#a3a3a3', 14], [136, 6, '#fbbf24', 20], [170, 6.5, '#3b82f6', 28]];
    return `<rect x="-10" y="-150" width="820" height="580" fill="#0b1638"/>
      <rect x="-10" y="-150" width="820" height="580" fill="url(#jgtSky)"/>
      <defs>
        <radialGradient id="jgtSky" cx=".2" cy=".05" r=".9"><stop offset="0" stop-color="#3b2a8a" stop-opacity=".9"/><stop offset=".55" stop-color="#14245a" stop-opacity=".6"/><stop offset="1" stop-color="#0b1638" stop-opacity="0"/></radialGradient>
        <radialGradient id="jgtSun"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#fde047"/><stop offset=".8" stop-color="#f59e0b"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="jgt-stars">${stars()}</g>
      <g transform="translate(46 -98)">
        <g class="jgt-rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -58L5 -40H-5Z" fill="#fde047" opacity=".8" transform="rotate(${i * 30})"/>`).join('')}</g>
        <circle r="44" fill="url(#jgtSun)"/><circle r="30" fill="#fde047"/>
        ${planets.map(([rx, r, c, t]) => `<ellipse rx="${rx}" ry="${R1(rx * 0.32)}" fill="none" stroke="rgba(255,255,255,.22)" stroke-dasharray="2 4"/><circle r="${r}" fill="${c}"><animateMotion dur="${t}s" repeatCount="indefinite" begin="-${(t * 0.37).toFixed(1)}s" path="M${rx} 0A${rx} ${R1(rx * 0.32)} 0 1 1 ${-rx} 0A${rx} ${R1(rx * 0.32)} 0 1 1 ${rx} 0"/></circle>`).join('')}
      </g>
      <path d="${M.sphere}" fill="none" stroke="#7dd3fc" stroke-width="12" stroke-opacity=".28"/>
      <path d="${M.sphere}" fill="none" stroke="#bae6fd" stroke-width="5" stroke-opacity=".35"/>
      ${T.baseInner(A.worldMap({ label: 'نقشهٔ جهان', iran: true }))}
      <g class="jgt-comet"><path d="M0 0L-70 -18" stroke="url(#jgtTail)" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="#fff"/></g>
      <defs><linearGradient id="jgtTail" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`;
  }
  function decor() {
    const [bx, by] = N(22, -42), [wx, wy] = N(-5, -140), [sx, sy] = N(-45, 30);
    return `<g class="jgt">
      <g transform="translate(${bx} ${by})"><g class="jgt-boat"><path d="M-10 0H10L7 4H-7Z" fill="#7c2d12"/><path d="M0 0V-14L8 -2Z" fill="#fff"/><path d="M-1 0V-10L-7 -2Z" fill="#fde68a"/></g></g>
      <g transform="translate(${wx} ${wy})"><g class="jgt-whale"><path d="M-12 2Q-6 -6 6 -3Q12 -2 13 2Q6 6 -6 5Z" fill="#1e3a8a"/><path d="M-12 2L-18 -3M-12 2L-18 6" stroke="#1e3a8a" stroke-width="2.2"/><g class="jgt-spout"><path d="M6 -4Q5 -12 1 -14M6 -4Q7 -12 11 -14" stroke="#e0f2fe" stroke-width="1.6" fill="none"/></g></g></g>
      <g transform="translate(${sx} ${sy})"><g class="jgt-boat jgt-boat2"><path d="M-12 0H12L8 5H-8Z" fill="#1e40af"/><rect x="-6" y="-6" width="5" height="6" fill="#ef4444"/><rect x="0" y="-6" width="5" height="6" fill="#22c55e"/></g></g>
      <g transform="translate(560 -118)"><g class="jgt-sat"><rect x="-4" y="-3" width="8" height="6" fill="#cbd5e1"/><rect x="-16" y="-2" width="10" height="4" fill="#38bdf8"/><rect x="6" y="-2" width="10" height="4" fill="#38bdf8"/><path d="M0 -3V-8" stroke="#cbd5e1"/><circle cy="-9" r="1.4" fill="#ef4444" class="ht-blink"/></g></g>
    </g>`;
  }

  root.JahanTrip = function (ctx) {
    return {
      id: 'jahan-gard',
      title: 'نقشهٔ سفر جهان‌گرد',
      sub: 'سفر از فضا شروع می‌شود: با موشک تا زمین، بعد با هواپیما و کشتی دور دنیا!',
      mapLabel: 'نقشهٔ فضا و جهان با نه ایستگاه سفر',
      vb: [0, -140, 800, 560],
      zoom: 1.8,
      accent: '#4f46e5',
      birds: false,
      cloudY: [0.42, 0.6, 0.86],
      base: base(),
      decor: decor(),
      stops: STOPS,
      legs: LEGS,
      word: 'ایستگاه',
      icon: (i) => A.icon(ctx.stages[i].id),
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.JahanTrip.STOPS = STOPS;
  root.JahanTrip.LEGS = LEGS;
})(window);
