import {paperFields,paperStyle,coverContent} from './paper-style.js?v=7';
// Fields Basic 시험지: 설정 대화상자와 A4 시험지 페이지 생성.
const DEFAULT_TITLE='필즈 베이직 유사문제';
const PALETTE=[ // 파랑, 황토, 보라, 자홍, 초록, 주황, 파랑, 갈색, 청록
  ['#206e83','#175369','#e4f0f5'],['#88600e','#7a5410','#f8efd9'],['#7b4fc4','#47287f','#f0e9fa'],
  ['#99315e','#7d1b55','#fae6f2'],['#386d36','#17603a','#e5f5ec'],['#af4d13','#8f4410','#fcebdc'],
  ['#2f6fd0','#173f86','#e8f0fc'],['#8a5a3a','#51321c','#f1e7df'],['#126d62','#0d5f5f','#e0f4f4']
];
const NS='http://www.w3.org/2000/svg';
const el=(tag,cls='',text='')=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text)n.textContent=text;
  return n;
};
const two=n=>String(n).padStart(2,'0');
const roundOf=o=>Math.min(99,Math.max(1,Math.trunc(Number(o.round))||1));
const titleOf=o=>(o.title||'').trim()||DEFAULT_TITLE;

function paint(node,options){
  const [main,dark,light]=PALETTE[(roundOf(options)-1)%PALETTE.length];
  node.style.setProperty('--be-main',main);
  node.style.setProperty('--be-dark',dark);
  node.style.setProperty('--be-light',light);
}

export function examSettings(onChange,defaultTitle=DEFAULT_TITLE,kind){
  const options={...paperStyle(),cover:true,title:defaultTitle,name:'',round:1,minutes:''};
  const root=el('div','be-settings');
  const open=el('button','be-open');
  open.type='button';
  const label=el('span','be-open-label','시험지 설정'),current=el('span','be-open-title');
  open.append(label,current);
  const dialog=el('dialog','be-dialog');
  dialog.setAttribute('aria-labelledby','be-dialog-title');
  const form=el('form','be-form');
  form.method='dialog';
  const heading=el('h2','be-dialog-title','시험지 설정');
  heading.id='be-dialog-title';

  const field=(text,input,hint)=>{
    const wrap=el('label','be-field');
    wrap.append(el('span','be-field-name',text),input);
    if(hint)wrap.append(el('small','be-hint',hint));
    return wrap;
  };
  const input=(type,attrs={})=>{
    const n=el('input','be-input');
    n.type=type;
    Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
    return n;
  };
  const title=input('text',{maxlength:40}),name=input('text',{maxlength:20}),
    round=input('number',{min:1,max:99,step:1,required:''}),
    minutes=input('number',{min:1,max:300,step:1,inputmode:'numeric'});
  const fields=paperFields(options,[],kind);
  const actions=el('div','be-actions'),cancel=el('button','be-cancel','취소'),apply=el('button','be-apply','적용');
  cancel.type='button';apply.type='submit';
  actions.append(cancel,apply);
  form.append(heading,field('시험지 제목',title),fields.root,field('학생 이름 (선택)',name),
    field('회차',round),field('제한 시간 (분, 선택)',minutes),actions);
  dialog.append(form);
  root.append(open,dialog);

  const show=()=>{current.textContent=titleOf(options);};
  show();
  open.onclick=()=>{
    fields.reset(options);title.value=options.title;name.value=options.name;
    round.value=String(options.round);minutes.value=String(options.minutes);
    dialog.showModal();
  };
  cancel.onclick=()=>dialog.close();
  form.onsubmit=e=>{
    e.preventDefault();
    const r=Number(round.value),m=minutes.value.trim();
    if(!Number.isInteger(r)||r<1||r>99){round.setCustomValidity('1~99 사이 숫자를 입력하세요.');round.reportValidity();return;}
    round.setCustomValidity('');
    Object.assign(options,fields.read());
    options.title=title.value.trim()||defaultTitle;
    options.name=name.value.trim();
    options.round=r;
    options.minutes=m&&Number(m)>0?Math.min(300,Math.trunc(Number(m))):'';
    show();dialog.close();
    onChange();
  };
  round.oninput=()=>round.setCustomValidity('');
  return {element:root,options};
}

function pin(number){
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox','0 0 60 76');
  svg.setAttribute('class','be-pin');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(NS,'path');
  path.setAttribute('d','M30 2C15 2 4 13 4 27c0 19 26 47 26 47s26-28 26-47C56 13 45 2 30 2z');
  const dot=document.createElementNS(NS,'circle');
  dot.setAttribute('cx','30');dot.setAttribute('cy','27');dot.setAttribute('r','19');
  const text=document.createElementNS(NS,'text');
  text.setAttribute('x','30');text.setAttribute('y','27');
  text.setAttribute('text-anchor','middle');text.setAttribute('dominant-baseline','central');
  text.setAttribute('font-size',number>9?'20':'24');
  text.textContent=String(number);
  svg.append(path,dot,text);
  return svg;
}

function coverPage(count,options){
  const page=el('section','be-page be-cover');
  paint(page,options);
  const panel=el('div','be-panel');
  const band=el('div','be-band','초등과정 대비');
  const title=el('h1','be-cover-title',titleOf(options));
  if(title.textContent.length>14)title.style.fontSize='8.6mm';
  const round=el('div','be-round');
  round.append(pin(roundOf(options)),el('span','be-round-unit','회'));
  const table=el('table','be-info');
  const rows=[['학교','','학년',''],['이름',options.name,options.assessment?'맞힌 수':'점수',options.assessment?'　 / '+count:'　　/ 100']];
  for(const row of rows){
    const tr=el('tr');
    row.forEach((v,i)=>tr.append(el(i%2?'td':'th','',v)));
    table.append(tr);
  }
  const meta=el('p','be-meta');
  meta.textContent=[options.minutes?'제한 시간 '+options.minutes+'분':'','문항 수 '+count+'문제'].filter(Boolean).join('  ·  ');
  panel.append(band,title,round,table,meta,el('p','be-info-note','답은 답란에 쓰고, 단위가 있으면 함께 쓰세요.'),el('div','be-brand','GFIELD'));
  page.append(panel);
  return page;
}

function item(block,number,teacher){
  const box=el('article','be-item');
  if(teacher==='answers')box.classList.add('bm-short');
  box.append(el('span','be-number',two(number)));
  const body=el('div','be-body');
  const content=block.querySelector('.be-content');
  if(content)body.append(content); // retain the sanitized drawing's shadow DOM
  box.dataset.ref=block.dataset.ref;
  if(block.dataset.intro)box.dataset.intro='1';
  const swap=block.querySelector('.swap');
  if(swap&&!teacher)box.append(swap);
  box.append(body);
  const line=el('div','be-answer');
  line.append(el('span','be-answer-label',teacher?'정답':'답'));
  const answer=teacher&&block.querySelector('.worksheet-answer');
  if(answer){
    const text=el('span','be-answer-text');
    text.append(...answer.cloneNode(true).childNodes);
    line.append(text);
  }
  box.append(line);
  const solution=teacher&&block.querySelector('.worksheet-solution');
  if(solution){
    const s=el('div','be-solution');
    s.append(...[...solution.cloneNode(true).childNodes]);
    box.append(s);
  }
  if(teacher==='solutions'||teacher==='answers')box.prepend(line);
  return box;
}

function listPage(chunk,start,total,pageNo,teacher,options){
  const page=el('section','be-page be-sheet');
  if(teacher)page.classList.add('be-key');
  paint(page,options);
  const head=el('header','be-head');
  const last=start+chunk.length;
  head.append(el('strong','be-head-title',titleOf(options)),el('span','be-head-round',roundOf(options)+'회'),
    el('span','be-range',start+1+'~'+last+'번'));
  const meta=el('div','be-student');
  if(teacher)meta.textContent=teacher==='answers'?'교사용 정답':'정답과 풀이';
  if(teacher==='answers'||teacher==='solutions')page.classList.add('bm-'+teacher);
  if(!teacher&&!options.cover)meta.textContent='이름　'+(options.name||'_________________')+'　'+(options.minutes?'제한 시간 '+options.minutes+'분':'');
  const body=el('div','be-columns');
  const style=paperStyle(options);
  const wide=teacher!=='answers'&&chunk.some(b=>b.dataset.wide);
  const single=wide||(!teacher&&style.perPage===2);
  if(!teacher){
    page.classList.add('pf-'+style.layout);
    if(style.layout==='exam')meta.textContent='반　　　　　　　 이름　'+(options.name||'_________________')+'　　 날짜　________________'+(options.minutes?'　　 '+options.minutes+'분':'');
    if(single)page.classList.add('pf-single');
  }
  if(wide)page.classList.add('pf-wide');
  const split=single?chunk.length:teacher==='answers'?Math.ceil(chunk.length/2):chunk.length<=2?1:chunk.length<=4?2:3;
  [chunk.slice(0,split),chunk.slice(split)].forEach((part,c)=>{
    if(single&&c)return;
    const col=el('div','be-column');
    part.forEach((b,i)=>col.append(item(b,start+c*split+i+1,teacher)));
    body.append(col);
  });
  const foot=el('footer','be-foot');
  foot.append(el('span','',style.publisher+(style.numbering?'　'+pageNo:'')));
  page.append(head);
  if(meta.textContent)page.append(meta);
  page.append(body,foot);
  return page;
}

export function examPages(blocks,teacher,options){
  const root=el('div','be-pages');
  const list=[...blocks];
  const style=paperStyle(options);
  if(!teacher&&options.cover){
    const page=el('section','be-page');
    root.append(options.design?coverContent(page,{...options,title:titleOf(options)},'GMAP　 ·　제'+roundOf(options)+'회',list.length):coverPage(list.length,options));
  }
  const density=b=>teacher==='answers'?20:teacher==='solutions'?4:teacher?2:
    b.dataset.practice==='1'&&style.practicePerPage?style.practicePerPage:style.perPage;
  for(let i=0,p=1;i<list.length;p++){
    const step=density(list[i]);
    let chunk=list.slice(i,i+step);
    const boundary=chunk.findIndex(b=>density(b)!==step);
    if(boundary>0)chunk=chunk.slice(0,boundary);
    if(teacher==='answers'){
      // Answer pictures need more room than a short numeric key.
      const weight=block=>Math.max(16,9+Math.ceil(block.querySelector('.worksheet-answer').textContent.length/17)*6)
        +(block.querySelector('.be-visual')?60:0);
      const sum=part=>part.reduce((mm,b)=>mm+weight(b),0);
      while(chunk.length>2){
        const mid=Math.ceil(chunk.length/2);
        if(Math.max(sum(chunk.slice(0,mid)),sum(chunk.slice(mid)))<=235)break;
        chunk.pop();
      }
    }
    if(!teacher&&step===6&&chunk.some(b=>b.querySelector('.be-visual')||b.textContent.length>90))chunk=chunk.slice(0,4);
    if(!teacher&&chunk.some(b=>b.dataset.long||b.textContent.length>(style.layout==='book'?115:135)||
      (b.querySelector('.be-visual')&&b.textContent.length>84)))chunk=chunk.slice(0,2);
    if(teacher==='solutions'&&chunk.some(b=>b.querySelector('.worksheet-answer').textContent.length+
        b.querySelector('.worksheet-solution').textContent.length>140))chunk=chunk.slice(0,2);
    if(teacher!=='answers'&&chunk.some(b=>b.dataset.wide))chunk=chunk.slice(0,2);
    root.append(listPage(chunk,i,list.length,p,teacher,{...options,perPage:step}));
    i+=chunk.length;
  }
  return root;
}

// The viewer and print share the same DOM. Only the current spread is scaled on screen.
export function examViewer(host,actions,previous,defaultTitle,kind){
  let index=0,pages=[],isKey=false;
  const settings=examSettings(()=>{index=0;rebuild()},defaultTitle,kind);
  if(previous){
    Object.assign(settings.options,previous);
    settings.element.querySelector('.be-open-title').textContent=titleOf(settings.options);
  }
  const bar=el('div','be-nav');
  const prev=el('button','','‹ 이전'),next=el('button','','다음 ›'),status=el('span');
  const zoom=el('button','','확대');
  let enlarged=false;
  bar.append(prev,status,next,zoom);
  actions.append(settings.element);
  const stage=el('div','be-stage');
  host.replaceChildren(stage,bar);
  const cap=()=>stage.clientWidth>stage.clientHeight*1.27&&stage.clientWidth>610&&!enlarged?2:1;
  function layout(){
    const n=cap(),count=pages.length;
    if(!count)return;
    index=Math.max(0,Math.min(index,count-1));
    index-=index%n;
    pages.forEach((page,i)=>{
      page.classList.toggle('be-current',i>=index&&i<index+n);
    });
    const current=pages[index];
    const width=current.offsetWidth,height=current.offsetHeight;
    const k= Math.min(count-index,n);
    const ratio=(stage.clientWidth-24-(k-1)*12)/k/width;
    const scale=enlarged?Math.max(0.85,Math.min(1.2,ratio)):Math.min(ratio,(stage.clientHeight-20)/height);
    stage.style.setProperty('--be-scale',scale);
    stage.style.setProperty('--be-x',width*scale+'px');
    stage.style.setProperty('--be-y',height*scale+'px');
    stage.classList.toggle('be-zoomed',enlarged);
    stage.scrollTop=stage.scrollLeft=0;
    prev.disabled=index===0;next.disabled=index+n>=count;
    status.textContent=(index+1)+(k>1?'–'+(index+k):'')+' / '+count+'쪽';
  }
  prev.onclick=()=>{index-=cap();layout()};
  next.onclick=()=>{index+=cap();layout()};
  zoom.onclick=()=>{enlarged=!enlarged;zoom.textContent=enlarged?'한 화면':'확대';layout()};
  let makeBlocks;
  function rebuild(){
    if(!makeBlocks)return;
    const first=isKey==='combined'?false:isKey;
    const sheet=examPages(makeBlocks(first),first,settings.options);
    if(isKey==='combined'){
      const answers=examPages(makeBlocks('answers'),'answers',settings.options);
      sheet.append(...Array.from(answers.children));
    }
    pages=Array.from(sheet.children);
    stage.replaceChildren(sheet);
    layout();
  }
  const resize=new ResizeObserver(layout);
  resize.observe(stage);
  return {
    render(make,teacher,ref){
      makeBlocks=make;
      if(isKey!==teacher)index=0;
      isKey=teacher;
      rebuild();
      if(ref){
        const i=pages.findIndex(p=>Array.from(p.querySelectorAll('.be-item')).some(b=>b.dataset.ref===ref));
        if(i>=0){index=i;layout()}
      }
    },
    options:settings.options,dispose:()=>resize.disconnect()
  };
}

// The single-question preview uses the exact variant already displayed by the reader.
export function previewOne(data,teacher,drawVisual){
  const layer=el('section','be-work be-single');
  layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');
  layer.setAttribute('aria-label','시험지 미리보기');
  const bar=el('nav','batch-actions'),out=el('div','be-output');
  const close=el('button','','← 문제로'),print=el('button','batch-main',teacher?'풀이 인쇄':'문제지 인쇄');
  const focus=document.activeElement;
  const app=document.querySelector('#app');
  app.inert=true;
  layer.append(bar,out);bar.append(close,print);
  document.body.append(layer);
  const view=examViewer(out,bar);
  view.render(()=>{
    const block=el('section'),content=el('div','be-content');
    content.append(el('p','',data.prompt.replace(/오른쪽 (그림|표)/g,'아래 $1')));
    if(data.visual){
      const figure=el('div','be-visual');drawVisual(figure,data.visual);
      sizeExamFigure(figure);content.append(figure);
    }
    block.append(content);
    if(teacher)block.append(el('div','worksheet-answer',String(data.answer)),el('div','worksheet-solution',data.solution));
    return [block];
  },teacher);
  print.onclick=()=>window.print();
  const key=e=>{if(e.key==='Escape'&&!layer.querySelector('dialog[open]'))exit()};
  function exit(){
    view.dispose();layer.remove();app.inert=false;
    removeEventListener('keydown',key);removeEventListener('hashchange',exit);
    if(focus?.isConnected)focus.focus();
  }
  close.onclick=exit;close.focus();
  addEventListener('keydown',key);addEventListener('hashchange',exit);
}
export function sizeExamFigure(v){
  const style=el('style','','.visual-content,.visual-content svg{width:100%!important;height:auto!important;max-height:56mm!important;overflow:visible!important}');
  v.shadowRoot?.append(style);
}
