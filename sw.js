// Everything is stored on the first visit; after that the app never needs a network.
const CACHE='no-service-9c06c81bb7';
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const LIB=['lib-37b6d1ec165b.bin','lib-57d36e197e26.bin','lib-c8ef076503e0.bin','lib-18adc727b6fc.bin','lib-ae90442b2197.bin','lib-fceed251c369.bin','lib-bb22b515485d.bin','lib-f5acf593727e.bin','lib-908443bce60e.bin','lib-338062610bf3.bin','lib-995057616f39.bin','lib-c5780320a606.bin','lib-c3e1ee29db26.bin','lib-922b26bdfbc4.bin','lib-1ce6abccc24f.bin','lib-f019447315b2.bin','lib-ffc39e67b30e.bin','lib-310b965f2138.bin','lib-b42ed17025fc.bin','lib-b9063bc83dbb.bin','lib-67b867cf8dbd.bin','lib-da4c82b5919d.bin','lib-ad0ee0dcb415.bin','lib-7014ba621394.bin','lib-c40f4f3078b6.bin','lib-7f94bfd6e68a.bin','lib-555f659a42d1.bin','lib-926e0259feab.bin','lib-bbacbbc4baa4.bin','lib-25416e79bab2.bin','lib-d8c3abb814eb.bin','lib-6a75b771562f.bin','lib-555555024b94.bin','lib-ded70710ac67.bin','lib-7f7410b5d537.bin','lib-cabf08b074f1.bin','lib-fa71e328a372.bin','lib-15945eaf7568.bin','lib-c72a5e0b8eff.bin','lib-6f5c626020ed.bin','lib-0fdbd54417d0.bin','lib-9b779609b34b.bin','lib-3f7a7d58b96b.bin','lib-ee1807889c81.bin','lib-6bd8580ae8e0.bin','lib-540b3a57324d.bin','lib-a0e8fcb7d869.bin','lib-3aa6c787059d.bin','lib-8c830718911f.bin'];
// 'reload' goes past the browser's own copy. Without it an old page could be saved as the new version.
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(more).then(()=>self.skipWaiting())));
// A phone that already has the whole library gets the changed files of it before the new version takes over, so no poem goes missing in between.
async function more(){if(!await caches.has('library')||!(await caches.keys()).some(k=>k.startsWith('no-service-')&&k!==CACHE))return;const c=await caches.open('library'),got=(await c.keys()).map(r=>r.url.split('/').pop());for(const f of got.length<LIB.length*.9?LIB.slice(0,1):LIB)if(!got.includes(f))await c.add(f)}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  if(await caches.has('library')){const c=await caches.open('library');for(const r of await c.keys())if(!LIB.includes(r.url.split('/').pop()))await c.delete(r)}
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