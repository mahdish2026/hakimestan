/* باغ آیه‌ها — همراه کتاب آموزش قرآن پایهٔ پنجم (حکیمستان)
   هر درس یک باغچه در «چهارباغ» است و با هر فعالیت رشد می‌کند:
   📖 روان‌خوانی (شنیدن تلاوت هر سطر، سطر به سطر با زمان‌سنج و ضبط صدای خودت) ← 🎯 قاعدهٔ روخوانی درس ← 🔍 حروف ناخوانا و فلش‌ها
   ← 💡 پیام قرآنی در زندگی من (یا 📚 قصهٔ آیه‌ها). حفظ کردن اختیاری است و امتیاز ندارد (طبق راهنمای کتاب). */
(function () {
  'use strict';
  const D = window.BaghData;
  const GAME_ID = 'quran5-bagh';
  const STORAGE_KEY = 'hakim.bagh.v1';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  // متن فارسی که نمونه‌های عربیِ اعراب‌دار داخل «» دارد: نمونه‌ها با قلم عربی نمایش داده می‌شوند
  const arHtml = (v) => esc(v).replace(/«([^»]*[\u064B-\u065F\u0670\u06D6-\u06ED][^»]*)»/g, '«<span class="ar" lang="ar">$1</span>»');
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtSec = (s) => fa(Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0'));

  /* ───────── وضعیت ───────── */
  function blank() { return { name: '', xp: 0, act: {}, firstTry: {}, best: {}, homes: 0, homeLog: {}, promise: null, kept: 0, sound: false, daily: {} }; }
  function loadState() {
    const base = blank();
    try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (raw && typeof raw === 'object') Object.assign(base, raw); } catch { /* */ }
    const HS = window.HakimStudent;
    base.name = (HS && HS.get && HS.get()) || String(base.name || '').trim() || (HS ? HS.name('قرآن‌آموز') : 'قرآن‌آموز');
    return base;
  }
  let profile = loadState();
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); $('saveStatus').textContent = 'ذخیره شد — ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
    catch { $('saveStatus').textContent = 'ذخیره روی این دستگاه ممکن نشد'; }
    hud();
  }

  /* ───────── فعالیت‌های هر درس ───────── */
  const ACT = {
    read: { icon: '📖', label: 'روان‌خوانی' },
    rule: { icon: '🎯', label: 'قاعدهٔ درس' },
    unread: { icon: '🔍', label: 'ناخوانا و فلش' },
    message: { icon: '💡', label: 'پیام قرآنی' },
    story: { icon: '📚', label: 'قصهٔ آیه‌ها' },
    daily: { icon: '📜', label: 'خواندن روزانه' }
  };
  function actsOf(les) {
    const a = ['read'];
    a.push(les.rule === 'unread' ? 'unread' : 'rule');
    if (les.rule !== 'unread') a.push('unread');
    a.push(les.story ? 'story' : 'message');
    return a;
  }
  const actKey = (les, a) => 'L' + les.n + ':' + a;
  const actDone = (les, a) => !!profile.act[actKey(les, a)];
  const lessonDone = (les) => actsOf(les).filter((a) => actDone(les, a)).length;
  function lessonStars(les) {
    const acts = actsOf(les);
    if (lessonDone(les) < acts.length) return 0;
    const scoredActs = acts.filter((a) => a === 'rule' || a === 'unread' || a === 'story');
    const ft = scoredActs.map((a) => profile.firstTry[actKey(les, a)] ?? 1);
    const avg = ft.reduce((x, y) => x + y, 0) / Math.max(1, ft.length);
    return avg >= 0.85 ? 3 : avg >= 0.55 ? 2 : 1;
  }
  const totalStars = () => D.lessons.reduce((a, l) => a + lessonStars(l), 0);
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(D.lessons.length * 3);
    $('hudFlowers').textContent = '🌸 ' + fa(D.lessons.filter((l) => lessonDone(l) === actsOf(l).length).length) + ' / ۱۲ گل';
    $('hudHomes').textContent = '🏠 ' + fa(profile.homes) + ' خانهٔ نورانی';
    if ($('hudDaily')) $('hudDaily').textContent = '📜 ' + fa(Object.keys(profile.daily || {}).length) + ' / ۱۵ خواندن روزانه';
  }
  const nextLessonIdx = () => { const i = D.lessons.findIndex((l) => lessonDone(l) < actsOf(l).length); return i < 0 ? D.lessons.length - 1 : i; };

  /* ───────── صدا ───────── */
  let actx = null;
  function tone(kind) {
    if (!profile.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = kind === 'win' ? [587, 740, 880] : kind === 'err' ? [300, 240] : kind === 'bloom' ? [523, 659, 784, 1047, 1319] : [700];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.1;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.36);
      });
    } catch { /* */ }
  }

  /* ───────── چهارباغ ───────── */
  const BEDS = [ // [x, y, scale] — شش باغچه در هر سوی جوی
    [400, 300, 0.62], [300, 300, 0.62], [372, 392, 0.8], [250, 392, 0.8], [345, 500, 1], [195, 500, 1],
    [600, 300, 0.62], [700, 300, 0.62], [628, 392, 0.8], [750, 392, 0.8], [655, 500, 1], [805, 500, 1]
  ];
  function plantSvg(x, y, s, stage, color, i) {
    const soil = `<ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${15 * s}" fill="#7a4a26"/><ellipse cx="${x}" cy="${y - 2 * s}" rx="${40 * s}" ry="${11 * s}" fill="#9a6235"/>` +
      `<ellipse cx="${x}" cy="${y}" rx="${48 * s}" ry="${17 * s}" fill="none" stroke="#c9844e" stroke-width="${3 * s}" stroke-dasharray="${6 * s} ${3 * s}"/>`;
    if (stage <= 0) return soil + `<circle cx="${x}" cy="${y - 4 * s}" r="${3.5 * s}" fill="#5a3418"/>`;
    const h = [0, 18, 36, 50, 60][stage] * s;
    const leaf = (ly, dir, k) => `<path d="M${x} ${ly} q ${dir * 14 * s * k} ${-8 * s * k} ${dir * 22 * s * k} ${-2 * s * k} q ${-dir * 10 * s * k} ${8 * s * k} ${-dir * 22 * s * k} ${2 * s * k}z" fill="#3f9b4f"/>`;
    let g = `<path d="M${x} ${y - 3 * s} Q ${x + 4 * s} ${y - h / 2} ${x} ${y - h}" stroke="#2f7d3c" stroke-width="${3.2 * s}" fill="none" stroke-linecap="round"/>`;
    g += leaf(y - h * 0.35, 1, 0.8) + leaf(y - h * 0.5, -1, 0.8);
    if (stage >= 2) g += leaf(y - h * 0.68, 1, 0.65) + leaf(y - h * 0.78, -1, 0.6);
    if (stage === 3) g += `<ellipse cx="${x}" cy="${y - h - 6 * s}" rx="${6 * s}" ry="${9 * s}" fill="${color}"/><path d="M${x - 6 * s} ${y - h - 2 * s} q ${6 * s} ${6 * s} ${12 * s} 0" fill="#2f7d3c"/>`;
    if (stage >= 4) {
      let petals = '';
      for (let k = 0; k < 8; k++) petals += `<ellipse cx="${x}" cy="${y - h - 13 * s}" rx="${6 * s}" ry="${12 * s}" fill="${color}" transform="rotate(${k * 45} ${x} ${y - h})" opacity=".95"/>`;
      g += `<g class="bg-bloom" style="--d:${(i % 5) * 0.4}s">${petals}<circle cx="${x}" cy="${y - h}" r="${7 * s}" fill="#ffd34d" stroke="#e0a420" stroke-width="${1.5 * s}"/></g>` +
        `<g class="bg-fly" style="--d:${(i % 4) * 0.9}s;transform-origin:${x}px ${y - h}px"><path d="M${x + 30 * s} ${y - h - 20 * s} q ${-7 * s} ${-9 * s} ${-12 * s} 0 q ${5 * s} ${6 * s} ${12 * s} 0 q ${7 * s} ${-9 * s} ${12 * s} 0 q ${-5 * s} ${6 * s} ${-12 * s} 0" fill="${D.flowers[(i + 5) % 12]}" stroke="#4a2c12" stroke-width="${0.8 * s}"/></g>`;
    }
    return soil + `<g class="bg-sway" style="--d:${(i % 6) * 0.35}s;transform-origin:${x}px ${y}px">${g}</g>`;
  }
  // چهارباغ زنده: سپیده‌دم، درِ ایوان که باز می‌شود و نور بیرون می‌ریزد، جوی روان، فواره، گلبرگ‌های معلّق و ذره‌های نور
  function gardenSvg(intro) {
    const cypress = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="16" ry="4" fill="#1d4a22" opacity=".28"/><g class="bg-cyp" style="--d:${(k % 5) * 0.7}s"><rect x="-3" y="-8" width="6" height="12" fill="#5a3418"/><path d="M0 -120 C 16 -80 18 -30 10 -6 L -10 -6 C -18 -30 -16 -80 0 -120z" fill="#1f5d3a"/><path d="M0 -120 C 8 -80 9 -30 4 -6 L 0 -6z" fill="#2c7a4b"/><path d="M-6 -70 q6 -6 10 0 M-8 -42 q8 -7 14 0" stroke="#174a2d" stroke-width="2" fill="none" opacity=".6"/></g></g>`;
    let beds = '';
    D.lessons.forEach((les, i) => {
      const [x, y, s] = BEDS[i]; const acts = actsOf(les); const d = lessonDone(les);
      const stage = d === acts.length ? 4 : Math.min(3, Math.round((d / acts.length) * 4));
      beds += `<g class="bg-bedg" style="--i:${i}">${plantSvg(x, y, s, stage, D.flowers[i], i)}</g>`;
    });
    const petals = Array.from({ length: 14 }, (_, k) => `<g transform="translate(${(k * 71 + 40) % 1000} -20)"><g class="bg-petal" style="--d:${-(k * 1.37) % 14}s;--t:${11 + (k % 5) * 1.6}s;--x:${(k % 2 ? 1 : -1) * (40 + (k % 4) * 25)}px"><ellipse rx="5" ry="3.2" fill="${D.flowers[k % 12]}" opacity=".9"/></g></g>`).join('');
    const motes = Array.from({ length: 12 }, (_, k) => `<circle class="bg-mote" cx="${452 + (k * 37) % 96}" cy="${236 - (k * 13) % 30}" r="${k % 3 ? 1.8 : 2.6}" fill="#fff6c8" style="--d:${-(k * 0.83) % 6}s;--t:${5 + (k % 4)}s"/>`).join('');
    const tufts = [[120, 590], [250, 560], [380, 590], [620, 590], [760, 560], [900, 595], [60, 440], [940, 450], [200, 450], [800, 450]].map(([x, y], k) => `<g transform="translate(${x} ${y})"><g class="bg-tuft" style="--d:${-(k * 0.6) % 3}s"><path d="M0 0 q-3 -10 -7 -16 M0 0 q0 -12 1 -19 M0 0 q4 -9 8 -14" stroke="#4c8a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>${k % 3 === 0 ? `<circle cx="9" cy="-4" r="3.2" fill="${D.flowers[(k * 5) % 12]}"/>` : ''}</g>`).join('');
    const cloud = (x, y, s, k) => `<g class="bg-cloud" style="--t:${46 + k * 14}s;--d:${-k * 11}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><ellipse cx="0" cy="6" rx="58" ry="14" fill="#f6efe6"/><ellipse cx="-18" cy="0" rx="28" ry="18"/><ellipse cx="14" cy="-8" rx="30" ry="22"/><ellipse cx="40" cy="2" rx="22" ry="14"/></g></g>`;
    return `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" class="${intro ? 'bg-intro' : ''}">
      <defs>
        <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ef"/><stop offset=".55" stop-color="#cfe9f5"/><stop offset=".8" stop-color="#fde7c2"/><stop offset="1" stop-color="#ffd59e"/></linearGradient>
        <linearGradient id="bgWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd3ee"/><stop offset="1" stop-color="#1b84b8"/></linearGradient>
        <linearGradient id="bgGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6d86f"/><stop offset=".5" stop-color="#7dbb4e"/><stop offset="1" stop-color="#4f8f33"/></linearGradient>
        <radialGradient id="bgSunG"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
        <radialGradient id="bgDoorG" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#fff8d6"/><stop offset=".5" stop-color="#ffd97a"/><stop offset="1" stop-color="#e9a93a"/></radialGradient>
        <radialGradient id="bgHalo"><stop offset="0" stop-color="#fff3c0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient>
        <linearGradient id="bgShine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <pattern id="bgTile" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#1e88a8"/><path d="M9 1 L17 9 L9 17 L1 9z" fill="#2fb3c9"/><circle cx="9" cy="9" r="2.5" fill="#f7d774"/></pattern>
        <pattern id="bgTile2" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#14607a"/><path d="M7 0 L14 7 L7 14 L0 7z" fill="#1e88a8"/><path d="M7 4 L10 7 L7 10 L4 7z" fill="#f7d774"/></pattern>
        <clipPath id="bgStreamClip"><path d="M486 242 L514 242 L560 600 L440 600z"/></clipPath>
      </defs>
      <rect width="1000" height="600" fill="url(#bgSky)"/>
      <g class="bg-dawn"><circle cx="820" cy="96" r="120" fill="url(#bgSunG)"/>
        <g transform="translate(820 96)"><g class="bg-rays">${Array.from({ length: 16 }, (_, k) => `<path d="M0 -58 L5 -92 L-5 -92z" fill="#fff1b8" opacity=".55" transform="rotate(${k * 22.5})"/>`).join('')}</g></g>
        <circle cx="820" cy="96" r="40" fill="#fff6cf" class="bg-sun"/><circle cx="820" cy="96" r="30" fill="#ffe28a"/></g>
      ${cloud(140, 70, 0.9, 0)}${cloud(600, 46, 0.7, 1)}${cloud(330, 120, 0.55, 2)}
      <path d="M0 210 L120 130 L210 190 L330 110 L450 200 L560 120 L690 190 L800 140 L1000 210 V260 H0z" fill="#b3a6d3" opacity=".7"/>
      <path d="M330 110 l22 24 l-12 -4 l-10 10 l-10 -10 l-12 4z M560 120 l20 22 l-10 -3 l-10 9 l-10 -9 l-10 3z" fill="#fff" opacity=".75"/>
      <path d="M0 230 L160 170 L300 220 L420 160 L560 230 L700 175 L860 225 L1000 190 V270 H0z" fill="#8a7bb5" opacity=".6"/>
      <g class="bg-birds"><g class="bg-flap"><path d="M120 80 q8 -8 16 0 q8 -8 16 0" stroke="#4a3b5c" stroke-width="2.5" fill="none"/></g><g class="bg-flap" style="animation-delay:-.2s"><path d="M170 60 q6 -6 12 0 q6 -6 12 0" stroke="#4a3b5c" stroke-width="2" fill="none"/></g><g class="bg-flap" style="animation-delay:-.35s"><path d="M150 100 q5 -5 10 0 q5 -5 10 0" stroke="#4a3b5c" stroke-width="1.8" fill="none"/></g></g>
      <rect x="0" y="236" width="1000" height="364" fill="url(#bgGrass)"/>
      <path d="M0 300 Q250 280 500 300 T1000 296 V600 H0z" fill="#000" opacity=".04"/>
      <rect x="0" y="214" width="1000" height="28" fill="#d9b48a"/><rect x="0" y="210" width="1000" height="6" fill="#b88a5c"/><rect x="0" y="238" width="1000" height="4" fill="#a87a4c" opacity=".5"/>
      ${Array.from({ length: 34 }, (_, k) => `<rect x="${k * 30 + 4}" y="200" width="16" height="12" fill="#d9b48a"/>`).join('')}
      <g class="bg-gate">
        <circle cx="500" cy="205" r="92" fill="url(#bgHalo)" class="bg-halo"/>
        <rect x="422" y="132" width="156" height="110" fill="#e9cfa4"/><rect x="422" y="132" width="156" height="110" fill="url(#bgTile2)" opacity=".18"/>
        <path d="M446 242 V182 Q500 116 554 182 V242z" fill="url(#bgTile)" stroke="#f7d774" stroke-width="4"/>
        <path d="M468 242 V194 Q500 156 532 194 V242z" fill="url(#bgDoorG)"/>
        <g class="bg-door bg-door-r"><path d="M500 242 V164 Q518 168 532 194 V242z" fill="#7a4520" stroke="#4e2a10" stroke-width="2"/><circle cx="506" cy="212" r="2.4" fill="#f7d774"/><path d="M506 236 V200 M520 236 V202" stroke="#5e3416" stroke-width="2"/></g>
        <g class="bg-door bg-door-l"><path d="M500 242 V164 Q482 168 468 194 V242z" fill="#7a4520" stroke="#4e2a10" stroke-width="2"/><circle cx="494" cy="212" r="2.4" fill="#f7d774"/><path d="M494 236 V200 M480 236 V202" stroke="#5e3416" stroke-width="2"/></g>
        <rect x="416" y="124" width="168" height="12" rx="2" fill="#c49a6c"/><rect x="430" y="114" width="140" height="10" rx="2" fill="url(#bgTile2)"/>
        <path d="M486 114 Q500 84 514 114z" fill="#2fb3c9" stroke="#f7d774" stroke-width="2"/><circle cx="500" cy="84" r="4" fill="#f7d774"/>
        <rect x="412" y="132" width="12" height="110" fill="url(#bgTile2)"/><rect x="576" y="132" width="12" height="110" fill="url(#bgTile2)"/>
        ${motes}
      </g>
      <path d="M486 242 L514 242 L560 600 L440 600z" fill="url(#bgWater)"/>
      <g clip-path="url(#bgStreamClip)"><g class="bg-flow">${Array.from({ length: 8 }, (_, k) => `<path d="M${470 + (k % 3) * 18} ${250 + k * 46} q8 -3 16 0" stroke="#e6fbff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}${Array.from({ length: 8 }, (_, k) => `<path d="M${470 + (k % 3) * 18} ${618 + k * 46} q8 -3 16 0" stroke="#e6fbff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}</g>
        <rect x="430" y="240" width="60" height="370" fill="url(#bgShine)" class="bg-glint"/></g>
      <path d="M484 242 L440 600 M516 242 L560 600" stroke="#c9a77a" stroke-width="5"/>
      <path d="M440 430 L560 430 L590 470 L560 510 L440 510 L410 470z" fill="#e9cfa4" stroke="#c9a77a" stroke-width="3"/><path d="M450 438 L550 438 L576 470 L550 502 L450 502 L424 470z" fill="url(#bgWater)"/>
      <g class="bg-jets"><path d="M500 466 Q486 432 470 462" stroke="#e6fbff" stroke-width="3" fill="none" stroke-linecap="round" class="bg-jet"/><path d="M500 466 Q514 432 530 462" stroke="#e6fbff" stroke-width="3" fill="none" stroke-linecap="round" class="bg-jet" style="animation-delay:-.4s"/><path d="M500 466 Q500 422 500 444" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" class="bg-jet" style="animation-delay:-.8s"/></g>
      <circle cx="500" cy="470" r="9" fill="#d8f5ff" class="bg-fountain"/><circle cx="500" cy="470" r="18" fill="none" stroke="#d8f5ff" stroke-width="2" class="bg-ring"/><circle cx="500" cy="470" r="18" fill="none" stroke="#d8f5ff" stroke-width="1.6" class="bg-ring" style="animation-delay:-1.2s"/>
      ${tufts}
      ${cypress(470, 300, 0.55, 0)}${cypress(530, 300, 0.55, 1)}${cypress(452, 400, 0.75, 2)}${cypress(548, 400, 0.75, 3)}${cypress(70, 330, 0.9, 4)}${cypress(930, 330, 0.9, 5)}${cypress(40, 560, 1.15, 6)}${cypress(960, 560, 1.15, 7)}
      ${beds}
      <g class="bg-petals">${petals}</g>
    </svg>`;
  }

  let introShown = false;
  // نگارهٔ کوچک هر سورهٔ تابستان: بروج (آسمان پر از برج و ستاره)، انفطار (آسمان شکافته و ستاره‌های پراکنده)، انشقاق (شفق و ماه)
  function summerArt(i) {
    if (i === 0) return `<svg viewBox="0 0 120 80"><rect width="120" height="80" rx="12" fill="#1b2a5e"/>${[[18, 18], [34, 30], [52, 14], [70, 26], [88, 12], [104, 30], [26, 52], [60, 46], [96, 56]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 3 ? 1.6 : 2.6}" fill="#fff6c8" class="bg-tw" style="--d:${k * 0.4}s"/>`).join('')}<path d="M18 18 L34 30 L52 14 L70 26 L88 12 M26 52 L60 46 L96 56" stroke="#9fb4ff" stroke-width="1" opacity=".6" fill="none"/><path d="M0 68 Q30 60 60 66 T120 64 V80 H0z" fill="#26386f"/></svg>`;
    if (i === 1) return `<svg viewBox="0 0 120 80"><rect width="120" height="80" rx="12" fill="#0b4f5c"/><path d="M60 0 L54 22 L64 34 L56 52 L62 80" stroke="#bff3ff" stroke-width="2.4" fill="none" class="bg-crack"/>${[[22, 20], [36, 44], [90, 18], [98, 48], [80, 64], [28, 66]].map(([x, y], k) => `<path d="M${x} ${y - 4} L${x + 1.2} ${y - 1} L${x + 4} ${y} L${x + 1.2} ${y + 1} L${x} ${y + 4} L${x - 1.2} ${y + 1} L${x - 4} ${y} L${x - 1.2} ${y - 1}z" fill="#fff3b0" class="bg-scatter" style="--d:${k * 0.5}s;--dx:${x < 60 ? -6 : 6}px"/>`).join('')}</svg>`;
    return `<svg viewBox="0 0 120 80"><defs><linearGradient id="bgShafaq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f6b"/><stop offset=".6" stop-color="#c2537a"/><stop offset="1" stop-color="#ffb26b"/></linearGradient></defs><rect width="120" height="80" rx="12" fill="url(#bgShafaq)"/><circle cx="88" cy="24" r="11" fill="#fff6d6" class="bg-moon"/><circle cx="93" cy="20" r="9" fill="#3b3a78" opacity=".9"/><path d="M0 64 Q30 56 60 62 T120 58 V80 H0z" fill="#3a2a4f"/><path d="M14 64 l6 -14 l6 14z M98 60 l5 -10 l5 10z" fill="#2a1f3b"/></svg>`;
  }
  /* نقشهٔ سفر متحرک (HakimTrip): پروانه در چهارباغ */
  function makeTrip() {
    const F = window.BaghTrip;
    if (!F || !window.HakimTrip) return null;
    try {
      return window.HakimTrip.create(F({
        info: (i) => {
          const l = D.lessons[i], t = actsOf(l).length, d = lessonDone(l);
          return { locked: false, seen: d > 0, solved: d, total: t, stars: d >= t ? lessonStars(l) : 0, won: d >= t, title: l.title, topic: 'سورهٔ ' + l.surah + '، ' + (D.rules[l.rule] ? D.rules[l.rule].name : ''), pages: dailyDone('L' + l.n) ? 'خواندن روزانهٔ این درس انجام شده' : '' };
        },
        status: (i, S) => (S.won ? 'باغچه گل داده است!' : fa(S.solved || 0) + ' از ' + fa(S.total) + ' فعالیت درس'),
        open: (i) => openLesson(i),
        tone: (k) => tone(k === 'win' ? 'bloom' : k),
        sound: () => Boolean(profile.sound),
        toast: (m) => HC()?.say?.(m),
        lockedNotice: () => {}
      }));
    } catch (e) {
      return null;
    }
  }
  function renderHome() {
    stopRecite();
    const trip = makeTrip();
    const w = W();
    const nextIdx = nextLessonIdx();
    const units = D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, solved: lessonDone(l), total: actsOf(l).length, locked: false }));
    const done = units.reduce((a, u) => a + u.solved, 0), total = units.reduce((a, u) => a + u.total, 0);
    const p = profile.promise;
    const askPromise = p && !p.resolved && p.date !== today();
    const intro = !introShown; introShown = true;
    const flowers = D.lessons.filter((l) => lessonDone(l) === actsOf(l).length).length;
    const dailyN = D.lessons.filter((l) => dailyDone('L' + l.n)).length, summerN = D.summer.filter((x) => dailyDone(x.id)).length;
    main.innerHTML = `
      <section class="bg-hero${intro ? ' intro' : ''}" aria-labelledby="gardenTitle">
        <div class="bg-garden"><div class="bg-stage">${gardenSvg(intro)}
          ${D.lessons.map((les, i) => { const [x, y] = BEDS[i]; const d = lessonDone(les), t = actsOf(les).length; return `<button type="button" class="bg-bed${i === nextIdx && d < t ? ' next' : ''}${d === t ? ' full' : ''}${dailyDone('L' + les.n) ? ' has-daily' : ''}" style="left:${x / 10}%;top:${(y - 40) / 6}%;--i:${i}" data-open="${i}" aria-label="باغچهٔ درس ${fa(les.n)}: ${esc(les.title)} — ${d === t ? 'گل داده' : fa(d) + ' از ' + fa(t) + ' فعالیت'}${dailyDone('L' + les.n) ? '، خواندن روزانه انجام شده' : ''}"><span>${fa(les.n)}</span></button>`; }).join('')}
          <span class="bg-gate-hakim" data-hk-face="happy" aria-hidden="true"></span></div>
          <span class="bg-garden-tag" aria-hidden="true">🌸 ${fa(flowers)} / ۱۲</span>
        </div>
        <div class="bg-hero-copy card">
          <svg class="bg-shamseh" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><g>${Array.from({ length: 16 }, (_, k) => `<path d="M0 -46 L6 -24 L0 -18 L-6 -24z" fill="${k % 2 ? '#1e88a8' : '#d8a336'}" transform="rotate(${k * 22.5})"/>`).join('')}<circle r="20" fill="none" stroke="#d8a336" stroke-width="2"/><circle r="14" fill="#1e88a8" opacity=".18"/><path d="M0 -12 L3.5 -3.5 L12 0 L3.5 3.5 L0 12 L-3.5 3.5 L-12 0 L-3.5 -3.5z" fill="#d8a336"/></g></svg>
          <p class="bg-bism ar" lang="ar">${esc(BISM.ar)}</p>
          <p class="eyebrow">چهارباغ قرآن — پایهٔ پنجم</p>
          <h2 id="gardenTitle">سلام ${esc(profile.name)}! به <span class="bg-title-hl">باغ آیه‌ها</span> خوش آمدی</h2>
          <p>هر باغچه یک درس از کتاب قرآن پنجم است: آیه‌ها را با تلاوت قاری بشنو و روان بخوان، قاعدهٔ درس را تمرین کن، پیام قرآن را به زندگی‌ات بیاور و با «خواندن روزانه» درس را کامل کن تا باغچه گل بدهد.</p>
          <ul class="bg-hero-meter" aria-label="پیشرفت تو">
            <li><b>${fa(flowers)}<small>/۱۲</small></b><span>باغچهٔ گل‌داده</span></li>
            <li><b>${fa(dailyN)}<small>/۱۲</small></b><span>خواندن روزانه</span></li>
            <li><b>${fa(summerN)}<small>/۳</small></b><span>سورهٔ تابستان</span></li>
          </ul>
          <div class="row bg-hero-btns"><button type="button" class="btn-primary bg-cta" id="goNext">${done ? '🌱 ادامه: درس ' + fa(nextIdx + 1) : '🌱 شروع از درس اول'}</button><button type="button" class="btn-soft" id="goSummer">☀️ قرآن در تابستان</button><button type="button" class="btn-soft" id="goCert">🏆 گواهی‌نامه</button></div>
        </div>
      </section>
      <section class="bg-summer card" id="summerBox" aria-labelledby="sumT">
        <div class="bg-summer-top"><div><p class="eyebrow">درس پایانی کتاب</p><h3 id="sumT">☀️ قرآن در تابستان</h3></div><p class="muted">کتاب می‌گوید این سه سوره را در تابستان و در طول سال بخوان تا روان‌خوانی‌ات بهتر شود. هر آیه را بشنو و بعد خودت بخوان؛ حفظ کردنشان اختیاری است.</p></div>
        <div class="bg-sum-cards">${D.summer.map((x, i) => `<button type="button" class="bg-sum-card${dailyDone(x.id) ? ' done' : ''}" data-summer="${i}" style="--sc:${x.color}"><span class="bg-sum-art" aria-hidden="true">${summerArt(i)}</span><span class="bg-sum-txt"><b>سورهٔ ${esc(x.surah)}</b><small>${fa(x.lines.length)} آیه${dailyDone(x.id) ? ' — ✓ خوانده‌ای' : ''}</small></span></button>`).join('')}</div>
      </section>
      ${askPromise ? `<section class="card bg-promise" aria-labelledby="prTitle"><h3 id="prTitle" style="margin:0 0 6px">🤝 قولِ ${esc(p.date === today() ? 'امروز' : 'قبلی')} تو</h3><p style="margin:0 0 10px">در درس ${fa(p.lesson)} قول دادی: «${esc(p.text)}». به قولت عمل کردی؟</p>
        <div class="row"><button type="button" class="btn-primary" id="prYes">بله، انجامش دادم 🌟</button><button type="button" id="prNo">هنوز نه؛ امروز تلاش می‌کنم</button></div></section>` : ''}
      ${trip ? trip.render() : W() ? W().journey(units, { word: 'درس', nextIdx, done, total, title: 'مسیر ۱۲ درس کتاب' }) : ''}
      <section class="bg-stats">
        <div class="card"><b>🏠 خانه‌های نورانی</b><p>${fa(profile.homes)} بار آیه‌های درس را برای خانواده‌ات خواندی.</p><small class="muted">کتاب می‌گوید: آیه‌های درس را جمله به جمله برای اعضای خانواده بخوان.</small></div>
        <div class="card"><b>⏱️ روان‌خوانی</b><p>${Object.keys(profile.best).length ? 'بهترین زمان‌ها: ' + Object.entries(profile.best).filter(([k]) => k[0] === 'L').slice(-3).map(([k, v]) => 'درس ' + fa(k.slice(1)) + ' ' + fmtSec(v)).join('، ') : 'هنوز زمانی ثبت نشده.'}</p><small class="muted">هر بار که دوباره بخوانی، با زمان قبلی خودت مقایسه می‌شود.</small></div>
        <div class="card"><b>🤝 قول‌های عمل‌شده</b><p>${fa(profile.kept)} قول قرآنی را در زندگی انجام دادی.</p><small class="muted">پیام قرآنی برای عمل کردن است، نه فقط حفظ کردن.</small></div>
        <div class="card"><b>📜 خواندن روزانه</b><p>${fa(dailyN)} درس از ۱۲ درس و ${fa(summerN)} سوره از ۳ سورهٔ تابستان را خواندی.</p><small class="muted">کتاب می‌گوید: هر روز چند آیه از قرآن کامل بخوان.</small></div>
      </section>
      ${W() ? W().certBanner({ done, total, word: 'باغچه', taskWord: 'فعالیت', nextIdx }) : ''}`;
    w?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open],[data-open-lesson]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-open') ?? b.getAttribute('data-open-lesson')))));
    $('goNext').onclick = () => (trip ? trip.goNext() : openLesson(nextIdx));
    $('goCert').onclick = renderCertificate;
    $('goSummer').onclick = () => { const b = $('summerBox'); b.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); b.querySelector('[data-summer]')?.focus({ preventScroll: true }); };
    main.querySelectorAll('[data-summer]').forEach((b) => (b.onclick = () => renderSummer(Number(b.getAttribute('data-summer')))));
    if ($('prYes')) $('prYes').onclick = () => { profile.promise.resolved = true; profile.kept++; profile.xp += 10; save(); tone('bloom'); HC()?.say('آفرین ' + profile.name + '! عمل به پیام قرآن، باغ دلت را سبزتر می‌کند 🌿', 'happy'); renderHome(); };
    if ($('prNo')) $('prNo').onclick = () => { profile.promise.date = today(); save(); HC()?.say('اشکالی ندارد؛ امروز فرصت خوبی است. فردا دوباره از تو می‌پرسم!', 'wise'); renderHome(); };
    if (trip) trip.mount(main);
    main.focus({ preventScroll: true });
  }

  /* ───────── درس ───────── */
  let L = 0, A = 0, stageStartedAt = Date.now();
  /* حرکت حین بازی: پروانه با هر فعالیت کامل‌شدهٔ درس یک باغچه جلو می‌رود */
  window.HakimPlay && HakimPlay.track({
    theme: 'bagh', after: '#main .hw-steps',
    progress: () => {
      if (!document.querySelector('#main .bg-lhead')) return null;
      const les = D.lessons[L], acts = actsOf(les);
      return { done: acts.filter((a) => actDone(les, a)).length, total: acts.length, key: 'L' + les.n };
    }
  });
  function openLesson(i, a) {
    L = Math.max(0, Math.min(D.lessons.length - 1, i));
    const les = D.lessons[L], acts = actsOf(les);
    if (a == null) { const f = acts.findIndex((x) => !actDone(les, x)); a = f < 0 ? 0 : f; }
    A = a; stageStartedAt = Date.now();
    renderAct();
  }
  function head(les) {
    const acts = actsOf(les), w = W();
    const seen = acts.reduce((m, x, i) => (actDone(les, x) ? i + 1 : m), 0);
    const rule = D.rules[les.rule];
    return `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🌳 بازگشت به باغ</button><span class="spacer"></span>
        ${L > 0 ? '<button type="button" id="prevL">→ درس قبل</button>' : ''}${L < D.lessons.length - 1 ? '<button type="button" id="nextL">درس بعد ←</button>' : ''}</div>
      <div class="bg-lhead"><div><p class="eyebrow">درس ${fa(les.n)} از ۱۲ — سورهٔ ${esc(les.surah)}، ${esc(les.ayat)}</p><h2>${esc(les.title)}</h2></div>
        <span class="bg-rule-chip" title="قاعدهٔ روخوانی این درس"><span aria-hidden="true">${rule.icon}</span> ${esc(rule.name)}</span></div>
      ${w ? w.steps(acts.concat(les.daily ? ['daily'] : []).map((x) => ACT[x].icon + ' ' + ACT[x].label), A, Math.max(A, Math.min(acts.length - 1, seen))).replace('data-hw-step="' + acts.length + '" disabled', 'data-hw-step="' + acts.length + '"' + (dailyDone('L' + les.n) ? ' data-daily-done="1"' : '')) : ''}`;
  }
  function bindHead() {
    $('backHome').onclick = renderHome;
    if ($('prevL')) $('prevL').onclick = () => openLesson(L - 1);
    if ($('nextL')) $('nextL').onclick = () => openLesson(L + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => { A = Number(b.getAttribute('data-hw-step')); renderAct(); }));
  }
  function renderAct() {
    stopRec(); stopRecite();
    const les = D.lessons[L], a = actsOf(les)[A] || (les.daily ? 'daily' : actsOf(les)[0]);
    HC()?.taskStart();
    ({ read: renderRead, rule: renderRule, unread: renderUnread, message: renderMessage, story: renderStory, daily: renderDaily })[a](les);
    main.focus({ preventScroll: true });
  }
  function finishAct(les, a, firstTryRatio) {
    const k = actKey(les, a), first = !profile.act[k];
    if (first) { profile.act[k] = 1; profile.xp += 15; if (firstTryRatio != null) profile.firstTry[k] = firstTryRatio; }
    save();
    const acts = actsOf(les);
    const nextBtn = $('actNext');
    if (nextBtn) { nextBtn.hidden = false; nextBtn.focus(); nextBtn.onclick = () => { if (A < acts.length - 1 || les.daily) { A++; renderAct(); } else renderHome(); }; nextBtn.textContent = A < acts.length - 1 ? 'فعالیت بعدی: ' + ACT[acts[A + 1]].label + ' ←' : les.daily ? 'بخش پایانی درس: 📜 خواندن روزانه ←' : '🌳 بازگشت به باغ'; }
    if (first && lessonDone(les) === acts.length) bloom(les);
  }
  function bloom(les) {
    const st = lessonStars(les), acts = actsOf(les);
    tone('bloom');
    HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, stageId: 'L' + les.n, solved: acts.length, total: acts.length, stars: st, guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
    HC()?.stageDone('درس ' + fa(les.n), st === 3);
    const w = W(); if (!w) return;
    const allDone = D.lessons.every((l) => lessonDone(l) === actsOf(l).length);
    const ni = D.lessons.findIndex((l) => lessonDone(l) < actsOf(l).length);
    setTimeout(() => w.celebrate({ song: false, /* بدون موسیقی برای قرآن */
      key: GAME_ID + ':L' + les.n, word: 'باغچه', title: 'درس ' + fa(les.n) + ': ' + les.title, stars: st, badge: 'گل ' + D.rules[les.rule].name, isFinal: allDone,
      text: allDone ? 'همهٔ دوازده باغچهٔ چهارباغ گل داد! گواهی‌نامه‌ات آماده است.' : 'باغچهٔ این درس گل داد 🌸 یادت نرود آیه‌ها را برای خانواده‌ات هم بخوانی.',
      onNext: ni > -1 ? () => openLesson(ni) : null, nextLabel: ni > -1 ? 'باغچهٔ بعدی ←' : '', onMap: renderHome, onCert: renderCertificate, reviewLabel: 'ماندن در همین درس'
    }), 700);
  }
  function report(les, a, qid, q, ans, correct, ok, attempts) {
    HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, questionId: 'L' + les.n + ':' + a + ':' + qid, questionText: q, studentAnswer: ans, correctAnswer: correct, isCorrect: ok, attempts: attempts || 1 });
    HC()?.answer(ok); window.HakimPlay?.answer(ok);
  }

  /* ───────── ضبط صدای خودم (فقط روی همین دستگاه؛ جایی فرستاده نمی‌شود) ───────── */
  const rec = { mr: null, stream: null, chunks: [], url: '' };
  function stopRec() { try { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); } catch { /* */ } try { rec.stream && rec.stream.getTracks().forEach((t) => t.stop()); } catch { /* */ } rec.mr = null; rec.stream = null; }
  function recorderHtml(label) {
    return `<div class="bg-rec"><button type="button" id="recBtn" aria-pressed="false">🎙️ ${esc(label)}</button><span id="recOut" role="status" class="muted"></span></div>`;
  }
  function bindRecorder() {
    const b = $('recBtn'); if (!b) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) { b.disabled = true; $('recOut').textContent = 'ضبط صدا در این مرورگر پشتیبانی نمی‌شود.'; return; }
    b.onclick = async () => {
      if (rec.mr && rec.mr.state === 'recording') { rec.mr.stop(); return; }
      try {
        rec.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec.chunks = []; rec.mr = new MediaRecorder(rec.stream);
        rec.mr.ondataavailable = (e) => e.data.size && rec.chunks.push(e.data);
        rec.mr.onstop = () => {
          try { rec.stream.getTracks().forEach((t) => t.stop()); } catch { /* */ }
          if (rec.url) URL.revokeObjectURL(rec.url);
          rec.url = URL.createObjectURL(new Blob(rec.chunks, { type: rec.mr ? rec.mr.mimeType : 'audio/webm' }));
          b.textContent = '🎙️ ضبط دوباره'; b.setAttribute('aria-pressed', 'false');
          $('recOut').innerHTML = '<audio controls src="' + rec.url + '" aria-label="صدای ضبط‌شدهٔ تو"></audio> <small>به صدای خودت گوش کن؛ کجا روان‌تر می‌توانی بخوانی؟</small>';
        };
        rec.mr.start(); b.textContent = '⏹️ پایان ضبط'; b.setAttribute('aria-pressed', 'true'); $('recOut').textContent = 'در حال ضبط… بلند و شمرده بخوان.';
      } catch { $('recOut').textContent = 'اجازهٔ میکروفون داده نشد؛ می‌توانی بدون ضبط هم بخوانی.'; }
    };
  }

  /* ───────── تلاوت قاری: الگوی شنیداری هر سطر و هر پیام ───────── */
  const RC = D.recite || { reciters: [] };
  const RECITERS = RC.reciters || [];
  // قاری انتخاب‌شده (روی همین دستگاه ذخیره می‌شود)؛ پیش‌فرض: نخستین قاری فهرست
  const reciter = () => RECITERS.find((r) => r.id === profile.reciter) || RECITERS[0] || { id: '', clips: {} };
  const clipSrc = (les, key) => 'quran5-bagh/audio/' + reciter().id + '/L' + String(les.n).padStart(2, '0') + '-' + key + '.mp3';
  const hasClip = (les, key) => { const c = reciter().clips[les.n]; return !!c && (key === 'm' ? c.message != null : c.lines[key] != null); };
  const recite = { a: null, el: null, token: 0 };
  const SAY_IDLE = '🔊 گوش بده', SAY_BUSY = '⏸ توقف';
  function paintRecite(el) {
    main.querySelectorAll('.reciting').forEach((x) => x.classList.remove('reciting'));
    main.querySelectorAll('.bg-say[aria-pressed="true"]').forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.innerHTML = SAY_IDLE + (b.dataset.sr ? ' <span class="sr-only">' + esc(b.dataset.sr) + '</span>' : ''); });
    recite.el = el || null;
    if (!el) return;
    el.classList.add('reciting');
    const b = el.querySelector('.bg-say');
    if (b) { b.setAttribute('aria-pressed', 'true'); b.innerHTML = SAY_BUSY + (b.dataset.sr ? ' <span class="sr-only">' + esc(b.dataset.sr) + '</span>' : ''); }
  }
  function stopRecite() {
    recite.token++;
    if (recite.a) { recite.a.onended = null; recite.a.onerror = null; try { recite.a.pause(); } catch { /* */ } }
    if (recite.el) paintRecite(null);
    HC()?.duckMusic?.(false);
  }
  // یک سطر را پخش می‌کند؛ پایانش را با Promise خبر می‌دهد (true = تا آخر پخش شد)
  function playRecite(src, el) {
    stopRecite();
    const my = ++recite.token;
    if (!recite.a) { recite.a = new Audio(); recite.a.preload = 'auto'; }
    const a = recite.a;
    return new Promise((resolve) => {
      const end = (ok) => { if (my !== recite.token) return resolve(false); a.onended = null; a.onerror = null; paintRecite(null); HC()?.duckMusic?.(false); resolve(ok); };
      a.onended = () => end(true);
      a.onerror = () => { end(false); const f = $('fb'); if (f) { f.className = 'q-feedback show info'; f.textContent = 'صدای تلاوت بارگیری نشد؛ اتصال اینترنت را بررسی کن. (پس از یک بار شنیدن، آفلاین هم پخش می‌شود.)'; } };
      a.src = src;
      try { a.currentTime = 0; } catch { /* */ }
      paintRecite(el);
      HC()?.duckMusic?.(true);
      try { const pr = a.play(); if (pr && pr.catch) pr.catch(() => end(false)); } catch { end(false); }
    });
  }
  const sayBtn = (key, sr) => `<button type="button" class="bg-say" data-say="${key}" data-sr="${esc(sr)}" aria-pressed="false">${SAY_IDLE} <span class="sr-only">${esc(sr)}</span></button>`;
  const reciteCredit = () => `<p class="bg-credit" data-credit>🎧 تلاوت: استاد ${esc(reciter().name || '')}، ${esc(reciter().style || '')} — منبع صوت: ${esc(RC.source || '')}</p>`;
  // انتخاب قاری: دکمه‌های رادیویی؛ با تغییر، پخش جاری قطع و انتخاب ذخیره می‌شود
  const reciterPicker = () => RECITERS.length < 2 ? '' : `<div class="bg-reciters" role="radiogroup" aria-label="انتخاب قاری"><span class="bg-rc-label">🎙️ قاری:</span>${RECITERS.map((r) => `<button type="button" role="radio" class="bg-rc" data-rc="${esc(r.id)}" aria-checked="${r.id === reciter().id}" title="${esc(r.name + ' — ' + r.style)}">${esc(r.short || r.name)}</button>`).join('')}</div>`;
  function bindReciterPicker() {
    const btns = [...main.querySelectorAll('[data-rc]')];
    const paint = () => { btns.forEach((b) => b.setAttribute('aria-checked', String(b.getAttribute('data-rc') === reciter().id))); main.querySelectorAll('[data-credit]').forEach((c) => (c.outerHTML = reciteCredit())); };
    btns.forEach((b, i) => {
      b.onclick = () => {
        const id = b.getAttribute('data-rc'); if (id === reciter().id) return;
        const again = recite.el; stopRecite(); profile.reciter = id; save(); paint();
        tone('tick'); HC()?.say('قاری عوض شد: استاد ' + reciter().name + '. روی «🔊 گوش بده» بزن.', 'happy');
        if (again) again.querySelector('[data-say]')?.click();
      };
      b.onkeydown = (e) => { const d = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const nb = btns[(i + d + btns.length) % btns.length]; nb.focus(); nb.click(); };
      b.tabIndex = b.getAttribute('data-rc') === reciter().id ? 0 : -1;
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRecite(); });

  /* ───────── ۱) روان‌خوانی (و «خواندن روزانه» و «قرآن در تابستان» با همین خواننده) ───────── */
  // شمارهٔ آیه با علامت پایان آیه «۝» و رقم‌های عربی؛ قلم امیری آن را داخل گل آیه می‌نشاند
  const ayahEnd = (n) => n ? ' \u06DD' + String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : '';
  function readerView(o) {
    let cur = 0, t0 = 0;
    const prev = o.timeKey ? profile.best[o.timeKey] : 0;
    const lines = o.lines;
    main.innerHTML = o.headHtml + `
      <section class="card bg-reader${o.cls ? ' ' + o.cls : ''}" aria-labelledby="rdT">
        <h3 id="rdT" style="margin-top:0">${o.title}</h3>
        <p class="muted" style="margin:0 0 10px">${o.intro}</p>
        <div class="bg-listen">
          ${reciterPicker()}
          <button type="button" class="btn-soft" id="rdAll" aria-pressed="false">🎧 گوش دادن به همهٔ آیه‌ها</button>
          <label class="bg-follow"><input type="checkbox" id="rdFollow" ${profile.follow !== false ? 'checked' : ''}> همراه قاری: با رسیدن به هر سطر، صدایش خودکار پخش شود</label>
        </div>
        <div class="row" style="margin-bottom:8px"><button type="button" class="btn-primary" id="rdStart">▶ شروع خواندن (زمان‌سنج)</button><span class="bg-timer" id="rdTime" aria-live="off">${fmtSec(0)}</span>${prev ? `<span class="muted">بهترین زمان قبلی‌ات: ${fmtSec(prev)}</span>` : ''}</div>
        <ol class="bg-lines${o.numbered ? ' numbered' : ''}">${lines.map((r, i) => `<li data-i="${i}"${o.numbered ? ` data-n="${r.n ? fa(r.n) : '﷽'}"${r.n ? '' : ' class="bism"'}` : ''}>${r.ref ? `<span class="bg-lref">سورهٔ ${esc(r.ref)}</span>` : ''}<p class="ar" lang="ar">${esc(r.ar)}${o.numbered ? `<span class="bg-ayno" aria-hidden="true">${ayahEnd(r.n)}</span>` : ''}</p>
          <div class="row"><details><summary>ترجمه</summary><p class="tr">${esc(r.fa)}</p></details><span class="spacer"></span>${o.clip(i) ? sayBtn(i, (r.n ? 'تلاوت آیهٔ ' + fa(r.n) : 'تلاوت سطر ' + fa(i + 1))) : ''}<button type="button" class="bg-did" data-did="${i}" disabled>خواندم ✓</button></div></li>`).join('')}</ol>
        ${reciteCredit()}${o.trCredit ? `<p class="bg-credit">📝 ${esc(o.trCredit)}</p>` : ''}
        ${recorderHtml('صدای خواندنم را ضبط کن')}
        ${o.homeBox ? `<div class="bg-home" id="homeBox" hidden><h4 style="margin:0 0 4px">🏠 خانه‌های نورانی</h4><p style="margin:0 0 8px">آیه‌های این درس را جمله به جمله برای اعضای خانواده‌ات بخوان و به ترجمه‌اش هم دقت کن.</p>
          <button type="button" id="homeDone" aria-pressed="${profile.homeLog[o.homeKey] ? 'true' : 'false'}">${profile.homeLog[o.homeKey] ? '✓ برای خانواده‌ام خواندم' : 'برای خانواده‌ام هم خواندم ✨'}</button></div>` : ''}
        <div class="q-feedback" id="fb" role="status"></div>
        <div class="row" style="margin-top:10px">${o.extraBtns || ''}<span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div>
      </section>`;
    o.bind();
    bindRecorder(); bindReciterPicker();
    const lis = main.querySelectorAll('.bg-lines li');
    let timer = 0;
    let followUsed = false;
    const paint = () => lis.forEach((li, i) => { li.classList.toggle('cur', i === cur && t0 > 0); li.classList.toggle('done', i < cur); const b = li.querySelector('.bg-did'); b.disabled = !(i === cur && t0 > 0); });
    const follow = () => $('rdFollow').checked;
    const sayLine = (i) => o.clip(i) ? playRecite(o.clip(i), lis[i]) : Promise.resolve(false);
    const paintAll = (on) => { const b = $('rdAll'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '⏹ توقف تلاوت' : '🎧 گوش دادن به همهٔ آیه‌ها'; };
    let allOn = false;
    const scrollTo = (li) => li.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
    main.querySelectorAll('.bg-lines [data-say]').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-say'));
      if (allOn) { allOn = false; paintAll(false); }
      if (recite.el === lis[i]) { stopRecite(); return; }
      sayLine(i);
    }));
    $('rdAll').onclick = async () => {
      if (allOn) { allOn = false; paintAll(false); stopRecite(); return; }
      allOn = true; paintAll(true);
      for (let i = 0; i < lis.length && allOn; i++) {
        scrollTo(lis[i]);
        const ok = await sayLine(i);
        if (!ok || !allOn) break;
        await new Promise((r) => setTimeout(r, 450));
      }
      if (allOn) { allOn = false; paintAll(false); HC()?.say('حالا نوبت توست! «شروع خواندن» را بزن و سطر به سطر مثل قاری، شمرده بخوان.', 'happy'); }
    };
    $('rdFollow').onchange = () => { profile.follow = follow(); save(); if (!follow()) stopRecite(); };
    $('rdStart').onclick = () => {
      if (allOn) { allOn = false; paintAll(false); }
      followUsed = follow();
      cur = 0; t0 = performance.now(); paint(); clearInterval(timer);
      if (followUsed) sayLine(0);
      timer = setInterval(() => { if (!document.contains($('rdTime'))) return clearInterval(timer); $('rdTime').textContent = fmtSec((performance.now() - t0) / 1000); }, 250);
      $('rdStart').textContent = '↻ از اول'; scrollTo(lis[0]);
    };
    main.querySelectorAll('[data-did]').forEach((b) => (b.onclick = () => {
      cur++; tone('tick'); paint();
      if (follow()) followUsed = true;
      if (cur < lis.length) { scrollTo(lis[cur]); if (follow()) sayLine(cur); else stopRecite(); return; }
      clearInterval(timer); stopRecite();
      const sec = (performance.now() - t0) / 1000;
      const k = o.timeKey, old = k ? profile.best[k] : 0;
      const el = $('fb'); el.className = 'q-feedback show ok';
      if (followUsed) {
        el.textContent = 'آفرین! همهٔ آیه‌ها را همراه قاری خواندی 🌿 برای ثبت زمان روان‌خوانی‌ات، «همراه قاری» را خاموش کن و یک بار هم خودت تنها بخوان.';
      } else {
        if (k && (!old || sec < old)) profile.best[k] = Math.max(1, Math.round(sec));
        el.textContent = 'آفرین! همهٔ آیه‌ها را در ' + fmtSec(sec) + ' خواندی.' + (old ? (sec < old ? ' از دفعهٔ قبل روان‌تر شدی 🌟' : ' دفعهٔ قبل ' + fmtSec(old) + ' بود؛ با تمرین روان‌تر می‌شوی.') : '');
      }
      if ($('homeBox')) $('homeBox').hidden = false;
      main.querySelector('.bg-reader')?.classList.add('all-done');
      o.finish();
    }));
    if ($('homeDone')) $('homeDone').onclick = () => {
      const k = o.homeKey;
      if (!profile.homeLog[k]) { profile.homeLog[k] = today(); profile.homes++; profile.xp += 10; save(); tone('win'); }
      $('homeDone').textContent = '✓ برای خانواده‌ام خواندم'; $('homeDone').setAttribute('aria-pressed', 'true');
    };
  }
  function renderRead(les) {
    readerView({
      headHtml: head(les), bind: bindHead, lines: les.read, timeKey: 'L' + les.n, homeBox: true, homeKey: 'L' + les.n,
      title: '📖 روان‌خوانی: بشنو، بعد خودت بلند و شمرده بخوان',
      intro: 'کتاب می‌گوید: آیه‌ها را جمله به جمله و با دقت در حرکت‌ها و علامت‌ها بخوان. کنار هر سطر دکمهٔ «🔊 گوش بده» هست تا تلاوت درست همان سطر را بشنوی. هر سطر را که خواندی، روی «خواندم» بزن. ترجمه برای فهم بهتر است و حفظ کردنش لازم نیست.',
      clip: (i) => hasClip(les, i) ? clipSrc(les, i) : null,
      finish: () => {
        HC()?.say(les.n === 1 ? 'قرآن را نیکو و زیبا بخوان؛ آرام، شمرده و با دقت در حرکت‌ها.' : 'خیلی خوب خواندی! حالا آیه‌ها را برای خانواده‌ات هم بخوان؛ خانه‌ات نورانی می‌شود.', 'happy');
        finishAct(les, 'read');
      }
    });
  }

  /* ───────── 📜 خواندن روزانهٔ قرآن (بخش پایانی هر درس کتاب: خواندن از قرآن کامل) ───────── */
  const BISM = { ar: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحیمِ', fa: 'به نام خداوند بخشندهٔ مهربان' };
  const pad2 = (n) => String(n).padStart(2, '0');
  // صدای بسمله همان تلاوت سطر نخست درس ۱ است؛ صدای هر آیه: LNN-dK.mp3 (درس) و SK-i.mp3 (تابستان)
  const setLines = (set) => (set.bism ? [Object.assign({ bism: true }, BISM)] : []).concat(set.lines);
  function setClip(set, key, i) {
    const off = set.bism ? 1 : 0, rc = reciter();
    if (set.bism && i === 0) return hasClip(D.lessons[0], 0) ? clipSrc(D.lessons[0], 0) : null;
    const d = rc.daily && rc.daily[key];
    if (!d || d[i - off] == null) return null;
    return 'quran5-bagh/audio/' + rc.id + '/' + (key[0] === 'S' ? key + '-' + (i - off) : 'L' + pad2(key.slice(1)) + '-d' + (i - off)) + '.mp3';
  }
  const dailyDone = (key) => !!(profile.daily && profile.daily[key]);
  function markDaily(key, label) {
    profile.daily = profile.daily || {};
    const first = !profile.daily[key];
    if (first) { profile.daily[key] = today(); profile.xp += 10; }
    save();
    if (first) { tone('bloom'); HC()?.answer?.(true); window.HakimPlay?.answer(true); }
    HC()?.say('آفرین! ' + label + ' را خواندی 📜 کتاب می‌گوید هر روز کمی از قرآن کامل بخوان تا روان‌تر شوی.', 'happy');
  }
  function renderDaily(les) {
    const set = les.daily, key = 'L' + les.n;
    readerView({
      headHtml: head(les), bind: bindHead, lines: setLines(set), numbered: true, cls: 'bg-daily', timeKey: 'D' + les.n,
      title: '📜 خواندن روزانهٔ قرآن: سورهٔ ' + esc(set.surah) + '، ' + esc(set.ayat),
      intro: 'در پایان هر درس، کتاب از تو می‌خواهد چند آیه را از <b>قرآن کامل</b> بخوانی. اول تلاوت هر آیه را بشنو، بعد خودت آیه به آیه، شمرده و با دقت در حرکت‌ها بخوان. قاعده‌هایی که یاد گرفته‌ای این‌جا هم به کار می‌آیند. ترجمه فقط برای فهم بهتر است.',
      trCredit: D.dailyCredit,
      clip: (i) => setClip(set, key, i),
      extraBtns: dailyDone(key) ? '<span class="bg-daily-ok">✓ خواندن روزانهٔ این درس را انجام داده‌ای</span>' : '',
      finish: () => {
        markDaily(key, 'آیه‌های خواندن روزانهٔ درس ' + fa(les.n));
        const nb = $('actNext');
        nb.hidden = false; nb.focus();
        const ni = L < D.lessons.length - 1 ? L + 1 : -1;
        nb.textContent = ni > -1 ? 'درس بعد: ' + D.lessons[ni].title + ' ←' : '🌳 بازگشت به باغ';
        nb.onclick = () => (ni > -1 ? openLesson(ni) : renderHome());
      }
    });
  }

  /* ───────── ☀️ قرآن در تابستان: سوره‌های بروج، انفطار و انشقاق (درس پایانی کتاب) ───────── */
  function renderSummer(i) {
    stopRec(); stopRecite();
    const set = D.summer[i], key = set.id;
    const headHtml = `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🌳 بازگشت به باغ</button><span class="spacer"></span>
        ${i > 0 ? '<button type="button" id="prevS">→ سورهٔ قبل</button>' : ''}${i < D.summer.length - 1 ? '<button type="button" id="nextS">سورهٔ بعد ←</button>' : ''}</div>
      <div class="bg-lhead bg-summer-head" style="--sc:${set.color}"><div><p class="eyebrow">درس پایانی کتاب — قرآن در تابستان (${fa(i + 1)} از ${fa(D.summer.length)})</p><h2>سورهٔ ${esc(set.surah)}</h2><p class="bg-sh-sub">${esc(set.about)}</p></div>
        <span class="bg-rule-chip" title="تعداد آیه‌ها"><span aria-hidden="true">☀️</span> ${fa(set.lines.length)} آیه</span></div>`;
    readerView({
      headHtml, lines: setLines(set), numbered: true, cls: 'bg-daily', timeKey: key,
      bind: () => {
        $('backHome').onclick = renderHome;
        if ($('prevS')) $('prevS').onclick = () => renderSummer(i - 1);
        if ($('nextS')) $('nextS').onclick = () => renderSummer(i + 1);
      },
      title: '☀️ سورهٔ ' + esc(set.surah) + ': بشنو و آیه به آیه بخوان',
      intro: 'کتاب می‌گوید این بخش فقط برای تابستان نیست؛ در طول سال هم سوره‌ها را بخوان تا روان‌خوانی‌ات بهتر شود و با قرآن انس بگیری. هر آیه را بشنو، بعد خودت بخوان. حفظ کردن این سوره‌ها اختیاری است.',
      trCredit: D.dailyCredit,
      clip: (k) => setClip(set, key, k),
      extraBtns: dailyDone(key) ? '<span class="bg-daily-ok">✓ این سوره را کامل خوانده‌ای</span>' : '',
      finish: () => {
        markDaily(key, 'سورهٔ ' + set.surah);
        const nb = $('actNext');
        nb.hidden = false; nb.focus();
        const ni = i < D.summer.length - 1 ? i + 1 : -1;
        nb.textContent = ni > -1 ? 'سورهٔ بعد: ' + D.summer[ni].surah + ' ←' : '🌳 بازگشت به باغ';
        nb.onclick = () => (ni > -1 ? renderSummer(ni) : renderHome());
      }
    });
    main.focus({ preventScroll: true });
  }

  /* ───────── ۲) قاعدهٔ درس ───────── */
  function ruleCard(les) { const r = D.rules[les.rule]; return `<div class="bg-rulebox"><span class="ic" aria-hidden="true">${r.icon}</span><div><b>${esc(r.name)}</b><p>${arHtml(r.explain)}</p></div></div>`; }
  function renderRule(les) {
    const type = les.rule;
    const items = les.quiz || [];
    let qi = 0, firstOk = 0, tries = 0;
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="rlT"><h3 id="rlT" style="margin-top:0">🎯 قاعدهٔ روخوانی این درس</h3>${ruleCard(les)}
      <div id="qBox"></div><div class="q-feedback" id="fb" role="status"></div>
      <div class="row" style="margin-top:10px"><span class="bg-prog" id="prog"></span><span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div></section>`;
    bindHead();
    const fb = (cls, html) => { const el = $('fb'); el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
    const clearFb = () => { $('fb').className = 'q-feedback'; };
    function done() {
      $('qBox').innerHTML = '<p class="bg-done">🌱 همهٔ تمرین‌های قاعده را انجام دادی!</p>';
      fb('ok', 'آفرین! ' + fa(firstOk) + ' تمرین از ' + fa(items.length) + ' را در همان بار اول درست انجام دادی.');
      finishAct(les, 'rule', firstOk / items.length);
    }
    function next(ok) {
      if (ok) { if (tries === 0) firstOk++; tone('win'); }
      setTimeout(() => { qi++; tries = 0; clearFb(); if (qi >= items.length) done(); else draw(); }, ok ? 1100 : 0);
    }
    function draw() {
      const it = items[qi];
      $('prog').textContent = 'تمرین ' + fa(qi + 1) + ' از ' + fa(items.length) + (it.p ? ' · تمرین کتاب، صفحهٔ ' + it.p : ' · از آیه‌های درس');
      if (type === 'muq') return drawMuq(it);
      if (type === 'madd') return drawMadd(it);
      const isNun = type === 'nun';
      const correct = it.opts[0];
      const opts = shuffle(it.opts);
      $('qBox').innerHTML = isNun
        ? `<p class="muted">این دو کلمه را پشت سر هم چگونه می‌خوانیم؟ ${it.ref ? '<small>(' + esc(it.ref) + ')</small>' : ''}</p><p class="ar bg-big" lang="ar">${esc(it.a)} <span class="bg-gap" aria-hidden="true">+</span> ${esc(it.b)}</p>`
        : `<p class="muted">اگر در پایان این جمله وقف کنیم (بایستیم)، کلمهٔ آخر چگونه خوانده می‌شود؟ ${it.ref ? '<small>(' + esc(it.ref) + ')</small>' : ''}</p><p class="ar bg-big" lang="ar">${esc(it.ar)} <mark class="bg-stopw">${esc(it.w)}</mark> <span class="bg-stop" aria-label="علامت وقف">🛑</span></p>`;
      $('qBox').innerHTML += `<div class="bg-opts" role="group" aria-label="گزینه‌ها">${opts.map((o) => `<button type="button" class="ar" lang="ar" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      $('qBox').querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const o = b.getAttribute('data-o'), ok = o === correct;
        report(les, 'rule', qi, isNun ? it.a + ' ' + it.b : it.ar + ' ' + it.w + ' (وقف)', o, correct, ok, tries + 1);
        if (ok) {
          b.classList.add('ok'); $('qBox').querySelectorAll('[data-o]').forEach((x) => (x.disabled = true));
          fb('ok', isNun ? 'درست! تنوین با «نِ» کوچک به حرف بعدی وصل شد: <span class="ar" lang="ar">' + esc(correct) + '</span>' : 'درست! هنگام وقف می‌خوانیم: <span class="ar" lang="ar">' + esc(correct) + '</span>');
          next(true);
        } else {
          tries++; b.classList.add('bad'); b.disabled = true; tone('err');
          fb('err', arHtml(D.rules[type].explain));
        }
      }));
    }
    function drawMuq(it) {
      const pool = ['اَلِف', 'لام', 'میم', 'را', 'طا', 'سین', 'حا', 'عَین', 'قاف', 'نون', 'کاف', 'ها', 'یا', 'صاد'];
      const extra = shuffle(pool.filter((x) => !it.names.includes(x))).slice(0, 3);
      const tiles = shuffle(it.names.concat(extra));
      const built = [];
      $('qBox').innerHTML = `<p class="muted">این حروف مقطّعه را با نام حرف‌ها و به ترتیب بساز (از راست به چپ). <small>(${esc(it.ref)})</small></p>
        <p class="ar bg-big bg-muq" lang="ar">${esc(it.ar)}</p>
        <div class="bg-slots" aria-live="polite">${it.names.map((_, i) => `<span class="bg-slot" data-s="${i}">${fa(i + 1)}</span>`).join('')}</div>
        <div class="bg-tiles">${tiles.map((t, i) => `<button type="button" data-t="${i}">${esc(t)}</button>`).join('')}</div>
        <div class="row"><button type="button" id="muqUndo">↶ برگرداندن</button></div>`;
      const paint = () => $('qBox').querySelectorAll('.bg-slot').forEach((s, i) => { s.textContent = built[i] ? built[i].t : fa(i + 1); s.classList.toggle('on', !!built[i]); });
      $('qBox').querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => {
        if (built.length >= it.names.length) return;
        built.push({ t: tiles[Number(b.getAttribute('data-t'))], b }); b.disabled = true; tone('tick'); paint();
        if (built.length === it.names.length) {
          const ans = built.map((x) => x.t), ok = ans.join('|') === it.names.join('|');
          report(les, 'rule', qi, 'خواندن ' + it.ar, ans.join('، '), it.names.join('، '), ok, tries + 1);
          if (ok) { fb('ok', 'درست! «' + esc(it.ar) + '» خوانده می‌شود: ' + esc(it.names.join('، '))); $('qBox').querySelectorAll('[data-t]').forEach((x) => (x.disabled = true)); next(true); }
          else { tries++; tone('err'); fb('err', 'هنوز درست نیست. حروف را از راست به چپ نگاه کن و نام هر حرف را بگو.'); setTimeout(() => { built.splice(0).forEach((x) => (x.b.disabled = false)); paint(); }, 900); }
        }
      }));
      $('muqUndo').onclick = () => { const x = built.pop(); if (x) { x.b.disabled = false; paint(); } };
    }
    function drawMadd(it) {
      $('qBox').innerHTML = `<p class="muted">کلمه را بلند بخوان و هم‌زمان دکمه را <b>نگه دار</b>؛ هر جا صدایت تمام شد، رها کن. اگر علامت مدّ «ـٓ» دارد، صدا را بیشتر بکش!</p>
        <p class="ar bg-big" lang="ar">${esc(it.w)}${it.ref ? ' <small class="bg-qref">(' + esc(it.ref) + ')</small>' : ''}</p>
        <div class="bg-meter" aria-hidden="true"><span class="z1">کشش معمولی</span><span class="z2">کشش مدّ</span><i id="mFill"></i></div>
        <button type="button" class="btn-primary bg-hold" id="hold">🎵 نگه دار و بخوان</button>`;
      const btn = $('hold'), fill = $('mFill'); let t0 = 0, raf = 0;
      const MAX = 3.2;
      const tick = () => { const s = (performance.now() - t0) / 1000; fill.style.width = Math.min(100, (s / MAX) * 100) + '%'; raf = requestAnimationFrame(tick); };
      const down = (e) => { if (t0) return; if (e && e.preventDefault) e.preventDefault(); t0 = performance.now(); btn.classList.add('on'); tick(); };
      const up = () => {
        if (!t0) return; cancelAnimationFrame(raf); btn.classList.remove('on');
        const s = (performance.now() - t0) / 1000; t0 = 0;
        if (s < 0.3) { fb('info', 'دکمه را نگه دار و هم‌زمان کلمه را بخوان.'); fill.style.width = '0'; return; }
        const long = s >= 1.5, ok = it.madd ? long : s < 1.5;
        report(les, 'rule', qi, 'کشش ' + it.w, (Math.round(s * 10) / 10) + ' ثانیه', it.madd ? 'کشش مدّ (بلند)' : 'کشش معمولی', ok, tries + 1);
        if (ok) { fb('ok', it.madd ? 'آفرین! صدای دارای مدّ را خوب کشیدی (' + fa(s.toFixed(1)) + ' ثانیه).' : 'درست! این کلمه مدّ ندارد و کشش معمولی کافی است.'); btn.disabled = true; next(true); }
        else { tries++; tone('err'); fb('err', it.madd ? 'این کلمه علامت مدّ دارد؛ صدای کشیده را بیشتر بکش (حدود دو تا سه برابر).' : 'این کلمه علامت مدّ ندارد؛ کشش معمولی کافی است، بیش از اندازه نکش.'); fill.style.width = '0'; }
      };
      btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
      btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
      btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
      btn.addEventListener('click', (e) => e.preventDefault());
    }
    draw();
  }

  /* ───────── ۳) حروف ناخوانا و فلش‌ها (تمرین جلسهٔ چهارم کتاب) ───────── */
  const MARK = /[\u064B-\u065F\u0670\u06D6-\u06ED]/;
  function parseUnread(src) {
    const out = []; let mode = 0, gid = -1, lastWasUnread = false; const groups = [];
    for (const ch of src) {
      if (ch === '{' || ch === '[') { mode = ch === '{' ? 1 : 2; continue; }
      if (ch === '}' || ch === ']') { mode = 0; continue; }
      if (ch === ' ') { out.push({ sp: true }); continue; }
      if (MARK.test(ch) && out.length && !out[out.length - 1].sp) { out[out.length - 1].c += ch; continue; }
      const cl = { c: ch, u: mode > 0 };
      if (cl.u) {
        if (!lastWasUnread) { gid = groups.length; groups.push({ arrow: false, members: [] }); }
        cl.g = gid; groups[gid].members.push(out.length); if (mode === 1) groups[gid].arrow = true; lastWasUnread = true;
      } else lastWasUnread = false;
      out.push(cl);
    }
    groups.forEach((g) => {
      const a = g.members[0], b = g.members[g.members.length - 1];
      for (let i = a - 1; i >= 0; i--) if (!out[i].sp) { g.prev = i; break; }
      for (let i = b + 1; i < out.length; i++) if (!out[i].sp) { g.next = i; break; }
      if (g.prev == null || g.next == null) g.arrow = false;
    });
    return { cl: out, groups };
  }
  function renderUnread(les) {
    const items = les.items;
    let qi = 0, firstOk = 0, mistakes = 0;
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="unT"><h3 id="unT" style="margin-top:0">🔍 حروف ناخوانا و فلش‌ها</h3>
      <div class="bg-rulebox"><span class="ic" aria-hidden="true">🔍</span><div><b>تمرین کتاب</b><p>${arHtml(D.rules.unread.explain)}</p></div></div>
      <ol class="bg-steps" aria-label="مرحله‌ها"><li id="unS1" class="on">پیدا کردن حروف ناخوانا</li><li id="unS2">کشیدن فلش</li></ol>
      <p class="muted" id="unHint" style="margin:6px 0">۱) روی حرف‌های ناخوانا بزن. ۲) سپس حرکتِ پیش از آن‌ها را با فلش به ساکن یا تشدیدِ بعدی وصل کن.</p>
      <div class="bg-unwrap"><p class="ar bg-big bg-un" lang="ar" id="unText"></p><svg class="bg-arrows" id="unSvg" aria-hidden="true"></svg></div>
      <p class="bg-zoomcap" id="unCap"><span aria-hidden="true">🔎</span> ذره‌بین حروف: هر حرفِ جمله در یک خانهٔ بزرگ است؛ روی خانهٔ حرف بزن.</p>
      <div class="bg-tilebox" id="unTiles" role="group" aria-labelledby="unCap"></div>
      <div class="q-feedback" id="fb" role="status"></div>
      <div class="row" style="margin-top:10px"><span class="bg-prog" id="prog"></span><span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div></section>`;
    bindHead();
    const fb = (cls, html) => { const el = $('fb'); el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
    let arrows = [];
    const both = (k) => main.querySelectorAll('[data-k="' + k + '"]');
    const mark = (k, cls, on = true) => both(k).forEach((e) => e.classList.toggle(cls, on));
    function drawArrows() {
      const svg = $('unSvg'), wrap = svg && svg.parentNode; if (!svg) return;
      const r0 = wrap.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + r0.width + ' ' + r0.height); svg.style.width = r0.width + 'px'; svg.style.height = r0.height + 'px';
      svg.innerHTML = '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#1d6fa5"/></marker></defs>' +
        arrows.map(([a, b]) => {
          const ea = $('unText').querySelector('[data-k="' + a + '"]'), eb = $('unText').querySelector('[data-k="' + b + '"]'); if (!ea || !eb) return '';
          const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect();
          const x1 = ra.left + ra.width / 2 - r0.left, x2 = rb.left + rb.width / 2 - r0.left, y = Math.min(ra.top, rb.top) - r0.top + 6;
          const top = y - Math.max(30, Math.abs(x2 - x1) * 0.4);
          return `<path d="M${x1} ${y} Q ${(x1 + x2) / 2} ${top} ${x2} ${y}" stroke="#1d6fa5" stroke-width="3.5" fill="none" marker-end="url(#ah)" class="bg-arc"/>`;
        }).join('');
    }
    window.addEventListener('resize', drawArrows);
    /* شکلِ چسبیدهٔ هر حرف را با کشیده (ـ) نگه می‌داریم تا خانهٔ جدا، همان شکلی را نشان دهد که حرف در کلمه دارد (ـبـ، بـ، ـب). */
    const ZWJ = '\u0640', RJ = 'اأإآٱدذرزژوؤةۀ';
    const isJoin = (c) => !!c && !c.sp && /[\u0620-\u064A\u066E-\u06D3]/.test(c.c[0]) && c.c[0] !== 'ء';
    const isDual = (c) => isJoin(c) && !RJ.includes(c.c[0]);
    function reasonFor(P, k) {
      const c = P.cl[k];
      if (/[\u064B-\u0652\u0670\u0653\u06E4]/.test(c.c.slice(1))) return 'حرکت، ساکن، تشدید یا علامت دارد';
      const w = P.words[P.wordOf[k]];
      if (les.rule === 'muq' && P.wordOf[k] === 0 && w.every((i) => !/[\u064B-\u0652]/.test(P.cl[i].c))) return 'نامِ یکی از حروف مقطّعه است و جدا جدا خوانده می‌شود';
      if ('اوی'.includes(c.c[0])) return 'صدای کشیده است (مثل «ـا»، «ـو»، «ـی»)';
      return 'با صدای کشیدهٔ بعد از خودش خوانده می‌شود';
    }
    function draw() {
      const it = items[qi];
      $('prog').textContent = 'جمله ' + fa(qi + 1) + ' از ' + fa(items.length) + (it.ref ? ' — ' + it.ref : '') + (it.p ? ' · تمرین کتاب، صفحهٔ ' + it.p : ' · از آیه‌های درس');
      const P = parseUnread(it.u); arrows = [];
      P.words = []; P.wordOf = {};
      P.cl.forEach((c, i) => { if (c.sp) { if (P.words.length && P.words[P.words.length - 1].length) P.words.push([]); return; } if (!P.words.length) P.words.push([]); P.words[P.words.length - 1].push(i); P.wordOf[i] = P.words.length - 1; });
      P.words = P.words.filter((w) => w.length);
      P.words.forEach((w, wi) => w.forEach((i) => (P.wordOf[i] = wi)));
      let phase = 1, found = 0, gi = 0, tries = 0, stepErr = 0;
      const unreadCount = P.cl.filter((c) => c.u).length;
      const arrowGroups = P.groups.filter((g) => g.arrow);
      $('unText').innerHTML = P.cl.map((c, i) => c.sp ? ' ' : `<span class="bg-l" data-k="${i}" data-w="${P.wordOf[i]}">${esc(c.c)}</span>`).join('');
      $('unTiles').innerHTML = P.words.map((w, wi) => `<div class="bg-word" data-w="${wi}">` + w.map((i, j) => {
        const c = P.cl[i], pv = j > 0 ? P.cl[w[j - 1]] : null, nx = j < w.length - 1 ? P.cl[w[j + 1]] : null;
        const shape = (isDual(pv) && isJoin(c) ? ZWJ : '') + c.c + (isDual(c) && isJoin(nx) ? ZWJ : '');
        return `<button type="button" class="bg-lt" data-k="${i}" aria-label="حرف ${esc(c.c[0])}${c.c.length > 1 ? ' با علامت' : ' بی‌علامت'}، کلمهٔ ${fa(wi + 1)}"><span class="ar" lang="ar">${esc(shape)}</span></button>`;
      }).join('') + '</div>').join('');
      $('unS1').className = 'on'; $('unS2').className = '';
      $('unHint').innerHTML = '۱) روی <b>' + fa(unreadCount) + '</b> حرف ناخوانای این جمله بزن (در ذره‌بین پایین).';
      drawArrows();
      const setPulse = () => {
        main.querySelectorAll('.pulse').forEach((x) => x.classList.remove('pulse'));
        if (phase === 2 && arrowGroups[gi]) mark(arrowGroups[gi].prev, 'pulse');
      };
      const hintWord = () => {
        main.querySelectorAll('.bg-word.hint').forEach((x) => x.classList.remove('hint'));
        if (stepErr < 2) return;
        let k = null;
        if (phase === 1) { const t = P.cl.findIndex((c, i) => c.u && !$('unTiles').querySelector('[data-k="' + i + '"]').classList.contains('found')); if (t >= 0) k = t; }
        else if (phase === 2 && arrowGroups[gi]) k = arrowGroups[gi].next;
        if (k != null) { const wEl = $('unTiles').querySelector('.bg-word[data-w="' + P.wordOf[k] + '"]'); wEl && wEl.classList.add('hint'); }
      };
      function enterPhase2() {
        if (!arrowGroups.length) return finishItem();
        phase = 2; gi = 0; stepErr = 0; setPulse(); hintWord();
        $('unS1').className = 'done'; $('unS2').className = 'on';
        $('unHint').innerHTML = '۲) حرفِ <b class="bg-from-ic">چشمک‌زن</b> حرکت دارد. فلش را از آن به <b>اولین حرفِ ساکن یا مشدّد</b> بعد از حروف ناخوانا بکش: روی همان حرف بزن.';
      }
      function finishItem() {
        phase = 3; setPulse(); tone('win'); hintWord();
        $('unS1').className = 'done'; $('unS2').className = arrowGroups.length ? 'done' : 'skip';
        main.querySelectorAll('.bg-lt').forEach((b) => (b.disabled = true));
        if (tries === 0) firstOk++;
        report(les, 'unread', qi, 'حروف ناخوانا: ' + it.u.replace(/[{}[\]]/g, ''), tries ? 'با ' + tries + ' خطا' : 'بی‌خطا', 'همهٔ حروف ناخوانا و فلش‌ها', tries === 0, tries + 1);
        fb('ok', arrowGroups.length ? 'آفرین! این جمله را این‌طور می‌خوانیم: پس از حرکت، مستقیم به ساکن یا تشدید بعدی می‌رویم.' : 'آفرین! این جمله فلش ندارد، چون بعد از این حروف ناخوانا ساکن یا تشدیدی نیامده است.');
        setTimeout(() => { qi++; $('fb').className = 'q-feedback'; if (qi >= items.length) allDone(); else draw(); }, 1500);
      }
      const wrong = (k, msg) => {
        tries++; mistakes++; stepErr++; tone('err');
        both(k).forEach((e) => { e.classList.add('shake'); setTimeout(() => e.classList.remove('shake'), 500); });
        fb('err', msg + (stepErr >= 2 ? ' <b>کلمه‌ای که دورش رنگی شده را نگاه کن.</b>' : ''));
        hintWord();
      };
      function act(k) {
        const c = P.cl[k];
        if (phase === 1) {
          if (c.u && !$('unTiles').querySelector('[data-k="' + k + '"]').classList.contains('found')) {
            mark(k, 'found'); found++; stepErr = 0; hintWord(); tone('tick');
            if (found === unreadCount) { fb('info', 'همهٔ حروف ناخوانا را پیدا کردی!'); enterPhase2(); }
            else fb('info', 'درست! ' + fa(unreadCount - found) + ' حرف ناخوانای دیگر مانده است.');
          } else if (!c.u) wrong(k, 'این حرف خوانده می‌شود؛ چون ' + reasonFor(P, k) + '. دنبال حرفی بگرد که هیچ علامتی ندارد و صدای کشیده هم نیست.');
        } else if (phase === 2) {
          const g = arrowGroups[gi];
          if (k === g.next) {
            arrows.push([g.prev, g.next]); mark(g.prev, 'from'); mark(g.next, 'to'); drawArrows(); tone('tick'); gi++; stepErr = 0; hintWord();
            if (gi >= arrowGroups.length) finishItem(); else { setPulse(); fb('info', 'فلش کشیده شد! حالا فلش بعدی.'); }
          } else if (k === g.prev) fb('info', 'فلش از همین حرفِ چشمک‌زن شروع می‌شود؛ حالا حرفِ مقصد را بزن.');
          else wrong(k, c.u ? 'این حرف ناخواناست؛ فلش از روی حروف ناخوانا می‌پرد و به حرفِ ساکن یا مشدّدِ بعد از آن‌ها می‌رسد.' : 'فلش باید به اولین حرفِ دارای ساکن یا تشدید، بعد از حروف ناخوانا برسد.');
        }
      }
      const tiles = [...$('unTiles').querySelectorAll('.bg-lt')];
      tiles.forEach((el, ti) => {
        el.onclick = () => act(Number(el.getAttribute('data-k')));
        el.onkeydown = (e) => {
          const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : e.key === 'Home' ? -ti : e.key === 'End' ? tiles.length - 1 - ti : 0;
          if (!step) return; e.preventDefault(); const t = tiles[Math.max(0, Math.min(tiles.length - 1, ti + step))]; t && t.focus();
        };
      });
      /* زدن روی جملهٔ بزرگ بالا: کلمه در ذره‌بین پیدا و برجسته می‌شود (انتخاب دقیق در خانه‌های بزرگ انجام می‌شود). */
      $('unText').onclick = (e) => {
        const s = e.target.closest('[data-w]'); if (!s) return;
        const wEl = $('unTiles').querySelector('.bg-word[data-w="' + s.getAttribute('data-w') + '"]'); if (!wEl) return;
        wEl.classList.remove('peek'); void wEl.offsetWidth; wEl.classList.add('peek');
        wEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        const first = wEl.querySelector('.bg-lt:not(:disabled)'); first && first.focus({ preventScroll: true });
      };
    }
    function allDone() {
      window.removeEventListener('resize', drawArrows);
      $('unText').innerHTML = '<span style="font-family:inherit">🌿</span>'; $('unSvg').innerHTML = ''; $('unTiles').innerHTML = '';
      $('unHint').textContent = 'همهٔ جمله‌ها انجام شد.';
      fb('ok', 'عالی! ' + fa(firstOk) + ' جمله از ' + fa(items.length) + ' را بی‌خطا انجام دادی.');
      finishAct(les, 'unread', firstOk / items.length);
    }
    draw();
  }

  /* ───────── ۴) پیام قرآنی در زندگی من ───────── */
  function renderMessage(les) {
    const m = les.message;
    const cards = shuffle(m.life.map((x, i) => Object.assign({ i }, x)));
    const answered = {};
    let wrong = 0;
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="msT">
      <h3 id="msT" style="margin-top:0">💡 پیام قرآنی</h3>
      <div class="bg-msg" id="msgBox"><p class="ar bg-big" lang="ar">${esc(m.ar)}</p><p class="bg-msg-fa">${esc(m.fa)}</p><div class="row bg-msg-foot"><small class="muted">سورهٔ ${esc(m.ref)}</small>${hasClip(les, 'm') ? '<span class="spacer"></span>' + sayBtn('m', 'تلاوت پیام قرآنی') : ''}</div></div>
      ${hasClip(les, 'm') ? reciterPicker() + reciteCredit() : ''}
      <h4 style="margin:14px 0 4px">🌿 این پیام در زندگی من</h4>
      <p class="muted" style="margin:0 0 8px">کدام کار با پیام این آیه هماهنگ است؟ برای هر کارت یکی را انتخاب کن.</p>
      <div class="bg-life">${cards.map((c) => `<div class="bg-lcard" data-c="${c.i}"><p>${esc(c.t)}</p><div class="row"><button type="button" data-v="1" aria-label="هماهنگ با پیام: ${esc(c.t)}">🌸 هماهنگ</button><button type="button" data-v="0" aria-label="ناهماهنگ با پیام: ${esc(c.t)}">🥀 ناهماهنگ</button></div></div>`).join('')}</div>
      <div id="afterLife" hidden>
        <h4 style="margin:14px 0 4px">🤝 قول امروز من</h4>
        <p class="muted" style="margin:0 0 8px">یکی از کارهای خوب بالا را انتخاب کن یا خودت بنویس؛ دفعهٔ بعد که به باغ بیایی، حکیم از تو می‌پرسد انجامش دادی یا نه.</p>
        <div class="bg-promises">${m.life.filter((x) => x.ok).map((x, i) => `<button type="button" data-p="${i}">${esc(x.t)}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><label for="ownP" class="muted">قول خودم:</label><input id="ownP" maxlength="90" placeholder="مثلاً: امروز به مادرم در چیدن سفره کمک می‌کنم"><button type="button" id="ownPBtn">ثبت قول</button></div>
        <div class="bg-talk">🗣️ <b>گفت‌وگو کن:</b> دربارهٔ این پیام و حدیث زیر با دوستان یا خانواده‌ات گفت‌وگو کن: این پیام چه کمکی به زندگی ما می‌کند؟</div>
        <div class="bg-drop"><b>قطره اما دریا</b> — ${esc(les.hadith.who)}: «${esc(les.hadith.text)}»</div>
        <details class="bg-mem"><summary>🧠 دوست دارم این پیام را حفظ کنم (اختیاری)</summary>
          <p class="muted">حفظ پیام قرآنی به انتخاب خودت است و امتیازی ندارد. هر بار یک کلمه پوشانده می‌شود؛ از حفظ بخوان و بعد کلمه را نشان بده.</p>
          <p class="ar bg-big" lang="ar" id="memText">${m.ar.split(' ').map((w, i) => `<span class="bg-mw" data-w="${i}">${esc(w)}</span>`).join(' ')}</p>
          <div class="row"><button type="button" id="memHide">یک کلمهٔ دیگر را بپوشان</button><button type="button" id="memShow">همه را نشان بده</button></div></details>
      </div>
      <div class="q-feedback" id="fb" role="status"></div>
      <div class="row" style="margin-top:10px"><span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div></section>`;
    bindHead();
    bindReciterPicker();
    if ($('msgBox').querySelector('[data-say]')) $('msgBox').querySelector('[data-say]').onclick = () => { if (recite.el === $('msgBox')) stopRecite(); else playRecite(clipSrc(les, 'm'), $('msgBox')); };
    const fb = (cls, html) => { const el = $('fb'); el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
    main.querySelectorAll('.bg-lcard').forEach((card) => card.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => {
      const c = m.life[Number(card.getAttribute('data-c'))], v = b.getAttribute('data-v') === '1', ok = v === c.ok;
      report(les, 'message', card.getAttribute('data-c'), 'پیام «' + m.fa + '» — ' + c.t, v ? 'هماهنگ' : 'ناهماهنگ', c.ok ? 'هماهنگ' : 'ناهماهنگ', ok);
      if (ok) {
        answered[card.getAttribute('data-c')] = 1; card.classList.add(c.ok ? 'good' : 'badc'); card.querySelectorAll('button').forEach((x) => (x.disabled = true)); tone('tick');
        if (Object.keys(answered).length === m.life.length) { $('afterLife').hidden = false; fb('ok', 'آفرین! حالا یک قول کوچک برای امروز انتخاب کن.'); }
      } else { wrong++; tone('err'); card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 500); fb('err', 'دوباره به معنای آیه فکر کن: «' + esc(m.fa) + '»'); }
    })));
    const setPromise = (text) => {
      profile.promise = { text, lesson: les.n, date: today(), resolved: false }; save();
      fb('ok', 'قولت ثبت شد: «' + esc(text) + '». به آن عمل کن؛ دفعهٔ بعد حکیم از تو می‌پرسد 🤝');
      HC()?.say('قول قرآنی‌ات را فراموش نکن! پیام قرآن برای عمل کردن است.', 'happy');
      finishAct(les, 'message', wrong === 0 ? 1 : 0.6);
    };
    main.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => setPromise(b.textContent)));
    $('ownPBtn').onclick = () => { const t = $('ownP').value.trim(); if (t.length < 4) { fb('info', 'قولت را کامل‌تر بنویس.'); return; } setPromise(t); };
    let hidden = [];
    $('memHide').onclick = () => { const ws = [...main.querySelectorAll('.bg-mw')].filter((x) => !x.classList.contains('hid')); if (!ws.length) return; const x = ws[Math.floor(Math.random() * ws.length)]; x.classList.add('hid'); hidden.push(x); };
    $('memShow').onclick = () => { hidden.forEach((x) => x.classList.remove('hid')); hidden = []; };
  }

  /* ───────── ۴ب) قصهٔ آیه‌ها: چیدن تصویرها و بازگویی ───────── */
  function renderStory(les) {
    const s = les.story;
    const order = shuffle(s.scenes.map((x, i) => i));
    const placed = [];
    let tries = 0;
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="stT">
      <h3 id="stT" style="margin-top:0">📚 قصهٔ آیه‌ها: «${esc(s.title)}»</h3>
      <p class="muted" style="margin:0 0 6px">${esc(s.ref)} — کتاب می‌گوید: قصه را به کمک تصویرها برای دیگران تعریف کن. اول تصویرها را به ترتیب درست بچین.</p>
      <p class="ar bg-big" lang="ar" style="text-align:center">«${esc(s.verse)}»</p>
      <ol class="bg-timeline" aria-label="ترتیب قصه">${s.scenes.map((_, i) => `<li class="bg-tslot" data-slot="${i}"><span>${fa(i + 1)}</span></li>`).join('')}</ol>
      <div class="bg-scenes">${order.map((i) => `<button type="button" class="bg-scene" data-sc="${i}" style="--sky:${s.scenes[i].sky}"><span class="ic" aria-hidden="true">${s.scenes[i].icon}</span><span class="tx">${esc(s.scenes[i].t)}</span></button>`).join('')}</div>
      <div class="row"><button type="button" id="stUndo">↶ برگرداندن</button></div>
      <div id="retell" hidden>
        <h4 style="margin:14px 0 4px">🗣️ حالا قصه را تعریف کن</h4>
        <p class="muted" style="margin:0 0 8px">با نگاه به تصویرها، قصه را با زبان خودت برای خانواده یا دوستانت تعریف کن. اگر دوست داری، صدایت را ضبط کن و گوش بده.</p>
        ${recorderHtml('قصه‌گویی‌ام را ضبط کن')}
        <div class="bg-drop"><b>قطره اما دریا</b> — ${esc(les.hadith.who)}: «${esc(les.hadith.text)}»</div>
        <button type="button" class="btn-primary" id="toldBtn" style="margin-top:10px">قصه را تعریف کردم ✓</button>
      </div>
      <div class="q-feedback" id="fb" role="status"></div>
      <div class="row" style="margin-top:10px"><span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div></section>`;
    bindHead(); bindRecorder();
    const fb = (cls, html) => { const el = $('fb'); el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
    const slots = main.querySelectorAll('.bg-tslot');
    const paint = () => slots.forEach((sl, i) => { const p = placed[i]; sl.innerHTML = p == null ? '<span>' + fa(i + 1) + '</span>' : '<span class="ic" aria-hidden="true">' + s.scenes[p].icon + '</span><small>' + fa(i + 1) + '</small>'; sl.classList.toggle('on', p != null); });
    main.querySelectorAll('[data-sc]').forEach((b) => (b.onclick = () => {
      if (placed.length >= s.scenes.length) return;
      placed.push(Number(b.getAttribute('data-sc'))); b.disabled = true; b.classList.add('used'); tone('tick'); paint();
      if (placed.length === s.scenes.length) {
        const ok = placed.every((v, i) => v === i);
        report(les, 'story', 'order', 'ترتیب قصهٔ ' + s.title, placed.map((x) => x + 1).join('-'), s.scenes.map((_, i) => i + 1).join('-'), ok, tries + 1);
        if (ok) {
          tone('win'); fb('ok', 'آفرین! تصویرها را درست چیدی. حالا قصه را تعریف کن.'); $('retell').hidden = false;
          main.querySelectorAll('.bg-scene').forEach((x) => x.classList.add('ordered'));
          const box = main.querySelector('.bg-scenes'); placed.forEach((i) => box.appendChild(main.querySelector('[data-sc="' + i + '"]')));
        } else {
          tries++; tone('err');
          const firstBad = placed.findIndex((v, i) => v !== i);
          fb('err', 'ترتیب از تصویر ' + fa(firstBad + 1) + ' به بعد درست نیست؛ دوباره متن تصویرها را بخوان و فکر کن چه اتفاقی اول افتاد.');
          setTimeout(() => { placed.splice(firstBad).forEach((i) => { const x = main.querySelector('[data-sc="' + i + '"]'); x.disabled = false; x.classList.remove('used'); }); paint(); }, 1000);
        }
      }
    }));
    $('stUndo').onclick = () => { const i = placed.pop(); if (i != null) { const x = main.querySelector('[data-sc="' + i + '"]'); x.disabled = false; x.classList.remove('used'); paint(); } };
    $('toldBtn').onclick = () => { stopRec(); fb('ok', 'قصه‌گوی خوبی هستی! قصه‌های قرآن، بهترین قصه‌ها هستند.'); $('toldBtn').disabled = true; finishAct(les, 'story', tries === 0 ? 1 : tries === 1 ? 0.7 : 0.4); };
  }

  /* ───────── گواهی‌نامه ───────── */
  function renderCertificate() {
    stopRec(); stopRecite();
    const full = D.lessons.filter((l) => lessonDone(l) === actsOf(l).length).length;
    const allActs = D.lessons.reduce((a, l) => a + actsOf(l).length, 0), done = D.lessons.reduce((a, l) => a + lessonDone(l), 0);
    const stars = totalStars();
    main.innerHTML = `<div class="no-print" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button type="button" id="certBack">🌳 بازگشت به باغ</button><button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button></div><div id="hkCertMount"></div>`;
    const TZ = window.BaghTazhib;
    const achieve = full === 12 ? 'هر دوازده باغچهٔ چهارباغ را با روان‌خوانی آیات، قاعده‌های روخوانی و پیام‌های قرآنی به گل نشانده' : fa(done) + ' فعالیت از ' + fa(allActs) + ' فعالیت را انجام داده';
    /* گواهی ویژهٔ قرآن: تذهیب لاجورد و طلا + کتیبهٔ «پیام قرآنی» درس ۱ کتاب (اسراء ۹)، مستقیم از داده‌های کتاب */
    const msg = (D.lessons[0] && D.lessons[0].message) || null;
    const body = TZ && msg ? TZ.verse(msg.ar, msg.fa, msg.ref, esc) +
      '<p class="hk-a4-salute">با سلام و احترام،</p>' +
      '<p>بدین‌وسیله گواهی می‌شود دانش‌آموز گرامی <b class="hk-a4-name">' + esc(profile.name || 'دانش‌آموز مهمان') + '</b>، پایهٔ پنجم دبستان، در دورهٔ تعاملی «باغ آیه‌ها» (کتاب آموزش قرآن پایهٔ پنجم) شرکت نموده و ' + esc(achieve) + ' است.</p>' +
      '<p>این گواهی‌نامه به پاس انس با قرآن کریم، روان‌خوانی آیات نورانی و به‌کار بستن پیام‌های قرآنی در زندگی، صادر و تقدیم می‌گردد. امید است همواره با قرآن همراه و در پرتو آن سربلند باشند.</p>' : '';
    const sheet = window.HakimCert?.mount($('hkCertMount'), {
      theme: body ? 'tazhib' : '', artHtml: body ? TZ.sheet() : '', sealHtml: body ? TZ.seal(full === 12) : '', bodyHtml: body,
      world: 'باغ آیه‌ها', program: 'چهارباغ قرآن پایهٔ پنجم',
      subtitle: full === 12 ? 'روان‌خوانی و انس با قرآن — قرآن پایهٔ پنجم' : 'پیشرفت در روان‌خوانی و انس با قرآن — پایهٔ پنجم',
      name: profile.name, number: 'HK-QB-' + fa(done) + '-' + fa(stars), accent: TZ ? '#14306e' : '#1e7a5a', accent2: TZ ? '#9b6a1d' : '#1e88a8',
      course: 'دورهٔ تعاملی «باغ آیه‌ها» (کتاب آموزش قرآن پایهٔ پنجم)',
      achievement: achieve,
      stats: [{ icon: '🌸', value: fa(full) + ' / ۱۲', label: 'باغچهٔ گل‌داده' }, { icon: '⭐', value: fa(stars) + ' / ۳۶', label: 'ستاره' }, { icon: '🏠', value: fa(profile.homes), label: 'خانهٔ نورانی' }, { icon: '🤝', value: fa(profile.kept), label: 'قول عمل‌شده' }],
      skillsTitle: 'کارنامهٔ درس‌ها و قاعده‌های روخوانی',
      skills: D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, sub: D.rules[l.rule].name + ' — ' + fa(lessonDone(l)) + ' از ' + fa(actsOf(l).length) + ' فعالیت', done: lessonDone(l) === actsOf(l).length })),
      quote: full === 12 ? 'قرآن را نیکو و زیبا بخوان و پیام‌هایش را در زندگی‌ات به کار ببند. آفرین!' : 'هر باغچه که گل بدهد، نشانش این‌جا می‌نشیند. هر روز کمی قرآن بخوان!',
      seal: { label: 'باغ آیه‌ها', sub: full === 12 ? 'مهر انس با قرآن' : 'مهر پیشرفت' }
    });
    /* درخشش آرام طلا فقط روی صفحه؛ با «کاهش حرکت» خاموش است */
    if (sheet && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) sheet.querySelectorAll('.tz-anim').forEach((a) => a.remove());
    $('certBack').onclick = renderHome;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
    main.focus({ preventScroll: true });
  }

  /* ───────── نوار ابزار ───────── */
  $('homeNavBtn').onclick = () => { stopRec(); renderHome(); };
  $('certNavBtn').onclick = renderCertificate;
  const sb = $('soundBtn');
  const paintSound = () => { sb.textContent = profile.sound ? '🔊 صدا: روشن' : '🔇 صدا: خاموش'; sb.setAttribute('aria-pressed', String(!!profile.sound)); };
  sb.onclick = () => { profile.sound = !profile.sound; paintSound(); save(); tone('tick'); };
  paintSound();
  $('helpBtn').onclick = () => $('helpDialog').showModal();
  $('closeHelpBtn').onclick = () => $('helpDialog').close();
  hud();
  /* باغ آیه‌ها: بدون موسیقی پس‌زمینه (احترام به تلاوت قرآن) */
  HC()?.mount({ gameId: GAME_ID, name: profile.name, intro: 'سلام! من حکیمم. به باغ آیه‌ها خوش آمدی. تلاوت هر آیه را بشنو، بعد خودت بخوان، قاعدهٔ هر درس را تمرین کن و پیام قرآن را به زندگی‌ات بیاور تا باغچه‌ها گل بدهند.' });
  renderHome();

  window.BaghApp = { getState: () => profile, stopRecite, openLesson, renderHome, renderCertificate, renderSummer, parseUnread, actsOf };
})();
