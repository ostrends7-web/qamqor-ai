// Private LAN preview. Node 20+ only. No npm dependencies or external server.
import http from "node:http";
import { readFile } from "node:fs/promises";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { resolve, extname } from "node:path";
import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
const port = Number(process.env.PORT || 8177),
  base = fileURLToPath(new URL(".", import.meta.url));
let ips = [];
try {
  ips = Object.values(os.networkInterfaces())
    .flat()
    .filter(
      (a) =>
        a.family === "IPv4" &&
        !a.internal &&
        /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address),
    )
    .map((a) => a.address);
} catch {}
const urls = ips.map((ip) => "http://" + ip + ":" + port + "/");
const rooms = new Map();
const token = () => randomBytes(16).toString("hex");
const expired = (r, now) =>
  now - r.start > 3600000 ||
  now - r.a.active > 45000 ||
  (r.b ? now - r.b.active > 45000 : now - r.start > 300000);
setInterval(() => {
  for (const [k, r] of rooms) if (expired(r, Date.now())) rooms.delete(k);
}, 5000).unref();
const member = () => ({ id: token(), active: Date.now(), items: [], seq: 0 });
function relay(msg) {
  const { op, room, credential, packet, ack } = msg;
  if (typeof room !== "string" || !/^[0-9a-f]{32}$/.test(room)) return null;
  if (op === "new") {
    if (rooms.size >= 64 || rooms.has(room)) return null;
    let a = member();
    rooms.set(room, { start: Date.now(), a });
    return { credential: a.id };
  }
  const r = rooms.get(room);
  if (!r || expired(r, Date.now())) return null;
  if (op === "join") {
    if (r.b) return null;
    r.b = member();
    return { credential: r.b.id };
  }
  const self =
    credential === r.a.id ? r.a : r.b && credential === r.b.id ? r.b : null;
  if (!self) return null;
  self.active = Date.now();
  const peer = self === r.a ? r.b : r.a;
  if (op === "bye") {
    rooms.delete(room);
    return { ok: true };
  }
  if (op === "post") {
    if (
      !peer ||
      typeof packet !== "string" ||
      packet.length > 12000 ||
      peer.items.length > 100
    )
      return null;
    peer.items.push({ n: ++peer.seq, p: packet });
    return { ok: true };
  }
  if (op !== "poll" || !Number.isSafeInteger(ack) || ack < 0 || ack > self.seq)
    return null;
  self.items = self.items.filter((x) => x.n > ack);
  return { paired: !!peer, items: self.items.slice(0, 12) };
}
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html;charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".wasm": "application/wasm",
};
const srv = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  function out(n, x, type = "application/json") {
    res.writeHead(n, { "Content-Type": type });
    res.end(x);
  }
  const origin = "http://" + req.headers.host;
  if (
    !["127.0.0.1", "localhost", ...ips].includes(
      req.headers.host?.split(":")[0],
    )
  )
    return out(403, "{}");
  try {
    const pathname = new URL(req.url, origin).pathname;
    if (pathname === "/lan.json")
      return out(200, JSON.stringify({ protocol: "qamqor-lan-1", urls }));
    if (pathname === "/link" && req.method === "POST") {
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json"
      )
        return out(403, "{}");
      let buf = "";
      for await (const chunk of req) {
        buf += chunk;
        if (buf.length > 14000) return out(413, "{}");
      }
      const result = relay(JSON.parse(buf));
      return out(
        result ? 200 : 409,
        JSON.stringify(result || { error: "expired or in use" }),
      );
    }
    if (!["GET", "HEAD"].includes(req.method)) return out(405, "{}");
    const name = pathname === "/" ? "index.html" : pathname.slice(1);
    if (
      !/^(site\/[\w.\/-]+|index\.html|Qamqor-Demo\.mp4|Qamqor-Pitch\.pdf|sw\.js|manifest\.webmanifest)$/.test(
        name,
      ) ||
      name.includes("..")
    )
      return out(404, "{}");
    const file = await readFile(resolve(base, name));
    const type = types[extname(name)] || "application/octet-stream";
    res.setHeader("Accept-Ranges", "bytes");
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const lo = Number(range[1]),
        hi = Math.min(
          range[2] ? Number(range[2]) : file.length - 1,
          file.length - 1,
        );
      if (lo > hi) return out(416, "{}");
      res.setHeader(
        "Content-Range",
        "bytes " + lo + "-" + hi + "/" + file.length,
      );
      res.setHeader("Content-Length", hi - lo + 1);
      return out(206, file.subarray(lo, hi + 1), type);
    }
    res.setHeader("Content-Length", file.length);
    out(200, file, type);
  } catch {
    out(404, "{}");
  }
});
srv.listen(port, process.env.LOCAL_ONLY ? "127.0.0.1" : "0.0.0.0", () => {
  const launch = "http://127.0.0.1:" + port + "/?lang=kk#pair";
  console.log(
    "QAMQOR AI · " +
      launch +
      "\nWi-Fi: " +
      urls.join("  ") +
      "\nUse a trusted Wi-Fi network. Keep this window open. Press Ctrl+C to stop.",
  );
  if (process.argv.includes("--open")) {
    const [cmd, args] =
      process.platform === "win32"
        ? ["rundll32", ["url.dll,FileProtocolHandler", launch]]
        : process.platform === "darwin"
          ? ["open", [launch]]
          : ["xdg-open", [launch]];
    execFile(cmd, args, () => {});
  }
});
