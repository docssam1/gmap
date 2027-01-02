// Each new flip starts only at a known event. The two longest possible
// totals with k flips give a short lower-bound proof without guesswork.
import {txt,line,rect,seq} from './sketch.js'
function clocks(j,L,r){
 const a=r(1,3+L*2),m=a+r(1,6),b=j===12?2*a+r(2,7):a+m+r(1,6)
 const k=L+r(1,2),sum=j===6,n=sum?k+2:k+1,total=sum?k*b+m+a:k*b-a
 const sizes=j===12?[a,b]:[a,m,b],span=344/(sum?total:k*b)
 const rows=sum?[[0,a],[a,m],...seq(k).map(i=>[a+m+b*i,b])]:[[0,a],...seq(k).map(i=>[b*i,b])]
 const f=sizes.map((x,i)=>{
  const cx=210+(i-(sizes.length-1)/2)*110
  return '<g transform="translate('+cx+' 6)"><path d="M-17 0H17Q17 15 2 21Q17 28 17 42H-17Q-17 28 -2 21Q-17 15 -17 0" fill="#edf9ff"/><path d="M-13 7H13L0 21Z M-12 39H12L0 34Z" fill="#ebad44" stroke="none"/>'+txt(0,61,x+'분')+'</g>'
 }).join('')
 const ink=rows.map(([start,d],i)=>{
  const x=38+start*span,y=!sum&&!i?79:108
  return rect(x,y,d*span,19,'#d8f1f4')+txt(x+d*span/2,y+14,d,12)
 })
 const start=sum?0:a
 return [sizes.map(x=>x+'분').join(', ')+'짜리 모래시계가 하나씩 있습니다. '+total+'분을 재는 방법과 최소 뒤집기 횟수를 구하시오. 처음 뒤집기도 셉니다. 처음 또는 어느 시계가 끝날 때만 뒤집거나 측정을 시작·종료합니다. 흐르는 시계는 뒤집지 않습니다.',
 n+'번',[
 sum?a+'분, '+m+'분, '+b+'분짜리 순으로 이어서 재요.':a+'분과 '+b+'분을 함께 시작해요. '+a+'분이 끝나면 그때부터 '+(b-a)+'분을 재요.',
 (sum?b+'분짜리를 모두 '+k+'번 써요. '+a+'＋'+m:(k>1?'이어서 '+b+'분짜리를 '+(k-1)+'번 더 써요. ':'두 시계가 끝나는 시각의 차이는 ' )+'('+b+'−'+a+')')+(k>1||sum?'＋'+b+'×'+(sum?k:k-1):'')+'＝'+total+'분이에요.',
 (n-1)+'번 이하로 짧은 시계를 한 번이라도 쓰면 길어야 '+b+'×'+(n-2)+'＋'+sizes.at(-2)+'＝'+(b*(n-2)+sizes.at(-2))+'분이에요. '+b+'분짜리만 쓰면 '+b+'의 배수만 잴 수 있어요.'
 ],f,[ink[0]+ink[1],ink.slice(2).join('')+line(38+start*span,136,382,136)+txt(210+start*span/2,155,total+'분')]]
}
function oven(L,r,sample){
 const b=r(2,6+L),f=L===0?2*b:2*b+(L===1?-1:1),t=Math.max(2*f+b,f+3*b)
 const ids=sample([1,2,3,4,5],5),scale=340/t
 // The third shelf takes the first two backs while the other fronts finish.
 const plan=[[[0,1],[3,1],[3,0]],[[1,1],[4,1],[4,0]],[[2,1],[0,0],[1,0],[2,0]]]
 const row=plan.map((parts,i)=>{
  let x=62
  return parts.map(([id,front])=>{
   const w=(front?f:b)*scale,y=28+34*i
   const z=rect(x,y,w,30,front?'#d2efef':'#ffebc7')+txt(x+w/2,y+20,ids[id]+(front?'앞':'뒤'),13)
   x+=w;return z
  }).join('')
 })
 return ['빵 5개를 한 번에 3개까지 구울 수 있습니다. 한 개의 앞면은 '+f+'분, 뒷면은 '+b+'분씩 쉬지 않고 구워야 합니다. 앞면부터 구우며 자리를 옮길 수 있다면 최소 몇 분이 걸립니까?',
 t+'분',['앞뒤를 모두 굽는 데 ('+f+'＋'+b+')×5＝'+5*(f+b)+'분이 필요해요. 세 자리에서 '+(t-1)+'분씩 구워도 '+3*(t-1)+'분뿐이에요.',
 '먼저 세 개의 앞면을 구워요. 두 자리에서는 남은 두 개를 앞뒤로 굽고, 마지막 자리에서는 처음 세 개의 뒷면을 구워요.',
 '두 자리는 '+(2*f+b)+'분, 마지막 자리는 '+(f+3*b)+'분이 걸리므로 '+t+'분이면 충분해요.'],
 seq(3).map(i=>txt(31,48+34*i,(i+1)+'번 칸',13)+rect(62,28+34*i,340,30)).join('')+txt(62,17,'0분'),
 [row[0]+row[1],row[2]+txt(393,17,t+'분'),txt(210,153,'앞 '+f+'분씩　·　뒤 '+b+'분씩')]]
}
const names='가나다'
function pours(vol){
 const root=[vol[0],0,0],queue=[[root,[]]],seen=new Set([String(root)])
 for(const [state,path] of queue){
  if(path.length>=9)continue
  for(const i of seq(3))for(const j of seq(3)){
   if(i===j)continue
   const next=state.slice(),amt=Math.min(state[i],vol[j]-state[j])
   next[i]-=amt;next[j]+=amt
   if(seen.has(String(next)))continue
   seen.add(String(next));queue.push([next,[...path,[i,j,next]]])
  }
 }
 return queue
}
const pools=new Map()
const pourRange=(j,L)=>(j===9?[[2,3],[4,5],[6,9]]:[[4,5],[6,7],[8,9]])[L]
function plans(j,L){
 const key=j+'-'+L
 if(pools.has(key))return pools.get(key)
 const pool=[],[lo,hi]=pourRange(j,L)
 for(let a=7;a<=22;a++)for(let b=4;b<a;b++)for(let c=2;c<b;c++){
  const vol=[a,b,c]
  let firstEqual=true
  for(const [[x,y,z],path] of pours(vol)){
   if(j===9&&x>0&&x===z){
    if(!firstEqual)break
    firstEqual=false
   }
   if(!x||!z||path.length<lo||path.length>hi)continue
   if(j===9?x===z:y===b&&z<c&&a%x===0&&c%z===0)pool.push({vol,path})
  }
 }
 pools.set(key,pool);return pool
}
function water(j,L,r){
 const juice=j===9,pool=plans(j,L)
 if(!pool.length)throw Error('No pouring plans '+j+','+L)
 const {vol,path}=pool[r(0,pool.length-1)],mul=juice?r(2,10)*10:r(1,4)
 const [a,b,c]=vol,unit=juice?'mL':'L',liquid=juice?'주스':'물',goal=path.at(-1)[2]
 const show=s=>s.map(x=>x*mul).join(', '),moves=path.map(([i,j])=>names[i]+'→'+names[j])
 const art=vol.map((v,i)=>{
  const x=22+i*65,h=96*v/a
  return '<path d="M'+x+' '+(122-h)+'v'+h+'h49v-'+h+'" fill="'+(i?'#fff':'#c3e9ef')+'"/>'+txt(x+24,143,names[i])+txt(x+24,113-h,v*mul+unit,12)
 }).join('')
 const trace=path.map(([i,j,s],k)=>txt(312,15+16*k,(k+1)+'. '+moves[k]+'　('+show(s)+')',13))
 return ['가, 나, 다의 들이는 차례로 '+vol.map(v=>v*mul+unit).join(', ')+'이고 가에만 '+liquid+(juice?'가':'이')+' 가득 있습니다. 버리지 않고 한쪽이 비거나 다른 쪽이 찰 때까지 붓습니다. '+(juice?'나에 주스가 남아도 될 때, 가와 다에 주스가 같은 양씩 들어 있게 하는':'가와 다에 각각 자기 들이의 1/'+(a/goal[0])+', 1/'+(c/goal[2])+'만큼 물을 남기는')+' 방법을 쓰시오.',
 '('+show(goal)+') '+unit,[
 juice?'다에 가득 채울 수 있는 양부터 생각해요. 같은 양을 담은 뒤에도 남은 주스는 나에 둘 수 있어요.':'가에 '+goal[0]*mul+'L, 다에 '+goal[2]*mul+'L가 남으려면 나에는 '+goal[1]*mul+'L가 있어야 해요.',
 '매번 가, 나, 다 순으로 남은 양을 써요. '+moves.join(', ')+' 순으로 부어요.',
 '마지막 양은 ('+show(goal)+')이에요. 세 양을 더하면 처음과 같은 '+a*mul+unit+'예요.'
 ],art,[trace[0],trace.slice(1,-1).join(''),trace.at(-1)]]
}
function blanks(L,r){
 const c=r(1,6+L),a=c*r(4,9)+r(0,c-1),b=3*c
 const rows=[[a,c,c,b,a,c],[a,b,b,c,c,a]]
 const hidden=[[5,4],[3,3],[1,1]][L]
 const ans=rows.map((row,i)=>row[hidden[i]])
 const draw=(ink)=>rows.map((row,i)=>row.map((x,k)=>{
  const hole=hidden[i]===k,X=75+Math.floor(k/2)*122+k%2*58,Y=55+i*60
  return (ink?(hole?txt(X,Y,x):''):((hole?rect(X-17,Y-19,34,25):txt(X,Y,x))+(k%2?'':txt(X+29,Y,'→'))))
 }).join('')).join('')
 return ['들이가 '+a+'L, '+b+'L, '+c+'L인 물통이 있습니다. 두 방법 모두 '+a+'L 통만 가득 찬 상태에서 출발해 이 통에 '+(a-2*c)+'L를 남깁니다. 한쪽이 비거나 다른 쪽이 찰 때까지 붓습니다. □에 들어갈 통의 들이를 위부터 쓰시오.',
 ans.join('L, ')+'L',['첫째 줄은 '+c+'L씩 두 번 덜어 내요. 처음 덜어 낸 물을 '+b+'L 통으로 옮겨 작은 통을 비워요.',
 '둘째 줄은 '+b+'L를 덜어 낸 뒤 그중 '+c+'L를 가장 작은 통에 담아 큰 통으로 돌려줘요. 두 경우 모두 '+(2*c)+'L가 줄어요.'],
 txt(210,16,'붓는 통 → 받는 통 (L)')+txt(19,55,'①')+txt(19,115,'②')+draw(false),[draw(true)]]
}
export function hours(j,L,r,sample){
 if(j===1)return oven(L,r,sample)
 if(j===7)return blanks(L,r)
 if(j===3||j===9)return water(j,L,r)
 return clocks(j,L,r)
}
