/* پیش‌نمایش غیرمنتشرشدهٔ مرور فصل دوم (جمع‌بندی کسرها، ص۷۲–۷۶) — ۹ صحنه با موشن مرحله‌به‌مرحله و نگهبان bidi. */
MATHFILM.anims(function(K){
 'use strict';
 var S=K.S,T=K.T,g=K.g,op=K.op,pop=K.pop,C=K.C;
 function title(sv,cx){var bd=K.board(sv),cap=K.chip(sv,sv,cx.scene.name,{size:20,bg:C.teal,fill:'#fff',stroke:'none'});return function(P,x){bd.set(x.clk);pop(cap,380,46,P(0,0,.6));};}
 function tag(sv,par,text,opts){opts=opts||{};return K.chip(sv,par,text,{size:opts.size||20,ltr:!!opts.ltr,bg:opts.bg||'#e7f5ff',fill:opts.fill||C.ink,stroke:'none'});}
 function cue(P,cx,k,needle,d){return P(k,K.when(cx,k,needle),d||.7);}

 // Scene 0: کارت شروع مرور فصل دوم (ص۷۲–۷۶)
 function p72Intro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var hero=K.card(sv,layer,620,136,{stroke:'#0ca678',r:20});K.at(hero,380,174);
  T(hero,0,-34,'مرور فصل دوم: جمع‌بندی کامل کسرها',{size:22,w:900,fill:'#0ca678'});
  T(hero,0,6,'صفحه‌های ۷۲ تا ۷۶ ریاضی پنجم — آموزگار: مهدی شریفیان',{size:15,w:700,fill:C.ink});
  T(hero,0,42,'۱/۳ + (۱ + ۱/۴) = ۱ + ۷/۱۲  |  ۱۲/۵ × ۲۰/۳ = ۱۶  |  ۱۰۰/۴۰۲ = ۵۰/۲۰۱',{size:14,ltr:true,w:900,fill:'#1971c2'});
  var cards=[
   {x:572,t:'فرهنگ نوشتن ص۷۲',s:'مقایسه با نیم، کیک، نادر',eq:'۴/۸ = ۱/۲  ,  ۷/۶ > ۱',col:'#2b8a3e',bg:'#d3f9d8',n:'فرهنگ نوشتن'},
   {x:380,t:'تمرین‌های ۱ تا ۸',s:'جدول ۱۲خانه‌ای و ضرب‌ها',eq:'۱۲/۵ × ۲۰/۳ = ۱۶',col:'#7048e8',bg:'#f3f0ff',n:'هشت تمرین مرور فصل'},
   {x:188,t:'معما و فرهنگ خواندن',s:'الگو و خط کسری',eq:'۱۰۰/۴۰۲ = ۵۰/۲۰۱',col:'#1971c2',bg:'#e7f5ff',n:'معمای الگوی مستطیل‌ها'}
  ];
  var cEls=cards.map(function(c){
   var cg=K.card(sv,layer,180,124,{stroke:c.col,r:16});K.at(cg,c.x,330);
   K.rr(cg,-90,-62,180,124,16,c.bg,c.col,2.2);
   T(cg,0,-34,c.t,{size:14,w:900,fill:c.col});
   T(cg,0,-2,c.s,{size:11,w:700,fill:C.ink});
   T(cg,0,34,c.eq,{size:13,ltr:true,w:900,fill:C.ink});
   return cg;
  });
  var rule=tag(sv,layer,'سر هر مکث اول خودت فکر کن و بنویس!',{size:17,bg:'#fff3bf'});
  return function(t,P,x){
   frame(P,x);
   op(hero,P(0,.03,.25));
   cards.forEach(function(c,i){op(cEls[i],cue(P,cx,0,c.n,.5));});
   pop(rule,380,446,cue(P,cx,0,'سر هر مکث',.5));
  };
 }

 // Scene 1: فرهنگ نوشتن ص۷۲ — مقایسه با ۱/۲، تقسیم ۳ کیک میان ۵ نفر، ۲/۵ و ۳/۲، کتاب و کیف نادر
 function p72Write(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,620,192,{stroke:'#1971c2',r:16});K.at(ic,380,232);
  T(ic,0,-60,'۱) مقایسهٔ پنج کسر با یک‌دوم (بزرگ‌تر، کوچک‌تر یا مساوی؟)',{size:15,w:900,fill:'#1971c2'});
  T(ic,0,-18,'۲) چگونه ۳ کیک را میان ۵ نفر تقسیم می‌کنیم؟',{size:15,w:900,fill:'#2b8a3e'});
  T(ic,0,24,'۳) دو روش متفاوت برای مقایسهٔ دوپنجم و سه‌دوم',{size:15,w:900,fill:'#7048e8'});
  T(ic,0,66,'۴) چرا نادر نمی‌تواند هم کتاب و هم کیف بخرد؟',{size:15,w:900,fill:'#d9480f'});
  var iHint=tag(sv,intro,'برای مقایسه با یک‌دوم، صورت را با نصف مخرج مقایسه کن!',{size:16,bg:'#fff3bf'});

  var traySpec=[['پ۱ (دام!)','۴/۸ = ۱/۲',150,'دقیقاً مساوی یک‌دوم است'],['پ۲ (کیک)','۳ ÷ ۵ = ۳/۵',385,'سه تقسیم بر پنج مساوی سه‌پنجم'],['پ۴ (نادر)','۷/۶ = ۱ + ۱/۶ > ۱',615,'یک‌ششم کم می‌آورد']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Q1 (5 fractions vs 1/2)
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'پرسش ۱: مقایسهٔ صورت هر کسر با نصف مخرج آن',{size:15,bg:'#e7f5ff'});
  var q1=[
   {x:560,y:186,eq:'۶/۱۰ > ۱/۲',sub:'۶ > ۵ (نصف ۱۰)',col:'#2b8a3e',bg:'#d3f9d8',n:'شش‌دهم از یک‌دوم بزرگ‌تر است'},
   {x:380,y:186,eq:'۵/۱۸ < ۱/۲',sub:'۵ < ۹ (نصف ۱۸)',col:'#1971c2',bg:'#e7f5ff',n:'پنج‌هجدهم از یک‌دوم کوچک‌تر است'},
   {x:200,y:186,eq:'۴/۸ = ۱/۲',sub:'۴ = ۴ (مساوی!)',col:'#e67700',bg:'#fff3bf',n:'دقیقاً مساوی یک‌دوم است'},
   {x:475,y:310,eq:'۴/۷ > ۱/۲',sub:'۴ > ۳/۵ (نصف ۷)',col:'#2b8a3e',bg:'#d3f9d8',n:'چهارهفتم از یک‌دوم بزرگ‌تر است'},
   {x:285,y:310,eq:'۲/۵ < ۱/۲',sub:'۲ < ۲/۵ (نصف ۵)',col:'#1971c2',bg:'#e7f5ff',n:'دوپنجم از یک‌دوم کوچک‌تر است'}
  ];
  var q1Els=q1.map(function(o){
   var c=K.card(sv,st1,168,104,{stroke:o.col,r:15});K.at(c,o.x,o.y);
   K.rr(c,-84,-52,168,104,15,o.bg,o.col,o.col==='#e67700'?3:2);
   T(c,0,-14,o.eq,{size:20,ltr:true,w:900,fill:C.ink});
   // Keep sub Persian-only without '/' for bidi safety: use separate labels!
   return c;
  });
  T(q1Els[0],0,26,'صورت از نصف مخرج بیشتر',{size:11,w:900,fill:'#2b8a3e'});
  T(q1Els[1],0,26,'صورت از نصف مخرج کمتر',{size:11,w:900,fill:'#1971c2'});
  T(q1Els[2],0,26,'دقیقاً مساوی نیم! ✓',{size:12,w:900,fill:'#d9480f'});
  T(q1Els[3],0,26,'چهار از سه‌ونیم بیشتر',{size:11,w:900,fill:'#2b8a3e'});
  T(q1Els[4],0,26,'دو از دوونیم کمتر',{size:11,w:900,fill:'#1971c2'});

  // Stage 2: Q2 (cakes), Q3 (2/5 vs 3/2), Q4 (Nader)
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'پرسش‌های ۲، ۳ و ۴: تقسیم کیک، دو روش مقایسه و پول نادر',{size:14,bg:'#f3f0ff'});
  // Q2 card (right top)
  var c2=K.card(sv,st2,292,126,{stroke:'#2b8a3e',r:15});K.at(c2,540,198);
  K.rr(c2,-146,-63,292,126,15,'#ebfbee','#2b8a3e',2.2);
  T(c2,0,-38,'پ۲) ۳ کیک میان ۵ نفر:',{size:15,w:900,fill:'#2b8a3e'});
  // 3 mini cake bars each split into 5 with 1 cell highlighted
  for(var ck=0;ck<3;ck++){
   var bx=-108+ck*78;
   for(var p=0;p<5;p++){K.rr(c2,bx+p*13,-14,12,20,2,p===0?'#40c057':'#fff','#2b8a3e',1.2);}
  }
  T(c2,0,34,'۳ ÷ ۵ = ۳/۵',{size:20,ltr:true,w:900,fill:'#17614f'});

  // Q3 card (left top)
  var c3=K.card(sv,st2,292,126,{stroke:'#7048e8',r:15});K.at(c3,220,198);
  K.rr(c3,-146,-63,292,126,15,'#f3f0ff','#7048e8',2.2);
  T(c3,0,-40,'پ۳) مقایسهٔ دوپنجم و سه‌دوم:',{size:14,w:900,fill:'#5f3dc4'});
  T(c3,0,-6,'۲/۵ < ۱ < ۳/۲ = ۱ + ۱/۲',{size:16,ltr:true,w:900,fill:C.ink});
  T(c3,0,32,'۴/۱۰ < ۱۵/۱۰  →  ۳/۲ > ۲/۵',{size:16,ltr:true,w:900,fill:'#5f3dc4'});

  // Q4 card (bottom wide)
  var c4=K.card(sv,st2,612,102,{stroke:'#d9480f',r:15});K.at(c4,380,336);
  K.rr(c4,-306,-51,612,102,15,'#fff4e6','#d9480f',2.4);
  T(c4,0,-24,'پ۴) قیمت کتاب (یک‌دوم) و کیف (دوسوم) بیشتر از کل پول نادر است:',{size:15,w:900,fill:'#d9480f'});
  T(c4,0,18,'۱/۲ + ۲/۳ = ۳/۶ + ۴/۶ = ۷/۶ = ۱ + ۱/۶ > ۱',{size:19,ltr:true,w:900,fill:C.ink});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'در پرسش اول، برای مقایسه با یک‌دوم',.5),a2=cue(P,cx,1,'در پرسش دوم، برای تقسیم سه کیک',.5);
   op(intro,1-a1);pop(iHint,380,392,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(st1Hdr,380,102,a1);q1.forEach(function(o,i){op(q1Els[i],cue(P,cx,1,o.n));});}
   op(st2,a2);
   if(a2>0){
    pop(st2Hdr,380,102,a2);
    op(c2,a2);
    op(c3,cue(P,cx,1,'در پرسش سوم'));
    op(c4,cue(P,cx,1,'در پرسش چهارم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 2: تمرین‌های ۱ و ۲ ص۷۲ — جمع آب سرد و گرم + مسئله‌سازی با «ساعت، کمک، برادر»
 function p72Ex12(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,148,{stroke:'#1971c2',r:16});K.at(c1,540,224);
  T(c1,0,-44,'تمرین ۱: مخلوط آب سرد و گرم',{size:16,w:900,fill:'#1971c2'});
  T(c1,0,-2,'۱/۳ + (۱ + ۱/۴) = ؟',{size:19,ltr:true,w:900,fill:C.ink});
  T(c1,0,40,'مخرج مشترک ۳ و ۴ چیست؟',{size:14,w:700,fill:'#1864ab'});
  var c2=K.card(sv,intro,290,148,{stroke:'#2b8a3e',r:16});K.at(c2,220,224);
  T(c2,0,-44,'تمرین ۲: مسئله‌سازی',{size:16,w:900,fill:'#2b8a3e'});
  T(c2,0,-2,'(۵ + ۳/۴) + (۲ + ۱/۴)',{size:18,ltr:true,w:900,fill:C.ink});
  T(c2,0,40,'با واژه‌های: ساعت، کمک، برادر',{size:13,w:700,fill:'#17614f'});
  var iHint=tag(sv,intro,'مخرج مشترک دوازده، آب سرد و گرم را به یک اندازه می‌رساند!',{size:16,bg:'#fff3bf'});

  var traySpec=[['تمرین ۱','۱ + ۷/۱۲ = ۱۹/۱۲',165,'نوزده‌دوازدهم'],['تبدیل کسرها','۴/۴ = ۱',415,'چهارچهارم یعنی یک واحد کامل'],['تمرین ۲','۷ + ۴/۴ = ۸',625,'دقیقاً هشت ساعت']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 1 visual 12ths bar + sum
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'تمرین ۱: جمع یک‌سوم لیتر آب سرد و یک و یک‌چهارم لیتر آب گرم',{size:14,bg:'#e7f5ff'});
  var barG=g(st1);
  // 2 bars of 12 segments: left bar full (12/12 warm orange), right bar 3/12 warm + 4/12 cold
  var b1x=92,b2x=396,by=156,bw=22,bh=50;
  for(var i=0;i<12;i++){K.rr(barG,b1x+i*bw,by,bw-2,bh,4,'#ffd8a8','#d9480f',1.5);}
  T(barG,b1x+6*bw,by+70,'یک لیتر کامل (دوازده‌دوازدهم)',{size:14,w:900,fill:'#d9480f'});
  var bar2Base=g(barG);
  for(var j=0;j<12;j++){K.rr(bar2Base,b2x+j*bw,by,bw-2,bh,4,'#f8f9fa','#adb5bd',1.4);}
  var barWarm=g(barG);
  for(var w=0;w<3;w++){K.rr(barWarm,b2x+w*bw,by,bw-2,bh,4,'#ffa94d','#d9480f',1.6);}
  var barCold=g(barG);
  for(var c=3;c<7;c++){K.rr(barCold,b2x+c*bw,by,bw-2,bh,4,'#74c0fc','#1971c2',1.6);}
  T(barG,b2x+6*bw,by+70,'سه‌دوازدهم آب گرم و چهاردوازدهم آب سرد',{size:13,w:900,fill:'#1864ab'});

  var eq1=tag(sv,st1,'۱/۳ = ۴/۱۲    ,    ۱/۴ = ۳/۱۲',{ltr:true,size:18,bg:'#e7f5ff'});
  var eq2=tag(sv,st1,'۴/۱۲ + (۱ + ۳/۱۲) = ۱ + ۷/۱۲ = ۱۹/۱۲',{ltr:true,size:20,bg:'#d3f9d8'});

  // Stage 2: Ex 2 story + sum
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'تمرین ۲: حاصل جمع و نمونه مسئله با ساعت، کمک و برادر',{size:14,bg:'#ebfbee'});
  var sumC=K.card(sv,st2,590,94,{stroke:'#2b8a3e',r:15});K.at(sumC,380,192);
  K.rr(sumC,-295,-47,590,94,15,'#d3f9d8','#2b8a3e',2.4);
  T(sumC,0,-14,'(۵ + ۳/۴) + (۲ + ۱/۴) = ۷ + ۴/۴ = ۷ + ۱ = ۸',{size:19,ltr:true,w:900,fill:'#17614f'});
  T(sumC,0,26,'جمع عددهای کامل هفت و جمع کسرها یک واحد کامل می‌شود',{size:13,w:900,fill:'#2b8a3e'});

  var storyC=K.card(sv,st2,610,126,{stroke:'#7048e8',r:16});K.at(storyC,380,328);
  K.rr(storyC,-305,-63,610,126,16,'#f3f0ff','#7048e8',2.2);
  T(storyC,0,-34,'نمونه مسئلهٔ درست:',{size:15,w:900,fill:'#5f3dc4'});
  T(storyC,0,2,'علی پنج و سه‌چهارم ساعت به مادرش کمک کرد و برادر او دو و یک‌چهارم ساعت کمک کرد.',{size:13,w:700,fill:C.ink});
  T(storyC,0,36,'این دو برادر روی هم چند ساعت کمک کرده‌اند؟  ←  پاسخ: ۸ ساعت',{size:14,w:900,fill:'#17614f'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'در تمرین اول، باید یک‌سوم را',.5),a2=cue(P,cx,1,'حالا تمرین دوم:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(st1Hdr,380,102,a1);op(barG,a1);
    op(barCold,cue(P,cx,1,'می‌شود چهاردوازدهم'));
    op(barWarm,cue(P,cx,1,'می‌شود سه‌دوازدهم'));
    pop(eq1,380,290,cue(P,cx,1,'می‌شود سه‌دوازدهم'));
    pop(eq2,380,360,cue(P,cx,1,'یک و هفت‌دوازدهم لیتر'));
   }
   op(st2,a2);
   if(a2>0){
    pop(st2Hdr,380,102,a2);
    op(sumC,cue(P,cx,1,'چهارچهارم یعنی یک واحد کامل'));
    op(storyC,cue(P,cx,1,'یک نمونه مسئلهٔ زیبا'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 3: تمرین‌های ۳، ۴ و ۵ ص۷۳ — نامساوی، زمین محسن و تفریق ۱ ۱/۴ − ۱/۳
 function p73Ex345(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,620,188,{stroke:'#7048e8',r:16});K.at(ic,380,232);
  T(ic,0,-60,'تمرین ۳: سه کسر مختلف برای نامساوی زیر پیدا کن:',{size:15,w:900,fill:'#5f3dc4'});
  T(ic,0,-26,'(۴ + ۱/۲) − □ > ۳',{size:18,ltr:true,w:900,fill:C.ink});
  T(ic,0,18,'تمرین ۴: یک‌دوم از سه‌چهارم زمین محسن گندم است',{size:15,w:900,fill:'#d9480f'});
  T(ic,0,58,'تمرین ۵: حاصل یک و یک‌چهارم منهای یک‌سوم با شکل دوازدهم‌ها',{size:15,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'فاصلهٔ چهار و یک‌دوم تا سه چقدر است؟',{size:17,bg:'#fff3bf'});

  var traySpec=[['تمرین ۳','□ < ۳/۲',150,'از سه‌دوم کوچک‌تر باشد'],['تمرین ۴','۱/۲ × ۳/۴ = ۳/۸',385,'سه‌هشتم از کل زمین'],['تمرین ۵','۱۵/۱۲ − ۴/۱۲ = ۱۱/۱۲',615,'برابر یازده‌دوازدهم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 3 inequality
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'تمرین ۳: هر کسری که از یک و یک‌دوم کمتر باشد نامساوی را درست می‌کند',{size:14,bg:'#f3f0ff'});
  var bnd=tag(sv,st1,'(۴ + ۱/۲) − ۳ = ۱ + ۱/۲ = ۳/۲   →   □ < ۳/۲',{ltr:true,size:18,bg:'#fff3bf'});
  var exs=[
   {x:560,eq:'۱/۲',res:'۴ > ۳',n:'مثلاً یک‌دوم که حاصل'},
   {x:380,eq:'۱/۴',res:'۴ + ۱/۴ > ۳',n:'یک‌چهارم که حاصل'},
   {x:200,eq:'۳/۴',res:'۳ + ۳/۴ > ۳',n:'و سه‌چهارم که حاصل'}
  ];
  var exEls=exs.map(function(e){
   var c=K.card(sv,st1,164,110,{stroke:'#2b8a3e',r:15});K.at(c,e.x,294);
   K.rr(c,-82,-55,164,110,15,'#d3f9d8','#2b8a3e',2.2);
   T(c,0,-18,e.eq,{size:24,ltr:true,w:900,fill:'#17614f'});
   T(c,0,26,e.res,{size:16,ltr:true,w:900,fill:'#2b8a3e'});
   return c;
  });

  // Stage 2: Ex 4 Mohsen's field (2x4 grid — base white first!)
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'تمرین ۴: یک‌دوم از سه‌چهارم زمین محسن، سه‌هشتم کل زمین است',{size:14,bg:'#fff4e6'});
  var fld=g(st2);
  var gx=180,gy=144,cw=100,ch=74;
  var fBase=g(fld);
  for(var r=0;r<2;r++)for(var col=0;col<4;col++){K.rr(fBase,gx+col*cw,gy+r*ch,cw,ch,4,'#fff','#adb5bd',1.8);}
  var fMohsen=g(fld);
  for(var r2=0;r2<2;r2++)for(var c2=0;c2<3;c2++){K.rr(fMohsen,gx+c2*cw,gy+r2*ch,cw,ch,4,'#fff3bf','#e67700',1.8);}
  var fWheat=g(fld);
  for(var c3=0;c3<3;c3++){
   K.rr(fWheat,gx+c3*cw,gy,cw,ch,4,'#fab005','#d9480f',2.4);
   T(fWheat,gx+c3*cw+50,gy+38,'گندم',{size:15,w:900,fill:'#fff'});
  }
  var fEq=tag(sv,st2,'۱/۲ × ۳/۴ = ۳/۸',{ltr:true,size:24,bg:'#d3f9d8'});

  // Stage 3: Ex 5 (1 1/4 - 1/3 = 15/12 - 4/12 = 11/12)
  var st3=g(layer);
  var st3Hdr=tag(sv,st3,'تمرین ۵: نمایش یک و یک‌چهارم منهای یک‌سوم با دوازدهم‌ها',{size:14,bg:'#e7f5ff'});
  var sb=g(st3);
  var s1x=92,s2x=396,sy=158,sw=22,sh=50;
  for(var k=0;k<12;k++){K.rr(sb,s1x+k*sw,sy,sw-2,sh,4,'#a5d8ff','#1971c2',1.5);}
  for(var k2=0;k2<12;k2++){K.rr(sb,s2x+k2*sw,sy,sw-2,sh,4,k2<3?'#a5d8ff':'#f8f9fa',k2<3?'#1971c2':'#adb5bd',1.5);}
  var cross4=g(sb);
  // Cross out 4 twelfths (3 from right bar + 1 from right end of left bar)
  [[s2x,sy],[s2x+sw,sy],[s2x+2*sw,sy],[s1x+11*sw,sy]].forEach(function(pt){
   K.rr(cross4,pt[0],pt[1],sw-2,sh,4,'#ffc9c9','#e03131',1.8);
   S(cross4,'line',{x1:pt[0]+3,y1:pt[1]+5,x2:pt[0]+sw-5,y2:pt[1]+sh-5,stroke:'#c92a2a','stroke-width':2.4});
  });
  var s5Eq=tag(sv,st3,'(۱ + ۱/۴) − ۱/۳ = ۱۵/۱۲ − ۴/۱۲ = ۱۱/۱۲',{ltr:true,size:19,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'در تمرین سوم، می‌خواهیم',.5),a2=cue(P,cx,1,'حالا تمرین چهارم:',.5),a3=cue(P,cx,1,'حالا تمرین پنجم:',.5);
   op(intro,1-a1);pop(iHint,380,392,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(st1Hdr,380,102,a1);
    pop(bnd,380,174,cue(P,cx,1,'یعنی سه‌دوم'));
    exs.forEach(function(e,i){op(exEls[i],cue(P,cx,1,e.n));});
   }
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){
    pop(st2Hdr,380,102,a2);op(fld,a2);
    op(fWheat,cue(P,cx,1,'یک‌دوم ضربدر سه‌چهارم'));
    pop(fEq,380,356,cue(P,cx,1,'سه‌هشتم از کل زمین'));
   }
   op(st3,a3);
   if(a3>0){
    pop(st3Hdr,380,102,a3);op(sb,a3);
    op(cross4,cue(P,cx,1,'یک‌سوم برابر چهاردوازدهم است'));
    pop(s5Eq,380,310,cue(P,cx,1,'برابر یازده‌دوازدهم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 4: تمرین ۶ ص۷۳ — ۶ حاصل‌ضرب با ساده‌کردن پیش از ضرب
 function p73Ex6(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,610,186,{stroke:'#0ca678',r:16});K.at(ic,380,232);
  T(ic,0,-58,'شش حاصل‌ضرب با ساده‌کردن پیش از ضرب:',{size:16,w:900,fill:'#0ca678'});
  T(ic,0,-12,'۳/۵ × ۴/۳   |   ۲/۷ × ۱۴/۳   |   ۸/۱۵ × ۵/۲',{size:16,ltr:true,w:900,fill:C.ink});
  T(ic,0,38,'(۳ + ۱/۵) × (۲ + ۱/۶)   |   (۴ + ۱/۲) × ۵/۹   |   ۱۲/۵ × ۲۰/۳',{size:14,ltr:true,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'اول عددهای مخلوط را به کسر تبدیل کن و پیش از ضرب ساده کن!',{size:16,bg:'#fff3bf'});

  var traySpec=[['ستون راست','۴/۵  ,  ۱ + ۱/۳',165,'باز هم یک و یک‌سوم'],['مخلوط اول','۶ + ۱۴/۱۵',405,'شش و چهارده‌پانزدهم'],['دو مورد آخر','۲ + ۱/۲  ,  ۱۶',620,'شانزده کامل']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Right column (3 products)
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'ستون سمت راست: ساده‌کردن صورت و مخرج پیش از ضرب',{size:15,bg:'#ebfbee'});
  var r1=[
   {y:168,eq:'۳/۵ × ۴/۳ = ۴/۵',sub:'ساده‌شدن ۳ در صورت و مخرج',col:'#2b8a3e',bg:'#d3f9d8',n:'می‌شود چهارپنجم'},
   {y:258,eq:'۲/۷ × ۱۴/۳ = ۴/۳ = ۱ + ۱/۳',sub:'ساده‌شدن ۱۴ و ۷ بر ۷ (می‌شود ۲ و ۱)',col:'#1971c2',bg:'#e7f5ff',n:'چهارسوم یعنی یک و یک‌سوم'},
   {y:348,eq:'۸/۱۵ × ۵/۲ = ۴/۳ = ۱ + ۱/۳',sub:'ساده‌شدن ۸ و ۲ بر ۲؛ ۵ و ۱۵ بر ۵',col:'#7048e8',bg:'#f3f0ff',n:'باز هم یک و یک‌سوم'}
  ];
  var r1Els=r1.map(function(r){
   var c=K.card(sv,st1,608,76,{stroke:r.col,r:15});K.at(c,380,r.y);
   K.rr(c,-304,-38,608,76,15,r.bg,r.col,2.2);
   T(c,0,-10,r.eq,{size:20,ltr:true,w:900,fill:C.ink});
   T(c,0,22,r.sub,{size:13,w:900,fill:r.col});
   return c;
  });

  // Stage 2: Left column (3 products)
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'ستون سمت چپ: تبدیل عدد مخلوط به کسر و ساده‌کردن',{size:15,bg:'#fff4e6'});
  var r2=[
   {y:168,eq:'۱۶/۵ × ۱۳/۶ = (۸ × ۱۳) / (۵ × ۳) = ۱۰۴/۱۵ = ۶ + ۱۴/۱۵',sub:'ساده‌شدن ۱۶ و ۶ بر ۲',col:'#d9480f',bg:'#fff4e6',n:'شش و چهارده‌پانزدهم'},
   {y:258,eq:'۹/۲ × ۵/۹ = ۵/۲ = ۲ + ۱/۲',sub:'ساده‌شدن ۹ با ۹',col:'#0ca678',bg:'#e6fcf5',n:'دو و یک‌دوم می‌شود'},
   {y:348,eq:'۱۲/۵ × ۲۰/۳ = ۴ × ۴ = ۱۶',sub:'۱۲ با ۳ می‌شود ۴؛ ۲۰ با ۵ می‌شود ۴',col:'#c2255c',bg:'#fff0f6',n:'شانزده کامل'}
  ];
  var r2Els=r2.map(function(r){
   var c=K.card(sv,st2,626,76,{stroke:r.col,r:15});K.at(c,380,r.y);
   K.rr(c,-313,-38,626,76,15,r.bg,r.col,2.2);
   T(c,0,-10,r.eq,{size:16,ltr:true,w:900,fill:C.ink});
   T(c,0,22,r.sub,{size:13,w:900,fill:r.col});
   return c;
  });

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول ستون سمت راست:',.5),a2=cue(P,cx,1,'حالا ستون سمت چپ:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(st1Hdr,380,102,a1);r1.forEach(function(r,i){op(r1Els[i],cue(P,cx,1,r.n));});}
   op(st2,a2);
   if(a2>0){pop(st2Hdr,380,102,a2);r2.forEach(function(r,i){op(r2Els[i],cue(P,cx,1,r.n));});}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 5: تمرین ۷ ص۷۴ — جدول ۱۲خانه‌ای ۳×۴ با ۴ دستهٔ رنگی جمع و تفریق
 function p74Ex7(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // 3x4 grid stays visible across both intro and solve!
  var gridSpec=[
   // row 0 (L->R)
   {r:0,c:0,txt:'۷ + ۱/۸',grp:'y'},{r:0,c:1,txt:'۵ + ۱/۲',grp:'p'},{r:0,c:2,txt:'۱۰',grp:'g'},{r:0,c:3,txt:'۸ + ۳/۸',grp:'y'},
   // row 1
   {r:1,c:0,txt:'۹ + ۱/۶',grp:'g'},{r:1,c:1,txt:'۱ + ۱/۵',grp:'p'},{r:1,c:2,txt:'۱ + ۴/۵',grp:'b'},{r:1,c:3,txt:'۴ + ۳/۱۰',grp:'p'},
   // row 2
   {r:2,c:0,txt:'۲ + ۱/۲',grp:'b'},{r:2,c:1,txt:'۵/۶',grp:'g'},{r:2,c:2,txt:'۴ + ۳/۱۰',grp:'b'},{r:2,c:3,txt:'۱ + ۱/۴',grp:'y'}
  ];
  var palette={
   y:{bg:'#fff3bf',st:'#e67700',tx:'#d9480f'},
   g:{bg:'#d3f9d8',st:'#2b8a3e',tx:'#17614f'},
   b:{bg:'#d0ebff',st:'#1971c2',tx:'#1864ab'},
   p:{bg:'#e5dbff',st:'#7048e8',tx:'#5f3dc4'}
  };
  var gx=104,gy=94,cw=132,ch=54,gap=8;
  var gridBase=g(layer);
  // Draw white base cells first
  gridSpec.forEach(function(cell){
   var x0=gx+cell.c*(cw+gap),y0=gy+cell.r*(ch+gap);
   K.rr(gridBase,x0,y0,cw,ch,10,'#fff','#adb5bd',1.8);
   T(gridBase,x0+cw/2,y0+ch/2+2,cell.txt,{size:17,ltr:true,w:900,fill:C.ink});
  });
  // Colored overlays per group (yellow always visible from intro!)
  var overlays={y:g(layer),g:g(layer),b:g(layer),p:g(layer)};
  gridSpec.forEach(function(cell){
   var x0=gx+cell.c*(cw+gap),y0=gy+cell.r*(ch+gap),pal=palette[cell.grp];
   K.rr(overlays[cell.grp],x0,y0,cw,ch,10,pal.bg,pal.st,2.6);
   T(overlays[cell.grp],x0+cw/2,y0+ch/2+2,cell.txt,{size:17,ltr:true,w:900,fill:pal.tx});
  });

  var iEq=tag(sv,layer,'(۷ + ۱/۸) + (۱ + ۱/۴) = ۸ + ۳/۸',{ltr:true,size:18,bg:'#fff3bf'});
  var iHint=tag(sv,layer,'سه دستهٔ سه‌تایی دیگر را میان ۹ خانهٔ سفید پیدا کن!',{size:16,bg:'#f1f3f5'});

  var eqG=tag(sv,layer,'(۹ + ۱/۶) + ۵/۶ = ۱۰    |    ۱۰ − (۹ + ۱/۶) = ۵/۶',{ltr:true,size:15,bg:'#d3f9d8'});
  var eqB=tag(sv,layer,'(۲ + ۱/۲) + (۱ + ۴/۵) = ۴ + ۳/۱۰    |    (۴ + ۳/۱۰) − (۲ + ۱/۲) = ۱ + ۴/۵',{ltr:true,size:14,bg:'#d0ebff'});
  var eqP=tag(sv,layer,'(۴ + ۳/۱۰) + (۱ + ۱/۵) = ۵ + ۱/۲    |    (۵ + ۱/۲) − (۴ + ۳/۱۰) = ۱ + ۱/۵',{ltr:true,size:14,bg:'#e5dbff'});

  var traySpec=[['دستهٔ سبز','(۹ + ۱/۶) + ۵/۶ = ۱۰',148,'دستهٔ سبز ما هستند'],['دستهٔ آبی','۴ + ۳/۱۰',396,'چهار و سه‌دهم!'],['دستهٔ بنفش','۵ + ۱/۲',618,'دقیقاً پنج و یک‌دوم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch2=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch2,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  return function(t,P,x){
   frame(P,x);
   op(gridBase,1);op(overlays.y,1);
   var s1=cue(P,cx,1,'حالا دستهٔ سبز',.5),s2=cue(P,cx,1,'حالا دستهٔ آبی',.5),s3=cue(P,cx,1,'حالا سه خانهٔ آخر برای دستهٔ بنفش',.5);
   pop(iEq,380,316,1-s1);
   pop(iHint,380,378,P(0,.15,.6)*(1-s1));

   op(overlays.g,s1);
   op(overlays.b,s2);
   op(overlays.p,s3);

   pop(eqG,380,318,s1*(1-s2));
   pop(eqB,380,318,s2*(1-s3));
   pop(eqP,380,318,s3);

   var doneAll=cue(P,cx,1,'تمام دوازده خانهٔ جدول',.5);
   if(doneAll>0){
    // Show all 3 discovered equation pills compactly? Tray already shows all 3! Keep eqP cleanly visible.
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 6: تمرین ۸ ص۷۴ — ۶ جای خالی الف تا ج
 function p74Ex8(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,610,186,{stroke:'#1971c2',r:16});K.at(ic,380,232);
  T(ic,0,-58,'شش جای خالی جامع (ضرب، تقسیم، جمع و تفریق):',{size:16,w:900,fill:'#1971c2'});
  T(ic,0,-12,'۱۶ × ۱۴/۳ = □   |   ۵ ÷ □ = ۵/۲   |   ۱/۲ ÷ ۸ = ۱/۲ × □ = □',{size:14,ltr:true,w:900,fill:C.ink});
  T(ic,0,38,'(۲ + ۱/۳) + □ = ۳   |   ۵/۹ = ۵ ÷ □   |   □ − ۱/۳ = ۲ + ۱/۳',{size:14,ltr:true,w:900,fill:'#7048e8'});
  var iHint=tag(sv,intro,'یادت باشد هر کسر یعنی صورت تقسیم بر مخرج!',{size:16,bg:'#fff3bf'});

  var traySpec=[['الف و ب','۷۴ + ۲/۳  ,  ۲',160,'جای خالی عدد دو است'],['پ و ت','۱/۱۶  ,  ۲/۳',390,'پس جای خالی دوسوم است'],['ث و ج','۹  ,  ۲ + ۲/۳',615,'دو و دوسوم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'بخش اول: الف، ب و پ (ضرب و تقسیم)',{size:15,bg:'#e7f5ff'});
  var qA=[
   {y:168,lbl:'الف',eq:'۱۶ × ۱۴/۳ = ۲۲۴/۳ = ۷۴ + ۲/۳',col:'#2b8a3e',bg:'#d3f9d8',n:'هفتادوچهار و دوسوم'},
   {y:258,lbl:'ب',eq:'۵ ÷ ۲ = ۵/۲',col:'#1971c2',bg:'#e7f5ff',n:'جای خالی عدد دو است'},
   {y:348,lbl:'پ',eq:'۱/۲ ÷ ۸ = ۱/۲ × ۱/۸ = ۱/۱۶',col:'#7048e8',bg:'#f3f0ff',n:'یک‌شانزدهم است'}
  ];
  var qAEls=qA.map(function(o){
   var c=K.card(sv,st1,600,74,{stroke:o.col,r:15});K.at(c,380,o.y);
   K.rr(c,-300,-37,600,74,15,o.bg,o.col,2.2);
   T(c,268,2,o.lbl,{size:16,w:900,fill:o.col});
   T(c,-12,2,o.eq,{size:20,ltr:true,w:900,fill:C.ink});
   return c;
  });

  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'بخش دوم: ت، ث و ج (جمع، کسر و تفریق)',{size:15,bg:'#fff4e6'});
  var qB=[
   {y:168,lbl:'ت',eq:'(۲ + ۱/۳) + ۲/۳ = ۳',col:'#0ca678',bg:'#e6fcf5',n:'پس جای خالی دوسوم است'},
   {y:258,lbl:'ث',eq:'۵/۹ = ۵ ÷ ۹',col:'#d9480f',bg:'#fff4e6',n:'جای خالی عدد نه است'},
   {y:348,lbl:'ج',eq:'(۲ + ۲/۳) − ۱/۳ = ۲ + ۱/۳',col:'#c2255c',bg:'#fff0f6',n:'دو و دوسوم'}
  ];
  var qBEls=qB.map(function(o){
   var c=K.card(sv,st2,600,74,{stroke:o.col,r:15});K.at(c,380,o.y);
   K.rr(c,-300,-37,600,74,15,o.bg,o.col,2.2);
   T(c,268,2,o.lbl,{size:16,w:900,fill:o.col});
   T(c,-12,2,o.eq,{size:20,ltr:true,w:900,fill:C.ink});
   return c;
  });

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'مورد الف:',.5),a2=cue(P,cx,1,'مورد ت:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(st1Hdr,380,102,a1);qA.forEach(function(o,i){op(qAEls[i],cue(P,cx,1,o.n));});}
   op(st2,a2);
   if(a2>0){pop(st2Hdr,380,102,a2);qB.forEach(function(o,i){op(qBEls[i],cue(P,cx,1,o.n));});}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 7: ص۷۵–۷۶ — معما و سرگرمی (الگوی n/(4n+2)) + فرهنگ خواندن (خوارزمی و محمدبن حصار)
 function p7576Puz(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  // Draw the 3 textbook grids (2x3, 2x5, 2x7) cleanly!
  var pGrids=[
   {x:96,cols:3,lbl:'شکل ۱',eq:'۱/۶',col:'#1971c2',bg:'#a5d8ff',shaded:[[1,1]]},
   {x:234,cols:5,lbl:'شکل ۲',eq:'۲/۱۰',col:'#e67700',bg:'#ffd8a8',shaded:[[1,1],[0,3]]},
   {x:436,cols:7,lbl:'شکل ۳',eq:'۳/۱۴',col:'#2b8a3e',bg:'#b2f2bb',shaded:[[1,1],[0,3],[1,5]]}
  ];
  var gBox=g(intro);
  pGrids.forEach(function(pg){
   var cw=30,ch=30,y0=154;
   for(var r=0;r<2;r++)for(var c=0;c<pg.cols;c++){
    var sh=pg.shaded.some(function(p){return p[0]===r&&p[1]===c;});
    K.rr(gBox,pg.x+c*cw,y0+r*ch,cw,ch,3,sh?pg.bg:'#fff',pg.col,1.8);
   }
   T(gBox,pg.x+pg.cols*cw/2,y0+84,pg.lbl,{size:15,w:900,fill:pg.col});
   T(gBox,pg.x+pg.cols*cw/2,y0+112,pg.eq,{size:18,ltr:true,w:900,fill:C.ink});
  });
  var iHint=tag(sv,intro,'در هر شکل، تعداد رنگی‌ها و کل خانه‌ها چه رابطه‌ای با شمارهٔ شکل دارند؟',{size:15,bg:'#fff3bf'});

  var traySpec=[['شکل صدم','۱۰۰/۴۰۲ = ۵۰/۲۰۱',175,'پنجاه دویست‌ویکم'],['شمارهٔ شکل','شکل ۷۱',430,'شکل هفتادویکم است'],['فرهنگ خواندن','محمدبن حصار',625,'محمدبن حصار']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:ts[0]==='شکل صدم',size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Pattern discovery + Part A & Part B
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'کشف الگوی صفحهٔ ۷۵: صورت برابر شمارهٔ شکل، مخرج برابر چهار برابر آن به‌علاوهٔ دو',{size:13,bg:'#e7f5ff'});
  var pat=tag(sv,st1,'۱/۶   ,   ۲/۱۰   ,   ۳/۱۴   ,   ۴/۱۸   ,   ...',{ltr:true,size:19,bg:'#f3f0ff'});
  var cA=K.card(sv,st1,292,132,{stroke:'#2b8a3e',r:15});K.at(cA,540,298);
  K.rr(cA,-146,-66,292,132,15,'#d3f9d8','#2b8a3e',2.2);
  T(cA,0,-38,'الف) شکل صدم:',{size:16,w:900,fill:'#2b8a3e'});
  T(cA,0,0,'۴ × ۱۰۰ + ۲ = ۴۰۲',{size:17,ltr:true,w:900,fill:C.ink});
  T(cA,0,38,'۱۰۰/۴۰۲ = ۵۰/۲۰۱',{size:20,ltr:true,w:900,fill:'#17614f'});

  var cB=K.card(sv,st1,292,132,{stroke:'#d9480f',r:15});K.at(cB,220,298);
  K.rr(cB,-146,-66,292,132,15,'#fff4e6','#d9480f',2.2);
  T(cB,0,-38,'ب) پاسخ: شکل هفتادویکم',{size:15,w:900,fill:'#d9480f'});
  T(cB,0,0,'۴ × ۷۱ + ۲ = ۲۸۶ ✓',{size:17,ltr:true,w:900,fill:C.ink});
  T(cB,0,38,'۷۱/۲۸۶',{size:21,ltr:true,w:900,fill:'#c2255c'});

  // Page 75 sidebar is part of the book too; the statistic is dated, not current.
  var fact=g(layer);fact.setAttribute('data-p75-fact','');
  var factHdr=tag(sv,fact,'آیا می‌دانید؟ — صفحهٔ ۷۵',{size:18,bg:'#fff3bf'});
  var factCard=K.card(sv,fact,616,170,{stroke:'#1971c2',r:18});K.at(factCard,380,258);
  K.rr(factCard,-308,-85,616,170,18,'#e7f5ff','#1971c2',2);
  T(factCard,0,-46,'در سال ۱۳۹۳ (گزارش کتاب)',{size:18,w:900,fill:'#1864ab'});
  T(factCard,115,-7,'۳/۵',{size:18,ltr:true,w:900,fill:C.ink});
  T(factCard,-35,-7,'دانش‌آموزان در دورهٔ ابتدایی تحصیل می‌کردند',{size:16,w:700,fill:C.ink});
  T(factCard,0,43,'شهید بهنام محمدی؛ دانش‌آموز خوزستانی و قهرمان ملی',{size:17,w:900,fill:'#17614f'});
  // Stage 2: Reading culture p76
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'فرهنگ خواندن ص۷۶: میراث دانشمندان ایرانی و مسلمان در ریاضی',{size:14,bg:'#fff3bf'});
  var hist=K.card(sv,st2,616,184,{stroke:'#0ca678',r:18});K.at(hist,380,256);
  K.rr(hist,-308,-92,616,184,18,'#e6fcf5','#0ca678',2.4);
  T(hist,0,-48,'محمدبن‌موسی خوارزمی',{size:20,w:900,fill:'#17614f'});
  T(hist,0,-14,'بنیان‌گذار شکوفایی ریاضیات دورهٔ اسلامی با بهره از دانش ایران، هند و یونان',{size:14,w:700,fill:C.ink});
  T(hist,0,30,'محمدبن حصار — ابداع‌کنندهٔ خط کسری',{size:19,w:900,fill:'#0ca678'});
  T(hist,0,64,'همان خط افقی زیبایی که در کل فصل دوم برای نوشتن کسرها به کار بردیم!',{size:14,w:700,fill:'#17614f'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'بیایید الگوی صفحهٔ هفتادوپنج را',.5),af=cue(P,cx,1,'بخش آیا می‌دانید',.5),a2=cue(P,cx,1,'در فرهنگ خواندن صفحهٔ هفتادوشش',.5);
   op(intro,1-a1);pop(iHint,380,362,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-af);op(st1,sh1);
   if(sh1>0){
    pop(st1Hdr,380,102,a1);
    pop(pat,380,174,cue(P,cx,1,'چهار برابر شمارهٔ شکل'));
    op(cA,cue(P,cx,1,'حالا قسمت الف، شکل صدم:'));
    op(cB,cue(P,cx,1,'حالا قسمت ب:'));
   }
   op(fact,af*(1-a2));if(af>0)pop(factHdr,380,102,af);
   op(st2,a2);
   if(a2>0){pop(st2Hdr,380,102,a2);op(hist,a2);}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 8: جمع‌بندی کل فصل دوم (کسرها) و پایان
 function p76Outro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var rules=[
   {y:134,num:'۱',txt:'برای جمع و تفریق کسرها، اول مخرج مشترک می‌گیریم.',col:'#1971c2',bg:'#e7f5ff',n:'اول، برای جمع و تفریق'},
   {y:222,num:'۲',txt:'در ضرب عددهای مخلوط، اول به کسر تبدیل می‌کنیم و پیش از ضرب ساده می‌کنیم.',col:'#2b8a3e',bg:'#d3f9d8',n:'دوم، در ضرب کسرها'},
   {y:310,num:'۳',txt:'تقسیم بر کسر یعنی ضرب در معکوس، و هر کسر یعنی صورت تقسیم بر مخرج!',col:'#7048e8',bg:'#f3f0ff',n:'سوم، تقسیم بر یک کسر'}
  ];
  var rCards=rules.map(function(r){
   var c=K.card(sv,layer,648,70,{stroke:r.col,r:16});K.at(c,380,r.y);
   K.rr(c,-324,-35,648,70,16,r.bg,r.col,2.2);
   S(c,'circle',{cx:288,cy:0,r:20,fill:r.col});T(c,288,2,r.num,{size:19,w:900,fill:'#fff'});
   T(c,-22,2,r.txt,{size:14,w:900,fill:C.ink});return c;
  });
  var bye=K.card(sv,layer,520,86,{stroke:C.teal,r:20});K.at(bye,380,432);
  K.rr(bye,-260,-43,520,86,20,C.teal,C.teal,2);
  T(bye,0,-12,'خسته نباشی!',{size:24,w:900,fill:'#fff'});
  T(bye,0,22,'آموزگارت، مهدی شریفیان',{size:18,w:700,fill:'#d3f9d8'});
  return function(t,P,x){
   frame(P,x);
   rules.forEach(function(r,i){op(rCards[i],cue(P,cx,0,r.n,.6));});
   op(bye,cue(P,cx,0,'خسته نباشی!',.6));
  };
 }

 return {p72Intro:p72Intro,p72Write:p72Write,p72Ex12:p72Ex12,p73Ex345:p73Ex345,p73Ex6:p73Ex6,p74Ex7:p74Ex7,p74Ex8:p74Ex8,p7576Puz:p7576Puz,p76Outro:p76Outro};
});
