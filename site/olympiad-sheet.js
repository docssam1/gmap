// Each request keeps one source's history and its own answer. The worksheet can
// contain any number of sources without expanding the generator's request limit.
import {arrange,sourceItem} from './basic-sheet-core.js?v=intro2';

function seed(){
  return Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
}

export function olympiadSheet(api){
  async function original(row){
    const [question,key]=await Promise.all(['item','teacher-key'].map(route=>api('/api/'+route+'?id='+row.id)));
    return sourceItem(row,{fieldData:route=>route==='/api/item'?question:key});
  }
  async function next(row,config,history,blocked){
    const skip=[...blocked];
    const recent=[...history].filter(ref=>!blocked.has(ref)).slice(-900);
    const request={ids:[row.id],seed:seed(),skip,level:config.level,generate:true,key:true};
    let [item]=await api('/api/variants',{...request,recent:[recent]});
    if(!item&&!config.exclude&&recent.length)[item]=await api('/api/variants',request);
    if(!item)throw Error(row.chapter+'단원 '+row.number+'의 새 문제가 부족합니다. 개수나 난이도를 바꾸거나 출제 이력 제외를 해제하세요.');
    if(item.source!==row.id||blocked.has(item.ref)||!item.prompt||item.answer==null||!item.solution)
      throw Error(row.chapter+'단원 '+row.number+'의 문제와 답안을 확인해 주세요.');
    return item;
  }
  async function build(rows,config,historyFor,progress){
    const groups=[],reserved=new Set();
    let cursor=0,done=0,stopped=false;
    async function worker(){
      while(!stopped&&cursor<rows.length){
        const index=cursor++,row=rows[index],group=groups[index]=[];
        try{
          if(config.include||config.mode==='original')group.push(await original(row));
          if(config.mode!=='original'){
            const history=historyFor(row),blocked=new Set();
            for(let c=0;c<config.copies;c++){
              let item;
              do {
                item=await next(row,config,history,blocked);
                blocked.add(item.ref);
              } while(reserved.has(item.ref));
              reserved.add(item.ref);
              group.push(item);
            }
          }
          if(progress?.(++done,rows.length)===false)stopped=true;
        }catch(error){stopped=true;throw error}
      }
    }
    await Promise.all(Array.from({length:Math.min(6,rows.length)},worker));
    if(stopped)return [];
    let position=0;
    return arrange(groups.flatMap((group,i)=>group.map(data=>({row:rows[i],position:position++,data}))),config.order);
  }
  return {build,next};
}
