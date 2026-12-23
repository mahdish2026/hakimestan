/* Negaresh 5, lesson 3 — printed pp. 12–16 film scenes; chapter-end activities live separately. */
(function () {
  'use strict';
  var D = window.NEGARESH_FILM_DATA, src = window.NEGARESH_LESSON;
  if (!D || !src || !window.OLOOM) return;
  var FA = OLOOM.kit.FA, esc = OLOOM.kit.esc;
  function activity(id) { return src.activities.filter(function (a) { return a.id === id; })[0]; }
  function message(root, text, kind) {
    var m = root.querySelector('.nz-game-message');
    if (m) { m.textContent = text || ''; m.className = 'nz-game-message ' + (kind || ''); }
  }

  /* One readable frame per narration chunk; the shared engine supplies time. */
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
      var question = meta.kind === 'activity' ? meta.question : (meta.kind === 'summary' ? 'حالا می‌توانی به قفسهٔ فیلم‌های نگارش برگردی.' : 'با حکیم جمله بساز و از تصویر و صدا بنویس.');
      K.el('p', 'nz-film-question', panel, esc(question || ''));
      K.el('div', 'nz-stage-badge', panel, esc(meta.badge || meta.label || 'فیلم درس'));

      var answerLive = meta.stage === 'answer' || meta.stage === 'reason';
      if (answerLive) panel.classList.add('nz-answer-live');
      var answerBanner = meta.stage === 'answer' ? K.el('div', 'nz-answer-banner', panel, '✨ پاسخ نمونه ✨') : null;
      var host = K.el('div', 'nz-chunks', panel);
      var boardRows = (meta.board && window.NZBoards) ? window.NZBoards.mount(panel, meta.board, host) : [];
      /* With a book board the panel is full: the subtitle line is shown in the subtitle rail below the film, so hide the in-panel chunk to stop it overlapping the board. */
      if (boardRows.length) host.style.display = 'none';
      /* All readable paragraphs stay visible.  Their entrance is only an
         animation; it is not presented as measured speech alignment. */
      var display = meta.displayText || meta.text;
      var layers = display.map(function (text) { return K.el('div', 'nz-chunk', host, esc(text)); });
      var counter = K.el('div', 'nz-chunk-counter', panel, 'متن کامل این بخش');
      var sound = K.el('div', 'nz-film-sound', panel, '🎧 صدای حکیم · زیرنویس همان متن کامل بخش است');
      return function (t, C) {
        layers.forEach(function (layer, i) {
          var a = K.ap(t, .04 + i * .055, .3);
          K.show(layer, a, a > .001 ? 7 : 0);
        });
        counter.textContent = 'متن کامل · ' + FA(layers.length) + ' بند';
        if (window.NZBoards) window.NZBoards.syncMobile(meta.id, meta.board, meta.stage === 'answer' || meta.stage === 'reason');
        boardRows.forEach(function (row, i) { var ba = K.ap(t, C(0) + i * .9, .6); K.show(row, ba, ba > .001 ? 10 : 0); });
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
