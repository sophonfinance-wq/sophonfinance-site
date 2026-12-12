// Regression coverage for fictional source selection and accounting controls.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../engines/demo.js',import.meta.url),'utf8');
const more=readFileSync(new URL('../engines/demo-more.js',import.meta.url),'utf8');
function calc(slug,values){const ctx={window:{},document:{body:{dataset:{demo:slug}}},Intl};vm.createContext(ctx);vm.runInContext(more,ctx);vm.runInContext(source.slice(0,source.indexOf("$('eyebrow').textContent"))+'globalThis.calculate=calculate;})();',ctx);return ctx.calculate({...Object.fromEntries((ctx.window.F1_MORE[slug]?.spec.inputs||[]).map(([id,,,value])=>[id,value])),...values});}
export function run(){let pass=0;const test=(fn)=>{fn();pass++;};
for(const slug of ['workpaper','investor','close','triangulate','expense','rollforward'])for(const period of ['2026-09-30','2026-12-31'])test(()=>{const d=calc(slug,{period});assert.equal(d.checks[0].label,'Source availability');assert.equal(d.checks[0].pass,false);assert.match(d.rows[0][1],/No fictional source data/);assert(!d.rows.flat().some(x=>String(x).includes('$')));});
for(const period of ['2026-10-01','2026-10-30','2026-10-31'])test(()=>{const d=calc('workpaper',{period,materiality:5000});assert.equal(d.stats[0],'$290,000.00');assert.equal(d.stats[1],'-$18,250.00');assert.equal(d.checks.at(-1).left,2);assert.equal(d.checks.at(-1).pass,false);});
test(()=>{const d=calc('workpaper',{period:'2026-10-31',materiality:6000});assert.equal(d.stats[2],'-$12,400.00');const r=d.rows.at(-1);assert.equal(r[4],'$0.00');assert.equal(r[5],'-$12,400.00');assert.equal(r[6],'-$5,850.00');assert.equal(r[7],'-$12,400.00');});
for(const ownership of [0,33.33,50,100])test(()=>{const oct=calc('investor',{period:'2026-10',ownership}),nov=calc('investor',{period:'2026-11',ownership});assert.equal(oct.rows.at(-1)[2],nov.rows[6][2]);if(ownership===50)assert.equal(oct.stats[2],'$696,200.00');assert(!JSON.stringify(oct).includes('-$0.00'));});
test(()=>{const d=calc('close',{period:'2026-10',threshold:5000});assert.equal(d.stats[0],'6/8 complete');assert.equal(d.rows[6][2],'$86,410.00');assert.match(d.rows[3][4],/Dr Warranty expense.*Cr Warranty reserve/);assert.equal(d.checks.at(-1).left,1825000);assert.equal(d.checks.at(-1).difference,0);});
for(const [tolerance,exceptions] of [[0,'2'],[20,'1'],[100,'1']])test(()=>{const d=calc('triangulate',{period:'2026-10',tolerance});assert.equal(d.stats[2],exceptions);assert.match(d.checks[0].detail,/Observed variance \$20.00/);});
for(const [mealCap,flags] of [[151.96,'1 held'],[151.97,'0 held'],[200,'0 held']])test(()=>{const d=calc('expense',{period:'2026-10',mealCap});assert.equal(d.stats[2],flags);assert.equal(d.stats[1],'$482.37');});
test(()=>{const d=calc('rollforward',{period:'2026-10',threshold:5000});assert.equal(d.stats[0],'$4,053,000.00');assert.equal(d.stats[1],'$4,053,000.00');assert.equal(d.rows.at(-2)[1],'$2,573,000.00');assert.equal(d.rows.at(-2)[2],'$3,911,000.00');assert.equal(d.rows.at(-1)[3],'-$3,911,000.00');assert.equal(d.checks[3].left,10);assert(d.checks.slice(4).every(c=>c.pass));assert.equal(d.rows[3][5],'$173,000.00');});
test(()=>{const d=calc('provision',{pretax:0});assert(!/NaN|Infinity/.test(JSON.stringify(d)));assert(d.stats.includes('N/A'));});
test(()=>{const d=calc('stockcomp',{period:'2026-11'});assert.equal(d.stats[0],'$55,610.42');assert.equal(d.stats[1],'$0.00');});
console.log(`accounting demos: ${pass} passed, 0 failed`);return{pass,fail:0};}
if(process.argv[1]===new URL(import.meta.url).pathname)run();
