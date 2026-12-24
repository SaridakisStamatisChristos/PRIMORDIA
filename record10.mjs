import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=fs.readFileSync('loom.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const labor=process.argv[2]!=='long'
const score=labor?14:10
const row=rows.sort((a,b)=>b[score]-a[score]||a[15]-b[15])[0]
const end=row[labor?15:18]
const [panel,seed,mask]=row
const w=(await WebAssembly.instantiate(fs.readFileSync(process.env.WASM||'world.wasm'))).instance.exports
w.init(seed,mask)
const history=Array(68),events=new Map(),origins=new Map()
let prev=new Map(),last
for(let tick=1;tick<=end;tick++){
 w.run(1)
 const ptr=w.view(),a=new Int32Array(w.memory.buffer,ptr,13896)
 const now=new Map(),pieces=new Map(),frame=[]
 for(let p=32;p<9248;p+=24){
  const cell=a[p+7],id=a[p+16]
  if(!cell)continue
  if(prev.has(cell)&&prev.get(cell)!==id)origins.set(id,[tick,prev.get(cell)])
  now.set(cell,id)
  frame.push([(p-32)/24,id,a[p+12],cell])
  if(a[p+22]&&!events.has(id))pieces.set(id,[a[p+22],a[p+8]])
 }
 history[tick%68]=frame
 const sets=new Map()
 for(const [id,[depth,family]] of pieces){
  const [split,parent]=origins.get(id)
  if(!sets.has(parent))sets.set(parent,{split,parent,depth,tick,family,pieces:[]})
  const e=sets.get(parent)
  assert.equal(e.split,split)
  e.pieces.push(id)
 }
 for(const e of sets.values()){
  assert.ok(e.pieces.length>=2)
  assert.ok(tick-e.split<=65&&tick-e.split>=4)
  e.frames=[e.split-1,e.split,tick].map((t,j)=>history[t%68].filter(c=>j?e.pieces.includes(c[1]):c[1]===e.parent))
  const old=new Set(e.frames[0].map(c=>c[3]))
  for(const id of e.pieces){
   const born=e.frames[1].filter(c=>c[1]===id)
   assert.ok(born.some(c=>old.has(c[3])))
   const grown=e.frames[2].filter(c=>c[1]===id)
   assert.ok(grown.length>born.length)
   assert.ok(grown.some(c=>!born.some(b=>c[3]===b[3])))
   events.set(id,e)
  }
  // Independently identify unbroken runs using the entire frame, including
  // fragments that never regrow. New births cannot replace a missing ID.
  const surviving=new Set(history[e.split%68].map(c=>c[3]))
  e.intact=[...old].every(id=>surviving.has(id))
  if(!labor&&tick===end&&e.pieces.includes(a[11580]))last=e
 }
 prev=now
}
if(labor)last=events.get(row[16])
const chain=[]
while(last?.intact&&chain.length<row[score]){chain.unshift(last);last=events.get(last.parent)}
assert.equal(chain.length,row[score])
chain.forEach((e,i)=>{e.originalDepth=e.depth;e.depth=i+1})
assert.equal(new Set(chain.map(e=>e.family)).size,1)
const evidence=[]
if(labor){
 // Revisit only the chosen groups, reconstruct age and check recent actions.
 const ids=[...chain.map(e=>e.parent),row[16]]
 w.init(seed,mask)
 const ages=new Map(),found=new Map()
 for(let tick=1;tick<=end;tick++){
  w.run(1)
  const p=w.view(),a=new Int32Array(w.memory.buffer,p,13896+384*3)
  const frames=new Map()
  for(let i=0;i<384;i++){
   const j=32+24*i,id=a[j+16]
   if(!ids.includes(id)||found.has(id))continue
   if(!frames.has(id))frames.set(id,[])
   const k=13896+3*i
   frames.get(id).push([i,id,a[j+12],a[j+7],a[k+1],a[k+2]])
  }
  for(const [id,frame] of frames){
   const age=frame.length===1?0:(ages.get(id)||0)+1
   ages.set(id,age)
   if(age>=5&&frame.some(c=>c[4]>=2&&!c[5])&&frame.some(c=>!c[4]&&c[5]))found.set(id,{id,tick,frame})
  }
 }
 for(const id of ids){assert.ok(found.has(id));evidence.push(found.get(id))}
 for(const [i,e] of chain.entries()){
  assert.ok(evidence[i].tick<e.split)
  assert.ok(e.pieces.includes(evidence[i+1].id))
 }
}
console.log(JSON.stringify({panel,seed,mask,chain,evidence}))
