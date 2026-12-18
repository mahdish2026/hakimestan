/* Negaresh 5, lesson 1 — 16:9 film scenes and the three completed games. */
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
      var artImage = K.el('img', 'nz-film-image', art); artImage.src = K.A(meta.image); artImage.alt = '';
      K.el('div', 'nz-art-emoji', art, esc(meta.emoji || '✍️'));
      K.el('div', 'nz-art-caption', art, esc(meta.label || meta.name));
      var panel = K.box(st, 'nz-film-panel', 386, 82, 858, 490);
      K.el('div', 'nz-film-kicker', panel, esc(meta.kind === 'activity' ? 'فعالیت ' + meta.activity.toUpperCase() : meta.kind === 'summary' ? 'جمع‌بندی درس' : 'ورود به کارگاه'));
      K.el('h2', 'nz-film-title', panel, esc(meta.title || meta.name));
      var question = meta.kind === 'activity' ? meta.question : (meta.kind === 'summary' ? 'حالا می‌توانی آزمون پایانی را انجام بدهی.' : 'با حکیم جمله بساز و از تصویر و صدا بنویس.');
      K.el('p', 'nz-film-question', panel, esc(question || ''));
      K.el('div', 'nz-stage-badge', panel, esc(meta.badge || meta.label || 'فیلم درس'));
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
        counter.textContent = FA(current + 1) + ' از ' + FA(layers.length);
        dotEls.forEach(function (dot, i) { dot.classList.toggle('on', i === current); dot.classList.toggle('done', i < current); });
        /* A very small, optional drift keeps the picture film-like without
           moving the reading area. Reduced-motion users get a still image. */
        var still = false; try { still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
        artImage.style.transform = still ? '' : 'scale(' + (1 + .018 * Math.sin(t * .55)).toFixed(4) + ')';
        sound.style.opacity = 1;
      };
    };
  }
  var SC = {};
  D.scenes.forEach(function (meta) { if (!meta.bism) SC[meta.id] = filmScene(meta); });

  /* ───────────── game 1: build words from the scattered letters ───────────── */
  function lettersGame(root, G) {
    var a = activity('a2'), input = '', found = [], samples = false, mistakes = 0, finished = false;
    function canMake(word) {
      var need = {}; Array.from(word).forEach(function (c) { need[c] = (need[c] || 0) + 1; });
      return Object.keys(need).every(function (c) { return a.letters.filter(function (x) { return x === c; }).length >= need[c]; });
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(3, 3, 3);
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">🧩</div><h3>سه کلمهٔ باارزش ساختی!</h3><p>حروف را به تعداد موجود استفاده کردی؛ پاسخ‌های دیگری هم با همین حروف ممکن است.</p><div class="nz-sample-words">' + a.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div><button type="button" class="ol-btn ghost" data-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-restart]').onclick = function () { input = ''; found = []; samples = false; mistakes = 0; finished = false; render(); };
    }
    function check() {
      if (finished) return;
      var word = input.trim();
      if (!word) { message(root, 'اول چند حرف را انتخاب کن.', 'no'); return; }
      if (a.words.indexOf(word) >= 0) {
        if (found.indexOf(word) < 0) found.push(word);
        G.answer({ id: 'word-' + word, q: 'ساختن کلمه از حروف صفحهٔ ۸', ans: word, correct: word, ok: true, why: 'همهٔ حروف این کلمه در حروف پراکندهٔ صفحهٔ ۸ وجود دارد.' });
        input = ''; samples = false;
        if (found.length >= 3) { render(); finish(); return; }
        render(); message(root, 'واژهٔ «' + word + '» ثبت شد. یک کلمهٔ دیگر هم بساز!', 'ok');
      } else if (!canMake(word)) {
        mistakes++;
        G.answer({ id: 'word-attempt', q: 'ساختن کلمه از حروف صفحهٔ ۸', ans: word, correct: 'کلمه‌ای با حروف موجود', ok: false });
        render(); message(root, 'این واژه با حروف موجود ساخته نشده است؛ حروف را دوباره بشمار.', 'no');
      } else {
        render(); message(root, 'این کلمه با حروف موجود ساخته می‌شود؛ برای ثبت، یکی از پاسخ‌های نمونه را هم امتحان کن.', '');
      }
    }
    function render() {
      root.innerHTML = '<div class="nz-game nz-letters"><p>روی حرف‌ها بزن تا در کادر قرار بگیرند. سه کلمهٔ نمونه بساز؛ هر حرف فقط به تعداد موجود استفاده شود.</p>' +
        '<div class="nz-letter-output" aria-live="polite">' + (input ? esc(input) : 'حرف‌ها اینجاست…') + '</div>' +
        '<div class="nz-letter-cloud">' + a.letters.map(function (x, i) { return '<button type="button" class="nz-letter" data-letter="' + esc(x) + '" data-index="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
        '<div class="nz-game-toolbar"><button type="button" class="ol-btn ghost" data-back>↩ پاک کردن حرف آخر</button><button type="button" class="ol-btn ghost" data-reset>↺ پاک کردن همه</button><button type="button" class="ol-btn" data-check>✅ ساختن کلمه</button><button type="button" class="ol-btn ghost" data-samples>📜 پاسخ نمونه</button></div>' +
        (samples ? '<div class="nz-sample-box"><b>پاسخ نمونه؛ چند کلمه ممکن است:</b><div class="nz-sample-words">' + a.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div><small>این فهرست یک کلید منحصر‌به‌فرد نیست.</small></div>' : '') +
        '<div class="nz-game-message" aria-live="polite">' + (found.length ? 'کلمه‌های ساخته‌شده: ' + found.map(esc).join('، ') : '') + '</div>' +
        '<div class="nz-game-note">💡 با حروف ص، ب و ر می‌توانی «صبر» بسازی.' +
        (a.pronunciationNote ? '<br><b>یادآوری تلفظ:</b> ' + esc(a.pronunciationNote) : '') +
        '</div></div>';
      root.querySelectorAll('[data-letter]').forEach(function (b) { b.onclick = function () { if (input.length >= 12) { message(root, 'کلمه خیلی طولانی است؛ یکی از حرف‌ها را پاک کن.', 'no'); return; } input += b.getAttribute('data-letter'); render(); }; });
      root.querySelector('[data-back]').onclick = function () { input = Array.from(input).slice(0, -1).join(''); render(); };
      root.querySelector('[data-reset]').onclick = function () { input = ''; render(); };
      root.querySelector('[data-check]').onclick = check;
      root.querySelector('[data-samples]').onclick = function () { samples = !samples; render(); };
    }
    render();
  }

  /* ───────────── game 2: six opposite pairs / twelve cards ───────────── */
  function pairsGame(root, G) {
    var deck = [], matched = [], pick = [], mistakes = 0, finished = false;
    src.pairGame.forEach(function (p, i) { deck.push({ pair: i, side: 'a', text: p.a }, { pair: i, side: 'b', text: p.b }); });
    deck = G.shuffle(deck);
    function foundHtml() {
      return matched.map(function (i) { var p = src.pairGame[i]; return '<div class="nz-found-pair"><b>' + p.emoji + ' ' + esc(p.a) + ' / ' + esc(p.b) + '</b><br>' + esc(p.sentence) + '</div>'; }).join('');
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(3, 6, 6);
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">⚖️</div><h3>شش جفت مخالف را پیدا کردی!</h3><p>هر جفت را در یک جمله به کار ببرید؛ جفت‌های دیگری هم معتبرند.</p><div class="nz-found-pairs">' + foundHtml() + '</div><button type="button" class="ol-btn ghost" data-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-restart]').onclick = function () { matched = []; pick = []; mistakes = 0; finished = false; deck = G.shuffle(deck); render(); };
    }
    function pickCard(index) {
      if (finished || matched.indexOf(deck[index].pair) >= 0) return;
      var at = pick.indexOf(index); if (at >= 0) { pick.splice(at, 1); render(); return; }
      pick.push(index);
      if (pick.length < 2) { render(); return; }
      var first = deck[pick[0]], second = deck[pick[1]], pair = src.pairGame[first.pair];
      if (first.pair === second.pair && first.side !== second.side) {
        if (matched.indexOf(first.pair) < 0) matched.push(first.pair);
        G.answer({ id: 'pair-' + first.pair, q: 'پیدا کردن واژه‌های مخالف', ans: first.text + ' / ' + second.text, correct: pair.a + ' / ' + pair.b, ok: true, why: pair.sentence });
        pick = [];
        if (matched.length === src.pairGame.length) { render(); finish(); return; }
        render(); message(root, 'جفت درست پیدا شد: ' + pair.a + ' / ' + pair.b, 'ok');
      } else {
        mistakes++; pick = [];
        G.answer({ id: 'pair-attempt', q: 'پیدا کردن واژه‌های مخالف', ans: first.text + ' / ' + second.text, correct: 'دو واژه با معنای مخالف', ok: false });
        render(); message(root, 'این دو کارت جفت نیستند؛ معنای آنها را با هم مقایسه کن.', 'no');
      }
    }
    function render() {
      root.innerHTML = '<div class="nz-game nz-pairs"><p>سه جفت نمونهٔ صفحهٔ ۹ و سه جفت تمرین تکمیلی؛ دو کارت را انتخاب کن تا جملهٔ آنها باز شود.</p><div class="nz-pair-board">' + deck.map(function (c, i) {
        var done = matched.indexOf(c.pair) >= 0, sel = pick.indexOf(i) >= 0;
        return '<button type="button" class="nz-pair-card ' + (done ? 'is-matched' : '') + (sel ? ' is-selected' : '') + '" data-card="' + i + '" ' + (done ? 'disabled' : '') + '>' + esc(c.text) + '</button>';
      }).join('') + '</div><div class="nz-game-message" aria-live="polite">' + (matched.length ? 'جفت‌های پیدا شده: ' + FA(matched.length) + ' از ' + FA(src.pairGame.length) : 'اولین کارت را انتخاب کن.') + '</div><div class="nz-found-pairs">' + foundHtml() + '</div></div>';
      root.querySelectorAll('[data-card]').forEach(function (b) { b.onclick = function () { pickCard(Number(b.getAttribute('data-card'))); }; });
    }
    render();
  }

  /* ───────────── game 3: connectors with synonymous answers ───────────── */
  function connectorsGame(root, G) {
    var a = activity('a4'), selections = {}, feedback = {}, finished = false, showSamples = false;
    var options = ['', 'امّا', 'ولی', 'چون', 'زیرا', 'سپس', 'بعد'];
    function rowHtml(c, i) {
      var value = selections[i] || '', fb = feedback[i] || '';
      return '<div class="nz-connector-row" data-row="' + i + '"><div class="nz-connector-sentence">' + (c.before ? esc(c.before) + ' ' : '') + '<span class="nz-blank">……</span> ' + esc(c.after) + '</div><select data-connector="' + i + '" aria-label="نشانهٔ ربط جملهٔ ' + FA(i + 1) + '">' + options.map(function (o) { return '<option value="' + o + '"' + (value === o ? ' selected' : '') + '>' + (o || 'انتخاب کن') + '</option>'; }).join('') + '</select><div class="nz-connector-reason">' + esc(fb) + '</div></div>';
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(3, 7, 7);
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">🧵</div><h3>پل‌های نشانه‌های ربط را ساختی!</h3><p>پاسخ نمونه: ' + a.connectors.map(function (c) { return esc(c.sample); }).join('، ') + '.</p><div class="nz-game-note">💡 گزینه‌های هم‌معنا نیز پذیرفته می‌شوند؛ دلیل هر انتخاب را بخوان.</div><button type="button" class="ol-btn ghost" data-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-restart]').onclick = function () { selections = {}; feedback = {}; finished = false; showSamples = false; render(); };
    }
    function check() {
      var correct = 0, all = true;
      a.connectors.forEach(function (c, i) {
        var value = selections[i] || ''; if (!value) { all = false; return; }
        var ok = c.accepted.indexOf(value) >= 0;
        if (ok) correct++;
        feedback[i] = (ok ? 'پاسخ معنادار است؛ ' : 'دلیل را دوباره بخوان؛ ') + c.reason;
        G.answer({ id: 'connector-' + i, q: 'نشانهٔ ربط جملهٔ ' + FA(i + 1), ans: value, correct: c.sample, ok: ok, why: c.reason });
      });
      if (!all) { render(); message(root, 'همهٔ جمله‌ها را کامل کن.', 'no'); return; }
      if (correct === 7) { render(); finish(); return; }
      render(); message(root, 'پاسخ‌های معنادار: ' + FA(correct) + ' از ۷ جمله.', 'no');
    }
    function render() {
      root.innerHTML = '<div class="nz-game nz-connectors"><p>برای هر جمله نشانه‌ای انتخاب کن. چند نشانه ممکن است معنادار باشد؛ دلیل را بخوان.</p><div class="nz-connector-list">' + a.connectors.map(rowHtml).join('') + '</div><div class="nz-game-toolbar"><button type="button" class="ol-btn" data-check>✅ بررسی پل‌ها</button><button type="button" class="ol-btn ghost" data-samples>📜 نمایش پاسخ نمونه</button><button type="button" class="ol-btn ghost" data-reset>↺ از اول</button></div><div class="nz-game-message" aria-live="polite"></div><div class="nz-game-note">💡 برای هر جمله، گزینهٔ هم‌معنا هم پذیرفته می‌شود.</div></div>';
      root.querySelectorAll('[data-connector]').forEach(function (s) { s.onchange = function () { selections[Number(s.getAttribute('data-connector'))] = s.value; feedback = {}; }; });
      root.querySelector('[data-check]').onclick = check;
      root.querySelector('[data-samples]').onclick = function () {
        showSamples = true; a.connectors.forEach(function (c, i) { selections[i] = c.sample; feedback[i] = 'پاسخ نمونه: «' + c.sample + '». ' + c.reason; }); render();
      };
      root.querySelector('[data-reset]').onclick = function () { selections = {}; feedback = {}; showSamples = false; render(); };
    }
    render();
  }

  OLOOM.lesson({
    scenes: SC,
    games: [
      { id: 'letters', tab: '🧩 واژه‌ساز حروف', title: 'واژه‌ساز حروف', intro: 'حروف صفحهٔ ۸ را انتخاب کن و سه کلمهٔ باارزش بساز.', mount: lettersGame },
      { id: 'pairs', tab: '⚖️ جفت‌های مخالف', title: 'جفت‌های مخالف', intro: 'شش جفت واژهٔ مخالف را پیدا کن و جملهٔ هر جفت را ببین.', mount: pairsGame },
      { id: 'connectors', tab: '🧵 پل نشانه‌های ربط', title: 'پل نشانه‌های ربط', intro: 'معنای جمله‌ها را بخوان و نشانهٔ ربط مناسب را انتخاب کن.', mount: connectorsGame }
    ]
  });
})();
