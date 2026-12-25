import { CardExchange, readCode } from "./CardExchange";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  QrCode,
  Send,
  Mic,
  Square,
  Volume2,
  Copy,
  CheckCheck,
  Check,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Link2,
  PhoneOff,
} from "lucide-react";
import {
  connect,
  invitation,
  random,
  type Wire,
  type Bridge,
  type Status,
} from "./bridge";
import { useSpeak } from "./voice";
import { phrases, caption, translate, language, codes } from "./core";
import { Keywords, type Signals } from "./Signals";
import type { Props } from "./Talk";
type Row = Wire & {
  own?: boolean;
  english?: string;
  translated?: boolean;
  reaction?: string;
  delivery?: string;
};
export function Pair({ l, t, notify, s }: { s: Signals } & Props) {
  const [network, setNetwork] = useState<"loading" | "lan" | "web">("loading"),
    [urls, setUrls] = useState<string[]>([]),
    [root, setRoot] = useState(location.href.split("#")[0]),
    [invite, setInvite] = useState(""),
    [paste, setPaste] = useState(""),
    [status, state] = useState<Status | "idle">("idle"),
    [guest, setGuest] = useState(false);
  const [shareMT, share] = useState(false);
  const [lang, choose] = useState(l),
    [text, edit] = useState(""),
    [rows, set] = useState<Row[]>([]),
    [listening, listen] = useState(false),
    [busy, wait] = useState(false),
    [onlineMT, consent] = useState(false),
    [auto, setAuto] = useState(false);
  const bridge = useRef<Bridge | null>(null),
    rec = useRef<any>(null),
    log = useRef<HTMLDivElement>(null),
    run = useRef(0),
    mt = useRef<AbortController | null>(null),
    say = useSpeak(lang, notify, t);
  const pending = useRef(new Set<AbortController>());
  function cancelMT() {
    for (const c of pending.current) c.abort();
    pending.current.clear();
  }
  const prefs = useRef({ auto, say, s, l });
  prefs.current = { auto, say, s, l };
  const standalone = location.protocol === "file:" || !!(window as any).packed;
  const url = standalone ? invite : root.split("#")[0] + "#pair=" + invite;
  const joinCode = location.hash.match(invitation)?.[0].replace(/^#pair=/, "");
  function stop() {
    if (rec.current) {
      rec.current.abort();
      rec.current = null;
    }
    listen(false);
  }
  function reset() {
    run.current++;
    cancelMT();
    stop();
    mt.current?.abort();
    bridge.current?.close();
    bridge.current = null;
    s.setFlash("");
    setInvite("");
    state("idle");
    edit("");
    set([]);
    setPaste("");
    setAuto(false);
    wait(false);
    consent(false);
    share(false);
    if (joinCode) history.replaceState(null, "", "#pair");
  }
  function change(id: string, patch: Partial<Row>) {
    set((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }
  function start(code?: string) {
    const pick = code?.trim().match(invitation);
    if (
      code !== undefined &&
      (!pick || (pick[2] === "l" && network !== "lan"))
    ) {
      notify(
        t(
          "Open the full invite on the same Wi-Fi or check your code.",
          "Сол Wi-Fi желісінде толық сілтемені аш не кодты тексер.",
          "Откройте ссылку в той же сети или проверьте код.",
        ),
      );
      return;
    }
    reset();
    setGuest(!!pick);
    const token = pick
      ? pick[2] + "." + pick[3] + "." + pick[4]
      : (network === "lan" ? "l" : "p") + "." + random() + "." + random(32);
    setInvite(token);
    state("starting");
    const thisRun = run.current;
    bridge.current = connect(
      token,
      !!pick,
      (st) => {
        if (thisRun !== run.current) return;
        state(st);
        if (st === "failed" || st === "closed") {
          stop();
          mt.current?.abort();
        }
      },
      (w) => {
        if (thisRun !== run.current) return;
        if (w.ref && w.kind === "translation") {
          change(w.ref, { english: w.text, translated: true });
          prefs.current.s.check("", w.text);
          return;
        }
        if (w.ref && w.kind !== "line") {
          if (w.kind === "delivered") change(w.ref, { delivery: "delivered" });
          else change(w.ref, { reaction: w.kind });
          return;
        }
        if (w.kind !== "line") return;
        const english = w.lang ? caption(w.text, w.lang) : "";
        set((a) => [...a, { ...w, english, own: false }].slice(-100));
        prefs.current.s.check(w.text, english);
        if (prefs.current.auto) prefs.current.say(w.text, w.lang, true);
        void bridge.current
          ?.send({
            kind: "delivered",
            ref: w.id,
            id: random(),
            text: "",
            lang: 0,
          })
          .catch(() => {});
      },
    );
  }
  useEffect(() => {
    let off = false;
    async function check() {
      try {
        if (
          standalone ||
          (!["localhost", "127.0.0.1"].includes(location.hostname) &&
            location.protocol === "https:")
        )
          throw Error();
        const res = await fetch("./lan.json", {
          cache: "no-store",
          signal: AbortSignal.timeout(3500),
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (data.protocol !== "qamqor-lan-1") throw Error();
        if (!off) {
          setNetwork("lan");
          if (
            ["localhost", "127.0.0.1"].includes(location.hostname) &&
            data.urls.length
          ) {
            setRoot(data.urls[0]);
            setUrls(data.urls);
          }
        }
      } catch {
        if (!off) setNetwork("web");
      }
    }
    void check();
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      off = true;
      run.current++;
      cancelMT();
      stop();
      mt.current?.abort();
      bridge.current?.close();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [rows]);
  const fail = t(
    "Could not send. Reconnect and try again.",
    "Жіберілмеді. Қайта қосыл.",
    "Не отправлено. Подключитесь снова.",
  );
  async function send(value: string) {
    const msg = value.trim();
    if (!msg || busy || status !== "online" || !bridge.current) return;
    stop();
    wait(true);
    const id = random(),
      w: Wire = { id, kind: "line", text: msg, lang };
    const round = run.current;
    set((r) =>
      [
        ...r,
        {
          ...w,
          own: true,
          delivery: "sending",
          english: lang ? caption(msg, lang) : "",
        },
      ].slice(-100),
    );
    try {
      await bridge.current.send(w);
      if (round !== run.current) return;
      if (lang && !caption(msg, lang) && shareMT) {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 10000);
        pending.current.add(ctl);
        void translate(msg, lang, ctl.signal)
          .then((en) => {
            if (round !== run.current || ctl.signal.aborted) return;
            change(id, { english: en, translated: true });
            return bridge.current?.send({
              kind: "translation",
              ref: id,
              id: random(),
              lang: 0,
              text: en.slice(0, 480),
            });
          })
          .catch(() => {
            if (round === run.current)
              notify(
                t(
                  "Original sent without translation.",
                  "Тек түпнұсқа жіберілді.",
                  "Отправлен только оригинал.",
                ),
              );
          })
          .finally(() => {
            pending.current.delete(ctl);
            clearTimeout(timer);
          });
      }
      edit("");
      set((r) =>
        r.map((x) =>
          x.id === id && x.delivery === "sending"
            ? { ...x, delivery: "sent" }
            : x,
        ),
      );
    } catch {
      change(id, { delivery: "failed" });
      notify(fail);
    } finally {
      wait(false);
    }
  }
  async function receipt(w: Row, kind: "ack" | "repeat") {
    if (!bridge.current) return;
    try {
      await bridge.current.send({
        kind,
        id: random(),
        lang,
        text: "",
        ref: w.id,
      });
      change(w.id, { reaction: kind });
    } catch {
      notify(fail);
    }
  }
  async function english(w: Row) {
    if (!onlineMT) return;
    const c = new AbortController();
    mt.current?.abort();
    mt.current = c;
    const timer = setTimeout(() => c.abort(), 12000);
    try {
      const str = await translate(w.text, w.lang, c.signal);
      change(w.id, { english: str, translated: true });
      s.check("", str);
    } catch {
      notify(
        t(
          "Translation unavailable",
          "Аударма қолжетімсіз",
          "Перевод недоступен",
        ),
      );
    } finally {
      clearTimeout(timer);
    }
  }
  function dictate() {
    if (listening) {
      stop();
      return;
    }
    const api =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    function failed() {
      stop();
      notify(
        t(
          "Use your keyboard microphone or type. In-app recognition needs a supported secure browser.",
          "Пернетақтадағы микрофонды пайдалан не қолмен жаз. Браузердегі микрофонға HTTPS қажет.",
          "Используйте микрофон клавиатуры или введите текст. Для микрофона приложения нужен HTTPS.",
        ),
      );
    }
    if (!api || !window.isSecureContext) return failed();
    try {
      const r = (rec.current = new api());
      r.lang = codes[lang];
      r.continuous = false;
      r.interimResults = true;
      r.onresult = (e: any) => {
        if (rec.current === r) edit(e.results[0][0].transcript.slice(0, 480));
      };
      r.onend = () => {
        if (rec.current === r) {
          rec.current = null;
          listen(false);
        }
      };
      r.onerror = () => {
        if (rec.current === r) failed();
      };
      r.start();
      listen(true);
    } catch {
      failed();
    }
  }
  async function scan(f: File) {
    try {
      const val = await readCode(f);
      if (!val || !val.match(invitation)) throw Error();
      setPaste(val);
    } catch {
      notify(
        t(
          "Try a clearer QR photo.",
          "QR-кодты жақынырақ түсір.",
          "Нужна более чёткая фотография QR.",
        ),
      );
    }
  }
  const online = status === "online",
    finished = status === "closed" || status === "failed";
  const statusText = {
    idle: t("Ready", "Дайын", "Готово"),
    starting: t("Connecting…", "Байланыс орнатылуда…", "Подключение…"),
    waiting: t(
      "Waiting for a partner",
      "Серіктесті күтеміз",
      "Ждём собеседника",
    ),
    online: t("Connected · 2/2", "Қосылды · 2/2", "На связи · 2/2"),
    closed: t("Session ended", "Сеанс аяқталды", "Сеанс завершён"),
    retry: t("Reconnecting…", "Қайта қосылуда…", "Восстановление…"),
    failed: t(
      "Could not connect",
      "Қосылу мүмкін болмады",
      "Не удалось подключиться",
    ),
  }[status];
  const [badge, copy] = useState(false);
  return (
    <div className="workspace pairing">
      <section className="panel">
        <div className="row spread">
          <span
            className={"connection " + (online ? "green" : "")}
            role="status"
          >
            <i />
            {statusText}
          </span>
          {status !== "idle" && (
            <button className="soft" onClick={reset}>
              <PhoneOff />
              {t("Leave", "Шығу", "Выйти")}
            </button>
          )}
        </div>
        {status === "idle" ? (
          <>
            <div className="pairLead">
              <div className="qrmark">
                <QrCode />
              </div>
              <h2>
                {joinCode
                  ? t(
                      "Join the conversation",
                      "Әңгімеге қосыл",
                      "Войти в диалог",
                    )
                  : t(
                      "Two phones. One conversation.",
                      "Екі телефон. Бір әңгіме.",
                      "Два телефона. Один разговор.",
                    )}
              </h2>
              <p>
                {joinCode
                  ? t(
                      "Join only if you know who sent the invite.",
                      "Тек өзің танитын адамның шақыруын қабылда.",
                      "Принимайте приглашения от знакомых людей.",
                    )
                  : t(
                      "Start on one phone. Scan the invite with the other.",
                      "Бір телефоннан бастау батырмасын бас. Екіншісімен QR-кодты сканерле.",
                      "Начните на одном телефоне. Вторым отсканируйте QR-код.",
                    )}
              </p>
            </div>
            <button
              className="primary"
              data-testid="host"
              onClick={() => start(joinCode)}
              disabled={network === "loading"}
            >
              <Link2 />
              {joinCode
                ? t("Join now", "Қосылу", "Войти")
                : t("Create QR invite", "QR-код жасау", "Создать QR-код")}
            </button>
            {!joinCode ? (
              <details className="keywords">
                <summary>
                  <ScanLine />
                  {t("I have an invite", "Шақыруым бар", "Есть приглашение")}
                </summary>
                <label className="upload">
                  {t("Read a QR photo", "QR суретін оқу", "Распознать фото QR")}
                  <input
                    aria-label="QR image"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void scan(f);
                    }}
                  />
                </label>
                <input
                  aria-label="Invite"
                  placeholder={t(
                    "Paste link or code",
                    "Сілтеме не кодты енгіз",
                    "Вставьте ссылку или код",
                  )}
                  value={paste}
                  onChange={(e) => setPaste(e.target.value)}
                  maxLength={1600}
                />
                <button
                  className="primary"
                  disabled={!paste || network === "loading"}
                  onClick={() => start(paste)}
                >
                  {t("Join", "Қосылу", "Подключиться")}
                </button>
              </details>
            ) : (
              <button
                className="soft"
                onClick={() => {
                  reset();
                  state("idle");
                  setGuest(false);
                  location.hash = "pair";
                  location.reload();
                }}
              >
                {t("Decline", "Бас тарту", "Отклонить")}
              </button>
            )}
          </>
        ) : !online && !rows.length ? (
          <>
            {status === "waiting" && !guest && (
              <div className="shareQR">
                <div className="qrbox">
                  <QRCodeSVG value={url} level="M" marginSize={4} size={290} />
                </div>
                {urls.length > 1 && (
                  <select
                    value={root}
                    aria-label="Wi-Fi address"
                    onChange={(e) => setRoot(e.target.value)}
                  >
                    {urls.map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </select>
                )}
                <p>
                  {standalone
                    ? t(
                        "Open this file on both devices. Use “I have an invite” to read this QR photo.",
                        "Екі құрылғыда да осы файлды аш. «Шақыруым бар» арқылы QR суретін оқы.",
                        "Откройте файл на обоих устройствах и считайте фото в разделе «Есть приглашение».",
                      )
                    : t(
                        "Scan with the other phone’s camera, then tap Join. Expires in 5 minutes.",
                        "Екінші телефон камерасымен оқып, «Қосылу» түймесін бас. Код 5 минутқа жарайды.",
                        "Наведите камеру второго телефона и нажмите «Войти». Код активен 5 минут.",
                      )}
                </p>
                <div className="row">
                  <input
                    aria-label="Private invite"
                    value={url}
                    readOnly
                    onClick={(e) => e.currentTarget.select()}
                  />
                  <button
                    className="soft"
                    aria-label="Copy invite"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(url);
                        copy(true);
                        setTimeout(() => copy(false), 1800);
                      } catch {
                        const i = document.querySelector(
                          'input[aria-label="Private invite"]',
                        ) as HTMLInputElement;
                        i.select();
                        document.execCommand("copy");
                      }
                    }}
                  >
                    {badge ? <Check /> : <Copy />}
                  </button>
                </div>
              </div>
            )}
            {finished ? (
              <>
                <p>
                  {t(
                    "The code may be used or expired, or your network may block the connection. Make a new invite. Try the Wi-Fi kit if needed.",
                    "Код қолданылған, мерзімі біткен немесе желі шектеулі болуы мүмкін. Жаңа код жаса не Wi-Fi нұсқасын қолдан.",
                    "Возможно, код использован или сеть недоступна. Создайте новый код или используйте комплект Wi-Fi.",
                  )}
                </p>
                <button className="primary" onClick={reset}>
                  {t("Start again", "Қайта бастау", "Начать заново")}
                </button>
              </>
            ) : guest || status === "starting" ? (
              <p>
                {t(
                  "Keep both screens open.",
                  "Екі экранды ашық ұста.",
                  "Держите оба экрана открытыми.",
                )}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <div className="log pairedLog" ref={log} aria-live="polite">
              {!rows.length ? (
                <div className="empty">
                  {t(
                    "Send a first message.",
                    "Алғашқы хабарды жібер.",
                    "Отправьте первое сообщение.",
                  )}
                </div>
              ) : (
                rows.map((w) => (
                  <article key={w.id} className={w.own ? "mine" : ""}>
                    <div className="row spread">
                      <strong lang={codes[w.lang]}>{w.text}</strong>
                      <button
                        aria-label="Speak message"
                        className="mini"
                        onClick={() => say(w.text, w.lang)}
                      >
                        <Volume2 />
                      </button>
                    </div>
                    {w.english ? (
                      <div className="sub" lang="en">
                        <b>EN</b> {w.english}
                        {w.translated ? " · MT" : ""}
                        <button
                          className="mini"
                          aria-label="Speak English"
                          onClick={() => say(w.english!, 0)}
                        >
                          <Volume2 />
                        </button>
                      </div>
                    ) : w.lang !== 0 && onlineMT ? (
                      <button className="mini" onClick={() => english(w)}>
                        Translate → EN
                      </button>
                    ) : null}
                    {!w.own && online && (
                      <div className="row wrap">
                        <button
                          className="receipt"
                          onClick={() => receipt(w, "ack")}
                        >
                          <CheckCheck />
                          {t("Got it", "Түсіндім", "Понятно")}
                        </button>
                        <button
                          className="receipt"
                          onClick={() => receipt(w, "repeat")}
                        >
                          <RotateCcw />
                          {t("Repeat", "Қайталаңызшы", "Повторите")}
                        </button>
                      </div>
                    )}
                    {w.own && (
                      <small className={w.delivery==="delivered"?"sentOk":""}>
                        {w.delivery === "delivered"
                          ? t("Delivered", "Жеткізілді", "Доставлено")
                          : w.delivery === "failed"
                            ? fail
                            : t(
                                "Awaiting delivery",
                                "Жеткізілуде",
                                "Отправляется",
                              )}
                      </small>
                    )}
                    {w.reaction && (
                      <div className="reaction">
                        {w.own
                          ? t("Partner", "Серіктес", "Собеседник")
                          : t("You", "Сен", "Вы")}{" "}
                        ·{" "}
                        {w.reaction === "ack"
                          ? t("Understood ✓", "Түсіндім ✓", "Понятно ✓")
                          : t("Please repeat", "Қайталаңызшы", "Повторите")}
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
            {online && (
              <>
                <div className="row wrap">
                  {[4, 24, 2, 15].map((i) => (
                    <button
                      key={i}
                      className="receipt"
                      onClick={() => send(phrases[i][lang])}
                      disabled={busy}
                    >
                      {phrases[i][lang]}
                    </button>
                  ))}
                </div>
                <div className="row wrap">
                  <select
                    aria-label="Message language"
                    value={lang}
                    onChange={(e) => {
                      stop();
                      choose(+e.target.value);
                    }}
                  >
                    {language.map((n, i) => (
                      <option key={n} value={i}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <button
                    className={listening ? "stop" : "soft"}
                    onClick={dictate}
                  >
                    {listening ? <Square /> : <Mic />}
                    {listening
                      ? t("Stop", "Тоқтату", "Стоп")
                      : t("Dictate", "Айтып жазу", "Диктовка")}
                  </button>
                </div>
                <form
                  className="row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void send(text);
                  }}
                >
                  <input
                    aria-label="Chat message"
                    maxLength={480}
                    value={text}
                    onChange={(e) => edit(e.target.value)}
                    placeholder={t(
                      "Type a message…",
                      "Хабар жаз…",
                      "Сообщение…",
                    )}
                  />
                  <button
                    className="primary"
                    aria-label="Send"
                    disabled={busy || !text.trim()}
                  >
                    <Send />
                  </button>
                </form>
                <small>
                  {t(
                    "Review dictated text before sending. Your browser may process speech online.",
                    "Жібермес бұрын мәтінді тексер. Браузер сөйлеуді онлайн тануы мүмкін.",
                    "Проверьте текст перед отправкой. Браузер может распознавать речь онлайн.",
                  )}
                </small>
              </>
            )}
          </>
        )}
      </section>
      <aside className="panel">
        <h3>
          <ShieldCheck />
          {network === "lan"
            ? t("Same Wi-Fi", "Ортақ Wi-Fi", "Одна сеть Wi-Fi")
            : network === "web"
              ? "WebRTC · PeerJS"
              : "…"}
        </h3>
        <p>
          {network === "lan"
            ? t(
                "Use a trusted network. Keep the computer running. On phones with HTTP, use your keyboard mic to dictate.",
                "Сенімді Wi-Fi желісін қолдан. Компьютерді өшірме. HTTP арқылы ашылса, телефон пернетақтасының микрофонымен жаз.",
                "Используйте доверенную сеть. Не выключайте компьютер. По HTTP диктуйте через клавиатуру.",
              )
            : network === "web"
              ? t(
                  "Pairing uses PeerJS Cloud and Google STUN. Internet is needed. Direct connections can be blocked on some networks.",
                  "Онлайн қосылу үшін PeerJS Cloud, Google STUN және интернет қажет. Қосылмаса, төмендегі офлайн QR-ды таңда.",
                  "Для подключения нужны интернет, PeerJS Cloud и Google STUN. В некоторых сетях связь ограничена.",
                )
              : "…"}
        </p>
        {urls.length > 0 && status === "idle" && !joinCode && (
          <div className="shareQR">
            <strong>
              {t("First phone", "Бірінші телефон", "Первый телефон")}
            </strong>
            <div className="qrbox">
              <QRCodeSVG
                value={root + "?lang=" + codes[l].split("-")[0] + "#pair"}
                marginSize={4}
                size={215}
              />
            </div>
            <p>
              {t(
                "Open this on phone 1, then create an invite there for phone 2.",
                "Телефонмен мына кодты оқы. Ашылған беттен екінші телефонға QR-код жаса.",
                "Сканируйте первым телефоном. На нём создайте код для второго.",
              )}
            </p>
            <select
              aria-label="Phone address"
              onChange={(e) => setRoot(e.target.value)}
              value={root}
            >
              {urls.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
        )}
        <small>
          {t(
            "Only share your invitation privately. Two participants. Leaving ends the chat. No recording is sent to your partner.",
            "Шақыруды бір адамға ғана көрсет. Шықсаң, чат жабылады. Аудиожазба серіктеске жіберілмейді.",
            "Покажите код только собеседнику. Выход завершит чат. Голосовая запись не отправляется.",
          )}
        </small>
        {online && (
          <>
            <label>
              <input
                type="checkbox"
                checked={auto}
                onChange={(e) => {
                  setAuto(e.target.checked);
                  if (e.target.checked) say(phrases[4][l], l, true);
                }}
              />
              {t(
                "Read incoming messages aloud",
                "Келген хабарды дауыстап оқу",
                "Читать входящие вслух",
              )}
            </label>
            <label>
              <input
                type="checkbox"
                checked={shareMT}
                onChange={(e) => {
                  if (!e.target.checked) cancelMT();
                  share(e.target.checked);
                }}
              />
              {t(
                "Send my new Kazakh and Russian messages to MyMemory and share English subtitles automatically",
                "Менің жаңа қазақша және орысша хабарларымды MyMemory қызметіне жіберіп, ағылшынша субтитрін автоматты бөлісу",
                "Передавать мои новые сообщения на казахском и русском в MyMemory и отправлять английский перевод собеседнику",
              )}
            </label>
            <label>
              <input
                type="checkbox"
                checked={onlineMT}
                onChange={(e) => {
                  mt.current?.abort();
                  consent(e.target.checked);
                }}
              />
              {t(
                "Allow chosen messages to be sent to MyMemory for English translation",
                "Таңдалған хабарды ағылшынға аудару үшін MyMemory қызметіне жіберуге рұқсат",
                "Разрешить отправку выбранных сообщений в MyMemory для перевода на английский",
              )}
            </label>
            <small>
              {t(
                "Built-in phrases have offline subtitles. Ask first. Do not send private details. Translations can be wrong.",
                "Дайын сөздер офлайн аударылады. Алдымен келісім ал. Құпия мәліметті жіберме. Аударма қате болуы мүмкін.",
                "Готовые фразы переведены офлайн. Спросите разрешение. Не передавайте личные сведения. Перевод может ошибаться.",
              )}
            </small>
          </>
        )}
        {(status === "idle" || finished) && (
          <CardExchange l={l} t={t} notify={notify} />
        )}
        <Keywords s={s} t={t} notify={notify} />
      </aside>
    </div>
  );
}
