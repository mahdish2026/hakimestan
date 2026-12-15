/* فیلم آزمایشی عددهای مرکب، صفحه‌های ۲۵ و ۲۶؛ هر کارت با عبارت مربوط در گفتار ظاهر می‌شود. */
MATHFILM.anims(function (K) {
  'use strict';
  var A={}, C=K.C, T=K.T, g=K.g, op=K.op, pop=K.pop, cl=K.cl;
  var rows={
    clock:[
      [['عدد مرکب: ساعت، دقیقه، ثانیه','عددهای مرکب'],['۱ ساعت = ۶۰ دقیقه','هر ساعت شصت'],['۱ دقیقه = ۶۰ ثانیه','هر دقیقه شصت'],['ساعت‌شمار، دقیقه‌شمار، ثانیه‌شمار','عقربه کوتاه'],['ساعت سمت چپ: ۱:۵۵:۳۰','کتاب زمان ساعت سمت چپ']],
      [['ساعت‌شمار: نزدیک ۹','عقربه کوتاه نزدیک'],['دقیقه: ۳ × ۵ = ۱۵','عقربه دقیقه روی سه'],['ثانیه: ۷ × ۵ = ۳۵','عقربه ثانیه روی هفته'],['ساعت وسط: ۹:۱۵:۳۵','پس می‌نویسیم'],['ساعت دیگر: ۵:۲۵:۴۵','در نمایشگر سمت راست']]
    ],
    cell:[
      [['شروع: ساعت ۱:۲۰','ساعت یک و بیست'],['۲۰ دقیقه بعد: ۱:۴۰','بیست دقیقه بعد'],['۴۰ + ۲۰ = ۶۰ دقیقه','چهل و بیست'],['۶۰ دقیقه = ۱ ساعت','چون شصت دقیقه'],['پس زمان بعدی: ۲:۰۰','همون دو ساعت']],
      [['۲:۰۰ + ۲۰ دقیقه = ۲:۲۰','بیست دقیقه جلو'],['۲:۲۰ + ۲۰ دقیقه = ۲:۴۰','بیست دقیقه دیگه'],['۲:۴۰ + ۲۰ دقیقه = ۳:۰۰','حالا بیست دقیقه به دو و چهل'],['۲:۰۰، ۲:۲۰، ۲:۴۰، ۳:۰۰','چهار جای خالی'],['گام الگو: ۲۰ دقیقه','فاصله هر دو زمان']]
    ],
    patterns:[
      [['شروع از ۱:۳۰؛ هر گام ۳۰ دقیقه','از ساعت یک و سی'],['۳۰ + ۳۰ = ۶۰ دقیقه = ۱ ساعت','سی دقیقه به سی دقیقه'],['۱:۳۰ → ۲:۰۰ → ۲:۳۰ → ۳:۰۰','پس زمان بعدی'],['هنگام رسیدن به ۶۰ دقیقه: تبدیل به ۱ ساعت','به شصت رسیدند']],
      [['۴۰ ثانیه → ۵۰ ثانیه → ۱ دقیقه','چهل، پنجاه'],['۱:۱۰ → ۱:۲۰ → ۱:۳۰ → ۱:۴۰','بعد یک دقیقه'],['۵۰ + ۱۰ = ۶۰ ثانیه = ۱ دقیقه','پنجاه و ده'],['۱:۲۰:۵۰ → ۱:۲۱:۰۰','یک دقیقه اضافه'],['۱:۲۱:۲۰، ۱:۲۱:۳۰، ۱:۲۱:۴۰','سه زمان بعدی']]
    ],
    camp:[
      [['شروع: ۸:۲۰','ساعت کلاس'],['۲ ساعت بعد: ۱۰:۲۰','از هشت و بیست'],['۵۰ دقیقه = ۴۰ دقیقه + ۱۰ دقیقه','پنجاه دقیقه رو'],['۱۰:۲۰ + ۴۰ دقیقه = ۱۱:۰۰','چهل دقیقه بعد'],['۱۱:۰۰ + ۱۰ دقیقه = ۱۱:۱۰','ده دقیقه دیگه']],
      [['۲۰ + ۵۰ = ۷۰ دقیقه','بیست دقیقه به علاوه'],['۷۰ دقیقه = ۱ ساعت و ۱۰ دقیقه','هفتاد دقیقه یعنی'],['۸ + ۲ + ۱ = ۱۱ ساعت','هشت ساعت و دو ساعت'],['پاسخ: ساعت ۱۱:۱۰','نتیجه همون']]
    ],
    prayer:[
      [['شروع: ۵:۱۹ ؛ پایان: ۱۲:۰۴','از پنج و نوزده'],['۵:۱۹ تا ۶:۰۰: ۴۱ دقیقه','چهل و یک دقیقه'],['۶:۰۰ تا ۱۲:۰۰: ۶ ساعت','از شش تا دوازده'],['۱۲:۰۰ تا ۱۲:۰۴: ۴ دقیقه','چهار دقیقه دیگه']],
      [['۴۱ + ۴ = ۴۵ دقیقه','چهل و یک دقیقه و چهار'],['مدت: ۶ ساعت و ۴۵ دقیقه','شش ساعت و چهل و پنج'],['بررسی: ۵:۱۹ + ۶ ساعت = ۱۱:۱۹','برای بررسی'],['۱۱:۱۹ + ۴۵ دقیقه = ۱۲:۰۴','چهل و پنج دقیقه اضافه']]
    ]
  };
  function make(name) { return function(sv,cx) {
    var bd=K.board(sv);
    var layers=[g(sv),g(sv)], bank=[], art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,ltr:false,bg:C.teal,fill:'#fff',stroke:'none'});
    rows[name].forEach(function(beat,i){bank[i]=beat.map(function(r){return {needle:r[1],el:K.chip(sv,layers[i],r[0],{size:name==='clock'?18:21,ltr:false,bg:i?'#e7f5ff':'#fff9db',fill:C.ink,stroke:'none'})};});});
    var dial=null,hour=null,minute=null,second=null,firstDial=null;
    if(name==='clock'){
      firstDial=g(layers[0]);K.rr(firstDial,-110,-110,220,220,110,'#fff','#20a886',5);
      for(var h=1;h<=12;h++){var ah=h*Math.PI/6;T(firstDial,Math.sin(ah)*83,-Math.cos(ah)*83,String(h),{size:15,ltr:true,fill:C.ink});}
      K.S(firstDial,'line',{x1:0,y1:0,x2:0,y2:-45,stroke:'#1c7ed6','stroke-width':8,'stroke-linecap':'round',transform:'rotate(57.75)'});
      K.S(firstDial,'line',{x1:0,y1:0,x2:0,y2:-68,stroke:'#c2255c','stroke-width':5,'stroke-linecap':'round',transform:'rotate(330)'});
      K.S(firstDial,'line',{x1:0,y1:8,x2:0,y2:-76,stroke:'#2b8a3e','stroke-width':2,'stroke-linecap':'round',transform:'rotate(180)'});K.S(firstDial,'circle',{r:7,fill:C.ink});
      dial=g(layers[1]);K.rr(dial,-110,-110,220,220,110,'#fff','#1c7ed6',5);
      for(var j=1;j<=12;j++){var an=j*Math.PI/6;T(dial,Math.sin(an)*83,-Math.cos(an)*83,String(j),{size:15,ltr:true,fill:C.ink});}
      hour=K.S(dial,'line',{x1:0,y1:0,x2:0,y2:-45,stroke:'#1c7ed6','stroke-width':8,'stroke-linecap':'round'});
      minute=K.S(dial,'line',{x1:0,y1:0,x2:0,y2:-68,stroke:'#c2255c','stroke-width':5,'stroke-linecap':'round'});
      second=K.S(dial,'line',{x1:0,y1:8,x2:0,y2:-76,stroke:'#2b8a3e','stroke-width':2,'stroke-linecap':'round'});K.S(dial,'circle',{r:7,fill:C.ink});
    }
    return function(t,P,x){
      bd.set(x.clk);pop(title,380,70,P(0,0,.7));
      art.set(1,t);
      op(art.g,1-cl((t-(x.cues[0]+5))/.6));
      var stage=x.cues[1] != null && t>=x.cues[1] ? 1:0;
      layers.forEach(function(layer,i){op(layer,i===stage?1:0);});
      bank.forEach(function(beat,i){beat.forEach(function(r,j){var f=K.when(cx,i,r.needle);var progress=P(i,f,.7);var xpos=name==='clock'?485:380;var top=name==='clock'?150:145;pop(r.el,xpos,top+j*67,progress);});});
      if(dial){
        pop(firstDial,145,280,P(0,K.when(cx,0,'کتاب زمان ساعت سمت چپ'),.8));
        var p=P(1,K.when(cx,1,'عقربه کوتاه نزدیک'),.8);pop(dial,145,280,p);
        var alt=P(1,K.when(cx,1,'در نمایشگر سمت راست'),.9);
        var showMin=P(1,K.when(cx,1,'عقربه دقیقه روی سه'),.9),showSec=P(1,K.when(cx,1,'عقربه ثانیه روی هفته'),.9);
        function angle(el,a,b,progress){var current=a*progress;el.setAttribute('transform','rotate('+(current+(b-current)*alt)+')');}
        angle(hour,-82.5,-197.5,p);angle(minute,90,150,showMin);angle(second,210,270,showSec);
        op(hour,p);op(minute,Math.max(showMin,alt));op(second,Math.max(showSec,alt));
      }
    };
  };}
  Object.keys(rows).forEach(function(name){A[name]=make(name);});
  // صفحهٔ ۲۵: زمان‌ها به نوبت روی مسیر قرار می‌گیرند؛ هر جهش واقعاً کشیده می‌شود.
  A.cell=function(sv,cx){
    var bd=K.board(sv), layer=g(sv), art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var labels=['۱:۲۰','۱:۴۰','۲:۰۰','۲:۲۰','۲:۴۰','۳:۰۰'], xs=[70,194,318,442,566,690], nodes=[],arrows=[],flights=[];
    for(var i=0;i<labels.length;i++){
      var node=g(layer);K.S(node,'circle',{r:29,fill:i%2?'#fff3bf':'#d3f9d8',stroke:'#20a886','stroke-width':3});
      K.S(node,'circle',{r:9,fill:'#69db7c',stroke:'#2b8a3e','stroke-width':2});
      var label=K.chip(sv,node,labels[i],{size:21,ltr:true,bg:'#fff',fill:C.ink,stroke:'#91a7ff'});
      K.at(label,0,67);nodes.push(node);
      if(i){arrows.push(K.flow(sv,layer,{x1:xs[i-1]+31,y1:220,x2:xs[i]-31,y2:220,bend:-.35,col:'#1971c2',label:'۲۰ دقیقه',ls:12}));flights.push(K.fly(sv,layer,'۲۰',{size:15,bg:'#fff3bf'}));}
    }
    var convert=K.chip(sv,layer,'۴۰ + ۲۰ = ۶۰',{size:22,ltr:true,bg:'#fff0c2',fill:C.ink,stroke:'none'});
    var conversion=K.chip(sv,layer,'۶۰ دقیقه برابر یک ساعت است',{size:20,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var check=K.chip(sv,layer,'هر جهش: ۲۰ دقیقه',{size:22,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    return function(t,P,x){
      bd.set(x.clk);art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));pop(title,380,70,P(0,0,.7));
      var ps=[P(0,K.when(cx,0,'ساعت یک و بیست'),.7),P(0,K.when(cx,0,'بیست دقیقه بعد'),1.8),P(0,K.when(cx,0,'همون دو ساعته'),1.8),P(1,K.when(cx,1,'بیست دقیقه جلو'),1.8),P(1,K.when(cx,1,'بیست دقیقه دیگه'),1.8),P(1,K.when(cx,1,'به سه ساعت می‌رسیم'),1.8)];
      nodes.forEach(function(n,i){pop(n,xs[i],220,ps[i]);if(i){arrows[i-1].set(ps[i]);flights[i-1].set(ps[i],xs[i-1]+32,220,xs[i]-32,220,26);}});
      var first=P(0,K.when(cx,0,'چهل به اضافه بیست'),.8),again=P(1,K.when(cx,1,'چهل به اضافه بیست'),.8);
      pop(convert,380,355,Math.max(first,again));pop(conversion,380,405,Math.max(first,again));pop(check,380,465,P(1,K.when(cx,1,'برای بررسی'),.8));
    };
  };
  // الگوهای زمان: هر پرش جداگانه ترسیم می‌شود و تبدیل شصت‌تایی روی تخته می‌ماند.
  A.patterns=function(sv,cx){
    var bd=K.board(sv), art=K.art(sv,cx.art,{book:cx.artBook});
    var layer0=g(sv),layer1=g(sv),layer2=g(sv),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    function sequence(layer, values, y, step){
      var n=values.length,x0=n===4?115:70,gap=n===4?175:103;
      var boxes=values.map(function(v,i){return K.chip(sv,layer,v,{size:n===4?24:18,ltr:true,bg:'#fff',fill:C.ink,stroke:'#91a7ff'});});
      var arrows=values.slice(1).map(function(v,i){return K.flow(sv,layer,{x1:x0+gap*i+34,y1:y-24,x2:x0+gap*(i+1)-34,y2:y-24,bend:-.38,col:'#1971c2',label:step,ls:13});});
      var fly=arrows.map(function(){return K.fly(sv,layer,step,{size:13,bg:'#fff3bf'});});
      return function(progress){boxes.forEach(function(b,i){pop(b,x0+gap*i,y,progress[i]);if(i){
        var value=progress[i], arrow=arrows[i-1];
        arrow.set(value);
        // برچسب ثابت و برچسب در حال پرواز یک متن دارند؛ هم‌زمان روی هم نیفتند.
        if(arrow.label && value>0 && value<1) op(arrow.label,0);
        fly[i-1].set(value,x0+gap*(i-1)+34,y-24,x0+gap*i-34,y-24,22);
      }});};
    }
    var minute=sequence(layer0,['۱:۳۰','۲:۰۰','۲:۳۰','۳:۰۰'],245,'۳۰ دقیقه');
    var sec=sequence(layer1,['۰:۴۰','۰:۵۰','۱:۰۰','۱:۱۰','۱:۲۰','۱:۳۰','۱:۴۰'],205,'۱۰ ثانیه');
    var sec30=K.chip(sv,layer0,'۳۰ + ۳۰ = ۶۰',{size:22,ltr:true,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var eqHour=K.chip(sv,layer0,'۶۰ دقیقه برابر یک ساعت است',{size:20,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var sec50=K.chip(sv,layer2,'۵۰ + ۱۰ = ۶۰',{size:21,ltr:true,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var eqMinute=K.chip(sv,layer2,'۶۰ ثانیه برابر یک دقیقه است',{size:18,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var timeBefore=K.chip(sv,layer2,'۱:۲۰:۵۰',{size:22,ltr:true,bg:'#fff',fill:C.ink,stroke:'#91a7ff'});
    var timeAfter=K.chip(sv,layer2,'۱:۲۱:۰۰',{size:22,ltr:true,bg:'#fff',fill:C.ink,stroke:'#20a886'});
    var timeArrow=K.flow(sv,layer2,{x1:294,y1:390,x2:461,y2:390,bend:-.28,col:'#e67700',label:'۱۰ ثانیه',ls:14});
    var finalSeq=sequence(layer2,['۱:۲۱:۱۰','۱:۲۱:۲۰','۱:۲۱:۳۰','۱:۲۱:۴۰'],485,'۱۰ ثانیه');
    return function(t,P,x){
      bd.set(x.clk);art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));pop(title,380,70,P(0,0,.7));
      var stage=x.cues[2]!=null&&t>=x.cues[2]?2:(x.cues[1]!=null&&t>=x.cues[1]?1:0);
      op(layer0,stage===0?1:0);op(layer1,stage===1?1:0);op(layer2,stage===2?1:0);
      var a=P(0,K.when(cx,0,'از ساعت یک و سی'),.8),b=P(0,K.when(cx,0,'پس یک و سی به دو'),1.3),c=P(0,K.when(cx,0,'سی دقیقه بعد دو و سی'),1.3),d=P(0,K.when(cx,0,'دوباره سی دقیقه بعد سه'),1.3);
      minute([a,b,c,d]);var q=P(0,K.when(cx,0,'سی دقیقه به سی دقیقه'),.8);pop(sec30,380,350,q);pop(eqHour,380,405,q);
      var z=P(1,K.when(cx,1,'چهل، پنجاه'),.7),z2=P(1,K.when(cx,1,'بعد شصت ثانیه'),1),z3=P(1,K.when(cx,1,'سپس یک دقیقه و ده'),1),z4=P(1,K.when(cx,1,'یک دقیقه و بیست'),1),z5=P(1,K.when(cx,1,'یک دقیقه و سی'),1),z6=P(1,K.when(cx,1,'یک دقیقه و چهل'),1);
      sec([P(1,0,.6),z,z2,z3,z4,z5,z6]);
      var p=P(2,K.when(cx,2,'پنجاه ثانیه به اضافه ده ثانیه'),.8);pop(sec50,260,305,p);pop(eqMinute,510,305,P(2,K.when(cx,2,'شصت ثانیه را با یک دقیقه'),.8));
      var j=P(2,K.when(cx,2,'از یک ساعت و بیست دقیقه و پنجاه'),.8),k=P(2,K.when(cx,2,'بیست دقیقه، بیست و یک دقیقه'),1.4);
      pop(timeBefore,210,390,j);timeArrow.set(k);pop(timeAfter,555,390,k);
      finalSeq([
        P(2,K.when(cx,2,'ده ثانیه بعد، یک و بیست و یک دقیقه و ده'),1.1),
        P(2,K.when(cx,2,'ده ثانیه دیگر می‌شود'),1.1),
        P(2,K.when(cx,2,'باز ده ثانیه اضافه کنیم'),1.1),
        P(2,K.when(cx,2,'و یک بار دیگر'),1.1)
      ]);
    };
  };
  // محورهای اختصاصی: خط و نشانگر واقعاً از مبدأ به مقصد حرکت می‌کنند.
  function movingTime(kind) { return function(sv,cx) {
    var bd=K.board(sv), title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var art=K.art(sv,cx.art,{book:cx.artBook}), intro=g(sv), sol=g(sv);
    var camp=kind==='camp';
    var given1=K.chip(sv,intro,camp?'شروع: ساعت ۸:۲۰':'شروع: ساعت ۵:۱۹',{size:25,bg:'#fff9db',fill:C.ink,stroke:'none'});
    var given2=K.chip(sv,intro,camp?'مدت: ۲ ساعت و ۵۰ دقیقه':'پایان: ساعت ۱۲:۰۴',{size:25,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    T(sol,380,185,'محور شماتیک؛ طول پاره‌خط‌ها هم‌مقیاس نیست',{size:15,fill:'#526a74'});
    var axisY=270, xs=[85,280,475,675], labels=camp?['۸:۲۰','۱۰:۲۰','۱۱:۰۰','۱۱:۱۰']:['۵:۱۹','۶:۰۰','۱۲:۰۰','۱۲:۰۴'];
    K.S(sol,'line',{x1:xs[0],y1:axisY,x2:xs[3],y2:axisY,stroke:'#b8c7cf','stroke-width':5,'stroke-linecap':'round'});
    var segments=(camp?[
      ['دو ساعت جلو','۲ ساعت'],['از ده و بیست تا یازده','۴۰ دقیقه'],['پس از یازده','۱۰ دقیقه']
    ]:[['اول از پنج و نوزده','۴۱ دقیقه'],['دوم از شش','۶ ساعت'],['سوم از دوازده','۴ دقیقه']]).map(function(v,i){
      var line=K.S(sol,'line',{x1:xs[i],y1:axisY,x2:xs[i],y2:axisY,stroke:['#1971c2','#e67700','#2f9e44'][i],'stroke-width':8,'stroke-linecap':'round'});
      var marker=K.S(sol,'circle',{cx:xs[i],cy:axisY,r:9,fill:['#1971c2','#e67700','#2f9e44'][i]});
      var label=K.chip(sv,sol,v[1],{size:18,bg:'#fff',fill:C.ink,stroke:'none'});
      return {line:line,marker:marker,label:label,needle:v[0]};
    });
    var ticks=labels.map(function(v,i){var node=g(sol);K.S(node,'circle',{cx:xs[i],cy:axisY,r:5,fill:C.ink});T(node,xs[i],axisY+40,v,{size:23,ltr:true,fill:C.ink});return node;});
    var facts=(camp?[
      ['بیست دقیقه به اضافه پنجاه دقیقه','۲۰ + ۵۰ = ۷۰'],['شصت دقیقه‌اش','۷۰ دقیقه = ۱ ساعت + ۱۰ دقیقه'],['پاسخ یازده','پاسخ: ۱۱:۱۰']
    ]:[['حالا دقیقه‌ها رو جمع','۴۱ + ۴ = ۴۵ دقیقه'],['با شش ساعت وسط','پاسخ: ۶ ساعت و ۴۵ دقیقه'],['برای بررسی','۵:۱۹ + ۶ ساعت و ۴۵ دقیقه = ۱۲:۰۴']]).map(function(v){return {needle:v[0],el:K.chip(sv,sol,v[1],{size:20,ltr:true,bg:'#e7f5ff',fill:C.ink,stroke:'none'})};});
    return function(t,P,x){
      bd.set(x.clk);pop(title,380,70,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));
      var stage=x.cues[1]!=null&&t>=x.cues[1]?1:0;op(intro,stage?0:1);op(sol,stage?1:0);
      pop(given1,380,220,P(0,K.when(cx,0,camp?'زمان کلاس':'اذان صبح ساعت'),.7));
      pop(given2,380,310,P(0,K.when(cx,0,camp?'دو ساعت و پنجاه':'ظهر ساعت'),.7));
      var progress=segments.map(function(seg,i){var p=P(1,K.when(cx,1,seg.needle),2.2);seg.line.setAttribute('x2',xs[i]+(xs[i+1]-xs[i])*p);seg.marker.setAttribute('cx',xs[i]+(xs[i+1]-xs[i])*p);op(seg.marker,p>0?1:0);pop(seg.label,(xs[i]+xs[i+1])/2,axisY-53,p);return p;});
      ticks.forEach(function(el,i){op(el,i===0?1:progress[i-1]);});
      facts.forEach(function(f,i){pop(f.el,380,365+i*57,P(1,K.when(cx,1,f.needle),.8));});
    };
  }; }
  A.camp=function(sv,cx){
    var bd=K.board(sv),intro=g(sv),route=g(sv),column=g(sv),alternate=g(sv),art=K.art(sv,cx.art,{book:cx.artBook});
    var title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});
    var q1=K.chip(sv,intro,'شروع کلاس: ۸:۲۰',{size:24,bg:'#fff9db',fill:C.ink,stroke:'none'}),q2=K.chip(sv,intro,'تا اردو: ۲ ساعت و ۵۰ دقیقه',{size:24,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var xs=[85,280,475,675], y=275, names=['۸:۲۰','۱۰:۲۰','۱۱:۰۰','۱۱:۱۰'];
    T(route,380,150,'روش زهرا و زهره؛ محور شماتیک است',{size:18,fill:C.ink});
    K.S(route,'line',{x1:xs[0],y1:y,x2:xs[3],y2:y,stroke:'#bccdc8','stroke-width':5});
    var needles=['دو ساعت به هشت و بیست','چهل دقیقه بعد ساعت','ده دقیقه دیگر، یازده و ده'];
    var captions=['۲ ساعت','۴۰ دقیقه','۱۰ دقیقه'];
    var segments=needles.map(function(n,i){return{needle:n,line:K.S(route,'line',{x1:xs[i],y1:y,x2:xs[i],y2:y,stroke:['#1971c2','#e67700','#2f9e44'][i],'stroke-width':8,'stroke-linecap':'round'}),label:K.chip(sv,route,captions[i],{size:18,bg:'#fff',fill:C.ink,stroke:'none'})};});
    var labs=names.map(function(n,i){return T(route,xs[i],y+48,n,{size:22,ltr:true,fill:C.ink});});
    var marker=K.S(route,'circle',{cx:xs[0],cy:y,r:10,fill:'#087f5b'});
    var zohre=K.chip(sv,route,'زهره: همین پرش‌ها روی محور',{size:19,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    K.rr(column,180,150,400,250,18,'#f8fbff','#b9d5df',2);
    T(column,285,180,'ساعت',{size:22,fill:C.teal});T(column,475,180,'دقیقه',{size:22,fill:C.teal});
    ['۸','۲'].forEach(function(v,i){T(column,285,230+i*52,v,{size:28,ltr:true,fill:C.ink});});
    ['۲۰','۵۰'].forEach(function(v,i){T(column,475,230+i*52,v,{size:28,ltr:true,fill:C.ink});});
    T(column,215,282,'+',{size:32,ltr:true,fill:'#c2255c'});K.S(column,'line',{x1:220,y1:315,x2:540,y2:315,stroke:'#365c54','stroke-width':3});
    var h=T(column,285,355,'۱۰',{size:30,ltr:true,fill:'#087f5b'}),m=T(column,475,355,'۷۰',{size:30,ltr:true,fill:'#087f5b'});
    var who=K.chip(sv,column,'روش مریم',{size:20,bg:'#fff3bf',fill:C.ink,stroke:'none'}), carry=K.chip(sv,column,'۱ ساعت انتقالی',{size:18,bg:'#ffd43b',fill:C.ink,stroke:'none'});
    var conversion=K.chip(sv,column,'۷۰ دقیقه: ۱ ساعت و ۱۰ دقیقه',{size:19,bg:'#e7f5ff',fill:C.ink,stroke:'none'}),maryamAnswer=K.chip(sv,column,'مریم: ۱۱ ساعت و ۱۰ دقیقه',{size:20,bg:'#d3f9d8',fill:C.ink,stroke:'none'}),answer=K.chip(sv,column,'پاسخ: ۱۱:۱۰',{size:21,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    var altTitle=K.chip(sv,alternate,'راه دیگر: نخست دقیقه‌ها، سپس ساعت‌ها',{size:22,bg:'#fff3bf',fill:C.ink,stroke:'none'});
    var alt1=K.chip(sv,alternate,'۸:۲۰ + ۰:۴۰ = ۹:۰۰',{size:22,ltr:true,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var alt2=K.chip(sv,alternate,'۹:۰۰ + ۰:۱۰ = ۹:۱۰',{size:22,ltr:true,bg:'#e7f5ff',fill:C.ink,stroke:'none'});
    var alt3=K.chip(sv,alternate,'۹:۱۰ + ۲:۰۰ = ۱۱:۱۰',{size:22,ltr:true,bg:'#d3f9d8',fill:C.ink,stroke:'none'});
    return function(t,P,x){
      bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));
      var stage=x.cues[1]!=null&&t>=x.cues[1], maryam=P(1,K.when(cx,1,'حالا جمع مریم را ببین'),.5),setare=P(1,K.when(cx,1,'ستاره اول ستون دقیقه'),.5);
      var alt=x.cues[2]!=null && t>=x.cues[2]?1:0;op(intro,stage?0:1);op(route,stage?(1-maryam)*(1-alt):0);op(column,stage?maryam*(1-alt):0);op(alternate,alt);pop(altTitle,380,160,P(2,0,.7));pop(alt1,380,235,P(2,K.when(cx,2,'از هشت و بیست تا نُه'),.8));pop(alt2,380,305,P(2,K.when(cx,2,'ده دقیقه باقی می‌ماند'),.8));pop(alt3,380,375,P(2,K.when(cx,2,'بعد دو ساعت اضافه'),.8));pop(q1,380,225,P(0,.1,.7));pop(q2,380,310,P(0,.5,.7));
      var ps=segments.map(function(s,i){var p=P(1,K.when(cx,1,s.needle),1.4);s.line.setAttribute('x2',xs[i]+(xs[i+1]-xs[i])*p);pop(s.label,(xs[i]+xs[i+1])/2,y-55,p);return p;});
      labs.forEach(function(e,i){op(e,i===0?1:ps[i-1]);});var mx=xs[0];for(var i=0;i<3;i++)mx+=(xs[i+1]-xs[i])*ps[i];
      var replay=P(1,K.when(cx,1,'زهره همین قدم‌ها'),.5),r1=P(1,K.when(cx,1,'یک پرش دو ساعته'),1.1),r2=P(1,K.when(cx,1,'یک پرش چهل دقیقه‌ای'),1.1),r3=P(1,K.when(cx,1,'یک پرش ده دقیقه‌ای'),1.1);
      if(replay>0)mx=xs[0]+(xs[1]-xs[0])*r1+(xs[2]-xs[1])*r2+(xs[3]-xs[2])*r3;marker.setAttribute('cx',mx);pop(zohre,380,405,replay);
      who.set(setare>.5?'روش ستاره':'روش مریم');pop(who,380,115,maryam);var sumHour=P(1,K.when(cx,1,'می‌شود ده ساعت'),.7),sumMin=P(1,K.when(cx,1,'می‌شود هفتاد دقیقه'),.7),carryP=P(1,K.when(cx,1,'یک ساعت انتقال می‌دهد'),.7),final=P(1,K.when(cx,1,'در ستون ساعت، هشت و دو'),.7);
      h.textContent=setare>.5?(final>.5?'۱۱':''):'۱۰';m.textContent=setare>.5?(carryP>.5?'۱۰':'۷۰'):'۷۰';op(h,setare>.5?final:sumHour);op(m,setare>.5?1:sumMin);
      pop(carry,100,205,carryP);pop(conversion,380,450,P(1,K.when(cx,1,'هفتاد دقیقه را به یک ساعت'),.8));var mp=P(1,K.when(cx,1,'می‌شود یازده ساعت و ده دقیقه'),.8);pop(maryamAnswer,380,505,mp);op(maryamAnswer,mp*(1-setare));pop(answer,380,505,P(1,K.when(cx,1,'هر چهار راه'),.8));
    };
  };
  A.prayer=movingTime('prayer');return A;
});
