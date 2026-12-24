import { useState } from "react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { events } from "./core";
import type { Props } from "./Talk";
export function Room({ t, l }: Props) {
  const [step, setStep] = useState(0),
    [show, setShow] = useState(false);
  const event = [2, 8, 5, 0][step];
  const point = [
    [87, 29],
    [57, 64],
    [35, 13],
    [19, 37],
  ][step];
  return (
    <div className="panel">
      <div className="row spread">
        <span className="tag">
          {t("Room simulation", "Бөлме үлгісі", "Симуляция")} · {step + 1}/4
        </span>
        <button
          className="soft"
          onClick={() => setShow(!show)}
          aria-pressed={show}
        >
          {show ? <Eye /> : <EyeOff />}
          {t("Visual cues", "Белгілер", "Подсказки")}
        </button>
      </div>
      <svg
        viewBox="0 0 500 252"
        role="img"
        aria-label={t(
          "Illustrated reception desk",
          "Қабылдау бөлмесі",
          "Приёмная",
        )}
        style={{ width: "100%", height: "auto", borderRadius: 14 }}
      >
        <defs>
          <linearGradient id="wall" x2=".8" y2="1">
            <stop stopColor="#3b486e" />
            <stop offset="1" stopColor="#182139" />
          </linearGradient>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#55afe9" />
            <stop offset="1" stopColor="#ffc2be" />
          </linearGradient>
        </defs>
        <rect width="500" height="252" fill="url(#wall)" />
        <path d="M0 203H500V252H0" fill="#515076" />
        <rect
          x="26"
          y="27"
          width="112"
          height="107"
          rx="4"
          fill="url(#sky)"
          stroke="#869bd5"
          strokeWidth="6"
        />
        <circle cx="106" cy="52" r="14" fill="#fff6d7" />
        <path d="M29 125L64 84 95 115 116 93 135 115V131H29" fill="#69699e" />
        <path d="M82 27V134M26 73H138" stroke="#394561" strokeWidth="4" />
        <rect
          x="383"
          y="23"
          width="96"
          height="181"
          rx="3"
          fill="#24304c"
          stroke="#657299"
          strokeWidth="7"
        />
        <rect x="394" y="36" width="74" height="81" rx="4" fill="#3a4c69" />
        <circle cx="461" cy="133" r="5" fill="#ffcd88" />
        <rect x="199" y="38" width="127" height="50" rx="8" fill="#182539" />
        <text x="216" y="68" fill="#99ffef" fontSize="16" fontWeight="800">
          QAMQOR
        </text>
        <circle cx="175" cy="32" r="11" fill="#ffa38c" />
        <circle cx="175" cy="32" r="5" fill="#e55958" />
        <path d="M59 169Q60 109 98 109Q138 109 142 169" fill="#57c9c2" />
        <circle cx="99" cy="98" r="20" fill="#c58561" />
        <path d="M78 105Q68 67 99 70Q120 70 122 92L92 85Z" fill="#241f3b" />
        <path d="M28 167H333L346 230H16Z" fill="#233654" />
        <rect x="15" y="163" width="330" height="12" rx="4" fill="#90acea" />
        <rect x="134" y="117" width="95" height="46" rx="5" fill="#303c5e" />
        <circle cx="181" cy="139" r="4" fill="#8697c1" />
        <rect x="259" y="154" width="44" height="9" rx="4" fill="#83ffd9" />
        {show && (
          <g
            transform={
              "translate(" + point[0] * 5 + " " + point[1] * 2.52 + ")"
            }
            stroke="#7cffe0"
            fill="none"
            strokeWidth="3"
          >
            <circle r="20" />
            <circle r="30" opacity=".65" />
            <circle r="39" opacity=".36" />
          </g>
        )}
      </svg>
      <div className="row spread">
        <strong role="status">
          {show
            ? events[event][l]
            : t(
                "Which cue did you miss?",
                "Қандай дыбысты байқамадың?",
                "Какой звук вы пропустили?",
              )}
        </strong>
        <button
          className="primary"
          onClick={() => {
            setStep((step + 1) % 4);
            setShow(false);
          }}
        >
          {t("Next", "Келесі", "Далее")}
          <ArrowRight />
        </button>
      </div>
      <small>
        {t(
          "Scripted visual exercise. Reveal the source with Visual cues. Try Sound Guardian to run the actual model.",
          "Дайын көрініс. Дыбыс көзін көру үшін «Белгілер» батырмасын бас. Модельді дыбыс бақылауында сына.",
          "Сценарий без звука. Включите подсказки. Настоящая модель работает в разделе звуковых сигналов.",
        )}
      </small>
    </div>
  );
}
