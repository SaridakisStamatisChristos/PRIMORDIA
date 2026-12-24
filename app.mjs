import {replay} from './replay.mjs'
import {validBodies} from './multicell.mjs'
import {tissuePanel} from './atlas.mjs'
import {scan,assays,mechanism} from './observe.mjs'
import {lineage,validEvolution} from './evolution.mjs'
import {create,apply,census,step,names,colors,validGene,cap,observations,upgrade} from './engine.mjs'
import {draw,controls} from './sea.mjs'
const $=id=>document.getElementById(id)
const seed=new URLSearchParams(location.search).get('seed')
let s=create(seed===null?42:Number(seed)>>>0,false,new URLSearchParams(location.search).has('silent')||seed===null),speed=1,paused=false,selected,gene,tool='Inspect',timer,dirty=true
const mask=Number(new URLSearchParams(location.search).get('disabled'))
if(Number.isInteger(mask)&&mask>0&&mask<=255)s.knockout=mask
const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
function toast(msg){
 clearTimeout(timer);$('toast').textContent=msg;timer=setTimeout(()=>$('toast').textContent='',2900)
}
const icons={
 Inspect:'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 Bloom:'M12 22V10M12 17Q2 18 2 7Q12 7 12 17M12 12Q12 2 22 2Q22 12 12 12',
 Seed:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 8v8M8 12h8',
 Divide:'M12 2v4m0 4v4m0 4v4M8 12H2l3-3m-3 3 3 3m11-3h6l-3-3m3 3-3 3',
 Impact:'M14 4l-9 9a5 5 0 1 0 7 7l9-9M12 10l8-8M6 17h3'
}
function choose(k){
 tool=k
 for(const el of $('tools').children)el.classList.toggle('active',el.textContent===k)
 if(k!=='Inspect'){selected=null;$('spec').hidden=true}
 if(k!=='Seed')gene=null
 dirty=true
}
for(const [k,path] of Object.entries(icons)){
 const el=document.createElement('button')
 el.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+k
 el.onclick=()=>{
  choose(k)
  if(k==='Divide'){act(600,420);choose('Inspect');return}
  toast({Seed:'Tap to release eight cells',Bloom:'Tap to add nutrients',Impact:'Tap to erase life in a blast radius',Inspect:'Tap a cell to read its DNA'}[k])
 }
 $('tools').append(el)
}
function act(x,y){
 if(!apply(s,tool,x,y,gene))toast('No interventions left')
 if(s.daily&&!s.cells.length){step(s);toast('Trial lost · start a new world')}
 dirty=true;stats()
}
controls((x,y)=>{
 if(tool!=='Inspect')return act(x,y)
 let nearest=Infinity;selected=null
 for(const c of s.cells){
  const dist=Math.hypot(x-c.x,y-c.y)
  if(dist<nearest&&dist<55){nearest=dist;selected=c}
 }
 if(!selected)toast('Tap closer to a cell')
 dirty=true;stats()
})
$('close').onclick=()=>{selected=null;dirty=true;stats()}
$('clone').onclick=()=>{gene={k:selected.k,g:selected.g,net:selected.net,dev:selected.dev};choose('Seed');toast('Tap to release clones')}
$('dna').onclick=()=>download({k:selected.k,g:selected.g,net:selected.net,dev:selected.dev},'DNA')
const fields=['Temperature','Oxygen','Radiation','Nutrient flow']
fields.forEach((name,i)=>{
 $('env').insertAdjacentHTML('beforeend','<label><span class="row">'+name+'<output id="v'+i+'"></output></span><input aria-label="'+name+'" type="range" id="r'+i+'" max="'+(i?100:45)+'"></label>')
 $('r'+i).oninput=e=>{s.env[i]=+e.target.value;dirty=true;stats()}
})
const switches=['mute','lock','solo','structure','chemistry','plasticity','pores','development']
switches.forEach((key,i)=>$(key).onchange=()=>{
 s.knockout=(s.knockout||0)^(1<<i)
 dirty=true
})
const openLab=$('observatory')
const evolutionSummary=document.createElement('div')
evolutionSummary.id='evolutionSummary'
$('lab').before(evolutionSummary)
function stats(){
 const o=observations(s)
 $('metrics').innerHTML=[['Living groups',s.tissue.active.length],['Regrown pairs',s.tissue.paired],['Cycle depth',s.tissue.depth],['Bonds',o.links],['Largest group',o.largest],['Oldest bond',(o.oldest/20).toFixed(1)+' s'],['Sending / sensing',o.tx+' / '+o.rx],['Energy sent per tick',o.transfer.toFixed(2)]].map(([label,v])=>'<div class="row">'+label+'<output>'+v+'</output></div>').join('')
 $('lab').hidden=s.daily
 switches.forEach((k,i)=>$(k).checked=!!(s.knockout&(1<<i)))
 const m=scan(s)
 evolutionSummary.textContent=m.origins+' families · '+m.peak+' extra neurons max · '+s.evo.findings.length+' events'
 const n=census(s)
 $('total').textContent=s.cells.length.toLocaleString()
 $('age').textContent=time(Math.floor(s.t/20))+' · Gen '+s.cells.reduce((m,c)=>Math.max(c.gen,m),0)
 $('live').textContent=s.result||(!s.cells.length?'Extinct':paused||$('modal').open?'Paused':'Live')
 $('play').textContent=paused?'▶':'Ⅱ'
 $('play').ariaLabel=paused?'Resume':'Pause'
 $('mode').textContent=s.daily?'Daily trial':'Sandbox'
 $('world').textContent=['Pelagia','Thalassa','Nereid','Calypso'][s.seed%4]+' · '+s.seed
 $('mission').hidden=!s.daily
 $('mission').textContent=s.result||('Keep 3 lineages · '+time(120-Math.floor(s.t/20))+' left · '+s.charges+' actions')
 $('species').innerHTML=n.map((v,i)=>'<div class="row"><span><i style="color:'+colors[i]+'"></i>'+names[i]+'</span><span>'+v+'</span></div>').join('')
 const g=$('graph').getContext('2d')
 g.clearRect(0,0,540,130)
 const data=[...s.history,n],max=Math.max(10,...data.flat())
 for(let i=0;i<4;i++){
  g.strokeStyle=colors[i];g.lineWidth=3;g.beginPath()
  data.forEach((row,j)=>g.lineTo(540*j/Math.max(1,data.length-1),125-row[i]*119/max));g.stroke()
 }
 fields.forEach((_,i)=>{
  $('v'+i).textContent=s.env[i]+(i?'%':' °C')
  $('r'+i).value=s.env[i];$('r'+i).disabled=s.daily
 })
 $('events').replaceChildren(...s.log.slice(0,5).map(([t,msg])=>{
  const row=document.createElement('div'),stamp=document.createElement('time')
  stamp.textContent=time(t);row.append(stamp,msg);return row
 }))
 $('spec').hidden=!selected
 if(selected){
  const {k,g,id,gen,e}=selected
  const chain=lineage(s,selected).slice(0,5).map(r=>r[0]).join(" ← ")
  $('traits').innerHTML='<small style="color:'+colors[k]+'">'+names[k]+' #'+id+'</small><br>Generation '+gen+' · '+(g[3]>.53?'Hunter':'Grazer')+'<br>Energy '+Math.max(0,Math.round(e))+' · Size '+g[0].toFixed(1)+'<br>Speed '+g[1].toFixed(2)+' · Sight '+Math.round(g[4])+'<br>Optimum '+g[2].toFixed(1)+' °C<br>Signals '+(selected.pulseA||0).toFixed(2)+' / '+(selected.pulseB||0).toFixed(2)+'<br>Sent '+(selected.sent||0).toFixed(2)+' energy<br>Adhesion '+(g[17]??0).toFixed(2)+'<br>Neurons +'+selected.net.length+' · Flux '+selected.uptake.toFixed(3)+'<br>Allocation '+selected.expression.toFixed(2)+'<br>Group '+(selected.body||'—')+' · State '+selected.mark.toFixed(2)+'<br>Bond flow '+selected.flow.toFixed(3)+'<br>Root #'+selected.root+'<br>'+chain+(s.cells.includes(selected)?'':' · Lost')
 }
}
function modal(html){
 $('content').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 stats()
}
$('modal').onclose=()=>{labWorker?.terminate();labWorker=null;stats()}
$('play').onclick=()=>{paused=!paused;stats()}
document.onkeydown=e=>{
 if(e.code==='Space'&&!$('modal').open&&e.target===document.body){e.preventDefault();$('play').click()}
}
for(const el of document.querySelectorAll('[data-rate]'))el.onclick=()=>{
 speed=+el.dataset.rate;paused=false
 for(const b of document.querySelectorAll('[data-rate]'))b.classList.toggle('active',b===el)
 stats()
}
function start(world){
 s=upgrade(world);acc=0;resetLab();selected=null;choose('Inspect');paused=false;$('modal').close();$('reset').click();stats()
 history.replaceState(null,'',location.pathname)
}
$('guide').onclick=()=>modal(`<h2>Field guide</h2><p>Inspect a connected cell and open Lab to see its group, or open Lab for the largest living group. Gold threads show current transport. Use the Observatory to view regrowth history, run accelerated experiments and restore checkpoints.</p>
<p>Keep the sea diverse or see which lineage takes over. Tap a cell to inspect it. Drag the water to pan. Use + and − to zoom.</p>
<p>Yellow flecks feed grazers. Ember starts as a hunter of smaller cells. Division depends on stored energy and the controller. Offspring inherit traits and steering weights with mutations.</p>
<p>Blue threads are physical attachments. Cyan rings mark local signals and gold dots mark energy sent. Signals have no fixed meaning. A pulse costs energy even when nobody senses it. Bonds form at division if both cells express adhesion and break under stress.</p>
<p>In Worlds, save a starting point. Use Experiment controls to disable one mechanism, then load the save to compare. Counts alone cannot prove cooperation or communication.</p>
<p><b>Bloom</b> feeds a patch. <b>Seed</b> releases a random family or your selected DNA. <b>Divide</b> toggles a barrier down the middle. <b>Impact</b> clears a circle.</p>
<p>Low oxygen slows movement. Extreme temperatures drain energy. Radiation accelerates mutation at a cost. Try isolating a family before a cold snap.</p>
<p><b>Daily trial</b> gives you eight actions. Keep at least three lineages alive through cold at 0:30 and heat at 1:00. Survive to 2:00. Pause to plan.</p>
<p>Use Worlds to save before leaving. Time only advances while the game is open and visible.</p>`)
$('new').onclick=()=>{
 modal(`<h2>New world</h2><p>Starting over replaces the active sea. Save it first in Worlds to keep it.</p><label>World seed<input type="number" id="seed" min="0" max="4294967295" value="${Math.floor(Math.random()*99999)}"></label><label><input id="neutral" type="checkbox" checked> Begin with silent, solitary cells</label><button class="primary" id="begin">Start sandbox</button><button id="daily">Daily trial</button><p>Daily trial · Keep three lineages alive for two minutes with eight interventions. The seed changes at midnight UTC.</p>`)
 $('begin').onclick=()=>start(create(+$('seed').value>>>0,false,$('neutral').checked))
 $('daily').onclick=()=>start(create(Math.floor(Date.now()/86400000),true))
}
async function download(obj,name){
 let blob=new Blob([JSON.stringify(obj)],{type:'application/json'}),ext='.json'
 if(window.CompressionStream){
  blob=await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob();ext+='.gz'
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Primordia-'+name+'-'+s.seed+ext;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function validate(o){
 const pos=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1200&&p.y>=0&&p.y<=840
 const arr=(a,n,test)=>Array.isArray(a)&&a.length<=n&&a.every(test)
 const count=v=>Number.isSafeInteger(v)&&v>=0
 return [1,2,3,4].includes(o?.v)&&(o.knockout===undefined||count(o.knockout)&&o.knockout<=255)&&[o.t,o.seed,o.r,o.uid,o.births,o.kills,o.charges].every(count)&&
 typeof o.daily==='boolean'&&typeof o.wall==='boolean'&&['','Trial won','Trial lost'].includes(o.result)&&
 arr(o.cells,cap,c=>pos(c)&&validGene(c)&&['parent','bondAge','pulseA','pulseB','received','sent','response'].every(k=>c[k]===undefined||Number.isFinite(c[k])&&Math.abs(c[k])<1e12)&&[c.id,c.gen,c.age].every(count)&&[c.e,c.m,c.a].every(v=>Number.isFinite(v)&&Math.abs(v)<1e7))&&
 arr(o.food,2200,pos)&&arr(o.env,4,v=>count(v)&&v<=100)&&o.env.length===4&&o.env[0]<=45&&
 arr(o.history,120,a=>arr(a,4,count)&&a.length===4)&&arr(o.log,12,a=>Array.isArray(a)&&count(a[0])&&typeof a[1]==='string'&&a[1].length<150)&&validEvolution(o)&&validBodies(o)
}
function slot(world,key='slot'){
 return new Promise((resolve,reject)=>{
  const db=indexedDB.open('primordia',1)
  db.onupgradeneeded=()=>db.result.createObjectStore('worlds')
  db.onerror=()=>reject(db.error)
  db.onsuccess=()=>{
   const tx=db.result.transaction('worlds',world?'readwrite':'readonly'),store=tx.objectStore('worlds')
   const req=world?store.put(world,key):store.get(key)
   tx.oncomplete=()=>{db.result.close();resolve(req.result)}
   tx.onabort=()=>reject(tx.error)
  }
 })
}
$('files').onclick=()=>{
 modal(`<h2>Worlds</h2><p>One local save slot. Saving overwrites it. Loading replaces the current world.</p><button id="save" class="primary">Save locally</button><button id="load">Load save</button><p>Export a snapshot or import a world or cell genome. Imported worlds open as sandboxes.</p><button id="export">Export world</button><button id="import">Import file</button><label>Share starting seed · sandbox<input readonly id="link"></label><button id="copy">Copy link</button><p id="status" role="status"></p>`)
 const status=msg=>$('status').textContent=msg
 $('link').value=location.origin+location.pathname+'?seed='+s.seed+(s.neutral?'&silent=1':'')+(s.knockout?'&disabled='+s.knockout:'')
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('link').value);status('Seed link copied')}catch{$('link').select();status('Copy the selected link')}}
 $('save').onclick=async()=>{try{await slot(s);status('Saved on this device')}catch{status('Storage unavailable. Export instead.')}}
 $('load').onclick=async()=>{try{const obj=await slot();if(validate(obj))start(obj);else status('No valid save yet')}catch{status('Storage unavailable')}}
 $('export').onclick=()=>download(s,'World')
 $('import').onclick=()=>$('upload').click()
 $('upload').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>64000000)throw Error()
   let stream=file.stream()
   if(file.name.endsWith('.gz'))stream=stream.pipeThrough(new DecompressionStream('gzip'))
   const chunks=[];let size=0
   for await(const chunk of stream){if((size+=chunk.length)>64000000)throw Error();chunks.push(chunk)}
   const obj=JSON.parse(await new Blob(chunks).text())
   if(validGene(obj)&&(obj.net?.length??0)<4096){gene=obj;choose('Seed');$('modal').close();toast('Tap to release imported DNA')}
   else if(validate(obj))start({...obj,daily:false,result:''})
   else throw Error()
  }catch{status('Cannot read this world or genome.')}
 }
}
let labWorker,probe,previousCount=0,probes=[],waiting=[],epoch=0
function resetLab(){
 epoch++;probe?.terminate();probe=null
 waiting=[];probes=[];previousCount=s.evo.findings.length
}
function runProbe(){
 if(probe||!waiting.length)return
 const {world,bit,t}=waiting.shift(),version=epoch
 probe=new Worker('./worker.mjs',{type:'module'})
 probe.onmessage=({data:{baseline,blocked}})=>{
  if(version!==epoch)return
  probes.push({bit,t,baseline,blocked})
  probe.terminate();probe=null;runProbe()
  if($('probeResults'))showResults()
 }
 probe.onerror=()=>{probe.terminate();probe=null;toast('Comparison unavailable');runProbe()}
 probe.postMessage({world,bit})
}
function monitor(){
 const findings=s.evo.findings
 if(s.daily||previousCount===findings.length)return
 for(const [t,msg] of findings.slice(previousCount)){
  const bit=mechanism(msg)
  if(bit&&!(s.knockout&bit))waiting.push({world:structuredClone(s),bit,t})
 }
 previousCount=findings.length
 runProbe()
}
function showResults(){
 const list=$('probeResults')
 list.replaceChildren()
 for(const [t,msg] of s.evo.findings){
  const row=document.createElement('p')
  row.textContent=time(t/20)+' · '+msg
  list.append(row)
 }
 if(!list.children.length)list.textContent='No thresholds reached yet.'
 for(const {bit,t,baseline,blocked} of probes){
  const line=document.createElement('p')
  line.textContent=time(t/20)+' · '+assays.find(a=>a[0]===bit)[1]+' · '+baseline.cells+' vs '+blocked.cells+' cells · '+baseline.births+' vs '+blocked.births+' births'
  list.append(line)
 }
 if(waiting.length||probe)list.append('Running comparisons…')
}
function showReplay(){
 modal('<h2>Family 150</h2><div class="record">Loading recording…</div><button id="backLab">Back to Lab</button>')
 const holder=document.querySelector('.record')
 replay(holder).catch(()=>holder.textContent='Recording unavailable. Reconnect and reload.')
 $('backLab').onclick=showLab
}
function showLab(){
 const m=scan(s),g=s.evo
 modal(`<h2>Observatory</h2><button id="recording">Replay two splits · Family 150</button><div id="atlas"></div><small>Lineages &amp; variation</small>
 <p>${m.origins} founder families · ${m.nodes} extra neurons · ${m.peak} in the largest controller<br>
 ${g.changes.join(' / ')} additions, duplications, deletions and rewires<br>
 ${(m.divergence*100).toFixed(2)}% maximum deviation from a family reference · ${m.spread.toFixed(3)} largest allocation gap in a group of 3+</p>
 <small>Chemistry · whole habitat</small><canvas id="chem" width="360" height="180"></canvas>
 <p>Left · nutrients &nbsp; Right · waste<br>${g.recycled.toFixed(1)} units recycled since creation</p>
 <small>Candidate events &amp; paired trials</small><p>First crossings in sandbox play and accelerated runs trigger 10-second copies. Results show normal vs disabled. These short comparisons are exploratory. Trial results stay in this session.</p>
 <div id="probeResults"></div>${s.daily?'':'<button id="batch" class="primary">Accelerate evolution</button><button id="restore">Load checkpoint</button>'}`)
 $('recording').onclick=showReplay
 $('atlas').append(tissuePanel(s,selected))
 const ctx=$('chem').getContext('2d')
 for(const [k,field] of [g.nutrient,g.waste].entries()){
  for(let i=0;i<field.length;i++){
   ctx.fillStyle=k?'#ff9874':'#75eec7';ctx.globalAlpha=.08+.92*Math.tanh(field[i])
   ctx.fillRect(k*183+i%24*7.4,Math.floor(i/24)*10,7,9)
  }
 }
 showResults()
 if(!s.daily){
  $('batch').onclick=batch
  $('restore').onclick=async()=>{
   try{const x=await slot(null,'checkpoint');if(validate(x)){start(x);paused=true;stats()}else toastNoSave()}
   catch{toastNoSave()}
  }
 }
}
function toastNoSave(){ $('restore').textContent='No checkpoint available' }
function batch(){
 modal(`<h2>Accelerate evolution</h2><p>Run a sandbox copy in a worker. It replaces the lab checkpoint every simulated minute. Your manual save stays separate. Keep this tab open. Closing this window stops the run.</p>
 <label>Simulated minutes<input id="duration" type="number" min="1" max="1440" value="30"></label>
 <button class="primary" id="launch">Run</button><button id="take" disabled>Use checkpoint</button><p id="progress"></p>`)
 let lastSave,lastTests
 $('take').onclick=()=>{labWorker?.terminate();labWorker=null;start(lastSave);probes=lastTests;paused=true;stats()}
 $('launch').onclick=()=>{
  const minutes=Number($('duration').value)
  if(!Number.isInteger(minutes)||minutes<1||minutes>1440){$('progress').textContent='Choose 1–1440 minutes.';return}
  $('launch').disabled=true;$('duration').disabled=true
  $('progress').textContent='Starting worker…'
  const worker=labWorker=new Worker('./worker.mjs',{type:'module'})
  worker.onmessage=({data})=>{
   if(worker!==labWorker)return
   $('progress').textContent=(data.done?'Finished':'Running')+' · '+time(Math.floor(data.t/20))+' · '+data.n+' cells · '+data.peak+' extra neurons in the largest controller · '+data.tests.length+' comparisons · '+data.pairs+' regrown pairs · depth '+data.depth
   if(data.world){
    lastSave=data.world;lastTests=data.tests;$('take').disabled=false
    slot(lastSave,'checkpoint').catch(()=>{if($('progress'))$('progress').textContent='Local storage failed. Use the in-memory checkpoint.'})
   }
   if(data.done){worker.terminate();labWorker=null}
  }
  worker.onerror=()=>{$('progress').textContent='Run failed. The last checkpoint is still available.'}
  worker.postMessage({world:s,ticks:minutes*1200})
 }
}

openLab.onclick=showLab
choose(tool);stats()
let last=performance.now(),acc=0,update=0
function frame(now){
 if(!paused&&!document.hidden&&!$('modal').open&&!s.result&&s.cells.length){
  acc+=Math.min(150,now-last)*speed
  while(acc>=50){step(s);monitor();acc-=50;dirty=true}
  if(s.result||!s.cells.length){
   stats()
   modal('<h2>'+(s.result||'Extinction')+'</h2><p>'+s.tissue.paired+' regrown pairs · cycle depth '+s.tissue.depth+'</p><p>'+s.births+' births · '+s.kills+' hunts · '+census(s).filter(Boolean).length+' lineages remaining.</p><button id="again">Replay seed</button><button id="free">Continue sandbox</button>')
   $('again').onclick=()=>start({...create(s.seed,s.daily,s.neutral),knockout:s.knockout??0})
   $('free').onclick=()=>start({...s,daily:false,result:''})
  }
 }
 if(now-update>300&&dirty){stats();update=now;dirty=false}
 draw(s,selected?.id);last=now;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
if(new URLSearchParams(location.search).get('replay')==='150')showReplay()
