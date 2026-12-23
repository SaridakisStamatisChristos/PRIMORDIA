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
function born(s,p,k,g,gen=0){
 if(s.cells.length>=cap)return
 s.cells.push({...p,k,g,id:++s.uid,gen,age:0,e:45+random(s)*25,a:random(s)*6.28,m:0})
}
function founder(s,k){
 // Radius, mobility, thermal optimum, hunting, sense and six recurrent steering weights
 return [[9,1,23,.02,52],[12,.83,15,.12,65],[8,1.35,31,.06,47],[15,1.25,24,.94,78]][k].concat([1.5,.4,.3,.2,1,-.3].map(v=>v+random(s)*.5-.25))
}
export function create(seed=42,daily=false){
 const s={v:1,r:seed,seed,daily,uid:0,t:0,env:[23,80,10,75],food:[],cells:[],log:[],history:[],wall:false,charges:8,result:'',births:0,kills:0}
 for(let i=0;i<38;i++){
  const x=60+random(s)*1080,y=50+random(s)*740
  feed(s,x,y,145,24)
  for(let j=0;j<(i%4===3?2:5);j++)born(s,point(s,x,y,170),i%4,founder(s,i%4))
 }
 event(s,daily?'Trial started':'Four lineages seeded')
 return s
}
export function apply(s,tool,x,y,gene){
 if(s.daily&&(!s.charges||s.result))return false
 if(s.daily)s.charges--
 if(tool==='Bloom')feed(s,x,y,180,160)
 if(tool==='Seed'){
  let k=gene?.k??Math.floor(random(s)*4)
  for(let i=0;i<8;i++)born(s,point(s,x,y,85),k,gene?.g??founder(s,k))
 }
 if(tool==='Impact'){
  const outside=c=>(c.x-x)**2+(c.y-y)**2>125**2
  s.cells=s.cells.filter(outside);s.food=s.food.filter(outside)
 }
 if(tool==='Divide'){
  s.wall=!s.wall
  for(const c of s.cells)if(s.wall&&Math.abs(c.x-600)<5)c.x=c.x<600?595:605
 }
 event(s,tool==='Divide'?(s.wall?'Rift formed':'Rift closed'):tool+' at '+Math.round(x)+', '+Math.round(y))
 return true
}
export function census(s){let n=[0,0,0,0];for(const c of s.cells)n[c.k]++;return n}
const bounds=[[5,19],[.55,2],[0,45],[0,1],[30,95],...Array(6).fill([-3,3])]
function mutate(s,g){
 return g.map((v,i)=>{
  const [l,h]=bounds[i]
  return random(s)<.07+s.env[2]/140?clamp(v+(random(s)-.5)*(h-l)*(.1+s.env[2]/300),l,h):v
 })
}
// Local buckets keep sensing independent of the total area.
function bucket(c){return Math.floor(c.x/100)+14*Math.floor(c.y/100)}
export function step(s){
 if(!s.cells.length&&s.daily&&!s.result)s.result='Trial lost'
 if(!s.cells.length||s.result)return
 s.t++
 if(s.daily){
  if(s.t===600){s.env[0]=6;s.env[3]=30;event(s,'Glaciation')}
  if(s.t===1200){s.env[0]=35;s.env[3]=60;event(s,'Heat wave')}
  if(s.t===1800){s.env[0]=22;s.env[3]=75;event(s,'Thaw')}
 }
 const [temp,oxygen,rad,nutrients]=s.env
 let growth=nutrients/19
 const count=Math.floor(growth)+(random(s)<growth%1?1:0)
 for(let i=0;i<count;i++){
  if(s.food.length<2200)s.food.push({x:random(s)*W,y:random(s)*H})
 }
 const grid=[]
 for(const list of [s.cells,s.food])for(const c of list)(grid[bucket(c)]??=[]).push(c)
 let alive=s.cells.length
 for(let i=0;i<alive;i++){
  const c=s.cells[i]
  if(c.e<=0)continue
  const [size,speed,opt,hunt,sight,a,b,d,f,h,j]=c.g
  const predator=hunt>.53
  let best=sight*sight,target,sign=1
  const key=bucket(c)
  for(const offset of [-15,-14,-13,-1,0,1,13,14,15]){
   const group=grid[key+offset]
   if(!group)continue
   for(const p of group){
    if(p===c||p.dead||p.e<=0||s.wall&&(p.x<600)!==(c.x<600))continue
    let fear=false
    if(p.g){
     if(p.g[3]>.53&&p.g[0]>size*1.03)fear=true
     else if(!predator||size<=p.g[0]*1.03||p.k===c.k)continue
    }else if(predator)continue
    const dist=(p.x-c.x)**2+(p.y-c.y)**2
    if(dist<best){best=dist;target=p;sign=fear?-1:1}
   }
  }
  let bearing=target?Math.atan2(target.y-c.y,target.x-c.x)-c.a:0
  const turn=sign*Math.sin(bearing),hunger=1-c.e/100
  c.m=Math.tanh(a*turn+b*c.m+d*(random(s)-.5))
  c.a+=.27*Math.tanh(f*turn+h*c.m+j*hunger)+(random(s)-.5)*.24
  let v=speed*(.45+oxygen/125)
  let x=c.x+v*Math.cos(c.a),y=c.y+v*Math.sin(c.a)
  if(x<4||x>W-4||s.wall&&(x<600)!==(c.x<600))c.a=Math.PI-c.a
  else c.x=x
  if(y<4||y>H-4)c.a=-c.a
  else c.y=y
  if(target&&sign>0&&best<(size*.8+3)**2){
   if(target.g){c.e+=Math.min(48,target.e*.55+14);target.e=0;s.kills++}
   else{target.dead=true;c.e+=10*(1-hunt*.6)}
  }
  c.e-=.045+.002*size+.035*speed**2+.00065*(temp-opt)**2+(100-oxygen)*.0008+rad*.00065
  if(++c.age>850+size*38)c.e=0
  if(c.e>105&&s.cells.length<cap){
   c.e-=58
   const p=point(s,c.x,c.y,20)
   if(s.wall&&(p.x<600)!==(c.x<600))p.x=c.x
   born(s,p,c.k,mutate(s,c.g),c.gen+1);s.births++
  }
 }
 s.cells=s.cells.filter(c=>c.e>0);s.food=s.food.filter(c=>!c.dead)
 if(s.t%20===0){
  let n=census(s),prev=s.history.at(-1)
  n.forEach((v,k)=>{if(!v&&prev?.[k])event(s,names[k]+' extinct')})
  s.history.push(n);if(s.history.length>120)s.history.shift()
 }
 if(s.daily&&(!s.cells.length||s.t>=2400))s.result=census(s).filter(Boolean).length>=3?'Trial won':'Trial lost'
}
export function validGene(c){
 return c&&Number.isInteger(c.k)&&names[c.k]&&Array.isArray(c.g)&&c.g.length===bounds.length&&c.g.every((v,i)=>Number.isFinite(v)&&v>=bounds[i][0]&&v<=bounds[i][1])
}
