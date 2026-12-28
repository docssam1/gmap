import {openCourses} from './access-mode.js?v=guest1';
import {call} from './member-api.js?v=pw1';
const sealed=false;
let access;
const modules=new Map();
async function requestKey(){
 const data=await call('material');
 const ttl=Date.parse(data.until)-Date.now();
 if(!(ttl>0))throw Error('이용 시간이 지났습니다.');
 setTimeout(()=>location.reload(),Math.min(ttl,21600000));
 return crypto.subtle.importKey('raw',Uint8Array.from(data.key.match(/../g),h=>parseInt(h,16)),{name:'AES-GCM'},false,['decrypt']);
}
const getKey=()=>access??=requestKey().catch(e=>{access=null;throw e});
export async function openText(path){
 if(!sealed)return fetch(new URL(path,import.meta.url)).then(r=>{if(!r.ok)throw Error(path);return r.text()});
 if(openCourses){
  const r=await fetch(new URL(path+'.public.bin',import.meta.url));
  if(!r.ok)throw Error(path);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text();
 }
 const parts=path==='fields_redraw_data.js'?Array.from({length:10},(_,i)=>'.part'+i):[''];
 const [buffers,key]=await Promise.all([Promise.all(parts.map(async part=>{
  const r=await fetch(new URL(path+part+'.bin',import.meta.url));
  if(!r.ok)throw Error(path);
  return r.arrayBuffer();
 })),getKey()]);
 const all=new Uint8Array(buffers.length===1?buffers[0]:await new Blob(buffers).arrayBuffer());
 const data=new Uint8Array(all.length-12);
 data.set(all.subarray(28));data.set(all.subarray(12,28),data.length-16);
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.subarray(0,12),additionalData:new TextEncoder().encode(path)},key,data);
 const stream=new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).text();
}
export const lessonData=path=>openText('data/'+path+'.json').then(JSON.parse);
export function openModule(path){
 if(!modules.has(path))modules.set(path,loadModule(path).catch(err=>{modules.delete(path);throw err}));
 return modules.get(path);
}
async function loadModule(path){
 const source=await openText(path);
 const code=source.replace(/^(import .*? from ['"])\.\//gm,(_,prefix)=>prefix+new URL('./',import.meta.url).href);
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 try{return await import(url)}finally{URL.revokeObjectURL(url)}
}
export {sealed as protectedSite};
