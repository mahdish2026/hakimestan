/* Negaresh 5, chapter 5 «راهِ زندگی» — short games for lessons 13–15.
   The games use the shared engine helpers (sort, order, blanks).  Their answers
   are review exercises written from the printed pages, not an official key. */
(function () {
  'use strict';
  if (!window.OLOOM) return;

  OLOOM.lesson({
    scenes: {},
    games: [
      {
        id: 'c05-sort-affixes', tab: '🧩 پیشوند و پسوند', title: 'پیشوند «بی» و پسوند «ناک» — درس ۱۳ و ۱۴',
        intro: 'هر واژه را در جعبهٔ درست بگذار: واژه‌هایی که با «بی» شروع می‌شوند، و واژه‌هایی که با «ناک» تمام می‌شوند.',
        mount: function (root, G) {
          G.sort(root, {
            q: 'ساخت واژه',
            bins: [{ k: 'be', title: 'پیشوند «بی»' }, { k: 'nak', title: 'پسوند «ناک»' }],
            items: [
              { t: 'بی‌اختیار', k: 'be' }, { t: 'ترسناک', k: 'nak' },
              { t: 'بی‌حوصله', k: 'be' }, { t: 'خطرناک', k: 'nak' }
            ],
            doneText: 'درست است! «بی» در ابتدا و «ناک» در انتها نشانهٔ ساخت واژه است.'
          });
        }
      },
      {
        id: 'c05-order-parrot', tab: '🦜 ترتیب داستان', title: 'ترتیب داستان طوطی — درس ۱۳',
        intro: 'جمله‌های داستان طوطی را به ترتیب رویدادها بگذار. (ترتیب نمونه، با متن درس سنجیده شود.)',
        mount: function (root, G) {
          G.order(root, {
            q: 'داستان طوطی',
            steps: [
              'فردی یک طوطی خرید؛ امّا روز بعد آن را برگرداند.',
              'صاحب مغازه پرسید: «نردبان چه؟ طوطی‌ها عاشق نردبان هستند.»',
              'فرد یک نردبان خرید و رفت.',
              'صاحب مغازه پرسید: «آیا در قفسش آینه‌ای هست؟»',
              'فرد یک آینه خرید و رفت.',
              'صاحب مغازه برای سومین بار پرسید: «آیا طوطی شما در قفسش تاب دارد؟»'
            ],
            doneText: 'ترتیب داستان درست شد! حالا دلیل مرگ طوطی را از متن پیدا کن.'
          });
        }
      },
      {
        id: 'c05-blanks-pine', tab: '🌲 جای‌خالی کاجستان', title: 'جای‌خالی‌های کاجستان — درس ۱۵',
        intro: 'کلمهٔ درست را در جای خالی بگذار.',
        mount: function (root, G) {
          G.blanks(root, {
            q: 'جای‌خالی',
            text: 'بعد از باران، در آسمان [[رنگین‌کمان]] دیده شد و در باغ بوی [[یاس]] پیچید.',
            doneText: 'آفرین! هر دو واژه را درست گذاشتی.'
          });
        }
      }
    ]
  });
})();
