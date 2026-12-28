import assert from 'node:assert/strict';
import {assessmentPlans,assessmentItems} from '../site/basic-test-plan.js';
import {conceptById} from '../site/learning-map-data.js';

assert.deepEqual(assessmentPlans.map(p=>[p.id,p.count]),[
  ['pre',12],['upper',16],['middle',16],['lower',16]
]);
const seen=new Set();
for(const {id,count} of assessmentPlans){
  const tasks=assessmentItems(id);
  assert.deepEqual(tasks,assessmentItems(id));
  assert.equal(tasks.length,count);
  assert.equal(new Set(tasks.map(t=>t.row.id)).size,count);
  for(const [i,t] of tasks.entries()){
    const {row,concept,prompt,visual,answer,solution,focus,tip}=t;
    assert(row.id&&row.page&&row.number&&conceptById.has(concept.id),row.code);
    assert([prompt,answer,solution,focus,tip].every(x=>String(x??'').trim()),row.code);
    assert.doesNotMatch(prompt,/색깔가|배은|지우 학생의 문제입니다|살펴보세요|비교해 보세요/);
    assert(!seen.has(prompt+visual),row.code);
    seen.add(prompt+visual);
    if(id==='pre')assert.equal(row.volume,['upper','middle','lower'][Math.floor(i/4)]);
    else{
      assert.equal(row.volume,id);
      assert.equal(+row.chapter,1+Math.floor(i/2));
    }
    if(['m1','m12a','m23b','m29b','u46b','u49a','u60a','u84a','u104a','m85b','l11a'].includes(row.code)){
      assert(visual&&t.solpic&&visual!==t.solpic,row.code);
    }
  }
}
const answers=id=>assessmentItems(id).map(t=>t.answer);
assert.deepEqual(answers('pre').slice(4),['삼각형','㉣','공책','현우','1개','2명, 3명, 1명 / 합계 6명','㉠','2가지']);
assert.deepEqual(answers('upper').slice(0,6),['38, 116','XXI, LII','수 13개, 숫자 18개','14개','14','9개']);
assert.deepEqual(answers('middle').slice(1,6),['5조각','O → △, T → Y, C → ∪','가, 다','㉢, ㉡, ㉠','6개']);
assert.deepEqual(answers('lower').slice(6,10),['−','24','5명, 3명, 4명, 2명 / 합계 14명','유나']);
console.log('4 fixed forms, 60 distinct tasks, review links and illustrated keys checked');
