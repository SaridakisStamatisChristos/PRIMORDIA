import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
for(const [width,height] of [[1280,800],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await page.goto('http://127.0.0.1:8111/')
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('WebGL2'))
 await page.click('#play')
 assert.equal(await page.evaluate(()=>document.querySelector('#ocean').getContext('webgl2').getError()),0)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.click('#save')
 const stamp=await page.innerText('#clock')
 await page.click('#step');assert.notEqual(await page.innerText('#clock'),stamp)
 await page.click('#load');assert.equal(await page.innerText('#clock'),stamp)
 await page.selectOption('#field',{label:'Oxygen'})
 await page.click('#ocean')
 await page.click('#research')
 await page.waitForSelector('table')
 assert.equal(await page.locator('tr').count(),10)
 await page.keyboard.press('Escape')
 await page.click('#estuary');await page.click('#sample');await page.waitForSelector('#curves')
 assert.match(await page.innerText('#pair'),/10717/)
 await page.keyboard.press('Escape');await page.click('#chain');await page.click('#frames button:last-child');assert.match(await page.innerText('#caption'),/34628/)
 await page.keyboard.press('Escape')
 await page.click('#watch')
 await page.waitForFunction(()=>document.querySelector('#event').textContent.includes('depth 3'))
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await page.context().setOffline(true);await page.reload()
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('WebGL2'))
 await page.click('#research');await page.waitForSelector('table')
 assert.deepEqual(errors,[])
 await page.close()
}
}finally{await browser.close()}
