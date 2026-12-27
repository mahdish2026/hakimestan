/*
 * Film: جمعیت ایران — پایهٔ پنجم مطالعات اجتماعی
 * همهٔ توالی‌ها با P() به گفتار/seek همان جمله وصل‌اند؛ حرکت‌های آزاد فقط آرام و تزئینی‌اند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var A = {}, C = K.C, S = K.S, g = K.g, T = K.T, at = K.at, op = K.op,
      pop = K.pop, rise = K.rise, cl = K.cl, eo = K.eo, lerp = K.lerp;

  function bg(sv, tint) {
    K.rr(sv, 0, 0, 760, 528, 0, tint || '#fffdf8');
    K.rr(sv, 18, 18, 724, 492, 24, '#ffffff', '#e3eae8', 2);
    K.rr(sv, 35, 483, 690, 3, 2, '#e4eceb');
    [[61,70,7,'#ffcf70'],[698,75,5,'#8bd5c2'],[680,452,7,'#f4a6bd'],[79,448,4,'#7db9dd']].forEach(function (p) {
      S(sv, 'circle', { cx:p[0], cy:p[1], r:p[2], fill:p[3], opacity:.55 });
    });
  }
  function text(p, x, y, value, size, fill, weight, more) {
    var o = Object.assign({ size:size || 22, fill:fill || C.ink, w:weight || 800 }, more || {});
    return T(p, x, y, value, o);
  }
  function card(sv, x, y, w, h, fill, stroke, sw) {
    var c = K.card(sv, sv, w, h, { fill:fill || '#fff', stroke:stroke || '#dce6e7', sw:sw == null ? 2 : sw, r:18 });
    at(c, x, y); return c;
  }
  function chip(sv, x, y, value, fill, ink, size) {
    var c = K.chip(sv, sv, value, { size:size || 18, bg:fill || '#fff', fill:ink || C.ink, stroke:'#dce6e7', sw:1, shadow:false });
    at(c, x, y); return c;
  }
  function path(sv, d, color, width, dash) {
    return S(sv, 'path', { d:d, fill:'none', stroke:color || C.teal, 'stroke-width':width || 4,
      'stroke-linecap':'round', 'stroke-linejoin':'round', 'stroke-dasharray':dash || '' });
  }
  function dot(sv, x, y, r, fill, stroke) {
    return S(sv, 'circle', { cx:x, cy:y, r:r, fill:fill || C.teal, stroke:stroke || '#fff', 'stroke-width':2 });
  }
  function storyArt(sv, cx, small) {
    return K.art(sv, cx.art || '', { small:small || { x:548, y:18, w:190 } });
  }
  function bookArt(sv, cx, id, small) {
    return K.art(sv, (cx.base || '') + 'img/' + id + '.jpg', { book:true, small:small || { x:558, y:17, w:180 } });
  }
  function shrink(a, t, P, i, x, f) {
    if (a) a.set(1 - P(i, f || 0, 1), x.clk);
  }
  function personMark(sv, x, y, scale, color) {
    var p = g(sv);
    S(p,'circle',{cx:0,cy:-13,r:8,fill:'#ffd2aa',stroke:'#d9996e','stroke-width':1.5});
    K.rr(p,-8,-3,16,23,6,color || C.blue);
    path(p,'M-4 18 L-10 31 M4 18 L10 31','#3b4d5a',3);
    at(p,x,y,scale || 1); return p;
  }
  function revealDots(sv, list, P, beat, start, step, dur) {
    list.forEach(function (e, i) { var a = P(beat, (start || 0) + i * (step || .05), dur || .45); op(e, a); });
  }
  function smallBadge(sv, x, y, label, color, fill) {
    var b = chip(sv,x,y,label,fill || '#fff',color || C.ink,17);
    return b;
  }

  /* ── جانِ صحنه: غبار معلق ── */
  function dust(sv, n, x, y, w, h, col) {
    var ps = [];
    for (var i = 0; i < n; i++) ps.push({ el: S(sv, 'circle', { r: .9 + (i % 4) * .5, fill: col || '#fff6e0' }),
      x: x + (i * 137 % w), y: y + (i * 83 % h), vy: 5 + (i % 5) * 4, ph: i * 1.9, amp: 5 + (i % 3) * 6 });
    return function (t, a) {
      ps.forEach(function (q) {
        var yy = y + (((q.y - y) - t * q.vy) % h + h) % h;
        at(q.el, q.x + Math.sin(t * .55 + q.ph) * q.amp, yy);
        q.el.setAttribute('opacity', ((a == null ? .45 : a) * (.3 + .7 * Math.abs(Math.sin(t * .6 + q.ph)))).toFixed(3));
      });
    };
  }

  A.intro = function (sv, cx) {
    bg(sv, '#f0f8f4');
    var art = storyArt(sv,cx,{x:548,y:16,w:192});
    var title = card(sv,382,373,474,112,'#fff','#b9d9ce');
    text(title,0,-20,'جمعیت ایران',36,C.teal,900);
    text(title,0,24,'از کلاس ما تا نقشهٔ ایران',21,'#526b69',800);
    var route = path(sv,'M105 431 C195 466 276 414 363 432 S535 461 655 419','#65b99e',5,'3 11');
    var nodes = [105,242,379,516,653].map(function(x,i){return dot(sv,x,431,8,['#f08c00','#1c7ed6','#2f9e44','#e8599d','#7758c4'][i]);});
    var labels = [chip(sv,105,455,'کلاس','#fff1cf','#8a5a00',15),chip(sv,242,455,'نمودار','#e7f5ff','#175d88',15),chip(sv,379,455,'نقشه','#e8f7ee','#267449',15),chip(sv,516,455,'مهاجرت','#fff0f4','#a83660',15)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);
      var p=P(1,.05,1); shrink(art,t,P,1,x,.05);
      pop(title,382,365,P(0,.2,.7)); op(route,P(1,.1,.9));
      nodes.forEach(function(n,i){var q=P(1,.05+i*.14,.45);pop(n,[105,242,379,516,653][i],431+Math.sin(x.clk+i)*2,q);});
      labels.forEach(function(n,i){op(n,P(2,.03+i*.12,.5));});
      if(p>.9) op(route,1);
    };
  };

  A.population = function (sv,cx) {
    bg(sv,'#f5fbf8'); var art=storyArt(sv,cx,{x:560,y:16,w:178});
    var cloud=card(sv,360,318,432,176,'#fff','#b9d9ce');
    text(cloud,0,-47,'جمعیت',30,C.teal,900);
    text(cloud,0,0,'افرادی که در یک جا',24,C.ink,800);
    text(cloud,0,38,'زندگی می‌کنند',24,C.ink,800);
    var people=[];
    for(var i=0;i<15;i++) people.push(personMark(sv,215+(i%5)*63,166+Math.floor(i/5)*68,.7,['#3186b7','#6bb88a','#e7a34e'][i%3]));
    var line=path(sv,'M174 148 C232 102 483 99 548 152','#62ad91',3,'3 9');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,2,x,.04);op(line,P(2,.02,.7));
      people.forEach(function(p,i){var q=P(2,.05+i*.045,.45);op(p,q);at(p,215+(i%5)*63,166+Math.floor(i/5)*68-(1-q)*12,.7);});
      pop(cloud,360,318,P(3,.03,.8));
    };
  };

  A.class_count = function (sv,cx) {
    bg(sv,'#f4f9ff'); var art=storyArt(sv,cx,{x:562,y:15,w:176});
    var board=card(sv,374,300,478,226,'#fff','#91bfda');
    text(board,0,-70,'کلاس خودت را بشمار',25,'#176b99',900);
    var desks=[];
    for(var i=0;i<8;i++){
      var x=-145+(i%4)*96, y=-4+Math.floor(i/4)*64;
      var d=card(sv,374+x,300+y,68,45,'#f7fbff',['#74c0fc','#8bcf9c','#ffd08a'][i%3]);
      K.rr(d,-23,10,46,5,2,'#dce8ee'); desks.push(d);
    }
    var scan=path(sv,'M230 230 V374','#f08c00',4,'5 8');
    var tally=card(sv,374,438,202,48,'#fff4d6','#edc866'); text(tally,0,0,'تعداد واقعی = ؟',19,'#805900',900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.1); var p=P(1,.08,.8);
      desks.forEach(function(d,i){var v=cl(p*8-i);pop(d,229+(i%4)*96,296+Math.floor(i/4)*64,v);});
      op(scan,p); if(p>.05) scan.setAttribute('transform','translate('+(230+Math.sin(x.clk*1.8)*170).toFixed(1)+' 0)');
      pop(board,374,300,P(2,.05,.8)); pop(tally,374,438,P(2,.35,.65));
    };
  };

  A.school_sum = function (sv,cx) {
    bg(sv,'#f7f8ff'); var art=storyArt(sv,cx,{x:560,y:16,w:178});
    var labels=['اول','دوم','سوم','چهارم','پنجم','ششم'], cards=[], plus=[];
    for(var i=0;i<6;i++){
      var x=94+i*114, c=card(sv,x,266,96,92,['#eaf5ff','#edf8ef','#fff4df','#f4edff','#fff0f3','#e8f6f2'][i],['#74c0fc','#8bcf9c','#f0c05a','#b197fc','#e79bb0','#77b9a5'][i]);
      text(c,0,-13,'پایهٔ '+labels[i],17,C.ink,900);
      text(c,0,23,'؟ نفر',17,['#1764a0','#287544','#87600d','#6741a5','#9e3d5b','#236a5b'][i],900);
      cards.push(c);
      if(i<5) plus.push(text(sv,x+56,266,'+',24,C.orange,900));
    }
    var total=card(sv,380,411,394,76,'#eaf7ef','#75bd8c');
    text(total,0,0,'جمع همهٔ کلاس‌ها = جمعیت مدرسه',20,'#267449',900);
    var source=chip(sv,380,468,'آمار را از دفتر مدرسه بگیر','#fff4d6','#805900',15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.05);var r=P(1,.05,.8);
      cards.forEach(function(c,i){var v=cl(r*6-i);pop(c,94+i*114,266-(1-v)*12,v);});
      plus.forEach(function(p,i){op(p,cl(r*6-i-1));});
      pop(total,380,411,P(2,.08,.75));pop(source,380,468,P(3,.02,.65));
    };
  };

  A.compare_class = function (sv,cx) {
    bg(sv,'#fbf8ff'); var art=storyArt(sv,cx,{x:562,y:16,w:176});
    var l=card(sv,234,298,200,205,'#eef7ff','#73b5dd'), r=card(sv,526,298,200,205,'#fff4e8','#e5ad6e');
    text(l,0,-65,'کلاس تو',22,'#1764a0',900); text(r,0,-65,'کلاس ششم',22,'#9b5d17',900);
    var rail=K.rr(l,-51,5,102,9,5,'#d9e5eb'), rail2=K.rr(r,-51,5,102,9,5,'#d9e5eb');
    var q1=chip(sv,234,363,'؟','#fff','#1764a0',24), q2=chip(sv,526,363,'؟','#fff','#9b5d17',24);
    var greater=card(sv,380,430,432,66,'#fff','#dbcdf1'); text(greater,0,0,'عدد بزرگ‌تر یعنی جمعیت بیشتر',20,'#6541a5',900);
    var condition=chip(sv,380,475,'پاسخ را با آمار واقعی بسنج','#f2edff','#6541a5',15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.05);var p=P(2,.05,.8);pop(l,234,298,p);pop(r,526,298,p);pop(q1,234,363,P(2,.2,.6));pop(q2,526,363,P(2,.35,.6));
      op(rail,P(2,.25,.7));op(rail2,P(2,.35,.7));pop(greater,380,430,P(3,.04,.7));pop(condition,380,475,P(3,.35,.7));
    };
  };

  A.grade_chart = function (sv,cx) {
    bg(sv,'#f5faff'); var art=storyArt(sv,cx,{x:562,y:16,w:176});
    var board=card(sv,380,300,520,252,'#fff','#8ebdda');
    text(board,0,-93,'کاربرگهٔ ۳ · جمعیت مدرسهٔ ما',24,'#176b99',900);
    path(board,'M-220 76 H220 M-210 -52 V76','#8799a2',2);
    var labels=['اول','دوم','سوم','چهارم','پنجم','ششم'], bars=[];
    for(var i=0;i<6;i++){
      var x=-164+i*66;
      var rect=K.rr(board,x-18,12,36,64,7,'#f7fbff',['#4dabf7','#69b578','#f0bf56','#9c7bea','#e58ca9','#58b3a3'][i],2);
      rect.setAttribute('stroke-dasharray','5 4');
      text(board,x,93,labels[i],13,C.ink,800); bars.push(rect);
    }
    var note=chip(sv,380,438,'ستون‌ها را با آمار واقعی مدرسه کامل کن','#fff4d6','#805900',16);
    var top=chip(sv,380,478,'بیشترین و کمترین پایه را پس از تکمیل پیدا کن','#eaf7ef','#267449',15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.05);var r=P(2,.03,1.1);
      bars.forEach(function(b,i){var v=cl(r*6-i*.8);op(b,v);});
      pop(board,380,300,P(2,.08,.8));pop(note,380,438,P(3,.05,.7));pop(top,380,478,P(3,.35,.7));
    };
  };

  A.local_estimate = function (sv,cx) {
    bg(sv,'#f1faf6'); var art=storyArt(sv,cx,{x:555,y:16,w:183});
    var pin=g(sv); S(pin,'path',{d:'M0 -42 C-28 -42 -38 -19 -28 2 C-20 19 -6 34 0 45 C6 34 20 19 28 2 C38 -19 28 -42 0 -42Z',fill:'#dc5b89',stroke:'#fff','stroke-width':4});
    dot(pin,0,-16,9,'#fff','#b4426f');
    var map=card(sv,380,285,368,260,'#fff','#b8d9cb');
    text(map,0,-85,'شهر یا روستای محل زندگی',22,C.teal,900);
    path(map,'M-130 52 C-82 10 -42 100 0 48 S87 8 136 54','#7eb6b1',5,'4 8');
    var houses=[];[-105,-35,35,105].forEach(function(px,i){
      var h=g(map); path(h,'M-15 0 L0 -18 L15 0 M-11 0 V22 H11 V0 M-3 22 V8 H4 V22','#7e9f7c',3); at(h,px,42); houses.push(h);
    });
    var approx=chip(sv,380,418,'عدد تقریبی','#fff4d6','#805900',17);
    var source=chip(sv,380,466,'منبع اطلاعات را هم بنویس','#e8f5ff','#176b99',16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.1);var p=P(1,.05,.8);pop(map,380,285,p);houses.forEach(function(h,i){op(h,cl(p*4-i*.6));});pop(pin,380+Math.sin(x.clk*1.4)*7,280,p);pop(approx,380,418,P(2,.05,.65));pop(source,380,466,P(2,.35,.65));};
  };

  A.birth_death = function (sv,cx) {
    bg(sv,'#f6fbf6'); var art=storyArt(sv,cx,{x:562,y:16,w:176});
    var left=card(sv,222,285,240,188,'#e9f7ec','#80be8d'),right=card(sv,538,285,240,188,'#f4f6f7','#b5c0c5');
    text(left,0,-62,'تولدها',22,'#267449',900); text(right,0,-62,'مرگ‌ها',22,'#596c76',900);
    var plus=text(left,0,-8,'+',42,'#2f9e44',900),minus=text(right,0,-8,'−',42,'#71808a',900);
    var infant=dot(sv,222,380,12,'#82c8a1'), older=dot(sv,538,380,12,'#aebbc1');
    var arrow=path(sv,'M312 330 C370 290 405 290 448 330','#2f9e44',6,'4 10');
    var rule=card(sv,380,434,452,62,'#fff4d6','#e5c36b');text(rule,0,0,'اگر تولدها از مرگ‌ها بیشتر باشند، جمعیت زیاد می‌شود',17,'#785800',900);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.08);var p=P(1,.04,.8);pop(left,222,285,p);pop(right,538,285,p);pop(plus,222,277,P(2,.05,.6));pop(minus,538,277,P(2,.05,.6));
      pop(infant,222,380,P(2,.12,.6));pop(older,538,380,P(2,.3,.6));op(arrow,P(2,.35,.7));pop(rule,380,434,P(2,.55,.7));
    };
  };

  A.benefits = function (sv,cx) {
    bg(sv,'#fffaf2'); var art=storyArt(sv,cx,{x:560,y:16,w:178});
    var items=[['نیروی کار','#e7f5ff','#3585b6','⚒'],['تلاش و پیشرفت','#eaf7ec','#3c9258','↗'],['دفاع از کشور','#fff0e2','#d98a38','⬟'],['همراهی خانواده','#fff0f4','#ca6686','♡']], cards=[];
    items.forEach(function(it,i){var x=114+i*177,c=card(sv,x,306,154,190,it[1],it[2]);text(c,0,-48,it[3],34,it[2],900,{raw:true});text(c,0,26,it[0],17,C.ink,900);cards.push(c);});
    var note=chip(sv,380,454,'این‌ها دیدگاه‌هایی‌اند که کتاب مطرح می‌کند','#fff','#725e45',15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,1,x,.05);cards.forEach(function(c,i){var p=P(1,.05+i*.16,.6);pop(c,114+i*177,306,p);});pop(note,380,454,P(3,.05,.7));};
  };

  A.history_chart = function (sv,cx) {
    bg(sv,'#f7fafc'); var source=bookArt(sv,cx,'q09',{x:554,y:14,w:184});
    text(sv,368,86,'نمودار کتاب · میلیون نفر',21,C.teal,900);
    var x0=54, base=400, maxH=238, step=76, bw=48;
    [0,20,40,60,80].forEach(function(v){var y=base-(v/85)*maxH;path(sv,'M'+x0+' '+y+' H714','#dbe3e6',1);text(sv,30,y,String(v),12,'#647782',700,{ltr:true});});
    path(sv,'M'+x0+' 150 V'+base+' H714','#748791',2);
    var values=[19,25.5,32.5,49.5,60,70,75,80,85], years=['۱۳۳۵','۱۳۴۵','۱۳۵۵','۱۳۶۵','۱۳۷۵','۱۳۸۵','۱۳۹۰','۱۳۹۵','۱۴۰۰'];
    var cols=['#51a9d7','#54af88','#e7af44','#8d7de1','#e48ea8','#53a89d','#5b9fd4','#c07add','#ee9251'], bars=[];
    for(var i=0;i<values.length;i++){
      var x=x0+18+i*step,h=values[i]/85*maxH;
      var r=K.rr(sv,x,base,48,0,8,cols[i]);
      var v=text(sv,x+24,base-h-15,String(values[i]).replace('.','٫'),13,'#405461',900,{ltr:true});
      var y=text(sv,x+24,base+22,years[i],12,'#52636b',800);
      bars.push({r:r,h:h,y0:base,v:v,yr:y,x:x});
    }
    var foot=chip(sv,380,467,'ستون ۱۴۰۰ آخرین دادهٔ همین نمودار است؛ نه آمار امروز','#fff4d6','#805900',14);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(source,t,P,1,x,.15);var p=P(3,0,2.6);
      bars.forEach(function(b,i){var q=cl(p*9-i*.68),h=b.h*q;b.r.setAttribute('y',(b.y0-h).toFixed(1));b.r.setAttribute('height',h.toFixed(1));op(b.r,q);op(b.v,q);op(b.yr,p);});
      pop(foot,380,467,P(6,.04,.7));
    };
  };

  A.uneven_density = function (sv,cx) {
    bg(sv,'#f5faf8'); var map=bookArt(sv,cx,'q11',{x:564,y:15,w:174});
    var zones=[
      {x:190,y:214,t:'ناحیهٔ ۱ · تهران',s:'پایتخت، اداره‌ها، دانشگاه‌ها و کارخانه‌ها',c:'#d96695',f:'#fff0f5'},
      {x:568,y:214,t:'ناحیهٔ ۲ · کنارهٔ خزر',s:'باران کافی و خاک حاصلخیز',c:'#379c75',f:'#eaf8f1'},
      {x:190,y:367,t:'ناحیه‌های ۳ و ۴ · کوهپایه‌ها',s:'آب‌وهوای معتدل، خاک آبرفتی و معدن',c:'#c88941',f:'#fff5e8'},
      {x:568,y:367,t:'ناحیه‌های داخلی',s:'کم‌بارانی و خاک نامناسب یا شور',c:'#7f9aa6',f:'#f0f5f7'}
    ], cards=[];
    zones.forEach(function(z){var c=card(sv,z.x,z.y,340,112,z.f,z.c);text(c,0,-19,z.t,18,z.c,900);text(c,0,20,z.s,14,C.ink,800);cards.push(c);});
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(map,t,P,2,x,.05);var starts=[3,4,6,5];cards.forEach(function(c,i){var p=P(starts[i],.04,.7);pop(c,zones[i].x,zones[i].y,p);});};
  };

  A.map_cities = function (sv,cx) {
    bg(sv,'#f4f9f6'); var map=bookArt(sv,cx,'q11',{x:560,y:14,w:178});
    var r2=card(sv,208,303,300,132,'#e8f5ff','#71b5d9'), r3=card(sv,550,303,300,132,'#eaf7ec','#7dbd8b');
    text(r2,0,-28,'ناحیهٔ ۲ · کنارهٔ خزر',18,'#176b99',900);text(r2,0,16,'گرگان و ساری',21,C.ink,900);
    text(r3,0,-28,'ناحیهٔ ۳ · کوهپایه‌ها',18,'#287449',900);text(r3,0,16,'تبریز و مشهد',21,C.ink,900);
    var line=path(sv,'M359 303 C388 261 408 261 435 303','#8b82d1',4,'4 9');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(map,t,P,0,x,.15);var p=P(1,.05,.85);pop(r2,208,303,p);pop(r3,550,303,P(2,.05,.8));op(line,P(1,.2,.7));};
  };

  A.home_region = function (sv,cx) {
    bg(sv,'#f8f8fc'); var map=bookArt(sv,cx,'q12',{x:558,y:14,w:180});
    var ring=S(sv,'circle',{cx:381,cy:282,r:49,fill:'rgba(232,87,143,.08)',stroke:'#d84e87','stroke-width':5,'stroke-dasharray':'9 8'});
    var pulse=S(sv,'circle',{cx:381,cy:282,r:14,fill:'#e8599d',stroke:'#fff','stroke-width':4});
    var target=card(sv,380,425,430,72,'#fff','#e6c7d5');text(target,0,0,'محل زندگی خودت را روی نقشه پیدا کن',20,'#a63c6b',900);
    var local=chip(sv,380,474,'پاسخ هر دانش‌آموز متفاوت است','#f7edf3','#8e4668',15);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(map,t,P,0,x,.1);op(ring,P(1,.15,.8));var p=P(1,.25,.8);op(pulse,p);pulse.setAttribute('r',(14+6*Math.sin(x.clk*2.5)*p).toFixed(1));pop(target,380,425,P(2,.05,.8));pop(local,380,474,P(2,.35,.7));};
  };

  A.foothill_growth = function (sv,cx) {
    bg(sv,'#f7fbf5'); var art=storyArt(sv,cx,{x:560,y:15,w:178});
    var valley=card(sv,180,300,200,160,'#fff4e5','#d9b27a'), hills=card(sv,580,300,216,160,'#eaf7ec','#79b58a');
    text(valley,0,-50,'ناحیهٔ مرکزی',18,'#926119',900);text(hills,0,-50,'کوهپایه‌ها',19,'#2b7747',900);
    path(valley,'M-74 34 Q-30 5 10 35 T74 28','#dfa84e',4);
    path(hills,'M-88 25 Q-48 -20 -20 13 Q18 -34 48 12 Q66 -3 88 23','#67a77d',5);
    var water=path(sv,'M283 334 C352 304 406 305 470 335','#4fa7ce',5,'3 9');
    var trees=[];for(var i=0;i<5;i++){var tr=g(sv);path(tr,'M0 12 V-11 M0 -2 Q-12 -9 -13 -18 M0 2 Q12 -8 13 -18','#45885c',3);dot(tr,0,-18,5,'#5ba76d');at(tr,500+i*24,277);trees.push(tr);}
    var factors=[chip(sv,380,409,'آب','#e7f5ff','#176b99',15),chip(sv,276,459,'هوای معتدل','#eaf7ec','#287449',14),chip(sv,485,459,'خاک آبرفتی · معدن','#fff4df','#8b621d',14)];
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,2,x,.08);var p=P(2,.03,.85);pop(valley,180,300,p);pop(hills,580,300,p);op(water,P(3,.05,.9));
      trees.forEach(function(tr,i){var q=P(4,.1+i*.12,.6);op(tr,q);at(tr,500+i*24,277-(1-q)*12);});factors.forEach(function(c,i){op(c,P(3,.35+i*.12,.6));});
    };
  };

  A.migration_push = function (sv,cx) {
    bg(sv,'#fff8f5'); var art=storyArt(sv,cx,{x:560,y:14,w:178});
    var from=card(sv,202,302,246,232,'#fff4e6','#e2ad70');text(from,0,-83,'ناحیهٔ الف',21,'#925d20',900);
    var dest=card(sv,610,302,202,168,'#f4f7f8','#bdc8cc');text(dest,0,-45,'جای دیگر',18,'#647880',900);text(dest,0,3,'مهاجرت',23,'#647880',900);
    var factors=[['کمبود آب','#4ba6c7'],['خشکسالی','#e2a04e'],['کمبود درآمد و شغل','#cd7e55'],['ناامنی','#d36c77']], tags=[];
    factors.forEach(function(f,i){var x=202+(i%2)*92-46,y=255+Math.floor(i/2)*66;var c=chip(sv,x,y,f[0], '#fff',f[1],13);tags.push(c);});
    var flow=path(sv,'M333 389 C398 345 459 345 515 386','#d16b5e',7,'4 11');
    var walkers=[personMark(sv,414,370,.48,'#9b7880'),personMark(sv,451,389,.44,'#8e737c')];
    var note=chip(sv,380,466,'نمونه‌های عامل‌های دورکننده در کتاب','#fff','#88565a',14);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,0,x,.12);var r=P(3,.02,.9);pop(from,202,302,r);pop(dest,610,302,P(3,.2,.8));tags.forEach(function(c,i){pop(c,202+(i%2)*92-46,255+Math.floor(i/2)*66,P(4,.03+i*.1,.55));});op(flow,P(4,.15,.9));walkers.forEach(function(p,i){var q=P(4,.28+i*.15,.55);op(p,q);at(p,414+i*37+q*52,370+i*19,.48);});pop(note,380,466,P(4,.45,.65));};
  };

  A.migration_pull = function (sv,cx) {
    bg(sv,'#f4faf5'); var art=storyArt(sv,cx,{x:560,y:14,w:178});
    var destination=card(sv,552,303,300,255,'#eaf7ef','#78b58a');text(destination,0,-101,'ناحیهٔ ب',21,'#287449',900);
    var factors=[['شغل بیشتر','#e8f5ff','#377fac'],['درآمد بیشتر','#fff4df','#a67821'],['فروشگاه‌های بزرگ','#f1ecff','#7358aa'],['بیمارستان مجهز','#eaf8f0','#347b4c'],['دانشگاه','#fff0f4','#ac5070']], cards=[];
    factors.forEach(function(f,i){var x=552+((i%2)*122)-61,y=250+Math.floor(i/2)*72;var c=card(sv,x,y,112,54,f[1],f[2]);text(c,0,0,f[0],13,f[2],900);cards.push(c);});
    var source=card(sv,160,303,180,140,'#fff4e6','#dfb275');text(source,0,-25,'ناحیهٔ الف',18,'#926119',900);text(source,0,16,'فرصت‌ها مردم را',15,C.ink,800);text(source,0,41,'جذب می‌کنند',15,C.ink,800);
    var arrow=path(sv,'M254 340 C346 284 407 284 464 336','#48a477',7,'4 10');
    var person=personMark(sv,273,343,.54,'#358665');
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,0,x,.1);var r=P(1,.05,.8);pop(source,160,303,r);cards.forEach(function(c,i){var q=P(1,.1+i*.1,.5);pop(c,552+((i%2)*122)-61,250+Math.floor(i/2)*72,q);});op(arrow,P(1,.35,.8));var q=P(2,.05,.9);op(person,q);at(person,lerp(273,466,q),343,.54);};
  };

  A.solutions = function (sv,cx) {
    bg(sv,'#f3faf5'); var art=storyArt(sv,cx,{x:560,y:14,w:178});
    var home=card(sv,380,280,518,210,'#fff7e8','#dfc38c');text(home,0,-68,'ناحیهٔ الف · برنامه برای ماندن مردم',20,'#88621d',900);
    var jobs=card(sv,258,300,180,94,'#e8f5ff','#73b6dc');text(jobs,0,-13,'شغل پایدار',17,'#176b99',900);text(jobs,0,20,'فرصت کار',15,C.ink,800);
    var water=card(sv,502,300,180,94,'#eaf7ef','#77b78b');text(water,0,-13,'آب‌رسانی بهتر',17,'#287449',900);text(water,0,20,'مدیریت درست آب',15,C.ink,800);
    var tree=[];for(var i=0;i<5;i++){var tr=g(sv);path(tr,'M0 8 V-6 M0 -1 Q-8 -7 -10 -14 M0 2 Q8 -6 10 -14','#43895b',2);dot(tr,0,-14,4,'#59ad72');at(tr,273+i*28,420);tree.push(tr);}
    var note=chip(sv,380,454,'دو پیشنهاد نمونه؛ راهکارهای دیگر هم ممکن‌اند','#fff','#596b65',14);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,0,x,.08);pop(home,380,280,P(2,.05,.8));pop(jobs,258,300,P(3,.05,.7));pop(water,502,300,P(4,.05,.7));var r=P(4,.15,1);tree.forEach(function(tr,i){var q=cl(r*5-i*.5);op(tr,q);at(tr,273+i*28,420-(1-q)*12);});pop(note,380,454,P(4,.55,.65));};
  };

  A.family_interview = function (sv,cx) {
    bg(sv,'#fff8f3'); var art=storyArt(sv,cx,{x:560,y:14,w:178});
    var steps=[['بپرس',140,'#4a91ad'],['با دقت گوش کن',380,'#4b9a69'],['یادداشت کن',620,'#cf8a46']], cards=[];
    steps.forEach(function(it,i){var c=card(sv,it[1],300,182,132,['#e9f5fa','#edf8ef','#fff3e5'][i],it[2]);text(c,0,-32,['؟','♡','✎'][i],29,it[2],900,{raw:true});text(c,0,25,it[0],16,C.ink,900);cards.push(c);});
    var line1=path(sv,'M236 300 H282 M478 300 H524','#92b4b5',4,'3 8');
    var quote=card(sv,380,432,432,76,'#fff','#e7d2bf');text(quote,0,-15,'پاسخ واقعی خانواده',20,'#7c5d4a',900);text(quote,0,18,'هر خانواده داستان خودش را دارد',16,C.ink,800);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,0,x,.12);var p=P(2,.03,.8);cards.forEach(function(c,i){pop(c,steps[i][1],300,cl(p*3-i*.65));});op(line1,p);pop(quote,380,432,P(3,.05,.75));};
  };

  A.answer_deck = function (sv,cx) {
    bg(sv,'#f7f9ff');
    var items=cx.scene.beats.filter(function(b){return typeof b.s==='string';}).map(function(b){return b.s;});
    var title=text(sv,380,70,'پاسخ‌های کوتاه برای مرور و نوشتن',25,C.teal,900);
    var pageLabel=text(sv,687,113,'',14,'#52656e',800);
    var cards=[], lines=[];
    for(var i=0;i<4;i++){
      var x=205+(i%2)*350, y=230+Math.floor(i/2)*144;
      var c=card(sv,x,y,322,122,'#fff',['#72b6d4','#7fbd8c','#e1b255','#b399de'][i]);
      var n=text(c,-137,-42,'',13,['#24698c','#2c7b48','#8c641e','#67499d'][i],900,{anchor:'start'});
      var t1=text(c,0,-12,'',14,C.ink,800),t2=text(c,0,14,'',14,C.ink,800),t3=text(c,0,39,'',14,C.ink,800),t4=text(c,0,63,'',14,C.ink,800);
      cards.push(c);lines.push([n,t1,t2,t3,t4]);
    }
    var progress=K.rr(sv,86,478,588,6,3,'#dce5ed'), fill=K.rr(sv,86,478,0,6,3,C.teal);
    function wrap(s,max){var words=String(s).split(/\s+/),out=[],line='';words.forEach(function(w){var next=line?line+' '+w:w;if(next.length>max&&line){out.push(line);line=w;}else line=next;});if(line)out.push(line);return out.slice(0,4);}
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);
      var active=Math.max(0,Math.min(items.length-1,(x.k||0)-1)),page=Math.floor(active/4),start=page*4;
      pageLabel.textContent='بخش '+K.fa(page+1)+' از '+K.fa(Math.ceil(items.length/4));
      for(var j=0;j<4;j++){
        var idx=start+j,c=cards[j],ls=lines[j],valid=idx<items.length;
        op(c,valid?1:0);op(ls[0],valid?1:0);
        if(!valid){ls.slice(1).forEach(function(q){op(q,0);});continue;}
        var row=wrap(items[idx],27);ls[0].textContent=K.fa('پاسخ '+(idx+1));
        for(var k=0;k<4;k++){ls[k+1].textContent=row[k]||'';op(ls[k+1],row[k]?1:0);}
        c.querySelector('rect').setAttribute('stroke',idx===active?'#f08c00':['#72b6d4','#7fbd8c','#e1b255','#b399de'][j]);
        c.querySelector('rect').setAttribute('stroke-width',idx===active?'4':'2');
      }
      fill.setAttribute('width',(588*(active+1)/items.length).toFixed(1));
      op(title,1);
    };
  };

  A.recap = function (sv,cx) {
    bg(sv,'#eff8f3'); var art=storyArt(sv,cx,{x:560,y:14,w:178});
    var items=[['جمعیت تغییر می‌کند','#eaf7ef','#3d9162','↗'],['نواحی یکسان نیستند','#eaf5ff','#3984b4','⌖'],['مهاجرت دلیل دارد','#fff2e5','#c27e39','⇄']], cards=[];
    items.forEach(function(it,i){var c=card(sv,154+i*226,308,192,174,it[1],it[2]);text(c,0,-38,it[3],36,it[2],900,{raw:true});text(c,0,26,it[0],17,C.ink,900);cards.push(c);});
    var trail=path(sv,'M246 308 H300 M472 308 H526','#8eb0ad',4,'4 9');
    var finish=chip(sv,380,454,'خسته نباشی!','#fff4d6','#805900',17), burst=K.burst(sv,16);
        var __dust = dust(sv, 14, 40, 100, 690, 340, '#fff3d0');
    var life = function (t) { __dust(t, .2); };
return function(t,P,x){
      life(x && x.clk != null ? x.clk : t);shrink(art,t,P,0,x,.04);cards.forEach(function(c,i){var p=P(i,.04,.7);pop(c,154+i*226,308,p);});op(trail,P(2,.05,.8));var q=P(3,.05,.7);pop(finish,380,454,q);burst.set(380,290,cl(P(4,.05,.8)));};
  };

  return A;
});
