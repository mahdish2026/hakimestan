/* پیش‌نمایش آموزشی صفحه‌های ۵۱ و ۵۲ (جمع و تفریق عددهای مخلوط)؛ نیازمند بازبینی شنیداری. */
MATHFILM.anims(function(K){
 'use strict';
 var S=K.S,T=K.T,g=K.g,op=K.op,pop=K.pop,C=K.C,cl=K.cl;
 function title(sv,cx){var bd=K.board(sv),cap=K.chip(sv,sv,cx.scene.name,{size:21,bg:C.teal,fill:'#fff',stroke:'none'});return function(P,x){bd.set(x.clk);pop(cap,380,46,P(0,0,.6));};}
 function tag(sv,par,text,opts){opts=opts||{};return K.chip(sv,par,text,{size:opts.size||20,ltr:!!opts.ltr,bg:opts.bg||'#e7f5ff',fill:opts.fill||C.ink,stroke:'none'});}
 function cue(P,cx,k,needle,d){return P(k,K.when(cx,k,needle),d||.7);}
 function mixed(par,w,n,d,o){
  o=o||{};var fs=o.size||22,c=g(par),col=o.fill||C.ink;
  var fr=K.frac(c,n,d,{size:fs,fill:o.fracFill||col});
  if(o.numFill)fr.num.setAttribute('fill',o.numFill);
  if(o.denFill)fr.den.setAttribute('fill',o.denFill);
  var fw=fr.__w,ww=String(w).length*fs*.78+4,tot=ww+6+fw;
  T(c,-tot/2+ww/2,fs*.08,String(w),{size:Math.round(fs*1.25),ltr:true,w:900,fill:o.wholeFill||col});
  K.at(fr,tot/2-fw/2,0);c.__w=tot;return c;
 }

 // Scene 1: کار در کلاس ص۵۱ (۵ عبارت)
 function p51Class(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var iList=[
   {x:580,y:178,txt:'۲ + ۱/۵ + ۱/۲ = ؟',n:'دو و یک پنجم به علاوه یک دوم'},
   {x:380,y:178,txt:'۳ + ۱ + ۱/۴ = ؟',n:'سه به علاوه یک و یک چهارم'},
   {x:180,y:178,txt:'(۵ + ۱/۲) − (۱ + ۱/۳) = ؟',n:'پنج و یک دوم منهای یک و یک سوم'},
   {x:490,y:296,txt:'۱۴ − ۱/۴ = ؟',n:'چهارده منهای یک چهارم'},
   {x:250,y:296,txt:'۴ + ۱/۶ − ۲ = ؟',n:'چهار و یک ششم منهای دو'}
  ];
  var iCards=iList.map(function(it){
   var c=K.card(sv,intro,188,78,{stroke:'#74c0fc',r:15});K.at(c,it.x,it.y);
   T(c,0,2,it.txt,{size:15,ltr:true,w:900,fill:C.ink});return c;
  });
  var iHint=tag(sv,intro,'به چهارده منهای یک چهارم دقت کن؛ از کجا یک چهارم کم می‌کنی؟',{size:17,bg:'#fff3bf'});

  var traySpec=[['۲ + ۷/۱۰',88,'جواب دو و هفت دهم'],['۴ + ۱/۴',234,'جواب چهار و یک چهارم'],['۴ + ۱/۶',380,'چهار و یک ششم است'],['۱۳ + ۳/۴',526,'سیزده و سه چهارم'],['۲ + ۱/۶',672,'دو و یک ششم است']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:15,bg:'#d3f9d8'});});

  // Stage 1: 2 1/5 + 1/2 = 2 7/10
  var st1=g(layer);
  var q1=tag(sv,st1,'۲ + ۱/۵ + ۱/۲',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q1,380,122);
  var s1a=tag(sv,st1,'۱/۵ = ۲/۱۰   (× ۲)',{ltr:true,size:20,bg:'#fff3bf'});
  var s1b=tag(sv,st1,'۱/۲ = ۵/۱۰   (× ۵)',{ltr:true,size:20,bg:'#fff3bf'});
  var s1c=tag(sv,st1,'۲ + ۲/۱۰ + ۵/۱۰ = ۲ + ۷/۱۰',{ltr:true,size:23,bg:'#d3f9d8'});s1c.setAttribute('data-p51-res','0');

  // Stage 2: 3 + 1 1/4 = 4 1/4
  var st2=g(layer);
  var q2=tag(sv,st2,'۳ + (۱ + ۱/۴)',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q2,380,132);
  var s2a=tag(sv,st2,'۳ + ۱ = ۴',{ltr:true,size:23,bg:'#fff3bf'});
  var s2b=tag(sv,st2,'۴ + ۱/۴',{ltr:true,size:26,bg:'#d3f9d8'});s2b.setAttribute('data-p51-res','1');

  // Stage 3: 5 1/2 - 1 1/3 = 4 1/6
  var st3=g(layer);
  var q3=tag(sv,st3,'(۵ + ۱/۲) − (۱ + ۱/۳)',{ltr:true,size:23,bg:'#e7f5ff'});K.at(q3,380,122);
  var s3a=tag(sv,st3,'۱/۲ = ۳/۶  (× ۳)   ,   ۱/۳ = ۲/۶  (× ۲)',{ltr:true,size:19,bg:'#fff3bf'});
  var s3b=tag(sv,st3,'۵ − ۱ = ۴   ,   ۳/۶ − ۲/۶ = ۱/۶',{ltr:true,size:20,bg:'#ffe8cc'});
  var s3c=tag(sv,st3,'۴ + ۱/۶',{ltr:true,size:25,bg:'#d3f9d8'});s3c.setAttribute('data-p51-res','2');

  // Stage 4: 14 - 1/4 = 13 3/4 (visual borrowing!)
  var st4=g(layer);
  var q4=tag(sv,st4,'۱۴ − ۱/۴',{ltr:true,size:26,bg:'#ffe3e3'});K.at(q4,380,118);
  var b13=g(st4);K.rr(b13,115,176,170,56,12,'#ffd43b','#e67700',2.5);T(b13,200,205,'۱۳ واحد کامل',{size:19,w:900,fill:'#7c2d12'});
  T(st4,306,205,'+',{size:26,ltr:true,w:900,fill:C.ink});
  var bar4=g(st4);
  for(var q=0;q<4;q++)K.rr(bar4,335+q*72,176,68,56,8,q<3?'#63e6be':'#ffe3e3',q<3?'#0ca678':'#e03131',2.5);
  var xOut=S(st4,'path',{d:'M557 184 L613 224 M613 184 L557 224',stroke:'#e03131','stroke-width':4,'stroke-linecap':'round'});
  var s4a=tag(sv,st4,'۱۴ = ۱۳ + ۴/۴',{ltr:true,size:22,bg:'#fff3bf'});
  var s4b=tag(sv,st4,'۱۳ + ۴/۴ − ۱/۴ = ۱۳ + ۳/۴',{ltr:true,size:23,bg:'#d3f9d8'});s4b.setAttribute('data-p51-res','3');

  // Stage 5: 4 1/6 - 2 = 2 1/6
  var st5=g(layer);
  var q5=tag(sv,st5,'(۴ + ۱/۶) − ۲',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q5,380,132);
  var s5a=tag(sv,st5,'۴ − ۲ = ۲',{ltr:true,size:23,bg:'#fff3bf'});
  var s5b=tag(sv,st5,'۲ + ۱/۶',{ltr:true,size:26,bg:'#d3f9d8'});s5b.setAttribute('data-p51-res','4');

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اولی:',.5),a2=cue(P,cx,1,'دومی:',.5),a3=cue(P,cx,1,'سومی:',.5),a4=cue(P,cx,1,'چهارمی:',.5),a5=cue(P,cx,1,'پنجمی:',.5);
   op(intro,1-a1);iList.forEach(function(it,i){op(iCards[i],cue(P,cx,0,it.n,.5));});pop(iHint,380,418,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(s1a,225,222,cue(P,cx,1,'می‌شود دو دهم'));pop(s1b,535,222,cue(P,cx,1,'می‌شود پنج دهم'));pop(s1c,380,330,cue(P,cx,1,'جواب دو و هفت دهم'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){pop(s2a,380,235,cue(P,cx,1,'سه را با یک جمع می‌کنیم'));pop(s2b,380,335,cue(P,cx,1,'جواب چهار و یک چهارم'));}
   var sh3=a3*(1-a4);op(st3,sh3);
   if(sh3>0){pop(s3a,380,214,cue(P,cx,1,'می‌شود سه ششم'));pop(s3b,380,294,cue(P,cx,1,'پنج منهای یک می‌شود چهار'));pop(s3c,380,378,cue(P,cx,1,'چهار و یک ششم است'));}
   var sh4=a4*(1-a5);op(st4,sh4);
   if(sh4>0){
    var br=cue(P,cx,1,'چهارده می‌شود سیزده و چهار چهارم');op(b13,br);op(bar4,br);pop(s4a,380,290,br);
    var sb=cue(P,cx,1,'سیزده و سه چهارم');op(xOut,sb);pop(s4b,380,374,sb);
   }
   op(st5,a5);
   if(a5>0){pop(s5a,380,235,cue(P,cx,1,'چهار منهای دو می‌شود دو'));pop(s5b,380,335,cue(P,cx,1,'دو و یک ششم است'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }

 // Scene 2: تمرین ۱ (الف) ص۵۱ — شامل انتقال واحد اضافه (۹ + ۵/۴ = ۱۰ + ۱/۴)
 function p51Ex1A(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var iList=[
   {x:545,y:186,txt:'(۷ + ۱/۴) + (۱ + ۱/۳) = ؟',n:'هفت و یک چهارم'},
   {x:215,y:186,txt:'(۷ + ۱/۲) + (۲ + ۳/۴) = ؟',n:'هفت و یک دوم'},
   {x:545,y:304,txt:'(۳ + ۲/۵) − ۲ = ؟',n:'سه و دو پنجم'},
   {x:215,y:304,txt:'۵ + (۱ + ۲/۳) = ؟',n:'پنج به علاوه یک و دو سوم'}
  ];
  var iCards=iList.map(function(it){var c=K.card(sv,intro,290,78,{stroke:'#74c0fc',r:15});K.at(c,it.x,it.y);T(c,0,2,it.txt,{size:18,ltr:true,w:900,fill:C.ink});return c;});
  var iHint=tag(sv,intro,'اگر صورت کسر حاصل از مخرج بزرگ‌تر شد، چه باید کرد؟',{size:18,bg:'#fff3bf'});

  var traySpec=[['۸ + ۷/۱۲',116,'هشت و هفت دوازدهم'],['۱۰ + ۱/۴',292,'ده و یک چهارم است'],['۱ + ۲/۵',468,'یک و دو پنجم است'],['۶ + ۲/۳',644,'شش و دو سوم است']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:16,bg:'#d3f9d8'});});

  // Stage 1: 7 1/4 + 1 1/3 = 8 7/12
  var st1=g(layer);
  var q1=tag(sv,st1,'(۷ + ۱/۴) + (۱ + ۱/۳)',{ltr:true,size:23,bg:'#e7f5ff'});K.at(q1,380,122);
  var s1a=tag(sv,st1,'۱/۴ = ۳/۱۲  (× ۳)   ,   ۱/۳ = ۴/۱۲  (× ۴)',{ltr:true,size:18,bg:'#fff3bf'});
  var s1b=tag(sv,st1,'۷ + ۱ = ۸   ,   ۳/۱۲ + ۴/۱۲ = ۷/۱۲',{ltr:true,size:19,bg:'#ffe8cc'});
  var s1c=tag(sv,st1,'۸ + ۷/۱۲',{ltr:true,size:26,bg:'#d3f9d8'});

  // Stage 2: 7 1/2 + 2 3/4 = 9 + 5/4 -> 10 1/4 (VISUAL OVERFLOW!)
  var st2=g(layer);
  var q2=tag(sv,st2,'(۷ + ۱/۲) + (۲ + ۳/۴)',{ltr:true,size:23,bg:'#e7f5ff'});K.at(q2,380,114);
  var s2a=tag(sv,st2,'۱/۲ = ۲/۴  (× ۲)   →   ۹ + ۵/۴',{ltr:true,size:20,bg:'#fff3bf'});
  // Visual 5 quarter tiles: 4 bundle into a full unit + 1 leftover
  var qGroup=g(st2);qGroup.setAttribute('data-ex1a-carry','');
  for(var i=0;i<4;i++)K.rr(qGroup,150+i*76,222,70,46,7,'#ffd43b','#e67700',2.5);
  K.rr(qGroup,144,216,312,58,10,'none','#2b8a3e',3.5);
  K.rr(qGroup,226,229,148,32,16,'#fff','#2b8a3e',2);
  T(qGroup,300,246,'۴/۴ = ۱',{size:18,ltr:true,w:900,fill:'#17614f'});
  T(qGroup,300,295,'یک واحد کامل به ۹ اضافه می‌شود',{size:16,w:900,fill:'#2b8a3e'});
  T(qGroup,482,246,'+',{size:24,ltr:true,w:900,fill:C.ink});
  K.rr(qGroup,512,222,70,46,7,'#74c0fc','#1971c2',2.5);T(qGroup,547,246,'۱/۴',{size:18,ltr:true,w:900,fill:'#1864ab'});
  var s2b=tag(sv,st2,'۹ + (۱ + ۱/۴) = ۱۰ + ۱/۴',{ltr:true,size:24,bg:'#d3f9d8'});

  // Stage 3: 3 2/5 - 2 = 1 2/5
  var st3=g(layer);
  var q3=tag(sv,st3,'(۳ + ۲/۵) − ۲',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q3,380,132);
  var s3a=tag(sv,st3,'۳ − ۲ = ۱',{ltr:true,size:23,bg:'#fff3bf'});
  var s3b=tag(sv,st3,'۱ + ۲/۵',{ltr:true,size:26,bg:'#d3f9d8'});

  // Stage 4: 5 + 1 2/3 = 6 2/3
  var st4=g(layer);
  var q4=tag(sv,st4,'۵ + (۱ + ۲/۳)',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q4,380,132);
  var s4a=tag(sv,st4,'۵ + ۱ = ۶',{ltr:true,size:23,bg:'#fff3bf'});
  var s4b=tag(sv,st4,'۶ + ۲/۳',{ltr:true,size:26,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'مورد اول:',.5),a2=cue(P,cx,1,'مورد دوم:',.5),a3=cue(P,cx,1,'مورد سوم:',.5),a4=cue(P,cx,1,'مورد چهارم:',.5);
   op(intro,1-a1);iList.forEach(function(it,i){op(iCards[i],cue(P,cx,0,it.n,.5));});pop(iHint,380,424,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){pop(s1a,380,214,cue(P,cx,1,'می‌شود سه دوازدهم'));pop(s1b,380,294,cue(P,cx,1,'هفت به علاوه یک می‌شود هشت'));pop(s1c,380,382,cue(P,cx,1,'هشت و هفت دوازدهم'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){
    pop(s2a,380,178,cue(P,cx,1,'دو چهارم به علاوه سه چهارم'));
    op(qGroup,cue(P,cx,1,'چهار چهارم به علاوه یک چهارم'));
    pop(s2b,380,356,cue(P,cx,1,'ده و یک چهارم است'));
   }
   var sh3=a3*(1-a4);op(st3,sh3);
   if(sh3>0){pop(s3a,380,235,cue(P,cx,1,'سه منهای دو می‌شود یک'));pop(s3b,380,335,cue(P,cx,1,'یک و دو پنجم است'));}
   op(st4,a4);
   if(a4>0){pop(s4a,380,235,cue(P,cx,1,'پنج به علاوه یک می‌شود شش'));pop(s4b,380,335,cue(P,cx,1,'شش و دو سوم است'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }

 // Scene 3: تمرین ۱ (ب) ص۵۱ — قرض گرفتن از عدد کامل در تفریق!
 function p51Ex1B(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var iList=[
   {x:545,y:186,txt:'(۸ + ۱/۱۰) − ۷/۱۰ = ؟',n:'هشت و یک دهم'},
   {x:215,y:186,txt:'(۵ + ۲/۵) − (۲ + ۴/۵) = ؟',n:'پنج و دو پنجم'},
   {x:545,y:304,txt:'(۳ + ۲/۳) − (۲ + ۱/۳) = ؟',n:'سه و دو سوم'},
   {x:215,y:304,txt:'۸ − (۳ + ۱/۴) = ؟',n:'هشت منهای سه و یک چهارم'}
  ];
  var iCards=iList.map(function(it){var c=K.card(sv,intro,290,78,{stroke:'#ff8787',r:15});K.at(c,it.x,it.y);T(c,0,2,it.txt,{size:18,ltr:true,w:900,fill:C.ink});return c;});
  var iHint=tag(sv,intro,'در کدام‌ها باید یک واحد کامل قرض بگیریم؟',{size:18,bg:'#fff3bf'});

  var traySpec=[['۷ + ۴/۱۰',116,'جواب هفت و چهار دهم'],['۲ + ۳/۵',292,'جواب دو و سه پنجم'],['۱ + ۱/۳',468,'جواب یک و یک سوم'],['۴ + ۳/۴',644,'چهار و سه چهارم است']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:16,bg:'#d3f9d8'});});

  // Stage 1: 8 1/10 - 7/10 -> 7 11/10 - 7/10 = 7 4/10
  var st1=g(layer);
  var q1=tag(sv,st1,'(۸ + ۱/۱۰) − ۷/۱۰',{ltr:true,size:24,bg:'#ffe3e3'});K.at(q1,380,118);
  var s1a=tag(sv,st1,'۸ = ۷ + ۱۰/۱۰   →   ۷ + ۱۱/۱۰',{ltr:true,size:21,bg:'#fff3bf'});s1a.setAttribute('data-borrow-step','0');
  // 11 tenth cells, 7 crossed out
  var b10=g(st1);
  for(var d=0;d<11;d++)K.rr(b10,118+d*48,238,44,40,5,d<4?'#63e6be':'#ffe3e3',d<4?'#0ca678':'#e03131',2);
  var s1b=tag(sv,st1,'۷ + ۱۱/۱۰ − ۷/۱۰ = ۷ + ۴/۱۰',{ltr:true,size:22,bg:'#d3f9d8'});

  // Stage 2: 5 2/5 - 2 4/5 -> 4 7/5 - 2 4/5 = 2 3/5
  var st2=g(layer);
  var q2=tag(sv,st2,'(۵ + ۲/۵) − (۲ + ۴/۵)',{ltr:true,size:23,bg:'#ffe3e3'});K.at(q2,380,118);
  var s2a=tag(sv,st2,'۵ = ۴ + ۵/۵   →   ۴ + ۷/۵',{ltr:true,size:21,bg:'#fff3bf'});
  var b5=g(st2);
  for(var d5=0;d5<7;d5++)K.rr(b5,155+d5*64,238,58,42,6,d5<3?'#63e6be':'#ffe3e3',d5<3?'#0ca678':'#e03131',2);
  var s2b=tag(sv,st2,'۴ − ۲ = ۲   ,   ۷/۵ − ۴/۵ = ۳/۵   →   ۲ + ۳/۵',{ltr:true,size:19,bg:'#d3f9d8'});

  // Stage 3: 3 2/3 - 2 1/3 (NO borrow needed!)
  var st3=g(layer);
  var q3=tag(sv,st3,'(۳ + ۲/۳) − (۲ + ۱/۳)',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q3,380,126);
  var s3ok=tag(sv,st3,'نیازی به قرض گرفتن نداریم! (دو سوم بزرگ‌تر از یک سوم است)',{size:17,bg:'#d3f9d8'});
  var s3b=tag(sv,st3,'۳ − ۲ = ۱   ,   ۲/۳ − ۱/۳ = ۱/۳   →   ۱ + ۱/۳',{ltr:true,size:19,bg:'#fff3bf'});

  // Stage 4: 8 - 3 1/4 -> 7 4/4 - 3 1/4 = 4 3/4 (warn against 5 1/4!)
  var st4=g(layer);
  var q4=tag(sv,st4,'۸ − (۳ + ۱/۴)',{ltr:true,size:25,bg:'#ffe3e3'});K.at(q4,380,118);
  var s4w=tag(sv,st4,'مواظب باش! پاسخ پنج و یک چهارم اشتباه است',{size:18,bg:'#ffe3e3'});
  var s4a=tag(sv,st4,'۸ = ۷ + ۴/۴',{ltr:true,size:22,bg:'#fff3bf'});
  var s4b=tag(sv,st4,'۷ − ۳ = ۴   ,   ۴/۴ − ۱/۴ = ۳/۴   →   ۴ + ۳/۴',{ltr:true,size:19,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اولی:',.5),a2=cue(P,cx,1,'دومی:',.5),a3=cue(P,cx,1,'سومی:',.5),a4=cue(P,cx,1,'چهارمی:',.5);
   op(intro,1-a1);iList.forEach(function(it,i){op(iCards[i],cue(P,cx,0,it.n,.5));});pop(iHint,380,424,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){var p1=cue(P,cx,1,'هفت و یازده دهم');pop(s1a,380,188,p1);op(b10,p1);pop(s1b,380,350,cue(P,cx,1,'جواب هفت و چهار دهم'));}
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){var p2=cue(P,cx,1,'چهار و هفت پنجم');pop(s2a,380,188,p2);op(b5,p2);pop(s2b,380,350,cue(P,cx,1,'جواب دو و سه پنجم'));}
   var sh3=a3*(1-a4);op(st3,sh3);
   if(sh3>0){pop(s3ok,380,230,cue(P,cx,1,'نیازی به قرض گرفتن نداریم'));pop(s3b,380,330,cue(P,cx,1,'جواب یک و یک سوم'));}
   op(st4,a4);
   if(a4>0){pop(s4w,380,192,cue(P,cx,1,'مواظب باش'));pop(s4a,380,268,cue(P,cx,1,'هفت و چهار چهارم'));pop(s4b,380,356,cue(P,cx,1,'چهار و سه چهارم است'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }

 // Scene 4: تمرین ۲ و ۳ ص۵۱ — رانندگی مریم و صدیقه + مسئله‌سازی ۴ ۱/۲ + ۱ ۱/۲
 function p51Ex23(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var cA=K.card(sv,intro,300,118,{stroke:'#1971c2',r:16});K.at(cA,540,210);
  T(cA,0,-32,'مریم (ساعت)',{size:18,w:900,fill:'#1971c2'});K.at(mixed(cA,3,1,5,{size:24}),0,14);
  var cB=K.card(sv,intro,300,118,{stroke:'#0ca678',r:16});K.at(cB,220,210);
  T(cB,0,-32,'صدیقه (ساعت)',{size:18,w:900,fill:'#0ca678'});K.at(mixed(cB,1,1,4,{size:24}),0,14);
  var iHint=tag(sv,intro,'تمرین ۲: اختلاف و مجموع زمان‌ها؟   |   تمرین ۳: ساخت مسئلهٔ جمع',{size:17,bg:'#fff3bf'});

  var traySpec=[['اختلاف','۱ + ۱۹/۲۰',160,'یک و نوزده بیستم ساعت'],['مجموع','۴ + ۹/۲۰',385,'چهار و نه بیستم ساعت'],['تمرین ۳','۶',600,'برابر شش متر است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 2 difference + sum
  var st1=g(layer);
  var h1=tag(sv,st1,'۳ + ۱/۵ = ۳ + ۴/۲۰   ,   ۱ + ۱/۴ = ۱ + ۵/۲۰',{ltr:true,size:18,bg:'#e7f5ff'});
  var d1=tag(sv,st1,'۳ + ۴/۲۰ = ۲ + ۲۴/۲۰',{ltr:true,size:21,bg:'#fff3bf'});
  var d2=tag(sv,st1,'(۲ + ۲۴/۲۰) − (۱ + ۵/۲۰) = ۱ + ۱۹/۲۰',{ltr:true,size:21,bg:'#ffe8cc'});
  var sm=tag(sv,st1,'(۳ + ۴/۲۰) + (۱ + ۵/۲۰) = ۴ + ۹/۲۰',{ltr:true,size:21,bg:'#d3f9d8'});

  // Stage 2: Ex 3 sample story 4 1/2 + 1 1/2 = 6
  var st2=g(layer);
  var story=K.card(sv,st2,610,82,{stroke:'#7048e8',r:16});K.at(story,380,146);
  T(story,0,-12,'نمونهٔ مسئله: سارا چهار و نیم متر و سپس یک و نیم متر پارچه خرید',{size:17,w:900,fill:'#5f3dc4'});
  T(story,0,16,'روی هم چند متر پارچه دارد؟ (پاسخ‌های داستانی دیگر هم درست‌اند)',{size:15,w:700,fill:'#495057'});
  var strip=g(st2);
  for(var u=0;u<4;u++)K.rr(strip,100+u*82,226,76,40,6,'#ffd43b','#e67700',2);
  K.rr(strip,428,226,38,40,6,'#74c0fc','#1971c2',2);
  K.rr(strip,474,226,38,40,6,'#63e6be','#0ca678',2);
  K.rr(strip,520,226,76,40,6,'#ffd43b','#e67700',2);
  var eq3=tag(sv,st2,'۴ + ۱ = ۵   ,   ۱/۲ + ۱/۲ = ۱   →   ۵ + ۱ = ۶',{ltr:true,size:21,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین دوم را حل می‌کنیم',.5),a2=cue(P,cx,1,'حالا تمرین سوم:',.5);
   op(intro,1-a1);pop(iHint,380,380,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(h1,380,132,cue(P,cx,1,'چهار بیستم'));
    pop(d1,380,214,cue(P,cx,1,'دو و بیست و چهار بیستم'));
    pop(d2,380,294,cue(P,cx,1,'یک و نوزده بیستم ساعت'));
    pop(sm,380,378,cue(P,cx,1,'چهار و نه بیستم ساعت'));
   }
   op(st2,a2);
   if(a2>0){op(strip,cue(P,cx,1,'چهار به علاوه یک می‌شود پنج'));pop(eq3,380,348,cue(P,cx,1,'برابر شش متر است'));}
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 5: تمرین ۴ و ۵ ص۵۲ — کاغذ باطلهٔ مینا + تحلیل ۴ تساوی ۲ و ۳/۵
 function p52Ex45(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,300,110,{stroke:'#0ca678',r:16});K.at(c1,540,210);
  T(c1,0,-22,'تمرین ۴: کاغذ باطله',{size:18,w:900,fill:'#0ca678'});T(c1,0,16,'۵ − (۳ + ۱/۴) = ؟',{size:21,ltr:true,w:900,fill:C.ink});
  var c2=K.card(sv,intro,300,110,{stroke:'#7048e8',r:16});K.at(c2,220,210);
  T(c2,0,-22,'تمرین ۵: کدام تساوی درست است؟',{size:17,w:900,fill:'#7048e8'});T(c2,0,16,'۲ + ۳/۵ = ؟',{size:21,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'اول خودت هر دو تمرین را حل کن و علت خطاها را پیدا کن',{size:18,bg:'#fff3bf'});

  var traySpec=[['تمرین ۴ (کیلوگرم)','۱ + ۳/۴',220,'یک و سه چهارم کیلوگرم'],['تمرین ۵ (درست)','۲ + ۳/۵ = ۱۳/۵',540,'برابر سیزده پنجم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:16,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: Ex 4 (5 - 3 1/4 = 1 3/4)
  var st1=g(layer);
  var q1=tag(sv,st1,'۵ − (۳ + ۱/۴)',{ltr:true,size:25,bg:'#e7f5ff'});K.at(q1,380,118);
  var bags=g(st1);
  for(var b=0;b<4;b++){K.rr(bags,110+b*106,174,94,48,8,b<3?'#ffe3e3':'#ffd43b',b<3?'#e03131':'#e67700',2);T(bags,157+b*106,199,'۱ کیلو',{size:15,w:900,fill:C.ink});}
  for(var q4=0;q4<4;q4++)K.rr(bags,534+q4*32,174,28,48,4,q4===0?'#ffe3e3':'#63e6be',q4===0?'#e03131':'#0ca678',2);
  var s1a=tag(sv,st1,'۵ = ۴ + ۴/۴',{ltr:true,size:22,bg:'#fff3bf'});
  var s1b=tag(sv,st1,'(۴ + ۴/۴) − (۳ + ۱/۴) = ۱ + ۳/۴',{ltr:true,size:22,bg:'#d3f9d8'});
  var s1c=tag(sv,st1,'(۳ + ۱/۴) + (۱ + ۳/۴) = ۵   ✓',{ltr:true,size:19,bg:'#e5dbff'});

  // Stage 2: Ex 5 (2 3/5 = 13/5 + error analysis of wrong options)
  var st2=g(layer);
  var bars=g(st2);
  for(var u2=0;u2<2;u2++)for(var p5=0;p5<5;p5++)K.rr(bars,110+u2*180+p5*34,110,31,36,4,'#ffd43b','#e67700',1.6);
  for(var p5b=0;p5b<5;p5b++)K.rr(bars,486+p5b*34,110,31,36,4,p5b<3?'#74c0fc':'#fff','#1971c2',1.6);
  var calc=tag(sv,st2,'۲ × ۵ = ۱۰   →   ۱۰ + ۳ = ۱۳   →   ۱۳/۵',{ltr:true,size:20,bg:'#d3f9d8'});
  var opts=[
   {x:630,txt:'۱۰/۵',why:'صورت ۳ جا افتاد',ok:false,n:'سه پنجم فراموش شده'},
   {x:465,txt:'۱۳/۵',why:'درست ✓',ok:true,n:'برابر سیزده پنجم است'},
   {x:300,txt:'۲۳/۵',why:'چسباندن رقم‌ها',ok:false,n:'کنار هم چسبانده شده‌اند'},
   {x:135,txt:'۶/۵',why:'ضرب دو در سه!',ok:false,n:'دو را در صورت سه ضرب کرده‌اند'}
  ];
  var oCards=opts.map(function(o,idx){
   var c=K.card(sv,st2,144,96,{stroke:o.ok?'#2b8a3e':'#e03131',r:14});K.at(c,o.x,338);
   K.rr(c,-72,-48,144,96,14,o.ok?'#d3f9d8':'#fff5f5',o.ok?'#2b8a3e':'#e03131',o.ok?3:2);
   T(c,0,-14,o.txt,{size:22,ltr:true,w:900,fill:o.ok?'#17614f':'#c92a2a'});
   var wT=T(c,0,22,o.why,{size:13,w:900,fill:o.ok?'#2b8a3e':'#e03131'});wT.setAttribute('data-ex5-why',String(idx));
   return {c:c,wT:wT};
  });

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اول تمرین چهارم را حل می‌کنیم',.5),a2=cue(P,cx,1,'حالا بریم سراغ تمرین پنجم:',.5);
   op(intro,1-a1);pop(iHint,380,382,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    var b1=cue(P,cx,1,'چهار و چهار چهارم است');op(bags,b1);pop(s1a,380,268,b1);
    pop(s1b,380,336,cue(P,cx,1,'یک و سه چهارم کیلوگرم'));
    pop(s1c,380,404,cue(P,cx,1,'برای بررسی'));
   }
   op(st2,a2);
   if(a2>0){
    op(bars,cue(P,cx,1,'دو ضربدر پنج یعنی ده پنجم'));
    pop(calc,380,214,cue(P,cx,1,'برابر سیزده پنجم است'));
    opts.forEach(function(o,i){op(oCards[i].c,a2);op(oCards[i].wT,cue(P,cx,1,o.n));});
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }


 // Scene 0: شروع کار در کلاس و تمرین‌های ص۵۱ و ۵۲
 function p51Intro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var hero=K.card(sv,layer,600,126,{stroke:C.teal,r:20});K.at(hero,380,164);
  K.rr(hero,-300,-63,600,126,20,'#e6fcf5',C.teal,2.8);
  T(hero,0,-20,'جمع و تفریق عددهای مخلوط — صفحه‌های ۵۱ و ۵۲',{size:21,w:900,fill:C.teal});
  T(hero,0,22,'کار در کلاس و حل کامل هشت تمرین  |  آموزگار: مهدی شریفیان',{size:16,w:700,fill:'#2b8a3e'});
  var cards=[
   {x:585,y:310,t:'کار در کلاس ص۵۱',d:'۵ عبارت و قرض واحد',col:'#1971c2',n:'کار در کلاس'},
   {x:380,y:310,t:'تمرین ۱ تا ۳ ص۵۱',d:'مخرج مشترک، انتقال، قرض',col:'#e67700',n:'پنجاه و یک'},
   {x:175,y:310,t:'تمرین ۴ تا ۸ ص۵۲',d:'مسئله، خطایابی، جای خالی',col:'#7048e8',n:'پنجاه و دو'}
  ];
  var cEls=cards.map(function(it){
   var c=K.card(sv,layer,188,92,{stroke:it.col,r:14});K.at(c,it.x,it.y);
   T(c,0,-16,it.t,{size:16,w:900,fill:it.col});T(c,0,18,it.d,{size:13,w:700,fill:'#495057'});return c;
  });
  var rule=tag(sv,layer,'سر هر مکث، اول با مداد در دفترت حل کن و بعد مقایسه کن',{size:17,bg:'#fff3bf'});
  return function(t,P,x){
   frame(P,x);
   op(hero,P(0,0,.6));
   cards.forEach(function(it,i){op(cEls[i],cue(P,cx,0,it.n,.6));});
   pop(rule,380,432,cue(P,cx,0,'سر هر مکث',.6));
  };
 }

 // Scene 6: تمرین ۶ ص۵۲ — بررسی سه روش تفریق (۳ ۱/۵ − ۲/۵)
 function p52Ex6(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var qChip=tag(sv,layer,'(۳ + ۱/۵) − ۲/۵',{ltr:true,size:24,bg:'#e7f5ff'});K.at(qChip,380,114);
  var methods=[
   {x:600,lbl:'روش راست',sub:'تبدیل به کسر',eq1:'۱۶/۵ − ۲/۵ = ۱۴/۵',eq2:'= ۲ + ۴/۵',ok:true,n:'اول روش راست:',ver:'کاملاً درست ✓'},
   {x:380,lbl:'روش وسط',sub:'جابه‌جایی اشتباه!',eq1:'(۳ + ۱/۵) − ۲/۵',eq2:'= ۳ + ۱/۵',ok:false,n:'اما به روش وسط نگاه کن!',ver:'نادرست ✗'},
   {x:160,lbl:'روش چپ',sub:'قرض از عدد کامل',eq1:'(۲ + ۶/۵) − ۲/۵',eq2:'= ۲ + ۴/۵',ok:true,n:'حالا روش چپ:',ver:'کاملاً درست ✓'}
  ];
  var mCards=methods.map(function(m,idx){
   var c=K.card(sv,layer,204,174,{stroke:'#adb5bd',r:16});K.at(c,m.x,256);
   var bg=K.rr(c,-102,-87,204,174,16,'#fff','#adb5bd',2.5);
   T(c,0,-60,m.lbl,{size:17,w:900,fill:C.ink});
   T(c,0,-18,m.eq1,{size:15,ltr:true,w:900,fill:C.ink});
   T(c,0,14,m.eq2,{size:18,ltr:true,w:900,fill:m.ok?'#17614f':'#c92a2a'});
   var badge=g(c);
   K.rr(badge,-82,36,164,34,12,m.ok?'#d3f9d8':'#ffe3e3',m.ok?'#2b8a3e':'#e03131',2);
   T(badge,0,54,m.ver,{size:15,w:900,fill:m.ok?'#17614f':'#c92a2a'});
   badge.setAttribute('data-ex6-ver',String(idx));
   var subT=T(c,0,-38,m.sub,{size:13,w:700,fill:m.ok?'#2b8a3e':'#e03131'});
   return {c:c,bg:bg,badge:badge,subT:subT,ok:m.ok};
  });
  var why=tag(sv,layer,'خطای روش وسط: جای صورت‌ها عوض شد و از ۳ قرض گرفته نشد!',{size:16,bg:'#ffe3e3'});
  var ans=tag(sv,layer,'۲ + ۴/۵',{ltr:true,size:21,bg:'#d3f9d8'});
  var ansLbl=T(layer,380,442,'پاسخ درست (روش وسط نادرست است)',{size:14,w:900,fill:'#17614f'});
  return function(t,P,x){
   frame(P,x);
   op(qChip,P(0,0,.5));
   var iR=cue(P,cx,0,'روش راست می‌گوید',.5),iM=cue(P,cx,0,'روش وسط نوشته',.5),iL=cue(P,cx,0,'روش چپ نوشته',.5);
   var vR=cue(P,cx,1,'دو و چهار پنجم کاملاً درست است',.6),vL=cue(P,cx,1,'این روش هم کاملاً درست است',.6),vM=cue(P,cx,1,'اما به روش وسط نگاه کن!',.6);
   var vList=[vR,vM,vL],iList=[iR,iM,iL];
   mCards.forEach(function(mc,i){
    op(mc.c,Math.max(iList[i],vList[i]));
    op(mc.badge,vList[i]);op(mc.subT,vList[i]);
    if(vList[i]>.2)mc.bg.setAttribute('stroke',mc.ok?'#2b8a3e':'#e03131');
   });
   pop(why,380,388,cue(P,cx,1,'جای صورت‌ها را عوض کرده',.6));
   var fin=cue(P,cx,1,'فقط روش وسط نادرست است',.6);
   op(ansLbl,fin);pop(ans,380,476,fin);
  };
 }

 // Scene 7: تمرین ۷ ص۵۲ — پیدا کردن دو عدد مخلوط گمشده روی محور
 function p52Ex7(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var ic1=K.card(sv,intro,300,104,{stroke:'#1971c2',r:15});K.at(ic1,540,224);
  T(ic1,0,-22,'جای خالی اول',{size:16,w:900,fill:'#1971c2'});T(ic1,0,16,'(۸ + ۲/۳) − [ ? ] = ۲ + ۱/۳',{size:18,ltr:true,w:900,fill:C.ink});
  var ic2=K.card(sv,intro,300,104,{stroke:'#7048e8',r:15});K.at(ic2,220,224);
  T(ic2,0,-22,'جای خالی دوم',{size:16,w:900,fill:'#7048e8'});T(ic2,0,16,'(۲ + ۱/۴) + [ ? ] = ۵ + ۱/۲',{size:18,ltr:true,w:900,fill:C.ink});
  var iHint=tag(sv,intro,'راهنمایی کتاب: از محور اعداد یا شکل کمک بگیر',{size:18,bg:'#fff3bf'});

  var traySpec=[['جای خالی اول','۶ + ۱/۳',230,'شش و یک سوم است'],['جای خالی دوم','۳ + ۱/۴',530,'سه و یک چهارم است']];
  var tray=traySpec.map(function(ts){
   var cg=g(layer);var ch=tag(sv,cg,ts[1],{ltr:true,size:17,bg:'#d3f9d8'});K.at(ch,0,8);
   T(cg,0,-19,ts[0],{size:13,w:900,fill:'#17614f'});return cg;
  });

  // Stage 1: 8 2/3 - [6 1/3] = 2 1/3 with number line
  var st1=g(layer);
  var q1=tag(sv,st1,'(۸ + ۲/۳) − [ ? ] = ۲ + ۱/۳',{ltr:true,size:22,bg:'#e7f5ff'});K.at(q1,380,118);
  var nl1=g(st1);
  S(nl1,'line',{x1:100,y1:215,x2:660,y2:215,stroke:C.ink,'stroke-width':3,'stroke-linecap':'round'});
  for(var k=2;k<=9;k++){var kx=115+(k-2)*74;S(nl1,'line',{x1:kx,y1:206,x2:kx,y2:224,stroke:C.ink,'stroke-width':2});T(nl1,kx,242,String(k),{size:14,ltr:true,w:900,fill:C.ink});}
  // Point 2 1/3 at 115 + 74/3 = 140; point 8 2/3 at 115 + 6.667*74 = 608
  S(nl1,'circle',{cx:608,cy:215,r:7,fill:'#1971c2'});S(nl1,'circle',{cx:140,cy:215,r:7,fill:'#2b8a3e'});
  var arc1=S(nl1,'path',{d:'M608 208 Q374 142 146 208',fill:'none',stroke:'#e03131','stroke-width':3.5,'stroke-dasharray':'7 5'});
  var jmp1=tag(sv,nl1,'− (۶ + ۱/۳)',{ltr:true,size:17,bg:'#ffe3e3'});K.at(jmp1,374,166);
  var s1a=tag(sv,st1,'(۸ + ۲/۳) − (۲ + ۱/۳) = ۶ + ۱/۳',{ltr:true,size:21,bg:'#d3f9d8'});
  var s1b=tag(sv,st1,'(۲ + ۱/۳) + (۶ + ۱/۳) = ۸ + ۲/۳   ✓',{ltr:true,size:18,bg:'#e5dbff'});

  // Stage 2: 2 1/4 + [3 1/4] = 5 1/2 (= 5 2/4) with number line
  var st2=g(layer);
  var q2=tag(sv,st2,'(۲ + ۱/۴) + [ ? ] = ۵ + ۱/۲',{ltr:true,size:22,bg:'#e7f5ff'});K.at(q2,380,114);
  var eq2=tag(sv,st2,'۵ + ۱/۲ = ۵ + ۲/۴   (× ۲)',{ltr:true,size:19,bg:'#fff3bf'});
  var nl2=g(st2);
  S(nl2,'line',{x1:100,y1:264,x2:660,y2:264,stroke:C.ink,'stroke-width':3,'stroke-linecap':'round'});
  for(var m=2;m<=6;m++){var mx=120+(m-2)*130;S(nl2,'line',{x1:mx,y1:255,x2:mx,y2:273,stroke:C.ink,'stroke-width':2});T(nl2,mx,290,String(m),{size:15,ltr:true,w:900,fill:C.ink});}
  // 2 1/4 -> 152.5 ; 5 2/4 -> 575
  S(nl2,'circle',{cx:153,cy:264,r:7,fill:'#7048e8'});S(nl2,'circle',{cx:575,cy:264,r:7,fill:'#2b8a3e'});
  S(nl2,'path',{d:'M153 256 Q364 198 568 256',fill:'none',stroke:'#2b8a3e','stroke-width':3.5,'stroke-dasharray':'7 5'});
  var jmp2=tag(sv,nl2,'+ (۳ + ۱/۴)',{ltr:true,size:17,bg:'#d3f9d8'});K.at(jmp2,364,218);
  var s2a=tag(sv,st2,'(۵ + ۲/۴) − (۲ + ۱/۴) = ۳ + ۱/۴',{ltr:true,size:21,bg:'#d3f9d8'});
  var s2b=tag(sv,st2,'(۲ + ۱/۴) + (۳ + ۱/۴) = ۵ + ۲/۴ = ۵ + ۱/۲   ✓',{ltr:true,size:17,bg:'#e5dbff'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اولی:',.5),a2=cue(P,cx,1,'حالا دومی:',.5);
   op(intro,1-a1);pop(iHint,380,382,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(nl1,cue(P,cx,1,'روی محور اعداد'));op(arc1,cue(P,cx,1,'دو و یک سوم را از هشت و دو سوم کم می‌کنیم'));
    pop(s1a,380,318,cue(P,cx,1,'شش و یک سوم است'));pop(s1b,380,390,cue(P,cx,1,'برای بررسی:'));
   }
   op(st2,a2);
   if(a2>0){
    pop(eq2,380,174,cue(P,cx,1,'پنج و دو چهارم است'));
    op(nl2,cue(P,cx,1,'حالا روی محور'));
    pop(s2a,380,342,cue(P,cx,1,'سه و یک چهارم است'));
    pop(s2b,380,404,cue(P,cx,1,'بررسی کنیم:'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[2],472,cue(P,cx,1,ts[3]));});
  };
 }

 // Scene 8: تمرین ۸ ص۵۲ — مسئلهٔ ساخت مسجد (۱ − (۱/۲ + ۱/۳) = ۱/۶)
 function p52Ex8(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var intro=g(layer);
  var c1=K.card(sv,intro,290,112,{stroke:'#0ca678',r:16});K.at(c1,540,218);
  T(c1,0,-26,'نفر اول نیکوکار',{size:17,w:900,fill:'#0ca678'});K.at(K.frac(c1,1,2,{size:26,fill:C.ink}),0,18);
  var c2=K.card(sv,intro,290,112,{stroke:'#e67700',r:16});K.at(c2,220,218);
  T(c2,0,-26,'نفر دوم نیکوکار',{size:17,w:900,fill:'#e67700'});K.at(K.frac(c2,1,3,{size:26,fill:C.ink}),0,18);
  var iHint=tag(sv,intro,'کل هزینه یک واحد کامل است؛ چه مقدار باقی مانده است؟',{size:18,bg:'#fff3bf'});

  var sol=g(layer);
  var lblBar=T(sol,380,116,'کل هزینهٔ ساخت مسجد ۶ قسمت مساوی (۱ واحد کامل) است',{size:17,w:900,fill:C.teal});
  var bar=g(sol);
  // 6 equal cells from x=110 to x=650 (width 90 each)
  var cells=[];
  for(var i=0;i<6;i++){
   var col=i<3?'#63e6be':(i<5?'#ffd43b':'#f3f0ff');
   var str=i<3?'#0ca678':(i<5?'#e67700':'#7048e8');
   var cell=g(bar);
   K.rr(cell,110+i*90,140,84,64,8,col,str,i===5?3:2);
   T(cell,152+i*90,173,'۱/۶',{size:18,ltr:true,w:900,fill:i<3?'#087f5b':(i<5?'#9c4221':'#5f3dc4')});
   cells.push(cell);
  }
  var leg1=tag(sv,sol,'نفر اول',{size:15,bg:'#d3f9d8'});var leg2=tag(sv,sol,'نفر دوم',{size:15,bg:'#fff3bf'});var leg3=tag(sv,sol,'باقی‌مانده',{size:15,bg:'#e5dbff'});
  var eq1=tag(sv,sol,'۱/۲ = ۳/۶   ,   ۱/۳ = ۲/۶   →   ۳/۶ + ۲/۶ = ۵/۶',{ltr:true,size:19,bg:'#e7f5ff'});
  var eq2=tag(sv,sol,'۱ − ۵/۶ = ۶/۶ − ۵/۶ = ۱/۶',{ltr:true,size:23,bg:'#d3f9d8'});eq2.setAttribute('data-ex8-ans','');
  var eq3=tag(sv,sol,'۳/۶ + ۲/۶ + ۱/۶ = ۶/۶ = ۱   ✓',{ltr:true,size:18,bg:'#e5dbff'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'کل هزینهٔ ساخت مسجد',.5);
   op(intro,1-a1);pop(iHint,380,382,P(0,.15,.6)*(1-a1));
   op(sol,a1);
   if(a1>0){
    var p6=cue(P,cx,1,'به شش قسمت مساوی'),p1=cue(P,cx,1,'سه ششم'),p2=cue(P,cx,1,'دو ششم'),pSum=cue(P,cx,1,'پنج ششم'),pRem=cue(P,cx,1,'دقیقاً یک ششم'),pChk=cue(P,cx,1,'بررسی کنیم:');
    op(lblBar,p6);
    for(var j=0;j<3;j++)op(cells[j],p1);
    for(var j2=3;j2<5;j2++)op(cells[j2],p2);
    op(cells[5],pRem);
    pop(leg1,242,232,p1);pop(leg2,467,232,p2);pop(leg3,602,232,pRem);
    pop(eq1,380,298,pSum);
    pop(eq2,380,374,pRem);
    pop(eq3,380,450,pChk);
   }
  };
 }

 // Scene 9: جمع‌بندی سه نکتهٔ طلایی و پایان
 function p52Outro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var rules=[
   {y:134,num:'۱',txt:'برای جمع و تفریق کسرها، همیشه اول مخرج مشترک بگیر.',col:'#1971c2',bg:'#e7f5ff',n:'اول، برای جمع'},
   {y:222,num:'۲',txt:'در جمع اگر صورت از مخرج بزرگ‌تر شد، واحد کاملش را روی عدد کامل بگذار.',col:'#2b8a3e',bg:'#d3f9d8',n:'دوم، در جمع'},
   {y:310,num:'۳',txt:'در تفریق اگر کسر اول کوچک‌تر بود، از عدد کامل قرض بگیر؛ جای صورت‌ها را عوض نکن!',col:'#c92a2a',bg:'#ffe3e3',n:'سوم، در تفریق'}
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

 return {p51Intro:p51Intro,p51Class:p51Class,p51Ex1A:p51Ex1A,p51Ex1B:p51Ex1B,p51Ex23:p51Ex23,p52Ex45:p52Ex45,p52Ex6:p52Ex6,p52Ex7:p52Ex7,p52Ex8:p52Ex8,p52Outro:p52Outro};
});
