// All student diagrams and answer overlays are built from the same coordinates.
import {model} from './spatial.js?v=next1'
const seq=n=>Array.from({length:n},(_,i)=>i)
const sum=a=>a.reduce((x,y)=>x+y,0)
const text=(x,y,t,size=15)=>`<text x="${x}" y="${y}" font-size="${size}">${t}</text>`
const path=(d,style='')=>`<path d="${d}" ${style}/>`
const box=(x,y,s,h=s,fill='white')=>`<rect x="${x}" y="${y}" width="${s}" height="${h}" fill="${fill}"/>`
const dot=(x,y,r=3,fill='#20445a')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const dash='stroke-dasharray="4 4" stroke="#16726b"'
const show=(p,a,steps,svg,overlay='')=>[p,String(a),steps,svg,overlay?['',overlay]:[]]
const groups={
 7:[8,9],9:[1,4,5,6,8,9,10,13,14,15],11:[7,11],
 18:[0,1,5,7,9],21:[3,4,7,9],22:[2,3,4,5,7,8,12,14],
 27:[3,4,6,7,9,10,11,12,14]
}
export const hasGeometry=(c,j)=>!!groups[c]?.includes(j)
export function geometry(c,j,l,rand,sample){
 if(c===7){
  if(j===8){
   const [a,b,h]=sample(seq(8+l*10).map(x=>x+1),3)
   const f=path('M210 19L110 142H310Z')+dot(210,19,20,'#c7efe5')+dot(110,142,20,'#c7efe5')+dot(310,142,20,'white')+text(141,76,a+b)+text(279,76,a+h)+text(210,132,b+h)
   return show('선분 옆의 수는 양 끝 원 안의 두 수를 더한 값입니다. 색칠한 두 원 안의 수의 차를 구하시오.',Math.abs(a-b),['흰 원과 이어진 두 선분의 합을 비교합니다. 흰 원의 값은 양쪽에서 같습니다.',Math.max(a+h,b+h)+'−'+Math.min(a+h,b+h)+'='+Math.abs(a-b)+'입니다.'],f,text(210,24,a)+text(110,147,b)+text(310,147,h))
  }
  const k=l+3,s=rand(1,10+6*l),high=s+2*k,v=high+2*s+2*k-1
  const pos=i=>[210+72*Math.cos(Math.PI*i/k),82+72*Math.sin(Math.PI*i/k)]
  const f=seq(k).map(i=>path('M'+pos(i)+'L'+pos(i+k))).join('')+seq(2*k).map(i=>dot(...pos(i),14,'white')).join('')+dot(210,82,14,'white')
  const ink=seq(2*k).map(i=>{const [x,y]=pos(i);return text(x,y+5,i<k?s+i:high-1-i+k,14)}).join('')+text(210,87,high)
  return show(s+'부터 '+high+'까지의 수를 한 번씩 넣어 각 직선에 놓인 세 수의 합을 같게 합니다. 이 합의 최댓값은 얼마입니까?',v,['모든 직선의 합을 더하면 가운데 수만 '+k+'번 들어갑니다. 따라서 가장 큰 수 '+high+'을 가운데 놓습니다.','남은 수에서 양 끝끼리 짝지으면 모두 '+(s+high-1)+'입니다. 여기에 '+high+'을 더하면 '+v+'입니다.'],f,ink)
 }
 if(c===9){
  if([6,10,15].includes(j)){
   // Equatorial strip 0–3 and caps 4,5.
   const a=sample([1,2,3,4,5,6],6)
   if(j!==10){
    const p=sample([1,2,3],3)
    for(const [i,k] of [[0,2],[1,3],[4,5]]){
     const d=p.pop();a[i]=rand(0,1)?d:7-d;a[k]=7-a[i]
    }
   }
   const col=rand(0,3)
   const cells=[[0,1],[1,1],[2,1],[3,1],[col,0],[l===0?col:l===1?(col+1)%4:(col+2)%4,2]]
   const mask=j===6?[[0,2],[1,3],[4,5]].map(pair=>pair[rand(0,1)]):[]
   const xy=i=>[135+50*cells[i][0],32+50*cells[i][1]]
   const f=cells.map((_,i)=>{const [x,y]=xy(i);return box(x-25,y-25,50)+text(x,y+6,mask.includes(i)?'㉠㉡㉢'[mask.indexOf(i)]:a[i],18)}).join('')
   const pairs=[[a[0],a[2]],[a[1],a[3]],[a[4],a[5]]]
   const why='마주 보는 면은 '+pairs.map(v=>v.join('과 ')).join(', ')+'입니다.'
   if(j===6)return show('주사위의 마주 보는 두 눈의 합은 7입니다. 전개도의 ㉠, ㉡, ㉢에 알맞은 수를 차례로 쓰시오.',mask.map(i=>a[i]).join(', '),['한 줄의 네 칸에서 한 칸씩 건너뛴 면끼리 마주 봅니다. 위와 아래에 붙은 두 면도 마주 봅니다.',mask.map(i=>'7−'+(7-a[i])+'='+a[i]).join(', ')],f)
   if(j===10){
    const big=pairs.map(v=>Math.max(...v)),ans=big.reduce((x,y)=>x*y)
    return show('전개도를 접어 정육면체를 만듭니다. 한 꼭짓점에서 만나는 세 수의 곱의 최댓값을 구하시오.',ans,[why,'각 쌍에서 큰 수를 고르면 한 꼭짓점에 모입니다. '+big.join('×')+'='+ans],f)
   }
   const n=rand(2+3*l,6+6*l),top=rand(1,6)
   return show('그림의 전개도로 만든 주사위 '+n+'개를 수직으로 쌓았습니다. 맨 위 눈이 '+top+'일 때 맞닿은 면과 맨 아래 바닥면의 눈을 모두 더하시오.',7*n-top,[why,'한 개당 위아래의 합은 7입니다. 맨 위의 눈만 빼면 '+n+'×7−'+top+'='+(7*n-top)],f)
  }
  if(j===9){
   const x=rand(1,6),t=rand(1+3*l,6+4*l)
   return show('마주 보는 두 눈의 합이 7인 주사위의 윗면이 '+x+'입니다. 한 방향으로 '+4*t+'번 굴렸습니다. 출발할 때부터 마지막까지 바닥에 닿은 눈을 모두 더하시오.',14*t+7-x,['처음 바닥은 '+(7-x)+'입니다. 네 번 굴릴 때마다 마주 보는 두 쌍이 한 번씩 닿습니다.','네 번의 합은 14이므로 '+(7-x)+'+14×'+t+'='+(14*t+7-x)],'')
  }
  if(j===13){
   const w=rand(2,3+l),h=rand(1+l,3+l),v=sample([1,2,3],3).map(q=>rand(0,1)?q:7-q)
   let [up,right,front]=v
   const floors=[7-up]
   for(const d of 'R'.repeat(w)+'D'.repeat(h)+'L'.repeat(w)){
    if(d==='R')[up,right]=[7-right,up]
    if(d==='D')[up,front]=[7-front,up]
    if(d==='L')[up,right]=[right,7-up]
    floors.push(7-up)
   }
   const t=152/(h+1),x=210-w*t/2,y=82-h*t/2
   const f=seq(h+1).map(i=>seq(w+1).map(k=>box(x+(k-.5)*t,y+(i-.5)*t,t)).join('')).join('')+path('M'+x+' '+y+'h'+w*t+'v'+h*t+'h-'+w*t+'m7 -5l-7 5 7 5','stroke="#007563" stroke-width="2.5"')+text(x-9-t/2,y+5,'A')
   return show('A에서 화살표를 따라 한 칸씩 굴립니다. 처음 위, 오른쪽, 앞(그림 아래쪽) 눈은 각각 '+v.join(', ')+'입니다. 마주 보는 눈의 합이 7일 때 출발 칸을 포함해 바닥에 닿는 눈의 합은 얼마입니까?',sum(floors),['굴리는 방향 쪽의 면이 새 바닥이 됩니다. 반대쪽 면은 위로 갑니다.',floors.join('+')+'='+sum(floors)],f)
  }
  const n=l+rand(2,5),h=l+rand(2,4)
  let a
  if(j===1)a=[Array(n+rand(1,5)).fill(1)]
  if(j===4){const base=rand(1,3+l);a=[seq(n).map(x=>base+x)]}
  if(j===5)a=[Array(n).fill(h),Array(n).fill(h-1)]
  if(j===8)a=seq(2+l).map((_,y)=>seq(n).map((_,x)=>Math.max(1,h-Math.floor((x+y+rand(0,1))/2))))
  if(j===14)a=seq(n).map((_,y)=>seq(n).map((_,x)=>x===0||y===0?h:0))
  // Depend only on which faces are exposed, never on hidden die orientations.
  let low=0,high=0
  const counts=new Map()
  a.forEach((row,y)=>row.forEach((height,x)=>seq(height).forEach(z=>{
   const shown=[Number(!(row[x-1]>z))+Number(!(row[x+1]>z)),Number(!(a[y-1]?.[x]>z))+Number(!(a[y+1]?.[x]>z)),Number(z===0&&j!==14)+Number(z===height-1)]
   const both=shown.filter(q=>q===2).length,single=shown.filter(q=>q===1).length
   const min=7*both+single*(single+1)/2,max=7*both+single*(13-single)/2
   low+=min;high+=max
   const key=[min,max].join('~');counts.set(key,(counts.get(key)||0)+1)
  })))
  const ask=j===4?'최솟값':j===14?'최댓값':j===1?'최댓값과 최솟값':'최솟값과 최댓값'
  const result=j===4?low:j===14?high:j===1?high+', '+low:low+', '+high
  const desc=j===14?'두 팔이 각각 '+n+'칸인 ㄴ자에 높이 '+h+'층입니다.':[4,5,8].includes(j)?'뒤에서부터 각 줄의 높이는 '+a.map(row=>row.join(' ')).join(' / ')+'입니다.':''
  return show('마주 보는 눈의 합이 7인 주사위 '+sum(a.flat())+'개를 그림처럼 붙였습니다. '+desc+' '+(j===14?'바닥을 제외한':'바닥까지 포함한')+' 겉면 눈의 합의 '+ask+'을 구하시오.',result,['서로 반대인 두 면이 함께 보이면 합은 7입니다. 한 면만 보이는 쌍은 작은 합을 구할 때 1, 2, 3 순으로, 큰 합을 구할 때 6, 5, 4 순으로 고릅니다.','한 개의 최소~최대 합별 개수는 '+[...counts].map(([s,c])=>s+'인 것 '+c+'개').join(', ')+'입니다.','최소 합은 '+low+', 최대 합은 '+high+'입니다.'],model(a))
 }
 if(c===11){
  if(j===7){
   const r=rand(2+7*l,10+8*l)
   const f=dot(210,82,78,'white')+dot(210,82,26,'white')+seq(6).map(i=>dot(210+52*Math.cos(i*Math.PI/3),82+52*Math.sin(i*Math.PI/3),26,'white')).join('')
   return show('크기가 같은 작은 원 7개가 그림처럼 서로 맞닿아 큰 원에 꼭 맞게 들어갑니다. 작은 원의 반지름이 '+r+'cm이면 큰 원의 지름은 몇 cm입니까?',6*r+'cm',['중심을 가로지르는 선 위에 작은 원 세 개의 지름이 놓입니다.','작은 원의 반지름을 여섯 번 더하면 '+r+'×6='+6*r+'cm입니다.'],f,path('M132 82H288',dash))
  }
  const k=rand(4+8*l,12+12*l),d=rand(1,4+l)
  const f=seq(3).map(i=>seq(i*2+1).map(a=>seq(2*i+1).map(b=>{
   const u=a-i,v=b-i
   return Math.abs(u+v)<=i?dot(68+142*i+24*u+12*v,82+Math.sqrt(432)*v,12,'white'):''
  }).join('')).join('')).join('')
  return show('지름 '+d+'cm인 원을 하나에서 시작하여 그림처럼 정육각형 모양으로 한 겹씩 더 놓습니다. '+k+'번째 모양에서 가장 바깥 원들의 중심을 차례로 이은 도형의 둘레를 구하시오.',6*(k-1)*d+'cm',['이웃한 중심 사이 거리는 지름입니다. 한 변에는 이 간격이 '+(k-1)+'개입니다.','여섯 변을 더하면 '+(k-1)+'×'+d+'×6='+6*(k-1)*d+'cm입니다.'],f)
 }
 if(c===18)return folding(j,l,rand,sample)
 if(c===27)return routes(j,l,rand,sample)
 return patterns(c,j,l,rand,sample)
}
function folding(j,l,rand,sample){
 if(j===1){
  const k=rand(1,3+l),m=rand(1,3+l)
  const f=box(136,8,148)+seq(k).map(i=>path('M'+(136+148*(i+1)/(k+1))+' 8v148',dash)).join('')+seq(m).map(i=>path('M136 '+(8+148*(i+1)/(m+1))+'h148',dash)).join('')
  return show('정사각형의 아래쪽을 위로, 오른쪽을 왼쪽으로 반씩 접었습니다. 그림의 점선을 따라 종이를 끝까지 자른 후 펼치면 모두 몇 조각입니까?',(2*k+1)*(2*m+1)+'조각',['접힌 가장자리는 자르지 않았습니다. 펼치면 세로 절단선은 '+2*k+'개, 가로 절단선은 '+2*m+'개입니다.','가로 '+(2*k+1)+'칸, 세로 '+(2*m+1)+'칸이므로 '+(2*k+1)+'×'+(2*m+1)+'='+(2*k+1)*(2*m+1)+'조각입니다.'],f)
 }
 const reverse=j===7||j===9,cols=j===9?4:2,k=2+l
 const dx=144/cols,dy=72
 const corners=sample([0,1,2,3],k)
 const parts=corners.map(i=>{
  const x=rand(5,Math.floor(dx*.38)),y=rand(11,27)
  return {i,x,y}
 })
 const names=['왼쪽 위','오른쪽 위','왼쪽 아래','오른쪽 아래']
 const foldedWidth=cols===4?68:128,foldedHeight=2*foldedWidth/ (cols===4?1:2)
 function panel(cx,full,draw,paint){
  const w=full?144:foldedWidth,h=full?144:foldedHeight
  const left=cx-w/2,top=80-h/2
  let result=paint?'':box(left,top,w,h)
  if(draw)for(let row=0;row<(full?2:1);row++)for(let col=0;col<(full?cols:1);col++){
   const flippedX=col%2!==0,flippedY=row===1
   const u=full?dx:w,v=full?dy:h
   const X=x=>left+u*(col+(flippedX?1-x/dx:x/dx))
   const Y=y=>top+v*(row+(flippedY?1-y/dy:y/dy))
   for(const {i,x,y} of parts){
    const right=i%2,down=i>1
    const corner=[X(right?dx:0),Y(down?dy:0)]
    const p=[X(right?dx-x:x),corner[1]],q=[corner[0],Y(down?dy-y:y)]
    const cut=j===7?'Q'+corner+' '+q:'L'+q
    result+=path('M'+p+cut+'L'+corner+'Z','fill="'+(paint?'#fbdc9e':'#92cbd9')+'" stroke="none"')
    result+=path('M'+p+cut,'stroke-dasharray="3 2" stroke="'+(paint?'#a45516':'#074963')+'"')
   }
  }
  if(!paint&&full)result+=path('M'+left+' 80h144'+seq(cols-1).map(i=>'M'+(left+dx*(i+1))+' 8v144').join(''),dash)
  return result
 }
 const order=cols===4?'오른쪽을 왼쪽으로, 아래쪽을 위로, 다시 오른쪽을 왼쪽으로':'아래쪽을 위로, 오른쪽을 왼쪽으로'
 const prompt='정사각형의 '+order+' 반씩 접었습니다. '+(reverse?'왼쪽은 펼쳤을 때 잘려 나간 부분에 색을 칠한 그림입니다. 오른쪽 접힌 종이에 '+(j===7?'자른 곡선':'잘려 나간 부분')+'을 그리시오.':'왼쪽의 색칠한 부분을 잘라 냈습니다. 펼쳤을 때 남는 모양을 오른쪽에 그리시오.')
 return show(prompt,reverse?'접힌 종이의 '+corners.sort().map(i=>names[i]).join(', ')+' 모서리':'왼쪽 위 구역의 잘린 부분을 접은 선마다 대칭으로 옮긴 모양',
  [reverse?'접을 때마다 남겨 둔 부분은 왼쪽 위입니다. 펼친 그림의 왼쪽 위 한 구역을 살핍니다.':'접은 순서를 거꾸로 따라갑니다. 접은 선에서 떨어진 거리를 같게 하여 먼저 오른쪽에 옮깁니다.',reverse?'왼쪽 위 구역의 잘린 자리를 그대로 접힌 종이에 옮깁니다. 색칠은 잘라 낼 부분입니다.':'아래쪽에도 위아래를 뒤집어 옮깁니다. 색칠한 부분이 잘려 나가고 흰색 부분이 남습니다.'],
  panel(101,reverse,true,false)+panel(319,!reverse,false,false)+text(210,87,'→',23),panel(319,!reverse,true,true))
}
function routes(j,l,rand,sample){
 const w=rand(4+l,6+2*l),h=rand(3+l,4+2*l)
 if(j===14){
  const k=rand(7+9*l,15+14*l)
  return show('세로 2칸인 격자에서 가로 길이를 한 칸씩 늘립니다. 가로 1칸부터 4칸까지 왼쪽 위에서 오른쪽 아래로 가는 최단경로의 수를 쓰고 가로 '+k+'칸의 경우도 구하시오.',[3,6,10,15,(k+1)*(k+2)/2].join(', '),['아래로 두 번 움직이므로 첫 번째와 두 번째로 내려갈 위치를 정합니다. 같은 곳에서 연달아 내려갈 수도 있습니다.','가로 '+k+'칸이면 가능한 수는 '+(k+1)+'부터 1까지의 합인 '+(k+1)*(k+2)/2+'입니다.'],'')
 }
 if(j===11){
  const n=l+rand(4,6),r=rand(1,n-1),step=132/n,pts=(x,y)=>[210+step*(2*x-y),16+step*y]
  let f=text(210,10,'A',13),ways=[1]
  for(let y=0;y<=n;y++){
   for(let x=0;x<=y;x++){
    if(y<n)f+=path('M'+pts(x,y+1)+'L'+pts(x,y)+'L'+pts(x+1,y+1))
    if(x<y)f+=path('M'+pts(x,y)+'L'+pts(x+1,y))
   }
   if(y<n)ways=seq(y+2).map(i=>(ways[i]||0)+(ways[i-1]||0))
  }
  f+=dot(...pts(r,n))+text(pts(r,n)[0],164,'B',14)
  return show('그림에서 A에서 B까지 선분을 따라 최단 거리로 가는 길은 몇 가지입니까? 각 층의 두 빗길 길이는 같습니다.',ways[r]+'가지',['아래로 '+n+'번만 움직여 도착할 수 있으므로 가로로는 가지 않습니다.','위의 두 수를 더해 마지막 줄을 구하면 '+ways.join(', ')+'입니다. B는 왼쪽부터 '+(r+1)+'번째입니다.'],f)
 }
 const diag=[3,4,6,12].includes(j),reverse=j===3||j===10
 const scale=Math.min(345/w,128/h),pt=(x,y)=>[210+scale*(x-w/2),82+scale*(reverse?h/2-y:y-h/2)]
 let f=seq(w+1).map(x=>path('M'+pt(x,0)+'L'+pt(x,h))).join('')+seq(h+1).map(y=>path('M'+pt(0,y)+'L'+pt(w,y))).join('')
 const label=(x,y,t,offset)=>text(pt(x,y)[0]+offset,pt(x,y)[1]+5,t,16)
 f+=label(0,0,'A',-14)+label(w,h,'B',14)
 if(j===9){
  const x=rand(1,w-1),y=rand(1,h-1)
  const count=(a,b)=>{let v=1;for(let i=1;i<=a;i++)v=v*(b+i)/i;return v}
  const p=count(x,y),q=count(w-x,h-y)
  return show('지우는 A에서, 하준은 B에서 각각 최단 거리로 C에 갑니다. 두 사람이 고르는 길의 조합은 모두 몇 가지입니까?',p*q+'가지',['두 출발점에서 따로 출발하여 이웃한 두 갈림길의 수를 더해 갑니다.','A에서 C까지 '+p+'가지, B에서 C까지 '+q+'가지입니다. 두 선택을 짝지으면 '+p+'×'+q+'='+p*q+'가지입니다.'],f+dot(...pt(x,y),4)+text(pt(x,y)[0]+10,pt(x,y)[1]-4,'C',13))
 }
 const pool=seq(w*h).map(i=>[i%w,Math.floor(i/w)]).filter(([x,y])=>diag||x*y>0)
 const nodes=sample(pool,diag?2+2*l:2+l)
 const stops=new Map()
 for(const [x,y]of nodes){
  const [a,b]=pt(x,y)
  if(diag){
   stops.set([x,y].join(),1);f+=path('M'+pt(x,y)+'L'+pt(x+1,y+1),'stroke="#125976" stroke-width="2"')
  }else if(j===7){
   stops.set([x,y].join(),0);f+=dot(a,b,scale*.32,'#92d3e5')
  }else{
   const d=rand(1,2);stops.set([x,y].join(),d)
   f+=dot(a,b,scale*.42,'#e1f3f6')+text(a,b+4,d===1?'→':'↑',Math.min(14,scale*.79))
  }
 }
 // Every route moves right or vertically toward B. Only a diagonal can shorten the trip.
 const dp=seq(h+1).map(()=>seq(w+1).map(()=>[-1,0]))
 dp[0][0]=[0,1]
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
  const [best,count]=dp[y][x],flag=stops.get([x,y].join())
  if(!count||flag===0)continue
  for(const [dx,dy] of [[1,0],[0,1],[1,1]]){
   if(x+dx>w||y+dy>h||dx*dy&&!(diag&&flag)||!diag&&flag&&((flag===1&&dy)||(flag===2&&dx)))continue
   const dst=dp[y+dy][x+dx],score=best+dx*dy
   if(score>dst[0]){dst[0]=score;dst[1]=count}
   else if(score===dst[0])dst[1]+=count
  }
 }
 const [best,answer]=dp[h][w]
 const direction='오른쪽과 '+(reverse?'위쪽':'아래쪽')
 return show('정사각형 격자에서 '+direction+(diag?', 그려진 대각선 방향으로만 움직입니다.':j===7?'으로만 움직이며 파란 원이 덮고 있는 교차점은 지날 수 없습니다.':'으로만 움직입니다. 화살표가 있는 점에서는 화살표 방향으로만 나갑니다.')+' A에서 B까지 가장 가까운 길은 모두 몇 가지입니까?',answer+'가지',
 [diag?'대각선 한 번이 가로와 세로 한 번씩을 대신합니다. 가장 많은 대각선을 쓰는 길만 남기면 대각선을 '+best+'번 씁니다.':j===7?'지날 수 없는 점에는 0을 적고 나머지 점은 들어오는 길 수를 더합니다.':'화살표가 있는 점은 지정한 방향으로만 그 점까지의 길 수를 보냅니다.',(diag?'각 점까지 대각선을 가장 많이 쓴 경우만 더합니다. ':'')+'B가 있는 줄을 왼쪽부터 보면 '+dp[h].map(v=>v[1]).join(', ')+'입니다.'],f)
}
function patterns(c,j,l,rand,sample){
 const k=3+l,m=rand(1,2+l),symbols=sample(['○','△','☆','□','◇'],k)
 if(c===22&&[2,7,14].includes(j)){
  const colors=['●','▲','★','■','◆'],key=['○','△','☆','□','◇']
  const a=i=>symbols[i%k],b=i=>colors[key.indexOf(symbols[(i+m)%k])]
  if(j===2){
   const t=rand(k*2,k*3),seqs=seq(2*k)
   return show('위와 아래의 무늬가 각각 반복됩니다. '+t+'번째 위와 아래에 올 모양을 차례로 쓰시오.\n'+seqs.map(a).join(' ')+' …\n'+seqs.map(b).join(' ')+' …',a(t-1)+', '+b(t-1),['각 줄의 반복마디는 '+k+'개입니다.',t+'번째는 한 마디의 '+((t-1)%k+1)+'번째와 같습니다.'],'')
  }
  const t=rand(14,30)+l*19+(j===14?30:0),mark=i=>i%2?b(Math.floor(i/2)):a(Math.floor(i/2))
  const per=2*k,period=3+l
  const count=i=>1+i%period
  const stack=(i,x,y)=>seq(count(i)).map(r=>text(x,y-r*14,mark(i),14)).join('')
  const f=seq(per*2).map(i=>stack(i,16+340*(i%per)/(per-1),i<per?61:141)).join('')+box(377,80,36,74,'none').replace('<rect','<rect stroke-dasharray="3 3"')+text(395,69,t+'번째',12)
  return show('윗줄부터 왼쪽에서 오른쪽으로 보시오. 모양과 개수의 규칙을 찾아 '+t+'번째 묶음을 그리시오.',mark(t-1)+' '+count(t-1)+'개',['기호의 모양과 색은 '+per+'묶음마다 반복됩니다. '+t+'번째는 첫 줄의 '+((t-1)%per+1)+'번째와 같은 기호입니다.','개수는 1개부터 '+period+'개까지 반복되므로 '+count(t-1)+'개를 세로로 놓습니다.'],f,stack(t-1,395,146))

 }
 const steps=l+1
 const ring=c===22&&[3,5,8].includes(j)
 const dual=ring||c===21&&j===3
 const start=rand(0,7),back=(start+rand(1,3)*2+1)%8
 const pos=i=>(start+steps*i)%8,other=i=>(back+80-steps*i)%8
 const n=l+1
 const seeds=sample(seq(9),n),turn=x=>x%3*3+2-Math.floor(x/3)
 const grid=i=>seeds.map(x=>{for(let r=0;r<i;r++)x=turn(x);return x})
 if(c===21&&j===9){
  const ends=['M0 0H72','M72 0V72','M72 72H0','M0 72V0','M0 0L72 72','M72 0L0 72']
  const row=sample(seq(6),2+l),col=sample(seq(6),3),diff=seq(6).filter(i=>row.includes(i)!==col.includes(i))
  if(!diff.length)return null
  const draw=(x,A)=>'<g transform="translate('+x+' 45)">'+A.map(i=>path(ends[i])).join('')+'</g>'
  return show('두 그림에서 겹치는 선은 지우고 한쪽에만 있는 선을 남깁니다. 오른쪽에 남는 선을 그리시오.',diff.map(i=>['윗변','오른쪽 변','아랫변','왼쪽 변','↘ 대각선','↗ 대각선'][i]).join(', '),['두 그림의 변과 대각선을 각각 비교합니다.','같은 자리에 선이 두 번 나오면 지웁니다.'],draw(22,row)+draw(161,col)+box(306,45,72,72,'none').replace('<rect','<rect stroke-dasharray="2 4" stroke="#96aeb5"'),draw(306,diff))
 }
 if(c===21&&j===7){
  const s=l===0?sample(['○','△','☆','□','◇'],4):[0,1,2,3].map(i=>sample(['○','△','☆','□','◇'],1)[0])
  if(new Set(s).size<3||s[0]===s[3]||l===2&&new Set(s).size===4)return null
  const draw=(i,key=false)=>'<g transform="translate('+(17+102*i)+' 36)">'+(key?'':box(0,0,82)+path('M41 0V82M0 41H82'))+(i===3&&!key?'':s.map((v,p)=>{const k=(p+i)%4;return text([21,61,61,21][k],[27,27,67,67][k],v,21)}).join(''))+'</g>'
  return show('각 칸의 기호가 일정한 규칙에 따라 이동합니다. 마지막 그림의 첫째 줄과 둘째 줄을 왼쪽부터 쓰시오.',s[1]+s[2]+' / '+s[0]+s[3],['왼쪽 위 기호가 오른쪽 위로 이동합니다. 네 기호가 시계 방향으로 한 칸씩 이동합니다.','마지막은 처음 그림에서 시계 반대 방향으로 한 칸 옮긴 모습과 같습니다.'],seq(4).map(i=>draw(i)).join(''),draw(3,true))
 }
 if(c===22&&j===8){
  function wheel(i,answer=false){
   const x=42+i*84
   const edge=r=>[x+39*Math.sin(r*Math.PI/4),80-39*Math.cos(r*Math.PI/4)]
   return seq(8).map(r=>{
    const filled=i<4||answer
    const tone=!filled?'white':r===pos(i)?'#71cbd0':r===other(i)?'#ffd285':'white'
    return path('M'+x+' 80L'+edge(r)+'A39 39 0 0 1 '+edge(r+1)+'Z','fill="'+tone+'" stroke="#21394b" stroke-width="1"')
   }).join('')
  }
  return show('색칠한 두 칸이 일정한 규칙으로 이동합니다. 마지막 원에 두 색을 알맞게 칠하시오.','위쪽 세로선 오른편부터 시계 방향으로 청록색 '+(pos(4)+1)+'번째, 노란색 '+(other(4)+1)+'번째',['청록색은 시계 방향, 노란색은 시계 반대 방향으로 움직입니다.','각각 '+steps+'칸씩 옮기면 됩니다.'],seq(5).map(i=>wheel(i)).join(''),wheel(4,true))
 }
 if(ring||dual){
  const last=c===21?4:5
  const radius=last===4?33:27
  const loc=(i,x)=>[x+radius*Math.sin(i*Math.PI/4),80-radius*Math.cos(i*Math.PI/4)]
  const picture=(i,answer=false)=>{
   const x=(i+.5)*420/(last+1)
   return (answer?'':dot(x,80,radius+7,'white')+seq(8).map(r=>dot(...loc(r,x),1.6)).join(''))+(i===last&&!answer?'':[[pos(i),'★'],...(dual?[[other(i),'●']]:[])].map(([r,s])=>{const [a,b]=loc(r,x);return dot(a,b,7,'white')+text(a,b+5,s,13)}).join(''))
  }
  const where=i=>['맨 위','오른쪽 위','맨 오른쪽','오른쪽 아래','맨 아래','왼쪽 아래','맨 왼쪽','왼쪽 위'][i]
  return show('기호가 일정한 규칙으로 움직입니다. 마지막 그림을 완성하시오.','★ '+where(pos(last))+(dual?', ● '+where(other(last)):''),['★은 시계 방향으로 '+steps+'칸씩 이동합니다.'+(dual?' ●는 반대 방향으로 같은 수만큼 이동합니다.':''),'바로 앞 그림에서 한 번 더 이동합니다.'],seq(last+1).map(i=>picture(i)).join(''),picture(last,true))
 }
 const flip=c===22&&j===12
 const color=(i,t)=>grid(i).includes(t)!==Boolean(flip&&i%2)
 const layer=(i,answer=false)=>seq(9).map(t=>box(15+101*i+(t%3)*29,37+Math.floor(t/3)*29,29,29,(i<3||answer)&&color(i,t)?'#78c6cc':'white')).join('')
 if(new Set(grid(0)).size!==n||grid(0).every(t=>grid(1).includes(t)))return null
 return show('왼쪽부터 일정한 규칙으로 색칠했습니다. 넷째 그림에서 칠할 칸을 쓰시오.',seq(9).filter(t=>color(3,t)).map(t=>Math.floor(t/3)+1+'행 '+(t%3+1)+'열').join(', '),['한 번에 시계 방향으로 90°씩 돌립니다.'+(flip?' 돌릴 때마다 칠한 칸과 빈칸도 서로 바꿉니다.':''),'윗줄부터 왼쪽에서 오른쪽으로 확인합니다.'],seq(4).map(i=>layer(i)).join(''),layer(3,true))
}
