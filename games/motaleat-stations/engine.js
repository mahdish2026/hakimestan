/* ایستگاه پایانی فصل اول مطالعات اجتماعی پنجم */
(function (w, d) {
  'use strict';
  var D = w.MOTLEAT_CH1_STATION;
  if (!D || !d) return;
  var KEY = 'hakim.motaleat.ch1.station.v1';
  var PASS = Number(D.passPercent) || 70;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]; }); };
  var fa = function (s) { return String(s).replace(/[0-9]/g, function (n) { return '۰۱۲۳۴۵۶۷۸۹'[Number(n)]; }); };
  var pick = function (arr, n) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a.slice(0, n); };
  var shuffle = function (arr) { return pick(arr, arr.length); };
  var hc = function () { return w.HakimCompanion; };
  var startAt = Date.now();
  var root = $('#stationApp');

  function fresh() { return { doneGames: {}, bestScore: 0, passed: false, name: '', view: 'home', gameId: '', taskIndex: 0, taskAnswered: false, taskChoice: '', taskTries: 0, quiz: null, lastResult: null, certResult: null }; }
  function readState() {
    try { var s = JSON.parse(w.localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return Object.assign(fresh(), s, { doneGames: s.doneGames || {} }); } catch (_) {}
    return fresh();
  }
  var state = readState();
  function save() { try { w.localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
  function allGamesDone() { return D.games.every(function (g) { return !!state.doneGames[g.id]; }); }
  function meetsThreshold(score, total) { return total > 0 && score / total >= PASS / 100; }
  function gameById(id) { return D.games.find(function (g) { return g.id === id; }); }
  function reportAnswer(stage, id, num, question, answer, correct, ok, tries) {
    var api = hc();
    if (!api || typeof api.reportAnswer !== 'function') return;
    api.reportAnswer({ name: state.name || 'دانش‌آموز', gameId: D.id, stage: stage, questionId: id, questionNum: num, questionText: question, studentAnswer: answer, correctAnswer: correct, isCorrect: ok, attempts: tries || 1 });
  }
  function reportStage(stageId, label, score, total, startedAt) {
    var api = hc();
    if (!api || typeof api.reportStage !== 'function') return;
    api.reportStage({ gameId: D.id, stageId: stageId, stage: label, solved: score, total: total, stars: score >= total ? 3 : Math.max(0, Math.floor(score / Math.max(1, total) * 3)), durationSec: (Date.now() - (startedAt || startAt)) / 1000, startedAt: startedAt || startAt });
  }
  function shell(content) {
    root.innerHTML = content + '<p class="station-footnote">پیشرفت این ایستگاه فقط روی همین دستگاه ذخیره می‌شود. پاسخ‌های شخصی لازم نیست وارد شوند.</p>';
  }
  function renderHome() {
    state.view = 'home'; save();
    var done = D.games.filter(function (g) { return state.doneGames[g.id]; }).length;
    var gameCards = D.games.map(function (g) {
      var isDone = !!state.doneGames[g.id];
      return '<article class="game-card ' + (isDone ? 'is-done' : '') + '"><div class="game-card-head"><span class="game-icon" aria-hidden="true">' + g.icon + '</span><h4>' + esc(g.title) + '</h4></div><p>' + esc(g.desc) + '</p><div class="game-card-footer">' + (isDone ? '<span class="game-done">✓ بازی کامل شد</span>' : '<span class="step-pill">' + fa(g.tasks.length) + ' چالش کوتاه</span>') + '<button class="action-btn small" type="button" data-start-game="' + esc(g.id) + '">' + (isDone ? 'بازی دوباره' : 'شروع بازی ←') + '</button></div></article>';
    }).join('');
    var name = esc(state.name || '');
    var quizDisabled = !allGamesDone();
    var qStatus = state.passed ? '<span class="gate-badge">🏅 حدنصاب گرفته‌ای · بهترین نمره ' + fa(state.bestScore) + ' از ۱۰</span>' : '<span class="gate-badge">' + (quizDisabled ? '🔒 پس از سه بازی باز می‌شود' : '🔓 آزمون باز است') + '</span>';
    shell('<section class="station-hero"><div class="station-hero-inner"><span class="station-kicker">🏁 ایستگاه پایانی · فصل ۱</span><h1>زندگی با دیگران</h1><p>چهار درس فصل را دیده‌ای؛ حالا با سه بازی کوتاه، گفت‌وگو، شناخت احساس، همدلی و همکاری گروهی را تمرین کن. بعد از بازی‌ها آزمون جامع می‌آید.</p><div class="hero-chips"><span>درس‌های ۱ تا ۴</span><span>صفحه‌های ' + D.pages + '</span><span>حدنصاب گواهی: ' + fa(PASS) + '٪</span></div></div></section>' +
      '<section class="station-panel"><div class="panel-head"><div><h3>🧭 نقشهٔ فصل</h3><p>فصل را بر اساس مرزهای کتاب مرور می‌کنیم.</p></div><span class="step-pill">' + fa(done) + ' از ' + fa(D.games.length) + ' بازی</span></div><div class="lesson-map">' + D.lessons.map(function (l) { return '<div class="lesson-chip"><b>درس ' + fa(l.n) + ' · صفحهٔ ' + l.pages + '</b><span>' + esc(l.title) + '</span></div>'; }).join('') + '</div><div class="student-box"><label for="studentName">نام روی گواهی (اختیاری)</label><input id="studentName" maxlength="60" autocomplete="name" value="' + name + '" placeholder="مثلاً: سارا"><small>نام فقط برای ساخت گواهی روی همین دستگاه نگه‌داری می‌شود؛ برای بازی‌کردن لازم نیست نام واقعی بنویسی.</small></div><div class="station-progress" role="progressbar" aria-label="پیشرفت بازی‌های فصل" aria-valuemin="0" aria-valuemax="' + D.games.length + '" aria-valuenow="' + done + '"><i style="width:' + Math.round(done / D.games.length * 100) + '%"></i></div><div class="progress-caption">' + fa(done) + ' بازی از ' + fa(D.games.length) + ' بازی کامل شده است.</div><div class="game-grid">' + gameCards + '</div>' +
      '<div class="quiz-gate ' + (quizDisabled ? 'locked' : '') + '"><div><h3>📝 آزمون جامع فصل</h3><p>۱۰ پرسش از هر چهار درس؛ برای گواهی باید دست‌کم ۷ پاسخ درست بدهی. بعد از هر پاسخ، دلیلش را می‌بینی.</p>' + qStatus + '</div><button class="action-btn purple" id="startQuiz" type="button" ' + (quizDisabled ? 'disabled' : '') + '>' + (state.quiz && state.quiz.questions ? 'ادامهٔ آزمون ذخیره‌شده ←' : (state.passed ? 'آزمون دوباره' : 'شروع آزمون ←')) + '</button></div>' +
      (state.passed ? '<div class="cert-tools"><button class="action-btn gold" id="showCertificate" type="button">دیدن گواهی پایان فصل</button></div>' : '') +
      '<div class="station-footnote">بازی‌ها را می‌توانی دوباره انجام بدهی. پاسخ‌های شخصی و خاطره‌های واقعی امتیاز ندارند و از تو پرسیده نمی‌شوند.</div></section>');
    $('#studentName').addEventListener('input', function () { state.name = this.value.trim(); save(); });
    root.querySelectorAll('[data-start-game]').forEach(function (b) { b.addEventListener('click', function () { state.name = $('#studentName').value.trim(); beginGame(b.getAttribute('data-start-game')); }); });
    if (!quizDisabled) $('#startQuiz').addEventListener('click', state.quiz && state.quiz.questions ? renderQuiz : beginQuiz);
    if (state.passed) $('#showCertificate').addEventListener('click', renderCertificate);
  }
  function beginGame(id) {
    if (!gameById(id)) return;
    state.gameId = id; state.taskIndex = 0; state.taskAnswered = false; state.taskChoice = ''; state.taskTries = 0; state.view = 'game'; state.gameStartedAt = Date.now(); save(); renderGame();
  }
  function renderGame() {
    var g = gameById(state.gameId); if (!g) return renderHome();
    var task = g.tasks[state.taskIndex];
    if (!task) {
      state.doneGames[g.id] = true; state.view = 'home'; save();
      reportStage('ch1:' + g.id, 'بازی کوتاه فصل ۱: ' + g.title, g.tasks.length, g.tasks.length, state.gameStartedAt);
      var api = hc(); if (api && typeof api.stageDone === 'function') api.stageDone('نشان بازی «' + g.title + '» را گرفتی؛ آفرین!');
      return renderGameDone(g);
    }
    state.view = 'game'; save();
    shell('<section class="station-panel task-wrap"><div class="panel-head"><div><h3>' + g.icon + ' ' + esc(g.title) + '</h3><p>' + esc(g.desc) + '</p></div><span class="step-pill">چالش ' + fa(state.taskIndex + 1) + ' از ' + fa(g.tasks.length) + '</span></div><div class="task-illustration" aria-hidden="true">' + g.icon + '</div><p class="task-question">' + esc(task.q) + '</p><div class="task-meta"><span>📖 صفحهٔ ' + fa(task.page) + ' کتاب</span><span>🎯 یک انتخاب درست برای ادامه</span></div><div class="choice-list" role="group" aria-label="گزینه‌ها">' + task.choices.map(function (c, i) { var status = state.taskAnswered && c.id === state.taskChoice ? (c.id === task.correct ? ' is-correct' : ' is-wrong') : ''; return '<button class="choice-btn' + status + '" type="button" data-game-choice="' + esc(c.id) + '" ' + (state.taskAnswered ? 'disabled' : '') + '><span class="choice-key">' + fa(i + 1) + '</span><span>' + esc(c.text) + '</span></button>'; }).join('') + '</div><div class="feedback-box ' + (state.taskAnswered ? 'show good' : '') + '" id="feedback" aria-live="polite">' + (state.taskAnswered ? '<b>درست است!</b>' + esc(task.why) : '') + '</div><div class="task-actions"><span class="task-count">پیشرفت بازی ذخیره می‌شود.</span><button class="action-btn" id="continueGame" type="button" ' + (!state.taskAnswered ? 'disabled' : '') + '>' + (state.taskIndex === g.tasks.length - 1 ? 'گرفتن نشان بازی' : 'چالش بعدی ←') + '</button></div><button class="action-btn secondary small" id="backHome" type="button">بازگشت به ایستگاه</button></section>');
    root.querySelectorAll('[data-game-choice]').forEach(function (b) { b.addEventListener('click', function () { answerGame(task, g, b.getAttribute('data-game-choice')); }); });
    $('#continueGame').addEventListener('click', function () { if (!state.taskAnswered) return; state.taskIndex++; state.taskAnswered = false; state.taskChoice = ''; state.taskTries = 0; save(); renderGame(); });
    $('#backHome').addEventListener('click', renderHome);
  }
  function answerGame(task, game, choiceId) {
    if (state.taskAnswered) return;
    state.taskTries++; state.taskChoice = choiceId;
    var chosen = task.choices.find(function (c) { return c.id === choiceId; });
    var correct = task.choices.find(function (c) { return c.id === task.correct; });
    var ok = choiceId === task.correct;
    reportAnswer('بازی کوتاه فصل ۱: ' + game.title, game.id + '-t' + (state.taskIndex + 1), state.taskIndex + 1, task.q, chosen ? chosen.text : '', correct ? correct.text : '', ok, state.taskTries);
    if (ok) state.taskAnswered = true;
    save();
    renderGame();
    if (!ok) { var fb = $('#feedback'); if (fb) { fb.className = 'feedback-box show try'; fb.innerHTML = '<b>هنوز نه؛ یک بار دیگر فکر کن.</b>' + esc(task.why); } }
  }
  function renderGameDone(g) {
    shell('<section class="station-panel"><div class="result-hero"><div class="result-emoji">🏅</div><h3>نشان «' + esc(g.title) + '» را گرفتی!</h3><p>این بازی کوتاه تمام شد؛ هر وقت خواستی می‌توانی دوباره انجامش بدهی.</p></div><div class="cert-tools"><button class="action-btn" id="backStation">ادامهٔ ایستگاه ←</button></div></section>');
    $('#backStation').addEventListener('click', renderHome);
  }
  function buildQuiz() {
    var quotas = { 1: 3, 2: 3, 3: 2, 4: 2 }, selected = [];
    Object.keys(quotas).forEach(function (lesson) {
      var bank = D.quiz.filter(function (q) { return q.lesson === Number(lesson); });
      selected = selected.concat(pick(bank, quotas[lesson]));
    });
    return shuffle(selected).map(function (q) { var opts = q.choices.map(function (text, i) { return { text: text, correct: i === q.correct }; }); return Object.assign({}, q, { options: shuffle(opts) }); });
  }
  function beginQuiz() {
    if (!allGamesDone()) return;
    state.name = ($('#studentName') && $('#studentName').value.trim()) || state.name || '';
    state.quiz = { questions: buildQuiz(), index: 0, score: 0, answered: false, selected: -1, answers: [], startedAt: Date.now() };
    state.view = 'quiz'; save(); renderQuiz();
  }
  function renderQuiz() {
    var qz = state.quiz;
    if (!qz || !qz.questions || !qz.questions.length) return renderHome();
    if (qz.index >= qz.questions.length) return finishQuiz();
    var q = qz.questions[qz.index];
    shell('<section class="station-panel task-wrap"><div class="panel-head"><div><h3>📝 آزمون جامع · فصل ۱</h3><p>از درس ' + fa(q.lesson) + ' · صفحهٔ ' + fa(q.page) + '</p></div><span class="step-pill">پرسش ' + fa(qz.index + 1) + ' از ' + fa(qz.questions.length) + '</span></div><div class="station-progress" role="progressbar" aria-label="پیشرفت آزمون" aria-valuemin="0" aria-valuemax="10" aria-valuenow="' + qz.index + '"><i style="width:' + Math.round(qz.index / qz.questions.length * 100) + '%"></i></div><p class="task-question" style="margin-top:18px">' + esc(q.q) + '</p><div class="choice-list" role="group" aria-label="گزینه‌های آزمون">' + q.options.map(function (o, i) { var cls = qz.answered ? (o.correct ? ' is-correct' : i === qz.selected ? ' is-wrong' : '') : ''; return '<button class="choice-btn' + cls + '" type="button" data-quiz-choice="' + i + '" ' + (qz.answered ? 'disabled' : '') + '><span class="choice-key">' + fa(i + 1) + '</span><span>' + esc(o.text) + '</span></button>'; }).join('') + '</div><div class="feedback-box ' + (qz.answered ? 'show ' + (q.options[qz.selected] && q.options[qz.selected].correct ? 'good' : 'try') : '') + '" id="quizFeedback" aria-live="polite">' + (qz.answered ? '<b>' + (q.options[qz.selected] && q.options[qz.selected].correct ? 'درست است!' : 'این گزینه درست نبود.') + '</b>' + esc(q.why) : '') + '</div><div class="task-actions"><span class="task-count">' + fa(qz.score) + ' پاسخ درست تا اینجا</span><button class="action-btn purple" id="nextQuestion" type="button" ' + (!qz.answered ? 'disabled' : '') + '>' + (qz.index === qz.questions.length - 1 ? 'دیدن نتیجه ←' : 'پرسش بعد ←') + '</button></div><button class="action-btn secondary small" id="leaveQuiz" type="button">خروج به ایستگاه (ادامهٔ آزمون ذخیره می‌شود)</button></section>');
    root.querySelectorAll('[data-quiz-choice]').forEach(function (b) { b.addEventListener('click', function () { answerQuiz(Number(b.getAttribute('data-quiz-choice'))); }); });
    $('#nextQuestion').addEventListener('click', function () { if (!qz.answered) return; qz.index++; qz.answered = false; qz.selected = -1; save(); renderQuiz(); });
    $('#leaveQuiz').addEventListener('click', renderHome);
  }
  function answerQuiz(index) {
    var qz = state.quiz; if (!qz || qz.answered) return;
    var q = qz.questions[qz.index], option = q.options[index]; if (!option) return;
    qz.answered = true; qz.selected = index; qz.answers.push({ id: q.id, correct: !!option.correct });
    if (option.correct) qz.score++;
    reportAnswer('آزمون جامع فصل ۱', q.id, qz.index + 1, q.q, option.text, q.options.find(function (o) { return o.correct; }).text, !!option.correct, 1);
    save(); renderQuiz();
  }
  function finishQuiz() {
    var qz = state.quiz, total = qz.questions.length, score = qz.score, need = Math.ceil(total * PASS / 100), passed = meetsThreshold(score, total);
    state.lastResult = { score: score, total: total, passed: passed, at: Date.now() };
    state.bestScore = Math.max(Number(state.bestScore) || 0, score);
    if (passed) {
      state.passed = true;
      if (!state.certResult || score >= state.certResult.score) state.certResult = { score: score, total: total, passed: true, at: Date.now() };
    }
    state.quiz = null; state.view = 'result'; save();
    reportStage('ch1:final-quiz', 'آزمون پایانی فصل ۱: زندگی با دیگران', score, total, qz.startedAt);
    var api = hc(); if (passed && api && typeof api.finish === 'function') api.finish('آفرین! آزمون پایان فصل زندگی با دیگران را با موفقیت گذراندی.');
    shell('<section class="station-panel"><div class="result-hero"><div class="result-emoji">' + (passed ? '🎉🏅' : '🌱') + '</div><h3>' + (passed ? 'گواهی پایان فصل را گرفتی!' : 'یک مرور دیگر، بعد دوباره تلاش کن') + '</h3><p>آزمون فصل «زندگی با دیگران»</p><div class="score-ring" style="--score-angle:' + Math.round(score / total * 360) + 'deg"><span>' + fa(score) + ' از ' + fa(total) + '</span></div><p>نمرهٔ تو: ' + fa(Math.round(score / total * 100)) + '٪ · حدنصاب: ' + fa(PASS) + '٪ (' + fa(need) + ' پاسخ درست)</p></div><div class="cert-tools">' + (passed ? '<button class="action-btn gold" id="openCert" type="button">دیدن و چاپ گواهی</button>' : '<button class="action-btn" id="retryFromResult" type="button">برگشت به ایستگاه و تلاش دوباره</button>') + '</div><div id="certificateMount" class="certificate-shell" hidden></div></section>');
    if (passed) $('#openCert').addEventListener('click', renderCertificate); else $('#retryFromResult').addEventListener('click', renderHome);
  }
  function renderCertificate() {
    var result = state.certResult || (state.lastResult && state.lastResult.passed ? state.lastResult : null);
    if (!state.passed || !result) return;
    state.view = 'certificate'; save();
    shell('<section class="station-panel certificate-shell"><div class="panel-head"><div><h3>🏅 گواهی پایان فصل</h3><p>آزمون را با حدنصاب گذرانده‌ای؛ گواهی برای چاپ آماده است.</p></div><span class="step-pill">قبول · ' + fa(result.score) + ' از ' + fa(result.total) + '</span></div><div id="certificateMount"></div><div class="cert-tools"><button class="action-btn gold" id="printCertificate" type="button">چاپ گواهی</button><button class="action-btn secondary" id="backAfterCert" type="button">بازگشت به ایستگاه</button></div></section>');
    var mount = $('#certificateMount');
    if (w.HakimCert && mount) {
      w.HakimCert.mount(mount, { world: 'مطالعات اجتماعی پنجم', program: 'ایستگاه پایانی فصل ۱', subtitle: 'زندگی با دیگران · درس‌های ۱ تا ۴', name: state.name || 'دانش‌آموز پرتلاش', grade: 'پنجم دبستان', achievement: 'آزمون فصل را با ' + fa(result.score) + ' پاسخ درست از ' + fa(result.total) + ' پرسش و نمرهٔ ' + fa(Math.round(result.score / result.total * 100)) + '٪ گذرانده است.', course: 'ایستگاه پایانی فصل «زندگی با دیگران» مطالعات اجتماعی پنجم', stats: [{ icon: '🏆', value: fa(result.score) + ' / ' + fa(result.total), label: 'پاسخ درست' }, { icon: '🎮', value: fa(D.games.length) + ' / ' + fa(D.games.length), label: 'بازی‌های فصل' }], quote: 'با گفت‌وگو، همدلی و همکاری، زندگی در کنار دیگران را بهتر می‌کنیم.', accent: '#176b57', accent2: '#a8751d', theme: 'social' });
    }
    $('#printCertificate').addEventListener('click', function () { if (w.HakimCert && w.HakimCert.print) w.HakimCert.print(); else w.print(); });
    $('#backAfterCert').addEventListener('click', renderHome);
  }
  function render() { if (!root) return; if (state.view === 'game') renderGame(); else if (state.view === 'quiz' && state.quiz) renderQuiz(); else if (state.view === 'certificate' && state.passed) renderCertificate(); else renderHome(); }
  root.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'resetProgress') {
      if (!w.confirm('پیشرفت ایستگاه این فصل از همین دستگاه پاک شود؟')) return;
      try { w.localStorage.removeItem(KEY); } catch (_) {}
      state = fresh(); renderHome();
    }
  });
  var companion = hc();
  if (companion && typeof companion.mount === 'function') companion.mount({ gameId: D.id, intro: 'سلام! سه بازی کوتاه را انجام بده؛ بعد آزمون فصل باز می‌شود و با دست‌کم هفت پاسخ درست از ده، گواهی می‌گیری.' });
  render();
  w.MotaleatChapterStation = { data: D, getState: function () { return JSON.parse(JSON.stringify(state)); }, startGame: beginGame, startQuiz: beginQuiz, answerGame: answerGame, answerQuiz: answerQuiz, passPercent: PASS };
})(window, document);
