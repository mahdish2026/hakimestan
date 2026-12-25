/* Negaresh 5, lesson 2 — timeline adapter for the shared 16:9 film player.
   The educational source remains data.json/data.js; this file only turns its
   concept → answer → reason clips into sequential film scenes. */
(function () {
  'use strict';
  var src = window.NEGARESH_LESSON;
  if (!src || !window.OLOOM) { console.error('Negaresh film data: source or OLOOM engine missing'); return; }
  var lessonNumber = Number(src.n || String(src.id || '').replace(/\D/g, '')) || 1;

  /* Measured from all 29 production MP3 files with the bundled ffmpeg.
     No cue boundary is inferred from silence or audio correlation. */
  var DUR = {
    'a1-question': 4.160,
    'a2-question': 9.160,
    'a3-question': 8.080,
    'a4-question': 7.320,
    'a5-question': 14.640,
    'a6-question': 6.440,
    'a7-question': 4.880,
    'a8-question': 11.800,
    'a9-question': 5.680,
    'intro': 30.200,
    'summary': 38.600,
    'a1-concept': 13.720,
    'a1-answer': 5.240,
    'a1-reason': 13.760,
    'a2-concept': 16.840,
    'a2-answer': 22.760,
    'a2-reason': 14.520,
    'a3-concept': 15.080,
    'a3-answer': 13.160,
    'a3-reason': 10.120,
    'a4-concept': 13.120,
    'a4-answer': 40.040,
    'a4-reason': 13.880,
    'a5-concept': 10.560,
    'a5-answer': 28.840,
    'a5-reason': 14.600,
    'a6-concept': 12.320,
    'a6-answer': 17.440,
    'a6-reason': 11.120,
    'a7-concept': 14.520,
    'a7-answer': 17.560,
    'a7-reason': 9.480,
    'a8-concept': 35.320,
    'a8-answer': 33.120,
    'a8-reason': 21.040,
    'a9-concept': 9.840,
    'a9-answer': 15.880,
    'a9-reason': 14.480
  };
  var PART_SYNC = {};
  var LEAD = .65, TAIL = 1.45, MAX = 178;

  function hardWrap(text, max) {
    var words = String(text).trim().split(/\s+/), out = [], line = '';
    words.forEach(function (word) {
      if (!word) return;
      if (line && (line + ' ' + word).length > max) { out.push(line); line = word; }
      else line = line ? line + ' ' + word : word;
      /* A single unusually long word is still kept intact. */
    });
    if (line) out.push(line);
    return out;
  }
  function sentences(text) {
    var out = [], start = 0, s = String(text);
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c !== '.' && c !== '!' && c !== '؟' && c !== '?') continue;
      /* Do not split a numbered-list prefix such as «۱. », even when
         the list is inline after an introductory sentence. */
      if (c === '.' && /(?:^|\s)[۰-۹0-9]+$/.test(s.slice(0, i))) continue;
      /* A punctuation sample before the next numbered item is part of this
         item, not a sentence boundary (for example «۶. . ۷. ،»). */
      if (c === '.' && /\s$/.test(s.slice(0, i)) && /^\s+[۰-۹0-9]+\./.test(s.slice(i + 1))) continue;
      if (i + 1 < s.length && /[۰-۹0-9]/.test(s[i + 1])) continue;
      var end = i + 1;
      /* Keep a closing quotation mark with the sentence it belongs to. */
      while (end < s.length && /[»\"'’)\]]/.test(s[end])) end++;
      var part = s.slice(start, end).trim();
      if (part) out.push(part);
      start = end; i = end - 1;
    }
    var rest = s.slice(start).trim(); if (rest) out.push(rest);
    return out.length ? out : [s];
  }
  function chunks(text) {
    var out = [];
    String(text || '').split(/\n+/).forEach(function (paragraph) {
      if (!paragraph.trim()) return;
      sentences(paragraph).forEach(function (sentence) {
        sentence = sentence.trim(); if (!sentence) return;
        if (sentence.length <= MAX) out.push(sentence);
        else hardWrap(sentence, MAX).forEach(function (part) { if (part) out.push(part); });
      });
    });
    return out.length ? out : [String(text || '')];
  }
  function partsFor(id, text) {
    return chunks(text);
  }
  function timing(id, text) {
    var parts = partsFor(id, text), adur = DUR[id] || 12, cues = [], ends = [], at = LEAD;
    var sync = PART_SYNC[id];
    if (sync && sync.durations.length === parts.length) {
      var total = sync.durations.reduce(function (a, b) { return a + b; }, 0) + sync.gap * (parts.length - 1);
      var scale = adur / total;
      parts.forEach(function (p, i) {
        cues.push(Number(at.toFixed(3)));
        at += sync.durations[i] * scale;
        ends.push(Number(at.toFixed(3)));
        if (i < parts.length - 1) at += sync.gap * scale;
      });
    } else {
      /* Other single-file narration uses a readable text-weighted fallback. */
      var weights = parts.map(function (p) { return Math.max(24, p.length); });
      var sum = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
      parts.forEach(function (p, i) {
        var span = adur * weights[i] / sum;
        cues.push(Number(at.toFixed(3))); at += span; ends.push(Number(at.toFixed(3)));
      });
    }
    if (ends.length) ends[ends.length - 1] = Number((LEAD + adur).toFixed(3));
    return { parts: parts, adur: adur, cues: cues, ends: ends };
  }
  function pageLabel(page, prefix) { return (prefix ? prefix + ' · ' : '') + (String(page).indexOf('تا') >= 0 ? 'صفحه‌های ' : 'صفحهٔ ') + page + ' کتاب'; }
  function addScene(list, timelines, meta, text, pauseQuestion) {
    var tm = timing(meta.id, text), pause = null;
    var tail = TAIL;
    if (pauseQuestion) {
      pause = { s: Number((LEAD + tm.adur + .15).toFixed(3)), e: Number((LEAD + tm.adur + 1.35).toFixed(3)), q: pauseQuestion };
      tail = 1.8;
    }
    meta.text = tm.parts;
    meta.displayParts = tm.parts;
    list.push(meta);
    timelines.push({ id: meta.id, adur: tm.adur, dur: Number((LEAD + tm.adur + tail).toFixed(3)), cues: tm.cues, ends: tm.ends, pauses: pause ? [pause] : [] });
  }

  var scenes = [], timelines = [];

  /* Every film opens with the same verified Al-Afasy recitation.  The intro
     stays in the timeline so the shared player's normal audio/sync path can
     play it; the shared intro renderer selects the per-lesson style below. */
  var BISMALA = { id: 's0', name: 'بسم‌الله و شروع درس', page: '۱۲', card: true, bism: true, text: [], kind: 'bismala' };
  scenes.push(BISMALA);
  timelines.push({
    id: 's0', src: 'quran5-bagh/audio/afasy/L01-0.mp3',
    off: .65, adur: 6.02, bism: .65 + 6.02 + 1.6,
    dur: .65 + 6.02 + 1.6 + 7.2, cues: [], ends: [], pauses: []
  });

  addScene(scenes, timelines, {
    id: 'intro', name: src.intro.title, page: '۱۲', pageLabel: pageLabel('۱۲', 'ورود به درس'),
    image: src.intro.image, emoji: src.intro.emoji, kind: 'intro', label: 'ورود', title: src.intro.title
  }, src.intro.text);

  src.scenes.forEach(function (sc) {
    (sc.activities || []).forEach(function (id) {
      var a = src.activities.filter(function (x) { return x.id === id; })[0]; if (!a) return;
      [
        { stage: 'question', suffix: 'پرسش', text: a.question, label: 'پرسش', pause: null },
        { stage: 'concept', suffix: 'توضیح', text: a.concept, label: 'توضیح', pause: null },
        { stage: 'answer', suffix: 'پاسخ', text: a.answer, label: a.label || 'پاسخ نمونه', pause: a.question },
        { stage: 'reason', suffix: 'دلیل', text: a.reason, label: 'چرا این پاسخ کامل است؟', pause: 'چرا این پاسخ کامل است؟' }
      ].forEach(function (part) {
        addScene(scenes, timelines, {
          id: a.id + '-' + part.stage, name: a.title + ' — ' + part.suffix,
          page: a.page, pageLabel: pageLabel(a.page), image: a.image, emoji: a.emoji,
          kind: 'activity', activity: a.id, stage: part.stage, label: part.label,
          badge: a.id === 'a2' && part.stage === 'concept' && a.pronunciationNote ? 'توضیح · «اُبر» فقط برای تلفظ، نه حروف چاپی' : part.label,
          note: a.pronunciationNote || '', title: a.title, question: a.question,
          board: window.NZBoards ? window.NZBoards.specFor(a) : null
        }, part.text, part.pause);
      });
    });
  });
  addScene(scenes, timelines, {
    id: 'summary', name: src.summary.title, page: src.pages, pageLabel: pageLabel(src.pages, 'جمع‌بندی'),
    image: src.summary.image, emoji: src.summary.emoji, kind: 'summary', label: 'جمع‌بندی', title: src.summary.title
  }, src.summary.text);

  var quiz = src.quiz.map(function (q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    /* The first option is the correct one for the reference engine.  The
       fourth slot carries the existing explanation after a correct answer. */
    return [q.q, options, '', q.reason || q.answer || ''];
  });
  var data = {
    n: lessonNumber, nn: ('0' + lessonNumber).slice(-2), title: src.title, pages: src.pages, grade: src.grade,
    world: 'negaresh5',
    lessonOnly: true,
    chapterHref: 'negaresh5-c01.html',
    summary: src.summary.text,
    /* The shared player has twelve Basmala looks.  Select one from the
       lesson number/page so each new lesson gets its own reusable style. */
    intro: { icon: src.intro.emoji || '🕯️', topic: src.subtitle, style: ((lessonNumber - 1) % 12 + 12) % 12 },
    scenes: scenes, timeline: { lead: LEAD, scenes: timelines },
    answers: src.activities.map(function (a) { return [a.question, a.answer + '\n\n' + a.reason]; }),
    quiz: quiz, pairGame: src.pairGame, punctuationGame: src.punctuationGame || [],
    gameData: { punctuation: src.punctuationGame || [] },
    audioAvailable: src.audioAvailable, partSync: PART_SYNC
  };
  window.NEGARESH_FILM_DATA = data;
  window.OLOOM.data(data);
})();
