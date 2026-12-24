import fs from 'node:fs'
import assert from 'node:assert/strict'
import {compare} from './fork.mjs'
const rows=fs.readFileSync('mosaic.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
assert.equal(rows.length,300)
const w=(await WebAssembly.instantiate(fs.readFileSync('world.wasm'))).instance.exports
const data=()=>{const p=w.view();return new Int32Array(w.memory.buffer,p,11584+384*4)}
let probes=0,worlds=0
for(const [i,r] of rows.entries()){
 const panel=Math.floor(i/50)
 assert.equal(r.length,38)
 assert.ok(r.every(Number.isFinite))
 assert.equal(r[0],panel)
 assert.equal(r[1],9101+i%50)
 assert.equal(r[2],[1152,3200,5248,9344,1184,17536][panel])
 assert.equal(r[4],1000)
 assert.equal(r[8],r[19]+r[17])
 assert.equal(r[17],r[20]+r[21]+r[22])
 assert.ok(r[16]<=r[15]&&r[15]>=2*r[8])
 assert.ok(Math.abs(r[34]+r[35]+r[36]-r[37])<3e-8)
 if([1,4,5].includes(panel))assert.equal(r[12],0)
 if(panel===4)assert.equal(r[7]+r[8]+r[23]+Math.abs(r[35]),0)
 if(panel===5)assert.equal(r[13],0)
 if(r[23]&&(process.argv.includes('--probes')||i%50===0)){
 const result=compare(w,{seed:r[1],mask:r[2],tick:r[23],body:r[24]})
 assert.equal(result[0].initial,r[25])
 assert.deepEqual(result.flatMap(x=>[x.exposure,x.end,x.groups,x.peak]),r.slice(26,34))
 probes++
 }
 if(i!==41&&!process.argv.includes('--all')&&panel!==Number(process.argv[2]))continue
 w.init(r[1],r[2])
 w.run(r[10])
 if(r[10])assert.equal(data()[7],r[9])
 w.run(r[3]-r[10])
 const a=data()
 assert.equal(w.fingerprint()>>>0,r[11])
 assert.deepEqual(Array.from(a.slice(11552,11563)),r.slice(12,23))
 r.slice(34).forEach((x,k)=>assert.ok(Math.abs(a[11563+k]/1e6-x)<.000001))
 if(panel===2)for(let k=11586;k<a.length;k+=4)assert.equal(a[k],0)
 worlds++
}
console.log('Verified 300 rows,',probes,'paired assays and',worlds,'full runs')
