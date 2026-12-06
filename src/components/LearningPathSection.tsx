"use client";

import { useState } from "react";
import { A1_UNITS } from "@/data/a1GrammarUnits";
import type { Level } from "@/data/levels";
import { NODES_PER_UNIT, pathActions, unitDone, unitUnlocked, usePathState } from "@/lib/pathStore";
import CoachMascot from "./CoachMascot";
import LessonRunner, {
  discoverSteps,
  masterySteps,
  newSeed,
  practiceSteps,
  type LessonResult,
  type Step,
} from "./LessonRunner";

const NODE_NAMES = ["Discover", "Build & Say", "Mastery Check"];
const NODE_ICONS = ["🔍", "🧱", "🏆"];
// Zig-zag offsets (in rem) make the path wind like a road.
const OFFSETS = [0, 3.5, 0];

/** Duolingo-style A1 grammar path: 8 locked units, 3 lesson nodes each. */
export default function LearningPathSection({ level }: { level: Level }) {
  const path = usePathState();
  const [active, setActive] = useState<{ unit: number; node: number; steps: Step[] } | null>(null);

  function start(unit: number, node: number) {
    const u = A1_UNITS[unit];
    const steps =
      node === 0 ? discoverSteps(u) : node === 1 ? practiceSteps(u) : masterySteps(u, newSeed());
    setActive({ unit, node, steps });
  }

  if (active) {
    const unit = A1_UNITS[active.unit];
    const { node } = active;
    return (
      <LessonRunner
        key={`${unit.id}-${node}`}
        title={`Unit ${unit.no} · ${NODE_NAMES[node]}`}
        steps={active.steps}
        mastery={node === 2}
        onComplete={(r: LessonResult) => {
          if (node === 2) {
            if (r.passed) pathActions.completeNode(unit.id, node, r.correct);
            else pathActions.recordScore(unit.id, r.correct);
          } else {
            pathActions.completeNode(unit.id, node);
          }
        }}
        onExit={() => setActive(null)}
      />
    );
  }

  const finished = A1_UNITS.filter((u) => unitDone(path, u.id)).length;
  return (
    <section className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center gap-3 rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-4">
        <CoachMascot state="teaching" size={72} />
        <div>
          <h2 className="text-xl font-extrabold text-emerald-900">A1 Learning Path</h2>
          <p className="text-sm text-emerald-800">
            Learn, then practise. Pass the Mastery Check (5 of 6) to open the next unit.
          </p>
          <p className="mt-1 text-xs font-bold text-emerald-700">
            {path.ready ? finished : 0} / {A1_UNITS.length} units complete
          </p>
        </div>
      </div>
      {level !== "A1" && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          Your level is {level}, but only the A1 path is ready for now.
        </p>
      )}
      <ol className="space-y-6">
        {A1_UNITS.map((u, i) => {
          const open = path.ready && unitUnlocked(path, i);
          const done = path.done[u.id] ?? 0;
          const complete = done >= NODES_PER_UNIT;
          const best = path.best[u.id];
          return (
            <li key={u.id} className="space-y-3">
              <div
                className={`rounded-2xl border-b-4 px-4 py-3 text-white ${
                  complete
                    ? "border-emerald-700 bg-emerald-500"
                    : open
                      ? "border-sky-700 bg-sky-500"
                      : "border-slate-400 bg-slate-300"
                }`}
              >
                <p className="text-xs font-extrabold uppercase tracking-wider opacity-90">
                  Unit {u.no} {complete ? "· Complete ✓" : open ? "" : "· 🔒 Locked"}
                </p>
                <p className="text-lg font-extrabold">
                  {u.emoji} {u.title}
                </p>
                <p className="text-sm opacity-90">{u.subtitle}</p>
              </div>
              <ul className="flex flex-col items-center gap-3">
                {NODE_NAMES.map((name, node) => {
                  const nodeOpen = open && done >= node;
                  const nodeDone = done > node;
                  const current = nodeOpen && !nodeDone;
                  return (
                    <li
                      key={name}
                      style={{ marginLeft: `${OFFSETS[node]}rem` }}
                      className="flex flex-col items-center"
                    >
                      {current && (
                        <span className="mb-1 rounded-xl border-2 border-emerald-500 bg-white px-2 py-0.5 text-[11px] font-extrabold uppercase text-emerald-600">
                          Start
                        </span>
                      )}
                      <button
                        disabled={!nodeOpen}
                        aria-label={`${nodeOpen ? "" : "Locked: "}Unit ${u.no} ${name}`}
                        onClick={() => start(i, node)}
                        className={`flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-b-8 text-3xl transition-transform active:translate-y-1.5 active:border-b-2 ${
                          nodeDone
                            ? "border-amber-600 bg-amber-400"
                            : current
                              ? "anim-node border-emerald-700 bg-emerald-500"
                              : nodeOpen
                                ? "border-emerald-700 bg-emerald-500"
                                : "cursor-not-allowed border-slate-400 bg-slate-300 grayscale"
                        }`}
                      >
                        {nodeDone ? "✓" : nodeOpen ? NODE_ICONS[node] : "🔒"}
                      </button>
                      <span className="mt-1 text-xs font-bold text-slate-600">{name}</span>
                    </li>
                  );
                })}
              </ul>
              {open && best !== undefined && (
                <p className="text-center text-xs font-semibold text-slate-500">Best mastery score: {best}/6</p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
