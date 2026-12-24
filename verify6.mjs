import fs from 'node:fs'
import assert from 'node:assert/strict'
import {compare} from './fork.mjs'
const rows=fs.readFileSync('estuary.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
assert.equal(rows.length,300)
for(const [i,r] of rows.entries()){
 const p=Math.floor(i/50)
 assert.ok(r.every(Number.isSafeInteger))
 assert.equal(r.length,27)
 assert.equal(r[0],p)
 assert.equal(r[1],8101+i%50)
 assert.equal(r[2],[384,416,128,160,640,672][p])
 assert.equal(r[4],1000)
 if(p%2)assert.equal(r[9]+r[12]+r[13]+r[16],0)
 else assert.ok(r[16]>=1000&&r[18]>=4&&r[25]===0)
}
const core=(await WebAssembly.instantiate(fs.readFileSync('world.wasm'))).instance.exports
for(const i of process.argv.includes('--all')?rows.flatMap((r,i)=>r[16]?[i]:[]):[0,100,231]){
 const r=rows[i]
 const result=compare(core,{seed:r[1],mask:r[2],tick:r[16],body:r[17]})
 assert.deepEqual(result.flatMap(x=>[x.exposure,x.end,x.groups,x.peak]),r.slice(19))
}
console.log('Verified 300 rows and selected paired probes')
