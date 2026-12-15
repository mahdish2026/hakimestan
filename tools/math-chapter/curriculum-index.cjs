/* Build an item-by-item topic index, not a proof that an authored item appears verbatim in the book. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
// Each entry gives a starting question number and printed-page range. The next
// entry (or question 21) ends that range. Assignments were made by subject.
const refs={
 1:[[1,'۱۳–۲۳'],[11,'۲۵–۲۹'],[16,'۳۰–۳۶']],
 2:[[1,'۴۰–۴۵'],[3,'۶۹–۷۱'],[5,'۴۰–۴۵، ۶۹–۷۱'],[6,'۴۶–۵۲'],[11,'۵۳–۵۸، ۶۶–۶۸'],[16,'۵۹–۶۵']],
 3:[[1,'۷۸–۸۷'],[6,'۸۸–۹۲'],[11,'۹۳–۹۷']],
 4:[[1,'۱۰۳–۱۱۲'],[6,'۱۱۳–۱۱۷'],[11,'۱۱۳–۱۲۳'],[16,'۱۱۸–۱۲۳، ۱۵۸–۱۶۴']],
 5:[[1,'۱۳۱–۱۳۸'],[11,'۱۳۹–۱۴۶'],[16,'۱۴۷–۱۵۲']],
 6:[[1,'۱۵۸–۱۶۴'],[6,'۱۶۵–۱۶۹'],[11,'۱۷۰–۱۷۶'],[16,'۱۷۷–۱۸۱']],
 7:[[1,'۱۸۶–۱۹۲'],[6,'۱۹۳–۱۹۶'],[11,'۱۹۷–۲۰۲']]
};
const clean=s=>String(s).replace(/\|/g,'\\|').replace(/\s+/g,' ').trim();
let out='# فهرست موضوعی تک‌تک سؤال‌ها و مراحل ریاضی پنجم\n\nمنبع: `books/riazi-5.pdf`؛ شماره‌ها چاپی‌اند. سؤال‌ها تألیفی‌اند و جدول فقط **محدودهٔ موضوع مرتبط** را نشان می‌دهد؛ مدرک وجود همان سؤال یا بازبینی مستقل همهٔ صفحه‌ها و پاسخ‌ها نیست. ارجاع مراحل از مشخصهٔ صفحه در دادهٔ بازی آمده و بعضی بازی‌ها چند مبحث دارند.\n\n';
for(let n=1;n<=7;n++){
 let d;vm.runInNewContext(fs.readFileSync(path.join(root,`games/math-chapter/ch${n}.js`),'utf8'),{MATHCH:{define:v=>d=v}});
 if(d.quiz.length!==20 || d.games.length!==4)throw Error(`chapter ${n}: unexpected content`);
 out+=`## فصل ${n}: ${d.chapterName}\n\n### آزمون\n\n| شماره | سؤال | صفحات موضوع مرتبط |\n|---:|---|---|\n`;
 d.quiz.forEach((q,i)=>{const r=refs[n].filter(x=>x[0]<=i+1).at(-1);out+=`| ${i+1} | ${clean(q.q)} | ${r[1]} |\n`;});
 out+='\n### بازی‌های کوتاه\n\n| بازی و مرحله | صورت مرحله | صفحات درج‌شده در بازی |\n|---|---|---|\n';
 for(const game of d.games){if(game.rounds.length!==4)throw Error(`chapter ${n}: unexpected rounds`);game.rounds.forEach((r,i)=>out+=`| ${clean(game.title)} ـ ${i+1} | ${clean(r.prompt)} | ${clean(game.pages)} |\n`);}
 out+='\n';
}
out=out.trimEnd()+'\n';
const dest=path.join(root,'docs/math-chapter-item-index.md');
if(process.argv.includes('--check')){if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==out)throw Error('Run node tools/math-chapter/curriculum-index.cjs to update item index');console.log('PASS: 140 quiz items and 112 rounds indexed');}
else {fs.writeFileSync(dest,out);console.log('Wrote docs/math-chapter-item-index.md: 140 quiz items, 112 rounds');}
