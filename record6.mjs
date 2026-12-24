import fs from 'node:fs'
import assert from 'node:assert/strict'
const {instance:{exports:w}}=await WebAssembly.instantiate(fs.readFileSync(process.argv[2]||'world.wasm'))
w.init(8132,640)
let prev=new Map(),events=new Map(),last
const frames=new Map()
const records=new Map(),seen=new Set()
for(let tick=1;tick<=35285;tick++){
 w.run(1)
 const ptr=w.view(),a=new Int32Array(w.memory.buffer,ptr,9248)
 const now=new Map(),sizes=new Map()
 for(let p=32;p<a.length;p+=24){
  const cell=a[p+7],id=a[p+16]
  if(!cell)continue
  if(prev.has(cell)&&prev.get(cell)!==id)records.set(id,[tick,prev.get(cell)])
  sizes.set(id,(sizes.get(id)||0)+1)
  now.set(cell,id)
 }
 const sets=new Map()
 for(let p=32;p<a.length;p+=24){
  const id=a[p+16],depth=a[p+22]
  if(!id||!depth||seen.has(id))continue
  seen.add(id)
  const [split,parent]=records.get(id)
  if(!sets.has(parent))sets.set(parent,{split,parent,depth,tick,family:a[p+8],pieces:[],sizes:[]})
  const e=sets.get(parent)
  assert.equal(e.split,split)
  e.pieces.push(id);e.sizes.push(sizes.get(id))
 }
 for(const e of sets.values()){
  assert.ok(e.pieces.length>=2)
  for(const id of e.pieces)events.set(id,e)
  if(e.depth===10&&!last)last=e
 }
 if(tick>=34214&&tick<=34628){
  const cells=[]
  for(let p=32;p<a.length;p+=24)if(a[p+7])cells.push([(p-32)/24,a[p+16],a[p+12],a[p+7]])
  frames.set(tick,cells)
 }
 prev=now
}
assert.equal(w.fingerprint()>>>0,1063267129)
const chain=[]
while(last){chain.unshift(last);last=events.get(last.parent)}
assert.deepEqual(chain.map(e=>e.depth),[1,2,3,4,5,6,7,8,9,10])
for(const e of chain){
 e.frames=[e.split-1,e.split,e.tick].map(t=>frames.get(t).filter(c=>c[1]===e.parent||e.pieces.includes(c[1])))
 const ids=new Set(e.frames[0].map(c=>c[3]))
 for(const id of e.pieces){
 const born=e.frames[1].filter(c=>c[1]===id)
 assert.ok(born.some(c=>ids.has(c[3])))
 assert.ok(e.frames[2].filter(c=>c[1]===id).length>born.length)
 }
}
console.log(JSON.stringify(chain))
