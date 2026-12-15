/* پیش‌نمایش: زمان عبارت‌ها تقریبی است و بازبینی انسانی لازم دارد. */
MATHFILM.anims(function(K){
 'use strict';
 function ratio(sv,cx){
  var sc=cx.scene,board=K.board(sv),g=K.g(sv),visual=K.g(g),steps=K.g(g);
  var head=K.chip(sv,g,sc.name,{size:20,bg:K.C.teal,fill:'#fff',stroke:'none'});
  var caption=K.chip(sv,visual,sc.visual==='strip'?'۳ قسمت رنگی از ۸ قسمت':sc.visual==='grid'?'تعداد دلخواهی از خانه‌ها را رنگ کن':sc.visual==='fruit'?'میوه‌ها را در تصویر کتاب بشمار':sc.visual==='car'?'۴۰۰ کیلومتر در ۵ ساعت':'یک مثال برای گفت‌وگو',{size:18,bg:'#fff3bf',fill:K.C.ink,stroke:'none'});
  if(sc.visual==='strip'||sc.visual==='grid'){
   var cols=sc.visual==='strip'?8:5,rows=sc.visual==='strip'?1:3,n=sc.visual==='strip'?3:0,size=sc.visual==='strip'?45:36;
   for(var i=0;i<cols*rows;i++){var x=380-cols*size/2+(i%cols)*size,y=145+Math.floor(i/cols)*size;K.rr(visual,x,y,size-2,size-2,2,i<n?'#63e6be':'#fff','#1971c2',2);}
  }
  if(sc.visual==='fruit'){
   K.rr(visual,150,96,460,320,16,'#fff','#dbeafe',2);
   var fruit=K.S(visual,'image',{href:cx.base+'img/p79-fruit.jpg',x:180,y:105,width:400,height:300,preserveAspectRatio:'xMidYMid meet'});
   fruit.setAttribute('data-book-fruit','');
  }
  if(sc.visual==='car'){
   K.S(visual,'line',{x1:135,y1:210,x2:625,y2:210,stroke:'#1971c2','stroke-width':5,'stroke-linecap':'round'});
   for(var tick=0;tick<=5;tick++){
    var xx=135+tick*98;K.S(visual,'circle',{cx:xx,cy:210,r:7,fill:tick===0?'#20a087':'#1971c2'});
   }
   var hint=K.chip(sv,visual,'تقسیم مسیر برای محاسبهٔ میانگین',{size:17,bg:'#e7f5ff',fill:K.C.ink,stroke:'none'});K.at(hint,380,280);
  }
  // Keep the model visible after the thinking pause, then color exactly six cells
  // only when the narration offers this particular example.
  var exampleGrid=null,exampleCells=[],exampleLabel=null;
  if(sc.visual==='grid'){
   exampleGrid=K.g(g,{'data-p79-solution-grid':''});
   K.rr(exampleGrid,88,96,584,120,16,'#f8fff9','#b2f2bb',2);
   for(var c=0;c<15;c++){
    var cell=K.rr(exampleGrid,125+(c%5)*33,108+Math.floor(c/5)*33,31,31,2,'#fff','#1971c2',2);
    cell.setAttribute('data-p79-cell',String(c));exampleCells.push(cell);
   }
   exampleLabel=K.chip(sv,exampleGrid,'۶ خانه از ۱۵ خانه؛ یک انتخاب نمونه',{size:17,bg:'#d3f9d8',fill:K.C.ink,stroke:'none'});
   K.at(exampleLabel,475,155);
  }
  var cards=sc.steps.map(function(s,i){return K.chip(sv,steps,s,{size:s.length>55?16:19,bg:i===sc.steps.length-1?'#d3f9d8':'#e7f5ff',fill:K.C.ink,stroke:'none'});});
  return function(t,P,x){
   board.set(x.clk);K.pop(head,380,55,P(0,0,.6));
   var solving=t>=x.cues[1];K.op(visual,solving?0:1);K.op(steps,solving?1:0);
   K.pop(caption,380,sc.visual==='fruit'?455:sc.visual==='car'?355:sc.visual==='grid'?300:260,P(0,.05,.6));
   if(exampleGrid){
    K.op(exampleGrid,solving?1:0);
    var example=P(1,K.when(cx,1,'برای نمونه'),.7);
    exampleCells.forEach(function(cell,i){cell.setAttribute('fill',i<6&&example>.5?'#63e6be':'#fff');});
    K.op(exampleLabel,example);
   }
   cards.forEach(function(card,i){K.pop(card,380,sc.visual==='grid'?250+i*65:145+i*83,P(1,K.when(cx,1,sc.needles[i]),.7));});
  };
 }
 return {ratio:ratio};
});
