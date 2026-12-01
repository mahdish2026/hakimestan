/* محلهٔ همدلی — نقاشی‌های SVG: صحنه‌های محله، شخصیت‌ها با حالت‌های چهره و وسایل قصه.
   شخصیت‌ها نفس می‌کشند، پلک می‌زنند، وقتی حرف می‌زنند دهانشان تکان می‌خورد و هر احساس حرکت خودش را دارد
   (ترس می‌لرزد، عصبانیت بخار می‌کند، غم اشک می‌ریزد، خجالت سرخ می‌شود). انیمیشن CSS فقط روی گروه‌های تودرتوی
   بدون transform است تا جای‌گذاری به هم نریزد. با «کاهش حرکت» همه ثابت می‌مانند. */
window.HamdeliArt = (function () {
  'use strict';
  const W = 640, H = 360, GY = 318;
  const R1 = (v) => Math.round(v * 10) / 10;
  let uid = 0;

  /* ───────── اجزای منظره ───────── */
  const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  const sun = (x, y, r) => `<g transform="translate(${x} ${y})"><g class="hd-spin">${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r - 5}L3.4 ${-r - 16}H-3.4Z" fill="#fde047" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="${r}" fill="#facc15"/><circle r="${r * 0.72}" fill="#fde68a"/></g>`;
  const cloud = (x, y, s, k) => `<g class="hd-cloud" style="animation-duration:${30 + (k % 4) * 7}s;animation-delay:-${(k * 6) % 30}s"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 18a14 14 0 0 1 14-16 20 20 0 0 1 36 2 13 13 0 0 1 10 24H4a9 9 0 0 1-4-10z" fill="#fff" opacity=".93"/></g></g>`;
  const tree = (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="5" fill="#000" opacity=".1"/><path d="M-5 0 L-4 -40 H4 L5 0Z" fill="#8b5a2b"/><g class="hd-sway" style="animation-delay:-${(k || 0) * 0.8}s"><circle cx="0" cy="-56" r="26" fill="${c}"/><circle cx="-18" cy="-42" r="17" fill="${c}"/><circle cx="18" cy="-42" r="17" fill="${c}"/><circle cx="-8" cy="-66" r="9" fill="#fff" opacity=".16"/></g></g>`;
  const bush = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-12" cy="-8" r="12" fill="${c}"/><circle cx="6" cy="-12" r="15" fill="${c}"/><circle cx="20" cy="-6" r="10" fill="${c}"/><circle cx="2" cy="-18" r="4" fill="#fff" opacity=".16"/></g>`;
  const flowerRow = (x0, y, n, k) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x0 + i * 16} ${y + (i % 2) * 3})"><path d="M0 0V-12" stroke="#15803d" stroke-width="2"/><g class="hd-bob" style="animation-delay:-${((k || 0) + i) * 0.4}s"><circle cy="-14" r="5" fill="${['#f472b6', '#facc15', '#a855f7', '#fb7185', '#fb923c'][(i + (k || 0)) % 5]}"/><circle cy="-14" r="2" fill="#fff"/></g></g>`).join('');
  const bird = (x, y, d) => `<g transform="translate(${x} ${y})"><g class="hd-fly" style="animation-delay:-${d}s"><g class="hd-flap"><path d="M-8 0q4-6 8 0q4-6 8 0" stroke="#334155" stroke-width="2" fill="none" stroke-linecap="round"/></g></g></g>`;
  const house = (x, y, w, h, wall, roof, k) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${wall}" stroke="rgba(0,0,0,.18)"/><path d="M${-w / 2 - 8} ${-h}L0 ${-h - w * 0.42}L${w / 2 + 8} ${-h}Z" fill="${roof}"/><rect class="hd-win" x="${-w / 2 + 8}" y="${-h + 12}" width="${w * 0.24}" height="${w * 0.22}" rx="2"/><rect class="hd-win" x="${w / 2 - 8 - w * 0.24}" y="${-h + 12}" width="${w * 0.24}" height="${w * 0.22}" rx="2"/><rect x="-7" y="-26" width="14" height="26" rx="2" fill="#92400e"/><circle cx="4" cy="-13" r="1.4" fill="#fde68a"/>${k != null ? `<rect x="${w / 4}" y="${-h - w * 0.32}" width="7" height="14" fill="#7c2d12"/><circle class="hd-smoke" cx="${w / 4 + 3.5}" cy="${-h - w * 0.36}" r="4" style="animation-delay:-${k}s"/><circle class="hd-smoke" cx="${w / 4 + 3.5}" cy="${-h - w * 0.36}" r="3" style="animation-delay:-${k + 1.5}s"/>` : ''}</g>`;
  const ground = (c1, c2) => `<rect y="${GY - 18}" width="${W}" height="${H - GY + 18}" fill="${c1}"/><rect y="${GY + 14}" width="${W}" height="${H - GY}" fill="${c2}"/>`;
  const butterfly = (x, y, c, d) => `<g transform="translate(${x} ${y})"><g class="hd-wander" style="animation-delay:-${d}s"><g class="hd-wing"><path d="M0 0C-8-10-14-4-9 2C-6 5-2 3 0 0ZM0 0C8-10 14-4 9 2C6 5 2 3 0 0Z" fill="${c}"/></g><path d="M0-3V4" stroke="#3f2a1d" stroke-width="1.6"/></g></g>`;
  const stars = (n, h) => Array.from({ length: n }, (_, i) => `<circle class="hd-tw" cx="${(i * 97 + 13) % W}" cy="${(i * 53) % h + 8}" r="${i % 3 ? 1.2 : 2}" fill="#fff" style="animation-delay:-${(i * 0.37) % 3}s"/>`).join('');
  /* اتاق: دیوار، کف، پنجرهٔ رو به آسمان، قاب و گلدان */
  const room = (id, wall, wall2, floor, floor2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${wall2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>` +
    `<rect y="${GY - 22}" width="${W}" height="${H - GY + 22}" fill="${floor}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 80 - 40} ${H}L${i * 80 + 10} ${GY - 22}" stroke="${floor2}" stroke-width="2"/>`).join('')}<rect y="${GY - 26}" width="${W}" height="6" fill="rgba(0,0,0,.12)"/>`;
  const windowArt = (x, y, w, h, night) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="6" fill="#fffbeb" stroke="#b45309" stroke-width="2"/><rect width="${w}" height="${h}" fill="${night ? '#1e293b' : '#bae6fd'}"/>${night ? `<circle cx="${w * 0.7}" cy="${h * 0.3}" r="9" fill="#fef9c3"/>` : `<circle cx="${w * 0.75}" cy="${h * 0.3}" r="10" fill="#fde047"/><g class="hd-cloud" style="animation-duration:18s"><path d="M${w * 0.1} ${h * 0.55}a8 8 0 0 1 16-2 6 6 0 0 1 10 6H${w * 0.1}z" fill="#fff"/></g>`}<path d="M${w / 2} 0V${h}M0 ${h / 2}H${w}" stroke="#b45309" stroke-width="3"/><g class="hd-curtain"><path d="M-6 -8Q${w * 0.18} ${h * 0.5} -2 ${h + 8}H-12V-8Z" fill="#f472b6"/></g><g class="hd-curtain r"><path d="M${w + 6} -8Q${w * 0.82} ${h * 0.5} ${w + 2} ${h + 8}H${w + 12}V-8Z" fill="#f472b6"/></g></g>`;
  const plant = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-12 0L-9 -20H9L12 0Z" fill="#c2410c"/><g class="hd-sway"><path d="M0 -20C-14 -36 -18 -50 -6 -58C-2 -46 0 -34 0 -20ZM0 -20C12 -38 20 -46 14 -60C4 -50 2 -34 0 -20ZM0 -20C-2 -40 4 -60 0 -70C-6 -56 -4 -38 0 -20Z" fill="#16a34a"/></g></g>`;
  const frame = (x, y, inner) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-20" width="52" height="40" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="3"/>${inner || '<path d="M-20 14L-6 -2L4 8L10 2L20 14Z" fill="#4ade80"/><circle cx="12" cy="-8" r="5" fill="#facc15"/>'}</g>`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 -60V0" stroke="#78350f" stroke-width="3"/><g class="hd-lamp"><path d="M-12 -60L-6 -76H6L12 -60Z" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/><circle cy="-58" r="18" fill="#fef9c3" opacity=".3"/></g></g>`;

  /* ───────── صحنه‌ها ───────── */
  const SC = {
    home: () => room('hdHome', '#fde7d0', '#fbd3b0', '#c08457', '#a86b40') + windowArt(250, 50, 140, 110) + frame(110, 110) + frame(520, 104, '<circle cx="-6" cy="0" r="9" fill="#fb7185"/><circle cx="8" cy="2" r="7" fill="#a855f7"/>') +
      `<g transform="translate(560 ${GY - 22})"><rect x="-50" y="-46" width="100" height="40" rx="10" fill="#0ea5e9"/><rect x="-56" y="-22" width="112" height="22" rx="8" fill="#0284c7"/><rect x="-46" y="-56" width="30" height="16" rx="6" fill="#fde68a"/></g>` + plant(70, GY - 22, 1.1) + lamp(470, GY - 22) +
      `<g transform="translate(320 ${GY - 4})"><ellipse rx="150" ry="16" fill="#e11d48" opacity=".5"/><ellipse rx="120" ry="11" fill="#fda4af" opacity=".5"/></g>`,
    library: () => room('hdLib', '#fef3c7', '#fde68a', '#a16207', '#854d0e') +
      [40, 200, 440].map((x, k) => `<g transform="translate(${x} 40)"><rect width="150" height="${GY - 64}" fill="#92400e" rx="4"/>${[0, 1, 2, 3].map((r) => `<rect x="6" y="${10 + r * 58}" width="138" height="50" fill="#78350f"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${10 + i * 15}" y="${18 + r * 58 + ((i + r + k) % 3) * 4}" width="12" height="${40 - ((i + r + k) % 3) * 4}" rx="1.5" fill="${['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6'][(i + r * 2 + k) % 6]}"/>`).join('')).join('')}</g>`).join('') +
      `<g transform="translate(380 ${GY - 22})"><rect x="-70" y="-50" width="140" height="10" rx="3" fill="#b45309"/><rect x="-62" y="-40" width="8" height="40" fill="#92400e"/><rect x="54" y="-40" width="8" height="40" fill="#92400e"/><g class="hd-bob"><path d="M-30 -52L-6 -60L-6 -50L-30 -44Z" fill="#fff" stroke="#64748b"/><path d="M-6 -60L18 -52L18 -44L-6 -50Z" fill="#f8fafc" stroke="#64748b"/></g></g>` +
      `<g transform="translate(320 26)"><rect x="-60" y="-14" width="120" height="26" rx="8" fill="#fffbeb" stroke="#b45309" stroke-width="2"/><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e" style="font-family:Vazirmatn,Tahoma,sans-serif">کتابخانهٔ محله</text></g>` + `<g class="hd-sh"><text x="600" y="90" font-size="20" fill="#92400e" opacity=".6" style="font-family:Vazirmatn,Tahoma,sans-serif">هیس…</text></g>`,
    bus: () => sky('hdBusSky', '#7dd3fc', '#e0f2fe') + sun(560, 62, 22) + cloud(80, 40, 1, 0) + cloud(360, 70, 0.8, 1) + house(90, GY - 40, 110, 110, '#fde68a', '#dc2626', 0) + house(520, GY - 40, 120, 130, '#bfdbfe', '#7c3aed', 1) + tree(200, GY - 40, 0.9, '#22c55e', 1) +
      `<rect y="${GY - 44}" width="${W}" height="10" fill="#d6d3d1"/><rect y="${GY - 34}" width="${W}" height="${H}" fill="#57534e"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 80 + 10}" y="${GY + 10}" width="40" height="5" fill="#fafaf9"/>`).join('')}` +
      `<g class="hd-busgo"><g transform="translate(0 ${GY - 30})"><rect x="0" y="-60" width="170" height="56" rx="10" fill="#16a34a"/><rect x="8" y="-52" width="150" height="24" rx="4" fill="#dcfce7"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${22 + i * 30} -52V-28" stroke="#16a34a" stroke-width="3"/>`).join('')}<rect x="158" y="-50" width="10" height="20" rx="2" fill="#bae6fd"/><circle cx="34" cy="-4" r="11" fill="#1f2937"/><circle cx="34" cy="-4" r="5" fill="#d1d5db"/><circle cx="136" cy="-4" r="11" fill="#1f2937"/><circle cx="136" cy="-4" r="5" fill="#d1d5db"/></g></g>` +
      `<g transform="translate(420 ${GY - 34})"><rect x="-4" y="-120" width="8" height="120" fill="#475569"/><rect x="-60" y="-124" width="140" height="10" rx="4" fill="#0f766e"/><rect x="-56" y="-110" width="4" height="110" fill="#64748b"/><rect x="72" y="-110" width="4" height="110" fill="#64748b"/><rect x="-48" y="-34" width="100" height="8" rx="3" fill="#0f766e"/><circle cx="0" cy="-138" r="14" fill="#fff" stroke="#16a34a" stroke-width="3"/><text x="0" y="-133" text-anchor="middle" font-size="13" font-weight="900" fill="#16a34a" style="font-family:Vazirmatn,Tahoma,sans-serif">ا</text></g>`,
    park: () => sky('hdParkSky', '#93c5fd', '#e0f2fe') + sun(90, 60, 24) + cloud(260, 36, 1, 0) + cloud(470, 66, 0.9, 2) + bird(300, 80, 0) + bird(330, 96, 2) +
      `<path d="M0 230Q160 190 320 222T640 210V${H}H0Z" fill="#86efac"/>` + ground('#4ade80', '#22c55e') + tree(70, GY - 10, 1.2, '#16a34a', 0) + tree(580, GY - 14, 1.3, '#15803d', 2) + tree(500, GY - 40, 0.8, '#22c55e', 1) +
      `<g transform="translate(140 ${GY - 6})"><rect x="-44" y="-28" width="88" height="7" rx="3" fill="#b45309"/><rect x="-44" y="-44" width="88" height="7" rx="3" fill="#b45309"/><rect x="-40" y="-21" width="5" height="21" fill="#78350f"/><rect x="35" y="-21" width="5" height="21" fill="#78350f"/></g>` +
      `<g transform="translate(520 ${GY - 8})"><ellipse rx="44" ry="10" fill="#38bdf8" stroke="#94a3b8" stroke-width="4"/><rect x="-5" y="-40" width="10" height="34" fill="#cbd5e1"/><g class="hd-fountain"><path d="M0 -40Q-18 -66 -30 -14M0 -40Q18 -66 30 -14M0 -40V-70" stroke="#7dd3fc" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>` +
      flowerRow(220, GY + 4, 6, 0) + butterfly(260, 220, '#f472b6', 0) + butterfly(420, 200, '#facc15', 3),
    fair: () => sky('hdFairSky', '#fbcfe8', '#fef3c7') + cloud(60, 30, 0.9, 1) + cloud(420, 46, 1, 3) +
      `<g transform="translate(500 170)"><path d="M-40 150L0 0L40 150" stroke="#7c3aed" stroke-width="7" fill="none"/><g class="hd-wheel"><circle r="104" fill="none" stroke="#a855f7" stroke-width="5"/><circle r="12" fill="#7c3aed"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, cx = R1(Math.cos(a) * 104), cy = R1(Math.sin(a) * 104); return `<path d="M0 0L${cx} ${cy}" stroke="#c4b5fd" stroke-width="3"/><g transform="translate(${cx} ${cy})"><g class="hd-cabin"><path d="M-13 0H13L10 18H-10Z" fill="${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'][i % 4]}"/><path d="M0 0V-6" stroke="#475569" stroke-width="2"/></g></g>`; }).join('')}</g></g>` +
      ground('#a3e635', '#65a30d') + `<path d="M0 60Q80 90 160 60T320 60T480 60" stroke="#e11d48" stroke-width="2" fill="none"/>${Array.from({ length: 12 }, (_, i) => `<path class="hd-flag" style="animation-delay:-${i * 0.2}s" d="M${i * 40 + 6} ${66 + Math.sin(i) * 6}l14 0l-7 16z" fill="${['#facc15', '#22c55e', '#3b82f6', '#ef4444'][i % 4]}"/>`).join('')}` +
      [[90, '#ef4444', 0], [130, '#3b82f6', 1.6], [110, '#facc15', 3.1]].map(([x, c, d]) => `<g transform="translate(${x} 200)"><g class="hd-balloon" style="animation-delay:-${d}s"><ellipse cy="-30" rx="14" ry="17" fill="${c}"/><path d="M0 -13q-4 20 2 40" stroke="#475569" stroke-width="1.2" fill="none"/></g></g>`).join('') +
      `<g transform="translate(250 ${GY - 6})"><rect x="-40" y="-70" width="80" height="70" fill="#fde68a" stroke="#ea580c" stroke-width="2"/><path d="M-48 -70L-40 -92H40L48 -70Z" fill="#ea580c"/>${[-30, -10, 10, 30].map((x, i) => `<path d="M${x - 10} -70Q${x} -60 ${x + 10} -70" fill="${i % 2 ? '#fff' : '#ea580c'}"/>`).join('')}<text x="0" y="-36" text-anchor="middle" font-size="18" style="font-family:Vazirmatn,Tahoma,sans-serif">🍿</text></g>`,
    alley: () => sky('hdAlleySky', '#0f172a', '#312e81') + stars(30, 150) + `<g class="hd-moon"><circle cx="560" cy="58" r="26" fill="#fef9c3"/><circle cx="572" cy="50" r="23" fill="#1e1b4b"/></g>` +
      `<rect x="0" y="120" width="${W}" height="${GY - 120}" fill="#3f3f6e"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 40 + ((i % 2) * 20)}" y="${130 + (i % 4) * 44}" width="34" height="14" fill="#4c4c80" opacity=".6"/>`).join('')}` +
      `<g transform="translate(110 ${GY - 22})"><rect x="-32" y="-110" width="64" height="110" rx="30" fill="#7c2d12"/><circle cx="18" cy="-52" r="3" fill="#fde68a"/></g>` +
      `<g class="hd-shadowmonster"><path d="M380 ${GY - 22}C360 230 330 170 360 120C380 90 420 90 430 130C450 110 480 130 470 160C500 170 490 220 460 230C450 ${GY - 40} 420 ${GY - 30} 400 ${GY - 22}Z" fill="#0b1026" opacity=".75"/><circle cx="398" cy="150" r="4" fill="#fde047" class="hd-tw"/><circle cx="430" cy="146" r="4" fill="#fde047" class="hd-tw"/></g>` +
      `<rect y="${GY - 22}" width="${W}" height="${H}" fill="#27274a"/>` +
      [[230, 0], [520, 1.2]].map(([x, d]) => `<g transform="translate(${x} 100)"><path d="M0 0V20" stroke="#78350f" stroke-width="2"/><g class="hd-lantern" style="animation-delay:-${d}s"><circle cy="36" r="30" fill="#fde047" opacity=".14"/><path d="M-10 20H10L13 50H-13Z" fill="#f97316" stroke="#7c2d12" stroke-width="2"/><rect x="-6" y="26" width="12" height="18" rx="2" fill="#fde68a"/></g></g>`).join('') +
      Array.from({ length: 10 }, (_, i) => `<circle class="hd-firefly" cx="${(i * 67 + 30) % W}" cy="${180 + (i * 29) % 110}" r="2.2" style="animation-delay:-${(i * 0.6) % 4}s"/>`).join(''),
    school: () => sky('hdSchSky', '#7dd3fc', '#e0f2fe') + sun(70, 54, 20) + cloud(220, 30, 0.9, 2) + cloud(500, 50, 0.8, 0) +
      `<g transform="translate(400 ${GY - 30})"><rect x="-190" y="-150" width="380" height="150" fill="#fecaca" stroke="#b91c1c" stroke-width="2"/><path d="M-200 -150L0 -190L200 -150Z" fill="#b91c1c"/>${[-160, -110, -60, 40, 90, 140].map((x) => `<rect class="hd-win" x="${x}" y="-130" width="34" height="34" rx="3"/><rect class="hd-win" x="${x}" y="-76" width="34" height="34" rx="3"/>`).join('')}<rect x="-22" y="-70" width="44" height="70" rx="4" fill="#7c2d12"/><rect x="-60" y="-178" width="120" height="22" rx="6" fill="#fff"/><text x="0" y="-162" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c" style="font-family:Vazirmatn,Tahoma,sans-serif">دبستان همدلی</text><path d="M0 -190V-240" stroke="#475569" stroke-width="3"/><g class="hd-flagwave"><path d="M2 -240h34v8H2Z" fill="#16a34a"/><path d="M2 -232h34v8H2Z" fill="#fff"/><path d="M2 -224h34v8H2Z" fill="#dc2626"/></g></g>` +
      ground('#fcd34d', '#f59e0b') + tree(80, GY - 18, 1.1, '#16a34a', 1) + `<g transform="translate(150 ${GY + 12})" stroke="#fff" stroke-width="2.4" fill="none">${[0, 1, 2, 3].map((i) => `<rect x="${i * 28}" y="-10" width="26" height="20"/>`).join('')}</g>`,
    street: () => sky('hdStSky', '#a5f3fc', '#ecfeff') + sun(580, 50, 20) + cloud(120, 36, 1, 1) + cloud(380, 56, 0.8, 3) +
      house(90, GY - 30, 130, 140, '#fde68a', '#b91c1c', 0) + house(260, GY - 30, 120, 120, '#ddd6fe', '#6d28d9') + house(430, GY - 30, 130, 150, '#bbf7d0', '#0f766e', 2) + house(590, GY - 30, 110, 120, '#fecdd3', '#9f1239') +
      `<rect y="${GY - 30}" width="${W}" height="${H}" fill="#d6d3d1"/><rect y="${GY + 6}" width="${W}" height="${H}" fill="#a8a29e"/>` + flowerRow(20, GY - 30, 5, 1) + flowerRow(360, GY - 30, 4, 2) +
      `<g class="hd-cat"><g transform="translate(0 ${GY - 52})"><ellipse rx="12" ry="7" fill="#f97316"/><circle cx="12" cy="-6" r="6" fill="#f97316"/><path d="M8 -11l2 -5l3 4M14 -11l3 -5l1 5" fill="#f97316"/><path class="hd-tail" d="M-12 -2q-10 -10 -4 -18" stroke="#f97316" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`,
    crescent: () => sky('hdCrSky', '#bfdbfe', '#f1f5f9') + cloud(90, 40, 0.9, 0) + cloud(420, 30, 1, 2) +
      `<g transform="translate(470 ${GY - 30})"><rect x="-150" y="-170" width="300" height="170" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><rect x="-150" y="-180" width="300" height="14" fill="#dc2626"/><g transform="translate(-90 -120)"><circle r="26" fill="#fff" stroke="#fecaca" stroke-width="2"/><path d="M8 -18A20 20 0 1 0 8 18A15 15 0 1 1 8 -18Z" fill="#dc2626"/></g><rect x="-118" y="-222" width="236" height="34" rx="10" fill="#fff" stroke="#dc2626" stroke-width="2.5"/><path d="M-110 -188L-104 -180H104L110 -188" fill="#dc2626" opacity=".0"/><path d="M-96 -205m4 -10a11 11 0 1 0 0 20a8.4 8.4 0 1 1 0 -20Z" fill="#dc2626"/><text x="12" y="-198" text-anchor="middle" font-size="19" font-weight="900" fill="#b91c1c" style="font-family:Vazirmatn,Tahoma,sans-serif">جمعیّت هلال احمر</text><path d="M-80 -188V-180M80 -188V-180" stroke="#94a3b8" stroke-width="3"/>${[-120, -60, 0, 60, 120].map((x) => `<rect class="hd-win" x="${x - 14}" y="-76" width="28" height="28" rx="3"/>`).join('')}<rect x="-20" y="-44" width="40" height="44" fill="#475569"/></g>` +
      ground('#e7e5e4', '#a8a29e') + `<g transform="translate(70 ${GY - 6})"><path d="M-60 0L0 -80L60 0Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><path d="M0 -80V0" stroke="#cbd5e1" stroke-width="2"/><g transform="translate(0 -40)"><path d="M5 -11A12 12 0 1 0 5 11A9 9 0 1 1 5 -11Z" fill="#dc2626"/></g></g>`,
    field: () => sky('hdFdSky', '#60a5fa', '#dbeafe') + sun(560, 50, 22) + cloud(120, 30, 1, 0) + cloud(330, 60, 0.8, 2) + bird(240, 70, 1) +
      `<g transform="translate(0 150)">${Array.from({ length: 4 }, (_, r) => `<rect x="0" y="${r * 16}" width="${W}" height="14" fill="${r % 2 ? '#94a3b8' : '#cbd5e1'}"/>`).join('')}${Array.from({ length: 30 }, (_, i) => `<circle class="hd-crowd" cx="${i * 22 + 10}" cy="${(i % 4) * 16 + 2}" r="6" fill="${['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7'][i % 5]}" style="animation-delay:-${(i * 0.13) % 1}s"/>`).join('')}</g>` +
      `<rect y="214" width="${W}" height="${H}" fill="#22c55e"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 80}" y="214" width="40" height="${H}" fill="#16a34a" opacity=".45"/>`).join('')}<path d="M320 214V${H}" stroke="#fff" stroke-width="3"/><ellipse cx="320" cy="290" rx="70" ry="22" stroke="#fff" stroke-width="3" fill="none"/>` +
      `<g transform="translate(40 300)" stroke="#fff" stroke-width="5" fill="none"><path d="M0 0V-80H40V0"/></g><g transform="translate(560 300)" stroke="#fff" stroke-width="5" fill="none"><path d="M0 0V-80H40V0"/></g>`,
    shop: () => room('hdShop', '#e0f2fe', '#bae6fd', '#e2e8f0', '#cbd5e1') +
      [30, 230, 430].map((x, k) => `<g transform="translate(${x} 60)"><rect width="180" height="200" rx="4" fill="#f8fafc" stroke="#94a3b8"/>${[0, 1, 2].map((r) => `<rect x="0" y="${60 + r * 64}" width="180" height="6" fill="#94a3b8"/>` + Array.from({ length: 7 }, (_, i) => `<rect x="${8 + i * 24}" y="${30 + r * 64}" width="18" height="30" rx="3" fill="${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'][(i + r + k) % 6]}"/>`).join('')).join('')}</g>`).join('') +
      `<g transform="translate(320 30)"><rect x="-70" y="-14" width="140" height="26" rx="8" fill="#0284c7"/><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" style="font-family:Vazirmatn,Tahoma,sans-serif">فروشگاه بزرگ</text></g>` +
      [[0, '#64748b'], [5, '#94a3b8'], [10, '#475569']].map(([d, c]) => `<g class="hd-shopper" style="animation-delay:-${d}s"><g transform="translate(0 ${GY - 30})"><circle cy="-70" r="10" fill="${c}" opacity=".55"/><path d="M-12 -58H12L14 -10H-14Z" fill="${c}" opacity=".55"/><g transform="translate(26 -12)"><path d="M-12 -18H12L9 0H-9Z" fill="none" stroke="${c}" stroke-width="2" opacity=".7"/><circle cx="-6" cy="4" r="3" fill="${c}" opacity=".7"/><circle cx="6" cy="4" r="3" fill="${c}" opacity=".7"/></g></g></g>`).join(''),
    workshop: () => room('hdWork', '#ecfccb', '#d9f99d', '#a16207', '#854d0e') +
      `<g transform="translate(320 40)"><rect x="-240" y="0" width="480" height="180" rx="6" fill="#92400e"/><rect x="-232" y="8" width="464" height="164" fill="#fbbf24" opacity=".5"/>` +
      `<g class="hd-sheet"><rect x="-210" y="20" width="130" height="90" fill="#fff" transform="rotate(-3 -145 65)"/><path d="M-196 40h100M-196 54h80M-196 68h96M-196 82h70" stroke="#94a3b8" stroke-width="3" transform="rotate(-3 -145 65)"/></g>` +
      `<g><rect x="-60" y="18" width="130" height="34" rx="4" fill="#e11d48"/><text x="5" y="42" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" style="font-family:Vazirmatn,Tahoma,sans-serif">روزنامهٔ کلاس</text><rect x="-60" y="60" width="60" height="70" fill="#bfdbfe"/><circle cx="-30" cy="90" r="16" fill="#facc15"/><rect x="10" y="60" width="60" height="70" fill="#fff"/><path d="M18 76h44M18 90h36M18 104h44" stroke="#94a3b8" stroke-width="3"/></g>` +
      `<g class="hd-sheet" style="animation-delay:-1.5s"><rect x="100" y="24" width="110" height="120" fill="#fff" transform="rotate(4 155 84)"/><path d="M112 50h80M112 66h60M112 82h84M112 98h50" stroke="#94a3b8" stroke-width="3" transform="rotate(4 155 84)"/></g>${[-145, 5, 155].map((x) => `<circle cx="${x}" cy="22" r="5" fill="#dc2626"/>`).join('')}</g>` +
      `<g transform="translate(560 ${GY - 22})"><rect x="-50" y="-44" width="100" height="10" rx="3" fill="#b45309"/><rect x="-44" y="-34" width="6" height="34" fill="#92400e"/><rect x="38" y="-34" width="6" height="34" fill="#92400e"/>${['#ef4444', '#3b82f6', '#22c55e', '#facc15'].map((c, i) => `<rect x="${-34 + i * 16}" y="-58" width="8" height="16" rx="2" fill="${c}"/>`).join('')}</g>`,
    council: () => room('hdCouncil', '#ede9fe', '#ddd6fe', '#7c3aed', '#6d28d9') +
      `<g transform="translate(320 46)"><rect x="-150" y="-20" width="300" height="40" rx="10" fill="#4c1d95"/><text x="0" y="7" text-anchor="middle" font-size="18" font-weight="900" fill="#fde68a" style="font-family:Vazirmatn,Tahoma,sans-serif">شورا — و أمرهم شوریٰ بینهم</text></g>` +
      windowArt(60, 90, 90, 90) + windowArt(490, 90, 90, 90) +
      `<g transform="translate(320 ${GY - 22})"><ellipse cx="0" cy="-34" rx="200" ry="22" fill="#a16207"/><ellipse cx="0" cy="-38" rx="194" ry="18" fill="#ca8a04"/><path d="M-170 -30V0M170 -30V0" stroke="#78350f" stroke-width="6"/><g transform="translate(0 -60)"><path d="M-10 0L-6 -20H6L10 0Z" fill="#0ea5e9"/>${flowerRow(-16, -18, 3, 2)}</g></g>`
  };
  /* جلوه‌های جاری روی صحنه (بالای همه) */
  const AMB = {
    park: () => `<g class="hd-leaf" style="animation-delay:-1s"><path d="M80 120q6-6 10 0q-6 6-10 0Z" fill="#facc15"/></g><g class="hd-leaf" style="animation-delay:-4s"><path d="M560 120q6-6 10 0q-6 6-10 0Z" fill="#f97316"/></g>`,
    alley: () => `<rect class="hd-night-dim" width="${W}" height="${H}" fill="#0f172a" opacity=".18"/>`,
    fair: () => Array.from({ length: 10 }, (_, i) => `<rect class="hd-conf" x="${(i * 61) % W}" y="-10" width="5" height="8" fill="${['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7'][i % 5]}" style="animation-delay:-${(i * 0.7) % 6}s"/>`).join(''),
    crescent: () => `<g transform="translate(150 ${GY - 6})"><circle class="hd-siren" cx="0" cy="-74" r="6" fill="#ef4444"/></g>`
  };
  function scene(id) { return (SC[id] || SC.home)() + (AMB[id] ? AMB[id]() : ''); }

  /* ───────── وسایل قصه ───────── */
  const P = {
    tablet: () => `<g transform="translate(560 ${GY - 70})"><rect x="-24" y="-18" width="48" height="34" rx="4" fill="#1f2937"/><rect x="-20" y="-14" width="40" height="26" fill="#334155"/><g class="hd-blinkicon"><path d="M-6 -6H6V6H-6Z" fill="#ef4444" opacity=".8"/><path d="M-4 0H4" stroke="#fff" stroke-width="2"/></g></g>`,
    book: () => `<g transform="translate(560 150)"><circle r="30" fill="#fde68a" opacity=".35"/><g class="hd-bookflip"><path d="M-22 0L0 -8L22 0V24L0 16L-22 24Z" fill="#fef3c7" stroke="#92400e" stroke-width="2"/><path d="M0 -8V16" stroke="#92400e" stroke-width="2"/></g></g>`,
    tv: () => `<g transform="translate(560 ${GY - 120})"><rect x="-40" y="-30" width="80" height="54" rx="6" fill="#1f2937"/><rect class="hd-tvscreen" x="-34" y="-24" width="68" height="42" fill="#38bdf8"/><path d="M-12 24L-18 36M12 24L18 36" stroke="#1f2937" stroke-width="4"/><text x="0" y="2" text-anchor="middle" font-size="16" style="font-family:Vazirmatn,Tahoma,sans-serif">📺</text></g>`,
    trophy: () => `<g transform="translate(560 ${GY - 90})"><g class="hd-shine"><circle r="34" fill="#fde047" opacity=".25"/></g><path d="M-16 -20H16V-6Q16 10 0 12Q-16 10 -16 -6Z" fill="#facc15" stroke="#b45309" stroke-width="2"/><path d="M-16 -16Q-28 -16 -26 -4Q-24 4 -14 4M16 -16Q28 -16 26 -4Q24 4 14 4" stroke="#b45309" stroke-width="3" fill="none"/><rect x="-4" y="12" width="8" height="10" fill="#b45309"/><rect x="-14" y="22" width="28" height="8" rx="2" fill="#78350f"/></g>`,
    notebook: () => `<g transform="translate(560 ${GY - 30})"><g class="hd-bob"><rect x="-20" y="-26" width="40" height="30" rx="3" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2" transform="rotate(-12)"/><text x="0" y="-38" text-anchor="middle" font-size="22" font-weight="900" fill="#dc2626" style="font-family:Vazirmatn,Tahoma,sans-serif">؟</text></g></g>`,
    bees: () => `<g transform="translate(560 140)"><path d="M0 -20V0" stroke="#78350f" stroke-width="3"/><ellipse cy="22" rx="24" ry="28" fill="#d97706" stroke="#92400e" stroke-width="2"/>${[8, 18, 28, 38].map((y) => `<path d="M-22 ${y}Q0 ${y + 5} 22 ${y}" stroke="#92400e" stroke-width="2" fill="none"/>`).join('')}<ellipse cy="30" rx="6" ry="5" fill="#451a03"/>${[0, 1.3, 2.6].map((d) => `<g class="hd-bee" style="animation-delay:-${d}s"><g transform="translate(0 30)"><ellipse rx="5" ry="3.6" fill="#facc15"/><path d="M-1 -3.6V3.6M2 -3.4V3.4" stroke="#1f2937" stroke-width="1.4"/><ellipse cx="0" cy="-5" rx="3" ry="2" fill="#e0f2fe" opacity=".9"/></g></g>`).join('')}</g>`,
    pencils: () => `<g transform="translate(560 ${GY - 40})">${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => `<g class="hd-scatter" style="animation-delay:-${i * 0.3}s"><g transform="translate(${-30 + i * 14} ${i % 2 * 6}) rotate(${-30 + i * 15})"><rect x="-3" y="-20" width="6" height="34" fill="${c}"/><path d="M-3 14L0 22L3 14Z" fill="#fde68a"/></g></g>`).join('')}</g>`,
    snack: () => `<g transform="translate(540 ${GY - 6})"><g class="hd-drop"><rect x="-16" y="-14" width="32" height="20" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="2"/><path d="M-12 -8h24" stroke="#fff" stroke-width="2"/></g></g>`,
    bread: () => `<g transform="translate(560 ${GY - 40})"><path d="M-20 0Q-20 -14 0 -14Q20 -14 20 0Z" fill="#d97706" stroke="#92400e" stroke-width="2"/><path d="M-10 -8l4 -4M0 -10l4 -4M10 -8l4 -4" stroke="#fde68a" stroke-width="2"/><g transform="translate(26 -2)"><path d="M0 0l8 -22" stroke="#15803d" stroke-width="3"/><circle cx="8" cy="-24" r="6" fill="#22c55e"/></g></g>`,
    ambulance: () => `<g class="hd-amb"><g transform="translate(0 ${GY + 2})"><rect x="0" y="-56" width="120" height="50" rx="8" fill="#fff" stroke="#dc2626" stroke-width="3"/><path d="M120 -46H144L160 -24V-6H120Z" fill="#fff" stroke="#dc2626" stroke-width="3"/><rect x="128" y="-40" width="16" height="14" fill="#bae6fd"/><path d="M50 -40H70M60 -50V-30" stroke="#dc2626" stroke-width="7"/><circle class="hd-siren" cx="60" cy="-60" r="6" fill="#3b82f6"/><circle cx="30" cy="-4" r="10" fill="#1f2937"/><circle cx="130" cy="-4" r="10" fill="#1f2937"/></g></g>`,
    blood: () => `<g transform="translate(570 160)"><path d="M0 -40V-20" stroke="#64748b" stroke-width="2"/><rect x="-18" y="-20" width="36" height="46" rx="8" fill="#fecaca" stroke="#dc2626" stroke-width="2"/><rect class="hd-fill" x="-14" y="-4" width="28" height="26" rx="5" fill="#dc2626"/><path d="M0 26V60" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4 4" class="hd-flowline"/><g class="hd-beat" transform="translate(0 -60)"><path d="M0 8C-10 0 -8 -10 0 -5C8 -10 10 0 0 8Z" fill="#ef4444"/></g></g>`,
    ball: () => `<g class="hd-roll"><g transform="translate(0 ${GY + 4})"><circle r="12" fill="#fff" stroke="#1f2937" stroke-width="2"/><path d="M0 -5L5 -1L3 5H-3L-5 -1Z" fill="#1f2937"/></g></g>`,
    newspaper: () => `<g transform="translate(560 ${GY - 60})"><g class="hd-bob"><rect x="-26" y="-34" width="52" height="40" fill="#fff" stroke="#64748b" stroke-width="2"/><path d="M-20 -26h40M-20 -16h28M-20 -6h36" stroke="#94a3b8" stroke-width="3"/></g></g>`,
    ballot: () => `<g transform="translate(595 ${GY - 40})"><rect x="-30" y="-50" width="60" height="50" rx="4" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><rect x="-14" y="-52" width="28" height="5" fill="#0369a1"/><text x="0" y="-18" text-anchor="middle" font-size="12" font-weight="900" fill="#0369a1" style="font-family:Vazirmatn,Tahoma,sans-serif">صندوق رأی</text>${[0, 1.2, 2.4].map((d) => `<g class="hd-votepaper" style="animation-delay:-${d}s"><rect x="-8" y="-80" width="16" height="12" fill="#fff" stroke="#64748b"/></g>`).join('')}</g>`
  };
  function prop(id) { return id && P[id] ? P[id]() : ''; }

  /* ───────── شخصیت‌ها ───────── */
  const SKIN = { girl: '#f5cfa8', boy: '#eebf93', child: '#f6d2ae', woman: '#f1c69c', man: '#e2b086', oldwoman: '#f0cba7', oldman: '#e7bd96' };
  const brow = (mood) => ({
    sad: '<path d="M-11 -8Q-7 -9 -3 -12M3 -12Q7 -9 11 -8" stroke="#3b2414" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    angry: '<path d="M-12 -12L-3 -8M12 -12L3 -8" stroke="#3b2414" stroke-width="2.6" stroke-linecap="round"/>',
    frown: '<path d="M-12 -9L-3 -7M12 -9L3 -7" stroke="#3b2414" stroke-width="2.6" stroke-linecap="round"/><path d="M-1 -10V-6M1 -10V-6" stroke="#3b2414" stroke-width=".8" opacity=".5"/>',
    wow: '<path d="M-11 -14Q-7 -17 -3 -14M3 -14Q7 -17 11 -14" stroke="#3b2414" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    scared: '<path d="M-11 -11Q-8 -15 -3 -13M3 -13Q8 -15 11 -11" stroke="#3b2414" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
  }[mood] || '<path d="M-11 -10Q-7 -12 -3 -10M3 -10Q7 -12 11 -10" stroke="#3b2414" stroke-width="1.6" fill="none" stroke-linecap="round"/>');
  function eyes(mood) {
    if (mood === 'happy') return '<path d="M-10 -2Q-6 -7 -2 -2M2 -2Q6 -7 10 -2" stroke="#1f2937" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    if (mood === 'shy') return '<path d="M-10 -3Q-6 1 -2 -3M2 -3Q6 1 10 -3" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round"/>';
    if (mood === 'wow' || mood === 'scared') {
      const p = mood === 'scared' ? 1.5 : 2.4;
      return `<g class="hd-eyes"><circle cx="-6" cy="-3" r="4.6" fill="#fff" stroke="#1f2937" stroke-width="1"/><circle cx="6" cy="-3" r="4.6" fill="#fff" stroke="#1f2937" stroke-width="1"/><circle cx="-6" cy="-3" r="${p}" fill="#1f2937"/><circle cx="6" cy="-3" r="${p}" fill="#1f2937"/></g>`;
    }
    if (mood === 'frown' || mood === 'angry') return '<g class="hd-eyes"><ellipse cx="-6" cy="-2" rx="2.4" ry="2.2" fill="#1f2937"/><ellipse cx="6" cy="-2" rx="2.4" ry="2.2" fill="#1f2937"/></g>';
    const dy = mood === 'sad' ? 0 : -2;
    return `<g class="hd-eyes"><ellipse cx="-6" cy="${dy}" rx="2.4" ry="2.9" fill="#1f2937"/><ellipse cx="6" cy="${dy}" rx="2.4" ry="2.9" fill="#1f2937"/><circle cx="-5.2" cy="${dy - 1}" r=".9" fill="#fff"/><circle cx="6.8" cy="${dy - 1}" r=".9" fill="#fff"/></g>`;
  }
  function mouth(mood) {
    switch (mood) {
      case 'happy': return '<path class="hd-mouth" d="M-7 4Q0 13 7 4Z" fill="#7a2e1f"/><path d="M-4 8Q0 10 4 8" stroke="#f87171" stroke-width="1.8" fill="none"/>';
      case 'sad': return '<path class="hd-mouth" d="M-5 9Q0 4 5 9" stroke="#7a2e1f" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case 'wow': return '<ellipse class="hd-mouth" cx="0" cy="7" rx="3.6" ry="4.6" fill="#7a2e1f"/>';
      case 'angry': return '<path class="hd-mouth" d="M-6 9Q0 3 6 9Z" fill="#7a2e1f"/><path d="M-4 7.4H4" stroke="#fff" stroke-width="1.6"/>';
      case 'scared': return '<path class="hd-mouth" d="M-6 8Q-3 5 0 8T6 8" stroke="#7a2e1f" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case 'shy': return '<path class="hd-mouth" d="M-3 6Q0 8 3 6" stroke="#7a2e1f" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      case 'frown': return '<path class="hd-mouth" d="M-5 8Q0 6 5 8" stroke="#7a2e1f" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      default: return '<path class="hd-mouth" d="M-6 5Q0 11 6 5" stroke="#7a2e1f" stroke-width="2" fill="none" stroke-linecap="round"/>';
    }
  }
  function moodFx(mood) {
    if (mood === 'sad') return '<path class="hd-tear" d="M-7 2q-2 4 0 6q2 -2 0 -6Z" fill="#60a5fa"/>';
    if (mood === 'angry') return '<g class="hd-steam2"><circle cx="-16" cy="-22" r="3" fill="#cbd5e1"/><circle cx="16" cy="-22" r="3" fill="#cbd5e1"/></g><circle cx="-10" cy="4" r="4" fill="#ef4444" opacity=".35"/><circle cx="10" cy="4" r="4" fill="#ef4444" opacity=".35"/>';
    if (mood === 'scared') return '<path class="hd-sweat" d="M12 -12q-3 5 0 7q3 -2 0 -7Z" fill="#7dd3fc"/>';
    if (mood === 'shy') return '<ellipse cx="-10" cy="4" rx="4.6" ry="2.8" fill="#fb7185" opacity=".7"/><ellipse cx="10" cy="4" rx="4.6" ry="2.8" fill="#fb7185" opacity=".7"/><path d="M-12 4l2-2M-9 5l2-2M8 5l2-2M11 4l2-2" stroke="#e11d48" stroke-width=".8"/>';
    if (mood === 'wow') return '<g class="hd-pop"><path d="M-22 -24l-4-6M22 -24l4-6M0 -30v-7" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/></g>';
    return '<ellipse cx="-10" cy="4" rx="3.6" ry="2.2" fill="#fb7185" opacity=".4"/><ellipse cx="10" cy="4" rx="3.6" ry="2.2" fill="#fb7185" opacity=".4"/>';
  }
  /* سر (مرکز ۰،۰) — برای چهره‌های بازی هم استفاده می‌شود */
  function head(c, mood) {
    const sk = SKIN[c.kind] || SKIN.boy, k = c.kind;
    let back = '', front = '';
    if (k === 'girl' || k === 'woman' || k === 'oldwoman') {
      const sc = c.scarf || '#7c3aed';
      const long = k === 'girl' ? 30 : 36;
      back = `<path d="M-21 0C-23 -16 -14 -24 0 -24C14 -24 23 -16 21 0C22 12 24 ${long - 8} 26 ${long}Q0 ${long + 8} -26 ${long}C-24 ${long - 8} -22 12 -21 0Z" fill="${sc}"/>`;
      front = `<path d="M-15 -2C-16 -14 -9 -18 0 -18C9 -18 16 -14 15 -2" stroke="${sc}" stroke-width="5" fill="none"/>` + (k === 'oldwoman' ? `<g opacity=".5">${[[-16, 14], [14, 18], [-8, 26], [10, 4], [-18, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#a78bfa"/>`).join('')}</g>` : `<path d="M-10 -16Q0 -20 10 -16" stroke="#fff" stroke-width="1.6" opacity=".35" fill="none"/>`);
    } else if (k === 'oldman') {
      back = `<circle cx="-16" cy="2" r="4.6" fill="${sk}"/><circle cx="16" cy="2" r="4.6" fill="${sk}"/>`;
      front = `<path d="M-15 -4Q-16 -10 -12 -12M15 -4Q16 -10 12 -12" stroke="${c.hair}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-11 -14Q0 -24 11 -14Q0 -18 -11 -14Z" fill="#f8fafc"/><path d="M-13 6Q-12 22 0 24Q12 22 13 6Q8 12 0 12Q-8 12 -13 6Z" fill="${c.hair}"/>`;
    } else {
      back = `<circle cx="-16" cy="1" r="4.6" fill="${sk}"/><circle cx="16" cy="1" r="4.6" fill="${sk}"/>`;
      front = `<path d="M-17 -2Q-19 -22 0 -22Q19 -22 17 -2Q15 -12 9 -13Q4 -9 -2 -14Q-8 -9 -14 -12Q-16 -7 -17 -2Z" fill="${c.hair || '#3b2414'}"/>` + (k === 'man' ? `<path d="M-13 6Q-12 18 0 19Q12 18 13 6Q8 11 0 11Q-8 11 -13 6Z" fill="${c.hair || '#3b2414'}" opacity=".85"/>` : '');
    }
    const r = k === 'girl' || k === 'woman' || k === 'oldwoman' ? 15.5 : 17;
    return back + `<ellipse cx="0" cy="0" rx="${r}" ry="${r + 0.6}" fill="${sk}"/>` + (k === 'oldwoman' || k === 'oldman' ? '<path d="M-9 -9q3 1 6 0M3 -9q3 1 6 0" stroke="#c08457" stroke-width=".8" fill="none" opacity=".6"/>' : '') + front +
      `<g class="hd-face hd-m-${mood || 'calm'}">${brow(mood)}${eyes(mood)}${moodFx(mood)}${mouth(mood)}</g>`;
  }
  /* بدن کامل (پا روی ۰) */
  function person(c, x, y, s, opts) {
    const o = opts || {}, i = o.idx || 0, mood = o.mood || 'calm', sk = SKIN[c.kind] || SKIN.boy, k = c.kind;
    const girl = k === 'girl' || k === 'woman' || k === 'oldwoman';
    const scale = s * (k === 'child' ? 0.8 : (k === 'woman' || k === 'man' || k === 'oldman' || k === 'oldwoman') ? 1.16 : 1);
    const d = ((i * 0.83) % 3).toFixed(2);
    const hem = girl ? -24 : -34;
    const legs = `<g class="hd-leg l"><rect x="-11" y="-36" width="9" height="34" rx="4" fill="${c.pants || '#334155'}"/><ellipse cx="-7" cy="-1.5" rx="8" ry="4" fill="#3b2b2b"/></g><g class="hd-leg r"><rect x="2" y="-36" width="9" height="34" rx="4" fill="${c.pants || '#334155'}"/><ellipse cx="7" cy="-1.5" rx="8" ry="4" fill="#3b2b2b"/></g>`;
    const wave = o.wave ? ' wave' : '';
    const armL = `<g class="hd-arm l"><rect x="-23" y="-66" width="9" height="30" rx="4.5" fill="${c.shirt}" transform="rotate(10 -18 -66)"/><circle cx="-13" cy="-36" r="4.6" fill="${sk}"/></g>`;
    const armR = `<g class="hd-arm r${wave}" style="animation-delay:-${d}s"><rect x="14" y="-66" width="9" height="30" rx="4.5" fill="${c.shirt}" transform="rotate(-10 18 -66)"/><circle cx="13" cy="-36" r="4.6" fill="${sk}"/></g>`;
    const body = girl
      ? `<path d="M-15 -60Q-15 -70 -6 -70H6Q15 -70 15 -60L20 ${hem}Q0 ${hem + 6} -20 ${hem}Z" fill="${c.shirt}"/><path d="M-18 ${hem - 10}H18" stroke="#fff" stroke-width="1.4" opacity=".3"/>`
      : `<path d="M-15 -60Q-15 -70 -6 -70H6Q15 -70 15 -60L14 ${hem}Q0 ${hem + 4} -14 ${hem}Z" fill="${c.shirt}"/><path d="M-6 -70L0 -62L6 -70" fill="#fff" opacity=".8"/>` + (c.vest ? `<path d="M-15 -60H15L14 ${hem}H-14Z" fill="#dc2626"/><path d="M-12 -46H12" stroke="#fde047" stroke-width="3"/><g transform="translate(0 -56)"><path d="M3 -5A6 6 0 1 0 3 5A4.4 4.4 0 1 1 3 -5Z" fill="#fff"/></g>` : '');
    const cane = c.cane ? '<path d="M20 -50L28 0" stroke="#6d4c2f" stroke-width="3.4" stroke-linecap="round"/><path d="M20 -50q-2 -8 6 -8" stroke="#6d4c2f" stroke-width="3.4" fill="none" stroke-linecap="round"/>' : '';
    const enter = (0.15 + i * 0.14).toFixed(2), wx = (x < W / 2 ? -1 : 1) * 70;
    const fxm = mood === 'scared' ? ' tremble' : mood === 'happy' ? ' hop' : mood === 'angry' ? ' stomp' : '';
    return `<g class="hd-person" data-id="${c.id}" transform="translate(${R1(x)} ${R1(y)}) scale(${R1(scale * 100) / 100})"><g class="hd-in" style="--wx:${wx}px;animation-delay:${enter}s">` +
      `<ellipse class="hd-shadow" cx="0" cy="0" rx="24" ry="5" fill="#000" opacity=".16"/>` +
      `<g class="hd-p${fxm}" style="animation-delay:-${d}s">${legs}${armL}${o.wave ? '' : armR}${body}<rect x="-4" y="-76" width="8" height="8" rx="3" fill="${sk}"/>${o.wave ? armR : ''}${cane}` +
      `<g class="hd-head" style="animation-delay:-${d}s"><g transform="translate(0 -92)">${head(c, mood)}</g></g></g>` +
      `<g class="hd-say" transform="translate(${x < W / 2 ? 18 : -18} -128)"><g class="hd-say-in"><path d="M-18 -14H18Q24 -14 24 -8V4Q24 10 18 10H4L-2 18L-4 10H-18Q-24 10 -24 4V-8Q-24 -14 -18 -14Z" fill="#fff" stroke="#334155" stroke-width="1.6"/><circle class="hd-dot" cx="-9" cy="-2" r="2.6" fill="#334155"/><circle class="hd-dot" cx="0" cy="-2" r="2.6" fill="#334155" style="animation-delay:.15s"/><circle class="hd-dot" cx="9" cy="-2" r="2.6" fill="#334155" style="animation-delay:.3s"/></g></g></g></g>`;
  }
  function slots(n) {
    if (n <= 1) return [W / 2];
    if (n === 2) return [220, 420];
    return [160, 320, 480];
  }
  /* یک قاب قصه: صحنه + شخصیت‌ها (با حالت هرکدام) + وسیله */
  function panel(p, cast, label) {
    const people = (p.cast || []).map((id) => cast.find((c) => c.id === id)).filter(Boolean);
    const xs = slots(people.length);
    const moods = p.mood || {};
    const ppl = people.map((c, i) => person(c, xs[i], GY, 1.3, { idx: i, mood: moods[c.id] || 'calm', wave: i === 0 && !moods[c.id] })).join('');
    const z = ++uid;
    return `<svg class="hd-panel-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label || ''}" preserveAspectRatio="xMidYMid slice" data-z="${z}">${scene(p.scene)}${prop(p.prop)}${ppl}</svg>`;
  }
  /* چهرهٔ بزرگ برای بازی «چهره‌ها چه می‌گویند؟» */
  const FACE_KID = [
    { kind: 'boy', hair: '#3b2414' }, { kind: 'girl', scarf: '#0ea5e9' }, { kind: 'boy', hair: '#111827' }, { kind: 'girl', scarf: '#e11d48' },
    { kind: 'boy', hair: '#4a2c17' }, { kind: 'girl', scarf: '#16a34a' }, { kind: 'boy', hair: '#1f2937' }
  ];
  function face(mood, k) {
    const c = FACE_KID[(k || 0) % FACE_KID.length];
    const fx = mood === 'scared' ? ' tremble' : mood === 'happy' ? ' hop' : mood === 'angry' ? ' stomp' : '';
    return `<svg class="hd-bigface" viewBox="-34 -34 68 68" aria-hidden="true" focusable="false"><circle r="33" fill="#fff" opacity=".7"/><g class="hd-p${fx}"><g transform="translate(0 4)">${head(c, mood)}</g></g></svg>`;
  }
  /* صورت کوچک داخل کارت موقعیت */
  function mini(ids, cast) {
    const ppl = (ids || []).map((id) => cast.find((c) => c.id === id)).filter(Boolean).slice(0, 2);
    if (!ppl.length) return '';
    return `<svg class="hd-mini" viewBox="${ppl.length > 1 ? '-60' : '-30'} -32 ${ppl.length > 1 ? 120 : 60} 60" aria-hidden="true" focusable="false">${ppl.map((c, i) => `<g transform="translate(${ppl.length > 1 ? (i ? 28 : -28) : 0} 0)">${head(c, 'calm')}</g>`).join('')}</svg>`;
  }
  return { W, H, GY, scene, prop, person, panel, face, head, mini, tree, cloud, house, sun, bird, butterfly, flowerRow };
})();
