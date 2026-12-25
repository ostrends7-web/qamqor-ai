import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import jsQR from "jsqr";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn } from "node:child_process";
const app = spawn(process.execPath, ["preview.mjs"], {
  env: { ...process.env, LOCAL_ONLY: "1" },
  stdio: ["ignore", "inherit", "inherit"],
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--allow-loopback-in-peer-connection"],
});
const url = "http://127.0.0.1:8177/";
const rtc = !!process.env.PEER;
const errors = [];
async function open(width = 390, height = 844) {
  const p = await browser.newPage({
    viewport: { width, height },
    serviceWorkers: "block",
  });
  p.setDefaultTimeout(10500);
  p.on("pageerror", (e) => {
    console.log("ERROR", e.message.slice(0, 180));
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type()) || rtc)
      console.log(m.type(), m.text().slice(0, 140));
  });
  await p.addInitScript(() => {
    window.runAudio = [];
    const a = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...x) {
      window.runAudio.push(this.buffer.duration);
      return a.apply(this, x);
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const r = play.call(this);
      r.then(() => window.runAudio.push(this.currentSrc.slice(-20))).catch(
        () => {},
      );
      return r;
    };
  });
  if (rtc) {
    await p.addInitScript(() => {
      window.__PEER_TEST__ = true;
      const PC = window.RTCPeerConnection;
      window.RTCPeerConnection = class PairPC extends PC {
        constructor(o) {
          super(o);
          this.addEventListener("icecandidate", (e) =>
            console.log("candidate kind", e.candidate?.type),
          );
          this.addEventListener("connectionstatechange", () =>
            console.log("Peer status", this.connectionState),
          );
        }
      };
    });
    await p.route("**/lan.json", (r) => r.fulfill({ status: 200, json: {} }));
  }
  p.on("request", (r) => {
    if (r.url().endsWith("/link") && r.postData().includes("204-кабинет"))
      errors.push("plain text in packet");
  });
  return p;
}
async function snap(p, n) {
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/" + n + ".png" });
}
try {
  const [a, b, c] = await Promise.all([
    open(),
    open(375, 840),
    open(1380, 930),
  ]);
  await c.goto(url + "?lang=kk");
  await c.waitForSelector(".hero");
  await snap(c, "overview");
  await a.goto(url + "?lang=kk");
  await a.waitForSelector(".hero");
  await snap(a, "mobile");
  await a.locator(".soundTest").click();
  await a.waitForFunction(() => window.runAudio.length > 0);
  console.log("Voice file played", await a.evaluate(() => window.runAudio));
  await a.locator(".hero .primary").click();
  await a.locator(".exchange summary").click();
  await a.getByLabel("Offline message").fill("Қай кабинет?");
  await a.getByLabel("Show message QR").click();
  const picture = await a.locator(".exchange .qrbox").screenshot();
  await c.goto(url + "?lang=kk#pair");
  await c.locator(".exchange summary").click();
  await c
    .getByLabel("Read offline QR")
    .setInputFiles({
      name: "image.png",
      mimeType: "image/png",
      buffer: picture,
    });
  await c.locator(".exchange .mirror").getByText("EN · Which room?").waitFor();
  console.log("Optical offline QR PASS");
  await a.locator(".exchange summary").click();
  await a.getByTestId("host").click();
  await a.locator(".qrbox").waitFor();
  await a.evaluate(() => scrollTo(0, 0));
  await snap(a, "invite");
  const raw = PNG.sync.read(await a.locator(".qrbox").screenshot());
  const link = jsQR(raw.data, raw.width, raw.height)?.data;
  assert(link && link.startsWith(url + "?lang=kk#pair="));
  console.log("QR decoded", rtc ? "RTC" : "LAN");
  await b.goto(link);
  await b.getByTestId("host").waitFor();
  await b.waitForSelector("[data-testid=host]:enabled")
  await snap(b, "join");
  await b.getByTestId("host").click();
  await b.waitForSelector(".green");
  await a.waitForSelector(".green");
  await a.locator("details:not(.exchange) summary").click();
  await a.getByLabel("Keyword").fill("204");
  await a.getByLabel("Keyword").press("Enter");
  await a.locator("details:not(.exchange) summary").click();
  await a.getByLabel("Chat message").fill("Қай кабинет?");
  await a.getByLabel("Send", { exact: true }).click();
  await b.getByText("Which room?", { exact: false }).first().waitFor();
  await a.evaluate(()=>scrollTo(0,0));await b.evaluate(()=>scrollTo(0,0));
  await snap(a, "ask1");
  await snap(b, "ask2");
  await b.locator("button.receipt").filter({ hasText: "204" }).last().click();
  await a.locator(".cue").waitFor();
  await a.evaluate(() => scrollTo(0, 0));
  await b.evaluate(() => scrollTo(0, 0));
  await snap(a, "alert1");
  await snap(b, "alert2");
  await a
    .locator(".pairedLog article:not(.mine) button.receipt")
    .first()
    .click();
  await b.locator(".reaction").waitFor();
  await b.getByText("Жеткізілді", { exact: true }).first().waitFor();
  await a.getByRole("button", { name: "Dismiss" }).click();
  await a.evaluate(() => scrollTo(0, 0));
  await b.evaluate(() => scrollTo(0, 0));
  await snap(a, "phone1");
  await snap(b, "phone2");
  await a
    .locator(".pairedLog article:not(.mine) button.receipt")
    .last()
    .click();
  await b.locator(".reaction").filter({ hasText: "Қайталаңызшы" }).waitFor();
  let calls = 0;
  await a.route("https://api.mymemory.translated.net/**", (r) => {
    calls++;
    return r.fulfill({
      json: {
        responseStatus: 200,
        responseData: { translatedText: "The door is open." },
      },
    });
  });
  await a.getByLabel("Chat message").fill("Есік ашық.");
  await a.getByLabel("Send", { exact: true }).click();
  await b.getByText("Есік ашық.").waitFor();
  assert.equal(calls, 0);
  await a.locator("aside input[type=checkbox]").nth(1).check();
  await a.getByLabel("Chat message").fill("Есік ашық!");
  await a.getByLabel("Send", { exact: true }).click();
  await b.getByText("The door is open.", { exact: false }).waitFor();
  assert.equal(calls, 1);
  console.log("Optional outgoing English captions PASS with stub translation");
  console.log(
    "Messages, subtitle, keyword, delivery, acknowledgement & repeat PASS",
  );
  if (!rtc) {
    await c.goto(link);
    await c.getByRole("button",{name:"Қосылу", exact:true}).waitFor()
    await c.getByTestId("host").click();
    await c.getByText("Қосылу мүмкін болмады").waitFor();
    console.log("Third guest blocked");
  }
  await a.getByRole("button", { name: "Шығу", exact: true }).click();
  await b.getByText("Сеанс аяқталды").waitFor();
  console.log("Leave PASS");
  await b.goto(url + "?lang=kk#talk");
  await b
    .getByLabel("Message", { exact: true })
    .fill("Мен бүгін сабаққа келдім.");
  await b.getByRole("button", { name: "Оқу / тоқтату" }).click();
  await b.waitForFunction(() => window.runAudio.length > 0);
  console.log("Custom TTS", await b.evaluate(() => window.runAudio));
  assert.deepEqual(errors, []);
  console.log("PAIR PASS");
} catch (e) {
  for (const p of browser.contexts().flatMap((c) => c.pages()))
    console.log((await p.locator("body").innerText()).slice(-430));
  throw e;
} finally {
  await browser.close();
  app.kill();
}
