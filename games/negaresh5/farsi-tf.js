/* Shared true/false game for Farsi-film lessons (درست یا نادرست؟).
   Usage: NZ_FARSI_TF(root, G, items) where items = [{q, ok, why}]. Behaviour matches the chapter games. */
(function () {
  'use strict';
  window.NZ_FARSI_TF = function (root, G, items) {
    var state = items.map(function () { return null; }), finished = false;
    function render() {
      var answered = state.filter(function (x) { return x !== null; }).length;
      root.innerHTML = '<div class="nz-game nz-tf"><p>هر جمله را بخوان و بگو <b>درست</b> است یا <b>نادرست</b>. با هر جواب، توضیحش هم نشان داده می‌شود.</p>' +
        '<div class="nz-tf-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + items.length + '" aria-valuenow="' + answered + '"><span style="width:' + Math.round(answered / items.length * 100) + '%"></span></div>' +
        '<div class="nz-tf-count">' + G.FA(answered) + ' از ' + G.FA(items.length) + ' جمله</div>' +
        '<ol class="nz-tf-list">' + items.map(function (it, i) {
          var st = state[i], res = st === null ? '' : (st.ok ? ' ok' : ' no');
          return '<li class="nz-tf-item' + res + '" data-tf-item="' + i + '"><div class="nz-tf-q"><span class="nz-tf-n">' + G.FA(i + 1) + '</span> ' + G.esc(it.q) + '</div>' +
            (st === null ? '<div class="nz-tf-btns"><button type="button" class="ol-btn" data-tf="' + i + '" data-val="1">✔ درست</button><button type="button" class="ol-btn ghost" data-tf="' + i + '" data-val="0">✖ نادرست</button></div>'
              : '<div class="nz-tf-why">' + (st.ok ? '✔ آفرین! ' : '✖ نه! ') + G.esc(it.why) + '</div>') + '</li>';
        }).join('') + '</ol>' +
        '<div class="nz-game-message" aria-live="polite">' + (answered ? 'پاسخ داده‌شده: ' + G.FA(answered) + ' از ' + G.FA(items.length) : 'یک جمله را انتخاب کن.') + '</div></div>';
      root.querySelectorAll('[data-tf]').forEach(function (b) {
        b.onclick = function () { choose(+b.getAttribute('data-tf'), b.getAttribute('data-val') === '1'); };
      });
    }
    function choose(i, val) {
      if (finished || state[i] !== null) return;
      var it = items[i], ok = val === it.ok;
      state[i] = { ok: ok };
      try { document.dispatchEvent(new CustomEvent('nz-tf-answer', { detail: { text: (ok ? '✔ آفرین! ' : '✖ نه! ') + (it.why || '') } })); } catch (e) {}
      G.answer({ id: 'tf' + (i + 1), q: 'درست یا نادرست: ' + it.q, ans: val ? 'درست' : 'نادرست', correct: it.ok ? 'درست' : 'نادرست', ok: ok, why: ok ? it.why : '' });
      render();
      if (state.every(function (x) { return x !== null; })) finish();
    }
    function finish() {
      finished = true;
      var score = state.filter(function (x) { return x && x.ok; }).length, total = items.length;
      G.done(score === total ? 3 : score >= Math.ceil(total * 0.7) ? 2 : 1, score, total);
      root.insertAdjacentHTML('beforeend', '<div class="nz-game-complete"><div class="nz-complete-icon">🏅</div><h3>' + G.FA(score) + ' جواب درست از ' + G.FA(total) + '</h3><p>توضیح هر جمله بالا آمده است.</p><button type="button" class="ol-btn" data-restart>↺ بازی دوباره</button></div>');
      root.querySelector('[data-restart]').onclick = function () { state = items.map(function () { return null; }); finished = false; render(); };
    }
    render();
  };
})();
