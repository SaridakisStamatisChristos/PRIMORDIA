import fs from 'node:fs'
import assert from 'node:assert/strict'
const rows=fs.readFileSync('extended.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
assert.equal(rows.length,36)
const w=(await WebAssembly.instantiate(fs.readFileSync('world.wasm'))).instance.exports
for(const [i,r] of rows.entries()){
 const p=Math.floor(i/12)
 assert.equal(r.length,27)
 assert.ok(r.every(Number.isSafeInteger))
 assert.equal(r[0],p*2)
 assert.equal(r[1],8201+i%12)
 assert.equal(r[2],[384,128,640][p])
 assert.equal(r[4],5000)
 assert.ok(r[14]>0&&r[14]<=r[3])
 if(i!==13&&!process.argv.includes('--all'))continue
 w.init(r[1],r[2])
 w.run(r[14])
 const ptr=w.view()
 const a=new Int32Array(w.memory.buffer,ptr,32)
 assert.equal(a[7],r[13]);assert.equal(a[21],r[14])
 w.run(r[3]-r[14])
 assert.equal(w.fingerprint()>>>0,r[15])
}
console.log('Extended records verified')
