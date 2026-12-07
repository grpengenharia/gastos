/* GRP – gastos da casa: funciona sem internet */
const C='grp-gastos-1.0',ARQ=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','sc-novo.png','sc-mercado.png','sc-posto.png','sc-resumo.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='grp-gastos-recebido').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u0=new URL(e.request.url);
  if(e.request.method==='POST'&&u0.pathname.endsWith('/receber')){e.respondWith((async()=>{try{const fd=await e.request.formData(),f=fd.get('arq');const t=f&&f.text?await f.text():(fd.get('text')||'');const c=await caches.open('grp-gastos-recebido');await c.put('recebido',new Response(t))}catch(err){}return Response.redirect(new URL('./#receber',self.registration.scope).href,303)})());return}
  if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){e.respondWith(fetch(e.request).then(x=>{if(x&&x.ok){const cp=x.clone();caches.open(C).then(c=>c.put('index.html',cp))}return x}).catch(()=>caches.match('index.html').then(r=>r||caches.match('./'))));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>{const net=fetch(e.request).then(x=>{if(x&&x.ok){const cp=x.clone();caches.open(C).then(c=>c.put(e.request,cp))}return x}).catch(()=>r);return r||net}))});

/* lembrete diário: conta os gastos não enviados guardados no celular */
function naoEnviados(){return new Promise(ok=>{const r=indexedDB.open('grp-gastos',1);r.onerror=()=>ok(0);r.onupgradeneeded=()=>{try{r.transaction.abort()}catch(e){}};r.onsuccess=()=>{try{const q=r.result.transaction('g').objectStore('g').getAll();q.onsuccess=()=>ok((q.result||[]).filter(x=>!x.enviado).length);q.onerror=()=>ok(0)}catch(e){ok(0)}}})}
self.addEventListener('periodicsync',e=>{if(e.tag!=='lembrete-gastos')return;e.waitUntil(naoEnviados().then(n=>n?self.registration.showNotification('Gastos da casa',{body:`Você tem ${n} ${n===1?'gasto não enviado':'gastos não enviados'}. Toque para enviar.`,icon:'icon-192.png',badge:'icon-192.png',tag:'lembrete-gastos',data:{url:'./#enviar'}}):null))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./#enviar',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(c.url.startsWith(self.registration.scope)){c.navigate(u);return c.focus()}}return clients.openWindow(u)}))});
