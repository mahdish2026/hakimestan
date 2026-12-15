/* پیش‌نمایش منتشرنشده؛ زمان عبارت‌ها تقریبی است و باید بازبینی شود. */
MATHFILM.anims(function(K){
 'use strict';
 function ratio(sv,cx){
  var sc=cx.scene,board=K.board(sv),root=K.g(sv),visual=K.g(root),steps=K.g(root);
  var head=K.chip(sv,root,sc.name,{size:20,bg:K.C.teal,fill:'#fff',stroke:'none'});
  var labels={reading:'صفحه‌های خوانده‌شده، ساعت‌ها و طول سایه',triangles:'ضلع‌های مثلث الف و ب را در تصویر مقایسه کن',drink:'در هر ظرف نیمه شربت و نیمه آب است',shapes:'بخش رنگی هر شکل را با کل مقایسه کن',sports:'نسبت تعداد دانش‌آموزان دو مدرسه را پیدا کن'};
  var caption=K.chip(sv,visual,labels[sc.visual],{size:18,bg:'#fff3bf',fill:K.C.ink,stroke:'none'});
  if(sc.visual==='triangles'){
   // Same three side lengths as the book; proportional coordinates preserve the comparison.
   [{x:120,y:255,scale:2,name:'الف',color:'#f76707'}, {x:440,y:255,scale:1,name:'ب',color:'#2b8a3e'}].forEach(function(v){
    var tri=K.g(visual,{'data-book-triangle':v.name});
    var A=[v.x,v.y],B=[v.x+90*v.scale,v.y-25*v.scale],C=[v.x+79*v.scale,v.y-78*v.scale];
    K.S(tri,'polygon',{points:A.join(',')+' '+B.join(',')+' '+C.join(','),fill:'#fff',stroke:v.color,'stroke-width':3});
    K.T(tri,v.x+45*v.scale,v.y+16,'ضلع دیگر: '+(v.scale===2?'۱۰':'۵'),{size:15});
    K.T(tri,v.x+20*v.scale,v.y-45*v.scale,'بزرگ: '+(v.scale===2?'۱۲':'۶'),{size:15});
    K.T(tri,v.x+101*v.scale,v.y-52*v.scale,'کوچک: '+(v.scale===2?'۶':'۳'),{size:15});
    K.T(tri,v.x+45*v.scale,v.y+40,'مثلث '+v.name,{size:17,fill:v.color});
   });
  }
  if(sc.visual==='drink'){
   K.rr(visual,190,165,95,120,8,'#fff','#1971c2',3);K.rr(visual,194,225,87,56,4,'#74c0fc','#1971c2',1);
   K.rr(visual,415,115,155,170,8,'#fff','#1971c2',3);K.rr(visual,419,200,147,81,4,'#74c0fc','#1971c2',1);
  }
  if(sc.visual==='shapes'){
   for(var i=0;i<4;i++)K.rr(visual,120+i*43,175,42,55,1,i<3?'#ffd080':'#fff','#e67700',2);
   for(var j=0;j<8;j++)K.rr(visual,410+j*26,175,25,55,1,j<6?'#ffd080':'#fff','#e67700',2);
  }
  var cards=sc.steps.map(function(s,i){return K.chip(sv,steps,s,{size:s.length>65?14:s.length>48?16:19,bg:i===sc.steps.length-1?'#d3f9d8':'#e7f5ff',fill:K.C.ink,stroke:'none'});});
  return function(t,P,x){
   board.set(x.clk);K.pop(head,380,55,P(0,0,.6));
   var solving=t>=x.cues[1];K.op(visual,solving?0:1);K.op(steps,solving?1:0);
   K.pop(caption,380,(sc.visual==='drink'||sc.visual==='shapes'||sc.visual==='triangles')?350:230,P(0,.05,.6));
   cards.forEach(function(card,i){K.pop(card,380,145+i*83,P(1,K.when(cx,1,sc.needles[i]),.7));});
  };
 }
 return {ratio:ratio};
});
