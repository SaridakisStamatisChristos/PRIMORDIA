import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  page.setDefaultTimeout(7500)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.goto('http://127.0.0.1:8111/')
  await page.waitForFunction(()=>document.querySelector('#age').textContent.includes('0:01'))
  await page.click('#play')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.click('#files');await page.click('#save')
  await page.getByText('Saved on this device').waitFor()
  await page.click('#load')
  await page.click('#new');await page.click('#daily')
  await page.getByText('Divide',{exact:true}).click()
  await page.waitForFunction(()=>document.querySelector('#mission').textContent.includes('7 actions'))
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close()}
