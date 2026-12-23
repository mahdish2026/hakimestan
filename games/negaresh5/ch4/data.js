/* Negaresh 5, chapter 4 «نام‌آوران» — chapter-end station for lessons 9–12.
   Quiz items are a review bank written from the printed pages; they are not an
   official answer key.  Lesson pages stay film-only. */
(function () {
  'use strict';
  var L = [window.NEGARESH_D09, window.NEGARESH_D10, window.NEGARESH_D11, window.NEGARESH_D12];
  if (L.some(function (d) { return !d; }) || !window.OLOOM) { console.error('Negaresh chapter 4 data: lesson source or OLOOM engine missing'); return; }
  function firstPage(pages) { return String(pages || '').split(' تا ')[0]; }
  function sceneList(src, prefix) {
    var out = [{ id: prefix + ':intro', name: src.intro.title, page: firstPage(src.pages) }];
    var byId = {};
    src.activities.forEach(function (a) { byId[a.id] = a; });
    src.scenes.forEach(function (scene) {
      (scene.activities || []).forEach(function (id) {
        var a = byId[id]; if (!a) return;
        [['concept', 'توضیح'], ['answer', 'پاسخ']].forEach(function (part) {
          out.push({ id: prefix + ':' + id + '-' + part[0], name: a.title + ' — ' + part[1], page: a.page });
        });
      });
    });
    out.push({ id: prefix + ':summary', name: src.summary.title, page: src.pages });
    return out;
  }
  /* پرسش‌های فارسی از درس ۱۰ تا ۱۲ فارسی (نام نیکو، خواجه نصیر، نظامیه، سیمرغ)؛ گزینهٔ درست نخست است. */
  var FARSI_QUIZ = [
    { q: "خواجه نصیرالدین توسی در روزگار هلاکو گفت جامعه برای حفظ خود به چه چیزهایی نیاز دارد؟", options: ["شمشیر، قلم و دینار", "باغ، دریا و کوه", "خانه، آب و نان"], correct: 0, reason: "خواجه گفت جامعه برای حفظ خود به شمشیر، قلم و دینار نیاز دارد." },
    { q: "خواجه نصیر در مراغه چه ساخت؟", options: ["رصدخانه و کتابخانه", "مدرسهٔ شبانه‌روزی", "کاروانسرا"], correct: 0, reason: "خواجه نصیر در مراغه رصدخانه‌ای بزرگ ساخت و کنار آن کتابخانه‌ای." },
    { q: "مدرسه‌های شبانه‌روزی نظام‌الملک به چه نام معروف شدند؟", options: ["نظامیه", "رصدخانه", "نسخه‌خانه"], correct: 0, reason: "مدرسه‌های شبانه‌روزی نظام‌الملک به نظامیه معروف شدند، و سعدی از دانش‌آموختگان آن‌ها بود." },
    { q: "سیمرغ کودک را کجا برد؟", options: ["به آشیانه‌اش", "به کوه البرز", "به دریا"], correct: 0, reason: "وقتی سیمرغ کودک را بر سنگی سخت دید، مهرش در دلش افتاد و کودک را به آشیانه برد." },
    { q: "سیمرغ نام کودک را چه گذاشت؟", options: ["دستان", "زال", "سام"], correct: 0, reason: "سیمرغ نام کودک را دستان گذاشت." },
    { q: "استاد امامی به محمود چه چیزی را سرمشق داد؟", options: ["کشیدن آهو", "نوشتن شعر", "ساختن کشتی"], correct: 0, reason: "استاد امامی کشیدن آهو را به محمود سرمشق داد." },
    { q: "محمود برای کشیدن آهو چه کرد؟", options: ["چشم‌هایش را بست و آهو را کشید", "از باغ عکس گرفت", "آهو را از نزدیک کشید"], correct: 0, reason: "محمود چشم‌هایش را بست و با چند حرکت قلم، طرح آهو را کشید. او آهو را در ذهنش دیده بود." },
    { q: "مادر محمود هنگام گرفتاری چه می‌گفت؟", options: ["یا ضامن آهو", "یا علی", "خدا نگهدار"], correct: 0, reason: "مادرش می‌گفت: یا ضامن آهو. محمود هر وقت کارش گره می‌خورد، این سخن را به یاد می‌آورد." },
    { q: "کدام نگاره به محمود فرشچیان نسبت داده شده است؟", options: ["عصر عاشورا", "شاهنامه", "آهوی تنها"], correct: 0, reason: "در کتاب، نگارهٔ عصر عاشورا به محمود فرشچیان نسبت داده شده است." },
    { q: "سعدی در بیت نام نیکو دربارهٔ چه چیزی سخن گفته است؟", options: ["نام نیک، یادگاری ماندگار", "دارایی‌های ظاهری", "زیبایی آسمان"], correct: 0, reason: "نام نیک انسان، یادگاری ماندگارتر از دارایی‌های ظاهری است." }
  ];
  function quizItem(q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    return [q.q, options, '', q.reason || q.answer || ''];
  }
  var BANK = [{"q": "جمله‌ای که خبر می‌دهد با کدام نشانه پایان می‌یابد؟", "options": ["نقطه (.)", "علامت سؤال (؟)", "علامت تعجب (!)"], "correct": 0, "reason": "جملهٔ خبری با نقطه تمام می‌شود."}, {"q": "«نام‌آور» یعنی:", "options": ["مشهور و سرشناس", "گمنام", "کم‌سواد"], "correct": 0, "reason": "نام‌آور یعنی سرشناس."}, {"q": "برای نوشتن بهتر در مقایسه، کدام روش به کار می‌رود؟", "options": ["شباهت‌ها و تفاوت‌ها را بیان می‌کنیم", "شمارش ساده", "تقلید"], "correct": 0, "reason": "صفحه‌های ۵۱–۵۲ (فعالیت ۳): روش مقایسه شباهت و تفاوت را نشان می‌دهد."}, {"q": "«هیجان‌انگیز» از کدام دو بخش ساخته شده است؟", "options": ["هیجان + انگیز", "هیجا + نانگیز", "هی + جان‌انگیز"], "correct": 0, "reason": "صفحهٔ ۵۴ (جدول ساخت واژه، نمونهٔ حکیم): هیجان + انگیز = هیجان‌انگیز."}, {"q": "«زندگی‌نامه» یعنی:", "options": ["شرح زندگی یک شخص", "کتاب شعر", "نامهٔ دوستانه"], "correct": 0, "reason": "صفحهٔ ۵۶ (فعالیت ۳): زندگی‌نامه شرح زندگی یک شخص است."}, {"q": "«دروغگو» از کدام دو واژه ساخته شده؟", "options": ["دروغ + گو", "دروغ + گوی‌ها", "دور + غگو"], "correct": 0, "reason": "دروغ + گو = دروغگو."}, {"q": "«خردمند» یعنی:", "options": ["عاقل و باهوش", "تنبل", "ترسو"], "correct": 0, "reason": "خردمند یعنی عاقل و دانا."}, {"q": "نشانهٔ ویرگول (،) در جمله برای چیست؟", "options": ["جدا کردن اجزا یا فهرست", "پرسیدن", "تعجب"], "correct": 0, "reason": "ویرگول بین اجزای جمله یا فهرست می‌آید."}, {"q": "«خلاصه» یعنی:", "options": ["شرح کوتاه مطلب اصلی", "نامه", "شعر"], "correct": 0, "reason": "خلاصه یعنی بیان کوتاه مطلب اصلی."}, {"q": "«جشن» یعنی:", "options": ["شادی و مراسم همگانی", "خواب", "کار سنگین"], "correct": 0, "reason": "جشن مراسم شادی است."}, {"q": "بخش اصلی جمله معمولاً:", "options": ["نهاد و فعل است", "فقط صفت است", "فقط قید است"], "correct": 0, "reason": "بخش اصلی جمله نهاد و فعل است."}, {"q": "«سرمشق» یعنی:", "options": ["نمونه‌ای که باید از روی آن نوشت", "نوعی بازی", "نوعی کتاب"], "correct": 0, "reason": "سرمشق نمونه‌ای است که از روی آن می‌نویسیم."}];
  var scenes = [];
  L.forEach(function (d) { scenes = scenes.concat(sceneList(d, 'd' + String(d.n).padStart(2, '0'))); });
  var data = {
    n: 4, nn: 'c04', chapterId: 'c04', chapterEnd: true, chapterNumber: 4,
    title: "پایان فصل ۴: نام‌آوران", pages: "۴۷ تا ۶۶", grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های این فصل، مرور واژه‌ها، جمله‌ها و نگارش را در آزمون و بازی تمرین کن.',
    scenes: scenes, answers: [],
    quiz: BANK.map(quizItem).concat(FARSI_QUIZ.map(quizItem)),
    chapterInfo: {
      id: 'c04', number: 4, name: "نام‌آوران", shortTitle: 'پایان فصل 4',
      title: 'ایستگاه ' + "پایان فصل ۴: نام‌آوران",
      subtitle: 'این ایستگاه بعد از فیلم‌های درس‌های 9 تا 12 است: بازی‌های کوتاه، آزمون مرور و گواهی‌نامهٔ فصل.',
      certQuote: "در فصل «نام‌آوران»، دربارهٔ بزرگان و خوبی‌ها نوشتی و خواندی؛ آفرین!",
      lessons: [
        { n: 9, id: 'd09', title: "نام‌آوران دیروز، امروز، فردا", pages: "۴۸ تا ۵۲", href: 'negaresh5-d09.html', sceneTotal: 3 },
        { n: 10, id: 'd10', title: "نامِ نیکو", pages: "۵۳ تا ۵۶", href: 'negaresh5-d10.html', sceneTotal: 3 },
        { n: 11, id: 'd11', title: "نقشِ خردمندان", pages: "۵۷ تا ۶۱", href: 'negaresh5-d11.html', sceneTotal: 3 },
        { n: 12, id: 'd12', title: "درس آزاد: فرهنگ بومی ۲", pages: "۶۲ تا ۶۶", href: 'negaresh5-d12.html', sceneTotal: 2 }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
