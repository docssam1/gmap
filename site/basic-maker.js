import {paperFields} from './paper-style.js?v=7';
import {needsAnswerFigure} from './answer-figure.js';
import {examViewer,sizeExamFigure} from './basic-exam.js?v=intro2';
import {drawVisual} from './visual.js?v=fb463';
import {arrange,makeSheet,candidates,issued,record,archive,snapshot,restore,typeOf} from './basic-sheet-core.js?v=intro2';
import {sheetData,savedRows} from './basic-packs.js?v=guest1';

function el(tag,cls='',text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
}
function button(title,fn,cls=''){
  const b=el('button',cls,title);b.type='button';b.onclick=fn;return b;
}

const orders={source:'선택 순서',type:'유형별 정리',shuffle:'문제 섞기'};
const levels={easy:'더 쉽게',same:'같은 난이도',hard:'더 어렵게'};
function select(label,items,value){
  const node=el('select','bm-select');
  node.setAttribute('aria-label',label);
  for(const [key,name] of Object.entries(items))node.add(new Option(name,key));
  node.value=Object.hasOwn(items,value)?value:Object.keys(items)[0];return node;
}
function download(file){
  const url=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}));
  const link=el('a');link.href=url;
  link.download=file.options.title.replace(/[/\\:*?"<>|]/g,'_')+'-'+file.options.round+'회.gmap.json';
  link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function dialog(heading){
  const d=el('dialog','bm-dialog'),h=el('header');
  d.setAttribute('aria-label',heading);
  h.append(el('h2','',heading),button('닫기',()=>d.close()));
  d.append(h);document.body.append(d);
  const close=()=>d.close();
  window.addEventListener('hashchange',close);
  d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove()};
  return d;
}
function field(name,input){
  const label=el('label','bm-field');label.append(el('span','',name),input);return label;
}
function check(label,checked){
  const n=el('input');n.type='checkbox';n.checked=checked;
  const wrap=el('label','bm-check');wrap.append(n,label);return {wrap,n};
}
// 교재마다 이름·주소·저장 위치가 다르다. source 가 있으면 시험지를 서버 경로로 만든다(3%, 필즈 입문).
const BOOKS={
  fields:{course:'필즈 베이직',slug:'fields',format:'gmap-fields-basic-1',db:undefined,paper:'fields'},
  olympiad:{course:'3% 올림피아드 1과정',slug:'olympiad',format:'gmap-olympiad-1',db:'gmap-olympiad-papers',paper:'olympiad'},
  intro:{course:'필즈 입문',slug:'fields-intro',format:'gmap-fields-intro-1',db:'gmap-intro-papers',paper:'fields'}
};
export function basicMaker(source){
  const {course,slug,format,db,paper:kind}=BOOKS[source?source.book||'olympiad':'fields'];
  const bank='#bank/'+slug;
  const route='#variants/'+slug;
  const store=(action,value)=>archive(action,value,db);
  const intro=source?.book==='intro';
  if(intro&&!document.querySelector('#intro-print-font')){
    const link=el('link');link.id='intro-print-font';link.rel='stylesheet';
    link.href='https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&display=swap';
    document.head.append(link);
  }
  let draft={mode:'similar',level:'same',copies:1,order:'source',include:false,exclude:true};
  let paper,viewer,origin=bank;
  const dispose=()=>{viewer?.dispose();viewer=null};
  function open(sheet){
    paper=sheet;
    if(location.hash===route)show(document.querySelector('#app'));
    else {origin=location.hash;location.hash=route}
  }
  function setup(rows,initial=draft,previous={}){
    if(!rows.length)return;
    const original=initial.mode==='original';
    const d=dialog(original?'교재 문제지 만들기':'유사문제 만들기');
    const form=el('form'),input=el('input');
    input.type='text';input.maxLength=40;input.placeholder=course+(original?' 교재 문제':' 유사문제');
    input.value=previous.title||'';
    const level=select('난이도',levels,initial.level);
    const copies=select('문제당 개수',{1:'1개씩',2:'2개씩',3:'3개씩'},initial.copies);
    const order=select('문제 순서',orders,initial.order);
    const include=check('원본 문제도 한 번씩 포함',initial.include);
    const exclude=check('이미 출제한 유사문제 제외',initial.exclude);
    const summary=el('p','bm-summary'),error=el('p','bm-error');
    error.setAttribute('role','alert');
    const submit=el('button','bm-primary');submit.type='submit';
    const section=r=>r.section||r.number?.replace(/\s*\d+.*$/,'').trim()||'기타';
    const kinds=[...new Set(rows.map(section))];
    const groups=kinds.map(k=>[k,k,rows.filter(r=>section(r)===k).length]);
    const fields=paperFields(previous,groups,kind);
    const selectedRows=()=>{
      const range=fields.read().range;
      return rows.filter(row=>range.includes(section(row)));
    };
    form.append(field('시험지 이름',input));
    const group=el('div','bm-group');
    if(!original)group.append(field('난이도',level),field('문제당 개수',copies));
    group.append(field('문제 순서',order));form.append(group);
    if(!original)form.append(include.wrap,exclude.wrap,el('small','','이 브라우저에서 만든 유사문제를 기준으로 합니다.'));
    form.append(fields.root,summary,error,submit);
    function update(){
      const count=selectedRows().length;submit.disabled=!count;
      summary.textContent=original?'교재 문제 '+count+'개':'선택 '+count+'문항 × '+copies.value+'개씩'+(include.n.checked?' + 원본 '+count+'개':'');
      submit.textContent='총 '+count*(original?1:+copies.value+Number(include.n.checked))+'문제 만들기';
      error.textContent='';
    }
    form.onchange=update;update();
    form.onsubmit=async e=>{
      e.preventDefault();
      const rows=selectedRows();
      if(!rows.length)return;
      const config={mode:initial.mode,level:level.value,copies:+copies.value,order:order.value,
        include:include.n.checked,exclude:exclude.n.checked};
      try{
        let history=new Set();
        const historyFor=row=>{
          try{return issued([row])}catch{
            if(config.exclude)throw Error('출제 이력을 읽을 수 없어요. 브라우저 저장 권한을 확인하세요.');
            return new Set();
          }
        };
        if(!original&&!source)try{history=issued(rows)}catch{if(config.exclude)throw Error('이 브라우저에서 출제 이력을 읽을 수 없습니다. 저장 권한을 확인하세요.')}
        form.inert=true;
        summary.textContent='선택한 단원의 문제를 준비하고 있어요.';
        const entries=source?
          await source.build(rows,config,historyFor,(done,total)=>{
            summary.textContent='문항 준비 중 · '+done+' / '+total;
            return d.open;
          }):
          makeSheet(rows,config,history,await sheetData(rows,config));
        if(!d.open)return;
        const options={...previous,...fields.read(),title:input.value.trim()||input.placeholder};
        draft={...config};
        d.close();open({entries,options,config,fresh:true});
      }catch(err){update();error.textContent=err.message}
      finally{form.inert=false}
    };
    d.append(form);d.showModal();
  }
  async function library(){
    const d=dialog('저장한 시험지');
    const list=el('div','bm-list'),file=el('input'),message=el('p','bm-error');
    file.type='file';file.hidden=true;file.accept='.json';
    async function load(value){
      const sheet=restore(value,source?await source.catalog():await savedRows(value),format);
      if(!d.open)return;
      d.close();open({...sheet,fresh:true});
    }
    file.onchange=async()=>{
      if(!file.files[0])return;
      try{await load(JSON.parse(await file.files[0].text()))}catch{message.textContent='저장한 '+course+' 시험지 파일(.gmap.json)을 선택하세요.'}
      file.value='';
    };
    d.append(el('p','','이 브라우저에 저장한 시험지입니다.'),list,message,file,button('기기에서 파일 열기',()=>file.click(),'bm-primary'));
    d.showModal();
    try{
      const items=await store('list');
      if(!items.length)list.textContent='아직 저장한 시험지가 없습니다.';
      for(const item of items.reverse()){
        const b=button(item.title,async()=>{
          try{await load(await store('get',item.id))}catch{message.textContent='시험지를 열 수 없습니다.'}
        });
        b.append(el('small','',item.count+'문항 · '+new Date(item.saved).toLocaleString('ko-KR')));
        list.append(b);
      }
    }catch{message.textContent='브라우저 저장소를 열 수 없습니다. 파일로 열어 주세요.'}
  }

  function show(host){
    dispose();
    const page=el('section','batch-page be-work bm-work'),bar=el('nav','batch-actions');
    const note=el('p','batch-note');note.setAttribute('role','status');
    const out=el('div','be-output');out.id='worksheet-output';
    bar.append(button('← 문제은행',()=>{location.hash=origin.startsWith(bank)?origin:bank}));
    page.append(bar,note,out);host.replaceChildren(page);
    if(!paper){
      bar.append(button('저장한 시험지',library));note.textContent='저장한 시험지를 열거나 문제은행에서 문제를 선택하세요.';return;
    }
    const sheet=paper,{config}=sheet;
    let entries=sheet.entries;
    const sources=[...new Map(arrange(entries,'source').map(e=>[e.row.id,e.row])).values()];
    const order=select('문제 순서',orders,config.order);
    const again=button('다시 섞기',()=>reorder('shuffle'));
    again.hidden=config.order!=='shuffle';
    const view=select('인쇄 내용',{student:'학생용 문제지',combined:'문제 + 답안',answers:'교사용 정답만',solutions:'정답과 풀이만'},'student');
    const print=button('문제지 인쇄',()=>window.print(),'batch-main');
    const save=button('저장',()=>{
      const d=dialog('시험지 저장');
      const error=el('p','bm-error');
      const current=()=>snapshot(entries,config,viewer.options,format);
      const local=button('이 브라우저에 저장',async()=>{
        local.disabled=true;
        try{await store('put',current());d.close();note.textContent='문제은행의 ‘저장한 시험지’에서 다시 열 수 있습니다.'}
        catch{local.disabled=false;error.textContent='저장 공간이 부족하거나 사용할 수 없습니다. 파일로 저장하세요.'}
      },'bm-primary');
      d.append(el('p','',viewer.options.title+' · '+entries.length+'문항'),local,
        button('기기에 파일로 저장',()=>{download(current());d.close()}),
        el('small','','시험지 파일에는 정답과 풀이도 들어 있습니다. 학생에게는 학생용 문제지를 인쇄해 주세요.'),error);
      d.showModal();
    });
    bar.append(button('다시 만들기',()=>setup(sources,config,viewer.options)),order,again,save,view,print);
    viewer=examViewer(out,bar,sheet.options,course+' 유사문제',kind);
    sheet.options=viewer.options;
    function mark(items){
      try{record(items)}catch{note.textContent='출제 이력을 남기지 못했습니다. 브라우저 저장 권한을 확인하세요.'}
    }
    async function swap(entry){
      const {row,data}=entry;
      try{
        let used=new Set();
        try{used=issued([row])}catch{if(config.exclude)throw Error('출제 이력 확인 실패')}
        const blocked=new Set(entries.filter(e=>e.row.id===row.id&&!e.data.original).map(e=>e.data.ref));
        let replacement;
        if(source){
          do {
            replacement=await source.next(row,config,used,blocked);
            blocked.add(replacement.ref);
          } while(entries.some(e=>e.data.ref===replacement.ref));
        }
        else {
          const data=await sheetData([row],{...config,include:false});
          const pool=candidates(row,config.level,used,blocked,config.exclude,data);
          if(!pool.length){note.textContent=row.page+'쪽 '+row.number+'에 남은 새 문제가 없습니다. 기존 문제를 유지합니다.';return}
          const fresh=pool.filter(x=>!used.has(x.ref));
          const choices=fresh.length?fresh:pool;
          replacement=choices[Math.floor(Math.random()*choices.length)];
        }
        if(!page.isConnected||entry.data!==data)return;
        entry.data=replacement;
        try{render(entry.data.ref)}catch(err){entry.data=data;throw err}
        note.textContent=(entries.indexOf(entry)+1)+'번 문제를 바꿨습니다.';mark([entry]);
      }catch(err){note.textContent=err.message||'문제를 바꾸지 못했습니다.'}
    }
    function block(entry,i,mode){
      const {row,data}=entry;
      const box=el('section');
      box.dataset.ref=data.ref;
      if(intro)box.dataset.intro='1';
      box.dataset.practice=/확인|심화|경시|특강|미션|리뷰|연습|탐구/.test(row.section||row.number||'')?'1':'0';
      const content=el('div','be-content');
      const picture=s=>{
        if(!s)return;
        const v=el('div','be-visual');drawVisual(v,s);sizeExamFigure(v);content.append(v);
        if(!intro)return;
        v.shadowRoot?.append(el('style','','svg,svg *{font-family:"Noto Serif KR","AppleMyungjo",serif!important}'));
        // 2단(너비 약 320px·높이 약 210px)에 넣었을 때 그림 글자가 8px 아래면 1단으로 싣는다.
        const [,,w,h]=(String(s).match(/viewBox="([^"]+)"/)?.[1]||'').split(/\s+/).map(Number);
        const sizes=[...String(s).split(/<g font-family="Nanum/)[0].matchAll(/<text[^>]*font-size="([\d.]+)"/g)].map(m=>+m[1]);
        if(w>=500||(sizes.length&&w&&h&&Math.min(...sizes)*Math.min(270/w,210/h)<8)){
          box.dataset.wide='1';
          // 1단은 한 쪽에 두 문항: 세로로 긴 그림도 글자가 읽히게 높이를 늘린다.
          v.shadowRoot?.append(el('style','','.visual-content,.visual-content svg{max-height:'+(mode!=='student'?'85mm':data.prompt.length>135?'72mm':'94mm')+'!important}'));
        }
      };
      if(config.order==='type'&&mode!=='answers'&&mode!=='student')content.append(el('div','bm-type',typeOf(row)));
      if(mode==='student'){
        if(data.prompt.length>135)box.dataset.long='1';
        content.append(el('p','',data.prompt.replace(/오른쪽 (그림|표)/g,'아래 $1').replace(/^같은 그림에서/,'그림에서')));
        picture(data.visual);
        if(!data.original&&data.canSwap){
          const b=button('바꾸기 ↻',()=>swap(entry),'swap');
          b.setAttribute('aria-label',(i+1)+'번 문제 바꾸기');box.append(b);
        }
      }else{
        const answer=Array.isArray(data.answer)?data.answer.join(', '):typeof data.answer==='object'?Object.entries(data.answer).map(([k,v])=>k+' '+v).join(', '):String(data.answer);
        const needsFigure=data.solpic&&needsAnswerFigure(answer,data.prompt);
        box.append(el('div','worksheet-answer',needsFigure?answer.replace(/풀이 그림 참고/g,'아래 그림').replace(/풀이 그림의/g,'아래 그림의'):answer));
        if(mode==='answers'&&needsFigure)picture(data.solpic);
        if(mode==='solutions'){
          box.append(el('div','worksheet-solution',data.solution));
          picture(data.solpic);
        }
      }
      box.append(content);
      return box;
    }
    function render(ref){
      const mode=view.value;
      viewer.render(kind=>entries.map((entry,i)=>block(entry,i,kind||'student')),mode==='student'?false:mode,ref);
      print.textContent=mode==='student'?'문제지 인쇄':mode==='combined'?'문제 + 답안 인쇄':mode==='answers'?'정답 인쇄':'정답·풀이 인쇄';
      note.textContent=entries.length+'문항 · '+view.selectedOptions[0].textContent;
    }
    function reorder(value){
      sheet.entries=entries=arrange(entries,value);config.order=value;
      again.hidden=value!=='shuffle';render(entries[0]?.data.ref);
    }
    order.onchange=()=>reorder(order.value);
    view.onchange=()=>render();
    render();
    if(sheet.fresh){sheet.fresh=false;mark(entries)}
  }
  return {setup,library,show,dispose,get options(){return draft},setOptions(level,copies,mode){Object.assign(draft,{level,copies,mode})}};
}
