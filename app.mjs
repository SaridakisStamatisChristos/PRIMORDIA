import {create,apply,census,step,names,colors,validGene,cap,observations,upgrade} from './engine.mjs'
import {draw,controls} from './sea.mjs'
const $=id=>document.getElementById(id)
const seed=new URLSearchParams(location.search).get('seed')
let s=create(seed===null?42:Number(seed)>>>0,false,new URLSearchParams(location.search).has('silent')),speed=1,paused=false,selected,gene,tool='Inspect',timer,dirty=true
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
$('clone').onclick=()=>{gene={k:selected.k,g:selected.g};choose('Seed');toast('Tap to release clones')}
$('dna').onclick=()=>download({k:selected.k,g:selected.g},'DNA')
const fields=['Temperature','Oxygen','Radiation','Nutrient flow']
fields.forEach((name,i)=>{
 $('env').insertAdjacentHTML('beforeend','<label><span class="row">'+name+'<output id="v'+i+'"></output></span><input aria-label="'+name+'" type="range" id="r'+i+'" max="'+(i?100:45)+'"></label>')
 $('r'+i).oninput=e=>{s.env[i]=+e.target.value;dirty=true;stats()}
})
const switches=['mute','lock','solo']
switches.forEach((key,i)=>$(key).onchange=()=>{
 s.knockout=(s.knockout||0)^(1<<i)
 dirty=true
})
function stats(){
 const o=observations(s)
 $('metrics').innerHTML=[['Bonds',o.links],['Largest group',o.largest],['Oldest bond',(o.oldest/20).toFixed(1)+' s'],['Sending / sensing',o.tx+' / '+o.rx],['Energy sent per tick',o.transfer.toFixed(2)]].map(([label,v])=>'<div class="row">'+label+'<output>'+v+'</output></div>').join('')
 $('lab').hidden=s.daily
 switches.forEach((k,i)=>$(k).checked=!!(s.knockout&(1<<i)))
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
  $('traits').innerHTML='<small style="color:'+colors[k]+'">'+names[k]+' #'+id+'</small><br>Generation '+gen+' · '+(g[3]>.53?'Hunter':'Grazer')+'<br>Energy '+Math.max(0,Math.round(e))+' · Size '+g[0].toFixed(1)+'<br>Speed '+g[1].toFixed(2)+' · Sight '+Math.round(g[4])+'<br>Optimum '+g[2].toFixed(1)+' °C<br>Signals '+(selected.pulseA||0).toFixed(2)+' / '+(selected.pulseB||0).toFixed(2)+'<br>Sent '+(selected.sent||0).toFixed(2)+' energy<br>Adhesion '+(g[17]??0).toFixed(2)+(s.cells.includes(selected)?'':' · Lost')
 }
}
function modal(html){
 $('content').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 stats()
}
$('modal').onclose=stats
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
 s=upgrade(world);selected=null;choose('Inspect');paused=false;$('modal').close();$('reset').click();stats()
 history.replaceState(null,'',location.pathname)
}
$('guide').onclick=()=>modal(`<h2>Field guide</h2>
<p>Keep the sea diverse or see which lineage takes over. Tap a cell to inspect it. Drag the water to pan. Use + and − to zoom.</p>
<p>Yellow flecks feed grazers. Ember starts as a hunter of smaller cells. At 105 energy a cell can split. Offspring inherit traits and steering weights with mutations.</p>
<p>Blue threads are physical attachments. Cyan rings mark local signals and gold dots mark energy sent. Signals have no fixed meaning. A pulse costs energy even when nobody senses it. Bonds form at division if both cells express adhesion and break under stress.</p>
<p>In Worlds, save a starting point. Use Experiment controls to disable one mechanism, then load the save to compare. Counts alone cannot prove cooperation or communication.</p>
<p><b>Bloom</b> feeds a patch. <b>Seed</b> releases a random family or your selected DNA. <b>Divide</b> toggles a barrier down the middle. <b>Impact</b> clears a circle.</p>
<p>Low oxygen slows movement. Extreme temperatures drain energy. Radiation accelerates mutation at a cost. Try isolating a family before a cold snap.</p>
<p><b>Daily trial</b> gives you eight actions. Keep at least three lineages alive through cold at 0:30 and heat at 1:00. Survive to 2:00. Pause to plan.</p>
<p>Use Worlds to save before leaving. Time only advances while the game is open and visible.</p>`)
$('new').onclick=()=>{
 modal(`<h2>New world</h2><p>Starting over replaces the active sea. Save it first in Worlds to keep it.</p><label>World seed<input type="number" id="seed" min="0" max="4294967295" value="${Math.floor(Math.random()*99999)}"></label><label><input id="neutral" type="checkbox"> Begin with silent, solitary cells</label><button class="primary" id="begin">Start sandbox</button><button id="daily">Daily trial</button><p>Daily trial · Keep three lineages alive for two minutes with eight interventions. The seed changes at midnight UTC.</p>`)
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
 return [1,2].includes(o?.v)&&(o.knockout===undefined||count(o.knockout)&&o.knockout<=7)&&[o.t,o.seed,o.r,o.uid,o.births,o.kills,o.charges].every(count)&&
 typeof o.daily==='boolean'&&typeof o.wall==='boolean'&&['','Trial won','Trial lost'].includes(o.result)&&
 arr(o.cells,cap,c=>pos(c)&&validGene(c)&&['parent','bondAge','pulseA','pulseB','received','sent','response'].every(k=>c[k]===undefined||Number.isFinite(c[k])&&Math.abs(c[k])<1e12)&&[c.id,c.gen,c.age].every(count)&&[c.e,c.m,c.a].every(v=>Number.isFinite(v)&&Math.abs(v)<1e7))&&
 arr(o.food,2200,pos)&&arr(o.env,4,v=>count(v)&&v<=100)&&o.env.length===4&&o.env[0]<=45&&
 arr(o.history,120,a=>arr(a,4,count)&&a.length===4)&&arr(o.log,12,a=>Array.isArray(a)&&count(a[0])&&typeof a[1]==='string'&&a[1].length<150)
}
function slot(world){
 return new Promise((resolve,reject)=>{
  const db=indexedDB.open('primordia',1)
  db.onupgradeneeded=()=>db.result.createObjectStore('worlds')
  db.onerror=()=>reject(db.error)
  db.onsuccess=()=>{
   const tx=db.result.transaction('worlds',world?'readwrite':'readonly'),store=tx.objectStore('worlds')
   const req=world?store.put(world,'slot'):store.get('slot')
   tx.oncomplete=()=>{db.result.close();resolve(req.result)}
   tx.onabort=()=>reject(tx.error)
  }
 })
}
$('files').onclick=()=>{
 modal(`<h2>Worlds</h2><p>One local save slot. Saving overwrites it. Loading replaces the current world.</p><button id="save" class="primary">Save locally</button><button id="load">Load save</button><p>Export a snapshot or import a world or cell genome. Imported worlds open as sandboxes.</p><button id="export">Export world</button><button id="import">Import file</button><label>Share starting seed · sandbox<input readonly id="link"></label><button id="copy">Copy link</button><p id="status" role="status"></p>`)
 const status=msg=>$('status').textContent=msg
 $('link').value=location.origin+location.pathname+'?seed='+s.seed+(s.neutral?'&silent=1':'')
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('link').value);status('Seed link copied')}catch{$('link').select();status('Copy the selected link')}}
 $('save').onclick=async()=>{try{await slot(s);status('Saved on this device')}catch{status('Storage unavailable. Export instead.')}}
 $('load').onclick=async()=>{try{const obj=await slot();if(validate(obj))start(obj);else status('No valid save yet')}catch{status('Storage unavailable')}}
 $('export').onclick=()=>download(s,'World')
 $('import').onclick=()=>$('upload').click()
 $('upload').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>5000000)throw Error()
   let stream=file.stream()
   if(file.name.endsWith('.gz'))stream=stream.pipeThrough(new DecompressionStream('gzip'))
   const chunks=[];let size=0
   for await(const chunk of stream){if((size+=chunk.length)>5000000)throw Error();chunks.push(chunk)}
   const obj=JSON.parse(await new Blob(chunks).text())
   if(validGene(obj)){gene=obj;choose('Seed');$('modal').close();toast('Tap to release imported DNA')}
   else if(validate(obj))start({...obj,daily:false,result:''})
   else throw Error()
  }catch{status('Cannot read this world or genome.')}
 }
}
choose(tool);stats()
let last=performance.now(),acc=0,update=0
function frame(now){
 if(!paused&&!document.hidden&&!$('modal').open&&!s.result&&s.cells.length){
  acc+=Math.min(150,now-last)*speed
  while(acc>=50){step(s);acc-=50;dirty=true}
  if(s.result||!s.cells.length){
   stats()
   modal('<h2>'+(s.result||'Extinction')+'</h2><p>'+s.births+' births · '+s.kills+' hunts · '+census(s).filter(Boolean).length+' lineages remaining.</p><button id="again">Replay seed</button><button id="free">Continue sandbox</button>')
   $('again').onclick=()=>start(create(s.seed,s.daily,s.neutral))
   $('free').onclick=()=>start({...s,daily:false,result:''})
  }
 }
 if(now-update>300&&dirty){stats();update=now;dirty=false}
 draw(s,selected?.id);last=now;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

