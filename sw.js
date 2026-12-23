const cache='primordia-1'
const files=['./','./index.html','./style.css','./icon.svg','./manifest.webmanifest','./app.mjs','./engine.mjs','./sea.mjs']
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('primordia-')&&k!==cache).map(k=>caches.delete(k)))))
self.onfetch=e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}
