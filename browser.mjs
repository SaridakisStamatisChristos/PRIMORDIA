import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  page.setDefaultTimeout(25000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.goto('http://127.0.0.1:8111/')
  await page.waitForFunction(()=>document.querySelector('#age').textContent.match(/Gen [1-9]/))
  await page.click('#play')
  assert.match(await page.innerText('#backend'),/WebGL2/)
  assert.equal(await page.evaluate(()=>document.querySelector('#sea').getContext('webgl2').getError()),0)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.click('#files');await page.click('#save')
  await page.getByText('Saved on this device').waitFor()
  await page.click('#load')
  await page.waitForSelector('dialog',{state:'hidden'})
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.context().setOffline(true);await page.reload();await page.waitForSelector('#metrics output');await page.context().setOffline(false)
  await page.click('#observatory')
  await page.click('#batch')
  await page.fill('#duration','1')
  await page.click('#launch')
  await page.waitForFunction(()=>document.querySelector('#progress').textContent.startsWith('Finished'))
  await page.click('#take')
  await page.click('#observatory')
  await page.waitForFunction(()=>document.querySelector('#probeResults').textContent.includes(' vs '))
  await page.click('#restore')
  await page.waitForSelector('dialog',{state:'hidden'})
  await page.click('#new');await page.click('#daily')
  await page.getByText('Divide',{exact:true}).click()
  await page.waitForFunction(()=>document.querySelector('#mission').textContent.includes('7 actions'))
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close()}
