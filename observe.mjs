// Findings are measurements. They cannot change energy, genes or the RNG.
export function scan(s){
 const groups=new Map(),origins=new Map(),byId=new Map()
 let largest=0,spread=0,nodes=0,peak=0,divergence=0,rx=0,sent=0,oldest=0
 for(const c of s.cells){
  nodes+=c.net.length;peak=Math.max(peak,c.net.length)
  const root=byId.get(c.parent)??c.id
  byId.set(c.id,root)
  let group=groups.get(root)
  if(!group){group={n:0,min:1,max:-1};groups.set(root,group)}
  group.n++;group.min=Math.min(group.min,c.expression);group.max=Math.max(group.max,c.expression)
  largest=Math.max(largest,group.n)
  if(group.n>=3)spread=Math.max(spread,group.max-group.min)
  if(c.parent)oldest=Math.max(oldest,c.bondAge)
  if(Math.abs(c.received)>.01||Math.abs(c.response)>.01)rx++
  sent+=c.sent||0
  const p=origins.get(c.root)
  if(!p)origins.set(c.root,c)
  else{
   let d=0
   for(let j=5;j<20;j++)d+=Math.abs(p.g[j]-c.g[j])/6
   divergence=Math.max(divergence,d/15)
  }
 }
 return {origins:origins.size,largest,spread,peak,nodes,divergence,rx,sent,oldest}
}
export const assays=[
 [8,'Structural mutation'],[16,'Chemistry'],[1,'Signal reception'],[2,'Energy transfer'],
 [4,'Attachment'],[32,'Metabolic plasticity'],[64,'Bond transport'],[128,'Developmental feedback']
]
export function detect(s){
 const v=s.evo,o=scan(s),adds=[]
 const note=(bit,message)=>{
  if(v.findings.some(a=>a[1]===message)||v.findings.length>=32)return
  v.findings.push([s.t,message]);adds.push([bit,message])
 }
 if(v.changes[0]+v.changes[1]>0)note(8,'Controller growth')
 if(v.recycled>5)note(16,'Recycling exceeded 5 units')
 if(o.rx>=3)note(1,'Three or more signal responses')
 if(o.sent>.05)note(2,'Energy transfer exceeded 0.05 per tick')
 if(o.oldest>=100&&o.largest>=3)note(4,'Persistent bond and a cluster of 3+')
 if(o.spread>.25)note(32,'Metabolic spread above 0.25 in a cluster')
 if(o.divergence>.08)note(8,'Within-family genetic divergence above 8%')
 if(s.tissue.transport>1)note(64,'Bond transport exceeded one unit')
 if(s.tissue.diverse>=100)note(128,'Allocation gap sustained for five seconds')
 if(s.tissue.paired)note(4,'Both fragments persisted and regrew')
 if(s.tissue.depth>=2)note(128,'Repeated fragmentation and regrowth')
 return adds
}
export function mechanism(msg){
 return {'Bond transport exceeded one unit':64,'Allocation gap sustained for five seconds':128,'Both fragments persisted and regrew':4,'Repeated fragmentation and regrowth':128,'Controller growth':8,'Recycling exceeded 5 units':16,'Three or more signal responses':1,'Energy transfer exceeded 0.05 per tick':2,'Persistent bond and a cluster of 3+':4,'Metabolic spread above 0.25 in a cluster':32,'Within-family genetic divergence above 8%':8}[msg]||0
}
