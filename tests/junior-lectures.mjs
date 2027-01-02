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
  assert.deepEqual(w.slice(0,2),q.v[0].slice(0,2))
  assert.notEqual(w[2][0],q.v[0][2][0])
  if(art&&!art.includes('M20 112'))assert.equal(w[3],art)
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
