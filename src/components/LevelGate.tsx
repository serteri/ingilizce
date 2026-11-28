"use client";

import { useState } from "react";
import { LEVEL_INFO, LEVELS, PLACEMENT, placementLevel, type Level } from "@/data/levels";
import { setLevel } from "@/lib/levelStore";

const card = "anim-scene mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

/** First visit: pick a level directly or find it with a short test. */
export default function LevelGate() {
  const [testing, setTesting] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const at = answers.length;

  if (testing && at === PLACEMENT.length) {
    const result: Level = placementLevel(answers);
    const score = PLACEMENT.filter((q, i) => answers[i] === q.answer).length;
    return (
      <div className={card}>
        <h2 className="text-xl font-semibold">Önerilen seviyen: {result}</h2>
        <p className="text-sm text-slate-600">
          {PLACEMENT.length} soruda {score} doğru · {LEVEL_INFO[result].name}. {LEVEL_INFO[result].tr}.
          Bu kısa test yaklaşık bir tahmindir; seviyeni üst çubuktan değiştirebilirsin.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setLevel(result)}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
          >
            {result} ile başla
          </button>
          <button
            onClick={() => {
              setTesting(false);
              setAnswers([]);
            }}
            className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-700 hover:bg-slate-200"
          >
            Seviyeyi kendim seçeyim
          </button>
        </div>
      </div>
    );
  }

  if (testing) {
    const q = PLACEMENT[at];
    return (
      <div key={at} className={card}>
        <p className="text-xs font-semibold uppercase text-slate-500">
          Seviye tespit testi · {at + 1} / {PLACEMENT.length}
        </p>
        <p className="text-lg font-medium">{q.prompt}</p>
        <div className="grid gap-2">
          {q.options.map((o, i) => (
            <button
              key={o}
              style={{ ["--i" as string]: i }}
              onClick={() => setAnswers([...answers, o])}
              className="anim-item rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-left hover:border-blue-500 hover:bg-blue-50"
            >
              {o}
            </button>
          ))}
        </div>
        <button onClick={() => setAnswers([...answers, ""])} className="text-sm text-slate-500 underline">
          Bilmiyorum, geç
        </button>
      </div>
    );
  }

  return (
    <div className={card}>
      <div>
        <h2 className="text-xl font-semibold">Seviyeni seç</h2>
        <p className="text-sm text-slate-600">
          Dersler, kelimeler, sahneler ve sesli pratik seviyene göre ayarlanır.
        </p>
      </div>
      <div className="grid gap-2">
        {LEVELS.map((l, i) => (
          <button
            key={l}
            style={{ ["--i" as string]: i }}
            onClick={() => setLevel(l)}
            className="anim-item flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-blue-500 hover:bg-blue-50"
          >
            <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-sm font-bold text-white">{l}</span>
            <span>
              <span className="block text-sm font-medium">{LEVEL_INFO[l].name}</span>
              <span className="block text-xs text-slate-500">{LEVEL_INFO[l].tr}</span>
            </span>
          </button>
        ))}
      </div>
      <button
        onClick={() => setTesting(true)}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-500"
      >
        🎯 Emin değilim: 10 soruluk hızlı testi çöz
      </button>
    </div>
  );
}
