/* Negaresh 5, chapter 3 — short games.  Review exercises only; not an official answer key. */
(function () {
  'use strict';
  if (!window.OLOOM) return;
  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'c03-sort-suffix', tab: '🧩 جمع و ساخت اسم', title: '«ها» و «ی» — درس ۶ و ۸', intro: 'هر واژه را در جعبهٔ درست بگذار.',
        mount: function (root, G) { G.sort(root, {"q": "ساخت واژه", "bins": [{"k": "ha", "title": "جمع با «ها»"}, {"k": "i", "title": "ساخت اسم با «ی»"}], "items": [{"t": "کتاب‌ها", "k": "ha"}, {"t": "دوستی", "k": "i"}, {"t": "درس‌ها", "k": "ha"}, {"t": "سازندگی", "k": "i"}], doneText: "درست است! «ها» جمع می‌سازد و «ی» اسم می‌سازد."}); } },
      { id: 'c03-order-word', tab: '🧭 ساخت واژه', title: 'مراحل ساخت واژه — درس ۶ تا ۸', intro: 'ترتیب مراحل ساخت واژهٔ جدید را بگذار.',
        mount: function (root, G) { G.order(root, {"q": "ساخت واژه", "steps": ["ریشهٔ واژه را بنویس", "پسوند را کنار آن بگذار", "واژهٔ جدید را بخوان", "با آن جمله‌ای بساز"], doneText: "درست است! ریشه، پسوند، خواندن و جمله‌سازی."}); } },
      { id: 'c03-blanks-i', tab: '✍️ پسوند «ی»', title: 'جای‌خالی پسوند «ی» — درس ۶', intro: 'کلمهٔ درست را بگذار.',
        mount: function (root, G) { G.blanks(root, {"q": "پسوند ی", "text": "پسوند «ی» در «دوستی» و «سازندگی» ساخت [[اسم]] است.", doneText: "آفرین! «ی» از صفت یا فعل اسم می‌سازد."}); } }
    ]
  });
})();
