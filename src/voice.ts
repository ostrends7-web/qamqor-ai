import { useEffect, useRef } from "react";
import { phrases, key, codes } from "./core";
import { resource } from "./hearing";
import type { Props } from "./Talk";
export function phraseId(s: string, l: number) {
  return phrases.findIndex((row) => key(row[l]) === key(s));
}
async function loadEngine() {
  const parts = await Promise.all(
    [0, 1].map(async (part) => {
      const response = await fetch(resource(`voice/espeak-ng.${part}.wasm`));
      if (!response.ok) throw new Error("Voice data unavailable");
      return new Uint8Array(await response.arrayBuffer());
    }),
  );
  const wasm = new Uint8Array(parts[0].length + parts[1].length);
  wasm.set(parts[0]);
  wasm.set(parts[1], parts[0].length);
  return wasm;
}

export function useSpeak(l: number, notify: Props["notify"], t: Props["t"]) {
  const activeCtx = useRef<AudioContext | null>(null);
  const current = useRef(""),
    generation = useRef(0),
    player = useRef<HTMLAudioElement | null>(null);
  function stop() {
    generation.current++;
    if (activeCtx.current?.state && activeCtx.current.state !== "closed")
      void activeCtx.current.close();
    activeCtx.current = null;
    current.current = "";
    player.current?.pause();
    window.speechSynthesis?.cancel();
  }
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return stop;
  }, []);
  return function speak(text: string, lang = l, force = false) {
    const tag = lang + ":" + text,
      same = current.current === tag;
    stop();
    if (!text || (same && !force)) return;
    current.current = tag;
    const run = generation.current;
    const done = () => {
      if (run === generation.current) current.current = "";
    };
    const fail = () => {
      if (run === generation.current) {
        done();
        notify(
          t(
            "No compatible voice. Try a recorded phrase or install a system voice.",
            "Бұл тілдің дауысы жоқ. Дайын сөзді таңда немесе құрылғыға дауыс орнат.",
            "Нет голоса для этого языка. Выберите готовую фразу или установите голос.",
          ),
        );
      }
    };
    const fallback = async () => {
      if (run !== generation.current) return;
      let ctx: AudioContext | undefined;
      try {
        ctx = new AudioContext();
        activeCtx.current = ctx;
        void ctx.resume().catch(() => {});
        const path = resource("voice/espeak-ng.js");
        const [cli, bin] = await Promise.all([
          import(/* @vite-ignore */ path),
          loadEngine(),
        ]);
        if (run !== generation.current) return;
        const files = await cli.default({
          // The offline module has a blob URL. Supply a virtual name so the CLI
          // does not resolve a relative URL against it. All bytes come from bin.
          locateFile: () => "espeak-ng.wasm",
          wasmBinary: bin,
          arguments: [
            "-w",
            "speech.wav",
            "-v",
            ["en-us", "kk", "ru"][lang],
            "-s",
            "148",
            "--",
            text.slice(0, 1000),
          ],
        });
        const wav = files.FS.readFile("speech.wav");
        const buffer = await ctx.decodeAudioData(new Uint8Array(wav).buffer);
        if (run !== generation.current) return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.onended = () => {
          if (run === generation.current) {
            done();
            void ctx?.close();
            activeCtx.current = null;
          }
        };
        if (ctx.state === "suspended") {
          void ctx.close();
          const audio = (player.current ??= new Audio());
          const url = URL.createObjectURL(
            new Blob([new Uint8Array(wav)], { type: "audio/wav" }),
          );
          audio.src = url;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            done();
          };
          await audio.play();
        } else src.start();
      } catch {
        if (ctx && ctx.state !== "closed") void ctx.close();
        fail();
      }
    };
    function system() {
      if (run !== generation.current) return;
      const engine = window.speechSynthesis;
      if (!engine) return void fallback();
      const read = () => {
        if (run !== generation.current) return;
        const choices = engine
          .getVoices()
          .filter(
            (v) =>
              v.localService && v.lang.slice(0, 2) === codes[lang].slice(0, 2),
          );
        if (!choices.length) return void fallback();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = choices[0].lang;
        utter.voice = choices[0];
        utter.rate = 0.96;
        utter.onend = done;
        utter.onerror = () => void fallback();
        engine.speak(utter);
      };
      read();
    }
    const i = phraseId(text, lang);
    if (i < 0) return system();
    const a = (player.current ??= new Audio());
    a.onended = done;
    a.src = resource("say/" + lang + "-" + i + ".mp3");
    a.play().catch(system);
  };
}
