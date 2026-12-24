import {renderer} from './gpu.mjs'
import {colors,W,H} from './engine.mjs'
const canvas=document.querySelector('#sea'),gl=canvas.getContext('webgl2',{alpha:false,antialias:false}),ctx=gl?null:canvas.getContext('2d')
let w,h,scale,ratio,zoom=1,x=600,y=420,drag,flash
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function dot(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function cloud(c,x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(c,x,y,r,g)
}
const bed=surface(W*2,H*2)
bed.scale(2,2);bed.fillStyle='#031017';bed.fillRect(0,0,W,H)
let rnd=21
function noise(){rnd=(rnd*16807)%2147483647;return rnd/2147483647}
for(let i=0;i<70;i++)cloud(bed,noise()*W,noise()*H,noise()*250+35,i%3?'#23768024':'#265fa226')
for(let i=0;i<7400;i++){
 const a=noise()*W,b=noise()*H
 dot(bed,a,b,noise()**5*1.6+.2,'#90d7ea26')
 if(i%60===0)cloud(bed,a,b,noise()*14,'#5edac735')
}
const grain=surface(32,32)
cloud(grain,16,16,16,'#a4ea5280');dot(grain,16,16,3,'#cef684')
function sprite(color,k){
 const c=surface(180,180)
 c.translate(90,90);cloud(c,0,0,87,color+'50')
 c.lineWidth=1.6;c.strokeStyle=color+'bb'
 for(let i=0;i<(k===1?22:5);i++){
  let a=i*6.28/22
  c.beginPath()
  if(k===1){c.moveTo(32*Math.cos(a),30*Math.sin(a));c.lineTo(45*Math.cos(a+.13),42*Math.sin(a+.13))}
  else{let y=(i-2)*7;c.moveTo(-20,y);c.bezierCurveTo(-44,y+15,-60,y-23,-81,y+3)}
  c.stroke()
 }
 c.beginPath()
 for(let i=0;i<100;i++){
  const a=i*Math.PI/50,r=1+.09*Math.sin(a*(k+3))+(k===3?.16*Math.cos(a*9):0)
  c.lineTo(38*Math.cos(a)*r,(k===2?18:30)*Math.sin(a)*r)
 }
 c.closePath()
 let g=c.createRadialGradient(0,0,1,0,0,39)
 g.addColorStop(0,color+'c0');g.addColorStop(.63,color+'55');g.addColorStop(1,color+'d0')
 c.fillStyle=g;c.fill();c.strokeStyle=color;c.lineWidth=2.6;c.stroke()
 c.clip()
 for(let i=0;i<54;i++)dot(c,noise()*80-40,noise()*66-33,noise()*3,i%2?color:'#00152455')
 dot(c,7,0,13,color);dot(c,7,0,10,'#09242ad9');dot(c,10,-3,5,'#fffbd9')
 dot(c,-14,7,5,color);dot(c,-8,-10,4,'#ffffffaa')
 return c.canvas
}
const sprites=colors.map(sprite)
const fleck=surface(180,180)
fleck.drawImage(grain.canvas,0,0,180,180)
let render
function init(){
 render=gl?renderer(gl,bed.canvas,[...sprites,fleck.canvas]):null
 document.querySelector('#backend').textContent=gl?'Rust/WASM · WebGL2':'Rust/WASM · Canvas 2D'
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null})
canvas.addEventListener('webglcontextrestored',init)
init()
function view(){
 scale=Math.max(w/W,h/H)*zoom
 const bound=(v,l)=>Math.max(Math.min(l,v),0)
 const dx=bound(w/scale,W)/2,dy=bound(h/scale,H)/2
 x=Math.max(dx,Math.min(W-dx,x));y=Math.max(dy,Math.min(H-dy,y))
 document.querySelector('#reset').textContent=Math.round(zoom*100)+'%'
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;ratio=Math.min(devicePixelRatio,2)
 canvas.width=w*ratio;canvas.height=h*ratio;view()
}
new ResizeObserver(resize).observe(canvas);resize()
function magnify(f){
 zoom=Math.max(Math.min(w/W,h/H)/Math.max(w/W,h/H),Math.min(5,zoom*f));view()
}
export function controls(tap){
 document.querySelector('#minus').onclick=()=>magnify(.72)
 document.querySelector('#plus').onclick=()=>magnify(1.4)
 document.querySelector('#reset').onclick=()=>{x=600;y=420;zoom=1;view()}
 canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.12:.89)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
 canvas.onpointercancel=()=>drag=null
 canvas.onpointermove=e=>{
  if(!drag)return
  x=drag[2]-(e.clientX-drag[0])/scale;y=drag[3]-(e.clientY-drag[1])/scale;view()
 }
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
   let a=x+(e.offsetX-w/2)/scale,b=y+(e.offsetY-h/2)/scale
   if(a>=0&&a<W&&b>=0&&b<H){flash=[a,b,performance.now()];tap(a,b)}
  }
  drag=null
 }
}
export function draw(s,id){
 if(gl){render?.(s,id,x,y,w,h,scale,flash);return}
 const c=ctx
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h)
 c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-x,-y)
 c.drawImage(bed.canvas,0,0,W,H)
 if(s.env[0]<14||s.env[0]>31){
  c.fillStyle=s.env[0]<14?'#419cff26':'#ff62351c';c.fillRect(0,0,W,H)
 }
 for(const p of s.food)c.drawImage(grain.canvas,p.x-7,p.y-7,14,14)
 if(s.wall){c.fillStyle='#80d6e487';c.fillRect(597,0,6,H)}
 const ids=new Map(s.cells.map(p=>[p.id,p]))
 for(const p of s.cells){
  const b=ids.get(p.parent)
  if(b){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(b.x,b.y);c.strokeStyle=Math.abs(p.flow)>.001?'#ffcf6a':'#68cff1';c.lineWidth=3;c.stroke()}
 }
 for(const p of s.cells){
  c.save();c.translate(p.x,p.y);c.rotate(p.a)
  let r=p.g[0]*2.7
  c.scale(1+.045*Math.sin(s.t*.4+p.id),1)
  c.drawImage(sprites[p.k],-r,-r,r*2,r*2)
  if(p.sent>.01)dot(c,0,0,3,'#ffdb54')
  if(p.pulseA+p.pulseB>.05){c.beginPath();c.arc(0,0,r*.75,0,6.29);c.strokeStyle='#64e8ff66';c.stroke()}
  if(p.id===id){c.strokeStyle='white';c.lineWidth=1.5;c.beginPath();c.arc(0,0,r*.8,0,6.29);c.stroke()}
  c.restore()
 }
 if(flash){
  let t=(performance.now()-flash[2])/550
  if(t>1)flash=null
  else{c.globalAlpha=1-t;c.strokeStyle='#89ffda';c.lineWidth=2;c.beginPath();c.arc(flash[0],flash[1],t*95,0,6.29);c.stroke()}
 }
 c.restore()
 let shade=c.createLinearGradient(0,0,0,h)
 for(const [t,col] of [[0,'#020b12cd'],[.24,'#020b1200'],[.72,'#020b1200'],[1,'#020b12c9']])shade.addColorStop(t,col)
 c.fillStyle=shade;c.fillRect(0,0,w,h)
}
