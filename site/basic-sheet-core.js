import {paperStyle} from './paper-style.js?v=7';
import {conceptFor} from './learning-map-data.js?v=intro2';

export function typeOf(row){
  return conceptFor(row)?.title||row.types?.[0]||row.unit;
}
export function arrange(entries,order){
  const list=entries.slice().sort((a,b)=>a.position-b.position);
  if(order==='type'){
    const collator=new Intl.Collator('ko',{numeric:true});
    list.sort((a,b)=>collator.compare(typeOf(a.row),typeOf(b.row))||
      collator.compare(a.row.types?.[0]||a.row.caption,b.row.types?.[0]||b.row.caption));
  }
  if(order==='shuffle'){
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    if(list.length>1&&list.every((e,i)=>e===entries[i]))list.push(list.shift());
  }
  return list;
}

export function sourceItem(row,{fieldData}){
  const q=fieldData('/api/item',row),key=fieldData('/api/teacher-key',row);
  return {source:row.id,ref:'original-'+row.id,original:true,prompt:q.prompt,visual:q.visual,
    answer:key.answer,solution:key.solution,solpic:key.visual};
}

// Reference IDs identify the actual source, difficulty and generated item, not a random draw.
export function candidates(row,level,used,blocked,strict,{fieldPool}){
  const pool=fieldPool(row,level).filter(x=>!blocked.has(x.ref));
  const fresh=pool.filter(x=>!used.has(x.ref));
  if(strict)return fresh;
  return fresh.concat(pool.filter(x=>used.has(x.ref)));
}
export function makeSheet(rows,config,used,data){
  const {mode,copies,include,exclude,level,order}=config;
  const entries=[],short=[];
  function add(row,data){entries.push({position:entries.length,row,data})}
  for(const row of rows){
    if(include||mode==='original')add(row,sourceItem(row,data));
    if(mode==='original')continue;
    const pool=candidates(row,level,used,new Set(),exclude,data);
    if(pool.length<copies){
      short.push(row.book+' '+row.page+'쪽 '+row.number+' ('+pool.length+'개 남음)');
      continue;
    }
    for(let n=0;n<copies;n++){
      const fresh=pool.findIndex(x=>used.has(x.ref));
      const length=fresh>0?fresh:pool.length;
      add(row,pool.splice(Math.floor(Math.random()*length),1)[0]);
    }
  }
  if(short.length)throw Error(short.slice(0,2).join(', ')+(short.length>2?' 외 '+(short.length-2)+'문항':'')+
    ' · 새 문제가 부족합니다. 개수나 난이도를 바꾸거나 출제 이력 제외를 해제하세요.');
  return arrange(entries,order);
}

const prefix='gmap.basic.issued.v1.';
export function issued(rows){
  const used=new Set();
  for(const {id} of rows){
    for(const ref of JSON.parse(localStorage.getItem(prefix+id)||'[]'))used.add(ref);
    // Include questions made in the previous version in this tab.
    for(const ref of JSON.parse(sessionStorage.getItem('gmap-recent:'+id)||'[]'))used.add(ref);
  }
  return used;
}
export function record(entries){
  const byId=new Map();
  for(const {row,data} of entries){
    if(data.original)continue;
    if(!byId.has(row.id))byId.set(row.id,issued([row]));
    byId.get(row.id).add(data.ref);
  }
  for(const [id,refs] of byId)localStorage.setItem(prefix+id,JSON.stringify([...refs]));
}

export function snapshot(entries,config,options,format='gmap-fields-basic-1'){
  return {format,saved:Date.now(),config:{...config},options:{...options},
    items:entries.map(({position,data})=>({position,data}))};
}
export function restore(file,fieldsById,format='gmap-fields-basic-1'){
  const bad=()=>{throw Error('시험지 파일을 확인해 주세요.')};
  if(file?.format!==format||!Array.isArray(file.items)||!file.items.length||
    !['same','hard','easy'].includes(file.config?.level)||!['type','shuffle','source'].includes(file.config.order)||
    !['original','similar'].includes(file.config.mode)||![1,2,3].includes(file.config.copies)||
    typeof file.options?.title!=='string')bad();
  const positions=new Set(),refs=new Set();
  const entries=file.items.map(({position,data})=>{
    const row=fieldsById.get(data?.source);
    if(!row||!(data.original?data.ref==='original-'+row.id:
      typeof data.ref==='string'&&(format==='gmap-olympiad-1'||data.ref.startsWith(row.id))&&/^[0-9a-f]{24}$/.test(data.ref))||
      typeof data.prompt!=='string'||typeof data.solution!=='string'||data.answer==null||
      typeof data.ref!=='string'||refs.has(data.ref)||!Number.isInteger(position)||position<0||
      position>=file.items.length||positions.has(position))bad();
    refs.add(data.ref);positions.add(position);
    return {position,data,row};
  });
  const {title,name,minutes,round,cover}=file.options;
  return {entries,config:file.config,options:{...paperStyle(file.options),title:title.slice(0,40),name:String(name||'').slice(0,20),
    minutes:Number(minutes)||'',round:Number(round)||1,cover:!!cover}};
}

// Keep exact prompts, figures and matching answers even if a generator changes later.
export async function archive(action,value,dbName='gmap-basic-papers'){
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open(dbName,1);
    req.onupgradeneeded=()=>{
      req.result.createObjectStore('papers',{autoIncrement:true});
      req.result.createObjectStore('index');
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(['papers','index'],action==='put'?'readwrite':'readonly');
      const papers=tx.objectStore('papers'),index=tx.objectStore('index');
      let result;
      if(action==='put'){
        const req=papers.add(value);
        req.onsuccess=()=>index.put({id:req.result,title:value.options.title,count:value.items.length,saved:value.saved},req.result);
      }else{
        const req=action==='list'?index.getAll():papers.get(value);
        req.onsuccess=()=>{result=req.result};
      }
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close()}
}
