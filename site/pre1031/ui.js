import {startMembership} from '../member-entry.js?v=grade10';
await startMembership();
import {reportContact,addTestContact} from '../report-contact.js';
addTestContact();
const byId=id=>document.getElementById(id);
const out=byId('out'),book=byId('book'),student=byId('student'),cover=byId('cover');
const wanted=new URLSearchParams(location.search).get('book');
let id=Object.hasOwn(sections,wanted)?wanted:'pre', mode='paper';
book.value=id;
const records=new Map();
const marks=()=>records.get(id);
const pad=n=>String(n).padStart(2,'0');
const pct=({pct:p})=>p===null?'미평가':Number(p.toFixed(1))+'%';
const formula=x=>x.formula.replaceAll('−',' − ').replaceAll('+',' + ').replaceAll('×',' × ').replaceAll('=',' = ');
function art(i,key){
 if(id!=="pre"&&i>20)return sections[id].data[i-1].draw?.(key)||"";
 return {pre:preArt,upper:upperArt,middle:middleArt,lower:lowerArt}[id](i,key)||'';
}
function front(key){
 const m=sections[id],pre=id==='pre';
 const notes=key?['번호와 답을 확인하고 맞힌 문제만 선택하세요.','여러 답을 묻는 문항은 모든 답이 맞아야 한 문제로 셉니다.','그림 문제는 방향을 확인하고, 풀이가 달라도 조건을 모두 만족하면 맞습니다.']:['구하려는 것에 동그라미를 하고 중요한 조건에 밑줄을 그으세요.','그림에 직접 표시하거나 빈 곳에 식을 쓰며 풀어 보세요.','다 풀면 빠뜨린 답이나 단위가 없는지 확인하세요.'];
 return '<section class="page front"><div class="graph"><div class="panel"><div class="cap">지필드 영재교육　·　사고력 수학</div><div class="cent"><div class="emblem">G</div><b>'+m.name+'</b><h1>'+(key?'정답과 풀이':m.type)+'</h1><strong>'+m.badge+'</strong></div><div class="count"><b>'+(pre?'연산 16문항　 사고력 25문항':m.data.length+'문항')+'</b><span>'+(pre?'연산 별도 채점':'60분 · 문항당 4점')+'</span></div><div class="personal"><b>이름</b><span class="person"></span><b>날짜</b><span></span></div><div class="notes"><b>'+(key?'채점 방법':'시작하기 전에')+'</b>'+notes.map((t,j)=>'<p><b>'+pad(j+1)+'</b>'+t+'</p>').join('')+'</div><div class="brand">G FIELD　·　GMAP</div></div></div></section>';
}
function page(title,sub,content,no,cls=''){
 return '<section class="page '+cls+'"><header class="graph"><strong>'+title+'</strong><span>'+sub+'</span></header><div class="sheet">'+content+'</div><footer><b>GMAP　·　지필드 영재교육</b><span class="person"></span><strong>'+pad(no)+'</strong></footer></section>';
}
function task(x,n,key){
 const figure=x.ref?(x.draw?.(key)||''):art(n,key);
 return '<article class="task"><b>'+pad(n)+'</b><div class="body"><h3>'+(x.ref?'<small class="ref">'+x.ref+' 유사문제</small>':'')+(key?x.topic:x.prompt)+'</h3>'+
 (figure?'<div class="art">'+figure+'</div>':'')+
 (key?'<div class="answer">'+x.answer+'</div><p>'+x.solution+'</p>':(x.extra?'<p class="extra">'+x.extra+'</p>':'')+'<div class="lines"></div>')+'</div></article>';
}
function pages(key){
 const m=sections[id],pre=id==='pre';
 let no=0,cursor=0,html=cover.checked?front(key):'';
 if(pre){
  const content=key?calcItems.map((x,i)=>'<div class="arith"><b>'+pad(i+1)+'</b><span>'+formula(x)+'</span><strong>'+x.answer+'</strong><p>'+x.solution+'</p></div>').join(''):calcPaper();
  html+=page(m.name+'　'+(key?'정답과 풀이':'사전 테스트'),'연산　01 – 16',content,++no,'calculator');
 }
 for(const count of m.sets){
  const body=m.data.slice(cursor,cursor+count).map((x,i)=>task(x,cursor+i+1,key)).join('');
  html+=page(m.name+'　'+(key?'정답과 풀이':m.type),(pre?'사고력　':'')+pad(cursor+1)+' – '+pad(cursor+count),body,++no,(key?'teacher ':'')+'rows'+count);
  cursor+=count;
 }
 return html;
}
function gradeBoard(){
 const m=sections[id],pre=id==='pre';
 const list=(data,start=0)=>'<div class="buttons">'+data.map((x,i)=>'<button type="button" class="choice" data-index="'+(i+start)+'" aria-pressed="'+marks().has(i+start)+'"><b>'+pad(i+1)+'</b><span>'+x.answer+'</span><i aria-hidden="true">✓</i></button>').join('')+'</div>';
 return '<section class="grading"><div class="row"><h1>맞힌 문제만 눌러 주세요</h1><button id="clear">초기화</button></div><p>다시 누르면 취소됩니다. 미선택은 오답으로 계산합니다. 새로고침하면 선택이 지워집니다.</p>'+
 (pre?'<h2>연산 <small>16문항 · 별도 진단</small></h2>'+list(calcItems,25):'')+
 '<h2>'+(pre?'사고력':m.name)+' <small>'+m.data.length+'문항</small></h2>'+list(m.data)+
 '<div class="gradefoot"><strong id="total"></strong><button id="result">진단 보기 →</button></div></section>';
}
function totals(){
 const r=stats(id,marks());
 byId('total').textContent=(r.arithmetic?'연산 '+r.arithmetic.ok+'/16　사고력 ':'맞힌 문제 ')+r.all.ok+'/'+r.all.total;
}
function guide(a){return guides[id==='upper'&&a.title==='수 퍼즐'?'가로세로 퍼즐':a.title]}
const sizes=new Map();
const copies=()=>sizes.get(id)||1;
function retryTools(count){
 const buttons=[1,2,3].map(n=>'<button data-copies="'+n+'" aria-pressed="'+(copies()===n)+'">'+n+'개</button>').join('');
 return '<div class="tools"><strong>오답 '+count+'개</strong><div role="group" aria-label="오답 한 문제당 유사문제 수" class="sizes"><span>오답당</span>'+buttons+'</div><output aria-live="polite">총 '+count*copies()+'문항</output><button class="primary" id="remedy">맞춤 유사문제</button><button id="explain">유사문제 정답·풀이</button></div>';
}
function report(){
 const m=sections[id],r=stats(id,marks()),pre=id==='pre';
 const weak=[...r.units].filter(a=>a.missed.length).sort((a,b)=>a.pct-b.pct||b.missed.length-a.missed.length);
 const ribbon=(a,title)=>'<section><span>'+title+'</span><strong>'+pct(a)+'</strong><small>'+a.ok+' / '+a.total+'문항'+(a===r.all?'　'+a.ok*4+'점':'')+'</small></section>';
 function table(rows,arith=false){
  return '<table><thead><tr><th>'+(arith?'연산 유형':pre?'사고력 영역':'단원')+'</th><th>맞힌 수</th><th>수행률</th><th>다시 풀 번호</th></tr></thead><tbody>'+rows.map(a=>'<tr><th>'+(!pre?a.num+'. ':'')+a.title+'</th><td>'+(a.total?a.ok+' / '+a.total:'—')+'</td><td><div class="meter"><div><i style="width:'+(a.pct||0)+'%"></i></div>'+pct(a)+'</div></td><td>'+(a.total?a.missed.map(i=>i+1).join(', ')||'없음':'출제 없음')+'</td></tr>').join('')+'</tbody></table>';
 }
 let first='<div class="summary">'+ribbon(r.all,pre?'사고력 전체':'전체 성취도')+(pre?ribbon(r.arithmetic,'연산 · 별도'):'')+
 '<section><span>모두 맞힌 '+(pre?'영역':'단원')+'</span><strong>'+r.units.filter(a=>a.total&&!a.missed.length).length+' / '+r.units.filter(a=>a.total).length+'</strong><small>출제 범위 기준</small></section>'+reportContact+'</div>';
 first+='<h2>'+(pre?'사고력 영역별 수행률':'단원별 수행률')+'</h2>'+table(r.units);
 if(pre)first+='<h2>연산 진단　<small>'+(r.arithmetic.pct<70?'70% 미만 · 보완 필요':'70% 이상')+'</small></h2>'+table(r.calc,true);
 first+='<section class="suggest"><h2>'+(r.route||(weak.length?'먼저 복습할 단원　'+weak[0].title:'출제된 단원을 모두 맞혔습니다'))+'</h2><p>'+(r.reason||(weak.length?'단원 수행률이 낮은 순으로 복습하세요. 수행률이 같으면 틀린 문제가 많은 단원부터 시작하세요.':'비슷한 문제를 한 번 더 풀고 풀이 방법을 말로 설명해 보세요.'))+'</p>'+(r.path?'<p>'+r.path+'</p>':'')+'</section>';
 if(pre)first+='<p class="caution">전체 성취도에는 사고력만 반영합니다. 19개 이상이면 필즈 베이직, 10개 이하면 키즈팩토를 권합니다. 경우의 수는 14번 한 문항이므로 비슷한 문제로 한 번 더 확인하세요.</p>';

 first+='<h2>교과 수학 병행</h2><p>'+(pre?'수의 크기 비교, 받아올림과 받아내림, 표 읽기를 교과 문제로 확인하세요. 곱셈구구는 별도로 연습합니다. 연산 점수만으로 2학년 1학기 학습 수준을 판단하지 않습니다.':'교과에서 '+(weak.length?weak.slice(0,2).map(a=>guide(a)[0]).join(', '):'해당 단원의 기본 문제')+'를 먼저 확인한 뒤 사고력 문제에서 같은 방법을 찾아보세요.')+'</p>';
 if(!pre&&weak.length){
  first+='<h2>복습 순서</h2>'+weak.slice(0,3).map((a,j)=>'<div class="priority"><b>'+(j+1)+'순위　'+a.title+'</b><p>'+a.missed.map(i=>(i+1)+'번 '+m.data[i].topic).join(' · ')+'</p><p>'+guide(a)[1]+'</p></div>').join('');
 }
 let html=page(m.name+'　학습 진단','성취도와 학습 방향',first,1,'diagnostic');
 let next=2;
 function detail(label,score,calc=false){
  const rows=breakdown(id,marks(),calc).map(x=>'<tr class="'+(x.right?'right':'wrong')+'"><th scope="row">'+pad(x.number)+'</th><td>'+x.area+'</td><td>'+x.unit+'</td><td>'+x.topic+'</td><td>'+(x.right?'정답':'오답')+'</td></tr>').join('');
  const heading='<h2>'+label+'<small>정답 '+score.ok+'개　오답 '+score.missed.length+'개</small></h2>';
  const grid='<table><thead><tr><th>번호</th><th>영역</th><th>'+(pre?'연계 단원':'단원')+'</th><th>유형</th><th>정오답</th></tr></thead><tbody>'+rows+'</tbody></table>';
  html+=page(m.name+'　문항별 진단',label+'　'+pct(score),heading+grid,next++,'diagnostic details');
 }
 if(pre)detail('연산 · 별도 진단',r.arithmetic,true);
 detail(pre?'사고력':'권별 테스트',r.all);
 const errors=[...r.calc,...r.units].flatMap(a=>a.missed.map(i=>({a,i,calc:r.calc.includes(a)}))).sort((a,b)=>Number(b.calc)-Number(a.calc)||a.i-b.i);
 const block=({a,i,calc})=>{
  const x=(calc?calcItems:m.data)[i],label=(calc?'연산 ':pre?'사고력 ':'')+(i+1)+'번';
  return '<article class="miss"><h3>'+label+'　'+(calc?formula(x):x.topic)+'</h3><p><b>정답</b>　'+x.answer+'</p><p><b>풀이 확인</b>　'+x.solution+'</p><p><b>다시 연습</b>　'+(calc?guide(a)[1]:(checkpoints[id]?.[i]||guide(a)[1]))+'</p><small>교과 연결　'+guide(a)[0]+'　·　'+a.title+'</small></article>';
 };
 for(let i=0;i<errors.length;i+=4){
  const list=errors.slice(i,i+4);
  html+=page('부족 유형과 풀이 점검',m.name,'<p class="caution">틀린 이유를 확인할 때 풀이 과정에서 다음 내용을 짚어 주세요.</p>'+list.map(block).join(''),next++,'diagnostic');
 }
 const count=errors.length;
 return (count?retryTools(count):'')+html;
}
function remedial(key){
 const rows=followups(id,marks(),copies());
 if(!rows.length)return report();
 let html='<div class="tools"><button id="return-report">← 진단지</button><strong>유사문제 '+rows.length+'문항</strong><button class="primary" id="'+(key?'remedy':'explain')+'">'+(key?'문제지 보기':'정답·풀이 보기')+'</button></div>';
 for(let i=0;i<rows.length;i+=3){
  const chunk=rows.slice(i,i+3);
  html+=page(sections[id].name+(key?'　유사문제 정답과 풀이':'　맞춤 유사문제'),pad(i+1)+' – '+pad(i+chunk.length),chunk.map((x,j)=>task(x,i+j+1,key)).join(''),1+i/3,(key?'teacher ':'')+'rows3 retry');
 }
 return html;
}
function fillNames(){out.querySelectorAll('.person').forEach(e=>e.textContent=student.value);}
function show(next){
 mode=next;
 const m=sections[id];
 if(!records.has(id))records.set(id,new Set());
 document.title='GMAP · '+m.name+' '+({key:'정답과 풀이',report:'학습 진단',practice:'맞춤 유사문제',solutions:'유사문제 정답과 풀이'}[mode]||m.type);
 document.documentElement.style.cssText=['--ink','--color','--lite'].map((s,i)=>s+':'+m.color[i]).join(';');
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 cover.parentElement.hidden=!['paper','key'].includes(mode);
 byId('print').hidden=mode==='mark';
 byId('back').href=location.protocol==='file:'?'https://docssam1.github.io/gmap/#fields':(id==='pre'&&!wanted?'../#series/1031':'../#fields');
 out.innerHTML=mode==='mark'?gradeBoard():mode==='report'?report():['practice','solutions'].includes(mode)?remedial(mode==='solutions'):pages(mode==='key');
 if(mode==='mark')totals();
 fillNames();window.scrollTo(0,0);
}
function openReport(){
 const pre=id==='pre',r=stats(id,marks());
 if(mode!=='mark'&&marks().size===0){show('mark');return}
 if((r.all.ok===0||pre&&r.arithmetic.ok===0)&&!confirm((r.all.ok===0?'시험에서':'연산에서')+' 선택하지 않은 문항은 모두 오답입니다. 이대로 진단을 볼까요?'))return;
 show('report');
}
book.onchange=()=>{id=book.value;if(location.protocol!=='file:')history.replaceState(null,'','?book='+id);show('paper')};
student.oninput=fillNames;
student.value='';
cover.onchange=()=>show(mode);
byId('print').onclick=()=>window.print();
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>b.dataset.mode==='report'?openReport():show(b.dataset.mode));
out.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.copies){
  sizes.set(id,Number(b.dataset.copies));
  const group=b.closest('.tools');
  group.querySelectorAll('[data-copies]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
  group.querySelector('output').textContent='총 '+((id==='pre'?41:25)-marks().size)*copies()+'문항';
  return;
 }
 if(b.id==='remedy'){show('practice');return}
 if(b.id==='explain'){show('solutions');return}
 if(b.id==='return-report'){show('report');return}
 if(b.id==='result'){openReport();return}
 if(b.id==='clear'){if(confirm('이 시험에서 선택한 정답을 모두 지울까요?')){marks().clear();student.value='';show('mark')}return}
 if(b.matches('.choice')){
  const n=Number(b.dataset.index);
  if(marks().has(n))marks().delete(n);else marks().add(n);
  b.setAttribute('aria-pressed',marks().has(n));totals();
 }
};
show('paper');
