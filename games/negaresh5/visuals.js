/* Original lesson artwork + timeline-driven animation for Negaresh films.
   The educational text and narration stay in each lesson's data files. */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function S(parent, tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    parent.appendChild(e); return e;
  }
  function sourceFor(meta) {
    var src = G.NEGARESH_LESSON || {};
    if (meta.kind === 'activity' && meta.activity && src.activities) {
      return src.activities.filter(function (a) { return a.id === meta.activity; })[0] || null;
    }
    if (meta.kind === 'intro') return src.intro || null;
    if (meta.kind === 'summary') return src.summary || null;
    return null;
  }
  function star(parent, x, y, r, color) {
    return S(parent, 'path', { d: 'M0 ' + (-r) + ' Q' + (r * .18) + ' ' + (-r * .18) + ' ' + r + ' 0 Q' + (r * .18) + ' ' + (r * .18) + ' 0 ' + r + ' Q' + (-r * .18) + ' ' + (r * .18) + ' ' + (-r) + ' 0 Q' + (-r * .18) + ' ' + (-r * .18) + ' 0 ' + (-r) + 'Z', fill: color, transform: 'translate(' + x + ' ' + y + ')' });
  }
  function makeAnimator(svg, kind) {
    if (['letters', 'pen', 'opposites', 'connectors', 'images', 'sounds', 'summary', 'parrot', 'flame', 'pine', 'garden', 'prose', 'book', 'rain', 'd01', 'd02', 'd03', 'd04', 'd05'].indexOf(kind) < 0) kind = 'summary';
    var custom = null;
    var items = [], paths = [], dots = [], waves = [], pencil = null, drawPath = null;
    var colors = ['#ffd166', '#ef8354', '#6ec6b8', '#8e7dbe', '#f4a261'];
    if (kind === 'letters') {
      ['ا', 'ب', 'ج', 'د', 'ه'].forEach(function (letter, i) {
        var g = S(svg, 'g', {});
        S(g, 'rect', { x: -20, y: -20, width: 40, height: 40, rx: 13, fill: colors[i], stroke: '#fff', 'stroke-width': 3, opacity: .94 });
        S(g, 'text', { x: 0, y: 8, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 900, fill: '#285c52', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }, letter);
        items.push({ g: g, x: 42 + i * 61, y: 82 + (i % 2) * 92, phase: i * .8 });
      });
    } else if (kind === 'pen') {
      drawPath = S(svg, 'path', { d: 'M24 246 C92 184 164 267 306 166', fill: 'none', stroke: '#fff0a6', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': 420, 'stroke-dashoffset': 420, opacity: .9 });
      pencil = S(svg, 'g', {});
      S(pencil, 'rect', { x: -7, y: -42, width: 14, height: 58, rx: 5, fill: '#f4a261', stroke: '#fff', 'stroke-width': 2 });
      S(pencil, 'path', { d: 'M-7 16 L0 34 L7 16 Z', fill: '#fff3d6', stroke: '#fff', 'stroke-width': 2 });
      S(pencil, 'path', { d: 'M-2 28 L0 34 L2 28 Z', fill: '#285c52' });
    } else if (kind === 'opposites') {
      var sun = S(svg, 'g', {}), moon = S(svg, 'g', {});
      S(sun, 'circle', { cx: 0, cy: 0, r: 30, fill: '#ffd166', stroke: '#fff', 'stroke-width': 3 });
      for (var r = 0; r < 8; r++) S(sun, 'path', { d: 'M0 -42 L0 -52', stroke: '#fff0a6', 'stroke-width': 5, 'stroke-linecap': 'round', transform: 'rotate(' + (r * 45) + ')' });
      S(moon, 'path', { d: 'M18 -30 A34 34 0 1 0 18 30 A27 27 0 1 1 18 -30 Z', fill: '#d9d4f7', stroke: '#fff', 'stroke-width': 3 });
      items.push({ g: sun, x: 82, y: 130, phase: 0 }, { g: moon, x: 248, y: 130, phase: Math.PI });
    } else if (kind === 'connectors') {
      var nodes = [[62, 82], [268, 82], [165, 224]];
      nodes.forEach(function (p, i) {
        S(svg, 'circle', { cx: p[0], cy: p[1], r: 24, fill: colors[i], stroke: '#fff', 'stroke-width': 4 });
        S(svg, 'circle', { cx: p[0], cy: p[1], r: 7, fill: '#285c52' });
      });
      paths.push(S(svg, 'path', { d: 'M86 82 Q165 22 244 82', fill: 'none', stroke: '#fff0a6', 'stroke-width': 5, 'stroke-dasharray': '10 10' }));
      paths.push(S(svg, 'path', { d: 'M82 102 Q120 178 151 207', fill: 'none', stroke: '#fff0a6', 'stroke-width': 5, 'stroke-dasharray': '10 10' }));
      paths.push(S(svg, 'path', { d: 'M248 102 Q210 178 179 207', fill: 'none', stroke: '#fff0a6', 'stroke-width': 5, 'stroke-dasharray': '10 10' }));
      dots.push(S(svg, 'circle', { r: 8, fill: '#fff', stroke: '#ef8354', 'stroke-width': 3 }));
      dots.push(S(svg, 'circle', { r: 8, fill: '#fff', stroke: '#6ec6b8', 'stroke-width': 3 }));
    } else if (kind === 'images') {
      [62, 165, 268].forEach(function (x, i) {
        var g = S(svg, 'g', {});
        S(g, 'rect', { x: -40, y: -42, width: 80, height: 84, rx: 16, fill: '#fff', stroke: colors[i], 'stroke-width': 4, opacity: .95 });
        if (i === 0) {
          S(g, 'path', { d: 'M0 25 L0 -12 M0 -5 L-18 -25 M0 -5 L18 -25', stroke: '#18794e', 'stroke-width': 7, 'stroke-linecap': 'round' });
          S(g, 'circle', { cx: -18, cy: -27, r: 15, fill: '#6ec6b8' }); S(g, 'circle', { cx: 18, cy: -27, r: 15, fill: '#6ec6b8' });
        } else if (i === 1) {
          S(g, 'path', { d: 'M-28 12 Q-14 -2 0 12 T28 12 M-28 28 Q-14 14 0 28 T28 28', fill: 'none', stroke: '#42a5f5', 'stroke-width': 5, 'stroke-linecap': 'round' });
        } else star(g, 0, 0, 27, '#ffd166');
        items.push({ g: g, x: x, y: 142, phase: i * 1.4 });
      });
    } else if (kind === 'parrot') {
      var bird = S(svg, 'g', {}), wing = S(bird, 'path', { d: 'M-6 -4 Q18 -34 34 -6 Q14 6 -6 -4 Z', fill: '#2a9d8f', stroke: '#fff', 'stroke-width': 2 });
      S(bird, 'ellipse', { cx: 0, cy: 0, rx: 30, ry: 22, fill: '#e76f51', stroke: '#fff', 'stroke-width': 3 });
      S(bird, 'circle', { cx: 18, cy: -8, r: 6, fill: '#fff' }); S(bird, 'circle', { cx: 19, cy: -8, r: 3, fill: '#285c52' });
      S(bird, 'path', { d: 'M28 -2 L42 4 L28 9 Z', fill: '#ffd166' });
      S(bird, 'path', { d: 'M-26 6 L-44 16 L-30 20 Z', fill: '#2a9d8f' });
      var swing = S(svg, 'path', { d: 'M90 26 L240 26 M120 26 L110 100 M210 26 L220 100 M110 100 L220 100', fill: 'none', stroke: '#fff0a6', 'stroke-width': 5, 'stroke-linecap': 'round' });
      items.push({ g: bird, x: 165, y: 130, phase: 0 });
      custom = function (tt, still) {
        var t2 = still ? 0 : tt;
        wing.setAttribute('transform', 'rotate(' + (still ? 0 : Math.sin(t2 * 6) * 18).toFixed(1) + ' 0 0)');
        swing.setAttribute('transform', 'rotate(' + (still ? 0 : Math.sin(t2 * 1.6) * 6).toFixed(2) + ' 165 26)');
      };
    } else if (kind === 'flame') {
      var flames = [];
      [[120, 1.1], [165, 1.4], [210, 1]].forEach(function (f, i) {
        var g = S(svg, 'g', {});
        S(g, 'path', { d: 'M0 40 Q-34 10 -6 -22 Q0 -4 6 -18 Q34 14 0 40 Z', fill: i === 1 ? '#ffd166' : '#ef8354', stroke: '#fff', 'stroke-width': 2 });
        S(g, 'path', { d: 'M0 34 Q-14 14 0 2 Q14 14 0 34 Z', fill: '#fff0a6' });
        g.setAttribute('transform', 'translate(' + f[0] + ' 210)');
        flames.push({ g: g, base: f[1] });
      });
      var person = S(svg, 'g', {});
      S(person, 'circle', { cx: 0, cy: -34, r: 12, fill: '#f6d6b0', stroke: '#fff', 'stroke-width': 2 });
      S(person, 'path', { d: 'M-16 -18 L16 -18 L12 26 L-12 26 Z', fill: '#e63946', stroke: '#fff', 'stroke-width': 2 });
      person.setAttribute('transform', 'translate(165 150)');
      custom = function (tt, still) {
        flames.forEach(function (f, i) {
          var k = still ? 1 : f.base * (0.9 + 0.2 * Math.sin(tt * 7 + i * 2));
          f.g.setAttribute('transform', 'translate(' + (120 + i * 45) + ' 210) scale(' + k.toFixed(3) + ')');
        });
      };
    } else if (kind === 'pine') {
      var tree = S(svg, 'g', {});
      S(tree, 'rect', { x: -8, y: 60, width: 16, height: 50, rx: 4, fill: '#8d5524' });
      S(tree, 'path', { d: 'M0 -70 L-60 10 L-30 10 L-70 70 L70 70 L30 10 L60 10 Z', fill: '#2a9d8f', stroke: '#fff', 'stroke-width': 3 });
      tree.setAttribute('transform', 'translate(165 60)');
      var leaves = [];
      for (var li = 0; li < 5; li++) { var lf = S(svg, 'ellipse', { rx: 7, ry: 4, fill: colors[li % colors.length] }); leaves.push(lf); }
      custom = function (tt, still) {
        tree.setAttribute('transform', 'translate(165 60) rotate(' + (still ? 0 : Math.sin(tt * 1.5) * 3).toFixed(2) + ')');
        leaves.forEach(function (lf, i) {
          var p = still ? (i / 5) : ((tt * .18 + i / 5) % 1);
          lf.setAttribute('cx', (120 + i * 22 + Math.sin(p * 6 + i) * 14).toFixed(1));
          lf.setAttribute('cy', (20 + p * 220).toFixed(1));
          lf.setAttribute('opacity', (still ? .9 : Math.min(1, p * 6, (1 - p) * 4)).toFixed(3));
        });
      };
    } else if (kind === 'garden') {
      var stems = [];
      [[70, '#ef8354'], [125, '#ffd166'], [205, '#8e7dbe'], [260, '#f4a261']].forEach(function (f, i) {
        var g = S(svg, 'g', {});
        S(g, 'path', { d: 'M0 0 Q6 -40 0 -80', fill: 'none', stroke: '#2a9d8f', 'stroke-width': 5, 'stroke-linecap': 'round' });
        for (var k = 0; k < 5; k++) S(g, 'circle', { cx: Math.cos(k * 1.2566) * 14, cy: -92 + Math.sin(k * 1.2566) * 14, r: 10, fill: f[1], stroke: '#fff', 'stroke-width': 2 });
        S(g, 'circle', { cx: 0, cy: -92, r: 8, fill: '#fff3b0' });
        g.setAttribute('transform', 'translate(' + f[0] + ' 270)');
        stems.push({ g: g, x: f[0], phase: i * 1.3 });
      });
      custom = function (tt, still) {
        stems.forEach(function (st) {
          var k = still ? 1 : Math.min(1, Math.max(0, tt / 1.6 - st.phase * .2));
          var sw = still ? 0 : Math.sin(tt * 1.4 + st.phase) * 6;
          st.g.setAttribute('transform', 'translate(' + st.x + ' 270) rotate(' + sw.toFixed(2) + ') scale(1 ' + (0.2 + 0.8 * k).toFixed(3) + ')');
        });
      };
    } else if (kind === 'prose') {
      var lines = [];
      for (var li2 = 0; li2 < 5; li2++) lines.push(S(svg, 'rect', { x: 60, y: 70 + li2 * 36, width: 210, height: 9, rx: 4.5, fill: li2 % 2 ? '#c8f0e6' : '#fff0a6' }));
      var quill = S(svg, 'path', { d: 'M0 0 Q14 -30 6 -50 Q-6 -26 0 0 Z', fill: '#ef8354', stroke: '#fff', 'stroke-width': 2 });
      custom = function (tt, still) {
        var p2 = still ? 1 : (tt % 4) / 4;
        lines.forEach(function (ln, i) {
          var w = still ? 210 : 210 * Math.min(1, Math.max(0, p2 * 5 - i * .6));
          ln.setAttribute('width', w.toFixed(1));
        });
        quill.setAttribute('transform', 'translate(' + (60 + 210 * Math.min(1, p2 * 5)).toFixed(1) + ' ' + (70 + 36 * Math.min(4, Math.floor(p2 * 5))).toFixed(1) + ') rotate(20)');
      };
    } else if (kind === 'book') {
      S(svg, 'path', { d: 'M165 110 Q120 96 40 108 L40 220 Q120 208 165 224 Z', fill: '#fff', stroke: '#285c52', 'stroke-width': 3 });
      S(svg, 'path', { d: 'M165 110 Q210 96 290 108 L290 220 Q210 208 165 224 Z', fill: '#fff', stroke: '#285c52', 'stroke-width': 3 });
      var leaf = S(svg, 'path', { d: 'M165 110 Q120 96 40 108 L40 220 Q120 208 165 224 Z', fill: '#fff8dc', stroke: '#285c52', 'stroke-width': 2 });
      var stars = [];
      for (var bi = 0; bi < 4; bi++) stars.push(S(svg, 'circle', { r: 5, fill: colors[bi % colors.length] }));
      custom = function (tt, still) {
        var f2 = still ? 0 : Math.abs(Math.sin(tt * 1.6));
        leaf.setAttribute('transform', 'translate(165 0) scale(' + (0.15 + 0.85 * (1 - f2)).toFixed(3) + ' 1) translate(-165 0)');
        stars.forEach(function (st, i) {
          var a = (still ? 0 : tt) * 1.2 + i * 1.57;
          st.setAttribute('cx', (165 + Math.cos(a) * 120).toFixed(1));
          st.setAttribute('cy', (150 + Math.sin(a) * 60).toFixed(1));
          st.setAttribute('opacity', still ? .8 : (.5 + .5 * Math.sin(tt * 3 + i)).toFixed(3));
        });
      };
    } else if (kind === 'rain') {
      var drops = [];
      for (var ri = 0; ri < 14; ri++) drops.push({ el: S(svg, 'path', { d: 'M0 0 L-3 12', stroke: '#42a5f5', 'stroke-width': 3, 'stroke-linecap': 'round' }), x: 30 + (ri * 97) % 280, ph: (ri * 0.37) % 1 });
      var cloud = S(svg, 'path', { d: 'M90 60 Q110 30 140 50 Q160 20 200 44 Q230 40 236 66 Q220 78 190 74 L110 74 Q80 76 90 60 Z', fill: '#d9e7f5', stroke: '#fff', 'stroke-width': 2 });
      custom = function (tt, still) {
        drops.forEach(function (d) {
          var p3 = still ? d.ph : (tt * .6 + d.ph) % 1;
          d.el.setAttribute('transform', 'translate(' + d.x + ' ' + (90 + p3 * 180).toFixed(1) + ')');
          d.el.setAttribute('opacity', still ? .8 : (p3 < .9 ? .9 : (1 - p3) * 9).toFixed(3));
        });
        cloud.setAttribute('transform', 'translate(' + (still ? 0 : Math.sin(tt * .8) * 6).toFixed(1) + ' 0)');
      };
    } else if (kind === 'sounds') {
      S(svg, 'path', { d: 'M135 142 L135 178 L158 178 L184 202 L184 118 L158 142 Z', fill: '#ef8354', stroke: '#fff', 'stroke-width': 3 });
      for (var i = 0; i < 3; i++) waves.push(S(svg, 'path', { d: 'M195 ' + (137 - i * 12) + ' Q' + (220 + i * 14) + ' 160 ' + (195) + ' ' + (183 + i * 12), fill: 'none', stroke: colors[i], 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .8 }));
      items.push({ g: S(svg, 'g', {}), x: 165, y: 160, phase: 0 });
    } else if (kind === 'd01') {
      /* درس ۱ «تماشاخانه»: حروف رنگی در حال جست‌وخیز روی کاغذ */
      ['ت', 'ا', 'ش', 'ب', 'ه'].forEach(function (ch, i) {
        var g = S(svg, 'g', {});
        S(g, 'circle', { cx: 0, cy: 0, r: 22, fill: colors[i % colors.length], stroke: '#fff', 'stroke-width': 3, opacity: .95 });
        S(g, 'text', { x: 0, y: 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 900, fill: '#285c52', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }, ch);
        items.push({ g: g, x: 52 + i * 56, y: 110 + (i % 2) * 70, phase: i * .9 });
      });
    } else if (kind === 'd02') {
      /* درس ۲ «نشانه‌های نگارشی»: نقطه، ویرگول، پرسش و تعجب */
      ['.', '،', '؟', '!'].forEach(function (mark, i) {
        var g = S(svg, 'g', {});
        S(g, 'rect', { x: -26, y: -26, width: 52, height: 52, rx: 14, fill: colors[i % colors.length], stroke: '#fff', 'stroke-width': 3 });
        S(g, 'text', { x: 0, y: 14, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 900, fill: '#285c52', 'font-family': 'Vazirmatn, Tahoma, sans-serif' }, mark);
        items.push({ g: g, x: 60 + i * 70, y: 150 + (i % 2 ? -30 : 20), phase: i * 1.1 });
      });
    } else if (kind === 'd03') {
      /* درس ۳ «رازی و ساخت بیمارستان»: گنبد بیمارستان و صلیب سلامت */
      for (var h = 0; h < 3; h++) {
        var hg = S(svg, 'g', {});
        S(hg, 'path', { d: 'M-30 24 L-30 -6 Q0 -40 30 -6 L30 24 Z', fill: colors[h], stroke: '#fff', 'stroke-width': 3 });
        S(hg, 'rect', { x: -6, y: -22, width: 12, height: 12, fill: '#fff' });
        S(hg, 'rect', { x: -3, y: -20, width: 6, height: 16, fill: '#e76f51' });
        items.push({ g: hg, x: 62 + h * 100, y: 150, phase: h * .8 });
      }
    } else if (kind === 'd04') {
      /* درس ۴ «بازرگان و پسران»: سکه‌ها و کیسهٔ بازار */
      for (var c = 0; c < 6; c++) {
        var cg = S(svg, 'g', {});
        S(cg, 'circle', { cx: 0, cy: 0, r: 16, fill: '#ffd166', stroke: '#c9962f', 'stroke-width': 3 });
        S(cg, 'circle', { cx: 0, cy: 0, r: 8, fill: 'none', stroke: '#c9962f', 'stroke-width': 2 });
        items.push({ g: cg, x: 40 + c * 48, y: 70 + (c % 3) * 60, phase: c * .6 });
      }
      var bag = S(svg, 'g', {});
      S(bag, 'path', { d: 'M-34 0 L34 0 L28 46 L-28 46 Z', fill: '#8e7dbe', stroke: '#fff', 'stroke-width': 3 });
      S(bag, 'path', { d: 'M-16 0 Q0 -30 16 0', fill: 'none', stroke: '#fff', 'stroke-width': 4 });
      items.push({ g: bag, x: 165, y: 230, phase: 2 });
    } else if (kind === 'd05') {
      /* درس ۵ «چنار و کدوبُن»: برگ‌های چنار و کدو */
      for (var l = 0; l < 4; l++) {
        var lg = S(svg, 'g', {});
        S(lg, 'path', { d: 'M0 -26 L10 -8 L26 -12 L16 4 L24 20 L6 16 L0 30 L-6 16 L-24 20 L-16 4 L-26 -12 L-10 -8 Z', fill: colors[(l + 1) % colors.length], stroke: '#fff', 'stroke-width': 2 });
        items.push({ g: lg, x: 60 + l * 70, y: 90 + (l % 2) * 90, phase: l * .9 });
      }
      var pk = S(svg, 'g', {});
      S(pk, 'ellipse', { cx: 0, cy: 0, rx: 30, ry: 22, fill: '#ef8354', stroke: '#fff', 'stroke-width': 3 });
      S(pk, 'path', { d: 'M0 -22 L0 -32', stroke: '#2d6a4f', 'stroke-width': 5, 'stroke-linecap': 'round' });
      items.push({ g: pk, x: 180, y: 230, phase: 1.5 });
    } else {
      for (var j = 0; j < 8; j++) {
        var g = S(svg, 'g', {}); star(g, 0, 0, 13 + (j % 3) * 3, colors[j % colors.length]);
        items.push({ g: g, x: 35 + (j % 4) * 86, y: 58 + Math.floor(j / 4) * 164, phase: j * .7 });
      }
      drawPath = S(svg, 'path', { d: 'M112 154 L145 187 L220 105', fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': 180, 'stroke-dashoffset': 180 });
    }
    return function (t, still) {
      var tt = still ? 0 : t, enter = still ? 1 : Math.min(1, Math.max(0, t / .55));
      if (custom) custom(still ? 0 : t, !!still);
      items.forEach(function (it, i) {
        var bob = Math.sin(tt * 2.1 + it.phase) * 8, rot = Math.sin(tt * 1.4 + it.phase) * 7;
        var scale = kind === 'images' ? .82 + .18 * Math.min(1, Math.max(0, (tt - i * .35) / .5)) : 1;
        it.g.setAttribute('transform', 'translate(' + it.x + ' ' + (it.y + bob) + ') rotate(' + rot + ') scale(' + scale.toFixed(3) + ')');
        it.g.setAttribute('opacity', (enter * (.78 + .22 * Math.sin(tt * 2 + it.phase))).toFixed(3));
      });
      if (kind === 'pen' && pencil) {
        var p = still ? .72 : (tt % 5) / 5;
        drawPath.setAttribute('stroke-dashoffset', (420 * (1 - p)).toFixed(1));
        pencil.setAttribute('transform', 'translate(' + (24 + 282 * p) + ' ' + (246 - 80 * p) + ') rotate(-38)');
        pencil.setAttribute('opacity', enter);
      }
      if (kind === 'connectors') {
        paths.forEach(function (p, i) { p.setAttribute('stroke-dashoffset', (still ? 0 : -tt * 24 - i * 8).toFixed(1)); });
        dots.forEach(function (d, i) {
          var p = still ? .5 : (tt * .22 + i * .5) % 1, x = i ? 82 + 69 * p : 86 + 158 * p, y = i ? 102 + 105 * p : 82 - 60 * Math.sin(Math.PI * p);
          d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); d.setAttribute('opacity', enter);
        });
      }
      if (kind === 'sounds') {
        waves.forEach(function (w, i) {
          var opacity = enter * (.25 + .65 * (.5 + .5 * Math.sin(tt * 4 - i)));
          w.setAttribute('opacity', opacity.toFixed(3));
        });
      }
      if (kind === 'summary' && drawPath) drawPath.setAttribute('stroke-dashoffset', (180 * (still ? 0 : Math.max(0, 1 - tt / 1.2))).toFixed(1));
    };
  }
  function mount(art, meta, K) {
    var source = sourceFor(meta) || {}, image = source.visual || source.image || meta.visual || meta.image;
    var kind = meta.animation || source.animation || 'summary';
    var img = art.querySelector('.nz-film-image');
    if (img && image) { img.src = K.A(image); img.alt = source.alt || meta.label || 'تصویر درس'; }
    art.classList.add('nz-visual', 'nz-anim-' + kind);
    var svg = S(art, 'svg', { 'class': 'nz-visual-overlay', viewBox: '0 0 330 300', 'aria-hidden': 'true', focusable: 'false' });
    var animate = makeAnimator(svg, kind);
    return function (t, still) {
      art.classList.toggle('nz-reduced', !!still);
      animate(t, !!still);
    };
  }
  G.NegareshVisuals = { mount: mount };
})(window);
