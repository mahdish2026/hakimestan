/* پیشرفت قفسه از همان کلید موتور مشترک فیلم‌ها */
(function () {
  'use strict';
  var box = document.getElementById('social-film-progress');
  if (!box) return;
  try {
    var st = JSON.parse(localStorage.getItem('hakim.mathfilm.v1') || '{}') || {};
    var r = st.ertebat;
    var fa = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
    if (r && r.done) box.textContent = 'دیده شد';
    else if (r && r.n > 0) box.textContent = fa(Math.min(r.n, 20)) + ' از ۲۰ پرسش دیده شد';
  } catch (e) { /* پیشرفت فقط در همین دستگاه ذخیره می‌شود */ }
})();
