import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=fs.readFileSync(process.argv[2]==='validation'?'confirm.csv':'shoal.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const row=rows.filter(r=>process.argv[2]==='validation'||r[0]===Number(process.argv[2]||0)).sort((a,b)=>b[11]-a[11]||a[1]-b[1])[0]
const [panel,seed,mask]=row
const w=(await WebAssembly.instantiate(fs.readFileSync(process.env.WASM||'world.wasm'))).instance.exports
w.init(seed,mask)
const history=Array(68),events=new Map(),origins=new Map()
let prev=new Map(),last
for(let tick=1;tick<=row[12];tick++){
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
  if(e.depth===row[11]&&e.pieces.includes(row[47]))last=e
 }
 prev=now
}
const chain=[]
while(last){chain.unshift(last);last=events.get(last.parent)}
assert.deepEqual(chain.map(e=>e.depth),Array.from({length:row[11]},(_,i)=>i+1))
assert.equal(new Set(chain.map(e=>e.family)).size,1)
console.log(JSON.stringify({panel,seed,mask,chain}))
