import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const root=new URL('../site/pre1031/',import.meta.url);
const src=readFileSync(new URL('index.html',root),'utf8');
const modules=[...src.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1].split("?")[0]).filter(x=>x!=='ui.js');
const env=vm.createContext({});
const {sections,stats,breakdown,followups,calcItems,draws,practiceRows}=vm.runInContext(
 modules.map(f=>readFileSync(new URL(f,root),'utf8')).join('\n')+
 '\n;({sections,stats,breakdown,followups,calcItems,practiceRows,draws:{pre:preArt,upper:upperArt,middle:middleArt,lower:lowerArt}})',env);
const ix=n=>Array.from({length:n},(_,i)=>i);
for(const [id,form] of Object.entries(sections)){
 const pre=id==='pre', len=pre?41:25;
 assert.equal(form.data.length,25);
 assert.equal(form.sets.reduce((a,b)=>a+b),25);
 assert.equal(practiceRows[id].length,25);
 const all=new Set(ix(len)),empty=new Set();
 const r=stats(id,all);
 assert.equal(r.all.pct,100);
 assert.equal(r.units.reduce((s,x)=>s+x.total,0),25);
 assert.ok(r.units.every(x=>x.total>0));
 assert.equal(followups(id,all).length,0);
 const recovery=followups(id,empty);
 assert.equal(recovery.length,len);
 for(const [i,t] of form.data.entries()){
  assert.ok(t.area&&t.topic&&t.solution&&t.prompt&&t.answer);
  for(const key of [false,true]){
   const svg=t.draw?.(key)||draws[id](i+1,key)||'';
   assert.doesNotMatch(svg,/NaN|undefined/);
  }
 }
 for(const i of ix(len)){
  const missed=new Set(all); missed.delete(i);
  const [q,...tail]=followups(id,missed);
  assert.equal(tail.length,0);
  assert.equal(q.ref,(i>=25?'연산 ':pre?'사고력 ':'')+(1+i%25)+'번');
  assert.ok(q.answer&&q.solution&&q.prompt);
  assert.notEqual(q.prompt,form.data[i]?.prompt);
  for(const key of [false,true])assert.doesNotMatch(q.draw?.(key)||'',/NaN|undefined/);
  assert.equal(stats(id,missed).all.ok,i>=25?25:24);
 }
 console.log(id,r.units.map(x=>x.total).join('/'),len+' follow-ups');
}
assert.deepEqual(Array.from(calcItems,x=>Number(x.answer)),[15,11,19,8,9,6,73,51,34,16,8,8,2,7,5,4]);
const grade=(n,m)=>stats('pre',new Set([...ix(n),...ix(m).map(i=>i+25)]));
assert.match(grade(10,16).route,/키즈팩토/);
assert.doesNotMatch(grade(11,16).route,/키즈팩토/);
assert.doesNotMatch(grade(18,12).route,/필즈/);
assert.match(grade(19,0).route,/필즈/);
assert.equal(grade(14,11).bridge,true);
assert.equal(grade(14,12).bridge,false);
assert.equal(grade(13,11).bridge,false);
const shape=[4,5,6,7,9,10,15,16,17,18].map(i=>i-1);
assert.equal(stats('pre',new Set(shape)).bridge,true);
assert.equal(stats('pre',new Set(shape.slice(1))).bridge,false);
assert.equal(grade(0,0).units.find(x=>x.title==='경우의 수').missed.join(),'13');
assert.equal(stats('middle',new Set()).units[5].missed.join(),'20,21');
console.log('Scoring and routing checks passed');
for(const [id,form] of Object.entries(sections)){
 const pre=id==='pre',len=pre?41:25;
 const indices=ix(len),marked=new Set(indices.filter(x=>x%3));
 const table=breakdown(id,marked).concat(pre?breakdown(id,marked,true):[]);
 assert.equal(table.length,len);
 table.forEach(({number,area,unit,topic,right},i)=>{
   assert.equal(number,i%25+1);
   assert.equal(right,marked.has(i));
   assert(area&&unit&&topic);
   if(!pre)assert.equal(unit,form.data[i].unit+'단원 · '+form.data[i].area);
 });
 const all=followups(id,new Set(),3);
 const signatures=new Set();
 for(const [i,item] of all.entries()){
   assert.ok(item.prompt&&item.answer&&item.solution&&item.topic,id+' '+item.ref);
   const svg=item.draw?.(false)||'';
   assert.doesNotMatch(svg+(item.draw?.(true)||'')+item.solution+item.answer,/undefined|NaN/);
   const sig=item.prompt+svg.replace(/mat\d+/g,'mat');
   assert(!signatures.has(sig),id+' '+item.ref);signatures.add(sig);
   if(pre&&i<48){
    const expr=item.prompt.split('　').at(-1).replace('□',item.answer).replaceAll(' ','');
    const [left,right]=expr.split('＝');
    const terms=left.split(/[＋−×]/).map(Number);
    assert.equal(left.includes('×')?terms[0]*terms[1]:left.includes('−')?terms[0]-terms[1]:terms.reduce((s,t)=>s+t),Number(right));
   }
 }
 for(const count of [1,2,3]){
   assert.equal(followups(id,marked,count).length,(len-marked.size)*count);
   for(const i of indices){
     const missing=new Set(indices);missing.delete(i);
     const retries=followups(id,missing,count);
     assert.equal(retries.length,count);
     const position=pre?(i+16)%41:i;
     for(const [j,x] of retries.entries()){
       const y=all[3*position+j];
       assert.deepEqual([x.prompt,x.answer,x.solution],[y.prompt,y.answer,y.solution]);
     }
   }
 }
 console.log(id,all.length,'unique retry questions');
}
