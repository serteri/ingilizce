"use client";

import { useEffect, useState } from "react";
import type { A1Mistake, Tone, Visual } from "@/data/a1GrammarUnits";
import { speakLines } from "@/lib/speech";
import SpeakButton from "./SpeakButton";
import TrHint from "./TrHint";

const TONE: Record<Tone, string> = {
  blue: "border-blue-400 bg-blue-100 text-blue-900",
  rose: "border-rose-400 bg-rose-100 text-rose-900",
  emerald: "border-emerald-400 bg-emerald-100 text-emerald-900",
  amber: "border-amber-400 bg-amber-100 text-amber-900",
  violet: "border-violet-400 bg-violet-100 text-violet-900",
  cyan: "border-cyan-400 bg-cyan-100 text-cyan-900",
};

const norm = (w: string) => w.replace(/[.,?!]/g, "").toLowerCase();

/** Blocks of one sentence turn into the next: kept, moved, new and removed words. */
function Transform({ pair, slow }: { pair: { from: string; to: string; note: string }; slow: boolean }) {
  const [done, setDone] = useState(false);
  // Plays by itself: the blocks rest for a moment, then move one after another.
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 650);
    return () => clearTimeout(t);
  }, []);
  const from = pair.from.split(" ");
  const to = pair.to.split(" ");
  const fromN = from.map(norm);
  const toN = to.map(norm);
  const removed = from.filter((_, i) => !toN.includes(fromN[i]));
  const block = "rounded-xl border-2 border-b-4 px-3 py-1.5 text-base font-extrabold";
  return (
    <div className="space-y-3">
      <div key={String(done)} className="flex min-h-[3.5rem] flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-3">
        {!done &&
          from.map((w, i) => (
            <span key={i} className={`${block} border-blue-400 bg-blue-100 text-blue-900`}>
              {w}
            </span>
          ))}
        {done && (
          <>
            {removed.map((w, i) => (
              <span key={`r${i}`} className={`${block} anim-fadeout border-rose-400 bg-rose-100 text-rose-700 line-through`}>
                {w}
              </span>
            ))}
            {to.map((w, i) => {
              const was = fromN.indexOf(toN[i]);
              const kind = was < 0 ? "new" : was === i ? "same" : "moved";
              return (
                <span
                  key={i}
                  style={{ ["--d" as string]: i * (slow ? 1 : 0.6) }}
                  className={`${block} ${
                    kind === "new"
                      ? "anim-slot border-emerald-500 bg-emerald-100 text-emerald-900"
                      : kind === "moved"
                        ? "anim-hop border-amber-500 bg-amber-100 text-amber-900"
                        : "border-blue-400 bg-blue-100 text-blue-900"
                  }`}
                >
                  {w}
                </span>
              );
            })}
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDone(!done)}
          className="rounded-xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2 text-sm font-extrabold uppercase text-white active:translate-y-1 active:border-b-0"
        >
          {done ? "↺ Back" : "Transform ▶"}
        </button>
        <SpeakButton text={done ? pair.to : pair.from} label="Listen" rate={slow ? 0.75 : 1} />
        {done && <span className="text-sm font-bold text-emerald-800">{pair.note}</span>}
      </div>
    </div>
  );
}

/** ✓ Natural vs ✗ Common mistake: the faulty sentence turns into the natural one, block by block. */
export function MistakeMotion({ mistakes }: { mistakes: A1Mistake[] }) {
  const [i, setI] = useState(0);
  const m = mistakes[i];
  return (
    <section aria-label="Natural versus common mistake" className="space-y-3 rounded-2xl border-2 border-b-4 border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-extrabold uppercase tracking-wide text-amber-800">✓ Natural vs. ✗ Common Mistake</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <p className="rounded-xl border-2 border-rose-300 bg-rose-50 px-3 py-2 font-bold text-rose-700 line-through">✗ {m.wrong}</p>
        <p className="flex items-center justify-between gap-2 rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3 py-2 font-bold text-emerald-800">
          <span>✓ {m.right}</span>
          <SpeakButton text={m.right} />
        </p>
      </div>
      <div key={i}>
        <Transform pair={{ from: m.wrong, to: m.right, note: m.why }} slow={false} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <TrHint text={m.whyTr} />
        {mistakes.length > 1 && (
          <button
            type="button"
            onClick={() => setI((i + 1) % mistakes.length)}
            className="rounded-full bg-slate-200 px-3 py-1 text-sm font-bold text-slate-700 hover:bg-slate-300"
          >
            Next mistake ▶ ({i + 1}/{mistakes.length})
          </button>
        )}
      </div>
    </section>
  );
}

function say(text: string, rate: number) {
  speakLines([{ who: "A", text }], () => {}, undefined, rate);
}

/** teach_visual: words fly into coloured slots, tables slide in, comparisons shake. */
export default function VisualTeach({ visual }: { visual: Visual }) {
  const [row, setRow] = useState(0);
  const [replay, setReplay] = useState(0);
  const [slow, setSlow] = useState(false);
  const rate = slow ? 0.75 : 1;

  return (
    <div className="space-y-3">
      <p className="text-sm font-extrabold uppercase tracking-wide text-sky-700">{visual.title}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setReplay(replay + 1)}
          className="rounded-full border-b-4 border-emerald-700 bg-emerald-500 px-3 py-1 text-sm font-extrabold text-white active:translate-y-0.5 active:border-b-0"
        >
          ▶ Animasyonu Tekrar Oynat
        </button>
        <span role="group" aria-label="Speech speed" className="inline-flex overflow-hidden rounded-full border-2 border-slate-300 text-xs font-extrabold">
          {[
            { label: "Normal 1.0x", slow: false },
            { label: "Slow 0.75x", slow: true },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={slow === o.slow}
              onClick={() => setSlow(o.slow)}
              className={`px-2.5 py-1 ${slow === o.slow ? "bg-sky-500 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
            >
              {o.label}
            </button>
          ))}
        </span>
      </div>
      <div key={replay} className="space-y-3">

      {visual.kind === "slots" && (
        <div className="space-y-3">
          <div key={row} className="flex flex-wrap gap-2">
            {visual.slots.map((s, i) => (
              <div key={s.label} className="flex min-w-[5.5rem] flex-1 flex-col gap-1">
                <span className="text-[10px] font-bold uppercase text-slate-500">{s.label}</span>
                <span className="flex min-h-[3rem] items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => say(visual.rows[row][i], rate)}
                    style={{ ["--d" as string]: i }}
                    className={`anim-slot w-full rounded-lg border-b-4 border-2 px-2 py-1.5 text-sm font-bold ${TONE[s.tone]}`}
                  >
                    {visual.rows[row][i]}
                  </button>
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SpeakButton text={visual.rows[row].join(" ")} label="Play" rate={rate} />
            {visual.rows.length > 1 && (
              <button
                type="button"
                onClick={() => setRow((row + 1) % visual.rows.length)}
                className="rounded-full bg-emerald-500 px-3 py-1 text-sm font-bold text-white hover:bg-emerald-400"
              >
                Next example ▶ ({row + 1}/{visual.rows.length})
              </button>
            )}
          </div>
        </div>
      )}

      {visual.kind === "transform" && (
        <div className="space-y-3">
          <div key={row}>
            <Transform pair={visual.pairs[row]} slow={slow} />
          </div>
          {visual.pairs.length > 1 && (
            <button
              type="button"
              onClick={() => setRow((row + 1) % visual.pairs.length)}
              className="rounded-full bg-slate-200 px-3 py-1 text-sm font-bold text-slate-700 hover:bg-slate-300"
            >
              Next example ▶ ({row + 1}/{visual.pairs.length})
            </button>
          )}
        </div>
      )}

      {visual.kind === "table" && (
        <ul className="space-y-2">
          {visual.rows.map((r, i) => (
            <li key={r.left + r.right} style={{ ["--d" as string]: i }} className="anim-row">
              <button
                type="button"
                onClick={() => say(r.say, rate)}
                className="w-full rounded-xl border-2 border-b-4 border-slate-300 bg-white px-3 py-2 text-left hover:border-sky-400 active:translate-y-0.5"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="font-extrabold text-blue-700">{r.left}</span>
                  <span className="font-bold text-slate-800">{r.right}</span>
                  <span aria-hidden="true">🔊</span>
                </span>
                {r.bar !== undefined && (
                  <span className="mt-1 block h-2 overflow-hidden rounded-full bg-slate-200">
                    <span
                      style={{ width: `${r.bar}%`, ["--d" as string]: i }}
                      className="anim-bar block h-full rounded-full bg-emerald-500"
                    />
                  </span>
                )}
                <span className="mt-0.5 block text-xs text-slate-500">{r.say}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {visual.kind === "compare" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { title: visual.leftTitle, items: visual.left, good: true },
            { title: visual.rightTitle, items: visual.right, good: false },
          ].map((col) => {
            const wrong = visual.mode === "wrong" && !col.good;
            const tone =
              visual.mode === "wrong"
                ? col.good
                  ? "border-emerald-300 bg-emerald-50"
                  : "border-rose-300 bg-rose-50"
                : col.good
                  ? "border-blue-300 bg-blue-50"
                  : "border-violet-300 bg-violet-50";
            return (
              <div key={col.title} className={`space-y-2 rounded-xl border-2 p-3 ${tone}`}>
                <p className="text-sm font-extrabold">{col.title}</p>
                {col.items.map((t, i) => (
                  <button
                    type="button"
                    key={t}
                    disabled={wrong}
                    onClick={() => say(t, rate)}
                    style={{ ["--d" as string]: i }}
                    className={`anim-row block w-full rounded-lg bg-white px-2 py-1.5 text-left text-sm font-semibold shadow-sm ${
                      wrong ? "text-rose-700 line-through" : "hover:bg-sky-50"
                    }`}
                  >
                    {wrong ? "✗" : visual.mode === "wrong" ? "✓" : "▸"} {t}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      </div>
      <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">💡 {visual.tip}</p>
      <TrHint text={visual.tr} />
    </div>
  );
}
