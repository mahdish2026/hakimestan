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
      var rest=P(1,K.when(cx,1,mass?'دویست گرم':'سی سانتی‌متر تبدیل'),.8);
      var add=P(1,K.when(cx,1,mass?'پنج و چهار و یک':'چهار و یک'),1);
      pop(explain,380,155,build);pop(sum,380,198,build);
      blocks.forEach(function(el,i){var a=cl(build*total-i), x0=110+i*52,y0=251; if(i>=10){x0=110+(i-10)*52;y0=323;} else {x0=x0+(300-x0)*group;y0=y0+(350-y0)*group;a=a*(1-group);} pop(el,x0,y0,a);});
      op(border,group*(1-group));pop(token,300,350,cl((group-.55)/.45));pop(remain,535,350,rest);pop(result,380,435,add);
    };
  };}
  function date(sv,cx){
    var z=setup(sv,cx), intro=chip(sv,z.intro,'۲۷ مهر ۱۳۸۴؛ بعد از ۸ سال و ۳ ماه و ۶ روز',false);
    var names=['۲۷ مهر ۱۳۸۴','۲۷ مهر ۱۳۹۲','۲۷ دی ۱۳۹۲','۳۰ دی ۱۳۹۲','۳ بهمن ۱۳۹۲'],xv=[85,235,385,535,675],y=270;
    T(z.body,380,145,'مسیر شماتیک؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
    S(z.body,'line',{x1:85,y1:y,x2:675,y2:y,stroke:'#c3d7cf','stroke-width':5});
    var labels=names.map(function(n,i){return chip(sv,z.body,n,false);});
    var needles=['هشت سال جلو','سه ماه جلو','از بیست و هفتم دی تا سی‌ام دی','یک، دو، سه بهمن'];
    var texts=['۸ سال','۳ ماه','۳ روز','۳ روز'];
    var edges=needles.map(function(n,i){var line=S(z.body,'line',{x1:xv[i],y1:y,x2:xv[i],y2:y,stroke:['#1971c2','#7950f2','#e67700','#2f9e44'][i],'stroke-width':7,'stroke-linecap':'round'});return {line:line,label:chip(sv,z.body,texts[i],false),needle:n};});
    var days=chip(sv,z.body,'دی ۳۰ روز دارد؛ ۶ روز = ۳ روز + ۳ روز',false),answer=chip(sv,z.body,'تاریخ جشن: ۳ بهمن ۱۳۹۲',false);
    return function(t,P,x){z.draw(t,P,x);pop(intro,380,270,P(0,.2,.8));var ps=edges.map(function(e,i){var p=P(1,K.when(cx,1,e.needle),2);e.line.setAttribute('x2',xv[i]+(xv[i+1]-xv[i])*p);pop(e.label,(xv[i]+xv[i+1])/2,215,p);return p;});labels.forEach(function(v,i){pop(v,xv[i],315,i===0?1:ps[i-1]);});pop(days,380,390,P(1,K.when(cx,1,'دی سی روز دارد'),.8));pop(answer,380,455,P(1,K.when(cx,1,'پس تاریخ جشن'),.8));};
  }
  function rails(sv,cx){
    var z=setup(sv,cx),intro=chip(sv,z.intro,'فاصلهٔ دو ریل: ۱۴۳۵ میلی‌متر',false);
    var groups=[{w:400,col:'#4dabf7',text:'۱۰۰۰ میلی‌متر',needle:'هزار میلی‌متر را جدا'},{w:172,col:'#ffb04a',text:'۴۳۰ میلی‌متر',needle:'چهارصد و سی میلی‌متر برابر'},{w:6,col:'#fa5252',text:'۵',needle:'پنج میلی‌متر باقی'}];
    var pos=80;groups.forEach(function(a){a.x=pos;pos+=a.w; a.bar=K.rr(z.body,a.x,245,a.w,70,4,a.col,'none',0);a.label=chip(sv,z.body,a.text,false);});
    var one=chip(sv,z.body,'۱ متر',false),two=chip(sv,z.body,'۴۳ سانتی‌متر',false),three=chip(sv,z.body,'۵ میلی‌متر',false), check=chip(sv,z.body,'۱۰۰۰ + ۴۳۰ + ۵ = ۱۴۳۵',true),example=chip(sv,z.body,'مثال دیگر: ۲ کیلوگرم و ۳۰۰ گرم',false);
    return function(t,P,x){z.draw(t,P,x);pop(intro,380,265,P(0,.2,.8));groups.forEach(function(a,i){var p=P(1,K.when(cx,1,a.needle),1.2);a.bar.setAttribute('width',Math.max(.01,a.w*p));pop(a.label,a.x+a.w/2,i===2?195:205,p);});pop(one,245,350,P(1,K.when(cx,1,'این یک متر است'),.8));pop(two,500,350,P(1,K.when(cx,1,'چهل و سه سانتی‌متر'),.8));pop(three,650,350,P(1,K.when(cx,1,'پنج میلی‌متر باقی'),.8));pop(check,380,410,P(1,K.when(cx,1,'برای بررسی'),.8));pop(example,380,470,P(1,K.when(cx,1,'یک مثال دیگر'),.8));};
  }
  return {mass:regroup('mass'),cloth:regroup('cloth'),date:date,rails:rails};
});
