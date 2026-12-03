/* شهر قصه‌ها — نقاشی‌های SVG: صحنه‌های هر درس، شخصیت‌ها (با کلاه، ردا، شنل و گردن‌آویز) و موجودات قصه
   (بلبل، چنار، کدو، سیمرغ، کاج، مور) با حالت‌های چهره و حرکت؛ شخصیت‌ها نفس می‌کشند، پلک می‌زنند، هنگام حرف زدن
   دهانشان تکان می‌خورد و هر احساس حرکت خودش را دارد. انیمیشن CSS فقط روی گروه‌های تودرتوی بدون transform است.
   با «کاهش حرکت» همه ثابت می‌مانند. */
window.GhessehaArt = (function () {
  'use strict';
  const W = 640, H = 360, GY = 318;
  const R1 = (v) => Math.round(v * 10) / 10;
  let uid = 0;

  /* ───────── اجزای منظره ───────── */
  const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  const sun = (x, y, r) => `<g transform="translate(${x} ${y})"><g class="gh-spin">${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r - 5}L3.4 ${-r - 16}H-3.4Z" fill="#fde047" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="${r}" fill="#facc15"/><circle r="${r * 0.72}" fill="#fde68a"/></g>`;
  const cloud = (x, y, s, k) => `<g class="gh-cloud" style="animation-duration:${30 + (k % 4) * 7}s;animation-delay:-${(k * 6) % 30}s"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 18a14 14 0 0 1 14-16 20 20 0 0 1 36 2 13 13 0 0 1 10 24H4a9 9 0 0 1-4-10z" fill="#fff" opacity=".93"/></g></g>`;
  const tree = (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="5" fill="#000" opacity=".1"/><path d="M-5 0 L-4 -40 H4 L5 0Z" fill="#8b5a2b"/><g class="gh-sway" style="animation-delay:-${(k || 0) * 0.8}s"><circle cx="0" cy="-56" r="26" fill="${c}"/><circle cx="-18" cy="-42" r="17" fill="${c}"/><circle cx="18" cy="-42" r="17" fill="${c}"/><circle cx="-8" cy="-66" r="9" fill="#fff" opacity=".16"/></g></g>`;
  const bush = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-12" cy="-8" r="12" fill="${c}"/><circle cx="6" cy="-12" r="15" fill="${c}"/><circle cx="20" cy="-6" r="10" fill="${c}"/><circle cx="2" cy="-18" r="4" fill="#fff" opacity=".16"/></g>`;
  const flowerRow = (x0, y, n, k) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x0 + i * 16} ${y + (i % 2) * 3})"><path d="M0 0V-12" stroke="#15803d" stroke-width="2"/><g class="gh-bob" style="animation-delay:-${((k || 0) + i) * 0.4}s"><circle cy="-14" r="5" fill="${['#f472b6', '#facc15', '#a855f7', '#fb7185', '#fb923c'][(i + (k || 0)) % 5]}"/><circle cy="-14" r="2" fill="#fff"/></g></g>`).join('');
  const bird = (x, y, d) => `<g transform="translate(${x} ${y})"><g class="gh-fly" style="animation-delay:-${d}s"><g class="gh-flap"><path d="M-8 0q4-6 8 0q4-6 8 0" stroke="#334155" stroke-width="2" fill="none" stroke-linecap="round"/></g></g></g>`;
  const house = (x, y, w, h, wall, roof, k) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${wall}" stroke="rgba(0,0,0,.18)"/><path d="M${-w / 2 - 8} ${-h}L0 ${-h - w * 0.42}L${w / 2 + 8} ${-h}Z" fill="${roof}"/><rect class="gh-win" x="${-w / 2 + 8}" y="${-h + 12}" width="${w * 0.24}" height="${w * 0.22}" rx="2"/><rect class="gh-win" x="${w / 2 - 8 - w * 0.24}" y="${-h + 12}" width="${w * 0.24}" height="${w * 0.22}" rx="2"/><rect x="-7" y="-26" width="14" height="26" rx="2" fill="#92400e"/><circle cx="4" cy="-13" r="1.4" fill="#fde68a"/>${k != null ? `<rect x="${w / 4}" y="${-h - w * 0.32}" width="7" height="14" fill="#7c2d12"/><circle class="gh-smoke" cx="${w / 4 + 3.5}" cy="${-h - w * 0.36}" r="4" style="animation-delay:-${k}s"/><circle class="gh-smoke" cx="${w / 4 + 3.5}" cy="${-h - w * 0.36}" r="3" style="animation-delay:-${k + 1.5}s"/>` : ''}</g>`;
  const ground = (c1, c2) => `<rect y="${GY - 18}" width="${W}" height="${H - GY + 18}" fill="${c1}"/><rect y="${GY + 14}" width="${W}" height="${H - GY}" fill="${c2}"/>`;
  const butterfly = (x, y, c, d) => `<g transform="translate(${x} ${y})"><g class="gh-wander" style="animation-delay:-${d}s"><g class="gh-wing"><path d="M0 0C-8-10-14-4-9 2C-6 5-2 3 0 0ZM0 0C8-10 14-4 9 2C6 5 2 3 0 0Z" fill="${c}"/></g><path d="M0-3V4" stroke="#3f2a1d" stroke-width="1.6"/></g></g>`;
  const stars = (n, h) => Array.from({ length: n }, (_, i) => `<circle class="gh-tw" cx="${(i * 97 + 13) % W}" cy="${(i * 53) % h + 8}" r="${i % 3 ? 1.2 : 2}" fill="#fff" style="animation-delay:-${(i * 0.37) % 3}s"/>`).join('');
  /* اتاق: دیوار، کف، پنجرهٔ رو به آسمان، قاب و گلدان */
  const room = (id, wall, wall2, floor, floor2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${wall2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>` +
    `<rect y="${GY - 22}" width="${W}" height="${H - GY + 22}" fill="${floor}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 80 - 40} ${H}L${i * 80 + 10} ${GY - 22}" stroke="${floor2}" stroke-width="2"/>`).join('')}<rect y="${GY - 26}" width="${W}" height="6" fill="rgba(0,0,0,.12)"/>`;
  const windowArt = (x, y, w, h, night) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="6" fill="#fffbeb" stroke="#b45309" stroke-width="2"/><rect width="${w}" height="${h}" fill="${night ? '#1e293b' : '#bae6fd'}"/>${night ? `<circle cx="${w * 0.7}" cy="${h * 0.3}" r="9" fill="#fef9c3"/>` : `<circle cx="${w * 0.75}" cy="${h * 0.3}" r="10" fill="#fde047"/><g class="gh-cloud" style="animation-duration:18s"><path d="M${w * 0.1} ${h * 0.55}a8 8 0 0 1 16-2 6 6 0 0 1 10 6H${w * 0.1}z" fill="#fff"/></g>`}<path d="M${w / 2} 0V${h}M0 ${h / 2}H${w}" stroke="#b45309" stroke-width="3"/><g class="gh-curtain"><path d="M-6 -8Q${w * 0.18} ${h * 0.5} -2 ${h + 8}H-12V-8Z" fill="#f472b6"/></g><g class="gh-curtain r"><path d="M${w + 6} -8Q${w * 0.82} ${h * 0.5} ${w + 2} ${h + 8}H${w + 12}V-8Z" fill="#f472b6"/></g></g>`;
  const plant = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-12 0L-9 -20H9L12 0Z" fill="#c2410c"/><g class="gh-sway"><path d="M0 -20C-14 -36 -18 -50 -6 -58C-2 -46 0 -34 0 -20ZM0 -20C12 -38 20 -46 14 -60C4 -50 2 -34 0 -20ZM0 -20C-2 -40 4 -60 0 -70C-6 -56 -4 -38 0 -20Z" fill="#16a34a"/></g></g>`;
  const frame = (x, y, inner) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-20" width="52" height="40" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="3"/>${inner || '<path d="M-20 14L-6 -2L4 8L10 2L20 14Z" fill="#4ade80"/><circle cx="12" cy="-8" r="5" fill="#facc15"/>'}</g>`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 -60V0" stroke="#78350f" stroke-width="3"/><g class="gh-lamp"><path d="M-12 -60L-6 -76H6L12 -60Z" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/><circle cy="-58" r="18" fill="#fef9c3" opacity=".3"/></g></g>`;

  /* ───────── اجزای تازهٔ شهر قصه‌ها ───────── */
  const FONT = 'style="font-family:Vazirmatn,Tahoma,sans-serif"';
  const mount = (pts, c, snow) => `<path d="M${pts}Z" fill="${c}"/>` + (snow ? `<path d="M${snow}Z" fill="#f8fafc" opacity=".92"/>` : '');
  const waves = (y, c, n, k) => Array.from({ length: n || 3 }, (_, r) => `<g class="gh-seawave" style="animation-delay:-${(r + (k || 0)) * 0.9}s"><path d="M-40 ${y + r * 12}${Array.from({ length: 12 }, (_, i) => ` q15 ${i % 2 ? 5 : -5} 30 0`).join('')}" stroke="${c}" stroke-width="2.2" fill="none" opacity="${0.75 - r * 0.18}" stroke-linecap="round"/></g>`).join('');
  const palm = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0Q-8 -50 4 -96" stroke="#8b5a2b" stroke-width="8" fill="none" stroke-linecap="round"/><g transform="translate(4 -96)"><g class="gh-palm" style="animation-delay:-${k || 0}s">${[-150, -115, -70, -30, 10, 40].map((a) => `<path d="M0 0Q22 -10 46 8Q22 2 0 4Z" fill="${a % 20 ? '#15803d' : '#16a34a'}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#a16207"/></g></g></g>`;
  const cypress = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-10" width="6" height="12" fill="#78350f"/><g class="gh-sway2" style="animation-delay:-${(k || 0) * 0.7}s"><path d="M0 -112C14 -80 16 -34 10 -8H-10C-16 -34 -14 -80 0 -112Z" fill="#166534"/><path d="M0 -104C6 -80 7 -40 4 -12" stroke="#22c55e" stroke-width="3" fill="none" opacity=".45"/></g></g>`;
  const blossom = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0L-4 -40Q-14 -52 -24 -56M-4 -40Q4 -56 18 -60M-4 -30Q-10 -34 -16 -34" stroke="#7c4a2d" stroke-width="5" fill="none" stroke-linecap="round"/><g class="gh-sway2" style="animation-delay:-${(k || 0) * 0.6}s">${[[-24, -60, 15], [16, -64, 17], [-4, -72, 16], [-14, -46, 11], [8, -48, 12], [-30, -44, 9]].map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 ? '#fbcfe8' : '#f9a8d4'}"/>`).join('')}${[[-20, -66], [12, -70], [0, -60], [-8, -78], [20, -54]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.6" fill="#fff"/>`).join('')}</g></g>`;
  const pine = (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-14" width="8" height="14" fill="#78350f"/><g class="gh-sway2" style="animation-delay:-${(k || 0) * 0.5}s"><path d="M0 -96L22 -54H12L28 -26H16L32 0H-32L-16 -26H-28L-12 -54H-22Z" fill="${c || '#166534'}"/></g></g>`;
  const dome = (x, y, r, c, c2) => `<g transform="translate(${x} ${y})"><rect x="${-r * 0.9}" y="-12" width="${r * 1.8}" height="14" fill="#e7d3a8"/><path d="M${-r} -10Q${-r} ${-r * 1.5} 0 ${-r * 1.75}Q${r} ${-r * 1.5} ${r} -10Z" fill="${c}"/><path d="M${-r * 0.55} -12Q${-r * 0.5} ${-r * 1.25} 0 ${-r * 1.55}" stroke="${c2}" stroke-width="3" fill="none" opacity=".6"/>${Array.from({ length: 5 }, (_, i) => `<circle cx="${-r * 0.6 + i * r * 0.3}" cy="${-r * 0.75 - Math.sin((i / 4) * Math.PI) * r * 0.45}" r="${r * 0.07}" fill="${c2}"/>`).join('')}<path d="M0 ${-r * 1.75}V${-r * 2}" stroke="#ca8a04" stroke-width="2.4"/><circle cy="${-r * 2.05}" r="3" fill="#facc15"/></g>`;
  const minaret = (x, y, h, c) => `<g transform="translate(${x} ${y})"><rect x="-7" y="${-h}" width="14" height="${h}" fill="${c}"/>${[0.3, 0.55, 0.8].map((f) => `<rect x="-7" y="${-h * f}" width="14" height="4" fill="#1e3a8a" opacity=".55"/>`).join('')}<rect x="-11" y="${-h - 6}" width="22" height="8" rx="2" fill="#e7d3a8"/><path d="M-7 ${-h - 6}Q0 ${-h - 30} 7 ${-h - 6}Z" fill="${c}"/></g>`;
  const adobe = (x, y, w, h, c, k) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${c}" stroke="rgba(120,53,15,.25)"/><path d="M${-w / 2 - 3} ${-h}H${w / 2 + 3}" stroke="#a16207" stroke-width="4"/><path d="M-8 0V-22Q0 -32 8 -22V0Z" fill="#7c2d12"/>${w > 70 ? `<path d="M${-w / 2 + 10} ${-h + 14}h12v14h-12zM${w / 2 - 22} ${-h + 14}h12v14h-12z" class="gh-winw"/>` : ''}${k != null ? `<g transform="translate(${w / 4} ${-h})"><rect x="-9" y="-30" width="18" height="30" fill="${c}" stroke="rgba(120,53,15,.25)"/><path d="M-6 -26V-8M0 -26V-8M6 -26V-8" stroke="#7c2d12" stroke-width="2"/></g>` : ''}</g>`;
  const arch = (x, y, w, h, c, inner) => `<g transform="translate(${x} ${y})"><path d="M${-w / 2} 0V${-h + w / 2}Q${-w / 2} ${-h} 0 ${-h - 6}Q${w / 2} ${-h} ${w / 2} ${-h + w / 2}V0Z" fill="${c}"/>${inner || ''}</g>`;
  const sign = (x, y, w, t, bg, fg, fs) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-15" width="${w}" height="28" rx="8" fill="${bg}" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/><text x="0" y="5" text-anchor="middle" font-size="${fs || 14}" font-weight="900" fill="${fg}" ${FONT}>${t}</text></g>`;
  const rainDrops = (n, x0, w, y0, h, k) => Array.from({ length: n }, (_, i) => `<path class="gh-rain" d="M${x0 + ((i * 53 + (k || 0) * 17) % w)} ${y0 + ((i * 37) % h)}l-5 14" stroke="#93c5fd" stroke-width="2" stroke-linecap="round" style="animation-delay:-${((i * 0.13) % 1).toFixed(2)}s"/>`).join('');
  const gull = (x, y, d) => `<g transform="translate(${x} ${y})"><g class="gh-glide" style="animation-delay:-${d}s"><g class="gh-flap"><path d="M-10 0q5-7 10 0q5-7 10 0" stroke="#f8fafc" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g></g>`;
  const iranFlag = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M0 0V-110" stroke="#94a3b8" stroke-width="3"/><circle cy="-112" r="3" fill="#facc15"/><g transform="translate(0 -108)"><g class="gh-flagwave" style="animation-delay:-${k || 0}s"><rect width="58" height="12" fill="#16a34a"/><rect y="12" width="58" height="12" fill="#fff"/><rect y="24" width="58" height="12" fill="#dc2626"/><circle cx="29" cy="18" r="4" fill="none" stroke="#dc2626" stroke-width="1.6"/></g></g></g>`;
  const carpet = (x, y, w, h, c) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="${c}"/><rect x="${-w / 2 + 6}" y="${-h / 2 + 4}" width="${w - 12}" height="${h - 8}" rx="3" fill="none" stroke="#fde68a" stroke-width="2"/><ellipse rx="${w * 0.16}" ry="${h * 0.26}" fill="#1e3a8a" opacity=".7"/><ellipse rx="${w * 0.08}" ry="${h * 0.13}" fill="#fde68a"/></g>`;
  const niche = (x, y, w, h, fill, inner) => `<g transform="translate(${x} ${y})"><path d="M${-w / 2} 0V${-h + w / 2}Q${-w / 2} ${-h} 0 ${-h - 4}Q${w / 2} ${-h} ${w / 2} ${-h + w / 2}V0Z" fill="${fill}" stroke="rgba(120,53,15,.35)" stroke-width="2"/>${inner || ''}</g>`;
  const pole = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0V-150" stroke="#78350f" stroke-width="6"/><path d="M-22 -138H22M-16 -124H16" stroke="#78350f" stroke-width="4"/>${[-20, -8, 8, 20].map((dx) => `<circle cx="${dx}" cy="-141" r="2.4" fill="#e2e8f0"/>`).join('')}</g>`;
  const grassBlade = (x, y, h, c, k) => `<g transform="translate(${x} ${y})"><g class="gh-sway2" style="animation-delay:-${(k || 0) * 0.4}s"><path d="M-6 0Q-4 ${-h * 0.6} ${k % 2 ? 10 : -10} ${-h}Q2 ${-h * 0.5} 6 0Z" fill="${c}"/></g></g>`;
  const floatLetters = (chars, y0) => chars.map((ch, i) => `<g transform="translate(${40 + ((i * 97) % 560)} ${y0 + ((i * 41) % 60)})"><text class="gh-letter" style="animation-delay:-${(i * 0.9).toFixed(1)}s;font-family:Vazirmatn,Tahoma,sans-serif" font-size="${18 + (i % 3) * 6}" font-weight="900" fill="${['#f59e0b', '#ec4899', '#8b5cf6', '#0ea5e9', '#10b981'][i % 5]}" text-anchor="middle">${ch}</text></g>`).join('');

  /* ───────── صحنه‌ها ───────── */
  const SC = {
    /* دروازهٔ شهر قصه‌ها: سردرِ کاشی‌کاری، برج‌های کتابی و پرچم‌ها */
    gate: () => sky('ghGateSky', '#fbcfe8', '#fef3c7') + sun(560, 70, 24) + cloud(70, 40, 1, 0) + cloud(380, 24, 0.8, 2) + bird(250, 60, 1) + bird(300, 80, 3) +
      mount('0 250L80 190L170 240L260 180L360 236L470 176L560 230L640 196V300H0', '#c4b5fd') +
      `<g transform="translate(320 ${GY - 16})">` +
      `<rect x="-210" y="-150" width="70" height="150" fill="#fde68a" stroke="#b45309" stroke-width="2"/><rect x="140" y="-150" width="70" height="150" fill="#fde68a" stroke="#b45309" stroke-width="2"/>` +
      [-175, 175].map((x) => `<g transform="translate(${x} -150)">${['#ef4444', '#3b82f6', '#22c55e', '#a855f7'].map((c, i) => `<rect x="${-30 + i * 15}" y="-26" width="13" height="26" rx="2" fill="${c}"/>`).join('')}<path d="M-34 -26H34" stroke="#92400e" stroke-width="3"/></g>`).join('') +
      `<path d="M-140 0V-180H140V0Z" fill="#1e40af"/><path d="M-140 -180H140" stroke="#facc15" stroke-width="5"/>` +
      Array.from({ length: 7 }, (_, i) => `<g transform="translate(${-120 + i * 40} -160)"><path d="M0 -12L10 0L0 12L-10 0Z" fill="#38bdf8"/><circle r="3" fill="#fde68a"/></g>`).join('') +
      `<path d="M-90 0V-90Q-90 -150 0 -158Q90 -150 90 -90V0Z" fill="#fef3c7"/><path d="M-76 0V-88Q-76 -138 0 -144Q76 -138 76 -88V0Z" fill="url(#ghGateIn)"/>` +
      `<defs><linearGradient id="ghGateIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#fb923c"/></linearGradient></defs>` +
      `<g class="gh-glow"><circle cy="-70" r="46" fill="#fff7ed" opacity=".55"/></g><g class="gh-bookflip"><path d="M-30 -70L0 -80L30 -70V-40L0 -50L-30 -40Z" fill="#fff" stroke="#b45309" stroke-width="2"/><path d="M0 -80V-50" stroke="#b45309" stroke-width="2"/></g>` +
      `<rect x="-110" y="-206" width="220" height="30" rx="10" fill="#7c2d12"/><text x="0" y="-185" text-anchor="middle" font-size="18" font-weight="900" fill="#fde68a" ${FONT}>شهر قصه‌ها</text></g>` +
      iranFlag(108, GY - 186, 0.7, 0) + iranFlag(472, GY - 186, 0.7, 0.5) +
      `<rect y="${GY - 18}" width="${W}" height="${H - GY + 18}" fill="#d9b382"/>` + Array.from({ length: 12 }, (_, i) => `<ellipse cx="${i * 56 + 20}" cy="${GY + 6 + (i % 2) * 14}" rx="22" ry="6" fill="#c08a52" opacity=".55"/>`).join('') +
      flowerRow(10, GY - 16, 5, 0) + flowerRow(560, GY - 16, 5, 2),
    /* کوه و دریاچه */
    nature: () => sky('ghNatSky', '#7dd3fc', '#e0f2fe') + sun(90, 64, 24) + cloud(240, 36, 1, 0) + cloud(470, 54, 0.8, 1) + bird(380, 70, 0) + bird(420, 90, 2) +
      mount('0 230L110 110L190 200L300 80L410 210L500 130L640 220V260H0', '#64748b', '260 92L300 80L338 120L316 112L300 124L284 110') + mount('0 250L140 170L240 240L380 160L520 250L640 200V270H0', '#4d7c0f') +
      `<rect y="236" width="${W}" height="56" fill="#38bdf8"/><path d="M200 240L300 286L410 240Z" fill="#475569" opacity=".25"/>` + waves(252, '#e0f2fe', 3) +
      `<rect y="${GY - 26}" width="${W}" height="${H}" fill="#65a30d"/><rect y="${GY + 8}" width="${W}" height="${H}" fill="#4d7c0f"/>` + tree(60, GY - 22, 1, '#16a34a', 0) + tree(590, GY - 22, 1.1, '#15803d', 2) + flowerRow(120, GY - 22, 6, 1) + flowerRow(430, GY - 22, 6, 3),
    /* بهار: جوانه از دل سنگلاخ و شکوفه‌ها */
    spring: () => sky('ghSprSky', '#bae6fd', '#f0fdf4') + sun(560, 60, 20) + cloud(110, 40, 0.9, 1) + blossom(80, GY - 20, 1.3, 0) + blossom(560, GY - 20, 1.4, 2) + blossom(330, GY - 70, 0.8, 1) +
      `<rect y="${GY - 24}" width="${W}" height="${H}" fill="#a8a29e"/>` + Array.from({ length: 16 }, (_, i) => `<ellipse cx="${i * 42 + 12}" cy="${GY - 10 + (i % 3) * 10}" rx="${12 + (i % 3) * 4}" ry="${7 + (i % 2) * 3}" fill="${i % 2 ? '#78716c' : '#d6d3d1'}"/>`).join('') +
      [140, 230, 400, 470].map((x, i) => `<g transform="translate(${x} ${GY - 18})"><g class="gh-sprout" style="animation-delay:${(0.4 + i * 0.35).toFixed(2)}s"><path d="M0 0V-26" stroke="#16a34a" stroke-width="3"/><path d="M0 -20Q-12 -30 -16 -22Q-10 -14 0 -20ZM0 -24Q12 -36 16 -28Q10 -20 0 -24Z" fill="#4ade80"/><circle class="gh-dew" cx="10" cy="-30" r="2.6" fill="#e0f2fe" stroke="#7dd3fc"/></g></g>`).join('') +
      Array.from({ length: 8 }, (_, i) => `<g class="gh-leaf" style="animation-delay:-${i * 0.9}s"><circle cx="${60 + i * 70}" cy="80" r="3.4" fill="#f9a8d4"/></g>`).join(''),
    /* باغ ایرانی: سرو، حوض و فوّاره */
    garden: () => sky('ghGarSky', '#a5f3fc', '#f0fdfa') + sun(560, 56, 20) + cloud(100, 36, 1, 2) + cloud(360, 50, 0.7, 0) +
      `<rect y="200" width="${W}" height="${H}" fill="#86efac"/>` + [40, 110, 530, 600].map((x, i) => cypress(x, 240, 1.15, i)).join('') + blossom(180, 236, 1, 1) + blossom(470, 236, 1.05, 3) +
      `<path d="M320 214L130 ${H}H510Z" fill="#7dd3fc"/><path d="M320 214L200 ${H}M320 214L440 ${H}" stroke="#bae6fd" stroke-width="2" opacity=".7"/>` + waves(270, '#e0f2fe', 2, 1) +
      `<g transform="translate(320 228)"><ellipse rx="34" ry="8" fill="#0284c7" stroke="#e7e5e4" stroke-width="4"/><g class="gh-fountain"><path d="M0 0V-34M-4 -30Q-14 -26 -18 -10M4 -30Q14 -26 18 -10" stroke="#bae6fd" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>` +
      `<rect y="${GY - 14}" width="${W}" height="${H}" fill="#4ade80"/>` + flowerRow(10, GY - 14, 7, 0) + flowerRow(520, GY - 14, 7, 2) + butterfly(240, 170, '#f472b6', 1) + butterfly(420, 150, '#facc15', 4),
    /* دریا */
    sea: () => sky('ghSeaSky', '#7dd3fc', '#e0f2fe') + sun(120, 70, 26) + cloud(300, 40, 1.1, 0) + cloud(500, 70, 0.8, 2) + gull(420, 100, 0) + gull(470, 80, 2) +
      `<rect y="190" width="${W}" height="${H}" fill="#0ea5e9"/><rect y="250" width="${W}" height="${H}" fill="#0284c7"/>` + waves(200, '#e0f2fe', 4) + waves(262, '#bae6fd', 3, 2) +
      `<g class="gh-jump"><g transform="translate(470 240)"><path d="M-14 0Q0 -12 14 0Q0 10 -14 0ZM14 0L24 -8V8Z" fill="#f97316"/><circle cx="-6" cy="-2" r="1.6" fill="#111"/></g></g>` +
      `<rect y="${GY - 10}" width="${W}" height="${H}" fill="#fde68a"/><path d="M0 ${GY - 10}${Array.from({ length: 16 }, () => ' q20 -6 40 0').join('')}V${GY - 4}H0Z" fill="#e0f2fe" opacity=".8"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${50 + i * 110}" cy="${GY + 18}" r="4" fill="#fb923c" opacity=".7"/>`).join(''),
    /* شهر کهن ری: خانه‌های کاه‌گلی، بادگیر و گنبد */
    oldcity: () => sky('ghOldSky', '#fde68a', '#fff7ed') + sun(80, 60, 22) + cloud(260, 40, 0.8, 1) +
      mount('0 220L120 160L240 210L380 150L520 205L640 170V240H0', '#d6b88a') +
      dome(470, 220, 40, '#0e7490', '#67e8f9') + minaret(410, 220, 90, '#e7d3a8') + adobe(110, 230, 110, 70, '#e8c48f', 0) + adobe(250, 230, 90, 60, '#dcb57d') + adobe(580, 230, 100, 66, '#e8c48f', 1) +
      `<g transform="translate(330 230)"><rect x="-40" y="-56" width="80" height="56" fill="#f3dfb8" stroke="#a16207" stroke-dasharray="4 3"/><path d="M-46 -56V0M46 -56V0M-46 -28H46M-46 -56H46" stroke="#92400e" stroke-width="3"/><text x="0" y="-62" text-anchor="middle" font-size="11" font-weight="900" fill="#7c2d12" ${FONT}>بیمارستان</text></g>` +
      `<rect y="228" width="${W}" height="${H}" fill="#e6c79a"/><rect y="${GY - 10}" width="${W}" height="${H}" fill="#d4a86a"/>` + palm(30, GY - 14, 0.9, 1) + palm(620, GY - 14, 0.85, 2),
    /* خانهٔ بازرگان */
    merchant: () => room('ghMer', '#fde7c7', '#f8d4a2', '#b45309', '#92400e') +
      arch(110, 200, 90, 120, '#fffbeb', `<path d="M-36 0V-74Q-36 -106 0 -110Q36 -106 36 -74V0Z" fill="#bae6fd"/><g class="gh-cloud" style="animation-duration:20s"><path d="M-20 -60a8 8 0 0 1 14-2a6 6 0 0 1 10 6h-24z" fill="#fff"/></g><path d="M0 -110V0M-36 -50H36" stroke="#b45309" stroke-width="3"/>`) +
      arch(530, 200, 90, 120, '#fffbeb', `<path d="M-36 0V-74Q-36 -106 0 -110Q36 -106 36 -74V0Z" fill="#bae6fd"/><path d="M0 -110V0M-36 -50H36" stroke="#b45309" stroke-width="3"/>`) +
      `<g transform="translate(320 70)"><path d="M0 0V26" stroke="#92400e" stroke-width="2"/><g class="gh-lantern"><path d="M0 26L-14 40L-10 66H10L14 40Z" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cy="52" r="20" fill="#fef9c3" opacity=".35"/></g></g>` +
      carpet(320, GY - 6, 360, 40, '#9f1239') + `<g transform="translate(70 ${GY - 22})"><rect x="-40" y="-40" width="80" height="40" rx="4" fill="#92400e"/><rect x="-40" y="-40" width="80" height="12" fill="#b45309"/><circle cy="-22" r="5" fill="#facc15"/></g>` +
      `<g transform="translate(590 ${GY - 22})"><rect x="-30" y="-26" width="60" height="26" rx="10" fill="#7c3aed"/><rect x="-24" y="-46" width="48" height="24" rx="10" fill="#a78bfa"/></g>`,
    /* دشت و مزرعه */
    field: () => sky('ghFldSky', '#93c5fd', '#ecfeff') + sun(540, 60, 24) + cloud(90, 40, 1, 0) + cloud(320, 30, 0.9, 2) + bird(200, 80, 1) +
      mount('0 230L150 170L300 220L460 160L640 220V250H0', '#86efac') +
      `<rect y="236" width="${W}" height="${H}" fill="#84cc16"/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${i * 110 - 60} ${H}L${320 + (i - 3) * 40} 236" stroke="#65a30d" stroke-width="10" opacity=".55"/>`).join('') +
      `<rect y="${GY - 16}" width="${W}" height="${H}" fill="#65a30d"/>` + flowerRow(20, GY - 16, 6, 0) + flowerRow(540, GY - 16, 6, 3) + bush(120, GY - 14, 1, '#4d7c0f') + bush(600, GY - 14, 0.9, '#3f6212'),
    /* پاییز و باد مهرگان */
    autumn: () => sky('ghAutSky', '#94a3b8', '#fde68a') + cloud(80, 30, 1.1, 1) + cloud(330, 50, 1, 3) + cloud(520, 26, 1, 0) +
      mount('0 230L150 170L300 220L460 160L640 220V250H0', '#d6a35c') + `<rect y="236" width="${W}" height="${H}" fill="#ca8a04"/><rect y="${GY - 16}" width="${W}" height="${H}" fill="#a16207"/>` +
      tree(80, GY - 14, 0.9, '#ea580c', 1) + tree(590, GY - 14, 1, '#f59e0b', 2) +
      Array.from({ length: 5 }, (_, i) => `<g class="gh-gust" style="animation-delay:-${i * 0.7}s"><path d="M${-60 + i * 30} ${110 + i * 34}q60 -16 120 0t120 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/></g>`).join(''),
    /* ورزشگاه */
    stadium: () => sky('ghStdSky', '#60a5fa', '#dbeafe') + cloud(120, 26, 0.9, 0) + cloud(460, 40, 0.8, 2) +
      `<g transform="translate(0 70)">${Array.from({ length: 6 }, (_, r) => `<rect x="0" y="${r * 18}" width="${W}" height="16" fill="${r % 2 ? '#94a3b8' : '#cbd5e1'}"/>`).join('')}${Array.from({ length: 58 }, (_, i) => `<circle class="gh-crowd" cx="${(i % 29) * 22 + 10 + (i > 28 ? 11 : 0)}" cy="${(i > 28 ? 40 : 4) + ((i * 7) % 3) * 18}" r="6.4" fill="${['#ef4444', '#16a34a', '#fff', '#facc15', '#3b82f6'][i % 5]}" style="animation-delay:-${((i * 0.17) % 0.9).toFixed(2)}s"/>`).join('')}</g>` +
      `<rect x="250" y="20" width="140" height="44" rx="6" fill="#0f172a"/><text x="320" y="49" text-anchor="middle" font-size="18" font-weight="900" fill="#facc15" ${FONT}>🥇 ایران</text>` +
      iranFlag(70, 200, 0.9, 0) + iranFlag(560, 200, 0.9, 0.4) +
      `<rect y="184" width="${W}" height="${H}" fill="#dc2626" opacity=".9"/>${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${200 + i * 12}H${W}" stroke="#fff" stroke-width="1.4" opacity=".7"/>`).join('')}` +
      `<rect y="262" width="${W}" height="${H}" fill="#22c55e"/><rect y="${GY - 6}" width="${W}" height="${H}" fill="#16a34a"/>`,
    /* بندر دلوار، کنار خلیج فارس */
    coast: () => sky('ghCstSky', '#fdba74', '#fef3c7') + sun(520, 92, 30) + cloud(140, 40, 0.9, 1) + gull(260, 80, 0) + gull(320, 64, 1.8) +
      `<rect y="196" width="${W}" height="${H}" fill="#0891b2"/>` + waves(206, '#cffafe', 3) + `<rect x="480" y="198" width="80" height="6" fill="#fde68a" opacity=".7"/>` +
      `<g class="gh-boatrock"><g transform="translate(410 214)"><path d="M-40 0H44L32 16H-30Z" fill="#92400e"/><path d="M0 0V-52" stroke="#78350f" stroke-width="3"/><path d="M2 -50L34 -6H2Z" fill="#fef3c7"/></g></g>` +
      adobe(90, 252, 100, 60, '#e8c48f', 0) + adobe(210, 252, 80, 50, '#dcb57d') +
      `<rect y="248" width="${W}" height="${H}" fill="#fcd34d"/><rect y="${GY - 8}" width="${W}" height="${H}" fill="#f59e0b"/>` + palm(30, GY - 10, 1, 0) + palm(610, GY - 10, 1.1, 1.4) + palm(560, GY - 4, 0.8, 0.7),
    /* تخت جمشید */
    persepolis: () => sky('ghPerSky', '#fb923c', '#fde68a') + sun(320, 150, 40) + cloud(100, 40, 0.9, 0) + cloud(470, 30, 1, 2) +
      mount('0 200L120 150L260 190L400 140L540 190L640 160V230H0', '#c2410c') +
      `<rect y="220" width="${W}" height="${H}" fill="#e7c58b"/>` +
      [70, 150, 230, 410, 490, 570].map((x, i) => `<g transform="translate(${x} 250)"><rect x="-9" y="${-150 + (i % 3 === 1 ? 40 : 0)}" width="18" height="${150 - (i % 3 === 1 ? 40 : 0)}" fill="#d6b88a" stroke="#a16207"/>${Array.from({ length: 6 }, (_, k) => `<path d="M${-5 + k * 2} ${-146 + (i % 3 === 1 ? 40 : 0)}V-4" stroke="#a16207" stroke-width=".8" opacity=".5"/>`).join('')}${i % 3 === 1 ? '' : '<path d="M-22 -150H22L16 -162H-16Z" fill="#c8a06a"/><path d="M-26 -162Q-16 -176 -4 -164M26 -162Q16 -176 4 -164" stroke="#a16207" stroke-width="5" fill="none"/>'}</g>`).join('') +
      `<path d="M0 ${GY - 30}H${W}V${H}H0Z" fill="#d6b88a"/>${Array.from({ length: 4 }, (_, i) => `<path d="M0 ${GY - 30 + i * 9}H${W}" stroke="#a16207" stroke-width="1.2" opacity=".5"/>`).join('')}`,
    /* گذرگاه تنگ کوهستانی */
    pass: () => sky('ghPasSky', '#fca5a5', '#fef3c7') + sun(320, 120, 26) + cloud(300, 40, 0.9, 1) + bird(320, 70, 0) +
      `<path d="M0 0H190L220 60L200 120L240 200L210 ${GY}H0Z" fill="#78716c"/><path d="M640 0H450L420 60L440 120L400 200L430 ${GY}H640Z" fill="#78716c"/>` +
      `<path d="M0 30H150L180 80L160 140L200 220L170 ${GY}H0Z" fill="#57534e"/><path d="M640 30H490L460 80L480 140L440 220L470 ${GY}H640Z" fill="#57534e"/>` +
      [[160, 32], [196, 52], [470, 30], [438, 56]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="${14 - i}" fill="#a8a29e" stroke="#57534e" stroke-width="2"/></g>`).join('') +
      `<path d="M210 ${GY}L250 200L320 170L390 200L430 ${GY}Z" fill="#d6b88a"/><rect y="${GY - 6}" width="${W}" height="${H}" fill="#a8a29e"/>` + Array.from({ length: 10 }, (_, i) => `<ellipse cx="${i * 70 + 20}" cy="${GY + 14}" rx="16" ry="5" fill="#78716c" opacity=".5"/>`).join(''),
    /* خیابان شهر */
    street: () => sky('ghStrSky', '#fbbf24', '#fef3c7') + sun(560, 56, 22) + cloud(110, 34, 0.9, 1) + cloud(380, 50, 0.8, 3) +
      house(90, GY - 30, 130, 140, '#fde68a', '#b91c1c', 0) + house(260, GY - 30, 120, 120, '#ddd6fe', '#6d28d9') + `<g transform="translate(440 ${GY - 30})"><rect x="-70" y="-150" width="140" height="150" fill="#bbf7d0" stroke="rgba(0,0,0,.18)"/><rect x="-56" y="-90" width="112" height="60" fill="#e0f2fe" stroke="#0f766e" stroke-width="3"/>${['#ef4444', '#3b82f6', '#f59e0b', '#22c55e', '#a855f7', '#ec4899'].map((c, i) => `<rect x="${-50 + i * 18}" y="-80" width="14" height="44" rx="2" fill="${c}"/>`).join('')}<rect x="-12" y="-28" width="24" height="28" fill="#0f766e"/></g>` + sign(440, GY - 166, 120, 'خانهٔ فرهنگ', '#0f766e', '#fff') + house(600, GY - 30, 90, 110, '#fecdd3', '#9f1239') +
      `<rect y="${GY - 30}" width="${W}" height="${H}" fill="#d6d3d1"/><rect y="${GY + 6}" width="${W}" height="${H}" fill="#a8a29e"/>` + flowerRow(20, GY - 30, 5, 1) + tree(190, GY - 28, 0.7, '#16a34a', 1),
    /* کتاب‌فروشی خانهٔ فرهنگ */
    bookshop: () => room('ghBook', '#ecfccb', '#d9f99d', '#a16207', '#854d0e') +
      [30, 440].map((x, k) => `<g transform="translate(${x} 40)"><rect width="170" height="${GY - 66}" fill="#92400e" rx="4"/>${[0, 1, 2, 3].map((r) => `<rect x="6" y="${10 + r * 58}" width="158" height="50" fill="#78350f"/>` + Array.from({ length: 10 }, (_, i) => `<rect x="${10 + i * 15.4}" y="${18 + r * 58 + ((i + r + k) % 3) * 4}" width="12.5" height="${40 - ((i + r + k) % 3) * 4}" rx="1.5" fill="${['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6'][(i + r * 2 + k) % 6]}"/>`).join('')).join('')}</g>`).join('') +
      `<g transform="translate(320 120)"><rect x="-96" y="-70" width="192" height="120" rx="6" fill="#fffbeb" stroke="#0f766e" stroke-width="4"/><path d="M0 -70V50M-96 -10H96" stroke="#0f766e" stroke-width="3"/><circle cx="54" cy="-44" r="10" fill="#fde047"/><g class="gh-cloud" style="animation-duration:18s"><path d="M-70 -40a8 8 0 0 1 14-2a6 6 0 0 1 10 6h-24z" fill="#fff"/></g></g>` + sign(320, 30, 150, 'کتاب‌فروشی خانهٔ فرهنگ', '#0f766e', '#fff', 13) +
      `<g transform="translate(320 ${GY - 22})"><rect x="-90" y="-46" width="180" height="46" rx="4" fill="#b45309"/><rect x="-90" y="-50" width="180" height="8" rx="3" fill="#78350f"/>${['#be123c', '#1d4ed8', '#15803d'].map((c, i) => `<g class="gh-bob" style="animation-delay:-${i * 0.5}s"><rect x="${-60 + i * 44}" y="-64" width="30" height="14" rx="2" fill="${c}"/></g>`).join('')}</g>`,
    /* اصفهان: گنبد، مناره و سی‌وسه‌پل کنار زاینده‌رود */
    isfahan: () => sky('ghIsfSky', '#f97316', '#fde68a') + sun(110, 120, 30) + cloud(260, 40, 0.8, 0) + bird(300, 60, 0) + bird(340, 76, 1.5) + bird(380, 54, 3) +
      dome(400, 200, 62, '#0e7490', '#fde68a') + minaret(300, 200, 120, '#38bdf8') + minaret(500, 200, 120, '#38bdf8') + dome(180, 200, 36, '#f5d08a', '#0e7490') +
      `<rect y="196" width="${W}" height="10" fill="#e7d3a8"/>` +
      `<rect y="232" width="${W}" height="${H}" fill="#0ea5e9"/>` + waves(262, '#bae6fd', 2) +
      `<g transform="translate(0 232)"><rect y="-30" width="${W}" height="16" fill="#d6b88a"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 50 + 6} 0V-14H${i * 50 + 44}V0Q${i * 50 + 25} -24 ${i * 50 + 6} 0Z" fill="#c8a06a"/><path d="M${i * 50 + 14} -22h6v-6h-6zM${i * 50 + 30} -22h6v-6h-6z" fill="#92400e"/>`).join('')}</g>` +
      `<rect y="${GY - 18}" width="${W}" height="${H}" fill="#a3a3a3"/><rect y="${GY - 18}" width="${W}" height="5" fill="#d6d3d1"/>`,
    /* کارگاه نقّاشی */
    atelier: () => room('ghAtl', '#fef3c7', '#fde68a', '#a16207', '#854d0e') + windowArt(250, 50, 140, 110) +
      `<g transform="translate(90 120)"><rect x="-56" y="-60" width="112" height="90" fill="#fffbeb" stroke="#b45309" stroke-width="5"/><path d="M-44 20Q-20 -40 0 0T44 -10V20Z" fill="#0e7490" opacity=".8"/><circle cx="24" cy="-34" r="10" fill="#f59e0b"/><path d="M-30 -20q8 -10 16 0q8 -10 16 0" stroke="#1e3a8a" stroke-width="2" fill="none"/></g>` +
      `<g transform="translate(560 ${GY - 22})"><path d="M-36 0L-10 -150M36 0L10 -150M0 -150V0" stroke="#92400e" stroke-width="5"/><rect x="-44" y="-140" width="88" height="70" fill="#fff" stroke="#78350f" stroke-width="3"/><g class="gh-brush"><path d="M-30 -110q16 -14 30 0t28 -4" stroke="#be185d" stroke-width="3" fill="none"/></g></g>` +
      `<g transform="translate(320 ${GY - 22})">${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => `<g transform="translate(${-60 + i * 30} 0)"><rect x="-10" y="-22" width="20" height="22" rx="4" fill="#e7e5e4"/><ellipse cy="-22" rx="10" ry="4" fill="${c}"/></g>`).join('')}<path d="M70 -6l40 -30" stroke="#92400e" stroke-width="4" stroke-linecap="round"/><path d="M110 -36l6 -6" stroke="#1f2937" stroke-width="6" stroke-linecap="round"/></g>`,
    /* رصدخانهٔ مراغه */
    observatory: () => sky('ghObsSky', '#312e81', '#a78bfa') + stars(36, 150) + `<g class="gh-moon"><circle cx="560" cy="60" r="20" fill="#fef9c3"/><circle cx="570" cy="54" r="18" fill="#4c3fa0"/></g>` +
      mount('0 240L160 160L320 200L480 140L640 210V270H0', '#4c1d95') +
      `<g transform="translate(400 210)"><rect x="-80" y="-40" width="160" height="40" fill="#e7d3a8" stroke="#92400e"/><path d="M-70 -40Q-70 -120 0 -126Q70 -120 70 -40Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M-6 -126L6 -126L10 -40H-10Z" fill="#1e1b4b"/><g class="gh-scope"><path d="M0 -100L44 -150" stroke="#facc15" stroke-width="7" stroke-linecap="round"/></g></g>` +
      `<g transform="translate(140 214)"><rect x="-50" y="-90" width="100" height="90" fill="#d6b88a" stroke="#92400e"/>${[-40, -20, 0, 20, 40].map((x) => `<rect x="${x - 6}" y="-100" width="12" height="12" fill="#d6b88a" stroke="#92400e"/>`).join('')}<path d="M-10 0V-26Q0 -36 10 -26V0Z" fill="#7c2d12"/></g>` +
      `<g transform="translate(260 ${GY - 30})"><circle r="26" fill="none" stroke="#facc15" stroke-width="4"/><circle r="18" fill="none" stroke="#fde68a" stroke-width="2"/><g class="gh-spin" style="animation-duration:12s"><path d="M-24 0H24" stroke="#facc15" stroke-width="3"/></g><path d="M0 26V44" stroke="#92400e" stroke-width="5"/></g>` +
      `<rect y="${GY - 16}" width="${W}" height="${H}" fill="#6d28d9"/><rect y="${GY - 16}" width="${W}" height="6" fill="#8b5cf6"/>`,
    /* البرزکوه و آشیانهٔ سیمرغ */
    alborz: () => sky('ghAlbSky', '#38bdf8', '#e0f2fe') + sun(560, 50, 24) +
      mount('170 ' + GY + 'L320 40L470 ' + GY, '#64748b', '270 112L320 40L370 112L344 100L320 120L298 98') + mount('0 ' + GY + 'L120 160L250 ' + GY, '#475569') + mount('390 ' + GY + 'L540 150L640 260V' + GY, '#475569') +
      `<g transform="translate(320 46)"><path d="M-30 0Q0 14 30 0Q24 -6 0 -4Q-24 -6 -30 0Z" fill="#92400e"/><path d="M-26 -2l52 0M-20 2l40 -6" stroke="#78350f" stroke-width="2"/></g>` +
      cloud(150, 150, 1.4, 0) + cloud(400, 180, 1.2, 2) + cloud(20, 220, 1, 1) + bird(200, 90, 0) +
      `<rect y="${GY - 14}" width="${W}" height="${H}" fill="#57534e"/>` + Array.from({ length: 10 }, (_, i) => `<ellipse cx="${i * 70 + 30}" cy="${GY + 10}" rx="20" ry="6" fill="#78716c"/>`).join(''),
    /* کاخ سام */
    palace: () => room('ghPal', '#fde68a', '#fbbf24', '#7c2d12', '#5b1f0b') +
      [80, 560].map((x) => `<g transform="translate(${x} ${GY - 22})"><rect x="-14" y="-250" width="28" height="250" fill="#fef3c7" stroke="#b45309"/><path d="M-26 -250H26L18 -264H-18Z" fill="#b45309"/></g>`).join('') +
      `<g transform="translate(320 40)"><path d="M-140 0Q-70 50 0 10Q70 50 140 0V-10H-140Z" fill="#b91c1c"/></g>` +
      `<g transform="translate(320 120)"><rect x="-46" y="-40" width="92" height="70" rx="6" fill="#7f1d1d" stroke="#facc15" stroke-width="3"/><text x="0" y="8" text-anchor="middle" font-size="34" ${FONT}>🦁</text></g>` +
      carpet(320, GY - 6, 380, 40, '#1e3a8a') + `<g transform="translate(320 ${GY - 30})"><rect x="-50" y="-30" width="100" height="10" rx="3" fill="#facc15" opacity=".0"/></g>`,
    /* قاب‌فروشی پدربزرگ */
    frameshop: () => room('ghFrm', '#fef3c7', '#fde68a', '#92400e', '#78350f') +
      `<g transform="translate(470 50)"><rect x="-8" y="-8" width="176" height="166" rx="6" fill="#fffbeb" stroke="#78350f" stroke-width="3"/><rect width="160" height="150" fill="#bfdbfe"/><rect y="110" width="160" height="40" fill="#d6d3d1"/><path d="M80 0V150" stroke="#78350f" stroke-width="3"/><text x="80" y="-14" text-anchor="middle" font-size="12" font-weight="900" fill="#78350f" ${FONT}>قاب‌سازی</text></g>` +
      [[70, 70, '#16a34a'], [150, 64, '#0ea5e9'], [230, 76, '#f59e0b'], [90, 150, '#a855f7'], [190, 150, '#ef4444'], [300, 110, '#22c55e'], [380, 60, '#e11d48'], [380, 150, '#0d9488']].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><rect x="-30" y="-24" width="60" height="46" rx="3" fill="#fef3c7" stroke="${i % 2 ? '#b45309' : '#78716c'}" stroke-width="5"/><path d="M-24 16L-8 -2L2 8L10 0L24 16Z" fill="${c}"/><circle cx="14" cy="-10" r="5" fill="#facc15"/></g>`).join('') +
      `<g transform="translate(150 ${GY - 22})"><rect x="-100" y="-56" width="200" height="56" rx="4" fill="#b45309"/><rect x="-104" y="-62" width="208" height="10" rx="3" fill="#78350f"/><rect x="40" y="-80" width="40" height="18" rx="3" fill="#e7e5e4"/></g>`,
    /* ایستگاه آتش‌نشانی */
    firestation: () => sky('ghFirSky', '#7dd3fc', '#e0f2fe') + sun(80, 54, 20) + cloud(220, 30, 0.8, 1) +
      `<g transform="translate(400 ${GY - 22})"><rect x="-230" y="-200" width="460" height="200" fill="#dc2626"/><rect x="-230" y="-212" width="460" height="16" fill="#991b1b"/><text x="0" y="-176" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" ${FONT}>ایستگاه آتش‌نشانی ۱۲۵</text>` +
      [-150, 0, 150].map((x) => `<rect x="${x - 60}" y="-150" width="120" height="150" fill="#fef2f2" stroke="#991b1b" stroke-width="3"/>${[0, 1, 2, 3].map((r) => `<path d="M${x - 60} ${-150 + r * 37}H${x + 60}" stroke="#fecaca" stroke-width="2"/>`).join('')}`).join('') + `</g>` +
      `<g transform="translate(560 ${GY - 4})"><rect x="-70" y="-54" width="110" height="46" rx="6" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><path d="M40 -46H62L76 -26V-8H40Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><rect x="46" y="-40" width="16" height="12" fill="#bae6fd"/><path d="M-66 -62H36M-66 -70H36M-60 -70V-62M-40 -70V-62M-20 -70V-62M0 -70V-62M20 -70V-62" stroke="#e5e7eb" stroke-width="3"/><circle class="gh-siren" cx="54" cy="-52" r="5" fill="#ef4444"/><circle cx="-40" cy="-6" r="10" fill="#1f2937"/><circle cx="50" cy="-6" r="10" fill="#1f2937"/></g>` +
      `<rect y="${GY - 22}" width="${W}" height="${H}" fill="#9ca3af"/><rect y="${GY + 8}" width="${W}" height="${H}" fill="#6b7280"/>`,
    /* اتاق شب */
    night: () => room('ghNgt', '#1e1b4b', '#312e81', '#3730a3', '#312e81') + windowArt(400, 50, 130, 100, true) +
      `<g transform="translate(110 ${GY - 22})"><rect x="-70" y="-60" width="140" height="60" rx="4" fill="#4338ca"/><rect x="-80" y="-120" width="20" height="120" rx="4" fill="#312e81"/><rect x="-60" y="-70" width="40" height="20" rx="8" fill="#e0e7ff"/></g>` +
      `<g transform="translate(560 ${GY - 22})"><path d="M-30 -190H30V0H-30Z" fill="#1e1b4b" stroke="#4338ca" stroke-width="2"/><g class="gh-shadowmonster"><path d="M-26 -186Q0 -200 26 -186L22 -110Q30 -70 18 -60H-18Q-30 -70 -22 -110Z" fill="#0f0a2e" opacity=".85"/><circle cx="-8" cy="-150" r="4" fill="#fde047"/><circle cx="8" cy="-150" r="4" fill="#fde047"/></g></g>` +
      `<rect class="gh-night-dim" width="${W}" height="${H}" fill="#0f172a" opacity=".2"/>`,
    /* کنار سیم پیام، بیرون ده */
    pines: () => sky('ghPinSky', '#fcd34d', '#fff7ed') + sun(110, 70, 22) + cloud(280, 40, 0.9, 1) + cloud(500, 30, 0.8, 2) +
      mount('0 230L140 180L280 220L440 170L640 220V250H0', '#d6b88a') + house(560, 236, 70, 50, '#fde68a', '#b45309', 1) + house(500, 236, 56, 40, '#fed7aa', '#9a3412') +
      `<rect y="234" width="${W}" height="${H}" fill="#bef264"/>` + pole(40, 260) + pole(600, 260) + `<path d="M20 122Q320 160 620 122M28 136Q320 172 612 136" stroke="#334155" stroke-width="1.6" fill="none"/>` +
      `<rect y="${GY - 16}" width="${W}" height="${H}" fill="#84cc16"/>` + flowerRow(160, GY - 16, 4, 1) + flowerRow(420, GY - 16, 4, 3),
    /* طوفان پاییزی */
    storm: () => sky('ghStmSky', '#334155', '#94a3b8') + cloud(40, 20, 1.4, 0) + cloud(260, 10, 1.6, 2) + cloud(470, 26, 1.3, 1) +
      `<path class="gh-bolt" d="M380 60L360 110H376L352 160L396 100H378L398 60Z" fill="#fde047"/>` +
      mount('0 230L140 180L280 220L440 170L640 220V250H0', '#78716c') + `<rect y="234" width="${W}" height="${H}" fill="#65a30d"/>` + pole(40, 260) + pole(600, 260) + `<path d="M20 122Q320 160 620 122M28 136Q320 172 612 136" stroke="#1f2937" stroke-width="1.6" fill="none"/>` +
      `<rect y="${GY - 16}" width="${W}" height="${H}" fill="#4d7c0f"/>` + rainDrops(46, 0, W, 0, 300, 0) +
      Array.from({ length: 4 }, (_, i) => `<g class="gh-gust" style="animation-delay:-${i * 0.8}s"><path d="M${-40 + i * 40} ${120 + i * 40}q60 -16 120 0t120 0" stroke="#e2e8f0" stroke-width="2.4" fill="none" opacity=".75" stroke-linecap="round"/></g>`).join(''),
    /* خانهٔ عبدالله در بخارا */
    oldhouse: () => room('ghOld', '#fde7c7', '#f5d0a0', '#a16207', '#854d0e') +
      niche(80, 220, 80, 150, '#fef3c7', `<rect x="-30" y="-60" width="60" height="6" fill="#b45309"/>${['#7c2d12', '#1d4ed8', '#15803d', '#b91c1c'].map((c, i) => `<rect x="${-26 + i * 14}" y="-90" width="11" height="30" rx="2" fill="${c}"/>`).join('')}<path d="M-12 -110q12 -14 24 0" stroke="#b45309" stroke-width="2" fill="none"/>`) +
      niche(560, 220, 80, 150, '#fef3c7', `<g class="gh-lantern" style="transform-origin:0 -130px"><path d="M0 -130V-112" stroke="#78350f" stroke-width="2"/><path d="M-10 -112H10L8 -84H-8Z" fill="#facc15" stroke="#b45309"/><circle cy="-98" r="18" fill="#fef9c3" opacity=".35"/></g>`) +
      arch(320, 190, 120, 140, '#fffbeb', `<path d="M-50 0V-90Q-50 -128 0 -132Q50 -128 50 -90V0Z" fill="#bae6fd"/><path d="M0 -132V0M-50 -60H50" stroke="#b45309" stroke-width="3"/>${[-34, -17, 0, 17, 34].map((x) => `<circle cx="${x}" cy="-100" r="5" fill="none" stroke="#b45309" stroke-width="1.6"/>`).join('')}`) +
      carpet(320, GY - 6, 400, 40, '#7f1d1d') + `<g transform="translate(150 ${GY - 22})"><rect x="-40" y="-22" width="80" height="22" rx="10" fill="#0e7490"/></g><g transform="translate(490 ${GY - 22})"><rect x="-40" y="-22" width="80" height="22" rx="10" fill="#be185d"/></g>`,
    /* راه مورچه‌ها: نمای نزدیک از زمین */
    antpath: () => sky('ghAntSky', '#a5f3fc', '#fef9c3') + sun(90, 56, 22) + cloud(260, 30, 0.8, 0) +
      `<g transform="translate(520 150)" opacity=".75">${dome(0, 0, 26, '#a78bfa', '#fde68a')}${minaret(-40, 0, 50, '#c4b5fd')}${minaret(40, 0, 50, '#c4b5fd')}<rect x="-50" y="0" width="100" height="20" fill="#ddd6fe"/></g>` +
      `<rect y="170" width="${W}" height="${H}" fill="#a3e635"/>` + Array.from({ length: 22 }, (_, i) => grassBlade(i * 31 + 6, 210 + (i % 3) * 8, 44 + (i % 4) * 12, i % 2 ? '#4d7c0f' : '#65a30d', i)).join('') +
      `<path d="M0 ${GY - 30}Q320 ${GY - 60} ${W} ${GY - 30}V${H}H0Z" fill="#d6b88a"/>` + `<g transform="translate(70 ${GY - 30})"><path d="M-50 10Q0 -50 50 10Z" fill="#b45309"/><ellipse cy="-6" rx="8" ry="5" fill="#451a03"/></g>` +
      Array.from({ length: 9 }, (_, i) => `<ellipse cx="${120 + i * 60}" cy="${GY + 4 + (i % 3) * 10}" rx="${8 + (i % 3) * 3}" ry="5" fill="#a8a29e"/>`).join('') + flowerRow(560, GY - 40, 4, 2)
  };
  /* جلوه‌های جاری روی صحنه */
  const AMB = {
    gate: () => floatLetters(['ا', 'ب', 'پ', 'ق', 'ص', 'ه', 'ک', 'ت'], 120),
    stadium: () => Array.from({ length: 12 }, (_, i) => `<rect class="gh-conf" x="${(i * 57) % W}" y="-10" width="5" height="8" fill="${['#16a34a', '#fff', '#dc2626', '#facc15'][i % 4]}" style="animation-delay:-${(i * 0.6) % 6}s"/>`).join(''),
    autumn: () => Array.from({ length: 9 }, (_, i) => `<g class="gh-leaf" style="animation-delay:-${i * 0.8}s"><path d="M${60 + i * 66} ${60 + (i % 3) * 20}q7-7 12 0q-7 7-12 0Z" fill="${['#f97316', '#facc15', '#b45309'][i % 3]}"/></g>`).join(''),
    observatory: () => `<path class="gh-shoot" d="M100 30l40 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
    night: () => `<circle class="gh-firefly" cx="460" cy="110" r="2"/><circle class="gh-firefly" cx="500" cy="80" r="2" style="animation-delay:-2s"/>`,
    pines: () => Array.from({ length: 4 }, (_, i) => `<g class="gh-leaf" style="animation-delay:-${i * 1.6}s"><path d="M${200 + i * 80} 90q6-6 10 0q-6 6-10 0Z" fill="#f59e0b"/></g>`).join(''),
    antpath: () => Array.from({ length: 6 }, (_, i) => `<g class="gh-march" style="animation-delay:-${i * 1.1}s"><g transform="translate(0 ${GY + 2})"><ellipse rx="4" ry="2.6" fill="#7c2d12"/><circle cx="5" cy="-1" r="2.4" fill="#7c2d12"/><circle cx="-5" cy="0" r="3" fill="#7c2d12"/></g></g>`).join('')
  };
  function scene(id) { return (SC[id] || SC.gate)() + (AMB[id] ? AMB[id]() : ''); }

  /* ───────── وسایل قصه ───────── */
  const P = {
    scroll: () => `<g transform="translate(320 70)"><g class="gh-unroll"><rect x="-110" y="-28" width="220" height="56" rx="6" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M-90 -10H90M-80 4H80M-60 16H60" stroke="#92400e" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></g><rect x="-122" y="-34" width="14" height="68" rx="7" fill="#b45309"/><rect x="108" y="-34" width="14" height="68" rx="7" fill="#b45309"/></g>`,
    compare: () => [[150, '🌹', '🌵'], [320, '🐝', '🪰'], [490, '🌸', '❄️']].map(([x, a, b], i) => `<g transform="translate(${x} 78)"><g class="gh-bob" style="animation-delay:-${i * 0.6}s"><rect x="-56" y="-26" width="112" height="46" rx="14" fill="#fff" stroke="#7c3aed" stroke-width="2" opacity=".95"/><text x="-26" y="8" text-anchor="middle" font-size="24" ${FONT}>${a}</text><text x="0" y="6" text-anchor="middle" font-size="16" font-weight="900" fill="#7c3aed" ${FONT}>⇄</text><text x="26" y="8" text-anchor="middle" font-size="24" ${FONT}>${b}</text></g></g>`).join(''),
    butterflies: () => [[150, 120, '#f472b6', 0], [260, 90, '#a855f7', 2], [430, 110, '#facc15', 1], [540, 80, '#38bdf8', 3]].map(([x, y, c, d]) => butterfly(x, y, c, d)).join(''),
    rain: () => `<g transform="translate(470 40)"><path d="M0 18a14 14 0 0 1 14-16a20 20 0 0 1 36 2a13 13 0 0 1 10 24H4a9 9 0 0 1-4-10z" fill="#94a3b8" transform="scale(1.6)"/></g>` + rainDrops(22, 440, 120, 90, 150, 1),
    rainwin: () => `<g transform="translate(470 50)"><rect width="160" height="110" fill="#64748b" opacity=".55"/>${rainDrops(16, 4, 150, 0, 110, 2)}</g>`,
    meat: () => [[90, 1], [240, 0], [560, 0]].map(([x, ok], i) => `<g transform="translate(${x} 90)"><path d="M0 0V-40M-26 -40H26" stroke="#78350f" stroke-width="4"/><g class="gh-lantern" style="animation-delay:-${i * 0.7}s"><path d="M0 0V8" stroke="#a8a29e" stroke-width="1.6"/><path d="M-12 8Q-16 30 0 34Q16 30 12 8Z" fill="${ok ? '#f87171' : '#78716c'}" stroke="${ok ? '#b91c1c' : '#44403c'}" stroke-width="2"/>${ok ? '<text x="0" y="-48" text-anchor="middle" font-size="16" ' + FONT + '>✨</text>' : '<path class="gh-smoke" d="M-6 -2q-6 -10 0 -18q6 -8 0 -16" stroke="#84cc16" stroke-width="2" fill="none"/>'}</g></g>`).join(''),
    books: () => `<g transform="translate(560 120)"><g class="gh-shine"><circle r="40" fill="#fde68a" opacity=".3"/></g><g class="gh-bookflip">${['#be123c', '#1d4ed8', '#15803d'].map((c, i) => `<rect x="-28" y="${10 - i * 14}" width="56" height="12" rx="2" fill="${c}" stroke="rgba(0,0,0,.25)"/>`).join('')}<path d="M-22 -32L0 -40L22 -32V-12L0 -20L-22 -12Z" fill="#fff" stroke="#92400e" stroke-width="2"/></g></g>`,
    coins: () => `<g transform="translate(560 ${GY - 30})"><g class="gh-shine"><circle cy="-10" r="40" fill="#fde047" opacity=".25"/></g>${[[-20, 0], [0, 0], [20, 0], [-10, -10], [10, -10], [0, -20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="5" fill="#facc15" stroke="#b45309" stroke-width="1.6"/>`).join('')}${[0, 1, 2].map((i) => `<g class="gh-drop" style="animation-delay:-${i}s"><circle cx="${-14 + i * 14}" cy="-46" r="7" fill="#facc15" stroke="#b45309" stroke-width="1.6"/></g>`).join('')}</g>`,
    fire: () => `<g transform="translate(560 ${GY - 26})"><path d="M-26 0L-20 -16H20L26 0Z" fill="#78350f"/><g class="gh-flame"><path d="M0 -16C-24 -30 -10 -50 -6 -70C0 -56 10 -60 6 -80C26 -60 24 -32 0 -16Z" fill="#f97316"/><path d="M0 -18C-10 -28 -4 -40 0 -50C6 -40 12 -30 0 -18Z" fill="#fde047"/></g><circle cy="-40" r="44" fill="#fdba74" opacity=".18"/></g>`,
    blaze: () => `<g transform="translate(250 ${GY - 22})"><g class="gh-flame">${[-40, 0, 40].map((x, i) => `<path d="M${x} -150C${x - 26} -170 ${x - 10} -196 ${x - 4} -220C${x + 2} -200 ${x + 12} -206 ${x + 8} -230C${x + 30} -204 ${x + 26} -170 ${x} -150Z" fill="${i % 2 ? '#fb923c' : '#f97316'}"/>`).join('')}</g>${[0, 1.4].map((d) => `<circle class="gh-smoke" cx="0" cy="-230" r="14" style="animation-delay:-${d}s"/>`).join('')}<path d="M90 -10Q20 -60 10 -120" stroke="#3b82f6" stroke-width="3" fill="none" stroke-dasharray="6 5" class="gh-flowline"/></g>`,
    seed: () => `<g transform="translate(560 ${GY - 14})"><path d="M-40 0Q0 -16 40 0Z" fill="#78350f"/><g class="gh-sprout" style="animation-delay:.4s"><path d="M0 -6V-50" stroke="#16a34a" stroke-width="4"/><path d="M0 -40Q-20 -56 -26 -42Q-16 -30 0 -40ZM0 -46Q20 -64 26 -50Q16 -36 0 -46Z" fill="#4ade80"/></g><ellipse cy="-4" rx="7" ry="5" fill="#a16207"/></g>`,
    flag: () => iranFlag(296, 292, 1.4, 0.2),
    boat: () => `<g class="gh-sail"><g transform="translate(0 210)"><path d="M-50 0H54L40 18H-36Z" fill="#7c2d12"/><path d="M0 0V-66" stroke="#78350f" stroke-width="3"/><path d="M2 -64L44 -6H2Z" fill="#fff7ed"/><path d="M-2 -56L-34 -8H-2Z" fill="#fde68a"/></g></g>`,
    flag2: () => `<g transform="translate(560 120)"><rect x="-44" y="-10" width="88" height="70" fill="#e8c48f" stroke="#a16207"/><path d="M0 -10V-80" stroke="#94a3b8" stroke-width="3"/><g class="gh-lower"><g class="gh-flagwave"><rect y="-80" width="44" height="28" fill="#1e3a8a"/><path d="M0 -80L44 -52M44 -80L0 -52" stroke="#fff" stroke-width="5"/><path d="M22 -80V-52M0 -66H44" stroke="#fff" stroke-width="7"/><path d="M22 -80V-52M0 -66H44" stroke="#dc2626" stroke-width="3"/></g></g></g>`,
    water: () => `<g transform="translate(320 ${GY - 120})"><g class="gh-shine"><circle r="30" fill="#bae6fd" opacity=".4"/></g><g class="gh-bob"><path d="M-14 -20H14L18 10Q0 22 -18 10Z" fill="#c2410c" stroke="#7c2d12" stroke-width="2"/><ellipse cy="-20" rx="14" ry="4" fill="#38bdf8"/></g></g>`,
    rocks: () => [[170, 0], [210, 1.1], [460, 0.5], [430, 1.6]].map(([x, d]) => `<g class="gh-rockfall" style="animation-delay:-${d}s"><g transform="translate(${x} 40)"><circle r="15" fill="#a8a29e" stroke="#57534e" stroke-width="2.4"/><path d="M-6 -4l5 3l6 -4" stroke="#57534e" stroke-width="1.6" fill="none"/></g></g>`).join(''),
    deer: () => `<g transform="translate(560 ${GY - 132})"><rect x="-46" y="-36" width="92" height="74" fill="#fff" stroke="#78350f" stroke-width="3"/><g class="gh-draw"><path d="M-24 18L-20 0Q-18 -10 -4 -10H14Q20 -10 22 -16L26 -24M22 -16L30 -20M26 -24L22 -32M26 -24L32 -30M-20 0L-26 22M-6 -10L-10 22M8 -10L10 22M14 -10L18 22" stroke="#92400e" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="25" cy="-14" r="1.6" fill="#111"/></g></g>`,
    tasht: () => `<g transform="translate(140 40)"><g class="gh-tasht"><ellipse rx="26" ry="8" fill="#b45309" stroke="#78350f" stroke-width="2"/><path d="M-26 0Q-22 16 0 18Q22 16 26 0" fill="#d97706" stroke="#78350f" stroke-width="2"/></g><g class="gh-bang"><text x="40" y="160" font-size="22" font-weight="900" fill="#fde047" ${FONT}>بَنگ!</text><path d="M-30 150l-14 -10M30 150l14 -10M0 140v-16" stroke="#fde047" stroke-width="3" stroke-linecap="round"/></g></g>`,
    shahnameh: () => `<g transform="translate(560 120)"><g class="gh-shine"><circle r="46" fill="#fde68a" opacity=".3"/></g><g class="gh-bookflip"><path d="M-40 0L0 -12L40 0V40L0 28L-40 40Z" fill="#fef3c7" stroke="#7c2d12" stroke-width="3"/><path d="M0 -12V28" stroke="#7c2d12" stroke-width="2"/><path d="M-32 8H-8M-32 18H-8M8 8H32M8 18H32" stroke="#b45309" stroke-width="2"/><text x="0" y="-20" text-anchor="middle" font-size="12" font-weight="900" fill="#7c2d12" ${FONT}>شاهنامه</text></g></g>`,
    feather: () => [[200, 0, '#14b8a6'], [300, 1.6, '#f59e0b'], [460, 0.8, '#ec4899']].map(([x, d, c]) => `<g class="gh-feather" style="animation-delay:-${d}s"><g transform="translate(${x} 40)"><path d="M0 -20Q12 -6 0 22Q-12 -6 0 -20Z" fill="${c}"/><path d="M0 -18V26" stroke="#fde68a" stroke-width="1.6"/></g></g>`).join(''),
    frames: () => `<g transform="translate(150 70)"><g class="gh-shine"><circle r="16" fill="#fff" opacity=".7"/></g></g><g transform="translate(380 150)"><g class="gh-shine" style="animation-delay:-1s"><circle r="14" fill="#fff" opacity=".7"/></g></g>`,
    calligraphy: () => `<g transform="translate(320 110)"><g class="gh-shine"><circle r="70" fill="#bbf7d0" opacity=".25"/></g><g class="gh-bob"><rect x="-80" y="-40" width="160" height="80" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="6"/><rect x="-70" y="-30" width="140" height="60" fill="#ecfdf5"/><text x="0" y="-2" text-anchor="middle" font-size="17" font-weight="900" fill="#166534" ${FONT}>یا صاحب الزّمان</text><text x="0" y="20" text-anchor="middle" font-size="10" font-weight="700" fill="#15803d" ${FONT}>عجّل الله تعالی فرجک</text></g></g>`,
    car: () => `<g class="gh-amb" style="animation-duration:12s"><g transform="translate(0 ${GY + 4})"><path d="M0 -26H24L36 -42H76L92 -26H112V-6H0Z" fill="#2563eb"/><rect x="42" y="-38" width="30" height="12" fill="#bae6fd"/><circle cx="24" cy="-4" r="9" fill="#1f2937"/><circle cx="90" cy="-4" r="9" fill="#1f2937"/></g></g><g transform="translate(560 70)"><circle r="26" fill="#fff" stroke="#16a34a" stroke-width="4"/><text y="7" text-anchor="middle" font-size="18" font-weight="900" fill="#166534" ${FONT}>۵۰</text></g>`,
    lamp: () => `<g transform="translate(110 ${GY - 120})"><path d="M0 0V40" stroke="#facc15" stroke-width="3"/><path d="M-16 0L-8 -20H8L16 0Z" fill="#fde047"/></g><circle class="gh-lighton" cx="320" cy="180" r="400" fill="#fef9c3"/>`,
    wind: () => Array.from({ length: 5 }, (_, i) => `<g class="gh-gust" style="animation-delay:-${i * 0.6}s"><path d="M${-40 + i * 50} ${90 + i * 36}q60 -16 120 0t120 0" stroke="#fff" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/></g>`).join(''),
    grove: () => [80, 150, 480, 560, 620, 30].map((x, i) => `<g class="gh-sprout" style="animation-delay:${(0.2 + i * 0.25).toFixed(2)}s">${pine(x, GY - 10, 0.5 + (i % 3) * 0.12, i % 2 ? '#15803d' : '#166534', i)}</g>`).join(''),
    quran: () => `<g transform="translate(560 ${GY - 40})"><g class="gh-shine"><circle cy="-30" r="40" fill="#bbf7d0" opacity=".35"/></g><path d="M-30 18L30 -18M30 18L-30 -18" stroke="#92400e" stroke-width="6" stroke-linecap="round"/><path d="M-30 -18L0 -28L30 -18V-4L0 -14L-30 -4Z" fill="#166534" stroke="#facc15" stroke-width="2"/></g>`,
    locust: () => `<g transform="translate(560 ${GY - 120})"><g class="gh-shine"><circle r="30" fill="#fde047" opacity=".25"/></g><g class="gh-bob"><rect x="-26" y="-14" width="52" height="30" rx="5" fill="#a16207" stroke="#78350f" stroke-width="2"/><path d="M-26 -4H26" stroke="#facc15" stroke-width="3"/><text x="0" y="-22" text-anchor="middle" font-size="11" font-weight="900" fill="#7c2d12" ${FONT}>صد گنج؟ نه!</text></g></g>`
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
      return `<g class="gh-eyes"><circle cx="-6" cy="-3" r="4.6" fill="#fff" stroke="#1f2937" stroke-width="1"/><circle cx="6" cy="-3" r="4.6" fill="#fff" stroke="#1f2937" stroke-width="1"/><circle cx="-6" cy="-3" r="${p}" fill="#1f2937"/><circle cx="6" cy="-3" r="${p}" fill="#1f2937"/></g>`;
    }
    if (mood === 'frown' || mood === 'angry') return '<g class="gh-eyes"><ellipse cx="-6" cy="-2" rx="2.4" ry="2.2" fill="#1f2937"/><ellipse cx="6" cy="-2" rx="2.4" ry="2.2" fill="#1f2937"/></g>';
    const dy = mood === 'sad' ? 0 : -2;
    return `<g class="gh-eyes"><ellipse cx="-6" cy="${dy}" rx="2.4" ry="2.9" fill="#1f2937"/><ellipse cx="6" cy="${dy}" rx="2.4" ry="2.9" fill="#1f2937"/><circle cx="-5.2" cy="${dy - 1}" r=".9" fill="#fff"/><circle cx="6.8" cy="${dy - 1}" r=".9" fill="#fff"/></g>`;
  }
  function mouth(mood) {
    switch (mood) {
      case 'happy': return '<path class="gh-mouth" d="M-7 4Q0 13 7 4Z" fill="#7a2e1f"/><path d="M-4 8Q0 10 4 8" stroke="#f87171" stroke-width="1.8" fill="none"/>';
      case 'sad': return '<path class="gh-mouth" d="M-5 9Q0 4 5 9" stroke="#7a2e1f" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case 'wow': return '<ellipse class="gh-mouth" cx="0" cy="7" rx="3.6" ry="4.6" fill="#7a2e1f"/>';
      case 'angry': return '<path class="gh-mouth" d="M-6 9Q0 3 6 9Z" fill="#7a2e1f"/><path d="M-4 7.4H4" stroke="#fff" stroke-width="1.6"/>';
      case 'scared': return '<path class="gh-mouth" d="M-6 8Q-3 5 0 8T6 8" stroke="#7a2e1f" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case 'shy': return '<path class="gh-mouth" d="M-3 6Q0 8 3 6" stroke="#7a2e1f" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      case 'frown': return '<path class="gh-mouth" d="M-5 8Q0 6 5 8" stroke="#7a2e1f" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      default: return '<path class="gh-mouth" d="M-6 5Q0 11 6 5" stroke="#7a2e1f" stroke-width="2" fill="none" stroke-linecap="round"/>';
    }
  }
  function moodFx(mood) {
    if (mood === 'sad') return '<path class="gh-tear" d="M-7 2q-2 4 0 6q2 -2 0 -6Z" fill="#60a5fa"/>';
    if (mood === 'angry') return '<g class="gh-steam2"><circle cx="-16" cy="-22" r="3" fill="#cbd5e1"/><circle cx="16" cy="-22" r="3" fill="#cbd5e1"/></g><circle cx="-10" cy="4" r="4" fill="#ef4444" opacity=".35"/><circle cx="10" cy="4" r="4" fill="#ef4444" opacity=".35"/>';
    if (mood === 'scared') return '<path class="gh-sweat" d="M12 -12q-3 5 0 7q3 -2 0 -7Z" fill="#7dd3fc"/>';
    if (mood === 'shy') return '<ellipse cx="-10" cy="4" rx="4.6" ry="2.8" fill="#fb7185" opacity=".7"/><ellipse cx="10" cy="4" rx="4.6" ry="2.8" fill="#fb7185" opacity=".7"/><path d="M-12 4l2-2M-9 5l2-2M8 5l2-2M11 4l2-2" stroke="#e11d48" stroke-width=".8"/>';
    if (mood === 'wow') return '<g class="gh-pop"><path d="M-22 -24l-4-6M22 -24l4-6M0 -30v-7" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/></g>';
    return '<ellipse cx="-10" cy="4" rx="3.6" ry="2.2" fill="#fb7185" opacity=".4"/><ellipse cx="10" cy="4" rx="3.6" ry="2.2" fill="#fb7185" opacity=".4"/>';
  }
  /* کلاه‌ها و سربندها (روی سرِ مرکز ۰،۰) */
  function hatSvg(c) {
    const h = c.hat, k = c.hatC || '#f8fafc';
    if (!h) return '';
    if (h === 'turban') return `<path d="M-19 -5Q-21 -27 0 -29Q21 -27 19 -5Q10 -12 0 -12Q-10 -12 -19 -5Z" fill="${k}" stroke="rgba(0,0,0,.18)" stroke-width="1.2"/><path d="M-17 -12Q0 -24 17 -12M-15 -19Q0 -28 15 -19" stroke="rgba(0,0,0,.14)" stroke-width="1.6" fill="none"/>`;
    if (h === 'cap') return `<path d="M-17 -9Q-15 -25 0 -25Q15 -25 17 -9Q8 -13 0 -13Q-8 -13 -17 -9Z" fill="${k}"/><circle cy="-25" r="2.4" fill="${k}"/>`;
    if (h === 'south') return `<path d="M-20 6Q-23 -25 0 -27Q23 -25 20 6L24 24L15 25L13 -3Q0 -11 -13 -3L-15 25L-24 24Z" fill="${k}" stroke="rgba(0,0,0,.14)"/><path d="M-19 -9Q0 -17 19 -9" stroke="#334155" stroke-width="3.4" fill="none"/>`;
    if (h === 'pith') return `<ellipse cy="-11" rx="27" ry="6" fill="${k}" stroke="rgba(0,0,0,.2)"/><path d="M-16 -12Q-16 -32 0 -32Q16 -32 16 -12Z" fill="${k}" stroke="rgba(0,0,0,.2)"/><path d="M-16 -15H16" stroke="#78350f" stroke-width="2"/>`;
    if (h === 'helmet') return `<path d="M-19 -2Q-21 -28 0 -29Q21 -28 19 -2L15 -4Q14 -14 0 -15Q-14 -14 -15 -4Z" fill="${k}" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/><path d="M-2 -15V-2H2V-15Z" fill="${k}"/><path d="M0 -29V-36" stroke="${k}" stroke-width="4" stroke-linecap="round"/>`;
    if (h === 'plume') return `<path d="M-19 -2Q-21 -28 0 -29Q21 -28 19 -2L15 -4Q14 -14 0 -15Q-14 -14 -15 -4Z" fill="${k}" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/><g class="gh-plume"><path d="M-16 -30Q0 -48 22 -30Q8 -36 -16 -30Z" fill="#dc2626"/></g>`;
    if (h === 'mongol') return `<path d="M-16 -12L0 -40L16 -12Z" fill="${k}"/><path d="M-20 -10Q0 -18 20 -10V-4Q0 -12 -20 -4Z" fill="#78350f"/><circle cy="-40" r="3" fill="#facc15"/>`;
    if (h === 'crown') return `<path d="M-16 -12L-18 -32L-9 -22L0 -36L9 -22L18 -32L16 -12Z" fill="${k}" stroke="#a16207" stroke-width="1.4"/><circle cy="-20" r="2.6" fill="#dc2626"/><circle cx="-10" cy="-16" r="1.8" fill="#2563eb"/><circle cx="10" cy="-16" r="1.8" fill="#16a34a"/>`;
    if (h === 'fire') return `<ellipse cy="-9" rx="25" ry="6" fill="${k}" stroke="rgba(0,0,0,.25)"/><path d="M-17 -10Q-17 -32 0 -33Q17 -32 17 -10Z" fill="${k}" stroke="rgba(0,0,0,.25)"/><path d="M0 -33V-12" stroke="#ca8a04" stroke-width="3"/><path d="M-6 -24H6V-14H-6Z" fill="#dc2626"/>`;
    return '';
  }
  const glassesSvg = '<g fill="none" stroke="#1f2937" stroke-width="1.6"><circle cx="-6.5" cy="-2.5" r="5.4"/><circle cx="6.5" cy="-2.5" r="5.4"/><path d="M-1.1 -3H1.1M-12 -3L-16 -5M12 -3L16 -5"/></g>';
  /* دهانِ باز برای هم‌زمانی با صدا (js/hakim-lips.js): پنهان است و هنگام «بخوان» به اندازهٔ بلندیِ صدا باز می‌شود */
  const LIP = '<g class="gh-lip"><ellipse cx="0" cy="7.8" rx="4.4" ry="4.6" fill="#7a2e1f"/><ellipse cx="0" cy="10.4" rx="2.7" ry="1.7" fill="#f87171"/></g>';
  const LIP_BEAK = '<g class="gh-lip"><path d="M-4.4 5L0 13L4.4 5Z" fill="#7a2e1f"/></g>';
  const faceG = (mood, beak) => `<g class="gh-face gh-m-${mood || 'calm'}">${brow(mood)}${eyes(mood)}${moodFx(mood)}${beak ? `<path class="gh-mouth" d="M-5 4L0 12L5 4Z" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>` + LIP_BEAK : mouth(mood) + LIP}</g>`;
  /* سرِ موجودات (برای چهرهٔ کوچک و آواتار گفت‌وگو) */
  function creatureHead(c, mood) {
    const f = c.form, k = c.c || '#16a34a';
    if (f === 'bird' || f === 'simorgh') return `${f === 'simorgh' ? `<path d="M-6 -16Q-10 -34 4 -40Q0 -28 10 -32Q2 -20 6 -16Z" fill="#f59e0b"/>` : ''}<circle r="17" fill="${k}"/><circle cy="6" r="10" fill="#fff" opacity=".25"/>${faceG(mood, true)}`;
    if (f === 'chenar' || f === 'pine') return `<g fill="${k}">${f === 'pine' ? '<path d="M0 -30L18 0L12 0L22 18H-22L-12 0L-18 0Z"/>' : '<circle cx="-12" cy="-6" r="13"/><circle cx="12" cy="-6" r="13"/><circle cy="-16" r="14"/><circle cy="4" r="16"/>'}</g><ellipse cy="4" rx="11" ry="12" fill="#a16207"/>${faceG(mood)}`;
    if (f === 'pumpkin') return `<path d="M0 -18Q4 -26 10 -26" stroke="#15803d" stroke-width="3" fill="none"/><ellipse rx="20" ry="16" fill="${k}"/><path d="M-8 -14Q-12 0 -8 14M8 -14Q12 0 8 14" stroke="#d97706" stroke-width="1.6" fill="none"/>${faceG(mood)}`;
    if (f === 'ant') return `<path d="M-6 -14Q-10 -26 -16 -28M6 -14Q10 -26 16 -28" stroke="${k}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-16" cy="-28" r="2.4" fill="${k}"/><circle cx="16" cy="-28" r="2.4" fill="${k}"/><circle r="16" fill="${k}"/><circle cx="-5" cy="-7" r="4" fill="#fff" opacity=".2"/>${faceG(mood)}`;
    return `<circle r="17" fill="${k}"/>${faceG(mood)}`;
  }
  /* سر (مرکز ۰،۰) — برای چهره‌های بازی هم استفاده می‌شود */
  function head(c, mood) {
    if (c.kind === 'creature') return creatureHead(c, mood);
    const sk = SKIN[c.kind] || SKIN.boy, k = c.kind;
    let back = '', front = '';
    if (k === 'girl' || k === 'woman' || k === 'oldwoman') {
      const sc = c.scarf || '#7c3aed';
      const long = k === 'girl' ? 30 : 36;
      back = `<path d="M-21 0C-23 -16 -14 -24 0 -24C14 -24 23 -16 21 0C22 12 24 ${long - 8} 26 ${long}Q0 ${long + 8} -26 ${long}C-24 ${long - 8} -22 12 -21 0Z" fill="${sc}"/>`;
      front = `<path d="M-15 -2C-16 -14 -9 -18 0 -18C9 -18 16 -14 15 -2" stroke="${sc}" stroke-width="5" fill="none"/><path d="M-10 -16Q0 -20 10 -16" stroke="#fff" stroke-width="1.6" opacity=".35" fill="none"/>`;
    } else if (k === 'oldman') {
      back = `<circle cx="-16" cy="2" r="4.6" fill="${sk}"/><circle cx="16" cy="2" r="4.6" fill="${sk}"/>`;
      front = `<path d="M-15 -4Q-16 -10 -12 -12M15 -4Q16 -10 12 -12" stroke="${c.hair}" stroke-width="4" fill="none" stroke-linecap="round"/>${c.hat ? '' : '<path d="M-11 -14Q0 -24 11 -14Q0 -18 -11 -14Z" fill="#f8fafc"/>'}<path d="M-13 6Q-12 22 0 24Q12 22 13 6Q8 12 0 12Q-8 12 -13 6Z" fill="${c.hair}"/>`;
    } else {
      back = `<circle cx="-16" cy="1" r="4.6" fill="${sk}"/><circle cx="16" cy="1" r="4.6" fill="${sk}"/>` +
        (c.girlish ? `<g fill="${c.hair || '#3b2414'}"><ellipse cx="-20" cy="8" rx="5" ry="9"/><ellipse cx="20" cy="8" rx="5" ry="9"/></g><circle cx="-19" cy="-2" r="3.4" fill="#ec4899"/><circle cx="19" cy="-2" r="3.4" fill="#ec4899"/>` : '');
      front = `<path d="M-17 -2Q-19 -22 0 -22Q19 -22 17 -2Q15 -12 9 -13Q4 -9 -2 -14Q-8 -9 -14 -12Q-16 -7 -17 -2Z" fill="${c.hair || '#3b2414'}"/>` + (k === 'man' ? `<path d="M-13 6Q-12 18 0 19Q12 18 13 6Q8 11 0 11Q-8 11 -13 6Z" fill="${c.hair || '#3b2414'}" opacity=".85"/>` : '');
    }
    const r = k === 'girl' || k === 'woman' || k === 'oldwoman' ? 15.5 : 17;
    return back + `<ellipse cx="0" cy="0" rx="${r}" ry="${r + 0.6}" fill="${sk}"/>` + (k === 'oldwoman' || k === 'oldman' ? '<path d="M-9 -9q3 1 6 0M3 -9q3 1 6 0" stroke="#c08457" stroke-width=".8" fill="none" opacity=".6"/>' : '') + front +
      `<g class="gh-face gh-m-${mood || 'calm'}">${brow(mood)}${eyes(mood)}${moodFx(mood)}${mouth(mood)}${LIP}</g>` + (c.glasses ? glassesSvg : '') + hatSvg(c);
  }
  const sayBubble = (x) => `<g class="gh-say" transform="translate(${x < W / 2 ? 18 : -18} -128)"><g class="gh-say-in"><path d="M-18 -14H18Q24 -14 24 -8V4Q24 10 18 10H4L-2 18L-4 10H-18Q-24 10 -24 4V-8Q-24 -14 -18 -14Z" fill="#fff" stroke="#334155" stroke-width="1.6"/><circle class="gh-dot" cx="-9" cy="-2" r="2.6" fill="#334155"/><circle class="gh-dot" cx="0" cy="-2" r="2.6" fill="#334155" style="animation-delay:.15s"/><circle class="gh-dot" cx="9" cy="-2" r="2.6" fill="#334155" style="animation-delay:.3s"/></g></g>`;
  /* موجودات قصه: بلبل، چنار، کدو، سیمرغ، کاج و مور */
  function creature(c, x, y, s, o) {
    const i = o.idx || 0, mood = o.mood || 'calm', k = c.c || '#16a34a', f = c.form;
    if (f === 'chenar' || f === 'pine') s *= 0.84;
    const d = ((i * 0.83) % 3).toFixed(2), enter = (0.15 + i * 0.14).toFixed(2), wx = (x < W / 2 ? -1 : 1) * 70;
    const fxm = mood === 'scared' ? ' tremble' : mood === 'happy' ? ' hop' : mood === 'angry' ? ' stomp' : '';
    const toC = x < W / 2 ? 1 : -1;
    let body = '', headY = -60, hs = 1, sayY = -128, beak = false;
    if (f === 'bird') {
      body = `<path d="M-30 0H30" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M0 0V-26" stroke="#78350f" stroke-width="4"/><path d="M-20 -26H24" stroke="#78350f" stroke-width="4" stroke-linecap="round"/><path d="M10 -30L22 -14" stroke="#f59e0b" stroke-width="2"/>` +
        `<g transform="translate(0 -46)"><path d="M14 4L36 12L16 14Z" fill="${k}" opacity=".85" transform="scale(${-toC} 1)"/><ellipse rx="18" ry="16" fill="${k}"/><ellipse cy="6" rx="11" ry="9" fill="#fde68a" opacity=".55"/><g class="gh-wingflap"><path d="M-4 -2Q-26 -14 -20 8Q-10 6 -4 -2Z" fill="${k}" stroke="rgba(0,0,0,.2)" transform="scale(${toC} 1)"/></g></g>`;
      headY = -70; hs = 0.62; sayY = -104; beak = true;
    } else if (f === 'simorgh') {
      body = `<g class="gh-wingbig"><path d="M-10 -96Q-90 -150 -120 -70Q-80 -96 -40 -70Z" fill="${k}" opacity=".9"/><path d="M-30 -94Q-70 -124 -96 -86" stroke="#fde68a" stroke-width="3" fill="none"/></g><g class="gh-wingbig r"><path d="M10 -96Q90 -150 120 -70Q80 -96 40 -70Z" fill="${k}" opacity=".9"/><path d="M30 -94Q70 -124 96 -86" stroke="#fde68a" stroke-width="3" fill="none"/></g>` +
        `<g class="gh-tail">${['#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316'].map((cc, j) => `<path d="M0 -60Q${-40 + j * 20} -20 ${-70 + j * 35} -4" stroke="${cc}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${-70 + j * 35}" cy="-4" r="6" fill="${cc}"/>`).join('')}</g>` +
        `<ellipse cy="-82" rx="28" ry="34" fill="${k}"/><ellipse cy="-74" rx="16" ry="20" fill="#99f6e4" opacity=".55"/><path d="M-10 0V-50M10 0V-50" stroke="#b45309" stroke-width="4"/>`;
      headY = -128; hs = 1; sayY = -170; beak = true;
    } else if (f === 'chenar') {
      body = `<path d="M-20 0Q-12 -40 -14 -100H14Q12 -40 20 0Z" fill="#a16207"/><path d="M-8 -20Q-4 -50 -6 -90M6 -30Q8 -60 4 -96" stroke="#78350f" stroke-width="2" fill="none" opacity=".6"/><path d="M-20 0Q-34 4 -40 0M20 0Q34 4 40 0" stroke="#a16207" stroke-width="6" stroke-linecap="round"/>` +
        `<g class="gh-sway2" style="animation-delay:-${d}s">${[[-46, -130, 34], [0, -150, 42], [46, -128, 34], [-26, -176, 30], [26, -178, 30], [0, -200, 26]].map(([cx, cy, r], j) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${j % 2 ? k : '#16a34a'}"/>`).join('')}${[[-40, -140], [30, -160], [0, -186], [-14, -120], [44, -120]].map(([cx, cy]) => `<path d="M${cx} ${cy}l6 -8l6 8l-6 4z" fill="#4ade80"/>`).join('')}</g>`;
      headY = -62; hs = 1.05; sayY = -236;
    } else if (f === 'pumpkin') {
      body = `<path d="M30 -30Q50 -60 40 -100Q30 -130 50 -150" stroke="#15803d" stroke-width="4" fill="none"/><path d="M40 -100q16 -10 22 4q-14 8 -22 -4zM46 -136q-18 -6 -20 8q14 4 20 -8z" fill="#22c55e"/><circle cx="54" cy="-150" r="5" fill="none" stroke="#15803d" stroke-width="2"/>` +
        `<ellipse cy="-30" rx="38" ry="30" fill="${k}"/>${[-22, -8, 8, 22].map((xx) => `<path d="M${xx} -58Q${xx * 1.4} -30 ${xx} -2" stroke="#d97706" stroke-width="2" fill="none"/>`).join('')}<path d="M0 -58Q4 -70 12 -72" stroke="#15803d" stroke-width="4" fill="none"/>`;
      headY = -30; hs = 1.05; sayY = -120;
    } else if (f === 'pine') {
      const lean = (mood === 'scared' || mood === 'shy') ? toC * 12 : 0;
      body = `<g transform="rotate(${lean})"><rect x="-8" y="-30" width="16" height="30" fill="#78350f"/><g class="gh-sway2" style="animation-delay:-${d}s"><path d="M0 -190L42 -120H22L54 -66H30L62 -26H-62L-30 -66H-54L-22 -120H-42Z" fill="${k}"/><path d="M0 -180L14 -140M-8 -110L20 -80" stroke="#4ade80" stroke-width="3" opacity=".5"/>${[[-20, -96], [24, -58], [-30, -44]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy}" rx="4" ry="6" fill="#92400e"/>`).join('')}</g></g>`;
      headY = -76; hs = 1; sayY = -210;
      if (lean) return `<g class="gh-person" data-id="${c.id}" transform="translate(${R1(x)} ${R1(y)}) scale(${R1(s * 100) / 100})"><g class="gh-in" style="--wx:${wx}px;animation-delay:${enter}s"><ellipse class="gh-shadow" rx="40" ry="6" fill="#000" opacity=".16"/><g class="gh-p${fxm}" style="animation-delay:-${d}s">${body}<g transform="rotate(${lean})"><g class="gh-head"><g transform="translate(0 ${headY}) scale(${hs})">${faceG(mood)}</g></g></g></g>${sayBubble(x).replace('-128', String(sayY))}</g></g>`;
    } else if (f === 'ant') {
      const legs = [-14, 0, 14].map((lx, j) => `<g class="gh-antleg ${j % 2 ? 'b' : ''}"><path d="M${lx} -18L${lx - 8} -6L${lx - 12} 0M${lx} -18L${lx + 8} -6L${lx + 10} 0" stroke="${k}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join('');
      body = `<g transform="scale(${toC} 1)">${legs}<ellipse cx="-24" cy="-24" rx="18" ry="14" fill="${k}"/><ellipse cx="0" cy="-22" rx="10" ry="9" fill="${k}"/><circle cx="-28" cy="-30" r="4" fill="#fff" opacity=".2"/>` +
        `<g class="gh-load"><path d="M-40 -46L10 -60L14 -54L-36 -38Z" fill="#65a30d" stroke="#3f6212" stroke-width="1.6"/><path d="M10 -60L30 -78" stroke="#65a30d" stroke-width="4" stroke-linecap="round"/><path d="M-30 -42l4 -6M-18 -46l4 -6M-6 -50l4 -6" stroke="#3f6212" stroke-width="1.6"/></g></g>`;
      headY = -30; hs = 0.95; sayY = -110;
      body += ''; return `<g class="gh-person" data-id="${c.id}" transform="translate(${R1(x)} ${R1(y)}) scale(${R1(s * 100) / 100})"><g class="gh-in" style="--wx:${wx}px;animation-delay:${enter}s"><ellipse class="gh-shadow" rx="36" ry="5" fill="#000" opacity=".16"/><g class="gh-p${fxm}" style="animation-delay:-${d}s">${body}<g class="gh-head" style="animation-delay:-${d}s"><g transform="translate(${toC * 18} ${headY}) scale(${hs})">${creatureHead(c, mood)}</g></g></g>${sayBubble(x).replace('-128', String(sayY))}</g></g>`;
    }
    return `<g class="gh-person" data-id="${c.id}" transform="translate(${R1(x)} ${R1(y)}) scale(${R1(s * 100) / 100})"><g class="gh-in" style="--wx:${wx}px;animation-delay:${enter}s"><ellipse class="gh-shadow" rx="${f === 'simorgh' || f === 'chenar' ? 54 : 30}" ry="6" fill="#000" opacity=".16"/><g class="gh-p${fxm}" style="animation-delay:-${d}s">${body}<g class="gh-head" style="animation-delay:-${d}s"><g transform="translate(0 ${headY}) scale(${hs})">${f === 'simorgh' ? `<path d="M-6 -16Q-10 -34 4 -40Q0 -28 10 -32Q2 -20 6 -16Z" fill="#f59e0b"/><circle r="19" fill="${k}"/>` : f === 'bird' ? `<circle r="15" fill="${k}"/>` : ''}${faceG(mood, beak)}</g></g></g>${sayBubble(x).replace('-128', String(sayY))}</g></g>`;
  }
  /* بدن کامل (پا روی ۰) */
  function person(c, x, y, s, opts) {
    const o = opts || {};
    if (c.kind === 'creature') return creature(c, x, y, s, o);
    const i = o.idx || 0, mood = o.mood || 'calm', sk = SKIN[c.kind] || SKIN.boy, k = c.kind;
    const girl = k === 'girl' || k === 'woman' || k === 'oldwoman';
    const scale = s * (k === 'child' ? 0.8 : (k === 'woman' || k === 'man' || k === 'oldman' || k === 'oldwoman') ? 1.16 : 1) * (c.tall ? 1.08 : 1);
    const d = ((i * 0.83) % 3).toFixed(2);
    const hem = girl ? -24 : c.robe ? -7 : -34;
    const legs = `<g class="gh-leg l"><rect x="-11" y="-36" width="9" height="34" rx="4" fill="${c.pants || '#334155'}"/><ellipse cx="-7" cy="-1.5" rx="8" ry="4" fill="#3b2b2b"/></g><g class="gh-leg r"><rect x="2" y="-36" width="9" height="34" rx="4" fill="${c.pants || '#334155'}"/><ellipse cx="7" cy="-1.5" rx="8" ry="4" fill="#3b2b2b"/></g>`;
    const wave = o.wave ? ' wave' : '';
    const armL = `<g class="gh-arm l"><rect x="-23" y="-66" width="9" height="30" rx="4.5" fill="${c.shirt}" transform="rotate(10 -18 -66)"/><circle cx="-13" cy="-36" r="4.6" fill="${sk}"/></g>`;
    const armR = `<g class="gh-arm r${wave}" style="animation-delay:-${d}s"><rect x="14" y="-66" width="9" height="30" rx="4.5" fill="${c.shirt}" transform="rotate(-10 18 -66)"/><circle cx="13" cy="-36" r="4.6" fill="${sk}"/></g>`;
    const cape = c.cape ? `<g class="gh-cape"><path d="M-14 -68H14L28 -8Q0 -2 -28 -8Z" fill="${c.cape}"/></g>` : '';
    let body;
    if (girl) body = `<path d="M-15 -60Q-15 -70 -6 -70H6Q15 -70 15 -60L20 ${hem}Q0 ${hem + 6} -20 ${hem}Z" fill="${c.shirt}"/><path d="M-18 ${hem - 10}H18" stroke="#fff" stroke-width="1.4" opacity=".3"/>`;
    else if (c.robe) body = `<path d="M-15 -60Q-15 -70 -6 -70H6Q15 -70 15 -60L22 ${hem}Q0 ${hem + 4} -22 ${hem}Z" fill="${c.shirt}"/><path d="M0 -68L4 ${hem + 2}" stroke="rgba(0,0,0,.18)" stroke-width="2"/><path d="M-16 -44Q0 -40 16 -44" stroke="${c.hatC && c.hat !== 'crown' ? c.hatC : '#facc15'}" stroke-width="4" fill="none"/><path d="M-6 -70L0 -62L6 -70" fill="#fff" opacity=".7"/>`;
    else body = `<path d="M-15 -60Q-15 -70 -6 -70H6Q15 -70 15 -60L14 ${hem}Q0 ${hem + 4} -14 ${hem}Z" fill="${c.shirt}"/><path d="M-6 -70L0 -62L6 -70" fill="#fff" opacity=".8"/>`;
    const medal = c.medal ? `<g class="gh-pmedal"><path d="M-6 -70L0 -56L6 -70" stroke="#dc2626" stroke-width="3" fill="none"/><circle cy="-52" r="6" fill="#facc15" stroke="#b45309" stroke-width="1.4"/><circle class="gh-glint" cx="-2" cy="-54" r="1.6" fill="#fff"/></g>` : '';
    const enter = (0.15 + i * 0.14).toFixed(2), wx = (x < W / 2 ? -1 : 1) * 70;
    const fxm = mood === 'scared' ? ' tremble' : mood === 'happy' ? ' hop' : mood === 'angry' ? ' stomp' : '';
    return `<g class="gh-person" data-id="${c.id}" transform="translate(${R1(x)} ${R1(y)}) scale(${R1(scale * 100) / 100})"><g class="gh-in" style="--wx:${wx}px;animation-delay:${enter}s">` +
      `<ellipse class="gh-shadow" cx="0" cy="0" rx="24" ry="5" fill="#000" opacity=".16"/>` +
      `<g class="gh-p${fxm}" style="animation-delay:-${d}s">${cape}${legs}${armL}${o.wave ? '' : armR}${body}${medal}<rect x="-4" y="-76" width="8" height="8" rx="3" fill="${sk}"/>${o.wave ? armR : ''}` +
      `<g class="gh-head" style="animation-delay:-${d}s"><g transform="translate(0 -92)">${head(c, mood)}</g></g></g>` +
      sayBubble(x) + `</g></g>`;
  }
  function slots(n) {
    if (n <= 1) return [W / 2];
    if (n === 2) return [220, 420];
    return [160, 320, 480];
  }
  /* یک قاب قصه: صحنه + شخصیت‌ها (با حالت هرکدام) + وسیله */
  /* وقتی وسیلهٔ قصه آسمان را می‌گیرد (کتاب، تابلو، کارت، پرچم)، خورشیدِ صحنه پشتش نماند: کنار برود یا برداشته شود */
  const SUN_FOR_PROP = { shahnameh: 'off', car: 'off', meat: 'off', compare: 'off', flag2: 440 };
  const SUN_RE = /<g transform="translate\(([\d.]+) ([\d.]+)\)"><g class="gh-spin">(?:(?!<\/g>)[\s\S])*<\/g><circle[^>]*\/><circle[^>]*\/><\/g>/;
  function sceneFor(p) {
    const sc = scene(p.scene), mv = SUN_FOR_PROP[p.prop];
    if (mv == null) return sc;
    return mv === 'off' ? sc.replace(SUN_RE, '') : sc.replace(SUN_RE, (m, x, y) => m.replace(`translate(${x} ${y})`, `translate(${mv} ${y})`));
  }
  function panel(p, cast, label) {
    const people = (p.cast || []).map((id) => cast.find((c) => c.id === id)).filter(Boolean);
    const xs = slots(people.length);
    const moods = p.mood || {};
    /* data-x: جای هر شخصیت روی صحنه، تا نگاه، اشارهٔ دست و دوربین به سمت گوینده برگردد (app.js → talk) */
    const ppl = people.map((c, i) => person(c, xs[i], GY, 1.3, { idx: i, mood: moods[c.id] || 'calm', wave: i === 0 && !moods[c.id] }).replace('class="gh-person"', `class="gh-person" data-x="${xs[i]}"`)).join('');
    const z = ++uid;
    /* gh-cam: دوربین آرام روی کسی که حرف می‌زند جلو می‌رود؛ منظره و شخصیت‌ها با هم */
    return `<svg class="gh-panel-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label || ''}" preserveAspectRatio="xMidYMid slice" data-z="${z}"><g class="gh-cam">${sceneFor(p)}${prop(p.prop)}${ppl}</g></svg>`;
  }
  /* چهرهٔ بزرگ برای بازی «چهره‌ها چه می‌گویند؟» */
  const FACE_KID = [
    { kind: 'boy', hair: '#3b2414' }, { kind: 'girl', scarf: '#0ea5e9' }, { kind: 'boy', hair: '#111827' }, { kind: 'girl', scarf: '#e11d48' },
    { kind: 'boy', hair: '#4a2c17' }, { kind: 'girl', scarf: '#16a34a' }, { kind: 'boy', hair: '#1f2937' }
  ];
  function face(mood, k) {
    const c = FACE_KID[(k || 0) % FACE_KID.length];
    const fx = mood === 'scared' ? ' tremble' : mood === 'happy' ? ' hop' : mood === 'angry' ? ' stomp' : '';
    return `<svg class="gh-bigface" viewBox="-34 -34 68 68" aria-hidden="true" focusable="false"><circle r="33" fill="#fff" opacity=".7"/><g class="gh-p${fx}"><g transform="translate(0 4)">${head(c, mood)}</g></g></svg>`;
  }
  /* صورت کوچک داخل کارت موقعیت */
  function mini(ids, cast) {
    const ppl = (ids || []).map((id) => cast.find((c) => c.id === id)).filter(Boolean).slice(0, 2);
    if (!ppl.length) return '';
    return `<svg class="gh-mini" viewBox="${ppl.length > 1 ? '-60' : '-30'} -32 ${ppl.length > 1 ? 120 : 60} 60" aria-hidden="true" focusable="false">${ppl.map((c, i) => `<g transform="translate(${ppl.length > 1 ? (i ? 28 : -28) : 0} 0)">${head(c, 'calm')}</g>`).join('')}</svg>`;
  }
  /* عوض کردنِ حالِ چهره در وسطِ گفت‌وگو، بی‌آن‌که شخصیت دوباره کشیده شود (app.js → talk) */
  function faceFor(c, mood) {
    if (c.kind === 'creature') return faceG(mood, c.form === 'bird' || c.form === 'simorgh');
    return `<g class="gh-face gh-m-${mood || 'calm'}">${brow(mood)}${eyes(mood)}${moodFx(mood)}${mouth(mood)}${LIP}</g>`;
  }
  const moodMove = (mood) => (mood === 'scared' ? 'tremble' : mood === 'happy' ? 'hop' : mood === 'angry' ? 'stomp' : '');
  return { W, H, GY, scene, prop, person, panel, face, head, mini, tree, cloud, house, sun, bird, butterfly, flowerRow, faceFor, moodMove };
})();

