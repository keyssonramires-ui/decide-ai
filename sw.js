const root=self.registration.scope
const prefix='decide-ai-manaus-'
const version=prefix+'20261222-3'
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(f=>new URL(f,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 url.search='';url.hash=''
 const key=url.href===root?assets[0]:url.href
 if(!assets.includes(key))return
 const cache=caches.open(version)
 const update=async()=>{
  const res=await fetch(key,{cache:'no-cache'})
  if(res.ok&&!res.redirected)await (await cache).put(key,res.clone())
  return res
 }
 if(req.mode==='navigate'||key===assets[0]){
  const fresh=update().catch(()=>null)
  e.waitUntil(fresh.then(()=>{}))
  e.respondWith((async()=>{
   const res=await Promise.race([fresh,new Promise(resolve=>setTimeout(()=>resolve(null),2200))])
   if(res&&res.ok)return res
   return await (await cache).match(key)||res||Response.error()
  })())
 }else e.respondWith(cache.then(async c=>await c.match(key)||update()))
})
