import fs from 'node:fs'
import assert from 'node:assert/strict'
import {compare} from './fork.mjs'
const rows=fs.readFileSync('loom.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const w=(await WebAssembly.instantiate(fs.readFileSync('world.wasm'))).instance.exports
function view(){
 const p=w.view()
 return new Int32Array(w.memory.buffer,p,13896+384*3)
}
assert.equal(rows.length,128)
let checked=0,probes=0
for(const [i,r] of rows.entries()){
 const [panel,seed,mask,ticks,generation,alive,births,pairs,depth,clean,streak,groups,eligible,repeats,best,record,recordId,digest,peak,tick,body,size]=r
 assert.equal(r.length,28)
 assert.ok(r.every(Number.isSafeInteger))
 assert.equal(panel,Math.floor(i/16))
 assert.equal(seed,12001+i%16)
 assert.equal(mask,6325376+8388608+[0,16777216,50331648,16779264][panel%4]+(panel>=4?524288:0))
 assert.ok(ticks<=240000 && (!alive||ticks===240000))
 assert.ok(best<=streak&&streak<=depth&&clean<=pairs&&repeats<=eligible&&repeats<=groups)
 assert.equal(!!record,!!best)
 if(panel%4===3)assert.equal(groups+eligible+repeats+best+tick,0)
 if(panel%4===0)assert.deepEqual(r.slice(22,25),r.slice(25))
 if(process.argv[2]!=='all' && seed!==Number(process.argv[2]||12001))continue
 w.init(seed,mask)
 let now=0
 for(const end of [...new Set([peak,record,tick,ticks])].sort((a,b)=>a-b)){
  if(!end)continue
  w.run(end-now);now=end
  const a=view()
  if(end===peak)assert.equal(a[11578],streak)
  if(end===record)assert.deepEqual([...a.slice(13891,13894)],[best,record,recordId])
  if(end===tick){
   assert.ok(tick>=120000)
   let found=0,bits=0
   for(let j=0;j<384;j++)if(a[48+24*j]===body){
    const p=13896+3*j
    found++
    const role=a[p+1]>=2&&!a[p+2]?1:!a[p+1]&&a[p+2]?2:0
    assert.equal(a[p],role)
    bits|=role
   }
   assert.equal(bits,3)
   assert.equal(found,size)
  }
 }
 const a=view()
 assert.equal(w.fingerprint()>>>0,digest)
 assert.deepEqual([a[0],a[2],a[1],a[3],a[6],a[7],a[11577],a[11578]],r.slice(3,11))
 assert.deepEqual([...a.slice(13888,13896)],[groups,eligible,repeats,best,record,recordId,tick,body])
 if(tick){
  const pair=compare(w,{seed,mask,tick,body,silence:true})
  assert.deepEqual(pair.flatMap(x=>[x.exposure,x.end,x.groups]),r.slice(22))
  probes++
 }else assert.ok(r.slice(19).every(x=>x===0))
 checked++
}
assert.ok(checked)
console.log('Verified',checked,'Loom runs and',probes,'paired comparisons')
