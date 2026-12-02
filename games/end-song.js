/* ============================================================
   🎵 آهنگ پایان بازی‌های تخته‌ای (مار و پله، مار و پلهٔ آنلاین، منچ آنلاین)
   - win  → «بردم هورا»  (audio/suno/board-win.mp3)
   - next → «بازی بعدی مال توئه» (audio/suno/board-next.mp3)
   - questWin → «از پنج وادی گذشتم» (audio/suno/quest-win.mp3) — وادی‌های حکیم
   ساخته‌شده با هوش مصنوعی (Suno) · متن: حکیمستان
   API:  HakimEndSong.play('win'|'next'|'questWin', { bg: <audio> })
         HakimEndSong.stop()
   ============================================================ */
(function () {
  'use strict';
  if (window.HakimEndSong) return;

  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^/]*$/, '') : '';
  })();
  var SONGS = {
    win:  { src: BASE + 'audio/suno/board-win.mp3',  title: 'بردم، هورا!' },
    next: { src: BASE + 'audio/suno/board-next.mp3', title: 'بازی بعدی مال توئه' },
    questWin: { src: BASE + 'audio/suno/quest-win.mp3', title: 'از پنج وادی گذشتم' }
  };
  /* یک wav کوتاهِ بی‌صدا برای «باز کردن قفل» پخش در iOS با اولین لمس */
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

  var audio = new Audio();
  audio.preload = 'none';
  audio.volume = 0.8;
  var unlocked = false, current = null, bgEl = null, bgWasPlaying = false, pill = null;

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
    if (current) return;
    try {
      audio.src = SILENT;
      var p = audio.play();
      if (p && p.then) p.then(function () { if (!current) audio.pause(); }).catch(function () {});
    } catch (e) {}
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  function css() {
    if (document.getElementById('hes-css')) return;
    var st = document.createElement('style');
    st.id = 'hes-css';
    st.textContent =
      '.hes-pill{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9999;' +
      'transform:translate(-50%,140%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);' +
      'padding:8px 10px 8px 14px;border-radius:999px;direction:rtl;font-family:inherit;color:#fff;' +
      'background:linear-gradient(135deg,#7c3aed,#db2777 55%,#f59e0b);box-shadow:0 10px 30px rgba(124,58,237,.35),0 0 0 2px rgba(255,255,255,.55) inset;' +
      'transition:transform .5s cubic-bezier(.3,1.5,.5,1),opacity .3s;opacity:0}' +
      '.hes-pill.in{transform:translate(-50%,0);opacity:1}' +
      '.hes-pill.next{background:linear-gradient(135deg,#0ea5a4,#2563eb 60%,#7c3aed)}' +
      '.hes-pill.questWin{background:linear-gradient(135deg,#b45309,#7c2d12 50%,#4c1d95)}' +
      '.hes-eq{display:flex;align-items:flex-end;gap:2px;height:18px;width:20px;flex:none}' +
      '.hes-eq i{display:block;width:4px;border-radius:2px;background:#fff;height:30%;animation:hesEq .9s ease-in-out infinite}' +
      '.hes-eq i:nth-child(2){animation-delay:-.3s}.hes-eq i:nth-child(3){animation-delay:-.6s}.hes-eq i:nth-child(4){animation-delay:-.45s}' +
      '.hes-pill.paused .hes-eq i{animation:none;height:25%}' +
      '@keyframes hesEq{0%,100%{height:25%}50%{height:100%}}' +
      '.hes-txt{display:flex;flex-direction:column;line-height:1.25;min-width:0}' +
      '.hes-txt b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.hes-txt small{font-size:11px;opacity:.92;white-space:nowrap}' +
      '.hes-btn{flex:none;width:36px;height:36px;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;' +
      'background:rgba(255,255,255,.95);color:#5b21b6;box-shadow:0 2px 8px rgba(0,0,0,.18)}' +
      '.hes-btn:focus-visible{outline:3px solid #fde68a;outline-offset:2px}' +
      '.hes-btn svg{width:16px;height:16px;fill:currentColor}' +
      '.hes-x{background:rgba(255,255,255,.25);color:#fff;width:28px;height:28px}' +
      '@media (prefers-reduced-motion:reduce){.hes-pill{transition:none}.hes-eq i{animation:none;height:60%}}';
    document.head.appendChild(st);
  }

  var ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 4 2.5z"/></svg>';
  var ICON_X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';

  function buildPill(kind) {
    css();
    removePill(true);
    pill = document.createElement('div');
    pill.className = 'hes-pill' + (kind === 'win' ? '' : ' ' + kind);
    pill.setAttribute('role', 'region');
    pill.setAttribute('aria-label', 'آهنگ پایان بازی');
    pill.innerHTML =
      '<span class="hes-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="hes-txt"><b>♪ ' + SONGS[kind].title + '</b><small>آهنگ حکیمستان · ساخته‌شده با هوش مصنوعی</small></span>' +
      '<button type="button" class="hes-btn hes-pp" aria-label="توقف آهنگ">' + ICON_PAUSE + '</button>' +
      '<button type="button" class="hes-btn hes-x" aria-label="بستن آهنگ">' + ICON_X + '</button>';
    document.body.appendChild(pill);
    pill.querySelector('.hes-pp').addEventListener('click', function () {
      if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
      else audio.pause();
    });
    pill.querySelector('.hes-x').addEventListener('click', function () { stop(); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (pill) pill.classList.add('in'); }); });
  }
  function syncPill() {
    if (!pill) return;
    var paused = audio.paused;
    pill.classList.toggle('paused', paused);
    var b = pill.querySelector('.hes-pp');
    b.innerHTML = paused ? ICON_PLAY : ICON_PAUSE;
    b.setAttribute('aria-label', paused ? (audio.ended ? 'پخش دوباره' : 'ادامهٔ آهنگ') : 'توقف آهنگ');
  }
  function removePill(now) {
    var el = pill; pill = null;
    if (!el) return;
    if (now) { el.remove(); return; }
    el.classList.remove('in');
    setTimeout(function () { el.remove(); }, 450);
  }

  audio.addEventListener('play', function () {
    if (current && bgEl && !bgEl.paused) { bgEl.pause(); bgWasPlaying = true; }
    syncPill();
  });
  audio.addEventListener('pause', syncPill);
  audio.addEventListener('ended', function () { syncPill(); resumeBg(); });
  audio.addEventListener('error', function () {
    if (!current) return;
    current = null; removePill(true); resumeBg();
  });

  function resumeBg() {
    if (bgEl && bgWasPlaying) { var p = bgEl.play(); if (p && p.catch) p.catch(function () {}); }
    bgWasPlaying = false;
  }

  function halt() {
    current = null;
    try { audio.pause(); } catch (e) {}
  }

  function play(kind, opts) {
    if (!SONGS[kind]) return;
    opts = opts || {};
    if (current === kind && pill) return; /* همان آهنگ در حال پخش است (پایان تکراری از سرور) */
    var keepBg = current && bgWasPlaying;
    halt();
    removePill(true);
    bgEl = opts.bg || bgEl || null;
    bgWasPlaying = keepBg || !!(bgEl && !bgEl.paused);
    if (bgEl && !bgEl.paused) bgEl.pause();
    current = kind;
    audio.src = SONGS[kind].src;
    buildPill(kind);
    var p = audio.play();
    if (p && p.catch) p.catch(function () { syncPill(); });
    syncPill();
  }

  /* توقف + برگرداندن موسیقی پس‌زمینه (اگر قبلاً روشن بود) */
  function stop() {
    var was = current || pill;
    halt();
    removePill(false);
    if (was) resumeBg();
  }

  window.HakimEndSong = { play: play, stop: stop, isPlaying: function () { return !!current && !audio.paused; } };
})();
