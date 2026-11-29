/* hakim-family.js — هستهٔ مشترک «مرور هوشمند و چالش روزانه» (morur.html) و «گزارش خانواده» (gozaresh-khanevadeh.html)
   همه‌چیز فقط از localStorage همین دستگاه خوانده می‌شود:
   • hakim_local_progress_v1  جلسه‌های پایان‌یافته (Hakim Core)
   • hakim_review_v1          بانک پاسخ‌های نادرست برای مرور (Hakim Core.saveAnswer)
   • hakim_daily_v1           چالش روزانه، مهرهای پاسپورت و رکورد روزهای پیاپی
   فهرست بازی‌ها همان فهرست گذرنامهٔ قهرمان (masir-yadgiri.html) است. */
(function (global) {
  'use strict';
  var GAMES = [
    { id: 'math-learning-1', title: 'تقسیم چکشی (تقسیم و بخش‌پذیری)', cat: 'ریاضی پنجم', icon: '➗', href: 'games/math-learning-1.html', keys: ['tagsim-game-v1'] },
    { id: 'math-time-mission', title: 'مأموریت زمان (ثانیه و ساعت)', cat: 'ریاضی پنجم', icon: '⏱️', href: 'games/math-time-mission.html', keys: ['mission-time-entry-progress-v1'] },
    { id: 'math-olgoha', title: 'الگوستان (الگوهای عددی و هندسی)', cat: 'ریاضی پنجم', icon: '🔷', href: 'games/math-olgoha.html', keys: ['hakimestan_olgo_v1'] },
    { id: 'math-fasl2', title: 'کسرستان (فصل دوم ریاضی)', cat: 'ریاضی پنجم', icon: '🍕', href: 'games/math-fasl2.html', prefix: 'hakim_fasl2_' },
    { id: 'math-nesbat', title: 'نسبتستان (نسبت، تناسب و درصد)', cat: 'ریاضی پنجم', icon: '⚖️', href: 'games/math-nesbat.html', keys: ['hakimestan_nesbat_v2', 'hakimestan_nesbat_v1'] },
    { id: 'math-geometry', title: 'نقشستان (تقارن و چندضلعی‌ها)', cat: 'ریاضی پنجم', icon: '📐', href: 'games/math-geometry.html', prefix: 'hakim.geometry.v1.' },
    { id: 'math-decimals', title: 'ممیزستان (عددهای اعشاری)', cat: 'ریاضی پنجم', icon: '🔢', href: 'games/math-decimals.html', prefix: 'hakim.decimals.v1.' },
    { id: 'math-measurement', title: 'پیمانه‌ستان (مساحت، حجم و گنجایش)', cat: 'ریاضی پنجم', icon: '📏', href: 'games/math-measurement.html', keys: ['hakim.measurement.v1'] },
    { id: 'math-stats', title: 'آمارستان (نمودار، میانگین و احتمال)', cat: 'ریاضی پنجم', icon: '📊', href: 'games/math-stats.html', keys: ['hakim.stats.v1'] },
    { id: 'farsi5-vocab', title: 'واژه‌ستان فارسی پنجم', cat: 'فارسی و نگارش', icon: '📖', href: 'games/farsi5-vocab.html', keys: ['hk_farsi5_student_state_v1'] },
    { id: 'farsi5-hamava', title: 'هم‌آواستان (هم‌آواها و درست‌نویسی)', cat: 'فارسی و نگارش', icon: '🖋️', href: 'games/farsi5-hamava.html', keys: ['hakim.hamava.v1'] },
    { id: 'negaresh5-dastan', title: 'داستان‌سرا (کارگاه نویسندگی نگارش)', cat: 'فارسی و نگارش', icon: '✍️', href: 'games/negaresh5-dastan.html', keys: ['hakim.dastan.v1'] },
    { id: 'khat5-qalam', title: 'قلمستان (خوشنویسی تحریری)', cat: 'فارسی و نگارش', icon: '✒️', href: 'games/khat5-qalam.html', keys: ['hakim.qalam.v1', 'hakim.qalam.notebook.v1'] },
    { id: 'quran5-bagh', title: 'باغ آیه‌ها (آموزش قرآن)', cat: 'قرآن و هدیه‌های آسمان', icon: '🌷', href: 'games/quran5-bagh.html', keys: ['hakim.bagh.v1'] },
    { id: 'hediyeh5-mehr', title: 'سفر مهربانی (هدیه‌های آسمان)', cat: 'قرآن و هدیه‌های آسمان', icon: '🚐', href: 'games/hediyeh5-mehr.html', keys: ['hakim.mehr.v1'] },
    { id: 'lab2d', title: 'آزمایشگاه علوم پنجم', cat: 'علوم تجربی', icon: '🔬', href: 'games/lab2d.html', keys: ['hakim_lab2d_progress_v1'] },
    { id: 'iran-geography', title: 'ایران‌گرد کوچک (جغرافیای ایران)', cat: 'مطالعات اجتماعی', icon: '🧭', href: 'games/iran-geography.html', keys: ['hakim.irangeo.v1'] },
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
  function shortTitle(g) { return g ? g.title.replace(/\s*\(.*\)$/, '') : ''; }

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

  global.HakimFamily = {
    REVIEW_GAME: REVIEW_GAME, GAMES: GAMES, CATS: CATS, BOX_DAYS: BOX_DAYS, MASTER_BOX: MASTER_BOX, STREAK_BADGES: STREAK_BADGES,
    game: game, shortTitle: shortTitle, fa: fa, dayStr: dayStr, addDays: addDays,
    sessions: sessions, touched: touched,
    bank: bank, dueItems: dueItems, grade: grade, optionsFor: optionsFor,
    gameOfDay: gameOfDay, daily: daily, tasksFor: tasksFor, refreshDaily: refreshDaily, markReviewDone: markReviewDone, activeDays: activeDays, streak: streak
  };
})(typeof window !== 'undefined' ? window : this);
