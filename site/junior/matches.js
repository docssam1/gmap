// Seven segment digits; operators and equality sign never change.
const shapes=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg']
const edges=[[0,0,18,0],[18,0,18,23],[18,23,18,46],[0,46,18,46],[0,23,0,46],[0,0,0,23],[0,23,18,23]]
const changes=shapes.map(old=>shapes.map((s,i)=>[i,[...old].filter(q=>!s.includes(q)).length,[...s].filter(q=>!old.includes(q)).length]).filter(([,sub,add])=>sub+add>0&&sub<=1&&add<=1))
function draw(s){
 const line=(a,b,x,y)=>'<path d="M'+a+' '+b+'L'+x+' '+y+'" stroke="#915027" stroke-width="4" stroke-linecap="round"/>'
 return [...s].map((q,i)=>{
  const x=210-16*s.length+32*i+7
  if(q==='=')return line(x,75,x+18,75)+line(x,87,x+18,87)
  if(q==='+'||q==='−')return line(x,81,x+18,81)+(q==='+'?line(x+9,72,x+9,90):'')
  return [...shapes[+q]].map(id=>{const [a,b,c,d]=edges[id.charCodeAt(0)-97];return line(x+a+(a!==c?2:0),58+b+(b!==d?2:0),x+c-(a!==c?2:0),58+d-(b!==d?2:0))}).join('')
 }).join('')
}
function valid(s){
 const v=/^([1-9]\d*|0)([+−])([1-9]\d*|0)=([1-9]\d*|0)$/.exec(s)
 return v&&+v[1]+(v[2]==='+'?1:-1)*+v[3]===+v[4]
}
function edits(s,removed,added){
 const result=[]
 function step(str,i,sub,add){
  if(!sub&&!add){result.push(str);return}
  for(;i<str.length;i++)for(const [q,x,y] of changes[str[i]]||[]){
   if(x<=sub&&y<=add)step(str.slice(0,i)+q+str.slice(i+1),i+1,sub-x,add-y)
  }
 }
 step(s,0,removed,added)
 return result
}
export function matches(j,L,rand,emit){
 const x=rand(8+18*L,18+37*L),y=rand(2,x-1),op=rand(0,1)?'+':'−'
 const answer=x+op+y+'='+(op==='+'?x+y:x-y)
 const remove=j===7?rand(0,1):1,add=j===1?0:j===7?1-remove:1
 const list=edits(answer,add,remove).filter(v=>!valid(v)&&!/(^|[=+−])0\d/.test(v))
 if(!list.length)return null
 const puzzle=list[rand(0,list.length-1)]
 if(edits(puzzle,remove,add).filter(valid).length!==1)return null
 const moves=[...answer].flatMap((q,i)=>puzzle[i]!==q?[(i+1)+'번째 기호 '+puzzle[i]+' → '+q]:[])
 return emit('연산 기호와 등호는 그대로 두고 숫자의 성냥개비 한 개를 '+(!add?'빼어':!remove?'더해':'옮겨')+' 바른 식을 만드시오. 맨 앞에 0을 붙일 수 없습니다.',answer,['왼쪽부터 연산 기호와 등호도 한 칸씩 세어 위치를 찾습니다.',moves.join(', ')+'. 바꾼 뒤 양쪽을 계산하면 '+answer+'입니다.'],draw(puzzle))
}
