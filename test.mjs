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
  c.net=[];c.state=[]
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
import {validNet,validEvolution,edit,express,diffuse,lineage} from './evolution.mjs'
import {scan,detect,mechanism} from './observe.mjs'
test('structural edits maintain valid recurrent edges across growth and deletion',()=>{
 const s=create(71,false,true),net=[]
 for(let i=0;i<120;i++)assert.ok(edit(s,net,0))
 assert.equal(net.length,120)
 assert.ok(edit(s,net,1));assert.equal(net.length,121)
 for(let i=0;i<121;i++){edit(s,net,3);edit(s,net,2);assert.ok(validNet(net))}
 assert.equal(net.length,0)
 assert.equal(validNet([[12,13,0,0,0,1,1]]),false)
})
test('real parent survives in genealogy after separation and loss',()=>{
 const s=create(71,false,true)
 const a=s.cells[0]
 s.cells=[a];a.e=120
 step(s)
 const child=s.cells[1]
 assert.equal(child.sire,a.id);assert.equal(child.parent,0)
 s.cells.shift()
 assert.deepEqual(lineage(s,child).map(r=>r[0]),[child.id,a.id])
 assert.equal(child.root,a.id)
})
test('chemistry respects walls and dissipates while recycling',()=>{
 const s=create(50);s.wall=true
 const {nutrient,waste}=s.evo
 nutrient.fill(0);waste[11]=10;diffuse(s)
 assert.equal(s.evo.waste[12],0)
 assert.ok(s.evo.waste[10]>0&&s.evo.nutrient[11]>0)
 const sum=a=>a.reduce((x,y)=>x+y,0)
 assert.ok(Math.abs(sum(s.evo.waste)+sum(s.evo.nutrient)-9.9376)<1e-8)
})
test('same genome can allocate differently according to local resources',()=>{
 const s=create(71,false,true)
 const a=s.cells[0],b=structuredClone(a)
 a.net=b.net=[[7,0,3,0,-1,7,2]]
 a.state=[0];b.state=[0];a.x=10;b.x=70;a.y=b.y=10
 s.evo.nutrient[0]=10;s.evo.nutrient[1]=0
 const x=[],y=[]
 for(let i=0;i<50;i++){express(s,a,x,0);express(s,b,y,0)}
 assert.ok(a.expression>.5&&b.expression<-.5&&x[2]>y[2]&&a.uptake>b.uptake)
 s.knockout=32;express(s,a,x,0);assert.equal(a.expression,0)
})
test('neutral founders evolve graph structure only with structural mutation',()=>{
 const s=create(42,false,true)
 const fixed=structuredClone(s);fixed.knockout=8
 run(s,300);run(fixed,300)
 assert.ok(s.evo.changes[0]>0);assert.equal(scan(fixed).peak,0)
 assert.ok(validEvolution(s))
 assert.ok(s.evo.findings.length&&s.evo.findings.every(([,msg])=>mechanism(msg)))
 const before=JSON.stringify(s);detect(s);assert.equal(JSON.stringify(s),before)
})
test('checkpoint preserves active graph and chemistry and rejects a bad state',()=>{
 const a=run(create(42,false,true),400),b=JSON.parse(JSON.stringify(a))
 assert.ok(validEvolution(b))
 assert.deepEqual(run(a,30),run(b,30))
 b.cells[0].state.push(9);assert.equal(validEvolution(b),false)
})
test('v2 world and DNA migrate without losing fixed traits',()=>{
 const s=create(11);s.v=2;delete s.evo
 const g=s.cells[0].g.slice()
 upgrade(s);assert.ok(validEvolution(s));assert.deepEqual(s.cells[0].g,g)
 const dna=structuredClone(s.cells[0]);apply(s,'Seed',500,500,dna)
 assert.deepEqual(s.cells.at(-1).net,dna.net)
 assert.notEqual(s.cells.at(-1).net,dna.net)
})
