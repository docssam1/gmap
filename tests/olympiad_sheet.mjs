import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {variants} from '../site/public_variants.js';
import {extraIds} from '../site/extra_ids.js';
import {olympiadSheet} from '../site/olympiad-sheet.js';
import {restore,snapshot} from '../site/basic-sheet-core.js';

const path=name=>new URL('../site/data/'+name+'.json',import.meta.url);
if(!existsSync(path('home'))){
  console.log('Local Olympiad materials unavailable.');process.exit(0);
}
const read=name=>JSON.parse(readFileSync(path(name),'utf8'));
const id=read('home').shelf.books[0].id;
const rows=read('search').filter(r=>r.bid===id&&r.play);
assert.equal(new Set(rows.map(r=>r.chapter)).size,36);
const byId=new Map(rows.map(r=>[r.id,r]));
const load=id=>read('variants/'+id);
const api=async (route,request)=>{
  if(request)return variants(request,load,k=>read('q/'+k),k=>extraIds.has(k)?read('extra/'+k):null);
  const doc=read('q/'+route.split('=')[1]);
  return route.startsWith('/api/item')?doc.modes.main.item:doc.modes.main.key;
};
const {build,next}=olympiadSheet(api);
const format='gmap-olympiad-1';
for(const level of ['same','easy','hard']){
  const config={mode:'similar',level,include:level==='same',copies:3,order:'source',exclude:true};
  const items=await build(rows,config,()=>new Set());
  assert.equal(items.length,rows.length*(config.include?4:3));
  const ids=items.map(e=>e.data.ref);
  assert.equal(new Set(ids).size,ids.length);
  for(const {data,row} of items){
    assert.equal(data.source,row.id);
    assert(data.prompt&&data.solution&&data.answer!=null,row.id);
  }
  const file=JSON.parse(JSON.stringify(snapshot(items,config,{title:'단원 연습'},format)));
  assert.throws(()=>restore(file,byId));
  assert.deepEqual(restore(file,byId,format).entries.map(e=>e.data.ref),ids);
  const blocked=new Set(items.filter(e=>e.row.id===rows[0].id&&!e.data.original).map(e=>e.data.ref));
  assert(!blocked.has((await next(rows[0],config,new Set(),blocked)).ref));
  console.log(rows.length,level,items.length,'questions, matching source, complete keys, round trip and swap passed');
}
