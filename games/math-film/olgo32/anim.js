/* پیش‌نویس الگوها؛ شکل‌ها مطابق درس ساخته می‌شوند و نیاز به بازبینی شنیداری دارند. */
MATHFILM.anims(function(K){
 'use strict';var C=K.C,g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl;
 function frame(sv,cx){var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:1}),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});return{intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};}
 function tag(sv,p,s,ltr,size){return K.chip(sv,p,s,{size:size||19,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
 function pr(P,cx,s){return P(1,K.when(cx,1,s),.9);}
 function shared(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'دیوار مشترک را فقط یک بار بشمار',false,23),homes=[],size=65;
 for(var i=0;i<6;i++){var a=g(z.body);S(a,'path',{d:'M 0 36 L 32 0 L 65 36 M 0 36 L 65 36 L 65 101 L 0 101 Z',fill:'none',stroke:'#c97842','stroke-width':4,'stroke-linejoin':'round'});if(i){S(a,'line',{x1:0,y1:36,x2:0,y2:101,stroke:'#f03e3e','stroke-width':6});}homes.push(a);}
 var vals=['۶','۱۱','۱۶','۲۱','۲۶','۳۱'].map(function(s){return tag(sv,z.body,s,true,19);}),explain=tag(sv,z.body,'خانهٔ اول ۶ چوب؛ هر خانهٔ تازه ۵ چوب',false),eq=tag(sv,z.body,'۳۶ − ۵ = ۳۱',true,23),notice=tag(sv,z.body,'۵ دیوار مشترک، نه ۶ دیوار',false);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));var p=pr(P,cx,'جدول به ترتیب شش'),extend=pr(P,cx,'دو شکل بعدی');homes.forEach(function(a,i){var show=i===0?pr(P,cx,'خانه اول شش'):i===1?pr(P,cx,'خانه دوم را کنار'):i<4?cl(p*4-(i-1)):cl(extend*2-(i-4));pop(a,130+i*65,210,show);pop(vals[i],162+i*65,340,show);});pop(explain,380,155,pr(P,cx,'پنج چوب دیگر'));pop(eq,255,425,pr(P,cx,'پنج چوب تکراری'));pop(notice,520,425,pr(P,cx,'پنج دیوار مشترک'));};}
 function dots(kind){return function(sv,cx){var z=frame(sv,cx),triangle=kind==='triangular',q=tag(sv,z.intro,triangle?'هر بار یک ردیف تازه اضافه می‌شود':'تعداد ردیف‌ها برابر شمارهٔ شکل است',false,23),groups=[];for(var n=1;n<=5;n++){var group=g(z.body),step=19,rows=[];for(var row=0;row<n;row++){var rowGroup=g(group);rows.push(rowGroup);var count=triangle?row+1:n;for(var col=0;col<count;col++){var xx=triangle?(n-row-1)*step/2+col*step:col*step;S(rowGroup,'circle',{cx:xx,cy:row*step,r:8,fill:row===n-1?'#ffd43b':'#d0ebff',stroke:'#1971c2','stroke-width':2});}}groups.push({g:group,rows:rows});}var vals=(triangle?['۱','۳','۶','۱۰','۱۵']:['۱','۴','۹','۱۶','۲۵']).map(function(s){return tag(sv,z.body,s,true,19);}),seq=tag(sv,z.body,triangle?'۱، ۳، ۶، ۱۰، ۱۵، ۲۱':'۱، ۴، ۹، ۱۶، ۲۵، ۳۶، ۴۹',true),final=tag(sv,z.body,triangle?'۲۱۰ + ۲۱ = ۲۳۱':'۱۰ × ۱۰ = ۱۰۰',true,23);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,265,P(0,.15,.8));var build=P(1,K.when(cx,1,triangle?'پس یک، سه، شش':'شکل‌های پنجم'),triangle?5:1.4);groups.forEach(function(v,i){var show=triangle?P(1,K.when(cx,1,['هر شکل با افزودن','ردیف تازه شکل دوم','ردیف تازه شکل سوم','ردیف تازه شکل چهارم','پانزده و بیست و یک'][i]),1.4):(i===0?P(1,K.when(cx,1,'شکل اول یک ردیف'),1.4):i===1?P(1,K.when(cx,1,'شکل دوم دو ردیف'),1.4):i===2?P(1,K.when(cx,1,'شکل سوم سه ردیف'),1.4):i===3?P(1,K.when(cx,1,'شکل چهارم چهار ردیف'),1.4):build);K.at(v.g,95+i*135,205+(5-i-1)*9);v.rows.forEach(function(row,j){op(row,cl(show*v.rows.length-j));});pop(vals[i],115+i*135,350,show);});if(triangle){var count=pr(P,cx,'پانزده و بیست و یک')>.5?6:pr(P,cx,'پس یک، سه، شش')>.5?4:0;seq.set(['۱','۳','۶','۱۰','۱۵','۲۱'].slice(0,count).join('، '));}else{var upto=pr(P,cx,'چهل و نُه دایره')>.5?7:pr(P,cx,'سی و شش')>.5?6:pr(P,cx,'بیست و پنج')>.5?5:pr(P,cx,'شانزده دایره')>.5?4:3;seq.set(['۱','۴','۹','۱۶','۲۵','۳۶','۴۹'].slice(0,upto).join('، '));}pop(seq,380,410,triangle?pr(P,cx,'پس یک، سه، شش'):pr(P,cx,'شکل چهارم چهار ردیف'));pop(final,380,470,pr(P,cx,triangle?'دویست و ده به اضافه':'ده ضربدر ده'));};};}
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
 function tiles(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'الگوی دو ردیف مربع',false,24),groups=[],labels=[];for(var n=1;n<=4;n++){var a=g(z.body),sz=28;for(var c=0;c<n+1;c++)K.rr(a,c*sz,0,sz,sz,1,'#d0ebff','#1971c2',2);for(var d=0;d<n;d++)K.rr(a,(d+1)*sz,sz,sz,sz,1,'#d3f9d8','#2f9e44',2);groups.push(a);labels.push(tag(sv,z.body,['۳','۵','۷','۹'][n-1],true,22));}var rule=tag(sv,z.body,'دو برابر شمارهٔ شکل، به اضافهٔ یک',false),ten=tag(sv,z.body,'۲ × ۱۰ + ۱ = ۲۱',true),six=tag(sv,z.body,'(۳۱ − ۱) ÷ ۲ = ۱۵',true);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));var build=pr(P,cx,'شکل چهارم نُه مربع');groups.forEach(function(a,i){pop(a,80+i*155,225,cl(build*4-i));pop(labels[i],110+i*155,335,cl(build*4-i));});pop(rule,380,390,pr(P,cx,'دو برابر شماره شکل'));pop(ten,235,450,pr(P,cx,'بیست به اضافه یک'));pop(six,520,450,pr(P,cx,'سی را بر دو تقسیم'));};}
 return {shared:shared,triangular:dots('triangular'),square:dots('square'),smalltri:smalltri,tiles:tiles};
});
