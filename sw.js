const cache='primordia-13.0.0'
const files=['./lineage13.mjs','./lines13.csv','./chains13.csv','./basin.mjs','./basin-worker.mjs','./contest12.mjs','./basin12.csv','./donors12.csv','./relay.mjs','./results11.mjs','./confirmation11.csv','./replication11.csv','./loom.csv','./loom.json','./long10.json','./pulse.csv','./pulse.json','./response.json','./free.json','./losses.csv','./lifespan.csv','./shoal.csv','./confirm.csv','./rapid.json','./family.json','./validation.json','./mosaic.csv','./extended.csv','./speed.csv','./chain.json','./estuary.csv','./fork.mjs','./classic.html','./world.wasm','./reef.mjs','./reef.css','./campaign.csv','./reference.csv','./','./index.html','./style.css','./icon.svg','./manifest.webmanifest','./app.mjs','./engine.mjs','./sea.mjs','./gpu.mjs','./core.wasm','./worker.mjs','./evolution.mjs','./observe.mjs','./multicell.mjs','./atlas.mjs','./lineage.json','./replay.mjs']
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('primordia-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}
