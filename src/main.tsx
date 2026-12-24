import { Room } from "./Room";
import { resource } from "./hearing";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Film,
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
import Orb from "./Orb";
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
];
const route = () => Math.max(0, names.indexOf(location.hash.slice(1)));
function App() {
  const [room, setRoom] = useState(false);
  const [page, setPage] = useState(route),
    [l, setL] = useState(
      Math.max(
        0,
        langs.indexOf(new URLSearchParams(location.search).get("lang") || ""),
      ),
    ),
    [open, setOpen] = useState(false),
    [settings, setSettings] = useState(false),
    [light, setLight] = useState(false),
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
  const title =
    page === 7
      ? t("Interactive demo", "Интерактивті демо", "Интерактивное демо")
      : tools[page][l];
  const props = { l, t, notify };
  const logo = (
    <button className="brand" onClick={() => go(0)}>
      <img src={resource("icon.svg")} alt="" />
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
        {!page ? (
          <>
            <section className="hero">
              <div className="art">
                <Orb still={still} />
              </div>
              <div className="heroText">
                <div className="eyebrow">
                  <AudioLines />{" "}
                  {t("Beyond sound", "Дыбыс әлемі", "За пределами звука")}
                </div>
                <h1>
                  {t("See sound.", "Дыбысты көр.", "Увидеть звук.")}
                  <br />
                  <span>
                    {t("Stay connected.", "Бірге бол.", "Быть на связи.")}
                  </span>
                </h1>
                <p>
                  {t(
                    "Live captions, visual sound alerts and classroom notes in one accessible workspace.",
                    "Субтитр, дыбыс туралы ескертулер және сабақ жазбалары бір жерде.",
                    "Субтитры, визуальные оповещения и конспекты занятий в одном месте.",
                  )}
                </p>
                <div className="row wrap">
                  <button className="primary" onClick={() => go(1)}>
                    {t("Start conversation", "Сөйлесу", "Начать диалог")}
                    <ArrowRight />
                  </button>
                  <button className="glass" onClick={() => go(7)}>
                    <Play />
                    {t("Try demo", "Демо", "Демо")}
                  </button>
                </div>
              </div>
            </section>
            <div className="row spread toolhead">
              <h2>{t("Your tools", "Құралдар", "Инструменты")}</h2>
              <small>
                <MicOff />
                {t("Microphone off", "Микрофон өшірулі", "Микрофон выключен")}
              </small>
            </div>
            <div className="cards">
              {tools.slice(1).map((item, i) => {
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
            {page === 7 && room ? (
              <Room {...props} />
            ) : page === 1 || page === 4 || page === 7 ? (
              <Talk
                key={page}
                {...props}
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
        {page === 0 && import.meta.env.PROD && (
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
createRoot(document.getElementById("root")!).render(<App />);
