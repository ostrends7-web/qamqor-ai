import nacl from "tweetnacl";
import { Peer, type DataConnection } from "peerjs";
export type Wire = {
  id: string;
  text: string;
  lang: number;
  kind: "line" | "ack" | "repeat" | "hello" | "delivered" | "translation";
  ref?: string;
};
export const random = (len = 16) =>
  Array.from(crypto.getRandomValues(new Uint8Array(len)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
export const invitation = /(^|#pair=)([lp])\.([0-9a-f]{32})\.([0-9a-f]{64})$/;
const decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const encode = (b: Uint8Array) => btoa(String.fromCharCode(...b));
export type Status =
  "starting" | "waiting" | "online" | "closed" | "retry" | "failed";
export interface Bridge {
  send: (w: Wire) => Promise<void>;
  close: () => void;
}
export function connect(
  invite: string,
  guest: boolean,
  status: (s: Status) => void,
  receive: (msg: Wire) => void,
): Bridge {
  const [, , mode, room, hex] = invite.match(invitation)!;
  const key = new Uint8Array(hex.match(/../g)!.map((x) => parseInt(x, 16)));
  let stopped = false,
    peer: Peer | undefined,
    channel: DataConnection | undefined,
    credential = "",
    ack = 0,
    seen = new Set<string>(),
    paired = false,
    live = false;
  let timer = 0,
    timeout = 0;
  const seal = (m: Wire) => {
    const nonce = nacl.randomBytes(24);
    const data = nacl.secretbox(
      new TextEncoder().encode(JSON.stringify({ ...m, guest, room })),
      nonce,
      key,
    );
    return encode(nonce) + encode(data);
  };
  const request = async (op: string, packet?: string) => {
    const r = await fetch("./link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op, room, credential, packet, ack }),
      keepalive: op === "bye",
      signal: AbortSignal.timeout(6500),
    });
    if (r.status === 409) throw Error("expired");
    if (!r.ok) throw Error("relay");
    return r.json();
  };
  function close() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    clearTimeout(timeout);
    if (credential) void request("bye").catch(() => {});
    channel?.close();
    peer?.destroy();
  }
  const end = (s: Status = "closed") => {
    if (!stopped) {
      status(s);
      close();
    }
  };
  const send = async (m: Wire) => {
    if (stopped || !paired) throw Error("disconnected");
    const p = seal(m);
    if (mode === "l") await request("post", p);
    else if (channel?.open) await channel.send(p);
    else throw Error("closed");
  };
  function incoming(p: string) {
    if (stopped || typeof p !== "string" || p.length > 12000) return;
    try {
      const raw = nacl.secretbox.open(
        decode(p.slice(32)),
        decode(p.slice(0, 32)),
        key,
      );
      if (!raw) return;
      const w = JSON.parse(new TextDecoder().decode(raw));
      if (
        w.room !== room ||
        w.guest !== !guest ||
        typeof w.id !== "string" ||
        seen.has(w.id) ||
        typeof w.text !== "string" ||
        w.text.length > 480 ||
        ![0, 1, 2].includes(w.lang) ||
        ![
          "hello",
          "line",
          "ack",
          "repeat",
          "delivered",
          "translation",
        ].includes(w.kind)
      )
        return;
      seen.add(w.id);
      if (w.kind === "hello") {
        clearTimeout(timeout);
        live = true;
        status("online");
      } else if (live) receive(w);
    } catch {}
  }
  function hello() {
    paired = true;
    void send({ kind: "hello", id: random(), text: "", lang: 0 }).catch(() =>
      end("failed"),
    );
  }
  let retries = 0;
  async function poll() {
    if (stopped) return;
    try {
      const data = await request("poll");
      if (stopped) return;
      if (data.paired && !paired) hello();
      if (retries && live) status("online");
      retries = 0;
      for (const item of data.items) {
        incoming(item.p);
        ack = item.n;
      }
    } catch (e) {
      if (stopped) return;
      if ((e as Error).message === "expired") return end();
      if (++retries >= 5) return end("failed");
      status("retry");
    }
    timer = window.setTimeout(poll, retries ? 1200 : paired ? 380 : 800);
  }
  async function lan() {
    try {
      credential = (await request(guest ? "join" : "new")).credential;
      if (stopped) {
        void request("bye").catch(() => {});
        return;
      }
      status("waiting");
      void poll();
    } catch {
      end("failed");
    }
  }
  function rtc() {
    const isLocalSignal = (window as any).__PEER_TEST__;
    const peerOptions =
      isLocalSignal && location.hostname === "127.0.0.1"
        ? {
            host: "127.0.0.1",
            port: 9012,
            path: "/test",
            secure: false,
            config: { iceServers: [] },
          }
        : {
            config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
          };
    const id = "qam-" + room;
    peer = new Peer(guest ? "g-" + random() : id, peerOptions);
    const bind = (dc: DataConnection) => {
      if (channel || stopped) {
        dc.close();
        return;
      }
      channel = dc;
      dc.on("open", () => {
        if (!stopped) hello();
      });
      dc.on("data", (d) => incoming(d as string));
      dc.on("close", () => end());
      dc.on("error", () => end("failed"));
    };
    peer.on("open", () => {
      if (stopped) return;
      status("waiting");
      if (guest)
        bind(peer!.connect(id, { reliable: true, serialization: "json" }));
    });
    peer.on("connection", (dc) => (guest ? dc.close() : bind(dc)));
    peer.on("error", () => {
      if (!live) end("failed");
    });
    peer.on("disconnected", () => {
      if (!live) end("failed");
    });
  }
  timeout = window.setTimeout(() => end("failed"), guest ? 30000 : 300000);
  try {
    if (mode === "l") void lan();
    else rtc();
  } catch {
    setTimeout(() => end("failed"), 0);
  }
  return { send, close };
}
