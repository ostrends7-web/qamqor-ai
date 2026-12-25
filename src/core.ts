export const langs = ["en", "kk", "ru"];
export const codes = ["en-US", "kk-KZ", "ru-RU"];
export const language = ["English", "Қазақша", "Русский"];
export type Line = {
  id: number;
  lang: number;
  text: string;
  en: string;
  own?: boolean;
  star?: boolean;
  auto?: boolean;
};
export const phrases = [
  [
    "Hello! How can I help you?",
    "Сәлеметсіз бе! Сізге қандай көмек қажет?",
    "Здравствуйте! Чем вам помочь?",
  ],
  [
    "I need proof of enrollment.",
    "Маған оқитыным туралы анықтама қажет.",
    "Мне нужна справка с места учёбы.",
  ],
  [
    "Of course. Please go to room 204.",
    "Әрине. 204-кабинетке барыңыз.",
    "Конечно. Пройдите в кабинет 204.",
  ],
  ["Thank you for your help!", "Көмегіңізге рақмет!", "Спасибо за помощь!"],
  ["Hello!", "Сәлеметсіз бе!", "Здравствуйте!"],
  ["I am hard of hearing.", "Менің есту қабілетім шектеулі.", "Я плохо слышу."],
  [
    "Please speak slowly.",
    "Өтінемін, баяу сөйлеңіз.",
    "Пожалуйста, говорите медленнее.",
  ],
  ["Could you repeat that?", "Қайталап айта аласыз ба?", "Можете повторить?"],
  [
    "Could you write that down?",
    "Жазып көрсетесіз бе?",
    "Можете это написать?",
  ],
  ["I need a doctor.", "Маған дәрігер қажет.", "Мне нужен врач."],
  [
    "Where does this bus go?",
    "Бұл автобус қайда барады?",
    "Куда едет этот автобус?",
  ],
  ["How much does this cost?", "Бұл қанша тұрады?", "Сколько это стоит?"],
  [
    "Could you write down the assignment?",
    "Тапсырманы жазып бересіз бе?",
    "Можете записать задание?",
  ],
  ["May I see the menu?", "Мәзірді көре аламын ба?", "Можно меню?"],
  ["Please help me.", "Маған көмектесіңізші.", "Помогите мне, пожалуйста."],
  ["Thank you!", "Рақмет!", "Спасибо!"],
  [
    "Today we will learn about gravity.",
    "Бүгін біз тартылыс күшін зерттейміз.",
    "Сегодня мы изучим гравитацию.",
  ],
  [
    "An object falls faster on Earth than on the Moon.",
    "Жерде дене Айға қарағанда тезірек құлайды.",
    "На Земле тело падает быстрее, чем на Луне.",
  ],
  [
    "What happens if we double the height?",
    "Биіктікті екі есе арттырсақ не болады?",
    "Что произойдёт, если удвоить высоту?",
  ],
  ["Hi!", "Сәлем!", "Привет!"],
  ["How are you?", "Қалыңыз қалай?", "Как дела?"],
  ["My name is Bagdaulet.", "Менің атым Бағдаулет.", "Меня зовут Багдаулет."],
  ["Good morning!", "Қайырлы таң!", "Доброе утро!"],
  ["I need help.", "Маған көмек керек.", "Мне нужна помощь."],
  ["Which room?", "Қай кабинет?", "Какой кабинет?"],
  ["Yes", "Иә", "Да"],
  ["No", "Жоқ", "Нет"],
  ["Room 204, right?", "204-кабинет, дұрыс па?", "Кабинет 204, верно?"],
  ["Yes, room 204.", "Иә, 204-кабинет.", "Да, кабинет 204."],
  ["I understand.", "Түсіндім.", "Я понимаю."],
  ["Can we use text?", "Жазып сөйлессек бола ма?", "Можем общаться письменно?"],
  [
    "The class starts at ten.",
    "Сабақ сағат онда басталады.",
    "Занятие начнётся в десять.",
  ],
  ["The room has changed.", "Кабинет ауысты.", "Кабинет изменился."],
  [
    "Please wait a moment.",
    "Бір сәт күте тұрыңызшы.",
    "Подождите минуту, пожалуйста.",
  ],
  ["Which platform?", "Қай платформа?", "Какая платформа?"],
  [
    "Please look at the screen.",
    "Экранға қараңызшы.",
    "Посмотрите на экран, пожалуйста.",
  ],
  [
    "Could you show me the way?",
    "Жол көрсетіп жібересіз бе?",
    "Подскажете дорогу?",
  ],
  [
    "Can you hear my voice?",
    "Дауысым естіліп тұр ма?",
    "Вам слышен мой голос?",
  ],
  [
    "Two phones. One conversation.",
    "Екі телефон. Бір әңгіме.",
    "Два телефона. Один разговор.",
  ],
];
export const key = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("рахмет", "рақмет")
    .replace(/[^\p{L}\p{N}]/gu, "");
export function caption(s: string, lang: number) {
  if (!lang) return s;
  return phrases.find((row) => key(row[lang]) === key(s))?.[0] || "";
}
export async function translate(s: string, lang: number, signal: AbortSignal) {
  const parts: string[] = [];
  let piece = "";
  for (const word of s.split(/(\s+)/)) {
    if (new TextEncoder().encode(piece + word).length > 480) {
      if (!piece) throw Error();
      parts.push(piece);
      piece = "";
    }
    piece += word;
  }
  if (piece) parts.push(piece);
  const out = [];
  for (const p of parts) {
    if (!p.trim()) continue;
    const url = new URL("https://api.mymemory.translated.net/get");
    url.search = new URLSearchParams({
      q: p.trim(),
      langpair: langs[lang] + "|en",
    }).toString();
    const res = await fetch(url, {
      signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    const json = await res.json(),
      v = json.responseData?.translatedText;
    if (
      !res.ok ||
      Number(json.responseStatus) !== 200 ||
      !v ||
      json.quotaFinished ||
      key(v) === key(p)
    )
      throw Error();
    out.push(v);
  }
  return out.join(" ");
}
export const events = [
  ["Speech", "Сөйлеу", "Речь"],
  ["Clapping", "Шапалақ", "Хлопки"],
  ["Door knock", "Есік қағылды", "Стук в дверь"],
  ["Dog barking", "Иттің үруі", "Лай собаки"],
  ["Baby crying", "Бала жылауы", "Плач ребёнка"],
  ["Siren / alarm", "Сирена / дабыл", "Сирена / сигнал"],
  ["Doorbell", "Есік қоңырауы", "Дверной звонок"],
  ["Vehicle horn", "Көлік сигналы", "Гудок машины"],
  ["Phone ringing", "Телефон қоңырауы", "Звонок телефона"],
];
const ids = [
  [0, 1, 2],
  [58, 62],
  [353],
  [69, 70],
  [20],
  [317, 318, 319, 390, 391, 393, 394, 382],
  [349],
  [302, 312],
  [384, 385],
];
export function pick(rows: { index: number; score: number }[]) {
  for (const { index, score } of rows) {
    const kind = ids.findIndex((set) => set.includes(index));
    if (kind >= 0 && score >= (kind === 0 ? 0.42 : 0.24))
      return { kind, score };
  }
  return null;
}
export const tools = [
  ["Overview", "Басты бет", "Обзор"],
  ["Face-to-Face", "Бетпе-бет", "Диалог"],
  ["Sound Guardian", "Дыбыс бақылауы", "Звуковые сигналы"],
  ["Sound Universe", "Дыбыс әлемі", "Мир звука"],
  ["Smart Classroom", "Сабақ жазбасы", "Конспект"],
  ["Quick Speak", "Дайын сөздер", "Быстрые фразы"],
  ["Sound History", "Дыбыс тарихы", "История звуков"],
];
export const desc = [
  ["", "", ""],
  [
    "Share one screen for captions and replies.",
    "Бір экранда сөйлесіп, жауап жаз.",
    "Субтитры и ответы на одном экране.",
  ],
  [
    "Turn nearby sounds into visual alerts.",
    "Айналадағы дыбыстарды белгілермен көр.",
    "Узнавайте о звуках по подсказкам.",
  ],
  [
    "Explore sound through moving particles.",
    "Дыбысты қозғалыс арқылы бақыла.",
    "Наблюдайте за звуком в движении.",
  ],
  [
    "Capture, highlight and export lecture notes.",
    "Сабақты жазып, маңыздысын белгілеп, сақта.",
    "Записывайте лекции и выделяйте главное.",
  ],
  [
    "Show or speak everyday phrases.",
    "Дайын сөйлемдерді көрсет немесе дыбыста.",
    "Покажите фразу или озвучьте её.",
  ],
  [
    "Review sounds detected in this session.",
    "Осы жолы анықталған дыбыстарды қара.",
    "Откройте события текущего сеанса.",
  ],
];
