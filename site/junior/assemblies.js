import {tiles} from './tiles.js'

const kinds=['정사각형','정삼각형','직각이등변삼각형','가로 2, 세로 1인 직사각형','정삼각형 두 개로 만든 마름모','정삼각형 세 개로 만든 사다리꼴','두 직각변이 1, 2인 직각삼각형','정육각형']
const sources=[[0,4],[1,4],[0,5],[2,4],[1,5],[3,3],[4,3],[5,2],[0,5],[3,4],[6,3],[7,4]]
function boundary(shape){
 const edges=new Map()
 for(const poly of shape)poly.forEach((p,i)=>{
  const q=poly[(i+1)%poly.length],k=[p,q].map(v=>v.map(t=>Math.round(t*1e4)).join()).sort().join('/')
  if(edges.has(k))edges.delete(k)
  else edges.set(k,[p,q])
 })
 return [...edges.values()]
}
function show(shape,x,y,w,h,turn=0,outline=false){
 const flat=shape.flat(),bounds=[0,1].map(i=>flat.map(p=>p[i]))
 const [cx,cy]=bounds.map(b=>(Math.max(...b)+Math.min(...b))/2)
 const [dx,dy]=bounds.map(b=>Math.max(...b)-Math.min(...b))
 const scale=turn%2?Math.min(w/dy,h/dx):Math.min(w/dx,h/dy)
 const point=([a,b])=>{
  let X=a-cx,Y=b-cy
  for(let i=0;i<turn;i++)[X,Y]=[-Y,X]
  return [(x+X*scale).toFixed(3),(y+Y*scale).toFixed(3)].join(',')
 }
 const fill=outline?'':shape.map((p,i)=>'<polygon points="'+p.map(point).join(' ')+'" fill="'+(i%2?'#d5efea':'#f1faf8')+'" stroke="#559b99" stroke-width=".85"/>').join('')
 return '<g>'+fill+'<path d="'+boundary(shape).map(([a,b])=>'M'+point(a)+'L'+point(b)).join('')+'" stroke="#16465c" stroke-width="1.6"/></g>'
}
function gallery(list,cy,h,turns,outline){
 const rows=Math.ceil(list.length/6),cols=Math.ceil(list.length/rows),width=422/cols
 return list.map((shape,i)=>show(shape,(i%cols+.5)*width-1,cy+(Math.floor(i/cols)-(rows-1)/2)*h/rows,width-12,h/rows-6,turns?.[i]||0,outline)).join('')
}
export function assemble(j,l,rand,sample){
 const [kind,n]=sources[j]
 let pool=tiles[kind][n]
 if(j===8)pool=pool.filter(s=>boundary(s).length===12)
 const limit=Math.min(4,pool.length-1)
 const given=sample(pool,l===0?rand(Math.max(1,limit-1),limit):l===2?rand(1,Math.min(2,limit)):rand(1,limit))
 const missing=pool.filter(s=>!given.includes(s))
 const turns=given.map(()=>l?rand(1,3):0)
 const tile=pool[0][0]
 const base=show([tile],32,23,50,42)+'<text x="77" y="29" font-size="16">× '+n+'</text>'
 const f=base+'<path d="M99 0V49" stroke="#98b8c2"/><g transform="translate(107 0) scale(.74  .74)">'+gallery(given,33,66,turns,l===2)+'</g>'
 const prompt='왼쪽의 '+kinds[kind]+' 조각 '+n+'개를 겹치지 않게 같은 길이의 변 전체끼리 붙입니다. '+(j===8?'한 변이 1일 때 둘레가 12인 모양 중 ':'')+'오른쪽에 이미 그려진 모양을 제외하고 나머지 모양을 모두 그리시오. 돌리거나 뒤집어 포개지는 외곽선은 한 가지로 셉니다.'
 const hints=['한 조각을 놓고 빈 변마다 같은 길이의 변을 맞춥니다. 새 조각을 뒤집어서도 붙여 봅니다.',
  (j===8?'다섯 조각의 20변에서 붙인 곳마다 2변씩 뺍니다. 4곳을 붙인 경우만 남깁니다. ':'')+'안쪽 선을 지우고 외곽선을 돌리거나 뒤집어 겹치는 것을 지우면 모두 '+pool.length+'가지입니다.',
  '보기의 '+given.length+'가지를 빼면 '+missing.length+'가지입니다. 아래 그림의 안쪽 선은 붙인 자리입니다.']
 const ink='<path d="M0 57H420" stroke="#b2c6cb" stroke-width="1"/>'+gallery(missing,116,108)
 return [prompt,missing.length+'가지',hints,f,['','',ink]]
}
