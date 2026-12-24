export function replay(core,seed,tick,mode,side,rows,emit,reuse=false){
 if(reuse)core.restore()
 else {
 core.init(seed,31491200)
 core.run(tick)
 core.save()
 }
 if(!core.start_basin(seed,mode,side))throw Error('Missing donor pair')
 for(let r=1;r<=8;r++){
  for(let t=0;t<=400;t+=20){
   if(t)core.run(20)
   if(emit){
    const p=core.view(),v=new Int32Array(core.memory.buffer,p,9248)
    emit({r,t,cells:Uint8Array.from({length:384},(_,i)=>v[40+24*i])})
   }
  }
  if((core.fingerprint()>>>0)!==rows[r-1][17])throw Error('Round '+r+' fingerprint mismatch')
  if(r<8)core.transfer_basin(seed,r)
 }
}
