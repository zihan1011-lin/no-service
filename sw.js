// Everything is stored on the first visit; after that the app never needs a network.
const CACHE='no-service-1f5e460768';
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
// 'reload' goes past the browser's own copy. Without it an old page could be saved as the new version.
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith('no-service-')&&k!==CACHE);
  await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  if(old.length)tell();
})()));
// Open pages change to the new version by themselves when they are on the home page. Pages from before this existed do not answer, so they are reloaded.
async function tell(){for(const c of await self.clients.matchAll({type:'window'})){const m=new MessageChannel();
  const heard=await new Promise(r=>{m.port1.onmessage=()=>r(true);setTimeout(()=>r(false),1500);c.postMessage('new version',[m.port2])});
  if(!heard)try{await c.navigate(c.url)}catch(x){}}}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.match(e.request.mode==='navigate'&&new URL(e.request.url).pathname.endsWith('/')?'index.html':e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});