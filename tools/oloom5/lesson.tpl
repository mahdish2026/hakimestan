<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<!-- hakim-csp:start -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' https: wss: blob:; manifest-src 'self'; worker-src 'self' blob:">
<!-- hakim-csp:end -->
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#2b59c3">
<meta name="description" content="درس {{N}} علوم پنجم «{{TITLE}}» (صفحه‌های {{PAGES}} کتاب) — فیلم درس با صدای حکیم و توقف سر هر پرسش، بازی و آزمایش، پاسخ پرسش‌های کتاب، آزمون پایانی و گواهی‌نامه.">
<title>درس {{N}}: {{TITLE}} | مدرسهٔ علوم پنجم</title>
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<!-- hakim-core:start -->
<link rel="stylesheet" href="../css/a11y.css">
<!-- hakim-core:end -->
<link rel="stylesheet" href="oloom5/engine.css">
<link rel="stylesheet" href="../css/hakim-worlds.css">
<link rel="stylesheet" href="../css/hakim-cert.css">
<!-- hakim-meta:start -->
<!-- hakim-meta:end -->
</head>
<body data-world="oloom5" data-lesson="{{NN}}">
<a class="skip-link" href="#main">پرش به محتوای درس</a>

<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="../oloom.html">
      <span class="brand-badge" aria-hidden="true">🔬</span>
      <span class="brand-text">
        <h1>درس {{N}}: {{TITLE}}</h1>
        <small>علوم پنجم، صفحه‌های {{PAGES}} — مدرسهٔ علوم حکیمستان</small>
      </span>
    </a>
    <nav class="top-nav" aria-label="ناوبری درس">
      <a class="top-link" href="../oloom.html">← مدرسهٔ علوم</a>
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

<footer class="site-footer">طراحی و توسعه: مهدی شریفیان</footer>

<dialog id="helpDialog" aria-labelledby="helpDialogTitle">
  <div class="dlg-head">
    <h2 id="helpDialogTitle">راهنمای درس</h2>
    <button type="button" id="closeHelpBtn" aria-label="بستن راهنما">✕</button>
  </div>
  <p><b>🎬 فیلم درس:</b> حکیم درس را صفحه به صفحه، درست مثل کتاب، توضیح می‌دهد. سر هر پرسش، فیلم صبر می‌کند تا فکر کنی و جواب را بگویی؛ بعد «ادامه» را بزن. با دکمه‌های → و ← بخش قبل و بعد را ببین یا از فهرست بخش‌ها، هر قسمتی را دوباره ببین.</p>
  <p><b>🎮 بازی‌ها و آزمایش:</b> آنچه در فیلم دیدی را خودت انجام بده. هر بازی تا سه ستاره دارد و می‌توانی دوباره بازی کنی.</p>
  <p><b>✍ پاسخ‌ها:</b> پاسخ درست همهٔ پرسش‌های کتاب؛ اول خودت فکر کن، بعد پاسخ را ببین و در کتابت بنویس.</p>
  <p><b>🏆 آزمون پایانی:</b> همهٔ سؤال‌ها را جواب بده تا گواهی‌نامه‌ات ساخته شود. نتیجه برای آموزگار فرستاده می‌شود و پیشرفتت روی همین دستگاه ذخیره می‌ماند.</p>
</dialog>

<script src="../hakim-core.js"></script>
<script src="../js/hakim-companion.js"></script>
<script src="../js/hakim-worlds.js"></script>
<script src="../js/hakim-cert.js"></script>
<script src="end-song.js"></script>
<script src="oloom5/engine.js"></script>
<script src="oloom5/d{{NN}}/data.js"></script>
<script src="oloom5/d{{NN}}/lesson.js"></script>
<script>/* نتیجه‌ها با HakimCompanion.reportAnswer و reportStage به پنل معلم می‌رود */ OLOOM.start({ gameId: 'oloom5-d{{NN}}' });</script>
<script src="../js/hakim-visit.js" defer></script>
<!-- hakim-core:start -->
<script src="../js/hakim-read-aloud.js" defer></script>
<script src="../js/hakim-security.js" defer></script>
<script src="../js/hakim-a11y.js" defer></script>
<script src="../js/hakim-sw-register.js" defer></script>
<!-- hakim-core:end -->
</body>
</html>
