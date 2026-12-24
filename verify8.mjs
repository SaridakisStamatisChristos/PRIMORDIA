import fs from 'node:fs'
import assert from 'node:assert/strict'

const rows=['shoal.csv','confirm.csv'].flatMap(file=>fs.readFileSync(file,'utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number)))
const w=(await WebAssembly.instantiate(fs.readFileSync(process.env.WASM||'world.wasm'))).instance.exports
const view=()=>{const p=w.view();return new Int32Array(w.memory.buffer,p,64+384*36)}
assert.equal(rows.length,208)
let checked=0,probes=0
for(const [i,r] of rows.entries()){
 const panel=i<144?Math.floor(i/24):i<176?0:5
 assert.equal(r.length,61)
 assert.ok(r.every(Number.isFinite))
 assert.equal(r[0],panel)
 assert.equal(r[1],i<144?10101+i%24:10201+(i-144)%32)
 assert.equal(r[2],33920+[0,65536,131072,262144,32,524288][panel])
 assert.equal(r[3],i<144?5000:10000)
 assert.ok(r[5]===r[3]||!r[6]||r[4]===70*r[3])
 assert.ok(r[11]<=r[10]&&r[10]<=r[9])
 assert.equal(r[11]>=20,r[13]>0)
 assert.equal(r[46],r[12])
 assert.ok(Math.abs(r[57]+r[58]+r[59]-r[60])<3e-8)
 if(panel===4)assert.equal(r[10]+r[18]+r[19]+r[24]+r[35]+r[46],0)
 if(panel===1)assert.equal(r[16]+r[17]+r[18],0)
 if(panel===2)assert.equal(r[18],0)
 if(process.argv[2]==='--all'||Number(process.argv[2])===i%16||(!process.argv[2]&&i===0)){
 w.init(r[1],r[2])
 let t=0
 for(const end of [...new Set([r[13],r[12],r[4],r[24],r[35],r[46]])].sort((a,b)=>a-b)){
 if(end===0)continue
 w.run(end-t);t=end
 const v=view()
 if(end===r[13])assert.equal(v[7],20)
 if(end===r[12])assert.equal(v[7],r[11])
 for(const j of [24,35,46])if(end===r[j]){
  w.save()
  const output=[]
  for(const cut of [0,1]){
   w.restore()
   w.label(r[j+1],cut)
   assert.equal(view()[29],r[j+2])
   let exposure=0,peak=0,n=0,g=0
   for(let k=0;k<600;k++){
    w.run(1)
    const a=view()
    n=a[29];g=a[30];peak=Math.max(g,peak);exposure+=n
    if(!n)break
   }
   output.push(exposure,n,g,peak)
  }
  w.restore()
  assert.deepEqual(output,r.slice(j+3,j+11))
  probes++
 }
 }
 const a=view()
 assert.equal(w.fingerprint()>>>0,r[15])
 assert.deepEqual([a[0],a[2],a[1],a[3],a[5],a[12],a[6],a[7]],r.slice(4,12))
 assert.deepEqual([...a.slice(11572,11575)],r.slice(16,19))
 checked++
 }
}
console.log('Checked 208 rows,',probes,'probes and',checked,'complete trajectories')
