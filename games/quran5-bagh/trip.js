/* باغ آیه‌ها — نقشهٔ سفر متحرک: پروانه در یک چهارباغ ایرانی از باغچه‌ای به باغچهٔ دیگر می‌رود (پیکربندی HakimTrip).
   هر درس کتاب یک باغچه با گلِ خودش است؛ تا درس کامل نشده غنچه است و با کامل شدنش گل می‌دهد.
   حوض هشت‌گوش و فواره، جوی‌های چهارباغ، سروهای تاب‌خور، کوشک کاشی و درِ باغ همه متحرک‌اند. */
(function (root) {
  'use strict';
  const T = root.HakimTrip;
  if (!T) return;
  const R1 = (v) => Math.round(v * 10) / 10;
  const CX = 400, CY = 292, RX = 300, RY = 192;
  const ring = (deg) => { const a = (deg * Math.PI) / 180; return [R1(CX + RX * Math.cos(a)), R1(CY + RY * Math.sin(a))]; };

  /* ───── ۱۲ گلِ باغچه‌ها ───── */
  const FLOWERS = [
    { name: 'لاله', kind: 'tulip', c1: '#ef4444', c2: '#b91c1c', mid: '#1f2937' },
    { name: 'نرگس', kind: 'radial', n: 6, c1: '#fef3c7', c2: '#d97706', mid: '#f59e0b', r: 9 },
    { name: 'بنفشه', kind: 'radial', n: 5, c1: '#8b5cf6', c2: '#6d28d9', mid: '#fde047', r: 8.5 },
    { name: 'گل محمدی', kind: 'rose', c1: '#f472b6', c2: '#db2777', mid: '#fbcfe8' },
    { name: 'آفتابگردان', kind: 'radial', n: 14, c1: '#facc15', c2: '#eab308', mid: '#78350f', r: 10, thin: true },
    { name: 'شقایق', kind: 'radial', n: 4, c1: '#f43f5e', c2: '#be123c', mid: '#111827', r: 10, wide: true },
    { name: 'نیلوفر', kind: 'lotus', c1: '#f9a8d4', c2: '#ec4899', mid: '#fde68a' },
    { name: 'یاس', kind: 'radial', n: 5, c1: '#ffffff', c2: '#a3a3a3', mid: '#facc15', r: 8 },
    { name: 'میخک', kind: 'radial', n: 10, c1: '#fb7185', c2: '#e11d48', mid: '#ffe4e6', r: 9, thin: true },
    { name: 'زنبق', kind: 'iris', c1: '#6366f1', c2: '#4338ca', mid: '#facc15' },
    { name: 'اطلسی', kind: 'radial', n: 5, c1: '#d946ef', c2: '#a21caf', mid: '#fdf4ff', r: 9.5, wide: true },
    { name: 'لادن', kind: 'radial', n: 5, c1: '#fb923c', c2: '#ea580c', mid: '#fde047', r: 9, wide: true }
  ];
  function head(f) {
    const { c1, c2, mid } = f;
    if (f.kind === 'tulip') return `<path d="M20 14L26 24L32 10L38 24L44 14Q46 34 32 38Q18 34 20 14Z" fill="${c1}" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/><path d="M26 24Q28 32 32 34" stroke="${c2}" stroke-width="1.6" fill="none"/><path d="M24 18Q24 26 28 30" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/>`;
    if (f.kind === 'rose') return `<circle cx="32" cy="24" r="14" fill="${c1}" stroke="${c2}" stroke-width="2"/><path d="M22 24Q24 14 32 14Q40 14 42 24" stroke="${c2}" stroke-width="2" fill="none"/><path d="M25 26Q27 19 33 19Q39 20 38 27Q36 32 31 31Q27 30 28 25" stroke="${c2}" stroke-width="2" fill="none"/><circle cx="32" cy="25" r="3" fill="${mid}"/>`;
    if (f.kind === 'lotus') return `<ellipse cx="32" cy="38" rx="20" ry="5" fill="#22c55e" stroke="#15803d" stroke-width="1.6"/>${[-40, -20, 0, 20, 40].map((a) => `<path d="M32 36Q24 24 32 8Q40 24 32 36Z" fill="${a ? c1 : c2}" stroke="${c2}" stroke-width="1.4" transform="rotate(${a} 32 36)"/>`).join('')}<circle cx="32" cy="30" r="3" fill="${mid}"/>`;
    if (f.kind === 'iris') return `<path d="M32 26Q20 22 16 32Q24 36 32 28Z" fill="${c1}" stroke="${c2}" stroke-width="1.6"/><path d="M32 26Q44 22 48 32Q40 36 32 28Z" fill="${c1}" stroke="${c2}" stroke-width="1.6"/><path d="M32 28Q26 14 32 6Q38 14 32 28Z" fill="${c2}" stroke="#312e81" stroke-width="1.4"/><path d="M22 28Q26 27 30 28M42 28Q38 27 34 28" stroke="${mid}" stroke-width="2.4" stroke-linecap="round"/>`;
    const n = f.n, r = f.r, rx = f.thin ? 2.6 : f.wide ? r * 0.75 : r * 0.55;
    return `<g transform="translate(32 24)">${Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${R1(rx)}" ry="${R1(r)}" fill="${i % 2 && n > 6 ? c2 : c1}" stroke="${c2}" stroke-width="1.3" transform="rotate(${R1((360 / n) * i)})"/>`).join('')}<circle r="${f.thin && n > 10 ? 7 : 4.6}" fill="${mid}" stroke="rgba(0,0,0,.25)" stroke-width="1"/></g>`;
  }
  const stem = '<path d="M32 36V60" stroke="#16a34a" stroke-width="3.4" stroke-linecap="round"/><path d="M32 52Q20 50 16 40Q28 40 32 52Z" fill="#22c55e" stroke="#15803d" stroke-width="1.4"/><path d="M32 48Q44 46 48 36Q36 36 32 48Z" fill="#4ade80" stroke="#15803d" stroke-width="1.4"/>';
  const bud = (f) => `<path d="M32 40Q22 30 32 12Q42 30 32 40Z" fill="${f.c1}" stroke="${f.c2}" stroke-width="2"/><path d="M32 40Q24 36 25 28Q30 34 32 40Q34 34 39 28Q40 36 32 40Z" fill="#22c55e" stroke="#15803d" stroke-width="1.2"/>`;
  const icon = (i, bloom) => `<svg viewBox="0 0 64 64">${stem}${bloom ? head(FLOWERS[i]) : bud(FLOWERS[i])}</svg>`;

  /* ───── ایستگاه‌ها روی حلقهٔ گرد باغ؛ از نزدیک در باغ شروع و پادساعتگرد می‌چرخد ───── */
  const ANG = [75, 45, 15, -15, -45, -75, -105, -135, -165, 165, 135, 105];
  const STOPS = ANG.map((a, i) => { const [x, y] = ring(a); return { x, y, name: 'باغچهٔ ' + FLOWERS[i].name, stage: i, lab: [0, 31], park: [34, 2] }; });
  const NOTES = ['پروانه از کنار جوی آب پر می‌کشد', '', 'از روی پل سنگیِ جوی شرقی', '', '', 'از جلوی کوشک کاشی می‌گذریم', '', '', 'از روی پل جوی غربی', '', ''];
  const LEGS = ANG.slice(1).map((a, k) => { const m = (ANG[k] + (a > ANG[k] ? a - 360 : a)) / 2; return { v: 'butterfly', via: [ring(m)], note: NOTES[k] || undefined }; });

  /* ───── زمینه ───── */
  const cypress = (x, y, s, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="2" cy="1" rx="7" ry="2.4" fill="rgba(0,0,0,.18)"/><g class="bgt-sway" style="animation-delay:-${(k * 0.6) % 3}s"><path d="M0 -34C-7 -22 -7 -9 -4 0H4C7 -9 7 -22 0 -34Z" fill="#166534" stroke="#14532d" stroke-width="1"/><path d="M0 -28C-2.4 -20 -3 -10 -1.6 -3" stroke="#22c55e" stroke-width="1.4" fill="none"/></g></g>`;
  const fruitTree = (x, y, s, fruit, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="3" cy="2" rx="13" ry="4" fill="rgba(0,0,0,.16)"/><g class="bgt-sway" style="animation-delay:-${(k * 0.8) % 3}s"><circle cx="0" cy="-12" r="12" fill="#15803d"/><circle cx="-7" cy="-7" r="7" fill="#16a34a"/><circle cx="7" cy="-8" r="7" fill="#22c55e"/>${[[-5, -14], [5, -16], [0, -6], [8, -4], [-8, -3]].map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="2" fill="${fruit}"/>`).join('')}</g></g>`;
  function bedHtml(x, y, f, bloom, k) {
    const dots = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = 22; return [R1(x + Math.cos(a) * r), R1(y + 2 + Math.sin(a) * r * 0.55)]; });
    return `<g class="bgt-bed${bloom ? ' is-bloom' : ''}"><ellipse cx="${x}" cy="${y + 2}" rx="30" ry="18" fill="#a16207" opacity=".25"/><ellipse cx="${x}" cy="${y + 2}" rx="28" ry="16.5" fill="#7c4a1d" stroke="#e7d3a3" stroke-width="3"/>${dots.map(([dx, dy], i) => bloom
      ? `<g transform="translate(${dx} ${dy})"><g class="bgt-nod" style="animation-delay:-${((i + k) * 0.37) % 3}s"><circle r="3" fill="${i % 3 ? f.c1 : f.c2}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/><circle r="1.1" fill="${f.mid}"/></g></g>`
      : `<g transform="translate(${dx} ${dy})"><path d="M0 2V-2" stroke="#4ade80" stroke-width="1.4"/><circle cy="-2.6" r="1.5" fill="#86efac"/></g>`).join('')}</g>`;
  }
  function base() {
    const tiles = Array.from({ length: 26 }, (_, i) => `<rect x="${24 + i * 29.4}" y="10" width="14" height="8" rx="1.5" fill="#d6b07a"/>`).join('');
    return `<defs>
        <linearGradient id="bgtLawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ee07a"/><stop offset="1" stop-color="#7fcf62"/></linearGradient>
        <linearGradient id="bgtWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67e8f9"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient>
        <pattern id="bgtTile" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#1e88a8"/><path d="M5 0L10 5L5 10L0 5Z" fill="#38bdf8"/><circle cx="5" cy="5" r="1.4" fill="#fde68a"/></pattern>
      </defs>
      <rect x="-20" y="-20" width="840" height="610" fill="#c9a26b"/>
      <rect x="14" y="14" width="772" height="530" rx="10" fill="url(#bgtLawn)" stroke="#b88a5c" stroke-width="10"/>${tiles}
      ${[[14, 14], [786, 14], [14, 544], [786, 544]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#d9b48a" stroke="#a87a4c" stroke-width="3"/><circle cx="${x}" cy="${y}" r="8" fill="url(#bgtTile)"/>`).join('')}
      <ellipse cx="${CX}" cy="${CY}" rx="${RX + 16}" ry="${RY + 14}" fill="none" stroke="#b9e59b" stroke-width="40" opacity=".55"/>
      <rect x="${CX - 9}" y="62" width="18" height="480" fill="#e7d3a3"/><rect x="${CX - 6}" y="62" width="12" height="480" fill="url(#bgtWater)"/>
      <rect x="40" y="${CY - 9}" width="720" height="18" fill="#e7d3a3"/><rect x="40" y="${CY - 6}" width="720" height="12" fill="url(#bgtWater)"/>
      ${[[150, 190], [650, 190], [150, 394], [650, 394]].map(([x, y], q) => `<rect x="${x - 70}" y="${y - 44}" width="140" height="88" rx="14" fill="#6fbf55" opacity=".5"/>` + [-30, 30].map((dy, r) => Array.from({ length: 9 }, (_, i) => `<circle cx="${x - 56 + i * 14}" cy="${y + dy}" r="3.2" fill="${['#f472b6', '#facc15', '#c084fc', '#fb7185'][(i + r + q) % 4]}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/>`).join('')).join('')).join('')}
      <path d="M${CX - 66} ${CY}L${CX - 46} ${CY - 34}H${CX + 46}L${CX + 66} ${CY}L${CX + 46} ${CY + 34}H${CX - 46}Z" fill="#e7d3a3" stroke="#c9a77a" stroke-width="3"/>
      <path d="M${CX - 58} ${CY}L${CX - 41} ${CY - 28}H${CX + 41}L${CX + 58} ${CY}L${CX + 41} ${CY + 28}H${CX - 41}Z" fill="url(#bgtWater)"/>
      <rect x="${CX - 30}" y="530" width="60" height="18" fill="#b88a5c"/>`;
  }
  function decor(ctx) {
    const beds = STOPS.map((s, i) => { const inf = ctx.info(i) || {}; return bedHtml(s.x, s.y, FLOWERS[i], inf.total > 0 && inf.solved >= inf.total, i); }).join('');
    const glints = `<path class="bgt-glint" d="M${CX} 70V530" stroke="#fff" stroke-width="2" stroke-dasharray="4 18" stroke-linecap="round"/><path class="bgt-glint" d="M48 ${CY}H752" stroke="#fff" stroke-width="2" stroke-dasharray="4 18" stroke-linecap="round"/>`;
    const fountain = `<g transform="translate(${CX} ${CY})"><ellipse class="bgt-ripple" rx="12" ry="7" fill="none" stroke="#fff" stroke-width="1.6"/><ellipse class="bgt-ripple" style="animation-delay:-1.1s" rx="12" ry="7" fill="none" stroke="#fff" stroke-width="1.4"/><circle r="6" fill="#e0f2fe" stroke="#7dd3fc"/>${[-1, 0, 1].map((d, i) => `<path class="bgt-jet" style="animation-delay:-${i * 0.35}s" d="M0 0Q${d * 14} -26 ${d * 22} -4" stroke="#f0f9ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')}${[0, 1, 2, 3].map((i) => `<circle class="bgt-spray" style="animation-delay:-${i * 0.4}s" cx="${(i - 1.5) * 8}" cy="-6" r="1.4" fill="#fff"/>`).join('')}</g>
      ${[[-34, 12, 0], [30, -14, 3], [-10, 18, 6]].map(([x, y, d]) => `<g transform="translate(${CX + x} ${CY + y})"><g class="bgt-fish" style="animation-delay:-${d}s"><path d="M-6 0Q0 -4 6 0Q0 4 -6 0ZM6 0L10 -3V3Z" fill="#fb923c"/></g></g>`).join('')}`;
    const kiosk = `<g transform="translate(${CX} 52)"><rect x="-48" y="-10" width="96" height="30" fill="#f5deb3" stroke="#a87a4c" stroke-width="2"/><rect x="-48" y="-10" width="96" height="6" fill="url(#bgtTile)"/>${[-34, -14, 6, 26].map((x) => `<path d="M${x} 20V6Q${x + 4} -1 ${x + 8} 6V20Z" fill="#1e88a8" stroke="#fde68a" stroke-width="1"/>`).join('')}<path d="M-22 -10Q-22 -36 0 -38Q22 -36 22 -10Z" fill="url(#bgtTile)" stroke="#fde68a" stroke-width="2"/><path d="M0 -38V-46" stroke="#d4a017" stroke-width="2"/><circle cx="0" cy="-47" r="2.4" fill="#d4a017"/><g class="bgt-shine"><path d="M-12 -24Q-8 -32 0 -33" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g>`;
    const gate = `<g transform="translate(${CX} 540)"><rect x="-38" y="-30" width="76" height="34" fill="#e9cfa4" stroke="#a87a4c" stroke-width="2"/><path d="M-18 4V-14Q0 -34 18 -14V4Z" fill="url(#bgtTile)" stroke="#fde68a" stroke-width="2"/><path d="M-12 4V-12Q0 -26 12 -12V4Z" fill="#7a4520"/><path d="M0 -24V4" stroke="#4e2a10" stroke-width="1.4"/><circle cx="-3" cy="-6" r="1.3" fill="#fde68a"/><circle cx="3" cy="-6" r="1.3" fill="#fde68a"/></g>`;
    const bridges = [[CX + RX, CY, 0], [CX, CY - RY, 90], [CX - RX, CY, 0]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-16" y="-13" width="32" height="26" rx="4" fill="#d6c4a0" stroke="#a8916a" stroke-width="1.6"/><path d="M-16 -9H16M-16 9H16" stroke="#8a7350" stroke-width="2"/></g>`).join('');
    const cyps = [];
    for (let k = 0; k < 7; k++) { const y = 92 + k * 26; if (Math.abs(y - CY) > 40) { cyps.push([CX - 26, y], [CX + 26, y]); } }
    for (let k = 0; k < 7; k++) { const y = 318 + k * 30; if (y < 520) cyps.push([CX - 26, y], [CX + 26, y]); }
    [[60, 250], [60, 330], [740, 250], [740, 330], [52, 120], [748, 120], [52, 470], [748, 470]].forEach((p) => cyps.push(p));
    const cypHtml = cyps.filter(([x, y]) => STOPS.every((s) => Math.hypot(s.x - x, s.y - y) > 44)).map(([x, y], k) => cypress(x, y, 0.9, k)).join('');
    const trees = [[150, 190, '#f97316'], [650, 190, '#ef4444'], [150, 394, '#ef4444'], [650, 394, '#f97316'], [250, 236, '#fde047'], [550, 236, '#ef4444'], [250, 350, '#f97316'], [550, 350, '#fde047'], [110, 42, '#ef4444'], [690, 42, '#f97316'], [180, 520, '#f97316'], [620, 520, '#ef4444'], [40, 190, '#f97316'], [760, 400, '#ef4444']].map(([x, y, c], k) => fruitTree(x, y + 12, 0.85, c, k)).join('');
    const tufts = Array.from({ length: 40 }, (_, i) => { const x = 30 + ((i * 173) % 740), y = 30 + ((i * 311) % 500); return `<circle cx="${x}" cy="${y}" r="1.8" fill="${['#f472b6', '#fde047', '#fff', '#c084fc'][i % 4]}" opacity=".85"/>`; }).join('');
    const bees = [[300, 180, 0], [520, 420, 2], [220, 440, 4]].map(([x, y, d]) => `<g transform="translate(${x} ${y})"><g class="bgt-bee" style="animation-delay:-${d}s"><ellipse rx="3.4" ry="2.4" fill="#facc15" stroke="#1f2937" stroke-width=".8"/><path d="M-1 -2.2V2.2M1.2 -2V2" stroke="#1f2937" stroke-width=".9"/><ellipse class="bgt-wing" cx="-.5" cy="-3" rx="2.2" ry="1.4" fill="#e0f2fe" opacity=".85"/></g></g>`).join('');
    const minis = [[260, 300, '#fde047', 1], [560, 270, '#38bdf8', 3]].map(([x, y, c, d]) => `<g transform="translate(${x} ${y})"><g class="bgt-mini" style="animation-delay:-${d}s"><g class="bgt-miniw"><path d="M0 0C-5 -7 -9 -2 -6 1ZM0 0C5 -7 9 -2 6 1Z" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width=".5"/></g></g></g>`).join('');
    const petals = Array.from({ length: 10 }, (_, i) => `<ellipse class="bgt-petal" style="animation-delay:-${(i * 1.3) % 12}s;--x:${(i * 83) % 760 + 20}px" cx="0" cy="0" rx="2.6" ry="1.4" fill="${['#f9a8d4', '#fbcfe8', '#fda4af'][i % 3]}"/>`).join('');
    const lanterns = [[CX - 70, CY - 40], [CX + 70, CY - 40], [CX - 70, CY + 40], [CX + 70, CY + 40]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle class="bgt-lamp" r="6" fill="#fde68a"/><rect x="-2.4" y="-4" width="4.8" height="7" rx="1.2" fill="#b45309"/></g>`).join('');
    const fireflies = Array.from({ length: 16 }, (_, i) => `<circle class="mht-firefly" cx="${(i * 149) % 740 + 30}" cy="${(i * 233) % 480 + 40}" r="1.8" style="animation-delay:-${(i * 0.6) % 5}s"/>`).join('');
    return `<g class="bgt">${glints}${bridges}${tufts}${trees}${cypHtml}${beds}${fountain}${lanterns}${kiosk}${gate}${bees}${minis}${petals}${fireflies}</g>`;
  }

  root.BaghTrip = function (ctx) {
    const doneOf = (i) => { const inf = ctx.info(i) || {}; return inf.total > 0 && inf.solved >= inf.total; };
    return {
      id: 'quran5-bagh',
      title: 'نقشهٔ چهارباغ آیه‌ها',
      sub: 'پروانه از باغچه‌ای به باغچهٔ دیگر می‌رود؛ با کامل شدن هر درس، غنچهٔ آن باغچه گل می‌دهد.',
      mapLabel: 'نقشهٔ چهارباغ با ۱۲ باغچه برای ۱۲ درس کتاب قرآن',
      hint: 'روی هر باغچه بزن تا پروانه پر بکشد!',
      startText: '',
      vb: [0, 0, 800, 560],
      zoom: 1.7,
      accent: '#0e7490',
      base: base(),
      decor: decor(ctx),
      cloudY: [0.12, 0.5, 0.86],
      stops: STOPS,
      legs: LEGS,
      word: 'درس',
      again: 'مرور این درس',
      icon: (i) => icon(i, doneOf(i)),
      status: ctx.status,
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.BaghTrip.STOPS = STOPS;
  root.BaghTrip.LEGS = LEGS;
  root.BaghTrip.FLOWERS = FLOWERS;
  root.BaghTrip.icon = icon;
})(window);
