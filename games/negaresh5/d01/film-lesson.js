/* Negaresh 5, lesson 1 — 16:9 film scenes; chapter-end activities live separately. */
(function () {
  'use strict';
  var D = window.NEGARESH_FILM_DATA, src = window.NEGARESH_LESSON;
  if (!D || !src || !window.OLOOM) return;
  var FA = OLOOM.kit.FA, esc = OLOOM.kit.esc;
  function activity(id) { return src.activities.filter(function (a) { return a.id === id; })[0]; }
  function image(file) { return 'negaresh5/d01/img/' + file; }
  function message(root, text, kind) {
    var m = root.querySelector('.nz-game-message');
    if (m) { m.textContent = text || ''; m.className = 'nz-game-message ' + (kind || ''); }
  }
  function button(label, cls) { return '<button type="button" class="' + (cls || 'ol-btn ghost') + '">' + label + '</button>'; }

  /* ───────────── film scene: one readable frame per narration chunk ───────────── */
  /* Phone layout: the film stage is scaled down, so the book board is shown
     as a full-size card under the film (same content, readable text). */
  var MB = null;
  function mobileBoardEl() {
    if (MB) return MB;
    var holder = document.getElementById('olHolder'); var wrap = holder && holder.parentNode;
    if (!wrap) return null;
    MB = document.createElement('div'); MB.className = 'nz-mob-board'; MB.hidden = true; MB.setAttribute('aria-live', 'off');
    wrap.insertBefore(MB, holder.nextSibling);
    return MB;
  }
  function boardHTML(bd) {
    var rowsHTML;
    if (bd.kind === 'pairs') {
      return '<div class="nz-board nz-board-pairs"><div class="nz-b-head"><span>' + esc(bd.head[0]) + '</span><span>' + esc(bd.head[1]) + '</span></div>' +
        bd.rows.map(function (r) { return '<div class="nz-b-row"><div class="nz-b-words"><span class="dots">' + r.emoji + ' ؟ ↔ ؟</span><span class="fill"><b>' + esc(r.a) + '</b><i>↔</i><b>' + esc(r.b) + '</b></span></div><div class="nz-b-sent"><span class="dots">……………………</span><span class="fill">' + esc(r.sentence) + '</span></div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'cards') {
      return '<div class="nz-board nz-board-cards"><div class="nz-b-chips">' + bd.chips.map(function (w) { return '<span class="nz-b-chip">' + esc(w) + '</span>'; }).join('') + '</div>' +
        bd.rows.map(function (r, i) { return '<div class="nz-b-row nz-b-card"><span class="nz-b-num">' + FA(i + 1) + '</span><div class="nz-b-sent"><span class="dots">…………………………………………</span><span class="fill">' + esc(r.sentence) + '</span></div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'cloud') {
      return '<div class="nz-board nz-board-cloud"><div class="nz-b-letters">' + bd.letters.map(function (x) { return '<span class="nz-b-letter">' + esc(x) + '</span>'; }).join('') + '</div>' +
        '<div class="nz-b-tiles">' + bd.words.map(function (w) { return '<span class="nz-b-row nz-b-tile"><span class="dots">؟؟</span><span class="fill">' + esc(w) + '</span></span>'; }).join('') + '</div></div>';
    }
    rowsHTML = bd.rows.map(function (r) { return '<div class="nz-b-row nz-b-line"><span class="nz-b-emo">' + r.emoji + '</span><div class="nz-b-sent">' + esc(r.before ? r.before + ' ' : '') + '<span class="nz-b-blank"><span class="dots">……</span><span class="fill">' + esc(r.answer) + '</span></span> ' + esc(r.after) + '</div></div>'; }).join('');
    return '<div class="nz-board nz-board-blanks">' + rowsHTML + '</div>';
  }
  function syncMobileBoard(meta, live) {
    var el = mobileBoardEl(); if (!el) return;
    var small = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
    if (!small || !meta.board) { el.hidden = true; return; }
    if (el.dataset.k !== meta.id) { el.dataset.k = meta.id; el.innerHTML = boardHTML(meta.board); }
    el.classList.toggle('nz-answer-live', !!live);
    el.hidden = false;
  }
  function filmScene(meta) {
    return function (st, K) {
      var bg = K.box(st, 'nz-film-bg', 0, 0, 1280, 720);
      var art = K.box(st, 'nz-film-art', 36, 82, 330, 490);
      var artImage = K.el('img', 'nz-film-image', art); artImage.alt = '';
      var visual = window.NegareshVisuals ? window.NegareshVisuals.mount(art, meta, K) : null;
      if (!visual) artImage.src = K.A(meta.image);
      K.el('div', 'nz-art-emoji', art, esc(meta.emoji || '✍️'));
      K.el('div', 'nz-art-caption', art, esc(meta.label || meta.name));
      var panel = K.box(st, 'nz-film-panel', 386, 82, 858, 490);
      K.el('div', 'nz-film-kicker', panel, esc(meta.kind === 'activity' ? 'فعالیت ' + meta.activity.toUpperCase() : meta.kind === 'summary' ? 'جمع‌بندی درس' : 'ورود به کارگاه'));
      K.el('h2', 'nz-film-title', panel, esc(meta.title || meta.name));
      var question = meta.kind === 'activity' ? meta.question : (meta.kind === 'summary' ? 'حالا می‌توانی به ایستگاه پایان فصل بروی.' : 'با حکیم جمله بساز و از تصویر و صدا بنویس.');
      K.el('p', 'nz-film-question', panel, esc(question || ''));
      K.el('div', 'nz-stage-badge', panel, esc(meta.badge || meta.label || 'فیلم درس'));

      var answerLive = meta.stage === 'answer' || meta.stage === 'reason';
      if (answerLive) panel.classList.add('nz-answer-live');
      var answerBanner = meta.stage === 'answer' ? K.el('div', 'nz-answer-banner', panel, '✨ پاسخ نمونه ✨') : null;
      var boardRows = [];
      if (meta.board) {
        var bwrap = K.el('div', 'nz-board-wrap', panel);
        bwrap.innerHTML = boardHTML(meta.board);
        boardRows = Array.prototype.slice.call(bwrap.querySelectorAll('.nz-b-row'));
      }
      var host = K.el('div', 'nz-chunks', panel);
      var layers = meta.text.map(function (text) { return K.el('div', 'nz-chunk', host, esc(text)); });
      var counter = K.el('div', 'nz-chunk-counter', panel, '');
      var dots = K.el('div', 'nz-chunk-dots', panel, '');
      var dotEls = layers.map(function () { return K.el('i', '', dots); });
      var sound = K.el('div', 'nz-film-sound', panel, '🎧 صدای حکیم · متن و پاسخ با هم جلو می‌روند');
      return function (t, C) {
        var current = 0;
        layers.forEach(function (_, i) { if (t >= C(i) - .18) current = i; });
        layers.forEach(function (layer, i) {
          var a = i === current ? K.ap(t, C(i) - .18, .38) : 0;
          K.show(layer, a, a > .001 ? 14 : 0);
        });
        syncMobileBoard(meta, answerLive);
        var t0 = C(0);
        boardRows.forEach(function (row, i) { var ba = K.ap(t, t0 + i * .9, .6); K.show(row, ba, ba > .001 ? 10 : 0); });
        counter.textContent = FA(current + 1) + ' از ' + FA(layers.length);
        dotEls.forEach(function (dot, i) { dot.classList.toggle('on', i === current); dot.classList.toggle('done', i < current); });
        /* A very small, optional drift keeps the picture film-like without
           moving the reading area. Reduced-motion users get a still image. */
        var still = false; try { still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
        if (visual) visual(t, still);
        else artImage.style.transform = still ? '' : 'scale(' + (1 + .018 * Math.sin(t * .55)).toFixed(4) + ')';
        if (answerBanner) { var bv = K.ap(t, 0, .45); answerBanner.style.opacity = bv; answerBanner.style.transform = 'scale(' + (.6 + .4 * bv).toFixed(3) + ')'; }
        sound.style.opacity = 1;
      };
    };
  }
  var SC = {};
  D.scenes.forEach(function (meta) { if (!meta.bism) SC[meta.id] = filmScene(meta); });

  OLOOM.lesson({ scenes: SC, games: [] });
})();
