import {create,step} from './engine.mjs'
import {mechanism} from './observe.mjs'
console.log('seed,tick,disabled,normalCells,blockedCells,normalBirths,blockedBirths,trigger')
for(const seed of [42,71,7281,113,937]){
 const world=create(seed,false,true)
 for(let i=0;i<3600&&world.cells.length;i++){
  const n=world.evo.findings.length
  step(world)
  if(world.evo.findings.length===n)continue
  for(const [tick,msg] of world.evo.findings.slice(n)){
   const a=structuredClone(world),b=structuredClone(world)
   b.knockout=mechanism(msg)
   for(let j=0;j<200;j++){step(a);step(b)}
   console.log([seed,tick,b.knockout,a.cells.length,b.cells.length,a.births-world.births,b.births-world.births,msg].join(','))
  }
 }
}
