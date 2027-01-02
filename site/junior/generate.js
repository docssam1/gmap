import {cover} from './cover.js'
import {walks} from './walks.js'
import {sticks} from './sticks.js'
import {assemble} from './assemblies.js'
import {logic} from './logic.js'
import {symbols} from './symbols.js'
import {mirrors} from './mirrors.js'
import {hasGeometry,geometry} from "./geometry.js"
import {hasNext,next} from "./next.js"
import {matches} from "./matches.js"
import {inference} from "./inference.js"
import {hasExtra,extra} from "./more.js"
import {spatial} from "./spatial.js"
// Each generator owns the prompt, diagram, arithmetic and answer. No replacement in free text.
const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
const sum=a=>a.reduce((s,n)=>s+n,0)
const tri=n=>n*(n+1)/2
const pairs=n=>tri(n-1)
const rect=(x,y,w,h,fill='white')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const line=(x,y,u,v)=>`<path d="M${x} ${y}L${u} ${v}"/>`
const label=(x,y,s,r=17)=>`<text x="${x}" y="${y}" font-size="${r}">${s}</text>`
function cards(ds){
 const dx=Math.min(42,396/ds.length)
 return ds.map((s,i)=>{const x=210+(i-(ds.length-1)/2)*dx;return rect(x-dx/2+2,49,dx-4,54,'#f1f8fc')+label(x,84,s,23)}).join('')
}
function numbers(ds,k,repeat=false){
 const v=[]
 function list(left,n,depth){
  if(depth===k){v.push(n);return}
  left.forEach((d,i)=>{if(depth||d)list(repeat?left:left.filter((_,j)=>i!==j),10*n+d,depth+1)})
 }
 list(ds,0,0)
 return [...new Set(v)].sort((a,b)=>a-b)
}
function magic(a,mask){
 return a.map((v,i)=>rect(138+i%3*48,10+Math.floor(i/3)*48,48,48)+label(162+i%3*48,41+Math.floor(i/3)*48,mask.includes(i)?'':v,19)).join('')
}
function road(w,h,u,v){
 const t=Math.min(345/w,114/h),x=210-t*w/2
 return seq(w+1).map(i=>line(x+i*t,23,x+i*t,23+h*t)).join('')+seq(h+1).map(i=>line(x,23+i*t,x+w*t,23+i*t)).join('')+label(x-13,20,'A')+label(x+w*t+13,150,'B')+(u?`<circle cx="${x+u*t}" cy="${23+v*t}" r="4" fill="#173b4b"/>`+label(x+u*t+9,23+v*t-5,'P',12):'')
}
function block(n,m,h){
 let a='',t=147/(h+.42*m)
 const point=(x,y,z)=>[210+(x-n/2+(.49*m-.98*y)/2)*t,82+(.42*(y-m/2)-z+h/2)*t]
 function face(color,...points){a+='<polygon stroke-width="1" fill="'+color+'" points="'+points.map(p=>point(...p).join(',')).join(' ')+'"/>'}
 for(let x=0;x<n;x++)for(let y=0;y<m;y++)face('#fff',[x,y,h],[x+1,y,h],[x+1,y+1,h],[x,y+1,h])
 for(let z=0;z<h;z++){
  for(let x=0;x<n;x++)face('#edf8fe',[x,m,z],[x+1,m,z],[x+1,m,z+1],[x,m,z+1])
  for(let y=0;y<m;y++)face('#bddae8',[n,y,z],[n,y+1,z],[n,y+1,z+1],[n,y,z+1])
 }
 return a
}
const catalogue={
 1:[0,1,2,3,4,5,6,7,8,9,10,11,13,15,16],
 2:seq(17),3:seq(17),6:seq(17),7:[0,1,3,4,7,10,15],
 9:[0,2,7],10:[2,9],12:[0,1,2,3,6,7,8,9,13,14],
 13:seq(18),15:[0,1,2,3,4,6,8,11],16:seq(14),
 18:[3,11],21:[5,11],30:[1,4,5,7],22:[6,10,13],23:[1,7,9],24:[1,2,3,4,5,8,9,10,11],
 25:[5,6,7,10,11],26:[0,1,2,3,5,6,8,9,11,12],27:[0,1,2,5],28:[4,11]
}
const added={
 4:[0,1,2,5,6,7,8,10,11,12,13,14,15],
 8:seq(12),
 10:[0,1,3,4,5,6,7,8,10,11,12,13,14,15,16],
 28:[1,3,5,6,7,8,9,10,12,13,14,15]
}
export const hasRound3=(c,j)=>!!added[c]?.includes(j)
import {folds} from './folds.js'
import {hours} from './hours.js'
import {analogies} from './analogies.js'
import {sixth} from './round6.js'
const round6={7:[5,14],9:[3,11,12],11:[5,8,9,12,15],14:[6,12,13,14],15:[7,10],19:[4,9],22:[9,11],23:[11],24:[6],26:[13],27:[8,13]}
export const hasRound6=(c,j)=>!!round6[c]?.includes(j)
 const grammar=s=>s.replace(/(\d+)(을|를|은|는|이|가|과|와)(?= |[.,?]|$)/g,(_,n,t)=>{
  const consonant='013678'.includes(n.at(-1))
  const pair=['을를','은는','이가','과와'].find(z=>z.includes(t))
  return n+pair[consonant?0:1]
 })
export function annotateOriginal(c,j,w){
 if(!hasRound6(c,j))return
 const [, ,steps,art,ink]=sixth(c,j,1,()=>0,()=>[],true)
 w[3]=art;w[4]=ink
 if(c!==15||j!==7)w[2]=steps.map(grammar)
}
const round5={18:[2,4,6,8,10,12],20:[0,1,3,6,7,9,12],21:[0,1,2,6,8,10,12,13]}
export const hasRound5=(c,j)=>!!round5[c]?.includes(j)
const round4={
 17:[1,2,3,4,5,6,7,8,9,10,12,13],
 29:[0,4,5,9,10,11,12,13,14],
 30:[0,2,3,6,8,9,10,11,12,13,14,15]
}
export const hasRound4=(c,j)=>!!round4[c]?.includes(j)
export const supported=(c,j)=>hasRound6(c,j)||hasRound5(c,j)||hasRound4(c,j)||hasRound3(c,j)||hasGeometry(c,j)||hasNext(c,j)||hasExtra(c,j)||!!catalogue[c]?.includes(j)
export function produce(c,j,level,random=Math.random){
 if(!supported(c,j)||![1,2,3].includes(level))return null
 const L=level-1,choose=(a,b,d)=>[a,b,d][L],rand=(a,b)=>a+Math.floor(random()*(b-a+1))
 const sample=(a,n)=>{const p=a.slice();return seq(n).map(()=>p.splice(rand(0,p.length-1),1)[0])}
 const emit=(p,a,s,f='')=>[grammar(p),String(a),s.map(grammar),f,[]]
 const size=choose(6,15,32),z=rand(1,size),t=rand(2,5+L*2)
 if(hasRound6(c,j)){
  const w=sixth(c,j,L,rand,sample)
  if(!w)return null
  w[0]=grammar(w[0]);w[1]=grammar(w[1]);w[2]=w[2].map(grammar)
  return w
 }
 if(hasRound5(c,j))return (c===18?folds:c===20?hours:analogies)(j,L,rand,sample)
 if(hasRound4(c,j))return (c===17?cover:c===29?walks:sticks)(j,L,rand,sample)
 if(hasRound3(c,j)){
  if(c===8)return assemble(j,L,rand,sample)
  if(c===28)return logic(j,L,rand,sample,emit)
  if(c===4)return symbols(j,L,rand,sample,emit)
  return mirrors(j,L,rand,sample,emit)
 }
 if(hasGeometry(c,j)){
  const v=geometry(c,j,L,rand,sample)
  return v?[grammar(v[0]),v[1],v[2].map(grammar),v[3],v[4]]:null
 }
 if(hasNext(c,j))return next(c,j,L,rand,sample,emit)
 if(c===30)return matches(j,L,rand,emit)
 if(c===21)return inference(j,L,rand,emit,sample)
 if(hasExtra(c,j))return extra(c,j,L,rand,emit,sample)
 if(c===1){
  if(j===7){
   const m=choose(0,0,rand(2,27)),n=rand(6,15)+L*12,a=2*m+1,b=a+2*(n-1)
   return emit(`${a} + ${a+2} + ${a+4} + … + ${b}의 값을 구하시오.`,(m*2+n)*n,[`홀수는 2씩 커지므로 (${b}−${a})÷2+1=${n}개입니다.`,`양 끝의 평균은 (${a}+${b})÷2=${m*2+n}입니다. 평균에 개수를 곱하면 ${m*2+n}×${n}=${(m*2+n)*n}입니다.`])
  }
  if([1,5,6,9,10,11,13,16].includes(j)){
   const all=[11,13,16].includes(j),n=rand(12,46)+L*43+(j%3)*4
   const options=[]
   for(let k=2;tri(k)<=n;k++){const a=(2*n/k-k+1)/2;if(Number.isInteger(a))options.push([k,a])}
   if(options.length<choose(1,2,3))return null
   const pool=j===10?options.filter(([k])=>k%2):options
   if(pool.length<choose(1,2,3))return null
   const list=all?options:sample(pool,choose(1,2,3)).sort((a,b)=>a[0]-b[0])
   const [k,a]=list.at(-1),lines=list.map(([r,x])=>seq(r,x).join('+'))
   return emit(j===16?`${n}을 가능한 한 많은 연속하는 자연수의 합으로 나타낼 때, 가장 큰 수와 가장 작은 수를 차례로 구하시오.`:`${n}을 ${all?'두 개 이상의 연속하는 자연수의 합으로 나타내는 방법을 모두 쓰시오.':list.map(a=>a[0]+'개').join(', ')+'의 연속하는 자연수의 합으로 나타내시오.'}`,j===16?[a+k-1,a].join(', '):lines.join(' / '),['전체 합의 두 배를 개수로 나누면 양 끝 두 수의 합입니다. 이 두 수의 차는 개수보다 1 작습니다.',(all?`1부터 더해 ${n}을 넘기 전까지 가능한 개수를 확인합니다. `:'')+list.map(([r,x])=>`${r}개일 때 첫 수는 (${2*n}÷${r}−${r-1})÷2=${x}`).join(', ')+'.',j===16?`가장 긴 식은 ${a}부터 ${a+k-1}까지입니다.`:lines.join(' / ')])
  }
  const a=j===4?2*z+1:z+rand(1,15)+L*7,k=j===15?2*rand(2,4)+1+8*L:j===4?3+2*L:choose(3,6,10)+2*rand(0,2),gap=j===4?2:1,b=a+gap*(k-1),s=(a+b)*k/2
  if(j===15)return emit(`연속하는 자연수 ${k}개의 짝수끼리의 합과 홀수끼리의 합의 차는 ${(a+b)/2}입니다. 가장 작은 수를 구하시오.`,a,['가운데 수를 기준으로 양쪽을 짝지으면 짝수와 홀수의 평균은 모두 가운데 수입니다. 두 무리는 개수가 하나 차이 나므로 합의 차가 가운데 수입니다.',`가운데에서 ${(k-1)/2}칸 뒤로 가면 ${(a+b)/2}−${(k-1)/2}=${a}입니다.`])
  if(!j)return emit(`${a}부터 시작하여 1씩 커지는 자연수 ${k}개의 합을 구하시오.`,s,[`마지막 수는 ${a}+${k-1}=${b}입니다.`,`양 끝의 합에 개수를 곱한 뒤 반으로 나눕니다. (${a}+${b})×${k}÷2=${s}`])
  return emit(`연속하는 ${j===4?'홀수':'자연수'} ${k}개의 합은 ${s}입니다. 이 중 ${({2:'가장 작은 수와 큰 수를 차례로',3:'가장 큰 수를',4:'가장 작은 수를',8:'두 번째로 큰 수를'})[j]} 구하시오.`,j===2?a+', '+b:j===4?a:j===8?b-1:b,[`첫 수와 끝수의 합은 ${s}×2÷${k}=${a+b}, 차는 ${gap}×${k-1}=${b-a}입니다.`,`첫 수는 (${a+b}−${b-a})÷2=${a}이고 끝수는 ${b}입니다.`+(j===8?` 그 앞의 수는 ${b-1}입니다.`:'')])
 }
 if(c===2){
  const k=([10,12,16].includes(j)?2:3)+L-(j===4&&L===1?1:0)
  let ds=sample(seq(9,1),k+(j%2)),rep=[12,13,16].includes(j)
  if(rep)ds=sample(seq(9,1),j===16?rand(3+L,5+L):2+Number(L===2)+Number(j===13&&random()<.45))
  else if(j===10)ds.push(ds[0],ds[1],...(random()<.5?[ds.at(-1)]:[]))
  else if([8,11,14].includes(j))ds=sample(seq(10),k+2)
  else if(j!==15&&L)ds.push(0)
  ds.sort((a,b)=>a-b)
  const f=cards(ds),v=numbers(ds,k,rep),n=v.length
  const p=`그림의 카드는 ${rep?'여러 번 사용할 수 있습니다.':'한 장당 한 번만 사용할 수 있습니다.'} ${k}자리 자연수`
  const total=sum(v)
  if(j===12||j===15){
   const count=n/ds.length
   return emit(p+'를 만들 때, 서로 다른 수를 모두 더한 값을 구하시오.',total,[`가능한 수는 ${rep?Array(k).fill(ds.length).join('×'):seq(k).map(x=>ds.length-x).join('×')}=${n}개입니다.`,`각 숫자가 한 자리에 ${count}번씩 나옵니다. 각 자리의 숫자 합은 ${sum(ds)}×${count}=${count*sum(ds)}입니다.`,`따라서 ${count*sum(ds)}×${'1'.repeat(k)}=${total}입니다.`],f)
  }
  const group=(q,r)=>[...new Set(ds)].map(d=>[d,q.filter(x=>String(x)[r]===String(d)).length]).filter(x=>x[1]).map(([a,b])=>a+'로 시작하는 수 '+b+'개').join(', ')
  if([2,5,6,9,10,13,16].includes(j)){
   const low=rand(1,Math.floor(n/3)),hi=rand(Math.ceil(n*.6),n-2)
   const filter=[5,6,9].includes(j),a=v[low]-1,b=v[hi]+1
   const q=filter?v.filter(x=>a<x&&x<b):j===2?v.filter(x=>x<b):j===16?v.filter(x=>[...String(x)].every((d,i,s)=>!i||s[i-1]>=d)):v
   return emit(p+' 중 '+(filter?`${a}보다 크고 ${b}보다 작은 `:j===2?b+'보다 작은 ':j===16?'왼쪽부터 각 자리 숫자가 바로 다음 숫자보다 크거나 같은 ':'')+'서로 다른 수는 몇 개입니까?',q.length+'개',[j===16?'첫 숫자를 정하면 다음 자리에는 그 숫자 이하만 올 수 있습니다.':j===13?'같은 카드를 다시 쓸 수 있어 각 자리마다 선택 가능한 숫자가 같습니다.':'첫 자리부터 정한 뒤 조건에 맞는 뒷자리를 셉니다. 같은 숫자가 적힌 카드끼리 바꿔도 한 번만 셉니다.',group(q,0)+`로 모두 ${q.length}개입니다.`],f)
  }
  if([8,14].includes(j)){
   const r=rand(3,Math.min(n-1,choose(9,66,180))),order=j===8?v:v.slice().reverse(),forward=j===8
   return emit(p+`를 ${forward?'작은':'큰'} 수부터 차례로 놓을 때 ${forward?r+'번째 수는 얼마입니까?':order[r-1]+'은 몇 번째입니까?'}`,forward?order[r-1]:r+'번째',[`앞자리가 같으면 다음 자리의 숫자를 비교합니다. 먼저 오는 수를 첫 숫자별로 세면 ${group(order.slice(0,r-1),0)}입니다.`,`${r-1}개 다음 수는 ${order[r-1]}이므로 ${r}번째입니다.`],f)
  }
  const r=j===0||j===11?1:Math.min(n,choose(1,[0,2,1,4,3,1,1,2][j],rand(4,7))),a=v[n-r],b=v[r-1],add=j===4||j===7
  const rank=r===1?'가장':r+'번째로'
  return emit(p+` 중 ${rank} 큰 수와 ${rank} 작은 수${add?'의 합을':j===11?'의 차를':'를 차례로'} 구하시오.`,add?a+b:j===11?a-b:a+', '+b,[`가장 높은 자리부터 비교합니다. 큰 순서는 ${v.slice(-r).reverse().join(' → ')}입니다.`,`작은 순서는 ${v.slice(0,r).join(' → ')}입니다.`+(add?` ${a}+${b}=${a+b}`:j===11?` ${a}−${b}=${a-b}`:'')],f)
 }
 if(c===3){
  const format=choose(
   ['2−2','2×1','2−2','3−3','2×1','2×1','2×1','2−2','3−2','2+1−1','2×2','2+2+2','2×2','2+1−2','2×1','2×2','2×1−1'],
   ['3−3','3×1','3−3','4−4','3×1/2×2','2×2','3×1','3−3','4−3','2+1−2','2×2','2+2+2+2','3×3','3+2−2','3×1/2×2','3×2','3×1−2'],
   ['3−3','3×2','4−4','4−4','4×1/3×2','3×2','4×1','4−4','5−4','3+2−2','2×2−1','2+2+2+2','3×3','3+2−2','3×2/4×1','3×2','3×1−2'])[j]
  const k=sum(format.split('/')[0].split(/\D/).map(Number)),ds=sample(j===6?seq(9,1):seq(10),Math.min(9,k+Number(L===2)+(j===10||j===6?1:0))).sort((a,b)=>a-b)
  const mode=['min','max','both','min','max','max','min','both','min','max','max','odd','gap','min','both','sub','add'][j]
  let a=Infinity,b=-1,small,big,diff,tied=false
  for(const fmt of format.split('/')){
   const lens=fmt.split(/\D/).map(Number),ops=fmt.match(/\D/g),values=[]
   function walk(row,pos,bits,x,acc){
    if(row===lens.length){
     if(acc<0||mode==='odd'&&!(acc%2))return
     if(acc<a){a=acc;small=values.slice()}
     if(acc>b){b=acc;big=values.slice();diff=Math.abs(values[0]-values[1]);tied=false}
     if(acc===b&&diff!==Math.abs(values[0]-values[1]))tied=true
     return
    }
    for(let i=0;i<ds.length;i++){
     if((bits>>i)&1||!pos&&!ds[i]&&lens[row]>1)continue
     const n=10*x+ds[i],used=bits|(1<<i)
     if(pos+1<lens[row])walk(row,pos+1,used,n,acc)
     else{
      values[row]=n
      const op=ops[row-1]
      walk(row+1,0,used,0,!row?n:op==='×'?acc*n:op==='+'?acc+n:acc-n)
     }
    }
   }
   walk(0,0,0,0,0)
  }
  if(!big||mode==='gap'&&tied)return null
  const infix=arr=>arr.map((v,i)=>(i?format.match(/[^\d/]/g)[i-1]:'')+v).join('')
  const names={min:'가장 작은 값',max:'가장 큰 값',odd:'홀수인 합 중 가장 큰 값',both:'가장 큰 값과 가장 작은 값',gap:'곱이 가장 클 때 두 수의 차',sub:'가장 큰 값과 가장 작은 값의 차',add:'가장 큰 값과 가장 작은 값의 합'}
  const ans={min:a,max:b,odd:b,both:b+', '+a,gap:diff,sub:b-a,add:b+a}[mode]
  const hint=mode==='odd'?'일의 자리 합이 홀수가 되는 경우 중 십의 자리 합을 가장 크게 만듭니다.':format.includes('×')?'큰 자리부터 정한 뒤 남은 카드를 서로 바꾸어 곱을 비교합니다.':format.includes('+')?'더하는 수와 빼는 수에 놓일 카드의 자릿값을 비교합니다.':'두 수의 앞자리 차를 먼저 비교합니다. 앞자리 차가 같아도 뒤의 숫자에 따라 차가 달라집니다.'
  const work=[hint]
  if(mode!=='min')work.push('가장 큰 값은 '+infix(big)+'='+b+'입니다.')
  if(!['max','gap','odd'].includes(mode))work.push('가장 작은 값은 '+infix(small)+'='+a+'입니다.')
  if(mode==='gap')work.push('두 수의 차는 '+Math.max(...big)+'−'+Math.min(...big)+'='+diff+'입니다.')
  if(['sub','add'].includes(mode))work.push(b+(mode==='sub'?'−':'+')+a+'='+ans)
  return emit('카드 중 '+k+'장을 한 번씩 사용해 '+format.replace(/\d/g,n=>'□'.repeat(+n)).replace('/',' 또는 ')+' 꼴의 식을 만듭니다. '+names[mode]+'을 구하시오.'+(format.includes('−')?' 계산 결과는 0 이상입니다.':''),ans,work,cards(ds))
 }
 if(c===6){
  let start=(j===6||j===1||j===0||L===2&&![4,8,9,11,14,15].includes(j))?rand(2,choose(8,85,177)):1
  const end=start+rand(...choose([25,83],[105,350],[406,880])),count=end-start+1,D=j===9?0:rand(1,9)
  const ns=seq(count,start),str=ns.join(''),freq=seq(String(end).length).map((_,i)=>ns.filter(x=>String(x).at(-1-i)===String(D)).length)
  const desc=start+'부터 '+end+'까지의 자연수'
  const chunks=seq(freq.length).map((_,i)=>ns.filter(x=>String(x).length===i+1).length)
  const digits=chunks.map((n,i)=>n+'×'+(i+1)).join(' + ')+' = '+str.length
  if([0,1,3,4,8].includes(j)){
   const ask={0:'를 차례로 쓸 때 숫자를 모두 몇 개 씁니까?',1:'의 개수와 이 수들을 쓸 때 필요한 숫자의 개수를 차례로 구하시오.',3:'를 모두 더합니다. 숫자와 수 사이의 덧셈 기호만 누를 때 계산기 자판을 몇 번 누릅니까?',4:'를 쪽 번호로 적을 때 숫자는 모두 몇 개입니까?',8:'를 한 자리씩 찍는 인쇄기는 몇 번 찍어야 합니까?'}[j]
   return emit(desc+ask,j===1?count+'개, '+str.length+'개':j===3?str.length+count-1+'번':str.length+(j===8?'번':'개'),[chunks.map((n,i)=>(i+1)+'자리 수 '+n+'개').join(', ')+'입니다. 전체 수는 '+count+'개입니다.',digits+(j===3?'개에 더하기 기호 '+(count-1)+'개를 더하면 '+(str.length+count-1)+'번입니다.':'개입니다.')])
  }
  if(j===10){
   const r=rand(24,58)+L*31,a=seq(r,1).filter(x=>String(x).includes(D))
   return emit('1부터 '+r+'까지의 자연수 중 숫자 '+D+'가 들어가는 수를 모두 더하시오.',sum(a),['같은 수에 '+D+'가 여러 번 있어도 한 번만 셉니다.',a.join('+')+'='+sum(a)])
  }
  if(j===11){
   const prev=sum(chunks.slice(0,-1).map((v,i)=>v*(i+1))),k=chunks.length
   return emit('1쪽부터 끝까지 쪽 번호를 쓰는 데 숫자 '+str.length+'개를 사용했습니다. 마지막 쪽은 몇 쪽입니까?',end+'쪽',[(10**(k-1)-1)+'쪽까지 숫자 '+prev+'개를 씁니다. 나머지는 '+k+'자리씩 묶습니다.','('+str.length+'−'+prev+')÷'+k+'='+chunks.at(-1)+'쪽이 더 있으므로 마지막은 '+end+'쪽입니다.'])
  }
  if(j===14){
   const m=rand(0,String(end).length-1),idx=str.length-m,prev=sum(chunks.slice(0,-1).map((v,i)=>v*(i+1))),k=chunks.length
   return emit('0.123456789101112…와 같이 자연수를 차례대로 이어 쓸 때 소수점 아래 '+idx+'번째 숫자를 구하시오.',str[idx-1],[prev+'자리를 지나면 '+k+'자리 수가 시작합니다.',(idx-prev)+'='+k+'×'+(chunks.at(-1)-1)+'+'+(k-m)+'이므로 '+end+'의 왼쪽에서 '+(k-m)+'번째인 '+str[idx-1]+'입니다.'])
  }
  if([12,16].includes(j)){
   const counts=seq(9,1).map(v=>str.split(String(v)).length-1)
   return emit(desc+'를 쓴 뒤 적힌 숫자를 모두 더하시오.',sum([...str].map(Number)),['1부터 9까지 나온 횟수는 각각 '+counts.join(', ')+'번입니다. 0은 더해도 변하지 않습니다.',counts.map((v,i)=>(i+1)+'×'+v).join('+')+'='+sum([...str].map(Number))])
  }
  const cost=j===15,r=cost?sum(freq.map((v,i)=>D*v*10**i)):sum(freq)
  return emit(desc+'를 한 번씩 썼습니다. 숫자 '+D+(cost?'를 모두 지웠을 때 지워진 숫자가 나타내던 값의 합을 구하시오.':'는 모두 몇 번 썼습니까?'),r+(cost?'':'번'),[freq.map((v,i)=>10**i+'의 자리 '+v+'번').join(', ')+'입니다.',freq.map((v,i)=>cost?v+'×'+D*10**i:v).join('+')+'='+r])
 }
 if(c===7){
  const a=z+t,g=j===10||j===15?1:rand(1,1+L*2),b=[8,1,6,3,5,7,4,9,2].map(x=>a+(x-1)*g),s=b[4]*3
  if(j===3)return emit('가로, 세로, 두 대각선의 합이 같은 마방진입니다. 여섯 빈칸에 들어갈 수의 합을 구하시오.',s*2,['대각선의 합은 '+[b[0],b[4],b[8]].join('+')+'='+s+'입니다.','세 줄을 합한 뒤 대각선을 빼면 '+s+'×2='+s*2+'입니다.'],magic(b,[1,2,3,5,6,7]))
  if(j===10)return emit('연속하는 아홉 자연수로 만든 마방진의 한 줄 합은 '+s+'입니다. 가장 작은 수를 구하시오.',a,['가운데 수는 '+s+'÷3='+b[4]+'입니다.',b[4]+'보다 4 작은 '+a+'입니다.'],magic(b,seq(9)))
  const mask=j===15?seq(9):j===0?sample(seq(9),1):[1,3,5,7,8].slice(0,3+L)
  return emit('가로, 세로, 대각선의 합이 모두 '+s+'인 마방진입니다. '+(j===15?a+'부터 '+b[7]+'까지 한 번씩 넣은 예를 한 가지 쓰시오.':'빈칸에 들어갈 수를 위쪽 줄부터 왼쪽에서 오른쪽 순서로 쓰시오.'),mask.map(x=>b[x]).join(', '),[j===15?'가운데는 '+b[4]+'입니다. 마주 보는 칸의 합은 '+2*b[4]+'입니다.':'빈칸이 하나인 줄에서 '+s+'에서 나머지 두 수를 빼어 채웁니다.','완성한 세 줄은 '+[0,3,6].map(i=>b.slice(i,i+3).join(' + ')).join(' / ')+'입니다. 두 대각선도 각각 '+s+'입니다.'],magic(b,mask))
 }
 if(c===9){
  const n=choose(2,4,6)+rand(0,2),q=seq(n).map(()=>rand(1,6)),a=q[0]
  if(!j)return emit('마주 보는 두 면의 눈의 합이 7인 주사위의 윗면입니다. 바닥면 눈의 합을 구하시오.',7*n-sum(q),['위아래를 합하면 '+n+'×7='+n*7+'입니다.',n*7+'−('+q.join('+')+')='+(7*n-sum(q))],cards(q))
  if(j===7)return emit('주사위 '+n+'개를 한 줄로 세워 쌓았습니다. 마주 보는 두 면의 합은 7이고 맨 위 눈은 '+a+'입니다. 맞닿은 면과 바닥면의 눈을 모두 더하시오.',7*n-a,['주사위마다 위아래 눈의 합은 7입니다.','맨 위만 빼면 '+n+'×7−'+a+'='+(7*n-a)+'입니다.'])
  const r=rand(2,4+L),d=random()<.5?1:-1,h=rand(1,7-r)+(d<0?r-1:0),tops=seq(r).map(k=>h+k*d)
  return emit('마주 보는 눈의 합은 7입니다. 주사위 '+r+'개를 세워 쌓으니 맞닿는 두 면의 합은 모두 '+(7+d)+'입니다. 맨 위 눈이 '+h+'일 때 바닥면의 눈을 구하시오.',7-tops.at(-1),['다음 주사위의 윗면은 바로 위 주사위의 아랫면을 '+(7+d)+'에서 빼서 구합니다.','윗면을 위에서부터 쓰면 '+tops.join(', ')+'입니다. 마지막 눈을 7에서 빼면 '+(7-tops.at(-1))+'입니다.'])
 }
 if(c===10){
  const start=5*rand(1,143),time=5*rand(4+L*15,26+L*20),end=(start+time)%720
  const clock=n=>(Math.floor(n/60)||12)+'시 '+n%60+'분'
  const mirror=n=>clock((720-n)%720)
  return emit((j===2?'그림을 그리기 시작할 때 거울에 비친 시각은 '+mirror(start):'공부를 시작한 실제 시각은 '+clock(start))+'이고 끝날 때 거울에 비친 시각은 '+mirror(end)+'입니다. 걸린 시간은 얼마입니까? 단, 12시간 이내입니다.',Math.floor(time/60)+'시간 '+time%60+'분',['거울에 비친 시각은 12시를 기준으로 되돌립니다. 실제로는 '+clock(start)+'에 시작하여 '+clock(end)+'에 끝났습니다.',(end<start?'12시를 지나므로 720분을 더합니다. ':'')+(end<start?end+720:end)+'−'+start+'='+time+'분입니다.'])
 }
 if(c===12){
  const n=z+5,time=rand(2,8)+L*3,interval=t*2,rest=rand(1,3+L),wood=n*time+(n-1)*rest
  if(!j)return emit('길이 '+n*interval+'m인 도로 양쪽에 '+interval+'m 간격으로 가로수를 심습니다. 양 끝에도 심으면 모두 몇 그루입니까?',2*(n+1)+'그루',['한쪽의 간격은 '+n*interval+'÷'+interval+'='+n+'개입니다.','양 끝에 심으므로 ('+n+'+1)×2='+2*(n+1)+'그루입니다.'])
  if(j===1||j===9){
   const seats=j===1?1:rand(2,4)
   return emit('둘레가 '+n*interval+'m인 호수에 '+interval+'m 간격으로 가로등이 있습니다. 이웃한 가로등 사이마다 '+time+'인용 의자를 '+seats+'개씩 놓으면 모두 몇 명이 앉습니까?',n*seats*time+'명',['닫힌 길에서 간격 수는 가로등 수와 같은 '+n+'개입니다.',n+'×'+seats+'×'+time+'='+n*seats*time+'명입니다.'])
  }
  if(j===2)return emit('통나무를 '+(t+1)+'도막으로 자르는 데 '+t*time+'분이 걸립니다. 한 번에 한 곳씩 같은 속도로 쉬지 않고 '+(n+1)+'도막을 만들려면 몇 분이 걸립니까?',n*time+'분',['도막 수보다 한 번 적게 자릅니다. 한 번에 '+t*time+'÷'+t+'='+time+'분입니다.',n+'×'+time+'='+n*time+'분입니다.'])
  if(j===8)return emit('도로 양쪽에 '+interval+'m 간격으로 양 끝까지 나무를 심고, 나무 사이마다 2m 간격으로 꽃을 한 송이씩 심습니다. 도로 길이가 '+n*interval+'m이고 나무 자리에는 꽃을 심지 않습니다. 나무와 꽃은 각각 몇 개입니까?',2*(n+1)+'그루, '+2*n*(t-1)+'송이',['한쪽 간격은 '+n+'개이므로 나무는 '+2*(n+1)+'그루입니다.','한 간격의 꽃은 '+interval+'÷2−1='+(t-1)+'송이입니다. 양쪽을 합하면 '+2*n*(t-1)+'송이입니다.'])
  if(j===14)return emit('연못 둘레에 같은 간격으로 나무를 심습니다. '+t+'m 간격으로 심으면 '+(t+1)+'m 간격으로 심을 때보다 '+n+'그루가 더 필요합니다. 연못의 둘레를 구하시오.',t*(t+1)*n+'m',[t*(t+1)+'m마다 두 방법의 간격 수가 '+(t+1)+'개와 '+t+'개로 하나씩 차이 납니다.','따라서 '+t*(t+1)+'×'+n+'='+t*(t+1)*n+'m입니다.'])
  if(j===7)return emit('1층에서 '+(t+1)+'층까지 쉬지 않고 올라가는 데 '+time*t+'초 걸립니다. 같은 빠르기로 1층에서 '+(n+1)+'층까지 올라가면서 중간 층마다 '+rest+'초씩 쉬면 총 몇 초 걸립니까?',wood+'초',['한 층마다 '+time*t+'÷'+t+'='+time+'초입니다.','올라가는 구간은 '+n+'개, 쉬는 횟수는 '+(n-1)+'번입니다. '+time+'×'+n+'+'+rest+'×'+(n-1)+'='+wood+'초입니다.'])
  if(j===13)return emit('길이 '+(n+1)*interval+'cm인 통나무를 같은 길이로 잘랐습니다. 한 번 자르는 데 '+time+'분, 매번 자르고 다음에 자르기 전까지 '+rest+'분씩 걸려 총 '+wood+'분이 걸렸습니다. 한 도막의 길이를 구하시오.',interval+'cm',['마지막에 쉬는 시간도 보태면 자른 횟수는 ('+wood+'+'+rest+')÷'+(time+rest)+'='+n+'번입니다.',(n+1)*interval+'÷'+(n+1)+'='+interval+'cm입니다.'])
  return emit((j===3?'통나무를 자르는 데 한 번에 '+time+'분 걸립니다. 통나무 한 개를 '+(n+1)+'도막으로 자릅니다.':'통나무 '+(t+1)*interval+'cm를 '+interval+'cm씩 쉬지 않고 자르는 데 '+time*t+'분 걸립니다. 길이 '+(n+1)*interval+'cm를 같은 길이로 자릅니다.')+' 자르는 사이마다 '+rest+'분씩 쉰다면 몇 분 걸립니까?',wood+'분',['한 번 자르는 데 '+time+'분 걸리고 '+n+'번 자릅니다. 마지막에는 쉬지 않습니다.',n+'×'+time+'+'+(n-1)+'×'+rest+'='+wood+'분입니다.'])
 }
 if(c===13){
  const a=rand(2,8)+L*4,b=z+3,n=a+b,r=rand(2,4+L),price=t*50,name=sample(['하준','서윤','지우','도윤','은우','윤서','수현','연우','지민','지호'],1)[0]
  if([0,1,2,3,4,5,8].includes(j)){
   const [lo,hi,left,right,base,unit,obj]=({
    0:[2,4,'닭','토끼',0,'마리','다리'],1:[2,3,'두발자전거','세발자전거',0,'대','바퀴'],
    2:[t,t+r,'비 온 날','맑은 날',0,'일','도토리'],3:[t*3,t*3+r,'첫째 모둠','둘째 모둠',0,'명','나무'],
    4:[-r,t+2,'틀린 문항','맞힌 문항',100,'문제','점수'],5:[-t,r*3,'실패','명중',100,'번','점수'],
    8:[-price*2,price,'깨진 벽돌','옮긴 벽돌',0,'개','용돈']
   })[j]
   const x=j===8?a+n:a,total=base+lo*b+hi*x,num=b+x
   if(total<1)return null
   const prompt=j<2?left+'와 '+right+'가 모두 '+num+unit+'입니다. '+obj+'가 총 '+total+'개일 때 각각 몇 '+unit+'입니까?':
    j===2?'다람쥐가 비 오는 날에는 도토리를 '+lo+'개씩, 맑은 날에는 '+hi+'개씩 모았습니다. '+num+'일간 두 날씨만 있었고 '+total+'개를 모았다면 비 온 날은 며칠입니까?':
    j===3?'두 모둠 '+num+'명이 나무 '+total+'그루를 심었습니다. 첫째 모둠은 한 명당 '+lo+'그루, 둘째 모둠은 한 명당 '+hi+'그루씩 심었다면 각 모둠은 몇 명입니까?':
    j===8?name+' 학생은 벽돌 한 개를 옮기면 '+hi+'원을 받고 깨뜨리면 그 돈을 받지 못하고 '+(-lo)+'원을 냅니다. '+num+'개 중 깨지지 않은 것은 모두 옮겨 '+total+'원을 받았습니다. 깨뜨린 벽돌은 몇 개입니까?':
    name+' 학생은 100점에서 시작해 '+(j===4?'퀴즈 '+num+'문제를 풀었습니다. 맞히면 ':'과녁에 '+num+'번 던졌습니다. 맞히면 ')+hi+'점을 얻고 틀리면 '+(-lo)+'점을 잃습니다. 마지막 점수가 '+total+'점이라면 맞힌 횟수는 얼마입니까?'
   const ans=j<2||j===3?left+' '+b+unit+', '+right+' '+x+unit:[2,8].includes(j)?b+unit:x+unit
   return emit(prompt,ans,['모두 '+right+' 쪽이라고 가정하면 '+base+'+'+hi+'×'+num+'='+(base+hi*num)+'입니다.','하나를 바꾸면 '+(hi-lo)+'씩 줄어듭니다. ('+(base+hi*num)+'−'+total+')÷'+(hi-lo)+'='+b+'이므로 '+left+' 쪽은 '+b+unit+', '+right+' 쪽은 '+x+unit+'입니다.'])
  }
  if(j===6||j===7){
   const big=r*(a+1),small=r*a,unit=j===6?'대':'개'
   return emit((j===6?'트럭으로 감자를 운반합니다.':'상자에 과일을 담습니다.')+' 큰 것만 쓰면 '+a+unit+', 작은 것만 쓰면 '+(a+1)+unit+'가 필요합니다. 모두 가득 채우며 큰 것 하나가 작은 것보다 '+r+'kg 더 담긴다면 전체 무게는 얼마입니까?',a*big+'kg',['같은 수만큼 비교하면 작은 것 한 개가 '+r+'×'+a+'='+small+'kg입니다.','전체는 '+small+'×'+(a+1)+'='+a*big+'kg입니다.'])
  }
  if(j===9){
   const before=rand(2,28),base=price*30*r,cost=base+50*r*(30-before)
   return emit('4월 한 달 동안 매일 우유 '+r+'개씩 받았습니다. 한 개에 '+price+'원에서 '+(price+50)+'원으로 한 번 올라 총 '+cost+'원을 냈습니다. 오른 가격이 처음 적용된 날은 4월 며칠입니까?',before+1+'일',['처음 가격대로라면 '+price+'×'+r+'×30='+base+'원입니다.','오른 뒤의 날수는 ('+cost+'−'+base+')÷'+(50*r)+'='+(30-before)+'일입니다. 이전 '+before+'일의 다음 날인 '+(before+1)+'일입니다.'])
  }
  if(j===10)return emit('색연필 2자루와 지우개 '+r*2+'개의 값이 같습니다. 색연필 '+t+'자루와 지우개 '+a+'개를 사면 '+(t*r+a)*price+'원입니다. 색연필과 지우개 한 개의 값을 차례로 구하시오.',price*r+'원, '+price+'원',['색연필 한 자루를 지우개 '+r+'개로 바꾸면 모두 '+(t*r+a)+'개입니다.',(t*r+a)*price+'÷'+(t*r+a)+'='+price+'원, 색연필은 '+r+'배인 '+r*price+'원입니다.'])
  if(j===11)return emit('우리 반과 옆 반이 일대일로 팔씨름을 합니다. 이기면 5점, 비기면 2점, 지면 1점입니다. 우리 반 '+(n+r)+'명이 한 번씩 겨루어 '+r+'명이 지고 모두 '+(a*5+b*2+r)+'점을 받았습니다. 이긴 사람은 몇 명입니까?',a+'명',['진 사람을 제외하고 나머지 '+n+'명이 모두 비겼다면 총점은 '+(2*n+r)+'점입니다.','실제와의 차 '+3*a+'점을 한 명당 차이 3점으로 나누면 '+a+'명입니다.'])
  if(j===12){
   const m=10*a+50*b+100*r
   return emit('10원, 50원, 100원 동전이 모두 '+(n+r)+'개이고 '+m+'원입니다. 10원짜리를 모두 같은 개수의 100원짜리로 바꾸면 '+(m+90*a)+'원입니다. 처음에 각 동전은 몇 개였습니까?','10원 '+a+'개, 50원 '+b+'개, 100원 '+r+'개',['바꾼 동전은 '+90*a+'÷90='+a+'개입니다.','나머지 '+(b+r)+'개가 모두 50원이라면 '+(b+r)*50+'원입니다. '+(m-a*10)+'원과의 차 '+50*r+'원을 50으로 나누면 100원짜리가 '+r+'개입니다.'])
  }
  if(j===13)return emit('닭이 토끼보다 '+n+'마리 많고 닭의 다리가 토끼의 다리보다 '+2*a+'개 많습니다. 닭과 토끼는 각각 몇 마리입니까?','닭 '+(n+b)+'마리, 토끼 '+b+'마리',['더 많은 닭 '+n+'마리를 빼면 토끼의 다리가 '+(2*n-2*a)+'개 많습니다.','짝마다 2개 차이이므로 토끼는 '+b+'마리, 닭은 '+(n+b)+'마리입니다.'])
  if(j===14)return emit('2원, 5원, 10원 우표가 모두 '+(a+2*b)+'장이고 '+(a*2+15*b)+'원입니다. 5원과 10원 우표 수가 같다면 2원 우표는 몇 장입니까?',a+'장',['모두 2원이라면 '+2*(a+2*b)+'원입니다. 두 장을 5원과 10원 한 장씩으로 바꾸면 11원 늘어납니다.',11*b+'÷11='+b+'쌍이므로 남는 우표는 '+(a+2*b)+'−'+2*b+'='+a+'장입니다.'])
  if(j===15)return emit('닭과 토끼의 다리가 '+(2*a+4*b)+'개입니다. 두 동물의 마릿수를 서로 바꾸면 '+(4*a+2*b)+'개입니다. 처음의 닭과 토끼는 각각 몇 마리입니까?','닭 '+a+'마리, 토끼 '+b+'마리',['두 경우를 더하면 한 마리당 다리가 6개입니다. '+6*n+'÷6='+n+'마리입니다.','전부 닭일 때보다 '+2*b+'개 많으므로 토끼는 '+b+'마리이고 나머지는 닭입니다.'])
  if(j===16)return emit('큰 스님은 한 명에 만두 '+r+'개, 작은 스님은 '+r+'명에 만두 한 개를 먹습니다. 모두 '+(a+r*b)+'명이 '+(r*a+b)+'개를 먹었다면 각각 몇 명입니까?','큰 스님 '+a+'명, 작은 스님 '+r*b+'명',['모두 큰 스님이면 '+(a+r*b)*r+'개입니다. '+r+'명씩 작은 스님으로 바꾸면 '+(r*r-1)+'개씩 줄어듭니다.',b*(r*r-1)+'÷'+(r*r-1)+'='+b+'묶음이므로 작은 스님은 '+b*r+'명입니다.'])
  const start=10+n*r
  return emit('두 친구가 각각 '+(start+2*a*r)+'번째와 '+start+'번째 계단에서 시작합니다. 이기면 '+r+'칸 오르고 지면 '+r+'칸 내려갑니다. 무승부 없이 '+(a+b*2)+'판 뒤 같은 계단에 섰습니다. 처음 아래에 있던 친구는 몇 번 이겼습니까?',n+'번',['한 판에 두 사람의 간격은 '+r*2+'칸 변합니다. 아래 친구는 '+a+'번 더 이겨야 합니다.','승수는 ('+(a+2*b)+'+'+a+')÷2='+n+'번입니다.'])
 }
 if(c===15){
  const k=rand(2,3+L),days=rand(6,16+6*L),step=rand(1,2+L)
  if(!j){
   const depth=t+(z+3)*k
   return emit('깊이가 '+depth+'m인 우물에서 개구리가 낮에 '+(t+k)+'m 올라가고 밤에 '+t+'m 미끄러집니다. 며칠째에 나옵니까?',z+3+'일째',['마지막 낮 전에는 '+(depth-t-k)+'m만 오르면 됩니다.','하루에 '+k+'m씩 올라 '+(z+2)+'일이 지난 다음 날 나옵니다.'])
  }
  if([2,6].includes(j)){
   const r=t+1,n=z+r*rand(2,7+4*L),q=Math.floor((n-1)/(r-1))
   return emit('빈 병 '+r+'개를 음료 한 병으로 바꿔 줍니다. 처음 '+n+'병을 사서 마시면 모두 몇 병까지 마실 수 있습니까? 빈 병을 빌릴 수 없습니다.',n+q+'병',['새 음료를 마시면 빈 병 하나가 다시 생겨 한 번에 '+(r-1)+'개씩 줄어듭니다.',q+'번 바꾸면 '+(n-q*(r-1))+'개가 남아 더 못 바꿉니다. '+n+'+'+q+'='+(n+q)+'병입니다.'])
  }
  if(j===8)return emit('어린이 '+t+'명이 사과 '+t+'개를 먹는 데 '+k+'분 걸립니다. 모두 같은 속도로 먹을 때 '+(z+5)+'명이 사과 '+(z+5)*step+'개를 먹으려면 몇 분 걸립니까?',step*k+'분',['한 명이 사과 하나를 먹는 시간은 '+k+'분입니다.','각자 '+step+'개씩 먹으므로 '+k+'×'+step+'='+k*step+'분입니다.'])
  const base='하루마다 '+k+'배로 자라는 풀이 있습니다. '
  if(j===1)return emit(base+days+'일째 병을 가득 채운다면 '+(days-step)+'일째에는 병의 얼마를 채웁니까?','1/'+k**step,['하루씩 거꾸로 가면 양이 '+k+'분의 1이 됩니다.',step+'일 전에는 전체의 1/'+k**step+'입니다.'])
  if(j===4)return emit(base+days+'일째 높이가 '+(t*k**step)+'cm라면 '+t+'cm였던 것은 며칠째입니까?',days-step+'일째',[t*k**step+'에서 '+k+'로 '+step+'번 나누면 '+t+'입니다.',days+'−'+step+'='+(days-step)+'일째입니다.'])
  return emit(base+'한 포기에서 시작하면 연못 전체를 덮는 데 '+days+'일이 걸립니다. '+(j===3?k**step+'포기로 시작하면 며칠 걸립니까?':(days-step)+'일 만에 덮으려면 몇 포기로 시작해야 합니까?'),j===3?days-step+'일':k**step+'포기',[k+'배씩 '+step+'일 동안 자라면 '+k**step+'배입니다.','처음부터 '+k**step+'포기라면 '+step+'일을 줄여 '+(days-step)+'일 걸립니다.'])
 }
 if(c===16){
  if(![3,6,8].includes(j))return spatial(j,L,rand,emit)
  if(j===8){
   const n=z+5+L*8
   return emit('위에서 본 꺾인 계단은 첫 단계에 양쪽 팔이 각각 2칸이고, 단계마다 양쪽 팔이 한 칸씩 길어집니다. 양 끝에서 1개부터 시작하여 꺾이는 공통 칸까지 한 개씩 높입니다. '+n+'단계의 쌓기나무 개수를 구하시오.',(n+1)**2+'개',['한 팔에 1부터 '+(n+1)+'까지 합하면 '+tri(n+1)+'개입니다.','꺾이는 칸을 한 번 빼면 '+tri(n+1)+'×2−'+(n+1)+'='+(n+1)**2+'개입니다.'],seq(3,2).map((q,i)=>seq(q).map(k=>rect(34+126*i+26*k,112,26,26)+label(47+126*i+26*k,131,q-k)+(!k?'':rect(34+126*i,112-k*26,26,26)+label(47+126*i,131-k*26,q-k))).join('')).join(''))
  }
  const a=rand(3,5)+L,b=rand(3,5)+L,h=rand(3,5)+L,x=a-2,y=b-2,q=h-2
  return emit('가로 '+a+'개, 세로 '+b+'개, 높이 '+h+'개로 빈틈없이 쌓은 직육면체의 겉면을 바닥까지 모두 칠했습니다. '+(j===6?'정확히 두 면이 칠해진 블록은 몇 개입니까?':'세 면, 두 면, 한 면, 어느 면도 칠해지지 않은 블록 수를 차례로 구하시오.'),j===6?4*(x+y+q)+'개':[8,4*(x+y+q),2*(x*y+y*q+x*q),x*y*q].join(', ')+'개',['꼭짓점 8개를 빼고 각 모서리의 안쪽만 셉니다.','두 면이 칠해진 블록은 4×('+x+'+'+y+'+'+q+')='+4*(x+y+q)+'개입니다.',...(j===6?[]:['각 면 안쪽은 2×('+x*y+'+'+y*q+'+'+x*q+')개, 속은 '+x+'×'+y+'×'+q+'개입니다.'])],block(a,b,h))
 }
 if(c===18){
  const k=L+2,holes=seq(k).map(()=>rand(1,5+L)),a=j===11?holes:holes.map((v,i)=>i===k-1?v:0)
  return emit('색종이를 한 번에 반씩 '+k+'번 접습니다. '+(j===11?'접을 때마다 차례로 '+a.join('개, ')+'개의 구멍을 뚫었습니다.':'마지막에 구멍을 '+a.at(-1)+'개 뚫었습니다.')+' 접는 선을 피했고 펼친 구멍은 겹치지 않습니다. 펼치면 구멍은 모두 몇 개입니까?',sum(a.map((v,i)=>v*2**(i+1)))+'개',['한 번 접을 때마다 겹 수가 두 배가 됩니다.',a.map((v,i)=>v+'×'+2**(i+1)).join(' + ')+'개입니다.'])
 }
 if(c===22||c===25&&j===10){
  const k=3+L,a=sample(seq(9,1),k),n=rand(14,34)+30*L
  if(j===13||c===22&&j===10){
   const base=j===13?2:3,m=4+L,target=rand(5,base**m-1),digits=target.toString(base).padStart(m,'0')
   if(j===13){
    const row=(v,y)=>seq(m).map(i=>rect(210-15*m+i*30,y,29,29,v&1<<(m-1-i)?'#183d51':'white')).join('')
    return emit('빈칸에서 시작해 맨 오른쪽 칸을 칠합니다. 칠해진 칸을 다시 칠할 때에는 그 칸을 지우고 바로 왼쪽 칸에 같은 규칙을 적용합니다. 그림은 처음 세 번의 모습입니다. '+target+'번째의 모습을 그리시오.',digits.replaceAll('0','□').replaceAll('1','■'),['오른쪽부터 각 칸은 1, 2, 4, 8, …을 나타냅니다.',[...digits].map((v,i)=>v+'×'+base**(m-1-i)).join('+')+'='+target+'이므로 1을 곱한 칸만 칠합니다.'],row(1,15)+row(2,66)+row(3,117))
   }
   return emit('일렬로 놓인 '+m+'칸에 오른쪽부터 돌을 한 개씩 놓습니다. 어느 칸이든 '+base+'개가 되면 그 칸의 돌을 모두 치우고 바로 왼쪽 칸에 하나를 놓습니다. 처음에 비어 있을 때 '+target+'번째까지 놓은 직후 각 칸의 돌 수를 왼쪽부터 쓰시오.',[...digits].join(', '),['오른쪽부터 한 칸씩 옮겨 갈 때마다 돌 한 개의 값이 '+base+'배가 됩니다.',[...digits].map((v,i)=>v+'×'+base**(m-1-i)).join('+')+'='+target])
  }
  return emit(a.join(', ')+', '+a.join(', ')+', …와 같이 반복할 때 처음부터 '+n+'번째까지의 합을 구하시오.',sum(a)*Math.floor(n/k)+sum(a.slice(0,n%k)),['한 마디 '+k+'개의 합은 '+sum(a)+'입니다.',n+'개는 '+Math.floor(n/k)+'마디와 '+n%k+'개입니다. '+sum(a)+'×'+Math.floor(n/k)+'+'+sum(a.slice(0,n%k))+'입니다.'])
 }
 if(c===23){
  if(j===7){
   const n=rand(6+2*L,10+L*3)
   let row=[1]
   for(let i=1;i<n;i++)row=seq(i+1).map(k=>(row[k-1]||0)+(row[k]||0))
   const col=rand(2,n-1)
   return emit('파스칼의 삼각형에서 1이 하나인 줄을 첫 줄이라 합니다. '+n+'번째 줄의 왼쪽에서 '+col+'번째 수는 얼마입니까?',row[col-1],['양 끝에는 1, 나머지에는 바로 위 두 수의 합을 씁니다.',n+'번째 줄은 '+row.join(', ')+'입니다.'])
  }
  const n=rand(10,36)+L*80
  return emit(seq(6).map(i=>z+i*t).join(', ')+', …와 같이 수를 늘어놓았습니다. '+n+'번째 수를 구하시오.',z+(n-1)*t,['이웃한 두 수를 비교하면 늘어난 수는 '+t+'입니다.',z+'에서 '+(n-1)+'번 늘어나므로 '+z+'+'+t+'×'+(n-1)+'='+(z+(n-1)*t)+'입니다.'])
 }
 if(c===24){
  const n=rand(6,17)+L*9,r=rand(2,3+L),p=rand(3,5+L)
  if([1,2,8].includes(j)){
   const sq=j===2,h=Math.floor(n/2),diff=sq?n:Math.ceil(n/2),white=sq?n%2:n%2===0
   if(j===8)return emit('첫 줄은 검은 돌 1개, 둘째 줄은 흰 돌 2개로 한 줄마다 한 개씩 늘리고 색을 바꿉니다. 흰 돌이 검은 돌보다 '+h+'개 많을 때 흰 돌은 몇 개입니까?',h*(h+1)+'개',['두 줄을 짝지을 때마다 흰 돌이 한 개 많습니다. 따라서 '+h+'쌍입니다.','흰 돌은 2부터 '+2*h+'까지 짝수의 합으로 '+h+'×'+(h+1)+'개입니다.'])
   return emit((sq?'흰 돌 한 개에서 시작해 아래와 오른쪽에 한 줄씩 덧붙여 정사각형을 만듭니다. 덧붙이는 색은 검은색과 흰색을 번갈아 씁니다.':'검은 돌 한 개로 시작하여 다음 줄마다 색을 바꾸고 한 개씩 늘립니다.')+' 첫 번째 모양은 돌 한 개입니다. '+n+'번째 모양은 어느 색이 몇 개 더 많습니까?',(white?'흰 돌 ':'검은 돌 ')+diff+'개',[sq?'새로 붙는 돌은 1, 3, 5, …개로 늘어나고 두 겹씩 짝지으면 2개 차이입니다.':'두 줄씩 짝지으면 한 개 차이입니다.',n%2?'첫 묶음을 남기고 둘째부터 짝지으면 1+'+h+'×'+(sq?2:1)+'='+diff+'입니다.':h+'쌍이므로 '+h+'×'+(sq?2:1)+'='+diff+'입니다.'])
  }
  if(j===3)return emit('끝가지 '+z+'개가 있습니다. 한 달마다 모든 끝가지가 각각 '+r+'갈래가 됩니다. '+p+'개월 후의 끝가지는 모두 몇 개입니까?',z*r**p+'개',['매달 바로 전 개수에 '+r+'을 곱합니다.',seq(p+1).map(i=>z*r**i).join(' → ')])
  if(j===4){const a=seq(p+1).map(i=>r**i);return emit('첫 번째에는 사각형 한 개를 그리고 다음부터 가장 안쪽 사각형마다 작은 사각형을 '+r+'개씩 서로 떨어지게 더 그립니다. '+(p+1)+'번째의 사각형은 모두 몇 개입니까?',sum(a)+'개',['더 그리는 개수는 매번 '+r+'배입니다.',a.join('+')+'='+sum(a)])}
  if(j===5)return emit('가운데 바둑돌 한 개에서 시작합니다. 두 번째부터는 매번 대각선 네 방향으로 돌을 한 개씩 더 놓습니다. '+n+'번째 모양의 돌은 몇 개입니까?',4*n-3+'개',['처음 한 개에서 네 개씩 '+(n-1)+'번 늘어납니다.','1+4×'+(n-1)+'='+(4*n-3)])
  if(j===9){const q=p+t,a=seq(q,1).map(tri);return emit('위에서부터 한 층에 1개, 1+2개, 1+2+3개, …씩 쌓습니다. 총 '+q+'층일 때 쌓기나무는 몇 개입니까?',sum(a)+'개',['아래로 내려갈 때마다 새 층의 개수는 층 번호만큼 늘어납니다.',a.join('+')+'='+sum(a)])}
  if(j===10)return emit('성냥개비로 가로와 세로가 각각 '+n+'칸인 정사각형 격자를 만듭니다. 이웃한 칸은 변을 공유합니다. 성냥개비가 몇 개 필요합니까?',2*n*(n+1)+'개',['가로선이 '+(n+1)+'줄이고 한 줄에 '+n+'개씩입니다.','세로도 같으므로 2×'+n+'×'+(n+1)+'='+2*n*(n+1)])
  return emit('네 선분으로 이루어진 M자를 서로 다른 높이에서 가로로 '+n+'번 자릅니다. 꼭짓점을 지나지 않도록 자르면 최대 몇 조각이 됩니까?',4*n+1+'조각',['네 선분을 모두 지나면 한 번에 네 조각씩 늘어납니다.','1+4×'+n+'='+(4*n+1)],'<path d="M120 140V20L210 115 300 20V140"/><path stroke-dasharray="5 5" d="M96 70H324"/>')
 }
 if(c===25){
  const n=rand(10,26)+L*20
  if(j===11){const a=seq(4+L).flatMap((_,i)=>[z+i,100-z-i]);return emit('다음을 계산하시오.\n'+(1000+z)+'−'+a.join('−'),1000+z-sum(a),['앞에서 두 수씩 묶으면 빼는 수의 합은 100입니다.',(1000+z)+'−100×'+a.length/2+'='+(1000+z-sum(a))])}
  if(j===7)return emit('다음을 계산하시오.\n'+4*n+'+'+(4*n-1)+'−'+(4*n-2)+'−'+(4*n-3)+'+…+4+3−2−1',4*n,['네 수씩 묶으면 각 묶음은 4입니다.',n+'묶음이므로 4×'+n+'='+4*n+'입니다.'])
  const a=j===6?t:1
  return emit('다음 합을 구하시오.\n'+[a,2*a,3*a,4*a].join('+')+'+…+'+a*n,a*tri(n),['수는 '+n+'개이고 양 끝의 합은 '+(a+a*n)+'입니다.',(a+a*n)+'×'+n+'÷2='+a*tri(n)])
 }
 if(c===26){
  const n=rand(5,12)+L*7,m=rand(3,4+L),all=pairs(n)
  if(j===2)return emit('부부 '+n+'쌍이 자신의 배우자를 제외한 모든 사람과 한 번씩 악수했습니다. 총 몇 번입니까?',pairs(2*n)-n+'번',['두 사람씩 고르면 '+2*n+'×'+(2*n-1)+'÷2='+pairs(2*n)+'가지입니다.','부부 '+n+'쌍을 뺍니다. '+pairs(2*n)+'−'+n+'='+(pairs(2*n)-n)])
  if(j===6){
   const xy=seq(n).map(i=>[210+70*Math.sin(i*2*Math.PI/n),82-70*Math.cos(i*2*Math.PI/n)].join(','))
   return emit('그림의 정'+n+'각형에 대각선을 모두 그으면 몇 개입니까?',all-n+'개',['한 꼭짓점에서는 자기 자신과 바로 옆 두 점을 제외한 '+(n-3)+'개를 잇습니다.','양 끝에서 한 번씩 세므로 '+n+'×'+(n-3)+'÷2='+(all-n)],'<polygon points="'+xy.join(' ')+'"/>')
  }
  if(j===9)return emit('씨름 대회에서 '+n*5+'명이 '+m+'명 남을 때까지 토너먼트를 한 뒤 남은 사람끼리 한 번씩 겨룹니다. 총 몇 경기입니까?',n*5-m+pairs(m)+'경기',['한 경기에서 한 명이 탈락하므로 '+(n*5-m)+'경기입니다.','남은 사람들의 '+pairs(m)+'경기를 더하면 '+(n*5-m+pairs(m))+'경기입니다.'])
  if(j===11)return emit('한 반 학생들이 다른 친구 모두에게 종이학을 한 개씩 줍니다. 한 명이 '+n+'개를 준비했다면 모두 몇 개를 준비합니까?',n*(n+1)+'개',['본인을 포함하면 '+(n+1)+'명입니다.',n+'×'+(n+1)+'='+n*(n+1)])
  if(j===12)return emit('점 '+n+'개 중 '+m+'개만 한 직선 위에 있고 이 경우 외에는 어떤 세 점도 한 직선 위에 없습니다. 두 점을 지나는 서로 다른 직선은 몇 개입니까?',all-pairs(m)+1+'개',['두 점을 고르는 방법은 '+all+'가지입니다.','같은 직선 '+pairs(m)+'개를 하나로 바꾸면 '+all+'−'+pairs(m)+'+1='+(all-pairs(m)+1)])
  const both=j===1||j===8
  return emit(j===0?n+'명이 서로 한 번씩 악수합니다. 한 사람이 한 횟수와 전체 악수 횟수를 차례로 구하시오.':j===3?'서로 다른 '+n+'개 점 중 두 개씩 이을 때 선분의 개수를 구하시오.':n+'팀이 서로 한 번씩 경기하는 리그'+(both?'와 한 팀이 남을 때까지 하는 토너먼트의 경기 수를 각각':'의 경기 수를')+' 구하시오.',j===0?[n-1,all].join(', '):both?[all,n-1].join(', '):all,['하나를 고정하면 짝을 고르는 방법은 '+(n-1)+'가지입니다.','같은 쌍을 두 번씩 세므로 '+n+'×'+(n-1)+'÷2='+all+'입니다.',...(both?['토너먼트는 한 경기마다 한 팀씩 탈락해 '+(n-1)+'경기입니다.']:[])])
 }
 if(c===27){
  const w=rand(2+L,5+L*2),h=rand(2,4+L),u=j===1||j===2?rand(1,w-1):0,v=rand(1,h-1)
  function count(a,b){const d=Array(a+1).fill(1);for(let i=1;i<=b;i++)for(let k=1;k<=a;k++)d[k]+=d[k-1];return d[a]}
  const all=count(w,h),x=count(u,v),y=count(w-u,h-v),via=x*y,r=j===1?via:j===2?all-via:all
  return emit('격자에서 오른쪽과 아래쪽으로만 움직입니다. A에서 '+(j===1?'P를 지나 ':j===2?'P를 피해 ':'')+'B까지 가는 길은 몇 가지입니까?',r+'가지',['첫 행과 첫 열은 각각 한 가지입니다. 각 교차점에는 위쪽과 왼쪽의 수를 더합니다.',...(u?['P까지 '+x+'가지, P부터 B까지 '+y+'가지로 P를 지나는 길은 '+via+'가지입니다.']:['B에 도착하는 길은 '+count(w-1,h)+'+'+count(w,h-1)+'='+all+'가지입니다.']),...(j===2?['전체 '+all+'가지에서 빼면 '+r+'가지입니다.']:[])],road(w,h,u,v))
 }
 if(c===28){
  const n=rand(6,18)+L*14,a=rand(1,j===4?n:2*n),b=a<=n?a+n:a-n
  return emit('학생들이 1번부터 번호순으로 같은 간격을 두고 둥글게 앉았습니다. '+(j===4?a+'번과 '+b+'번이 마주 보면 모두 몇 명입니까?':'모두 '+n*2+'명이라면 '+a+'번과 마주 보는 번호는 무엇입니까?'),j===4?n*2+'명':b+'번',['서로 마주 보는 두 자리는 반 바퀴 떨어져 있습니다.',j===4?'번호의 차가 '+n+'이므로 전체는 '+n+'×2='+2*n+'명입니다.':a+'번에서 '+n+'자리 옮기면 '+b+'번입니다.'])
 }
 throw Error('generator missing')
}

export {concepts,teach} from './lectures.js?v=lessons8'
