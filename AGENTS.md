# راهنمای ثابت برای دستیارهای کدنویسی (AGENTS.md)

این فایل دستورهای همیشگیِ صاحب پروژه است. هر دستیار هوش مصنوعی که روی این مخزن کار می‌کند، پیش از شروع آن را بخواند و **بدون پرسیدنِ دوباره** رعایت کند.

## صدای گوینده (روایت فیلم درس‌ها و هر متن صوتی)

- **همیشه** از گویندهٔ **فارسیِ ایران (`fa-IR`)** استفاده کن که **زبان محاوره را خوب و طبیعی** می‌گوید.
- مشخّصات انتخاب صدا: زبان `fa-IR` (با زیرتگ منطقه، نه فقط `fa`)، کاربرد `conversational`، صدای مردانه (`masculine`) برای «حکیم».
- این انتخاب را از کاربر **نپرس**؛ اگر ابزار شما برای ساختن صدا لازم دارد یک گوینده ثبت کنید، مستقیم همین مشخّصات را بفرستید.
- در یک جلسهٔ کار، برای همهٔ بخش‌های یک درس **همان یک گوینده** را نگه دار تا صدا یکدست بماند.
- اگر سرویس صدا متنی را رد کرد، متن را از مرز جمله‌ها نصف کن و دو تکّه را با ۰٫۹ ثانیه سکوت به هم بچسبان (ابزار: `soundfile`).

## Narration voice (English summary)

Always use an **Iranian Persian (`fa-IR`) voice that speaks colloquial Persian naturally** — use case `conversational`, masculine voice for «حکیم». Do **not** ask the owner to choose again; register that voice directly. Keep one voice for all parts of a lesson. If the TTS service declines a batch, split it at sentence boundaries and join the halves with 0.9 s of silence.

## چک‌لیست ثابت هر صفحه، بازی یا برنامهٔ تازهٔ سایت

هر صفحه، بازی، درس یا ابزاری که **برای سایت** ساخته می‌شود، بدون پرسیدن همهٔ این موارد را دارد (برنامه‌های درایوی پایین‌تر استثنا هستند). پیش از PR اجرا کن: `node tools/check-page.cjs <مسیر صفحه>`. آزمون `tests/page-checklist.cjs` همین را روی همهٔ صفحه‌های سایت در CI می‌سنجد و صفحهٔ ناقص CI را قرمز می‌کند.

1. **پایهٔ صفحه:** `<html lang="fa" dir="rtl">`، `viewport`، `<title>` و `description` فارسی، `icon.svg`، فونت محلی `css/fonts.css` (بی CDN)، پیوند پرش `skip-link` به `#main`؛ درست در عرض ۳۲۰، ۳۹۰ و ۱۲۸۰ پیکسل.
2. **لایه‌های مشترک** (بعد از ساخت صفحه اجرا کن؛ تکراری نمی‌سازند):
   - `node tools/inject-csp.mjs`: CSP؛ منبع بیرونی تازه اضافه نکن.
   - `node tools/inject-core.mjs`: `css/a11y.css`، `js/hakim-security.js`، `js/hakim-a11y.js`، `js/hakim-sw-register.js`.
   - `node tools/inject-meta.mjs`: canonical، Open Graph و Twitter Card.
3. **حکیم کور:** `hakim-core.js` با مسیر نسبی. شخصیت حکیم، `Hakim.saveAnswer`/`saveSession` و دروازهٔ نام از همین فایل می‌آیند.
   - صفحه‌های `games/` خودکار نام می‌خواهند؛ برای تغییر: `<meta name="hakim-name-gate" content="on|off">`.
   - نام دانش‌آموز را فقط از `HakimStudent.name()` بخوان و پیش از آزمون `HakimStudent.require(cb)` را صدا بزن.
4. **حکیم همراه** (هر بازی یا برنامهٔ آموزشی): `js/hakim-companion.js` بعد از `hakim-core.js`.
   - `HakimCompanion.mount({ gameId, name, intro })` را صدا بزن.
   - واکنش‌ها: `answer(ok)`، `stageDone(title, perfect)` و `finish(text)`.
   - صدای حکیم همان گویندهٔ `fa-IR` بالاست.
5. **پنل معلم: ارسال نتیجه.** شناسهٔ `gameId` ثابت و ASCII و هم‌نام فایل است (مثل `oloom5-d05`).
   - برای هر پاسخ: `HakimCompanion.reportAnswer({ gameId, name, stage, questionId, questionText, studentAnswer, correctAnswer, isCorrect, attempts })`.
   - پایان هر مرحله، بازی یا آزمون: `HakimCompanion.reportStage({ gameId, name, stage, stageId, solved, total, stars, durationSec, startedAt })`.
6. **پنل معلم: نام‌ها** در `panels/teacher.html`:
   - `GAME_NAMES['<gameId>']` با عنوان فارسی؛
   - `<option value="<gameId>">` در فیلتر نتایج (`#fGame`)؛
   - `PAGE_NAMES['games/<file>.html']` برای آمار بازدید.
7. **پنل معلم: دریافت** (اگر بازی سؤال یا آزمون دارد):
   - سؤال‌های آموزگار را با `tpGetQuestions { gameId }` بگیر.
   - با برچسب «سؤال آموزگار» اضافه کن و در `localStorage` نگه دار تا آفلاین هم بیاید.
   - نمونهٔ آماده: `loadTeacherQs` در `games/oloom5/engine.js`.
8. **ردیاب بازدید:** پیش از `</body>`: `<script src="{../}js/hakim-visit.js" defer></script>`. انصراف `hk_no_stats` (صفحهٔ حریم خصوصی) را خودش رعایت می‌کند. اسکریپت درون‌خطی تازه ننویس. **هر صفحه فقط یک ردیاب:** اگر اسکریپت خود صفحه `logVisit` می‌فرستد، `hakim-visit.js` را اضافه نکن، وگرنه آمار دوبار شمرده می‌شود.
9. **راه ورود و بازگشت:**
   - پیوند بازگشت به لابی یا مدرسهٔ مادر (یا `back-to-lobby.js`)؛
   - کارت در لابی (`index.html`) یا صفحهٔ مدرسه؛
   - یک خط در `README.md`.
   - **صفحه‌های مرکزی سایت را هم به‌روز کن** (صاحب پروژه صریحاً خواسته؛ هر بازی، درس یا مدرسهٔ تازه):
     - `js/hakim-family.js` ← فهرست `GAMES` (گذرنامه، «مرور هوشمند»، «بازی روز»، «گزارش خانواده») و همان سطر در `GAMES` صفحهٔ `masir-yadgiri.html`؛
     - تقویم یادگیری: پیوند در ماه درست `MONTHS` در `masir-yadgiri.html` (و موضوع درس آن ماه)؛
     - `judges.html` (معرفی تفصیلی): جدول بازی‌ها، بخش مدرسه، آمارها و شمارها؛
     - لابی (`index.html`): کارت، شمار «… بازی»، پاسخ‌های آفلاین حکیم؛ و اگر فایل فیلم (mp4 معرفی) دارد، `videos.html` — برنامه‌ها و فیلم‌های درسی ساخته‌شده با موتور هرگز به `videos.html` نمی‌روند؛
     - پیشنهادهای `js/gozaresh.js` و نکته‌های `js/morur.js` اگر درس تازه‌ای آمده است.
     آزمون «hub coverage» در `tests/phase7-family-review.cjs` جاافتادن این‌ها را می‌گیرد.
10. **آفلاین:**
    - صفحه و همهٔ JS، CSS و دادهٔ آن را به فهرست پیش‌کش `sw.js` اضافه کن.
    - صدا و فیلم با الگوهای Range همان فایل کش شوند.
    - در هر انتشار `VERSION` را در `sw.js` یکی بالا ببر.
11. **نقشهٔ سایت:** `<loc>https://hakimistan.ir/<مسیر></loc>` در `sitemap.xml`.
12. **گواهی‌نامه** (اگر برنامه پایان یا آزمون دارد): `js/hakim-cert.js` و `css/hakim-cert.css` با `HakimCert.mount(...)`؛ چاپ تک‌صفحهٔ A4.
13. **دسترس‌پذیری:**
    - `<button>` برای دکمه‌ها و `aria-label` برای دکمه‌های نمادی؛
    - فوکوس نمایان و هدف لمسی دست‌کم ۴۴ پیکسل؛
    - `prefers-reduced-motion` و کنتراست کافی.
14. **بودجه و نام فایل:**
    - هر HTML کمتر از ۷۰۰ کیلوبایت؛ دارایی‌ها در فایل جدا (بی data URI بزرگ‌تر از ۱۰ کیلوبایت).
    - نام فایل‌ها ASCII و بدون فاصله؛ صداها با بلندی حدود ‎−16 LUFS و بدون متادیتا.
15. **آزمون و انتشار:**
    - آزمون اختصاصی در `tests/` بنویس و در `.github/workflows/site-quality.yml` ثبت کن.
    - شمار صفحه‌ها را در `tests/phase1-quality-gates.cjs` به‌روز کن.
    - پیش از ادغام، CI باید سبز باشد.

استثناهای عمدی موجود (صفحه‌های سیستمی، حریم خصوصی، زیرصفحه‌های درون‌قابی آزمایشگاه و ابزارهای آموزگار بی شخصیت حکیم) در بالای `tools/check-page.cjs` فهرست شده‌اند. استثنای تازه فقط با خواست صاحب پروژه اضافه می‌شود.

## Site page checklist (English summary)

Every new page, game or program **for the site** must ship with all of the following:
- `lang="fa" dir="rtl"` and local fonts;
- the shared layers from `tools/inject-csp.mjs`, `tools/inject-core.mjs` and `tools/inject-meta.mjs`;
- `hakim-core.js` (Hakim character, name gate via `HakimStudent`, telemetry);
- for games, `js/hakim-companion.js` with `HakimCompanion.mount({gameId})` plus `reportAnswer` and `reportStage` for the teacher panel;
- `GAME_NAMES`, the `#fGame` option and `PAGE_NAMES` entries in `panels/teacher.html`;
- `tpGetQuestions` for teacher questions when the game has a quiz;
- `js/hakim-visit.js` (visit tracker; exactly one tracker per page);
- a back link and a lobby or school card;
- the hub pages updated too: `GAMES` in `js/hakim-family.js` and `masir-yadgiri.html`, the right month in the learning calendar, `judges.html`, lobby counts/replies, and `videos.html` only when there is a real video file (mp4) — lesson programs/films built with our engines must NOT be listed in `videos.html` (owner's request) (checked by the hub-coverage test in `tests/phase7-family-review.cjs`);
- service-worker precache plus a `VERSION` bump;
- a `sitemap.xml` entry;
- a `HakimCert` certificate when the program has an ending;
- a11y basics, the size budget and ASCII file names;
- its own test registered in CI.

Run `node tools/check-page.cjs <page>` before opening a PR. CI (`tests/page-checklist.cjs`) enforces the checklist on every page.

## روال ساخت درس‌های علوم پنجم

روال کامل در `tools/oloom5/build.py` (prep → TTS → split → build) و `README.md` آمده است. فایل‌های کاری صدا در `.drive-export/` می‌مانند و در گیت ثبت نمی‌شوند.

**پاسخ‌های امن (اجباری):**
- مخزن عمومی است. پس هیچ پاسخ پرسش کتاب و هیچ «جواب درست» آزمونی برای درس‌های ۲ تا ۱۲ (و هر درس یا مدرسهٔ تازه) نباید در `data.js` یا هر فایل عمومی دیگری بیاید.
- `build.py` با `tools/oloom5/secure.py` این بخش‌ها را جدا می‌کند و به `.drive-export/secure/bank-dNN.json` می‌فرستد. این فایل‌ها با `secure.py sheet` به شیت خصوصی آموزگار بارگذاری می‌شوند.
- سرور در `server/secure-answers/` است.
- منبع کامل درس‌ها (`dNN.py` و `dNN.json`) فقط در درایو آموزگار و `.drive-export/oloom5-src/` است. هرگز آن را در گیت ثبت نکنید.
- `secure.py check` و `tests/oloom-school.cjs` نشت را می‌گیرند.
- فقط درس ۱ نمونهٔ باز است.
- **«🪜 پله‌پله تا پاسخ»** (از نسخهٔ ۱.۲ سرور): برای هر درس، **همهٔ** پرسش‌های کتاب، از جمله پرسش‌های داخل متن و همهٔ فعالیت‌ها، چهار پله دارند: راهنمایی ۱، راهنمایی ۲، پاسخ کوتاه و پاسخ کامل. منبع خصوصی آن `.drive-export/steps/dNN.json` است و `python3 tools/oloom5/steps.py build NN` از آن فایل عمومی `games/oloom5/dNN/steps.js` (فقط پرسش، نشانی و شناسهٔ `s-`) و سطرهای زبانهٔ «پله‌ها» در شیت را می‌سازد. `steps.js` باید پس از `data.js` در صفحهٔ درس بیاید و در `sw.js` هم فهرست شود. `steps.py check NN` و `tests/oloom-secure-browser.cjs` نشت و روند را می‌پایند. نام این بخش همیشه «پله‌پله تا پاسخ» است؛ «گام‌به‌گام» و «حل‌المسائل» به کار نروند.
- **نمونهٔ باز درس ۱:** درس ۱ هم «پله‌پله تا پاسخ» دارد (همهٔ پرسش‌های صفحه‌های ۱ تا ۶، از جمله ساختن فرفره)، امّا چون نمونهٔ باز است، منبعش عمومی است: `tools/oloom5/open/d01-steps.json`. `steps.py build 01` چهار پله را در `x` همان `steps.js` می‌گذارد و سطر شیت نمی‌سازد. موتور فقط وقتی `D.secure` نیست و همهٔ پرسش‌ها `x` دارند، پله‌ها را بی‌کد و بی‌سرور باز می‌کند (`ST_OPEN`)؛ روند «اول فکر خودت را بنویس» و ترتیب پله‌ها همان است. هیچ درس دیگری نباید `x` داشته باشد؛ `steps.py check NN` و `tests/oloom-steps.cjs` این را می‌پایند.
- **در بخش «پاسخ‌ها» (پله‌ها، پاسخ امن، نمونهٔ باز درس ۱ و پرسش‌های صفحهٔ کتاب) هرگز «آفرین» یا «درست گفتی» گفته یا نوشته نشود**، نه با صدا (`fb(true)` / `ok.mp3`) و نه با متن یا حکیم همراه؛ چون جواب دانش‌آموز آنجا بررسی نمی‌شود. فقط صدای بی‌کلام `chime()` پخش شود. «آفرین، درست گفتی» فقط برای جایی است که درستی واقعاً بررسی می‌شود: آزمون پایانی (و بازی‌ها). `tests/oloom-secure-browser.cjs` این را می‌پاید.
- آموزگار کدها، گزارش و تنظیمات را از صفحهٔ `panels/codes.html` («🔑 کدهای دانش‌آموزان») مدیریت می‌کند؛ این صفحه فقط با کد نقش «آموزگار» کار می‌کند و با کارهای `admin…` در `Code.gs` در شیت می‌نویسد. هر تغییر در `Code.gs` نسخه (`VERSION`) را بالا ببرد و `NEED` صفحهٔ کدها را اگر لازم است؛ آموزگار باید «New version» منتشر کند (صفحه راهنمای به‌روزرسانی را خودش نشان می‌دهد). `tests/secure-server.cjs` (شبیه‌ساز Apps Script در `tests/helpers/gas-mock.cjs`) و `tests/codes-panel-browser.cjs` باید سبز بمانند.

## برنامه‌های درایو، جدا از سایت

- هر چیزی که صاحب پروژه برای **گوگل‌درایو** خواسته است (فیلم و برنامهٔ تک‌درسیِ ریاضی، مطالعات و درس‌های دیگرِ خارج از مدرسه‌های سایت) **فقط در درایو** می‌ماند: **هیچ صفحه، فایل، کارت، پیوند، ثبت در پنل معلم، sitemap یا sw.js در سایت برایش ساخته نشود.**
- برنامهٔ درایوی مطالعات درس ۱۰ از سایت حذف شد؛ اگر روزی لازم شد، کدش در تاریخچهٔ گیت پیش از کامیت `90a3913` هست (`games/motaleat5*`، `tools/motaleat5`، `tools/solo`). آزمون `tests/phase1-quality-gates.cjs` برگشتن آن را رد می‌کند.
- **صفحهٔ فیلم‌ها (`videos.html`) فقط برای فایل‌های فیلم (ویدیوی mp4 معرفی بازی‌ها و ابزارها) است، نه برنامه‌ها** (خواست صاحب پروژه، ۱۴۰۵/۰۹): فیلم‌های درس علوم، مطالعات، حل تمرین ریاضی و فارسی و برنامه‌های ریاضی ص ۸۶ تا ۹۲ برنامه‌اند و فقط در صفحهٔ مدرسهٔ خودشان می‌آیند؛ آن‌ها را در `videos.html` نگذارید (آزمون‌ها این را می‌سنجند).
- **استثنا — برنامه‌های تمرین ریاضی ص ۸۶ تا ۹۲ (`games/riazi5-p86.html`، `riazi5-p88.html`، `riazi5-p90.html`):** صاحب پروژه (۱۴۰۵/۰۹) خواست این سه برنامه (فیلم، بازی، پاسخ و آزمون) در سایت باشند و کاملاً وصل شوند: حکیم و `HakimCompanion` (پنل معلم با `game_id = riazi5-pNN`)، گواهی، آمار بازدید، sw، sitemap، `GAMES` گذرنامه و خانواده (با `program: NN`؛ در شمار «ده بازی مدرسهٔ ریاضی» نمی‌آیند)، تقویم آذر، قفسهٔ «برنامه‌های تمرین کتاب» در `math-learning.html`، `judges.html` و سؤال‌گذاری آموزگار در پنل. موتور `games/riazi5/engine.{js,css}` ساختهٔ `python3 tools/riazi5/fork_engine.py` از موتور مدرسهٔ علوم است (دستی ویرایش نشود؛ پس از هر تغییر `games/oloom5/engine.*` دوباره اجرا شود) و نام آموزگار را روی فیلم نشان می‌دهد. پاسخ‌های این برنامه‌ها مثل فیلم‌های ریاضی عمومی‌اند؛ امّا آزمون کاغذی با کلید آموزگار هرگز در سایت نیاید. صفحه‌ها با `python3 tools/riazi5/page.py` ساخته می‌شوند. آزمون: `tests/riazi5-programs.cjs`.
- **استثنا — فیلم‌های حل تمرین ریاضی (`games/math-film-*.html`):** صاحب پروژه خواسته است این فیلم‌ها در سایت باشند و کاملاً وصل شوند (همهٔ چک‌لیست بالا: حکیم، پنل معلم، آمار بازدید، sw، sitemap، گذرنامه و…). هر فیلم همهٔ پرسش‌های کتابِ همان صفحه‌ها را به ترتیب کتاب و با توضیح کامل روی تخته حل می‌کند؛ بدون «پله‌پله» و بدون فعالیت اضافه. چون فیلمی تدریجی است، پاسخ‌هایش عمومی می‌ماند (برخلاف علوم). موتور: `games/math-film/engine.{js,css}`؛ ساخت: `tools/math-film/build.py` (`crops`، `prep`، `split`، `build`، `page`) از روی `tools/math-film/<id>.json`؛ صدای گویندهٔ مرد fa-IR؛ پیشرفت در `hakim.mathfilm.v1` ← `[id]`. گذرنامه فیلم را با `film: '<id>'` می‌شناسد و آن را در شمار «ده بازی مدرسهٔ ریاضی» نمی‌آورد. در فیلم «آفرین» یا «درست گفتی» گفته نشود و دانش‌آموز به بازی یا آزمون بعدی فرستاده نشود. فیلم‌های موجود: `darsad` (درس درصد، ص ۹۳–۹۷)، `morur3` (مرور فصل ۳، ص ۹۸–۱۰۱؛ با `cardTitle` و `descName` در json به‌جای «درس «…»») ، `taqaron` (تقارن محوری، ص ۱۰۳–۱۰۹، آغاز فصل ۴) `markazi` (تقارن مرکزی، ص ۱۱۰–۱۱۲؛ چرخنده‌ها با `sec` و `pie`) `zavieh` (زاویه و نیمساز، ص ۱۱۳–۱۱۷)، `chandzeli` (چندضلعی‌ها و مجموع زاویه‌های آنها، ص ۱۱۸–۱۲۳) `morur4` (مرور فصل ۴، ص ۱۲۴–۱۲۸؛ معمای چوب‌کبریت با `f:{items}` که همهٔ عضوهای شکل را عوض می‌کند)، `ashari` (عددهای اعشاری، ص ۱۳۰–۱۳۸، آغاز فصل ۵؛ نوار دهم‌ها و تخته‌های محمد با `geo` بی‌برش و صفر در چپ مثل کتاب) `jamashari` (جمع عددهای اعشاری، ص ۱۳۹–۱۴۲؛ جدول‌های ارزش مکانی و هرم‌ها با `geo` روی برش کتاب) `tafriq` (تفریق عددهای اعشاری، ص ۱۴۳–۱۴۶؛ سبک تازه با `tafriq/anim.js` و بی‌عکس تازه: جهش‌های رو به عقب روی محور، مهره‌های شمردنی هزارم و قرض با «۱۰+» پرنده)، `zarbashari` (ضرب عددهای اعشاری، ص ۱۴۷–۱۵۲؛ رنگ‌آمیزی جدول صدتایی با چندضلعی `p` و `fill` روی برش کتاب، چون `cell` اندازهٔ ثابت دارد) و `morur5` (مرور فصل ۵، ص ۱۵۳–۱۵۵؛ ۱۸ صحنه: ستون‌های ارزش مکانی با ممیز ثابت، محورهای ذره‌بینی، تقریب تا دهم با محور کوچک، و کارت‌های رقم که از ردیف بالا پرواز می‌کنند)، `lozi` (مساحت لوزی و ذوزنقه، ص ۱۵۸–۱۶۴، آغاز فصل ۶؛ ۱۸ صحنه: قیچی که روی قطرها می‌بُرد، تکه‌هایی که می‌چرخند و مستطیل یا متوازی‌الاضلاع می‌سازند، گونیا و خط‌کش برای رسم، و کاشی‌ها و نوار لوزی‌ها)، `mohit` (محیط دایره، ص ۱۶۵–۱۶۹؛ ۲۰ صحنه: پرگاری که روی خط‌کش باز می‌شود و دایره می‌کشد، متر نواری که دور دایره می‌پیچد و صاف می‌شود، دایره‌ای که روی زمین می‌غلتد تا محیطش اندازهٔ سه قطر و کمی بیشتر شود، و کمان‌هایی که صاف می‌شوند تا محیط شکل‌های ترکیبی حساب شود؛ گفتار ۳۰:۴۵ با توضیح کامل هر کار، مثل «دهانهٔ پرگار را به اندازهٔ شعاع باز می‌کنیم» — همهٔ فیلم‌های تازه باید همین‌طور برای دانش‌آموزی که چیزی بلد نیست توضیح دهند)، `hajm` (حجم، ص ۱۷۰–۱۷۶؛ ۲۴ صحنه: مکعب‌های قند و واحد سانتی‌متر مکعب، ده‌چینهٔ مسعود، جدول واحدها، دستور حجم، گستردهٔ جعبه با تا شدن لبه‌ها، سه راه پوریا و کوروش و طاها، شکل‌های پله‌ای و قاب سوراخ‌دار و شکاف‌دار، بسته‌های پودر، چیدن جعبه‌ها در کارتن و حجم ۴۸؛ مکعب‌ها از بالا می‌افتند و طبقه‌به‌طبقه شمرده می‌شوند، هیچ چیزی یکهو ظاهر نمی‌شود؛ گفتار ۳۴:۰۴)، `ganjayesh` (گنجایش، ص ۱۷۷–۱۸۱؛ ۲۲ صحنه: لیوان و استکان و قوری برای معرفی حجم و گنجایش، آب‌ریختن و سرریز، کاسهٔ آش و شور شدن، مکعب یک‌لیتری با طبقه‌های صدتایی، پنج لیتر، قاشق دارو و محور اعشاری، سه نام سی‌سی، جدول تبدیل، پاکت‌های شیر و ۲/۵ لیتر، مقایسهٔ سیت و لیتر، استوانهٔ ۶ و ۱/۴، شربت جشن، آکواریوم ماهی‌ها، شربت سرفه و ۰/۱۰۵ لیتر، شربت خاندگی و بطری‌ها؛ صحنه‌های آشپزخانه با قابلمه و ظرف‌های واقعی؛ گفتار ۲۴:۰۰). در برچسب‌های فارسی نقشهٔ قدم‌ها نشانهٔ «÷۲» به‌هم می‌ریزد؛ واژه بنویسید (مثل «نصف»). روی تخته عبارت‌های اعشاری داخل `{…}` چپ‌به‌راست‌اند؛ نشانهٔ «←» در قلم تخته دیده نمی‌شود، به‌جایش «:» یا واژه بنویسید. نوبت بعد: ساخت فیلم `morur6` (مرور فصل ۶، صص ۱۸۲–۱۸۴) از فیلم‌نامهٔ آمادهٔ `tools/math-film/scripts/morur6_script.py` (۱۳ صحنه؛ جواب‌ها سرنوشت: ت۲=۳۱۴٫۲۸و۷۱۴٫۲۸، ت۳ الف‌پ‌ث هیچ‌وقت/ب همیشه/ت‌ج گاهی، ت۴=۶۰و۶۰و۳۰، ت۵=۲، ت۶=۱۲۵؛ پی=۳٫۱۴). آزمون `tests/math-films.cjs` برای هر `tools/math-film/<id>.json` همهٔ اتصال‌ها را می‌سنجد (صفحه و پخش‌کننده، داده، صدا و برش‌ها، کش آفلاین صدا در الگوی Range سرویس‌ورکر، sw، sitemap، پنل معلم، گذرنامه، تقویم، کارت `math-learning.html` با `data-total` = شمار پرسش‌ها، `judges.html`، README و همین فهرست)؛ فیلم تازه باید شناسه‌اش را در الگوی `math-film/(…)/a/sNN.mp3` در `sw.js` هم اضافه کند. اگر صافی TTS دسته‌ای را رد کرد، همان متن را دوباره بفرست یا کوتاه‌تر کن (`BATCH≈900–1000`). شکل‌های عمومی موتور: `grid`، `bar` (رنگ دلخواه با عضو سوم `segs`)، `tbl` (جدول تناسب؛ «?» خانهٔ نامعلوم)، `dots` (شمردنی‌ها) و `geo` (هندسه روی شطرنجی یا کاغذ سفید: `p` چندضلعی/خط شکسته، `l` پاره‌خط و با `ax` خط تقارن صورتی، `pt` نقطهٔ برچسب‌دار، `tx` متن، `cell` خانهٔ رنگی، `sec` کمان/قطاع، `ci` دایره، `ru` خط‌کش، `img` برش کتاب؛ `show` با `f:{show:n}` عضوها را یکی‌یکی و با محو نرم نشان می‌دهد؛ `tall` نوار شکل را بلندتر می‌کند)؛ `pie`، `shapes` و `rects` مخصوص درس درصدند. روی تخته `{?/9}` خانهٔ خالی را نشان می‌دهد. **رنگ:** پوستهٔ ریاضی (برنامه‌ها و فیلم‌ها) سبز تخته‌ای با قاب چوبی است (`#17614f`، طلایی `#e0b04a`) تا از علوم (آبی `#2b59c3`) جدا باشد؛ رنگ‌های برنامه‌ها فقط در `tools/riazi5/math.css` (و سپس `fork_engine.py`) و رنگ‌های فیلم در `games/math-film/engine.css` عوض شوند. **ظاهر و چیدمان فیلم‌ها باید همان پخش‌کنندهٔ افقی برنامه‌های ریاضی صفحه‌های ۸۶ تا ۹۲ (`games/riazi5-p*.html`) باشد** (خواست صاحب پروژه): صفحه `riazi5/engine.css` و `css/hakim-worlds.css` را بار می‌کند و موتور همان پردهٔ شروع (چیپ قرمز، عنوان، دکمهٔ گرد پخش، «صفحه‌های … · N بخش · M دقیقه»)، صحنهٔ ۱۲۸۰×۷۲۰ (سرتیتر آبی با نام آموزگار، تابلوی سفید، ستون کنار، حکیم)، زیرنویس، دکمه‌های «▶ پخش / → / ← / سر هر پرسش صبر کن / زیرنویس / سرعت / تمام‌صفحه» و فهرست بخش‌ها زیر فیلم را می‌سازد؛ بخش اول «بسم الله و شناسهٔ درس» با تلاوت عفاسی (`quran5-bagh/audio/afasy/L01-0.mp3`) است و در شمار پرسش‌ها نمی‌آید. چیدمان تازه‌ای نسازید و پیش از انتشار با برنامه‌های قبلی مقایسه کنید. در `CROPS` عضو ششمِ اختیاری فهرست مستطیل‌هایی است که با رنگ زمینه پوشانده می‌شوند (تکهٔ پرسش دیگر در برش).
- **سبک تازهٔ فیلم‌های ریاضی (از `zarbashari` به بعد؛ خواست صاحب پروژه):** فیلم فقط «برش کتاب + نوشتن جواب» نباشد. هر پرسش یک پویانمایی SVG ویژه و هم‌گام با گفتار دارد (مثل برنامه‌های ریاضی ص ۸۶ تا ۹۰، ولی فقط فیلم، بی‌بازی) و یک تصویر رنگی تازهٔ هوش مصنوعی (`img/aNN.jpg`، ۹۶۰×۵۳۶). صفحهٔ کتاب فقط کوچک، در ستون کنار، برای یادآوری می‌آید. در json: `"anim": true` و برای هر صحنه `an` (نام تابع در `games/math-film/<id>/anim.js`) و `art`. ابزارهای مشترک در `games/math-film/anim-kit.js` است (`MATHFILM_KIT`: `build`، `flow`، `fly`، `dmul`، `slider`، `when`…). **هیچ عددی یکهو ظاهر نشود:** عبارت‌ها با `build` جزءبه‌جزء نوشته می‌شوند و حاصل از صفر می‌شمارد، تبدیل‌ها با پیکان‌های منحنی `flow` (برچسب مثل «×۴») کشیده می‌شوند، و زمان هر حرکت با `when(cx, i, 'عبارت گفتار')` به جملهٔ گوینده بسته است (اگر عبارت در جمله نباشد، هشدار کنسول می‌دهد). برای تغییرهای فقط‌دیداری `python3 tools/math-film/restage.py <id>` (صدا و زمان‌بندی دست نمی‌خورد). همهٔ تصویرها اسلامی و پوشیده: دختر و زن با مقنعهٔ سفیدِ کامل و آستین بلند، هیچ‌کس کراوات یا پاپیون ندارد، کلاس‌ها تک‌جنسیتی (قاعده‌ها و پرامپت‌ها: `tools/math-film/art/zarbashari-pending.md`). خط‌های راه‌حل کنار تخته (`b` و `a`) عبارت ریاضی را در `{…}` می‌گذارند تا مثل کتاب چپ‌به‌راست دیده شود.

- **استثنا — فیلم‌های درس مطالعات (`games/motaleat-film-*.html`):** به درخواست صاحب پروژه این فیلم‌ها در سایت عمومی و کاملاً وصل می‌شوند: قفسهٔ مطالعات، موتور مشترک `games/math-film/engine.{js,css}`، صدای مرد fa-IR، حکیم و پنل معلم، آمار، گذرنامه، تقویم، فیلم‌ها، داوران، README، sitemap و پیش‌کش و کش Range در sw. ساخت از `tools/motaleat-film/<id>.json` با `tools/math-film/build.py` (crops، prep، split، build، page)؛ شمارهٔ چاپی مطالعات +۵ اندیس PDF است. همهٔ پرسش‌ها به ترتیب کتاب همراه تصویر کتاب، مکث، پاسخ روی تخته و صدا؛ پرسش‌های باز با پاسخ نمونه و امکان تفاوت. بدون «آفرین»، «درست گفتی»، «پله‌پله» و فعالیت اضافه یا ارجاع به بازی دیگر. بسم‌الله خارج از شمار پرسش، کارت شروع و جمع‌بندی با امضای آموزگار. پیشرفت در `hakim.mathfilm.v1` و آزمون `tests/motaleat-films.cjs`. فیلم موجود: `ertebat` (درس ۱، ص ۲–۶ و کاربرگهٔ ۱ و فعالیت ۱ به کار ببندیم؛ بازطراحی با روایت آموزشی، تصاویر داستانی اختصاصی در `art/` و حرکت هدفمند داخل قاب مشترک، با برش کتاب کنار صحنه). در فیلم‌های دارای `art` باید تصویرها، حرکت قابل توقف و حالت کاهش حرکت آزموده و همهٔ فایل‌های تصویری در sw پیش‌کش شوند. فیلم موجود دیگر: `ehsasat` (درس ۲، ص ۷–۱۱ و کاربرگهٔ ۲ و فعالیت ۲ به کار ببندیم؛ بازطراحی با روایت آموزشی، تصاویر اختصاصی و نشانه‌های متحرک احساس و ایمنی؛ حفظ فضای امن و پاسخ‌های شخصی). فیلم موجود دیگر: `hamdeli` (درس ۳، ص ۱۲–۱۵). فیلم موجود دیگر: `goruh` (درس ۴، ص ۱۶–۱۹ و فعالیت‌های ۳ و ۴ به کار ببندیم در ص ۲۰). نوبت بعد: درس ۵ پس از ادغام درس ۴ و گزارش آن؛ یک درس در هر PR.

- **استثنا — فیلم‌های حل تمرین فارسی (`games/farsi-film-*.html`):** مثل فیلم‌های ریاضی در سایت‌اند و کاملاً وصل‌اند (حکیم، پنل معلم، آمار بازدید، sw، sitemap، گذرنامه و خانواده، تقویم یادگیری، کارت `farsi.html`، `judges.html`، README). موتور: `games/farsi-film/engine.{js,css}` (جدا از موتور ریاضی تا فیلم‌های ریاضی خراب نشوند؛ همان پخش‌کنندهٔ افقی `games/riazi5/engine.css` را بار می‌کند)؛ ساخت: `tools/farsi-film/build.py` (`crops`، `prep`، `split`، `build`، `page`) از روی `tools/farsi-film/<id>.json`؛ صدای گویندهٔ مرد fa-IR (هر جمله یک قطعه، تا زمان‌بندی دقیق باشد)؛ پیشرفت در `hakim.farsifilm.v1` ← `[id]` با `seen` و `n/total`. گذرنامه فیلم را با `film: '<id>'` می‌شناسد (کلید خودش را دارد و با `hakim.mathfilm.v1` قاطی نشود). فیلم تازه باید: در `sw.js` هم در پیش‌کش صفحه و `data.js` و هم در الگوی صدا (`games/farsi-film/d\d{2}/a/sNN.mp3`) بیاید، در `sitemap.xml` ثبت شود، در `panels/teacher.html` هم `GAME_NAMES` و هم `PAGE_NAMES` و گزینهٔ `#fGame` داشته باشد، در `masir-yadgiri.html` و `js/hakim-family.js` یکسان (شمار مهرها) ثبت شود و در `farsi.html` کارت داشته باشد. **در فیلم «آفرین» یا «درست گفتی» گفته نشود** و دانش‌آموز به بازی یا آزمون بعدی فرستاده نشود؛ متن کتاب عیناً نقل شود. فیلم‌های موجود: `d01` (درس اول «تماشاخانه»، ص ۸–۱۷). نوبت بعد: درس دوم «فضل خدا». آزمون: `tests/farsi-film.cjs`.

## Drive-only programs (English summary)

Anything the owner requests for Google Drive (standalone math / social-studies lesson films and programs) lives **only on Drive** — never add pages, assets, cards, links, teacher-panel entries, sitemap or service-worker entries for it on the site. The earlier ones were removed; their source is recoverable from git history before commit `90a3913`. **Exceptions:** social-studies lesson films (`games/motaleat-film-*.html`), the math solution films (`games/math-film-*.html`, built with `tools/math-film/`) and the Persian solution films (`games/farsi-film-*.html`, built with `tools/farsi-film/`) are on the site by the owner's request and must be fully wired like any other page. The same holds for the math practice programs for pp. 86–92 (`games/riazi5-p86/88/90.html`, engine forked by `tools/riazi5/fork_engine.py`, test `tests/riazi5-programs.cjs`).

## پرامپ‌های ساخت درس (پیش از ساختن هر فیلم یا برنامهٔ درس، اول این‌ها را بخوان)

- **`tools/PROMPT-lesson.md`**: پرامپ کلی قابل کپی برای ساخت «برنامهٔ درس» هر درسی (فارسی، مطالعات، ریاضی، علوم). شامل فیلم، پاسخ‌نامه، بازی‌ها، آزمون و گواهی، و تحویل در درایو یا سایت.
- **`tools/PROMPT-farsi-motaleat.md`**: جزئیات دو الگو:
  - درس ۱۰ مطالعات «کشور ما چگونه اداره می‌شود؟». منبع در تاریخچهٔ گیت، پیش از کامیت `82cfb08` (PR #222)، در `tools/motaleat5/` و `games/motaleat5/`.
  - درس ۸ فارسی «دفاع از میهن»، پرسش‌های ص ۶۲ و ۶۳، با gameId `farsi5-p62`. فقط در درایو است.
- **`tools/math-film/PROMPT.md`**: روال فیلم‌های حل تمرین ریاضی.
- **قاعدهٔ ثابت جذابیت:** هر صحنه از سه لایه با هم ساخته می‌شود:
  - **عکس**: تصویر داستانی؛ در ریاضی فقط جایی که مدل واقعی لازم است.
  - **انیمیشن**: SVG ساختنی، هم‌زمان با گفتار.
  - **موشن**: حرکت دوربین و زوم روی عکس‌ها، ورود و خروج نرم، تغییر حالت چهره‌ها، و چراغ روی کلمهٔ گوینده.

  هیچ جمله‌ای فقط متن نیست و هیچ عکسی بی‌حرکت نمی‌ماند. قاعده‌های حجاب و «بدون نوشته در تصویر» همیشه برقرارند.

## Lesson-building prompts (English summary)

Before building any lesson film or lesson program, read `tools/PROMPT-lesson.md` (general copy-paste prompt for any subject), `tools/PROMPT-farsi-motaleat.md` (details of the two reference programs: social-studies lesson 10, source in git history before `82cfb08`; Persian lesson 8 «دفاع از میهن», Drive-only) and `tools/math-film/PROMPT.md` (math solution films). Standing rule: every scene combines **story image + SVG animation + motion** (camera pan/zoom/parallax on images, smooth entrances, changing facial expressions, highlight synced to narration); no sentence is text-only and no image stays static (math: images only where a real model is needed).
