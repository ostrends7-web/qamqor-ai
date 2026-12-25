import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const base = process.env.URL || "http://127.0.0.1:8060/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    "--use-file-for-fake-audio-capture=" + process.cwd() + "/public/demo.wav",
  ],
});
const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
p.setDefaultTimeout(16000);
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e);
  console.log("error", e);
});
p.on("console", (msg) => {
  if (["warning", "error"].includes(msg.type()))
    console.log(msg.text().slice(0, 240));
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push([r.status(), r.url()]);
});
p.on("requestfailed", (r) => console.log("failed", r.url().slice(0, 130)));
const click = async (s) =>
  p.getByRole("button", { name: s, exact: true }).last().click();
const screenshot = async (name) =>
  p.screenshot({ path: "/tmp/" + name + ".jpg", quality: 90, fullPage: true });
try {
  await p.goto(base);
  await p.waitForSelector(".hero");
  await p.evaluate(() => document.fonts.ready);
  await screenshot("home");
  assert(
    await p
      .locator(".brand img")
      .first()
      .evaluate((img) => img.naturalWidth > 0),
  );
  await click("Try demo");
  await click("Play dialogue · 1/4");
  await click("Next line · 2/4");
  await click("Next line · 3/4");
  await p
    .getByText("I need proof of enrollment.", { exact: true })
    .first()
    .waitFor();
  await screenshot("demo");
  await click("Silent room");
  await click("Visual cues");
  await p.getByText("Door knock", { exact: true }).waitFor();
  await click("Face-to-Face");
  await click("Flip");
  assert(await p.locator(".rot").count());
  await p.goto(base + "#guardian");
  await click("Play sample");
  await p.locator(".center .hit").waitFor();
  console.log("AI result", await p.locator(".center .hit").innerText());
  await screenshot("guardian");
  await p.getByText("Demo ended").waitFor();
  await click("Start mic");
  await p.getByText("Listening", { exact: true }).waitFor();
  await p.locator(".center .hit").waitFor();
  console.log("Mic fixture", await p.locator(".center .hit").innerText());
  await click("Stop");
  await p.goto(base + "#history");
  await click("Clear");
  assert.equal(await p.locator(".hit").count(), 0);
  await p.goto(base + "#class");
  await click("Sample lecture");
  await p.getByLabel("Highlight").first().click();
  const down = p.waitForEvent("download");
  await click("TXT");
  const file = await down;
  console.log("Export", file.suggestedFilename());
  await file.saveAs("/tmp/notes.txt");
  await p.goto(base + "#talk");
  await p.getByLabel("Speech language").selectOption("1");
  await p.getByLabel("Message", { exact: true }).fill("Сәлеметсіз бе!");
  await click("Send text");
  assert((await p.locator(".sub").first().innerText()).includes("Hello!"));
  let sends = 0;
  await p.route("https://api.mymemory.translated.net/**", (route) => {
    sends++;
    return route.fulfill({
      json: {
        responseStatus: 200,
        responseData: { translatedText: "See you tomorrow." },
      },
    });
  });
  const typeSentence = async () => {
    await p.getByLabel("Message", { exact: true }).fill("Ертең кездесеміз.");
    await click("Send text");
  };
  await typeSentence();
  assert.equal(sends, 0);
  await p.getByRole("checkbox", { name: /MyMemory/ }).check();
  await typeSentence();
  await p.getByText("See you tomorrow.", { exact: false }).first().waitFor();
  assert.equal(sends, 1);
  await p.getByRole("checkbox", { name: /MyMemory/ }).uncheck();
  await p.goto(base + "#quick");
  await p.locator("aside .phrase").nth(3).click();
  await click("Settings");
  await p.locator("dialog input").nth(1).check();
  await p.keyboard.press("Escape");
  for (const width of [390, 320, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
    for (let lang = 0; lang < 3; lang++) {
      await p.getByLabel("Interface language").selectOption("" + lang);
      for (const name of [
        "home",
        "talk",
        "pair",
        "class",
        "quick",
        "universe",
        "demo",
        "guardian",
        "history",
      ]) {
        await p.evaluate((n) => {
          location.hash = n;
        }, name);
        await p.evaluate(
          () =>
            new Promise((res) =>
              requestAnimationFrame(() => requestAnimationFrame(() => res())),
            ),
        );
        assert.equal(
          await p.locator("html").getAttribute("lang"),
          ["en", "kk", "ru"][lang],
        );
        const w = await p.evaluate(() => document.documentElement.scrollWidth);
        if (w > width) {
          errors.push([width, lang, name, w]);
          console.log("overflow", width, lang, name, w);
        }
        if (lang === 1 && width === 390 && ["home", "demo"].includes(name))
          await screenshot("mobile" + name);
      }
    }
  }
  await p.goto(base + "#guardian");
  await p.context().clearPermissions();
  await p.evaluate(() => {
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: async () => {
        throw Error("Test permission denial");
      },
    });
  });
  await p.locator(".center button").first().click();
  await p.getByRole("alert").waitFor();
  console.log("Microphone rejection handled");
  assert.deepEqual(errors, []);
  console.log("PASS");
} catch (e) {
  await screenshot("failed");
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
}
