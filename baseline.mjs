import {create,step} from './engine.mjs'
const seed=Number(process.argv[2])
const s=create(seed,false,true)
let gen=0
while(s.cells.length&&gen<1000&&s.t<1500000){
 step(s)
 for(const c of s.cells)if(c.gen>gen)gen=c.gen
 if(!(s.t%50000))console.error(seed,s.t,gen)
}
console.log([seed,s.t,s.cells.length,s.births,gen,s.tissue.peak,s.tissue.paired,s.tissue.depth].join(','))
