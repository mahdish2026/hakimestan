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
      var host = K.el('div', 'nz-chunks', panel);
      if (meta.board && window.NZBoards) boardRows = window.NZBoards.mount(panel, meta.board, host);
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
        if (window.NZBoards) window.NZBoards.syncMobile(meta.id, meta.board, answerLive);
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
