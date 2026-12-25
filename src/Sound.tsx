import { useEffect, useRef, useState } from "react";
import {
  Mic,
  Play,
  Square,
  History,
  AudioLines,
  Dog,
  Baby,
  DoorOpen,
  PhoneCall,
  BellRing,
  Hand,
  Car,
  Siren,
  Trash2,
} from "lucide-react";
import { buzz } from "./Signals";
import { events } from "./core";
import { classifier, monitor, predict, resource } from "./hearing";
import type { Props } from "./Talk";
import Orb from "./Orb";
export type Hit = {
  kind: number;
  score: number;
  time: number;
  sample: boolean;
};
const icons = [
  AudioLines,
  Hand,
  DoorOpen,
  Dog,
  Baby,
  Siren,
  BellRing,
  Car,
  PhoneCall,
];
function Badge({ hit, l }: { hit: Hit; l: number }) {
  const Icon = icons[hit.kind];
  return (
    <div className="hit">
      <Icon />
      <strong>{events[hit.kind][l]}</strong>
      <small>
        {hit.sample ? "DEMO · " : ""}
        {new Date(hit.time).toLocaleTimeString()} ·{" "}
        {Math.round(hit.score * 100)}%
      </small>
    </div>
  );
}
export function Sound({
  l,
  t,
  notify,
  page,
  hits,
  setHits,
  still,
  go,
}: Props & {
  page: number;
  hits: Hit[];
  setHits: React.Dispatch<React.SetStateAction<Hit[]>>;
  still: boolean;
  go: (i: number) => void;
}) {
  const [phase, setPhase] = useState(""),
    [level, setLevel] = useState(0),
    [last, setLast] = useState<Hit>(),
    [mode, setMode] = useState(0),
    [err, setErr] = useState(false),
    [vibe, setVibe] = useState(false);
  const active = useRef(0),
    ctx = useRef<AudioContext | null>(null),
    stream = useRef<MediaStream | null>(null);
  function stop() {
    ++active.current;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    void ctx.current?.close();
    ctx.current = null;
    setPhase("");
    setLevel(0);
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  async function start(sample: boolean) {
    stop();
    setErr(false);
    setLast(undefined);
    setPhase("loading");
    const run = active.current,
      current = () => run === active.current;
    function fail(e: unknown) {
      if (current()) {
        console.warn(e);
        stop();
        setErr(true);
      }
    }
    try {
      const ac = (ctx.current = new AudioContext({ sampleRate: 16000 }));
      await ac.resume();
      if (!current()) return;
      const model = page === 2 ? await classifier() : null;
      if (!current()) return;
      let previous: Hit | undefined;
      const inspect = (data: Float32Array) => {
        if (!current() || !model) return;
        try {
          const p = predict(model, data);
          if (!p) return;
          const time = Date.now();
          if (previous?.kind === p.kind && time - previous.time < 2500) return;
          const hit = { ...p, time, sample };
          previous = hit;
          setLast(hit);
          setHits((h) => [hit, ...h].slice(0, 60));
          if (vibe && p.kind !== 0) buzz();
        } catch (e) {
          fail(e);
        }
      };
      const analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      const wave = new Float32Array(analyser.fftSize);
      const tick = () => {
        if (!current()) return;
        analyser.getFloatTimeDomainData(wave);
        setLevel(
          Math.min(
            1,
            Math.sqrt(wave.reduce((s, a) => s + a * a, 0) / wave.length) * 5,
          ),
        );
        requestAnimationFrame(tick);
      };
      if (sample) {
        const file = await fetch(resource("demo.wav"));
        const audio = await ac.decodeAudioData(await file.arrayBuffer());
        if (!current()) return;
        const src = ac.createBufferSource();
        src.buffer = audio;
        src.connect(analyser).connect(ac.destination);
        src.onended = () => {
          if (current()) {
            stop();
            setPhase("done");
          }
        };
        setPhase("sample");
        src.start();
        tick();
        const samples = audio.getChannelData(0);
        for (let i = 0; i + 15600 <= samples.length; i += 15600)
          setTimeout(
            () => inspect(samples.slice(i, i + 15600)),
            (i + 15600) / 16 - 50,
          );
      } else {
        const mic = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false },
          video: false,
        });
        if (!current()) {
          mic.getTracks().forEach((t) => t.stop());
          return;
        }
        stream.current = mic;
        mic.getAudioTracks()[0].onended = () => fail("mic disconnected");
        ac.createMediaStreamSource(mic).connect(analyser);
        if (model) await monitor(ac, mic, inspect);
        if (current()) {
          setPhase("mic");
          tick();
        }
      }
    } catch (e) {
      fail(e);
    }
  }
  const busy = !!phase && phase !== "done";
  const history = (
    <>
      {hits.length ? (
        <div className="history">
          {hits.map((hit, i) => (
            <Badge hit={hit} l={l} key={i} />
          ))}
        </div>
      ) : (
        <p>
          {t(
            "No sounds logged yet.",
            "Дыбыс әлі тіркелмеді.",
            "Событий пока нет.",
          )}
        </p>
      )}
    </>
  );
  if (page === 6)
    return (
      <section className="panel">
        <div className="row spread">
          <button className="primary" onClick={() => go(2)}>
            <Mic />
            Sound Guardian
          </button>
          <button className="soft" onClick={() => setHits([])}>
            <Trash2 />
            {t("Clear", "Өшіру", "Очистить")}
          </button>
        </div>
        {history}
      </section>
    );
  return (
    <div className="workspace">
      <section className="panel center">
        <div className="stage">
          <Orb mode={mode} level={level} still={still} />
          <span className="tag">
            {phase === "loading"
              ? t("Starting…", "Қосылуда…", "Запуск…")
              : phase === "sample"
                ? "DEMO"
                : phase === "mic"
                  ? t("Listening", "Тыңдауда", "Слушаю")
                  : phase === "done"
                    ? t("Demo ended", "Демо бітті", "Демо завершено")
                    : t("Mic off", "Микрофон өшірулі", "Микрофон выключен")}
          </span>
        </div>
        {page === 3 ? (
          <div className="row wrap">
            {["Orb", "Ocean", "Galaxy"].map((s, i) => (
              <button
                key={s}
                onClick={() => setMode(i)}
                className={"soft " + (mode === i ? "on" : "")}
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          <div aria-live="polite">
            {last ? (
              <Badge l={l} hit={last} />
            ) : (
              <p>
                {phase === "done"
                  ? t("No clear match", "Анықталмады", "Нет совпадения")
                  : t(
                      "Watch here for possible matches",
                      "Болжам осында шығады",
                      "Здесь появятся совпадения",
                    )}
              </p>
            )}
          </div>
        )}
        {err && (
          <p role="alert">
            {t(
              "Could not start. Check the microphone, network and browser. Try the sample.",
              "Іске қосылмады. Микрофон, интернет пен браузерді тексер. Үлгіні қолданып көр.",
              "Проверьте микрофон, сеть и браузер. Попробуйте пример.",
            )}
          </p>
        )}
        <div className="row wrap">
          {busy ? (
            <button className="stop" onClick={stop}>
              <Square />
              {t("Stop", "Тоқтату", "Стоп")}
            </button>
          ) : (
            <>
              <button className="primary" onClick={() => start(false)}>
                <Mic />
                {t("Start mic", "Микрофонды қос", "Включить микрофон")}
              </button>
              <button className="soft" onClick={() => start(true)}>
                <Play />
                {t("Play sample", "Үлгіні қос", "Пример звука")}
              </button>
            </>
          )}
        </div>
      </section>
      <aside className="panel">
        {page === 2 ? (
          <>
            <h3>
              <History />
              {t("Recent sounds", "Соңғы дыбыстар", "Недавние звуки")}
            </h3>
            {history}
            <button className="soft" onClick={() => go(6)}>
              {t("View history", "Тарихты ашу", "Вся история")}
            </button>
            <small>
              {t(
                "YAMNet runs on this device. Scores show model confidence. Sounds can be missed or mislabeled. Never rely on this prototype for emergencies.",
                "YAMNet құрылғыда жұмыс істейді. Пайыз модельдің сенімін көрсетеді. Дыбысты өткізіп алуы немесе қателесуі мүмкін. Төтенше жағдайда бұған сеніп қалма.",
                "YAMNet работает на устройстве. Проценты показывают уверенность модели. Возможны пропуски и ошибки. Не полагайтесь на прототип в экстренной ситуации.",
              )}
            </small>
            {"vibrate" in navigator && (
              <label>
                <input
                  type="checkbox"
                  checked={vibe}
                  disabled={busy}
                  onChange={(e) => setVibe(e.target.checked)}
                />
                {t(
                  "Vibrate for sounds except speech",
                  "Сөзден басқа дыбысқа діріл қосу",
                  "Вибрация для звуков, кроме речи",
                )}
              </label>
            )}
            {"vibrate" in navigator ? (
              <button
                className="soft"
                onClick={() =>
                  notify(
                    buzz()
                      ? t(
                          "Vibration requested",
                          "Діріл сұрауы жіберілді",
                          "Запрос отправлен",
                        )
                      : t(
                          "Vibration unavailable",
                          "Діріл қолжетімсіз",
                          "Нет вибрации",
                        ),
                  )
                }
              >
                {t("Test vibration", "Дірілді сынау", "Проверить вибрацию")}
              </button>
            ) : (
              <small>
                {t(
                  "This browser only supports visual alerts.",
                  "Браузер тек экрандағы белгіні қолдайды.",
                  "Только визуальные уведомления.",
                )}
              </small>
            )}
            <small>{events.map((e) => e[l]).join(" · ")}</small>
          </>
        ) : (
          <>
            <h2>
              {t("Sound in motion", "Дыбыс қозғалысы", "Звук в движении")}
            </h2>
            <p>
              {t(
                "Switch shapes. Your sound changes the particle field. With the mic off the animation is decorative.",
                "Пішінді ауыстыр. Дыбысың бөлшектерді қозғайды. Микрофон өшірулі кезде жай анимация көрсетіледі.",
                "Выберите форму. Громкость меняет движение частиц. При выключенном микрофоне это анимация.",
              )}
            </p>
            <meter value={level} min="0" max="1" aria-label="Level" />
          </>
        )}
        <small>
          {t(
            "Sample audio plays aloud. No raw microphone recording is saved.",
            "Үлгі дауыстап ойнатылады. Микрофон жазбасы сақталмайды.",
            "Пример звучит вслух. Аудио с микрофона не сохраняется.",
          )}
        </small>
      </aside>
    </div>
  );
}
