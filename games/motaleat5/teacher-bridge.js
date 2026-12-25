/* Site integration for social-studies lesson programs. The standalone Drive
 * programs intentionally do not load this module or send student data. */
(function (global) {
  'use strict';
  const API = 'https://script.google.com/macros/s/AKfycbztmPYCnyvlIpAlwC68yp6mLbUHbGKy6TA0875h_RK3CIN9h1lG5Uk_vrG28P1LbYgE/exec';
  const clean = value => String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, 300);
  function list(value) {
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch (_) { value = value.split(/\n|\|/); }
    }
    return Array.isArray(value) ? value : [];
  }
  function normalize(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const text = clean(raw.text || raw.question || raw.prompt);
    if (!text) return null;
    const type = String(raw.type || 'mcq').toLowerCase();
    const answer = raw.answer !== undefined ? raw.answer : raw.correct !== undefined ? raw.correct : raw.correctIndex;
    let options, correct;
    if (type === 'tf') {
      if (answer === undefined || answer === null || !['true','false','1','0','درست','نادرست','صحیح','غلط','بله','خیر','yes','no'].includes(String(answer).trim().toLowerCase())) return null;
      const value = typeof answer === 'boolean' ? answer : ['true', '1', 'درست', 'صحیح', 'بله', 'yes'].includes(String(answer).trim().toLowerCase());
      const right = value ? 'درست' : 'نادرست';
      options = [right, right === 'درست' ? 'نادرست' : 'درست']; correct = 0;
    } else if (type === 'mcq') {
      options = list(raw.options || raw.choices).map(clean);
      correct = typeof answer === 'number' || /^\d+$/.test(String(answer).trim()) ? Number(answer) : options.indexOf(clean(answer));
      if (!Number.isInteger(correct) || correct < 0 || correct >= options.length || !options[correct]) return null;
      const right = options[correct];
      options = [right].concat([...new Set(options.filter((option, i) => option && i !== correct && option !== right))]);
      correct = 0;
      if (options.length < 2) return null;
    } else return null;
    return {id:'teacher:' + clean(raw.id || index + 1).slice(0, 40), text, options, correct, explanation:clean(raw.explanation), teacher:true};
  }
  function create(gameId) {
    if (!/^motaleat5-d0[12]$/.test(gameId)) throw new Error('Invalid social lesson game ID');
    const key = 'hakim.motaleat5.tq.' + gameId;
    const companion = () => global.HakimCompanion;
    const name = () => { try { return global.HakimStudent?.name('') || ''; } catch (_) { return ''; } };
    function read() { try { return JSON.parse(global.localStorage.getItem(key) || '[]'); } catch (_) { return []; } }
    function filter(raw) {
      const seen = new Set();
      return (Array.isArray(raw) ? raw : []).map(normalize).filter(q => {
        if (!q || seen.has(q.text)) return false;
        seen.add(q.text); return true;
      }).slice(0, 10);
    }
    function mount() {
      try { companion()?.mount({gameId, name:name(), intro:'سلام! من حکیمم. فیلم را ببین، فکر کن و بعد بازی‌ها و آزمون را انجام بده.'}); } catch (_) {}
    }
    function requireName(callback) {
      const student = global.HakimStudent;
      if (!student || typeof student.has !== 'function' || typeof student.require !== 'function') return false;
      if (!student.has()) { student.require(callback); return true; }
      callback(); return true;
    }
    async function questions() {
      let cached = filter(read());
      if (!global.fetch || global.navigator?.onLine === false) return cached;
      const controller = global.AbortController ? new global.AbortController() : null;
      const timer = controller ? global.setTimeout(() => controller.abort(), 9000) : null;
      try {
        const response = await global.fetch(API, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({action:'tpGetQuestions',gameId}), cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer', ...(controller ? {signal:controller.signal} : {})});
        if (!response.ok) return cached;
        const result = await response.json();
        if (result?.ok !== true || !Array.isArray(result.questions)) return cached;
        const raw = result.questions.filter(q => q && typeof q === 'object').slice(0, 40);
        cached = filter(raw);
        try { global.localStorage.setItem(key, JSON.stringify(raw)); } catch (_) {}
      } catch (_) { /* Keep the last successful response for offline use. */ }
      finally { if (timer !== null) global.clearTimeout(timer); }
      return cached;
    }
    function taskStart() {
      try { const hc=companion(); const studentName=name(); if(studentName)hc?.setName?.(studentName); hc?.taskStart?.(); } catch (_) {}
    }
    function answer(data) {
      const studentName = name(); if (!studentName) return false;
      try { const hc=companion(); if (!hc || typeof hc.reportAnswer !== 'function') return false; hc.reportAnswer({...data,gameId,name:studentName}); hc.answer?.(!!data.isCorrect); return true; } catch (_) { return false; }
    }
    function stage(data) {
      const studentName = name(); if (!studentName) return false;
      try { const hc=companion(); if (!hc || typeof hc.reportStage !== 'function') return false; return !!hc.reportStage({...data,gameId,name:studentName}); } catch (_) { return false; }
    }
    return {mount, requireName, questions, answer, stage, taskStart, name};
  }
  global.MotaleatTeacherBridge = {create, normalize};
})(typeof window !== 'undefined' ? window : globalThis);
