const $=id=>document.getElementById(id)
const W=24,H=16
let film,timer
$('bodies').onclick=async()=>{
 clearInterval(timer)
 $('content').innerHTML='<small>15.0 · Bodies</small><h2>Specialists evolved</h2><p id="wait15">Loading an evolved world…</p>'
 $('modal').showModal()
 try{
  if(!film){
   const res=await fetch('roles15.json')
   if(!res.ok)throw Error('Missing roles15.json')
   film=await res.json()
  }
  if(!$('wait15')||!$('modal').open)return
  $('wait15').outerHTML=`<div id="lab15"><p>Here one cell cannot do two jobs well. After 100 generations some groups hold cells committed to each job, and they share what they make. Nobody assigned the roles.</p>
  <canvas id="roles15" width="720" height="480" role="img" aria-label="Recorded world with cells colored by role"></canvas>
  <div class="legend15"><span>● Makes A</span><span>● Makes B</span><span>● Mixed</span></div>
  <div class="bar"><button id="pause15">Pause</button><input id="frame15" type="range" min="0" max="${film.frames.length-1}" value="0" aria-label="Recorded frame"></div>
  <p id="note15"></p>
  <table><thead><tr><th>Bred for body cycles</th><th>Sharing on</th><th>Off</th></tr></thead><tbody>
  <tr><td>Cycles per deme, from scratch</td><td>57.6</td><td>48.4</td></tr>
  <tr><td>Six most divided sources</td><td>69.1</td><td>50.6</td></tr></tbody></table>
  <p>Sharing helped after correction (p = 0.004). Specialists passed 10% of groups in 6 of 16 sources.</p>
  <h3>Bodies, not pairs</h3><p>Parents now need at least four cells, and two pieces of two or more must regrow. The best lineage made 10 cycles. The goal of 20 is still open.</p>
  <button class="primary" id="film15">Watch the 10 cycles</button>
  <p>Bred lines still lost to random ones in a shared basin. In 16.0, lines bred in company won.</p>
  <p><a download href="garden15.csv">Specialist data</a> · <a download href="chains15.csv">Chains</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA/blob/main/BODIES.md">Methods and limits</a></p></div>`
  const ctx=$('roles15').getContext('2d'),k=30
  let i=0
  function render(){
   const f=film.frames[i],c=f.cells
   ctx.fillStyle='#061316';ctx.fillRect(0,0,W*k,H*k)
   ctx.strokeStyle='#7fa0ae';ctx.lineWidth=5
   ctx.beginPath()
   for(let n=0;n<c.length;n+=3){
    const x=(c[n]%W+.5)*k,y=(Math.floor(c[n]/W)+.5)*k
    for(let d=0;d<4;d++)if(c[n+1]&(1<<d)){ctx.moveTo(x,y);ctx.lineTo(x+[k/2,0,-k/2,0][d],y+[0,k/2,0,-k/2][d])}
   }
   ctx.stroke()
   for(let n=0;n<c.length;n+=3){
    ctx.fillStyle=c[n+2]>=24?'#73f5ce':c[n+2]<=-24?'#ffbd70':'#5d7a80'
    ctx.beginPath();ctx.arc((c[n]%W+.5)*k,(Math.floor(c[n]/W)+.5)*k,10,0,Math.PI*2);ctx.fill()
   }
   $('frame15').value=i
   $('note15').textContent='Source '+film.seed+' · tick '+f.tick+' · '+f.divided+' of '+f.groups+' mature groups hold both specialists.'
  }
  const stop=()=>{clearInterval(timer);timer=0;if($('pause15'))$('pause15').textContent='Play'}
  const play=()=>{
   clearInterval(timer)
   $('pause15').textContent='Pause'
   timer=setInterval(()=>{
    if(!$('roles15')||!$('modal').open)return clearInterval(timer)
    i=(i+1)%film.frames.length;render()
   },250)
  }
  $('pause15').onclick=()=>timer?stop():play()
  $('frame15').oninput=()=>{stop();i=+$('frame15').value;render()}
  $('film15').onclick=()=>{clearInterval(timer);timer=0;window.dispatchEvent(new CustomEvent('story',{detail:'chain15'}))}
  render()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)stop();else play()
 }catch(e){if($('wait15'))$('wait15').textContent=e.message}
}
