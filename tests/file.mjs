import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 390, height: 860 } });
p.setDefaultTimeout(12500);
p.on("console", (m) => console.log(m.type(), m.text().slice(0, 200)));
p.on("pageerror", (e) => console.log("error", e.message.slice(0, 220)));
try {
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(process.argv[2]).href);
  await p.locator("h1").waitFor();
  console.log(await p.locator("h1").innerText());
  await p.evaluate(() => {
    window.a = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const r = play.call(this);
      r.then(() => window.a.push(this.duration));
      return r;
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function () {
      window.a.push(this.buffer.duration);
      return start.call(this);
    };
  });
  await p.locator(".soundTest").click();
  await p.waitForFunction(() => window.a.length === 1);
  await p.evaluate(() => (location.hash = "talk"));
  await p
    .getByLabel("Message", { exact: true })
    .fill("Сәлем, мен бүгін келдім.");
  await p.getByRole("button", { name: "Оқу / тоқтату" }).click();
  await p.waitForTimeout(1300);
  console.log(
    await p.evaluate(async () => {
      try {
        const f = await import(window.packed["voice/espeak-ng.js"]);
        return [
          typeof f.default,
          document.querySelector(".toast")?.innerText,
          window.a,
        ];
      } catch (e) {
        return e.message;
      }
    }),
  );
  await p.waitForFunction(() => window.a.length >= 2);
  console.log(
    "Offline builtin and custom TTS",
    await p.evaluate(() => window.a),
  );
  await p.evaluate(() => (location.hash = "guardian"));
  await p.locator(".center .soft").last().click();
  await p.locator(".hit").first().waitFor();
  console.log("Offline model", await p.locator(".hit").first().innerText());
  console.log("PASS");
} finally {
  await b.close();
}
