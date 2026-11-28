"use client";

import { useState } from "react";
import {
  LEVEL_INFO,
  LEVELS,
  PASS,
  PLACEMENT,
  placementLevel,
  placementScores,
} from "@/data/levels";
import { setLevel } from "@/lib/levelStore";

const card = "anim-scene mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

/** First visit: pick a level directly or find it with a short test. */
export default function LevelGate() {
  const [testing, setTesting] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const at = answers.length;

  function leave() {
    setTesting(false);
    setAnswers([]);
  }

  // The length check makes a double click count only once.
  function answer(value: string) {
    setAnswers((a) => (a.length === at ? [...a, value] : a));
  }

  if (testing && at === PLACEMENT.length) {
    const result = placementLevel(answers);
    const scores = placementScores(answers);
    const correct = scores.reduce((n, b) => n + b.correct, 0);
    return (
      <div className={card}>
        <h2 className="text-xl font-semibold">Önerilen seviyen: {result}</h2>
        <p className="text-sm text-slate-600">
          {PLACEMENT.length} soruda {correct} doğru · {LEVEL_INFO[result].name}.{" "}
          {LEVEL_INFO[result].tr}.
        </p>
        <ul className="space-y-1.5">
          {scores.map((b, i) => (
            <li
              key={b.level}
              style={{ ["--i" as string]: i }}
              className="anim-item flex items-center gap-3 text-sm"
            >
              <span className="w-7 font-semibold">{b.level}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span
                  className={`block h-full rounded-full ${
                    b.correct >= PASS ? "bg-emerald-500" : "bg-amber-400"
                  }`}
                  style={{ width: `${(b.correct / b.total) * 100}%` }}
                />
              </span>
              <span className="w-10 text-right text-slate-600">
                {b.correct}/{b.total}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">
          Öneri, A1’den başlayarak kesintisiz en az {PASS}/4 yaptığın son seviyedir. Kısa test
          yaklaşık bir tahmindir; seviyeni sonradan üst çubuktan da değiştirebilirsin.
        </p>
        <button
          onClick={() => setLevel(result)}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-500"
        >
          ✓ {result} ile başla
        </button>
        <div>
          <p className="mb-2 text-sm text-slate-600">Ya da farklı bir seviye seç:</p>
          <div className="flex flex-wrap gap-2">
            {LEVELS.filter((l) => l !== result).map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-100"
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <button onClick={leave} className="text-sm text-slate-500 underline">
          Seviye seçim ekranına dön
        </button>
      </div>
    );
  }

  if (testing) {
    const q = PLACEMENT[at];
    return (
      <div key={at} className={card}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Soru {at + 1} / {PLACEMENT.length} · {q.level} bandı
          </p>
          <button onClick={leave} className="text-xs text-slate-500 underline">
            ✕ Testten çık
          </button>
        </div>
        <ol className="flex gap-1">
          {LEVELS.map((l) => (
            <li
              key={l}
              aria-current={l === q.level}
              className={`flex-1 rounded-lg py-1 text-center text-xs font-bold ${
                l === q.level ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              {l}
            </li>
          ))}
        </ol>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-blue-500"
            style={{ width: `${(at / PLACEMENT.length) * 100}%` }}
          />
        </div>
        <p className="text-lg font-medium">{q.prompt}</p>
        <div className="grid gap-2">
          {q.options.map((o, i) => (
            <button
              key={o}
              style={{ ["--i" as string]: i }}
              onClick={() => answer(o)}
              className="anim-item rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-left hover:border-blue-500 hover:bg-blue-50"
            >
              {o}
            </button>
          ))}
        </div>
        <button onClick={() => answer("")} className="text-sm text-slate-500 underline">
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
        🎯 Emin değilim: {PLACEMENT.length} soruluk seviye testini çöz
      </button>
    </div>
  );
}
