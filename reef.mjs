const $=id=>document.getElementById(id)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
const {instance:{exports:core}}=await WebAssembly.instantiate(await (await fetch('./world.wasm')).arrayBuffer())
const canvas=$('ocean'), gl=canvas.getContext('webgl2',{alpha:false})
const get=()=>new Int32Array(core.memory.buffer,core.view(),32+384*24)
let selected=-1,field=-1,tool=0,playing=true,rate=1,history=[],watch=false,saved,edited=false
function renderer(){
 if(!gl){
 const ctx=canvas.getContext('2d')
 return a=>{
 for(let i=0;i<384;i++){
 const p=32+i*24,x=i%24*60+30,y=Math.floor(i/24)*60+30
 ctx.fillStyle='hsl(180 60% '+(5+a[p+(field<0?1:field)]/10)+'%)';ctx.fillRect(x-30,y-30,60,60)
 if(a[p+7]){
 ctx.strokeStyle='#ffbf62';ctx.lineWidth=4
 for(let d=0;d<4;d++)if(a[p+12]&(1<<d)){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+[30,0,-30,0][d],y+[0,30,0,-30][d]);ctx.stroke()}
 ctx.fillStyle=a[p+12]?'#caabff':'#73f5ce';ctx.beginPath();ctx.ellipse(x,y,a[p+14]*.42,a[p+15]*.42,0,0,7);ctx.fill()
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
 int at(ivec2 q,int k){return texelFetch(data,ivec2(clamp(q.x,0,23)*6+k/4,clamp(q.y,0,15)),0)[k%4];}
 float value(ivec2 q){return field<0?float(at(q,1)+at(q,0)/3)/310.:float(at(q,field))/255.;}
 float rand(vec2 v){return fract(sin(dot(v,vec2(82.31,17.13)))*4131.7);}
 void main(){
 ivec2 q=ivec2(uv),s=ivec2(floor(uv-.5)); vec2 f=smoothstep(vec2(0),vec2(1),fract(uv-.5));
 float v=mix(mix(value(s),value(s+ivec2(1,0)),f.x),mix(value(s+ivec2(0,1)),value(s+ivec2(1,1)),f.x),f.y);
 vec3 tint=field==3||field==4?vec3(.6,.21,.08):field==6?vec3(.32,.23,.7):field<0?vec3(.015,.17,.18):vec3(.02,.42,.48);
 vec3 col=vec3(.012,.056,.075)+tint*v;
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
 if(focus==at(q,16))ink=vec3(1.,.77,.3);
 float e=float(at(q,10))/150.;
 col+=ink*.14*exp(-r*r);
 float nucleus=length(z-.23*vec2(cos(seed),sin(seed)));
 vec3 cell=ink*(.19+e*.29+.43*exp(-32.*(r-.85)*(r-.85))+.51*(1.-smoothstep(.22,.38,nucleus)));
 cell+=vec3(.43)*exp(-45.*dot(z+.4,z+.4));
 col=mix(col,cell,1.-smoothstep(.95,1.04,r));
 }
 if(q.x+24*q.y==selected&&abs(length(p)-.45)<.022)col=vec3(1.);
 pixel=vec4(col,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
 return a=>{
 for(const [name,n] of Object.entries({selected,field,focus:watch?(a[0]<2628?6561:a[0]<2693?6604:a[0]<2722?6743:6818):-1}))gl.uniform1i(gl.getUniformLocation(program,name),n)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32I,144,16,0,gl.RGBA_INTEGER,gl.INT,a.subarray(32))
 gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
const draw=renderer()
function lines(o){return Object.entries(o).map(([k,v])=>'<div class="line">'+k+'<b>'+v.toLocaleString('en-US')+'</b></div>').join('')}
function pause(p=true){playing=!p;$('play').textContent=p?'▶':'Ⅱ';$('play').ariaLabel=p?'Play':'Pause'}
function show(){
 const a=get();draw(a)
 if(!a[1])pause()
 $('status').textContent=(!a[1]?'Extinct':playing?'Live':'Paused')+' · '+(gl?'WebGL2':'Canvas')+(edited?' · edited':'')
 $('name').textContent=watch?'Family 30':'Basin '+(a[15]>>>0)
 $('clock').textContent='Tick '+a[0].toLocaleString('en-US')
 $('total').textContent=a[1];$('living').textContent=a[17]+' groups'
 $('gen').textContent='Peak gen '+a[2]
 $('counts').innerHTML=lines({'Births':a[3],'Predation deaths':a[4],'Largest now / record':a[18]+' / '+a[5],'Bond transfers (units)':a[10]})
 $('metrics').innerHTML=lines({'Eligible splits':a[12],'Paired regrowth':a[6],'Regrown singletons':a[8],'Longest cycle chain':a[7],'Metabolic divergence (ticks)':a[9]})
 $('event').textContent=(watch?'Gold follows the branch. ':'')+(a[21]?'Family '+a[22]+' · depth '+a[23]+' at tick '+a[21]+' · groups '+a[24]+' and '+a[25]:'Waiting for two fragments to regrow.')
 if(selected>=0){
 const p=32+selected*24
 $('detail').textContent=(a[p+7]?'Cell '+a[p+7]+' · founder '+a[p+8]+' · gen '+a[p+9]+' · energy '+a[p+10]+' · reserves '+a[p+11]+' · '+a[p+18]+' regulatory links · group '+a[p+16]+' ('+a[p+21]+' cells)':'Empty site')+' · minerals '+a[p+1]+' · oxygen '+a[p+2]+' · signal '+a[p+6]
 }
 const ctx=$('trend').getContext('2d')
 if(history.at(-1)?.[0]!==a[0])history.push([a[0],a[1]])
 if(history.length>145)history.shift()
 ctx.clearRect(0,0,580,110);ctx.beginPath()
 history.forEach(([,y],i)=>ctx.lineTo(i*4,108-y*.27))
 ctx.strokeStyle='#73f5ce';ctx.lineWidth=3;ctx.stroke()
}
function start(seed,mask,replay=false){
 core.init(seed,mask);watch=replay;selected=-1;history=[];edited=false
 $('number').value=seed;$('mask').value=mask;$('load').disabled=true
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
 if(key==='rate'){rate=+b.dataset.rate;watch=false;pause(false)}else tool=+b.dataset.tool
 }
}
canvas.onclick=e=>{
 const r=canvas.getBoundingClientRect()
 selected=Math.floor((e.clientX-r.left)*24/r.width)+24*Math.floor((e.clientY-r.top)*16/r.height)
 if(tool){core.intervene(selected,tool);watch=false;edited=true}else pause()
 show()
}
$('save').onclick=()=>{core.save();saved={history:history.slice(),watch,edited};$('load').disabled=false;$('detail').textContent='Checkpoint saved for this tab until restart or reload.'}
$('load').onclick=()=>{core.restore();history=saved.history.slice();watch=saved.watch;edited=saved.edited;pause();show()}
function modal(html){$('content').innerHTML=html;$('modal').showModal()}
$('info').onclick=()=>modal(`<h2>Field guide</h2>
<p>36 solitary founders begin with identical genes. Each cell gathers resources, consumes carbon and oxygen, and pays for movement, bonds and its regulatory network. Only individual cells divide. Mutation can change what their descendants do.</p>
<p>Mint cells are solitary. Violet cells belong to groups. Gold lines show bonds. Select a location to pause. Feed adds minerals and carbon. Remove kills one cell and resets active lineage tracking. Checkpoints are temporary. Replay starts a fresh world.</p>
<p>Each step updates seven fields. Currents push cells. A grazing attack travels inward from the boundary until it hits a cell. In piercing mode it continues across the entire line.</p>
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
start(params.has('cycles')?6047:(Number(params.get('world'))>>>0)||6047,0,params.has('cycles'))
let last=0
function frame(t){
 if(playing&&!$('modal').open&&t-last>=(watch?125:65)){
 last=t;core.run(watch?1:rate)
 if(watch&&get()[0]>=2726)pause()
 show()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
