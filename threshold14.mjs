const $=id=>document.getElementById(id)
const load=async file=>{
 const res=await fetch(file)
 if(!res.ok)throw Error('Missing '+file)
 return (await res.text()).trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
}
const names=['Random','Bred for splits','Bred for chains'],colors=['#ffbd70','#caabff','#73f5ce']
let cache
$('threshold').onclick=async()=>{
 $('content').innerHTML='<small>14.0 · Threshold</small><h2>Twenty cycles in a row</h2><p id="wait14">Loading 3,648 worlds…</p>'
 $('modal').showModal()
 try{
  cache??=await load('chains14.csv')
  if(!$('wait14')||!$('modal').open)return
  const rows=cache,seeds=[...new Set(rows.map(r=>r[0]))]
  $('wait14').outerHTML=`<div id="lab14"><p>Eight worlds crossed the 20-cycle line set in 5.0. The longest reached 25, with no cell lost at any split.</p>
  <canvas id="chart14" width="610" height="230" role="img" aria-label="Longest chain in each source for three lines"></canvas>
  <p id="note14"></p>
  <button class="primary" id="film14">Watch 25 cycles</button>
  <h3>What it takes</h3><p>The groups are tiny. In the 25-cycle chain each parent has two cells. They separate and each grows a new partner. Two-cell parents made 61% of cycles in lines bred for chains, against 6% in random lines. Selection found the shortest life cycle, not a larger body.</p>
  <table><thead><tr><th>Question</th><th>Answer</th></tr></thead><tbody>
  <tr><td>20 cycles in a new world?</td><td>Yes, 6 of 19 sources</td></tr>
  <tr><td>Better groups without transfers?</td><td>Not shown</td></tr>
  <tr><td>Did specialists evolve?</td><td>No, 0.15% of groups. See 15.0</td></tr></tbody></table>
  <p><a download href="chains14.csv">Chain CSV</a> · <a download href="sizes14.csv">Group sizes</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA/blob/main/THRESHOLD.md">Methods and limits</a></p></div>`
  const ctx=$('chart14').getContext('2d'),x=v=>30+v*21.5
  ctx.font='13px system-ui';ctx.lineWidth=1
  for(let v=0;v<=25;v+=5){
   ctx.strokeStyle=v===20?'#ff9979':'#223d42';ctx.beginPath();ctx.moveTo(x(v),14);ctx.lineTo(x(v),204);ctx.stroke()
   ctx.fillStyle=v===20?'#ff9979':'#9bb8bb';ctx.textAlign='center';ctx.fillText(v,x(v),222)
  }
  for(const line of [0,1,2]){
   const best=seeds.map(s=>Math.max(...rows.filter(r=>r[0]===s&&r[1]===line).map(r=>r[6]))).sort((a,b)=>a-b)
   const y=68+line*62,seen={}
   ctx.textAlign='left';ctx.fillStyle=colors[line];ctx.fillText(names[line],x(0)+4,y-36)
   for(const v of best){
    const k=seen[v]=(seen[v]??-1)+1
    ctx.beginPath();ctx.arc(x(v),y-k*8,5,0,Math.PI*2);ctx.globalAlpha=.85;ctx.fill();ctx.globalAlpha=1
   }
  }
  const pass=rows.filter(r=>r[6]>=20)
  $('note14').textContent='Longest chain in each of '+seeds.length+' sources, 64 new worlds per line. '+pass.length+' worlds reached 20, all in lines bred for chains.'
  $('film14').onclick=()=>window.dispatchEvent(new CustomEvent('story',{detail:'chain14'}))
 }catch(e){if($('wait14'))$('wait14').textContent=e.message}
}
