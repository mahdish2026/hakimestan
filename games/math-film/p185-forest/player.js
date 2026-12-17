'use strict';
(() => {
  const data = window.P185ForestData;
  if (!data || !Array.isArray(data.scenes) || !data.scenes.length) return;

  const audio = document.getElementById('forest-audio');
  const nav = document.getElementById('scene-nav');
  const stage = document.getElementById('forest-stage');
  const paperSequence = document.getElementById('paper-sequence');
  const status = document.getElementById('film-status');
  const playAllButton = document.getElementById('play-all');
  let currentIndex = 0;
  let playSequence = false;
  let requestId = 0;
  let readySource = '';

  const GAME_ID = 'math-film-p185-forest';
  const PROGRESS_KEY = 'hakim.mathfilm.v1';
  const progressStartedAt = Date.now();
  const reportedMilestones = Object.create(null);
  function readProgressStore() {
    try {
      const value = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (_) { return {}; }
  }
  const savedRecord = readProgressStore()[data.id] || {};
  const progress = {
    seen: savedRecord.seen && typeof savedRecord.seen === 'object' && !Array.isArray(savedRecord.seen) ? Object.assign({}, savedRecord.seen) : {},
    last: Number.isInteger(savedRecord.last) ? savedRecord.last : 0,
    n: 0,
    total: data.scenes.length,
    done: 0
  };
  function saveProgress() {
    try {
      const store = readProgressStore();
      const previous = store[data.id] && typeof store[data.id] === 'object' ? store[data.id] : {};
      const seen = Object.assign({}, previous.seen && typeof previous.seen === 'object' ? previous.seen : {}, progress.seen);
      const n = data.scenes.filter(scene => !!seen[scene.id]).length;
      const updated = Object.assign({}, previous, {
        seen,
        last: progress.last,
        n,
        total: data.scenes.length,
        done: n >= data.scenes.length ? 1 : 0
      });
      store[data.id] = updated;
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(store));
      progress.seen = seen;
      progress.n = n;
      progress.total = data.scenes.length;
      progress.done = updated.done;
      return true;
    } catch (_) { return false; }
  }
  function markSceneSeen(scene, index) {
    if (progress.seen[scene.id]) return;
    progress.seen[scene.id] = 1;
    progress.last = index;
    if (!saveProgress()) return;
    [0.25, 0.5, 0.75, 1].forEach(milestone => {
      const need = Math.ceil(milestone * progress.total);
      if (progress.n < need || reportedMilestones[milestone] || (progress.n !== need && milestone < 1)) return;
      reportedMilestones[milestone] = true;
      const companion = window.HakimCompanion;
      if (companion && typeof companion.reportStage === 'function') {
        companion.reportStage({
          gameId: GAME_ID,
          stage: 'فیلم پاسخ نمونهٔ غیرانحصاری صفحهٔ ۱۸۵' + (milestone < 1 ? ' (' + toFa(Math.round(milestone * 100)) + '٪ دیده شد)' : ''),
          stageId: 'film',
          solved: progress.n,
          total: progress.total,
          stars: milestone === 1 ? 3 : Math.round(milestone * 3),
          durationSec: (Date.now() - progressStartedAt) / 1000,
          startedAt: progressStartedAt
        });
      }
    });
  }

  const toFa = value => String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
  const currentScene = () => data.scenes[currentIndex];
  function prefersReducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
  }
  function updateNarrativeMotion() {
    if (!paperSequence) return;
    const motion = currentScene().motion;
    const cues = motion && Array.isArray(motion.cues) ? motion.cues : [];
    if (!motion || motion.type !== 'paper-stewardship' || !cues.length || prefersReducedMotion() || audio.paused || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      paperSequence.dataset.beat = 'static';
      return;
    }
    const progress = Math.max(0, Math.min(1, audio.currentTime / audio.duration));
    let beat = 0;
    cues.forEach((cue, index) => { if (Number.isFinite(cue) && progress >= cue) beat = index; });
    paperSequence.dataset.beat = String(beat);
  }

  function setStatus(message) { status.textContent = message; }

  function renderNav() {
    nav.replaceChildren();
    data.scenes.forEach((scene, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-button';
      button.dataset.sceneId = scene.id;
      button.setAttribute('aria-pressed', String(index === currentIndex));
      const number = document.createElement('span');
      number.className = 'scene-number';
      number.textContent = toFa(index + 1);
      const label = document.createElement('span');
      label.textContent = scene.title;
      button.append(number, label);
      button.addEventListener('click', () => selectScene(index, 0, { pause: true }));
      nav.appendChild(button);
    });
  }

  function updateVisual() {
    const scene = currentScene();
    stage.style.setProperty('--clip-progress', '0');
    document.getElementById('scene-title').textContent = scene.title;
    document.getElementById('scene-narration').textContent = scene.narration;
    document.getElementById('stage-title').textContent = scene.title;
    document.getElementById('stage-summary').textContent = scene.summary;
    stage.setAttribute('aria-label', `${scene.title}. ${scene.summary}`);
    paperSequence.hidden = !(scene.motion && scene.motion.type === 'paper-stewardship');
    paperSequence.dataset.beat = 'static';
    document.querySelectorAll('.visual-symbol').forEach(symbol => {
      symbol.classList.toggle('is-shown', symbol.dataset.art === scene.art);
    });
    stage.classList.remove('is-ready');
    requestAnimationFrame(() => stage.classList.add('is-ready'));
    document.querySelectorAll('.scene-button').forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === currentIndex));
    });
    document.body.dataset.scene = scene.id;
  }

  audio.addEventListener('loadedmetadata', () => { readySource = audio.currentSrc; });
  audio.addEventListener('emptied', () => { readySource = ''; });

  function waitForMetadata(id, expectedSource) {
    return new Promise((resolve, reject) => {
      if (id !== requestId) return reject(new Error('stale scene request'));
      if (audio.readyState >= 1 && audio.currentSrc === expectedSource && readySource === expectedSource) return resolve();
      let settled = false;
      const cleanup = () => {
        audio.removeEventListener('loadedmetadata', onReady);
        audio.removeEventListener('error', onError);
        window.clearTimeout(timer);
      };
      const finish = (error) => {
        if (settled) return;
        settled = true;
        cleanup();
        error ? reject(error) : resolve();
      };
      const onReady = () => {
        if (id !== requestId) return finish(new Error('stale scene request'));
        if (audio.currentSrc === expectedSource) {
          readySource = expectedSource;
          finish();
        }
      };
      const onError = () => {
        if (audio.currentSrc === expectedSource) finish(new Error('audio could not be decoded'));
      };
      const timer = window.setTimeout(() => finish(new Error('audio metadata timeout')), 15000);
      audio.addEventListener('loadedmetadata', onReady);
      audio.addEventListener('error', onError);
    });
  }

  async function selectScene(index, seconds = 0, options = {}) {
    if (!Number.isInteger(index) || index < 0 || index >= data.scenes.length) return false;
    const scene = data.scenes[index];
    const id = ++requestId;
    currentIndex = index;
    if (options.pause !== false) {
      playSequence = false;
      audio.pause();
    }
    updateVisual();
    renderNav();
    const source = new URL(scene.audio, location.href).href;
    if (audio.src !== source) {
      readySource = '';
      audio.src = source;
      audio.load();
    }
    setStatus(`بخش ${toFa(index + 1)} از ${toFa(data.scenes.length)}: ${scene.title}`);
    try {
      await waitForMetadata(id, source);
      if (id !== requestId) return false;
      const target = Math.max(0, Math.min(Number(seconds) || 0, Math.max(0, audio.duration - 0.08)));
      if (target > 0.04) {
        const ranges = audio.seekable;
        let targetIsSeekable = false;
        for (let range = 0; range < ranges.length; range++) {
          if (target >= ranges.start(range) && target <= ranges.end(range)) targetIsSeekable = true;
        }
        if (!targetIsSeekable) {
          setStatus('این فایل در این محیط امکان پرش زمانی ندارد؛ از آغاز همین بخش پخش کنید.');
          return false;
        }
      }
      if (Math.abs(audio.currentTime - target) > 0.04) audio.currentTime = target;
      return true;
    } catch (error) {
      if (id === requestId) setStatus(`صدای این بخش بارگیری نشد: ${error.message}`);
      return false;
    }
  }

  async function playCurrent() {
    const id = requestId;
    const source = new URL(currentScene().audio, location.href).href;
    try {
      await waitForMetadata(id, source);
      if (id !== requestId) return;
      await audio.play();
    } catch (_) {
      if (id === requestId) setStatus('پخش صدا ممکن نشد؛ دکمهٔ پخشِ خودِ فایل صوتی را امتحان کنید.');
    }
  }

  async function startFullAnswer() {
    if (playSequence && !audio.paused) {
      playSequence = false;
      audio.pause();
      playAllButton.textContent = '▶ پخش پاسخ از آغاز';
      setStatus('روایت متوقف شد؛ برای شروع دوباره، پخش از آغاز را بزنید.');
      return;
    }
    if (playSequence && audio.paused) {
      playAllButton.textContent = '❚❚ توقف روایت';
      await playCurrent();
      return;
    }
    playSequence = true;
    playAllButton.textContent = '❚❚ توقف روایت';
    await selectScene(0, 0, { pause: false });
    playSequence = true;
    await playCurrent();
  }

  audio.addEventListener('ended', async () => {
    stage.classList.remove('is-playing');
    updateNarrativeMotion();
    markSceneSeen(currentScene(), currentIndex);
    if (!playSequence) {
      setStatus(`پایان بخش: ${currentScene().title}`);
      return;
    }
    if (currentIndex >= data.scenes.length - 1) {
      playSequence = false;
      playAllButton.textContent = '▶ پخش پاسخ از آغاز';
      setStatus('پاسخ نمونه به پایان رسید.');
      return;
    }
    const nextIndex = currentIndex + 1;
    await selectScene(nextIndex, 0, { pause: false });
    playSequence = true;
    await playCurrent();
  });

  audio.addEventListener('play', () => {
    stage.classList.add('is-playing');
    updateNarrativeMotion();
    if (playSequence) playAllButton.textContent = '❚❚ توقف روایت';
    setStatus(`در حال پخش: ${currentScene().title}`);
  });
  audio.addEventListener('pause', () => {
    stage.classList.remove('is-playing');
    updateNarrativeMotion();
    if (playSequence) playAllButton.textContent = '▶ ادامهٔ روایت';
  });
  audio.addEventListener('error', () => setStatus('مرورگر نتوانست فایل صوتی این بخش را رمزگشایی کند.'));
  audio.addEventListener('timeupdate', () => {
    const progress = audio.duration > 0 ? audio.currentTime / audio.duration : 0;
    stage.style.setProperty('--clip-progress', String(Math.max(0, Math.min(1, progress))));
    updateNarrativeMotion();
  });
  audio.addEventListener('seeked', updateNarrativeMotion);
  playAllButton.addEventListener('click', startFullAnswer);
  document.getElementById('previous-scene').addEventListener('click', () => selectScene(Math.max(0, currentIndex - 1), 0));
  document.getElementById('next-scene').addEventListener('click', () => selectScene(Math.min(data.scenes.length - 1, currentIndex + 1), 0));

  const hashScene = decodeURIComponent(location.hash.slice(1));
  const initialIndex = data.scenes.findIndex(scene => scene.id === hashScene);
  currentIndex = initialIndex >= 0 ? initialIndex : 0;
  renderNav();
  updateVisual();
  selectScene(currentIndex, 0, { pause: true });

  // Narrow integration hook used only by the local human-review console.
  window.P185FOREST_REVIEW = {
    seek(sceneId, seconds = 0) {
      const index = data.scenes.findIndex(scene => scene.id === sceneId);
      if (index < 0) return Promise.resolve(false);
      return selectScene(index, seconds, { pause: true });
    },
    playAll: startFullAnswer,
    state() {
      return {
        id: currentScene().id,
        time: audio.currentTime,
        duration: audio.duration,
        playing: !audio.paused,
        source: audio.currentSrc
      };
    }
  };
})();
