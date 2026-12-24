import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=fs.readFileSync('pulse.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const w=(await WebAssembly.instantiate(fs.readFileSync('world.wasm'))).instance.exports
function view(){
 const p=w.view()
 return new Int32Array(w.memory.buffer,p,64+384*36)
}
assert.equal(rows.length,144)
let checked=0
for(const [i,r] of rows.entries()){
 const [panel,seed,mask,ticks,generation,alive,births,splits,pairs,depth,clean,regrown,streak,digest,tick,id,size]=r
 assert.equal(r.length,25)
 assert.ok(r.every(Number.isSafeInteger))
 assert.equal(panel,Math.floor(i/12))
 assert.equal(seed,11001+i%12)
 assert.equal(mask,33920+(panel>=6?4194304:0)+(panel%6>=3?524288:0)+panel%3*1048576)
 assert.ok(ticks<=180000 && (!alive||ticks===180000))
 assert.ok(streak<=depth&&streak<=regrown&&regrown<=pairs&&regrown<=clean&&clean<=splits)
 assert.equal(!!tick,!!streak)
 if(process.argv[2]!=='all' && seed!==Number(process.argv[2]||11001))continue
 w.init(seed,mask)
 if(tick){
  w.run(tick)
  assert.deepEqual([...view().slice(11578,11581)],[streak,tick,id])
  w.save()
  const result=[]
  for(const cut of [0,1]){
   w.restore()
   w.label(id,cut)
   assert.equal(view()[29],size)
   let exposure=0,n=0,g=0,peak=0
   for(let j=0;j<600;j++){
    w.run(1)
    const a=view()
    n=a[29];g=a[30];peak=Math.max(g,peak);exposure+=n
    if(!n)break
   }
   result.push(exposure,n,g,peak)
  }
  assert.deepEqual(result,r.slice(17))
  w.restore()
 }else assert.ok(r.slice(14).every(x=>x===0))
 w.run(ticks-tick)
 const a=view()
 assert.equal(w.fingerprint()>>>0,digest)
 assert.deepEqual([a[0],a[2],a[1],a[3],a[12],a[6],a[7]],r.slice(3,10))
 assert.deepEqual([...a.slice(11576,11581)],[clean,regrown,streak,tick,id])
 checked++
}
assert.ok(checked)
console.log('Verified',checked,'Pulse runs and their recorded comparisons')
