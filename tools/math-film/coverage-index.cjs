/* Inventory of pages and scene metadata, NOT a claim of coverage or correctness. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('math-learning.html','utf8');
const films=[...html.matchAll(/<a\b[^>]*\bdata-film="([^"]+)"[^>]*>/g)].map(x=>x[1]);
const ids=[...new Set(films)];
if(ids.length!==47)throw Error(`Expected 47 school math-film cards, got ${ids.length}`);
const groups=[[12,38],[40,76],[78,102],[103,128],[130,156],[158,184],[186,207]];
const pages=new Map();const add=(p,desc)=>{if(!pages.has(p))pages.set(p,[]);pages.get(p).push(desc)};
for(const id of ids){
 let d;vm.runInNewContext(fs.readFileSync(`games/math-film/${id}/data.js`,'utf8'),{MATHFILM:{data:v=>d=v}});
 for(const s of d.scenes){if(s.card||!Number.isInteger(s.page))continue;add(s.page,`${id}/${s.id}`)}
}
for(const id of [86,88,90]){
 let d;vm.runInNewContext(fs.readFileSync(`games/riazi5/d${id}/data.js`,'utf8'),{OLOOM:{data:v=>d=v}});
 for(const s of d.scenes){let n=Number(String(s.page||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));if(Number.isInteger(n)&&n>0)add(n,`riazi5-p${id}/${s.id}`)}
}
let out='# فهرست اولیهٔ صفحه‌ها و صحنه‌های فیلم ریاضی\n\nمنبع شناسه‌ها فرادادهٔ صحنه‌های فیلم‌های قفسه است. این فهرست خودکار فقط صحنه‌های دارای شمارهٔ صفحهٔ مشخص را نشان می‌دهد؛ خالی بودن الزاماً اثبات غیبت نیست و وجود صحنه به هیچ وجه اثبات حل همهٔ سؤال‌ها، درستی پاسخ یا کیفیت فیلم نیست. برگه‌های معرفی، تصاویر و صفحات چندبخشی باید دستی بررسی شوند. فیلم‌های پیش‌نمایش خارج از قفسه در این فهرست نیستند.\n\n';
let count=0;for(const [idx,[start,end]] of groups.entries()){
 out+=`## فصل ${idx+1}\n\n| صفحهٔ چاپی | شناسهٔ صحنه‌های ثبت‌شده |\n|---:|---|\n`;
 for(let p=start;p<=end;p++){count++;out+=`| ${p} | ${(pages.get(p)||[]).join('، ')||'— بررسی دستی لازم است'} |\n`;}
 out+='\n';
}
out=out.trimEnd()+'\n';
const path='docs/math-film-page-index.md';if(process.argv.includes('--check')){if(!fs.existsSync(path)||fs.readFileSync(path,'utf8')!==out)throw Error('Run node tools/math-film/coverage-index.cjs');console.log(`PASS: ${count} pages indexed against 50 school-shelf cards (metadata only)`)}else{fs.writeFileSync(path,out);console.log(`Wrote ${path}: ${count} pages (metadata only)`)}
