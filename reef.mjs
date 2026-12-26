import {found} from './creature18.mjs'
const $=id=>document.getElementById(id)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
const {instance:{exports:core}}=await WebAssembly.instantiate(await (await fetch('./world.wasm')).arrayBuffer())
const canvas=$('ocean'), gl=canvas.getContext('webgl2',{alpha:false})
const get=()=>{const p=core.view();return new Int32Array(core.memory.buffer,p,13896+384*3)}
let mapOpen=true
let creature=null
let selected=-1,field=-1,tool=0,playing=true,rate=1,history=[],watch=false,saved,edited=false
function renderer(){
 if(!gl){
 const ctx=canvas.getContext('2d')
 return a=>{
 for(let i=0;i<384;i++){
 const p=32+i*24,x=i%24*60+30,y=Math.floor(i/24)*60+30
 ctx.fillStyle='hsl(180 60% '+(5+(field>=8?metric(a,i)*2:field===7?a[9249+i*6]:a[p+(field<0?1:field)])/10)+'%)';ctx.fillRect(x-30,y-30,60,60)
 if(a[16]&128&&a[9248+i*6]){ctx.fillStyle=a[9250+i*6]?"gold":"#809094";ctx.fillRect(x-25,y+18,10,7)}
 if(mapOpen&&a[13120+i*2]){ctx.strokeStyle='#ff9979';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,26,0,Math.PI*2);ctx.stroke()}
 if(a[p+7]){
 ctx.strokeStyle='#ffbf62';ctx.lineWidth=4
 for(let d=0;d<4;d++)if(a[p+12]&(1<<d)){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+[30,0,-30,0][d],y+[0,30,0,-30][d]);ctx.stroke()}
 ctx.fillStyle=field>=11?['#719299','#73f5ce','#ffbf62'][metric(a,i)]:a[p+12]?'#caabff':'#73f5ce';ctx.beginPath();ctx.ellipse(x,y,a[p+14]*.42,a[p+15]*.42,0,0,7);ctx.fill()
 }
 if(i===selected){ctx.strokeStyle='white';ctx.strokeRect(x-27,y-27,54,54)}
 }
 }}
 const program=gl.createProgram()
 function shader(type,source){
 const obj=gl.createShader(type);gl.shaderSource(obj,source);gl.compileShader(obj)
 if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj))
 gl.attachShader(program,obj)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 out vec2 uv;
 void main(){vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);uv=vec2(p.x,1.-p.y)*vec2(24,16);gl_Position=vec4(p*2.-1.,0.,1.);}`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 precision highp int;
 uniform highp isampler2D data;
 uniform int selected,field,focus;
 in vec2 uv;
 out vec4 pixel;
 int at(ivec2 q,int k){return texelFetch(data,ivec2(clamp(q.x,0,23)*7+k/4,clamp(q.y,0,15)),0)[k%4];}
 float value(ivec2 q){if(field>=8)return float(at(q,27))/100.;if(field==7)return float(at(q,4+20))/100.;return field<0?float(at(q,1)+at(q,0)/3)/310.:float(at(q,field))/255.;}
 float rand(vec2 v){return fract(sin(dot(v,vec2(82.31,17.13)))*4131.7);}
 void main(){
 ivec2 q=ivec2(uv),s=ivec2(floor(uv-.5)); vec2 f=smoothstep(vec2(0),vec2(1),fract(uv-.5));
 float v=mix(mix(value(s),value(s+ivec2(1,0)),f.x),mix(value(s+ivec2(0,1)),value(s+ivec2(1,1)),f.x),f.y);
 vec3 tint=field==3||field==4?vec3(.6,.21,.08):field==6?vec3(.32,.23,.7):field<0?vec3(.015,.17,.18):vec3(.02,.42,.48);
 vec3 col=vec3(.012,.056,.075)+tint*v;
 if(field<0&&at(q,27)>0){
 int h=at(q,27);
 vec3 hue=h==1?vec3(.17,.115,.008):h==2?vec3(.035,.09,.21):h==3?vec3(.005,.15,.13):vec3(.16,.05,.19);
 col+=hue*(.35+.65*v);
 }
 vec2 p=fract(uv)-.5;float noise=rand(vec2(q));
 vec2 fleck=fract(uv*3.)-.5;
 float salt=rand(floor(uv*3.));
 col+=vec3(.31,.65,.59)*smoothstep(.0,.08,.08-length(fleck-vec2(salt-.5,noise-.5)*.64))*step(1.-v*.7,salt);
 int b=at(q,12),id=at(q,7);
 if(id>0){
 float seed=float(id%239);
 if((b&(p.x>0.?1:4))!=0&&abs(p.y)<.045||(b&(p.y>0.?2:8))!=0&&abs(p.x)<.045)col=vec3(1.,.75,.39);
 vec2 z=p/clamp(vec2(at(q,14),at(q,15))*.008,vec2(.13),vec2(.44));
 float r=length(z)+.037*sin(5.*atan(z.y,z.x)+seed);
 vec3 ink=b==0?vec3(.31,.97,.78):vec3(.78,.61,1.);
 if(field>=11)ink=at(q,27)==1?vec3(.31,.97,.78):at(q,27)==2?vec3(1.,.75,.31):vec3(.44,.57,.60);
 if(focus==at(q,16))ink=vec3(1.,.77,.3);
 float e=float(at(q,10))/150.;
 col+=ink*.14*exp(-r*r);
 float nucleus=length(z-.23*vec2(cos(seed),sin(seed)));
 vec3 cell=ink*(.19+e*.29+.43*exp(-32.*(r-.85)*(r-.85))+.51*(1.-smoothstep(.22,.38,nucleus)));
 cell+=vec3(.43)*exp(-45.*dot(z+.4,z+.4));
 col=mix(col,cell,1.-smoothstep(.95,1.04,r));
 }
 if(at(q,26)>=2){
 float rim=abs(length(p)-.433);
 col=mix(col,vec3(1.,.51,.39),.72*(1.-smoothstep(.005,.032,rim)));
 }
 if(at(q,25)>0){
 float r=length((p-vec2(-.34,.34))*vec2(.82,1.2));
 col=mix(col,(at(q,26)&1)!=0?vec3(1.,.75,.24):vec3(.39,.53,.55),1.-smoothstep(.068,.086,r));
 }
 if(q.x+24*q.y==selected&&abs(length(p)-.45)<.022)col=vec3(1.);
 pixel=vec4(col,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32I,168,16)
 const uniforms=Object.fromEntries(['selected','field','focus'].map(key=>[key,gl.getUniformLocation(program,key)]))
 const tex=new Int32Array(384*28)
 return a=>{
 for(let i=0;i<384;i++){
 for(let j=0;j<24;j++)tex[28*i+j]=a[32+24*i+j]
 tex[28*i+24]=a[9249+6*i]
 tex[28*i+25]=a[16]&128?a[9248+6*i]:0
 tex[28*i+26]=a[9250+6*i]+(mapOpen?2*a[13120+2*i]:0)
 tex[28*i+27]=metric(a,i)
 }
 for(const [name,n] of Object.entries({selected,field,focus:watch?(a[0]<2628?6561:a[0]<2693?6604:a[0]<2722?6743:6818):-1}))gl.uniform1i(uniforms[name],n)
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,168,16,gl.RGBA_INTEGER,gl.INT,tex)
 gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
const census=11552,traits=11584
let roles
function metric(a,i){
 // Role: 1 makes A, 2 makes B. Line: founder group 1 or 2.
 if(field===12){const x=roles[2*i];return x>=24?1:x<=-24?2:0}
 if(field===13)return roles[2*i+1]
 if(!(a[16]&1024))return 0
 if(field<0)return a[16]&8192?0:1+Number(i%24>=12)+2*Number(i>=192)
 if(field===11)return a[13896+3*i]
 if(field===10)return a[39+24*i]?Math.round(100*(64+a[traits+4*i+2])/128):0
 return field===8||field===9?Math.min(100,a[traits+4*i+field-8]*3):0
}
const draw=renderer()
function lines(o){return Object.entries(o).map(([k,v])=>'<div class="line">'+k+'<b>'+v.toLocaleString('en-US')+'</b></div>').join('')}
let target=0, measuredAt=0, measuredTick=0, batch=8
function pause(p=true){
 measuredAt=0
 if(p)target=0
 $('pace').textContent=p?'Paused':''
 playing=!p;$('play').textContent=p?'▶':'Ⅱ';$('play').ariaLabel=p?'Play':'Pause'}
function show(){
 const a=get()
 if(field>=12){const p=core.roles();roles=new Int32Array(core.memory.buffer,p,768)}
 draw(a)
 const loom=!!(a[16]&8388608)
 $('labor').hidden=!loom
 $('key10').hidden=field!==11
 $('key18').hidden=field<12
 $('key18').textContent=field===12?'Mint cells put most effort into reserve A. Gold cells put it into B. Grey cells do both.':'Mint and gold show the two founding lines.'
 $('creature18').hidden=!creature
 if(creature){const best=a[7];$('tally18').innerHTML=lines({[creature.flags&24?'Best chain, 6-cell bodies':creature.flags&4?'Best chain, 4-cell bodies':'Best chain']:best+' / 20'})}
 if(loom)$('laborStats').innerHTML=lines({'Groups showing both activities':a[13888],'Repeating fragments':a[13890]+' / '+a[13889],'Best repeat chain':a[13891]+' / 20'})
 const reef=!!(a[16]&32768)
 $('support').hidden=$('bed').hidden=!reef
 if(reef){
 const [period,pulses,lost,held,merges]=a.subarray(11571,11576)
 const rest=period-a[0]%period
 $('pores').disabled=!!(a[16]&65536)
 $('pulse').textContent=a[16]&65536?'Drainage disabled':('Drain in '+rest+' ticks · '+period+' tick interval')
 $('pulse').classList.toggle('high',rest<=3)
 $('mechanics').innerHTML=lines({'Drain events':pulses,'Lost to pores':lost,'Supported exposures':held,'Group mergers':merges,'Loss-free splits':a[11576],'Loss-free cycles':a[11577],'Best loss-free chain':a[11578]+' / 20'})
 }
 const modern=!!(a[16]&1024)
 $('study').hidden=!modern
 $('biomes').hidden=!modern||!!(a[16]&8192)||field!==-1
 if(modern){
 const s=a.subarray(census,census+19)
 $('levels').innerHTML=lines({'Pool transfers':s[0],'Paired reactions':s[1],'Zone crossings':s[2],'Repeat cycles':s[5],'Shape matches':s[4]+' / '+s[3]})
 }
 const tide=!!(a[16]&128)
 $('tide').hidden=!tide
 $('direction').textContent=['→ East','↓ South','← West','↑ North'][a[31]]+' current'
 $('surge').textContent=a[16]&256?'Calm water':a[28]?'Surge · open boundary':'Next surge in '+((a[16]&512?53:137)-a[0]%(a[16]&512?53:137))+' ticks'
 $('surge').classList.toggle('high',!!a[28])
 $('flow').innerHTML=tide?lines({'Washed out':a[26],'Carbon released':a[27]}):''
 const has=selected>=0&&a[32+24*selected+16]
 $('probe').disabled=!!creature||edited||!!(a[16]&32)||!a[1]
 $('hint').textContent=creature?'Comparisons need a seeded world.':edited?'Restart for a reproducible comparison.':a[16]&32?'Adhesion is already disabled.':has?'Track group '+has+' for 600 ticks.':'Select a cell or use the largest current group.'

 if(!a[1])pause()
 $('status').textContent=(!a[1]?'Extinct':playing?'Live':'Paused')+' · '+(gl?'WebGL2':'Canvas')+(edited?' · edited':'')
 $('name').textContent=watch?'Family 30':creature?creature.name:(a[16]&402653184?'Basin ':loom?'Loom ':a[16]&4194304?'Pulse ':reef?'Shoal ':modern?'Mosaic ':a[16]&128?'Estuary ':'Basin ')+(a[15]>>>0)
 $('clock').textContent='Tick '+a[0].toLocaleString('en-US')
 $('total').textContent=a[1];$('living').textContent=a[17]+' groups'
 $('gen').textContent='Peak gen '+a[2]
 $('counts').innerHTML=lines({'Births':a[3],'Predation deaths':a[4],'Largest now / record':a[18]+' / '+a[5],'Bond transfers (units)':a[10]})
 $('metrics').innerHTML=lines({'Eligible splits':a[12],'Paired regrowth':a[6],'Regrown singletons':a[8],'Longest cycle chain':a[7],'Metabolic divergence (ticks)':a[9]})
 $('event').textContent=(watch?'Gold follows the branch. ':'')+(a[21]?'Family '+a[22]+' · depth '+a[23]+' at tick '+a[21]+' · groups '+a[24]+' and '+a[25]:'Waiting for two fragments to regrow.')
 if(selected>=0){
 const p=32+selected*24
 $('detail').textContent=(a[p+7]?'Cell '+a[p+7]+' · founder '+a[p+8]+' · gen '+a[p+9]+' · energy '+a[p+10]+' · reserves '+a[p+11]+' · '+a[p+18]+' regulatory links · group '+a[p+16]+' ('+a[p+21]+' cells)':'Empty site')+' · minerals '+a[p+1]+' · oxygen '+a[p+2]+' · signal '+a[p+6]+(tide?' · sediment '+a[9249+6*selected]+' · grip '+a[9252+6*selected]+' · enzyme '+a[9253+6*selected]:'')
 if(modern&&a[p+7]){
 const t=traits+4*selected
 $('detail').textContent+=' · A/B '+a[t]+'/'+a[t+1]+' · mark '+a[t+2]+' · axis '+['→','↓','←','↑'][a[t+3]]
 }
 if(loom&&a[p+7])$('detail').textContent+=' · export ticks '+a[13897+3*selected]+' · divisions '+a[13898+3*selected]
 }
 if(reef&&selected>=0)$('detail').textContent+=' · birth adhesion '+a[13121+2*selected]+(a[13120+2*selected]?' · open at next drain':' · solid at next drain')
 const ctx=$('trend').getContext('2d')
 if(history.at(-1)?.[0]!==a[0])history.push([a[0],a[1]])
 if(history.length>145)history.shift()
 ctx.clearRect(0,0,580,110);ctx.beginPath()
 history.forEach(([,y],i)=>ctx.lineTo(i*4,108-y*.27))
 ctx.strokeStyle='#73f5ce';ctx.lineWidth=3;ctx.stroke()
}
function start(seed,mask,replay=false,c=null){
 target=0
 creature=c
 for(const o of Array.from($('field').options).slice(9))o.disabled=!(mask&1024)
 $('field').options[12].disabled=!(mask&8388608)
 $('field').options[13].disabled=$('field').options[14].disabled=!c
 if(field>=12&&!c){field=-1;$('field').selectedIndex=0}
 if((field===11&&!(mask&8388608))||(field>=8&&!(mask&1024))){field=-1;$('field').selectedIndex=0}
 if(c)found(core,c,seed);else core.init(seed,mask)
 watch=replay;selected=-1;history=[];edited=false
 if(!c){$('number').value=seed;$('mask').value=mask}
 $('load').disabled=true
 $('detail').textContent=watch?'Seed 6047 · Watch for splits at ticks 2628, 2693 and 2722.':'Inspect a site to follow its occupants. Warm colors indicate higher heat or waste. Brighter shades show more of the selected resource.'
 if(watch)core.run(2623)
 pause(false);show()
}
$('watch').onclick=()=>start(6047,0,true)
$('new').onsubmit=e=>{e.preventDefault();start(+$('number').value,+$('mask').value)}
$('play').onclick=()=>{if(watch&&get()[0]>=2726)watch=false;pause(playing);show()}
$('step').onclick=()=>{pause();core.run(1);show()}
$('field').onchange=e=>{field=e.target.selectedIndex-1;show()}
for(const key of ['rate','tool']){
 const buttons=document.querySelectorAll('[data-'+key+']')
 for(const b of buttons)b.onclick=()=>{
 buttons.forEach(x=>x.classList.toggle('on',x===b))
 if(key==='rate'){target=0;rate=+b.dataset.rate;watch=false;pause(false)}else tool=+b.dataset.tool
 }
}
canvas.onclick=e=>{
 const r=canvas.getBoundingClientRect()
 selected=Math.floor((e.clientX-r.left)*24/r.width)+24*Math.floor((e.clientY-r.top)*16/r.height)
 if(tool){target=0;core.intervene(selected,tool);watch=false;edited=true}else pause()
 show()
}
$('save').onclick=()=>{core.save();saved={history:history.slice(),watch,edited};$('load').disabled=false;$('detail').textContent='Checkpoint saved for this tab until restart or reload.'}
$('load').onclick=()=>{core.restore();history=saved.history.slice();watch=saved.watch;edited=saved.edited;pause();show()}
function modal(html){$('content').innerHTML=html;$('modal').showModal()}
$('info').onclick=()=>modal(`<h2>Loom guide</h2><p>Inherited responses to the developmental mark can alter the division threshold, resource production and transfer. Choose Map activity and inspect a cell to see its behavior during the past 16 ticks in its current group. The counters reset at splits and mergers. A repeat requires the pattern in a parent and again in a regrown fragment after a loss-free split. No role is assigned.</p><h3>Pulse</h3><p>Cells can inherit a response that strengthens or weakens existing bonds as energy changes. In the starting world, age alone cannot kill a cell. Loss-free cycles require all parent cells to survive the split and at least two fragments to regrow. Later losses are possible. Use 9.0 results to compare matched worlds.</p><p>Coral rings show the next drainage openings. A cell over an opening needs a strong enough path through bonds to solid ground. Transmitted load strains joints. A moving cell may enter or leave a pore before drainage.</p>
<p>Birth adhesion can evolve independently of contact with unrelated cells. No cycle count changes survival. Choose 8.0 results for the controls, early and late comparisons and recorded splits.</p><h3>Mosaic habitats</h3><p>Four connected zones adjust light, minerals and oxygen. Cells spend minerals to fill B and use light to fill A. One unit of each powers a reaction. A cell can make both, or trade through a bond if both endpoints open their channels. No group earns a reward.</p>
<p>Select Pool A, Pool B or Developmental mark to map local differences. A mark can change metabolism and steer the next division along an inherited axis. Inspect under Selection shows how adhesion changes across 100-tick windows.</p><p>Max runs small batches and yields to your browser between frames. The live rate measures simulation ticks per second. +10,000 stops at the requested tick unless you pause, change speed or the population dies out. Long runs lets you reconstruct an archived checkpoint. Starting one clears the current world and checkpoint.</p>
<p>Grey stones mark rock. Gold stones show a cell gripping rock. Grip resists drift through physical links. During a surge the downstream boundary opens and cells can be swept out. Sediment arrives upstream. A cell can release carbon from sediment at an energy cost, and any nearby cell can use it.</p>
<p>Select a site, then choose Compare adhesion to track that group through two versions of the next 600 ticks. The comparison disables bonding only for the marked cells and their descendants. No other rule changes. The worker leaves your basin and checkpoint intact.</p>
<p>36 solitary founders begin with identical genes. Each cell gathers resources, consumes carbon and oxygen, and pays for movement, bonds and its regulatory network. Only individual cells divide. Mutation can change what their descendants do.</p>
<p>Mint cells are solitary. Violet cells belong to groups. Gold lines show bonds. Select a location to pause. Feed adds minerals and carbon. Remove kills one cell and resets active lineage tracking. Checkpoints are temporary. Replay starts a fresh world.</p>
<p>Each step updates seven fields plus estuary sediment. Currents push cells. A grazing attack travels inward from the boundary until it hits a cell. In piercing mode it continues across the entire line.</p>
<p>The observer checks whether two connected fragments, including single cells, grow through new births without merging. A chain of 20 is our persistence target. Metabolic divergence measures a sustained difference in net carbon production and does not establish specialization.</p>
<a href="classic.html">Open 4.0 worlds, DNA and daily trials</a>`)
$('research').onclick=async()=>{
 const rows=await (await fetch('./campaign.csv')).text()
 const data=rows.trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
 const refs=(await (await fetch('./reference.csv')).text()).trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
 const labels=['4.0 reference','Piercing','Uniform fields','No network','Fixed division','Frozen group edits','Full','Replication','Extended']
 modal('<h2>300 worlds</h2><p>Peak cell generation targets were 1,000 for the first eight panels and 10,000 for the extended panel. Extinctions count. The 4.0 reference uses a different engine and observer.</p><table><tr><th>Panel</th><th>Runs</th><th>At goal</th><th>Pairs</th><th>Depth</th></tr>'+labels.map((label,i)=>{
 const r=i?data.filter(x=>x[0]===i-1):refs
 return '<tr><td>'+label+'</td><td>'+r.length+'</td><td>'+r.filter(x=>i?x[5]>=x[3]:x[4]>=1000).length+'</td><td>'+r.reduce((n,x)=>n+x[i?12:6],0)+'</td><td>'+Math.max(...r.map(x=>x[i?13:7]))+'</td></tr>'
 }).join('')+'</table><p>Pairs count events. Depth tracks successive cycles along a branch. Neither measures fitness alone.</p><a href="campaign.csv">5.0 CSV</a> · <a href="reference.csv">4.0 CSV</a> · <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA#readme">Methods</a>')
}
const params=new URLSearchParams(location.search)
const pulseMask=k=>33920+(k>=6?4194304:0)+(k%6>=3?524288:0)+k%3*1048576
const pulseName=k=>(k>=6?'Pulse':'Shoal')+' · '+['fixed','varied','uncapped'][k%3]+' · '+(k%6>=3?10:16)+' ticks'
for(let k=11;k>=0;k--){
 if(k===0||k===3)continue
 $('mask').prepend(new Option(pulseName(k),pulseMask(k)))
}
const loomMask=k=>14713984+[0,16777216,50331648,16779264][k%4]+(k>=4?524288:0)
const loomName=k=>['Pulse control','Full Loom','No division response','No exchange'][k%4]+' · '+(k>=4?10:16)+' ticks'
for(let k=7;k>=0;k--)$('mask').prepend(new Option(loomName(k),loomMask(k)))
for(const [flag,name] of [[268435456,'Even'],[134217728,'Patchy']]){
 for(const block of [2048,0])$('mask').prepend(new Option('Basin · '+name+(block?' · blocked':''),31491200+flag+block))
}
$('activity').onclick=()=>{$('field').selectedIndex=field===11?0:12;$('field').onchange({target:$('field')})}
const cycle=params.has('cycles')
const legacy=params.has('world')||params.has('tide')
const is7=params.has('mosaic')
const archived=cycle||legacy||is7||['shoal','fast','record8'].some(k=>params.has(k))
const condition=Number(params.get('panel')??8)
const arm=Number(params.get('arm')??5)
if(!archived&&!['pulse','panel','record9'].some(k=>params.has(k)))start(Number(params.get('loom'))>>>0||12014,loomMask(Number.isInteger(arm)&&arm>=0&&arm<8?arm:5))
else if(!archived)start(Number(params.get('pulse'))>>>0||11009,pulseMask(Number.isInteger(condition)&&condition>=0&&condition<12?condition:8))
else start(cycle?6047:(Number(params.get('shoal')||params.get('mosaic')||params.get('world'))>>>0)||(legacy?8101:is7?9101:10119),cycle?0:legacy?(params.has('tide')?128:0):is7?1152:params.has('fast')?558208:33920,cycle)
$('pores').onclick=()=>{
 mapOpen=!mapOpen;$('pores').setAttribute('aria-pressed',String(mapOpen));show()
}
let last=0
function seek(tick){
 if(!get()[1])return
 watch=false;target=tick;pause(false)
}
$('skip').onclick=()=>seek(get()[0]+10000)
function frame(t){
 if(playing&&!$('modal').open&&!document.hidden){
  if(!watch&&(rate===0||target)){
   // Measure each short batch instead of extrapolating from device type.
   const end=performance.now()+8
   let remaining=target?target-get()[0]:Infinity
   do{
    const n=Math.min(remaining,batch)
    const begin=performance.now()
    core.run(n)
    const elapsed=performance.now()-begin
    remaining-=n
    batch=Math.max(1,Math.min(128,Math.ceil(n*1.5/Math.max(.05,elapsed)),batch*2))
   }while(remaining>0&&performance.now()<end)
   if(remaining<=0){pause();show();last=t}
   else if(t-last>=65){show();last=t}
  }else if(t-last>=(watch?125:65)){
   last=t;core.run(watch?1:rate)
   if(watch&&get()[0]>=2726)pause()
   show()
  }
  if(playing&&(!measuredAt||t-measuredAt>=500)){
   const tick=get()[0]
   if(measuredAt)$('pace').textContent=Math.round(1000*(tick-measuredTick)/(t-measuredAt)).toLocaleString('en-US')+' ticks/s'+(target?' · '+Math.max(0,target-tick).toLocaleString('en-US')+' left':'')
   measuredTick=tick;measuredAt=t
  }
 }else measuredAt=0
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

$('extended').onclick=async()=>{
 const rows=(await (await fetch('./extended.csv')).text()).trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
 const names=['Calm','Periodic','Frequent']
 modal('<small>36 worlds · 5,000 generations</small><h2>Long runs</h2><table><tr><th>Water</th><th>Cycles</th><th>Depth</th><th>Intact wins</th></tr>'+
 names.map((name,i)=>{
 const a=rows.filter(x=>x[0]===i*2)
 return '<tr><td>'+name+'</td><td>'+a.reduce((n,x)=>n+x[12],0)+'</td><td>'+Math.max(...a.map(x=>x[13]))+'</td><td>'+a.filter(x=>x[19]>x[23]).length+' / '+a.length+'</td></tr>'
 }).join('')+'</table><p>All 36 worlds reached the target. No branch met the 20-cycle threshold. Intact wins count groups with more descendant cell-ticks over 600 ticks than their detached copies.</p><h3>Reconstruct a record</h3><p>Jump to the first occurrence of this world’s deepest chain. This replaces your world and its checkpoint.</p><select id="pick" aria-label="Archived world">'+rows.map((r,i)=>'<option value="'+i+'">'+names[r[0]/2]+' · '+r[1]+' · depth '+r[13]+'</option>').join('')+'</select> <button class="primary" id="jump">Run to record</button><p><a href="extended.csv">36 records</a> · <a href="speed.csv">WASM benchmarks</a></p>')
 $('pick').value='13'
 $('jump').onclick=()=>{
  const r=rows[+$('pick').value]
  $('modal').close();start(r[1],r[2]);seek(r[14])
 }
}
let worker
$('modal').addEventListener('close',()=>worker?.terminate())
function panel(html){
 if($('modal').open)$('content').innerHTML=html
 else modal(html)
}
function testGroup(input){
 const {seed,body,tick}=input
 panel('<small>Paired experiment</small><h2>Group '+body+'</h2><p>Seed '+seed+' · tick '+tick+'</p><div id="pair">Reconstructing both branches…</div>')
 worker?.terminate()
 worker=new Worker('./fork.mjs',{type:'module'})
 worker.onerror=()=>{$('pair').textContent='Comparison unavailable. Reload the page and retry.'}
 worker.onmessage=({data})=>{
  if(data.error){$('pair').textContent=data.error;return}
  const [a,b]=data.rows
  $('pair').innerHTML='<p>'+a.initial+' marked cells. '+(input.silence?'The second branch disables the new mark responses in marked cells and descendants.':'The second branch disables adhesion in marked cells and descendants.')+'</p><canvas id="curves" width="600" height="180"></canvas><p>Descendants over 600 ticks · peak '+Math.max(...a.trace,...b.trace)+'</p><table><tr><th>Branch</th><th>Cell-ticks</th><th>Final cells</th><th>Groups</th></tr>'+
  data.rows.map((r,i)=>'<tr><td style="color:'+(i?'#ffbf72':'#73f5ce')+'">'+(i?(input.silence?'Responses off':'Bonds off'):'Intact')+'</td><td>'+r.exposure+'</td><td>'+r.end+'</td><td>'+r.groups+'</td></tr>').join('')+'</table><p>Cell-ticks sum living descendants at every step. Groups count connected components containing marked cells at the end. One comparison cannot establish adaptation.</p>'
  const ctx=$('curves').getContext('2d')
  for(const [i,r] of data.rows.entries()){
   ctx.beginPath();r.trace.forEach((v,j)=>ctx.lineTo(10+j*580/120,167-153*v/Math.max(...a.trace,...b.trace)))
   ctx.lineWidth=2;ctx.strokeStyle=i?'#ffbf72':'#73f5ce';ctx.stroke()
  }
 }
 worker.postMessage(input)
}
$('probe').onclick=()=>{
 const a=get()
 let p=selected>=0?32+24*selected:32
 if(!a[p+16])for(let q=32;q<9248;q+=24)if(a[q+21]>a[p+21])p=q
 testGroup({seed:a[15]>>>0,mask:a[16],tick:a[0],body:a[p+16]})
}
async function story(file='chain'){
 const result=await (await fetch('./'+file+'.json')).json()
 const chain=result.chain||result
 const missing=result.chain?(await csvRows('losses')).filter(r=>r[0]===result.seed):[]
 const heading=result.chain?'Seed '+result.seed+' · '+(result.mask&524288?'frequent':'standard')+' drainage':'Seed 8132 · frequent tides'
 panel('<small>'+heading+'</small><h2>Family '+chain[0].family+' · '+chain.length+' cycles</h2><div id="frames">'+chain.map(e=>'<button>'+e.depth+'</button>').join('')+'</div><canvas id="story" width="610" height="300"></canvas><div id="phase"><button>Before</button><button>Split</button><button>Regrowth</button></div><p id="caption"></p><p>Gold follows the next parent where known. Each cycle uses a fixed camera across its three recorded frames. Only qualifying fragments are shown after the split. The persistence target is 20 cycles.</p><p id="lossNote"></p>')
 if(result.evidence?.length){
  $('phase').insertAdjacentHTML('beforeend','<button>Parent activity</button><button>Child activity</button>')
 }
 let i=0,phase=2
 function render(){
  const sample=phase>=3?result.evidence[i+phase-3]:null
  const e=chain[i],frame=sample?.frame||e.frames[phase],next=chain[i+1]?.parent
  const sites=(sample?frame:e.frames.flat()).map(c=>c[0]),xs=sites.map(p=>p%24),ys=sites.map(p=>Math.floor(p/24))
  const span=a=>Math.max(...a)-Math.min(...a),mid=a=>(Math.max(...a)+Math.min(...a))/2
  const k=Math.min(48,580/(span(xs)+1),276/(span(ys)+1))
  const ctx=$('story').getContext('2d')
  ctx.resetTransform();ctx.clearRect(0,0,610,300);ctx.translate(305,150);ctx.scale(k,k)
  for(const [p,id,b,cell,ex,div] of frame){
   const x=p%24-mid(xs),y=Math.floor(p/24)-mid(ys)
   ctx.strokeStyle='#7fa0ae';ctx.lineWidth=.11
   for(let d=0;d<4;d++)if(b&(1<<d)){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+[.5,0,-.5,0][d],y+[0,.5,0,-.5][d]);ctx.stroke()}
   ctx.fillStyle=sample?(ex>=2&&!div?'#73f5ce':!ex&&div?'#ffbf62':'#719299'):missing.some(r=>r[4]===cell)?'#ff6c64':id===next?'#ffbf72':['#73f5ce','#c6abff','#78caff'][Math.max(0,e.pieces.indexOf(id))%3]
   ctx.beginPath();ctx.arc(x,y,.34,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#153338';ctx.beginPath();ctx.arc(x-.06,y-.04,.135,0,Math.PI*2);ctx.fill()
  }
  const losses=missing.filter(r=>r[1]===e.depth)
  $('lossNote').textContent=e.intact?'All '+e.frames[0].length+' parent cells survived the split. Checked by cell ID.':losses.length?'Red in Before marks cells lost at this split. Ages on the previous tick were '+losses.map(r=>r[5]).join(', ')+'. The age limit is 65. Other hazards can occur on the same tick.':''
  $('caption').textContent='Cycle '+e.depth+' · tick '+[e.split-1,e.split,e.tick][phase]+' · '+frame.length+' cells · '+(phase?e.pieces.map(id=>'#'+id+' ('+frame.filter(c=>c[1]===id).length+')').join(' · '):'parent #'+e.parent)
  if(sample){
   $('caption').textContent='Group '+sample.id+' · tick '+sample.tick+' · '+frame.length+' cells'
   $('lossNote').textContent='Mint exported on at least two ticks without dividing. Gold divided without exporting. Grey marks other cells. The window covers up to 16 ticks in this group.'
  }
  for(const [name,n] of [['frames',i],['phase',phase]])Array.from($(name).children).forEach((el,j)=>el.classList.toggle('on',j===n))
 }
 Array.from($('frames').children).forEach((b,j)=>b.onclick=()=>{i=j;render()})
 Array.from($('phase').children).forEach((b,j)=>b.onclick=()=>{phase=j;render()})
 render()
}
$('chain').onclick=()=>story()
$('estuary').onclick=async()=>{
 const rows=(await (await fetch('./estuary.csv')).text()).trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
 panel('<small>300 worlds · 50 matched seeds</small><h2>Estuary results</h2><table><tr><th>Condition</th><th>Cycles</th><th>Depth</th><th>Intact wins</th></tr>'+
 ['Calm','Tidal','Frequent'].map((name,i)=>{
 const a=rows.filter(x=>x[0]===i*2)
 return '<tr><td>'+name+'</td><td>'+a.reduce((n,x)=>n+x[12],0)+'</td><td>'+Math.max(...a.map(x=>x[13]))+'</td><td>'+a.filter(x=>x[19]>x[23]).length+' / '+a.length+'</td></tr>'
 }).join('')+'</table><p>All worlds reached peak cell generation 1,000. The table shows 150 worlds with bonding. Their 150 no-bond controls had zero cycles. In separate paired tests, intact groups produced more descendant cell-ticks in 39 of 150 comparisons. No lineage reached 20 cycles.</p><button id="sample">Compare seed 8101</button> <button id="ten">View ten cycles</button><p><a href="estuary.csv">Raw CSV</a> · <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA">Methods</a></p>')
 $('ten').onclick=()=>story()
 $('sample').onclick=()=>testGroup({seed:8101,mask:128,tick:1013,body:2827})
}
if(params.has('chain'))story()

const conditions=['Full mosaic','No pool exchange','Reset polarity','Even inputs','No bonds','No paired pathway']
$('analyze').onclick=()=>{
 const a=get(),s=a.subarray(census,census+19)
 const score=n=>(n/1e6).toFixed(5)
 const values=['Between groups','Within groups','Transmission','Net change']
 modal('<small>Adhesion · seed '+(a[15]>>>0)+'</small><h2>Selection across levels</h2><p>'+s[6]+' completed windows of 100 ticks. The first reading appears at tick 200. Values measure change in the mean inherited adhesion trait per window.</p>'+
 '<table><tr><th>Contribution</th><th>Latest</th><th>Average</th></tr>'+values.map((name,i)=>'<tr><td>'+name+'</td><td>'+score(s[15+i])+'</td><td>'+score(s[11+i])+'</td></tr>').join('')+'</table>'+
 '<p>Between groups measures which starting groups left more living descendants per cell. Within groups measures differences between cells in each starting group. Transmission captures changes between parent and descendant traits. Single cells count as groups of one.</p>'+
 '<h3>Confirmed regrowth by depth</h3>'+lines({'First cycle':s[7],'Second':s[8],'Third':s[9],'Fourth or later':s[10]})+
 '<p>Shape matches count fragments with the parent’s size, bond count, bounding dimensions and number of tips at confirmation. These properties can recur by chance.</p>')
}
$('mosaic').onclick=async()=>{
 const rows=(await(await fetch('./mosaic.csv')).text()).trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
 const panels=conditions.map((_,i)=>rows.filter(r=>r[0]===i))
 modal('<small>7.0 · 50 matched seeds</small><h2>Mosaic experiments</h2><table><tr><th>Condition</th><th>Cycles</th><th>Depth</th><th>Intact wins</th></tr>'+
 panels.map((a,i)=>'<tr><td>'+conditions[i]+'</td><td>'+a.reduce((n,r)=>n+r[8],0)+'</td><td>'+Math.max(...a.map(r=>r[9]))+'</td><td>'+(i===4?'—':a.filter(r=>r[26]>r[30]).length+' / '+a.filter(r=>r[23]).length)+'</td></tr>').join('')+
 '</table><p>Cycles count successful split and regrowth events. Depth follows successive events in one branch. An intact win means more descendant cell-ticks over 600 ticks than the paired copy with bonding disabled for the sampled lineage.</p>'+
 '<h3>Reconstruct a world</h3><select id="panel" aria-label="Treatment">'+conditions.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select> <select aria-label="Seed" id="sampleSeed">'+panels[0].map((r,i)=>'<option value="'+i+'">'+r[1]+'</option>').join('')+'</select> <button class="primary" id="peak">Run to record</button>'+
 '<p id="runSummary"></p><p>Starting a run replaces the active world and its checkpoint. Runs without cycles advance to the final tick.</p><a href="mosaic.csv">Raw CSV</a> · <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA">Methods</a>')
 const current=()=>panels[+$('panel').value][+$('sampleSeed').value]
 const summary=()=>{
 const r=current()
 $('runSummary').textContent='Depth '+r[9]+' · tick '+(r[10]||r[3])+' · '+r[12].toLocaleString('en-US')+' units exchanged over the complete run.'
 }
 $('sampleSeed').value=panels[0].reduce((best,r,i,a)=>r[9]>a[best][9]?i:best,0)
 $('panel').onchange=$('sampleSeed').onchange=summary;summary()
 $('peak').onclick=()=>{
 const r=current();$('modal').close();start(r[1],r[2]);seek(r[10]||r[3])
 }
}

const reefNames=['Standard','No drain','No support','Shared trait','No bonds','Frequent']
const csvRows=async file=>(await(await fetch('./'+file+'.csv')).text()).trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
const readRuns=()=>Promise.all([csvRows('shoal'),csvRows('confirm')])
const best=(a,b)=>a[11]>=b[11]?a:b
async function topRecord(){
 const [first,second]=await readRuns()
 const main=first.filter(r=>r[0]===0||r[0]===5).reduce(best)
 return story(second.reduce(best)[11]>main[11]?'validation':main[0]===5?'rapid':'family')
}
$('record8').onclick=topRecord
$('shoal').onclick=async()=>{
 const runs=await readRuns()
 const variants=(await (await fetch('./lifespan.csv')).text()).trim().split('\n').slice(1).map(s=>s.split(','))
 const sensitivity=['varied','uncapped'].map(rule=>{
 const a=variants.filter(r=>r[0]===rule).map(r=>r.slice(1).map(Number))
 return '<tr><td>'+rule+'</td><td>'+a.reduce(best)[11]+'</td><td>'+a.filter(r=>r[13]).length+' / '+a.length+'</td><td>'+a.filter(r=>r[5]>=5000).length+' / '+a.length+'</td></tr>'
 }).join('')
 const wins=(a,j)=>a.filter(r=>r[j+3]>r[j+7]).length+' / '+a.filter(r=>r[j]).length
 const table=(rows,keys)=>'<table><tr><th>Condition</th><th>Depth</th><th>≥20</th><th>Late wins</th></tr>'+keys.map(k=>{
 const a=rows.filter(r=>r[0]===k)
 return '<tr><td>'+reefNames[k]+'</td><td>'+a.reduce(best)[11]+'</td><td>'+a.filter(r=>r[13]).length+' / '+a.length+'</td><td>'+(k===4?'—':wins(a,35))+'</td></tr>'
 }).join('')+'</table>'
 modal('<small>8.0 · 208 worlds</small><h2>Life on the reef</h2><h3>5,000 generations · 24 seeds</h3>'+table(runs[0],[0,1,2,3,4,5])+
 '<h3>10,000 generations · 32 fresh seeds</h3>'+table(runs[1],[0,5])+
 '<p>Depth is the longest chain of splits where at least two fragments regrew. ≥20 counts worlds reaching the persistence threshold. A late win means intact descendants accumulated more cell-ticks over 600 ticks than their detached copies.</p><div class="records"><button id="firstReef">Standard replay</button><button id="fastReef">Frequent replay</button><button id="confirmReef">Confirmation replay</button></div>'+
 '<details><summary>How much does lifespan matter?</summary><p>All 19 splits in the initial record coincided with a cell disappearing at the age limit. We repeated the initial standard and frequent conditions with varied age limits (32–98) or no age limit. These are separate native experiments.</p><table><tr><th>Limit</th><th>Depth</th><th>≥20</th><th>Gen 5,000</th></tr>'+sensitivity+'</table><p><a href="lifespan.csv">Lifespan data</a> · <a href="losses.csv">Cell loss audit</a></p></details><h3>Inspect a run</h3><div class="records"><select id="suite" aria-label="Campaign"><option>Initial</option><option>Confirmation</option></select><select id="treatment" aria-label="Condition"></select><select id="trial" aria-label="Seed"></select></div><p id="facts"></p><div class="records"><select aria-label="Time of assay" id="moment"><option value="24">Early</option><option value="35">Late</option><option value="46">Record</option></select><button id="assay">Compare adhesion</button><button id="rebuild">Run to record</button></div><p id="outcome"></p><p>Run to record replaces the active world and checkpoint. If no cycle occurred, it advances to the end. Late records can take time to reconstruct.</p><a href="shoal.csv">Initial CSV</a> · <a href="confirm.csv">Confirmation CSV</a> · <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA">Methods</a>')
 const subset=()=>runs[$('suite').selectedIndex].filter(r=>r[0]===+$('treatment').value)
 const chosen=()=>subset()[$('trial').selectedIndex]
 const refresh=()=>{
 const r=chosen(),j=+$('moment').value
 $('facts').textContent=r[5].toLocaleString('en-US')+' generations · depth '+r[11]+' · '+r[10].toLocaleString('en-US')+' cycles · '+(r[13]?'first 20 at tick '+r[13]:'below threshold')
 $('assay').disabled=!r[j]
 $('outcome').textContent=r[j]?'Group '+r[j+1]+' · '+r[j+2]+' cells at tick '+r[j]+' · intact '+r[j+3]+' vs detached '+r[j+7]+' descendant cell-ticks':'No eligible sample'
 }
 const update=()=>{
 const a=subset()
 $('trial').innerHTML=a.map(r=>'<option>'+r[1]+'</option>').join('')
 $('trial').selectedIndex=a.indexOf(a.reduce(best));refresh()
 }
 const reset=()=>{
 $('treatment').innerHTML=($('suite').selectedIndex?[0,5]:[0,1,2,3,4,5]).map(k=>'<option value="'+k+'">'+reefNames[k]+'</option>').join('')
 update()
 }
 $('suite').onchange=reset;$('treatment').onchange=update;$('trial').onchange=$('moment').onchange=refresh
 $('rebuild').onclick=()=>{const r=chosen();$('modal').close();start(r[1],r[2]);seek(r[12]||r[4])}
 $('assay').onclick=()=>{const r=chosen(),j=+$('moment').value;testGroup({seed:r[1],mask:r[2],body:r[j+1],tick:r[j]})}
 $('firstReef').onclick=()=>story('family')
 $('fastReef').onclick=()=>story('rapid')
 $('confirmReef').onclick=()=>story('validation')
 reset()
}
if(params.has('record8'))topRecord()

$('pulse9').onclick=async()=>{
 const rows=await csvRows('pulse')
 const panels=Array.from({length:12},(_,i)=>rows.filter(r=>r[0]===i))
 const table=panels.map((runs,k)=>{
  const depths=runs.map(r=>r[12]).sort((a,b)=>a-b)
  return '<tr><td>'+pulseName(k)+'</td><td>'+runs.reduce((sum,r)=>sum+r[11],0).toLocaleString('en-US')+'</td><td>'+(depths[5]+depths[6])/2+'</td><td>'+depths[11]+'</td></tr>'
 }).join('')
 panel(`<small>9.0 · Pulse</small><h2>Can a group split without losing cells?</h2>
 <p>Every parent cell survived the split in 96,004 of 731,978 regrowth cycles. The longest loss-free chain reached 8 of 20. Both bond rules reached 8. With age limits removed, the best reached 7.</p>
 <div class="records"><button id="baseStory">Shoal · 8</button><button id="newStory">Pulse · 8</button><button id="freeStory">Uncapped · 7</button></div>
 <h3>Inspect a world</h3><div class="records"><select id="panel9" aria-label="Experiment">${panels.map((_,k)=>'<option value="'+k+'">'+pulseName(k)+'</option>').join('')}</select>
 <select id="seed9" aria-label="World seed"></select></div>
 <p id="facts9"></p><div class="records"><button id="jump9">Run to record</button><button id="compare9">Compare adhesion</button></div>
 <p>Run to record replaces the active world and checkpoint. The comparison follows the first qualifying fragment at the record for 600 ticks.</p>
 <h3>12 seeds per condition · 180,000 ticks each</h3>
 <p>Pulse allows an inherited response to energy. Shoal keeps the original bonds. The interval gives ticks between drainage events. All columns count only loss-free cycles. Median and best refer to chain depth.</p>
 <table><tr><th>Condition</th><th>Cycles</th><th>Median</th><th>Best</th></tr>${table}</table>
 <p><a href="pulse.csv">Raw data</a> · <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA#readme">Methods</a></p>`)
 const group=() => panels[+$('panel9').value]
 const chosen=() => group()[$('seed9').selectedIndex]
 function refresh(){
  const r=chosen()
  $('facts9').textContent='Depth '+r[9]+' overall · '+r[12]+' loss-free · '+r[11]+' loss-free cycles. '+(r[14]?'At tick '+r[14]+', group '+r[15]+' scored '+r[17]+' cell-ticks intact and '+r[21]+' detached.':'No qualifying fragment.')
  $('compare9').disabled=!r[14]
 }
 function reset(){
  const a=group()
  $('seed9').innerHTML=a.map(r=>'<option>'+r[1]+'</option>').join('')
  $('seed9').selectedIndex=a.indexOf(a.reduce((x,y)=>x[12]>=y[12]?x:y))
  refresh()
 }
 $('panel9').value='8'
 $('panel9').onchange=reset
 $('seed9').onchange=refresh
 reset()
 $('jump9').onclick=()=>{const r=chosen();$('modal').close();start(r[1],r[2]);seek(r[14]||r[3])}
 $('compare9').onclick=()=>{const r=chosen();testGroup({seed:r[1],mask:r[2],tick:r[14],body:r[15]})}
 $('baseStory').onclick=()=>story('pulse')
 $('newStory').onclick=()=>story('response')
 $('freeStory').onclick=()=>story('free')
}
if(params.has('record9'))story(params.get('record9')==='free'?'free':params.get('record9')==='response'?'response':'pulse')

$('record10').onclick=()=>story('loom')
$('loom').onclick=async()=>{
 const rows=await csvRows('loom')
 const sets=Array.from({length:8},(_,k)=>rows.filter(r=>r[0]===k))
 const table=sets.map((a,k)=>{
  const max=j=>Math.max(...a.map(r=>r[j]))
  const total=j=>a.reduce((s,r)=>s+r[j],0)
  return '<tr><td>'+loomName(k)+'</td><td>'+max(10)+'</td><td>'+max(14)+'</td><td>'+(total(12)?(100*total(13)/total(12)).toFixed(1)+'%':'—')+'</td></tr>'
 }).join('')
 panel(`<small>10.0 · Loom</small><h2>Does a division of labor return?</h2>
 <p>The longest loss-free chain reached 15 splits in a Pulse control. The longest chain where the activity pattern returned reached six transitions in both Pulse and Loom. The target remains 20.</p>
 <div class="records"><button id="pattern10">6 repeats · Loom</button><button id="long10">15 splits · Pulse</button></div>
 <p>Watch Parent activity and Child activity in the Loom replay. Within a 16-tick window one cell exported resources on at least two ticks without dividing. Another divided without exporting. This can happen through chance or local conditions.</p>
 <h3>Inspect a world</h3><div class="records"><select id="arm10" aria-label="Loom condition">${sets.map((_,k)=>'<option value="'+k+'">'+loomName(k)+'</option>').join('')}</select><select id="seed10" aria-label="Loom seed"></select></div>
 <p id="facts10"></p><div class="records"><button id="jump10">Run to repeat</button><button id="silence10">Test responses</button></div>
 <p>Running replaces the current world and checkpoint. The test replays the first newly observed pattern from tick 120,000 and silences the new responses in that group and its descendants for 600 ticks.</p>
 <h3>128 worlds · 240,000 ticks each</h3>
 <table><tr><th>Rule · interval</th><th>Split</th><th>Repeat</th><th>Return</th></tr>${table}</table>
 <p>Split and Repeat show maximum chain lengths. Return is the share of qualifying fragments from patterned parents that showed the pattern again after a loss-free split. No exchange makes this definition impossible.</p>
 <a href="loom.csv">World data</a> · <a href="https://github.com/SaridakisStamatisChristos/PRIMORDIA#readme">Methods</a>`)
 const group=()=>sets[+$('arm10').value]
 const chosen=()=>group()[$('seed10').selectedIndex]
 function refresh(){
  const r=chosen()
  $('facts10').textContent=r[10]+' loss-free · '+r[14]+' repeats in a row · '+r[13]+' of '+r[12]+' fragments repeated. '+(r[19]?'Sample at tick '+r[19]+' scored '+r[22]+' cell-ticks normally and '+r[25]+' with responses off.':'No eligible late sample.')
  $('silence10').disabled=!r[19]
  $('jump10').textContent=r[15]?'Run to repeat':r[18]?'Run to split':'Run to end'
 }
 function reset(){
  const a=group()
  $('seed10').innerHTML=a.map(r=>'<option>'+r[1]+'</option>').join('')
  $('seed10').selectedIndex=a.indexOf(a.reduce((x,y)=>x[14]>=y[14]?x:y))
  refresh()
 }
 $('arm10').value='5'
 $('arm10').onchange=reset
 $('seed10').onchange=refresh
 reset()
 $('jump10').onclick=()=>{const r=chosen();$('modal').close();start(r[1],r[2]);seek(r[15]||r[18]||r[3])}
 $('silence10').onclick=()=>{const r=chosen();testGroup({seed:r[1],mask:r[2],tick:r[19],body:r[20],silence:true})}
 $('pattern10').onclick=()=>story('loom')
 $('long10').onclick=()=>story('long10')
}
if(params.has('record10'))story(params.get('record10')==='long'?'long10':'loom')
addEventListener('story',e=>story(e.detail))
if(params.has('chain14'))story('chain14')
if(params.has('chain15'))story('chain15')
if(params.has('chain17'))story('chain17')
addEventListener('creature',({detail:{c,seed,view}})=>{
 $('modal').close()
 field=view;$('field').selectedIndex=view+1
 start(seed,c.mask,false,c)
 $('detail').textContent=c.about
 rate=8;document.querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('on',b.dataset.rate==='8'))
 scrollTo({top:0})
})
