import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=fs.readFileSync('pulse.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const row=rows.filter(r=>process.argv[2]==='free'?r[0]%3===2:process.argv[2]==='response'?r[0]>=6:true).sort((a,b)=>b[12]-a[12]||a[14]-b[14]||a[1]-b[1])[0]
const [panel,seed,mask]=row
const w=(await WebAssembly.instantiate(fs.readFileSync(process.env.WASM||'world.wasm'))).instance.exports
w.init(seed,mask)
const history=Array(68),events=new Map(),origins=new Map()
let prev=new Map(),last
for(let tick=1;tick<=row[14];tick++){
 w.run(1)
 const ptr=w.view(),a=new Int32Array(w.memory.buffer,ptr,9248)
 const now=new Map(),pieces=new Map(),frame=[]
 for(let p=32;p<a.length;p+=24){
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
  if(tick===row[14]&&e.pieces.includes(row[15]))last=e
 }
 prev=now
}
const chain=[]
while(last?.intact){chain.unshift(last);last=events.get(last.parent)}
assert.equal(chain.length,row[12])
chain.forEach((e,i)=>{e.originalDepth=e.depth;e.depth=i+1})
assert.equal(new Set(chain.map(e=>e.family)).size,1)
console.log(JSON.stringify({panel,seed,mask,chain}))
