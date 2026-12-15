/* پیش‌نمایش غیرمنتشرشده؛ زمان‌بندی تخمینی به بازبینی انسانی نیاز دارد. */
MATHFILM.anims(function(K){
 'use strict';
 function reading(sv,cx){
  var sc=cx.scene,board=K.board(sv),root=K.g(sv),intro=K.g(root),solution=K.g(root);
  var head=K.chip(sv,root,sc.name,{size:19,bg:K.C.teal,fill:'#fff',stroke:'none'});
  var picture=K.S(intro,'image',{href:cx.base+'img/p'+sc.page+'.jpg',x:210,y:92,width:340,height:310,preserveAspectRatio:'xMidYMid meet'});
  picture.setAttribute('data-reading-book','');
  var prompt=K.chip(sv,intro,'اول فکر کن؛ بعد ادامه را بزن',{size:18,bg:'#fff3bf',fill:K.C.ink,stroke:'none'});
  var cards=sc.steps.map(function(s,i){var c=K.chip(sv,solution,s,{size:s.length>60?15:18,bg:i===sc.steps.length-1?'#d3f9d8':'#e7f5ff',fill:K.C.ink,stroke:'none'});c.setAttribute('data-reading-step',String(i));return c;});
  return function(t,P,x){
   board.set(x.clk);K.pop(head,380,52,P(0,0,.6));var solving=t>=x.cues[1];K.op(intro,solving?0:1);K.op(solution,solving?1:0);K.pop(prompt,380,442,P(0,.05,.6));
   cards.forEach(function(c,i){K.pop(c,380,140+i*88,P(1,K.when(cx,1,sc.needles[i]),.7));});
  };
 }
 return {reading:reading};
});
