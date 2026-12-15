/* پیش‌نمایش غیرمنتشرشدهٔ درس ۳ فصل دوم: ضرب کسرها (صفحه‌های ۵۳ تا ۵۸)؛ نیازمند بازبینی شنیداری. */
MATHFILM.anims(function(K){
 'use strict';
 var S=K.S,T=K.T,g=K.g,op=K.op,pop=K.pop,C=K.C;
 function title(sv,cx){var bd=K.board(sv),cap=K.chip(sv,sv,cx.scene.name,{size:20,bg:C.teal,fill:'#fff',stroke:'none'});return function(P,x){bd.set(x.clk);pop(cap,380,46,P(0,0,.6));};}
 function tag(sv,par,text,opts){opts=opts||{};return K.chip(sv,par,text,{size:opts.size||20,ltr:!!opts.ltr,bg:opts.bg||'#e7f5ff',fill:opts.fill||C.ink,stroke:'none'});}
 function cue(P,cx,k,needle,d){return P(k,K.when(cx,k,needle),d||.7);}
 // Helper: draw 3-sector pie circle (angles starting at -90deg, 120deg each)
 function pie3(par,cx,cy,r,cols){
  var cg=g(par);
  for(var i=0;i<3;i++){
   var a0=(-90+i*120)*Math.PI/180,a1=(-90+(i+1)*120)*Math.PI/180;
   var x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
   S(cg,'path',{d:'M'+cx+' '+cy+' L'+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+r+' '+r+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' Z',fill:cols[i]||'#fff',stroke:'#364fc7','stroke-width':2});
  }
  return cg;
 }
 // Helper: draw 4-subtriangle equilateral triangle (top, bottom-left, bottom-right, center-inv)
 function tri4(par,cx,cy,s,cols){
  var cg=g(par),h=s*0.866;
  var A=[cx,cy-h*0.58],B=[cx-s/2,cy+h*0.42],D=[cx+s/2,cy+h*0.42];
  var M1=[(A[0]+B[0])/2,(A[1]+B[1])/2],M2=[(A[0]+D[0])/2,(A[1]+D[1])/2],M3=[(B[0]+D[0])/2,(B[1]+D[1])/2];
  var polys=[[A,M1,M2],[M1,B,M3],[M2,M3,D],[M1,M2,M3]];
  polys.forEach(function(pt,i){
   S(cg,'polygon',{points:pt.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' '),fill:cols[i]||'#fff',stroke:'#2b8a3e','stroke-width':2});
  });
  return cg;
 }
 // Helper: isometric small cube at grid (gx,gy,gz) — x right, y up, z depth-back-right
 function isoCube(par,ox,oy,sz,gx,gy,gz,topC,frontC,sideC){
  var x=ox+gx*sz+gz*sz*0.46,y=oy-gy*sz-gz*sz*0.36;
  var dx=sz*0.46,dy=-sz*0.36;
  // Front face
  S(par,'polygon',{points:x+','+y+' '+(x+sz)+','+y+' '+(x+sz)+','+(y+sz)+' '+x+','+(y+sz),fill:frontC,stroke:'#343a40','stroke-width':1.5});
  // Top face
  S(par,'polygon',{points:x+','+y+' '+(x+dx)+','+(y+dy)+' '+(x+sz+dx)+','+(y+dy)+' '+(x+sz)+','+y,fill:topC,stroke:'#343a40','stroke-width':1.5});
  // Right face
  S(par,'polygon',{points:(x+sz)+','+y+' '+(x+sz+dx)+','+(y+dy)+' '+(x+sz+dx)+','+(y+sz+dy)+' '+(x+sz)+','+(y+sz),fill:sideC,stroke:'#343a40','stroke-width':1.5});
 }

 // Scene 1: فعالیت ص۵۳ (سیب‌های جواد) + کار در کلاس ۱ (۴ × ۱/۳)
 function p53Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var iCard=K.card(sv,intro,590,150,{stroke:'#e03131',r:18});K.at(iCard,380,224);
  T(iCard,0,-40,'فعالیت ص۵۳: ۸ نفر، هر نفر نصف یک سیب',{size:20,w:900,fill:'#c92a2a'});
  T(iCard,0,4,'جواد در ابتدا چند سیب داشته است؟',{size:18,w:700,fill:C.ink});
  T(iCard,0,44,'۴ × ۱/۳ = ؟',{size:21,ltr:true,w:900,fill:'#1971c2'});
  var iHint=tag(sv,intro,'اول خودت فکر کن: ۸ تا نیمه چند سیب کامل می‌شود؟',{size:18,bg:'#fff3bf'});

  var traySpec=[['سیب‌های جواد','۸ × ۱/۲ = ۴',220,'هشت ضربدر یک دوم مساوی هشت دوم'],['کار در کلاس ۱','۴ × ۱/۳ = ۱ + ۱/۳',540,'چهار سوم یعنی یک و یک سوم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Apples + number line + repeated addition
  var st1=g(layer);
  var apples=g(st1);
  for(var a=0;a<4;a++){
   var ax=180+a*132,ay=142;
   S(apples,'path',{d:'M'+(ax-2)+' '+(ay-28)+' A28 28 0 0 0 '+(ax-2)+' '+(ay+28)+' Z',fill:'#fa5252',stroke:'#c92a2a','stroke-width':2});
   S(apples,'path',{d:'M'+(ax+2)+' '+(ay-28)+' A28 28 0 0 1 '+(ax+2)+' '+(ay+28)+' Z',fill:'#ff8787',stroke:'#c92a2a','stroke-width':2});
   S(apples,'line',{x1:ax,y1:ay-35,x2:ax+4,y2:ay-26,stroke:'#2b8a3e','stroke-width':3});
  }
  var m1Chip=tag(sv,st1,'روش شکل: ۸ نیمه برابر ۴ سیب کامل است',{size:16,bg:'#ffe3e3'});
  var nl=g(st1);
  S(nl,'line',{x1:110,y1:282,x2:650,y2:282,stroke:C.ink,'stroke-width':3});
  for(var h=0;h<=8;h++){
   var hx=125+h*63;
   S(nl,'line',{x1:hx,y1:275,x2:hx,y2:289,stroke:C.ink,'stroke-width':h%2===0?2.5:1.5});
   if(h%2===0)T(nl,hx,306,String(h/2),{size:15,ltr:true,w:900,fill:C.ink});
   if(h<8)S(nl,'path',{d:'M'+hx+' 276 Q'+(hx+31.5)+' 246 '+(hx+63)+' 276',fill:'none',stroke:'#2b8a3e','stroke-width':2.5});
  }
  S(nl,'circle',{cx:629,cy:282,r:6,fill:'#2b8a3e'});
  var m2Chip=tag(sv,st1,'۸ × ۱/۲ = ۸/۲ = ۴',{ltr:true,size:21,bg:'#d3f9d8'});
  var m3Chip=tag(sv,st1,'(۱/۲ + ۱/۲) × ۴ = ۱ + ۱ + ۱ + ۱ = ۴',{ltr:true,size:18,bg:'#fff3bf'});

  // Stage 2: Rule + Classwork 1 (4 * 1/3 = 4/3 = 1 1/3)
  var st2=g(layer);
  var rule=tag(sv,st2,'قاعده: عدد کامل را در صورت ضرب می‌کنیم؛ مخرج ثابت می‌ماند',{size:17,bg:'#fff3bf'});
  var bars=g(st2);
  for(var u=0;u<3;u++)K.rr(bars,150+u*92,206,86,50,7,'#63e6be','#0ca678',2.2);
  K.rr(bars,144,200,284,62,10,'none','#2b8a3e',3);
  T(bars,286,232,'۳/۳ = ۱',{size:18,ltr:true,w:900,fill:'#087f5b'});
  T(bars,452,232,'+',{size:24,ltr:true,w:900,fill:C.ink});
  K.rr(bars,480,206,86,50,7,'#74c0fc','#1971c2',2.2);T(bars,523,232,'۱/۳',{size:18,ltr:true,w:900,fill:'#1864ab'});
  var eq4=tag(sv,st2,'۴ × ۱/۳ = ۴/۳ = ۱ + ۱/۳',{ltr:true,size:24,bg:'#d3f9d8'});eq4.setAttribute('data-z53-res','');

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'در روش اول با شکل:',.5),a2=cue(P,cx,1,'حالا برای ضرب یک عدد در کسر',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(apples,a1);pop(m1Chip,380,204,cue(P,cx,1,'دقیقاً چهار سیب کامل'));
    op(nl,cue(P,cx,1,'در روش دوم روی محور اعداد:'));
    pop(m2Chip,380,348,cue(P,cx,1,'هشت ضربدر یک دوم مساوی هشت دوم'));
    pop(m3Chip,380,410,cue(P,cx,1,'در روش سوم با جمع تکراری:'));
   }
   op(st2,a2);
   if(a2>0){
    pop(rule,380,136,cue(P,cx,1,'عدد کامل را در صورت کسر ضرب می‌کنیم'));
    op(bars,cue(P,cx,1,'چهار ضربدر یک سوم'));
    pop(eq4,380,342,cue(P,cx,1,'چهار سوم یعنی یک و یک سوم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 2: کار در کلاس ۲ و ۳ ص۵۴ (۵ بطری شیر + دایره‌های رنگی + مثلث‌های رنگی)
 function p54Cls23(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,118,{stroke:'#1971c2',r:15});K.at(c1,540,218);
  T(c1,0,-26,'پرسش ۲: ۵ بطری شیر نیم‌لیتری',{size:16,w:900,fill:'#1971c2'});T(c1,0,18,'۵ × ۱/۲ = ؟',{size:22,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,290,118,{stroke:'#7048e8',r:15});K.at(c2,220,218);
  T(c2,0,-26,'پرسش ۳: شکل‌های رنگی',{size:16,w:900,fill:'#7048e8'});T(c2,0,18,'برای هر شکل ضرب بنویس',{size:16,w:700,fill:C.ink});
  var iHint=tag(sv,intro,'دقت کن هر رنگ چه کسری از واحد است و چند دسته داریم؟',{size:17,bg:'#fff3bf'});

  var traySpec=[['شیر','۵ × ۱/۲ = ۲ + ۱/۲',150,'دو و یک دوم لیتر'],['دایره‌ها','۴ × ۲/۳ = ۲ + ۲/۳',385,'دو و دو سوم است'],['مثلث‌ها','۳ × ۳/۴ = ۲ + ۱/۴',615,'دو و یک چهارم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 5 milk bottles
  var st1=g(layer);
  var btls=g(st1);
  for(var b=0;b<5;b++){
   var bx=150+b*115;
   K.rr(btls,bx-26,154,52,82,10,'#e7f5ff','#1971c2',2.2);
   K.rr(btls,bx-14,140,28,16,4,'#74c0fc','#1971c2',2);
   K.rr(btls,bx-22,194,44,38,6,'#74c0fc','none',0);
   T(btls,bx,213,'۱/۲',{size:16,ltr:true,w:900,fill:'#1864ab'});
  }
  var eqM=tag(sv,st1,'۵ × ۱/۲ = ۵/۲ = ۲ + ۱/۲',{ltr:true,size:24,bg:'#d3f9d8'});

  // Stage 2: Colored 3-part circles (4 * 2/3 = 8/3 = 2 2/3)
  var st2=g(layer);
  var cLab=tag(sv,st2,'شکل راست: ۴ رنگ مختلف، هر رنگ ۲ قسمت از ۳ قسمت',{size:17,bg:'#e7f5ff'});
  var pies=g(st2);
  pie3(pies,210,236,52,['#74c0fc','#74c0fc','#faa2c1']);
  pie3(pies,380,236,52,['#faa2c1','#69db7c','#69db7c']);
  pie3(pies,550,236,52,['#ffd43b','#ffd43b','#fff']);
  var eqC=tag(sv,st2,'۴ × ۲/۳ = ۸/۳ = ۲ + ۲/۳',{ltr:true,size:24,bg:'#d3f9d8'});

  // Stage 3: Colored 4-part triangles (3 * 3/4 = 9/4 = 2 1/4)
  var st3=g(layer);
  var tLab=tag(sv,st3,'شکل چپ: ۳ رنگ مختلف، هر رنگ ۳ مثلث از ۴ مثلث',{size:17,bg:'#fff3bf'});
  var tris=g(st3);
  tri4(tris,215,244,108,['#74c0fc','#74c0fc','#ffd43b','#74c0fc']);
  tri4(tris,395,244,108,['#69db7c','#ffd43b','#69db7c','#ffd43b']);
  tri4(tris,565,244,108,['#69db7c','#fff','#fff','#fff']);
  var eqT=tag(sv,st3,'۳ × ۳/۴ = ۹/۴ = ۲ + ۱/۴',{ltr:true,size:24,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پرسش دوم:',.5),a2=cue(P,cx,1,'حالا پرسش سوم، شکل راست:',.5),a3=cue(P,cx,1,'حالا شکل چپ:',.5);
   op(intro,1-a1);pop(iHint,380,382,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(btls,a1);pop(eqM,380,320,cue(P,cx,1,'دو و یک دوم لیتر'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){pop(cLab,380,126,a2);op(pies,cue(P,cx,1,'رنگ‌ها را بشماریم:'));pop(eqC,380,350,cue(P,cx,1,'دو و دو سوم است'));}
   op(st3,a3);
   if(a3>0){pop(tLab,380,126,a3);op(tris,cue(P,cx,1,'سه تا آبی'));pop(eqT,380,350,cue(P,cx,1,'دو و یک چهارم است'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 3: کار در کلاس ۴ و فعالیت ۴ نان ص۵۴
 function p54Cls4Act(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var cards=[
   {x:580,y:190,txt:'۹ × ۳/۴ = ؟'},{x:380,y:190,txt:'۵ × ۱/۸ = ؟'},{x:180,y:190,txt:'۷ × ۲/۵ = ؟'}
  ];
  cards.forEach(function(it){var c=K.card(sv,intro,184,78,{stroke:'#74c0fc',r:14});K.at(c,it.x,it.y);T(c,0,2,it.txt,{size:19,ltr:true,w:900,fill:C.ink});});
  var aCard=K.card(sv,intro,560,92,{stroke:'#e67700',r:15});K.at(aCard,380,316);
  T(aCard,0,-16,'فعالیت نان: ۴ عدد نان داریم و دو سوم آن‌ها مصرف شده است',{size:17,w:900,fill:'#d9480f'});
  T(aCard,0,20,'۲/۳ × ۴ = ؟',{size:22,ltr:true,w:900,fill:C.ink});

  var traySpec=[['۶ + ۳/۴',120,'شش و سه چهارم است'],['۵/۸',290,'می‌شود پنج هشتم'],['۲ + ۴/۵',460,'دو و چهار پنجم است'],['۲ + ۲/۳',640,'دو و دو سوم نان است']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:16,bg:'#d3f9d8'});});

  // Stage 1: Classwork 4 (3 multiplications)
  var st1=g(layer);
  var r1=tag(sv,st1,'۹ × ۳/۴ = ۲۷/۴ = ۶ + ۳/۴',{ltr:true,size:22,bg:'#ffe3e3'});
  var r2=tag(sv,st1,'۵ × ۱/۸ = ۵/۸',{ltr:true,size:22,bg:'#fff3bf'});
  var r3=tag(sv,st1,'۷ × ۲/۵ = ۱۴/۵ = ۲ + ۴/۵',{ltr:true,size:22,bg:'#e7f5ff'});

  // Stage 2: Activity 4 loaves of bread (2/3 * 4 = 8/3 = 2 2/3)
  var st2=g(layer);
  var bLab=tag(sv,st2,'از هر نان دو سومش را جدا می‌کنیم (۴ تا دو سوم)',{size:17,bg:'#fff3bf'});
  var loaves=g(st2);
  for(var l=0;l<4;l++)pie3(loaves,170+l*140,224,46,['#339af0','#339af0','#faa2c1']);
  var bEq=tag(sv,st2,'۲/۳ × ۴ = ۸/۳ = ۲ + ۲/۳',{ltr:true,size:24,bg:'#d3f9d8'});
  var bNote=tag(sv,st2,'۲/۳ × ۴ = ۴ × ۲/۳',{ltr:true,size:20,bg:'#e5dbff'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول سه ضرب کار در کلاس چهارم',.5),a2=cue(P,cx,1,'حالا فعالیت چهار عدد نان:',.5);
   op(intro,1-a1);

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(r1,380,156,cue(P,cx,1,'شش و سه چهارم است'));
    pop(r2,380,256,cue(P,cx,1,'می‌شود پنج هشتم'));
    pop(r3,380,356,cue(P,cx,1,'دو و چهار پنجم است'));
   }
   op(st2,a2);
   if(a2>0){
    pop(bLab,380,122,a2);
    op(loaves,cue(P,cx,1,'هر نان را به سه قسمت مساوی'));
    pop(bEq,380,322,cue(P,cx,1,'دو و دو سوم نان است'));
    pop(bNote,380,392,cue(P,cx,1,'دقیقاً برابر چهار ضربدر دو سوم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }

 // Scene 4: کار در کلاس ۱ تا ۳ ص۵۵ (کتابخانه با بررسی ناسازگاری داده‌ها، ۲/۵×۸، محور ۱۲)
 function p55Cls123(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,600,196,{stroke:'#e67700',r:16});K.at(ic,380,244);
  T(ic,0,-58,'پرسش ۱: کلاس ۲۴ نفره و دو پنجم آن',{size:17,w:900,fill:'#d9480f'});
  T(ic,120,-10,'پرسش ۲:',{size:17,w:900,fill:C.ink});T(ic,-30,-10,'۲/۵ × ۸ = ؟',{size:20,ltr:true,w:900,fill:C.ink});
  T(ic,0,34,'پرسش ۳: محور اعداد ۰ تا ۱۲ — دو سومِ ۱۲ چند است؟',{size:17,w:700,fill:'#1971c2'});
  var iHint=tag(sv,intro,'اول خودت هر سه پرسش را روی کاغذ حساب کن',{size:18,bg:'#fff3bf'});

  var traySpec=[['مثال فرضی ۲۵ نفر','۱۰',155,'ده دانش‌آموز'],['پرسش ۲','۳ + ۱/۵',385,'سه و یک پنجم است'],['پرسش ۳','۲/۳ × ۱۲ = ۸',615,'دو سوم ضربدر دوازده مساوی هشت']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:ts[1].indexOf('یا')===-1,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Q1 inconsistent data; example is explicitly hypothetical
  var st1=g(layer);
  var q1a=tag(sv,st1,'۲/۵ × ۲۴ = ۴۸/۵ = ۹ + ۳/۵',{ltr:true,size:22,bg:'#ffe3e3'});
  var q1w=tag(sv,st1,'تعداد دانش‌آموز نمی‌تواند کسری باشد؛ داده‌ها را بررسی کن',{size:16,bg:'#fff3bf'});
  var q1b=tag(sv,st1,'۲/۵ × ۲۵ = ۵۰/۵ = ۱۰',{ltr:true,size:20,bg:'#d3f9d8'});
  var q1c=tag(sv,st1,'۲۵ نفر، فقط یک مثال فرضی است',{size:17,bg:'#e7f5ff'});

  // Stage 2: Q2 (2/5 * 8 = 16/5 = 3 1/5)
  var st2=g(layer);
  var q2a=tag(sv,st2,'۲/۵ × ۸ = (۲ × ۸) / ۵ = ۱۶/۵',{ltr:true,size:22,bg:'#e7f5ff'});
  var q2b=tag(sv,st2,'۱۶/۵ = ۳ + ۱/۵',{ltr:true,size:26,bg:'#d3f9d8'});

  // Stage 3: Q3 (0..12 number line, 3 jumps of 4 -> 2/3 * 12 = 8)
  var st3=g(layer);
  var nl=g(st3);
  S(nl,'line',{x1:100,y1:210,x2:660,y2:210,stroke:C.ink,'stroke-width':3});
  for(var k=0;k<=12;k++){
   var kx=116+k*44;
   S(nl,'line',{x1:kx,y1:203,x2:kx,y2:217,stroke:C.ink,'stroke-width':k%4===0?2.6:1.4});
   T(nl,kx,236,String(k),{size:13,ltr:true,w:k%4===0?900:600,fill:k===8?'#2b8a3e':C.ink});
  }
  for(var ar=0;ar<3;ar++){
   var x0=116+ar*176,x1=x0+176;
   S(nl,'path',{d:'M'+x0+' 204 Q'+(x0+88)+' 142 '+x1+' 204',fill:'none',stroke:ar<2?'#2b8a3e':'#adb5bd','stroke-width':ar<2?3.5:2.2});
  }
  S(nl,'circle',{cx:116+8*44,cy:210,r:7,fill:'#2b8a3e'});
  var q3a=tag(sv,st3,'۱/۳ × ۱۲ = ۴',{ltr:true,size:21,bg:'#fff3bf'});
  var q3b=tag(sv,st3,'۲/۳ × ۱۲ = ۸',{ltr:true,size:25,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پرسش یک را با دقت',.5),a2=cue(P,cx,1,'حالا پرسش دوم:',.5),a3=cue(P,cx,1,'حالا پرسش سوم روی محور',.5);
   op(intro,1-a1);pop(iHint,380,414,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(q1a,380,140,cue(P,cx,1,'چهل و هشت پنجم'));
    pop(q1w,380,214,cue(P,cx,1,'نمی‌تواند کسری باشد'));
    pop(q1b,380,296,cue(P,cx,1,'ده دانش‌آموز'));
    pop(q1c,380,368,cue(P,cx,1,'این فقط یک مثال است'));
   }
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){pop(q2a,380,196,cue(P,cx,1,'می‌شود شانزده'));pop(q2b,380,308,cue(P,cx,1,'سه و یک پنجم است'));}
   op(st3,a3);
   if(a3>0){
    op(nl,a3);
    pop(q3a,380,298,cue(P,cx,1,'یک سوم عدد دوازده برابر چهار است'));
    pop(q3b,380,378,cue(P,cx,1,'دو سوم ضربدر دوازده مساوی هشت'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 5: کار در کلاس ۴ و ۵ ص۵۵ (قاعدهٔ نمادین + مکعب‌های سه‌بعدی ۱۲تایی و ۸تایی)
 function p55Cls45(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,590,170,{stroke:'#7048e8',r:16});K.at(ic,380,236);
  T(ic,0,-40,'پرسش ۴: قاعدهٔ نمادین ضرب کسر در عدد',{size:18,w:900,fill:'#5f3dc4'});
  T(ic,0,8,'پرسش ۵: رنگ‌کردن مکعب‌های ۱۲تایی و ۸تایی',{size:18,w:700,fill:C.ink});
  T(ic,0,50,'۲/۳ × ۱۲ = ؟     ,     ۱/۲ × ۸ = ؟',{size:20,ltr:true,w:900,fill:'#0ca678'});
  var iHint=tag(sv,intro,'از هر مکعب چند مکعب کوچک باید رنگ شود؟',{size:18,bg:'#fff3bf'});

  var traySpec=[['مکعب دوازده‌تایی','۲/۳ × ۱۲ = ۸',520,'تقسیم بر سه برابر هشت است'],['مکعب هشت‌تایی','۱/۲ × ۸ = ۴',220,'بر روی دو برابر چهار است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Symbolic rule (□ / ○) × △ = (□ × △) / ○
  var st1=g(layer);
  var sym=g(st1);
  K.rr(sym,146,120,468,128,16,'#f3f0ff','#7048e8',2.5);
  // Left fraction: square / circle × triangle
  K.rr(sym,212,136,34,34,4,'#d3f9d8','#2b8a3e',2.5);
  S(sym,'line',{x1:202,y1:182,x2:256,y2:182,stroke:C.ink,'stroke-width':3});
  S(sym,'circle',{cx:229,cy:212,r:17,fill:'#ffe3e3',stroke:'#e03131','stroke-width':2.5});
  T(sym,280,182,'×',{size:26,ltr:true,w:900,fill:C.ink});
  S(sym,'polygon',{points:'318,162 298,198 338,198',fill:'#fff3bf',stroke:'#e67700','stroke-width':2.5});
  T(sym,366,182,'=',{size:26,ltr:true,w:900,fill:C.ink});
  // Right fraction: (square × triangle) / circle
  K.rr(sym,412,136,34,34,4,'#d3f9d8','#2b8a3e',2.5);
  T(sym,466,154,'×',{size:22,ltr:true,w:900,fill:C.ink});
  S(sym,'polygon',{points:'504,136 484,170 524,170',fill:'#fff3bf',stroke:'#e67700','stroke-width':2.5});
  S(sym,'line',{x1:402,y1:182,x2:534,y2:182,stroke:C.ink,'stroke-width':3});
  S(sym,'circle',{cx:468,cy:212,r:17,fill:'#ffe3e3',stroke:'#e03131','stroke-width':2.5});
  var ex1=tag(sv,st1,'۲/۳ × ۴ = (۲ × ۴) / ۳ = ۸/۳',{ltr:true,size:21,bg:'#e7f5ff'});
  var ex2=tag(sv,st1,'۳/۵ × ۲ = (۳ × ۲) / ۵ = ۶/۵',{ltr:true,size:21,bg:'#d3f9d8'});

  // Stage 2: 3D isometric cubes (3x2x2 = 12 -> 2/3 colored = 8; 2x2x2 = 8 -> 1/2 colored = 4)
  var st2=g(layer);
  var c12=g(st2);
  // Draw back-to-front (gz=1 then gz=0), bottom-to-top (gy=0 then gy=1), left-to-right (gx=0,1,2)
  for(var gz=1;gz>=0;gz--)for(var gy=0;gy<2;gy++)for(var gx=0;gx<3;gx++){
   var colored=gx<2;
   isoCube(c12,445,258,42,gx,gy,gz,colored?'#8ce99a':'#fff',colored?'#69db7c':'#f8f9fa',colored?'#40c057':'#dee2e6');
  }
  T(c12,518,324,'۲ ستون از ۳ ستون برابر ۸ مکعب',{size:15,w:900,fill:'#2b8a3e'});
  var eq12=tag(sv,st2,'۲/۳ × ۱۲ = ۲۴/۳ = ۸',{ltr:true,size:19,bg:'#d3f9d8'});

  var c8=g(st2);
  for(var gz2=1;gz2>=0;gz2--)for(var gy2=0;gy2<2;gy2++)for(var gx2=0;gx2<2;gx2++){
   var col2=gy2===1;
   isoCube(c8,165,258,46,gx2,gy2,gz2,col2?'#a5d8ff':'#fff',col2?'#74c0fc':'#f8f9fa',col2?'#339af0':'#dee2e6');
  }
  T(c8,220,324,'۱ ردیف از ۲ ردیف برابر ۴ مکعب',{size:15,w:900,fill:'#1971c2'});
  var eq8=tag(sv,st2,'۱/۲ × ۸ = ۸/۲ = ۴',{ltr:true,size:19,bg:'#e7f5ff'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول پرسش چهارم:',.5),a2=cue(P,cx,1,'حالا پرسش پنجم و مکعب‌ها:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(sym,a1);
    pop(ex1,380,304,cue(P,cx,1,'هشت سوم'));
    pop(ex2,380,380,cue(P,cx,1,'شش پنجم'));
   }
   op(st2,a2);
   if(a2>0){
    op(c12,a2);pop(eq12,520,378,cue(P,cx,1,'تقسیم بر سه برابر هشت است'));
    op(c8,cue(P,cx,1,'مکعب سمت چپ'));pop(eq8,220,378,cue(P,cx,1,'بر روی دو برابر چهار است'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }


 // Scene 0: شروع درس ۳ — ضرب کسرها
 function p53Intro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var hero=K.card(sv,layer,610,126,{stroke:C.teal,r:20});K.at(hero,380,164);
  K.rr(hero,-305,-63,610,126,20,'#e6fcf5',C.teal,2.8);
  T(hero,0,-20,'درس سوم فصل دوم: ضرب کسرها (صفحه‌های ۵۳ تا ۵۸)',{size:20,w:900,fill:C.teal});
  T(hero,0,22,'فعالیت‌ها، کار در کلاس‌ها و همهٔ ۱۰ تمرین  |  آموزگار: مهدی شریفیان',{size:15,w:700,fill:'#2b8a3e'});
  var cards=[
   {x:585,y:310,t:'ص۵۳ و ۵۴',d:'سیب‌های جواد و ۴ نان',col:'#e03131',n:'سیب‌های جواد'},
   {x:380,y:310,t:'ص۵۵ و ۵۶',d:'مکعب‌ها و زنبورهای ص۳۹',col:'#e67700',n:'زنبورها'},
   {x:175,y:310,t:'ص۵۷ و ۵۸',d:'حل کامل همهٔ ۱۰ تمرین',col:'#7048e8',n:'ده تمرین'}
  ];
  var cEls=cards.map(function(it){
   var c=K.card(sv,layer,188,92,{stroke:it.col,r:14});K.at(c,it.x,it.y);
   T(c,0,-16,it.t,{size:17,w:900,fill:it.col});T(c,0,18,it.d,{size:13,w:700,fill:'#495057'});return c;
  });
  var rule=tag(sv,layer,'سر هر مکث، اول با مداد در دفترت فکر کن و بعد مقایسه کن',{size:17,bg:'#fff3bf'});
  return function(t,P,x){
   frame(P,x);op(hero,P(0,0,.6));
   cards.forEach(function(it,i){op(cEls[i],cue(P,cx,0,it.n,.6));});
   pop(rule,380,432,cue(P,cx,0,'سر هر مکث',.6));
  };
 }

 // Scene 6: ضرب دو کسر — فعالیت زنبورها (ص۵۶) + کار در کلاس ۱ تا ۳ (ص۵۶–۵۷)
 function p56Bees(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,600,164,{stroke:'#e67700',r:18});K.at(ic,380,224);
  T(ic,0,-44,'فعالیت ص۵۶ (پاسخ مسئلهٔ آغاز فصل ص۳۹)',{size:18,w:900,fill:'#d9480f'});
  T(ic,0,-4,'دو سوم گرده‌افشانی را حشرات و چهار پنجم آن را زنبورها انجام می‌دهند',{size:16,w:700,fill:C.ink});
  T(ic,0,44,'۴/۵ × ۲/۳ = ؟',{size:24,ltr:true,w:900,fill:'#2b8a3e'});
  var iHint=tag(sv,intro,'در مستطیل ۳ در ۵، چند خانه دو بار رنگ می‌شود؟',{size:18,bg:'#fff3bf'});

  var traySpec=[['زنبورها','۴/۵ × ۲/۳ = ۸/۱۵',160,'برابر هشت پانزدهم است'],['جابه‌جایی','۱۰/۲۱  ,  ۱/۱۵',385,'خاصیت جابه‌جایی دارد'],['فاصلهٔ امیر','۱/۴',605,'یک چهارم کیلومتر']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 3x5 bee pollination area grid
  var st1=g(layer);
  var grid=g(st1);
  // 5 columns x 3 rows: rows 1,2 are pink (2/3); cols 0..3 inside rows 1,2 glow emerald (8/15)!
  var baseCells=g(grid),rows2=g(grid),cols4=g(grid);
  for(var r=0;r<3;r++)for(var c=0;c<5;c++){
   var x=175+c*82,y=110+r*52;
   K.rr(baseCells,x,y,78,48,5,'#fff','#adb5bd',1.6);
   if(r>=1)K.rr(rows2,x,y,78,48,5,'#ffdeeb','#e64980',1.8);
   if(r>=1&&c<4)K.rr(cols4,x,y,78,48,5,'#63e6be','#0ca678',2.4);
  }
  T(cols4,339,186,'۸ خانه از ۱۵ خانه',{size:18,w:900,fill:'#087f5b'});
  var beeEq=tag(sv,st1,'۴/۵ × ۲/۳ = (۴ × ۲) / (۵ × ۳) = ۸/۱۵',{ltr:true,size:21,bg:'#d3f9d8'});
  var beeRule=tag(sv,st1,'قاعدهٔ ضرب دو کسر: صورت در صورت، مخرج در مخرج!',{size:17,bg:'#fff3bf'});

  // Stage 2: Classwork 1 (3 matched shapes) + Classwork 2 (commutativity) + Classwork 3 (Amir)
  var st2=g(layer);
  var mCards=[
   {x:590,lbl:'دایره (نصفِ یک‌سوم)',eq:'۱/۲ × ۱/۳ = ۱/۶',col:'#e67700',n:'یک ششم است'},
   {x:380,lbl:'مربع (نصفِ نصف)',eq:'۱/۲ × ۱/۲ = ۱/۴',col:'#1971c2',n:'یک چهارم است'},
   {x:170,lbl:'محور (یک‌چهارمِ نصف)',eq:'۱/۴ × ۱/۲ = ۱/۸',col:'#7048e8',n:'یک هشتم است'}
  ];
  var mEls=mCards.map(function(m){
   var c=K.card(sv,st2,194,94,{stroke:m.col,r:14});K.at(c,m.x,156);
   T(c,0,-18,m.lbl,{size:14,w:900,fill:m.col});T(c,0,20,m.eq,{size:17,ltr:true,w:900,fill:C.ink});return c;
  });
  var com=tag(sv,st2,'۲/۳ × ۵/۷ = ۵/۷ × ۲/۳ = ۱۰/۲۱   |   ۱/۳ × ۱/۵ = ۱/۱۵',{ltr:true,size:16,bg:'#fff3bf'});
  var amir=tag(sv,st2,'۱/۳ × ۳/۴ = ۳/۱۲ = ۱/۴',{ltr:true,size:21,bg:'#d3f9d8'});
  var amirLbl=T(st2,380,322,'کار در کلاس ۳ ص۵۷ — فاصلهٔ خانهٔ امیر (کیلومتر):',{size:15,w:900,fill:'#17614f'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول فعالیت زنبورها',.5),a2=cue(P,cx,1,'حالا کار در کلاس اول صفحه پنجاه و شش:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(grid,a1);op(rows2,cue(P,cx,1,'دو ردیفش یعنی دو سوم'));
    op(cols4,cue(P,cx,1,'هشت خانه دو بار رنگ شده'));
    pop(beeEq,380,318,cue(P,cx,1,'برابر هشت پانزدهم است'));
    pop(beeRule,380,388,cue(P,cx,1,'صورت در صورت ضرب می‌شود'));
   }
   op(st2,a2);
   if(a2>0){
    mCards.forEach(function(m,i){op(mEls[i],cue(P,cx,1,m.n));});
    pop(com,380,256,cue(P,cx,1,'ده بیست‌ویکم'));
    var pAm=cue(P,cx,1,'یک چهارم کیلومتر');op(amirLbl,pAm);pop(amir,380,366,pAm);
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 7: تمرین ۱ تا ۳ ص۵۷ (کشاورز، زهره و ناهید، اقیانوس آرام)
 function p57Ex123(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,610,180,{stroke:'#0ca678',r:16});K.at(ic,380,236);
  T(ic,0,-52,'تمرین ۱: یک پنجمِ نصف زمین کشاورزی سبزی است',{size:17,w:900,fill:'#0ca678'});
  T(ic,0,-4,'تمرین ۲: زهره (۴۰۰۰ تومان) و ناهید (۳۰۰۰ تومان) — کدام بیشتر؟',{size:16,w:900,fill:'#1971c2'});
  T(ic,0,46,'تمرین ۳: یک‌دومِ هفت‌دهم سطح زمین سهم اقیانوس آرام است',{size:16,w:900,fill:'#7048e8'});
  var iHint=tag(sv,intro,'اول هر سه مسئله را با ضرب کسرها حل کن',{size:18,bg:'#fff3bf'});

  var traySpec=[['کشاورز','۱/۱۰',150,'یک دهم کل زمین'],['بیشتر خرج کرد','۲۵۰۰ > ۲۱۰۰',385,'زهره بیشتر خرج کرده است'],['اقیانوس آرام','۷/۲۰',615,'هفت بیستم از کل سطح زمین']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 1 farmer 2x5 grid -> 1/10
  var st1=g(layer);
  var fg=g(st1);
  for(var r=0;r<2;r++)for(var c=0;c<5;c++){
   var x=175+c*82,y=134+r*64;
   K.rr(fg,x,y,78,58,6,r===0&&c===0?'#69db7c':(r===0?'#e7f5ff':'#f8f9fa'),r===0&&c===0?'#2b8a3e':'#adb5bd',2);
  }
  T(fg,214,164,'سبزی',{size:15,w:900,fill:'#17614f'});
  var fEq=tag(sv,st1,'۱/۵ × ۱/۲ = ۱/۱۰',{ltr:true,size:25,bg:'#d3f9d8'});

  // Stage 2: Ex 2 Zohreh vs Nahid comparison bars
  var st2=g(layer);
  var zBar=g(st2);
  T(zBar,595,152,'زهره (۴۰۰۰ تومان)',{size:16,w:900,fill:'#2b8a3e'});
  K.rr(zBar,140,130,360,40,8,'#e9ecef','#adb5bd',1.6);K.rr(zBar,140,130,225,40,8,'#69db7c','#2b8a3e',2);
  var zEq=tag(sv,st2,'۵/۸ × ۴۰۰۰ = ۲۵۰۰',{ltr:true,size:20,bg:'#d3f9d8'});
  var nBar=g(st2);
  T(nBar,595,274,'ناهید (۳۰۰۰ تومان)',{size:16,w:900,fill:'#1971c2'});
  K.rr(nBar,140,252,270,40,8,'#e9ecef','#adb5bd',1.6);K.rr(nBar,140,252,189,40,8,'#74c0fc','#1971c2',2);
  var nEq=tag(sv,st2,'۷/۱۰ × ۳۰۰۰ = ۲۱۰۰',{ltr:true,size:20,bg:'#e7f5ff'});
  var win=tag(sv,st2,'زهره بیشتر خرج کرده است (۲۵۰۰ بیشتر از ۲۱۰۰)',{size:17,bg:'#fff3bf'});

  // Stage 3: Ex 3 Pacific Ocean (1/2 * 7/10 = 7/20)
  var st3=g(layer);
  var og=g(st3);
  for(var r3=0;r3<2;r3++)for(var c3=0;c3<10;c3++){
   var x3=130+c3*50,y3=146+r3*58;
   var col=c3<7?(r3===0?'#339af0':'#a5d8ff'):'#d8f5a2';
   K.rr(og,x3,y3,46,52,5,col,c3<7?'#1971c2':'#5c940d',1.6);
  }
  T(og,305,174,'اقیانوس آرام: ۷ خانه از ۲۰ خانه',{size:16,w:900,fill:'#fff'});
  var oEq=tag(sv,st3,'۱/۲ × ۷/۱۰ = ۷/۲۰',{ltr:true,size:25,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'تمرین اول، زمین کشاورز:',.5),a2=cue(P,cx,1,'تمرین دوم، زهره و ناهید:',.5),a3=cue(P,cx,1,'تمرین سوم، اقیانوس آرام:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){op(fg,a1);pop(fEq,380,336,cue(P,cx,1,'یک دهم کل زمین'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){
    op(zBar,cue(P,cx,1,'پول خرج‌شدهٔ زهره:'));pop(zEq,320,206,cue(P,cx,1,'دو هزار و پانصد تومان'));
    op(nBar,cue(P,cx,1,'پول خرج‌شدهٔ ناهید:'));pop(nEq,320,328,cue(P,cx,1,'دو هزار و صد تومان'));
    pop(win,380,394,cue(P,cx,1,'زهره بیشتر خرج کرده است'));
   }
   op(st3,a3);
   if(a3>0){op(og,a3);pop(oEq,380,334,cue(P,cx,1,'هفت بیستم از کل سطح زمین'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 8: تمرین ۴ تا ۶ ص۵۷–۵۸ (تخمین ۷/۸×۱/۵، درست/نادرست ۳/۵×۲/۵، مثال نقض کتاب‌ها)
 function p57Ex456(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,610,180,{stroke:'#7048e8',r:16});K.at(ic,380,236);
  T(ic,0,-52,'تمرین ۴: نزدیک‌ترین گزینه به هفت هشتمِ یک پنجم؟',{size:17,w:900,fill:'#5f3dc4'});
  T(ic,0,-4,'تمرین ۵: کدام تساوی برای سه پنجم ضربدر دو پنجم درست است؟',{size:16,w:900,fill:'#c92a2a'});
  T(ic,0,46,'تمرین ۶: مریم و نسرین — دو کتاب با تعداد صفحات متفاوت!',{size:17,w:900,fill:'#2b8a3e'});
  var iHint=tag(sv,intro,'اول خودت دلیل هر سه تمرین مفهومی را پیدا کن',{size:18,bg:'#fff3bf'});

  var traySpec=[['تمرین ۴','۱/۵',155,'نزدیک‌ترین عدد، یک پنجم است'],['تمرین ۵','۶/۲۵',385,'شش بیست‌وپنجم درست است'],['تمرین ۶','۵۰ > ۳۰',610,'پنجاه صفحه از سی صفحه']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 4 distance visualization (7/40 is only 1/40 away from 1/5 = 8/40!)
  var st1=g(layer);
  var e4a=tag(sv,st1,'۷/۸ ≈ ۱   →   ۷/۸ × ۱/۵ ≈ ۱/۵',{ltr:true,size:21,bg:'#fff3bf'});
  var nl=g(st1);
  S(nl,'line',{x1:120,y1:242,x2:640,y2:242,stroke:C.ink,'stroke-width':3});
  // ticks 0/40 .. 10/40 (each step = 50px)
  for(var d=0;d<=10;d++){
   var dx=130+d*50;
   S(nl,'line',{x1:dx,y1:235,x2:dx,y2:249,stroke:C.ink,'stroke-width':(d===1||d===7||d===8)?2.8:1.4});
  }
  S(nl,'circle',{cx:180,cy:242,r:6,fill:'#e03131'});T(nl,180,270,'۱/۴۰',{size:14,ltr:true,w:900,fill:'#e03131'});
  S(nl,'circle',{cx:480,cy:242,r:7,fill:'#7048e8'});T(nl,480,214,'۷/۴۰',{size:16,ltr:true,w:900,fill:'#5f3dc4'});
  S(nl,'circle',{cx:530,cy:242,r:7,fill:'#2b8a3e'});T(nl,530,270,'۸/۴۰ = ۱/۵',{size:15,ltr:true,w:900,fill:'#2b8a3e'});
  var e4b=tag(sv,st1,'۷/۸ × ۱/۵ = ۷/۴۰   ≈   ۸/۴۰ = ۱/۵',{ltr:true,size:21,bg:'#d3f9d8'});

  // Stage 2: Ex 5 three options for 3/5 * 2/5
  var st2=g(layer);
  var q5=tag(sv,st2,'۳/۵ × ۲/۵',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q5,380,124);
  var o5=[
   {x:590,lbl:'الف',eq:'۶/۵',why:'مخرج‌ها ضرب نشدند ✗',ok:false,n:'گزینهٔ الف یعنی شش پنجم'},
   {x:380,lbl:'ب',eq:'۶/۲۵',why:'درست ✓',ok:true,n:'شش بیست‌وپنجم درست است'},
   {x:170,lbl:'پ',eq:'۶/۱۰',why:'مخرج‌ها جمع شدند ✗',ok:false,n:'گزینهٔ پ یعنی شش دهم'}
  ];
  var o5Els=o5.map(function(o){
   var c=K.card(sv,st2,190,148,{stroke:o.ok?'#2b8a3e':'#e03131',r:15});K.at(c,o.x,272);
   K.rr(c,-95,-74,190,148,15,o.ok?'#d3f9d8':'#fff5f5',o.ok?'#2b8a3e':'#e03131',o.ok?3:2);
   T(c,0,-44,o.lbl,{size:17,w:900,fill:C.ink});
   T(c,0,-2,o.eq,{size:24,ltr:true,w:900,fill:o.ok?'#17614f':'#c92a2a'});
   var w=T(c,0,42,o.why,{size:14,w:900,fill:o.ok?'#2b8a3e':'#e03131'});
   return {c:c,w:w};
  });

  // Stage 3: Ex 6 Maryam vs Nasrin books counterexample
  var st3=g(layer);
  var bk1=K.card(sv,st3,270,150,{stroke:'#1971c2',r:16});K.at(bk1,535,214);
  T(bk1,0,-42,'کتاب مریم: ۴۰ صفحه',{size:17,w:900,fill:'#1971c2'});
  K.rr(bk1,-90,-10,180,26,6,'#e9ecef','#adb5bd',1.5);K.rr(bk1,-90,-10,135,26,6,'#74c0fc','#1971c2',1.8);
  T(bk1,0,44,'۳/۴ × ۴۰ = ۳۰',{size:20,ltr:true,w:900,fill:C.ink});

  var bk2=K.card(sv,st3,270,150,{stroke:'#2b8a3e',r:16});K.at(bk2,225,214);
  T(bk2,0,-42,'کتاب نسرین: ۱۰۰ صفحه',{size:17,w:900,fill:'#2b8a3e'});
  K.rr(bk2,-115,-10,230,26,6,'#e9ecef','#adb5bd',1.5);K.rr(bk2,-115,-10,115,26,6,'#69db7c','#2b8a3e',1.8);
  T(bk2,0,44,'۱/۲ × ۱۰۰ = ۵۰',{size:20,ltr:true,w:900,fill:C.ink});
  var bkCmp=tag(sv,st3,'پنجاه صفحه از سی صفحه بیشتر است ← واحدِ دو کتاب برابر نیست!',{size:16,bg:'#fff3bf'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین چهارم',.5),a2=cue(P,cx,1,'حالا تمرین پنجم:',.5),a3=cue(P,cx,1,'حالا تمرین ششم، کتاب‌های مریم و نسرین:',.5);
   op(intro,1-a1);pop(iHint,380,388,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(e4a,380,144,cue(P,cx,1,'خیلی به یک نزدیک است'));op(nl,cue(P,cx,1,'هفت چهلم'));pop(e4b,380,348,cue(P,cx,1,'نزدیک‌ترین عدد، یک پنجم است'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){o5.forEach(function(o,i){op(o5Els[i].c,a2);op(o5Els[i].w,cue(P,cx,1,o.n));});}
   op(st3,a3);
   if(a3>0){op(bk1,cue(P,cx,1,'سی صفحه'));op(bk2,cue(P,cx,1,'پنجاه صفحه'));pop(bkCmp,380,352,cue(P,cx,1,'پنجاه صفحه از سی صفحه'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 9: تمرین ۷ تا ۱۰ ص۵۸ (چهار ضرب و شکل، محور ۶، مسئله‌سازی، کسرهای هم‌حاصل)
 function p58Ex78910(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic=K.card(sv,intro,610,188,{stroke:'#1971c2',r:16});K.at(ic,380,236);
  T(ic,0,-56,'تمرین ۷: چهار ضرب کسر و رسم شکل برای دو مورد',{size:17,w:900,fill:'#1971c2'});
  T(ic,0,-12,'تمرین ۸: محور ۰ تا ۶ — چه کسری از ۶ برابر ۴ است؟',{size:16,w:900,fill:'#2b8a3e'});
  T(ic,0,32,'تمرین ۹: ساخت مسئله برای سه ضرب',{size:16,w:700,fill:'#e67700'});
  T(ic,0,68,'تمرین ۱۰: جفت‌کسر هم‌حاصل با دو پنجم ضربدر سه چهارم',{size:16,w:700,fill:'#7048e8'});
  var iHint=tag(sv,intro,'اول خودت تمرین‌های ۷ تا ۱۰ صفحه ۵۸ را حل کن',{size:18,bg:'#fff3bf'});

  var traySpec=[['تمرین ۷','۳/۲۰ , ۸/۱۵',150,'هشت پانزدهم'],['تمرین ۸','۲/۳ × ۶ = ۴',385,'دو سوم ضربدر شش مساوی چهار'],['تمرین ۱۰','۱/۲ × ۳/۵ = ۳/۱۰',615,'یک دوم ضربدر سه پنجم']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:14,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 7 (two grids + 4 answers)
  var st1=g(layer);
  var g1=g(st1);
  for(var r=0;r<4;r++)for(var c=0;c<5;c++)K.rr(g1,430+c*40,118+r*30,36,26,4,r===0&&c<3?'#69db7c':(c<3?'#d3f9d8':'#f8f9fa'),'#2b8a3e',1.4);
  var e7a=tag(sv,st1,'۱/۴ × ۳/۵ = ۳/۲۰',{ltr:true,size:17,bg:'#d3f9d8'});
  var e7b=tag(sv,st1,'۵ × ۳/۱۰ = ۱۵/۱۰ = ۱ + ۱/۲',{ltr:true,size:17,bg:'#e7f5ff'});
  var g2=g(st1);
  for(var r2=0;r2<3;r2++)for(var c2=0;c2<5;c2++)K.rr(g2,130+c2*40,130+r2*34,36,30,4,r2<2&&c2<4?'#ffd43b':(r2<2?'#fff3bf':'#f8f9fa'),'#e67700',1.4);
  var e7c=tag(sv,st1,'۴/۵ × ۲/۳ = ۸/۱۵',{ltr:true,size:17,bg:'#fff3bf'});
  var e7d=tag(sv,st1,'۳/۴ × ۳ = ۹/۴ = ۲ + ۱/۴',{ltr:true,size:17,bg:'#ffe3e3'});

  // Stage 2: Ex 8 (0..6 number line -> 2/3 * 6 = 4)
  var st2=g(layer);
  var nl8=g(st2);
  S(nl8,'line',{x1:110,y1:218,x2:650,y2:218,stroke:C.ink,'stroke-width':3});
  for(var k=0;k<=6;k++){var kx=135+k*82;S(nl8,'line',{x1:kx,y1:210,x2:kx,y2:226,stroke:C.ink,'stroke-width':2.4});T(nl8,kx,246,String(k),{size:16,ltr:true,w:900,fill:k===4?'#2b8a3e':C.ink});}
  S(nl8,'path',{d:'M135 212 Q217 152 299 212',fill:'none',stroke:'#2b8a3e','stroke-width':3.5});
  S(nl8,'path',{d:'M299 212 Q381 152 463 212',fill:'none',stroke:'#2b8a3e','stroke-width':3.5});
  S(nl8,'path',{d:'M463 212 Q545 152 627 212',fill:'none',stroke:'#adb5bd','stroke-width':2,'stroke-dasharray':'6 4'});
  S(nl8,'circle',{cx:463,cy:218,r:7,fill:'#2b8a3e'});
  var e8=tag(sv,st2,'۲/۳ × ۶ = ۴',{ltr:true,size:26,bg:'#d3f9d8'});

  // Stage 3: Ex 9 (3 sample stories) + Ex 10 (equivalent fraction pairs)
  var st3=g(layer);
  var s9a=tag(sv,st3,'۴ × ۱/۲ = ۲',{ltr:true,size:18,bg:'#d3f9d8'});
  var s9b=tag(sv,st3,'۲/۳ × ۹ = ۶',{ltr:true,size:18,bg:'#e7f5ff'});
  var s9c=tag(sv,st3,'۱/۲ × ۱/۵ = ۱/۱۰',{ltr:true,size:18,bg:'#f3f0ff'});
  T(st3,380,112,'تمرین ۹ (نمونهٔ پاسخ‌ها: بطری آب، سیب‌ها، باغچه گل رز)',{size:16,w:900,fill:C.teal});
  var e10a=tag(sv,st3,'۲/۵ × ۳/۴ = ۶/۲۰ = ۳/۱۰',{ltr:true,size:20,bg:'#fff3bf'});
  var e10b=tag(sv,st3,'۱/۲ × ۳/۵ = ۳/۱۰    ,    ۳/۵ × ۲/۴ = ۶/۲۰',{ltr:true,size:18,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین هفتم:',.5),a2=cue(P,cx,1,'حالا تمرین هشتم روی محور',.5),a3=cue(P,cx,1,'حالا تمرین نهم، نمونه‌های مسئله:',.5);
   op(intro,1-a1);pop(iHint,380,396,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(g1,a1);pop(e7a,530,276,cue(P,cx,1,'سه بیستم'));pop(e7b,530,348,cue(P,cx,1,'یک و یک دوم است'));
    op(g2,cue(P,cx,1,'هشت پانزدهم'));pop(e7c,230,276,cue(P,cx,1,'هشت پانزدهم'));pop(e7d,230,348,cue(P,cx,1,'دو و یک چهارم'));
   }
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){op(nl8,a2);pop(e8,380,334,cue(P,cx,1,'دو سوم ضربدر شش مساوی چهار'));}
   op(st3,a3);
   if(a3>0){
    pop(s9a,575,168,cue(P,cx,1,'دو لیتر آب'));pop(s9b,380,168,cue(P,cx,1,'شش سیب'));pop(s9c,185,168,cue(P,cx,1,'یک دهم کل باغچه'));
    pop(e10a,380,272,cue(P,cx,1,'تمرین دهم:'));pop(e10b,380,350,cue(P,cx,1,'یک دوم ضربدر سه پنجم'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 10: جمع‌بندی و پایان درس ضرب کسرها
 function p58Outro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var rules=[
   {y:134,num:'۱',txt:'در ضرب عدد و کسر، عدد را در صورت ضرب کن و مخرج ثابت می‌ماند.',col:'#1971c2',bg:'#e7f5ff',n:'اول، در ضرب عدد'},
   {y:222,num:'۲',txt:'در ضرب دو کسر: صورت در صورت و مخرج در مخرج ضرب می‌شود — بدون مخرج مشترک!',col:'#2b8a3e',bg:'#d3f9d8',n:'دوم، در ضرب دو کسر'},
   {y:310,num:'۳',txt:'ضرب کسرها خاصیت جابه‌جایی دارد؛ در مسئله‌ها به اندازهٔ واحد دقت کن.',col:'#7048e8',bg:'#f3f0ff',n:'سوم، ضرب کسرها'}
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

 return {p53Intro:p53Intro,p53Act:p53Act,p54Cls23:p54Cls23,p54Cls4Act:p54Cls4Act,p55Cls123:p55Cls123,p55Cls45:p55Cls45,p56Bees:p56Bees,p57Ex123:p57Ex123,p57Ex456:p57Ex456,p58Ex78910:p58Ex78910,p58Outro:p58Outro};
});
