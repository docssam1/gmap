import assert from 'node:assert/strict';
import {fieldsRows} from '../site/fields_lessons.js?v=real72';
import {fieldPool} from '../site/fields_bank.js?v=intro1';
import {makeSheet,arrange,restore,snapshot,typeOf,record,issued} from '../site/basic-sheet.js';
const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
globalThis.sessionStorage={getItem:()=>null};
const grouped=Object.groupBy(fieldsRows,x=>x.volume+x.chapter);
assert.equal(Object.keys(grouped).length,24);
const defaults={mode:'similar',level:'same',include:false,exclude:true,order:'source',copies:1};
const ids=items=>items.map(e=>e.data.ref);
for(const rows of Object.values(grouped)){
  assert.equal(makeSheet(rows,{...defaults,mode:'original'},new Set()).length,rows.length);
  for(const level of ['easy','same','hard']){
    const config={...defaults,level,include:true,copies:3};
    const items=makeSheet(rows,config,new Set());
    assert.equal(items.length,rows.length*4);
    assert.equal(new Set(ids(items)).size,items.length);
    assert.equal(items.filter(e=>e.data.original).length,rows.length);
    for(const {row,data} of items){
      assert.equal(row.id,data.source);
      assert.ok(data.answer&&data.solution&&data.prompt);
      if(!data.original)assert.equal(data.tier,level);
    }
    record(items);
    const next=makeSheet(rows,{...config,include:false},issued(rows));
    assert.ok(next.every(e=>!issued([e.row]).has(e.data.ref)));
    const mixed=arrange(items,'shuffle');
    assert.notDeepEqual(ids(mixed),ids(items));
    assert.deepEqual(ids(arrange(mixed,'source')),ids(items));
    const types=arrange(mixed,'type').map(e=>typeOf(e.row));
    assert.deepEqual(types,[...types].sort(new Intl.Collator('ko',{numeric:true}).compare));
    const saved=JSON.parse(JSON.stringify(snapshot(mixed,config,{title:'연습지',round:2})));
    const restored=restore(saved);
    assert.deepEqual(ids(restored.entries),ids(mixed));
    assert.equal(restored.options.title,'연습지');
    for(const [i,e] of restored.entries.entries())assert.equal(e.data.answer,mixed[i].data.answer);
  }
}
const rows=grouped.upper8;
assert.equal(makeSheet(rows,{...defaults,copies:2},new Set()).length,54);
const used=new Set(fieldPool(rows[0]).map(x=>x.ref));
assert.throws(()=>makeSheet(rows,defaults,used),/부족/);
assert.equal(makeSheet(rows,{...defaults,exclude:false},used).length,rows.length);
assert.throws(()=>restore({format:'missing'}));
console.log('24 chapters · 463 sources · 3 levels · history, shuffle, grouping, original, file restore passed');
