var CACHE='mrplanner-v3';
var FILES=['./','index.html','style.css','app.js','questions.js','memos.js','manifest.webmanifest','icon-192.png','icon-512.png','logo-mark.svg','apple-touch-icon.png','qr.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}));
});
