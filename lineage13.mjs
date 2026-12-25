const $=id=>document.getElementById(id)
const load=async file=>{
 const res=await fetch(file)
 if(!res.ok)throw Error('Missing '+file)
 return (await res.text()).trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
}
let cache
$('lineage').onclick=async()=>{
 $('content').innerHTML='<small>13.0 · Lineage</small><h2>Can groups evolve?</h2><p id="wait13">Loading 100 generations…</p>'
 $('modal').showModal()
 try{
  cache??=await Promise.all([load('lines13.csv'),load('chains13.csv')])
  if(!$('wait13')||!$('modal').open)return
  const [lines,chains]=cache
  const seeds=[...new Set(lines.map(r=>r[0]))]
  $('wait13').outerHTML=`<p>Yes, under artificial selection. Demes whose groups split and regrew most often founded the next generation. Controls were chosen at random.</p>
  <div id="lab13"><div class="bar"><select id="source13" aria-label="Source world"><option value="0">All ${seeds.length} sources</option>${seeds.map(s=>'<option>'+s+'</option>').join('')}</select></div>
  <canvas id="chart13" width="610" height="260" role="img" aria-label="Cycles per deme over 100 generations"></canvas>
  <div class="legend12"><span>● Selected</span> <span>● Random</span></div><p id="note13"></p>
  <table><thead><tr><th>In new environments</th><th>Selected</th><th>Random</th><th>Adj. p</th></tr></thead><tbody>
  <tr><td>Cycles per deme</td><td>266.3</td><td>38.9</td><td>&lt;0.001</td></tr>
  <tr><td>Duel splits</td><td>726.2</td><td>59.6</td><td>&lt;0.001</td></tr>
  <tr><td>Duel final cells</td><td>139.5</td><td>57.5</td><td>0.006</td></tr>
  <tr><td>Longest loss-free chain</td><td>11.1</td><td>4.6</td><td>&lt;0.001</td></tr></tbody></table>
  <p>Later tests in 14.0 found that this selection also shrinks groups, and that the duel advantage needs group transfers.</p>
  <p>Division of labor did not explain the gain. Blocking exchange left selected demes at 266.0 cycles. In 92 same-genome contests neither exchange nor developmental responses helped. No world reached 20 consecutive cycles.</p>
  <p><a download href="lines13.csv">Generation CSV</a> · <a download href="chains13.csv">Chains</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA/blob/main/LINEAGE.md">Methods and limits</a></p></div>`
  function render(){
   const seed=+$('source13').value
   const rows=lines.filter(r=>!seed||r[0]===seed),n=seed?1:seeds.length
   const series=[0,1].map(line=>Array.from({length:100},(_,g)=>rows.reduce((t,r)=>t+(r[1]===line&&r[2]===g?r[3]:0),0)/16/n))
   const ctx=$('chart13').getContext('2d'),top=Math.max(1,...series.flat())
   ctx.clearRect(0,0,610,260)
   ctx.font='12px system-ui';ctx.fillStyle='#9bb8bb';ctx.strokeStyle='#223d42';ctx.lineWidth=1
   for(let k=0;k<=4;k++){
    const y=230-k*52
    ctx.beginPath();ctx.moveTo(44,y);ctx.lineTo(604,y);ctx.stroke()
    ctx.textAlign='right';ctx.fillText((top*k/4).toFixed(top<8?1:0),38,y+4)
   }
   ctx.textAlign='center'
   for(const g of [1,25,50,75,100])ctx.fillText(g,48+(g-1)*550/99,250)
   for(const [line,color] of [[0,'#ffbd70'],[1,'#73f5ce']]){
    ctx.beginPath();series[line].forEach((v,g)=>ctx.lineTo(48+g*550/99,230-208*v/top))
    ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke()
   }
   const best=line=>Math.max(...chains.filter(r=>r[1]===line&&(!seed||r[0]===seed)).map(r=>r[6]))
   $('note13').textContent='Cycles per deme by generation. Generation 100 · selected '+series[1][99].toFixed(1)+' · random '+series[0][99].toFixed(1)+'. Longest chain afterwards · '+best(2)+' v '+best(1)+' of the 20 needed.'
  }
  $('source13').onchange=render
  render()
 }catch(e){if($('wait13'))$('wait13').textContent=e.message}
}
