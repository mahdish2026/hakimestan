/* مرور فصل: پیش‌نویس با مکث و مدل مستقل هر مسئله؛ بازبینی شنیداری ضروری است. */
MATHFILM.anims(function(K){
 'use strict';var C=K.C,g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl;
 function frame(sv,cx){var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:1}),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});return{intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};}
 function tag(sv,p,s,ltr,size){return K.chip(sv,p,s,{size:size||19,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
 function pr(P,cx,s){return P(1,K.when(cx,1,s),.9);}
 function paper(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'هر سال: ۲۰۰٬۰۰۰ تن کاغذ',false,23),years=g(z.body),conversion=g(z.body),woodStage=g(z.body),boxes=[];
  for(var i=0;i<5;i++){var a=g(years);K.rr(a,-53,-32,106,64,12,'#fff3bf','#f08c00',3);T(a,0,0,'۲۰۰٬۰۰۰',{size:18,ltr:true,fill:C.ink});boxes.push(a);}
  var label=tag(sv,years,'۵ سال، ۵ گروه کاغذ بر حسب تن',false,19),units=tag(sv,years,'۵ × ۲۰۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰',true,23),tons=tag(sv,years,'یک میلیون تن کاغذ',false,21);
  var ton=tag(sv,conversion,'هر تن ۱۰۰۰ کیلوگرم است',false,20),source=tag(sv,conversion,'۱٬۰۰۰٬۰۰۰ تن',false,21),target=tag(sv,conversion,'۱٬۰۰۰٬۰۰۰٬۰۰۰ کیلوگرم',false,20),calc=tag(sv,conversion,'۱٬۰۰۰٬۰۰۰ × ۱٬۰۰۰ = ۱٬۰۰۰٬۰۰۰٬۰۰۰',true,19);
  var convert=K.flow(sv,conversion,{x1:180,y1:300,x2:580,y2:300,bend:-.25,col:'#1971c2',label:'ضرب در ۱۰۰۰',ls:17}),fly=K.fly(sv,conversion,'× ۱۰۰۰',{size:16,bg:'#fff3bf'});
  var paper=tag(sv,woodStage,'۱ میلیارد کیلوگرم کاغذ',false,20),wood=tag(sv,woodStage,'۳ میلیارد کیلوگرم چوب',false,20),why=tag(sv,woodStage,'برای هر کیلو کاغذ، ۳ کیلو چوب',false,19),times=tag(sv,woodStage,'۱٬۰۰۰٬۰۰۰٬۰۰۰ × ۳ = ۳٬۰۰۰٬۰۰۰٬۰۰۰',true,19),answer=tag(sv,woodStage,'کاغذ: ۱ میلیون تن؛ چوب: ۳ میلیارد کیلوگرم',false,18);
  var arrow=K.flow(sv,woodStage,{x1:180,y1:300,x2:580,y2:300,bend:-.25,col:'#2f9e44',label:'ضرب در ۳',ls:17}),fly2=K.fly(sv,woodStage,'× ۳',{size:16,bg:'#d3f9d8'});
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,260,P(0,.15,.8));var c=P(1,K.when(cx,1,'هر تن هزار کیلوگرم'),.7),w=P(1,K.when(cx,1,'برای هر کیلوگرم کاغذ'),.7);op(years,1-c);op(conversion,c*(1-w));op(woodStage,w);
   var p=P(1,K.when(cx,1,'پنج گروه دویست هزار'),2.5);pop(label,380,155,p);boxes.forEach(function(a,i){pop(a,120+i*130,230,cl(p*5-i));});pop(units,380,330,pr(P,cx,'پنج ضربدر دویست هزار'));pop(tons,380,395,pr(P,cx,'یک میلیون تن کاغذ'));
   pop(ton,380,155,c);pop(source,180,360,c);var cp=P(1,K.when(cx,1,'یک میلیون تن برابر'),1.7);convert.set(cp);fly.set(cp,180,300,580,300,40);pop(target,580,360,cp);pop(calc,380,430,cp);
   pop(why,380,155,w);pop(paper,180,360,w);var wp=P(1,K.when(cx,1,'یک میلیارد ضربدر سه'),1.7);arrow.set(wp);fly2.set(wp,180,300,580,300,40);pop(wood,580,360,wp);pop(times,380,420,wp);pop(answer,380,485,pr(P,cx,'پس دو جواب ما'));
  };
 }
 function axis(kind){return function(sv,cx){var z=frame(sv,cx),before=kind==='before',q=tag(sv,z.intro,before?'۸ ساعت و ۵۰ دقیقه قبل از ۷:۲۴ شنبه':'از غروب ۱۶:۲۰ تا طلوع ۶:۳۹',false,22),xv=[115,380,645],y=265;
 T(z.body,380,145,'محور شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
 S(z.body,'line',{x1:xv[0],y1:y,x2:xv[2],y2:y,stroke:'#c5d5d0','stroke-width':5});var l1=S(z.body,'line',{x1:before?xv[2]:xv[0],y1:y,x2:before?xv[2]:xv[0],y2:y,stroke:'#1971c2','stroke-width':7}),l2=S(z.body,'line',{x1:xv[1],y1:y,x2:xv[1],y2:y,stroke:'#e67700','stroke-width':7}),dot=S(z.body,'circle',{cx:0,cy:y,r:10,fill:'#2f9e44'});
 var labels=(before?['جمعه ۲۲:۳۴','شنبه ۰۰:۰۰','شنبه ۷:۲۴']:['غروب ۱۶:۲۰','نیمه‌شب ۰۰:۰۰','طلوع ۶:۳۹']).map(function(a){return tag(sv,z.body,a,false,18);});var dist=(before?['۱ ساعت و ۲۶ دقیقه','۷ ساعت و ۲۴ دقیقه']:['۷ ساعت و ۴۰ دقیقه','۶ ساعت و ۳۹ دقیقه']).map(function(a){return tag(sv,z.body,a,false,17);});var calc=tag(sv,z.body,before?'۸:۵۰ − ۷:۲۴ = ۱:۲۶':'۴۰ + ۳۹ = ۷۹ دقیقه',true,21),answer=tag(sv,z.body,before?'پاسخ: جمعه ساعت ۲۲:۳۴':'پاسخ: ۱۴ ساعت و ۱۹ دقیقه',false,21),extra=tag(sv,z.body,before?'پیش از نیمه‌شب: روز جمعه':'۷۹ دقیقه: ۱ ساعت و ۱۹ دقیقه',false,18);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,260,P(0,.2,.8));var a=pr(P,cx,before?'هفت ساعت و بیست و چهار دقیقه عقب':'از شانزده و بیست تا بیست و چهار'),b=pr(P,cx,before?'از نیمه‌شب که به عقب':'از نیمه‌شب تا شش و سی و نه');l1.setAttribute('x2',before?xv[2]-(xv[2]-xv[1])*a:xv[0]+(xv[1]-xv[0])*a);l2.setAttribute('x2',before?xv[1]-(xv[1]-xv[0])*b:xv[1]+(xv[2]-xv[1])*b);dot.setAttribute('cx',before?(b>0?xv[1]-(xv[1]-xv[0])*b:xv[2]-(xv[2]-xv[1])*a):(b>0?xv[1]+(xv[2]-xv[1])*b:xv[0]+(xv[1]-xv[0])*a));op(dot,Math.max(a,b));labels.forEach(function(v,i){pop(v,xv[i],315,before?(i===2?1:i===1?a:b):(i===0?1:i===1?a:b));});pop(dist[before?1:0],(xv[before?1:0]+xv[before?2:1])/2,210,a);pop(dist[before?0:1],(xv[before?0:1]+xv[before?1:2])/2,210,b);pop(calc,380,380,pr(P,cx,before?'از هشت ساعت و پنجاه دقیقه':'چهل و سی و نه'));pop(extra,380,430,pr(P,cx,before?'وارد روز جمعه':'یک ساعت و نوزده دقیقه'));pop(answer,380,480,pr(P,cx,before?'ساعت بیست و دو و سی و چهار دقیقه جمعه':'پس طول شب'));};};}
 function night(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'از غروب ۱۶:۲۰ تا طلوع ۶:۳۹',false,22),route=g(z.body),calculation=g(z.body),xs=[110,380,650],y=270;
  T(route,380,140,'محور شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});S(route,'line',{x1:110,y1:y,x2:650,y2:y,stroke:'#c5d5d0','stroke-width':5});
  var jumps=['۷ ساعت و ۴۰ دقیقه','۶ ساعت و ۳۹ دقیقه'].map(function(v,i){return K.flow(sv,route,{x1:xs[i],y1:y,x2:xs[i+1],y2:y,bend:-.3,col:i?'#e67700':'#1971c2',label:v,ls:15});});
  var flies=['۷:۴۰','۶:۳۹'].map(function(v){return K.fly(sv,route,v,{size:15,bg:'#fff3bf'});}),labels=['غروب ۱۶:۲۰','نیمه‌شب ۰۰:۰۰','طلوع ۶:۳۹'].map(function(v){return tag(sv,route,v,false,18);});
  var xh=260,xm=500;[xh,xm].forEach(function(x,i){K.rr(calculation,x-85,145,170,245,16,i?'#e7f5ff':'#ebfbee','#c3e6cb',2);T(calculation,x,175,i?'دقیقه':'ساعت',{size:21,fill:C.teal});T(calculation,x,230,i?'۴۰':'۷',{size:29,ltr:true,fill:C.ink});T(calculation,x,285,i?'۳۹':'۶',{size:29,ltr:true,fill:C.ink});});
  T(calculation,130,285,'+',{size:32,ltr:true,fill:'#c2255c'});S(calculation,'line',{x1:175,y1:320,x2:585,y2:320,stroke:'#365c54','stroke-width':3});
  var minute=T(calculation,500,350,'۱۹',{size:30,ltr:true,fill:'#087f5b'}),hour=T(calculation,260,350,'۱۴',{size:30,ltr:true,fill:'#087f5b'}),sum=tag(sv,calculation,'۴۰ + ۳۹ = ۷۹',true,20),conversion=tag(sv,calculation,'۷۹ دقیقه: ۱ ساعت و ۱۹ دقیقه',false,18),answer=tag(sv,calculation,'طول شب: ۱۴ ساعت و ۱۹ دقیقه',false,20),carry=K.chip(sv,calculation,'۱+',{size:17,ltr:true,bg:'#ffe8cc',fill:'#d9480f',stroke:'none'});
  var carryArrow=K.flow(sv,calculation,{x1:500,y1:140,x2:260,y2:140,bend:.24,col:'#e67700'}),carryFly=K.fly(sv,calculation,'۱ ساعت',{size:15,bg:'#fff3bf'});
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,260,P(0,.2,.8));var change=P(1,K.when(cx,1,'دقیقه‌ها را جمع می‌کنیم'),.7);op(route,1-change);op(calculation,change);
   var a=P(1,K.when(cx,1,'از شانزده و بیست تا بیست و چهار'),1.5),b=P(1,K.when(cx,1,'از نیمه‌شب تا شش و سی و نه'),1.5);[a,b].forEach(function(p,i){jumps[i].set(p);flies[i].set(p,xs[i],y,xs[i+1],y,40);});labels.forEach(function(v,i){pop(v,xs[i],325,i===0?1:i===1?a:b);});
   var total=pr(P,cx,'چهل و سی و نه'),move=P(1,K.when(cx,1,'یک ساعت و نوزده دقیقه'),2),hours=pr(P,cx,'با یک ساعت انتقالی');pop(sum,380,425,total);op(sum,total*(1-move));pop(conversion,380,425,move);op(conversion,move*(1-hours));carryArrow.set(move);carryFly.set(move,500,140,260,140,35);pop(carry,310,210,cl(move*2-1));op(minute,move);op(hour,hours);pop(answer,380,475,pr(P,cx,'پس طول شب'));
  };
 }

 function rice(sv,cx){
  var z=frame(sv,cx),img=S(z.intro,'image',{href:'math-film/morur135/img/rice.png',x:85,y:120,width:590,height:260,preserveAspectRatio:'xMidYMid slice'}),q=tag(sv,z.intro,'۱۰ گرم ≈ ۵۰ دانه',false,23),grid=g(z.body),twenty=g(z.body),small=[],big=[];
  for(var r=0;r<10;r++)for(var c=0;c<10;c++)small.push(K.rr(grid,c*18,r*18,16,16,3,'#ffd8a8','#e67700',1));
  for(var i=0;i<20;i++)big.push(K.rr(twenty,(i%10)*26,Math.floor(i/10)*25,23,22,4,'#d3f9d8','#2f9e44',1));
  var desc=tag(sv,z.body,'هر خانه: یک بستهٔ ۱۰ گرمی',false,17),division=tag(sv,z.body,'۱۰۰۰ ÷ ۱۰ = ۱۰۰',true,20),per=tag(sv,z.body,'۱۰۰ × ۵۰ = ۵۰۰۰',true,20),kg=tag(sv,z.body,'هر خانه: یک کیلوگرم',false,17),tw=tag(sv,z.body,'۲۰ × ۵۰۰۰ = ۱۰۰٬۰۰۰',true,20),approx=tag(sv,z.body,'حدودی است؛ تعداد دانه‌ها ممکن است متفاوت باشد',false,17);
  return function(t,P,x){
   z.draw(t,P,x);op(img,1-cl((t-(x.cues[0]+7))/.6));pop(q,380,430,P(0,.2,.8));
   var a=P(1,K.when(cx,1,'صد دسته ده گرمی'),2),b=P(1,K.when(cx,1,'برای بیست کیلوگرم'),2);K.at(grid,135,195);small.forEach(function(el,i){op(el,cl(a*100-i));});pop(desc,224,390,a);pop(division,510,200,pr(P,cx,'هزار تقسیم بر ده'));pop(per,510,260,pr(P,cx,'صد ضربدر پنجاه'));
   K.at(twenty,385,320);big.forEach(function(el,i){op(el,cl(b*20-i));});pop(kg,520,390,b);pop(tw,500,435,pr(P,cx,'بیست ضربدر پنج هزار'));pop(approx,380,490,pr(P,cx,'این یک تخمین است'));
  };
 }
 function sticks(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'هر واحد چند چوب دارد؟',false,24),units=[],values=['۶','۱۲','۱۸','۲۴'],example=g(z.body);
  example.setAttribute('data-example','sticks');
  var segments=[[235,255,315,255],[315,255,315,335],[315,335,235,335],[235,335,235,255],[235,255,215,185],[315,255,335,185]];
  var first=segments.map(function(a,i){return S(example,'line',{x1:a[0],y1:a[1],x2:a[0],y2:a[1],stroke:i<4?'#1971c2':'#e67700','stroke-width':7,'stroke-linecap':'round','data-stick':i+1});});
  var neighbour=g(example);neighbour.setAttribute('data-example','neighbour');
  S(neighbour,'path',{d:'M 355 255 L 435 255 L 435 335 L 355 335 Z M 355 255 L 335 185 M 435 255 L 455 185',fill:'none',stroke:'#b96838','stroke-width':7,'stroke-linecap':'round','stroke-linejoin':'round'});
  var contact=S(example,'circle',{cx:335,cy:185,r:9,fill:'#e03131','data-example':'contact'});
  for(var n=1;n<=4;n++){var group=g(z.body),sz=22;for(var i=0;i<n;i++){var off=i*sz*1.45;S(group,'path',{d:'M '+off+' 0 L '+(off+sz)+' 0 L '+(off+sz)+' '+sz+' L '+off+' '+sz+' Z M '+off+' 0 L '+(off-5)+' -18 M '+(off+sz)+' 0 L '+(off+sz+5)+' -18',fill:'none',stroke:'#b96838','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});}units.push(group);}
  var labels=values.map(function(v){return tag(sv,z.body,v,true,21);}),desc=tag(sv,z.body,'۴ چوب مربع + ۲ چوب مورب = ۶ چوب',false),ten=tag(sv,z.body,'۱۰ × ۶ = ۶۰',true,23),note=tag(sv,z.body,'تماس نقطه‌ای، چوب مشترک نیست',false);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));
   var p=pr(P,cx,'شکل‌های اول، دوم و سوم'),four=pr(P,cx,'شکل چهارم چهار واحد');op(example,1-p);
   var square=P(1,K.when(cx,1,'هر مربع چهار چوب'),2.2),slopes=P(1,K.when(cx,1,'بالای آن دو چوب مورب'),1.5);
   first.forEach(function(line,i){var a=segments[i],v=i<4?cl(square*4-i):cl(slopes*2-(i-4));line.setAttribute('x2',a[0]+(a[2]-a[0])*v);line.setAttribute('y2',a[1]+(a[3]-a[1])*v);op(line,v);});
   op(neighbour,pr(P,cx,'واحدهای کنار هم'));op(contact,pr(P,cx,'در نوک چوب‌های مورب'));
   units.forEach(function(a,i){var v=i<3?cl(p*3-i):four;pop(a,90+i*155,260,v);pop(labels[i],100+i*155,335,v);});pop(desc,380,155,pr(P,cx,'یعنی هر واحد شش چوب'));pop(note,380,390,pr(P,cx,'چوب مشترک ندارند'));pop(ten,380,455,pr(P,cx,'ده ضربدر شش'));
  };
 }

 return {paper:paper,before:axis('before'),rice:rice,sticks:sticks,night:night};
});
