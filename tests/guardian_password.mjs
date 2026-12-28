import {strict as assert} from 'node:assert';
import {randomUUID} from 'node:crypto';
const storage=new Map();
globalThis.sessionStorage={
 getItem:k=>storage.get(k)??null,
 setItem:(k,v)=>storage.set(k,v),
 removeItem:k=>storage.delete(k)
};
const {verify,call,signedIn,forget}=await import('../site/member-api.js');
const flow=[];
let fail=false;
globalThis.fetch=async(url,options)=>{
 const {p}=JSON.parse(options.body);
 flow.push(p?.action||new URL(url).pathname.split('/').pop());
 let data;
 if(url.endsWith('verify')) data={access_token:'shared-otp'};
 else if(url.includes('/logout?scope=local')) data={};
 else if(p.action==='begin_setup'){
  assert.equal(options.headers.Authorization,'Bearer shared-otp');
  data=fail?{error:'expired'}:{ticket:'short-lived'};
 }else if(p.action==='set_password'){
  assert.equal(p.ticket,'short-lived');
  assert.equal(options.headers.Authorization,undefined);
  data={token:'local-only'};
 }else if(p.action==='login')data={error:'credentials'};
 else throw Error('unexpected request');
 return Response.json(data);
};
const {ticket}=await verify('qa@example.invalid','000000');
assert.equal(signedIn(),false);assert.equal(storage.size,0);
assert.deepEqual(flow,['verify','begin_setup','logout']);
const password=randomUUID();
await call('set_password',{ticket,password});
assert.equal(signedIn(),true);
assert.equal(storage.get('gmap.session.v1'),'local-only');
for(const value of [password,ticket,'shared-otp'])assert(![...storage.values()].includes(value));
forget();
await assert.rejects(call('login',{email:'qa@example.invalid',password}),/비밀번호/);
assert.equal(signedIn(),false);
fail=true;
await assert.rejects(verify('qa@example.invalid','000000'),/만료/);
assert.equal(flow.at(-1),'logout');
console.log('GMAP password setup, session isolation, cleanup and login errors passed');
