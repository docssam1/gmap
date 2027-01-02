import assert from 'node:assert/strict'
import {supported,produce,hasRound3,hasRound4,hasRound5,hasRound6} from '../site/junior/generate.js'
import {hasGeometry} from '../site/junior/geometry.js'
import {hasNext} from '../site/junior/next.js'
const lengths=[17,17,17,17,16,17,16,12,16,17,16,18,18,16,17,14,14,13,12,14,14,15,15,15,14,15,15,16,15,16]
let seed=179,count=0
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let c=1;c<=30;c++)for(let j=0;j<lengths[c-1];j++){
  assert.equal(produce(c,j,0,rng),null)
  if(!supported(c,j))continue
  count++
  for(let level=1;level<=3;level++){
    const seen=new Set()
    for(let x=0;x<20;x++){
      let w
      for(let k=0;k<80&&!w;k++)w=produce(c,j,level,rng)
      assert.ok(w,[c,j,level])
      const [prompt,answer,steps,svg]=w
      assert.doesNotMatch(JSON.stringify(w),/NaN|Infinity|undefined|null/)
      assert.ok(prompt&&answer&&steps.length>=2)
      if(c===2||c===16)assert.ok(svg)
      if(c===15&&(j===2||j===6)){
        const [rate,start]=prompt.match(/\d+/g).map(Number)
        let remaining=start,drinks=start
        while(remaining>=rate){
          const buy=Math.floor(remaining/rate)
          drinks+=buy
          remaining=remaining%rate+buy
        }
        assert.equal(answer,drinks+'병')
      }
      seen.add(prompt+svg)
      if(process.argv.includes('--samples'))console.log(JSON.stringify([c,j,level,...w,hasRound6(c,j)?6:hasRound5(c,j)?5:hasRound4(c,j)?4:hasRound3(c,j)?3:hasGeometry(c,j)||hasNext(c,j)]))
    }
    assert.ok(seen.size>1,[c,j,level])
  }
}
assert.equal(count,464)
console.error(count+' sources × 3 levels × 20 samples passed')
