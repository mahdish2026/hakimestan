/* پیش‌نمایش غیرمنتشرشدهٔ درس ۴ فصل دوم: تقسیم کسرها (صفحه‌های ۵۹ تا ۶۵)؛ نیازمند بازبینی شنیداری. */
MATHFILM.anims(function(K){
 'use strict';
 var S=K.S,T=K.T,g=K.g,op=K.op,pop=K.pop,C=K.C;
 function title(sv,cx){var bd=K.board(sv),cap=K.chip(sv,sv,cx.scene.name,{size:20,bg:C.teal,fill:'#fff',stroke:'none'});return function(P,x){bd.set(x.clk);pop(cap,380,46,P(0,0,.6));};}
 function tag(sv,par,text,opts){opts=opts||{};return K.chip(sv,par,text,{size:opts.size||20,ltr:!!opts.ltr,bg:opts.bg||'#e7f5ff',fill:opts.fill||C.ink,stroke:'none'});}
 function cue(P,cx,k,needle,d){return P(k,K.when(cx,k,needle),d||.7);}
 function pieN(par,cx,cy,r,n,cols,stroke){
  var cg=g(par),step=360/n;
  for(var i=0;i<n;i++){
   var a0=(-90+i*step)*Math.PI/180,a1=(-90+(i+1)*step)*Math.PI/180;
   var x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
   S(cg,'path',{d:'M'+cx+' '+cy+' L'+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+r+' '+r+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' Z',fill:cols[i]||'#fff',stroke:stroke||'#e64980','stroke-width':1.8});
  }
  return cg;
 }

 // Scene 0: شروع درس ۴ — تقسیم کسرها (ص۵۹–۶۵)
 function p59Intro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var hero=K.card(sv,layer,620,136,{stroke:'#0ca678',r:18});K.at(hero,380,174);
  T(hero,0,-38,'درس چهارم فصل دوم: تقسیم کسرها',{size:21,w:900,fill:'#0ca678'});
  T(hero,0,4,'صفحه‌های ۵۹ تا ۶۵ ریاضی پنجم — آموزگار: مهدی شریفیان',{size:16,w:700,fill:C.ink});
  T(hero,0,42,'۵ ÷ ۳     |     ۱/۳ ÷ ۲     |     ۵ ÷ ۱/۲',{size:20,ltr:true,w:900,fill:'#1971c2'});

  var cards=[
   {x:572,lbl:'عدد بر عدد',sub:'کلوچه، پارچه، شیر',eq:'۵ ÷ ۳ = ۵/۳',col:'#c2255c',bg:'#fff0f6',n:'تقسیم کلوچه‌ها'},
   {x:380,lbl:'کسر بر عدد',sub:'سالن ورزشی و کیک',eq:'۱/۳ ÷ ۲ = ۱/۶',col:'#2b8a3e',bg:'#d3f9d8',n:'سالن‌های ورزشی'},
   {x:188,lbl:'عدد بر کسر واحد',sub:'ساندویچ و فرودگاه',eq:'۵ ÷ ۱/۲ = ۱۰',col:'#1971c2',bg:'#e7f5ff',n:'ساندویچ‌های هانیه'}
  ];
  var cEls=cards.map(function(cd){
   var c=K.card(sv,layer,178,122,{stroke:cd.col,r:16});K.at(c,cd.x,332);
   K.rr(c,-89,-61,178,122,16,cd.bg,cd.col,2.2);
   T(c,0,-36,cd.lbl,{size:15,w:900,fill:cd.col});
   T(c,0,-6,cd.sub,{size:13,w:700,fill:C.ink});
   T(c,0,34,cd.eq,{size:17,ltr:true,w:900,fill:C.ink});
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

 // Scene 1: فعالیت ص۵۹ — ۵ کلوچه ÷ ۳ نفر و ۷ متر پارچه ÷ ۴ نفر
 function p59Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,126,{stroke:'#e64980',r:16});K.at(c1,540,224);
  T(c1,0,-28,'فعالیت ۱: تقسیم ۵ کلوچه میان ۳ نفر',{size:16,w:900,fill:'#c2255c'});T(c1,0,18,'۵ ÷ ۳ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,126,{stroke:'#1971c2',r:16});K.at(c2,220,224);
  T(c2,0,-28,'فعالیت ۲: تقسیم ۷ متر پارچه میان ۴ نفر',{size:15,w:900,fill:'#1971c2'});T(c2,0,18,'۷ ÷ ۴ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'از هر کلوچه و هر متر پارچه چه سهمی به یک نفر می‌رسد؟',{size:17,bg:'#fff3bf'});

  var traySpec=[['کلوچه‌ها','۵ ÷ ۳ = ۱ + ۲/۳',215,'یک و دو سوم کلوچه'],['پارچه','۷ ÷ ۴ = ۱ + ۳/۴',545,'یک و سه چهارم متر']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 5 cookies split in thirds (1 pink slice from each = 5 * 1/3)
  var st1=g(layer);
  var cookies=g(st1);
  for(var k=0;k<5;k++)pieN(cookies,148+k*116,174,40,3,['#f783ac','#ffe3ec','#ffe3ec'],'#c2255c');
  var cLbl=tag(sv,st1,'سهم هر نفر: از هر کلوچه یک سوم ← ۵ تا یک سوم',{size:17,bg:'#fff0f6'});
  var cEq=tag(sv,st1,'۵ ÷ ۳ = ۵ × ۱/۳ = ۵/۳ = ۱ + ۲/۳',{ltr:true,size:22,bg:'#d3f9d8'});cEq.setAttribute('data-t59-res','');

  // Stage 2: 7-meter cloth strip (28 quarter-cells, first cell of each meter blue!) + rule
  var st2=g(layer);
  var cloth=g(st2);
  for(var m=0;m<7;m++){
   for(var q=0;q<4;q++){
    var cx0=100+(m*4+q)*20;
    K.rr(cloth,cx0,136,18,46,2,q===0?'#74c0fc':'#f8f9fa',q===0?'#1971c2':'#adb5bd',1.4);
   }
   if(m>0)S(cloth,'line',{x1:100+m*80-1,y1:128,x2:100+m*80-1,y2:190,stroke:'#343a40','stroke-width':2});
  }
  T(cloth,380,208,'۷ متر پارچه: از هر متر یک چهارم ← ۷ تا یک چهارم',{size:16,w:900,fill:'#1971c2'});
  var pEq=tag(sv,st2,'۷ ÷ ۴ = ۷ × ۱/۴ = ۷/۴ = ۱ + ۳/۴',{ltr:true,size:22,bg:'#d3f9d8'});
  var rChip=tag(sv,st2,'÷ ۲  →  × ۱/۲       |       ÷ ۵  →  × ۱/۵',{ltr:true,size:19,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول فعالیت کلوچه‌ها',.5),a2=cue(P,cx,1,'حالا فعالیت دوم، هفت متر پارچه',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(cookies,a1);pop(cLbl,380,256,cue(P,cx,1,'پنج تا یک سوم'));pop(cEq,380,342,cue(P,cx,1,'یک و دو سوم کلوچه'));}
   op(st2,a2);
   if(a2>0){
    op(cloth,a2);pop(pEq,380,286,cue(P,cx,1,'یک و سه چهارم متر'));
    pop(rChip,380,368,cue(P,cx,1,'در یک دوم ضرب کنیم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 2: کار در کلاس ص۶۰ — ۲ لیتر شیر ÷ ۵ و تبدیل ۴ تقسیم به کسر
 function p60Cls(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,590,164,{stroke:'#1971c2',r:16});K.at(ic,380,234);
  T(ic,0,-38,'پرسش ۱: ۲ لیتر شیر میان ۵ نفر',{size:19,w:900,fill:'#1971c2'});
  T(ic,0,8,'پرسش ۲: تبدیل چهار تقسیم به ضرب و کسر',{size:18,w:700,fill:C.ink});
  T(ic,0,50,'۹ ÷ ۴   ,   ۳ ÷ ۴   ,   ۶ ÷ ۷   ,   ۳ ÷ ۶',{size:19,ltr:true,w:900,fill:'#2b8a3e'});
  var iHint=tag(sv,intro,'اول خودت هر دو پرسش صفحه ۶۰ را حل کن',{size:18,bg:'#fff3bf'});

  var traySpec=[['شیر','۲/۵',155,'دو پنجم لیتر شیر'],['۹ ÷ ۴','۹/۴',385,'برابر نه چهارم است'],['۳ ÷ ۶','۳/۶ = ۱/۲',610,'برابر یک دوم می‌شود']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,ltr:/[÷\/]/.test(ts[0]),w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 2 milk bottles divided into 5 parts each
  var st1=g(layer);
  var btls=g(st1);
  [270,490].forEach(function(bx){
   K.rr(btls,bx-22,108,44,18,5,'#a5d8ff','#1971c2',2);
   for(var seg=0;seg<5;seg++){
    var sy=128+seg*34;
    K.rr(btls,bx-40,sy,80,32,4,seg===4?'#74c0fc':'#f8f9fa','#1971c2',2);
   }
   T(btls,bx,280,'۱/۵',{size:18,ltr:true,w:900,fill:'#1864ab'});
  });
  var mEq=tag(sv,st1,'۲ ÷ ۵ = ۲ × ۱/۵ = ۲/۵',{ltr:true,size:24,bg:'#d3f9d8'});

  // Stage 2: 4 division-to-fraction cards
  var st2=g(layer);
  var rows=[
   {x:540,y:168,eq:'۹ ÷ ۴ = ۹ × ۱/۴ = ۹/۴',bg:'#d3f9d8',n:'برابر نه چهارم است'},
   {x:220,y:168,eq:'۳ ÷ ۴ = ۳ × ۱/۴ = ۳/۴',bg:'#ffe8cc',n:'برابر سه چهارم است'},
   {x:540,y:276,eq:'۶ ÷ ۷ = ۶ × ۱/۷ = ۶/۷',bg:'#f3f0ff',n:'برابر شش هفتم است'},
   {x:220,y:276,eq:'۳ ÷ ۶ = ۳ × ۱/۶ = ۳/۶ = ۱/۲',bg:'#e7f5ff',n:'برابر یک دوم می‌شود'}
  ];
  var rEls=rows.map(function(r){return tag(sv,st2,r.eq,{ltr:true,size:17,bg:r.bg});});
  var note=tag(sv,st2,'خط کسری همان علامت تقسیم است!',{size:18,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پرسش شیر:',.5),a2=cue(P,cx,1,'حالا پرسش دوم، تبدیل تقسیم به ضرب',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(btls,a1);pop(mEq,380,360,cue(P,cx,1,'دو پنجم لیتر شیر'));}
   op(st2,a2);
   if(a2>0){
    rows.forEach(function(r,i){pop(rEls[i],r.x,r.y,cue(P,cx,1,r.n));});
    pop(note,380,368,cue(P,cx,1,'خط کسری همان علامت تقسیم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 3: فعالیت ص۶۱ — سالن ورزشی (۱/۳ ÷ ۲ = ۱/۶) و کاغذ رنگی (۱/۴ ÷ ۳ = ۱/۱۲)
 function p61Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,126,{stroke:'#2b8a3e',r:16});K.at(c1,540,224);
  T(c1,0,-28,'فعالیت ۱: دو سالن در یک‌سوم زمین',{size:15,w:900,fill:'#2b8a3e'});T(c1,0,18,'۱/۳ ÷ ۲ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,126,{stroke:'#7048e8',r:16});K.at(c2,220,224);
  T(c2,0,-28,'فعالیت ۲: یک‌چهارم متر به ۳ تکه',{size:15,w:900,fill:'#5f3dc4'});T(c2,0,18,'۱/۴ ÷ ۳ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'وقتی یک کسر را بر یک عدد تقسیم می‌کنیم، سهم چه تغییری می‌کند؟',{size:16,bg:'#fff3bf'});

  var traySpec=[['سالن ورزشی','۱/۳ ÷ ۲ = ۱/۶',215,'یک ششم کل زمین'],['کاغذ رنگی','۱/۴ ÷ ۳ = ۱/۱۲',545,'برابر یک دوازدهم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Gym land 3x2 grid
  var st1=g(layer);
  var gymBase=g(st1),gymSplit=g(st1);
  for(var c=0;c<3;c++)K.rr(gymBase,185+c*130,124,126,120,6,c===0?'#d3f9d8':'#f8f9fa','#2b8a3e',2.2);
  K.rr(gymSplit,185,124,126,58,6,'#69db7c','#2b8a3e',2.8);
  S(gymSplit,'line',{x1:180,y1:184,x2:575,y2:184,stroke:'#e03131','stroke-width':3,'stroke-dasharray':'8 5'});
  T(gymSplit,248,154,'۱/۶',{size:22,ltr:true,w:900,fill:'#17614f'});
  var gEq=tag(sv,st1,'۱/۳ ÷ ۲ = ۱/۳ × ۱/۲ = ۱/۶',{ltr:true,size:23,bg:'#d3f9d8'});

  // Stage 2: Colored paper strip (1 meter = 4 quarters = 12 twelfths)
  var st2=g(layer);
  var pBase=g(st2),pCut=g(st2);
  for(var q=0;q<4;q++)K.rr(pBase,110+q*135,146,132,68,5,q===0?'#e5dbff':'#f8f9fa','#7048e8',2.2);
  for(var tw=0;tw<12;tw++)S(pCut,'line',{x1:110+tw*45,y1:146,x2:110+tw*45,y2:214,stroke:'#7048e8','stroke-width':tw%3===0?2.4:1.6,'stroke-dasharray':tw%3===0?'none':'5 4'});
  K.rr(pCut,110,146,44,68,4,'#b197fc','#5f3dc4',2.6);
  T(pCut,132,180,'۱/۱۲',{size:14,ltr:true,w:900,fill:'#fff'});
  var pEq=tag(sv,st2,'۱/۴ ÷ ۳ = ۱/۴ × ۱/۳ = ۱/۱۲',{ltr:true,size:23,bg:'#d3f9d8'});
  var pRule=tag(sv,st2,'تقسیم بر عدد طبیعی غیرصفر: ضرب در کسر واحد آن',{size:16,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول فعالیت سالن‌های ورزشی',.5),a2=cue(P,cx,1,'حالا فعالیت دوم، کاغذ رنگی:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(gymBase,a1);op(gymSplit,cue(P,cx,1,'خط افقی وسط زمین'));pop(gEq,380,330,cue(P,cx,1,'روش ناهید:'));}
   op(st2,a2);
   if(a2>0){
    op(pBase,a2);op(pCut,cue(P,cx,1,'دوازده قسمت مساوی'));
    pop(pEq,380,296,cue(P,cx,1,'برابر یک دوازدهم است'));
    pop(pRule,380,374,cue(P,cx,1,'قاعدهٔ طلایی هنوز برقرار است'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 4: کار در کلاس ص۶۲ — ۲/۵ کیک ÷ ۴ و ۴ تقسیم کسر بر عدد
 function p62Cls(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,590,164,{stroke:'#e67700',r:16});K.at(ic,380,234);
  T(ic,0,-38,'پرسش ۱: دو پنجم یک کیک به ۴ قسمت مساوی',{size:18,w:900,fill:'#d9480f'});
  T(ic,0,8,'پرسش ۲: تبدیل چهار تقسیم کسر بر عدد به ضرب',{size:17,w:700,fill:C.ink});
  T(ic,0,50,'۳/۸ ÷ ۴  ,  ۷/۵ ÷ ۲  ,  ۲/۳ ÷ ۶  ,  ۱/۹ ÷ ۳',{size:17,ltr:true,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'اول خودت هر دو پرسش را با ضرب در کسر واحد حل کن',{size:17,bg:'#fff3bf'});

  var traySpec=[['کیک','۲/۵ ÷ ۴ = ۱/۱۰',150,'همان یک دهم می‌شود'],['۲/۳ ÷ ۶','۲/۱۸ = ۱/۹',385,'برابر یک نهم می‌شود'],['۱/۹ ÷ ۳','۱/۲۷',615,'یک بیست‌وهفتم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,ltr:/[÷\/]/.test(ts[0]),w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 10-slice cake showing 2/5 split into 4 tenths (1/10 each)
  var st1=g(layer);
  var cake=pieN(st1,380,206,78,10,['#ffd43b','#ffd43b','#ffd43b','#ffd43b','#fff','#fff','#fff','#fff','#fff','#fff'],'#e67700');
  var cEq=tag(sv,st1,'۲/۵ ÷ ۴ = ۲/۵ × ۱/۴ = ۲/۲۰ = ۱/۱۰',{ltr:true,size:22,bg:'#d3f9d8'});

  // Stage 2: 4 classwork-2 cards
  var st2=g(layer);
  var rows=[
   {x:540,y:168,eq:'۳/۸ ÷ ۴ = ۳/۸ × ۱/۴ = ۳/۳۲',bg:'#d3f9d8',n:'سه سی‌ودوم است'},
   {x:220,y:168,eq:'۷/۵ ÷ ۲ = ۷/۵ × ۱/۲ = ۷/۱۰',bg:'#ffe8cc',n:'هفت دهم است'},
   {x:540,y:276,eq:'۲/۳ ÷ ۶ = ۲/۱۸ = ۱/۹',bg:'#f3f0ff',n:'برابر یک نهم می‌شود'},
   {x:220,y:276,eq:'۱/۹ ÷ ۳ = ۱/۹ × ۱/۳ = ۱/۲۷',bg:'#e7f5ff',n:'یک بیست‌وهفتم است'}
  ];
  var rEls=rows.map(function(r){return tag(sv,st2,r.eq,{ltr:true,size:17,bg:r.bg});});
  var note=tag(sv,st2,'مخرج در عدد ضرب شد و هر سهم کوچک‌تر شد!',{size:17,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پرسش کیک:',.5),a2=cue(P,cx,1,'حالا چهار عبارت پرسش دوم:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(cake,a1);pop(cEq,380,342,cue(P,cx,1,'همان یک دهم می‌شود'));}
   op(st2,a2);
   if(a2>0){
    rows.forEach(function(r,i){pop(rEls[i],r.x,r.y,cue(P,cx,1,r.n));});
    pop(note,380,368,cue(P,cx,1,'سهم کوچک‌تر شد'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 5: ص۶۲ و ۶۳ — تقسیم عدد بر کسر واحد (ساندویچ‌های هانیه، روبان، فرودگاه و ۵ عبارت)
 function p62Unit(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,600,176,{stroke:'#0ca678',r:16});K.at(ic,380,236);
  T(ic,0,-50,'فعالیت ۱ ص۶۲: ۵ ساندویچ، هر نفر نصف ← چند مهمان؟',{size:17,w:900,fill:'#0ca678'});
  T(ic,0,-4,'فعالیت ۲ ص۶۳: ۳ متر روبان به قطعات یک‌چهارم متری',{size:16,w:900,fill:'#7048e8'});
  T(ic,0,42,'کار در کلاس ص۶۳: هر ربع ساعت یک هواپیما در ۲ ساعت',{size:16,w:700,fill:'#1971c2'});
  var iHint=tag(sv,intro,'در پنج ساندویچ چند تا یک دوم وجود دارد؟',{size:18,bg:'#fff3bf'});

  var traySpec=[['ساندویچ‌ها','۵ ÷ ۱/۲ = ۱۰',150,'مساوی ده'],['روبان','۳ ÷ ۱/۴ = ۱۲',385,'مساوی دوازده'],['فرودگاه','۲ ÷ ۱/۴ = ۸',615,'هشت هواپیما']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 5 halved sandwiches + 3-meter ribbon (12 quarters)
  var st1=g(layer);
  var sw=g(st1);
  for(var s=0;s<5;s++){
   var sx=115+s*112;
   K.rr(sw,sx,118,46,44,10,'#ffd43b','#e67700',2);K.rr(sw,sx+50,118,46,44,10,'#ffe066','#e67700',2);
   T(sw,sx+23,140,'۱/۲',{size:13,ltr:true,w:900,fill:'#7c2d12'});T(sw,sx+73,140,'۱/۲',{size:13,ltr:true,w:900,fill:'#7c2d12'});
  }
  var eqS=tag(sv,st1,'۵ ÷ ۱/۲ = ۵ × ۲ = ۱۰',{ltr:true,size:22,bg:'#d3f9d8'});
  var rib=g(st1);
  for(var rb=0;rb<12;rb++)K.rr(rib,116+rb*44,282,40,36,4,'#e5dbff','#7048e8',1.8);
  var eqR=tag(sv,st1,'۳ ÷ ۱/۴ = ۳ × ۴ = ۱۲',{ltr:true,size:22,bg:'#f3f0ff'});

  // Stage 2: Airport (2 hours -> 8 quarter-hours) + 5 Classwork-2 calculations
  var st2=g(layer);
  var air=g(st2);
  S(air,'line',{x1:110,y1:142,x2:650,y2:142,stroke:'#1971c2','stroke-width':3});
  for(var qh=0;qh<=8;qh++){
   var qx=130+qh*62;
   S(air,'line',{x1:qx,y1:134,x2:qx,y2:150,stroke:'#1971c2','stroke-width':qh%4===0?3:1.8});
   if(qh>0)S(air,'circle',{cx:qx-31,cy:124,r:8,fill:'#74c0fc',stroke:'#1971c2','stroke-width':1.6});
   if(qh%4===0)T(air,qx,168,String(qh/4),{size:14,ltr:true,w:900,fill:'#1971c2'});
  }
  var eqA=tag(sv,st2,'۲ ÷ ۱/۴ = ۲ × ۴ = ۸',{ltr:true,size:20,bg:'#e7f5ff'});
  var c5=[
   {x:580,y:284,t:'۷ ÷ ۱/۵ = ۳۵',n:'سی و پنج'},
   {x:380,y:284,t:'۱۲ ÷ ۱/۳ = ۳۶',n:'سی و شش'},
   {x:180,y:284,t:'۶ ÷ ۱/۹ = ۵۴',n:'پنجاه و چهار'},
   {x:490,y:346,t:'۴ ÷ ۱/۸ = ۳۲',n:'سی و دو'},
   {x:270,y:346,t:'۱ ÷ ۱/۴ = ۴',n:'یک ضربدر چهار'}
  ];
  var c5Els=c5.map(function(it){return tag(sv,st2,it.t,{ltr:true,size:16,bg:'#d3f9d8'});});
  var bigRule=tag(sv,st2,'در این مثال‌های مثبت، تقسیم بر کسر واحدِ کوچک‌تر از یک، حاصل را بزرگ‌تر می‌کند',{size:15,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول ساندویچ‌های هانیه:',.5),a2=cue(P,cx,1,'سوم، فرودگاه:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(sw,a1);pop(eqS,380,214,cue(P,cx,1,'مساوی ده'));
    op(rib,cue(P,cx,1,'دوم، روبان سه متری:'));pop(eqR,380,364,cue(P,cx,1,'مساوی دوازده'));
   }
   op(st2,a2);
   if(a2>0){
    op(air,a2);pop(eqA,380,214,cue(P,cx,1,'هشت هواپیما'));
    c5.forEach(function(it,i){pop(c5Els[i],it.x,it.y,cue(P,cx,1,it.n));});
    pop(bigRule,380,408,cue(P,cx,1,'حاصل بزرگ‌تر می‌شود'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 6: تمرین ۱ و ۲ ص۶۴ — تبدیل تقسیم به کسر و تشخیص نوع مقسوم‌علیه
 function p64Ex12(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,144,{stroke:'#7048e8',r:16});K.at(c1,540,224);
  T(c1,0,-40,'تمرین ۱: تبدیل تقسیم به کسر',{size:16,w:900,fill:'#5f3dc4'});
  T(c1,0,4,'۱۲ ÷ ۵   ,   ۳ ÷ ۱۲',{size:18,ltr:true,w:900,fill:C.ink});
  T(c1,0,42,'۲ ÷ ۷   ,   ۱۵ ÷ ۸',{size:18,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,144,{stroke:'#1971c2',r:16});K.at(c2,220,224);
  T(c2,0,-40,'تمرین ۲: چهار تقسیم مختلف',{size:16,w:900,fill:'#1971c2'});
  T(c2,0,4,'۳/۷ ÷ ۲   ,   ۱۸ ÷ ۱/۳',{size:18,ltr:true,w:900,fill:C.ink});
  T(c2,0,42,'۱ ÷ ۱/۵   ,   ۱/۲ ÷ ۷',{size:18,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'دقت کن کدام تقسیم بر عدد طبیعی است و کدام بر کسر واحد!',{size:16,bg:'#fff3bf'});

  var traySpec=[['تمرین ۱','۳/۱۲ = ۱/۴',150,'ساده می‌شود به یک چهارم'],['ت۲: بر عدد','۳/۷ ÷ ۲ = ۳/۱۴',385,'مساوی سه چهاردهم'],['ت۲: کسر واحد','۱۸ ÷ ۱/۳ = ۵۴',615,'می‌شود پنجاه و چهار']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 1 (4 fraction results)
  var st1=g(layer);
  var e1=[
   {x:540,y:166,eq:'۱۲ ÷ ۵ = ۱۲/۵ = ۲ + ۲/۵',bg:'#f3f0ff',n:'دو و دو پنجم'},
   {x:220,y:166,eq:'۳ ÷ ۱۲ = ۳/۱۲ = ۱/۴',bg:'#d3f9d8',n:'ساده می‌شود به یک چهارم'},
   {x:540,y:272,eq:'۲ ÷ ۷ = ۲/۷',bg:'#ffe8cc',n:'برابر دو هفتم است'},
   {x:220,y:272,eq:'۱۵ ÷ ۸ = ۱۵/۸ = ۱ + ۷/۸',bg:'#e7f5ff',n:'یک و هفت هشتم است'}
  ];
  var e1Els=e1.map(function(r){return tag(sv,st1,r.eq,{ltr:true,size:17,bg:r.bg});});
  var e1Note=tag(sv,st1,'تقسیم دو عدد طبیعی به شکل کسر نوشته می‌شود (مقسوم بر مقسوم‌علیه)',{size:15,bg:'#fff3bf'});

  // Stage 2: Ex 2 (color-coded by divisor type)
  var st2=g(layer);
  var e2=[
   {x:540,y:166,eq:'۳/۷ ÷ ۲ = ۳/۷ × ۱/۲ = ۳/۱۴',bg:'#e7f5ff',n:'مساوی سه چهاردهم'},
   {x:220,y:166,eq:'۱۸ ÷ ۱/۳ = ۱۸ × ۳ = ۵۴',bg:'#fff3bf',n:'می‌شود پنجاه و چهار'},
   {x:540,y:272,eq:'۱ ÷ ۱/۵ = ۱ × ۵ = ۵',bg:'#fff3bf',n:'یک ضربدر پنج برابر پنج'},
   {x:220,y:272,eq:'۱/۲ ÷ ۷ = ۱/۲ × ۱/۷ = ۱/۱۴',bg:'#e7f5ff',n:'برابر یک چهاردهم'}
  ];
  var e2Els=e2.map(function(r){return tag(sv,st2,r.eq,{ltr:true,size:16,bg:r.bg});});
  var e2Note=tag(sv,st2,'در این مثال‌ها: آبی کوچک‌تر می‌شود | زرد بزرگ‌تر',{size:15,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین اول',.5),a2=cue(P,cx,1,'حالا تمرین دوم، با دقت به نوع مقسوم‌علیه:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    e1.forEach(function(r,i){pop(e1Els[i],r.x,r.y,cue(P,cx,1,r.n));});
    pop(e1Note,380,368,cue(P,cx,1,'دو عدد طبیعی به کسرند'));
   }
   op(st2,a2);
   if(a2>0){
    e2.forEach(function(r,i){pop(e2Els[i],r.x,r.y,cue(P,cx,1,r.n));});
    pop(e2Note,380,368,cue(P,cx,1,'تشخیص نوع تقسیم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 7: تمرین ۳ و ۴ ص۶۴ — صادرات کارخانه (۱/۵ ÷ ۴ = ۱/۲۰) و بسته‌بندی چای (۴ ÷ ۱/۵ = ۲۰)
 function p64Ex34(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,144,{stroke:'#1971c2',r:16});K.at(c1,540,224);
  T(c1,0,-40,'تمرین ۳: صادرات کارخانه',{size:17,w:900,fill:'#1971c2'});
  T(c1,0,-2,'یک‌پنجم محصول میان ۴ کشور',{size:15,w:700,fill:C.ink});
  T(c1,0,38,'۱/۵ ÷ ۴ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,144,{stroke:'#2b8a3e',r:16});K.at(c2,220,224);
  T(c2,0,-40,'تمرین ۴: بسته‌بندی چای',{size:17,w:900,fill:'#2b8a3e'});
  T(c2,0,-2,'۴ کیلوگرم در بسته‌های یک‌پنجمی',{size:15,w:700,fill:C.ink});
  T(c2,0,38,'۴ ÷ ۱/۵ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'چرا اولی تقسیم بر ۴ است اما دومی تقسیم بر یک‌پنجم؟',{size:16,bg:'#fff3bf'});

  var traySpec=[['صادرات کارخانه','۱/۵ ÷ ۴ = ۱/۲۰',215,'برابر یک بیستم'],['بسته‌های چای','۴ ÷ ۱/۵ = ۲۰',545,'بیست بسته چای']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Factory 5x4 grid (base cells first, then horizontal cuts + 1/20 highlight)
  var st1=g(layer);
  var facBase=g(st1),facCut=g(st1);
  for(var col=0;col<5;col++){
   K.rr(facBase,155+col*90,112,86,136,6,col===0?'#a5d8ff':'#f8f9fa','#1971c2',2);
  }
  for(var r=1;r<4;r++){
   S(facCut,'line',{x1:152,y1:112+r*34,x2:604,y2:112+r*34,stroke:'#e03131','stroke-width':2,'stroke-dasharray':'6 4'});
  }
  K.rr(facCut,155,112,86,34,5,'#339af0','#1864ab',2.6);
  T(facCut,198,130,'۱/۲۰',{size:15,ltr:true,w:900,fill:'#fff'});
  var fLbl=tag(sv,st1,'۵ ستون در ۴ ردیف یعنی ۲۰ قسمت مساوی (سهم هر کشور یک‌بیستم)',{size:15,bg:'#e7f5ff'});
  var fEq=tag(sv,st1,'۱/۵ ÷ ۴ = ۱/۵ × ۱/۴ = ۱/۲۰',{ltr:true,size:23,bg:'#d3f9d8'});

  // Stage 2: 4 kg tea split into 5 packs each = 20 packs
  var st2=g(layer);
  var tea=g(st2);
  for(var kg=0;kg<4;kg++){
   var kx=122+kg*134;
   T(tea,kx+56,112,'۱ کیلوگرم',{size:14,w:900,fill:'#2b8a3e'});
   K.rr(tea,kx,126,112,118,8,'#ebfbee','#2b8a3e',2.2);
   for(var pk=0;pk<5;pk++){
    K.rr(tea,kx+6,132+pk*22,100,18,4,'#8ce99a','#2b8a3e',1.3);
   }
   T(tea,kx+56,264,'۵ بسته',{size:14,w:900,fill:'#17614f'});
  }
  var tEq=tag(sv,st2,'۴ ÷ ۱/۵ = ۴ × ۵ = ۲۰',{ltr:true,size:24,bg:'#d3f9d8'});
  var tCmp=tag(sv,st2,'۱/۵ ÷ ۴ = ۱/۲۰     ≠     ۴ ÷ ۱/۵ = ۲۰',{ltr:true,size:18,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین سوم، صادرات کارخانه:',.5),a2=cue(P,cx,1,'حالا تمرین چهارم، بسته‌بندی چای:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(facBase,a1);op(facCut,cue(P,cx,1,'بیست قسمت مساوی'));
    pop(fLbl,380,292,cue(P,cx,1,'بیست قسمت مساوی'));
    pop(fEq,380,366,cue(P,cx,1,'برابر یک بیستم'));
   }
   op(st2,a2);
   if(a2>0){
    op(tea,a2);pop(tEq,380,322,cue(P,cx,1,'بیست بسته چای'));
    pop(tCmp,380,388,cue(P,cx,1,'یک بیستم و بیست'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 8: تمرین ۵ تا ۸ ص۶۵ — مسئله‌سازی، درست/نادرست، ۴ کیک و نبود خاصیت جابه‌جایی
 function p65Ex5678(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,620,196,{stroke:'#7048e8',r:16});K.at(ic,380,232);
  T(ic,0,-62,'تمرین ۵: نوشتن مسئله برای دو تقسیم و حل آن‌ها',{size:16,w:900,fill:'#5f3dc4'});
  T(ic,0,-20,'تمرین ۶: تشخیص عبارت درست و نادرست با دلیل',{size:16,w:900,fill:'#c92a2a'});
  T(ic,0,22,'تمرین ۷: ۴ کیک — گروه سه‌نفره (۱ کیک) یا هفت‌نفره (۳ کیک)؟',{size:15,w:900,fill:'#2b8a3e'});
  T(ic,0,64,'تمرین ۸: آیا تقسیم خاصیت جابه‌جایی دارد؟',{size:16,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'اول خودت روی هر چهار تمرین مفهومی صفحه ۶۵ فکر کن',{size:16,bg:'#fff3bf'});

  var traySpec=[['تمرین ۶','۱/۱۲  ,  ۸',150,'مساوی هشت درست است'],['تمرین ۷','۹/۲۱ > ۷/۲۱',385,'گروه هفت‌نفره سهم بیشتری'],['تمرین ۸','۱/۶ ≠ ۶',615,'خاصیت جابه‌جایی ندارد']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 5 (2 sample story cards)
  var st1=g(layer);
  var s5a=K.card(sv,st1,290,186,{stroke:'#2b8a3e',r:16});K.at(s5a,540,242);
  K.rr(s5a,-145,-93,290,186,16,'#ebfbee','#2b8a3e',2.2);
  T(s5a,0,-58,'نمونهٔ الف: برش روبان',{size:17,w:900,fill:'#2b8a3e'});
  T(s5a,0,-14,'۴ متر روبان به قطعات نیم‌متری',{size:14,w:700,fill:C.ink});
  T(s5a,0,34,'۴ ÷ ۱/۲ = ۴ × ۲ = ۸',{size:20,ltr:true,w:900,fill:'#17614f'});
  T(s5a,0,68,'پاسخ: ۸ قطعه روبان',{size:14,w:900,fill:'#2b8a3e'});

  var s5b=K.card(sv,st1,290,186,{stroke:'#7048e8',r:16});K.at(s5b,220,242);
  K.rr(s5b,-145,-93,290,186,16,'#f3f0ff','#7048e8',2.2);
  T(s5b,0,-58,'نمونهٔ ب: باغچه‌ها',{size:17,w:900,fill:'#5f3dc4'});
  T(s5b,0,-14,'یک‌سوم زمین میان ۶ باغچه',{size:14,w:700,fill:C.ink});
  T(s5b,0,34,'۱/۳ ÷ ۶ = ۱/۳ × ۱/۶ = ۱/۱۸',{size:17,ltr:true,w:900,fill:'#5f3dc4'});
  T(s5b,0,68,'پاسخ: یک هجدهم کل زمین',{size:14,w:900,fill:'#5f3dc4'});

  // Stage 2: Ex 6 (True / False cards for a and b)
  var st2=g(layer);
  var tf=[
   {x:540,y:170,eq:'۱/۶ ÷ ۲ = ۱/۱۲',why:'درست ✓ (سهم کوچک‌تر شد)',ok:true,n:'یک دوازدهم درست'},
   {x:220,y:170,eq:'۱/۶ ÷ ۲ = ۱/۳',why:'نادرست ✗ (بزرگ‌تر شده!)',ok:false,n:'یک سوم نادرست'},
   {x:540,y:314,eq:'۴ ÷ ۱/۲ = ۸',why:'درست ✓ (۸ نیمه در ۴ واحد)',ok:true,n:'مساوی هشت درست است'},
   {x:220,y:314,eq:'۴ ÷ ۱/۲ = ۲',why:'نادرست ✗ (تقسیم بر ۲ بود!)',ok:false,n:'دو نادرست'}
  ];
  var tfEls=tf.map(function(o){
   var c=K.card(sv,st2,284,116,{stroke:o.ok?'#2b8a3e':'#e03131',r:15});K.at(c,o.x,o.y);
   K.rr(c,-142,-58,284,116,15,o.ok?'#d3f9d8':'#fff5f5',o.ok?'#2b8a3e':'#e03131',o.ok?2.8:2);
   T(c,0,-18,o.eq,{size:22,ltr:true,w:900,fill:o.ok?'#17614f':'#c92a2a'});
   T(c,0,28,o.why,{size:14,w:900,fill:o.ok?'#2b8a3e':'#e03131'});
   return c;
  });

  // Stage 3: Ex 7 (4 cakes — 1/3 = 7/21 vs 3/7 = 9/21 visual 21-cell bars)
  var st3=g(layer);
  var g3c=K.card(sv,st3,286,158,{stroke:'#1971c2',r:16});K.at(g3c,540,196);
  T(g3c,0,-52,'گروه سه‌نفره (۱ کیک)',{size:16,w:900,fill:'#1971c2'});
  for(var b1=0;b1<21;b1++)K.rr(g3c,-126+b1*12,-14,10,30,2,b1<7?'#74c0fc':'#f1f3f5',b1<7?'#1971c2':'#ced4da',1);
  T(g3c,0,46,'۱ ÷ ۳ = ۱/۳ = ۷/۲۱',{size:18,ltr:true,w:900,fill:'#1864ab'});

  var g7c=K.card(sv,st3,286,158,{stroke:'#2b8a3e',r:16});K.at(g7c,220,196);
  T(g7c,0,-52,'گروه هفت‌نفره (۳ کیک)',{size:16,w:900,fill:'#2b8a3e'});
  for(var b2=0;b2<21;b2++)K.rr(g7c,-126+b2*12,-14,10,30,2,b2<9?'#69db7c':'#f1f3f5',b2<9?'#2b8a3e':'#ced4da',1);
  T(g7c,0,46,'۳ ÷ ۷ = ۳/۷ = ۹/۲۱',{size:18,ltr:true,w:900,fill:'#17614f'});

  var cmp7=tag(sv,st3,'۹/۲۱ > ۷/۲۱   →   ۳/۷ > ۱/۳',{ltr:true,size:21,bg:'#d3f9d8'});
  var win7=tag(sv,st3,'به افراد گروه هفت‌نفره سهم بیشتری می‌رسد!',{size:17,bg:'#fff3bf'});

  // Stage 4: Ex 8 (non-commutativity: 1/2 ÷ 3 = 1/6 != 3 ÷ 1/2 = 6)
  var st4=g(layer);
  var nc1=K.card(sv,st4,286,144,{stroke:'#c2255c',r:16});K.at(nc1,540,206);
  K.rr(nc1,-143,-72,286,144,16,'#fff0f6','#c2255c',2.2);
  T(nc1,0,-40,'کسر بر عدد',{size:16,w:900,fill:'#c2255c'});
  T(nc1,0,4,'۱/۲ ÷ ۳ = ۱/۲ × ۱/۳ = ۱/۶',{size:18,ltr:true,w:900,fill:C.ink});
  T(nc1,0,44,'کوچک‌تر از یک',{size:14,w:700,fill:'#c2255c'});

  var nc2=K.card(sv,st4,286,144,{stroke:'#2b8a3e',r:16});K.at(nc2,220,206);
  K.rr(nc2,-143,-72,286,144,16,'#ebfbee','#2b8a3e',2.2);
  T(nc2,0,-40,'عدد بر کسر واحد',{size:16,w:900,fill:'#2b8a3e'});
  T(nc2,0,4,'۳ ÷ ۱/۲ = ۳ × ۲ = ۶',{size:20,ltr:true,w:900,fill:C.ink});
  T(nc2,0,44,'بزرگ‌تر از سه',{size:14,w:700,fill:'#2b8a3e'});

  var ncEq=tag(sv,st4,'۱/۲ ÷ ۳  ≠  ۳ ÷ ۱/۲     (۱/۶ ≠ ۶)',{ltr:true,size:20,bg:'#ffe3e3'});
  var ncRule=tag(sv,st4,'تقسیم خاصیت جابه‌جایی ندارد!',{size:18,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین پنجم، نمونه‌های مسئله:',.5),a2=cue(P,cx,1,'حالا تمرین ششم، درست و نادرست:',.5);
   var a3=cue(P,cx,1,'حالا تمرین هفتم، چهار کیک:',.5),a4=cue(P,cx,1,'و تمرین هشتم:',.5);
   op(intro,1-a1);pop(iHint,380,396,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(s5a,cue(P,cx,1,'هشت قطعه به دست می‌آید'));op(s5b,cue(P,cx,1,'یک هجدهم کل زمین'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){tf.forEach(function(o,i){op(tfEls[i],cue(P,cx,1,o.n));});}
   var sh3=a3*(1-a4);op(st3,sh3);
   if(sh3>0){
    op(g3c,a3);op(g7c,cue(P,cx,1,'در گروه هفت‌نفره'));
    pop(cmp7,380,324,cue(P,cx,1,'نه بیست‌ویکم از هفت بیست‌ویکم'));
    pop(win7,380,390,cue(P,cx,1,'گروه هفت‌نفره سهم بیشتری'));
   }
   op(st4,a4);
   if(a4>0){
    op(nc1,cue(P,cx,1,'یک ششم است'));op(nc2,cue(P,cx,1,'یعنی شش است'));
    pop(ncEq,380,326,cue(P,cx,1,'یک ششم با شش مساوی نیست'));
    pop(ncRule,380,392,cue(P,cx,1,'خاصیت جابه‌جایی ندارد'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 9: جمع‌بندی و پایان درس ۴ — تقسیم کسرها
 function p65Outro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var rules=[
   {y:134,num:'۱',txt:'تقسیم بر عدد طبیعی غیرصفر: ضرب در کسر واحد آن (سهم کوچک‌تر می‌شود).',col:'#1971c2',bg:'#e7f5ff',n:'اول، تقسیم بر عدد'},
   {y:222,num:'۲',txt:'تقسیم بر کسر واحد: ضرب در مخرج؛ برای مقدار مثبت و مخرج بیشتر از یک، حاصل بزرگ‌تر است.',col:'#2b8a3e',bg:'#d3f9d8',n:'دوم، تقسیم بر کسر واحد'},
   {y:310,num:'۳',txt:'تقسیم خاصیت جابه‌جایی ندارد؛ ترتیب عددها را هرگز عوض نکن.',col:'#7048e8',bg:'#f3f0ff',n:'سوم، تقسیم خاصیت'}
  ];
  var rCards=rules.map(function(r){
   var c=K.card(sv,layer,640,70,{stroke:r.col,r:16});K.at(c,380,r.y);
   K.rr(c,-320,-35,640,70,16,r.bg,r.col,2.2);
   S(c,'circle',{cx:282,cy:0,r:20,fill:r.col});T(c,282,2,r.num,{size:19,w:900,fill:'#fff'});
   T(c,-20,2,r.txt,{size:16,w:900,fill:C.ink});return c;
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

 return {p59Intro:p59Intro,p59Act:p59Act,p60Cls:p60Cls,p61Act:p61Act,p62Cls:p62Cls,p62Unit:p62Unit,p64Ex12:p64Ex12,p64Ex34:p64Ex34,p65Ex5678:p65Ex5678,p65Outro:p65Outro};
});
