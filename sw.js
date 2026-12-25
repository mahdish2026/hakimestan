/*!
 * sw.js — Service Worker حکیمستان
 * نسخه: 1.0.0
 *
 * راهبردها:
 *   • پوستهٔ برنامه (HTML/CSS/JS/آیکون) → Precache + Stale-While-Revalidate
 *   • ناوبری صفحه      → Network-First با فالبک آفلاین (offline.html)
 *   • تصاویر          → Cache-First با سقف تعداد
 *   • ویدیو و صدا      → شبکه؛ استثنا: صوت‌های آمادهٔ نقشستان، ممیزستان، راهنمای حکیم، تلاوت باغ آیه‌ها، گفتار درس‌های علوم، برنامه‌های ریاضی و فیلم‌های حل تمرین ریاضی و فارسی با کش و Range
 *   • منابع بیرونی     → مستقیم از شبکه، بدون کش برنامه
 *
 * امنیت: درخواست‌های غیر-GET و مبدأهای ناشناس هرگز کش نمی‌شوند.
 */

'use strict';

const VERSION = 'hakim-v1.5.611';
const SHELL_CACHE = `${VERSION}-shell`;
const PAGES_CACHE = `${VERSION}-pages`;
const ASSETS_CACHE = `${VERSION}-assets`;
const IMAGES_CACHE = `${VERSION}-images`;
const KEEP_CACHES = [SHELL_CACHE, PAGES_CACHE, ASSETS_CACHE, IMAGES_CACHE];

const MAX_IMAGES = 100;

/* ── پوستهٔ اصلی: حتماً باید در نصب کش شود ─────────────────── */
const SHELL_ASSETS = [
  './',
  './index.html',
  './offline.html',
  './games/math-geometry/style.css',
  './games/math-geometry/studio.css',
  './games/math-geometry/layout.css',
  './games/math-geometry/studio.js',
  './games/math-geometry/tools.js',
  './games/math-geometry/practice.js',
  './games/math-geometry/skills.js',
  './games/math-geometry/narration.js',
  './games/math-geometry/audio/symmetry.mp3',
  './games/math-geometry/audio/angles.mp3',
  './games/math-geometry/audio/quadrilaterals.mp3',
  './games/math-geometry/audio/mirror.mp3',
  './games/math-geometry/audio/center.mp3',
  './games/math-geometry/audio/rotation.mp3',
  './games/math-geometry/audio/tool-0.mp3',
  './games/math-geometry/audio/tool-1.mp3',
  './games/math-geometry/audio/tool-2.mp3',
  './games/math-geometry/audio/tool-3.mp3',
  './games/math-geometry/audio/tool-4.mp3',
  './games/math-geometry/audio/tool-5.mp3',
  './games/math-geometry/audio/tool-6.mp3',

  './games/math-geometry/data.js',
  './games/math-geometry/app.js',
  './assets/fonts/vazirmatn-100-900.woff2',
  './assets/fonts/lalezar-400.woff2',
  './assets/fonts/amiri-400.woff2',
  './assets/fonts/amiri-700.woff2',
  './manifest.json',
  './icon.svg',
  './hakim-core.js',
  './back-to-lobby.js',
  './css/fonts.css',
  './css/farsi-school-polish.css?v=1405-17-polish1',
  './css/azmoon-fonts.css',
  './css/a11y.css',
  './css/folio.css',
  './css/lobby.css?v=1405-09-polish2',
  './css/hakim-seasonal.css?v=1405-13-seasonal15',
  './css/hakim-seasonal-pages.css?v=1405-12-pages1',
  './css/hakim-themes-polish.css?v=1405-17-ocean3d',
  './assets/img/theme-yalda-bg.jpg',
  './assets/img/theme-nowruz-bg.jpg',
  './assets/img/sofreh-haft-sin.jpg',
  './assets/img/sofreh-yalda.jpg',
  './assets/img/sofreh-haft-sin-v2.jpg',
  './assets/img/kashi-hero-bg.jpg',
  './assets/img/sofreh-yalda-v2.jpg',
  './css/hakim-ui.css?v=1405-08-kashi-light',
  './js/hakim-a11y.js',
  './js/hakim-companion.js',
  './js/hakim-worlds.js',
  './js/hakim-trip.js',
  './js/hakim-logo.js',
  './tools/serve.cjs',
  './js/hakim-cert.js',
  './js/farsi-tazhib.js',
  './css/farsi-cert.css',
  './assets/img/farsi-tazhib-frame.png',
  './assets/img/farsi-tazhib-frame-v3.jpg',
  './js/hakim-map-motion.js',
  './js/hakim-play-motion.js',
  './js/hakim-visit.js',
  './css/hakim-cert.css',
  './assets/img/hakimestan-logo.svg',
  './assets/img/hakimestan-logo-light.svg',
  './assets/img/hakimestan-logo-stacked.svg',
  './assets/img/hakimestan-emblem.svg',
  './css/hakim-worlds.css',
  './css/hakim-trip.css',
  './css/hakim-tazhib.css',
  './assets/img/tazhib-cert-frame.webp',
  './assets/img/tazhib-shamseh.svg',
  './assets/img/tazhib-ganj-a4.webp',
  './js/hakim-scene-kit.js',
  './css/hakim-scenes.css',
  './js/hakim-security.js',
  './js/hakim-theme.js',
  './js/hakim-sw-register.js',
  './js/hakim-read-aloud.js',
  './js/hakim-read-seq.js',
  './js/hakim-read-clips.js',
  './js/hakim-lips.js'
];

/* ── صفحات کلیدی که پیش‌بارگذاری می‌شوند (سبک‌ها) ──────────── */
const PREFETCH_PAGES = [
  './videos.html',
  './judges.html',
  './install-pwa.html',
  './privacy.html',
  './math-learning.html',
  './motaleat.html',
  './js/motaleat-film-shelf.js',
  './oloom.html',
  './farsi.html',
  './games/math-geometry.html',
  './games/math-decimals.html',
  './games/math-decimals-teacher.html',
  './games/math-decimals/style.css',
  './games/math-decimals/data.js',
  './games/math-decimals/presentation.js',
  './games/math-decimals/diagnose.js',
  './games/math-decimals/display.js',
  './games/math-decimals/app.js',
  './games/math-decimals/workshop.js',
  './games/math-decimals/narration.js',
  './games/math-decimals/audio/tenths.mp3',
  './games/math-decimals/audio/place.mp3',
  './games/math-decimals/audio/line.mp3',
  './games/math-decimals/audio/compare.mp3',
  './games/math-decimals/audio/add.mp3',
  './games/math-decimals/audio/subtract.mp3',
  './games/math-decimals/audio/repeat.mp3',
  './games/math-decimals/audio/multiply.mp3',
  './games/math-decimals/audio/product-column.mp3',
  './games/math-decimals/audio/scale.mp3',
  './games/math-decimals/audio/market.mp3',
  './games/math-fasl2.html',
  './games/math-nesbat.html',
  './games/math-olgoha.html',
  './games/math-learning-1.html',
  './games/math-time-mission.html',
  './games/kohan-diyar.html',
  './games/teacher.html',
  './games/kohan-diyar/march.js',
  './games/kohan-diyar/march.css',
  './games/kohan-diyar/atlas.css',
  './games/kohan-diyar/kohan-art.css',
  './games/hakim-quest.html',
  './games/hakim-cards.html',
  './games/hakim-treasure.html',
  './games/jadval-hekmat.html',
  './games/snake-ladder.html',
  './games/snake-ladder-online.html',
  './games/mancheh-online.html',
  './games/end-song.js',
  './games/lab2d.html',
  './games/lab2d-from-lesson.js',
  './games/farsi5-vocab.html',
  './games/farsi5-vocab/fx.css',
  './games/farsi5-vocab/trip.js',
  './games/farsi5-vocab/fx.js',
  './games/math-measurement.html',
  './games/math-measurement/style.css',
  './games/math-measurement/data.js',
  './games/math-measurement/app.js',
  './games/math-measurement/city.js',
  './games/math-stats.html',
  './games/math-stats/style.css',
  './games/math-stats/data.js',
  './games/math-stats/app.js',
  './games/math-stats/wheel.js',
  './games/math-adad.html',
  './games/math-adad/style.css',
  './games/math-adad/data.js',
  './games/math-adad/kit.js',
  './games/math-adad/arcade.js',
  './games/math-adad/app.js',
  './games/farsi5-hamava.html',
  './games/farsi5-hamava/style.css',
  './games/farsi5-hamava/data.js',
  './games/farsi5-hamava/lessons.js',
  './games/farsi5-hamava/book.js',
  './games/farsi5-hamava/audio/ch1-kh-vav.mp3',
  './games/farsi5-hamava/audio/ch2-sin-sad-se.mp3',
  './games/farsi5-hamava/audio/ch3-te-ta.mp3',
  './games/farsi5-hamava/audio/ch4-ze-group.mp3',
  './games/farsi5-hamava/audio/ch5-he-ayn.mp3',
  './games/farsi5-hamava/audio/ch6-editor.mp3',
  './games/farsi5-hamava/app.js',
  './games/khat5-qalam.html',
  './games/khat5-qalam/style.css',
  './games/khat5-qalam/data.js',
  './games/khat5-qalam/hero-script.js',
  './games/khat5-qalam/app.js',
  './games/khat5-qalam/trip.js',
  './games/khat5-qalam/qalam-nastaliq.woff2',
  './games/khat5-qalam/OFL.txt',
  './games/math-chapter/engine.css',
  './games/math-chapter/tazhib.js',
  './games/math-chapter/img/tazhib-frame.jpg',
  './games/math-chapter/engine.js',
  './games/math-chapter/ch1.js',
  './games/math-ch1-end.html',
  './games/math-chapter/ch2.js',
  './games/math-ch2-end.html',
  './games/math-chapter/ch3.js',
  './games/math-ch3-end.html',
  './games/math-chapter/ch4.js',
  './games/math-ch4-end.html',
  './games/math-chapter/ch5.js',
  './games/math-ch5-end.html',
  './games/math-chapter/ch6.js',
  './games/math-ch6-end.html',
  './games/math-chapter/ch7.js',
  './games/math-ch7-end.html',
  './games/riazi5/engine.css',
  './games/riazi5/engine.js',
  './games/riazi5-p86.html',
  './games/riazi5/d86/data.js',
  './games/riazi5/d86/lesson.js',
  './games/riazi5-p88.html',
  './games/riazi5/d88/data.js',
  './games/riazi5/d88/lesson.js',
  './games/riazi5-p90.html',
  './games/riazi5/d90/data.js',
  './games/riazi5/d90/lesson.js',
  './games/math-film-darsad.html',
  './games/math-film/engine.css',
  './games/math-film/engine.js',
  './games/math-film/anim-kit.js',
  './games/math-film/darsad/data.js',
  './games/math-film/darsad/anim.js',
  './games/math-film-markab.html',
  './games/math-film/markab/data.js',
  './games/math-film/markab/anim.js',
  './games/math-film/markab/img/f01.jpg',
  './games/math-film/markab/img/f02.jpg',
  './games/math-film/markab/img/f03.jpg',
  './games/math-film/markab/img/f04.jpg',
  './games/math-film/markab/img/f05.jpg',
  './games/math-film/markab/img/f06.jpg',
  './games/math-film/markab/img/f07.jpg',
  './games/math-film/markab/img/f08.jpg',
  './games/math-film/markab/img/f09.jpg',
  './games/math-film-kasr40.html',
  './games/math-film/kasr40/data.js',
  './games/math-film/kasr40/anim.js',
  './games/math-film-jam51.html',
  './games/math-film/jam51/data.js',
  './games/math-film/jam51/anim.js',
  './games/math-film-zarb53.html',
  './games/math-film/zarb53/data.js',
  './games/math-film/zarb53/anim.js',
  './games/math-film-taqsim59.html',
  './games/math-film/taqsim59/data.js',
  './games/math-film/taqsim59/anim.js',
  './games/math-film-makhlut66.html',
  './games/math-film/makhlut66/data.js',
  './games/math-film/makhlut66/anim.js',
  './games/math-film-morur2.html',
  './games/math-film/morur2/data.js',
  './games/math-film/morur2/anim.js',
  './games/math-film-nesbat78.html',
  './games/math-film/nesbat78/data.js',
  './games/math-film/nesbat78/anim.js',
  './games/math-film-nesbat80.html',
  './games/math-film/nesbat80/data.js',
  './games/math-film/nesbat80/anim.js',
  './games/math-film-nesbat82.html',
  './games/math-film/nesbat82/data.js',
  './games/math-film/nesbat82/anim.js',
  './games/math-film-nesbat84.html',
  './games/math-film/nesbat84/data.js',
  './games/math-film/nesbat84/anim.js',
  './games/math-film-reading38.html',
  './games/math-film/reading38/data.js',
  './games/math-film/reading38/anim.js',
  './games/math-film-reading102.html',
  './games/math-film/reading102/data.js',
  './games/math-film/reading102/anim.js',
  './games/math-film-reading156.html',
  './games/math-film/reading156/data.js',
  './games/math-film/reading156/anim.js',
  './games/math-film-p185-forest.html',
  './games/math-film/p185-forest/data.js',
  './games/math-film/p185-forest/player.js',
  './games/math-film/p185-forest/a/s00.mp3',
  './games/math-film/p185-forest/a/s01.mp3',
  './games/math-film/p185-forest/a/s02.mp3',
  './games/math-film/p185-forest/a/s03.mp3',
  './games/math-film/p185-forest/a/s04.mp3',
  './games/math-film-tarkib95.html',
  './games/math-film/tarkib95/data.js',
  './games/math-film/tarkib95/anim.js',
  './games/math-film/tarkib95/img/f01.jpg',
  './games/math-film/tarkib95/img/f02.jpg',
  './games/math-film/tarkib95/img/f03.jpg',
  './games/math-film/tarkib95/img/f04.jpg',
  './games/math-film/tarkib95/img/f05.jpg',
  './games/math-film/tarkib95/img/f06.jpg',
  './games/math-film/tarkib95/img/f07.jpg',
  './games/math-film/tarkib95/img/f08.jpg',
  './games/math-film/tarkib95/img/f09.jpg',
  './games/motaleat-film-goruh.html',
  './games/math-film/goruh/data.js',
  './games/math-film/goruh/img/q01.jpg',
  './games/math-film/goruh/img/q02.jpg',
  './games/math-film/goruh/img/q03.jpg',
  './games/math-film/goruh/img/q04.jpg',
  './games/math-film/goruh/img/q05.jpg',
  './games/math-film/goruh/img/q06.jpg',
  './games/math-film/goruh/img/q07.jpg',
  './games/math-film/goruh/img/q08.jpg',
  './games/math-film/goruh/img/q09.jpg',
  './games/math-film/goruh/img/q10.jpg',
  './games/math-film/goruh/img/q11.jpg',
  './games/math-film/goruh/img/q12.jpg',
  './games/math-film/goruh/img/q13.jpg',
  './games/math-film/goruh/img/q14.jpg',
  './games/math-film/goruh/img/q15.jpg',
  './games/math-film/goruh/img/q16.jpg',
  './games/math-film/goruh/img/q17.jpg',
  './games/motaleat-film-hamdeli.html',
  './games/math-film/hamdeli/data.js',
  './games/math-film/hamdeli/img/q01.jpg',
  './games/math-film/hamdeli/img/q02.jpg',
  './games/math-film/hamdeli/img/q03.jpg',
  './games/math-film/hamdeli/img/q04.jpg',
  './games/math-film/hamdeli/img/q05.jpg',
  './games/math-film/hamdeli/img/q06.jpg',
  './games/math-film/hamdeli/img/q07.jpg',
  './games/motaleat-film-ehsasat.html',
  './games/math-film/ehsasat/data.js',
  './games/math-film/ehsasat/art/bees.jpg',
  './games/math-film/ehsasat/art/comfort.jpg',
  './games/math-film/ehsasat/art/family.jpg',
  './games/math-film/ehsasat/art/farewell.jpg',
  './games/math-film/ehsasat/art/joy.jpg',
  './games/math-film/ehsasat/art/prize.jpg',
  './games/math-film/ehsasat/art/safety.jpg',
  './games/math-film/ehsasat/art/surprise.jpg',
  './games/math-film/ehsasat/art/television.jpg',
  './games/math-film/ehsasat/art/trusted.jpg',
  './games/math-film/ehsasat/img/q01.jpg',
  './games/math-film/ehsasat/img/q02.jpg',
  './games/math-film/ehsasat/img/q03.jpg',
  './games/math-film/ehsasat/img/q04.jpg',
  './games/math-film/ehsasat/img/q05.jpg',
  './games/math-film/ehsasat/img/q06.jpg',
  './games/math-film/ehsasat/img/q07.jpg',
  './games/math-film/ehsasat/img/q08.jpg',
  './games/math-film/ehsasat/img/q09.jpg',
  './games/math-film/ehsasat/img/q10.jpg',
  './games/math-film/ehsasat/img/q11.jpg',
  './games/math-film/ehsasat/img/q12.jpg',
  './games/math-film/ehsasat/img/q13.jpg',
  './games/math-film/ehsasat/img/q14.jpg',
  './games/math-film/ehsasat/img/q15.jpg',
  './games/math-film/ehsasat/img/q16.jpg',
  './games/math-film/ehsasat/img/q17.jpg',
  './games/math-film/ehsasat/img/q18.jpg',
  './games/math-film/ehsasat/img/q19.jpg',
  './games/math-film/ehsasat/img/q20.jpg',
  './games/math-film/ehsasat/img/q21.jpg',
  './games/motaleat-film-ertebat.html',
  './games/math-film/ertebat/data.js',
  './games/math-film/ertebat/art/bus.jpg',
  './games/math-film/ertebat/art/classroom.jpg',
  './games/math-film/ertebat/art/courtyard.jpg',
  './games/math-film/ertebat/art/family.jpg',
  './games/math-film/ertebat/art/father.jpg',
  './games/math-film/ertebat/art/feelings.jpg',
  './games/math-film/ertebat/art/gesture.jpg',
  './games/math-film/ertebat/art/library.jpg',
  './games/math-film/ertebat/art/phone.jpg',
  './games/math-film/ertebat/art/privacy.jpg',
  './games/math-film/ertebat/img/q01.jpg',
  './games/math-film/ertebat/img/q03.jpg',
  './games/math-film/ertebat/img/q04.jpg',
  './games/math-film/ertebat/img/q05.jpg',
  './games/math-film/ertebat/img/q06.jpg',
  './games/math-film/ertebat/img/q07.jpg',
  './games/math-film/ertebat/img/q08.jpg',
  './games/math-film/ertebat/img/q09.jpg',
  './games/math-film/ertebat/img/q10.jpg',
  './games/math-film/ertebat/img/q11.jpg',
  './games/math-film/ertebat/img/q12.jpg',
  './games/math-film/ertebat/img/q13.jpg',
  './games/math-film/ertebat/img/q14.jpg',
  './games/math-film/ertebat/img/q15.jpg',
  './games/math-film/ertebat/img/q16.jpg',
  './games/math-film/ertebat/img/q17.jpg',
  './games/math-film/ertebat/img/q18.jpg',
  './games/math-film/ertebat/img/q19.jpg',
  './games/math-film/ertebat/img/q20.jpg',
  './games/math-film-morur3.html',
  './games/math-film/morur3/data.js',
  './games/math-film/morur3/anim.js',
  './games/math-film-taqaron.html',
  './games/math-film/taqaron/data.js',
  './games/math-film/taqaron/anim.js',
  './games/math-film-markazi.html',
  './games/math-film/markazi/data.js',
  './games/math-film/markazi/anim.js',
  './games/math-film-zavieh.html',
  './games/math-film/zavieh/data.js',
  './games/math-film/zavieh/anim.js',
  './games/math-film-chandzeli.html',
  './games/math-film/chandzeli/data.js',
  './games/math-film-morur4.html',
  './games/math-film/morur4/data.js',
  './games/math-film-ashari.html',
  './games/math-film/ashari/data.js',
  './games/math-film-jamashari.html',
  './games/math-film/jamashari/data.js',
  './games/math-film-tafriq.html',
  './games/math-film/tafriq/data.js',
  './games/math-film-zarbashari.html',
  './games/math-film/zarbashari/data.js',
  './games/math-film/zarbashari/anim.js',
  './games/math-film-morur5.html',
  './games/math-film/morur5/data.js',
  './games/math-film/morur5/anim.js',
  './games/math-film-lozi.html',
  './games/math-film/lozi/data.js',
  './games/math-film/lozi/anim.js',
  './games/math-film-mohit.html',
  './games/math-film/mohit/data.js',
  './games/math-film/mohit/anim.js',
  './games/math-film-hajm.html',
  './games/math-film/hajm/data.js',
  './games/math-film/hajm/anim.js',
  './games/math-film-ganjayesh.html',
  './games/math-film/ganjayesh/data.js',
  './games/math-film/ganjayesh/anim.js',
  './games/math-film-morur6.html',
  './games/math-film/morur6/data.js',
  './games/math-film/morur6/anim.js',
  './games/math-film-dadasara.html',
  './games/math-film/dadasara/data.js',
  './games/math-film/dadasara/anim.js',
  './games/math-film-miangin.html',
  './games/math-film/miangin/data.js',
  './games/math-film/miangin/anim.js',
  './games/math-film-ehtemal.html',
  './games/math-film-morur7.html',
  './games/math-film-yadavari.html',
  './games/math-film/ehtemal/data.js',
  './games/math-film/morur7/data.js',
  './games/math-film/yadavari/data.js',
  './games/math-film/ehtemal/anim.js',
  './games/math-film/morur7/anim.js',
  './games/math-film/yadavari/anim.js',
  './games/math-film-miliard.html',
  './games/math-film/miliard/data.js',
  './games/math-film/miliard/anim.js',
  './games/math-film-morakab.html',
  './games/math-film/morakab/data.js',
  './games/math-film/morakab/anim.js',
  './games/math-film-morakab27.html',
  './games/math-film/morakab27/data.js',
  './games/math-film/morakab27/anim.js',
  './games/math-film-morakab28.html',
  './games/math-film/morakab28/data.js',
  './games/math-film/morakab28/anim.js',
  './games/math-film-morakab29.html',
  './games/math-film/morakab29/data.js',
  './games/math-film/morakab29/anim.js',
  './games/math-film-olgo30.html',
  './games/math-film/olgo30/data.js',
  './games/math-film/olgo30/anim.js',
  './games/math-film-olgo32.html',
  './games/math-film/olgo32/data.js',
  './games/math-film/olgo32/anim.js',
  './games/math-film-olgo34.html',
  './games/math-film/olgo34/data.js',
  './games/math-film/olgo34/anim.js',
  './games/math-film-morur135.html',
  './games/math-film/morur135/data.js',
  './games/math-film/morur135/anim.js',
  './games/math-film-morur137.html',
  './games/math-film/morur137/data.js',
  './games/math-film/morur137/anim.js',
  './games/farsi-film-d01.html',
  './games/farsi-film/engine.css',
  './games/farsi-film/engine.js',
  './games/farsi-film/d01/data.js',
  './games/farsi-film/d01/img/art-theatre.jpg',
  './games/farsi-film/d01/img/art-sprout.jpg',
  './games/farsi-film/d01/img/art-hush.jpg',
  './games/farsi-film/d01/img/art-lake-reader.jpg',
  './games/farsi-film/d01/img/art-seasons.jpg',
  './games/farsi-film-d02.html',
  './games/farsi-film/d02/data.js',
  './games/farsi-film/d02/img/q26.jpg',
  './games/farsi-film/d02/img/q27.jpg',
  './games/farsi-film/d02/img/q28.jpg',
  './games/farsi-film/d02/img/q29.jpg',
  './games/farsi-film/d02/img/q30.jpg',
  './games/farsi-film/d02/img/q31.jpg',
  './games/farsi-film/d02/img/q32.jpg',
  './games/farsi-film/d02/img/art-garden.jpg',
  './games/farsi-film/d02/img/art-butterfly.jpg',
  './games/farsi-film/d02/img/art-walnut.jpg',
  './games/farsi-film-d03.html',
  './games/farsi-film/d03/data.js',
  './games/farsi-film/d03/img/q33.jpg',
  './games/farsi-film/d03/img/q34.jpg',
  './games/farsi-film/d03/img/q35.jpg',
  './games/farsi-film/d03/img/q36.jpg',
  './games/farsi-film/d03/img/q37.jpg',
  './games/farsi-film/d03/img/q38.jpg',
  './games/farsi-film/d03/img/q39.jpg',
  './games/farsi-film/d03/img/q40.jpg',
  './games/farsi-film/d03/img/art-hospital.jpg',
  './games/farsi-film/d03/img/art-razi-study.jpg',
  './games/farsi-film/d03/img/art-wisdom.jpg',
  './games/farsi-film-d04.html',
  './games/farsi-film/d04/data.js',
  './games/farsi-film/d04/img/q42.jpg',
  './games/farsi-film/d04/img/q43.jpg',
  './games/farsi-film/d04/img/q44.jpg',
  './games/farsi-film/d04/img/q45.jpg',
  './games/farsi-film/d04/img/art-merchant.jpg',
  './games/farsi-film/d04/img/art-seed.jpg',
  './games/farsi-film/d04/img/art-firefly.jpg',
  './games/farsi-film/d04/img/art-listening.jpg',
  './games/farsi-film-d05.html',
  './games/farsi-film/d05/data.js',
  './games/farsi-film/d05/img/q46.jpg',
  './games/farsi-film/d05/img/q47.jpg',
  './games/farsi-film/d05/img/q48.jpg',
  './games/farsi-film/d05/img/q49.jpg',
  './games/farsi-film/d05/img/q50.jpg',
  './games/farsi-film/d05/img/q51.jpg',
  './games/farsi-film/d05/img/q52.jpg',
  './games/farsi-film/d05/img/q53.jpg',
  './games/farsi-film/d05/img/art-gourd.jpg',
  './games/farsi-film/d05/img/art-empty-pot.jpg',
  './games/farsi-film/d05/img/art-cunning.jpg',
  './games/farsi-film-d06.html',
  './games/farsi-film/d06/data.js',
  './games/farsi-film/d06/img/q54.jpg',
  './games/farsi-film/d06/img/q55.jpg',
  './games/farsi-film/d06/img/q56.jpg',
  './games/farsi-film/d06/img/q57.jpg',
  './games/farsi-film/d06/img/q58.jpg',
  './games/farsi-film/d06/img/q59.jpg',
  './games/farsi-film/d06/img/q60.jpg',
  './games/farsi-film/d06/img/art-anthem.jpg',
  './games/farsi-film/d06/img/art-language.jpg',
  './games/farsi-film/d06/img/art-iran-poem.jpg',
  // D07: open-ended lesson «فرهنگ بومی (۱)»; no fixed passage or answer key.
  './games/farsi-film-d07.html',
  './games/farsi-film/d07/data.js',
  './games/farsi-film/d07/a/s00.mp3',
  './games/farsi-film/d07/a/s01.mp3',
  './games/farsi-film/d07/a/s02.mp3',
  './games/farsi-film/d07/a/s03.mp3',
  './games/farsi-film/d07/a/s04.mp3',
  './games/farsi-film/d07/a/s05.mp3',
  './games/farsi-film/d07/a/s06.mp3',
  './games/farsi-film/d07/a/s07.mp3',
  './games/farsi-film/d07/a/s08.mp3',
  './games/farsi-film/d07/a/s09.mp3',
  './games/farsi-film/d07/a/s10.mp3',
  './games/farsi-film/d07/img/q125.jpg',
  './games/farsi-film/d07/img/q126.jpg',
  './games/farsi-film/d07/img/art-local-conversation.jpg',
  './games/farsi-film/d07/img/art-local-notes.jpg',
  './games/farsi-film/d07/img/art-local-review.jpg',
  './games/farsi-film/d07/img/art-local-study.jpg',
  './games/farsi-film/d07/img/art-local-writing.jpg',
  './games/farsi-film-d08.html',
  './games/farsi-film/d08/data.js',
  './games/farsi-film/d08/a/s00.mp3',
  './games/farsi-film/d08/a/s01.mp3',
  './games/farsi-film/d08/a/s02.mp3',
  './games/farsi-film/d08/a/s03.mp3',
  './games/farsi-film/d08/a/s04.mp3',
  './games/farsi-film/d08/a/s05.mp3',
  './games/farsi-film/d08/a/s06.mp3',
  './games/farsi-film/d08/a/s07.mp3',
  './games/farsi-film/d08/a/s08.mp3',
  './games/farsi-film/d08/a/s09.mp3',
  './games/farsi-film/d08/a/s10.mp3',
  './games/farsi-film/d08/a/s11.mp3',
  './games/farsi-film/d08/a/s12.mp3',
  './games/farsi-film/d08/a/s13.mp3',
  './games/farsi-film/d08/a/s14.mp3',
  './games/farsi-film/d08/a/s15.mp3',
  './games/farsi-film/d08/img/q61.jpg',
  './games/farsi-film/d08/img/q62.jpg',
  './games/farsi-film/d08/img/q63.jpg',
  './games/farsi-film/d08/img/q64.jpg',
  './games/farsi-film/d08/img/q65.jpg',
  './games/farsi-film/d08/img/q66.jpg',
  './games/farsi-film/d08/img/q67.jpg',
  './games/farsi-film/d08/img/q68.jpg',
  './games/farsi-film/d08/img/q69.jpg',
  './games/farsi-film/d08/img/q70.jpg',
  './games/farsi-film/d08/img/q71.jpg',
  './games/farsi-film/d08/img/q72.jpg',
  './games/farsi-film/d08/img/art-pass-v2.jpg',
  './games/farsi-film/d08/img/art-rocks-v2.jpg',
  './games/farsi-film/d08/img/art-encirclement-v1.jpg',
  './games/farsi-film/d08/img/art-raisali-coast.jpg',
  './games/farsi-film/d08/img/art-raisali-v2.jpg',
  './games/farsi-film/d08/img/art-vatan-dosti.jpg',
  './games/farsi-film-d09.html',
  './games/farsi-film/d09/data.js',
  './games/farsi-film/d09/a/s00.mp3',
  './games/farsi-film/d09/a/s01.mp3',
  './games/farsi-film/d09/a/s02.mp3',
  './games/farsi-film/d09/a/s03.mp3',
  './games/farsi-film/d09/a/s04.mp3',
  './games/farsi-film/d09/a/s05.mp3',
  './games/farsi-film/d09/a/s06.mp3',
  './games/farsi-film/d09/a/s07.mp3',
  './games/farsi-film/d09/a/s08.mp3',
  './games/farsi-film/d09/a/s09.mp3',
  './games/farsi-film/d09/img/q73.jpg',
  './games/farsi-film/d09/img/q74.jpg',
  './games/farsi-film/d09/img/q75.jpg',
  './games/farsi-film/d09/img/q76.jpg',
  './games/farsi-film/d09/img/q77.jpg',
  './games/farsi-film/d09/img/q78.jpg',
  './games/farsi-film/d09/img/q79.jpg',
  './games/farsi-film/d09/img/q80.jpg',
  './games/farsi-film/d09/img/art-bookshop.jpg',
  './games/farsi-film/d09/img/art-namavaran.jpg',
  './games/farsi-film/d09/img/art-language.jpg',
  './games/farsi-film/d09/img/art-fox-flight.jpg',
  './games/farsi-film/d09/img/art-omid.jpg',
  './games/farsi-film-d10.html',
  './games/farsi-film/d10/data.js',
  './games/farsi-film/d10/a/s00.mp3',
  './games/farsi-film/d10/a/s01.mp3',
  './games/farsi-film/d10/a/s02.mp3',
  './games/farsi-film/d10/a/s03.mp3',
  './games/farsi-film/d10/a/s04.mp3',
  './games/farsi-film/d10/a/s05.mp3',
  './games/farsi-film/d10/a/s06.mp3',
  './games/farsi-film/d10/a/s07.mp3',
  './games/farsi-film/d10/a/s08.mp3',
  './games/farsi-film/d10/a/s09.mp3',
  './games/farsi-film/d10/a/s10.mp3',
  './games/farsi-film/d10/img/q81.jpg',
  './games/farsi-film/d10/img/q82.jpg',
  './games/farsi-film/d10/img/q83.jpg',
  './games/farsi-film/d10/img/q84.jpg',
  './games/farsi-film/d10/img/q85.jpg',
  './games/farsi-film/d10/img/art-window.jpg',
  './games/farsi-film/d10/img/art-studio.jpg',
  './games/farsi-film/d10/img/art-deer.jpg',
  './games/farsi-film/d10/img/art-deer-sketch.jpg',
  './games/farsi-film/d10/img/art-legacy.jpg',
  './games/farsi-film/d10/img/art-clues.jpg',
  './games/farsi-film/d10/img/art-stage.jpg',
  './games/farsi-film-d11.html',
  './games/farsi-film/d11/data.js',
  './games/farsi-film/d11/a/s00.mp3',
  './games/farsi-film/d11/a/s01.mp3',
  './games/farsi-film/d11/a/s02.mp3',
  './games/farsi-film/d11/a/s03.mp3',
  './games/farsi-film/d11/a/s04.mp3',
  './games/farsi-film/d11/a/s05.mp3',
  './games/farsi-film/d11/a/s06.mp3',
  './games/farsi-film/d11/a/s07.mp3',
  './games/farsi-film/d11/a/s08.mp3',
  './games/farsi-film/d11/a/s09.mp3',
  './games/farsi-film/d11/a/s10.mp3',
  './games/farsi-film/d11/img/q86.jpg',
  './games/farsi-film/d11/img/q87.jpg',
  './games/farsi-film/d11/img/q88.jpg',
  './games/farsi-film/d11/img/q89.jpg',
  './games/farsi-film/d11/img/q90.jpg',
  './games/farsi-film/d11/img/q91.jpg',
  './games/farsi-film/d11/img/art-city.jpg',
  './games/farsi-film/d11/img/art-ink.jpg',
  './games/farsi-film/d11/img/art-court.jpg',
  './games/farsi-film/d11/img/art-basin.jpg',
  './games/farsi-film/d11/img/art-basin-drop.jpg',
  './games/farsi-film/d11/img/art-observatory.jpg',
  './games/farsi-film-d12.html',
  './games/farsi-film/d12/data.js',
  './games/farsi-film/d12/a/s00.mp3',
  './games/farsi-film/d12/a/s01.mp3',
  './games/farsi-film/d12/a/s02.mp3',
  './games/farsi-film/d12/a/s03.mp3',
  './games/farsi-film/d12/a/s04.mp3',
  './games/farsi-film/d12/a/s05.mp3',
  './games/farsi-film/d12/a/s06.mp3',
  './games/farsi-film/d12/a/s07.mp3',
  './games/farsi-film/d12/a/s08.mp3',
  './games/farsi-film/d12/a/s09.mp3',
  './games/farsi-film/d12/a/s10.mp3',
  './games/farsi-film/d12/img/q92.jpg',
  './games/farsi-film/d12/img/q93.jpg',
  './games/farsi-film/d12/img/q94.jpg',
  './games/farsi-film/d12/img/q95.jpg',
  './games/farsi-film/d12/img/q96.jpg',
  './games/farsi-film/d12/img/q97.jpg',
  './games/farsi-film/d12/img/q98.jpg',
  './games/farsi-film/d12/img/q99.jpg',
  './games/farsi-film/d12/img/art-culture.jpg',
  './games/farsi-film/d12/img/art-zal.jpg',
  './games/farsi-film/d12/img/art-simorgh.jpg',
  './games/farsi-film/d12/img/art-simorgh-nest.jpg',
  './games/farsi-film/d12/img/art-reunion.jpg',
  './games/farsi-film/d12/img/art-avicenna.jpg',
  './games/farsi-film-d13.html',
  './games/farsi-film/d13/data.js',
  './games/farsi-film/d13/a/s00.mp3',
  './games/farsi-film/d13/a/s01.mp3',
  './games/farsi-film/d13/a/s02.mp3',
  './games/farsi-film/d13/a/s03.mp3',
  './games/farsi-film/d13/a/s04.mp3',
  './games/farsi-film/d13/a/s05.mp3',
  './games/farsi-film/d13/a/s06.mp3',
  './games/farsi-film/d13/a/s07.mp3',
  './games/farsi-film/d13/a/s08.mp3',
  './games/farsi-film/d13/a/s09.mp3',
  './games/farsi-film/d13/a/s10.mp3',
  './games/farsi-film/d13/img/q100.jpg',
  './games/farsi-film/d13/img/q101.jpg',
  './games/farsi-film/d13/img/q102.jpg',
  './games/farsi-film/d13/img/q103.jpg',
  './games/farsi-film/d13/img/q104.jpg',
  './games/farsi-film/d13/img/q105.jpg',
  './games/farsi-film/d13/img/q106.jpg',
  './games/farsi-film/d13/img/q107.jpg',
  './games/farsi-film/d13/img/q108.jpg',
  './games/farsi-film/d13/img/q109.jpg',
  './games/farsi-film/d13/img/art-shop.jpg',
  './games/farsi-film/d13/img/art-visitor.jpg',
  './games/farsi-film/d13/img/art-visitor-message.jpg',
  './games/farsi-film/d13/img/art-rain.jpg',
  './games/farsi-film/d13/img/art-spring.jpg',
  // D14’s remote official listening source is linked in its scene; its answers remain intentionally open until that recording is reviewed.
  './games/farsi-film-d14.html',
  './games/farsi-film/d14/data.js',
  './games/farsi-film/d14/a/s01.mp3',
  './games/farsi-film/d14/a/s02.mp3',
  './games/farsi-film/d14/a/s03.mp3',
  './games/farsi-film/d14/a/s04.mp3',
  './games/farsi-film/d14/a/s05.mp3',
  './games/farsi-film/d14/a/s06.mp3',
  './games/farsi-film/d14/a/s07.mp3',
  './games/farsi-film/d14/a/s08.mp3',
  './games/farsi-film/d14/a/s09.mp3',
  './games/farsi-film/d14/a/s10.mp3',
  './games/farsi-film/d14/img/q110.jpg',
  './games/farsi-film/d14/img/q111.jpg',
  './games/farsi-film/d14/img/q112.jpg',
  './games/farsi-film/d14/img/q113.jpg',
  './games/farsi-film/d14/img/q114.jpg',
  './games/farsi-film/d14/img/art-rescue.jpg',
  './games/farsi-film/d14/img/art-false-fear.jpg',
  './games/farsi-film/d14/img/art-false-fear-light.jpg',
  './games/farsi-film/d14/img/art-moral-courage.jpg',
  './games/farsi-film/d14/img/art-coin-listening.jpg',
  // D15: pages 111–120, poem, story and Saadi’s hikayat.
  './games/farsi-film-d15.html',
  './games/farsi-film/d15/data.js',
  './games/farsi-film/d15/a/s01.mp3',
  './games/farsi-film/d15/a/s02.mp3',
  './games/farsi-film/d15/a/s03.mp3',
  './games/farsi-film/d15/a/s04.mp3',
  './games/farsi-film/d15/a/s05.mp3',
  './games/farsi-film/d15/a/s06.mp3',
  './games/farsi-film/d15/a/s07.mp3',
  './games/farsi-film/d15/a/s08.mp3',
  './games/farsi-film/d15/a/s09.mp3',
  './games/farsi-film/d15/a/s10.mp3',
  './games/farsi-film/d15/img/q115.jpg',
  './games/farsi-film/d15/img/q116.jpg',
  './games/farsi-film/d15/img/q117.jpg',
  './games/farsi-film/d15/img/q118.jpg',
  './games/farsi-film/d15/img/q119.jpg',
  './games/farsi-film/d15/img/q120.jpg',
  './games/farsi-film/d15/img/q121.jpg',
  './games/farsi-film/d15/img/q122.jpg',
  './games/farsi-film/d15/img/q123.jpg',
  './games/farsi-film/d15/img/q124.jpg',
  './games/farsi-film/d15/img/art-kajestan-storm.jpg',
  './games/farsi-film/d15/img/art-kajestan-seedlings.jpg',
  './games/farsi-film/d15/img/art-kajestan-seedlings-rain.jpg',
  './games/farsi-film/d15/img/art-life-journey.jpg',
  './games/farsi-film/d15/img/art-life-reflection.jpg',
  './games/farsi-film/d15/img/art-life-grandfather.jpg',
  './games/farsi-film/d15/img/art-saadi-hikayat.jpg',
  // D16: «وقتی بوعلی کودک بود», pages 122–129.
  './games/farsi-film-d16.html',
  './games/farsi-film/d16/data.js',
  './games/farsi-film/d16/a/s00.mp3',
  './games/farsi-film/d16/a/s01.mp3',
  './games/farsi-film/d16/a/s02.mp3',
  './games/farsi-film/d16/a/s03.mp3',
  './games/farsi-film/d16/a/s04.mp3',
  './games/farsi-film/d16/a/s05.mp3',
  './games/farsi-film/d16/a/s06.mp3',
  './games/farsi-film/d16/a/s07.mp3',
  './games/farsi-film/d16/a/s08.mp3',
  './games/farsi-film/d16/a/s09.mp3',
  './games/farsi-film/d16/a/s10.mp3',
  './games/farsi-film/d16/img/q127.jpg',
  './games/farsi-film/d16/img/q128.jpg',
  './games/farsi-film/d16/img/q129.jpg',
  './games/farsi-film/d16/img/q130.jpg',
  './games/farsi-film/d16/img/q131.jpg',
  './games/farsi-film/d16/img/q132.jpg',
  './games/farsi-film/d16/img/q133.jpg',
  './games/farsi-film/d16/img/q134.jpg',
  './games/farsi-film/d16/img/art-avicenna-inquiry.jpg',
  './games/farsi-film/d16/img/art-avicenna-mother.jpg',
  './games/farsi-film/d16/img/art-avicenna-observation.jpg',
  './games/farsi-film/d16/img/art-avicenna-study.jpg',
  './games/farsi-film/d16/img/art-avicenna-study-light.jpg',
  './games/farsi-film/d16/img/art-spring-stone.jpg',
  // D17: «کار و تلاش», pages 130–140.
  './games/farsi-film-d17.html',
  './games/farsi-film/d17/data.js',
  './games/farsi-film/d17/a/s00.mp3',
  './games/farsi-film/d17/a/s01.mp3',
  './games/farsi-film/d17/a/s02.mp3',
  './games/farsi-film/d17/a/s03.mp3',
  './games/farsi-film/d17/a/s04.mp3',
  './games/farsi-film/d17/a/s05.mp3',
  './games/farsi-film/d17/a/s06.mp3',
  './games/farsi-film/d17/a/s07.mp3',
  './games/farsi-film/d17/a/s08.mp3',
  './games/farsi-film/d17/a/s09.mp3',
  './games/farsi-film/d17/a/s10.mp3',
  './games/farsi-film/d17/img/q135.jpg',
  './games/farsi-film/d17/img/q136.jpg',
  './games/farsi-film/d17/img/q137.jpg',
  './games/farsi-film/d17/img/q138.jpg',
  './games/farsi-film/d17/img/q139.jpg',
  './games/farsi-film/d17/img/q140.jpg',
  './games/farsi-film/d17/img/q141.jpg',
  './games/farsi-film/d17/img/q142.jpg',
  './games/farsi-film/d17/img/q143.jpg',
  './games/farsi-film/d17/img/q144.jpg',
  './games/farsi-film/d17/img/q145.jpg',
  './games/farsi-film/d17/img/art-biruni-learning.jpg',
  './games/farsi-film/d17/img/art-biruni-question.jpg',
  './games/farsi-film/d17/img/art-niayesh-garden.jpg',
  './games/farsi-film/d17/img/art-solomon-ant.jpg',
  './games/farsi-film/d17/img/art-young-pilgrim.jpg',
  './games/farsi-film/d17/img/art-young-pilgrim-honesty.jpg',
  './games/oloom5/engine.css',
  './games/oloom5/engine.js',
  './games/oloom5/tazhib.js',
  './games/oloom5-d01.html',
  './games/oloom5/d01/data.js',
  './games/oloom5/d01/steps.js',
  './games/oloom5/d01/lesson.js',
  './games/oloom5-d02.html',
  './games/oloom5/d02/data.js',
  './games/oloom5/d02/steps.js',
  './games/oloom5/d02/lesson.js',
  './games/oloom5-d03.html',
  './games/oloom5/d03/data.js',
  './games/oloom5/d03/steps.js',
  './games/oloom5/d03/lesson.js',
  './games/oloom5-d04.html',
  './games/oloom5/d04/data.js',
  './games/oloom5/d04/steps.js',
  './games/oloom5/d04/lesson.js',
  './games/oloom5-d05.html',
  './games/oloom5-d06.html',
  './games/oloom5-d07.html',
  './games/oloom5-d08.html',
  './games/oloom5-d09.html',
  './games/oloom5-d10.html',
  './games/oloom5-d11.html',
  './games/oloom5-d12.html',
  './games/oloom5/d05/data.js',
  './games/oloom5/d05/lesson.js',
  './games/oloom5/d05/steps.js',
  './games/oloom5/d06/data.js',
  './games/oloom5/d06/lesson.js',
  './games/oloom5/d06/steps.js',
  './games/oloom5/d07/data.js',
  './games/oloom5/d07/lesson.js',
  './games/oloom5/d07/steps.js',
  './games/oloom5/d08/data.js',
  './games/oloom5/d08/lesson.js',
  './games/oloom5/d08/steps.js',
  './games/oloom5/d09/data.js',
  './games/oloom5/d09/lesson.js',
  './games/oloom5/d09/steps.js',
  './games/oloom5/d10/data.js',
  './games/oloom5/d10/lesson.js',
  './games/oloom5/d10/steps.js',
  './games/oloom5/d11/data.js',
  './games/oloom5/d11/lesson.js',
  './games/oloom5/d11/steps.js',
  './games/oloom5/d12/data.js',
  './games/oloom5/d12/steps.js',
  './games/oloom5/d12/lesson.js',
  './games/quran5-bagh.html',
  './games/quran5-bagh/style.css',
  './games/quran5-bagh/data.js',
  './games/quran5-bagh/app.js',
  './games/quran5-bagh/trip.js',
  './games/quran5-bagh/tazhib.js',
  // Negaresh 5, lesson 1: printed pp. 8–11, «تماشاخانه».
  './games/negaresh5-c01.html',
  './games/negaresh5/ch1/data.js',
  './games/negaresh5/ch1/activities.js',
  './games/negaresh5-c02.html',
  './games/negaresh5/ch2/data.js',
  './games/negaresh5/ch2/activities.js',
  './games/negaresh5-c03.html',
  './games/negaresh5/ch3/data.js',
  './games/negaresh5/ch3/activities.js',
  './games/negaresh5-c04.html',
  './games/negaresh5/ch4/data.js',
  './games/negaresh5/ch4/activities.js',
  './games/negaresh5-c05.html',
  './games/negaresh5/ch5/data.js',
  './games/negaresh5/ch5/activities.js',
  './games/negaresh5-c06.html',
  './games/negaresh5/ch6/data.js',
  './games/negaresh5/ch6/activities.js',
  './games/negaresh5-d01.html',
  './games/negaresh5/audio/ok.mp3',
  './games/negaresh5/audio/no.mp3',
  './games/negaresh5/engine.css',
  './games/negaresh5/progress.js',
  './games/negaresh5/engine.js',
  './games/negaresh5/visuals.css',
  './games/negaresh5/visuals.js',
  './games/negaresh5/d01/film.css',
  './games/negaresh5/film-polish.css',
  './games/negaresh5/d01/data.js',
  './games/negaresh5/d01/data.json',
  './games/negaresh5/d01/film-data.js',
  './games/negaresh5/d01/film-lesson.js',
  './games/negaresh5/d01/img/art-hero-kids.jpg',
  './games/negaresh5/d01/img/autumn-forest.jpg',
  './games/negaresh5/d01/img/connecting-sentences.png',
  './games/negaresh5/d01/img/day-night.png',
  './games/negaresh5/d01/img/hakim-studio.png',
  './games/negaresh5/d01/img/scattered-letters.png',
  './games/negaresh5/d01/img/waterfall-garden.png',
  './games/negaresh5/d01/img/book-p08.jpg',
  './games/negaresh5/d01/img/book-p09.jpg',
  './games/negaresh5/d01/img/book-p10.jpg',
  './games/negaresh5/d01/img/book-p11.jpg',
  './games/negaresh5/d01/img/snowy-mountain.jpg',
  './games/negaresh5/d01/a/intro.mp3',
  './games/negaresh5/d01/a/summary.mp3',
  './games/negaresh5/d01/a/a1-question.mp3',
  './games/negaresh5/d01/a/a1-concept.mp3',
  './games/negaresh5/d01/a/a1-answer.mp3',
  './games/negaresh5/d01/a/a1-reason.mp3',
  './games/negaresh5/d01/a/a2-question.mp3',
  './games/negaresh5/d01/a/a2-concept.mp3',
  './games/negaresh5/d01/a/a2-answer.mp3',
  './games/negaresh5/d01/a/a2-reason.mp3',
  './games/negaresh5/d01/a/a3-question.mp3',
  './games/negaresh5/d01/a/a3-concept.mp3',
  './games/negaresh5/d01/a/a3-answer.mp3',
  './games/negaresh5/d01/a/a3-reason.mp3',
  './games/negaresh5/d01/a/a4-question.mp3',
  './games/negaresh5/d01/a/a4-concept.mp3',
  './games/negaresh5/d01/a/a4-answer.mp3',
  './games/negaresh5/d01/a/a4-reason.mp3',
  './games/negaresh5/d01/a/a5-question.mp3',
  './games/negaresh5/d01/a/a5-concept.mp3',
  './games/negaresh5/d01/a/a5-answer.mp3',
  './games/negaresh5/d01/a/a5-reason.mp3',
  './games/negaresh5/d01/a/a6-question.mp3',
  './games/negaresh5/d01/a/a6-concept.mp3',
  './games/negaresh5/d01/a/a6-answer.mp3',
  './games/negaresh5/d01/a/a6-reason.mp3',
  // Negaresh 5, lesson 2: printed pp. 12–16, «فضلِ خدا».
  './games/negaresh5-d02.html',
  './games/negaresh5/d02/film.css',
  './games/negaresh5/d02/data.js',
  './games/negaresh5/d02/data.json',
  './games/negaresh5/d02/film-data.js',
  './games/negaresh5/d02/film-lesson.js',
  './games/negaresh5/d02/img/art-hero-kids.jpg',
  './games/negaresh5/d02/img/lesson-art.jpg',
  './games/negaresh5/d02/img/bird-branch.jpg',
  './games/negaresh5/d02/img/book-p12.jpg',
  './games/negaresh5/d02/img/book-p13.jpg',
  './games/negaresh5/d02/img/book-p14.jpg',
  './games/negaresh5/d02/img/book-p15.jpg',
  './games/negaresh5/d02/img/book-p16.jpg',
  './games/negaresh5/d02/img/copying-model.jpg',
  './games/negaresh5/d02/img/lesson-cover.jpg',
  './games/negaresh5/d02/img/letter-diagram.jpg',
  './games/negaresh5/d02/img/odd-word-groups.jpg',
  './games/negaresh5/d02/img/poem-garden.jpg',
  './games/negaresh5/d02/img/punctuation-model.jpg',
  './games/negaresh5/d02/img/reading-form.jpg',
  './games/negaresh5/d02/img/review-flower.jpg',
  './games/negaresh5/d02/img/story-page.jpg',
  './games/negaresh5/d02/a/intro.mp3',
  './games/negaresh5/d02/a/summary.mp3',
  './games/negaresh5/d02/a/a1-question.mp3',
  './games/negaresh5/d02/a/a1-concept.mp3',
  './games/negaresh5/d02/a/a1-answer.mp3',
  './games/negaresh5/d02/a/a1-reason.mp3',
  './games/negaresh5/d02/a/a2-question.mp3',
  './games/negaresh5/d02/a/a2-concept.mp3',
  './games/negaresh5/d02/a/a2-answer.mp3',
  './games/negaresh5/d02/a/a2-reason.mp3',
  './games/negaresh5/d02/a/a3-question.mp3',
  './games/negaresh5/d02/a/a3-concept.mp3',
  './games/negaresh5/d02/a/a3-answer.mp3',
  './games/negaresh5/d02/a/a3-reason.mp3',
  './games/negaresh5/d02/a/a4-question.mp3',
  './games/negaresh5/d02/a/a4-concept.mp3',
  './games/negaresh5/d02/a/a4-answer.mp3',
  './games/negaresh5/d02/a/a4-reason.mp3',
  './games/negaresh5/d02/a/a5-question.mp3',
  './games/negaresh5/d02/a/a5-concept.mp3',
  './games/negaresh5/d02/a/a5-answer.mp3',
  './games/negaresh5/d02/a/a5-reason.mp3',
  './games/negaresh5/d02/a/a6-question.mp3',
  './games/negaresh5/d02/a/a6-concept.mp3',
  './games/negaresh5/d02/a/a6-answer.mp3',
  './games/negaresh5/d02/a/a6-reason.mp3',
  './games/negaresh5/d02/a/a7-question.mp3',
  './games/negaresh5/d02/a/a7-concept.mp3',
  './games/negaresh5/d02/a/a7-answer.mp3',
  './games/negaresh5/d02/a/a7-reason.mp3',
  './games/negaresh5/d02/a/a8-question.mp3',
  './games/negaresh5/d02/a/a8-concept.mp3',
  './games/negaresh5/d02/a/a8-answer.mp3',
  './games/negaresh5/d02/a/a8-reason.mp3',
  './games/negaresh5/d02/a/a9-question.mp3',
  './games/negaresh5/d02/a/a9-concept.mp3',
  './games/negaresh5/d02/a/a9-answer.mp3',
  './games/negaresh5/d02/a/a9-reason.mp3',
  // End Negaresh 5, lesson 2.
  // Negaresh 5, lesson 3: printed pp. 18–22, «رازی و ساخت بیمارستان».
  './games/negaresh5-d03.html',
  './games/negaresh5/d03/film.css',
  './games/negaresh5/d03/data.js',
  './games/negaresh5/d03/data.json',
  './games/negaresh5/d03/film-data.js',
  './games/negaresh5/d03/film-lesson.js',
  './games/negaresh5/d03/img/art-hero-kids.jpg',
  './games/negaresh5/d03/img/lesson-art.jpg',
  './games/negaresh5/d03/img/book-p18.jpg',
  './games/negaresh5/d03/img/book-p19.jpg',
  './games/negaresh5/d03/img/book-p20.jpg',
  './games/negaresh5/d03/img/book-p21.jpg',
  './games/negaresh5/d03/img/book-p22.jpg',
  './games/negaresh5/d03/a/intro.mp3',
  './games/negaresh5/d03/a/summary.mp3',
  './games/negaresh5/d03/a/a1-question.mp3',
  './games/negaresh5/d03/a/a1-concept.mp3',
  './games/negaresh5/d03/a/a1-answer.mp3',
  './games/negaresh5/d03/a/a1-reason.mp3',
  './games/negaresh5/d03/a/a2-question.mp3',
  './games/negaresh5/d03/a/a2-concept.mp3',
  './games/negaresh5/d03/a/a2-answer.mp3',
  './games/negaresh5/d03/a/a2-reason.mp3',
  './games/negaresh5/d03/a/a3-question.mp3',
  './games/negaresh5/d03/a/a3-concept.mp3',
  './games/negaresh5/d03/a/a3-answer.mp3',
  './games/negaresh5/d03/a/a3-reason.mp3',
  './games/negaresh5/d03/a/a4-question.mp3',
  './games/negaresh5/d03/a/a4-concept.mp3',
  './games/negaresh5/d03/a/a4-answer.mp3',
  './games/negaresh5/d03/a/a4-reason.mp3',
  './games/negaresh5/d03/a/a5-question.mp3',
  './games/negaresh5/d03/a/a5-concept.mp3',
  './games/negaresh5/d03/a/a5-answer.mp3',
  './games/negaresh5/d03/a/a5-reason.mp3',
  // End Negaresh 5, lesson 3.
  // Negaresh 5, lesson 4: printed pp. 23–26, «بازرگان و پسران».
  './games/negaresh5-d04.html',
  './games/negaresh5/d04/film.css',
  './games/negaresh5/d04/data.js',
  './games/negaresh5/d04/data.json',
  './games/negaresh5/d04/film-data.js',
  './games/negaresh5/d04/film-lesson.js',
  './games/negaresh5/d04/img/art-hero-kids.jpg',
  './games/negaresh5/d04/img/lesson-art.jpg',
  './games/negaresh5/d04/img/book-p23.jpg',
  './games/negaresh5/d04/img/book-p24.jpg',
  './games/negaresh5/d04/img/book-p25.jpg',
  './games/negaresh5/d04/img/book-p26.jpg',
  './games/negaresh5/d04/a/intro.mp3',
  './games/negaresh5/d04/a/summary.mp3',
  './games/negaresh5/d04/a/a1-question.mp3',
  './games/negaresh5/d04/a/a1-concept.mp3',
  './games/negaresh5/d04/a/a1-answer.mp3',
  './games/negaresh5/d04/a/a2-question.mp3',
  './games/negaresh5/d04/a/a2-concept.mp3',
  './games/negaresh5/d04/a/a2-answer.mp3',
  './games/negaresh5/d04/a/a3-question.mp3',
  './games/negaresh5/d04/a/a3-concept.mp3',
  './games/negaresh5/d04/a/a3-answer.mp3',
  './games/negaresh5/d04/a/a4-question.mp3',
  './games/negaresh5/d04/a/a4-concept.mp3',
  './games/negaresh5/d04/a/a4-answer.mp3',
  // End Negaresh 5, lesson 4.
  // Negaresh 5, lesson 5: printed pp. 27–30, «چنار و کدوبُن».
  './games/negaresh5-d05.html',
  './games/negaresh5/d05/film.css',
  './games/negaresh5/d05/data.js',
  './games/negaresh5/d05/data.json',
  './games/negaresh5/d05/film-data.js',
  './games/negaresh5/d05/film-lesson.js',
  './games/negaresh5/d05/visuals.js',
  './games/negaresh5/d05/img/art-hero-kids.jpg',
  './games/negaresh5/d05/img/book-p27.jpg',
  './games/negaresh5/d05/img/book-p28.jpg',
  './games/negaresh5/d05/img/book-p29.jpg',
  './games/negaresh5/d05/img/book-p30.jpg',
  './games/negaresh5/d05/img/lesson-art.jpg',
  './games/negaresh5/d05/img/spelling-art.jpg',
  './games/negaresh5/d05/img/bird-fish-art.jpg',
  './games/negaresh5/d05/img/poem-story-art.jpg',
  './games/negaresh5/d05/a/intro.mp3',
  './games/negaresh5/d05/a/summary.mp3',
  './games/negaresh5/d05/a/a1-question.mp3',
  './games/negaresh5/d05/a/a1-concept.mp3',
  './games/negaresh5/d05/a/a1-answer.mp3',
  './games/negaresh5/d05/a/a2-question.mp3',
  './games/negaresh5/d05/a/a2-concept.mp3',
  './games/negaresh5/d05/a/a2-answer.mp3',
  './games/negaresh5/d05/a/a3-question.mp3',
  './games/negaresh5/d05/a/a3-concept.mp3',
  './games/negaresh5/d05/a/a3-answer.mp3',
  './games/negaresh5/d05/a/a4-question.mp3',
  './games/negaresh5/d05/a/a4-concept.mp3',
  './games/negaresh5/d05/a/a4-answer.mp3',
  // End Negaresh 5, lesson 5.
  // Negaresh 5, lessons 6–17: dedicated film-only lessons.
  './games/negaresh5-d06.html',
  './games/negaresh5/d06/film.css',
  './games/negaresh5/d06/data.js',
  './games/negaresh5/d06/data.json',
  './games/negaresh5/d06/film-data.js',
  './games/negaresh5/d06/film-lesson.js',
  './games/negaresh5/d06/visuals.js',
  './games/negaresh5/d06/img/art-hero-kids.jpg',
  './games/negaresh5/d06/img/summary.jpg',
  './games/negaresh5/d06/img/act-a1.jpg',
  './games/negaresh5/d06/img/act-a2.jpg',
  './games/negaresh5/d06/img/act-a3.jpg',
  './games/negaresh5/d06/img/book-p34.jpg',
  './games/negaresh5/d06/img/book-p35.jpg',
  './games/negaresh5/d06/img/book-p36.jpg',
  './games/negaresh5/d06/img/book-p37.jpg',
  './games/negaresh5/d06/a/intro.mp3',
  './games/negaresh5/d06/a/summary.mp3',
  './games/negaresh5/d06/a/a1-question.mp3',
  './games/negaresh5/d06/a/a1-concept.mp3',
  './games/negaresh5/d06/a/a1-answer.mp3',
  './games/negaresh5/d06/a/a2-question.mp3',
  './games/negaresh5/d06/a/a2-concept.mp3',
  './games/negaresh5/d06/a/a2-answer.mp3',
  './games/negaresh5/d06/a/a3-question.mp3',
  './games/negaresh5/d06/a/a3-concept.mp3',
  './games/negaresh5/d06/a/a3-answer.mp3',
  './games/negaresh5-d07.html',
  './games/negaresh5/d07/film.css',
  './games/negaresh5/d07/data.js',
  './games/negaresh5/d07/data.json',
  './games/negaresh5/d07/film-data.js',
  './games/negaresh5/d07/film-lesson.js',
  './games/negaresh5/d07/visuals.js',
  './games/negaresh5/d07/img/art-hero-kids.jpg',
  './games/negaresh5/d07/img/summary.jpg',
  './games/negaresh5/d07/img/act-a1.jpg',
  './games/negaresh5/d07/img/book-p38.jpg',
  './games/negaresh5/d07/img/book-p39.jpg',
  './games/negaresh5/d07/a/intro.mp3',
  './games/negaresh5/d07/a/summary.mp3',
  './games/negaresh5/d07/a/a1-question.mp3',
  './games/negaresh5/d07/a/a1-concept.mp3',
  './games/negaresh5/d07/a/a1-answer.mp3',
  './games/negaresh5-d08.html',
  './games/negaresh5/d08/film.css',
  './games/negaresh5/d08/data.js',
  './games/negaresh5/d08/data.json',
  './games/negaresh5/d08/film-data.js',
  './games/negaresh5/d08/film-lesson.js',
  './games/negaresh5/d08/visuals.js',
  './games/negaresh5/d08/img/art-hero-kids.jpg',
  './games/negaresh5/d08/img/summary.jpg',
  './games/negaresh5/d08/img/act-a1.jpg',
  './games/negaresh5/d08/img/act-a2.jpg',
  './games/negaresh5/d08/img/act-a3.jpg',
  './games/negaresh5/d08/img/book-p40.jpg',
  './games/negaresh5/d08/img/book-p41.jpg',
  './games/negaresh5/d08/img/book-p42.jpg',
  './games/negaresh5/d08/img/book-p43.jpg',
  './games/negaresh5/d08/img/book-p44.jpg',
  './games/negaresh5/d08/img/book-p45.jpg',
  './games/negaresh5/d08/img/book-p46.jpg',
  './games/negaresh5/d08/a/intro.mp3',
  './games/negaresh5/d08/a/summary.mp3',
  './games/negaresh5/d08/a/a1-question.mp3',
  './games/negaresh5/d08/a/a1-concept.mp3',
  './games/negaresh5/d08/a/a1-answer.mp3',
  './games/negaresh5/d08/a/a2-question.mp3',
  './games/negaresh5/d08/a/a2-concept.mp3',
  './games/negaresh5/d08/a/a2-answer.mp3',
  './games/negaresh5/d08/a/a3-question.mp3',
  './games/negaresh5/d08/a/a3-concept.mp3',
  './games/negaresh5/d08/a/a3-answer.mp3',
  './games/negaresh5-d09.html',
  './games/negaresh5/d09/film.css',
  './games/negaresh5/d09/data.js',
  './games/negaresh5/d09/data.json',
  './games/negaresh5/d09/film-data.js',
  './games/negaresh5/d09/film-lesson.js',
  './games/negaresh5/d09/visuals.js',
  './games/negaresh5/d09/img/art-hero-kids.jpg',
  './games/negaresh5/d09/img/summary.jpg',
  './games/negaresh5/d09/img/act-a1.jpg',
  './games/negaresh5/d09/img/act-a2.jpg',
  './games/negaresh5/d09/img/act-a3.jpg',
  './games/negaresh5/d09/img/book-p48.jpg',
  './games/negaresh5/d09/img/book-p49.jpg',
  './games/negaresh5/d09/img/book-p50.jpg',
  './games/negaresh5/d09/img/book-p51.jpg',
  './games/negaresh5/d09/img/book-p52.jpg',
  './games/negaresh5/d09/a/intro.mp3',
  './games/negaresh5/d09/a/summary.mp3',
  './games/negaresh5/d09/a/a1-question.mp3',
  './games/negaresh5/d09/a/a1-concept.mp3',
  './games/negaresh5/d09/a/a1-answer.mp3',
  './games/negaresh5/d09/a/a2-question.mp3',
  './games/negaresh5/d09/a/a2-concept.mp3',
  './games/negaresh5/d09/a/a2-answer.mp3',
  './games/negaresh5/d09/a/a3-question.mp3',
  './games/negaresh5/d09/a/a3-concept.mp3',
  './games/negaresh5/d09/a/a3-answer.mp3',
  './games/negaresh5-d10.html',
  './games/negaresh5/d10/film.css',
  './games/negaresh5/d10/data.js',
  './games/negaresh5/d10/data.json',
  './games/negaresh5/d10/film-data.js',
  './games/negaresh5/d10/film-lesson.js',
  './games/negaresh5/d10/visuals.js',
  './games/negaresh5/d10/img/art-hero-kids.jpg',
  './games/negaresh5/d10/img/summary.jpg',
  './games/negaresh5/d10/img/act-a1.jpg',
  './games/negaresh5/d10/img/act-a2.jpg',
  './games/negaresh5/d10/img/act-a3.jpg',
  './games/negaresh5/d10/img/book-p53.jpg',
  './games/negaresh5/d10/img/book-p54.jpg',
  './games/negaresh5/d10/img/book-p55.jpg',
  './games/negaresh5/d10/img/book-p56.jpg',
  './games/negaresh5/d10/a/intro.mp3',
  './games/negaresh5/d10/a/summary.mp3',
  './games/negaresh5/d10/a/a1-question.mp3',
  './games/negaresh5/d10/a/a1-concept.mp3',
  './games/negaresh5/d10/a/a1-answer.mp3',
  './games/negaresh5/d10/a/a2-question.mp3',
  './games/negaresh5/d10/a/a2-concept.mp3',
  './games/negaresh5/d10/a/a2-answer.mp3',
  './games/negaresh5/d10/a/a3-question.mp3',
  './games/negaresh5/d10/a/a3-concept.mp3',
  './games/negaresh5/d10/a/a3-answer.mp3',
  './games/negaresh5-d11.html',
  './games/negaresh5/d11/film.css',
  './games/negaresh5/d11/data.js',
  './games/negaresh5/d11/data.json',
  './games/negaresh5/d11/film-data.js',
  './games/negaresh5/d11/film-lesson.js',
  './games/negaresh5/d11/visuals.js',
  './games/negaresh5/d11/img/art-hero-kids.jpg',
  './games/negaresh5/d11/img/summary.jpg',
  './games/negaresh5/d11/img/act-a1.jpg',
  './games/negaresh5/d11/img/act-a2.jpg',
  './games/negaresh5/d11/img/act-a3.jpg',
  './games/negaresh5/d11/img/book-p57.jpg',
  './games/negaresh5/d11/img/book-p58.jpg',
  './games/negaresh5/d11/img/book-p59.jpg',
  './games/negaresh5/d11/img/book-p60.jpg',
  './games/negaresh5/d11/img/book-p61.jpg',
  './games/negaresh5/d11/a/intro.mp3',
  './games/negaresh5/d11/a/summary.mp3',
  './games/negaresh5/d11/a/a1-question.mp3',
  './games/negaresh5/d11/a/a1-concept.mp3',
  './games/negaresh5/d11/a/a1-answer.mp3',
  './games/negaresh5/d11/a/a2-question.mp3',
  './games/negaresh5/d11/a/a2-concept.mp3',
  './games/negaresh5/d11/a/a2-answer.mp3',
  './games/negaresh5/d11/a/a3-question.mp3',
  './games/negaresh5/d11/a/a3-concept.mp3',
  './games/negaresh5/d11/a/a3-answer.mp3',
  './games/negaresh5-d12.html',
  './games/negaresh5/d12/film.css',
  './games/negaresh5/d12/data.js',
  './games/negaresh5/d12/data.json',
  './games/negaresh5/d12/film-data.js',
  './games/negaresh5/d12/film-lesson.js',
  './games/negaresh5/d12/visuals.js',
  './games/negaresh5/d12/img/art-hero-kids.jpg',
  './games/negaresh5/d12/img/summary.jpg',
  './games/negaresh5/d13/img/summary.jpg',
  './games/negaresh5/d14/img/summary.jpg',
  './games/negaresh5/d15/img/summary.jpg',
  './games/negaresh5/d16/img/summary.jpg',
  './games/negaresh5/d17/img/summary.jpg',
  './games/negaresh5/quiz-audio/c01/q01-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q01-why.mp3',
  './games/negaresh5/quiz-audio/c01/q02-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q02-why.mp3',
  './games/negaresh5/quiz-audio/c01/q03-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q03-why.mp3',
  './games/negaresh5/quiz-audio/c01/q04-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q04-why.mp3',
  './games/negaresh5/quiz-audio/c01/q05-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q05-why.mp3',
  './games/negaresh5/quiz-audio/c01/q06-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q06-why.mp3',
  './games/negaresh5/quiz-audio/c01/q07-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q07-why.mp3',
  './games/negaresh5/quiz-audio/c01/q08-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q08-why.mp3',
  './games/negaresh5/quiz-audio/c01/q09-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q09-why.mp3',
  './games/negaresh5/quiz-audio/c01/q10-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q10-why.mp3',
  './games/negaresh5/quiz-audio/c01/q11-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q11-why.mp3',
  './games/negaresh5/quiz-audio/c01/q12-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q12-why.mp3',
  './games/negaresh5/quiz-audio/c01/q13-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q13-why.mp3',
  './games/negaresh5/quiz-audio/c01/q14-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q14-why.mp3',
  './games/negaresh5/quiz-audio/c01/q15-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q15-why.mp3',
  './games/negaresh5/quiz-audio/c01/q16-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q16-why.mp3',
  './games/negaresh5/quiz-audio/c01/q17-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q17-why.mp3',
  './games/negaresh5/quiz-audio/c01/q18-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q18-why.mp3',
  './games/negaresh5/quiz-audio/c01/q19-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q19-why.mp3',
  './games/negaresh5/quiz-audio/c01/q20-ask.mp3',
  './games/negaresh5/quiz-audio/c01/q20-why.mp3',
  './games/negaresh5/quiz-audio/c02/q01-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q01-why.mp3',
  './games/negaresh5/quiz-audio/c02/q02-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q02-why.mp3',
  './games/negaresh5/quiz-audio/c02/q03-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q03-why.mp3',
  './games/negaresh5/quiz-audio/c02/q04-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q04-why.mp3',
  './games/negaresh5/quiz-audio/c02/q05-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q05-why.mp3',
  './games/negaresh5/quiz-audio/c02/q06-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q06-why.mp3',
  './games/negaresh5/quiz-audio/c02/q07-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q07-why.mp3',
  './games/negaresh5/quiz-audio/c02/q08-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q08-why.mp3',
  './games/negaresh5/quiz-audio/c02/q09-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q09-why.mp3',
  './games/negaresh5/quiz-audio/c02/q10-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q10-why.mp3',
  './games/negaresh5/quiz-audio/c02/q11-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q11-why.mp3',
  './games/negaresh5/quiz-audio/c02/q12-ask.mp3',
  './games/negaresh5/quiz-audio/c02/q12-why.mp3',
  './games/negaresh5/quiz-audio/c03/q01-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q01-why.mp3',
  './games/negaresh5/quiz-audio/c03/q02-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q02-why.mp3',
  './games/negaresh5/quiz-audio/c03/q03-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q03-why.mp3',
  './games/negaresh5/quiz-audio/c03/q04-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q04-why.mp3',
  './games/negaresh5/quiz-audio/c03/q05-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q05-why.mp3',
  './games/negaresh5/quiz-audio/c03/q06-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q06-why.mp3',
  './games/negaresh5/quiz-audio/c03/q07-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q07-why.mp3',
  './games/negaresh5/quiz-audio/c03/q08-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q08-why.mp3',
  './games/negaresh5/quiz-audio/c03/q09-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q09-why.mp3',
  './games/negaresh5/quiz-audio/c03/q10-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q10-why.mp3',
  './games/negaresh5/quiz-audio/c03/q11-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q11-why.mp3',
  './games/negaresh5/quiz-audio/c03/q12-ask.mp3',
  './games/negaresh5/quiz-audio/c03/q12-why.mp3',
  './games/negaresh5/quiz-audio/c04/q01-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q01-why.mp3',
  './games/negaresh5/quiz-audio/c04/q02-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q02-why.mp3',
  './games/negaresh5/quiz-audio/c04/q03-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q03-why.mp3',
  './games/negaresh5/quiz-audio/c04/q04-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q04-why.mp3',
  './games/negaresh5/quiz-audio/c04/q05-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q05-why.mp3',
  './games/negaresh5/quiz-audio/c04/q06-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q06-why.mp3',
  './games/negaresh5/quiz-audio/c04/q07-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q07-why.mp3',
  './games/negaresh5/quiz-audio/c04/q08-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q08-why.mp3',
  './games/negaresh5/quiz-audio/c04/q09-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q09-why.mp3',
  './games/negaresh5/quiz-audio/c04/q10-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q10-why.mp3',
  './games/negaresh5/quiz-audio/c04/q11-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q11-why.mp3',
  './games/negaresh5/quiz-audio/c04/q12-ask.mp3',
  './games/negaresh5/quiz-audio/c04/q12-why.mp3',
  './games/negaresh5/quiz-audio/c05/q01-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q01-why.mp3',
  './games/negaresh5/quiz-audio/c05/q02-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q02-why.mp3',
  './games/negaresh5/quiz-audio/c05/q03-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q03-why.mp3',
  './games/negaresh5/quiz-audio/c05/q04-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q04-why.mp3',
  './games/negaresh5/quiz-audio/c05/q05-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q05-why.mp3',
  './games/negaresh5/quiz-audio/c05/q06-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q06-why.mp3',
  './games/negaresh5/quiz-audio/c05/q07-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q07-why.mp3',
  './games/negaresh5/quiz-audio/c05/q08-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q08-why.mp3',
  './games/negaresh5/quiz-audio/c05/q09-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q09-why.mp3',
  './games/negaresh5/quiz-audio/c05/q10-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q10-why.mp3',
  './games/negaresh5/quiz-audio/c05/q11-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q11-why.mp3',
  './games/negaresh5/quiz-audio/c05/q12-ask.mp3',
  './games/negaresh5/quiz-audio/c05/q12-why.mp3',
  './games/negaresh5/quiz-audio/c06/q01-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q01-why.mp3',
  './games/negaresh5/quiz-audio/c06/q02-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q02-why.mp3',
  './games/negaresh5/quiz-audio/c06/q03-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q03-why.mp3',
  './games/negaresh5/quiz-audio/c06/q04-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q04-why.mp3',
  './games/negaresh5/quiz-audio/c06/q05-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q05-why.mp3',
  './games/negaresh5/quiz-audio/c06/q06-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q06-why.mp3',
  './games/negaresh5/quiz-audio/c06/q07-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q07-why.mp3',
  './games/negaresh5/quiz-audio/c06/q08-ask.mp3',
  './games/negaresh5/quiz-audio/c06/q08-why.mp3',
  './games/negaresh5/game-audio/fb/fb00.mp3',
  './games/negaresh5/game-audio/fb/fb01.mp3',
  './games/negaresh5/game-audio/fb/fb02.mp3',
  './games/negaresh5/game-audio/fb/fb03.mp3',
  './games/negaresh5/game-audio/fb/fb04.mp3',
  './games/negaresh5/game-audio/fb/fb05.mp3',
  './games/negaresh5/game-audio/fb/fb06.mp3',
  './games/negaresh5/game-audio/fb/fb07.mp3',
  './games/negaresh5/game-audio/fb/fb08.mp3',
  './games/negaresh5/game-audio/fb/fb09.mp3',
  './games/negaresh5/game-audio/fb/fb10.mp3',
  './games/negaresh5/game-audio/fb/fb11.mp3',
  './games/negaresh5/game-audio/fb/fb12.mp3',
  './games/negaresh5/game-audio/fb/map.json',
  './games/negaresh5/game-audio/d01-letters.mp3',
  './games/negaresh5/game-audio/d01-pairs.mp3',
  './games/negaresh5/game-audio/d01-connectors.mp3',
  './games/negaresh5/game-audio/d02-diagram.mp3',
  './games/negaresh5/game-audio/d02-pairs.mp3',
  './games/negaresh5/game-audio/d02-punctuation.mp3',
  './games/negaresh5/game-audio/c02-order-memory.mp3',
  './games/negaresh5/game-audio/c02-sort-mood.mp3',
  './games/negaresh5/game-audio/c02-blanks-ha.mp3',
  './games/negaresh5/game-audio/c03-sort-suffix.mp3',
  './games/negaresh5/game-audio/c03-order-word.mp3',
  './games/negaresh5/game-audio/c03-blanks-i.mp3',
  './games/negaresh5/game-audio/c04-sort-words.mp3',
  './games/negaresh5/game-audio/c04-blanks-bio.mp3',
  './games/negaresh5/game-audio/c04-order-paragraph.mp3',
  './games/negaresh5/game-audio/c05-sort-affixes.mp3',
  './games/negaresh5/game-audio/c05-order-parrot.mp3',
  './games/negaresh5/game-audio/c05-blanks-pine.mp3',
  './games/negaresh5/game-audio/c06-grid-words.mp3',
  './games/negaresh5/game-audio/c06-sort-connectors.mp3',
  './games/negaresh5/game-audio/c06-connectors.mp3',
  './games/negaresh5/quiz-audio/phrase-no.mp3',
  './games/negaresh5/quiz-audio/phrase-ok.mp3',
  './games/negaresh5/quiz-audio/map.json',
  './games/negaresh5/d12/img/act-a1.jpg',
  './games/negaresh5/d12/img/act-a2.jpg',
  './games/negaresh5/d12/img/book-p62.jpg',
  './games/negaresh5/d12/img/book-p63.jpg',
  './games/negaresh5/d12/img/book-p64.jpg',
  './games/negaresh5/d12/img/book-p65.jpg',
  './games/negaresh5/d12/img/book-p66.jpg',
  './games/negaresh5/d12/a/intro.mp3',
  './games/negaresh5/d12/a/summary.mp3',
  './games/negaresh5/d12/a/a1-question.mp3',
  './games/negaresh5/d12/a/a1-concept.mp3',
  './games/negaresh5/d12/a/a1-answer.mp3',
  './games/negaresh5/d12/a/a2-question.mp3',
  './games/negaresh5/d12/a/a2-concept.mp3',
  './games/negaresh5/d12/a/a2-answer.mp3',
  './games/negaresh5-d13.html',
  './games/negaresh5/d13/film.css',
  './games/negaresh5/d13/data.js',
  './games/negaresh5/d13/data.json',
  './games/negaresh5/d13/film-data.js',
  './games/negaresh5/d13/film-lesson.js',
  './games/negaresh5/d13/visuals.js',
  './games/negaresh5/d13/img/art-hero-kids.jpg',
  './games/negaresh5/d13/img/act-a3.jpg',
  './games/negaresh5/d13/img/act-a1.jpg',
  './games/negaresh5/d13/img/act-a2.jpg',
  './games/negaresh5/d13/img/book-p68.jpg',
  './games/negaresh5/d13/img/book-p69.jpg',
  './games/negaresh5/d13/img/book-p70.jpg',
  './games/negaresh5/d13/img/book-p71.jpg',
  './games/negaresh5/d13/img/book-p72.jpg',
  './games/negaresh5/d13/a/intro.mp3',
  './games/negaresh5/d13/a/summary.mp3',
  './games/negaresh5/d13/a/a1-question.mp3',
  './games/negaresh5/d13/a/a1-concept.mp3',
  './games/negaresh5/d13/a/a1-answer.mp3',
  './games/negaresh5/d13/a/a2-question.mp3',
  './games/negaresh5/d13/a/a2-concept.mp3',
  './games/negaresh5/d13/a/a2-answer.mp3',
  './games/negaresh5/d13/a/a3-question.mp3',
  './games/negaresh5/d13/a/a3-concept.mp3',
  './games/negaresh5/d13/a/a3-answer.mp3',
  './games/negaresh5-d14.html',
  './games/negaresh5/d14/film.css',
  './games/negaresh5/d14/data.js',
  './games/negaresh5/d14/data.json',
  './games/negaresh5/d14/film-data.js',
  './games/negaresh5/d14/film-lesson.js',
  './games/negaresh5/d14/visuals.js',
  './games/negaresh5/d14/img/art-hero-kids.jpg',
  './games/negaresh5/d14/img/act-a1.jpg',
  './games/negaresh5/d14/img/act-a2.jpg',
  './games/negaresh5/d14/img/act-a3.jpg',
  './games/negaresh5/d14/img/book-p73.jpg',
  './games/negaresh5/d14/img/book-p74.jpg',
  './games/negaresh5/d14/img/book-p75.jpg',
  './games/negaresh5/d14/img/book-p76.jpg',
  './games/negaresh5/d14/a/intro.mp3',
  './games/negaresh5/d14/a/summary.mp3',
  './games/negaresh5/d14/a/a1-question.mp3',
  './games/negaresh5/d14/a/a1-concept.mp3',
  './games/negaresh5/d14/a/a1-answer.mp3',
  './games/negaresh5/d14/a/a2-question.mp3',
  './games/negaresh5/d14/a/a2-concept.mp3',
  './games/negaresh5/d14/a/a2-answer.mp3',
  './games/negaresh5/d14/a/a3-question.mp3',
  './games/negaresh5/d14/a/a3-concept.mp3',
  './games/negaresh5/d14/a/a3-answer.mp3',
  './games/negaresh5-d15.html',
  './games/negaresh5/d15/film.css',
  './games/negaresh5/d15/data.js',
  './games/negaresh5/d15/data.json',
  './games/negaresh5/d15/film-data.js',
  './games/negaresh5/d15/film-lesson.js',
  './games/negaresh5/d15/visuals.js',
  './games/negaresh5/d15/img/art-hero-kids.jpg',
  './games/negaresh5/d15/img/act-a1.jpg',
  './games/negaresh5/d15/img/act-a2.jpg',
  './games/negaresh5/d15/img/act-a3.jpg',
  './games/negaresh5/d15/img/book-p77.jpg',
  './games/negaresh5/d15/img/book-p78.jpg',
  './games/negaresh5/d15/img/book-p79.jpg',
  './games/negaresh5/d15/img/book-p80.jpg',
  './games/negaresh5/d15/img/book-p81.jpg',
  './games/negaresh5/d15/img/book-p82.jpg',
  './games/negaresh5/d15/a/intro.mp3',
  './games/negaresh5/d15/a/summary.mp3',
  './games/negaresh5/d15/a/a1-question.mp3',
  './games/negaresh5/d15/a/a1-concept.mp3',
  './games/negaresh5/d15/a/a1-answer.mp3',
  './games/negaresh5/d15/a/a2-question.mp3',
  './games/negaresh5/d15/a/a2-concept.mp3',
  './games/negaresh5/d15/a/a2-answer.mp3',
  './games/negaresh5/d15/a/a3-question.mp3',
  './games/negaresh5/d15/a/a3-concept.mp3',
  './games/negaresh5/d15/a/a3-answer.mp3',
  './games/negaresh5-d16.html',
  './games/negaresh5/d16/film.css',
  './games/negaresh5/d16/data.js',
  './games/negaresh5/d16/data.json',
  './games/negaresh5/d16/film-data.js',
  './games/negaresh5/d16/film-lesson.js',
  './games/negaresh5/d16/visuals.js',
  './games/negaresh5/d16/img/art-hero-kids.jpg',
  './games/negaresh5/d16/img/act-a1.jpg',
  './games/negaresh5/d16/img/act-a2.jpg',
  './games/negaresh5/d16/img/act-a3.jpg',
  './games/negaresh5/d16/img/book-p84.jpg',
  './games/negaresh5/d16/img/book-p85.jpg',
  './games/negaresh5/d16/img/book-p86.jpg',
  './games/negaresh5/d16/img/book-p87.jpg',
  './games/negaresh5/d16/img/book-p88.jpg',
  './games/negaresh5/d16/a/intro.mp3',
  './games/negaresh5/d16/a/summary.mp3',
  './games/negaresh5/d16/a/a1-question.mp3',
  './games/negaresh5/d16/a/a1-concept.mp3',
  './games/negaresh5/d16/a/a1-answer.mp3',
  './games/negaresh5/d16/a/a2-question.mp3',
  './games/negaresh5/d16/a/a2-concept.mp3',
  './games/negaresh5/d16/a/a2-answer.mp3',
  './games/negaresh5/d16/a/a3-question.mp3',
  './games/negaresh5/d16/a/a3-concept.mp3',
  './games/negaresh5/d16/a/a3-answer.mp3',
  './games/negaresh5-d17.html',
  './games/negaresh5/d17/film.css',
  './games/negaresh5/d17/data.js',
  './games/negaresh5/d17/data.json',
  './games/negaresh5/d17/film-data.js',
  './games/negaresh5/d17/film-lesson.js',
  './games/negaresh5/d17/visuals.js',
  './games/negaresh5/d17/img/art-hero-kids.jpg',
  './games/negaresh5/d17/img/act-a1.jpg',
  './games/negaresh5/d17/img/act-a2.jpg',
  './games/negaresh5/d17/img/act-a3.jpg',
  './games/negaresh5/d17/img/book-p89.jpg',
  './games/negaresh5/d17/img/book-p90.jpg',
  './games/negaresh5/d17/img/book-p91.jpg',
  './games/negaresh5/d17/img/book-p92.jpg',
  './games/negaresh5/d17/img/book-p93.jpg',
  './games/negaresh5/d17/img/book-p94.jpg',
  './games/negaresh5/d17/img/book-p95.jpg',
  './games/negaresh5/d17/img/book-p96.jpg',
  './games/negaresh5/d17/a/intro.mp3',
  './games/negaresh5/d17/a/summary.mp3',
  './games/negaresh5/d17/a/a1-question.mp3',
  './games/negaresh5/d17/a/a1-concept.mp3',
  './games/negaresh5/d17/a/a1-answer.mp3',
  './games/negaresh5/d17/a/a2-question.mp3',
  './games/negaresh5/d17/a/a2-concept.mp3',
  './games/negaresh5/d17/a/a2-answer.mp3',
  './games/negaresh5/d17/a/a3-question.mp3',
  './games/negaresh5/d17/a/a3-concept.mp3',
  './games/negaresh5/d17/a/a3-answer.mp3',
  // End Negaresh 5, lessons 6–17.
  './games/quran5-bagh/audio/afasy/L01-0.mp3',
  './games/negaresh5-dastan.html',
  './games/negaresh5-dastan/style.css',
  './games/negaresh5-dastan/data.js',
  './games/negaresh5-dastan/art.js',
  './games/negaresh5-dastan/book.js',
  './games/negaresh5-dastan/fx.js',
  './games/negaresh5-dastan/map.js',
  './games/negaresh5-dastan/arcade.js',
  './games/negaresh5-dastan/app.js',
  './games/hediyeh5-mehr.html',
  './games/hediyeh5-mehr/style.css',
  './games/hediyeh5-mehr/data.js',
  './games/hediyeh5-mehr/art.js',
  './games/hediyeh5-mehr/app.js',
  './games/hediyeh5-mehr/lips.js',
  './games/hediyeh5-mehr/trip.js',
  './games/iran-geography.html',
  './cert-studio.html',
  './games/iran-geography/style.css',
  './games/iran-geography/map-geo.js',
  './games/iran-geography/iran-map.js',
  './games/iran-geography/data.js',
  './games/iran-geography/art.js',
  './games/iran-geography/trip.js',
  './games/iran-geography/scenes.js',
  './games/iran-geography/scenes2.js',
  './games/iran-geography/arcade.js',
  './games/iran-geography/app.js',
  './games/iran-geography/audio/population.mp3',
  './games/iran-geography/audio/spread.mp3',
  './games/iran-geography/audio/river.mp3',
  './games/iran-geography/audio/watermap.mp3',
  './games/iran-geography/audio/factory.mp3',
  './games/iran-geography/audio/industry.mp3',
  './games/iran-geography/audio/roads.mp3',
  './games/iran-geography/audio/transport.mp3',
  './games/iran-geography/audio/govern.mp3',
  './games/iran-geography/audio/neighbors.mp3',
  './games/jahan-gard.html',
  './games/jahan-gard/style.css',
  './games/jahan-gard/world.js',
  './games/jahan-gard/data.js',
  './games/jahan-gard/art.js',
  './games/jahan-gard/trip.js',
  './games/jahan-gard/scenes12.js',
  './games/jahan-gard/scenes13.js',
  './games/jahan-gard/arcade.js',
  './games/jahan-gard/app.js',
  './games/jahan-gard/audio/solar.mp3',
  './games/jahan-gard/audio/spin.mp3',
  './games/jahan-gard/audio/orbit.mp3',
  './games/jahan-gard/audio/lines.mp3',
  './games/jahan-gard/audio/grid.mp3',
  './games/jahan-gard/audio/ship.mp3',
  './games/jahan-gard/audio/continents.mp3',
  './games/jahan-gard/audio/people.mp3',
  './games/jahan-gard/audio/regions.mp3',
  './games/safar-ziarati.html',
  './games/safar-ziarati/style.css',
  './games/safar-ziarati/map.js',
  './games/safar-ziarati/data.js',
  './games/safar-ziarati/art.js',
  './games/safar-ziarati/scenes.js',
  './games/safar-ziarati/scenes2.js',
  './games/safar-ziarati/arcade.js',
  './games/safar-ziarati/play.js',
  './games/safar-ziarati/trip.js',
  './games/safar-ziarati/app.js',
  './games/safar-ziarati/audio/hajj.mp3',
  './games/safar-ziarati/audio/qibla.mp3',
  './games/safar-ziarati/audio/mecca.mp3',
  './games/safar-ziarati/audio/hijrat.mp3',
  './games/safar-ziarati/audio/madineh.mp3',
  './games/safar-ziarati/audio/iraq.mp3',
  './games/safar-ziarati/audio/iraqlife.mp3',
  './games/safar-ziarati/audio/najaf.mp3',
  './games/safar-ziarati/audio/karbala.mp3',
  './games/mahalle-hamdeli.html',
  './games/mahalle-hamdeli/style.css',
  './games/mahalle-hamdeli/data.js',
  './games/mahalle-hamdeli/art.js',
  './games/mahalle-hamdeli/trip.js',
  './games/mahalle-hamdeli/app.js',
  './games/shahr-ghesseha.html',
  './games/shahr-ghesseha/style.css',
  './games/shahr-ghesseha/data.js',
  './games/shahr-ghesseha/art.js',
  './games/shahr-ghesseha/lips.js',
  './games/shahr-ghesseha/trip.js',
  './games/shahr-ghesseha/app.js',
  './kelasyar.html',
  './masir-yadgiri.html',
  './morur.html',
  './gozaresh-khanevadeh.html',
  './css/hakim-family.css',
  './css/hakim-family-corner.css',
  './js/hakim-family.js',
  './js/morur.js',
  './js/gozaresh.js',
  './azmoon-saz.html',
  './daftar.html',
  './tarh-dars.html',
  './darsgah.html',
  './hqf-converter.html',
  './css/teacher-studios.css',
  './css/teacher-studios-pro.css',
  './css/teacher-workdesk.css',
  './css/teacher-materials.css',
  './js/teacher-workdesk.js',
  './js/teacher-studio-pro.js',
  './js/teacher-studio-appearance.js',
  './assets/teacher-studios/question-atelier.svg',
  './assets/teacher-studios/lesson-atelier.svg',
  './payamresan.html',
  './css/messenger-workspace.css',
  './assets/messenger/conversation-orbit.svg',
  './assets/messenger/stardust.svg',
  './panels/teacher.html',
  './panels/codes.html',
  './css/teacher-workspace.css',
  './assets/teacher/learning-garden.svg',
  './404.html',
  './assessment/decimals-check.html'
];

/* ── آزمایشگاه‌های تعاملی بازی lab2d و دارایی‌های پس‌زمینه ─────
   این فایل‌ها سنگین‌اند و برای نصب اولیهٔ PWA مسدودکننده نیستند
   تا نصب روی اینترنت ضعیف کند نشود؛ وقتی مرورگر بی‌کار می‌شود
   در پس‌زمینه کش می‌شوند تا آفلاین هم کار کنند. */
const LAB_APPS = [
  './games/audio/mission-time-stage-1.mp3',
  './games/audio/mission-time-stage-2.mp3',
  './games/audio/mission-time-stage-3.mp3',
  './games/audio/mission-time-stage-4.mp3',
  './games/audio/mission-time-stage-5.mp3',
  './games/audio/mission-time-stage-6.mp3',
  './games/audio/mission-time-stage-7.mp3',
  './games/audio/mission-time-stage-8.mp3',
  './games/audio/guide-math-fasl2.mp3',
  './games/audio/guide-math-learning-1.mp3',
  './games/audio/guide-math-nesbat.mp3',
  './games/audio/guide-math-olgoha.mp3',
  './assets/audio/games-lab2d-voice-1.mp3',
  './assets/audio/games-lab2d-voice-2.mp3',
  './assets/audio/games-lab2d-voice-3.mp3',
  './assets/audio/games-lab2d-voice-4.mp3',
  './assets/audio/games-lab2d-voice-5.mp3',
  './assets/audio/games-lab2d-friend-ear.mp3',
  './assets/fonts/aref-ruqaa-400.woff2',
  './assets/fonts/aref-ruqaa-700.woff2',
  './assets/fonts/estedad-400.woff2',
  './assets/fonts/estedad-700.woff2',
  './assets/fonts/gandom-400.woff2',
  './assets/fonts/gulzar-400.woff2',
  './assets/fonts/harmattan-400.woff2',
  './assets/fonts/harmattan-700.woff2',
  './assets/fonts/iran-nastaliq-400.woff2',
  './assets/fonts/katibeh-400.woff2',
  './assets/fonts/markazi-text-400.woff2',
  './assets/fonts/markazi-text-700.woff2',
  './assets/fonts/mirza-400.woff2',
  './assets/fonts/mirza-700.woff2',
  './assets/fonts/noto-naskh-arabic-400.woff2',
  './assets/fonts/noto-naskh-arabic-700.woff2',
  './assets/fonts/noto-nastaliq-urdu-400.woff2',
  './assets/fonts/noto-nastaliq-urdu-700.woff2',
  './assets/fonts/parastoo-400.woff2',
  './assets/fonts/parastoo-700.woff2',
  './assets/fonts/sahel-vf.woff2',
  './assets/fonts/samim-400.woff2',
  './assets/fonts/samim-700.woff2',
  './assets/fonts/scheherazade-new-400.woff2',
  './assets/fonts/scheherazade-new-700.woff2',
  './assets/fonts/shabnam-400.woff2',
  './assets/fonts/shabnam-700.woff2',
  './assets/vendor/html2canvas.min.js',
  './assets/vendor/pdf.min.js',
  './assets/vendor/pdf.worker.min.js'
];

const EXTRACTED_IMAGES = [
  './assets/img/cert-frames/eslimi-gold.webp',
  './assets/img/cert-frames/eslimi-lajvard.webp',
  './assets/img/cert-frames/firouzeh.webp',
  './assets/img/cert-frames/gol-morgh.webp',
  './assets/img/cert-frames/kashi.webp',
  './assets/img/cert-frames/lacquer.webp',
  './assets/img/cert-frames/lajvard.webp',
  './assets/img/cert-frames/shahane.webp',
  './assets/img/cert-frames/toranj.webp',
  './assets/img/cert-frames/zomorrod.webp',
  './assets/img/cert-frames/eslimi-firouzeh.webp',
  './assets/img/cert-frames/eslimi-zereshki.webp',
  './assets/img/cert-frames/eslimi-sabz.webp',
  './assets/img/cert-frames/eslimi-siah.webp',
  './assets/img/cert-frames/eslimi-nili.webp',
  './assets/img/cert-frames/eslimi-golbahi.webp',
  './assets/img/cert-frames/eslimi-zar-lachak.webp',
  './assets/img/cert-frames/eslimi-banafsh.webp',
  './assets/img/cert-frames/eslimi-ghahvei.webp',
  './assets/img/cert-frames/eslimi-chandrang.webp',
  './assets/img/cert-frames/thumb/eslimi-gold.webp',
  './assets/img/cert-frames/thumb/eslimi-lajvard.webp',
  './assets/img/cert-frames/thumb/firouzeh.webp',
  './assets/img/cert-frames/thumb/gol-morgh.webp',
  './assets/img/cert-frames/thumb/kashi.webp',
  './assets/img/cert-frames/thumb/lacquer.webp',
  './assets/img/cert-frames/thumb/lajvard.webp',
  './assets/img/cert-frames/thumb/shahane.webp',
  './assets/img/cert-frames/thumb/toranj.webp',
  './assets/img/cert-frames/thumb/zomorrod.webp',
  './assets/img/cert-frames/thumb/eslimi-firouzeh.webp',
  './assets/img/cert-frames/thumb/eslimi-zereshki.webp',
  './assets/img/cert-frames/thumb/eslimi-sabz.webp',
  './assets/img/cert-frames/thumb/eslimi-siah.webp',
  './assets/img/cert-frames/thumb/eslimi-nili.webp',
  './assets/img/cert-frames/thumb/eslimi-golbahi.webp',
  './assets/img/cert-frames/thumb/eslimi-zar-lachak.webp',
  './assets/img/cert-frames/thumb/eslimi-banafsh.webp',
  './assets/img/cert-frames/thumb/eslimi-ghahvei.webp',
  './assets/img/cert-frames/thumb/eslimi-chandrang.webp',
  './assets/img/games-hakim-quest-art.png',
  './assets/img/games-hakim-quest-art-2.png',
  './assets/img/games-kohan-diyar-art.png',
  './assets/img/games-kohan-diyar-art-2.png',
  './assets/img/games-kohan-diyar-art-3.png',
  './assets/img/games-kohan-diyar-art-4.png',
  './assets/img/kohan-hero.webp',
  './assets/img/azmoon-desk.webp',
  './assets/img/kohan-cmd-abumuslim.webp',
  './assets/img/kohan-cmd-nizam.webp',
  './assets/img/kohan-cmd-yaghub.webp',
  './assets/img/kohan-cmd-nasir.webp',
  './assets/img/games-math-time-mission-art.jpeg',
  './assets/img/mission-time-history-sundial.jpg',
  './assets/img/mission-time-history-waterclock.jpg',
  './assets/img/mission-time-history-maragha.jpg',
  './assets/img/hamava-page-tazhib.webp',
  './assets/img/hamava-cover.webp'
];

/** پیش‌بارگذاری آرام در زمان بی‌کاری مرورگر */
function prefetchLabApps() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const run = () => {
    (async () => {
      const cache = await caches.open(ASSETS_CACHE);
      for (const url of LAB_APPS) {
        try {
          const hit = await matchSafe(url);
          if (hit) continue;
          await cache.add(new Request(url, { cache: 'reload' }));
        } catch (err) { /* اختیاری: در فرصت بعدی */ }
      }
      const imgCache = await caches.open(IMAGES_CACHE);
      for (const url of EXTRACTED_IMAGES) {
        try {
          const hit = await matchSafe(url);
          if (hit) continue;
          await imgCache.add(new Request(url, { cache: 'reload' }));
        } catch (err) { /* اختیاری */ }
      }
    })();
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 8000 });
  else setTimeout(run, 4000);
}

/* ══════════════════════════════════════════════════════════
   نصب: کش‌کردن پوسته
   ══════════════════════════════════════════════════════════ */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // هر فایل جداگانه تا یک خطای ۴۰۴ کل نصب را خراب نکند
    await Promise.all(SHELL_ASSETS.map(async (url) => {
      try {
        await cache.add(new Request(url, { cache: 'reload' }));
      } catch (err) {
        console.warn('[sw] نصب: ناموفق در کش‌کردن', url, err.message);
      }
    }));

    const pages = await caches.open(PAGES_CACHE);
    await Promise.all(PREFETCH_PAGES.map(async (url) => {
      try {
        await pages.add(new Request(url, { cache: 'reload' }));
      } catch (err) { /* اختیاری */ }
    }));

    await self.skipWaiting();
  })());
});

/* ══════════════════════════════════════════════════════════
   فعال‌سازی: پاک‌سازی کش‌های قدیمی
   ══════════════════════════════════════════════════════════ */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map((name) => {
      if (name.startsWith('hakim-') && !KEEP_CACHES.includes(name)) {
        console.log('[sw] حذف کش قدیمی:', name);
        return caches.delete(name);
      }
      return undefined;
    }));

    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (e) {}
    }

    // کش‌کردن آرام آزمایشگاه‌های تعاملی در وقت بی‌کاری
    prefetchLabApps();
    await self.clients.claim();
  })());
});

/* ══════════════════════════════════════════════════════════
   ابزارهای کمکی
   ══════════════════════════════════════════════════════════ */
// Storage can be unavailable even when the network is healthy.
async function matchSafe(key, options) {
  try { return await caches.match(key, options); } catch { return undefined; }
}

function isMedia(url) {
  return /\.(mp4|webm|ogg|ogv|mov|m4v|mp3|wav|m4a|aac|flac|pdf)$/i.test(url.pathname);
}

function isImage(url) {
  return /\.(png|jpe?g|webp|gif|svg|avif|ico)$/i.test(url.pathname);
}

function isStaticAsset(request, url) {
  return ['style', 'script', 'font', 'manifest', 'worker'].includes(request.destination) ||
         /\.(css|js|mjs|woff2?|ttf|otf|eot|json|webmanifest)$/i.test(url.pathname);
}

function isNavigationRequest(request, url) {
  if (request.mode === 'navigate') return true;
  if (request.destination === 'document') return true;
  return /\.html?$/i.test(url.pathname) || url.pathname.endsWith('/');
}

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    const removeCount = keys.length - maxEntries;
    // قدیمی‌ترین‌ها اول (ترتیب درج)
    for (let i = 0; i < removeCount; i++) {
      await cache.delete(keys[i]);
    }
    console.log(`[sw] ${cacheName}: ${removeCount} مورد قدیمی حذف شد`);
  } catch (e) {}
}

async function putSafe(cacheName, request, response) {
  if (!response || response.status !== 200 || response.redirected ||
      /(?:^|,)\s*(?:no-store|private)\b/i.test(response.headers.get('cache-control') || '')) return false;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
    return true;
  } catch (e) {
    console.warn('[sw] کش‌کردن ناموفق:', e.message);
  }
}

/* ══════════════════════════════════════════════════════════
   راهبردها
   ══════════════════════════════════════════════════════════ */

/** Network-First برای ناوبری صفحه با فالبک آفلاین */
async function handleNavigation(event) {
  const request = event.request;
  try {
    const preload = self.registration.navigationPreload
      ? await event.preloadResponse
      : undefined;
    const response = preload || await fetch(request);
    if (!new URL(request.url).search) await putSafe(PAGES_CACHE, request, response);
    return response;
  } catch (err) {
    const cached = await matchSafe(request);
    if (cached) return cached;
    // A query may contain a class or invitation ID. Use only the plain public HTML as fallback.
    const page = new URL(request.url);
    if (page.search && /\.html?$/i.test(page.pathname)) {
      page.search = '';
      const base = await matchSafe(page.href);
      if (base) return base;
    }

    const offline = await matchSafe('./offline.html');
    if (offline) return offline;

    return new Response(
      '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8">' +
      '<title>آفلاین</title><body style="font-family:Tahoma;background:#0d0a1f;color:#f1ecff;' +
      'display:grid;place-items:center;height:100vh;margin:0;text-align:center">' +
      '<div><h1>اتصال اینترنت قطع است</h1><p>حکیمستان آفلاین در دسترس نیست.</p></div></body></html>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
    );
  }
}

/** Cache-First برای دارایی‌های ایستا */
async function handleAsset(event) {
  const request = event.request;
  // ignoreSearch عمداً حذف شده: لینک‌های نسخه‌دار (مثل lobby.css?v=...)
  // باید نسخهٔ تازه را بیاورند، نه نسخهٔ کهنهٔ کش‌شده را.
  // A refreshed runtime entry takes precedence over the original install-time copy.
  const cached = await matchSafe(request, { cacheName: ASSETS_CACHE }) || await matchSafe(request);
  if (cached) {
    // به‌روزرسانی در پس‌زمینه
    event.waitUntil(fetch(request).then((res) => putSafe(ASSETS_CACHE, request, res)).catch(() => {}));
    return cached;
  }
  try {
    const response = await fetch(request);
    await putSafe(ASSETS_CACHE, request, response);
    return response;
  } catch (err) {
    return new Response('/* آفلاین: فایل در دسترس نیست */', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

/** Cache-First با سقف برای تصاویر */
async function handleImage(request) {
  const cached = await matchSafe(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    await putSafe(IMAGES_CACHE, request, response);
    trimCache(IMAGES_CACHE, MAX_IMAGES);
    return response;
  } catch (err) {
    // تصویر جانگهدار شفاف
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"></svg>';
    return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' }, status: 200 });
  }
}

/* ══════════════════════════════════════════════════════════
   رویداد fetch
   ══════════════════════════════════════════════════════════ */
// Only allowlisted, bundled geometry and decimals clips use cached Range support.
// Other media retain the site's network-only policy.
function isGeometryAudio(url) {
  const prefix = new URL('games/math-geometry/audio/', self.registration.scope);
  if (url.origin !== prefix.origin || !url.pathname.startsWith(prefix.pathname)) return false;
  return /^(?:symmetry|angles|quadrilaterals|mirror|center|rotation|tool-[0-6])\.mp3$/.test(url.pathname.slice(prefix.pathname.length));
}
function isDecimalAudio(url) {
  const prefix=new URL('games/math-decimals/audio/',self.registration.scope);
  return url.origin===prefix.origin&&url.pathname.startsWith(prefix.pathname)&&/^(?:tenths|place|line|compare|add|subtract|repeat|multiply|product-column|scale|market)\.mp3$/.test(url.pathname.slice(prefix.pathname.length));
}
function isTimeMissionAudio(url) {
  const prefix=new URL('games/audio/',self.registration.scope);
  return url.origin===prefix.origin&&url.pathname.startsWith(prefix.pathname)&&/^(?:mission-time-stage-[1-8]|guide-math-(?:fasl2|learning-1|nesbat|olgoha))\.mp3$/.test(url.pathname.slice(prefix.pathname.length));
}
function isExtractedAudio(url) {
  const prefix=new URL('assets/audio/',self.registration.scope);
  return url.origin===prefix.origin&&url.pathname.startsWith(prefix.pathname)&&/^games-lab2d-voice-[1-5]\.mp3$/.test(url.pathname.slice(prefix.pathname.length));
}
// صداهای پیش‌ساختهٔ شهر قصه‌ها + گفتار فارسی حکیم در درسنامه‌های هم‌آواستان و ایران‌گرد کوچک + تلاوت سطرها، خواندن روزانه و سوره‌های تابستانِ باغ آیه‌ها (پس از اولین شنیدن آفلاین)
function isPhase5Audio(url) {
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return false;
  const rel = url.pathname.slice(scope.pathname.length);
  return /^games\/iran-geography\/audio\/m[1-6]-[a-z]+\.mp3$/.test(rel) || /^games\/farsi5-hamava\/audio\/ch[1-6]-[a-z-]+\.mp3$/.test(rel) || /^games\/farsi5-hamava\/audio\/v-(?:ch[1-6]-p\d|f[1-6]-[1-9])\.mp3$/.test(rel) || /^games\/audio\/read\/[0-9a-f]{8}\.mp3$/.test(rel) || /^games\/audio\/read\/num\/(?:v?n\d{1,2}|v?h[1-9]|hz)\.mp3$/.test(rel) || /^games\/math-measurement\/audio\/(?:L\d\d-[sw]|t-[a-z0-9]+-[a-z]+-\d+)\.mp3$/.test(rel) || /^games\/math-stats\/audio\/(?:L\d\d-[sw]|t-[a-z0-9]+-[a-z]+-\d+)\.mp3$/.test(rel) || /^games\/math-adad\/audio\/(?:L\d\d-[sw]|t-[a-z]+-[a-z]+-\d|num-\d{6,12})\.mp3$/.test(rel) || /^games\/hediyeh5-mehr\/audio\/s(?:0\d|1[0-6])-\d\.mp3$/.test(rel) || /^games\/mahalle-hamdeli\/audio\/s(?:0\d|1[01])-(?:\d-\d|l-\d)\.mp3$/.test(rel) || /^games\/shahr-ghesseha\/audio\/s(?:0\d|1[0-7])-(?:learn|\d{1,2}-\d{1,2}|g\d-(?:b\d{1,2}(?:-2)?|about)|(?:t\d|g\dq\d)(?:-w)?)\.mp3$/.test(rel) || /^games\/shahr-ghesseha\/audio\/real\/(?:anthem|ey-iran)\.mp3$/.test(rel) || /^games\/shahr-ghesseha\/audio\/suno\/[a-z-]+\.mp3$/.test(rel) || /^games\/quran5-bagh\/audio\/(?:afasy|husary|minshawi|abdulbaset)\/(?:L(?:0[1-9]|1[0-2])-(?:[0-9]|1[0-9]|m|d[0-9])|S[1-3]-(?:[0-9]|1[0-9]|2[0-4]))\.mp3$/.test(rel) || /^games\/oloom5\/(?:audio\/(?:ok|no)|d(?:0[1-9]|1[0-2])\/a\/s\d{1,2})\.mp3$/.test(rel) || /^games\/riazi5\/(?:audio\/(?:ok|no)|d(?:86|88|90)\/a\/s\d{1,2})\.mp3$/.test(rel) || /^games\/math-film\/(?:kasr40|jam51|zarb53|taqsim59|makhlut66|morur2|nesbat78|nesbat80|nesbat82|nesbat84|reading38|reading102|reading156|darsad|morur3|taqaron|markazi|zavieh|chandzeli|morur4|ashari|jamashari|tafriq|zarbashari|morur5|lozi|mohit|hajm|ganjayesh|morur6|dadasara|miangin|ehtemal|morur7|yadavari|miliard|markab|tarkib95|p185-forest|morakab|morakab27|morakab28|morakab29|olgo30|olgo32|olgo34|morur135|morur137|ertebat|ehsasat|hamdeli|goruh)\/a\/s\d{2}\.mp3$/.test(rel) || /^games\/farsi-film\/d\d{2}\/a\/s\d{2}\.mp3$/.test(rel) || /^games\/negaresh5\/d01\/a\/(?:intro|summary|a[1-6]-(?:concept|answer|reason))\.mp3$/.test(rel) || /^games\/negaresh5\/d02\/a\/(?:intro|summary|a[1-9]-(?:concept|answer|reason))\.mp3$/.test(rel) || /^games\/negaresh5\/d0[3-5]\/a\/(?:intro|summary|a[1-9]-(?:concept|answer|reason))\.mp3$/.test(rel) || /^games\/audio\/suno\/(?:board-win|board-next|quest-win|game-end|bed-journey|bed-play|bed-kohan|hakimestan-anthem|lobby-bed|daily-stamp|year-end|hamdeli-song|mehr-song|treasure-win|oloom5-d(?:0[1-9]|1[0-2])-song)\.mp3$/.test(rel);
}
// پرکردن کش صدا در پس‌زمینه (هر فایل فقط یک بار هم‌زمان دانلود می‌شود)
const audioFills = new Map();
function fillAudioCache(url, net) {
  if (audioFills.has(url)) return audioFills.get(url);
  const req = new Request(url);
  const job = (net ? Promise.resolve(net) : fetch(req)).then(r => putSafe(ASSETS_CACHE, req, r)).catch(() => false).finally(() => audioFills.delete(url));
  audioFills.set(url, job);
  return job;
}
async function handleGeometryAudio(request, event) {
  const full = await matchSafe(request.url);
  const range = request.headers.get('range');
  if (!full || full.status !== 200) {
    // در کش نیست: پاسخ شبکه بی‌درنگ به پخش‌کننده می‌رسد (پخش منتظر دانلود کامل نمی‌ماند)
    // و نسخهٔ کامل برای بار بعد و حالت آفلاین در پس‌زمینه ذخیره می‌شود.
    if (!range) {
      if (audioFills.has(request.url)) {   // همین فایل در حال ذخیره است: دوباره دانلود نکن
        await audioFills.get(request.url);
        const cached = await matchSafe(request.url);
        if (cached && cached.status === 200) return cached;
      }
      const net = await fetch(new Request(request.url));
      if (net && net.status === 200 && !audioFills.has(request.url)) {
        const job = fillAudioCache(request.url, net.clone());
        if (event && event.waitUntil) event.waitUntil(job);
      }
      return net;
    }
    const job = fillAudioCache(request.url);
    if (event && event.waitUntil) event.waitUntil(job);
    return fetch(request);
  }
  if (!range) return full;
  const bytes = await full.arrayBuffer(), size = bytes.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  const invalid = () => new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  if (!match || (!match[1] && !match[2])) return invalid();
  let start, end;
  if (!match[1]) { const suffix = Number(match[2]); if (!Number.isSafeInteger(suffix) || suffix <= 0) return invalid(); start = Math.max(0, size - suffix); end = size - 1; }
  else { start = Number(match[1]); end = match[2] ? Number(match[2]) : size - 1; }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) return invalid();
  end = Math.min(end, size - 1);
  return new Response(bytes.slice(start, end + 1), { status: 206, headers: { 'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end-start+1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // فقط GET کش می‌شود؛ POST/PUT/… مستقیم به شبکه
  if (request.method !== 'GET') return;


  let url;
  try { url = new URL(request.url); } catch (e) { return; }

  // پروتکل‌های غیر http (مثل chrome-extension) نادیده گرفته شوند
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // External APIs and explicitly private requests must never use app storage.
  if (url.origin !== new URL(self.registration.scope).origin || request.cache === 'no-store' || request.headers.has('authorization')) return;

  if (isGeometryAudio(url) || isDecimalAudio(url) || isTimeMissionAudio(url) || isExtractedAudio(url) || isPhase5Audio(url)) { event.respondWith(handleGeometryAudio(request, event).catch(() => new Response('', {status:503}))); return; }
  // سایر Rangeها بدون تغییر به شبکه می‌روند.
  if (request.headers.get('range')) return;

  // ویدیو، صدا و PDF: همیشه شبکه (حجم بالا، پشتیبانی Range)
  if (isMedia(url)) return;

  event.respondWith((async () => {
    try {
      if (isNavigationRequest(request, url)) {
        return await handleNavigation(event);
      }
      if (request.destination === 'image' || isImage(url)) {
        return await handleImage(request);
      }
      if (isStaticAsset(request, url)) {
        return await handleAsset(event);
      }
      // بقیه: شبکه با فالبک کش
      try {
        const res = await fetch(request);
        return res;
      } catch (err) {
        const cached = await matchSafe(request);
        if (cached) return cached;
        throw err;
      }
    } catch (err) {
      console.warn('[sw] خطای fetch:', request.url, err.message);
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  })());
});

/* ══════════════════════════════════════════════════════════
   پیام‌ها از صفحه
   ══════════════════════════════════════════════════════════ */
self.addEventListener('message', (event) => {
  const data = event.data || {};

  switch (data.type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;

    case 'GET_VERSION':
      event.ports[0]?.postMessage({ version: VERSION });
      break;

    case 'CLEAR_CACHES':
      event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names.map((n) => n.startsWith('hakim-') ? caches.delete(n) : null));
        event.ports[0]?.postMessage({ cleared: true });
      })());
      break;

    case 'CACHE_PAGE':
      event.waitUntil((async () => {
        try {
          if (typeof data.url !== 'string') throw new Error('Invalid page');
          const scope = new URL(self.registration.scope);
          const url = new URL(data.url, scope);
          if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) ||
              url.search || (url.pathname !== scope.pathname && !/\.html?$/i.test(url.pathname))) throw new Error('Invalid page');
          const req = new Request(url.href, { cache: 'reload', redirect: 'error' });
          const response = await fetch(req);
          if (!await putSafe(PAGES_CACHE, req, response)) throw new Error('Page not cacheable');
          event.ports[0]?.postMessage({ ok: true });
        } catch (e) {
          event.ports[0]?.postMessage({ ok: false, error: e.message });
        }
      })());
      break;

    case 'CACHE_STATS':
      event.waitUntil((async () => {
        const stats = {};
        for (const name of KEEP_CACHES) {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          stats[name] = keys.length;
        }
        event.ports[0]?.postMessage(stats);
      })());
      break;

    default:
      break;
  }
});

/* ══════════════════════════════════════════════════════════
   همگام‌سازی پس‌زمینه (اختیاری)
   ══════════════════════════════════════════════════════════ */
self.addEventListener('sync', (event) => {
  if (event.tag === 'hakim-sync') {
    event.waitUntil(Promise.resolve());
  }
});

console.log('[sw] حکیمستان', VERSION, 'بارگذاری شد');
