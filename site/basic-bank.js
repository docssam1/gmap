import {drawVisual} from './visual.js?v=fb463';
import {search} from './public_search.js?v=intro1';

// 교재별 문제은행: 좌측 단원, 우측 단원 전체 목록. 모든 스타일은 .bbx 아래로 한정된다.
const memo=new Map();
const LEVELS=[['easy','더 쉽게'],['same','같은 난이도'],['hard','더 어렵게']];
const COPIES=[1,2,3];

function startState(rows,volumes,locations){
  if(!volumes.length){
    const requested=location.hash.split('/')[2];
    const chapter=rows.some(r=>r.chapter===requested)?requested:rows[0]?.chapter;
    return {chapter,term:'',mode:'similar',level:'same',copies:1};
  }
  const slugs=volumes.map(v=>v.slug);
  const [head,,hv,hc]=location.hash.replace(/^#/,'').split('/');
  let last;
  try{const id=sessionStorage.getItem('basicLastId');const loc=locations?.[id];last=loc?{volume:loc[0],chapter:loc[1]}:id&&rows.find(r=>String(r.id)===id)}catch{}
  let volume=head==='bank'&&slugs.includes(hv)?hv:(last&&slugs.includes(last.volume)?last.volume:(slugs.includes('upper')?'upper':slugs[0]));
  const inVolume=rows.filter(r=>r.volume===volume);
  const has=c=>inVolume.some(r=>String(r.chapter)===String(c));
  let chapter=head==='bank'&&hc&&has(hc)?String(hc):(last&&last.volume===volume&&has(last.chapter)?String(last.chapter):(has(1)?'1':String(inVolume[0]?.chapter??'')));
  return {volume,chapter,term:'',mode:'similar',level:'same',copies:1};
}

export function basicBank(host,{scope,title,rows,volumes,batch,api,esc,locations,loadRows,preview}){
  const olympiad=scope==='olympiad';
  const state=memo.get(scope)||startState(rows,volumes,locations);
  if(location.hash.split('/').length>2){
    const {volume,chapter}=startState(rows,volumes,locations);
    if(volume!==state.volume||chapter!==state.chapter)Object.assign(state,{volume,chapter,term:'',picked:false});
  }
  const {level,copies}=batch.maker.options;
  Object.assign(state,{level,copies});
  memo.set(scope,state);
  const vlabel=slug=>(volumes.find(v=>v.slug===slug)?.label||slug);
  const unitsOf=volume=>{
    const m=new Map();
    for(const r of rows)if(r.volume===volume&&!m.has(String(r.chapter)))m.set(String(r.chapter),r.unit);
    return [...m];
  };
  host.innerHTML=`<section class="bbx ${olympiad?'bbx-oly':''}" aria-label="${esc(title)}">
    <aside class="bbx-side">
      <div class="bbx-vols"  role="group" aria-label="권">${volumes.map(v=>`<button type="button" data-vol="${esc(v.slug)}">${esc(v.label)}</button>`).join('')}</div>
      <nav class="bbx-units" aria-label="단원"></nav>
    </aside>
    <div class="bbx-main">
      <div class="bbx-selects">
        <select aria-label="권">${volumes.map(v=>`<option value="${esc(v.slug)}">${esc(v.label)}권</option>`).join('')}</select>
        <select aria-label="단원"></select>
      </div>
      <div class="bbx-bar">
        <h2></h2>
        <button type="button" class="bbx-saved">저장한 시험지</button>
        <div class="bbx-seg bbx-modes" role="group" aria-label="시험지에 넣을 문제"><button type="button" data-mode="original">원본만</button><button type="button" data-mode="mixed">원본 포함</button><button type="button" data-mode="similar">유사문제만</button></div>
        <span class="bbx-break"></span>
        <div class="bbx-opt bbx-wide"><span>난이도</span><div class="bbx-seg" role="group" aria-label="난이도">${LEVELS.map(([k,t])=>`<button type="button" data-level="${k}">${t}</button>`).join('')}</div></div>
        <div class="bbx-opt bbx-wide"><span>문제당 개수</span><div class="bbx-seg" role="group" aria-label="문제당 개수">${COPIES.map(n=>`<button type="button" data-copies="${n}">${n}</button>`).join('')}</div></div>
        <select class="bbx-opt bbx-narrow" aria-label="난이도">${LEVELS.map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select>
        <select class="bbx-opt bbx-narrow" aria-label="문제당 개수">${COPIES.map(n=>`<option value="${n}">${n}개</option>`).join('')}</select>
        <input type="search" class="bbx-q" placeholder="단원, 쪽, 번호, 유형 검색"  aria-label="전체 교재에서 문제 찾기" maxlength="150">
      </div>
      <div class="bbx-filter">
        <select aria-label="문항 구분"><option value="">전체 구분</option></select>
        ${olympiad?'<select aria-label="원본 난이도"><option value="">원본 난이도 전체</option></select>':''}
        <button type="button" class="bbx-picked" aria-pressed="false">선택한 문제만</button>
        <button class="bbx-reset" type="button">필터 초기화</button>
      </div>
      <div class="bbx-table">
        <div class="bbx-th"><label title="목록 전체 선택 / 해제"><input class="bbx-all" type="checkbox" aria-label="목록 전체 선택"><span>전체</span></label><span>쪽</span><span>번호</span><span>제목 <small role="status"></small></span></div>
        <div class="bbx-rows" role="list"></div>
      </div>
    </div>
    <dialog class="bbx-peek" aria-labelledby="bbx-source">
      <div class="bbx-phead"><strong id="bbx-source"></strong><button type="button" aria-label="미리보기 닫기">×</button></div>
      <div class="bbx-pbody"></div>
      <a class="bbx-plink">문제·풀이 ↗</a>
    </dialog>
  </section>`;
  const $=s=>host.querySelector(s),$$=s=>[...host.querySelectorAll(s)];
  const root=$('.bbx'),rowsBox=$('.bbx-rows'),query=$('.bbx-q'),heading=$('h2'),status=$('.bbx-th [role=status]');
  const [volSel,unitSel]=$$('.bbx-selects select');
  const [levelSel,copiesSel]=$$('select.bbx-narrow');
  const peek=$('.bbx-peek'),body=$('.bbx-pbody'),plink=$('.bbx-plink');
  let active,showTimer,hideTimer,revision=0;
  const all=$('.bbx-all');
  $('.bbx-saved').onclick=batch.maker.library;
  const category=$('[aria-label="문항 구분"]'),difficulty=$('[aria-label="원본 난이도"]');
  const picked=$('.bbx-picked');
  const kind=r=>r.section||r.number?.replace(/\s*\d+.*$/,'').trim();
  if(difficulty)for(const level of [...new Set(rows.map(r=>r.level))].sort())difficulty.add(new Option('원본 '+level+'단계',level));
  let found=[],request=0;
  all.onchange=()=>batch.pickAll(found,all.checked);
  root.addEventListener('pickchange',()=>{
    const selected=batch.selectedRows();
    if(state.picked&&found.some(r=>!selected.some(s=>s.id===r.id))){draw();return}
    const totals=new Map();
    for(const r of selected)if(r.volume===state.volume)totals.set(String(r.chapter),(totals.get(String(r.chapter))||0)+1);
    for(const b of $$('.bbx-units button')){
      const n=totals.get(b.dataset.unit);
      b.querySelector('small').textContent=n||'';
    }
    for(const option of unitSel.options){
      const n=totals.get(option.value);
      option.textContent=(option.dataset.name||option.textContent)+(n?' · '+n+'개 선택':'');
    }
    picked.textContent='선택한 문제만'+(selected.length?' ('+selected.length+')':'');
    const count=rowsBox.querySelectorAll('[aria-pressed=true]').length;
    const total=rowsBox.querySelectorAll('.bbx-pick').length;
    all.disabled=!total;all.checked=!!total&&count===total;
    all.indeterminate=count>0&&count<total;
    status.textContent=count?'선택 '+count+' / '+total:'전체 '+total+'문항';
  });
  rowsBox.onscroll=()=>{if(!peek.matches(':modal'))close()};

  /* ----- 미리보기 (book-bank.js와 동일한 hover/click 동작) ----- */
  function close(){
    clearTimeout(showTimer);clearTimeout(hideTimer);revision++;
    active?.classList.remove('bbx-active');active=null;
    if(peek.open)peek.close();
  }
  async function show(card,r,x,modal=false){
    close();
    if(!card.isConnected)return;
    const ticket=revision;
    active=card;card.classList.add('bbx-active');
    $('#bbx-source').textContent=[r.book,r.chapter+'단원',r.page+'쪽',r.number].join(' · ');
    plink.href='#q/'+r.id;
    body.textContent='문제를 불러오고 있어요.';
    if(modal){peek.style.removeProperty('left');peek.style.removeProperty('top');peek.showModal()}
    else peek.setAttribute('open','');
    function position(){
      if(modal)return;
      const box=card.getBoundingClientRect(),w=peek.offsetWidth,h=peek.offsetHeight;
      const left=x<innerWidth/2?Math.min(x+24,innerWidth-w-12):Math.max(12,x-w-24);
      const bottom=Math.max(...[...document.querySelectorAll('.selection-dock,.batch-dock')].map(d=>d.offsetHeight),0);
      peek.style.left=Math.max(8,left)+'px';
      peek.style.top=Math.max(8,Math.min(box.top+box.height/2-h/2,innerHeight-h-bottom-10))+'px';
    }
    position();
    try{
      const item=preview?await preview(r):await api('/api/item?id='+r.id);
      if(ticket!==revision||!peek.isConnected)return;
      const p=document.createElement('p');
      p.textContent=item.prompt||'이 문제는 미리보기를 준비하고 있어요.';
      body.replaceChildren(p);
      if(item.visual){const fig=document.createElement('div');body.append(fig);drawVisual(fig,item.visual)}
    }catch{if(ticket!==revision)return;body.textContent='미리보기를 불러오지 못했어요. 문제·풀이에서 다시 열어 보세요.'}
    body.scrollTop=0;position();
  }
  function later(){
    clearTimeout(showTimer);clearTimeout(hideTimer);
    if(!peek.matches(':modal'))hideTimer=setTimeout(close,180);
  }
  function bindPreview(card,r){
    card.querySelector('.bbx-view').onclick=()=>show(card,r,0,true);
    card.onpointerenter=e=>{
      if(e.pointerType!=='mouse'||peek.matches(':modal'))return;
      clearTimeout(hideTimer);clearTimeout(showTimer);
      if(active===card)return;
      const x=e.clientX;
      showTimer=setTimeout(()=>show(card,r,x),180);
    };
    card.onpointerleave=later;
    card.firstElementChild.addEventListener('click',close);
  }
  peek.onpointerenter=()=>clearTimeout(hideTimer);
  peek.onpointerleave=later;
  peek.oncancel=close;
  peek.querySelector('.bbx-phead button').onclick=close;
  peek.onclick=e=>{if(e.target===peek)close()};
  const escClose=e=>{if(e.key==='Escape')close()};
  const onMove=()=>{if(!peek.matches(':modal'))close()};
  addEventListener('keydown',escClose);
  addEventListener('resize',onMove);

  /* ----- 상태 → 화면 ----- */
  function options(){
    for(const b of $$('[data-level]'))b.setAttribute('aria-pressed',b.dataset.level===state.level);
    for(const b of $$('[data-copies]'))b.setAttribute('aria-pressed',+b.dataset.copies===state.copies);
    levelSel.value=state.level;copiesSel.value=state.copies;
    batch.maker.setOptions(state.level,state.copies,state.mode);
    batch.refresh();
  }
  function nav(){
    const units=unitsOf(state.volume);
    root.dataset.mode=state.mode;
    picked.setAttribute('aria-pressed',!!state.picked);
    if(!olympiad)document.querySelector('#fields-link').href='#'+scope+'/'+state.volume+'/'+state.chapter;
    for(const b of $$('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===state.mode);
    for(const b of $$('[data-vol]'))b.setAttribute('aria-pressed',b.dataset.vol===state.volume);
    $('.bbx-units').replaceChildren(...units.map(([c,u])=>{
      const b=document.createElement('button');
      b.type='button';b.dataset.unit=c;
      if(!state.picked&&!state.term.trim()&&c===state.chapter)b.setAttribute('aria-current','true');
      const n=document.createElement('b');n.textContent=c;
      const name=document.createElement('span');name.textContent=u;
      b.append(n,name,document.createElement('small'));return b;
    }));
    volSel.value=state.volume;
    unitSel.replaceChildren(...units.map(([c,u])=>new Option(c+'. '+u,c)));
    for(const opt of unitSel.options)opt.dataset.name=opt.textContent;
    unitSel.value=state.picked||state.term.trim()?'':state.chapter;
    if(!unitSel.value)unitSel.add(new Option(state.picked?'선택한 문제':'검색 결과','',true,true),0);
    if(difficulty)difficulty.value=state.difficulty||'';
    query.value=state.term;
    const unit=units.find(([c])=>c===state.chapter);
    heading.textContent=state.picked?'선택한 문제':state.term.trim()?'검색 결과':olympiad?state.chapter+'단원 '+(unit?.[1]||''):`${vlabel(state.volume)}권 ${state.chapter}단원 ${unit?unit[1]:''}`;
  }
  async function draw(){
    close();
    const ticket=++request, term=state.term.trim();
    const searching=!!term;
    rowsBox.scrollTop=0;
    found=[];all.disabled=true;all.checked=all.indeterminate=false;
    status.textContent='불러오는 중';
    rowsBox.replaceChildren();
    try{
      const list=state.picked?batch.selectedRows():loadRows?await loadRows(state):rows;
      if(ticket!==request||!root.isConnected)return;
      found=state.picked?list:searching?search(term,list,list.length):
        list.filter(r=>r.volume===state.volume&&String(r.chapter)===state.chapter);
      const kinds=[...new Set(found.map(kind).filter(Boolean))];
      category.replaceChildren(new Option('전체 구분',''),...kinds.map(k=>new Option(k,k)));
      if(!kinds.includes(state.kind))state.kind='';
      category.value=state.kind;
      found=found.filter(r=>(!state.kind||kind(r)===state.kind)&&(!state.difficulty||r.level===state.difficulty));
    }catch{
      if(ticket!==request)return;
      status.textContent='';
      const retry=document.createElement('button');
      retry.textContent='문제 목록 다시 불러오기';retry.onclick=draw;rowsBox.replaceChildren(retry);
      return;
    }
    if(!found.length)rowsBox.innerHTML=state.picked&&!batch.selectedRows().length?'<p class="bbx-empty">선택한 문제가 없어요. 단원을 골라 문제를 담아 보세요.</p>':'<p class="bbx-empty">찾은 문제가 없어요. 단원이나 검색 조건을 바꿔 보세요.</p>';
    for(const r of found){
      const card=document.createElement('div');
      card.className='bbx-row';card.setAttribute('role','listitem');
      const where=searching||state.picked?`<small>${olympiad?'':esc(vlabel(r.volume))+'권 '}${esc(r.chapter)}단원 ${esc(r.unit)}</small>`:'';
      card.innerHTML=`<button type="button" class="bbx-pick" data-preview="${esc(r.id)}"><i class="bbx-box" aria-hidden="true"></i><span>${esc(r.page)}</span><span class="bbx-number">${esc(r.number)}</span><span class="bbx-cap">${olympiad?'<em>'+esc(r.level)+'단계</em>':''}${esc(r.caption||r.unit)}${where}</span></button><button type="button" class="bbx-view" aria-haspopup="dialog" aria-label="${esc((r.caption||r.unit)+' 미리보기')}">미리보기</button>`;
      const pick=card.firstElementChild;
      batch.bind(pick,r);
      bindPreview(card,r);
      rowsBox.append(card);
    }
    batch.refresh();
  }
  function go(patch){
    if(patch.chapter||patch.volume||'term' in patch)state.picked=false;
    if(patch.chapter||patch.volume)Object.assign(state,{kind:'',difficulty:''});
    Object.assign(state,patch);
    if(patch.volume||patch.chapter)history.replaceState(history.state,'',olympiad?'#bank/olympiad/'+state.chapter:'#bank/'+scope+'/'+state.volume+'/'+state.chapter);
    nav();draw();
  }

  /* ----- 이벤트 ----- */
  root.addEventListener('click',e=>{
    const t=e.target.closest('button');
    if(!t)return;
    if(t.dataset.vol){const c=unitsOf(t.dataset.vol)[0]?.[0]||'';go({volume:t.dataset.vol,chapter:c,term:''})}
    else if(t.dataset.unit)go({chapter:t.dataset.unit,term:''});
    else if(t.dataset.mode){go({mode:t.dataset.mode});options()}
    else if(t.dataset.level){state.level=t.dataset.level;options()}
    else if(t.dataset.copies){state.copies=+t.dataset.copies;options()}
  });
  volSel.onchange=()=>go({volume:volSel.value,chapter:unitsOf(volSel.value)[0]?.[0]||'',term:''});
  unitSel.onchange=()=>go({chapter:unitSel.value,term:''});
  levelSel.oninput=()=>{state.level=levelSel.value;options()};
  copiesSel.oninput=()=>{state.copies=+copiesSel.value;options()};
  query.oninput=()=>go({term:query.value});
  category.onchange=()=>go({kind:category.value});
  if(difficulty)difficulty.onchange=()=>go({difficulty:difficulty.value});
  picked.onclick=()=>go({term:'',picked:!state.picked,kind:'',difficulty:''});
  $('.bbx-reset').onclick=()=>go({term:'',kind:'',difficulty:''});

  nav();options();draw();
  try{
    if(!olympiad&&sessionStorage.getItem('basicFind')){
      sessionStorage.removeItem('basicFind');query.focus();query.select();
    }
  }catch{}
  return ()=>{
    ++request;close();
    removeEventListener('keydown',escClose);
    removeEventListener('resize',onMove);
  };
}
