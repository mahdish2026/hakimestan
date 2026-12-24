/* Negaresh 5, chapter 3 «ایرانِ من» — chapter-end station for lessons 6–8.
   Quiz items are a review bank written from the printed pages; they are not an
   official answer key.  Lesson pages stay film-only. */
(function () {
  'use strict';
  /* ایستگاه: سؤال‌های کم‌ارزش (معنی تک‌واژه‌های ساده، پرسش دربارهٔ خودِ کتاب، و تکرار) حذف شده‌اند. */
  var WEAK = ["«سازنده", "«جاودان»", "«گردن‌آویز»", "«مهمان‌نوازی»", "«فداکاری»", "«میهن»", "جشن نوروز", "شعر اسدالله شعبانی"];
  function dropWeak(list) { return list.filter(function (x) { return !WEAK.some(function (p) { return String(x[0]).indexOf(p) === 0; }); }); }
  var L = [window.NEGARESH_D06, window.NEGARESH_D07, window.NEGARESH_D08];
  if (L.some(function (d) { return !d; }) || !window.OLOOM) { console.error('Negaresh chapter 3 data: lesson source or OLOOM engine missing'); return; }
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
  /* پرسش‌های فارسی از درس ۶ و ۸ فارسی (سرود ملی، دفاع از میهن)؛ گزینهٔ درست نخست است. */
  var FARSI_QUIZ = [
    { q: "آریوبرزن سپاهش را برای بستن راه کجا برد؟", options: ["بلندترین نقطهٔ کوه", "کنار دریا", "میان شهر"], correct: 0, reason: "آریوبرزن سپاه خود را به بلندترین نقطهٔ کوه برد تا راه تنگ میان کوه‌ها را ببندد." },
    { q: "آریوبرزن برای دفع حملهٔ نخست چه فرمانی داد؟", options: ["سنگ‌های بزرگ را از بالای کوه به پایین بغلتانند", "پرچم را پایین بیاورند", "پنهان شوند و خاموش بمانند"], correct: 0, reason: "آریوبرزن فرمان داد سنگ‌های بزرگ را از بالای کوه بغلتانند، و حملهٔ نخست سپاه اسکندر عقب رانده شد." },
    { q: "در داستان قهرمان ورزشگاه، قهرمان بعد از پخش سرود ملی چه کرد؟", options: ["دست‌هایش را بالا برد و به مردم پاسخ داد", "از ورزشگاه بیرون رفت", "گردن‌آویزش را فروخت"], correct: 0, reason: "قهرمان دست‌های خود را بالا برد و به احساسات مردم پاسخ داد. گردن‌آویز طلا بر سینه‌اش می‌درخشید." },
    { q: "مفهوم حکایت «وطن‌دوستی» کدام است؟", options: ["میهن‌دوستی، نشانهٔ ایمان است", "بازی با جوجه‌ها", "خرید خانه"], correct: 0, reason: "مرغ با پاسداری از لانه و جوجه‌هایش، مهر به خانه و میهن را یادآوری می‌کند. پس پاسخ، میهن‌دوستی است." },
    { q: "شعر اسدالله شعبانی زبان چه کسی را تصویر می‌کند؟", options: ["آریوبرزن", "اسکندر", "فردوسی"], correct: 0, reason: "شعر اسدالله شعبانی زبان آریوبرزن را تصویر می‌کند: من، آریوبرزن، فرزند ایرانم، در آخرین سنگر." }
  ];
  function quizItem(q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    return [q.q, options, '', q.reason || q.answer || ''];
  }
  var BANK = [{"q": "«سازنده + ی» می‌شود:", "options": ["سازندگی", "سازندهی", "سازنیگی"], "correct": 0, "reason": "صفحهٔ ۳۴ (فعالیت ۱): سازنده + ی = سازندگی."}, {"q": "«جاودان» یعنی:", "options": ["همیشگی و ماندگار", "کوچک", "تاریک"], "correct": 0, "reason": "واژه‌های درس ششم (صفحهٔ ۳۴–۳۵): جاودان یعنی همیشه ماندگار."}, {"q": "نشانه‌های «اما، ولی، و» برای چیست؟", "options": ["ربط دادن جمله‌ها", "پرسیدن", "تعجب کردن"], "correct": 0, "reason": "صفحه‌های ۳۶–۳۷ (فعالیت ۳): این نشانه‌ها جمله‌ها را به هم وصل می‌کنند."}, {"q": "«گردن‌آویز» یعنی:", "options": ["زیور آویخته به گردن", "کلاه", "کفش"], "correct": 0, "reason": "گردن‌آویز زیوری است که به گردن می‌آویزند."}, {"q": "درس آزاد برای نوشتن دربارهٔ چیست؟", "options": ["موضوعی از فرهنگ محل خودت", "ریاضی", "ورزش"], "correct": 0, "reason": "در درس آزاد، از فرهنگ محل خودت می‌نویسی."}, {"q": "برای نوشتن دربارهٔ فرهنگ محل بهتر است:", "options": ["از تجربه و شاهد استفاده کنی", "فقط یک جمله بنویسی", "چیزی ننویسی"], "correct": 0, "reason": "تجربه و شاهد نوشته را زنده‌تر می‌کند."}, {"q": "«مهمان‌نوازی» یعنی:", "options": ["پذیرایی گرم از مهمان", "نوشتن نامه", "ورزش"], "correct": 0, "reason": "مهمان‌نوازی پذیرایی گرم از مهمان است."}, {"q": "جشن نوروز در کدام فصل است؟", "options": ["بهار", "زمستان", "تابستان"], "correct": 0, "reason": "نوروز آغاز بهار است."}, {"q": "«فداکاری» یعنی:", "options": ["گذشت از جان یا آسایش برای دیگران", "خوابیدن", "خرید کردن"], "correct": 0, "reason": "فداکاری یعنی از خود گذشتن برای دیگران."}, {"q": "در شرح حال یک قهرمان، بهتر است چه بنویسی؟", "options": ["زندگی، کارها و پیام او", "فقط نامش", "هیچ‌چیز"], "correct": 0, "reason": "شرح حال زندگی و کارهای یک شخص را می‌گوید."}, {"q": "«میهن» یعنی:", "options": ["سرزمین و وطن", "دریا", "کوه"], "correct": 0, "reason": "میهن یعنی وطن."}, {"q": "پیام یک داستان یعنی:", "options": ["نتیجه و درسی که از داستان می‌گیریم", "نام نویسنده", "شماره صفحه"], "correct": 0, "reason": "پیام داستان همان درس آن است."}];
  var scenes = [];
  L.forEach(function (d) { scenes = scenes.concat(sceneList(d, 'd' + String(d.n).padStart(2, '0'))); });
  var data = {
    n: 3, nn: 'c03', chapterId: 'c03', chapterEnd: true, chapterNumber: 3,
    title: "پایان فصل ۳: ایرانِ من", pages: "۳۳ تا ۴۶", grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های این فصل، مرور واژه‌ها، جمله‌ها و نگارش را در آزمون و بازی تمرین کن.',
    scenes: scenes, answers: [],
    quiz: dropWeak(BANK.map(quizItem).concat(FARSI_QUIZ.map(quizItem))),
    chapterInfo: {
      id: 'c03', number: 3, name: "ایرانِ من", shortTitle: 'پایان فصل 3',
      title: 'ایستگاه ' + "پایان فصل ۳: ایرانِ من",
      subtitle: 'این ایستگاه بعد از فیلم‌های درس‌های 6 تا 8 است: بازی‌های کوتاه، آزمون مرور و گواهی‌نامهٔ فصل.',
      certQuote: "در فصل «ایرانِ من»، با سرود، فرهنگ و دفاع از میهن آشنا شدی؛ آفرین!",
      lessons: [
        { n: 6, id: 'd06', title: "سرود ملّی", pages: "۳۴ تا ۳۷", href: 'negaresh5-d06.html', sceneTotal: 3 },
        { n: 7, id: 'd07', title: "درس آزاد: فرهنگ بومی ۱", pages: "۳۸ و ۳۹", href: 'negaresh5-d07.html', sceneTotal: 1 },
        { n: 8, id: 'd08', title: "دفاع از میهن", pages: "۴۰ تا ۴۶", href: 'negaresh5-d08.html', sceneTotal: 3 }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
