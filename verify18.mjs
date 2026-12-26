// The browser engine must follow the native engine exactly for every live creature.
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {found} from './creature18.mjs'
const {instance:{exports:core}}=await WebAssembly.instantiate(read(process.env.WASM||'world.wasm'))
for(const c of JSON.parse(read('creatures18.json','utf8'))){
 found(core,c)
 let tick=0
 for(const [at,digest,depth] of c.check){
  core.run(at-tick);tick=at
  assert.equal(core.fingerprint()>>>0,digest,c.kind+' at '+at)
  assert.equal(new Int32Array(core.memory.buffer,core.view(),8)[7],depth)
 }
 console.log('Verified',c.kind,'to tick',tick,'· chain',c.check.at(-1)[2])
}
