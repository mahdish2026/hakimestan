/* صفحهٔ ۲۹: پیش‌نویس مترو، برنامهٔ مدرسه و محور زمان. نیازمند بازبینی شنیداری. */
MATHFILM.anims(function(K){
 'use strict';var C=K.C,g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl;
 function frame(sv,cx){var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:cx.artBook}),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});return {intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};}
 function tag(sv,p,s,ltr,size){return K.chip(sv,p,s,{size:size||19,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
 function prog(P,cx,needle){return P(1,K.when(cx,1,needle),.8);}
 function metro(sv,cx){
  var z=frame(sv,cx),pic=S(z.intro,'image',{href:'math-film/morakab29/img/metro.png',x:75,y:120,width:610,height:300,preserveAspectRatio:'xMidYMid slice'});
  var xs=[90,235,380,525,670],names=['مفتح','بهشتی','مصلا','همت','میرداماد'],times=[['۱۰:۲۱','۱۰:۲۴','۱۰:۲۶','۱۰:۳۰','۱۰:۳۳'],['۱۱:۴۹','۱۱:۵۲','۱۱:۵۴','۱۱:۵۸','۱۲:۰۱'],['۱۲:۵۵','۱۲:۵۸','۱۳:۰۰','۱۳:۰۴','۱۳:۰۷']];
  var needles=[['برای قطار اول','ده و بیست و چهار','ده و بیست و شش','چهار دقیقه دیگر ده و سی','سه دقیقه بعد ده و سی و سه'],['قطار دوم','یازده و پنجاه و دو','یازده و پنجاه و چهار','یازده و پنجاه و هشت','دوازده و یک دقیقه'],['قطار سوم','دوازده و پنجاه و هشت','سیزده و صفر','سیزده و چهار','سیزده و هفت دقیقه']];
  var heads=names.map(function(n){return tag(sv,z.body,n,false,18);});
  var gaps=['۳ دقیقه','۲ دقیقه','۴ دقیقه','۳ دقیقه'].map(function(n){return tag(sv,z.body,n,false,14);});
  S(z.body,'line',{x1:90,y1:215,x2:670,y2:215,stroke:'#adb5bd','stroke-width':5});
  var cells=times.map(function(row,i){return row.map(function(v,j){var cell=tag(sv,z.body,v,true,22);cell.setAttribute('data-metro-cell',i+'-'+j);return cell;});});
  // نشانگر هر قطار هم‌زمان با گفتن ساعت ایستگاه بعدی روی مسیر خود حرکت می‌کند.
  var trains=times.map(function(_,i){var a=g(z.body);S(a,'circle',{cx:0,cy:0,r:8,fill:['#1971c2','#e67700','#7048e8'][i],stroke:'#fff','stroke-width':2});return a;});
  var note=tag(sv,z.body,'هر ساعت ۶۰ دقیقه است',false,18);
  return function(t,P,x){z.draw(t,P,x);op(pic,1-cl((t-(x.cues[0]+8))/.6));heads.forEach(function(e,i){pop(e,xs[i],158,1);});gaps.forEach(function(e,i){pop(e,(xs[i]+xs[i+1])/2,210,1);});cells.forEach(function(row,i){var position=xs[0],start=prog(P,cx,needles[i][0]);row.forEach(function(el,j){var p=prog(P,cx,needles[i][j]);pop(el,xs[j],275+i*62,p);if(j>0)position+=(xs[j]-xs[j-1])*p;});pop(trains[i],position,300+i*62,start);});pop(note,380,485,prog(P,cx,'چرا ساعت عوض شد'));};
 }
 function route(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'حرکت از بهشتی: ۱۵:۴۸',false,24),xs=[100,285,470,655],names=['بهشتی','مصلا','همت','میرداماد'],dur=['۲ دقیقه','۴ دقیقه','۳ دقیقه'];
  var n=['از شهید بهشتی تا مصلا','از مصلا تا شهید همت','از آنجا تا میرداماد'];S(z.body,'line',{x1:100,y1:260,x2:655,y2:260,stroke:'#cbd5d2','stroke-width':5});
  T(z.body,380,135,'مسیر شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
  var edges=n.map(function(_,i){return K.flow(sv,z.body,{x1:xs[i],y1:260,x2:xs[i+1],y2:260,bend:-.28,col:['#1971c2','#e67700','#2f9e44'][i],label:dur[i],ls:16});});
  var flies=dur.map(function(v){return K.fly(sv,z.body,v,{size:14,bg:'#fff3bf'});});
  var labels=names.map(function(a){return tag(sv,z.body,a,false);});var sum=tag(sv,z.body,'۲ + ۴ + ۳ = ۹',true,22),res=tag(sv,z.body,'۱۵:۴۸ + ۰:۰۹ = ۱۵:۵۷',true,22),other=tag(sv,z.body,'۴ + ۳ = ۷',true,21),otherTitle=tag(sv,z.body,'از مصلا تا میرداماد، چند دقیقه؟',false,18);
  var highlight=K.rr(z.body,285,242,370,36,18,'none','#e67700',3);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));labels.forEach(function(v,i){pop(v,xs[i],310,1);});
   edges.forEach(function(e,i){var p=P(1,K.when(cx,1,n[i]),1.5);e.set(p);flies[i].set(p,xs[i],260,xs[i+1],260,40);});
   pop(sum,380,360,prog(P,cx,'دو و چهار و سه'));pop(res,380,415,prog(P,cx,'پانزده و چهل و هشت به اضافه'));
   var sample=prog(P,cx,'برای پرسش نمونه');op(highlight,sample);pop(otherTitle,260,475,sample);pop(other,555,475,prog(P,cx,'روی هم هفت دقیقه'));
  };
 }
 function school(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'شروع: ۷:۴۵  |  کلاس: ۵۰ دقیقه',false,23);
  var first=g(z.body),whole=g(z.body),finish=g(z.body);
  T(first,380,140,'۵۰ دقیقهٔ کلاس را به دو بخش تقسیم می‌کنیم',{size:19,fill:C.ink});T(first,380,175,'مسیر شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
  var xs=[125,380,635], times=['۷:۴۵','۸:۰۰','۸:۳۵'],labels=times.map(function(v){return tag(sv,first,v,true,23);});
  S(first,'line',{x1:125,y1:270,x2:635,y2:270,stroke:'#cbd5d2','stroke-width':5});
  var jumps=['۱۵ دقیقه','۳۵ دقیقه'].map(function(v,i){return K.flow(sv,first,{x1:xs[i],y1:270,x2:xs[i+1],y2:270,bend:-.25,col:i?'#e67700':'#1971c2',label:v,ls:17});});
  var fly=['۱۵ دقیقه','۳۵ دقیقه'].map(function(v){return K.fly(sv,first,v,{size:15,bg:'#fff3bf'});});
  var split=tag(sv,first,'۵۰ − ۱۵ = ۳۵',true,22),breakTime=tag(sv,first,'زنگ تفریح اول: ۸:۳۵',false,21);
  var bs=[];for(var i=0;i<9;i++){var box=g(whole),classroom=i%2===0;K.rr(box,-29,-23,58,46,10,classroom?'#74c0fc':'#ffd43b','none',0);T(box,0,0,classroom?'کلاس':'تفریح',{size:14,fill:C.ink});bs.push(box);}
  var rows=[tag(sv,whole,'۵ × ۵۰ = ۲۵۰',true,20),tag(sv,whole,'۴ × ۱۰ = ۴۰',true,20),tag(sv,whole,'۲۵۰ + ۴۰ = ۲۹۰ دقیقه',true,21),tag(sv,whole,'۲۹۰ دقیقه: ۴ ساعت و ۵۰ دقیقه',false,20)];
  var finishStart=tag(sv,finish,'۷:۴۵ + ۴:۰۰ = ۱۱:۴۵',true,22),finishEnd=tag(sv,finish,'۱۱:۴۵ + ۰:۵۰ = ۱۲:۳۵',true,22),end=tag(sv,finish,'پایان مدرسه: ۱۲:۳۵',false,22);
  var arrow=K.flow(sv,finish,{x1:175,y1:315,x2:585,y2:315,bend:-.25,col:'#e67700',label:'۵۰ دقیقه',ls:18});var move=K.fly(sv,finish,'۵۰ دقیقه',{size:16,bg:'#fff3bf'});
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,260,P(0,.2,.8));
   var a=P(1,K.when(cx,1,'پانزده دقیقه می‌گذرد'),1.5),b=P(1,K.when(cx,1,'سی و پنج دقیقه می‌ماند'),1.5),w=P(1,K.when(cx,1,'برای پایان مدرسه'),.6),f=P(1,K.when(cx,1,'هفت و چهل و پنج به اضافه چهار ساعت'),.6);
   op(first,1-w);op(whole,w*(1-f));op(finish,f);
   labels.forEach(function(v,i){pop(v,xs[i],315,i===0?1:i===1?a:b);});[a,b].forEach(function(v,i){jumps[i].set(v);fly[i].set(v,xs[i],270,xs[i+1],270,45);});
   pop(split,380,390,b);pop(breakTime,380,445,prog(P,cx,'پس زنگ تفریح اول'));
   var classes=P(1,K.when(cx,1,'پنج کلاس پنجاه دقیقه‌ای'),1.5),breaks=P(1,K.when(cx,1,'چهار زنگ تفریح است'),1.2);
   bs.forEach(function(box,i){pop(box,92+i*72,175,i%2===0?cl(classes*5-Math.floor(i/2)):cl(breaks*4-Math.floor(i/2)));});
   ['پنج ضربدر پنجاه','چهار ضربدر ده','مجموع دویست و نود','چهار ساعت و پنجاه دقیقه'].forEach(function(n,i){pop(rows[i],380,245+i*65,prog(P,cx,n));});
   pop(finishStart,380,190,f);var last=P(1,K.when(cx,1,'پنجاه دقیقه دیگر'),1.8);arrow.set(last);move.set(last,175,315,585,315,45);pop(finishEnd,380,385,last);pop(end,380,455,prog(P,cx,'پس مدرسه'));
  };
 }
 function days(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'دوشنبه، ۹ شب + ۲ شبانه‌روز + ۸ ساعت',false,22),xs=[90,235,380,525,670],y=270;
  var names=['دوشنبه ۹ شب','سه‌شنبه ۹ شب','چهارشنبه ۹ شب','آغاز پنجشنبه','پنجشنبه ۵ صبح'];
  T(z.body,380,135,'مسیر شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
  S(z.body,'line',{x1:xs[0],y1:y,x2:xs[4],y2:y,stroke:'#cbd5d2','stroke-width':5});
  var needles=['یک شبانه‌روز بعد','یک شبانه‌روز دیگر','از نه شب تا دوازده شب','پنج ساعت بعد از نیمه‌شب'],steps=['۲۴ ساعت','۲۴ ساعت','۳ ساعت','۵ ساعت'];
  var arcs=steps.map(function(v,i){return K.flow(sv,z.body,{x1:xs[i],y1:y,x2:xs[i+1],y2:y,bend:-.3,col:['#1971c2','#1971c2','#e67700','#2f9e44'][i],label:v,ls:14});});
  var flies=steps.map(function(v){return K.fly(sv,z.body,v,{size:12,bg:'#fff3bf'});}),labels=names.map(function(v){return tag(sv,z.body,v,false,15);});
  var split=tag(sv,z.body,'۸ − ۳ = ۵',true,21),mid=tag(sv,z.body,'نیمه‌شب: چهارشنبه تمام و پنجشنبه آغاز می‌شود',false,17),answer=tag(sv,z.body,'پنجشنبه، ساعت ۵ صبح',false,20);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,260,P(0,.2,.8));
   var ps=needles.map(function(n,i){var p=P(1,K.when(cx,1,n),1.5);arcs[i].set(p);flies[i].set(p,xs[i],y,xs[i+1],y,30);return p;});
   labels.forEach(function(el,i){pop(el,xs[i],i%2?335:310,i===0?1:ps[i-1]);});
   pop(split,380,390,prog(P,cx,'پنج ساعت باقی می‌ماند'));pop(mid,380,435,prog(P,cx,'نیمه‌شب که می‌گذرد'));pop(answer,380,485,prog(P,cx,'پس پاسخ'));
  };
 }
 function ages(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'حمید: ۱۳۷۹   |   حمیده: ۱۳۸۲',false,24),compare=g(z.body),example=g(z.body);
  var hamid=tag(sv,compare,'حمید: ۱۳۷۹',false,21),hamideh=tag(sv,compare,'حمیده: ۱۳۸۲',false,21),older=tag(sv,compare,'تولد زودتر: حمید بزرگ‌تر است',false,20),difference=tag(sv,compare,'۱۳۸۲ − ۱۳۷۹ = ۳',true,23),note=tag(sv,compare,'تفاضل سال‌های تولد، نه لزوماً سن دقیق',false,17),need=tag(sv,compare,'برای سن: تاریخ امروز و روز و ماه تولد لازم‌اند',false,18);
  var flow=K.flow(sv,compare,{x1:210,y1:205,x2:550,y2:205,bend:-.27,col:'#1971c2',label:'سال تولد زودتر',ls:16}),fly=K.fly(sv,compare,'زودتر',{size:15,bg:'#fff3bf'});
  var year=tag(sv,example,'نمونه: سال جاری ۱۴۰۵',false,21),sub1=tag(sv,example,'۱۴۰۵ − ۱۳۷۹ = ۲۶',true,23),sub2=tag(sv,example,'۱۴۰۵ − ۱۳۸۲ = ۲۳',true,23),birthday=tag(sv,example,'اگر تولد امسال هنوز نرسیده: یک سال کم کن',false,18),age1=tag(sv,example,'حمید: ۲۶ یا ۲۵ سال',false,20),age2=tag(sv,example,'حمیده: ۲۳ یا ۲۲ سال',false,20);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,270,P(0,.15,.8));var e=P(1,K.when(cx,1,'مثلاً اگر سال جاری'),.6);op(compare,1-e);op(example,e);
   var c=P(1,K.when(cx,1,'سال تولد حمید زودتر'),1.6);pop(hamid,210,270,1);pop(hamideh,550,270,1);flow.set(c);fly.set(c,210,205,550,205,35);
   pop(older,380,330,prog(P,cx,'پس حمید بزرگ‌تر'));pop(difference,380,390,prog(P,cx,'برابر سه سال'));pop(note,380,430,prog(P,cx,'برابر سه سال'));pop(need,380,480,prog(P,cx,'فقط سال تولد کافی نیست'));
   pop(year,380,150,e);var a=prog(P,cx,'بیست و شش و برای حمیده');pop(sub1,380,225,a);pop(sub2,380,290,a);var b=prog(P,cx,'اگر تولد امسال');pop(birthday,380,360,b);pop(age1,225,425,prog(P,cx,'سن کامل او یک سال کمتر'));pop(age2,535,425,prog(P,cx,'سن کامل او یک سال کمتر'));
  };
 }
 return {metro:metro,reza:route,school:school,days:days,ages:ages};
});
