/* Negaresh 5, chapter 4 — short games.  Review exercises only; not an official answer key. */
(function () {
  'use strict';
  if (!window.OLOOM) return;
  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'c04-sort-words', tab: '🧩 اسم یا صفت؟', title: 'اسم و صفت — درس ۹ تا ۱۱', intro: 'هر واژه را در جعبهٔ درست بگذار.',
        mount: function (root, G) { G.sort(root, {"q": "نوع واژه", "bins": [{"k": "adj", "title": "صفت"}, {"k": "noun", "title": "اسم"}], "items": [{"t": "هیجان‌انگیز", "k": "adj"}, {"t": "زندگی‌نامه", "k": "noun"}, {"t": "خردمند", "k": "adj"}, {"t": "دروغگو", "k": "noun"}], doneText: "درست است! صفت‌ها ویژگی را می‌گویند و اسم‌ها نام کسی یا چیزی هستند."}); } },
      { id: 'c04-blanks-bio', tab: '✍️ زندگی‌نامه', title: 'جای‌خالی زندگی‌نامه — درس ۱۰', intro: 'کلمهٔ درست را در جای خالی بگذار.',
        mount: function (root, G) { G.blanks(root, {"q": "زندگی‌نامه", "text": "زندگی‌نامه شرح [[زندگی]] یک شخص است و از روی آن می‌توانیم کارهای او را بشناسیم.", doneText: "آفرین! زندگی‌نامه شرح زندگی یک شخص است."}); } },
      { id: 'c04-order-paragraph', tab: '🧭 ترتیب بند مقایسه', title: 'ترتیب نوشتن بند مقایسه — درس ۹', intro: 'ترتیب بخش‌های بند مقایسه را بگذار.',
        mount: function (root, G) { G.order(root, {"q": "بند مقایسه", "steps": ["موضوع را معرفی کن", "شباهت‌ها را بنویس", "تفاوت‌ها را بنویس", "نتیجه را بگو"], doneText: "آفرین! بند مقایسه این ترتیب را دارد."}); } }
    ]
  });
})();
