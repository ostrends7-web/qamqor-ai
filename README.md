# Qamqor AI • Two phones. One conversation.

**Jas Qazaq · Bagdaulet · Otyrar College, Kazakhstan · Craftathon 2026**

[Open the app](https://ostrends7-web.github.io/qamqor-ai/) · [Қазақша](https://ostrends7-web.github.io/qamqor-ai/?lang=kk) · [Watch the narrated demo](https://ostrends7-web.github.io/qamqor-ai/Qamqor-Demo.mp4) · [Pitch deck](https://ostrends7-web.github.io/qamqor-ai/Qamqor-Pitch.pdf) · [English captions](https://ostrends7-web.github.io/qamqor-ai/Qamqor.vtt)

When a class changes rooms, missing a single number can mean missing the lesson. Qamqor helps deaf and hard-of-hearing students and staff exchange a short message, see an English subtitle, flag a room number and confirm what they understood. Try the **campus demo** for a walkthrough on one device.

**For the two-phone demo** [download the Wi-Fi kit](https://github.com/ostrends7-web/qamqor-ai/archive/refs/heads/main.zip) and follow [START-KZ.txt](START-KZ.txt) or the steps below. The GitHub Pages version supports single-screen tools and optical QR messages. Live WebRTC pairing there is experimental. The included Node server is the tested option for two-way chat.

![Qamqor preview](media/home.jpg)

## Run the two-phone demo

Unzip the complete folder. Install Node.js 22+ on one laptop. No dependency installation is needed for the compiled preview. From this folder run `node preview.mjs --open` or use Start-Windows.cmd. Keep the terminal open. The local page is http://127.0.0.1:8177/?lang=kk#pair on the laptop. Use Ctrl+C to close it. The server listens on the network, so use a trusted private Wi-Fi network and test messages only.

1. Scan the laptop’s first-phone QR code or open its displayed LAN address on phone A. On a machine with multiple addresses, choose the Wi-Fi one. If needed, switch interface language via the header.
2. Create an invite **on phone A**, scan it using phone B and press Join. The one-time invitation expires after five minutes. On local HTTP, the phone’s regular camera can open the link, or a QR photo can be loaded inside the app.
3. On A add 204 to Watch words. Select Kazakh as your message language. Send “Қай кабинет?” and choose the room 204 reply on B. The student can read the English subtitle, play the message, confirm or ask for a repeat. The delivery receipt is automatic. Acknowledgement is a separate human action.
4. Keep both screens awake. The relay closes after 45 seconds of inactivity by either browser, an explicit exit or an hour total. The current browser may retain visible messages until you leave the view. If using a school network that blocks device-to-device traffic, choose a trusted private network.
5. Without a relay, use One message offline on both devices. Show a new QR for each text, photograph it within the other copy and read the decoded message. This optical option deliberately displays readable text and does not create a persistent chat.

You can also generate a portable Qamqor-Preview.html locally using the instructions below. The LAN server runs from the downloaded project. A static web host or file uses optional PeerJS Cloud signalling plus Google STUN for live pairing. A separate local PeerServer test reached signalling but never established the data channel here. Do not depend on that experimental mode. The single-file version needs a recent browser with gzip DecompressionStream, WASM SIMD for the sound sample and local file JavaScript enabled. Use the ZIP if a mobile document viewer blocks HTML.

## Accessibility and language

- English, Kazakh and Russian interface, larger text, higher contrast, reduced motion, light/dark themes. No app account is needed.
- Try demo advances a scripted campus dialogue in Kazakh with matching English subtitles and synthesized speech. Silent room is a separate simulation. The intro video is a narrated scenario using actual app screens. No real student testimony or field results are implied.
- Each of 39 phrases has audio in three languages. Custom speech first tries a local system voice, then a local eSpeak NG voice. Voice quality varies. Headphones, volume, autoplay policies and installed voices matter. Tap the speaker to initiate playback.
- Face-to-Face supports one screen, 180° rotation, typing and browser speech captions when supported. QR chat sends confirmed text. On untrusted HTTP origins phone microphones are frequently restricted. Use keyboard dictation or type. Live microphone functionality needs localhost or trusted HTTPS, permission, and browser language support.
- New unmatched text is sent to MyMemory only with permission. For QR chat, the sender may enable automatic English captions before sending. Recipient-initiated translation has a separate per-message control. Prepared lines translate locally. A machine translation can be wrong or unavailable. Verify numbers.
- Watch words flag whole words and numbers in new text and received QR messages. Optional haptics on supported devices. Sound Guardian uses separate opt-in vibration for non-speech matches. In Smart Classroom, edit and star captions, then export text. Highlights are extracted, not AI summaries.
- Sound Guardian uses short AudioWorklet windows at 16 kHz, MediaPipe and a pretrained YAMNet classifier. Nine groups, threshold 0.42 for speech and 0.24 for the others, and a 2.5-second repeat delay. The spectrum graphics react to sound level. Treat a match as a clue. Sounds can be missed. Never rely on this prototype for emergencies.
- Offline caching starts after the initial full load on supported secure origins. A local offline copy or local Wi-Fi server still works without this cache. Online dictation, remote translation and WebRTC signalling need connectivity.

## Rebuild and verify

Use Node 22.12+ and npm. Run `npm ci`, then `npm run build`. This type-checks, builds site/, writes the top-level page and creates the offline cache manifest in sw.js. The script named tools/publish.mjs only writes **local** files. It performs no remote publication. `node tools/standalone.mjs` creates the optional single file. If using a static server, serve this folder at its root. Development mode is `npm run dev`. The LAN test must use the included preview server.

Set CHROME to a Chromium executable as needed. For `npm test`, run `LOCAL_ONLY=1 PORT=8060 node preview.mjs` in a separate terminal on macOS/Linux, serve the compiled root at localhost port 8060 on Windows, or set URL. Run `node tests/pair.mjs` with port 8177 free and `node tests/offline.mjs` with port 8137 free. For the standalone edition run `node tests/file.mjs /path/to/Qamqor-Preview.html`.

The automated Chromium runs exercised 9 views at 5 widths in 3 languages, a model sample and simulated mic, denied permissions, QR decoding and bidirectional LAN relay in two isolated browser contexts, acknowledgement and repeat, rejection of a third device, keyword cues, opt-in translation with a stub, offline photo QR, spoken sample playback, custom Kazakh speech, offline cache reload and offline classifier. The dog clip score is one observation, not model accuracy. Device haptics, real camera capture, live dictation on physical phones, public peer-to-peer connectivity and real user outcomes remain unverified. See [privacy](PRIVACY.md) and [credits](THIRD_PARTY_NOTICES.md).

## Contribution

Bagdaulet chose the accessibility problem, languages and feature direction, including the QR conversation and confirmation workflow. ChatGPT / Codex contributed substantially to planning, design, implementation, generated imagery, documentation, QA, video and pitch. Existing Qamqor features and the earlier generated sample and music were retained from the first Craftathon iteration. The project concept preceded the build period. No Tapish code is used. The team did not train YAMNet or the voice models.
