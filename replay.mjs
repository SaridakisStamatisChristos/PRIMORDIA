// Fixed-camera playback of measured membership, positions and bonds.
export async function replay(container){
 const response=await fetch('./lineage.json')
 if(!response.ok)throw Error('Missing recording')
 const frames=await response.json()
 const points=frames.flatMap(f=>f[1])
 const xs=points.map(p=>p[3]),ys=points.map(p=>p[4])
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
 const scale=Math.min(630/(w+28),405/(h+28))
 const colors=new Map([[1938,'#75eec7'],[1967,'#b19bff'],[1968,'#ffd181'],[1988,'#70ccff'],[1989,'#ff91ac']])
 container.innerHTML=`<small>Recorded run · seed 7281 · transport off</small>
 <canvas width="680" height="450" aria-label="Recorded group positions"></canvas>
 <div class="row"><b id="stamp"></b><output id="tick"></output></div>
 <input type="range" min="0" max="${frames.length-1}" value="0" step="1" aria-label="Recorded frame">
 <div class="jump"><button>Before</button><button>Split 1</button><button>Split 2</button><button>End</button></div>
 <p id="groups"></p><p>Each color tracks a connected group. Drag the slider through 6.6 simulated seconds. Neither split coincided with a death. A cell was born during the second split.</p>
 <p>This recording follows selected groups in founder family 150. It ends after both new fragments regrow. The world later went extinct at 18:31.2.</p>`
 const ctx=container.querySelector('canvas').getContext('2d')
 const slider=container.querySelector('input')
 function display(i){
  slider.value=i
  const [t,cells]=frames[i],ids=new Map(cells.map(p=>[p[0],p])),counts=new Map()
  ctx.resetTransform();ctx.clearRect(0,0,680,450)
  ctx.translate(340,225);ctx.scale(scale,scale);ctx.translate(-x-w/2,-y-h/2)
  ctx.lineWidth=2
  for(const [,parent,b,a,d] of cells){
   counts.set(b,(counts.get(b)||0)+1)
   const p=ids.get(parent)
   if(p){ctx.strokeStyle=colors.get(b);ctx.beginPath();ctx.moveTo(a,d);ctx.lineTo(p[3],p[4]);ctx.stroke()}
  }
  for(const [,,b,a,d,r] of cells){
   ctx.fillStyle=colors.get(b)+'99';ctx.strokeStyle=colors.get(b)
   ctx.beginPath();ctx.arc(a,d,r*.68,0,Math.PI*2);ctx.fill();ctx.stroke()
   ctx.fillStyle='#edfffb';ctx.beginPath();ctx.arc(a,d,1.8,0,Math.PI*2);ctx.fill()
  }
  container.querySelector('#stamp').textContent='+'+((t-frames[0][0])/20).toFixed(2)+' s'
  container.querySelector('#tick').textContent='Tick '+t
  const list=container.querySelector('#groups')
  list.replaceChildren(...Array.from(counts,([id,n])=>{
   const label=document.createElement('span');label.style.color=colors.get(id)
   label.textContent='#'+id+' · '+n+' cells  ';return label
  }))
 }
 slider.oninput=()=>display(+slider.value)
 container.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>display([0,2,24,44][i]))
 display(0)
}
