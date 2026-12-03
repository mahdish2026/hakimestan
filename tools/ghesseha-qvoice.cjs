/* متن گفتاری صدای سؤال‌های شهر قصه‌ها (سؤال و گزینه‌ها: راوی voice-06 · توضیح ‎-w‎: حکیم voice-04).
   node tools/ghesseha-qvoice.cjs [out.json] → فهرست کلیدها و متن‌ها؛ نمادها و پرانتزها به زبان گفتاری برگردانده می‌شوند. */
global.window={};require(require('path').join(__dirname,'..','games/shahr-ghesseha/data.js'));const D=window.GhessehaData;
const L=['الف','بِ','جیم','دال'];
const fix={ // متن گفتاری برای جاهایی که نماد یا پرانتز دارند
 's03-t2-w':'روزگار از «روز» و «گار» ساخته شده است. بقیه با «گر» ساخته شده‌اند.',
 's01-t1-w':'متضادِ تاریک، روشن است. دقّت کن: «سیاه» و «تیره» هم‌معنیِ تاریک‌اند، نه متضادِ آن.',
 's17-t2-w':'سور یعنی جشن و مهمانی.',
 's06-t1-w':'چون در پایانِ سرود می‌خوانیم: پاینده، مانی و جاودان.',
 's15-t0-w':'کاج همسایه گفت: شاید این اتّفاق هم روزی ناگهان، از برای من افتاد.',
 's16-t0-w':'این جملهٔ طبیب در درس است: خوب دیدن، خوب گوش دادن و فکر کردن، سرآغاز دانایی است.',
 's09-t2-w':'در شعر آمده است: اتّحاد، اتّفاق، رمز پیروزی است.',
 's12-t2-w':'فردوسی نزدیک به سی سال برای سرودن شاهنامه تلاش کرد.',
 's07-t1-w':'این قصه در صفحهٔ ۶۴ است، پس از متن آریوبرزن. دقّت کن: درس آزادِ هفت، فقط صفحه‌های ۵۵ و ۵۶ است.',
 's07-t0-w':'درس هفت، فرهنگ بومی یک؛ و درس دوازده، فرهنگ بومی دو.',
};
const say=(t)=>String(t)
 .replace(/\(عج\)/g,'عجّل الله تعالی فرجه').replace(/تله[:!]\s*/g,'دقّت کن: ')
 .replace(/\s*\/\s*/g,'، ').replace(/\.\.\.|…/g,'').replace(/\s*\(([^)]*)\)/g,'، $1،').replace(/،\s*،/g,'،').replace(/،\s*([.؟!؛»]|$)/g,'$1').replace(/\.»/g,'»').replace(/([؟!])\s*\./g,'$1').replace(/ـ/g,'')
 .replace(/\s+/g,' ').trim();
const items=[];
D.stations.forEach(s=>{
 (s.games||[]).forEach((g,gi)=>{ if(g.type!=='choose')return; const who=/گوینده/.test(g.ask);
  g.qs.forEach((q,i)=>{const k=s.id+'-g'+gi+'q'+i;
   items.push({k,role:'q',t:(who?'چه کسی گفت؟ ':'')+say(q.q)+(who?'':'')+'\nگزینه‌ها: '+q.options.map(say).join('؛ ').replace(/[.]$/,'')+'.'});
   items.push({k:k+'-w',role:'w',t:fix[k+'-w']||say(q.why)});});});
 (s.trap||[]).forEach((q,i)=>{const k=s.id+'-t'+i;
   items.push({k,role:'q',t:say(q.q)+'\n'+q.options.map((o,j)=>L[j]+'، '+say(o).replace(/[.]$/,'')+(/[؟!]$/.test(say(o))?'':'.')).join(' ')});
   items.push({k:k+'-w',role:'w',t:fix[k+'-w']||say(q.why)});});
});
const out=process.argv[2]; if(out) require('fs').writeFileSync(out,JSON.stringify(items,null,1));
for(const r of ['q','w']){const it=items.filter(x=>x.role===r);console.log(r,it.length,it.reduce((a,x)=>a+x.t.length+2,0));}
