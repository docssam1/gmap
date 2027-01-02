
let units,refs,supported,produce; const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let ch=2,j=0,m=0,pos=0,map=false,u,d,v;
function populate(){for(let [n,b] of Object.entries(units)) $('chapter').add(new Option(b.vol+'권 · '+n+'단원 '+b.name+' ('+b.bank.length+')'+(b.ready?'':' · 검토용'),n))
}
function start(n){if(!units[n])return;prepareUnit(+n);ch=n;u=units[ch];deck=concepts(n,u.bank);$('chapter').value=n;$('nav').innerHTML=u.bank.map((x,i)=>'<button onclick="pick('+i+')"><small>'+esc(x.p)+'쪽</small>'+esc(x.title)+'</button>').join('');pick(0)}
function pick(i){j=i;d=u.bank[j];[...$('nav').children].forEach((t,k)=>t.classList.toggle('on',k===j));$('nav').querySelector('.on').scrollIntoView({block:'nearest',inline:'center'});choose(0)}
let lesson=-1,deck=[],savedStep=0,timer
function learn(k){
 if(lesson<0)savedStep=pos
 clearTimeout(timer)
 lesson=k;map=false;pos=1;v=deck[k].w
 render();$('work').scrollTop=0;document.querySelector('article').scrollTop=0
 autoPlay()
}
function pauseLesson(){
 if(timer){clearTimeout(timer);timer=null;$('pause').textContent='▶ 계속'}
 else autoPlay()
}
function autoPlay(){
 clearTimeout(timer)
 if(lesson<0||pos>v[2].length)return
 $('pause').textContent='Ⅱ 멈춤'
 timer=setTimeout(()=>{
  if(!$('library').open&&!document.hidden)move(1,true)
  autoPlay()
 },Math.max(4600,v[2][pos-1].length*135))
}
function resumeItem(graph=false){
 if(lesson>=0){
  clearTimeout(timer);lesson=-1;pos=savedStep;v=version(j,m)
 }
 map=graph;render()
}
function choose(i){clearTimeout(timer);lesson=-1;m=i;pos=0;map=false;v=version(j,m);render();document.querySelector('article').scrollTop=0}
function move(n,automatic=false){if(!automatic){clearTimeout(timer);timer=null}if(map){map=false;render();return}pos=Math.max(0,Math.min(v[2].length+1,pos+n));render();$('work').scrollTop=$('work').scrollHeight}
function labels(){return ['원문','더 쉽게','같은 난이도','더 어렵게']}
function draw(w,n){if(!n&&w[3]==='<g data-board="steps"/>')return "";const baseline=w[3]==='<path d="M20 112 L400 112" />';if(baseline&&(!n||!w[4].slice(0,n).some(Boolean)))return '';return w[3]?'<svg viewBox="'+(baseline?'-2 55 424 65':'-18 -12 456 189')+'" role="img" aria-label="문제 그림과 풀이 표시"><g fill="none" stroke="#21394b" stroke-width="1.4" text-anchor="middle">'+w[3]+'</g>'+w[4].slice(0,n>=w[2].length?w[4].length:n).map(t=>'<g class="ink" stroke="#d43f2f" fill="none" stroke-width="2" text-anchor="middle">'+t+'</g>').join('')+'</svg>':''}
function bridge(){
 const related=ch===17?({1:[8,3],2:[8,7],3:[8,3],4:[8,3],6:[8,7],7:[8,2],8:[8,3],9:[8,10],10:[18,12],12:[8,3],13:[8,3]})[j]:
 ch===18?({2:[10,1],4:[28,3],6:[17,3],8:[17,10],10:[10,1],12:[24,4]})[j]:
 ch===20?({0:[19,0],1:[15,12],3:[19,8],6:[19,2],7:[19,7],9:[19,8],12:[19,0]})[j]:
 ch===21?({0:[10,1],1:[22,1],2:[10,1],6:[22,2],8:[10,1],10:[22,2],12:[22,9],13:[22,5]})[j]:
 ch===29?({0:[27,13],4:[27,13],5:[27,13],9:[27,13],10:[27,4],11:[27,13],12:[27,13],13:[27,13],14:[27,13]})[j]:
 ch===30?({2:[8,1],3:[18,12],6:[8,4],8:[8,0],9:[18,12],11:[8,7],13:[8,6],14:[18,12]})[j]:null
 const extra={
  7:{5:[7,3],14:[7,8]},11:{5:[11,1],8:[11,0],9:[11,6],12:[11,8],15:[24,4]},
  14:{6:[14,0],12:[14,4],13:[14,1],14:[14,9]},15:{7:[15,15],10:[15,5]},
  19:{4:[19,3],9:[19,0]},22:{9:[22,12],11:[22,5]},23:{11:[23,2]},
  24:{6:[24,2]},26:{13:[26,10]},27:{8:[27,11],13:[29,0]}
 }[ch]?.[j]
 const pair=extra||related|| (ch===2?[3,[0,0,5,1,9,8,8,9,1,8,10,0,11,10,2,11,4][j]]:ch===16?(j===8?[24,9]:[9,[7,4,8,5,1,5,14,4,5,5,7,14,8,5][j]]):ch===3?[2,[0,0,1,1,3,2,2,3,9,4,10,15,0,4,7,11,4][j]]:ch===9?[16,[0,0,4,2,1,3,6,0,7,4,3,1,6,10,13,2][j]]:ch===24&&j===9?[16,8]:null);
 if(!pair||!units[pair[0]])return '';
 const [a,b]=pair;prepareUnit(a);const y=units[a],z=y.bank[b]
 return '<div id=lead>필즈 초급에서 개념 연결하기</div><details><summary>'+esc(y.vol+'권 '+a+'단원 '+y.name+' · '+z.p+'쪽 · '+z.title)+'</summary><p class=plain>'+esc(z.v[0][0])+'</p>'+draw(z.v[0],0)+'<button onclick="start('+a+');pick('+b+')">이 문제로 이동 →</button></details>'
}
function render(){
 let end=pos>v[2].length
 const teaching=lesson>=0
 $('pause').hidden=!teaching||end
 $('pause').textContent=timer?'Ⅱ 멈춤':'▶ 계속'
 $('concept').hidden=!deck.length
 $('concept').className=teaching?'on':''
 $('all').textContent=teaching?'한눈에 보기':'전체 풀이'
 $('prev').textContent=teaching&&pos===1?'다시':'← 이전'
 $('prev').onclick=()=>teaching&&pos===1?learn(lesson):move(-1)
 $('next').onclick=()=>teaching&&end?resumeItem():move(1)
 $('levels').innerHTML=teaching?deck.map(({name},i)=>'<button onclick="learn('+i+')" class="'+(i===lesson?'on':'')+'">'+esc(name)+'</button>').join(''):labels().map((t,i)=>'<button onclick="choose('+i+')" class="'+(i===m?'on':'')+'">'+t+'</button>').join('')
 if(!teaching&&m&&supported(ch,j))$('levels').insertAdjacentHTML('beforeend','<button id="refresh" onclick="refreshOne()">↻ 새 문제</button>')
 $('status').textContent=u.ready?'':d.notes.some(x=>x[0]===m)?'교사용 · 확인 보류':'교사용 · 검토 중'
 $('title').textContent=teaching?(ch<=6?'독쌤의 개념 판서   ·   ':'개념 판서   ·   ')+(deck[lesson].example||u.name):d.p+'쪽   ·   '+d.title+'　·　원문 난이도 '+d.level+'단계'+(m?'   /   유사문제':'')
 $('prompt').innerHTML=esc(v[0]).replace(/\d+/g,x=>pos?'<mark>'+x+'</mark>':x)
 $('art').innerHTML=draw(v,pos)
 $('solve').textContent=teaching?'문제로':m?'풀이':'손글씨 풀이';$('solve').className=map||teaching?'':'on';$('link').className=map?'on':''
 $('meta').textContent=map?u.group:Math.min(pos,v[2].length)+' / '+v[2].length+(end&&!m&&!teaching?' · 해설 '+d.k+'쪽':'')
 $('prev').disabled=map||!pos;$('all').hidden=map;$('next').disabled=!teaching&&!map&&end;$('next').textContent=teaching&&end?'문제로 돌아가기':map?'풀이로 돌아가기':end?'풀이 완료':pos===v[2].length?(teaching?'정리 보기':'정답 보기'):pos?'다음 단계 →':'첫 단계 보기'
 let [a,b,c,rr]=d.graph
 $('work').innerHTML=map?['먼저 확인할 개념','지금 문제','다음에 이어질 개념'].map((t,i)=>'<div class="node '+(i===1?'now':'')+'"><small>'+t+'</small>'+esc([a,d.skill,b][i])+'</div>').join('<center>↓</center>')+bridge()+(rr.length?'<div id=lead>다른 교재에서 이어 보기 · '+esc(c)+'</div>':'')+rr.map(k=>{let [book,page,label,unit,pic,s]=refs[k];return '<details><summary>'+esc(book+' · '+page+'쪽 · '+label)+'</summary><b>'+esc(unit)+'</b><br>'+esc(pic)+s+'</details>'}).join(''):!pos?'<div id=lead><b>한 단계씩 생각해 보세요.</b><br>첫 단계부터 보거나 전체 풀이를 펼쳐 보세요.</div>':v[2].slice(0,pos).map((t,i)=>'<p class="'+(m&&!teaching?'plain':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b> '+esc(t)+'</p>').join('')+(end?'<strong>'+(teaching?'정리　':'정답　')+esc(v[1])+'</strong>':'')
}
function paper(key,all=false,rows=u.bank.map((_,i)=>i),mode=m){
 let h='';for(let i=0;i<rows.length;i+=4){
 h+='<div class=page><div class=heading>필즈 초급 '+u.vol+'　'+ch+'. '+esc(u.name)+'　·　'+labels()[mode]+'<small>'+(key?'정답과 풀이':'이름　　　　　　　　')+'</small></div><div class=grid>'
 for(let [k,x] of rows.slice(i,i+4).entries()){
 let w=version(x,mode);h+='<div class="q '+(key?'key':'')+'"><b>'+String(i+k+1).padStart(2,'0')+'</b>　'+(key?esc(u.bank[x].title)+'<strong>'+esc(w[1])+'</strong>'+draw(w,99)+'<i class="'+(mode?'plain':'')+'">'+w[2].map(esc).join('\n')+'</i>':esc(w[0])+draw(w,0)+'<em>답</em>')+'</div>'}
 h+='</div><div class=foot>GMAP　/　'+(u.ready?'필즈 초급':'교사 검토용')+'　·　'+(i/4+1)+' / '+Math.ceil(rows.length/4)+'</div></div>'}
 $('paper').innerHTML=h;if(!all)window.print()
}
addEventListener('beforeprint',()=>{if(!u)return;if(!$("paper").children.length){paper(false,true)}for(let q of document.querySelectorAll('.q'))if(q.scrollHeight>q.clientHeight-30)q.classList.add('fit')})
document.addEventListener('keydown',e=>{if(!u||$('library').open||e.target.tagName==='SELECT')return;if(e.key==='ArrowRight'&&j+1<u.bank.length)pick(j+1);if(e.key==='ArrowLeft'&&j>0)pick(j-1)})
addEventListener('afterprint',()=>{$('paper').innerHTML=''})
