import fs from 'node:fs'
import assert from 'node:assert/strict'
import {compare} from './fork.mjs'
const rows=fs.readFileSync('shoal.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const w=(await WebAssembly.instantiate(fs.readFileSync(process.env.WASM||'world.wasm'))).instance.exports
const view=()=>{const p=w.view();return new Int32Array(w.memory.buffer,p,64+384*36)}
assert.equal(rows.length,144)
let checked=0
for(const [i,r] of rows.entries()){
 const panel=Math.floor(i/24)
 assert.equal(r.length,61)
 assert.ok(r.every(Number.isFinite))
 assert.equal(r[0],panel)
 assert.equal(r[1],10101+i%24)
 assert.equal(r[2],33920+[0,65536,131072,262144,32,524288][panel])
 assert.equal(r[3],5000)
 assert.ok(r[5]===5000||!r[6]||r[4]===350000)
 assert.ok(r[11]<=r[10]&&r[10]<=r[9])
 assert.equal(r[11]>=20,r[13]>0)
 assert.equal(r[46],r[12])
 assert.ok(Math.abs(r[57]+r[58]+r[59]-r[60])<3e-8)
 if(panel===4)assert.equal(r[10]+r[18]+r[19]+r[24]+r[35]+r[46],0)
 if(panel===1)assert.equal(r[16]+r[17]+r[18],0)
 if(panel===2)assert.equal(r[18],0)
 if(process.argv[2]==='--all'||Number(process.argv[2])===panel&&(!process.argv[3]||Number(process.argv[3])===i%4)||(!process.argv[2]&&i===0)){
 w.init(r[1],r[2])
 let t=0
 for(const end of [...new Set([r[13],r[12],r[4]])].sort((a,b)=>a-b)){
 if(end===0)continue
 w.run(end-t);t=end
 const v=view()
 if(end===r[13])assert.equal(v[7],20)
 if(end===r[12])assert.equal(v[7],r[11])
 }
 const a=view()
 assert.equal(w.fingerprint()>>>0,r[15])
 assert.deepEqual([a[0],a[2],a[1],a[3],a[5],a[12],a[6],a[7]],r.slice(4,12))
 assert.deepEqual([...a.slice(11572,11575)],r.slice(16,19))
 checked++
 }
}
console.log('Checked 144 rows and',checked,'complete trajectories')
