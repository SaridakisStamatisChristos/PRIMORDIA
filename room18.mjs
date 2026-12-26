const $=id=>document.getElementById(id)
const names=['4-cell bodies','6-cell bodies','8-cell bodies'],colors=['#ffbd70','#73f5ce','#caabff']
let cache
$('room').onclick=async()=>{
 $('content').innerHTML='<small>18.0 · Room for two</small><h2>Divide and still share work</h2><p id="wait18">Loading 12 sources…</p>'
 $('modal').showModal()
 try{
  if(!cache){
   const res=await fetch('garden18.csv')
   if(!res.ok)throw Error('Missing garden18.csv')
   cache=(await res.text()).trim().split('\n').slice(1).map(l=>l.split(',').map(Number)).filter(r=>r[2]===0&&r[1]<3)
  }
  if(!$('wait18')||!$('modal').open)return
  const share=line=>cache.filter(r=>r[1]===line).map(r=>r[7]?100*r[8]/r[7]:0)
  $('wait18').outerHTML=`<div id="lab18"><p>In 17.0, bodies learned to divide on purpose and lost their specialists. Here both had a chance to live together. What mattered was the smallest body that counted.</p>
  <canvas id="chart18" width="610" height="250" role="img" aria-label="Share of groups holding both specialists under three body-size rules"></canvas>
  <p id="note18"></p>
  <button class="primary" id="run18">Run them live</button>
  <table><thead><tr><th>6-cell bodies, cycles per world</th><th></th></tr></thead><tbody>
  <tr><td>As evolved</td><td>78.8</td></tr>
  <tr><td>Without sharing</td><td>54.8</td></tr>
  <tr><td>Without controlled division</td><td>30.2</td></tr></tbody></table>
  <p>All six planned tests passed (adjusted p &lt; 0.01). 64% of cycles came from bodies holding both specialists.</p>
  <h3>Still open</h3><p>Sources were chosen because they already had specialists. The longest chain is 17 of 20.</p>
  <p><a download href="garden18.csv">Data</a> · <a target="_blank" rel="noopener" href="https://github.com/SaridakisStamatisChristos/PRIMORDIA/blob/main/ROOM.md">Methods and limits</a></p></div>`
  const ctx=$('chart18').getContext('2d'),x=v=>34+v*6
  ctx.font='13px system-ui';ctx.lineWidth=1
  for(let v=0;v<=90;v+=30){
   ctx.strokeStyle='#223d42';ctx.beginPath();ctx.moveTo(x(v),8);ctx.lineTo(x(v),222);ctx.stroke()
   ctx.fillStyle='#9bb8bb';ctx.textAlign='center';ctx.fillText(v+'%',x(v),242)
  }
  for(const line of [0,1,2]){
   const y=58+line*72,v=share(line),mean=v.reduce((a,b)=>a+b)/v.length,seen={}
   ctx.textAlign='left';ctx.fillStyle=colors[line];ctx.fillText(names[line]+' · mean '+mean.toFixed(1)+'%',x(0)+150,y-32)
   for(const s of v){
    const bin=Math.round(s/2),k=seen[bin]=(seen[bin]??-1)+1
    ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(x(bin*2)+Math.floor(k/5)*11,y-(k%5)*11,5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1
   }
  }
  $('note18').textContent='Groups holding both specialists after 100 generations with controlled division. One dot per source, '+share(0).length+' sources.'
  $('run18').onclick=()=>$('live').click()
 }catch(e){if($('wait18'))$('wait18').textContent=e.message}
}
