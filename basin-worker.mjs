import {replay} from './contest12.mjs'
onmessage=async({data:{seed,tick,mode,side,rows}})=>{
 try{
  const {instance}=await WebAssembly.instantiate(await (await fetch('./world.wasm')).arrayBuffer())
  const frames=[]
  replay(instance.exports,seed,tick,mode,side,rows,f=>frames.push(f))
  postMessage({frames})
 }catch(e){postMessage({error:e.message})}
}
