/* hakim-family.js — هستهٔ مشترک «مرور هوشمند و چالش روزانه» (morur.html) و «گزارش خانواده» (gozaresh-khanevadeh.html)
   همه‌چیز فقط از localStorage همین دستگاه خوانده می‌شود:
   • hakim_local_progress_v1  جلسه‌های پایان‌یافته (Hakim Core)
   • hakim_review_v1          بانک پاسخ‌های نادرست برای مرور (Hakim Core.saveAnswer)
   • hakim_daily_v1           چالش روزانه، مهرهای پاسپورت و رکورد روزهای پیاپی
   فهرست بازی‌ها همان فهرست گذرنامهٔ قهرمان (masir-yadgiri.html) است؛ دوازده درس مدرسهٔ علوم (oloom5-dNN)
   هم با lesson: n در آن هستند و پیشرفتشان از hakim.oloom5.v1 ← lessons[n] خوانده می‌شود؛ فیلم‌های حل تمرین ریاضی
   با film: '<id>' (hakim.mathfilm.v1 ← [id]) و برنامه‌های تمرین ریاضی با program: NN (hakim.riazi5.v1). */
(function (global) {
  'use strict';
  var GAMES = [
    { id: 'math-adad', title: 'عددستان (عددنویسی و معرفی میلیارد)', cat: 'ریاضی پنجم', icon: '🔢', href: 'games/math-adad.html', keys: ['hakim.adad.v1'] },
    { id: 'math-learning-1', title: 'تقسیم چکشی (تقسیم و بخش‌پذیری)', cat: 'ریاضی پنجم', icon: '➗', href: 'games/math-learning-1.html', keys: ['tagsim-game-v1'] },
    { id: 'math-time-mission', title: 'مأموریت زمان (ثانیه و ساعت)', cat: 'ریاضی پنجم', icon: '⏱️', href: 'games/math-time-mission.html', keys: ['mission-time-entry-progress-v1'] },
    { id: 'math-olgoha', title: 'الگوستان (الگوهای عددی و هندسی)', cat: 'ریاضی پنجم', icon: '🔷', href: 'games/math-olgoha.html', keys: ['hakimestan_olgo_v1'] },
    { id: 'math-fasl2', title: 'کسرستان (فصل دوم ریاضی)', cat: 'ریاضی پنجم', icon: '🍕', href: 'games/math-fasl2.html', prefix: 'hakim_fasl2_' },
    { id: 'math-nesbat', title: 'نسبتستان (نسبت، تناسب و درصد)', cat: 'ریاضی پنجم', icon: '⚖️', href: 'games/math-nesbat.html', keys: ['hakimestan_nesbat_v2', 'hakimestan_nesbat_v1'] },
    { id: 'math-film-darsad', title: 'فیلم حل تمرین ریاضی: درصد (صفحه‌های ۹۳ تا ۹۷)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-darsad.html', keys: ['hakim.mathfilm.v1'], film: 'darsad' },
    { id: 'math-film-morur3', title: 'فیلم حل تمرین ریاضی: مرور فصل ۳ (صفحه‌های ۹۸ تا ۱۰۱)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur3.html', keys: ['hakim.mathfilm.v1'], film: 'morur3' },
    { id: 'math-film-taqaron', title: 'فیلم حل تمرین ریاضی: تقارن محوری (صفحه‌های ۱۰۳ تا ۱۰۹)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-taqaron.html', keys: ['hakim.mathfilm.v1'], film: 'taqaron' },
    { id: 'math-film-markazi', title: 'فیلم حل تمرین ریاضی: تقارن مرکزی (صفحه‌های ۱۱۰ تا ۱۱۲)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-markazi.html', keys: ['hakim.mathfilm.v1'], film: 'markazi' },
    { id: 'math-film-zavieh', title: 'فیلم حل تمرین ریاضی: زاویه و نیمساز (صفحه‌های ۱۱۳ تا ۱۱۷)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-zavieh.html', keys: ['hakim.mathfilm.v1'], film: 'zavieh' },
    { id: 'math-film-chandzeli', title: 'فیلم حل تمرین ریاضی: چندضلعی‌ها و مجموع زاویه‌های آنها (صفحه‌های ۱۱۸ تا ۱۲۳)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-chandzeli.html', keys: ['hakim.mathfilm.v1'], film: 'chandzeli' },
    { id: 'math-film-morur4', title: 'فیلم حل تمرین ریاضی: مرور فصل ۴ (صفحه‌های ۱۲۴ تا ۱۲۸)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur4.html', keys: ['hakim.mathfilm.v1'], film: 'morur4' },
    { id: 'math-film-ashari', title: 'فیلم حل تمرین ریاضی: عددهای اعشاری (صفحه‌های ۱۳۰ تا ۱۳۸)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-ashari.html', keys: ['hakim.mathfilm.v1'], film: 'ashari' },
    { id: 'math-film-jamashari', title: 'فیلم حل تمرین ریاضی: جمع عددهای اعشاری (صفحه‌های ۱۳۹ تا ۱۴۲)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-jamashari.html', keys: ['hakim.mathfilm.v1'], film: 'jamashari' },
    { id: 'math-film-tafriq', title: 'فیلم حل تمرین ریاضی: تفریق عددهای اعشاری (صفحه‌های ۱۴۳ تا ۱۴۶)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-tafriq.html', keys: ['hakim.mathfilm.v1'], film: 'tafriq' },
    { id: 'math-film-zarbashari', title: 'فیلم حل تمرین ریاضی: ضرب عددهای اعشاری (صفحه‌های ۱۴۷ تا ۱۵۲)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-zarbashari.html', keys: ['hakim.mathfilm.v1'], film: 'zarbashari' },
    { id: 'math-film-morur5', title: 'فیلم حل تمرین ریاضی: مرور فصل ۵ (صفحه‌های ۱۵۳ تا ۱۵۵)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur5.html', keys: ['hakim.mathfilm.v1'], film: 'morur5' },
    { id: 'math-film-reading156', title: 'فیلم فرهنگ خواندن ریاضی: تقسیم شصت‌تایی و ده‌دهی (صفحهٔ ۱۵۶)', cat: 'ریاضی پنجم', icon: '📖', href: 'games/math-film-reading156.html', keys: ['hakim.mathfilm.v1'], film: 'reading156' },
    { id: 'math-film-lozi', title: 'فیلم حل تمرین ریاضی: مساحت لوزی و ذوزنقه (صفحه‌های ۱۵۸ تا ۱۶۴)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-lozi.html', keys: ['hakim.mathfilm.v1'], film: 'lozi' },
    { id: 'math-film-mohit', title: 'فیلم حل تمرین ریاضی: محیط دایره (صفحه‌های ۱۶۵ تا ۱۶۹)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-mohit.html', keys: ['hakim.mathfilm.v1'], film: 'mohit' },
    { id: 'math-film-hajm', title: 'فیلم حل تمرین ریاضی: حجم (صفحه‌های ۱۷۰ تا ۱۷۶)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-hajm.html', keys: ['hakim.mathfilm.v1'], film: 'hajm' },
    { id: 'math-film-ganjayesh', title: 'فیلم حل تمرین ریاضی: گنجایش (صفحه‌های ۱۷۷ تا ۱۸۱)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-ganjayesh.html', keys: ['hakim.mathfilm.v1'], film: 'ganjayesh' },
    { id: 'math-film-morur6', title: 'فیلم حل تمرین ریاضی: مرور فصل ۶ (صفحه‌های ۱۸۲ تا ۱۸۴)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur6.html', keys: ['hakim.mathfilm.v1'], film: 'morur6' },
    { id: 'math-film-p185-forest', title: 'پاسخ نمونهٔ فیلمیِ غیرانحصاری: حفظ جنگل‌ها (صفحهٔ ۱۸۵)', cat: 'ریاضی پنجم', icon: '🌳', href: 'games/math-film-p185-forest.html', keys: ['hakim.mathfilm.v1'], film: 'p185-forest' },
    { id: 'math-film-dadasara', title: 'فیلم حل تمرین ریاضی: جمع‌آوری و نمایش داده‌ها (صفحه‌های ۱۸۶ تا ۱۹۲)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-dadasara.html', keys: ['hakim.mathfilm.v1'], film: 'dadasara' },
    { id: 'math-film-miangin', title: 'فیلم حل تمرین ریاضی: میانگین (صفحه‌های ۱۹۳ تا ۱۹۶)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-miangin.html', keys: ['hakim.mathfilm.v1'], film: 'miangin' },
    { id: 'math-film-ehtemal', title: 'فیلم حل تمرین ریاضی: احتمال (صفحه‌های ۱۹۷ تا ۲۰۲)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-ehtemal.html', keys: ['hakim.mathfilm.v1'], film: 'ehtemal' },
    { id: 'math-film-morur7', title: 'فیلم حل تمرین ریاضی: مرور فصل ۷ (صفحه‌های ۲۰۳ تا ۲۰۷)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur7.html', keys: ['hakim.mathfilm.v1'], film: 'morur7' },
    { id: 'math-film-yadavari', title: 'فیلم حل تمرین ریاضی: یادآوری عددنویسی و محاسبات عددی (صفحه‌های ۱۲ تا ۱۷)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-yadavari.html', keys: ['hakim.mathfilm.v1'], film: 'yadavari' },
    { id: 'math-film-miliard', title: 'فیلم حل تمرین ریاضی: معرفی میلیارد (صفحه‌های ۱۸ تا ۲۴)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-miliard.html', keys: ['hakim.mathfilm.v1'], film: 'miliard' },
    { id: 'math-film-morakab', title: 'فیلم ریاضی: عددهای مرکب: صفحه‌های ۲۵ و ۲۶', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morakab.html', keys: ['hakim.mathfilm.v1'], film: 'morakab' },
    { id: 'math-film-morakab27', title: 'فیلم ریاضی: عددهای مرکب: صفحهٔ ۲۷', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morakab27.html', keys: ['hakim.mathfilm.v1'], film: 'morakab27' },
    { id: 'math-film-morakab28', title: 'فیلم ریاضی: عددهای مرکب: صفحهٔ ۲۸', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morakab28.html', keys: ['hakim.mathfilm.v1'], film: 'morakab28' },
    { id: 'math-film-morakab29', title: 'فیلم ریاضی: عددهای مرکب: صفحهٔ ۲۹', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morakab29.html', keys: ['hakim.mathfilm.v1'], film: 'morakab29' },
    { id: 'math-film-olgo30', title: 'فیلم ریاضی: الگوها: صفحه‌های ۳۰ و ۳۱', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-olgo30.html', keys: ['hakim.mathfilm.v1'], film: 'olgo30' },
    { id: 'math-film-olgo32', title: 'فیلم ریاضی: الگوها: صفحه‌های ۳۲ تا ۳۴', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-olgo32.html', keys: ['hakim.mathfilm.v1'], film: 'olgo32' },
    { id: 'math-film-olgo34', title: 'فیلم ریاضی: الگوها و مرور: صفحه‌های ۳۴ و ۳۵', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-olgo34.html', keys: ['hakim.mathfilm.v1'], film: 'olgo34' },
    { id: 'math-film-morur135', title: 'فیلم ریاضی: مرور فصل: صفحه‌های ۳۵ و ۳۶', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur135.html', keys: ['hakim.mathfilm.v1'], film: 'morur135' },
    { id: 'math-film-morur137', title: 'فیلم ریاضی: مرور فصل: صفحهٔ ۳۷', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur137.html', keys: ['hakim.mathfilm.v1'], film: 'morur137' },
    { id: 'math-film-reading38', title: 'فیلم فرهنگ خواندن ریاضی: خیام و اندازه‌گیری زمان (صفحهٔ ۳۸)', cat: 'ریاضی پنجم', icon: '📖', href: 'games/math-film-reading38.html', keys: ['hakim.mathfilm.v1'], film: 'reading38' },
    { id: 'math-film-kasr40', title: 'فیلم حل تمرین ریاضی: کسرهای بزرگ‌تر از واحد (صفحه‌های ۴۰ تا ۴۵)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-kasr40.html', keys: ['hakim.mathfilm.v1'], film: 'kasr40' },
    { id: 'math-film-markab', title: 'فیلم حل تمرین ریاضی: جمع و تفریق عددهای مخلوط (صفحه‌های ۴۶ تا ۵۰)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-markab.html', keys: ['hakim.mathfilm.v1'], film: 'markab' },
    { id: 'math-film-jam51', title: 'فیلم حل تمرین ریاضی: جمع و تفریق عددهای مخلوط — ادامه (صفحه‌های ۵۱ و ۵۲)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-jam51.html', keys: ['hakim.mathfilm.v1'], film: 'jam51' },
    { id: 'math-film-zarb53', title: 'فیلم حل تمرین ریاضی: ضرب کسرها (صفحه‌های ۵۳ تا ۵۸)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-zarb53.html', keys: ['hakim.mathfilm.v1'], film: 'zarb53' },
    { id: 'math-film-taqsim59', title: 'فیلم حل تمرین ریاضی: تقسیم کسرها (صفحه‌های ۵۹ تا ۶۵)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-taqsim59.html', keys: ['hakim.mathfilm.v1'], film: 'taqsim59' },
    { id: 'math-film-makhlut66', title: 'فیلم حل تمرین ریاضی: ضرب عددهای مخلوط و ساده‌کردن کسرها (صفحه‌های ۶۶ تا ۷۱)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-makhlut66.html', keys: ['hakim.mathfilm.v1'], film: 'makhlut66' },
    { id: 'math-film-morur2', title: 'فیلم حل تمرین ریاضی: مرور فصل ۲، کسرها (صفحه‌های ۷۲ تا ۷۶)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-morur2.html', keys: ['hakim.mathfilm.v1'], film: 'morur2' },
    { id: 'math-film-nesbat78', title: 'فیلم حل تمرین ریاضی: نسبت، فعالیت‌های آغاز فصل (صفحه‌های ۷۸ و ۷۹)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-nesbat78.html', keys: ['hakim.mathfilm.v1'], film: 'nesbat78' },
    { id: 'math-film-nesbat80', title: 'فیلم حل تمرین ریاضی: نسبت، کار در کلاس و تمرین (صفحه‌های ۸۰ و ۸۱)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-nesbat80.html', keys: ['hakim.mathfilm.v1'], film: 'nesbat80' },
    { id: 'math-film-nesbat82', title: 'فیلم حل تمرین ریاضی: نسبت و نسبت‌های مساوی (صفحه‌های ۸۲ و ۸۳)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-nesbat82.html', keys: ['hakim.mathfilm.v1'], film: 'nesbat82' },
    { id: 'math-film-nesbat84', title: 'فیلم حل تمرین ریاضی: نسبت‌های مساوی (صفحه‌های ۸۴ و ۸۵)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-nesbat84.html', keys: ['hakim.mathfilm.v1'], film: 'nesbat84' },
    { id: 'math-film-tarkib95', title: 'فیلم حل تمرین ریاضی: درصدها، جلسهٔ دوم (صفحه‌های ۹۵ و ۹۶)', cat: 'ریاضی پنجم', icon: '🎬', href: 'games/math-film-tarkib95.html', keys: ['hakim.mathfilm.v1'], film: 'tarkib95' },
    { id: 'math-film-reading102', title: 'فیلم فرهنگ خواندن ریاضی: نسبت طلایی (صفحهٔ ۱۰۲)', cat: 'ریاضی پنجم', icon: '📖', href: 'games/math-film-reading102.html', keys: ['hakim.mathfilm.v1'], film: 'reading102' },
    { id: 'math-ch1-end', title: 'ایستگاه پایان فصل ۱ ریاضی: عددنویسی و الگوها (ص ۱۲ تا ۳۷)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch1-end.html', keys: ['hakim.mathch.v1'], program: 'ch1' },
    { id: 'math-ch2-end', title: 'ایستگاه پایان فصل ۲ ریاضی: کسر (ص ۴۰ تا ۷۶)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch2-end.html', keys: ['hakim.mathch.v1'], program: 'ch2' },
    { id: 'math-ch3-end', title: 'ایستگاه پایان فصل ۳ ریاضی: نسبت، تناسب و درصد (ص ۸۶ تا ۱۰۱)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch3-end.html', keys: ['hakim.mathch.v1'], program: 'ch3' },
    { id: 'math-ch4-end', title: 'ایستگاه پایان فصل ۴ ریاضی: تقارن و چندضلعی‌ها (ص ۱۰۳ تا ۱۲۸)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch4-end.html', keys: ['hakim.mathch.v1'], program: 'ch4' },
    { id: 'math-ch5-end', title: 'ایستگاه پایان فصل ۵ ریاضی: عددهای اعشاری (ص ۱۳۰ تا ۱۵۵)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch5-end.html', keys: ['hakim.mathch.v1'], program: 'ch5' },
    { id: 'math-ch6-end', title: 'ایستگاه پایان فصل ۶ ریاضی: اندازه‌گیری (ص ۱۵۸ تا ۱۸۴)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch6-end.html', keys: ['hakim.mathch.v1'], program: 'ch6' },
    { id: 'math-ch7-end', title: 'ایستگاه پایان فصل ۷ ریاضی: آمار و احتمال (ص ۱۸۶ تا ۲۰۷)', cat: 'ریاضی پنجم', icon: '🏆', href: 'games/math-ch7-end.html', keys: ['hakim.mathch.v1'], program: 'ch7' },
    { id: 'riazi5-p86', title: 'فیلم ریاضی: نسبت‌های مساوی (صفحه‌های ۸۶ و ۸۷)', cat: 'ریاضی پنجم', icon: '➗', href: 'games/riazi5-p86.html', keys: ['hakim.riazi5.v1'], program: 86 },
    { id: 'riazi5-p88', title: 'فیلم ریاضی: تناسب (صفحه‌های ۸۸ تا ۹۰)', cat: 'ریاضی پنجم', icon: '🥛', href: 'games/riazi5-p88.html', keys: ['hakim.riazi5.v1'], program: 88 },
    { id: 'riazi5-p90', title: 'فیلم ریاضی: تناسب (صفحه‌های ۹۰ تا ۹۲)', cat: 'ریاضی پنجم', icon: '🧩', href: 'games/riazi5-p90.html', keys: ['hakim.riazi5.v1'], program: 90 },
    { id: 'math-geometry', title: 'نقشستان (تقارن و چندضلعی‌ها)', cat: 'ریاضی پنجم', icon: '📐', href: 'games/math-geometry.html', prefix: 'hakim.geometry.v1.' },
    { id: 'math-decimals', title: 'ممیزستان (عددهای اعشاری)', cat: 'ریاضی پنجم', icon: '🔢', href: 'games/math-decimals.html', prefix: 'hakim.decimals.v1.' },
    { id: 'math-measurement', title: 'پیمانه‌ستان (مساحت، حجم و گنجایش)', cat: 'ریاضی پنجم', icon: '📏', href: 'games/math-measurement.html', keys: ['hakim.measurement.v1'] },
    { id: 'math-stats', title: 'آمارستان (نمودار، میانگین و احتمال)', cat: 'ریاضی پنجم', icon: '📊', href: 'games/math-stats.html', keys: ['hakim.stats.v1'] },
    { id: 'farsi5-vocab', title: 'واژه‌ستان فارسی پنجم', cat: 'فارسی و نگارش', icon: '📖', href: 'games/farsi5-vocab.html', keys: ['hk_farsi5_student_state_v1'] },
    { id: 'farsi5-hamava', title: 'هم‌آواستان (هم‌آواها و درست‌نویسی)', cat: 'فارسی و نگارش', icon: '🖋️', href: 'games/farsi5-hamava.html', keys: ['hakim.hamava.v1'] },
    { id: 'negaresh5-dastan', title: 'داستان‌سرا (کارگاه نویسندگی نگارش)', cat: 'فارسی و نگارش', icon: '✍️', href: 'games/negaresh5-dastan.html', keys: ['hakim.dastan.v1'] },
    { id: 'negaresh5-d01', title: 'فیلم تعاملی نگارش پنجم: تماشاخانه (صفحه‌های ۸ تا ۱۱)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d01.html', keys: ['hakim.negaresh5.film.v1'], lesson: 1, short: 'فیلم نگارش ۱: تماشاخانه' },
    { id: 'negaresh5-d02', title: 'فیلم تعاملی نگارش پنجم: فضلِ خدا (صفحه‌های ۱۲ تا ۱۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d02.html', keys: ['hakim.negaresh5.film.v1'], lesson: 2, short: 'فیلم نگارش ۲: فضلِ خدا' },
    { id: 'negaresh5-d03', title: 'فیلم تعاملی نگارش پنجم: رازی و ساخت بیمارستان (صفحه‌های ۱۸ تا ۲۲)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d03.html', keys: ['hakim.negaresh5.film.v1'], lesson: 3, short: 'فیلم نگارش ۳: رازی و ساخت بیمارستان' },
    { id: 'negaresh5-d04', title: 'فیلم تعاملی نگارش پنجم: بازرگان و پسران (صفحه‌های ۲۳ تا ۲۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d04.html', keys: ['hakim.negaresh5.film.v1'], lesson: 4, short: 'فیلم نگارش ۴: بازرگان و پسران' },
    { id: 'negaresh5-d05', title: 'فیلم تعاملی نگارش پنجم: چنار و کدوبُن (صفحه‌های ۲۷ تا ۳۰)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d05.html', keys: ['hakim.negaresh5.film.v1'], lesson: 5, short: 'فیلم نگارش ۵: چنار و کدوبُن' },
    { id: 'negaresh5-d06', title: 'فیلم تعاملی نگارش پنجم: سرود ملّی (صفحه‌های ۳۴ تا ۳۷)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d06.html', keys: ['hakim.negaresh5.film.v1'], lesson: 6, short: 'فیلم نگارش 6: سرود ملّی' },
    { id: 'negaresh5-d07', title: 'فیلم تعاملی نگارش پنجم: درس آزاد: فرهنگ بومی ۱ (صفحه‌های ۳۸ و ۳۹)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d07.html', keys: ['hakim.negaresh5.film.v1'], lesson: 7, short: 'فیلم نگارش 7: درس آزاد: فرهنگ بومی ۱' },
    { id: 'negaresh5-d08', title: 'فیلم تعاملی نگارش پنجم: دفاع از میهن (صفحه‌های ۴۰ تا ۴۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d08.html', keys: ['hakim.negaresh5.film.v1'], lesson: 8, short: 'فیلم نگارش 8: دفاع از میهن' },
    { id: 'negaresh5-d09', title: 'فیلم تعاملی نگارش پنجم: نام‌آوران دیروز، امروز، فردا (صفحه‌های ۴۸ تا ۵۲)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d09.html', keys: ['hakim.negaresh5.film.v1'], lesson: 9, short: 'فیلم نگارش 9: نام‌آوران دیروز، امروز، فردا' },
    { id: 'negaresh5-d10', title: 'فیلم تعاملی نگارش پنجم: نامِ نیکو (صفحه‌های ۵۳ تا ۵۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d10.html', keys: ['hakim.negaresh5.film.v1'], lesson: 10, short: 'فیلم نگارش 10: نامِ نیکو' },
    { id: 'negaresh5-d11', title: 'فیلم تعاملی نگارش پنجم: نقشِ خردمندان (صفحه‌های ۵۷ تا ۶۱)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d11.html', keys: ['hakim.negaresh5.film.v1'], lesson: 11, short: 'فیلم نگارش 11: نقشِ خردمندان' },
    { id: 'negaresh5-d12', title: 'فیلم تعاملی نگارش پنجم: درس آزاد: فرهنگ بومی ۲ (صفحه‌های ۶۲ تا ۶۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d12.html', keys: ['hakim.negaresh5.film.v1'], lesson: 12, short: 'فیلم نگارش 12: درس آزاد: فرهنگ بومی ۲' },
    { id: 'negaresh5-d13', title: 'فیلم تعاملی نگارش پنجم: روزی که باران می‌بارید (صفحه‌های ۶۸ تا ۷۲)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d13.html', keys: ['hakim.negaresh5.film.v1'], lesson: 13, short: 'فیلم نگارش 13: روزی که باران می‌بارید' },
    { id: 'negaresh5-d14', title: 'فیلم تعاملی نگارش پنجم: شجاعت (صفحه‌های ۷۳ تا ۷۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d14.html', keys: ['hakim.negaresh5.film.v1'], lesson: 14, short: 'فیلم نگارش 14: شجاعت' },
    { id: 'negaresh5-d15', title: 'فیلم تعاملی نگارش پنجم: کاجِستان (صفحه‌های ۷۷ تا ۸۲)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d15.html', keys: ['hakim.negaresh5.film.v1'], lesson: 15, short: 'فیلم نگارش 15: کاجِستان' },
    { id: 'negaresh5-d16', title: 'فیلم تعاملی نگارش پنجم: وقتی بوعلی کودک بود (صفحه‌های ۸۴ تا ۸۸)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d16.html', keys: ['hakim.negaresh5.film.v1'], lesson: 16, short: 'فیلم نگارش 16: وقتی بوعلی کودک بود' },
    { id: 'negaresh5-d17', title: 'فیلم تعاملی نگارش پنجم: کار و تلاش (صفحه‌های ۸۹ تا ۹۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/negaresh5-d17.html', keys: ['hakim.negaresh5.film.v1'], lesson: 17, short: 'فیلم نگارش 17: کار و تلاش' },
    { id: 'negaresh5-c01', title: 'ایستگاه پایان فصل ۱ نگارش: آفرینش (صفحه‌های ۸ تا ۱۶)', cat: 'فارسی و نگارش', icon: '🏆', href: 'games/negaresh5-c01.html', keys: ['hakim.negaresh5.film.v1'], chapter: 'c01', short: 'پایان فصل نگارش ۱' },
    { id: 'negaresh5-c02', title: 'ایستگاه پایان فصل ۲ نگارش: دانایی و هوشیاری (صفحه‌های ۱۸ تا ۳۰)', cat: 'فارسی و نگارش', icon: '🏆', href: 'games/negaresh5-c02.html', keys: ['hakim.negaresh5.film.v1'], chapter: 'c02', short: 'پایان فصل نگارش 2' },
    { id: 'negaresh5-c03', title: 'ایستگاه پایان فصل ۳ نگارش: ایرانِ من (صفحه‌های ۳۴ تا ۴۶)', cat: 'فارسی و نگارش', icon: '🏆', href: 'games/negaresh5-c03.html', keys: ['hakim.negaresh5.film.v1'], chapter: 'c03', short: 'پایان فصل نگارش 3' },
    { id: 'negaresh5-c04', title: 'ایستگاه پایان فصل ۴ نگارش: نام‌آوران (صفحه‌های ۴۸ تا ۶۶)', cat: 'فارسی و نگارش', icon: '🏆', href: 'games/negaresh5-c04.html', keys: ['hakim.negaresh5.film.v1'], chapter: 'c04', short: 'پایان فصل نگارش 4' },
    { id: 'negaresh5-c05', title: 'ایستگاه پایان فصل ۵ نگارش: راهِ زندگی (صفحه‌های ۶۸ تا ۸۲)', cat: 'فارسی و نگارش', icon: '🏆', href: 'games/negaresh5-c05.html', keys: ['hakim.negaresh5.film.v1'], chapter: 'c05', short: 'پایان فصل نگارش 5' },
    { id: 'negaresh5-c06', title: 'ایستگاه پایان فصل ۶ نگارش: علم و عمل (صفحه‌های ۸۴ تا ۹۶)', cat: 'فارسی و نگارش', icon: '🏆', href: 'games/negaresh5-c06.html', keys: ['hakim.negaresh5.film.v1'], chapter: 'c06', short: 'پایان فصل نگارش 6' },
    { id: 'farsi-film-d01', title: 'فیلم حل تمرین فارسی: تماشاخانه (صفحه‌های ۸ تا ۱۷)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d01.html', keys: ['hakim.farsifilm.v1'], film: 'd01' },
    { id: 'farsi-film-d02', title: 'فیلم حل تمرین فارسی: فضل خدا (صفحه‌های ۱۸ تا ۲۴)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d02.html', keys: ['hakim.farsifilm.v1'], film: 'd02' },
    { id: 'farsi-film-d03', title: 'فیلم حل تمرین فارسی: رازی و ساخت بیمارستان (صفحه‌های ۲۶ تا ۳۳)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d03.html', keys: ['hakim.farsifilm.v1'], film: 'd03' },
    { id: 'farsi-film-d04', title: 'فیلم حل تمرین فارسی: بازرگان و پسران (صفحه‌های ۳۴ تا ۳۸)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d04.html', keys: ['hakim.farsifilm.v1'], film: 'd04' },
    { id: 'farsi-film-d05', title: 'فیلم حل تمرین فارسی: چنار و کدوبُن (صفحه‌های ۳۹ تا ۴۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d05.html', keys: ['hakim.farsifilm.v1'], film: 'd05' },
    { id: 'farsi-film-d06', title: 'فیلم حل تمرین فارسی: سرود ملی (صفحه‌های ۴۸ تا ۵۴)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d06.html', keys: ['hakim.farsifilm.v1'], film: 'd06' },
    { id: 'farsi-film-d07', title: 'فیلم آموزش فارسی: درس آزاد (فرهنگ بومی ۱) (صفحه‌های ۵۵ و ۵۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d07.html', keys: ['hakim.farsifilm.v1'], film: 'd07' },
    { id: 'farsi-film-d08', title: 'فیلم حل تمرین فارسی: دفاع از میهن (صفحه‌های ۵۷ تا ۶۸)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d08.html', keys: ['hakim.farsifilm.v1'], film: 'd08' },
    { id: 'farsi-film-d09', title: 'فیلم حل تمرین فارسی: نام‌آوران دیروز، امروز، فردا (صفحه‌های ۷۰ تا ۷۷)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d09.html', keys: ['hakim.farsifilm.v1'], film: 'd09' },
    { id: 'farsi-film-d10', title: 'فیلم حل تمرین فارسی: نام نیکو (صفحه‌های ۷۸ تا ۸۲)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d10.html', keys: ['hakim.farsifilm.v1'], film: 'd10' },
    { id: 'farsi-film-d11', title: 'فیلم حل تمرین فارسی: نخست خردمندان (صفحه‌های ۸۳ تا ۸۸)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d11.html', keys: ['hakim.farsifilm.v1'], film: 'd11' },
    { id: 'farsi-film-d12', title: 'فیلم آموزش فارسی: فرهنگ بومی (۲) — بخش خواندنی فردوسی، فرزند ایران (صفحه‌های ۸۹ تا ۹۶)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d12.html', keys: ['hakim.farsifilm.v1'], film: 'd12' },
    { id: 'farsi-film-d13', title: 'فیلم آموزش فارسی: روزی که باران می‌بارید (صفحه‌های ۹۸ تا ۱۰۵)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d13.html', keys: ['hakim.farsifilm.v1'], film: 'd13' },
    { id: 'farsi-film-d14', title: 'فیلم آموزش فارسی: شجاعت (صفحه‌های ۱۰۶ تا ۱۱۰)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d14.html', keys: ['hakim.farsifilm.v1'], film: 'd14' },
    { id: 'farsi-film-d15', title: 'فیلم آموزش فارسی: کاجستان (صفحه‌های ۱۱۱ تا ۱۲۰)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d15.html', keys: ['hakim.farsifilm.v1'], film: 'd15' },
    { id: 'farsi-film-d16', title: 'فیلم آموزش فارسی: وقتی بوعلی کودک بود (صفحه‌های ۱۲۲ تا ۱۲۹)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d16.html', keys: ['hakim.farsifilm.v1'], film: 'd16' },
    { id: 'farsi-film-d17', title: 'فیلم آموزش فارسی: کار و تلاش (صفحه‌های ۱۳۰ تا ۱۴۰)', cat: 'فارسی و نگارش', icon: '🎬', href: 'games/farsi-film-d17.html', keys: ['hakim.farsifilm.v1'], film: 'd17' },
    { id: 'khat5-qalam', title: 'قلمستان (خوشنویسی تحریری)', cat: 'فارسی و نگارش', icon: '✒️', href: 'games/khat5-qalam.html', keys: ['hakim.qalam.v1', 'hakim.qalam.notebook.v1'] },
    { id: 'quran5-bagh', title: 'باغ آیه‌ها (آموزش قرآن)', cat: 'قرآن و هدیه‌های آسمان', icon: '🌷', href: 'games/quran5-bagh.html', keys: ['hakim.bagh.v1'] },
    { id: 'hediyeh5-mehr', title: 'سفر مهربانی (هدیه‌های آسمان)', cat: 'قرآن و هدیه‌های آسمان', icon: '🚐', href: 'games/hediyeh5-mehr.html', keys: ['hakim.mehr.v1'] },
    { id: 'lab2d', title: 'آزمایشگاه علوم پنجم', cat: 'علوم تجربی', icon: '🔬', href: 'games/lab2d.html', keys: ['hakim_lab2d_progress_v1'] },
    { id: 'oloom5-d01', title: 'درس ۱ علوم: زنگ علوم (مشاهده، پیش‌بینی و آزمایش فرفره)', cat: 'علوم تجربی', icon: '🔔', href: 'games/oloom5-d01.html', keys: ['hakim.oloom5.v1'], lesson: 1, short: 'درس ۱ علوم: زنگ علوم' },
    { id: 'oloom5-d02', title: 'درس ۲ علوم: مادّه تغییر می‌کند (تغییر فیزیکی و شیمیایی)', cat: 'علوم تجربی', icon: '🧪', href: 'games/oloom5-d02.html', keys: ['hakim.oloom5.v1'], lesson: 2, short: 'درس ۲ علوم: مادّه تغییر می‌کند' },
    { id: 'oloom5-d03', title: 'درس ۳ علوم: رنگین کمان (نور، منشور و عدسی)', cat: 'علوم تجربی', icon: '🌈', href: 'games/oloom5-d03.html', keys: ['hakim.oloom5.v1'], lesson: 3, short: 'درس ۳ علوم: رنگین کمان' },
    { id: 'oloom5-d04', title: 'درس ۴ علوم: برگی از تاریخ زمین (رسوب و فسیل)', cat: 'علوم تجربی', icon: '🦕', href: 'games/oloom5-d04.html', keys: ['hakim.oloom5.v1'], lesson: 4, short: 'درس ۴ علوم: برگی از تاریخ زمین' },
    { id: 'oloom5-d05', title: 'درس ۵ علوم: حرکت بدن (ماهیچه، استخوان و مفصل)', cat: 'علوم تجربی', icon: '🦴', href: 'games/oloom5-d05.html', keys: ['hakim.oloom5.v1'], lesson: 5, short: 'درس ۵ علوم: حرکت بدن' },
    { id: 'oloom5-d06', title: 'درس ۶ علوم: چه خبر؟ (۱) (چشم و گوش)', cat: 'علوم تجربی', icon: '👁️', href: 'games/oloom5-d06.html', keys: ['hakim.oloom5.v1'], lesson: 6, short: 'درس ۶ علوم: چه خبر؟ (۱)' },
    { id: 'oloom5-d07', title: 'درس ۷ علوم: چه خبر؟ (۲) (زبان، بینی و پوست)', cat: 'علوم تجربی', icon: '👃', href: 'games/oloom5-d07.html', keys: ['hakim.oloom5.v1'], lesson: 7, short: 'درس ۷ علوم: چه خبر؟ (۲)' },
    { id: 'oloom5-d08', title: 'درس ۸ علوم: کارها آسان می‌شود (۱) (اهرم‌ها)', cat: 'علوم تجربی', icon: '🪛', href: 'games/oloom5-d08.html', keys: ['hakim.oloom5.v1'], lesson: 8, short: 'درس ۸ علوم: کارها آسان می‌شود (۱)' },
    { id: 'oloom5-d09', title: 'درس ۹ علوم: کارها آسان می‌شود (۲) (سطح شیب‌دار، گوه، پیچ، قرقره و چرخ و محور)', cat: 'علوم تجربی', icon: '⚙️', href: 'games/oloom5-d09.html', keys: ['hakim.oloom5.v1'], lesson: 9, short: 'درس ۹ علوم: کارها آسان می‌شود (۲)' },
    { id: 'oloom5-d10', title: 'درس ۱۰ علوم: خاک با ارزش (تشکیل خاک و فرسایش)', cat: 'علوم تجربی', icon: '🪨', href: 'games/oloom5-d10.html', keys: ['hakim.oloom5.v1'], lesson: 10, short: 'درس ۱۰ علوم: خاک با ارزش' },
    { id: 'oloom5-d11', title: 'درس ۱۱ علوم: بکارید و بخورید (نیازهای گیاه)', cat: 'علوم تجربی', icon: '🌱', href: 'games/oloom5-d11.html', keys: ['hakim.oloom5.v1'], lesson: 11, short: 'درس ۱۱ علوم: بکارید و بخورید' },
    { id: 'oloom5-d12', title: 'درس ۱۲ علوم: از ریشه تا برگ (ریشه، آوند و روزنه)', cat: 'علوم تجربی', icon: '🍃', href: 'games/oloom5-d12.html', keys: ['hakim.oloom5.v1'], lesson: 12, short: 'درس ۱۲ علوم: از ریشه تا برگ' },
    { id: 'motaleat5-d01', title: 'برنامهٔ مطالعات ۱: ارتباط با دیگران', cat: 'مطالعات اجتماعی', icon: '🌍', href: 'games/motaleat5-d01.html', keys: ['motaleat5-d01-program-v1'] },
    { id: 'motaleat5-d02', title: 'برنامهٔ مطالعات ۲: احساسات ما', cat: 'مطالعات اجتماعی', icon: '🌍', href: 'games/motaleat5-d02.html', keys: ['motaleat5-d02-program-v1'] },
    { id: 'motaleat-film-ertebat', title: 'فیلم مطالعات: من با دیگران ارتباط برقرار می‌کنم', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-ertebat.html', keys: ['hakim.mathfilm.v1'], film: 'ertebat' },
    { id: 'motaleat-film-ehsasat', title: 'فیلم مطالعات: احساسات ما', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-ehsasat.html', keys: ['hakim.mathfilm.v1'], film: 'ehsasat' },
    { id: 'motaleat-film-hamdeli', title: 'فیلم مطالعات: همدلی با دیگران', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-hamdeli.html', keys: ['hakim.mathfilm.v1'], film: 'hamdeli' },
    { id: 'motaleat-film-goruh', title: 'فیلم مطالعات: من عضو گروه هستم', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-goruh.html', keys: ['hakim.mathfilm.v1'], film: 'goruh' },
    { id: 'motaleat-film-jamiyat', title: 'فیلم مطالعات: جمعیت ایران', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-jamiyat.html', keys: ['hakim.mathfilm.v1'], film: 'jamiyat' },
    { id: 'motaleat-film-ab', title: 'فیلم مطالعات: منابع آب ایران', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-ab.html', keys: ['hakim.mathfilm.v1'], film: 'ab' },
    { id: 'motaleat-chapter1-end', title: 'ایستگاه پایان فصل ۱ مطالعات: ارتباط، احساسات، همدلی و گروه (ص ۲ تا ۲۱)', cat: 'مطالعات اجتماعی', icon: '🏁', href: 'games/motaleat-chapter1-end.html', keys: ['hakim.motst.v1'], program: 'motaleat-ch1' },
    { id: 'motaleat-chapter2-end', title: 'ایستگاه پایان فصل ۲ مطالعات: جمعیت، آب، صنعت، راه‌ها و حکومت (ص ۲۴ تا ۵۶)', cat: 'مطالعات اجتماعی', icon: '🏁', href: 'games/motaleat-chapter2-end.html', keys: ['hakim.motst.v1'], program: 'motaleat-ch2' },
    { id: 'motaleat-chapter3-end', title: 'ایستگاه پایان فصل ۳ مطالعات: کشورهای همسایه (۱) (ص ۶۶ تا ۷۱)', cat: 'مطالعات اجتماعی', icon: '🏁', href: 'games/motaleat-chapter3-end.html', keys: ['hakim.motst.v1'], program: 'motaleat-ch3' },
    { id: 'motaleat-chapter4-end', title: 'ایستگاه پایان فصل ۴ مطالعات: زیارت، مدینه، کربلا و جامعهٔ اسلامی (ص ۹۲ تا ۱۰۶)', cat: 'مطالعات اجتماعی', icon: '🏁', href: 'games/motaleat-chapter4-end.html', keys: ['hakim.motst.v1'], program: 'motaleat-ch4' },
    { id: 'motaleat-film-sanat', title: 'فیلم مطالعات: از موادّ اوّلیه تا کالا', cat: 'مطالعات اجتماعی', icon: '🎬', href: 'games/motaleat-film-sanat.html', keys: ['hakim.mathfilm.v1'], film: 'sanat' },
    { id: 'motaleat-film-rah', title: 'فیلم مطالعات: راه‌ها و حمل و نقل', cat: 'مطالعات اجتماعی', icon: '🛣️', href: 'games/motaleat-film-rah.html', keys: ['hakim.mathfilm.v1'], film: 'rah' },
    { id: 'motaleat-film-rahn', title: 'فیلم مطالعات: راه‌آهن، دریا و هوا', cat: 'مطالعات اجتماعی', icon: '🚆', href: 'games/motaleat-film-rahn.html', keys: ['hakim.mathfilm.v1'], film: 'rahn' },
    { id: 'motaleat-film-hokumat', title: 'فیلم مطالعات: کشور ما چگونه اداره می‌شود؟', cat: 'مطالعات اجتماعی', icon: '🏛️', href: 'games/motaleat-film-hokumat.html', keys: ['hakim.mathfilm.v1'], film: 'hokumat' },
    { id: 'motaleat-film-qova', title: 'فیلم مطالعات: قوای سه‌گانه', cat: 'مطالعات اجتماعی', icon: '⚖️', href: 'games/motaleat-film-qova.html', keys: ['hakim.mathfilm.v1'], film: 'qova' },
    { id: 'motaleat-film-hamsaye1', title: 'فیلم مطالعات: کشورهای همسایه (۱)', cat: 'مطالعات اجتماعی', icon: '🌍', href: 'games/motaleat-film-hamsaye1.html', keys: ['hakim.mathfilm.v1'], film: 'hamsaye1' },
    { id: 'motaleat-film-harkat', title: 'فیلم مطالعات: حرکت‌های زمین', cat: 'مطالعات اجتماعی', icon: '🌍', href: 'games/motaleat-film-harkat.html', keys: ['hakim.mathfilm.v1'], film: 'harkat' },
    { id: 'motaleat-film-navahi', title: 'فیلم مطالعات: زندگی در نواحی مختلف جهان', cat: 'مطالعات اجتماعی', icon: '🗺️', href: 'games/motaleat-film-navahi.html', keys: ['hakim.mathfilm.v1'], film: 'navahi' },
    { id: 'motaleat-film-hajj', title: 'فیلم مطالعات: بازگشت از سفر حج', cat: 'مطالعات اجتماعی', icon: '🕋', href: 'games/motaleat-film-hajj.html', keys: ['hakim.mathfilm.v1'], film: 'hajj' },
    { id: 'motaleat-film-madine', title: 'فیلم مطالعات: مدینه، شهر پیامبر', cat: 'مطالعات اجتماعی', icon: '🕌', href: 'games/motaleat-film-madine.html', keys: ['hakim.mathfilm.v1'], film: 'madine' },
    { id: 'motaleat-film-karbala', title: 'فیلم مطالعات: سفر به کربلا (۲)', cat: 'مطالعات اجتماعی', icon: '🕌', href: 'games/motaleat-film-karbala.html', keys: ['hakim.mathfilm.v1'], film: 'karbala' },
    { id: 'motaleat-film-jamee', title: 'فیلم مطالعات: جامعهٔ اسلامی بعد از پیامبر', cat: 'مطالعات اجتماعی', icon: '🕌', href: 'games/motaleat-film-jamee.html', keys: ['hakim.mathfilm.v1'], film: 'jamee' },
    { id: 'motaleat-film-iranian', title: 'فیلم مطالعات: ایرانیان مسلمان', cat: 'مطالعات اجتماعی', icon: '🕌', href: 'games/motaleat-film-iranian.html', keys: ['hakim.mathfilm.v1'], film: 'iranian' },
    { id: 'motaleat-film-vozara', title: 'فیلم مطالعات: وزیران کاردان، شهرهای آباد', cat: 'مطالعات اجتماعی', icon: '🕌', href: 'games/motaleat-film-vozara.html', keys: ['hakim.mathfilm.v1'], film: 'vozara' },
    { id: 'motaleat-film-moghul', title: 'فیلم مطالعات: حملهٔ مغول', cat: 'مطالعات اجتماعی', icon: '🕌', href: 'games/motaleat-film-moghul.html', keys: ['hakim.mathfilm.v1'], film: 'moghul' },
    { id: 'mahalle-hamdeli', title: 'محلهٔ همدلی (زندگی با دیگران)', cat: 'مطالعات اجتماعی', icon: '🚲', href: 'games/mahalle-hamdeli.html', keys: ['hakim.hamdeli.v1'] },
    { id: 'shahr-ghesseha', title: 'شهر قصه‌ها (فارسی پنجم)', cat: 'فارسی و نگارش', icon: '🪄', href: 'games/shahr-ghesseha.html', keys: ['hakim.ghesseha.v1'] },
    { id: 'iran-geography', title: 'ایران‌گرد کوچک (جغرافیای ایران)', cat: 'مطالعات اجتماعی', icon: '🧭', href: 'games/iran-geography.html', keys: ['hakim.irangeo.v1'] },
    { id: 'jahan-gard', title: 'جهان‌گرد کوچک (حرکت‌های زمین و نواحی جهان)', cat: 'مطالعات اجتماعی', icon: '🌍', href: 'games/jahan-gard.html', keys: ['hakim.jahan.v1'] },
    { id: 'safar-ziarati', title: 'سفر زیارتی (حج، مدینه و کربلا)', cat: 'مطالعات اجتماعی', icon: '🕋', href: 'games/safar-ziarati.html', keys: ['hakim.safar.v1'] },
    { id: 'kohan-diyar', title: 'فتح کهن دیار ایران', cat: 'مطالعات اجتماعی', icon: '🏛️', href: 'games/kohan-diyar.html', keys: ['ftah_iran_progress_v1', 'ftah_iran_highscore'] },
    { id: 'hakim-quest', title: 'ماجرای حکیم (پنج وادی دانش)', cat: 'هوش و رقابت', icon: '🧙', href: 'games/hakim-quest.html', keys: ['hakimestan-hakimquest-save'] },
    { id: 'hakim-treasure', title: 'راز گنج حکیم', cat: 'هوش و رقابت', icon: '💎', href: 'games/hakim-treasure.html', prefix: 'hakim_treasure_' },
    { id: 'jadval-hekmat', title: 'جدول حکمت', cat: 'هوش و رقابت', icon: '🧩', href: 'games/jadval-hekmat.html', keys: ['hakim_jadval_best_v1'] },
    { id: 'hakim-cards', title: 'کارت‌های حکیم (حافظهٔ تصویری)', cat: 'هوش و رقابت', icon: '🃏', href: 'games/hakim-cards.html', keys: ['hakim_cards_best_v1'] },
    { id: 'snake-ladder', title: 'مار و پلهٔ دانش', cat: 'هوش و رقابت', icon: '🎲', href: 'games/snake-ladder.html', prefix: 'hakim_snake' },
    { id: 'snake-ladder-online', title: 'مار و پلهٔ دانش آنلاین', cat: 'هوش و رقابت', icon: '🌐', href: 'games/snake-ladder-online.html', keys: ['hakimestan_sl_online_me'] },
    { id: 'mancheh-online', title: 'منچِ دانش آنلاین', cat: 'هوش و رقابت', icon: '🎯', href: 'games/mancheh-online.html', keys: ['hakimestan_mancheh_me'] }
  ];
  var ALIAS = { 'hakimestan-lab-2d': 'lab2d', 'lab2d-pro': 'lab2d', 'decimals-check': 'math-decimals', 'math-decimals-teacher': 'math-decimals' };
  var CATS = { 'ریاضی پنجم': '🧮', 'فارسی و نگارش': '🖋️', 'قرآن و هدیه‌های آسمان': '🌷', 'علوم تجربی': '🔬', 'مطالعات اجتماعی': '🧭', 'هوش و رقابت': '🧠' };
  var BOX_DAYS = [0, 1, 2, 4, 7, 15];
  var MASTER_BOX = 5;
  var REVIEW_GAME = 'hakim-morur', REVIEW_KEY = 'hakim_review_v1', PROGRESS_KEY = 'hakim_local_progress_v1', DAILY_KEY = 'hakim_daily_v1';

  function store() { try { return global.localStorage; } catch (e) { return null; } }
  function readJson(key, fb) { try { var s = store(); var v = s && JSON.parse(s.getItem(key) || 'null'); return v == null ? fb : v; } catch (e) { return fb; } }
  function writeJson(key, v) { try { var s = store(); if (s) s.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function dayStr(d) { d = d || new Date(); var z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
  function addDays(day, n) { var d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return dayStr(d); }
  function dayNum(day) { return Math.floor(new Date(day + 'T12:00:00').getTime() / 86400000); }
  function fa(v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  function game(id) { id = ALIAS[id] || id; for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return null; }
  function shortTitle(g) { return g ? (g.short || g.title.replace(/\s*\([^()]*\)$/, '')) : ''; }

  /* ── جلسه‌ها ── */
  function sessions() {
    var list = readJson(PROGRESS_KEY, []);
    return (Array.isArray(list) ? list : []).filter(function (x) { return x && x.game_id; }).map(function (x) {
      var id = ALIAS[x.game_id] || x.game_id;
      return { g: id, stage: x.experiment_id || '', score: Number(x.score) || 0, stars: Number(x.stars) || 0, done: !!x.completed, dur: Number(x.duration) || 0, at: x.finished_at || '', day: x.finished_at ? dayStr(new Date(x.finished_at)) : '' };
    });
  }
  function touched(g) {
    var s = store(); if (!s) return false;
    try {
      if (g.chapter) {
        var co = JSON.parse(s.getItem(g.keys[0]) || 'null'), cr = co && co.chapters && co.chapters[g.chapter];
        return !!(cr && (cr.pct > 0 || (cr.seen && Object.keys(cr.seen).length) || cr.quiz));
      }
      if (g.lesson) { /* درس‌های مدرسه و فیلم‌های درسی با lesson: n؛ هر درس جداگانه در lessons[n] */
        var o = JSON.parse(s.getItem(g.keys[0]) || 'null'), r = o && o.lessons && o.lessons[g.lesson];
        return !!(r && (r.pct > 0 || (r.seen && Object.keys(r.seen).length) || r.quiz));
      }
      if (g.program) { /* برنامه‌های تمرین ریاضی (games/riazi5-pNN.html) همه در hakim.riazi5.v1؛ هر برنامه در lessons[صفحهٔ آغاز] */
        var po = JSON.parse(s.getItem(g.keys[0]) || 'null'), pr = po && po.lessons && po.lessons[g.program];
        return !!(pr && (pr.pct > 0 || (pr.seen && Object.keys(pr.seen).length) || pr.quiz));
      }
      if (g.film) { /* فیلم‌های حل تمرین: ریاضی در hakim.mathfilm.v1 و فارسی در hakim.farsifilm.v1؛ هر فیلم جداگانه زیر نام خودش */
        var f = JSON.parse(s.getItem(g.keys[0]) || 'null'), fr = f && f[g.film];
        return !!(fr && fr.seen && Object.keys(fr.seen).length);
      }
      if (g.keys) for (var i = 0; i < g.keys.length; i++) if (s.getItem(g.keys[i]) != null) return true;
      if (g.prefix) for (var j = 0; j < s.length; j++) { var k = s.key(j); if (k && k.indexOf(g.prefix) === 0) return true; }
    } catch (e) { /* */ }
    return false;
  }

  /* ── بانک مرور (جعبهٔ لایتنر) ── */
  function bank() { var b = readJson(REVIEW_KEY, []); return Array.isArray(b) ? b.filter(function (x) { return x && x.k && x.q && x.a; }) : []; }
  function saveBank(b) { return writeJson(REVIEW_KEY, b); }
  function dueItems(today) {
    today = today || dayStr();
    return bank().filter(function (x) { return (x.box || 0) < MASTER_BOX && (!x.due || x.due <= today); })
      .sort(function (a, b) { return (a.box || 0) - (b.box || 0) || (b.miss || 1) - (a.miss || 1) || String(a.at).localeCompare(String(b.at)); });
  }
  function grade(k, ok) {
    var b = bank(), today = dayStr();
    for (var i = 0; i < b.length; i++) if (b[i].k === k) {
      var x = b[i];
      x.box = ok ? Math.min(MASTER_BOX, (x.box || 0) + 1) : 0;
      x.due = addDays(today, ok ? BOX_DAYS[x.box] || 15 : 1);
      x.rev = (x.rev || 0) + 1; if (ok) x.okc = (x.okc || 0) + 1;
      if (x.box >= MASTER_BOX) x.mastered = today;
      saveBank(b); return x;
    }
    return null;
  }
  /* گزینه‌های چندگزینه‌ای: پاسخ درست + پاسخ‌های درستِ پرسش‌های دیگرِ همان بازی + پاسخ نادرست خود دانش‌آموز */
  function optionsFor(item, all) {
    var seen = {}, out = [item.a]; seen[item.a] = 1;
    var push = function (v) { v = String(v || '').trim(); if (v && !seen[v] && v.length <= 160 && !/[،,].*[،,].*[،,]/.test(v)) { seen[v] = 1; out.push(v); } };
    if (item.w && item.w.length < 80) push(item.w);
    var pool = all.filter(function (x) { return x.k !== item.k && x.g === item.g; }).map(function (x) { return x.a; });
    pool.sort(function () { return Math.random() - 0.5; }).forEach(function (v) { if (out.length < 4) push(v); });
    return out.length >= 3 ? out : null;
  }

  /* ── چالش روزانه ── */
  function gameOfDay(day) { var list = GAMES.filter(function (g) { return !/online/.test(g.id); }); return list[((dayNum(day || dayStr()) % list.length) + list.length) % list.length]; }
  function daily() { var d = readJson(DAILY_KEY, null); if (!d || typeof d !== 'object') d = {}; d.days = d.days || {}; return d; }
  function saveDaily(d) { return writeJson(DAILY_KEY, d); }
  function tasksFor(day) {
    day = day || dayStr();
    var ss = sessions().filter(function (x) { return x.day === day && x.g !== REVIEW_GAME; });
    var god = gameOfDay(day), d = daily(), rec = d.days[day] || {};
    var distinct = {}; ss.forEach(function (x) { distinct[x.g] = 1; });
    var hasDue = dueItems(day).length > 0 || rec.review;
    var t = [];
    t.push(hasDue
      ? { id: 'review', icon: '🧠', title: 'مرور هوشمند امروز', sub: 'چند پرسشی که قبلاً اشتباه شده بود، دوباره و با فکر جواب بده.', done: !!rec.review, href: 'morur.html#review' }
      : { id: 'review', icon: '🧠', title: 'مرور هوشمند امروز', sub: 'امروز پرسشی برای مرور نمانده؛ با یک مرحله بازی، این کار هم تیک می‌خورد.', done: !!rec.review || ss.length > 0, href: '' });
    t.push({ id: 'god', icon: god.icon, title: 'بازی روز: ' + shortTitle(god), sub: 'یک مرحله یا ایستگاه از بازی روز را تمام کن.', done: ss.some(function (x) { return x.g === god.id; }), href: god.href });
    t.push({ id: 'two', icon: '⭐', title: 'دو بازی، دو مهارت', sub: 'امروز در دو بازی مختلف دست‌کم یک مرحله تمام کن (' + fa(Math.min(2, Object.keys(distinct).length)) + ' از ۲).', done: Object.keys(distinct).length >= 2, href: '' });
    return t;
  }
  function refreshDaily(day) {
    day = day || dayStr();
    var d = daily(), t = tasksFor(day), rec = d.days[day] || {};
    rec.tasks = t.filter(function (x) { return x.done; }).map(function (x) { return x.id; });
    var newly = false;
    if (t.every(function (x) { return x.done; }) && !rec.stamp) { rec.stamp = true; rec.stampAt = new Date().toISOString(); newly = true; }
    d.days[day] = rec;
    var keys = Object.keys(d.days).sort(); if (keys.length > 120) keys.slice(0, keys.length - 120).forEach(function (k) { delete d.days[k]; });
    saveDaily(d);
    return { tasks: t, rec: rec, newly: newly };
  }
  function markReviewDone(day) { day = day || dayStr(); var d = daily(); d.days[day] = d.days[day] || {}; d.days[day].review = true; saveDaily(d); return refreshDaily(day); }
  function activeDays() { var d = daily(), set = {}; Object.keys(d.days).forEach(function (k) { if (d.days[k].stamp) set[k] = 1; }); return set; }
  function streak() {
    var set = activeDays(), today = dayStr(), n = 0, cur = set[today] ? today : addDays(today, -1);
    while (set[cur]) { n++; cur = addDays(cur, -1); }
    var best = 0, run = 0, keys = Object.keys(set).sort(), prev = null;
    keys.forEach(function (k) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; });
    return { now: n, best: best, total: keys.length };
  }
  var STREAK_BADGES = [{ n: 3, icon: '🌱', name: 'سه روز پیاپی' }, { n: 7, icon: '🌿', name: 'یک هفتهٔ کامل' }, { n: 14, icon: '🌳', name: 'دو هفتهٔ پیاپی' }, { n: 30, icon: '🏆', name: 'یک ماه پیوسته' }];

  /* ── گوشهٔ خانواده: کارت‌های زندهٔ «گزارش خانواده»، «حریم خصوصی»، «گذرنامه» و «مرور» در پایین صفحه‌ها ── */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function storageBytes() { var s = store(), n = 0; if (!s) return 0; try { for (var i = 0; i < s.length; i++) { var k = s.key(i) || ''; n += (k.length + (s.getItem(k) || '').length) * 2; } } catch (e) { /* */ } return n; }
  function kb(b) { return b < 1024 ? fa(b) + ' بایت' : b < 1048576 ? fa(Math.max(1, Math.round(b / 1024))) + ' کیلوبایت' : fa((b / 1048576).toFixed(1)).replace('.', '٫') + ' مگابایت'; }
  function cornerData() {
    var today = dayStr(), ss = sessions(), mins = [], act = {}, totalSec = 0, from = addDays(today, -6), d = daily();
    for (var i = 6; i >= 0; i--) { var day = addDays(today, -i), sec = 0; ss.forEach(function (x) { if (x.day === day) sec += x.dur; }); mins.push({ day: day, m: Math.round(sec / 60) }); totalSec += sec; }
    ss.forEach(function (x) { if (x.day >= from) act[x.day] = 1; });
    Object.keys(d.days).forEach(function (k) { if (k >= from && (d.days[k].stamp || d.days[k].review)) act[k] = 1; });
    var note = readJson('hakim_family_note_v1', null), s = store(), noStats = false;
    try { noStats = !!(s && s.getItem('hk_no_stats') === '1'); } catch (e) { /* */ }
    var tasks = []; try { tasks = tasksFor(today); } catch (e) { /* */ }
    return {
      mins: mins, days: Object.keys(act).length, minutes: Math.round(totalSec / 60), note: note && note.text ? note : null,
      bytes: storageBytes(), noStats: noStats, played: GAMES.filter(function (g) { return touched(g) || ss.some(function (x) { return x.g === g.id; }); }).length,
      streak: streak(), due: dueItems(today).length, tasksDone: tasks.filter(function (t) { return t.done; }).length
    };
  }
  var CORNER_ART = {
    report: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="6" width="30" height="38" rx="5" fill="#fff" opacity=".95"/><rect x="17" y="3" width="14" height="7" rx="3" fill="#c7d2fe"/><rect x="14" y="30" width="4" height="8" rx="1.5" fill="#6366f1"/><rect x="21" y="24" width="4" height="14" rx="1.5" fill="#14b8a6"/><rect x="28" y="19" width="4" height="19" rx="1.5" fill="#f59e0b"/><path d="M14 17h12M14 21h7" stroke="#a5b4fc" stroke-width="2" stroke-linecap="round"/></svg>',
    privacy: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l17 6v14c0 11-7.5 18.5-17 22C14.5 41.5 7 34 7 23V9z" fill="#fff" opacity=".95"/><path d="M24 8l12 4.3V23c0 8-5.2 13.6-12 16.4C17.2 36.6 12 31 12 23V12.3z" fill="#99f6e4"/><path d="M19 23v-3a5 5 0 0 1 10 0v3" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round"/><rect x="16.5" y="22" width="15" height="11" rx="3" fill="#0f766e"/><circle cx="24" cy="27.5" r="1.8" fill="#fde68a"/></svg>',
    passport: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="4" width="30" height="40" rx="5" fill="#fff" opacity=".95"/><rect x="9" y="4" width="6" height="40" rx="3" fill="#fdba74"/><circle cx="27" cy="20" r="7.5" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="3 2.2"/><path d="M23.6 20.4l2.4 2.3 4.4-4.6" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 33h14M22 37h10" stroke="#fed7aa" stroke-width="2" stroke-linecap="round"/></svg>',
    morur: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="12" width="26" height="30" rx="5" fill="#fbcfe8" transform="rotate(-8 19 27)"/><rect x="14" y="8" width="28" height="32" rx="5" fill="#fff" opacity=".97"/><path d="M28 16a6 6 0 0 1 5.5 8.4L28 33l-5.5-8.6A6 6 0 0 1 28 16z" fill="#db2777"/><circle cx="28" cy="22" r="2.3" fill="#fff"/></svg>'
  };
  function cornerCard(kind, D) {
    var c;
    if (kind === 'report') {
      var max = 1; D.mins.forEach(function (m) { max = Math.max(max, m.m); });
      c = { href: 'gozaresh-khanevadeh.html', kick: 'برای پدر و مادر', title: 'گزارش خانواده', desc: 'یک برگهٔ قابل چاپ با پیشرفت هر درس، پرسش‌های گفت‌وگو و پیامی که حکیم به فرزندتان می‌رساند.',
        viz: '<span class="fc-bars" aria-hidden="true">' + D.mins.map(function (m, i) { return '<i style="--h:' + (m.m ? Math.max(12, Math.round(100 * m.m / max)) : 6) + '%;--d:' + i + '"' + (m.m ? '' : ' class="z"') + '></i>'; }).join('') + '</span>',
        chips: ['📅 ' + fa(D.days) + ' روز فعال این هفته', '⏱️ ' + fa(D.minutes) + ' دقیقه', D.note ? (D.note.seen ? '💌 پیامتان دیده شد' : '💌 پیام در راه است') : '💌 پیام بنویسید'], cta: 'دیدن گزارش' };
    } else if (kind === 'privacy') {
      c = { href: 'privacy.html', kick: 'شفافیت، پشتیبان و اعتماد', title: 'حریم خصوصی', desc: 'ببینید چه چیزی روی همین دستگاه می‌ماند، آمار بازدید را خاموش کنید و از پیشرفت پشتیبان بگیرید.',
        viz: '<span class="fc-meter" aria-hidden="true"><b>' + kb(D.bytes) + '</b><small>روی همین دستگاه</small></span>',
        chips: [D.noStats ? '📊 آمار بازدید: خاموش' : '📊 آمار بازدید: روشن', '🚫 بدون تبلیغ و ردیاب', '⬇️ پشتیبان یک‌کلیکی'], cta: 'مدیریت داده‌ها' };
    } else if (kind === 'passport') {
      var C = 2 * Math.PI * 15, p = Math.min(1, D.played / GAMES.length);
      c = { href: 'masir-yadgiri.html', kick: 'برای تو', title: 'گذرنامهٔ قهرمان', desc: 'هر بازی که تجربه کنی یک مهر می‌خورد؛ تقویم سال، نشان‌ها و لوح حکیمِ جوان این‌جاست.',
        viz: '<span class="fc-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - p)).toFixed(1) + '" transform="rotate(-90 18 18)"/></svg><b>' + fa(D.played) + '</b></span>',
        chips: ['🛂 ' + fa(D.played) + ' از ' + fa(GAMES.length) + ' مهر', '🔥 ' + fa(D.streak.now) + ' روز پیاپی'], cta: 'باز کردن گذرنامه' };
    } else {
      c = { href: 'morur.html', kick: 'پنج دقیقه در روز · چالش امروز', title: 'مرور هوشمند', desc: 'پرسش‌هایی که اشتباه شده بودند با جعبهٔ لایتنر برمی‌گردند تا ماندگار شوند؛ با سه قدم، مهر طلایی بگیر.',
        viz: '<span class="fc-meter" aria-hidden="true"><b>' + fa(D.due) + '</b><small>کارت امروز</small></span>',
        chips: ['🧠 ' + (D.due ? fa(D.due) + ' کارت منتظر توست' : 'کارت‌های امروز تمام') , '⭐ چالش امروز ' + fa(D.tasksDone) + '/۳'], cta: 'شروع مرور' };
    }
    var id = 'fc-' + kind;
        /* نام دسترس‌پذیر از خودِ متن کارت (عنوان، توضیح، وضعیت) ساخته می‌شود تا با متن دیدنی یکی باشد (WCAG 2.5.3)؛ دکمهٔ «←» پنهان است. */
    return '<a class="fc-card fc-' + kind + '" href="' + c.href + '">' +
      '<span class="fc-top"><span class="fc-art">' + CORNER_ART[kind] + '</span><span class="fc-hd"><small>' + esc(c.kick) + '</small><b id="' + id + '-t">' + esc(c.title) + '</b></span>' + c.viz + '</span>' +
      '<span class="fc-desc" id="' + id + '-d">' + esc(c.desc) + '</span>' +
      '<span class="fc-chips" id="' + id + '-s">' + c.chips.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('<span class="sr-only">، </span>') + '</span>' +
      '<span class="fc-cta" aria-hidden="true">' + esc(c.cta) + ' <span class="ar">←</span></span></a>';
  }
  function corner(el, kinds, opts) {
    if (!el) return;
    opts = opts || {};
    var D = cornerData();
    el.innerHTML = '<div class="fc-head"><h2 id="famCornerT">' + esc(opts.title || '👨‍👩‍👦 گوشهٔ خانواده') + '</h2>' + (opts.sub ? '<p>' + esc(opts.sub) + '</p>' : '') + '</div>' +
      '<div class="fc-grid">' + kinds.map(function (k) { return cornerCard(k, D); }).join('') + '</div>' +
      (opts.foot ? '<p class="fc-foot"><span aria-hidden="true">🔒</span> ' + esc(opts.foot) + '</p>' : '');
    if (!el.getAttribute('aria-labelledby')) el.setAttribute('aria-labelledby', 'famCornerT');
    return D;
  }

  global.HakimFamily = {
    REVIEW_GAME: REVIEW_GAME, GAMES: GAMES, CATS: CATS, BOX_DAYS: BOX_DAYS, MASTER_BOX: MASTER_BOX, STREAK_BADGES: STREAK_BADGES,
    game: game, shortTitle: shortTitle, fa: fa, dayStr: dayStr, addDays: addDays,
    sessions: sessions, touched: touched,
    bank: bank, dueItems: dueItems, grade: grade, optionsFor: optionsFor,
    gameOfDay: gameOfDay, daily: daily, tasksFor: tasksFor, refreshDaily: refreshDaily, markReviewDone: markReviewDone, activeDays: activeDays, streak: streak,
    corner: corner, cornerData: cornerData
  };
})(typeof window !== 'undefined' ? window : this);
