import {areas,concepts,conceptById,conceptFor,nextConcepts,hintSteps,curriculumSource} from './learning-map-data.js?v=intro2';
import {exampleVisual} from './learning-map-visual.js?v=1';
const make=(tag,cls='',text='')=>{
 const el=document.createElement(tag);if(cls)el.className=cls;
 if(text)el.textContent=text;return el;
};
const button=(text,cls='')=>{const b=make('button',cls,text);b.type='button';return b};
const link=(text,href,cls='')=>{const a=make('a',cls,text);a.href=href;return a};
const nodePath=(id,back)=>'#learning-map/'+id+(back?'/'+back:'');
function exampleCard(node){
 const box=make('section','lm-example');
 box.append(make('h3','','다른 예로 확인하기'),make('p','lm-prompt',node.example));
 const visual=exampleVisual(node.id);if(visual)box.append(visual);
 const answer=make('p','lm-example-answer',node.answer);answer.hidden=true;answer.setAttribute('aria-live','polite');
 const show=button('정답 확인','lm-button');show.setAttribute('aria-expanded','false');
 show.onclick=()=>{answer.hidden=!answer.hidden;show.setAttribute('aria-expanded',String(!answer.hidden));show.textContent=answer.hidden?'정답 확인':'정답 접기'};
 box.append(show,answer);return box;
}
function conceptBody(node,back,close){
 const box=make('section','lm-concept-body');
 box.append(make('p','lm-school',node.school),make('p','lm-principle',node.principle),exampleCard(node));
 const parents=make('div','lm-parent-links');
 if(node.requires.length){parents.append(make('h3','','먼저 익힐 개념'));for(const id of node.requires){const a=link(conceptById.get(id).title,nodePath(id,back),'lm-link');a.onclick=close;parents.append(a)}}
 box.append(parents);return box;
}
// On the video workspace the hint stays beside (or beneath on a phone)
// the same unsolved prompt, rather than covering it in a modal.
export function mountInlineHint(host,row,item,{close}={}){
 const node=conceptFor(row);if(!node)return;
 host.replaceChildren();
 const header=make('header','lm-inline-heading');const x=button('접기','lm-button');x.onclick=close;
 header.append(make('h3','','힌트 보기'),x);host.append(header);
 const steps=hintSteps(item,node),list=make('ol','lm-hint-list');list.setAttribute('aria-live','polite');
 const more=button('다음 힌트 보기','lm-button lm-primary');let shown=0;
 const reveal=()=>{if(shown>=steps.length)return;const li=make('li');li.append(make('b','',shown===0?'어디부터 볼까요?':'이 문제의 힌트'),make('p','',steps[shown++]));list.append(li);more.disabled=shown===steps.length;more.textContent=more.disabled?'힌트를 모두 확인했어요':'다음 힌트 보기'};
 more.onclick=reveal;host.append(list,more);reveal();
}
export function openLearningHelp(row,item,kind,{beforeOpen}={}){
 const node=conceptFor(row);if(!node)return;
 beforeOpen?.();
 const d=make('dialog','lm-dialog');d.setAttribute('aria-label',kind==='hint'?'힌트 보기':'사전개념');
 const header=make('header','lm-dialog-header');
 header.append(make('h2','',kind==='hint'?'힌트 보기':'먼저 알아야 할 개념'));
 const close=button('닫기','lm-button');close.onclick=()=>d.close();header.append(close);d.append(header);
 if(kind==='hint'){
  const steps=hintSteps(item,node),list=make('ol','lm-hint-list');list.setAttribute('aria-live','polite');
  d.append(make('p','lm-dialog-sub','한 단계씩 확인해 보세요.'),list);
  let shown=0;const more=button('첫 힌트 보기','lm-button lm-primary');
  const reveal=()=>{if(shown>=steps.length)return;const li=make('li');li.append(make('b','',shown===0?'어디부터 볼까요?':'이 문제의 힌트'),make('p','',steps[shown++]));list.append(li);more.textContent=shown===steps.length?'힌트를 모두 확인했어요':'다음 힌트 보기';more.disabled=shown===steps.length};
  more.onclick=reveal;d.append(more);reveal();
 }else{d.append(make('h3','lm-concept-title',node.title),conceptBody(node,row.id,()=>d.close()))}
 const footer=make('footer','lm-dialog-footer');
 footer.append(link('교과·사고력 연결지도 보기',nodePath(node.id,row.id),'lm-link'));footer.firstChild.onclick=()=>d.close();d.append(footer);
 document.body.append(d);const routeChange=()=>{if(d.open)d.close()};window.addEventListener('hashchange',routeChange);d.addEventListener('close',()=>{window.removeEventListener('hashchange',routeChange);d.remove()},{once:true});
 d.showModal();
}
export function mountSupportBar(host,row,item,{play,beforeOpen,includeHint=true,onHint}={}){
 const node=conceptFor(row);if(!host||!node)return;
 host.replaceChildren();host.classList.add('lm-support-bar');
 const hint=button('힌트 보기','lm-button lm-hint-button');
 hint.onclick=onHint||(()=>openLearningHelp(row,item,'hint',{beforeOpen}));
 const concept=button('사전개념','lm-button');
 concept.onclick=()=>openLearningHelp(row,item,'concept',{beforeOpen});
 const map=link('연결지도',nodePath(node.id,row.id),'lm-button lm-map-button');
 if(beforeOpen)map.onclick=beforeOpen;
 if(includeHint)host.append(hint);
 host.append(concept,map);
 if(play){const start=button('▶ 풀이 영상','lm-button lm-primary');start.dataset.lecturePlay='';start.onclick=play;host.append(start)}
}
export function mountConceptMap(host,{selectedId,returnId,rows=[]}={}){
 let current=conceptById.get(selectedId)||concepts[0],filter='all',query='';
 let back=rows.find(r=>r.id===returnId);
 host.replaceChildren();
 const page=make('section','lm-page');host.append(page);
 const top=make('header','lm-page-header');
 const h=make('div');h.append(link(back?'← 문제로 돌아가기':'← GMAP 홈',back?'#q/'+back.id+'/solve':'#home','lm-back'),make('h1','','교과·사고력 연결지도'),make('p','','사전개념부터 교과 수학, 사고력 확장까지. 교재를 선택하지 않아도 공부할 수 있어요.'));
 top.append(h);page.append(top);
 const controls=make('div','lm-controls');
 const search=make('input','lm-search');search.type='search';search.placeholder='개념 또는 사고력 유형 찾기';search.setAttribute('aria-label','개념 또는 사고력 유형 찾기');
 controls.append(search);const filters=make('nav','lm-filters');filters.setAttribute('aria-label','교과 영역');
 const areaButtons=[];for(const [id,name] of [['all','전체'],...areas]){
  const btn=button(name,'lm-filter');btn.dataset.area=id;btn.setAttribute('aria-pressed',String(id===filter));
  btn.onclick=()=>{filter=id;drawList()};filters.append(btn);areaButtons.push(btn);
 }
 controls.append(filters);page.append(controls);
 const workspace=make('div','lm-workspace'),list=make('nav','lm-index'),detail=make('section','lm-detail');
 list.setAttribute('aria-label','개념 선택');workspace.append(list,detail);page.append(workspace);
 const matches=(node)=> (filter==='all'||node.area===filter)&&(!query||[node.title,node.school,node.thinking,node.principle].join(' ').toLowerCase().includes(query));
 function select(node,scroll=false){
  current=node;history.replaceState(history.state,'',nodePath(node.id,back?.id));drawDetail();drawList();if(scroll&&matchMedia('(max-width:720px)').matches)detail.scrollIntoView({block:'start',behavior:'instant'});
 }
 function drawList(){
  list.replaceChildren();for(const btn of areaButtons)btn.setAttribute('aria-pressed',String(btn.dataset.area===filter));
  let shown=0;
  for(const [id,name,color] of areas){
   const items=concepts.filter(n=>n.area===id&&matches(n));if(!items.length)continue;
   shown+=items.length;const block=make('section','lm-index-area');block.style.setProperty('--lm-area',color);
   block.append(make('h2','',name));
   for(const node of items){const b=button(node.title,'lm-node');b.setAttribute('aria-pressed',String(node.id===current.id));b.onclick=()=>select(node,true);block.append(b)}
   list.append(block)
  }
  if(!shown)list.append(make('p','lm-empty','해당 개념이 없어요. 다른 검색어를 입력해 보세요.'));
 }
 const moveNode=(node)=>{const b=button(node.title,'lm-route-node');b.onclick=()=>{filter='all';query='';search.value='';select(node,true)};return b};
 function drawDetail(){
  detail.replaceChildren();const node=current,area=areas.find(a=>a[0]===node.area);
  detail.style.setProperty('--lm-area',area[2]);
  detail.append(make('p','lm-area-name',area[1]),make('h2','lm-title',node.title),make('p','lm-school',node.school));
  const flow=make('div','lm-flow');
  const before=make('section','lm-flow-lane');before.append(make('h3','','사전개념'));
  if(node.requires.length)for(const id of node.requires)before.append(moveNode(conceptById.get(id)));
  else before.append(make('p','','기초부터 시작'));
  const centre=make('section','lm-flow-center');centre.append(make('h3','','지금 익힐 개념'),make('strong','',node.title));
  const following=make('section','lm-flow-lane');following.append(make('h3','','다음 개념'));
  const next=nextConcepts(node.id);
  for(const n of next)following.append(moveNode(n));if(!next.length)following.append(make('p','','사고력으로 확장해 보세요.'));
  flow.append(before,make('span','lm-arrow','→'),centre,make('span','lm-arrow','→'),following);detail.append(flow);
  detail.append(make('p','lm-principle',node.principle),exampleCard(node));
  const expansion=make('section','lm-expansion');expansion.append(make('h3','','사고력 확장'),make('p','',node.thinking),make('p','lm-scaffold',node.scaffold));detail.append(expansion);
  const linked=rows.filter(r=>conceptFor(r)?.id===node.id);
  if(linked.length){
   const books=make('details','lm-book-links');books.append(make('summary','','연결된 교재 문제 ('+linked.length+'문항)'));
   const options=make('div','lm-related');const groups=new Map();
   for(const r of linked){const key=(r.intro?'fields-intro/':'fields/')+r.volume+'/'+r.chapter;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
   for(const [key,members] of groups){const r=members[0];const line=make('div','lm-related-group');line.append(link(r.book+' '+r.chapter+'단원 · '+r.unit+' ('+members.length+'문항)','#'+key+'/list','lm-link'));
    for(const item of members.slice(0,3))line.append(link(item.page+'쪽 '+item.number+' · '+item.caption,'#q/'+item.id+'/solve','lm-sample-link'));options.append(line)}
   books.append(options);detail.append(books)
  }
 }
 search.oninput=()=>{query=search.value.trim().toLowerCase();drawList()};
 drawList();drawDetail();
 const foot=make('footer','lm-source');foot.append(make('span','','교과 영역: 2022 개정 수학과 교육과정 · 개념 순서와 사고력 연결은 지필드 영재교육 학습 설계'),link('교육과정 근거',curriculumSource));foot.lastChild.target='_blank';foot.lastChild.rel='noopener noreferrer';page.append(foot);
}
