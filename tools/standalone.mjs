import fs from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
const html = fs.readFileSync("index.html", "utf8");
const entry = html.match(/src="(.+?\.js)"/)[1];
const sheet = html.match(/href="(.+?\.css)"/)[1];
const js = (
  await build({
    entryPoints: [entry],
    format: "esm",
    target: "es2022",
    bundle: true,
    write: false,
    minify: true,
    legalComments: "inline",
  })
).outputFiles[0].text;
const css = fs
  .readFileSync(sheet, "utf8")
  .replace(
    /url\(([^)]*\.woff2)\)/g,
    (_, path) =>
      "url(data:font/woff2;base64," +
      fs.readFileSync("site/assets/" + path).toString("base64") +
      ")",
  );
const arr = {};
for (const f of fs.readdirSync("site", { recursive: true })) {
  if (
    !/^(voice\/|runtime\/|say\/|campus\.webp|mark\.webp|demo\.wav)/.test(f) ||
    f.includes("nosimd")
  )
    continue;
  const type = {
    webp: "image/webp",
    js: "text/javascript",
    wasm: "application/wasm",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    tflite: "application/octet-stream",
  }[f.split(".").pop()];
  if (!type) continue;
  const data = fs.readFileSync("site/" + f);
  const zipped = /wasm|tflite|\.js$/.test(f);
  arr[f] = [
    type,
    zipped,
    (zipped ? gzipSync(data, { level: 7 }) : data).toString("base64"),
  ];
}
const final =
  '<!doctype html><html lang="kk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Qamqor AI · Offline</title><style>' +
  css +
  '</style></head><body style="margin:0"><div id="root"><div style="font-family:sans-serif;background:#062e30;color:#9afad3;padding:12vh 6vw;height:100vh"><h2>Qamqor AI</h2><br>Жүктелуде… / Loading…</div></div><script type="module">\n' +
  `
window.packed={}
async function unpack(){
 const assets=${JSON.stringify(arr)}
 for(let [file,[type,zipped,data]] of Object.entries(assets)){
  const chars=atob(data), bytes=new Uint8Array(chars.length)
  for(let i=0;i<chars.length;i++)bytes[i]=chars.charCodeAt(i)
  let blob=new Blob([bytes],{type})
  if(zipped)blob=new Blob([await new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()],{type})
  window.packed[file]=URL.createObjectURL(blob)
 }
}
try{await unpack()}catch(ex){document.querySelector("#root").innerText="Open this file in an updated Chrome, Edge or Safari. Файлды жаңартылған браузерде ашыңыз.";throw ex}
` +
  js
    .replaceAll("</script", "<\\/script")
    .replace('get("lang")||""', 'get("lang")||"kk"') +
  "\n</script></body></html>";
fs.writeFileSync(process.argv[2] || "Qamqor-Preview.html", final);
