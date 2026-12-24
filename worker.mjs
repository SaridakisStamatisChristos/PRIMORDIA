import {step} from './engine.mjs'
import {scan,mechanism} from './observe.mjs'

function simulate(s,n,tests){
 const start=s.births
 let exposure=0
 for(let i=0;i<n&&!s.result&&s.cells.length;i++){
  const count=s.evo.findings.length
  step(s);exposure+=s.cells.length
  if(tests&&s.evo.findings.length>count){
   for(const [t,msg] of s.evo.findings.slice(count)){
    const bit=mechanism(msg)
    if(!bit||(s.knockout&bit))continue
    const a=structuredClone(s),b=structuredClone(s)
    b.knockout=(b.knockout||0)|bit
    tests.push({bit,t,baseline:simulate(a,200),blocked:simulate(b,200)})
   }
  }
 }
 return {cells:s.cells.length,births:s.births-start,exposure}
}
self.onmessage=({data:{world,bit,ticks}})=>{
 if(bit){
  const control=structuredClone(world)
  control.knockout=(control.knockout||0)|bit
  const baseline=simulate(world,200),blocked=simulate(control,200)
  postMessage({bit,baseline,blocked})
  return
 }
 const end=world.t+ticks,tests=[]
 let next=world.t+1200
 do{
  simulate(world,200,tests)
  const done=world.t>=end||world.result||!world.cells.length
  const save=done||world.t>=next
  if(save)next=world.t+1200
  postMessage({tests,pairs:world.tissue.paired,depth:world.tissue.depth,done:!!done,t:world.t,n:world.cells.length,peak:scan(world).peak,world:save?world:null})
  if(done)return
 }while(world.t<end)
}
