/* Commute Quest offline support: keeps the whole app on the phone so it opens without internet (handy in tunnels).
   CACHE names the version. Raise it together with VERSION in js/app.js, and add every new file to FILES. */
const CACHE='commute-quest-v2.1.0';
const ICONS=['ride','arcade','deck','library','progress','persian','poetry','music','people','sport','tech','architect','knowledge','quiz','memory','breathing','talk','estimate'];
const FILES=['./','./index.html','./css/app.css','./vendor/qrcode.js','./js/config.js','./js/data.js','./js/app.js','./js/explain.js','./js/store.js','./js/voice.js','./js/core.js','./js/games.js','./js/quest.js','./js/feed.js','./js/views.js',
  './fonts/inter-latin.woff2','./fonts/space-grotesk-latin.woff2','./fonts/vazirmatn-arabic.woff2','./fonts/vazirmatn-latin.woff2','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'].concat(ICONS.map(n=>'./icons/3d/'+n+'.svg'));
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  /* Question packs are content, not app files: always from the network, never saved here. The app keeps them itself. */
  if(u.pathname.includes('/feed/'))return;
  /* The page itself comes from the same saved set as its scripts, so a phone never runs a mix of old and new files.
     A newer version is found by the browser's own check of this file, downloaded as one complete set, and switched in
     when the person taps Update or next opens the app. */
  if(r.mode==='navigate'){if(u.pathname.endsWith('/poster.html')){e.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return}
    e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(m=>m||fetch(r)).catch(()=>fetch(r)));return}
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))))});
