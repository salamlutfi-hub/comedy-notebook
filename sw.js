const C='comedy-notebook-v1',FILES=['./','fonts.css','manifest.webmanifest','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('comedy-notebook')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// Opens instantly from the device, then fetches any newer version for next time.
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.search.startsWith('?ping='))return;
  const key=/\/(index\.html)?$/.test(u.pathname)?'./':u.origin+u.pathname;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(key);
    const net=fetch(u.href,{cache:'no-cache'}).then(r=>{if(!r.ok)return r;const v=x=>x?.headers.get('etag')||x?.headers.get('last-modified'),fresh=hit&&key==='./'&&v(hit)!==v(r);return c.put(key,r.clone()).then(async()=>{if(fresh)for(const w of await clients.matchAll())w.postMessage('new-version');return r})});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
