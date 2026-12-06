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
