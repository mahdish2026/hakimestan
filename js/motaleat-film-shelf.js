/* پیشرفت قفسه از همان کلید موتور مشترک فیلم‌ها */
(function () {
  'use strict';
  try {
    var st = JSON.parse(localStorage.getItem('hakim.mathfilm.v1') || '{}') || {};
    var fa = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
    document.querySelectorAll('.social-film-card').forEach(function (card) {
      var box = card.querySelector('.social-film-progress'), r = st[card.dataset.film], total = Number(card.dataset.total);
      if (!box) return;
      if (r && r.done) box.textContent = 'دیده شد';
      else if (r && r.n > 0) box.textContent = fa(Math.min(r.n, total)) + ' از ' + fa(total) + ' پرسش دیده شد';
    });
  } catch (e) { /* پیشرفت فقط در همین دستگاه ذخیره می‌شود */ }
})();
