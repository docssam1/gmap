import {equations} from './equations.js'
const seq=n=>Array.from({length:n},(_,i)=>i)
const sum=a=>a.reduce((s,x)=>s+Number(x),0)
const symbolPool=[...'○△◇□☆']
const different='같은 기호는 같은 숫자, 다른 기호는 서로 다른 숫자입니다. 맨 앞에 0을 쓸 수 없습니다.'
const linked='각 기호는 1부터 9까지 서로 다른 숫자를 나타냅니다.'
const value=(s,v)=>[...s].map(x=>v[x.charCodeAt(0)-65]).join('')
const name=(letters,v)=>letters.map((x,i)=>x+'='+v[i]).join(', ')

export function symbols(j,l,rand,sample,emit){
 if(equations[j]){
  const choices=equations[j].filter(([parts])=>{
   if(![1,8,12].includes(j))return true
   const k=parts.length-1
   return l===0?k<=(j===1?7:4):l===2?k>=7:true
  })
  const [words,sols]=sample(choices,1)[0],terms=words.slice(0,-1),last=words.at(-1),n=sols[0].length
  const letters=sample([0,1,8].includes(j)?symbolPool:[...'ABCDEFG'],n)
  const mult=[1,8,12].includes(j),op=mult?'×'+terms.length:''
  const equation=v=>(mult?value(words[0],v)+op:terms.map(t=>value(t,v)).join(' + '))+' = '+value(last,v)
  const askSum=[5,11,12].includes(j)
  const pick=j===8?0:rand(0,n-1)
  const target=askSum?letters.join('+'):j===8?letters[pick]:letters.join(', ')
  const answer=sols.map(v=>askSum?sum([...v]):j===8?v[0]:name(letters,v)).join(' 또는 ')
  const clue=l===0?' 단, '+letters[pick]+(sols[0][pick]%2?'은 홀수입니다.':'은 짝수입니다.'):''
  const hint=sols.every(v=>v[pick]%2===sols[0][pick]%2)?clue:''
  const ones=terms.map(x=>x.at(-1)).join('+')
  const check=sols.map(v=>{
   const u=terms.map(x=>+value(x.at(-1),v)),carry=Math.floor(sum(u)/10)
   return name(letters,v)+'일 때 일의 자리 합은 '+sum(u)+', 올림은 '+carry+'입니다. '+equation(v)
  })
  return emit(different+' '+target+'의 값'+(j===1?'을 두 가지 모두':'을')+' 구하시오.'+hint+'\n'+equation(letters),answer,
   ['일의 자리부터 '+ones.replace(/[A-Z]/g,x=>value(x,letters))+'의 끝이 '+value(last.at(-1),letters)+'인 경우를 찾습니다.',
   '십의 자리에는 일의 자리에서 올린 수를 더합니다. '+(mult?'곱한 결과의 맨 앞은 '+terms.length+'보다 작은 수입니다.':terms.length===2?'두 수를 더해 자릿수가 늘었으므로 맨 앞의 '+value(last[0],letters)+'은 1입니다.':'맨 앞의 '+value(last[0],letters)+'은 1 또는 2입니다.'),...check,...(askSum?[sols[0].split('').join('+')+'='+answer]:[])])
 }
 if(j===14){
  const [digits,k]=sample(l===0?[[2178,4],[1089,9]]:l===1?[[1089,9],[2178,4],[21978,4]]:[[21978,4],[1089,9]],1)[0]
  const v=String(digits),letters=sample([...'ABCDEFG'],v.length)
  const subset=l===1?letters:sample(letters,l===0?2:3)
  const ds=subset.map(x=>v[letters.indexOf(x)])
  const carries=[];let carry=0
  for(const x of [...v].reverse()){let t=Number(x)*k+carry;carries.push(t);carry=Math.floor(t/10)}
  return emit(different+' '+subset.join('+')+'의 값을 구하시오.\n'+letters.join('')+' × '+k+' = '+letters.slice().reverse().join(''),sum(ds),
   ['첫 자리 숫자에 '+k+'을 곱하면 10보다 작습니다. 끝자리에 '+k+'을 곱한 값은 첫 자리 숫자로 끝나야 합니다.','양 끝을 먼저 정하고 안으로 한 칸씩 옮겨 가며 올림을 확인합니다. 일의 자리부터 올림을 더한 곱은 '+carries.join(', ')+'입니다.',digits+'×'+k+'='+digits*k+'이므로 '+ds.join('+')+'='+sum(ds)+'입니다.'])
 }
 if(j===2){
  const x=rand(2,3),v=[0,1,x,x*x],ls=sample(symbolPool,4),[z,u,a,b]=ls
  const eq=[b+'+'+z+'='+b,a+'×'+u+'='+a,a+'×'+a+'='+b]
  if(l===2)eq[0]=z+'+'+u+'='+u
  return emit(ls.join(', ')+'에 '+v.join(', ')+'을 한 번씩 넣어 식을 완성하시오.\n'+sample(eq,3).join(', ')+(l===0?' '+a+'='+x+'입니다.':''),name(ls,v),
   ['더해도 값이 바뀌지 않는 '+z+'은 0입니다. '+a+'은 0이 아니므로 '+u+'은 1입니다.',x+'×'+x+'='+x*x+'이므로 '+a+'='+x+', '+b+'='+x*x+'입니다.'])
 }
 if(j===6){
  const [x,y,z,k]=sample([[2,1,4,2],[2,6,5,2],[4,2,8,2],[4,7,9,2],[1,7,5,3],[2,4,7,3],[3,1,9,3],[2,3,9,4],[1,3,9,7]],1)[0]
  const letters=sample(symbolPool,3),[a,b,c]=letters,r=y-x
  const clue=(r>0?a:b)+'+'+Math.abs(r)+'='+(r>0?b:a)
  const candidates=seq(9).map(i=>i+1).filter(i=>i+r>0&&i+r<10&&(11*i+r)*k<100)
  return emit(linked+' '+letters.join(', ')+'의 값을 각각 구하시오.\n'+clue+', '+Array(k).fill(a+b).join('+')+'='+c+a+(l===0?' (단, '+a+'은 '+(x+1)+'보다 작습니다.)':''),
   name(letters,[x,y,z]),['두 자리 결과가 되도록 첫 식에 맞는 '+a+'의 후보를 찾으면 '+candidates.filter(d=>l||d<=x).join(', ')+'입니다.','일의 자리에서 '+b+'에 '+k+'을 곱한 끝이 '+a+'이어야 합니다. '+y+'×'+k+'='+y*k+'입니다.',(10*x+y)+'×'+k+'='+(10*z+x)+'입니다.'])
 }
 if(j===7){
  const [x,y,z,t,k]=sample([[5,3,8,2,5],[3,2,5,1,6],[4,3,7,1,8]],1)[0]
  const letters=sample(symbolPool,4),[a,b,c,d]=letters
  const eq=[a+'+'+b+'='+c,a+'+'+a+'='+Array(k).fill(d).join('+'),a+'+'+a+'='+c+'+'+d]
  return emit(linked+' '+b+'의 값을 구하시오.\n'+sample(eq,3).join(', ')+(l===0?' '+d+'='+t+'입니다.':''),y,
   ['두 배인 '+a+'+'+a+'는 '+d+'의 '+k+'배입니다. 또 '+c+'가 '+d+'의 '+(k-1)+'배이므로 한 자리인지 확인합니다.',d+'='+t+'이면 '+a+'='+x+', '+c+'='+z+'입니다.',b+'='+z+'−'+x+'='+y+'입니다.'])
 }
 if(j===10){
  const letters=sample([...'ABCDEFG'],7),[a,b,c,d,e,f,g]=letters
  const parts=[b+'+'+c+'='+d,a+'×'+c+'='+e,b+'×'+b+'='+f,b+'×'+c+'='+g]
  const target=sample(letters,[3,rand(5,7),6][l]),v=[4,3,2,5,8,9,6],ds=target.map(x=>v[letters.indexOf(x)])
  return emit(linked+' '+target.join('+')+'의 값을 구하시오.\n'+sample(parts,4).join(', ')+(l===0?' '+b+'=3입니다.':''),sum(ds),[b+'의 제곱이 한 자리이고 서로 다르므로 '+b+'은 2 또는 3입니다.','2이면 '+c+'는 3 또는 4여야 하지만 4는 이미 제곱에 쓰이고 3이면 '+a+'×3이 한 자리가 되지 않습니다.','따라서 '+name(letters,v)+'입니다. '+ds.join('+')+'='+sum(ds)+'입니다.'])
 }
 const letters=sample([...'ABCDEF'],6),[a,b,c,d,e,f]=letters,t=sample([2,5],1)[0],x=(13+t)/3
 const parts=[b+'×'+d+'='+d,a+'×'+a+'='+f,b+'+'+d+'='+a,c+'×'+d+'='+e+'+'+t,b+'+'+c+'+'+e+'='+a+'+'+d+'+'+f]
 const target=sample(letters,2+l),ds=target.map(q=>[3,1,x,2,13-x,9][letters.indexOf(q)])
 return emit(linked+' '+target.join('+')+'의 값을 구하시오.\n'+sample(parts,5).join(', '),sum(ds),[b+'=1입니다. '+a+'은 제곱이 한 자리라 2 또는 3이고 2이면 '+d+'도 1이 되어 안 됩니다.',a+'=3, '+d+'=2, '+f+'=9입니다. '+c+'+'+e+'=13이고 '+c+'×2='+e+'+'+t+'입니다.','두 식을 더하면 '+c+'×3='+(13+t)+'입니다. 따라서 '+c+'='+x+', '+e+'='+(13-x)+'입니다. '+ds.join('+')+'='+sum(ds)+'입니다.'])
}
