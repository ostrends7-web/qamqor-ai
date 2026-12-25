
const key='qamqor-'+self.registration.scope+'-',version=key+'d7fb9c391bb974e'
const list=["./site/app.png","./site/campus.webp","./site/demo.wav","./site/icon.svg","./site/index.html","./site/manifest.webmanifest","./site/mark.webp","./site/assets/audio_bundle-D4tq_Zjn.js","./site/assets/index-DgLEE3FL.js","./site/assets/index-HsJCc4oi.css","./site/assets/jsQR-TJoHNsq4.js","./site/assets/manrope-cyrillic-wght-normal-DfGDO6bq.woff2","./site/assets/manrope-greek-wght-normal-DYTlBpHj.woff2","./site/assets/manrope-latin-ext-wght-normal-C-cYlMBm.woff2","./site/assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","./site/assets/manrope-vietnamese-wght-normal-CYN2vEce.woff2","./site/runtime/audio_wasm_internal.js","./site/runtime/audio_wasm_internal.wasm","./site/runtime/audio_wasm_nosimd_internal.js","./site/runtime/audio_wasm_nosimd_internal.wasm","./site/runtime/yamnet.tflite","./site/say/0-0.mp3","./site/say/0-1.mp3","./site/say/0-10.mp3","./site/say/0-11.mp3","./site/say/0-12.mp3","./site/say/0-13.mp3","./site/say/0-14.mp3","./site/say/0-15.mp3","./site/say/0-16.mp3","./site/say/0-17.mp3","./site/say/0-18.mp3","./site/say/0-19.mp3","./site/say/0-2.mp3","./site/say/0-20.mp3","./site/say/0-21.mp3","./site/say/0-22.mp3","./site/say/0-23.mp3","./site/say/0-24.mp3","./site/say/0-25.mp3","./site/say/0-26.mp3","./site/say/0-27.mp3","./site/say/0-28.mp3","./site/say/0-29.mp3","./site/say/0-3.mp3","./site/say/0-30.mp3","./site/say/0-31.mp3","./site/say/0-32.mp3","./site/say/0-33.mp3","./site/say/0-34.mp3","./site/say/0-35.mp3","./site/say/0-36.mp3","./site/say/0-37.mp3","./site/say/0-38.mp3","./site/say/0-4.mp3","./site/say/0-5.mp3","./site/say/0-6.mp3","./site/say/0-7.mp3","./site/say/0-8.mp3","./site/say/0-9.mp3","./site/say/1-0.mp3","./site/say/1-1.mp3","./site/say/1-10.mp3","./site/say/1-11.mp3","./site/say/1-12.mp3","./site/say/1-13.mp3","./site/say/1-14.mp3","./site/say/1-15.mp3","./site/say/1-16.mp3","./site/say/1-17.mp3","./site/say/1-18.mp3","./site/say/1-19.mp3","./site/say/1-2.mp3","./site/say/1-20.mp3","./site/say/1-21.mp3","./site/say/1-22.mp3","./site/say/1-23.mp3","./site/say/1-24.mp3","./site/say/1-25.mp3","./site/say/1-26.mp3","./site/say/1-27.mp3","./site/say/1-28.mp3","./site/say/1-29.mp3","./site/say/1-3.mp3","./site/say/1-30.mp3","./site/say/1-31.mp3","./site/say/1-32.mp3","./site/say/1-33.mp3","./site/say/1-34.mp3","./site/say/1-35.mp3","./site/say/1-36.mp3","./site/say/1-37.mp3","./site/say/1-38.mp3","./site/say/1-4.mp3","./site/say/1-5.mp3","./site/say/1-6.mp3","./site/say/1-7.mp3","./site/say/1-8.mp3","./site/say/1-9.mp3","./site/say/2-0.mp3","./site/say/2-1.mp3","./site/say/2-10.mp3","./site/say/2-11.mp3","./site/say/2-12.mp3","./site/say/2-13.mp3","./site/say/2-14.mp3","./site/say/2-15.mp3","./site/say/2-16.mp3","./site/say/2-17.mp3","./site/say/2-18.mp3","./site/say/2-19.mp3","./site/say/2-2.mp3","./site/say/2-20.mp3","./site/say/2-21.mp3","./site/say/2-22.mp3","./site/say/2-23.mp3","./site/say/2-24.mp3","./site/say/2-25.mp3","./site/say/2-26.mp3","./site/say/2-27.mp3","./site/say/2-28.mp3","./site/say/2-29.mp3","./site/say/2-3.mp3","./site/say/2-30.mp3","./site/say/2-31.mp3","./site/say/2-32.mp3","./site/say/2-33.mp3","./site/say/2-34.mp3","./site/say/2-35.mp3","./site/say/2-36.mp3","./site/say/2-37.mp3","./site/say/2-38.mp3","./site/say/2-4.mp3","./site/say/2-5.mp3","./site/say/2-6.mp3","./site/say/2-7.mp3","./site/say/2-8.mp3","./site/say/2-9.mp3","./site/voice/espeak-ng.0.wasm","./site/voice/espeak-ng.1.wasm","./site/voice/espeak-ng.js","./index.html"].map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 for(let n=0;n<list.length;n+=10)await cache.addAll(list.slice(n,n+10))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const x of await caches.keys())if(x.startsWith(key)&&x!==version)await caches.delete(x)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const url=new URL(req.url);url.search=""
 if(url.href===self.registration.scope)url.pathname+="index.html"
 if(!list.includes(url.href))return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  const r=await cache.match(url.href)
  if(!r)return fetch(req)
  const match=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(!match)return r
  const b=await r.blob(),lo=+match[1],hi=Math.min(match[2]?+match[2]:b.size-1,b.size-1)
  if(lo>hi)return new Response(null,{status:416})
  return new Response(b.slice(lo,hi+1,b.type),{status:206,headers:{'Content-Range':'bytes '+lo+'-'+hi+'/'+b.size,'Content-Length':String(hi-lo+1),'Content-Type':b.type,'Accept-Ranges':'bytes'}})
 })())
})
