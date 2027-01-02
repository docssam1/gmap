import {seq,txt,line,poly,rect,at} from './sketch.js'
import {ring,circles,dice} from './round6geo.js'
import {patterns} from './round6logic.js'
const many=(n,f)=>seq(n).map(f).join('')
const sort=a=>a.sort((x,y)=>x-y)
function magic(j,L,r,sample,orig){
 if(j===5){
  let g=[2,7,6,9,5,1,4,3,8],t=orig?1:r(1,1+L*2),b=orig?0:r(1,8+L*10)
  if(!orig){
   for(let n=r(0,3);n--; )g=[6,3,0,7,4,1,8,5,2].map(i=>g[i])
   if(r(0,1))g=[2,1,0,5,4,3,8,7,6].map(i=>g[i])
  }
  g=g.map(x=>t*x+b)
  const given=i=>[3,5,8].includes(i)||(!L&&i===4),x=i=>145+i%3*65,y=i=>24+Math.floor(i/3)*58
  const f=line(145,24,275,140)+line(145,140,275,24)+many(3,i=>line(x(i),24,x(i),140)+line(145,y(i*3),275,y(i*3)))+many(9,i=>ring(x(i),y(i),21,'white')+(given(i)?txt(x(i),y(i)+5,g[i]):''))
  const s=g[4]*3,add=ids=>ids.map(i=>txt(x(i),y(i)+6,g[i],17)).join('')
  return ['같은 직선 위에 있는 세 수의 합이 모두 같도록 빈 원에 수를 써넣으시오. 위에서부터 한 줄씩 왼쪽부터 쓰시오.',g.filter((_,i)=>!given(i)).join(', '),
   ['가운데를 지나는 네 줄의 합은 전체 세 줄의 합에 가운데 수를 세 번 더한 값입니다. 따라서 한 줄의 합은 가운데 수의 3배입니다.',
   `가운데 수는 (${g[3]}＋${g[5]})÷2＝${g[4]}, 한 줄의 합은 ${s}입니다.`,
   `왼쪽 위는 ${s}−${g[4]}−${g[8]}＝${g[0]}, 오른쪽 위는 ${s}−${g[5]}−${g[8]}＝${g[2]}입니다. 나머지도 한 줄의 합에서 두 수를 뺍니다.`],
   f,[ring(210,82,22),(!L?'':add([4]))+txt(355,87,'한 줄 '+s),add([0,2,1,6,7])]]
 }
 let c=orig?1:r(1,5+L*3),b=orig?2:L===2?r(1,c+3):c+r(1,4),d=orig?4:b+r(1,6+L)
 const g=[c+d,b,c,d,c+b],nums=sort([...g])
 if(new Set(g).size!==5)return null
 const feasible=v=>nums.some(u=>nums.some(w=>u<w&&new Set([v,u,w,v+u,v+w]).size===5&&[v+u,v+w].every(x=>nums.includes(x))))
 if(nums.find(feasible)!==c)return null
 const s=c+d+b,total=nums.reduce((a,b)=>a+b),xs=[85,155,210,265,335]
 return [`다섯 수 ${nums.join(', ')}를 A부터 E까지 한 번씩 넣어 세 원 안의 합이 서로 같도록 하시오. B가 D보다 작을 때 그 합이 가장 커지도록 각 영역의 수를 구하시오.${L?'':' 단, C는 '+c+'입니다.'}`,
  g.map((x,i)=>'ABCDE'[i]+'='+x).join(', '),
  ['왼쪽 원과 오른쪽 원의 합을 더하면 C만 빠집니다. 한 원의 합을 가장 크게 하려면 가능한 가장 작은 C를 찾습니다.',
   '가운데 원과 양쪽 원을 비교하면 A＝C＋D, E＝B＋C입니다. '+(nums[0]<c?nums.filter(x=>x<c).join(', ')+'을 C에 넣으면 차가 C인 두 쌍이 남지 않습니다. ':'')+`C＝${c}이면 ${d}와 ${d+c}, ${b}와 ${b+c} 두 쌍을 만들 수 있습니다.`,
   `B가 작으므로 B＝${b}, D＝${d}입니다. 한 원의 합은 (${total}−${c})÷2＝${s}입니다.`],
  many(3,i=>ring(128+i*82,85,68))+many(5,i=>txt(xs[i],80,'ABCDE'[i])),
  [ring(210,75,14),txt(210,104,c),[0,1,3,4].map(i=>txt(xs[i],104,g[i])).join('')]]
}
function scale(x,y,w,a,b,tilt=0){
 const left=-w*.26,right=-left
 return at(x,y,poly([[-10,35],[0,0],[10,35]],'#d1e5eb')+line(-24,35,24,35)+line(left,tilt,right,-tilt)+ring(0,0,3,'#334857')+
  at(left,tilt,line(-w*.22,0,w*.22,0)+a)+at(right,-tilt,line(-w*.22,0,w*.22,0)+b))
}
function scales(j,L,r,sample,orig){
 if(j===12){
  const n=orig?4:r(2+L,4+2*L),a=orig?5:n+r(1,L+2),b=orig?2:r(2,L+2),u=orig?100:r(2,8+L)*[10,50,25][L],v=u*(a*b-1)
  return [`볼펜 ${n}자루와 연필 ${a}자루의 값이 같습니다. 볼펜 ${b}자루는 지우개 한 개보다 ${v}원 비싸고 연필 한 자루의 값은 지우개 ${n}개의 값과 같습니다. 볼펜 한 자루의 값은 얼마입니까?`,a*u+'원',
   [`볼펜 ${n}자루는 지우개 ${a}×${n}＝${a*n}개와 값이 같으므로 볼펜 한 자루는 지우개 ${a}개 값입니다.`,`볼펜 ${b}자루와 지우개 한 개의 차는 지우개 ${a*b-1}개 값이므로 한 개는 ${v}÷${a*b-1}＝${u}(원)입니다.`,`볼펜 한 자루는 ${u}×${a}＝${a*u}(원)입니다.`],
   txt(210,32,`볼펜 ${n}자루 ＝ 연필 ${a}자루`,18)+txt(210,110,`볼펜 ${b}자루 ＝ 지우개 1개 ＋ ${v}원`,17),
   [line(219,39,306,39)+txt(267,64,'지우개 '+a*n+'개'),line(56,117,158,117)+txt(108,144,'지우개 '+a*b+'개')]]
 }
 if(j===13){
  const [x,y,z]=orig?['배','사과','참외']:sample(['사과','배','참외','감','귤'],3)
  const a=orig?2:r(L,2+L),b=orig?1:r(0,L+1),l=orig?1:r(0,L+1),m=orig?1:r(0,L+1)
  const fruit=(s,i)=>at(i%2*40-20,-10-19*Math.floor(i/2),rect(-19,-9,38,18,{'배':'#f9e8af','사과':'#ffdad5','감':'#ffdfb9','참외':'#fff3ac','귤':'#ffe3ad'}[s])+txt(0,5,s,14))
  const pan=(u,v,z1)=>[...Array(u).fill(x),...Array(v).fill(y),...Array(z1).fill(z)].map(fruit).join('')
  return ['두 양팔저울 중 하나는 기울고 하나는 평형을 이루었습니다. 같은 종류의 과일은 무게가 같을 때, 무거운 과일부터 차례로 쓰시오.',[x,z,y].join(', '),
   [`오른쪽에서 같은 과일을 양쪽에서 빼면 ${x} 한 개＝${y} 한 개＋${z} 한 개입니다. 따라서 ${x} 한 개가 가장 무겁습니다.`,`왼쪽의 낮은 접시가 무겁습니다. 같은 과일을 빼면 ${x} 한 개와 ${z} 한 개가 ${y} 세 개보다 무겁습니다.`,`${x} 대신 ${y} 한 개와 ${z} 한 개를 놓고 ${y} 한 개씩 빼면 ${z} 두 개가 ${y} 두 개보다 무겁습니다.`],
    scale(103,100,194,pan(a+1,b,1),pan(a,b+3,0),9)+scale(317,100,194,pan(l+1,m,0),pan(l,m+1,1)),
    [line(231,101,402,101)+txt(317,150,x+'＝'+y+'＋'+z),line(13,110,93,110)+txt(103,150,x+'＋'+z+' ＞ '+y+' 3개')]]
 }
 const show=(a,b)=>scale(70+140*b,80,138,...a)
 if(j===6){
  const [a,b,c,d]=orig?['☆','○','□','◇']:sample(['☆','○','□','◇'],4)
  const k=orig?2:r(2,3+L),n=L+1
  const pan=s=>many(s.length,i=>txt((i%3-((Math.min(3,s.length-3*Math.floor(i/3))-1)/2))*18,-5-20*Math.floor(i/3),s[i],17))
  return ['세 양팔저울이 모두 평형을 이루었습니다. 무거운 추부터 차례로 쓰시오.',[d,c,a,b].join(', '),
   [`${a} 한 개는 ${b} ${k}개와 같아 더 무겁습니다.`,`${c} ${n}개는 ${a} ${n}개에 ${b} 한 개를 더한 무게이므로 ${c} 한 개가 ${a} 한 개보다 무겁습니다.`,`${d} 한 개는 ${c} 한 개와 ${b} 한 개를 합한 무게입니다.`],
   [[[a],[...b.repeat(k)]],[[...c.repeat(n)],[...a.repeat(n),b]],[[b,c],[d]]].map((p,i)=>show(p.map(pan),i)).join(''),
   [a+' ＞ '+b,c+' ＞ '+a,d+' ＞ '+c].map((t,i)=>line(70+i*140-56,80,70+i*140+56,80)+txt(70+i*140,144,t,19))]
 }
 const [a,b,c]=orig?[5,1,7]:sample(seq(5+L).map(i=>i+1),3),k=orig?10:r(1,4+L)*[1,5,15][L],s=(a+b+c)*k
 const stack=n=>many(n,i=>at((i%4)*13-24,-12*Math.floor(i/4),rect(0,-12,12,12,'#b8e1df')+poly([[0,-12],[4,-16],[16,-16],[12,-12]],'#effdfc')+poly([[12,-12],[16,-16],[16,-4],[12,0]],'#78acae')))
 const pairs=[a+b,b+c,c+a]
 return [`세 양팔저울은 모두 평형을 이룹니다. 쌓기나무 한 개의 무게가 ${k}g일 때 ☆, ○, □의 무게는 각각 몇 g입니까?`,`☆ ${c*k}g, ○ ${a*k}g, □ ${b*k}g`,
   [`쌓기나무는 차례로 ${pairs.join(', ')}개입니다. 세 저울의 추를 모두 더하면 모양마다 두 개씩입니다.`,`세 가지 추 한 개씩은 (${pairs.join('＋')})×${k}÷2＝${s}(g)입니다.`,`두 추의 무게를 차례로 빼면 ☆은 ${s}−${pairs[0]*k}＝${c*k}g, ○는 ${a*k}g, □는 ${b*k}g입니다.`],
   pairs.map((n,i)=>show([txt(0,-5,['○ □','□ ☆','☆ ○'][i],18),stack(n)],i)).join(''),
   [pairs.map((n,i)=>line(77+140*i,80,135+140*i,80)+txt(105+140*i,103,n*k+'g',13)).join(''),txt(210,150,'☆＋○＋□＝'+s+'g',19)]]
}
function tricks(j,L,r,sample,orig){
 if(j===7){
  const [p,s]=orig||r(0,1)?['아버지','아들']:['어머니','딸'],n=orig?3:r(3+(L===2?1:0),3+L),k=orig?1:r(1,4+L),gift=orig?'선물':sample(['선물','공책','모자','엽서','인형','수첩'],1)[0]
  const place=i=>210+(i-(n-1)/2)*76
  return [`${L?'한 가족이 함께 가게에 갔습니다.':'한 가족이 세대마다 한 명씩 모였습니다.'} 이 중 ${p}가 ${n-1}명이고 ${s}이 ${n-1}명입니다. 모두 ${gift}을 ${k}개씩 샀는데 총 ${n*k}개였습니다. 어떻게 가능한지 설명하시오.`.replace('모자을','모자를').replace('엽서을','엽서를'),
   `${n}대 ${n}명 중 가운데 ${n-2}명이 ${p} 역할과 ${s} 역할을 겸한다.`,
   [`실제 인원은 ${n*k}÷${k}＝${n}명입니다. 세대 순으로 한 줄에 놓습니다.`,`첫 사람부터 ${n-1}명은 바로 다음 사람의 ${p}입니다. 두 번째부터 ${n-1}명은 바로 앞 사람의 ${s}입니다.`,`가운데 ${n-2}명을 두 번 센 것입니다.`],
   txt(210,25,`${p} ${n-1}명　·　${s} ${n-1}명`,18)+txt(210,155,gift+' '+n*k+'개',18),
   [many(n,i=>ring(place(i),86,22)+txt(place(i),92,i+1)),line(place(0),56,place(n-2),56)+line(place(1),116,place(n-1),116),many(n-2,i=>ring(place(i+1),86,24))]]
 }
 const m=orig?3:r(3,3+L*2),k=m+2,t=orig?5:r(1+L*2,3+L*4),n=t*(k-1)+m,u=orig?200:r(1,4+L)*100,v=(2*n+1)*u
 return [`음료수 한 병은 ${2*u}원입니다. 빈 병 ${m}개를 주면 ${u}원을, 빈 병 ${k}개를 주면 음료수 한 병을 받습니다. ${v}원으로 최대 몇 병을 마실 수 있습니까?`,n+t+1+'병',
  [`처음 ${n}병을 사고 ${u}원이 남습니다. 빈 병 ${k}개로 한 병을 마시면 빈 병 하나가 돌아와 ${k-1}개씩 줄어듭니다.`,`한 병 값만큼 돈으로 바꾸려면 빈 병 ${2*m}개가 필요하므로 직접 교환이 유리합니다. ${t}번 바꾸면 ${n}−${k-1}×${t}＝${m}개가 남습니다.`,`남은 빈 병으로 받은 ${u}원과 남은 돈을 합해 한 병 더 삽니다. ${n}＋${t}＋1＝${n+t+1}(병)입니다.`],
  txt(210,24,'빈 병 교환소',18)+rect(35,42,350,94)+txt(210,75,`빈 병 ${m}개　→　${u}원`,18)+txt(210,113,`빈 병 ${k}개　→　음료수 1병`,18),
  [line(95,120,330,120)+txt(210,158,'한 번에 '+(k-1)+'개 감소'),txt(65,108,'×'+t),line(232,81,301,81)]]
}
function measure(j,L,r,sample,orig){
 if(j===4){
  const n=orig?5:r(4+L,6+L),k=orig?4:r(2+L,Math.min(n,3+L)),u=orig?1:r(1,2+L),max=i=>i*(2*n+1-i)/2
  const x=i=>30+(n-i)*234/(n-1)
  return [`추를 매단 곳에 적힌 무게의 합을 잴 수 있습니다. 같은 추 ${k}개 중 한 개 이상을 사용하여 잴 수 있는 무게는 모두 몇 가지입니까? 한 곳에 추는 한 개만 걸 수 있습니다.`,max(k)+'가지',
    [`눈금을 ${u}g씩 한 칸으로 봅니다. 큰 쪽부터 ${k}곳의 합은 ${seq(k).map(i=>(n-i)*u).join('＋')}＝${max(k)*u}(g)입니다.`,`작은 쪽부터 추를 놓고 맨 큰 추부터 한 칸씩 옮기면 중간 값도 모두 됩니다. 추 개수별 범위는 ${seq(k).map(i=>(i+1)*(i+2)/2*u+'~'+max(i+1)*u).join(', ')}g입니다.`,`따라서 ${max(k)*u}÷${u}＝${max(k)}(가지)입니다.`],
    rect(14,48,396,8,'#cbe3e8')+many(n,i=>ring(x(i+1),52,2)+txt(x(i+1),37,(i+1)*u+'g'))+poly([[300,56],[282,132],[318,132]],'#dae5ec')+line(378,56,378,86)+poly([[378,86],[349,111],[407,111]]),
   [many(k,i=>line(x(n-i),56,x(n-i),88)+rect(x(n-i)-10,88,20,24,'#e7f1ff')),txt(150,148,'최대 '+max(k)*u+'g')]]
 }
 const n=3+L,v=orig?[2,3,4,5]:sample(seq(5+L).map(i=>i+2),n),total=v.reduce((a,b)=>a+b)
 let prev=new Set(),seen=new Set(),ranges=[]
 for(const a of v){
  prev=new Set([a,...[...prev].flatMap(t=>[t+a,Math.abs(t-a)])])
  prev.forEach(t=>seen.add(t));ranges.push([...prev].sort((a,b)=>a-b).filter(Boolean).join(', '))
 }
 const missing=seq(total).map(i=>i+1).filter(i=>!seen.has(i))
 if(!missing.length||missing.length>7)return null
 let x=24,y=91,f='',ink=''
 for(const [i,t] of v.entries()){
  const X=x+372*t/total,Y=y+(i%2?1:-1)*116*t/total
  f+='<g stroke-width="4">'+line(x,y,X,Y)+'</g>'+ring(x,y,4,'white')+txt((x+X)/2,(y+Y)/2-12,t+'cm',14)
  ink+=line(x,y,X,Y)+txt((x+X)/2,(y+Y)/2+18,i+1,14)
  x=X;y=Y
 }
 return [`이어진 막대 중 연속한 몇 개를 골라 일직선으로 펴거나 접어 양 끝 사이의 거리를 잽니다. 막대 한 개도 사용할 수 있습니다. 1cm부터 ${total}cm까지 정수 중 잴 수 없는 길이를 모두 구하시오.`,missing.map(x=>x+'cm').join(', '),
  ['각 막대에서 끝나는 길이를 모읍니다. 새 막대 하나의 길이, 앞에서 얻은 각 길이와 새 길이의 합과 차를 적습니다.',ranges.map((q,i)=>i+1+'번 끝 → '+q).join('\n'),'위 목록에 한 번도 나오지 않은 길이를 찾습니다.'],f+ring(x,y,4,'white'),[ink,txt(210,164,'합 또는 차')]]
}
export function sixth(c,j,L,r,sample,orig=false){
 if(c===7)return magic(j,L,r,sample,orig)
 if(c===9)return dice(j,L,r,sample,orig)
 if(c===11)return circles(j,L,r,orig)
 if(c===14)return scales(j,L,r,sample,orig)
 if(c===15)return tricks(j,L,r,sample,orig)
 if(c===19)return measure(j,L,r,sample,orig)
 return patterns(c,j,L,r,sample,orig)
}
