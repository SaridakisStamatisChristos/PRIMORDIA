const $=id=>document.getElementById(id)
const conditions=['Even','Patchy','Even · pools blocked','Patchy · pools blocked']
const csv=async file=>{
 const res=await fetch(file)
 if(!res.ok)throw Error('Missing '+file)
 return (await res.text()).trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
}
let cache,worker,timer
function stop(){
 worker?.terminate()
 worker=null
 clearInterval(timer)
}
$('modal').addEventListener('close',stop)
$('basin').onclick=async()=>{
 const content=$('content')
 content.innerHTML='<small>12.0 · Basin</small><h2>Which lineage leaves more groups?</h2><p id="wait12">Loading competition records…</p>'
 $('modal').showModal()
 try{
  cache??=await Promise.all([csv('basin12.csv'),csv('donors12.csv')])
  if(!$('wait12')||!$('modal').open)return
  const [data,donors]=cache
  const options=donors.filter(r=>r[2]).map(r=>'<option>'+r[0]+'</option>').join('')
  content.querySelector('#wait12').outerHTML=`
  <p>With exchange enabled, controls produced more successful splits in both landscapes. We found no clear evidence that patchiness changed the gap.</p>
  <div id="lab12">
  <small>93 matched worlds · 744 contests</small>
  <div class="bar"><select id="env12" aria-label="Resource landscape">${conditions.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')}</select>
  <select id="measure12" aria-label="Measure"><option>Successful splits</option><option>Living cells</option></select></div>
  <p id="summary12"></p>
  <div class="legend12"><span>● Pattern donor</span> <span>● Control</span></div>
  <div id="bars12"></div><p id="note12"></p>
  <details id="detail12"><summary>Replay a contest</summary>
  <p>Rebuild the selected source in a separate worker. The main world and its checkpoint are preserved.</p>
  <div class="bar"><select id="seed12" aria-label="Source seed">${options}</select>
  <select id="side12" aria-label="Pattern start"><option>Pattern left</option><option>Pattern right</option></select>
  <button id="run12" class="primary">Replay</button></div>
  <p id="msg12" role="status"></p>
  <div id="film12" hidden><canvas id="grid12" width="600" height="400" aria-label="Lineage occupancy"></canvas>
  <div class="bar"><button id="pause12">Pause</button><input id="frame12" aria-label="Replay frame" type="range" min="0" max="167" value="0"></div>
  <p id="stamp12"></p></div></details>
  <details><summary>What counts as success?</summary><p>Each round lasts 400 ticks. Two or more fragments must survive and grow for a split to count. The parent must have a single ancestry. Mixed groups can pass into the next round. Up to six mature groups transfer at random. No score enters the simulation.</p><p>Patchy tiles offer one resource at a time. Even tiles offer both. Blocking stops pool exchange only. The colors track ancestry, not current activity. Each adjusted p covers a family of 12 comparisons.</p></details>
  <p><a download href="basin12.csv">Round CSV</a> · <a download href="donors12.csv">Donors</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA#readme">All tests</a></p></div>`
  $('env12').value='1'
  const mode=()=>+$('env12').value
  const reset=()=>{
   stop()
   $('film12').hidden=true
   $('msg12').textContent=''
   $('run12').disabled=false
  }
  function chart(){
   const cells=$('measure12').selectedIndex
   const subset=data.filter(r=>r[1]===mode())
   let a=0,b=0
   const values=Array.from({length:8},(_,k)=>{
    if(cells)a=b=0
    for(const r of subset)if(r[3]===k+1){
     a+=r[4+2*cells];b+=r[5+2*cells]
    }
    return [a/186,b/186]
   })
   const max=Math.max(...values.flat())
   $('bars12').innerHTML=values.map((pair,i)=>'<div><b>R'+(i+1)+'</b>'+pair.map(x=>'<div><i style="width:'+100*x/max+'%"></i></div><span>'+x.toFixed(1)+'</span>').join('')+'</div>').join('')
   const p=[['0.0349','0.00261','0.199','0.371'],['0.120','0.0319','0.547','0.578']][cells][mode()]
   $('summary12').textContent=(cells?'End-of-round live cells':'Cumulative successful splits')+' · mean per contest'
   $('note12').textContent='Round 8 · adjusted p = '+p+' · '+(Number(p)<.05?'Control advantage':'Inconclusive')
  }
  $('env12').onchange=()=>{reset();chart()}
  $('measure12').onchange=chart
  $('seed12').onchange=$('side12').onchange=reset
  chart()
  $('run12').onclick=()=>{
   reset()
   const seed=+$('seed12').value, side=$('side12').selectedIndex
   const rows=data.filter(r=>r[0]===seed&&r[1]===mode()&&r[2]===side)
   const tick=donors.find(r=>r[0]===seed)[1]
   $('run12').disabled=true
   $('msg12').textContent='Rebuilding source through tick '+tick+'…'
   worker=new Worker('./basin-worker.mjs',{type:'module'})
   worker.onerror=()=>{reset();$('msg12').textContent='Replay failed. Reload to refresh the engine.'}
   worker.onmessage=({data:{frames,error}})=>{
    reset()
    if(error){$('msg12').textContent=error;return}
    $('msg12').textContent='8/8 round fingerprints verified'
    $('film12').hidden=false
    const ctx=$('grid12').getContext('2d'),slider=$('frame12')
    function draw(i){
     slider.value=i
     const {r,t,cells}=frames[i]
     ctx.fillStyle='#061316';ctx.fillRect(0,0,600,400)
     const count=[0,0,0]
     cells.forEach((v,k)=>{
      count[v]++
      ctx.fillStyle=['#12292e','#73f5ce','#ffbd70'][v]
      ctx.beginPath();ctx.arc(k%24*25+12,Math.floor(k/24)*25+12,v?10:2,0,Math.PI*2);ctx.fill()
     })
     $('stamp12').textContent='Round '+r+' · Tick '+t+' · Pattern '+count[1]+' · Control '+count[2]
    }
    let playing=true
    const toggle=()=>{playing=!playing;$('pause12').textContent=playing?'Pause':'Play'}
    $('pause12').textContent='Pause'
    $('pause12').onclick=toggle
    slider.oninput=()=>{if(playing)toggle();draw(+slider.value)}
    draw(0)
    timer=setInterval(()=>{if(playing)draw((+slider.value+1)%frames.length)},125)
   }
   worker.postMessage({seed,tick,mode:mode(),side,rows})
  }
 }catch(e){if($('wait12'))$('wait12').textContent=e.message}
}
