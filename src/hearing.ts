import { pick } from "./core";
import type { AudioClassifier } from "@mediapipe/tasks-audio";
let model: Promise<AudioClassifier> | undefined;
export const resource = (file: string) =>
  (window as any).packed?.[file] ||
  new URL(
    (import.meta.env.DEV ? "./" : "../") + file,
    import.meta.env.DEV ? document.baseURI : import.meta.url,
  ).href;
const runtime = resource("runtime/");
export function classifier() {
  return (model ??= (async () => {
    const pack = (window as any).packed;
    const { AudioClassifier, FilesetResolver } =
      await import("@mediapipe/tasks-audio");
    const files = pack
      ? {
          wasmLoaderPath: pack["runtime/audio_wasm_internal.js"],
          wasmBinaryPath: pack["runtime/audio_wasm_internal.wasm"],
        }
      : await FilesetResolver.forAudioTasks(runtime.slice(0, -1));
    return AudioClassifier.createFromOptions(files, {
      baseOptions: {
        modelAssetPath:
          pack?.["runtime/yamnet.tflite"] || runtime + "yamnet.tflite",
      },
      maxResults: 6,
    });
  })().catch((e) => {
    model = undefined;
    throw e;
  }));
}
export function predict(model: AudioClassifier, pcm: Float32Array) {
  const cats =
    model.classify(pcm, 16000)[0]?.classifications[0]?.categories ?? [];
  return pick(cats);
}
// Worklet produces consecutive 0.975 second windows, independent of UI frame rate.
export async function monitor(
  ctx: AudioContext,
  stream: MediaStream,
  onData: (data: Float32Array) => void,
) {
  await ctx.audioWorklet.addModule(new URL("./input.js", import.meta.url));
  if (ctx.state === "closed") return;
  const source = ctx.createMediaStreamSource(stream);
  const node = new AudioWorkletNode(ctx, "qamqor-input");
  node.port.onmessage = (e) => onData(e.data);
  source.connect(node).connect(ctx.destination);
}
