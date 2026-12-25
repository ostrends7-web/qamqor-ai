import { Room } from "./Room";
import { resource } from "./hearing";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Film,
  QrCode,
  Volume2,
  LayoutGrid,
  MessagesSquare,
  AudioLines,
  Orbit,
  GraduationCap,
  MessageCircleMore,
  History,
  ArrowUpRight,
  ArrowRight,
  Play,
  Settings2,
  X,
  Menu,
  ShieldCheck,
  Globe2,
  MicOff,
  Check,
  Sun,
  Moon,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { tools, desc, langs, type Line } from "./core";
import { Talk, Quick } from "./Talk";
import { Pair } from "./Pair";
import { Cue, useSignals } from "./Signals";
import { useSpeak } from "./voice";
import { phrases } from "./core";
import "./fresh.css";
import { Sound, type Hit } from "./Sound";
const icons = [
  LayoutGrid,
  MessagesSquare,
  AudioLines,
  Orbit,
  GraduationCap,
  MessageCircleMore,
  History,
];
const names = [
  "home",
  "talk",
  "guardian",
  "universe",
  "class",
  "quick",
  "history",
  "demo",
  "pair",
];
const route = () =>
  Math.max(0, names.indexOf(location.hash.slice(1).split("=")[0]));
function App() {
  const [room, setRoom] = useState(false);
  const [pairHash,setPairHash]=useState(location.hash)
  const [page, setPage] = useState(route),
    [l, setL] = useState(
      Math.max(
        0,
        langs.indexOf(new URLSearchParams(location.search).get("lang") || ""),
      ),
    ),
    [open, setOpen] = useState(false),
    [settings, setSettings] = useState(false),
    [light, setLight] = useState(true),
    [large, setLarge] = useState(false),
    [still, setStill] = useState(
      matchMedia("(prefers-reduced-motion:reduce)").matches,
    ),
    [contrast, setContrast] = useState(false),
    [toast, setToast] = useState("");
  const [talk, setTalk] = useState<Line[]>([]),
    [notes, setNotes] = useState<Line[]>([]),
    [demo, setDemo] = useState<Line[]>([]),
    [hits, setHits] = useState<Hit[]>([]);
  const dlg = useRef<HTMLDialogElement>(null);
  const t = (...s: string[]) => s[l],
    notify = setToast;
  function go(i: number) {
    location.hash = names[i];
    setOpen(false);
  }
  useEffect(() => {
    const change = () => {
      setPairHash(location.hash)
      speak("");
      setRoom(false);
      setPage(route());
      window.speechSynthesis?.cancel();
      window.scrollTo(0, 0);
      setOpen(false);
    };
    window.speechSynthesis?.getVoices();
    window.addEventListener("hashchange", change);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = langs[l];
    document.documentElement.style.fontSize = large ? "19px" : "16px";
  }, [l, large]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 4600);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (settings) dlg.current?.showModal();
    else dlg.current?.close();
  }, [settings]);
  const s = useSignals();
  const speak = useSpeak(l, notify, t);
  const pairTitle = t("QR chat", "QR чат", "QR-чат");
  const title =
    page === 8
      ? pairTitle
      : page === 7
        ? t("Interactive demo", "Интерактивті демо", "Интерактивное демо")
        : tools[page][l];
  const props = { l, t, notify };
  useEffect(() => {
    if (page !== 0) speak("");
  }, [page]);
  const logo = (
    <button className="brand" onClick={() => go(0)}>
      <img src={resource("mark.webp")} alt="" />
      Qamqor <em>AI</em>
    </button>
  );
  const settingsButton = (
    <button
      className="soft"
      aria-label="Settings"
      onClick={() => setSettings(true)}
    >
      <Settings2 />
    </button>
  );
  return (
    <div
      className={
        "app " +
        (light ? "light " : "") +
        (still ? "still " : "") +
        (contrast ? "contrast" : "")
      }
    >
      {open && (
        <button
          className="shade"
          aria-label="Close"
          onClick={() => setOpen(false)}
        />
      )}
      <nav className={open ? "open" : ""}>
        {logo}
        <div className="eyebrow">
          {t("Workspace", "Жұмыс кеңістігі", "Пространство")}
        </div>
        <button
          className={"navitem hot " + (page === 8 ? "chosen" : "")}
          onClick={() => go(8)}
        >
          <QrCode />
          {pairTitle}
        </button>
        {tools.map((item, i) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              className={"navitem " + (page === i ? "chosen" : "")}
              onClick={() => go(i)}
            >
              <Icon />
              {item[l]}
            </button>
          );
        })}
        <footer>
          <button
            className="navitem"
            onClick={() => {
              setOpen(false);
              setSettings(true);
            }}
          >
            <Settings2 />
            {t("Preferences", "Баптаулар", "Настройки")}
          </button>
          <div className="signature">
            <span>JQ</span>
            <div>
              Jas Qazaq<small>Kazakhstan</small>
            </div>
          </div>
        </footer>
      </nav>
      <main>
        <header>
          <button
            className="soft hamb"
            onClick={() => setOpen(true)}
            aria-label="Menu"
          >
            <Menu />
          </button>
          <div className="mobile">{logo}</div>
          <strong>{title}</strong>
          <div className="row">
            <div className="locale">
              <Globe2 />
              <select
                aria-label="Interface language"
                value={l}
                onChange={(e) => {
                  setL(+e.target.value);
                  history.replaceState(
                    null,
                    "",
                    "?lang=" + langs[+e.target.value] + location.hash,
                  );
                }}
              >
                <option value={0}>EN</option>
                <option value={1}>KZ</option>
                <option value={2}>RU</option>
              </select>
            </div>
            <button
              className="soft theme"
              aria-label="Theme"
              onClick={() => setLight(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            {settingsButton}
          </div>
        </header>
        <Cue s={s} t={t} />
        {!page ? (
          <>
            <section className="hero">
              <div className="art">
                <img src={resource("campus.webp")} alt="" />
              </div>
              <div className="heroText">
                <div className="eyebrow">
                  <AudioLines />
                  {t(
                    "Qamqor • Live captions",
                    "Qamqor • Жанды субтитр",
                    "Qamqor • Субтитры",
                  )}
                </div>
                <h1>
                  {t("Two phones.", "Екі телефон.", "Два телефона.")}
                  <br />
                  <span>
                    {t("One conversation.", "Бір әңгіме.", "Один разговор.")}
                  </span>
                </h1>
                <p>
                  {t(
                    "Scan a code to share a conversation. Read a reply or play it aloud in your own time.",
                    "QR арқылы сөйлес. Жауапты экраннан оқы немесе дауыстап тыңда.",
                    "Соединитесь по QR-коду. Читайте ответы на экране или слушайте их вслух.",
                  )}
                </p>
                <div className="row wrap">
                  <button className="primary" onClick={() => go(8)}>
                    <QrCode />
                    {t(
                      "Connect phones",
                      "QR арқылы қосылу",
                      "Связать телефоны",
                    )}
                  </button>
                  <button className="glass" onClick={() => go(7)}>
                    <Play />
                    {t("Try demo", "Демо", "Демо")}
                  </button>
                </div>
              </div>
              <button
                className="soundTest"
                onClick={() => speak(phrases[38][l])}
              >
                <Volume2 />
                {t("Test voice", "Дауысты сынау", "Проверить голос")}
              </button>
            </section>
            <div className="row spread toolhead">
              <h2>{t("Your tools", "Құралдар", "Инструменты")}</h2>
              <small>
                <MicOff />
                {t("Microphone off", "Микрофон өшірулі", "Микрофон выключен")}
              </small>
            </div>
            <div className="cards">
              {[0, 1, 3, 4, 2, 5].map((i) => {
                const item = tools[i + 1];
                const Icon = icons[i + 1];
                return (
                  <button
                    key={i}
                    onClick={() => go(i + 1)}
                    className={"card c" + i}
                  >
                    <div className="row spread">
                      <div className="tile">
                        <Icon />
                      </div>
                      <ArrowUpRight />
                    </div>
                    <h3>{item[l]}</h3>
                    <p>{desc[i + 1][l]}</p>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <button className="back" onClick={() => go(0)}>
              ← {tools[0][l]}
            </button>
            <h2 className="subhead">{title}</h2>
            {page === 7 && (
              <div className="row wrap" style={{ marginBottom: 16 }}>
                <button
                  className={"soft " + (!room ? "on" : "")}
                  onClick={() => setRoom(false)}
                >
                  {tools[1][l]}
                </button>
                <button
                  className={"soft " + (room ? "on" : "")}
                  onClick={() => setRoom(true)}
                >
                  {t("Silent room", "Тыныш бөлме", "Тихая комната")}
                </button>
              </div>
            )}
            {page === 8 ? (
              <Pair key={pairHash} {...props} s={s} />
            ) : page === 7 && room ? (
              <Room {...props} />
            ) : page === 1 || page === 4 || page === 7 ? (
              <Talk
                key={page}
                {...props}
                s={s}
                classroom={page === 4}
                demo={page === 7}
                lines={page === 4 ? notes : page === 7 ? demo : talk}
                setLines={
                  page === 4 ? setNotes : page === 7 ? setDemo : setTalk
                }
              />
            ) : page === 5 ? (
              <Quick {...props} />
            ) : (
              <Sound
                key={page}
                {...props}
                page={page}
                hits={hits}
                setHits={setHits}
                go={go}
                still={still}
              />
            )}
            {page === 7 && (
              <button className="back" onClick={() => go(room ? 2 : 1)}>
                {tools[room ? 2 : 1][l]} →
              </button>
            )}
          </>
        )}
        <div className="foot">
          <ShieldCheck />
          {t(
            "Session only · Clear your data in Preferences",
            "Тек осы сеанс · Деректерді баптаулардан өшір",
            "Только сеанс · Очистка данных в настройках",
          )}
        </div>
        {page === 0 && !(window as any).packed && import.meta.env.PROD && (
          <div
            className="row wrap"
            style={{ justifyContent: "center", paddingBottom: 28 }}
          >
            <a
              className="soft"
              style={{ color: "var(--a)" }}
              href={resource("../Qamqor-Demo.mp4")}
            >
              <Film /> {t("Watch the demo", "Демоны көру", "Смотреть демо")}
            </a>
            <a
              className="soft"
              style={{ color: "var(--a)" }}
              href={resource("../Qamqor-Pitch.pdf")}
            >
              Pitch · PDF
            </a>
          </div>
        )}
      </main>
      <dialog ref={dlg} onClose={() => setSettings(false)}>
        <div className="panel">
          <div className="row spread">
            <h2>{t("Preferences", "Баптаулар", "Настройки")}</h2>
            <button
              className="soft"
              aria-label="Close"
              onClick={() => setSettings(false)}
            >
              <X />
            </button>
          </div>
          {(
            [
              [large, setLarge, t("Larger text", "Ірі мәтін", "Крупный текст")],
              [
                still,
                setStill,
                t("Reduce motion", "Қозғалысты азайту", "Меньше движения"),
              ],
              [
                contrast,
                setContrast,
                t("High contrast", "Жоғары контраст", "Высокая контрастность"),
              ],
              [light, setLight, t("Light mode", "Жарық режим", "Светлая тема")],
            ] as const
          ).map(([val, set, s]) => (
            <label key={s}>
              <input type="checkbox" checked={val} onChange={() => set(!val)} />
              {s}
            </label>
          ))}
          <p>
            {t(
              "Conversation, notes and history clear on reload. Export your notes first. Sound detection runs locally. Live speech recognition may use your browser’s servers.",
              "Бетті жаңартқанда әңгіме, жазба мен тарих өшеді. Алдымен жазбаны сақта. Дыбыс құрылғыда талданады. Сөйлеуді тану үшін браузер серверді қолдануы мүмкін.",
              "При обновлении страницы записи и история стираются. Сохраните конспект заранее. Звуки распознаются на устройстве. Речь может обрабатываться сервером браузера.",
            )}
          </p>
          <button
            className="soft"
            onClick={() => {
              if (
                confirm(
                  t(
                    "Erase all session data?",
                    "Сеанс деректері өшірілсін бе?",
                    "Очистить данные сеанса?",
                  ),
                )
              )
                location.reload();
            }}
          >
            {t("Clear session", "Сеансты тазарту", "Очистить сеанс")}
          </button>
        </div>
      </dialog>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
if (
  "serviceWorker" in navigator &&
  import.meta.env.PROD &&
  !(window as any).packed &&
  location.protocol !== "file:"
) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
createRoot(document.getElementById("root")!).render(<App />);
