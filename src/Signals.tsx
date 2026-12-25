import { useState, useEffect, useRef } from "react";
import { BellRing, X, Vibrate } from "lucide-react";
import type { Props } from "./Talk";
export function buzz() {
  try {
    return !!navigator.vibrate?.([140, 65, 120, 65, 205]);
  } catch {
    return false;
  }
}
export const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export function matchWords(words: string[], text: string) {
  const body = " " + clean(text) + " ";
  return words.find((w) => clean(w) && body.includes(" " + clean(w) + " "));
}
export function useSignals() {
  const [words, change] = useState<string[]>([]);
  const [vibrate, setV] = useState(false),
    [flash, setFlash] = useState("");
  const latest = useRef({ words, vibrate });
  latest.current = { words, vibrate };
  function check(text: string, eng = "") {
    const cfg = latest.current;
    const w = matchWords(cfg.words, text) || matchWords(cfg.words, eng);
    if (!w) return;
    setFlash(w);
    if (cfg.vibrate) buzz();
  }
  useEffect(() => {
    if (flash) {
      const timer = setTimeout(() => setFlash(""), 10000);
      return () => clearTimeout(timer);
    }
  }, [flash]);
  return { words, change, vibrate, setV, flash, setFlash, check };
}
export type Signals = ReturnType<typeof useSignals>;
export function Cue({ s, t }: { s: Signals; t: Props["t"] }) {
  return s.flash ? (
    <div className="cue" role="alert">
      <BellRing />
      <strong>
        {t("Word detected", "Сөз кездесті", "Найдено слово")} · {s.flash}
      </strong>
      <button
        className="mini"
        aria-label="Dismiss"
        onClick={() => s.setFlash("")}
      >
        <X />
      </button>
    </div>
  ) : null;
}
export function Keywords({
  s,
  t,
  notify,
}: {
  s: Signals;
  t: Props["t"];
  notify: Props["notify"];
}) {
  const [word, set] = useState("");
  return (
    <details className="keywords">
      <summary>
        <BellRing />
        {t("Watch words", "Маңызды сөздер", "Важные слова")} · {s.words.length}
      </summary>
      <p>
        {t(
          "Flag a name, room or phrase in new captions and incoming messages for this session.",
          "Осы сеанста жаңа субтитрде не келген хабарда есім немесе кабинет нөмірі кездессе, белгі береміз.",
          "Отмечать имя или номер кабинета в новых субтитрах и сообщениях этого сеанса.",
        )}
      </p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            clean(word) &&
            !s.words.some((w) => clean(w) === clean(word)) &&
            s.words.length < 8
          ) {
            s.change([...s.words, word.trim()]);
            set("");
          }
        }}
      >
        <input
          aria-label="Keyword"
          placeholder="204"
          maxLength={32}
          value={word}
          onChange={(e) => set(e.target.value)}
        />
        <button className="soft" disabled={s.words.length >= 8 || !clean(word)}>
          {t("Add", "Қосу", "Добавить")}
        </button>
      </form>
      <div className="row wrap">
        {s.words.map((w) => (
          <button
            className="soft on"
            key={w}
            onClick={() => s.change(s.words.filter((x) => x !== w))}
          >
            {w} <X />
          </button>
        ))}
      </div>
      <button
        className="soft"
        onClick={() => s.check(s.words[0])}
        disabled={!s.words.length}
      >
        {t("Preview alert", "Белгіні сынау", "Проверить")}
      </button>
      {"vibrate" in navigator ? (
        <label>
          <input
            type="checkbox"
            checked={s.vibrate}
            onChange={(e) => {
              s.setV(e.target.checked);
              if (e.target.checked && !buzz())
                notify(
                  t(
                    "Vibration blocked",
                    "Дірілге рұқсат жоқ",
                    "Вибрация недоступна",
                  ),
                );
            }}
          />
          <Vibrate />
          {t("Vibrate", "Діріл", "Вибрация")}
        </label>
      ) : (
        <small>
          {t(
            "Visual alerts only on this device.",
            "Бұл құрылғыда тек экрандық белгі бар.",
            "Здесь доступен только визуальный сигнал.",
          )}
        </small>
      )}
    </details>
  );
}
