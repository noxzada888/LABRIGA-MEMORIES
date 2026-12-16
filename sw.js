// Só guarda arquivos estáticos da própria instalação. A API e links de login ficam fora.
const prefix='labriga-'+self.registration.scope+'-'
const version=prefix+'d11140c0538a3356'
const files=['index.html','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png']
const url=file=>new URL(file,self.registration.scope).href
self.addEventListener('push',event=>event.waitUntil((async()=>{
 let rooms=[]
 try{
  const res=await fetch('https://wxxzhxyyktydpcdtpmhd.supabase.co/rest/v1/rpc/lb_live_now',{
   method:'POST',headers:{apikey:'sb_publishable_4AuqusAy6D_M1UPfVPyayg_XzSPB5JB','Content-Type':'application/json'},body:'{}'
  })
  if(res.ok)rooms=await res.json()
 }catch{}
 const first=rooms[0]
 await self.registration.showNotification('LABRIGA TV • '+(first?'Ao vivo':'Nova transmissão'),{
  body:first?first.title+(rooms.length>1?' · Mais '+(rooms.length-1)+' ao vivo':''):'Abra o feed para conferir as transmissões.',
  tag:'lb-live-'+(first?.id||'tv'),icon:url('icone-192.png')
 })
})()))
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil(self.clients.openWindow(self.registration.scope))
})
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(f=>new Request(url(f),{cache:'reload'})))
 const page=await cache.match(url('index.html'))
 if((await page.text()).includes('src="navegacao.js"'))
  await cache.addAll(['tokens.css','sistema.css','navegacao.css','tv.css','feed.css','comunidade.js','update.js','x1.js','x1.css','feed.js','fila.js','central.js','esporte.js','navegacao.js','contas.js','liga.js','memorial.js','campeonatos.js','tv-media.js','tv.js'].map(url))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,uri=new URL(req.url)
 if(req.method!=='GET'||uri.search||!req.url.startsWith(self.registration.scope))return
 const target=req.url===self.registration.scope?url('index.html'):req.url
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=await cache.match(target)
  if(!hit)return fetch(req)
  try{
   const response=await fetch(req)
   return response.ok?response:hit
  }catch{return hit}
 })())
})
