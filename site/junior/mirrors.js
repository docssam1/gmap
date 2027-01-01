const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
const text=(x,y,t,s=17)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'">'+t+'</text>'
const path=d=>'<path d="'+d+'"/>'
const circ=(x,y,r,fill='white')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const dash=(x,y,X,Y)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="#21887b" stroke-dasharray="4 3"/>'
const clock=t=>(Math.floor(t/60)%12||12)+'시 '+t%60+'분'
const pad=t=>String(t).padStart(2,'0')
const HHMM=t=>pad(Math.floor(t/60))+pad(t%60)
const digits={0:0,1:1,2:5,5:2,8:8}
function digital(s){
 if(![...s].every(n=>n in digits))return null
 return [...s].reverse().map(n=>digits[n]).join('')
}
const valid=s=>s&&+s.slice(0,2)<24&&+s.slice(2)<60
const times=seq(1440).filter(i=>valid(digital(HHMM(i))))
function dial(x,t){
 const p=(m,r)=>[x+Math.sin(m*Math.PI/30)*r,78-Math.cos(m*Math.PI/30)*r]
 return circ(x,78,60)+seq(12).map(i=>path('M'+p(i*5,52)+'L'+p(i*5,59))).join('')+
 '<path stroke-width="4" d="M'+x+' 78L'+p(t/12,32)+'"/><path stroke-width="2.5" d="M'+x+' 78L'+p(t,48)+'"/>'+circ(x,78,3,'#164653')
}
function display(x,y,d){
 const lines=['M0 0H16','M16 0V15','M16 15V30','M16 30H0','M0 15V30','M0 0V15','M0 15H16']
 const code=['012345','','01643','01236','1256','05623','056234','012','0123456','012356'][d]
 return '<g transform="translate('+(x-8)+' '+(y-15)+')"><path d="'+(d===1?'M8 0V30':[...code].map(i=>lines[i]).join(''))+'" stroke-width="3" stroke-linejoin="round"/></g>'
}
function cards(ds,digitalFont){
 const pitch=405/ds.length
 return ds.map((d,i)=>{
  const x=7+pitch*(i+.5)
  // Curved 2 and 5 do not mirror into one another, unlike segmented digits.
  const v=d===1?path('M0 0V30'):d===0||d===8?'<ellipse cx="0" cy="'+(d===8?-7.5:0)+'" rx="8" ry="'+(d===8?7.5:15)+'"/>'+(d===8?'<ellipse cx="0" cy="7.5" rx="8" ry="7.5"/>':''):text(0,10,d,27)
  return '<rect x="'+(x-18)+'" y="55" width="36" height="53" rx="5" fill="#f0f8fa"/>'+(digitalFont?display(x,81,d):'<g transform="translate('+x+' '+(d===1?66:81)+')" stroke-width="2">'+v+'</g>')
 }).join('')
}
function turned(d){
 const flip={0:0,1:1,6:9,8:8,9:6}
 return Number([...String(d)].reverse().map(x=>flip[x]).join(''))
}
const rotationSets=[4,5].map(k=>{
 const sets=new Map()
 function visit(ds){
  if(ds.length<k){for(const t of [0,1,6,8,9])if(!ds.includes(t)&&(t||ds.length&&ds.length<k-1))visit([...ds,t]);return}
  const d=+ds.join(''),diff=turned(d)-d
  if(diff>0)sets.set(diff,[...(sets.get(diff)||[]),d])
 }
 visit([])
 return [...sets].filter(([,a])=>a.length<=3)
})
export function mirrors(j,l,rand,sample,emit){
 if(j===0){
  const nums=sample(seq(90*10**l,10**(1+l)),3+l),big=Math.max(...nums),small=Math.min(...nums)
  const row=nums.map((n,i)=>'<g transform="translate('+(420*(i+.5)/nums.length)+' 74) scale(-1 1)">'+text(0,0,n,24)+'</g>').join('')
  const v=emit('그림은 각각 거울에 비친 수입니다. 원래 수 중 가장 큰 수와 가장 작은 수의 합을 구하시오.',big+small,['숫자 모양과 순서를 모두 좌우로 뒤집어 봅니다. 왼쪽부터 '+nums.join(', ')+'입니다.',big+'+'+small+'='+(big+small)+'입니다.'],row)
  v[4]=[nums.map((n,i)=>text(420*(i+.5)/nums.length,124,n,19)).join('')]
  return v
 }
 if(j===1){
  const good=sample([...'AHIMOTUVWXY'],rand(2,3+l)),all=sample([...good,...sample([...'BCDEFGJKLNPQRSZ'],3+l)],good.length+3+l)
  const answer=all.filter(x=>good.includes(x)).join(', ')
  return emit('그림의 글자를 세로 거울에 비추었을 때 모양이 바뀌지 않는 글자를 왼쪽부터 모두 쓰시오.',answer,['각 글자의 가운데에 세로선을 긋습니다.','좌우가 정확히 포개지는 글자는 '+answer+'입니다.'],'<g font-family="Arial" font-weight="bold">'+all.map((x,i)=>text((i+.5)*420/all.length,91,x,32)).join('')+'</g>')
 }
 if(j===3){
  const start=rand(0,10+8*l),end=rand(Math.max(34,start+14),59)
  const possible=seq(end-start+1,start).filter(x=>digital(pad(x)))
  return emit('그림의 디지털 시계에서 '+pad(start)+'분부터 '+pad(end)+'분까지 매분 관찰합니다. 분을 나타내는 두 숫자가 세로 거울에서 모두 숫자로 보이는 때는 몇 번입니까? 비친 두 숫자가 59보다 커도 됩니다.',possible.length+'번',['좌우로 비추면 0, 1, 8은 그대로이고 2와 5는 서로 바뀝니다.','범위 안에서는 '+possible.map(pad).join(', ')+'분입니다. 모두 '+possible.length+'번입니다.'],cards(seq(10),true))
 }
 if(j===4||j===11){
  const seg=j===11,pool=seg?[0,1,2,5,8]:[0,1,8],k=seg?2+l:(l&&rand(0,3)===0?1:2)
  const ds=sample([0,...sample(pool.slice(1),k),...sample(seq(10).filter(d=>!pool.includes(d)),2+l)],k+3+l)
  const good=ds.filter(x=>pool.includes(x)&&x)
  return emit('그림의 숫자 카드 중 서로 다른 두 장을 골라 두 자리 수를 만듭니다. 세로 거울에 비친 수도 두 자리 수가 되는 경우는 몇 가지입니까?',k*(k-1)+'가지',[(seg?'막대 숫자는 2와 5도 서로 바뀝니다. ':'')+'거울에서 숫자로 읽히는 카드는 '+ds.filter(x=>pool.includes(x)).join(', ')+'입니다.','원래 수와 비친 수 모두 첫 자리가 0일 수 없습니다. '+good.join(', ')+ (k===1?' 한 장만 남아 두 장을 고를 수 없습니다. ':' 중 순서대로 두 장을 고르면 ')+k+'×'+(k-1)+'='+k*(k-1)+'가지입니다.'],cards(ds,seg))
 }
 if(j===5||j===6){
  const step=[60,10,2][l],d=step*rand(1,360/step-1)
  const sols=[d/2,360-d/2,360+d/2,720-d/2]
  const ask='원래 시각과 거울에 비친 시각의 차가 '+Math.floor(d/60)+'시간 '+d%60+'분입니다. 가능한 원래 시각을 모두 쓰시오. 차는 시계판에서 두 시각 사이의 더 짧은 시간으로 잽니다.'
  const v=emit(ask,sols.map(clock).join(', '),['두 시각은 12시와 6시를 잇는 선을 기준으로 대칭입니다. 두 시각 사이의 짧은 쪽 한가운데가 12시 또는 6시입니다.',d+'분의 절반은 '+d/2+'분입니다. 12시와 6시에서 각각 이만큼 앞뒤로 가 봅니다.'],j===5?dial(105,160)+dial(315,560)+dash(210,12,210,144)+text(210,161,'예시'):'')
  return v
 }
 if(j===7){
  // Only use blocks whose vertically reflected initial and final consonants are unambiguous.
  const ok=sample([...'몸뭄믐음옴움몽뭉믕웅'],rand(1,3+l)),bad=sample([...'봄붐묵공봉복곡북'],3+l)
  const row=sample([...ok,...bad],ok.length+bad.length)
  return emit('다음 글자를 각각 180° 돌린 뒤 세로 거울에 비추었습니다. 초성, 모음, 받침이 모두 한글 자모로 남는 글자는 몇 개입니까? 실제 낱말이 아니어도 됩니다.\n'+row.join(' · '),ok.length+'개',['반 바퀴 돌린 뒤 좌우를 뒤집으면 위아래만 뒤집힙니다. ㅗ와 ㅜ는 서로 바뀌고 ㅡ는 그대로입니다.','위아래를 뒤집어도 자음이 되는 ㅁ, ㅇ이 위와 아래에 있는 글자는 '+row.filter(x=>ok.includes(x)).join(', ')+'입니다.'])
 }
 if(j===8){
  const left=rand(1,3+l),right=rand(1,3+l),middle=rand(0,l+1),side=rand(0,1)
  const dots=(x,n)=>seq(n).map(i=>circ(x,34+i*23,5,'#24495a')).join('')
  const f=dots(166,left)+dots(210,middle)+dots(254,right)+dash(210,8,210,152)+text(side?330:90,88,side?'←':'→',28)
  const n=side?right:left
  return emit('점선에 거울을 세워 화살표 방향으로 봅니다. 앞에 있는 점과 거울에 비친 점은 모두 몇 개입니까? 뒤쪽은 보이지 않고 점선 위의 점은 한 번만 셉니다.',2*n+middle+'개',['화살표가 시작하는 쪽에는 점이 '+n+'개 있습니다. 거울에도 같은 수만큼 보입니다.','점선 위의 점 '+middle+'개를 한 번만 더하면 '+n+'×2+'+middle+'='+(2*n+middle)+'개입니다.'],f)
 }
 if(j===10){
  const t=sample(times,1)[0],choices=times.filter(u=>u-t>0&&u-t<=[15,60,180][l])
  if(!choices.length)return null
  const u=sample(choices,1)[0],str=t=>t.slice(0,2)+'시 '+t.slice(2)+'분',ref=t=>digital(HHMM(t))
  return emit('세로 거울에 비친 24시간제 디지털 시계가 '+str(ref(t))+'을 가리킵니다. '+(u-t)+'분 뒤 거울에 비친 시각은 몇 시 몇 분입니까?',str(ref(u)),['거울에서 2와 5를 맞바꾸고 네 자리 순서도 거꾸로 읽습니다. 실제 시각은 '+str(HHMM(t))+'입니다.',(u-t)+'분 뒤 실제 시각은 '+str(HHMM(u))+'입니다. 이를 다시 비추면 '+str(ref(u))+'입니다.'],cards(seq(10),true))
 }
 if(j===12){
  const t=rand(1,5+l*3)*(l===2?3:5),u=rand(1,6)*(l===2?7:5),w=rand(2,Math.min(15,t+u-1)),name=sample(['지우','유나','민서','다현','하늘'],1)[0]
  return emit(name+' 학생이 낮 12시 '+u+'분에 친구를 만나기로 했습니다. 아날로그 시계가 12시 '+t+'분인 줄 알고 바로 출발했는데 거울에 비친 시계였습니다. 걸어서 '+w+'분 걸리면 약속 시각까지 몇 분을 기다립니까?',t+u-w+'분',['출발 시각은 낮 12시보다 '+t+'분 전인 '+clock(720-t)+'입니다.','약속까지 '+t+'+'+u+'분이 남았습니다. 걷는 시간을 빼면 '+(t+u-w)+'분입니다.'],dial(210,t)+text(210,161,'거울에 비친 시계'))
 }
 if(j===13){
  const a=sample([...'ㅁㅂㅇ'],rand(2,3)),b=sample([...'ㅗㅜㅡ'],rand(1,3))
  const cs=sample([...a,...sample([...'ㄱㄴㄷㄹ'],l+2)],a.length+l+2)
  const vs=sample([...b,...sample([...'ㅏㅓㅣ'],l+1)],b.length+l+1)
  return emit('주어진 자음과 모음으로 한글 한 글자를 만듭니다. 세로 거울에 비추어도 글자가 되는 경우는 몇 가지입니까? 받침은 없거나 하나이며 같은 자음을 다시 쓸 수 있습니다. 실제 낱말이 아니어도 됩니다.\n자음 '+cs.join(' ')+' / 모음 '+vs.join(' '),a.length*b.length*(a.length+1)+'가지',['자음과 모음이 위아래로 놓여야 합니다. 좌우가 대칭인 자음은 '+a.join(', ')+', 모음은 '+b.join(', ')+'입니다.','받침이 없는 경우도 넣어 '+a.length+'×'+b.length+'×'+(a.length+1)+'='+a.length*b.length*(a.length+1)+'가지입니다.'])
 }
 if(j===14){
  const [d,ans]=sample(rotationSets[Number(l>0)],1)[0]
  return emit('서로 다른 숫자로 된 '+(l?5:4)+'자리 회원 번호를 180° 돌려 읽으니 원래보다 '+d+'만큼 커졌습니다. 0, 1, 8은 그대로이고 6과 9는 바뀝니다. 이 다섯 숫자만 쓸 때 가능한 원래 번호를 모두 쓰시오. 두 번호의 자릿수는 같습니다.',ans.join(', '),['양 끝에 0을 놓을 수 없습니다. 양 끝의 후보를 고른 뒤 뒤집은 수에서 원래 수를 빼어 일의 자리를 먼저 비교합니다.','남은 자리에 남은 숫자를 겹치지 않게 놓아 차가 맞는 경우만 남깁니다.',ans.map(x=>turned(x)+'−'+x+'='+d).join(', ')])
 }
 if(j===15){
  const t=60*rand(1,10)+(l===0?15*rand(1,3):5*rand(1,11))
  return emit('그림은 실제 시계와 세로 거울에 비친 시계입니다. 두 시각을 읽고 더한 다음 합이 왜 그렇게 되는지 설명하시오.',clock(t)+', '+clock(720-t)+', 합 12시간',['두 시각은 12시를 기준으로 반대쪽에 있습니다.','시 부분의 합은 11시간이고 분 부분은 '+t%60+'+'+(60-t%60)+'=60분입니다. 합하면 정확히 12시간입니다.'],dial(105,t)+dial(315,720-t)+dash(210,8,210,145)+text(105,160,'실제')+text(315,160,'거울'))
 }
 const d=[10,5,1][l]*2*rand([3,7,55][l],[6,14,120][l])
 return emit('영화가 끝난 직후 거울에 비친 아날로그 시계가 시작 시각과 똑같았습니다. 영화가 '+Math.floor(d/60)+'시간 '+d%60+'분 동안 이어졌다면 시작 시각을 모두 쓰시오.',[360-d/2,720-d/2].map(clock).join(', '),['시작과 끝이 대칭이므로 영화의 중간은 6시 또는 12시입니다.','상영 시간의 절반은 '+d/2+'분입니다. 6시와 12시에서 각각 '+d/2+'분을 뺍니다.'])
}
