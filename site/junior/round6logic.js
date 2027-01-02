import {seq,txt,line,poly,rect,at} from './sketch.js'
import {ring} from './round6geo.js'
const many=(n,f)=>seq(n).map(f).join('')
const clock=d=>d>0?'시계 방향':'시계 반대 방향'
const navy='#214460'
function symbols(j,L,r,orig){
 const a=orig?0:r(0,j===9?7:4),dir=orig||r(0,1)?1:-1,gap=orig?(j===9?3:2):r(2,4)
 const pane=(i,s)=>at(35+70*i,71,s)
 if(j===9){
  const labels=['왼쪽 위','위 가운데','오른쪽 위','오른쪽 가운데','오른쪽 아래','아래 가운데','왼쪽 아래','왼쪽 가운데']
  const stride=L===2?2:1
  const start=i=>(a+dir*(L?i*(i+1)/2:i)*stride+40)%8
  const row=i=>seq(8).map(t=>((dir*(t-start(i))+8)%8<=i)!==Boolean(L&&i%2))
  const show=i=>pane(i,[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1]].map(([x,y],k)=>ring((x-1)*19,(y-1)*19,7,row(i)[k]?navy:'white')).join(''))
  const f=many(6,i=>i===gap?pane(i,rect(-30,-30,60,60)+txt(0,6,'?')):show(i))
  return ['규칙을 찾아 빈칸에 들어갈 모양을 그리고 알맞게 색칠하시오.',labels.filter((_,k)=>row(gap)[k]).join(', ')+'에 색칠',
    [(L?'짝수 번째의 흰색과 검은색을 바꾸어 보면 ':'')+'이어지는 검은 점은 하나씩 늘어납니다.',`시작점은 ${labels[a]}에서 ${clock(dir)}으로 ${L?stride+'칸, '+stride*2+'칸, '+stride*3+'칸, … 순서로':'한 칸씩'} 이동합니다. ${gap+1}번째는 ${labels[start(gap)]}에서 ${gap+1}칸입니다.`+(L&&gap%2?' 짝수 번째이므로 그 자리는 흰색으로 남깁니다.':'')],f,
    [many(6,i=>pane(i,txt(0,55,(i+1)+'개'))),pane(gap,rect(-28,-28,56,56,'white'))+show(gap)]]
 }
 const p=[[0,-29],[28,-9],[17,24],[-17,24],[-28,-9]],names=['맨 위','오른쪽 위','오른쪽 아래','왼쪽 아래','왼쪽 위']
 const b=orig?3:r(0,4),speed=L===2?2:1
 const end=i=>(b-dir*i*speed+15)%5,dot=i=>(a+dir*(L?i*(i+1)/2:i)+20)%5
 const ray=i=>line(0,0,...p[end(i)]),point=i=>ring(...p[dot(i)],4,'white')
 return ['규칙을 찾아 물음표에 들어갈 모양을 그리고 그 이유를 쓰시오.',`선은 ${names[end(gap)]}, ○는 ${names[dot(gap)]}`,
  [`선은 ${clock(-dir)}으로 꼭짓점을 ${speed}칸씩 옮겨 갑니다.`,`○는 ${clock(dir)}으로 ${L?'한 칸, 두 칸, 세 칸처럼 한 칸씩 더 멀리':'한 칸씩'} 갑니다. 앞 그림에서 ${L?gap:1}칸 옮깁니다.`],
  many(6,i=>pane(i,poly(p)+(i===gap?txt(0,6,'?'):ray(i)+point(i)))),
  [pane(gap,'<g stroke="none">'+rect(-8,-10,16,20,'white')+'</g>'+ray(gap))+txt(210,129,'선  '+clock(-dir)+' '+speed+'칸'),pane(gap,point(gap))+txt(210,153,'○  '+clock(dir)+(L?' 1, 2, 3, …칸':' 1칸'))]]
}
function sequence(L,r,sample,orig){
 const start=orig?1:r(0,9),d=orig?6:sample(L===2?[3,7,9]:[2,4,6,8],1)[0],n=L===2?10:5
 const v=seq(n).map(i=>(start+i*d)%10),s=v.join(', '),a=[s+' 반복',`${10-d} 미만이면 ＋${d}, 아니면 −${10-d}`,`${d}을 더한 수의 일의 자리`].slice(0,L?3:2)
 return [`다음 수의 배열에서 규칙을 ${a.length}가지 찾아 쓰시오.`,a.join(' / '),
  [`${n}개씩 끊으면 같은 순서가 반복됩니다.`,`이웃한 두 수를 비교하면 ${d}만큼 늘거나 ${10-d}만큼 줄어듭니다.`,...(L?[`${d}을 더해 10 이상이면 10을 빼므로 일의 자리만 남기는 것과 같습니다.`]:[])],
  many(2,i=>txt(210,48+66*i,s+(i?', …':','),20)),[rect(25,20,370,42),txt(210,150,start+' ＋ '+d+' → '+v[1],18)]]
}
function stones(L,r,orig){
 const m=orig?3:r(2+L,3+2*L),black=n=>1+8*n*(n+1),z=orig?90:r(black(m-1),black(m)-1)
 const f=many(4,i=>at(39+i*102,76,many(2*i+1,x=>many(2*i+1,y=>ring((x-i)*13,(y-i)*13,5,Math.max(Math.abs(x-i),Math.abs(y-i))%2?'white':navy)))+txt(0,72,i+1+'번째')))
 return [`그림의 규칙에 따라 바둑돌을 놓을 때 검은 돌이 처음으로 ${z}개를 넘는 것은 몇 번째 모양입니까?`,2*m+1+'번째',
  ['흰 돌과 검은 돌이 한 겹씩 번갈아 늘어납니다. 세 번째에 늘어난 검은 돌은 5×5−3×3＝16(개)입니다.',`다음 검은 테두리는 9×9−7×7＝32(개)입니다. 늘어나는 수가 16개씩 커집니다.`,`홀수 번째 검은 돌 수는 ${seq(m+1).map(black).join(' → ')}입니다. ${2*m}번째도 ${black(m-1)}개이므로 ${2*m+1}번째에 처음 넘습니다.`],f,
  [rect(210,43,66,66),many(4,i=>txt(39+i*102,19,i<2?'1개':'17개'))]]
}
function match(L,r,sample,orig){
 const n=L+4,names=orig?['기수','동욱','영수','현석','승윤']:sample(['정우','수현','윤서','하준','민준','시우','채원','지우','서준','윤아'],n)
 // In the unprocessed group the next player has either every opponent
 // or none. Alternate the two cases, varying the last few rounds.
 const active=seq(n-1).map(i=>orig?i%2===0:i===0||i===2&&n>4||i>=n-2&&r(0,1)===1)
 if(n===6&&r(0,1))active[3]=true
 const before=i=>active.slice(0,i).filter(Boolean).length
 const wins=seq(n).map(i=>before(i)+(active[i]?n-1-i:0))
 const order=orig?[0,2,3,1]:sample(seq(n-1),n-1)
 const slots=order.concat(n-1)
 const x=i=>210+60*(slots.indexOf(i)-(n-1)/2),ink=[],steps=[]
 for(let i=0;i<n-1;i++){
  if(!active[i]){
   steps[steps.length-1]+=' '+names[i]+' 학생은 이미 '+wins[i]+'번을 채웠습니다.'
   continue
  }
  const ids=seq(n-i-1).map(k=>i+k+1)
  ink.push(ids.map(k=>line(x(i),44,x(k),111)).join('')+txt(x(i),23,names[i],14)+ring(x(i),44,4,navy))
  steps.push(names[i]+' 학생은 '+(i?wins[i]+'−'+before(i)+'＝'+ids.length+'번이 남아 나머지':wins[i]+'번이므로 다른')+' 사람 모두와 경기했습니다.')
 }
 const a=wins[n-1]
 return [`${n}명이 탁구 경기를 합니다. 각자 다른 사람과 한 번씩 만나기로 했습니다. 지금까지 경기한 횟수가 다음과 같을 때 ${names.at(-1)} 학생의 경기 횟수를 구하시오.`,a+'번',
  [...steps,`${names.at(-1)} 학생의 상대는 ${names.filter((_,i)=>active[i]).join(', ')}입니다. 따라서 ${a}번입니다.`],
  many(n,i=>txt(x(i),135,names[i],15)+txt(x(i),157,i===n-1?'?':wins[i]+'번',15))+txt(210,75,'지금까지 경기한 횟수',17),
  ink.map((s,i)=>(i?'':'<g stroke="none">'+rect(0,52,420,31,'white')+'</g>')+s).concat(rect(x(n-1)-22,116,44,51)+'<g stroke="none">'+rect(x(n-1)-16,140,32,23,'white')+'</g>'+txt(x(n-1),157,a+'번',15))]
}
function honey(L,r,orig){
 const h=orig?4:r([2,3,3][L],[3,5,5][L]),flip=orig?0:r(0,1),w=orig?7:2*(h-1+(L===2?1:0))+1
 const scale=Math.min(147/(2*h),330/((3*w+1)/Math.sqrt(3))),t=scale/Math.sqrt(3),place=([x,y])=>[210+(x-(3*w+1)/2)*t,82+(y-h)*scale*(flip?-1:1)]
 const edges=new Map(),links=new Map()
 for(let i=0;i<w;i++)for(let j=0;j<h-i%2;j++){
  const p=[[0,1],[1,0],[3,0],[4,1],[3,2],[1,2]].map(([x,y])=>[3*i+x,2*j+i%2+y])
  p.forEach((a,k)=>{
   const b=p[(k+1)%6]
   edges.set([String(a),String(b)].sort().join(';'),[a,b])
   for(const [u,v] of [[a,b],[b,a]]){
    if(!links.has(String(u)))links.set(String(u),new Set())
    links.get(String(u)).add(String(v))
   }
  })
 }
 const A='0,1',B=[3*w+1,2*h-1].join(','),xy=k=>place(k.split(',').map(Number))
 function bfs(s){
  const q=[s],d={[s]:0},n={[s]:1}
  for(const a of q)for(const b of links.get(a)){
   if(!(b in d)){d[b]=d[a]+1;n[b]=0;q.push(b)}
   if(d[b]===d[a]+1)n[b]+=n[a]
  }
  return {d,n}
 }
 const {d,n}=bfs(A),z=bfs(B).d
 let path='',marks=''
 for(const [a,b] of edges.values()){
  if(Math.min(d[a]+z[b],d[b]+z[a])+1===d[B])path+=line(...place(a),...place(b))
 }
 const add=[]
 for(const k in d)if(d[k]+z[k]===d[B]&&[...links.get(k)].filter(a=>d[a]<d[k]).length>1){
  const [x,y]=xy(k);marks+=ring(x,y,7,'white')+txt(x,y+4,n[k],12);add.push(n[k])
 }
 return ['그림의 선을 따라 A에서 B까지 가는 가장 짧은 길은 모두 몇 가지입니까?',n[B]+'가지',
  [`A에서 선분 하나를 지날 때마다 1씩 세면 B까지 최소 ${d[B]}개를 지납니다. 가장 짧은 길에 쓰이는 선만 표시합니다.`,`A에 1을 적고, 길이 합쳐지는 점마다 한 단계 앞에서 온 길 수를 더합니다. 합쳐지는 곳의 수는 ${add.join(' → ')}입니다.`],
  [...edges.values()].map(([a,b])=>line(...place(a),...place(b))).join('')+txt(xy(A)[0]-14,xy(A)[1]+5,'A')+txt(xy(B)[0]+15,xy(B)[1]+5,'B'),[path,marks]]
}
function streets(L,r,orig){
 const n=orig?5:2*r(1+L,2+L)+1,m=orig?n:2*r(1+L,2+L)+1,u=orig?5:r(2,12+L*5)
 const t=151/(Math.max(m,n)+2),X=210-n*t/2,Y=82-m*t/2,place=s=>at(X,Y,s)
 const grid=many(n+1,i=>line(i*t,0,i*t,m*t))+many(m+1,i=>line(0,i*t,n*t,i*t))
 const bumps=(a,b,k)=>many((a-1)/2,i=>[0,b].map(y=>{
  const point=(x,z)=>k?[z*t,x*t]:[x*t,z*t],x=i*2+1,h=y+(y?1:-1)
  return line(...point(x,y),...point(x,h))+line(...point(x,h),...point(x+1,h))+line(...point(x+1,h),...point(x+1,y))
 }).join(''))
 const add=bumps(n,m,false)+bumps(m,n,true),extra=n+m-2,long=n*(m+1)+m*(n+1)+3*extra,short=2*(n+m)
 return [`한 칸의 길이는 ${u}m입니다. 같은 길을 두 번 지나지 않고 A에서 B를 거쳐 다시 A로 돌아올 때 가장 긴 길과 가장 짧은 길의 거리 차는 몇 m입니까?`,(long-short)*u+'m',
  [`모든 점에 이어진 길이 짝수 개이므로 모든 길을 한 번씩 지날 수 있습니다. 직사각형 안에 ${n}×${m+1}＋${m}×${n+1}칸, 바깥에 ${extra}×3칸으로 모두 ${long}칸입니다.`,`직사각형 테두리를 따라가면 가장 짧은 왕복은 (${n}＋${m})×2＝${short}칸입니다.`,`거리 차는 (${long}−${short})×${u}＝${(long-short)*u}(m)입니다.`],
  place(grid+add+txt(-12,-2,'A')+txt(n*t+12,m*t+9,'B')),[place(add)+txt(73,73,'바깥 '+extra+'곳'),place(rect(0,0,n*t,m*t))+txt(350,97,'왕복 '+short+'칸')]]
}
export function patterns(c,j,L,r,sample,orig){
 if(c===22)return symbols(j,L,r,orig)
 if(c===23)return sequence(L,r,sample,orig)
 if(c===24)return stones(L,r,orig)
 if(c===26)return match(L,r,sample,orig)
 return j===8?honey(L,r,orig):streets(L,r,orig)
}
