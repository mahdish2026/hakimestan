/* عددستان — موتور درسنامهٔ تعاملی، بازی ایستگاه (آرکید)، سؤال‌های طلایی کتاب، آزمایشگاه عدد و گواهی‌نامه
   فصل اول ریاضی پنجم: یادآوری عددنویسی و محاسبات عددی + معرفی میلیارد */
(function () {
  'use strict';

  const D = window.AdadData;
  const K = window.AdadKit;
  const GAME_ID = 'math-adad';
  const STORAGE_KEY = 'hakim.adad.v1';
  const DEFAULT_NAME = 'عددشناس جوان';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');

  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g, '٫');
  const fmt = (n) => K.fmt(n);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const allTasks = D.stages.flatMap((s) => s.tasks);
  const siteName = () => (window.HakimStudent ? HakimStudent.name(DEFAULT_NAME) : DEFAULT_NAME);

  /* ───────────── وضعیت و ذخیره ───────────── */
  function defaultState() {
    return { version: 1, name: DEFAULT_NAME, done: {}, lessons: {}, games: {}, xp: 0, combo: 0, bestCombo: 0, sound: false, theme: 'light', scale: 1, daily: {} };
  }
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') { const b = defaultState(); b.name = siteName(); return b; }
      const base = defaultState();
      base.name = String(raw.name || siteName()).trim().slice(0, 36) || siteName();
      if (raw.done && typeof raw.done === 'object') {
        for (const t of allTasks) if (raw.done[t.id]?.ok) base.done[t.id] = { ok: true, guided: Boolean(raw.done[t.id].guided) };
      }
      if (raw.lessons && typeof raw.lessons === 'object') for (const s of D.stages) if (raw.lessons[s.id]) base.lessons[s.id] = true;
      if (raw.games && typeof raw.games === 'object') {
        for (const s of D.stages) {
          const g = raw.games[s.id];
          if (!g || typeof g !== 'object') continue;
          const n = (v, max) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
          base.games[s.id] = { won: Boolean(g.won), stars: g.won ? Math.max(1, n(g.stars, 3)) : 0, best: n(g.best, 9999), plays: n(g.plays, 99999) };
        }
      }
      base.xp = Number.isFinite(raw.xp) ? Math.max(0, Math.min(99999, Math.round(raw.xp))) : 0;
      base.bestCombo = Number.isFinite(raw.bestCombo) ? Math.max(0, Math.min(999, Math.round(raw.bestCombo))) : 0;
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
    HS.onChange((n) => {
      if (!n || n === profile.name) return;
      profile.name = n;
      saveState();
      if ($('studentNameInput')) renderMap();
    });
  })();

  let view = 'map';
  let si = 0;
  let qi = 0;
  let lessonStep = 0;
  let stageStartedAt = Date.now();
  let taskSolved = false;
  let taskGuided = false;
  let taskAttempts = 0;
  let stepsShown = 0;
  let selectedChoice = null;
  let answerDraft = '';
  let labApi = null;
  let demoApi = null;

  window.HakimPlay && HakimPlay.track({
    theme: 'adad',
    before: '#main .task-prompt-box',
    progress: () => (document.querySelector('#main .task-prompt-box') && D.stages[si] ? { done: stageSolvedCount(D.stages[si]), total: D.stages[si].tasks.length, key: 'q' + si } : null)
  });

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
    tap: [[460, 0, 0.12, 'sine', 0.05]],
    step: [[392, 0, 0.14, 'sine', 0.06], [494, 0.08, 0.16, 'sine', 0.06]],
    win: [[523.25, 0, 0.16, 'sine', 0.06], [659.25, 0.08, 0.16, 'sine', 0.06], [783.99, 0.16, 0.2, 'sine', 0.06]],
    err: [[250, 0, 0.16, 'sine', 0.06], [210, 0.08, 0.18, 'sine', 0.06]],
    coin: [[988, 0, 0.08, 'square', 0.035], [1319, 0.07, 0.22, 'square', 0.035]],
    combo: [[988, 0, 0.07, 'square', 0.035], [1319, 0.06, 0.07, 'square', 0.035], [1760, 0.12, 0.24, 'square', 0.03]],
    fanfare: [[523.25, 0, 0.14, 'triangle', 0.08], [659.25, 0.12, 0.14, 'triangle', 0.08], [783.99, 0.24, 0.14, 'triangle', 0.08], [1046.5, 0.36, 0.5, 'triangle', 0.09], [783.99, 0.36, 0.5, 'sine', 0.04]],
    lose: [[392, 0, 0.2, 'triangle', 0.07], [330, 0.18, 0.2, 'triangle', 0.07], [262, 0.36, 0.42, 'triangle', 0.07]]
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


  /* ───────── صدا: فایل‌های آماده با گویندهٔ فارسی (audio/*.mp3، ساخته با tools/adad-voice.cjs) ─────────
     LNN-s داستان درسنامه، LNN-w قاعده و نمونه، t-<id> صورت سؤال، num-<n> خواندن عددِ جمعیت (kit.js).
     گفتار مرورگر به کار نمی‌رود (فارسی را عربی می‌خواند و عددهای بزرگ را غلط). */
  const AUDIO_DIR = 'math-adad/audio/';
  const voice = { a: null, key: '', btn: null };
  function voiceBtn(b, on) {
    if (!b || !b.isConnected) return;
    if (!b.dataset.label) b.dataset.label = b.textContent;
    b.classList.toggle('playing', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '⏹ توقف' : b.dataset.label;
  }
  function hushVoice() {
    if (voice.a) { voice.a.onended = voice.a.onerror = null; try { voice.a.pause(); } catch {} }
    voiceBtn(voice.btn, false); voice.key = ''; voice.btn = null;
    try { HC()?.duckMusic?.(false); } catch {}
  }
  function playClip(key, btn, fallbackText) {
    if (voice.key === key) { hushVoice(); return; } // دکمهٔ «توقف»
    hushVoice();
    const a = voice.a || (voice.a = new Audio());
    voice.key = key; voice.btn = btn; voiceBtn(btn, true);
    try { HC()?.duckMusic?.(true); } catch {}
    const done = () => { if (voice.key === key) hushVoice(); };
    const fail = () => { if (voice.key !== key) return; done(); if (fallbackText) HC()?.say?.(String(fallbackText).slice(0, 180), 'wise'); };
    a.onended = done; a.onerror = fail;
    a.src = AUDIO_DIR + key + '.mp3';
    try { const pr = a.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'NotAllowedError') done(); else fail(); }); } catch { fail(); }
  }
  window.MathAdadVoice = { play: playClip, hush: hushVoice };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hushVoice(); });


  /* پیشرفت هر ایستگاه = بردن بازی ایستگاه + سؤال‌های طلایی کتاب؛ ستاره‌ها از بازی می‌آیند (جان‌های باقی‌مانده) */
  const tasksSolved = (stage) => stage.tasks.filter((t) => profile.done[t.id]?.ok).length;
  const gameOf = (stage) => profile.games[stage.id] || null;
  const gameWon = (stage) => Boolean(gameOf(stage)?.won);
  const stageSolvedCount = (stage) => tasksSolved(stage) + (gameWon(stage) ? 1 : 0);
  const stageTotal = (stage) => stage.tasks.length + 1;
  const stageComplete = (stage) => stageSolvedCount(stage) === stageTotal(stage);
  const GRAND_TOTAL = D.stages.reduce((sum, st) => sum + stageTotal(st), 0);
  const totalSolved = () => D.stages.reduce((sum, st) => sum + stageSolvedCount(st), 0);
  const stageStars = (stage) => (gameWon(stage) ? Math.max(1, Math.min(3, gameOf(stage).stars || 1)) : 0);
  const totalStars = () => D.stages.reduce((sum, s) => sum + stageStars(s), 0);
  function rankTitle() {
    const pct = (totalSolved() / GRAND_TOTAL) * 100;
    if (pct >= 100) return 'فرمانروای میلیاردها 👑';
    if (pct >= 70) return 'استاد ردهٔ میلیون 🌟';
    if (pct >= 35) return 'سوار ماشین ×۱۰ 🚀';
    return 'کاوشگر جدول ارزش مکانی 🌱';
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
  function reportUnit(unit) {
    const hc = HC();
    if (!hc) return;
    const solved = stageSolvedCount(unit);
    const guided = unit.tasks.filter((x) => profile.done[x.id]?.guided).length;
    const stars = stageStars(unit);
    hc.reportStage({ gameId: GAME_ID, name: profile.name, stage: unit.title, stageId: unit.id, solved, total: stageTotal(unit), stars, guided, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
  }
  function companionAfterSolve(unit, wasSolvedBefore) {
    if (!stageComplete(unit)) return;
    const hc = HC();
    const perfect = stageStars(unit) === 3 && unit.tasks.every((x) => profile.done[x.id]?.ok && !profile.done[x.id].guided);
    const allDone = totalSolved() === GRAND_TOTAL;
    if (hc) {
      if (allDone) hc.finish('آفرین ' + profile.name + '! همهٔ ایستگاه‌های عددستان را فتح کردی؛ گواهی‌نامه‌ات آماده است 🏆');
      else hc.stageDone(unit.title, perfect);
      reportUnit(unit);
    }
    const w = W();
    if (!w || wasSolvedBefore) return;
    const stars = stageStars(unit);
    const nextIdx = D.stages.findIndex((u) => !stageComplete(u));
    const word = 'ایستگاه';
    setTimeout(() => w.celebrate({
      key: GAME_ID + ':' + unit.id,
      word,
      title: unit.title,
      stars,
      badge: unit.badge || '',
      isFinal: allDone,
      text: allDone ? 'همهٔ ایستگاه‌ها را کامل کردی؛ حالا عددهای میلیاردی را مثل آب خوردن می‌خوانی و می‌نویسی!' :
        stars === 3 ? 'بی‌نقص! بازی را با هر سه جان بردی و سؤال‌های طلایی کتاب را هم حل کردی.' :
        'آفرین! این ایستگاه را کامل کردی. بازی را دوباره با جان‌های بیشتر ببر تا ستاره‌هایت کامل شود.',
      onNext: nextIdx > -1 ? () => openLesson(nextIdx) : null,
      nextLabel: nextIdx > -1 ? word + ' بعدی ←' : '',
      onMap: () => renderMap(),
      onCert: () => renderCertificate()
    }), 700);
  }

  /* ───────────── قفل ایستگاه‌ها ───────────── */
  function unitsInfo() {
    /* بردن بازی ایستگاه، ایستگاه بعدی را باز می‌کند (سؤال‌های طلایی برای ستاره و نشان‌اند) */
    return D.stages.map((st) => ({ solved: gameWon(st) ? stageTotal(st) : stageSolvedCount(st), total: stageTotal(st), seen: Boolean(profile.lessons[st.id]) }));
  }
  function isLocked(idx) {
    const u = unitsInfo();
    if (W() && W().isLocked) return W().isLocked(u, idx);
    return idx > 0 && !u[idx].seen && !u[idx].solved && u[idx - 1].solved < u[idx - 1].total;
  }
  function lockedNotice(idx) {
    const msg = 'این ایستگاه هنوز قفل است؛ اول ایستگاه «' + (W() ? W().shortTitle(D.stages[idx - 1].title) : D.stages[idx - 1].title) + '» را کامل کن 🔒';
    if (W()?.toast) W().toast(msg); else HC()?.say?.(msg);
  }

  /* ───────────── نقشه ───────────── */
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
        <span class="station-icon" aria-hidden="true">${K.icon(s.id, s.icon)}${hw ? hw.num : ''}</span>
        <span class="station-stars" aria-label="${fa(stars)} از ۳ ستاره">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
      </div>
      <span class="station-pages">ایستگاه ${fa(idx + 1)} – ${esc(s.pages)}</span>
      <h3>${esc(s.title)}</h3>
      ${hw ? hw.badge : ''}
      <p class="station-topic">${esc(s.topic)}</p>
      ${hw ? hw.bar : ''}
      <div class="station-foot">
        <small class="station-progress"><span>🎮 بازی: <b>${won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'هنوز نبردی'}</b></span><span>⭐ سؤال طلایی: <b>${fa(tasksSolved(s))}/${fa(s.tasks.length)}</b></span></small>
        <div class="station-btns">
          ${locked ? `<button type="button" class="btn-soft" data-open-lesson="${idx}" aria-label="ایستگاه ${fa(idx + 1)} قفل است؛ اول ایستگاه قبلی را کامل کن">🔒 قفل</button>` :
            seen ? `<button type="button" class="btn-soft" data-open-lesson="${idx}">📖 درس</button>
          <button type="button" class="btn-soft" data-open-tasks="${idx}">⭐ سؤال‌ها</button>
          <button type="button" class="btn-primary" data-open-game="${idx}">🎮 ${won ? 'دوباره بازی' : 'بازی ←'}</button>` :
            `<button type="button" class="btn-primary" data-open-lesson="${idx}">📖 شروع با درسنامه ←</button>`}
        </div>
      </div>
    </article>`;
  }

  function renderMap() {
    hushVoice();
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

    main.innerHTML = `
      <section class="hero-card">
        <div>
          <span class="hero-kicker">فصل اول ریاضی پنجم – عدد و الگوهای عددی</span>
          <h2 class="hero-title">به سرزمین <span class="hw-accent">«عددستان»</span> خوش آمدی!</h2>
          <p class="hero-sub">از جدول ارزش مکانی و ماشین ×۱۰ شروع می‌کنیم و قدم‌به‌قدم تا «یک میلیارد» بالا می‌رویم. در هر ایستگاه اول درس کوتاه را با دست خودت امتحان کن، بعد بازی ایستگاه را ببر و رکورد بزن؛ آخر هم سه سؤال طلایی کتاب!</p>
          <div class="hero-actions">
            <button type="button" class="btn-primary" id="btnStartNext">🚀 ${done === 0 ? 'شروع از ایستگاه اول' : done === GRAND_TOTAL ? 'مرور ایستگاه‌ها' : 'ادامهٔ مسیر یادگیری'}</button>
            <button type="button" class="btn-soft" id="btnOpenStudio">🧪 آزمایشگاه آزاد عدد</button>
            <button type="button" class="btn-gold" id="btnOpenCert">🏆 گواهی‌نامهٔ من</button>
          </div>
          <p class="hero-note">بقیهٔ فصل اول هم بازی خودش را دارد: <a href="math-learning-1.html">تقسیم چکشی</a> – <a href="math-time-mission.html">عددهای مرکب</a> – <a href="math-olgoha.html">الگوها</a></p>
        </div>
        ${W() ? W().art('adad', { chips: ['🔢 ' + fa(D.stages.length) + ' ایستگاه', '🎮 ' + fa(D.stages.length) + ' بازی', '⭐ ' + fa(allTasks.length) + ' سؤال طلایی'] }) : ''}
      </section>

      <section class="profile-bar" aria-label="پروفایل و پیشرفت قهرمان">
        <form class="profile-form" id="nameForm">
          <label for="studentNameInput"><b>نام قهرمان:</b></label>
          <input id="studentNameInput" type="text" maxlength="36" value="${esc(profile.name)}" autocomplete="off">
          <button type="submit" class="btn-soft">ثبت نام</button>
        </form>
        <div class="progress-meter-wrap">
          <div class="progress-meter-label">
            <span>رتبه: ${esc(rankTitle())}</span>
            <span>${fa(done)} از ${fa(GRAND_TOTAL)} مرحله (${fa(pct)}٪)</span>
          </div>
          <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="پیشرفت کل عددستان"><span style="width:${pct}%"></span></div>
        </div>
      </section>

      ${W() ? W().journey(D.stages.map((u, i) => ({ title: u.title, solved: stageSolvedCount(u), total: stageTotal(u), locked: isLocked(i) })), { word: 'ایستگاه', attr: 'data-open-lesson', nextIdx, done, total: GRAND_TOTAL }) : ''}

      <h2 id="stationsHeading" class="hw-section-title map-heading"><span class="map-heading-ic">${K.icon('map')}</span>نقشهٔ ${fa(D.stages.length)} ایستگاه عددستان</h2>
      ${partHtml}

      ${W() ? W().certBanner({ done, total: GRAND_TOTAL, word: 'ایستگاه', taskWord: 'مرحله', attr: 'data-open-lesson', nextIdx }) : ''}
    `;

    $('btnStartNext').onclick = () => openLesson(nextIdx);
    $('btnOpenStudio').onclick = renderStudio;
    $('btnOpenCert').onclick = renderCertificate;
    W()?.bind(main, { cert: renderCertificate });
    $('nameForm').onsubmit = (e) => {
      e.preventDefault();
      profile.name = String($('studentNameInput').value || '').trim().slice(0, 36) || siteName();
      HC()?.setName(profile.name);
      saveState();
      renderMap();
    };
    main.querySelectorAll('[data-open-lesson]').forEach((b) => (b.onclick = () => openLesson(Number(b.dataset.openLesson))));
    main.querySelectorAll('[data-open-tasks]').forEach((b) => (b.onclick = () => { const k = Number(b.dataset.openTasks); openTask(k, Math.max(0, D.stages[k].tasks.findIndex((t) => !profile.done[t.id]?.ok))); }));
    main.querySelectorAll('[data-open-game]').forEach((b) => (b.onclick = () => openGame(Number(b.dataset.openGame))));
  }

  /* ───────────── پوستهٔ ایستگاه ───────────── */
  const tabGameLabel = (s) => `🎮 ۲. بازی کن ${gameWon(s) ? '★'.repeat(stageStars(s)) : ''}`;
  const tabTasksLabel = (s) => `⭐ ۳. سؤال‌های طلایی (${fa(tasksSolved(s))}/${fa(s.tasks.length)})`;
  function sideLiveHtml(s) {
    const solved = stageSolvedCount(s);
    const stars = stageStars(s);
    return `<div class="progress-bar" aria-hidden="true"><span style="width:${Math.round((solved / stageTotal(s)) * 100)}%"></span></div>
          <div class="side-row"><span>پیشرفت: <b>${fa(solved)} / ${fa(stageTotal(s))}</b></span><span aria-label="${fa(stars)} ستاره از ۳">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span></div>
          <div class="lesson-card-box side-badge"><b>🏅 نشان این ایستگاه:</b><br>${esc(s.badge)} ${stageComplete(s) ? '✅ باز شد!' : '(با بردن بازی و حل سؤال‌های طلایی باز می‌شود)'}</div>`;
  }
  /** بعد از پایان بازی، پنل کناری و برچسب زبانه‌ها را بدون ساختن دوبارهٔ صفحه تازه می‌کند. */
  function refreshStageSide() {
    const s = D.stages[si];
    if ($('sideLive')) $('sideLive').innerHTML = sideLiveHtml(s);
    if ($('tabGame')) $('tabGame').textContent = tabGameLabel(s);
    if ($('tabTasks')) $('tabTasks').textContent = tabTasksLabel(s);
    updateHud();
  }
  function renderStageShell(innerHtml, activeTab) {
    const s = D.stages[si];
    const part = D.parts.find((p) => p.n === s.part);
    return `
      <div class="stage-shell">
        <aside class="stage-side">
          <div class="side-head">
            <span class="station-icon" aria-hidden="true">${K.icon(s.id, s.icon)}</span>
            <div>
              <small>ایستگاه ${fa(si + 1)} از ${fa(D.stages.length)}</small>
              <h2>${esc(s.title)}</h2>
            </div>
          </div>
          <p class="side-meta">${esc(part ? part.title : '')} – ${esc(s.pages)}</p>
          <div id="sideLive">${sideLiveHtml(s)}</div>
          <button type="button" id="sideBackMap">🗺️ بازگشت به نقشهٔ ایستگاه‌ها</button>
          <button type="button" class="btn-soft" id="sideStudio">🧪 آزمایشگاه آزاد عدد</button>
        </aside>
        <section class="stage-paper">
          <div class="mode-tabs" role="tablist" aria-label="بخش‌های ایستگاه">
            <button type="button" role="tab" class="mode-tab" id="tabLesson" aria-selected="${activeTab === 'lesson'}">📖 ۱. یاد بگیر</button>
            <button type="button" role="tab" class="mode-tab mode-tab-game" id="tabGame" aria-selected="${activeTab === 'game'}">${tabGameLabel(s)}</button>
            <button type="button" role="tab" class="mode-tab" id="tabTasks" aria-selected="${activeTab === 'task'}">${tabTasksLabel(s)}</button>
          </div>
          ${innerHtml}
        </section>
      </div>`;
  }
  function bindShellButtons() {
    if ($('sideBackMap')) $('sideBackMap').onclick = renderMap;
    if ($('sideStudio')) $('sideStudio').onclick = renderStudio;
    if ($('tabLesson')) $('tabLesson').onclick = () => openLesson(si);
    if ($('tabTasks')) $('tabTasks').onclick = () => openTask(si, view === 'task' ? qi : Math.max(0, D.stages[si].tasks.findIndex((t) => !profile.done[t.id]?.ok)));
    if ($('tabGame')) $('tabGame').onclick = () => openGame(si);
  }
  let arcadeApi = null;
  function destroyTools() {
    hushVoice();
    labApi = null;
    demoApi = null;
    arcadeApi?.destroy();
    arcadeApi = null;
  }

  /* ───────────── درسنامه (۳ گام) ───────────── */
  const DEMO_CFG = {
    hex: {},
    shift: { start: 270, cols: 8 },
    axis: { min: 0, step: 10000, n: 10, labels: [0, 2], snap: 10000, readout: 'toggle', startAt: 30000 },
    addcol: {},
    zeros: {},
    cubes: {},
    classes: {},
    bigaxis: {},
    cut: { number: 78420000 },
    bar: {}
  };
  const DEMO_HINT = {
    hex: '👆 روی خانه‌های صفحه بزن یا «بینداز!» را بزن؛ جدول و عدد زیرش خودکار پر می‌شوند.',
    shift: '👆 سه بار «× ۱۰» بزن و ببین ۲۷۰ چطور ۲۷۰٬۰۰۰ می‌شود؛ بعد با «÷ ۱۰» برگرد.',
    axis: '👆 نشانگر زرد را بکش یا دکمه‌های کمتر/بیشتر را بزن. اول حدس بزن، بعد «نشانم بده» را بزن.',
    addcol: '👆 دکمه‌های + و − را بزن؛ ستون‌های تغییرکرده رنگی می‌شوند. سپس نمونه‌های حمل و قرض را گام‌به‌گام ببین.',
    zeros: '👆 «گام بعد» را بزن و مهره‌ها را دسته‌دسته تماشا کن.',
    cubes: '👆 دکمهٔ «× ۱۰» را بزن تا مکعب‌ها بزرگ شوند.',
    classes: '👆 روی هر جمعیت بزن؛ رده‌ها رنگی می‌شوند. دکمهٔ «بخوان» عدد را بلند می‌خواند.',
    bigaxis: '👆 نشانگر را بکش؛ دو خط رنگی فاصله تا دو سر محور را نشان می‌دهند.',
    cut: '👆 روی قیچی بالای هر ستون بزن؛ رقم‌های سمت راستش صفر می‌شوند.',
    bar: '👆 دکمه را بزن تا درمانگاه هم اضافه شود و نوار تغییر کند.'
  };

  function openLesson(stageIndex) {
    if (isLocked(stageIndex)) { lockedNotice(stageIndex); renderMap(); return; }
    si = stageIndex;
    view = 'lesson';
    lessonStep = 0;
    trapOpen = false;
    stageStartedAt = Date.now();
    drawLesson();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function workedSteps(text) {
    /* «نمونهٔ کتاب: …» را جمله‌به‌جمله به گام‌های شماره‌دار می‌شکند */
    const parts = String(text).split(/(?<=[.؛])\s+/).map((x) => x.trim()).filter(Boolean);
    return parts.length > 1 ? `<ol class="worked-steps">${parts.map((p, i) => `<li style="--d:${(i * 0.12).toFixed(2)}s">${esc(p)}</li>`).join('')}</ol>` : `<p class="worked-one">${esc(text)}</p>`;
  }

  const KEY_SVG = '<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="10" cy="16" r="6.5" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M16 16h13M24 16v5M28 16v4" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>';
  const LOCK_SVG = '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="7" y="14" width="18" height="13" rx="3" fill="currentColor"/><path d="M11 14v-3a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
  const PAD_SVG = '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M9 10h14a6 6 0 0 1 6 6l1 6a3.5 3.5 0 0 1-6.3 2.1L21 21H11l-2.7 3.1A3.5 3.5 0 0 1 2 22l1-6a6 6 0 0 1 6-6z" fill="#fff"/><path d="M8 14v5M5.5 16.5h5" stroke="#0d9488" stroke-width="2.2" stroke-linecap="round"/><circle cx="22" cy="15" r="1.6" fill="#f43f5e"/><circle cx="25" cy="18" r="1.6" fill="#eab308"/></svg>';
  let trapOpen = false;
  function drawLesson() {
    const s = D.stages[si];
    destroyTools();
    let stepHtml = '';
    if (lessonStep === 0) {
      stepHtml = `
        <div class="lz-hakim">
          <span class="lz-face" data-hk-face="wise" aria-hidden="true"></span>
          <div class="lz-bubble">
            <b class="lz-who">حکیم تعریف می‌کند…</b>
            <p>${esc(s.lesson.story)}</p>
            <button type="button" class="lz-speak" id="btnSpeakLesson">🔊 برایم بخوان</button>
          </div>
        </div>
        <div class="lesson-visual-box lz-mission-box">
          <p class="lz-mission"><span class="lz-tag">🎯 مأموریت</span>${esc((DEMO_HINT[s.demoKind] || '').replace(/^👆\s*/, ''))}</p>
          <div id="demoMount" class="demo-mount"></div>
        </div>`;
    } else if (lessonStep === 1) {
      stepHtml = `
        <div class="lz-rule">
          <span class="lz-rule-tag">🔑 قانون طلایی</span>
          <p class="lz-rule-text">${esc(s.lesson.formula)}</p>
          <button type="button" class="lz-speak" id="btnSpeakLesson">🔊 برایم بخوان</button>
        </div>
        <div class="lesson-card-box">
          <h4 class="worked-title">📘 نمونهٔ کتاب، گام‌به‌گام:</h4>
          ${workedSteps(s.lesson.worked)}
        </div>
        <div class="lesson-visual-box lz-mission-box">
          <p class="lz-mission"><span class="lz-tag">🎯 مأموریت</span>نمونهٔ کتاب را با همین ابزار خودت بساز.</p>
          <div id="demoMount" class="demo-mount"></div>
        </div>`;
    } else {
      stepHtml = `
        <div class="lz-trap ${trapOpen ? 'is-open' : ''}">
          <div class="lz-hakim lz-hakim-sm">
            <span class="lz-face" data-hk-face="${trapOpen ? 'surprised' : 'thinking'}" aria-hidden="true"></span>
            <div class="lz-bubble"><b class="lz-who">🪤 حکیم یک تله پنهان کرده!</b><p>خیلی از بچه‌ها توی امتحان همین‌جا اشتباه می‌کنند. اول خودت فکر کن تله کجاست، بعد دکمه را بزن.</p></div>
          </div>
          ${trapOpen
            ? `<div class="lz-trap-reveal" role="status"><b>⚠️ تله این است:</b><p>${esc(s.lesson.trap)}</p></div>`
            : '<button type="button" class="lz-trap-btn" id="btnTrap">🔍 تله را نشانم بده</button>'}
        </div>
        <div class="lz-rule lz-rule-sm">
          <span class="lz-rule-tag">📌 خلاصه در یک خط</span>
          <p class="lz-rule-text">${esc(s.lesson.formula)}</p>
        </div>
        <div class="lesson-card-box ready-box">
          <b>🧭 حالا نوبت بازی است!</b>
          <ul>
            <li>🎮 <b>بازی «${esc(window.AdadArcade?.GAMES[s.id]?.title || 'ایستگاه')}»</b>: ۸ مرحله تا صندوق جایزه، با ۳ جان. هر بار سؤال‌های تازه، پس می‌توانی رکوردت را بشکنی!</li>
            <li>🔓 بردن بازی، ایستگاه بعدی را باز می‌کند؛ هر جانِ سالم یعنی یک ستاره.</li>
            <li>⭐ بعد از بازی، ${fa(s.tasks.length)} سؤال طلایی از خود کتاب داری؛ با راهنمای گام‌به‌گام.</li>
          </ul>
        </div>`;
    }

    main.innerHTML = renderStageShell(`
      <div class="lz-keys" aria-label="کلیدهای جمع‌شده: ${fa(Math.min(lessonStep, 3))} از ۳">
        ${[0, 1, 2].map((i) => `<span class="lz-key ${i < lessonStep ? 'on' : ''} ${i === lessonStep - 1 ? 'is-new' : ''}" aria-hidden="true">${KEY_SVG}</span>`).join('')}
        <span class="lz-door ${lessonStep >= 2 ? 'near' : ''}" aria-hidden="true">${lessonStep >= 2 ? PAD_SVG : LOCK_SVG}</span>
        <small>${lessonStep < 2 ? `هر گام = یک کلید؛ با ۳ کلید درِ بازی باز می‌شود!` : 'کلید آخر را با دکمهٔ بازی بگیر!'}</small>
      </div>
      <div class="lesson-stepper" role="group" aria-label="گام‌های درسنامه">
        ${['۱. ماجرا', '۲. قانون طلایی', '۳. تلهٔ امتحان'].map((l, i) => `<button type="button" class="step-pill ${lessonStep === i ? 'active' : ''} ${lessonStep > i ? 'past' : ''}" data-lstep="${i}" aria-current="${lessonStep === i ? 'step' : 'false'}">${l}</button>`).join('<span class="step-line" aria-hidden="true"></span>')}
      </div>
      ${stepHtml}
      <div class="action-row">
        <button type="button" id="btnPrevLesson" ${lessonStep === 0 ? 'disabled' : ''}>→ گام قبلی</button>
        <button type="button" class="btn-primary" id="btnNextLesson">${lessonStep < 2 ? 'گام بعدی درسنامه ←' : '🎮 یاد گرفتم! بریم سراغ بازی ←'}</button>
      </div>`, 'lesson');

    bindShellButtons();
    window.HakimCompanion?.paintFaces?.(main);
    if ($('btnTrap')) $('btnTrap').onclick = () => { trapOpen = true; playTone('coin'); drawLesson(); $('btnNextLesson')?.focus(); };
    if ($('demoMount')) demoApi = K.mount($('demoMount'), s.demoKind, DEMO_CFG[s.demoKind] || {}, () => playTone('tap'));
    main.querySelectorAll('[data-lstep]').forEach((b) => (b.onclick = () => { lessonStep = Number(b.dataset.lstep); drawLesson(); }));
    if ($('btnSpeakLesson')) $('btnSpeakLesson').onclick = () => playClip('L' + String(si).padStart(2, '0') + (lessonStep === 0 ? '-s' : '-w'), $('btnSpeakLesson'), lessonStep === 0 ? s.lesson.story : s.lesson.formula);
    $('btnPrevLesson').onclick = () => { if (lessonStep > 0) { lessonStep--; drawLesson(); } };
    $('btnNextLesson').onclick = () => {
      if (lessonStep < 2) { lessonStep++; playTone('coin'); drawLesson(); return; }
      if (!profile.lessons[s.id]) { profile.lessons[s.id] = true; profile.xp += 15; saveState(); }
      openGame(si, true);
    };
  }

  /* ───────────── بازی ایستگاه (آرکید) ───────────── */
  function openGame(stageIndex, autoStart) {
    if (isLocked(stageIndex)) { lockedNotice(stageIndex); renderMap(); return; }
    const s = D.stages[stageIndex];
    if (!profile.lessons[s.id] && stageSolvedCount(s) === 0) {
      W()?.toast?.('اول درس کوتاه این ایستگاه را ببین؛ بعد بازی باز می‌شود 📖');
      openLesson(stageIndex);
      return;
    }
    si = stageIndex;
    destroyTools();
    view = 'game';
    const startedAt = Date.now();
    main.innerHTML = renderStageShell('<div id="arcadeMount" class="arcade-mount"></div>', 'game');
    bindShellButtons();
    if (!window.AdadArcade) { $('arcadeMount').innerHTML = '<p class="feedback-box">بازی بارگذاری نشد؛ صفحه را دوباره باز کن.</p>'; return; }
    const title = window.AdadArcade.GAMES[s.id]?.title || s.title;
    arcadeApi = window.AdadArcade.mount($('arcadeMount'), s, {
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
        profile.xp += Math.round(r.score / 2) + (firstWin ? 30 : 0);
        if (r.won) {
          const d = new Date();
          const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          profile.daily[day] = (profile.daily[day] || 0) + 1;
        }
        saveState();
        refreshStageSide();
        HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: s.title + ' — بازی «' + title + '»', stageId: s.id + ':game', solved: r.correct, total: r.total, stars: r.stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - startedAt) / 1000, startedAt });
        if (firstWin && !wasComplete && stageComplete(s)) companionAfterSolve(s, false);
        else if (firstWin) HC()?.say?.(si < D.stages.length - 1 ? 'آفرین! بازی را بردی و ایستگاه بعدی باز شد. سه سؤال طلایی کتاب هم منتظرت هستند ⭐' : 'آفرین! بازی آخر را هم بردی. سؤال‌های طلایی را حل کن تا گواهی‌نامه‌ات کامل شود 🏆', 'happy');
        else if (!r.won) HC()?.say?.('اشکالی ندارد! توضیح‌ها را با دقت بخوان و دوباره بازی کن؛ هر بار سؤال‌ها تازه‌اند.', 'thinking');
      },
      extra: (won) => {
        const firstUnsolved = s.tasks.findIndex((t) => !profile.done[t.id]?.ok);
        const hasNext = si < D.stages.length - 1;
        const items = [];
        if (won) {
          if (firstUnsolved > -1) items.push({ label: '⭐ سؤال‌های طلایی کتاب ←', fn: () => openTask(si, firstUnsolved) });
          if (hasNext) items.push({ label: '🚀 ایستگاه بعدی ←', fn: () => openLesson(si + 1) });
          else if (firstUnsolved === -1) items.push({ label: '🏆 گواهی‌نامه', fn: renderCertificate });
        } else {
          items.push({ label: '📖 مرور درس', fn: () => openLesson(si) });
        }
        items.push({ label: '🗺️ نقشه', fn: renderMap });
        return items;
      }
    });
    if (autoStart) arcadeApi?.start();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ───────────── تمرین ───────────── */
  function openTask(stageIndex, taskIndex) {
    if (isLocked(stageIndex)) { lockedNotice(stageIndex); renderMap(); return; }
    const us = D.stages[stageIndex];
    if (!profile.lessons[us.id] && stageSolvedCount(us) === 0) {
      W()?.toast?.('اول درسنامهٔ این ایستگاه را ببین؛ بعد تمرین‌ها باز می‌شوند 📖');
      openLesson(stageIndex);
      return;
    }
    si = stageIndex;
    qi = Math.max(0, Math.min(us.tasks.length - 1, taskIndex));
    view = 'task';
    taskSolved = false;
    taskGuided = false;
    taskAttempts = 0;
    stepsShown = 0;
    selectedChoice = null;
    answerDraft = '';
    drawTask();
  }

  const KIND_LABEL = { lab: '🧪 کار با ابزار', number: '🔢 پاسخ عددی', choice: '☑️ چندگزینه‌ای' };

  function workbenchHtml(t) {
    if (t.kind === 'lab') {
      return `<div class="workbench"><div id="labMount" class="lab-mount"></div></div>`;
    }
    if (t.kind === 'choice') {
      return `<div class="choices-grid" role="radiogroup" aria-label="گزینه‌های پاسخ">
        ${t.options.map((opt, idx) => `<button type="button" class="choice-btn" role="radio" data-choice="${idx}" aria-checked="${selectedChoice === idx}"><span class="choice-num">${fa(idx + 1)}</span><span>${esc(opt)}</span></button>`).join('')}
      </div>`;
    }
    return `
      <div class="answer-entry">
        <label for="numAnswerInput"><b>پاسخ تو:</b></label>
        <input id="numAnswerInput" type="text" inputmode="numeric" dir="ltr" autocomplete="off" maxlength="20" placeholder="مثلاً ۲۵۰۰۰۰" value="${esc(answerDraft)}">
      </div>
      <p class="answer-preview" id="answerPreview" aria-live="polite"></p>
      <div class="mini-keypad" role="group" aria-label="صفحه‌کلید ارقام">
        ${['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۰'].map((k) => `<button type="button" data-pad="${k}">${k}</button>`).join('')}
        <button type="button" data-pad="۰۰۰" class="pad-wide" aria-label="سه صفر">۰۰۰</button>
        <button type="button" data-pad="back" aria-label="پاک کردن رقم آخر">⌫</button>
        <button type="button" data-pad="clear" aria-label="پاک کردن همه">C</button>
      </div>`;
  }

  function stepsHtml(t) {
    const steps = t.steps || [];
    if (!stepsShown) return '';
    return `<ol class="steps-ladder" aria-label="گام‌های راهنما">${steps.slice(0, stepsShown).map((st, i) => `<li class="${i === stepsShown - 1 ? 'fresh' : ''}"><span class="step-n">گام ${fa(i + 1)}</span>${esc(st)}</li>`).join('')}</ol>`;
  }

  function drawTask() {
    const s = D.stages[si];
    const t = s.tasks[qi];
    labApi = null;
    main.innerHTML = renderStageShell(`
      <nav class="task-dots" aria-label="فهرست سؤال‌های طلایی ایستگاه">
        ${s.tasks.map((item, idx) => `<button type="button" class="task-dot ${profile.done[item.id]?.ok ? 'solved' : ''}" data-goto-task="${idx}" aria-current="${idx === qi ? 'step' : 'false'}">${profile.done[item.id]?.ok ? '✓ ' : ''}سؤال ${fa(idx + 1)}</button>`).join('')}
      </nav>
      <div class="task-prompt-box">
        <div class="task-meta">
          <small>سؤال طلایی ${fa(qi + 1)} از ${fa(s.tasks.length)} – ${KIND_LABEL[t.kind]}</small>
          <button type="button" class="btn-soft btn-mini" id="btnReadPrompt">🔊 خواندن صورت سؤال</button>
        </div>
        <h2 id="taskPromptText">${esc(t.prompt)}</h2>
      </div>
      ${workbenchHtml(t)}
      <div id="stepsBox">${stepsHtml(t)}</div>
      <div id="taskFeedback" class="feedback-box" role="status" aria-live="polite">${profile.done[t.id]?.ok ? '✅ این تمرین را قبلاً حل کرده‌ای؛ می‌توانی دوباره تمرین کنی یا به تمرین بعدی بروی.' : t.kind === 'lab' ? 'با ابزار بالا کار کن؛ وقتی آماده شدی «بررسی پاسخ» را بزن.' : 'پاسخت را آماده کن و دکمهٔ «بررسی پاسخ» را بزن!'}</div>
      <div class="action-row" id="taskActions"></div>`, 'task');

    bindShellButtons();
    main.querySelectorAll('[data-goto-task]').forEach((b) => (b.onclick = () => openTask(si, Number(b.dataset.gotoTask))));
    $('btnReadPrompt').onclick = () => playClip('t-' + t.id, $('btnReadPrompt'), t.prompt);

    if (t.kind === 'lab') labApi = K.mount($('labMount'), t.lab.type, t.lab, () => playTone('tap'));

    main.querySelectorAll('[data-choice]').forEach((b) => {
      b.onclick = () => {
        if (taskSolved) return;
        selectedChoice = Number(b.dataset.choice);
        main.querySelectorAll('[data-choice]').forEach((el) => el.setAttribute('aria-checked', String(el === b)));
      };
    });

    const inp = $('numAnswerInput');
    if (inp) {
      const sync = () => { inp.value = answerDraft; updatePreview(); };
      inp.oninput = () => { answerDraft = inp.value; updatePreview(); };
      inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); handleCheckTask(); } };
      main.querySelectorAll('[data-pad]').forEach((b) => {
        b.onclick = () => {
          if (taskSolved) return;
          const k = b.dataset.pad;
          if (k === 'back') answerDraft = answerDraft.slice(0, -1);
          else if (k === 'clear') answerDraft = '';
          else if (answerDraft.length + k.length <= 20) answerDraft += k;
          sync();
          inp.focus({ preventScroll: true });
        };
      });
      updatePreview();
    }
    drawActions();
  }

  function updatePreview() {
    const box = $('answerPreview');
    if (!box) return;
    const n = D.normNum(answerDraft);
    box.innerHTML = n === null || !String(answerDraft).trim() ? '<span class="muted">عددی که می‌نویسی اینجا سه‌رقم‌سه‌رقم جدا و با حروف نوشته می‌شود.</span>' :
      `<b dir="ltr">${fmt(n)}</b> <span class="muted">«${esc(K.words(n))}»</span>`;
  }

  function drawActions() {
    const s = D.stages[si];
    const t = s.tasks[qi];
    const total = (t.steps || []).length;
    const box = $('taskActions');
    if (!box) return;
    box.innerHTML = `
      <button type="button" class="btn-primary" id="btnCheckTask" ${taskSolved ? 'disabled' : ''}>✓ بررسی پاسخ</button>
      <button type="button" class="btn-soft" id="btnHintTask" ${taskSolved || stepsShown >= total ? 'disabled' : ''}>💡 ${stepsShown === 0 ? 'راهنمایی: گام اول' : stepsShown >= total ? 'همهٔ گام‌ها باز شد' : 'گام بعدی راهنما'} (${fa(stepsShown)} از ${fa(total)})</button>
      ${taskSolved ? `<button type="button" class="btn-gold" id="btnNextTask">${qi < s.tasks.length - 1 ? 'سؤال بعدی ←' : !gameWon(s) ? '🎮 حالا بازی ایستگاه ←' : si < D.stages.length - 1 ? '🎉 ایستگاه بعدی ←' : '🏆 مشاهدهٔ گواهی‌نامه!'}</button>` : ''}`;
    $('btnCheckTask').onclick = handleCheckTask;
    $('btnHintTask').onclick = () => {
      if (stepsShown >= total) return;
      stepsShown++;
      taskGuided = true;
      playTone('step');
      $('stepsBox').innerHTML = stepsHtml(t);
      drawActions();
    };
    if ($('btnNextTask')) {
      $('btnNextTask').onclick = () => {
        if (qi < s.tasks.length - 1) openTask(si, qi + 1);
        else if (!gameWon(s)) openGame(si);
        else {
          reportUnit(s);
          if (si < D.stages.length - 1) openLesson(si + 1);
          else renderCertificate();
        }
      };
      $('btnNextTask').focus({ preventScroll: true });
    }
  }

  function setFeedback(html, cls) {
    const fb = $('taskFeedback');
    if (!fb) return;
    fb.className = 'feedback-box ' + (cls || '');
    fb.innerHTML = html;
  }

  function lockTask() {
    main.querySelectorAll('[data-choice],[data-pad],#numAnswerInput').forEach((el) => (el.disabled = true));
    if (labApi) { labApi.lock?.(); labApi.reveal?.(); }
  }

  function reportAnswer(stage, task, userVal, isCorrect) {
    HC()?.reportAnswer({
      gameId: GAME_ID,
      name: profile.name,
      stage: stage.title,
      questionId: task.id,
      questionNum: qi + 1,
      questionText: task.prompt,
      studentAnswer: userVal ?? '',
      correctAnswer: task.kind === 'choice' ? task.options[task.answer] : String(task.answer),
      isCorrect: Boolean(isCorrect),
      attempts: taskAttempts
    });
    HC()?.answer(Boolean(isCorrect));
  }

  function handleCheckTask() {
    if (taskSolved) return;
    const s = D.stages[si];
    const t = s.tasks[qi];

    let raw;
    if (t.kind === 'choice') {
      if (selectedChoice === null) { setFeedback('<b>ابتدا یکی از گزینه‌ها را انتخاب کن!</b>', 'err'); return; }
      raw = selectedChoice;
    } else if (t.kind === 'lab') {
      raw = labApi ? labApi.value() : null;
      if (raw === null || raw === undefined) { setFeedback('<b>اول با ابزار کار کن؛ هنوز چیزی نساخته‌ای!</b>', 'err'); return; }
    } else {
      if (!String(answerDraft || '').trim()) { setFeedback('<b>ابتدا پاسخ عددی‌ات را بنویس!</b>', 'err'); return; }
      if (D.normNum(answerDraft) === null) { setFeedback('<b>فقط رقم بنویس؛ مثلاً ۲۵۰۰۰۰ یا ۲۵۰٬۰۰۰.</b>', 'err'); return; }
      raw = answerDraft;
    }
    taskAttempts++;
    const ok = D.checkAnswer(t, raw);
    const shown = t.kind === 'choice' ? t.options[raw] : t.kind === 'lab' ? fmt(raw) : answerDraft;
    reportAnswer(s, t, shown, ok);
    window.HakimPlay && HakimPlay.answer(ok, $('btnCheckTask'));

    if (ok) {
      playTone('win');
      const already = Boolean(profile.done[t.id]?.ok);
      profile.done[t.id] = { ok: true, guided: already ? profile.done[t.id].guided : taskGuided };
      profile.combo += 1;
      if (profile.combo > profile.bestCombo) profile.bestCombo = profile.combo;
      if (!already) {
        profile.xp += taskGuided ? Math.max(10, 25 - stepsShown * 5) : 25 + Math.min(20, profile.combo * 3);
        const d = new Date();
        const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        profile.daily[day] = (profile.daily[day] || 0) + 1;
      }
      taskSolved = true;
      saveState();
      lockTask();
      if (t.kind === 'choice') main.querySelector(`[data-choice="${t.answer}"]`)?.classList.add('is-right');
      /* همهٔ گام‌ها را برای مرور نشان بده */
      stepsShown = (t.steps || []).length;
      $('stepsBox').innerHTML = stepsHtml(t).replace('class="steps-ladder"', 'class="steps-ladder review"');
      setFeedback(`<b>🌟 آفرین! کاملاً درست است.</b><br>${esc(t.why)}${profile.combo >= 2 ? `<br><small>🔥 ${fa(profile.combo)} پاسخ درست پیاپی!</small>` : ''}`, 'ok');
      main.querySelectorAll('[data-goto-task]')[qi]?.classList.add('solved');
      drawActions();
      companionAfterSolve(s, already);
      return;
    }

    playTone('err');
    profile.combo = 0;
    saveState();
    let reason = '';
    if (t.kind === 'choice' && t.whyWrong && t.whyWrong[raw]) reason = t.whyWrong[raw];
    else if (t.commonErrors) {
      const n = D.normNum(raw);
      const m = t.commonErrors.find((ce) => D.closeEq(n, ce.val));
      if (m) reason = m.msg;
    }
    if (!reason && t.kind === 'lab') reason = `ابزار الان عدد ${fmt(raw)} را نشان می‌دهد؛ هنوز با خواستهٔ سؤال یکی نیست.`;
    const steps = t.steps || [];
    const nextStep = steps[Math.min(stepsShown, steps.length - 1)] || t.hint;
    const offer = taskAttempts >= 2 && stepsShown < steps.length;
    setFeedback(`<b>🤔 هنوز دقیق نشده!</b>${reason ? '<br>' + esc(reason) : ''}${offer ? `<br><span class="fb-step">💡 پیشنهاد حکیم: ${esc(nextStep)}</span>` : taskAttempts === 1 ? '<br><small>یک بار دیگر با دقت امتحان کن؛ اگر خواستی، گام‌های راهنما را باز کن.</small>' : ''}`, 'err');
    if (offer) { stepsShown++; taskGuided = true; $('stepsBox').innerHTML = stepsHtml(t); drawActions(); }
    if (t.kind === 'choice') {
      main.querySelector(`[data-choice="${raw}"]`)?.classList.add('is-wrong');
      setTimeout(() => main.querySelector(`[data-choice="${raw}"]`)?.classList.remove('is-wrong'), 900);
    }
  }

  /* ───────────── آزمایشگاه آزاد ───────────── */
  const FACTS = [
    ['👥', 'همهٔ انسان‌هایی که تا سال ۱۳۹۰ روی زمین زندگی کرده‌اند، تقریباً ۱۰۰ میلیارد نفرند.', 100000000000],
    ['🌍', 'جمعیت جهان از ۸ میلیارد نفر گذشته است.', 8000000000],
    ['❤️', 'قلب انسان در طول عمرش حدود ۳ میلیارد بار می‌تپد.', 3000000000],
    ['🩸', 'طول رگ‌های خونی بدن یک انسان بالغ روی هم حدود ۱۶۰ میلیون متر است!', 160000000],
    ['🧠', 'مغز انسان حدود ۱۰۰ میلیارد سلول عصبی دارد.', 100000000000],
    ['🔴', 'بدن هر روز حدود ۱۰۰ میلیارد گلبول قرمز تازه می‌سازد.', 100000000000]
  ];
  let factIdx = 0;
  let studioCut = 7296543570;

  function renderStudio() {
    view = 'studio';
    destroyTools();
    const f = FACTS[factIdx];
    main.innerHTML = `
      <div class="studio-head">
        <h2>🧪 آزمایشگاه آزاد عددستان</h2>
        <button type="button" class="btn-primary" id="studioBackMap">🗺️ بازگشت به نقشهٔ ایستگاه‌ها</button>
      </div>
      <div class="studio-grid">
        <section class="studio-card studio-wide">
          <h3>۱) عددساز تا صدها میلیارد</h3>
          <p class="muted">هر عددی می‌خواهی بساز؛ حکیم آن را با حروف می‌نویسد و رده‌هایش را نشان می‌دهد.</p>
          <div id="stPv"></div>
        </section>
        <section class="studio-card studio-wide">
          <h3>۲) ماشین ×۱۰</h3>
          <p class="muted">از ۷ شروع کن و ببین چند بار × ۱۰ لازم است تا به یک میلیارد برسی!</p>
          <div id="stShift"></div>
        </section>
        <section class="studio-card studio-wide">
          <h3>۳) قیچی تقریب</h3>
          <p class="muted">یک جمعیت واقعی یا یک عدد تصادفی بیاور و آن را با تقریب‌های مختلف بنویس.</p>
          <div class="lesson-controls">
            <button type="button" class="btn-soft" data-cutn="7296543570">🌍 جهان</button>
            <button type="button" class="btn-soft" data-cutn="78420000">🇮🇷 ایران</button>
            <button type="button" class="btn-soft" data-cutn="12550000">🏙️ تهران</button>
            <button type="button" class="btn-gold" data-cutn="rand">🎲 عدد تصادفی</button>
          </div>
          <div id="stCut"></div>
        </section>
        <section class="studio-card studio-fact">
          <h3>۴) آیا می‌دانید؟ (صفحه‌های ۲۲ تا ۲۴ کتاب)</h3>
          <div class="fact-card" aria-live="polite">
            <span class="fact-icon" aria-hidden="true">${f[0]}</span>
            <p>${esc(f[1])}</p>
            <b dir="ltr">${fmt(f[2])}</b>
            <small>«${esc(K.words(f[2]))}»</small>
          </div>
          <div class="lesson-controls">
            <button type="button" class="btn-soft" id="factPrev">→ قبلی</button>
            <span class="muted">${fa(factIdx + 1)} از ${fa(FACTS.length)}</span>
            <button type="button" class="btn-soft" id="factNext">بعدی ←</button>
          </div>
        </section>
      </div>`;
    $('studioBackMap').onclick = renderMap;
    K.mount($('stPv'), 'pv', { cols: 12, start: 1000000000 }, () => playTone('tap'));
    K.mount($('stShift'), 'shift', { cols: 10, start: 7 }, () => playTone('tap'));
    const mountCut = () => K.mount($('stCut'), 'cut', { number: studioCut }, () => playTone('tap'));
    mountCut();
    main.querySelectorAll('[data-cutn]').forEach((b) => {
      b.onclick = () => {
        const v = b.dataset.cutn;
        studioCut = v === 'rand' ? Math.floor(1e8 + Math.random() * 9e9) : Number(v);
        $('stCut').className = '';
        mountCut();
      };
    });
    $('factPrev').onclick = () => { factIdx = (factIdx + FACTS.length - 1) % FACTS.length; renderStudio(); };
    $('factNext').onclick = () => { factIdx = (factIdx + 1) % FACTS.length; renderStudio(); };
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
    const golden = D.stages.reduce((sum, s) => sum + tasksSolved(s), 0);
    const finished = done === GRAND_TOTAL;
    const certCode = `HK-M1A-${fa(done)}-${fa(stars)}`;
    main.innerHTML = `
      <div class="action-row no-print cert-actions">
        <button type="button" id="certBackMap">🗺️ بازگشت به نقشهٔ سفر</button>
        <button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button>
      </div>
      <div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'عددستان',
      program: 'مدرسهٔ ریاضی پایهٔ پنجم',
      subtitle: finished ? 'استادی عددنویسی و معرفی میلیارد — فصل اول ریاضی پنجم' : 'پیشرفت یادگیری عددنویسی و میلیارد — فصل اول ریاضی پنجم',
      name: profile.name,
      number: certCode,
      accent: '#1d4fa8', accent2: '#a0671a',
      course: 'دورهٔ آموزشی تعاملی «عددستان» (فصل اول ریاضی پنجم: یادآوری عددنویسی و محاسبات عددی، معرفی میلیارد)',
      achievement: finished ? 'همهٔ ' + fa(D.stages.length) + ' بازی و ' + fa(allTasks.length) + ' سؤال طلایی آن را با موفقیت به پایان رسانده' : fa(gamesWon) + ' بازی از ' + fa(D.stages.length) + ' بازی و ' + fa(golden) + ' سؤال طلایی از ' + fa(allTasks.length) + ' سؤال آن (' + fa(pct) + '٪) را با موفقیت پشت سر گذاشته',
      stats: [
        { icon: '🎮', value: fa(gamesWon) + ' / ' + fa(D.stages.length), label: 'بازی برده‌شده' },
        { value: fa(golden) + ' / ' + fa(allTasks.length), label: 'سؤال طلایی کتاب' },
        { icon: '⭐', value: fa(stars) + ' / ' + fa(D.stages.length * 3), label: 'ستارهٔ مهارت' },
        { icon: '🏅', value: fa(mastered) + ' / ' + fa(D.stages.length), label: 'نشان ایستگاه' },
      ],
      skillsTitle: 'کارنامهٔ مهارت‌های عددستان',
      skills: D.stages.map((s) => { const c = tasksSolved(s); return { title: s.title, sub: s.topic + ' — بازی: ' + (gameWon(s) ? '★'.repeat(stageStars(s)) : 'نبرده') + '، سؤال طلایی ' + fa(c) + ' از ' + fa(s.tasks.length), done: stageComplete(s) }; }),
      quote: finished ? 'آفرین عددشناس! از یکان تا میلیارد، همهٔ رده‌ها را خواندی، نوشتی، مقایسه کردی و تقریب زدی.' : 'هر ایستگاهی که کامل شود، یک نشان 🏅 کنار مهارتش می‌نشیند. اول درس کوتاه، بعد بازی ایستگاه و سؤال‌های طلایی؛ ادامه بده!',
      seal: { label: 'عددستان', sub: finished ? 'مهر استادی' : 'مهر پیشرفت' }
    });
    W()?.bind(main, {});
    $('certBackMap').onclick = renderMap;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
  }

  /* ───────────── نوار ابزار ───────────── */
  if ($('mapNavBtn')) $('mapNavBtn').onclick = renderMap;
  if ($('studioNavBtn')) $('studioNavBtn').onclick = renderStudio;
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
    const total = GRAND_TOTAL;
    const done = totalSolved();
    const next = D.stages.find((u) => !stageComplete(u));
    const msg = done === 0
      ? 'از ایستگاه اول شروع کن! اول درس کوتاه را با ابزارها امتحان کن، بعد بازی ایستگاه را ببر تا ایستگاه بعدی باز شود. هر بار سؤال‌های بازی تازه‌اند!'
      : done >= total
        ? 'همهٔ بازی‌ها و سؤال‌های طلایی را تمام کرده‌ای! گواهی‌نامه‌ات را چاپ کن و رکورد بازی‌ها را بشکن.'
        : fa(done) + ' مرحله از ' + fa(total) + ' را پشت سر گذاشته‌ای. ادامهٔ سفر: «' + (next ? next.title : '') + '».';
    hc.decorateHome(main, msg);
  };
  const baseOpenTask = openTask;
  openTask = function (a, b) {
    HC()?.taskStart();
    baseOpenTask(a, b);
  };
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-play.mp3', name: profile.name, intro: 'سلام! من حکیمم. در عددستان با جدول ارزش مکانی و ماشین ×۱۰ بازی می‌کنیم و پله‌پله تا یک میلیارد بالا می‌رویم. آماده‌ای؟' });
  renderMap();

  window.AdadApp = {
    getState: () => profile,
    openLesson,
    openTask,
    openGame: (a, b) => openGame(a, b),
    renderMap: () => renderMap(),
    renderStudio,
    renderCertificate,
    get view() { return view; }
  };
})();
