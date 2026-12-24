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
import {contacts,censusBodies,validBodies,bud,equip} from './multicell.mjs'
function chain(n=4){
 const s=create(71,false,true)
 s.cells.length=n
 s.cells.forEach((c,i)=>{
  c.parent=i?s.cells[i-1].id:0;c.x=200+i*15;c.y=200
 })
 censusBodies(s)
 return s
}
function grow(s,parent){
 const c=structuredClone(parent)
 c.parent=parent.id;c.id=++s.uid;c.sire=parent.id;c.body=0
 s.cells.push(c)
 return c
}
test('bond transport conserves energy less the channel loss, and requires bilateral expression',()=>{
 const s=chain(2),[a,b]=s.cells
 a.e=100;b.e=1;a.dev[0]=2
 contacts(s);assert.equal(s.tissue.transport,0)
 b.dev[0]=2
 const off=structuredClone(s);off.knockout=64;contacts(off)
 assert.equal(off.tissue.transport,0)
 contacts(s);assert.ok(b.e>1&&a.e<100)
 assert.ok(Math.abs(a.e+b.e+.04*s.tissue.transport-101)<1e-10)
})
test('many recipients cannot overdraw a central cell',()=>{
 const s=chain(50)
 for(const c of s.cells){c.dev[0]=3;c.e=1;c.parent=1}
 s.cells[0].parent=0;s.cells[0].e=100
 contacts(s);assert.ok(Math.abs(s.cells[0].e-85)<1e-9)
})
test('same genome expresses different states at different positions and can partition them',()=>{
 const s=chain(3),[a,b,c]=s.cells
 for(const x of s.cells){x.dev[3]=.5;x.dev[9]=1}
 contacts(s);assert.ok(b.mark>a.mark);assert.equal(a.mark,c.mark)
 const daughter=structuredClone(a)
 bud(s,daughter,a);assert.ok(daughter.mark>0&&a.mark<0)
 s.knockout=128;contacts(s)
 assert.ok(s.cells.every(x=>x.mark===0))
})
test('two surviving and growing fragments required, followed by a second verified cycle',()=>{
 const s=chain(),[a,b,c,d]=s.cells
 s.t=61;c.parent=0;censusBodies(s)
 assert.equal(s.tissue.splits,1)
 s.t+=60
 const e=grow(s,b);censusBodies(s);assert.equal(s.tissue.paired,0)
 grow(s,d);censusBodies(s)
 assert.equal(s.tissue.paired,1);assert.equal(s.tissue.depth,1)
 const f=grow(s,e);censusBodies(s)
 s.t++;e.parent=0;censusBodies(s)
 grow(s,a);grow(s,f);s.t+=60;censusBodies(s)
 assert.equal(s.tissue.paired,2);assert.equal(s.tissue.depth,2)
 assert.ok(s.tissue.history[0].slice(5).includes(s.tissue.history[1][3]))
})
test('manual cuts, young groups, short-lived pieces and singletons do not qualify',()=>{
 for(const mode of ['manual','young','lost','singleton','timeout']){
  const s=chain()
  s.t=mode==='young'?30:65
  s.cells[mode==='singleton'?1:2].parent=0
  censusBodies(s,mode==='manual')
  if(mode==='lost')s.cells.pop()
  s.t+=mode==='timeout'?601:80
  grow(s,s.cells[0]);grow(s,s.cells.at(-2));censusBodies(s)
  assert.equal(s.tissue.paired,0,mode)
 }
})
test('v3 migration preserves ancestry, v4 validation rejects invalid development data',()=>{
 const s=run(create(42,false,true),80)
 const tree=structuredClone(s.evo.tree)
 s.v=3;delete s.tissue
 upgrade(s);assert.equal(s.v,4);assert.deepEqual(s.evo.tree,tree)
 assert.ok(validBodies(s))
 s.cells[0].dev[1]=Infinity
 assert.equal(validBodies(s),false);assert.equal(validGene(s.cells[0]),false)
})
test('neutral development, inheritance, cloning and disabled adhesion',()=>{
 const s=create(22,false,true)
 assert.ok(s.cells.every(c=>c.dev.every(v=>v===0)))
 s.knockout=4
 run(s,300)
 assert.ok(s.cells.some(c=>c.dev.some(v=>v!==0)))
 assert.equal(s.tissue.peak,0)
 const a=s.cells.find(c=>c.dev.some(v=>v!==0))
 apply(s,'Seed',500,500,a)
 assert.deepEqual(s.cells.at(-1).dev,a.dev)
 assert.notEqual(s.cells.at(-1).dev,a.dev)
})
