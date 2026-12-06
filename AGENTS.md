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

## روال ساخت درس‌های علوم پنجم

روال کامل در `tools/oloom5/build.py` (prep → TTS → split → build) و `README.md` آمده است. فایل‌های کاری صدا در `.drive-export/` می‌مانند و در گیت ثبت نمی‌شوند.

## برنامه‌های درایو، جدا از سایت

- هر چیزی که صاحب پروژه برای **گوگل‌درایو** خواسته است (فیلم و برنامهٔ تک‌درسیِ ریاضی، مطالعات و درس‌های دیگرِ خارج از مدرسه‌های سایت) **فقط در درایو** می‌ماند: **هیچ صفحه، فایل، کارت، پیوند، ثبت در پنل معلم، sitemap یا sw.js در سایت برایش ساخته نشود.**
- برنامه‌های درایوی که تا ۱۴۰۵/۰۹ ساخته شدند (ریاضی ص ۸۶–۸۷ و مطالعات درس ۱۰) از سایت حذف شدند؛ اگر روزی لازم شد، کدشان در تاریخچهٔ گیت پیش از کامیت `90a3913` هست (`games/riazi5*`، `games/motaleat5*`، `tools/riazi5`، `tools/motaleat5`، `tools/solo`).
- آزمون `tests/phase1-quality-gates.cjs` برگشتن این صفحه‌ها به سایت را رد می‌کند.

## Drive-only programs (English summary)

Anything the owner requests for Google Drive (standalone math / social-studies lesson films and programs) lives **only on Drive** — never add pages, assets, cards, links, teacher-panel entries, sitemap or service-worker entries for it on the site. The earlier ones were removed; their source is recoverable from git history before commit `90a3913`.
