import {equip,initBodies,bud,contacts,censusBodies,validLoci} from './multicell.mjs'
import {initialize,found,inherit,express,deposit,diffuse,validNet} from './evolution.mjs'
import {detect} from './observe.mjs'
export const names=['Aurora','Vespa','Helix','Ember']
export const colors=['#68eac6','#a998ff','#ffbf65','#ff8186']
export const W=1200,H=840,cap=3000
const clamp=(n,l,h)=>Math.max(l,Math.min(n,h))
function random(s){
 s.r=(Math.imul(s.r,1664525)+1013904223)>>>0
 return s.r/4294967296
}
function point(s,x,y,r){
 return {x:clamp(x+(random(s)-.5)*r,5,W-5),y:clamp(y+(random(s)-.5)*r,5,H-5)}
}
export function event(s,msg){s.log.unshift([Math.floor(s.t/20),msg]);s.log.length=Math.min(12,s.log.length)}
function feed(s,x,y,r,n){
 for(let i=0;i<n&&s.food.length<2200;i++)s.food.push(point(s,x,y,r))
}
function born(s,p,k,g,gen=0,net,dev){
 if(s.cells.length>=cap)return
 s.cells.push({...p,k,g:g.length===11?g.concat(Array(9).fill(0)):g,id:++s.uid,gen,age:0,e:45+random(s)*25,a:random(s)*6.28,m:0})
 if(s.evo){found(s,s.cells.at(-1),net);equip(s.cells.at(-1),dev)}
}
function founder(s,k){
 // Radius, mobility, thermal optimum, hunting, sense and six recurrent steering weights
 return [[9,1,23,.02,52],[12,.83,15,.12,65],[8,1.35,31,.06,47],[15,1.25,24,.94,78]][k].concat([1.5,.4,.3,.2,1,-.3].map(v=>v+random(s)*.5-.25),Array.from({length:9},()=>random(s)*1.6-.8))
}
export function create(seed=42,daily=false,neutral=false){
 const s={v:2,r:seed,seed,daily,uid:0,t:0,env:[23,80,10,75],food:[],cells:[],log:[],history:[],wall:false,charges:8,result:'',births:0,kills:0}
 for(let i=0;i<38;i++){
  const x=60+random(s)*1080,y=50+random(s)*740
  feed(s,x,y,145,24)
  for(let j=0;j<(i%4===3?2:5);j++)born(s,point(s,x,y,170),i%4,founder(s,i%4))
 }
 if(neutral)for(const c of s.cells)c.g.fill(0,11)
 s.neutral=neutral
 event(s,daily?'Trial started':'Four lineages seeded')
 return initBodies(initialize(s))
}
export function apply(s,tool,x,y,gene){
 if(s.daily&&(!s.charges||s.result))return false
 if(s.daily)s.charges--
 if(tool==='Bloom')feed(s,x,y,180,160)
 if(tool==='Seed'){
  let k=gene?.k??Math.floor(random(s)*4)
  for(let i=0;i<8;i++)born(s,point(s,x,y,85),k,gene?.g??(s.neutral?founder(s,k).fill(0,11):founder(s,k)),0,gene?.net,gene?.dev)
 }
 if(tool==='Impact'){
  const outside=c=>(c.x-x)**2+(c.y-y)**2>125**2
  s.cells=s.cells.filter(outside);s.food=s.food.filter(outside)
 }
 if(tool==='Divide'){
  s.wall=!s.wall
  for(const c of s.cells)if(s.wall&&Math.abs(c.x-600)<5)c.x=c.x<600?595:605
 }
 settle(s)
 if(tool==='Impact'||tool==='Divide')censusBodies(s,true)
 event(s,tool==='Divide'?(s.wall?'Rift formed':'Rift closed'):tool+' at '+Math.round(x)+', '+Math.round(y))
 return true
}
export function census(s){let n=[0,0,0,0];for(const c of s.cells)n[c.k]++;return n}
const url=new URL('./core.wasm',import.meta.url)
const bytes=url.protocol==='file:'?await (await import('node:fs/promises')).readFile(url):await (await fetch(url)).arrayBuffer()
const {instance:{exports:core}}=await WebAssembly.instantiate(bytes,{})
const stride=36,base=16+stride*cap
const keys=['x','y','e','a','m','age','id','k','gen','parent','bondAge','pulseA','pulseB','received','sent','response']
export const bounds=[[5,19],[.55,2],[0,45],[0,1],[30,95],...Array(15).fill([-3,3])]
export function upgrade(s){
 for(const c of s.cells)if(c.g.length===11)c.g=c.g.concat(Array(9).fill(0))
 return initBodies(initialize(s))
}
function settle(s){
 const ids=new Map()
 for(const c of s.cells){
  const p=ids.get(c.parent)
  if(!p||s.wall&&(p.x<600)!==(c.x<600)){c.parent=0;c.bondAge=0}
  ids.set(c.id,c)
 }
}
export function observations(s){
 const groups=new Map(),roots=new Map()
 let links=0,largest=0,oldest=0,tx=0,rx=0,transfer=0
 for(const c of s.cells){
  const root=roots.get(c.parent)??c.id
  roots.set(c.id,root)
  const size=(groups.get(root)??0)+1
  groups.set(root,size)
  largest=Math.max(largest,size)
  if(c.parent){links++;oldest=Math.max(oldest,c.bondAge)}
  if(c.pulseA+c.pulseB>.05)tx++
  if(Math.abs(c.received)>.01||Math.abs(c.response)>.01)rx++
  transfer+=c.sent||0
 }
 return {links,largest,oldest,tx,rx,transfer}
}
function advance(s){
 if(s.v!==4)upgrade(s)
 contacts(s)
 if(s.t%4===0)diffuse(s)
 const aux=base+4400
 const memory=()=>new Float64Array(core.memory.buffer,core.buffer(),aux+12*cap)
 let data=memory()
 data.set([s.cells.length,s.food.length,s.r,+s.wall,...s.env,s.uid,s.births,s.kills,s.knockout??0])
 let q=16,u=aux
 for(const c of s.cells){
  express(s,c,data,u);u+=12
  for(const key of keys)data[q++]=c[key]??0
  data.set(c.g,q);q+=20
 }
 q=base
 for(const p of s.food){data[q++]=p.x;data[q++]=p.y}
 core.tick()
 data=memory()
 s.r=data[2];s.uid=data[8];s.births=data[9];s.kills=data[10]
 let n=0
 const parents=s.cells.slice()
 for(let i=0;i<data[0];i++){
  q=16+stride*i
  u=aux+12*i
  if(data[q+2]<=0){deposit(s,parents[i],2);continue}
  const c=parents[i]??{g:Array.from(data.subarray(q+16,q+36))}
  for(const key of keys)c[key]=data[q++]
  if(i>=parents.length){const p=parents[data[u+8]];inherit(s,c,p);bud(s,c,p)}
  else {
   c.turn=data[u+9];c.stim=data[u+10]
   deposit(s,c,.002+.12*data[u+11])
  }
  s.cells[n++]=c
 }
 s.cells.length=n
 n=0
 for(let i=0;i<data[1];i++){
  q=base+i*2
  if(data[q]>=0)s.food[n++]={x:data[q],y:data[q+1]}
 }
 s.food.length=n
 settle(s)
 censusBodies(s)
}
export function step(s){
 if(!s.cells.length&&s.daily&&!s.result)s.result='Trial lost'
 if(!s.cells.length||s.result)return
 s.t++
 if(s.daily){
  if(s.t===600){s.env[0]=6;s.env[3]=30;event(s,'Glaciation')}
  if(s.t===1200){s.env[0]=35;s.env[3]=60;event(s,'Heat wave')}
  if(s.t===1800){s.env[0]=22;s.env[3]=75;event(s,'Thaw')}
 }
 advance(s)
 if(s.t%20===0){
  for(const [,msg] of detect(s))event(s,msg)
  let n=census(s),prev=s.history.at(-1)
  n.forEach((v,k)=>{if(!v&&prev?.[k])event(s,names[k]+' extinct')})
  s.history.push(n);if(s.history.length>120)s.history.shift()
 }
 if(s.daily&&(!s.cells.length||s.t>=2400))s.result=census(s).filter(Boolean).length>=3?'Trial won':'Trial lost'
}
export function validGene(c){
 return c&&(c.dev===undefined||validLoci(c.dev))&&(c.net===undefined||validNet(c.net))&&Number.isInteger(c.k)&&names[c.k]&&Array.isArray(c.g)&&[11,bounds.length].includes(c.g.length)&&c.g.every((v,i)=>Number.isFinite(v)&&v>=bounds[i][0]&&v<=bounds[i][1])
}
