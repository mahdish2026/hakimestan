/* پیش‌نویس الگوهای هندسی. خط‌های قرمز تنها مرز بیرونی‌اند؛ بازبینی شنیداری لازم است. */
MATHFILM.anims(function(K){
 'use strict';var C=K.C,g=K.g,S=K.S,T=K.T,op=K.op,pop=K.pop,cl=K.cl;
 function frame(sv,cx){var bd=K.board(sv),intro=g(sv),body=g(sv),art=K.art(sv,cx.art,{book:1}),title=K.chip(sv,sv,cx.scene.name,{size:24,bg:C.teal,fill:'#fff',stroke:'none'});return{intro:intro,body:body,draw:function(t,P,x){bd.set(x.clk);pop(title,380,68,P(0,0,.7));art.set(1,t);op(art.g,1-cl((t-(x.cues[0]+5))/.6));var st=x.cues[1]!=null&&t>=x.cues[1];op(intro,st?0:1);op(body,st?1:0);}};}
 function tag(sv,p,s,ltr,size){return K.chip(sv,p,s,{size:size||20,ltr:!!ltr,bg:'#e7f5ff',fill:C.ink,stroke:'none'});}
 function progress(P,cx,s){return P(1,K.when(cx,1,s),1);}
 /* grid cells plus boundary only (interior shared edges never highlighted). */
 function shape(parent,n,size,stair){
  var group=g(parent),cells={},edges=[];
  for(var row=0;row<n;row++)for(var col=0;col<(stair?row+1:n);col++){
   var x=stair?n-row-1+col:col;cells[x+','+row]=true;
   K.rr(group,x*size,row*size,size,size,1,'#fff','#afc9d0',1.5);
  }
  // Orient every outside edge clockwise. Ordering connected endpoints means the
  // red stroke follows the actual perimeter rather than jumping between cells.
  Object.keys(cells).forEach(function(k){
   var p=k.split(',').map(Number),x=p[0],y=p[1];
   [[0,-1,x,y,x+1,y],[1,0,x+1,y,x+1,y+1],[0,1,x+1,y+1,x,y+1],[-1,0,x,y+1,x,y]].forEach(function(e){
    if(!cells[(x+e[0])+','+(y+e[1])]) edges.push({x1:e[2],y1:e[3],x2:e[4],y2:e[5]});
   });
  });
  var byStart={};edges.forEach(function(e){byStart[e.x1+','+e.y1]=e;});
  var ordered=[],edge=edges[0];
  for(var i=0;i<edges.length;i++){
   ordered.push(edge);edge=byStart[edge.x2+','+edge.y2];
  }
  var lines=ordered.map(function(e){return S(group,'line',{x1:e.x1*size,y1:e.y1*size,x2:e.x2*size,y2:e.y2*size,stroke:'#e03131','stroke-width':4,'stroke-linecap':'round','stroke-dasharray':size,'stroke-dashoffset':size});});
  return {g:group,set:function(p){lines.forEach(function(e,i){e.setAttribute('stroke-dashoffset',size*(1-cl(p*lines.length-i)));});}};
 }
 function compare(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'فقط ضلع‌های بیرونی را بشمار',false,24),items=[shape(z.body,2,45,true),shape(z.body,2,45,false),shape(z.body,3,30,true),shape(z.body,3,30,false)],labels=['۸ سانتی‌متر','۸ سانتی‌متر','۱۲ سانتی‌متر','۱۲ سانتی‌متر'].map(function(t){return tag(sv,z.body,t,false,18);});var trigger=['در جفت اول','مربع دو در دو','در جفت دوم','مربع سه در سه'];return function(t,P,x){z.draw(t,P,x);pop(q,380,275,P(0,.2,.8));items.forEach(function(a,i){K.at(a.g,95+i*170,210);a.set(progress(P,cx,trigger[i]));pop(labels[i],140+i*170,380,progress(P,cx,trigger[i]));});};}
 function steps(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'محیط پله‌ها را بشمار',false,24),items=[1,2,3,4,5].map(function(n){return shape(z.body,n,22,true);});var vals=['۴','۸','۱۲','۱۶','۲۰'].map(function(a){return tag(sv,z.body,a,true,23);}),needles=['شکل اول چهار','شکل دوم هشت','شکل سوم دوازده','شکل چهارم شانزده','محیط شکل پنجم بیست'];var rule=tag(sv,z.body,'محیط = شمارهٔ شکل × ۴',false),ten=tag(sv,z.body,'۴ × ۱۰ = ۴۰',true),nine=tag(sv,z.body,'۳۶ ÷ ۴ = ۹',true);return function(t,P,x){z.draw(t,P,x);pop(q,380,275,P(0,.2,.8));items.forEach(function(a,i){var p=progress(P,cx,needles[i]);K.at(a.g,50+i*140,175+(5-(i+1))*22);a.set(p);pop(vals[i],65+i*140,320,p);});pop(rule,380,375,progress(P,cx,'چهار برابر شماره'));pop(ten,245,435,progress(P,cx,'چهار ضربدر ده'));pop(nine,515,435,progress(P,cx,'سی و شش را بر چهار'));};}
 function pyramid(sv,cx){var z=frame(sv,cx),q=tag(sv,z.intro,'مرز بیرونی پله‌های هرمی',false,24),groups=[];[1,2,3].forEach(function(n){var group=g(z.body),sz=36;for(var row=0;row<n;row++)for(var c=0;c<=row;c++){var xx=(n-row-1)*sz/2+c*sz;K.rr(group,xx,row*sz,sz,sz,1,'#fff','#a6c7d1',1.5);}var points=[[n*sz/2-sz/2,0],[n*sz/2+sz/2,0]];for(var j=0;j<n;j++){points.push([n*sz/2+sz/2+j*sz/2,(j+1)*sz]);if(j<n-1)points.push([n*sz/2+sz/2+(j+1)*sz/2,(j+1)*sz]);}points.push([0,n*sz]);for(var j=n-1;j>=0;j--){points.push([(n-j-1)*sz/2,j*sz]);if(j>0)points.push([(n-j)*sz/2,j*sz]);}var length=0;for(var k=1;k<points.length;k++)length+=Math.hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1]);var poly=S(group,'polyline',{points:points.map(function(p){return p.join(',');}).join(' '),fill:'none',stroke:'#e03131','stroke-width':4,'stroke-linejoin':'round','stroke-dasharray':length,'stroke-dashoffset':length});groups.push({g:group,poly:poly,length:length});});var labs=['۴','۸','۱۲'].map(function(a){return tag(sv,z.body,a,true,23);}),ns=['شکل اول محیط','روی هم هشت','محیط دوازده'],rule=tag(sv,z.body,'محیط = شمارهٔ شکل × ۴',false);return function(t,P,x){z.draw(t,P,x);pop(q,380,275,P(0,.2,.8));groups.forEach(function(o,i){K.at(o.g,135+i*200,180+(2-i)*36);var p=progress(P,cx,ns[i]);o.poly.setAttribute('stroke-dashoffset',o.length*(1-p));pop(labs[i],155+i*200,345,p);});pop(rule,380,425,progress(P,cx,'چهار برابر شماره شکل'));};}
 function matches(kind){return function(sv,cx){
  var z=frame(sv,cx),tri=kind==='triangles',n=tri?5:7,q=tag(sv,z.intro,tri?'هر مثلث سه چوب جداگانه دارد':'هر خانه شش چوب جداگانه دارد',false,24),items=[];
  var gap=tri?140:100,start=tri?100:80,width=tri?16:13;
  // هر ستون واقعاً همان تعداد مثلث یا خانه را دارد؛ یک نماد نمایندهٔ چند شکل نیست.
  for(var i=0;i<n;i++){
   var group=g(z.body),members=[],count=i+1;
   for(var j=0;j<count;j++){
    var node=g(group),path=tri?'M 0 16 L 8 0 L 16 16 Z':'M 0 9 L 5 1 L 10 9 M 0 9 L 10 9 L 10 20 L 0 20 Z';
    S(node,'path',{d:path,fill:'none',stroke:'#bf713c','stroke-width':tri?2.3:1.8,'stroke-linejoin':'round','stroke-linecap':'round'});
    K.at(node,j*width,0);members.push(node);
   }
   K.at(group,start+i*gap-(count*width)/2,230);items.push({g:group,members:members});
  }
  var vals=(tri?['۳','۶','۹','۱۲','۱۵']:['۶','۱۲','۱۸','۲۴','۳۰','۳۶','۴۲']).map(function(v){return tag(sv,z.body,v,true,20);});
  var row=tag(sv,z.body,tri?'هر مثلث: ۳ چوب؛ ضلع مشترک ندارند':'هر خانه: ۶ چوب جداگانه',false,20),rule=tag(sv,z.body,tri?'شمارهٔ شکل × ۳':'شمارهٔ شکل × ۶',false),result=tag(sv,z.body,tri?'۱۰ × ۳ = ۳۰':'۷ × ۶ = ۴۲',true),extra=tag(sv,z.body,tri?'۱۶ مضرب ۳ نیست':'افزودن ۶ یا ضرب در ۶',false);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,275,P(0,.2,.8));var build=P(1,K.when(cx,1,tri?'شکل‌های یک تا پنج':'جدول شکل‌های یک تا هفت'),5);
   items.forEach(function(v,i){var p=cl(build*n-i);v.members.forEach(function(el,j){op(el,cl(p*v.members.length-j));});pop(vals[i],start+i*gap,320,p);});
   pop(row,380,165,progress(P,cx,tri?'سه چوب لازم':'شش چوب جدا'));pop(rule,380,380,progress(P,cx,tri?'سه برابر شماره':'شش تا به عدد قبلی'));pop(result,250,440,progress(P,cx,tri?'ده ضربدر سه':'هفت ضربدر شش'));pop(extra,520,440,progress(P,cx,tri?'شانزده میان':'هر دو روش درست'));
  };
 };}
 // ص۳۱: هر خانه شش چوب جدا؛ جمع پیاپی را با ضرب مقایسه می‌کنیم.
 function houses(sv,cx){
  var z=frame(sv,cx),q=tag(sv,z.intro,'خانه‌ها چوب مشترک ندارند',false,23),demo=g(z.body),table=g(z.body),method=g(z.body);
  function stick(p,x1,y1,x2,y2,col){var len=Math.hypot(x2-x1,y2-y1),e=S(p,'line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col,'stroke-width':7,'stroke-linecap':'round','stroke-dasharray':len,'stroke-dashoffset':len});return{e:e,len:len};}
  function draw(v,p){v.e.setAttribute('stroke-dashoffset',v.len*(1-cl(p)));}
  var parts=[stick(demo,230,225,310,145,'#1971c2'),stick(demo,310,145,390,225,'#1971c2'),stick(demo,230,225,390,225,'#e67700'),stick(demo,230,225,230,365,'#2f9e44'),stick(demo,390,225,390,365,'#2f9e44'),stick(demo,230,365,390,365,'#9c36b5')];
  var introWords=['۲ چوب سقف','۱ زیر سقف','۲ دیوار','۱ پایین'].map(function(v){return tag(sv,demo,v,false,16);});
  var firstTotal=tag(sv,demo,'۲ + ۱ + ۲ + ۱ = ۶',true,21);
  var homes=[],counts=['۶','۱۲','۱۸','۲۴','۳۰','۳۶','۴۲'];
  for(var i=0;i<7;i++){
   var house=g(table);S(house,'path',{d:'M 0 18 L 16 1 L 32 18 M 0 18 L 32 18 L 32 48 L 0 48 Z',fill:'none',stroke:'#c97842','stroke-width':3,'stroke-linejoin':'round'});
   homes.push({el:house,total:tag(sv,table,counts[i],true,20),index:tag(sv,table,'شکل '+['۱','۲','۳','۴','۵','۶','۷'][i],false,14),step:i?K.flow(sv,table,{x1:75+(i-1)*100+27,y1:195,x2:75+i*100-27,y2:195,bend:-.35,col:'#2b8a3e',w:2,label:'+۶',lltr:true,ls:12}):null});
  }
  // A growing bracket makes it explicit that each total counts the entire prefix,
  // rather than suggesting that the single house above a number costs that many sticks.
  var brace=S(table,'path',{d:'',fill:'none',stroke:'#0b7285','stroke-width':3,'stroke-linecap':'round'});
  var tableTitle=tag(sv,table,'هر خانهٔ تازه: ۶ چوب جدا',false,19),tableNote=tag(sv,table,'هر عدد: چوب‌های همهٔ خانه‌ها تا آنجا',false,17);
  var seqNeedles=['جمعاً شش چوب','در شکل دوم','در شکل سوم','برای شکل چهارم','شکل پنجم سی','شکل ششم سی و شش','شکل هفتم چهل و دو'];
  var methodTitle=tag(sv,method,'روش فاطمه: هر بار ۶ تا اضافه کن',false,19);
  var methodNeedles=['شش، دوازده، هجده','دوازده، هجده، بیست','هجده، بیست و چهار','بیست و چهار، سی','سی، سی و شش','سی و شش، چهل و دو','چهل و دو. سعیده'];
  var groups=counts.map(function(v,i){return {six:tag(sv,method,'۶',true,19),total:tag(sv,method,v,true,19),arrow:i?K.flow(sv,method,{x1:75+(i-1)*100+23,y1:300,x2:75+i*100-23,y2:300,bend:-.4,col:'#1971c2',w:2,label:'+۶',lltr:true,ls:12}):null,fly:K.fly(sv,method,'۶',{size:14,bg:'#fff3bf'})};});
  var methodOther=tag(sv,method,'روش سعیده: ۷ دستهٔ ۶ تایی',false,19),multiply=tag(sv,method,'۷ × ۶ = ۴۲',true,24),both=tag(sv,method,'دو روش، یک پاسخ',false,19);
  return function(t,P,x){
   z.draw(t,P,x);pop(q,380,275,P(0,.2,.8));
   var toTable=P(1,K.when(cx,1,'در شکل دوم'),.5),toMethod=P(2,0,.5);
   op(demo,(1-toTable)*(1-toMethod));op(table,toTable*(1-toMethod));op(method,toMethod);
   var roof=P(1,K.when(cx,1,'دو چوب سقف'),1.1),top=P(1,K.when(cx,1,'یک چوب زیر سقف'),.8),walls=P(1,K.when(cx,1,'دو چوب دیوار'),1.1),base=P(1,K.when(cx,1,'یک چوب پایین'),.8);
   [cl(roof*2),cl(roof*2-1),top,cl(walls*2),cl(walls*2-1),base].forEach(function(p,i){draw(parts[i],p);});
   [roof,top,walls,base].forEach(function(p,i){pop(introWords[i],525,170+i*60,p);});pop(firstTotal,310,430,P(1,K.when(cx,1,'جمعاً شش چوب'),.7));
   var endX=91;
   homes.forEach(function(h,i){var p=P(1,K.when(cx,1,seqNeedles[i]),.8);pop(h.el,59+i*100,215,p);pop(h.total,75+i*100,325,p);pop(h.index,75+i*100,370,p);if(h.step)h.step.set(p);if(i>0)endX+=100*p;});
   brace.setAttribute('d','M59 278 v10 H'+endX.toFixed(1)+' v-10');
   pop(tableTitle,380,140,toTable);pop(tableNote,380,430,toTable);
   pop(methodTitle,380,135,P(2,K.when(cx,2,'فاطمه از شش شروع'),.7));
   groups.forEach(function(o,i){var p=P(2,K.when(cx,2,methodNeedles[i]),.65);pop(o.six,75+i*100,210,p);pop(o.total,75+i*100,315,p);if(o.arrow)o.arrow.set(p);var collect=P(2,K.when(cx,2,'سعیده هفت خانه'),1.2);o.fly.set(collect,75+i*100,210,380,435,70);});
   pop(methodOther,380,385,P(2,K.when(cx,2,'سعیده هفت خانه'),.7));pop(multiply,380,455,P(2,K.when(cx,2,'هفت ضربدر شش'),.8));pop(both,380,515,P(2,K.when(cx,2,'هر دو روش یک جواب'),.8));
  };
 }

 return {compare:compare,steps:steps,pyramid:pyramid,triangles:matches('triangles'),houses:houses};
});
