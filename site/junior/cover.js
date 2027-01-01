import {boards} from './pentominoes.js'
const seq=n=>Array.from({length:n},(_,i)=>i)
const colors=['#ffe1a6','#bce3dc','#e5defa','#ffc8bf','#dcf0be','#bde4fa','#f4d7e7','#cde3fd','#ffdfca']
const text=(x,y,s,size=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="sans-serif">'+s+'</text>'
const poly=(pts,color='none',k='')=>'<polygon points="'+pts.map(t=>t.join(',')).join(' ')+'" fill="'+color+'"'+(k!==''?' data-piece="'+k+'"':'')+'/>'
const box=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const move=(pts,x,y,s)=>pts.map(([a,b])=>[x+s*a,y+s*b])
function piece(pts,i,show=true){
 const mid=pts.reduce(([u,v],[x,y])=>[u+x/pts.length,v+y/pts.length],[0,0])
 return poly(pts,colors[i],i)+(show?text(mid[0],mid[1]+5,i+1,14):'')
}
function pent(L,r,sample){
 const board=boards[r(0,boards.length-1)],perm=sample(seq(5),5)
 const cells=perm.map(i=>seq(25).filter(k=>+board[k]===i).map(k=>[k%5,Math.floor(k/5)]))
 let f='',ink=''
 cells.forEach((group,i)=>{
  const rotation=L?r(0,3):0,flip=L===2&&r(0,1)
  const pts=group.map(([x,y])=>{
   if(flip)x=-x
   for(let k=0;k<rotation;k++)[x,y]=[-y,x]
   return [x,y]
  })
  const mid=d=>(Math.min(...pts.map(p=>p[d]))+Math.max(...pts.map(p=>p[d])))/2
  const [u,v]=[[31,39],[116,39],[201,39],[74,126],[166,126]][i]
  for(const [x,y] of pts)f+=piece(box(u+(x-mid(0)-.5)*16,v+(y-mid(1)-.5)*16,16),i,false)
  for(const [x,y] of group){
   const q=box(262+x*31,6+y*31,31)
   f+=poly(q,'white');ink+=piece(q,i,true)
  }
  if(L===0)for(const [x,y] of group)if(!i)f+=piece(box(262+x*31,6+y*31,31),0,false)
 })
 return ['다섯 조각을 한 번씩 써서 오른쪽 정사각형을 덮으시오. '+['노란 조각은 표시한 곳에 놓습니다.','조각을 돌려도 됩니다.','조각을 돌리거나 뒤집어도 됩니다.'][L],
  '그림과 같이 놓습니다.',['위쪽 세 조각을 1, 2, 3번, 아래쪽을 4, 5번으로 정합니다. 왼쪽 위 칸에는 '+(perm.indexOf(+board[0])+1)+'번을 놓습니다.',
  '첫 줄은 왼쪽부터 '+[...board.slice(0,5)].map(i=>perm.indexOf(+i)+1).join(', ')+'번입니다. 남은 칸도 색깔별로 다섯 칸씩 맞춥니다.'],f,['',ink]]
}
function pattern(j,L,r){
 const n=r(6+L*4,9+L*4),take=j===2?3:2
 const tail=j===6?2*r(1,Math.floor(n/4))+(n%2):0,bend=n-tail
 const t=Math.min(39,255/(n+1),145/(1.74+tail*.87))
 const pts=(i,k)=>[i,i+1,...(k===1?[i+2]:k===2?[i+3,i+2]:[i+3,i+4])].map(x=>[x,x%2])
 const shape=(i,k,s,x,y)=>pts(i,k).map(([a,b])=>[x+a*s,y+b*s*Math.sqrt(3)])
 let f='',ink=''
 for(let k=1;k<=take;k++)f+=poly(shape(0,k,19,10,5+(k-1)*56),colors[k])
 // Reflect the tail in the perpendicular bisector of a shared edge.
 // This swaps its endpoints without changing the triangular cells.
 const h=Math.sqrt(3),x0=148,y0=82-t*h/2+(tail*t*h/4)
 const place=(i,k)=>shape(i,k,t,x0,y0).map(([x,y])=>{
  if(i<bend)return [x,y]
  const a=x0+(bend+.5)*t,b=y0+t*h/2,sign=bend%2?1:-1
  return [a+.5*(x-a)+sign*h*.5*(y-b),b+sign*h*.5*(x-a)-.5*(y-b)]
 })
 for(let i=0;i<n;i++)f+=poly(place(i,1))
 for(let i=0;i<n;i+=take){const k=Math.min(take,n-i);ink+=poly(place(i,k),colors[k],k)}
 const min=Math.ceil(n/take),q=Math.floor(n/take),left=n%take
 return ['왼쪽 조각을 여러 번 써서 오른쪽을 덮습니다. 가장 '+(j===2?'적게 쓸 때와 가장 많이':'많이 쓸 때와 가장 적게')+' 쓸 때 각각 몇 개가 필요합니까?',
 (j===2?[min,n]:[n,min]).join('개, ')+'개',
 ['작은 삼각형만 쓰면 '+n+'개입니다. 한 조각으로는 많아야 '+take+'칸을 덮습니다.',
  '그림처럼 '+take+'칸짜리 '+q+'개'+(left?'와 '+left+'칸짜리 한 개':'')+'로 덮을 수 있으므로 최소 '+min+'개입니다.'],f,['',ink]]
}
function divide(j,L,r){
 const w=r(3+L,6+L),a=r(1,w-1)
 let f='',ink=''
 if(j===9){
  const size=102,step=size/3,dx=step*a/w,b=r(1,3+L),split=dx+(size-dx)*b/(4+L)
  f=poly(box(12,24,size))+text(179,88,'→',24)+poly([[222+3*dx,24],[324+3*dx,24],[324,126],[222,126]])
  for(let h=0;h<3;h++){
   const pieces=[[[0,0],[dx,0],[0,step]],[[dx,0],[split,0],[split,step],[0,step]],box(split,0,size-split,step)]
   pieces.forEach((p,k)=>{
    const i=h*3+k
    f+=piece(move(p,12,24+h*step,1),i,false)
    const q=move(p,222+(2-h)*dx+(k===0?size:0),24+h*step,1)
    ink+=piece(q,i,false)
    if(!L&&!h)f+=piece(q,i,false)
   })
  }
  return ['왼쪽 정사각형의 아홉 조각을 한 번씩 사용하여 오른쪽 평행사변형을 덮으시오.'+(L===0?' 첫 줄은 놓여 있습니다.':''),
  '그림과 같이 놓습니다.',['가로로 세 줄을 만듭니다. 줄마다 왼쪽 끝의 삼각형을 떼어 오른쪽 끝에 붙입니다.',
   '윗줄을 오른쪽으로 조금씩 밀어 양쪽 빗변이 한 직선이 되도록 맞춥니다.'],f,['',ink]]
 }
 const n=2*(r(2,4)+L),t=134/n
 const k=r(1,n/2-1),m=n/2
 // One broken arm from the centre to the boundary, repeated by quarter turns.
 const arm=[[m,m],[m,k],[0,k]]
 if(L===2)arm.splice(1,1,[m-.5,m-.5],[1,k])
 if(!L)arm.splice(1,1)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)f+='<g stroke="#c4d4db" stroke-width=".7">'+poly(box(143+x*t,15+y*t,t))+'</g>'
 const line=a=>'<polyline points="'+move(a,143,15,t).map(p=>p.join(',')).join(' ')+'"/>'
 f+=poly(box(143,15,134))+'<g stroke-width="3">'+line(arm)+'</g>'
 for(let i=1;i<4;i++){for(let h=0;h<arm.length;h++)arm[h]=[n-arm[h][1],arm[h][0]];ink+=line(arm)}
 return ['그림에 그어진 굵은 선을 이용해 정사각형을 모양과 크기가 같은 네 조각으로 나누시오. 한 칸의 넓이가 1일 때 한 조각의 넓이도 구하시오.',
  '그림 참조, 넓이 '+(n*n/4),['가운데 점을 기준으로 주어진 선을 직각씩 세 번 돌려 그립니다. 네 부분은 돌리면 서로 겹칩니다.',
   '전체 넓이는 '+n+'×'+n+'이므로 한 조각의 넓이는 '+(n*n)+'÷4＝'+n*n/4+'입니다.'],f,[ink]]
}
// Units of area are the small triangle. Rotations and reflections are allowed.
const tangram=[
 [[0,0],[2,0],[1,1]],[[2,0],[3,1],[2,2],[1,1]],[[2,0],[4,0],[4,2]],
 [[0,0],[2,2],[0,4]],[[3,1],[3,3],[2,2]],[[3,1],[4,2],[4,4],[3,3]],[[0,4],[2,2],[4,4]]
]
const areas=[1,2,2,4,1,2,4]
// Each composition matches its piece identities in the original board.
const squares=[
 [[0,[[0,0],[2,0],[1,1]]],[4,[[0,0],[1,-1],[2,0]]]],
 [[3,[[0,0],[4,0],[2,2]]],[6,[[0,0],[2,-2],[4,0]]]],
 [[0,[[0,0],[2,0],[1,1]]],[4,[[0,0],[1,1],[0,2]]],[2,[[0,2],[2,0],[2,2]]]],
 ...[0,1,2].map(k=>[[3,[[0,0],[4,0],[2,-2]]],...[
  [[2,[[0,0],[2,0],[2,2]]],[0,[[2,0],[3,1],[2,2]]],[4,[[2,0],[4,0],[3,1]]]],
  [[4,[[0,0],[2,0],[1,1]]],[5,[[2,0],[4,0],[3,1],[1,1]]],[0,[[1,1],[3,1],[2,2]]]],
  [[4,[[0,0],[2,0],[1,1]]],[1,[[2,0],[3,1],[2,2],[1,1]]],[0,[[2,0],[4,0],[3,1]]]]
 ][k]]),
 [[1,[[2,-2],[3,-1],[2,0],[1,-1]]],[0,[[0,0],[1,-1],[2,0]]],[4,[[3,-1],[4,0],[3,1]]],[2,[[0,0],[2,0],[2,2]]],[5,[[2,0],[3,-1],[3,1],[2,2]]]]
]
function fitted(ps,x,y,size){
 const all=ps.flatMap(p=>p[1]),lo=[0,1].map(i=>Math.min(...all.map(t=>t[i])))
 const [w,h]=lo.map((v,i)=>Math.max(...all.map(t=>t[i]))-v),s=size/Math.max(w,h)
 return ps.map(([id,pts])=>[id,move(pts,x-(lo[0]+w/2)*s,y-(lo[1]+h/2)*s,s)])
}
function tang(j,L,r,sample){
 const ids=seq(7),perm=sample(ids,7)
 const ref=(p,k)=>piece(p,perm[k])
 const num=i=>perm[i]+1
 let f=tangram.map((p,i)=>ref(move(p,10,15,34),i)).join(''),ink=''
 const total=idx=>idx.reduce((s,i)=>s+areas[i],0)
 const unit=r(1+L,3+L*4)
 if(j===1){
  // Use units of a small triangle's leg. Place the chimney along the flat roof.
  const d=Math.SQRT2
  const roof=[[1,box(d,-2,1)],[5,[[d-1,0],[d,-1],[1+d,-1],[d,0]]],[3,[[d,0],[2*d,-d],[3*d,0]]],
   [6,[[.5*d,d],[1.5*d,0],[2.5*d,d]]],[2,[[.5*d,0],[1.5*d,0],[.5*d,d]]],
   [0,[[1.5*d,0],[2.5*d,0],[2*d,.5*d]]],[4,[[2*d,.5*d],[2.5*d,0],[2.5*d,d]]]]
  const flip=r(0,1),at=p=>p.map(([x,y])=>[300+(flip?-1:1)*(x-1.5*d)*44,91+y*44])
  const outline=[[d-1,0],[d,-1],[d,-2],[1+d,-2],[1+d,-1],[2*d,-d],[3*d,0],[2.5*d,0],[2.5*d,d],[.5*d,d],[.5*d,0]]
  f+=poly(at(outline))
  for(const [i,p] of roof){
   const v=ref(at(p),i)
   if([1,5].slice(0,2-L).includes(i))f+=v
   ink+=v
  }
  return ['칠교조각 일곱 개를 각각 한 번씩 써서 오른쪽 집을 덮으시오. 조각을 돌리거나 뒤집어도 됩니다.','그림 참조',
   ['굴뚝에는 '+num(1)+'번, 지붕의 긴 평행사변형 자리에는 '+num(5)+'번을 놓습니다.',
    '큰 삼각형 두 개를 지붕과 집 아래에 하나씩 놓습니다. 빈 곳은 중간 삼각형 한 개와 작은 삼각형 두 개로 채웁니다.'],f,['',ink]]
 }
 if(j===3||j===4){
  const ps=squares[j===3?6:2],size=ps.length===5?8:4
  const fit=fitted(ps,300,82,140)
  f+=poly(j===3?[[230,82],[300,12],[370,82],[300,152]]:box(230,12,140))
  if(!L)f+=ref(fit[0][1],fit[0][0])
  ink=fit.map(([i,p])=>ref(p,i)).join('')
  return ['작은 삼각형의 넓이가 '+unit+'입니다. 칠교조각 '+ps.length+'개를 골라 '+(L===2?'오른쪽 정사각형을 만들고 넓이도 구하시오.':'넓이가 '+size*unit+'인 정사각형을 만드시오.'),
   ps.map(([i])=>num(i)).join(', ')+'번 (넓이 '+size*unit+')',
   [j===3?'두 큰 삼각형을 제외하고 나머지를 모두 씁니다. 정사각형 조각을 위쪽에 놓습니다.':'중간 삼각형을 대각선에 맞춥니다. 남은 반쪽은 작은 삼각형 두 개로 채웁니다.',
    '조각의 넓이를 더하면 '+ps.map(([i])=>areas[i]*unit).join('＋')+'＝'+size*unit+'입니다.'],f,['',ink]]
 }
 if(j===5){
  const k=r(0,1)?0:4,picked=sample(ids.filter(i=>i!==k),2+L*2)
  const ans=picked.map(i=>areas[i])
  f+=text(284,63,'기준  '+num(k)+'번')+text(284,103,picked.map(num).join(' · ')+'번',18)
  return [num(k)+'번의 넓이를 1로 할 때 '+picked.map(num).join(', ')+'번의 넓이는 차례로 몇 배입니까?',
    ans.join('배, ')+'배',['작은 삼각형 두 개를 붙이면 중간 삼각형, 정사각형 또는 평행사변형이 됩니다.','큰 삼각형은 작은 삼각형 네 개로 나뉩니다. 번호 순서대로 비교합니다.'],f,['',text(284,141,ans.join(' · '))]]
 }
 if(j===8){
  f=tangram.map((p,i)=>ref(move(p,30,34,24),i)).join('');const idx=sample([0,1,2,3,4,5,6],2+L),a=idx.map(i=>squares[i])
  const sums=a.map(ps=>ps.reduce((s,[i])=>s+areas[i],0)*unit)
  a.forEach((ps,i)=>{
   const x=214+(i%2)*131,y=a.length>2?39+87*Math.floor(i/2):80
   // Equal scale across all targets, including a 45-degree rotation of the diamond.
   const t=24,shape=ps
   const rot=idx[i]===2?shape:shape.map(([k,p])=>[k,p.map(([u,v])=>[(u-v)*Math.SQRT1_2,(u+v)*Math.SQRT1_2])])
   const side=Math.sqrt(sums[i]/unit)*t
   f+=fitted(rot,x,y,side).map(([k,p])=>poly(p,'white')).join('')
   ink+=fitted(rot,x,y,side).map(([k,p])=>piece(p,perm[k],false)).join('')+text(x+51,y+5,sums[i],13)
  })
  return ['작은 삼각형의 넓이는 '+unit+'입니다. 왼쪽 칠교조각으로 오른쪽 모양들을 각각 만들었습니다. 위에서부터 각 줄을 왼쪽부터 읽어 넓이를 구하시오.',
    sums.join(', '),['색깔별로 조각을 나누어 작은 삼각형 몇 개에 해당하는지 셉니다.',a.map((ps,i)=>ps.map(([k])=>areas[k]*unit).join('＋')+'＝'+sums[i]).join(', ')+'입니다.'],f,['',ink]]
 }
 if(j===12){
  const low=r(2,5-L),high=low+L+(L===2?r(0,1)*(5-low-L):0)
  const a=squares.filter(ps=>ps.length>=low&&ps.length<=high)
  a.forEach((ps,i)=>{ink+=fitted(ps,190+63*(i%4),40+82*Math.floor(i/4),55).map(([k,p])=>piece(p,perm[k],false)).join('')})
  return ['칠교조각 '+(low===high?low+'개':low+'개부터 '+high+'개까지')+'로 만들 수 있는 정사각형은 몇 가지입니까? 사용한 조각의 모양, 크기와 개수가 같으면 한 가지로 셉니다.',a.length+'가지',
  ['크기가 같은 삼각형끼리 바꾸어 놓은 경우는 한 번만 셉니다.',seq(high-low+1).map(i=>(i+low)+'개로 '+a.filter(ps=>ps.length===i+low).length+'가지').join(', ')+'입니다.'],f,['',ink]]
 }
 const omit=r(0,6),sizes=[2,4,8,16].map(x=>x*unit)
 f+=text(288,54,'가능한 정사각형의 넓이')+text(288,96,sizes.join(', '),20)
 return ['작은 삼각형의 넓이는 '+unit+'입니다. '+(L===2?'일곱 조각 중 아무 한 조각을 빼고':num(omit)+'번을 빼고')+' 남은 여섯 조각으로 정사각형을 만들 수 있습니까? 이유도 쓰시오.',
  '만들 수 없습니다.',['일곱 조각의 넓이 합은 '+total(ids)*unit+'입니다. '+(L===2?'한 조각의 넓이는 '+[1,2,4].map(x=>x*unit).join(', ')+' 중 하나입니다.':num(omit)+'번의 넓이는 '+areas[omit]*unit+'입니다.'),
   '남는 넓이 '+(L===2?[15,14,12].map(x=>x*unit).join(', '):(16-areas[omit])*unit)+(L===2?' 중 가능한 정사각형의 넓이와 같은 값이 없습니다.':'로는 제시된 넓이를 만들 수 없습니다.')],f,['',text(288,137,'전체 '+16*unit)]]
}
export function cover(j,L,r,sample){
 if(j===7)return pent(L,r,sample)
 if(j===2||j===6)return pattern(j,L,r)
 if(j===9||j===10)return divide(j,L,r)
 return tang(j,L,r,sample)
}
