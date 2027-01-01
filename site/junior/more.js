const range=n=>Array.from({length:n},(_,i)=>i)
const sum=a=>a.reduce((x,y)=>x+y,0)
const txt=(x,y,v)=>`<text x="${x}" y="${y}" font-size="16">${v}</text>`
const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`
const rect=(x,y,w,h,fill='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const join=p=>'<polygon points="'+p.join(' ')+'"/>'
const nums=s=>[...String(s)].map(Number)
const uses={
 4:[3,4,9,16],5:[0,2,3,4,5,7,8,10,11,12,13,14,15],7:[2,6,11,12,13],
 11:[0,1,2,3,4,6,10,13,14],14:[0,1,2,3,4,5,7,8,9,10,11,15],
 15:[12],17:[0,11],19:[2,3,5,7,8,10],20:[2,4,5,8,10,11,13],
 22:[0,1],23:[5,8,10,13],24:[0],25:[1,2,13],26:[7,10],28:[0,2],29:[1,2,3,6,7,8]
}
export const hasExtra=(c,j)=>!!uses[c]?.includes(j)
export function extra(c,j,L,rand,emit,sample){
 const a=rand(2,8)+L*6,b=rand(2,6)+L*3,r=rand(2,4+L),t=rand(2,5+L),n=a+b
 if(c===4){
  if(j===4){
   const k=rand(1,3+L),d=r*k
   return emit('서로 다른 자연수를 나타냅니다. '+(d-1)+'보다 크고 '+(d+r)+'보다 작은 △를 이용해 ●를 구하시오.\n'+Array(r).fill('□').join('+')+'=△, △+△=☆, ☆+△+□=●',d*3+k,['△는 '+r+'의 배수이므로 '+d+'입니다. □는 '+k+'입니다.','☆는 '+2*d+'이므로 ●는 '+2*d+'+'+d+'+'+k+'='+(3*d+k)])
  }
  const v=sample(range(9+6*L).map(x=>x+1),3),sign=['○','△','□']
  const board=[[0,0,0],[0,1,1],[1,1,2]],rows=board.map(row=>sum(row.map(i=>v[i]))),cols=range(3).map(k=>sum(board.map(row=>v[row[k]])))
  const f=board.map((row,y)=>row.map((i,x)=>rect(127+x*42,3+y*39,42,39)+txt(148+x*42,28+y*39,sign[i])).join('')+txt(279,28+y*39,rows[y])).join('')+cols.map((v,x)=>txt(148+x*42,146,j===9&&x!==2?v:'?')).join('')
  return emit('같은 도형은 같은 수입니다. 각 줄의 합을 오른쪽과 아래에 적었습니다. '+(j===3?'아래의 ?에 들어갈 수를 왼쪽부터 쓰시오.':j===9?'?에 들어갈 수를 구하시오.':'?에 들어갈 수의 합을 구하시오.'),j===3?cols.join(', '):j===9?cols[2]:sum(cols),['첫 줄에서 ○='+rows[0]+'÷3='+v[0]+', 둘째 줄에서 △=('+rows[1]+'−'+v[0]+')÷2='+v[1]+'입니다.','마지막 줄에서 □='+v[2]+'입니다. 세로로 더하면 '+cols.join(', ')+'입니다.'+(j===16?' 합은 '+sum(cols)+'입니다.':'')],f)
 }
 if(c===5){
  if([2,3,7,12].includes(j)){
   const lens=j===12?[3,3,3]:j===2?[1,2,2]:j===3?[2,1,1]:[2,2]
   const target=j===12?rand(1550,2550):j===2?rand(200,207):j===3?rand(110,117):rand(109,198)
   const ways=[]
   function visit(pos,left,totals){
    if(!left&&pos===Math.max(...lens)){ways.push(totals);return}
    if(pos>=Math.max(...lens))return
    const lo=lens.filter(x=>x===pos+1&&x>1).length,hi=lens.filter(x=>x>pos).length*9
    for(let d=left%10;d<=Math.min(hi,left);d+=10)if(d>=lo)visit(pos+1,(left-d)/10,[...totals,d])
   }
   visit(0,target,[])
   if(!ways.length||j!==12&&new Set(ways.map(sum)).size>1)return null
   const best=ways.sort((x,y)=>sum(y)-sum(x))[0]
   return emit(lens.map(k=>'□'.repeat(k)).join(' + ')+' = '+target+'입니다. 맨 앞자리는 0이 아닙니다. □ 안 숫자의 합'+(j===12?'의 최댓값':'')+'을 구하시오.',sum(best),['일의 자리부터 합의 끝 숫자를 맞춥니다. 각 자리의 합에서 받아올린 수는 다음 자리에서 빼고 생각합니다.',(j===12?'가능한 자리별 합을 비교하면 '+ways.map(v=>'('+v.join(',')+')').join(', ')+'입니다. ':'')+'일의 자리부터 합하면 '+best.join('+')+'='+sum(best)+'입니다.'])
  }
  if(j===14||j===15){
   const rev=x=>10*(x%10)+Math.floor(x/10),prod=rand(11,21+12*L)*rand(11,22+15*L)
   const pairs=range(90).map(k=>k+10).filter(k=>prod%k===0&&k*k<=prod&&prod/k<100&&(j!==14||k%10&&(prod/k)%10)).map(x=>[x,prod/x])
   if(!pairs.length||j===14&&pairs.length!==1||j===15&&pairs.length<2)return null
   const [x,y]=pairs[0],s=pairs.map(z=>sum(nums(z.join(''))))
   return emit(j===14?'두 자리 수 두 개의 십의 자리와 일의 자리를 각각 맞바꾸어 두 자리 수 두 개를 만들고 곱했더니 '+prod+'이었습니다. 원래 두 수의 곱을 구하시오.':'□□ × □□ = '+prod+'입니다. 네 숫자의 합이 가장 클 때의 값을 구하시오. 단, 두 수는 모두 두 자리입니다.',j===14?rev(x)*rev(y):Math.max(...s),['두 자리 인수끼리의 곱은 '+pairs.map(v=>v.join('×')).join(', ')+'입니다.',j===14?'자리를 되돌리면 '+rev(x)+'×'+rev(y)+'='+rev(x)*rev(y):'각 경우의 숫자 합은 '+s.join(', ')+'이며 가장 큰 값은 '+Math.max(...s)+'입니다.'])
  }
  const multi=![0,8,11].includes(j),div=j===11
  const x=rand(100,499+L*200),y=div?r:multi?rand(12,35+L*28):rand(102,489),z=multi||div?x*y:x+y
  const parts=div?[z,y,x]:[x,y,z],op=div?'÷':multi?'×':'+'
  const hidden=[String(parts[0]).length-1,0,multi||div?L%2:1],pat=parts.map((x,i)=>[...String(x)].map((d,k)=>k===hidden[i]?'□':d).join(''))
  const hits=[]
  for(let g=0;g<10;g++)for(let h=1;h<10;h++){
   const A=+pat[0].replace('□',g),B=+pat[1].replace('□',h),C=multi?A*B:div?A/B:A+B
   if(Number.isInteger(C)&&String(C).length===pat[2].length&&[...pat[2]].every((s,i)=>s==='□'||String(C)[i]===s))hits.push([A,B,C])
  }
  if(hits.length!==1)return null
  const vals=parts.map((v,i)=>+String(v)[hidden[i]])
  return emit(pat[0]+' '+op+' '+pat[1]+' = '+pat[2]+'\n각 □에 숫자 하나씩 넣습니다. 맨 앞은 0이 될 수 없습니다. '+(j===8?'넣을 숫자의 합을 구하시오.':'식을 완성하시오.'),j===8?sum(vals):parts[0]+op+parts[1]+'='+parts[2],['첫 수의 끝자리에는 0부터 9, 둘째 수의 첫자리에는 1부터 9까지 넣을 수 있습니다. 결과의 자릿수와 드러난 숫자를 함께 비교합니다.',parts[0]+op+parts[1]+'='+parts[2]+'만 맞습니다. 넣은 숫자는 '+vals.join(', ')+'입니다.'+(j===8?' 합은 '+sum(vals)+'입니다.':'')])
 }
 if(c===7){
  if(j===13){
   const f=[[210,8],[170,56],[130,104],[90,152],[170,152],[250,152],[330,152],[290,104],[250,56]].map(([x,y])=>circle(x,y,13)).join('')
   return emit(a+'부터 '+(a+8)+'까지 한 번씩 넣어 삼각형의 세 변의 합을 같게 만듭니다. 한 변의 합의 최솟값과 최댓값을 구하시오.',(4*a+13)+', '+(4*a+19),['세 변의 합에는 꼭짓점만 두 번 들어갑니다. 작은 세 수 또는 큰 세 수를 꼭짓점에 둡니다.','1~9에서는 꼭짓점 1,2,3에 각 변의 나머지는 (5,9), (4,8), (6,7)로 합이 17입니다. 각 수를 10에서 빼면 23입니다.','각 칸이 '+(a-1)+'씩 커졌으므로 한 변에는 '+4*(a-1)+'을 더합니다.'],f)
  }
  const square=j===12?[8,1,6,3,5,7,4,9,2]:[16,2,3,13,5,11,10,8,9,7,6,12,4,14,15,1]
  const size=Math.sqrt(square.length),v=square.map(x=>x+a-1),mask=j===11?[0,5,10,15,1,6,11]:j===12?[0,5]:[0,6,9]
  const f=v.map((x,i)=>rect(134+i%size*38,5+Math.floor(i/size)*38,38,38)+txt(153+i%size*38,30+Math.floor(i/size)*38,mask.includes(i)?j===11||i===9||i===5?'':i===0?'A':'B':x)).join('')
  const s=sum(v)/size
  return emit('가로, 세로, 두 대각선의 합이 같은 마방진입니다. '+(j===11?a+'부터 '+(a+15)+'까지 넣을 때 빈칸에 들어갈 수를 위에서부터 왼쪽 순서로 쓰시오.':j===12?'A는 얼마입니까?':'A와 B의 합을 구하시오.'),j===11?mask.slice().sort((a,b)=>a-b).map(i=>v[i]).join(', '):j===12?v[0]:v[0]+v[6],['한 줄의 합은 '+s+'입니다. 빈칸 하나만 있는 줄의 나머지 수를 빼면서 채웁니다.',range(size).map(i=>v.slice(i*size,i*size+size).join('+')).join(' / ')+'입니다.'],f)
 }
 if(c===11){
  if(j===0)return emit('작은 원의 지름이 큰 원의 반지름과 같습니다. 작은 원의 반지름이 '+a+'cm일 때 큰 원의 지름을 구하시오.',4*a+'cm',['작은 원의 지름은 '+a*2+'cm입니다.','큰 원의 지름은 '+a*2+'×2='+4*a+'cm입니다.'],circle(210,81,74)+circle(173,81,37)+'<path d="M136 81H284"/>')
  if(j===1||j===10){
   const k=a+3,d=360/(k+1),p=(k+3)*2*b
   const f=rect(30,81-d,360,2*d)+range(k).map(i=>circle(30+d*(i+1),81,d)).join('')
   return emit('이웃한 두 원이 서로의 중심을 지나도록 같은 크기의 원을 한 줄로 놓고 꼭 맞게 직사각형을 그렸습니다. 지름은 '+2*b+'cm입니다. '+(j===1?'원이 '+k+'개라면 직사각형 둘레는 몇 cm입니까?':'둘레가 '+p+'cm라면 원은 몇 개입니까?'),j===1?p+'cm':k+'개',['세로는 지름이고 가로는 반지름에 원의 개수보다 1 큰 수를 곱한 값입니다.',j===1?'('+b+'×'+(k+1)+'+'+2*b+')×2='+p+'cm입니다.':'('+p+'÷2−'+2*b+')÷'+b+'−1='+k+'개입니다.'],f)
  }
  if(j===2||j===3){
   const three=j===2,k=three?4:r,d=three?14*a:2*a*(k+1)
   const f=three?circle(152,84,72)+circle(260,84,36)+circle(230,84+Math.sqrt(2016),18)+join([[152,84],[260,84],[230,84+Math.sqrt(2016)]]):circle(210,82,72)+circle(282,82,72/k)+join([[210,82],[282-36/k**2,82-Math.sqrt((72/k)**2-(36/k**2)**2)],[282,82],[282-36/k**2,82+Math.sqrt((72/k)**2-(36/k**2)**2)]])
   return emit((three?'서로 바깥에서 맞닿은 세 원의 반지름은 4：2：1입니다. 중심을 이어 만든 삼각형':'두 점에서 만나는 두 원의 지름의 비는 '+k+'：1입니다. 두 중심과 두 교점을 번갈아 이어 만든 사각형')+'의 둘레가 '+d+'cm입니다. 가장 큰 원의 지름을 구하시오.',2*k*a+'cm',['둘레를 이루는 선분을 나누어 보면 각 원의 반지름이 두 번씩 들어갑니다.',d+'÷'+(three?7:k+1)+'×'+k+'='+2*k*a+'cm입니다.'],f)
  }
  if(j===4||j===6||j===13){
   const overlap=j===6,side=overlap?46:35,step=overlap?side:2*side,pts=[[210-step/2,82-step/2],[210+step/2,82-step/2],[210+step/2,82+step/2],[210-step/2,82+step/2]]
   const f=pts.map(p=>circle(...p,side)).join('')+(j===13?'<path d="M175 12H245A35 35 0 0 1 280 47V117A35 35 0 0 1 245 152H175A35 35 0 0 1 140 117V47A35 35 0 0 1 175 12Z" stroke="#0a7b7b" stroke-width="4"/>':join(pts)+(overlap?'':rect(140,12,140,140)))
   return emit((overlap?'같은 크기의 이웃한 원은 서로의 중심을 지납니다. 지름이 '+2*a+'cm일 때 중심을 이은 정사각형의 둘레를 구하시오.':j===4?'맞닿은 네 원을 둘러싼 정사각형과 중심을 이은 정사각형의 둘레 차는 '+8*a+'cm입니다. 원의 지름을 구하시오.':'반지름이 '+a+'cm인 원기둥 네 개를 그림처럼 끈으로 팽팽하게 묶었습니다. 원주율을 3으로 하여 끈의 길이를 구하시오.'),(overlap?4*a:j===4?2*a:14*a)+'cm',[overlap?'중심 사이 거리는 반지름입니다.':j===4?'둘레 차이는 지름 4개입니다.':'곧은 부분은 지름 4개이고 굽은 부분은 원 한 바퀴입니다.',overlap?a+'×4='+4*a:j===4?8*a+'÷4='+2*a:a+'×8+'+a+'×6='+14*a],f)
  }
  return emit('첫 반원의 지름은 '+2*b+'cm이고 다음 반원은 앞 반원보다 지름이 '+2*r+'cm 더 깁니다. '+n+'번째 반원의 반지름은 몇 cm입니까?',b+(n-1)*r+'cm',['지름은 '+(n-1)+'번 늘어납니다.','('+2*b+'+'+2*r+'×'+(n-1)+')÷2='+(b+(n-1)*r)])
 }
 if(c===14){
  if(j===0||j===2||j===3){
   const balls=j===0,x=balls?a:j===2?b:1,k=balls?1:rand(2,5+L)
   return emit(balls?'배구공 하나는 야구공 '+r+'개, 야구공 하나는 탁구공 '+t+'개와 무게가 같습니다. 탁구공 한 개가 '+x+'g이면 배구공 한 개는 몇 g입니까?':(j===2?'소 한 마리는 돼지 '+k+'마리, 돼지 한 마리는 개 '+r+'마리, 개 한 마리는 닭 '+t+'마리와 바꿀 수 있습니다. 소 '+x+'마리를 닭 몇 마리와 바꿀 수 있습니까?':'코끼리 한 마리의 무게는 소 '+k+'마리, 소 한 마리는 말 '+r+'마리, 말 한 마리는 돼지 '+t+'마리와 같습니다. 코끼리 한 마리는 돼지 몇 마리만큼 무겁습니까?'),x*k*r*t+(balls?'g':'마리'),[balls?'야구공은 '+x*t+'g입니다.':'한 단계씩 바꾸면 '+x+'×'+k+'×'+r+'='+x*k*r+'입니다.',x*k*r+'×'+t+'='+x*k*r*t])
  }
  if(j===10)return emit('세 저울이 평형입니다. ○는 □ 몇 개와 무게가 같습니까?\n○ = ☆ + □, ○ + '+(r-1)+'×□ = ☆ + ◇, ☆ = ◇ + '+t+'×□',r+t+1+'개',['둘째 식의 ○ 대신 ☆와 □를 놓으면 ◇는 □ '+r+'개입니다.','☆는 □ '+(r+t)+'개이므로 ○는 □ '+(r+t+1)+'개입니다.'])
  if(j===1||j===11){
   const first=j===1,amt=first?t:2*r*t-b
   if(amt<=0)return null
   return emit((first?'○ '+r+'개와 △ '+t+'개는 ○ '+(r+1)+'개와 무게가 같습니다. ○ '+a+'개와 △ 몇 개가 평형을 이룹니까?':'배 한 개는 사과 '+r+'개, 사과 한 개는 귤 '+t+'개와 무게가 같습니다. 왼쪽에 배 2개, 오른쪽에 귤 '+b+'개가 있습니다. 오른쪽에 귤 몇 개를 더 놓아야 합니까?'),(first?t*a:amt)+'개',first?['양쪽에서 ○를 '+r+'개씩 빼면 ○ 한 개는 △ '+t+'개입니다.',t+'×'+a+'='+t*a]:['배 한 개는 귤 '+r*t+'개와 같습니다.',r*t+'×2−'+b+'='+amt])
  }
  if(j===4||j===5){
   const rate=r+1,unit=j===5?a*10:a,p=(b*r+t*rate)*unit
   return emit((j===5?'연필 '+rate+'자루의 값은 볼펜 '+r+'자루와 같습니다. 연필 '+b+'자루와 볼펜 '+t+'자루가 '+p+'원이라면 연필 한 자루는 얼마입니까?':'귤 '+rate+'상자는 사과 '+r+'상자와 무게가 같습니다. 귤 '+b+'상자와 사과 '+t+'상자가 '+p+'kg이라면 한 상자의 무게는 각각 얼마입니까?'),j===5?r*unit+'원':'귤 '+r*unit+'kg, 사과 '+rate*unit+'kg',['한 단위끼리의 비는 묶음의 개수를 뒤집은 '+r+'：'+rate+'입니다.','모두 '+(b*r+t*rate)+'칸이므로 한 칸은 '+unit+'입니다. 각각 '+r*unit+', '+rate*unit+'입니다.'])
  }
  if(j===7)return emit('사과 '+r+'개는 블록 '+r*(t+1)+'개와, 바나나 '+t+'개는 블록 '+t*t+'개와 무게가 같습니다. 블록 한 개가 '+a*10+'g이라면 사과 한 개가 바나나 한 개보다 몇 g 무겁습니까?',a*10+'g',['사과는 블록 '+(t+1)+'개, 바나나는 '+t+'개입니다.','블록 한 개 차이이므로 '+a*10+'g입니다.'])
  if(j===8)return emit('귤 '+(r*b+t*(a+b))+'개의 무게는 사과 '+r+'개와 배 '+t+'개의 무게를 합한 것과 같습니다. 배 한 개는 귤 '+a+'개와 사과 한 개를 합한 무게입니다. 배 한 개는 귤 몇 개와 같습니까?',n+'개',['배를 바꾸고 귤 '+a*t+'개를 빼면 사과 '+(r+t)+'개가 귤 '+(r+t)*b+'개입니다.','사과 한 개는 귤 '+b+'개입니다. 배는 귤 '+a+'+'+b+'='+n+'개입니다.'])
  if(j===9)return emit('강아지 '+(r+1)+'마리와 고양이 '+r+'마리는 '+(n*r+a)+'kg이고, 강아지 '+r+'마리와 고양이 '+(r+1)+'마리는 '+(n*r+b)+'kg입니다. 같은 종류는 무게가 같을 때 강아지 한 마리는 몇 kg입니까?',a+'kg',['두 식을 더하고 '+(2*r+1)+'로 나누면 한 마리씩 합한 무게는 '+n+'kg입니다.','첫 무게에서 '+r+'쌍을 빼면 '+(n*r+a)+'−'+n*r+'='+a+'kg입니다.'])
  return emit('배 하나는 사과 2개보다 '+a*100+'원 비싸고 사과 하나는 감 하나보다 '+b*100+'원 비쌉니다. 배 한 개 값으로 감 3개를 사면 '+r*100+'원이 남습니다. 감 하나는 얼마입니까?',(a+2*b-r)*100+'원',['배 한 개는 감 2개보다 '+(a+2*b)*100+'원 비쌉니다.','감 한 개 값은 '+(a+2*b)*100+'−'+r*100+'='+(a+2*b-r)*100+'원입니다.'])
 }
 if(c===15)return emit('고양이 '+a+'마리가 '+t+'일 동안 쥐 '+a+'마리를 잡습니다. 같은 빠르기로 '+r*t+'일 동안 쥐 '+r*b+'마리를 잡으려면 고양이는 몇 마리 필요합니까?',b+'마리',['고양이 한 마리가 '+t+'일에 한 마리씩 잡습니다.','한 마리가 '+r+'마리씩 잡으므로 '+r*b+'÷'+r+'='+b+'마리입니다.'])
 if(c===17){
  if(j===11){
   const p=range(6).map(i=>[210+78*Math.cos(i*Math.PI/3),82+78*Math.sin(i*Math.PI/3)])
   return emit('넓이가 '+a*8+'인 정육각형의 한 변씩 건너뛴 세 변의 중점을 이었습니다. 안쪽 삼각형의 넓이는 얼마입니까?',a*3,['정육각형을 중심에서 여섯 정삼각형으로 나눕니다. 중점까지 거리는 각 정삼각형의 높이입니다.','중심에서 중점으로 이은 새 정삼각형은 원래 한 변의 제곱에 대한 높이의 제곱의 비가 3/4이므로 넓이도 3/4입니다. 전체의 3/6×3/4=3/8입니다. '+a*8+'÷8×3='+a*3],join(p)+join([0,2,4].map(i=>p[i].map((x,k)=>(x+p[i+1][k])/2))))
  }
  const k=4+L,q=k*k,counts=sample(range(q-1).map(x=>x+1),2)
  return emit('각 정사각형에서 색칠한 부분을 분수로 쓰고 어느 쪽이 더 넓은지 구하시오.',counts.map(v=>v+'/'+q).join(', ')+', '+(counts[0]>counts[1]?'왼쪽':'오른쪽'),['전체는 각각 '+q+'칸입니다.','색칠한 칸은 왼쪽 '+counts[0]+'칸, 오른쪽 '+counts[1]+'칸입니다. 분모가 같으므로 분자가 큰 쪽이 넓습니다.'],counts.map((v,i)=>range(q).map(x=>rect(40+i*202+144/k*(x%k),10+Math.floor(x/k)*144/k,144/k,144/k,x<v?'#a3d6ef':'white')).join('')).join(''))
 }
 if(c===19){
  if(j===10){
   const weights=sample(range(n).map(x=>x+1),4)
   const sets=(values,both)=>values.reduce((s,v)=>new Set([...s].flatMap(x=>both?[x,x-v,x+v]:[x,x+v])),new Set([0]))
   const out=[sets(weights.slice(0,3),false),sets(weights.slice(0,3),true),sets(weights,true)].map(s=>[...s].filter(x=>x>0).length)
   return emit(weights.slice(0,3).join('g, ')+'g 추 하나씩으로 양팔저울에서 잴 수 있는 양의 무게는 몇 가지입니까? ⑴ 추를 물건 반대쪽에만 둘 때 ⑵ 양쪽에 둘 때 ⑶ '+weights[3]+'g 추를 더해 양쪽에 둘 때',out.join(', '),['0부터 추를 하나씩 사용합니다. 안 쓰거나 더하고, 양쪽에 둘 때는 빼는 경우도 셉니다.','같은 값은 지우고 양수만 세면 '+out.join(', ')+'가지입니다.'])
  }
  const base=j===7||j===8?3:2,k=rand(3+L,6+L),weights=range(k).map(i=>base**i),max=sum(weights)
  if(j===2||j===7){
   const to=rand(sum(weights.slice(0,-1))+1,max)
   return emit('양팔저울에서 추를 '+(base===3?'양쪽에':'물건 반대쪽에만')+' 놓을 수 있습니다. 1g부터 '+to+'g까지 모두 잴 수 있으려면 적어도 몇 개의 추가 필요합니까?',k+'개',['이전까지 잴 수 있는 범위에 빈틈이 없게 '+weights.join(', ')+'g을 쓰면 '+max+'g까지 잴 수 있습니다.','하나 적으면 추마다 '+base+'가지 상태이므로 0'+(base===3?'과 음수':'')+'를 제외하면 최대 '+sum(weights.slice(0,-1))+'가지입니다.'])
  }
  const used=sample(weights,rand(1,k-1)).sort((x,y)=>x-y),other=weights.filter(w=>!used.includes(w)),val=sum(used)
  if(j===8){
   const small=other.filter(v=>v<Math.max(...used)),amount=val-sum(small)
   return emit(weights.join('g, ')+'g 추를 하나씩 사용해 양팔저울에서 '+amount+'g을 재는 방법을 설명하시오. 추는 어느 쪽에도 놓을 수 있습니다.','물건 쪽 '+(small.join(', ')||'없음')+' / 반대쪽 '+used.join(', ')+' (g)',['큰 추부터 목표에 가장 가까워지도록 더하거나 뺍니다.',amount+'+'+sum(small)+'='+val+'이므로 두 접시가 평형입니다.'])
  }
  return emit('추는 물건 반대쪽에만 놓습니다. '+weights.join('g, ')+'g의 추 하나씩으로 '+val+'g을 잴 때 '+(j===5?'쓰지 않는':'사용하는')+' 추를 모두 쓰시오.',(j===5?other:used).join('g, ')+'g',['남은 무게 이하인 가장 큰 추부터 고릅니다.',used.sort((x,y)=>y-x).join('+')+'='+val+'입니다.'])
 }
 if(c===20){
  if(j===13){
   const k=rand(1,8)+L*8
   return emit('세 통 A, B, C가 차례대로 나머지 두 통에 물을 부어 받는 두 통의 물을 각각 그 직전의 두 배로 만들었습니다. 마지막에 모두 '+k*8+'L씩 있다면 처음에는 각각 몇 L였습니까?',k*13+'L, '+k*7+'L, '+k*4+'L',['받은 통의 물을 반으로 줄이고 나머지를 준 통에 돌려줍니다.','C가 주기 전은 '+[4*k,4*k,16*k].join(', ')+', B가 주기 전은 '+[2*k,14*k,8*k].join(', ')+', A가 주기 전은 '+[13*k,7*k,4*k].join(', ')+'입니다.'])
  }
  if(j===2||j===8){
   const size=j===2?2*r:2,num=j===2?3*r:2*a+1,rounds=j===2?3:num
   return emit('한 번에 '+size+'개까지 올리는 팬에서 빵 '+num+'개를 굽습니다. 한 면에 '+t+'분씩 두 면을 구울 때 가장 적게 걸리는 시간을 구하시오.',rounds*t+'분',['모두 '+num*2+'면이므로 적어도 '+rounds+'번 구워야 합니다.',j===2?r+'개씩 A, B, C로 묶어 AB, BC, CA 순서로 굽습니다.':'두 개씩 앞뒤를 굽고 마지막 세 개는 AB, BC, CA로 굽되 두 번째 올릴 때 뒤집습니다.',rounds+'×'+t+'='+rounds*t+'분입니다.'])
  }
  if(j===10){
   const time=n+3,x=rand(1,time-2),y=rand(1,time-2)
   return emit('팬 세 개에서 빵 여섯 개를 굽습니다. 각각 '+[x,time-x,y,time-y,b,time-b].sort((x,y)=>x-y).join(', ')+'분씩 걸립니다. 팬 하나에 한 번에 한 개씩 구우면 최소 몇 분입니까?',time+'분',['전체 '+3*time+'분을 팬 세 개로 나누면 '+time+'분입니다.',[x,y,b].map(q=>q+'+'+(time-q)).join(' / ')+'로 나누면 그 시간에 끝납니다.'])
  }
  const h=rand(3+L*2,6+L*3),scale=rand(1,10+L),cap=j===11?[2*h,h+1,h-1].map(x=>x*scale):[h+1,h].map(x=>x*scale),begin=j===11?[2*h*scale,0,0]:[0,0],want=scale*(j===11?h:j===4?rand(1,h-1):rand(h+2,2*h))
  if(j===11&&h%2)return null
  const queue=[[begin,[]]],seen=new Set()
  for(const [state,path] of queue){
   if(seen.has(state.join()))continue
   seen.add(state.join())
   if(j===11?state[0]===want&&state[1]===want:j===4?state.includes(want):sum(state)===want){
    if(path.length<2||path.length>9+6*L) return null
    return emit(cap.join('L, ')+'L짜리 물통이 있습니다. '+(j===11?'첫 통만 가득 차 있습니다. 버리거나 보태지 않고 두 통에 '+want+'L씩 나누려면 최소 몇 번 부어야 합니까?':'빈 통에서 시작해 가득 채우거나 비울 수 있습니다. '+(j===4?'한 통에 '+want+'L를':'두 통에 모두 합해 '+want+'L를')+' 재는 방법을 쓰시오.')+' 옮길 때는 한 통이 비거나 다른 통이 찰 때까지 붓습니다.',j===11?path.length+'번':state.join('L, ')+'L',['통의 순서대로 가능한 상태를 한 번에 한 동작씩 찾아갑니다. 이미 나온 상태는 제외합니다.',[begin,...path].map(s=>'('+s.join(',')+')').join(' → ')])
   }
   state.forEach((v,i)=>{
    if(j!==11)for(const x of [0,cap[i]]){const next=state.slice();next[i]=x;queue.push([next,[...path,next]])}
    state.forEach((w,k)=>{if(k===i)return;const moved=Math.min(v,cap[k]-w),next=state.slice();next[i]-=moved;next[k]+=moved;queue.push([next,[...path,next]])})
   })
  }
  return null
 }
 if(c===22||c===24){
  const shapes=sample(['○●','□■','△▲','◇◆','☆★'],c===24?1:3+L)
  const k=c===24?4:j===1?3:2,m=rand(17,37)+L*36,shift=rand(0,k-1)
  const mark=i=>shapes[i%shapes.length][c===24?Number(i%4>=2):Number((i+shift)%k===0)]
  return emit('일정한 규칙으로 늘어놓았습니다. '+m+'번째 모양을 그리시오.\n'+range(c===24?12:15).map(mark).join(' ')+' …',mark(m-1),['모양은 '+shapes.length+'개, 색은 '+k+'개마다 되풀이됩니다.',m+'번째의 모양은 한 마디의 '+((m-1)%shapes.length+1)+'번째이고 색은 '+((m-1)%k+1)+'번째입니다.'])
 }
 if(c===23){
  if(j===5){const x=n*3*t+a+rand(0,t-1);return emit(range(6).map(i=>a+i*t).join(', ')+', …에서 처음으로 '+x+'보다 큰 수는 몇 번째입니까?',n*3+2+'번째',['한 번에 '+t+'씩 늘어납니다.',n*3+'번 늘어난 '+(n*3*t+a)+'까지는 넘지 않으므로 그 다음인 '+(n*3+2)+'번째입니다.'])}
  if(j===8)return emit('1/1, 2/2, 1/3, 3/4, 2/5, 1/6, 4/7, …에서 1/'+n*(n+1)/2+' 다음 분수를 약분하지 않고 쓰시오.',(n+1)+'/'+(n*(n+1)/2+1),['분자가 1이 될 때마다 다음 묶음의 첫 분자가 하나 커집니다.','1부터 '+n+'까지의 합은 '+n*(n+1)/2+'이므로 다음 묶음은 분자 '+(n+1)+'로 시작합니다.'])
  if(j===10)return emit('1, 2, 2, 4, 3, 6, 4, 8, …에서 '+(2*n+1)+'이 나타나는 위치는 몇 번째입니까?',4*n+1+'번째',['짝수 번째에는 짝수만 나옵니다.','홀수 번째에는 1부터 차례로 나오므로 '+(2*n+1)+'×2−1='+(4*n+1)+'번째입니다.'])
  return emit('1/1, 1/2, 2/1, 1/3, 2/2, 3/1, 1/4, …에서 '+a+'/'+b+'은 몇 번째입니까? 약분하지 않습니다.',(n-2)*(n-1)/2+a+'번째',['분모와 분자의 합이 같은 수끼리 묶으면 '+(n-1)+'번째 묶음입니다.','앞선 '+(n-2)+'묶음에 '+(n-2)*(n-1)/2+'개가 있고, 이번 묶음의 '+a+'번째입니다.'])
 }
 if(c===25){
  if(j===13)return emit('1³=1², 1³+2³=3², 1³+2³+3³=6², …일 때 1³부터 '+n+'³까지 더한 값은 어떤 자연수의 제곱입니까?',n*(n+1)/2,['제곱하는 수는 1, 1+2, 1+2+3처럼 늘어납니다.',n+'×'+(n+1)+'÷2='+n*(n+1)/2])
  const k=a+3,X=(j===1?'1':'3').repeat(k),Y=j===1?'9'.repeat(k):X,v=String(BigInt(X)*BigInt(Y))
  return emit(X+'×'+Y+(j===1?'의 값에 적힌 홀수는 모두 몇 개입니까?':'의 값을 구하시오.'),j===1?nums(v).filter(d=>d%2).length+'개':v,[j===1?'9가 이어진 수는 1 뒤에 0이 '+k+'개인 수보다 하나 작습니다.':'3×3, 33×33, 333×333의 값을 차례로 비교합니다.','곱은 '+v+'입니다.'+(j===1?' 홀수인 1과 9를 셉니다.':'')])
 }
 if(c===26){
  const k=L+4,tally=range(k).fill(0)
  for(let i=0;i<k;i++)for(let x=0;x<i;x++)if(rand(0,1)){tally[i]++;tally[x]++}
  const played=sum(tally)/2,rest=k*(k-1)/2-played
  if(!rest||!played)return null
  return emit((j===7?k+'명이 서로 한 번씩 악수합니다. 지금까지 각자 악수한 횟수는 ':k+'팀이 서로 한 번씩 경기합니다. 각 팀이 지금까지 치른 경기 수는 ')+tally.join(', ')+'입니다. '+(j===7?'앞으로 몇 번 더 악수해야 합니까?':'치른 경기 수와 남은 경기 수를 차례로 구하시오.'),j===7?rest+'번':played+'경기, '+rest+'경기',['두 쪽에 한 번씩 기록되므로 합을 반으로 나눕니다. '+sum(tally)+'÷2='+played,'전체에서 빼면 '+k*(k-1)/2+'−'+played+'='+rest+'입니다.'])
 }
 if(c===28){
  const list=sample(j===0?[...'ABCDEFG']:['지윤','민수','수민','하준','예진','재원','윤호'],4+L)
  const statements=list.slice(1).map((v,i)=>j===0?list[i]+'가 '+v+'보다 빠릅니다.':list[i]+' 학생은 '+v+' 학생보다 '+(i+r)+'살 많습니다.')
  const age=a+sum(list.slice(1).map((_,i)=>i+r))
  return emit(sample(statements,statements.length).join(' ')+(j===0?' 자동차 중 세 번째로 빠른 것은 무엇입니까?':' '+list.at(-1)+' 학생이 '+a+'살이면 '+list[0]+' 학생은 몇 살입니까?'),j===0?list[2]:age+'살',['순서대로 연결하면 '+list.join(' → ')+'입니다.',j===0?'앞에서 세 번째는 '+list[2]+'입니다.':'가장 어린 나이에 차를 모두 더하면 '+age+'살입니다.'])
 }
 if(c===29){
  const k=5+L*2,points=range(k).map(i=>[210+94*Math.sin(i*Math.PI*2/k),82-62*Math.cos(i*Math.PI*2/k)])
  const edge=(i,v)=>'<path d="M'+points[i]+'L'+points[v]+'"/>'
  const edges=range(k).flatMap(i=>range(i).filter(x=>i-x>1&&i-x<k-1).map(x=>[x,i]))
  const links=sample(edges,rand(1,Math.min(edges.length,k-2))),all=[...range(k).map(i=>[i,(i+1)%k]),...links]
  const odd=range(k).filter(i=>all.filter(e=>e.includes(i)).length%2)
  const name=i=>String.fromCharCode(65+i)
  const f=join(points)+links.map(v=>edge(...v)).join('')+points.map(([x,y],i)=>circle(x,y,3)+txt(210+(x-210)*1.23,87+(y-82)*1.21,name(i))).join('')
  const begin='영어 글자가 적힌 점에서만 방향을 바꿀 수 있습니다. 선이 교차해도 점이 없으면 그대로 지나갑니다. '
  const reason=['각 점에 닿은 선이 홀수 개인 곳은 '+(odd.map(name).join(', ')||'없음')+'입니다.']
  if(j===2)return emit(begin+'한붓그리기가 가능하도록 선을 최소 몇 개 더 그어야 합니까? 기존 선과 겹치지 않게 곡선을 그려도 됩니다.',Math.max(0,odd.length/2-1)+'개',[...reason,'홀수점이 두 개 이하만 남도록 두 점씩 잇습니다.'],f)
  if(j===7||j===8){
   if(odd.length!==4)return null
   const choices=all.filter(p=>p.every(v=>odd.includes(v))).map(p=>p.map(name).join(''))
   if(j===8&&!choices.length)return null
   return emit(begin+(j===7?'한붓그리기가 가능하도록 곡선을 한 개 더 그리시오.':'어느 선 하나를 지우면 한붓그리기가 가능합니까? 가능한 선을 모두 쓰시오.'),j===7?odd.map(name).slice(0,2).join('와 ')+' 연결 (예)':choices.join(', '),[...reason,'홀수점 두 개를 짝수점으로 바꾸면 홀수점이 둘만 남습니다.'+(j===8?' 테두리가 있어 선 하나를 지워도 끊어지지 않습니다.':'')],f)
  }
  return emit(begin+(j===3?'출발점과 도착점이 다른 한붓그리기가 가능합니까?':'모든 선을 한 번씩만 지나는 한붓그리기가 가능합니까?'),(j===3?odd.length===2:odd.length<=2)?'가능':'불가능',[...reason,'연결된 도형에서 홀수점이 둘이면 서로 다른 곳에서 시작하고 끝납니다. 없으면 출발점으로 돌아오며, 넷 이상이면 불가능합니다.'],f)
 }
 throw Error('missing rule')
}
