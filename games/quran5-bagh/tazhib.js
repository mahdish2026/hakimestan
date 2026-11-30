/* ============================================================
   باغ آیه‌ها — تذهیب گواهی‌نامهٔ قرآن
   ------------------------------------------------------------
   Everything is drawn in SVG (vector), so it is just as sharp on a phone,
   in a PDF and on printed A4. The coordinates are A4 millimetres (210×297).
   Parts, as in a real tazhib page:
     • تیغ (lapis rays) around the frame, in the margin
     • A lapis band with a gold arabesque chain (eslimi vine + khataei flowers)
     • Gold and lacquer-red rules (جدول)
     • A شمسه (eight-point star) in every corner and a lobed ترنج in the middle of each side
     • لچک (quarter medallion) in the four inner corners
     • A faint central ترنج behind the text, like an illuminated page
   BaghTazhib.sheet() → the decorative layer for HakimCert (artHtml)
   BaghTazhib.seal(full) → the sunburst seal «باغ آیه‌ها»
   BaghTazhib.verse(ar, fa, ref) → the inscription panel (کتیبه) for a verse
   ============================================================ */
(function (g) {
  'use strict';
  const W = 210, H = 297;
  const f = (n) => (Math.round(n * 100) / 100).toString();
  const GOLD = 'url(#tzGold)', LAPIS = '#14306e', LAPIS2 = '#1d4596', DEEP = '#0c1f4d', RED = '#a3262a', TURQ = '#2a9d9b', CREAM = '#fbf3dc';

  /* lobed shape (toranj): r = 1 + depth·cos(nθ), with an optional spike at the two ends of the long axis */
  function lobed(cx, cy, rx, ry, n, depth, tip, rot) {
    const pts = [];
    for (let i = 0; i < 240; i++) {
      const t = (i / 240) * Math.PI * 2;
      let r = 1 + depth * Math.cos(n * t);
      if (tip) { const d1 = Math.atan2(Math.sin(t - Math.PI / 2), Math.cos(t - Math.PI / 2)), d2 = Math.atan2(Math.sin(t + Math.PI / 2), Math.cos(t + Math.PI / 2)); r += tip * (Math.exp(-(d1 * d1) / 0.02) + Math.exp(-(d2 * d2) / 0.02)); }
      let x = Math.cos(t) * rx * r, y = Math.sin(t) * ry * r;
      if (rot) { const c = Math.cos(rot), s = Math.sin(rot); [x, y] = [x * c - y * s, x * s + y * c]; }
      pts.push(f(cx + x) + ' ' + f(cy + y));
    }
    return 'M' + pts.join('L') + 'Z';
  }
  function star8(cx, cy, r) {
    const p = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.58 : r; p.push(f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a))); }
    return 'M' + p.join('L') + 'Z';
  }
  function rosette(cx, cy, r, n, fill, core) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360;
      s += `<ellipse cx="${f(cx)}" cy="${f(cy - r * 0.55)}" rx="${f(r * 0.3)}" ry="${f(r * 0.55)}" transform="rotate(${f(a)} ${f(cx)} ${f(cy)})" fill="${fill}"/>`;
    }
    return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.3)}" fill="${core}"/>`;
  }

  /* the repeating band motif: two crossing vines make a chain of lens shapes, with a flower at each crossing */
  function bandPattern(id, transform) {
    const T = 16, B = 8, m = B / 2;
    const vine = `M0 ${m}C4 ${f(m - 3.6)} 8 ${f(m - 3.6)} 8 ${m}S12 ${f(m + 3.6)} 16 ${m}`;
    const vine2 = `M0 ${m}C4 ${f(m + 3.6)} 8 ${f(m + 3.6)} 8 ${m}S12 ${f(m - 3.6)} 16 ${m}`;
    const leaf = (x, y, up) => `<path d="M${f(x - 1.5)} ${f(y)}C${f(x - 0.8)} ${f(y + (up ? -1.9 : 1.9))} ${f(x + 0.8)} ${f(y + (up ? -1.9 : 1.9))} ${f(x + 1.5)} ${f(y)}C${f(x + 0.6)} ${f(y + (up ? -0.5 : 0.5))} ${f(x - 0.6)} ${f(y + (up ? -0.5 : 0.5))} ${f(x - 1.5)} ${f(y)}Z" fill="${GOLD}"/>`;
    return `<pattern id="${id}" width="${T}" height="${B}" patternUnits="userSpaceOnUse" patternTransform="${transform}">` +
      `<rect width="${T}" height="${B}" fill="url(#tzLapis)"/>` +
      `<path d="${vine}" fill="none" stroke="${GOLD}" stroke-width=".55"/><path d="${vine2}" fill="none" stroke="${GOLD}" stroke-width=".55"/>` +
      leaf(4, 1.05, true) + leaf(12, 6.95, false) + leaf(4, 6.95, false) + leaf(12, 1.05, true) +
      `<circle cx="4" cy="${m}" r=".75" fill="${RED}" stroke="${GOLD}" stroke-width=".25"/><circle cx="12" cy="${m}" r=".75" fill="${TURQ}" stroke="${GOLD}" stroke-width=".25"/>` +
      rosette(8, m, 1.7, 6, GOLD, RED) + rosette(0, m, 1.7, 6, GOLD, RED) + rosette(16, m, 1.7, 6, GOLD, RED) +
      `</pattern>`;
  }

  function sheet() {
    const o = 5.4, b = 8, i1 = o + b; // the band runs from 5.4 to 13.4 mm
    let s = `<svg class="tz-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>` +
      `<linearGradient id="tzGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="60" spreadMethod="reflect"><stop offset="0" stop-color="#8f5f17"/><stop offset=".35" stop-color="#e3b448"/><stop offset=".5" stop-color="#fff2bf"/><stop offset=".65" stop-color="#e3b448"/><stop offset="1" stop-color="#9b6a1d"/>` +
      `<animateTransform class="tz-anim" attributeName="gradientTransform" type="translate" values="0 0;60 60;0 0" dur="9s" repeatCount="indefinite"/></linearGradient>` +
      `<linearGradient id="tzLapis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LAPIS2}"/><stop offset="1" stop-color="${LAPIS}"/></linearGradient>` +
      `<radialGradient id="tzMed" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fff8e0"/><stop offset="1" stop-color="#f3dfa6"/></radialGradient>` +
      /* گره هشت‌پر: نقش بسیار کم‌رنگ زمینهٔ کاغذ */
      `<pattern id="tzGirih" width="14" height="14" patternUnits="userSpaceOnUse"><path d="${star8(7, 7, 5.2)}" fill="none" stroke="#b8862b" stroke-width=".22"/>` +
      `<path d="M0 0L2.2 2.2M14 0L11.8 2.2M0 14L2.2 11.8M14 14L11.8 11.8" stroke="#b8862b" stroke-width=".22"/><circle cx="7" cy="7" r=".7" fill="#b8862b"/></pattern>` +
      bandPattern('tzBandT', `translate(0 ${o})`) + bandPattern('tzBandB', `translate(0 ${H - i1})`) +
      bandPattern('tzBandL', `translate(${i1} 0) rotate(90)`) + bandPattern('tzBandR', `translate(${W - o} 0) rotate(90)`) +
      `</defs>`;

    /* تیغ: lapis rays in the margin */
    let rays = '';
    const ray = (x1, y1, x2, y2) => { rays += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`; };
    for (let x = 18, k = 0; x <= W - 18; x += 2.4, k++) { const L = k % 2 ? 1.5 : 2.7; ray(x, o - 0.7, x, o - 0.7 - L); ray(x, H - o + 0.7, x, H - o + 0.7 + L); }
    for (let y = 18, k = 0; y <= H - 18; y += 2.4, k++) { const L = k % 2 ? 1.5 : 2.7; ray(o - 0.7, y, o - 0.7 - L, y); ray(W - o + 0.7, y, W - o + 0.7 + L, y); }
    s += `<path d="${rays}" stroke="#3a64b4" stroke-width=".22" stroke-linecap="round" opacity=".85"/>`;

    s += `<rect x="${i1 + 1.4}" y="${i1 + 1.4}" width="${W - 2 * i1 - 2.8}" height="${H - 2 * i1 - 2.8}" fill="url(#tzGirih)" opacity=".13"/>`;
    /* faint central toranj behind the text */
    s += `<g class="tz-toranj" opacity=".16"><path d="${lobed(105, 163, 52, 70, 16, 0.045, 0.16)}" fill="url(#tzMed)" stroke="${GOLD}" stroke-width=".8"/>` +
      `<path d="${lobed(105, 163, 44, 61, 16, 0.04, 0.13)}" fill="none" stroke="${GOLD}" stroke-width=".35" stroke-dasharray="1.2 .9"/>` +
      `<path d="${star8(105, 163, 30)}" fill="none" stroke="${GOLD}" stroke-width=".55"/><path d="${star8(105, 163, 18)}" fill="none" stroke="${LAPIS2}" stroke-width=".4"/>` +
      rosette(105, 163, 9, 8, GOLD, LAPIS2) + `</g>`;

    /* لچک: quarter medallions in the inner corners */
    const lach = (cx, cy, sx, sy) => `<g transform="translate(${cx} ${cy}) scale(${sx} ${sy})"><path d="M0 0H17C17 6 13 10 10 10.5C10.5 13 6 17 0 17Z" fill="#f6e7bd" opacity=".75" stroke="${GOLD}" stroke-width=".45"/>` +
      `<path d="M0 0H12C12 4 9.5 7 7.4 7.4C7.2 9.5 4 12 0 12Z" fill="none" stroke="${LAPIS2}" stroke-width=".3" opacity=".8"/>` + rosette(4.6, 4.6, 2.3, 6, GOLD, RED) + `</g>`;
    const ic = i1 + 1.9;
    s += lach(ic, ic, 1, 1) + lach(W - ic, ic, -1, 1) + lach(ic, H - ic, 1, -1) + lach(W - ic, H - ic, -1, -1);

    /* the main band and its rules (جدول) */
    s += `<rect x="${o - 0.9}" y="${o - 0.9}" width="${W - 2 * o + 1.8}" height="${H - 2 * o + 1.8}" fill="none" stroke="${GOLD}" stroke-width=".55"/>`;
    s += `<rect x="0" y="${o}" width="${W}" height="${b}" fill="url(#tzBandT)"/><rect x="0" y="${H - i1}" width="${W}" height="${b}" fill="url(#tzBandB)"/>`;
    s += `<rect x="${o}" y="${i1}" width="${b}" height="${H - 2 * i1}" fill="url(#tzBandL)"/><rect x="${W - i1}" y="${i1}" width="${b}" height="${H - 2 * i1}" fill="url(#tzBandR)"/>`;
    s += `<rect x="${o}" y="${o}" width="${W - 2 * o}" height="${H - 2 * o}" fill="none" stroke="${GOLD}" stroke-width=".7"/>`;
    s += `<rect x="${i1}" y="${i1}" width="${W - 2 * i1}" height="${H - 2 * i1}" fill="none" stroke="${GOLD}" stroke-width=".7"/>`;
    s += `<rect x="${i1 + 0.75}" y="${i1 + 0.75}" width="${W - 2 * i1 - 1.5}" height="${H - 2 * i1 - 1.5}" fill="none" stroke="${RED}" stroke-width=".35"/>`;
    s += `<rect x="${i1 + 1.35}" y="${i1 + 1.35}" width="${W - 2 * i1 - 2.7}" height="${H - 2 * i1 - 2.7}" fill="none" stroke="${GOLD}" stroke-width=".25"/>`;

    /* medallions in the middle of each side */
    const med = (cx, cy, rot) => `<path d="${lobed(cx, cy, 6.4, 13.5, 12, 0.07, 0.22, rot)}" fill="${GOLD}" stroke="#7a4f12" stroke-width=".3"/>` +
      `<path d="${lobed(cx, cy, 4.3, 9.6, 12, 0.06, 0.16, rot)}" fill="${DEEP}" stroke="${CREAM}" stroke-width=".25"/>` + rosette(cx, cy, 2.6, 8, GOLD, RED);
    const mid = o + b / 2;
    s += med(W / 2, mid, Math.PI / 2) + med(W / 2, H - mid, Math.PI / 2) + med(mid, H / 2, 0) + med(W - mid, H / 2, 0);

    /* شمسه in the corners */
    const corner = (cx, cy) => `<rect x="${f(cx - 7.2)}" y="${f(cy - 7.2)}" width="14.4" height="14.4" rx="1" fill="${DEEP}" stroke="${GOLD}" stroke-width=".7"/>` +
      `<rect x="${f(cx - 6.1)}" y="${f(cy - 6.1)}" width="12.2" height="12.2" rx=".6" fill="none" stroke="${GOLD}" stroke-width=".25"/>` +
      `<path d="${star8(cx, cy, 6.1)}" fill="${GOLD}" stroke="#7a4f12" stroke-width=".25"/>` +
      `<path d="${star8(cx, cy, 3.7)}" fill="${LAPIS2}" stroke="${CREAM}" stroke-width=".2"/>` + rosette(cx, cy, 2.1, 8, GOLD, RED);
    const cc = o + b / 2;
    s += corner(cc, cc) + corner(W - cc, cc) + corner(cc, H - cc) + corner(W - cc, H - cc);
    return s + '</svg>';
  }

  /* sunburst seal: gold rays, lapis ground, flowers and the name of the garden */
  function seal(full) {
    let rays = '';
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2, a2 = a + Math.PI / 32, R = i % 2 ? 54 : 60;
      rays += (i ? 'L' : 'M') + f(70 + R * Math.cos(a)) + ' ' + f(70 + R * Math.sin(a)) + 'L' + f(70 + 45 * Math.cos(a2)) + ' ' + f(70 + 45 * Math.sin(a2));
    }
    const label = 'باغ آیه‌ها', sub = full ? 'مهر انس با قرآن' : 'مهر پیشرفت';
    return `<div class="hk-a4-seal tz-seal"><svg viewBox="0 0 140 140" role="img" aria-label="${'نشان ' + label + ' — ' + sub}" focusable="false"><defs>` +
      `<linearGradient id="tzSg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset=".5" stop-color="#e3b448"/><stop offset="1" stop-color="#9b6a1d"/></linearGradient></defs>` +
      `<path d="${rays}Z" fill="url(#tzSg)" stroke="#8a5f1c" stroke-width="1"/>` +
      `<circle cx="70" cy="70" r="44" fill="${DEEP}" stroke="url(#tzSg)" stroke-width="4"/>` +
      `<circle cx="70" cy="70" r="37" fill="none" stroke="#e3b448" stroke-width="1" stroke-dasharray="2.5 2.5"/>` +
      `<g transform="translate(0 -9)">${rosette(70, 70, 15, 8, '#e3b448', RED)}</g>` +
      `<text x="70" y="92" text-anchor="middle" font-size="13" font-weight="900" font-family="Vazirmatn, Tahoma, sans-serif" fill="#fff1c9">${label}</text>` +
      `<text x="70" y="105" text-anchor="middle" font-size="7.5" font-weight="800" font-family="Vazirmatn, Tahoma, sans-serif" fill="#f3d27a">${full ? '۱۲ باغچهٔ گل‌داده' : 'در راه باغ'}</text>` +
      `</svg><small>${sub}</small></div>`;
  }

  /* inscription panel (کتیبه) on a lapis ground with gold rules and two shamseh rosettes */
  function verse(ar, faText, ref, esc) {
    const orn = `<svg class="tz-v-orn" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="${star8(10, 10, 9)}" fill="#e3b448" stroke="#7a4f12" stroke-width=".4"/><path d="${star8(10, 10, 5.4)}" fill="${LAPIS2}" stroke="#fff1c9" stroke-width=".3"/>${rosette(10, 10, 3, 8, '#e3b448', RED)}</svg>`;
    return `<figure class="tz-verse">${orn}<blockquote><p class="tz-v-ar" lang="ar">${esc(ar)}</p><figcaption>${esc(faText)} <small>(${esc(ref)})</small></figcaption></blockquote>${orn}</figure>`;
  }

  g.BaghTazhib = { sheet, seal, verse };
})(typeof window !== 'undefined' ? window : globalThis);
