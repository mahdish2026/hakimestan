/* عددستان — موتور درسنامهٔ تعاملی، تمرین‌های گام‌به‌گام، آزمایشگاه عدد و گواهی‌نامه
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
    return { version: 1, name: DEFAULT_NAME, done: {}, lessons: {}, xp: 0, combo: 0, bestCombo: 0, sound: false, theme: 'light', scale: 1, daily: {} };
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
      base.xp = Number.isFinite(raw.xp) ? Math.max(0, Math.min(99999, Math.round(raw.xp))) : 0;
      base.bestCombo = Number.isFinite(raw.bestCombo) ? Math.max(0, Math.min(999, Math.round(raw.bestCombo))) : 0;
      base.sound = Boolean(raw.sound);
      base.theme = raw.theme === 'night' ? 'night' : 'light';
      base.scale = [0.92, 1, 1.1, 1.2].includes(raw.scale) ? raw.scale : 1;
      if (raw.daily && typeof raw.daily === 'object') {
        Object.keys(raw.daily).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-60).forEach((d) => {
          const v = Number(raw.daily[d]);
          if (Number.isInteger(v) && v > 0) base.daily[d] = Math.min(v, allTasks.length);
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
    progress: () => (document.querySelector('#main .task-prompt-box') && D.stages[si] ? { done: stageSolvedCount(D.stages[si]), total: D.stages[si].tasks.length, key: si } : null)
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

  function playTone(kind) {
    if (!profile.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      const ctx = playTone._ctx || (playTone._ctx = new Ctx());
      const now = ctx.currentTime;
      const notes = kind === 'win' ? [523.25, 659.25, 783.99] : kind === 'err' ? [250, 210] : kind === 'step' ? [392, 494] : [460];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.06, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.17);
      });
    } catch {}
  }

  function speakText(txt) {
    if (!txt) return;
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = 'fa-IR';
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      }
    } catch {}
  }

  const stageSolvedCount = (stage) => stage.tasks.filter((t) => profile.done[t.id]?.ok).length;
  const totalSolved = () => allTasks.filter((t) => profile.done[t.id]?.ok).length;
  function stageStars(stage) {
    const c = stageSolvedCount(stage), tot = stage.tasks.length;
    if (c === tot) return 3;
    if (c >= Math.ceil(tot * 0.6)) return 2;
    return c >= 1 ? 1 : 0;
  }
  const totalStars = () => D.stages.reduce((sum, s) => sum + stageStars(s), 0);
  function rankTitle() {
    const pct = (totalSolved() / allTasks.length) * 100;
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
    const stars = solved === unit.tasks.length ? (guided === 0 ? 3 : guided <= 2 ? 2 : 1) : solved > 0 ? 1 : 0;
    hc.reportStage({ gameId: GAME_ID, name: profile.name, stage: unit.title, stageId: unit.id, solved, total: unit.tasks.length, stars, guided, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
  }
  function companionAfterSolve(unit, wasSolvedBefore) {
    if (stageSolvedCount(unit) !== unit.tasks.length) return;
    const hc = HC();
    const perfect = unit.tasks.every((x) => profile.done[x.id]?.ok && !profile.done[x.id].guided);
    const allDone = totalSolved() === allTasks.length;
    if (hc) {
      if (allDone) hc.finish('آفرین ' + profile.name + '! همهٔ ایستگاه‌های عددستان را فتح کردی؛ گواهی‌نامه‌ات آماده است 🏆');
      else hc.stageDone(unit.title, perfect);
      reportUnit(unit);
    }
    const w = W();
    if (!w || wasSolvedBefore) return;
    const guided = unit.tasks.filter((x) => profile.done[x.id]?.guided).length;
    const stars = guided === 0 ? 3 : guided <= 2 ? 2 : 1;
    const nextIdx = D.stages.findIndex((u) => u.tasks.some((x) => !profile.done[x.id]?.ok));
    const word = 'ایستگاه';
    setTimeout(() => w.celebrate({
      key: GAME_ID + ':' + unit.id,
      word,
      title: unit.title,
      stars,
      badge: unit.badge || '',
      isFinal: allDone,
      text: allDone ? 'همهٔ ایستگاه‌ها را کامل کردی؛ حالا عددهای میلیاردی را مثل آب خوردن می‌خوانی و می‌نویسی!' :
        stars === 3 ? 'بی‌نقص! همهٔ سؤال‌های این ایستگاه را بدون باز کردن گام‌های راهنما حل کردی.' :
        'آفرین! این ایستگاه را کامل کردی. اگر با گام‌های کمتری حل کنی، ستاره‌های بیشتری می‌گیری.',
      onNext: nextIdx > -1 ? () => openLesson(nextIdx) : null,
      nextLabel: nextIdx > -1 ? word + ' بعدی ←' : '',
      onMap: () => renderMap(),
      onCert: () => renderCertificate()
    }), 700);
  }

  /* ───────────── قفل ایستگاه‌ها ───────────── */
  function unitsInfo() {
    return D.stages.map((st) => ({ solved: stageSolvedCount(st), total: st.tasks.length, seen: Boolean(profile.lessons[st.id]) }));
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
    const complete = solved === s.tasks.length;
    const locked = isLocked(idx);
    const seen = Boolean(profile.lessons[s.id]) || solved > 0;
    const hw = W() ? W().card(solved, s.tasks.length, idx, nextIdx, locked) : null;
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
        <small><b>${fa(solved)}</b> از <b>${fa(s.tasks.length)}</b> تمرین ${profile.lessons[s.id] ? '· 📖 درس دیده شد' : ''}</small>
        <div class="station-btns">
          ${locked ? `<button type="button" class="btn-soft" data-open-lesson="${idx}" aria-label="ایستگاه ${fa(idx + 1)} قفل است؛ اول ایستگاه قبلی را کامل کن">🔒 قفل</button>` :
            seen ? `<button type="button" class="btn-soft" data-open-lesson="${idx}">📖 درسنامه</button>
          <button type="button" class="btn-primary" data-open-tasks="${idx}">${complete ? 'مرور تمرین‌ها' : '🎯 تمرین‌ها ←'}</button>` :
            `<button type="button" class="btn-primary" data-open-lesson="${idx}">📖 شروع با درسنامه ←</button>`}
        </div>
      </div>
    </article>`;
  }

  function renderMap() {
    view = 'map';
    destroyTools();
    const done = totalSolved();
    const pct = Math.round((done / allTasks.length) * 100);
    const nextIdx = Math.max(0, D.stages.findIndex((s) => stageSolvedCount(s) < s.tasks.length));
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
          <p class="hero-sub">از جدول ارزش مکانی و ماشین ×۱۰ شروع می‌کنیم و قدم‌به‌قدم تا «یک میلیارد» بالا می‌رویم. در هر ایستگاه اول درسنامهٔ تعاملی را با دست خودت آزمایش کن، بعد تمرین‌ها را گام‌به‌گام حل کن.</p>
          <div class="hero-actions">
            <button type="button" class="btn-primary" id="btnStartNext">🚀 ${done === 0 ? 'شروع از ایستگاه اول' : done === allTasks.length ? 'مرور ایستگاه‌ها' : 'ادامهٔ مسیر یادگیری'}</button>
            <button type="button" class="btn-soft" id="btnOpenStudio">🧪 آزمایشگاه آزاد عدد</button>
            <button type="button" class="btn-gold" id="btnOpenCert">🏆 گواهی‌نامهٔ من</button>
          </div>
          <p class="hero-note">بقیهٔ فصل اول هم بازی خودش را دارد: <a href="math-learning-1.html">تقسیم چکشی</a> – <a href="math-time-mission.html">عددهای مرکب</a> – <a href="math-olgoha.html">الگوها</a></p>
        </div>
        ${W() ? W().art('adad', { chips: ['🔢 ' + fa(D.stages.length) + ' ایستگاه', '🎯 ' + fa(allTasks.length) + ' تمرین', '🏅 ' + fa(D.stages.length) + ' نشان'] }) : ''}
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
            <span>${fa(done)} از ${fa(allTasks.length)} تمرین (${fa(pct)}٪)</span>
          </div>
          <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="پیشرفت کل عددستان"><span style="width:${pct}%"></span></div>
        </div>
      </section>

      ${W() ? W().journey(D.stages.map((u, i) => ({ title: u.title, solved: stageSolvedCount(u), total: u.tasks.length, locked: isLocked(i) })), { word: 'ایستگاه', attr: 'data-open-lesson', nextIdx, done, total: allTasks.length }) : ''}

      <h2 id="stationsHeading" class="hw-section-title map-heading"><span class="map-heading-ic">${K.icon('map')}</span>نقشهٔ ${fa(D.stages.length)} ایستگاه عددستان</h2>
      ${partHtml}

      ${W() ? W().certBanner({ done, total: allTasks.length, word: 'ایستگاه', taskWord: 'تمرین', attr: 'data-open-lesson', nextIdx }) : ''}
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
    main.querySelectorAll('[data-open-tasks]').forEach((b) => (b.onclick = () => openTask(Number(b.dataset.openTasks), 0)));
  }

  /* ───────────── پوستهٔ ایستگاه ───────────── */
  function renderStageShell(innerHtml, activeTab) {
    const s = D.stages[si];
    const solved = stageSolvedCount(s);
    const stars = stageStars(s);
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
          <div class="progress-bar" aria-hidden="true"><span style="width:${Math.round((solved / s.tasks.length) * 100)}%"></span></div>
          <div class="side-row"><span>پیشرفت: <b>${fa(solved)} / ${fa(s.tasks.length)}</b></span><span>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span></div>
          <div class="lesson-card-box side-badge"><b>🏅 نشان این ایستگاه:</b><br>${esc(s.badge)} ${solved === s.tasks.length ? '✅ باز شد!' : '(با حل همهٔ تمرین‌ها باز می‌شود)'}</div>
          <button type="button" id="sideBackMap">🗺️ بازگشت به نقشهٔ ایستگاه‌ها</button>
          <button type="button" class="btn-soft" id="sideStudio">🧪 آزمایشگاه آزاد عدد</button>
        </aside>
        <section class="stage-paper">
          <div class="mode-tabs" role="tablist" aria-label="بخش‌های ایستگاه">
            <button type="button" role="tab" class="mode-tab" id="tabLesson" aria-selected="${activeTab === 'lesson'}">📖 ۱. درسنامهٔ تعاملی (اول یاد بگیر)</button>
            <button type="button" role="tab" class="mode-tab" id="tabTasks" aria-selected="${activeTab === 'task'}">🎯 ۲. تمرین گام‌به‌گام (${fa(solved)}/${fa(s.tasks.length)})</button>
          </div>
          ${innerHtml}
        </section>
      </div>`;
  }
  function bindShellButtons() {
    if ($('sideBackMap')) $('sideBackMap').onclick = renderMap;
    if ($('sideStudio')) $('sideStudio').onclick = renderStudio;
    if ($('tabLesson')) $('tabLesson').onclick = () => openLesson(si);
    if ($('tabTasks')) $('tabTasks').onclick = () => openTask(si, qi);
  }
  function destroyTools() {
    labApi = null;
    demoApi = null;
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
    addcol: '👆 دکمه‌های + و − را بزن؛ ستونی که تغییر می‌کند رنگی می‌شود.',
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
    stageStartedAt = Date.now();
    drawLesson();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function workedSteps(text) {
    /* «نمونهٔ کتاب: …» را جمله‌به‌جمله به گام‌های شماره‌دار می‌شکند */
    const parts = String(text).split(/(?<=[.؛])\s+/).map((x) => x.trim()).filter(Boolean);
    return parts.length > 1 ? `<ol class="worked-steps">${parts.map((p, i) => `<li style="--d:${(i * 0.12).toFixed(2)}s">${esc(p)}</li>`).join('')}</ol>` : `<p class="worked-one">${esc(text)}</p>`;
  }

  function drawLesson() {
    const s = D.stages[si];
    destroyTools();
    let stepHtml = '';
    if (lessonStep === 0) {
      stepHtml = `
        <div class="lesson-card-box lesson-story">
          <h3>🎬 گام اول: داستان و کشف با دست خودت</h3>
          <p>${esc(s.lesson.story)}</p>
        </div>
        <div class="lesson-visual-box">
          <p class="demo-hint">${esc(DEMO_HINT[s.demoKind] || '')}</p>
          <div id="demoMount" class="demo-mount"></div>
          <div class="lesson-controls"><button type="button" class="btn-soft" id="btnSpeakLesson">🔊 شنیدن درسنامه</button></div>
        </div>`;
    } else if (lessonStep === 1) {
      stepHtml = `
        <div class="lesson-card-box">
          <h3>🔑 گام دوم: قانون طلایی و نمونهٔ کتاب</h3>
          <div class="formula-badge">${esc(s.lesson.formula)}</div>
          <h4 class="worked-title">📘 نمونهٔ کتاب، گام‌به‌گام:</h4>
          ${workedSteps(s.lesson.worked)}
        </div>
        <div class="lesson-visual-box">
          <p class="demo-hint">ابزار را دوباره امتحان کن و نمونهٔ کتاب را خودت بساز.</p>
          <div id="demoMount" class="demo-mount"></div>
          <div class="lesson-controls"><button type="button" class="btn-soft" id="btnSpeakLesson">🔊 شنیدن قانون و مثال</button></div>
        </div>`;
    } else {
      stepHtml = `
        <div class="trap-box">
          <h3>⚠️ گام سوم: حواست به این دام امتحانی باشد!</h3>
          <p>${esc(s.lesson.trap)}</p>
        </div>
        <div class="lesson-card-box">
          <b>📌 خلاصهٔ سریع قبل از تمرین:</b><br><span>${esc(s.lesson.formula)}</span>
        </div>
        <div class="lesson-card-box ready-box">
          <b>🧭 در تمرین‌ها چه خبر است؟</b>
          <ul>
            <li>${fa(s.tasks.length)} تمرین داری: ${fa(s.tasks.filter((t) => t.kind === 'lab').length)} کار با ابزار، ${fa(s.tasks.filter((t) => t.kind === 'number').length)} پاسخ عددی و ${fa(s.tasks.filter((t) => t.kind === 'choice').length)} چندگزینه‌ای.</li>
            <li>هر جا گیر کردی، دکمهٔ «💡 گام بعدی راهنما» را بزن؛ گام‌ها یکی‌یکی باز می‌شوند.</li>
            <li>بدون باز کردن گام‌ها، ۳ ستاره و امتیاز بیشتر می‌گیری.</li>
          </ul>
        </div>`;
    }

    main.innerHTML = renderStageShell(`
      <div class="lesson-stepper" role="group" aria-label="گام‌های درسنامه">
        ${['۱. کشف تعاملی', '۲. قانون و مثال کتاب', '۳. نکتهٔ امتحانی'].map((l, i) => `<button type="button" class="step-pill ${lessonStep === i ? 'active' : ''} ${lessonStep > i ? 'past' : ''}" data-lstep="${i}" aria-current="${lessonStep === i ? 'step' : 'false'}">${l}</button>`).join('<span class="step-line" aria-hidden="true"></span>')}
      </div>
      ${stepHtml}
      <div class="action-row">
        <button type="button" id="btnPrevLesson" ${lessonStep === 0 ? 'disabled' : ''}>→ گام قبلی</button>
        <button type="button" class="btn-primary" id="btnNextLesson">${lessonStep < 2 ? 'گام بعدی درسنامه ←' : '🎯 یاد گرفتم! شروع تمرین‌های ایستگاه ←'}</button>
      </div>`, 'lesson');

    bindShellButtons();
    if ($('demoMount')) demoApi = K.mount($('demoMount'), s.demoKind, DEMO_CFG[s.demoKind] || {}, () => playTone('tap'));
    main.querySelectorAll('[data-lstep]').forEach((b) => (b.onclick = () => { lessonStep = Number(b.dataset.lstep); drawLesson(); }));
    if ($('btnSpeakLesson')) $('btnSpeakLesson').onclick = () => speakText(lessonStep === 0 ? s.lesson.story : `${s.lesson.formula}. ${s.lesson.worked}`);
    $('btnPrevLesson').onclick = () => { if (lessonStep > 0) { lessonStep--; drawLesson(); } };
    $('btnNextLesson').onclick = () => {
      if (lessonStep < 2) { lessonStep++; playTone('step'); drawLesson(); return; }
      if (!profile.lessons[s.id]) { profile.lessons[s.id] = true; profile.xp += 15; saveState(); }
      openTask(si, Math.max(0, s.tasks.findIndex((t) => !profile.done[t.id]?.ok)));
    };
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
      <nav class="task-dots" aria-label="فهرست تمرین‌های ایستگاه">
        ${s.tasks.map((item, idx) => `<button type="button" class="task-dot ${profile.done[item.id]?.ok ? 'solved' : ''}" data-goto-task="${idx}" aria-current="${idx === qi ? 'step' : 'false'}">${profile.done[item.id]?.ok ? '✓ ' : ''}سؤال ${fa(idx + 1)}</button>`).join('')}
      </nav>
      <div class="task-prompt-box">
        <div class="task-meta">
          <small>تمرین ${fa(qi + 1)} از ${fa(s.tasks.length)} – ${KIND_LABEL[t.kind]}</small>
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
    $('btnReadPrompt').onclick = () => speakText(t.prompt);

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
      ${taskSolved ? `<button type="button" class="btn-gold" id="btnNextTask">${qi < s.tasks.length - 1 ? 'تمرین بعدی ←' : si < D.stages.length - 1 ? '🎉 ایستگاه بعدی ←' : '🏆 مشاهدهٔ گواهی‌نامه!'}</button>` : ''}`;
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
    ['🌍', 'جمعیت جهان در سال ۱۴۰۴ از ۸ میلیارد نفر گذشت.', 8000000000],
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
    const pct = Math.round((done / allTasks.length) * 100);
    const stars = totalStars();
    const mastered = D.stages.filter((s) => stageSolvedCount(s) === s.tasks.length).length;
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
      subtitle: done === allTasks.length ? 'استادی عددنویسی و معرفی میلیارد — فصل اول ریاضی پنجم' : 'پیشرفت یادگیری عددنویسی و میلیارد — فصل اول ریاضی پنجم',
      name: profile.name,
      number: certCode,
      accent: '#1d4fa8', accent2: '#a0671a',
      course: 'دورهٔ آموزشی تعاملی «عددستان» (فصل اول ریاضی پنجم: یادآوری عددنویسی و محاسبات عددی، معرفی میلیارد)',
      achievement: done === allTasks.length ? 'همهٔ ' + fa(allTasks.length) + ' تمرین آن را با موفقیت به پایان رسانده' : fa(done) + ' تمرین از ' + fa(allTasks.length) + ' تمرین آن (' + fa(pct) + '٪) را با موفقیت حل کرده',
      stats: [
        { value: fa(done) + ' / ' + fa(allTasks.length), label: 'تمرین حل‌شده (' + fa(pct) + '٪)' },
        { icon: '⭐', value: fa(stars) + ' / ' + fa(D.stages.length * 3), label: 'ستارهٔ مهارت' },
        { icon: '🏅', value: fa(mastered) + ' / ' + fa(D.stages.length), label: 'نشان ایستگاه' },
        { icon: '🔥', value: fa(profile.bestCombo), label: 'رکورد کمبوی پیاپی' }
      ],
      skillsTitle: 'کارنامهٔ مهارت‌های عددستان',
      skills: D.stages.map((s) => { const c = stageSolvedCount(s); return { title: s.title, sub: s.topic + ' — ' + fa(c) + ' از ' + fa(s.tasks.length) + ' تمرین', done: c === s.tasks.length }; }),
      quote: done === allTasks.length ? 'آفرین عددشناس! از یکان تا میلیارد، همهٔ رده‌ها را خواندی، نوشتی، مقایسه کردی و تقریب زدی.' : 'هر ایستگاهی که کامل شود، یک نشان 🏅 کنار مهارتش می‌نشیند. اول درسنامه، بعد تمرین گام‌به‌گام؛ ادامه بده!',
      seal: { label: 'عددستان', sub: done === allTasks.length ? 'مهر استادی' : 'مهر پیشرفت' }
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
    const total = allTasks.length;
    const done = totalSolved();
    const next = D.stages.find((u) => u.tasks.some((x) => !profile.done[x.id]?.ok));
    const msg = done === 0
      ? 'از ایستگاه اول شروع کن؛ اول با ابزار درسنامه بازی کن، بعد تمرین‌ها را گام‌به‌گام حل کن. هر جا گیر کردی، گام بعدی راهنما را باز کن!'
      : done >= total
        ? 'همهٔ ' + fa(total) + ' تمرین را حل کرده‌ای! گواهی‌نامه‌ات را چاپ کن و به دوستانت هم یاد بده.'
        : fa(done) + ' تمرین از ' + fa(total) + ' را حل کرده‌ای. ادامهٔ سفر: «' + (next ? next.title : '') + '».';
    hc.decorateHome(main, msg);
  };
  const baseOpenTask = openTask;
  openTask = function (a, b) {
    HC()?.taskStart();
    baseOpenTask(a, b);
  };
  HC()?.mount({ gameId: GAME_ID, music: 'music8.mp3', name: profile.name, intro: 'سلام! من حکیمم. در عددستان با جدول ارزش مکانی و ماشین ×۱۰ بازی می‌کنیم و پله‌پله تا یک میلیارد بالا می‌رویم. آماده‌ای؟' });
  renderMap();

  window.AdadApp = {
    getState: () => profile,
    openLesson,
    openTask,
    renderMap: () => renderMap(),
    renderStudio,
    renderCertificate,
    get view() { return view; }
  };
})();
