// Edge walks and vertex visits are different tasks. Keep parallel doors distinct.
const seq=n=>Array.from({length:n},(_,i)=>i)
const abc='ABCDEFGHIJKLMNOPQRST'
const sum=a=>a.reduce((a,b)=>a+b,0)
function trail(edges,s){
 const left=new Set(edges.keys()),out=[]
 function visit(i){
  for(const k of left)if(edges[k].includes(i)){
   left.delete(k);visit(edges[k][0]+edges[k][1]-i)
  }
  out.push(i)
 }
 visit(s)
 return out.reverse()
}
function shortest(n,edges){
 let cost=Infinity,path=[]
 function walk(p,t){
  if(t>=cost)return
  if(p.length===n){cost=t;path=p;return}
  for(const [a,b,w] of edges)if(p.at(-1)===a||p.at(-1)===b){
   const next=a+b-p.at(-1)
   if(!p.includes(next))walk([...p,next],t+w)
  }
 }
 seq(n).forEach(i=>walk([i],0))
 return [path,cost]
}
export function walks(j,L,rand,sample){
 const loop=j===14,weighted=j===10||loop,out=j===5
 const cols=loop?4+2*L:j===12?4+L:j===10?3+L:j===11?2+L:j===0?2+L:3+L
 const n=2*cols,order=seq(n),names=sample([...abc.slice(0,n)],n)
 if(out){names[0]='O'}
 if(loop)names[0]='S'
 const edges=order.map(i=>[i,(i+1)%n])
 const add=(a,b)=>edges.push([a,b])
 const rung=i=>add(i,n-1-i)
 const middle=seq(cols-2).map(i=>i+1)
 if(loop){
  middle.forEach(rung)
  const unit=rand(3,10+L*5),h=unit*rand(2,4)
  // Pair short adjacent interior gaps. Every odd vertex must be duplicated at least once.
  const gaps=seq(cols-1).map(i=>i%2?unit:unit+rand(1,4+L*3))
  edges.forEach((e,i)=>e.push(i>=n||i===cols-1||i===n-1?h:gaps[i<cols-1?i:n-2-i]))
 }else if(j===10){
  middle.forEach(rung)
  for(const i of sample(seq(cols-1),L+1))add(i,n-i-2)
  edges.forEach(e=>e.push(rand(1,6+L*6)))
 }else if(j===11){
  for(const i of sample(seq(cols),rand(0,1)?2:1))rung(i)
  if(L)for(const i of sample(seq(cols),L)){const k=edges.filter(([a,b])=>a+b===n-1&&Math.min(a,b)===i).length;if(k<=1){rung(i);rung(i)}}
 }else if(j===13){
  sample(seq(cols),rand(0,1)?1:2).forEach(rung)
  if(L){const i=rand(0,cols-2);add(i,i+1);rung(i+1);add(n-2-i,n-1-i);rung(i)}
 }else{
  if(j!==0||L||rand(0,1))rung(j===12?0:rand(0,cols-1))
  if(j!==0){
   const cells=sample(seq(cols-1),j===12?L+2:1+L)
   for(const i of cells){
    // A triangular loop is added without changing the two odd vertices.
    const a=i,b=a+1
    add(a,b);add(b,n-1-b);add(n-1-b,a)
   }
  }else if(L===2){add(0,n-2);add(1,n-2);add(0,1)}
 }
 const deg=order.map(i=>edges.filter(([a,b])=>a===i||b===i).length)
 const odd=order.filter(i=>deg[i]%2)
 const route=p=>p.map(i=>names[i]).join(' → ')
 let path=[],p,a,steps,mark=[]
 if(loop){
  const extra=edges.flatMap(([a,b,w],k)=>k<n&&a%2&&a!==cols-1&&a!==n-1?[k]:[])
  const cost=sum(edges.map(e=>e[2])),more=sum(extra.map(k=>edges[k][2]))
  p='S에서 출발하여 모든 길을 적어도 한 번 지나 S로 돌아옵니다. 가장 짧은 거리는 몇 m입니까? (단위 m)'
  a=cost+more+'m';mark=extra
  steps=['모든 길을 한 번씩 더하면 '+cost+'m입니다. 돌아오려면 각 점에 모이는 길이 짝수 개여야 합니다.',
   '홀수점 '+odd.length+'개를 둘씩 이으려면 적어도 '+extra.length+'구간이 더 필요합니다. 가장 짧은 길은 '+edges[extra[0]][2]+'m입니다.',
   extra.map(k=>edges[k].slice(0,2).map(i=>names[i]).join('')).join(', ')+' 구간만 두 번 지나면 됩니다. '+cost+'＋'+more+'＝'+(cost+more)+'(m)']
 }else if(j===10){
  const [best,cost]=shortest(n,edges);path=best
  p='길에 적힌 수는 두 집 사이를 오가는 시간(분)입니다. 모든 집을 한 번씩 방문하는 가장 빠른 길 한 가지와 시간을 구하시오.'
  a=route(path)+' ('+cost+'분)'
  mark=path.slice(1).map((b,k)=>edges.findIndex(e=>e.slice(0,2).includes(b)&&e.slice(0,2).includes(path[k])))
  steps=['집이 '+n+'채이므로 길을 '+(n-1)+'개 고릅니다. 출발하는 집을 바꾸어 가며 들르지 않은 이웃집으로만 이동합니다.',
   '모든 집에 들른 경우만 비교하면 표시한 길이 가장 짧습니다. '+mark.map(i=>edges[i][2]).join('＋')+'＝'+cost+'(분)']
 }else{
  const s=odd[0]??rand(0,n-1)
  if(odd.length<=2)path=trail(edges,s)
  const messages={0:'연필을 떼지 않고 모든 선을 한 번씩 지나는 순서를 하나 쓰시오.',
   4:'점은 방, 선은 문입니다. 모든 문을 한 번씩 지나는 순서를 하나 쓰시오.',
   5:'O는 건물 밖이고 나머지 점은 방입니다. 선으로 나타낸 문을 모두 한 번씩 지나는 순서를 하나 쓰시오.',
   9:'공원의 모든 길을 한 번씩 걸으려면 입구와 출구를 어느 두 점에 두어야 합니까?',
   11:'점은 육지, 선은 다리입니다. 모든 다리를 한 번씩 건널 수 있습니까? 가능하면 경로도 한 가지 쓰시오.',
   12:'박물관의 방을 점으로, 문을 선으로 나타냈습니다. '+names[s]+'에서 출발해 모든 문을 한 번씩 지나 '+names[path.at(-1)]+'까지 가는 길을 하나 쓰시오.',
   13:'모든 선을 한 번씩 지나는 길과 모든 점을 한 번씩 방문하는 길을 각각 하나 쓰시오. 없으면 불가능이라고 쓰시오.'}
  p=messages[j]+(edges.length>n&&j!==9?' 서로 다른 두 선은 따로 셉니다.':'')
  a=j===9?odd.map(i=>names[i]).join(', '):path.length?route(path):'불가능'
  steps=[odd.length?'선이 홀수 개 모이는 점은 '+odd.map(i=>names[i]+'('+deg[i]+'개)').join(', ')+'입니다.':'모든 점에서 선의 수가 짝수입니다.',
   odd.length>2?'들어간 길과 나온 길이 짝을 이루지 못하는 곳이 두 곳보다 많습니다.':odd.length?'중간에서는 들어온 길과 나가는 길이 짝을 이룹니다. 홀수점 두 곳이 처음과 끝입니다.':'출발한 점으로 돌아옵니다.']
  if(j===13){a='선은 '+a+' / 점은 '+route(order);steps.push('점만 한 번씩 방문할 때에는 왼쪽 위부터 바깥을 시계 방향으로 돌고 마지막에 멈춥니다.')}
  if(j===9)path=[]
  else if(path.length)steps.push('그림의 번호 순서대로 '+edges.length+'개의 선을 따라갑니다.')
  for(let i=1;i<path.length;i++)mark.push(edges.findIndex(([a,b],k)=>!mark.includes(k)&&[a,b].includes(path[i])&&[a,b].includes(path[i-1])))
 }
 const xy=i=>[22+376*Math.min(i,n-1-i)/(cols-1),i<cols?28:136]
 let base='',ink='',nodes='',rings='',weights=''
 edges.forEach(([a,b,w],k)=>{
  const [x,y]=xy(a),[u,v]=xy(b)
  const same=edges.flatMap(([c,d],m)=>a+b===c+d&&a*b===c*d?[m]:[])
  const off=(same.indexOf(k)-(same.length-1)/2)*(x===u?18:21)
  const X=(x+u)/2+(x===u?off:0),Y=(y+v)/2+(y===v?off:0)
  const d='M'+x+' '+y+'Q'+(2*X-(x+u)/2)+' '+(2*Y-(y+v)/2)+' '+u+' '+v
  base+='<path data-link="'+names[a]+names[b]+'" data-cost="'+(w||1)+'" d="'+d+'"/>'
  if(mark.includes(k))ink+='<path d="'+d+'" stroke="#177c82" stroke-width="3"/>'
  const lx=X,ly=Y
  const label=(t,color)=>'<circle cx="'+lx+'" cy="'+ly+'" r="9" fill="white" stroke="none"/><text x="'+lx+'" y="'+(ly+5)+'" fill="'+color+'" font-family="sans-serif" font-size="14">'+t+'</text>'
  if(w){base+=label(w,'#142a3b');if(mark.includes(k))weights+=label(w,'#075f68')}
  else if(mark.includes(k))ink+=label(mark.indexOf(k)+1,'#075f68')
 })
 order.forEach(i=>{
  const [x,y]=xy(i)
  nodes+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="#fff"/><text x="'+x+'" y="'+(y+5)+'" font-size="15">'+names[i]+'</text>'
  if(j!==10&&odd.includes(i))rings+='<circle cx="'+x+'" cy="'+y+'" r="14"/>'
 })
 return [p,a,steps,base+nodes,[rings,ink?ink+weights+nodes.replaceAll('<circle ','<circle stroke="#21394b" '):'']]
}
