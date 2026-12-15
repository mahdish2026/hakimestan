/* پیش‌نمایش آموزشی محدود؛ لنگر واژه‌ها تخمینی‌اند و به بازبینی صوتی نیاز دارند. */
MATHFILM.anims(function(K){
 'use strict';
 var S=K.S,T=K.T,g=K.g,op=K.op,pop=K.pop,C=K.C,cl=K.cl;
 function title(sv,cx){var bd=K.board(sv),cap=K.chip(sv,sv,cx.scene.name,{size:23,bg:C.teal,fill:'#fff',stroke:'none'});return function(P,x){bd.set(x.clk);pop(cap,380,58,P(0,0,.6));};}
 function tag(sv,par,text,opts){opts=opts||{};return K.chip(sv,par,text,{size:opts.size||21,ltr:!!opts.ltr,bg:opts.bg||'#e7f5ff',fill:C.ink,stroke:'none'});}
 function cue(P,cx,k,needle,d){return P(k,K.when(cx,k,needle),d||.8);}
 function axis(sv,cx){
  var frame=title(sv,cx),layer=g(sv);S(layer,'line',{x1:76,y1:235,x2:690,y2:235,stroke:'#1971c2','stroke-width':5,'stroke-linecap':'round'});
  var start=85,step=55,tick=[];for(var i=0;i<=11;i++){
   var x=start+i*step;S(layer,'line',{x1:x,y1:i%3===0?219:226,x2:x,y2:i%3===0?251:244,stroke:'#1971c2','stroke-width':i%3===0?4:2});
   if(i%3===0)T(layer,x,270,String(i/3),{size:23,ltr:true,fill:C.ink});
  }
  var q=tag(sv,layer,'هر فاصلهٔ واحد: سه قسمت مساوی',{size:21}),pin=g(layer);pin.setAttribute('data-fraction-pointer','');
  S(pin,'circle',{r:12,fill:'#f76707',stroke:'#fff','stroke-width':3});
  var ring=S(layer,'circle',{cx:0,cy:235,r:18,fill:'none',stroke:'#f76707','stroke-width':3});
  var half=tag(sv,layer,'۱ + ۱/۳ = ۴/۳',{ltr:true,bg:'#d0ebff',size:22}),one=tag(sv,layer,'۱ + ۲/۳ = ۵/۳',{ltr:true,bg:'#d3f9d8',size:22}),two=tag(sv,layer,'۲ + ۱/۳ = ۷/۳',{ltr:true,bg:'#fff3bf',size:22}),three=tag(sv,layer,'۲ + ۲/۳ = ۸/۳',{ltr:true,bg:'#e5dbff',size:22});
  var check=tag(sv,layer,'۳/۳ = ۱',{ltr:true,bg:'#e7f5ff',size:20}),check2=tag(sv,layer,'۶/۳ = ۲',{ltr:true,bg:'#e7f5ff',size:20});
  return function(t,P,x){frame(P,x);pop(q,380,145,P(0,.28,.8));
   var a=cue(P,cx,1,'دو قدم یک‌سومی'),b=cue(P,cx,1,'برای دو و یک سوم'),c=cue(P,cx,1,'برای دو و دو سوم هم');
   var position=c>0?6+2*c:b>0?6+b:3+2*a;K.at(pin,start+step*position,235);op(pin,P(1,0,.5));ring.setAttribute('cx',start+step*position);op(ring,P(1,0,.5));
   pop(check,270,325,cue(P,cx,1,'سه سوم برابر یک واحده'));pop(check2,490,325,cue(P,cx,1,'شش سوم برابر دو واحده'));
   pop(half,245,385,cue(P,cx,1,'یک و یک سوم چهار سومه'));pop(one,515,385,cue(P,cx,1,'یک و دو سوم پنج سومه'));
   pop(two,245,450,cue(P,cx,1,'دو و یک سوم هفت سومه'));pop(three,515,450,cue(P,cx,1,'دو و دو سوم هشت سومه'));
  };
 }
 function strips(sv,cx){
  var frame=title(sv,cx),layer=g(sv),items=[];
  function example(x,y,filled,label,max){var a=g(layer);var units=Math.ceil(max/3);for(var i=0;i<units*3;i++){var unit=Math.floor(i/3),cell=i%3;K.rr(a,unit*96+cell*30,0,29,42,2,i<filled?'#ffd43b':'#fff','#e64980',2);}var txt=T(a,units*48,68,label,{size:20,ltr:true,fill:C.ink});items.push({el:a,x:x,y:y,txt:txt});}
  example(105,155,1,'۱/۳',3);example(300,155,2,'۲/۳',3);example(495,155,3,'۳/۳ = ۱',3);example(165,330,4,'۱ + ۱/۳ = ۴/۳',6);example(430,330,5,'۱ + ۲/۳ = ۵/۳',6);
  var why=tag(sv,layer,'هر قسمت یک سومِ یک نوار است',{size:19});
  return function(t,P,x){frame(P,x);var p=[cue(P,cx,0,'در شکل اول یک قسمت'),cue(P,cx,0,'در دومی دو قسمت'),cue(P,cx,0,'در سومی هر سه قسمت'),cue(P,cx,1,'چهار سوم'),cue(P,cx,1,'پنج سوم')];
   items.forEach(function(a,i){K.at(a.el,a.x,a.y);op(a.el,p[i]);});pop(why,380,480,cue(P,cx,1,'مخرج سه تغییر نمی‌کنه'));
  };
 }
 function convert(sv,cx){
  var frame=title(sv,cx),first=g(sv),second=g(sv),boxes=[];
  for(var j=0;j<5;j++){var block=g(first);for(var z=0;z<3;z++)K.rr(block,z*27,0,26,37,2,'#ffd43b','#e67700',1.5);K.at(block,65+j*105,177);boxes.push(block);}
  var extra=g(first);for(var k=0;k<3;k++)K.rr(extra,k*27,0,26,37,2,k<2?'#ffd43b':'#fff','#e67700',1.5);K.at(extra,592,177);
  var a=tag(sv,first,'۵ × ۳ = ۱۵',{ltr:true,bg:'#fff3bf',size:24}),b=tag(sv,first,'۱۵ + ۲ = ۱۷',{ltr:true,bg:'#d3f9d8',size:24}),c=tag(sv,first,'۵ + ۲/۳ = ۱۷/۳',{ltr:true,bg:'#e5dbff',size:24}),verify=tag(sv,first,'هفده‌سوم برابر پنج دستهٔ سه‌تایی و دو سوم',{size:18});
  var blocks=[];for(var u=0;u<3;u++){var unit=g(second);for(var z2=0;z2<4;z2++)K.rr(unit,z2*24,0,23,38,2,(u<2||z2<3)?'#74c0fc':'#fff','#1971c2',1.5);K.at(unit,150+u*160,185);blocks.push(unit);}
  var d=tag(sv,second,'۲ × ۴ = ۸',{ltr:true,bg:'#fff3bf',size:24}),e=tag(sv,second,'۸ + ۳ = ۱۱',{ltr:true,bg:'#d3f9d8',size:24}),f=tag(sv,second,'۲ + ۳/۴ = ۱۱/۴',{ltr:true,bg:'#e5dbff',size:24});
  return function(t,P,x){frame(P,x);var switcher=P(2,0,.6);op(first,1-switcher);op(second,switcher);
   var units=cue(P,cx,1,'پنج واحد یعنی پنج دسته'),pieces=cue(P,cx,1,'دو سوم دیگر');boxes.forEach(function(v,i){op(v,cl(units*5-i));});op(extra,pieces);
   pop(a,155,290,cue(P,cx,1,'پنج ضربدر سه'));pop(b,380,290,cue(P,cx,1,'پانزده به علاوه دو'));pop(c,605,290,cue(P,cx,1,'برابر هفده سوم'));pop(verify,380,410,cue(P,cx,1,'برای بررسی'));
   blocks.forEach(function(v,i){op(v,cl(P(2,.02,.7)*3-i));});pop(d,155,315,cue(P,cx,2,'دو واحد می‌شود هشت'));pop(e,380,315,cue(P,cx,2,'هشت به علاوه سه'));pop(f,605,315,cue(P,cx,2,'برابر یازده چهارم'));
  };
 }
 function class1(sv,cx){
  var frame=title(sv,cx),layer=g(sv),rows=[],hints=[
   ['۸ × ۴ = ۳۲','۳۲ + ۱ = ۳۳','۸ + ۱/۴ = ۳۳/۴','هشت ضربدر چهار','به علاوه یک می‌شود سی و سه','سی و سه چهارم',8,4,1],
   ['۶ × ۵ = ۳۰','۳۰ + ۳ = ۳۳','۶ + ۳/۵ = ۳۳/۵','شش ضربدر پنج','به علاوه سه، سی و سه پنجم','سی و سه پنجم',6,5,3],
   ['۱ × ۴ = ۴','۴ + ۱ = ۵','۱ + ۱/۴ = ۵/۴','یک و یک چهارم','چهار به علاوه یک','پنج چهارم',1,4,1],
   ['۲ × ۹ = ۱۸','۱۸ + ۲ = ۲۰','۲ + ۲/۹ = ۲۰/۹','دو و دو نهم','هجده به علاوه دو','بیست نهم',2,9,2],
   ['۵ × ۲ = ۱۰','۱۰ + ۱ = ۱۱','۵ + ۱/۲ = ۱۱/۲','پنج و یک دوم','ده به علاوه یک','یازده دوم',5,2,1]
  ];
  hints.forEach(function(r,i){
   var row=g(layer);row.setAttribute('data-class1-row',String(i));
   var left=tag(sv,row,r[0],{ltr:true,bg:'#fff3bf',size:24}),mid=tag(sv,row,r[1],{ltr:true,bg:'#d3f9d8',size:24}),right=tag(sv,row,r[2],{ltr:true,bg:'#e7f5ff',size:24});
   K.at(left,140,410);K.at(mid,380,410);K.at(right,625,410);[left,mid,right].forEach(function(el,j){el.setAttribute('data-class1-step',String(j));});
   var blocks=[];for(var u=0;u<=r[6];u++){var unit=g(row);unit.setAttribute('data-fraction-unit',String(u));for(var c=0;c<r[7];c++)K.rr(unit,c*(56/r[7]),0,56/r[7]-.6,52,1,u<r[6]||c<r[8]?'#ffd43b':'#fff','#d97706',1.2);K.at(unit,45+u*74,210);blocks.push(unit);}
   var label=tag(sv,row,'هر واحد به '+K.fa(r[7])+' قسمت مساوی تقسیم شده',{size:21});K.at(label,380,320);
   rows.push({g:row,steps:[left,mid,right],blocks:blocks,label:label});
  });
  var q=tag(sv,layer,'هر واحد چند قسمت دارد؟',{size:21});
  return function(t,P,x){frame(P,x);pop(q,380,110,P(0,.25,.8));var stages=hints.map(function(r){return cue(P,cx,1,r[3]);}),active=-1;stages.forEach(function(v,i){if(v>0)active=i;});
   rows.forEach(function(row,i){op(row.g,i===active?1:0);row.steps.forEach(function(e,j){op(e,cue(P,cx,1,hints[i][3+j]));});var p=stages[i];row.blocks.forEach(function(b,j){op(b,j<hints[i][6]?cl(p*hints[i][6]-j):cue(P,cx,1,hints[i][4]));});op(row.label,p);});
  };
 }
 function class2(sv,cx){
  var frame=title(sv,cx),layer=g(sv),x=[85,230,375,520,665];
  var top=['۱ + ۳/۵','۳ + ۱/۳','۲ + ۲/۵','۳ + ۱/۵','۲ + ۲/۳'];
  var bottom=['۸/۳','۱۲/۵','۱۰/۳','۸/۵','۱۶/۵'],dest=[3,2,1,4,0],needles=['یک و سه پنجم','سه و یک سوم','دو و دو پنجم','سه و یک پنجم','دو و دو سوم را هم دیدیم'];
  var topTags=[],bottomTags=[],lines=[],dots=[];top.forEach(function(a,i){topTags.push(tag(sv,layer,a,{ltr:true,bg:'#e7f5ff',size:17}));bottomTags.push(tag(sv,layer,bottom[i],{ltr:true,bg:'#fff3bf',size:19}));var line=S(layer,'line',{x1:x[i],y1:185,x2:x[i],y2:185,stroke:['#1971c2','#e67700','#2b8a3e','#9c36b5','#c2255c'][i],'stroke-width':4,'stroke-linecap':'round'});line.setAttribute('data-match-line',String(i));lines.push(line);dots.push(S(layer,'circle',{r:6,fill:['#1971c2','#e67700','#2b8a3e','#9c36b5','#c2255c'][i]}));});
  var hint=tag(sv,layer,'هر خط فقط کسرهای هم‌ارزش را وصل می‌کند',{size:18});
  return function(t,P,x0){frame(P,x0);topTags.forEach(function(a,i){pop(a,x[i],150,P(0,.15,.8));pop(bottomTags[i],x[i],420,P(0,.15,.8));});lines.forEach(function(l,i){var a=Math.max(cue(P,cx,1,needles[i],1.6),i===4?cue(P,cx,0,'برابر هشت سوم',1.6):0),end=x[dest[i]],px=x[i]+(end-x[i])*a,py=185+205*a;l.setAttribute('x2',px);l.setAttribute('y2',py);op(l,a);dots[i].setAttribute('cx',px);dots[i].setAttribute('cy',py);op(dots[i],a);});pop(hint,380,480,cue(P,cx,1,'برای وارسی'));};
 }
 function connect(sv,cx){
  var frame=title(sv,cx),layer=g(sv),intro=g(layer),panel=g(layer);
  var examples=['۵/۴ > ۱','۷/۵ > ۱','۳/۲ > ۱','۶/۵ > ۱','۸/۷ > ۱','۴/۳ > ۱'], exNeedles=['کادر اول','کادر دوم','کادر سوم','کادر چهارم','کادر پنجم','کادر آخر'];
  var ex=examples.map(function(v,i){var card=tag(sv,intro,v,{ltr:true,bg:'#fff3bf',size:23});card.setAttribute('data-p42-example',String(i));return card;}),why=tag(sv,intro,'این‌ها فقط نمونه‌اند؛ مخرج صفر نیست',{size:20});
  var figures=[],labels=[],needles=['در پنج ضلعی‌ها','محور اول بعد از سه','محور بعدی دو و یک دوم','در مثلث‌ها'],eq=['۲ + ۲/۵ = ۱۲/۵','۳ + ۱/۵ = ۱۶/۵','۲ + ۱/۲ = ۵/۲','۲ + ۳/۴ = ۱۱/۴'];
  function poly(cx0,cy0,r,n,angle){var a=[];for(var i=0;i<n;i++){var theta=angle+i*2*Math.PI/n;a.push([cx0+r*Math.cos(theta),cy0+r*Math.sin(theta)]);}return a;}
  function pts(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ');}
  var pent=g(panel);for(var pi=0;pi<3;pi++){var vertices=poly(210+pi*160,225,60,5,-Math.PI/2),center=[210+pi*160,225];for(var side=0;side<5;side++)S(pent,'polygon',{points:pts([center,vertices[side],vertices[(side+1)%5]]),fill:pi<2||side<2?'#ffd43b':'#fff',stroke:'#d6336c','stroke-width':2});}figures.push(pent);
  function axisLine(max,den,ticks,target){var a=g(panel),x0=110,width=540,y=225;S(a,'line',{x1:x0,y1:y,x2:x0+width,y2:y,stroke:'#1971c2','stroke-width':4});for(var j=0;j<=max*den;j++){var xx=x0+j*width/(max*den);S(a,'line',{x1:xx,y1:y-(j%den===0?12:6),x2:xx,y2:y+(j%den===0?12:6),stroke:'#1971c2','stroke-width':2});if(j%den===0)T(a,xx,y+34,String(j/den),{size:17,ltr:true});}S(a,'circle',{cx:x0+target*width/max,cy:y,r:10,fill:'#f76707',stroke:'#fff','stroke-width':3});return a;}
  figures.push(axisLine(4,5,0,3.2));figures.push(axisLine(3,2,0,2.5));
  var tri=g(panel);for(var ti=0;ti<3;ti++){var bx=160+ti*165,by=290,top=[bx,145],l=[bx-70,by],r=[bx+70,by],lm=[bx-35,217.5],rm=[bx+35,217.5],bm=[bx,by],parts=[[top,lm,rm],[lm,l,bm],[rm,bm,r],[lm,bm,rm]];parts.forEach(function(p,i){S(tri,'polygon',{points:pts(p),fill:ti<2||i<3?'#d0bfff':'#fff',stroke:'#7048e8','stroke-width':2});});}figures.push(tri);
  eq.forEach(function(v){labels.push(tag(sv,panel,v,{ltr:true,bg:'#d3f9d8',size:23}));});
  return function(t,P,x){frame(P,x);var starts=needles.map(function(n){return cue(P,cx,1,n,1);});var p=starts[0],active=0;for(var i=1;i<starts.length;i++)if(starts[i]>0)active=i;op(intro,1-p);op(panel,p);ex.forEach(function(card,i){pop(card,590-(i%3)*210,165+Math.floor(i/3)*90,cue(P,cx,1,exNeedles[i]));});pop(why,380,390,cue(P,cx,1,'پاسخ‌ها یکتا نیستند'));figures.forEach(function(f,i){op(f,i===active?starts[i]:0);pop(labels[i],380,385,i===active?starts[i]:0);});};
 }
 function bread(sv,cx){
  var frame=title(sv,cx),layer=g(sv),groups=[];
  function wedge(cx0,cy0,start){var a=start*Math.PI/2-Math.PI/2,b=a+Math.PI/2;return 'M '+cx0+' '+cy0+' L '+(cx0+58*Math.cos(a))+' '+(cy0+58*Math.sin(a))+' A 58 58 0 0 1 '+(cx0+58*Math.cos(b))+' '+(cy0+58*Math.sin(b))+' Z';}
  [210,380,550].forEach(function(x,i){var a=g(layer);for(var j=0;j<4;j++)S(a,'path',{d:wedge(x,230,j),fill:i===2&&j>0?'#fff':'#ffd8a8',stroke:'#d9480f','stroke-width':3});groups.push(a);});
  var ax=g(layer),axX=80,axW=600,axY=130;S(ax,'line',{x1:axX,y1:axY,x2:axX+axW,y2:axY,stroke:'#1971c2','stroke-width':3});for(var k=0;k<=12;k++){var xx=axX+axW*k/12;S(ax,'line',{x1:xx,y1:axY-6,x2:xx,y2:axY+6,stroke:'#1971c2','stroke-width':2});if(k%4===0)T(ax,xx,axY+18,String(k/4),{size:14,ltr:true});}var marker=S(ax,'circle',{cx:axX,cy:axY,r:7,fill:'#f76707'});
  var n1=tag(sv,layer,'هر ۴ قسمت، ۱ نان کامل',{size:18}),n2=tag(sv,layer,'هر ۴ قسمت، ۱ نان کامل',{size:18}),n3=tag(sv,layer,'یک قسمت باقی‌مانده یعنی یک‌چهارم نان',{size:18}),res=tag(sv,layer,'۹/۴ = ۲ + ۱/۴',{ltr:true,bg:'#d3f9d8',size:24}),div=tag(sv,layer,'خارج‌قسمت: ۲',{bg:'#e7f5ff',size:19}),rem=tag(sv,layer,'باقی‌مانده: ۱',{bg:'#e7f5ff',size:19}),check=tag(sv,layer,'۲ × ۴ + ۱ = ۹',{ltr:true,bg:'#fff3bf',size:21});
  return function(t,P,x){frame(P,x);op(ax,cue(P,cx,1,'روی محور هم'));marker.setAttribute('cx',axX+axW*9/12*cue(P,cx,1,'گام نهم',1.8));groups.forEach(function(v,i){op(v,i===0?cue(P,cx,1,'چهار قسمت اول'):i===1?cue(P,cx,1,'چهار قسمت بعد'):cue(P,cx,1,'یک قسمت باقی می‌ماند'));});pop(n1,210,315,cue(P,cx,1,'چهار قسمت اول'));pop(n2,380,315,cue(P,cx,1,'چهار قسمت بعد'));pop(n3,550,315,cue(P,cx,1,'یک قسمت باقی می‌ماند'));pop(res,380,375,cue(P,cx,1,'پس نه چهارم نان'));pop(div,130,440,cue(P,cx,1,'نه تقسیم بر چهار'));pop(rem,355,440,cue(P,cx,1,'یک باقی می‌ماند'));pop(check,590,440,cue(P,cx,1,'برای وارسی'));};
 }
 function divide(sv,cx){
  var frame=title(sv,cx),layer=g(sv),eq=['۹/۷ = ۱ + ۲/۷','۱۰/۸ = ۱ + ۲/۸','۱۱/۳ = ۳ + ۲/۳','۴۷/۸ = ۵ + ۷/۸','۱۸/۷ = ۲ + ۴/۷','۱۵/۴ = ۳ + ۳/۴'],needles=['نُه تقسیم بر هفت','ده هشتم','یازده سوم','چهل و هفت تقسیم بر هشت','هجده تقسیم بر هفت','پانزده تقسیم بر چهار'];
  var rows=eq.map(function(a){return tag(sv,layer,a,{ltr:true,bg:'#e7f5ff',size:24});}),remainders=[2,2,2,7,4,3],denoms=[7,8,3,8,7,4],bars=denoms.map(function(d,i){var bar=g(layer),w=14;for(var j=0;j<d;j++)K.rr(bar,(j-(d-1)/2)*w-6,0,12,11,1,j<remainders[i]?'#ff922b':'#fff','#1971c2',1);return bar;}),hint=tag(sv,layer,'باقی‌مانده باید از مخرج کوچک‌تر باشد',{size:20}),check=tag(sv,layer,'۳ × ۴ + ۳ = ۱۵',{ltr:true,bg:'#d3f9d8',size:22});
  return function(t,P,x){frame(P,x);rows.forEach(function(a,i){var prog=cue(P,cx,1,needles[i]),xx=i%2?525:235,yy=160+Math.floor(i/2)*90;pop(a,xx,yy,prog);K.at(bars[i],xx,yy+25);op(bars[i],prog);});pop(check,380,425,cue(P,cx,1,'برای بررسی آخرین نمونه'));pop(hint,380,480,cue(P,cx,1,'باقی‌مانده باید'));};
 }
 function compare(sv,cx){
  var frame=title(sv,cx),layer=g(sv),units=[];
  // Follow the book: the larger collection is on the left, the smaller on the right.
  [3,2].forEach(function(whole,row){
   var group=g(layer);group.setAttribute('data-compare-row',String(row));
   for(var u=0;u<=whole;u++){
    var unit=g(group);unit.setAttribute('data-compare-unit',String(u));
    for(var cell=0;cell<4;cell++)K.rr(unit,cell*25,0,25,32,0,u<whole||cell<2?'#d0bfff':'#fff','#7048a4',2);
    K.at(unit,55+u*112,row===0?165:275);
   }
   units.push(group);
  });
  var outlines=[];[[55,165,324],[391,165,100],[55,275,212],[279,275,100]].forEach(function(a,i){var box=K.rr(layer,a[0]-4,a[1]-4,a[2]+8,40,5,'none','#e67700',4);box.setAttribute('data-compare-highlight',String(i));outlines.push(box);});
  var labels=[tag(sv,layer,'۳ × ۴ = ۱۲  (۱۲/۴)',{ltr:true,bg:'#fff3bf',size:20}),tag(sv,layer,'۱۲ + ۲ = ۱۴  (۱۴/۴)',{ltr:true,bg:'#d3f9d8',size:20}),tag(sv,layer,'۲ × ۴ = ۸  (۸/۴)',{ltr:true,bg:'#fff3bf',size:20}),tag(sv,layer,'۸ + ۲ = ۱۰  (۱۰/۴)',{ltr:true,bg:'#d3f9d8',size:20}),tag(sv,layer,'۱۴/۴ > ۱۰/۴',{ltr:true,bg:'#e7f5ff',size:25}),tag(sv,layer,'دو چهارم مشترک است؛ سه واحد از دو واحد بزرگ‌تر است',{size:17})];
  labels.forEach(function(el,i){el.setAttribute('data-compare-step',String(i));});
  var needles=['پس سه واحد می‌شه دوازده چهارم','به چهارده چهارم می‌رسیم','دو واحد کامل هشت چهارمه','می‌شه ده چهارم','چهارده چهارم از ده چهارم بزرگ‌تره','راه دیگر هم اینه'];
  return function(t,P,x){frame(P,x);op(units[0],cue(P,cx,0,'در شکل اول سه مستطیل'));op(units[1],cue(P,cx,0,'در شکل دوم دو مستطیل'));
   [needles[0],needles[1],needles[2],needles[3]].forEach(function(n,i){var on=cue(P,cx,1,n);var off=i<3?cue(P,cx,1,needles[i+1]):cue(P,cx,1,needles[4]);op(outlines[i],Math.max(0,on-off));});
   [[165,220],[470,220],[165,330],[470,330],[380,406],[380,468]].forEach(function(pos,i){pop(labels[i],pos[0],pos[1],cue(P,cx,1,needles[i]));});
  };
 }
 function mixed(par,w,n,d,o){
  o=o||{};var fs=o.size||22,c=g(par),col=o.fill||C.ink;
  var fr=K.frac(c,n,d,{size:fs,fill:o.fracFill||col});
  if(o.numFill)fr.num.setAttribute('fill',o.numFill);
  if(o.denFill)fr.den.setAttribute('fill',o.denFill);
  var fw=fr.__w,ww=String(w).length*fs*.78+4,tot=ww+6+fw;
  T(c,-tot/2+ww/2,fs*.08,String(w),{size:Math.round(fs*1.25),ltr:true,w:900,fill:o.wholeFill||col});
  K.at(fr,tot/2-fw/2,0);c.__w=tot;return c;
 }
 function ex1Axis(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var x0=60,step=42,ay=286,xEnd=x0+15*step;
  S(layer,'line',{x1:x0-6,y1:ay,x2:xEnd+22,y2:ay,stroke:'#1971c2','stroke-width':4,'stroke-linecap':'round'});
  S(layer,'path',{d:'M'+(xEnd+16)+' '+(ay-7)+' L'+(xEnd+28)+' '+ay+' L'+(xEnd+16)+' '+(ay+7)+' Z',fill:'#1971c2'});
  for(var i=0;i<=15;i++){
   var xx=x0+i*step,maj=i%5===0;
   S(layer,'line',{x1:xx,y1:ay-(maj?14:8),x2:xx,y2:ay+(maj?14:8),stroke:maj?'#7048e8':'#1971c2','stroke-width':maj?4:2.5,'stroke-linecap':'round'});
   if(maj)T(layer,xx,ay+27,String(i/5),{size:20,ltr:true,w:900,fill:'#5f3dc4'});
  }
  // Unit 0..1 highlight arches (5 fifths)
  var arches=[];
  for(var h=0;h<5;h++){
   var ax1=x0+h*step,ax2=ax1+step,mx=(ax1+ax2)/2;
   var ar=S(layer,'path',{d:'M'+ax1+' '+(ay-6)+' Q'+mx+' '+(ay-32)+' '+ax2+' '+(ay-6),fill:'none',stroke:'#f76707','stroke-width':3,'stroke-linecap':'round'});
   arches.push(ar);
  }
  // Given textbook labels (always visible)
  function givenFrac(k,n,d){var c=K.frac(layer,n,d,{size:15,fill:C.ink});K.at(c,x0+k*step,ay+58);return c;}
  givenFrac(1,1,5);givenFrac(2,2,5);givenFrac(6,6,5);givenFrac(9,9,5);
  var g115=mixed(layer,1,1,5,{size:15,fill:'#5f3dc4'});K.at(g115,x0+6*step,ay-60);
  // Placeholder boxes and answer overlays (stagger k=8 above k=9 so zero overlap)
  var boxes=[
   {k:3,pos:'below',y:ay+60,w:36,h:46,n:3,d:5,needle:'می‌شه سه پنجم'},
   {k:4,pos:'below',y:ay+60,w:36,h:46,n:4,d:5,needle:'کادر بعدی چهار پنجم'},
   {k:7,pos:'below',y:ay+60,w:36,h:46,n:7,d:5,needle:'می‌شه هفت پنجم'},
   {k:8,pos:'above',y:ay-114,w:44,h:42,whole:1,n:3,d:5,needle:'می‌شه یک و سه پنجم',guide:true},
   {k:9,pos:'above',y:ay-62,w:44,h:42,whole:1,n:4,d:5,needle:'می‌شه یک و چهار پنجم'},
   {k:12,pos:'above',y:ay-62,w:44,h:42,whole:2,n:2,d:5,needle:'می‌شه دو و دو پنجم'},
   {k:13,pos:'below',y:ay+60,w:44,h:46,n:13,d:5,needle:'می‌نویسیم سیزده پنجم'}
  ];
  var boxEls=boxes.map(function(b,idx){
   var bx=x0+b.k*step,gr=g(layer);
   if(b.guide)S(gr,'line',{x1:bx,y1:ay-10,x2:bx,y2:b.y+b.h/2,stroke:'#b197fc','stroke-width':2,'stroke-dasharray':'4 4'});
   var empty=g(gr);
   K.rr(empty,bx-b.w/2,b.y-b.h/2,b.w,b.h,8,'#fff9db',b.pos==='above'?'#7950f2':'#228be6',2.2);
   T(empty,bx,b.y+1,'؟',{size:20,fill:'#868e96',w:900});
   var ans=g(gr);ans.setAttribute('data-ex1-ans',String(idx));
   K.rr(ans,bx-b.w/2,b.y-b.h/2,b.w,b.h,8,b.pos==='above'?'#f3f0ff':'#d3f9d8',b.pos==='above'?'#7048e8':'#2b8a3e',2.5);
   var val=b.whole!=null?mixed(ans,b.whole,b.n,b.d,{size:14,fill:'#5f3dc4'}):K.frac(ans,b.n,b.d,{size:14,fill:'#2b8a3e'});
   K.at(val,bx,b.y);
   return {empty:empty,ans:ans,box:b};
  });
  var promptChip=tag(sv,layer,'هر فاصلهٔ واحد چند قسمت مساوی است؟',{size:19,bg:'#fff3bf'});
  var legLow=tag(sv,layer,'زیر محور ← کسر',{size:18,bg:'#d0ebff'});
  var legHigh=tag(sv,layer,'بالای محور ← عدد مخلوط',{size:18,bg:'#f3f0ff'});
  var unitChip=tag(sv,layer,'هر واحد ۵ قسمت مساوی است ← هر قدم یک‌پنجم',{size:18,bg:'#fff3bf'});
  var w5=tag(sv,layer,'۵/۵ = ۱',{ltr:true,size:17,bg:'#e7f5ff'});
  var w10=tag(sv,layer,'۱۰/۵ = ۲',{ltr:true,size:17,bg:'#e7f5ff'});
  var verify=tag(sv,layer,'۵/۵ = ۱   →   ۱۰/۵ = ۲   →   ۱۳/۵ = ۲ + ۳/۵',{ltr:true,size:17,bg:'#d3f9d8'});
  var pin=g(layer);pin.setAttribute('data-ex1-pin','');
  S(pin,'circle',{r:9,fill:'#f76707',stroke:'#fff','stroke-width':3});
  var milestones=[[0,'یک پنجم، دو پنجم',2],[1,'می‌شه سه پنجم',3],[2,'کادر بعدی چهار پنجم',4],[3,'یعنی پنج پنجم',5],[4,'می‌شه هفت پنجم',7],[5,'می‌شه یک و سه پنجم',8],[6,'می‌شه یک و چهار پنجم',9],[7,'یعنی ده پنجمه',10],[8,'می‌شه دو و دو پنجم',12],[9,'می‌نویسیم سیزده پنجم',13]];
  return function(t,P,x){
   frame(P,x);
   var introFade=1-P(1,0,.5);
   pop(promptChip,380,110,P(0,.05,.6)*introFade);
   var archP=cue(P,cx,1,'پنج قسمت مساوی داره',1.6);
   arches.forEach(function(ar,i){op(ar,cl(archP*5-i));});
   pop(unitChip,380,420,cue(P,cx,1,'پنج قسمت مساوی داره')*(1-cue(P,cx,1,'پنج‌تاپنج‌تا بشمار')));
   pop(legLow,585,106,cue(P,cx,1,'زیر محور کسرها نوشته شدن'));
   pop(legHigh,195,106,cue(P,cx,1,'بالای محور عددهای مخلوط'));
   var pos=0,showPin=0;
   milestones.forEach(function(m,idx){
    var p=cue(P,cx,1,m[1],.9);
    if(p>0){showPin=1;var prev=idx?milestones[idx-1][2]:0;pos=prev+(m[2]-prev)*K.eio(p);}
   });
   K.at(pin,x0+pos*step,ay);op(pin,showPin);
   boxEls.forEach(function(item){
    var p=cue(P,cx,1,item.box.needle,.7);
    op(item.empty,1-p);op(item.ans,p);
   });
   pop(w5,x0+5*step,ay+108,cue(P,cx,1,'یعنی پنج پنجم'));
   pop(w10,x0+10*step,ay+108,cue(P,cx,1,'یعنی ده پنجمه'));
   pop(verify,380,474,cue(P,cx,1,'پنج‌تاپنج‌تا بشمار'));
  };
 }
 function ex2MixedToFrac(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // Intro overview of the 3 textbook mixed numbers (before pause)
  var intro=g(layer);
  var introSpec=[[6,5,12,155,'شش و پنج دوازدهم'],[14,2,3,380,'چهارده و دو سوم'],[10,3,5,605,'ده و سه پنجم']];
  var introCards=introSpec.map(function(sp){
   var c=K.card(sv,intro,190,128,{stroke:'#74c0fc',r:18});
   var m=mixed(c,sp[0],sp[1],sp[2],{size:24,fill:C.ink});K.at(m,-22,0);
   T(c,48,2,'= ؟',{size:26,ltr:true,w:900,fill:'#868e96'});
   K.at(c,sp[3],240);return c;
  });
  var introHint=tag(sv,intro,'اول خودت هر سه تبدیل را مرحله‌به‌مرحله حساب کن',{size:19,bg:'#fff3bf'});
  // Summary tray at bottom (keeps all 3 final equalities visible by end)
  var traySpec=[['۶ + ۵/۱۲ = ۷۷/۱۲',136,'هفتاد و هفت دوازدهم'],['۱۴ + ۲/۳ = ۴۴/۳',380,'چهل و چهار سومه'],['۱۰ + ۳/۵ = ۵۳/۵',624,'پنجاه و سه پنجمه']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:17,bg:'#d3f9d8'});});

  // Stage 1: 6 5/12 = 77/12
  var st1=g(layer);st1.setAttribute('data-ex2-stage','0');
  var u1=[];
  for(var i=0;i<6;i++){var u=g(st1);K.rr(u,0,0,76,40,8,'#ffd43b','#e67700',2);T(u,38,21,'۱۲/۱۲',{size:16,ltr:true,w:900,fill:'#7c2d12'});K.at(u,72+i*88,108);u1.push(u);}
  var p1=g(st1);K.rr(p1,0,0,80,40,8,'#d0ebff','#1971c2',2);T(p1,40,21,'+ ۵/۱۲',{size:16,ltr:true,w:900,fill:'#1864ab'});K.at(p1,606,108);
  var big1=K.card(sv,st1,210,126,{stroke:'#e67700',r:18});K.at(big1,175,260);
  var m1=mixed(big1,6,5,12,{size:30,wholeFill:'#e67700',numFill:'#2b8a3e',denFill:'#1971c2'});K.at(m1,0,0);
  var arc1m=K.arc(sv,st1,148,210,308,false,'× ۱۲','#e67700',18);
  var arc1a=K.arc(sv,st1,210,206,204,true,'+ ۵','#2b8a3e',18);
  var s1a=tag(sv,st1,'۶ × ۱۰ = ۶۰',{ltr:true,size:20,bg:'#fff3bf'});s1a.setAttribute('data-ex2-step','0');
  var s1b=tag(sv,st1,'۶ × ۲ = ۱۲',{ltr:true,size:20,bg:'#fff3bf'});s1b.setAttribute('data-ex2-step','1');
  var s1c=tag(sv,st1,'۶۰ + ۱۲ = ۷۲',{ltr:true,size:21,bg:'#ffe8cc'});s1c.setAttribute('data-ex2-step','2');
  var s1d=tag(sv,st1,'۷۲ + ۵ = ۷۷',{ltr:true,size:22,bg:'#d3f9d8'});s1d.setAttribute('data-ex2-step','3');
  var r1=tag(sv,st1,'۶ + ۵/۱۲ = ۷۷/۱۲',{ltr:true,size:23,bg:'#e5dbff'});

  // Stage 2: 14 2/3 = 44/3
  var st2=g(layer);st2.setAttribute('data-ex2-stage','1');
  var b10=g(st2);K.rr(b10,0,0,220,42,10,'#ffd43b','#e67700',2);T(b10,110,22,'۱۰ واحد برابر ۳۰ سوم',{size:16,w:900,fill:'#7c2d12'});K.at(b10,95,106);
  var b4=g(st2);K.rr(b4,0,0,180,42,10,'#ffe066','#e67700',2);T(b4,90,22,'۴ واحد برابر ۱۲ سوم',{size:16,w:900,fill:'#7c2d12'});K.at(b4,335,106);
  var b2=g(st2);K.rr(b2,0,0,130,42,10,'#d0ebff','#1971c2',2);T(b2,65,22,'+ ۲/۳',{size:18,ltr:true,w:900,fill:'#1864ab'});K.at(b2,535,106);
  var big2=K.card(sv,st2,210,126,{stroke:'#e67700',r:18});K.at(big2,175,260);
  var m2=mixed(big2,14,2,3,{size:30,wholeFill:'#e67700',numFill:'#2b8a3e',denFill:'#1971c2'});K.at(m2,0,0);
  var arc2m=K.arc(sv,st2,146,214,308,false,'× ۳','#e67700',18);
  var arc2a=K.arc(sv,st2,214,208,204,true,'+ ۲','#2b8a3e',18);
  var s2a=tag(sv,st2,'۱۰ × ۳ = ۳۰',{ltr:true,size:20,bg:'#fff3bf'});
  var s2b=tag(sv,st2,'۴ × ۳ = ۱۲',{ltr:true,size:20,bg:'#fff3bf'});
  var s2c=tag(sv,st2,'۳۰ + ۱۲ = ۴۲',{ltr:true,size:21,bg:'#ffe8cc'});
  var s2d=tag(sv,st2,'۴۲ + ۲ = ۴۴',{ltr:true,size:22,bg:'#d3f9d8'});
  var r2=tag(sv,st2,'۱۴ + ۲/۳ = ۴۴/۳',{ltr:true,size:23,bg:'#e5dbff'});

  // Stage 3: 10 3/5 = 53/5
  var st3=g(layer);st3.setAttribute('data-ex2-stage','2');
  var u3=[];
  for(var j=0;j<10;j++){var g3=g(st3);K.rr(g3,0,0,50,38,6,'#ffd43b','#e67700',1.8);T(g3,25,20,'۵/۵',{size:14,ltr:true,w:900,fill:'#7c2d12'});K.at(g3,58+j*56,108);u3.push(g3);}
  var p3=g(st3);K.rr(p3,0,0,76,38,6,'#d0ebff','#1971c2',1.8);T(p3,38,20,'+ ۳/۵',{size:15,ltr:true,w:900,fill:'#1864ab'});K.at(p3,626,108);
  var big3=K.card(sv,st3,210,126,{stroke:'#e67700',r:18});K.at(big3,175,260);
  var m3=mixed(big3,10,3,5,{size:30,wholeFill:'#e67700',numFill:'#2b8a3e',denFill:'#1971c2'});K.at(m3,0,0);
  var arc3m=K.arc(sv,st3,146,214,308,false,'× ۵','#e67700',18);
  var arc3a=K.arc(sv,st3,214,208,204,true,'+ ۳','#2b8a3e',18);
  var s3a=tag(sv,st3,'۱۰ × ۵ = ۵۰',{ltr:true,size:22,bg:'#fff3bf'});
  var s3b=tag(sv,st3,'۵۰ + ۳ = ۵۳',{ltr:true,size:22,bg:'#d3f9d8'});
  var r3=tag(sv,st3,'۱۰ + ۳/۵ = ۵۳/۵',{ltr:true,size:24,bg:'#e5dbff'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اولی شش و پنج دوازدهمه',.6),a2=cue(P,cx,1,'دومی چهارده و دو سومه',.6),a3=cue(P,cx,1,'سومی ده و سه پنجمه',.6);
   op(intro,1-a1);
   introSpec.forEach(function(sp,i){op(introCards[i],cue(P,cx,0,sp[4],.6));});
   pop(introHint,380,415,P(0,.15,.6)*(1-a1));

   // Stage 1
   var show1=a1*(1-a2);op(st1,show1);
   if(show1>0){
    var u1p=cue(P,cx,1,'اولی شش و پنج دوازدهمه',1.6);
    u1.forEach(function(u,i){op(u,cl(u1p*6-i));});
    op(p1,cue(P,cx,1,'هفتاد و دو به علاوه پنج می‌شه هفتاد و هفت',.6));
    arc1m.set(cue(P,cx,1,'شش ضربدر دوازده',1));
    pop(s1a,440,210,cue(P,cx,1,'شش ضربدر ده می‌شه شصت'));
    pop(s1b,615,210,cue(P,cx,1,'شش ضربدر دو می‌شه دوازده'));
    pop(s1c,525,274,cue(P,cx,1,'شصت به علاوه دوازده می‌شه هفتاد و دو'));
    arc1a.set(cue(P,cx,1,'هفتاد و دو به علاوه پنج می‌شه هفتاد و هفت',.9));
    pop(s1d,525,338,cue(P,cx,1,'هفتاد و دو به علاوه پنج می‌شه هفتاد و هفت'));
    pop(r1,525,402,cue(P,cx,1,'هفتاد و هفت دوازدهم'));
   }
   // Stage 2
   var show2=a2*(1-a3);op(st2,show2);
   if(show2>0){
    op(b10,cue(P,cx,1,'ده تا سه می‌شه سی'));
    op(b4,cue(P,cx,1,'چهار تا سه می‌شه دوازده'));
    op(b2,cue(P,cx,1,'چهل و دو به علاوه دو می‌شه چهل و چهار'));
    arc2m.set(cue(P,cx,1,'چهارده ضربدر سه',1));
    pop(s2a,440,210,cue(P,cx,1,'ده تا سه می‌شه سی'));
    pop(s2b,615,210,cue(P,cx,1,'چهار تا سه می‌شه دوازده'));
    pop(s2c,525,274,cue(P,cx,1,'چهل و دو سوم'));
    arc2a.set(cue(P,cx,1,'چهل و دو به علاوه دو می‌شه چهل و چهار',.9));
    pop(s2d,525,338,cue(P,cx,1,'چهل و دو به علاوه دو می‌شه چهل و چهار'));
    pop(r2,525,402,cue(P,cx,1,'چهل و چهار سومه'));
   }
   // Stage 3
   op(st3,a3);
   if(a3>0){
    var u3p=cue(P,cx,1,'سومی ده و سه پنجمه',1.4);
    u3.forEach(function(u,i){op(u,cl(u3p*10-i));});
    op(p3,cue(P,cx,1,'پنجاه و سه',.6));
    arc3m.set(cue(P,cx,1,'ده ضربدر پنج می‌شه پنجاه پنجم',1));
    pop(s3a,525,230,cue(P,cx,1,'ده ضربدر پنج می‌شه پنجاه پنجم'));
    arc3a.set(cue(P,cx,1,'پنجاه و سه',.9));
    pop(s3b,525,305,cue(P,cx,1,'پنجاه و سه'));
    pop(r3,525,385,cue(P,cx,1,'پنجاه و سه پنجمه'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }
 function ex3FracToMixed(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // Intro 4 question cards before pause
  var intro=g(layer);
  var iSpec=[[81,14,225,195,'هشتاد و یک چهاردهم'],[29,4,535,195,'بیست و نه چهارم'],[72,5,225,320,'هفتاد و دو پنجم'],[45,13,535,320,'چهل و پنج سیزدهم']];
  var iCards=iSpec.map(function(sp){
   var c=K.card(sv,intro,230,96,{stroke:'#74c0fc',r:16});
   var fr=K.frac(c,sp[0],sp[1],{size:22,fill:C.ink});K.at(fr,-36,0);
   T(c,38,2,'= ؟',{size:26,ltr:true,w:900,fill:'#868e96'});
   K.at(c,sp[2],sp[3]);return c;
  });
  var iHint=tag(sv,intro,'در هر کسر چند دستهٔ کامل به اندازهٔ مخرج جا می‌شود؟',{size:18,bg:'#fff3bf'});

  // Color-coded mapping ribbon at top during solve
  var legQ=tag(sv,layer,'خارج‌قسمت ← عدد کامل',{size:15,bg:'#d3f9d8'});
  var legR=tag(sv,layer,'باقی‌مانده ← صورت',{size:15,bg:'#ffe8cc'});
  var legD=tag(sv,layer,'مخرج ← ثابت',{size:15,bg:'#d0ebff'});

  // Helper: Iranian long-division bracket box
  function divBox(par,dividend,divisor,quotient,prod,rem){
   var c=g(par);
   K.rr(c,55,148,295,256,18,'#fff','#ced4da',2);
   // Bracket lines: vertical at x=212, horizontal right from 212 to 322 at y=236
   S(c,'line',{x1:212,y1:168,x2:212,y2:236,stroke:C.ink,'stroke-width':4,'stroke-linecap':'round'});
   S(c,'line',{x1:212,y1:236,x2:322,y2:236,stroke:C.ink,'stroke-width':4,'stroke-linecap':'round'});
   T(c,152,208,String(dividend),{size:34,ltr:true,w:900,fill:C.ink});
   T(c,268,208,String(divisor),{size:34,ltr:true,w:900,fill:'#1971c2'});
   var qEl=T(c,268,274,String(quotient),{size:34,ltr:true,w:900,fill:'#2b8a3e'});
   var sub=g(c);
   T(sub,106,268,'−',{size:28,ltr:true,w:900,fill:'#e03131'});T(sub,156,268,String(prod),{size:28,ltr:true,w:900,fill:'#495057'});
   S(sub,'line',{x1:95,y1:296,x2:200,y2:296,stroke:C.ink,'stroke-width':3,'stroke-linecap':'round'});
   var rEl=T(c,152,334,String(rem),{size:34,ltr:true,w:900,fill:'#e67700'});
   return {g:c,q:qEl,sub:sub,r:rEl};
  }
  function resCard(par,w,r,d,num,den){
   var c=K.card(sv,par,310,96,{stroke:'#2b8a3e',r:16});K.at(c,540,356);
   var fr=K.frac(c,num,den,{size:20,fill:C.ink});K.at(fr,-94,0);
   T(c,-36,2,'=',{size:26,ltr:true,w:900,fill:C.ink});
   var mx=mixed(c,w,r,d,{size:24,wholeFill:'#2b8a3e',numFill:'#e67700',denFill:'#1971c2'});K.at(mx,48,0);
   return c;
  }

  // Stage 1: 81/14 = 5 11/14
  var st1=g(layer);st1.setAttribute('data-ex3-stage','0');
  var d1=divBox(st1,81,14,5,70,11);
  var t1a=tag(sv,st1,'۵ × ۱۴ = ۷۰',{ltr:true,size:20,bg:'#d3f9d8'});t1a.setAttribute('data-ex3-step','0');
  var t1b=tag(sv,st1,'۶ × ۱۴ = ۸۴ > ۸۱',{ltr:true,size:19,bg:'#ffe3e3'});t1b.setAttribute('data-ex3-step','1');
  var t1c=tag(sv,st1,'باقی‌مانده (۱۱) از ۱۴ کوچک‌تر و درست است',{size:16,bg:'#fff3bf'});t1c.setAttribute('data-ex3-step','2');
  var rc1=resCard(st1,5,11,14,81,14);

  // Stage 2: 29/4 = 7 1/4
  var st2=g(layer);st2.setAttribute('data-ex3-stage','1');
  var d2=divBox(st2,29,4,7,28,1);
  var t2a=tag(sv,st2,'۷ × ۴ = ۲۸',{ltr:true,size:22,bg:'#d3f9d8'});
  var t2b=tag(sv,st2,'۲۹ − ۲۸ = ۱   ,   ۱ < ۴',{ltr:true,size:20,bg:'#fff3bf'});
  var rc2=resCard(st2,7,1,4,29,4);

  // Stage 3: 72/5 = 14 2/5 (genuine 2-step digit-by-digit Iranian division!)
  var st3=g(layer);st3.setAttribute('data-ex3-stage','2');
  K.rr(st3,55,148,295,270,18,'#fff','#ced4da',2);
  S(st3,'line',{x1:212,y1:164,x2:212,y2:228,stroke:C.ink,'stroke-width':4,'stroke-linecap':'round'});
  S(st3,'line',{x1:212,y1:228,x2:322,y2:228,stroke:C.ink,'stroke-width':4,'stroke-linecap':'round'});
  T(st3,138,200,'۷',{size:32,ltr:true,w:900,fill:C.ink});T(st3,168,200,'۲',{size:32,ltr:true,w:900,fill:C.ink});
  T(st3,268,200,'۵',{size:34,ltr:true,w:900,fill:'#1971c2'});
  var q3a=T(st3,254,264,'۱',{size:32,ltr:true,w:900,fill:'#2b8a3e'});
  var q3b=T(st3,280,264,'۴',{size:32,ltr:true,w:900,fill:'#2b8a3e'});
  var sub3a=g(st3);T(sub3a,106,248,'−',{size:26,ltr:true,w:900,fill:'#e03131'});T(sub3a,138,248,'۵',{size:26,ltr:true,w:900,fill:'#495057'});S(sub3a,'line',{x1:95,y1:270,x2:182,y2:270,stroke:C.ink,'stroke-width':2.5});T(sub3a,138,296,'۲',{size:28,ltr:true,w:900,fill:'#e67700'});
  var drop3=g(st3);S(drop3,'line',{x1:168,y1:220,x2:168,y2:274,stroke:'#7048e8','stroke-width':3,'stroke-dasharray':'4 3'});S(drop3,'path',{d:'M162 270 L168 280 L174 270 Z',fill:'#7048e8'});T(drop3,168,296,'۲',{size:28,ltr:true,w:900,fill:'#7048e8'});
  var sub3b=g(st3);T(sub3b,106,334,'−',{size:26,ltr:true,w:900,fill:'#e03131'});T(sub3b,153,334,'۲۰',{size:26,ltr:true,w:900,fill:'#495057'});S(sub3b,'line',{x1:95,y1:356,x2:192,y2:356,stroke:C.ink,'stroke-width':2.5});T(sub3b,164,386,'۲',{size:32,ltr:true,w:900,fill:'#e67700'});
  var t3a=tag(sv,st3,'۷ − ۵ = ۲  (۱ × ۵ = ۵)',{ltr:true,size:19,bg:'#fff3bf'});
  var t3b=tag(sv,st3,'۲۲ − ۲۰ = ۲  (۴ × ۵ = ۲۰)',{ltr:true,size:19,bg:'#d3f9d8'});
  var rc3=resCard(st3,14,2,5,72,5);

  // Stage 4: 45/13 = 3 6/13
  var st4=g(layer);st4.setAttribute('data-ex3-stage','3');
  var d4=divBox(st4,45,13,3,39,6);
  var t4a=tag(sv,st4,'۳ × ۱۳ = ۳۹',{ltr:true,size:22,bg:'#d3f9d8'});
  var t4b=tag(sv,st4,'۴۵ − ۳۹ = ۶   ,   ۶ < ۱۳',{ltr:true,size:20,bg:'#fff3bf'});
  var rc4=resCard(st4,3,6,13,45,13);

  // Bottom 4-chip summary tray
  var traySpec=[['۸۱/۱۴ = ۵ + ۱۱/۱۴',110,'پنج و یازده چهاردهم'],['۲۹/۴ = ۷ + ۱/۴',292,'هفت و یک چهارمه'],['۷۲/۵ = ۱۴ + ۲/۵',470,'چهارده و دو پنجم'],['۴۵/۱۳ = ۳ + ۶/۱۳',650,'سه و شش سیزدهمه']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:14,bg:'#d3f9d8'});});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'اولی هشتاد و یک چهاردهمه',.6),a2=cue(P,cx,1,'دومی بیست و نه چهارمه',.6),a3=cue(P,cx,1,'سومی هفتاد و دو پنجمه',.6),a4=cue(P,cx,1,'آخری چهل و پنج سیزدهمه',.6);
   op(intro,1-P(1,0,.5));
   iSpec.forEach(function(sp,i){op(iCards[i],cue(P,cx,0,sp[4],.6));});
   pop(iHint,380,430,P(0,.15,.6)*(1-P(1,0,.5)));

   pop(legQ,595,104,cue(P,cx,1,'خارج‌قسمت می‌شه عدد کامل'));
   pop(legR,365,104,cue(P,cx,1,'باقی‌مانده می‌شه صورت کسر'));
   pop(legD,155,104,cue(P,cx,1,'مخرج ثابت می‌مونه'));

   var show1=a1*(1-a2);op(st1,show1);
   if(show1>0){
    pop(t1a,540,176,cue(P,cx,1,'پنج ضربدر چهارده می‌شه هفتاد'));
    pop(t1b,540,232,cue(P,cx,1,'شش ضربدر چهارده می‌شه هشتاد و چهار'));
    var q1=cue(P,cx,1,'پس خارج‌قسمت پنجه');op(d1.q,q1);op(d1.sub,q1);
    var r1=cue(P,cx,1,'هشتاد و یک منهای هفتاد می‌شه یازده');op(d1.r,r1);
    pop(t1c,540,284,r1);
    op(rc1,cue(P,cx,1,'پنج و یازده چهاردهم'));
   }
   var show2=a2*(1-a3);op(st2,show2);
   if(show2>0){
    var p2a=cue(P,cx,1,'هفت ضربدر چهار می‌شه بیست و هشت');op(d2.q,p2a);op(d2.sub,p2a);pop(t2a,540,192,p2a);
    var p2b=cue(P,cx,1,'بیست و نه منهای بیست و هشت می‌شه یک');op(d2.r,p2b);pop(t2b,540,260,p2b);
    op(rc2,cue(P,cx,1,'هفت و یک چهارمه'));
   }
   var show3=a3*(1-a4);op(st3,show3);
   if(show3>0){
    var p3a=cue(P,cx,1,'در هفت یک تا پنج هست');op(q3a,p3a);op(sub3a,p3a);pop(t3a,540,192,p3a);
    var p3b=cue(P,cx,1,'می‌شه بیست و دو');op(drop3,p3b);
    var p3c=cue(P,cx,1,'چهار تا پنج یعنی بیست هست');op(q3b,p3c);op(sub3b,p3c);pop(t3b,540,260,p3c);
    op(rc3,cue(P,cx,1,'چهارده و دو پنجم'));
   }
   op(st4,a4);
   if(a4>0){
    var p4a=cue(P,cx,1,'سه ضربدر سیزده می‌شه سی و نه');op(d4.q,p4a);op(d4.sub,p4a);pop(t4a,540,192,p4a);
    var p4b=cue(P,cx,1,'چهل و پنج منهای سی و نه می‌شه شش');op(d4.r,p4b);pop(t4b,540,260,p4b);
    op(rc4,cue(P,cx,1,'سه و شش سیزدهمه'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }
 function ex4GreaterThan(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // 5 candidate cards in textbook right-to-left reading order
  var cands=[
   {x:645,w:2,n:3,d:4,val:2.75,lbl:'۲ + ۳/۴',res:'no',start:'عدد اول دو و سه چهارمه',mark:'قبل از سه قرار می‌گیره'},
   {x:512,n:7,d:2,val:3.5,lbl:'۷/۲',res:'eq',start:'عدد دوم هفت دومه',mark:'دور هفت دوم خط نمی‌کشیم'},
   {x:380,w:3,n:1,d:3,val:3.333,lbl:'۳ + ۱/۳',res:'no',start:'عدد سوم سه و یک سومه',mark:'یک سوم از یک دوم کمتره'},
   {x:248,w:4,n:1,d:5,val:4.2,lbl:'۴ + ۱/۵',res:'yes',start:'عدد چهارم چهار و یک پنجمه',mark:'دورش خط می‌کشیم'},
   {x:115,n:7,d:4,val:1.75,lbl:'۷/۴',res:'no',start:'آخری هفت چهارمه',mark:'یک و سه چهارم'}
  ];
  var cards=cands.map(function(cd,i){
   var box=K.card(sv,layer,114,72,{stroke:'#adb5bd',r:14});K.at(box,cd.x,136);
   var m=cd.w!=null?mixed(box,cd.w,cd.n,cd.d,{size:19,fill:C.ink}):K.frac(box,cd.n,cd.d,{size:19,fill:C.ink});K.at(m,0,0);
   var badge=g(layer);
   var bCol=cd.res==='yes'?'#2b8a3e':cd.res==='eq'?'#e67700':'#e03131';
   var bTxt=cd.res==='yes'?'✓':cd.res==='eq'?'=':'✗';
   S(badge,'circle',{cx:cd.x+46,cy:102,r:14,fill:bCol,stroke:'#fff','stroke-width':2.5});
   T(badge,cd.x+46,103,bTxt,{size:16,ltr:true,w:900,fill:'#fff'});
   badge.setAttribute('data-ex4-badge',String(i));
   return {box:box,badge:badge};
  });
  // Hand-drawn pink circle loop around 4 1/5 (index 3)
  var loopG=g(layer);loopG.setAttribute('data-ex4-loop','');
  var lPath=S(loopG,'path',{d:'M306 130 C308 176 190 178 188 136 C186 92 308 90 306 138',fill:'none',stroke:'#e64980','stroke-width':5,'stroke-linecap':'round'});
  var lLen=370;lPath.setAttribute('stroke-dasharray',lLen);lPath.setAttribute('stroke-dashoffset',lLen);

  // Number line 0..5 at y=375
  var ax0=80,axW=600,ay=385,bx=ax0+3.5*(axW/5); // bx=500
  var greenZone=K.rr(layer,bx,ay-56,ax0+axW-bx+16,90,10,'rgba(43,138,62,.11)','none',0);
  var zLbl=T(layer,bx+(ax0+axW-bx)/2,ay-42,'منطقهٔ بزرگ‌تر از سه و یک‌دوم',{size:14,w:900,fill:'#2b8a3e'});
  S(layer,'line',{x1:ax0-6,y1:ay,x2:ax0+axW+18,y2:ay,stroke:'#1971c2','stroke-width':4,'stroke-linecap':'round'});
  S(layer,'path',{d:'M'+(ax0+axW+14)+' '+(ay-6)+' L'+(ax0+axW+24)+' '+ay+' L'+(ax0+axW+14)+' '+(ay+6)+' Z',fill:'#1971c2'});
  for(var u=0;u<=5;u++){
   var ux=ax0+u*(axW/5);
   S(layer,'line',{x1:ux,y1:ay-12,x2:ux,y2:ay+12,stroke:'#1971c2','stroke-width':3.5});
   T(layer,ux,ay+28,String(u),{size:18,ltr:true,w:900,fill:C.ink});
   if(u<5)S(layer,'line',{x1:ux+axW/10,y1:ay-6,x2:ux+axW/10,y2:ay+6,stroke:'#74c0fc','stroke-width':2});
  }
  var bLine=S(layer,'line',{x1:bx,y1:ay-42,x2:bx,y2:ay+44,stroke:'#e64980','stroke-width':3.5,'stroke-dasharray':'6 4'});
  var bChip=tag(sv,layer,'مرز سه و یک دوم',{size:14,bg:'#ffe3e3'});K.at(bChip,bx,ay+52);

  // Dots dropped onto the number line for each candidate
  var dots=cands.map(function(cd,i){
   var dx=ax0+cd.val*(axW/5),c=g(layer);
   var col=cd.res==='yes'?'#2b8a3e':cd.res==='eq'?'#e67700':'#e03131';
   S(c,'circle',{cx:dx,cy:ay,r:8,fill:col,stroke:'#fff','stroke-width':2.5});
   var dy=i===2?ay-24:i===1?ay-46:ay-24;
   T(c,dx,dy,cd.lbl,{size:13,ltr:true,w:900,fill:col});
   return c;
  });

  // Active reason stages in middle band (y=198..310)
  var reasons=[];
  var r0=tag(sv,layer,'دو و سه‌چهارم: عدد کامل دو کمتر از سه است',{size:18,bg:'#ffe3e3'});reasons.push(r0);
  var r1=g(layer);
  var r1a=tag(sv,r1,'۷/۲ = ۳ + ۱/۲',{ltr:true,size:22,bg:'#fff3bf'});K.at(r1a,380,224);
  var r1b=tag(sv,r1,'دقیقاً مساوی است، نه بزرگ‌تر! دورش خط نمی‌کشیم',{size:17,bg:'#ffe8cc'});K.at(r1b,380,278);reasons.push(r1);
  // Reason 2: visual bar comparison of 1/2 vs 1/3
  var r2=g(layer);
  K.rr(r2,120,192,520,118,14,'#fff','#dee2e6',2);
  T(r2,608,225,'۱/۲',{size:18,ltr:true,w:900,fill:'#1971c2'});
  for(var h2=0;h2<2;h2++)K.rr(r2,230+h2*160,208,158,32,4,h2===0?'#74c0fc':'#fff','#1971c2',2);
  T(r2,608,274,'۱/۳',{size:18,ltr:true,w:900,fill:'#e67700'});
  for(var h3=0;h3<3;h3++)K.rr(r2,230+h3*106.7,258,104.7,32,4,h3===0?'#ffa94d':'#fff','#e67700',2);
  T(r2,175,250,'۱/۳ < ۱/۲',{size:18,ltr:true,w:900,fill:'#e03131'});reasons.push(r2);
  var r3=tag(sv,layer,'چهار و یک‌پنجم: عدد کامل چهار بیشتر از سه است ✓',{size:18,bg:'#d3f9d8'});reasons.push(r3);
  var r4=tag(sv,layer,'۷/۴ = ۱ + ۳/۴ < ۳ + ۱/۲',{ltr:true,size:20,bg:'#ffe3e3'});reasons.push(r4);

  var introChip=tag(sv,layer,'دور هر عدد بزرگ‌تر از سه و یک‌دوم خط بکش و دلیل بیاور',{size:18,bg:'#fff3bf'});
  var finalChip=tag(sv,layer,'۴ + ۱/۵ > ۳ + ۱/۲',{ltr:true,size:24,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   cards.forEach(function(c,i){op(c.box,P(0,.05,.6));});
   pop(introChip,380,250,P(0,.15,.6)*(1-P(1,0,.5)));
   var bShow=Math.max(P(0,.25,.6),cue(P,cx,1,'بیا مرز سه و یک دوم رو روی محور بگذاریم'));
   op(bLine,bShow);op(bChip,bShow);
   var zShow=cue(P,cx,1,'بیا مرز سه و یک دوم رو روی محور بگذاریم');op(greenZone,zShow);op(zLbl,zShow);

   var starts=cands.map(function(cd){return cue(P,cx,1,cd.start,.5);});
   var active=-1;starts.forEach(function(v,i){if(v>0)active=i;});
   var fin=cue(P,cx,1,'فقط یک عدد');
   reasons.forEach(function(r,i){
    var vis=(i===active&&fin<.5)?1:0;
    if(i===0||i===3||i===4){pop(r,380,250,vis*starts[i]);}
    else if(i===1){op(r,vis);op(r1a,vis*cue(P,cx,1,'هفت رو بر دو تقسیم می‌کنیم'));op(r1b,vis*cue(P,cx,1,'دقیقاً برابر سه و یک دومه'));}
    else if(i===2){op(r,vis*cue(P,cx,1,'یک نوار رو وقتی به سه قسمت مساوی'));}
   });
   cands.forEach(function(cd,i){
    var m=cue(P,cx,1,cd.mark,.6);
    op(cards[i].badge,m);
    op(dots[i],m);
   });
   var lp=cue(P,cx,1,'دورش خط می‌کشیم',1.0);
   op(loopG,lp>0?1:0);lPath.setAttribute('stroke-dashoffset',(lLen*(1-K.eio(lp))).toFixed(1));
   pop(finalChip,380,252,fin);
  };
 }

 function lessonIntro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var hero=K.card(sv,layer,620,126,{stroke:'#17614f',r:20});K.at(hero,380,162);
  T(hero,0,-30,'فصل ۲ ریاضی پنجم — صفحه‌های ۴۰ تا ۴۵',{size:18,w:700,fill:'#17614f'});
  T(hero,0,12,'کسرهای بزرگ‌تر از واحد و عددهای مخلوط',{size:26,w:900,fill:C.ink});
  var exF=K.frac(hero,5,3,{size:17,fill:'#1971c2'});K.at(exF,-245,10);
  var exM=mixed(hero,1,2,3,{size:17,fill:'#2b8a3e'});K.at(exM,240,10);
  var p1=tag(sv,layer,'تبدیل مخلوط و کسر',{size:18,bg:'#d0ebff'});
  var p2=tag(sv,layer,'مقایسه با شکل و نوار',{size:18,bg:'#fff3bf'});
  var p3=tag(sv,layer,'مرتب‌سازی روی محور',{size:18,bg:'#f3f0ff'});
  var rule=K.card(sv,layer,610,74,{stroke:'#f59f00',r:16});K.at(rule,380,418);
  T(rule,0,-10,'قانون فیلم: هنگام مکث، اول خودت روی کاغذ فکر کن',{size:19,w:900,fill:'#b45309'});
  T(rule,0,18,'سپس دکمهٔ ادامه را بزن و حل مرحله‌به‌مرحله را ببین',{size:16,w:700,fill:'#495057'});
  return function(t,P,x){
   frame(P,x);
   op(hero,P(0,.02,.7));
   pop(p1,590,295,cue(P,cx,0,'تبدیل می‌شوند'));
   pop(p2,380,295,cue(P,cx,0,'مقایسه می‌کنیم'));
   pop(p3,165,295,cue(P,cx,0,'مرتبشان می‌کنیم'));
   op(rule,cue(P,cx,0,'هر جا فیلم ایستاد'));
  };
 }
 function ex5CompareSigns(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // Intro overview (before pause): all 3 textbook pairs with '?' boxes
  var intro=g(layer);
  var rows=[
   {y:156,l:[3,1,3],r:[3,2,6],n:'سه و یک سوم با سه و دو ششم'},
   {y:252,l:[4],r:[3,4,5],n:'چهار با سه و چهار پنجم'},
   {y:348,l:[2,2,3],r:[2,2,5],n:'دو و دو سوم با دو و دو پنجم'}
  ];
  var rowCards=rows.map(function(rw){
   var c=K.card(sv,intro,490,76,{stroke:'#74c0fc',r:16});K.at(c,380,rw.y);
   if(rw.l.length===3){var ml=mixed(c,rw.l[0],rw.l[1],rw.l[2],{size:21});K.at(ml,-120,0);}
   else T(c,-120,2,String(rw.l[0]),{size:28,ltr:true,w:900,fill:C.ink});
   K.rr(c,-26,-24,52,48,10,'#fff3bf','#f59f00',2.5);T(c,0,2,'؟',{size:24,w:900,fill:'#e67700'});
   var mr=mixed(c,rw.r[0],rw.r[1],rw.r[2],{size:21});K.at(mr,120,0);
   return c;
  });
  var iHint=tag(sv,intro,'اول عددهای کامل را ببین؛ اگر برابر بودند سراغ کسر برو',{size:18,bg:'#fff3bf'});

  // Bottom 3-item summary tray (pure LTR math)
  var traySpec=[['۳ + ۱/۳ = ۳ + ۲/۶',140,'علامت مساوی می‌گذاریم'],['۴ > ۳ + ۴/۵',380,'چهار بزرگ‌تر از سه و چهار پنجم است'],['۲ + ۲/۳ > ۲ + ۲/۵',620,'دو و دو سوم بزرگ‌تر از دو و دو پنجم است']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{ltr:true,size:16,bg:'#d3f9d8'});});

  // Stage 1: 3 1/3 = 3 2/6 with live-splitting bar
  var st1=g(layer);st1.setAttribute('data-ex5-stage','0');
  var h1=K.card(sv,st1,410,66,{stroke:'#1971c2',r:16});K.at(h1,380,126);
  K.at(mixed(h1,3,1,3,{size:20}),-105,0);K.at(mixed(h1,3,2,6,{size:20}),105,0);
  var s1q=g(h1);K.rr(s1q,-22,-20,44,40,8,'#fff3bf','#f59f00',2);T(s1q,0,2,'؟',{size:22,w:900,fill:'#e67700'});
  var s1ans=g(h1);s1ans.setAttribute('data-ex5-sign','0');K.rr(s1ans,-22,-20,44,40,8,'#d3f9d8','#2b8a3e',2.5);T(s1ans,0,2,'=',{size:26,ltr:true,w:900,fill:'#2b8a3e'});
  // Two equal-width 420px bars (x=170..590)
  var barX=170,barW=420;
  T(st1,126,214,'۱/۳',{size:20,ltr:true,w:900,fill:'#1971c2'});
  for(var i=0;i<3;i++)K.rr(st1,barX+i*(barW/3),192,barW/3-2,42,4,i===0?'#74c0fc':'#fff','#1971c2',2);
  var cuts=g(st1);
  for(var ci=0;ci<3;ci++){var cxCut=barX+ci*(barW/3)+barW/6;S(cuts,'line',{x1:cxCut,y1:186,x2:cxCut,y2:240,stroke:'#e03131','stroke-width':3,'stroke-dasharray':'5 4'});}
  T(st1,126,290,'۲/۶',{size:20,ltr:true,w:900,fill:'#0ca678'});
  for(var j=0;j<6;j++)K.rr(st1,barX+j*(barW/6),268,barW/6-2,42,4,j<2?'#63e6be':'#fff','#0ca678',2);
  var s1m=tag(sv,st1,'۱ × ۲ = ۲  ,  ۳ × ۲ = ۶',{ltr:true,size:19,bg:'#fff3bf'});
  var s1eq=tag(sv,st1,'۱/۳ = ۲/۶',{ltr:true,size:22,bg:'#d3f9d8'});

  // Stage 2: 4 > 3 4/5
  var st2=g(layer);st2.setAttribute('data-ex5-stage','1');
  var h2=K.card(sv,st2,410,66,{stroke:'#1971c2',r:16});K.at(h2,380,126);
  T(h2,-105,2,'۴',{size:28,ltr:true,w:900,fill:C.ink});K.at(mixed(h2,3,4,5,{size:20}),105,0);
  var s2q=g(h2);K.rr(s2q,-22,-20,44,40,8,'#fff3bf','#f59f00',2);T(s2q,0,2,'؟',{size:22,w:900,fill:'#e67700'});
  var s2ans=g(h2);s2ans.setAttribute('data-ex5-sign','1');K.rr(s2ans,-22,-20,44,40,8,'#d3f9d8','#2b8a3e',2.5);T(s2ans,0,2,'>',{size:26,ltr:true,w:900,fill:'#2b8a3e'});
  // Row A: 4 full bars
  T(st2,102,216,'۴',{size:22,ltr:true,w:900,fill:'#e67700'});
  for(var u=0;u<4;u++)K.rr(st2,140+u*138,194,126,42,6,'#ffd43b','#e67700',2);
  // Row B: 3 full bars + 4/5 shaded + 1/5 missing outlined red
  T(st2,88,292,'۳ + ۴/۵',{size:18,ltr:true,w:900,fill:'#0ca678'});
  for(var u2=0;u2<3;u2++)K.rr(st2,140+u2*138,270,126,42,6,'#63e6be','#0ca678',2);
  for(var f=0;f<5;f++)K.rr(st2,140+3*138+f*25.2,270,24,42,3,f<4?'#63e6be':'#fff5f5',f<4?'#0ca678':'#e03131',f<4?1.6:2.6);
  var s2miss=tag(sv,st2,'یک پنجم کم دارد تا به ۴ برسد',{size:18,bg:'#ffe3e3'});
  var s2imp=tag(sv,st2,'۲۰/۵ > ۱۹/۵',{ltr:true,size:21,bg:'#d3f9d8'});

  // Stage 3: 2 2/3 > 2 2/5 with 15ths subdivision overlay
  var st3=g(layer);st3.setAttribute('data-ex5-stage','2');
  var h3=K.card(sv,st3,410,66,{stroke:'#1971c2',r:16});K.at(h3,380,126);
  K.at(mixed(h3,2,2,3,{size:20}),-105,0);K.at(mixed(h3,2,2,5,{size:20}),105,0);
  var s3q=g(h3);K.rr(s3q,-22,-20,44,40,8,'#fff3bf','#f59f00',2);T(s3q,0,2,'؟',{size:22,w:900,fill:'#e67700'});
  var s3ans=g(h3);s3ans.setAttribute('data-ex5-sign','2');K.rr(s3ans,-22,-20,44,40,8,'#d3f9d8','#2b8a3e',2.5);T(s3ans,0,2,'>',{size:26,ltr:true,w:900,fill:'#2b8a3e'});
  var bx3=155,bw3=450; // divisible by 3, 5, and 15 (30px per fifteenth)
  T(st3,112,216,'۲/۳',{size:20,ltr:true,w:900,fill:'#e67700'});
  for(var k3=0;k3<3;k3++)K.rr(st3,bx3+k3*150,194,148,42,4,k3<2?'#ffa94d':'#fff','#e67700',2);
  T(st3,112,292,'۲/۵',{size:20,ltr:true,w:900,fill:'#7048e8'});
  for(var k5=0;k5<5;k5++)K.rr(st3,bx3+k5*90,270,88,42,4,k5<2?'#b197fc':'#fff','#7048e8',2);
  var grid15=g(st3);
  for(var g15=1;g15<15;g15++){
   var gx=bx3+g15*30;
   S(grid15,'line',{x1:gx,y1:194,x2:gx,y2:236,stroke:'rgba(0,0,0,.35)','stroke-width':1.5,'stroke-dasharray':'3 3'});
   S(grid15,'line',{x1:gx,y1:270,x2:gx,y2:312,stroke:'rgba(0,0,0,.35)','stroke-width':1.5,'stroke-dasharray':'3 3'});
  }
  var s3why=tag(sv,st3,'قطعهٔ یک سوم بزرگ‌تر از قطعهٔ یک پنجم است',{size:16,bg:'#fff3bf'});
  var s3lcm=tag(sv,st3,'۱۰/۱۵ > ۶/۱۵',{ltr:true,size:20,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'در مورد اول',.6),a2=cue(P,cx,1,'در مورد دوم',.6),a3=cue(P,cx,1,'در مورد سوم',.6);
   op(intro,1-a1);
   rows.forEach(function(rw,i){op(rowCards[i],cue(P,cx,0,rw.n,.6));});
   pop(iHint,380,446,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    op(cuts,cue(P,cx,1,'از وسط به دو قسمت مساوی'));
    pop(s1m,255,374,cue(P,cx,1,'هر دو در دو ضرب شدند'));
    pop(s1eq,530,374,cue(P,cx,1,'شد دو ششم'));
    var sg1=cue(P,cx,1,'علامت مساوی می‌گذاریم');op(s1q,1-sg1);op(s1ans,sg1);
   }
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){
    pop(s2miss,240,374,cue(P,cx,1,'هنوز یک پنجم کم دارد'));
    pop(s2imp,540,374,cue(P,cx,1,'برابر بیست پنجم'));
    var sg2=cue(P,cx,1,'چهار بزرگ‌تر از سه و چهار پنجم است');op(s2q,1-sg2);op(s2ans,sg2);
   }
   op(st3,a3);
   if(a3>0){
    pop(s3why,236,374,cue(P,cx,1,'هر قسمت بزرگ‌تر از زمانی'));
    var lcmP=cue(P,cx,1,'با مخرج مشترک پانزده');op(grid15,lcmP);pop(s3lcm,592,374,lcmP);
    var sg3=cue(P,cx,1,'دو و دو سوم بزرگ‌تر از دو و دو پنجم است');op(s3q,1-sg3);op(s3ans,sg3);
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }
 function ex6TrueFalse(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // Intro: 4 statements in 2x2 grid (no answers before pause)
  var intro=g(layer);
  var iList=[
   {x:545,y:186,txt:'۱۷/۴ < ۴ + ۳/۴',n:'هفده چهارم کوچک‌تر'},
   {x:215,y:186,txt:'۲ + ۱/۵ < ۱۲/۵',n:'دو و یک پنجم کوچک‌تر'},
   {x:545,y:304,txt:'۴ + ۱/۳ = ۴ + ۱/۵',n:'چهار و یک سوم مساوی'},
   {x:215,y:304,txt:'۲ + ۲/۵ < ۳ + ۳/۵',n:'دو و دو پنجم کوچک‌تر'}
  ];
  var iCards=iList.map(function(it){
   var c=K.card(sv,intro,290,82,{stroke:'#74c0fc',r:16});K.at(c,it.x,it.y);
   T(c,0,2,it.txt,{size:22,ltr:true,w:900,fill:C.ink});return c;
  });
  var iHint=tag(sv,intro,'کدام درست و کدام نادرست است؟ برای هر کدام دلیل بیاور',{size:18,bg:'#fff3bf'});

  // Bottom 4-item result tray
  var traySpec=[['۱: درست',636,'مورد اول درست است','#d3f9d8'],['۲: درست',466,'مورد دوم هم درست است','#d3f9d8'],['۳: نادرست',294,'مورد سوم نادرست است','#ffe3e3'],['۴: درست',124,'مورد چهارم درست است','#d3f9d8']];
  var tray=traySpec.map(function(ts){return tag(sv,layer,ts[0],{size:16,bg:ts[3]});});

  // Stage 1: 17/4 < 4 3/4 (True)
  var st1=g(layer);
  var q1=tag(sv,st1,'۱۷/۴ < ۴ + ۳/۴',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q1,380,126);
  var s1a=tag(sv,st1,'۱۷/۴ = ۴ + ۱/۴',{ltr:true,size:22,bg:'#fff3bf'});
  var s1b=tag(sv,st1,'۴ + ۱/۴ < ۴ + ۳/۴',{ltr:true,size:22,bg:'#d3f9d8'});
  var s1c=tag(sv,st1,'۱۷/۴ < ۱۹/۴',{ltr:true,size:21,bg:'#e5dbff'});
  var v1=tag(sv,st1,'درست ✓',{size:24,bg:'#2b8a3e',fill:'#fff'});v1.setAttribute('data-ex6-verdict','0');

  // Stage 2: 2 1/5 < 12/5 (True)
  var st2=g(layer);
  var q2=tag(sv,st2,'۲ + ۱/۵ < ۱۲/۵',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q2,380,126);
  var s2a=tag(sv,st2,'۲ × ۵ + ۱ = ۱۱',{ltr:true,size:22,bg:'#fff3bf'});
  var s2b=tag(sv,st2,'۱۱/۵ < ۱۲/۵',{ltr:true,size:23,bg:'#d3f9d8'});
  var v2=tag(sv,st2,'درست ✓',{size:24,bg:'#2b8a3e',fill:'#fff'});v2.setAttribute('data-ex6-verdict','1');

  // Stage 3: 4 1/3 = 4 1/5 (False!) with equal-width bar proof
  var st3=g(layer);
  var q3=tag(sv,st3,'۴ + ۱/۳ = ۴ + ۱/۵',{ltr:true,size:24,bg:'#ffe3e3'});K.at(q3,380,124);
  var bx=175,bw=420;
  T(st3,130,204,'۱/۳',{size:20,ltr:true,w:900,fill:'#e67700'});
  for(var i3=0;i3<3;i3++)K.rr(st3,bx+i3*140,182,138,40,4,i3===0?'#ffa94d':'#fff','#e67700',2);
  T(st3,130,268,'۱/۵',{size:20,ltr:true,w:900,fill:'#7048e8'});
  for(var i5=0;i5<5;i5++)K.rr(st3,bx+i5*84,246,82,40,4,i5===0?'#b197fc':'#fff','#7048e8',2);
  var s3a=tag(sv,st3,'۱/۳ > ۱/۵',{ltr:true,size:22,bg:'#fff3bf'});
  var s3fix=tag(sv,st3,'۴ + ۱/۳ > ۴ + ۱/۵',{ltr:true,size:22,bg:'#d3f9d8'});
  var v3=tag(sv,st3,'نادرست ✗',{size:24,bg:'#e03131',fill:'#fff'});v3.setAttribute('data-ex6-verdict','2');

  // Stage 4: 2 2/5 < 3 3/5 (True)
  var st4=g(layer);
  var q4=tag(sv,st4,'۲ + ۲/۵ < ۳ + ۳/۵',{ltr:true,size:24,bg:'#e7f5ff'});K.at(q4,380,126);
  var s4a=tag(sv,st4,'۲ < ۳',{ltr:true,size:24,bg:'#fff3bf'});
  var s4b=tag(sv,st4,'۱۲/۵ < ۱۸/۵',{ltr:true,size:22,bg:'#d3f9d8'});
  var v4=tag(sv,st4,'درست ✓',{size:24,bg:'#2b8a3e',fill:'#fff'});v4.setAttribute('data-ex6-verdict','3');

  return function(t,P,x){
   frame(P,x);
   var a1=cue(P,cx,1,'مورد اول:',.5),a2=cue(P,cx,1,'مورد دوم:',.5),a3=cue(P,cx,1,'مورد سوم:',.5),a4=cue(P,cx,1,'مورد چهارم:',.5);
   op(intro,1-a1);
   iList.forEach(function(it,i){op(iCards[i],cue(P,cx,0,it.n,.6));});
   pop(iHint,380,424,P(0,.15,.6)*(1-a1));

   var sh1=a1*(1-a2);op(st1,sh1);
   if(sh1>0){
    pop(s1a,230,214,cue(P,cx,1,'چهار و یک چهارم'));
    pop(s1b,520,214,cue(P,cx,1,'یک چهارم از سه چهارم'));
    pop(s1c,380,294,cue(P,cx,1,'نوزده چهارم است'));
    pop(v1,380,382,cue(P,cx,1,'مورد اول درست است'));
   }
   var sh2=a2*(1-a3);op(st2,sh2);
   if(sh2>0){
    pop(s2a,245,224,cue(P,cx,1,'دو ضربدر پنج می‌شود ده'));
    pop(s2b,515,224,cue(P,cx,1,'یازده پنجم از دوازده پنجم'));
    pop(v2,380,350,cue(P,cx,1,'مورد دوم هم درست است'));
   }
   var sh3=a3*(1-a4);op(st3,sh3);
   if(sh3>0){
    pop(s3a,205,342,cue(P,cx,1,'یک سوم از یک پنجم بزرگ‌تر است'));
    pop(v3,380,398,cue(P,cx,1,'مورد سوم نادرست است'));
    pop(s3fix,555,342,cue(P,cx,1,'علامت درست باید بزرگ‌تر باشد'));
   }
   op(st4,a4);
   if(a4>0){
    pop(s4a,245,228,cue(P,cx,1,'دو واحد از سه واحد کوچک‌تر'));
    pop(s4b,515,228,cue(P,cx,1,'دوازده پنجم کوچک‌تر از هجده پنجم'));
    pop(v4,380,350,cue(P,cx,1,'مورد چهارم درست است'));
   }
   traySpec.forEach(function(ts,i){pop(tray[i],ts[1],478,cue(P,cx,1,ts[2]));});
  };
 }
 function ex7MilkGlasses(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // Two milk glasses on left (x=70..330, y=106..270)
  function glass(gx,gy,full){
   var c=g(layer);
   K.rr(c,gx,gy,86,122,10,'#f8f9fa','#adb5bd',3);
   var mh=full?104:52,my=gy+116-mh;
   K.rr(c,gx+5,my,76,mh,6,'#e7f5ff','#74c0fc',2);
   // Creamy milk highlight
   K.rr(c,gx+10,my+4,12,mh-8,4,'rgba(255,255,255,.7)','none',0);
   S(c,'line',{x1:gx+2,y1:gy+64,x2:gx+84,y2:gy+64,stroke:'#228be6','stroke-width':2,'stroke-dasharray':'5 4'});
   return c;
  }
  var gl1=glass(88,112,true),gl2=glass(216,112,false);
  T(layer,196,174,'+',{size:28,ltr:true,w:900,fill:'#1971c2'});
  var halfCut=S(layer,'line',{x1:82,y1:176,x2:180,y2:176,stroke:'#e03131','stroke-width':3.5,'stroke-dasharray':'6 4'});
  var g1L=tag(sv,layer,'۱ لیوان',{size:16,bg:'#e7f5ff'});K.at(g1L,131,260);
  var g1Split=tag(sv,layer,'۲/۲',{ltr:true,size:17,bg:'#ffe3e3'});K.at(g1Split,131,260);
  var g2L=tag(sv,layer,'نیم‌لیوان',{size:16,bg:'#e7f5ff'});K.at(g2L,259,260);

  // Three student answer cards on right (x=375..710)
  var ansRows=[
   {y:126,tag:'الف)',val:'۱ + ۱/۲',n:'الف کاملاً درست است'},
   {y:192,tag:'ب)',val:'۱ + ۱/۲ ← عدد مخلوط',mixed:[1,1,2],n:'پاسخ ب هم درست است'},
   {y:258,tag:'پ)',val:'۳/۲',n:'می‌شود سه دوم لیوان'}
  ];
  var aCards=ansRows.map(function(ar,i){
   var c=K.card(sv,layer,310,54,{stroke:'#ced4da',r:14});K.at(c,548,ar.y);
   T(c,120,2,ar.tag,{size:19,w:900,fill:'#17614f'});
   if(ar.mixed){var mx=mixed(c,1,1,2,{size:17});K.at(mx,-12,0);}
   else T(c,-12,2,ar.val,{size:21,ltr:true,w:900,fill:C.ink});
   var ok=g(c);ok.setAttribute('data-ex7-ok',String(i));
   S(ok,'circle',{cx:-122,cy:0,r:16,fill:'#2b8a3e'});T(ok,-122,1,'✓',{size:18,w:900,fill:'#fff'});
   return {c:c,ok:ok};
  });

  // Halves number line at y=365 (0 to 2)
  var ax0=110,axW=540,ay=368;
  S(layer,'line',{x1:ax0-6,y1:ay,x2:ax0+axW+18,y2:ay,stroke:'#7048e8','stroke-width':4,'stroke-linecap':'round'});
  S(layer,'path',{d:'M'+(ax0+axW+14)+' '+(ay-6)+' L'+(ax0+axW+24)+' '+ay+' L'+(ax0+axW+14)+' '+(ay+6)+' Z',fill:'#7048e8'});
  var ticks=['۰','۱/۲','۲/۲','۳/۲','۴/۲'];
  for(var k=0;k<=4;k++){
   var tx=ax0+k*(axW/4),maj=k%2===0;
   S(layer,'line',{x1:tx,y1:ay-(maj?12:7),x2:tx,y2:ay+(maj?12:7),stroke:'#7048e8','stroke-width':maj?3.5:2.5});
   T(layer,tx,ay+30,ticks[k],{size:16,ltr:true,w:900,fill:C.ink});
   if(maj&&k>0)T(layer,tx,ay-24,String(k/2),{size:19,ltr:true,w:900,fill:'#1971c2'});
  }
  // Curved jump 1 (0 -> 1 = 2/2) and jump 2 (1 -> 3/2)
  var j1=S(layer,'path',{d:'M'+ax0+' '+(ay-8)+' Q'+(ax0+axW/4)+' '+(ay-66)+' '+(ax0+axW/2)+' '+(ay-8),fill:'none',stroke:'#2b8a3e','stroke-width':4,'stroke-linecap':'round'});
  var j2=S(layer,'path',{d:'M'+(ax0+axW/2)+' '+(ay-8)+' Q'+(ax0+axW*5/8)+' '+(ay-52)+' '+(ax0+axW*3/4)+' '+(ay-8),fill:'none',stroke:'#f76707','stroke-width':4,'stroke-linecap':'round'});
  var jDot=S(layer,'circle',{cx:ax0+axW*3/4,cy:ay,r:9,fill:'#f76707',stroke:'#fff','stroke-width':3});
  var finalChip=tag(sv,layer,'هر سه پاسخ درست و هم‌ارزش‌اند',{size:19,bg:'#d3f9d8'});

  return function(t,P,x){
   frame(P,x);
   var showBase=P(0,.05,.6);op(gl1,showBase);op(gl2,showBase);op(g2L,showBase);
   aCards.forEach(function(ac){op(ac.c,showBase);});
   var sp=cue(P,cx,1,'دو نیمهٔ مساوی تقسیم می‌کنیم');
   op(g1L,showBase*(1-sp));op(g1Split,sp);op(halfCut,sp);
   ansRows.forEach(function(ar,i){op(aCards[i].ok,cue(P,cx,1,ar.n));});
   op(j1,cue(P,cx,1,'از صفر تا یک می‌رویم'));
   var j2p=cue(P,cx,1,'یک قدم نیمه‌ای جلو می‌رویم');op(j2,j2p);op(jDot,j2p);
   pop(finalChip,380,476,cue(P,cx,1,'هر سه پاسخ الف، ب و پ کاملاً درست‌اند'));
  };
 }
 function ex8SortSeven(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  // Shuffled top textbook cards (visible before pause)
  var shuffled=['۲','۱۹/۵','۱/۳','۱/۷','۹/۵','۹/۲','۱ + ۱/۲'];
  var shCards=shuffled.map(function(txt,i){
   var c=tag(sv,layer,txt,{ltr:true,size:17,bg:'#fff3bf'});K.at(c,88+i*97,114);return c;
  });
  var iHint=tag(sv,layer,'کسرها را به عدد مخلوط تبدیل کن و از چپ به راست مرتب کن',{size:18,bg:'#e7f5ff'});

  // Middle active group proof panels (y=170..280)
  var g1=g(layer);
  K.rr(g1,130,164,500,112,14,'#fff','#dee2e6',2);
  T(g1,596,198,'۱/۷',{size:17,ltr:true,w:900,fill:'#e03131'});
  for(var s7=0;s7<7;s7++)K.rr(g1,245+s7*45,182,43,30,3,s7===0?'#ff8787':'#fff','#e03131',1.6);
  T(g1,596,246,'۱/۳',{size:17,ltr:true,w:900,fill:'#1971c2'});
  for(var s3=0;s3<3;s3++)K.rr(g1,245+s3*105,230,103,30,3,s3===0?'#74c0fc':'#fff','#1971c2',1.6);
  T(g1,186,222,'۱/۷ < ۱/۳',{size:18,ltr:true,w:900,fill:'#2b8a3e'});

  var g2=g(layer);
  var g2a=tag(sv,g2,'۹/۵ = ۱ + ۴/۵',{ltr:true,size:20,bg:'#fff3bf'});K.at(g2a,215,194);
  var g2b=tag(sv,g2,'۱/۲ = ۵/۱۰  <  ۴/۵ = ۸/۱۰',{ltr:true,size:19,bg:'#d0ebff'});K.at(g2b,515,194);
  var g2c=tag(sv,g2,'۱ + ۱/۲ < ۹/۵ < ۲',{ltr:true,size:21,bg:'#d3f9d8'});K.at(g2c,380,256);

  var g3=g(layer);
  var g3a=tag(sv,g3,'۱۹/۵ = ۳ + ۴/۵',{ltr:true,size:21,bg:'#fff3bf'});K.at(g3a,225,194);
  var g3b=tag(sv,g3,'۹/۲ = ۴ + ۱/۲',{ltr:true,size:21,bg:'#e5dbff'});K.at(g3b,535,194);
  var g3c=tag(sv,g3,'۱۹/۵ < ۹/۲',{ltr:true,size:22,bg:'#d3f9d8'});K.at(g3c,380,256);

  // Number line 0..5 at y=365
  var ax0=65,axW=630,ay=366;
  S(layer,'line',{x1:ax0-6,y1:ay,x2:ax0+axW+18,y2:ay,stroke:'#1971c2','stroke-width':4,'stroke-linecap':'round'});
  S(layer,'path',{d:'M'+(ax0+axW+14)+' '+(ay-6)+' L'+(ax0+axW+24)+' '+ay+' L'+(ax0+axW+14)+' '+(ay+6)+' Z',fill:'#1971c2'});
  for(var u=0;u<=5;u++){
   var ux=ax0+u*(axW/5);
   S(layer,'line',{x1:ux,y1:ay-11,x2:ux,y2:ay+11,stroke:'#1971c2','stroke-width':3});
   T(layer,ux,ay+26,String(u),{size:17,ltr:true,w:900,fill:C.ink});
  }
  var pts=[
   {v:1/7,lbl:'۱/۷',dy:-24,col:'#e03131',n:'یک هفتم کوچک‌تر از یک سوم'},
   {v:1/3,lbl:'۱/۳',dy:-48,col:'#1971c2',n:'یک هفتم کوچک‌تر از یک سوم'},
   {v:1.5,lbl:'۱ + ۱/۲',dy:-24,col:'#0ca678',n:'یک و یک دوم کوچک‌تر از نه پنجم'},
   {v:1.8,lbl:'۹/۵',dy:-48,col:'#e67700',n:'یک و یک دوم کوچک‌تر از نه پنجم'},
   {v:2.0,lbl:'۲',dy:-24,col:'#7048e8',n:'دقیقاً عدد دو قرار می‌گیرد'},
   {v:3.8,lbl:'۱۹/۵',dy:-24,col:'#c2255c',n:'یعنی سه و چهار پنجم'},
   {v:4.5,lbl:'۹/۲',dy:-24,col:'#2b8a3e',n:'یعنی چهار و یک دوم'}
  ];
  var dots=pts.map(function(pt,i){
   var dx=ax0+pt.v*(axW/5),c=g(layer);c.setAttribute('data-ex8-dot',String(i));
   S(c,'circle',{cx:dx,cy:ay,r:7,fill:pt.col,stroke:'#fff','stroke-width':2});
   T(c,dx,ay+pt.dy,pt.lbl,{size:13,ltr:true,w:900,fill:pt.col});
   return c;
  });

  // Final left-to-right ordered row at y=474
  var ordLabels=['۱/۷','۱/۳','۱ + ۱/۲','۹/۵','۲','۱۹/۵','۹/۲'];
  var ordX=[64,158,266,374,458,548,660];
  var ordG=g(layer);ordG.setAttribute('data-ex8-ordered','');
  var ordTitle=tag(sv,ordG,'ترتیب نهایی از کوچک به بزرگ (از چپ به راست)',{size:19,bg:'#e7f5ff'});K.at(ordTitle,380,224);
  ordLabels.forEach(function(lb,i){
   var ch=tag(sv,ordG,lb,{ltr:true,size:15,bg:'#d3f9d8'});K.at(ch,ordX[i],474);
   if(i<ordLabels.length-1)T(ordG,(ordX[i]+ordX[i+1])/2+(i===2?6:0),475,'<',{size:16,ltr:true,w:900,fill:'#2b8a3e'});
  });

  return function(t,P,x){
   frame(P,x);
   shCards.forEach(function(c){op(c,P(0,.05,.6));});
   var a1=cue(P,cx,1,'دستهٔ اول',.5),a2=cue(P,cx,1,'دستهٔ دوم',.5),a3=cue(P,cx,1,'دستهٔ سوم',.5),fin=cue(P,cx,1,'ترتیب کامل از چپ به راست');
   pop(iHint,380,222,P(0,.15,.6)*(1-a1));
   op(g1,a1*(1-a2));
   var sh2=a2*(1-a3);op(g2,sh2);
   if(sh2>0){op(g2a,cue(P,cx,1,'یک و چهار پنجم'));op(g2b,cue(P,cx,1,'با مخرج مشترک ده'));op(g2c,cue(P,cx,1,'یک و یک دوم کوچک‌تر از نه پنجم'));}
   var sh3=a3*(1-fin);op(g3,sh3);
   if(sh3>0){op(g3a,cue(P,cx,1,'سه و چهار پنجم'));op(g3b,cue(P,cx,1,'چهار و یک دوم'));op(g3c,cue(P,cx,1,'نوزده پنجم کوچک‌تر از نه دوم'));}
   pts.forEach(function(pt,i){op(dots[i],cue(P,cx,1,pt.n));});
   op(ordG,fin);
  };
 }
 function lessonOutro(sv,cx){
  var frame=title(sv,cx),layer=g(sv);
  var notes=[
   {y:146,bg:'#d0ebff',title:'نکتهٔ ۱: کسر بزرگ‌تر از واحد',sub:'صورت بزرگ‌تر از مخرج است و به عدد مخلوط نوشته می‌شود',n:'نکتهٔ اول'},
   {y:236,bg:'#fff3bf',title:'نکتهٔ ۲: عدد مخلوط به کسر',sub:'عدد کامل ضربدر مخرج، به‌علاوهٔ صورت (مخرج ثابت می‌ماند)',n:'نکتهٔ دوم'},
   {y:326,bg:'#f3f0ff',title:'نکتهٔ ۳: کسر به عدد مخلوط',sub:'تقسیم صورت بر مخرج ← خارج‌قسمت عدد کامل، باقی‌مانده صورت (کوچک‌تر از مخرج)',n:'نکتهٔ سوم'}
  ];
  var cards=notes.map(function(nt){
   var c=K.card(sv,layer,650,72,{stroke:'#adb5bd',r:16});K.at(c,380,nt.y);
   K.rr(c,-325,-36,650,72,16,nt.bg,'#dee2e6',2);
   T(c,0,-12,nt.title,{size:19,w:900,fill:C.ink});
   T(c,0,16,nt.sub,{size:15,w:700,fill:'#495057'});
   return c;
  });
  var bye=K.card(sv,layer,560,76,{stroke:'#17614f',r:18});K.at(bye,380,438);
  K.rr(bye,-280,-38,560,76,18,'#17614f','none',0);
  T(bye,0,-10,'همهٔ تمرین‌های صفحه‌های ۴۰ تا ۴۵ کامل شد!',{size:18,w:900,fill:'#ffe066'});
  T(bye,0,18,'خسته نباشی! آموزگارت، مهدی شریفیان',{size:20,w:900,fill:'#fff'});
  var b1=K.burst(layer,16);
  return function(t,P,x){
   frame(P,x);
   notes.forEach(function(nt,i){op(cards[i],cue(P,cx,0,nt.n));});
   var bp=cue(P,cx,0,'خسته نباشی');
   op(bye,bp);
   b1.set(380,438,bp>0&&bp<1?bp:0);
  };
 }

 return {lessonIntro:lessonIntro,axis:axis,strips:strips,convert:convert,class1:class1,class2:class2,connect:connect,bread:bread,divide:divide,compare:compare,ex1Axis:ex1Axis,ex2MixedToFrac:ex2MixedToFrac,ex3FracToMixed:ex3FracToMixed,ex4GreaterThan:ex4GreaterThan,ex5CompareSigns:ex5CompareSigns,ex6TrueFalse:ex6TrueFalse,ex7MilkGlasses:ex7MilkGlasses,ex8SortSeven:ex8SortSeven,lessonOutro:lessonOutro};
});
