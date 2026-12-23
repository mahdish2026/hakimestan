/* Negaresh 5, chapter 2 «دانایی و هوشیاری» — chapter-end station for lessons 3–5.
   Quiz items are a review bank written from the printed pages; they are not an
   official answer key.  Lesson pages stay film-only. */
(function () {
  'use strict';
  var L = [window.NEGARESH_D03, window.NEGARESH_D04, window.NEGARESH_D05];
  if (L.some(function (d) { return !d; }) || !window.OLOOM) { console.error('Negaresh chapter 2 data: lesson source or OLOOM engine missing'); return; }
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
  /* پرسش‌های فارسی از درس‌های ۳ و ۴ فارسی (رازی، شعر فردوسی، دانهٔ پنهان)؛ گزینهٔ درست نخست است. */
  var FARSI_QUIZ = [
    { q: "رازی برای انتخاب محل بیمارستان چه کرد؟", options: ["گوشت‌ها را در چند نقطه آویخت و روزها دید", "بیمارستان را نزدیک خانهٔ طبیب ساخت", "کتاب‌ها را به شهر دیگری برد"], correct: 0, reason: "رازی گوشت‌ها را در چند نقطه آویخت و در چند روز تغییرشان را دید. محل بیمارستان با گوشت سالم‌مانده انتخاب شد، نه نزدیکی خانهٔ طبیب." },
    { q: "در داستان رازی، کدام ویژگی او دیده می‌شود؟", options: ["کنجکاو و پیگیر", "بی‌حوصله", "بی‌اعتنا به دانش"], correct: 0, reason: "متن می‌گوید: تا چیزی را نمی‌فهمید، به سادگی از آن نمی‌گذشت. این یعنی رازی کنجکاو و پیگیر بود." },
    { q: "در شعر فردوسی، «رهنما» یعنی؟", options: ["راهنما", "جوان", "خانه"], correct: 0, reason: "رهنما یعنی راهنما. در شعر، خرد راهنمای انسان است." },
    { q: "«برنا» در شعر فردوسی یعنی؟", options: ["جوان", "پیر", "شادمان"], correct: 0, reason: "برنا یعنی جوان. شاعر می‌گوید دانش دل پیر را جوان می‌کند." },
    { q: "در مثال دانهٔ پنهان، دانه کی پرورده می‌شود؟", options: ["وقتی سر از خاک بیرون می‌آورد", "وقتی در خاک پنهان است", "وقتی در آب است"], correct: 0, reason: "تا دانه در خاک پنهان است کسی آن را نمی‌پرورد. وقتی سر از خاک بیرون آورد، پرورده می‌شود." },
    { q: "بازرگان برای ماندگاری هنر و فضیلت چه مثالی آورد؟", options: ["فروغ آتش که هرچه برای خاموشی‌اش تلاش کنند، باز شعله‌ور می‌شود", "رودی که خشک می‌شود", "کوهی بی‌برف"], correct: 0, reason: "بازرگان ماندگاری هنر و فضیلت را به فروغ آتش مانند کرد؛ آتشی که با تلاش برای خاموش کردنش، دوباره شعله‌ور می‌شود." },
    { q: "در درس «ثروتِ پایدار»، منظور از ثروت چیست؟", options: ["عقل، دانش، هنر و فضیلت", "فقط دارایی پولی", "نام بزرگ در میان مردم"], correct: 0, reason: "منظور از ثروت فقط دارایی پولی نیست. عقل، دانش، هنر و فضیلت هم سرمایه‌های ارزشمند انسان‌اند." }
  ];
  function quizItem(q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    return [q.q, options, '', q.reason || q.answer || ''];
  }
  var BANK = [{"q": "«خوش‌حال» از کدام واژه‌ها ساخته شده است؟", "options": ["خوش + حال", "خوشه + حال", "خو + شحال"], "correct": 0, "reason": "پاسخ نمونه (پیشنهادی) برای ساختن واژه، صفحهٔ ۱۹ (فعالیت ۲): خوش + حال = خوشحال."}, {"q": "«کفشگر» یعنی:", "options": ["کسی که کفش می‌سازد یا می‌فروشد", "کسی که کفش می‌پوشد", "کسی که کفش می‌شوید"], "correct": 0, "reason": "نمونهٔ چاپی صفحهٔ ۱۹ (فعالیت ۳): کفش + گر = کفشگر."}, {"q": "برای نوشتن خاطره، کدام موارد را بنویسیم؟", "options": ["زمان، مکان و شخصیت‌های خاطره", "فقط یک جمله", "هیچ‌کدام"], "correct": 0, "reason": "صفحهٔ ۲۲ کتاب: در نوشتن خاطره، زمان خاطره، مکانی که در آن رخ داده، و شخصیت‌های حاضر در آن مشخص می‌شوند."}, {"q": "«خوش‌خط» یعنی:", "options": ["خط زیبا و خوانا", "خطی که با خودکار کشیده شده", "نوشتن بدون خط"], "correct": 0, "reason": "خوش‌خط نوشتن یعنی زیبا و خوانا نوشتن."}, {"q": "«فضیلت» یعنی:", "options": ["خصلت و ارزش خوب", "ورزش", "خوراک"], "correct": 0, "reason": "فضیلت یعنی ارزش و خصلت نیکو."}, {"q": "در جملهٔ «علی نیز تکلیفش را نوشت»، «نیز» یعنی:", "options": ["همچنین", "ولی", "اما"], "correct": 0, "reason": "«نیز» و «هم» جمله‌ها را به هم ربط می‌دهند و یعنی همچنین."}, {"q": "مفهوم حکایت «علم و عمل» چیست؟", "options": ["علم بی‌عمل سودی ندارد", "ثروت بهتر از علم است", "خوردن بسیار خوب است"], "correct": 0, "reason": "صفحهٔ ۲۶ (فعالیت ۴): علم اگر به عمل نرسد، نادانی است."}, {"q": "«مهرگان» نام کدام فصل است؟", "options": ["پاییز", "زمستان", "بهار"], "correct": 0, "reason": "صفحهٔ ۲۷ (فعالیت ۱): مهرگان جشن پاییزی است."}, {"q": "«کاهلی» یعنی:", "options": ["تنبلی", "شادی", "خشم"], "correct": 0, "reason": "صفحهٔ ۲۷ (فعالیت ۱): کاهلی یعنی کم‌کاری و تنبلی."}, {"q": "نشانهٔ پایان جملهٔ خبری کدام است؟", "options": ["نقطه (.)", "ویرگول (،)", "علامت سؤال (؟)"], "correct": 0, "reason": "جملهٔ خبری با نقطه پایان می‌یابد."}, {"q": "در جملهٔ پرسشی، کدام نشانه به کار می‌رود؟", "options": ["علامت سؤال (؟)", "نقطه (.)", "ویرگول (،)"], "correct": 0, "reason": "جملهٔ پرسشی با علامت سؤال پایان می‌یابد."}, {"q": "«گفت‌وگو» یعنی:", "options": ["صحبت کردن دو یا چند نفر با هم", "خوابیدن", "دویدن"], "correct": 0, "reason": "گفت‌وگو یعنی سخن گفتن با یکدیگر."}];
  var scenes = [];
  L.forEach(function (d) { scenes = scenes.concat(sceneList(d, 'd' + String(d.n).padStart(2, '0'))); });
  var data = {
    n: 2, nn: 'c02', chapterId: 'c02', chapterEnd: true, chapterNumber: 2,
    title: "پایان فصل ۲: دانایی و هوشیاری", pages: "۱۷ تا ۳۲", grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های این فصل، مرور واژه‌ها، جمله‌ها و نگارش را در آزمون و بازی تمرین کن.',
    scenes: scenes, answers: [],
    quiz: BANK.map(quizItem).concat(FARSI_QUIZ.map(quizItem)),
    chapterInfo: {
      id: 'c02', number: 2, name: "دانایی و هوشیاری", shortTitle: 'پایان فصل 2',
      title: 'ایستگاه ' + "پایان فصل ۲: دانایی و هوشیاری",
      subtitle: 'این ایستگاه بعد از فیلم‌های درس‌های 3 تا 5 است: بازی‌های کوتاه، آزمون مرور و گواهی‌نامهٔ فصل.',
      certQuote: "در فصل «دانایی و هوشیاری»، خوب خواندن و خوب نوشتن را تمرین کردی؛ آفرین!",
      lessons: [
        { n: 3, id: 'd03', title: "رازی و ساخت بیمارستان", pages: "۱۸ تا ۲۲", href: 'negaresh5-d03.html', sceneTotal: 3 },
        { n: 4, id: 'd04', title: "بازرگان و پسران", pages: "۲۳ تا ۲۶", href: 'negaresh5-d04.html', sceneTotal: 4 },
        { n: 5, id: 'd05', title: "چنار و کدوبُن", pages: "۲۷ تا ۳۰", href: 'negaresh5-d05.html', sceneTotal: 4 }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
