import {txt,line,rect,seq,poly,at} from './sketch.js'
const navy='#274762',marks='①②③④⑤⑥⑦⑧⑨',labels='㉠㉡㉢㉣'
const name=['원','','','삼각형','사각형','오각형','육각형','칠각형','팔각형']
const styles=['빈','세로로 나눈','색칠한']
function icon(n,h=0,d=17){
 const fill=h===2?navy:'white'
 const p=seq(n).map(i=>[d*Math.sin(2*Math.PI*i/n),-d*Math.cos(2*Math.PI*i/n)])
 const edge=n?poly(p,fill):'<circle r="'+d+'" fill="'+fill+'"/>'
 return edge+(h===1?line(0,-d,0,n%2?d*Math.cos(Math.PI/n):d):'')
}
const arrow=txt(0,5,'→',20)
function pair(L,r,sample){
 const [a,b]=sample([0,3,4,5,6],2),side=r(0,1)?1:-1
 const sym=(n,s,h)=>icon(n,0,32)+at(0,n===3?2:0,icon(n,h,13))+'<circle cx="'+s*39+'" cy="0" r="4" fill="'+navy+'"/>'
 const change=L!==0,flip=L!==1
 const f=at(37,79,sym(a,side,0))+at(95,79,arrow)+at(154,79,sym(a,flip?-side:side,+change*2))+at(214,79,txt(0,7,'∷',18))+at(274,79,sym(b,side,0))+at(330,79,arrow)+rect(339,35,92,88)
 return ['왼쪽 두 그림의 관계와 같도록 빈칸에 알맞은 그림을 그리시오.',
 (change?'안쪽을 칠한':'속이 빈')+' '+name[b]+' 두 겹'+', '+((flip?-side:side)>0?'오른쪽':'왼쪽')+' 점',
 [change?'안쪽 도형만 색칠했어요.':'두 도형의 안쪽은 그대로 비어 있어요.',(flip?'점은 반대쪽으로 옮겨요.':'점의 위치는 그대로예요.')+' 오른쪽 그림에도 같은 규칙을 써요.'],f,[line(137,119,171,119),at(385,79,sym(b,flip?-side:side,+change*2))]]
}
function curves(a,b){
 const q=t=>[0,-14,14][t]
 return '<path d="M-14 -14 Q0 '+(-14-q(b))+' 14 -14 Q'+(14+q(a))+' 0 14 14 Q0 '+(14+q(b))+' -14 14 Q'+(-14-q(a))+' 0 -14 -14Z"/>'
}
function matrix(j,L,r,sample){
 const nested=j===6,dual=j===13,bend=j===10
 const row=sample([0,1,2],3),col=sample([0,1,2],3)
 const shapes=sample(nested||dual?[0,3,4]:[3,4,5,6],3)
 const shift=r(0,2),delta=r(0,2),sign=r(1,2)
 const ids=sample([0,1,2],3).map((a,i)=>3*a+((i+shift)%3)).slice(0,L+1).sort((a,b)=>a-b)
 const edge=['곧음','오목','볼록'],ans=[],ink=[]
 let f=''
 for(const t of dual?[0,1,2]:[2]){
  const d=dual?43:56,x=dual?6+t*144:126,y=dual?15:-5
  f+=rect(x,y,d*3,d*3)
  for(let i=1;i<3;i++)f+=line(x,y+i*d,x+3*d,y+i*d)+line(x+i*d,y,x+i*d,y+3*d)
  for(let i of seq(9)){
   const u=Math.floor(i/3),v=i%3,atCell=z=>at(x+d*(v+.5),y+d*(u+.5),z)
   const a=row[u],b=col[v],n=shapes[nested||dual?(a+sign*b)%3:a],k=shapes[(a+(3-sign)*b+delta)%3]
   const h=dual?(a+(3-sign)*b+delta)%3:nested?+((a+b+delta)%3===0)*2:b
   const z=bend?curves(a,b):nested?icon(n,0,24)+at(0,0,icon(k,h,9)):icon(t===1?0:n,t===0?0:h,dual?15:19)
   const pos=ids.indexOf(i)
   if(t!==2||pos<0){f+=atCell(z);continue}
   f+=atCell(txt(0,6,labels[pos],16))
   ans.push(labels[pos]+' '+(bend?'좌우 '+edge[a]+'·위아래 '+edge[b]:(nested?name[n]+' 안에 ':'')+styles[h]+' '+name[nested?k:n]))
   ink.push(atCell(rect(1-d/2,1-d/2,d-2,d-2,'white').replace('<rect','<rect stroke="none"')+z))
  }
 }
 return [dual?'왼쪽 두 표의 같은 위치에 있는 두 규칙을 함께 적용하여 오른쪽 빈칸을 완성하시오.':'가로와 세로의 규칙을 찾아 빈칸에 알맞은 도형을 그리시오.',ans.join(', '),[
 bend?'한 줄에서 왼쪽과 오른쪽 변의 굽은 방향을 살펴보세요.':dual?'첫 표에서 같은 자리에 있는 도형의 모양을 찾아요.':nested?'가로와 세로에 바깥 모양이 세 종류씩 한 번씩 나와요. 안쪽 모양도 따로 보세요.':'가로줄마다 같은 모양이 놓여 있어요.',
 bend?'같은 세로줄의 위아래 변을 옮겨 그려 네 변을 완성해요.':dual?'둘째 표의 같은 자리에서 칠하는 방법을 가져와요.':nested?'안쪽도 각 줄에 세 모양이 한 번씩 나오고, 각 줄에서 한 칸만 칠해져요.':'세로줄에서 나누거나 색칠한 방법을 찾아 같은 모양에 적용해요.'
 ],f,[ink[0],ink.slice(1).join('')]]
}
function classify(L,r,sample){
 const n=r(3+L,5+L)
 const tile=(x,y,k)=>{
  const d=60,N=k===3?n+1:n
  let z=rect(-30,-24,60,48)
  for(let i=1;i<N;i++){
   const a=-30+d*i/N+(k===2&&i===1?(6-L):0)
   z+=k===0?line(-30,-24+48*i/N,30,-24+48*i/N):line(a,-24,a,24)
  }
  return at(x,y,z)
 }
 const both=sample([0,1,2,3],2)
 let f=txt(46,47,'AB')+txt(46,129,'AB 아님',13)+tile(124,42,0)+tile(206,42,1)+tile(124,122,2)+tile(206,122,3)
 const ink=[]
 both.forEach((k,i)=>{
  const x=320,y=42+i*80
  // Rotate the strip pattern by reflecting the offset. Keep the classification axis fixed.
  const w=L===0?tile(x,y,k):at(x,y,'<g transform="scale(-1 1)">'+tile(0,0,k)+'</g>')
  f+=w+txt(379,y+4,labels[i])
  ink.push(line(x,y-31,x,y+31,true)+txt(403,y+5,k<2?'○':'×'))
 })
 return ['AB인 그림과 아닌 그림을 비교하시오. 나눈 부분의 수와 좌우 모양을 기준으로 ㉠, ㉡이 각각 AB인지 판단하시오.',
 both.map((x,i)=>labels[i]+(x<2?' AB':' AB 아님')).join(', '),['AB는 '+n+'부분으로 나뉘고 가운데 세로선을 따라 접으면 선이 겹쳐요.','두 조건을 모두 확인해요. '+both.map((k,i)=>labels[i]+(k<2?'은 두 조건을 만족해요.':k===2?'은 좌우가 달라요.':'은 '+(n+1)+'부분이에요.')).join(' ')],f,ink]
}
function odd(L,r){
 const n=[4,6,8][L],bad=r(0,n-1)
 let f='',ink=''
 const cols=n===6?3:4
 for(let i=0;i<n;i++){
  const x=210+(i%cols-(cols-1)/2)*103,y=n===4?76:36+82*Math.floor(i/cols)
  const tilt=15*r(-L,L),turn=z=>at(x,y,'<g transform="rotate('+tilt+')">'+z+'</g>')
  const wide=r(15,19)
  const shape=poly([[(bad===i?9:0),-24],[wide,17],[-wide,17]],paperColor)
  f+=txt(x-43,y+4,marks[i])+turn(shape)
  ink+=i===bad?at(x,y,'<circle r="33"/>'):turn(line(0,-30,0,26,true))
 }
 return ['다음 중 하나만 라구가 아닙니다. 라구가 아닌 것을 고르시오.',marks[bad],['꼭짓점에서 맞은편 변의 가운데까지 접는 선을 그어 보세요.','두 변의 길이가 같으면 접었을 때 포개져요. '+marks[bad]+'만 세 변의 길이가 모두 달라요.'],f,[ink]]
}
const paperColor='#e5f2fa'
function options(L,r,sample){
 const n=r(4,6),k=r(4,7),d=r(1,3),e=r(1,3),h=r(0,1)
 const badge=([a,b,t])=>icon(a,t*2,24)+seq(b).map(i=>'<circle cx="'+(i-(b-1)/2)*7+'" cy="0" r="2.4" stroke="none" fill="'+(t?'white':navy)+'"/>').join('')
 const correct=[k,e,h],opts=sample([correct,[k-1,e,h],[k,e+1,h],[k,e,1-h],[k+1,e,1-h]].slice(0,3+L),3+L)
 const f=at(42,38,badge([n,d,1]))+at(94,38,arrow)+at(145,38,badge([n-1,d+1,0]))+txt(208,43,'∷')+rect(241,11,54,54)+at(321,38,arrow)+at(374,38,badge([k-1,e+1,1-h]))+opts.map((v,i)=>at(45+82*i,121,txt(-36,6,marks[i])+badge(v))).join('')
 const ix=opts.indexOf(correct)
 return ['윗줄 왼쪽과 같은 관계가 되도록 빈칸에 들어갈 도형을 보기에서 고르시오.',marks[ix],['왼쪽에서 오른쪽으로 가면 변은 하나 줄고 점은 하나 늘어요. 바탕색도 바뀌어요.','거꾸로 보면 변은 '+k+'개, 점은 '+e+'개이고 바탕은 '+(h?'짙은색':'흰색')+'이에요.'],f,[at(268,38,badge(correct)),at(45+82*ix,121,'<circle r="29"/>')]]
}
export function analogies(j,L,r,sample){
 if(j===0)return pair(L,r,sample)
 if(j===2)return classify(L,r,sample)
 if(j===8)return odd(L,r)
 if(j===12)return options(L,r,sample)
 return matrix(j,L,r,sample)
}
