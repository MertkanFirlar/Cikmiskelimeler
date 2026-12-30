// Çalışma ekranı internetsiz de açılsın. Sayfalar önce ağdan, dosyalar önce önbellekten.
const C='yp-__V__';
const ILK=['/calis.html','/assets/style.css?v=__V__','/assets/app.js?v=__V__','/assets/calis.js?v=__V__','/assets/kelimeler.js?v=__V__','/assets/f/ph-duo.woff2','/assets/f/ph-bold.woff2','/assets/f/onest-regular.woff2','/assets/f/onest-medium.woff2','/assets/f/onest-semibold.woff2','/assets/f/onest-bold.woff2','/assets/f/onest-extrabold.woff2','/logo192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ILK)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('yp-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const sakla=r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)));}return r;};
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(sakla).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('/calis.html'))));
  else if(u.pathname.startsWith('/assets/'))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(sakla)));
});
