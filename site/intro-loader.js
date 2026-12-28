import {introIds,linkedIds} from './intro-index.js';
export {introIds};
let pending;
export let introRows=[], introById=new Map(), introVolumes=[], introData, introPool, introGenerated, introLimit;
export function loadIntro(){
  return pending??=Promise.all([import('./fields_intro.js'),import('./intro_pool.js'),import('./intro_generate.js')])
    .then(([book,pool,generator])=>{
      ({introRows,introById,introVolumes,introData}=book);
      ({introPool}=pool);
      ({introGenerated,introLimit}=generator);
    }).catch(e=>{pending=null;throw e});
}
// The reverse link stays available without reading the other book until opened.
export function connectOnDemand(app,id,api){
  if(!linkedIds.has(id))return;
  const root=app.querySelector('.fb-reader-actions')||app.querySelector('.lesson-identity,.player-top');
  if(!root)return;
  const button=document.createElement('button');
  button.className='fi-map-link';
  button.textContent='필즈 입문 연결';
  root.append(button);
  button.onclick=async()=>{
    button.disabled=true;
    button.textContent='연결 중…';
    try{
      const [,map]=await Promise.all([loadIntro(),import('./intro_map.js?v=chat2')]);
      if(!button.isConnected)return;
      button.remove();
      map.connectIntro(app,id,api);
      root.querySelector('.fi-map-link')?.click();
    }catch{
      button.disabled=false;
      button.textContent='필즈 입문 연결 다시 시도';
    }
  };
}
