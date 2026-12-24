import fs from 'node:fs'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
const engines=await Promise.all([process.argv[2]||'world.wasm','world.wasm'].map(async path=>
 (await WebAssembly.instantiate(fs.readFileSync(path))).instance.exports))
const ticks=12000
for(const e of engines){e.init(8132,640);e.run(3000)}
console.log('round,mask,seed,ticks,baselineMs,optimizedMs,fingerprint')
for(let round=0;round<4;round++){
 for(const mask of [384,128,640]){
 const seed=8132+round
 const times=[],sums=[]
 for(const k of round%2?[1,0]:[0,1]){
 const e=engines[k]
 e.init(seed,mask)
 const start=performance.now()
 e.run(ticks)
 times[k]=(performance.now()-start).toFixed(2)
 sums[k]=e.fingerprint()>>>0
 const ptr=e.view()
 assert.equal(new Int32Array(e.memory.buffer,ptr,1)[0],ticks)
 }
 assert.equal(sums[0],sums[1])
 console.log([round,mask,seed,ticks,...times,sums[0]].join(','))
 }
}
