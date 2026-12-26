import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fieldsRows,fieldData} from '../site/fields_lessons.js';
import {voices} from '../site/ink-voice.js';
import {correctedCodes,correctedPlan} from '../site/fields_corrected.js';
const codeSet='u49b u53b u75b u103b m61a m86b m98a m98b l17a l18a l26a l51a l105b m40a l45a l64b m25a m31a m94b l50a'.split(' ');
assert.equal(fieldsRows.length,463);assert.deepEqual([...correctedCodes].sort(),codeSet.sort());
for(const code of correctedCodes){
 const r=fieldsRows.find(x=>x.code===code);assert(r);
 const s=fieldData('/api/item',r),l=fieldData('/api/lesson',r),k=fieldData('/api/teacher-key',r),p=correctedPlan(code);
 assert(!s.answer&&!s.solution);assert.equal(l.answer,k.answer);assert.equal(k.visual,l.inkSteps.at(-1).figure);assert.equal(new Set([s.visual,...l.inkSteps.map(x=>x.figure)]).size,4);assert.equal(p.stages.length,3);
 assert.doesNotMatch([s.visual,...l.inkSteps.map(x=>x.figure)].join(''),/<image|data:image|NaN|undefined/);
 const text=[k.answer,...l.inkSteps.map(x=>x.text)].join('\n');let signature=2166136261;for(let i=0;i<text.length;i++)signature=Math.imul(signature^text.charCodeAt(i),16777619);
 assert.equal(voices[r.id].signature,signature>>>0);
 assert.equal(voices[r.id].clips.length,l.inkSteps.length);
 for(const [clip,mouth] of voices[r.id].clips){assert.match(mouth,/^[0-9]+$/);assert(existsSync(new URL('../site/ink-voice/'+clip+'.mp3',import.meta.url)),code);}
}
const key=c=>fieldData('/api/teacher-key',fieldsRows.find(x=>x.code===c)).answer;
assert.equal(key('l50a'),'5, 9, 3, 7, 5, 6');
assert.match(key('m25a'),/바깥 원의 아래쪽/);
assert.match(key('m94b'),/오각형/);
assert.match(key('u53b'),/오른쪽 3칸.*위로 1칸, 집/);
assert.match(key('u103b'),/6번째/);
assert.match(key('l18a'),/5의 오른쪽 위/);
assert.match(key('l17a'),/7\+9=16/);
const route=[[4,0],[3,0],[3,1],[3,2],[3,3],[2,3],[2,2],[1,2],[1,3],[1,4],[0,4]];
assert.equal(new Set(route.map(x=>x.join())).size,route.length);assert(route.slice(1).every((p,i)=>Math.abs(p[0]-route[i][0])+Math.abs(p[1]-route[i][1])===1));
assert.deepEqual(Array.from({length:5},(_,j)=>route.filter(x=>x[0]===j).length),[1,3,2,4,1]);
assert.deepEqual(Array.from({length:5},(_,j)=>route.filter(x=>x[1]===j).length),[2,1,3,3,2]);
assert.equal(24+3-9,18);assert.equal(7+9,16);assert.equal(31+31,62);assert.equal(4+5+2+3,14);
assert.deepEqual([8-3,8+1,6-3,6+1,2+3,2+3+1],[5,9,3,7,5,6]);
const r26=fieldsRows.find(x=>x.code==='l26a');assert.match(r26.prompt,/수아:/);assert.doesNotMatch(r26.prompt,/수이/);
console.log('20 corrected questions: source diagram stages and local board voice signatures valid');
