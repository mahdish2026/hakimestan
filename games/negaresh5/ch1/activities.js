/* Negaresh 5, chapter 1 — short games relocated from the two lesson players.
   Lessons d01/d02 keep their films and narration; these games run only in the
   chapter-end station.  Open answers remain samples, not unique answer keys. */
(function () {
  'use strict';
  var d01 = window.NEGARESH_D01, d02 = window.NEGARESH_D02;
  if (!d01 || !d02 || !window.OLOOM) return;
  var FA = OLOOM.kit.FA, esc = OLOOM.kit.esc;
  function activity(src, id) { return src.activities.filter(function (a) { return a.id === id; })[0]; }
  function message(root, text, kind) {
    var m = root.querySelector('.nz-game-message');
    if (m) { m.textContent = text || ''; m.className = 'nz-game-message ' + (kind || ''); }
  }

  /* Lesson 1: build three sample words from the printed scattered letters. */
  function lettersGame(root, G, src) {
    var a = activity(src, 'a2'), input = '', found = [], samples = false, finished = false;
    function canMake(word) {
      var need = {}; Array.from(word).forEach(function (c) { need[c] = (need[c] || 0) + 1; });
      return Object.keys(need).every(function (c) { return a.letters.filter(function (x) { return x === c; }).length >= need[c]; });
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(3, 3, 3);
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">🧩</div><h3>سه کلمهٔ باارزش ساختی!</h3><p>حروف را به تعداد موجود استفاده کردی؛ پاسخ‌های دیگری هم با همین حروف ممکن است.</p><div class="nz-sample-words">' + a.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div><button type="button" class="ol-btn ghost" data-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-restart]').onclick = function () { input = ''; found = []; samples = false; finished = false; render(); };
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
        (a.pronunciationNote ? '<br><b>یادآوری تلفظ:</b> ' + esc(a.pronunciationNote) : '') + '</div></div>';
      root.querySelectorAll('[data-letter]').forEach(function (b) { b.onclick = function () { if (input.length >= 12) { message(root, 'کلمه خیلی طولانی است؛ یکی از حرف‌ها را پاک کن.', 'no'); return; } input += b.getAttribute('data-letter'); render(); }; });
      root.querySelector('[data-back]').onclick = function () { input = Array.from(input).slice(0, -1).join(''); render(); };
      root.querySelector('[data-reset]').onclick = function () { input = ''; render(); };
      root.querySelector('[data-check]').onclick = check;
      root.querySelector('[data-samples]').onclick = function () { samples = !samples; render(); };
    }
    render();
  }

  /* Lessons 1 and 2: two short card-matching games.  The source cards are
     kept intact; only the instruction and completion wording differ. */
  function pairGame(root, G, src, mode) {
    var pairs = src.pairGame, deck = [], matched = [], pick = [], mistakes = 0, finished = false, odd = mode === 'odd';
    pairs.forEach(function (p, i) { deck.push({ pair: i, side: 'a', text: p.a }, { pair: i, side: 'b', text: p.b }); });
    deck = G.shuffle(deck);
    function foundHtml() {
      return matched.map(function (i) { var p = pairs[i]; return '<div class="nz-found-pair"><b>' + esc(p.emoji) + ' ' + esc(p.a) + ' / ' + esc(p.b) + '</b><br>' + esc(p.sentence) + '</div>'; }).join('');
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(G.starsFor(mistakes), pairs.length, pairs.length);
      var title = odd ? FA(pairs.length) + ' گروه و واژهٔ متفاوت را پیدا کردی!' : FA(pairs.length) + ' جفت مخالف را پیدا کردی!';
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">' + (odd ? '🔗' : '⚖️') + '</div><h3>' + title + '</h3><p>' + (odd ? 'هر گروه را با واژه‌ای که با بقیه فرق دارد جفت کردی.' : 'هر جفت را در یک جمله به کار ببرید؛ جفت‌های دیگری هم معتبرند.') + '</p><div class="nz-found-pairs">' + foundHtml() + '</div><button type="button" class="ol-btn ghost" data-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-restart]').onclick = function () { matched = []; pick = []; mistakes = 0; finished = false; deck = G.shuffle(deck); render(); };
    }
    function pickCard(index) {
      if (finished || matched.indexOf(deck[index].pair) >= 0) return;
      var at = pick.indexOf(index); if (at >= 0) { pick.splice(at, 1); render(); return; }
      pick.push(index);
      if (pick.length < 2) { render(); return; }
      var first = deck[pick[0]], second = deck[pick[1]], pair = pairs[first.pair];
      if (first.pair === second.pair && first.side !== second.side) {
        if (matched.indexOf(first.pair) < 0) matched.push(first.pair);
        G.answer({ id: 'pair-' + first.pair, q: odd ? 'جفت کردن گروه «' + pair.a + '» با واژهٔ متفاوت' : 'پیدا کردن واژه‌های مخالف', ans: first.text + ' / ' + second.text, correct: pair.a + ' / ' + pair.b, ok: true, why: pair.sentence });
        pick = [];
        if (matched.length === pairs.length) { render(); finish(); return; }
        render(); message(root, 'جفت درست پیدا شد: ' + pair.a + ' / ' + pair.b, 'ok');
      } else {
        mistakes++; pick = [];
        G.answer({ id: 'pair-attempt', q: odd ? 'جفت کردن واژه‌ها' : 'پیدا کردن واژه‌های مخالف', ans: first.text + ' / ' + second.text, correct: odd ? 'دو واژهٔ مرتبط' : 'دو واژه با معنای مخالف', ok: false });
        render(); message(root, 'این دو کارت جفت نیستند؛ معنای آنها را با هم مقایسه کن.', 'no');
      }
    }
    function render() {
      var instruction = odd ? 'پنج گروه از صفحهٔ ۱۶؛ هر گروه را با واژه‌ای که با بقیه فرق دارد جفت کن. این یک پاسخ نمونهٔ معنایی است.' : 'سه جفت نمونهٔ صفحهٔ ۹ و سه جفت تمرین تکمیلی؛ دو کارت را انتخاب کن تا جملهٔ آنها باز شود.';
      root.innerHTML = '<div class="nz-game nz-pairs"><p>' + instruction + '</p><div class="nz-pair-board">' + deck.map(function (c, i) {
        var done = matched.indexOf(c.pair) >= 0, sel = pick.indexOf(i) >= 0;
        return '<button type="button" class="nz-pair-card ' + (done ? 'is-matched' : '') + (sel ? ' is-selected' : '') + '" data-card="' + i + '" ' + (done ? 'disabled' : '') + '>' + esc(c.text) + '</button>';
      }).join('') + '</div><div class="nz-game-message" aria-live="polite">' + (matched.length ? 'جفت‌های پیدا شده: ' + FA(matched.length) + ' از ' + FA(pairs.length) : 'اولین کارت را انتخاب کن.') + '</div><div class="nz-found-pairs">' + foundHtml() + '</div></div>';
      root.querySelectorAll('[data-card]').forEach(function (b) { b.onclick = function () { pickCard(Number(b.getAttribute('data-card'))); }; });
    }
    render();
  }

  /* Lesson 1 connectors and lesson 2 punctuation share the same accessible
     select-based exercise, with their own printed rows and accepted answers. */
  function connectorsGame(root, G, items, cfg) {
    var selections = {}, feedback = {}, finished = false, mistakes = 0;
    var options = cfg.options || ['', 'امّا', 'ولی', 'چون', 'زیرا', 'سپس', 'بعد'];
    function rowHtml(c, i) {
      var value = selections[i] || '', fb = feedback[i] || '';
      return '<div class="nz-connector-row" data-row="' + i + '"><div class="nz-connector-sentence">' + (c.prompt ? '<b>' + esc(c.prompt) + '</b><br>' : '') + (c.before ? esc(c.before) + ' ' : '') + '<span class="nz-blank">……</span> ' + esc(c.after || '') + '</div><select data-connector="' + i + '" aria-label="' + esc(cfg.ariaLabel || 'نشانهٔ جمله') + ' ' + FA(i + 1) + '">' + options.map(function (o) { return '<option value="' + esc(o) + '"' + (value === o ? ' selected' : '') + '>' + esc(o || 'انتخاب کن') + '</option>'; }).join('') + '</select><div class="nz-connector-reason">' + esc(fb) + '</div></div>';
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(G.starsFor(mistakes), items.length, items.length);
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">' + esc(cfg.icon || '✍️') + '</div><h3>' + esc(cfg.completeTitle || 'تمرین را کامل کردی!') + '</h3><p>' + esc(cfg.completeText || '') + '</p><div class="nz-game-note">💡 ' + esc(cfg.note || 'دلیل هر انتخاب را بخوان.') + '</div><button type="button" class="ol-btn ghost" data-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-restart]').onclick = function () { selections = {}; feedback = {}; finished = false; mistakes = 0; render(); };
    }
    function check() {
      var correct = 0, all = true, wrong = 0;
      items.forEach(function (c, i) {
        var value = selections[i] || ''; if (!value) { all = false; return; }
        var ok = c.accepted.indexOf(value) >= 0;
        if (ok) correct++; else wrong++;
        feedback[i] = (ok ? 'پاسخ معنادار است؛ ' : 'دلیل را دوباره بخوان؛ ') + c.reason;
        G.answer({ id: (cfg.idPrefix || 'connector') + '-' + i, q: (cfg.questionPrefix || 'نشانهٔ جمله') + ' ' + FA(i + 1), ans: value, correct: c.sample, ok: ok, why: c.reason });
      });
      if (!all) { render(); message(root, 'همهٔ جمله‌ها را کامل کن.', 'no'); return; }
      if (wrong) mistakes++;
      if (correct === items.length) { render(); finish(); return; }
      render(); message(root, 'پاسخ‌های معنادار: ' + FA(correct) + ' از ' + FA(items.length) + '.', 'no');
    }
    function render() {
      root.innerHTML = '<div class="nz-game nz-connectors"><p>' + esc(cfg.instruction || 'برای هر جمله نشانه‌ای انتخاب کن.') + '</p><div class="nz-connector-list">' + items.map(rowHtml).join('') + '</div><div class="nz-game-toolbar"><button type="button" class="ol-btn" data-check>✅ ' + esc(cfg.checkLabel || 'بررسی پاسخ‌ها') + '</button><button type="button" class="ol-btn ghost" data-samples>📜 ' + esc(cfg.samplesLabel || 'نمایش پاسخ نمونه') + '</button><button type="button" class="ol-btn ghost" data-reset>↺ از اول</button></div><div class="nz-game-message" aria-live="polite"></div><div class="nz-game-note">💡 ' + esc(cfg.note || 'پاسخ‌های نمونه برای تمرین هستند.') + '</div></div>';
      root.querySelectorAll('[data-connector]').forEach(function (s) { s.onchange = function () { selections[Number(s.getAttribute('data-connector'))] = s.value; feedback = {}; }; });
      root.querySelector('[data-check]').onclick = check;
      root.querySelector('[data-samples]').onclick = function () {
        items.forEach(function (c, i) { selections[i] = c.sample; feedback[i] = 'پاسخ نمونه: «' + c.sample + '». ' + c.reason; }); render();
        message(root, 'پاسخ نمونه را پر کردم؛ می‌توانی گزینه‌های دیگری هم امتحان کنی.', 'ok');
      };
      root.querySelector('[data-reset]').onclick = function () { selections = {}; feedback = {}; render(); };
    }
    render();
  }

  /* Lesson 2: the printed «انجم» diagram on p. 12.  It is a word-writing
     exercise, not an anagram game; only the printed «ا» row is prefilled. */
  function letterDiagramGame(root, G, src) {
    var cfg = src.letterGame, values = {}, mistakes = 0, finished = false;
    function resetValues() {
      values = {};
      cfg.letters.forEach(function (letter) {
        var printed = (cfg.printedWords && cfg.printedWords[letter]) || [];
        values[letter] = [printed[0] || '', printed[1] || ''];
      });
    }
    resetValues();
    function readInputs() {
      root.querySelectorAll('[data-diagram-word]').forEach(function (input) {
        var letter = input.getAttribute('data-diagram-word'), slot = Number(input.getAttribute('data-slot'));
        if (values[letter]) values[letter][slot] = input.value;
      });
    }
    function normalized(word) { return String(word || '').trim().replace(/[أإآ]/g, 'ا').replace(/ي/g, 'ی').replace(/ك/g, 'ک'); }
    function hasLetter(word, letter) { return Array.from(normalized(word)).indexOf(letter) >= 0; }
    function rowValid(letter) {
      var pair = values[letter] || [];
      return pair.length === 2 && pair.every(function (word) { return word.trim() && hasLetter(word, letter); }) && normalized(pair[0]) !== normalized(pair[1]);
    }
    function finish() {
      if (finished) return; finished = true;
      G.done(G.starsFor(mistakes), 8, 8);
      var all = cfg.letters.map(function (letter) { return '<div class="nz-found-pair"><b>حرف ' + esc(letter) + ':</b> ' + values[letter].map(esc).join('، ') + '</div>'; }).join('');
      root.innerHTML = '<div class="nz-game-complete"><div class="nz-complete-icon">🔤</div><h3>هشت جای خالی نمودار «انجم» را کامل کردی!</h3><p>برای هر حرف دو واژه نوشتی. نمونهٔ چاپی «ا» را با پاسخ‌های خودت مقایسه کن.</p><div class="nz-found-pairs">' + all + '</div><button type="button" class="ol-btn ghost" data-diagram-restart>↺ بازی دوباره</button></div>';
      root.querySelector('[data-diagram-restart]').onclick = function () { values = {}; resetValues(); mistakes = 0; finished = false; render(); };
    }
    function check() {
      if (finished) return;
      readInputs();
      var wrong = 0;
      cfg.letters.forEach(function (letter) {
        var ok = rowValid(letter), pair = values[letter] || [];
        if (!ok) wrong++;
        G.answer({ id: 'diagram-' + letter, q: 'دو واژه برای حرف «' + letter + '» در نمودار «انجم»', ans: pair.join(' / '), correct: (cfg.sampleWords[letter] || []).join(' / '), ok: ok, why: ok ? 'هر دو واژه حرف «' + letter + '» را دارند.' : 'دو واژهٔ غیرتکراری بنویس که هر دو حرف «' + letter + '» را داشته باشند.' });
      });
      if (wrong) { mistakes++; render(); message(root, 'هنوز ' + FA(wrong) + ' ردیف نیاز به اصلاح دارد؛ دو واژهٔ غیرتکراری بنویس و حرف هر ردیف را بررسی کن.', 'no'); return; }
      finish();
    }
    function render() {
      var nodes = cfg.letters.map(function (letter) {
        var printed = cfg.printedWords && cfg.printedWords[letter], pair = values[letter] || ['', ''];
        return '<fieldset class="nz-diagram-node" data-diagram-node="' + esc(letter) + '"><legend><span class="nz-diagram-letter">' + esc(letter) + '</span> حرف ' + esc(letter) + (printed ? ' · نمونهٔ چاپی' : '') + '</legend><div class="nz-diagram-slots">' + [0, 1].map(function (slot) {
          return '<label><span>' + FA(slot + 1) + '. واژه</span><input type="text" dir="rtl" maxlength="40" autocomplete="off" data-diagram-word="' + esc(letter) + '" data-slot="' + slot + '" aria-label="واژهٔ ' + FA(slot + 1) + ' برای حرف ' + esc(letter) + '" value="' + esc(pair[slot] || '') + '" placeholder="واژه بنویس"></label>';
        }).join('') + '</div></fieldset>';
      }).join('');
      root.innerHTML = '<div class="nz-game nz-letter-diagram"><p>کلمهٔ <b>«انجم»</b> را جدا کن؛ برای هر حرف، دو واژه بنویس. نمونهٔ چاپی برای «ا»: <b>آدمی</b> و <b>هزار</b>.</p><div class="nz-diagram-core" aria-label="کلمهٔ انجم و چهار حرف آن"><span>انجم</span><div>' + nodes + '</div></div><div class="nz-game-toolbar"><button type="button" class="ol-btn" data-diagram-check>✅ بررسی نمودار</button><button type="button" class="ol-btn ghost" data-diagram-samples>📜 پاسخ نمونه</button><button type="button" class="ol-btn ghost" data-diagram-reset>↺ از اول</button></div><div class="nz-game-message" aria-live="polite"></div><div class="nz-game-note">💡 ' + esc(cfg.note) + '</div></div>';
      root.querySelectorAll('[data-diagram-word]').forEach(function (input) { input.oninput = function () { readInputs(); }; });
      root.querySelector('[data-diagram-check]').onclick = check;
      root.querySelector('[data-diagram-samples]').onclick = function () { cfg.letters.forEach(function (letter) { values[letter] = (cfg.sampleWords[letter] || []).slice(0, 2); }); render(); message(root, 'پاسخ نمونه را پر کردم؛ می‌توانی واژه‌های دیگری هم بنویسی.', 'ok'); };
      root.querySelector('[data-diagram-reset]').onclick = function () { resetValues(); mistakes = 0; render(); message(root, 'نمونهٔ چاپی «ا» باقی مانده است؛ جای خالی‌های دیگر را کامل کن.', ''); };
    }
    render();
  }

  /* بازی تازه از درس‌های ۱ و ۲ فارسی: درست یا نادرست؟ (متن‌ها از همان درس‌ها) */
  var FARSI_TF = [
    { q: '«هر پدیده پرسش‌های تازه‌ای در ذهن ما می‌آفریند» یعنی هر چیز پرسشی برای اندیشیدن و دانستن می‌سازد.', ok: true, why: 'متن درس همین را می‌گوید: با اندیشیدن، هر پدیده پرسش تازه‌ای در ذهن ما می‌سازد.' },
    { q: '«فضل» در بیت نخست سعدی یعنی دشمنی.', ok: false, why: 'فضل یعنی بخشش و نعمت خدا.' },
    { q: '«برگ برگ» در بیت یعنی همه با هم.', ok: false, why: '«برگ برگ» یعنی یکی‌یکی و پشت سر هم.' },
    { q: 'زیبایی گل سرخ از همکاری چند بخش پدید می‌آید.', ok: true, why: 'درس «راز گل سرخ» همین را نشان می‌دهد: زیبایی گل از همکاری بخش‌های گوناگون آن است.' },
    { q: '«خندهٔ گل» یعنی صدای خنده.', ok: false, why: '«خندهٔ گل» یعنی شکفتن و باز شدن گل‌ها.' },
    { q: '«پیراهن نوبهار» در شعر یعنی لباس کودکان.', ok: false, why: '«پیراهن نوبهار» استعاره از سبزه و گل‌های تازهٔ بهار است.' }
  ];
  function farsiTfGame(root, G) {
    var state = FARSI_TF.map(function () { return null; }), finished = false;
    function render() {
      var answered = state.filter(function (x) { return x !== null; }).length;
      root.innerHTML = '<div class="nz-game nz-tf"><p>هر جمله را بخوان و بگو <b>درست</b> است یا <b>نادرست</b>. با هر جواب، توضیحش هم نشان داده می‌شود.</p>' +
        '<div class="nz-tf-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + FARSI_TF.length + '" aria-valuenow="' + answered + '"><span style="width:' + Math.round(answered / FARSI_TF.length * 100) + '%"></span></div>' +
        '<ol class="nz-tf-list">' + FARSI_TF.map(function (it, i) {
          var st = state[i], res = st === null ? '' : (st.ok ? ' ok' : ' no');
          return '<li class="nz-tf-item' + res + '" data-tf-item="' + i + '"><div class="nz-tf-q"><span class="nz-tf-n">' + G.FA(i + 1) + '</span> ' + G.esc(it.q) + '</div>' +
            (st === null ? '<div class="nz-tf-btns"><button type="button" class="ol-btn" data-tf="' + i + '" data-val="1">✔ درست</button><button type="button" class="ol-btn ghost" data-tf="' + i + '" data-val="0">✖ نادرست</button></div>'
              : '<div class="nz-tf-why">' + (st.ok ? '✔ آفرین! ' : '✖ نه! ') + G.esc(it.why) + '</div>') + '</li>';
        }).join('') + '</ol>' +
        '<div class="nz-game-message" aria-live="polite">' + (answered ? 'پاسخ داده‌شده: ' + G.FA(answered) + ' از ' + G.FA(FARSI_TF.length) : 'یک جمله را انتخاب کن.') + '</div></div>';
      root.querySelectorAll('[data-tf]').forEach(function (b) {
        b.onclick = function () { var i = +b.getAttribute('data-tf'), val = b.getAttribute('data-val') === '1'; choose(i, val); };
      });
    }
    function choose(i, val) {
      if (finished || state[i] !== null) return;
      var it = FARSI_TF[i], ok = val === it.ok;
      state[i] = { ok: ok };
      try { document.dispatchEvent(new CustomEvent('nz-tf-answer', { detail: { text: (ok ? '✔ آفرین! ' : '✖ نه! ') + (it.why || '') } })); } catch (e) {}
      G.answer({ id: 'tf' + (i + 1), q: 'درست یا نادرست: ' + it.q, ans: val ? 'درست' : 'نادرست', correct: it.ok ? 'درست' : 'نادرست', ok: ok, why: ok ? it.why : '' });
      render();
      if (state.every(function (x) { return x !== null; })) finish();
    }
    function finish() {
      finished = true;
      var score = state.filter(function (x) { return x && x.ok; }).length, total = FARSI_TF.length;
      var stars = score === total ? 3 : score >= 4 ? 2 : 1;
      G.done(stars, score, total);
      root.insertAdjacentHTML('beforeend', '<div class="nz-game-complete"><div class="nz-complete-icon">🏅</div><h3>' + G.FA(score) + ' جواب درست از ' + G.FA(total) + '</h3><p>توضیح هر جمله بالا آمده است. می‌توانی دوباره بازی کنی.</p><button type="button" class="ol-btn" data-restart>↺ بازی دوباره</button></div>');
      root.querySelector('[data-restart]').onclick = function () { state = FARSI_TF.map(function () { return null; }); finished = false; render(); };
    }
    render();
  }

  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'd01-letters', tab: '🧩 واژه‌ساز حروف', title: 'واژه‌ساز حروف — درس ۱', intro: 'حروف صفحهٔ ۸ را انتخاب کن و سه کلمهٔ باارزش بساز.', mount: function (root, G) { lettersGame(root, G, d01); } },
      { id: 'd01-pairs', tab: '⚖️ جفت‌های مخالف', title: 'جفت‌های مخالف — درس ۱', intro: 'شش جفت واژهٔ مخالف را پیدا کن و جملهٔ هر جفت را ببین.', mount: function (root, G) { pairGame(root, G, d01, 'opposite'); } },
      { id: 'd01-connectors', tab: '🧵 نشانه‌های ربط', title: 'نشانه‌های ربط — درس ۱', intro: 'معنای جمله‌های صفحهٔ ۹ را بخوان و نشانهٔ ربط مناسب را انتخاب کن.', mount: function (root, G) { connectorsGame(root, G, activity(d01, 'a4').connectors, { options: ['', 'امّا', 'ولی', 'چون', 'زیرا', 'سپس', 'بعد'], ariaLabel: 'نشانهٔ ربط جمله', questionPrefix: 'نشانهٔ ربط جمله', idPrefix: 'connector', instruction: 'برای هر جمله نشانه‌ای انتخاب کن. چند نشانه ممکن است معنادار باشد.', checkLabel: 'بررسی پل‌ها', completeTitle: 'پل‌های نشانه‌های ربط را ساختی!', completeText: 'پاسخ‌های نمونه و گزینه‌های هم‌معنا پذیرفته می‌شوند.', note: 'دلیل هر انتخاب را بخوان؛ گزینهٔ هم‌معنا هم پذیرفته می‌شود.', icon: '🧵' }); } },
      { id: 'd02-diagram', tab: '🔤 نمودار «انجم»', title: 'نمودار حروف «انجم» — درس ۲', intro: 'برای هر حرف کلمهٔ «انجم»، دو واژه بنویس.', mount: function (root, G) { letterDiagramGame(root, G, d02); } },
      { id: 'd02-pairs', tab: '🔗 واژهٔ متفاوت', title: 'گروه‌ها و واژهٔ متفاوت — درس ۲', intro: 'پنج گروه صفحهٔ ۱۶ را با واژهٔ متفاوت هر گروه جفت کن.', mount: function (root, G) { pairGame(root, G, d02, 'odd'); } },
      { id: 'd02-punctuation', tab: '✍️ نشانه‌های نگارشی', title: 'نشانه‌های نگارشی صفحهٔ ۱۶ — درس ۲', intro: 'یازده جای خالی متن پرنده و باغبان را با نشانهٔ مناسب کامل کن.', mount: function (root, G) { connectorsGame(root, G, d02.punctuationGame, { options: ['', ':', '،', '!', '.', '؟', '«', '»'], ariaLabel: 'نشانهٔ نگارشی جای خالی', questionPrefix: 'نشانهٔ نگارشی جمله', idPrefix: 'punctuation', instruction: 'برای هر جمله نشانهٔ نگارشی مناسب انتخاب کن. دلیل هر انتخاب را بعد از بررسی بخوان.', checkLabel: 'بررسی نشانه‌ها', samplesLabel: 'نمایش پاسخ نمونه', completeTitle: 'نشانه‌های نگارشی را درست انتخاب کردی!', completeText: 'پاسخ نمونه را با جمله‌های خودت مقایسه کن.', note: 'نشانه‌ها به معنا و ساختار جمله مربوط‌اند.', icon: '✍️' }); } },
      { id: 'c01-farsi-tf', tab: '✔️ درست یا نادرست', title: 'درست یا نادرست — درس‌های ۱ و ۲ فارسی', intro: 'شش جمله از درس‌های فارسی «تماشاخانه» و «فضلِ خدا» را بخوان و بگو درست است یا نادرست.', mount: function (root, G) { farsiTfGame(root, G); } }
    ]
  });
})();
