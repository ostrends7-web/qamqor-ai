import { useState, useRef, useEffect } from "react";
import {
  Mic,
  Square,
  Volume2,
  ArrowUp,
  RotateCw,
  Trash2,
  Download,
  Star,
  Search,
  Pencil,
  Check,
  Clipboard,
  Languages,
  Play,
} from "lucide-react";
import {
  type Line,
  phrases,
  language,
  codes,
  translate,
  caption,
} from "./core";
export type Props = {
  l: number;
  t: (en: string, kk: string, ru: string) => string;
  notify: (s: string) => void;
};
let serial = 0;
function useSpeak(l: number, notify: Props["notify"], t: Props["t"]) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    return () => window.speechSynthesis?.cancel();
  }, []);
  return (s: string, lang = l) => {
    const synth = window.speechSynthesis;
    const fail = () => {
      setActive(false);
      notify(
        t(
          "Voice unavailable. Show the text instead.",
          "Дауыс жоқ. Мәтінді көрсет.",
          "Голос недоступен. Покажите текст.",
        ),
      );
    };
    if (!synth) return fail();
    synth.cancel();
    if (active) {
      setActive(false);
      return;
    }
    const list = synth.getVoices();
    const voice = list.find(
      (x) => x.lang.slice(0, 2) === codes[lang].slice(0, 2) && x.localService,
    );
    if (!voice) return fail();
    const u = new SpeechSynthesisUtterance(s);
    u.voice = voice;
    u.lang = voice.lang;
    u.onend = () => setActive(false);
    u.onerror = fail;
    setActive(true);
    synth.speak(u);
  };
}
function Sub({
  line,
  t,
  update,
}: {
  line: Line;
  t: Props["t"];
  update: (item: Line) => void;
}) {
  const [edit, setEdit] = useState(false);
  if (!line.lang) return null;
  return (
    <div className="sub" lang="en">
      <b>EN</b>
      {edit ? (
        <input
          autoFocus
          aria-label="English subtitle"
          value={line.en}
          onChange={(e) => update({ ...line, auto: false, en: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") setEdit(false);
          }}
        />
      ) : (
        <span>
          {line.en ||
            t(
              "Add English subtitle",
              "Ағылшынша субтитр қос",
              "Добавить английский перевод",
            )}
          {line.auto ? " · MT" : ""}
        </span>
      )}
      <button
        className="mini"
        aria-label="Edit English subtitle"
        onClick={() => setEdit(!edit)}
      >
        {edit ? <Check /> : <Pencil />}
      </button>
    </div>
  );
}
export function Talk({
  l,
  t,
  notify,
  classroom,
  lines,
  setLines,
  demo = false,
}: {
  classroom: boolean;
  lines: Line[];
  setLines: React.Dispatch<React.SetStateAction<Line[]>>;
  demo?: boolean;
} & Props) {
  const [lang, setLang] = useState(demo ? 1 : l),
    [text, setText] = useState(""),
    [listen, setListen] = useState(false),
    [live, setLive] = useState(""),
    [rot, setRot] = useState(false),
    [search, setSearch] = useState(""),
    [mt, setMt] = useState(false),
    [step, setStep] = useState(0),
    [error, setError] = useState("");
  const rec = useRef<any>(null),
    requests = useRef(new Set<AbortController>()),
    box = useRef<HTMLDivElement>(null);
  const speak = useSpeak(lang, notify, t);
  const stop = () => {
    const r = rec.current;
    rec.current = null;
    r?.abort();
    setListen(false);
    setLive("");
  };
  const abort = () => {
    requests.current.forEach((c) => c.abort());
    requests.current.clear();
  };
  useEffect(() => {
    if (!demo) {
      stop();
      setLang(l);
    }
  }, [l]);
  useEffect(() => {
    const off = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", off);
    return () => {
      stop();
      abort();
      document.removeEventListener("visibilitychange", off);
    };
  }, []);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines.length, live]);
  const update = (a: Line) =>
    setLines((all) => all.map((x) => (x.id === a.id ? a : x)));
  function add(value: string, own = false, code = lang) {
    const s = value.trim();
    if (!s) return;
    const row: Line = {
      id: ++serial,
      lang: code,
      text: s,
      own,
      en: caption(s, code),
    };
    setLines((prev) => [...prev, row]);
    if (own) setText("");
    if (row.en || !mt || demo) return;
    const c = new AbortController();
    requests.current.add(c);
    const timeout = setTimeout(() => c.abort(), 13000);
    translate(s, code, c.signal)
      .then((en) =>
        setLines((old) =>
          old.map((x) =>
            x.id === row.id && !x.en ? { ...x, en, auto: true } : x,
          ),
        ),
      )
      .catch(() => {
        if (requests.current.has(c))
          notify(
            t(
              "Translation failed. Add English with the pencil.",
              "Аударма жоқ. Қарындашты басып, ағылшынша жаз.",
              "Перевод недоступен. Добавьте его вручную.",
            ),
          );
      })
      .finally(() => {
        clearTimeout(timeout);
        requests.current.delete(c);
      });
  }
  const failed = t(
    "Live captions unavailable. Check the microphone, browser and language, or type below.",
    "Сөйлеуді тану қолжетімсіз. Микрофонды, браузерді, тілді тексер немесе мәтін жаз.",
    "Распознавание недоступно. Проверьте микрофон, браузер и язык или введите текст.",
  );
  function start() {
    setError("");
    if (listen) {
      stop();
      return;
    }
    const w = window as any,
      R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) {
      setError(failed);
      return;
    }
    window.speechSynthesis?.cancel();
    try {
      const r = (rec.current = new R());
      r.lang = codes[lang];
      r.interimResults = true;
      r.continuous = true;
      r.onresult = (e: any) => {
        if (rec.current !== r) return;
        let draft = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i];
          if (result.isFinal) add(result[0].transcript);
          else draft += result[0].transcript;
        }
        setLive(draft);
      };
      r.onerror = () => {
        if (rec.current === r) {
          setError(failed);
          stop();
        }
      };
      r.onend = () => {
        if (rec.current === r) stop();
      };
      r.start();
      setListen(true);
    } catch {
      stop();
      setError(failed);
    }
  }
  function sample() {
    if (!step) setLines([]);
    if (classroom) {
      for (let j = 16; j < 19; j++) add(phrases[j][1], false, 1);
      setStep(1);
    } else {
      add(phrases[step][1], !!(step % 2), 1);
      setStep((step + 1) % 4);
    }
  }
  const last = lines.at(-1);
  const view = lines.filter((x) =>
    (x.text + " " + x.en).toLowerCase().includes(search.toLowerCase()),
  );
  const asText = (arr: Line[]) =>
    arr
      .map(
        (x) =>
          (x.star ? "★ " : "") +
          x.text +
          (x.lang && x.en ? "\nEN · " + x.en : ""),
      )
      .join("\n\n");
  function download() {
    const a = document.createElement("a");
    const highlights = lines.filter((x) => x.star);
    const blob = new Blob(
      [
        (highlights.length ? "★\n" + asText(highlights) + "\n\n———\n\n" : "") +
          asText(lines),
      ],
      { type: "text/plain;charset=utf-8" },
    );
    a.href = URL.createObjectURL(blob);
    a.download = "Qamqor-notes.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  const clear = () => {
    stop();
    abort();
    setLines([]);
    setStep(0);
    setText("");
    setSearch("");
  };
  return (
    <div className="workspace">
      <section className="panel">
        <div className="row spread">
          {demo ? (
            <span className="tag">DEMO · KK → EN</span>
          ) : (
            <select
              aria-label="Speech language"
              value={lang}
              onChange={(e) => {
                stop();
                setLang(+e.target.value);
              }}
            >
              {language.map((a, i) => (
                <option value={i} key={i}>
                  {a}
                </option>
              ))}
            </select>
          )}
          <div className="row">
            {!classroom && (
              <button
                className={"soft " + (rot ? "on" : "")}
                aria-pressed={rot}
                onClick={() => setRot(!rot)}
              >
                <RotateCw />
                {t("Flip", "Бұру", "Повернуть")}
              </button>
            )}
            <button className="soft" aria-label="Clear" onClick={clear}>
              <Trash2 />
            </button>
          </div>
        </div>
        {classroom ? (
          <div className="row">
            <Search />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                "Search notes",
                "Жазбадан іздеу",
                "Поиск по записям",
              )}
            />
            <button
              disabled={!lines.length}
              onClick={download}
              className="primary"
            >
              <Download />
              TXT
            </button>
          </div>
        ) : (
          <div className={"mirror " + (rot ? "rot" : "")}>
            <div className="eyebrow">
              {t("Facing your partner", "Серіктес экраны", "Экран собеседника")}
            </div>
            <strong>
              {live ||
                last?.text ||
                t("Ready to talk", "Сөйлесуге дайын", "Готово к разговору")}
            </strong>
            {!live && !!last?.lang && last.en ? (
              <div lang="en">EN · {last.en}</div>
            ) : null}
          </div>
        )}
        <div
          className={"log " + (classroom ? "long" : "")}
          ref={box}
          aria-live="polite"
        >
          {!lines.length && !live && (
            <div className="empty">
              {demo
                ? t(
                    "Play the campus conversation, one line at a time.",
                    "Колледждегі әңгімені бастауға болады.",
                    "Запустите диалог в колледже.",
                  )
                : t(
                    "Your captions will appear here.",
                    "Субтитр осында шығады.",
                    "Здесь появятся субтитры.",
                  )}
            </div>
          )}
          {view.map((x) => (
            <article key={x.id} className={x.own ? "mine" : ""}>
              <div className="row spread">
                <span>{x.text}</span>
                {classroom && (
                  <div className="row">
                    <button
                      aria-label="Edit note"
                      className="mini"
                      onClick={() => {
                        const v = prompt(
                          t("Edit note", "Жазбаны өңдеу", "Изменить запись"),
                          x.text,
                        );
                        if (v?.trim() && v !== x.text)
                          update({
                            ...x,
                            text: v,
                            en: caption(v, x.lang),
                            auto: false,
                          });
                      }}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="mini"
                      aria-label="Highlight"
                      aria-pressed={!!x.star}
                      onClick={() => update({ ...x, star: !x.star })}
                    >
                      <Star fill={x.star ? "currentColor" : "none"} />
                    </button>
                  </div>
                )}
              </div>
              <Sub line={x} t={t} update={update} />
            </article>
          ))}
          {live && <article>{live} …</article>}
        </div>
        {error && <p role="alert">{error}</p>}
        {demo ? (
          <button className="primary" onClick={sample}>
            <Play />
            {step
              ? t("Next line", "Келесі сөйлем", "Далее")
              : t("Play dialogue", "Диалогты бастау", "Начать диалог")}{" "}
            · {step + 1}/4
          </button>
        ) : (
          <>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                add(text, !classroom);
                setText("");
              }}
            >
              <input
                aria-label="Message"
                value={text}
                maxLength={1000}
                onChange={(e) => setText(e.target.value)}
                placeholder={t("Type here…", "Мәтінді жаз…", "Введите текст…")}
              />
              <button
                aria-label="Send text"
                className="primary"
                disabled={!text.trim()}
              >
                <ArrowUp />
              </button>
            </form>
            <small>
              {t(
                "Ask permission before listening. Your browser may process speech online.",
                "Алдымен рұқсат сұра. Браузер сөйлеуді онлайн өңдеуі мүмкін.",
                "Спросите разрешение. Браузер может обрабатывать речь онлайн.",
              )}
            </small>
            <div className="row wrap">
              <button onClick={start} className={listen ? "stop" : "primary"}>
                {listen ? <Square /> : <Mic />}
                {listen
                  ? t("Stop", "Тоқтату", "Стоп")
                  : t("Listen", "Тыңдау", "Слушать")}
              </button>
              {!classroom && (
                <button
                  className="soft"
                  disabled={!text.trim() && !last}
                  onClick={() => {
                    stop();
                    if (text.trim()) {
                      speak(text);
                      add(text, true);
                    } else if (last) speak(last.text, last.lang);
                  }}
                >
                  <Volume2 />
                  {t("Speak / stop", "Оқу / тоқтату", "Читать / стоп")}
                </button>
              )}
            </div>
          </>
        )}
      </section>
      <aside className="panel">
        {demo ? (
          <>
            <h2>{t("Campus reception", "Колледжде", "В колледже")}</h2>
            <p>
              {t(
                "A student requests proof of enrollment. These are scripted Kazakh lines with English subtitles. Flip the upper screen for a person sitting opposite you.",
                "Студент анықтама сұрап тұр. Қазақша диалогтың ағылшын субтитрі бар. Жоғарғы экранды қарсы отырған адамға бұрып көр.",
                "Студент просит справку. Готовый диалог на казахском с английскими субтитрами. Поверните верхний экран для собеседника.",
              )}
            </p>
            {last && (
              <button className="soft" onClick={() => speak(last.text, 1)}>
                <Volume2 />
                {t("Read in Kazakh", "Қазақша оқу", "Читать на казахском")}
              </button>
            )}
          </>
        ) : (
          <>
            <h3>
              <Languages /> English subtitles
            </h3>
            <p>
              {t(
                "Saved phrases include English. Use the pencil for other subtitles or opt into online translation.",
                "Дайын сөздерге ағылшынша аударма қосылған. Басқа мәтінді қолмен аудар немесе онлайн аударманы таңда.",
                "У готовых фраз есть перевод. Добавьте свой или включите онлайн-перевод.",
              )}
            </p>
            <label>
              <input
                type="checkbox"
                checked={mt}
                onChange={(e) => {
                  stop();
                  abort();
                  setMt(e.target.checked);
                }}
              />{" "}
              {t(
                "Send new KK/RU text to MyMemory for English captions",
                "Жаңа KK/RU мәтінін ағылшынға аудару үшін MyMemory қызметіне жіберу",
                "Отправлять новый текст KK/RU в MyMemory для перевода на английский",
              )}
            </label>
            <small>
              {t(
                "Machine translation (MT) can be wrong. Do not send sensitive data. Your browser may send speech to its recognition service. Ask for permission first.",
                "Автоматты аудармада (MT) қате болуы мүмкін. Құпия деректерді жіберме. Браузер дауысты тану қызметіне жіберуі мүмкін. Алдымен келісім ал.",
                "Машинный перевод (MT) может ошибаться. Не отправляйте личные данные. Браузер может передать речь сервису распознавания. Получите согласие.",
              )}
            </small>
            {classroom ? (
              <button
                onClick={() => {
                  stop();
                  if (lines.length) setLines([]);
                  sample();
                }}
                disabled={!!lines.length}
                className="soft"
              >
                <Play />
                {t("Sample lecture", "Сабақ үлгісі", "Пример лекции")}
              </button>
            ) : (
              <>
                <h3>
                  {t("Quick replies", "Жылдам жауаптар", "Быстрые ответы")}
                </h3>
                {[4, 6, 7, 8, 3].map((i) => (
                  <button
                    className="phrase"
                    key={i}
                    onClick={() => {
                      stop();
                      add(phrases[i][lang], true);
                    }}
                  >
                    {phrases[i][lang]}
                  </button>
                ))}
              </>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
export function Quick({ l, t, notify }: Props) {
  const [lang, setLang] = useState(l),
    [msg, setMsg] = useState(phrases[5][l]),
    [custom, setCustom] = useState<string[]>([]),
    [draft, setDraft] = useState("");
  useEffect(() => {
    setLang(l);
    setMsg(phrases[5][l]);
  }, [l]);
  const speak = useSpeak(lang, notify, t);
  return (
    <div className="workspace">
      <section className="panel">
        <select
          aria-label="Language"
          value={lang}
          onChange={(e) => {
            setLang(+e.target.value);
            setMsg(phrases[5][+e.target.value]);
          }}
        >
          {language.map((a, i) => (
            <option key={a} value={i}>
              {a}
            </option>
          ))}
        </select>
        <div className="mirror big">
          <strong>{msg}</strong>
          {!!lang && caption(msg, lang) && <p>EN · {caption(msg, lang)}</p>}
        </div>
        <div className="row wrap">
          <button className="primary" onClick={() => speak(msg)}>
            <Volume2 />
            {t("Speak / stop", "Оқу / тоқтату", "Читать / стоп")}
          </button>
          <button
            className="soft"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(msg);
                notify("✓");
              } catch {
                notify(
                  t(
                    "Select the text to copy",
                    "Мәтінді белгілеп көшір",
                    "Выделите текст для копирования",
                  ),
                );
              }
            }}
          >
            <Clipboard />
            {t("Copy", "Көшіру", "Копировать")}
          </button>
        </div>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) {
              setMsg(draft);
              setCustom([draft, ...custom]);
              setDraft("");
            }
          }}
        >
          <input
            maxLength={140}
            value={draft}
            placeholder={t(
              "Add a phrase for this session",
              "Уақытша сөйлем қос",
              "Добавить фразу на этот сеанс",
            )}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="soft" aria-label="Add">
            <Check />
          </button>
        </form>
      </section>
      <aside className="panel phrases">
        {[...custom, ...phrases.slice(3, 16).map((x) => x[lang])].map(
          (s, i) => (
            <button
              className={"phrase " + (s === msg ? "on" : "")}
              key={i}
              onClick={() => setMsg(s)}
            >
              {s}
            </button>
          ),
        )}
      </aside>
    </div>
  );
}
