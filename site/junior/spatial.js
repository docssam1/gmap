// Coordinates in the plan run back to front, and left to right.
const range=n=>Array.from({length:n},(_,i)=>i)
const total=a=>a.reduce((x,y)=>x+y,0)
const label=(x,y,s,size=15)=>`<text x="${x}" y="${y}" font-size="${size}">${s}</text>`
export function model(rows,paint=false,walls=false){
 const width=rows[0].length,depth=rows.length,h=Math.max(...rows.flat())
 const unit=Math.min(350/(width+.55*depth),147/(h+.42*depth))
 const point=(x,y,z)=>[210+(x-width/2+.55*(depth/2-y))*unit,82+(.42*(y-depth/2)-z+h/2)*unit]
 let s=''
 if(walls) s+='<polyline points="'+[point(0,0,h+.2),point(0,0,0),point(width+.3,0,0)].join(' ')+'"/><polyline points="'+[point(0,0,0),point(0,depth+.3,0)].join(' ')+'"/>'
 for(let y=0;y<depth;y++)for(let x=0;x<width;x++)for(let z=0;z<rows[y][x];z++){
  const dark=paint&&(x+y+z)%2===1
  function face(tone,...pts){s+='<polygon fill="'+(dark?'#36455b':tone)+'" stroke-width="1" points="'+pts.map(p=>point(...p)).join(' ')+'"/>'}
  if(z+1===rows[y][x])face('#fff',[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1])
  if(z>=(rows[y+1]?.[x]||0))face('#e8f1f6',[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1])
  if(z>=(rows[y][x+1]||0))face('#a9cedd',[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[x+1,y,z+1])
 }
 return s
}
function grid(a,cx,name){
 const w=a[0].length,h=a.length,t=124/Math.max(w,h),x=cx-t*w/2,y=128-t*h
 return a.map((row,r)=>row.map((v,c)=>`<rect x="${x+c*t}" y="${y+r*t}" width="${t}" height="${t}" fill="${v?'#c9e4f7':'white'}"/>`+(typeof v==='number'&&v?label(x+c*t+t/2,y+r*t+t/2+5,v):'')).join('')).join('')+label(cx,151,name)
}
export function spatial(j,L,rand,emit){
 const n=j===11?rand(2+L,4+L):3+L,h=rand(3,n+1+Number(j===11)),xs=range(n),ys=range(n)
 if([0,4,10,11,13].includes(j)){
  const rows=ys.map(y=>xs.map(x=>Math.max(1,h-Math.floor((x+y+rand(0,1))/2))))
  if(j===11||j===13)for(const row of rows)row.fill(h)
  if(j===11)while(rows.length<2+L+2&&rand(0,1))rows.push(Array(n).fill(h))
  if(j===13){const edge=rand(1,n-1);for(let y=rand(1,n-1);y<n;y++)rows[y].fill(h-1,edge)}
  const f=model(rows,j===11,j===0||j===10),count=total(rows.flat()),side=Math.max(n,h)
  if(j===4)return emit('가로와 세로가 각각 '+n+'칸인 그림에 쌓기나무를 더해 한 모서리에 '+side+'개씩인 정육면체를 만듭니다. 빈 곳 없이 채우려면 몇 개를 더 놓아야 합니까?',side**3-count+'개',['뒤쪽 줄부터 각 줄의 쌓기나무를 더하면 '+rows.map(total).join('+')+'='+count+'개입니다.','정육면체에 필요한 '+side**3+'개에서 빼면 '+(side**3-count)+'개입니다.'],f)
  if(j===11){
   const white=Math.ceil(count/2)
   return emit('같은 색끼리 면이 맞닿지 않게 흰색과 검은색 쌓기나무로 빈틈없이 직육면체를 만들었습니다. 흰색과 검은색은 차례로 몇 개입니까?',white+'개, '+(count-white)+'개',['두 층씩 묶으면 색이 서로 반대입니다. 한 층은 '+n*rows.length+'개이고 모두 '+h+'층입니다.',count%2?'한 층이 남고 그 층의 네 귀퉁이가 흰색이므로 흰색이 하나 많습니다.':'나란한 두 칸 또는 두 층씩 짝지으면 두 색이 각각 '+white+'개입니다.'],f)
  }
  if(j===13){
   const a=range(h).map(z=>[0,0])
   rows.forEach((row,y)=>row.forEach((v,x)=>range(v).forEach(z=>{
    const exposed=Number(!z)+Number(z===v-1)+[row[x-1],row[x+1],rows[y+1]?.[x],rows[y-1]?.[x]].filter(k=>(k||0)<=z).length
    if([2,3].includes(exposed))a[z][3-exposed]++
   })))
   const parts=[0,1].map(i=>a.map(r=>r[i]))
   return emit('가로와 세로가 각각 '+n+'칸인 직육면체 맨 위층에서 일부를 덜어 냈습니다. 바닥을 포함해 겉면을 모두 칠하면 정확히 세 면과 두 면이 칠해진 블록은 각각 몇 개입니까?',parts.map(total).join('개, ')+'개',['블록마다 위아래와 사방 중 다른 블록이 없는 쪽을 셉니다.',...parts.map((p,i)=>(3-i)+'면이 칠해진 수를 아래층부터 더하면 '+p.join('+')+'='+total(p)+'개입니다.')],f)
  }
  const hidden=rows.map((r,y)=>total(r.map((v,x)=>Math.min(v-1,r[x+1]||0,rows[y+1]?.[x]||0))))
  if(!total(hidden))return null
  return emit('두 벽에 붙여 쌓았습니다. 보이는 각 기둥은 바닥부터 빈틈없이 쌓았습니다. 위, 앞, 오른쪽 어디에서도 보이지 않는 쌓기나무는 몇 개입니까?',total(hidden)+'개',['각 기둥의 맨 위를 빼고 앞과 오른쪽 이웃이 모두 가리는 층까지만 셉니다.','뒤쪽 줄부터 더하면 '+hidden.join('+')+'='+total(hidden)+'개입니다.'],f)
 }
 const max=a=>Math.max(...a)
 const a=ys.map(y=>xs.map(x=>rand(1,h)))
 if(j===5){
  const front=xs.map(x=>max(a.map(row=>row[x]))),right=a.map(max).reverse()
  return emit('위에서 본 그림의 숫자는 그 칸에 쌓은 개수입니다. 그림 아래쪽이 앞입니다. 앞과 오른쪽에서 본 높이를 각각 왼쪽부터 쓰시오.','앞 '+front.join(', ')+' / 오른쪽 '+right.join(', '),['앞은 세로줄별 가장 큰 수를 읽습니다. '+front.join(', '),'오른쪽에서 볼 때 왼쪽이 앞이므로 아래 행부터 가장 큰 수를 읽습니다. '+right.join(', ')],grid(a,210,'앞'))
 }
 // One occupied anchor row and column. For extrema, share the two largest heights at their intersection.
 const col=rand(0,n-1),row=rand(0,n-1),cols=xs.map(x=>x===col?h:rand(1,h-1)),lines=ys.map(y=>y===row?h:rand(1,h-1))
 const plan=ys.map(y=>xs.map(x=>x===col||y===row||j!==1&&rand(0,1)===1))
 const upper=plan.map((r,y)=>r.map((v,x)=>v?Math.min(cols[x],lines[y]):0))
 let lower=plan.map(r=>r.map(Number))
 lower[row][col]=h
 const owners=new Map()
 function match(x,visited){
  for(const y of ys){
   if(cols[x]!==lines[y]||!plan[y][x]||visited.has(y))continue
   visited.add(y)
   if(!owners.has(y)||match(owners.get(y),visited)){
    owners.set(y,x)
    return true
   }
  }
  return false
 }
 for(const x of xs)if(x!==col&&cols[x]>1&&!match(x,new Set()))lower[row][x]=cols[x]
 for(const [y,x] of owners)lower[y][x]=cols[x]
 for(const y of ys)if(max(lower[y])<lines[y])lower[y][col]=lines[y]
 const lo=total(lower.flat()),hi=total(upper.flat()),side=Math.max(n,h)
 if(j!==1&&lo===hi)return null
 const elevation=arr=>range(h).map(r=>arr.map(t=>h-r<=t))
 const f=grid(plan,68,'위')+grid(elevation(cols),210,'앞')+grid(elevation(lines.slice().reverse()),352,'오른쪽')
 const p='위에서 본 그림의 아래쪽이 앞입니다. '
 if(j===1)return emit(p+'세 그림대로 쌓은 나무는 모두 몇 개입니까?',lo+'개',['가장 높은 두 줄이 만나는 칸은 '+h+'개입니다. 나머지 칸은 한 방향에서 한 기둥만 보입니다.',lower.map(total).join('+')+'='+lo+'개입니다.'],f)
 const steps=['색칠한 칸에 하나씩 놓고 같은 높이를 앞과 옆에서 함께 볼 수 있으면 한 기둥으로 맞춥니다.','최소 배치의 예를 위에서 본 그림의 윗줄부터 쓰면 '+lower.map(r=>r.join(' ')).join(' / ')+'입니다. 합은 '+lo+'개입니다.']
 if(j===7)return emit(p+'어떤 배치에서도 가장 작은 정육면체를 완성할 수 있도록 몇 개를 더 준비해야 합니까?',side**3-lo+'개',[...steps,'가장 적게 쌓은 경우를 기준으로 '+side**3+'−'+lo+'='+(side**3-lo)+'개입니다.'],f)
 if(j===9)return emit(p+'쌓기나무가 적어도 몇 개 필요합니까?',lo+'개',steps,f)
 return emit(p+'쌓기나무 개수의 '+(j===2?'최댓값과 최솟값':'최솟값과 최댓값')+'을 차례로 구하시오.',(j===2?[hi,lo]:[lo,hi]).join('개, ')+'개',[...steps,'각 칸에서 앞과 옆 높이 중 작은 수까지 쌓으면 최대 '+upper.map(total).join('+')+'='+hi+'개입니다.'],f)
}
