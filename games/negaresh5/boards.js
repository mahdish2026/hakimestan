/* Negaresh 5 — book-style boards for film activities.
   Shared by every film lesson. The spec is detected from the activity fields
   (pairs, connectors, sentences+words, letters+words, letters+sampleWords),
   so a new lesson only needs its data, not new drawing code.
   Question stage shows empty slots (dots); answer stage fills them (.fill). */
(function (G) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function FA(v) { return String(v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }

  /* Prose answers become numbered answer steps (generic fallback). */
  function splitAnswer(text) {
    var lines = String(text || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (lines.length && /:$|^پاسخ/.test(lines[0]) && lines.length > 1) lines.shift();
    var items = lines.length > 1 ? lines : String(lines[0] || '').split(/(?<=[.!؟?])\s+/);
    return items.map(function (x) { return x.replace(/^[\d۰-۹]+[.)]\s*/, '').trim(); }).filter(function (x) { return x && x.length > 1; }).slice(0, 8);
  }

  /* Spec from an activity; null when the activity has no book-style board. */
  function specFor(a) {
    if (!a) return null;
    var X = window.NZ_BOARDS && window.NZ_BOARDS[a.id]; if (X) return X;
    if (a.pairs) return { kind: 'pairs', head: ['واژه‌های مخالف', 'جملهٔ نمونه'], rows: a.pairs.map(function (p) { return { a: p.a, b: p.b, emoji: p.emoji, sentence: p.sentence }; }) };
    if (a.connectors) return { kind: 'blanks', rows: a.connectors.map(function (c) { return { before: c.before, after: c.after, answer: c.sample, emoji: c.emoji }; }) };
    if (a.sentences && a.words) return { kind: 'cards', chips: a.words.map(function (w) { return w.word || w; }), rows: a.sentences.map(function (x) { return { sentence: x }; }) };
    if (a.letters && a.sampleWords) return { kind: 'tree', center: 'انجم', branches: a.letters.map(function (l) { return { letter: l, words: (a.sampleWords[l] || []).slice(0, 2) }; }) };
    if (a.letters && a.words) return { kind: 'cloud', letters: a.letters, words: a.words };
    if (a.answer) return { kind: 'steps', items: splitAnswer(a.answer) };
    return null;
  }

  function html(bd) {
    if (bd.kind === 'pairs') {
      return '<div class="nz-board nz-board-pairs"><div class="nz-b-head"><span>' + esc(bd.head[0]) + '</span><span>' + esc(bd.head[1]) + '</span></div>' +
        bd.rows.map(function (r) { return '<div class="nz-b-row"><div class="nz-b-words"><span class="dots">' + r.emoji + ' ؟ ↔ ؟</span><span class="fill"><b>' + esc(r.a) + '</b><i>↔</i><b>' + esc(r.b) + '</b></span></div><div class="nz-b-sent"><span class="dots">……………………</span><span class="fill">' + esc(r.sentence) + '</span></div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'cards') {
      return '<div class="nz-board nz-board-cards"><div class="nz-b-chips">' + bd.chips.map(function (w) { return '<span class="nz-b-chip">' + esc(w) + '</span>'; }).join('') + '</div>' +
        bd.rows.map(function (r, i) { return '<div class="nz-b-row nz-b-card"><span class="nz-b-num">' + FA(i + 1) + '</span><div class="nz-b-sent"><span class="dots">…………………………………………</span><span class="fill">' + esc(r.sentence) + '</span></div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'cloud') {
      return '<div class="nz-board nz-board-cloud"><div class="nz-b-letters">' + bd.letters.map(function (x) { return '<span class="nz-b-letter">' + esc(x) + '</span>'; }).join('') + '</div>' +
        '<div class="nz-b-tiles">' + bd.words.map(function (w) { return '<span class="nz-b-row nz-b-tile"><span class="dots">؟؟</span><span class="fill">' + esc(w) + '</span></span>'; }).join('') + '</div></div>';
    }
    if (bd.kind === 'tree') {
      return '<div class="nz-board nz-board-tree"><div class="nz-b-center">' + esc(bd.center) + '</div><div class="nz-b-branches">' +
        bd.branches.map(function (b) { return '<div class="nz-b-row nz-b-branch"><span class="nz-b-letter">' + esc(b.letter) + '</span><div class="nz-b-bw">' + b.words.map(function (w) { return '<span class="dots">؟؟؟</span><span class="fill">' + esc(w) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div></div>';
    }
    if (bd.kind === 'gapwords') {
      return '<div class="nz-board nz-board-gap">' + bd.items.map(function (it) { return '<div class="nz-b-row nz-b-gapw"><span class="nz-b-gapshown"><span class="dots">' + esc(it.shown) + '</span><span class="fill">' + esc(it.answer) + '</span></span></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'steps') {
      return '<div class="nz-board nz-board-seq nz-board-steps">' + bd.items.map(function (x, i) { return '<div class="nz-b-row nz-b-seqrow"><span class="nz-b-numbox"><span class="dots">؟</span><span class="fill">' + FA(i + 1) + '</span></span><div class="nz-b-sent"><span class="dots">…………………………</span><span class="fill">' + esc(x) + '</span></div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'sequence') {
      return '<div class="nz-board nz-board-seq' + (bd.items.length > 10 ? ' nz-board-tight nz-board-dense' : bd.items.length > 5 ? ' nz-board-tight' : '') + '">' + bd.items.map(function (it, i) { return '<div class="nz-b-row nz-b-seqrow"><span class="nz-b-numbox"><span class="dots">؟</span><span class="fill">' + FA(it.number) + '</span></span><div class="nz-b-sent">' + esc(it.text) + '</div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'group') {
      return '<div class="nz-board nz-board-group">' + bd.groups.map(function (g) { return '<div class="nz-b-row nz-b-grp"><b class="nz-b-gname">' + esc(g.group) + '</b><div class="nz-b-gwords">' + g.words.map(function (w) { return '<span class="nz-b-gw' + (w === g.odd ? ' odd' : '') + '">' + esc(w) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'lines') {
      return '<div class="nz-board nz-board-lines">' + bd.lines.map(function (x) { return '<div class="nz-b-row nz-b-line2"><span class="dots"></span><span class="fill">' + esc(x) + '</span></div>'; }).join('') + '</div>';
    }
    if (bd.kind === 'table') {
      return '<div class="nz-board nz-board-table"><div class="nz-b-tbl"><div class="nz-b-trow nz-b-thead">' + bd.head.map(function (h) { return '<span>' + esc(h) + '</span>'; }).join('') + '</div>' +
        bd.rows.map(function (r) { return '<div class="nz-b-row nz-b-trow">' + r.map(function (c) { return (typeof c === 'string') ? '<span>' + esc(c) + '</span>' : '<span><span class="dots">……</span><span class="fill">' + esc(c.a) + '</span></span>'; }).join('') + '</div>'; }).join('') + '</div></div>';
    }
    return '<div class="nz-board nz-board-blanks">' + bd.rows.map(function (r) { return '<div class="nz-b-row nz-b-line"><span class="nz-b-emo">' + r.emoji + '</span><div class="nz-b-sent">' + esc(r.before ? r.before + ' ' : '') + '<span class="nz-b-blank"><span class="dots">……</span><span class="fill">' + esc(r.answer) + '</span></span> ' + esc(r.after) + '</div></div>'; }).join('') + '</div>';
  }

  /* Desktop: mount inside the film panel; returns the animated rows. */
  function mount(panel, spec, before) {
    var wrap = document.createElement('div'); wrap.className = 'nz-board-wrap';
    wrap.innerHTML = html(spec); panel.insertBefore(wrap, before || null);
    return Array.prototype.slice.call(wrap.querySelectorAll('.nz-b-row'));
  }

  /* Phone: one full-size card under the film (the stage is scaled down there). */
  var MB = null;
  function mobileEl() {
    if (MB) return MB;
    var holder = document.getElementById('olHolder'); var parent = holder && holder.parentNode;
    if (!parent) return null;
    MB = document.createElement('div'); MB.className = 'nz-mob-board'; MB.hidden = true;
    parent.insertBefore(MB, holder.nextSibling);
    return MB;
  }
  function syncMobile(id, spec, live) {
    var el = mobileEl(); if (!el) return;
    var small = G.matchMedia && G.matchMedia('(max-width: 700px)').matches;
    if (!small || !spec) { el.hidden = true; return; }
    if (el.dataset.k !== id) { el.dataset.k = id; el.innerHTML = html(spec); }
    el.classList.toggle('nz-answer-live', !!live);
    el.hidden = false;
  }

  G.NZBoards = { specFor: specFor, html: html, mount: mount, syncMobile: syncMobile };
})(window);
