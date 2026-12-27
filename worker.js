const root=self.registration.scope
const prefix='plomus-walks-'+root+'::'
const version=prefix+'relief9-'+'__REVISION__'
// All current menu covers are field photos. Legacy scenery is available on demand.
const paths=['index.html','credits.txt','field-0.jpg','field-1.jpg','field-2.jpg','surfaces.webp','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon.svg'].map(p=>new URL(p,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(paths.map(url=>new Request(url,{cache:'reload'})))
 // Keep the running walk intact. Use the completed release on the next navigation.
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 const key=url.href===root?paths[0]:url.href
 if(!paths.includes(key))return
 event.respondWith((async()=>{
  // A cache miss or storage failure must never discard a working network response.
  let cache
  try{
   cache=await caches.open(version)
   const cached=await cache.match(key)
   if(cached)return cached
  }catch{}
  const res=await fetch(new Request(key))
  if(cache&&res.ok){
   try{await cache.put(key,res.clone())}catch{}
  }
  return res
 })())
})
