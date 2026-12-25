import fs from "node:fs";
import { createHash } from "node:crypto";
fs.mkdirSync("public/runtime", { recursive: true });
fs.cpSync("node_modules/@mediapipe/tasks-audio/wasm", "public/runtime", {
  recursive: true,
});
const path = "public/runtime/yamnet.tflite";
if (!fs.existsSync(path)) {
  if (fs.existsSync("site/runtime/yamnet.tflite"))
    fs.copyFileSync("site/runtime/yamnet.tflite", path);
  else {
    const r = await fetch(
      "https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite",
    );
    if (!r.ok) throw Error("Model download failed");
    fs.writeFileSync(path, Buffer.from(await r.arrayBuffer()));
  }
}
if (
  createHash("sha256").update(fs.readFileSync(path)).digest("hex") !==
  "4d8b4a53282dc83ef04e3e7dbc4fbc98082e34e44ed798e16c3a0cdd4c584faf"
)
  throw Error("Check the model integrity");

// Two chunks keep the unmodified CLI usable on hosts with a per-file size limit.
const wasm = fs.readFileSync("node_modules/espeak-ng/dist/espeak-ng.wasm");
const split = Math.ceil(wasm.length / 2);
fs.mkdirSync("public/voice", { recursive: true });
fs.copyFileSync(
  "node_modules/espeak-ng/dist/espeak-ng.js",
  "public/voice/espeak-ng.js",
);
fs.writeFileSync("public/voice/espeak-ng.0.wasm", wasm.subarray(0, split));
fs.writeFileSync("public/voice/espeak-ng.1.wasm", wasm.subarray(split));
