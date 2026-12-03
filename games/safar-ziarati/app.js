/* سفر زیارتی — موتور اصلی: نقشهٔ سفر، ماجراجویی حرکتی هر ایستگاه (SafarPlay)، دو مأموریت صحنه‌ای، چالش امتحان و گواهی‌نامه
   مطالعات اجتماعی پنجم، فصل «زیارت مکان‌های مقدّس»: درس‌های ۱۴ تا ۱۷ (حج، مدینه، کربلا ۱ و ۲) */
(function () {
  'use strict';

  const D = window.SafarData;
  const A = window.SafarArt;
  const S = window.SafarScenes;
  const GAME_ID = 'safar-ziarati';
  const STORAGE_KEY = 'hakim.safar.v1';
  const DEFAULT_NAME = 'زائر کوچک';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const fa = A.fa;
  const esc = A.esc;
  const siteName = () => (window.HakimStudent ? HakimStudent.name(DEFAULT_NAME) : DEFAULT_NAME);

  /* ───────────── وضعیت و ذخیره ───────────── */
  function defaultState() {
    return { version: 2, name: DEFAULT_NAME, lessons: {}, missions: {}, games: {}, quiz: {}, xp: 0, combo: 0, bestCombo: 0, sound: false, theme: 'light', scale: 1, daily: {} };
  }
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      const base = defaultState();
      if (!raw || typeof raw !== 'object') { base.name = siteName(); return base; }
      base.name = String(raw.name || siteName()).trim().slice(0, 36) || siteName();
      if (raw.version !== 2) return base; /* نسخهٔ ناشناخته: فقط نام حفظ می‌شود */
      const n = (v, max) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
      for (const s of D.stages) {
        if (raw.lessons?.[s.id]) base.lessons[s.id] = true;
        const m = raw.missions?.[s.id];
        if (m && typeof m === 'object') base.missions[s.id] = { a: Boolean(m.a), b: Boolean(m.b) };
        const g = raw.games?.[s.id];
        if (g && typeof g === 'object') base.games[s.id] = { won: Boolean(g.won), stars: g.won ? Math.max(1, n(g.stars, 3)) : 0, best: n(g.best, 9999), plays: n(g.plays, 99999) };
        const q = raw.quiz?.[s.id];
        if (q && typeof q === 'object') base.quiz[s.id] = { won: Boolean(q.won), stars: q.won ? Math.max(1, n(q.stars, 3)) : 0, best: n(q.best, 9999), plays: n(q.plays, 99999) };
      }
      base.xp = n(raw.xp, 99999);
      base.bestCombo = n(raw.bestCombo, 999);
      base.sound = Boolean(raw.sound);
      base.theme = raw.theme === 'night' ? 'night' : 'light';
      base.scale = [0.92, 1, 1.1, 1.2].includes(raw.scale) ? raw.scale : 1;
      if (raw.daily && typeof raw.daily === 'object') {
        Object.keys(raw.daily).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-60).forEach((d) => {
          const v = Number(raw.daily[d]);
          if (Number.isInteger(v) && v > 0) base.daily[d] = Math.min(v, 999);
        });
      }
      return base;
    } catch {
      return defaultState();
    }
  }

  let profile = loadState();
  (function syncSiteName() {
    const HS = window.HakimStudent;
    if (!HS) return;
    const site = HS.get();
    if (site && site !== profile.name) {
      profile.name = site;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch { /* اختیاری */ }
    }
    HS.onChange((nm) => {
      if (!nm || nm === profile.name) return;
      profile.name = nm;
      saveState();
      if ($('studentNameInput')) renderMap();
    });
  })();

  let view = 'map';
  let si = 0;
  let lessonStep = 0;
  let trapOpen = false;
  let stageStartedAt = Date.now();
  let sceneApi = null;
  let arcadeApi = null;
  let playApi = null;

  window.HakimPlay && HakimPlay.track({ theme: 'safar' });

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      if ($('saveStatus')) $('saveStatus').textContent = 'ذخیرهٔ خودکار روی این دستگاه فعال است';
    } catch {
      if ($('saveStatus')) $('saveStatus').textContent = 'ذخیرهٔ مرورگر محدود است';
    }
    updateHud();
  }

  function applyPrefs() {
    if (profile.theme === 'night') document.documentElement.setAttribute('data-theme', 'night');
    else document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.setProperty('--fs-scale', String(profile.scale));
    if ($('themeBtn')) {
      $('themeBtn').setAttribute('aria-pressed', String(profile.theme === 'night'));
      $('themeBtn').textContent = profile.theme === 'night' ? '☀ روز' : '☾ شب';
    }
    if ($('soundBtn')) {
      $('soundBtn').setAttribute('aria-pressed', String(profile.sound));
      $('soundBtn').textContent = profile.sound ? '🔊 صدا: روشن' : '🔇 صدا: خاموش';
    }
  }

  /* صداهای کوتاه بازی با WebAudio (بدون فایل): [فرکانس، شروع، مدت، نوع موج، بلندی] */
  const SFX = {
    tap: [[520, 0, 0.1, 'sine', 0.05]],
    step: [[392, 0, 0.14, 'sine', 0.06], [587, 0.08, 0.18, 'sine', 0.06]],
    win: [[523.25, 0, 0.16, 'sine', 0.06], [659.25, 0.08, 0.16, 'sine', 0.06], [783.99, 0.16, 0.22, 'sine', 0.06]],
    err: [[250, 0, 0.16, 'sine', 0.06], [210, 0.08, 0.18, 'sine', 0.06]],
    coin: [[988, 0, 0.08, 'square', 0.03], [1319, 0.07, 0.22, 'square', 0.03]],
    combo: [[988, 0, 0.07, 'square', 0.03], [1319, 0.06, 0.07, 'square', 0.03], [1760, 0.12, 0.24, 'square', 0.028]],
    fanfare: [[523.25, 0, 0.14, 'triangle', 0.08], [659.25, 0.12, 0.14, 'triangle', 0.08], [783.99, 0.24, 0.14, 'triangle', 0.08], [1046.5, 0.36, 0.5, 'triangle', 0.09], [783.99, 0.36, 0.5, 'sine', 0.04]],
    lose: [[392, 0, 0.2, 'triangle', 0.07], [330, 0.18, 0.2, 'triangle', 0.07], [262, 0.36, 0.42, 'triangle', 0.07]],
    mission: [[659.25, 0, 0.12, 'triangle', 0.07], [880, 0.1, 0.12, 'triangle', 0.07], [1174.7, 0.2, 0.34, 'triangle', 0.07]]
  };
  function playTone(kind) {
    if (!profile.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      const ctx = playTone._ctx || (playTone._ctx = new Ctx());
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      (SFX[kind] || SFX.tap).forEach(([freq, at, dur, type, vol]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, now + at);
        gain.gain.exponentialRampToValueAtTime(0.001, now + at + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + at);
        osc.stop(now + at + dur + 0.02);
      });
    } catch { /* صدا اختیاری است */ }
  }
  /* روایت صوتی فارسی حکیم: فایل mp3 ضبط‌شده برای هر ایستگاه (audio/<id>.mp3) */
  let narr = null;
  let narrId = '';
  const SPEAK_IDLE = '<span class="lz-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>🔊 بشنو، حکیم برایت تعریف می‌کند';
  const SPEAK_PLAY = '<span class="lz-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>⏸ مکث';
  function narrButtons() { return document.querySelectorAll('.lz-speak'); }
  function narrUi(playing) {
    try { HC()?.duckMusic?.(playing); } catch { /* اختیاری */ }
    narrButtons().forEach((b) => {
      b.classList.toggle('is-playing', playing);
      b.setAttribute('aria-pressed', playing ? 'true' : 'false');
      b.innerHTML = playing ? SPEAK_PLAY : SPEAK_IDLE;
    });
  }
  function stopNarration() {
    if (narr) { try { narr.pause(); } catch { /* اختیاری */ } }
    narrUi(false);
  }
  function toggleNarration(id) {
    try {
      if (!narr) {
        narr = new Audio();
        narr.preload = 'auto';
        narr.addEventListener('ended', () => narrUi(false));
        narr.addEventListener('pause', () => narrUi(false));
        narr.addEventListener('play', () => narrUi(true));
      }
      if (narrId !== id) {
        narr.src = `safar-ziarati/audio/${id}.mp3`;
        narrId = id;
      } else if (!narr.paused) {
        narr.pause();
        return;
      }
      if (narr.ended) narr.currentTime = 0;
      const pr = narr.play();
      if (pr && pr.catch) pr.catch(() => narrUi(false));
    } catch { narrUi(false); }
  }


  /* پیشرفت هر ایستگاه = بردن ماجراجویی حرکتی + دو مأموریت صحنه‌ای؛ ستاره‌ها از جان‌های باقی‌ماندهٔ ماجراجویی.
     چالش امتحان (آرکید سؤالی) اختیاری است و امتیاز و تاج می‌دهد. */
  const missionsDone = (s) => (profile.missions[s.id]?.a ? 1 : 0) + (profile.missions[s.id]?.b ? 1 : 0);
  const gameOf = (s) => profile.games[s.id] || null;
  const gameWon = (s) => Boolean(gameOf(s)?.won);
  const quizOf = (s) => profile.quiz[s.id] || null;
  const stageSolvedCount = (s) => missionsDone(s) + (gameWon(s) ? 1 : 0);
  const stageTotal = () => 3;
  const stageComplete = (s) => stageSolvedCount(s) === stageTotal(s);
  const GRAND_TOTAL = D.stages.length * 3;
  const totalSolved = () => D.stages.reduce((sum, st) => sum + stageSolvedCount(st), 0);
  const stageStars = (s) => (gameWon(s) ? Math.max(1, Math.min(3, gameOf(s).stars || 1)) : 0);
  const totalStars = () => D.stages.reduce((sum, s) => sum + stageStars(s), 0);
  function rankTitle() {
    const pct = (totalSolved() / GRAND_TOTAL) * 100;
    if (pct >= 100) return 'راوی بزرگ سفرهای زیارتی 🕌';
    if (pct >= 70) return 'راهنمای کاروان زیارت 🧭';
    if (pct >= 35) return 'همسفر کاروان 🐪';
    return 'زائر تازه‌کار 🎒';
  }
  function updateHud() {
    if ($('hudStars')) $('hudStars').textContent = `⭐ ${fa(totalStars())} / ${fa(D.stages.length * 3)}`;
    if ($('hudXp')) $('hudXp').textContent = `💎 ${fa(profile.xp)} امتیاز`;
    if ($('hudCombo')) {
      $('hudCombo').textContent = `🔥 کمبو: ${fa(profile.combo)} (رکورد: ${fa(profile.bestCombo)})`;
      $('hudCombo').classList.toggle('combo-hot', profile.combo >= 3);
    }
  }

  /* ───────────── همراه حکیم و جشن ───────────── */
  function companionAfterComplete(unit) {
    const hc = HC();
    const allDone = totalSolved() === GRAND_TOTAL;
    if (hc) {
      if (allDone) hc.finish('آفرین ' + profile.name + '! همهٔ ایستگاه‌های سفر زیارتی را تمام کردی؛ گواهی‌نامه‌ات آماده است 🏆');
      else hc.stageDone(unit.title, stageStars(unit) === 3);
      hc.reportStage({ gameId: GAME_ID, name: profile.name, stage: unit.title, stageId: unit.id, solved: stageSolvedCount(unit), total: stageTotal(unit), stars: stageStars(unit), guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
    }
    const w = W();
    if (!w) return;
    const stars = stageStars(unit);
    const nextIdx = D.stages.findIndex((u) => !stageComplete(u));
    setTimeout(() => w.celebrate({
      key: GAME_ID + ':' + unit.id,
      word: 'ایستگاه',
      title: unit.title,
      stars,
      badge: (unit.badge || '').replace(/^نشان /, ''),
      isFinal: allDone,
      text: allDone ? 'همهٔ ایستگاه‌ها را کامل کردی؛ حالا از مکه و مدینه تا نجف و کربلا، ماجرای اسلام را مثل یک راوی واقعی تعریف می‌کنی!' :
        stars === 3 ? 'بی‌نقص! هر دو مأموریت را انجام دادی و ماجراجویی را با هر سه جان بردی.' :
        'آفرین! این ایستگاه کامل شد. ماجراجویی را دوباره با جان‌های بیشتر ببر تا ستاره‌هایت کامل شود.',
      onNext: nextIdx > -1 ? () => openStation(nextIdx) : null,
      nextLabel: nextIdx > -1 ? 'ایستگاه بعدی ←' : '',
      onMap: () => renderMap(),
      onCert: () => renderCertificate()
    }), 700);
  }

  /* ───────────── قفل ایستگاه‌ها: بردن ماجراجویی، ایستگاه بعدی را باز می‌کند ───────────── */
  function unitsInfo() {
    return D.stages.map((st) => ({ solved: gameWon(st) ? stageTotal(st) : stageSolvedCount(st), total: stageTotal(st), seen: Boolean(profile.lessons[st.id]) }));
  }
  function isLocked(idx) {
    const u = unitsInfo();
    if (W() && W().isLocked) return W().isLocked(u, idx);
    return idx > 0 && !u[idx].seen && !u[idx].solved && u[idx - 1].solved < u[idx - 1].total;
  }
  function lockedNotice(idx) {
    const msg = 'این ایستگاه هنوز قفل است؛ اول ماجراجویی ایستگاه «' + D.stages[idx - 1].title + '» را ببر 🔒';
    if (W()?.toast) W().toast(msg); else HC()?.say?.(msg);
  }

  /* ───────────── نقشهٔ سفر ───────────── */
  function stationCard(s, idx, nextIdx) {
    const solved = stageSolvedCount(s);
    const stars = stageStars(s);
    const complete = stageComplete(s);
    const won = gameWon(s);
    const locked = isLocked(idx);
    const seen = Boolean(profile.lessons[s.id]) || solved > 0;
    const hw = W() ? W().card(solved, stageTotal(s), idx, nextIdx, locked) : null;
    return `<article class="station-card ${complete ? 'done' : ''} ${hw ? 'hw-card' : ''}" ${hw ? hw.attrs : ''}>
      <div class="station-top">
        <span class="station-icon" aria-hidden="true">${A.icon(s.id)}${hw ? hw.num : ''}</span>
        <span class="station-stars" aria-label="${fa(stars)} از ۳ ستاره">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
      </div>
      <span class="station-pages">ایستگاه ${fa(idx + 1)} – ${esc(s.pages)}</span>
      <h3>${esc(s.title)}</h3>
      ${hw ? hw.badge : ''}
      <p class="station-topic">${esc(s.topic)}</p>
      ${hw ? hw.bar : ''}
      <div class="station-foot">
        <small class="station-progress"><span>🎮 ماجراجویی: <b>${won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'هنوز نبردی'}</b></span><span>🎯 مأموریت: <b>${fa(missionsDone(s))}/۲</b></span><span>⚡ چالش: <b>${quizOf(s)?.won ? '👑' : '—'}</b></span></small>
        <div class="station-btns">
          ${locked ? `<button type="button" class="btn-soft" data-open-play="${idx}" aria-label="ایستگاه ${fa(idx + 1)} قفل است؛ اول ماجراجویی ایستگاه قبلی را ببر">🔒 قفل</button>` :
            seen ? `<button type="button" class="btn-primary" data-open-play="${idx}">🎮 ${won ? 'دوباره ماجراجویی' : 'ماجراجویی ←'}</button>
          <button type="button" class="btn-soft" data-open-missions="${idx}">🎯 مأموریت‌ها</button>
          <button type="button" class="btn-soft" data-open-game="${idx}">⚡ چالش</button>` :
            `<button type="button" class="btn-primary" data-open-play="${idx}">🚀 شروع ماجراجویی ←</button>`}
        </div>
      </div>
    </article>`;
  }

  /* نقشهٔ سفر متحرک (HakimTrip) */
  function makeTrip() {
    const F = window.SafarTrip;
    if (!F || !window.HakimTrip) return null;
    try {
      return window.HakimTrip.create(F({
        stages: D.stages,
        info: (i) => {
          const s = D.stages[i];
          return { locked: isLocked(i), seen: Boolean(profile.lessons[s.id]) || stageSolvedCount(s) > 0, solved: stageSolvedCount(s), total: stageTotal(s), stars: stageStars(s), won: gameWon(s), title: s.title, topic: s.topic, pages: s.pages };
        },
        open: (i) => openStation(i),
        tone: (k) => playTone(k),
        sound: () => Boolean(profile.sound),
        toast: (m) => (W()?.toast ? W().toast(m) : HC()?.say?.(m)),
        lockedNotice: (i) => lockedNotice(i)
      }));
    } catch (e) {
      return null;
    }
  }

  function renderMap() {
    view = 'map';
    destroyTools();
    const done = totalSolved();
    const pct = Math.round((done / GRAND_TOTAL) * 100);
    const nextIdx = Math.max(0, D.stages.findIndex((s) => !stageComplete(s)));
    const partHtml = D.parts.map((p) => {
      const list = D.stages.map((s, i) => [s, i]).filter(([s]) => s.part === p.n);
      return `<section class="part-block" aria-labelledby="part${p.n}Title">
        <h3 class="part-title" id="part${p.n}Title"><span class="part-num">درس ${fa(p.n)}</span> ${esc(p.title)} <small>${esc(p.pages)}</small></h3>
        <div class="stations-grid">${list.map(([s, i]) => stationCard(s, i, nextIdx)).join('')}</div>
      </section>`;
    }).join('');

    const trip = makeTrip();
    main.innerHTML = `
      <section class="hero-card jg-hero">
        <div>
          <span class="hero-kicker">مطالعات اجتماعی پنجم – درس‌های ۱۴ تا ۱۷</span>
          <h2 class="hero-title">سلام <span class="hw-accent">زائر کوچک</span>! بار سفر را ببند.</h2>
          <p class="hero-sub">با پدر و مادر سارا به سفر حج می‌رویم و دور خانهٔ کعبه طواف می‌کنیم، قبله را با قبله‌نما پیدا می‌کنیم، همراه پیامبر از مکه به مدینه هجرت می‌کنیم و بعد با عماد و مسعود به عراق می‌رویم: دجله و فرات، نجف و کربلا!</p>
          <div class="hero-actions">
            <button type="button" class="btn-primary" id="btnStartNext">🚀 ${done === 0 ? 'شروع سفر زیارتی' : done === GRAND_TOTAL ? 'مرور ایستگاه‌ها' : 'ادامهٔ سفر'}</button>
            <button type="button" class="btn-gold" id="btnOpenCert">🏆 گواهی‌نامهٔ من</button>
          </div>
          <p class="hero-note">درس‌های دیگر مطالعات اجتماعی: <a href="iran-geography.html">ایران‌گرد کوچک</a> – <a href="jahan-gard.html">جهان‌گرد</a> – <a href="kohan-diyar.html">فتح کهن‌دیار</a></p>
        </div>
        ${W() ? W().art('safar', { chips: ['🎮 ' + fa(D.stages.length) + ' ماجراجویی', '🎯 ' + fa(D.stages.length * 2) + ' مأموریت', '⚡ ' + fa(D.stages.length) + ' چالش'] }) : ''}
      </section>

      <section class="profile-bar" aria-label="پروفایل و پیشرفت زائر">
        <form class="profile-form" id="nameForm">
          <label for="studentNameInput"><b>نام زائر:</b></label>
          <input id="studentNameInput" type="text" maxlength="36" value="${esc(profile.name)}" autocomplete="off">
          <button type="submit" class="btn-soft">ثبت نام</button>
        </form>
        <div class="progress-meter-wrap">
          <div class="progress-meter-label">
            <span>رتبه: ${esc(rankTitle())}</span>
            <span>${fa(done)} از ${fa(GRAND_TOTAL)} مرحله (${fa(pct)}٪)</span>
          </div>
          <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="پیشرفت کل سفر زیارتی"><span style="width:${pct}%"></span></div>
        </div>
      </section>

      ${trip ? trip.render() : W() ? W().journey(D.stages.map((u, i) => ({ title: u.title, solved: stageSolvedCount(u), total: stageTotal(u), locked: isLocked(i) })), { word: 'ایستگاه', attr: 'data-open-lesson', nextIdx, done, total: GRAND_TOTAL }) : ''}

      <h2 id="stationsHeading" class="hw-section-title map-heading"><span class="map-heading-ic">${A.icon('kaaba')}</span>نقشهٔ ${fa(D.stages.length)} ایستگاه سفر</h2>
      ${partHtml}

      ${W() ? W().certBanner({ done, total: GRAND_TOTAL, word: 'ایستگاه', taskWord: 'مرحله', attr: 'data-open-lesson', nextIdx }) : ''}
    `;

    $('btnStartNext').onclick = () => (trip ? trip.goNext() : openStation(nextIdx));
    $('btnOpenCert').onclick = renderCertificate;
    W()?.bind(main, { cert: renderCertificate });
    $('nameForm').onsubmit = (e) => {
      e.preventDefault();
      profile.name = String($('studentNameInput').value || '').trim().slice(0, 36) || siteName();
      HC()?.setName(profile.name);
      saveState();
      renderMap();
    };
    main.querySelectorAll('[data-open-lesson],[data-open-play]').forEach((b) => (b.onclick = () => openStation(Number(b.dataset.openPlay ?? b.dataset.openLesson))));
    main.querySelectorAll('[data-open-missions]').forEach((b) => (b.onclick = () => openLesson(Number(b.dataset.openMissions))));
    main.querySelectorAll('[data-open-game]').forEach((b) => (b.onclick = () => openGame(Number(b.dataset.openGame))));
    if (trip) trip.mount(main);
  }

  /* ───────────── پوستهٔ ایستگاه ───────────── */
  const tabPlayLabel = (s) => `🎮 ۱. ماجراجویی ${gameWon(s) ? '★'.repeat(stageStars(s)) : ''}`;
  const tabLessonLabel = (s) => `🎯 ۲. مأموریت‌ها ${missionsDone(s) ? fa(missionsDone(s)) + '/۲' : ''}`;
  const tabGameLabel = (s) => `⚡ ۳. چالش امتحان ${quizOf(s)?.won ? '👑' : ''}`;
  function sideLiveHtml(s) {
    const solved = stageSolvedCount(s);
    const stars = stageStars(s);
    const m = profile.missions[s.id] || {};
    return `<div class="progress-bar" aria-hidden="true"><span style="width:${Math.round((solved / stageTotal(s)) * 100)}%"></span></div>
          <div class="side-row"><span>پیشرفت: <b>${fa(solved)} / ${fa(stageTotal(s))}</b></span><span aria-label="${fa(stars)} ستاره از ۳">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span></div>
          <ul class="jg-side-list">
            <li class="${gameWon(s) ? 'on' : ''}">🎮 بردن ماجراجویی ${gameWon(s) ? '✓' : ''}</li>
            <li class="${m.a ? 'on' : ''}">🎯 مأموریت ۱ ${m.a ? '✓' : ''}</li>
            <li class="${m.b ? 'on' : ''}">🎯 مأموریت ۲ ${m.b ? '✓' : ''}</li>
            <li class="${quizOf(s)?.won ? 'on' : ''} is-bonus">⚡ چالش امتحان (جایزه) ${quizOf(s)?.won ? '👑' : ''}</li>
          </ul>
          <div class="lesson-card-box side-badge"><b>🏅 نشان این ایستگاه:</b><br>${esc(s.badge)} ${stageComplete(s) ? '✅ باز شد!' : '(با بردن ماجراجویی و دو مأموریت باز می‌شود)'}</div>`;
  }
  function refreshStageSide() {
    const s = D.stages[si];
    if ($('sideLive')) $('sideLive').innerHTML = sideLiveHtml(s);
    if ($('tabGame')) $('tabGame').textContent = tabGameLabel(s);
    if ($('tabLesson')) $('tabLesson').textContent = tabLessonLabel(s);
    if ($('tabPlay')) $('tabPlay').textContent = tabPlayLabel(s);
    updateHud();
  }
  function renderStageShell(innerHtml, activeTab) {
    const s = D.stages[si];
    const part = D.parts.find((p) => p.n === s.part);
    return `
      <div class="stage-shell">
        <aside class="stage-side">
          <div class="side-head">
            <span class="station-icon" aria-hidden="true">${A.icon(s.id)}</span>
            <div>
              <small>ایستگاه ${fa(si + 1)} از ${fa(D.stages.length)}</small>
              <h2>${esc(s.title)}</h2>
            </div>
          </div>
          <p class="side-meta">درس ${fa(s.part)}: ${esc(part ? part.title : '')} – ${esc(s.pages)}</p>
          <div id="sideLive">${sideLiveHtml(s)}</div>
          <button type="button" id="sideBackMap">🗺️ بازگشت به نقشهٔ سفر</button>
        </aside>
        <section class="stage-paper">
          <div class="mode-tabs" role="tablist" aria-label="بخش‌های ایستگاه">
            <button type="button" role="tab" class="mode-tab mode-tab-game" id="tabPlay" aria-selected="${activeTab === 'play'}">${tabPlayLabel(s)}</button>
            <button type="button" role="tab" class="mode-tab" id="tabLesson" aria-selected="${activeTab === 'lesson'}">${tabLessonLabel(s)}</button>
            <button type="button" role="tab" class="mode-tab" id="tabGame" aria-selected="${activeTab === 'game'}">${tabGameLabel(s)}</button>
          </div>
          ${innerHtml}
        </section>
      </div>`;
  }
  function bindShellButtons() {
    if ($('sideBackMap')) $('sideBackMap').onclick = renderMap;
    if ($('tabPlay')) $('tabPlay').onclick = () => openPlay(si);
    if ($('tabLesson')) $('tabLesson').onclick = () => openLesson(si);
    if ($('tabGame')) $('tabGame').onclick = () => openGame(si);
  }
  function destroyTools(keepNarration) {
    if (!keepNarration) stopNarration();
    try { sceneApi?.destroy(); } catch { /* اختیاری */ }
    sceneApi = null;
    arcadeApi?.destroy();
    arcadeApi = null;
    playApi?.destroy();
    playApi = null;
  }

  /* ───────────── ورود به ایستگاه: اول ماجراجویی ───────────── */
  function openStation(stageIndex) { openPlay(stageIndex); }
  function markSeen(s) {
    if (!profile.lessons[s.id]) { profile.lessons[s.id] = true; profile.xp += 15; saveState(); }
  }

  /* ───────────── ماجراجویی حرکتی ایستگاه (SafarPlay) ───────────── */
  function openPlay(stageIndex, autoStart) {
    if (isLocked(stageIndex)) { lockedNotice(stageIndex); renderMap(); return; }
    si = stageIndex;
    const s = D.stages[si];
    destroyTools();
    view = 'play';
    markSeen(s);
    stageStartedAt = Date.now();
    const startedAt = Date.now();
    main.innerHTML = renderStageShell('<div id="playMount" class="play-mount"></div>', 'play');
    bindShellButtons();
    if (!window.SafarPlay) { $('playMount').innerHTML = '<p class="feedback-box">بازی بارگذاری نشد؛ صفحه را دوباره باز کن.</p>'; return; }
    const title = window.SafarPlay.GAMES[s.id]?.title || s.title;
    playApi = window.SafarPlay.mount($('playMount'), s, {
      best: gameOf(s)?.best || 0,
      sound: playTone,
      soundOn: () => profile.sound,
      toggleSound: () => { profile.sound = !profile.sound; applyPrefs(); saveState(); if (profile.sound) playTone('coin'); return profile.sound; },
      onAnswer: (ok) => {
        profile.combo = ok ? profile.combo + 1 : 0;
        if (profile.combo > profile.bestCombo) profile.bestCombo = profile.combo;
        updateHud();
      },
      onFinish: (r) => {
        const wasComplete = stageComplete(s);
        const g = gameOf(s) || { won: false, stars: 0, best: 0, plays: 0 };
        const firstWin = r.won && !g.won;
        g.plays += 1;
        if (r.won) { g.won = true; g.stars = Math.max(g.stars, r.stars); }
        g.best = Math.max(g.best, r.score);
        profile.games[s.id] = g;
        profile.xp += Math.round(r.score / 4) + (firstWin ? 30 : 0);
        if (r.won) {
          const d = new Date();
          const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          profile.daily[day] = (profile.daily[day] || 0) + 1;
        }
        saveState();
        refreshStageSide();
        HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: s.title + ' — ماجراجویی «' + title + '»', stageId: s.id + ':game', solved: r.correct, total: r.total, stars: r.stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - startedAt) / 1000, startedAt });
        if (firstWin && !wasComplete && stageComplete(s)) companionAfterComplete(s);
        else if (firstWin) HC()?.say?.((si < D.stages.length - 1 ? 'آفرین! ماجراجویی را بردی و ایستگاه بعدی باز شد 🐪' : 'آفرین! ماجراجویی آخر را هم بردی 🐪') + (missionsDone(s) < 2 ? ' مأموریت‌های این ایستگاه را هم انجام بده تا نشانش را بگیری.' : ''), 'happy');
        else if (!r.won) HC()?.say?.('اشکالی ندارد! پیام‌های بالای صحنه را بخوان و دوباره امتحان کن؛ هر بار راه کمی فرق می‌کند.', 'thinking');
      },
      extra: (won) => {
        const hasNext = si < D.stages.length - 1;
        const items = [];
        if (won && missionsDone(s) < 2) items.push({ label: '🎯 مأموریت‌های ایستگاه', fn: () => openLesson(si) });
        if (won && hasNext) items.push({ label: '🚀 ایستگاه بعدی ←', fn: () => openStation(si + 1) });
        if (won && !hasNext) items.push({ label: '🏆 گواهی‌نامه', fn: renderCertificate });
        items.push({ label: '⚡ چالش امتحان', fn: () => openGame(si) });
        items.push({ label: '🗺️ نقشه', fn: renderMap });
        return items;
      }
    });
    if (autoStart) playApi?.start();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ───────────── مأموریت‌های صحنه‌ای (۲ مأموریت) ───────────── */
  function openLesson(stageIndex) {
    if (isLocked(stageIndex)) { lockedNotice(stageIndex); renderMap(); return; }
    si = stageIndex;
    view = 'lesson';
    const m = profile.missions[D.stages[si].id] || {};
    lessonStep = m.a && !m.b ? 1 : 0;
    markSeen(D.stages[si]);
    drawLesson();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }


  function missionBox(which, s) {
    const done = Boolean(profile.missions[s.id]?.[which]);
    return `<div class="lesson-visual-box lz-mission-box jg-mission ${done ? 'is-done' : ''}" id="missionBox">
      <p class="lz-mission"><span class="lz-tag">🎯 مأموریت ${which === 'a' ? '۱' : '۲'}</span><span class="jg-mission-text">${esc(which === 'a' ? s.lesson.missionA : s.lesson.missionB)}</span><span class="jg-mission-ok" aria-live="polite">${done ? '✓ انجام شد' : ''}</span></p>
      <div id="sceneMount" class="jg-scene-mount"></div>
    </div>`;
  }
  function missionDone(which) {
    const s = D.stages[si];
    const m = profile.missions[s.id] || { a: false, b: false };
    const wasComplete = stageComplete(s);
    const first = !m[which];
    m[which] = true;
    profile.missions[s.id] = m;
    if (first) profile.xp += 10;
    saveState();
    refreshStageSide();
    playTone('mission');
    const box = $('missionBox');
    if (box) {
      box.classList.add('is-done', 'is-celebrate');
      const ok = box.querySelector('.jg-mission-ok');
      if (ok) ok.textContent = first ? '✓ انجام شد! +۱۰' : '✓ انجام شد';
    }
    const nb = $('btnNextLesson');
    if (nb) nb.classList.add('is-ready');
    if (first) HC()?.say?.(which === 'a' ? 'آفرین! مأموریت اول را انجام دادی؛ برو سراغ مأموریت دوم 🎯' : 'عالی! مأموریت دوم هم انجام شد. حالا چالش امتحان را امتحان کن ⚡', 'happy');
    if (first && !wasComplete && stageComplete(s)) companionAfterComplete(s);
  }

  function splitStory(t) {
    const m = String(t).match(/^(.+?[.!؟?])\s+([\s\S]+)$/);
    return m ? [m[1], m[2]] : [t, ''];
  }
  function drawLesson() {
    const s = D.stages[si];
    destroyTools(narrId === s.id);
    if (lessonStep > 1) lessonStep = 1;
    const m = profile.missions[s.id] || {};
    const [first, rest] = splitStory(s.lesson.story);
    main.innerHTML = renderStageShell(`
      <div class="lz-hakim lz-hakim-sm sp-storybar">
        <span class="lz-face" data-hk-face="wise" aria-hidden="true"></span>
        <div class="lz-bubble">
          <b class="lz-who">حکیم می‌گوید:</b>
          <p>${esc(first)}</p>
          ${rest ? `<details class="sp-more"><summary>📜 بقیهٔ قصه را بخوان</summary><p>${esc(rest)}</p></details>` : ''}
          <button type="button" class="lz-speak" id="btnSpeakLesson" aria-pressed="false"><span class="lz-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>🔊 بشنو، حکیم برایت تعریف می‌کند</button>
        </div>
      </div>
      <div class="sp-mtabs" role="group" aria-label="مأموریت‌های این ایستگاه">
        ${['a', 'b'].map((k, i) => `<button type="button" class="sp-mtab ${lessonStep === i ? 'active' : ''} ${m[k] ? 'done' : ''}" data-lstep="${i}" aria-current="${lessonStep === i ? 'step' : 'false'}">${m[k] ? '✅' : '🎯'} مأموریت ${fa(i + 1)}</button>`).join('')}
      </div>
      ${missionBox(lessonStep === 0 ? 'a' : 'b', s)}
      <div class="action-row">
        <button type="button" id="btnPrevLesson">${lessonStep === 0 ? '→ ماجراجویی' : '→ مأموریت ۱'}</button>
        <button type="button" class="btn-primary ${profile.missions[s.id]?.[lessonStep === 0 ? 'a' : 'b'] ? 'is-ready' : ''}" id="btnNextLesson">${lessonStep === 0 ? 'مأموریت ۲ ←' : '⚡ چالش امتحان ←'}</button>
      </div>`, 'lesson');

    bindShellButtons();
    window.HakimCompanion?.paintFaces?.(main);
    if ($('sceneMount') && S) {
      const which = lessonStep === 0 ? 'a' : 'b';
      sceneApi = S.mount($('sceneMount'), s.id, lessonStep, { sound: playTone, mission: () => missionDone(which) });
    }
    main.querySelectorAll('[data-lstep]').forEach((b) => (b.onclick = () => { lessonStep = Number(b.dataset.lstep); playTone('tap'); drawLesson(); }));
    if ($('btnSpeakLesson')) {
      $('btnSpeakLesson').onclick = () => toggleNarration(s.id);
      if (narr && narrId === s.id && !narr.paused) narrUi(true);
    }
    $('btnPrevLesson').onclick = () => { if (lessonStep > 0) { lessonStep--; drawLesson(); } else openPlay(si); };
    $('btnNextLesson').onclick = () => {
      if (lessonStep < 1) { lessonStep++; playTone('coin'); drawLesson(); window.scrollTo({ top: Math.min(window.scrollY, main.offsetTop), behavior: 'smooth' }); return; }
      openGame(si);
    };
  }

  /* ───────────── چالش امتحان (آرکید سؤالی، اختیاری) ───────────── */
  function reviewCard(s) {
    return `<details class="sp-review">
      <summary>📜 کارت مرور امتحان <small>(قانون طلایی، نکته‌ها و تله)</small></summary>
      <div class="lz-rule lz-rule-sm"><span class="lz-rule-tag">🔑 قانون طلایی</span><p class="lz-rule-text">${esc(s.lesson.rule)}</p></div>
      <ul class="jg-points">${s.lesson.points.map(([ic, t]) => `<li><span class="jg-point-ic" aria-hidden="true">${A.icon(ic)}</span><span>${esc(t)}</span></li>`).join('')}</ul>
      <div class="lz-trap ${trapOpen ? 'is-open' : ''}">${trapOpen
        ? `<div class="lz-trap-reveal" role="status"><b>⚠️ تله این است:</b><p>${esc(s.lesson.trap)}</p></div>`
        : '<button type="button" class="lz-trap-btn" id="btnTrap">🪤 حکیم یک تله پنهان کرده؛ نشانم بده</button>'}</div>
    </details>`;
  }
  function openGame(stageIndex, autoStart) {
    if (isLocked(stageIndex)) { lockedNotice(stageIndex); renderMap(); return; }
    const s = D.stages[stageIndex];
    si = stageIndex;
    destroyTools();
    view = 'game';
    trapOpen = false;
    markSeen(s);
    const startedAt = Date.now();
    main.innerHTML = renderStageShell(`${reviewCard(s)}<div id="arcadeMount" class="arcade-mount"></div>`, 'game');
    bindShellButtons();
    const bindTrap = () => { if ($('btnTrap')) $('btnTrap').onclick = () => { trapOpen = true; playTone('coin'); const box = main.querySelector('.lz-trap'); box.classList.add('is-open'); box.innerHTML = `<div class="lz-trap-reveal" role="status" tabindex="-1"><b>⚠️ تله این است:</b><p>${esc(s.lesson.trap)}</p></div>`; box.firstElementChild.focus(); }; };
    bindTrap();
    if (!window.SafarArcade) { $('arcadeMount').innerHTML = '<p class="feedback-box">بازی بارگذاری نشد؛ صفحه را دوباره باز کن.</p>'; return; }
    const title = window.SafarArcade.GAMES[s.id]?.title || s.title;
    arcadeApi = window.SafarArcade.mount($('arcadeMount'), s, {
      best: quizOf(s)?.best || 0,
      sound: playTone,
      soundOn: () => profile.sound,
      toggleSound: () => { profile.sound = !profile.sound; applyPrefs(); saveState(); if (profile.sound) playTone('coin'); return profile.sound; },
      onAnswer: (ok) => {
        profile.combo = ok ? profile.combo + 1 : 0;
        if (profile.combo > profile.bestCombo) profile.bestCombo = profile.combo;
        updateHud();
      },
      onFinish: (r) => {
        const q = quizOf(s) || { won: false, stars: 0, best: 0, plays: 0 };
        const firstWin = r.won && !q.won;
        q.plays += 1;
        if (r.won) { q.won = true; q.stars = Math.max(q.stars, r.stars); }
        q.best = Math.max(q.best, r.score);
        profile.quiz[s.id] = q;
        profile.xp += Math.round(r.score / 2) + (firstWin ? 20 : 0);
        saveState();
        refreshStageSide();
        HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: s.title + ' — چالش «' + title + '»', stageId: s.id + ':quiz', solved: r.correct, total: r.total, stars: r.stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - startedAt) / 1000, startedAt });
        if (firstWin) HC()?.say?.('تاج چالش این ایستگاه مال تو شد 👑 برای امتحان آماده‌ای!', 'happy');
        else if (!r.won) HC()?.say?.('اشکالی ندارد! کارت مرور بالای صفحه را باز کن و دوباره امتحان کن؛ هر بار سؤال‌ها تازه‌اند.', 'thinking');
      },
      extra: (won) => {
        const items = [];
        if (!gameWon(s)) items.push({ label: '🎮 ماجراجویی', fn: () => openPlay(si) });
        else if (si < D.stages.length - 1) items.push({ label: '🚀 ایستگاه بعدی ←', fn: () => openStation(si + 1) });
        if (missionsDone(s) < 2) items.push({ label: '🎯 مأموریت‌ها', fn: () => openLesson(si) });
        if (!won) items.push({ label: '📜 کارت مرور', fn: () => { const d = main.querySelector('.sp-review'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth' }); d.querySelector('summary')?.focus(); } } });
        items.push({ label: '🗺️ نقشه', fn: renderMap });
        return items;
      }
    });
    if (autoStart) arcadeApi?.start();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ───────────── گواهی‌نامه ───────────── */
  function renderCertificate() {
    view = 'cert';
    destroyTools();
    const done = totalSolved();
    const pct = Math.round((done / GRAND_TOTAL) * 100);
    const stars = totalStars();
    const mastered = D.stages.filter((s) => stageComplete(s)).length;
    const gamesWon = D.stages.filter((s) => gameWon(s)).length;
    const missions = D.stages.reduce((sum, s) => sum + missionsDone(s), 0);
    const finished = done === GRAND_TOTAL;
    main.innerHTML = `
      <div class="action-row no-print cert-actions">
        <button type="button" id="certBackMap">🗺️ بازگشت به نقشهٔ سفر</button>
        <button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button>
      </div>
      <div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'سفر زیارتی',
      program: 'مدرسهٔ مطالعات اجتماعی پایهٔ پنجم',
      subtitle: finished ? 'استادی فصل زیارت مکان‌های مقدّس — درس‌های ۱۴ تا ۱۷' : 'پیشرفت در فصل زیارت مکان‌های مقدّس — درس‌های ۱۴ تا ۱۷',
      name: profile.name,
      number: `HK-SZ5-${fa(done)}-${fa(stars)}`,
      accent: '#7c2d12', accent2: '#b8860b',
      course: 'دورهٔ آموزشی تعاملی «سفر زیارتی» (مطالعات اجتماعی پنجم: بازگشت از سفر حج، مدینه شهر پیامبر، سفر به کربلا ۱ و ۲)',
      achievement: finished ? 'همهٔ ' + fa(D.stages.length) + ' ایستگاه، ' + fa(D.stages.length * 2) + ' مأموریت و ' + fa(D.stages.length) + ' بازی آن را با موفقیت به پایان رسانده' : fa(gamesWon) + ' بازی و ' + fa(missions) + ' مأموریت از آن (' + fa(pct) + '٪) را با موفقیت پشت سر گذاشته',
      stats: [
        { icon: '🎮', value: fa(gamesWon) + ' / ' + fa(D.stages.length), label: 'بازی برده‌شده' },
        { icon: '🎯', value: fa(missions) + ' / ' + fa(D.stages.length * 2), label: 'مأموریت درسنامه' },
        { icon: '⭐', value: fa(stars) + ' / ' + fa(D.stages.length * 3), label: 'ستارهٔ مهارت' },
        { icon: '🏅', value: fa(mastered) + ' / ' + fa(D.stages.length), label: 'نشان ایستگاه' }
      ],
      skillsTitle: 'کارنامهٔ مهارت‌های زائر کوچک',
      skills: D.stages.map((s) => ({ title: s.title, sub: s.topic + ' — بازی: ' + (gameWon(s) ? '★'.repeat(stageStars(s)) : 'نبرده') + '، مأموریت ' + fa(missionsDone(s)) + ' از ۲', done: stageComplete(s) })),
      quote: finished ? 'آفرین زائر کوچک! از طواف کعبه و قبله‌یابی تا هجرت به مدینه و زیارت نجف و کربلا، ماجرای اسلام را قدم‌به‌قدم دیدی و شناختی.' : 'هر ایستگاهی که کامل شود، یک نشان 🏅 کنار مهارتش می‌نشیند. درسنامه و دو مأموریت، بعد بازی ایستگاه؛ ادامه بده!',
      seal: { label: 'زائر کوچک', sub: finished ? 'مهر استادی' : 'مهر پیشرفت' }
    });
    W()?.bind(main, {});
    $('certBackMap').onclick = renderMap;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
  }

  /* ───────────── نوار ابزار ───────────── */
  if ($('mapNavBtn')) $('mapNavBtn').onclick = renderMap;
  if ($('certNavBtn')) $('certNavBtn').onclick = renderCertificate;
  if ($('themeBtn')) $('themeBtn').onclick = () => { profile.theme = profile.theme === 'night' ? 'light' : 'night'; applyPrefs(); saveState(); };
  if ($('soundBtn')) $('soundBtn').onclick = () => { profile.sound = !profile.sound; applyPrefs(); saveState(); if (profile.sound) playTone('tap'); };
  const SCALES = [0.92, 1, 1.1, 1.2];
  if ($('fontBigger')) $('fontBigger').onclick = () => { const i = Math.min(SCALES.length - 1, SCALES.indexOf(profile.scale) + 1); profile.scale = SCALES[i >= 0 ? i : 1]; applyPrefs(); saveState(); };
  if ($('fontSmaller')) $('fontSmaller').onclick = () => { const i = Math.max(0, SCALES.indexOf(profile.scale) - 1); profile.scale = SCALES[i >= 0 ? i : 1]; applyPrefs(); saveState(); };
  if ($('helpBtn') && $('helpDialog')) $('helpBtn').onclick = () => $('helpDialog').showModal?.();
  if ($('closeHelpBtn') && $('helpDialog')) $('closeHelpBtn').onclick = () => $('helpDialog').close?.();

  window.addEventListener('pagehide', saveState);
  applyPrefs();
  updateHud();

  const baseHome = renderMap;
  renderMap = function () {
    baseHome();
    const hc = HC();
    if (!hc) return;
    const done = totalSolved();
    const next = D.stages.find((u) => !stageComplete(u));
    const msg = done === 0
      ? 'سفر زیارتی‌مان شروع می‌شود! در هر ایستگاه اول یک ماجراجویی بازی کن، بعد مأموریت‌ها و چالش امتحان. بردن ماجراجویی، ایستگاه بعدی را باز می‌کند.'
      : done >= GRAND_TOTAL
        ? 'همهٔ ایستگاه‌ها را تمام کرده‌ای! گواهی‌نامه‌ات را چاپ کن و رکورد بازی‌ها را بشکن.'
        : fa(done) + ' مرحله از ' + fa(GRAND_TOTAL) + ' را پشت سر گذاشته‌ای. ادامهٔ سفر: «' + (next ? next.title : '') + '».';
    hc.decorateHome(main, msg);
  };
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-journey.mp3', name: profile.name, intro: 'سلام زائر کوچک! من حکیمم. امروز با هم به سفر حج می‌رویم، قبله را پیدا می‌کنیم، همراه پیامبر به مدینه هجرت می‌کنیم و بعد به نجف و کربلا سر می‌زنیم. آماده‌ای؟' });
  renderMap();

  window.SafarApp = {
    getState: () => profile,
    openLesson,
    openPlay: (a, b) => openPlay(a, b),
    openStation,
    openGame: (a, b) => openGame(a, b),
    renderMap: () => renderMap(),
    renderCertificate,
    missionDone,
    get view() { return view; },
    get playApi() { return playApi; },
    get step() { return lessonStep; }
  };
})();
