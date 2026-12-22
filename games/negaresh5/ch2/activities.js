/* Negaresh 5, chapter 2 — short games.  Review exercises only; not an official answer key. */
(function () {
  'use strict';
  if (!window.OLOOM) return;
  OLOOM.lesson({
    scenes: {},
    games: [
      { id: 'c02-order-memory', tab: '🧭 ترتیب خاطره', title: 'ترتیب نوشتن خاطره — درس ۳', intro: 'ترتیب بخش‌های خاطره را بگذار.',
        mount: function (root, G) { G.order(root, {"q": "نوشتن خاطره", "steps": ["زمان خاطره را بنویس", "مکان را بنویس", "اتفاق را بنویس", "احساس خودت را بنویس"], doneText: "درست است! خاطره با زمان و مکان شروع می‌شود."}); } },
      { id: 'c02-sort-mood', tab: '😊 واژه‌های شاد و غمگین', title: 'شاد یا غمگین؟ — درس ۳ تا ۵', intro: 'هر واژه را در جعبهٔ درست بگذار.',
        mount: function (root, G) { G.sort(root, {"q": "حال و هوا", "bins": [{"k": "pos", "title": "حال خوش"}, {"k": "neg", "title": "حال ناخوش"}], "items": [{"t": "خوشحال", "k": "pos"}, {"t": "ناراحت", "k": "neg"}, {"t": "شادمان", "k": "pos"}, {"t": "غمگین", "k": "neg"}], doneText: "آفرین! واژه‌های شاد و غمگین را شناختی."}); } },
      { id: 'c02-blanks-ha', tab: '✍️ هم و نیز', title: 'جای‌خالی «هم» و «نیز» — درس ۴', intro: 'کلمهٔ درست را در جای خالی بگذار.',
        mount: function (root, G) { G.blanks(root, {"q": "هم و نیز", "text": "فرزندان [[هم]] در کنار پدر و مادر بودند و علی [[نیز]] تکلیفش را نوشت.", doneText: "آفرین! «هم» و «نیز» جمله‌ها را به هم ربط دادند."}); } }
    ]
  });
})();
