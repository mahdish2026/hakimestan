/* Negaresh 5, chapter 2 — short games.  Review exercises only; not an official answer key. */
(function () {
  'use strict';
  if (!window.OLOOM) return;
  /* بازی درست یا نادرست از درس‌های ۳ و ۴ فارسی (رازی، فردوسی، دانهٔ پنهان) */
  var TF2 = [
    { q: 'رازی برای انتخاب محل بیمارستان، گوشت‌ها را در چند نقطه آویخت.', ok: true, why: 'درست است؛ گوشت‌ها در چند نقطه آویخته شد و در چند روز تغییرشان دیده شد.' },
    { q: 'بیمارستان نزدیک خانهٔ طبیب بزرگ ساخته شد.', ok: false, why: 'نادرست است؛ محل با گوشت سالم‌مانده انتخاب شد، نه نزدیکی خانهٔ طبیب.' },
    { q: 'محمد تا چیزی را نمی‌فهمید، دست نمی‌کشید.', ok: true, why: 'درست است؛ این ویژگی کنجکاوی و پیگیری رازی را نشان می‌دهد.' },
    { q: 'در شعر فردوسی، «برنا» یعنی پیر.', ok: false, why: 'نادرست است؛ برنا یعنی جوان.' },
    { q: 'تا دانه در خاک پنهان است، کسی آن را نمی‌پرورد.', ok: true, why: 'درست است؛ وقتی سر از خاک بیرون آورد، پرورده می‌شود.' },
    { q: 'موش موذی، اگر آزار برساند، از خانه بیرون رانده می‌شود.', ok: true, why: 'درست است؛ متن می‌گوید اگر موش آزار برساند، او را از خانه بیرون می‌کنند.' }
  ];
  function tfGame2(root, G) {
    var state = TF2.map(function () { return null; }), finished = false;
    function render() {
      var answered = state.filter(function (x) { return x !== null; }).length;
      root.innerHTML = '<div class="nz-game nz-tf"><p>هر جمله را بخوان و بگو <b>درست</b> است یا <b>نادرست</b>. با هر جواب، توضیحش هم نشان داده می‌شود.</p>' +
        '<div class="nz-tf-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + TF2.length + '" aria-valuenow="' + answered + '"><span style="width:' + Math.round(answered / TF2.length * 100) + '%"></span></div>' +
        '<ol class="nz-tf-list">' + TF2.map(function (it, i) {
          var st = state[i], res = st === null ? '' : (st.ok ? ' ok' : ' no');
          return '<li class="nz-tf-item' + res + '" data-tf-item="' + i + '"><div class="nz-tf-q"><span class="nz-tf-n">' + G.FA(i + 1) + '</span> ' + G.esc(it.q) + '</div>' +
            (st === null ? '<div class="nz-tf-btns"><button type="button" class="ol-btn" data-tf="' + i + '" data-val="1">✔ درست</button><button type="button" class="ol-btn ghost" data-tf="' + i + '" data-val="0">✖ نادرست</button></div>'
              : '<div class="nz-tf-why">' + (st.ok ? '✔ آفرین! ' : '✖ نه! ') + G.esc(it.why) + '</div>') + '</li>';
        }).join('') + '</ol>' +
        '<div class="nz-game-message" aria-live="polite">' + (answered ? 'پاسخ داده‌شده: ' + G.FA(answered) + ' از ' + G.FA(TF2.length) : 'یک جمله را انتخاب کن.') + '</div></div>';
      root.querySelectorAll('[data-tf]').forEach(function (b) {
        b.onclick = function () { choose(+b.getAttribute('data-tf'), b.getAttribute('data-val') === '1'); };
      });
    }
    function choose(i, val) {
      if (finished || state[i] !== null) return;
      var it = TF2[i], ok = val === it.ok;
      state[i] = { ok: ok };
      try { document.dispatchEvent(new CustomEvent('nz-tf-answer', { detail: { text: (ok ? '✔ آفرین! ' : '✖ نه! ') + (it.why || '') } })); } catch (e) {}
      G.answer({ id: 'tf' + (i + 1), q: 'درست یا نادرست: ' + it.q, ans: val ? 'درست' : 'نادرست', correct: it.ok ? 'درست' : 'نادرست', ok: ok, why: ok ? it.why : '' });
      render();
      if (state.every(function (x) { return x !== null; })) finish();
    }
    function finish() {
      finished = true;
      var score = state.filter(function (x) { return x && x.ok; }).length, total = TF2.length;
      G.done(score === total ? 3 : score >= 4 ? 2 : 1, score, total);
      root.insertAdjacentHTML('beforeend', '<div class="nz-game-complete"><div class="nz-complete-icon">🏅</div><h3>' + G.FA(score) + ' جواب درست از ' + G.FA(total) + '</h3><p>توضیح هر جمله بالا آمده است.</p><button type="button" class="ol-btn" data-restart>↺ بازی دوباره</button></div>');
      root.querySelector('[data-restart]').onclick = function () { state = TF2.map(function () { return null; }); finished = false; render(); };
    }
    render();
  }

  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'c02-order-memory', tab: '🧭 ترتیب خاطره', title: 'ترتیب نوشتن خاطره — درس ۳', intro: 'ترتیب بخش‌های خاطره را بگذار.',
        mount: function (root, G) { G.order(root, {"q": "نوشتن خاطره", "steps": ["زمان خاطره را بنویس", "مکان را بنویس", "اتفاق را بنویس", "احساس خودت را بنویس"], doneText: "درست است! خاطره با زمان و مکان شروع می‌شود."}); } },
      { id: 'c02-sort-mood', tab: '😊 واژه‌های شاد و غمگین', title: 'شاد یا غمگین؟ — درس ۳ تا ۵', intro: 'هر واژه را در جعبهٔ درست بگذار.',
        mount: function (root, G) { G.sort(root, {"q": "حال و هوا", "bins": [{"k": "pos", "title": "حال خوش"}, {"k": "neg", "title": "حال ناخوش"}], "items": [{"t": "خوشحال", "k": "pos"}, {"t": "ناراحت", "k": "neg"}, {"t": "شادمان", "k": "pos"}, {"t": "غمگین", "k": "neg"}], doneText: "آفرین! واژه‌های شاد و غمگین را شناختی."}); } },
      { id: 'c02-blanks-ha', tab: '✍️ هم و نیز', title: 'جای‌خالی «هم» و «نیز» — درس ۴', intro: 'کلمهٔ درست را در جای خالی بگذار.',
        mount: function (root, G) { G.blanks(root, {"q": "هم و نیز", "text": "فرزندان [[هم]] در کنار پدر و مادر بودند و علی [[نیز]] تکلیفش را نوشت.", doneText: "آفرین! «هم» و «نیز» جمله‌ها را به هم ربط دادند."}); } },
      { id: 'c02-farsi-tf', tab: '✔️ درست یا نادرست', title: 'درست یا نادرست — درس‌های ۳ و ۴ فارسی', intro: 'شش جمله از درس‌های فارسی «رازی»، شعر فردوسی و «دانهٔ پنهان» را بخوان و بگو درست است یا نادرست.', mount: function (root, G) { tfGame2(root, G); } }
    ]
  });
})();
