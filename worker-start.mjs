// Start the classic worker repeatedly. Every first message must get a reply.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:8111/README.md')
 const replies=await page.evaluate(async()=>{
  const {create}=await import('/engine.mjs')
  let n=0
  for(let i=0;i<20;i++){
   const worker=new Worker('/worker.mjs',{type:'module'})
   n+=await new Promise(done=>{
    worker.onmessage=()=>done(1)
    worker.onerror=()=>done(0)
    worker.postMessage({world:create(937),ticks:200})
    setTimeout(()=>done(0),10000)
   })
   worker.terminate()
   if(n<=i)break
  }
  return n
 })
 assert.equal(replies,20)
 console.log('Worker answered',replies,'of 20 starts')
}finally{await browser.close()}
