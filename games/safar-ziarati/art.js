/* سفر زیارتی — کتابخانهٔ تصویرها (SVG): نقشهٔ شبه‌جزیرهٔ عربستان و ایران، نقشهٔ عراق، کعبه، حرم‌ها، نمادها و تصویرهای سؤال
   همه با SVG ساخته می‌شوند (بدون ایموجی در نقشه‌ها) تا در همهٔ دستگاه‌ها یکسان دیده شوند. */
(function (root) {
  'use strict';

  const MAP = root.SafarMap;
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g, '٫');
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uidN = 0;
  const uid = (p) => 'sz' + (p || '') + (++uidN);
  const R2 = (v) => Math.round(v * 10) / 10;

  /* تصویر مرکاتور: طول و عرض جغرافیایی ← نقطهٔ نقشه */
  function P(frame, lat, lon) {
    const f = MAP[frame] || MAP.arabia;
    const x = f.proj.tx + f.proj.k * lon * Math.PI / 180;
    const y = f.proj.ty - f.proj.k * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
    return [R2(x), R2(y)];
  }
  function smooth(frame, pts) {
    const p = pts.map(([la, lo]) => P(frame, la, lo));
    let d = `M${p[0][0]} ${p[0][1]}`;
    if (p.length < 3) return d + p.slice(1).map(([x, y]) => `L${x} ${y}`).join('');
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [R2(p1[0] + (p2[0] - p0[0]) / 6), R2(p1[1] + (p2[1] - p0[1]) / 6)];
      const c2 = [R2(p2[0] - (p3[0] - p1[0]) / 6), R2(p2[1] - (p3[1] - p1[1]) / 6)];
      d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  /* کمان بین دو نقطهٔ نقشه (برای مسیر هواپیما و هجرت) */
  function arc(a, b, bend = 0.22) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return `M${a[0]} ${a[1]}Q${R2(mx - dy * bend)} ${R2(my + dx * bend)} ${b[0]} ${b[1]}`;
  }

  /* ───── شهرها (طول و عرض واقعی؛ show = جای نمایش اگر خیلی نزدیک به شهر دیگری باشد) ───── */
  const CITIES = {
    mecca: { lat: 21.42, lon: 39.83, name: 'مکه', holy: true, lab: [4, 24] },
    medina: { lat: 24.47, lon: 39.61, name: 'مدینه', holy: true, lab: [-30, 4] },
    jeddah: { lat: 21.49, lon: 39.19, name: 'جده', lab: [-22, 4] },
    tehran: { lat: 35.69, lon: 51.39, name: 'تهران', capital: true },
    tabriz: { lat: 38.08, lon: 46.29, name: 'تبریز' },
    mashhad: { lat: 36.3, lon: 59.6, name: 'مشهد' },
    bandarabbas: { lat: 27.18, lon: 56.27, name: 'بندرعباس' },
    baghdad: { lat: 33.31, lon: 44.37, name: 'بغداد', capital: true, lab: [34, 6] },
    kazimayn: { lat: 33.38, lon: 44.34, show: [33.62, 44.2], name: 'کاظمین', holy: true, lab: [-38, 5] },
    samarra: { lat: 34.2, lon: 43.87, name: 'سامرا', holy: true, lab: [-34, 5] },
    karbala: { lat: 32.61, lon: 44.02, name: 'کربلا', holy: true, lab: [-32, 5] },
    najaf: { lat: 32.0, lon: 44.33, name: 'نجف', holy: true, lab: [-28, 5] },
    mosul: { lat: 36.34, lon: 43.13, name: 'موصل', oil: true, lab: [-30, 5] },
    kirkuk: { lat: 35.47, lon: 44.39, name: 'کرکوک', oil: true },
    erbil: { lat: 36.19, lon: 44.01, name: 'اربیل' },
    basra: { lat: 30.51, lon: 47.81, name: 'بصره', lab: [-26, -6] },
    khorramshahr: { lat: 30.43, lon: 48.18, name: 'خرمشهر', lab: [30, -8] },
    kufa: { lat: 32.03, lon: 44.4, name: 'کوفه' }
  };

  /* ───── رودهای عراق (مسیر تقریبی از روی نقشهٔ صفحهٔ ۱۰۱) ───── */
  const RIVERS = {
    tigris: { name: 'دجله', pts: [[37.9, 40.6], [37.5, 41.7], [37.3, 42.2], [36.9, 42.7], [36.34, 43.13], [35.8, 43.3], [35.1, 43.45], [34.6, 43.68], [34.2, 43.87], [33.75, 44.15], [33.31, 44.4], [33.0, 44.6], [32.5, 45.8], [32.1, 46.6], [31.84, 47.15], [31.0, 47.43]] },
    euphrates: { name: 'فرات', pts: [[36.9, 38.0], [36.1, 38.3], [35.95, 39.0], [35.6, 39.8], [35.33, 40.14], [34.9, 40.6], [34.45, 40.92], [34.35, 41.5], [34.13, 42.38], [33.75, 42.6], [33.42, 43.3], [33.2, 43.85], [32.85, 44.25], [32.4, 44.42], [32.03, 44.45], [31.75, 44.9], [31.31, 45.28], [31.05, 46.26], [31.0, 46.9], [31.0, 47.43]] },
    arvand: { name: 'اروندرود', pts: [[31.0, 47.43], [30.5, 47.83], [30.43, 48.17], [30.1, 48.4], [29.88, 48.6]] },
    karun: { name: 'کارون', pts: [[31.95, 48.95], [31.32, 48.67], [30.9, 48.45], [30.43, 48.18]] }
  };
  const RIVER_LABEL = { tigris: [35.35, 42.95, -75], euphrates: [34.05, 41.55, 8], arvand: [29.95, 48.15, 52], karun: [31.1, 48.85, 60] };
  const NORTH_HILLS = [[37.25, 42.6], [37.35, 43.6], [37.15, 44.4], [36.6, 45.2], [35.9, 45.9], [35.1, 46.1], [35.0, 45.7], [35.6, 45.1], [36.05, 44.45], [36.55, 43.75], [36.9, 42.9]];

  /* ───── برچسب‌ها ───── */
  const LABELS = {
    arabia: {
      saudi: [24.2, 45.2, 'عربستان'], iran: [32.6, 54.6, 'ایران'], iraq: [32.6, 43.4, 'عراق'], egypt: [26.4, 30.4, 'مصر'], habasha: [13.6, 38.6, 'حبشه'],
      yemen: [15.6, 47.6, 'یمن'], sham: [34.6, 38.4, 'شام (سوریه)'], turkey: [39.4, 35.6, 'ترکیه']
    },
    iraq: { turkey: [37.35, 40.3, 'ترکیه'], syria: [35.0, 39.3, 'سوریه'], jordan: [31.85, 38.75, 'اردن'], saudi: [29.7, 42.4, 'عربستان'], kuwait: [29.25, 47.45, 'کویت'], iran: [33.6, 47.6, 'ایران'], iraq: [33.0, 42.3, 'عراق'] }
  };
  const SEAS = {
    arabia: [['دریای سرخ', 18.3, 40.1, 55], ['خلیج فارس', 27.4, 51.0, 30], ['دریای عمان', 24.1, 60.0, 0], ['اقیانوس هند', 15.0, 59.0, 0], ['دریای مدیترانه', 33.4, 30.6, 0], ['دریای خزر', 40.8, 51.0, 0]],
    iraq: [['خلیج فارس', 29.25, 49.0, 0]]
  };
  /* سه طرف آب و یک طرف خشکی (صفحهٔ ۹۴) */
  const SIDES = {
    west: { at: [22.3, 37.6], name: 'دریای سرخ', water: true, dir: 'غرب' },
    east: { at: [26.0, 53.4], name: 'خلیج فارس و دریای عمان', water: true, dir: 'شرق' },
    south: { at: [15.4, 56.0], name: 'اقیانوس هند', water: true, dir: 'جنوب' },
    north: { at: [30.6, 40.6], name: 'خشکی (شام و عراق)', water: false, dir: 'شمال' }
  };

  const cityG = (frame, id, o = {}) => {
    const c = CITIES[id]; if (!c) return '';
    const [x, y] = P(frame, ...(c.show || [c.lat, c.lon]));
    const lx = o.dx ?? c.lab?.[0] ?? 0, ly = o.dy ?? c.lab?.[1] ?? -12;
    const mark = c.capital ? '<rect x="-6.5" y="-6.5" width="13" height="13" rx="1.5"/>' : c.holy && id !== 'medina' && id !== 'mecca' ? '<circle r="6.5"/><circle r="2.4" class="sz-city-in"/>' : '<circle r="5.5"/>';
    return `<g class="sz-city ${c.capital ? 'is-capital' : ''} ${c.holy ? 'is-holy' : ''} ${c.oil ? 'is-oil' : ''} ${o.cls || ''}" data-city="${id}" transform="translate(${x} ${y})"${o.interactive ? ` tabindex="0" role="button" aria-label="${esc(o.aria || 'یک شهر روی نقشه')}"` : ''}>
      ${o.interactive ? '<circle class="sz-hit" r="20"/>' : ''}${mark}${o.noLabel ? '' : `<text x="${lx}" y="${ly}" text-anchor="middle">${esc(o.label || c.name)}</text>`}</g>`;
  };
  const kaabaMini = (x, y, s = 1) => `<g class="sz-kaaba-mini" transform="translate(${x} ${y}) scale(${s})"><path d="M-11 -6l11-5 11 5v13l-11 5-11-5Z" fill="#111827"/><path d="M-11 -2l11 5 11-5" stroke="#eab308" stroke-width="2.4" fill="none"/><path d="M0 3v15" stroke="#374151" stroke-width="1"/></g>`;
  const oilMini = (x, y) => `<g class="sz-oil" transform="translate(${x} ${y})" aria-hidden="true"><path d="M-7 10L0 -12 7 10M-4.5 2h9M-6 7h12" stroke="#1f2937" stroke-width="2.2" fill="none"/><path d="M0 -12v-4" stroke="#1f2937" stroke-width="2.2"/></g>`;

  /* ───── نقشهٔ شبه‌جزیره و ایران ─────
     opts: { label, cls, interactive, cities:[ids|[id,opts]], hl:[landIds], seas, labels:[ids], caravan, ship, flight, hijra, habasha, qibla:[cityIds], sides, extra, kaaba } */
  function arabiaMap(opts = {}) {
    const f = MAP.arabia;
    const g = uid('a');
    const hl = new Set(opts.hl || ['saudi']);
    const lands = Object.entries(f.land).map(([k, d]) => `<path class="sz-land ${hl.has(k) ? 'is-hl is-' + k : ''} ${k === 'iran' ? 'is-iran' : ''}" data-land="${k}" d="${d}"/>`).join('');
    const labs = (opts.labels || ['saudi', 'iran']).map((k) => { const L = LABELS.arabia[k]; if (!L) return ''; const [x, y] = P('arabia', L[0], L[1]); return `<text class="sz-land-name ${k === 'saudi' || k === 'iran' ? 'is-big' : ''}" x="${x}" y="${y}" text-anchor="middle">${L[2]}</text>`; }).join('');
    const seas = opts.seas === false ? '' : `<g class="sz-sea-labels" aria-hidden="true">${SEAS.arabia.map(([t, la, lo, r]) => { const [x, y] = P('arabia', la, lo); return `<text x="${x}" y="${y}" text-anchor="middle" transform="rotate(${r} ${x} ${y})">${t}</text>`; }).join('')}</g>`;
    let routes = '';
    if (opts.caravan) routes += `<path class="sz-caravan" d="${smooth('arabia', [[15.35, 44.2], [17.5, 42.6], [19.6, 41.1], [21.42, 39.83], [24.47, 39.61], [27.6, 37.4], [30.3, 36.4], [33.5, 36.3]])}"/>`;
    if (opts.ship) routes += `<path class="sz-shiproute" d="${smooth('arabia', [[16.5, 63.5], [14.6, 57.0], [13.2, 50.5], [12.9, 46.2]])}" marker-end="url(#${g}h)"/>`;
    if (opts.flight) { const a = P('arabia', 35.69, 51.39), b = P('arabia', 21.49, 39.19); routes += `<path class="sz-flight" id="${g}fl" d="${arc(a, b, -0.18)}"/>`; }
    if (opts.hijra) { const a = P('arabia', 21.42, 39.83), b = P('arabia', 24.47, 39.61); routes += `<path class="sz-hijra" d="${arc(a, b, 0.5)}" marker-end="url(#${g}h)"/>`; }
    if (opts.habasha) { const a = P('arabia', 21.42, 39.83), b = P('arabia', 14.6, 38.9); routes += `<path class="sz-habasha" d="${arc(a, b, 0.3)}" marker-end="url(#${g}h)"/>`; }
    const qib = (opts.qibla || []).map((id) => qiblaArrow(id, g)).join('');
    const sides = opts.sides ? Object.entries(SIDES).map(([k, s]) => { const [x, y] = P('arabia', s.at[0], s.at[1]); const on = opts.sides[k]; return `<g class="sz-side ${s.water ? 'is-water' : 'is-landside'} ${on ? 'is-on' : ''}" data-side="${k}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${on ? esc(s.dir + ': ' + s.name) : 'طرف ' + s.dir + ' شبه‌جزیره'}"><circle class="sz-hit" r="34"/><circle class="sz-side-ring" r="26"/><text y="6" text-anchor="middle">${on ? (s.water ? 'آب' : 'خشکی') : '؟'}</text></g>`; }).join('') : '';
    const kaaba = opts.kaaba !== false ? (() => { const [x, y] = P('arabia', 21.42, 39.83); return kaabaMini(x + 22, y + 2, 0.95); })() : '';
    return `<svg class="sz-svg sz-map sz-arabia ${opts.cls || ''}" viewBox="${opts.view || `0 0 ${f.W} ${f.H}`}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ شبه‌جزیرهٔ عربستان و ایران')}">
      <defs>
        <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9fb"/><stop offset="1" stop-color="#7cc7ef"/></linearGradient>
        <filter id="${g}f" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0b3b5c" flood-opacity=".28"/></filter>
        <marker id="${g}h" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5 0 10Z" fill="context-stroke"/></marker>
      </defs>
      <rect class="sz-sea" width="${f.W}" height="${f.H}" fill="url(#${g}s)"/>
      <g class="sz-waves" aria-hidden="true">${[120, 330, 560].map((y, i) => `<path d="M${40 + i * 30} ${y}q20 -8 40 0t40 0t40 0" style="animation-delay:${i * 0.8}s"/>`).join('')}</g>
      <g class="sz-lands" filter="url(#${g}f)">${lands}</g>
      ${seas}<g class="sz-land-names" aria-hidden="true">${labs}</g>
      <g class="sz-routes">${routes}</g>${qib}
      ${(opts.cities || []).map((c) => (Array.isArray(c) ? cityG('arabia', c[0], c[1]) : cityG('arabia', c))).join('')}
      ${kaaba}${sides}
      ${opts.extra || ''}
    </svg>`;
  }
  function qiblaArrow(id, g) {
    const c = CITIES[id];
    const a = P('arabia', c.lat, c.lon), m = P('arabia', 21.42, 39.83);
    const dx = m[0] - a[0], dy = m[1] - a[1], L = Math.hypot(dx, dy);
    const end = [R2(a[0] + dx * (1 - 30 / L)), R2(a[1] + dy * (1 - 30 / L))];
    return `<path class="sz-qibla-arrow" data-qarrow="${id}" d="M${a[0]} ${a[1]}L${end[0]} ${end[1]}" marker-end="url(#${g}h)"/>`;
  }

  /* ───── نقشهٔ عراق ─────
     opts: { label, cls, interactive, rivers(true|'faint'|[ids]), riverLabels, hills, cities:[...], oil, labels:[ids], hlRiver, extra } */
  function iraqMap(opts = {}) {
    const f = MAP.iraq;
    const g = uid('q');
    const lands = Object.entries(f.land).map(([k, d]) => `<path class="sz-land ${k === 'iraq' ? 'is-iraq' : ''} ${k === 'iran' ? 'is-iran' : ''} ${opts.hlLand === k ? 'is-q' : ''}" data-land="${k}" d="${d}"/>`).join('');
    const rv = opts.rivers === false ? [] : Array.isArray(opts.rivers) ? opts.rivers : Object.keys(RIVERS);
    const rivers = rv.map((k) => {
      const d = smooth('iraq', RIVERS[k].pts);
      return `<g class="sz-river ${opts.hlRiver === k ? 'is-hl' : ''} ${opts.rivers === 'faint' ? 'is-faint' : ''}" data-river="${k}"${opts.interactive ? ` tabindex="0" role="button" aria-label="یک رود روی نقشه"` : ''}><path class="sz-river-hit" d="${d}"/><path class="sz-river-bed" d="${d}"/><path class="sz-river-flow" d="${d}"/></g>`;
    }).join('');
    const rlabs = opts.riverLabels ? rv.map((k) => { const [la, lo, r] = RIVER_LABEL[k]; const [x, y] = P('iraq', la, lo); return `<text class="sz-river-name" data-rlabel="${k}" x="${x}" y="${y}" text-anchor="middle" transform="rotate(${r} ${x} ${y})">رود ${RIVERS[k].name.replace('رود', '')}</text>`; }).join('') : '';
    const hills = opts.hills ? (() => {
      const d = 'M' + NORTH_HILLS.map(([la, lo]) => P('iraq', la, lo).join(' ')).join('L') + 'Z';
      const peaks = [[36.9, 43.4], [36.7, 44.1], [36.3, 44.8], [35.8, 45.4], [35.35, 45.75], [36.95, 42.95], [36.5, 44.6]].map(([la, lo]) => { const [x, y] = P('iraq', la, lo); return `<path d="M${x - 11} ${y + 7}L${x} ${y - 10}L${x + 11} ${y + 7}Z"/>`; }).join('');
      return `<g class="sz-hills ${opts.hills === 'hl' ? 'is-hl' : ''}" data-hills="1"${opts.interactive ? ' tabindex="0" role="button" aria-label="ناحیهٔ شمال شرقی عراق"' : ''}><path class="sz-hills-area" d="${d}"/><g class="sz-peaks">${peaks}</g></g>`;
    })() : '';
    const labs = (opts.labels || ['turkey', 'syria', 'jordan', 'saudi', 'kuwait', 'iran']).map((k) => { const L = LABELS.iraq[k]; const [x, y] = P('iraq', L[0], L[1]); return `<text class="sz-land-name ${k === 'iraq' ? 'is-big' : ''}" x="${x}" y="${y}" text-anchor="middle">${L[2]}</text>`; }).join('');
    const oil = opts.oil ? ['mosul', 'kirkuk'].map((id) => { const c = CITIES[id]; const [x, y] = P('iraq', c.lat, c.lon); return oilMini(x + 20, y + 2); }).join('') : '';
    return `<svg class="sz-svg sz-map sz-iraqmap ${opts.cls || ''}" viewBox="0 0 ${f.W} ${f.H}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ عراق و کشورهای همسایه‌اش')}">
      <defs>
        <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9fb"/><stop offset="1" stop-color="#7cc7ef"/></linearGradient>
        <linearGradient id="${g}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9f99d"/><stop offset=".6" stop-color="#bef264"/><stop offset="1" stop-color="#a3e635"/></linearGradient>
        <clipPath id="${g}c"><path d="${f.land.iraq}"/></clipPath>
        <filter id="${g}f" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0b3b5c" flood-opacity=".28"/></filter>
      </defs>
      <rect class="sz-sea" width="${f.W}" height="${f.H}" fill="url(#${g}s)"/>
      <g class="sz-lands" filter="url(#${g}f)">${lands}</g>
      <path class="sz-plain" d="${f.land.iraq}" fill="url(#${g}p)"/>
      <g clip-path="url(#${g}c)">${hills}</g>
      <path class="sz-iraq-line" d="${f.land.iraq}"/>
      <g class="sz-sea-labels" aria-hidden="true">${SEAS.iraq.map(([t, la, lo]) => { const [x, y] = P('iraq', la, lo); return `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`; }).join('')}</g>
      <g class="sz-land-names" aria-hidden="true">${labs}</g>
      <g class="sz-rivers">${rivers}</g><g class="sz-river-names" aria-hidden="true">${rlabs}</g>
      ${oil}
      ${(opts.cities || []).map((c) => (Array.isArray(c) ? cityG('iraq', c[0], c[1]) : cityG('iraq', c))).join('')}
      ${opts.extra || ''}
    </svg>`;
  }

  /* ───── تصویرهای بزرگ: کعبه، حرم، مسجد، نخل ───── */
  function kaaba(x, y, s = 1) {
    return `<g class="sz-kaaba" transform="translate(${x} ${y}) scale(${s})">
      <path d="M-46 -30L0 -48 46 -30V34L0 52-46 34Z" fill="#0b0f19"/>
      <path d="M0 -48V52" stroke="#1f2937" stroke-width="2"/>
      <path d="M-46 -30L0 -48 46 -30L0 -12Z" fill="#1f2937"/>
      <path d="M-46 -16L0 2 46 -16" stroke="#eab308" stroke-width="6" fill="none"/>
      <path d="M-46 -16L0 2 46 -16" stroke="#fde68a" stroke-width="1.4" fill="none" stroke-dasharray="3 3"/>
      <path d="M12 10v26l14-5V5Z" fill="#ca8a04" stroke="#fde047" stroke-width="1.2"/>
    </g>`;
  }
  /* حرم با گنبد طلایی و دو گلدسته */
  function shrine(x, y, s = 1, o = {}) {
    const c = o.color || '#f59e0b', c2 = o.color2 || '#fde68a';
    return `<g class="sz-shrine ${o.cls || ''}" transform="translate(${x} ${y}) scale(${s})"${o.attrs || ''}>
      ${o.minarets === false ? '' : `<g class="sz-minaret"><rect x="-58" y="-86" width="12" height="96" rx="3" fill="${c}"/><path d="M-60 -86h16l-8 -16Z" fill="${c2}"/><rect x="-61" y="-56" width="18" height="6" rx="2" fill="#78350f"/></g>
      <g class="sz-minaret"><rect x="46" y="-86" width="12" height="96" rx="3" fill="${c}"/><path d="M44 -86h16l-8 -16Z" fill="${c2}"/><rect x="43" y="-56" width="18" height="6" rx="2" fill="#78350f"/></g>`}
      <rect x="-40" y="-18" width="80" height="28" rx="3" fill="#0e7490"/>
      <path d="M-40 -18h80" stroke="${c2}" stroke-width="3"/>
      <path d="M-12 10v-16a12 12 0 0 1 24 0v16Z" fill="#164e63" stroke="${c2}" stroke-width="2"/>
      <rect x="-26" y="-34" width="52" height="16" fill="${c}"/>
      <path d="M-30 -34C-30 -72 30 -72 30 -34Z" fill="${c}"/>
      <path d="M-16 -46C-14 -62 -4 -66 2 -66" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M0 -66v-12" stroke="${c}" stroke-width="3"/><circle cx="0" cy="-80" r="3.4" fill="${c2}"/>
    </g>`;
  }
  function mosque(x, y, s = 1) {
    return `<g class="sz-mosque" transform="translate(${x} ${y}) scale(${s})">
      <rect x="-90" y="-20" width="180" height="60" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <path d="M-22 -20C-22 -62 22 -62 22 -20Z" fill="#16a34a"/><path d="M0 -60v-12" stroke="#16a34a" stroke-width="3"/><circle cx="0" cy="-74" r="3" fill="#facc15"/>
      <rect x="-104" y="-74" width="12" height="114" rx="3" fill="#e2e8f0" stroke="#94a3b8"/><path d="M-106 -74h16l-8 -14Z" fill="#16a34a"/>
      <rect x="92" y="-74" width="12" height="114" rx="3" fill="#e2e8f0" stroke="#94a3b8"/><path d="M90 -74h16l-8 -14Z" fill="#16a34a"/>
      ${[-66, -40, 40, 66].map((ax) => `<path d="M${ax - 8} 40v-28a8 8 0 0 1 16 0v28Z" fill="#cbd5e1"/>`).join('')}
      <path d="M-12 40v-30a12 12 0 0 1 24 0v30Z" fill="#a16207"/>
    </g>`;
  }
  function palm(x, y, s = 1) {
    return `<g class="sz-palm" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q-4 -40 4 -74" stroke="#92400e" stroke-width="8" fill="none" stroke-linecap="round"/>
      <g fill="#16a34a"><path d="M4 -74q-30 -6 -44 14q22 -12 44 -14Z"/><path d="M4 -74q30 -6 44 14q-22 -12 -44 -14Z"/><path d="M4 -74q-22 -24 -40 -18q22 2 40 18Z"/><path d="M4 -74q22 -24 40 -18q-22 2 -40 18Z"/><path d="M4 -74q-2 -26 8 -34q-4 14 -8 34Z"/></g>
      <g fill="#b45309"><circle cx="-2" cy="-66" r="4"/><circle cx="6" cy="-64" r="4"/><circle cx="2" cy="-60" r="4"/></g></g>`;
  }
  const person = (x, y, c, s = 1, o = {}) => `<g class="sz-person ${o.cls || ''}" transform="translate(${x} ${y}) scale(${s})"><circle cy="-11" r="5" fill="${o.head || '#fcd9b6'}"/><path d="M-7 10v-11a7 7 0 0 1 14 0v11Z" fill="${c}"/>${o.scarf ? `<path d="M-6 -12a6 6 0 0 1 12 0v6h-12Z" fill="${o.scarf}"/>` : ''}</g>`;
  const plane = (x, y, s = 1, rot = 0) => `<g class="sz-plane" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-22 0q0 -4 6 -4h30q10 0 12 4q-2 4 -12 4h-30q-6 0 -6 -4Z" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/><path d="M-2 -3l-8 -16h6l14 16ZM-2 3l-8 16h6l14 -16ZM-18 -2l-6 -8h4l6 8Z" fill="#2563eb"/><circle cx="16" cy="-1" r="1.5" fill="#334155"/></g>`;
  const bus = (x, y, s = 1) => `<g class="sz-bus" transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-16" width="60" height="26" rx="6" fill="#f97316"/><rect x="-26" y="-12" width="44" height="10" rx="2" fill="#bae6fd"/><rect x="20" y="-12" width="7" height="12" rx="1" fill="#bae6fd"/><circle cx="-16" cy="11" r="5" fill="#1f2937"/><circle cx="16" cy="11" r="5" fill="#1f2937"/></g>`;
  const camel = (x, y, s = 1) => `<g class="sz-camel" transform="translate(${x} ${y}) scale(${s})"><path d="M-26 -6q4 -16 14 -12q4 -14 14 -6q8 -10 14 2l6 -10q8 -4 10 4l-4 4q-2 8 -8 10v8h-4v18h-5v-18h-16v18h-5v-18h-6v18h-5v-18q-6 -2 -5 -8Z" fill="#c2884a"/><circle cx="31" cy="-18" r="1.4" fill="#1f2937"/></g>`;

  /* ───── نمادها (۴۸×۴۸) ───── */
  const S = (inner, bg) => `<svg class="ak-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${bg ? `<circle cx="24" cy="24" r="23" fill="${bg}"/>` : ''}${inner}</svg>`;
  const KAABA_IC = '<path d="M11 17l13-5 13 5v17l-13 5-13-5Z" fill="#111827"/><path d="M11 21l13 5 13-5" stroke="#eab308" stroke-width="3" fill="none"/><path d="M27 28v8l4-1.5v-8Z" fill="#ca8a04"/>';
  const DOME_IC = (c, c2) => `<rect x="9" y="13" width="4" height="25" rx="1" fill="${c}"/><rect x="35" y="13" width="4" height="25" rx="1" fill="${c}"/><path d="M8 13h6l-3-5ZM34 13h6l-3-5Z" fill="${c2}"/><rect x="15" y="27" width="18" height="11" fill="#0e7490"/><path d="M15 27c0-12 18-12 18 0Z" fill="${c}"/><path d="M24 15v-5" stroke="${c}" stroke-width="2"/><circle cx="24" cy="9" r="1.6" fill="${c2}"/>`;
  const ICONS = {
    hajj: S(KAABA_IC + '<circle cx="24" cy="25" r="17" fill="none" stroke="#16a34a" stroke-width="2" stroke-dasharray="3 3"/>', '#fef9c3'),
    kaaba: S(KAABA_IC, '#fef3c7'),
    qibla: S('<circle cx="24" cy="24" r="15" fill="#fef3c7" stroke="#a16207" stroke-width="2.5"/><path d="M24 24L13 35" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/><path d="M24 24l7-7" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="2.6" fill="#334155"/><path d="M15 31l-4 6 6-3Z" fill="#dc2626"/>', '#ecfeff'),
    qiblanama: S('<circle cx="24" cy="24" r="16" fill="#d4a017" stroke="#78350f" stroke-width="2"/><circle cx="24" cy="24" r="11" fill="#fefce8"/><path d="M24 24l-7 7" stroke="#b91c1c" stroke-width="3" stroke-linecap="round"/><path d="M20 15l4-3 4 3v5l-4 2-4-2Z" fill="#111827"/>', '#fff7ed'),
    compass: S('<circle cx="24" cy="24" r="16" fill="#fff" stroke="#0f766e" stroke-width="2"/><path d="M24 9l4 15-4 15-4-15Z" fill="#cbd5e1"/><path d="M24 9l4 15h-8Z" fill="#dc2626"/><path d="M9 24l15-3 15 3-15 3Z" fill="#94a3b8" opacity=".7"/>', '#f0fdfa'),
    iranmap: S('<path d="M10 14l8-4 10 2 8-2 4 8-3 8 2 8-8 6-10-2-7-6-4-8Z" fill="#fcd34d" stroke="#92400e" stroke-width="1.6"/><path d="M30 18L14 34" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="3 2"/><path d="M14 34l1-6 5 5Z" fill="#dc2626"/>', '#fefce8'),
    peninsula: S('<path d="M6 6h36v36H6Z" fill="#7cc7ef"/><path d="M6 6h36v10l-6 8-4 14-8 4-8-6-4-12-6-6Z" fill="#fcd34d" stroke="#a16207" stroke-width="1.6"/>', ''),
    caravan: S('<path d="M4 36h40" stroke="#d6b48c" stroke-width="3"/><path d="M8 30q2-8 7-6 2-6 7-3l3-5 4 2-2 3q-1 5-4 6v9h-2v-7h-8v7h-2v-7q-3-1-3-4Z" fill="#c2884a"/><rect x="13" y="19" width="8" height="5" rx="1" fill="#b91c1c"/>', '#fff7ed'),
    plane: S('<path d="M8 26l30-10q4-1 4 2-1 3-4 4L10 31Z" fill="#fff" stroke="#334155" stroke-width="1.6"/><path d="M22 21l-8-10h4l12 8ZM22 27l-2 10h4l6-12Z" fill="#2563eb"/>', '#e0f2fe'),
    mecca: S('<path d="M4 38l12-20 8 10 6-8 14 18Z" fill="#a8a29e"/><path d="M13 30a5 5 0 0 1 9 0Z" fill="#292524"/><circle cx="17" cy="30" r="9" fill="#fde047" opacity=".35"/><path d="M17 20v-6M10 24l-4-3M24 24l4-3" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>', '#fef9c3'),
    cave: S('<path d="M4 38l12-20 8 10 6-8 14 18Z" fill="#a8a29e"/><path d="M13 30a5 5 0 0 1 9 0Z" fill="#292524"/><path d="M17 20v-6M10 24l-4-3M24 24l4-3" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>', '#f5f5f4'),
    whisper: S('<circle cx="17" cy="20" r="6" fill="#fcd9b6"/><path d="M8 38c0-8 4-11 9-11s9 3 9 11Z" fill="#0f766e"/><path d="M28 16q5 3 0 8M32 13q8 7 0 14" stroke="#64748b" stroke-width="2" fill="none" stroke-linecap="round"/>', '#f0fdfa'),
    ship: S('<path d="M8 28h32l-5 9H13Z" fill="#92400e"/><path d="M24 8v20" stroke="#78350f" stroke-width="2"/><path d="M24 9l12 16H24Z" fill="#fff" stroke="#cbd5e1"/><path d="M4 40q5 3 10 0t10 0t10 0t10 0" stroke="#0ea5e9" stroke-width="2.2" fill="none"/>', '#e0f2fe'),
    scroll: S('<rect x="12" y="10" width="24" height="28" rx="2" fill="#fef3c7" stroke="#a16207" stroke-width="2"/><path d="M16 17h16M16 22h16M16 27h10" stroke="#a16207" stroke-width="1.8"/><circle cx="31" cy="32" r="4" fill="#dc2626"/>', '#fffbeb'),
    hijrat: S('<path d="M30 9a12 12 0 1 0 9 19a10 10 0 1 1-9-19Z" fill="#facc15"/><path d="M6 38q4-10 10-8 3-7 8-3l4-6 4 2-3 4q-1 6-5 8v7h-2v-6h-8v6h-2v-6q-5-1-6-4Z" fill="#c2884a"/>', '#1e1b4b'),
    bed: S('<rect x="6" y="24" width="36" height="9" rx="2" fill="#a16207"/><rect x="8" y="18" width="30" height="7" rx="3" fill="#16a34a"/><circle cx="12" cy="19" r="4" fill="#fcd9b6"/><path d="M6 33v5M42 33v5" stroke="#78350f" stroke-width="3"/><path d="M34 10a5 5 0 1 0 4 8 4 4 0 1 1-4-8Z" fill="#facc15"/>', '#eef2ff'),
    calendar: S('<rect x="9" y="11" width="30" height="27" rx="3" fill="#fff" stroke="#4338ca" stroke-width="2"/><rect x="9" y="11" width="30" height="8" fill="#4338ca"/><path d="M16 8v6M32 8v6" stroke="#312e81" stroke-width="2.4" stroke-linecap="round"/><text x="24" y="33" text-anchor="middle" font-size="11" font-weight="900" fill="#312e81" font-family="Vazirmatn,Tahoma">۰</text>', '#eef2ff'),
    mosque: S('<rect x="10" y="26" width="28" height="12" fill="#f8fafc" stroke="#94a3b8"/><path d="M16 26c0-11 16-11 16 0Z" fill="#16a34a"/><rect x="7" y="14" width="3" height="24" fill="#cbd5e1"/><rect x="38" y="14" width="3" height="24" fill="#cbd5e1"/><path d="M6 14h5l-2.5-4ZM37 14h5l-2.5-4Z" fill="#16a34a"/><path d="M22 38v-6a2 2 0 0 1 4 0v6Z" fill="#a16207"/>', '#f0fdf4'),
    madineh: S('<rect x="10" y="26" width="28" height="12" fill="#f8fafc" stroke="#94a3b8"/><path d="M16 26c0-11 16-11 16 0Z" fill="#16a34a"/><path d="M24 15v-5" stroke="#16a34a" stroke-width="2"/><circle cx="24" cy="9" r="1.6" fill="#facc15"/><rect x="7" y="14" width="3" height="24" fill="#cbd5e1"/><rect x="38" y="14" width="3" height="24" fill="#cbd5e1"/><path d="M6 14h5l-2.5-4ZM37 14h5l-2.5-4Z" fill="#16a34a"/>', '#dcfce7'),
    govern: S('<path d="M8 18L24 8l16 10Z" fill="#4338ca"/><rect x="10" y="18" width="28" height="3" fill="#312e81"/><g fill="#818cf8"><rect x="12" y="22" width="4" height="13"/><rect x="22" y="22" width="4" height="13"/><rect x="32" y="22" width="4" height="13"/></g><rect x="8" y="35" width="32" height="4" fill="#312e81"/>', '#eef2ff'),
    shield: S('<path d="M24 7l14 5v10c0 9-6 16-14 19-8-3-14-10-14-19V12Z" fill="#16a34a"/><path d="M24 12l9 3v7c0 6-4 11-9 13Z" fill="#22c55e"/>', '#f0fdf4'),
    home: S('<path d="M9 23L24 11l15 12" stroke="#a16207" stroke-width="3" fill="none" stroke-linejoin="round"/><rect x="13" y="22" width="22" height="16" fill="#e7d3a8" stroke="#a16207" stroke-width="2"/><rect x="21" y="28" width="6" height="10" fill="#92400e"/>', '#fffbeb'),
    heart: S('<path d="M24 38s-13-8-13-17a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 9-13 17-13 17Z" fill="#ec4899"/><path d="M16 20a4 4 0 0 1 5-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>', '#fdf2f8'),
    iraq: S('<path d="M10 8l12 2 12-2 4 10-2 10 4 8-6 4-10-2-10-8-6-8Z" fill="#bef264" stroke="#4d7c0f" stroke-width="1.6"/><path d="M14 10q6 12 12 16t8 12M26 10q-2 10 2 16" stroke="#0284c7" stroke-width="2.4" fill="none"/>', '#ecfccb'),
    river: S('<path d="M10 6q8 10 4 18t6 18M30 6q-4 10 2 16t-8 20" stroke="#0ea5e9" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M4 40h40" stroke="#bef264" stroke-width="4"/>', '#e0f2fe'),
    mountain: S('<path d="M4 38l12-20 8 10 6-8 14 18Z" fill="#a16207"/><path d="M16 18l4 6-4-1-3 2Z" fill="#fff"/>', '#fef3c7'),
    shrine: S(DOME_IC('#f59e0b', '#fde68a'), '#fffbeb'),
    najaf: S(DOME_IC('#f59e0b', '#fde68a'), '#ecfeff'),
    karbala: S('<g transform="translate(-8 4) scale(.75)">' + DOME_IC('#f59e0b', '#fde68a') + '</g><g transform="translate(20 4) scale(.75)">' + DOME_IC('#eab308', '#fef3c7') + '</g><path d="M14 40h20" stroke="#78350f" stroke-width="2" stroke-dasharray="2 2"/>', '#fef2f2'),
    oil: S('<path d="M14 40L24 8l10 32M17 30h14M15 36h18M19 20h10" stroke="#1f2937" stroke-width="2.6" fill="none"/><path d="M36 30q-5 6 0 8 5-2 0-8Z" fill="#111827"/>', '#f1f5f9'),
    iraqlife: S('<path d="M22 40q-2-14 2-26" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#16a34a"><path d="M24 14q-12-2-16 6q8-5 16-6Z"/><path d="M24 14q12-2 16 6q-8-5-16-6Z"/><path d="M24 14q-8-9-15-7q8 1 15 7Z"/><path d="M24 14q8-9 15-7q-8 1-15 7Z"/></g><g fill="#b45309"><circle cx="22" cy="18" r="2"/><circle cx="26" cy="18" r="2"/></g><circle cx="38" cy="36" r="5" fill="#f59e0b"/>', '#fefce8'),
    palm: S('<path d="M22 40q-2-14 2-26" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#16a34a"><path d="M24 14q-12-2-16 6q8-5 16-6Z"/><path d="M24 14q12-2 16 6q-8-5-16-6Z"/><path d="M24 14q-8-9-15-7q8 1 15 7Z"/><path d="M24 14q8-9 15-7q-8 1-15 7Z"/></g><g fill="#b45309"><circle cx="22" cy="18" r="2"/><circle cx="26" cy="18" r="2"/></g>', '#f7fee7'),
    sun: S('<circle cx="24" cy="24" r="9" fill="#f59e0b"/><g stroke="#f59e0b" stroke-width="3" stroke-linecap="round"><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l3 3M34 34l3 3M37 11l-3 3M14 34l-3 3"/></g>', '#fff7ed'),
    ruins: S('<path d="M6 38h36" stroke="#78350f" stroke-width="3"/><g fill="#d6b48c" stroke="#92400e" stroke-width="1.4"><rect x="10" y="16" width="6" height="22"/><rect x="21" y="22" width="6" height="16"/><rect x="32" y="12" width="6" height="26"/><path d="M8 16h10v-3H8ZM30 12h10V9H30Z"/></g>', '#fef3c7'),
    food: S('<ellipse cx="24" cy="30" rx="17" ry="7" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><path d="M11 28q13-14 26 0Z" fill="#fef3c7" stroke="#d6d3d1"/><g fill="#b45309"><circle cx="20" cy="24" r="2.6"/><circle cx="27" cy="23" r="2.4"/><circle cx="24" cy="20" r="2.2"/></g>', '#fff7ed'),
    crown: S('<path d="M10 32V16l8 7 6-11 6 11 8-7v16Z" fill="#facc15" stroke="#a16207" stroke-width="2"/><rect x="10" y="32" width="28" height="5" fill="#ca8a04"/>', '#fefce8'),
    spear: S('<path d="M12 40L34 10" stroke="#78350f" stroke-width="2.6"/><path d="M34 10l2-6-6 3Z" fill="#64748b"/><rect x="23" y="13" width="12" height="9" rx="1" fill="#15803d" transform="rotate(-53 29 17)"/>', '#f1f5f9'),
    sword: S('<path d="M14 34L34 12" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/><path d="M11 29l8 8M12 36l-3 3" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><path d="M28 18l4-1" stroke="#16a34a" stroke-width="2"/>', '#f8fafc'),
    walk: S('<circle cx="22" cy="10" r="4" fill="#334155"/><path d="M22 15l-4 12 6 4 2 10M20 20l-6 6M22 18l8 5M18 27l-6 12" stroke="#334155" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 14v26" stroke="#78350f" stroke-width="2"/><path d="M34 14l8 4-8 4Z" fill="#111827"/>', '#f1f5f9'),
    people: S('<circle cx="16" cy="18" r="5" fill="#f97316"/><circle cx="32" cy="18" r="5" fill="#0ea5e9"/><path d="M8 36c0-7 3-11 8-11s8 4 8 11ZM24 36c0-7 3-11 8-11s8 4 8 11Z" fill="#334155"/>', '#fff7ed'),
    flag: S('<path d="M14 40V8" stroke="#78350f" stroke-width="3"/><path d="M15 9h20l-5 7 5 7H15Z" fill="#16a34a"/>', '#f0fdf4')
  };
  function icon(id) { return ICONS[id] || ICONS.kaaba; }

  /* ───── مواد غذایی و کارت‌ها (برای مرتب‌کردن‌ها) ───── */
  const G = (inner) => `<svg class="sz-good" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${inner}</svg>`;
  const GOODS = {
    meat: G('<path d="M8 22c0-9 8-14 16-12s10 10 6 16-12 8-18 4-4-8-4-8Z" fill="#dc2626"/><path d="M13 21c2-5 7-7 12-5" stroke="#fecaca" stroke-width="2.4" fill="none"/><circle cx="29" cy="27" r="3" fill="#fff" stroke="#d6d3d1"/>'),
    rice: G('<path d="M6 22h28a14 12 0 0 1-28 0Z" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><g fill="#fff" stroke="#d6d3d1"><ellipse cx="14" cy="19" rx="2.4" ry="1.3"/><ellipse cx="20" cy="17" rx="2.4" ry="1.3"/><ellipse cx="26" cy="19" rx="2.4" ry="1.3"/><ellipse cx="17" cy="14" rx="2.4" ry="1.3"/><ellipse cx="23" cy="14" rx="2.4" ry="1.3"/></g>'),
    flour: G('<path d="M10 12h20l3 24H7Z" fill="#f5f5f4" stroke="#a8a29e" stroke-width="2"/><path d="M12 12q8-6 16 0" fill="#e7e5e4" stroke="#a8a29e" stroke-width="1.6"/><path d="M15 24h10M17 29h6" stroke="#a8a29e" stroke-width="1.8"/>'),
    oilc: G('<path d="M16 6h8v6l4 4v18a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V16l4-4Z" fill="#fde047" stroke="#a16207" stroke-width="2"/><rect x="15" y="20" width="10" height="8" rx="1" fill="#fff" opacity=".7"/>'),
    sugar: G('<rect x="8" y="16" width="12" height="12" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><rect x="20" y="20" width="12" height="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/><rect x="14" y="6" width="12" height="12" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/>'),
    date: G('<g fill="#92400e"><ellipse cx="14" cy="21" rx="5" ry="8"/><ellipse cx="25" cy="23" rx="5" ry="8" fill="#78350f"/></g><path d="M14 13q4-6 10-6" stroke="#65a30d" stroke-width="2" fill="none"/>'),
    sesame: G('<g fill="#fde68a" stroke="#b45309" stroke-width="1"><ellipse cx="13" cy="14" rx="3" ry="4.5" transform="rotate(-20 13 14)"/><ellipse cx="24" cy="12" rx="3" ry="4.5" transform="rotate(15 24 12)"/><ellipse cx="18" cy="23" rx="3" ry="4.5"/><ellipse cx="28" cy="25" rx="3" ry="4.5" transform="rotate(30 28 25)"/><ellipse cx="11" cy="28" rx="3" ry="4.5" transform="rotate(-35 11 28)"/></g>')
  };
  function good(id) { return GOODS[id] || ''; }

  /* ───── نمای قبله‌نما ───── */
  const DIRS = [
    { id: 'n', name: 'شمال', deg: 0 }, { id: 'ne', name: 'شمال شرقی', deg: 45 }, { id: 'e', name: 'شرق', deg: 90 }, { id: 'se', name: 'جنوب شرقی', deg: 135 },
    { id: 's', name: 'جنوب', deg: 180 }, { id: 'sw', name: 'جنوب غربی', deg: 225 }, { id: 'w', name: 'غرب', deg: 270 }, { id: 'nw', name: 'شمال غربی', deg: 315 }
  ];
  function qiblanama(deg, o = {}) {
    const ticks = DIRS.map((d) => { const a = (d.deg - 90) * Math.PI / 180; const r = d.id.length === 1 ? 70 : 72; return `<text class="sz-qn-dir ${d.id.length === 1 ? 'is-main' : ''}" x="${R2(Math.cos(a) * r)}" y="${R2(Math.sin(a) * r + 5)}" text-anchor="middle">${d.id.length === 1 ? d.name : ''}</text>`; }).join('');
    const marks = Array.from({ length: 36 }, (_, i) => { const a = i * 10 * Math.PI / 180; const r1 = i % 9 === 0 ? 50 : 54; return `<path d="M${R2(Math.cos(a) * r1)} ${R2(Math.sin(a) * r1)}L${R2(Math.cos(a) * 58)} ${R2(Math.sin(a) * 58)}"/>`; }).join('');
    return `<svg class="sz-svg sz-qn ${o.cls || ''}" viewBox="-100 -100 200 200" role="img" aria-label="${esc(o.label || 'قبله‌نما')}">
      <circle r="96" fill="#b7791f"/><circle r="90" fill="#d4a017"/><circle r="84" fill="#fefce8" stroke="#a16207" stroke-width="2"/>
      <g class="sz-qn-marks" stroke="#a16207" stroke-width="1.6">${marks}</g>${ticks}
      <g transform="translate(-38 46)">${'<path d="M-9 -5l9-4 9 4v11l-9 4-9-4Z" fill="#111827"/><path d="M-9 -2l9 4 9-4" stroke="#eab308" stroke-width="2" fill="none"/>'}</g>
      <g class="sz-qn-needle" style="transform:rotate(${deg}deg)"><path d="M0 -62L8 0 0 10-8 0Z" fill="#b91c1c"/><path d="M0 62L8 0 0 -10-8 0Z" fill="#334155"/></g>
      <circle r="7" fill="#78350f"/><circle r="3" fill="#fde68a"/>
    </svg>`;
  }

  /* ───── تصویرهای کوچک سؤال (بازی) ───── */
  const V = {
    arabia(o = {}) {
      let extra = '';
      if (o.pin) { const c = CITIES[o.pin]; const [x, y] = P('arabia', c.lat, c.lon); extra += `<g class="sz-qpin" transform="translate(${x} ${y})"><circle r="24" class="sz-qpin-ring"/><circle r="7" fill="#e11d48" stroke="#fff" stroke-width="2.4"/></g>`; }
      if (o.ring) { const [x, y] = P('arabia', o.ring[0], o.ring[1]); extra += `<circle class="sz-qring" cx="${x}" cy="${y}" r="30"/>`; }
      return `<div class="ar-visual sz-qmap">${arabiaMap({ label: o.label || 'نقشهٔ شبه‌جزیرهٔ عربستان و ایران', cities: o.cities || [], labels: o.labels, hl: o.hl, qibla: o.qibla, caravan: o.caravan, hijra: o.hijra, habasha: o.habasha, flight: o.flight, kaaba: o.kaaba, seas: o.seas, cls: 'is-q', extra })}</div>`;
    },
    iraq(o = {}) {
      let extra = '';
      if (o.pin) { const c = CITIES[o.pin]; const [x, y] = P('iraq', ...(c.show || [c.lat, c.lon])); extra += `<g class="sz-qpin" transform="translate(${x} ${y})"><circle r="24" class="sz-qpin-ring"/><circle r="7" fill="#e11d48" stroke="#fff" stroke-width="2.4"/></g>`; }
      return `<div class="ar-visual sz-qmap">${iraqMap({ label: o.label || 'نقشهٔ عراق', rivers: o.rivers ?? (o.river ? [o.river] : 'faint'), hlRiver: o.river, hills: o.hills, cities: o.cities || [], labels: o.labels, hlLand: o.land, oil: o.oil, cls: 'is-q', extra })}</div>`;
    },
    big(iconId, caption) {
      return `<div class="ar-visual sz-qbig"><span class="sz-qbig-ic">${icon(iconId)}</span>${caption ? `<b>${esc(caption)}</b>` : ''}</div>`;
    },
    qn(deg, label) { return `<div class="ar-visual sz-qqn">${qiblanama(deg, { label })}</div>`; },
    line(items, hl) {
      /* محور زمان کوچک: [[سال، برچسب]] — hl = سال پرسیده‌شده (با «؟») */
      const W = 640, x0 = 40, x1 = 600, max = 70;
      const X = (y) => R2(x1 - (x1 - x0) * (y / max));
      const ticks = [0, 10, 20, 30, 40, 50, 60, 70].map((y) => `<g class="sz-tl-tick"><path d="M${X(y)} 92v12"/><text x="${X(y)}" y="124" text-anchor="middle">${fa(y)}</text></g>`).join('');
      const pts = items.map(([y, t], i) => `<g class="sz-tl-pt ${y === hl ? 'is-q' : ''}" transform="translate(${X(y)} 98)"><circle r="8"/><text y="${i % 2 ? 46 : -20}" text-anchor="middle">${esc(y === hl ? '؟' : t)}</text></g>`).join('');
      return `<div class="ar-visual"><svg class="sz-svg sz-tl-mini" viewBox="0 0 ${W} 160" role="img" aria-label="محور زمان هجری"><rect width="${W}" height="160" rx="16" fill="#eef2ff"/><path d="M${x0 - 10} 98H${x1 + 10}" stroke="#4338ca" stroke-width="4" stroke-linecap="round"/>${ticks}${pts}<text x="${W / 2}" y="152" text-anchor="middle" class="sz-tl-unit">سال هجری</text></svg></div>`;
    }
  };

  root.SafarArt = { fa, esc, uid, R2, P, smooth, arc, MAP, CITIES, RIVERS, LABELS, SEAS, SIDES, DIRS, arabiaMap, iraqMap, qiblaArrow, kaaba, shrine, mosque, palm, person, plane, bus, camel, kaabaMini, icon, ICONS, good, GOODS, qiblanama, V };
})(window);
