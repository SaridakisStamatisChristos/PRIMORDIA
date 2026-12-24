import fs from 'node:fs'
import assert from 'node:assert/strict'
const w=(await WebAssembly.instantiate(fs.readFileSync('world.wasm'))).instance.exports
const snapshot=()=>{
 const p=w.view(),a=new Int32Array(w.memory.buffer,p,11580)
 const cells=new Map()
 for(let k=32;k<9248;k+=24)if(a[k+7])cells.set(a[k+7],[a[k+19],a[k+16]])
 return {cells,grazed:a[4],washed:a[26],lost:a[11573]}
}
console.log('seed,depth,tick,parent,missingID,priorAge,globalGrazing,globalWash,globalPoreLoss')
for(const n of ['family','rapid','validation']){
 const {seed,mask,chain}=JSON.parse(fs.readFileSync(n+'.json'))
 w.init(seed,mask)
 let prev=0
 for(const e of chain){
  w.run(e.split-prev-1);prev=e.split
  const before=snapshot()
  w.run(1)
  const after=snapshot()
  for(const [id,[age,group]] of before.cells){
   if(group!==e.parent||after.cells.has(id))continue
   assert.ok(e.frames[0].some(c=>c[3]===id))
   console.log([seed,e.depth,e.split,group,id,age,after.grazed-before.grazed,after.washed-before.washed,after.lost-before.lost].join(','))
  }
 }
}
