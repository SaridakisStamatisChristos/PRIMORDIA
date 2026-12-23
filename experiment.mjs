import {create,observations,step} from './engine.mjs'
console.log('seed knockout finalCells births maxGroup maxBondSeconds emittedCellTicks responsiveCellTicks sentEnergy')
for(const seed of [42,71,7281])for(const knockout of [0,1,2,4,7,"silent"]){
 const s=create(seed,false,knockout==="silent")
 s.knockout=Number(knockout)||0
 let group=0,age=0,emit=0,rx=0,sent=0
 for(let i=0;i<2400&&s.cells.length;i++){
  step(s)
  const o=observations(s)
  group=Math.max(group,o.largest);age=Math.max(age,o.oldest)
  emit+=o.tx;rx+=o.rx;sent+=o.transfer
 }
 console.log(seed,knockout,s.cells.length,s.births,group,age/20,emit,rx,sent.toFixed(2))
}
