import {create,step} from './engine.mjs'
import assert from 'node:assert/strict'
// Post-hoc inspection of the repeated event in the first cohort.
const s=create(7281,false,true)
s.knockout=64
const frames=[]
const tracked=new Set([1938,1967,1968,1988,1989])
const seen=new Map(), events=[]
const targets=new Map([[15876,1938],[15942,1967]])
while(s.cells.length&&s.t<72000){
 const count=s.tissue.paired,peak=s.tissue.peak
 const id=targets.get(s.t+1)
 const before=id?s.cells.filter(c=>c.body===id).map(c=>[c.id,c.parent]):[]
 step(s)
 if(s.t>=15870&&s.t<=16002&&s.t%3===0){
  frames.push([s.t,s.cells.filter(c=>tracked.has(c.body)).map(c=>[c.id,c.parent,c.body,Math.round(c.x),Math.round(c.y),Math.round(c.g[0])])])
 }
 if(s.tissue.peak>peak&&s.tissue.peak===60)events.push({tick:s.t,peak:s.tissue.peak})
 if(id){
  const now=new Map(s.cells.map(c=>[c.id,c]))
  const died=before.filter(([k])=>!now.has(k)).map(([k])=>k)
  const severed=before.filter(([k,p])=>p&&now.has(k)&&now.has(p)&&now.get(k).parent!==p)
  const parts=s.tissue.pending.find(p=>p.from===id)
  const groups=s.tissue.active.filter(b=>parts.ids.includes(b.id)).map(b=>[b.id,b.n])
  events.push({tick:s.t,id,size:before.length,died,severed,groups})
 }
 for(const row of s.tissue.history.slice(s.tissue.history.length-(s.tissue.paired-count))){
  const [split,when,root,parent,depth,...children]=row
  if(targets.has(split)){
   const groups=s.tissue.active.filter(b=>children.includes(b.id)).map(b=>[b.id,b.n,b.young])
   events.push({tick:when,root,parent,depth,groups})
  }
  if(depth>1)assert.equal(seen.get(parent)[4],depth-1)
  for(const id of children)seen.set(id,row)
 }
}
assert.equal(s.tissue.depth,2)
assert.equal(s.tissue.paired,28)
console.log(JSON.stringify({seed:s.seed,disabled:s.knockout,events,extinction:s.t},null,2))
if(process.argv[2]){
 const {writeFileSync}=await import('node:fs')
 writeFileSync(process.argv[2],JSON.stringify(frames)+'\n')
}
