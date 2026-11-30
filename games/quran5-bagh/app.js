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
  function blank() { return { name: '', xp: 0, act: {}, firstTry: {}, best: {}, homes: 0, homeLog: {}, promise: null, kept: 0, sound: false }; }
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
    story: { icon: '📚', label: 'قصهٔ آیه‌ها' }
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
    [400, 300, 0.62], [300, 300, 0.62], [372, 392, 0.8], [238, 392, 0.8], [338, 500, 1], [160, 500, 1],
    [600, 300, 0.62], [700, 300, 0.62], [628, 392, 0.8], [762, 392, 0.8], [662, 500, 1], [840, 500, 1]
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
  function gardenSvg() {
    const cypress = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-8" width="6" height="12" fill="#5a3418"/><path d="M0 -120 C 16 -80 18 -30 10 -6 L -10 -6 C -18 -30 -16 -80 0 -120z" fill="#1f5d3a"/><path d="M0 -120 C 8 -80 9 -30 4 -6 L 0 -6z" fill="#2c7a4b"/></g>`;
    let beds = '';
    D.lessons.forEach((les, i) => {
      const [x, y, s] = BEDS[i]; const acts = actsOf(les); const d = lessonDone(les);
      const stage = d === acts.length ? 4 : Math.min(3, Math.round((d / acts.length) * 4));
      beds += plantSvg(x, y, s, stage, D.flowers[i], i);
    });
    return `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3f5"/><stop offset=".6" stop-color="#fde7c2"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient>
        <linearGradient id="bgWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc6e8"/><stop offset="1" stop-color="#1f8fc0"/></linearGradient>
        <linearGradient id="bgGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccf6a"/><stop offset="1" stop-color="#5d9e3c"/></linearGradient>
        <pattern id="bgTile" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#1e88a8"/><path d="M9 1 L17 9 L9 17 L1 9z" fill="#2fb3c9"/><circle cx="9" cy="9" r="2.5" fill="#f7d774"/></pattern>
      </defs>
      <rect width="1000" height="600" fill="url(#bgSky)"/>
      <circle cx="820" cy="90" r="46" fill="#fff3c4" class="bg-sun"/><circle cx="820" cy="90" r="34" fill="#ffe28a"/>
      <path d="M0 210 L120 130 L210 190 L330 110 L450 200 L560 120 L690 190 L800 140 L1000 210 V260 H0z" fill="#a99ac9" opacity=".7"/>
      <path d="M0 230 L160 170 L300 220 L420 160 L560 230 L700 175 L860 225 L1000 190 V270 H0z" fill="#8a7bb5" opacity=".6"/>
      <g class="bg-birds"><path d="M120 80 q8 -8 16 0 q8 -8 16 0" stroke="#4a3b5c" stroke-width="2.5" fill="none"/><path d="M170 60 q6 -6 12 0 q6 -6 12 0" stroke="#4a3b5c" stroke-width="2" fill="none"/></g>
      <rect x="0" y="236" width="1000" height="364" fill="url(#bgGrass)"/>
      <rect x="0" y="214" width="1000" height="28" fill="#d9b48a"/><rect x="0" y="210" width="1000" height="6" fill="#b88a5c"/>
      ${Array.from({ length: 34 }, (_, k) => `<rect x="${k * 30 + 4}" y="200" width="16" height="12" fill="#d9b48a"/>`).join('')}
      <g><rect x="430" y="140" width="140" height="102" fill="#e9cfa4"/><path d="M452 242 V185 Q500 128 548 185 V242z" fill="url(#bgTile)" stroke="#f7d774" stroke-width="4"/>
      <path d="M470 242 V196 Q500 160 530 196 V242z" fill="#0d4f63"/><rect x="424" y="132" width="152" height="12" fill="#c49a6c"/><circle cx="500" cy="122" r="12" fill="#2fb3c9"/></g>
      <path d="M486 242 L514 242 L560 600 L440 600z" fill="url(#bgWater)"/>
      <path class="bg-ripple" d="M492 270 L508 270 M484 330 L516 330 M474 400 L526 400 M462 480 L538 480 M450 560 L550 560" stroke="#d8f5ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 14"/>
      <path d="M440 430 L560 430 L590 470 L560 510 L440 510 L410 470z" fill="#e9cfa4"/><path d="M450 438 L550 438 L576 470 L550 502 L450 502 L424 470z" fill="url(#bgWater)"/>
      <circle cx="500" cy="470" r="9" fill="#d8f5ff" class="bg-fountain"/><circle cx="500" cy="470" r="18" fill="none" stroke="#d8f5ff" stroke-width="2" class="bg-ring"/>
      ${cypress(470, 300, 0.55)}${cypress(530, 300, 0.55)}${cypress(452, 400, 0.75)}${cypress(548, 400, 0.75)}${cypress(70, 330, 0.9)}${cypress(930, 330, 0.9)}${cypress(40, 560, 1.15)}${cypress(960, 560, 1.15)}
      ${beds}
    </svg>`;
  }

  function renderHome() {
    stopRecite();
    const w = W();
    const nextIdx = nextLessonIdx();
    const units = D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, solved: lessonDone(l), total: actsOf(l).length, locked: false }));
    const done = units.reduce((a, u) => a + u.solved, 0), total = units.reduce((a, u) => a + u.total, 0);
    const p = profile.promise;
    const askPromise = p && !p.resolved && p.date !== today();
    main.innerHTML = `
      <section class="bg-hero" aria-labelledby="gardenTitle">
        <div class="bg-garden">${gardenSvg()}
          ${D.lessons.map((les, i) => { const [x, y] = BEDS[i]; const d = lessonDone(les), t = actsOf(les).length; return `<button type="button" class="bg-bed${i === nextIdx && d < t ? ' next' : ''}" style="left:${x / 10}%;top:${(y - 40) / 6}%" data-open="${i}" aria-label="باغچهٔ درس ${fa(les.n)}: ${esc(les.title)} — ${d === t ? 'گل داده' : fa(d) + ' از ' + fa(t) + ' فعالیت'}"><span>${fa(les.n)}</span></button>`; }).join('')}
          <span class="bg-gate-hakim" data-hk-face="happy" aria-hidden="true"></span>
        </div>
        <div class="bg-hero-copy card">
          <p class="eyebrow">چهارباغ قرآن — پایهٔ پنجم</p>
          <h2 id="gardenTitle">سلام ${esc(profile.name)}! به باغ آیه‌ها خوش آمدی 🌷</h2>
          <p>هر باغچه یک درس از کتاب قرآن پنجم است. با روان‌خواندن آیه‌ها، تمرین قاعدهٔ هر درس و آوردن پیام قرآنی به زندگی‌ات، باغچه‌ها جوانه می‌زنند و گل می‌دهند.</p>
          <div class="row"><button type="button" class="btn-primary" id="goNext">${done ? '🌱 ادامه: درس ' + fa(nextIdx + 1) : '🌱 شروع از درس اول'}</button><button type="button" class="btn-soft" id="goCert">🏆 گواهی‌نامه</button></div>
        </div>
      </section>
      ${askPromise ? `<section class="card bg-promise" aria-labelledby="prTitle"><h3 id="prTitle" style="margin:0 0 6px">🤝 قولِ ${esc(p.date === today() ? 'امروز' : 'قبلی')} تو</h3><p style="margin:0 0 10px">در درس ${fa(p.lesson)} قول دادی: «${esc(p.text)}». به قولت عمل کردی؟</p>
        <div class="row"><button type="button" class="btn-primary" id="prYes">بله، انجامش دادم 🌟</button><button type="button" id="prNo">هنوز نه؛ امروز تلاش می‌کنم</button></div></section>` : ''}
      ${W() ? W().journey(units, { word: 'درس', nextIdx, done, total, title: 'مسیر ۱۲ درس کتاب' }) : ''}
      <section class="bg-stats">
        <div class="card"><b>🏠 خانه‌های نورانی</b><p>${fa(profile.homes)} بار آیه‌های درس را برای خانواده‌ات خواندی.</p><small class="muted">کتاب می‌گوید: آیه‌های درس را جمله به جمله برای اعضای خانواده بخوان.</small></div>
        <div class="card"><b>⏱️ روان‌خوانی</b><p>${Object.keys(profile.best).length ? 'بهترین زمان‌ها: ' + Object.entries(profile.best).slice(-3).map(([k, v]) => 'درس ' + fa(k.slice(1)) + ' ' + fmtSec(v)).join('، ') : 'هنوز زمانی ثبت نشده.'}</p><small class="muted">هر بار که دوباره بخوانی، با زمان قبلی خودت مقایسه می‌شود.</small></div>
        <div class="card"><b>🤝 قول‌های عمل‌شده</b><p>${fa(profile.kept)} قول قرآنی را در زندگی انجام دادی.</p><small class="muted">پیام قرآنی برای عمل کردن است، نه فقط حفظ کردن.</small></div>
      </section>
      ${W() ? W().certBanner({ done, total, word: 'باغچه', taskWord: 'فعالیت', nextIdx }) : ''}`;
    w?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open],[data-open-lesson]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-open') ?? b.getAttribute('data-open-lesson')))));
    $('goNext').onclick = () => openLesson(nextIdx);
    $('goCert').onclick = renderCertificate;
    if ($('prYes')) $('prYes').onclick = () => { profile.promise.resolved = true; profile.kept++; profile.xp += 10; save(); tone('bloom'); HC()?.say('آفرین ' + profile.name + '! عمل به پیام قرآن، باغ دلت را سبزتر می‌کند 🌿', 'happy'); renderHome(); };
    if ($('prNo')) $('prNo').onclick = () => { profile.promise.date = today(); save(); HC()?.say('اشکالی ندارد؛ امروز فرصت خوبی است. فردا دوباره از تو می‌پرسم!', 'wise'); renderHome(); };
    main.focus({ preventScroll: true });
  }

  /* ───────── درس ───────── */
  let L = 0, A = 0, stageStartedAt = Date.now();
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
      ${w ? w.steps(acts.map((x) => ACT[x].icon + ' ' + ACT[x].label), A, Math.max(A, Math.min(acts.length - 1, seen))) : ''}`;
  }
  function bindHead() {
    $('backHome').onclick = renderHome;
    if ($('prevL')) $('prevL').onclick = () => openLesson(L - 1);
    if ($('nextL')) $('nextL').onclick = () => openLesson(L + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => { A = Number(b.getAttribute('data-hw-step')); renderAct(); }));
  }
  function renderAct() {
    stopRec(); stopRecite();
    const les = D.lessons[L], a = actsOf(les)[A];
    HC()?.taskStart();
    ({ read: renderRead, rule: renderRule, unread: renderUnread, message: renderMessage, story: renderStory })[a](les);
    main.focus({ preventScroll: true });
  }
  function finishAct(les, a, firstTryRatio) {
    const k = actKey(les, a), first = !profile.act[k];
    if (first) { profile.act[k] = 1; profile.xp += 15; if (firstTryRatio != null) profile.firstTry[k] = firstTryRatio; }
    save();
    const acts = actsOf(les);
    const nextBtn = $('actNext');
    if (nextBtn) { nextBtn.hidden = false; nextBtn.focus(); nextBtn.onclick = () => { if (A < acts.length - 1) { A++; renderAct(); } else renderHome(); }; nextBtn.textContent = A < acts.length - 1 ? 'فعالیت بعدی: ' + ACT[acts[A + 1]].label + ' ←' : '🌳 بازگشت به باغ'; }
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
    setTimeout(() => w.celebrate({
      key: GAME_ID + ':L' + les.n, word: 'باغچه', title: 'درس ' + fa(les.n) + ': ' + les.title, stars: st, badge: 'گل ' + D.rules[les.rule].name, isFinal: allDone,
      text: allDone ? 'همهٔ دوازده باغچهٔ چهارباغ گل داد! گواهی‌نامه‌ات آماده است.' : 'باغچهٔ این درس گل داد 🌸 یادت نرود آیه‌ها را برای خانواده‌ات هم بخوانی.',
      onNext: ni > -1 ? () => openLesson(ni) : null, nextLabel: ni > -1 ? 'باغچهٔ بعدی ←' : '', onMap: renderHome, onCert: renderCertificate, reviewLabel: 'ماندن در همین درس'
    }), 700);
  }
  function report(les, a, qid, q, ans, correct, ok, attempts) {
    HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, questionId: 'L' + les.n + ':' + a + ':' + qid, questionText: q, studentAnswer: ans, correctAnswer: correct, isCorrect: ok, attempts: attempts || 1 });
    HC()?.answer(ok);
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

  /* ───────── ۱) روان‌خوانی ───────── */
  function renderRead(les) {
    let cur = 0, t0 = 0;
    const prev = profile.best['L' + les.n];
    main.innerHTML = head(les) + `
      <section class="card" aria-labelledby="rdT">
        <h3 id="rdT" style="margin-top:0">📖 روان‌خوانی: بشنو، بعد خودت بلند و شمرده بخوان</h3>
        <p class="muted" style="margin:0 0 10px">کتاب می‌گوید: آیه‌ها را جمله به جمله و با دقت در حرکت‌ها و علامت‌ها بخوان. کنار هر سطر دکمهٔ «🔊 گوش بده» هست تا تلاوت درست همان سطر را بشنوی. هر سطر را که خواندی، روی «خواندم» بزن. ترجمه برای فهم بهتر است و حفظ کردنش لازم نیست.</p>
        <div class="bg-listen">
          ${reciterPicker()}
          <button type="button" class="btn-soft" id="rdAll" aria-pressed="false">🎧 گوش دادن به همهٔ آیه‌ها</button>
          <label class="bg-follow"><input type="checkbox" id="rdFollow" ${profile.follow !== false ? 'checked' : ''}> همراه قاری: با رسیدن به هر سطر، صدایش خودکار پخش شود</label>
        </div>
        <div class="row" style="margin-bottom:8px"><button type="button" class="btn-primary" id="rdStart">▶ شروع خواندن (زمان‌سنج)</button><span class="bg-timer" id="rdTime" aria-live="off">${fmtSec(0)}</span>${prev ? `<span class="muted">بهترین زمان قبلی‌ات: ${fmtSec(prev)}</span>` : ''}</div>
        <ol class="bg-lines">${les.read.map((r, i) => `<li data-i="${i}">${r.ref ? `<span class="bg-lref">سورهٔ ${esc(r.ref)}</span>` : ''}<p class="ar" lang="ar">${esc(r.ar)}</p>
          <div class="row"><details><summary>ترجمه</summary><p class="tr">${esc(r.fa)}</p></details><span class="spacer"></span>${hasClip(les, i) ? sayBtn(i, 'تلاوت سطر ' + fa(i + 1)) : ''}<button type="button" class="bg-did" data-did="${i}" disabled>خواندم ✓</button></div></li>`).join('')}</ol>
        ${reciteCredit()}
        ${recorderHtml('صدای خواندنم را ضبط کن')}
        <div class="bg-home" id="homeBox" hidden><h4 style="margin:0 0 4px">🏠 خانه‌های نورانی</h4><p style="margin:0 0 8px">آیه‌های این درس را جمله به جمله برای اعضای خانواده‌ات بخوان و به ترجمه‌اش هم دقت کن.</p>
          <button type="button" id="homeDone" aria-pressed="${profile.homeLog['L' + les.n] ? 'true' : 'false'}">${profile.homeLog['L' + les.n] ? '✓ برای خانواده‌ام خواندم' : 'برای خانواده‌ام هم خواندم ✨'}</button></div>
        <div class="q-feedback" id="fb" role="status"></div>
        <div class="row" style="margin-top:10px"><span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div>
      </section>`;
    bindHead(); bindRecorder(); bindReciterPicker();
    const lis = main.querySelectorAll('.bg-lines li');
    let timer = 0;
    let followUsed = false;
    const paint = () => lis.forEach((li, i) => { li.classList.toggle('cur', i === cur && t0 > 0); li.classList.toggle('done', i < cur); const b = li.querySelector('.bg-did'); b.disabled = !(i === cur && t0 > 0); });
    const follow = () => $('rdFollow').checked;
    const sayLine = (i) => hasClip(les, i) ? playRecite(clipSrc(les, i), lis[i]) : Promise.resolve(false);
    const paintAll = (on) => { const b = $('rdAll'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '⏹ توقف تلاوت' : '🎧 گوش دادن به همهٔ آیه‌ها'; };
    let allOn = false;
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
        lis[i].scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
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
      $('rdStart').textContent = '↻ از اول'; lis[0].scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
    };
    main.querySelectorAll('[data-did]').forEach((b) => (b.onclick = () => {
      cur++; tone('tick'); paint();
      if (follow()) followUsed = true;
      if (cur < lis.length) { lis[cur].scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); if (follow()) sayLine(cur); else stopRecite(); return; }
      clearInterval(timer); stopRecite();
      const sec = (performance.now() - t0) / 1000;
      const k = 'L' + les.n, old = profile.best[k];
      const el = $('fb'); el.className = 'q-feedback show ok';
      if (followUsed) {
        el.textContent = 'آفرین! همهٔ آیه‌ها را همراه قاری خواندی 🌿 برای ثبت زمان روان‌خوانی‌ات، «همراه قاری» را خاموش کن و یک بار هم خودت تنها بخوان.';
      } else {
        if (!old || sec < old) profile.best[k] = Math.max(1, Math.round(sec));
        el.textContent = 'آفرین! همهٔ آیه‌ها را در ' + fmtSec(sec) + ' خواندی.' + (old ? (sec < old ? ' از دفعهٔ قبل روان‌تر شدی 🌟' : ' دفعهٔ قبل ' + fmtSec(old) + ' بود؛ با تمرین روان‌تر می‌شوی.') : '');
      }
      $('homeBox').hidden = false;
      HC()?.say(les.n === 1 ? 'قرآن را نیکو و زیبا بخوان؛ آرام، شمرده و با دقت در حرکت‌ها.' : 'خیلی خوب خواندی! حالا آیه‌ها را برای خانواده‌ات هم بخوان؛ خانه‌ات نورانی می‌شود.', 'happy');
      finishAct(les, 'read');
    }));
    $('homeDone').onclick = () => {
      const k = 'L' + les.n;
      if (!profile.homeLog[k]) { profile.homeLog[k] = today(); profile.homes++; profile.xp += 10; save(); tone('win'); }
      $('homeDone').textContent = '✓ برای خانواده‌ام خواندم'; $('homeDone').setAttribute('aria-pressed', 'true');
    };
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
      $('prog').textContent = 'تمرین ' + fa(qi + 1) + ' از ' + fa(items.length);
      const it = items[qi];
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
        <p class="ar bg-big" lang="ar">${esc(it.w)}</p>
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
      <p class="muted" id="unHint" style="margin:6px 0">۱) روی حرف‌های ناخوانا بزن. ۲) سپس حرکتِ پیش از آن‌ها را با فلش به ساکن یا تشدیدِ بعدی وصل کن.</p>
      <div class="bg-unwrap"><p class="ar bg-big bg-un" lang="ar" id="unText"></p><svg class="bg-arrows" id="unSvg" aria-hidden="true"></svg></div>
      <div class="q-feedback" id="fb" role="status"></div>
      <div class="row" style="margin-top:10px"><span class="bg-prog" id="prog"></span><span class="spacer"></span><button type="button" class="btn-gold" id="actNext" hidden>ادامه ←</button></div></section>`;
    bindHead();
    const fb = (cls, html) => { const el = $('fb'); el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
    let arrows = [];
    function drawArrows() {
      const svg = $('unSvg'), wrap = svg && svg.parentNode; if (!svg) return;
      const r0 = wrap.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + r0.width + ' ' + r0.height); svg.style.width = r0.width + 'px'; svg.style.height = r0.height + 'px';
      svg.innerHTML = '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#1d6fa5"/></marker></defs>' +
        arrows.map(([a, b]) => {
          const ea = main.querySelector('[data-k="' + a + '"]'), eb = main.querySelector('[data-k="' + b + '"]'); if (!ea || !eb) return '';
          const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect();
          const x1 = ra.left + ra.width / 2 - r0.left, x2 = rb.left + rb.width / 2 - r0.left, y = Math.min(ra.top, rb.top) - r0.top + 6;
          const top = y - Math.max(30, Math.abs(x2 - x1) * 0.4);
          return `<path d="M${x1} ${y} Q ${(x1 + x2) / 2} ${top} ${x2} ${y}" stroke="#1d6fa5" stroke-width="3.5" fill="none" marker-end="url(#ah)" class="bg-arc"/>`;
        }).join('');
    }
    window.addEventListener('resize', drawArrows);
    function draw() {
      $('prog').textContent = 'جمله ' + fa(qi + 1) + ' از ' + fa(items.length) + (items[qi].ref ? ' — ' + items[qi].ref : '');
      const P = parseUnread(items[qi].u); arrows = [];
      let phase = 1, found = 0, gi = 0, tries = 0;
      const unreadCount = P.cl.filter((c) => c.u).length;
      const arrowGroups = P.groups.filter((g) => g.arrow);
      $('unText').innerHTML = P.cl.map((c, i) => c.sp ? ' ' : `<span class="bg-l" data-k="${i}" tabindex="0" role="button" aria-label="حرف ${esc(c.c.replace(MARK, ''))}">${esc(c.c)}</span>`).join('');
      $('unHint').innerHTML = '۱) روی <b>' + fa(unreadCount) + '</b> حرف ناخوانای این جمله بزن.';
      drawArrows();
      const setPulse = () => { main.querySelectorAll('.bg-l.pulse').forEach((x) => x.classList.remove('pulse')); if (phase === 2 && arrowGroups[gi]) { const e = main.querySelector('[data-k="' + arrowGroups[gi].prev + '"]'); e && e.classList.add('pulse'); } };
      function enterPhase2() {
        if (!arrowGroups.length) return finishItem();
        phase = 2; gi = 0; setPulse();
        $('unHint').innerHTML = '۲) حرکتِ حرفِ چشمک‌زن را به <b>ساکن یا تشدیدِ</b> بعد از حروف ناخوانا وصل کن: روی آن حرف بزن.';
      }
      function finishItem() {
        phase = 3; setPulse(); tone('win');
        if (tries === 0) firstOk++;
        report(les, 'unread', qi, 'حروف ناخوانا: ' + items[qi].u.replace(/[{}[\]]/g, ''), tries ? 'با ' + tries + ' خطا' : 'بی‌خطا', 'همهٔ حروف ناخوانا و فلش‌ها', tries === 0, tries + 1);
        fb('ok', 'آفرین! این جمله را این‌طور می‌خوانیم: پس از حرکت، مستقیم به ساکن یا تشدید بعدی می‌رویم.');
        setTimeout(() => { qi++; $('fb').className = 'q-feedback'; if (qi >= items.length) allDone(); else draw(); }, 1400);
      }
      main.querySelectorAll('.bg-l').forEach((el) => {
        const act = () => {
          const k = Number(el.getAttribute('data-k')), c = P.cl[k];
          if (phase === 1) {
            if (c.u && !el.classList.contains('found')) { el.classList.add('found'); found++; tone('tick'); if (found === unreadCount) { fb('info', 'همهٔ حروف ناخوانا را پیدا کردی!'); enterPhase2(); } }
            else if (!c.u) { tries++; mistakes++; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); tone('err'); fb('err', 'این حرف خوانده می‌شود؛ چون ' + (/[\u064E-\u0652\u064B-\u064D\u0670]/.test(c.c) ? 'حرکت، ساکن یا تشدید دارد' : 'صدای کشیده است') + '. دنبال حرفی بگرد که هیچ علامتی ندارد.'); }
          } else if (phase === 2) {
            const g = arrowGroups[gi];
            if (k === g.next) { arrows.push([g.prev, g.next]); drawArrows(); tone('tick'); gi++; if (gi >= arrowGroups.length) finishItem(); else setPulse(); }
            else { tries++; mistakes++; tone('err'); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); fb('err', 'فلش باید به اولین حرفِ دارای ساکن یا تشدید، بعد از حروف ناخوانا برسد.'); }
          }
        };
        el.onclick = act; el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } };
      });
    }
    function allDone() {
      window.removeEventListener('resize', drawArrows);
      $('unText').innerHTML = '<span style="font-family:inherit">🌿</span>'; $('unSvg').innerHTML = '';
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
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'باغ آیه‌ها', program: 'چهارباغ قرآن پایهٔ پنجم',
      subtitle: full === 12 ? 'روان‌خوانی و انس با قرآن — قرآن پایهٔ پنجم' : 'پیشرفت در روان‌خوانی و انس با قرآن — پایهٔ پنجم',
      name: profile.name, number: 'HK-QB-' + fa(done) + '-' + fa(stars), accent: '#1e7a5a', accent2: '#1e88a8',
      course: 'دورهٔ تعاملی «باغ آیه‌ها» (کتاب آموزش قرآن پایهٔ پنجم)',
      achievement: full === 12 ? 'هر دوازده باغچهٔ چهارباغ را با روان‌خوانی، قاعده‌های روخوانی و پیام‌های قرآنی به گل نشانده' : fa(done) + ' فعالیت از ' + fa(allActs) + ' فعالیت را انجام داده',
      stats: [{ icon: '🌸', value: fa(full) + ' / ۱۲', label: 'باغچهٔ گل‌داده' }, { icon: '⭐', value: fa(stars) + ' / ۳۶', label: 'ستاره' }, { icon: '🏠', value: fa(profile.homes), label: 'خانهٔ نورانی' }, { icon: '🤝', value: fa(profile.kept), label: 'قول عمل‌شده' }],
      skillsTitle: 'کارنامهٔ درس‌ها و قاعده‌های روخوانی',
      skills: D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, sub: D.rules[l.rule].name + ' — ' + fa(lessonDone(l)) + ' از ' + fa(actsOf(l).length) + ' فعالیت', done: lessonDone(l) === actsOf(l).length })),
      quote: full === 12 ? 'قرآن را نیکو و زیبا بخوان و پیام‌هایش را در زندگی‌ات به کار ببند. آفرین!' : 'هر باغچه که گل بدهد، نشانش این‌جا می‌نشیند. هر روز کمی قرآن بخوان!',
      seal: { label: 'باغ آیه‌ها', sub: full === 12 ? 'مهر انس با قرآن' : 'مهر پیشرفت' }
    });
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
  HC()?.mount({ gameId: GAME_ID, music: 'music9.mp3', name: profile.name, intro: 'سلام! من حکیمم. به باغ آیه‌ها خوش آمدی. تلاوت هر آیه را بشنو، بعد خودت بخوان، قاعدهٔ هر درس را تمرین کن و پیام قرآن را به زندگی‌ات بیاور تا باغچه‌ها گل بدهند.' });
  renderHome();

  window.BaghApp = { getState: () => profile, stopRecite, openLesson, renderHome, renderCertificate, parseUnread, actsOf };
})();
