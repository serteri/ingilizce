"use client";

import { useState } from "react";

// Horizontal positions in the 640 unit wide drawing.
const PAST_X = 80;
const NOW_X = 320;
const FUTURE_X = 560;
const AXIS_Y = 44;

const PURPLE = "#7c3aed";
const BLUE = "#2563eb";
const GREEN = "#047857";
const AMBER = "#b45309";

type Point = { x: number; color: string };
type Bar = { from: number; to: number; color: string };

type Scene = {
  /** The active time range the marker travels across. */
  span: [number, number];
  /** Listed above the drawing; numbered when each has its own dot. */
  examples: { en: string; tr: string; color: string }[];
  points?: Point[];
  bars?: Bar[];
  /** Curve linking a past moment to now. */
  arc?: [number, number];
  /** Time expressions shown under the axis. */
  time: { en: string; tr: string };
  caption: string;
};

const ex = (en: string, tr: string, color = BLUE) => ({ en, tr, color });
const at = (x: number, color = BLUE): Point => ({ x, color });

const SCENES: Record<string, Scene> = {
  "be-have-do": {
    span: [PAST_X, FUTURE_X],
    examples: [
      ex("I was tired.", "Yorgundum.", PURPLE),
      ex("I am here.", "Buradayım."),
      ex("I will be ready.", "Hazır olacağım.", GREEN),
    ],
    points: [at(110, PURPLE), at(NOW_X), at(530, GREEN)],
    time: { en: "yesterday · now · tomorrow", tr: "dün · şimdi · yarın" },
    caption:
      "be / have / do zamana göre şekil değiştirir: geçmişte was-were, had, did; şimdi am-is-are, have, do; gelecekte will + yalın fiil.",
  },
  "present-simple": {
    span: [PAST_X, FUTURE_X],
    examples: [ex("I drink tea every morning.", "Her sabah çay içerim.")],
    points: [80, 150, 220, 290, 360, 430, 500, 560].map((x) => at(x)),
    time: { en: "every day · usually · on Mondays", tr: "her gün · genellikle · pazartesileri" },
    caption: "Tekrar eden alışkanlıklar: geçmişten geleceğe uzanan düzenli noktalar.",
  },
  "present-continuous": {
    span: [280, 360],
    examples: [ex("I am reading now.", "Şu an kitap okuyorum.")],
    points: [at(NOW_X)],
    time: { en: "now · at the moment · these days", tr: "şimdi · şu anda · bu sıralar" },
    caption: "Tam şu an süren ya da bu sıralar geçici olan eylem.",
  },
  "past-simple": {
    span: [PAST_X, 150],
    examples: [ex("I visited Izmir.", "İzmir'i ziyaret ettim.", PURPLE)],
    points: [at(150, PURPLE)],
    time: { en: "last year (finished)", tr: "geçen yıl (bitti)" },
    caption: "Geçmişte belli bir anda olup BİTMİŞ olay: Now'dan kopuk tek nokta.",
  },
  "past-continuous": {
    span: [100, 250],
    examples: [
      ex("I was cooking...", "Yemek pişiriyordum...", PURPLE),
      ex("...when the phone rang.", "...telefon çaldığında.", AMBER),
    ],
    bars: [{ from: 100, to: 250, color: PURPLE }],
    points: [at(130, PURPLE), at(210, AMBER)],
    time: { en: "when · while · at 8 o'clock yesterday", tr: "-dığında · -iken · dün saat 8'de" },
    caption: "Geçmişte SÜREN arka plan eylemi (çubuk) ve araya giren kısa olay (2. nokta).",
  },
  "future-going-to-will": {
    span: [NOW_X, FUTURE_X],
    examples: [
      ex("I am going to study.", "Ders çalışacağım (planım var).", GREEN),
      ex("I will help you.", "Sana yardım ederim (şimdi karar verdim).", AMBER),
      ex("I am meeting Ali on Friday.", "Cuma Ali ile buluşuyorum (ayarlandı)."),
    ],
    points: [at(420, GREEN), at(490, AMBER), at(560, BLUE)],
    time: { en: "tomorrow · next week · soon", tr: "yarın · gelecek hafta · yakında" },
    caption: "going to = önceden planlanan; will = anlık karar ya da tahmin; -ing = ayarlanmış randevu.",
  },
  "present-perfect": {
    span: [150, NOW_X],
    examples: [ex("I have lost my keys.", "Anahtarlarımı kaybettim (hâlâ yok).")],
    arc: [150, NOW_X],
    points: [at(150, PURPLE), at(NOW_X)],
    time: { en: "just · already · yet · ever", tr: "az önce · çoktan · henüz · hiç" },
    caption: "Geçmişten bugüne köprü: olay geçmişte oldu ama sonucu şu an hâlâ var.",
  },
  "present-perfect-continuous": {
    span: [120, NOW_X],
    examples: [ex("I have been waiting for an hour.", "Bir saattir bekliyorum.")],
    bars: [{ from: 120, to: NOW_X, color: BLUE }],
    points: [at(NOW_X)],
    time: { en: "for an hour · since 9 o'clock", tr: "bir saattir · saat 9'dan beri" },
    caption: "Geçmişte başlayıp Now'a kadar kesintisiz süren eylem.",
  },
  "first-conditional": {
    span: [NOW_X, FUTURE_X],
    examples: [
      ex("If it rains,", "Yağmur yağarsa,", AMBER),
      ex("we will stay in.", "evde kalacağız.", GREEN),
    ],
    points: [at(400, AMBER), at(510, GREEN)],
    time: { en: "tomorrow · later · soon", tr: "yarın · sonra · yakında" },
    caption: "Koşul de sonuç da gelecekte; ama if'ten sonra present kullanılır.",
  },
  "past-perfect": {
    span: [110, 210],
    examples: [
      ex("The train had left", "Tren gitmişti", PURPLE),
      ex("when we arrived.", "biz vardığımızda.", AMBER),
    ],
    points: [at(110, PURPLE), at(210, AMBER)],
    time: { en: "before · by the time · already", tr: "önce · -ene kadar · çoktan" },
    caption: "İki geçmiş olaydan önce olanı had + V3 ile anlatılır.",
  },
  "modals-deduction": {
    span: [150, NOW_X],
    examples: [
      ex("He must have left.", "Gitmiş olmalı.", PURPLE),
      ex("He must be home now.", "Şimdi evde olmalı."),
    ],
    points: [at(150, PURPLE), at(NOW_X)],
    time: { en: "must have (past) · must (now)", tr: "geçmiş tahmini · şimdiki tahmin" },
    caption: "have + V3 tahmini geçmişe taşır.",
  },
  "passive-voice": {
    span: [PAST_X, FUTURE_X],
    examples: [
      ex("It was built in 1973.", "1973'te yapıldı.", PURPLE),
      ex("It is cleaned every day.", "Her gün temizlenir."),
      ex("It will be opened soon.", "Yakında açılacak.", GREEN),
    ],
    points: [at(130, PURPLE), at(NOW_X), at(510, GREEN)],
    time: { en: "in 1973 · every day · soon", tr: "1973'te · her gün · yakında" },
    caption: "Edilgen yapıda zamanı be fiili gösterir; üçüncü hal değişmez.",
  },
  conditionals: {
    span: [130, NOW_X],
    examples: [
      ex("If I had left earlier, I would have arrived.", "Erken çıksaydım varırdım.", PURPLE),
      ex("If I had time, I would help.", "Vaktim olsa yardım ederdim."),
    ],
    points: [at(130, PURPLE), at(NOW_X)],
    time: { en: "unreal past · unreal present", tr: "olmamış geçmiş · hayali şimdi" },
    caption: "Üçüncü koşul değişmeyecek geçmişi, ikinci koşul gerçek olmayan şimdiyi hayal eder.",
  },
  "reported-speech": {
    span: [150, NOW_X],
    examples: [
      ex("“I am busy.”", "“Meşgulüm.” (o zaman söylendi)", PURPLE),
      ex("She said she was busy.", "Meşgul olduğunu söyledi. (şimdi aktarılıyor)"),
    ],
    arc: [150, NOW_X],
    points: [at(150, PURPLE), at(NOW_X)],
    time: { en: "that day · the next day · before", tr: "o gün · ertesi gün · önce" },
    caption: "Geçmişte söylenen söz şimdi aktarılırken zaman bir adım geri kayar.",
  },
  "mixed-conditionals": {
    span: [130, NOW_X],
    examples: [
      ex("If I had studied...", "Çalışmış olsaydım...", PURPLE),
      ex("...I would be a doctor now.", "...şimdi doktor olurdum."),
    ],
    arc: [130, NOW_X],
    points: [at(130, PURPLE), at(NOW_X)],
    time: { en: "past condition → present result", tr: "geçmiş koşul → şimdiki sonuç" },
    caption: "Karma koşul geçmişteki durumu bugünkü sonuca bağlar.",
  },
};

export default function TenseTimeline({ topicId }: { topicId: string }) {
  const sc = SCENES[topicId];
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  if (!sc) return null;
  const [from, to] = sc.span;
  const numbered = sc.examples.length > 1 && sc.points?.length === sc.examples.length;
  const button =
    "rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-800 ring-1 ring-slate-300 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600";

  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Timeline · Past — Now — Future / Zaman Çizelgesi
      </h3>
      {/* Every kind of text has its own row, so nothing can overlap. */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        {/* 1. Example sentences */}
        <ol data-layer="examples" className="space-y-2">
          {sc.examples.map((e, i) => (
            <li key={e.en} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ background: e.color }}
              >
                {numbered ? i + 1 : "•"}
              </span>
              <span>
                <span className="block text-base font-semibold text-slate-900">{e.en}</span>
                <span className="block text-sm text-slate-600">{e.tr}</span>
              </span>
            </li>
          ))}
        </ol>

        {/* 2. Axis and markers (drawing only, no text inside) */}
        <div data-layer="axis">
          <svg
            key={`${topicId}-${run}`}
            viewBox="0 0 640 64"
            role="img"
            aria-label={`Zaman çizelgesi: ${sc.caption}`}
            className={`block h-auto w-full ${paused ? "tl-paused" : ""}`}
          >
            <rect
              className="tl-band"
              x={from - 10}
              y={AXIS_Y - 16}
              width={to - from + 20}
              height={32}
              rx={16}
              fill="#bfdbfe"
            />
            <line x1={30} y1={AXIS_Y} x2={610} y2={AXIS_Y} stroke="#64748b" strokeWidth={3} />
            <polygon points={`610,${AXIS_Y - 7} 626,${AXIS_Y} 610,${AXIS_Y + 7}`} fill="#64748b" />
            <line
              x1={NOW_X}
              y1={AXIS_Y - 18}
              x2={NOW_X}
              y2={AXIS_Y + 18}
              stroke="#0f172a"
              strokeWidth={3}
            />
            {sc.bars?.map((b) => (
              <line
                key={b.from}
                className="tl-draw"
                style={{ ["--len" as string]: b.to - b.from }}
                x1={b.from}
                y1={AXIS_Y}
                x2={b.to}
                y2={AXIS_Y}
                stroke={b.color}
                strokeWidth={12}
                strokeLinecap="round"
                opacity={0.6}
              />
            ))}
            {sc.arc && (
              <path
                className="tl-draw"
                style={{ ["--len" as string]: 320 }}
                d={`M${sc.arc[0]} ${AXIS_Y} Q${(sc.arc[0] + sc.arc[1]) / 2} -20 ${sc.arc[1]} ${AXIS_Y}`}
                fill="none"
                stroke={BLUE}
                strokeWidth={3}
                strokeLinecap="round"
              />
            )}
            {sc.points?.map((p, i) => (
              <circle
                key={p.x}
                className="tl-pop"
                style={{ animationDelay: `${i * 0.15}s` }}
                cx={p.x}
                cy={AXIS_Y}
                r={9}
                fill={p.color}
              />
            ))}
            {/* Marker glides over the active range. */}
            <g
              className="tl-travel"
              style={{ ["--a" as string]: `${from}px`, ["--b" as string]: `${to}px` }}
            >
              <polygon points="-10,6 10,6 0,22" fill="#f59e0b" />
              <circle cx={0} cy={AXIS_Y} r={13} fill="none" stroke="#f59e0b" strokeWidth={4} />
            </g>
          </svg>
          {/* Numbers tie the dots to the sentences above. */}
          {numbered && (
            <div aria-hidden="true" className="relative mt-1 h-5">
              {sc.points?.map((p, i) => (
                <span
                  key={p.x}
                  className="absolute flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ left: `${(p.x / 640) * 100}%`, background: p.color }}
                >
                  {i + 1}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3. Axis labels */}
        <div data-layer="labels" className="grid grid-cols-3 text-sm">
          {[
            ["Past", "Geçmiş", "text-left"],
            ["Now", "Şimdi", "text-center"],
            ["Future", "Gelecek", "text-right"],
          ].map(([en, tr, align]) => (
            <span key={en} className={align}>
              <span className="block font-bold text-slate-900">{en}</span>
              <span className="block text-slate-600">{tr}</span>
            </span>
          ))}
        </div>

        {/* 4. Time expressions and explanation */}
        <div data-layer="time" className="rounded-lg bg-white p-3 text-sm ring-1 ring-slate-200">
          <p className="font-semibold text-slate-900">🕒 {sc.time.en}</p>
          <p className="text-slate-600">{sc.time.tr}</p>
          <p className="mt-2 text-slate-800">{sc.caption}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => setPaused((p) => !p)} className={button}>
            {paused ? "▶ Oynat" : "⏸ Durdur"}
          </button>
          <button
            onClick={() => {
              setPaused(false);
              setRun((r) => r + 1);
            }}
            className={button}
          >
            ↻ Baştan
          </button>
        </div>
      </div>
    </section>
  );
}
