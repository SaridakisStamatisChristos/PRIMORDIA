import test from 'node:test'
import assert from 'node:assert/strict'
import {create,census,apply,step,validGene,cap} from './engine.mjs'
function run(s,n){for(let i=0;i<n;i++)step(s);return s}
test('determinism including JSON resume',()=>{
 const s=run(create(7281),200)
 assert.deepEqual(run(JSON.parse(JSON.stringify(s)),200),run(create(7281),400))
 assert.ok(s.births&&s.kills)
 assert.ok(s.cells.some(c=>c.gen>0))
 assert.ok(s.cells.every(validGene))
})
test('environment, limits and tools',()=>{
 const s=create(71)
 const n=s.food.length
 apply(s,'Bloom',10,10)
 assert.equal(s.food.length,n+160)
 apply(s,'Seed',600,400,{k:0,g:s.cells[0].g})
 assert.equal(census(s)[0],58)
 apply(s,'Impact',600,400)
 assert.ok(s.cells.every(c=>Math.hypot(c.x-600,c.y-400)>125))
 apply(s,'Divide')
 const sides=new Map(s.cells.map(c=>[c.id,c.x<600]))
 run(s,100)
 assert.ok(s.cells.every(c=>!sides.has(c.id)||sides.get(c.id)===(c.x<600)))
 assert.ok(s.cells.length<=cap)
 assert.equal(validGene({k:2,g:[1]}),false)
})
test('trial limits, seasons and end state',()=>{
 const s=create(42,true)
 for(let i=0;i<8;i++)assert.ok(apply(s,'Divide'))
 assert.equal(apply(s,'Bloom',0,0),false)
 run(s,600);assert.equal(s.env[0],6)
 run(s,600);assert.equal(s.env[0],35)
 run(s,1200);assert.ok(s.result)
 console.log(s.result,census(s))
 const t=s.t;step(s);assert.equal(s.t,t)
})
test('extinction',()=>{
 const s=create(1,true);s.cells=[];step(s);assert.equal(s.result,'Trial lost')
})
