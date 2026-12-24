import results from './results11.mjs'
const get=id=>document.getElementById(id)
get('relay').onclick=()=>{
 get('content').innerHTML=`<small>11.0 · Relay</small><h2>What survives a transfer?</h2>
 <p id="finding"></p>
 <div class="bar"><select aria-label="Experiment" id="series"><option value="1">Independent repeat</option><option value="0">Initial sample</option></select>
 <select aria-label="Outcome" id="metric"><option value="1">292+ ticks</option><option value="0">Any return</option><option value="2">Group splits</option><option value="3">Loss-free splits</option></select></div>
 <p id="measure"></p><table><thead><tr><th>Transfer</th><th>Pattern</th><th>Control</th><th>Adj. p</th></tr></thead><tbody id="pairs"></tbody></table>
 <p id="sample"></p>
 <details><summary>How to read the experiment</summary>
 <p>Pattern donors had separate exporters and dividers. Controls had no recorded pattern. Intact keeps the cells. Reset keeps their genomes and positions. Single starts with one reset cell. Clone repeats one sampled genome in a standard row.</p>
 <p>Return counts any qualifying group in the new world after the founders disappear by tick 600. We observe ticks 617–1,200. A split qualifies when two or more fragments survive and grow. Loss-free also requires every parent cell to survive separation.</p>
 <p>Each source contributes four paired environments. Mint highlights Holm-adjusted p below 0.05 across 16 tests per sample. Donor selection was observational.</p></details>
 <p><a id="raw" download>Trial CSV</a> <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA#readme" target="_blank" rel="noopener">Methods</a></p>`
 function render(){
  const {rows,n,file,finding}=results[get('series').value]
  const k=Number(get('metric').value)
  get('finding').textContent=finding
  get('raw').href=file
  get('measure').textContent=['Share with any return','Share with the pattern for at least 292 ticks in total','Mean successful group splits per trial','Mean successful loss-free splits per trial'][k]
  get('sample').textContent=n+' source worlds · '+(n*4)+' trials per column in each row'
  const fmt=x=>k<2?(100*x).toFixed(1)+'%':x.toFixed(2)
  get('pairs').innerHTML=rows.filter((_,i)=>i%4===k).map(([name,a,b,p])=>
    `<tr><th>${name}</th><td>${fmt(a)}</td><td>${fmt(b)}</td><td style="color:${p<.05?'var(--mint)':'inherit'}">${p<.001?'&lt;0.001':p.toFixed(3)}</td></tr>`).join('')
 }
 get('series').onchange=get('metric').onchange=render
 render()
 get('modal').showModal()
}
