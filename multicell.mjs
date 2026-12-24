// Development is local. No component statistic is available to the controller.
export const loci=12
export function validLoci(g){
 return Array.isArray(g)&&g.length===loci&&g.every(x=>Number.isFinite(x)&&Math.abs(x)<=3)
}
export function equip(c,traits){
 c.dev=traits?traits.slice():Array(loci).fill(0)
 c.mark=0;c.delta=0;c.degree=0;c.strain=0;c.flow=0;c.body=0
}
export function initBodies(s){
 if(s.v===4)return s
 s.v=4
 s.tissue={rng:(s.seed^0xad1f33)>>>0,serial:0,active:[],pending:[],history:[],
  splits:0,paired:0,depth:0,peak:0,longest:0,transport:0,diverse:0,first:0}
 for(const c of s.cells)equip(c)
 return s
}
function random(t){
 t.rng=(Math.imul(t.rng,1664525)+1013904223)>>>0
 return t.rng/4294967296
}
export function bud(s,c,p){
 equip(c,p.dev)
 const t=s.tissue
 for(let j=0;j<loci;j++){
  const mutate=random(t)<.06+s.env[2]/250
  const dx=(random(t)-.5)*1.6
  if(mutate)c.dev[j]=Math.min(3,Math.max(-3,c.dev[j]+dx))
 }
 if(s.knockout&128)return
 // Unequal partition of a regulatory state. Division does not create energy.
 c.mark=Math.tanh(p.mark*.76+p.dev[9])
 p.mark=Math.tanh(p.mark*.76-p.dev[9])
 const twist=p.dev[10]
 c.a+=twist
 if(twist!==0){
  const x=p.x+p.g[0]*Math.cos(c.a),y=p.y+p.g[0]*Math.sin(c.a)
  if(x>=4&&x<=1196&&y>=4&&y<=836&&(!s.wall||(p.x<600)===(x<600))){c.x=x;c.y=y}
 }
}
// Resolve all bond fluxes simultaneously and cap each donor's total outflow.
export function contacts(s){
 const ids=new Map(),edges=[]
 for(const c of s.cells){
  c.degree=0;c.strain=0;c.delta=0;c.flow=0
  ids.set(c.id,c)
 }
 for(const c of s.cells){
  if(!c.parent)continue
  const p=ids.get(c.parent)
  if(!p||s.knockout&4||s.wall&&(p.x<600)!==(c.x<600))continue
  p.degree++;c.degree++
  const strain=Math.hypot(p.x-c.x,p.y-c.y)/(c.g[0]+p.g[0])-1
  c.strain+=strain;p.strain+=strain
  if(s.knockout&64)continue
  const pore=x=>Math.max(0,Math.tanh(x.dev[0]+x.dev[1]*x.mark))
  const k=Math.min(pore(c),pore(p))
  if(!k)continue
  const a=c.e>p.e?c:p,b=a===c?p:c
  const amount=(a.e-b.e)*k*.055
  a.delta+=amount
  edges.push([a,b,amount])
 }
 for(const [a,b,raw] of edges){
  const flux=raw*Math.min(1,.15*a.e/Math.max(a.delta,1e-12))
  a.flow-=flux;b.flow+=flux*.96
  s.tissue.transport+=flux
 }
 for(const c of s.cells){
  c.e+=c.flow
  const g=c.dev
  c.mark=s.knockout&128?0:.93*c.mark+.07*Math.tanh(g[2]*c.mark+g[3]*c.degree+
    g[4]*c.strain+g[5]*(c.e/60-1)+g[6]*(s.knockout&1?0:c.received||0))
 }
}
export function regulate(s,c,act){
 if(s.knockout&128)return
 const g=c.dev
 act[7]+=c.mark*g[7]
 act[6]+=c.mark*g[8]
 act[1]+=c.mark*g[11]
}
// Observational component lineage. Every link joins a daughter to an older
// parent. A component can split but two existing components cannot fuse.
export function censusBodies(s,manual=false){
 const t=s.tissue,previous=new Map(t.active.map(b=>[b.id,b]))
 const byCell=new Map(),parts=[],branches=new Map()
 for(const c of s.cells){
  let group=byCell.get(c.parent)
  if(!group){
   group={members:[],old:0,survivors:0}
   parts.push(group)
  }
  byCell.set(c.id,group);group.members.push(c)
  if(c.body){group.old=c.body;group.survivors++}
 }
 for(const part of parts){
  if(part.survivors>=2&&previous.has(part.old)){
   if(!branches.has(part.old))branches.set(part.old,[])
   branches.get(part.old).push(part)
  }
 }
 const active=new Map()
 for(const part of parts){
  const cells=part.members
  if(cells.length<2){cells[0].body=0;continue}
  const prior=previous.get(part.old)
  const keep=!manual&&prior&&part.survivors>=2&&branches.get(part.old)?.length===1
  const b=keep?prior:{id:++t.serial,start:s.t,depth:0,initial:cells.length,at:s.uid,
    mixed:0,root:cells[0].root}
  let lo=1,hi=-1,newborn=0
  for(const c of cells){
   c.body=b.id
   if(c.id>b.at)newborn++
   lo=Math.min(lo,c.expression);hi=Math.max(hi,c.expression)
  }
  b.n=cells.length;b.young=newborn;b.spread=hi-lo
  b.mixed=b.n>=3&&b.spread>.25?b.mixed+1:0
  t.diverse=Math.max(t.diverse,b.mixed)
  t.longest=Math.max(t.longest,s.t-b.start);t.peak=Math.max(t.peak,b.n)
  active.set(b.id,b);part.b=b
 }
 if(manual)t.pending=[]
 else for(const [id,pieces] of branches){
  const parent=previous.get(id)
  if(pieces.length<2||s.t-parent.start<60)continue
  t.splits++
  t.pending.push({from:id,tick:s.t,depth:parent.depth,ids:pieces.map(p=>p.b.id),root:parent.root})
 }
 t.pending=t.pending.filter(f=>{
  const alive=f.ids.map(id=>active.get(id)).filter(Boolean)
  if(alive.length<2||s.t-f.tick>600)return false
  if(s.t-f.tick<60)return true
  const grown=alive.filter(b=>b.n>b.initial&&b.young>=1)
  if(grown.length<2)return true
  for(const b of grown)b.depth=f.depth+1
  t.paired++;t.depth=Math.max(t.depth,f.depth+1)
  if(!t.first)t.first=s.t
  t.history.push([f.tick,s.t,f.root,f.from,f.depth+1,...grown.map(b=>b.id)])
  if(t.history.length>48)t.history.shift()
  return false
 })
 t.active=[...active.values()]
}
export function validBodies(s){
 if(s.v!==4)return true
 const t=s.tissue,n=x=>Number.isSafeInteger(x)&&x>=0
 const list=(a,m,check)=>Array.isArray(a)&&a.length<=m&&a.every(check)
 return !!t&&['rng','serial','splits','paired','depth','peak','longest','diverse','first'].every(k=>n(t[k]))&&
 Number.isFinite(t.transport)&&list(t.active,1500,b=>b&&['id','start','depth','initial','at','mixed','root','young','n'].every(k=>n(b[k]))&&Number.isFinite(b.spread))&&
 list(t.pending,1500,p=>p&&[p.from,p.tick,p.depth,p.root].every(n)&&list(p.ids,1500,n))&&
 list(t.history,48,r=>list(r,1505,n)&&r.length>=7)&&s.cells.every(c=>validLoci(c.dev)&&n(c.body)&&
 [c.mark,c.flow,c.strain,c.degree,c.delta].every(Number.isFinite)&&Math.abs(c.mark)<=1)
}
