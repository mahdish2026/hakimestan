/* پیش‌نویس الگوها؛ شکل‌ها مطابق درس ساخته می‌شوند و نیاز به بازبینی شنیداری دارند. */
MATHFILM.anims(function(K){
 'use strict';var C=K.C,g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl;
 function frame(sv,cx){var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:1}),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});return{intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};}
 function tag(sv,p,s,ltr,size){return K.chip(sv,p,s,{size:size||19,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
 function pr(P,cx,s){return P(1,K.when(cx,1,s),.9);}
 function shared(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'دیوار مشترک را فقط یک بار بشمار',false,23);
  z.body.setAttribute('data-shared-houses','body');
  var demo=g(z.body),overview=g(z.body),homes=[],size=65;
  // A first house has six matchsticks; the adjacent house adds only five.
  function stick(parent,x1,y1,x2,y2,color,width){
   var len=Math.hypot(x2-x1,y2-y1),el=S(parent,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:color,'stroke-width':width||6,'stroke-linecap':'round','stroke-dasharray':len,'stroke-dashoffset':len});
   return {el:el,len:len};
  }
  function paintStick(a,p){a.el.setAttribute('stroke-dashoffset',a.len*(1-cl(p)));}
  var first=[
   stick(demo,120,190,180,125,'#1971c2'),stick(demo,180,125,240,190,'#1971c2'),
   stick(demo,120,190,240,190,'#1971c2'),stick(demo,120,190,120,305,'#1971c2'),
   stick(demo,240,190,240,305,'#1971c2'),stick(demo,120,305,240,305,'#1971c2')
  ];
  var added=[
   stick(demo,240,190,300,125,'#e67700'),stick(demo,300,125,360,190,'#e67700'),
   stick(demo,240,190,360,190,'#e67700'),stick(demo,360,190,360,305,'#e67700'),
   stick(demo,240,305,360,305,'#e67700')
  ];
  var sharedLine=stick(demo,240,190,240,305,'#e03131',9);
  var one=tag(sv,demo,'خانهٔ اول: ۶ چوب',false,19),common=tag(sv,demo,'یک دیوار مشترک',false,19),newfive=tag(sv,demo,'خانهٔ تازه: ۵ چوب تازه',false,19);
  var equation=tag(sv,demo,'۶ + ۵ = ۱۱',true,24);
  var countLabels=['۱','۲','۳','۴','۵'].map(function(v){return tag(sv,demo,v,true,16);});
  // Draw each shared wall once rather than overpainting two separate walls.
  for(var i=0;i<6;i++){
   var a=g(overview);
   S(a,'path',{d:(i?'M 0 36 L 32 0 L 65 36 M 0 36 L 65 36 L 65 101 L 0 101':'M 0 36 L 32 0 L 65 36 M 0 36 L 65 36 L 65 101 L 0 101 Z'),fill:'none',stroke:'#c97842','stroke-width':4,'stroke-linejoin':'round'});
   if(i)S(a,'line',{x1:0,y1:36,x2:0,y2:101,stroke:'#f03e3e','stroke-width':5});
   homes.push(a);
  }
  var vals=['۶','۱۱','۱۶','۲۱','۲۶','۳۱'].map(function(s){return tag(sv,overview,s,true,19);});
  var needles=['جدول به ترتیب شش','یازده، شانزده','شانزده و بیست و یک','بیست و یک چوب دارد','بیست و شش و سی و یک','سی و یک چوب دارند'];
  var explain=tag(sv,overview,'خانهٔ اول ۶ چوب؛ هر خانهٔ تازه ۵ چوب',false,19);
  var multiply=tag(sv,overview,'۶ × ۶ = ۳۶',true,22),eq=tag(sv,overview,'۳۶ − ۵ = ۳۱',true,22),notice=tag(sv,overview,'۵ دیوار مشترک',false,18);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));
   var p1=P(1,K.when(cx,1,'خانه اول شش'),1.5),commonP=P(1,K.when(cx,1,'یک دیوار مشترک می‌شود'),.7),addedP=P(1,K.when(cx,1,'پنج چوب دیگر'),2.2);
   var switchToTable=P(1,K.when(cx,1,'جدول به ترتیب شش'),.5);op(demo,1-switchToTable);op(overview,switchToTable);
   first.forEach(function(a,i){paintStick(a,cl(p1*6-i));});
   added.forEach(function(a,i){var v=cl(addedP*5-i);paintStick(a,v);pop(countLabels[i],430+i*48,270,v);});
   paintStick(sharedLine,commonP);pop(one,180,365,p1);pop(common,535,165,commonP);pop(newfive,525,220,addedP);pop(equation,515,350,cl(addedP*5-4));
   homes.forEach(function(a,i){var show=P(1,K.when(cx,1,needles[i]),.9);pop(a,130+i*65,210,show);pop(vals[i],162+i*65,340,show);});
   pop(explain,380,155,switchToTable);pop(multiply,175,430,pr(P,cx,'شش ضربدر شش'));pop(notice,390,430,pr(P,cx,'پنج دیوار مشترک'));pop(eq,590,430,pr(P,cx,'پنج چوب تکراری'));
  };
 }
 function dots(kind){return function(sv,cx){var z=frame(sv,cx),triangle=kind==='triangular',q=tag(sv,z.intro,triangle?'هر بار یک ردیف تازه اضافه می‌شود':'تعداد ردیف‌ها برابر شمارهٔ شکل است',false,23),examples=g(z.body),tenth=g(z.body),groups=[];for(var n=1;n<=5;n++){var group=g(examples),step=19,rows=[];for(var row=0;row<n;row++){var rowGroup=g(group);rows.push(rowGroup);var count=triangle?row+1:n;for(var col=0;col<count;col++){var xx=triangle?(n-row-1)*step/2+col*step:col*step;S(rowGroup,'circle',{cx:xx,cy:row*step,r:8,fill:row===n-1?'#ffd43b':'#d0ebff',stroke:'#1971c2','stroke-width':2});}}groups.push({g:group,rows:rows});}var vals=(triangle?['۱','۳','۶','۱۰','۱۵']:['۱','۴','۹','۱۶','۲۵']).map(function(s){return tag(sv,examples,s,true,19);}),seq=tag(sv,examples,triangle?'۱، ۳، ۶، ۱۰، ۱۵، ۲۱':'۱، ۴، ۹، ۱۶، ۲۵، ۳۶، ۴۹',true),final=tag(sv,z.body,triangle?'۲۱۰ + ۲۱ = ۲۳۱':'۱۰ × ۱۰ = ۱۰۰',true,23);
 var tenthRows=[];tenth.setAttribute('data-grid','tenth-square');
 if(!triangle){for(var r=0;r<10;r++){var rowGroup=g(tenth);rowGroup.setAttribute('data-grid-row',r+1);for(var c=0;c<10;c++)S(rowGroup,'circle',{cx:272+c*24,cy:150+r*24,r:8,fill:r%2?'#d0ebff':'#ffd43b',stroke:'#1971c2','stroke-width':2});tenthRows.push(rowGroup);}}
 var tenthNote=tag(sv,tenth,'۱۰ ردیف، هر ردیف ۱۰ دایره',false,20);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,265,P(0,.15,.8));var gridStage=triangle?0:P(1,K.when(cx,1,'در شکل دهم'),.8),gridRows=triangle?0:P(1,K.when(cx,1,'ده ردیف ده‌تایی داریم'),2.5);op(examples,1-gridStage);op(tenth,gridStage);tenthRows.forEach(function(row,i){op(row,cl(gridRows*10-i));});pop(tenthNote,380,410,gridRows);var build=P(1,K.when(cx,1,triangle?'پس یک، سه، شش':'شکل‌های پنجم'),triangle?5:1.4);groups.forEach(function(v,i){var show=triangle?P(1,K.when(cx,1,['هر شکل با افزودن','ردیف تازه شکل دوم','ردیف تازه شکل سوم','ردیف تازه شکل چهارم','پانزده و بیست و یک'][i]),1.4):(i===0?P(1,K.when(cx,1,'شکل اول یک ردیف'),1.4):i===1?P(1,K.when(cx,1,'شکل دوم دو ردیف'),1.4):i===2?P(1,K.when(cx,1,'شکل سوم سه ردیف'),1.4):i===3?P(1,K.when(cx,1,'شکل چهارم چهار ردیف'),1.4):build);K.at(v.g,95+i*135,205+(5-i-1)*9);v.rows.forEach(function(row,j){op(row,cl(show*v.rows.length-j));});pop(vals[i],115+i*135,350,show);});if(triangle){var count=pr(P,cx,'پانزده و بیست و یک')>.5?6:pr(P,cx,'پس یک، سه، شش')>.5?4:0;seq.set(['۱','۳','۶','۱۰','۱۵','۲۱'].slice(0,count).join('، '));}else{var upto=pr(P,cx,'چهل و نُه دایره')>.5?7:pr(P,cx,'سی و شش')>.5?6:pr(P,cx,'بیست و پنج')>.5?5:pr(P,cx,'شانزده دایره')>.5?4:3;seq.set(['۱','۴','۹','۱۶','۲۵','۳۶','۴۹'].slice(0,upto).join('، '));}pop(seq,380,410,triangle?pr(P,cx,'پس یک، سه، شش'):pr(P,cx,'شکل چهارم چهار ردیف'));pop(final,380,470,pr(P,cx,triangle?'دویست و ده به اضافه':'ده ضربدر ده'));};};}
 function smalltri(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'مثلث‌های هم‌اندازهٔ رو به بالا و وارونه',false,23),groups=[],lab=[];
  for(var n=1;n<=4;n++){
   var a=g(z.body),side=30,h=26,rows=[];
   for(var row=0;row<n;row++){
    var rowGroup=g(a);rows.push(rowGroup);
    for(var j=0;j<2*row+1;j++){
     var left=(n-row-1)*side/2+j*side/2,top=row*h,up=j%2===0,points=up?[[left,top+h],[left+side/2,top],[left+side,top+h]]:[[left,top],[left+side,top],[left+side/2,top+h]];
     S(rowGroup,'polygon',{points:points.map(function(p){return p.join(',');}).join(' '),fill:up?'#d0ebff':'#ffd8a8',stroke:'#1971c2','stroke-width':1.5});
    }
   }
   groups.push({g:a,rows:rows});lab.push(tag(sv,z.body,['۱','۴','۹','۱۶'][n-1],true,22));
  }
  var needles=['در شکل اول یک مثلث','در شکل دوم','در شکل سوم ردیف‌ها','در شکل چهارم ردیف'],last=tag(sv,z.body,'ردیف‌های تازه: ۱، ۳، ۵، ۷',false);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.15,.8));groups.forEach(function(a,i){var v=P(1,K.when(cx,1,needles[i]),1.5);K.at(a.g,110+i*155,200+(3-i)*26);a.rows.forEach(function(row,j){op(row,cl(v*a.rows.length-j));});pop(lab[i],125+i*155,350,v);});pop(last,380,430,pr(P,cx,'ردیف تازه هفت'));
  };
 }
 function tiles(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'الگوی دو ردیف مربع',false,24),groups=[],labels=[],added=[];
  for(var n=1;n<=4;n++){
   var a=g(z.body),sz=28;
   for(var c=0;c<n+1;c++){
    var upper=K.rr(a,c*sz,0,sz,sz,1,n===4&&c===n?'#ffe8a3':'#d0ebff','#1971c2',2);
    if(n===4&&c===n)added.push({el:upper,x:c*sz,y:0,from:-30});
   }
   for(var d=0;d<n;d++){
    var lower=K.rr(a,(d+1)*sz,sz,sz,sz,1,n===4&&d===n-1?'#ffe8a3':'#d3f9d8','#2f9e44',2);
    if(n===4&&d===n-1)added.push({el:lower,x:(d+1)*sz,y:sz,from:30});
   }
   groups.push(a);labels.push(tag(sv,z.body,['۳','۵','۷','۹'][n-1],true,22));
  }
  var arrow=K.flow(sv,z.body,{x1:504,y1:203,x2:548,y2:203,bend:-.35,col:'#e67700',w:3,label:'+۲',lltr:true,ls:16});
  var rule=tag(sv,z.body,'دو برابر شمارهٔ شکل، به اضافهٔ یک',false),ten=tag(sv,z.body,'۲ × ۱۰ + ۱ = ۲۱',true),fifteen=tag(sv,z.body,'(۳۱ − ۱) ÷ ۲ = ۱۵',true);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));
   // شکل چهارم ابتدا هفت خانهٔ شکل سوم را دارد؛ دو خانهٔ تازه
   // همراه توضیح بالا و پایین، جداگانه به جای خود می‌رسند.
   var top=P(1,K.when(cx,1,'هر بار یک مربع'),1.4),bottom=P(1,K.when(cx,1,'یک مربع به ردیف پایین'),1.4);
   var total=pr(P,cx,'شکل چهارم نُه مربع');
   groups.forEach(function(a,i){pop(a,80+i*155,225,1);pop(labels[i],110+i*155,335,i===3?total:1);});
   [top,bottom].forEach(function(v,i){var item=added[i];item.el.setAttribute('y',item.y+item.from*(1-v));op(item.el,v);});
   arrow.set(pr(P,cx,'دو مربع بیشتر داریم'));
   pop(rule,380,390,pr(P,cx,'دو برابر شماره شکل'));pop(ten,235,450,pr(P,cx,'بیست به اضافه یک'));pop(fifteen,520,450,pr(P,cx,'سی را بر دو تقسیم'));
  };
 }

 return {shared:shared,triangular:dots('triangular'),square:dots('square'),smalltri:smalltri,tiles:tiles};
});
