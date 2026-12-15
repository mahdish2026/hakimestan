/* پیش‌نمایش غیرمنتشرشدهٔ درس ۵ فصل دوم: ضرب عددهای مخلوط و ساده‌کردن (صفحه‌های ۶۶ تا ۷۱)؛ نیازمند بازبینی شنیداری. */
MATHFILM.anims(function(K){
 'use strict';
 var S=K.S,T=K.T,g=K.g,op=K.op,pop=K.pop,C=K.C;
 function title(sv,cx){var bd=K.board(sv),cap=K.chip(sv,sv,cx.scene.name,{size:20,bg:C.teal,fill:'#fff',stroke:'none'});return function(P,x){bd.set(x.clk);pop(cap,380,46,P(0,0,.6));};}
 function tag(sv,par,text,opts){opts=opts||{};return K.chip(sv,par,text,{size:opts.size||20,ltr:!!opts.ltr,bg:opts.bg||'#e7f5ff',fill:opts.fill||C.ink,stroke:'none'});}
 function cue(P,cx,k,needle,d){return P(k,K.when(cx,k,needle),d||.7);}

 // Scene 0: شروع درس ۵ — ضرب عددهای مخلوط و ساده‌کردن (ص۶۶–۷۱)
 function p66Intro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var hero=K.card(sv,layer,620,136,{stroke:'#0ca678',r:18});K.at(hero,380,174);
  T(hero,0,-38,'درس پنجم فصل دوم: ضرب مخلوط و ساده‌کردن',{size:20,w:900,fill:'#0ca678'});
  T(hero,0,4,'صفحه‌های ۶۶ تا ۷۱ ریاضی پنجم — آموزگار: مهدی شریفیان',{size:16,w:700,fill:C.ink});
  T(hero,0,42,'(۲ + ۱/۲) × (۳ + ۱/۴)   |   ۲/۷ × ۷/۴   |   ۱۸/۳۰ = ۳/۵',{size:17,ltr:true,w:900,fill:'#1971c2'});

  var cards=[
   {x:572,lbl:'باغچهٔ سحر',sub:'دو روش مساحت',eq:'۶۵/۸ = ۸ + ۱/۸',col:'#2b8a3e',bg:'#d3f9d8',n:'باغچهٔ مستطیل‌شکل سحر'},
   {x:380,lbl:'ساده‌کردن پیش از ضرب',sub:'خط‌زدن و شمارندهٔ مشترک',eq:'۲/۷ × ۷/۴ = ۱/۲',col:'#7048e8',bg:'#f3f0ff',n:'ساده‌کردن پیش از ضرب'},
   {x:188,lbl:'هفت تمرین پایانی',sub:'تقریب، مقایسه، ساده‌سازی',eq:'۵۱ + ۳/۱۶ ≈ ۵۰',col:'#1971c2',bg:'#e7f5ff',n:'هفت تمرین پایانی'}
  ];
  var cEls=cards.map(function(cd){
   var c=K.card(sv,layer,178,122,{stroke:cd.col,r:16});K.at(c,cd.x,332);
   K.rr(c,-89,-61,178,122,16,cd.bg,cd.col,2.2);
   T(c,0,-36,cd.lbl,{size:14,w:900,fill:cd.col});
   T(c,0,-6,cd.sub,{size:12,w:700,fill:C.ink});
   T(c,0,34,cd.eq,{size:15,ltr:true,w:900,fill:C.ink});
   return c;
  });
  var tip=tag(sv,layer,'سر هر مکث اول خودت با مداد روی دفتر فکر کن!',{size:17,bg:'#fff3bf'});
  return function(t,P,x){
   frame(P,x);
   op(hero,P(0,.05,.6));
   cards.forEach(function(cd,i){op(cEls[i],cue(P,cx,0,cd.n,.6));});
   pop(tip,380,446,cue(P,cx,0,'سر هر مکث',.6));
  };
 }

 // Scene 1: فعالیت ص۶۶ — باغچهٔ مستطیل‌شکل سحر (۲ ۱/۲ × ۳ ۱/۴ به دو روش)
 function p66Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,590,168,{stroke:'#2b8a3e',r:16});K.at(ic,380,234);
  T(ic,0,-44,'فعالیت ص۶۶: مساحت باغچهٔ مستطیل‌شکل سحر',{size:19,w:900,fill:'#2b8a3e'});
  T(ic,0,-2,'عرض: دو و یک‌دوم متر    |    طول: سه و یک‌چهارم متر',{size:16,w:700,fill:C.ink});
  T(ic,0,44,'(۲ + ۱/۲) × (۳ + ۱/۴) = ؟',{size:21,ltr:true,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'مساحت گوشهٔ رنگی در شکل برادر سحر چقدر می‌شود؟',{size:17,bg:'#fff3bf'});

  var traySpec=[['روش سحر','۵/۲ × ۱۳/۴ = ۶۵/۸',215,'شصت و پنج هشتم'],['مساحت باغچه','۸ + ۱/۸',545,'برابر هشت و یک هشتم مترمربع']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Sahar's conversion method
  var st1=g(layer);
  var sC1=tag(sv,st1,'۲ + ۱/۲ = ۵/۲',{ltr:true,size:21,bg:'#e7f5ff'});
  var sC2=tag(sv,st1,'۳ + ۱/۴ = ۱۳/۴',{ltr:true,size:21,bg:'#ffe8cc'});
  var sEq=tag(sv,st1,'۵/۲ × ۱۳/۴ = ۶۵/۸ = ۸ + ۱/۸',{ltr:true,size:23,bg:'#d3f9d8'});sEq.setAttribute('data-m66-res','');
  var sNote=tag(sv,st1,'راه‌حل سحر: تبدیل هر عدد مخلوط به کسر و ضرب صورت در صورت و مخرج در مخرج',{size:14,bg:'#fff3bf'});

  // Stage 2: Brother's 4-region area model (3+1/4 by 2+1/2)
  var st2=g(layer);
  var ox=208,oy=128,cw=98,qw=44,rh=62,hh=38;
  var rBase=g(st2),r6=g(st2),rBot=g(st2),rRgt=g(st2),rCor=g(st2);
  [0,1,2].forEach(function(i){T(rBase,ox+i*cw+cw/2,oy-12,'۱',{size:15,ltr:true,w:900,fill:C.ink});});
  T(rBase,ox+3*cw+qw/2,oy-12,'۱/۴',{size:15,ltr:true,w:900,fill:'#c2255c'});
  [0,1].forEach(function(j){T(rBase,ox-18,oy+j*rh+rh/2,'۱',{size:15,ltr:true,w:900,fill:C.ink});});
  T(rBase,ox-22,oy+2*rh+hh/2,'۱/۲',{size:15,ltr:true,w:900,fill:'#c2255c'});
  K.rr(rBase,ox,oy,3*cw+qw,2*rh+hh,4,'#f8f9fa','#495057',2);
  for(var r=0;r<2;r++)for(var c=0;c<3;c++)K.rr(r6,ox+c*cw,oy+r*rh,cw,rh,2,'#d3f9d8','#2b8a3e',1.8);
  K.rr(r6,ox+1.5*cw-62,oy+rh-17,124,34,12,'#ffffff','#2b8a3e',1.6);
  T(r6,ox+1.5*cw,oy+rh+1,'۳ × ۲ = ۶',{size:19,ltr:true,w:900,fill:'#17614f'});
  for(var c2=0;c2<3;c2++)K.rr(rBot,ox+c2*cw,oy+2*rh,cw,hh,2,'#a5d8ff','#1971c2',1.8);
  K.rr(rBot,ox+1.5*cw-66,oy+2*rh+hh/2-13,132,26,10,'#ffffff','#1971c2',1.4);
  T(rBot,ox+1.5*cw,oy+2*rh+hh/2+1,'۳ × ۱/۲ = ۳/۲',{size:14,ltr:true,w:900,fill:'#1864ab'});
  for(var r2=0;r2<2;r2++)K.rr(rRgt,ox+3*cw,oy+r2*rh,qw,rh,2,'#fff3bf','#e67700',1.8);
  K.rr(rRgt,ox+3*cw+3,oy+rh-13,qw-6,26,8,'#ffffff','#e67700',1.4);
  T(rRgt,ox+3*cw+qw/2,oy+rh+1,'۲/۴',{size:13,ltr:true,w:900,fill:'#d9480f'});
  K.rr(rCor,ox+3*cw,oy+2*rh,qw,hh,2,'#f783ac','#c2255c',2.4);
  T(rCor,ox+3*cw+qw/2,oy+2*rh+hh/2,'۱/۸',{size:14,ltr:true,w:900,fill:'#fff'});

  var bSum=tag(sv,st2,'۶ + ۳/۲ + ۱/۲ + ۱/۸ = ۶ + ۲ + ۱/۸ = ۸ + ۱/۸',{ltr:true,size:18,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول راه‌حل سحر',.5),a2=cue(P,cx,1,'حالا راه‌حل برادر سحر',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(sC1,520,168,cue(P,cx,1,'می‌شود پنج دوم'));
    pop(sC2,240,168,cue(P,cx,1,'سیزده چهارم'));
    pop(sEq,380,276,cue(P,cx,1,'شصت و پنج هشتم'));
    pop(sNote,380,364,cue(P,cx,1,'برابر هشت و یک هشتم مترمربع'));
   }
   op(st2,a2);
   if(a2>0){
    op(rBase,a2);op(r6,cue(P,cx,1,'شش مربع کامل'));
    op(rBot,cue(P,cx,1,'سه مستطیل نیم‌واحدی'));
    op(rRgt,cue(P,cx,1,'دو مستطیل یک‌چهارمی'));
    op(rCor,cue(P,cx,1,'گوشهٔ رنگی کوچک'));
    pop(bSum,380,368,cue(P,cx,1,'شش به علاوه دو می‌شود هشت'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 2: کار در کلاس ص۶۷ — دو روش (۱ ۱/۴ × ۲ ۱/۳) و دو ضرب مخلوط الف و ب
 function p67Cls(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,144,{stroke:'#2b8a3e',r:16});K.at(c1,540,224);
  T(c1,0,-38,'پرسش ۱: به دو روش',{size:17,w:900,fill:'#2b8a3e'});
  T(c1,0,4,'(۱ + ۱/۴) × (۲ + ۱/۳)',{size:18,ltr:true,w:900,fill:C.ink});
  T(c1,0,42,'الف) رسم شکل   |   ب) تبدیل به کسر',{size:13,w:700,fill:'#17614f'});
  var c2=K.card(sv,intro,290,144,{stroke:'#1971c2',r:16});K.at(c2,220,224);
  T(c2,0,-38,'پرسش ۲: ضرب مخلوط‌ها',{size:17,w:900,fill:'#1971c2'});
  T(c2,0,4,'(۴ + ۱/۵) × (۲ + ۱/۳)',{size:17,ltr:true,w:900,fill:C.ink});
  T(c2,0,42,'(۶ + ۲/۳) × (۷ + ۱/۴)',{size:17,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'چرا نباید فقط عددهای کامل و کسرها را جداگانه در هم ضرب کنیم؟',{size:15,bg:'#fff3bf'});

  var traySpec=[['پرسش ۱','۳۵/۱۲ = ۲ + ۱۱/۱۲',150,'دو و یازده دوازدهم است'],['پرسش ۲ (الف)','۴۹/۵ = ۹ + ۴/۵',385,'نه و چهار پنجم'],['پرسش ۲ (ب)','۱۴۵/۳ = ۴۸ + ۱/۳',615,'چهل و هشت و یک سوم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Question 1 — 4-part rectangle + conversion formula
  var st1=g(layer);
  var ox=220,oy=118,cw=110,tw=58,rh=76,qh=42;
  var qBase=g(st1),qParts=g(st1);
  T(qBase,ox+cw/2,oy-12,'۱',{size:15,ltr:true,w:900,fill:C.ink});
  T(qBase,ox+1.5*cw,oy-12,'۱',{size:15,ltr:true,w:900,fill:C.ink});
  T(qBase,ox+2*cw+tw/2,oy-12,'۱/۳',{size:15,ltr:true,w:900,fill:'#c2255c'});
  T(qBase,ox-18,oy+rh/2,'۱',{size:15,ltr:true,w:900,fill:C.ink});
  T(qBase,ox-22,oy+rh+qh/2,'۱/۴',{size:15,ltr:true,w:900,fill:'#c2255c'});
  K.rr(qBase,ox,oy,2*cw+tw,rh+qh,4,'#f8f9fa','#495057',2);

  K.rr(qParts,ox,oy,cw,rh,2,'#d3f9d8','#2b8a3e',1.8);K.rr(qParts,ox+cw,oy,cw,rh,2,'#d3f9d8','#2b8a3e',1.8);
  K.rr(qParts,ox+cw-54,oy+rh/2-16,108,32,10,'#ffffff','#2b8a3e',1.5);
  T(qParts,ox+cw,oy+rh/2+1,'۲ × ۱ = ۲',{size:18,ltr:true,w:900,fill:'#17614f'});
  K.rr(qParts,ox,oy+rh,2*cw,qh,2,'#a5d8ff','#1971c2',1.8);
  T(qParts,ox+cw,oy+rh+qh/2,'۲ × ۱/۴ = ۱/۲',{size:15,ltr:true,w:900,fill:'#1864ab'});
  K.rr(qParts,ox+2*cw,oy,tw,rh,2,'#fff3bf','#e67700',1.8);
  T(qParts,ox+2*cw+tw/2,oy+rh/2,'۱/۳',{size:15,ltr:true,w:900,fill:'#d9480f'});
  K.rr(qParts,ox+2*cw,oy+rh,tw,qh,2,'#f783ac','#c2255c',2.2);
  T(qParts,ox+2*cw+tw/2,oy+rh+qh/2,'۱/۱۲',{size:14,ltr:true,w:900,fill:'#fff'});

  var qSum=tag(sv,st1,'۲ + ۶/۱۲ + ۴/۱۲ + ۱/۱۲ = ۲ + ۱۱/۱۲',{ltr:true,size:18,bg:'#fff3bf'});
  var qFast=tag(sv,st1,'۵/۴ × ۷/۳ = ۳۵/۱۲ = ۲ + ۱۱/۱۲',{ltr:true,size:20,bg:'#d3f9d8'});

  // Stage 2: Question 2 — (a) and (b)
  var st2=g(layer);
  var ca=K.card(sv,st2,610,118,{stroke:'#2b8a3e',r:16});K.at(ca,380,184);
  K.rr(ca,-305,-59,610,118,16,'#ebfbee','#2b8a3e',2.2);
  T(ca,0,-32,'الف) تبدیل به کسر و ساده‌کردن بر ۳:',{size:16,w:900,fill:'#2b8a3e'});
  T(ca,0,18,'۲۱/۵ × ۷/۳ = ۱۴۷/۱۵ = ۴۹/۵ = ۹ + ۴/۵',{size:20,ltr:true,w:900,fill:C.ink});

  var cb=K.card(sv,st2,610,118,{stroke:'#1971c2',r:16});K.at(cb,380,334);
  K.rr(cb,-305,-59,610,118,16,'#e7f5ff','#1971c2',2.2);
  T(cb,0,-32,'ب) تبدیل به کسر و ساده‌کردن بر ۴:',{size:16,w:900,fill:'#1971c2'});
  T(cb,0,18,'۲۰/۳ × ۲۹/۴ = ۵۸۰/۱۲ = ۱۴۵/۳ = ۴۸ + ۱/۳',{size:19,ltr:true,w:900,fill:C.ink});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پرسش اول',.5),a2=cue(P,cx,1,'حالا پرسش دوم:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(qBase,a1);op(qParts,cue(P,cx,1,'چهار ناحیه داریم:'));
    pop(qSum,380,296,cue(P,cx,1,'دو و یازده دوازدهم است'));
    pop(qFast,380,368,cue(P,cx,1,'حالا روش ب با تبدیل به کسر:'));
   }
   op(st2,a2);
   if(a2>0){
    op(ca,cue(P,cx,1,'بیست و یک پنجم'));
    op(cb,cue(P,cx,1,'بیست سوم ضربدر'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 3: فعالیت ص۶۷–۶۸ — تیم فوتبال و کشف قانون خط‌زدن صورت و مخرج برابر
 function p6768Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,144,{stroke:'#c2255c',r:16});K.at(c1,540,224);
  T(c1,0,-38,'فعالیت ۱ ص۶۷: تیم فوتبال',{size:16,w:900,fill:'#c2255c'});
  T(c1,0,-2,'یک‌دومِ دوپنجم دانش‌آموزان',{size:14,w:700,fill:C.ink});
  T(c1,0,38,'۱/۲ × ۲/۵ = ؟',{size:21,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,144,{stroke:'#2b8a3e',r:16});K.at(c2,220,224);
  T(c2,0,-38,'فعالیت ۲ ص۶۸: الگوی خط‌زدن',{size:16,w:900,fill:'#2b8a3e'});
  T(c2,0,4,'۱/۳ × ۳/۴ = ؟',{size:19,ltr:true,w:900,fill:C.ink});
  T(c2,0,42,'۲/۳ × ۳/۵ = ؟',{size:19,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'چه الگویی میان صورت یک کسر و مخرج کسر دیگر می‌بینی؟',{size:16,bg:'#fff3bf'});

  var traySpec=[['فوتبال','۱/۲ × ۲/۵ = ۱/۵',150,'یک پنجم کل کلاس'],['فعالیت ۲ (۱)','۱/۳ × ۳/۴ = ۱/۴',385,'ساده می‌شود به یک چهارم'],['فعالیت ۲ (۲)','۲/۳ × ۳/۵ = ۲/۵',615,'می‌شود دو پنجم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Football 5-cell strip (2/5 pink -> 1/5 dark magenta)
  var st1=g(layer);
  var fBase=g(st1),fHalf=g(st1);
  for(var i=0;i<5;i++)K.rr(fBase,130+i*100,136,96,68,6,i<2?'#fcc2d7':'#f8f9fa','#c2255c',2);
  K.rr(fHalf,130,136,96,68,6,'#e64980','#a61e4d',2.8);
  T(fHalf,178,170,'۱/۵',{size:20,ltr:true,w:900,fill:'#fff'});
  var fEq=tag(sv,st1,'۱/۲ × ۲/۵ = ۲/۱۰ = ۱/۵',{ltr:true,size:23,bg:'#d3f9d8'});
  var fWhy=tag(sv,st1,'دو در صورت و دو در مخرج با هم ساده شدند!',{size:17,bg:'#fff3bf'});

  // Stage 2: Act 2 two strips + blue textbook rule
  var st2=g(layer);
  var s2a=K.card(sv,st2,292,156,{stroke:'#2b8a3e',r:15});K.at(s2a,540,196);
  for(var a=0;a<4;a++)K.rr(s2a,-118+a*60,-46,54,48,5,a===0?'#69db7c':(a<3?'#d3f9d8':'#f8f9fa'),'#2b8a3e',1.8);
  T(s2a,0,36,'۱/۳ × ۳/۴ = ۱/۴',{size:21,ltr:true,w:900,fill:'#17614f'});

  var s2b=K.card(sv,st2,292,156,{stroke:'#7048e8',r:15});K.at(s2b,220,196);
  for(var b=0;b<5;b++)K.rr(s2b,-124+b*50,-46,46,48,5,b<2?'#b197fc':(b<3?'#e5dbff':'#f8f9fa'),'#7048e8',1.8);
  T(s2b,0,36,'۲/۳ × ۳/۵ = ۲/۵',{size:21,ltr:true,w:900,fill:'#5f3dc4'});

  var blueRule=tag(sv,st2,'اگر صورت یک کسر با مخرج کسر دیگر برابر باشد، با هم ساده می‌شوند!',{size:15,bg:'#d0ebff',fill:'#1864ab'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول فعالیت تیم فوتبال:',.5),a2=cue(P,cx,1,'حالا فعالیت دوم صفحه شصت و هشت:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(fBase,a1);op(fHalf,cue(P,cx,1,'یک پنجم کل کلاس'));
    pop(fEq,380,278,cue(P,cx,1,'ساده می‌شود به یک پنجم'));
    pop(fWhy,380,356,cue(P,cx,1,'با هم ساده شدند'));
   }
   op(st2,a2);
   if(a2>0){
    op(s2a,a2);op(s2b,cue(P,cx,1,'دومی، دو سوم'));
    pop(blueRule,380,354,cue(P,cx,1,'کادر آبی صفحه شصت و هشت'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 4: کار در کلاس ص۶۸ — شش ضرب با خط‌زدن صورت و مخرج برابر
 function p68Cls(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,600,176,{stroke:'#7048e8',r:16});K.at(ic,380,236);
  T(ic,0,-52,'کار در کلاس ص۶۸: شش ضرب با خط‌زدن عددهای برابر',{size:17,w:900,fill:'#5f3dc4'});
  T(ic,0,-4,'۲/۷ × ۷/۴   ,   ۱/۶ × ۶/۵   ,   ۳/۴ × ۴/۸',{size:18,ltr:true,w:900,fill:C.ink});
  T(ic,0,46,'(۱ + ۱/۲) × ۲/۹  ,  (۱ + ۳/۵) × ۵/۲  ,  (۳ + ۲/۷) × (۱ + ۳/۴)',{size:14,ltr:true,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'در ت، ث و ج اول عددهای مخلوط را به کسر تبدیل کن!',{size:16,bg:'#fff3bf'});

  var traySpec=[['الف','۲/۴ = ۱/۲',150,'برابر یک دوم است'],['ث','۸/۲ = ۴',385,'برابر چهار است'],['ج','۲۳/۴ = ۵ + ۳/۴',615,'پنج و سه چهارم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  var st1=g(layer);
  var r1=[
   {y:152,lbl:'الف (خط‌زدن ۷ با ۷)',eq:'۲/۷ × ۷/۴ = ۲/۴ = ۱/۲',col:'#2b8a3e',bg:'#d3f9d8',n:'برابر یک دوم است'},
   {y:246,lbl:'ب (خط‌زدن ۶ با ۶)',eq:'۱/۶ × ۶/۵ = ۱/۵',col:'#1971c2',bg:'#e7f5ff',n:'می‌ماند یک پنجم'},
   {y:340,lbl:'پ (خط‌زدن ۴ با ۴)',eq:'۳/۴ × ۴/۸ = ۳/۸',col:'#7048e8',bg:'#f3f0ff',n:'برابر سه هشتم است'}
  ];
  var r1Els=r1.map(function(r){
   var c=K.card(sv,st1,600,76,{stroke:r.col,r:15});K.at(c,380,r.y);
   K.rr(c,-300,-38,600,76,15,r.bg,r.col,2.2);
   T(c,185,2,r.lbl,{size:15,w:900,fill:r.col});
   T(c,-95,2,r.eq,{size:20,ltr:true,w:900,fill:C.ink});
   return c;
  });

  var st2=g(layer);
  var r2=[
   {y:146,lbl:'ت (خط‌زدن ۲ با ۲)',eq:'۳/۲ × ۲/۹ = ۳/۹ = ۱/۳',col:'#e67700',bg:'#fff3bf',n:'برابر یک سوم می‌شود'},
   {y:236,lbl:'ث (خط‌زدن ۵ با ۵)',eq:'۸/۵ × ۵/۲ = ۸/۲ = ۴',col:'#2b8a3e',bg:'#d3f9d8',n:'برابر چهار است'},
   {y:326,lbl:'ج (خط‌زدن ۷ با ۷)',eq:'۲۳/۷ × ۷/۴ = ۲۳/۴ = ۵ + ۳/۴',col:'#c2255c',bg:'#fff0f6',n:'پنج و سه چهارم است'}
  ];
  var r2Els=r2.map(function(r){
   var c=K.card(sv,st2,610,74,{stroke:r.col,r:15});K.at(c,380,r.y);
   K.rr(c,-305,-37,610,74,15,r.bg,r.col,2.2);
   T(c,195,2,r.lbl,{size:15,w:900,fill:r.col});
   T(c,-85,2,r.eq,{size:19,ltr:true,w:900,fill:C.ink});
   return c;
  });
  var note=tag(sv,st2,'خط‌زدن پیش از ضرب، از محاسبه‌های بزرگ جلوگیری می‌کند!',{size:16,bg:'#e7f5ff'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'الف: دو هفتم',.5),a2=cue(P,cx,1,'حالا سه ضرب عددهای مخلوط',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){r1.forEach(function(r,i){op(r1Els[i],cue(P,cx,1,r.n));});}
   op(st2,a2);
   if(a2>0){
    r2.forEach(function(r,i){op(r2Els[i],cue(P,cx,1,r.n));});
    pop(note,380,398,cue(P,cx,1,'از حساب‌های بزرگ جلو می‌گیرد'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 5: فعالیت ص۶۹ — کسرهای مساوی، دو روش ساده‌کردن ۱۸/۳۰ و ساده‌کردن پیش از ضرب
 function p69Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,610,186,{stroke:'#0ca678',r:16});K.at(ic,380,236);
  T(ic,0,-58,'فعالیت ۱: نوشتن سه کسر مساوی دیگر',{size:16,w:900,fill:'#0ca678'});
  T(ic,0,-16,'فعالیت ۲: مقایسهٔ دو روش ساده‌کردن هجده سی‌ام',{size:16,w:900,fill:'#1971c2'});
  T(ic,0,26,'فعالیت ۳: ساده‌کردن بیست پنجاهم و بیست‌وچهار چهلم',{size:16,w:900,fill:'#7048e8'});
  T(ic,0,66,'فعالیت ۴: ساده‌کردن از همان ابتدا پیش از ضرب!',{size:16,w:900,fill:'#d9480f'});
  var iHint=tag(sv,intro,'چرا تقسیم مستقیم بر ۶ از دو مرحله تقسیم کوتاه‌تر است؟',{size:16,bg:'#fff3bf'});

  var traySpec=[['فعالیت ۲','۱۸/۳۰ = ۳/۵',150,'بزرگ‌ترین شمارندهٔ مشترک هجده و سی'],['فعالیت ۳','۲/۵  ,  ۳/۵',385,'پاسخ سه پنجم است'],['فعالیت ۴','۴/۳  ,  ۶/۷',615,'می‌شود شش هفتم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  var st1=g(layer);
  var eq1=tag(sv,st1,'۳/۵ = ۶/۱۰ = ۹/۱۵ = ۱۲/۲۰ = ۱۵/۲۵ = ۱۸/۳۰',{ltr:true,size:17,bg:'#f3f0ff'});
  var m1=K.card(sv,st1,290,144,{stroke:'#1971c2',r:16});K.at(m1,540,256);
  K.rr(m1,-145,-72,290,144,16,'#e7f5ff','#1971c2',2);
  T(m1,0,-40,'روش ۱ (دومرحله‌ای)',{size:16,w:900,fill:'#1971c2'});
  T(m1,0,4,'۱۸/۳۰ → ۶/۱۰ → ۳/۵',{size:19,ltr:true,w:900,fill:C.ink});
  T(m1,0,42,'اول تقسیم بر ۳، بعد تقسیم بر ۲',{size:13,w:700,fill:'#1864ab'});

  var m2=K.card(sv,st1,290,144,{stroke:'#2b8a3e',r:16});K.at(m2,220,256);
  K.rr(m2,-145,-72,290,144,16,'#d3f9d8','#2b8a3e',2.6);
  T(m2,0,-40,'روش ۲ (تک‌مرحله‌ای، کوتاه‌تر ✓)',{size:15,w:900,fill:'#2b8a3e'});
  T(m2,0,4,'۱۸/۳۰  →  ۳/۵',{size:21,ltr:true,w:900,fill:'#17614f'});
  T(m2,0,42,'صورت و مخرج هر دو تقسیم بر ۶',{size:13,w:900,fill:'#2b8a3e'});

  var gcdNote=tag(sv,st1,'عدد ۶ بزرگ‌ترین شمارندهٔ مشترک ۱۸ و ۳۰ است!',{size:16,bg:'#fff3bf'});

  var st2=g(layer);
  var a3a=K.card(sv,st2,292,72,{stroke:'#7048e8',r:14});K.at(a3a,540,144);
  K.rr(a3a,-146,-36,292,72,14,'#f3f0ff','#7048e8',2);
  T(a3a,0,-14,'صورت و مخرج تقسیم بر ۱۰:',{size:13,w:900,fill:'#5f3dc4'});
  T(a3a,0,16,'۲۰/۵۰  =  ۲/۵',{size:19,ltr:true,w:900,fill:C.ink});

  var a3b=K.card(sv,st2,292,72,{stroke:'#2b8a3e',r:14});K.at(a3b,220,144);
  K.rr(a3b,-146,-36,292,72,14,'#d3f9d8','#2b8a3e',2);
  T(a3b,0,-14,'صورت و مخرج تقسیم بر ۸:',{size:13,w:900,fill:'#2b8a3e'});
  T(a3b,0,16,'۲۴/۴۰  =  ۳/۵',{size:19,ltr:true,w:900,fill:C.ink});

  var a4a=K.card(sv,st2,292,136,{stroke:'#1971c2',r:16});K.at(a4a,540,272);
  K.rr(a4a,-146,-68,292,136,16,'#e7f5ff','#1971c2',2.2);
  T(a4a,0,-38,'ساده‌کردن ۸ و ۴ بر ۴:',{size:15,w:900,fill:'#1971c2'});
  T(a4a,0,6,'۲/۳ × ۸/۴ → ۲/۳ × ۲/۱ = ۴/۳',{size:16,ltr:true,w:900,fill:C.ink});
  T(a4a,0,42,'به جای ۱۶ تقسیم بر ۱۲',{size:13,w:700,fill:'#1864ab'});

  var a4b=K.card(sv,st2,292,136,{stroke:'#d9480f',r:16});K.at(a4b,220,272);
  K.rr(a4b,-146,-68,292,136,16,'#fff4e6','#d9480f',2.2);
  T(a4b,0,-38,'ساده‌کردن ۱۰ و ۵ بر ۵:',{size:15,w:900,fill:'#d9480f'});
  T(a4b,0,6,'۳/۵ × ۱۰/۷ → ۳/۱ × ۲/۷ = ۶/۷',{size:16,ltr:true,w:900,fill:C.ink});
  T(a4b,0,42,'به جای ۳۰ تقسیم بر ۳۵',{size:13,w:700,fill:'#d9480f'});

  var preNote=tag(sv,st2,'همیشه قبل از ضرب ساده کن تا عددها کوچک و بی‌خطا بمانند!',{size:16,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول فعالیت اول:',.5),a2=cue(P,cx,1,'حالا فعالیت سوم:',.5);
   op(intro,1-a1);pop(iHint,380,394,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(eq1,380,136,cue(P,cx,1,'دوازده بیستم'));
    op(m1,cue(P,cx,1,'حالا فعالیت دوم'));
    op(m2,cue(P,cx,1,'در روش دوم'));
    pop(gcdNote,380,378,cue(P,cx,1,'بزرگ‌ترین شمارندهٔ مشترک هجده و سی'));
   }
   op(st2,a2);
   if(a2>0){
    op(a3a,cue(P,cx,1,'تقسیم بر ده می‌شود دو پنجم'));
    op(a3b,cue(P,cx,1,'پاسخ سه پنجم است'));
    op(a4a,cue(P,cx,1,'مساوی چهار سوم'));
    op(a4b,cue(P,cx,1,'می‌شود شش هفتم'));
    pop(preNote,380,390,cue(P,cx,1,'قبل از ضرب ساده کن'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 6: کار در کلاس ص۷۰ — ساده‌کردن ۵ کسر و ضرب + یافتن کسر نامساوی
 function p70Cls(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,600,178,{stroke:'#1971c2',r:16});K.at(ic,380,234);
  T(ic,0,-52,'پرسش ۱: ساده‌کردن پنج کسر و حاصل‌ضرب',{size:17,w:900,fill:'#1971c2'});
  T(ic,0,-6,'۴۸/۵۶  ,  ۱۲/۱۵  ,  ۹/۴ × ۲/۱۸  ,  ۳/۴ × ۱۸/۵',{size:16,ltr:true,w:900,fill:C.ink});
  T(ic,0,44,'پرسش ۲: کدام یک از چهار کسر با سه تای دیگر مساوی نیست؟',{size:15,w:900,fill:'#c2255c'});
  var iHint=tag(sv,intro,'با ساده‌کردن هر چهار کسر، کسر متفاوت فوراً دیده می‌شود!',{size:16,bg:'#fff3bf'});

  var traySpec=[['پ۱ (ساده)','۴۸/۵۶ = ۶/۷',150,'می‌شود شش هفتم'],['پ۱ (ضرب)','۱/۴  ,  ۳/۲۸  ,  ۲۷/۱۰',385,'دو و هفت دهم'],['پ۲ (متفاوت)','۹/۱۲ = ۳/۴',615,'نه دوازدهم یعنی سه چهارم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Q1 (5 simplifications)
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'پرسش ۱: ساده‌کردن کسرها و حاصل‌ضرب‌ها',{size:15,bg:'#f1f3f5'});
  var q1=[
   {x:540,y:164,eq:'۴۸/۵۶ = ۶/۷',bg:'#d3f9d8',n:'می‌شود شش هفتم'},
   {x:220,y:164,eq:'۱۲/۱۵ = ۴/۵',bg:'#e7f5ff',n:'برابر چهار پنجم است'},
   {x:540,y:258,eq:'۹/۴ × ۲/۱۸ = ۱/۴',bg:'#fff3bf',n:'فقط یک چهارم است'},
   {x:220,y:258,eq:'(۲ × ۳) / (۷ × ۸) = ۳/۲۸',bg:'#f3f0ff',n:'سه بیست‌وهشتم'},
   {x:380,y:352,eq:'۳/۴ × ۱۸/۵ = ۲۷/۱۰ = ۲ + ۷/۱۰',bg:'#ffe8cc',n:'دو و هفت دهم'}
  ];
  var q1Els=q1.map(function(r){return tag(sv,st1,r.eq,{ltr:true,size:18,bg:r.bg});});

  // Stage 2: Q2 (4 fractions — three = 2/3, one = 3/4)
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'پرسش ۲: کدام یک از این چهار کسر نامساوی است؟',{size:15,bg:'#fff5f5'});
  var q2=[
   {x:540,y:180,eq:'۳۲/۴۸ = ۲/۳',sub:'صورت و مخرج تقسیم بر ۱۶ ✓',odd:false,n:'شانزده می‌شود دو سوم'},
   {x:220,y:180,eq:'۱۲/۱۸ = ۲/۳',sub:'صورت و مخرج تقسیم بر ۶ ✓',odd:false,n:'شش می‌شود دو سوم'},
   {x:540,y:290,eq:'۸/۱۲ = ۲/۳',sub:'صورت و مخرج تقسیم بر ۴ ✓',odd:false,n:'چهار می‌شود دو سوم'},
   {x:220,y:290,eq:'۹/۱۲ = ۳/۴',sub:'متفاوت ✗ (تقسیم بر ۳)',odd:true,n:'می‌شود سه چهارم'}
  ];
  var q2Els=q2.map(function(o){
   var c=K.card(sv,st2,286,94,{stroke:o.odd?'#e03131':'#2b8a3e',r:15});K.at(c,o.x,o.y);
   K.rr(c,-143,-47,286,94,15,o.odd?'#fff5f5':'#d3f9d8',o.odd?'#e03131':'#2b8a3e',o.odd?3:2);
   T(c,0,-14,o.eq,{size:22,ltr:true,w:900,fill:o.odd?'#c92a2a':'#17614f'});
   T(c,0,24,o.sub,{size:13,w:900,fill:o.odd?'#e03131':'#2b8a3e'});
   return c;
  });
  var q2Ver=tag(sv,st2,'سه کسر برابر دوسوم‌اند؛ کسر نامساوی نه دوازدهم است!',{size:16,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پنج مورد پرسش اول',.5),a2=cue(P,cx,1,'حالا پرسش دوم، پیدا کردن کسر نامساوی:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(st1Hdr,380,102,a1);q1.forEach(function(r,i){pop(q1Els[i],r.x,r.y,cue(P,cx,1,r.n));});}
   op(st2,a2);
   if(a2>0){
    pop(st2Hdr,380,102,a2);
    q2.forEach(function(o,i){op(q2Els[i],cue(P,cx,1,o.n));});
    pop(q2Ver,380,388,cue(P,cx,1,'نه دوازدهم یعنی سه چهارم است'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 7: تمرین‌های ۱ و ۲ ص۷۰ — سه ضرب مخلوط + مساحت تقریبی و دقیق زمین
 function p70Ex12(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,148,{stroke:'#7048e8',r:16});K.at(c1,540,224);
  T(c1,0,-44,'تمرین ۱: ضرب و ساده‌کردن',{size:16,w:900,fill:'#5f3dc4'});
  T(c1,0,-4,'(۴ + ۲/۵) × (۲ + ۳/۴)',{size:16,ltr:true,w:900,fill:C.ink});
  T(c1,0,34,'۷/۸ × (۳ + ۱/۲) , (۲ + ۱/۳) × (۱ + ۱/۵)',{size:12,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,148,{stroke:'#2b8a3e',r:16});K.at(c2,220,224);
  T(c2,0,-44,'تمرین ۲: مساحت زمین مستطیل',{size:16,w:900,fill:'#2b8a3e'});
  T(c2,0,-4,'(۹ + ۳/۴) × (۵ + ۱/۴)',{size:17,ltr:true,w:900,fill:C.ink});
  T(c2,0,36,'الف) تقریبی   |   ب) دقیق',{size:14,w:700,fill:'#17614f'});
  var iHint=tag(sv,intro,'هر ضلع زمین به کدام عدد کامل نزدیک‌تر است؟',{size:17,bg:'#fff3bf'});

  var traySpec=[['تمرین ۱','۱۲ + ۱/۱۰  ,  ۲ + ۴/۵',165,'دو و چهار پنجم'],['تقریب زمین','۱۰ × ۵ = ۵۰',415,'پنجاه مترمربع'],['مساحت دقیق','۵۱ + ۳/۱۶',625,'پنجاه و یک و سه شانزدهم مترمربع']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 1 (3 products)
  var st1=g(layer);
  var st1Hdr=tag(sv,st1,'تمرین ۱: سه ضرب عدد مخلوط و ساده‌کردن',{size:15,bg:'#f3f0ff'});
  var e1=[
   {y:168,eq:'۲۲/۵ × ۱۱/۴ = ۱۲۱/۱۰ = ۱۲ + ۱/۱۰',col:'#7048e8',bg:'#f3f0ff',n:'دوازده و یک دهم است'},
   {y:258,eq:'۷/۸ × ۷/۲ = ۴۹/۱۶ = ۳ + ۱/۱۶',col:'#1971c2',bg:'#e7f5ff',n:'سه و یک شانزدهم'},
   {y:348,eq:'۷/۳ × ۶/۵ = ۱۴/۵ = ۲ + ۴/۵',col:'#2b8a3e',bg:'#d3f9d8',n:'دو و چهار پنجم'}
  ];
  var e1Els=e1.map(function(r){
   var c=K.card(sv,st1,600,74,{stroke:r.col,r:15});K.at(c,380,r.y);
   K.rr(c,-300,-37,600,74,15,r.bg,r.col,2.2);
   T(c,0,2,r.eq,{size:20,ltr:true,w:900,fill:C.ink});
   return c;
  });

  // Stage 2: Ex 2 (Approximate vs Exact land area)
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'تمرین ۲: زمین مستطیل با طول ۹ و سه‌چهارم و عرض ۵ و یک‌چهارم متر',{size:14,bg:'#ebfbee'});
  var lA=K.card(sv,st2,290,170,{stroke:'#e67700',r:16});K.at(lA,540,232);
  K.rr(lA,-145,-85,290,170,16,'#fff9db','#e67700',2.2);
  T(lA,0,-52,'الف) مساحت تقریبی',{size:17,w:900,fill:'#d9480f'});
  T(lA,0,-8,'۹ + ۳/۴ ≈ ۱۰   ,   ۵ + ۱/۴ ≈ ۵',{size:15,ltr:true,w:900,fill:C.ink});
  T(lA,0,42,'۱۰ × ۵ = ۵۰',{size:24,ltr:true,w:900,fill:'#d9480f'});

  var lB=K.card(sv,st2,290,170,{stroke:'#2b8a3e',r:16});K.at(lB,220,232);
  K.rr(lB,-145,-85,290,170,16,'#ebfbee','#2b8a3e',2.4);
  T(lB,0,-52,'ب) مساحت دقیق',{size:17,w:900,fill:'#2b8a3e'});
  T(lB,0,-8,'۳۹/۴ × ۲۱/۴ = ۸۱۹/۱۶',{size:17,ltr:true,w:900,fill:C.ink});
  T(lB,0,42,'۸۱۹/۱۶ = ۵۱ + ۳/۱۶',{size:21,ltr:true,w:900,fill:'#17614f'});

  var lCmp=tag(sv,st2,'۵۱ + ۳/۱۶   ≈   ۵۰',{ltr:true,size:22,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول سه ضرب تمرین اول',.5),a2=cue(P,cx,1,'حالا تمرین دوم، مساحت زمین مستطیل:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(st1Hdr,380,102,a1);e1.forEach(function(r,i){op(e1Els[i],cue(P,cx,1,r.n));});}
   op(st2,a2);
   if(a2>0){
    pop(st2Hdr,380,102,a2);
    op(lA,cue(P,cx,1,'پنجاه مترمربع'));
    op(lB,cue(P,cx,1,'پنجاه و یک و سه شانزدهم مترمربع'));
    pop(lCmp,380,374,cue(P,cx,1,'چقدر به تقریب پنجاه نزدیک بود'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 8: تمرین‌های ۳ تا ۷ ص۷۱ — نزدیک‌ترین به نیم، مساوی سه‌چهارم، ساده‌کردن و کسر مساوی
 function p71Ex34567(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,620,196,{stroke:'#7048e8',r:16});K.at(ic,380,232);
  T(ic,0,-62,'تمرین ۳: کدام کسر به یک‌دوم نزدیک‌تر است؟',{size:16,w:900,fill:'#5f3dc4'});
  T(ic,0,-20,'تمرین ۴: کدام کسرها پس از ساده‌کردن مساوی سه‌چهارم‌اند؟',{size:15,w:900,fill:'#2b8a3e'});
  T(ic,0,22,'تمرین ۵ و ۶: ساده‌کردن ضرب کسرها و ضرب کسر در عدد',{size:15,w:900,fill:'#1971c2'});
  T(ic,0,64,'تمرین ۷: نوشتن سه کسر مساوی شش‌هشتم',{size:16,w:900,fill:'#d9480f'});
  var iHint=tag(sv,intro,'اول خودت هر پنج تمرین پایانی صفحه ۷۱ را با ساده‌کردن حل کن',{size:15,bg:'#fff3bf'});

  var traySpec=[['تمرین ۳','۵/۸ ≈ ۱/۲',150,'نزدیک‌ترین کسر به یک دوم، پنج هشتم است'],['تمرین ۴','۳۰/۴۰ = ۳/۴',385,'فقط الف مساوی سه چهارم است'],['تمرین ۵','۱۵/۸  ,  ۱۶/۲۱',615,'شانزده بیست‌ویکم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 3 number line from 4/8 (=1/2) to 8/8 (=1)
  var st1=g(layer);
  var nl=g(st1);
  S(nl,'line',{x1:120,y1:206,x2:640,y2:206,stroke:C.ink,'stroke-width':3});
  // ticks 4/8, 5/8, 6/8, 7/8, 8/8 (step=120px)
  var tks=[[4,'۴/۸ = ۱/۲','#1971c2'],[5,'۵/۸','#2b8a3e'],[6,'۶/۸ = ۱۲/۱۶','#7048e8'],[7,'۷/۸','#e03131'],[8,'۸/۸ = ۱','#495057']];
  tks.forEach(function(tk,i){
   var tx=140+i*120;
   S(nl,'line',{x1:tx,y1:198,x2:tx,y2:214,stroke:tk[2],'stroke-width':2.6});
   S(nl,'circle',{cx:tx,cy:206,r:i===1?8:6,fill:tk[2]});
   T(nl,tx,i%2===0?238:174,tk[1],{size:15,ltr:true,w:900,fill:tk[2]});
  });
  // 20/25 = 4/5 = 6.4/8 -> tx = 140 + 2.4*120 = 428
  S(nl,'circle',{cx:428,cy:206,r:6,fill:'#d9480f'});
  T(nl,428,150,'۲۰/۲۵ = ۴/۵',{size:13,ltr:true,w:900,fill:'#d9480f'});
  // arc 4/8 -> 5/8 showing distance 1/8
  S(nl,'path',{d:'M140 202 Q200 166 260 202',fill:'none',stroke:'#2b8a3e','stroke-width':3});
  var e3Eq=tag(sv,st1,'۵/۸ − ۴/۸ = ۱/۸',{ltr:true,size:21,bg:'#d3f9d8'});
  var e3Win=tag(sv,st1,'نزدیک‌ترین کسر به یک‌دوم، پنج‌هشتم است!',{size:17,bg:'#fff3bf'});

  // Stage 2: Ex 4 (4 fractions compared to 3/4)
  var st2=g(layer);
  var st2Hdr=tag(sv,st2,'تمرین ۴: مقایسهٔ چهار کسر با سه‌چهارم پس از ساده‌کردن',{size:15,bg:'#ebfbee'});
  var f4=[
   {x:540,y:190,lbl:'الف',eq:'۳۰/۴۰ = ۳/۴',sub:'مساوی سه‌چهارم ✓',ok:true,n:'دقیقاً برابر سه چهارم است'},
   {x:220,y:190,lbl:'ب',eq:'۱۶/۲۴ = ۲/۳',sub:'برابر دوسوم ✗',ok:false,n:'شانزده بیست‌وچهارم'},
   {x:540,y:310,lbl:'پ',eq:'۳۰/۴۵ = ۲/۳',sub:'برابر دوسوم ✗',ok:false,n:'سی چهل‌وپنجم'},
   {x:220,y:310,lbl:'ت',eq:'۲۴/۳۶ = ۲/۳',sub:'برابر دوسوم ✗',ok:false,n:'بیست و چهار سی‌وششم'}
  ];
  var f4Els=f4.map(function(o){
   var c=K.card(sv,st2,286,98,{stroke:o.ok?'#2b8a3e':'#adb5bd',r:15});K.at(c,o.x,o.y);
   K.rr(c,-143,-49,286,98,15,o.ok?'#d3f9d8':'#f8f9fa',o.ok?'#2b8a3e':'#adb5bd',o.ok?3:1.8);
   T(c,114,-22,o.lbl,{size:15,w:900,fill:o.ok?'#2b8a3e':'#495057'});
   T(c,-10,-12,o.eq,{size:22,ltr:true,w:900,fill:o.ok?'#17614f':C.ink});
   T(c,0,26,o.sub,{size:14,w:900,fill:o.ok?'#2b8a3e':'#e03131'});
   return c;
  });

  // Stage 3: Ex 5, Ex 6, Ex 7
  var st3=g(layer);
  var st3Hdr=tag(sv,st3,'تمرین‌های ۵، ۶ و ۷: ساده‌کردن ضرب‌ها و کسرهای مساوی',{size:15,bg:'#e7f5ff'});
  var e5a=tag(sv,st3,'(۱۲ × ۵) / (۸ × ۴) = ۱۵/۸ = ۱ + ۷/۸',{ltr:true,size:16,bg:'#e7f5ff'});
  var e5b=tag(sv,st3,'۸/۱۲ × ۱۶/۱۴ = ۲/۳ × ۸/۷ = ۱۶/۲۱',{ltr:true,size:16,bg:'#f3f0ff'});
  var e6a=tag(sv,st3,'۱/۵ × ۲۰ = ۴',{ltr:true,size:17,bg:'#d3f9d8'});
  var e6b=tag(sv,st3,'۲/۹ × ۹ = ۲',{ltr:true,size:17,bg:'#d3f9d8'});
  var e6c=tag(sv,st3,'۱/۸ × ۱۲ = ۳/۲ = ۱ + ۱/۲',{ltr:true,size:16,bg:'#d3f9d8'});
  var e7=tag(sv,st3,'۶/۸ = ۳/۴ = ۱۲/۱۶ = ۱۸/۲۴',{ltr:true,size:20,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین سوم، نزدیک‌ترین کسر به یک دوم:',.5),a2=cue(P,cx,1,'حالا تمرین چهارم، مقایسه با سه چهارم:',.5),a3=cue(P,cx,1,'حالا تمرین پنجم:',.5);
   op(intro,1-a1);pop(iHint,380,396,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(nl,a1);pop(e3Eq,380,308,cue(P,cx,1,'فقط یک هشتم از چهار هشتم'));
    pop(e3Win,380,378,cue(P,cx,1,'نزدیک‌ترین کسر به یک دوم، پنج هشتم است'));
   }
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){pop(st2Hdr,380,102,a2);f4.forEach(function(o,i){op(f4Els[i],cue(P,cx,1,o.n));});}
   op(st3,a3);
   if(a3>0){
    pop(st3Hdr,380,98,a3);
    pop(e5a,380,152,cue(P,cx,1,'یک و هفت هشتم'));
    pop(e5b,380,214,cue(P,cx,1,'شانزده بیست‌ویکم'));
    pop(e6a,590,284,cue(P,cx,1,'بیست پنجم یعنی چهار'));
    pop(e6b,405,284,cue(P,cx,1,'با خط‌زدن نه برابر دو'));
    pop(e6c,185,284,cue(P,cx,1,'یک و یک دوم'));
    pop(e7,380,360,cue(P,cx,1,'و تمرین هفتم:'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 9: جمع‌بندی و پایان درس ۵ — ضرب مخلوط و ساده‌کردن
 function p71Outro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var rules=[
   {y:134,num:'۱',txt:'برای ضرب عددهای مخلوط، اول هر دو را به کسر تبدیل کن.',col:'#1971c2',bg:'#e7f5ff',n:'اول، برای ضرب'},
   {y:222,num:'۲',txt:'همیشه پیش از ضرب، صورت و مخرج را با شمارندهٔ مشترک ساده کن.',col:'#2b8a3e',bg:'#d3f9d8',n:'دوم، اگر صورت'},
   {y:310,num:'۳',txt:'تقسیم صورت و مخرج بر بزرگ‌ترین شمارندهٔ مشترک، کوتاه‌ترین راه است.',col:'#7048e8',bg:'#f3f0ff',n:'سوم، در ساده‌کردن'}
  ];
  var rCards=rules.map(function(r){
   var c=K.card(sv,layer,640,70,{stroke:r.col,r:16});K.at(c,380,r.y);
   K.rr(c,-320,-35,640,70,16,r.bg,r.col,2.2);
   S(c,'circle',{cx:282,cy:0,r:20,fill:r.col});T(c,282,2,r.num,{size:19,w:900,fill:'#fff'});
   T(c,-20,2,r.txt,{size:15,w:900,fill:C.ink});return c;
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

 return {p66Intro:p66Intro,p66Act:p66Act,p67Cls:p67Cls,p6768Act:p6768Act,p68Cls:p68Cls,p69Act:p69Act,p70Cls:p70Cls,p70Ex12:p70Ex12,p71Ex34567:p71Ex34567,p71Outro:p71Outro};
});
