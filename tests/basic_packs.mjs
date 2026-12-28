import assert from 'node:assert/strict';
import {basicPacks} from '../scripts/basic-packs.mjs';
import {fieldsRows,fieldData} from '../site/fields_lessons.js';
import {fieldPool} from '../site/fields_bank.js';
import {sourceItem} from '../site/basic-sheet.js';
import {sourceItem as packedItem} from '../site/basic-sheet-core.js';

const json=x=>JSON.parse(JSON.stringify(x));
let count=0,sets=0,variants=0;
let current,preview;
for(const [name,raw] of basicPacks(fieldsRows,fieldData,fieldPool)){
  const pack=json(raw);
  if(name==='index'){
    assert.equal(pack.catalog.length,24);
    for(const row of fieldsRows)assert.deepEqual(pack.locations[row.id],[row.volume,row.chapter]);
    continue;
  }
  if(name==='search'){assert.deepEqual(pack,json(fieldsRows));continue}
  const [volume,chapter,part]=name.split('-');
  if(!part){
    current=fieldsRows.filter(r=>r.volume===volume&&String(r.chapter)===chapter);
    assert.deepEqual(pack,json(current));count+=current.length;sets++;continue;
  }
  assert.deepEqual(Object.keys(pack).sort(),current.map(r=>r.id).sort());
  if(part==='preview'){preview=pack;continue}
  for(const r of current){
    if(part==='answers'){
      const data={fieldData:route=>route==='/api/item'?{prompt:r.prompt,visual:preview[r.id]}:pack[r.id]};
      assert.deepEqual(json(packedItem(r,data)),json(sourceItem(r)));
    }else{
      assert.deepEqual(pack[r.id],json(fieldPool(r,part)));
      variants+=pack[r.id].length;
    }
  }
}
assert.equal(count,463);assert.equal(sets,24);
console.log({sets,count,variants});
