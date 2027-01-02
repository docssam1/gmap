const library=$('library')
let concepts,liveDrawing,prepareUnit
const swaps=new Map(),historyById=new Map(),choices=new Map()
const keyOf=(i,k)=>[ch,i,k].join(':')
function version(i,k){return swaps.get(keyOf(i,k)) || u.bank[i].v[k]}
function swap(i,k){
 if(!supported(ch,i)||!k)return false
 const id=keyOf(i,k),finger=w=>w[0]+'|'+w[3],last=finger(version(i,k))
 const base=liveDrawing(ch,i)?[finger(u.bank[i].v[0])]:u.bank[i].v.map(finger)
 const seen=historyById.get(id)||new Set([...base,last])
 let backup
 for(let attempt=0;attempt<48;attempt++){
  const w=produce(ch,i,k)
  if(!w||finger(w)===last||base.includes(finger(w)))continue
  backup=w
  if(seen.has(finger(w)))continue
  seen.add(finger(w));historyById.set(id,seen);swaps.set(id,w);return true
 }
 if(!backup)return false
 historyById.set(id,new Set([...base,last,finger(backup)]));swaps.set(id,backup);return true
}
function refreshOne(){
 if(swap(j,m))choose(m)
 else $('status').textContent='다른 조건을 찾지 못했습니다. 다시 시도해 주세요.'
}
function showDialog(title,body){
 library.innerHTML='<div class="bar"><a href="../#series/fields">← 필즈 전체 과정</a><button onclick="library.close()" aria-label="닫기">닫기</button></div><h1 id="dialogTitle">'+esc(title)+'</h1>'+body
 if(!library.open)library.showModal()
 library.scrollTop=0
}
function books(volume=u.vol,printing=false){
 const list=Object.entries(units).filter(([,b])=>b.vol===volume)
 const tabs=['상','하'].map(vol=>'<button class="'+(vol===volume?'on':'')+'" onclick="books(this.dataset.vol,'+printing+')" data-vol="'+vol+'">'+vol+'권 · '+Object.values(units).filter(b=>b.vol===vol).reduce((s,b)=>s+b.bank.length,0)+'문항</button>').join('')
 showDialog('필즈 초급 '+(printing?'문제은행':'어드바이저'),'<div class="bar">'+tabs+'<button onclick="books(\''+volume+'\','+!printing+')">'+(printing?'어드바이저':'문제은행')+' ↗</button></div><div class="chapters">'+list.map(([n,b])=>'<button onclick="openUnit('+n+','+printing+')"><b>'+n+'</b>'+esc(b.name)+'<small>'+b.bank.length+'문항</small></button>').join('')+'</div><a class="consult" href="https://open.kakao.com/me/gfield" target="_blank" rel="noopener">독쌤과 상담하기 ↗</a>')
}
function openUnit(n,printing){
 library.close();start(n);history.replaceState(null,'','#'+n)
 if(printing)bank()
}
function bank(mode=m){
 const rows=choices.get(ch)??new Set(u.bank.map((_,i)=>i))
 choices.set(ch,rows)
 showDialog('필즈 초급 '+u.vol+' · '+ch+'단원 '+u.name,
 '<div class="bar"><button id="changeBook">단원 변경</button><select aria-label="문제 선택" id="mode">'+labels().map((s,k)=>'<option value="'+k+'">'+(k?'유사 · ':'')+s+'</option>').join('')+'</select><button id="shuffle">↻ 새 문제로 교체</button></div><label class="selectAll"><input type="checkbox" id="every"> 단원 전체 선택　<span id="number"></span></label><div id="rows"></div><div class="bar bottom"><button id="printKey">정답과 풀이</button><button id="printQuestions" class="go">문제 인쇄</button></div>')
 $('mode').value=mode
 $('changeBook').onclick=()=>books(u.vol,true)
 $('mode').onchange=e=>bank(+e.target.value)
 const update=()=>{
  $('number').textContent=rows.size+' / '+u.bank.length+'문항'
  $('every').checked=rows.size===u.bank.length
  $('every').indeterminate=!!rows.size&&!$('every').checked
  $('printKey').disabled=$('printQuestions').disabled=!rows.size
  const count=mode?[...rows].filter(i=>supported(ch,i)).length:0
  $('shuffle').hidden=!mode
  $('shuffle').disabled=!count
  $('shuffle').textContent='↻ '+count+'문항 교체'
 }
 const fill=()=>{
  $('rows').innerHTML=u.bank.map((x,i)=>{
   const w=version(i,mode)
   return '<div><label><input type="checkbox" data-index="'+i+'" '+(rows.has(i)?'checked':'')+'> '+x.p+'쪽 · '+esc(x.title)+' · '+x.level+'단계</label><details><summary>'+esc(w[0])+'</summary><p>'+esc(w[0])+'</p>'+draw(w,0)+'</details></div>'
  }).join('');update()
 }
 $('rows').onchange=e=>{
  const i=+e.target.dataset.index
  if(e.target.checked)rows.add(i);else rows.delete(i)
  update()
 }
 $('every').onchange=e=>{rows.clear();if(e.target.checked)u.bank.forEach((_,i)=>rows.add(i));fill()}
 $('shuffle').onclick=()=>{for(const i of rows)swap(i,mode);fill();if(mode===m)choose(m)}
 for(const key of [true,false])$(key?'printKey':'printQuestions').onclick=()=>{
  const selected=[...rows].sort((a,b)=>a-b)
  library.close();choose(mode);paper(key,false,selected,mode)
 }
 fill()
}
async function boot(){
 const [{startMembership},{lessonData},gen]=await Promise.all([import('../member-entry.js?v=guest1'),import('../private-data.js?v=guest1'),import('./generate.js?v=lessons8')])
 await startMembership()
 ;({produce,supported,concepts}=gen)
 liveDrawing=(c,i)=>gen.hasRound4(c,i)||gen.hasRound5(c,i)||gen.hasRound6(c,i)
 ;({units,refs}=await lessonData('junior-v1'))
 // Build only the open unit. A reload must pair the initial paper with its key.
 const prepared=new Set()
 prepareUnit=n=>{
  if(prepared.has(n))return
  units[n].bank.forEach((q,i)=>{
   const live=liveDrawing(n,i)
   if(live)gen.annotateOriginal(n,i,q.v[0])
   gen.teach(n,i,q.v[0])
   if(!live)return
   for(const level of [1,2,3]){
    let seed=n*10000+i*100+level
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let retry=0;retry<40;retry++){
     const w=produce(n,i,level,random)
     if(w){q.v[level]=w;break}
    }
   }
  })
  prepared.add(n)
 }
 populate()
 const n=+location.hash.slice(1)
 start(units[n]?n:1)
 $('chapter').onchange=e=>openUnit(+e.target.value,false)
 if(!units[n])books('상',location.hash==='#bank')
 $('loading').remove()
}
boot().catch(error=>{
 console.error(error)
 $('loading').innerHTML='학습 자료를 열지 못했습니다. <button onclick="location.reload()">다시 시도</button>'
})
