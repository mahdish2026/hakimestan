/* Shared, DOM-free progress model for the Negaresh film player and school shelf.
   The film, games and quiz have different units; keep their weighting here so
   both views show the same overall lesson progress. */
(function (G) {
  'use strict';
  var DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  function fa(n) {
    return String(n == null ? '' : n).replace(/\d/g, function (d) { return DIGITS[d]; });
  }
  function num(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : (fallback || 0);
  }
  function object(v) { return v && typeof v === 'object' ? v : {}; }
  function ids(v) { return Array.isArray(v) ? v : []; }

  /* Convert the historical scroll player's records without writing to either
     store.  The caller decides whether this record is used for migration. */
  function legacyRecord(old, options) {
    old = object(old); options = options || {};
    var oldSeen = object(old.seen), seen = {};
    Object.keys(oldSeen).forEach(function (k) { if (oldSeen[k]) seen[k] = 1; });
    var oldGames = object(old.games), games = {}, gameIds = ids(options.gameIds);
    gameIds.forEach(function (id) {
      if (id === 'letters' && Array.isArray(oldGames.letters) && oldGames.letters.length) games.letters = 3;
      if (id === 'pairs' && Array.isArray(oldGames.pairs) && num(options.pairTotal, 0) > 0 && oldGames.pairs.length >= num(options.pairTotal, 0)) games.pairs = 3;
      if (id === 'connectors' && oldGames.connectorSelections && num(options.connectorTotal, 0) > 0 && Object.keys(oldGames.connectorSelections).length >= num(options.connectorTotal, 0)) games.connectors = 3;
    });
    var oldQuiz = object(old.quiz), quiz = null;
    if (oldQuiz.completed) {
      var score = num(oldQuiz.score, 0), total = num(options.quizTotal, num(oldQuiz.tot, 0));
      quiz = { best: score, tot: total, last: score, tries: 1, date: Date.now() };
    }
    return { seen: seen, games: games, quiz: quiz };
  }

  function snapshot(rec, options) {
    rec = object(rec); options = options || {};
    var seen = object(rec.seen), gameValues = object(rec.games);
    var sceneIds = ids(options.sceneIds), sceneTotal;
    var filmSeen;
    if (sceneIds.length) {
      sceneTotal = sceneIds.length;
      filmSeen = sceneIds.filter(function (id) { return !!seen[id]; }).length;
    } else {
      /* The shelf has the total in its card rather than loading the player
         data.  As before, the opening s0/Basmala look is not a lesson. */
      sceneTotal = Math.max(0, Math.floor(num(options.sceneTotal, 0)));
      filmSeen = Object.keys(seen).filter(function (id) { return id !== 's0' && seen[id]; }).length;
      filmSeen = Math.min(filmSeen, sceneTotal);
    }
    var lessonOnly = !!options.lessonOnly, chapter = !!options.chapter;
    var gameIds = lessonOnly ? [] : ids(options.gameIds), gameScore = 0, gamesDone = 0, gameStars = 0;
    gameIds.forEach(function (id) {
      var stars = Math.max(0, Math.min(3, num(gameValues[id], 0)));
      gameScore += stars / 3;
      gameStars += stars;
      if (stars) gamesDone++;
    });
    var quiz = object(rec.quiz), quizTotal = lessonOnly ? 0 : Math.max(0, num(quiz.tot != null ? quiz.tot : options.quizTotal, 0));
    var quizBest = lessonOnly ? 0 : Math.max(0, num(quiz.best, 0));
    var quizScore = quizTotal ? Math.max(0, Math.min(1, quizBest / quizTotal)) : 0;
    var filmScore = sceneTotal ? filmSeen / sceneTotal : 0;
    var gameScoreMean = gameIds.length ? gameScore / gameIds.length : 0;
    /* A lesson now contains only its film and educational narration.  The
       chapter station owns games, assessment and certification.  Keep the
       historical 40/30/30 calculation for existing callers, but do not let a
       film-only lesson get stuck at 60% because it has no quiz. */
    var value;
    if (lessonOnly) value = filmScore;
    else if (gameIds.length) value = filmScore * .4 + gameScoreMean * .3 + quizScore * .3;
    else value = filmScore * .6 + quizScore * .4;
    value = Math.max(0, Math.min(1, value));
    return {
      pct: Math.round(value * 100), filmSeen: filmSeen, filmTotal: sceneTotal,
      gamesDone: gamesDone, gameStars: gameStars, gameTotal: gameIds.length,
      quizBest: quizBest, quizTotal: quizTotal, lessonOnly: lessonOnly, chapter: chapter
    };
  }

  function label(s) {
    if (!s || !s.pct) return '';
    if (s.lessonOnly) {
      if (s.pct >= 100) return 'فیلم درس کامل شد · ' + fa(100) + '٪';
      return 'پیشرفت فیلم: ' + fa(s.pct) + '٪ · ' + fa(s.filmSeen) + ' از ' + fa(s.filmTotal) + ' بخش';
    }
    if (s.chapter) {
      if (s.pct >= 100) return 'فصل کامل شد · ' + fa(100) + '٪';
      return 'پیشرفت فصل: ' + fa(s.pct) + '٪ · فیلم: ' + fa(s.filmSeen) + ' از ' + fa(s.filmTotal) + ' بخش';
    }
    if (s.pct >= 100) return 'درس کامل شد · ' + fa(100) + '٪';
    return 'پیشرفت درس: ' + fa(s.pct) + '٪ · فیلم: ' + fa(s.filmSeen) + ' از ' + fa(s.filmTotal) + ' بخش';
  }

  G.NegareshProgress = { fa: fa, legacyRecord: legacyRecord, snapshot: snapshot, label: label };
})(typeof window !== 'undefined' ? window : globalThis);
