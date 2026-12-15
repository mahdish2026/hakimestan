/* پیش‌نمایش منتشرنشده؛ زمان عبارت‌ها تقریبی است و باید بازبینی شود. */
MATHFILM.anims(function(K){
 'use strict';
 function ratio(sv,cx){
  var sc=cx.scene,board=K.board(sv),root=K.g(sv),visual=K.g(root),steps=K.g(root);
  var head=K.chip(sv,root,sc.name,{size:20,bg:K.C.teal,fill:'#fff',stroke:'none'});
  var labels={methods:'چهار روش برای برابری ۴/۶ و ۸/۱۲',numbers:'در هر قسمت به ترتیب نسبت توجه کن',ratios:'دو نسبت ۱۲/۲۰ و ۱۸/۳۰ را مقایسه کن',blanks:'نسبت‌های مساوی را کامل کن',three:'نسبت‌های مساوی ۳/۴ را پیدا کن'};
  var caption=K.chip(sv,visual,labels[sc.visual],{size:18,bg:'#fff3bf',fill:K.C.ink,stroke:'none'});
  if(sc.visual==='methods'){
   for(var i=0;i<6;i++)K.rr(visual,230+i*50,145,49,48,1,i<4?'#ffd080':'#fff','#e67700',2);
   for(var j=0;j<12;j++)K.rr(visual,230+j*25,215,24,48,1,j<8?'#ffd080':'#fff','#e67700',2);
  }
  if(sc.visual==='three')for(var k=0;k<4;k++)K.rr(visual,240+k*70,165,69,68,1,k<3?'#b2f2bb':'#fff','#2b8a3e',2);
  var cards=sc.steps.map(function(s,i){return K.chip(sv,steps,s,{size:s.length>65?14:s.length>48?16:19,bg:i===sc.steps.length-1?'#d3f9d8':'#e7f5ff',fill:K.C.ink,stroke:'none'});});
  return function(t,P,x){
   board.set(x.clk);K.pop(head,380,55,P(0,0,.6));
   var solving=t>=x.cues[1];K.op(visual,solving?0:1);K.op(steps,solving?1:0);
   K.pop(caption,380,(sc.visual==='methods'||sc.visual==='three')?330:230,P(0,.05,.6));
   cards.forEach(function(card,i){K.pop(card,380,145+i*83,P(1,K.when(cx,1,sc.needles[i]),.7));});
  };
 }
 return {ratio:ratio};
});
