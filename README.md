# Qamqor AI — Beyond Sound

**Jas Qazaq · Bagdaulet · Otyrar College, Kazakhstan · Craftathon 2026**

[Open app](https://ostrends7-web.github.io/qamqor-ai/) · [Қазақша](https://ostrends7-web.github.io/qamqor-ai/?lang=kk) · [Guided demo](https://ostrends7-web.github.io/qamqor-ai/#demo) · [63-second video](https://ostrends7-web.github.io/qamqor-ai/Qamqor-Demo.mp4) · [Slides](https://ostrends7-web.github.io/qamqor-ai/Qamqor-Pitch.pdf)

A student at a busy reception desk can miss a room number. Qamqor puts a readable reply in front of both people on one phone. It is a browser prototype for deaf and hard-of-hearing people, with English, Kazakh and Russian interfaces.

![Qamqor overview](media/home.jpg)

## Try the project

1. Choose **Try demo**. Advance four scripted Kazakh lines at a college desk. The English captions are written translations. Flip the top panel to face the person across from you. **Silent room** is a separate illustrated simulation. Use Visual cues to reveal each source.
2. For a real conversation, open **Face-to-Face**. Choose the spoken language. Type or tap Listen in a supported browser. Allow mic access only with consent. Reply by typing and pressing the arrow. Speak uses an installed local voice if available. Tap again to stop. The upper panel shows the latest line.
3. Try **Қазақша**, then type “Менің атым Бағдаулет.” An English subtitle appears without a network translation request. For new KK/RU sentences, opt into MyMemory in the side panel *before* sending, or use the pencil to add English. On mobile the options appear below the transcript. MT denotes machine translation. Confirm important details with the other person.
4. **Sound Guardian → Play sample** plays an audible sound and runs the same YAMNet inference as live microphone mode. Try it with the volume low. Start mic listens while this view is open. Mic input is separate from speech transcription.
5. **Sound Universe** projects computed 3D particles onto a 2D canvas. Orb, Ocean and Galaxy react to level, not sound identity. Mic-off motion is decorative. No WebGL required.
6. In **Smart Classroom**, choose Sample lecture on an empty page, star a line, correct it, search and export TXT. Starred highlights come first. This is not a generated summary. Quick Speak also works without dictation. Custom quick phrases last until that view is closed.
7. **Sound History** shows up to 60 events in this tab, including clearly marked demo events. Preferences offers large text, reduced motion, high contrast, light mode and a session reset.

## Run locally

Serve the downloaded project root over HTTP. Do not double-click the HTML. For example, run this command and open http://localhost:8060/

    python -m http.server 8060 --bind 127.0.0.1

The compiled site, fonts, sample, model and WASM files are included. Use HTTPS on a phone, or localhost on the device itself. A LAN address over plain HTTP usually cannot access a microphone.

For development use Node 22.12+ or Node 24 and npm.

    npm ci
    npm run dev
    npm run build

Vite uses src/index.html. The build type-checks, prepares the model and runtime, regenerates site/ and writes the root index.html pointing to the same bundle. Rebuild before pushing source changes. Publish main / (root) through GitHub Pages. The root includes the video and pitch. Use the root server above to test those links. No API key is required.

## How detection works

An AudioWorklet sends mono samples at 16 kHz in non-overlapping 15,600-sample frames to MediaPipe AudioClassifier. The UI picks the first of the six leading YAMNet categories matching its nine supported groups and thresholds (0.42 for speech, 0.24 otherwise). A 2.5-second cooldown limits immediate repeats. Scores are model outputs, not calibrated reliability estimates. Each score belongs to an event at the displayed time. Frames can miss short sounds. This is **not a safety or emergency system**. Never rely on it in place of an alarm.

[Privacy and limitations](PRIVACY.md) · [Dependencies and credits](THIRD_PARTY_NOTICES.md)

## Validation

With the site served at localhost:8060, set CHROME to a Chromium executable and run npm test. URL can override the base URL. The Playwright script uses a simulated microphone, the bundled WAV file, a stub for the optional translation consent check and a forced permission rejection.

- Production build and Chromium smoke test passed. Eight views were checked for horizontal page overflow in three languages at 320, 390, 768, 1024 and 1440 CSS pixels. These are viewport tests, not physical devices.
- The generated dog-bark sample produced a barking label on file input and simulated microphone input. First observed model score on that clip was 85%. The two paths share one recording. This is not a real-world accuracy estimate.
- Tested screen rotation, the simulated room reveal, a built-in Kazakh subtitle, recording permission denial, action history and TXT export. One separate synthetic KK→EN API request returned an English translation.
- Still needs field testing with deaf and hard-of-hearing users, noisy environments, physical Android/iOS devices, installed Kazakh voices and live browser dictation. No sign-language translation, background monitoring or independent impact evaluation is claimed.

## Attribution

Bagdaulet selected the communication and environmental awareness problem, the multilingual audience and the requirement for English captions, and set up the project repository. The concept and plan preceded the build. This is a separate Craftathon implementation. No Tapish code or assets were reused.

ChatGPT / Codex provided substantial AI assistance with product planning, interface and logo design, translations, implementation, packaging, automated testing, documentation, the demo edit and pitch. Sound generated the sample effect and instrumental soundtrack. The YAMNet model is pretrained by Google. No original model training is claimed. The video uses captured app screens, a scripted bilingual dialogue and actual sample classification. It has English captions and music without narration.
