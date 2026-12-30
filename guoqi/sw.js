/* 認字的檔案存在手機裡，第二次就不用再下載；也讓認字可以用好幾個核心一起算。 */
var V='eye-1';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return /^eye-/.test(n)&&n!==V}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
function dress(r){if(!r||r.status===0||r.type==='opaque')return r;var h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','credentialless');h.set('Cross-Origin-Resource-Policy','same-origin');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})}
self.addEventListener('fetch',function(e){var q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||u.href.indexOf(self.registration.scope)!==0)return;if(q.cache==='only-if-cached'&&q.mode!=='same-origin')return;
 if(/\/eye\/.*\.(onnx|wasm|json)$/.test(u.pathname))e.respondWith(caches.open(V).then(function(c){return c.match(q.url).then(function(m){if(m)return dress(m);return fetch(q).then(function(r){if(r.ok)c.put(q.url,r.clone()).catch(function(){});return dress(r)})})}));
 else e.respondWith(fetch(q).then(dress))});
