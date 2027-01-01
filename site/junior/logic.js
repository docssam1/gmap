const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
const text=(x,y,t,s=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'">'+t+'</text>'
const box=(x,y,w)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" fill="#f4f9fc"/>'
const perm=a=>a.length?a.flatMap((x,i)=>perm(a.filter((_,k)=>i!==k)).map(t=>[x,...t])):[[]]
const names=['민서','지우','은호','다희','준호','유나','서우','지호','하나','수호']
const memo=new Map()
function permutations(n){
 if(!memo.has(n))memo.set(n,perm(seq(n)))
 return memo.get(n)
}
function table(list,open=false){
 const n=list.length,p=i=>[210+68*Math.sin(2*Math.PI*i/n),81-66*Math.cos(2*Math.PI*i/n)]
 let base='<circle cx="210" cy="81" r="44" fill="#e4f1ee"/>'+text(210,86,'탁자')
 let ink=''
 list.forEach((value,i)=>{
  const [x,y]=p(i)
  base+='<ellipse cx="'+x+'" cy="'+y+'" rx="26" ry="15" fill="white"/>'
  if(!i&&open)base+=text(x,y+5,value,14)
  else ink+=text(x,y+5,value,14)
 })
 return [base,ink]
}
function grid(j,l,rand,sample,emit){
 const diag=j===12,n=diag?7:6
 const cells=diag?[[0,0],[1,0],[2,0],[1,1],[2,1],[3,1],[2,2]]:seq(n).map(i=>[i%3,Math.floor(i/3)])
 const start=rand(1,4+6*l),near=(a,b)=>{
  const dx=Math.abs(cells[a][0]-cells[b][0]),dy=Math.abs(cells[a][1]-cells[b][1])
  return diag?Math.max(dx,dy)===1:dx+dy===1
 }
 const good=permutations(n).filter(v=>v.slice(1).every((_,k)=>!near(v.indexOf(k),v.indexOf(k+1))))
 const sol=sample(good,1)[0],fixed=sample(seq(n),3-l)
 let remaining=good.filter(row=>fixed.every(k=>row[k]===sol[k]))
 for(const i of sample(seq(n),n)){
  if(remaining.length===1)break
  if(remaining.some(row=>row[i]!==sol[i])){fixed.push(i);remaining=remaining.filter(row=>row[i]===sol[i])}
 }
 let f='',ink=''
 const W=49
 const rows=[]
 cells.forEach(([x,y],i)=>{
  const X=210+(x-(diag?2:1.5))*W,Y=(diag?7:30)+y*W
  const label=text(X+W/2,Y+31,sol[i]+start,19)
  f+=box(X,Y,W)+(fixed.includes(i)?label:'')
  if(!fixed.includes(i))ink+=label
  ;(rows[y]??=[]).push(sol[i]+start)
 })
 const v=emit(start+'부터 '+(start+n-1)+'까지 한 번씩 넣어 가로, 세로'+(diag?', 대각선':'')+' 방향으로 이웃한 칸에 연속한 수가 오지 않게 하시오. 각 줄을 왼쪽부터 쓰시오.',rows.map(r=>r.join(', ')).join(' / '),['이미 적힌 수 바로 앞뒤의 수는 그 수와 이웃하지 않는 칸에서 찾습니다.','작은 수부터 칸을 찾아갑니다. 같은 줄에서는 왼쪽부터 칸 번호를 매기고 윗줄부터 이어 세면 '+sol.map((_,i)=>sol.indexOf(i)+1).join(' → ')+'번 칸 순입니다.'],f)
 v[4]=['',ink]
 return v
}
export function logic(j,l,rand,sample,emit){
 if(j===9||j===12)return grid(j,l,rand,sample,emit)

 if(j===5){
  const n=2*rand(6+10*l,13+25*l),d=rand(2,n/2-1)
  return emit('학생 '+(n-1)+'명과 선생님 한 분이 같은 간격으로 원을 이루고 가운데를 봅니다. 선생님 왼쪽으로 '+d+'번째 학생과 마주 보는 학생은 선생님 오른쪽으로 몇 번째입니까?',n/2-d+'번째',['선생님을 포함하여 '+n+'명이므로 마주 보는 두 자리 사이는 '+n/2+'칸입니다.','왼쪽 학생부터 선생님까지 '+d+'칸을 빼면 오른쪽으로 '+n/2+'−'+d+'='+(n/2-d)+'번째입니다.'])
 }
 if(j===3){
  const n=l+5,heights=sample(seq(11+l*4,142),n).sort((a,b)=>a-b)
  const who=sample(names,n),a=heights[1]-heights[0],b=heights[4]-heights[3]
  const [A,B,C,D,E]=who
  const valid=permutations(n).filter(([x,y,z,u,v])=>heights[y]-heights[x]===a&&heights[v]-heights[u]===b&&y<z&&z<u)
  if(valid.some(([,y,z])=>y!==1||z!==2))return null
  const facts=[B+'의 키는 '+A+'보다 '+a+'cm 큽니다.',E+'의 키는 '+D+'보다 '+b+'cm 큽니다.',C+'의 키는 '+B+'보다 크고 '+D+'보다 작습니다.']
  return emit(who.slice().sort().join(', ')+'의 키는 '+heights.join(', ')+'cm로 서로 다릅니다. '+sample(facts,3).join(' ')+' '+B+', '+C+'의 키를 차례로 구하시오.',heights[1]+'cm, '+heights[2]+'cm',['작은 순서가 '+who.slice(0,5).join(' → ')+'인 다섯 명을 먼저 찾습니다.','앞의 둘은 '+a+'cm, 뒤의 둘은 '+b+'cm 차이이고 그 사이에 한 명이 있어야 합니다. 가능한 예는 '+[...heights.slice(0,3),...heights.slice(3,5)].join(', ')+'cm입니다.','조건을 만족하는 모든 경우에서 두 번째와 세 번째 키는 각각 '+heights[1]+'cm, '+heights[2]+'cm입니다.'])
 }
 if([6,7,8].includes(j)){
  const n=(j===8?5:3)+l,hard=j===6
  const order=hard?sample([...'ABCDEFG'],n):sample(names,n)
  const rev=rand(0,1),k=rand(1,n-2)
  const facts=seq(n-1).map(i=>{
   const [a,b]=order.slice(i,i+2)
   if(hard)return rand(0,1)?a+' 광석으로 '+b+'에 흠집을 냈습니다.':b+' 광석으로 '+a+'에 흠집을 내지 못했습니다.'
   const dirs=j===7?['왼쪽','오른쪽']:['앞','뒤']
   return rand(0,1)?a+' 학생은 '+b+' '+dirs[0]+'입니다.':b+' 학생은 '+a+' '+dirs[1]+'입니다.'
  })
  const title=hard?'더 단단한 광석만 다른 광석에 흠집을 낼 수 있습니다. 단단함은 모두 다릅니다.':'한 줄로 섰습니다.'
  const ask=hard?(k+1)+'번째로 단단한 광석은 무엇입니까?':j===7?'가장 오른쪽과 가장 왼쪽의 학생을 차례로 쓰시오.':order[k]+(rev?' 앞':' 뒤')+'에 선 학생은 몇 명입니까?'
  const answer=hard?order[k]:j===7?order.at(-1)+', '+order[0]:(rev?k:n-1-k)+'명'
  return emit(title+' '+ask+'\n'+sample(facts,facts.length).join(' '),answer,[hard?'흠집이 났다면 긁은 쪽이 더 단단하고 나지 않았다면 반대입니다.':'같은 이름이 들어 있는 조건을 이어 봅니다.',(hard?'단단한 순서':j===7?'왼쪽부터':'앞에서부터')+'는 '+order.join(' → ')+'입니다.',j===8?'앞에서 '+(k+1)+'번째이므로 '+(rev?'앞에 '+k:'뒤에 '+(n-1-k))+'명입니다.':'따라서 답은 '+answer+'입니다.'])
 }
 if(j===13){
  const row=sample(['아버지','어머니','아들','딸','강아지','고양이'],6)
  const x=row.indexOf('강아지'),y=row.indexOf('고양이')
  if(l>0&&Math.abs(x-y)===1)return null
  const facts=[row[0]+' 자리보다 '+row[1]+' 자리가 오른쪽입니다.',row[1]+' 바로 오른쪽은 '+row[2]+' 자리입니다.',row[2]+' 자리보다 '+row[3]+' 자리가 오른쪽입니다.',row[4]+' 자리보다 '+row[3]+' 자리가 왼쪽입니다.',row[5]+' 자리는 오른쪽 끝입니다.']
  if(l===0)facts.push(row[0]+' 자리는 왼쪽 끝입니다.')
  if(l===2)facts[2]=row[3]+' 자리보다 '+row[2]+' 자리가 왼쪽입니다.'
  return emit('소파에 가족 네 명과 강아지, 고양이가 한 줄로 앉았습니다. 강아지와 고양이 사이에는 몇 명이 있습니까?\n'+sample(facts,facts.length).join(' '),Math.abs(x-y)-1+'명',['오른쪽 끝을 정하고 바로 붙은 두 자리를 묶습니다. 나머지 왼쪽과 오른쪽 조건을 차례로 잇습니다.','왼쪽부터 '+row.join(' → ')+'입니다. 두 동물은 '+(x+1)+'번째와 '+(y+1)+'번째이므로 그 사이에는 '+(Math.abs(x-y)-1)+'명이 있습니다.'])
 }
 if(j===15){
  const order=sample([...'ABCDEFG'],5+l),n=order.length
  const facts=[order.at(-1)+'가 막내입니다.',order.at(-2)+'에게는 동생이 한 명뿐입니다.',order[0]+'의 자리는 막내 옆입니다.']
  for(let i=1;i<n-2;i++)facts.push(order[i]+'가 '+order[i+1]+'보다 나이가 많습니다.')
  const [f,ink]=table(order)
  const v=emit('형제들이 원탁 맨 위부터 시계 방향으로 나이가 많은 순서대로 앉았습니다. 나이는 모두 다릅니다. 맏이부터 순서대로 쓰시오.\n'+sample(facts,facts.length).join(' '),order.join(', '),['막내는 '+order.at(-1)+', 바로 위 형제는 '+order.at(-2)+'입니다. 막내의 다른 옆자리는 맏이이므로 '+order[0]+'입니다.','가운데 자리의 나이 조건을 이으면 '+order.slice(1,-2).join(' → ')+' 순입니다.'],f)
  v[4]=['',ink];return v
 }
 const n=j===14?6:5
 const row=sample(j===10?['표범','늑대','사슴','토끼','고릴라','여우','곰']:names,n)
 const [A,B,C,D,E,F]=row
 // Facing the centre, left goes clockwise. Pin the top seat to remove rotations.
 const pair=(x,y)=>x+(['표범','사슴','곰'].includes(x)?'과 ':'와 ')+y+(['표범','사슴','곰'].includes(y)?'은':'는')
 const facts=j===14?[B+'의 바로 오른쪽은 '+A+'입니다.',C+'의 맞은편은 '+F+'입니다.',D+'의 양옆은 '+C+'와 '+E+'입니다.']:
 [A+'의 바로 왼쪽은 '+B+'입니다.',C+'의 바로 왼쪽은 '+D+'입니다.',pair(B,C)+' 이웃합니다.']
 if(j!==14&&l>0)facts[2]=pair(B,D)+' 이웃하지 않고 '+pair(A,D)+' 이웃하지 않습니다.'
 if(j===14)facts.push(A+'와 '+C+'는 이웃하지 않습니다.')
 if(l===0)facts.push(E+'의 바로 왼쪽은 '+(F||A)+'입니다.')
 const two=j===14,side=rand(0,1),target=two?sample([0,1,2,4,5],1)[0]:sample(side?[1,3]:[2,4],1)[0],adj=[row[(target+n-1)%n],row[(target+1)%n]]
 const ask=two?row[target]+'의 양옆은 누구입니까?':row[target]+'의 바로 '+(side?'왼쪽':'오른쪽')+'은 '+(j===10?'어떤 동물입니까?':'누구입니까?')
 const [f,ink]=table(row,true)
 const v=emit(row.slice().sort().join(', ')+' 모두 원탁 가운데를 봅니다. '+sample(facts,facts.length).join(' ')+' '+ask,two?adj.join(', '):adj[side],['가운데를 보면 왼쪽은 시계 방향입니다. 맨 위의 '+A+' 다음에 '+B+' 자리를 시계 방향으로 놓습니다.',two?'맞은편은 세 칸 떨어집니다. '+D+' 양옆에 '+C+'와 '+E+'를 놓고 맞은편 조건을 확인합니다.':C+' 다음에 '+D+' 자리를 붙여 놓고 이웃 조건을 확인합니다.','시계 방향으로 '+row.join(' → ')+'입니다.'],f)
 v[4]=['',ink];return v
}
