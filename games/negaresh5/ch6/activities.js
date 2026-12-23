/* Negaresh 5, chapter 6 — short games for lessons 16–17.  Review exercises only;
   not an official answer key.  The grid words were checked by letter count against the clues. */
(function () {
  'use strict';
  if (!window.OLOOM) return;
  OLOOM.lesson({
    scenes: {},
    games: [
      {
        id: 'c06-grid-words', tab: '🔤 واژه‌های جدول', title: 'واژه‌های جدول — درس ۱۶',
        intro: 'جای خالی هر جملهٔ معماهای جدول را با واژهٔ درست پر کن. (پاسخ پیشنهادی؛ با شمارش حروف سنجیده شده.)',
        mount: function (root, G) {
          G.blanks(root, {
            q: 'واژه‌های جدول',
            text: 'کلمه‌ای نه‌حرفی که پنجمین حرف آن «آ» است: [[شادی‌آفرین]]. کلمه‌ای پنج‌حرفی که آخر آن «ز» است: [[دلسوز]].',
            doneText: 'درست است! شمارش حروف و جای حرف‌ها را هم بررسی کردی.'
          });
        }
      },
      {
        id: 'c06-sort-connectors', tab: '🧺 ربط یا پرسش', title: 'نشانه‌های ربط و پرسش — درس ۱۶ و ۱۷',
        intro: 'هر نشانه را در جعبهٔ درست بگذار: نشانهٔ ربط جمله‌ها، یا نشانهٔ پرسش.',
        mount: function (root, G) {
          G.sort(root, {
            q: 'نشانه‌ها',
            bins: [{ k: 'link', title: 'نشانهٔ ربط' }, { k: 'q', title: 'نشانهٔ پرسش' }],
            items: [{ t: 'که', k: 'link' }, { t: 'تا', k: 'link' }, { t: 'امّا', k: 'link' }, { t: '؟', k: 'q' }],
            doneText: 'درست است! «که»، «تا» و «امّا» جمله‌ها را به هم وصل می‌کنند و «؟» پرسش را نشان می‌دهد.'
          });
        }
      },
      {
        id: 'c06-connectors', tab: '🔗 که، تا، و، امّا', title: 'ربط‌های متن نجار — درس ۱۶',
        intro: 'جای خالی را با «که»، «تا»، «و» یا «امّا» پر کن.',
        mount: function (root, G) {
          G.blanks(root, {
            q: 'نشانه‌های ربط',
            text: 'نجّار پیری بود [[که]] می‌خواست بازنشسته شود. او از نجّار خواست [[تا]] به عنوان آخرین کار، یک خانه بسازد؛ امّا کارفرما ناراضی بود.',
            doneText: 'آفرین! نشانه‌های ربط جمله‌ها را به هم وصل کردند.'
          });
        }
      }
    ]
  });
})();
