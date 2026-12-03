/* سفر مهربانی — تصویرهای برداری قصه‌ها (بدون تصویر خارجی).
   چهرهٔ پیامبران، امامان و بانوان بزرگوار کشیده نمی‌شود؛ حضورشان با نور، محراب، گهواره و نماد نشان داده می‌شود. */
window.MehrArt = (function () {
  'use strict';
  const W = 640, H = 360;
  const sky = (a, b) => `<defs><linearGradient id="mhSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#mhSky)"/>`;
  // ابرها آرام در آسمان می‌لغزند (کلاس روی گروه بیرونی بدون transform تا CSS جای transform را نگیرد)
  let cloudN = 0;
  const cloud = (x, y, s) => { const k = cloudN++ % 4; return `<g class="mh-cloud" style="animation-duration:${22 + k * 6}s;animation-delay:-${k * 5}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".94"><ellipse cx="0" cy="4" rx="40" ry="14" fill="#e3f0fb"/><ellipse cx="0" cy="0" rx="34" ry="16"/><ellipse cx="24" cy="-8" rx="24" ry="16"/><ellipse cx="-22" cy="-4" rx="18" ry="12"/><ellipse cx="6" cy="-14" rx="16" ry="12"/></g></g>`; };
  const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="46" rx="34" ry="6" fill="#000" opacity=".1"/><rect x="-6" y="0" width="12" height="46" rx="4" fill="#7a4a24"/><g class="mh-leaf"><circle cx="0" cy="-10" r="32" fill="${c || '#3fa45b'}"/><circle cx="-22" cy="4" r="20" fill="${c || '#3fa45b'}"/><circle cx="22" cy="4" r="20" fill="${c || '#3fa45b'}"/><circle cx="-10" cy="-22" r="12" fill="#fff" opacity=".14"/></g></g>`;
  // پرنده‌ای که بال می‌زند و از آسمان می‌گذرد
  const bird = (x, y, s, d, col) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="mh-flyby" style="animation-delay:-${d}s"><g class="mh-flap" style="animation-delay:-${d / 3}s"><path d="M-10 0 Q-5 -7 0 0 Q5 -7 10 0" stroke="${col || '#4a4a5a'}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g></g>`;
  // پروانه‌ای که دور گل‌ها می‌چرخد
  const butterfly = (x, y, c, d, sc) => `<g transform="translate(${x} ${y}) scale(${sc || 1})"><g class="mh-wander" style="animation-delay:-${d}s"><g class="mh-wing" style="animation-delay:-${d / 4}s"><ellipse cx="-6" cy="-3" rx="7" ry="9" fill="${c}"/><ellipse cx="6" cy="-3" rx="7" ry="9" fill="${c}"/><ellipse cx="-5" cy="6" rx="4.5" ry="5" fill="${c}" opacity=".85"/><ellipse cx="5" cy="6" rx="4.5" ry="5" fill="${c}" opacity=".85"/></g><rect x="-1.2" y="-8" width="2.4" height="16" rx="1.2" fill="#3b2b2b"/></g></g>`;
  // ذره‌های نور معلّق برای فضای داخل (کلاس، مسجد، تالار)
  const motes = (n, col, y0, y1) => Array.from({ length: n }, (_, i) => `<circle class="mh-mote" cx="${(i * 137 + 40) % W}" cy="${y0 + ((i * 71) % Math.max(1, y1 - y0))}" r="${i % 3 ? 1.8 : 3}" fill="${col}" style="animation-delay:-${(i * 0.9) % 6}s;animation-duration:${5 + (i % 4)}s"/>`).join('');
  // پرتوهای چرخان خورشید
  const rays = (x, y, r, col) => `<g transform="translate(${x} ${y})"><g class="mh-spin">${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r - 6} L4 ${-r - 20} L-4 ${-r - 20}z" fill="${col || '#ffe082'}" opacity=".75" transform="rotate(${i * 30})"/>`).join('')}</g></g>`;
  const grass = (xs, y, col) => xs.map((x, i) => `<g transform="translate(${x} ${y})"><g class="mh-blade" style="animation-delay:-${(i * 0.7) % 3}s"><path d="M0 0 Q-3 -10 -6 -18 M0 0 Q0 -12 1 -22 M0 0 Q4 -9 8 -16" stroke="${col || '#558b2f'}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g>`).join('');
  const stars = (n, h) => Array.from({ length: n }, (_, i) => `<circle class="mh-tw" cx="${(i * 97) % W}" cy="${(i * 53) % h + 10}" r="${i % 3 ? 1.3 : 2.2}" fill="#fff" style="animation-delay:${(i % 5) * 0.6}s"/>`).join('');
  const SC = {
    garden: () => sky('#9fd8ff', '#e6f7ff') + cloud(120, 60, 1) + cloud(500, 46, .8) + `<circle cx="560" cy="70" r="30" fill="#ffd54f" class="mh-sun"/><path d="M0 240 Q160 200 320 228 T640 220 V360 H0z" fill="#8bc34a"/><rect y="270" width="${W}" height="90" fill="#7cb342"/>` + tree(70, 214, 1.1) + tree(590, 214, 1, '#5cb85c') + [60, 150, 460, 540, 610].map((x, i) => `<circle cx="${x}" cy="${300 + (i % 2) * 18}" r="5" fill="${['#e91e63', '#fff176', '#ff7043', '#ba68c8', '#fff176'][i]}"/>`).join(''),
    street: () => sky('#bde3ff', '#f2f9ff') + cloud(200, 50, .9) + `<rect x="20" y="120" width="130" height="150" fill="#e8c9a0"/><rect x="40" y="150" width="34" height="34" fill="#9ad0f5"/><rect x="96" y="150" width="34" height="34" fill="#9ad0f5"/><rect x="70" y="214" width="34" height="56" fill="#8d5a2b"/><rect x="490" y="100" width="140" height="170" fill="#d7b98e"/><rect x="510" y="130" width="38" height="38" fill="#9ad0f5"/><rect x="570" y="130" width="38" height="38" fill="#9ad0f5"/><rect y="270" width="${W}" height="90" fill="#b0a69a"/><rect y="266" width="${W}" height="8" fill="#d6cfc4"/>` + tree(300, 220, .8),
    school: () => sky('#cfe9ff', '#f5fbff') + `<rect x="0" y="60" width="${W}" height="210" fill="#f6efe2"/><rect x="200" y="84" width="240" height="120" rx="6" fill="#2e5d43" stroke="#8d5a2b" stroke-width="8"/><text x="320" y="150" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="24" fill="#fff" opacity=".8">به نام خدا</text><rect x="40" y="96" width="110" height="80" fill="#9ad0f5" stroke="#fff" stroke-width="6"/><rect x="500" y="96" width="110" height="80" fill="#9ad0f5" stroke="#fff" stroke-width="6"/><rect y="270" width="${W}" height="90" fill="#c8a272"/><rect x="60" y="250" width="140" height="16" rx="4" fill="#8d5a2b"/><rect x="440" y="250" width="140" height="16" rx="4" fill="#8d5a2b"/>`,
    home: () => `<rect width="${W}" height="${H}" fill="#fbefdc"/><rect x="40" y="70" width="140" height="110" fill="#bfe3ff" stroke="#fff" stroke-width="8"/><path d="M110 70 V180 M40 125 H180" stroke="#fff" stroke-width="5"/><circle cx="520" cy="96" r="22" fill="#fff" stroke="#6d4c41" stroke-width="4"/><path d="M520 96 L530 102" stroke="#6d4c41" stroke-width="3" stroke-linecap="round"/><rect x="420" y="190" width="170" height="70" rx="12" fill="#b03a48"/><rect x="430" y="176" width="150" height="26" rx="10" fill="#c94c5a"/><rect y="270" width="${W}" height="90" fill="#c9a074"/><path d="M0 300 H640" stroke="#b58a5e" stroke-width="3" stroke-dasharray="20 14"/>`,
    night: () => sky('#141b3d', '#3a3f7a') + stars(26, 200) + `<circle cx="540" cy="70" r="28" fill="#fff6cc"/><circle cx="552" cy="62" r="25" fill="#1c2450"/><path d="M0 250 L60 210 L120 250 L190 200 L260 250 L340 205 L420 250 L500 215 L570 250 L640 220 V360 H0z" fill="#1e2348"/><rect y="270" width="${W}" height="90" fill="#262b52"/>` + [80, 210, 450, 560].map((x) => `<rect x="${x}" y="226" width="44" height="44" fill="#2d3363"/><rect x="${x + 14}" y="236" width="14" height="14" fill="#ffd56b" opacity=".85"/>`).join(''),
    hall: () => `<rect width="${W}" height="${H}" fill="#e8eef5"/><rect y="40" width="${W}" height="150" fill="#bcd8f0"/>` + [0, 160, 320, 480].map((x) => `<rect x="${x + 6}" y="44" width="148" height="142" fill="#d7ecfb" stroke="#9fb7cc" stroke-width="4"/>`).join('') + `<path d="M380 120 l60 -8 l14 -12 l6 2 l-8 14 l40 -4 l8 -8 l5 2 l-4 10 l-14 6 l-48 8 l-10 14 l-6 0 l4 -14 l-40 6z" fill="#fff"/><rect y="270" width="${W}" height="90" fill="#cfd8e3"/><rect x="30" y="236" width="580" height="16" rx="6" fill="#5d7a99"/>`,
    temple: () => `<rect width="${W}" height="${H}" fill="#f3e3c3"/>` + [40, 200, 360, 520].map((x) => `<path d="M${x} 270 V130 Q${x + 40} 70 ${x + 80} 130 V270" fill="#e8d1a4" stroke="#c49a5a" stroke-width="5"/>`).join('') + `<rect y="270" width="${W}" height="90" fill="#d6b98a"/><path d="M0 270 H640" stroke="#b08850" stroke-width="5"/>` + [80, 240, 400, 560].map((x) => `<path d="M${x} 290 l20 0 l-10 20z" fill="#c49a5a" opacity=".5"/>`).join(''),
    bazaar: () => `<rect width="${W}" height="${H}" fill="#f2dfbf"/><path d="M0 0 H640 V60 Q600 90 560 60 Q520 90 480 60 Q440 90 400 60 Q360 90 320 60 Q280 90 240 60 Q200 90 160 60 Q120 90 80 60 Q40 90 0 60z" fill="#b5651d"/>` + [30, 250, 470].map((x, i) => `<path d="M${x} 270 V140 Q${x + 70} 90 ${x + 140} 140 V270" fill="#e9c88f" stroke="#a86b2d" stroke-width="5"/><rect x="${x + 20}" y="190" width="100" height="40" fill="${['#c0392b', '#f1c40f', '#27ae60'][i]}"/>`).join('') + `<rect y="270" width="${W}" height="90" fill="#c9a26b"/>`,
    mosque: () => sky('#ffd9a8', '#fff3e0') + `<circle cx="320" cy="150" r="70" fill="#2a9d8f"/><rect x="250" y="150" width="140" height="120" fill="#e9f5f2"/><path d="M290 270 V200 Q320 170 350 200 V270" fill="#2a9d8f"/><rect x="150" y="80" width="26" height="190" fill="#e9f5f2"/><circle cx="163" cy="76" r="14" fill="#2a9d8f"/><rect x="464" y="80" width="26" height="190" fill="#e9f5f2"/><circle cx="477" cy="76" r="14" fill="#2a9d8f"/><path d="M320 64 v-20" stroke="#d4a017" stroke-width="4"/><circle cx="320" cy="40" r="6" fill="#d4a017"/><rect y="270" width="${W}" height="90" fill="#e6d3b3"/>`,
    desert: () => sky('#ffcf8a', '#fff1d6') + `<circle cx="120" cy="80" r="40" fill="#ffb300" class="mh-sun"/><path d="M0 250 Q150 200 300 240 T640 230 V360 H0z" fill="#e3b26b"/><rect y="280" width="${W}" height="80" fill="#d9a35a"/><g fill="#3e7a3a"><rect x="560" y="190" width="8" height="70"/><path d="M564 196 q-30 -20 -40 0 q20 -6 40 6 q20 -12 40 -6 q-10 -20 -40 0z"/></g><ellipse cx="580" cy="262" rx="36" ry="8" fill="#5bc0de" opacity=".7"/>`,
    river: () => sky('#ffe0b2', '#fff8ee') + cloud(500, 60, .8) + `<path d="M0 168 Q160 160 320 170 T640 166 V214 H0z" fill="#e3cc9c"/><path d="M0 200 Q200 192 320 204 T640 198 V256 Q420 246 320 258 T0 250z" fill="#4aa3d8"/><path d="M0 204 Q200 196 320 208 T640 202" stroke="#9fd6f5" stroke-width="3" fill="none" opacity=".7"/><path class="mh-flow" d="M40 222 h50 M200 232 h60 M380 238 h40 M520 226 h60" stroke="#e3f4ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 26"/><path d="M0 248 Q200 240 320 256 T640 250 V360 H0z" fill="#d9c08f"/><path d="M0 252 Q200 244 320 260 T640 254" stroke="#c4a872" stroke-width="3" fill="none"/>` + grass([30, 90, 560, 615], 262, '#7c8b3a') + grass([150, 470], 300, '#9aa64a'),
    stage: () => `<rect width="${W}" height="${H}" fill="#2b1b3d"/><path d="M0 0 H640 V40 H0z" fill="#8e1b2e"/><path d="M0 0 V300 Q40 160 30 0z M640 0 V300 Q600 160 610 0z" fill="#b0243b"/><ellipse cx="320" cy="300" rx="300" ry="40" fill="#6b4226"/><rect y="290" width="${W}" height="70" fill="#5a3720"/><ellipse cx="320" cy="250" rx="180" ry="90" fill="#fff6c9" opacity=".08"/>`,
    city: () => sky('#bfe6ff', '#f0fbff') + `<path d="M0 200 L80 110 L150 180 L240 90 L330 170 L420 100 L520 180 L640 120 V270 H0z" fill="#8fa9c2"/><path d="M240 90 l20 24 l-40 0z M420 100 l18 20 l-36 0z" fill="#fff"/><rect y="250" width="${W}" height="110" fill="#9ccc65"/>` + [380, 430, 480].map((x, i) => `<rect x="${x}" y="${190 - i * 20}" width="40" height="${60 + i * 20}" fill="#e3e9ef"/>`).join(''),
    // آشپزخانهٔ نیمه‌شب: پنجرهٔ مهتابی، کابینت، ظرف‌شویی؛ شیر چکه می‌کند و آب سطل آرام بالا می‌آید
    kitchen: () => `<rect width="${W}" height="${H}" fill="#363b6b"/><rect x="40" y="40" width="130" height="100" fill="#141b3d" stroke="#c5cae9" stroke-width="6"/><path d="M105 40 V140 M40 90 H170" stroke="#c5cae9" stroke-width="4"/><circle cx="135" cy="64" r="11" fill="#fff6cc"/><circle cx="140" cy="60" r="10" fill="#141b3d"/>` + [[58, 56], [80, 108], [150, 116], [62, 124]].map(([a, b]) => `<circle class="mh-tw" cx="${a}" cy="${b}" r="1.4" fill="#fff"/>`).join('') + `<path d="M40 143 L170 143 L250 270 L-30 270z" fill="#fff6cc" opacity=".08"/><rect x="380" y="40" width="240" height="70" rx="4" fill="#4a5085"/><path d="M460 40 V110 M540 40 V110" stroke="#363b6b" stroke-width="3"/>${[440, 480, 520, 560].map((x) => `<circle cx="${x}" cy="96" r="2.4" fill="#c5cae9"/>`).join('')}<rect x="360" y="196" width="280" height="14" rx="3" fill="#90a4ae"/><rect x="360" y="210" width="280" height="60" fill="#4a5085"/><path d="M430 210 V270 M500 210 V270 M570 210 V270" stroke="#363b6b" stroke-width="3"/>${[420, 440, 510, 560, 580].map((x) => `<circle cx="${x}" cy="230" r="2.2" fill="#c5cae9"/>`).join('')}<path d="M440 196 h80 l-6 12 h-68z" fill="#607d8b"/><path d="M466 196 V164 Q466 154 478 154 H486 Q494 154 494 164 V170" stroke="#b0bec5" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="460" y="186" width="12" height="6" rx="2" fill="#b0bec5"/>` +
      `<g transform="translate(494 0)"><path d="M-17 180 h34 l-4 22 h-26z" fill="#e53935"/><clipPath id="mhBkt"><path d="M-16 181 h32 l-4 21 h-24z"/></clipPath><g clip-path="url(#mhBkt)"><rect class="mh-fill" x="-18" y="182" width="36" height="22" fill="#4fc3f7" opacity=".85"/></g><path d="M-17 180 h34" stroke="#b71c1c" stroke-width="3" stroke-linecap="round"/><path d="M-15 180 Q0 164 15 180" stroke="#9e9e9e" stroke-width="1.6" fill="none"/><path class="mh-drip short" d="M0 172 q-3 5 0 7 q3 -2 0 -7z" fill="#81d4fa"/></g><rect y="270" width="${W}" height="90" fill="#2b2f55"/>` + [80, 200, 320, 440, 560].map((x) => `<path d="M${x} 270 L${x - 40} 360" stroke="#363b6b" stroke-width="2"/>`).join('') + `<path d="M0 312 H640" stroke="#363b6b" stroke-width="2"/>`,
    // اتاق شب: پنجره و پرده، تخت، میز و چراغ مطالعه
    bedroom: () => `<rect width="${W}" height="${H}" fill="#2f3463"/><rect x="40" y="50" width="120" height="96" fill="#141b3d" stroke="#c5cae9" stroke-width="6"/><path d="M100 50 V146 M40 98 H160" stroke="#c5cae9" stroke-width="4"/><circle cx="128" cy="76" r="12" fill="#fff6cc"/><circle cx="133" cy="72" r="11" fill="#141b3d"/><path d="M28 42 Q40 100 30 160 L46 160 Q52 100 46 42z M172 42 Q160 100 170 160 L154 160 Q148 100 154 42z" fill="#7e57c2"/><rect x="24" y="38" width="152" height="6" rx="3" fill="#b39ddb"/>` +
      `<rect x="440" y="226" width="190" height="44" rx="6" fill="#8d6e63"/><rect x="440" y="214" width="190" height="20" rx="8" fill="#eceff1"/><rect x="600" y="196" width="34" height="74" rx="6" fill="#795548"/><rect x="448" y="204" width="44" height="16" rx="7" fill="#fff"/><path d="M500 214 Q560 206 600 214 V234 H500z" fill="#5c6bc0"/>` +
      `<rect x="150" y="226" width="110" height="10" rx="3" fill="#8d6e63"/><path d="M160 236 V270 M250 236 V270" stroke="#6d4c41" stroke-width="6"/><g class="mh-glow"><path d="M168 192 L196 192 L232 226 L132 226z" fill="#ffe082" opacity=".28"/></g><path d="M176 226 V196" stroke="#455a64" stroke-width="3"/><path d="M166 196 h24 l-6 -14 h-12z" fill="#ffca28"/><rect x="200" y="216" width="30" height="10" rx="2" fill="#fff" opacity=".85"/><rect y="270" width="${W}" height="90" fill="#3b3f73"/><path d="M0 300 H640" stroke="#2f3463" stroke-width="3" stroke-dasharray="20 14"/>`
  };
  // جان‌بخشی هر صحنه: پرنده، پروانه، ماشین، ذره‌های نور، شهاب، ماهی و نورافکن
  const AMB = {
    kitchen: () => motes(8, '#fff6cc', 160, 300),
    bedroom: () => motes(8, '#ffe082', 120, 280),
    garden: () => rays(560, 70, 30) + grass([30, 110, 200, 420, 500, 620], 300) + butterfly(170, 250, '#ff8a65', 0) + butterfly(470, 230, '#ba68c8', 3) + bird(260, 70, .9, 2) + bird(300, 90, .7, 5),
    street: () => bird(380, 70, .9, 1) + bird(420, 88, .7, 4) + `<g class="mh-car"><g transform="translate(-80 300)"><rect x="-34" y="-20" width="68" height="22" rx="8" fill="#e74c3c"/><path d="M-20 -20 L-12 -34 H14 L24 -20z" fill="#c0392b"/><rect x="-10" y="-31" width="10" height="10" rx="2" fill="#d6eefc"/><rect x="3" y="-31" width="10" height="10" rx="2" fill="#d6eefc"/><g transform="translate(-20 2)"><g class="mh-wheel"><circle r="8" fill="#2c3e50"/><path d="M-5 0 H5 M0 -5 V5" stroke="#bbb" stroke-width="2"/></g></g><g transform="translate(20 2)"><g class="mh-wheel"><circle r="8" fill="#2c3e50"/><path d="M-5 0 H5 M0 -5 V5" stroke="#bbb" stroke-width="2"/></g></g></g></g>`,
    school: () => `<g class="mh-glow"><path d="M60 100 L160 100 L250 270 L130 270z" fill="#fffbe0" opacity=".25"/><path d="M520 100 L620 100 L560 270 L440 270z" fill="#fffbe0" opacity=".22"/></g>` + motes(14, '#fff8c4', 100, 260),
    home: () => `<g transform="translate(520 96)"><g class="mh-tick"><path d="M0 0 V-15" stroke="#6d4c41" stroke-width="2.4" stroke-linecap="round"/></g><circle r="2.6" fill="#6d4c41"/></g><g transform="translate(110 262)"><rect x="-26" y="-8" width="52" height="8" rx="3" fill="#8d5a2b"/></g><g transform="translate(110 252)"><path d="M-7 0 h14 l-2 -14 h-10z" fill="#fff" opacity=".85" stroke="#c49a5a" stroke-width="1.5"/><path d="M-6 -6 h12 l-1 -6 h-10z" fill="#c0392b" opacity=".8"/>${[0, 1, 2].map((i) => `<path class="mh-steam" style="animation-delay:-${i * 0.8}s" d="M${-4 + i * 4} -18 q-4 -6 0 -12 q4 -6 0 -12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}</g>`,
    night: () => `<g class="mh-glow"><circle cx="540" cy="70" r="46" fill="#fff6cc" opacity=".12"/></g><path class="mh-shoot" d="M120 40 l-70 30" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` + Array.from({ length: 9 }, (_, i) => `<circle class="mh-fly" cx="${50 + i * 68}" cy="${250 + (i % 3) * 22}" r="2.6" fill="#fff59d" style="animation-delay:-${i * 0.7}s"/>`).join(''),
    hall: () => motes(12, '#ffffff', 60, 230) + bird(140, 110, .8, 2, '#7d8fa3') + bird(560, 90, .7, 6, '#7d8fa3'),
    temple: () => `<g class="mh-glow">${[80, 240, 400, 560].map((x) => `<path d="M${x - 14} 120 L${x + 14} 120 L${x + 40} 270 L${x - 40} 270z" fill="#fff6d8" opacity=".3"/>`).join('')}</g>` + motes(16, '#ffe9a8', 110, 260),
    bazaar: () => `<g transform="translate(0 66)"><g class="mh-garland"><path d="M0 0 Q160 30 320 0 T640 0" stroke="#8d5a2b" stroke-width="2" fill="none"/>${Array.from({ length: 15 }, (_, i) => { const x = 20 + i * 43, y = Math.sin((x / 640) * Math.PI * 2) * -10 + 12 * Math.sin((x / 320) * Math.PI) ** 2; return `<path d="M${x - 8} ${y} h16 l-8 14z" fill="${['#e74c3c', '#f1c40f', '#27ae60', '#3498db'][i % 4]}"/>`; }).join('')}</g></g>` + motes(8, '#fff3c4', 120, 260),
    mosque: () => `<g class="mh-glow"><circle cx="320" cy="150" r="92" fill="#fff" opacity=".18"/></g>` + bird(200, 120, .9, 0, '#6d6d7d') + bird(240, 100, .7, 3, '#6d6d7d') + bird(430, 130, .8, 6, '#6d6d7d'),
    desert: () => rays(120, 80, 40, '#ffd166') + `<path class="mh-windline" d="M40 300 h70 M220 318 h90 M420 296 h60 M520 326 h80" stroke="#fff3d6" stroke-width="3" stroke-linecap="round" stroke-dasharray="30 60" opacity=".8"/>` + bird(360, 90, .9, 1, '#8a5a2b') + bird(400, 110, .7, 4, '#8a5a2b'),
    river: () => `<g transform="translate(330 222)"><g class="mh-fish"><path d="M-12 0 Q0 -9 12 0 Q0 9 -12 0z M12 0 l8 -6 v12z" fill="#ff8a3d"/><circle cx="-6" cy="-1.5" r="1.4" fill="#222"/></g></g>${[180, 470].map((x, i) => `<ellipse class="mh-ripple" style="animation-delay:-${i * 1.2}s" cx="${x}" cy="${224 + i * 8}" rx="16" ry="4" fill="none" stroke="#e3f4ff" stroke-width="2"/>`).join('')}` + bird(200, 80, .8, 2, '#6b5a4a'),
    stage: () => `<g transform="translate(140 0)"><g class="mh-spot"><path d="M-8 0 L8 0 L90 300 L-60 300z" fill="#fff6c9" opacity=".12"/></g></g><g transform="translate(500 0)"><g class="mh-spot" style="animation-delay:-2.5s"><path d="M-8 0 L8 0 L60 300 L-90 300z" fill="#fff6c9" opacity=".12"/></g></g>` + motes(14, '#ffe08a', 60, 280),
    city: () => cloud(140, 60, .8) + cloud(520, 44, .7) + bird(300, 70, .9, 1) + bird(340, 86, .7, 4) + bird(250, 96, .6, 7)
  };
  function scene(id) { return (SC[id] || SC.garden)() + (AMB[id] || AMB.garden)(); }

  // شخصیت‌ها: نفس می‌کشند، پلک می‌زنند، به هم نگاه می‌کنند و حالِ قصه را در چهره و بدن نشان می‌دهند.
  // انیمیشن CSS فقط روی گروه‌های تودرتوی بدون transform است تا جای‌گذاری شخصیت به هم نریزد.
  // حالت‌ها: calm آرام، happy شاد، sad غمگین، wow شگفت‌زده، angry خشمگین، tired خسته
  const FACE = {
    calm: { brow: 'M-10 -8 Q-6 -10 -2 -8 M2 -8 Q6 -10 10 -8', eye: 'open', mouth: '<path d="M-6 4 Q0 11 6 4 Q0 7 -6 4z" fill="#7a3b2e"/><path d="M-3.4 7.4 Q0 9 3.4 7.4" stroke="#e57373" stroke-width="1.6" fill="none"/>', blush: .4 },
    happy: { brow: 'M-10 -10 Q-6 -13 -2 -10 M2 -10 Q6 -13 10 -10', eye: 'smile', mouth: '<path d="M-7.5 3 Q0 14 7.5 3z" fill="#7a3b2e"/><path d="M-4.6 8.6 Q0 12 4.6 8.6 Q0 7 -4.6 8.6z" fill="#ef6c6c"/><path d="M-6 3.4 H6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>', blush: .7 },
    sad: { brow: 'M-10 -7 Q-6 -8 -2 -11 M2 -11 Q6 -8 10 -7', eye: 'low', mouth: '<path d="M-5 9 Q0 4.5 5 9" stroke="#7a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>', blush: .25, fx: '<g class="mh-tear"><path d="M-7 3 q-2.6 4 0 6 q2.6 -2 0 -6z" fill="#64b5f6"/></g>' },
    wow: { brow: 'M-10 -12 Q-6 -15 -2 -12 M2 -12 Q6 -15 10 -12', eye: 'big', mouth: '<ellipse cx="0" cy="7.5" rx="3.8" ry="4.6" fill="#7a3b2e"/><ellipse cx="0" cy="9.6" rx="2.3" ry="1.6" fill="#e57373"/>', blush: .45, fx: '<g class="mh-wowl"><path d="M-14 -28 l-4 -6 M0 -31 v-7 M14 -28 l4 -6" stroke="#f5a623" stroke-width="2.4" stroke-linecap="round"/></g>' },
    angry: { brow: 'M-11 -11 L-2 -7 M2 -7 L11 -11', eye: 'narrow', mouth: '<path d="M-6 8 Q0 4 6 8 Q0 6.4 -6 8z" fill="#7a3b2e" stroke="#7a3b2e" stroke-width="1.6" stroke-linejoin="round"/>', blush: .2, fx: '<g class="mh-fume"><path d="M-22 -14 q-5 -3 -3 -8 q3 -3 1 -7 M22 -14 q5 -3 3 -8 q-3 -3 -1 -7" stroke="#e53935" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>', cheek: '#ff7043' },
    tired: { brow: 'M-10 -7 Q-6 -8 -2 -7 M2 -7 Q6 -8 10 -7', eye: 'lid', mouth: '<path d="M-4 7 Q0 8.4 4 7" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>', blush: .15, fx: '<g class="mh-zz"><text x="16" y="-22" font-family="sans-serif" font-size="9" font-weight="900" fill="#90a4ae">z</text><text x="22" y="-30" font-family="sans-serif" font-size="7" font-weight="900" fill="#90a4ae">z</text></g>' }
  };
  function eyes(kind, look, dk) {
    const g = (look || 0) * 1.6;
    const pup = (r1, r2) => `<g transform="translate(${g.toFixed(1)} 0)"><ellipse cx="-6" cy="-2" rx="${r1}" ry="${r2}" fill="${dk}"/><ellipse cx="6" cy="-2" rx="${r1}" ry="${r2}" fill="${dk}"/><circle cx="-5.2" cy="-3" r=".9" fill="#fff"/><circle cx="6.8" cy="-3" r=".9" fill="#fff"/></g>`;
    if (kind === 'smile') return `<path d="M-9 -1.5 Q-6 -5.5 -3 -1.5 M3 -1.5 Q6 -5.5 9 -1.5" stroke="${dk}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (kind === 'big') return `<circle cx="-6" cy="-2" r="4.4" fill="#fff" stroke="${dk}" stroke-width="1"/><circle cx="6" cy="-2" r="4.4" fill="#fff" stroke="${dk}" stroke-width="1"/>` + pup(2.2, 2.4);
    if (kind === 'narrow') return pup(2.4, 2) + `<path d="M-10 -5 L-2 -2.6 M2 -2.6 L10 -5" stroke="${dk}" stroke-width="2" stroke-linecap="round"/>`;
    if (kind === 'low') return `<g transform="translate(0 1)">${pup(2.1, 2.5)}</g>`;
    if (kind === 'lid') return pup(2.3, 2.3) + `<path d="M-9.4 -3.6 Q-6 -5.6 -2.6 -3.6 V-1.6 H-9.4z M2.6 -3.6 Q6 -5.6 9.4 -3.6 V-1.6 H2.6z" fill="#e8b98e"/><path d="M-9.4 -1.6 H-2.6 M2.6 -1.6 H9.4" stroke="${dk}" stroke-width="1.4" stroke-linecap="round"/>`;
    return pup(2.4, 2.8);
  }
  function person(c, x, y, s, flip, mood, idx, look) {
    const i = idx || 0, sk = '#f2c9a0', skd = '#e2b38a', kind = c.kind || (c.old ? 'old' : 'kid');
    const m = FACE[mood] ? mood : 'calm', F = FACE[m];
    const robe = kind === 'hakim' || kind === 'mother';
    const k = (c.tall ? 1.18 : 1) * (kind === 'girl' ? .96 : 1) * (kind === 'hakim' ? 1.1 : 1);
    // حرکت بدن: شاد بالا می‌پرد، خشمگین پا می‌کوبد، خسته وارفته است؛ وگرنه بچه‌ها به نوبت سلام می‌کنند یا می‌پرند
    let anim = m === 'happy' ? 'hop' : m === 'angry' ? 'stomp' : m === 'tired' ? 'tired' : '';
    if (!anim) anim = kind === 'kid' || kind === 'girl' ? ['', 'wave', 'hop'][i % 3] : (c.cane || kind === 'hakim' ? 'slow' : '');
    if (robe && anim === 'hop') anim = 'slow';
    const d = (i * 0.83) % 3;
    // ورود با قدم زدن از لبهٔ نزدیک‌تر صحنه؛ چون گروه بیرونی ممکن است قرینه شده باشد، جهت را در مختصات محلی حساب می‌کنیم
    const enter = 0.2 + i * 0.16, wx = (x < 320 ? -1 : 1) * (flip ? -1 : 1) * 64;
    const md = m === 'calm' ? '' : ' ' + m;
    const top = c.shirt, dk = '#222';
    // دستی که سلام می‌کند جلوی بدن کشیده می‌شود تا وقتی بالا می‌رود پشت سر پنهان نشود
    const sleeve = kind === 'mother' ? c.veil : top;
    const armR = `<g class="mh-arm mh-arm-r ${anim === 'wave' ? 'wave' : ''}" style="animation-delay:-${d}s"><rect x="13" y="26" width="9" height="28" rx="4.5" fill="${sleeve}" transform="rotate(-12 18 26)"/><circle cx="12" cy="54" r="4.6" fill="${sk}"/></g>`;
    const armL = `<g class="mh-arm mh-arm-l" style="animation-delay:-${d}s"><rect x="-22" y="26" width="9" height="28" rx="4.5" fill="${sleeve}" transform="rotate(12 -18 26)"/><circle cx="-12" cy="54" r="4.6" fill="${sk}"/></g>`;
    const legs = `<g class="mh-leg mh-leg-l" style="animation-delay:${enter.toFixed(2)}s"><rect x="-12" y="58" width="10" height="26" rx="4" fill="${kind === 'girl' ? '#5c6bc0' : '#34495e'}"/><ellipse cx="-8" cy="85" rx="8" ry="4" fill="#3b2b2b"/></g>` +
      `<g class="mh-leg mh-leg-r" style="animation-delay:${enter.toFixed(2)}s"><rect x="2" y="58" width="10" height="26" rx="4" fill="${kind === 'girl' ? '#5c6bc0' : '#34495e'}"/><ellipse cx="8" cy="85" rx="8" ry="4" fill="#3b2b2b"/></g>`;
    let body, back = '', hair, front = '', extra = '';
    if (kind === 'hakim') {
      // حکیم: ردای بنفش بلند، کمربند طلایی، عصای طلایی با نوک درخشان
      body = `<ellipse cx="-8" cy="85" rx="8" ry="4" fill="#3b2b2b"/><ellipse cx="8" cy="85" rx="8" ry="4" fill="#3b2b2b"/><path d="M-15 30 Q-15 21 -6 20 L6 20 Q15 21 15 30 L22 84 Q0 90 -22 84z" fill="#6d28d9"/><path d="M-3 22 L-6 86 M3 22 L6 86" stroke="#c4b5fd" stroke-width="1.6" opacity=".55"/><rect x="-16" y="48" width="32" height="5" rx="2" fill="#fbbf24"/>${[[-12, 66], [10, 74], [-6, 78]].map(([a, b]) => `<path d="M${a} ${b} l1.6 3.4 l3.6 .4 l-2.7 2.4 l.8 3.6 l-3.3 -1.9 l-3.3 1.9 l.8 -3.6 l-2.7 -2.4 l3.6 -.4z" fill="#fde68a" opacity=".85"/>`).join('')}`;
      hair = `<path d="M-17 -4 Q-18 -14 -12 -16 L12 -16 Q18 -14 17 -4 Q14 -10 0 -10 Q-14 -10 -17 -4z" fill="#f5f5f5"/>`;
      extra = `<path d="M-15 4 Q-16 30 0 36 Q16 30 15 4 Q10 12 5 10 Q0 13 -5 10 Q-10 12 -15 4z" fill="#f5f5f5"/><path d="M-8 9 Q0 6 8 9" stroke="#e0e0e0" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        `<g transform="translate(0 -3)"><path d="M-26 -12 Q0 -20 26 -12 Q24 -7 0 -9 Q-24 -7 -26 -12z" fill="#5b21b6"/><path d="M-18 -13 Q-4 -52 16 -58 Q8 -40 18 -14z" fill="#7c3aed"/><path d="M-17 -15 Q0 -19 17 -15 L17.6 -11 Q0 -15 -17.6 -11z" fill="#fbbf24"/><path d="M1 -34 l1.8 3.6 l4 .5 l-2.9 2.7 l.8 3.9 l-3.6 -2 l-3.6 2 l.8 -3.9 l-2.9 -2.7 l4 -.5z" fill="#fde047"/></g>`;
      front = `<g class="mh-staff"><path d="M-22 22 L-28 86" stroke="#b7791f" stroke-width="4" stroke-linecap="round"/><circle cx="-21.4" cy="18" r="5.4" fill="#fde047" stroke="#f59e0b" stroke-width="1.6"/><circle class="mh-staff-glow" cx="-21.4" cy="18" r="10" fill="#fef08a" opacity=".45"/></g>`;
    } else if (kind === 'mother') {
      // مادر: چادر تا زمین؛ فقط صورت و دست‌ها پیداست
      body = `<path d="M-23 4 Q-25 -26 0 -27 Q25 -26 23 4 L30 84 Q0 92 -30 84z" fill="${c.veil}"/><path d="M0 -26 Q-4 30 -3 88" stroke="#000" stroke-width="1.4" opacity=".25" fill="none"/><path d="M-20 10 Q-26 48 -26 84" stroke="#fff" stroke-width="1.6" opacity=".08" fill="none"/>`;
      hair = `<path d="M-19 4 Q-21 -21 0 -21 Q21 -21 19 4 Q18 -12 0 -13 Q-18 -12 -19 4z" fill="${c.veil}"/><path d="M-13 -13 Q0 -16 13 -13" stroke="#f5f5f5" stroke-width="2" opacity=".6" fill="none"/>`;
      extra = `<path d="M-19 4 Q-20 18 -10 22 L-22 26z M19 4 Q20 18 10 22 L22 26z" fill="${c.veil}"/>`;
      front = `<circle cx="-5" cy="40" r="4.4" fill="${sk}"/><circle cx="4" cy="44" r="4.4" fill="${sk}"/>`;
    } else if (kind === 'girl') {
      // دختر: مقنعه و پیراهن بلند
      body = legs + armL + `<path d="M-15 30 Q-15 21 -6 20 L6 20 Q15 21 15 30 L19 66 Q0 70 -19 66z" fill="${top}"/><path d="M-17 58 L17 58 L19 66 Q0 70 -19 66z" fill="#000" opacity=".1"/>`;
      hair = `<path d="M-20 4 Q-22 -23 0 -23 Q22 -23 20 4 Q19 -13 0 -14 Q-19 -13 -20 4z" fill="${c.veil}"/><path d="M-10 -15 Q-2 -19 8 -15" stroke="#fff" stroke-width="2" opacity=".25" fill="none" stroke-linecap="round"/>`;
      extra = `<path d="M-20 2 Q-22 22 -14 28 L14 28 Q22 22 20 2 Q18 18 0 20 Q-18 18 -20 2z" fill="${c.veil}"/>`;
    } else {
      body = legs + armL + `<path d="M-15 30 Q-15 21 -6 20 L6 20 Q15 21 15 30 L14 62 Q0 66 -14 62z" fill="${top}"/><path d="M-14 50 L14 50 L14 62 Q0 66 -14 62z" fill="#000" opacity=".1"/><path d="M-6 20 L0 28 L6 20" fill="#fff" opacity=".85"/>`;
      hair = c.old
        ? `<path d="M-17 -6 Q-17 -22 0 -22 Q17 -22 17 -6 Q12 -15 0 -15 Q-12 -15 -17 -6z" fill="${c.hair}"/>`
        : `<path d="M-18 -2 Q-20 -24 0 -24 Q20 -24 18 -2 Q16 -12 10 -14 Q4 -10 -2 -15 Q-8 -10 -14 -13 Q-17 -8 -18 -2z" fill="${c.hair}"/><path d="M-8 -20 Q-2 -23 6 -20" stroke="#fff" stroke-width="2" opacity=".22" fill="none" stroke-linecap="round"/>`;
      if (c.id === 'dad' || c.id === 'grandpa' || c.id === 'teacher') extra = `<path d="M-14 6 Q-14 20 0 22 Q14 20 14 6 Q10 12 6 12 Q0 15 -6 12 Q-10 12 -14 6z" fill="${c.hair}"/>`;
    }
    const ears = robe || kind === 'girl' ? '' : `<circle cx="-18" cy="1" r="4.6" fill="${skd}"/><circle cx="18" cy="1" r="4.6" fill="${skd}"/>`;
    const cheek = F.cheek || '#ff8a80';
    const browCol = kind === 'hakim' ? '#bdbdbd' : c.old ? '#555' : '#3b2414';
    const face = `<path class="mh-brow" d="${F.brow}" stroke="${browCol}" stroke-width="${m === 'angry' ? 2.4 : 1.6}" fill="none" stroke-linecap="round"/>` +
      `<g class="mh-eyes" style="animation-delay:-${(i * 1.7) % 4}s">${eyes(F.eye, look, dk)}</g>` +
      `<ellipse cx="-11" cy="5" rx="3.6" ry="2.2" fill="${cheek}" opacity="${F.blush}"/><ellipse cx="11" cy="5" rx="3.6" ry="2.2" fill="${cheek}" opacity="${F.blush}"/>`;
    // ریش حکیم روی دهان می‌افتد؛ دهان را بالاتر و کوچک‌تر نشان می‌دهیم
    // دهانِ باز (mh-lip) پنهان است و هنگام «بخوان» به اندازهٔ بلندیِ صدا باز می‌شود (js/hakim-lips.js)
    const lip = '<g class="mh-lip"><ellipse cx="0" cy="7.6" rx="4.4" ry="4.6" fill="#7a3b2e"/><ellipse cx="0" cy="10.2" rx="2.7" ry="1.7" fill="#e57373"/></g>';
    const mouth = kind === 'hakim' ? `<g transform="translate(0 1) scale(.8)"><g class="mh-mouth">${F.mouth}</g>${lip}</g>` : `<g class="mh-mouth">${F.mouth}</g>${lip}`;
    // موج صدا جلوی دهان؛ فقط وقتی همین شخصیت حرف می‌زند پیدا می‌شود (کلاس talking روی mh-p)
    const say = `<g class="mh-say" transform="translate(${kind === 'hakim' ? 24 : 22} 6)"><path d="M0 -5 Q4 0 0 5" /><path d="M5 -9 Q11 0 5 9" /><path d="M10 -13 Q18 0 10 13" /></g>`;
    const headCls = `mh-head${md}`;
    const pCls = ['mh-person', 'mh-p', anim, m === 'calm' ? '' : m].filter(Boolean).join(' ');
    return `<g transform="translate(${x} ${y}) scale(${(flip ? -s : s) * k} ${s * k})"><g class="mh-in" style="--wx:${wx}px;animation-delay:${enter.toFixed(2)}s">` +
      `<ellipse class="mh-shadow ${anim}" style="animation-delay:-${d}s" cx="0" cy="86" rx="${robe ? 28 : 22}" ry="5" fill="#000" opacity=".16"/>` +
      `<g class="${pCls}" data-id="${c.id}" data-mood="${m}" style="animation-delay:-${d}s">` +
      body + (robe ? '' : (anim === 'wave' ? '' : armR)) +
      (robe ? '' : `<rect x="-4" y="14" width="8" height="8" rx="3" fill="${skd}"/>`) +
      (!robe && anim === 'wave' ? armR : '') +
      (kind === 'hakim' ? armL + armR : '') +
      `<g class="${headCls}" style="animation-delay:-${d}s">${back}${ears}<circle cy="0" r="18" fill="${sk}"/>${hair}${face}${kind === 'hakim' ? extra + mouth : mouth + extra}${F.fx || ''}${say}</g>` +
      front + (c.cane ? '<path d="M18 30 L26 84" stroke="#6d4c2f" stroke-width="3.5" stroke-linecap="round"/>' : '') + `</g></g></g>`;
  }

  const glow = (x, y, r) => `<g class="mh-glow"><circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#fff3b0" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r * 1.2}" fill="#fff3b0" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r * .7}" fill="#fffbe6"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0 V40" stroke="#2e7d32" stroke-width="3"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="12" cy="-10" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd54f"/></g>`;
  // مردم از پشت سر (بی‌چهره): [x، رنگ سر یا چادر، چادری؟]؛ آرام پچ‌پچ می‌کنند و تکان می‌خورند
  const backs = (list, robes, y0) => list.map(([x, col, veil], i) => `<g transform="translate(${x} ${(y0 || 300) + (i % 2) * 14})"><g class="mh-murmur" style="animation-delay:-${(i * 0.55).toFixed(2)}s">${veil ? `<path d="M-30 60 Q-34 0 -16 -22 Q0 -40 16 -22 Q34 0 30 60z" fill="${col}"/><path d="M-12 -24 Q0 -32 12 -24" stroke="#fff" stroke-width="2" opacity=".12" fill="none"/>` : `<path d="M-32 60 Q-32 8 -18 2 H18 Q32 8 32 60z" fill="${robes[i % robes.length]}"/><circle cy="-14" r="17" fill="${col}"/><circle cx="-16" cy="-12" r="4" fill="#e2b38a"/><circle cx="16" cy="-12" r="4" fill="#e2b38a"/>`}</g></g>`).join('');
  const P = {
    none: () => '',
    quran: () => `<g transform="translate(320 150)"><rect x="-70" y="-10" width="140" height="18" rx="4" fill="#8d5a2b"/><path d="M0 -6 L-64 -20 L-64 -78 L0 -64z" fill="#1e8449"/><path d="M0 -6 L64 -20 L64 -78 L0 -64z" fill="#239b56"/><path d="M-6 -60 L-56 -72 M-6 -48 L-56 -60 M-6 -36 L-56 -48 M6 -60 L56 -72 M6 -48 L56 -60 M6 -36 L56 -48" stroke="#f7dc6f" stroke-width="2"/>${glow(0, -44, 24).replace('mh-glow', 'mh-glow mh-soft')}</g>`,
    bouquet: () => `<g transform="translate(320 120)"><g class="mh-sway">${['#e91e63', '#ff9800', '#9c27b0', '#2196f3', '#f44336', '#ffeb3b', '#00bcd4', '#8bc34a'].map((c, i) => flower(-56 + i * 16, -20 + Math.abs(i - 3.5) * 10, c)).join('')}<path d="M-30 40 L0 110 L30 40z" fill="#f8bbd0" stroke="#c2185b" stroke-width="3"/></g></g>`,
    seed: () => `<g transform="translate(330 250)"><ellipse cx="0" cy="10" rx="60" ry="16" fill="#6d4c2f"/><path class="mh-grow" d="M0 6 C0 -20 -2 -40 0 -60" stroke="#2e7d32" stroke-width="5" fill="none"/><path class="mh-grow" d="M0 -30 C-20 -44 -36 -36 -40 -28 C-24 -24 -12 -26 0 -30z M0 -46 C18 -62 34 -56 40 -48 C22 -42 12 -42 0 -46z" fill="#43a047"/>${cloud(-140, -170, .7)}<path class="mh-rain" d="M-170 -150 l-6 14 M-150 -150 l-6 14 M-130 -150 l-6 14" stroke="#4aa3d8" stroke-width="3" stroke-linecap="round"/></g>`,
    sunearth: () => `<g><circle cx="150" cy="150" r="70" fill="#ffb300" class="mh-sun"/><circle cx="150" cy="150" r="90" fill="#ffd54f" opacity=".25"/><path d="M240 150 H430" stroke="#fff" stroke-width="2" stroke-dasharray="6 8"/><circle cx="470" cy="150" r="28" fill="#2e86de"/><path d="M455 140 q10 -8 20 0 q6 10 -4 16 q-12 4 -16 -16z" fill="#27ae60"/><text x="335" y="138" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="15" fill="#fff">فاصلهٔ دقیق</text></g>`,
    sun: () => `<g transform="translate(320 110)"><circle r="44" fill="#ffd54f" class="mh-sun"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -58 V-74" stroke="#ffb300" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('')}</g>`,
    book: () => `<g transform="translate(320 200)"><path d="M0 0 L-60 -12 L-60 -60 L0 -48z" fill="#fffaf0" stroke="#c49a5a" stroke-width="3"/><path d="M0 0 L60 -12 L60 -60 L0 -48z" fill="#fff" stroke="#c49a5a" stroke-width="3"/><path d="M-50 -40 L-8 -32 M-50 -28 L-8 -20 M8 -32 L50 -40 M8 -20 L50 -28" stroke="#7d3c98" stroke-width="2"/></g>`,
    mihrab: () => `<g transform="translate(320 270)"><path d="M-80 0 V-130 Q0 -220 80 -130 V0z" fill="#f9e7c0" stroke="#c49a5a" stroke-width="6"/>${glow(0, -110, 34)}<ellipse cx="0" cy="-16" rx="54" ry="12" fill="#a0522d"/><circle cx="-26" cy="-30" r="12" fill="#e74c3c"/><circle cx="0" cy="-36" r="13" fill="#f39c12"/><circle cx="24" cy="-30" r="12" fill="#8e44ad"/><circle cx="-10" cy="-24" r="10" fill="#27ae60"/><circle cx="14" cy="-22" r="10" fill="#f1c40f"/></g>`,
    light: () => `<g>${glow(320, 150, 60)}${Array.from({ length: 10 }, (_, i) => `<path class="mh-ray" d="M320 150 L${320 + Math.cos(i * 0.628) * 160} ${150 + Math.sin(i * 0.628) * 160}" stroke="#fff3b0" stroke-width="6" opacity=".35" stroke-linecap="round"/>`).join('')}</g>`,
    // مردمِ متعجب و خشمگین دور گهواره — از پشت سر و بی‌چهره؛ علامت‌های پرسش و تعجب بالای سرشان
    crowd: () => P.cradle() + backs([[70, '#6d4c41', 0], [170, '#263238', 1], [250, '#5d4037', 0], [400, '#37474f', 1], [480, '#4e342e', 0], [580, '#212121', 1]], ['#8d6e63', '#a1887f', '#795548']) + [[120, '؟', 0], [300, '!', 1.1], [440, '؟', .5], [540, '!', 1.6]].map(([x, t, dl]) => `<text class="mh-qm" style="animation-delay:-${dl}s" x="${x}" y="246" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="26" font-weight="900" fill="${t === '!' ? '#e53935' : '#6d4c41'}">${t}</text>`).join(''),
    // آب‌پاش: آبِ جمع‌شدهٔ سطل به گل‌ها می‌رسد
    wateringcan: () => [500, 566].map((x, i) => `<g transform="translate(${x} 318)"><ellipse cy="2" rx="20" ry="4" fill="#000" opacity=".12"/><path d="M-17 -22 h34 l-5 24 h-24z" fill="#d84315"/><rect x="-19" y="-26" width="38" height="6" rx="2" fill="#bf360c"/><path d="M0 -26 V-50" stroke="#2e7d32" stroke-width="3"/><g class="mh-sway" style="animation-delay:-${i * 1.3}s">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="6" ry="10" cy="-58" fill="${['#ec407a', '#ffca28'][i]}" transform="rotate(${a} 0 -50)"/>`).join('')}<circle cy="-50" r="4.4" fill="#fff59d"/></g></g>`).join('') +
      `<g transform="translate(470 238)"><g class="mh-pour"><path d="M-30 -20 h44 l6 40 h-56z" fill="#26a69a" stroke="#00796b" stroke-width="3"/><path d="M20 -6 L52 -24 L56 -18 L24 4z" fill="#26a69a" stroke="#00796b" stroke-width="2"/><path d="M-28 -20 q-14 -18 6 -26 h20" stroke="#00796b" stroke-width="4" fill="none"/></g>${[0, 1, 2, 3].map((k) => `<circle class="mh-rain" style="animation-delay:-${k * 0.2}s" cx="${58 + k * 4}" cy="${-14 + k * 3}" r="2.4" fill="#4fc3f7"/>`).join('')}</g>`,
    pilgrims: () => backs([[60, '#3e2723', 0], [150, '#212121', 1], [235, '#4e342e', 0], [320, '#5d4037', 0], [405, '#263238', 1], [490, '#3e2723', 0], [580, '#212121', 1]], ['#f5f5f0', '#ece7da', '#fffdf7'], 304),
    cradle: () => `<g transform="translate(320 250)">${glow(0, -40, 46)}<path d="M-80 -20 Q0 40 80 -20" fill="#c08a52" stroke="#8d5a2b" stroke-width="5"/><rect x="-62" y="-36" width="124" height="22" rx="10" fill="#fff" opacity=".9"/><path d="M-70 0 L-90 20 M70 0 L90 20" stroke="#8d5a2b" stroke-width="5"/></g>`,
    star: () => `<g transform="translate(320 120)">${glow(0, 0, 40)}<path d="M0 -50 L14 -14 L52 -14 L22 8 L32 46 L0 24 L-32 46 L-22 8 L-52 -14 L-14 -14z" fill="#ffd54f" stroke="#f39c12" stroke-width="3" class="mh-sun"/></g>`,
    mirror: () => `<g transform="translate(470 170)"><ellipse rx="44" ry="60" fill="#d6eaf8" stroke="#b9770e" stroke-width="8"/><path d="M-16 -30 L10 -44 M-20 -12 L20 -32" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g><g transform="translate(140 200)"><rect x="-6" y="-30" width="12" height="60" rx="5" fill="#3498db"/><rect x="-10" y="-46" width="20" height="18" rx="4" fill="#fff"/></g>`,
    tree: () => tree(470, 190, 1.4, '#43a047') + `<g transform="translate(470 250)"><path d="M-30 20 h60" stroke="#6d4c2f" stroke-width="6"/></g>`,
    pen: () => `<g transform="translate(320 200) rotate(-25)"><g class="mh-bob"><rect x="-70" y="-10" width="140" height="20" rx="10" fill="#e53935"/><path d="M70 -10 L100 0 L70 10z" fill="#333"/><rect x="-80" y="-8" width="16" height="16" rx="4" fill="#b71c1c"/></g></g>`,
    camera: () => `<g transform="translate(330 180)"><rect x="-60" y="-34" width="120" height="70" rx="12" fill="#2c3e50"/><rect x="-24" y="-46" width="40" height="16" rx="4" fill="#34495e"/><circle r="24" fill="#5dade2" stroke="#1b2631" stroke-width="8"/><circle cx="36" cy="-20" r="5" fill="#e74c3c"/><text y="58" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="14" fill="#2c3e50" font-weight="700">اموال اداره</text></g>`,
    grapes: () => [180, 320, 460].map((x, i) => `<g transform="translate(${x} 240)"><rect x="-50" y="-10" width="100" height="40" fill="#b07d4f" stroke="#7a5230" stroke-width="3"/>${Array.from({ length: 9 }, (_, k) => `<circle cx="${-24 + (k % 3) * 24}" cy="${-14 - Math.floor(k / 3) * 14}" r="11" fill="${['#7cb342', '#4a235a', '#c0392b'][i]}"/>`).join('')}</g>`).join(''),
    rainbow: () => `<g transform="translate(320 270)" fill="none" stroke-width="16">${['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#3f51b5', '#9b59b6'].map((c, i) => `<path class="mh-arc" style="animation-delay:${i * 0.15}s" d="M${-220 + i * 16} 0 A${220 - i * 16} ${200 - i * 16} 0 0 1 ${220 - i * 16} 0" stroke="${c}"/>`).join('')}</g>`,
    drop: () => `<g transform="translate(330 120)"><rect x="-60" y="-20" width="80" height="16" rx="6" fill="#95a5a6"/><rect x="10" y="-20" width="16" height="40" rx="6" fill="#7f8c8d"/><path class="mh-drip" d="M18 30 q-10 14 0 20 q10 -6 0 -20z" fill="#4aa3d8"/><path d="M-20 150 h76 l-8 -60 h-60z" fill="#bdc3c7" stroke="#7f8c8d" stroke-width="3"/><rect x="-24" y="118" width="64" height="30" fill="#4aa3d8" opacity=".7" class="mh-fill"/></g>`,
    bike: () => `<g transform="translate(470 230)"><circle cx="-40" cy="20" r="26" fill="none" stroke="#2c3e50" stroke-width="5"/><circle cx="40" cy="20" r="26" fill="none" stroke="#2c3e50" stroke-width="5"/><path d="M-40 20 L-10 -14 L30 -14 L40 20 M-10 -14 L0 20 L-40 20 M30 -14 L24 -30 h14" stroke="#e74c3c" stroke-width="5" fill="none"/></g>`,
    letter: () => `<g transform="translate(330 140) rotate(-6)"><g class="mh-bob"><rect x="-70" y="-46" width="140" height="92" rx="8" fill="#fffaf0" stroke="#c49a5a" stroke-width="3"/><path d="M-70 -46 L0 10 L70 -46" fill="none" stroke="#c49a5a" stroke-width="3"/><path d="M-10 -6 c-10 -14 -30 0 -10 16 l10 8 l10 -8 c20 -16 0 -30 -10 -16z" fill="#e74c3c"/></g></g>`,
    heart: () => `<g transform="translate(320 110)"><g class="mh-beat"><path d="M0 20 C-50 -14 -30 -60 0 -36 C30 -60 50 -14 0 20z" fill="#e74c3c"/></g></g>`,
    caravan: () => [120, 260, 400].map((x, i) => `<g transform="translate(${x + i * 10} ${236 - i * 6}) scale(${1 - i * 0.12})" fill="#8d5a2b"><ellipse cx="0" cy="0" rx="44" ry="18"/><path d="M-10 -18 q10 -26 24 -6 z M34 -6 q20 -40 34 -36 l4 10 q-14 2 -24 32z"/><rect x="-34" y="10" width="7" height="34"/><rect x="-14" y="10" width="7" height="34"/><rect x="14" y="10" width="7" height="34"/><rect x="30" y="10" width="7" height="34"/><rect x="-26" y="-36" width="40" height="20" rx="6" fill="#c0392b"/></g>`).join(''),
    minbar: () => `<g transform="translate(320 270)">${glow(0, -150, 40)}<path d="M-60 0 V-30 H-30 V-60 H0 V-90 H30 V0z" fill="#a0522d" stroke="#6d3a17" stroke-width="4"/><path d="M-60 -30 H-30 M-30 -60 H0 M0 -90 H30" stroke="#d4a017" stroke-width="5"/></g>` + P.pilgrims(),
    lantern: () => [180, 320, 460].map((x, i) => `<g transform="translate(${x} ${110 + (i % 2) * 20})"><g class="mh-sway" style="animation-delay:${i * .4}s"><path d="M0 -60 V-34" stroke="#6d4c2f" stroke-width="3"/><rect x="-22" y="-34" width="44" height="60" rx="14" fill="${['#e74c3c', '#27ae60', '#f39c12'][i]}"/><rect x="-14" y="-24" width="28" height="40" rx="8" fill="#fff3b0"/><rect x="-16" y="26" width="32" height="8" rx="3" fill="#6d4c2f"/></g></g>`).join(''),
    ruins: () => [130, 250, 470].map((x, i) => `<g transform="translate(${x} 196) scale(.8)" fill="#c9b18a" opacity=".85"><rect x="-20" y="${-40 - i * 10}" width="16" height="${40 + i * 10}"/><rect x="10" y="-24" width="14" height="24"/><rect x="-30" y="0" width="64" height="8"/></g>`).join(''),
    dome: () => `<g transform="translate(470 198) scale(.85)"><path d="M-60 0 V-40 H60 V0z" fill="#e8d8b0"/><path d="M-50 -40 Q-50 -120 0 -130 Q50 -120 50 -40z" fill="#f4c430" class="mh-shine"/><rect x="-80" y="-110" width="12" height="110" fill="#e8d8b0"/><rect x="68" y="-110" width="12" height="110" fill="#e8d8b0"/><circle cx="-74" cy="-114" r="7" fill="#f4c430"/><circle cx="74" cy="-114" r="7" fill="#f4c430"/></g>` + [380, 410, 560].map((x, i) => `<path class="mh-bird" style="animation-delay:${i * .5}s" d="M${x} ${70 + i * 14} q8 -8 16 0 q8 -8 16 0" stroke="#34495e" stroke-width="3" fill="none"/>`).join(''),
    soldiers: () => Array.from({ length: 6 }, (_, i) => `<g transform="translate(${70 + i * 100} 250)" fill="#1b1f3b"><rect x="-8" y="-40" width="16" height="44" rx="5"/><circle cy="-48" r="9"/><path d="M12 -60 V10" stroke="#1b1f3b" stroke-width="3"/></g>`).join('') + glow(320, 120, 26),
    prison: () => `<g><rect x="200" y="60" width="240" height="210" fill="#2c2f55"/>${glow(320, 160, 40)}${Array.from({ length: 7 }, (_, i) => `<rect x="${212 + i * 34}" y="60" width="8" height="210" fill="#566"/>`).join('')}<rect x="200" y="60" width="240" height="12" fill="#566"/></g>`,
    moon: () => glow(320, 200, 22) + `<rect x="250" y="190" width="140" height="80" fill="#2d3363"/><rect x="306" y="222" width="28" height="48" fill="#ffd56b" opacity=".9"/>`,
    cloudsun: () => `<g transform="translate(320 110)"><circle r="46" fill="#ffd54f" class="mh-sun"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -60 V-76" stroke="#ffb300" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('')}<g class="mh-drift">${cloud(-10, 16, 1.6)}</g></g>`,
    bread: () => `<g transform="translate(330 220)"><ellipse rx="90" ry="26" fill="#d4a056"/><ellipse rx="80" ry="18" fill="#e8b96a"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${-60 + i * 15}" cy="${(i % 2) * 6 - 3}" r="3" fill="#a06a2c"/>`).join('')}<path d="M70 -6 l30 -20 l10 16z" fill="#d4a056"/></g>`,
    throne: () => `<g transform="translate(470 270)"><rect x="-40" y="-60" width="80" height="60" rx="8" fill="#c0392b"/><rect x="-40" y="-130" width="80" height="80" rx="10" fill="#e74c3c"/><path d="M-30 -150 l15 18 l15 -22 l15 22 l15 -18 v20 h-60z" fill="#f1c40f"/></g>`,
    flag: () => `<g transform="translate(470 230)"><rect x="-4" y="-160" width="8" height="160" fill="#7f8c8d"/><rect x="4" y="-160" width="110" height="24" fill="#239f40" class="mh-wave"/><rect x="4" y="-136" width="110" height="24" fill="#fff" class="mh-wave"/><rect x="4" y="-112" width="110" height="24" fill="#da0000" class="mh-wave"/></g>`,
    mountain: () => `<g><path d="M120 250 L230 120 L340 250z" fill="#7d8fa3"/><path d="M230 120 l26 30 l-52 0z" fill="#fff"/></g>` + `<path class="mh-flow" d="M0 300 Q160 286 320 300 T640 296" stroke="#4aa3d8" stroke-width="10" fill="none" stroke-dasharray="30 20"/>`,
    bridge: () => `<g transform="translate(320 230)"><path d="M-220 0 H220" stroke="#566573" stroke-width="12"/><path d="M-200 0 Q-100 -90 0 0 Q100 -90 200 0" stroke="#e67e22" stroke-width="8" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-180 + i * 45} 0 V${-Math.abs(Math.sin((i + 1) / 10 * Math.PI)) * 70}" stroke="#e67e22" stroke-width="3"/>`).join('')}</g><g transform="translate(560 70)"><g class="mh-orbit"><rect x="-14" y="-8" width="28" height="16" fill="#bdc3c7"/><rect x="-44" y="-6" width="26" height="12" fill="#3498db"/><rect x="18" y="-6" width="26" height="12" fill="#3498db"/></g></g>`,
    newspaper: () => `<g transform="translate(320 160)"><rect x="-110" y="-70" width="220" height="140" fill="#fffdf6" stroke="#8d5a2b" stroke-width="5"/><rect x="-96" y="-58" width="192" height="22" fill="#239b56"/><text x="0" y="-42" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="14" fill="#fff" font-weight="800">روزنامهٔ دیواری</text><rect x="-96" y="-28" width="90" height="60" fill="#d6eaf8"/><path d="M6 -24 H96 M6 -10 H96 M6 4 H80 M-96 44 H96 M-96 56 H60" stroke="#999" stroke-width="3"/></g>`,
    ball: () => `<g transform="translate(330 240)"><g class="mh-bounce"><circle r="22" fill="#fff" stroke="#333" stroke-width="3"/><path d="M0 -8 l8 6 l-3 9 h-10 l-3 -9z" fill="#333"/></g></g>`,
    paradise: () => `${glow(320, 90, 30)}<path class="mh-flow" d="M0 300 Q160 280 320 300 T640 292" stroke="#5dade2" stroke-width="14" fill="none" stroke-dasharray="30 20"/>` + [190, 300, 420].map((x, i) => flower(x, 250 - (i % 2) * 10, ['#e91e63', '#ffeb3b', '#ba68c8'][i])).join('') + [240, 380].map((x, i) => `<path class="mh-bird" style="animation-delay:${i * .6}s" d="M${x} ${70 + i * 20} q8 -8 16 0 q8 -8 16 0" stroke="#34495e" stroke-width="3" fill="none"/>`).join(''),
    gap: () => `<path d="M260 100 V300 M380 100 V300" stroke="#ffd56b" stroke-width="3" stroke-dasharray="10 10"/><text x="320" y="200" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="40" fill="#ffd56b" font-weight="900">―</text>`,
    paths: () => `<path d="M320 360 Q300 300 200 240 Q150 210 80 200" stroke="#f9e79f" stroke-width="34" fill="none" opacity=".95"/><path d="M320 360 Q340 300 440 250 Q500 220 580 220" stroke="#95a5a6" stroke-width="34" fill="none" opacity=".7"/>${glow(90, 190, 22)}`
  };
  // چند وسیله با هم: «minbar+pilgrims»
  function prop(id) { return String(id || 'none').split('+').map((k) => (P[k] || P.none)()).join(''); }

  // جای هر شخصیت روی صحنه (برای panel و برای عوض کردنِ حالِ یک نفر در وسطِ «بخوان»)
  function stand(p, castList) {
    const people = (p.cast || []).map((id) => castList.find((c) => c.id === id)).filter(Boolean);
    // چهار نفر نزدیک‌تر می‌ایستند تا در کادر بلندتر گوشی هم کسی از لبه بیرون نیفتد
    const n = people.length, gap = n > 1 ? Math.min(150, 360 / (n - 1)) : 0;
    const x0 = 320 - (gap * (n - 1)) / 2;
    // وقتی چند نفر در صحنه‌اند، نگاهشان به سوی هم است (نیمهٔ راست قرینه شده، پس «جلو» همیشه رو به وسط است)
    const look = n > 1 ? 1 : 0;
    return people.map((c, i) => ({ c, x: x0 + i * gap, flip: i >= n / 2 && n > 1, i, look }));
  }
  // حال هر شخصیت: یک حالت برای همه («sad») یا جدا برای هر نفر ({ farhad: 'angry', amin: 'sad' })
  const moodsOf = (p) => Object.fromEntries((p.cast || []).map((id) => [id, (p.mood && typeof p.mood === 'object' ? p.mood[id] : p.mood) || 'calm']));
  const slotHtml = (o, mood) => person(o.c, o.x, 236, 1.15, o.flip, mood, o.i, o.look);
  /* حالِ تازهٔ یک نفر در وسطِ گفت‌وگو: همان شخصیت با چهرهٔ تازه، بی‌آن‌که دوباره وارد صحنه شود (mh-now) */
  function restyle(p, castList, id, mood) {
    const o = stand(p, castList).find((x) => x.c.id === id);
    return o ? slotHtml(o, mood).replace('class="mh-in"', 'class="mh-in mh-now"') : '';
  }
  function panel(p, castList, label) {
    const md = moodsOf(p);
    const ppl = stand(p, castList).map((o) => `<g class="mh-slot" data-slot="${o.c.id}">${slotHtml(o, md[o.c.id])}</g>`).join('');
    // وقتی خودِ قصه خورشید را بزرگ نشان می‌دهد، خورشیدِ کوچکِ آسمانِ صحنه برداشته شود (دو خورشید نشود)
    const skyFor = (q) => /lantern/.test(q.prop || '') && q.scene === 'desert' ? scene(q.scene).replace('<circle cx="120" cy="80"', '<circle cx="64" cy="70"').replace('<g transform="translate(120 80)"><g class="mh-spin">', '<g transform="translate(64 70)"><g class="mh-spin">') : /sun/.test(q.prop || '') ? scene(q.scene).replace(/<circle[^>]*class="mh-sun"[^>]*\/>/g, '').replace(/<g transform="translate\([^)]*\)"><g class="mh-spin">(?:(?!<\/g>)[\s\S])*<\/g><\/g>/g, '') : scene(q.scene);
    const h = String(p.text || p.scene || '').length, cam = [['30%', '60%', 1], ['70%', '58%', -1], ['50%', '40%', 1], ['42%', '66%', -1]][h % 4];
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label || ''}" preserveAspectRatio="xMidYMid slice" style="--kbo:${cam[0]} ${cam[1]};--kbx:${cam[2] * 1.4}%">${skyFor(p)}${prop(p.prop)}${ppl}</svg>`;
  }

  // نقشهٔ جادهٔ سفر: مسیر مارپیچ با ۱۷ ایستگاه
  function roadPoints(n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 6), col = i % 6, ltr = row % 2 === 1;
      const x = 80 + (ltr ? col : 5 - col) * 96, y = 90 + row * 150 + Math.sin(col) * 14;
      pts.push([x, y]);
    }
    return pts;
  }

  function smoothPath(pts, k) {
    const t = k == null ? 0.5 : k;
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3];
      const c2 = [p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  // هنر پیشرفت کارگاه (گل صدبرگ، رنگین‌کمان، دسته گل) — k از n
  function growArt(kind, k, n) {
    const f = n ? k / n : 0;
    if (kind === 'rainbow') {
      const cols = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#3f51b5', '#9b59b6'];
      return `<svg viewBox="0 0 320 170" role="img" aria-label="رنگین‌کمان جمعه: ${k} رنگ از ${n}"><rect width="320" height="170" rx="16" fill="#e8f6ff"/>${cols.map((c, i) => `<path d="M${40 + i * 12} 160 A${120 - i * 12} ${120 - i * 12} 0 0 1 ${280 - i * 12} 160" fill="none" stroke="${i < k ? c : '#dfe6ec'}" stroke-width="11" class="${i < k ? 'mh-pop' : ''}"/>`).join('')}</svg>`;
    }
    if (kind === 'bouquet') {
      const cols = ['#e91e63', '#ff9800', '#9c27b0', '#2196f3', '#f44336', '#ffeb3b', '#00bcd4', '#8bc34a'];
      return `<svg viewBox="0 0 320 170" role="img" aria-label="دسته گل: ${k} شاخه از ${n}"><rect width="320" height="170" rx="16" fill="#fdf2f8"/><g transform="translate(160 70)">${Array.from({ length: n }, (_, i) => i < k ? flower(-50 + i * (100 / Math.max(1, n - 1)), -6 + Math.abs(i - (n - 1) / 2) * 8, cols[i]) : `<path d="M${-50 + i * (100 / Math.max(1, n - 1))} ${-6 + Math.abs(i - (n - 1) / 2) * 8} v40" stroke="#a5d6a7" stroke-width="3"/>`).join('')}<path d="M-26 40 L0 96 L26 40z" fill="#f8bbd0" stroke="#c2185b" stroke-width="3"/></g></svg>`;
    }
    // flower: گل صدبرگ
    const petals = 20, on = Math.round(f * petals);
    return `<svg viewBox="0 0 320 170" role="img" aria-label="گل صدبرگ: ${Math.round(f * 100)} درصد شکوفا"><rect width="320" height="170" rx="16" fill="#fff5f8"/><g transform="translate(160 86)">${Array.from({ length: petals }, (_, i) => `<ellipse rx="10" ry="${i % 2 ? 44 : 34}" cy="${i % 2 ? -36 : -28}" fill="${i < on ? (i % 2 ? '#ec407a' : '#f48fb1') : '#f3e5ea'}" transform="rotate(${i * 18})" class="${i < on ? 'mh-pop' : ''}"/>`).join('')}<circle r="20" fill="#ffd54f"/><text y="6" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-size="13" font-weight="900" fill="#7a4a00">${Math.round(f * 100)}٪</text></g></svg>`;
  }

  return { scene, prop, person, panel, restyle, moodsOf, roadPoints, smoothPath, growArt, glow, cloud, tree, bird, butterfly };
})();
