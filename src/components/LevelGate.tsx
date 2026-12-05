"use client";

import { useState } from "react";
import { LEVEL_INFO, LEVELS } from "@/data/levels";
import { CATEGORY_LABEL, PLACEMENT_QUESTIONS, type PlacementQuestion } from "@/data/placementQuestions";
import {
  categoryScores,
  isFinished,
  levelBelow,
  MIN_QUESTIONS,
  nextQuestion,
  placementLevel,
  type Answered,
} from "@/lib/placementEngine";
import { setLevel } from "@/lib/levelStore";

const card = "anim-scene mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const byId = new Map(PLACEMENT_QUESTIONS.map((q) => [q.id, q]));

/** First visit: pick a level directly or find it with the adaptive test. */
export default function LevelGate() {
  const [testing, setTesting] = useState(false);
  const [history, setHistory] = useState<Answered[]>([]);
  const [current, setCurrent] = useState<PlacementQuestion | null>(null);

  function begin() {
    setHistory([]);
    setCurrent(nextQuestion([]));
    setTesting(true);
  }

  function leave() {
    setTesting(false);
    setHistory([]);
    setCurrent(null);
  }

  function answer(choice: number) {
    if (!current) return;
    // A double click on the same question counts only once.
    if (history.some((h) => h.id === current.id)) return;
    const all: Answered[] = [
      ...history,
      {
        id: current.id,
        level: current.level,
        category: current.category,
        choice,
        correct: choice === current.answerIndex,
      },
    ];
    setHistory(all);
    setCurrent(isFinished(all) ? null : nextQuestion(all));
  }

  if (testing && !current) {
    const result = placementLevel(history);
    const lower = levelBelow(result);
    const scores = categoryScores(history);
    const wrong = history.filter((h) => !h.correct);
    const correct = history.length - wrong.length;
    return (
      <div className={card}>
        <h2 className="text-xl font-semibold">Seviyen: {result}</h2>
        <p className="text-sm text-slate-600">
          {history.length} soruda {correct} doğru · {LEVEL_INFO[result].name}. {LEVEL_INFO[result].tr}.
        </p>
        <ul className="space-y-1.5">
          {scores.map((s, i) => (
            <li
              key={s.category}
              style={{ ["--i" as string]: i }}
              className="anim-item flex items-center gap-3 text-sm"
            >
              <span className="w-24 font-semibold">{CATEGORY_LABEL[s.category]}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span
                  className={`block h-full rounded-full ${
                    (s.percent ?? 0) >= 70 ? "bg-emerald-500" : "bg-amber-400"
                  }`}
                  style={{ width: `${s.percent ?? 0}%` }}
                />
              </span>
              <span className="w-24 text-right text-slate-600">
                {s.percent === null ? "—" : `%${s.percent}`} ({s.correct}/{s.asked})
              </span>
            </li>
          ))}
        </ul>
        {wrong.length > 0 && (
          <details className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
            <summary className="cursor-pointer font-medium">Hatalarımı İncele ({wrong.length})</summary>
            <ul className="mt-3 space-y-3">
              {wrong.map((w) => {
                const q = byId.get(w.id);
                if (!q) return null;
                return (
                  <li key={w.id} className="space-y-0.5">
                    <p className="font-medium">
                      <span className="mr-1 text-xs text-slate-500">
                        {q.level} · {CATEGORY_LABEL[q.category]}
                      </span>
                      {q.prompt}
                    </p>
                    <p className="text-rose-700">
                      Senin cevabın: {w.choice >= 0 ? q.options[w.choice] : "boş geçildi"}
                    </p>
                    <p className="text-emerald-700">Doğru cevap: {q.options[q.answerIndex]}</p>
                    <p className="text-slate-600">{q.explanationTr}</p>
                  </li>
                );
              })}
            </ul>
          </details>
        )}
        <p className="text-xs text-slate-500">
          Test, seviyeni adım adım yükselterek ve düşürerek bulur; bir üst seviye için o seviyede en az
          %70 başarı aranır. Bu yaklaşık bir tahmindir; seviyeni sonradan üst çubuktan da
          değiştirebilirsin.
        </p>
        <button
          onClick={() => setLevel(result)}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-500"
        >
          ✓ {result} ile başla
        </button>
        {lower && (
          <button
            onClick={() => setLevel(lower)}
            className="w-full rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-100"
          >
            Bir alt seviyeden başla: {lower}
          </button>
        )}
        <div className="flex gap-4">
          <button onClick={begin} className="text-sm text-slate-500 underline">
            Testi yeniden çöz
          </button>
          <button onClick={leave} className="text-sm text-slate-500 underline">
            Seviye seçim ekranına dön
          </button>
        </div>
      </div>
    );
  }

  if (testing && current) {
    const at = history.length;
    return (
      <div key={current.id} className={card}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Soru {at + 1} / {MIN_QUESTIONS}+ ·{" "}
            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700">
              {CATEGORY_LABEL[current.category]}
            </span>
          </p>
          <button onClick={leave} className="text-xs text-slate-500 underline">
            ✕ Testten Çık
          </button>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={MIN_QUESTIONS}
          aria-valuenow={Math.min(at, MIN_QUESTIONS)}
        >
          <div
            className="h-full rounded-full bg-blue-500"
            style={{ width: `${Math.min(at / MIN_QUESTIONS, 1) * 100}%` }}
          />
        </div>
        <p className="text-lg font-medium">{current.prompt}</p>
        <div className="grid gap-2">
          {current.options.map((o, i) => (
            <button
              key={o}
              style={{ ["--i" as string]: i }}
              onClick={() => answer(i)}
              className="anim-item rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-left hover:border-blue-500 hover:bg-blue-50"
            >
              {o}
            </button>
          ))}
        </div>
        <button onClick={() => answer(-1)} className="text-sm text-slate-500 underline">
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
        onClick={begin}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-500"
      >
        🎯 Emin değilim: {MIN_QUESTIONS}+ soruluk adaptif seviye testini çöz
      </button>
    </div>
  );
}
