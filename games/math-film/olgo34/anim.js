/* پیش‌نویس ادامهٔ الگو و مرور؛ زمان‌بندی باید با صدای واقعی بازبینی شود. */
MATHFILM.anims(function(K){
 'use strict';var C=K.C,g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl;
 function frame(sv,cx){var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:1}),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});return{intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};}
 function tag(sv,p,s,ltr,size){return K.chip(sv,p,s,{size:size||19,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
 function pr(P,cx,s){return P(1,K.when(cx,1,s),.9);}
 function rows(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'شکل چهارم چند مربع دارد؟',false,24),groups=[],labels=[],needle=['شکل اول دو ردیف','شکل دوم دو ردیف','شکل سوم دو ردیف','شکل چهارم دو ردیف'];
 [3,5,7,9].forEach(function(n){var a=g(z.body),sz=12;for(var r=0;r<2;r++)for(var c=0;c<n;c++)K.rr(a,c*sz+(r?sz*2:0),r*sz,sz,sz,1,r?'#d3f9d8':'#d0ebff','#1971c2',1);groups.push(a);labels.push(tag(sv,z.body,{'3':'۶','5':'۱۰','7':'۱۴','9':'۱۸'}[n],true,20));});var result=tag(sv,z.body,'۶، ۱۰، ۱۴، ۱۸',true,23),reason=tag(sv,z.body,'هر بار ۴ مربع بیشتر',false);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,260,P(0,.2,.8));groups.forEach(function(a,i){var p=pr(P,cx,needle[i]);pop(a,95+i*155,240,p);pop(labels[i],115+i*155,315,p);});pop(reason,380,390,pr(P,cx,'چهار مربع بیشتر'));pop(result,380,450,pr(P,cx,'شش، ده، چهارده، هجده'));};}
 function number(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'الگوی عددی و شکلی را کامل کن',false,23),groups=[],labels=[];
 var seq=['۲','۵','۱۰','۱۷','۲۶','۳۷'].map(function(v,i){var a=tag(sv,z.body,v,true,22);a.setAttribute('data-sequence',String(i));return a;}),dif=['+۳','+۵','+۷','+۹','+۱۱'].map(function(v,i){var a=tag(sv,z.body,v,true,19);a.setAttribute('data-difference',String(i));return a;});
 var diffNeedles=['سه تا،','پنج تا،','هفت تا','نُه و یازده‌اند','نُه و یازده‌اند'];
 for(var n=1;n<=4;n++){var a=g(z.body),sq=[],size=19,coords=[];for(var r=0;r<n+1;r++)for(var c=1;c<n;c++)coords.push([c,r]);coords.push([n,0],[0,n]);for(var j=0;j<coords.length;j++){var e=K.rr(a,0,0,size,size,1,j===coords.length-1?'#ffd8a8':'#d0ebff','#1971c2',1.6);sq.push({el:e,from:coords[j],to:[j%n,Math.floor(j/n)]});}groups.push({g:a,squares:sq,n:n});labels.push(tag(sv,z.body,['۲','۵','۱۰','۱۷'][n-1],true,19));}
 var hint=tag(sv,z.body,'با جابه‌جایی: مربع شمارهٔ شکل و یک خانهٔ اضافه',false,18),rule=tag(sv,z.body,'۴ × ۴ + ۱ = ۱۷',true,22);
 return function(t,P,x){z.draw(t,P,x);pop(q,380,265,P(0,.15,.8));seq.forEach(function(e,i){pop(e,90+i*115,145,i<4?1:pr(P,cx,i===4?'می‌شود بیست و شش':'می‌شود سی و هفت'));});dif.forEach(function(e,i){pop(e,147+i*115,200,pr(P,cx,diffNeedles[i]));});var p=pr(P,cx,'حالا به شکل‌ها برگردیم'),reform=pr(P,cx,'هر شکل یک مربع بیشتر'),restore=pr(P,cx,'دقت کن پس از دیدن روش شمارش'),mix=reform*(1-restore);groups.forEach(function(o,i){pop(o.g,85+i*175,255,cl(p*4-i));o.squares.forEach(function(v){v.el.setAttribute('x',((v.from[0]*(1-mix)+v.to[0]*mix)*19).toFixed(1));v.el.setAttribute('y',((v.from[1]*(1-mix)+v.to[1]*mix)*19).toFixed(1));});pop(labels[i],115+i*175,385,cl(p*4-i));});hint.set(restore>.5?'شکل چهارم را با چیدمان اصلی رسم کن':'با جابه‌جایی: مربع شمارهٔ شکل و یک خانهٔ اضافه');pop(hint,380,435,reform);pop(rule,380,485,pr(P,cx,'چهار ضربدر چهار'));};}
 function hex(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'ردیف چهارم را روی شبکه بساز',false,23),groups=[],nums=['۱','۳','۶','۱۰'],needles=['شکل اول یک خانه','برای شکل دوم','برای شکل سوم','پس در شکل چهارم'];
  for(var n=1;n<=4;n++){
   var a=g(z.body),rad=15,w=Math.sqrt(3)*rad,rows=[];
   for(var row=0;row<n;row++){
    var rowGroup=g(a);rows.push(rowGroup);
    for(var c=0;c<=row;c++){
     var cx0=(n-row-1)*w/2+c*w,cy=row*rad*1.5,pts=[];for(var k=0;k<6;k++){var ang=(60*k-30)*Math.PI/180;pts.push((cx0+rad*Math.cos(ang)).toFixed(2)+','+(cy+rad*Math.sin(ang)).toFixed(2));}
     S(rowGroup,'polygon',{points:pts.join(' '),fill:row===n-1?'#ffd8a8':'#d0ebff',stroke:'#1971c2','stroke-width':2});
    }
   }
   groups.push({g:a,rows:rows});
  }
  var labels=nums.map(function(v){return tag(sv,z.body,v,true,22);}),last=tag(sv,z.body,'۱ + ۲ + ۳ + ۴ = ۱۰',true,23);
  return function(t,P,x){z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));groups.forEach(function(a,i){var p=P(1,K.when(cx,1,needles[i]),1.5);K.at(a.g,110+i*145,205+(3-i)*24);a.rows.forEach(function(row,j){op(row,cl(p*a.rows.length-j));});pop(labels[i],130+i*145,350,p);});pop(last,380,435,pr(P,cx,'شش و چهار می‌شود ده'));};
 }
 function place(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'ضرب در ۱۰۰ و تقسیم ۶۰۰۰۰ بر ۲۰',false,22),placeView=g(z.body),divideView=g(z.body);
  var cols=['ده‌هزار','هزار','صد','ده','یک'],xs=[150,260,370,480,590];
  cols.forEach(function(a,i){K.rr(placeView,xs[i]-45,175,90,170,12,'#f1f8ff','#a5d8ff',2);T(placeView,xs[i],205,a,{size:14,fill:C.ink});});
  var digits=['۳','۲','۴'].map(function(a){return T(placeView,0,260,a,{size:35,ltr:true,fill:'#c2255c'});}),zeros=['۰','۰'].map(function(a){return T(placeView,0,260,a,{size:35,ltr:true,fill:'#868e96'});});
  var result=tag(sv,placeView,'۳۲۴ × ۱۰۰ = ۳۲۴۰۰',true,22);
  var original=tag(sv,divideView,'۶۰۰۰۰ ÷ ۲۰',true,29),left=tag(sv,divideView,'۶۰۰۰۰ ÷ ۱۰ = ۶۰۰۰',true,22),right=tag(sv,divideView,'۲۰ ÷ ۱۰ = ۲',true,22),same=tag(sv,divideView,'خارج قسمت تغییر نمی‌کند',false,20),reduced=tag(sv,divideView,'۶۰۰۰ ÷ ۲ = ۳۰۰۰',true,25),answer=tag(sv,divideView,'۶۰۰۰۰ ÷ ۲۰ = ۳۰۰۰',true,24);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));
   var div=pr(P,cx,'برای تقسیم شصت هزار'),both=pr(P,cx,'هر دو را بر ده'),unchanged=pr(P,cx,'خارج قسمت عوض نمی‌شود');
   op(placeView,1-div);op(divideView,div);
   var show=pr(P,cx,'در عدد سیصد و بیست و چهار'),move=pr(P,cx,'عدد سی و دو هزار و چهارصد');
   digits.forEach(function(e,i){var start=xs[i+2],end=xs[i];e.setAttribute('x',start+(end-start)*move);op(e,show);});
   zeros.forEach(function(e,i){e.setAttribute('x',xs[i+3]);op(e,move);});pop(result,380,390,move);
   pop(original,380,160,div);pop(left,220,245,both);pop(right,530,245,both);pop(same,380,315,unchanged);
   pop(reduced,380,385,pr(P,cx,'شش هزار تقسیم بر دو'));pop(answer,380,455,pr(P,cx,'پس شصت هزار تقسیم'));
  };
 }

 function arithmetic(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'تفریق میلیارد و جمع ساعت و دقیقه',false,23),bill=g(z.body),clock=g(z.body);
  var eq=tag(sv,bill,'۱ میلیارد = ۱۰۰۰ میلیون',false,21),parts=[];
  for(var i=0;i<4;i++){var block=g(bill);K.rr(block,-63,-30,126,60,8,'#74c0fc','#fff',2);T(block,0,0,'۲۵۰',{size:22,ltr:true,fill:C.ink});parts.push(block);}
  var subtract=tag(sv,bill,'۱۰۰۰ − ۲۵۰ = ۷۵۰',true,23),bresult=tag(sv,bill,'۷۵۰ میلیون باقی می‌ماند',false,20),explain=tag(sv,bill,'هر قسمت: ۲۵۰ میلیون',false,18);
  var heads=['ساعت','دقیقه'],xs=[260,500];heads.forEach(function(v,i){K.rr(clock,xs[i]-90,145,180,245,16,i?'#e7f5ff':'#ebfbee','#c3e6cb',2);T(clock,xs[i],175,v,{size:21,fill:C.teal});T(clock,xs[i],230,i?'۴۰':'۴',{size:28,ltr:true,fill:C.ink});T(clock,xs[i],285,i?'۵۰':'۲',{size:28,ltr:true,fill:C.ink});});
  T(clock,130,285,'+',{size:32,ltr:true,fill:'#c2255c'});S(clock,'line',{x1:170,y1:320,x2:590,y2:320,stroke:'#365c54','stroke-width':3});
  var hr=T(clock,260,350,'۷',{size:29,ltr:true,fill:'#087f5b'}),minute=T(clock,500,350,'۳۰',{size:29,ltr:true,fill:'#087f5b'});
  var sum=tag(sv,clock,'۴۰ + ۵۰ = ۹۰',true,21),convert=tag(sv,clock,'۹۰ دقیقه: ۱ ساعت و ۳۰ دقیقه',false,19),result=tag(sv,clock,'پاسخ: ۷ ساعت و ۳۰ دقیقه',false,21),carry=K.chip(sv,clock,'۱+',{size:17,ltr:true,bg:'#ffe8cc',fill:'#d9480f',stroke:'none'});
  var flow=K.flow(sv,clock,{x1:500,y1:140,x2:260,y2:140,bend:.24,col:'#e67700'}),fly=K.fly(sv,clock,'۱ ساعت',{size:15,bg:'#fff3bf'});
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,265,P(0,.2,.8));var switchTime=P(1,K.when(cx,1,'در جمع زمان'),.7);op(bill,1-switchTime);op(clock,switchTime);
   var intro=pr(P,cx,'یک میلیارد برابر هزار میلیون'),sub=P(1,K.when(cx,1,'هزار میلیون منهای دویست و پنجاه'),1.6);
   pop(eq,380,170,intro);pop(explain,380,220,intro);parts.forEach(function(v,i){pop(v,185+i*130,300,cl(intro*4-i));if(i===3)op(v,1-sub*.8);});pop(subtract,380,385,sub);pop(bresult,380,445,sub);
   var add=pr(P,cx,'چهل دقیقه به اضافه پنجاه'),move=P(1,K.when(cx,1,'شصت دقیقه از آن'),2),hours=pr(P,cx,'چهار ساعت به اضافه دو ساعت');
   pop(sum,380,425,add);op(sum,add*(1-move));pop(convert,380,425,move);op(convert,move*(1-hours));flow.set(move);fly.set(move,500,140,260,140,35);pop(carry,310,210,cl(move*2-1));op(minute,move);op(hr,hours);pop(result,380,475,pr(P,cx,'پس جمع'));
  };
 }
 return {rows:rows,number:number,hex:hex,place:place,arithmetic:arithmetic};
});
