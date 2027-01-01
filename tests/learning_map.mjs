import assert from 'node:assert/strict';
import {concepts,conceptById,areas,conceptFor,nextConcepts,hintSteps} from '../site/learning-map-data.js';
import {fieldsRows,fieldData} from '../site/fields_lessons.js';
import {lectureCollectionFor,realChapterFor} from '../site/real-lecture.js';
assert.equal(concepts.length,conceptById.size);
assert.equal(areas.length,4);
assert(concepts.length>=30);
for(const n of concepts){
 assert(areas.some(a=>a[0]===n.area));assert(n.title&&n.school&&n.principle&&n.thinking&&n.example&&n.answer&&n.scaffold);
 const dfs=(id,seen=new Set())=>{assert(!seen.has(id),'cycle '+id);assert(conceptById.has(id));for(const p of conceptById.get(id).requires)dfs(p,new Set([...seen,id]))};dfs(n.id);
 for(const p of n.requires)assert(nextConcepts(p).includes(n));
}
for(const r of fieldsRows){
 const n=conceptFor(r);assert(n,r.code);const hints=hintSteps(fieldData('/api/item',r),n);
 assert(hints.length>=1&&hints.length<=2,r.code);assert(hints.every(h=>h.trim()),r.code);
 assert(realChapterFor(r),r.code);
}
assert.equal(fieldsRows.length,463);
assert.equal(conceptFor(fieldsRows.find(r=>r.code==='u2')).id,'digits');
assert.equal(conceptFor(fieldsRows.find(r=>r.code==='m94b')).id,'symmetry');
assert.equal(conceptFor(fieldsRows.find(r=>r.code==='l105a')).id,'chance');
for(const v of ['upper','middle','lower'])for(let c=1;c<=8;c++)assert.equal(lectureCollectionFor(v,c).length,fieldsRows.filter(r=>r.volume===v&&+r.chapter===c).length);
console.log(concepts.length,'original learning concepts, 4 official areas; 463 problem links and hints verified');
// 필즈 입문 463문항도 모두 개념 하나에 이어진다.
const {introRows}=await import('../site/fields_intro.js');
assert.equal(introRows.length,463);
for(const r of introRows)assert(conceptFor(r),'intro '+r.code);
assert.equal(conceptFor(introRows.find(r=>r.code==='8b07')).id,'area');
assert.equal(conceptFor(introRows.find(r=>r.code==='7b09')).id,'divide');
console.log('Fields Intro: 463 problem links verified');
