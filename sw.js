const C='evidence-v2';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','stt-worker.js','lib/transformers.min.js','lib/ort-wasm-simd-threaded.jsep.mjs'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// 같은 주소의 파일에만 적용: 오프라인 사용 + 녹취록 계산을 빠르게(멀티스레드) 하기 위한 보안 헤더 추가
function iso(r){if(!r||r.type==='opaque'||r.status===0)return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','credentialless');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return iso(r)}).catch(()=>caches.match(e.request).then(iso)))});
