/* Negaresh 5, chapter 6 «علم و عمل» — chapter-end station for lessons 16–17.
   Quiz items are a review bank written from the printed pages and the poem text;
   they are not an official answer key. */
(function () {
  'use strict';
  var d16 = window.NEGARESH_D16, d17 = window.NEGARESH_D17;
  if (!d16 || !d17 || !window.OLOOM) { console.error('Negaresh chapter 6 data: lesson source or OLOOM engine missing'); return; }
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
  var quiz = [["بوعلی سینا چه کسی بود؟", ["پزشک و دانشمند بزرگ ایرانی", "شاعر دربار", "بازرگان"], "", "ابن‌سینا (بوعلی) پزشک و دانشمند بزرگ ایرانی است."], ["کتاب معروف ابن‌سینا در پزشکی چه نام دارد؟", ["قانون", "شاهنامه", "گلستان"], "", "کتاب «قانون در طب» از آثار مشهور ابن‌سینا است."], ["کدام نشانه پایان جملهٔ پرسشی است؟", ["؟", "!", "،"], "", "جملهٔ پرسشی با علامت سؤال تمام می‌شود."], ["این شعر «کار و تلاش» از کیست؟", ["پروین اعتصامی", "فردوسی", "سعدی"], "", "«کار و تلاش» از پروین اعتصامی است."], ["در شعر، سلیمان در راه چه کسی را دید؟", ["مورچه‌ای که پای ملخ را می‌برد", "شاهی", "ماهی"], "", "سلیمان مورچه‌ای را دید که پای ملخی را با خود می‌برد."], ["مورچه با چه چیزی تلاش می‌کرد؟", ["پای ملخ", "گندم", "آب"], "", "مورچه پای ملخ را بار می‌کرد و با زحمت حرکت می‌کرد."], ["از مورچه، برای رسیدن به کامیابی چه درسی می‌گیریم؟", ["بردباری و صبر", "بازی کردن", "خوابیدن"], "", "در شعر آمده: «ز مور آموز رسم بُردباری»."], ["«گه تدبیر، عاقل باش و بینا / ره امروز را مسپار فردا» یعنی:", ["کار امروز را به فردا نسپار", "امروز استراحت کن", "فردا را فراموش کن"], "", "شاعر می‌گوید کار امروز را به فردا نیفکن."]];
  var s16 = sceneList(d16, 'd16'), s17 = sceneList(d17, 'd17');
  var data = {
    n: 6, nn: 'c06', chapterId: 'c06', chapterEnd: true, chapterNumber: 6,
    title: 'پایان فصل ۶: علم و عمل', pages: '۸۳ تا ۹۶', grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های «وقتی بوعلی کودک بود» و «کار و تلاش»، واژه‌ها، ربط‌ها و پیام شعر را در آزمون مرور تمرین کن.',
    scenes: s16.concat(s17), answers: [],
    quiz: quiz,
    chapterInfo: {
      id: 'c06', number: 6, name: 'علم و عمل', shortTitle: 'پایان فصل ۶',
      title: 'ایستگاه پایان فصل ۶: علم و عمل',
      subtitle: 'این ایستگاه بعد از دو فیلم درس‌های ۱۶ و ۱۷ است: بازی‌های کوتاه، آزمون مرور و گواهی‌نامهٔ فصل.',
      certQuote: 'در فصل «علم و عمل»، دانستن و تلاش کردن را با هم تمرین کردی؛ آفرین!',
      lessons: [
        { n: 16, id: 'd16', title: d16.title, pages: d16.pages, href: 'negaresh5-d16.html', sceneTotal: s16.length },
        { n: 17, id: 'd17', title: d17.title, pages: d17.pages, href: 'negaresh5-d17.html', sceneTotal: s17.length }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
