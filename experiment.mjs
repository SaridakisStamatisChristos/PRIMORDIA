import {create,step,observations} from './engine.mjs'
import {scan,assays} from './observe.mjs'
import {validEvolution} from './evolution.mjs'
import assert from 'node:assert/strict'
console.log('seed,disabled,ticks,final,births,cellTicks,peakNodes,add,duplicate,delete,rewire,peakGroup,maxBondTicks,maxSpread,maxDivergence,sensingTicks,energySent,recycled,rootsLeft')
function trial(seed,disabled,ticks){
 const s=create(seed,false,true)
 s.knockout=disabled
 let ct=0,peak=0,group=0,bond=0,spread=0,div=0,rx=0,sent=0
 assert.ok(s.cells.every(c=>!c.net.length&&c.g.slice(11).every(x=>x===0)))
 while(s.t<ticks&&s.cells.length){
  step(s)
  ct+=s.cells.length
  const o=observations(s)
  group=Math.max(group,o.largest);bond=Math.max(bond,o.oldest)
  rx+=o.rx;sent+=o.transfer
  if(s.t%20===0){
   const m=scan(s)
   peak=Math.max(peak,m.peak);spread=Math.max(spread,m.spread);div=Math.max(div,m.divergence)
  }
 }
 assert.ok(validEvolution(s))
 if(disabled&1)assert.equal(rx,0)
 if(disabled&2)assert.equal(sent,0)
 if(disabled&4)assert.equal(group,1)
 if(disabled&8)assert.equal(peak,0)
 if(disabled&16)assert.equal(s.evo.recycled,0)
 if(disabled&32)assert.equal(spread,0)
 console.log([seed,disabled,s.t,s.cells.length,s.births,ct,peak,...s.evo.changes,group,bond,spread.toFixed(4),div.toFixed(4),rx,sent.toFixed(2),s.evo.recycled.toFixed(2),scan(s).origins].join(','))
}
for(const seed of [42,71,7281,113,937])for(const mask of [0,...assays.map(a=>a[0])])trial(seed,mask,3600)
trial(42,0,36000)
