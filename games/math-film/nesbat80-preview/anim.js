/* پیش‌نمایش منتشرنشده؛ زمان عبارت‌ها تقریبی است. */
MATHFILM.anims(function(K){
 'use strict';
 function ratio(sv,cx){
  var sc=cx.scene,board=K.board(sv),root=K.g(sv),visual=K.g(root),steps=K.g(root);
  var head=K.chip(sv,root,sc.name,{size:20,bg:K.C.teal,fill:'#fff',stroke:'none'});
  var message=sc.visual==='methods'?'چهار شکل کتاب را با هم مقایسه کن':sc.visual==='rect'?'طول ۶ و عرض ۲؛ چاشنی ۳، ۱ و ۲ قاشق':sc.visual==='snail'?'۴۸ متر در ۴ ساعت':sc.visual==='shapes'?'۴ مثلث و ۳ مربع؛ فاصله‌ها را بشمار':'شکل‌ها و جدول بازی‌ها را در کتاب ببین';
  var caption=K.chip(sv,visual,message,{size:18,bg:'#fff3bf',fill:K.C.ink,stroke:'none'});
  if(sc.visual==='methods'){
   // Four different denominators/representations; keep each example distinct as in the book.
   var panels=[{x:390,y:95,name:'علی',kind:'parts'},{x:70,y:95,name:'اشکان',kind:'strips'},{x:390,y:220,name:'ناصر',kind:'all'},{x:70,y:220,name:'پرویز',kind:'cubes'}];
   panels.forEach(function(p){
    var group=K.g(visual,{'data-ratio-method':p.name});
    K.rr(group,p.x,p.y,300,108,12,'#fff','#dbeafe',2);
    K.T(group,p.x+150,p.y+18,p.name,{size:17,fill:K.C.teal});
    if(p.kind==='strips'){
     [2,3].forEach(function(count,row){
      K.T(group,p.x+60,p.y+42+row*23,row?'ب':'الف',{size:14});
      for(var j=0;j<count;j++)K.rr(group,p.x+90+j*31,p.y+34+row*23,30,18,1,'#d0ebff','#1971c2',2);
     });
    }else{
     var count=p.kind==='all'?3:5;
     for(var j=0;j<count;j++){
      var xx=p.x+68+j*33;K.rr(group,xx,p.y+47,31,30,1,j<2?'#a9e34b':'#fff','#5c940d',2);
      if(p.kind==='cubes')K.S(group,'path',{d:'M'+xx+' '+(p.y+47)+' l8 -6 h31 l-8 6 M'+(xx+31)+' '+(p.y+47)+' v30 l8 -6 v-30',fill:'none',stroke:'#5c940d','stroke-width':1.5});
     }
    }
    K.T(group,p.x+150,p.y+94,p.kind==='all'?'۲ رنگی از ۳ شکل':p.kind==='strips'?'طول الف به طول ب':'۲ رنگی در برابر ۳ بی‌رنگ',{size:14,fill:K.C.ink});
   });
  }
  if(sc.visual==='area'){
   K.rr(visual,85,115,590,185,14,'#fff','#dbeafe',2);
   K.S(visual,'image',{href:cx.base+'img/p81-shapes.jpg',x:110,y:125,width:540,height:165,preserveAspectRatio:'xMidYMid meet','data-p81-shapes':''});
  }
  if(sc.visual==='rect'){
   K.rr(visual,235,130,290,100,0,'#ffa8a8','#e03131',3);
   K.T(visual,380,118,'۶',{size:24,fill:K.C.ink});K.T(visual,218,182,'۲',{size:24,fill:K.C.ink});
  }
  if(sc.visual==='shapes'){
   for(var i=0;i<4;i++){var x=195+i*56;K.S(visual,'path',{d:'M'+x+' 205 l22 -43 l22 43 Z',fill:'#e7f5ff',stroke:'#1971c2','stroke-width':3});}
   for(var j=0;j<3;j++)K.rr(visual,430+j*56,162,42,42,0,'#ebfbee','#2b8a3e',3);
  }
  var cards=sc.steps.map(function(s,i){return K.chip(sv,steps,s,{size:s.length>65?14:s.length>48?16:19,bg:i===sc.steps.length-1?'#d3f9d8':'#e7f5ff',fill:K.C.ink,stroke:'none'});});
  return function(t,P,x){
   board.set(x.clk);K.pop(head,380,55,P(0,0,.6));
   var solving=t>=x.cues[1];K.op(visual,solving?0:1);K.op(steps,solving?1:0);
   K.pop(caption,380,sc.visual==='methods'?380:(sc.visual==='rect'||sc.visual==='shapes'||sc.visual==='area')?330:230,P(0,.05,.6));
   cards.forEach(function(card,i){K.pop(card,380,145+i*83,P(1,K.when(cx,1,sc.needles[i]),.7));});
  };
 }
 return {ratio:ratio};
});
