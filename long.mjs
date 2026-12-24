import {create,step} from './engine.mjs'
import {validBodies} from './multicell.mjs'
import {validEvolution} from './evolution.mjs'
import assert from 'node:assert/strict'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
const follow=process.argv.includes('--follow')
const seeds=follow?Array.from({length:10},(_,i)=>2001+i):[42,71,7281,113,937]
const masks=follow?[0,64]:[0,4,64,128],ticks=72000
function run(seed,mask){
 const s=create(seed,false,true)
 assert.ok(s.cells.every(c=>!c.parent&&!c.net.length&&c.dev.every(v=>v===0)&&c.g.slice(11).every(v=>v===0)))
 s.knockout=mask
 let cellTicks=0,attached=0,fluxTicks=0,peakController=0
 const records=[]
 while(s.t<ticks&&s.cells.length){
  const before=s.tissue.paired
  step(s)
  const t=s.tissue
  for(const row of t.history.slice(t.history.length-(t.paired-before)))records.push(row)
  cellTicks+=s.cells.length
  for(const c of s.cells){
   if(c.body)attached++
   if(c.flow>0)fluxTicks++
   peakController=Math.max(peakController,c.net.length)
  }
  if(s.t%12000===0)console.error(seed,mask,s.t,s.cells.length,t.paired)
 }
 const t=s.tissue
 assert.ok(validBodies(s)&&validEvolution(s))
 assert.equal(records.length,t.paired)
 if(mask&4)assert.equal(attached+t.peak+t.splits+t.paired,0)
 if(mask&64)assert.equal(t.transport,0)
 return {summary:[seed,mask,s.t,s.cells.length,s.births,cellTicks,attached,t.peak,t.longest,t.splits,t.paired,t.depth,t.first,t.diverse,t.transport.toFixed(5),fluxTicks,peakController],records}
}
if(isMainThread){
 const queue=seeds.flatMap(seed=>masks.map(mask=>[seed,mask]))
 const out=[]
 async function next(){
  while(queue.length){
   const job=queue.shift()
   const result=await new Promise((ok,fail)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:job})
    w.once('message',ok);w.once('error',fail)
   })
   console.error('completed',result.summary.join(','))
   out.push(result)
  }
 }
 await Promise.all(Array.from({length:Number(process.env.JOBS)||5},next))
 out.sort((a,b)=>a.summary[0]-b.summary[0]||a.summary[1]-b.summary[1])
 console.log('seed,disabled,ticks,finalCells,births,cellTicks,attachedCellTicks,peakGroup,maxGroupTicks,splits,pairedRegrowth,cycleDepth,firstPairTick,maxMixedTicks,poreEnergy,recipientTicks,peakNeurons')
 for(const row of out)console.log(row.summary.join(','))
 if(process.argv[2]){
  const {writeFileSync}=await import('node:fs')
  writeFileSync(process.argv[2],JSON.stringify(out.map(({summary:[seed,disabled],records})=>({seed,disabled,records})),null,2)+'\n')
 }
}else parentPort.postMessage(run(...workerData))
