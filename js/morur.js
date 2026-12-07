/* morur.js — «مرور هوشمند و چالش روزانه»
   کارت‌ها از بانک hakim_review_v1 (Hakim Core) می‌آیند؛ هر جلسه ۵ دقیقه، حداکثر ۱۲ کارت، با جعبهٔ لایتنر.
   سه نوع کارت: چندگزینه‌ای (وقتی پاسخ‌های هم‌خانواده هست)، «فکر کن ← بگو ← برگردان» با چرک‌نویس،
   و «نوشتن روی خط» برای تمرین‌های قلمستان. پایان جلسه با Hakim.saveSession به ردیاب معلم می‌رود. */
(function () {
  'use strict';
  var F = window.HakimFamily, H = window.Hakim;
  if (!F) return;
  var $ = function (id) { return document.getElementById(id); };
  var fa = F.fa;
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SESSION_SECONDS = 300, SESSION_MAX = 12;
  var BOX_COLORS = ['#fb7185', '#f59e0b', '#facc15', '#5eead4', '#60a5fa', '#a78bfa'];
  var BOX_NAMES = ['خانهٔ ۱: تازه', 'خانهٔ ۲: فردا', 'خانهٔ ۳: ۲ روز', 'خانهٔ ۴: ۴ روز', 'خانهٔ ۵: ۷ روز', 'یاد گرفته'];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function studentName() { try { return (window.HakimStudent && HakimStudent.name('')) || ''; } catch (e) { return ''; } }
  function face(el, mood) { if (!el) return; try { if (H && H.renderFace) { H.renderFace(mood, el); return; } } catch (e) { /* */ } el.textContent = '🧙'; }
  function say(text, mood) { $('mrSay').textContent = text; if (mood) face($('mrFace'), mood); }
  function persianDate(d) { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d || new Date()); } catch (e) { return fa(F.dayStr(d)); } }
  function persianDay(day) { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric' }).format(new Date(day + 'T12:00:00')); } catch (e) { return fa(day.slice(8)); } }
  function persianLong(day) { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(day + 'T12:00:00')); } catch (e) { return fa(day); } }
  function persianMonth(day) { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' }).format(new Date(day + 'T12:00:00')); } catch (e) { return ''; } }
  /* جایگاه روز در هفتهٔ ایرانی: شنبه = ۰ … جمعه = ۶ */
  function weekIdx(day) { return (new Date(day + 'T12:00:00').getDay() + 1) % 7; }
  var WEEK_NAMES = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  var WEEK_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  var WEEK_GOAL = 5;
  /* رمزهای یادگیری حکیم؛ هر روز یکی (همه بر پایهٔ روش‌های مطالعهٔ کتاب‌های درسی: فکر کردن، بلند گفتن، نوشتن، فاصله‌دادن) */
  var TIPS = [
    'کمی مرورِ هر روز، از یک مرور طولانیِ آخر هفته بهتر در ذهن می‌ماند.',
    'قبل از برگرداندن کارت، جواب را بلند بگو؛ گفتن، یادگیری را محکم‌تر می‌کند.',
    'اشتباه، نشانهٔ یاد گرفتن است نه شکست. هر کارت اشتباه، یک فرصت تازه است.',
    'برای پرسش‌های حساب، اول روی چرک‌نویس یا دفترت حساب کن، بعد جواب بده.',
    'وقتی جواب را دیدی، از خودت بپرس «چرا این درست است؟» تا دلیلش را هم یاد بگیری.',
    'خواب کافی شب، چیزهایی را که امروز مرور کردی در ذهنت جا می‌اندازد.',
    'چیزی را که یاد گرفتی برای یکی از اعضای خانواده توضیح بده؛ بهترین مرور همین است.',
    'هم‌آواها و املای سخت را یک بار هم روی کاغذ بنویس؛ دست هم یاد می‌گیرد.',
    'بین مرور و بازی، کمی بدن را تکان بده و آب بنوش؛ ذهن تازه‌تر می‌شود.',
    'هدف هفته را کوچک بگیر و هر روز انجامش بده؛ پیوستگی از سرعت مهم‌تر است.',
    'سر پرسش‌های فیلم درس علوم، فیلم را نگه دار و اول خودت جواب بده؛ بعد ببین حکیم چه می‌گوید.',
    'هر ماه برنامهٔ همان ماه را در «تقویم یادگیری» ببین و بازی‌ها و درس‌هایش را یکی‌یکی مهر کن.'
  ];
  function gameLabel(id) { var g = F.game(id); return g ? { icon: g.icon, title: F.shortTitle(g), href: g.href } : { icon: '🎮', title: id, href: 'index.html' }; }
  function quoted(q) { var m = /«([^»]{1,40})»/.exec(q || ''); return m ? m[1] : ''; }
  function isWriteCard(x) { return x.g === 'khat5-qalam' || /^skill:khat/.test(x.d || ''); }
  function shownAnswer(x) { return isWriteCard(x) && quoted(x.q) ? '✒️ «' + quoted(x.q) + '»' : x.a; }

  /* ─────────── آسمان پرستاره ─────────── */
  (function sky() {
    var el = $('famSky'); if (!el) return;
    var html = '';
    for (var i = 0; i < 46; i++) html += '<i style="top:' + (Math.random() * 100).toFixed(1) + '%;left:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 4).toFixed(2) + 's;transform:scale(' + (0.6 + Math.random() * 1.2).toFixed(2) + ')"></i>';
    el.innerHTML = html;
  })();

  /* ─────────── چالش روزانه ─────────── */
  function renderDaily(fresh) {
    var r = F.refreshDaily();
    var done = r.tasks.filter(function (t) { return t.done; }).length;
    $('dcVal').textContent = fa(done) + '/۳';
    $('dcArc').style.strokeDashoffset = String(263.9 * (1 - done / 3));
    $('dcPill').textContent = done === 3 ? 'مهر طلایی گرفتی!' : fa(3 - done) + ' قدم تا مهر طلایی';
    $('dcList').innerHTML = r.tasks.map(function (t) {
      var go = t.done ? '' : (t.href === 'morur.html#review'
        ? '<button type="button" class="dc-go" data-act="review">شروع ←</button>'
        : (t.href ? '<a class="dc-go" href="' + esc(t.href) + '">برو ←</a>' : ''));
      return '<li class="dc-task' + (t.done ? ' done' : '') + '"><span class="ic" aria-hidden="true">' + t.icon + '</span>' +
        '<span><b>' + esc(t.title) + '</b><span class="s">' + esc(t.sub) + '</span></span>' +
        '<span class="chk" role="img" aria-label="' + (t.done ? 'انجام شد' : 'هنوز انجام نشده') + '">✓</span>' + go + '</li>';
    }).join('');
    var st = $('dcStamp');
    st.classList.toggle('on', !!r.rec.stamp);
    if (r.newly || fresh) { st.classList.remove('fresh'); void st.offsetWidth; st.classList.add('fresh'); }
    if (r.newly) { confetti(); stampSong(); }
    renderStreak();
    renderCalendar();
    return r;
  }
  function renderStreak() {
    var s = F.streak();
    $('mrStreak').textContent = fa(s.now);
    $('mrBest').textContent = 'رکورد: ' + fa(s.best) + ' روز';
    $('mrFlame').classList.toggle('cold', s.now === 0);
    $('mrFlame').setAttribute('aria-label', 'شعلهٔ روزهای پیاپی: ' + fa(s.now) + ' روز؛ رکورد ' + fa(s.best) + ' روز');
    var nb = F.STREAK_BADGES.filter(function (b) { return s.now < b.n; })[0];
    $('mrNextBar').style.width = (nb ? Math.round(100 * s.now / nb.n) : 100) + '%';
    $('mrNextTxt').textContent = nb ? fa(nb.n - s.now) + ' روز تا «' + nb.name + '»' : 'همهٔ نشان‌ها مال توست!';
    $('mrBadges').innerHTML = F.STREAK_BADGES.map(function (b) {
      var got = s.best >= b.n;
      return '<span class="badge' + (got ? ' got' : '') + '"><span class="bi" aria-hidden="true">' + b.icon + '</span>' + esc(b.name) + (got ? '' : ' <span class="sr-only">(هنوز به دست نیامده)</span>') + '</span>';
    }).join('');
  }
  function renderCalendar() {
    var today = F.dayStr(), d = F.daily(), active = {};
    F.sessions().forEach(function (x) { if (x.day) active[x.day] = 1; });
    var cells = '', first = F.addDays(today, -27), nActive = 0, nStamp = 0;
    for (var p = weekIdx(first); p > 0; p--) cells += '<span class="pad" aria-hidden="true"></span>';
    for (var i = 27; i >= 0; i--) {
      var day = F.addDays(today, -i), rec = d.days[day] || {};
      var cls = rec.stamp ? 'stamp' : ((active[day] || rec.review) ? 'part' : '');
      var state = rec.stamp ? 'مهر طلایی' : (cls ? 'فعال' : 'استراحت');
      if (cls) nActive++; if (rec.stamp) nStamp++;
      cells += '<span class="d ' + cls + (day === today ? ' today' : '') + '" role="listitem" aria-label="' + esc(persianLong(day)) + ': ' + state + '">' + persianDay(day) + '</span>';
    }
    $('calGrid').innerHTML = cells;
    var m1 = persianMonth(first), m2 = persianMonth(today);
    $('calPill').textContent = m1 && m2 ? (m1 === m2 ? m1 : m1 + ' تا ' + m2) : '۴ هفتهٔ اخیر';
    $('calStats').innerHTML = '<b>' + fa(nActive) + '</b> روز فعال و <b>' + fa(nStamp) + '</b> مهر طلایی در ۲۸ روز اخیر';
    renderWeek(active, d);
  }
  /* هدف هفته: دست‌کم ۵ روز از شنبه تا جمعه بازی یا مرور */
  function renderWeek(active, d) {
    var today = F.dayStr(), sat = F.addDays(today, -weekIdx(today)), n = 0, html = '';
    for (var i = 0; i < 7; i++) {
      var day = F.addDays(sat, i), rec = d.days[day] || {}, future = day > today;
      var cls = future ? 'future' : rec.stamp ? 'stamp' : (active[day] || rec.review) ? 'part' : 'rest';
      if (cls === 'stamp' || cls === 'part') n++;
      var st = future ? 'هنوز نرسیده' : cls === 'stamp' ? 'مهر طلایی' : cls === 'part' ? 'فعال' : 'بدون فعالیت';
      html += '<li class="wd ' + cls + (day === today ? ' today' : '') + '" style="--i:' + i + '"><span class="dot" aria-hidden="true"></span><span class="n">' + WEEK_SHORT[i] + '</span><span class="sr-only">' + WEEK_NAMES[i] + ': ' + st + '</span></li>';
    }
    $('wkDays').innerHTML = html;
    $('wkDays').style.setProperty('--wk', Math.min(1, n / WEEK_GOAL));
    $('wkGoal').classList.toggle('met', n >= WEEK_GOAL);
    $('wkTxt').textContent = n >= WEEK_GOAL ? 'هدف این هفته کامل شد! 🎉 (' + fa(n) + ' روز)' : fa(n) + ' از ' + fa(WEEK_GOAL) + ' روز — ' + fa(WEEK_GOAL - n) + ' روز دیگر';
  }

  /* ─────────── جعبه‌های لایتنر ─────────── */
  function renderBoxes() {
    var b = F.bank(), counts = [0, 0, 0, 0, 0, 0];
    b.forEach(function (x) { counts[Math.min(5, x.box || 0)]++; });
    $('rvBoxes').innerHTML = counts.map(function (n, i) {
      var bars = ''; for (var k = 0; k < Math.min(n, 7); k++) bars += '<i style="--k:' + k + '"></i>';
      return '<div class="box' + (n ? '' : ' empty-box') + '" style="--c:' + BOX_COLORS[i] + '"><div class="stack" aria-hidden="true">' + bars + '<span class="front">' + (i < 5 ? fa(i + 1) : '★') + '</span></div><b>' + fa(n) + '</b><small>' + BOX_NAMES[i] + '</small></div>';
    }).join('');
    var due = F.dueItems();
    $('rvPill').textContent = fa(due.length) + ' کارت امروز';
    var body = '';
    if (!b.length) {
      body = '<div class="empty"><span class="em" aria-hidden="true">🌱</span><b>جعبهٔ مرورت هنوز خالی است.</b><p class="fam-muted">وقتی در بازی‌های حکیمستان پاسخی نادرست بدهی، همان پرسش این‌جا کارت مرور می‌شود. امروز با «بازی روز» شروع کن!</p>' +
        '<a class="big-btn" href="' + esc(F.gameOfDay().href) + '">' + F.gameOfDay().icon + ' بازی روز: ' + esc(F.shortTitle(F.gameOfDay())) + '</a></div>';
    } else if (!due.length) {
      var active = b.filter(function (x) { return (x.box || 0) < F.MASTER_BOX; }).sort(function (p, q) { return String(p.due).localeCompare(String(q.due)); });
      body = '<div class="empty"><span class="em" aria-hidden="true">🌙</span><b>کارت‌های امروز تمام شده‌اند.</b>' +
        (active.length ? '<p class="fam-muted">کارت بعدی ' + esc(persianLong(active[0].due)) + ' برمی‌گردد. اگر دلت می‌خواهد، می‌توانی زودتر هم مرور کنی.</p><button type="button" class="ghost-btn" data-act="early">مرور زودهنگام (' + fa(Math.min(SESSION_MAX, active.length)) + ' کارت)</button>' : '<p class="fam-muted">همهٔ کارت‌ها یاد گرفته شده‌اند! 🎉</p>') + '</div>';
    } else {
      var per = {};
      due.forEach(function (x) { per[x.g] = (per[x.g] || 0) + 1; });
      body = '<div class="rv-start"><button type="button" class="big-btn" data-act="review">⏳ شروع مرور ۵ دقیقه‌ای</button>' +
        '<span class="fam-muted">' + fa(Math.min(SESSION_MAX, due.length)) + ' کارت در این نوبت' + (due.length > SESSION_MAX ? ' (بقیه برای نوبت بعد)' : '') + '</span></div>' +
        (Object.keys(per).length > 1
          ? '<div class="games-due" role="group" aria-label="مرور فقط یک بازی"><span class="gd-label">یا فقط کارت‌های یک بازی:</span>' + Object.keys(per).map(function (g) { var L = gameLabel(g); return '<button type="button" class="gd" data-act="review-g" data-g="' + esc(g) + '"><span aria-hidden="true">' + L.icon + '</span> ' + esc(L.title) + ' <b>' + fa(per[g]) + '</b></button>'; }).join('') + '</div>'
          : '<div class="games-due" aria-label="کارت‌های امروز به تفکیک بازی">' + Object.keys(per).map(function (g) { var L = gameLabel(g); return '<span>' + L.icon + ' ' + esc(L.title) + ': ' + fa(per[g]) + '</span>'; }).join('') + '</div>');
    }
    $('rvBody').innerHTML = body;
    renderForecast(b);
    renderMastered(b);
  }
  /* پیش‌بینی ۷ روز: امروز (با عقب‌افتاده‌ها) + شش روز بعد */
  function forecast(b) {
    var today = F.dayStr(), out = [];
    for (var i = 0; i < 7; i++) {
      var day = F.addDays(today, i);
      out.push({ day: day, n: b.filter(function (x) { return (x.box || 0) < F.MASTER_BOX && (i === 0 ? (!x.due || x.due <= day) : x.due === day); }).length });
    }
    return out;
  }
  function renderForecast(b) {
    var box = $('rvForecast'), active = b.filter(function (x) { return (x.box || 0) < F.MASTER_BOX; });
    box.hidden = !active.length;
    if (!active.length) return;
    var fc = forecast(b), max = Math.max(1, Math.max.apply(null, fc.map(function (f) { return f.n; })));
    var label = fc.map(function (f, i) { return (i === 0 ? 'امروز' : i === 1 ? 'فردا' : WEEK_NAMES[weekIdx(f.day)]) + ' ' + fa(f.n) + ' کارت'; }).join('، ');
    $('fcBars').setAttribute('role', 'img');
    $('fcBars').setAttribute('aria-label', 'پیش‌بینی مرور: ' + label);
    $('fcBars').innerHTML = fc.map(function (f, i) {
      return '<div class="fc-bar' + (i === 0 ? ' now' : '') + (f.n ? '' : ' zero') + '" style="--h:' + Math.round(100 * f.n / max) + '%;--i:' + i + '"><b>' + fa(f.n) + '</b><i></i><small>' + (i === 0 ? 'امروز' : i === 1 ? 'فردا' : '<span class="fc-l">' + WEEK_NAMES[weekIdx(f.day)] + '</span><span class="fc-s" aria-hidden="true">' + WEEK_SHORT[weekIdx(f.day)] + '</span>') + '</small></div>';
    }).join('');
  }
  function renderMastered(b) {
    var m = b.filter(function (x) { return (x.box || 0) >= F.MASTER_BOX; });
    $('msPill').textContent = fa(m.length);
    $('msBody').innerHTML = m.length
      ? '<div class="mastered">' + m.slice(-24).reverse().map(function (x) { var L = gameLabel(x.g); return '<div><span class="ms-ic" aria-hidden="true">' + L.icon + '</span><b>' + esc(shownAnswer(x)) + '</b><span class="fam-muted ms-q">' + esc(x.q.length > 80 ? x.q.slice(0, 78) + '…' : x.q) + '</span><small class="ms-meta">' + esc(L.title) + (x.mastered ? ' · ' + esc(persianLong(x.mastered)) : '') + '</small></div>'; }).join('') + '</div>'
      : '<p class="fam-muted">کارتی که از هر پنج خانه بگذرد، این‌جا مثل یک گنج می‌درخشد.</p>';
  }

  /* ─────────── چرک‌نویس / صفحهٔ نوشتن ─────────── */
  function makePad(canvas) {
    var ctx = canvas.getContext('2d'), drawing = false, last = null, ink = 0;
    function fit() {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width) return;
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 4;
    }
    function pt(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    canvas.addEventListener('pointerdown', function (e) { if (!canvas.width) fit(); drawing = true; last = pt(e); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* */ } e.preventDefault(); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return; var p = pt(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      ink += Math.abs(p.x - last.x) + Math.abs(p.y - last.y); last = p;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { canvas.addEventListener(t, function () { drawing = false; }); });
    requestAnimationFrame(fit);
    return { clear: function () { ctx.clearRect(0, 0, canvas.width, canvas.height); ink = 0; }, ink: function () { return ink; }, fit: fit };
  }

  /* ─────────── جلسهٔ مرور ─────────── */
  var S = null;
  function startSession(early, onlyGame) {
    var list = early
      ? F.bank().filter(function (x) { return (x.box || 0) < F.MASTER_BOX; }).sort(function (p, q) { return String(p.due).localeCompare(String(q.due)); })
      : F.dueItems();
    if (onlyGame) list = list.filter(function (x) { return x.g === onlyGame; });
    list = list.slice(0, SESSION_MAX);
    if (!list.length) return;
    S = { queue: list.slice(), total: list.length, idx: 0, left: SESSION_SECONDS, started: Date.now(), right: 0, wrong: 0, up: 0, combo: 0, bestCombo: 0, mastered: 0, again: {}, moves: [], timer: null, timeUp: false, opener: document.activeElement };
    $('rvStage').classList.add('on');
    $('rvCombo').hidden = true;
    document.body.style.overflow = 'hidden';
    tick();
    S.timer = setInterval(tick, 1000);
    nextCard();
  }
  function tick() {
    if (!S) return;
    var m = Math.floor(S.left / 60), s = S.left % 60;
    $('rvClock').textContent = fa(m) + ':' + fa(s < 10 ? '0' + s : s);
    $('rvTimer').classList.toggle('low', S.left <= 30);
    if (S.left <= 0) { S.timeUp = true; clearInterval(S.timer); return; }
    S.left--;
  }
  function progress() {
    var doneN = Math.min(S.total, S.idx);
    $('rvProg').style.width = (100 * doneN / S.total) + '%';
    $('rvCount').textContent = fa(doneN) + '/' + fa(S.total);
  }
  function nextCard() {
    progress();
    if (!S.queue.length || S.timeUp) { finish(); return; }
    var x = S.queue.shift();
    var second = !!S.again[x.k];
    var L = gameLabel(x.g);
    var kind = isWriteCard(x) && quoted(x.q) ? 'write' : (F.optionsFor(x, F.bank()) ? 'choice' : 'recall');
    var html = '<article class="rv-card" aria-live="polite">' +
      '<div class="rv-src"><span class="gi" aria-hidden="true">' + L.icon + '</span><b>' + esc(L.title) + '</b>' + (x.st ? '<span>— ' + esc(x.st) + '</span>' : '') +
      '<span class="miss">' + (second ? 'یک بار دیگر، همین حالا' : 'خانهٔ ' + fa((x.box || 0) + 1)) + '</span></div>';
    if (kind === 'write') {
      var word = quoted(x.q);
      html += '<p class="rv-q">✒️ «' + esc(word) + '» را روی خط، شبیه سرمشق بنویس.</p>' +
        '<p class="rv-hint">با انگشت یا قلم روی سرمشقِ کم‌رنگ بنویس: از راست به چپ، آرام و پیوسته. بعد یک بار هم روی کاغذ دفترت بنویس.</p>' +
        '<div class="pad-wrap"><div class="lines"></div><div class="guide" aria-hidden="true">' + esc(word) + '</div><canvas id="rvPad" aria-label="صفحهٔ نوشتن روی سرمشق"></canvas></div>' +
        '<div class="pad-tools"><button type="button" class="ghost-btn" data-act="clear">🧽 پاک کن</button><button type="button" class="ghost-btn" data-act="guide">👁️ سرمشق را پنهان کن</button><a class="ghost-btn" style="text-decoration:none;display:inline-flex;align-items:center" href="' + esc(L.href) + '">✒️ تمرین کامل در قلمستان</a></div>' +
        '<div class="rv-self on" style="margin-top:12px"><button type="button" class="ok-btn" data-self="1">✅ نوشتم و شبیه سرمشق شد</button><button type="button" class="no-btn" data-self="0">🔁 باید بیشتر تمرین کنم</button></div>';
    } else if (kind === 'choice') {
      var opts = F.optionsFor(x, F.bank()).slice().sort(function () { return Math.random() - 0.5; });
      html += '<p class="rv-q">' + esc(x.q) + '</p><p class="rv-hint">اول در ذهنت جواب را پیدا کن، بعد گزینه را بزن. (کلیدهای ۱ تا ' + fa(opts.length) + ' هم کار می‌کنند.)</p>' +
        '<div class="rv-opts" role="group" aria-label="گزینه‌ها">' + opts.map(function (o, i) { return '<button type="button" class="rv-opt" data-opt="' + esc(o) + '"><b aria-hidden="true">' + fa(i + 1) + '.</b> ' + esc(o) + '</button>'; }).join('') + '</div>';
    } else {
      html += '<p class="rv-q">' + esc(x.q) + '</p>' +
        '<div class="rv-think"><div class="rv-steps" aria-label="مراحل"><span>۱. فکر کن</span><span>۲. بلند بگو یا بنویس</span><span>۳. کارت را برگردان</span></div>' +
        '<details class="scratch"><summary>📝 چرک‌نویس (برای حساب یا نوشتن)</summary><div class="pad-wrap"><div class="lines"></div><canvas id="rvPad" aria-label="چرک‌نویس"></canvas></div><div class="pad-tools"><button type="button" class="ghost-btn" data-act="clear">🧽 پاک کن</button></div></details>' +
        '<button type="button" class="big-btn" data-act="flip">🔄 کارت را برگردان</button>' +
        '<div class="rv-ans" id="rvAns"><b>پاسخ درست:</b> ' + esc(x.a) + (x.w ? '<span class="old">پاسخ قبلی تو: ' + esc(x.w) + '</span>' : '') + '</div>' +
        '<div class="rv-self" id="rvSelf"><button type="button" class="ok-btn" data-self="1">✅ درست گفته بودم</button><button type="button" class="no-btn" data-self="0">🔁 هنوز نه</button></div></div>';
    }
    html += '<div class="rv-fb" id="rvFb" hidden><span class="mini" id="rvMini" aria-hidden="true"></span><span id="rvFbText"></span></div>' +
      '<div class="rv-next" id="rvNext"><button type="button" class="big-btn" data-act="next">' + (S.queue.length && !S.timeUp ? 'کارت بعدی ←' : 'پایان و دیدن نتیجه ←') + '</button></div></article>';
    $('rvCard').innerHTML = html;
    S.cur = { x: x, kind: kind, second: second, answered: false };
    var c = $('rvPad'); S.pad = c ? makePad(c) : null;
    var details = document.querySelector('#rvCard details.scratch');
    if (details) details.addEventListener('toggle', function () { if (details.open && S && S.pad) S.pad.fit(); });
    var first = $('rvCard').querySelector('.rv-opt, [data-act="flip"], [data-self]');
    if (first) first.focus({ preventScroll: false });
  }
  function answer(ok, picked) {
    var cur = S.cur; if (!cur || cur.answered) return;
    cur.answered = true;
    var x = cur.x, beforeBox = x.box || 0;
    if (!cur.second) {
      var res = F.grade(x.k, ok);
      if (ok) { S.right++; S.up++; S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo); if (res && res.box >= F.MASTER_BOX) S.mastered++; }
      else { S.wrong++; S.combo = 0; }
      var cb = $('rvCombo');
      cb.hidden = S.combo < 2;
      if (S.combo >= 2) { cb.textContent = '🔥 ' + fa(S.combo) + ' درستِ پشت‌سرهم'; cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); }
      S.moves.push({ q: x.q, a: x.a, shown: shownAnswer(x), ok: ok, from: beforeBox, to: res ? res.box : 0, g: x.g });
      if (!ok && !S.again[x.k]) { S.again[x.k] = 1; S.queue.push(x); S.total++; }
    }
    S.idx++;
    if (cur.kind === 'choice') {
      Array.prototype.forEach.call(document.querySelectorAll('#rvCard .rv-opt'), function (b) {
        b.disabled = true;
        if (b.getAttribute('data-opt') === x.a) b.classList.add('right');
        else if (b.getAttribute('data-opt') === picked) b.classList.add('wrong');
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll('#rvCard [data-self]'), function (b) { b.disabled = true; });
    var name = studentName();
    var msg;
    if (ok && cur.second) msg = 'همین است! حالا در ذهنت محکم‌تر شد. فردا دوباره سراغش می‌آییم.';
    else if (ok) {
      var nb = Math.min(F.MASTER_BOX, beforeBox + 1);
      msg = nb >= F.MASTER_BOX ? '🏅 این کارت از هر پنج خانه گذشت و رفت توی گنجینهٔ یاد گرفته‌ها!' : 'آفرین' + (name ? ' ' + name : '') + '! کارت به خانهٔ ' + fa(nb + 1) + ' رفت و ' + fa(F.BOX_DAYS[nb]) + ' روز دیگر برمی‌گردد.';
    } else {
      msg = cur.kind === 'write'
        ? 'نوشتن با تمرین قشنگ می‌شود. یک بار دیگر آرام روی سرمشق بنویس؛ فردا هم این کلمه را با هم می‌نویسیم.'
        : 'اشکالی ندارد؛ مغز با همین اشتباه‌ها یاد می‌گیرد. پاسخ درست: «' + x.a + '». آخر همین جلسه یک بار دیگر می‌پرسم.';
    }
    $('rvFb').hidden = false;
    face($('rvMini'), ok ? (cur.second ? 'wink' : 'happy') : 'thinking');
    $('rvFbText').textContent = msg;
    $('rvNext').classList.add('on');
    var nx = $('rvNext').querySelector('button'); if (nx) nx.focus();
  }
  function finish() {
    if (!S) return;
    clearInterval(S.timer);
    var spent = Math.max(1, Math.round((Date.now() - S.started) / 1000));
    var graded = S.right + S.wrong;
    var pct = graded ? Math.round(100 * S.right / graded) : 0;
    var stars = graded ? (pct >= 90 ? 3 : pct >= 60 ? 2 : 1) : 0;
    if (graded) {
      try { if (H && H.saveSession) H.saveSession({ game_id: F.REVIEW_GAME, experiment_id: 'daily-review', score: pct, stars: stars, completed: true, duration: spent, details: { cards: graded, right: S.right, mastered: S.mastered } }); } catch (e) { /* */ }
    }
    var r = F.markReviewDone();
    var name = studentName();
    var html = '<div class="rv-sum rv-card"><span class="trophy" aria-hidden="true">' + (pct >= 90 ? '🏆' : pct >= 60 ? '🌟' : '💪') + '</span>' +
      '<h2>' + (S.timeUp ? 'پنج دقیقه تمام شد!' : 'مرور امروز تمام شد!') + '</h2>' +
      '<p class="fam-muted">' + (name ? esc(name) + ' جان، ' : '') + 'مرور کوتاهِ هر روز، از یک جلسهٔ طولانی در هفته اثر بیشتری دارد.</p>' +
      '<div class="rv-stats"><div><b>' + fa(S.right) + '</b><small>درست</small></div><div><b>' + fa(S.wrong) + '</b><small>برگشت به خانهٔ ۱</small></div><div><b>' + fa(S.mastered) + '</b><small>یاد گرفته‌شده</small></div></div>' +
      (S.moves.length ? '<ul class="rv-moves">' + S.moves.map(function (m) { return '<li>' + (m.ok ? '⬆️' : '↩️') + ' <b>' + esc(m.shown) + '</b> — ' + esc(m.q.length > 70 ? m.q.slice(0, 68) + '…' : m.q) + '</li>'; }).join('') + '</ul>' : '') +
      (S.bestCombo >= 3 ? '<p class="rv-best">🔥 بهترین زنجیره: ' + fa(S.bestCombo) + ' جواب درستِ پشت‌سرهم</p>' : '') +
      (function () { var t = forecast(F.bank())[1].n; return t ? '<p class="fam-muted">فردا ' + fa(t) + ' کارت برای مرور برمی‌گردد. منتظرت هستم!</p>' : ''; })() +
      (r.newly ? '<div class="dc-stamp on fresh" style="display:block"><span class="seal">مهر<br>امروز</span><p><b>چالش امروز کامل شد!</b></p></div>' : '') +
      '<button type="button" class="big-btn" data-act="close">بازگشت به صفحهٔ مرور</button></div>';
    $('rvCard').innerHTML = html;
    $('rvProg').style.width = '100%';
    var b = $('rvCard').querySelector('[data-act="close"]'); if (b) b.focus();
    if (pct >= 60 || r.newly) confetti();
    if (r.newly) stampSong();
    S.finished = true;
  }
  function closeSession() {
    if (!S) return;
    clearInterval(S.timer);
    var opener = S.opener;
    S = null;
    $('rvStage').classList.remove('on');
    document.body.style.overflow = '';
    refreshAll();
    var t = document.querySelector('[data-act="review"], [data-act="early"]') || opener;
    if (t && t.focus) t.focus();
  }

  /* «مهر طلایی»: جینگل کوتاهِ حکیمستان وقتی سه قدمِ چالش امروز کامل می‌شود (games/end-song.js) */
  function stampSong() {
    try { if (window.HakimEndSong) window.HakimEndSong.play('daily', { delay: 450 }); } catch (e) {}
  }
  function confetti() {
    if (reduce) return;
    var box = document.createElement('div'); box.className = 'fam-confetti'; box.setAttribute('aria-hidden', 'true');
    var colors = ['#fcd34d', '#5eead4', '#a78bfa', '#fb7185', '#60a5fa', '#86efac'], html = '';
    for (var i = 0; i < 70; i++) html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + colors[i % colors.length] + ';animation-delay:' + (Math.random() * 0.8).toFixed(2) + 's;animation-duration:' + (2 + Math.random() * 1.6).toFixed(2) + 's"></i>';
    box.innerHTML = html; document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 4200);
    try { if (H && H.burstConfetti) H.burstConfetti(); } catch (e) { /* */ }
  }

  /* ─────────── رویدادها ─────────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-opt],[data-self]'); if (!t) return;
    if (t.hasAttribute('data-opt')) { if (S && S.cur) answer(t.getAttribute('data-opt') === S.cur.x.a, t.getAttribute('data-opt')); return; }
    if (t.hasAttribute('data-self')) { if (S && S.cur) answer(t.getAttribute('data-self') === '1'); return; }
    var act = t.getAttribute('data-act');
    if (act === 'review') { if (F.dueItems().length) startSession(false); else { var el = $('review'); if (el) el.scrollIntoView(); } }
    else if (act === 'early') startSession(true);
    else if (act === 'review-g') startSession(false, t.getAttribute('data-g'));
    else if (act === 'next') nextCard();
    else if (act === 'close') closeSession();
    else if (act === 'clear') { if (S && S.pad) S.pad.clear(); }
    else if (act === 'guide') { var g = document.querySelector('#rvCard .guide'); if (g) { var hide = g.style.visibility !== 'hidden'; g.style.visibility = hide ? 'hidden' : 'visible'; t.textContent = hide ? '👁️ سرمشق را نشان بده' : '👁️ سرمشق را پنهان کن'; } }
    else if (act === 'flip') { $('rvAns').classList.add('on'); $('rvSelf').classList.add('on'); t.hidden = true; var ok = $('rvSelf').querySelector('button'); if (ok) ok.focus(); }
  });
  $('rvClose').addEventListener('click', function () { if (S && !S.finished && S.idx > 0) finish(); else closeSession(); });
  document.addEventListener('keydown', function (e) {
    if (!S) return;
    if (e.key === 'Escape') { e.preventDefault(); if (!S.finished && S.idx > 0) finish(); else closeSession(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call($('rvStage').querySelectorAll('button:not([disabled]),a[href],summary,canvas'), function (n) { return n.offsetParent !== null; });
      if (f.length) { var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    }
    var n = '۱۲۳۴'.indexOf(e.key) + 1 || '1234'.indexOf(e.key) + 1;
    if (n && S.cur && S.cur.kind === 'choice' && !S.cur.answered) { var b = document.querySelectorAll('#rvCard .rv-opt')[n - 1]; if (b) b.click(); }
  });

  function greet() {
    var name = studentName(), due = F.dueItems().length, s = F.streak(), h = new Date().getHours();
    var hi = h < 12 ? 'صبح بخیر' : h < 17 ? 'روزت بخیر' : 'عصرت بخیر';
    var who = name ? name + ' جان' : 'دوست من';
    if (due) say(hi + ' ' + who + '! امروز ' + fa(due) + ' کارت منتظر توست. فقط پنج دقیقه، با هم.', 'wise');
    else if (F.bank().length) say(hi + ' ' + who + '! کارت‌های امروز تمام شده‌اند' + (s.now ? ' و شعلهٔ ' + fa(s.now) + ' روزه‌ات روشن است 🔥' : '') + '. حالا نوبت بازی روز است.', 'happy');
    else say(hi + ' ' + who + '! من حکیمم. هر پرسشی که در بازی‌ها اشتباه شود، این‌جا کارت مرور می‌شود تا با هم دوباره یادش بگیریم.', 'wise');
  }
  /* پیام خانواده از «گزارش خانواده»؛ با دیدنش، والدین در گزارش «دیده شد» را می‌بینند */
  function renderFamilyNote() {
    var box = $('mrFamNote'); if (!box) return;
    var n = null; try { n = JSON.parse(localStorage.getItem('hakim_family_note_v1') || 'null'); } catch (e) { n = null; }
    if (!n || !n.text) { box.hidden = true; return; }
    $('mrFamNoteText').textContent = String(n.text).slice(0, 140);
    box.hidden = false;
    if (!n.seen) { n.seen = true; n.seenAt = new Date().toISOString(); try { localStorage.setItem('hakim_family_note_v1', JSON.stringify(n)); } catch (e) { /* */ } }
  }
  function renderCorner() { try { F.corner($('famCorner'), ['report', 'privacy', 'passport'], { title: '👨‍👩‍👦 گوشهٔ خانواده', sub: 'برای پدر و مادر، و برای قهرمان کوچک خانه', foot: 'همهٔ این‌ها فقط روی همین دستگاه ذخیره می‌شود و برای هیچ تبلیغی به کار نمی‌رود.' }); } catch (e) { /* */ } }
  function refreshAll() { renderDaily(false); renderBoxes(); greet(); renderFamilyNote(); renderCorner(); }

  $('mrDate').textContent = persianDate();
  $('mrTipText').textContent = TIPS[Math.floor(Date.now() / 864e5) % TIPS.length];
  face($('mrFace'), 'wise');
  refreshAll();
  if (location.hash === '#review' && F.dueItems().length) { /* فقط اسکرول؛ شروع با کلیک کاربر */ var rv = $('review'); if (rv) setTimeout(function () { rv.scrollIntoView(); }, 200); }
  window.addEventListener('storage', function (e) { if (!S && e.key && /hakim_(review|local_progress|daily|family_note)/.test(e.key)) refreshAll(); });
  window.MorurApp = { start: startSession, refresh: refreshAll, finish: finish };
})();
