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
import {observations,upgrade} from './engine.mjs'
function pair(){
 const s=create(3)
 s.cells.length=2;s.food=[];s.env[3]=0
 for(const [i,c] of s.cells.entries()){
  c.x=590+i*18;c.y=200;c.g.fill(0,11);c.e=i?20:80;c.g[17]=1
 }
 s.cells[1].parent=s.cells[0].id
 return s
}
test('lossy energy exchange and causal signal response',()=>{
 const s=pair(),[a,b]=s.cells
 a.g[18]=2;a.g[11]=-2;b.g[15]=1
 const control=structuredClone(s);control.knockout=2
 step(s);step(control)
 assert.ok(a.sent>0)
 assert.ok(Math.abs((b.e-control.cells[1].e)-a.sent*.92)<1e-10)
 assert.equal(b.received,0)
 const silent=structuredClone(s);silent.knockout=1
 step(s);step(silent)
 assert.ok(b.received>0);assert.equal(silent.cells[1].received,0)
 assert.notEqual(b.x,silent.cells[1].x)
})
test('links persist, sever, never cross the rift',()=>{
 const s=pair()
 run(s,10);assert.equal(observations(s).oldest,10)
 s.cells[0].x=590;s.cells[1].x=610
 apply(s,'Divide');step(s)
 assert.equal(observations(s).links,0)
 assert.equal(observations(s).rx,0)
})
test('legacy DNA loads with neutral extensions',()=>{
 const s=create();s.v=1
 for(const c of s.cells)c.g.length=11
 upgrade(s);step(s);assert.ok(s.cells.every(validGene))
})
test('founders start unattached and adhesion can be disabled',()=>{
 const s=create(42);assert.equal(observations(s).links,0)
 const off=structuredClone(s);off.knockout=4
 run(s,150);run(off,150)
 assert.ok(observations(s).links>0);assert.equal(observations(off).links,0)
})
