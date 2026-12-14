/* پیش‌نویس صفحهٔ ۲۷: مرحله‌ها با گفتار آشکار می‌شوند؛ زمان‌بندی نیازمند بازبینی شنیداری است. */
MATHFILM.anims(function(K){
  'use strict';
  var C=K.C, g=K.g, T=K.T, S=K.S, pop=K.pop, op=K.op, cl=K.cl;
  var scenes={
    borrow:{intro:'۱۵:۴۱:۲۸ − ۳:۲۰:۴۸',steps:[
      ['از چهل و یک دقیقه','⁧۴۱ دقیقه⁩ − ⁧۱ دقیقه⁩ = ⁧۴۰ دقیقه⁩'],
      ['یک دقیقه شصت ثانیه','⁧۱ دقیقه⁩ = ⁧۶۰ ثانیه⁩'],
      ['چهل دقیقه و هشتاد و هشت','۲۸ + ۶۰ = ۸۸ ثانیه'],
      ['هشتاد و هشت منهای','۸۸ − ۴۸ = ۴۰ ثانیه'],
      ['چهل منهای بیست','۴۰ − ۲۰ = ۲۰ دقیقه'],
      ['پانزده منهای سه','۱۵ − ۳ = ۱۲ ساعت'],
      ['تفریق بعدی','۶:۵۰:۴۹ − ۴:۰۲:۲۹ = ۲:۴۸:۲۰']
    ]},
    addition:{intro:'۸:۴۵:۰۰ + ۶:۰۰:۵۵',steps:[
      ['برای جای خالی','۸:۴۵:۰۰ + ۶:۰۰:۵۵'],
      ['صفر و پنجاه و پنج','۰۰ + ۵۵ = ۵۵ ثانیه'],
      ['چهل و پنج و صفر','۴۵ + ۰۰ = ۴۵ دقیقه'],
      ['هشت و شش','۸ + ۶ = ۱۴ ساعت'],
      ['بیست و هشت و چهل و سه','۲۸ + ۴۳ = ۷۱ ثانیه'],
      ['شصت ثانیه را','⁧۷۱ ثانیه⁩ = ⁧۱ دقیقه⁩ + ⁧۱۱ ثانیه⁩'],
      ['دوازده و چهل دقیقه','۳:۱۲:۲۸ + ۸:۴۰:۴۳ = ۱۱:۵۳:۱۱']
    ]},
    runners:{intro:'۱:۵۹:۳۵     و     ۲:۰۰:۰۴',steps:[
      ['زمان کمتری','۱:۵۹:۳۵ < ۲:۰۰:۰۴'],
      ['دونده اول سریع','دوندهٔ اول سریع‌تر است'],
      ['بیست و پنج ثانیه مانده','۱:۵۹:۳۵ → ۲:۰۰:۰۰'],
      ['سی و پنج و بیست و پنج','۳۵ + ۲۵ = ۶۰ ثانیه'],
      ['چهار ثانیه است','۲:۰۰:۰۰ → ۲:۰۰:۰۴'],
      ['بیست و پنج به اضافه چهار','۲۵ + ۴ = ۲۹ ثانیه']
    ]},
    incorrect:{intro:'۲:۵۷:۲۳ + ۳:۵۳:۱۷',steps:[
      ['بیست و سه و هفده','۲۳ + ۱۷ = ۴۰ ثانیه'],
      ['پنجاه و هفت و پنجاه و سه','۵۷ + ۵۳ = ۱۱۰ دقیقه'],
      ['یک ساعت و پنجاه دقیقه','۱۱۰ − ۶۰ = ۵۰ دقیقه'],
      ['شصت دقیقه‌اش','⁧۶۰ دقیقه⁩ = ⁧۱ ساعت⁩'],
      ['دو و سه ساعت','۲ + ۳ + ۱ = ۶ ساعت'],
      ['جواب درست','۶:۵۰:۴۰'],
      ['پاسخ شش ساعت و ده دقیقه','۶:۱۰:۴۰  نادرست']
    ]},
    travel:{intro:'۷:۱۰ − ۳۵ دقیقه     |     ۶:۱۰ + ۱:۰۵',steps:[
      ['ده دقیقه عقب','۷:۱۰ → ۷:۰۰'],
      ['بیست و پنج دقیقه دیگه','۳۵ − ۱۰ = ۲۵ دقیقه'],
      ['به شش و سی و پنج','۷:۰۰ → ۶:۳۵'],
      ['برای هواپیما','۶:۱۰ + ۱ ساعت → ۷:۱۰'],
      ['پنج دقیقه دیگه می‌شه','۷:۱۰ + ۵ دقیقه → ۷:۱۵'],
      ['پس زمان سوار شدن','سرویس: ۶:۳۵     پرواز: ۷:۱۵']
    ]}
  };
  function make(key){return function(sv,cx){
    var spec=scenes[key],bd=K.board(sv), intro=g(sv), body=g(sv), art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var problem=K.chip(sv,intro,spec.intro,{size:26,ltr:true,bg:'#fff9db',fill:C.ink,stroke:'none'});
    var prompt=K.chip(sv,intro,'ابتدا خودت فکر کن',{size:20,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var steps=spec.steps.map(function(v,i){
      var node=g(body), y=148+i*54, line=S(node,'line',{x1:95,y1:y,x2:95,y2:y,stroke:'#20a087','stroke-width':5,'stroke-linecap':'round'});
      var dot=S(node,'circle',{cx:95,cy:y,r:8,fill:'#20a087'});
      var num=K.chip(sv,node,String(i+1).replace(/[0-9]/g,function(x){return '۰۱۲۳۴۵۶۷۸۹'[+x];}),{size:18,bg:'#087f5b',fill:'#fff',stroke:'none'});
      var card=K.chip(sv,node,v[1],{size:20,ltr:true,bg:i===spec.steps.length-1?'#d3f9d8':'#e7f5ff',fill:C.ink,stroke:'none'});
      return {needle:v[0],node:node,line:line,dot:dot,num:num,card:card,y:y};
    });
    return function(t,P,x){
      bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));
      var stage=x.cues[1]!=null&&t>=x.cues[1];op(intro,stage?0:1);op(body,stage?1:0);
      pop(problem,380,225,P(0,.15,.8));pop(prompt,380,310,P(0,.65,.8));
      steps.forEach(function(s){var progress=P(1,K.when(cx,1,s.needle),1.2);op(s.node,progress>0?1:0);s.line.setAttribute('x2',95+64*progress);s.dot.setAttribute('cx',95+64*progress);pop(s.num,95,s.y,progress);pop(s.card,430,s.y,progress);});
    };
  };}
  var A={};Object.keys(scenes).forEach(function(k){A[k]=make(k);});
  /* مسابقه: اختلاف زمان از دو پرش روی خط زمان ساخته می‌شود. */
  A.runners=function(sv,cx){
    var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var q=K.chip(sv,intro,'۱:۵۹:۳۵     |     ۲:۰۰:۰۴',{size:27,ltr:true,bg:'#fff9db',fill:C.ink,stroke:'none'});
    var ask=K.chip(sv,intro,'زمان کمتر، برای مسیر یکسان',{size:20,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var compare=K.chip(sv,body,'۱:۵۹:۳۵ < ۲:۰۰:۰۴',{size:27,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var winner=K.chip(sv,body,'دوندهٔ اول سریع‌تر است',{size:20,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var xs=[115,380,645], y=335, values=['۱:۵۹:۳۵','۲:۰۰:۰۰','۲:۰۰:۰۴'];
    T(body,380,235,'محور شماتیک است؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
    S(body,'line',{x1:xs[0],y1:y,x2:xs[2],y2:y,stroke:'#b8c7cf','stroke-width':4});
    var ticks=values.map(function(v,i){var el=g(body);S(el,'circle',{cx:xs[i],cy:y,r:7,fill:C.teal});T(el,xs[i],y+38,v,{size:21,ltr:true,fill:C.ink});return el;});
    var a=K.flow(sv,body,{x1:xs[0],y1:y-10,x2:xs[1],y2:y-10,bend:-.28,col:'#1971c2',label:'۲۵ ثانیه',ls:17});
    var b=K.flow(sv,body,{x1:xs[1],y1:y-10,x2:xs[2],y2:y-10,bend:-.28,col:'#e67700',label:'۴ ثانیه',ls:17});
    var fa=K.fly(sv,body,'۲۵',{size:17,bg:'#e7f5ff'}),fb=K.fly(sv,body,'۴',{size:17,bg:'#fff3bf'});
    var equation=K.chip(sv,body,'۲۵ + ۴ = ۲۹',{size:24,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var unit=K.chip(sv,body,'اختلاف: ۲۹ ثانیه',{size:20,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    return function(t,P,x){
      bd.set(x.clk);art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));pop(title,380,68,P(0,0,.7));
      var stage=x.cues[1]!=null&&t>=x.cues[1];op(intro,stage?0:1);op(body,stage?1:0);pop(q,380,230,P(0,.1,.7));pop(ask,380,310,P(0,.7,.7));
      var cmp=P(1,K.when(cx,1,'زمان کمتری'),.8),win=P(1,K.when(cx,1,'دونده اول سریع'),.8);
      var p=P(1,K.when(cx,1,'بیست و پنج ثانیه مانده'),2),r=P(1,K.when(cx,1,'چهار ثانیه است'),1.5),total=P(1,K.when(cx,1,'بیست و پنج به اضافه چهار'),.8);
      pop(compare,380,135,cmp);pop(winner,380,190,win);op(ticks[0],stage?1:0);op(ticks[1],p);op(ticks[2],r);
      a.set(p);b.set(r);fa.set(p,xs[0],y-10,xs[1],y-10,42);fb.set(r,xs[1],y-10,xs[2],y-10,42);
      pop(equation,270,450,total);pop(unit,505,450,total);
    };
  };
  /* شصت دقیقه جابه‌جا می‌شود، نه صد دقیقه: بررسی خطای رایج. */
  A.incorrect=function(sv,cx){
    var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var q=K.chip(sv,intro,'۲:۵۷:۲۳ + ۳:۵۳:۱۷',{size:26,ltr:true,bg:'#fff9db',fill:C.ink,stroke:'none'});
    var ask=K.chip(sv,intro,'کدام پاسخ و چرا؟',{size:20,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var xs=[220,380,540],result=[];
    xs.forEach(function(x,i){K.rr(body,x-67,145,134,245,18,i===1?'#fff4d8':i===2?'#e8f7ff':'#eff8ee','#d2e8df',2);
      T(body,x,175,['ساعت','دقیقه','ثانیه'][i],{size:21,fill:C.teal});T(body,x,230,['۲','۵۷','۲۳'][i],{size:30,ltr:true,fill:C.ink});T(body,x,285,['۳','۵۳','۱۷'][i],{size:30,ltr:true,fill:C.ink});result.push(T(body,x,352,'',{size:32,ltr:true,fill:'#087f5b'}));});
    T(body,130,285,'+',{size:34,ltr:true,fill:'#c2255c'});S(body,'line',{x1:155,y1:320,x2:605,y2:320,stroke:'#365c54','stroke-width':3});
    var sum=K.chip(sv,body,'۵۷ + ۵۳ = ۱۱۰',{size:20,ltr:true,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var conversion=K.chip(sv,body,'۱۱۰ دقیقه: یک ساعت و ۵۰ دقیقه',{size:19,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var check=K.chip(sv,body,'۱۱۰ − ۶۰ = ۵۰',{size:20,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var wrong=K.chip(sv,body,'کم کردن ۱۰۰ دقیقه نادرست است',{size:18,bg:'#ffe3e3',fill:'#c92a2a',stroke:'none'});
    var arc=K.flow(sv,body,{x1:380,y1:140,x2:220,y2:140,bend:.25,col:'#e67700',label:'یک ساعت',ls:15});
    var flying=K.fly(sv,body,'۱ ساعت',{size:16,bg:'#fff3bf'}),carry=K.chip(sv,body,'۱+',{size:17,ltr:true,bg:'#ffe8cc',fill:'#d9480f',stroke:'none'});
    function r(el,value,p){el.textContent=value;op(el,p);}
    return function(t,P,x){
      bd.set(x.clk);art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));pop(title,380,68,P(0,0,.7));
      var stage=x.cues[1]!=null&&t>=x.cues[1];op(intro,stage?0:1);op(body,stage?1:0);pop(q,380,230,P(0,.1,.7));pop(ask,380,310,P(0,.7,.7));
      var s=P(1,K.when(cx,1,'بیست و سه و هفده'),.8),m=P(1,K.when(cx,1,'پنجاه و هفت و پنجاه و سه'),.8),c=P(1,K.when(cx,1,'شصت دقیقه‌اش'),2.3),h=P(1,K.when(cx,1,'دو و سه ساعت'),.8),w=P(1,K.when(cx,1,'پاسخ شش ساعت و ده دقیقه'),.8);
      r(result[2],'۴۰',s);pop(sum,380,425,m);op(sum,m*(1-c));pop(conversion,380,425,c);op(conversion,c*(1-h));pop(check,380,425,h);op(check,h*(1-w));
      arc.set(c);flying.set(c,380,140,220,140,30);pop(carry,267,210,cl(c*2-1));r(result[1],'۵۰',c);r(result[0],'۶',h);pop(wrong,380,475,w);
    };
  };
  /* دو مسئله: حرکت رو به عقب سرویس و رو به جلوی پرواز مستقل نشان داده می‌شوند. */
  A.travel=function(sv,cx){
    var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var q1=K.chip(sv,intro,'رسیدن به مدرسه: ۷:۱۰',{size:22,bg:'#fff9db',fill:C.ink,stroke:'none'}),q2=K.chip(sv,intro,'حرکت هواپیما: ۶:۱۰',{size:22,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    function line(y,values,col,reverse){
      var xs=[125,380,635],points=values.map(function(v,i){var a=g(body);S(a,'circle',{cx:xs[i],cy:y,r:6,fill:col});T(a,xs[i],y+30,v,{size:21,ltr:true,fill:C.ink});return a;});
      S(body,'line',{x1:xs[0],y1:y,x2:xs[2],y2:y,stroke:'#bccbd4','stroke-width':4});
      var from=reverse?[xs[2],xs[1]]:[xs[0],xs[1]],to=reverse?[xs[1],xs[0]]:[xs[1],xs[2]];
      var labels=reverse?['۱۰ دقیقه','۲۵ دقیقه']:['۱ ساعت','۵ دقیقه'];
      var arcs=labels.map(function(v,i){return K.flow(sv,body,{x1:from[i],y1:y-8,x2:to[i],y2:y-8,bend:reverse?.27:-.27,col:col,label:v,ls:16});});
      var flyers=labels.map(function(v){return K.fly(sv,body,v,{size:14,bg:'#fff3bf'});});
      return function(first,second){op(points[reverse?2:0],1);op(points[1],first);op(points[reverse?0:2],second);[first,second].forEach(function(p,i){arcs[i].set(p);flyers[i].set(p,from[i],y-8,to[i],y-8,32);});};
    }
    T(body,380,112,'محورها شماتیک‌اند؛ فاصله‌ها هم‌مقیاس نیستند',{size:15,fill:'#526a74'});
    var backwards=line(245,['۶:۳۵','۷:۰۰','۷:۱۰'],'#1971c2',true),forwards=line(425,['۶:۱۰','۷:۱۰','۷:۱۵'],'#e67700',false);
    var label1=K.chip(sv,body,'سرویس: به عقب',{size:18,bg:'#e7f5ff',fill:C.ink,stroke:'none'}),label2=K.chip(sv,body,'هواپیما: به جلو',{size:18,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var rest=K.chip(sv,body,'۳۵ − ۱۰ = ۲۵',{size:18,ltr:true,bg:'#fff',fill:C.ink,stroke:'none'});
    return function(t,P,x){
      bd.set(x.clk);art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));pop(title,380,68,P(0,0,.7));var stage=x.cues[1]!=null&&t>=x.cues[1];op(intro,stage?0:1);op(body,stage?1:0);
      pop(q1,380,230,P(0,.1,.7));pop(q2,380,310,P(0,.5,.7));
      var a=P(1,K.when(cx,1,'ده دقیقه عقب'),1.8),b=P(1,K.when(cx,1,'بیست و پنج دقیقه عقب'),1.8),c=P(1,K.when(cx,1,'شش و ده دقیقه به اضافه یک ساعت'),1.8),d=P(1,K.when(cx,1,'پنج دقیقه دیگه می‌شه'),1.8);
      pop(label1,110,145,P(1,0,.7));backwards(a,b);pop(rest,380,320,P(1,K.when(cx,1,'بیست و پنج دقیقه دیگه مانده'),.8));pop(label2,110,343,P(1,K.when(cx,1,'برای هواپیما'),.7));forwards(c,d);
    };
  };
  /* جمع مرکب: تبدیل ۷۱ ثانیه به یک دقیقه و انتقال آن به ستون دقیقه. */
  A.addition=function(sv,cx){
    var bd=K.board(sv),intro=g(sv),first=g(sv),second=g(sv),art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var q=K.chip(sv,intro,'۸:۴۵:۰۰ + ۶:۰۰:۵۵',{size:28,ltr:true,bg:'#fff9db',fill:C.ink,stroke:'none'});
    var prompt=K.chip(sv,intro,'ثانیه و دقیقه را جدا جمع کن',{size:20,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var xs=[220,380,540];
    function table(parent,top,bottom){var out={result:[]};xs.forEach(function(x,i){
      K.rr(parent,x-67,145,134,270,18,i===1?'#fff4d8':i===2?'#e8f7ff':'#eff8ee','#d2e8df',2);
      T(parent,x,176,['ساعت','دقیقه','ثانیه'][i],{size:21,fill:C.teal});
      T(parent,x,237,top[i],{size:32,ltr:true,fill:C.ink});T(parent,x,301,bottom[i],{size:30,ltr:true,fill:C.ink});
      out.result.push(T(parent,x,372,'',{size:34,ltr:true,fill:'#087f5b'}));
    });T(parent,130,301,'+',{size:36,ltr:true,fill:'#c2255c'});S(parent,'line',{x1:155,y1:337,x2:605,y2:337,stroke:'#365c54','stroke-width':3});return out;}
    var a=table(first,['۸','۴۵','۰۰'],['۶','۰۰','۵۵']),b=table(second,['۳','۱۲','۲۸'],['۸','۴۰','۴۳']);
    var seconds=K.chip(sv,second,'۲۸ + ۴۳ = ۷۱',{size:20,ltr:true,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var convert=K.chip(sv,second,'۷۱ ثانیه = یک دقیقه و ۱۱ ثانیه',{size:19,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var arrow=K.flow(sv,second,{x1:535,y1:142,x2:382,y2:142,bend:.28,col:'#e67700',label:'یک دقیقه',ls:15});
    var fly=K.fly(sv,second,'۱ دقیقه',{size:16,bg:'#fff3bf'});
    var carry=K.chip(sv,second,'۱+',{size:18,ltr:true,bg:'#ffe8cc',fill:'#d9480f',stroke:'none'});
    var sumMin=K.chip(sv,second,'۱۲ + ۴۰ + ۱ = ۵۳',{size:20,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    function result(el,value,p){el.textContent=value;op(el,p);}
    return function(t,P,x){
      bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));
      var stage=x.cues[1]!=null&&t>=x.cues[1],sw=P(1,K.when(cx,1,'در جمع دوم'),.6);op(intro,stage?0:1);op(first,stage?1-sw:0);op(second,stage?sw:0);
      pop(q,380,230,P(0,.1,.7));pop(prompt,380,310,P(0,.7,.7));
      result(a.result[2],'۵۵',P(1,K.when(cx,1,'صفر و پنجاه و پنج'),.7));result(a.result[1],'۴۵',P(1,K.when(cx,1,'چهل و پنج و صفر'),.7));result(a.result[0],'۱۴',P(1,K.when(cx,1,'هشت و شش'),.7));
      var sum=P(1,K.when(cx,1,'بیست و هشت و چهل و سه'),.8),move=P(1,K.when(cx,1,'شصت ثانیه را'),2.4),min=P(1,K.when(cx,1,'دوازده و چهل دقیقه'),.8),hr=P(1,K.when(cx,1,'سه و هشت ساعت'),.8);
      pop(seconds,380,455,sum);op(seconds,sum*(1-move));pop(convert,380,455,move);op(convert,move*(1-min));
      arrow.set(move);fly.set(move,535,142,382,142,30);pop(carry,428,220,cl(move*2-1));
      result(b.result[2],'۱۱',move);result(b.result[1],'۵۳',min);result(b.result[0],'۱۱',hr);pop(sumMin,380,455,min);
    };
  };
  /* مدل ارزش مکانی: یک دقیقه واقعاً از ستون دقیقه به ثانیه می‌رود. */
  A.borrow=function(sv,cx){
    var bd=K.board(sv), intro=g(sv), first=g(sv), second=g(sv), art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var q=K.chip(sv,intro,'۱۵:۴۱:۲۸ − ۳:۲۰:۴۸',{size:28,ltr:true,bg:'#fff9db',fill:C.ink,stroke:'none'});
    var ask=K.chip(sv,intro,'اگر ثانیهٔ بالا کمتر بود، چه کنیم؟',{size:20,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var xs=[220,380,540];
    function table(parent,top,bottom){
      var out={top:[],bottom:[],result:[]};
      xs.forEach(function(x,i){
        K.rr(parent,x-67,145,134,270,18,i===1?'#fff4d8':i===2?'#e8f7ff':'#eff8ee','#d2e8df',2);
        T(parent,x,176,['ساعت','دقیقه','ثانیه'][i],{size:21,fill:C.teal});
        out.top.push(T(parent,x,237,top[i],{size:32,ltr:true,fill:C.ink}));
        out.bottom.push(T(parent,x,301,bottom[i],{size:30,ltr:true,fill:C.ink}));
        out.result.push(T(parent,x,372,['','',''][i],{size:34,ltr:true,fill:'#087f5b'}));
      });
      T(parent,130,301,'−',{size:36,ltr:true,fill:'#c2255c'});
      S(parent,'line',{x1:155,y1:337,x2:605,y2:337,stroke:'#365c54','stroke-width':3});
      return out;
    }
    var one=table(first,['۱۵','۴۱','۲۸'],['۳','۲۰','۴۸']);
    var two=table(second,['۶','۵۰','۴۹'],['۴','۲','۲۹']);
    var transfer=g(first);
    S(transfer,'path',{d:'M 380 200 Q 460 112 540 200',fill:'none',stroke:'#e67700','stroke-width':4,'stroke-dasharray':'7 5'});
    var token=K.chip(sv,transfer,'۱ دقیقه',{size:17,bg:'#ffd43b',fill:C.ink,stroke:'none'});
    var conversion=K.chip(sv,first,'یک دقیقه = شصت ثانیه',{size:18,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var regroup=K.chip(sv,first,'۲۸ + ۶۰ = ۸۸',{size:20,ltr:true,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var calc1=['۸۸ − ۴۸ = ۴۰ ثانیه','۴۰ − ۲۰ = ۲۰ دقیقه','۱۵ − ۳ = ۱۲ ساعت'].map(function(v){return K.chip(sv,first,v,{size:20,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});});
    var calc2=['۴۹ − ۲۹ = ۲۰ ثانیه','۵۰ − ۲ = ۴۸ دقیقه','۶ − ۴ = ۲ ساعت'].map(function(v){return K.chip(sv,second,v,{size:20,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});});
    function atText(el,value){el.textContent=value;}
    function fadeResult(el,progress,value){atText(el,value);op(el,progress);}
    return function(t,P,x){
      bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));
      var stage=x.cues[1]!=null&&t>=x.cues[1], switchP=P(1,K.when(cx,1,'تفریق بعدی'),.5);
      op(intro,stage?0:1);op(first,stage?1-switchP:0);op(second,stage?switchP:0);
      pop(q,380,230,P(0,.1,.7));pop(ask,380,310,P(0,.7,.7));
      var take=P(1,K.when(cx,1,'یک دقیقه قرض می‌گیریم'),2.6);
      var sixty=P(1,K.when(cx,1,'یک دقیقه شصت ثانیه'),.8);
      var reform=P(1,K.when(cx,1,'چهل دقیقه و هشتاد و هشت'),.8);
      op(transfer,take*(1-reform));pop(token,380+160*take,198-60*Math.sin(Math.PI*take),take);
      pop(conversion,380,445,sixty);
      atText(one.top[1],reform>.5?'۴۰':'۴۱');atText(one.top[2],reform>.5?'۸۸':'۲۸');
      var a=P(1,K.when(cx,1,'هشتاد و هشت منهای چهل و هشت'),.8);
      var b=P(1,K.when(cx,1,'چهل منهای بیست'),.8), c=P(1,K.when(cx,1,'پانزده منهای سه'),.8);
      fadeResult(one.result[2],a,'۴۰');fadeResult(one.result[1],b,'۲۰');fadeResult(one.result[0],c,'۱۲');
      pop(regroup,380,495,reform);op(regroup,reform*(1-a));
      [a,b,c].forEach(function(p,i,all){pop(calc1[i],380,495,p);op(calc1[i],p*(i<2?1-all[i+1]:1));});
      var d=P(1,K.when(cx,1,'چهل و نه منهای بیست و نه'),.8),e=P(1,K.when(cx,1,'پنجاه منهای دو'),.8),f=P(1,K.when(cx,1,'شش منهای چهار'),.8);
      fadeResult(two.result[2],d,'۲۰');fadeResult(two.result[1],e,'۴۸');fadeResult(two.result[0],f,'۲');
      [d,e,f].forEach(function(p,i,all){pop(calc2[i],380,455,p);op(calc2[i],p*(i<2?1-all[i+1]:1));});
    };
  };
  return A;
});
