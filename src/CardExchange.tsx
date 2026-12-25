import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Volume2 } from "lucide-react";
import { language, caption, phrases } from "./core";
import { useSpeak } from "./voice";
import type { Props } from "./Talk";
export async function readCode(f: File) {
  const { default: read } = await import("jsqr");
  const bm = await createImageBitmap(f),
    cv = document.createElement("canvas"),
    x = cv.getContext("2d")!;
  const ratio = Math.min(1, 1500 / Math.max(bm.width, bm.height));
  cv.width = bm.width * ratio;
  cv.height = bm.height * ratio;
  x.drawImage(bm, 0, 0, cv.width, cv.height);
  bm.close();
  const code = read(
    x.getImageData(0, 0, cv.width, cv.height).data,
    cv.width,
    cv.height,
  )?.data;
  if (!code) throw Error();
  return code;
}
export function CardExchange({ l, t, notify }: Props) {
  const [lang, choose] = useState(l),
    [msg, set] = useState(""),
    [qr, show] = useState(""),
    [row, receive] = useState<{ text: string; lang: number } | null>(null);
  const say = useSpeak(lang, notify, t);
  return (
    <details className="keywords exchange">
      <summary>
        <QrCode />
        {t(
          "One message offline",
          "Бір хабарды офлайн жіберу",
          "Одно сообщение офлайн",
        )}
      </summary>
      <p>
        {t(
          "No connection? Show a separate code for each message. Anyone who scans can read it. On the other phone use the photo button here.",
          "Байланыс жоқ па? Әр хабарға бөлек код көрсет. Оны көрген адам оқи алады. Екінші телефоннан осы жердегі фото түймесін бас.",
          "Нет сети? Покажите отдельный код для каждой фразы. Его можно прочитать без пароля. На втором телефоне выберите фото ниже.",
        )}
      </p>
      <select
        aria-label="Offline language"
        value={lang}
        onChange={(e) => {
          choose(+e.target.value);
          show("");
          set("");
        }}
      >
        {language.map((v, i) => (
          <option key={v} value={i}>
            {v}
          </option>
        ))}
      </select>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (msg.trim()) show("QAM1|" + lang + "|" + msg.trim());
        }}
      >
        <input
          aria-label="Offline message"
          maxLength={120}
          value={msg}
          onChange={(e) => {
            set(e.target.value);
            show("");
          }}
          placeholder={phrases[24][lang]}
        />
        <button
          className="soft"
          aria-label="Show message QR"
          disabled={!msg.trim()}
        >
          <QrCode />
        </button>
      </form>
      {qr && (
        <div className="qrbox">
          <QRCodeSVG level="M" marginSize={4} size={294} value={qr} />
        </div>
      )}
      <label className="upload">
        {t(
          "Read a message photo",
          "Хабардың QR суретін оқу",
          "Считать фото сообщения",
        )}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          aria-label="Read offline QR"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              const v = (await readCode(f)).match(
                /^QAM1\|([012])\|(.{1,120})$/u,
              );
              if (!v) throw Error();
              receive({ text: v[2], lang: +v[1] });
            } catch {
              notify(
                t(
                  "Message QR not found.",
                  "Хабардың QR-коды табылмады.",
                  "QR сообщения не найден.",
                ),
              );
            }
          }}
        />
      </label>
      {row && (
        <div className="mirror">
          <strong>{row.text}</strong>
          {row.lang !== 0 && caption(row.text, row.lang) && (
            <div lang="en">EN · {caption(row.text, row.lang)}</div>
          )}
          <button className="soft" onClick={() => say(row.text, row.lang)}>
            <Volume2 />
            {t("Speak", "Оқу", "Читать")}
          </button>
        </div>
      )}
    </details>
  );
}
