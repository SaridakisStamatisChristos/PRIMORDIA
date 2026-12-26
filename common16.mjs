const $=id=>document.getElementById(id)
const W=24,H=16,k=30
let film,timer
$('common').onclick=async()=>{
 clearInterval(timer)
 $('content').innerHTML='<small>16.0 · Common ground</small><h2>Together or alone</h2><p id="wait16">Loading a recorded meeting…</p>'
 $('modal').showModal()
 try{
  if(!film){
   const res=await fetch('duel16.json')
   if(!res.ok)throw Error('Missing duel16.json')
   film=await res.json()
  }
  if(!$('wait16')||!$('modal').open)return
  $('wait16').outerHTML=`<div id="lab16"><p>Both sides start with the same four genomes. Mint cells can bond. Gold cells cannot. Watch who keeps the basin.</p>
  <canvas id="duel16" width="720" height="480" role="img" aria-label="Recorded meeting between a bonding line and its solitary twin"></canvas>
  <div class="bar"><button id="pause16">Pause</button><input id="frame16" type="range" min="0" max="${film.frames.length-1}" value="0" aria-label="Recorded frame"></div>
  <p id="note16"></p>
  <table><thead><tr><th>Mean cells held</th><th>Line</th><th>Rival</th></tr></thead><tbody>
  <tr><td>Groups v solitary twin</td><td>191</td><td>4</td></tr>
  <tr><td>Bred in company v random</td><td>165</td><td>30</td></tr>
  <tr><td>Sharing v twin that cannot share</td><td>180</td><td>75</td></tr></tbody></table>
  <p>All three passed after correction (p &lt; 0.001) across 15 sources. The ancestor already did better in groups, and breeding widened the gap.</p>
  <h3>Still open</h3><p>Only 16% of specialist cells kept one role for life. The longest lineage of real bodies made 12 cycles of the 20 needed. 17.0 reached 20.</p>
  <p><a download href="meetings16.csv">Meetings</a> · <a download href="roles16.csv">Roles</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA/blob/main/COMMON.md">Methods and limits</a></p></div>`
  const ctx=$('duel16').getContext('2d')
  let i=0
  function render(){
   const f=film.frames[i],c=f.cells
   ctx.fillStyle='#061316';ctx.fillRect(0,0,W*k,H*k)
   ctx.strokeStyle='#7fa0ae';ctx.lineWidth=5;ctx.beginPath()
   for(let n=0;n<c.length;n+=3){
    const x=(c[n]%W+.5)*k,y=(Math.floor(c[n]/W)+.5)*k
    for(let d=0;d<4;d++)if(c[n+1]&(1<<d)){ctx.moveTo(x,y);ctx.lineTo(x+[k/2,0,-k/2,0][d],y+[0,k/2,0,-k/2][d])}
   }
   ctx.stroke()
   for(let n=0;n<c.length;n+=3){
    ctx.fillStyle=c[n+2]===1?'#73f5ce':'#ffbd70'
    ctx.beginPath();ctx.arc((c[n]%W+.5)*k,(Math.floor(c[n]/W)+.5)*k,10,0,Math.PI*2);ctx.fill()
   }
   $('frame16').value=i
   $('note16').textContent='Source '+film.seed+' · tick '+f.tick+' · '+f.count[0]+' bonding cells, '+f.count[1]+' solitary.'
  }
  const stop=()=>{clearInterval(timer);timer=0;if($('pause16'))$('pause16').textContent='Play'}
  const play=()=>{
   clearInterval(timer)
   $('pause16').textContent='Pause'
   timer=setInterval(()=>{
    if(!$('duel16')||!$('modal').open)return clearInterval(timer)
    i=(i+1)%film.frames.length;render()
   },250)
  }
  $('pause16').onclick=()=>timer?stop():play()
  $('frame16').oninput=()=>{stop();i=+$('frame16').value;render()}
  render()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)stop();else play()
 }catch(e){if($('wait16'))$('wait16').textContent=e.message}
}
