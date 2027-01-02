import {txt,line,rect,seq,poly,at} from './sketch.js'
const paper='#f5f9ff',cut='#145d75',units=['삼','사','오','육','칠','팔','구','십','십일','십이','십삼','십사']
const polygon=n=>units[n-3]+'각형'
function unfold(j,L,r){
 const reverse=j===2,corners=j===6,F=corners?2:3
 const m=reverse?1:corners?(L===2?r(2,3):1):L===2?2:1
 const div=reverse?[4,6,8][L]:corners?5+L:8
 const nums=reverse?[r(1,div-1)]:seq(m).map(i=>corners?(i===m-1&&r(0,1)?div:m===1?r(1,div-1):r(i+1,i+2)+i):(m===1?r(1+L,6):i*4+r(1,3)))
 const step=40/div
 const O=[0,0],A=[-40,-40],B=[40,-40],C=[40,40],D=[-40,40],M=[-40,0],N=[0,-40]
 const square=[A,B,C,D]
 // Each panel is the surviving sheet. Reflect the cut, never the labels.
 const outlines=corners?[square,[A,B,C],[A,B,O]]:reverse?[square,[A,D,C],[O,A,D],[A,M,O]]:[square,[A,B,[40,0],M],[A,N,O,M],[A,M,O]]
 const mirrors=corners?[(x,y)=>[-y,-x],(x,y)=>[y,x]]:reverse?[(x,y)=>[x,-y],(x,y)=>[-y,-x],(x,y)=>[y,x]]:[(x,y)=>[y,x],(x,y)=>[-x,y],(x,y)=>[x,-y]]
 const hinges=corners?[[A,C],[B,O]]:reverse?[[A,C],[D,O],[M,O]]:[[M,[40,0]],[N,O],[A,O]]
 const stages=[nums.flatMap(n=>{
  const t=step*n
  if(reverse)return [[A,[-t,0]]]
  if(corners)return [-1,1].map(d=>[[d*(40-t),-40],[d*(40-t/2),-40+t/2]])
  return [[O,[-40,-t]]]
 })]
 for(const reflect of mirrors){
  const last=stages.at(-1)
  stages.push([...last,...last.map(seg=>seg.map(p=>reflect(...p)))])
 }
 const panel=(i,z)=>at(49+i*(320/F),78,z)
 const marks=k=>panel(F-k,'<g stroke-width="1.25">'+stages[k].map(([a,b])=>line(...a,...b,k===0)).join('')+'</g>')
 let f=outlines.map((shape,i)=>panel(i,poly(shape,paper)+(i<F?'<g stroke="#8198ae">'+line(...hinges[i].flat(),true)+'</g>':'')+txt(0,66,i?i+'번 접기':'처음',13))+(i?txt(49+(i-.5)*320/F,79,'→'):'')).join('')
 if(reverse){
  // Show only the outline of the finished star on the original square.
  const t=step*nums[0]
  f+=panel(0,poly([A,[0,-t],B,[t,0],C,[0,t],D,[-t,0]], '#c5e9ed')+'<g stroke="#849bad" stroke-width="0.85">'+line(-40,0,0,0,true)+seq(div-1).map(i=>line(-step*(i+1),-2,-step*(i+1),2)).join('')+'</g>')+panel(3,seq(div-1).map(i=>line(-step*(i+1),-3,-step*(i+1),3)).join(''))
 }else f+='<g stroke="'+cut+'" stroke-width="2">'+marks(0)+'</g>'
 const ink=seq(F).map(i=>marks(reverse?F-i-1:i+1))
 const intro='정사각형을 그림처럼 '+F+'번 접었습니다. '
 if(reverse)return [intro+'잘라서 펼친 모양이 왼쪽 별입니다. 마지막 그림에 자른 선을 그리시오. 두 그림의 눈금 간격은 같습니다.',
 '왼쪽 위 꼭짓점에서 밑변 오른쪽 끝으로부터 '+nums[0]+'칸인 점까지',
 ['별에서 왼쪽 아래 절반을 남겨요. 접는 선 양쪽의 모양이 포개져요.','다시 왼쪽 삼각형만 남기면 두 선이 한 점에서 만나요.','위쪽 반만 남기면 별의 꼭짓점에서 오목한 곳으로 이은 선 하나가 돼요. 밑변을 오른쪽부터 세어 봐요.'],f,ink]
 const p=intro+'마지막 그림의 진한 점선을 따라 모두 자른 뒤 펼치면 '+(L===0?(corners?'삼각형과 가운데 도형은 각각':'삼각형과 사각형은'):'어떤 도형이')+' 몇 개씩 생깁니까?'
 if(corners){
  const full=nums.at(-1)===div
  return [p,'직각이등변삼각형 4개, '+(m>1?'사다리꼴 '+4*(m-1)+'개, ':'')+(full?'정사각형':'팔각형')+' 1개',
  ['접은 선을 거울처럼 보고 점선을 반대편으로 이어요. 모서리마다 가장 작은 조각은 직각이등변삼각형이에요.',
  '한 번 더 펴면 네 귀가 같아요. '+(m>1?'평행한 자른 선 사이에는 한 귀에 사다리꼴이 '+(m-1)+'개씩 생겨요. ':'')+(full?'가장 안쪽 선이 변의 가운데에서 만나 가운데는 정사각형이에요.':'원래 변도 네 군데 남아 가운데는 변이 여덟 개예요.')],f,ink]
 }
 return [p,'삼각형 '+4*(2*m-1)+'개, 사각형 4개',
 ['대각선을 펴면 꼭짓점 양쪽에 선이 '+m+'개씩 있어요. 꼭짓점이 있는 조각은 사각형이에요.',
 '세로선을 펴면 한 변에 닿는 자른 선이 '+2*m+'개예요. 이웃한 두 선 사이에 삼각형이 '+(2*m-1)+'개 생겨요.',
 '가로선도 펴요. 네 변의 삼각형은 '+(2*m-1)+'×4개, 네 귀의 사각형은 4개예요.'],f,ink]
}
function layers(L,r,sample){
 const n=[5,8,8][L],names=sample([...'가나다라마바사아'].slice(0,n),n),k=[1,1,r(2,4)][L]
 const back=r(0,1),pt=i=>[back?324-i*292/(n-1):20+i*292/(n-1),5+i*65/(n-1)]
 const f=names.map((t,i)=>at(...pt(i),rect(0,0,83,83,['#fef0d0','#e7f2fc','#e3f6ed'][i%3])+txt(back?65:18,31,t))).join('')
 const ink=names.map((_,i)=>at(...pt(i),txt(back?65:18,65,n-i)))
 return ['같은 크기의 정사각형 색종이 '+n+'장을 겹쳐 놓았습니다. '+(k===1?'맨 아래에 있는':'아래에서 '+k+'번째인')+' 색종이의 글자를 쓰시오.',names[k-1],
 ['네 변이 모두 보이는 '+names.at(-1)+'부터 위에 놓인 순서대로 번호를 써요.','위부터 '+names.slice().reverse().join(' → ')+' 순서예요. 아래에서 '+k+'번째는 위에서 '+(n-k+1)+'번째예요.'],f,[ink.at(-1),ink.slice(0,-1).join('')]]
}
function limit(L,r,sample){
 const n=r(5+L,7+L),p=seq(n).map(i=>[58*Math.sin(i*2*Math.PI/n),-58*Math.cos(i*2*Math.PI/n)])
 const edge=i=>p[i].map((x,k)=>(x+p[(i+1)%n][k])/2)
 const h=Math.max(...p.map(a=>a[1])),base=poly(p,paper)+line(0,-58,0,h,true)
 const opts=sample([n+1,n+2,n+3+r(0,L)],3)
 const f=at(78,73,base)+opts.map((v,i)=>txt(262,39+i*41,'①②③'[i]+'　'+polygon(v))).join('')
 return ['정'+polygon(n)+'을 점선으로 반 접고 직선으로 한 번 자릅니다. 펼쳤을 때 중심이 들어 있는 조각이 볼록한 다각형이라면 다음 중 될 수 없는 것은 어느 것입니까?',
 polygon(Math.max(...opts)),['위 꼭짓점 하나를 잘라 내면 변이 하나 늘어 '+polygon(n+1)+'이 돼요.',
 '양쪽 귀를 똑같이 자르면 변이 두 개 늘어 '+polygon(n+2)+'이 돼요. 펼쳐도 새 직선은 두 개뿐이라 변은 '+(n+2)+'개까지예요.'],
 f,[at(78,73,line(...edge(n-1),...edge(0),true)),at(78,73,line(...edge(0),...edge(1),true)+line(...edge(n-1),...edge(n-2),true))]]
}
function creases(L,r){
 const w=r(L===1?2:2+L,4+L),h=L===0?1:L===1?2:r(3,4),d=Math.min(234/w,130/h)
 const x=148,y=76-h*d/2
 const diamond=(a,b,s)=>at(x+a*d,y+b*d,poly([[0,s*d/2],[s*d/2,0],[s*d,s*d/2],[s*d/2,s*d]]))
 let f=rect(26,43,66,66,paper)+poly([[59,43],[92,76],[59,109],[26,76]])+txt(59,132,'접은 한 칸',13)+txt(120,82,'→')+rect(x,y,w*d,h*d)
 for(let i=1;i<w;i++)f+=line(x+i*d,y,x+i*d,y+h*d,true)
 for(let i=1;i<h;i++)f+=line(x,y+i*d,x+w*d,y+i*d,true)
 const upright=[],tilted=[]
 for(let s=1;s<=Math.min(w,h);s++){
  upright.push((w-s+1)*(h-s+1))
  // The top vertex lies at a grid-edge midpoint, never a grid intersection.
  let count=0
  for(let a=0;a<=2*(w-s);a++)for(let b=0;b<=2*(h-s);b++)if((a+b+s)%2)count++
  tilted.push(count)
 }
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const grid=seq(w*h).map(i=>diamond(i%w,Math.floor(i/w),1)).join('')
 return ['가로 '+w+'칸, 세로 '+h+'칸인 종이를 점선대로 접어 정사각형 한 칸으로 포갭니다. 네 귀를 중심에 맞춰 접고 모두 폅니다. 테두리와 접은 자국에서 찾을 수 있는 정사각형은 모두 몇 개입니까?',
 (sum(upright)+sum(tilted))+'개',['한 칸마다 네 변의 가운데를 이은 정사각형이 생겨요. 똑바른 정사각형은 작은 것부터 '+upright.join('＋')+'개예요.',
 '기울어진 것은 맨 위 꼭짓점이 가로선 또는 세로선의 중점에 와요. 가로 폭이 1칸부터 '+Math.min(w,h)+'칸까지 차례로 '+tilted.join('＋')+'개예요.',
 '두 방향을 합쳐 '+sum(upright)+'＋'+sum(tilted)+'＝'+(sum(upright)+sum(tilted))+'개예요.'],f,['<g stroke-width="1.2">'+grid+'</g>',(h>1?diamond(.5,.5,1):diamond(0,0,1))+(w>2&&h>=2?'<g stroke="#215baa">'+diamond(.5,0,2)+'</g>':'')]]
}
export function folds(j,L,r,sample){
 if(j===4)return layers(L,r,sample)
 if(j===10)return limit(L,r,sample)
 if(j===12)return creases(L,r)
 return unfold(j,L,r)
}
