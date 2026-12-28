import {lessonData,protectedSite} from './private-data.js?v=units1';

// The local authoring tree has the source modules instead of generated assets.
async function authorPack(name){
  const {fieldsRows,fieldData}=await import('./fields_lessons.js?v=real72');
  const [volume,chapter,part]=name.split('-');
  if(name==='search')return fieldsRows;
  if(name==='index')return {
    catalog:[...new Map(fieldsRows.map(({volume,chapter,unit})=>[volume+chapter,{volume,chapter,unit}])).values()],
    locations:Object.fromEntries(fieldsRows.map(r=>[r.id,[r.volume,r.chapter]]))
  };
  const rows=fieldsRows.filter(r=>r.volume===volume&&String(r.chapter)===chapter);
  if(!part)return rows;
  const byId=fn=>Object.fromEntries(rows.map(r=>[r.id,fn(r)]));
  if(part==='preview')return byId(r=>fieldData('/api/item',r).visual);
  if(part==='answers')return byId(r=>fieldData('/api/teacher-key',r));
  const {fieldPool}=await import('./fields_bank.js?v=intro1');
  return byId(r=>fieldPool(r,part));
}
const cache=new Map();
export function pack(name){
  if(!/^(index|search|(upper|middle|lower)-[1-8](-(answers|preview|easy|same|hard))?)$/.test(name))
    throw Error('교재와 단원을 다시 선택해 주세요.');
  if(cache.has(name))return cache.get(name);
  const pending=(protectedSite?lessonData('basic-'+name):authorPack(name)).catch(e=>{
    if(cache.get(name)===pending)cache.delete(name);
    throw e;
  });
  if(cache.size>=24)cache.delete(cache.keys().next().value);
  cache.set(name,pending);
  return pending;
}
const unit=r=>r.volume+'-'+r.chapter;
export async function preview(r){
  return {prompt:r.prompt,visual:(await pack(unit(r)+'-preview'))[r.id]};
}
export async function sheetData(rows,config){
  const parts=[];
  if(config.include||config.mode==='original')parts.push('preview','answers');
  if(config.mode!=='original')parts.push(config.level);
  const groups=new Map();
  await Promise.all([...new Set(rows.map(unit))].flatMap(name=>parts.map(async part=>{
    const key=name+'-'+part;
    groups.set(key,await pack(key));
  })));
  const get=(row,key)=>groups.get(unit(row)+'-'+key)[row.id];
  return {
    fieldPool:(row,tier)=>get(row,tier),
    fieldData:(route,row)=>route==='/api/item'?{prompt:row.prompt,visual:get(row,'preview')}:get(row,'answers')
  };
}
export async function savedRows(file){
  const {locations}=await pack('index');
  if(!Array.isArray(file?.items))throw Error('시험지 파일을 확인해 주세요.');
  const keys=new Set(file.items.map(({data})=>{
    const loc=locations[data?.source];
    if(!Array.isArray(loc))throw Error('교재 문항을 찾지 못했습니다.');
    return loc.join('-');
  }));
  return new Map((await Promise.all([...keys].map(pack))).flat().map(r=>[r.id,r]));
}
