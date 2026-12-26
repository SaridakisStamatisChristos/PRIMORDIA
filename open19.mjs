const $=id=>document.getElementById(id)
let cache
$('open').onclick=async()=>{
 $('content').innerHTML='<small>19.0 · Open water</small><h2>Without a breeder</h2><p id="wait19">Loading 300,000 ticks…</p>'
 $('modal').showModal()
 try{
  if(!cache){
   const res=await fetch('long19.csv')
   if(!res.ok)throw Error('Missing long19.csv')
   cache=(await res.text()).trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
  }
  if(!$('wait19')||!$('modal').open)return
  const rows=cache,seeds=[...new Set(rows.map(r=>r[0]))]
  $('wait19').outerHTML=`<div id="lab19"><p>We stopped choosing parents and let the creatures live on their own. We expected the specialists to vanish. Where cells can share, many lasted.</p>
  <div class="bar"><select id="source19" aria-label="Source world"><option value="0">All ${seeds.length} sources</option>${seeds.map(s=>'<option>'+s+'</option>').join('')}</select></div>
  <canvas id="chart19" width="610" height="250" role="img" aria-label="Share of groups holding both specialists over 300,000 ticks"></canvas>
  <div class="legend19"><span>● Sharing</span><span>● Sharing blocked</span></div>
  <p id="note19"></p>
  <button class="primary" id="run19">Run the survivors</button>
  <table><thead><tr><th>Left alone, what survived?</th><th></th></tr></thead><tbody>
  <tr><td>Life in groups</td><td>12 of 12</td></tr>
  <tr><td>Controlled division</td><td>12 of 12</td></tr>
  <tr><td>Specialists, 10% or more</td><td>6 of 12</td></tr>
  <tr><td>Specialists without breeding first</td><td>0 of 12</td></tr></tbody></table>
  <p>In short-lived pools that any group could reach, small fast dividers won and specialists vanished.</p>
  <p><a download href="long19.csv">Data</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA#readme">Methods and limits</a></p></div>`
  function render(){
   const pick=+$('source19').value,use=pick?[pick]:seeds
   const line=b=>Array.from({length:50},(_,i)=>{
    const v=rows.filter(r=>r[1]===b&&r[2]===10*(i+1)&&use.includes(r[0]))
    return v.reduce((t,r)=>t+(r[5]?100*r[6]/r[5]:0),0)/use.length
   })
   const series=[line(0),line(1)],top=Math.max(60,...series.flat())
   const ctx=$('chart19').getContext('2d')
   ctx.clearRect(0,0,610,250);ctx.font='13px system-ui';ctx.lineWidth=1
   for(let k=0;k<=3;k++){
    const y=218-k*66
    ctx.strokeStyle='#223d42';ctx.beginPath();ctx.moveTo(44,y);ctx.lineTo(604,y);ctx.stroke()
    ctx.fillStyle='#9bb8bb';ctx.textAlign='right';ctx.fillText(Math.round(top*k/3)+'%',38,y+4)
   }
   ctx.textAlign='center'
   for(const t of [6,100,200,300])ctx.fillText(t+'k',Math.min(590,44+(t/6-1)*560/49),240)
   for(const [b,color] of [[1,'#ffbd70'],[0,'#73f5ce']]){
    ctx.beginPath();series[b].forEach((v,i)=>ctx.lineTo(44+i*560/49,218-198*v/top))
    ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke()
   }
   $('note19').textContent='Groups holding both specialists, by tick. At 300,000 ticks: '+series[0][49].toFixed(1)+'% with sharing, '+series[1][49].toFixed(1)+'% without.'
  }
  $('source19').onchange=render
  $('run19').onclick=()=>$('live').click()
  render()
 }catch(e){if($('wait19'))$('wait19').textContent=e.message}
}
