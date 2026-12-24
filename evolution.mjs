import {regulate} from './multicell.mjs'
// Inputs 0..11 are sensors. Higher addresses read last tick's neural state.
// A gene encodes two incoming synapses, a bias and a weighted output.
// The genome is a variable-length list. Only actual nodes consume state.
export const cols=24, rows=18, area=cols*rows
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const coord=c=>Math.min(cols-1,Math.floor(c.x/50))+cols*Math.min(rows-1,Math.floor(c.y*rows/840))
function rand(s){
 s.evo.r=(Math.imul(s.evo.r,22695477)+1)>>>0
 return s.evo.r/4294967296
}
const pick=(s,n)=>Math.floor(rand(s)*n)
const weight=s=>rand(s)*2-1
function node(s,n){
 return [pick(s,n+12),pick(s,n+12),weight(s),weight(s),weight(s)*.3,pick(s,9),weight(s)]
}
export function validNet(net){
 return Array.isArray(net)&&net.every(a=>Array.isArray(a)&&a.length===7&&
 a.every((v,i)=>i<2||i===5?Number.isInteger(v)&&v>=0&&v<(i===5?9:net.length+12):Number.isFinite(v)&&Math.abs(v)<=4))
}
export function edit(s,net,op){
 const i=pick(s,net.length)
 if(op===0)net.push(node(s,net.length+1))
 else if(op===1&&net.length){
  const copy=net[i].slice()
  net.push(copy)
  for(let k=0;k<2;k++)if(copy[k]===12+i)copy[k]=11+net.length
 }else if(op===2&&net.length){
  net.splice(i,1)
  for(const a of net)for(let k=0;k<2;k++){
   if(a[k]===12+i)a[k]=pick(s,12+net.length)
   else if(a[k]>12+i)a[k]--
  }
 }else if(op===3&&net.length){
  const k=[0,1,5][pick(s,3)]
  net[i][k]=pick(s,k===5?9:12+net.length)
 }else return false
 s.evo.changes[op]++
 return true
}
function remember(s,c){
 const v=s.evo
 v.tree[c.id%8192]=[c.id,c.sire,c.root,s.t,c.net.length,c.gen]
}
export function initialize(s){
 if(s.v>=3&&s.evo)return s
 s.v=3
 s.evo={r:(s.seed^0xb51da)>>>0,tree:[null],changes:[0,0,0,0],findings:[],
  nutrient:Array.from({length:area},(_,i)=>1+.6*Math.sin(i*.27+s.seed)),
  waste:Array(area).fill(0),recycled:0}
 for(const c of s.cells)found(s,c)
 return s
}
export function found(s,c,net){
 c.root=c.id;c.sire=0
 c.net=net?net.map(a=>a.slice()):s.neutral?[]:[node(s,2),node(s,2)]
 c.state=c.net.map(()=>0)
 c.expression=0;c.uptake=0;c.turn=0;c.stim=0
 remember(s,c)
}
export function inherit(s,c,p){
 c.root=p.root;c.sire=p.id
 c.net=p.net.map(a=>a.slice())
 const stream=(rand(s)*4294967296)>>>0
 s.evo.r=(Math.imul(stream^0x9e3779b9,0x85ebca6b))>>>0
 if(!(s.knockout&8)&&rand(s)<.35+s.env[2]*.004)edit(s,c.net,pick(s,4))
 if(c.net.length&&rand(s)<.6){
  const a=c.net[pick(s,c.net.length)],j=[2,3,4,6][pick(s,4)]
  a[j]=clamp(a[j]+weight(s)*.5,-4,4)
 }
 s.evo.r=stream
 c.state=c.net.map(()=>0)
 c.expression=0;c.uptake=0;c.turn=0;c.stim=0
 remember(s,c)
}
export function lineage(s,c){
 const out=[]
 for(let id=c.id;id&&out.length<8192;){
  const row=s.evo.tree[id%8192]
  if(!row||row[0]!==id)break
  out.push(row);id=row[1]
 }
 return out
}
export function diffuse(s){
 if(s.knockout&16)return
 const {nutrient:n,waste:w}=s.evo
 const dn=n.slice(),dw=w.slice()
 for(let i=0;i<area;i++){
  const x=i%cols
  for(const j of [i+1,i+cols]){
   if(j>=area||j===i+1&&(x===cols-1||s.wall&&x===cols/2-1))continue
   const a=(n[i]-n[j])*.095,b=(w[i]-w[j])*.075
   dn[i]-=a;dn[j]+=a;dw[i]-=b;dw[j]+=b
  }
  const flux=w[i]*.026
  dw[i]-=flux;dn[i]+=flux*.76
  s.evo.recycled+=flux*.76
 }
 s.evo.nutrient=dn;s.evo.waste=dw
}
export function deposit(s,c,amount){
 if(!(s.knockout&16))s.evo.waste[coord(c)]+=amount
}
const input=new Float64Array(12),act=new Float64Array(9)
export function express(s,c,data,u){
 const i=coord(c),v=s.evo,chem=!(s.knockout&16)
 const local=chem?v.nutrient[i]:0,waste=chem?v.waste[i]:0
 const dx=i%cols
 const right=dx===cols-1||s.wall&&dx===11?i:i+1,left=!dx||s.wall&&dx===12?i:i-1
 input[0]=1;input[1]=c.e/60-1;input[2]=c.m;input[3]=c.turn;input[4]=c.stim
 input[5]=s.knockout&1?0:c.received||0;input[6]=c.parent?1:0
 input[7]=Math.tanh(local);input[8]=Math.tanh(waste)
 input[9]=chem?Math.tanh(v.nutrient[right]-v.nutrient[left]):0
 input[10]=Math.min(1,c.age/1000);input[11]=(s.env[0]-23)/23
 act.fill(0)
 const prev=c.state,next=new Array(c.net.length)
 for(let j=0;j<c.net.length;j++){
  const a=c.net[j],l=a[0],r=a[1]
  const z=Math.tanh((l<12?input[l]:prev[l-12])*a[2]+(r<12?input[r]:prev[r-12])*a[3]+a[4])
  next[j]=z;act[a[5]]+=z*a[6]
 }
 regulate(s,c,act)
 c.state=next
 for(let j=0;j<7;j++)data[u+j]=Math.tanh(act[j])
 // Continuous resource allocation. No cell classes, assigned roles or colony reward.
 c.expression=s.knockout&32?0:.96*c.expression+.04*Math.tanh(act[7])
 const extraction=.5+.5*c.expression
 const uptake=chem?Math.min(local,.006+.055*extraction**2):0
 c.uptake=uptake
 if(chem){
  v.nutrient[i]-=uptake
  const detox=Math.min(waste,.024*Math.max(0,Math.tanh(act[8])))
  v.waste[i]-=detox
  v.nutrient[i]+=detox*.7;v.recycled+=detox*.7
  data[u+7]=.025*waste/(1+waste)+detox*.6-uptake*.86
 }else data[u+7]=0
 data[u+2]=Math.tanh(act[2]+c.expression*.85)
 data[u+7]+=.001*c.net.length+.008*extraction**2
}
export function validEvolution(s){
 if(s.v<3)return true
 const v=s.evo,finite=Number.isFinite
 const bounded=(a,n,f)=>Array.isArray(a)&&a.length<=n&&a.every(f)
 const count=x=>Number.isSafeInteger(x)&&x>=0
 return !!v&&count(v.r)&&finite(v.recycled)&&bounded(v.tree,8192,r=>r===null||bounded(r,6,count)&&r.length===6&&r[1]<r[0])&&
 bounded(v.changes,4,count)&&v.changes.length===4&&bounded(v.findings,32,a=>Array.isArray(a)&&count(a[0])&&typeof a[1]==='string'&&a[1].length<140)&&
 [v.nutrient,v.waste].every(a=>bounded(a,area,x=>finite(x)&&x>=0&&x<1e8)&&a.length===area)&&
 s.cells.every(c=>validNet(c.net)&&bounded(c.state,c.net.length,finite)&&c.state.length===c.net.length&&count(c.sire)&&count(c.root)&&[c.expression,c.uptake,c.turn,c.stim].every(x=>finite(x)&&Math.abs(x)<=2))
}
