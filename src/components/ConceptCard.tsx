"use client";

import { useState } from "react";
import type { A1Example, Concept } from "@/data/a1GrammarUnits";
import { takeUnseen } from "@/lib/seenStore";
import { speakLines } from "@/lib/speech";
import { SpeedButtons } from "./SpeakButton";
import TrHint from "./TrHint";
import VisualTeach, { MistakeMotion } from "./VisualTeach";

export const TOUR_SIZE = 6;
const ANCHORS = 3;

/** Three anchors that always show, plus rotating sentences the learner has not met yet. */
function pickTour(poolKey: string, pool: A1Example[], previous: string[] = []) {
  const rest = pool.slice(ANCHORS).map((x) => x.en);
  const fresh = takeUnseen(poolKey, rest, TOUR_SIZE - ANCHORS, previous);
  return [...pool.slice(0, ANCHORS), ...fresh.map((en) => pool.find((x) => x.en === en)!)];
}

/**
 * teach_concept: (a) "How it works" rule card, (b) animated blocks and a natural-vs-mistake
 * motion, (c) a tour of six example sentences that rotate from a pool of twelve or more.
 */
export default function ConceptCard({ concept, poolKey }: { concept: Concept; poolKey: string }) {
  const [tour, setTour] = useState(() => pickTour(poolKey, concept.pool));
  const [at, setAt] = useState(0);
  const [round, setRound] = useState(1);
  const cur = tour[at];

  function another() {
    setTour(pickTour(poolKey, concept.pool, tour.map((x) => x.en)));
    setAt(0);
    setRound(round + 1);
  }

  return (
    <div className="space-y-5">
      <section aria-label="How it works" className="space-y-2 rounded-2xl border-2 border-b-4 border-sky-200 bg-sky-50 p-4">
        <p className="text-sm font-extrabold uppercase tracking-wide text-sky-700">📘 {concept.rule.title}</p>
        <ol className="space-y-1.5">
          {concept.rule.points.map((p, i) => (
            <li key={p} style={{ ["--d" as string]: i }} className="anim-row flex gap-2 font-semibold text-slate-800">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500 text-xs font-extrabold text-white">
                {i + 1}
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
        <TrHint text={concept.rule.tr} />
      </section>

      <VisualTeach visual={concept.visual} />

      <MistakeMotion mistakes={concept.mistakes} />

      <section aria-label="Example tour" className="space-y-3 rounded-2xl border-2 border-b-4 border-emerald-200 bg-emerald-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-extrabold uppercase tracking-wide text-emerald-700">
            🎧 Example {at + 1}/{tour.length}
          </p>
          <button
            type="button"
            onClick={another}
            className="rounded-full border-b-4 border-amber-600 bg-amber-400 px-3 py-1 text-xs font-extrabold text-white active:translate-y-0.5 active:border-b-0"
          >
            🔄 Farklı Örnekler Getir
          </button>
        </div>
        <div key={`${round}-${at}`} className="anim-pop space-y-2 rounded-xl bg-white p-3">
          <button
            type="button"
            aria-label={`Listen: ${cur.en}`}
            onClick={() => speakLines([{ who: "A", text: cur.en }], () => {}, undefined, 1)}
            className="block w-full text-left text-xl font-extrabold text-slate-800"
          >
            {cur.en}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <SpeedButtons text={cur.en} />
            <TrHint text={cur.tr} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={at === 0}
            onClick={() => setAt(at - 1)}
            className="rounded-xl border-b-4 border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 disabled:opacity-40"
          >
            ◀
          </button>
          <div className="flex flex-1 justify-center gap-1.5" aria-hidden="true">
            {tour.map((x, i) => (
              <span key={x.en} className={`h-2 w-6 rounded-full ${i === at ? "bg-emerald-500" : i < at ? "bg-emerald-300" : "bg-slate-300"}`} />
            ))}
          </div>
          <button
            type="button"
            disabled={at >= tour.length - 1}
            onClick={() => setAt(at + 1)}
            className="rounded-xl border-b-4 border-emerald-700 bg-emerald-500 px-3 py-1.5 font-bold text-white disabled:opacity-40"
          >
            Next ▶
          </button>
        </div>
        <p className="text-xs font-semibold text-slate-500">
          {concept.pool.length} sentences in this pool. Every visit shows new ones.
        </p>
      </section>
    </div>
  );
}
