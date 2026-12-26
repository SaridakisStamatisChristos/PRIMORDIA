const $=id=>document.getElementById(id)
// View is the map index: -1 habitat, 12 role, 13 founding line.
const about={
 open:{name:'Survivors',view:12,text:'From 19.0. These lived 60,000 ticks with nobody choosing parents. Large bodies, and most groups still hold both specialists.'},
 both:{name:'Dividing specialists',view:12,text:'Evolved in 18.0. Bodies hold cells with two different jobs and still divide on purpose. The recorded world reaches 17 body cycles near tick 400.'},
 divider:{name:'Dividers',view:-1,text:'Evolved in 17.0. Bodies cut themselves in the middle. The recorded world reaches 20 body cycles near tick 1,150.'},
 specialist:{name:'Specialists',view:12,text:'Evolved in 15.0. Some groups hold cells committed to each of two jobs and share what they make.'},
 twins:{name:'Together or alone',view:13,text:'Evolved in 16.0. Two lines with the same genes. Mint can bond. Gold cannot. Drainage does the rest.'}
}
let list
async function open(){
 $('content').innerHTML='<small>Live engine</small><h2>Run evolved creatures</h2><div id="live18"><p>Loading founders…</p></div>'
 if(!$('modal').open)$('modal').showModal()
 try{
  if(!list){
   const res=await fetch('creatures18.json')
   if(!res.ok)throw Error('Missing creatures18.json')
   list=await res.json()
  }
  if(!$('live18'))return
  $('live18').innerHTML='<p>These worlds start from the actual genomes and run on your device. They keep evolving, so the same founders in a new world can end differently.</p>'+
  Object.keys(about).filter(k=>list.some(c=>c.kind===k)).map(k=>'<div class="card18"><h3>'+about[k].name+'</h3><p>'+about[k].text+'</p><div class="bar"><button class="primary" data-kind="'+k+'">Run recorded world</button><button data-kind="'+k+'" data-new="1">New world</button></div></div>').join('')
  $('live18').querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const c=list.find(c=>c.kind===b.dataset.kind),a=about[c.kind]
   const seed=b.dataset.new?1+Math.floor(Math.random()*4294967294):c.seed
   dispatchEvent(new CustomEvent('creature',{detail:{c:{...c,name:a.name,about:a.text+' Source '+c.source+(b.dataset.new?', new world.':', recorded world.')},seed,view:a.view}}))
  })
 }catch(e){if($('live18'))$('live18').textContent=e.message}
}
$('live').onclick=$('live2').onclick=open
if(new URLSearchParams(location.search).has('creatures'))open()
