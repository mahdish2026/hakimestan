/* Negaresh 5, chapter 1 — one activity station after lessons d01 and d02.
   The two lesson data files remain the source of the printed activities and
   their sample answers.  This file only combines them for the chapter end;
   it does not create a second per-lesson quiz or certificate. */
(function () {
  'use strict';
  var d01 = window.NEGARESH_D01, d02 = window.NEGARESH_D02;
  if (!d01 || !d02 || !window.OLOOM) { console.error('Negaresh chapter data: lesson source or OLOOM engine missing'); return; }

  function firstPage(pages) { return String(pages || '').split(' تا ')[0]; }
  function sceneList(src, prefix) {
    var out = [{ id: prefix + ':intro', name: src.intro.title, page: firstPage(src.pages) }];
    var byId = {};
    src.activities.forEach(function (a) { byId[a.id] = a; });
    src.scenes.forEach(function (scene) {
      (scene.activities || []).forEach(function (id) {
        var a = byId[id]; if (!a) return;
        [['question', 'پرسش'], ['concept', 'توضیح'], ['answer', 'پاسخ'], ['reason', 'دلیل']].forEach(function (part) {
          out.push({ id: prefix + ':' + id + '-' + part[0], name: a.title + ' — ' + part[1], page: a.page });
        });
      });
    });
    out.push({ id: prefix + ':summary', name: src.summary.title, page: src.pages });
    return out;
  }
  function quizItem(q) {
    var options = q.options.slice(), correct = options[q.correct];
    if (q.correct > 0) { options.splice(q.correct, 1); options.unshift(correct); }
    return [q.q, options, '', q.reason || q.answer || ''];
  }

  var d01Scenes = sceneList(d01, 'd01'), d02Scenes = sceneList(d02, 'd02');
  var data = {
    n: 1, nn: 'c01', chapterId: 'c01', chapterEnd: true, chapterNumber: 1,
    title: 'پایان فصل ۱: آفرینش', pages: '۸ تا ۱۶', grade: 'پنجم دبستان', world: 'negaresh5',
    summary: 'بعد از درس‌های «تماشاخانه» و «فضلِ خدا»، مهارت‌های املا، واژه‌آموزی، درک متن و نگارش را در بازی‌های کوتاه مرور کن.',
    scenes: d01Scenes.concat(d02Scenes), answers: [],
    quiz: d01.quiz.concat(d02.quiz).map(quizItem),
    chapterInfo: {
      id: 'c01', number: 1, name: 'آفرینش', shortTitle: 'پایان فصل ۱',
      title: 'ایستگاه پایان فصل ۱: آفرینش',
      subtitle: 'این ایستگاه بعد از دو فیلم درس «تماشاخانه» و «فضلِ خدا» است: شش بازی کوتاه، آزمون جامع بیست سؤالی و گواهی‌نامهٔ فصل.',
      certQuote: 'در فصل «آفرینش»، واژه‌ها و جمله‌ها را دقیق‌تر دیدی و آموختی؛ آفرین!',
      lessons: [
        { n: 1, id: 'd01', title: d01.title, pages: d01.pages, href: 'negaresh5-d01.html', sceneTotal: d01Scenes.length },
        { n: 2, id: 'd02', title: d02.title, pages: d02.pages, href: 'negaresh5-d02.html', sceneTotal: d02Scenes.length }
      ]
    }
  };
  window.NEGARESH_CHAPTER_DATA = data;
  window.OLOOM.data(data);
})();
