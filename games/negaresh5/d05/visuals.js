/* Original, timeline-driven puppetry for Negaresh 5, lesson 5.
   The textbook scan is shown during each concept; the answer keeps the
   original garden illustration.  Every overlay below is updated from t. */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function S(parent, tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    parent.appendChild(e); return e;
  }
  function label(parent, x, y, value, size, fill) {
    return S(parent, 'text', {
      x: x, y: y, 'text-anchor': 'middle', direction: 'rtl',
      'font-family': 'Vazirmatn, Tahoma, sans-serif', 'font-size': size || 18,
      'font-weight': 900, fill: fill || '#175e55'
    }, value);
  }
  function chip(parent, x, y, w, value, color, size) {
    var g = S(parent, 'g', {});
    var r = S(g, 'rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 14,
      fill: '#ffffff', 'fill-opacity': .94, stroke: color, 'stroke-width': 3 });
    var t = label(g, x, y + 7, value, size || 18, '#285c52');
    return { g: g, r: r, t: t, x: x, y: y, color: color };
  }
  function paintChip(c, active, enter, t) {
    var pulse = active ? 1 + .045 * Math.sin(t * 5) : 1;
    c.g.setAttribute('transform', 'translate(' + c.x + ' ' + c.y + ') scale(' + pulse.toFixed(3) + ') translate(' + (-c.x) + ' ' + (-c.y) + ')');
    c.g.setAttribute('opacity', enter.toFixed(3));
    c.r.setAttribute('stroke-width', active ? '5' : '3');
    c.r.setAttribute('fill', active ? '#fff7d6' : '#ffffff');
  }
  function base(svg, kind) {
    svg.setAttribute('class', 'nz-visual-overlay nz-d05-overlay nz-d05-' + kind);
    svg.setAttribute('viewBox', '0 0 330 300');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
  }
  function garden(svg, summary) {
    base(svg, summary ? 'gardenSummary' : 'garden');
    var vine = S(svg, 'path', { d: 'M38 260 C65 190 104 260 130 184 S192 108 224 58', fill: 'none', stroke: '#fff0a6', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '8 10', opacity: .9 });
    var tree = S(svg, 'g', {});
    S(tree, 'path', { d: 'M52 252 L62 112 L45 72 M62 142 L94 98 M60 176 L28 142', fill: 'none', stroke: '#8a5a36', 'stroke-width': 15, 'stroke-linecap': 'round', opacity: .92 });
    [[48,68,30],[76,58,34],[102,88,27],[30,112,25]].forEach(function (p, i) { S(tree, 'circle', { cx: p[0], cy: p[1], r: p[2], fill: i % 2 ? '#6ec6b8' : '#8bc34a', opacity: .82 }); });
    var pumpkin = S(svg, 'g', {});
    S(pumpkin, 'ellipse', { cx: 0, cy: 0, rx: 43, ry: 31, fill: '#f4a261', stroke: '#fff', 'stroke-width': 2 });
    S(pumpkin, 'path', { d: 'M-5 -28 Q-10 -48 5 -53 Q13 -45 7 -28', fill: '#6b8e23', stroke: '#fff', 'stroke-width': 2 });
    S(pumpkin, 'path', { d: 'M-28 2 Q0 18 28 2 M-18 -22 Q-5 0 -18 22 M18 -22 Q5 0 18 22', fill: 'none', stroke: '#d97706', 'stroke-width': 3, opacity: .65 });
    S(pumpkin, 'circle', { cx: -12, cy: -5, r: 3, fill: '#285c52' }); S(pumpkin, 'circle', { cx: 12, cy: -5, r: 3, fill: '#285c52' });
    S(pumpkin, 'path', { d: 'M-10 8 Q0 18 10 8', fill: 'none', stroke: '#285c52', 'stroke-width': 3, 'stroke-linecap': 'round' });
    var bird = S(svg, 'g', {});
    S(bird, 'ellipse', { cx: 0, cy: 0, rx: 20, ry: 13, fill: '#42a5f5', stroke: '#fff', 'stroke-width': 2 });
    S(bird, 'circle', { cx: 15, cy: -9, r: 10, fill: '#42a5f5' });
    S(bird, 'path', { d: 'M23 -10 L35 -6 L23 -3 Z', fill: '#f4a261' });
    S(bird, 'path', { d: 'M-4 -4 Q-20 -28 -28 -5 Q-15 8 -4 -4', fill: '#90caf9' });
    S(bird, 'circle', { cx: 18, cy: -11, r: 2, fill: '#203b3a' });
    var leaves = [];
    for (var i = 0; i < 5; i++) leaves.push(S(svg, 'path', { d: 'M0 0 Q18 -18 34 0 Q18 18 0 0', fill: i % 2 ? '#a5d6a7' : '#ffd166', opacity: .85 }));
    var title = chip(svg, 165, 30, 176, summary ? 'چهار گام یادگیری' : 'چنار و کدوبُن', '#ef8354', 17);
    var checks = [];
    if (summary) {
      ['املا', 'جدول', 'درک متن', 'نگارش'].forEach(function (word, i) {
        var c = chip(svg, 43 + i * 81, 142, 72, word, ['#6ec6b8','#8e7dbe','#42a5f5','#ef8354'][i], 14);
        checks.push(c);
      });
    }
    return function (t, still) {
      var tt = still ? 0 : t, enter = still ? 1 : Math.min(1, Math.max(0, t / .6));
      vine.setAttribute('stroke-dashoffset', (still ? 0 : -tt * 24).toFixed(1));
      tree.setAttribute('transform', 'translate(0 ' + (still ? 0 : Math.sin(tt * 1.7) * 3).toFixed(2) + ')');
      pumpkin.setAttribute('transform', 'translate(250 ' + (220 + (still ? 0 : Math.sin(tt * 2.2) * 6)).toFixed(2) + ') rotate(' + (still ? 0 : Math.sin(tt * 1.8) * 5).toFixed(2) + ') scale(' + (still ? 1 : 1 + .035 * Math.sin(tt * 3)).toFixed(3) + ')');
      bird.setAttribute('transform', 'translate(' + (265 - (still ? 0 : 18 * Math.sin(tt * .9))).toFixed(2) + ' ' + (80 + (still ? 0 : 9 * Math.sin(tt * 2))).toFixed(2) + ') rotate(' + (still ? 0 : Math.sin(tt * 2) * 8).toFixed(2) + ')');
      leaves.forEach(function (leaf, i) { leaf.setAttribute('transform', 'translate(' + (28 + i * 58) + ' ' + (112 + (i % 2) * 92 + (still ? 0 : Math.sin(tt * 2 + i) * 7)).toFixed(2) + ') rotate(' + (still ? 0 : tt * 18 + i * 40).toFixed(1) + ') scale(.55)'); leaf.setAttribute('opacity', enter); });
      paintChip(title, true, enter, tt);
      checks.forEach(function (c, i) { paintChip(c, !still && Math.floor(tt / 1.5) % 4 === i, enter, tt + i * .2); });
    };
  }
  function poemWords(svg) {
    base(svg, 'poemWords');
    var path = S(svg, 'path', { d: 'M60 65 Q165 5 165 145 T270 225', fill: 'none', stroke: '#fff0a6', 'stroke-width': 4, 'stroke-dasharray': '8 9', opacity: .85 });
    var words = [chip(svg, 60, 65, 104, 'مهرگان', '#ef8354'), chip(svg, 165, 145, 104, 'کاهلی', '#8e7dbe'), chip(svg, 270, 225, 104, 'زیادتی', '#18794e')];
    var pen = S(svg, 'g', {});
    S(pen, 'rect', { x: -5, y: -25, width: 10, height: 38, rx: 4, fill: '#f4a261', stroke: '#fff', 'stroke-width': 2 });
    S(pen, 'path', { d: 'M-5 13 L0 27 L5 13 Z', fill: '#fff3d6' });
    return function (t, still) {
      var tt = still ? 0 : t, enter = still ? 1 : Math.min(1, Math.max(0, t / .55));
      path.setAttribute('stroke-dashoffset', (still ? 0 : -tt * 20).toFixed(1));
      var active = still ? 0 : Math.floor(tt / 2.4) % 3;
      words.forEach(function (c, i) { paintChip(c, i === active, enter, tt + i); });
      var p = still ? .5 : (tt % 5) / 5;
      pen.setAttribute('transform', 'translate(' + (60 + 210 * p).toFixed(1) + ' ' + (65 + 160 * p).toFixed(1) + ') rotate(-38)');
      pen.setAttribute('opacity', enter);
    };
  }
  function hiddenGrid(svg) {
    base(svg, 'hiddenGrid');
    var values = ['طاقت', 'غمگین', 'شجاعت', 'دلگشا', 'معجزه', 'رنگ'];
    var colors = ['#ef8354','#8e7dbe','#42a5f5','#18794e','#d99a22','#b44336'];
    var words = values.map(function (word, i) { return chip(svg, i % 2 ? 248 : 82, 48 + Math.floor(i / 2) * 70, 126, word, colors[i], 16); });
    var bun = chip(svg, 165, 264, 272, 'بُن = ریشه یا بوته', '#18794e', 16);
    var scan = S(svg, 'path', { d: 'M18 25 L312 25 L312 220 L18 220 Z', fill: 'none', stroke: '#6ec6b8', 'stroke-width': 2, 'stroke-dasharray': '7 8', opacity: .65 });
    return function (t, still) {
      var tt = still ? 0 : t, enter = still ? 1 : Math.min(1, Math.max(0, t / .55));
      var active = still ? 0 : Math.floor(tt / 1.7) % 6;
      words.forEach(function (c, i) { paintChip(c, i === active, enter, tt + i * .15); });
      paintChip(bun, !still && Math.floor(tt / 4) % 2 === 1, enter, tt);
      scan.setAttribute('stroke-dashoffset', (still ? 0 : -tt * 18).toFixed(1));
    };
  }
  function birdFish(svg) {
    base(svg, 'birdFish');
    var pronouns = [chip(svg, 42, 32, 66, 'او', '#ef8354', 16), chip(svg, 122, 32, 66, 'تو', '#8e7dbe', 16), chip(svg, 207, 32, 76, 'همین', '#42a5f5', 15), chip(svg, 287, 32, 72, 'آنها', '#18794e', 15)];
    var water = [];
    for (var i = 0; i < 3; i++) water.push(S(svg, 'path', { d: 'M20 ' + (245 + i * 15) + ' Q80 ' + (225 + i * 15) + ' 140 ' + (245 + i * 15) + ' T300 ' + (245 + i * 15), fill: 'none', stroke: '#42a5f5', 'stroke-width': 3, 'stroke-dasharray': '12 9', opacity: .65 }));
    var bird = S(svg, 'g', {});
    S(bird, 'ellipse', { cx: 0, cy: 0, rx: 25, ry: 16, fill: '#a1887f', stroke: '#fff', 'stroke-width': 2 });
    S(bird, 'circle', { cx: 19, cy: -12, r: 12, fill: '#a1887f' });
    S(bird, 'path', { d: 'M29 -13 L43 -8 L29 -4 Z', fill: '#f4a261' });
    S(bird, 'path', { d: 'M-5 -5 Q-24 -34 -34 -5 Q-18 10 -5 -5', fill: '#d7ccc8' });
    S(bird, 'circle', { cx: 23, cy: -14, r: 2.5, fill: '#203b3a' });
    var fish = S(svg, 'g', {});
    S(fish, 'ellipse', { cx: 0, cy: 0, rx: 34, ry: 20, fill: '#80cbc4', stroke: '#fff', 'stroke-width': 2 });
    S(fish, 'path', { d: 'M-28 0 L-48 -20 L-48 20 Z', fill: '#80cbc4', stroke: '#fff', 'stroke-width': 2 });
    S(fish, 'circle', { cx: 18, cy: -5, r: 3, fill: '#203b3a' });
    S(fish, 'path', { d: 'M-5 -18 Q5 -35 15 -18', fill: '#80cbc4' });
    return function (t, still) {
      var tt = still ? 0 : t, enter = still ? 1 : Math.min(1, Math.max(0, t / .55));
      var active = still ? 0 : Math.floor(tt / 2.1) % 4;
      pronouns.forEach(function (c, i) { paintChip(c, i === active, enter, tt + i * .2); });
      water.forEach(function (w, i) { w.setAttribute('stroke-dashoffset', (still ? 0 : -tt * (18 + i * 4)).toFixed(1)); });
      bird.setAttribute('transform', 'translate(' + (72 + (still ? 0 : 32 * Math.sin(tt * .8))).toFixed(1) + ' ' + (112 + (still ? 0 : 8 * Math.sin(tt * 2))).toFixed(1) + ') rotate(' + (still ? 0 : Math.sin(tt * 2) * 7).toFixed(1) + ')');
      fish.setAttribute('transform', 'translate(' + (255 - (still ? 0 : 24 * Math.sin(tt * .8 + 1))).toFixed(1) + ' ' + (218 - (still ? 0 : 28 * Math.abs(Math.sin(tt * 1.4)))).toFixed(1) + ') rotate(' + (still ? 0 : -12 + Math.sin(tt * 2) * 8).toFixed(1) + ')');
      bird.setAttribute('opacity', enter); fish.setAttribute('opacity', enter);
    };
  }
  function prose(svg) {
    base(svg, 'prose');
    var left = chip(svg, 82, 135, 132, 'شعر', '#8e7dbe', 22);
    var right = chip(svg, 248, 135, 132, 'نثر ساده', '#18794e', 20);
    var arrow = S(svg, 'path', { d: 'M145 135 L184 135 M174 124 L186 135 L174 146', fill: 'none', stroke: '#ef8354', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '70', 'stroke-dashoffset': 70 });
    var note = chip(svg, 165, 242, 250, 'داوری به وقت مهرگان', '#d99a22', 16);
    var check = S(svg, 'path', { d: 'M142 190 L158 206 L195 164', fill: 'none', stroke: '#18794e', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '90', 'stroke-dashoffset': 90 });
    return function (t, still) {
      var tt = still ? 0 : t, enter = still ? 1 : Math.min(1, Math.max(0, t / .6));
      var p = still ? 1 : Math.min(1, tt / 2.2);
      left.g.setAttribute('transform', 'translate(' + (-18 * p).toFixed(1) + ' 0) rotate(' + (-5 * p).toFixed(1) + ' 82 135)');
      right.g.setAttribute('transform', 'translate(' + (18 * (1 - p)).toFixed(1) + ' 0)');
      left.g.setAttribute('opacity', enter); right.g.setAttribute('opacity', enter);
      arrow.setAttribute('stroke-dashoffset', (70 * (1 - p)).toFixed(1));
      check.setAttribute('stroke-dashoffset', (still ? 0 : 90 * (1 - Math.min(1, Math.max(0, (tt - 1.4) / 1.2)))).toFixed(1));
      paintChip(note, p > .8, enter, tt);
    };
  }
  function sourceFor(meta) {
    var src = G.NEGARESH_LESSON || {};
    if (meta.kind === 'activity' && meta.activity) return (src.activities || []).filter(function (a) { return a.id === meta.activity; })[0] || {};
    if (meta.kind === 'intro') return src.intro || {};
    if (meta.kind === 'summary') return src.summary || {};
    return {};
  }
  function mount(art, meta, K) {
    var source = sourceFor(meta), kind = meta.animation || source.animation || 'garden';
    var image = meta.stage === 'concept' && meta.bookImage ? meta.bookImage : (source.visual || source.image || meta.visual || meta.image);
    var img = art.querySelector('.nz-film-image');
    if (img && image) { img.src = K.A(image); img.alt = ''; }
    art.classList.add('nz-visual', 'nz-anim-' + kind);
    art.setAttribute('data-visual-kind', kind);
    var svg = S(art, 'svg', {});
    var animate = kind === 'poemWords' ? poemWords(svg) : kind === 'hiddenGrid' ? hiddenGrid(svg) : kind === 'birdFish' ? birdFish(svg) : kind === 'prose' ? prose(svg) : garden(svg, kind === 'gardenSummary');
    return function (t, still) {
      art.classList.toggle('nz-reduced', !!still);
      animate(t, !!still);
    };
  }
  G.NegareshD05Visuals = { mount: mount };
})(window);
