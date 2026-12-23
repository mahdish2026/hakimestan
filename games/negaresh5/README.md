# نگارش پنجم حکیمستان — برنامهٔ تعاملی درس‌ها

## ساختار پوشه‌ها
- `games/negaresh5-dNN.html` — صفحهٔ هر درس (۱ تا ۱۷): فیلم، توضیح و پاسخ نمونه.
- `games/negaresh5-cNN.html` — ایستگاه پایان هر فصل (فصل‌های ۱ تا ۶): بازی، آزمون و گواهی.
- `games/negaresh5/dNN/` — داده‌های هر درس (`data.js`, `data.json`, `film-data.js`, صداها در `a/`، تصاویر در `img/`).
- `games/negaresh5/chN/` — داده و بازی‌های هر فصل (`data.js`, `activities.js`).
- `games/negaresh5/engine.js`, `engine.css` — موتور بازی، آزمون، پیشرفت و گواهی.
- `games/negaresh5/visuals.js`, `visuals.css` — کتابخانهٔ انیمیشن‌های SVG (letters, pen, parrot, flame, pine, garden, prose, book, rain و …).
- `games/negaresh5/progress.js` — ذخیرهٔ پیشرفت در مرورگر.
- `tools/negaresh5-film.py` — تولیدکنندهٔ داده‌ها و صداهای درس‌های ۶ تا ۱۷.
- `tests/negaresh5-*.cjs` — تست‌های ساختاری.

## نحوهٔ اجرا روی سرور محلی
1. ریشهٔ مخزن را باز کنید و یک سرور ساده اجرا کنید، مثلاً: `python3 -m http.server 8000`
2. آدرس `http://localhost:8000/farsi.html` را باز کنید و از قفسهٔ «نگارش پنجم» درس یا فصل را انتخاب کنید.
3. تست‌های ساختاری: `node tests/negaresh5-lessons6-17.cjs` و `node tests/farsi-school.cjs`.

## نحوهٔ افزودن درس جدید
1. در `tools/negaresh5-film.py` یک `dict(n=…, title=…, pages=…, nums=[…], activities=[…])` به `LESSONS` اضافه کنید؛ هر فعالیت با `A(...)` و برچسب `kind` (`sample`، `open` یا `method`) تعریف می‌شود.
2. برای انیمیشن اختصاصی، نام انیمیشن را در `ANIM_OVERRIDE` بگذارید و در `visuals.js` صحنه‌اش را بسازید.
3. `python3 tools/negaresh5-film.py --only=dNN` را اجرا کنید تا داده و صدا ساخته شود.
4. صفحهٔ `games/negaresh5-dNN.html` را با الگوی درس موجود بسازید و کارت آن را در `farsi.html` و `sw.js` ثبت کنید.
5. تست‌های `tests/negaresh5-lessons6-17.cjs` و `tests/farsi-school.cjs` را دوباره اجرا کنید.

## فازهای انجام‌شده
- فاز ۱: بررسی زیرساخت (موتور، انیمیشن، ذخیره پیشرفت، کار آفلاین).
- فاز ۲: دانلود تصویر PNG گواهی و جشن کاغذ رنگی.
- فاز ۳: انیمیشن‌های تازه (book, prose, garden, rain) و پیاده‌سازی garden/prose.
- فاز ۴: سه بازی در هر فصل ۲، ۳، ۴ و ۶.
- فاز ۵: تست‌های ساختاری و farsi-school.
- فاز ۶: سنجش ۳۶ پرسش فصل‌های ۲–۴ و ثبت صفحه‌های مرجع.
- فاز ۷: یکدستی بصری (حداقل ۱۶px در موبایل برای متن‌های اصلی)، نسخهٔ کش sw.js، این README.

## blockerها
- **تست مرورگری** (`tests/negaresh5-lessons6-17-browser.cjs`): به `puppeteer-core` و یک مرورگر Chrome/Chromium نیاز دارد که در این محیط نصب نیست.
- **پاسخ‌های پیشنهادی**: بخشی از پاسخ‌ها از منابع وب گرفته شده و با برچسب «پیشنهادی» یا «پاسخ نمونه» مشخص شده‌اند؛ کلید رسمی کتاب نیستند.
- **D17 صفحه‌های ۹۱–۹۲**: متن شعر از وب هم‌خوان است، ولی پاسخ‌های جدول و داستان با سؤال‌های چاپی هنوز کامل سنجیده نشده‌اند.
