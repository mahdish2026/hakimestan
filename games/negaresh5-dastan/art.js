/* داستان‌سرا — تصویرسازی برداری: صحنه‌ها، شخصیت‌ها و تصویر درس اوّل (بدون فایل تصویری سنگین) */
window.DastanArt = (function () {
  'use strict';
  const sky = (a, b) => `<defs><linearGradient id="sk${a.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="260" fill="url(#sk${a.slice(1)})"/>`;
  const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-10" width="10" height="40" rx="3" fill="#7a4a26"/><circle cx="0" cy="-30" r="30" fill="${c || '#3f9b4f'}"/><circle cx="-18" cy="-16" r="20" fill="${c || '#4caf50'}"/><circle cx="18" cy="-18" r="22" fill="${c || '#43a047'}"/></g>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92"><ellipse cx="0" cy="0" rx="28" ry="14"/><ellipse cx="20" cy="-8" rx="20" ry="14"/><ellipse cx="-18" cy="-6" rx="16" ry="11"/></g>`;
  const SC = {
    garden: () => sky('#9fd8f7', '#eaf7ff') + cloud(70, 40, 1) + cloud(300, 30, .8) + `<circle cx="340" cy="50" r="24" fill="#ffd54f"/><rect y="180" width="400" height="80" fill="#8bc34a"/><path d="M0 180 Q 100 165 200 180 T 400 178 V200 H0z" fill="#7cb342"/>` + tree(60, 170, 1.1) + tree(350, 175, .9, '#66bb6a') +
      `<g fill="#e91e63"><circle cx="150" cy="215" r="5"/><circle cx="250" cy="225" r="5"/><circle cx="300" cy="210" r="4"/></g><g fill="#ffeb3b"><circle cx="120" cy="230" r="4"/><circle cx="210" cy="212" r="4"/></g>`,
    school: () => sky('#bde3ff', '#f4fbff') + cloud(90, 36, .9) + `<rect x="40" y="70" width="320" height="120" fill="#f2d7a7" stroke="#c9a26b" stroke-width="3"/><rect x="40" y="60" width="320" height="14" fill="#c0392b"/>` +
      [0, 1, 2, 3, 4].map((i) => `<rect x="${62 + i * 62}" y="92" width="34" height="34" rx="3" fill="#a7d8f5" stroke="#fff" stroke-width="3"/>`).join('') + `<rect x="180" y="140" width="40" height="50" fill="#8d5a2b"/><rect x="190" y="30" width="3" height="34" fill="#555"/><path d="M193 30 h26 v8 h-26z" fill="#239f40"/><path d="M193 38 h26 v8 h-26z" fill="#fff"/><path d="M193 46 h26 v8 h-26z" fill="#da0000"/><rect y="190" width="400" height="70" fill="#d9c7a3"/>`,
    rain: () => sky('#7f93a8', '#c9d4de') + cloud(80, 40, 1.2).replace('#fff', '#e3e8ee') + cloud(280, 34, 1.1).replace('#fff', '#e3e8ee') +
      `<rect x="0" y="90" width="110" height="110" fill="#b08968"/><rect x="290" y="80" width="110" height="120" fill="#9c6644"/><rect x="20" y="110" width="26" height="30" fill="#ffe08a"/><rect x="320" y="104" width="26" height="30" fill="#ffe08a"/><rect y="200" width="400" height="60" fill="#5d6d7e"/>` +
      Array.from({ length: 40 }, (_, i) => `<line x1="${(i * 37) % 400}" y1="${(i * 53) % 200}" x2="${(i * 37) % 400 - 6}" y2="${(i * 53) % 200 + 16}" stroke="#e3f2fd" stroke-width="2" opacity=".8"/>`).join('') + `<ellipse cx="200" cy="232" rx="60" ry="8" fill="#7f93a8" opacity=".7"/>`,
    road: () => sky('#ffcf9f', '#fff3e0') + `<circle cx="80" cy="70" r="30" fill="#ff9800" opacity=".8"/><path d="M0 170 L80 110 L150 160 L240 90 L330 150 L400 120 V200 H0z" fill="#a1887f"/><rect y="170" width="400" height="90" fill="#d7b98e"/><path d="M180 260 L200 170 L210 170 L240 260z" fill="#6d6d6d"/><path d="M205 180 v10 M207 205 v14 M210 232 v18" stroke="#fff" stroke-width="3"/>` + tree(330, 190, .7, '#689f38'),
    home: () => `<rect width="400" height="260" fill="#fdf1dc"/><rect y="190" width="400" height="70" fill="#c69c6d"/><path d="M0 190 h400" stroke="#a47a4c" stroke-width="4"/><rect x="40" y="40" width="110" height="80" fill="#a7d8f5" stroke="#8d5a2b" stroke-width="6"/><path d="M95 40 v80 M40 80 h110" stroke="#8d5a2b" stroke-width="4"/>` +
      `<rect x="250" y="120" width="110" height="70" rx="8" fill="#b23a48"/><rect x="250" y="110" width="110" height="20" rx="8" fill="#c94c5c"/><g transform="translate(205 70)"><circle r="18" fill="#fff" stroke="#8d5a2b" stroke-width="3"/><path d="M0 0 V-11 M0 0 L8 4" stroke="#333" stroke-width="2"/></g><path d="M0 240 h400" stroke="#b08b5e" stroke-width="2" stroke-dasharray="20 10"/>`,
    bazaar: () => `<rect width="400" height="260" fill="#f4e1c1"/><path d="M0 0 h400 v40 Q 350 70 300 40 Q 250 70 200 40 Q 150 70 100 40 Q 50 70 0 40z" fill="#c0843f"/>` +
      [0, 1, 2].map((i) => `<path d="M${30 + i * 130} 200 V110 Q ${80 + i * 130} 60 ${130 + i * 130} 110 V200z" fill="#e9c891" stroke="#a46b2c" stroke-width="4"/><rect x="${45 + i * 130}" y="150" width="70" height="30" fill="${['#e74c3c', '#f1c40f', '#27ae60'][i]}"/>`).join('') + `<rect y="200" width="400" height="60" fill="#c9a26b"/>`
  };
  function scene(id) { return (SC[id] || SC.garden)(); }

  // شخصیت: پسرها (مبین، مصطفی، محمّد)، پدربزرگ، فروشنده
  function person(c, x, y, s, flip, mood) {
    const sk = '#f2c9a0';
    const mouth = mood === 'sad' ? 'M-6 6 Q0 1 6 6' : mood === 'wow' ? 'M-3 4 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0' : 'M-6 3 Q0 9 6 3';
    const hair = c.old ? `<path d="M-15 -8 Q-14 -20 0 -20 Q14 -20 15 -8 Q10 -14 0 -14 Q-10 -14 -15 -8z" fill="${c.hair}"/><path d="M-9 12 Q0 22 9 12" fill="${c.hair}"/>` : `<path d="M-16 -4 Q-17 -22 0 -22 Q17 -22 16 -4 Q12 -14 0 -13 Q-8 -14 -16 -4z" fill="${c.hair}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">` +
      `<rect x="-14" y="22" width="28" height="40" rx="10" fill="${c.shirt}"/>` + (c.apron ? '<rect x="-10" y="30" width="20" height="30" rx="4" fill="#fff" opacity=".85"/>' : '') +
      `<rect x="-12" y="58" width="10" height="26" rx="4" fill="#34495e"/><rect x="2" y="58" width="10" height="26" rx="4" fill="#34495e"/>` +
      `<rect x="-22" y="26" width="9" height="28" rx="4" fill="${c.shirt}" transform="rotate(12 -18 26)"/><rect x="13" y="26" width="9" height="28" rx="4" fill="${c.shirt}" transform="rotate(-12 18 26)"/>` +
      `<circle cy="0" r="18" fill="${sk}"/>${hair}<circle cx="-6" cy="-2" r="2.2" fill="#222"/><circle cx="6" cy="-2" r="2.2" fill="#222"/><path d="${mouth}" stroke="#7a3b2e" stroke-width="2" fill="${mood === 'wow' ? '#7a3b2e' : 'none'}" stroke-linecap="round"/>` +
      (c.old ? '<path d="M14 30 L22 84" stroke="#6d4c2f" stroke-width="3"/>' : '') + `</g>`;
  }

  // تصویر بزرگ درس اوّل: باغ و آبشار (برای تصویرنویسی)
  function lessonPicture() {
    return `<svg viewBox="0 0 640 380" role="img" aria-label="تصویر برای تصویرنویسی: کوه، آبشار، رودخانه، درختان شکوفه‌دار، زنبورها، پروانه و پسری که کنار رود نشسته و تماشا می‌کند">
      <defs><linearGradient id="lpS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#fff6e0"/></linearGradient>
      <linearGradient id="lpW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f6ff"/><stop offset="1" stop-color="#5ec2ea"/></linearGradient></defs>
      <rect width="640" height="380" fill="url(#lpS)"/><circle cx="560" cy="70" r="36" fill="#ffe082"/><circle cx="560" cy="70" r="50" fill="#ffe082" opacity=".3" class="ds-sunglow"/>
      ${cloud(120, 60, 1.3)}${cloud(380, 44, 1)}
      <path d="M0 230 L120 120 L200 170 L300 80 L400 170 L470 130 L640 230 V260 H0z" fill="#8d9db6"/><path d="M250 120 L300 80 L350 120 L320 115 L300 100 L280 118z" fill="#fff"/>
      <path d="M270 140 Q 300 130 320 140 L 330 290 L 262 290z" fill="url(#lpW)" class="ds-fall"/>
      <path d="M280 150 v120 M300 146 v130 M316 150 v120" stroke="#fff" stroke-width="3" stroke-dasharray="12 10" class="ds-flow" opacity=".85"/>
      <rect y="250" width="640" height="130" fill="#7cb342"/><path d="M0 260 Q 160 240 320 262 T 640 255 V280 H0z" fill="#8bc34a"/>
      <path d="M230 290 Q 300 300 360 290 Q 420 330 520 380 H170 Q 220 330 230 290z" fill="#4fb3e0"/><path d="M250 315 q20 -6 40 0 M300 345 q24 -6 48 0 M380 330 q18 -5 36 0" stroke="#e3f6ff" stroke-width="3" fill="none" class="ds-flow"/>
      <ellipse cx="300" cy="292" rx="44" ry="10" fill="#e3f6ff" opacity=".8"/>
      ${tree(90, 260, 1.4, '#f8bbd0')}${tree(560, 262, 1.3, '#f48fb1')}${tree(170, 250, .9, '#66bb6a')}${tree(470, 248, .95, '#81c784')}
      <g fill="#fff59d"><circle cx="70" cy="300" r="5"/><circle cx="130" cy="330" r="5"/><circle cx="560" cy="320" r="5"/><circle cx="600" cy="300" r="5"/></g>
      <g fill="#ec407a"><circle cx="100" cy="320" r="5"/><circle cx="590" cy="340" r="6"/><circle cx="530" cy="300" r="5"/></g>
      <g class="ds-bee"><ellipse cx="150" cy="200" rx="9" ry="6" fill="#ffca28"/><path d="M147 195 v10 M152 195 v10" stroke="#3e2723" stroke-width="2"/><ellipse cx="148" cy="192" rx="5" ry="4" fill="#e3f2fd" opacity=".9"/></g>
      <g class="ds-bee ds-bee2"><ellipse cx="500" cy="210" rx="8" ry="5" fill="#ffca28"/><path d="M497 206 v9 M502 206 v9" stroke="#3e2723" stroke-width="2"/><ellipse cx="499" cy="203" rx="5" ry="4" fill="#e3f2fd" opacity=".9"/></g>
      <g class="ds-butter"><path d="M420 230 q-12 -14 -18 0 q8 8 18 0 q12 -14 18 0 q-8 8 -18 0" fill="#ab47bc"/></g>
      ${person({ shirt: '#2f80ed', hair: '#2b1a10' }, 430, 300, 0.9, true)}
    </svg>`;
  }

  return { scene, person, lessonPicture };
})();
