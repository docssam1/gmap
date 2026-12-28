import {call} from './member-api.js';
const sealed=false;
let access;
async function requestKey(){
 const data=await call('material');
 const ttl=Date.parse(data.until)-Date.now();
 if(!(ttl>0))throw Error('이용 시간이 지났습니다.');
 setTimeout(()=>location.reload(),Math.min(ttl,21600000));
 return crypto.subtle.importKey('raw',Uint8Array.from(data.key.match(/../g),h=>parseInt(h,16)),{name:'AES-GCM'},false,['decrypt']);
}
const getKey=()=>access??=requestKey().catch(e=>{access=null;throw e});
export async function openText(path){
 const url=new URL(path+(sealed?'.bin':''),import.meta.url);
 const [res,key]=await Promise.all([fetch(url),sealed?getKey():null]);
 if(!res.ok)throw Error(path);
 if(!sealed)return res.text();
 const all=new Uint8Array(await res.arrayBuffer());
 const data=new Uint8Array(all.length-12);
 data.set(all.subarray(28));data.set(all.subarray(12,28),data.length-16);
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.subarray(0,12),additionalData:new TextEncoder().encode(path)},key,data);
 const stream=new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).text();
}
export const lessonData=path=>openText('data/'+path+'.json').then(JSON.parse);
export async function openModule(path){
 const source=await openText(path);
 const code=source.replace(/^(import .*? from ['"])\.\//gm,(_,prefix)=>prefix+new URL('./',import.meta.url).href);
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 try{return await import(url)}finally{URL.revokeObjectURL(url)}
}
