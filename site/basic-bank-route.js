import {basicBank} from './basic-bank.js?v=units4';
import {batchPicker} from './batch.js?v=units4';
import {deskNav,leaveDesk,volumes} from './basic-landing.js?v=chat2';
import {pack,preview} from './basic-packs.js?v=guest1';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function lazyMaker(olympiad){
  let instance,pending;
  const options={mode:'similar',level:'same',copies:1,order:'source',exclude:true,include:false};
  function load(){
    return pending??=import('./basic-maker.js?v=units4').then(({basicMaker})=>{
      instance=basicMaker(olympiad);
      instance.setOptions(options.level,options.copies,options.mode);
      return instance;
    }).catch(e=>{pending=null;throw e});
  }
  async function invoke(action,...args){
    const page=location.hash;
    try{
      const maker=await load();
      if(page===location.hash)return await maker[action](...args);
    }catch{if(page===location.hash)alert('시험지를 불러오지 못했습니다. 다시 시도해 주세요.')}
  }
  return {
    get options(){return instance?.options||options},
    setOptions(level,copies,mode){Object.assign(options,{level,copies,mode});instance?.setOptions(level,copies,mode)},
    setup:(...a)=>invoke('setup',...a),library:()=>invoke('library'),show:host=>invoke('show',host),
    dispose:()=>instance?.dispose()
  };
}
export function openBank(host,mode,index){
  const batch=batchPicker();
  batch.useBook('fields',{basicMaker:lazyMaker});
  deskNav(mode);
  const title='필즈 베이직 문제은행';
  document.title='GMAP · '+title;
  let stop;
  if(mode==='variants'){
    batch.show(host);
    stop=batch.dispose;
  }else{
    const loadRows=({term,volume,chapter})=>pack(term.trim()?'search':volume+'-'+chapter);
    stop=basicBank(host,{scope:'fields',title,rows:index.catalog,locations:index.locations,volumes,batch,loadRows,preview,esc});
  }
  window.scrollTo(0,0);
  return ()=>{
    stop();
    leaveDesk();
    document.body.classList.remove('batch-active');
    document.querySelector('.batch-dock').hidden=true;
  };
}
