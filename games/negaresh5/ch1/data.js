/* Negaresh 5, chapter 1 — one activity station after lessons d01 and d02.
   The two lesson data files remain the source of the printed activities and
   their sample answers.  This file only combines them for the chapter end;
   it does not create a second per-lesson quiz or certificate. */
(function () {
  'use strict';
  /* ایستگاه: سؤال‌های کم‌ارزش (معنی تک‌واژه‌های ساده، پرسش دربارهٔ خودِ کتاب، و تکرار) حذف شده‌اند. */
  var WEAK = ["برای نوشتن شش واژهٔ مخالف", "در فعالیت‌های بازِ نوشتن", "کدام جفت واژه مخالف است", "کدام جفت واژهٔ مخالف هستند", "با حروف پراکندهٔ", "کدام مجموعه، واژه‌های کامل‌شدهٔ", "کدام گزینه حروف کلمهٔ", "کدام واژه می‌تواند برای حرف", "نمونهٔ چاپی کتاب", "بعد از «پرنده", "در گروه «خدا", "در فعالیت کتاب‌خوانی", "در جملهٔ «حرف‌های خوب", "«خندهٔ گل»", "«برگ برگ»", "«فضل»", "کدام بخش تصویر دریاچه", "کدام واژه یعنی نرم"];
  function dropWeak(list) { return list.filter(function (x) { return !WEAK.some(function (p) { return String(x[0]).indexOf(p) === 0; }); }); }
  var d01 = window.NEGARESH_D01, d02 = window.NEGARESH_D02;
  if (!d01 || !d02 || !window.OLOOM) { console.error('Negaresh chapter data: lesson source or OLOOM engine missing'); return; }

  /* پرسش‌های فارسی (درس ۱ و ۲ فارسی)؛ گزینهٔ درست همیشه نخست است. */
  var FARSI_QUIZ = [
      { q: "در متن، دو راه برای شناخت جهان کدام است؟", options: ["مطالعه در طبیعت و اندیشیدن دربارهٔ چیزهای روزمره", "خواب و استراحت", "فقط خواندن کتاب"], correct: 0, reason: "بند اول متن از دو راه سخن می‌گوید: مطالعه در طبیعت، و تماشای پدیده‌ها همراه با اندیشیدن دربارهٔ آفرینش آن‌ها." },
      { q: "«هر پدیده پرسش‌های تازه‌ای در ذهن ما می‌آفریند» یعنی چه؟", options: ["هر چیز پرسشی برای اندیشیدن و دانستن می‌سازد", "پدیده‌ها همیشه ساکت‌اند", "پرسیدن کار بیهوده است"], correct: 0, reason: "متن می‌گوید: با درنگ و اندیشیدن، هر پدیده پرسش تازه‌ای می‌سازد و ما را به دانستن و تفکر می‌کشاند." },
      { q: "نویسنده جهان را به چه تشبیه کرده است؟", options: ["دفتری که خدای مهربان در آن نگاشته", "کارخانهٔ بزرگ", "شهری پرجنب‌وجوش"], correct: 0, reason: "متن می‌گوید: این جهان دفتری است که خدای مهربان به پاکی و زیبایی در آن نگاشته و می‌نگارد." },
      { q: "کدام جفت واژه مخالف است؟", options: ["زشت و زیبا", "نرم و لطیف", "خوب و خوب"], correct: 0, reason: "زشت و زیبا در برابر هم‌اند. نرم و لطیف هم‌معنا هستند، و خوب و خوب یک واژه است، پس مخالف نیستند." },
      { q: "در جملهٔ «حرف‌های خوب و بد دوستم»، «بد» یعنی؟", options: ["ناپسند و ناخوشایند", "بزرگ و سنگین", "تازه و نو"], correct: 0, reason: "خوب یعنی پسندیده و بد یعنی ناپسند و ناخوشایند. پس «بد» در این جمله یعنی ناپسند." },
      { q: "کدام بخش تصویر دریاچه، کوه، چمنزار و گوزن را درست توصیف می‌کند؟", options: ["دریاچهٔ آبی میان کوه‌های بلند و گوزنی کنار آب", "شهری با برج‌های بلند", "دشتی بدون آب"], correct: 0, reason: "در تصویر، دریاچهٔ آبی میان کوه‌های بلند دیده می‌شود و گوزنی کنار آب ایستاده است. این توصیف با تصویر هماهنگ است." },
      { q: "«خندهٔ گل» یعنی؟", options: ["شکفتن و روییدن گل‌ها", "صدای خنده", "گل‌های پژمرده"], correct: 0, reason: "در شعر، خندهٔ گل یعنی شکفتن و باز شدن گل‌ها. این تصویر زیبا به گل جان می‌بخشد." },
      { q: "«برگ برگ» در بیت به چه معناست؟", options: ["یکی‌یکی", "همه با هم", "سبز و تازه"], correct: 0, reason: "«برگ برگ» یعنی یکی‌یکی و پشت سر هم. شاعر می‌گوید برگ‌ها یکی‌یکی روی زمین می‌افتند." },
      { q: "«فضل» در بیت نخست سعدی یعنی؟", options: ["بخشش و نعمت خدا", "دشمنی", "دانش کتاب"], correct: 0, reason: "فضل یعنی بخشش و نعمت. در درس «فضل خدا»، سعدی از بخشش و نعمت‌های خداوند سخن می‌گوید." },
      { q: "پیراهن نوبهار در شعر به چه چیزی اشاره دارد؟", options: ["سبزه و گل‌های تازه در بهار", "لباس کودکان", "پرده‌ای در خانه"], correct: 0, reason: "پیراهن نوبهار استعاره است. شاعر آن را به سبزه و گل‌های تازهٔ بهار تشبیه کرده است." },
      { q: "زیبایی گل سرخ از چه چیزی پدید می‌آید؟", options: ["همکاری چند بخش", "تنها یک رنگ", "باد تند"], correct: 0, reason: "متن درس می‌گوید زیبایی گل سرخ از همکاری بخش‌های گوناگون آن پدید می‌آید؛ رنگ تنها و باد تند این زیبایی را نمی‌سازند." }
  ];

  function firstPage(pages) { return String(pages || '').split(' تا ')[0]; }
  function sceneList(src, prefix) {
    var out = [{ id: prefix + ':intro', name: src.intro.title, page: firstPage(src.pages) }];
    var byId = {};
    src.activities.forEach(function (a) { byId[a.id] = a; });
    src.scenes.forEach(function (scene) {
      (scene.activities || []).forEach(function (id) {
        var a = byId[id]; if (!a) return;
        [['question', 'پرسش'], ['concept', 'توضیح'], ['answer', 'پاسخ'], ['reason', 'دلیل']].forEach(function (part) {
          out.push({ id: prefix + ':' + id + '-' + part[0], name: a.title + ' — ' + part[1], page: a.page });
        });
      });
    });
    out.push({ id: prefix + ':summary', name: src.summary.title, page: src.pages });
    return out;
  }
  function quizItem(q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    return [q.q, options, '', q.reason || q.answer || ''];
  }

  var d01Scenes = sceneList(d01, 'd01'), d02Scenes = sceneList(d02, 'd02');
  var data = {
    n: 1, nn: 'c01', chapterId: 'c01', chapterEnd: true, chapterNumber: 1,
    title: 'پایان فصل ۱: آفرینش', pages: '۸ تا ۱۶', grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های «تماشاخانه» و «فضلِ خدا»، مهارت‌های املا، واژه‌آموزی، درک متن و نگارش را در بازی‌های کوتاه مرور کن.',
    scenes: d01Scenes.concat(d02Scenes), answers: [],
    quiz: dropWeak(d01.quiz.concat(d02.quiz).map(quizItem).concat(FARSI_QUIZ.map(quizItem))),
    chapterInfo: {
      id: 'c01', number: 1, name: 'آفرینش', shortTitle: 'پایان فصل ۱',
      title: 'ایستگاه پایان فصل ۱: آفرینش',
      subtitle: 'این ایستگاه بعد از دو فیلم درس «تماشاخانه» و «فضلِ خدا» است: هفت بازی کوتاه، آزمون جامع فصل و گواهی‌نامهٔ فصل.',
      certQuote: 'در فصل «آفرینش»، واژه‌ها و جمله‌ها را دقیق‌تر دیدی و آموختی؛ آفرین!',
      lessons: [
        { n: 1, id: 'd01', title: d01.title, pages: d01.pages, href: 'negaresh5-d01.html', sceneTotal: d01Scenes.length },
        { n: 2, id: 'd02', title: d02.title, pages: d02.pages, href: 'negaresh5-d02.html', sceneTotal: d02Scenes.length }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
