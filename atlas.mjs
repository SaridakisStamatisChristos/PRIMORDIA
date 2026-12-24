// Display an actual connected component, with no synthetic links.
export function tissuePanel(s,selected){
 const t=s.tissue
 const largest=t.active.reduce((a,b)=>a&&a.n>=b.n?a:b,null)
 const body=t.active.find(b=>b.id===selected?.body)??largest
 const cells=body?s.cells.filter(c=>c.body===body.id):[]
 const panel=document.createElement('div')
 panel.className='atlas'
 const text=(tag,value)=>{
  const el=document.createElement(tag);el.textContent=value;panel.append(el);return el
 }
 text('small','Connected groups · 4.0')
 const counts=text('div','')
 counts.className='counters'
 for(const [name,value] of [['Living',t.active.length],['Max size',t.peak],['Regrown pairs',t.paired],['Cycle depth',t.depth]]){
  const block=document.createElement('div'),b=document.createElement('b')
  b.textContent=value;block.append(b,name);counts.append(block)
 }
 if(body&&cells.length){
  const c=text('canvas','Group diagram')
  c.width=680;c.height=272
  const ctx=c.getContext('2d')
  const ids=new Map(cells.map(p=>[p.id,p]))
  const xs=cells.map(p=>p.x),ys=cells.map(p=>p.y)
  const l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),d=Math.max(...ys)
  const scale=Math.min(5,650/(r-l+44),246/(d-u+44))
  ctx.translate(340,136);ctx.scale(scale,scale);ctx.translate(-(l+r)/2,-(u+d)/2)
  ctx.strokeStyle='#9abcd1';ctx.lineWidth=2
  for(const p of cells){
   const b=ids.get(p.parent)
   if(b){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
  }
  for(const p of cells){
   const color=p.mark<-.05?'#b09afa':p.mark>.05?'#61e4bf':'#b0c7d7'
   ctx.beginPath();ctx.arc(p.x,p.y,p.g[0]*.74,0,Math.PI*2)
   ctx.fillStyle=color+'77';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke()
   ctx.beginPath();ctx.arc(p.x,p.y,1+Math.min(3,Math.abs(p.flow)*6),0,Math.PI*2)
   ctx.fillStyle=p.flow>0?'#ffd66e':'#f1ffff';ctx.fill()
  }
  text('p','Group #'+body.id+' · '+body.n+' cells · '+((s.t-body.start)/20).toFixed(1)+' s · family #'+body.root+'. Violet and mint indicate negative and positive regulatory states. Gold centers receive energy through a bond.')
 }else text('p','No connected group. Watch for cells that stay attached after division.')
 text('p',t.splits+' qualifying splits · '+t.pending.length+' awaiting regrowth · '+t.transport.toFixed(1)+' energy sent through bonds.')
 const details=text('details',''),summary=document.createElement('summary')
 summary.textContent='Regrowth history & criteria'
 details.append(summary)
 const info=document.createElement('p')
 info.textContent='A group at least 3 seconds old must split into two fragments with at least two surviving cells each. Both must persist for 3 seconds and grow beyond their split sizes within 30 seconds. Death or strain can cause fragmentation. This is a candidate life cycle.'
 details.append(info)
 for(const [split,when,root,parent,depth,...kids] of t.history.slice(-8).reverse()){
  const line=document.createElement('p')
  line.textContent=(split/20).toFixed(1)+' → '+(when/20).toFixed(1)+' s · family '+root+' · #'+parent+' → '+kids.map(x=>'#'+x).join(', ')+' · depth '+depth
  details.append(line)
 }
 return panel
}
