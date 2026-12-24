/* Service worker калькулятора зарплаты: кэш-first, офлайн-режим */
const CACHE='salary-calc-v4';
const ASSETS=['./','./salary-calculator.html'];
self.addEventListener('install',function(e){
  e.waitUntil(Promise.all(ASSETS.map(function(u){return caches.open(CACHE).then(function(c){return c.add(u).catch(function(){});});})).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(function(hit){
      if(hit)return hit;
      return fetch(e.request).then(function(resp){
        if(resp&&resp.status===200&&resp.type==='basic'){
          var copy=resp.clone();
          caches.open(CACHE).then(function(c){c.put(e.request,copy);});
        }
        return resp;
      }).catch(function(){return caches.match('./');});
    })
  );
});
