// Reconstruct one unedited checkpoint off the UI thread, then reuse it
// for both treatments. The interactive world's saved state is untouched.
export function compare(w,{seed,mask,tick,body,silence=false}){
 const view=()=>{const p=w.view();return new Int32Array(w.memory.buffer,p,32)}
 w.init(seed,mask)
 w.run(tick)
 if(view()[0]!==tick)throw Error('World ended before this checkpoint')
 w.save()
 return [0,silence?2:1].map(cut=>{
  w.restore()
  w.label(body,cut)
  const trace=[],initial=view()[29]
  if(!initial)throw Error('Group absent at the requested tick')
  let exposure=0,peak=0
  for(let i=0;i<=600;i++){
   if(i)w.run(1)
   const a=view()
   if(i){exposure+=a[29];peak=Math.max(peak,a[30])}
   if(i%5===0)trace.push(a[29])
  }
  return {initial,exposure,end:view()[29],groups:view()[30],peak,trace}
 })
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=async e=>{
 try{
  const {instance}=await WebAssembly.instantiate(await (await fetch('./world.wasm')).arrayBuffer())
  postMessage({rows:compare(instance.exports,e.data)})
 }catch(err){postMessage({error:err.message})}
}
