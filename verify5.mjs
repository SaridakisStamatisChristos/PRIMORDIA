import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=path=>readFileSync(path,'utf8').trim().split('\n').slice(1).map(x=>x.split(',').map(Number))
const reference=rows('reference.csv'), data=rows('campaign.csv')
assert.equal(reference.length,30)
reference.forEach(([seed,t,n,b,g],i)=>{assert.equal(seed,5001+i);assert.ok(!n||g>=1000)})
assert.equal(data.length,270)
for(const [p,count] of [30,30,30,30,30,50,50,20].entries()){
 const runs=data.filter(r=>r[0]===p)
 assert.equal(runs.length,count)
 runs.forEach((r,i)=>{
 assert.equal(r.length,38)
 assert.ok(r.every(Number.isSafeInteger))
 assert.equal(r[1],(p===7?7001:p===6?6001:5001)+i)
 assert.equal(r[2],p<5?1<<p:0)
 assert.equal(r[3],p===7?10000:1000)
 assert.ok(!r[6]||r[5]===r[3])
 assert.ok(r[13]<=r[12]&&r[12]<=r[11])
 assert.equal(r[33],0)
 })
}
const build=async file=>(await WebAssembly.instantiate(readFileSync(file))).instance.exports
for(const file of ['world.wasm',...process.argv.slice(2)]){
 const w=await build(file)
 w.init(5021,0);w.run(1500)
 assert.equal(w.fingerprint()>>>0,3806371135)
 w.save();w.run(94);let d=w.fingerprint()
 w.restore();w.run(94);assert.equal(w.fingerprint(),d)
 const view=()=>{const p=w.view();return new Int32Array(w.memory.buffer,p,32)}
 w.init(6047,0)
 for(const [t,n] of [[2653,1],[2705,2],[2726,3]]){
 w.run(t-view()[0]);assert.equal(view()[7],n);assert.equal(view()[21],t);assert.equal(view()[22],30)
 }
 const r=data.find(r=>r[1]===6047)
 w.run(r[4]-2726);assert.equal(w.fingerprint()>>>0,r[22])
 console.log(file,'matches native replication 6047 through tick',r[4])
}
