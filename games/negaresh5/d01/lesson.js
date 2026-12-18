/* تماشاخانه — موتور مستقل درس ۱ نگارش پنجم */
(function () {
  'use strict';
  var D = window.NEGARESH_LESSON;
  var view = document.getElementById('view');
  var nameInput = document.getElementById('studentNameInput');
  var soundBtn = document.getElementById('soundBtn');
  var helpDialog = document.getElementById('helpDialog');
  var toastEl = document.getElementById('nzToast');
  var STORE = 'hakim.negaresh5.v1';
  var GAME_ID = 'negaresh5-d01';
  var audio = new Audio();
  var currentView = 'film', currentBeat = 0, autoPlay = false, autoEnd = 0, playSeq = 0;
  var soundOn = true, fallbackTimer = null, toastTimer = null;
  var currentGame = 'letters', letterInput = '', pairPick = [], pairDeck = null;
  var beats = [];

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function fa(v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  function img(f) { return 'negaresh5/d01/img/' + f; }
  function aud(f) { return 'negaresh5/d01/a/' + f; }
  function activity(id) { return D.activities.filter(function (a) { return a.id === id; })[0]; }
  function scene(id) { return D.scenes.filter(function (s) { return s.id === id; })[0] || {}; }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3600);
  }
  function blankState() { return {seen:{}, activitySeen:{}, games:{}, quiz:{answers:{},checked:{},index:0,completed:false}, name:''}; }
  function loadState() {
    var s = blankState();
    try {
      var old = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (old && typeof old === 'object') {
        s.seen = old.seen || {}; s.activitySeen = old.activitySeen || {};
        s.games = old.games && typeof old.games === 'object' && !Array.isArray(old.games) ? old.games : {};
        // Ignore malformed or out-of-range saved pair indices.
        if (!Array.isArray(s.games.pairs)) delete s.games.pairs;
        else s.games.pairs = s.games.pairs.filter(function (i, index, all) {
          return Number.isInteger(i) && i >= 0 && i < D.pairGame.length && all.indexOf(i) === index;
        });
        s.quiz = Object.assign(s.quiz, old.quiz || {}); s.name = old.name || '';
      }
    } catch (_) {}
    return s;
  }
  var state = loadState();
  function saveState() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (_) {} }
  function getName() {
    var cert = document.getElementById('certNameInput');
    var n = (cert && cert.value.trim()) || (nameInput && nameInput.value.trim()) || state.name || '';
    return n.replace(/\s+/g, ' ').slice(0, 40);
  }
  function setName(n) {
    state.name = String(n || '').trim(); saveState();
    if (nameInput && nameInput.value !== state.name) nameInput.value = state.name;
    var cert = document.getElementById('certNameInput'); if (cert && cert.value !== state.name) cert.value = state.name;
  }
  function teacherAnswer(o) {
    var n = getName(); if (!n || !window.Hakim || typeof window.Hakim.saveAnswer !== 'function') return;
    try {
      window.Hakim.saveAnswer({student_name:n,game_id:GAME_ID,stage:o.stage || 'تماشاخانه',question_id:o.id || '',question_num:o.num,
        question_text:o.q || '',student_answer:o.answer || '',correct_answer:o.correct || '',is_correct:!!o.correctFlag,attempts:o.attempts || 1,time_taken:0});
    } catch (_) {}
  }
  function teacherStage(id, solved, total, score) {
    var n = getName(); if (!n || !window.Hakim || typeof window.Hakim.saveSession !== 'function') return;
    var key = GAME_ID + '|' + id;
    state.reported = state.reported || {}; if (state.reported[key]) return; state.reported[key] = true; saveState();
    try {
      window.Hakim.saveSession({student_name:n,game_id:GAME_ID,experiment_id:GAME_ID + '-' + id,duration:1,
        score:score == null ? Math.round(solved / Math.max(1,total) * 100) : score,stars:3,completed:solved >= total,attempts:1,
        details:{lesson:'نگارش پنجم — تماشاخانه',stage:id,solved:solved,total:total}});
    } catch (_) {}
  }

  function makeBeats() {
    var out = [{id:'intro',kind:'intro',title:D.intro.title,text:D.intro.text,image:D.intro.image,animation:D.intro.animation,emoji:D.intro.emoji,audio:'intro.mp3',scene:'s1',stage:'intro',label:'ورود'}];
    D.scenes.forEach(function (sc) {
      (sc.activities || []).forEach(function (id) {
        var a = activity(id); if (!a) return;
        ['concept','answer','reason'].forEach(function (stage, i) {
          out.push({id:a.id + '-' + stage,kind:'activity',activity:a.id,title:a.title,text:a[stage],image:a.image,animation:a.animation,emoji:a.emoji,
            audio:a.id + '-' + stage + '.mp3',scene:sc.id,stage:stage,label:['توضیح','پاسخ کامل','دلیل'][i],stageIndex:i});
        });
      });
    });
    out.push({id:'summary',kind:'summary',title:D.summary.title,text:D.summary.text,image:D.summary.image,animation:D.summary.animation,emoji:D.summary.emoji,audio:'summary.mp3',scene:'s7',stage:'summary',label:'جمع‌بندی'});
    return out;
  }
  function beatIndex(id, stage) {
    for (var i = 0; i < beats.length; i++) if (beats[i].id === id + (stage ? '-' + stage : '')) return i;
    return -1;
  }
  function isPlaying() { return !audio.paused || !!fallbackTimer || (window.speechSynthesis && window.speechSynthesis.speaking); }
  function stopPlayback() {
    playSeq++; autoPlay = false; clearTimeout(fallbackTimer); fallbackTimer = null;
    try { audio.onended = null; audio.onerror = null; audio.pause(); } catch (_) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  }
  function markSeen(b) {
    if (!b) return;
    state.seen[b.id] = true;
    if (b.kind === 'activity') {
      state.activitySeen[b.activity] = state.activitySeen[b.activity] || {};
      state.activitySeen[b.activity][b.stage] = true;
      var a = activity(b.activity), all = ['concept','answer','reason'].every(function (s) { return state.activitySeen[b.activity][s]; });
      if (all) teacherStage(a.id, 3, 3);
    }
    saveState();
  }
  function beatFinished(seq) {
    if (seq !== playSeq) return;
    clearTimeout(fallbackTimer); fallbackTimer = null;
    var b = beats[currentBeat]; markSeen(b);
    if (autoPlay && currentBeat < autoEnd) {
      var next = currentBeat + 1, end = autoEnd;
      setTimeout(function () { if (seq === playSeq) playBeat(next, true, end); }, 320);
    } else {
      autoPlay = false; paintFilmControls();
    }
  }
  function fallbackBeat(seq, b) {
    if (seq !== playSeq || !soundOn || fallbackTimer) return;
    try { audio.onended = null; audio.onerror = null; audio.pause(); } catch (_) {}
    var finished = false;
    function finish() {
      if (finished || seq !== playSeq) return;
      finished = true; clearTimeout(fallbackTimer); fallbackTimer = null;
      beatFinished(seq);
    }
    /* A missing narration file must never skip the lesson. Keep the text on
       screen for a readable interval; speech synthesis is only an enhancement. */
    fallbackTimer = setTimeout(finish, Math.max(4500, b.text.length * 95));
    paintFilmControls();
    if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
      try {
        var u = new SpeechSynthesisUtterance(b.text); u.lang = 'fa-IR'; u.rate = .92; u.pitch = 1;
        var voices = window.speechSynthesis.getVoices() || [];
        var pv = voices.filter(function (v) { return /^fa/i.test(v.lang); })[0]; if (pv) u.voice = pv;
        u.onend = finish;
        /* Some headless browsers report an immediate synthesis error. The
           watchdog above still preserves the reading time for this section. */
        u.onerror = function () {};
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }
  function playBeat(index, auto, endIndex) {
    if (index < 0 || index >= beats.length) return;
    stopPlayback(); currentBeat = index; autoPlay = !!auto; autoEnd = typeof endIndex === 'number' ? endIndex : beats.length - 1;
    paintBeat(index); var seq = playSeq, b = beats[index];
    if (!soundOn) { toast('صدا خاموش است؛ متن هر بخش روی صفحه است.'); return; }
    if (D.audioAvailable && D.audioAvailable.indexOf(b.audio) < 0) { fallbackBeat(seq, b); return; }
    audio.src = aud(b.audio); audio.onended = function () { beatFinished(seq); };
    audio.onerror = function () { fallbackBeat(seq, b); };
    var p; try { p = audio.play(); } catch (_) { fallbackBeat(seq, b); return; }
    if (p && p.catch) p.catch(function (err) {
      if (seq !== playSeq) return;
      if (err && err.name === 'NotAllowedError') toast('برای شنیدن صدا، دوباره دکمهٔ پخش را بزن.');
      else fallbackBeat(seq, b);
    });
  }
  function goBeat(index) { stopPlayback(); currentBeat = Math.max(0, Math.min(beats.length - 1, index)); paintBeat(currentBeat); }

  function sceneSvg(type) {
    var open = '<svg viewBox="0 0 900 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">';
    var end = '</svg>';
    if (type === 'letters') return open +
      '<path d="M90 350 Q40 300 105 260 Q70 190 160 180 Q180 90 275 135 Q340 55 420 130 Q510 65 575 145 Q690 105 730 200 Q825 220 780 305 Q840 370 750 390 Z" fill="rgba(255,255,255,.88)" stroke="#67e8f9" stroke-width="5"/>' +
      ['ل','ط','ی','ف','ص','ب','ر'].map(function (x,i) { return '<g class="nz-letter-float" transform="translate(' + (190 + i * 85) + ' ' + (210 + (i%2)*75) + ')"><rect x="-29" y="-29" width="58" height="58" rx="15" fill="#fff" stroke="#a78bfa" stroke-width="3"/><text x="0" y="13" text-anchor="middle" font-size="38" class="nz-svg-label" fill="#6d28d9">' + x + '</text></g>'; }).join('') +
      '<text x="450" y="445" text-anchor="middle" font-size="42" class="nz-svg-label" fill="#9d174d">لطیف  •  صبر  •  خطر</text>' + end;
    if (type === 'opposites') return open +
      '<g class="nz-sun-rays" transform="translate(220 210)">' + Array.from({length:12},function(_,i){return '<path d="M0 -105 L0 -145" stroke="#fbbf24" stroke-width="9" stroke-linecap="round" transform="rotate(' + (i*30) + ')"/>';}).join('') + '</g>' +
      '<circle cx="220" cy="210" r="72" fill="#fde68a" stroke="#f59e0b" stroke-width="5"/><circle cx="195" cy="190" r="7" fill="#92400e"/><circle cx="245" cy="190" r="7" fill="#92400e"/><path d="M190 235 Q220 260 250 235" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>' +
      '<path class="nz-moon" d="M690 115 Q610 150 635 235 Q660 315 755 270 Q680 250 690 115Z" fill="#e0e7ff" stroke="#818cf8" stroke-width="5"/>' +
      '<rect x="90" y="350" width="300" height="90" rx="22" fill="rgba(255,255,255,.9)"/><text x="240" y="408" text-anchor="middle" font-size="36" class="nz-svg-label" fill="#b45309">روشن ☀</text>' +
      '<rect x="510" y="350" width="300" height="90" rx="22" fill="rgba(255,255,255,.9)"/><text x="660" y="408" text-anchor="middle" font-size="36" class="nz-svg-label" fill="#4338ca">تاریک 🌙</text>' + end;
    if (type === 'connectors') return open +
      '<rect x="65" y="110" width="310" height="150" rx="25" fill="rgba(255,255,255,.92)" stroke="#f9a8d4" stroke-width="4"/><text x="220" y="195" text-anchor="middle" font-size="30" class="nz-svg-label" fill="#9d174d">جملهٔ اول</text>' +
      '<rect x="525" y="110" width="310" height="150" rx="25" fill="rgba(255,255,255,.92)" stroke="#67e8f9" stroke-width="4"/><text x="680" y="195" text-anchor="middle" font-size="30" class="nz-svg-label" fill="#155e75">جملهٔ دوم</text>' +
      '<path class="nz-link-line" d="M375 185 C430 105 470 265 525 185" fill="none" stroke="#fbbf24" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="450" cy="185" r="58" fill="#fef3c7" stroke="#d99a22" stroke-width="4"/><text x="450" y="200" text-anchor="middle" font-size="34" class="nz-svg-label" fill="#9d174d">امّا</text>' +
      '<text x="450" y="405" text-anchor="middle" font-size="32" class="nz-svg-label" fill="#fff">معنا را با نشانهٔ ربط وصل کن 🧵</text>' + end;
    if (type === 'images') return open +
      '<path d="M0 390 Q180 250 350 385 T700 370 T900 390 V500 H0Z" fill="rgba(20,83,45,.55)"/>' +
      '<path class="nz-leaf" d="M180 80 Q250 105 220 175 Q150 150 180 80Z" fill="#f59e0b"/><path class="nz-leaf" d="M690 65 Q750 115 700 165 Q645 115 690 65Z" fill="#ef4444" style="animation-delay:1s"/>' +
      '<g fill="#fff"><circle class="nz-snow" cx="350" cy="80" r="9"/><circle class="nz-snow" cx="520" cy="40" r="7" style="animation-delay:1.2s"/><circle class="nz-snow" cx="780" cy="100" r="8" style="animation-delay:.6s"/></g>' +
      '<text x="450" y="450" text-anchor="middle" font-size="34" class="nz-svg-label" fill="#fff">رنگ، نور و شکل را ببین 🍂</text>' + end;
    if (type === 'sounds') return open +
      '<path d="M110 80 Q80 160 110 210 Q140 160 110 80Z" fill="#67e8f9"/><path d="M110 215 V390" stroke="#a5f3fc" stroke-width="18" stroke-linecap="round" opacity=".65"/>' +
      Array.from({length:18},function(_,i){return '<rect class="nz-wave-bar" x="' + (245 + i*25) + '" y="' + (250 - (i%4)*25) + '" width="12" height="' + (50 + (i%4)*50) + '" rx="6" fill="' + (i%2 ? '#c4b5fd' : '#67e8f9') + '"/>';}).join('') +
      '<text x="450" y="440" text-anchor="middle" font-size="34" class="nz-svg-label" fill="#fff">آبشار 💧  برگ‌ها 🍂  زنبور 🐝</text>' + end;
    if (type === 'summary') return open +
      '<circle cx="450" cy="220" r="145" fill="rgba(254,243,199,.25)" stroke="#fbbf24" stroke-width="5" stroke-dasharray="8 12"/>' +
      '<path class="nz-star-pop" d="M450 85 L475 155 L550 160 L490 210 L510 285 L450 240 L390 285 L410 210 L350 160 L425 155Z" fill="#fbbf24" stroke="#fff7ed" stroke-width="5"/>' +
      '<text x="450" y="405" text-anchor="middle" font-size="42" class="nz-svg-label" fill="#fff">تماشاخانه · یادگیریِ زنده ✦</text>' + end;
    return open +
      '<g transform="translate(600 210) scale(.42)"><g class="nz-pen"><path d="M250 330 L570 90 Q610 65 630 105 L650 145 L390 385Z" fill="#fbbf24" stroke="#fff7ed" stroke-width="6"/><path d="M250 330 L390 385 L300 420Z" fill="#fb7185"/></g></g>' +
      ['ل','ط','ی','ف'].map(function(x,i){return '<g class="nz-letter-float" transform="translate(' + (160 + i*180) + ' ' + (120 + (i%2)*80) + ')"><circle r="42" fill="rgba(255,255,255,.9)"/><text x="0" y="15" text-anchor="middle" font-size="42" class="nz-svg-label" fill="#9d174d">' + x + '</text></g>';}).join('') +
      '<text x="450" y="455" text-anchor="middle" font-size="32" class="nz-svg-label" fill="#fff">حروف را به کلمه و کلمه را به جمله تبدیل کن 🪶</text>' + end;
  }

  function paintFilmControls() {
    var b = beats[currentBeat] || beats[0]; if (!b) return;
    var toggle = document.getElementById('filmToggle'); if (toggle) toggle.textContent = isPlaying() ? '❚❚ توقف' : '▶ پخش';
    var bar = document.getElementById('filmProgress'); if (bar) bar.style.width = ((currentBeat + 1) / beats.length * 100).toFixed(2) + '%';
    var label = document.getElementById('filmProgressLabel'); if (label) label.textContent = fa(currentBeat + 1) + ' از ' + fa(beats.length);
    var steps = document.getElementById('filmSteps');
    if (steps) {
      if (b.kind === 'activity') {
        var a = activity(b.activity);
        steps.innerHTML = ['concept','answer','reason'].map(function (s,i) {
          var cls = i === b.stageIndex ? 'is-current' : (state.activitySeen[a.id] && state.activitySeen[a.id][s] ? 'is-done' : '');
          return '<button type="button" class="nz-stage-btn ' + cls + (s === 'answer' ? ' is-answer' : '') + '" data-action="film-stage" data-id="' + a.id + '" data-stage="' + s + '">' + fa(i+1) + '. ' + ['توضیح','پاسخ کامل','دلیل'][i] + '</button>';
        }).join('');
      } else steps.innerHTML = '';
    }
  }
  function paintBeat(index) {
    currentBeat = index; var b = beats[index]; if (!b) return;
    var im = document.getElementById('filmImage'); if (im) { im.src = img(b.image); im.alt = b.title; }
    var em = document.getElementById('filmEmoji'); if (em) em.textContent = b.emoji || '✨';
    var cap = document.getElementById('filmCaptionTitle'); if (cap) cap.textContent = b.title;
    var sub = document.getElementById('filmCaptionSub'); if (sub) sub.textContent = scene(b.scene).title + ' · صفحهٔ ' + scene(b.scene).page;
    var top = document.getElementById('filmSceneBadge'); if (top) top.textContent = scene(b.scene).title;
    var stageBadge = document.getElementById('filmStageBadge'); if (stageBadge) stageBadge.textContent = b.label;
    var svg = document.getElementById('filmSvg'); if (svg) svg.innerHTML = sceneSvg(b.animation);
    var text = document.getElementById('filmText'); if (text) { text.textContent = b.text; text.className = 'nz-film-text' + (b.stage === 'answer' ? ' is-answer' : b.stage === 'reason' ? ' is-reason' : ''); }
    paintFilmControls();
  }
  function renderFilm() {
    view.innerHTML = '<div class="nz-section-head"><div><h2>🎬 فیلم تماشاخانه</h2><p>هر فعالیت با توضیح، پاسخ کامل و دلیل؛ با انیمیشن و صدای حکیم.</p></div><span class="nz-badge">✦ ' + fa(beats.length) + ' بخش پویانمایی</span></div>' +
      '<div class="nz-film-shell"><div class="nz-film-stage" id="filmStage"><img class="nz-film-image" id="filmImage" src="' + img(beats[0].image) + '" alt=""><div class="nz-film-topline"><span id="filmSceneBadge"></span><span id="filmStageBadge"></span></div><div class="nz-film-emoji" id="filmEmoji"></div><div class="nz-scene-svg" id="filmSvg"></div><div class="nz-film-caption"><h3 id="filmCaptionTitle"></h3><p id="filmCaptionSub"></p></div></div>' +
      '<div class="nz-film-panel"><div class="nz-hakim-card"><div class="nz-hakim-avatar"><img src="' + img('hakim-studio.png') + '" alt="حکیم"></div><div><b>حکیم می‌گوید</b><small>با صدای فارسی و حرکات تصویری <span class="nz-speaking-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span></small></div></div><div class="nz-film-text" id="filmText"></div><div class="nz-stage-steps" id="filmSteps"></div><div class="nz-film-controls"><button type="button" data-action="film-prev">→ قبلی</button><button type="button" class="nz-play" id="filmToggle" data-action="film-toggle">▶ پخش</button><button type="button" data-action="film-next">بعدی ←</button></div><div class="nz-progress"><i id="filmProgress"></i></div><div class="nz-progress-label"><span>پیشرفت فیلم</span><span id="filmProgressLabel"></span></div></div></div>' +
      '<div class="nz-note teal" style="margin-top:18px"><span>💡</span><span>برای شروع، دکمهٔ پخش را بزن. در هر فعالیت اول توضیح، سپس پاسخ کامل و در آخر دلیل را می‌شنوی؛ متن هم همیشه همراه تصویر است.</span></div>';
    paintBeat(currentBeat);
  }

  function textCard(text, cls, title) { return '<div class="nz-text-card ' + (cls || '') + '">' + (title ? '<b>' + esc(title) + '</b><br>' : '') + esc(text) + '</div>'; }
  function sectionHead(title, sub, badge) { return '<div class="nz-section-head"><div><h2>' + esc(title) + '</h2><p>' + esc(sub) + '</p></div>' + (badge ? '<span class="nz-badge">' + esc(badge) + '</span>' : '') + '</div>'; }
  function connectorOptions(selected) {
    return '<option value="">انتخاب کن</option>' + ['امّا','ولی','چون','زیرا','سپس','بعد'].map(function (x) { return '<option value="' + x + '"' + (selected === x ? ' selected' : '') + '>' + x + '</option>'; }).join('');
  }
  function connectorRow(c, i, game) {
    var attr = game ? 'data-game-connector="' + i + '"' : 'data-book-connector="' + i + '"';
    return '<div class="nz-connector-row"><div class="nz-connector-sentence">' + (c.before ? esc(c.before) + ' ' : '') + '<span class="nz-blank">……</span> ' + esc(c.after) + '</div><select ' + attr + ' aria-label="نشانهٔ ربط جملهٔ ' + fa(i+1) + '">' + connectorOptions('') + '</select><div class="nz-connector-feedback" id="' + (game ? 'game' : 'book') + '-connector-feedback-' + i + '"></div></div>';
  }
  function activityExtra(a) {
    if (a.id === 'a1') return '<div class="nz-word-chips">' + a.words.map(function (w) { return '<button type="button" class="nz-word-chip" data-action="word-info" data-word="' + esc(w.word) + '" data-meaning="' + esc(w.meaning) + '">' + w.emoji + ' ' + esc(w.word) + ' <small>معنی</small></button>'; }).join('') + '</div>';
    if (a.id === 'a2') return '<div class="nz-letter-cloud" aria-label="حروف پراکنده">' + a.letters.map(function (x) { return '<button type="button" class="nz-letter" data-action="letter-info" data-letter="' + x + '">' + x + '</button>'; }).join('') + '</div><div class="nz-note pink"><span>🧩</span><span>حرف «ر» هم در حروف پراکندهٔ صفحهٔ ۸ هست. برای ساختن کلمه، بازی «واژه‌ساز» را باز کن.</span></div>';
    if (a.id === 'a3') return '<div class="nz-table-wrap"><table class="nz-table"><thead><tr><th>واژه‌ها</th><th>جملة نمونه</th></tr></thead><tbody>' + a.pairs.map(function (p,i) { return '<tr><td>' + p.emoji + ' ' + esc(p.a) + ' / ' + esc(p.b) + '</td><td>' + esc(p.sentence) + '</td></tr>'; }).join('') + '</tbody></table></div><div class="nz-note"><span>📊</span><span>جدول کتاب سه ردیف دارد؛ هر ردیف یک جفت و یک جمله.</span></div>';
    if (a.id === 'a4') return '<div class="nz-connector-list">' + a.connectors.map(function (c,i) { return connectorRow(c,i,false); }).join('') + '</div><div class="nz-game-toolbar"><button type="button" data-action="check-book-connectors">✅ بررسی معنای جمله‌ها</button><button type="button" data-action="show-book-connectors">👁 نمایش پاسخ نمونه</button></div><div id="bookConnectorFeedback"></div>';
    if (a.id === 'a5') return '<div class="nz-image-choices">' + a.imageChoices.map(function (p) { return '<article class="nz-image-choice"><img src="' + img(p.image) + '" alt="' + esc(p.topic) + '"><div class="nz-image-choice-body"><h4>' + p.emoji + ' موضوع: ' + esc(p.topic) + '</h4><p><b>بند یک:</b> ' + esc(p.paragraphs[0]) + '</p><p><b>بند دو:</b> ' + esc(p.paragraphs[1]) + '</p></div></article>'; }).join('') + '</div>';
    if (a.id === 'a6') return '<div class="nz-sound-grid">' + a.sounds.map(function (s,i) { return '<button type="button" class="nz-sound-card" data-action="sound-effect" data-sound="' + i + '"><span class="nz-sound-emoji">' + s.emoji + '</span><b>' + esc(s.title) + '</b><small>برای شنیدن جلوهٔ صدا بزن</small><span class="nz-waveform" aria-hidden="true">' + Array.from({length:12},function(){return '<i></i>';}).join('') + '</span></button>'; }).join('') + '</div><div class="nz-guidance"><h4>📌 توجه کتاب</h4><ul>' + a.guidance.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    return '';
  }
  function renderActivity(a) {
    return '<article class="nz-card nz-activity" id="activity-' + a.id + '"><div class="nz-activity-head"><div class="nz-activity-icon">' + a.icon + '</div><div><h3>' + esc(a.title) + '</h3><p>صفحهٔ ' + esc(a.page) + ' · ' + esc(a.label) + '</p></div></div><div class="nz-question">' + esc(a.question) + '</div>' + activityExtra(a) +
      '<div class="nz-stage-steps"><button type="button" class="nz-stage-btn is-current" data-action="play-activity-stage" data-id="' + a.id + '" data-stage="concept">۱. توضیح</button><button type="button" class="nz-stage-btn is-answer" data-action="play-activity-stage" data-id="' + a.id + '" data-stage="answer">۲. پاسخ کامل</button><button type="button" class="nz-stage-btn" data-action="play-activity-stage" data-id="' + a.id + '" data-stage="reason">۳. دلیل</button></div>' +
      textCard(a.concept,'','۱. توضیح') + textCard(a.answer,'is-answer','۲. پاسخ کامل') + textCard(a.reason,'is-reason','۳. دلیل') +
      '<div class="nz-activity-actions"><button type="button" data-action="play-activity" data-id="' + a.id + '">▶ پخش توضیح ← پاسخ ← دلیل</button></div></article>';
  }
  function renderBook() {
    view.innerHTML = sectionHead('📖 فعالیت‌های کتاب','صفحه‌های ۸ تا ۱۱ با تصویر، جدول، شکلک و پاسخ کامل','۴ صفحه · ۶ فعالیت') +
      '<div class="nz-book-pages">' + D.bookPages.map(function (p) { return '<button type="button" class="nz-page-card" data-action="scroll-activity" data-id="' + p.activities[0] + '"><img src="' + img(p.image) + '" alt="صفحهٔ ' + p.page + ' کتاب"><b>صفحهٔ ' + p.page + '</b><small>' + esc(p.title) + '</small></button>'; }).join('') + '</div>' +
      '<div class="nz-activity-grid">' + D.activities.map(renderActivity).join('') + '</div>';
  }

  function renderGames() {
    var cards = [{id:'letters',emoji:'🧩',title:'واژه‌ساز حروف',text:'حرف‌ها را انتخاب کن و کلمهٔ باارزش بساز.'},{id:'pairs',emoji:'⚖️',title:'جفت‌های مخالف',text:'شش جفت را پیدا کن: سه جفت نمونهٔ صفحهٔ ۹ و سه جفت تمرین تکمیلی.'},{id:'connectors',emoji:'🧵',title:'پل نشانه‌های ربط',text:'رابطهٔ جمله‌ها را تشخیص بده و پل را بساز.'}];
    view.innerHTML = sectionHead('🎮 بازی‌های تماشاخانه','یادگیری با انتخاب، حرکت و چالش','۳ بازی تعاملی') +
      '<div class="nz-game-grid">' + cards.map(function (g) { return '<article class="nz-game-card"><div class="nz-game-emoji">' + g.emoji + '</div><h3>' + g.title + '</h3><p>' + g.text + '</p><button type="button" class="nz-secondary" data-action="open-game" data-game="' + g.id + '">باز کردن بازی</button></article>'; }).join('') + '</div><div id="gamePanel"></div>';
    renderGamePanel();
  }
  function gameStatus(text, cls) { return '<div class="nz-game-status ' + (cls || '') + '">' + esc(text) + '</div>'; }
  function renderGamePanel() {
    var p = document.getElementById('gamePanel'); if (!p) return;
    if (currentGame === 'pairs') return renderPairs(p);
    if (currentGame === 'connectors') return renderConnectorGame(p);
    renderLetters(p);
  }
  function canMake(word, letters) {
    var need = {}; Array.from(word).forEach(function (x) { need[x] = (need[x] || 0) + 1; });
    return Object.keys(need).every(function (x) { return letters.filter(function (l) { return l === x; }).length >= need[x]; });
  }
  function renderLetters(p) {
    var a = activity('a2'), found = state.games.letters || [];
    p.innerHTML = '<section class="nz-game-panel"><h3>🧩 واژه‌ساز حروف</h3><p>روی حرف‌ها بزن تا در کادر قرار بگیرند. می‌توانی چند کلمهٔ نمونه بسازی.</p><div class="nz-letter-output" id="letterOutput">' + (letterInput ? esc(letterInput) : 'حرف‌ها اینجاست…') + '</div><div class="nz-letter-cloud" style="margin-top:12px">' + a.letters.map(function (x,i) { return '<button type="button" class="nz-letter" data-action="pick-letter" data-letter="' + x + '" data-index="' + i + '">' + x + '</button>'; }).join('') + '</div><div class="nz-game-toolbar"><button type="button" data-action="letter-back">↩ پاک کردن حرف آخر</button><button type="button" data-action="letter-reset">↺ پاک کردن همه</button><button type="button" data-action="letter-check">✅ ساختن کلمه</button><button type="button" data-action="letter-samples">📜 پاسخ نمونه</button></div>' + gameStatus(found.length ? 'کلمه‌های ساخته‌شده: ' + found.join('، ') : 'هنوز کلمه‌ای ثبت نشده؛ با حروف ص، ب و ر می‌توانی «صبر» بسازی.', found.length ? 'ok' : '') + '<div class="nz-note teal" style="margin-top:12px"><span>💡</span><span>هر حرف فقط به تعداد موجود در حروف پراکندهٔ صفحهٔ ۸ استفاده شود. پاسخ‌های دیگری هم ممکن است.</span></div></section>';
  }
  function pickLetter(letter) { if (letterInput.length >= 10) { toast('کلمه خیلی طولانی است؛ یکی از حرف‌ها را پاک کن.'); return; } letterInput += letter; renderGamePanel(); }
  function checkLetter() {
    var a = activity('a2'), word = letterInput.trim(); if (!word) { toast('اول حرف‌ها را انتخاب کن.'); return; }
    var found = state.games.letters || [];
    if (a.words.indexOf(word) >= 0) {
      if (found.indexOf(word) < 0) found.push(word); state.games.letters = found; letterInput = '';
      teacherAnswer({id:'word-' + word,stage:'بازی واژه‌ساز',q:'ساختن کلمه از حروف صفحهٔ ۸',answer:word,correct:word,correctFlag:true});
      saveState(); renderGamePanel(); toast('واژهٔ «' + word + '» ثبت شد. یک کلمهٔ دیگر هم بساز!');
      if (found.length >= 3) teacherStage('letters',3,3);
    } else if (!canMake(word,a.letters)) {
      renderGamePanel(); var st = document.querySelector('#gamePanel .nz-game-status'); if (st) { st.className = 'nz-game-status warn'; st.textContent = 'این واژه با حروف موجود ساخته نشده است؛ حروف را دوباره بشمار.'; }
      teacherAnswer({id:'word-attempt',stage:'بازی واژه‌ساز',q:'ساختن کلمه از حروف صفحهٔ ۸',answer:word,correct:'کلمهٔ ساخته‌شده با حروف موجود',correctFlag:false});
    } else {
      renderGamePanel(); var st2 = document.querySelector('#gamePanel .nz-game-status'); if (st2) { st2.className = 'nz-game-status'; st2.textContent = 'این کلمه با حروف موجود ساخته می‌شود؛ برای ثبت، یکی از پاسخ‌های نمونه را هم امتحان کن.'; }
    }
  }
  function getPairDeck() {
    if (pairDeck) return pairDeck;
    pairDeck = []; D.pairGame.forEach(function (p,i) { pairDeck.push({pair:i,side:'a',text:p.a}); pairDeck.push({pair:i,side:'b',text:p.b}); });
    for (var i=pairDeck.length-1;i>0;i--) { var j=Math.floor(Math.random()*(i+1)); var t=pairDeck[i];pairDeck[i]=pairDeck[j];pairDeck[j]=t; } return pairDeck;
  }
  function renderPairs(p) {
    var matched = state.games.pairs || [], deck = getPairDeck();
    p.innerHTML = '<section class="nz-game-panel"><h3>⚖️ جفت‌های مخالف</h3><p>تمرین تکمیلی: سه جفت نمونهٔ صفحهٔ ۹ و سه جفت دیگر. دو کارت را انتخاب کن تا جملهٔ آنها باز شود؛ جفت‌های دیگری هم معتبرند.</p><div class="nz-pair-board">' + deck.map(function (c,i) { var done=matched.indexOf(c.pair)>=0, sel=pairPick.indexOf(i)>=0; return '<button type="button" class="nz-pair-card ' + (done?'is-matched':'') + (sel?' is-selected':'') + '" data-action="pair-pick" data-card="' + i + '" data-pair="' + c.pair + '" ' + (done?'disabled':'') + '>' + esc(c.text) + '</button>'; }).join('') + '</div>' + gameStatus(matched.length ? 'جفت‌های پیدا شده: ' + fa(matched.length) + ' از ' + fa(D.pairGame.length) : 'اولین کارت را انتخاب کن.', matched.length===D.pairGame.length?'ok':'') + '<div class="nz-found-pairs">' + matched.map(function (i) { var x=D.pairGame[i]; return '<div class="nz-found-pair"><b>' + x.emoji + ' ' + esc(x.a) + ' / ' + esc(x.b) + '</b><br>' + esc(x.sentence) + '<br><small>این دو واژه معنای مخالف دارند.</small></div>'; }).join('') + '</div></section>';
  }
  function pickPair(cardIndex) {
    var deck=getPairDeck(), c=deck[cardIndex], matched=state.games.pairs||[]; if(matched.indexOf(c.pair)>=0)return;
    if(pairPick.indexOf(cardIndex)>=0){pairPick=pairPick.filter(function(x){return x!==cardIndex;});renderGamePanel();return;}
    pairPick.push(cardIndex);
    if(pairPick.length<2){renderGamePanel();return;}
    var first=deck[pairPick[0]], second=deck[pairPick[1]];
    if(first.pair===second.pair && first.side!==second.side){
      if(matched.indexOf(c.pair)<0)matched.push(c.pair);state.games.pairs=matched;pairPick=[];saveState();renderGamePanel();
      teacherAnswer({id:'pair-'+c.pair,stage:'بازی جفت‌های مخالف',q:'پیدا کردن واژه‌های مخالف',answer:first.text+' / '+second.text,correct:first.text+' / '+second.text,correctFlag:true});
      if(matched.length===D.pairGame.length)teacherStage('pairs',D.pairGame.length,D.pairGame.length);
    } else { pairPick=[];renderGamePanel();var st=document.querySelector('#gamePanel .nz-game-status');if(st){st.className='nz-game-status warn';st.textContent='این دو کارت جفت نیستند؛ معنای آنها را با هم مقایسه کن.';} }
  }
  function renderConnectorGame(p) {
    var a=activity('a4'), selections=state.games.connectorSelections||{};
    p.innerHTML='<section class="nz-game-panel"><h3>🧵 پل نشانه‌های ربط</h3><p>برای هر جمله نشانه‌ای انتخاب کن. چند نشانه ممکن است معنادار باشد؛ دلیل را بخوان.</p><div class="nz-connector-list">'+a.connectors.map(function(c,i){return connectorRow(c,i,true);}).join('')+'</div><div class="nz-game-toolbar"><button type="button" data-action="check-game-connectors">✅ بررسی پل‌ها</button><button type="button" data-action="show-game-connectors">📜 نمایش پاسخ نمونه</button></div><div id="gameConnectorStatus"></div></section>';
    a.connectors.forEach(function(c,i){var s=selections[i];if(s){var sel=p.querySelector('[data-game-connector="'+i+'"]');if(sel)sel.value=s;}});
  }
  function checkConnectors(game) {
    var a=activity('a4'), attr=game?'data-game-connector':'data-book-connector', correct=0, checked=0;
    a.connectors.forEach(function(c,i){
      var sel=document.querySelector('['+attr+'="'+i+'"]');
      if(!sel||!sel.value)return;
      checked++; var ok=c.accepted.indexOf(sel.value)>=0; if(ok)correct++;
      var fb=document.getElementById((game?'game':'book')+'-connector-feedback-'+i);
      if(fb){fb.className='nz-connector-feedback '+(ok?'ok':'warn');fb.textContent=(ok?'پاسخ معنادار است؛ ':'دلیل را دوباره بخوان؛ ')+c.reason;}
      if(game){state.games.connectorSelections=state.games.connectorSelections||{};state.games.connectorSelections[i]=sel.value;}
    });
    saveState();
    if(game){
      var status=document.getElementById('gameConnectorStatus');
      if(status)status.innerHTML=gameStatus('پاسخ‌های معنادار: '+fa(correct)+' از ۷ جمله.',correct===7?'ok':'warn');
      if(checked===7 && correct===7)teacherStage('connectors',7,7);
    }else{
      var b=document.getElementById('bookConnectorFeedback');
      if(b)b.innerHTML=gameStatus('پاسخ‌های معنادار: '+fa(correct)+' از ۷.',correct===7?'ok':'warn');
    }
    if(!checked)toast('اول یک نشانه انتخاب کن.');
  }

  function showConnectors(game) {
    var a=activity('a4'),attr=game?'data-game-connector':'data-book-connector';
    a.connectors.forEach(function(c,i){var sel=document.querySelector('['+attr+'="'+i+'"]');if(sel)sel.value=c.sample;var fb=document.getElementById((game?'game':'book')+'-connector-feedback-'+i);if(fb){fb.className='nz-connector-feedback ok';fb.textContent='پاسخ نمونه: «'+c.sample+'». '+c.reason;}});
    if(game){state.games.connectorSelections={};a.connectors.forEach(function(c,i){state.games.connectorSelections[i]=c.sample;});saveState();var st=document.getElementById('gameConnectorStatus');if(st)st.innerHTML=gameStatus('پاسخ نمونه نمایش داده شد؛ گزینه‌های هم‌معنا نیز پذیرفته می‌شوند.','warn');}
  }

  function soundEffect(i) {
    var types=['water','leaves','bee']; try {
      var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var ctx=new AC(),now=ctx.currentTime,master=ctx.createGain();master.gain.setValueAtTime(.0001,now);master.gain.exponentialRampToValueAtTime(.18,now+.08);master.gain.exponentialRampToValueAtTime(.0001,now+1.7);master.connect(ctx.destination);
      if(types[i]==='bee'){var o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(180,now);o.frequency.linearRampToValueAtTime(240,now+.5);o.frequency.linearRampToValueAtTime(170,now+1.4);o.connect(master);o.start(now);o.stop(now+1.7);}
      else {var len=ctx.sampleRate*1.6,buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);for(var j=0;j<len;j++)data[j]=(Math.random()*2-1)*(types[i]==='water'?1:.35+.65*Math.abs(Math.sin(j/1800)));var src=ctx.createBufferSource();src.buffer=buf;var filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=types[i]==='water'?1800:900;src.connect(filter);filter.connect(master);src.start(now);src.stop(now+1.6);}
      setTimeout(function(){try{ctx.close();}catch(_){}},1900);
    } catch (_) { toast('مرورگر جلوهٔ صدا را پخش نکرد؛ تصویر و موج صوتی را ببین.'); }
  }

  function renderQuiz() {
    var qz=state.quiz; if(qz.completed)return renderQuizResult();
    var i=Math.max(0,Math.min(D.quiz.length-1,qz.index||0)),q=D.quiz[i],selected=qz.answers[i],checked=!!qz.checked[i];
    view.innerHTML=sectionHead('🏅 آزمون پایانی','ده سؤال از صفحه‌های ۸ تا ۱۱؛ پاسخ کامل و دلیل بعد از هر انتخاب','۱۰ سؤال')+'<div class="nz-quiz-shell"><div class="nz-quiz-top"><span class="nz-badge">سؤال '+fa(i+1)+' از '+fa(D.quiz.length)+'</span><span class="nz-quiz-score">امتیاز: '+fa(Object.keys(qz.answers).filter(function(k){return qz.checked[k]&&qz.answers[k]===D.quiz[k].correct;}).length)+' از '+fa(D.quiz.length)+'</span></div><div class="nz-progress"><i style="width:'+((i+1)/D.quiz.length*100)+'%"></i></div><div class="nz-quiz-card" style="margin-top:16px"><span class="nz-quiz-number">'+fa(i+1)+'</span><h3>'+esc(q.q)+'</h3><div class="nz-quiz-options">'+q.options.map(function(o,k){var cls='';if(checked&&k===q.correct)cls='is-correct';else if(checked&&k===selected)cls='is-wrong';else if(k===selected)cls='is-selected';return '<button type="button" class="nz-choice '+cls+'" data-action="quiz-choice" data-choice="'+k+'" '+(checked?'disabled':'')+'><span class="nz-choice-letter">'+fa(k+1)+'</span><span>'+esc(o)+'</span></button>';}).join('')+'</div>'+(checked?'<div class="nz-quiz-feedback">'+textCard(q.answer,'is-answer','پاسخ کامل')+textCard(q.reason,'is-reason','چرا؟')+'</div>':'')+'<div class="nz-quiz-actions"><button type="button" class="nz-secondary" data-action="quiz-check" '+(checked||selected==null?'disabled':'')+'>✅ بررسی پاسخ</button>'+(checked?'<button type="button" class="nz-primary" data-action="quiz-next">'+(i===D.quiz.length-1?'دیدن نتیجه':'سؤال بعدی ←')+'</button>':'<span class="nz-badge">یکی از گزینه‌ها را انتخاب کن</span>')+'</div></div></div>';
  }
  function quizChoice(k) { var qz=state.quiz;if(qz.checked[qz.index])return;qz.answers[qz.index]=k;saveState();renderQuiz(); }
  function quizCheck() {
    var qz=state.quiz,i=qz.index,q=D.quiz[i],selected=qz.answers[i];if(selected==null||qz.checked[i])return;
    qz.checked[i]=true;var ok=selected===q.correct;saveState();renderQuiz();
    teacherAnswer({id:'quiz-'+fa(i+1),num:i+1,stage:'آزمون پایانی',q:q.q,answer:q.options[selected],correct:q.answer,correctFlag:ok});
  }
  function quizNext() {
    var qz=state.quiz;if(!qz.checked[qz.index])return;
    if(qz.index<D.quiz.length-1){qz.index++;saveState();renderQuiz();}
    else {qz.completed=true;var score=Object.keys(qz.answers).filter(function(k){return qz.checked[k]&&qz.answers[k]===D.quiz[k].correct;}).length;qz.score=score;saveState();teacherStage('quiz',score,D.quiz.length,score/D.quiz.length*100);renderQuiz();}
  }
  function renderQuizResult() {
    var qz=state.quiz,score=qz.score==null?0:qz.score,msg=score>=8?'یادگیری تو در تماشاخانه کامل شده است.':'می‌توانی با مرور فعالیت‌ها و دوباره آزمودن، نتیجه را بهتر کنی.';
    view.innerHTML=sectionHead('🏅 نتیجهٔ آزمون','هر پاسخی یک فرصت برای یادگیری بیشتر است','آزمون کامل')+'<div class="nz-quiz-shell"><div class="nz-result"><span class="nz-result-emoji">🏆</span><h3>'+fa(score)+' از '+fa(D.quiz.length)+'</h3><p>'+esc(msg)+'</p><button type="button" class="nz-primary" data-action="go-cert">🏆 ساخت گواهی‌نامه</button> <button type="button" class="nz-secondary" data-action="quiz-retry">↺ دوباره آزمون</button></div></div>';
  }
  function fallbackCert(name,score) {
    return '<div class="nz-card" style="text-align:center;border:4px double #d99a22;background:#fffdf3"><div style="font-size:42px">🧿</div><h2 style="font-family:var(--nz-display);color:#9d174d">گواهی‌نامهٔ تماشاخانه</h2><p>به نام <b>'+esc(name)+'</b>، دانش‌آموز '+esc(D.grade)+'</p><p>در کارگاه تعاملی «تماشاخانه» شرکت کرده و '+fa(score)+' از '+fa(D.quiz.length)+' سؤال آزمون را پاسخ داده است.</p><p>✨ جمله‌سازی، واژه‌آموزی و نگارش از تصویر و صدا ✨</p><small>این گواهی جنبهٔ تشویقی دارد و مدرک رسمی نیست.</small></div>';
  }
  function renderCert() {
    var qz=state.quiz;if(!qz.completed){view.innerHTML=sectionHead('🏆 گواهی‌نامه','بعد از پایان آزمون، گواهی‌نامهٔ تماشاخانه ساخته می‌شود','در انتظار آزمون')+'<div class="nz-empty"><span class="nz-empty-emoji">🎓</span><h3>هنوز آزمون را تمام نکرده‌ای</h3><p>ده سؤال را پاسخ بده تا نام تو روی گواهی‌نامه قرار بگیرد.</p><button type="button" class="nz-primary" data-action="go-quiz">رفتن به آزمون</button></div>';return;}
    var name=getName(),score=qz.score||0;
    view.innerHTML=sectionHead('🏆 گواهی‌نامهٔ تماشاخانه','یک یادگاری رنگی از جمله‌سازی و نگارش','آمادهٔ چاپ')+'<div class="nz-cert-intro"><label class="nz-name-field" for="certNameInput" style="display:inline-grid;text-align:right"><span>نام روی گواهی‌نامه</span><input id="certNameInput" type="text" maxlength="40" value="'+esc(name)+'" placeholder="نام دانش‌آموز"></label></div><div class="nz-cert-actions"><button type="button" class="nz-primary" data-action="print-cert">🖨 چاپ گواهی‌نامه</button><button type="button" class="nz-secondary" data-action="go-quiz">بازگشت به نتیجه</button></div><div class="nz-cert-host" id="certMount"></div><p class="nz-cert-preview-note">این گواهی بر پایهٔ پیشرفت همین دستگاه صادر شده و جنبهٔ تشویقی دارد؛ مدرک رسمی نیست.</p>';
    var host=document.getElementById('certMount');if(!host)return;
    if(window.HakimCert&&typeof window.HakimCert.mount==='function'){
      try {window.HakimCert.mount(host,{world:'نگارش پنجم',course:'کارگاه تعاملی «تماشاخانه»',name:name||'دانش‌آموز مهمان',grade:D.grade,achievement:'شرکت در فیلم انیمیشنی، فعالیت‌های کتاب، سه بازی و آزمون پایانی تماشاخانه',stats:[{icon:'📖',value:'۴',label:'صفحهٔ کتاب'},{icon:'🎬',value:'۶',label:'بخش آموزشی'},{icon:'🎮',value:'۳',label:'بازی تعاملی'},{icon:'🏅',value:fa(score)+'/'+fa(D.quiz.length),label:'نتیجهٔ آزمون'}],skills:D.activities.map(function(a){return {title:a.title,sub:'پاسخ و دلیل دیده شد',done:!!(state.activitySeen[a.id]&&state.activitySeen[a.id].reason)};}),quote:'با واژه‌ها جمله بساز و با جزئیات، دنیای اطراف را بنویس.',accent:'#0f766e',accent2:'#d99a22',program:'نگارش پنجم · درس تماشاخانه'});return;}catch(_){}
    }
    host.innerHTML=fallbackCert(name||'دانش‌آموز مهمان',score);
  }

  function switchView(name) {
    if(['film','book','games','quiz','cert'].indexOf(name)<0)return;
    stopPlayback();currentView=name;
    document.querySelectorAll('.nz-tab').forEach(function(b){b.classList.toggle('is-active',b.dataset.view===name);});
    if(name==='film')renderFilm();else if(name==='book')renderBook();else if(name==='games')renderGames();else if(name==='quiz')renderQuiz();else renderCert();
    try{view.scrollIntoView({behavior:'smooth',block:'start'});}catch(_){}
  }
  function playActivity(id,stage) {
    var idx=beatIndex(id,stage||'concept');if(idx<0)return;
    var end=beatIndex(id,'reason');switchView('film');playBeat(idx,!stage||stage==='concept',end);
  }
  function handleAction(b) {
    var action=b.dataset.action;
    if(action==='film-prev')goBeat(currentBeat-1);
    else if(action==='film-next')goBeat(currentBeat+1);
    else if(action==='film-toggle'){if(isPlaying()){stopPlayback();paintFilmControls();}else playBeat(currentBeat,false);}
    else if(action==='film-stage')playActivity(b.dataset.id,b.dataset.stage);
    else if(action==='play-activity')playActivity(b.dataset.id,'concept');
    else if(action==='play-activity-stage')playActivity(b.dataset.id,b.dataset.stage);
    else if(action==='scroll-activity'){var a=document.getElementById('activity-'+b.dataset.id);if(a)a.scrollIntoView({behavior:'smooth',block:'start'});}
    else if(action==='word-info')toast(b.dataset.word+': '+b.dataset.meaning);
    else if(action==='letter-info')toast('حرف «'+b.dataset.letter+'» در حروف پراکندهٔ صفحهٔ ۸ قرار دارد.');
    else if(action==='check-book-connectors')checkConnectors(false);
    else if(action==='show-book-connectors')showConnectors(false);
    else if(action==='open-game'){currentGame=b.dataset.game;renderGames();}
    else if(action==='pick-letter')pickLetter(b.dataset.letter);
    else if(action==='letter-back'){letterInput=Array.from(letterInput).slice(0,-1).join('');renderGamePanel();}
    else if(action==='letter-reset'){letterInput='';renderGamePanel();}
    else if(action==='letter-check')checkLetter();
    else if(action==='letter-samples'){var st=document.querySelector('#gamePanel .nz-game-status');if(st){st.className='nz-game-status';st.textContent='پاسخ نمونه: '+activity('a2').words.join('، ')+'. کلمه‌های دیگری هم ممکن است.';}}
    else if(action==='pair-pick')pickPair(Number(b.dataset.card));
    else if(action==='check-game-connectors')checkConnectors(true);
    else if(action==='show-game-connectors')showConnectors(true);
    else if(action==='sound-effect')soundEffect(Number(b.dataset.sound));
    else if(action==='quiz-choice')quizChoice(Number(b.dataset.choice));
    else if(action==='quiz-check')quizCheck();
    else if(action==='quiz-next')quizNext();
    else if(action==='quiz-retry'){state.quiz={answers:{},checked:{},index:0,completed:false};saveState();renderQuiz();}
    else if(action==='go-quiz')switchView('quiz');
    else if(action==='go-cert')switchView('cert');
    else if(action==='print-cert'){if(window.HakimCert&&window.HakimCert.print)window.HakimCert.print();else window.print();}
  }

  function init() {
    if(!D||!view){view.innerHTML='<div class="nz-empty">دادهٔ درس بارگذاری نشد.</div>';return;}
    beats=makeBeats();if(nameInput&&state.name)nameInput.value=state.name;
    document.querySelectorAll('.nz-tab').forEach(function(b){b.addEventListener('click',function(){switchView(b.dataset.view);});});
    var start=document.getElementById('startFilmBtn');if(start)start.addEventListener('click',function(){switchView('film');playBeat(0,true);});
    soundBtn.addEventListener('click',function(){soundOn=!soundOn;soundBtn.setAttribute('aria-pressed',String(soundOn));soundBtn.innerHTML=(soundOn?'🔊':'🔇')+' <span>صدا</span>';try{localStorage.setItem('hakim.negaresh5.sound',soundOn?'1':'0');}catch(_){}if(!soundOn)stopPlayback();else toast('صدا روشن شد؛ برای شنیدن، دکمهٔ پخش را بزن.');});
    try{if(localStorage.getItem('hakim.negaresh5.sound')==='0'){soundOn=false;soundBtn.setAttribute('aria-pressed','false');soundBtn.innerHTML='🔇 <span>صدا</span>';}}catch(_){}
    document.getElementById('helpBtn').addEventListener('click',function(){if(helpDialog.showModal)helpDialog.showModal();else helpDialog.setAttribute('open','');});
    document.getElementById('closeHelpBtn').addEventListener('click',function(){helpDialog.close();});
    helpDialog.addEventListener('click',function(e){if(e.target===helpDialog)helpDialog.close();});
    view.addEventListener('click',function(e){var b=e.target.closest('[data-action]');if(b&&view.contains(b))handleAction(b);});
    nameInput.addEventListener('input',function(){state.name=this.value.trim();saveState();});
    view.addEventListener('input',function(e){if(e.target.id==='certNameInput'){state.name=e.target.value.trim();saveState();if(nameInput)nameInput.value=state.name;}});
    view.addEventListener('change',function(e){if(e.target.id==='certNameInput')renderCert();});
    renderFilm();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
