/* Opens with no internet, and takes a picture shared from WhatsApp (Android, app added to the home screen). */
const V='jsrfruits-2bb1fa69',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jsrfruits-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith((async()=>{try{const f=(await e.request.formData()).getAll('photo').find(x=>x&&x.size);if(f)await (await caches.open('jsr-shared')).put('photo',new Response(f,{headers:{'Content-Type':f.type||'image/jpeg'}}))}catch(_){}return Response.redirect('./?shared=1',303)})());return}
  if(e.request.method!=='GET')return;
  if(e.request.mode==='navigate'){const t=new Promise((_,no)=>setTimeout(no,3500));e.respondWith(Promise.race([fetch(e.request),t]).then(r=>{if(!r.ok)throw 0;const c=r.clone();caches.open(V).then(x=>x.put('./',c));return r}).catch(()=>caches.match('./')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
