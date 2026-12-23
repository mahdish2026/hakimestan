/* Negaresh 5, chapter 5 «راه زندگی» — chapter-end station for lessons 13–15.
   Quiz items are a review bank written from the printed pages; they are not an
   official answer key.  Lesson pages keep film-only; this file is the only quiz. */
(function () {
  'use strict';
  var d13 = window.NEGARESH_D13, d14 = window.NEGARESH_D14, d15 = window.NEGARESH_D15;
  if (!d13 || !d14 || !d15 || !window.OLOOM) { console.error('Negaresh chapter 5 data: lesson source or OLOOM engine missing'); return; }
  var BANK = {"13": [{"q": "«بی‌اختیار» از کدام دو بخش ساخته شده است؟", "options": ["بی + اختیار", "بیا + ختیار", "بی + ختیر"], "correct": 0, "answer": "بی + اختیار", "reason": "پیشوند «بی» به معنی نداشتن است؛ «بی‌اختیار» یعنی بدون اختیار."}, {"q": "«نامه‌نویس» یعنی:", "options": ["کسی که نامه می‌نویسد", "کسی که نامه را پست می‌کند", "کسی که نامه را گم می‌کند"], "correct": 0, "answer": "کسی که نامه می‌نویسد", "reason": "از «نامه» و «نویس» (نویسنده) ساخته شده است."}, {"q": "کدام نشانهٔ نگارشی بعد از جملهٔ پرسشی می‌آید؟", "options": ["علامت سؤال (؟)", "ویرگول (،)", "نقطهٔ ویرگول (؛)"], "correct": 0, "answer": "علامت سؤال (؟)", "reason": "جملهٔ پرسشی با علامت سؤال پایان می‌یابد."}, {"q": "کدام جملهٔ درست نوشته شده است؟", "options": ["امروز هوا بارانی است.", "امروز هوا بارانیست.", "امروز هوا بارانی‌است."], "correct": 0, "answer": "امروز هوا بارانی است.", "reason": "فعل «است» جدا نوشته می‌شود."}], "14": [{"q": "شجاعت یعنی:", "options": ["نترسیدن از کار درست و پرهیز از کار بد", "زورگویی کردن", "دیگران را ترساندن"], "correct": 0, "answer": "نترسیدن از کار درست و پرهیز از کار بد", "reason": "درس «شجاعت» نشان می‌دهد که شجاع کسی است که با عقل و درستی رفتار می‌کند."}, {"q": "«ترسناک» از کدام دو بخش ساخته شده است؟", "options": ["ترس + ناک", "تر + سناک", "ترسن + اک"], "correct": 0, "answer": "ترس + ناک", "reason": "«ناک» پسوند شباهت و دارندگی است؛ مانند «خطرناک»."}, {"q": "کار آتش‌نشان چیست؟", "options": ["آتش را خاموش می‌کند و جان مردم را نجات می‌دهد", "آتش درست می‌کند", "نقاشی می‌کند"], "correct": 0, "answer": "آتش را خاموش می‌کند و جان مردم را نجات می‌دهد", "reason": "متن «پسری در آتش» از کار آتش‌نشانی و نجات دادن می‌گوید."}, {"q": "«ترس» در جملهٔ «خنده بر ترس‌ها گام اوّل شجاعت است» یعنی:", "options": ["احساس ناراحتی و هراس", "شادی", "خواب"], "correct": 0, "answer": "احساس ناراحتی و هراس", "reason": "ترس، احساس هراس از خطر یا چیزهای ناشناخته است."}], "15": [{"q": "«کاجستان» یعنی جایی که:", "options": ["پر از کاج است", "پر از کتاب است", "پر از ماشین است"], "correct": 0, "answer": "پر از کاج است", "reason": "«ستان» به معنی جایِ پر از چیزِ پیش از آن است؛ «کاجستان» جای کاج‌هاست."}, {"q": "کدام گل بوی خوش دارد؟", "options": ["یاس", "خار", "علف"], "correct": 0, "answer": "یاس", "reason": "یاس گلی خوش‌بو است. این پاسخ برای سرنخ جدول صفحهٔ ۸۲ است."}, {"q": "پل رنگی در آسمان چه نام دارد؟", "options": ["رنگین‌کمان", "ابر", "باران"], "correct": 0, "answer": "رنگین‌کمان", "reason": "رنگین‌کمان پس از باران دیده می‌شود."}, {"q": "«فرمان» به معنی:", "options": ["دستور", "نقاشی", "شعر"], "correct": 0, "answer": "دستور", "reason": "فرمان یعنی دستور دادن یا دستوری که باید اجرا شود."}], "16": [{"q": "بوعلی سینا چه کسی بود؟", "options": ["پزشک و دانشمند بزرگ ایرانی", "شاعر دربار", "بازرگان"], "correct": 0, "answer": "پزشک و دانشمند بزرگ ایرانی", "reason": "ابن‌سینا (بوعلی) پزشک و دانشمند بزرگ ایرانی است."}, {"q": "کتاب معروف ابن‌سینا در پزشکی چه نام دارد؟", "options": ["قانون", "شاهنامه", "گلستان"], "correct": 0, "answer": "قانون", "reason": "کتاب «قانون در طب» از آثار مشهور ابن‌سینا است."}, {"q": "کدام نشانه پایان جملهٔ پرسشی است؟", "options": ["؟", "!", "،"], "correct": 0, "answer": "؟", "reason": "جملهٔ پرسشی با علامت سؤال تمام می‌شود."}]};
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
  /* پرسش‌های فارسی از درس ۱۳ فارسی (روزی که باران می‌بارید)؛ گزینهٔ درست نخست است. */
  var FARSI_QUIZ = [
    { q: "رهگذر به پدربزرگ امید چه گفت؟", options: ["مغازه زیبایی دارد، ولی چیزی کم دارد", "مغازه بسته است", "قاب‌ها گران‌اند"], correct: 0, reason: "رهگذر گفت: مغازه زیبایی دارد، ولی به نظر او چیزی کم دارد." },
    { q: "به نظر رهگذر، مغازهٔ قاب‌فروشی چه کم داشت؟", options: ["تابلوی خوش‌نویسی", "صندلی کوچک", "دستمال"], correct: 0, reason: "در این داستان، مغازه تابلوی خوش‌نویسی کم داشت. این همان چیزی است که رهگذر دید." },
    { q: "خوش‌نویس کیست؟", options: ["کسی که زیبا و خوش‌خط می‌نویسد", "کسی که داستان می‌نویسد", "کسی که برنامه می‌نویسد"], correct: 0, reason: "خوش‌نویس کسی است که زیبا و خوش‌خط می‌نویسد." },
    { q: "نمایشنامه‌نویس کیست؟", options: ["کسی که متن نمایشنامه را می‌نویسد", "کسی که خوش‌خط می‌نویسد", "کسی که برنامه می‌نویسد"], correct: 0, reason: "نمایشنامه‌نویس کسی است که متن نمایشنامه را می‌نویسد." },
    { q: "در شعر بال در بال پرستوها، سوار سبزپوش نشانهٔ کدام فصل است؟", options: ["بهار", "زمستان", "پاییز"], correct: 0, reason: "در شعر، سوار سبزپوش به بهار اشاره دارد. بعد از او فصل بهاری جاودان، با عطر و گل و شعر می‌آید." }
  ];
  function quizItem(q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    return [q.q, options, '', q.reason || q.answer || ''];
  }
  var s13 = sceneList(d13, 'd13'), s14 = sceneList(d14, 'd14'), s15 = sceneList(d15, 'd15');
  var quiz = [].concat(BANK['13'], BANK['14'], BANK['15']).map(quizItem).concat(FARSI_QUIZ.map(quizItem));
  var data = {
    n: 5, nn: 'c05', chapterId: 'c05', chapterEnd: true, chapterNumber: 5,
    title: 'پایان فصل ۵: راهِ زندگی', pages: '۶۷ تا ۸۲', grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های «روزی که باران می‌بارید»، «شجاعت» و «کاجِستان»، واژه‌ها، جمله‌ها و معنی‌ها را در آزمون مرور کن.',
    scenes: s13.concat(s14, s15), answers: [],
    quiz: quiz,
    chapterInfo: {
      id: 'c05', number: 5, name: 'راهِ زندگی', shortTitle: 'پایان فصل ۵',
      title: 'ایستگاه پایان فصل ۵: راهِ زندگی',
      subtitle: 'این ایستگاه بعد از سه فیلم درس‌های ۱۳ تا ۱۵ است: آزمون مرور و گواهی‌نامهٔ فصل.',
      certQuote: 'در فصل «راهِ زندگی»، شجاعت و دقّت در نوشتن را تمرین کردی؛ آفرین!',
      lessons: [
        { n: 13, id: 'd13', title: d13.title, pages: d13.pages, href: 'negaresh5-d13.html', sceneTotal: s13.length },
        { n: 14, id: 'd14', title: d14.title, pages: d14.pages, href: 'negaresh5-d14.html', sceneTotal: s14.length },
        { n: 15, id: 'd15', title: d15.title, pages: d15.pages, href: 'negaresh5-d15.html', sceneTotal: s15.length }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
