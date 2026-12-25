import fs from "node:fs";
import { createHash } from "node:crypto";
fs.writeFileSync(
  "index.html",
  fs
    .readFileSync("site/index.html", "utf8")
    .replaceAll("./assets/", "./site/assets/")
    .replace("./mark.webp", "./site/mark.webp")
    .replace("./manifest.webmanifest", "./site/manifest.webmanifest"),
);
const files = fs
  .readdirSync("site", { recursive: true })
  .filter((n) => fs.statSync("site/" + n).isFile())
  .map((n) => "./site/" + n.replaceAll("\\", "/"))
  .concat(["./index.html"]);
const h = createHash("sha256");
for (const f of files) h.update(f).update(fs.readFileSync(f));
const id = h.digest("hex").slice(0, 15);
fs.writeFileSync(
  "sw.js",
  `
const key='qamqor-'+self.registration.scope+'-',version=key+'${id}'
const list=${JSON.stringify(files)}.map(f=>new URL(f,self.registration.scope).href)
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
  const match=req.headers.get('Range')?.match(/^bytes=(\\d+)-(\\d*)$/)
  if(!match)return r
  const b=await r.blob(),lo=+match[1],hi=Math.min(match[2]?+match[2]:b.size-1,b.size-1)
  if(lo>hi)return new Response(null,{status:416})
  return new Response(b.slice(lo,hi+1,b.type),{status:206,headers:{'Content-Range':'bytes '+lo+'-'+hi+'/'+b.size,'Content-Length':String(hi-lo+1),'Content-Type':b.type,'Accept-Ranges':'bytes'}})
 })())
})
`,
);
