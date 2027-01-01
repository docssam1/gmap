const range=n=>Array.from({length:n},(_,i)=>i)
const choose=(a,r)=>a[r(0,a.length-1)]
const masks=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
const seg=[[0,0,1,0],[1,0,1,1],[1,1,1,2],[0,2,1,2],[0,1,0,2],[0,0,0,1],[0,1,1,1]]
const minus=(a,b)=>[...a].filter(x=>!b.includes(x))
const moves=(x,y)=>[minus(masks[x],masks[y]).length,minus(masks[y],masks[x]).length]
const dot=(x,y,u,v,color='#985a32',w=3.6)=>{
 const dx=(u-x)*.085,dy=(v-y)*.085
 return '<path d="M'+(x+dx)+' '+(y+dy)+'L'+(u-dx)+' '+(v-dy)+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/><circle cx="'+(u-dx)+'" cy="'+(v-dy)+'" r="'+w*.68+'" fill="'+(color==='#985a32'?'#b73e2d':color)+'" stroke="none"/>'
}
const label=(x,y,v)=>'<text x="'+x+'" y="'+y+'" font-size="16">'+v+'</text>'
function digits(str,x,y,s,after=''){
 let paper='',ink=''
 for(const [i,q]of [...str].entries()){
  const u=x+(i-(str.length-1)/2)*s*1.65-s/2
  if(q==='=')paper+=dot(u,y-s*.25,u+s,y-s*.25)+dot(u,y+s*.25,u+s,y+s*.25)
  else if(q==='+'||q==='−')paper+=dot(u,y,u+s,y)+(q==='+'?dot(u+s/2,y-s/2,u+s/2,y+s/2):'')
  else for(const [k,[a,b,c,d]]of seg.entries()){
   const z='abcdefg'[k],on=masks[q].includes(z)
   const line=(color,w)=>dot(u+a*s,y+(b-1)*s,u+c*s,y+(d-1)*s,color,w)
   if(on)paper+=line()
   if(after&&on!==masks[after[i]].includes(z))ink+=on?cross(u+(a+c)*s/2,y+((b+d)/2-1)*s):line('#087997')
  }
 }
 return [paper,ink]
}
const cross=(x,y)=>'<path stroke="#d22c26" stroke-width="2.5" d="M'+(x-5)+' '+(y-5)+'l10 10m0 -10l-10 10"/>'
function numeral(j,L,r,sample){
 if(j===0){
  const xs=sample([0,1,3,5,6,9],L+1)
  const sol=xs.map(x=>range(10).filter(y=>moves(x,y).join()==='0,1'))
  let f='',ink=''
  xs.forEach((x,i)=>{
   const u=210+133*(i-L/2),[b,o]=digits(String(x),u,79,36,String(sol[i][0]))
   f+=b;ink+=o+label(u,150,sol[i].join(' 또는 '))
  })
  return ['각 숫자에 성냥개비 한 개씩을 더해 만들 수 있는 한 자리 숫자를 모두 쓰시오.',sol.map(a=>a.join(' 또는 ')).join(' / '),
   ['원래 있는 성냥은 그대로 두고 빈 가로칸이나 세로칸만 채웁니다.',xs.map((x,i)=>x+' → '+sol[i].join(' 또는 ')).join(', ')+'. 그림에는 첫 번째 방법을 표시했습니다.'],f,[ink]]
 }
 if(j===10){
  for(let k=0;k<300;k++){
   // top, left midpoint, right midpoint, bottom left, bottom midpoint, bottom right
   const [t,a,b]=sample(range(9).map(x=>x+1),3),v=r(1+L,5+2*L),sum=t+a+v
   const sol=[t,a,b,v,sum-v-(sum-t-b),sum-t-b]
   if(sol.some(x=>x<1||x>9))continue
   const i=choose([[0,3,5],range(6),[1,2,4]][L],r)
   const opts=range(10).filter(x=>moves(x,sol[i]).join()==='1,1')
   if(!opts.length)continue
   const xs=sol.slice();xs[i]=choose(opts,r)
   const sides=q=>[q[0]+q[1]+q[3],q[0]+q[2]+q[5],q[3]+q[4]+q[5]]
   let f='<path d="M210 20L90 144H330Z" stroke="#97b3be"/>',ink=''
   xs.forEach((x,h)=>{
    const u=[210,150,270,90,210,330][h],y=[20,82,82,144,144,144][h]
    const [b,o]=digits(String(x),u,y,16,String(sol[h]))
    f+='<circle cx="'+u+'" cy="'+y+'" r="23" fill="white" stroke="#aac0bc"/>'+b;ink+=o
   })
   return ['한 숫자 안에서 성냥개비 한 개를 옮겨 세 변에 있는 수의 합을 같게 하는 방법을 하나 쓰시오.'+(L===0?' 꼭짓점의 숫자만 바꿀 수 있습니다.':''),
    ['꼭대기','왼쪽 가운데','오른쪽 가운데','왼쪽 아래','아래 가운데','오른쪽 아래'][i]+' '+xs[i]+' → '+sol[i]+' (각 변의 합 '+sum+')',
    ['왼쪽, 오른쪽, 아래쪽의 합은 차례로 '+sides(xs).join(', ')+'입니다.',(i===0||i>2&&i!==4?'꼭짓점을 바꾸면 두 변의 합이 함께 변합니다.':'변의 가운데 수는 그 변의 합만 바꿉니다.')+' '+xs[i]+'에서 × 표시를 파란 곳으로 옮기면 세 합이 모두 '+sum+'입니다.'],f,['',ink]]
  }
  return null
 }
 if(j===12){
  const x=r(2,3+L),y=r(1,Math.min(x,2+L)),z=y+1+r(0,L),d=x-y+z
  const nums=[x,y,z,d]
  let f='',ink=''
  nums.forEach((n,i)=>{
   const u=48+107*i
   range(n).forEach(a=>f+=dot(u+(a-(n-1)/2)*11,65,u+(a-(n-1)/2)*11,99))
   if(i===3)return
   const U=u+53.5
   f+=dot(U-17,82,U+17,82)
   if(i===0)f+=dot(U,65,U,99)
   if(i===2)f+=dot(U-17,95,U+17,95)
  })
  ink=cross(101.5,72)+dot(208.5,65,208.5,99,'#087997')
  if(L>0)ink+=cross(262+(z-1)*5.5,82)+dot(48+(x+1)*5.5,65,48+(x+1)*5.5,99,'#087997')
  const a=x+'−'+y+'＋'+z+'＝'+d,b=(x+1)+'−'+y+'＋'+(z-1)+'＝'+d
  return ['세로 성냥의 개수가 수입니다. 등호를 그대로 두고 '+['한 개를','두 개를','한 개와 두 개를 각각'][L]+' 옮겨 바른 식을 만드시오.',[a,b,a+' / '+b][L],
   ['＋의 세로 성냥을 −에 옮기면 '+a+'입니다.',L?'세 번째 묶음에서 첫 번째로 한 개를 더 옮겨도 더하는 두 수의 합은 같습니다. '+b+'입니다.':'왼쪽에서 '+y+'개를 빼고 '+z+'개를 더하면 오른쪽과 같은 '+d+'개입니다.'],f,[ink]]
 }
 const flip=q=>[...q].reverse().map(c=>c==='9'?'6':c==='6'?'9':c).join('')
 const valid=q=>q.split('=').map(s=>s.replaceAll('−','+-').split('+').reduce((a,x)=>a+Number(x),0)).reduce((x,y)=>x===y)
 const rows=[]
 for(let k=0;k<500&&rows.length<(L?2:1);k++){
  const nums=[0,2,5,6,8,9],x=choose(nums.slice(1),r),y=choose(nums.slice(1),r),z=L===2?choose(nums.slice(1),r):0
  const op=r(0,1)?'＋':'−',v=x+(op==='＋'?y:-y)+z
  if(!nums.includes(v)||x<y&&op==='−')continue
  const s=(x+op+y+(z?'＋'+z:'')+'='+v).replaceAll('＋','+')
  if(!valid(flip(s))&&!rows.includes(s))rows.push(s)
 }
 if(rows.length!==(L?2:1))return null
 return ['종이 위의 성냥개비를 하나도 움직이지 않고 '+(L?'두 식을 모두':'식을')+' 바르게 읽는 방법과 바른 식을 쓰시오.',
  '종이를 반 바퀴 돌립니다. '+rows.slice().reverse().join(' / '),['종이를 180° 돌리면 기호를 오른쪽 끝부터 읽게 됩니다.','6과 9는 서로 바뀌고 0, 2, 5, 8은 그대로입니다. 돌린 뒤 양쪽의 값을 비교합니다.'],
  rows.map((s,i)=>digits(flip(s),210,L?43+80*i:80,29)[0]).join(''),['',label(395,87,'↻')]]
}

// Integer lattice: (2,0), (1,1) in triangular mode and unit steps otherwise.
const key=(a,b)=>[a,b].sort().join(';')
const ends=e=>e.split(';').map(p=>p.split(',').map(Number))
function polygon(points){
 return points.map((a,i)=>key(a,points[(i+1)%points.length]))
}
function square(x,y,w){
 return range(w).flatMap(i=>[key([x+i,y],[x+i+1,y]),key([x+i,y+w],[x+i+1,y+w]),
  key([x,y+i],[x,y+i+1]),key([x+w,y+i],[x+w,y+i+1])])
}
const unique=a=>[...new Set(a)]
function squareCount(edges,n){
 const counts=range(n).map(k=>range(n-k).flatMap(x=>range(n-k).map(y=>square(x,y,k+1))).filter(s=>s.every(e=>edges.includes(e))).length)
 return [counts.reduce((a,b)=>a+b),counts.map((x,i)=>x?'한 변 '+(i+1)+'개짜리 '+x+'개':'').filter(Boolean).join(', ')]
}
function figure(start,end,tri){
 const all=unique(start.concat(end)),pts=all.flatMap(ends)
 const bounds=[0,1].map(i=>[Math.min(...pts.map(p=>p[i])),Math.max(...pts.map(p=>p[i]))])
 const [dx,dy]=tri?[1,Math.sqrt(3)]:[1,1]
 const scale=Math.min(378/(dx*(bounds[0][1]-bounds[0][0])),140/(dy*(bounds[1][1]-bounds[1][0])))
 const xy=([x,y])=>[210+dx*scale*(x-(bounds[0][0]+bounds[0][1])/2),82+dy*scale*(y-(bounds[1][0]+bounds[1][1])/2)]
 let f='',del='',put=''
 for(const e of all){
  const [a,b]=ends(e).map(xy),on=start.includes(e)
  const g='<g data-stick="'+e+'">'
  if(on)f+=g+dot(...a,...b)+'</g>'
  if(!end.includes(e))del+=g+cross((a[0]+b[0])/2,(a[1]+b[1])/2)+'</g>'
  if(!on)put+=g+dot(...a,...b,'#097c99')+'</g>'
 }
 return [f,[del,put]]
}
export function sticks(j,L,r,sample){
 if([0,10,12,15].includes(j))return numeral(j,L,r,sample)
 const tri=[2,6,11,13].includes(j)
 let start,end,goal,why,kind
 if(j===2||j===3){
  const n=r(3+L*2,6+L*2),w=r(2+L,3+L),h=r(2,3+L)
  const faces=tri?range(n).map(i=>polygon([[i,i%2],[i+1,1-i%2],[i+2,i%2]])):
   range(w).flatMap(x=>range(h).map(y=>square(x,y,1)))
  end=unique(faces.flat())
  const count=tri?n:squareCount(end,Math.max(w,h))[0]
  start=unique(faces.slice(0,Math.max(1,faces.length-r(1+L,2+2*L))).flat())
  kind='더하여';goal=(tri?'정삼각형 ':'정사각형 ')+count+'개'
  why=tri?'삼각형을 위아래로 번갈아 붙입니다. 첫 삼각형에 3개, 나머지에는 각각 2개가 필요하므로 3＋2×'+(n-1)+'＝'+end.length+'개입니다.':
   '가로 '+w+'칸, 세로 '+h+'칸으로 완성합니다. '+squareCount(end,Math.max(w,h))[1]+'입니다.'
 }else if(j===6){
  // Remove the private sides of unit triangles along a zigzag strip.
  const n=r(5+2*L,7+2*L),t=r(1+L,2+L)
  const faces=range(n).map(i=>polygon([[i,i%2],[i+1,1-i%2],[i+2,i%2]]))
  start=unique(faces.flat());end=unique(faces.slice(t).flat())
  kind='빼서';goal='정삼각형 '+(n-t)+'개'
  why='왼쪽 끝부터 공통변을 남기고 두 변씩 '+t+'번 빼냅니다. 한 줄이므로 큰 삼각형은 없고 '+n+'−'+t+'＝'+(n-t)+'개가 남습니다.'
 }else if(j===9){
  const n=r(3+L,5+L),m=r(3+L,n)
  start=unique(range(n).flatMap(x=>range(m).map(y=>square(x,y,1))).flat())
  const removed=sample([[0,0],[n,0],[n,m],[0,m]],r(1+L,2+L))
  end=start.filter(e=>!ends(e).some(p=>removed.some(q=>String(q)===String(p))))
  const [count,explain]=squareCount(end,n)
  kind='빼서';goal='정사각형 '+count+'개'
  why='×로 표시한 모서리마다 성냥 두 개를 뺍니다. 남은 정사각형을 크기별로 세면 '+explain+'입니다.'
 }else if(j===14){
  const n=r(2+L,5+L),d=r(1,Math.min(n-1,L+1))
  start=square(0,0,n+d).concat(square(d,d,n-d))
  end=square(0,0,n).concat(square(d,d,n))
  kind='옮겨';goal='크기가 같은 정사각형 2개'
  why='한 변에 '+start.length+'÷8＝'+n+'개가 필요합니다. 바깥 정사각형의 마주 보는 두 귀에서 각각 '+2*d+'개씩 빼서 안쪽 정사각형의 변을 연장합니다.'
 }else if(j===8){
  const n=r(3+L,4+L),offset=r(0,1)
  end=range(n).flatMap(x=>square(x,(x+offset)%2,1))
  const take=sample(range(n),2+L)
  const pulled=take.map(x=>square(x,(x+offset)%2,1)[r(0,3)])
  const extra=sample(unique(range(n).flatMap(x=>square(x,1-(x+offset)%2,1))).filter(e=>!end.includes(e)),pulled.length)
  start=end.filter(e=>!pulled.includes(e)).concat(extra)
  kind='옮겨';goal='크기가 같은 정사각형 '+n+'개'
  why='성냥 '+4*n+'개를 네 개씩 묶으면 '+n+'묶음입니다. 위아래로 번갈아 놓고 정사각형끼리 꼭짓점에서만 만나게 합니다.'
 }else{
  const rim=[[2,0],[1,1],[-1,1],[-2,0],[-1,-1],[1,-1]],border=polygon(rim)
  const radii=rim.map(p=>key([0,0],p))
  const flaps=rim.map(([x,y],i)=>{
   const q=rim[(i+1)%6],t=[x+q[0],y+q[1]]
   return [key([x,y],t),key(q,t)]
  })
  if(j===11){
   const n=r(1+L,3+L),keep=sample(range(6),n)
   start=[...border,...radii]
   end=unique(keep.flatMap(i=>[radii[i],radii[(i+1)%6],border[i]]))

   kind='빼서';goal='정삼각형 '+n+'개'
   why='중심에 모인 작은 정삼각형 중 '+n+'개를 남깁니다. 나머지에서 남길 삼각형과 함께 쓰지 않는 변만 빼냅니다.'
  }else{
   end=[...flaps.flat(),...radii]
   const remove=sample(range(6),r(1+2*L,2+2*L))
   start=[...flaps.flat(),...radii.map((e,i)=>remove.includes(i)?border[i]:e)]
   kind='옮겨';goal='크기가 같은 마름모 6개'
   why='바깥쪽으로 튀어나온 두 변을 한 쌍씩 찾습니다. 각 쌍의 양 끝을 중심과 이으면 네 변이 모두 같은 마름모가 됩니다.'
  }
 }
 const take=minus(start,end).length,add=minus(end,start).length
 const [f,o]=figure(start,end,tri)
 return ['그림에서 성냥개비 '+(take||add)+'개를 '+kind+' '+goal+'를 만드시오. '+(j===14?'두 정사각형은 교차해도 됩니다. 겹친 부분은 세지 않습니다.':'모든 성냥을 도형의 변으로 쓰시오.'+(j===3||j===9?' 큰 정사각형도 셉니다.':'')),
  goal+' (그림 참조)',[why,(take?'× 표시 '+take+'개를 뺍니다. ':'')+(add?'파란색 위치에 '+add+'개를 놓습니다. ':'')+'모두 '+end.length+'개를 씁니다.'],f,o]
}
