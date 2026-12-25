# Third-party components

- React, React DOM and Scheduler (MIT) — see licenses/React.txt.
- Lucide React icons (ISC and related icon notices) — see licenses/Lucide.txt.
- Manrope variable typeface via Fontsource (SIL OFL 1.1) — see licenses/Manrope.txt.
- [MediaPipe](https://github.com/google-ai-edge/mediapipe), including its JavaScript and WASM runtime, and [YAMNet](https://github.com/tensorflow/models/tree/master/research/audioset/yamnet) by Google / TensorFlow Authors. Apache License 2.0 in licenses/Apache-2.0.txt. Pretrained AudioSet classes are mapped to nine UI groups in src/core.ts. The unchanged model comes from https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite. No training recordings are distributed.
- Web Audio and Web Speech are browser APIs. Optional translation uses [MyMemory](https://mymemory.translated.net/doc/spec.php).
- Vite, TypeScript, Prettier and Playwright are development tools. See package-lock.json for exact package versions.
- Illustrative dog sound and video music generated with Sound. The illustrated room and particle visualization are scripted graphics. For AI use and testing scope see README.md.

## QR conversations and voice

- PeerJS, peerjs-js-binarypack, webrtc-adapter, sdp, eventemitter3, tweetnacl, qrcode.react, jsQR and the PNG decoder for tests. Their notices are in licenses/.
- Original symbol and campus artwork generated with ChatGPT image generation. No student photograph, interview or endorsement is represented.
- Synthesized phrase audio and narration were produced locally with Piper, using the [Piper voice collection](https://huggingface.co/rhasspy/piper-voices). The MP3s contain synthesized readings of our script, normalized and encoded with FFmpeg. Model cards are included. Thanks to IS2AI / ISSAI KazakhTTS and KazakhTTS2 contributors (kk_KZ-issai-high), [LibriTTS-R contributors](https://www.openslr.org/141/) (en_US-libritts_r-medium), and OHF Voice (ru_RU-denis-medium). See [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for the attribution terms for Kazakh and English datasets. Russian dataset identified as CC0 in the supplied model card. Piper and voice models are not redistributed here.
- Unmodified eSpeak NG 1.0.2 browser CLI distribution under public/voice and site/voice, invoked with local text when no local system voice is present. [Distribution, corresponding source links and build instructions](https://github.com/ianmarmour/espeak-ng.js), [upstream eSpeak NG](https://github.com/espeak-ng/espeak-ng). GPL-3.0-or-later terms in licenses/espeak-ng.txt. The two numbered .wasm chunks are concatenated in order in memory. Together they are byte-identical to the distributed module. See tools/runtime.mjs for packaging and src/voice.ts for loading. The original [npm package](https://www.npmjs.com/package/espeak-ng/v/1.0.2) is pinned in package-lock.json. The package license is included in [licenses/espeak-ng.txt](licenses/espeak-ng.txt).
