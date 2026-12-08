<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<!-- hakim-csp:start -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' https: wss: blob:; manifest-src 'self'; worker-src 'self' blob:">
<!-- hakim-csp:end -->
<!-- hakim-core:start -->
<link rel="stylesheet" href="../css/a11y.css">
<!-- hakim-core:end -->

<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0f766e">
<meta name="description" content="{{DESC}}">
<title>{{TITLE}}</title>
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="math-film/engine.css">
<!-- hakim-meta:start -->
<link rel="canonical" href="https://hakimistan.ir/games/math-film-{{ID}}.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="حکیمستان">
<meta property="og:locale" content="fa_IR">
<meta property="og:title" content="{{TITLE}}">
<meta property="og:description" content="{{DESC}}">
<meta property="og:url" content="https://hakimistan.ir/games/math-film-{{ID}}.html">
<meta property="og:image" content="https://hakimistan.ir/screenshots/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="نمایی از حکیمستان — دیار حکیم، سرزمین یادگیری">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{TITLE}}">
<meta name="twitter:description" content="{{DESC}}">
<meta name="twitter:image" content="https://hakimistan.ir/screenshots/og-cover.jpg">
<!-- hakim-meta:end -->
</head>
<body data-film="{{ID}}">
<a class="skip-link" href="#main">پرش به فیلم</a>

<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="../math-learning.html">
      <span class="brand-badge" aria-hidden="true">🎬</span>
      <span class="brand-text">
        <h1>فیلم حل تمرین: {{LESSON}}</h1>
        <small>ریاضی پنجم، {{PAGES}} — {{CHAPTER}} — آموزگار: مهدی شریفیان</small>
      </span>
    </a>
    <nav class="top-nav" aria-label="ناوبری">
      <a class="top-link" href="../math-learning.html">← مدرسهٔ ریاضی</a>
      <a class="top-link" href="../index.html" title="بازگشت به لابی حکیمستان">🏠 لابی</a>
      <button type="button" id="helpBtn" aria-label="راهنمای فیلم">؟ راهنما</button>
    </nav>
  </div>
</header>

<main id="main" tabindex="-1">
  <noscript><p style="padding:20px">برای دیدن فیلم، جاوااسکریپت مرورگر را روشن کنید.</p></noscript>
</main>

<footer class="site-footer">دبستان حکمت، گنبدکاووس — آموزگار: مهدی شریفیان — سال تحصیلی ۱۴۰۵–۱۴۰۶</footer>

<dialog id="helpDialog" aria-labelledby="helpDialogTitle" style="max-width:520px;border:0;border-radius:18px;padding:18px 20px;line-height:1.9">
  <h2 id="helpDialogTitle" style="margin:0 0 8px;font-size:1.15rem">راهنمای فیلم</h2>
  <p><b>🎬 فیلم:</b> همهٔ پرسش‌های {{PAGES}} کتاب، به ترتیب کتاب، قدم‌به‌قدم روی تخته حل می‌شوند.</p>
  <p><b>🤔 فکر کن:</b> بعد از خواندن هر پرسش، فیلم می‌ایستد. اول خودت فکر کن و جوابت را در دفترت بنویس، بعد «ادامه» را بزن و راه‌حل را با جواب خودت مقایسه کن.</p>
  <p><b>⏮ ⏭:</b> پرسش بعدی و قبلی. از «فهرست پرسش‌ها» هم می‌توانی هر پرسشی را دوباره ببینی. روی تصویر پرسش بزنی، بزرگ می‌شود.</p>
  <p><b>سرعت و زیرنویس:</b> دکمهٔ «۱×» سرعت گفتار را کم و زیاد می‌کند؛ «زیرنویس» متن گفته‌ها را نشان می‌دهد یا پنهان می‌کند.</p>
  <form method="dialog" style="text-align:center"><button style="font:inherit;font-weight:800;padding:8px 22px;border-radius:12px;border:0;background:#0f766e;color:#fff;cursor:pointer">فهمیدم</button></form>
</dialog>

<script src="../hakim-core.js"></script>
<script src="../js/hakim-companion.js"></script>
<script src="math-film/engine.js"></script>
<script src="math-film/{{ID}}/data.js"></script>
<script>/* دیدن فیلم با HakimCompanion.reportStage به پنل معلم می‌رود */ MATHFILM.start({ gameId: '{{GAMEID}}' });
(function () { var d = document.getElementById('helpDialog'), b = document.getElementById('helpBtn'); if (d && b) b.addEventListener('click', function () { if (d.showModal) d.showModal(); }); })();</script>
<script src="../js/hakim-visit.js" defer></script>
<!-- hakim-core:start -->
<script src="../js/hakim-security.js" defer></script>
<script src="../js/hakim-a11y.js" defer></script>
<script src="../js/hakim-sw-register.js" defer></script>
<!-- hakim-core:end -->
</body>
</html>
