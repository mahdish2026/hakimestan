/* صفحهٔ ۲۸: مدل دسته‌بندی واحدها و مسیر تقویم؛ پیش‌نویس نیازمند بازبینی با صدای واقعی. */
MATHFILM.anims(function(K){
  'use strict'; var g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl,C=K.C;
  function setup(sv,cx){
    var bd=K.board(sv), intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    return {intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};
  }
  function chip(sv,parent,text,ltr){return K.chip(sv,parent,text,{size:20,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
  function regroup(kind){return function(sv,cx){
    var z=setup(sv,cx), mass=kind==='mass', unit=mass?'۱۰۰ گرم':'۱۰ سانتی‌متر', total=mass?12:13;
    var photo=mass?S(z.intro,'image',{href:'math-film/morakab28/img/melons.png',x:85,y:125,width:590,height:265,preserveAspectRatio:'xMidYMid slice'}):null;
    var lead=chip(sv,z.intro,mass?'۵ کیلوگرم و ۵۰۰ گرم  +  ۴ کیلوگرم و ۷۰۰ گرم':'۴ متر و ۸۰ سانتی‌متر  +  ۵۰ سانتی‌متر',false);
    var explain=chip(sv,z.body,'هر خانه: '+unit,false);
    var blocks=[];for(var i=0;i<total;i++){
      var b=g(z.body);K.rr(b,-24,-20,48,40,8,i<(mass?5:8)?'#ffb86a':'#8dd7fa','#fff',2);T(b,0,0,mass?'۱۰۰':'۱۰',{size:16,ltr:true,fill:C.ink});blocks.push(b);
    }
    var border=K.rr(z.body,84,226,516,50,12,'none','#087f5b',4);
    var token=K.chip(sv,z.body,mass?'۱ کیلوگرم':'۱ متر',{size:21,bg:'#d3f9d8',fill:'#087f5b',stroke:'none'});
    var sum=chip(sv,z.body,mass?'۵۰۰ + ۷۰۰ = ۱۲۰۰':'۸۰ + ۵۰ = ۱۳۰',true);
    var remain=chip(sv,z.body,mass?'۲۰۰ گرم باقی می‌ماند':'۳۰ سانتی‌متر باقی می‌ماند',false);
    var result=chip(sv,z.body,mass?'۱۰ کیلوگرم و ۲۰۰ گرم':'۵ متر و ۳۰ سانتی‌متر',false);
    return function(t,P,x){
      z.draw(t,P,x);if(photo)op(photo,1-cl((t-(x.cues[0]+7))/.8));pop(lead,380,mass?430:275,P(0,.2,.8));
      var build=P(1,K.when(cx,1,mass?'پانصد گرم به اضافه':'هشتاد و پنجاه'),2.4);
      var group=P(1,K.when(cx,1,mass?'هر هزار گرم':'صد سانتی‌متر یک متر'),1.5);
      var rest=P(1,K.when(cx,1,mass?'یعنی یک کیلوگرم و دویست گرم':'سی سانتی‌متر تبدیل'),.8);
      var add=P(1,K.when(cx,1,mass?'پنج و چهار و یک':'چهار و یک'),1);
      pop(explain,380,155,build);pop(sum,380,198,build);
      blocks.forEach(function(el,i){var a=cl(build*total-i), x0=110+i*52,y0=251; if(i>=10){x0=110+(i-10)*52;y0=323;} else {x0=x0+(300-x0)*group;y0=y0+(350-y0)*group;a=a*(1-group);} pop(el,x0,y0,a);});
      op(border,group*(1-group));pop(token,300,350,cl((group-.55)/.45));pop(remain,535,350,rest);pop(result,380,435,add);
    };
  };}
  function date(sv,cx){
    var z=setup(sv,cx),intro=chip(sv,z.intro,'۲۷ مهر ۱۳۸۴؛ بعد از ۸ سال و ۳ ماه و ۶ روز',false),timeline=g(z.body),column=g(z.body);
    var names=['۲۷ مهر ۱۳۸۴','۲۷ مهر ۱۳۹۲','۲۷ دی ۱۳۹۲','۳۰ دی ۱۳۹۲','۳ بهمن ۱۳۹۲'],xv=[85,235,385,535,675],y=270;
    T(timeline,380,135,'مسیر شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
    S(timeline,'line',{x1:85,y1:y,x2:675,y2:y,stroke:'#c3d7cf','stroke-width':5});
    var labels=names.map(function(n){return K.chip(sv,timeline,n,{size:15,bg:'#e7f5ff',fill:C.ink,stroke:'none'});});
    var needles=['هشت سال جلو','سه ماه جلو','از بیست و هفتم دی تا سی‌ام دی','یک، دو، سه بهمن'],texts=['۸ سال','۳ ماه','۳ روز','۳ روز'];
    var edges=texts.map(function(v,i){return K.flow(sv,timeline,{x1:xv[i],y1:y,x2:xv[i+1],y2:y,bend:-.3,col:['#1971c2','#7950f2','#e67700','#2f9e44'][i],label:v,ls:14});});
    var flies=texts.map(function(v){return K.fly(sv,timeline,v,{size:12,bg:'#fff3bf'});});
    var days=chip(sv,timeline,'دی ۳۰ روز دارد؛ ۶ روز = ۳ روز + ۳ روز',false),answer=chip(sv,timeline,'تاریخ جشن: ۳ بهمن ۱۳۹۲',false);
    var d=chip(sv,column,'۲۷ + ۶ = ۳۳',true),rem=chip(sv,column,'۳۳ − ۳۰ = ۳',true),month=chip(sv,column,'۳۰ روز دی با یک ماه عوض می‌شود',false),begin=chip(sv,column,'دی',false),end=chip(sv,column,'بهمن',false),finalDate=chip(sv,column,'۳ بهمن ۱۳۹۲',false);
    var flow=K.flow(sv,column,{x1:205,y1:335,x2:555,y2:335,bend:-.25,col:'#e67700',label:'یک ماه',ls:16}),fly=K.fly(sv,column,'۱ ماه',{size:15,bg:'#fff3bf'});
    return function(t,P,x){
      z.draw(t,P,x);pop(intro,380,270,P(0,.2,.8));var change=P(1,K.when(cx,1,'در جمع ستونی هم'),.6);op(timeline,1-change);op(column,change);
      var ps=edges.map(function(e,i){var p=P(1,K.when(cx,1,needles[i]),1.5);e.set(p);flies[i].set(p,xv[i],y,xv[i+1],y,30);return p;});
      labels.forEach(function(v,i){pop(v,xv[i],i%2?345:315,i===0?1:ps[i-1]);});pop(days,380,405,P(1,K.when(cx,1,'دی سی روز دارد'),.8));pop(answer,380,465,P(1,K.when(cx,1,'پس تاریخ جشن'),.8));
      pop(d,380,165,P(1,K.when(cx,1,'بیست و هفت و شش'),.8));var transfer=P(1,K.when(cx,1,'سی روز دی با یک ماه عوض می‌شود'),1.8);pop(month,380,230,transfer);pop(begin,205,390,change);flow.set(transfer);fly.set(transfer,205,335,555,335,35);pop(end,555,390,transfer);pop(rem,380,435,P(1,K.when(cx,1,'سه روز باقی می‌ماند؛ ماه پس از دی'),.8));pop(finalDate,380,505,P(1,K.when(cx,1,'ماه پس از دی بهمن است'),.8));
    };
  }
  function rails(sv,cx){
    var z=setup(sv,cx),intro=chip(sv,z.intro,'فاصلهٔ دو ریل: ۱۴۳۵ میلی‌متر',false),first=g(z.body),second=g(z.body);
    var source=chip(sv,first,'۱۴۳۵ میلی‌متر',false),part1=K.rr(first,90,235,400,60,5,'#4dabf7','none',0),part2=K.rr(first,490,235,174,60,5,'#ffb04a','none',0);
    var n1000=chip(sv,first,'۱۰۰۰ میلی‌متر',false),n435=chip(sv,first,'۴۳۵ میلی‌متر',false),one=chip(sv,first,'۱ متر',false),sub=chip(sv,first,'۱۴۳۵ − ۱۰۰۰ = ۴۳۵',true);
    var transfer=K.flow(sv,first,{x1:250,y1:320,x2:250,y2:385,bend:-.35,col:'#1971c2',label:'تبدیل',ls:15}),fly1=K.fly(sv,first,'۱ متر',{size:15,bg:'#d0ebff'});
    var rule=chip(sv,second,'هر ۱۰ میلی‌متر = ۱ سانتی‌متر',false),split=chip(sv,second,'۴۳۵ = ۴۳۰ + ۵',true),from=chip(sv,second,'۴۳۰ میلی‌متر',false),to=chip(sv,second,'۴۳ سانتی‌متر',false),remain=chip(sv,second,'۵ میلی‌متر باقی می‌ماند',false),answer=chip(sv,second,'۱ متر و ۴۳ سانتی‌متر و ۵ میلی‌متر',false),check=chip(sv,second,'۱۰۰۰ + ۴۳۰ + ۵ = ۱۴۳۵',true),example=chip(sv,second,'مثال دیگر: ۲ کیلوگرم و ۳۰۰ گرم',false);
    var arrow=K.flow(sv,second,{x1:205,y1:275,x2:555,y2:275,bend:-.25,col:'#e67700',label:'تقسیم بر ۱۰',ls:15}),fly2=K.fly(sv,second,'تقسیم بر ۱۰',{size:14,bg:'#fff3bf'});
    return function(t,P,x){
      z.draw(t,P,x);pop(intro,380,265,P(0,.2,.8));var switchStage=P(1,K.when(cx,1,'هر ده میلی‌متر یک سانتی‌متر'),.7);op(first,1-switchStage);op(second,switchStage);
      var splitFirst=P(1,K.when(cx,1,'هزار میلی‌متر را جدا'),1.5),rest=P(1,K.when(cx,1,'چهارصد و سی و پنج میلی‌متر باقی'),.8),m=P(1,K.when(cx,1,'این یک متر است'),1.5);
      pop(source,380,165,1);part1.setAttribute('width',400*splitFirst);part2.setAttribute('width',174*rest);pop(n1000,290,200,splitFirst);pop(n435,575,200,rest);transfer.set(m);fly1.set(m,250,320,250,385,20);pop(one,250,420,m);pop(sub,510,420,rest);
      pop(rule,380,125,switchStage);var divided=P(1,K.when(cx,1,'چهارصد و سی میلی‌متر برابر'),1.7),remainder=P(1,K.when(cx,1,'است و پنج میلی‌متر باقی می‌ماند'),.8);pop(split,380,175,remainder);pop(from,205,335,switchStage);arrow.set(divided);fly2.set(divided,205,275,555,275,35);pop(to,555,335,divided);pop(remain,380,385,remainder);pop(answer,380,430,P(1,K.when(cx,1,'پس جواب'),.8));var showCheck=P(1,K.when(cx,1,'برای بررسی'),.8),showExample=P(1,K.when(cx,1,'یک مثال دیگر'),.8);pop(check,380,485,showCheck);op(check,showCheck*(1-showExample));pop(example,380,485,showExample);
    };
  }
  return {mass:regroup('mass'),cloth:regroup('cloth'),date:date,rails:rails};
});
