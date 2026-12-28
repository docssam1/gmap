// Build from the original generators, before the disposable site is sealed.
export function* basicPacks(rows,fieldData,fieldPool){
  const groups=new Map();
  for(const r of rows){
    const name=r.volume+'-'+r.chapter;
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(r);
  }
  const catalog=[...groups.values()].map(([{volume,chapter,unit}])=>({volume,chapter,unit}));
  yield ['index',{catalog,locations:Object.fromEntries(rows.map(r=>[r.id,[r.volume,r.chapter]]))}];
  yield ['search',rows];
  for(const [name,items] of groups){
    yield [name,items];
    const byId=fn=>Object.fromEntries(items.map(r=>[r.id,fn(r)]));
    yield [name+'-preview',byId(r=>fieldData('/api/item',r).visual)];
    yield [name+'-answers',byId(r=>fieldData('/api/teacher-key',r))];
    for(const tier of ['easy','same','hard']){
      yield [name+'-'+tier,byId(r=>fieldPool(r,tier))];
    }
  }
}
