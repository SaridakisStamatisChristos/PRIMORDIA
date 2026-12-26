const $=id=>document.getElementById(id)
const names=['Without release','With release'],colors=['#ffbd70','#73f5ce']
let cache
$('cleavage').onclick=async()=>{
 $('content').innerHTML='<small>17.0 · Cleavage</small><h2>Bodies that divide on purpose</h2><p id="wait17">Loading 3,072 worlds…</p>'
 $('modal').showModal()
 try{
  if(!cache){
   const res=await fetch('chains17.csv')
   if(!res.ok)throw Error('Missing chains17.csv')
   cache=(await res.text()).trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
  }
  if(!$('wait17')||!$('modal').open)return
  const rows=cache,seeds=[...new Set(rows.map(r=>r[0]))]
  $('wait17').outerHTML=`<div id="lab17"><p>Cells can now open a bond, if the neighbor agrees. The genes start switched off. Evolution turned them on in all ${seeds.length} sources and learned to cut bodies in the middle.</p>
  <canvas id="chart17" width="610" height="190" role="img" aria-label="Longest body chain in each source, with and without bond release"></canvas>
  <p id="note17"></p>
  <button class="primary" id="film17">Watch 20 body cycles</button>
  <table><thead><tr><th></th><th>With</th><th>Without</th></tr></thead><tbody>
  <tr><td>Body cycles per world</td><td>416</td><td>100</td></tr>
  <tr><td>Chains ended by lost cells</td><td>18%</td><td>41%</td></tr>
  <tr><td>Groups with both specialists, trade-off world</td><td>0.7%</td><td>14.8%</td></tr></tbody></table>
  <h3>The price</h3><p>Small bodies that keep halving stop sharing work. They are also small, four to six cells in the filmed lineage. Four is the least the rule allows. In 18.0 a six-cell rule let both survive.</p>
  <p><a download href="chains17.csv">Chains</a> · <a download href="garden17.csv">Specialists</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA/blob/main/CLEAVAGE.md">Methods and limits</a></p></div>`
  const ctx=$('chart17').getContext('2d'),x=v=>30+v*26
  ctx.font='13px system-ui';ctx.lineWidth=1
  for(let v=0;v<=20;v+=5){
   ctx.strokeStyle=v===20?'#ff9979':'#223d42';ctx.beginPath();ctx.moveTo(x(v),12);ctx.lineTo(x(v),162);ctx.stroke()
   ctx.fillStyle=v===20?'#ff9979':'#9bb8bb';ctx.textAlign='center';ctx.fillText(v,x(v),182)
  }
  for(const line of [0,1]){
   const best=seeds.map(s=>Math.max(...rows.filter(r=>r[0]===s&&r[1]===line).map(r=>r[6]))),seen={},y=74+line*76
   ctx.textAlign='left';ctx.fillStyle=colors[line];ctx.fillText(names[line],x(0)+4,y-42)
   for(const v of best){
    const k=seen[v]=(seen[v]??-1)+1
    ctx.beginPath();ctx.arc(x(v),y-k*9,5,0,Math.PI*2);ctx.fill()
   }
  }
  $('note17').textContent='Longest body chain in each of '+seeds.length+' sources, 64 new worlds per line. '+rows.filter(r=>r[1]===1&&r[6]>=20).length+' worlds reached 20, both with release.'
  $('film17').onclick=()=>window.dispatchEvent(new CustomEvent('story',{detail:'chain17'}))
 }catch(e){if($('wait17'))$('wait17').textContent=e.message}
}
