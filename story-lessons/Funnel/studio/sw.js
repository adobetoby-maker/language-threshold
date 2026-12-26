const lang=self.registration.scope.includes('japanese')?'ja':'es'
const cacheID='lt-jt1-'+lang+'-1'
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||(!u.pathname.startsWith('/chapters/')&&!r.url.startsWith(self.registration.scope)))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheID)
  const hit=await cache.match(u.pathname,{ignoreSearch:true})
  if(!hit)return fetch(r)
  const range=r.headers.get('Range')
  if(!range)return hit
  const m=range.match(/^bytes=(\d+)-(\d*)$/i);if(!m)return fetch(r)
  const b=await hit.arrayBuffer(),start=Number(m[1]),end=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.byteLength}})
  return new Response(b.slice(start,end+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type'),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+b.byteLength,'Content-Length':String(end-start+1)}})
 })())
})
