/* ============================================================
   ایستگاه پایان فصل مطالعات اجتماعی پنجم — موتور مشترک (MOTST)
   پیشرفت: localStorage['hakim.motst.v1'] → { chapters: { ch1: { games:{}, quiz, cert } } }
   هر فصل = ۴ بازی کوتاه + آزمون + گواهی‌نامه؛ قبولی آزمون: score/total ≥ 0.7
   ============================================================ */
(function (g) {
  'use strict';
  var KEY = 'hakim.motst.v1', PASS = 0.7, DEFS = {}, D = null, root = null, tab = 'games';
  var fa = function (v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var el = function (tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  var q = function (sel, base) { return (base || document).querySelector(sel); };

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { chapters: {} }; } catch (e) { return { chapters: {} }; }
  }
  function save(all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} }
  function state() {
    var all = load(); all.chapters = all.chapters || {};
    var s = all.chapters[D.key] || (all.chapters[D.key] = { games: {}, quiz: null, cert: false });
    s.games = s.games || {}; return { all: all, s: s };
  }
  function learner() {
    var n = '';
    try { n = localStorage.getItem('hakimestan_student_name') || ''; } catch (e) {}
    return String(n).trim();
  }
  function report(extra) {
    try {
      if (g.Hakim && g.Hakim.saveSession) g.Hakim.saveSession({ gameId: D.gameId, chapter: D.chapter, at: Date.now(), data: extra });
      else if (g.HakimCompanion && g.HakimCompanion.report) g.HakimCompanion.report({ gameId: D.gameId, data: extra });
    } catch (e) {}
  }
  function pctGames(s) {
    var n = 0; D.games.forEach(function (gm) { if (s.games[gm.id]) n++; });
    return Math.round(n / D.games.length * 100);
  }

  /* ---------- تب‌ها ---------- */
  function renderTabs() {
    var st = state(), quiz = st.s.quiz, unlocked = !!quiz && (quiz.score / quiz.total) >= PASS;
    var tabs = [
      ['games', 'بازی‌ها', fa(pctGames(st.s)) + '٪'],
      ['quiz', 'آزمون پایانی فصل', quiz ? fa(quiz.score) + ' از ' + fa(quiz.total) : fa(D.quiz.length) + ' سؤال'],
      ['cert', 'گواهی‌نامه', (st.s.cert || unlocked) ? 'آماده ✓' : 'قفل']
    ];
    var wrap = el('div', 'st-tabs');
    wrap.setAttribute('role', 'tablist');
    tabs.forEach(function (t) {
      var b = el('button', 'st-tab', esc(t[1]) + ' <b>' + esc(t[2]) + '</b>');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.tab = t[0];
      b.setAttribute('aria-selected', tab === t[0] ? 'true' : 'false');
      b.onclick = function () { tab = t[0]; paint(); };
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* ---------- بازی‌ها ---------- */
  function renderGames() {
    var st = state(), box = el('div');
    var head = el('div', 'st-hero');
    head.innerHTML = '<h2>۴ بازی کوتاه فصل ' + fa(D.chapter) + '</h2><p>' + esc(D.gamesIntro) + '</p>' +
      '<div class="st-meter"><span class="st-pill">' + esc(D.chapterName) + '</span><span class="st-pill">صفحه‌های ' + esc(D.pages) + '</span>' +
      '<span class="st-pill gold">' + fa(D.quiz.length) + ' سؤال آزمون · قبولی از ۷۰٪</span></div>';
    box.appendChild(head);
    var grid = el('div', 'st-grid');
    D.games.forEach(function (gm, gi) {
      var done = !!st.s.games[gm.id];
      var c = el('div', 'st-card' + (done ? ' done' : ''));
      c.innerHTML = '<div class="st-emoji" aria-hidden="true">' + fa(gi + 1) + '</div>' +
        '<h3>' + esc(gm.title) + '</h3><p>' + esc(gm.subtitle || '') + '</p>' +
        '<div class="st-stars" aria-label="' + (done ? 'بازی شده' : 'بازی نشده') + '">' + (done ? '★★★' : '☆☆☆') + '</div>';
      var b = el('button', 'st-go', done ? 'بازی دوباره' : 'شروع بازی');
      b.type = 'button'; b.onclick = function () { startGame(gm); };
      c.appendChild(b); grid.appendChild(c);
    });
    box.appendChild(grid);
    return box;
  }

  function startGame(gm) {
    var run = { i: 0, right: 0 };
    function paintRound() {
      var panel = el('div', 'st-panel');
      var r = gm.rounds[run.i];
      panel.innerHTML = '<h2>' + esc(gm.title) + '</h2><p style="margin:0;color:var(--st-muted);font-size:.83rem">دور ' + fa(run.i + 1) + ' از ' + fa(gm.rounds.length) + '</p>' +
        '<div class="st-progress"><i style="width:' + Math.round(run.i / gm.rounds.length * 100) + '%"></i></div>' +
        (r.scene ? '<div class="st-scene">' + esc(r.scene) + '</div>' : '') +
        '<div class="st-q">' + esc(r.q) + '</div>';
      var opts = el('div', 'st-opts'); opts.setAttribute('role', 'group');
      r.options.forEach(function (o, k) {
        var b = el('button', 'st-opt', esc(o)); b.type = 'button';
        b.onclick = function () { answer(k, b); };
        opts.appendChild(b);
      });
      panel.appendChild(opts);
      var fb = el('div', 'st-fb'); panel.appendChild(fb);
      var actions = el('div', 'st-actions'); panel.appendChild(actions);
      function answer(k, btn) {
        [].forEach.call(opts.children, function (c) { c.disabled = true; });
        var ok = k === r.a;
        btn.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.children[r.a].classList.add('right');
        if (ok) run.right++;
        fb.className = 'st-fb show ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? '<b>درست است.</b> ' : '<b>نه، پاسخ درست: ' + esc(r.options[r.a]) + '.</b> ') + esc(r.why || '');
        var next = el('button', 'st-btn', run.i === gm.rounds.length - 1 ? 'پایان بازی' : 'دور بعد');
        next.type = 'button';
        next.onclick = function () {
          run.i++;
          if (run.i < gm.rounds.length) paintRound(); else finish();
        };
        actions.appendChild(next);
        next.focus();
        try { if (g.Hakim && g.Hakim.reportAnswer) g.Hakim.reportAnswer({ gameId: D.gameId, kind: 'game', game: gm.id, round: run.i, correct: ok }); } catch (e) {}
      }
      function finish() {
        var st = state(); st.s.games[gm.id] = true; save(st.all);
        var panel2 = el('div', 'st-panel');
        var stars = run.right === gm.rounds.length ? '★★★' : (run.right >= gm.rounds.length - 1 ? '★★☆' : '★☆☆');
        panel2.innerHTML = '<h2>' + esc(gm.title) + ' تمام شد</h2><div class="st-score"><div class="st-stars" style="font-size:1.4rem">' + stars + '</div>' +
          '<div><b>' + fa(run.right) + ' از ' + fa(gm.rounds.length) + '</b> پاسخ درست</div></div>' +
          '<p style="color:var(--st-muted);font-size:.87rem">می‌توانی دوباره بازی کنی یا به بازی بعد بروی.</p>';
        var acts = el('div', 'st-actions');
        var again = el('button', 'st-btn ghost', 'بازی دوباره'); again.type = 'button'; again.onclick = function () { startGame(gm); };
        var back = el('button', 'st-btn', 'بازگشت به بازی‌ها'); back.type = 'button'; back.onclick = function () { tab = 'games'; paint(); };
        acts.appendChild(again); acts.appendChild(back); panel2.appendChild(acts);
        var cur = root.querySelector('.st-panel'); if (cur) root.replaceChild(panel2, cur); else root.appendChild(panel2);
        var tabs = root.querySelector('.st-tabs');
        if (tabs) root.replaceChild(renderTabs(), tabs);
        report({ game: gm.id, right: run.right, total: gm.rounds.length });
      }
      var old = root.querySelector('.st-panel');
      if (old) root.replaceChild(panel, old); else root.appendChild(panel);
      panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    paintRound();
  }

  /* ---------- آزمون ---------- */
  function startQuiz() {
    var run = { i: 0, right: 0, items: D.quiz.slice() };
    function paintQ() {
      var r = run.items[run.i], panel = el('div', 'st-panel');
      panel.innerHTML = '<h2>آزمون پایانی فصل ' + fa(D.chapter) + '</h2><p style="margin:0;color:var(--st-muted);font-size:.83rem">سؤال ' + fa(run.i + 1) + ' از ' + fa(run.items.length) + ' · قبولی از ۷۰٪</p>' +
        '<div class="st-progress"><i style="width:' + Math.round(run.i / run.items.length * 100) + '%"></i></div>' +
        (r.scene ? '<div class="st-scene">' + esc(r.scene) + '</div>' : '') + '<div class="st-q">' + esc(r.q) + '</div>';
      var opts = el('div', 'st-opts');
      r.options.forEach(function (o, k) {
        var b = el('button', 'st-opt', esc(o)); b.type = 'button';
        b.onclick = function () {
          [].forEach.call(opts.children, function (c) { c.disabled = true; });
          var ok = k === r.a; if (ok) run.right++;
          b.classList.add(ok ? 'right' : 'wrong');
          if (!ok) opts.children[r.a].classList.add('right');
          fb.className = 'st-fb show ' + (ok ? 'ok' : 'no');
          fb.innerHTML = (ok ? '<b>درست.</b> ' : '<b>پاسخ درست: ' + esc(r.options[r.a]) + '.</b> ') + esc(r.why || '');
          var nx = el('button', 'st-btn', run.i === run.items.length - 1 ? 'دیدن کارنامه' : 'سؤال بعد');
          nx.type = 'button'; nx.onclick = function () { run.i++; if (run.i < run.items.length) paintQ(); else finishQuiz(); };
          acts.appendChild(nx); nx.focus();
        };
        opts.appendChild(b);
      });
      panel.appendChild(opts);
      var fb = el('div', 'st-fb'); panel.appendChild(fb);
      var acts = el('div', 'st-actions'); panel.appendChild(acts);
      var old = root.querySelector('.st-panel');
      if (old) root.replaceChild(panel, old); else root.appendChild(panel);
      panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function finishQuiz() {
      var st = state(), total = run.items.length, pct = Math.round(run.right / total * 100 * 10) / 10;
      var pass = (run.right / total) >= PASS;
      st.s.quiz = { score: run.right, total: total, pct: pct, at: Date.now() };
      if (pass) st.s.cert = true;
      save(st.all);
      report({ quiz: { score: run.right, total: total, pass: pass } });
      tab = 'quiz'; paint();
    }
    paintQ();
  }

  function renderQuiz() {
    var st = state(), s = st.s.quiz, box = el('div');
    if (!s) {
      var intro = el('div', 'st-panel');
      intro.innerHTML = '<h2>آزمون پایانی فصل ' + fa(D.chapter) + ' · ' + fa(D.quiz.length) + ' سؤال</h2>' +
        '<p>سؤال‌ها از همهٔ درس‌های این فصل است. هر پاسخ را با دلیلش می‌بینی و در پایان کارنامه می‌گیری.</p>' +
        '<div class="st-meter"><span class="st-pill gold">قبولی: ۷۰٪ یا بیشتر</span><span class="st-pill">بازی‌های انجام‌شده: ' + fa(pctGames(state().s)) + '٪</span></div>';
      var go = el('button', 'st-btn', 'شروع آزمون'); go.type = 'button'; go.onclick = startQuiz;
      var acts = el('div', 'st-actions'); acts.appendChild(go); intro.appendChild(acts);
      box.appendChild(intro); return box;
    }
    var pct = Math.round(s.score / s.total * 100);
    var pass = (s.score / s.total) >= PASS;
    var res = el('div', 'st-panel');
    res.innerHTML = '<h2>کارنامهٔ آزمون فصل ' + fa(D.chapter) + '</h2>' +
      '<div class="st-score"><div class="st-ring" style="--p:' + pct + '"><span>' + fa(pct) + '٪</span></div>' +
      '<div><b>' + fa(s.score) + ' از ' + fa(s.total) + '</b><div style="color:var(--st-muted);font-size:.85rem">' +
      (pass ? 'قبول شدی؛ گواهی‌نامه‌ات باز شد.' : 'برای قبولی به ۷۰٪ نیاز داری. یک بار دیگر تلاش کن.') + '</div></div></div>';
    var acts = el('div', 'st-actions');
    var again = el('button', 'st-btn ghost', 'آزمون دوباره'); again.type = 'button'; again.onclick = startQuiz;
    var toCert = el('button', 'st-btn', pass ? 'دیدن گواهی‌نامه' : 'مشاهدهٔ گواهی‌نامه (قفل)');
    toCert.type = 'button'; toCert.onclick = function () { tab = 'cert'; paint(); };
    acts.appendChild(again); acts.appendChild(toCert); res.appendChild(acts);
    box.appendChild(res); return box;
  }

  /* ---------- گواهی ---------- */
  function renderCert() {
    var st = state(), s = st.s.quiz, pass = !!s && (s.score / s.total) >= PASS, box = el('div');
    if (!pass) {
      var lock = el('div', 'st-panel');
      lock.innerHTML = '<h2>گواهی‌نامهٔ پایان فصل</h2><div class="st-lock">گواهی‌نامه پس از قبولی در آزمون پایانی (۷۰٪ یا بیشتر) باز می‌شود. ' +
        (s ? 'نتیجهٔ فعلی: ' + fa(s.score) + ' از ' + fa(s.total) : 'هنوز آزمون را نداده‌ای.') + '</div>';
      var b = el('button', 'st-btn', 'رفتن به آزمون'); b.type = 'button'; b.onclick = function () { tab = 'quiz'; paint(); };
      var acts = el('div', 'st-actions'); acts.appendChild(b); lock.appendChild(acts);
      box.appendChild(lock); return box;
    }
    var name = learner() || 'دانش‌آموز مهمان';
    var sheet = el('div', 'st-panel');
    sheet.innerHTML = '<h2>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + '</h2>' +
      '<p style="color:var(--st-muted);font-size:.85rem">این گواهی با نام ثبت‌شدهٔ تو ساخته می‌شود؛ برای چاپ یا PDF از دکمهٔ چاپ استفاده کن.</p>';
    var mount = el('div', 'st-certbox'); sheet.appendChild(mount);
    var acts = el('div', 'st-actions');
    var print = el('button', 'st-btn', 'چاپ / ذخیرهٔ PDF'); print.type = 'button';
    print.onclick = function () { try { g.HakimCert.print(); } catch (e) { window.print(); } };
    acts.appendChild(print); sheet.appendChild(acts);
    box.appendChild(sheet);
    setTimeout(function () {
      if (!g.HakimCert) { mount.innerHTML = '<div class="st-lock">برای ساخت گواهی، صفحه را دوباره باز کن.</div>'; return; }
      g.HakimCert.mount(mount, {
        world: 'مطالعات اجتماعی پنجم',
        kind: 'cert',
        subtitle: 'گواهی‌نامهٔ پایان فصل',
        name: name,
        grade: 'پایهٔ پنجم دبستان',
        course: 'مطالعات اجتماعی · ' + D.chapterName,
        achievement: 'آزمون جامع پایان فصل را با موفقیت گذراند',
        program: D.certProgram || ('ایستگاه پایان فصل ' + fa(D.chapter)),
        stats: [
          { icon: '٪', value: fa(Math.round(s.score / s.total * 100)) + '٪', label: 'درصد آزمون' },
          { icon: '✓', value: fa(s.score) + ' از ' + fa(s.total), label: 'پاسخ درست' },
          { icon: '★', value: fa(pctGames(state().s)) + '٪', label: 'بازی‌های فصل' }
        ],
        skillsTitle: 'مهارت‌های سنجیده‌شده',
        skills: (D.certSkills || []).map(function (t) { return { title: t, sub: '', done: true }; }),
        quote: 'یادگیری، نتیجهٔ تمرین و پرسیدن است.',
        accent: '#1f6f5c', accent2: '#b98b3f',
        ariaLabel: 'گواهی‌نامهٔ پایان فصل ' + D.chapter + ' مطالعات اجتماعی'
      });
    }, 30);
    return box;
  }

  /* ---------- نقاشی کل ---------- */
  function paint() {
    [].forEach.call(root.children, function (c) { if (!c.classList.contains('st-tabs')) c.remove(); });
    var tabs = root.querySelector('.st-tabs');
    if (tabs) root.replaceChild(renderTabs(), tabs); else root.appendChild(renderTabs());
    if (tab === 'games') root.appendChild(renderGames());
    else if (tab === 'quiz') root.appendChild(renderQuiz());
    else root.appendChild(renderCert());
    paintTabs();
  }
  function paintTabs() {
    [].forEach.call(root.querySelectorAll('.st-tab'), function (b) { b.setAttribute('aria-selected', b.dataset.tab === tab ? 'true' : 'false'); });
  }

  var API = {
    define: function (d) { DEFS[d.key] = d; },
    start: function (opt) {
      D = DEFS[opt.key]; root = q(opt.mount || '#stApp');
      if (!D || !root) return;
      root.innerHTML = '';
      tab = 'games';
      paint();
      try { if (g.HakimCompanion && g.HakimCompanion.mount) g.HakimCompanion.mount({ gameId: D.gameId, chapter: D.chapter }); } catch (e) {}
    },
    _pass: PASS
  };
  g.MOTST = API;
})(window);
