import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {concepts,teach,annotateOriginal} from '../site/junior/generate.js'
const path=new URL('../site/data/junior-v1.json',import.meta.url)
const units=existsSync(path)?JSON.parse(readFileSync(path)).units:null
const expected=[3,2,2,2,2,3]
function check(w){
 assert.ok(w[2].every(s=>s&&s.length))
 assert.equal(w[2].length,w[4].length)
 assert.ok(w[3]&&w[4].some(Boolean))
 assert.doesNotMatch(JSON.stringify(w),/NaN|undefined|https?:\/\/(?:www\.)?youtu/)
}
let count=0,steps=0
for(let c=1;c<=30;c++){
 const deck=concepts(c)
 assert.equal(deck.length,expected[c-1]??1)
 for(const lesson of deck)check(lesson.w)
 if(!units)continue
 for(const [i,q] of units[c].bank.entries()){
  const w=structuredClone(q.v[0])
  annotateOriginal(c,i,w)
  const art=w[3]
  teach(c,i,w)
  const id=c+'.'+i
  const original=t=>['14.4','14.8','14.11'].includes(id)?t.replaceAll('굴','귤'):t
  const prompt=original(q.v[0][0])
  if(id==='26.4')assert.match(w[0],/우리나라의 경기만 모두/)
  else assert.equal(w[0],id==='5.14'?prompt.replace('모두 두 일의','모두 일의'):id==='10.13'?prompt.replace('붙처럼','븝처럼'):prompt)
  const complete={'11.4':'바깥 둘레 10배, 안쪽 둘레 6배, 지름 6cm','30.12':'⑴ 1−1+2=2 또는 1+2−1=2   ⑵ 2−1+1=2'}
  assert.equal(w[1],complete[id]||original(q.v[0][1]))
  if(id==='17.12')assert.equal(w[4].join('').match(/M0 0H40V40H0Z/g).length,7)
  if(id==='27.7'||id==='27.10'){
   assert.match(w[2][2],id==='27.7'?/62 \+ 70 = 132/:/74 \+ 39 = 113/)
   assert.equal(w[4].join('').match(/paint-order/g).length,id==='27.7'?48:35)
  }
  assert.ok(w[4].every(Boolean), 'missing board at '+c+'.'+i)
  if(c===4&&i===14)assert.match(w[2][1],/A가 이미 1/)
  if(c===7&&i===13)assert.match(w[4][2],/합 23/)
  if(c===30&&[0,1,4,5,7].includes(i))assert.ok(w[4].every(t=>t.includes('<path')))
  assert.notEqual(w[2][0],q.v[0][2][0])
  if(c===10&&[3,5,10,11,15].includes(i))assert.match(w[3],/<path transform=|<path stroke-width=/)
  else if(id==='14.11')assert.match(w[3],/M100 116L320 84/)
  else if(id==='11.4')assert.match(w[3],/>ㅇ</)
  else if(art&&!art.includes('M20 112'))assert.equal(w[3],original(art))
  if(c===13&&i===4)assert.match(w[4][3],/24 ÷ 8 = 3/)
  if(c>=7&&i===0){
   const applied=concepts(c,[{v:[w]}])
   assert.equal(applied.length,2)
   assert.equal(applied[1].w,w)
  }
  check(w)
  if(c===5&&i===5)assert.match(w[2].join(' '),/315\+12600=12915/)
  if(c===6&&i===10)assert.match(w[2].join(' '),/245\+470−22=693/)
  count++;steps+=w[2].length
 }
}
assert.deepEqual(concepts(31),[])
if(units)assert.equal(count,464)
console.log('38 concept boards passed',units?{count,steps}:'(no local unit data)')
