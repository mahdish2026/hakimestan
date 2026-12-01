/* ایران‌گرد کوچک — کتابخانهٔ تصویرها (SVG): نقشهٔ ایران و همسایگان، رودها، شهرها، نمادها و تصویرهای سؤال
   همه با SVG ساخته می‌شوند (بدون ایموجی) تا در همهٔ دستگاه‌ها یکسان و زیبا دیده شوند. */
(function (root) {
  'use strict';

  const MAP = root.IranGardMap;
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g, '٫');
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uidN = 0;
  const uid = (p) => 'ig' + (p || '') + (++uidN);
  const R2 = (v) => Math.round(v * 10) / 10;

  /* تصویر مرکاتور: طول و عرض جغرافیایی ← نقطهٔ نقشه */
  function P(frame, lat, lon) {
    const f = MAP[frame] || MAP.iran;
    const x = f.proj.tx + f.proj.k * lon * Math.PI / 180;
    const y = f.proj.ty - f.proj.k * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
    return [R2(x), R2(y)];
  }
  const line = (frame, pts) => pts.map(([la, lo], i) => { const [x, y] = P(frame, la, lo); return (i ? 'L' : 'M') + x + ' ' + y; }).join('');
  /* خط نرم (منحنی کاتمول‌رام) برای رودها و رشته‌کوه‌ها */
  function smooth(frame, pts) {
    const p = pts.map(([la, lo]) => P(frame, la, lo));
    if (p.length < 3) return line(frame, pts);
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [R2(p1[0] + (p2[0] - p0[0]) / 6), R2(p1[1] + (p2[1] - p0[1]) / 6)];
      const c2 = [R2(p2[0] - (p3[0] - p1[0]) / 6), R2(p2[1] - (p3[1] - p1[1]) / 6)];
      d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }

  /* ───── شهرها (طول و عرض واقعی) ───── */
  const CITIES = {
    tehran: [35.69, 51.39, 'تهران'], karaj: [35.84, 50.94, 'کرج'], qom: [34.64, 50.88, 'قم'], tabriz: [38.08, 46.29, 'تبریز'],
    mashhad: [36.3, 59.6, 'مشهد'], isfahan: [32.65, 51.67, 'اصفهان'], shiraz: [29.59, 52.58, 'شیراز'], ahvaz: [31.32, 48.67, 'اهواز'],
    rasht: [37.28, 49.58, 'رشت'], arak: [34.09, 49.69, 'اراک'], yazd: [31.9, 54.37, 'یزد'], bafq: [31.6, 55.4, 'بافق'],
    kerman: [30.28, 57.08, 'کرمان'], sarcheshmeh: [29.95, 55.87, 'سرچشمه'], bandarabbas: [27.18, 56.27, 'بندرعباس'],
    chabahar: [25.29, 60.64, 'چابهار'], bushehr: [28.97, 50.84, 'بوشهر'], bandarimam: [30.43, 49.08, 'بندر امام خمینی'],
    mobarakeh: [32.35, 51.5, 'مبارکه'], kermanshah: [34.31, 47.07, 'کرمانشاه'], zahedan: [29.5, 60.86, 'زاهدان'],
    urmia: [37.55, 45.07, 'ارومیه'], sari: [36.56, 53.06, 'ساری'], gorgan: [36.84, 54.43, 'گرگان'], assaluyeh: [27.48, 52.6, 'عسلویه'],
    chadormalu: [32.35, 55.5, 'چادرملو'], hamedan: [34.8, 48.5, 'همدان'], zanjan: [36.67, 48.48, 'زنجان'], amol: [36.47, 52.35, 'آمل'],
    manjil: [36.74, 49.4, 'منجیل'], sanandaj: [35.31, 47.0, 'سنندج'], bojnord: [37.47, 57.33, 'بجنورد'], semnan: [35.58, 53.39, 'سمنان']
  };

  /* ───── رودها (مسیر تقریبی از روی نقشهٔ کتاب) ───── */
  const RIVERS = {
    karun: { name: 'کارون', to: 'gulf', from: 'زاگرس', via: 'اهواز', pts: [[32.45, 50.1], [32.1, 49.95], [31.85, 49.55], [32.2, 49.25], [32.05, 48.86], [31.6, 48.8], [31.32, 48.68], [30.9, 48.45], [30.43, 48.18], [29.95, 48.62]] },
    zayandeh: { name: 'زاینده‌رود', to: 'gavkhuni', from: 'زاگرس', via: 'اصفهان', pts: [[32.6, 50.05], [32.75, 50.6], [32.62, 51.1], [32.65, 51.67], [32.45, 52.25], [32.25, 52.8]] },
    sefidrud: { name: 'سفیدرود', to: 'caspian', from: 'کوه‌های کردستان (قزل‌اوزن)', via: 'منجیل و رشت', pts: [[35.9, 47.6], [36.35, 47.95], [36.75, 48.35], [37.0, 48.85], [36.74, 49.4], [37.1, 49.68], [37.45, 49.95]] },
    shahrud: { name: 'شاهرود', to: 'sefid', from: 'البرز', minor: true, pts: [[36.3, 50.75], [36.45, 50.15], [36.74, 49.4]] },
    aras: { name: 'ارس', to: 'caspian', from: 'کوه‌های ترکیه و ارمنستان', via: 'مرز ایران و جمهوری آذربایجان', pts: [[39.75, 44.55], [39.35, 45.05], [38.95, 45.63], [38.86, 46.3], [38.92, 46.95], [39.3, 47.6], [39.65, 48.05], [39.85, 48.6], [39.55, 49.05], [39.3, 49.35]] },
    atrak: { name: 'اترک', to: 'caspian', from: 'کوه‌های خراسان', via: 'مرز ایران و ترکمنستان', pts: [[37.15, 58.9], [37.55, 57.75], [37.7, 56.6], [37.5, 55.6], [37.32, 54.8], [37.45, 53.98]] },
    haraz: { name: 'هراز', to: 'caspian', from: 'البرز (کنار دماوند)', via: 'آمل', minor: true, pts: [[35.85, 52.1], [36.15, 52.25], [36.47, 52.35], [36.65, 52.45]] },
    zarrineh: { name: 'زرینه‌رود', to: 'urmia', from: 'کوه‌های کردستان', via: 'میاندوآب', pts: [[36.0, 46.65], [36.45, 46.45], [36.85, 46.15], [37.15, 45.85], [37.35, 45.6]] },
    karaj: { name: 'رود کرج', to: 'tehran', from: 'البرز', via: 'کرج', minor: true, pts: [[36.05, 51.05], [35.85, 50.98], [35.55, 50.95], [35.25, 51.0]] },
    jajrud: { name: 'جاجرود', to: 'tehran', from: 'البرز', via: 'شرق تهران', minor: true, pts: [[35.95, 51.6], [35.7, 51.66], [35.4, 51.75], [35.1, 51.9]] }
  };
  const DEST = {
    caspian: 'دریای خزر', gulf: 'خلیج فارس', gavkhuni: 'تالاب گاوخونی', urmia: 'دریاچهٔ ارومیه', sefid: 'سفیدرود (در منجیل)', tehran: 'دشت‌های جنوب تهران'
  };
  const DEST_AT = { caspian: [38.4, 51.3], gulf: [27.6, 51.0], gavkhuni: [32.22, 52.92], urmia: [37.75, 45.42], oman: [25.0, 59.2] };

  const LAKES = [
    { id: 'urmia', name: 'دریاچهٔ ارومیه', lat: 37.75, lon: 45.42, rx: 13, ry: 30, rot: -8 },
    { id: 'gavkhuni', name: 'تالاب گاوخونی', lat: 32.22, lon: 52.92, rx: 7, ry: 5, rot: 0 },
    { id: 'namak', name: 'دریاچهٔ نمک', lat: 34.78, lon: 51.85, rx: 12, ry: 7, rot: -15, salt: true },
    { id: 'hamun', name: 'دریاچهٔ هامون', lat: 31.1, lon: 61.4, rx: 11, ry: 9, rot: 0 }
  ];
  const MOUNTAINS = {
    alborz: { name: 'رشته‌کوه البرز', pts: [[38.3, 48.4], [37.0, 49.1], [36.55, 50.3], [36.0, 51.6], [35.95, 52.4], [36.35, 54.0], [36.9, 55.6], [37.3, 56.9]] },
    zagros: { name: 'رشته‌کوه زاگرس', pts: [[37.2, 45.0], [35.8, 46.2], [34.2, 47.4], [32.9, 48.7], [31.6, 50.2], [30.3, 51.6], [29.0, 53.0], [27.9, 55.0], [27.3, 56.6]] }
  };
  const DESERTS = [
    { id: 'kavir', name: 'دشت کویر', lat: 34.6, lon: 54.6, rx: 120, ry: 55 },
    { id: 'lut', name: 'دشت لوت', lat: 30.6, lon: 58.6, rx: 70, ry: 95 }
  ];

  /* ───── نقشهٔ ایران ───── */
  function mountainsSvg(frame) {
    return Object.entries(MOUNTAINS).map(([k, m]) => {
      const pts = m.pts.map(([la, lo]) => P(frame, la, lo));
      let tri = '';
      for (let i = 0; i < pts.length - 1; i++) {
        for (let t = 0.2; t < 1; t += 0.4) {
          const x = R2(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t), y = R2(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t);
          tri += `<path d="M${x - 9} ${y + 6}L${x} ${y - 9}L${x + 9} ${y + 6}Z"/>`;
        }
      }
      return `<g class="ig-mount" data-mount="${k}"><path class="ig-ridge" d="${smooth(frame, m.pts)}"/><g class="ig-peaks">${tri}</g></g>`;
    }).join('');
  }
  function lakesSvg(frame) {
    return LAKES.map((l) => { const [x, y] = P(frame, l.lat, l.lon); return `<ellipse class="ig-lake ${l.salt ? 'is-salt' : ''}" data-lake="${l.id}" cx="${x}" cy="${y}" rx="${l.rx}" ry="${l.ry}" transform="rotate(${l.rot} ${x} ${y})"/>`; }).join('');
  }
  function riversSvg(frame, opts = {}) {
    return Object.entries(RIVERS).filter(([k, r]) => (opts.only ? opts.only.includes(k) : !r.minor || opts.minor)).map(([k, r]) => {
      const d = smooth(frame, r.pts);
      return `<g class="ig-river" data-river="${k}"${opts.interactive ? ` tabindex="0" role="button" aria-label="رود ${r.name}"` : ''}>
        <path class="ig-river-hit" d="${d}"/><path class="ig-river-bed" d="${d}"/><path class="ig-river-flow" d="${d}"/></g>`;
    }).join('');
  }
  function cityDot(frame, id, opts = {}) {
    const c = CITIES[id]; if (!c) return '';
    const [x, y] = P(frame, c[0], c[1]);
    const cap = id === 'tehran';
    const lx = opts.dx ?? 0, ly = opts.dy ?? -12;
    return `<g class="ig-city ${cap ? 'is-capital' : ''}" data-city="${id}" transform="translate(${x} ${y})">
      ${cap ? '<rect x="-7" y="-7" width="14" height="14" rx="2" transform="rotate(45)"/>' : '<circle r="5.5"/>'}
      ${opts.noLabel ? '' : `<text x="${lx}" y="${ly}" text-anchor="middle">${esc(opts.label || c[2])}</text>`}</g>`;
  }
  const SEAS = { iran: [['دریای خزر', 38.75, 51.2], ['خلیج فارس', 27.25, 51.6], ['دریای عمان', 24.95, 59.0]], region: [['دریای خزر', 40.9, 51.25], ['خلیج فارس', 27.0, 51.3], ['دریای عمان', 24.0, 61.0], ['دریای سیاه', 43.0, 35.0], ['مدیترانه', 34.4, 33.6], ['دریای سرخ', 23.5, 37.4], ['اقیانوس هند', 23.0, 66.0]] };

  /* نقشهٔ بزرگ ایران: opts { label, interactive, rivers, minor, mountains, deserts, lakes, cities:[ids], seas, extra, under, cls, view } */
  function iranMap(opts = {}) {
    const f = MAP.iran;
    const g = uid('m');
    const vb = opts.view || `0 0 ${f.W} ${f.H}`;
    const others = Object.entries(f.land).filter(([k]) => k !== 'iran').map(([k, d]) => `<path class="ig-land" data-land="${k}" d="${d}"/>`).join('');
    return `<svg class="ig-svg ig-map ${opts.cls || ''}" viewBox="${vb}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ ایران')}">
      <defs>
        <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9fb"/><stop offset="1" stop-color="#7cc7ef"/></linearGradient>
        <linearGradient id="${g}i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#fcd98a"/></linearGradient>
        <clipPath id="${g}c"><path d="${f.land.iran}"/></clipPath>
        <filter id="${g}f" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0b3b5c" flood-opacity=".28"/></filter>
      </defs>
      <rect class="ig-sea" width="${f.W}" height="${f.H}" fill="url(#${g}s)"/>
      <g class="ig-waves" aria-hidden="true">${[90, 230, 380, 520, 640].map((y, i) => `<path d="M${-40 + (i % 2) * 30} ${y}q20 -8 40 0t40 0t40 0" style="animation-delay:${i * 0.7}s"/>`).join('')}</g>
      <g class="ig-others">${others}</g>
      <path class="ig-iran" d="${f.land.iran}" fill="url(#${g}i)" filter="url(#${g}f)"/>
      <g clip-path="url(#${g}c)" class="ig-inside">${opts.under || ''}
        ${opts.deserts ? DESERTS.map((d) => { const [x, y] = P('iran', d.lat, d.lon); return `<ellipse class="ig-desert" cx="${x}" cy="${y}" rx="${d.rx}" ry="${d.ry}"/>`; }).join('') : ''}
      </g>
      <path class="ig-iran-line" d="${f.land.iran}"/>
      ${opts.mountains ? mountainsSvg('iran') : ''}
      ${opts.lakes !== false ? lakesSvg('iran') : ''}
      ${opts.rivers ? `<g class="ig-rivers ${opts.rivers === 'faint' ? 'is-faint' : ''}">${riversSvg('iran', { minor: opts.minor, only: opts.only, interactive: opts.interactive && opts.rivers !== 'faint' })}</g>` : ''}
      ${opts.seas !== false ? `<g class="ig-sea-labels" aria-hidden="true">${SEAS.iran.map(([t, la, lo]) => { const [x, y] = P('iran', la, lo); return `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`; }).join('')}</g>` : ''}
      ${(opts.cities || []).map((c) => (Array.isArray(c) ? cityDot('iran', c[0], c[1]) : cityDot('iran', c))).join('')}
      ${opts.extra || ''}
    </svg>`;
  }

  /* نقشهٔ ایران و همسایگان: opts { label, interactive, hl:[ids], labels:{id:text}, extra, cls } */
  const NB_IDS = ['turkmenistan', 'azerbaijan', 'armenia', 'turkey', 'iraq', 'afghanistan', 'pakistan'];
  const NB_LABEL_AT = { turkmenistan: [39.2, 59.2], azerbaijan: [42.3, 47.9], armenia: [42.0, 43.2], turkey: [39.0, 35.5], iraq: [33.0, 43.6], afghanistan: [33.8, 66.0], pakistan: [29.0, 68.6], iran: [32.6, 54.2] };
  const NB_COLORS = { turkmenistan: '#86efac', azerbaijan: '#93c5fd', armenia: '#fca5a5', turkey: '#c4b5fd', iraq: '#fdba74', afghanistan: '#d6b48c', pakistan: '#f9a8d4' };
  function regionMap(opts = {}) {
    const f = MAP.region;
    const g = uid('r');
    const hl = new Set(opts.hl || []);
    const lands = Object.entries(f.land).filter(([k]) => k !== 'iran').map(([k, d]) => {
      const nb = NB_IDS.includes(k);
      const on = hl.has(k) || opts.allColor;
      return `<path class="ig-land ${nb ? 'ig-nb' : ''} ${on ? 'is-on' : ''}" data-land="${k}" d="${d}"${nb && on ? ` style="--nb:${NB_COLORS[k]}"` : ''}${nb && opts.interactive ? ` data-nb="${k}" tabindex="0" role="button" aria-label="کشور همسایه"` : ''}/>`;
    }).join('');
    return `<svg class="ig-svg ig-region ${opts.cls || ''}" viewBox="0 0 ${f.W} ${f.H}" role="${opts.interactive ? 'group' : 'img'}" aria-label="${esc(opts.label || 'نقشهٔ ایران و کشورهای همسایه')}">
      <defs>
        <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9fb"/><stop offset="1" stop-color="#7cc7ef"/></linearGradient>
        <linearGradient id="${g}i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#fcd34d"/></linearGradient>
        <filter id="${g}f" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0b3b5c" flood-opacity=".3"/></filter>
      </defs>
      <rect class="ig-sea" width="${f.W}" height="${f.H}" fill="url(#${g}s)"/>
      <g class="ig-others">${lands}</g>
      <path class="ig-iran" d="${f.land.iran}" fill="url(#${g}i)" filter="url(#${g}f)"/>
      <g class="ig-sea-labels" aria-hidden="true">${SEAS.region.map(([t, la, lo]) => { const [x, y] = P('region', la, lo); return `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`; }).join('')}</g>
      ${(() => { const [x, y] = P('region', NB_LABEL_AT.iran[0], NB_LABEL_AT.iran[1]); return `<text class="ig-iran-name" x="${x}" y="${y}" text-anchor="middle">ایران</text>`; })()}
      <g class="ig-nb-labels">${Object.entries(opts.labels || {}).map(([k, t]) => nbLabel(k, t)).join('')}</g>
      ${opts.extra || ''}
    </svg>`;
  }
  const NB_LEAD = { azerbaijan: [40.35, 47.7], armenia: [40.15, 45.0] };
  function nbLabel(k, t, cls) {
    const [x, y] = P('region', NB_LABEL_AT[k][0], NB_LABEL_AT[k][1]);
    const w = Math.max(56, String(t).length * 9 + 18);
    const lead = NB_LEAD[k] ? (() => { const [lx, ly] = P('region', NB_LEAD[k][0], NB_LEAD[k][1]); return `<path class="ig-lead" d="M${x} ${y + 10}L${lx} ${ly}"/><circle class="ig-lead-dot" cx="${lx}" cy="${ly}" r="3.5"/>`; })() : '';
    return `${lead}<g class="ig-tag ${cls || ''}" transform="translate(${x} ${y})"><rect x="${R2(-w / 2)}" y="-13" width="${R2(w)}" height="25" rx="12.5"/><text y="5" text-anchor="middle">${esc(t)}</text></g>`;
  }

  /* ───── نمادها (۴۸×۴۸) ───── */
  const S = (inner, bg) => `<svg class="ak-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${bg ? `<circle cx="24" cy="24" r="23" fill="${bg}"/>` : ''}${inner}</svg>`;
  const person = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-9" r="4.2" fill="${c}"/><path d="M-5.5 8v-8a5.5 5.5 0 0 1 11 0v8Z" fill="${c}"/></g>`;
  const ICONS = {
    population: S(`${person(15, 28, '#f97316')}${person(33, 28, '#0ea5e9')}${person(24, 33, '#e11d48', 0.75)}<path d="M8 40h32" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>`, '#fff7ed'),
    spread: S(`<path d="M9 14l10-4 10 4 10-4v24l-10 4-10-4-10 4Z" fill="#fde68a" stroke="#b45309" stroke-width="2"/><g fill="#dc2626"><circle cx="15" cy="20" r="2.4"/><circle cx="19" cy="24" r="1.8"/><circle cx="31" cy="18" r="2.6"/><circle cx="27" cy="27" r="1.6"/><circle cx="34" cy="29" r="1.3"/></g>`, '#ecfeff'),
    river: S(`<path d="M10 30l9-16 6 9 4-6 9 13Z" fill="#a8a29e"/><path d="M19 14l3 5-3 2-2-3Z" fill="#fff"/><path d="M22 23c2 5-6 7-3 12s10 3 12 7" fill="none" stroke="#0ea5e9" stroke-width="3.4" stroke-linecap="round"/>`, '#e0f2fe'),
    watermap: S(`<path d="M24 7c7 9 11 15 11 21a11 11 0 0 1-22 0c0-6 4-12 11-21Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><path d="M19 29a5 5 0 0 0 5 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`, '#f0f9ff'),
    factory: S(`<path d="M7 40V22l9 6v-6l9 6v-6l9 6V12h6v28Z" fill="#64748b"/><rect x="11" y="32" width="5" height="5" fill="#fde047"/><rect x="21" y="32" width="5" height="5" fill="#fde047"/><circle cx="37" cy="8" r="3" fill="#cbd5e1"/><circle cx="41" cy="4" r="2" fill="#e2e8f0"/>`, '#f1f5f9'),
    industry: S(`<circle cx="24" cy="24" r="10" fill="none" stroke="#475569" stroke-width="5" stroke-dasharray="5 3.2"/><circle cx="24" cy="24" r="6" fill="#f59e0b"/><circle cx="24" cy="24" r="2.4" fill="#fff"/>`, '#fef3c7'),
    roads: S(`<path d="M18 42l4-36h4l4 36Z" fill="#475569"/><path d="M24 10v5M24 20v5M24 30v5" stroke="#fde047" stroke-width="2.2"/><rect x="29" y="22" width="13" height="8" rx="2" fill="#16a34a"/><circle cx="32" cy="31" r="2" fill="#111827"/><circle cx="39" cy="31" r="2" fill="#111827"/>`, '#f0fdf4'),
    transport: S(`<path d="M8 30h32l-5 8H13Z" fill="#1d4ed8"/><rect x="16" y="20" width="9" height="10" fill="#f97316"/><rect x="26" y="23" width="8" height="7" fill="#22c55e"/><path d="M6 40q6 3 12 0t12 0t12 0" stroke="#0ea5e9" stroke-width="2.2" fill="none"/><path d="M30 10l10-3-3 4 6 2-6 1 1 4-4-3-5 3 2-5Z" fill="#64748b"/>`, '#eff6ff'),
    govern: S(`<path d="M8 18L24 8l16 10Z" fill="#0f766e"/><rect x="10" y="18" width="28" height="3" fill="#115e59"/><g fill="#14b8a6"><rect x="12" y="22" width="4" height="13"/><rect x="22" y="22" width="4" height="13"/><rect x="32" y="22" width="4" height="13"/></g><rect x="8" y="35" width="32" height="4" fill="#115e59"/>`, '#f0fdfa'),
    neighbors: S(`<path d="M14 14h20v20H14Z" fill="#fcd34d" stroke="#92400e" stroke-width="2"/><path d="M4 10h10v8H4ZM34 8h10v10H34ZM4 30h10v10H4ZM34 32h10v8H34Z" fill="#a7f3d0" stroke="#047857" stroke-width="1.6"/>`, '#fefce8'),
    baby: S(`<circle cx="24" cy="20" r="9" fill="#fecdd3"/><circle cx="21" cy="19" r="1.3" fill="#334155"/><circle cx="27" cy="19" r="1.3" fill="#334155"/><path d="M21 23q3 2 6 0" stroke="#334155" stroke-width="1.4" fill="none"/><path d="M12 40c1-8 6-11 12-11s11 3 12 11Z" fill="#f9a8d4"/>`, '#fdf2f8'),
    chart: S(`<g fill="#f59e0b"><rect x="9" y="30" width="6" height="10" rx="1"/><rect x="17" y="24" width="6" height="16" rx="1"/><rect x="25" y="17" width="6" height="23" rx="1"/><rect x="33" y="9" width="6" height="31" rx="1"/></g><path d="M7 41h34" stroke="#334155" stroke-width="2"/>`, '#fffbeb'),
    man: S(`${person(24, 27, '#1e293b', 1.4)}`, '#fde68a'),
    team: S(`${person(14, 28, '#16a34a')}${person(24, 25, '#2563eb', 1.1)}${person(34, 28, '#db2777')}`, '#f0fdf4'),
    city: S(`<rect x="8" y="20" width="9" height="20" fill="#60a5fa"/><rect x="19" y="10" width="10" height="30" fill="#3b82f6"/><rect x="31" y="16" width="9" height="24" fill="#93c5fd"/><g fill="#fef08a"><rect x="21" y="14" width="2.5" height="2.5"/><rect x="25" y="14" width="2.5" height="2.5"/><rect x="21" y="20" width="2.5" height="2.5"/><rect x="25" y="26" width="2.5" height="2.5"/><rect x="10" y="25" width="2.5" height="2.5"/><rect x="33" y="22" width="2.5" height="2.5"/></g>`, '#eff6ff'),
    rain: S(`<path d="M14 24a7 7 0 0 1 2-13 9 9 0 0 1 17 2 6 6 0 0 1 1 11Z" fill="#94a3b8"/><g stroke="#0ea5e9" stroke-width="2.4" stroke-linecap="round"><path d="M16 30l-2 5M24 30l-2 5M32 30l-2 5M20 37l-2 4M28 37l-2 4"/></g>`, '#f0f9ff'),
    mount: S(`<path d="M4 40l14-24 8 12 6-8 12 20Z" fill="#a16207"/><path d="M18 16l4 7-4-2-3 3Z" fill="#fff"/><path d="M4 40h40" stroke="#65a30d" stroke-width="4"/>`, '#fefce8'),
    desert: S(`<circle cx="34" cy="13" r="6" fill="#fbbf24"/><path d="M4 36q10-10 20-2t20-4v12H4Z" fill="#fcd34d"/><path d="M14 36v-12M14 28l-4-3M14 26l4-3" stroke="#65a30d" stroke-width="2.4" stroke-linecap="round"/>`, '#fff7ed'),
    snow: S(`<path d="M6 40l15-26 8 11 5-6 10 21Z" fill="#94a3b8"/><path d="M21 14l5 7-3-1-3 3-3-2Z" fill="#fff"/><g stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"><path d="M36 6v8M32 10h8M33 7l6 6M39 7l-6 6"/></g>`, '#f0f9ff'),
    well: S(`<rect x="12" y="22" width="24" height="16" rx="2" fill="#a8a29e"/><rect x="15" y="26" width="18" height="2" fill="#78716c"/><path d="M12 22V10h24v12M10 10h28" stroke="#78350f" stroke-width="3" fill="none"/><path d="M24 10v10" stroke="#475569" stroke-width="1.5"/><rect x="21" y="18" width="6" height="5" fill="#0ea5e9"/>`, '#f5f5f4'),
    qanat: S(`<path d="M4 16h40v28H4Z" fill="#d6b48c"/><path d="M10 16v14M22 16v18M34 16v22" stroke="#78350f" stroke-width="2.6"/><path d="M8 30l36 10" stroke="#0ea5e9" stroke-width="3.4" stroke-linecap="round"/><path d="M4 16h40" stroke="#65a30d" stroke-width="3"/>`, '#fefce8'),
    shield: S(`<path d="M24 6l15 6v10c0 10-7 17-15 20-8-3-15-10-15-20V12Z" fill="#22c55e"/><path d="M17 24l5 5 9-10" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>`, '#f0fdf4'),
    sun: S(`<circle cx="24" cy="24" r="8" fill="#f59e0b"/><g stroke="#f59e0b" stroke-width="3" stroke-linecap="round"><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/></g>`, '#fffbeb'),
    drop: S(`<path d="M8 30h32" stroke="#16a34a" stroke-width="3"/><path d="M14 30V20M24 30V18M34 30V20" stroke="#15803d" stroke-width="2.4"/><path d="M14 20q-5-2-5-7 5 1 5 7ZM24 18q5-3 5-8-5 1-5 8ZM34 20q-5-2-5-7 5 1 5 7Z" fill="#4ade80"/><path d="M4 36h40" stroke="#334155" stroke-width="2.4"/><g fill="#0ea5e9"><path d="M14 38q-2 3 0 4 2-1 0-4ZM24 38q-2 3 0 4 2-1 0-4ZM34 38q-2 3 0 4 2-1 0-4Z"/></g>`, '#f0fdf4'),
    tree: S(`<rect x="22" y="26" width="4" height="14" fill="#92400e"/><circle cx="24" cy="20" r="11" fill="#22c55e"/><g fill="#fff"><circle cx="19" cy="17" r="2.2"/><circle cx="28" cy="21" r="2.2"/><circle cx="23" cy="25" r="2"/></g>`, '#f0fdf4'),
    coins: S(`<ellipse cx="24" cy="34" rx="12" ry="4" fill="#d97706"/><rect x="12" y="24" width="24" height="10" fill="#f59e0b"/><ellipse cx="24" cy="24" rx="12" ry="4" fill="#fcd34d"/><ellipse cx="24" cy="16" rx="9" ry="3" fill="#fde68a" stroke="#d97706" stroke-width="1.5"/>`, '#fffbeb'),
    worker: S(`<path d="M15 18a9 9 0 0 1 18 0Z" fill="#facc15" stroke="#a16207" stroke-width="1.5"/><circle cx="24" cy="22" r="6" fill="#fcd9b6"/><path d="M12 42c1-9 6-12 12-12s11 3 12 12Z" fill="#2563eb"/><path d="M20 31l4 6 4-6" fill="#f97316"/>`, '#eff6ff'),
    steel: S(`<path d="M6 40V20h8V10h6v10h8l6-6h8v26Z" fill="#7f1d1d"/><path d="M28 30q4-8 10-4" stroke="#f97316" stroke-width="3.4" fill="none"/><circle cx="38" cy="28" r="3" fill="#fde047"/>`, '#fef2f2'),
    gear: ICONS_GEAR(),
    flask: S(`<path d="M19 8h10M21 8v10L11 38a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4L27 18V8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.4"/><path d="M15 32h18l3 6H12Z" fill="#a855f7"/><circle cx="21" cy="28" r="2" fill="#c084fc"/>`, '#faf5ff'),
    mine: S(`<path d="M4 40c6-14 12-20 20-20s14 6 20 20Z" fill="#78716c"/><path d="M18 40a6 6 0 0 1 12 0Z" fill="#1c1917"/><path d="M12 10l14 14M24 8l-4 8 8-2Z" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="30" r="2.6" fill="#f97316"/>`, '#fafaf9'),
    truck: S(`<rect x="4" y="16" width="24" height="16" rx="2" fill="#16a34a"/><path d="M28 21h8l6 6v5H28Z" fill="#22c55e"/><rect x="31" y="23" width="5" height="4" fill="#bae6fd"/><circle cx="12" cy="34" r="4" fill="#111827"/><circle cx="34" cy="34" r="4" fill="#111827"/>`, '#f0fdf4'),
    bus: S(`<rect x="6" y="12" width="36" height="22" rx="4" fill="#ef4444"/><g fill="#bae6fd"><rect x="9" y="15" width="7" height="7"/><rect x="18" y="15" width="7" height="7"/><rect x="27" y="15" width="7" height="7"/></g><circle cx="14" cy="35" r="4" fill="#111827"/><circle cx="34" cy="35" r="4" fill="#111827"/>`, '#fef2f2'),
    road: S(`<path d="M14 44l6-40h8l6 40Z" fill="#475569"/><path d="M24 8v6M24 20v6M24 32v6" stroke="#fff" stroke-width="2.2"/><path d="M8 44l8-40M40 44l-8-40" stroke="#16a34a" stroke-width="2"/>`, '#f8fafc'),
    belt: S(`<circle cx="24" cy="15" r="6" fill="#fcd9b6"/><path d="M12 42c1-10 5-15 12-15s11 5 12 15Z" fill="#0ea5e9"/><path d="M16 28l18 14" stroke="#111827" stroke-width="4"/><rect x="25" y="33" width="6" height="4" fill="#cbd5e1"/>`, '#f0f9ff'),
    train: S(`<rect x="10" y="8" width="28" height="26" rx="6" fill="#2563eb"/><rect x="14" y="12" width="20" height="9" rx="2" fill="#bae6fd"/><circle cx="17" cy="27" r="2.4" fill="#fde047"/><circle cx="31" cy="27" r="2.4" fill="#fde047"/><path d="M14 34l-4 8M34 34l4 8M12 40h24" stroke="#334155" stroke-width="2.4"/>`, '#eff6ff'),
    port: S(`<path d="M30 6v28M30 8h12M38 8v10" stroke="#f59e0b" stroke-width="3"/><rect x="34" y="18" width="8" height="5" fill="#ef4444"/><path d="M4 30h22l-4 7H8Z" fill="#1d4ed8"/><rect x="9" y="24" width="6" height="6" fill="#22c55e"/><rect x="16" y="24" width="6" height="6" fill="#f97316"/><path d="M2 41q5 3 11 0t11 0t11 0t11 0" stroke="#0ea5e9" stroke-width="2.4" fill="none"/>`, '#eff6ff'),
    ship: S(`<path d="M5 28h38l-6 10H11Z" fill="#1e40af"/><rect x="12" y="20" width="8" height="8" fill="#ef4444"/><rect x="21" y="20" width="8" height="8" fill="#22c55e"/><rect x="30" y="16" width="7" height="12" fill="#f8fafc" stroke="#334155" stroke-width="1.4"/><path d="M3 42q6 3 12 0t12 0t12 0t9 0" stroke="#0ea5e9" stroke-width="2.4" fill="none"/>`, '#eff6ff'),
    plane: S(`<path d="M6 26l14-2 9-14h4l-4 14 11-1 4-5h3l-2 8 2 8h-3l-4-5-11-1 4 14h-4l-9-14-14-2Z" fill="#64748b"/>`, '#f1f5f9'),
    scroll: S(`<rect x="12" y="8" width="24" height="32" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M17 16h14M17 22h14M17 28h10" stroke="#b45309" stroke-width="2.2" stroke-linecap="round"/>`, '#fffbeb'),
    vote: S(`<rect x="9" y="22" width="30" height="18" rx="3" fill="#0f766e"/><rect x="18" y="20" width="12" height="4" fill="#134e4a"/><rect x="19" y="6" width="10" height="17" fill="#fff" stroke="#0f766e" stroke-width="2"/><path d="M21 14l3 3 5-6" stroke="#16a34a" stroke-width="2.2" fill="none"/>`, '#f0fdfa'),
    book: S(`<rect x="12" y="6" width="24" height="36" rx="2" fill="#16a34a"/><rect x="12" y="18" width="24" height="10" fill="#fff"/><rect x="12" y="28" width="24" height="14" fill="#dc2626"/><circle cx="24" cy="23" r="3" fill="#dc2626"/>`, '#f0fdf4'),
    leader: S(`<path d="M24 6l4.5 9.5 10.5 1.5-7.6 7.3 1.8 10.4L24 29.8 14.8 34.7l1.8-10.4L9 17l10.5-1.5Z" fill="#0f766e"/><path d="M14 40h20" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/>`, '#f0fdfa'),
    ballot: S(`<rect x="9" y="22" width="30" height="18" rx="3" fill="#2563eb"/><rect x="19" y="8" width="10" height="16" fill="#fff" stroke="#2563eb" stroke-width="2"/><path d="M21 15h6M21 19h4" stroke="#2563eb" stroke-width="1.8"/>`, '#eff6ff'),
    north: compass('شمال', 0), east: compass('شرق', 90), west: compass('غرب', 270),
    small: S(`<rect x="6" y="10" width="20" height="28" rx="3" fill="#a7f3d0" stroke="#047857" stroke-width="2"/><rect x="30" y="26" width="10" height="12" rx="2" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/>`, '#f0fdf4')
  };
  function ICONS_GEAR() {
    const teeth = Array.from({ length: 8 }, (_, i) => `<rect x="21.5" y="5" width="5" height="8" rx="1" transform="rotate(${i * 45} 24 24)"/>`).join('');
    return S(`<g fill="#475569">${teeth}<circle cx="24" cy="24" r="12"/></g><circle cx="24" cy="24" r="5" fill="#fef3c7"/>`, '#f8fafc');
  }
  function compass(t, a) {
    return S(`<circle cx="24" cy="24" r="16" fill="#fff" stroke="#0369a1" stroke-width="2"/><path d="M24 11l5 13h-10Z" fill="#dc2626" transform="rotate(${a} 24 24)"/><path d="M24 37l5-13h-10Z" fill="#94a3b8" transform="rotate(${a} 24 24)"/>`, '#e0f2fe');
  }
  function icon(id) { return ICONS[id] || ICONS.spread; }

  /* ───── کالاها و کارت‌ها (برای مرتب‌کردن‌ها) ───── */
  const G = (inner) => `<svg class="ig-good" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${inner}</svg>`;
  const GOODS = {
    tea: G('<path d="M8 16h20v10a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8Z" fill="#fff" stroke="#16a34a" stroke-width="2"/><path d="M28 18h3a4 4 0 0 1 0 8h-3" stroke="#16a34a" stroke-width="2" fill="none"/><path d="M12 12q2-4 0-7M18 12q2-4 0-7" stroke="#94a3b8" stroke-width="1.6" fill="none"/><path d="M12 22q6 3 12 0" stroke="#a16207" stroke-width="2"/>'),
    rice: G('<path d="M6 22h28a14 12 0 0 1-28 0Z" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><g fill="#fff" stroke="#d6d3d1"><ellipse cx="14" cy="19" rx="2.4" ry="1.3"/><ellipse cx="20" cy="17" rx="2.4" ry="1.3"/><ellipse cx="26" cy="19" rx="2.4" ry="1.3"/><ellipse cx="17" cy="21" rx="2.4" ry="1.3"/><ellipse cx="23" cy="21" rx="2.4" ry="1.3"/></g>'),
    olive: G('<path d="M8 30q10-22 26-24" stroke="#65a30d" stroke-width="2.4" fill="none"/><ellipse cx="16" cy="22" rx="5" ry="7" fill="#4d7c0f" transform="rotate(-30 16 22)"/><ellipse cx="26" cy="14" rx="4" ry="6" fill="#65a30d" transform="rotate(-40 26 14)"/>'),
    oil: G('<rect x="11" y="6" width="18" height="28" rx="3" fill="#1f2937"/><path d="M11 13h18M11 27h18" stroke="#f59e0b" stroke-width="2"/><path d="M20 16q-4 5 0 7 4-2 0-7Z" fill="#f59e0b"/>'),
    car: G('<path d="M6 26v-5l5-7h16l6 7v5Z" fill="#2563eb"/><path d="M13 15h5v6h-8ZM20 15h6l4 6H20Z" fill="#bae6fd"/><circle cx="12" cy="27" r="3.4" fill="#111827"/><circle cx="28" cy="27" r="3.4" fill="#111827"/>'),
    date: G('<g fill="#92400e"><ellipse cx="14" cy="20" rx="5" ry="8"/><ellipse cx="25" cy="22" rx="5" ry="8" fill="#78350f"/></g><path d="M14 12q4-6 10-6" stroke="#65a30d" stroke-width="2" fill="none"/>'),
    pistachio: G('<ellipse cx="20" cy="22" rx="9" ry="12" fill="#e7d3a8" stroke="#a16207" stroke-width="1.6"/><path d="M20 10q-4 12 0 24" stroke="#a16207" stroke-width="1.4" fill="none"/><ellipse cx="21" cy="21" rx="3.5" ry="7" fill="#84cc16"/>'),
    cotton: G('<g fill="#fff" stroke="#cbd5e1"><circle cx="15" cy="16" r="6"/><circle cx="25" cy="16" r="6"/><circle cx="20" cy="22" r="7"/></g><path d="M20 29v8M14 28l6 3 6-3" stroke="#65a30d" stroke-width="2" fill="none"/>'),
    yarn: G('<circle cx="20" cy="20" r="11" fill="#f472b6"/><path d="M11 15q9 2 18 0M10 21q10 2 20 0M12 27q8 2 16 0" stroke="#be185d" stroke-width="1.5" fill="none"/><path d="M29 26q6 4 4 10" stroke="#f472b6" stroke-width="2" fill="none"/>'),
    textile: G('<path d="M4 34V18l7 4v-4l7 4v-4l7 4V8h5v26Z" fill="#64748b"/><path d="M8 30h22" stroke="#f472b6" stroke-width="3"/><circle cx="31" cy="6" r="2.4" fill="#cbd5e1"/>'),
    fabric: G('<path d="M6 10h22l6 4v16l-6 4H6Z" fill="#a78bfa"/><path d="M6 16h28M6 22h28M6 28h28" stroke="#ede9fe" stroke-width="1.4"/><path d="M28 10v24" stroke="#7c3aed" stroke-width="2"/>'),
    steel: G('<path d="M6 28l6-8h22l-6 8Z" fill="#94a3b8"/><path d="M6 28h22v5H6ZM28 28l6-8v5l-6 8Z" fill="#64748b"/><path d="M10 16l5-6h18l-5 6Z" fill="#cbd5e1"/>'),
    petro: G('<path d="M16 6h8M18 6v8L9 32a3 3 0 0 0 3 4h16a3 3 0 0 0 3-4L22 14V6" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><path d="M12 28h16l2 5H10Z" fill="#a855f7"/>'),
    machine: G('<rect x="4" y="18" width="22" height="12" rx="2" fill="#16a34a"/><path d="M26 22h6l4 5v3H26Z" fill="#15803d"/><circle cx="11" cy="31" r="4" fill="#111827"/><circle cx="30" cy="31" r="3" fill="#111827"/><path d="M4 18l-2-6h14" stroke="#ca8a04" stroke-width="2.4" fill="none"/>'),
    carpet: G('<rect x="6" y="8" width="28" height="24" rx="2" fill="#b91c1c"/><rect x="10" y="12" width="20" height="16" fill="none" stroke="#fde68a" stroke-width="1.6"/><path d="M20 14l5 6-5 6-5-6Z" fill="#1e3a8a"/><path d="M6 34v3M10 34v3M14 34v3M18 34v3M22 34v3M26 34v3M30 34v3M34 34v3" stroke="#fde68a" stroke-width="1.4"/>'),
    shoe: G('<path d="M5 28V16l8 2 4 4 14 3a4 4 0 0 1 4 4v1Z" fill="#78350f"/><path d="M5 28h30v4H5Z" fill="#1c1917"/><path d="M13 19l2 4M16 18l2 4" stroke="#fde68a" stroke-width="1.4"/>'),
    sugar: G('<rect x="8" y="16" width="12" height="12" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><rect x="20" y="20" width="12" height="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/><path d="M14 4l7 10H7Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.4"/>'),
    gas: G('<path d="M20 6q10 10 8 20a8 8 0 0 1-16 0q-1-6 4-10 0 6 4 6-3-8 0-16Z" fill="#3b82f6"/><path d="M20 22q4 4 2 8a3 3 0 0 1-5-1q0-4 3-7Z" fill="#bae6fd"/>'),
    copper: G('<path d="M6 30l6-10h20l-4 10Z" fill="#c2410c"/><path d="M6 30h22v4H6ZM28 30l4-10v4l-4 10Z" fill="#9a3412"/><path d="M12 16l4-6h14l-4 6Z" fill="#ea580c"/>'),
    agri: G('<path d="M20 36V12" stroke="#a16207" stroke-width="2"/><g fill="#eab308"><ellipse cx="16" cy="14" rx="3" ry="5" transform="rotate(-25 16 14)"/><ellipse cx="24" cy="14" rx="3" ry="5" transform="rotate(25 24 14)"/><ellipse cx="16" cy="22" rx="3" ry="5" transform="rotate(-25 16 22)"/><ellipse cx="24" cy="22" rx="3" ry="5" transform="rotate(25 24 22)"/><ellipse cx="20" cy="8" rx="2.6" ry="4.4"/></g>'),
    electric: G('<rect x="5" y="8" width="30" height="20" rx="2" fill="#1f2937"/><rect x="8" y="11" width="24" height="14" fill="#38bdf8"/><path d="M14 34h12M20 28v6" stroke="#475569" stroke-width="2.4"/>'),
    paper: G('<path d="M10 6h14l6 6v22H10Z" fill="#fff" stroke="#64748b" stroke-width="1.8"/><path d="M24 6v6h6" fill="none" stroke="#64748b" stroke-width="1.6"/><path d="M14 18h12M14 23h12M14 28h8" stroke="#94a3b8" stroke-width="1.6"/>'),
    medicine: G('<rect x="7" y="14" width="26" height="18" rx="3" fill="#fff" stroke="#dc2626" stroke-width="2"/><path d="M20 18v10M15 23h10" stroke="#dc2626" stroke-width="3"/><rect x="14" y="9" width="12" height="5" rx="1.5" fill="#fca5a5"/>'),
    tap: G('<path d="M6 12h16v6H12v4H6Z" fill="#94a3b8"/><rect x="14" y="7" width="4" height="5" fill="#64748b"/><path d="M9 26q-3 5 0 7 3-2 0-7Z" fill="#cbd5e1" stroke="#94a3b8"/><path d="M26 22l8 8M34 22l-8 8" stroke="#dc2626" stroke-width="2.6"/>'),
    drought: G('<rect x="4" y="22" width="32" height="14" fill="#d6b48c"/><path d="M8 22l4 6-3 4M20 22l-2 5 4 4M30 22l3 5-4 5" stroke="#78350f" stroke-width="1.6" fill="none"/><circle cx="30" cy="10" r="5" fill="#f59e0b"/><path d="M12 22v-8l-3-3M12 16l3-3" stroke="#a16207" stroke-width="1.8" fill="none"/>'),
    nojob: G('<path d="M6 14h28v18H6Z" fill="#a16207"/><path d="M6 14l14 9 14-9" stroke="#78350f" stroke-width="1.6" fill="none"/><circle cx="31" cy="11" r="7" fill="#fff" stroke="#dc2626" stroke-width="2"/><path d="M27 7l8 8" stroke="#dc2626" stroke-width="2"/>'),
    war: G('<path d="M6 34V20l8-6 8 6v14Z" fill="#a8a29e"/><path d="M12 34v-7h4v7" fill="#57534e"/><path d="M22 20l3 4-4 3 5 3" stroke="#1c1917" stroke-width="1.6" fill="none"/><path d="M28 10q3 4 0 8M33 12q2 3 0 6" stroke="#78716c" stroke-width="2" fill="none"/>'),
    job: G('<path d="M12 14a8 8 0 0 1 16 0Z" fill="#facc15"/><circle cx="20" cy="18" r="5" fill="#fcd9b6"/><path d="M9 36c1-8 5-11 11-11s10 3 11 11Z" fill="#2563eb"/>'),
    money: G('<rect x="4" y="12" width="32" height="18" rx="3" fill="#16a34a"/><circle cx="20" cy="21" r="5" fill="#bbf7d0"/><path d="M8 16h4M28 26h4" stroke="#bbf7d0" stroke-width="2"/>'),
    store: G('<path d="M6 16l3-8h22l3 8Z" fill="#f97316"/><path d="M6 16h28v18H6Z" fill="#fff7ed" stroke="#f97316" stroke-width="2"/><rect x="16" y="22" width="8" height="12" fill="#fb923c"/><path d="M6 16q3.5 4 7 0t7 0t7 0t7 0" fill="#fdba74"/>'),
    hospital: G('<rect x="6" y="10" width="28" height="24" rx="2" fill="#fff" stroke="#0ea5e9" stroke-width="2"/><path d="M20 14v12M14 20h12" stroke="#dc2626" stroke-width="4"/><rect x="17" y="28" width="6" height="6" fill="#bae6fd"/>'),
    university: G('<path d="M4 16L20 6l16 10Z" fill="#7c3aed"/><g fill="#a78bfa"><rect x="8" y="17" width="4" height="13"/><rect x="18" y="17" width="4" height="13"/><rect x="28" y="17" width="4" height="13"/></g><rect x="4" y="30" width="32" height="4" fill="#6d28d9"/>'),
    clock: G('<circle cx="20" cy="20" r="14" fill="#fff" stroke="#0f766e" stroke-width="2.6"/><path d="M20 11v9l6 4" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" fill="none"/>'),
    rules: G('<rect x="9" y="5" width="22" height="30" rx="2" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M13 12h14M13 18h14M13 24h9" stroke="#b45309" stroke-width="2"/>'),
    food: G('<ellipse cx="20" cy="24" rx="15" ry="7" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><ellipse cx="20" cy="22" rx="9" ry="4" fill="#f59e0b"/><path d="M14 12q2-4 0-7M20 12q2-4 0-7M26 12q2-4 0-7" stroke="#94a3b8" stroke-width="1.6" fill="none"/>'),
    list: G('<rect x="9" y="6" width="22" height="28" rx="2" fill="#fff" stroke="#2563eb" stroke-width="2"/><path d="M13 13l2 2 3-4M13 21l2 2 3-4M13 29l2 2 3-4" stroke="#16a34a" stroke-width="1.8" fill="none"/><path d="M21 13h7M21 21h7M21 29h7" stroke="#2563eb" stroke-width="1.8"/>'),
    trash: G('<path d="M10 12h20l-2 22H12Z" fill="#22c55e"/><rect x="8" y="9" width="24" height="4" rx="1.5" fill="#15803d"/><path d="M16 17v13M20 17v13M24 17v13" stroke="#dcfce7" stroke-width="1.6"/>'),
    dispute: G('<path d="M4 8h16v10H10l-4 4v-4H4Z" fill="#fca5a5"/><path d="M20 16h16v10h-2v4l-4-4H20Z" fill="#93c5fd"/><path d="M18 30l4 4" stroke="#16a34a" stroke-width="2.4"/>'),
    safety: G('<path d="M20 5l13 5v9c0 9-6 15-13 17-7-2-13-8-13-17v-9Z" fill="#f97316"/><path d="M14 20l4 4 8-9" stroke="#fff" stroke-width="3" fill="none"/>'),
    stay: G('<circle cx="14" cy="14" r="4" fill="#0ea5e9"/><circle cx="26" cy="14" r="4" fill="#f97316"/><path d="M8 30c0-6 3-9 6-9s6 3 6 9ZM20 30c0-6 3-9 6-9s6 3 6 9Z" fill="#334155"/><path d="M4 34h32" stroke="#16a34a" stroke-width="2.4"/>'),
    majlis: G('<path d="M5 18h30v16H5Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.6"/><path d="M10 18a10 8 0 0 1 20 0" fill="#0ea5e9"/><path d="M9 22v10M15 22v10M25 22v10M31 22v10" stroke="#0369a1" stroke-width="2"/>'),
    council: G('<g fill="#0f766e"><circle cx="11" cy="14" r="4"/><circle cx="20" cy="12" r="4"/><circle cx="29" cy="14" r="4"/></g><path d="M5 30c0-6 3-9 6-9s6 3 6 9ZM14 30c0-7 3-10 6-10s6 3 6 10ZM23 30c0-6 3-9 6-9s6 3 6 9Z" fill="#14b8a6"/>'),
    president: G('<rect x="8" y="18" width="24" height="16" rx="2" fill="#a16207"/><rect x="11" y="10" width="18" height="9" rx="2" fill="#fef3c7" stroke="#a16207" stroke-width="1.6"/><path d="M14 14h12" stroke="#a16207" stroke-width="1.6"/>'),
    ministers: G('<rect x="4" y="14" width="32" height="16" rx="3" fill="#92400e"/><g fill="#fcd34d"><circle cx="10" cy="11" r="3"/><circle cx="20" cy="10" r="3"/><circle cx="30" cy="11" r="3"/></g>'),
    judge: G('<path d="M20 6v26M10 32h20" stroke="#7c2d12" stroke-width="2.6"/><path d="M8 12h24" stroke="#7c2d12" stroke-width="2"/><path d="M8 12l-4 9h8ZM32 12l-4 9h8Z" fill="#fdba74" stroke="#7c2d12" stroke-width="1.4"/>'),
    court: G('<path d="M5 15L20 6l15 9Z" fill="#9a3412"/><g fill="#fdba74"><rect x="8" y="16" width="4" height="13"/><rect x="18" y="16" width="4" height="13"/><rect x="28" y="16" width="4" height="13"/></g><rect x="5" y="29" width="30" height="4" fill="#9a3412"/>')
  };
  function good(id) { return GOODS[id] || ''; }

  /* ───── تصویرهای کوچک سؤال (بازی) ───── */
  const V = {
    /* نقشهٔ ایران با یک نشانه، رود یا ناحیه */
    map(o = {}) {
      let extra = '';
      if (o.pin) { const c = CITIES[o.pin]; const [x, y] = P('iran', c[0], c[1]); extra += `<g class="ig-qpin" transform="translate(${x} ${y})"><circle r="22" class="ig-qpin-ring"/><path d="M0 0c-10-14-14-20-14-27a14 14 0 0 1 28 0c0 7-4 13-14 27Z" fill="#e11d48" stroke="#fff" stroke-width="3"/><circle cy="-27" r="5" fill="#fff"/></g>`; }
      if (o.zone) extra += zoneShape(o.zone, true);
      if (o.dest) { const [x, y] = P('iran', DEST_AT[o.dest][0], DEST_AT[o.dest][1]); extra += `<circle class="ig-qring" cx="${x}" cy="${y}" r="26"/>`; }
      return `<div class="ar-visual ig-qmap">${iranMap({ label: o.label || 'نقشهٔ ایران', rivers: o.river ? true : o.rivers, only: o.river ? [o.river] : undefined, minor: o.minor, mountains: o.mountains, cities: o.cities || [], cls: o.river ? 'is-qriver' : '', extra, seas: o.seas })}</div>`;
    },
    region(hl, label) {
      return `<div class="ar-visual ig-qmap">${regionMap({ hl: [hl], label: label || 'نقشهٔ ایران و همسایگان؛ یکی از کشورها رنگی شده است', cls: 'is-q' })}</div>`;
    },
    chart(hlYear, hide) {
      return `<div class="ar-visual">${censusChart({ hl: hlYear, hideValue: hide, small: true })}</div>`;
    },
    big(iconId, caption) {
      return `<div class="ar-visual ig-qbig"><span class="ig-qbig-ic">${GOODS[iconId] || icon(iconId)}</span>${caption ? `<b>${esc(caption)}</b>` : ''}</div>`;
    },
    riverStage(n) { return `<div class="ar-visual">${riverStages({ hl: n, small: true })}</div>`; },
    qanat(part) { return `<div class="ar-visual">${qanatArt({ hl: part, small: true, label: true })}</div>`; }
  };

  /* ناحیه‌های چهارگانهٔ جمعیت (صفحهٔ ۲۷ کتاب) */
  const ZONES = {
    1: { name: 'تهران و اطراف آن', dense: true, shapes: [[35.65, 51.2, 34, 26]] },
    2: { name: 'کنارهٔ دریای خزر', dense: true, shapes: [[37.9, 48.95, 14, 32], [37.2, 50.1, 26, 12], [36.75, 51.6, 36, 10], [36.7, 53.2, 34, 10], [36.95, 54.4, 18, 10]] },
    3: { name: 'کوهپایه‌های البرز و زاگرس، آذربایجان و خراسان', dense: true, shapes: [[38.0, 46.6, 60, 38], [34.6, 47.6, 46, 40], [32.6, 50.6, 40, 34], [30.0, 52.4, 44, 30], [36.4, 58.6, 58, 32]] },
    4: { name: 'نواحی داخلی ایران', dense: false, shapes: [[34.3, 54.9, 110, 52], [30.8, 58.4, 62, 90]] }
  };
  function zoneShape(n, q) {
    const z = ZONES[n];
    return `<g class="ig-zone ${z.dense ? 'is-dense' : 'is-sparse'} ${q ? 'is-q' : ''}" data-zone="${n}">${z.shapes.map(([la, lo, rx, ry]) => { const [x, y] = P('iran', la, lo); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`; }).join('')}</g>`;
  }

  /* نمودار جمعیت ایران (صفحهٔ ۲۶) */
  function censusChart(o = {}) {
    const D = root.IranGardData.census;
    const W = 640, H = o.small ? 300 : 360, x0 = 52, y0 = H - 38, top = 30;
    const bw = (W - x0 - 16) / D.length;
    const sy = (y0 - top) / 90;
    const bars = D.map(([yr, v], i) => {
      const x = R2(x0 + i * bw + bw * 0.14), w = R2(bw * 0.72), h = R2(v * sy);
      const shown = o.reveal ? o.reveal.has(i) : true;
      const on = o.hl === yr;
      const men = shown ? Array.from({ length: Math.floor(v / 5) }, (_, k) => {
        const col = k % 2, row = Math.floor(k / 2);
        return `<g transform="translate(${R2(x + w * (col ? 0.7 : 0.3))} ${R2(y0 - 9 - row * 10 * sy)})">${miniMan()}</g>`;
      }).join('') : '';
      return `<g class="ig-bar ${shown ? 'is-shown' : ''} ${on ? 'is-hl' : ''}" data-bar="${i}"${o.interactive ? ` tabindex="0" role="button" aria-label="ستون سال ${fa(yr)}"` : ''}>
        <rect class="ig-bar-hit" x="${R2(x0 + i * bw)}" y="${top - 10}" width="${R2(bw)}" height="${R2(y0 - top + 34)}" fill="transparent"/>
        <rect class="ig-bar-bg" x="${x}" y="${top}" width="${w}" height="${R2(y0 - top)}" rx="6"/>
        <rect class="ig-bar-fill" x="${x}" y="${R2(y0 - (shown ? h : 0))}" width="${w}" height="${R2(shown ? h : 0)}" rx="6" style="--h:${h}px"/>
        <g class="ig-bar-men">${men}</g>
        ${shown && !(on && o.hideValue) ? `<text class="ig-bar-val" x="${R2(x + w / 2)}" y="${R2(y0 - h - 8)}" text-anchor="middle">${fa(v)}</text>` : ''}
        ${on && o.hideValue ? `<text class="ig-bar-val is-q" x="${R2(x + w / 2)}" y="${R2(y0 - h - 8)}" text-anchor="middle">؟</text>` : ''}
        <text class="ig-bar-year" x="${R2(x + w / 2)}" y="${y0 + 22}" text-anchor="middle">${fa(yr)}</text></g>`;
    }).join('');
    const grid = [0, 20, 40, 60, 80].map((v) => `<g class="ig-grid"><path d="M${x0} ${R2(y0 - v * sy)}H${W - 10}"/><text x="${x0 - 8}" y="${R2(y0 - v * sy + 4)}" text-anchor="end">${fa(v)}</text></g>`).join('');
    return `<svg class="ig-svg ig-chart" viewBox="0 0 ${W} ${H}" role="${o.interactive ? 'group' : 'img'}" aria-label="نمودار جمعیت ایران از سال ۱۳۳۵ تا ۱۴۰۰ (میلیون نفر)">
      <text class="ig-chart-unit" x="${x0 - 4}" y="16" text-anchor="middle">میلیون نفر</text>${grid}${bars}<path d="M${x0} ${y0}H${W - 10}" stroke="#334155" stroke-width="2"/></svg>`;
  }
  function miniMan() { return '<g class="ig-mm"><circle cy="-6.5" r="2.4"/><path d="M-3 4v-5.5a3 3 0 0 1 6 0V4Z"/></g>'; }

  /* چهار مرحلهٔ تشکیل رود (صفحهٔ ۳۰) — نمای ثابت برای سؤال */
  function riverStages(o = {}) {
    const lab = ['منبع یا سرچشمه', 'تشکیل جویبار', 'به هم پیوستن جویبارها', 'دهانهٔ رود'];
    const at = [[150, 66], [200, 128], [330, 176], [520, 236]];
    return `<svg class="ig-svg ig-rs" viewBox="0 0 640 300" role="img" aria-label="مرحله‌های تشکیل رود؛ یک شماره رنگی شده است">
      <rect width="640" height="300" fill="#e0f2fe"/><path d="M0 230q160-40 330-10t310 0V300H0Z" fill="#bbf7d0"/><path d="M470 250q60-20 170-30V300H430Z" fill="#38bdf8"/>
      <path d="M20 200L140 40l70 90 60-70 120 150Z" fill="#a8a29e"/><path d="M140 40l24 32-14-6-12 12-14-8Z" fill="#fff"/><path d="M270 60l22 26-12-4-10 8-10-6Z" fill="#fff"/>
      <path d="M90 22a14 14 0 0 1 26-6 12 12 0 0 1 22 6 10 10 0 0 1-4 18H96a10 10 0 0 1-6-18Z" fill="#cbd5e1"/>
      <path d="M152 70q10 30 40 56M282 88q-10 40-50 52M192 126q40 26 90 30q100 6 180 70" fill="none" stroke="#0ea5e9" stroke-width="5" stroke-linecap="round"/>
      ${at.map(([x, y], i) => `<g class="ig-rs-n ${o.hl === i + 1 ? 'is-hl' : ''}" transform="translate(${x} ${y})"><circle r="15"/><text y="5" text-anchor="middle">${fa(i + 1)}</text>${o.labels ? `<text class="ig-rs-l" y="-22" text-anchor="middle">${lab[i]}</text>` : ''}</g>`).join('')}
    </svg>`;
  }
  /* برش قنات (صفحهٔ ۳۰) */
  function qanatArt(o = {}) {
    const parts = { mother: [150, 'مادرچاه'], outlet: [560, 'مظهر قنات'], aquifer: [120, 'سفرهٔ آب زیرزمینی'], rock: [330, 'سنگ غیرقابل نفوذ'] };
    const hl = o.hl;
    return `<svg class="ig-svg ig-qanat-q" viewBox="0 0 640 300" role="img" aria-label="برش قنات؛ یک بخش با رنگ مشخص شده است">
      <rect width="640" height="300" fill="#e0f2fe"/>
      <path d="M0 70q140-40 300 10t340 60V300H0Z" fill="#d6b48c"/>
      <path d="M0 150q160 10 320 40t320 50V300H0Z" fill="${hl === 'aquifer' ? '#38bdf8' : '#7dd3fc'}" opacity=".85"/>
      <path d="M0 240q200 10 360 30t280 30V300H0Z" fill="${hl === 'rock' ? '#f97316' : '#57534e'}"/>
      <path d="M150 58v130M240 72v120M330 90v118M420 110v108M500 126v106" stroke="#78350f" stroke-width="7" ${hl === 'mother' ? '' : ''}/>
      <path d="M150 188L560 236" stroke="#0284c7" stroke-width="9" stroke-linecap="round"/>
      ${hl === 'mother' ? '<circle cx="150" cy="120" r="30" class="ig-qring"/>' : ''}${hl === 'outlet' ? '<circle cx="566" cy="236" r="28" class="ig-qring"/>' : ''}
      ${hl === 'aquifer' ? '<circle cx="90" cy="175" r="30" class="ig-qring"/>' : ''}${hl === 'rock' ? '<circle cx="330" cy="272" r="26" class="ig-qring"/>' : ''}
      <path d="M560 236h80" stroke="#0284c7" stroke-width="9"/><g fill="#22c55e"><circle cx="600" cy="214" r="10"/><circle cx="625" cy="208" r="8"/></g>
    </svg>`;
    void parts;
  }

  root.IranArt = { fa, esc, uid, R2, P, smooth, line, MAP, CITIES, RIVERS, DEST, DEST_AT, LAKES, MOUNTAINS, DESERTS, ZONES, NB_IDS, NB_COLORS, NB_LABEL_AT, iranMap, regionMap, nbLabel, zoneShape, cityDot, censusChart, riverStages, qanatArt, icon, ICONS, good, GOODS, V, miniMan, person };
})(window);
