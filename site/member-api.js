const api='https://fgahqumaldheqettmvqg.supabase.co';
const key='sb_publishable_OsjJG92BLMaZrc2jTClt0g_ecdTtf_I';
const storageKey='gmap.session.v1';
const session=()=>sessionStorage.getItem(storageKey);
const errors={
 credentials:'이메일이나 비밀번호가 맞지 않습니다. 처음이라면 비밀번호를 설정해 주세요.',
 weak:'비밀번호는 10자 이상, 72바이트 이내로 입력해 주세요.',
 limited:'로그인 시도가 많습니다. 10분 뒤에 다시 시도하거나 비밀번호를 재설정해 주세요.',
 refresh:'새로고침 후 다시 로그인해 주세요.',
 bad:'입력한 정보와 동의를 확인해 주세요.',invalid:'아이디와 승인번호를 확인해 주세요.',expired:'인증이 만료됐습니다. 다시 로그인해 주세요.',locked:'입력이 여러 번 틀렸습니다. 15분 뒤 다시 시도해 주세요.',denied:'관리자 전용입니다.',product:'승인되지 않은 상품입니다'};
export function forget(){
 sessionStorage.removeItem(storageKey);
 sessionStorage.removeItem('gmap.until');
}
export const signedIn=()=>!!session();
async function post(path,body,jwt){
 const headers={apikey:key,'Content-Type':'application/json'};
 if(jwt)headers.Authorization='Bearer '+jwt;
 const res=await fetch(api+path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(16000)});
 if(path.includes('logout'))return;
 const data=await res.json();
 if(!res.ok)throw Error(res.status===429?'잠시 후 다시 시도해 주세요.':path.includes('verify')?'인증번호가 틀렸거나 만료됐습니다.':'요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.');
 if(data?.error){
  if(data.error==='expired')forget();
  throw Error(errors[data.error]||errors.bad);
 }
 return data;
}
export async function call(action,params={},jwt){
 const data=await post('/rest/v1/rpc/gmap_request',{p:{action,token:session(),...params}},jwt);
 if(data.token){
  sessionStorage.setItem(storageKey,data.token);
  sessionStorage.setItem('gmap.until',String(Date.now()+(action==='operator'?30:360)*60000));
 }
 return data;
}
export const send=email=>post('/auth/v1/otp',{email,create_user:true});
export async function verify(email,token){
 const {access_token}=await post('/auth/v1/verify',{email,token,type:'email'});
 if(!access_token)throw Error(errors.expired);
 try{return await call('begin_setup',{},access_token)}
 finally{await post('/auth/v1/logout?scope=local',{},access_token).catch(()=>{})}
}
