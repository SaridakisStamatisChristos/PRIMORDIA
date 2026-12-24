import {readFileSync as read} from 'node:fs'
import {replay} from './contest12.mjs'
const {instance:{exports:core}}=await WebAssembly.instantiate(read('world.wasm'))
const csv=f=>read(f,'utf8').trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
const rows=csv('basin12.csv')
for(const [s,t,a] of csv('donors12.csv')){
 if(!a||s<+(process.argv[2]||16001)||s>+(process.argv[3]||16001))continue
 for(let m=0;m<4;m++)for(let h=0;h<2;h++)
  replay(core,s,t,m,h,rows.filter(r=>r[0]===s&&r[1]===m&&r[2]===h),null,!!(m||h))
 console.log('Verified 64 rounds',s)
}
