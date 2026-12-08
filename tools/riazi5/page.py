#!/usr/bin/env python3
"""صفحه‌های برنامهٔ تمرین ریاضی پنجم (games/riazi5-pNN.html) — همه از یک الگو، با همهٔ اتصال‌های حکیمستان.
python3 tools/riazi5/page.py"""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
CSP = ("default-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; "
       "img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' https: wss: blob:; manifest-src 'self'; worker-src 'self' blob:")
CH = 'فصل ۳: نسبت، تناسب و درصد'
PAGES = [
    (86, 'نسبت‌های مساوی', 'صفحه‌های ۸۶ و ۸۷', 'ساختن نسبت‌های مساوی، ساده کردن و مقایسهٔ نسبت‌ها و پیدا کردن جای خالی'),
    (88, 'تناسب', 'صفحه‌های ۸۸ تا ۹۰', 'تناسب و جدول تناسب (کلسیم و شیر)، ضلع و محیط مربّع و الگوهای شکل‌ها'),
    (90, 'تناسب', 'صفحه‌های ۹۰ تا ۹۲', 'پیدا کردن عدد نامعلوم در تناسب و مسئله‌های مجموع و اختلاف'),
]
T = '''<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<!-- hakim-csp:start -->
<meta http-equiv="Content-Security-Policy" content="{csp}">
<!-- hakim-csp:end -->
<!-- hakim-core:start -->
<link rel="stylesheet" href="../css/a11y.css">
<!-- hakim-core:end -->

<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#17614f">
<meta name="description" content="{desc}">
<title>{title}</title>
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="riazi5/engine.css">
<link rel="stylesheet" href="../css/hakim-worlds.css">
<link rel="stylesheet" href="../css/hakim-cert.css">
<!-- hakim-meta:start -->
<link rel="canonical" href="https://hakimistan.ir/games/riazi5-p{n}.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="حکیمستان">
<meta property="og:locale" content="fa_IR">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://hakimistan.ir/games/riazi5-p{n}.html">
<meta property="og:image" content="https://hakimistan.ir/screenshots/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="نمایی از حکیمستان — دیار حکیم، سرزمین یادگیری">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://hakimistan.ir/screenshots/og-cover.jpg">
<!-- hakim-meta:end -->
</head>
<body data-world="riazi5" data-lesson="{n}">
<a class="skip-link" href="#main">پرش به محتوای درس</a>

<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="../math-learning.html">
      <span class="brand-badge" aria-hidden="true">➗</span>
      <span class="brand-text">
        <h1>{lesson} — {short}</h1>
        <small>ریاضی پنجم، {ch} — آموزگار: مهدی شریفیان</small>
      </span>
    </a>
    <nav class="top-nav" aria-label="ناوبری درس">
      <a class="top-link" href="../math-learning.html">← مدرسهٔ ریاضی</a>
      <a class="top-link top-lobby" href="../index.html" title="بازگشت به لابی حکیمستان">🏠 لابی</a>
      <button type="button" id="certNavBtn">🏆 گواهی‌نامه</button>
      <button type="button" id="soundBtn" aria-pressed="true">🔊 صدای بازی: روشن</button>
      <button type="button" id="helpBtn" aria-label="راهنمای درس">؟ راهنما</button>
    </nav>
  </div>
</header>

<main id="main" tabindex="-1">
  <noscript><p class="ol-card">برای دیدن درس، جاوااسکریپت مرورگر را روشن کنید.</p></noscript>
</main>

<footer class="site-footer">دبستان حکمت، گنبدکاووس — آموزگار: مهدی شریفیان — سال تحصیلی ۱۴۰۵–۱۴۰۶</footer>

<dialog id="helpDialog" aria-labelledby="helpDialogTitle">
  <div class="dlg-head">
    <h2 id="helpDialogTitle">راهنمای درس</h2>
    <button type="button" id="closeHelpBtn" aria-label="بستن راهنما">✕</button>
  </div>
  <p><b>🎬 فیلم درس:</b> حکیم پرسش‌های کتاب را به ترتیب، قدم‌به‌قدم توضیح می‌دهد. سر هر پرسش، فیلم صبر می‌کند تا فکر کنی و جواب را بگویی؛ بعد «ادامه» را بزن. از فهرست بخش‌ها هر قسمتی را دوباره ببین.</p>
  <p><b>🎮 بازی‌ها:</b> آنچه در فیلم دیدی را خودت انجام بده. هر بازی تا سه ستاره دارد و می‌توانی دوباره بازی کنی.</p>
  <p><b>✍ پاسخ‌ها:</b> پاسخ همهٔ پرسش‌های کتاب؛ اول خودت فکر کن، بعد پاسخ را ببین و با کار خودت مقایسه کن.</p>
  <p><b>🏆 آزمون پایانی:</b> همهٔ سؤال‌ها را جواب بده تا گواهی‌نامه‌ات ساخته شود. نتیجه برای آموزگار فرستاده می‌شود و پیشرفتت روی همین دستگاه ذخیره می‌ماند.</p>
</dialog>

<script src="../hakim-core.js"></script>
<script src="../js/hakim-companion.js"></script>
<script src="../js/hakim-worlds.js"></script>
<script src="../js/hakim-logo.js"></script>
<script src="../js/hakim-cert.js"></script>
<script src="end-song.js"></script>
<script src="riazi5/engine.js"></script>
<script src="riazi5/d{n}/data.js"></script>
<script src="riazi5/d{n}/lesson.js"></script>
<script>/* نتیجه‌ها با HakimCompanion.reportAnswer و reportStage به پنل معلم می‌رود */ OLOOM.start({{ gameId: 'riazi5-p{n}' }});</script>
<script src="../js/hakim-visit.js" defer></script>
<!-- hakim-core:start -->
<script src="../js/hakim-security.js" defer></script>
<script src="../js/hakim-a11y.js" defer></script>
<script src="../js/hakim-sw-register.js" defer></script>
<!-- hakim-core:end -->
</body>
</html>
'''
for n, lesson, short, what in PAGES:
    title = '%s — %s | ریاضی پنجم' % (lesson, short)
    desc = 'ریاضی پنجم، %s، درس «%s» (%s کتاب): %s — فیلم با توقف سر هر پرسش، بازی، پاسخ‌ها، آزمون پایانی و گواهی‌نامه.' % (CH, lesson, short, what)
    html = T.format(csp=CSP, desc=desc, title=title, n=n, lesson=lesson, short=short, ch=CH)
    open(os.path.join(R, 'games', 'riazi5-p%d.html' % n), 'w', encoding='utf-8').write(html)
    print('games/riazi5-p%d.html' % n)
